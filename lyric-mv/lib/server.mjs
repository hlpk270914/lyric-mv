// One loopback listener per project. No directory listing or project-root mount.
import {createServer} from 'node:http';
import {once} from 'node:events';
import {lstat, open, realpath} from 'node:fs/promises';
import path from 'node:path';
import {pipeline} from 'node:stream/promises';
import {fileURLToPath} from 'node:url';
import {mediaFile} from './io.mjs';

const suite = fileURLToPath(new URL('../', import.meta.url));
const font = 'node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2';
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.glb':'model/gltf-binary','.jpeg':'image/jpeg','.wav': 'audio/wav', '.woff2': 'font/woff2',
};

function route(url, dir, data) {
  let name;
  try { name = decodeURIComponent(url.split('?', 1)[0]); } catch { return null; }
  if (name === '/') return [suite, 'web/index.html'];
  if (name === '/inter.woff2') return [suite, font];
  if (name === '/audio.wav' || name === '/scene.mjs') return [dir, name.slice(1)];
  if (!name.startsWith('/')) return null;
  const relative = name.slice(1);
  const parts = relative.split('/');
  if (parts.some(s => !s || s.startsWith('.') || /[\\:*?"<>|\x00-\x1f]|[. ]$/.test(s)
      || /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(s))) return null;
  const ext = path.extname(relative).toLowerCase();
  if (parts[0] === 'assets' && ['.png','.jpg','.jpeg','.webp','.glb'].includes(ext)
      && (!data.assets||data.assets.includes(parts.slice(1).join('/')))){
    const mounted=parts.length===2&&mediaFile(data,parts[1]);
    return mounted?[path.dirname(mounted),path.basename(mounted),ext]:[dir,relative];
  }
  if(parts[0]==='scenes'&&ext==='.mjs'&&data.modules?.includes(relative))return [dir,relative];
  if(parts[0]==='three'&&[
     'three/build/three.module.js','three/build/three.core.js','three/examples/jsm/loaders/GLTFLoader.js',
     'three/examples/jsm/utils/BufferGeometryUtils.js','three/examples/jsm/utils/SkeletonUtils.js'
   ].includes(relative))return [suite,'node_modules/'+relative];
  if (['web', 'styles', 'vendor'].includes(parts[0]) && ['.mjs', '.js', '.css', '.html'].includes(ext))
    return [suite, relative];
  return null;
}

async function openFile(root, relative) {
  let filename = root, info;
  for (const part of relative.split('/')) {
    filename = path.join(filename, part);
    info = await lstat(filename);
    if (info.isSymbolicLink()) return null;
  }
  if (!info.isFile() || (root !== suite && info.nlink > 1)) return null;
  if (path.relative(filename, await realpath(filename))) return null;
  const file = await open(filename, 'r');
  try {
    const actual = await file.stat();
    if (actual.dev === info.dev && actual.ino === info.ino && actual.isFile())
      return {file, size: actual.size};
  } catch (e) {
    await file.close();
    throw e;
  }
  await file.close();
  return null;
}

function byteRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/i.exec(header);
  if (!m || (!m[1] && !m[2])) return null;
  const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const end = m[1] && m[2] ? Math.min(size - 1, Number(m[2])) : size - 1;
  return start <= end ? {start, end} : null;
}

export async function serve({dir, data, upgrade}) {
  if (!path.isAbsolute(dir) || !(await lstat(dir)).isDirectory() || path.relative(dir, await realpath(dir)))
    throw new Error('需要当前工程的绝对目录，不能使用链接。');
  const json = Buffer.from(JSON.stringify(data));
  let url, host, shutdown;
  const sockets = new Set(), requests = new Set();

  async function respond(req, res) {
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'self' blob: data: ws://"+host+"; media-src 'self' blob:; img-src 'self' blob: data:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    if (req.headers.host !== host || (req.headers.origin && req.headers.origin !== url))
      return res.writeHead(403).end();
    if (req.method !== 'GET' && req.method !== 'HEAD')
      return res.writeHead(405, {Allow: 'GET, HEAD'}).end();
    const head = req.method === 'HEAD';
    if (req.url.split('?', 1)[0] === '/data.json') {
      res.writeHead(200, {'Content-Type': 'application/json; charset=utf-8', 'Content-Length': json.length});
      return res.end(head ? undefined : json);
    }
    const asset = route(req.url, dir,data);
    const hit = asset && await openFile(...asset);
    if (!hit) return res.writeHead(404).end();
    const {file, size} = hit;
    try {
      const audio = asset[1] === 'audio.wav';
      if (audio) res.setHeader('Accept-Ranges', 'bytes');
      const partial = audio && req.headers.range !== undefined;
      const range = partial ? byteRange(req.headers.range, size) : {start: 0, end: size - 1};
      if (!range) return res.writeHead(416, {'Content-Range': 'bytes */' + size}).end();
      if (partial) res.setHeader('Content-Range', 'bytes ' + range.start + '-' + range.end + '/' + size);
      res.writeHead(partial ? 206 : 200, {
        'Content-Type': types[asset[2]??path.extname(asset[1]).toLowerCase()],
        'Content-Length': range.end - range.start + 1,
      });
      if (head || !size) return res.end();
      await pipeline(file.createReadStream(range), res);
    } finally {
      await file.close();
    }
  }

  const server = createServer((req, res) => {
    const pending = respond(req, res).catch(() => {
      if (res.headersSent) res.destroy();
      else res.writeHead(404).end();
    });
    requests.add(pending);
    pending.finally(() => requests.delete(pending));
  });
  server.on('connection', socket => {
    sockets.add(socket);
    socket.once('close', () => sockets.delete(socket));
  });
  server.on('upgrade', (req, socket, head) => {
    socket.on('error', () => socket.destroy());
    if (!upgrade || req.method !== 'GET' || req.url !== '/frames' || req.headers.host !== host
        || req.headers.origin !== url || req.headers.upgrade?.toLowerCase() !== 'websocket'
        || req.headers['sec-websocket-version'] !== '13'
        || !/^[a-zA-Z0-9+/]{22}==$/.test(req.headers['sec-websocket-key'] ?? ''))
      return socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
    try {
      if (head.length) socket.unshift(head);
      Promise.resolve(upgrade(req, socket)).catch(() => socket.destroy());
    } catch { socket.destroy(); }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  host = '127.0.0.1:' + server.address().port;
  url = 'http://' + host;
  return {
    url,
    async close() {
      shutdown ??= new Promise(resolve => {
        server.close(resolve);
        for (const socket of sockets) socket.destroy();
      });
      await shutdown;
      await Promise.allSettled(requests);
    },
  };
}
