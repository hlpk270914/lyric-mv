import fs from 'node:fs';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';
import {build,exec,python,hash,json,save} from './project.mjs';
import {board} from './board.mjs';
import {encode} from './encode.mjs';
import {segmented,finishChunks} from './resume.mjs';
import {gallery} from './gallery.mjs';
import {spaceBudget} from './cloud.mjs';

function outDir(dir,label) {
  return fs.mkdtempSync(path.join(dir,'out',label+'-'+new Date().toISOString().replace(/\D/g,'').slice(0,14)+'-'));
}
function checkRevision(dir,data) {
  if(build(dir).revision!==data.revision)throw Error('制作中输入或脚本已改变，这一版不会登记为验收依据。');
}
export async function makeBoard(dir,data){
  const out=outDir(dir,'board');
  const result=await board(dir,data,out);
  checkRevision(dir,data);
  gallery(dir,data,result);
  save(path.join(dir,'out','latest-board.json'),result);
  console.log('分镜与人物复核',path.join(out,'index.html'));
  return result;
}
export function range(data,opt,sample) {
  const fps=data.project.fps, total=Math.ceil(data.duration*fps-1e-7);
  const size=Number(opt.height??(sample?720:1080));
  if(![360,540,720,1080,1440,2160].includes(size))throw Error('请选择 360/540/720/1080/1440/2160 高度');
  if(!sample&&(opt.start!=null||opt.seconds!=null))throw Error('分段用 sample，render 始终渲染全曲。');
  const len=sample?Number(opt.seconds??16):data.duration;
  if(!Number.isFinite(len)||len<=0)throw Error('无效的时长');
  let start=Number(opt.start??0);
  if(sample&&opt.start==null&&len<data.duration) {
    // Candidate excerpt centred on the most energetic sustained section, not a claim of chorus detection.
    const {rms,fps:hz}=data.features, span=Math.max(1,Math.floor(hz*len));
    let sum=0,top=-1;
    for(let i=0;i<rms.length;i++){
      sum+=rms[i]-(rms[i-span]??0);
      if(i>=span-1&&sum>top){top=sum;start=(i-span+1)/hz}
    }
  }
  const first=Math.round(start*fps);
  if(!Number.isFinite(start)||start<0||start>=data.duration||first>=total)throw Error('样片起点超出音频');
  const frames=sample?Math.min(total-first,Math.max(1,Math.round(len*fps))):total;
  return {fps,width:size*16/9,height:size,first,frames};
}
// A hold declaration can explain a measured quiet interval. Never remove
// its warning, approve a review or silence independent jumps/cadence alerts.
export function annotateHolds(qa,shots){
  const intervals=shots.flatMap(s=>(s.holds??[]).map(h=>({
    shot:s.id,from:s.at+h.from,until:s.at+h.until,reason:h.reason
  })));
  if(!intervals.length||!qa.motion)return;
  const matched=[];
  function match(first,count,scope,test,shot){
    if(!Number.isInteger(first)||!Number.isInteger(count)||count<2)return;
    const from=qa.startSec+first/qa.fps,until=from+count/qa.fps;
    const hold=intervals.find(h=>(!shot||h.shot===shot)&&from+1e-7>=h.from&&until<=h.until+1/qa.fps);
    if(!hold)return;
    const index=qa.warnings.findIndex(test);
    if(index<0)return;
    const raw=qa.warnings[index];
    matched.push({scope,from,until,frames:count,declared:hold,originalWarning:raw});
    qa.warnings[index]=raw+' · '+hold.shot+' 符合声明的停顿时窗，仍需复看。'+hold.reason;
  }
  for(const a of qa.motion.alerts??[]){
    if(a.code!=='hold')continue;
    const row=qa.motion.shots.find(r=>r.id===a.shot);
    if(row?.quietAt===a.frame)match(a.frame,row.longestQuietFrames,'region',
      w=>w.startsWith(a.shot+' @ ')&&w.endsWith(a.reason),a.shot);
  }
  const run=qa.longestRuns?.still;
  if(run)match(run.startFrame,run.frames,'frame',w=>w.includes('存在至少两秒近似静帧'));
  qa.motion.intendedHolds=matched;
}
export async function movie(dir,data,opt,kind){
  const spec=range(data,opt,kind==='sample');
  // Estimate compressed chunks, mux and audio scratch; no full-frame sequence.
  const renderBytes=Math.ceil(3*spec.width*spec.height*spec.frames/8+spec.frames/spec.fps*384000);
  console.log('导出空间估计（字节）',spaceBudget(dir,{renderBytes}));
  const out=outDir(dir,kind), output=path.join(out,kind+'.mp4');
  console.log(kind,output,spec);
  const segmentedJob=!!opt.chunk||!!opt['stop-after']||kind==='render'||spec.frames>spec.fps*16;
  const run=segmentedJob?await segmented(dir,data,spec,output,opt,()=>checkRevision(dir,data)):
    await encode({dir,data,output,...spec,codec:opt.cpu?'libx264':undefined});
  if(run.paused){
    if(fs.readdirSync(out).length===0)fs.rmdirSync(out);
    return run;
  }
  const rp=path.join(out,'qa.json');
  exec(python,['tools/inspect_mv.py',ffmpeg,path.join(dir,'audio.wav'),output,spec.fps,spec.frames,spec.first/spec.fps,rp,'--story',path.join(dir,'storyboard.json'),'--size',spec.width,spec.height]);
  const qa=json(rp);
  annotateHolds(qa,data.shots);
  if(qa.motion?.intendedHolds)save(rp,qa);
  checkRevision(dir,data);
  const meta={revision:data.revision,kind,folder:path.basename(out),file:path.basename(output),sha256:hash(output),
    qaHash:hash(rp),...spec,...run,errors:qa.errors,warnings:qa.warnings};
  save(path.join(out,'record.json'),meta);
  // A failed same-version rerender must never point review back to an older successful take.
  save(path.join(dir,'out','latest-'+kind+'.json'),meta);
  if(!qa.errors.length)finishChunks(dir,run,opt['keep-parts']);
  console.log(JSON.stringify({frames:qa.frames,renderer:run.renderer,codec:run.codec,lagMs:qa.audio?.lagMs,errors:qa.errors,warnings:qa.warnings}));
  if(qa.errors.length)throw Error('视频已保留，质检有问题，请查看 '+rp);
  return meta;
}
