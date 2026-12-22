// All network and storage failures here use a memory-backed fixture, never a real repository.
import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import {locked,json,save,hash} from '../lib/io.mjs';
import {prepareStage,publish,graph,keyOf,validate,values} from '../lib/cloud-store.mjs';
import {select,search,clean,previewAsset,hydrate,resolveCloud,spaceBudget,stageFor,saveStage} from '../lib/cloud.mjs';

const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
const key='look@1.0.0',dep='lead@1.0.0';
const teardown=dir=>locked(dir,'cloud-clean',()=>clean(dir));
const files=dir=>fs.readdirSync(dir).sort().map(name=>[name,hash(path.join(dir,name))]);
const cache=dir=>path.join(dir,'cloud-cache-'+json(path.join(dir,'cloud.task.json')).token);
function scratch(t){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'lyric-cloud-test-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  return name=>{const dir=path.join(root,name);fs.mkdirSync(dir);return dir};
}
function row(id,extra={}){
  return {id,version:'1.0.0',category:'动作',title:'测试曲线',purpose:'表现回头',effect:'视线先行',style:'线描',shot:'中景',
    source:'原创合成测试夹具',example:'调整提前量',avoid:'不适合大幅转身',timing:'一秒，单次，平视开始',
    license:'Lyric-MV-Original',reuse:true,distribute:true,original:true,status:'candidate',
    params:{amount:[0,10]},file:id+'.json',preview:'tiny.png',dependencies:[],...extra};
}
function stage(dir,rows=[row('look',{dependencies:[dep]}),row('lead'),row('unused')]){
  fs.writeFileSync(path.join(dir,'tiny.png'),png);
  rows.forEach(({file},i)=>save(path.join(dir,file),{amount:i+1}));
  save(path.join(dir,'manifest.json'),{entries:rows});
  return dir;
}
function repository(){
  const revisions=new Map();
  let tip=null;
  return {
    reads:[],writes:[],accesses:0,
    async access(){this.accesses++},
    async head(){return tip},
    async commit(parent,changes){
      assert.equal(parent,tip,'must use the actual parent, never a force overwrite');
      const tree=new Map(revisions.get(parent));
      for(const [p,b] of changes)tree.set(p,Buffer.from(b));
      tip=String(revisions.size+1).padStart(40,'0');
      this.writes.push({tip,parent,paths:[...changes.keys()]});
      revisions.set(tip,tree);
      return tip;
    },
    async read(sha,p){
      this.reads.push([sha,p]);
      assert.ok(revisions.get(sha)?.has(p),'missing in fixture '+p);
      return [Buffer.from(revisions.get(sha).get(p))];
    }
  };
}
async function ready(t){
  const make=scratch(t),source=stage(make('stage')),remote=repository(),dir=make('film');
  const {entries}=prepareStage(source);
  const {commit}=await publish(source,remote);
  remote.reads.length=0;
  return {make,source,remote,dir,entries,commit};
}

test('publishing checks every dependency and rejects private fields, invalid evidence and executable data before upload',async t=>{
  const make=scratch(t),dir=stage(make('source')),remote=repository();
  const original=json(path.join(dir,'manifest.json'));
  for(const bad of [
    {version:['1.0.0']},{reuse:false},{distribute:false},{original:false},{license:'Permission'},{status:'verified'},
    {source:'本机专用的个人照片'},{example:'仅限本机'},{source:'../private/source'},{source:'未授权'},
    {file:'../input.wav'},{file:'code.mjs'},{preview:'input.html'},{args:'execute'},
    {params:{constructor:[0,1]}},{params:{amount:[8,2]}}
  ]){
    const probe=structuredClone(original);
    Object.assign(probe.entries[1],bad);
    save(path.join(dir,'manifest.json'),probe);
    await assert.rejects(publish(dir,remote));
  }
  save(path.join(dir,'manifest.json'),original);
  save(path.join(dir,'lead.json'),{amount:'alert(1)'});
  await assert.rejects(publish(dir,remote),/参数/);
  save(path.join(dir,'lead.json'),{amount:2});
  fs.appendFileSync(path.join(dir,'tiny.png'),'eXIf');
  await assert.rejects(publish(dir,remote),/元数据/);
  assert.equal(remote.accesses,0);
  assert.equal(remote.writes.length,0);
});

