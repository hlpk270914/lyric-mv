// Local launcher. Only the selected mv.mjs command may build or write a project.
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import {createInterface} from 'node:readline';
import {stripVTControlCharacters} from 'node:util';
import {home, json, workspace} from './lib/io.mjs';

const root = path.join(home, 'projects');
const clean = s => stripVTControlCharacters(String(s)).replace(/[\x00-\x1f\x7f-\x9f]/g, ' ');
const cancel = Symbol('cancel'), exit = Symbol('exit');

function list() {
  const items = [];
  console.log('\n本地项目  ' + root);
  for (const entry of fs.existsSync(root) ? fs.readdirSync(root, {withFileTypes:true}) : []) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const id = entry.name;
    try {
      const file = path.join(workspace(id), 'project.json');
      if (!fs.existsSync(file) || !fs.lstatSync(file).isFile()) continue;
      const {title, fps, shots} = json(file);
      const label = clean(title && title !== id ? title + '  (' + id + ')' : id);
      items.push({id, label});
      console.log('  ' + items.length + '   ' + label + '  ·  ' + Number(fps) + ' fps  ·  ' +
        (Array.isArray(shots) ? shots.length : 0) + ' 镜');
    } catch (e) {
      console.warn('  已跳过 ' + clean(id) + '，无法读取项目。' + clean(e.message));
    }
  }
  if (!items.length) console.log('  暂无可用项目。');
  return items;
}

function filePath(value) {
  const quoted = /^(".*"|'.*')$/.test(value);
  const file = path.resolve(home, quoted ? value.slice(1,-1) : value);
  if (!fs.statSync(file, {throwIfNoEntry:false})?.isFile())
    throw Error('找不到文件，请每次拖入一个文件。\n' + file);
  return file;
}

async function studio() {
  const ui = createInterface({input:process.stdin, output:process.stdout, crlfDelay:Infinity});
  const lines = ui[Symbol.asyncIterator]();
  ui.on('SIGINT', () => ui.close());
  async function ask(prompt, optional = false) {
    ui.setPrompt(prompt + '  › ');
    ui.prompt();
    const {done,value} = await lines.next();
    if (done) throw exit;
    const v = value.trim();
    if (v === ':q' || (!optional && !v)) throw cancel;
    return v;
  }
  async function run(...args) {
    // Let the preview process receive a real console Ctrl+C, including on Windows.
    const raw = process.stdin.isRaw;
    const hold = () => {};
    process.on('SIGINT', hold);
    ui.pause();
    if (raw) process.stdin.setRawMode(false);
    try {
      const child = spawn(process.execPath, [path.join(home,'mv.mjs'), ...args],
        {cwd:home, shell:false, stdio:['ignore','inherit','inherit']});
      const [code,signal] = await once(child,'close');
      if (signal === 'SIGINT') throw cancel;
      if (code !== 0) throw Error('操作未完成。请检查上方提示后重试。');
    } finally {
      process.off('SIGINT', hold);
      if (raw) process.stdin.setRawMode(true);
      ui.resume();
    }
  }
  async function create() {
    console.log('\n新项目  ·  输入 :q 可取消。音频和歌词会复制到新目录。');
    const id = await ask('项目名（汉字、字母、数字、短横或下划线）');
    if (fs.existsSync(workspace(id))) throw Error('项目已存在，请另取名称。');
    const audio = filePath(await ask('输入或拖入音频文件'));
    const words = await ask('歌词文件（UTF-8 的 LRC、SRT 或待标时文本，回车跳过）', true);
    const args = ['new',id,'--audio',audio];
    if (words) args.push('--lyrics',filePath(words));
    const style = await ask('分镜草稿  1 海岸插画   2 动态印刷字   回车取消');
    if (style !== '1' && style !== '2') throw Error('请选择 1 或 2。');
    await run(...args,'--style',style === '1' ? 'tide' : 'press');
    await run('plan',id);
    console.log('已建立草稿。可以在 Codex 中用 $lyric-mv 为这首曲子定制镜头。');
    return {id,label:id};
  }
  async function project({id,label}) {
    for (;;) {
      console.log('\n' + label + '  ·  1 浏览器预览    2 分镜抽帧    3 样片    4 全曲工作版');
      console.log('  5 制作计划    6 放映    7 审片记录    8 进度    9 保存快照    D 交付工程');
      const action = await ask('输入编号，回车返回项目列表', true);
      if (!action || action === '0') return;
      if (action === '1') {
        console.log('预览期间保持窗口开启，按 Ctrl+C 停止服务。');
        await run('preview',id);
      } else if (action === '2') {
        await run('board',id);
      } else if (action === '3') {
        const start = await ask('起点秒数（回车自动选取高能量片段）',true);
        const seconds = await ask('样片秒数（回车 16 秒，至曲尾截止）',true) || '16';
        if (![start || '0', seconds].every(s => /^(?:\d+\.?\d*|\.\d+)$/.test(s) && Number.isFinite(+s))
            || +seconds <= 0) throw Error('请填写非负起点和正时长，单位为秒。');
        await run('sample',id,'--seconds',seconds,...(start ? ['--start',start] : []));
        console.log('请回看样片，检查画面层次、歌词可读性和音画同步。');
      } else if (action === '4') {
        const height = await ask('全曲渲染耗时并占用磁盘。输入 720、1080 或 2160 开始，回车取消',true);
        if (!height) continue;
        if (!['720','1080','2160'].includes(height)) throw Error('请选择列出的画面高度。');
        await run('render',id,'--height',height);
        console.log('工作版仅供审看，尚需核对美术和声音。');
      } else if(action==='5')await run('plan',id);
      else if(action==='6'){
        console.log('离线浏览器以 1 倍速静音放映并记录数据。另请打开成片观看和听检。');
        await run('play',id);
      }else if(action==='7')await run('review',id);
      else if(action==='8')await run('progress',id);
      else if(action==='9')await run('checkpoint',id,'--label',(await ask('版本名（选填）',true))||'save');
      else if(/^d$/i.test(action)){
        const target=(await ask('填写新交付文件夹的路径')).replace(/^"|"$/g,'');
        const pinned=fs.existsSync(path.join(workspace(id),'cloud.lock.json'));
        const bundle=pinned&&/^y$/i.test(await ask('默认仅附云端锁，影片可离线播放。需嵌入已授权的共享素材供离线编辑时输入 Y（会增加体积）',true));
        await run('deliver',id,'--to',path.resolve(home,target),...(bundle?['--offline']:[]));
      }else console.log('请输入 1 到 9 或 D。');
    }
  }
  console.log('Lyric MV 2  ·  本地制作\n建议先用 Codex 的 $lyric-mv 定制分镜，再抽帧、看样片和返修。');
  try {
    for (;;) {
      try {
        const items = list();
        const choice = await ask('输入项目编号，N 新建，回车退出',true);
        if (!choice || choice === '0') return;
        const item = /^n$/i.test(choice) ? await create() : /^\d+$/.test(choice) && items[Number(choice)-1];
        if (!item) throw Error('项目编号无效。');
        await project(item);
      } catch (e) {
        if (e === exit) return;
        if (e !== cancel) console.error(clean(e.message));
      }
    }
  } finally { ui.close(); }
}

if (process.argv.length === 2) await studio();
else if (process.argv.length === 3 && process.argv[2] === '--list') list();
else { console.error('用法  node studio.mjs [--list]'); process.exitCode=1; }
