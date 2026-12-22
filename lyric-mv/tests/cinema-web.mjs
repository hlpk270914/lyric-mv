// Exercise actual WebGL2 compilation, alpha output, protection and seeking.
import {serve} from '../lib/server.mjs';
import {launch} from '../lib/encode.mjs';
import {home} from '../lib/io.mjs';
import assert from 'node:assert/strict';
const srv=await serve({dir:home,data:{}}),browser=await launch();
try{
  const page=await browser.newPage();
  await page.goto(srv.url+'/web/export.html');
  const report=await page.evaluate(async()=>{
    const {compositeEffects}=await import('/web/cinematic.mjs');
    const c=document.createElement('canvas');c.width=640;c.height=360;
    const g=c.getContext('2d',{willReadFrequently:true});
    function draw(kind,t){
      g.reset();g.scale(1/3,1/3);
      g.fillStyle='#5b656e';g.fillRect(0,0,1920,1080);
      compositeEffects(g,{fxPlan:{layers:[{x:960,y:540,at:1,kind}],boxes:[[900,490,120,100]]}},t);
      const pixels=g.getImageData(0,0,640,360).data;
      let changed=0,protectedChanges=0,weight=0;
      for(let i=0;i<pixels.length;i+=4){
        const x=(i/4)%640,y=Math.floor(i/2560);
        if(pixels[i]!==91||pixels[i+1]!==101||pixels[i+2]!==110){
          changed++;weight+=pixels[i]*(i+1);
          if(x>=301&&x<=338&&y>=165&&y<=194)protectedChanges++;
        }
      }
      return {changed,protectedChanges,weight};
    }
    return ['bloom','ink','field'].map(k=>({k,first:draw(k,1.45),skip:draw(k,5),repeat:draw(k,1.45)}));
  });
  for(const r of report){
    assert.ok(r.first.changed>200);assert.equal(r.first.protectedChanges,0);assert.equal(r.skip.changed,0);
    assert.deepEqual(r.first,r.repeat);
  }
  console.log('CINEMA_WEB_PASS',report);
}finally{await browser.close();await srv.close()}
