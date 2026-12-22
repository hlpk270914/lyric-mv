#!/usr/bin/env node
// A copied engine belongs to the project. Never install dependencies into a plugin cache.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';

const scripts = path.dirname(fs.realpathSync(fileURLToPath(import.meta.url)));
const bundle = path.join(scripts,'studio');
const portable = fs.existsSync(bundle);
const release = '2.2.0';
const fail = msg => {throw Error(msg)};
const read = f => JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const sha = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const isInside = (root,file) => {
  const rel=path.relative(root,file);
  return !path.isAbsolute(rel) && rel!=='..' && !rel.startsWith('..'+path.sep);
};
function checkItem(root,entry) {
  const {file,sha256,bytes}=entry;
  if(typeof file!=='string'||file.split('/').some(part=>!part||/^[. ]|[. ]$|[\\:*?"<>|\x00-\x1f]|^(con|aux|nul|prn|com\d|lpt\d)(\.|$)/i.test(part)))fail('无效的安装路径');
  const p=path.join(root,file),st=fs.lstatSync(p);
  if(!isInside(root,p)||!st.isFile()||st.nlink!==1||path.relative(p,fs.realpathSync(p))||st.size!==bytes||sha(p)!==sha256)
    fail('文件校验失败 '+file);
  return p;
}
function sourceFiles(){
  const manifest=path.join(bundle,'manifest.json'),st=fs.lstatSync(manifest);
  if(!st.isFile()||st.nlink!==1||path.relative(manifest,fs.realpathSync(manifest)))fail('运行清单路径无效');
  const {format,version,files}=read(manifest);
  const required=['setup.cmd','mv.mjs','lib/runtime.json','package.json','package-lock.json',
    'lib/cloud.mjs','lib/cloud-github.mjs','lib/cloud-store.mjs','lib/cinematic.mjs',
    'web/cinematic.mjs','web/cloud-motion.mjs','docs/CLOUD.md'];
  if(format!==1||version!==release||!Array.isArray(files)||!required.every(n=>files.some(f=>f.file===n)))
    fail('运行清单不完整或版本不符，请核对插件');
  const listed=new Set(files.map(f=>f.file.normalize('NFKC').toLowerCase()));
  if(listed.size!==files.length)fail('运行清单有同名文件');
  const {core,tutorials}=read(checkItem(bundle,files.find(f=>f.file==='lib/runtime.json')));
  if(!Array.isArray(core)||!Array.isArray(tutorials)||![...core,...tutorials].every(n=>files.some(f=>f.file===n)))
    fail('运行清单缺少核心模块或教学原件');
  return files;
}
function copyTo(base) {
  const files=sourceFiles();
  const parent=fs.realpathSync(path.dirname(base));
  const temp=fs.mkdtempSync(path.join(parent,'.lyric-install-'));
  try{
    for(const f of files){
      const input=checkItem(bundle,f),output=path.join(temp,f.file);
      fs.mkdirSync(path.dirname(output),{recursive:true});
      fs.copyFileSync(input,output,fs.constants.COPYFILE_EXCL);
      checkItem(temp,f);
    }
    fs.copyFileSync(path.join(bundle,'manifest.json'),path.join(temp,'manifest.json'),fs.constants.COPYFILE_EXCL);
    if(fs.existsSync(base))fail('安装中目标目录已有文件，请换目录');
    fs.renameSync(temp,base);
    console.log('已复制并校验',files.length,'项到',base);
  }finally{
    if(fs.existsSync(temp)&&path.dirname(fs.realpathSync(temp))===parent&&path.basename(temp).startsWith('.lyric-install-'))
      fs.rmSync(temp,{recursive:true});
  }
}
function main(args){
  const explicit=args[0]==='--workspace';
  if(explicit&&(!args[1]||args[1].startsWith('--')))fail('--workspace 后请指定现有项目根目录');
  const root=fs.realpathSync(explicit?args[1]:portable?process.cwd():path.resolve(scripts,'../../../..'));
  if(!fs.statSync(root).isDirectory())fail('工作区必须是已存在的文件夹');
  if(explicit)args=args.slice(2);
  const [cmd,...rest]=args;
  if(!cmd||cmd==='--help')return console.log('node start.mjs [--workspace 项目根目录] locate | install | doctor | examples | catalog | cloud-use | hydrate | <mv.mjs 命令与参数>');
  if(['install','locate'].includes(cmd)&&rest.length)fail('请把 --workspace 项目根目录 放在命令之前');
  const suite=path.basename(root).toLowerCase()==='lyric-mv'&&fs.existsSync(path.join(root,'mv.mjs'))?root:path.join(root,'lyric-mv');
  if(portable&&isInside(path.resolve(scripts,'../../..'),suite))fail('请用 --workspace 选择插件之外的工作目录');
  if(cmd==='locate')return console.log(JSON.stringify({suite,exists:fs.existsSync(suite),portable},null,2));
  if(!fs.existsSync(suite)){
    if(!portable||cmd!=='install')fail('未找到制作目录 '+suite+'。独立插件请在项目根目录先运行 install');
    copyTo(suite);
  }
  if(path.relative(suite,fs.realpathSync(suite))||!fs.lstatSync(suite).isDirectory())fail('请选择普通制作目录');
  const version=read(path.join(suite,'package.json'));
  if(version.name!=='lyric-mv'||version.version!==release)fail('目标目录已有其他工程或版本，未覆盖。请使用独立项目根目录');
  if(portable){
    const source=sourceFiles();
    try{
      for(const file of source)if(cmd==='install'||!file.file.startsWith('examples/moon/source/'))checkItem(suite,file);
    }catch(e){fail('现有副本有差异，未覆盖。请另选工作区或核对后在已有制作目录中独立运行 node mv.mjs。'+e.message)}
  }
  const run=(file,args,cwd)=>{
    const result=spawnSync(file,args,{stdio:'inherit',cwd,windowsHide:true,env:{...process.env,PYTHONUTF8:'1',PYTHONDONTWRITEBYTECODE:'1'}});
    if(result.error)throw result.error;
    process.exitCode=result.status??1;
  };
  if(cmd==='install'){
    if(process.platform!=='win32')fail('自动安装适用于 Windows x64。请参阅 README.md 核实本机的浏览器与依赖');
    return run('cmd.exe',['/d','/c','setup.cmd'],suite);
  }
  // Keep the caller's working directory for relative music, recipe and delivery paths.
  run(process.execPath,[path.join(suite,'mv.mjs'),...args],process.cwd());
}
try{main(process.argv.slice(2))}catch(e){console.error('Lyric MV · '+e.message);process.exitCode=1}
