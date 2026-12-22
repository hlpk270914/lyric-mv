import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

export const home=fileURLToPath(new URL('../', import.meta.url));
export const python=path.join(home, process.platform==='win32'?'.venv/Scripts/python.exe':'.venv/bin/python');
export const exec=(file,args)=>execFileSync(file,args.map(String),{windowsHide:true,stdio:'inherit',cwd:home,env:{...process.env,PYTHONUTF8:'1',PYTHONDONTWRITEBYTECODE:'1'}});
export const json=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
export const sig=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
export const need=(ok,msg)=>{if(!ok)throw Error(msg)};
export const goodId=x=>typeof x==='string'&&/^[\p{L}\p{N}][\p{L}\p{N}_-]{0,62}$/u.test(x)&&!/^(con|aux|nul|prn|com\d|lpt\d)$/i.test(x);
export const checkId=x=>{need(goodId(x),'名称请用汉字、字母、数字、短横或下划线，避开系统保留名。');return x};
export function save(p,data){
  const tmp=p+'.'+randomUUID().slice(0,10)+'.tmp';
  try{
    fs.writeFileSync(tmp,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
    fs.renameSync(tmp,p);
  }finally{fs.rmSync(tmp,{force:true})}
}
export function hash(p) {
  const h=createHash('sha256'),buf=Buffer.alloc(1024*512),fd=fs.openSync(p,'r');
  try{for(let n;(n=fs.readSync(fd,buf,0,buf.length,null));)h.update(buf.subarray(0,n))}
  finally{fs.closeSync(fd)}
  return h.digest('hex');
}
export function safeName(s){
  return typeof s==='string'&&s.length>0&&s.length<=160&&!/^[. ]|[. ]$|[\\/:*?"<>|\x00-\x1f]|^(con|aux|nul|prn|com\d|lpt\d)(\.|$)/i.test(s);
}
// No absolute paths, link traversal or aliasing another file in managed roots.
export function local(root,relative,base='',type='file'){
  need(typeof relative==='string'&&relative.split('/').every(safeName),'无效相对路径 '+relative);
  if(base)need(relative.startsWith(base+'/'),'文件应位于 '+base);
  const p=path.join(root,relative), st=fs.lstatSync(p);
  need(!path.relative(p,fs.realpathSync(p))&&(type==='dir'?st.isDirectory():st.isFile()&&st.nlink===1),
    '请使用实际目录与普通文件 '+relative);
  return p;
}
// Keep the verified object's location out of /data.json, storyboards, checkpoint
// objects and render keys. A project JSON field can never register a path here.
const mounts=new WeakMap();
export function mountMedia(data,files){
  mounts.set(data,new Map(Object.entries(files)));
}
export function mediaFile(data,name){
  return mounts.get(data)?.get(name);
}
export function assetFile(dir,name,data){
  const mounted=mediaFile(data,name);
  return mounted?local(path.dirname(mounted),path.basename(mounted)):local(dir,'assets/'+name,'assets');
}
export function folder(root,name){
  need(safeName(name),'目录名无效 '+name);
  const p=path.join(root,name);
  if(!fs.existsSync(p))fs.mkdirSync(p);
  return local(root,name,'','dir');
}
export function workspace(id){
  checkId(id);
  const root=folder(home,'projects'),p=path.join(root,id);
  return fs.existsSync(p)?local(root,id,'','dir'):p;
}
export function list(root,relative=''){
  const here=relative?local(root,relative,'','dir'):root;
  return fs.readdirSync(here,{withFileTypes:true}).flatMap(e=>{
    const rel=relative?relative+'/'+e.name:e.name;
    if(e.isDirectory())return list(root,rel);
    local(root,rel);
    return [rel];
  }).sort();
}
export function copyOnce(src,dst,sha=hash(src)){
  if(!fs.existsSync(dst))fs.copyFileSync(src,dst,fs.constants.COPYFILE_EXCL);
  need(fs.lstatSync(dst).isFile()&&!path.relative(dst,fs.realpathSync(dst))&&hash(dst)===sha,'目标同名但内容不同 '+dst);
}
export function logEvent(dir,event){
  const file=path.join(dir,'jobs.jsonl');
  if(fs.existsSync(file))local(dir,'jobs.jsonl');
  fs.appendFileSync(file,JSON.stringify({...event,at:new Date().toISOString()})+'\n');
}
export async function locked(dir,command,fn){
  const file=path.join(dir,'.production.lock'),token=randomUUID();
  for(let attempt=0;attempt<2;attempt++){
    try{fs.writeFileSync(file,JSON.stringify({pid:process.pid,command,token}),{flag:'wx'});break}
    catch(e){
      if(e.code!=='EEXIST'||attempt)throw e;
      const prev=json(file);
      need(Number.isInteger(prev.pid)&&prev.pid>0,'检查任务锁 '+file);
      try{process.kill(prev.pid,0);throw Error('同一项目任务尚在执行 '+prev.command+' PID '+prev.pid)}
      catch(error){if(error.code!=='ESRCH')throw error}
      if(json(file).token===prev.token)fs.unlinkSync(file);
    }
  }
  try{
    logEvent(dir,{command,token,status:'running'});
    const result=await fn();
    logEvent(dir,{command,token,status:result?.paused?'paused':'done',folder:result?.folder,revision:result?.revision,key:result?.key});
    return result;
  }catch(e){
    logEvent(dir,{command,token,status:'failed',error:e.message.slice(0,900)});
    throw e;
  }finally{if(fs.existsSync(file)&&json(file).token===token)fs.unlinkSync(file)}
}
