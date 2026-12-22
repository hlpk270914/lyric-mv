// Optional probe of a local, trusted pre-upgrade tutorial. Never build in-place.
// node tests/legacy-project.mjs <installed tutorial ID>
import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {workspace,folder,local,hash,json} from '../lib/io.mjs';
import {checkpoint,projectSources,duplicate,restore} from '../lib/history.mjs';
import {build} from '../lib/project.mjs';
import {movie} from '../lib/jobs.mjs';
import {serve} from '../lib/server.mjs';
import {browser} from '../lib/board.mjs';
import {exportSource,manifest} from '../lib/delivery.mjs';

const source=workspace(process.argv[2]),files=projectSources(source);
assert.ok(!files.some(o=>o.name==='cloud.lock.json'),'Choose an existing local-only tutorial');
const prefix='compat-'+randomUUID(),copy=workspace(prefix),again=workspace(prefix+'-restore');
const parent=path.dirname(copy);
assert.ok(!fs.existsSync(copy)&&!fs.existsSync(again));
fs.mkdirSync(copy);
try{
  duplicate(source,copy,files);
  const base=build(copy);
  const version=checkpoint(copy,'pre-migration');
  const restored=restore(copy,version.id,prefix+'-restore');
  assert.equal(restored,again);
  assert.deepEqual(projectSources(again),files);
  const data=build(again);
  assert.equal(base.revision,data.revision);
  const server=await serve({dir:again,data});
  let ui;
  try{
    ui=await browser();
    const page=await ui.newPage();
    await page.goto(server.url);
    await page.waitForFunction(()=>window.player?.audio.readyState>=2||window.mvFailure);
    const hits=await page.evaluate(async()=>{
      if(window.mvFailure)throw Error(window.mvFailure);
      const {engine}=window.player;
      for(const shot of engine.data.shots){await engine.prepare(shot.hit);engine.draw(shot.hit)}
      return engine.data.shots.length;
    });
    assert.equal(hits,data.shots.length);
  }finally{await ui?.close();await server.close()}
  const opts={height:360,chunk:data.duration/2};
  const paused=await movie(again,data,{...opts,'stop-after':1},'render');
  assert.ok(paused.paused);
  const finished=await movie(again,build(again),opts,'render');
  assert.equal(finished.reused,1);
  const qa=json(local(again,'out/'+finished.folder+'/qa.json'));
  assert.deepEqual(qa.errors,[]);
  assert.equal(qa.ptsCount,finished.frames);
  const dest=folder(copy,'export-test');
  exportSource(again,data,dest);
  const check=manifest(dest);
  assert.equal(build(dest).revision,base.revision);
  assert.deepEqual(projectSources(source),files);
  console.log('LEGACY_PASS',JSON.stringify({inputFiles:files.length,inventory:data.inventory.length,
    checkpoint:version.id,revision:base.revision,previewShots:data.shots.length,exportVerified:check.verified,
    frames:finished.frames,sha256:hash(local(again,'out/'+finished.folder+'/'+finished.file)),
    resumed:finished.reused,lagMs:qa.audio.lagMs,warnings:qa.warnings,unchanged:true}));
}finally{
  for(const dir of [copy,again]){
    if(fs.existsSync(dir)&&!fs.lstatSync(dir).isSymbolicLink()&&fs.realpathSync(dir)===dir&&
      path.dirname(dir)===parent&&path.basename(dir).startsWith(prefix))fs.rmSync(dir,{recursive:true});
  }
}
