import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import sharp from 'sharp';
import ffmpeg from 'ffmpeg-static';
import {home,save,json,hash,exec,local,workspace,folder,locked} from '../lib/io.mjs';
import {checkpoint,restore,projectSources} from '../lib/history.mjs';
import {build,newProject} from '../lib/project.mjs';
import {ingest,shelve,openAssets} from '../lib/assets.mjs';
import {makeBoard,movie} from '../lib/jobs.mjs';
import {projectVideo} from '../lib/playback.mjs';
import {snapshot,rubric,validateReview} from '../lib/review.mjs';
import {issue,resolveIssue} from '../lib/issues.mjs';
import {serve} from '../lib/server.mjs';
import {launch} from '../lib/encode.mjs';
import {mixPlan} from '../lib/music.mjs';

// An embedded, animated triangle in GLB 2.0, independent of commercial art and software.
function makeGlb(){
  const positions=new Float32Array([-1,-1,0,1,-1,0,0,1,0, 0,.5,1, 0,0,0, 0,.3,0, 0,0,0]);
  const bin=Buffer.from(positions.buffer);
  const gltf={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],
    buffers:[{byteLength:bin.length}],bufferViews:[{buffer:0,byteLength:36},{buffer:0,byteOffset:36,byteLength:12},{buffer:0,byteOffset:48,byteLength:36}],
    accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[-1,-1,0],max:[1,1,0]},
      {bufferView:1,componentType:5126,count:3,type:'SCALAR',min:[0],max:[1]},
      {bufferView:2,componentType:5126,count:3,type:'VEC3'}],
    animations:[{name:'Rise',channels:[{sampler:0,target:{node:0,path:'translation'}}],samplers:[{input:1,output:2}]}]};
  const s=JSON.stringify(gltf),header=Buffer.from(s.padEnd(Math.ceil(s.length/4)*4,' '));
  const le=x=>{const b=Buffer.alloc(4);b.writeUInt32LE(x);return b};
  return Buffer.concat([Buffer.from('glTF'),le(2),le(28+header.length+bin.length),le(header.length),Buffer.from('JSON'),header,le(bin.length),Buffer.from('BIN\0'),bin]);
}
const uid=randomUUID().slice(0,10),id='verify-'+uid,other=id+'-restored';
const a=workspace(id),b=workspace(other),root=path.dirname(a),temp=fs.mkdtempSync(path.join(root,'.test-'));
const file=n=>path.join(temp,n),art=path.join(home,'examples','moon','source','assets','iris-e7a8e662e9c80a93.png');
const initialHash=hash(art);
let libraryKey,libraryFile;
const evidence={};
const cleanup=(root,d,prefix)=>{
  if(fs.existsSync(d)&&!fs.lstatSync(d).isSymbolicLink()&&path.dirname(fs.realpathSync(d))===root&&path.basename(d).startsWith(prefix))fs.rmSync(d,{recursive:true});
};
try{
  const wav=file('music.wav'),sfx=file('sfx.wav'),v=file('test.mp4');
  exec(ffmpeg,['-v','error','-i',path.join(home,'examples/press.wav'),'-t','2.333','-ar','48000',wav]);
  exec(ffmpeg,['-v','error','-f','lavfi','-i','sine=frequency=370:duration=0.3',sfx]);
  exec(ffmpeg,['-v','error','-f','lavfi','-i','testsrc2=size=320x180:rate=12:duration=1','-c:v','libx264',v]);
  fs.writeFileSync(file('tri.glb'),makeGlb());
  await sharp({create:{width:128,height:64,channels:3,background:'#00ff00'}})
    .composite([{input:{create:{width:64,height:32,channels:3,background:'#ffc860'}},left:32,top:16}]).png().toFile(file('card.png'));
  const rule={method:'synthetic fixture',source:'production.mjs',rights:'internal test only',reusable:true};
  const tag='test'+uid;
  const list=[['image1','card.png'],['sfx','sfx.wav'],['video','test.mp4'],['tri','tri.glb'],[tag,'card.png']].map(([id,source])=>({op:'import',id,source,origin:rule}));
  const recipe=file('recipe.json');
  save(recipe,{items:[...list,
    {op:'image',id:'isolated',from:'image1',key:{rgb:[0,255,0],threshold:0,softness:12,despill:true}},
    {op:'split',from:'isolated',parts:[{id:'left',crop:[0,0,64,64]},{id:'right',crop:[64,0,64,64]}]},
    {op:'image',id:'shaded',from:'image1',mask:'isolated',maskChannel:'alpha',resize:[128,128],grade:{saturation:.5}},
    {op:'image',id:'normal',from:'image1',normal:.7},
    {op:'atlas',id:'sheet',from:['left','right'],columns:2},
    {op:'clip',from:'video',id:'cels',fps:12,seconds:1,width:320}
  ]});
  newProject(id,{audio:wav,fps:30,title:'独立测试夹具'});
  await assert.rejects(locked(a,'lock',()=>locked(a,'duplicate',()=>{})),/尚在执行/);
  const items=await ingest(a,recipe);
  assert.deepEqual(await ingest(a,recipe),items);
  const book=openAssets(a),source=key=>local(a,'assets/'+book.single('@'+key));
  assert.equal(book.entry('@cels').files.length,12);
  assert.equal(book.entry('@sheet').grid.count,2);
  const pix=await sharp(source('isolated')).raw().toBuffer();
  assert.equal(pix[3],0);assert.equal(pix[(32*128+64)*4+3],255);
  assert.equal((await sharp(source('shaded')).metadata()).height,128);
  assert.equal((await sharp(source('normal')).raw().toBuffer())[2],255);
  assert.throws(()=>book.single('@cels'));
  const count=Object.keys(book.book.entries).length;
  save(recipe,{items:[{op:'image',id:'shaded',from:'image1',resize:[64,128]}]});
  await ingest(a,recipe);
  const updated=openAssets(a);
  assert.equal(Object.keys(updated.book.entries).length,count+1);
  assert.equal(updated.single(items.find(x=>x.key.startsWith('@shaded~')).key),book.single('@shaded'));
  libraryKey=shelve(a,tag);
  libraryFile=book.entry(tag).files[0].sha256;
  evidence.assets={items:items.length,cels:12,versions:count+1,atlas:2};
  const p=local(a,'project.json'),data=json(p);
  data.brief='技术测试。';
  data.mix={music:{db:-3,fadeIn:.05,fadeOut:.15,duck:[{at:.56,seconds:.32,db:-4}]},tracks:[{file:'@sfx',at:.61,pan:-.2,db:-4,seconds:.3,fadeOut:.05}]};
  data.shots=[
    {id:'Color',at:0,hit:.4,view:'tile',style:'stage',draft:false,intent:'图集与视频',
      layers:[{id:'clip',sequence:'@cels'},{id:'root',group:true,rotate:[[0,0],[1,15]]},
        {id:'sprite',parent:'root',atlas:'@sheet',width:260,exposures:[[0,0],[.5,1]],x:[[0,-300],[1,300]]}]},
    {id:'Space',at:1,hit:1.55,style:'stage',view:'model',draft:false,intent:'三维与合成',enter:'fade',
      camera:{focus:[[0,1],[.8,1.5]],aperture:3},layers:[
        {id:'fill',solid:'#1a344f',scale:1.2},{id:'shape',model:'@tri',clip:'Rise',yaw:[[0,-24],[1,32]],scale:.7},
        {id:'fog',file:'@shaded',mask:'@isolated',width:420,x:[[0,450],[1,1270]],depth:1.5,opacity:.82,shutter:.5}]}];
  save(p,data);
  const d=build(a);
  assert.equal(d.inventory.find(x=>x.id==='sfx').origin.method,rule.method);
  assert.notEqual(hash(local(a,'music.wav')),hash(local(a,'audio.wav')));
  assert.throws(()=>mixPlan(a,{music:{fadeOut:5}},2.333));
  assert.equal(d.revision,build(a).revision);
  const saved=checkpoint(a,'v1');
  assert.equal(saved.id,checkpoint(a,'v1').id);
  restore(a,saved.id,other);
  assert.deepEqual(projectSources(a),projectSources(b));
  assert.equal(build(b).revision,d.revision);
  assert.throws(()=>restore(a,saved.id,other));
  save(recipe,{items:[{op:'library',key:libraryKey}]});
  await ingest(b,recipe);
  assert.equal(openAssets(b).entry(tag).files[0].sha256,libraryFile);
  evidence.checkpoint={id:saved.id,files:saved.files,identical:true};
  const s=await serve({dir:a,data:d}),app=await launch();
  try{
    const page=await app.newPage();await page.goto(s.url+'/web/export.html');
    const checks=await page.evaluate(async()=>{
      const {create}=await import('/web/render.mjs'),c=document.createElement('canvas');
      const m=await create(c,{width:640,height:360});
      const read=async t=>{await m.prepare(t);m.draw(t);return c.toDataURL()};
      const test1=await read(.42),test2=await read(1.55),other=await read(1.24);
      return [test1===await read(.42),test2===await read(1.55),test2!==other];
    });
    assert.deepEqual(checks,[true,true,true]);
    evidence.seek=checks;
  }finally{await app.close();await s.close()}
  await makeBoard(a,d);
  const cfg={height:360,chunk:.77,'keep-parts':true,cpu:process.argv.includes('--cpu')};
  const paused=await movie(a,d,{...cfg,'stop-after':2},'render');
  assert.equal(paused.paused,true);assert.equal(paused.rendered,2);
  assert(!snapshot(a,d).full);
  const broken=path.join(a,'out','parts',paused.key,'part-0002.mp4');
  fs.writeFileSync(broken,'corrupted test chunk');
  const fixed=await movie(a,d,cfg,'render');
  assert.equal(fixed.reused,1);assert.equal(fixed.rendered,fixed.chunks.length-1);
  assert.equal(fixed.frames,70);
  const qa=json(local(a,'out/'+fixed.folder+'/qa.json'));
  assert.equal(qa.ptsCount,70);assert(qa.maxPtsErrorMs<.1);assert(Math.abs(qa.audio.lagMs)<1&&qa.audio.lagMs!==null);
  assert.deepEqual(qa.motion.shots.map(q=>q.id),['Color','Space']);
  const rerun=await movie(a,d,cfg,'render');
  assert.equal(rerun.rendered,0);assert.equal(rerun.sha256,fixed.sha256);
  evidence.resume={paused:2,damaged:1,reused:fixed.reused,rendered:fixed.rendered,rerun:rerun.reused,identical:true,pts:qa.ptsCount,lagMs:qa.audio.lagMs,codec:fixed.codec};
  await movie(a,d,{height:360,seconds:.95},'sample');
  const play=await projectVideo(a,d,'render');
  assert(play.ended);
  const state=snapshot(a,d);
  assert(state.play&&state.full&&state.sample&&state.board);
  const form=rubric(d,state);
  assert(validateReview(d,state,form).length>2);
  issue(a,d,{shot:'Color',at:.5,unit:'synthetic',problem:'测试返修状态失效'});
  assert.notEqual(snapshot(a,d).token,state.token);
  assert.throws(()=>resolveIssue(a,d,{ticket:'R001',fix:'模拟',notes:'模拟'},state),/输入没有发生变化/);
  data.mix.music.db=-6;save(p,data);
  const next=build(a);
  assert.notEqual(next.revision,d.revision);
  assert.equal(snapshot(a,next).full,null);
  assert.equal(hash(art),initialHash);
  evidence.review={pendingBlocked:true,staleRejected:true,playbackEnded:true};
  console.log('PRODUCTION_PASS',JSON.stringify(evidence));
}finally{
  if(libraryKey&&libraryKey.startsWith('test'+uid+'~')){
    const set=local(home,'library/sets/'+libraryKey+'.json');
    fs.unlinkSync(set);
    const others=fs.readdirSync(path.join(home,'library/sets')).filter(n=>n.endsWith('.json'));
    if(!others.some(n=>fs.readFileSync(path.join(home,'library/sets',n),'utf8').includes(libraryFile)))fs.unlinkSync(local(home,'library/objects/'+libraryFile));
  }
  cleanup(root,temp,'.test-');cleanup(root,a,id);cleanup(root,b,other);
}
