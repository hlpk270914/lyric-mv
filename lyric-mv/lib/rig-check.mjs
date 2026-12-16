// Optional CPU playback of the actual interchange file. No renderer, images or network I/O.
import fs from 'node:fs';
import {AnimationMixer,LoopOnce,Matrix4,MeshBasicMaterial,LoadingManager,Quaternion,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {hash,need} from './io.mjs';

const vec=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
const xyz=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const degrees=(a,b)=>a.angleTo(b)*180/Math.PI;
function point(bone,offset,rest,inverse){
  const p=new Vector3(...(rest??offset??[0,0,0]));
  if(rest){
    need(inverse,'No skin bind for '+bone.name);
    p.add(new Vector3().setFromMatrixPosition(inverse.clone().invert())).applyMatrix4(inverse);
  }
  return p.applyMatrix4(bone.matrixWorld);
}
function checkContact(c,clip,bones){
  if(!bones.has(c.joint)){
    const hints=[...bones.values()].filter(b=>b.userData.name===c.joint).map(b=>b.name);
    throw Error('找不到运行时关节 '+c.joint+'，请核对 GLB 导入名 '+(hints.length?hints:[...bones.keys()].slice(0,12)).join('、'));
  }
  need([c.from,c.to].every(Number.isFinite)&&c.from>=0&&c.from<c.to&&
    c.to<=clip.duration+1e-5,'接触检查需要有效的关节和片段内起止秒 '+clip.name);
  const {rest,offset,travel=[0,0,0],axes='xyz',tolerance}=c;
  need(!(rest&&offset)&&[rest,offset,travel].every(v=>v===undefined||vec(v))&&
    ['x','y','z','xy','xz','yz','xyz'].includes(axes)&&
    (tolerance===undefined||Number.isFinite(tolerance)&&tolerance>=0),'接触点参数错误 '+clip.name);
  return {...c,axes,travel,samples:0,maxDrift:0,peakAt:c.from};
}

// Exported for offline tests, including a deliberately sliding planted joint.
export function evaluateRig(scene,animations,{fps=60,recipe,contacts=[]}={}){
  need(Number.isFinite(fps)&&fps>0&&fps<=240&&Array.isArray(contacts),'无效的骨架复核帧率或接触表');
  const bones=new Map(),alias=new Map(),inverse=new Map();
  scene.traverse(o=>{
    if(o.isBone){bones.set(o.name,o);alias.set(o.userData.name??o.name,o)}
    if(o.isSkinnedMesh)o.skeleton.bones.forEach((b,k)=>inverse.set(b,o.skeleton.boneInverses[k]));
  });
  need(bones.size&&animations.length,'未读到动画骨架');
  const names=new Set(animations.map(c=>c.name));
  need(names.size===animations.length&&contacts.every(c=>c&&names.has(c.clip)),'动作重名或接触表缺少匹配动作');
  if(recipe)need(recipe.clips.every(c=>names.has(c.name)),'数值配方动作缺失');
  const mixer=new AnimationMixer(scene),clips=[];
  const p=new Vector3(),ref=new Vector3(),rot=new Quaternion(),delta=new Matrix4();
  for(const clip of animations){
    const source=recipe?.clips.find(c=>c.name===clip.name);
    const keys=new Map(source?.keys.map(([i,pose])=>[i/recipe.fps,pose])??[]);
    const checks=contacts.filter(c=>c.clip===clip.name).map(c=>checkContact(c,clip,bones));
    // Float32 glTF clocks can turn the last key into an extra near-identical sample.
    const end=Math.round(clip.duration*fps)/fps;
    const last=end>0&&Math.abs(end-clip.duration)<1e-6?end:clip.duration;
    const times=new Set([0,last,...keys.keys(),...checks.flatMap(c=>[c.from,c.to])]);
    need(clip.duration>0&&Number.isFinite(clip.duration),'动作时长无效 '+clip.name);
    for(let i=1;i/fps<clip.duration-1e-6;i++)times.add(i/fps);
    const starts=new Map(),previous=new Map(),moving=new Set(),anchors=new Map();
    const run=mixer.clipAction(clip);
    run.reset().setLoop(LoopOnce,1);run.clampWhenFinished=true;run.play();run.paused=true;
    let gap=0,angle=0,comparisons=0,keyDistance=0,keyAngle=0;
    const peak={joint:null,distance:0,at:0};
    for(const t of [...times].sort((a,b)=>a-b)){
      run.time=t===last?clip.duration:Math.min(t,clip.duration);mixer.update(0);scene.updateMatrixWorld(true);
      for(const [name,b] of bones){
        p.setFromMatrixPosition(b.matrixWorld);rot.setFromRotationMatrix(delta.extractRotation(b.matrixWorld)).normalize();
        need(Number.isFinite(p.lengthSq()+rot.lengthSq()),'非有限关节变换 '+name);
        if(!starts.has(name))starts.set(name,{p:p.clone(),rot:rot.clone()});
        const a=starts.get(name),d=xyz(p,a.p),r=degrees(a.rot,rot);
        if(d>1e-5||r>.001)moving.add(name);
        if(t===last){gap=Math.max(gap,d);angle=Math.max(angle,r)}
        if(previous.has(name)){
          const v=previous.get(name),step=xyz(v,p);
          if(step>peak.distance)Object.assign(peak,{joint:name,distance:step,at:t});
          v.copy(p);
        }else previous.set(name,p.clone());
      }
      for(const [name,[x,y,z,w,qx,qy,qz]] of Object.entries(keys.get(t)??{})){
        const b=alias.get(name)??bones.get(name);
        need(b&&inverse.has(b),'导出未保留配方骨骼 '+name);
        p.setFromMatrixPosition(b.matrixWorld);
        keyDistance=Math.max(keyDistance,p.distanceTo(ref.set(x,z,-y)));
        delta.multiplyMatrices(b.matrixWorld,inverse.get(b));
        const q=new Quaternion().setFromRotationMatrix(delta).normalize();
        keyAngle=Math.max(keyAngle,degrees(q,rot.set(qx,qz,-qy,w).normalize()));
        comparisons++;
      }
      for(const c of checks){
        if(t<c.from||t>c.to)continue;
        const b=bones.get(c.joint),at=point(b,c.offset,c.rest,inverse.get(b));
        const u=(t-c.from)/(c.to-c.from);
        at.addScaledVector(ref.fromArray(c.travel),u);
        if(!anchors.has(c))anchors.set(c,at.clone());
        const d=at.sub(anchors.get(c));
        const drift=Math.hypot(...Array.from(c.axes,k=>d[k]));
        if(drift>c.maxDrift){c.maxDrift=drift;c.peakAt=t}
        c.samples++;
      }
    }
    run.stop();
    for(const c of checks)if(c.tolerance!=null)c.exceeded=c.maxDrift>c.tolerance;
    clips.push({name:clip.name,seconds:clip.duration,samples:times.size,movingJoints:moving.size,
      endGap:gap,endAngleDeg:angle,peakStep:peak,contacts:checks,
      ...(comparisons?{keyComparison:{comparisons,maxDistance:keyDistance,maxAngleDeg:keyAngle}}:{})});
  }
  return {fps,joints:bones.size,jointNames:[...bones.keys()],clips};
}
export async function verifyRig(file,options){
  const manager=new LoadingManager();
  manager.setURLModifier(()=>{throw Error('外链模型不可离线复核')});
  // A dummy material lets Node sample textured actors without decoding any textures.
  const loader=new GLTFLoader(manager).register(()=>({name:'MV_joints_only',
    loadMaterial:()=>Promise.resolve(new MeshBasicMaterial())}));
  const bytes=fs.readFileSync(file);
  const model=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  return {sha256:hash(file),...evaluateRig(model.scene,model.animations,options)};
}
