// Offline exporter. The browser and encoder share one frame at a time, with no disk frame cache.
import { spawn, spawnSync } from 'node:child_process';
import { constants } from 'node:fs';
import { access, copyFile, link, mkdir, mkdtemp, rmdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';
import { chromium } from 'playwright-core';
import { frameSocketHandler } from '../vendor/wsframes.mjs';
import { serve } from './server.mjs';

const nvenc = ['-c:v', 'h264_nvenc', '-preset', 'p6', '-tune', 'hq', '-rc', 'vbr',
  '-cq', '18', '-b:v', '0', '-maxrate', '120M', '-bufsize', '240M', '-bf', '3', '-profile:v', 'high'];
const x264 = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-profile:v', 'high'];

export function encoder(size, fps) {
  // Drivers, maximum size and available hardware sessions all matter, not just encoder presence.
  const test = spawnSync(ffmpeg, ['-hide_banner', '-v', 'error', '-f', 'lavfi',
    '-i', 'color=black:s=' + size + ':r=' + fps, '-frames:v', '5', ...nvenc, '-f', 'null', '-'],
    { timeout: 15000, windowsHide: true });
  if (test.error?.code === 'ENOENT') throw test.error;
  return test.status === 0 ? nvenc : x264;
}

export function watchPage(page,fail){
  page.on('crash',()=>fail(Error('绘制页面崩溃。')));
  page.on('pageerror',fail);
  page.on('console',message=>{
    if(message.type()==='error'&&/(?:THREE\.|WebGL|shader[^a-z]|GL_INVALID|GL_OUT_OF_MEMORY)/i.test(message.text()))
      fail(Error('显卡或着色器错误 '+message.text().slice(0,1200)));
  });
}
export async function launch() {
  for (const channel of ['chrome', 'msedge']) {
    try {
      return await chromium.launch({
        channel, headless: true,
        args: ['--enable-gpu', '--force_high_performance_gpu', '--disable-renderer-backgrounding',
          '--disable-background-timer-throttling', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])]
      });
    } catch (err) {
      if (channel === 'msedge') throw new Error('无法启动本机 Chrome 或 Edge。', { cause: err });
    }
  }
}

// Executed in the page. Use absolute frame numbers so that subclips and full renders agree.
async function render({ width, height, fps, first, frames }) {
  const { create } = await import('/web/render.mjs');
  const engine = await create(document.createElement('canvas'), { width, height, flip: true });
  const pixels = new Uint8Array(width * height * 4);
  const ws = new WebSocket('ws://' + location.host + '/frames');
  try {
    await new Promise((resolve, reject) => {
      ws.onopen = () => resolve();
      ws.onerror = ws.onclose = () => reject(new Error('无法打开本机逐帧传输连接。'));
    });
    for (let i = first; i < first + frames; i++) {
      await engine.prepare(i/fps);
      engine.draw(i / fps);
      engine.readPixels(pixels);
      await new Promise((resolve, reject) => {
        ws.onmessage = e => e.data === 'ok' ? resolve() : reject(new Error('异常的逐帧确认消息。'));
        ws.onerror = ws.onclose = () => reject(new Error('逐帧传输中断，帧号 ' + i));
        ws.send(pixels);
      });
    }
    return engine.renderer;
  } finally {
    ws.close();
  }
}

async function publish(temp, output) {
  // Link within the same volume for atomic no-clobber publication. Some removable drives lack links.
  try {
    await link(temp, output);
  } catch (error) {
    if (!['EPERM', 'ENOTSUP', 'EXDEV', 'ENOSYS'].includes(error.code)) throw error;
    await copyFile(temp, output, constants.COPYFILE_EXCL);
  }
}

