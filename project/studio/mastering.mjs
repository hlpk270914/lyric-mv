import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const p=path.join(process.env.ARENA,'projects','arena')
const pg=path.join(p,'project.json')
const a=JSON.parse(fs.readFileSync(pg))
const input='in/source.mp3',out='in/arena-48.wav'
const hash=s=>createHash('sha256').update(fs.readFileSync(path.join(p,s))).digest('hex')
const original='f3eaf490663f32186f47e2dfbbb5297a9b9595fc3ff4491a508dc9e5e14d983f'
if(hash(input)!==original)throw Error('原音乐的摘要不符')
if(!fs.existsSync(path.join(p,out)))execFileSync(process.env.FFMPEG,[
 '-nostdin','-v','error','-n','-i',path.join(p,input),'-map','0:a:0','-vn','-ac','2','-ar','48000',
 '-af','aresample=48000:osf=fltp,volume=-4.2dB','-c:a','pcm_s16le',path.join(p,out)
],{windowsHide:true})
if(a.mastering&&a.mastering.sha256!==hash(out))throw Error('已有的工程音轨与记录不符')
a.audio=out
a.mastering={source:input,sourceSha256:original,gainDb:-4.2,rate:48000,samples:11149444,sha256:hash(out),aac:'LC-512',pns:false,tns:false}
fs.writeFileSync(pg,JSON.stringify(a,null,2))
console.log(a.mastering)