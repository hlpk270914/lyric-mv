import fs from 'node:fs';
import path from 'node:path';
import {folder,hash,save,json,need,copyOnce,list,checkId,local,sig,workspace,safeName} from './io.mjs';

const folders=['in','assets','scenes','art'];
const proofPath=s=>/^out\/(?:board|sample|render)-[A-Za-z0-9_-]+\/[^/]+\.(?:jpeg|jpg|webp|png|json|mp4)$/iu.test(s);
const permitted=name=>configs.includes(name)||folders.some(f=>name.startsWith(f+'/'))||proofPath(name);
// Only the portable lock belongs to the creative sources. Downloaded objects and
// optional offline delivery bundles must never enter checkpoint storage.
const configs=['project.json','scene.mjs','direction.json','assets.json','cloud.lock.json','issues.json','production.md'];
export function projectSources(dir){
  const files=configs.filter(n=>fs.existsSync(path.join(dir,n)));
  for(const n of folders)if(fs.existsSync(path.join(dir,n)))files.push(...list(dir,n));
  if(files.includes('issues.json'))for(const {evidence} of json(local(dir,'issues.json'))){
    if(evidence&&proofPath(evidence.file)){
      need(hash(local(dir,evidence.file))===evidence.sha256,'返修原始证据已更改 '+evidence.file);
      if(!files.includes(evidence.file))files.push(evidence.file);
    }
  }
  need(files.includes('project.json'),'找不到 project.json');
  return files.sort().map(name=>{
    const src=local(dir,name);
    return {name,sha256:hash(src),bytes:fs.statSync(src).size};
  });
}
function audit(source,files){
  const names=new Set();
  for(const {name,sha256,bytes} of files){
    need(permitted(name)&&!names.has(name.toLowerCase()),'不允许的快照路径 '+name);
    names.add(name.toLowerCase());
    const file=local(source,name);
    need(fs.statSync(file).size===bytes&&hash(file)===sha256,'快照校验失败 '+name);
  }
  need(names.has('project.json'),'快照没有项目定义');
}
export function duplicate(source,dest,files){
  for(const {name,sha256} of files){
    const parent=name.split('/').slice(0,-1).reduce((root,part)=>folder(root,part),dest);
    copyOnce(local(source,name),path.join(parent,path.basename(name)),sha256);
  }
  audit(dest,files);
}
// Content-addressed project checkpoints. Keep a single copy of each version of every file.
export function checkpoint(dir,label='save'){
  checkId(label);
  const files=projectSources(dir),id=sig(files).slice(0,20);
  const root=folder(dir,'history'),objects=folder(root,'objects'),record=path.join(root,id+'.json');
  for(const f of files)copyOnce(local(dir,f.name),path.join(objects,f.sha256),f.sha256);
  if(!fs.existsSync(record))save(record,{id,label,created:new Date().toISOString(),files});
  need(sig(json(record).files)===sig(files),'已有快照损坏，请检查 '+record);
  return {id,label,files:files.length};
}
export function restore(dir,id,newId){
  need(/^[a-f0-9]{20}$/.test(id),'请填写 checkpoint 输出的编号');
  const record=json(local(dir,'history/'+id+'.json'));
  need(sig(record.files).slice(0,20)===id&&record.id===id,'快照版本不符');
  const dst=workspace(newId);
  need(!fs.existsSync(dst),'还原只写入未使用的新项目名');
  const stage=fs.mkdtempSync(path.join(path.dirname(dst),'.restore-'));
  try{
    for(const n of ['in','assets','out'])folder(stage,n);
    for(const {name,sha256} of record.files){
      need(/^[a-f0-9]{64}$/.test(sha256)&&typeof name==='string','无效文件条目');
      const src=local(dir,'history/objects/'+sha256);
      const parts=name.split('/'),leaf=parts.pop();
      need(permitted(name)&&safeName(leaf),'非法快照路径');
      const d=parts.reduce((root,part)=>folder(root,part),stage);
      copyOnce(src,path.join(d,leaf),sha256);
    }
    audit(stage,record.files);
    fs.renameSync(stage,dst);
    return dst;
  }catch(e){
    if(path.dirname(fs.realpathSync(stage))===path.dirname(dst)&&path.basename(stage).startsWith('.restore-'))
      fs.rmSync(stage,{recursive:true});
    throw e;
  }
}
export function progress(dir,ref){
  const journal=path.join(dir,'jobs.jsonl');
  const events=fs.existsSync(journal)?fs.readFileSync(journal,'utf8').trim().split(/\r?\n/).filter(Boolean).map(s=>{
    try{return JSON.parse(s)}catch{return {status:'incomplete-record'}}
  }):[];
  const begun=new Set(events.filter(e=>e.status==='running').map(e=>e.token));
  for(const e of events)if(['done','paused','failed'].includes(e.status))begun.delete(e.token);
  const checkpoints=fs.existsSync(path.join(dir,'history'))?fs.readdirSync(local(dir,'history','','dir')).filter(f=>/^[a-f\d]{20}\.json$/.test(f)).map(f=>{
    const {id,label,created}=json(local(dir,'history/'+f));return {id,label,created}
  }):[];
  const running=path.join(dir,'.production.lock');
  let active=null;
  try{
    const lock=fs.lstatSync(running,{throwIfNoEntry:false});
    if(lock?.isFile()&&lock.nlink===1&&lock.size<4096)active=json(running);
  }catch(e){if(e.code!=='ENOENT'&&!(e instanceof SyntaxError))throw e}
  const parts=path.join(dir,'out','parts');
  const chunks=[];
  if(fs.existsSync(parts))for(const name of fs.readdirSync(local(dir,'out/parts','','dir'))){
    if(!/^[a-f\d]{24}$/.test(name))continue;
    const rel='out/parts/'+name+'/job.json';
    if(!fs.existsSync(path.join(dir,rel)))continue;
    const {key,revision,total,status,parts:done,error,spec,codec}=json(local(dir,rel));
    chunks.push({key,revision,total,status,completed:done.length,error,spec,codec});
  }
  let live=false;
  if(active?.pid>0){try{process.kill(active.pid,0);live=true}catch(e){live=e.code!=='ESRCH'}}
  if(!ref&&fs.existsSync(path.join(dir,'storyboard.json')))ref=json(local(dir,'storyboard.json')).revision;
  return {lastBuiltRevision:ref,active:live?active:null,chunks,last:events.filter(e=>!['progress','status'].includes(e.command)).slice(-6),interrupted:events.filter(e=>begun.has(e.token)&&(!live||e.token!==active.token)&&e.status==='running'&&e.command!=='progress'),checkpoints};
}
