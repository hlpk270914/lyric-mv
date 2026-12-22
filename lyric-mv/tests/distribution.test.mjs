import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {home,hash,json,local} from '../lib/io.mjs';

const skill=path.resolve(home,'../.agents/skills/lyric-mv');
const entry=path.join(skill,'scripts/start.mjs');
const read=name=>json(local(home,name));
const runtime=read('lib/runtime.json');
const version=read('package.json').version;

test('public and local source trees each identify one active release and project skill',()=>{
  const lock=read('package-lock.json');
  assert.equal(lock.version,version);
  assert.equal(lock.packages[''].version,version);
  assert.equal(read('packaging/plugin.json').version,version);
  assert.ok(fs.readFileSync(entry,'utf8').includes("const release = '"+version+"';"));
  const probe=spawnSync(process.execPath,[entry,'locate'],{windowsHide:true,encoding:'utf8'});
  assert.equal(probe.status,0,probe.stderr);
  assert.deepEqual(JSON.parse(probe.stdout),{suite:fs.realpathSync(home),exists:true,portable:false});
  const instructions=fs.readFileSync(path.join(skill,'SKILL.md'),'utf8');
  for(const cmd of ['fx-compare','catalog','preview-asset','cloud-use','hydrate','cloud-stage','cloud-save','cloud-clean','--offline'])
    assert.ok(instructions.includes(cmd),cmd);
});

test('plugin and project manifests carry the cloud runtime, never a downloaded object store',()=>{
  const {core,tutorials}=runtime;
  assert.equal(new Set([...core,...tutorials]).size,core.length+tutorials.length);
  for(const name of ['docs/CLOUD.md','lib/cloud.mjs','lib/cloud-store.mjs','lib/cloud-github.mjs',
    'lib/cinematic.mjs','web/cinematic.mjs','web/cloud-motion.mjs','vendor/LICENSE'])
    assert.ok(core.includes(name),name);
  for(const name of core){
    assert.doesNotMatch(name,/(?:^|\/)(?:assets|library|objects|projects|history|tests|node_modules|cache|showcase|audit|\.[^/]+)(?:\/|$)|\.(?:zip|wav|png|jpg|webp|mp4)$|cloud-showcase/i);
    const file=local(home,name);
    if(!/\.m?js$/.test(name))continue;
    const source=fs.readFileSync(file,'utf8');
    for(const [,ref] of source.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.\.?\/[^"']+\.m?js)['"]/g)){
      const dest=path.posix.join(path.posix.dirname(name),ref);
      assert.ok(core.includes(dest),name+' needs '+dest);
    }
  }
  const pins=read('packaging/tutorials.json');
  assert.deepEqual([...tutorials].sort(),Object.keys(pins.tutorials).sort());
  for(const name of tutorials)assert.equal(hash(local(home,name,'examples')),pins.tutorials[name],name);
  if(core.includes('NOTICE.md')){
    assert.ok(!('files' in pins));
    assert.ok(tutorials.every(n=>!/(courier|model-sheet|tide-art)/i.test(n)));
  }else{
    assert.ok(tutorials.includes('examples/courier.png'));
    assert.ok(pins.files['in/source.wav']);
  }
});

test('portable installer rejects an incomplete manifest before touching the destination',()=>{
  const base=fs.mkdtempSync(path.join(os.tmpdir(),'lyric-package-'));
  try{
    const scripts=path.join(base,'plugin','skills','lyric-mv','scripts');
    const target=path.join(base,'空 工作区');
    const bundle=path.join(scripts,'studio');
    fs.mkdirSync(bundle,{recursive:true});
    fs.mkdirSync(target);
    fs.copyFileSync(entry,path.join(scripts,'start.mjs'));
    for(const files of [[],runtime.core.filter(n=>n!=='lib/cloud-store.mjs').map(file=>({file}))]){
      fs.writeFileSync(path.join(bundle,'manifest.json'),JSON.stringify({format:1,version,files}));
      const result=spawnSync(process.execPath,[path.join(scripts,'start.mjs'),'--workspace',target,'install'],{encoding:'utf8',windowsHide:true});
      assert.equal(result.status,1,result.stderr);
      assert.match(result.stderr,/运行清单/);
      assert.deepEqual(fs.readdirSync(target),[]);
    }
  }finally{fs.rmSync(base,{recursive:true,force:true})}
});
