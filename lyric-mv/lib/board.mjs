import {launch,watchPage} from './encode.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {serve} from './server.mjs';
import {save,hash,json} from './project.mjs';

export const browser=launch;
export function keyframes(shot,fps) {
  const first=Math.ceil(shot.at*fps-1e-7),last=Math.ceil(shot.end*fps-1e-7)-1;
  return [first,Math.min(last,Math.max(first,Math.round(shot.hit*fps))),last];
}
export async function board(dir,data,out){
  const ui=await browser(),fps=data.project.fps;
  const srv=await serve({dir,data});
  try{
    const page=await ui.newPage(),errors=[];
    watchPage(page,e=>errors.push(e.message));
    await page.goto(srv.url+'/web/export.html');
    const info=await page.evaluate(async()=>{
      const {create}=await import('/web/render.mjs');
      window.frame=document.createElement('canvas');
      window.engine=await create(window.frame,{width:1920,height:1080,flip:false});
      return {sources:engine.sources,renderer:engine.renderer};
    });
    const rows=[],warnings=[];
    for (const shot of data.shots) {
      const frames=keyframes(shot,fps);
      const {strip,hero,sources:live}=await page.evaluate(async({frames,fps})=>{
        const strip=document.createElement('canvas'),g=strip.getContext('2d');
        strip.width=1920;strip.height=360;
        for(const [i,f] of frames.entries()){
          await window.engine.prepare(f/fps);
          window.engine.draw(f/fps);
          g.drawImage(window.frame,i*640,0,640,360);
        }
        await window.engine.prepare(frames[1]/fps);
        window.engine.draw(frames[1]/fps,{clean:true});
        return {sources:window.engine.sources,strip:strip.toDataURL('image/jpeg',.96).split(',')[1],hero:window.frame.toDataURL('image/png').split(',')[1]};
      },{frames,fps});
      if(errors.length)throw Error(errors.join("\n"));
      Object.assign(info.sources,live);
      const name=String(rows.length+1).padStart(3,'0')+'-'+shot.id;
      const jpg=name+'.jpg',png=name+'.png';
      fs.writeFileSync(path.join(out,jpg),Buffer.from(strip,'base64'));
      fs.writeFileSync(path.join(out,png),Buffer.from(hero,'base64'));
      const sources=shot.frames||[shot.image,...(shot.layers??[]).filter(l=>!l.width&&!l.height&&!l.grid&&l.fit!=='native').flatMap(l=>l.frames??[l.file])].filter(Boolean);
      if(sources.some(n=>info.sources[n]&&Math.max(1920/info.sources[n][0],1080/info.sources[n][1])>1.75))warnings.push(shot.id+' 有较大的素材放大倍率，请复查细节。');
      rows.push({id:shot.id,frames,jpg,png,stripHash:hash(path.join(out,jpg)),cleanHash:hash(path.join(out,png))});
    }
    const result={...info,rows,warnings,revision:data.revision};
    const prev=path.join(dir,'out','latest-board.json');
    if(fs.existsSync(prev)){
      const old=json(prev);
      result.previous=old.folder;
      result.changed=rows.filter(r=>!old.rows.some(o=>o.id===r.id&&o.stripHash===r.stripHash&&o.cleanHash===r.cleanHash)).map(r=>r.id);
      result.removed=old.rows.filter(o=>!rows.some(r=>r.id===o.id)).map(r=>r.id);
      console.log('有差异或新增的抽检镜头',result.changed,'移除',result.removed);
    }
    result.folder=path.basename(out);
    save(path.join(out,'frames.json'),result);
    return result;
  }finally{await ui.close();await srv.close()}
}
