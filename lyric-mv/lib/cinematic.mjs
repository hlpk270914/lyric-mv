import fs from 'node:fs';
import path from 'node:path';
import {save,need,hash} from './io.mjs';

const motifs=[
  [/水|雨|潮|海|倒影|water|rain/i,'让接触改变水面的碎光，余波把视线送到下一个主体','分层水纹、风向飞沫、反射面遮罩'],
  [/光|星|焰|灯|火|flash|light/i,'由环境先受光引起注意，再揭示光源，余烬指向下一镜','体积光近似、景深光斑、带阻力的粒子或 GPU 星流'],
  [/裂|崩|碎|break/i,'让完整轮廓在重拍瓦解，碎片重组为另一种尺度','接触点扩散、分片原画、碰撞与运动拖尾'],
  [/静|停|凝视|留白|hold/i,'保留停顿，只让空气、材质或远处的光暗变化','低对比次级运动，或有理由地完全静止'],
  [/墨|花|画|纸|ink/i,'用笔触与材质的扩散揭示下一层轮廓','手绘差分、噪声场晕染、轮廓遮罩']
];
export function proposal(s,events=[],accents=[]){
  const text=[s.intent,s.action,s.cameraNote,s.cutReason].join(' ');
  const [,effect,route]=motifs.find(([r])=>r.test(text))??[null,'从主体的方向或音色找到跨镜匹配点，再决定保留硬切或变化形态','试拍主体轮廓与光影交接，保留无特效版'];
  const fx=s.fxPlan??{},cue=events[0]??accents[0]??s.hit??s.at;
  if(fx.layers!==undefined){
    need(Array.isArray(fx.layers)&&fx.layers.length<=12&&fx.layers.every(l=>
      ['bloom','field','ink'].includes(l.kind)&&Number.isFinite(l.at)&&l.at>=s.at&&l.at<s.end&&
      [l.x,l.y,l.waterY??1080].every(Number.isFinite)&&(!l.asset||typeof l.asset==='string')),s.id+' 特效层需要类型、镜内歌曲秒数和坐标');
  }
  return {function:fx.purpose??s.intent??'待定',expected:fx.effect??effect,technique:fx.technique??route,
    handoff:s.cutReason??'核对运动方向、声音尾巴或明暗是否引出下一镜',
    camera:s.cameraNote??'比较镜头先动、跟随与停住，明确前景遮挡和移焦目标',
    cue,source:events.length?'authored':accents.length?'onset-candidate':'shot-candidate',
    beats:['酝酿','发生','发展','峰值','衰减','余韵'].map((phase,i)=>({phase,at:Math.max(s.at,Math.min(s.end,cue+[-.78,0,.12,.38,1.1,2.36][i]))})),
    inspect:['无字构图和材质厚度','环境受光、接触阴影和遮挡','密度与视线落点','同帧开关和原速带声对照']};
}
export function heroShot(script){
  const shots=script.map(s=>({id:s.id,fx:s.movement.effects,design:s.movement.design,reason:s.cutReason}));
  const best=shots.sort((a,b)=>Number(b.fx.signature)-Number(a.fx.signature)||b.fx.level-a.fx.level||b.fx.accentCandidates.length-a.fx.accentCandidates.length)[0];
  if(!best)return null;
  return {id:best.id,proposed:!best.fx.signature,expected:best.design.expected,route:best.design.technique,
    cue:best.design.cue,review:'先试拍最难的演变与跨镜，比较无字图和带声开关版，明确是否保留。'};
}
// Encode two matching passes without overwriting the current board, sample or review.
export async function compare(dir,data,opt){
  const {encode}=await import('./encode.mjs'),{range}=await import('./jobs.mjs'),{spaceBudget}=await import('./cloud.mjs');
  const spec=range(data,{...opt,seconds:opt.seconds??4},true);
  spaceBudget(dir,{renderBytes:Math.ceil(spec.width*spec.height*spec.frames*.75)});
  const out=fs.mkdtempSync(path.join(dir,'out','fx-')),sha256={};
  for(const tag of ['on','off']){
    const output=path.join(out,tag+'.mp4');
    const pass=tag==='off'?{...data,project:{...data.project,noFX:true}}:data;
    if(tag==='off'){
      const {mediaFile,mountMedia}=await import('./io.mjs');
      mountMedia(pass,Object.fromEntries(data.assets.map(n=>[n,mediaFile(data,n)]).filter(([,v])=>v)));
    }
    await encode({dir,data:pass,output,...spec,codec:opt.cpu?'libx264':undefined});
    sha256[tag]=hash(output);
  }
  const {build}=await import('./project.mjs');
  need(build(dir).revision===data.revision,'对照期间源文件已改变');
  const record={revision:data.revision,...spec,sha256,review:'pending',notes:'',sameBitstream:sha256.on===sha256.off};
  save(path.join(out,'comparison.json'),record);
  console.log(out,record);
  return record;
}
