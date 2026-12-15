// Separate HTML player as a cross-check of the raw MP4 player. No seeking or playback rate changes.
import {chromium} from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {pathToFileURL} from 'node:url';
import {workspace,local,hash,json,need} from '../lib/io.mjs';
const [id,channel='msedge',...choices]=process.argv.slice(2);
const dir=workspace(id);
const root=fs.realpathSync(os.tmpdir()),folder=fs.mkdtempSync(path.join(root,'mv-projection-'));
const browser=await chromium.launch({channel,headless:true,args:['--enable-gpu','--disable-renderer-backgrounding','--disable-background-timer-throttling']});
try{
  const context=await browser.newContext({offline:true,viewport:{width:1600,height:900}});
  for(const kind of (choices.length?choices:['render','sample'])){
    need(['sample','render'].includes(kind),'请选择 sample 或 render');
    const note=json(local(dir,'out/latest-'+kind+'.json')),file=local(dir,'out/'+note.folder+'/'+note.file);
    need(!note.errors.length&&hash(file)===note.sha256,'文件有变化');
    const target=path.join(folder,kind+'.html');
    fs.writeFileSync(target,'<!doctype html><meta charset="utf-8"><style>body{margin:0}video{width:100vw;height:100vh}</style><video playsinline muted preload="auto" src="'+pathToFileURL(file).href+'"></video>');
    const page=await context.newPage();
    await page.goto(pathToFileURL(target).href);
    await page.waitForFunction(()=>document.querySelector('video')?.readyState>=3);
    const metrics=await page.evaluate(async()=>{
      const v=document.querySelector('video');
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      let playing=0,stalls=0,callbacks=0,prev=0,dropAt=[],gaps=[];
      v.onplaying=()=>playing++;v.onwaiting=()=>stalls++;
      const frame=(now,meta)=>{
        const q=v.getVideoPlaybackQuality();
        if(!dropAt.length?q.droppedVideoFrames:q.droppedVideoFrames>dropAt.at(-1)[1])dropAt.push([meta.mediaTime,q.droppedVideoFrames]);
        if(meta.mediaTime-prev>.051)gaps.push([prev,meta.mediaTime]);
        prev=meta.mediaTime;callbacks++;if(!v.ended)v.requestVideoFrameCallback(frame);
      };
      const preload=v.getVideoPlaybackQuality().totalVideoFrames;
      v.requestVideoFrameCallback(frame);
      const start=performance.now();
      await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error('播放没有完成')),1000*(v.duration+30));
        v.onended=()=>{clearTimeout(timer);resolve()};v.onerror=()=>reject(Error('解码错误'));v.play().catch(reject);
      });
      const q=v.getVideoPlaybackQuality();
      return {width:v.videoWidth,height:v.videoHeight,duration:v.duration,rate:v.playbackRate,muted:v.muted,
        ended:v.ended,seconds:(performance.now()-start)/1000,playing,stalls,preload,total:q.totalVideoFrames,
        dropped:q.droppedVideoFrames,corrupted:q.corruptedVideoFrames,callbacks,dropAt:dropAt.slice(0,20),gaps:gaps.slice(0,20)};
    });
    console.log(JSON.stringify({channel,version:browser.version(),kind,sha256:note.sha256,...metrics}));
    need(metrics.ended&&metrics.rate===1&&metrics.width===note.width&&metrics.height===note.height,'放映记录不完整');
    await page.close();
  }
}finally{
  await browser.close();
  if(path.dirname(fs.realpathSync(folder))===root&&path.basename(folder).startsWith('mv-projection-'))fs.rmSync(folder,{recursive:true});
}
