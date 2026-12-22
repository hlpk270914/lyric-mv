// Shot decisions remain advisory. A registered model or a string named rig proves no movement.
import {need} from './io.mjs';
import {proposal} from './cinematic.mjs';

const modes=['hold','drawn','rig2d','blender','hybrid','existing'];
const clues={
  locomotion:/奔跑|小跑|疾跑|跑步|快跑|冲刺|奔向|跑向|起跑|提脚|迈步|移步|走过|行走|踏步|脚跟|跨越|跳跃|跳起|起跳|跃起|翻身|翻腾|下坠|腾空|落地|失去支点|舞蹈|起舞|跳舞|舞步|\b(runs?|running|ran|sprint\w*|jump\w*|walk\w*|danc\w*|leap\w*|fall(?:s|ing)?)\b/iu,
  turn:/转体|转身|转向背面|侧转|旋身|回旋|转过身|旋转全身|绕拍|反向转|翻滚|\b(pivot\w*|turn(?:s|ing)? around|pirouette\w*|spin\w*|tumble\w*)\b/iu,
  reach:/伸指|抬手|指尖|弯腕|握拳|触碰|抬臂|挥手|手掌|伸手|手腕|手臂|右臂|双臂|肩膀|掌心|肘部|腕落|握持|\b(?:hands?|wrists?|fists?|fingers?|reach\w*|grip\w*|touch\w*)\b/iu,
  close:/眼睛|眨眼|眼神|眼眸|视线|瞳孔|脸部|近景|面部|微笑|面颊|脸边|眼睑|表情|close.?up|blink\w*|gaze|facial/iu,
  contact:/点下|触发|足点|落脚|接地|落地|脚尖|按住|拍进|相碰|撞击|踏入|印上|指尖触|footfall|impact|touchdown|contact|\bpress\w*/iu,
  depth:/穿越|越出|越过红界|跨过红界|身影穿过|失重|朝镜头|绕场|透视缩短|绕人|穿插|前后移步|foreshorten\w*|occlu\w*|orbit camera/iu,
  break:/碎裂|破碎|被打成|裂痕|裂缝|击碎|玻璃破|崩解|shatter\w*|fractur\w*|rupture/iu,
  bloom:/花瓣展开|长成|绽放|生长|散开|开花|透镜|分裂重排|bloom|blossom/iu,
  quiet:/静置|留白|余韵|静止|定格|静帧|尾声|quiet|still frame|hold pose/iu
};
const fxKinds=['none','wake','fracture','orbit','bloom','pulse'];
const uniq=xs=>[...new Set(xs)];
export function directShot(s,{features={},fps=60}={}){
  const m=s.motionPlan??{},fx=s.fxPlan??{},id=s.id;
  need(m&&typeof m==='object'&&!Array.isArray(m)&&fx&&typeof fx==='object'&&!Array.isArray(fx),id+' motionPlan / fxPlan 需要对象');
  for(const k of ['character','keepPainting'])need(m[k]===undefined||typeof m[k]==='boolean',id+' motionPlan.'+k+' 需要布尔值');
  need(m.signals===undefined||m.signals&&typeof m.signals==='object'&&!Array.isArray(m.signals),id+' signals 需要对象');
  const dt=s.end-s.at, prose=[s.action,s.cameraNote??''].join(' ');
  const action=String(s.action||s.intent||'');
  // Strip only the local fall from the body-motion scan. A separate leap or fall still counts.
  const body=action.replace(/(?:握拳|拳头|手掌|手腕|手臂|掌心|手指|指尖|花瓣|羽毛|碎片|发梢|衣摆|裙摆|光标)(?:慢慢|缓缓|迅速|突然|随之|无力地?)?下坠/gu,' ')
    .replace(/\b(?:hands?|wrists?|fists?|fingers?|petals?|feathers?|shards?|cursors?)\s+(?:(?:slowly|gently|quickly)\s+)?fall(?:s|ing)?\b/giu,' ');
  const seen=Object.fromEntries(Object.entries(clues).map(([k,re])=>[k,re.test(k==='close'?prose:k==='locomotion'?body:action)]));
  for(const [k,v] of Object.entries(m.signals??{})){
    need(Object.hasOwn(seen,k)&&typeof v==='boolean',id+' 未知动作条件 '+k);
    seen[k]=v;
  }
  const clipBound=!!(s.actor?.clip||m.clips?.length);
  const actor=!!(m.character??(s.cast||clipBound||s.actor||s.performance==='acting'||m.signals?.locomotion||m.signals?.reach||m.signals?.turn||m.signals?.depth));
  const spatial=seen.locomotion||seen.turn||seen.depth;
  const model=(s.layers??[]).some(l=>l.model)||Object.values(s.resources??{}).some(f=>/\.glb$/i.test(f));
  const why=[];
  let proposed='existing';
  if(seen.quiet&&!(actor&&(spatial||seen.reach))){proposed='hold';why.push('有意留白，保留停顿');}
  else if(actor&&spatial){
    proposed=seen.close||m.keepPainting?'hybrid':'blender';
    why.push('重心、转面或遮挡需要连续空间关系');
    if(proposed==='hybrid')why.push('保留面部与关键原画，先用三维确定姿态和接触');
  }else if(actor&&model&&clipBound){
    proposed=m.keepPainting?'hybrid':'blender';
    why.push('先核对已指定的骨架动作、接触点和实际取景');
  }else if(actor&&(seen.reach||seen.contact)){proposed='rig2d';why.push('同一视角内跟踪肩、肘、腕与接触点');}
  else if(actor){proposed='drawn';why.push('先保留原画特征，检查跨帧眼神与姿势');}
  else why.push('沿用现有镜头制作方式');
  const mode=m.mode??'auto';
  need(mode==='auto'||modes.includes(mode),id+' motionPlan.mode 无效');
  if(mode!=='auto')need(m.reason?.trim(),id+' 请记录指定技法的镜头依据');
  const route=mode==='auto'?proposed:mode;
  const spatialRoute=['blender','hybrid'].includes(route);
  const checks=[];
  if(spatialRoute)checks.push('中心轨迹与支撑脚世界坐标','连续抽帧核对关节和轮廓','发梢与衣摆滞后、遮挡与反光');
  if(route==='rig2d'||seen.reach)checks.push('接触前后腕部弧线、肩肘传力、指端误差');
  if(seen.close||route==='hybrid')checks.push('保留脸部特征并核对视线');
  const evidence=[];
  for(const layer of [s,...s.layers??[]]){
    const exp=layer.exposures;
    if(!Array.isArray(exp)||!exp.length)continue;
    const speed=layer.speed??1,offset=layer.offset??0;
    const span=((layer.until??dt)-(layer.from??0))*speed;
    const end=offset+span;
    const holds=exp.map(([t],i)=>Math.max(0,Math.min(exp[i+1]?.[0]??end,end)-Math.max(t,offset))/speed);
    if(layer.loop){evidence.push({layer:layer.id,loop:true,inspectWrap:true});continue}
    const peak=Math.max(...holds);
    evidence.push({layer:layer.id,poses:uniq(exp.filter((_,i)=>holds[i]>0).map(a=>a[1])).length,longestHoldFrames:Math.round(peak*fps)});
    if(spatial&&peak>.18)checks.push('长曝光可能掩盖缺失的中间动作，去掉运镜再看');
  }
  const cues=s.script==='motion-stage.mjs'?s.cues:null;
  if(cues!=null){
    need(Array.isArray(cues)&&cues.every(c=>c&&Number.isFinite(c.at)&&c.at>=s.at&&c.at<s.end&&
      fxKinds.includes(c.kind??'pulse')&&(c.level==null||Number.isFinite(c.level)&&c.level>=0&&c.level<=1)&&
      (!c.joint||s.actor&&typeof c.joint==='string')),id+' cues 应为有效的镜内触发点，跟随关节时需提供 actor');
  }
  const kind=cues?(cues.length?cues[0].kind??'pulse':'none'):fx.kind??(route==='hold'?'none':seen.break?'fracture':seen.bloom?'bloom':actor&&seen.locomotion?'wake':
    seen.turn?'orbit':seen.contact?'pulse':'none');
  need(fxKinds.includes(kind),id+' fxPlan.kind 无效');
  const level=cues?Math.max(0,...cues.map(c=>c.kind==='none'?0:c.level??.7)):fx.level??(kind==='none'?0:seen.close ? .32 : (seen.break||seen.locomotion ? .85 : .57));
  need(Number.isFinite(level)&&level>=0&&level<=1,id+' fxPlan.level 为 0 到 1');
  const accents=(features.onsets??[]).filter(o=>o.t>=s.at&&o.t<s.end).sort((a,b)=>b.s-a.s).slice(0,3).map(o=>o.t);
  const events=cues?uniq(cues.map(c=>c.at)).sort((a,b)=>a-b):fx.events??[];
  need(Array.isArray(events)&&events.every((v,i)=>Number.isFinite(v)&&v>=s.at&&v<s.end&&(!i||v>events[i-1])),id+' 特效触发点应为镜内递增的歌曲秒数');
  need(!fx.protect||Array.isArray(fx.protect)&&fx.protect.every(v=>typeof v==='string'&&v.trim()),id+' fxPlan.protect 需要保护对象名数组');
  need(!fx.boxes||Array.isArray(fx.boxes)&&fx.boxes.every(b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>0&&b[3]>0),id+' fxPlan.boxes 请给出矩形数组');
  const protect=uniq([...(seen.close?['face']:[]),...(s.lineNumbers?.length?['lyrics']:[]),...(fx.protect??[])]);
  if(kind!=='none'&&level>0)checks.push('按事件对齐起势、峰值和消散，检查无特效版、文字与面部遮挡');
  return {route,proposed,why:m.reason?[...why,m.reason]:why,signals:Object.keys(seen).filter(k=>seen[k]),modelRegistered:model,exposures:evidence,
    next:spatialRoute?(model?'inspect-clip':'build-or-import-rig'):route==='rig2d'?'place-contact-targets':route,
    fallback:spatialRoute?'已烘焙的 GLB 或匹配实拍角度的连续原画，缺失时保留待制标记':null,
    design:proposal(s,events,accents),
    effects:{kind,level,events,signature:fx.signature===true,accentCandidates:accents,protect,...(cues?{cues}:{})},checks:uniq(checks)};
}
export function movementSheet(data){
  return data.shots.map(s=>({id:s.id,...directShot(s,{features:data.features,fps:data.project.fps})}));
}
