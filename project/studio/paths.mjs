import './audio.mjs'
import {registerHooks} from 'node:module'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const root=process.env.ARENA, suite=process.env.SUITE
if(!root||!suite||path.relative(process.cwd(),root)!=='')throw Error('请从作品根目录调用 studio/env.ps1')
const match=new Set(['lib/io.mjs','tools/doctor.mjs'].map(x=>pathToFileURL(path.join(suite,x)).href))
registerHooks({load(url,ctx,next){
 const m=next(url,ctx)
 if(!match.has(url))return m
 const source=m.source.toString().replaceAll('cwd:home','cwd:process.env.ARENA').replace("folder(home,'projects')","folder(process.env.ARENA,'projects')")
 if(url.endsWith('io.mjs')&&!source.includes("folder(process.env.ARENA,'projects')"))throw Error("共享接口已更改，停止写入")
 return {...m,source:source.replace("args.map(String)","args.map(x=>String(x).startsWith('tools/')?path.join(home,x):String(x))")}
}})