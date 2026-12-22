import {compositor,keyImages,curve,cel} from './stage.mjs';
import {space} from './space.mjs';
import {compositeEffects} from './cinematic.mjs';
import {Post} from '../vendor/post.js';
import {resolveTransition} from '../vendor/transitions.js';

const clamp=x=>Math.max(0,Math.min(1,x));
function indexAt(arr,t,field){
  let lo=0,hi=arr.length;
  while(lo<hi){const n=(lo+hi)>>1;if((field?arr[n][field]:arr[n])<=t)lo=n+1;else hi=n}
  return lo-1;
}
function sample(features,t){
  const i=indexAt(features.beats,t), j=indexAt(features.onsets,t,'t');
  const beat=i<0?0:Math.exp(-8*(t-features.beats[i]));
  const onset=j<0?0:features.onsets[j].s*Math.exp(-12*(t-features.onsets[j].t));
  const f=Math.min(features.frames-1,t*features.fps),lo=Math.floor(f),hi=Math.ceil(f);
  const vals={beat,onset};
  for(const k of ['low','mid','high','rms'])vals[k]=features[k][lo]+(f-lo)*(features[k][hi]-features[k][lo]);
  return vals;
}
function layer(width,height){
  const c=document.createElement('canvas');
  c.width=width;c.height=height;
  return c.getContext('2d');
}
function fresh(ctx){
  ctx.reset();ctx.scale(ctx.canvas.width/1920,ctx.canvas.height/1080);
}
const labels=new Intl.Segmenter('zh',{granularity:'grapheme'});
function captionLayout(ctx,line,bold) {
  const family=bold?'Inter, "Microsoft YaHei", sans-serif':'"Songti SC", "SimSun", "Noto Serif CJK SC", serif';
  for(let size=bold?62:58;size>=44;size-=2){
    const font=(bold?'800 ':'600 ')+size+'px '+family;
    ctx.font=font; ctx.letterSpacing=bold?'1px':'3px';
    let rows=[];
    for(const para of line.text.split('\n')){
      if(ctx.measureText(para).width<1640){rows.push(para);continue}
      // Two balanced lines. Keep whole words when possible and do not drop punctuation.
      const graphemes=[...labels.segment(para)].map(g=>g.segment);
      let cut=0,best=Infinity;
      for(let n=1;n<graphemes.length;n++){
        if(/^[，。、！？：；,.!?…）”]/u.test(graphemes[n]))continue;
        if(/[a-z0-9]$/i.test(graphemes[n-1])&&/^[a-z0-9]/i.test(graphemes[n]))continue;
        const a=ctx.measureText(graphemes.slice(0,n).join('')).width,b=ctx.measureText(graphemes.slice(n).join('')).width;
        if(Math.max(a,b)<=1640&&Math.abs(a-b)<best){cut=n;best=Math.abs(a-b)}
      }
      if(!cut){rows=null;break}
      rows.push(graphemes.slice(0,cut).join(''),graphemes.slice(cut).join(''));
    }
    if(rows&&rows.length<=2)return {font,size,rows};
  }
  throw Error('字幕太长，请拆分或重新打轴 @ '+line.start+'s');
}
function subtitle(g,line,t,layout,bold){
  if(!line)return;
  const {font,size,rows}=layout;
  g.save();
  const depth=clamp((t-line.start)/.28);
  const shade=g.createLinearGradient(0,740,0,1080);
  shade.addColorStop(0,'rgba(6,10,22,0)');shade.addColorStop(.6,'rgba(6,10,22,.32)');shade.addColorStop(1,'rgba(6,10,22,.46)');
  g.fillStyle=shade;g.fillRect(0,740,1920,340);
  g.font=font;g.letterSpacing=bold?'1px':'3px';g.textBaseline='middle';
  g.shadowColor='#060715';g.shadowBlur=g.canvas.width/220;g.shadowOffsetY=g.canvas.width/920;
  const sung=line.words?.filter(w=>w.t<=t).map(w=>w.text).join('')??'';
  let prior=0;
  rows.forEach((row,i)=>{
    const x=960-g.measureText(row).width/2,y=944+(i-(rows.length-1)/2)*(size+13)+8*(1-depth)**3;
    g.fillStyle=bold?'#fff5dc':'#fff7e5';
    g.fillText(row,x,y);
    if(sung.length>prior){
      g.fillStyle=bold?'#ff835d':'#ffcb83';
      g.fillText(row.slice(0,sung.length-prior),x,y);
    }
    prior+=row.length;
  });
  g.restore();
}

