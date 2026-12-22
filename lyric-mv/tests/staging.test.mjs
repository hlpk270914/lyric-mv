import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import sharp from 'sharp';
import {locked,save,hash,local} from '../lib/io.mjs';
import {stageFor,saveStage,clean} from '../lib/cloud.mjs';

// No network. The in-memory remote only acknowledges bytes it can return.
function repository(){
  const files=new Map(),head='f'.repeat(40);
  return {
    access:async()=>{},head:async()=>null,
    async commit(parent,changes){
      assert.equal(parent,null);
      for(const [name,data] of changes)files.set(name,Buffer.from(data));
      return head;
    },
    async read(ref,name){
      assert.equal(ref,head);
      assert.ok(files.has(name));
      return [files.get(name)];
    }
  };
}
function fixture(t){
  const root=fs.realpathSync(os.tmpdir());
  const dir=fs.mkdtempSync(path.join(root,'mv-staging-'));
  t.after(()=>{
    if(!fs.lstatSync(dir).isSymbolicLink()&&fs.realpathSync(dir)===dir&&path.dirname(dir)===root&&
      path.basename(dir).startsWith('mv-staging-'))fs.rmSync(dir,{recursive:true});
  });
  return dir;
}
const allocate=dir=>locked(dir,'cloud-stage',()=>stageFor(dir));
const publish=(dir,remote)=>locked(dir,'cloud-save',()=>saveStage(dir,remote));
const finish=dir=>locked(dir,'deliver',()=>clean(dir));
async function populate(dir){
  const root=await allocate(dir);
  save(path.join(root,'wind.json'),{strength:1});
  await sharp({create:{width:8,height:4,channels:3,background:'#042861'}}).png().toFile(path.join(root,'preview.png'));
  save(path.join(root,'manifest.json'),{entries:[{
    id:'wind',version:'1.0.0',category:'动作',title:'回收夹具',purpose:'检查专用目录回收',
    effect:'蓝色测试卡',style:'纯色',shot:'全景',source:'临时测试',example:'检查回读',avoid:'仅供测试',
    timing:'一秒静帧，不循环',original:true,reuse:true,distribute:true,license:'CC0-1.0',
    params:{strength:[0,2]},status:'candidate',dependencies:[],file:'wind.json',preview:'preview.png'
  }]});
  return root;
}
const size=dir=>fs.readdirSync(dir).reduce((n,f)=>n+fs.statSync(local(dir,f)).size,0);

test('only verified and unchanged project staging is recycled on completion',async t=>{
  const dir=fixture(t),root=await populate(dir),bytes=size(root);
  const original=path.join(dir,'wind.json');
  fs.copyFileSync(local(root,'wind.json'),original);
  const expected=hash(original);
  assert.equal((await publish(dir,repository())).verified,true);
  await locked(dir,'sample',()=>assert.throws(()=>clean(dir)));
  assert.equal(size(root),bytes);
  const report=await finish(dir);
  assert.deepEqual(report.stage,{cleared:bytes,residual:0});
  assert.equal(hash(original),expected);
  assert.equal(fs.existsSync(root),false);
  assert.equal(fs.existsSync(path.join(dir,'cloud.task.json')),false);
});

test('upload loss, readback loss, new files and edits preserve the whole stage for retry',async t=>{
  for(const cause of ['upload','readback','add','edit']){
    const dir=fixture(t),root=await populate(dir),remote=repository();
    if(cause==='upload'||cause==='readback'){
      remote[cause==='upload'?'commit':'read']=async()=>{throw Error('unavailable')};
      await assert.rejects(publish(dir,remote),/unavailable/);
    }else{
      await publish(dir,remote);
      save(path.join(root,cause==='add'?'unique.json':'wind.json'),{strength:2});
    }
    const inspect=()=>fs.readdirSync(root).sort().map(n=>[n,hash(local(root,n))]);
    const before=inspect(),bytes=size(root);
    const report=await finish(dir);
    assert.equal(report.stage.cleared,0);
    assert.equal(report.stage.residual,bytes);
    assert.ok(report.stage.reason);
    assert.deepEqual(inspect(),before);
    assert.equal(await allocate(dir),root);
  }
});

test('an unfinished zero-byte item keeps its task even when its byte count is zero',async t=>{
  const dir=fixture(t),root=await allocate(dir);
  fs.writeFileSync(path.join(root,'new.json'),'');
  const result=await finish(dir);
  assert.ok(result.stage.reason);
  assert.equal(await allocate(dir),root);
  assert.equal(fs.statSync(local(root,'new.json')).size,0);
});
