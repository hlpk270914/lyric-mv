import path from 'node:path';
import fs from 'node:fs';
import {home,local,folder,json,save,need,checkId,goodId,hash,sig,copyOnce} from './io.mjs';

const visual=/\.(?:jpg|jpeg|png|webp)$/i;
const kinds=/\.(?:jpg|jpeg|png|webp|glb|mp4|mkv|webm|mov|wav|m4a|mp3|ogg|flac|aac|opus|exr|hdr|ttf|woff2)$/i;
const stamp=book=>sig({id:book.id,op:book.op,parents:book.parents,files:book.files,origin:book.origin,recipe:book.recipe,grid:book.grid,fps:book.fps});
const readBook=dir=>fs.existsSync(path.join(dir,'assets.json'))?json(local(dir,'assets.json')):{format:1,current:{},entries:{}};

export function lineage(book,ref,seen=new Set()){
  if(seen.has(ref))return seen;
  const e=book.entries[ref];
  need(e&&stamp(e)===ref&&e.files.length,'素材目录记录已损坏 '+ref);
  seen.add(ref);
  for(const p of e.parents)lineage(book,p,seen);
  return seen;
}
function find(book,key){
  const [id,ver,...more]=String(key).replace(/^@/,'').split('~');
  need(goodId(id)&&!more.length&&(!ver||/^[a-f0-9]{8,64}$/.test(ver)),'素材引用格式为 @代号 或 @代号~版本前缀');
  const hits=ver?Object.keys(book.entries).filter(h=>h.startsWith(ver)&&book.entries[h].id===id):[book.current[id]].filter(h=>typeof h==='string');
  need(hits.length===1&&book.entries[hits[0]],'素材不存在或版本不唯一 '+key);
  lineage(book,hits[0]);
  return hits[0];
}
export function openAssets(dir){
  const book=readBook(dir),used=new Set();
  function entry(key){
    const ref=find(book,key);
    lineage(book,ref,used);
    return book.entries[ref];
  }
  function single(key){
    if(typeof key!=='string'||!key.startsWith('@'))return key;
    const row=entry(key);
    need(row.files.length===1,key+' 是序列，请用 sequence');
    return row.files[0].name;
  }
  function verify(){
    const deps={},known=new Set();
    for(const id of [...used].sort()){
      const record=book.entries[id];
      for(const file of record.files){
        if(known.has(file.name))continue;
        const target=local(dir,'assets/'+file.name,'assets');
        need(hash(target)===file.sha256,'素材与登记版本不符 '+file.name);
        known.add(file.name);
      }
      deps['record/'+id]=id;
    }
    return {deps,known,records:[...used].map(v=>({version:v,...book.entries[v]}))};
  }
  return {book,entry,single,verify};
}
export function linkProject(dir,input,cloud={}){
  const p=structuredClone(input);
  const registry=openAssets(dir),{entry}=registry;
  const aliases=new Map();
  for(const id of Object.keys(cloud.lock?.bindings??{}))
    need(!Object.hasOwn(registry.book.current,id),'云端与本曲素材代号重复，请另选 as '+id);
  for(const name of Object.keys(cloud.files??{})){
    const id=path.parse(name).name;
    need(/^[\p{L}\p{N}][\p{L}\p{N}_-]{0,120}$/u.test(id)&&name===id+path.extname(name)&&kinds.test(name)&&
      !aliases.has(id)&&!Object.hasOwn(registry.book.current,id),'云端文件别名无效或冲突 '+name);
    need(!fs.existsSync(path.join(dir,'assets',name)),'云端与本曲素材文件重名，请另选 as '+name);
    aliases.set(id,name);
  }
  const single=key=>typeof key==='string'&&key.startsWith('@')&&aliases.has(key.slice(1))
    ?aliases.get(key.slice(1)):registry.single(key);
  for(const desc of Object.values(p.cast??{}))desc.sheet=single(desc.sheet);
  for(const s of p.shots??[]){
    if(s.image)s.image=single(s.image);
    if(s.frames)s.frames=s.frames.map(single);
    if(s.resources)s.resources=Object.fromEntries(Object.entries(s.resources).map(([key,f])=>[key,single(f)]));
    for(const layer of s.layers??[]){
      if(layer.atlas){
        const rec=entry(layer.atlas);
        need(rec.grid,'不是图集 '+layer.atlas);
        layer.file=single(layer.atlas);
        layer.grid=rec.grid;
      }
      if(layer.sequence){
        const rec=entry(layer.sequence);
        need(rec.fps,'不是视频序列 '+layer.sequence);
        layer.frames=rec.files.map(f=>f.name);
        layer.fps??=rec.fps;
      }
      if(layer.frames)layer.frames=layer.frames.map(single);
      if(layer.file)layer.file=single(layer.file);
      if(layer.mask)layer.mask=single(layer.mask);
      if(layer.model)layer.model=single(layer.model);
    }
  }
  for(const track of p.mix?.tracks??[])track.file=single(track.file);
  for(const ref of p.direction?.references??[])if(ref.file)ref.file=single(ref.file);
  const verified=registry.verify();
  for(const name of aliases.values())verified.known.add(name);
  return {project:p,...verified};
}
function sharePaths(){
  const root=folder(home,'library');
  return {objects:folder(root,'objects'),sets:folder(root,'sets')};
}
// Only user-selected, explicitly reusable families enter the shared local library.
export function shelve(dir,key){
  const {book,entry,verify}=openAssets(dir);
  const ref=find(book,key),root=entry(key);
  const {records}=verify();
  for(const r of records)if(r.origin)need(r.origin.reusable===true,'来源未登记可复用 '+r.id);
  const {objects,sets}=sharePaths();
  for(const r of records)for(const f of r.files)copyOnce(local(dir,'assets/'+f.name),path.join(objects,f.sha256),f.sha256);
  const label=root.id+'~'+ref.slice(0,16);
  save(path.join(sets,label+'.json'),{ref,records});
  return label;
}
function checkout(book,key,dir){
  need(/^([\p{L}\p{N}_-]+)~[0-9a-f]{16}$/u.test(key),'需要 shelve 输出的素材版本');
  const {objects,sets}=sharePaths();
  const {ref,records}=json(local(sets,key+'.json'));
  for(const {version,...record} of records){
    need(stamp(record)===version,'素材库摘要不符');
    for(const file of record.files){
      need(/^[0-9a-f]{64}$/.test(file.sha256)&&/^[\w\p{L}\p{N}-]+\.\w+$/u.test(file.name)&&kinds.test(file.name),'非法素材库文件');
      copyOnce(local(objects,file.sha256),path.join(dir,file.name),file.sha256);
    }
    book.entries[version]=record;
  }
  lineage(book,ref);
  const item=book.entries[ref];
  need(item.id+'~'+ref.slice(0,16)===key&&goodId(item.id),'素材库编号错误');
  book.current[item.id]=ref;
  return item.id;
}
export async function ingest(dir,recipeFile,remote){
  const filename=path.resolve(recipeFile),recipe=json(filename);
  need(Array.isArray(recipe.items)&&recipe.items.length,'素材配方需要 items');
  const book=readBook(dir),seen=new Set();
  const cloud=recipe.items.filter(op=>op.op==='library'&&typeof op.key==='string'&&op.key.startsWith('cloud:'));
  if(cloud.length){
    // One atomic cloud lock update per recipe. Keep the two independent
    // registries separate so a failed transform cannot half-apply a new lock.
    need(cloud.length===recipe.items.length,'请为 cloud: 素材单独写一份配方，避免与本曲导入部分生效');
    for(const op of cloud){
      const id=checkId(op.as??op.key.slice(6).split('@')[0]);
      need(!Object.hasOwn(book.current,id)&&!seen.has(id),'代号重复，请另选 as '+id);
      seen.add(id);
    }
    return (await import('./cloud.mjs')).select(dir,cloud,remote);
  }
  const root=folder(dir,'assets');
  const bound=fs.existsSync(path.join(dir,'cloud.lock.json'))?json(local(dir,'cloud.lock.json')).bindings:{};
  const {prepareImage,atlas,clipFrames,parts}=await import('./media.mjs');
  const sharp=(await import('sharp')).default;
  const scratch=fs.mkdtempSync(path.join(dir,'.ingest-'));
  const pending=new Map(),digests=new Map();
  try{
    const fileOf=f=>{
      const file=pending.get(f.name)??local(root,f.name);
      need(hash(file)===f.sha256,'来源素材已改变 '+f.name);
      return file;
    };
    for(const op of recipe.items.flatMap(parts)){
      if(op.op==='library'){
        need(!Object.hasOwn(bound,String(op.key).split('~')[0]),'代号已被云端素材使用 '+op.key);
        const id=checkout(book,op.key,root);
        need(!seen.has(id),'配方中代号重复 '+id);seen.add(id);continue
      }
      const id=checkId(op.id);
      need(!Object.hasOwn(bound,id),'代号已被云端素材使用 '+id);
      need(!seen.has(id),'配方中代号重复 '+id);seen.add(id);
      const stage=folder(scratch,id);
      const parentKeys=[...(Array.isArray(op.from)?op.from:op.from?[op.from]:[]),...(op.mask?[op.mask]:[])];
      const parents=parentKeys.map(k=>find(book,k));
      const sources=parents.map(v=>{
        const q=book.entries[v];
        need(q.files.length===1,'请将单一素材用作派生输入 '+q.id);
        return fileOf(q.files[0]);
      });
      const record={id,op:op.op,parents,files:[]};
      let outputs;
      if(op.op==='import'){
        const src=path.resolve(path.dirname(filename),op.source);
        need(!sources.length&&kinds.test(src)&&fs.statSync(src).isFile(),'无法导入该素材 '+id);
        need(['method','source','rights'].every(k=>typeof op.origin?.[k]==='string'&&op.origin[k].trim()),'必须登记素材的来源、产生方式及使用范围 '+id);
        if(op.sha256)need(hash(src)===op.sha256,'输入素材摘要不符 '+id);
        record.origin={...op.origin,original:path.basename(src)};
        outputs=[src];
      }else{
        const {id:_,op:__,...recipe}=op;record.recipe=recipe;
        need(sources.length>0,'派生素材缺少来源 '+id);
        if(op.op==='clip'){
          need(sources.length===1,'clip 只接收一个影片');
          outputs=clipFrames(sources[0],op,stage);record.fps=op.fps;
        }else{
          need(sources.every(f=>visual.test(f)),'处理图片请使用 PNG / JPEG / WebP');
          let data;
          if(op.op==='image'){
            need(sources.length===(op.mask?2:1),'image 只接收一张图和可选的同尺寸遮罩');
            data=await prepareImage(sources[0],op,sources[1]);
          }else if(op.op==='atlas'){
            const result=await atlas(sources,op);data=result.buffer;record.grid=result.grid;
          }else throw Error('无效的素材操作 '+op.op);
          const dest=path.join(stage,'result.png');
          fs.writeFileSync(dest,data);outputs=[dest];
        }
      }
      for(const file of outputs){
        const sha256=hash(file),ext=path.extname(file).toLowerCase();
        const name=id+'-'+sha256.slice(0,16)+ext;
        const info={name,sha256,bytes:fs.statSync(file).size};
        if(visual.test(file)){
          const m=await sharp(file).metadata();
          need(m.width&&m.height&&['png','jpeg','webp'].includes(m.format),'图像解码失败 '+id);
          Object.assign(info,{width:m.width,height:m.height,alpha:m.hasAlpha});
        }
        need(!digests.has(name)||digests.get(name)===sha256,'素材名称冲突 '+name);
        pending.set(name,file);digests.set(name,sha256);
        record.files.push(info);
      }
      const version=stamp(record);
      book.entries[version]??={...record,created:new Date().toISOString()};
      book.current[id]=version;
    }
    for(const [name,src] of pending)copyOnce(src,path.join(root,name),digests.get(name));
    save(path.join(dir,'assets.json'),book);
    return [...seen].map(id=>{
      const h=book.current[id],r=book.entries[h];
      return {key:'@'+id+'~'+h.slice(0,12),files:r.files.length,first:r.files[0].name};
    });
  }finally{
    if(path.dirname(fs.realpathSync(scratch))===dir&&path.basename(scratch).startsWith('.ingest-'))fs.rmSync(scratch,{recursive:true});
  }
}
