/* Scope the audio codec options to a single invocation of Lyric MV 2.1.0.
 * Does not write any files in the suite. The source PCM, QA and time base
 * remain on the project's normal Lyric MP4 export path. */
import {registerHooks} from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const dir=process.env.ARENA,home=process.env.SUITE
const project=dir&&path.join(dir,'projects','arena','project.json')
const cfg=project&&fs.existsSync(project)?JSON.parse(fs.readFileSync(project,'utf8')).mastering:null
if(cfg?.aac==='LC-512'){
  const modules=new Set(['resume','encode'].map(n=>pathToFileURL(path.join(home,'lib',n+'.mjs')).href))
  registerHooks({load(url,ctx,next){
    const packet=next(url,ctx)
    if(!modules.has(url))return packet
    const source=packet.source.toString(),updated=source.replace(/'-c:a',\s*'aac',\s*'-b:a',\s*'320k'/g,"'-c:a','aac','-aac_pns','0','-aac_tns','0','-b:a','512k'")
    if(source===updated)throw Error('编码参数的接口已变更。请核对该版 Lyric MV 的编码接口。')
    return {...packet,source:updated}
  }})
}