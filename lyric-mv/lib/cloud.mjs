import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {need,save,hash,json,local,copyOnce,folder,goodId,sig} from './io.mjs';
import {github,repo,branch,sha} from './cloud-github.mjs';
import {catalog,filter,graph,values,keyOf,checkBytes} from './cloud-store.mjs';
import {publish} from './cloud-store.mjs';

const marker='cloud.task.json',lockfile='cloud.lock.json';
const plain=x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const aliasOk=a=>goodId(a)&&!Object.hasOwn(Object.prototype,a)&&a!=='prototype';
const nameOf=f=>path.basename(f.path);
const exists=(root,name)=>fs.lstatSync(path.join(root,name),{throwIfNoEntry:false})!==undefined;
const lockedFile=dir=>exists(dir,lockfile)?json(local(dir,lockfile)):null;
const active=dir=>{
  const p=path.join(dir,'.production.lock'),s=fs.lstatSync(p);
  need(s.isFile()&&s.nlink===1&&s.size<4096&&!path.relative(p,fs.realpathSync(p)),'任务锁路径异常');
  const lock=json(p);
  need(lock.pid===process.pid&&lock.token,'需要持有本工程的制作锁');
  return lock;
};
// Cache roots are direct children of this project, never taken from lock or catalog paths.
function task(dir,create=false){
  const id=sig(fs.realpathSync(dir));
  if(!exists(dir,marker)){
    if(!create)return null;
    const token=randomUUID(),root='cloud-cache-'+token;
    fs.mkdirSync(path.join(dir,root));
    fs.writeFileSync(path.join(dir,root,'owner.json'),JSON.stringify({token,id}),{flag:'wx'});
    save(path.join(dir,marker),{id,token,peak:0,downloaded:0,names:[]});
  }
  const m=json(local(dir,marker));
  need(m.id===id&&/^[a-f0-9-]{36}$/.test(m.token)&&Array.isArray(m.names)&&m.names.every(n=>/^[0-9a-f]{64}\.(json|png|jpg|webp|wav)$/.test(n)),'任务身份无效');
  const root=local(dir,'cloud-cache-'+m.token,'','dir'),owner=json(local(root,'owner.json'));
  need(owner.token===m.token&&owner.id===id,'任务目录归属不符');
  const saveMeta=()=>save(path.join(dir,marker),m);
  const measure=()=>{
    const files=fs.readdirSync(root).filter(n=>n!=='owner.json');
    let bytes=0;
    for(const n of files){
      need(m.names.includes(n.replace(/\.part$/,'')),'未登记文件，拒绝清理 '+n);
      bytes+=fs.statSync(local(root,n)).size;
    }
    return {bytes,files};
  };
  return {root,m,measure,saveMeta};
}
export function spaceBudget(dir,{downloadBytes=0,renderBytes=0,expandedBytes=0,freeBytes}={}){
  const stat=fs.statfsSync(dir),free=freeBytes??stat.bavail*stat.bsize;
  const estimate=downloadBytes+renderBytes+expandedBytes+32*1024*1024;
  need([downloadBytes,renderBytes,expandedBytes,free,estimate].every(v=>Number.isSafeInteger(v)&&v>=0)&&estimate<=free,'磁盘空间不足，预计需 '+estimate+' B，可用 '+free+' B。请缩短试拍或降低尺寸。');
  return {downloadBytes,expandedBytes,renderBytes,estimate,free};
}
function checked(root,f){
  const p=local(root,nameOf(f));
  need(fs.statSync(p).size===f.bytes&&hash(p)===f.sha256,'素材大小或摘要异常 '+f.path);
  return p;
}
function located(dir,f,c){
  const n=nameOf(f);
  if(exists(dir,'cloud.offline')){
    const offline=local(dir,'cloud.offline','','dir');
    if(exists(offline,n))return checked(offline,f);
  }
  if(c&&exists(c.root,n)){
    need(c.m.names.includes(n),'缓存未登记 '+n);
    return checked(c.root,f);
  }
}
function pinned(lock){
  need(lock?.format===1&&lock.repo===repo&&lock.branch===branch&&plain(lock.bindings),'非本仓库的锁文件');
  const unique=new Map();
  for(const [alias,b] of Object.entries(lock.bindings)){
    need(aliasOk(alias)&&sha(b.commit)&&Array.isArray(b.entries),'锁定版本无效');
    const {closure,by}=graph(b.entries),entries=closure(b.key);
    need(entries.length===b.entries.length,'存在未引用的依赖');
    values(by.get(b.key),b.params);
    for(const e of entries)unique.set(e.file.path,{f:e.file,e,commit:b.commit});
  }
  return [...unique.values()];
}
async function transfer(dir,list,remote,opt={}){
  let c=task(dir);
  const missing=list.filter(({f})=>!located(dir,f,c));
  const budget=spaceBudget(dir,{downloadBytes:missing.reduce((s,r)=>s+r.f.bytes,0),freeBytes:opt.freeBytes});
  if(!missing.length)return {...budget,downloadedNow:0,peak:c?.m.peak??0};
  const describe=rows=>rows.map(({e,f,commit})=>keyOf(e)+' '+commit+' '+f.path).join('\n');
  need(!opt.offlineOnly&&process.env.MV_OFFLINE!=='1','断网，缺少\n'+describe(missing));
  c??=task(dir,true);
  const {m,root,measure,saveMeta}=c;
  for(const [i,{f,commit,e}] of missing.entries()){
    const name=nameOf(f),part=name+'.part';
    if(!m.names.includes(name)){m.names.push(name);saveMeta()}
    if(exists(root,part))fs.unlinkSync(local(root,part));
    let fd;
    try{
      fd=fs.openSync(path.join(root,part),'wx');
      let bytes=0;
      for await(const chunk of await remote.read(commit,f.path)){
        opt.signal?.throwIfAborted();
        bytes+=chunk.length;need(bytes<=f.bytes,'超出锁定大小');
        let pos=0;
        while(pos<chunk.length){const n=fs.writeSync(fd,chunk,pos,chunk.length-pos);need(n>0,'写入中断');pos+=n}
      }
      fs.closeSync(fd);fd=undefined;
      const temp=local(root,part);
      need(bytes===f.bytes&&hash(temp)===f.sha256,'下载大小或 SHA-256 不符');
      checkBytes(fs.readFileSync(temp),path.extname(name).slice(1),e);
      opt.signal?.throwIfAborted();
      fs.renameSync(temp,path.join(root,name));
      m.downloaded+=bytes;
    }catch(error){
      throw Error('取用失败 '+error.message+'，尚缺\n'+describe(missing.slice(i)));
    }finally{
      if(fd!==undefined)fs.closeSync(fd);
      m.peak=Math.max(m.peak,measure().bytes);saveMeta();
    }
  }
  return {...budget,downloadedNow:budget.downloadBytes,peak:m.peak};
}
export async function hydrate(dir,opt={},remote=github()){
  const lock=lockedFile(dir);
  if(lock)return transfer(dir,pinned(lock),remote,opt);
}
export async function previewAsset(dir,key,remote=github()){
  const {commit,entries}=await catalog(remote),e=graph(entries).by.get(key);
  need(e,'没有该版本 '+key);
  const info=await transfer(dir,[{e,f:e.preview,commit}],remote);
  return {...info,file:located(dir,e.preview,task(dir))};
}
export async function search(opt={},remote=github()){
  const {commit,entries}=await catalog(remote);
  return {commit,entries:filter(entries,opt)};
}
export async function select(dir,items,remote=github()){
  const lock=lockedFile(dir)??{format:1,repo,branch,bindings:{}};
  const locals=exists(dir,'assets.json')?json(local(dir,'assets.json')).current:{};
  const {entries,commit}=await catalog(remote),{closure,by}=graph(entries);
  const seen=new Set(),result=[];
  for(const {key:raw,as,params={}} of items){
    const key=raw.replace(/^cloud:/,''),e=by.get(key),alias=as??e?.id;
    need(e&&aliasOk(alias)&&!seen.has(alias),'版本不存在或别名无效 '+key);
    need(!Object.hasOwn(locals,alias),'代号已被本地素材使用 '+alias);
    seen.add(alias);
    const deps=closure(key);
    need(deps.every(row=>row.status!=='deprecated'),'该版本或依赖已弃用');
    lock.bindings[alias]={key,commit,params:values(e,params),entries:deps};
    result.push({key,as:alias,commit});
  }
  await transfer(dir,pinned(lock),remote);
  resolveCloud(dir,lock);
  save(path.join(dir,lockfile),lock);
  return result;
}
export function resolveCloud(dir,lock=lockedFile(dir)){
  const files={},recipes={};
  if(!lock)return {files,recipes,lock};
  pinned(lock);const c=task(dir);
  for(const [alias,b] of Object.entries(lock.bindings)){
    const dependencies={};
    for(const e of b.entries){
      const f=e.file,file=located(dir,f,c),extension=path.extname(f.path);
      need(file,'缺少 '+keyOf(e)+'，请执行 hydrate');
      const root=keyOf(e)===b.key;
      if(extension==='.json'){
        const v=values(e,json(file),true);
        if(root)recipes[alias]={...v,...b.params,dependencies};
        else dependencies[e.id]=v;
      }else{
        const name=(root?alias:alias+'-'+e.id)+extension;
        need(!Object.hasOwn(files,name),'素材资源重名 '+name);
        files[name]=file;
        if(!root)dependencies[e.id]=name;
      }
    }
  }
  return {files,recipes,lock};
}
export function exportCloud(dir,dest,offline=false){
  const lock=lockedFile(dir);if(!lock)return;
  const list=pinned(lock);
  copyOnce(local(dir,lockfile),path.join(dest,lockfile));
  if(!offline)return;
  const out=folder(dest,'cloud.offline'),c=task(dir);
  console.warn('离线交付嵌入 '+list.reduce((s,r)=>s+r.f.bytes,0)+' B，请保留每项许可，仅限获准范围。');
  for(const {e,f} of list){
    need(e.distribute&&e.reuse,'不可嵌入 '+e.id);
    copyOnce(located(dir,f,c),path.join(out,nameOf(f)),f.sha256);
  }
}
// Only directories minted here are eligible for recycling. Keep unsaved data
// and edited files even when a movie has already been delivered.
export function stageFor(dir){
  active(dir);
  const {m,saveMeta}=task(dir,true);
  const name='cloud-stage-'+m.token;
  if(!m.stage){
    fs.mkdirSync(path.join(dir,name));
    m.stage=true;saveMeta();
  }
  return local(dir,name,'','dir');
}
export async function saveStage(dir,remote=github()){
  const root=stageFor(dir),{m,saveMeta}=task(dir);
  const {sources,...result}=await publish(root,remote);
  m.saved={commit:result.commit,files:Object.fromEntries(sources)};saveMeta();
  return result;
}
function recycleStage(dir,m){
  if(!m.stage)return;
  const root=local(dir,'cloud-stage-'+m.token,'','dir');
  const names=fs.readdirSync(root);
  const bytes=names.reduce((s,n)=>s+fs.statSync(local(root,n)).size,0);
  if(names.length&&(!sha(m.saved?.commit)||names.some(n=>
    !/^[a-zA-Z0-9_-]+\.(png|jpg|webp|wav|json)$/.test(n)||m.saved.files[n]!==hash(local(root,n)))))
    return {cleared:0,residual:bytes,reason:'暂存未核验或文件有变化，保留 '+path.basename(root)};
  for(const n of names)fs.unlinkSync(local(root,n));
  fs.rmdirSync(root);
  return {cleared:bytes,residual:0};
}
export function clean(dir,clearMix){
  const a=active(dir);
  need(['deliver','cloud-clean'].includes(a.command),'仅在核验交付后或明确回收时清理');
  const c=task(dir);
  if(!c)return {peak:0,cleared:0,residual:0,...(a.command==='deliver'&&clearMix?{derived:clearMix(dir,a.token)}:{})};
  const {files,bytes}=c.measure(),{m,root}=c;
  need(active(dir).token===a.token&&task(dir).root===root,'清理前任务已改变');
  const stage=recycleStage(dir,m);
  const derived=a.command==='deliver'&&clearMix?clearMix(dir,a.token):undefined;
  for(const name of files)fs.unlinkSync(local(root,name));
  if(stage?.reason||stage?.residual){m.names=[];c.saveMeta()}
  else{fs.unlinkSync(local(root,'owner.json'));fs.rmdirSync(root);fs.unlinkSync(local(dir,marker))}
  const result={peak:Math.max(bytes,m.peak),cleared:bytes,residual:0,downloaded:m.downloaded,stage,derived};
  save(path.join(dir,'cloud.usage.json'),result);
  return result;
}
