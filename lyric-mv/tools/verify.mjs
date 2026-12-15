import path from 'node:path';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {json,hash,local,need} from '../lib/io.mjs';
export function verify(root,manifest='manifest.json'){
  const entries=json(local(root,manifest)).files;
  need(Array.isArray(entries)&&entries.length,'清单为空');
  const seen=new Set();
  for(const {file,bytes,sha256} of entries){
    const q=local(root,file),id=file.normalize('NFC').toLowerCase();
    need(!seen.has(id)&&fs.statSync(q).size===bytes&&hash(q)===sha256,'校验失败 '+file);
    seen.add(id);
  }
  return {verified:seen.size,manifestHash:hash(local(root,manifest))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  try{console.log(verify(fs.realpathSync(process.argv[2]??'.'),process.argv[3]))}
  catch(e){console.error(e.message);process.exitCode=1}
}
