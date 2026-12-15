// In-memory synthetic cues and review records. No project or user media is read or written.
import test from 'node:test';
import assert from 'node:assert/strict';
import {parseLyrics} from '../lib/lyrics.mjs';
import {suggest, timeline} from '../lib/project.mjs';
import {range} from '../lib/jobs.mjs';
import {keyframes} from '../lib/board.mjs';
import {rubric, validateReview} from '../lib/review.mjs';

function audio(duration = 10) {
  const frames = Math.ceil(duration * 60);
  return {duration, frames, fps: 60, beats: [], bpm: null, onsets: [],
    rms: Array(frames).fill(0.5), warnings: []};
}
const shot = (id, at, extra = {}) => ({
  id, at, hit: at, view: 'wide', enter: 'cut', draft: false, intent: '合成测试镜头', ...extra,
});
const project = (shots, extra = {}) => ({
  shots, style: 'tide', seed: 42, fps: 30, brief: '测试构图', cast: {}, ...extra,
});
function castProject() {
  return project([
    shot('a', 0), shot('b', 2, {style: 'plate', enter: 'fade', cast: '甲', frames: ['一.png', '二.webp']}),
    shot('c', 6, {style: 'press', enter: 'cut', view: 'travel'}),
  ], {cast: {甲: {sheet: '设定.jpg', design: '合成角色造型约束'}}});
}
const board = (p, f = audio(), txt = '') => timeline(p, f, parseLyrics(txt, f.duration));

test('without pulse evidence, suggested compositions remain drafts with no beat claims', () => {
  const f = audio(26);
  const shots = suggest(f, [], 'tide');
  assert.ok(shots.length >= 2);
  const data = board(project(shots), f);
  assert.equal(data.shots[0].at, 0);
  assert.equal(data.shots.at(-1).end, f.duration);
  for (const s of data.shots) {
    assert.equal(s.draft, true);
    assert.equal(s.beatDistance, null);
    assert.ok(s.at <= s.hit && s.hit < s.end);
    assert.deepEqual(s.lineNumbers, []);
  }
  assert.ok(data.issues.length >= shots.length);
  assert.deepEqual(f.beats, []);
});

test('suggestions follow actual phrase boundaries and available transients', () => {
  const f = audio(16);
  f.beats = [5.56, 11.2];
  f.onsets = [{t: 1, s: 0.15}, {t: 2.25, s: 0.9}, {t: 5.2, s: 1}];
  const lyrics = parseLyrics('[00:05.25]声', f.duration);
  const withLines = suggest(f, lyrics.lines, 'tide');
  assert.equal(withLines[1].at, 5.25);
  assert.equal(withLines[0].hit, 2.25);
  assert.equal(suggest(f, [], 'tide')[1].at, 5.56);
});

test('lyrics can cross shots, shift independently and remain pending without timestamps', () => {
  const p = project([shot('one', 0), shot('two', 3), shot('three', 7)]);
  const f = audio();
  const lrc = parseLyrics('[00:01]甲\n[00:03]乙\n[00:06]丙\n[00:07]', f.duration);
  assert.deepEqual(timeline(p, f, lrc).shots.map(s => s.lineNumbers), [[1], [2, 3], []]);
  const srt = parseLyrics('1\n00:00:01,000 --> 00:00:06,900\n跨镜', f.duration, {offset: 0.25});
  assert.deepEqual(timeline(p, f, srt).shots.map(s => s.lineNumbers), [[1], [1], [1]]);
  const pending = board(p, f, '暂未打轴');
  assert.deepEqual(pending.pending, ['暂未打轴']);
  assert.ok(pending.issues.length);
  const tiny = board(p, f, '00:00:01,001 --> 00:00:01,003\n短句');
  assert.ok(tiny.issues.length, 'A cue shorter than the sample grid has no visible frame');
});

test('rebuilding with a removed keyword cannot retain a stale label', () => {
  const f = audio(), parsed = parseLyrics('[00:01]彩虹', f.duration);
  const p = project([shot('a', 0)]);
  const marked = timeline({...p, keywords: {1: '彩虹'}}, f, parsed);
  assert.equal(marked.lines[0].keyword, '彩虹');
  assert.equal(timeline(p, f, parsed).lines[0].keyword, undefined);
  assert.equal(marked.lines[0].keyword, '彩虹');
});

test('invalid views, assets, motion ranges and duplicate shot IDs have no fallback', () => {
  for (const extra of [
    {view: 'missing'}, {style: 'unknown'}, {enter: 'unsupported'}, {blend: 0},
    {hit: 10}, {hit: -1}, {image: 'image.png'}, {style: 'plate'},
    {style: 'plate', frames: []}, {style: 'plate', image: 'bad.svg'},
    {style: 'plate', image: 'one.png', frames: ['two.png']},
  ]) assert.throws(() => board(project([shot('x', 0, extra)])), JSON.stringify(extra));
  assert.throws(() => board(project([shot('x', 1)])));
  assert.throws(() => board(project([shot('x', 0), shot('x', 2)])));
  assert.throws(() => board(project([shot('x', 0), shot('y', 4), shot('z', 3)])));
});

