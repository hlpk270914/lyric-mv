import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {linkProject} from './assets.mjs';
import {resolveCloud} from './cloud.mjs';
import {imageName as assetName,validateLayers} from './layers.mjs';
import {soundtrack} from './music.mjs';
import {list,folder,safeName,assetFile,mountMedia,sig} from './io.mjs';
import {parseLyrics} from './lyrics.mjs';
import {home,python,exec,json,save,hash,local,workspace} from './io.mjs';
export {home,python,exec,json,save,hash,workspace};
const requireThat=(ok,msg)=>{if(!ok)throw Error(msg)};
const neat = x=>Math.round(x*1e6)/1e6;
const pick = (arr,t,delta) => arr.reduce((best,n)=>Math.abs(n-t)<Math.min(delta, Math.abs(best-t))?n:best,Infinity);
export function newProject(id,opt) {
  const dir=workspace(id), source=path.resolve(opt.audio||'');
  requireThat(opt.audio&&fs.statSync(source).isFile(),'请提供 --audio 音频文件');
  const style=opt.style??'tide';
  requireThat(['press','tide'].includes(style),'初始化风格可选 tide 或 press，自定义模块在创建后加入。');
  const words=opt.lyrics ? path.resolve(opt.lyrics):null;
  if(words)requireThat(fs.statSync(words).isFile(),'请输入有效的歌词文件。');
  const fps=Number(opt.fps??60);
  requireThat([24,25,30,48,50,60].includes(fps),'请使用 24/25/30/48/50/60 fps。');
  requireThat(!fs.existsSync(dir),'同名项目已存在，换一个名称或使用 build 更新。');
  fs.mkdirSync(path.dirname(dir),{recursive:true});
  const staging=fs.mkdtempSync(path.join(path.dirname(dir),'.import-'));
  try {
    for(const key of ['assets','in','out'])fs.mkdirSync(path.join(staging,key));
    const orig='in/source'+path.extname(source).toLowerCase();
    fs.copyFileSync(source,path.join(staging,orig));
    const p={format:2,title:opt.title||id,style,fps,seed:parseInt(hash(source).slice(0,7),16),
      audio:orig,lyrics:words?'in/lyrics'+path.extname(words).toLowerCase():null,offset:0,maxHold:7,
      keywords:{},cast:{},brief:'',shots:[]};
    if(words)fs.copyFileSync(words,path.join(staging,p.lyrics));
    save(path.join(staging,'project.json'),p);
    build(staging);
    fs.renameSync(staging,dir);
  } catch(e){throw Error(e.message+'\n导入未完成，保留工作副本供排查 '+staging)}
  return dir;
}

