// Tiny original fixtures. No downloaded program is imported or executed.
// node tools/cloud-showcase.mjs stage NEW_DIR [1.0.1]
// node tools/cloud-showcase.mjs local|film A|B NEW_PROJECT NEW_DIR [1.0.0|1.0.1]
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import ffmpeg from 'ffmpeg-static';
import {need,home,save,hash,json,workspace,local,copyOnce,exec} from '../lib/io.mjs';
import {serve} from '../lib/server.mjs';
import {launch} from '../lib/encode.mjs';

const scene=path.join(home,'tools/cloud-showcase-scene.mjs');
const defs=[
  ['reed-dip','dip','动作','衔光点水','让视线、颈部与重心错开启动','金属鸟先抬喙，低头触水，稍停后携珠抬起','机械、纸雕','侧面中景',
    {duration:1.04,amplitude:1.16,weight:44,gaze:4,hold:.34,contactX:1125,contactY:817},
    {duration:[.78,1.35],amplitude:[1.04,1.24],weight:[30,64],gaze:[0,6],hold:[.12,.4],contactX:[1070,1180],contactY:[793,826]},
    '预备为下降时长的零点四五倍，按秒计，单次。静止至喙尖触点再回原位，颈根和目标以设计像素计',
    '使用 reach 和 hinge，喙尖落在水面，先以三秒为接触点','不适合正面转身或超出关节半径的接触',[1.63,2.5,3.08]],
  ['crane-take','camera','镜头','芦苇后慢移','把视线从近苇交给中景角色','开场稍停，近苇比山移动快，近处由锐变虚','分层、慢移','前景遮挡、中景',
    {duration:3.35,stop:1.35,travel:96,rise:19,focus:5},{duration:[1.5,4],stop:[.5,2],travel:[-140,180],rise:[-30,60],focus:[0,12]},
    '单次，停留和滑行按秒计。以镜头首帧为原点，零速入出，位移和焦散宽度按设计像素计',
    '用 rack 计算偏移，近景取全量，远景取五分之一','无景深层次的纯平镜头效果弱',[0,2.8,4.9]],
  ['ripple-film','film','美术','破水环纹','把近处接触点与反光联系起来','四圈细亮椭圆错开扩散，水珠沿抛物线回落','纸雕、水面','水边近景',
    {speed:131,strength:.89},{speed:[60,220],strength:[.2,1]},
    '以喙尖为原点，每秒设计像素，单次约三点二秒，从完整水面回到完整水面',
    '传入触水后的秒数和水面中心，用 ripples 绘制','斜俯视或强风浪需重画透视',[3.04,3.33,3.79]],
  ['pearl-match','join','转场','接力光珠','在更换空间时保住运动方向','光珠从水纹升起，在切口两侧维持位置和速度，最后停在灯室','匹配剪辑、硬切','主体跨镜运动',
    {x:1240,y:156,vx:144,vy:23},{x:[980,1320],y:[130,320],vx:[20,245],vy:[-58,110]},
    '单次，四点八秒由喙尖出发，六秒经切点，八点五秒静止。切点位置为屏幕像素，速度为像素每秒',
    '用 match 将前镜离开点和后镜灯室坐标传给同一条曲线','不适合反向剪辑或故意跳轴',[5.7,6,6.3]],
  ['glass-strike','sound','声音','双泛音玻璃钟','让触水与点灯有清晰听觉落点','短促的亮音后浮出较高泛音，余响衰减','清透、打击乐','动作接触、光源点亮',
    {hz:880,decay:.38,ratio:2.72},{hz:[440,1100],decay:[.14,.6],ratio:[2,3.8]},
    '从事件采样点开始，频率赫兹，衰减按秒计。单次两秒，由静音回到静音',
    '用 chime 在触水的首个采样点叠入，灯亮时移低五度','尖锐人声或高密度打击乐段需让出频段',[]],
  ['hinge-check','check','制作经验','局部低帧排查','分辨主动停顿和局部漏采样','上排喙尖连停后跳变，下排逐帧靠近目标，身体运动仍保留','故障对照、关节','局部动作复查',
    {start:2,end:3,plannedStart:.5,plannedEnd:1.25,minFrames:4},
    {start:[0,5],end:[1,6],plannedStart:[0,4],plannedEnd:[.5,5],minFrames:[2,12]},
    '单次，单位秒。以喙尖亮边为观察点，观察下降开始至接触，另看起势前的停顿',
    '逐帧对照局部质心，排除主动停顿后再判断阶跃。统一动作时钟后重渲相同区间',
    '跟踪点被遮挡或角色主动抽帧时不能直接判错',[2.17,2.22,2.28]],
  ['echo-bloom','bloom','特效','回声光潮','把事件光色投到环境并强化动势','触水与点灯后出现碎光、飞沫和流动光丝，水面被照亮','逆光、粒子','触点、点灯',
    {energy:1.1,spread:1,hue:40,wind:.23,count:148},
    {energy:[0,2],spread:[.4,2],hue:[0,360],wind:[-1,1],count:[12,400]},
    '以事件时刻和水面坐标为锚，按秒取样。单次，由静止到迸发后消散',
    'drawSpectacle 先画环境光，再绘主体和空中碎光','需要保留低反差剪影或极细字幕时减弱能量',[3.19,3.54,8.87]]
];
const variations={dip:{contactX:1180,hold:.19,amplitude:1.05,gaze:6},camera:{travel:-75,rise:-13,stop:.84,focus:8},
  join:{x:1195,y:227,vx:106,vy:81},sound:{hz:659.25,decay:.52},bloom:{energy:1.28,hue:174,wind:-.56,count:188}};