function still(g,{image,shot}){
  const iw=image.naturalWidth,ih=image.naturalHeight;
  const scale=shot.fit==='contain'?Math.min(1920/iw,1080/ih):Math.max(1920/iw,1080/ih);
  g.fillStyle='#101727';g.fillRect(0,0,1920,1080);
  g.drawImage(image,(1920-iw*scale)/2,(1080-ih*scale)/2,iw*scale,ih*scale);
}
export async function create(canvas,{width,height,flip=false}){
  const data=await (await fetch('/data.json')).json(),{project,features,lines,shots}=data;
  const face=await new FontFace('Inter','url("/inter.woff2")',{weight:'800'}).load();
  document.fonts.add(face);
  const modelLayers=shots.flatMap(s=>(s.layers??[]).filter(l=>l.model));
  const three=(modelLayers.length||shots.some(s=>s.three))?await space(width,height,modelLayers):null;
  const compose=compositor(width,height,three);
  const styles={plate:still,stage:compose};
  const images=new Map(),sources={},loads=new Map(),recent=new Map();
  // Stream long libraries of plates and layered shots. Custom setup can still preload declared resources.
  const dynamic=new Set(shots.flatMap(s=>[...(s.style==='plate'?[s.image]:[]),...s.frames??[],
    ...(s.layers??[]).flatMap(l=>[...(s.style==='stage'?[l.file,l.mask]:[]),...l.frames??[]])]).filter(Boolean));
  const fixed=new Set(shots.flatMap(s=>[...Object.values(s.resources??{}),
    ...(s.style==='custom'?[s.image,...(s.layers??[]).flatMap(l=>[l.file,l.mask])]:[])]).filter(Boolean));
  for(const n of fixed)dynamic.delete(n);
  const load=async name=>{
    if(images.has(name)){
      if(recent.has(name)){recent.delete(name);recent.set(name,1)}
      return;
    }
    if(loads.has(name))return loads.get(name);
    const job=(async()=>{
      const im=new Image();im.src='/assets/'+encodeURIComponent(name);
      try{await im.decode()}catch{throw Error('图片解码失败 '+name)}
      images.set(name,im);
      sources[name]=[im.naturalWidth,im.naturalHeight];
      if(dynamic.has(name))recent.set(name,1);
    })();
    loads.set(name,job);
    try{await job}finally{loads.delete(name)}
  };
  await Promise.all(data.assets.filter(n=>!dynamic.has(n)&&!n.toLowerCase().endsWith('.glb')).map(load));
  const styleId=s=>s.style==='custom'?(s.script?'/scenes/'+encodeURIComponent(s.script):'/scene.mjs'):s.style;
  for(const shot of shots){
    const key=styleId(shot);
    if(styles[key])continue;
    const mod=await import(shot.style==='custom'?key:'/styles/'+key+'.mjs');
    const api=mod.setup?await mod.setup({width,height,three,images,project,compose,curve,data}):mod;
    const fn=typeof api==='function'?api:api?.draw;
    if(typeof fn!=='function')throw Error(key+' 缺少 draw()');
    styles[key]=fn;
  }
  function pair(seconds){
    const t=Math.min(data.duration-1e-8,Math.max(0,seconds));
    const i=indexAt(shots,t+1e-9,'at'),s=shots[i],prev=shots[i-1];
    const span=Math.min(s.blend??.35,(s.end-s.at)*.4);
    const mix=!!prev&&s.enter!=='cut'&&t-s.at<span;
    const past=s.outgoing==='live'?t:(Math.ceil(s.at*project.fps-1e-7)-1)/project.fps;
    return {s,t,prev,past,mix,span};
  }
  function needed(seconds){
    const {s,t,prev,past,mix}=pair(seconds);
    return [...new Set([...keyImages(s,t),...(mix?keyImages(prev,past):[])])];
  }
  const ready=seconds=>!dynamic.size||needed(seconds).every(n=>images.has(n));
  function prune(keep){
    let bytes=0;
    for(const name of [...recent.keys()].reverse()){
      const [w,h]=sources[name];bytes+=4*w*h;
      if(bytes>192*1024*1024&&!keep.includes(name)){recent.delete(name);images.delete(name)}
    }
  }
  async function prepare(seconds){
    if(!dynamic.size)return;
    const keep=needed(seconds);
    await Promise.all(keep.map(load));
    prune(keep);
  }
  const warm=t=>{
    if(!dynamic.size)return;
    const names=new Set();prune(needed(t));
    for(const n of [0,1,2,3,4])for(const k of needed(t+n/project.fps))names.add(k);
    for(const n of names)if(!images.has(n)&&loads.size<6)load(n).catch(()=>{});
  };
  const A=layer(width,height),B=layer(width,height),C=layer(width,height);
  const layouts=new Map();
  for(const l of lines){
    for(const b of [false,true]){
      if(shots.some(s=>s.at<l.end+.0005&&s.end>l.start-.0005&&(s.style==='press')===b))
        layouts.set(l.start+'-'+b,captionLayout(C,l,b));
    }
  }
  const post=new Post(canvas,{
    safety:{maxFlash:0},glow:{threshold:.06,satKnee:[.35,.8],radius:1,flashGain:0},
    post:{flashStrength:0,scanlines:0,scanlineCount:360,vignette:.10,grain:.009}
  });
  post.resize(width,height);
  const fx={flash:0,glow:.025,hud:1,zoom:1,rot:0,shake:[0,0],aberration:0,rgbSplit:0,
    glitch:0,mosh:0,mosaic:0,invert:0,desat:0,scan:0,vignette:1,bright:1};
  const look={bg:[.06,.06,.09],tint:[1,.85,.72],flashCol:[1,1,1],moshCol:[1,0,0],glow:1};
  function paint(g,shot,t,a,line,clean){
    fresh(g);
    const duration=shot.end-shot.at, u=clamp((t-shot.at)/duration);
    const frames=shot.frames;
    const file=frames?frames[cel(shot,t-shot.at,duration)]:shot.image;
    const image=images.get(file);
    const state={t,u,dt:t-shot.at,duration,a,line,shot,project,image,images,still,clean,three,curve,compose};
    if(file&&!image)throw Error('请先 await engine.prepare(t) '+file);
    g.save();
    const result=styles[styleId(shot)](g,state);
    if(result?.then)throw Error('请在 create() 中预载素材，镜头 draw() 必须同步。');
    g.restore();
    if(!project.noFX)compositeEffects(g,shot,t,data.cloud);
  }
  function draw(seconds,{clean=false}={}){
    if(!Number.isFinite(seconds)||post.gl.isContextLost())throw Error('无效时间或 GPU 上下文丢失');
    const {t,s,prev,past,mix,span}=pair(seconds),a=sample(features,t);
    // Millisecond LRC stamps (e.g. 10.667) can round a frame boundary up by 1/3 ms.
    const cueTime=t+.0005, current=lines[indexAt(lines,cueTime,'start')],l=current&&cueTime<current.end?current:null;
    if(mix){
      const prevLine=lines[indexAt(lines,past+.0005,'start')];
      paint(A,prev,past,sample(features,past),prevLine?.end>past+.0005?prevLine:null,clean);
      paint(B,s,t,a,l,clean);
    }else paint(A,s,t,a,l,clean);
    fresh(C);
    const bold=s.style==='press';
    if(!clean&&l&&!(bold&&l.keyword&&l.text.trim()===l.keyword))subtitle(C,l,t,layouts.get(l.start+'-'+bold),bold);
    const tr=resolveTransition(mix?{type:s.enter}:null,mix?(t-s.at)/span:0,{accent:[246,185,127]});
    post.render({a:A.canvas,b:mix?B.canvas:null,hud:C.canvas},tr,{...fx,glow:s.cast||bold?0:clamp(curve(s.post?.glow,t-s.at,.035)),bright:Math.min(3,Math.max(.1,curve(s.post?.exposure,t-s.at,1)))},look,Math.floor(t*project.fps+.00001),flip);
  }
  await prepare(0);
  return {data,draw,prepare,ready,warm,renderer:post.rendererInfo(),readPixels:buf=>post.readPixels(buf),sources};
}
