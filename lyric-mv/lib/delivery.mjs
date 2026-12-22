import fs from 'node:fs';
import path from 'node:path';
import {home,checkId,need,folder,local,list,hash,copyOnce,save,json,mediaFile} from './io.mjs';
import {exportCloud} from './cloud.mjs';
import {verify} from '../tools/verify.mjs';
import {assessment} from './review.mjs';
import {planData} from './plan.mjs';

const escape=x=>String(x).replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[k]));
export function putFile(from,to,name=from){
  const parts=name.split('/'),leaf=parts.pop();
  const parent=parts.reduce((d,n)=>folder(d,n),to);
  copyOnce(from,path.join(parent,leaf));
}
// Keep only the current project's referenced inputs, including derivations and ancestor media.
export function exportSource(dir,data,dest,opt={}){
  const inputs=new Set(['project.json',data.project.audio,...data.modules??[]]);
  if(data.cloudBindings){
    exportCloud(dir,dest,opt.offline===true);
  }
  if(data.project.lyrics)inputs.add(data.project.lyrics);
  if(data.shots.some(s=>s.style==='custom'&&!s.script))inputs.add('scene.mjs');
  if(fs.existsSync(path.join(dir,'direction.json')))inputs.add('direction.json');
  for(const f of data.assets)if(!mediaFile(data,f))inputs.add('assets/'+f);
  for(const t of data.project.mix?.tracks??[])if(!mediaFile(data,t.file))inputs.add('assets/'+t.file);
  if(data.inventory?.length){
    const book=json(local(dir,'assets.json'));
    const entries={},current={};
    for(const rec of data.inventory){
      const {version,id}=rec;
      entries[version]=book.entries[version];
      if(book.current[id]===version)current[id]=version;
      for(const f of rec.files)inputs.add('assets/'+f);
    }
    save(path.join(dest,'assets.json'),{format:book.format,current,entries});
  }
  for(const f of inputs)putFile(local(dir,f),dest,f);
  for(const name of ['in','assets','out'])folder(dest,name);
  save(path.join(dest,'production-plan.json'),planData(data));
}
export function manifest(dir,info={}){
  const files=list(dir).filter(n=>n!=='manifest.json').map(file=>{
    const p=local(dir,file);
    return {file,sha256:hash(p),bytes:fs.statSync(p).size};
  });
  save(path.join(dir,'manifest.json'),{...info,files});
  return verify(dir);
}
function viewer(data,id,full,board,opt){
  const title=escape(data.project.title);
  const cloud=data.cloudBindings?(opt.offline
    ?'本包附锁定的共享素材。再次分发前请核对各项许可。'
    :'工程仅附共享素材的版本清单，恢复编辑时需联网按版本取用。'):'';
  return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>'+title+'</title><style>body{background:#f1f5fa;color:#173657;max-width:1120px;margin:4vh auto;padding:0 5%;font:16px/1.7 system-ui;overflow-wrap:anywhere}video{width:100%;background:#061423;aspect-ratio:16/9;border-radius:.55rem}nav{display:flex;flex-wrap:wrap;gap:1rem}a{color:#135c99}h1{font-size:2rem}</style>'+
    '<body><h1>'+title+'</h1><p>'+escape(data.project.brief)+'</p><video controls playsinline preload="metadata" src="movie.mp4"></video>'+
    '<p>'+full.width+' × '+full.height+'　'+full.fps+' fps　'+data.duration.toFixed(3)+' 秒</p>'+
    '<nav><a href="movie.mp4">原片</a><a href="lyric-mv/projects/'+encodeURIComponent(id)+'/out/'+board.folder+'/index.html">分镜与定妆</a>'+
    '<a href="qa.json">技术检查</a><a href="review.json">审片记录</a><a href="lyric-mv/README.md">源码说明</a><a href="manifest.json">文件清单</a></nav>'+
    '<p>本地直接播放。'+cloud+'编辑时进入 lyric-mv 运行 setup.cmd 安装依赖，执行 <code>node mv.mjs preview '+escape(id)+'</code>。首次装依赖需要网络。</p></body></html>';
}
export function deliver(dir,data,target,opt={}){
  need(typeof target==='string'&&target.trim(),'使用 --to 指定新的交付目录');
  const id=checkId(path.basename(dir));
  const dest=path.resolve(target),parent=fs.realpathSync(path.dirname(dest));
  need(!fs.existsSync(dest)&&!path.relative(parent,path.dirname(dest)),'交付到已有真实目录下的新文件夹，不覆盖现有内容');
  const inside=path.relative(path.resolve(home),dest);
  need(inside==='..'||inside.startsWith('..'+path.sep)||path.isAbsolute(inside),'交付目录请放在工作流之外');
  const {output,receipt,state}=assessment(dir,data,'release');
  const {board,full}=state;
  const tmp=fs.mkdtempSync(path.join(parent,'.delivery-'));
  try{
    const suite=folder(tmp,'lyric-mv'),project=folder(folder(suite,'projects'),id);
    for(const name of json(path.join(home,'lib/runtime.json')).core)putFile(local(home,name),suite,name);
    exportSource(dir,data,project,opt);
    if(data.project.beatMap?.source?.includes('examples/moon/score.py')){
      for(const n of ['examples/moon/score.py','examples/moon/prompts.json'])
        if(fs.existsSync(path.join(home,n)))putFile(local(home,n),suite,n);
    }
    const src='out/'+board.folder+'/';
    for(const name of ['frames.json',...board.rows.flatMap(r=>[r.jpg,r.png]),'index.html'])putFile(local(dir,src+name),project,src+name);
    for(const name of ['qa.json','record.json','playback.json'])putFile(local(dir,'out/'+full.folder+'/'+name),tmp,name);
    putFile(receipt,tmp,'review.json');
    putFile(output,tmp,'movie.mp4');
    need(hash(local(tmp,'movie.mp4'))===full.sha256,'交付影片与审片版本不同');
    fs.writeFileSync(path.join(tmp,'开始阅读.html'),viewer(data,id,full,board,opt));
    const checked=manifest(tmp,{title:data.project.title,revision:data.revision,video:full.sha256});
    fs.renameSync(tmp,dest);
    console.log('已在本地生成工程、视频与审片资料',dest,checked);
    return checked;
  }catch(e){
    if(fs.existsSync(tmp)&&path.dirname(fs.realpathSync(tmp))===parent&&path.basename(tmp).startsWith('.delivery-'))
      fs.rmSync(tmp,{recursive:true});
    throw e;
  }
}
