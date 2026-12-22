import path from 'node:path';
import fs from 'node:fs';
import {save,need,checkId} from './io.mjs';
import {directShot} from './choreography.mjs';
import {heroShot} from './cinematic.mjs';
const round=x=>Math.round(x*10000)/10000;
const avg=(xs,a,b)=>{let n=0,r=0;for(let i=Math.max(a,0);i<Math.min(xs.length,b);i++){r+=xs[i];n++}return n?r/n:null};
function near(t,times,r){
  let answer=t;
  for(const v of times){if(Math.abs(v-t)<r){answer=v;r=Math.abs(v-t)}}
  return answer;
}
// The cut proposal is evidence for the director. It deliberately makes no claims about lyrics or emotion.
export function phrases(features,lines){
  const {duration,fps,rms,low,mid,high,onsets,beats}=features;
  const bands=[rms,low,mid,high].filter(Boolean),w=Math.round(fps*Math.min(2,duration/5));
  const slopes=[],gap=Math.min(7,Math.max(1.5,duration*.13));
  for(let i=w;i<rms.length-w;i+=Math.max(1,Math.round(fps*.125))){
    const differences=bands.map(x=>avg(x,i,i+w)-avg(x,i-w,i));
    const strength=Math.sqrt(differences.reduce((a,b)=>a+b*b,0)/bands.length);
    if(strength<.09)continue;
    const t=i/fps,line=near(t,lines.map(l=>l.start),.43);
    const time=line===t?near(t,beats,.18):line;
    if(time>=gap&&time<=duration-gap)slopes.push({at:time,novelty:round(strength)});
  }
  const cuts=[{at:0,novelty:null,reason:'start'}];
  const segments=features.beatInfo?.segments??[];
  for(let i=1;i<segments.length;i++){
    const prev=segments[i-1],seg=segments[i];
    if(Math.abs(seg.bpm/prev.bpm-1)<.12&&seg.start-prev.end<gap)continue;
    const at=near(seg.start,lines.map(l=>l.start),.1);
    if(at>gap&&at<duration-gap&&!cuts.some(c=>Math.abs(c.at-at)<gap))
      cuts.push({at,novelty:null,reason:'tempo-or-break',from:prev.bpm,to:seg.bpm});
  }
  for(const x of slopes.sort((a,b)=>b.novelty-a.novelty))if(!cuts.some(c=>Math.abs(c.at-x.at)<gap))cuts.push({...x,reason:'level-change'});
  cuts.sort((a,b)=>a.at-b.at);
  const rooms=cuts.map((c,i)=>{
    const start=c.at,end=cuts[i+1]?.at??duration;
    const a=Math.floor(start*fps),b=Math.ceil(end*fps);
    const pulses=beats.filter(x=>x>=start&&x<end);
    const main=onsets.filter(x=>x.t>=start&&x.t<end).sort((x,y)=>y.s-x.s).slice(0,6);
    return {...c,end,energy:round(avg(rms,a,b)),envelopes:bands.map(x=>round(avg(x,a,b))),
      lineIds:lines.flatMap((l,k)=>l.start<end&&l.end>start?[k+1]:[]),beats:pulses,accents:main};
  });
  const peak=rooms.reduce((h,u)=>u.energy>h.energy?u:h);
  return {periods:rooms,energyPeak:peak.energy>0?{at:peak.at,end:peak.end}:null};
}
export function routeFor(a){
  if(a.supplied)return 'inspect-input';
  if(a.type==='sound')return 'audio';
  if(a.performance)return a.articulated?'rig':'pose-or-video';
  if(a.spatial)return '3d';
  if(a.reactive||a.type==='type')return 'procedural';
  return a.isolated?'isolated-art':'key-art';
}
export function planData(data){
  const {project,features,shots,lines,pending=[],revision}=data;
  const brief=project.direction??{},q=brief.assets??[];
  need(Array.isArray(q),'direction.assets 需要数组');
  const ids=new Set();
  const assets=q.map(item=>{
    checkId(item.id);need(!ids.has(item.id),'重复的素材代号 '+item.id);ids.add(item.id);
    const ref=shots.filter((s,i)=>data.bindings?.[i]?.assetIds.includes(item.id)||s.needs?.includes(item.id)).map(s=>s.id);
    return {...item,proposedRoute:item.route||routeFor(item),shots:ref};
  });
  const script=shots.map(s=>({
    id:s.id,assets:[...new Set(data.bindings?.[s.index]?.assetIds??[])],seconds:[s.at,s.end],hit:s.hit,beatDistance:s.beatDistance,
    beatCandidates:features.beats.filter(x=>x>=s.at&&x<s.end),text:s.lineNumbers.map(n=>lines[n-1].text),
    purpose:s.intent,camera:s.cameraNote??null,action:s.action??null,cutReason:s.cutReason??null,
    movement:directShot(s,{features,fps:project.fps}),
    source:s.hitSource??'unconfirmed',owner:s.owner??null,status:s.draft===false?'authored':'draft',
    risks:[...(s.cast?['character']:[]),...(s.enter!=='cut'?['transition']:[]),...(s.layers?.length?['composite']:[])]
  }));
  return {format:2,revision,title:project.title,duration:data.duration,brief:project.brief,direction:brief,
    cloud:data.cloudBindings?.map(item=>({...item,shots:script.filter(s=>s.assets.includes(item.id)).map(s=>s.id)})),
    music:{...phrases(features,lines),tempi:features.beatInfo?.segments??[],bpm:features.bpm,gridSource:features.beatSource??'detected',detectedBeats:features.detectedBeats??features.beats,
      method:'相邻频带窗口均值的差方均根超过 0.09 时，按局部强度和最短间隔选择候选边界。相邻规律段速度变化至少 12% 或存在长间隔时优先标记。能量峰指候选段 RMS 包络均值最高处，不推断高潮、拍号或情绪。'},
    lyrics:lines,pending,assets,script,signatureTest:heroShot(script),
    production:{next:pending.length?'align-lyrics':!project.brief?.trim()?'art-direction':data.issues?.length?'storyboard':'produce-and-review',
      pendingShots:script.filter(s=>s.status==='draft').map(s=>s.id),
      unbound:assets.filter(a=>!a.shots.length).map(a=>a.id),
      plannedOnly:assets.filter(a=>!data.inventory?.some(r=>r.id===a.id)&&!data.cloudBindings?.some(r=>r.id===a.id)).map(a=>a.id),
      note:'plannedOnly 仅代表没有登记同名文件。程序化镜头、绑定和模型需要结合场景代码确认。'},
    issues:data.issues,warnings:data.warnings};
}
export function plan(dir,data){
  const out=path.join(dir,'production-plan.json');
  const result=planData(data);
  save(out,result);
  const template=path.join(dir,'direction.draft.json');
  if(!data.project.direction&&!fs.existsSync(template))
    save(template,{pointOfView:'',motif:'',material:'',light:'',arc:[],signatureTest:result.signatureTest,visualRhythm:[],handoffs:[],references:[],assets:[],sound:'',delivery:'',risks:[]});
  console.log('制作依据',out, '\n段落候选',result.music.periods.map(x=>[x.at,x.end,x.energy]),'高能段',result.music.energyPeak,'素材',result.assets.length);
  return result;
}