test('publication failures preserve every staged byte, including failed remote readback and incompatible branches',async t=>{
  const make=scratch(t);
  for(const cause of ['denied','upload','readback','incompatible']){
    const dir=stage(make(cause)),before=files(dir),r=repository();
    if(cause==='denied')r.access=async()=>{throw Error(cause)};
    if(cause==='upload')r.commit=async()=>{throw Error(cause)};
    if(cause==='readback'){
      const read=r.read.bind(r);
      r.read=(sha,p)=>p.startsWith('objects/')?[Buffer.from('?')]:read(sha,p);
    }
    if(cause==='incompatible')await r.commit(null,new Map([['index.json',Buffer.from('{"format":"another-purpose"}')]]));
    await assert.rejects(publish(dir,r),/denied|upload|回读|兼容/);
    assert.deepEqual(files(dir),before);
    assert.equal(r.writes.length,['denied','upload'].includes(cause)?0:1);
  }
});

test('simultaneous writers merge and deduplicate at the winning tip, immutable versions cannot be silently changed',async t=>{
  const make=scratch(t),r=repository(),left=stage(make('left'),[row('left')]),right=stage(make('right'),[row('right')]);
  const commit=r.commit.bind(r);
  let first=true;
  r.commit=async (parent,changes)=>{
    if(first){
      first=false;
      await publish(right,r);
      throw Object.assign(Error('another commit'),{status:422});
    }
    return commit(parent,changes);
  };
  const result=await publish(left,r);
  assert.ok(result.verified);
  assert.deepEqual((await search({},r)).entries.map(keyOf).sort(),['left@1.0.0','right@1.0.0']);
  assert.equal(r.writes.length,2);
  assert.equal(r.writes[1].parent,r.writes[0].tip);
  assert.deepEqual(r.writes[1].paths.sort(),['README.md','index.json']);
  assert.equal((await publish(left,r)).commit,result.commit);
  save(path.join(left,'left.json'),{amount:7});
  await assert.rejects(publish(left,r),/同版本/);
  assert.equal(r.writes.length,2);
});

test('foreign paths, cycles, missing versions, ambiguous keys and nonnumeric parameters are refused',async t=>{
  const {entries,dir,remote}=await ready(t);
  const [a,b]=entries;
  assert.throws(()=>validate({...a,file:{...a.file,path:'../remote.json'}}));
  assert.throws(()=>validate({...a,file:{...a.file,bytes:1024*1024}}));
  assert.throws(()=>graph([a,a]),/重复/);
  assert.throws(()=>graph([a]).closure(key),/缺少/);
  assert.throws(()=>graph([a,{...b,dependencies:[key]}]).closure(key),/循环/);
  for(const override of [{amount:NaN},{amount:11},{amount:[]},{foo:2},{amount:null}])
    assert.throws(()=>values(a,override));
  await assert.rejects(select(dir,[{key,as:'constructor'}],remote),/别名/);
  await assert.rejects(select(dir,[{key,as:'x'},{key,as:'x'}],remote),/别名/);
  assert.ok(remote.reads.every(([,p])=>p==='index.json'));
  assert.equal(fs.existsSync(path.join(dir,'cloud.lock.json')),false);
});