const upgraded={duration:1.25,weight:61};
function fixture(warm,v){
  const c=Object.fromEntries(defs.map(([,key,,,,,,,base])=>[key,{...base,
    ...key==='dip'&&v==='1.0.1'?upgraded:{},...warm?variations[key]:{}}]));
  c.join.dependencies={'ripple-film':c.film};return c;
}

function chime(t,{hz,decay,ratio},pitch=1){
  if(t<0||t>=2)return 0;
  const x=t*hz*pitch*2*Math.PI;
  return Math.min(1,t*500,(2-t)*30)*Math.exp(-t/decay)*(.67*Math.sin(x)+.23*Math.sin(x*ratio)+.1*Math.sin(x*1.007));
}
function wav(rate,length,fn){
  const n=Math.round(rate*length),b=Buffer.alloc(44+n*2);
  b.write('RIFF');b.writeUInt32LE(36+n*2,4);b.write('WAVEfmt ',8);
  b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);
  b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);
  b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
  for(let i=0;i<n;i++){
    const v=fn(i/rate);
    need(Number.isFinite(v)&&Math.abs(v)<1,'检查音频增益');
    b.writeInt16LE(Math.round(v*32767),44+i*2);
  }
  return b;
}
function score(warm,sound){
  const notes=warm?[48,55,62,64,67,64,60,55,45,52,60,64,67,71,69,64]:
    [45,52,59,60,64,67,64,62,41,48,55,60,59,55,53,48];
  return wav(48000,12,t=>{
    let y=0;
    for(let i=Math.max(0,Math.floor(t*2)-5);i<=Math.floor(t*2);i++){
      const s=t-i/2,m=notes[i%16],x=s*2*Math.PI*440*2**((m-69)/12);
      const pluck=(Math.sin(x)+.24*Math.sin(x*2.01)+.07*Math.sin(x*3.03))*Math.min(1,60*s)*Math.exp(-s*3.8);
      y+=.165*pluck;
      if(i%4===0)y+=.125*Math.sin(x*.5)*Math.sin(Math.PI*s/3)**2;
    }
    y+=.46*chime(t-3,sound)+.24*chime(t-6,sound,.5)+.42*chime(t-8.5,sound,2/3);
    return y*Math.min(1,12-t);
  });
}
async function stage(out,v){
  const project={harbour:'A',localProof:fixture(false,v)};
  const scratch=fs.mkdtempSync(path.join(out,'preview-'));
  fs.copyFileSync(scene,path.join(scratch,'scene.mjs'));
  const srv=await serve({dir:scratch,data:{}});
  let browser;
  try{
    browser=await launch();
    const page=await browser.newPage();
    await page.goto(srv.url+'/web/export.html');
    const entries=[];
    for(const [id,key,category,title,purpose,effect,style,shot,base,params,timing,example,avoid,times] of defs){
      if(v==='1.0.1'&&key!=='dip')continue;
      const file=id+'.json',preview=id+(key==='sound'?'.wav':'.png');
      const data={...base,...v==='1.0.1'?upgraded:{}};
      save(path.join(out,file),data);
      const bytes=key==='sound'?wav(16000,2,t=>.68*chime(t,data)):
        Buffer.from(await page.evaluate(async({project,times,key})=>{
          const {draw}=await import('/scene.mjs');
          const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
          const check=key==='check';
          canvas.width=864;canvas.height=check?324:162;
          for(let row=0;row<(check?2:1);row++)for(const [i,t] of times.entries()){
            g.save();g.translate(i*288,row*162);g.beginPath();g.rect(0,0,288,162);g.clip();
            g.scale(.15,.15);
            if(check){g.scale(2.2,2.2);g.translate(-480,-100)}
            draw(g,{project:{...project,defect:check&&!row},t});g.restore();
          }
          return canvas.toDataURL().split(',')[1];
        },{project,times,key}),'base64');
      fs.writeFileSync(path.join(out,preview),bytes);
      entries.push({id,version:v,title,category,purpose,effect,style,shot,
        source:'机械鹭短片原创参数与合成演示',license:'Lyric-MV-Original',reuse:true,distribute:true,original:true,status:'candidate',
        dependencies:key==='join'?['ripple-film@1.0.0']:[],params,example,avoid,timing,file,preview});
    }
    save(path.join(out,'manifest.json'),{entries});
    console.log('prepared',entries.map(e=>e.id+'@'+e.version));
  }finally{
    await browser?.close();await srv.close();
    fs.unlinkSync(local(scratch,'scene.mjs'));fs.rmdirSync(scratch);
  }
}

