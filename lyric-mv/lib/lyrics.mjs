// Song time in seconds. A positive adjustment delays display. Untimed text is
// returned to the editor for alignment, never spread across the song by guesswork.
const metadata = /^(ar|al|ti|au|by|re|ve|length|la|lang|artist|album|title|author|creator|editor|tool|id|encoding):/i;
const seconds = value => Math.round(value * 1e9) / 1e9;
function invalid(row, message) {
  throw new Error('歌词第 ' + row + ' 行' + message);
}

function lrcTime(value, row) {
  const m = /^(\d{1,6}):([0-5]\d)(?:[.,](\d{1,3}))?$/.exec(value);
  if (!m) invalid(row, '的 LRC 时间无效，请用 [分:秒.毫秒] 并检查秒数。');
  return seconds(+m[1] * 60 + +m[2] + Number('0.' + (m[3] || '0')));
}

function enhanced(body, start, row) {
  const parts = body.split(/<(\d+:[^<>]*)>/);
  if (parts.some((s, i) => i % 2 === 0 && /<\d+:/.test(s))) invalid(row, '的逐字时间标签未闭合。');
  if (parts.length === 1) return {text: body};
  const words = [];
  let previous = start, end;
  for (let i = 0; i < parts.length; i += 2) {
    const t = i ? lrcTime(parts[i - 1], row) : start;
    if (t < previous) invalid(row, '的逐字时间逆序或早于整行时间。');
    previous = t;
    const text = parts[i];
    if (text) words.push({t, text});
    else if (i === parts.length - 1) end = t;
    else if (i) invalid(row, '存在无文字的中间时间标签。');
  }
  if (!words.length) invalid(row, '缺少逐字歌词内容。');
  return {text: words.map(w => w.text).join(''), words, end};
}