test('search, preview and acquisition limit reads to the selection, cleanup preserves the old version across upgrades',async t=>{
  const {make,dir,remote,commit,entries}=await ready(t);
  const [a,b]=entries;
  const query={query:'视线先行',category:'动作',style:'线描',shot:'中景','max-bytes':String(a.file.bytes)};
  assert.equal((await search(query,remote)).entries.length,3);
  assert.equal((await search({...query,query:'回头','max-bytes':'1'},remote)).entries.length,0);
  assert.ok(remote.reads.every(([,p])=>p==='index.json'));
  await previewAsset(dir,key,remote);
  await previewAsset(dir,key,remote);
  assert.deepEqual(remote.reads.filter(([,p])=>p!=='index.json'),[[commit,a.preview.path]]);
  await select(dir,[{key,as:'one',params:{amount:4}},{key,as:'two'}],remote);
  assert.equal(resolveCloud(dir).recipes.one.amount,4);
  assert.equal(resolveCloud(dir).recipes.two.dependencies.lead.amount,2);
  assert.equal((await hydrate(dir,{},remote)).downloadedNow,0);
  assert.deepEqual(remote.reads.filter(([,p])=>p!=='index.json').map(([,p])=>p).sort(),
    [a.preview.path,a.file.path,b.file.path].sort());
  const report=await teardown(dir);
  assert.equal(report.cleared,a.preview.bytes+a.file.bytes+b.file.bytes);
  assert.equal(report.peak,report.cleared);
  assert.equal(report.residual,0);
  assert.ok(!fs.existsSync(path.join(dir,'cloud.task.json')));
  const newer=stage(make('new'),[row('look',{version:'2.0.0',dependencies:[dep]})]);
  save(path.join(newer,'look.json'),{amount:8});
  await publish(newer,remote);
  remote.reads.length=0;
  await hydrate(dir,{},remote);
  assert.equal(resolveCloud(dir).recipes.two.amount,1);
  assert.ok(remote.reads.length===2&&remote.reads.every(([sha])=>sha===commit));
  const fresh=make('fresh');
  await select(fresh,[{key:'look@2.0.0'}],remote);
  assert.equal(resolveCloud(fresh).recipes.look.amount,8);
});

test('missing offline dependencies and space limits fail before any request or directory allocation',async t=>{
  const {dir,remote,entries,commit}=await ready(t);
  await select(dir,[{key}],remote);
  await teardown(dir);
  remote.reads.length=0;
  await assert.rejects(hydrate(dir,{offlineOnly:true},remote),e=>
    [commit,key,dep,entries[0].file.path,entries[1].file.path].every(word=>e.message.includes(word))&&
      !e.message.includes(entries[2].file.path));
  await assert.rejects(hydrate(dir,{freeBytes:1},remote),/空间不足/);
  assert.throws(()=>spaceBudget(dir,{renderBytes:2048,expandedBytes:4096,freeBytes:32*1024*1024+4096}),/空间不足/);
  assert.equal(remote.reads.length,0);
  assert.ok(!fs.existsSync(path.join(dir,'cloud.task.json')));
  const f=path.join(dir,'cloud.lock.json'),lock=json(f);
  for(const bad of [{repo:'other/repo'},{branch:'main'}]){
    save(f,{...lock,...bad});
    await assert.rejects(hydrate(dir,{},remote));
  }
  assert.equal(remote.reads.length,0);
});

test('cancelled, interrupted, truncated, corrupt or oversized streams can resume without accepting a partial object',async t=>{
  const {dir,remote,entries}=await ready(t);
  await select(dir,[{key}],remote);
  await teardown(dir);
  const read=remote.read.bind(remote),target=entries[0].file;
  for(const mode of ['cancel','interrupt','truncate','corrupt','overflow']){
    const controller=new AbortController();
    remote.read=async(sha,p)=>{
      const [body]=await read(sha,p);
      if(p!==target.path)return [body];
      return (async function* (){
        yield body.subarray(0,1);
        if(mode==='cancel')controller.abort();
        if(mode==='interrupt')throw Error('broken connection');
        if(mode==='truncate')return;
        if(mode==='corrupt')body[1]^=1;
        yield body.subarray(1);
        if(mode==='overflow')yield Buffer.from('!');
      })();
    };
    await assert.rejects(hydrate(dir,{signal:controller.signal},remote),e=>e.message.includes(key)&&e.message.includes(target.path));
    assert.throws(()=>resolveCloud(dir),/缺少/);
    const n=path.basename(target.path),root=cache(dir);
    assert.ok(!fs.existsSync(path.join(root,n)));
    assert.ok(fs.existsSync(path.join(root,n+'.part')));
    remote.read=read;
    remote.reads.length=0;
    const result=await hydrate(dir,{},remote);
    assert.equal(result.downloadedNow,target.bytes);
    assert.deepEqual(remote.reads.map(([,p])=>p),[target.path]);
    assert.ok(!fs.existsSync(path.join(root,n+'.part')));
    assert.equal(resolveCloud(dir).recipes.look.amount,1);
    await teardown(dir);
  }
});

