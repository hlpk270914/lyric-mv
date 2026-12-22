// Maintainer-only promotion. Status is mutable, paths, versions and content are not.
// node tools/cloud-review.mjs reviewed.json [--publish]
import assert from 'node:assert/strict';
import {github} from '../lib/cloud-github.mjs';
import {readBytes,format,catalog,keyOf,validate,digest,graph} from '../lib/cloud-store.mjs';
import {json,need} from '../lib/io.mjs';

const [file,flag,...extra]=process.argv.slice(2);
need(file&&!extra.length&&(!flag||flag==='--publish'),'需要状态复核记录 JSON，发布时加 --publish');
const records=json(file);
need(Array.isArray(records)&&records.length>0&&records.length<=50,'逐项写出需要复核的条目');
const remote=github();
if(flag)await remote.access();
const label={candidate:'候选',verified:'已验证',deprecated:'已弃用'};
for(let attempt=0;attempt<3;attempt++){
  const {commit,entries}=await catalog(remote),{by}=graph(entries);
  let page=(await readBytes(remote,commit,'README.md',4*2**20)).toString('utf8');
  const checked=new Set();
  for(const {key,status,evidence,sha256} of records){
    const e=by.get(key);
    need(e&&e.file.sha256===sha256&&!checked.has(key),'缺少唯一、与复核内容相符的版本 '+key);
    checked.add(key);
    need((status==='verified'&&e.status==='candidate')||(status==='deprecated'&&e.status!=='deprecated'),'状态已改变 '+key);
    validate({...e,status,evidence});
    const title='### '+e.title+' · '+keyOf(e)+' · ';
    need(page.split(title+label[e.status]+'\n').length===2,'说明页与索引不符');
    for(const f of [e.file,e.preview]){
      const b=await readBytes(remote,commit,f.path,f.bytes);
      need(b.length===f.bytes&&digest(b)===f.sha256,'对象无法回读 '+key);
    }
    page=page.replace(title+label[e.status]+'\n',()=>title+label[status]+'\n\n复核　'+evidence+'\n');
    Object.assign(e,{status,evidence});
  }
  const index=Buffer.from(JSON.stringify({format,entries})+'\n');
  need(index.length<=2**20,'目录超限');
  console.log('已回读',commit,[...checked]);
  if(!flag)break;
  let next;
  try{next=await remote.commit(commit,new Map([['index.json',index],['README.md',Buffer.from(page)]]))}
  catch(e){if([409,422].includes(e.status)&&attempt<2&&await remote.head()!==commit)continue;throw e}
  assert.deepEqual(await readBytes(remote,next,'index.json'),index);
  assert.equal((await readBytes(remote,next,'README.md',4*2**20)).toString('utf8'),page);
  console.log('已核对',next);break;
}
