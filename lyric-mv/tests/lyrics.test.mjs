import test from 'node:test';
import assert from 'node:assert/strict';
import {parseLyrics} from '../lib/lyrics.mjs';

test('instrumentals and unaligned text never acquire invented timings', () => {
  assert.deepEqual(parseLyrics('', 1), {lines: [], pending: [], warnings: []});
  const out = parseLyrics('\ufeff[ar:演唱]\r\n 一 \r\n\r\n二\r三', 12);
  assert.deepEqual(out.pending, ['一', '二', '三']);
  assert.equal(out.lines.length, 0);
  assert.ok(out.warnings.length);
});

test('LRC multi-tag lines, empty stops and file offset combine with project offset', () => {
  const out = parseLyrics('[ti:测试]\n[0:03.2][00:00.030] Hello\n[0:01.50]\n[offset:+150]', 10,
                          {offset: -0.05, maxHold: 2});
  assert.deepEqual(out.lines, [
    {start: 0.13, end: 1.6, text: 'Hello'},
    {start: 3.3, end: 5.3, text: 'Hello'},
  ]);
  assert.equal(out.pending.length, 0);
  assert.match(out.warnings.join(), /150/);
});

test('simultaneous original and translation remain visible together', () => {
  const out = parseLyrics('[00:01]Rain\n[00:01.000]雨\n[00:03]End\n[00:04]', 4);
  assert.deepEqual(out.lines, [
    {start: 1, end: 3, text: 'Rain\n雨'}, {start: 3, end: 4, text: 'End'},
  ]);
  assert.ok(out.warnings.length);
});

test('enhanced LRC preserves whitespace and shifts repeated word timings and final marker', () => {
  const out = parseLyrics('[0:01][0:05]<0:01>Keep <0:01.7>going<0:02.01>', 8, {offset: 0.15});
  assert.deepEqual(out.lines[0], {
    start: 1.15, end: 2.16, text: 'Keep going',
    words: [{t: 1.15, text: 'Keep '}, {t: 1.85, text: 'going'}],
  });
  assert.deepEqual(out.lines[1].words, [{t: 5.15, text: 'Keep '}, {t: 5.85, text: 'going'}]);
  assert.equal(out.lines[1].end, 6.16);
  assert.deepEqual(parseLyrics('[0:00]灯<0:00.25>光', 1).lines[0].words,
                   [{t: 0, text: '灯'}, {t: 0.25, text: '光'}]);
});

test('SRT preserves explicit durations, multi-line subtitles and optional indexes', () => {
  const raw = '1\r\n00:00:01,000 --> 00:00:09,030\r\nA\r\n甲\r\n\r\n00:00:10.500 --> 00:00:11.000\r\nB';
  assert.deepEqual(parseLyrics(raw, 12, {offset: -0.5}).lines, [
    {start: 0.5, end: 8.53, text: 'A\n甲'}, {start: 10, end: 10.5, text: 'B'},
  ]);
});

test('mixed timing, negative and past-end entries are retained for calibration', () => {
  const out = parseLyrics('[0:00]early\npending\n[0:02]usable\n[0:05]late', 4, {offset: -0.5});
  assert.deepEqual(out.lines, [{start: 1.5, end: 4, text: 'usable'}]);
  assert.deepEqual(out.pending, ['early', 'pending', 'late']);
  assert.equal(out.warnings.length, 3);
  const srt = parseLyrics('00:00:02,000 --> 00:00:03,000\npast\n\nuntimed', 2.8);
  assert.deepEqual(srt.pending, ['past', 'untimed']);
  assert.equal(srt.lines.length, 0);
});

test('invalid or conflicting intervals and offsets carry a source line number', () => {
  for (const src of [
    '[00:60.1]a', '[00:02.1000]a', '[00:02', '[offset:+100]\n[offset:-50]\n[00:05]a',
    '[00:02]<00:01>a', '[00:01]a<00:03>b<00:02>c', '[00:01]a<00:03>b\n[00:02]c',
    '[00:01]a<00:02.5>b<00:05>\n[00:04]c', '[0:01]a<0:03',
    '00:00:02,010 --> 00:00:01,000\na', '00:60:00,000 --> 01:00:00,100\na',
    '00:00:00,000 --> 00:00:04,000\na\n\n00:00:03,000 --> 00:00:05,000\nb',
  ]) assert.throws(() => parseLyrics(src, 10), /第 \d+ 行/, src);
});

test('input and timing settings are validated', () => {
  for (const args of [['', -1], ['', Infinity], ['', 1, {offset: NaN}], ['', 1, {maxHold: 0}],
                      ['\ufffd', 1], [null, 2]]) {
    assert.throws(() => parseLyrics(...args));
  }
});
