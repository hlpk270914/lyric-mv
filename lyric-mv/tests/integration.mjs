/** Optional integration probe. Uses its own directory, never the user's project outputs. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import ffmpeg from 'ffmpeg-static';
import {build,exec,home,save,json} from '../lib/project.mjs';
import {movie} from '../lib/jobs.mjs';
import {serve} from '../lib/server.mjs';
import {browser} from '../lib/board.mjs';
import {snapshot} from '../lib/review.mjs';
const temp=fs.realpathSync(os.tmpdir());
const dir=fs.mkdtempSync(path.join(temp,'lyric-mv-proof-'));
const p=f=>path.join(dir,f);
try {
  for(const d of ['in','assets','out'])fs.mkdirSync(p(d));
  const project={title:'测试，补轴',style:'press',seed:123,fps:30,audio:'in/原始音轨.flac',lyrics:'in/词.txt',shots:[]};
  exec(ffmpeg,['-v','error','-i',path.join(home,'examples/tide.wav'),'-t','3.45','-ar','44100','-ac','1',p(project.audio)]);
  fs.writeFileSync(p(project.lyrics),'月亮\n岛屿');
  save(p('project.json'),project);
  const initial=build(dir);
  assert.equal(initial.lines.length,0);assert.equal(initial.pending.length,2);
  const app=await serve({dir,data:initial});
  const ui=await browser();
  try{
    const page=await ui.newPage();
    await page.goto(app.url);
    await page.waitForFunction(()=>window.player?.audio.readyState>=2);
    await page.evaluate(()=>player.seek(.2));await page.click('#mark');
    await page.evaluate(()=>player.seek(1.5));await page.click('#mark');
    const download=page.waitForEvent('download');
    await page.click('#dl');
    await (await download).saveAs(p('in/test.lrc'));
  }finally{await ui.close();await app.close()}
  const next=json(p('project.json'));
  next.lyrics='in/test.lrc'; save(p('project.json'),next);
  const timed=build(dir);
  assert.deepEqual(timed.lines.map(l=>l.text),['月亮','岛屿']);
  assert.notEqual(initial.revision,timed.revision);
  next.lyrics=null;save(p('project.json'),next);
  const instrumental=build(dir);
  assert.equal(instrumental.lines.length+instrumental.pending.length,0);
  next.shots=[
    {id:'cut1',at:0,hit:.5,view:'detail',style:'press'},
    {id:'cut2',at:35/30,hit:2,view:'travel',style:'tide',enter:'fade'}
  ];
  fs.writeFileSync(p('in/双语.srt'),'1\n00:00:00,000 --> 00:00:01,167\nFirst\n\n2\n00:00:01,167 --> 00:00:03,300\n第二句\nSecond');
  next.lyrics='in/双语.srt';save(p('project.json'),next);
  const cross=build(dir);
  assert.equal(cross.lines.length,2);
  const trial=await movie(dir,cross,{start:1,seconds:1,height:540},'sample');
  assert.equal(trial.frames,30);
  assert.ok(snapshot(dir,cross).sample);
  next.seed++;save(p('project.json'),next);
  assert.equal(snapshot(dir,build(dir)).sample,null);
  if(process.argv.includes('--4k')){
    next.fps=60;save(p('project.json'),next);
    const test=await movie(dir,build(dir),{start:1.16,seconds:.2,height:2160},'sample');
    assert.equal(test.frames,12);
  }
  console.log('Integrated import / manual timing / instrumental / bilingual SRT / revision / render checks passed');
}finally{
  if(path.dirname(dir)===temp&&path.basename(dir).startsWith('lyric-mv-proof-')&&!fs.lstatSync(dir).isSymbolicLink())
    fs.rmSync(dir,{recursive:true,force:true});
}
