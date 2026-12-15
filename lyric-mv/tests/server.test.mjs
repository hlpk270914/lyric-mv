import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {once} from 'node:events';
import {get} from 'node:http';
import {mkdtemp, mkdir, realpath, rm, symlink, unlink, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {serve} from '../lib/server.mjs';
import {frameSocketHandler} from '../vendor/wsframes.mjs';

async function fixture(t, upgrade) {
  const temp = await realpath(tmpdir());
  const dir = await mkdtemp(path.join(temp, 'lyric-mv-server-'));
  let app;
  t.after(async () => {
    await app?.close();
    if (path.dirname(dir) === temp && path.basename(dir).startsWith('lyric-mv-server-'))
      await rm(dir, {recursive: true, force: true});
  });
  await mkdir(path.join(dir, 'assets', '场景'), {recursive: true});
  await writeFile(path.join(dir, 'assets', '场景', '夜 空.PNG'), 'image');
  await writeFile(path.join(dir, 'audio.wav'), '0123456789');
  await writeFile(path.join(dir, 'scene.mjs'), 'export const id = 1;');
  const data = {name: '歌曲示例', lines: []};
  app = await serve({dir, data, upgrade});
  return {...app, dir, data};
}

test('loopback preview serves documented project and runtime resources', async t => {
  const {url, data} = await fixture(t);
  assert.match(url, /^http:\/\/127\.0\.0\.1:\d+$/);
  assert.deepEqual(await (await fetch(url + '/data.json')).json(), data);
  for (const [key, type] of [
    ['/?t=1.2', 'text/html'], ['/web/player.mjs', 'text/javascript'],
    ['/styles/tide.mjs', 'text/javascript'], ['/vendor/post.js', 'text/javascript'],
    ['/scene.mjs', 'text/javascript'], ['/assets/场景/夜 空.PNG', 'image/png'], ['/inter.woff2', 'font/woff2'],
  ]) {
    const response = await fetch(url + key);
    assert.equal(response.status, 200, key);
    assert.equal(response.headers.get('content-type').split(';')[0], type);
    const body = await response.arrayBuffer();
    assert.ok(body.byteLength > 0);
    assert.equal(body.byteLength, +response.headers.get('content-length'));
  }
});

test('audio: full, bounded, open, suffix and impossible ranges, plus HEAD', async t => {
  const {url} = await fixture(t);
  for (const [range, status, contentRange, text] of [
    ['', 200, null, '0123456789'], ['bytes=4-6', 206, 'bytes 4-6/10', '456'],
    ['bytes=8-', 206, 'bytes 8-9/10', '89'], ['bytes=-3', 206, 'bytes 7-9/10', '789'],
    ['bytes=9-99', 206, 'bytes 9-9/10', '9'], ['bytes=10-', 416, 'bytes */10', ''],
    ['bytes=-0', 416, 'bytes */10', ''], ['bytes=8-3', 416, 'bytes */10', ''],
  ]) {
    const response = await fetch(url + '/audio.wav', {headers: range ? {Range: range} : {}});
    assert.equal(response.status, status, range);
    assert.equal(response.headers.get('content-range'), contentRange);
    assert.equal(await response.text(), text);
  }
  const head = await fetch(url + '/audio.wav', {method: 'HEAD', headers: {Range: 'bytes=2-3'}});
  assert.equal(head.status, 206);
  assert.equal(head.headers.get('content-length'), '2');
  assert.equal(await head.text(), '');
});

function connect(url, target, headers) {
  return new Promise((resolve, reject) => {
    const req = get(url, {path: target, headers, agent: false}, response => {
      response.resume();
      resolve({status: response.statusCode});
    });
    req.on('error', reject);
    req.on('upgrade', (response, socket) => resolve({status: response.statusCode, socket}));
  });
}

test('unpublished resources, linked folders, invalid hosts and write methods are refused', async t => {
  const {url, dir} = await fixture(t);
  const link = path.join(dir, 'assets', 'linked');
  await symlink(path.join(dir, 'assets', '场景'), link, 'junction');
  try {
    for (const key of ['/assets/', '/data/', '/package.json', '/assets/logo.svg', '/vendor/LICENSE',
                       '/assets/linked/夜 空.PNG', '/assets/%2e%2e/scene.mjs', '/assets/%zz.png']) {
      const result = await connect(url, encodeURI(key).replaceAll('%25', '%'), {});
      assert.equal(result.status, 404, key);
    }
  } finally { await unlink(link); }
  assert.equal((await connect(url, '/', {Host: 'wrong.invalid'})).status, 403);
  assert.equal((await fetch(url, {method: 'POST'})).status, 405);
});

test('only same-origin /frames may upgrade and close terminates upgraded sockets', {timeout: 8000}, async t => {
  const {url, close} = await fixture(t, frameSocketHandler({frameBytes: 4, onFrame() {}}));
  const headers = {
    Origin: url, Connection: 'Upgrade', Upgrade: 'websocket',
    'Sec-WebSocket-Version': '13', 'Sec-WebSocket-Key': randomBytes(16).toString('base64'),
  };
  assert.equal((await connect(url, '/other', headers)).status, 403);
  assert.equal((await connect(url, '/frames', {...headers, Origin: 'null'})).status, 403);
  const {status, socket} = await connect(url, '/frames', headers);
  assert.equal(status, 101);
  const closed = once(socket, 'close');
  socket.resume();
  await Promise.all([close(), close(), closed]);
});