export async function encode({ dir, data, output, width, height, fps, first, frames, silent=false, codec, onProgress }) {
  if (![width, height].every(n => Number.isSafeInteger(n) && n > 0 && n % 2 === 0)
      || !Number.isFinite(fps) || fps <= 0 || !Number.isSafeInteger(first) || first < 0
      || !Number.isSafeInteger(frames) || frames < 1 || !Number.isSafeInteger(first + frames)) {
    throw new Error('导出需要偶数宽高、正帧率、非负整数起帧和正整数帧数。');
  }
  const input = path.join(dir, 'audio.wav');
  await access(input);
  await mkdir(path.dirname(output), { recursive: true });
  try {
    await access(output);
    throw new Error('输出文件已存在，未覆盖 ' + output);
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  const size = width + 'x' + height;
  const compression = codec==='libx264'?x264:codec==='h264_nvenc'?nvenc:encoder(size,fps);
  const start = Math.round(first * 48000 / fps);
  const samples = Math.round((first + frames) * 48000 / fps) - start;
  const tmp = await mkdtemp(path.join(path.dirname(output), '.render-'));
  const temp = path.join(tmp, 'clip.mp4');
  let service, browser, ff, stopped, socket, timer, fail;
  let received = 0, log = '';
  const failure = new Promise((_, reject) => { fail = reject; });
  failure.catch(() => {}); // errors can also arrive during navigation or shutdown
  const heartbeat = () => {
    clearTimeout(timer);
    timer = setTimeout(() => fail(new Error('导出 120 秒未推进，已接收 ' + received + ' 帧。')), 120000);
  };
  const accept = frameSocketHandler({
    frameBytes: width * height * 4,
    onError: fail,
    onFrame: bytes => new Promise((resolve, reject) => {
      if (received >= frames) return reject(new Error('收到额外画面。'));
      ff.stdin.write(bytes, err => {
        if (err) return reject(err);
        received++;
        if(received%Math.max(1,Math.round(fps*2))===0||received===frames)onProgress?.(received);
        heartbeat();
        resolve();
      });
    })
  });
  function upgrade(req, connection) {
    if (!ff || socket || req.url !== '/frames' || req.headers.origin !== service.url
        || !req.headers['sec-websocket-key']) return connection.destroy();
    socket = connection;
    accept(req, socket);
  }
  try {
    service = await serve({ dir, data, upgrade });
    browser = await launch();
    const page = await browser.newPage();
    watchPage(page,fail);
    await page.goto(service.url + '/web/export.html');
    ff = spawn(ffmpeg, [
      '-hide_banner', '-loglevel', 'error', '-nostdin', '-n', '-xerror',
      '-f', 'rawvideo', '-pixel_format', 'rgba', '-video_size', size, '-framerate', String(fps),
      '-thread_queue_size', '2', '-i', 'pipe:0', ...(silent?[]:['-ss',(start/48000).toFixed(9),'-i',input]),
      '-map','0:v:0', ...(silent?['-an']:['-map','1:a:0']),
      '-vf', 'scale=out_color_matrix=bt709:out_range=limited,format=yuv420p,setsar=1/1',
      ...compression, '-color_range', 'tv', '-color_primaries', 'bt709', '-colorspace', 'bt709', '-color_trc', 'bt709',
      ...(silent?[]:['-af', 'asetpts=PTS-STARTPTS,apad=whole_len=' + samples + ',atrim=end_sample=' + samples,
      '-ar', '48000', '-c:a', 'aac', '-b:a', '320k']),'-video_track_timescale','48000',
      '-metadata', 'comment=mv_start=' + (first / fps).toFixed(9), '-movflags', '+faststart', temp
    ], { stdio: ['pipe', 'ignore', 'pipe'], windowsHide: true });
    ff.stderr.setEncoding('utf8').on('data', s => { log = (log + s).slice(-4096); });
    ff.on('error', fail);
    ff.stdin.on('error', fail);
    stopped = new Promise(resolve => ff.once('close', (code, signal) => {
      if (code !== 0 || received !== frames) {
        fail(new Error('FFmpeg 未完成导出 (' + (signal || code) + ') ' + log.trim()));
      }
      resolve(code);
    }));
    heartbeat();
    const renderer = await Promise.race([failure, page.evaluate(render, { width, height, fps, first, frames })]);
    if (received !== frames) throw new Error('收帧数量不符 ' + received + ' / ' + frames);
    ff.stdin.end();
    const code = await Promise.race([failure, stopped]);
    if (code !== 0) throw new Error('FFmpeg 导出失败 ' + log.trim());
    clearTimeout(timer);
    await publish(temp, output);
    return { codec: compression[1], renderer, frames: received };
  } finally {
    socket?.destroy();
    if (ff && ff.exitCode == null && !ff.signalCode) {
      ff.stdin.destroy();
      ff.kill();
    }
    await stopped;
    clearTimeout(timer);
    await Promise.allSettled([browser?.close(), service?.close()]);
    await unlink(temp).catch(e => { if (e.code !== 'ENOENT') throw e; });
    await rmdir(tmp);
  }
}
