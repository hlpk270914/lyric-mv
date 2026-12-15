import test from 'node:test';
import assert from 'node:assert/strict';
import {curve,cel,keyImages} from '../web/stage.mjs';
import {validateLayers} from '../lib/layers.mjs';
import {phrases,planData,routeFor} from '../lib/plan.mjs';
import {splitRange} from '../lib/resume.mjs';
import {rubric,validateReview} from '../lib/review.mjs';

test('variable-tempo evidence wins over a nearby energy change',()=>{
  const features={duration:16,fps:60,rms:[...Array(482).fill(.4),...Array(478).fill(.8)],beats:[8,8.4],onsets:[],
    beatInfo:{segments:[{start:0,end:8,bpm:120},{start:8,end:16,bpm:150}]}};
  const result=phrases(features,[{start:8,end:9}]);
  assert.deepEqual(result.periods.map(p=>p.at),[0,8]);
  assert.deepEqual(result.energyPeak,{at:8,end:16});
  assert.equal(result.periods[1].reason,'tempo-or-break');
  assert.deepEqual(result.periods[1].lineIds,[1]);
});
test('a manual grid and an automated estimate remain separate, bound assets include rig requirements',()=>{
  const features={duration:2,fps:60,rms:Array(120).fill(0),beats:[.01,.5],detectedBeats:[],beatSource:'score',onsets:[]};
  const project={direction:{assets:[{id:'wing',spatial:true,performance:true,articulated:true},{id:'lamp',supplied:true}]}};
  const result=planData({project,shots:[{id:'s',index:0,at:0,hit:1,end:2,lineNumbers:[]}],lines:[],bindings:[{assetIds:['wing','lamp']}],features,duration:2});
  assert.equal(result.music.energyPeak,null);
  assert.deepEqual(result.music.detectedBeats,[]);
  assert.deepEqual(result.assets.map(a=>a.shots),[['s'],['s']]);
  assert.equal(result.assets[0].proposedRoute,'rig');assert.equal(result.assets[1].proposedRoute,'inspect-input');
  assert.equal(routeFor({performance:true}),'pose-or-video');
});
test('variable pose exposure, source rate and visible range all use shot-local time',()=>{
  const l={id:'actor',frames:['a','b','c'],from:.25,until:1.75,fps:12,loop:true};
  assert.deepEqual(keyImages({at:9,end:11,layers:[l]},9.2),[]);
  assert.deepEqual(keyImages({at:9,end:11,layers:[l]},9.25),['a']);
  assert.equal(cel(l,.33333333333,2),1);
  assert.equal(cel(l,.5,2),0);
  assert.equal(cel({...l,exposures:[[0,2],[.1,0]]},.36,2),0);
  assert.deepEqual(keyImages({at:9,end:11,layers:[l]},10.75),[]);
  assert.equal(curve([[0,3,'hold'],[.24,5]],.23),3);
  assert.equal(curve([[0,3,'hold'],[.24,5]],.24),5);
  assert.equal(curve([[0,3,'soft'],[.24,5]],.12),4);
});
test('bad animation data fails early and one held frame is not character acting',()=>{
  const check=(layers,extra={})=>{
    const warnings=[],issues=[];
    validateLayers({id:'a',layers,...extra},'stage',new Set(),warnings,issues,1,30);
    return {warnings,issues};
  };
  assert.throws(()=>check([{id:'a',file:'a.jpg',solid:'#ffdfdd'}]));
  assert.throws(()=>check([{id:'a',model:'a.glb',distance:-1}]));
  assert.throws(()=>check([{id:'a',file:'a.jpg',parent:'b'}]));
  assert.throws(()=>check([{id:'a',file:'a.jpg',opacity:[[1,.1],[1,.8]]}]));
  assert.throws(()=>check([{id:'a',frames:['a.jpg'],exposures:[[0,2]]}]));
  assert.throws(()=>check([{id:'a',file:'a.jpg'}],{motionRegion:[.99,0,.1,.1]}));
  assert.equal(check([{id:'a',frames:['a.jpg']}],{cast:'test',performance:'acting',frames:['a.jpg']}).issues.length,1);
  assert.equal(check([{id:'a',frames:['a.jpg','b.jpg'],fps:12}]).warnings.length,2);
});
test('chunking preserves integer ranges and rejects partial invalid settings',()=>{
  assert.deepEqual(splitRange({fps:30,first:47,frames:47},.77),[{first:47,frames:23},{first:70,frames:23},{first:93,frames:1}]);
  assert.throws(()=>splitRange({fps:30,first:0,frames:47},.01));
});
// In-memory unit tests only. The following mock is never written as a real receipt.
function fixture(){
  const refs={format:2,revision:'B'},state={refs,repairs:[{id:'R',problem:'test',state:'rechecked',before:'A',after:'B',videoSha256:'x',qaSha256:'y',fix:'test',notes:'test'}],
    full:{sha256:'X',height:1080},sample:{},board:{},play:{rate:1}};
  const data={duration:3,revision:'B',issues:[],warnings:['test'],lines:[],project:{fps:30},shots:[{id:'x',at:0,hit:.3,end:3}]};
  const form=rubric(data,state);
  for(const row of [form.rights,form.film,...Object.values(form.checks),...form.shots,...form.motion,...form.alerts,...form.repairs]){
    row.pass=true;row.notes='simulated unit assertion only';
  }
  Object.assign(form,{decision:'approved',notes:'test',reviewer:'simulation',method:{video:'unit',audio:'unit',coverage:[[0,1],[1,3]]}});
  return {data,state,form};
}
test('review v2 rejects missed ranges, detached playback, edited criteria and claiming user acceptance',()=>{
  const {data,state,form}=fixture();
  assert.deepEqual(validateReview(data,state,form),[]);
  for(const patch of [{method:{...form.method,coverage:[[0,1],[1.2,3]]}},{reviewer:''},{alerts:[]},{repairs:[]},{film:{...form.film,criterion:'fake'}},
     {motion:[{...form.motion[0],at:3}]},{reviewedVideo:'stale'},{userAcceptance:'approved'},{playback:null},{method:{...form.method,audio:''}}]){
    assert.ok(validateReview(data,state,{...form,...patch}).length>0,JSON.stringify(patch));
  }
  state.repairs[0].state='open';assert.ok(validateReview(data,state,form).length>0);
});