function readLrc(rows, events, pending, warnings) {
  let offsetMs;
  rows.forEach((value, index) => {
    const row = index + 1;
    let text = value.trim();
    const stamps = [];
    while (text.startsWith('[')) {
      const tag = /^\[([^\]]*)\]/.exec(text);
      if (!tag) {
        if (/^\[\s*(?:\d+:|offset:)/i.test(text)) invalid(row, '的标签未闭合。');
        break;
      }
      const key = tag[1].trim();
      if (/^offset\s*:/i.test(key)) {
        const m = /^offset\s*:\s*([+-]?\d{1,9})$/i.exec(key);
        if (!m || (offsetMs !== undefined && offsetMs !== +m[1])) invalid(row, '的 offset 毫秒值无效或互相冲突。');
        offsetMs = +m[1];
      } else if (/^[-+]?\d+:/.test(key)) {
        stamps.push(lrcTime(key, row));
      } else if (!metadata.test(key)) break;
      text = text.slice(tag[0].length).trimStart();
    }
    if (!stamps.length) {
      if (text) pending.push({row, text});
      return;
    }
    if (/\[\d+:/.test(text)) invalid(row, '的整行时间标签应连续放在行首。');
    const entry = enhanced(text, stamps[0], row);
    for (const start of stamps) {
      const delta = start - stamps[0];
      const words = entry.words?.map(w => ({t: seconds(w.t + delta), text: w.text}));
      const end = entry.end === undefined ? undefined : seconds(entry.end + delta);
      events.push({row, start, end, text: entry.text, words});
    }
  });
  if (offsetMs) warnings.push('LRC 的 offset 已叠加 ' + offsetMs + ' 毫秒，正值向后移，请试听确认。');
  return (offsetMs || 0) / 1000;
}

function readSrt(rows, events, pending) {
  function clock(s, row) {
    const m = /^(\d{1,4}):([0-5]\d):([0-5]\d)[,.](\d{3})$/.exec(s.trim());
    if (!m) invalid(row, '的 SRT 时间无效，请用 时:分:秒,毫秒。');
    return seconds(+m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 1000);
  }
  for (let i = 0; i < rows.length;) {
    if (!rows[i].trim()) { i++; continue; }
    const first = i;
    while (i < rows.length && rows[i].trim()) i++;
    const block = rows.slice(first, i).map(s => s.trim());
    const at = block.findIndex(s => s.includes('-->'));
    if (at === -1) {
      block.forEach((text, k) => pending.push({row: first + k + 1, text}));
      continue;
    }
    const row = first + at + 1;
    if (at > 1 || (at === 1 && !/^\d+$/.test(block[0]))) invalid(row, '之前缺少字幕分隔空行或序号无效。');
    const bounds = block[at].split('-->');
    if (bounds.length !== 2) invalid(row, '的字幕区间无效。');
    const [start, end] = bounds.map(v => clock(v, row));
    if (start >= end) invalid(row, '的结束时间必须晚于起点。');
    const body = block.slice(at + 1);
    if (!body.length || body.some(s => /^\d+:.*-->/.test(s))) invalid(row, '缺少字幕内容或分隔空行。');
    events.push({row, start, end, text: body.join('\n')});
  }
}

/** Parse UTF-8 text already decoded by the caller. LRC maxHold limits implicit ends only. */
export function parseLyrics(raw, duration, {offset = 0, maxHold = 7} = {}) {
  if (typeof raw !== 'string' || /[\u0000\ufffd]/.test(raw)) throw new Error('歌词文件须为有效 UTF-8 文本。');
  if (![duration, offset, maxHold].every(Number.isFinite) || duration <= 0 || maxHold <= 0)
    throw new RangeError('音频时长和歌词停留时间须为正数，偏移量须为有限秒数。');
  const rows = raw.replace(/^\uFEFF/, '').split(/\r\n?|\n/);
  const events = [], lines = [], pending = [], warnings = [];
  if (rows.some(s => /^\s*\d+:.*-->/.test(s))) readSrt(rows, events, pending);
  else offset += readLrc(rows, events, pending, warnings);
  if (pending.length) warnings.push('有 ' + pending.length + ' 行歌词缺少时间，保留在 pending，需校准后才能显示。');

  // Group repeated timestamps before calculating the next stop. An empty timed
  // LRC row stops the previous line even when it has no text of its own.
  const groups = new Map();
  for (const e of events) {
    const start = seconds(e.start + offset);
    const end = e.end === undefined ? undefined : seconds(e.end + offset);
    if (start < 0 || start > duration || (e.text && start === duration) || end > duration) {
      if (e.text) pending.push({row: e.row, text: e.text});
      warnings.push('歌词第 ' + e.row + ' 行时间超出音轨，需校准。');
      continue;
    }
    if (!groups.has(start)) groups.set(start, []);
    if (e.text) groups.get(start).push({...e, start, end});
  }
  const times = [...groups.keys()].sort((a, b) => a - b);
  times.forEach((start, i) => {
    const group = groups.get(start);
    if (!group.length) return;
    const first = group[0];
    const next = times[i + 1] ?? duration;
    const explicit = group.find(e => e.end !== undefined)?.end;
    const end = explicit ?? Math.min(next, seconds(start + maxHold));
    if (group.some(e => e.end !== undefined && e.end !== end) || end <= start || end > next)
      invalid(first.row, '的结束时间与其他字幕冲突，请重新校准。');
    const line = {start, end, text: group.map(e => e.text).join('\n')};
    for (const e of group) {
      if (!e.words) continue;
      const words = e.words.map(w => ({t: seconds(w.t + offset), text: w.text}));
      if (words.some(w => w.t < start || w.t >= end)) invalid(e.row, '的逐字时间超出显示区间，请核对时间或 maxHold。');
      if (group.length === 1) line.words = words;
    }
    if (group.length > 1)
      warnings.push('第 ' + first.row + ' 行起有同一时间的歌词，已合并为多行同步显示，未套用逐字动效。');
    lines.push(line);
  });
  pending.sort((a, b) => a.row - b.row);
  return {lines, pending: pending.map(p => p.text), warnings};
}