// Decode real H.264 frames from a fixed camera-space crop. A localised cluster of
// large changes diagnoses the deliberately stepped rig, independent of water FX.
function probe(file,offset,check){
  const fps=30,from=Math.round((check.start-offset)*fps),to=Math.round((check.end-offset)*fps);
  const w=168,h=240,size=w*h;
  const raw=execFileSync(ffmpeg,['-v','error','-i',file,'-vf','scale=640:360,crop=168:240:234:26,format=gray',
    '-f','rawvideo','-'],{windowsHide:true,maxBuffer:32<<20});
  const delta=[];
  for(let i=1;i<raw.length/size;i++){
    let n=0;
    for(let j=i*size;j<(i+1)*size;j++)n+=+(Math.abs(raw[j]-raw[j-size])>54);
    delta.push({frame:i+Math.round(offset*fps),pixels:n});
  }
  const motion=delta.slice(from,to),sum=motion.reduce((a,b)=>a+b.pixels,0);
  const top=[...motion].sort((a,b)=>b.pixels-a.pixels).slice(0,4);
  const still=delta.filter(d=>d.frame/fps>check.plannedStart&&d.frame/fps<=check.plannedEnd);
  const planned=still.length>=check.minFrames?Math.max(...still.map(d=>d.pixels)):null;
  return {fps,roi:[234,26,w,h],scaled:[640,360],threshold:54,
    plannedHold:[check.plannedStart,check.plannedEnd],plannedPeakPixels:planned,
    top4Share:top.reduce((a,b)=>a+b.pixels,0)/sum,top,motion};
}

