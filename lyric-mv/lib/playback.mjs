import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {need,hash,save,local,json} from './io.mjs';
import {launch} from './encode.mjs';

export function target(dir,data,kind){
  need(['render','sample'].includes(kind),'请选择 render / sample');
  const note=json(local(dir,'out/latest-'+kind+'.json'));
  need(note.kind===kind&&note.file===kind+'.mp4'&&note.revision===data.revision&&
    note.folder.startsWith(kind+'-')&&!note.errors.length,'当前版本尚未完成对应导出');
  const file=local(dir,'out/'+note.folder+'/'+note.file);
  need(hash(file)===note.sha256,'视频与登记版本不符');
  return {file,note};
}
export async function projectVideo(dir,data,kind){
  const {file,note}=target(dir,data,kind);
  const log=await playback(file);
  need(hash(file)===note.sha256&&log.ended&&log.width===note.width&&log.height===note.height&&
    Math.abs(log.duration-note.frames/note.fps)<.06&&log.total>0,'播放未完成，检查视频尺寸及浏览器');
  const evidence={file:note.file,revision:note.revision,sha256:note.sha256,at:new Date().toISOString(),...log};
  const p=path.join(path.dirname(file),'playback.json');
  save(p,evidence);
  console.log('本机原速播放记录',p,JSON.stringify(evidence));
  return evidence;
}
export async function playback(file){
  // Real time HTML media playback. A muted display is transport evidence only. No fabricated listening.
  need(fs.statSync(file).isFile(),'找不到放映文件');
  const app=await launch();
  try{
    const context=await app.newContext({offline:true,viewport:{width:1280,height:720}});
    const page=await context.newPage();
    await page.goto(pathToFileURL(file).href,{waitUntil:'domcontentloaded'});
    await page.waitForSelector('video',{state:'attached',timeout:20000});
    const log=await page.evaluate(async()=>{
      const v=document.querySelector('video');
      v.muted=true;v.pause();v.playbackRate=1;v.currentTime=0;
      // Seek and buffer before starting the timed playback. Count any later stalls separately.
      if(v.readyState<3||v.seeking)await new Promise((resolve,reject)=>{
        const until=setTimeout(()=>reject(Error('放映准备超时')),30000);
        function ready(){
          if(v.readyState>=3&&!v.seeking){clearTimeout(until);resolve()}
        }
        v.addEventListener('canplay',ready);v.addEventListener('seeked',ready);
        v.addEventListener('error',()=>{clearTimeout(until);reject(Error('媒体预读失败'))},{once:true});
        ready();
      });
      let updates=0,maxInterval=0,last,stalls=0,firstMedia=null,lastMedia=null,draws=0;
      const stamp=performance.now(),quality=v.getVideoPlaybackQuality();
      const measure=(t,e)=>{
        if(last!=null)maxInterval=Math.max(maxInterval,t-last);
        if(firstMedia===null)firstMedia=e.mediaTime;
        lastMedia=e.mediaTime;draws++;
        last=t;if(!v.ended)v.requestVideoFrameCallback(measure);
      };
      if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(measure);
      v.ontimeupdate=()=>updates++;v.onwaiting=()=>stalls++;
      await new Promise((resolve,reject)=>{
        let heartbeat;
        function beat(){clearTimeout(heartbeat);heartbeat=setTimeout(()=>reject(Error('放映停顿超过 30 秒')),30000)}
        beat();v.addEventListener('timeupdate',beat);
        v.onended=()=>{clearTimeout(heartbeat);resolve()};
        v.onerror=()=>reject(Error('媒体解码失败 '+v.error?.message));
        v.play().catch(reject);
      });
      const q=v.getVideoPlaybackQuality();
      return {ended:v.ended,duration:v.duration,width:v.videoWidth,height:v.videoHeight,rate:v.playbackRate,
        total:q.totalVideoFrames-quality.totalVideoFrames,dropped:q.droppedVideoFrames-quality.droppedVideoFrames,
        callbacks:draws,firstMedia,lastMedia,updates,stalls,worstIntervalMs:Math.round(maxInterval*10)/10,
        wallSec:(performance.now()-stamp)/1000,muted:v.muted};
    });
    return {...log,browser:app.version(),scope:'浏览器静音 1× 播放，仅记录放映传输。另需检查视频内容、原声与观看体验。'};
  }finally{await app.close()}
}
