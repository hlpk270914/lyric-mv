import test from 'node:test';
import assert from 'node:assert/strict';
import {phases,pathAt,trackLens} from '../web/cinematic.mjs';
import {heroShot} from '../lib/cinematic.mjs';
import {directShot} from '../lib/choreography.mjs';
import {rubric} from '../lib/review.mjs';

test('effect envelopes, camera holds and late particles are seekable',()=>{
  assert.equal(phases(-1).light,0);
  assert.ok(phases(-.15).light>0);
  assert.ok(phases(.14).light>phases(.9).light);
  assert.ok(phases(2.4).light<.5/255); // below half an 8-bit step at cutoff
  const a=pathAt(11,.7,1,.4,false);
  pathAt(3,1,2,1,true);
  assert.deepEqual(a,pathAt(11,.7,1,.4,false));
  const camera=u=>trackLens({u,from:[0,0,1,.2],to:[100,10,1.25,1]});
  assert.deepEqual(camera(.08),camera(0));
  assert.deepEqual(camera(.91),camera(1));
  assert.equal(camera(1).blur,0);
});
test('director overrides, planned effects and comparison notes reach review',()=>{
  const shot={id:'p',at:0,end:4,hit:2,intent:'一滴水',fxPlan:{signature:true,events:[2],layers:[{kind:'ink',at:2,x:30,y:50}]}};
  const movement=directShot(shot);
  assert.equal(movement.design.beats.length,6);
  assert.match(heroShot([{id:shot.id,movement}]).expected,/水面/);
  assert.throws(()=>directShot({...shot,fxPlan:{layers:[{kind:'code'}]}}));
  const form=rubric({shots:[shot],lines:[],warnings:[]},{refs:{}});
  assert.equal(form.checks.spectacle.pass,false);
  assert.equal(form.checks.continuity.pass,false);
});