async function film(which,id,target,version,remote){
  const warm=which==='B',dir=workspace(id),out=path.resolve(target);
  need(!fs.existsSync(dir),'不会覆盖已有项目');fs.mkdirSync(out);
  const at=f=>path.join(dir,f),to=f=>path.join(out,f);
  const run=(cmd,...args)=>exec(process.execPath,['mv.mjs',cmd,id,...args]);
  // Use disposable placeholders until the selected recipes have been locked.
  const raw=to('score.wav'),c=fixture(warm,version);
  fs.writeFileSync(raw,score(warm,c.sound),{flag:'wx'});
  run('new','--audio',raw,'--fps',30,'--title',warm?'芦洲曙色':'灯港衔珠');
  fs.unlinkSync(raw);
  const items=defs.filter(([,k])=>!['film','check'].includes(k)).map(([key,as])=>({
    op:'library',key:'cloud:'+key+'@'+(as==='dip'?version:'1.0.0'),as,params:warm?variations[as]:{}}));
  if(remote){
    save(to('selection.json'),{items});run('assets','--recipe',to('selection.json'));
    const {resolveCloud}=await import('../lib/cloud.mjs');
    const sound=resolveCloud(dir).recipes.sound;
    fs.writeFileSync(at('in/source.wav'),score(warm,sound));
  }
  const p=json(at('project.json'));
  Object.assign(p,{style:'custom',harbour:which,brief:warm?'由玫瑰色静水引出冷青色曙光，压短触水停留。':'以青蓝夜港留出金色光的轨迹。机械鹭衔起水中灯火，将其送还灯塔。',
    shots:[
      {id:'S01',at:0,hit:3.2,view:'reed',needs:items.map(i=>i.as),rig:'hinge',enter:'cut',draft:false,
        intent:'水边侧面。凝视、蓄势、触水，携光复位后让光珠脱离。'},
      {id:'S02',at:6,hit:8.8,view:'light',needs:['join','camera','bloom','sound'],enter:'cut',draft:false,
        intent:'跟随同一光点切至对岸，掠过飞鸟后点灯，灯光扫回水面。'}]});
  if(!remote)p.localProof=c;
  copyOnce(scene,at('scene.mjs'));
  save(at('direction.json'),{intent:p.brief,cast:'机械鹭。侧面双铰链，喙尖与接触点重合，两脚固定。',
    sound:'原创拨弦与玻璃钟，三秒触水、六秒切口、八点五秒点灯。',technique:'Canvas 关节、分层焦点、匹配曲线与水面粒子。'});
  const write=opts=>save(at('project.json'),{...p,...opts});
  write({});run('board');
  function take(name,opts,full=false){
    write(opts);
    const kind=full?'render':'sample';
    run(kind,'--height',720,...full?['--chunk','6']:['--start',1.5,'--seconds',3]);
    const rec=json(at('out/latest-'+kind+'.json')),root=at('out/'+rec.folder);
    const movie=to(name+'.mp4');
    copyOnce(path.join(root,rec.file),movie,rec.sha256);
    copyOnce(path.join(root,'qa.json'),to(name+'.qa.json'),rec.qaHash);
    if(full){
      run('play','--kind','render');
      copyOnce(path.join(root,'playback.json'),to(name+'.playback.json'));
      if(remote)copyOnce(at('cloud.lock.json'),to('cloud.lock.json'));
    }
    return movie;
  }
  if(!warm&&!remote){
    const bad=take('before',{defect:true});
    const before=probe(bad,1.5,c.check);
    save(to('before-motion.json'),before);
    need(before.top4Share>.6,'未在缺陷片中识别出局部阶跃，需重看片段');
    run('issue','--shot','S01','--at',2.5,'--unit','颈部铰链','--problem','缺陷测试在两秒至三秒把颈部降至每秒四次更新，喙部出现非预期阶跃。','--evidence','out/'+json(at('out/latest-sample.json')).folder+'/sample.mp4');
    take('no-fx',{noFX:true});write({});run('board');
    const good=take('after',{});
    const after=probe(good,1.5,c.check);
    save(to('after-motion.json'),after);
    need(after.top4Share<before.top4Share*.65,'修复前后阶跃集中程度差异不足');
  }
  const mp4=take(which,{},true);
  if(!warm){
    const check=probe(mp4,0,c.check);
    save(to('motion.json'),check);
    need(check.plannedPeakPixels!==null&&check.plannedPeakPixels<200,'请检查主动停顿区间');
  }
  console.log(JSON.stringify({id,which,version,remote,file:mp4,sha256:hash(mp4)}));
}

const [mode,which,id,target,version='1.0.0']=process.argv.slice(2);
if(mode==='stage'){
  need(['1.0.0','1.0.1'].includes(id??'1.0.0'),'演示仅包含两个版本');
  fs.mkdirSync(which);await stage(path.resolve(which),id??'1.0.0');
}else if(['local','film'].includes(mode)){
  need(['A','B'].includes(which)&&['1.0.0','1.0.1'].includes(version),'需要 A/B 和有效版本');
  await film(which,id,target,version,mode==='film');
}else throw Error('用 stage 生成入库候选，local 本地试拍，film 按远端版本制作。');
