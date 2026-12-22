import test from 'node:test';
import assert from 'node:assert/strict';
import {hinge,match,reach,rack} from '../web/cloud-motion.mjs';
const distance=([x,y],[a,b])=>Math.hypot(x-a,y-b);
const near=(x,y,eps=1e-7)=>assert.ok(Math.abs(x-y)<eps,x+' != '+y);
test('hinge keeps both lengths and reports unreachable targets',()=>{
  for(const xy of [[0,0],[20,57],[54,130],[900,200]])for(const side of [1,-1]){
    const {joint,tip,miss}=hinge([0,0],xy,95,50,side);
    near(distance([0,0],joint),95);near(distance(joint,tip),50);
    near(miss,distance(tip,xy));
  }
});
test('screen space join preserves the cut velocity and both end poses',()=>{
  const c={from:{xy:[800,160],at:4.8},via:{xy:[1195,227],at:6},to:{xy:[1280,321],at:8.5},velocity:[106,81]};
  for(const at of ['from','via','to'])assert.deepEqual(match(c[at].at,c),c[at].xy);
  for(const h of [-1e-6,1e-6])match(6+h,c).forEach((x,i)=>near((x-c.via.xy[i])/h,c.velocity[i],.002));
});
test('dive anticipates, holds and recovers while camera settles',()=>{
  const options={duration:1,hold:.25,amplitude:1.1,gaze:5,weight:30};
  assert.ok(reach(2,3,options).lift>.9);
  assert.ok(reach(2,3,options).gaze>0);
  for(const t of [3,3.1,3.25])near(reach(t,3,options).angle,1.1);
  near(reach(4.26,3,options).angle,0);
  const camera={duration:3,stop:1,travel:110,rise:22,focus:5};
  assert.deepEqual(rack(.5,0,camera),{x:0,y:0,near:0,far:5});
  assert.deepEqual(rack(5,0,camera),{x:110,y:22,near:5,far:0});
});
