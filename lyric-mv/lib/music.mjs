import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';
import {hash,need,local,sig,exec,save,json,home,python,assetFile,mediaFile} from './io.mjs';
const hz=48000;
const samples=sec=>Math.round(hz*sec);
const fixed=x=>Number(x.toFixed(7));
function value(n,def,lo,hi,kind){
  n=n??def;
  need(Number.isFinite(n)&&n>=lo&&n<=hi,kind+' 超出范围 '+lo+' – '+hi);
  return n;
}
function gain(db){return fixed(10**(value(db,0,-96,18,'增益 dB')/20))}
function fades(opts,len){
  const up=samples(value(opts.fadeIn,0,0,len/hz,'淡入')),down=samples(value(opts.fadeOut,0,0,len/hz,'淡出'));
  need(up+down<=len,'淡入淡出超出音轨长度');
  return (up?',afade=t=in:ss=0:ns='+up:'')+(down?',afade=t=out:ss='+(len-down)+':ns='+down:'');
}
// Clip fade timing to actual decoded samples, including the tail packet of compressed effects.
const lengths=new Map();
function audioLength(file,digest){
  if(!lengths.has(digest)){
    const report=execFileSync(ffmpeg,['-v','error','-xerror','-nostdin','-protocol_whitelist','file,pipe','-i',file,
      '-map','0:a:0','-af','aresample=48000,asetpts=N/SR/TB,asetnsamples=n=48000:p=0','-f','framecrc','-'],
      {encoding:'utf8',windowsHide:true,maxBuffer:16*1024*1024});
    const frames=report.split(/\r?\n/).filter(v=>/^0,/.test(v));
    const n=frames.reduce((sum,line)=>sum+Number(line.split(',')[3]),0);
    need(Number.isSafeInteger(n)&&n>0,'音效没有有效音频 '+path.basename(file));
    lengths.set(digest,n);
  }
  return lengths.get(digest);
}
export function mixPlan(dir,mix,duration,media){
  const tracks=mix.tracks??[],len=samples(duration);
  need(Array.isArray(tracks)&&tracks.length<=64,'mix.tracks 需要音轨数组，每批最多 64 轨');
  const filters=[],inputs=[],deps={},meta=[];
  const main=mix.music??{};
  const ducks=main.duck??[];
  need(Array.isArray(ducks),'duck 需要数组');
  let env='';
  for(const d of ducks){
    const start=value(d.at,null,0,duration,'压低音乐起点'),length=value(d.seconds,null,0,duration-start+1e-6,'压低音乐长度');
    const a=value(d.ramp,.08,.01,length/2,'渐变时间'),g=gain(d.db??-3);
    need(g<=1,'duck 只可降低音量');
    env+=",volume='1-"+fixed(1-g)+"*clip(min((t-"+fixed(start)+")/"+a+",("+fixed(start+length)+"-t)/"+a+"),0,1)':eval=frame";
  }
  const fmt='aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo';
  filters.push('[0:a:0]'+fmt+',asetpts=PTS-STARTPTS,volume='+gain(main.db)+env+fades(main,len)+'[music]');
  const routes=['[music]'];
  for(const [i,o] of tracks.entries()){
    need(/\.(?:wav|flac|mp3|m4a|ogg|aac|opus|mp4|webm|mov)$/i.test(o.file),'音效文件类型不支持');
    const file=assetFile(dir,o.file,media);
    const at=samples(value(o.at,0,0,duration,'音效落点')),start=samples(value(o.trim,0,0,86400,'音效裁入'));
    need(at<len,'音效落在片尾之后');
    deps[o.file]=hash(file);
    const remaining=audioLength(file,deps[o.file])-start;
    const n=Math.min(remaining,len-at,samples(value(o.seconds,(len-at)/hz,1/hz,86400,'音效长度')));
    need(n>0,'音效裁入超过素材实际长度 '+o.file);
    const pan=value(o.pan,0,-1,1,'左右声像');
    const balance=pan?',pan=stereo|c0='+fixed(Math.sqrt(1-Math.max(0,pan)))+'*c0|c1='+fixed(Math.sqrt(1+Math.min(0,pan)))+'*c1':'';
    inputs.push('-protocol_whitelist','file,pipe','-i',file);
    const name='[layer'+i+']';
    filters.push('['+(i+1)+':a:0]'+fmt+',atrim=start_sample='+start+':end_sample='+(start+n)+
      ',asetpts=PTS-STARTPTS,volume='+gain(o.db)+balance+fades(o,n)+',adelay='+at+'S:all=1'+name);
    meta.push({file:o.file,startSample:at,trimSample:start,samples:n,db:o.db??0,pan});
    routes.push(name);
  }
  filters.push(routes.join('')+'amix=inputs='+routes.length+':duration=first:normalize=0:dropout_transition=0,volume='+gain(mix.masterDb)+
    (mix.limiter===false?'':',alimiter=limit=0.94:attack=5:release=65:level=false:latency=1')+
    ',apad=whole_len='+len+',atrim=end_sample='+len+',asetpts=PTS-STARTPTS[out]');
  return {inputs,graph:filters.join(';'),deps,meta,samples:len};
}
// Receipts are issued only for a newly encoded mix that uses mounted sound.
// Never adopt an existing audio.wav on a cache hit, even if it sounds identical.
const mixReceipt='cloud.mix-cache.json';
function mixIdentity(dir,cache,mounted){
  const q=json(local(dir,'project.json')),info=fs.statSync(local(dir,'audio.wav'),{bigint:true});
  return {project:sig(fs.realpathSync(dir)),source:q.audio,mix:sig(q.mix),lock:hash(local(dir,'cloud.lock.json')),
    pcm:cache.pcm,music:cache.music,plan:cache.mix,mounted,
    file:[info.dev,info.ino,info.birthtimeNs,info.mtimeNs,info.size].map(String)};
}
export function clearCloudMix(dir,token){
  const receipt=path.join(dir,mixReceipt);
  if(!fs.lstatSync(receipt,{throwIfNoEntry:false}))return {cleared:0,residual:0};
  const assertDelivery=()=>{
    const p=path.join(dir,'.production.lock'),s=fs.lstatSync(p);
    need(s.isFile()&&s.nlink===1&&s.size<4096&&!path.relative(p,fs.realpathSync(p)),'任务锁异常');
    const active=json(p);
    need(token&&active.token===token&&active.pid===process.pid&&active.command==='deliver','仅限完成交付的当前制作任务');
  };
  let size=null;
  try{
    assertDelivery();
    const record=json(local(dir,mixReceipt)),cache=json(local(dir,'cache.json')),file=local(dir,'audio.wav');
    size=fs.statSync(file).size;
    need(Array.isArray(record.mounted)&&record.mounted.length&&
      sig(record)===sig(mixIdentity(dir,cache,record.mounted)),'本曲、锁或合成轨身份发生变化');
    need(hash(local(dir,record.source,'in'))===cache.source&&hash(local(dir,'music.wav'))===cache.music,
      '原始音频或基础轨不可验证');
    for(const [name,digest] of Object.entries(cache.sourceDeps)){
      if(!record.mounted.includes(name))need(hash(local(dir,'assets/'+name,'assets'))===digest,'本曲音效已改变');
    }
    need(hash(file)===cache.pcm,'合成轨已改变');
    assertDelivery();
    fs.unlinkSync(local(dir,'audio.wav'));
    try{fs.unlinkSync(local(dir,mixReceipt))}
    catch{return {cleared:size,residual:0,reason:'派生记录未移除'}};
    return {cleared:size,residual:0};
  }catch(e){return {cleared:0,residual:size,reason:e.message}}
}
export function soundtrack(dir,p){
  const at=f=>path.join(dir,f);
  const source=local(dir,p.audio,'in'),analysis=at('analysis.json'),audio=at('audio.wav');
  const base=at('music.wav'),key=at('cache.json');
  let cache={};
  if(fs.existsSync(key)){try{cache=json(local(dir,'cache.json'))}catch{cache={}}}
  const raw={source:hash(source),analyzer:hash(path.join(home,'tools/analyze.py'))};
  const trusted=(file,digest)=>fs.existsSync(file)&&hash(local(dir,path.basename(file)))===digest;
  const useMix=p.mix!=null,pcm=useMix?base:audio;
  if(raw.source!==cache.source||raw.analyzer!==cache.analyzer||!trusted(analysis,cache.features)||!trusted(pcm,cache.music)){
    const tmp=at('decoding-'+process.pid+'.wav');
    try{
      exec(ffmpeg,['-hide_banner','-loglevel','error','-xerror','-nostdin','-n','-protocol_whitelist','file,pipe','-i',source,
        '-map','0:a:0','-vn','-ac','2','-ar','48000','-c:a','pcm_s16le',tmp]);
      exec(python,['tools/analyze.py',tmp,analysis]);
      fs.renameSync(tmp,pcm);
      cache={...raw,music:hash(pcm),features:hash(analysis)};
    }finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp)}
  }
  const features=json(analysis);
  let result={...raw,music:cache.music,features:cache.features,pcm:cache.music};
  let mounted=[];
  if(useMix){
    const plan=mixPlan(dir,p.mix,features.duration,p);
    const mix=sig({graph:plan.graph,deps:plan.deps,music:cache.music});
    if(cache.mix!==mix||!trusted(audio,cache.pcm)){
      const tmp=at('mixing-'+process.pid+'.wav');
      try{
        exec(ffmpeg,['-hide_banner','-loglevel','error','-nostdin','-xerror','-n','-i',base,...plan.inputs,
          '-filter_complex',plan.graph,'-map','[out]','-ar',hz,'-ac','2','-c:a','pcm_s16le',tmp]);
        fs.renameSync(tmp,audio);
        mounted=Object.keys(plan.deps).filter(name=>mediaFile(p,name));
      }finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp)}
    }
    result={...result,mix,pcm:hash(audio),tracks:plan.meta,sourceDeps:plan.deps};
  }
  if(sig(cache)!==sig(result))save(key,result);
  if(mounted.length){
    if(fs.existsSync(at(mixReceipt)))local(dir,mixReceipt);
    save(at(mixReceipt),mixIdentity(dir,result,mounted));
  }
  return {cache:result,features};
}
