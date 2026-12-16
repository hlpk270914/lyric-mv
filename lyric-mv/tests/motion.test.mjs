import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {directShot} from '../lib/choreography.mjs';
import {findBlender,glbInfo,installKit} from '../lib/motion.mjs';
import {twoLink,flow,accent} from '../examples/motion-kit.mjs';
import {home,hash,json} from '../lib/io.mjs';

const base={id:'A',at:2,end:4,cast:'hero',lineNumbers:[1]};
const route=(action,motionPlan)=>directShot({...base,action,motionPlan});
test('motion route honors action, focal scale, quiet, manual constraints and non-actor shots',()=>{
  assert.equal(route('眨眼，微笑').route,'drawn');
  assert.equal(route('两次伸手触碰玻璃').route,'rig2d');
  assert.equal(route('转身跳跃').route,'blender');
  assert.equal(route('转身，侧脸近景').route,'hybrid');
  assert.equal(route('静止，刻意留白').effects.level,0);
  assert.equal(route('flicker',{signals:{depth:true,close:true}}).route,'hybrid');
  assert.equal(route('full leap',{mode:'drawn',reason:'手绘逐帧'}).route,'drawn');
  assert.throws(()=>route('run',{mode:'hold'}),/依据/);
  assert.throws(()=>route('run',{signals:{trend:true}}),/条件/);
  assert.equal(directShot({...base,cast:null,action:'转身镜头旁的光斑'}).route,'existing');
});
test('local hand and prop falls do not erase a separate body action',()=>{
  assert.equal(route('手向前按，掌心浮起裂缝。握拳下坠，只剩一叠窗。').route,'rig2d');
  assert.equal(route('手腕缓缓下坠').route,'rig2d');
  assert.equal(route('缓缓闭眼，手指仍然停在花瓣上。').route,'drawn');
  assert.equal(route('她望向远处的灯。A chandelier glows').route,'drawn');
  assert.equal(route('她转身，手腕缓缓下坠').route,'blender');
  assert.equal(route('手指收紧，整个人下坠').route,'blender');
  assert.equal(route('只看眼睛，花瓣下坠').route,'drawn');
  assert.equal(route('Her hand slowly falls').route,'rig2d');
  assert.equal(route('Her hand falls as she jumps').route,'blender');
  assert.equal(route('她握拳下坠',{signals:{locomotion:true}}).route,'blender');
});
test('the explicit stage plans the authored GLB and cue rather than a still portrait',()=>{
  const stage={...base,script:'motion-stage.mjs',resources:{actor:'Leaf.glb'},actor:{clip:'Tap'},
    cues:[{at:2.5,joint:'end',kind:'bloom',level:.6},{at:2.5,kind:'orbit'}]};
  const choice=directShot(stage);
  assert.equal(choice.route,'blender');
  assert.deepEqual(choice.effects.events,[2.5]);assert.equal(choice.effects.cues.length,2);
  assert.equal(choice.effects.kind,'bloom');assert.equal(choice.effects.level,.7);
  assert.throws(()=>directShot({...stage,cues:[{at:5}]}),/cues/);
  assert.throws(()=>directShot({...stage,actor:null}),/cues/);
  assert.equal(directShot({...stage,script:'older.mjs',cues:['custom cue format']}).effects.kind,'none');
});
test('spatial holds are reported independently of camera and beat candidates',()=>{
  const x=directShot({...base,rig:'declared',action:'奔跑',exposures:[[0,1],[.35,0],[.72,1]],
    fxPlan:{events:[2.61,3.114],kind:'wake',protect:['face']}},{fps:60,features:{onsets:[{s:.9,t:1.9},{s:.1,t:2.8},{s:.3,t:3.2}]}});
  assert.deepEqual(x.exposures[0],{layer:'A',poses:2,longestHoldFrames:77});
  assert.equal(x.modelRegistered,false);
  assert.equal(x.next,'build-or-import-rig');
  assert.deepEqual(x.effects.accentCandidates,[3.2,2.8]);
  assert.deepEqual(x.effects.events,[2.61,3.114]);
  assert.deepEqual(x.effects.protect,['lyrics','face']);
  for(const fxPlan of [{events:[2.4,2.3]},{events:[4]},{kind:'random'},{level:1.1},{boxes:[[1,2,-3,4]]}]){
    assert.throws(()=>directShot({...base,fxPlan}));
  }
});
test('two-link solve preserves both lengths, pole and reach bounds even at the origin',()=>{
  for(const target of [[4,5],[0,0],[20,0],[-.1,.1]])for(const s of [1,-1]){
    const {elbow:[x,y],tip:[a,b]}=twoLink([0,0],target,5,4,s);
    assert.ok(Math.abs(Math.hypot(x,y)-5)<1e-8);
    assert.ok(Math.abs(Math.hypot(x-a,y-b)-4)<1e-8);
  }
  assert.deepEqual(twoLink([0,0],[4,0],2,2).tip,[4,0]);
  assert.ok(twoLink([0,0],[8,0],3,3).error===2);
  assert.ok(twoLink([0,0],[2,0],3,3,-1).elbow[1]<0);
  assert.throws(()=>twoLink([0,0],[1,2],0,1));
});
test('through-key easing retains direction, clamps endpoints and has no overshoot',()=>{
  const f=t=>flow(t,0,7,1,13,2,24,3,19);
  assert.equal(f(-1),7);assert.equal(f(8),19);assert.equal(f(1),13);
  assert.ok(f(1.0001)-f(.9999)>.001);
  for(let k=0;k<300;k++)assert.ok(f(k/100)>=7&&f(k/100)<=24);
});
test('event effects are deterministic, balanced, bounded to the cue and protect text areas',()=>{
  function sample(t,kind){
    const trace=[],stack=[];
    const ctx=new Proxy({globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){assert.ok(stack.length);this.globalAlpha=stack.pop()},
     createRadialGradient(){return {addColorStop(){}}}},{get(o,k){return o[k]??((...v)=>{assert.ok(v.every(x=>typeof x!=='number'||Number.isFinite(x)));trace.push([k,...v])})}});
    accent(ctx,t,{at:1,duration:.9,kind,protect:[[53,87,242,48]]});
    assert.equal(stack.length,0);assert.equal(ctx.globalAlpha,1);
    return trace;
  }
  for(const kind of ['pulse','fracture','orbit','bloom','wake']){
    assert.equal(sample(.99,kind).length,0); assert.equal(sample(1.9,kind).length,0);
    const a=sample(1.314,kind);
    assert.ok(a.some(([f])=>f==='clip'));
    sample(1.71,kind);
    assert.deepEqual(a,sample(1.314,kind));
  }
});
test('install is opt-in, idempotent and cannot overwrite artist modules',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lyric-kit-'));
  try{
    installKit(dir);installKit(dir);
    const f=path.join(dir,'scenes/motion-kit.mjs');
    assert.equal(hash(f),hash(path.join(home,'examples/motion-kit.mjs')));
    fs.writeFileSync(f,'// original');
    assert.throws(()=>installKit(dir),/同名/);
    assert.equal(fs.readFileSync(f,'utf8'),'// original');
    assert.equal(findBlender(f),null);
    assert.throws(()=>glbInfo(f),/损坏/);
  }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
test('an interval pinned in stage coordinates distinguishes planted shoes from a sliding take',async()=>{
  const T=await import('three'),{evaluateRig}=await import('../lib/rig-check.mjs');
  const group=new T.Group(),shoe=new T.Bone();shoe.name='Ball';group.add(shoe);
  const stride=new T.AnimationClip('Stride',1,[new T.VectorKeyframeTrack('Ball.position',[0,1],[.4,0,0,-.6,0,0])]);
  const spin=new T.AnimationClip('Arc',1,[new T.QuaternionKeyframeTrack('Ball.quaternion',[0,.5,1],[0,0,0,1,0,1,0,0,0,0,0,1])]);
  const mark={clip:'Stride',joint:'Ball',from:.1,to:.9,axes:'xz',tolerance:.001};
  const report=evaluateRig(group,[stride,spin],{fps:60,contacts:[mark,{...mark,travel:[.8,0,0]}]});
  const [walk,arc]=report.clips;
  assert.equal(walk.samples,61);
  assert.ok(walk.endGap>.99&&walk.movingJoints===1);
  assert.ok(walk.contacts[0].exceeded&&walk.contacts[0].maxDrift>.79);
  assert.ok(!walk.contacts[1].exceeded&&walk.contacts[1].maxDrift<.0001);
  assert.equal(arc.endAngleDeg,0);assert.equal(arc.movingJoints,1);
  for(const bad of [{joint:'absent'},{clip:'missing'},{from:.9},{axes:'cx'},{offset:[1,0]}]){
    assert.throws(()=>evaluateRig(group,[stride],{contacts:[{...mark,...bad}]}));
  }
});
test('motion routing accepts new English/Chinese movement and protects pure expression',()=>{
  for(const a of ['静止后起跑','她翻腾跃起','She runs upstage','she turns around'])assert.equal(route(a).route,'blender');
  assert.equal(route('soft expression').route,'drawn');
  assert.equal(route('起跳',{mode:'hold',reason:'冻结起跳瞬间'}).effects.level,0);
  assert.throws(()=>route('walk',{character:'yes'}));
  assert.throws(()=>route('run',{signals:[]}));
});
test('runtime archive includes the optional bridge, docs, kit and numeric example',()=>{
  const core=json(path.join(home,'lib/runtime.json')).core;
  for(const f of ['tools/rig_bake.py','docs/MOTION.md','examples/contact.rig.json','examples/motion-stage.mjs','examples/motion-kit.mjs','lib/motion.mjs','lib/choreography.mjs','lib/rig-check.mjs']){
    assert.ok(core.includes(f));assert.ok(fs.existsSync(path.join(home,f)),f)
  }
});
