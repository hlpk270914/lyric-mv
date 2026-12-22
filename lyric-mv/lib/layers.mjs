import {need,safeName,goodId} from './io.mjs';
export const imageName=n=>safeName(n)&&/^[\p{L}\p{N}_. -]+\.(?:png|jpg|jpeg|webp)$/iu.test(n);
const modelName=n=>safeName(n)&&/\.glb$/i.test(n);
const compositing=['source-over','lighter','screen','multiply','overlay','soft-light','hard-light','color-dodge','darken','lighten','difference'];
const finite=Number.isFinite;
function curve(v,id,lo=-1e6,hi=1e6){
  if(v==null)return;
  const ok=x=>finite(x)&&x>=lo&&x<=hi;
  if(ok(v))return;
  need(Array.isArray(v)&&v.length&&v.every((k,i)=>Array.isArray(k)&&finite(k[0])&&k[0]>=0&&
    (i===0||k[0]>v[i-1][0])&&ok(k[1])&&(k[2]==null||['smooth','hold','linear','in','out','sine','soft','spring'].includes(k[2]))),id+' 关键帧应按镜内秒数递增，值或曲线错误');
}
function validateKeys(obj,id){
  for(const n of ['x','y','rotate','focus','z'])curve(obj?.[n],id+' '+n);
  for(const n of ['zoom','scale'])curve(obj?.[n],id+' '+n,.001,1000);
  curve(obj?.aperture,id+' aperture',0,120);
  curve(obj?.opacity,id+' opacity',0,1);
  curve(obj?.blur,id+' blur',0,120);
  curve(obj?.brightness,id+' brightness',0,5);
  curve(obj?.saturation,id+' saturation',0,5);
}
export function validateLayers(s,style,assets,warnings,issues,duration,fps){
  const {id}=s,ids=new Set();
  if(s.holds!=null)need(Array.isArray(s.holds)&&s.holds.every((h,i)=>
    finite(h?.from)&&finite(h.until)&&h.from>=0&&h.from<h.until&&h.until<=duration+1e-7&&
    (!i||h.from>=s.holds[i-1].until)&&typeof h.reason==='string'&&h.reason.trim()),
    id+' holds 需要不重叠的镜内起止秒数 from、until 和停顿理由 reason');
  validateKeys(s.camera,id);
  curve(s.post?.glow,id+' glow',0,1);
  curve(s.post?.exposure,id+' exposure',.1,3);
  if(s.needs)need(Array.isArray(s.needs)&&s.needs.every(goodId),id+' needs 接受素材代号数组');
  if(s.frames){
    if(s.fps!=null)need(finite(s.fps)&&s.fps>0,id+' fps 应为正数');
    if(s.exposures)need(Array.isArray(s.exposures)&&s.exposures.length&&s.exposures[0][0]===0&&
      s.exposures.every(([t,i],k,A)=>finite(t)&&(!k||t>A[k-1][0])&&Number.isInteger(i)&&i>=0&&i<s.frames.length),id+' 原画曝光表无效');
  }
  for(const [name,f] of Object.entries(s.resources??{})){
    need(goodId(name)&&(imageName(f)||modelName(f)),id+' 自定义资源不符 '+name);
    assets.add(f);
  }
  if(s.script!=null)need(style==='custom'&&safeName(s.script)&&/\.mjs$/i.test(s.script),id+' 自定义脚本须为 scenes/ 内 mjs 文件');
  if(s.motionRegion!=null)need(Array.isArray(s.motionRegion)&&s.motionRegion.length===4&&s.motionRegion.every(v=>finite(v)&&v>=0&&v<=1)&&
    s.motionRegion[2]>0&&s.motionRegion[3]>0&&s.motionRegion[0]+s.motionRegion[2]<=1.00001&&s.motionRegion[1]+s.motionRegion[3]<=1.00001,id+' 局部检查区域应为 [x,y,w,h]，数值为 0–1');
  if(s.layers||style==='stage'){
    need((style==='stage'||style==='custom')&&Array.isArray(s.layers)&&s.layers.length,id+' 图层应位于 stage 或 custom');
    for(const l of s.layers){
      need(goodId(l.id)&&!ids.has(l.id),id+' 图层需要唯一名称');
      need(!l.parent||ids.has(l.parent),id+' 图层父节点必须先声明');
      ids.add(l.id);
      const tag=id+'/'+l.id;
      validateKeys(l,tag);
      need([l.file,l.frames,l.model,l.solid,l.group].filter(Boolean).length===1,tag+' 需要且只能有一个画面来源');
      if(l.group)need(l.group===true,tag+' group 只接受 true');
      if(l.solid)need(/^#[0-9a-f]{6}([a-f0-9]{2})?$/i.test(l.solid),tag+' 纯色使用 #RRGGBB 或 #RRGGBBAA');
      if(l.model){
        need(modelName(l.model),tag+' 使用内嵌资源 GLB');assets.add(l.model);
        for(const axis of ['pitch','yaw','roll','eyeX','eyeY'])curve(l[axis],tag+' '+axis);
        curve(l.distance,tag+' distance',.01,2000);
        if(l.lightAt)need(Array.isArray(l.lightAt)&&l.lightAt.length===3&&l.lightAt.every(finite),tag+' lightAt 应为三维坐标');
        for(const key of ['intensity','ambient','exposure'])if(l[key]!=null)need(finite(l[key])&&l[key]>=0,tag+' '+key+' 无效');
      }
      const names=l.frames??(l.file?[l.file]:[]);
      need(Array.isArray(names)&&(!l.frames||names.length)&&names.every(imageName),tag+' 图片或原画序列格式错误');
      names.forEach(n=>assets.add(n));
      if(l.feather!=null)need(finite(l.feather)&&l.feather>=0&&l.feather<=.5,tag+' feather 取值 0 至 0.5');
      if(l.mask){need(imageName(l.mask)&&!l.group,tag+' 遮罩应为带透明通道的图片');assets.add(l.mask)}
      if(l.grid){
        const {columns,rows,count}=l.grid;
        need(l.file&&[columns,rows,count].every(n=>Number.isInteger(n)&&n>0)&&count<=columns*rows,tag+' 图集行列无效');
      }
      if(l.composite)need(compositing.includes(l.composite),tag+' 混合方式不支持');
      if(l.fit)need(['contain','cover','native'].includes(l.fit),tag+' fit 无效');
      if(l.anchor)need(Array.isArray(l.anchor)&&l.anchor.length===2&&l.anchor.every(finite),tag+' anchor 无效');
      for(const k of ['from','until','depth','offset','width','height','speed','fps','shutter'])
        if(l[k]!=null)need(finite(l[k]),tag+' '+k+' 必须为数字');
      const from=l.from??0,until=l.until??duration;
      need(from>=0&&from<until&&from<duration&&until<=duration+.0005,tag+' 出入画时间无效');
      need((l.depth??1)>=0&&(l.width??1)>0&&(l.height??1)>0&&(l.fps??fps)>0&&(l.speed??1)>0&&(l.offset??0)>=0,tag+' 尺寸或速率无效');
      need((l.shutter??0)>=0&&(l.shutter??0)<=1&&(!l.shutter||!(l.frames||l.grid||l.model)),tag+' 快门采样只用于刚体平面层，取值 0–1');
      const count=l.grid?.count??l.frames?.length;
      if(l.exposures)need(count&&Array.isArray(l.exposures)&&l.exposures.length&&l.exposures[0][0]===0&&
        l.exposures.every(([t,i],k,A)=>finite(t)&&(!k||t>A[k-1][0])&&Number.isInteger(i)&&i>=0&&i<count),tag+' 曝光表需要 [秒,姿态序号]，从 0 递增');
      if(count&&!l.exposures&&l.fps&&!l.loop&&(until-from)*(l.speed??1)+(l.offset??0)>count/l.fps+.05)
        warnings.push(tag+' 素材短于镜头，尾部会保持最后一帧');
      if(l.fps&&Math.abs(fps/l.fps-Math.round(fps/l.fps))>.0001)warnings.push(tag+' 源帧率与成片非整倍，请复核快动作');
    }
  }
  if(s.cast&&s.performance==='acting'&&!(s.frames?.length>1)&&!s.layers?.some(l=>l.frames?.length>1||l.grid?.count>1||l.model)&&!s.rig)
    issues.push(id+' 表演镜头缺少独立姿势、连续镜头或角色绑定');
}
