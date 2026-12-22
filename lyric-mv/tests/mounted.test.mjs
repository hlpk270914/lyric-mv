import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import sharp from 'sharp';
import {mountMedia,mediaFile,assetFile,folder,save,hash} from '../lib/io.mjs';
import {linkProject} from '../lib/assets.mjs';
import {projectSources} from '../lib/history.mjs';
import {serve} from '../lib/server.mjs';
import {validateLayers} from '../lib/layers.mjs';
import {annotateHolds} from '../lib/jobs.mjs';

test('virtual media never mounts a directory or exposes an object path',async t=>{
  const temp=fs.realpathSync(os.tmpdir());
  const dir=fs.mkdtempSync(path.join(temp,'mv-mount-'));
  t.after(()=>{
    if(!fs.lstatSync(dir).isSymbolicLink()&&fs.realpathSync(dir)===dir&&path.dirname(dir)===temp
      &&path.basename(dir).startsWith('mv-mount-'))fs.rmSync(dir,{recursive:true});
  });
  const project=folder(dir,'project'),assets=folder(project,'assets'),cache=folder(dir,'cache');
  const bytes=await sharp({create:{width:24,height:12,channels:3,background:'#ffaa22'}}).png().toBuffer();
  const blob=path.join(cache,'fixture');
  fs.writeFileSync(blob,bytes);
  const lock={bindings:{leaf:{},sound:{}}};
  const cloud={lock,files:{'leaf.png':blob,'sound.wav':path.join(cache,'sound')}};
  const input={shots:[{image:'@leaf'}],mix:{tracks:[{file:'@sound'}]}};
  const {project:linked,known}=linkProject(project,input,cloud);
  assert.equal(linked.shots[0].image,'leaf.png');
  assert.equal(linked.mix.tracks[0].file,'sound.wav');
  assert.ok(known.has('leaf.png'));
  const data={assets:['leaf.png']};
  mountMedia(data,cloud.files);
  assert.equal(assetFile(project,'leaf.png',data),blob);
  assert.equal(mediaFile({...data},'leaf.png'),undefined);
  const server=await serve({dir:project,data});
  try{
    const hit=await fetch(server.url+'/assets/leaf.png');
    assert.equal(hit.headers.get('content-type'),'image/png');
    assert.deepEqual(Buffer.from(await hit.arrayBuffer()),bytes);
    assert.deepEqual(await (await fetch(server.url+'/data.json')).json(),data);
    for(const route of ['fixture','sound.wav','../cache/fixture','leaf.mjs','%2Fleaf.png']){
      assert.equal((await fetch(server.url+'/assets/'+route)).status,404);
    }
  }finally{await server.close()}
  save(path.join(project,'cloud.lock.json'),lock);
  save(path.join(project,'project.json'),input);
  fs.copyFileSync(blob,path.join(folder(project,'cloud.offline'),hash(blob)));
  assert.deepEqual(projectSources(project).map(f=>f.name),['cloud.lock.json','project.json']);
  fs.copyFileSync(blob,path.join(assets,'leaf.png'));
  assert.throws(()=>linkProject(project,input,cloud),/重名/);
});

test('hold annotations require complete coverage and never suppress other alerts',()=>{
  // Synthetic decoded-frame report, with clip-relative frame numbers.
  const qa={fps:30,startSec:8,motion:{shots:[{id:'A',quietAt:30,longestQuietFrames:60}],
    alerts:[{code:'hold',shot:'A',frame:30,reason:'静止'},{code:'pops',shot:'A',frame:50,reason:'突变'}]},
    longestRuns:{still:{startFrame:30,frames:60}},
    warnings:['A @ 9.000s · 静止','A @ 9.667s · 突变','存在至少两秒近似静帧，请排查画面停滞。']};
  const shot={id:'A',at:8,holds:[{from:1,until:3,reason:'亮灯前静候'}]};
  const verify=holds=>validateLayers({...shot,holds},'custom',new Set(),[],[],4,30);
  verify(shot.holds);
  for(const hold of [{from:0,until:3,reason:''},{from:1,until:5,reason:'越界'},{from:1,until:0,reason:'倒置'}])
    assert.throws(()=>verify([hold]));
  const partial=structuredClone(qa);
  annotateHolds(partial,[{...shot,holds:[{from:1,until:2,reason:'停一秒'}]}]);
  assert.deepEqual(partial.warnings,qa.warnings);
  annotateHolds(qa,[shot]);
  assert.deepEqual(qa.motion.intendedHolds.map(h=>[h.scope,h.from,h.until]),[['region',9,11],['frame',9,11]]);
  assert.equal(qa.warnings.length,3);
  assert.match(qa.warnings[0],/符合声明/);
  assert.equal(qa.warnings[1],'A @ 9.667s · 突变');
  assert.equal(qa.motion.alerts.length,2);
});
