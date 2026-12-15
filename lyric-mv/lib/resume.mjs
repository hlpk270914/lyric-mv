import path from 'node:path';
import fs from 'node:fs';
import ffmpeg from 'ffmpeg-static';
import {encode,encoder} from './encode.mjs';
import {folder,hash,json,save,need,sig,local,logEvent,exec} from './io.mjs';

export function splitRange(spec,seconds){
  const size=Math.round(seconds*spec.fps),result=[];
  need(Number.isFinite(seconds)&&seconds>0&&size>0&&Number.isSafeInteger(size),'分段长度至少一帧');
  for(let n=0;n<spec.frames;n+=size)result.push({first:spec.first+n,frames:Math.min(spec.frames-n,size)});
  return result;
}
export function joinParts(root,parts,dir,spec,output){
  const input=path.join(root,'list.ffconcat');
  const list=parts.map((p,i)=>{
    need(/^part-\d+\.mp4$/.test(p.file)&&hash(local(root,p.file))===p.sha256,'分块已改变 '+i);
    return 'file '+p.file+'\nduration '+(p.frames/spec.fps).toFixed(9);
  }).join('\n');
  fs.writeFileSync(input,'ffconcat version 1.0\n'+list+'\n');
  const start=spec.first/spec.fps,samples=Math.round(48000*spec.frames/spec.fps);
  exec(ffmpeg,['-hide_banner','-v','error','-xerror','-nostdin','-n','-f','concat','-safe','1','-i',input,
    '-ss',start.toFixed(9),'-i',local(dir,'audio.wav'),'-map','0:v:0','-map','1:a:0',
    '-c:v','copy','-video_track_timescale','48000','-af','asetpts=PTS-STARTPTS,apad=whole_len='+samples+',atrim=end_sample='+samples,
    '-ar','48000','-c:a','aac','-b:a','320k','-metadata','comment=mv_start='+start.toFixed(9),'-movflags','+faststart',output]);
}
export async function segmented(dir,data,spec,output,opt,check){
  const chunks=splitRange(spec,Number(opt.chunk??12));
  const max=opt['stop-after']!=null?Number(opt['stop-after']):Infinity;
  need(max===Infinity||Number.isSafeInteger(max)&&max>0,'stop-after 按成功分块数填写');
  const codec=opt.cpu?'libx264':encoder(spec.width+'x'+spec.height,spec.fps)[1];
  const key=sig({revision:data.revision,spec,chunks,codec}).slice(0,24);
  const root=folder(folder(folder(dir,'out'),'parts'),key);
  const status=path.join(root,'job.json');
  const job={revision:data.revision,key,spec,codec,total:chunks.length,parts:[],status:'running'};
  let reused=0,rendered=0;
  save(status,job);
  for(const [i,chunk] of chunks.entries()){
    const file='part-'+String(i+1).padStart(4,'0')+'.mp4',dest=path.join(root,file),note=dest+'.json';
    let meta;
    if(fs.existsSync(dest)&&fs.existsSync(note)){
      try{
        const m=json(local(root,file+'.json'));
        if(m.key===key&&m.file===file&&m.frames===chunk.frames&&m.first===chunk.first&&m.codec===codec&&
          hash(local(root,file))===m.sha256&&m.renderer)meta=m;
      }catch{/* A broken receipt cannot vouch for a completed chunk. */}
    }
    if(meta){
      reused++;
      console.log('复用已核验分块',i+1,'/',chunks.length);
    }else{
      if(fs.existsSync(dest))fs.unlinkSync(local(root,file));
      console.log('绘制分块',i+1,'/',chunks.length,'从帧',chunk.first);
      let run;
      try{
        run=await encode({dir,data,...spec,...chunk,output:dest,silent:true,codec,onProgress:n=>{
          console.log('已收帧',chunk.first-spec.first+n,'/',spec.frames);
        }});
      }catch(e){
        job.status='failed';job.error=e.message;save(status,job);
        throw Error(e.message+(codec==='h264_nvenc'?' 硬件编码不可用时用 --cpu 重试。':''));
      }
      check();
      meta={...chunk,key,file,sha256:hash(dest),renderer:run.renderer,codec:run.codec};
      save(note,meta);rendered++;
    }
    need(i===0||meta.renderer===job.parts[0].renderer,'分块的绘图设备发生了变化，检查 GPU 后重试');
    job.parts.push(meta);save(status,job);
    logEvent(dir,{status:'chunk',key,index:i+1,total:chunks.length,first:chunk.first,sha256:meta.sha256});
    if(rendered>=max&&i+1<chunks.length){
      job.status='paused';save(status,job);
      console.log('按分块预算暂停。用相同参数去掉 --stop-after 即可续渲。');
      return {paused:true,key,rendered,reused};
    }
  }
  joinParts(root,job.parts,dir,spec,output);
  job.status='muxed';save(status,job);
  return {key,rendered,reused,codec,renderer:job.parts[0].renderer,chunks:job.parts.map(({first,frames,sha256})=>({first,frames,sha256}))};
}
export function finishChunks(dir,run,retain){
  if(!run.key)return;
  const parent=local(dir,'out/parts','','dir'),root=local(parent,run.key,'','dir');
  if(retain){
    const v=json(local(root,'job.json'));save(path.join(root,'job.json'),{...v,status:'verified'});return;
  }
  if(/^[a-f0-9]{24}$/.test(run.key)&&path.dirname(root)===parent){
    const names=fs.readdirSync(root);
    for(const n of names)if(/^(?:job\.json|list\.ffconcat|part-\d+\.mp4(?:\.json)?)$/.test(n))fs.unlinkSync(local(root,n));
    if(!fs.readdirSync(root).length)fs.rmdirSync(root);
  }
}