test('cast needs reference, artwork and design; protect both entry and exit transitions', () => {
  const p = castProject();
  assert.deepEqual(board(p).assets.sort(), ['设定.jpg', '一.png', '二.webp'].sort());
  assert.throws(() => board({...p, cast: {}}));
  for (const i of [1, 2]) {
    const transition = castProject();
    transition.shots[i].enter = 'shatter';
    assert.throws(() => board(transition));
  }
  const noArt = castProject();
  delete noArt.shots[1].frames;
  assert.throws(() => board(noArt));
  const noDesign = castProject();
  noDesign.cast.甲.design = '  ';
  assert.ok(board(noDesign).issues.length);
});

test('frame-exact cuts and board sampling agree at floating-point boundaries', () => {
  const shots = [shot('one', 0), shot('single', 0.14), shot('last', 0.16)];
  const data = board(project(shots, {fps: 50}), audio(0.5));
  assert.deepEqual(keyframes(data.shots[1], 50), [7, 7, 7]);
  assert.throws(() => board(project([shot('a', 0), shot('b', 0.139), shot('c', 0.14)], {fps: 50})));
});

test('short clips produce one valid frame, and full renders cannot become excerpts', () => {
  const f = audio(1 / 48000);
  const data = board(project(suggest(f, [], 'press'), {style: 'press', fps: 24}), f);
  assert.equal(data.shots.length, 1);
  assert.deepEqual(range(data, {}, true), {fps: 24, width: 1280, height: 720, first: 0, frames: 1});
  assert.deepEqual(range(data, {height: 2160}, false), {fps: 24, width: 3840, height: 2160, first: 0, frames: 1});
  assert.throws(() => range(data, {seconds: 2}, false));
  assert.throws(() => range(data, {start: 0}, false));
  for (const opt of [{seconds: 0}, {seconds: NaN}, {start: -1}, {height: 600}])
    assert.throws(() => range(data, opt, true));
});

test('sample picks sustained energy and clamps an explicitly selected tail', () => {
  const f = audio(10);
  f.rms.fill(0).fill(1, 180, 300);
  const data = board(project([shot('a', 0)]), f);
  assert.deepEqual(range(data, {seconds: 2}, true), {fps: 30, width: 1280, height: 720, first: 90, frames: 60});
  assert.equal(range(data, {start: 9.5, seconds: 5}, true).frames, 15);
  const fractional = board(project([shot('a', 0)], {fps: 24}), audio(1.001));
  assert.equal(range(fractional, {}, false).frames, 25);
  assert.throws(() => range(fractional, {start: 1.01}, true), 'A rounded frame index cannot legalise an out-of-bounds start');
});

// Deliberately synthetic state. Do not generate or save actual review receipts in a unit test.
function reviewFixture() {
  const data = board(castProject(), audio(), '[00:01]模拟');
  const refs = {revision: 'test-revision', board: 'test-board', sample: 'test-sample', full: 'test-full'};
  data.revision = refs.revision;
  const state = {refs, board: {warnings: []}, sample: {warnings: []}, full: {warnings: []}};
  const form = rubric(data, state);
  form.notes = 'synthetic test only';
  form.decision = 'approved';
  for (const v of [...Object.values(form.checks), ...form.characters, ...form.shots]) {
    v.pass = true;
    v.notes = 'synthetic test only';
  }
  return {data, state, form};
}

test('complete matching in-memory review passes, pending and partial reviews fail', () => {
  const {data, state, form} = reviewFixture();
  assert.deepEqual(validateReview(data, state, form), []);
  assert.ok(validateReview(data, state, null).length);
  assert.ok(validateReview(data, state, rubric(data, state)).length);
  assert.ok(validateReview({...data, issues: ['未标时']}, state, form).length);
  for (const k of ['board', 'sample', 'full']) {
    assert.ok(validateReview(data, {...state, [k]: null}, form).length);
  }
  for (const k of Object.keys(state.refs)) {
    assert.ok(validateReview(data, state, {...form, [k]: 'stale'}).length, k);
  }
  for (const patch of [
    {decision: 'pending'}, {notes: ' '}, {shots: form.shots.slice(1)}, {characters: []},
    {checks: {...form.checks, type: {pass: false, notes: 'not checked'}}},
    {checks: {...form.checks, playback: {pass: true, notes: ' '}}},
  ]) assert.ok(validateReview(data, state, {...form, ...patch}).length);
});

test('review matches the current cast reference and has no contradictory shot outcomes', () => {
  const {data, state, form} = reviewFixture();
  const wrongSheet = [{...form.characters[0], sheet: '旧版.png'}];
  assert.ok(validateReview(data, state, {...form, characters: wrongSheet}).length);
  const conflicting = [...form.shots, {...form.shots[0], pass: false}];
  assert.ok(validateReview(data, state, {...form, shots: conflicting}).length);
});
