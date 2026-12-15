import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {home,python,json} from '../lib/io.mjs';
import {pathToFileURL} from 'node:url';

const require=createRequire(import.meta.url);
export async function doctor(opts={}){
  const issues=[],info={platform:process.platform,node:process.version};
  const err=s=>issues.push(s);
  const [major,minor]=process.versions.node.split('.').map(Number);
  if(major<20||(major===20&&minor<9))err('需要 Node.js 20.9+，建议 24');
  const lock=json(path.join(home,'package-lock.json')).packages;
  info.dependencies={};
  for(const k of Object.keys(lock[''].dependencies)){
    try{
      const v=json(path.join(home,'node_modules',k,'package.json')).version;
      if(v!==lock['node_modules/'+k].version)err(k+' 与锁文件不一致');
      info.dependencies[k]=v;
    }catch{err('缺少 '+k)}
  }
  if(!issues.length){
    try{info.sharp=(await import('sharp')).default.versions.sharp;info.three=(await import('three')).REVISION}
    catch(e){err('无法加载素材或三维模块 '+e.message)}
    try{
      const ff=require('ffmpeg-static');
      const r=spawnSync(ff,['-hide_banner','-version'],{encoding:'utf8',windowsHide:true,timeout:15000});
      if(r.status!==0)err('FFmpeg 无法执行，请重新安装 ffmpeg-static');
      else info.ffmpeg=r.stdout.split(/\r?\n/)[0];
      if(!opts.packages){
        const {encoder}=await import('../lib/encode.mjs');
        info.encoder4k=encoder('3840x2160',60)[1];
        const probe=spawnSync(ff,['-loglevel','error','-f','lavfi','-i','color=s=96x54:r=30:d=0.1',
          '-f','lavfi','-i','sine=d=0.1','-c:v','libx264','-c:a','aac','-f','null','-'],{windowsHide:true,timeout:15000});
        if(probe.status!==0)err('缺少 x264 或 AAC 编码器');
      }
    }catch(e){err('FFmpeg 检查失败 '+e.message)}
  }
  if(!opts.packages){
    if(!fs.existsSync(python))err('缺少本地 .venv，请安装 Python 3.12 x64 后运行 setup.cmd');
    else{
      const res=spawnSync(python,['-B','-c','import sys,json,numpy,scipy,soundfile; print(json.dumps(dict(python=sys.version.split()[0],numpy=numpy.__version__,scipy=scipy.__version__,soundfile=soundfile.__version__)))'],
        {cwd:home,windowsHide:true,timeout:45000,encoding:'utf8'});
      if(res.status!==0)err('Python 依赖导入失败 '+(res.stderr??''));
      else{
        Object.assign(info,JSON.parse(res.stdout));
        for(const row of fs.readFileSync(path.join(home,'requirements.txt'),'utf8').trim().split(/\r?\n/)){
          const [k,v]=row.split('==');if(info[k]!==v)err('Python '+k+' 版本与 requirements.txt 不同');
        }
      }
    }
    let app;
    try{
      const {launch}=await import('../lib/encode.mjs');
      app=await launch();
      info.browser=app.version();
      const page=await app.newPage();
      info.graphics=await page.evaluate(()=>{
        const gl=document.createElement('canvas').getContext('webgl2');
        if(!gl)return null;
        const ext=gl.getExtension('WEBGL_debug_renderer_info');
        return {device:gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL??gl.RENDERER),maxTexture:gl.getParameter(gl.MAX_TEXTURE_SIZE),
          h264:document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028,mp4a.40.2"')};
      });
      if(!info.graphics||info.graphics.maxTexture<3840)err('WebGL2 或 4K 纹理支持不足，请启用显卡加速');
      if(!info.graphics?.h264)err('浏览器不支持 H.264/AAC 播放');
    }catch(e){err('请安装 Chrome 或 Edge，检查 Playwright 与 GPU 支持。'+e.message)}
    finally{await app?.close()}
    try{const stat=fs.statfsSync(home);info.freeBytes=stat.bavail*stat.bsize}catch{}
  }
  return {ok:!issues.length,info,issues};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=await doctor({packages:process.argv.includes('--packages')});
  console.log(JSON.stringify(result,null,2));
  if(!result.ok)process.exitCode=1;
}
