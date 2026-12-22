import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {need,local,goodId,json,hash} from './io.mjs';
import {sha} from './cloud-github.mjs';

export const format='lyric-mv-assets/1',keyOf=e=>e.id+'@'+e.version;
export const digest=b=>createHash('sha256').update(b).digest('hex');
const textFields=['title','purpose','effect','style','shot','source','example','avoid','timing'];
const fields=new Set([...textFields,'id','version','category','license','reuse','distribute','original','status','dependencies','params','file','preview','evidence','permission']);
const categories=['美术','动作','镜头','转场','声音','制作经验','特效'];
const plain=v=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;
const safeText=s=>typeof s==='string'&&s.trim().length&&s.length<=500&&!/[\x00-\x1f<>\\|\x60@]|[a-z]:|file:|\.{2}\/|(?:^|\s)\/|(?:gh[pousr]_|github_pat_|sk-)[\w-]{8}|私有|隐私|未授权|仅限本机|禁止分发|个人照片|原曲|歌词|私人|密钥|password|token\s*=/iu.test(s);
const safeKey=k=>/^[a-z][a-z0-9-]{0,55}@\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(k);
const safeParam=k=>/^[A-Za-z][A-Za-z0-9_]{0,47}$/.test(k)&&!['constructor','prototype','dependencies'].includes(k);
const ext=f=>path.extname(f.path).slice(1);
const limit=(type,preview)=>preview?512*1024:type==='json'?64*1024:8*1024*1024;
const address=(h,type)=>'objects/'+h.slice(0,2)+'/'+h+'.'+type;
function descriptor(f,preview){
  need(plain(f)&&Object.keys(f).length===3&&typeof f.path==='string'&&/^[a-f0-9]{64}$/.test(f.sha256),'文件描述无效');
  const type=ext(f);
  need(['png','jpg','webp','wav',...preview?[]:['json']].includes(type)&&address(f.sha256,type)===f.path,'禁止脚本或非哈希路径');
  need(Number.isSafeInteger(f.bytes)&&f.bytes>0&&f.bytes<=limit(type,preview),'文件超限，请缩短、降低分辨率或拆成参数');
}
export function validate(e){
  need(plain(e)&&Object.keys(e).every(k=>fields.has(k))&&goodId(e.id)&&typeof e.version==='string'&&safeKey(keyOf(e))&&categories.includes(e.category),'条目格式或类别无效');
  need(e.reuse===true&&e.distribute===true&&[true,false].includes(e.original)&&
    ['Lyric-MV-Original','CC0-1.0','CC-BY-4.0','Permission'].includes(e.license)&&
    (e.original||safeText(e.permission))&&(e.license!=='Permission'||safeText(e.permission)),'缺少复用、公开分发或上游许可 '+e.id);
  need(textFields.every(k=>safeText(e[k]))&&['evidence','permission'].every(k=>!(k in e)||safeText(e[k])),'中文说明缺失或包含敏感字段 '+e.id);
  need(['candidate','verified','deprecated'].includes(e.status)&&(e.status!=='verified'||safeText(e.evidence)),'状态或验证依据缺失');
  need(Array.isArray(e.dependencies)&&e.dependencies.length<=32&&e.dependencies.every(k=>typeof k==='string'&&safeKey(k)),'依赖必须固定版本');
  need(plain(e.params)&&Object.keys(e.params).length<=64&&Object.entries(e.params).every(([k,r])=>safeParam(k)&&Array.isArray(r)&&r.length===2&&r.every(v=>Number.isFinite(v)&&Math.abs(v)<=1e9)&&r[0]<=r[1]),'参数范围无效');
  descriptor(e.file,false);descriptor(e.preview,true);
  need(ext(e.file)==='json'||!Object.keys(e.params).length,'二进制资源不接受远端指令');
  return e;
}
export function values(e,data,complete=false){
  need(plain(data)&&(!complete||Object.keys(data).length===Object.keys(e.params).length)&&Object.entries(data).every(([k,v])=>Object.hasOwn(e.params,k)&&Number.isFinite(v)&&v>=e.params[k][0]&&v<=e.params[k][1]),'参数缺失、越界或非数值 '+e.id);
  return data;
}
export function checkBytes(b,type,entry){
  if(type==='json')return values(entry,JSON.parse(b.toString('utf8')),true);
  const ok={png:b.subarray(0,8).toString('hex')==='89504e470d0a1a0a',jpg:b[0]===255&&b[1]===216,
    webp:b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP',
    wav:b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WAVE'};
  need(ok[type]&&!/(?:Exif\x00|eXIf|xmpmeta|[A-Z]:\\Users\\|github_pat_)/i.test(b.toString('latin1')),'文件头异常或含私有元数据，请移除后复审');
}
export function graph(entries){
  const by=new Map();
  for(const e of entries){
    validate(e);const k=keyOf(e);need(!by.has(k),'重复版本 '+k);by.set(k,e);
  }
  function closure(k){
    const result=new Map(),stack=new Set(),ids=new Set();
    function visit(key){
      if(result.has(key))return;
      need(!stack.has(key)&&stack.size<32,'循环或过深依赖 '+key);
      const e=by.get(key);need(e,'缺少条目 '+key);
      need(!ids.has(e.id),'同一依赖链版本冲突 '+e.id);ids.add(e.id);
      stack.add(key);for(const d of e.dependencies)visit(d);stack.delete(key);result.set(key,e);
    }
    visit(k);return [...result.values()];
  }
  return {by,closure};
}
export function prepareStage(dir){
  dir=path.resolve(dir);
  const file=local(dir,'manifest.json');
  need(fs.statSync(file).size<=512*1024,'请分批回存');
  const input=json(file),files=new Map(),sources=new Map([['manifest.json',hash(file)]]);
  need(Object.keys(input).length===1&&Array.isArray(input.entries)&&input.entries.length>0&&input.entries.length<=64,'仅接受小批量 entries');
  let total=0;
  function pack(name,preview){
    need(typeof name==='string'&&/^[a-zA-Z0-9_-]+\.(png|jpg|webp|wav|json)$/.test(name),'只从暂存区读取单层素材');
    const p=local(dir,name),type=path.extname(name).slice(1),bytes=fs.statSync(p).size;
    need(bytes<=limit(type,preview)&&(total+=bytes)<=24*1024*1024,'素材过大，请改用参数或分批压缩');
    const b=fs.readFileSync(p),sha256=digest(b),key=address(sha256,type);
    files.set(key,b);sources.set(name,sha256);return {path:key,sha256,bytes};
  }
  const entries=input.entries.map(e=>{
    const row=validate({...e,file:pack(e.file,false),preview:pack(e.preview,true)});
    for(const f of [row.file,row.preview])checkBytes(files.get(f.path),ext(f),row);
    return row;
  });
  graph(entries);
  return {entries,files,sources,total};
}
export async function readBytes(remote,commit,p,max=2**20){
  const parts=[];let bytes=0;
  for await(const chunk of await remote.read(commit,p)){
    bytes+=chunk.length;need(bytes<=max,'远端文件超限 '+p);parts.push(chunk);
  }
  return Buffer.concat(parts);
}
export async function catalog(remote){
  const commit=await remote.head();need(sha(commit),'未找到素材分支');
  return loadIndex(remote,commit);
}
async function loadIndex(remote,commit){
  const index=JSON.parse((await readBytes(remote,commit,'index.json')).toString('utf8'));
  need(index.format===format&&Array.isArray(index.entries),'同名分支非兼容素材库，停止写入');
  graph(index.entries);return {commit,entries:index.entries};
}
export function filter(entries,opt={}){
  return entries.filter(e=>(!opt.query||[e.id,e.title,e.purpose,e.effect,e.example,e.avoid].join(' ').includes(opt.query))&&
    ['category','style','shot','status'].every(k=>!opt[k]||e[k].includes(opt[k]))&&(!opt['max-bytes']||e.file.bytes<=Number(opt['max-bytes'])));
}
function listing(entries){
  const lines=['# Lyric MV · 云端素材目录','','[机器可读索引](index.json) · 按作用、效果、风格或景别搜索。参数由工作流解释，示意图和试听按需打开。','',
    '候选只表示可试用。已验证须附复核依据。弃用项只留给旧作。Lyric-MV-Original 仅供本仓库展示与工作流复用，其他用途另核许可。',''];
  for(const category of categories){
    const group=entries.filter(e=>e.category===category);if(!group.length)continue;
    lines.push('## '+category,'');
    for(const e of group){
      lines.push('### '+e.title+' · '+keyOf(e)+' · '+({candidate:'候选',verified:'已验证',deprecated:'已弃用'})[e.status],'',
        '**作用**　'+e.purpose,'','**实际效果**　'+e.effect,'',
        '['+(ext(e.preview)==='wav'?'试听':'预览')+']('+e.preview.path+') · '+e.preview.bytes+' B · [本体]('+e.file.path+') · '+e.file.bytes+' B · '+e.style+' · '+e.shot,'',
        '- 使用　'+e.example,'- 时序　'+e.timing,'- 不适用　'+e.avoid,'- 参数范围　`'+JSON.stringify(e.params)+'`',
        '- 依赖　'+(e.dependencies.join('、')||'无'),'- 来源与许可　'+e.source+' · '+e.license+' · 可复用及公开分发',
        '- 本体 SHA-256　`'+e.file.sha256+'`',...(e.evidence?['- 依据　'+e.evidence]:[]),'');
    }
  }
  return lines.join('\n');
}
export async function publish(dir,remote){
  const stage=prepareStage(dir);
  await remote.access();
  for(let attempt=0;attempt<3;attempt++){
    const parent=await remote.head();
    const old=parent?(await loadIndex(remote,parent)).entries:[];
    const {by}=graph(old),known=new Set(old.flatMap(e=>[e.file.path,e.preview.path]));
    for(const e of stage.entries){
      const k=keyOf(e);
      need(!by.has(k)||JSON.stringify(by.get(k))===JSON.stringify(e),'同版本内容已变化，请升版 '+k);
      by.set(k,e);
    }
    const entries=[...by.values()],{closure}=graph(entries);
    for(const e of entries)closure(keyOf(e));
    const index=Buffer.from(JSON.stringify({format,entries})+'\n');
    need(index.length<=2**20,'目录超限，请先按类别分片');
    const changes=new Map([...stage.files].filter(([p])=>!known.has(p)));
    changes.set('index.json',index);changes.set('README.md',Buffer.from(listing(entries)));
    let commit=parent;
    if(entries.length!==old.length){
      try{commit=await remote.commit(parent,changes)}
      catch(e){if([409,422].includes(e.status)&&attempt<2&&await remote.head()!==parent)continue;throw e}
    }
    const confirmed=await loadIndex(remote,commit);
    need(JSON.stringify(confirmed.entries)===JSON.stringify(entries),'回读目录不一致，保留暂存区');
    for(const [p,b] of stage.files)need((await readBytes(remote,commit,p,b.length)).equals(b),'回读不一致 '+p);
    return {commit,items:stage.entries.map(keyOf),bytes:stage.total,verified:true,sources:stage.sources};
  }
}