export function suggest(features,lines,style) {
  const {duration,beats,onsets,rms,fps}=features;
  const views=style==='tide'?['detail','travel','wide']:['wide','travel','detail'];
  const cuts=[0], lyricTimes=lines.map(l=>l.start);
  // Phrase edges first. With little rhythmic evidence, use generous holds, never invent beats.
  for(let t=0;t+6<duration;) {
    let energy=0;
    for(let j=0;j<60;j++)energy+=rms[Math.floor(t*fps)+j]??0;
    const target=t+(style==='press'?4:5.6)+(0.5-energy/60)*2.4;
    if(duration-target<1.65)break;
    let next=pick(lyricTimes,target,1.12);
    if(!Number.isFinite(next))next=pick(beats,target,0.36);
    if(!Number.isFinite(next))next=target;
    if(next>duration-1.4)break;
    cuts.push(neat(next));t=next;
  }
  return cuts.map((at,i)=>{
    const end=cuts[i+1]??duration;
    const primary=onsets.filter(v=>v.t>=at+.15*(end-at)&&v.t<end-.15*(end-at)).sort((a,b)=>b.s-a.s)[0];
    return {id:'S'+String(i+1).padStart(3,'0'),at,hit:primary?.t??(at+end)/2,view:views[i%3],
      enter:i&&style==='tide'?'fade':'cut',intent:'',draft:true};
  });
}
export function timeline(project,features,parsed) {
  const {duration}=features, {pending}=parsed, lines=parsed.lines.map(l=>({...l})), warnings=[...features.warnings,...parsed.warnings];
  requireThat([24,25,30,48,50,60].includes(project.fps)&&Number.isSafeInteger(project.seed),'帧率或种子无效');
  const shots=project.shots, ids=new Set(), assets=new Set(), issues=[];
  requireThat(Array.isArray(shots)&&shots.length&&shots[0].at===0,'第一镜必须从 0 开始。');
  const cooked=shots.map((s,i)=>{
    const end=shots[i+1]?.at??duration;
    requireThat(/^[\p{L}\p{N}_-]+$/u.test(s.id||'')&&!ids.has(s.id),'每一镜需要唯一 id');ids.add(s.id);
    const ok=(v)=>Number.isFinite(v)&&v>=s.at&&v<end;
    requireThat(ok(s.at)&&end<=duration&&Math.ceil(end*project.fps-1e-7)>Math.ceil(s.at*project.fps-1e-7),s.id+' 时间无效、镜头不足一帧或超出音轨。');
    requireThat(ok(s.hit),s.id+' 关键动作 hit 应在镜头范围内。');
    requireThat(s.blend==null||Number.isFinite(s.blend)&&s.blend>0,s.id+' 转场时长应为正数。');
    const enter=s.enter??'cut';
    requireThat(['cut','fade','scan','circle','push','diag','zoom','slices','grid','glitch','dissolve','shatter'].includes(enter),'未知转场 '+enter);
    const style=s.style??project.style;
    requireThat(['tide','press','custom','plate','stage'].includes(style),s.id+' 风格不存在。');
    requireThat(style==='custom'||style==='plate'||style==='stage'||['wide','travel','detail'].includes(s.view),s.id+' 镜头不存在，拒绝使用占位画面');
    validateLayers(s,style,assets,warnings,issues,end-s.at,project.fps);
    if(s.cast||shots[i-1]?.cast) requireThat(['cut','fade'].includes(enter),s.id+' 人物入画和出画仅接受切换或叠化。');
    if(s.cast){
      const info=Object.hasOwn(project.cast??{},s.cast)&&project.cast[s.cast];
      requireThat(info&&assetName(info.sheet),s.id+' 需要登记角色设定图。');
      assets.add(info.sheet);
      if(!info.design?.trim())issues.push(s.id+' 缺少人物造型与一致性要求');
    }
    if(s.image||s.frames){
      requireThat(style==='plate'||style==='custom','图片或原画序列请使用 plate/custom');
      requireThat(!(s.image&&s.frames),'单幅与序列只能选一项');
      const names=s.frames??[s.image];
      requireThat(Array.isArray(names)&&names.length&&names.every(assetName),s.id+' 素材应为 assets 下的 png/jpg/webp 文件名。');
      names.forEach(n=>assets.add(n));
    }else requireThat(style!=='plate'&&(!s.cast||s.layers?.some(l=>l.file||l.frames||l.model)||s.rig&&style==='custom'),s.id+' 缺少画面素材，不能用占位图替代。');
    if(s.outgoing!=null)requireThat(['hold','live'].includes(s.outgoing),s.id+' outgoing 请用 live 或 hold');
    if(s.draft!==false||!s.intent?.trim())issues.push(s.id+' 分镜意图待定稿');
    if(i&&shots[i-1].view===s.view&&(shots[i-1].style??project.style)===style&&!s.image)warnings.push(s.id+' 与前镜使用同一视角，请检查是否重复。');
    const nearest=pick(features.beats,s.at,1);
    return {...s,enter,style,index:i,end,beatDistance:Number.isFinite(nearest)?neat(s.at-nearest):null,
      lineNumbers:lines.flatMap((l,k)=>l.start<end&&l.end>s.at?[k+1]:[])};
  });
  for(const [i,l] of lines.entries()){
    if(project.keywords?.[i+1])l.keyword=project.keywords[i+1];
    if(l.end-l.start<.45)warnings.push('第 '+(i+1)+' 行时间很短，请复核可读性。');
    const t=Math.max(0,Math.ceil((l.start-.0005)*project.fps-1e-7)/project.fps);
    if(t+.0005>=l.end||!cooked.some(s=>s.at<=t+1e-9&&s.end>t+1e-9))issues.push('第 '+(i+1)+' 行缺少可见帧');
  }
  if(pending.length)issues.push('还有 '+pending.length+' 行需要标时');
  if(!project.brief?.trim())issues.push('缺少本曲美术方向');
  if(cooked.length>=6&&new Set(cooked.map(s=>[s.style,s.view,s.image].join('/'))).size<=3)
    warnings.push('全曲反复使用少量构图，请检查是否需要新场景或有意的主题回归。');
  return {duration,project,features,lines,pending,shots:cooked,warnings,issues,assets:[...assets]};
}
export function build(dir){
  const at=file=>path.join(dir,file),input=json(local(dir,'project.json'));
  folder(dir,'out');
  if(fs.existsSync(at('direction.json')))input.direction=json(local(dir,'direction.json'));
  const cloud=fs.existsSync(at('cloud.lock.json'))?resolveCloud(dir):null;
  const {project,deps:registry,records,known}=linkProject(dir,input,cloud??{});
  if(cloud)mountMedia(project,cloud.files);
  const {cache,features}=soundtrack(dir,project);
  if(project.beatMap){
    const {seconds,source}=project.beatMap;
    requireThat(Array.isArray(seconds)&&seconds.length>0&&seconds.every((t,i)=>Number.isFinite(t)&&t>=0&&t<features.duration&&(i===0||t>seconds[i-1]))&&source?.trim(),'beatMap 需要来源和歌曲范围内递增的秒数');
    features.detectedBeats=features.beats;features.beats=seconds;features.beatSource=source;
  }
  const raw=project.lyrics?fs.readFileSync(local(dir,project.lyrics,'in'),'utf8'):'';
  const parsed=parseLyrics(raw,features.duration,project);
  if(!project.shots?.length){
    const file=json(at('project.json'));
    file.shots=project.shots=suggest(features,parsed.lines,project.style);
    save(at('project.json'),file);
  }
  const data=timeline(project,features,parsed);
  if(cloud){
    mountMedia(data,cloud.files);
    data.cloudBindings=Object.entries(cloud.lock.bindings).map(([id,b])=>{
      const root=b.entries.find(e=>e.id+'@'+e.version===b.key.replace(/^cloud:/,''))??b.entries[0];
      return {id,key:b.key,commit:b.commit,params:b.params,category:root.category,purpose:root.purpose,effect:root.effect,
        source:root.source,license:root.license};
    });
  }
  data.bindings=(input.shots??[]).map(s=>{
    const refs=new Set(s.needs??[]);
    for(const layer of s.fxPlan?.layers??[])if(layer.asset){
      requireThat(typeof layer.asset==='string'&&Object.hasOwn(cloud?.recipes??project.cloud??{},layer.asset),
        s.id+' 缺少特效配方 '+layer.asset);
      refs.add(layer.asset);
    }
    const add=v=>{if(typeof v==='string'&&v.startsWith('@'))refs.add(v.slice(1).split('~')[0])};
    [s.image,...s.frames??[],...Object.values(s.resources??{}),input.cast?.[s.cast]?.sheet].forEach(add);
    for(const l of s.layers??[])[l.file,l.atlas,l.mask,l.sequence,l.model,...l.frames??[]].forEach(add);
    return {id:s.id,assetIds:[...refs]};
  });
  for(const [trackIndex,track] of (input.mix?.tracks??[]).entries()){
    if(!track.file.startsWith('@'))continue;
    const {startSample,samples}=cache.tracks[trackIndex],begin=startSample/48000,end=(startSample+samples)/48000;
    for(const [i,s] of data.shots.entries()){
      if(s.end>begin&&s.at<end)data.bindings[i].assetIds.push(track.file.slice(1).split('~')[0]);
    }
  }
  for(const ref of project.direction?.references??[]){
    if(ref.file){
      requireThat(assetName(ref.file),'参考图请使用已登记的本地原画');
      if(!data.assets.includes(ref.file))data.assets.push(ref.file);
    }
  }
  const files=['web/render.mjs','web/stage.mjs','web/space.mjs','web/lens.mjs','web/export.html','vendor/post.js','vendor/transitions.js','vendor/util.js',
    'web/cloud-motion.mjs','web/cinematic.mjs','lib/cinematic.mjs','lib/io.mjs',
    'lib/lyrics.mjs','lib/assets.mjs','lib/server.mjs','vendor/wsframes.mjs','lib/project.mjs','lib/layers.mjs','lib/encode.mjs','lib/resume.mjs','lib/music.mjs','lib/jobs.mjs','lib/board.mjs',
    'lib/review.mjs','lib/playback.mjs','lib/issues.mjs','tools/inspect_mv.py','tools/motion.py','package-lock.json','requirements.txt','node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2'];
  const deps={...cache,...registry,lyrics:createHash('sha256').update(raw).digest('hex')};
  if(cloud){
    // Only pinned content and authored parameters contribute to the revision.
    deps['cloud.lock.json']=sig(cloud.lock);
    deps['cloud.recipes']=sig(cloud.recipes);
  }
  if(data.shots.some(s=>s.three||s.layers?.some(l=>l.model))){
    files.push(...['build/three.module.js','build/three.core.js','examples/jsm/loaders/GLTFLoader.js','examples/jsm/utils/BufferGeometryUtils.js','examples/jsm/utils/SkeletonUtils.js'].map(p=>'node_modules/three/'+p));
  }
  const custom=data.shots.filter(s=>s.style==='custom');
  if(custom.some(s=>!s.script))deps['scene.mjs']=hash(local(dir,'scene.mjs'));
  for(const s of custom)if(s.script)local(dir,'scenes/'+s.script,'scenes');
  const modules=[];
  if(custom.length&&fs.existsSync(at('scenes'))){
    for(const f of list(dir,'scenes')){
      if(!f.endsWith('.mjs'))continue;
      deps[f]=hash(local(dir,f,'scenes'));modules.push(f);
    }
  }
  data.modules=modules;
  for(const n of new Set(data.shots.map(s=>s.style)))if(['tide','press'].includes(n))files.push('styles/'+n+'.mjs');
  for(const f of files)deps[f]=hash(path.join(home,f));
  const missing=[];
  for(const n of data.assets){
    requireThat(safeName(n),'素材路径无效');
    deps['assets/'+n]=hash(assetFile(dir,n,data));
    if(!known.has(n))missing.push(n);
  }
  for(const n of Object.keys(cache.sourceDeps??{}))if(!known.has(n))missing.push(n);
  if(missing.length)data.warnings.push('未登记来源的本地素材，请核对使用范围 '+missing.slice(0,6).join('、'));
  const revision=createHash('sha256').update(JSON.stringify({project,deps})).digest('hex');
  data.revision=revision;
  data.inventory=records.map(({id,version,files,origin,parents})=>({id,version,files:files.map(f=>f.name),origin,parents}));
  const {features:unused,...board}=data;
  save(at('storyboard.json'),{...board,deps});
  // Attach payloads only after persisting the lightweight storyboard.
  if(cloud)data.cloud=project.cloud=cloud.recipes;
  return data;
}
