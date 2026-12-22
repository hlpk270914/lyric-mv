// Synthetic integration fixture. No GitHub access, publishing or existing project required.
import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import ffmpeg from 'ffmpeg-static';
import sharp from 'sharp';
import {workspace,folder,local,exec,save,json,hash,list,locked} from '../lib/io.mjs';
import {prepareStage,format} from '../lib/cloud-store.mjs';
import {hydrate,clean} from '../lib/cloud.mjs';
import {ingest} from '../lib/assets.mjs';
import {build,newProject} from '../lib/project.mjs';
import {checkpoint,restore,projectSources} from '../lib/history.mjs';
import {planData} from '../lib/plan.mjs';
import {exportSource,manifest} from '../lib/delivery.mjs';
import {movie} from '../lib/jobs.mjs';
import {clearCloudMix} from '../lib/music.mjs';

const prefix='fixture-'+randomUUID(),dir=workspace(prefix),again=workspace(prefix+'-restored');
const root=path.dirname(dir),temp=fs.mkdtempSync(path.join(root,'.cloud-check-'));
assert.ok(!fs.existsSync(dir)&&!fs.existsSync(again));
const stage=folder(temp,'stage'),target=name=>path.join(stage,name);
const commit='a'.repeat(40),requests=[];
const item=(id,file,extra={})=>({id,file,version:'1.0.0',title:'单项集成夹具',category:'美术',
  purpose:'离线回归测试',effect:'对照画面和音效',style:'测试',shot:'测试',source:'合成测试夹具',
  example:'检查静帧',avoid:'仅用于测试',timing:'以歌曲秒为时钟，不循环，首尾为静帧',
  license:'CC0-1.0',reuse:true,distribute:true,original:true,status:'candidate',
  dependencies:[],params:{},preview:'tiny.png',...extra});