test('same-project active locks block cleanup, unrelated concurrent tasks and source files remain intact',async t=>{
  const {make,dir,remote}=await ready(t),other=make('other');
  fs.writeFileSync(path.join(dir,'personal.txt'),'untouched');
  await Promise.all([dir,other].map(p=>locked(p,'cloud-use',()=>select(p,[{key}],remote))));
  const second=files(cache(other));
  await locked(dir,'sample',async()=>{
    assert.throws(()=>clean(dir));
    await assert.rejects(teardown(dir),/任务尚在执行/);
    assert.ok(fs.existsSync(cache(dir)));
  });
  const marker=path.join(dir,'cloud.task.json'),saved=json(marker);
  for(const invalid of [json(path.join(other,'cloud.task.json')),{...saved,token:'../../other'},{...saved,names:['../personal.txt']}]){
    save(marker,invalid);
    await assert.rejects(teardown(dir));
  }
  save(marker,saved);
  const unknown=path.join(cache(dir),'personal.txt');
  fs.writeFileSync(unknown,'do not remove');
  await assert.rejects(teardown(dir),/未登记/);
  assert.equal(fs.readFileSync(unknown,'utf8'),'do not remove');
  fs.unlinkSync(unknown);
  await teardown(dir);
  assert.deepEqual(files(cache(other)),second);
  assert.equal(fs.readFileSync(path.join(dir,'personal.txt'),'utf8'),'untouched');
  assert.equal(resolveCloud(other).recipes.look.amount,1);
});

test('cleanup refuses directory junctions and hard-linked objects without touching their targets',async t=>{
  const {make,dir,remote,entries}=await ready(t),outside=make('protected');
  await select(dir,[{key}],remote);
  const root=cache(dir),link=path.join(outside,'keep.json');
  const source=path.join(root,path.basename(entries[0].file.path));
  fs.linkSync(source,link);
  const before=hash(link);
  await assert.rejects(teardown(dir));
  assert.equal(hash(link),before);
  fs.unlinkSync(link);
  fs.writeFileSync(link,'protected');
  const retained=files(root),saved=root+'-original';
  fs.renameSync(root,saved);
  fs.symlinkSync(outside,root,process.platform==='win32'?'junction':'dir');
  try{
    await assert.rejects(teardown(dir));
    assert.equal(fs.readFileSync(link,'utf8'),'protected');
  }finally{fs.unlinkSync(root)}
  fs.renameSync(saved,root);
  assert.deepEqual(files(root),retained);
  await teardown(dir);
});

test('owned staging is reclaimed only after remote verification, failed or edited versions survive cleanup',async t=>{
  const make=scratch(t);
  for(const mode of ['failed','modified','success']){
    const dir=make(mode),remote=repository();
    const staged=await locked(dir,'cloud-stage',()=>stage(stageFor(dir)));
    const saveRemote=()=>locked(dir,'cloud-save',()=>saveStage(dir,remote));
    const defaultCommit=remote.commit;
    if(mode==='failed'){
      remote.commit=async()=>{throw Error('failed upload')};
      await assert.rejects(saveRemote(),/failed upload/);
      remote.commit=defaultCommit;
    }else{
      assert.equal((await saveRemote()).verified,true);
      if(mode==='modified')save(path.join(staged,'look.json'),{amount:8});
    }
    const names=files(staged),size=names.reduce((n,[file])=>n+fs.statSync(path.join(staged,file)).size,0);
    const report=await locked(dir,'deliver',()=>clean(dir));
    if(mode==='success'){
      assert.equal(report.stage.cleared,size);
      assert.equal(report.stage.residual,0);
      assert.ok(!fs.existsSync(staged));
    }else{
      assert.equal(report.stage.residual,size);
      assert.equal(report.stage.cleared,0);
      assert.ok(report.stage.reason);
      assert.deepEqual(files(staged),names);
      assert.equal(await locked(dir,'cloud-stage',()=>stageFor(dir)),staged);
      if(mode==='failed'){
        assert.equal((await saveRemote()).verified,true);
        assert.equal((await teardown(dir)).stage.cleared,size);
      }
    }
  }
});