try{
  for(const [name,width] of [['card',128],['tiny',24]]){
    await sharp({create:{width,height:width/2,channels:3,background:'#256c97'}}).png().toFile(target(name+'.png'));
  }
  exec(ffmpeg,['-v','error','-f','lavfi','-i','sine=frequency=400:duration=0.2','-ar','48000',target('chime.wav')]);
  const audio=path.join(temp,'score.wav');
  exec(ffmpeg,['-v','error','-f','lavfi','-i','anoisesrc=d=3.5:c=pink:a=0.15:s=11',audio]);
  save(target('pulse.json'),{speed:0.8});
  save(target('peak.json'),{height:56});
  save(target('unused.json'),{step:0.8});
  save(target('manifest.json'),{entries:[
    item('card','card.png'),item('chime','chime.wav',{category:'声音'}),
    item('pulse','pulse.json',{category:'动作',params:{speed:[0,2]},dependencies:['peak@1.0.0']}),
    item('peak','peak.json',{category:'动作',params:{height:[0,72]}}),
    item('unused','unused.json',{category:'动作',params:{step:[0,1]}})
  ]});
  const {entries,files}=prepareStage(stage);
  files.set('index.json',Buffer.from(JSON.stringify({format,entries})));
  const remote={head:async()=>commit,read:async(ref,p)=>{
    assert.equal(ref,commit);assert.ok(files.has(p),p);requests.push(p);return [files.get(p)];
  }};
  newProject(prefix,{audio,fps:24});
  const file=local(dir,'project.json'),project=json(file);
  project.mix={tracks:[{file:'@tone',at:2.5}]};
  project.brief='检测有意停顿与动作参数是否跨工程一致。';
  project.shots=[{id:'opening',at:0,hit:1,view:'still',style:'plate',image:'@panel',draft:false,
    intent:'等音效入场',holds:[{from:0,until:2.5,reason:'钟响前保持构图'}]},
    {id:'cue',at:2.5,hit:2.8,view:'pulse',style:'custom',draft:false,intent:'听到钟声后抬起',
      fxPlan:{layers:[{kind:'ink',asset:'move',x:900,y:660,at:2.8}]}}];
  save(file,project);
  fs.writeFileSync(path.join(dir,'scene.mjs'),[
    'export function draw(g,{dt,project}){',
    ' const p=project.cloud.move;',
    ' g.fillStyle="#163f44";g.fillRect(0,0,1920,1080);',
    ' g.fillStyle="#ffd280";g.fillRect(720,600-dt*p.speed*p.dependencies.peak.height,400,300);',
    '}'
  ].join('\n'));
  const recipe=path.join(temp,'recipe.json');
  save(recipe,{items:[
    {op:'library',key:'cloud:card@1.0.0',as:'panel'},
    {op:'library',key:'cloud:chime@1.0.0',as:'tone'},
    {op:'library',key:'cloud:pulse@1.0.0',as:'move',params:{speed:1.25}}
  ]});
  await locked(dir,'assets',()=>ingest(dir,recipe,remote));
  await locked(dir,'hydrate',()=>hydrate(dir,{},remote));
  const data=build(dir),sources=projectSources(dir);
  assert.equal(data.project.cloud.move.speed,1.25);
  assert.equal(data.cloud.move.dependencies.peak.height,56);
  assert.deepEqual(planData(data).cloud.find(e=>e.id==='move').shots,['cue']);
  assert.equal(data.assets[0],'panel.png');
  assert.equal(data.project.mix.tracks[0].file,'tone.wav');
  assert.deepEqual(fs.readdirSync(path.join(dir,'assets')),[]);
  assert.ok(sources.every(s=>['project.json','scene.mjs','cloud.lock.json',project.audio].includes(s.name)));
  assert.ok(!json(local(dir,'storyboard.json')).project.cloud);
  assert.deepEqual(requests.filter(p=>p!=='index.json').sort(),entries.slice(0,4).map(e=>e.file.path).sort());
  const snap=checkpoint(dir,'locked');
  const objects=list(dir,'history/objects');
  assert.equal(objects.length,sources.length);
  const hashes=new Set(entries.map(e=>e.file.sha256));
  for(const name of objects)assert.ok(!hashes.has(hash(local(dir,name))));
  restore(dir,snap.id,prefix+'-restored');
  await locked(again,'hydrate',()=>hydrate(again,{},remote));
  assert.equal(build(again).revision,data.revision);
  const light=folder(temp,'light'),offline=folder(temp,'embedded');
  exportSource(dir,data,light);
  exportSource(dir,data,offline,{offline:true});
  const lightCount=manifest(light).verified,embeddedCount=manifest(offline).verified;
  assert.equal(embeddedCount-lightCount,4);
  assert.equal(build(offline).revision,data.revision);
  const options={height:360,chunk:2,cpu:true};
  const paused=await locked(dir,'render',()=>movie(dir,data,{...options,'stop-after':1},'render'));
  assert.ok(paused.paused);
  assert.equal((await hydrate(dir,{},remote)).downloadedNow,0);
  const out=await locked(dir,'render',()=>movie(dir,build(dir),options,'render'));
  assert.equal(out.reused,1);
  const qa=json(local(dir,'out/'+out.folder+'/qa.json'));
  assert.equal(qa.frames,84);
  assert.deepEqual(qa.errors,[]);
  assert.ok(qa.motion.intendedHolds.some(h=>h.scope==='region'&&h.declared.shot==='opening'));
  // Exercise cleanup with an isolated verified fixture only. Never create
  // a release, an approval receipt or a statement about creative acceptance.
  const lockToken=p=>json(path.join(p,'.production.lock')).token;
  const oldMix=hash(local(dir,'audio.wav')),sourceHash=hash(local(dir,project.audio));
  const restoredFile=local(again,'project.json'),changed=json(restoredFile);
  changed.shots[1].fxPlan.layers[0].asset='missing';
  save(restoredFile,changed);
  assert.throws(()=>build(again),/缺少特效配方/);
  save(restoredFile,project);
  await locked(dir,'render',()=>{
    assert.equal(clearCloudMix(dir,lockToken(dir)).cleared,0);
    assert.equal(hash(local(dir,'audio.wav')),oldMix);
  });
  fs.appendFileSync(local(again,'audio.wav'),'modified fixture');
  await locked(again,'deliver',()=>{
    const saved=hash(local(again,'audio.wav')),kept=clearCloudMix(again,lockToken(again));
    assert.ok(kept.reason&&kept.cleared===0);
    assert.equal(hash(local(again,'audio.wav')),saved);
  });
  const report=await locked(dir,'deliver',()=>clean(dir,clearCloudMix));
  const {derived}=report;
  assert.ok(derived.cleared>0);
  // An explicitly embedded project has no task cache. Only the generated
  // audio mix may be recovered, never the requested self-contained objects.
  const embedded=list(offline,'cloud.offline').map(n=>hash(local(offline,n)));
  const noCache=await locked(offline,'deliver',()=>clean(offline,clearCloudMix));
  assert.equal(noCache.derived.cleared,derived.cleared);
  assert.deepEqual(list(offline,'cloud.offline').map(n=>hash(local(offline,n))),embedded);
  assert.equal(build(offline).revision,data.revision);
  assert.equal(fs.existsSync(path.join(dir,'audio.wav')),false);
  assert.equal(hash(local(dir,project.audio)),sourceHash);
  assert.equal(report.cleared,entries.slice(0,4).reduce((n,e)=>n+e.file.bytes,0));
  assert.ok(!fs.readdirSync(dir).some(f=>f.startsWith('cloud-cache-')));
  await assert.rejects(hydrate(dir,{offlineOnly:true},remote),/card@1.0.0/);
  assert.equal(hash(local(dir,'out/'+out.folder+'/'+out.file)),out.sha256);
  await hydrate(dir,{},remote);
  assert.equal(build(dir).revision,data.revision);
  assert.equal(hash(local(dir,'audio.wav')),oldMix);
  for(const p of [dir,again])await locked(p,'cloud-clean',()=>clean(p));
  console.log('CLOUD_INTEGRATION_PASS',JSON.stringify({rendered:qa.frames,lightCount,embeddedCount,report,derived,
    checkpoint:snap.id,restored:true,holds:qa.motion.intendedHolds,lagMs:qa.audio.lagMs}));
}finally{
  for(const item of [temp,dir,again]){
    if(!fs.existsSync(item)||fs.lstatSync(item).isSymbolicLink()||fs.realpathSync(item)!==item||path.dirname(item)!==root)continue;
    if(path.basename(item).startsWith(item===temp?'.cloud-check-':prefix))fs.rmSync(item,{recursive:true});
  }
}
