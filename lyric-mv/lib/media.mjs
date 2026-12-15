import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import ffmpeg from 'ffmpeg-static';
import sharp from 'sharp';
import {need,local,checkId} from './io.mjs';
export const imageExt=/\.(?:png|webp|jpg|jpeg)$/i;
const positive=(n,limit=16384)=>Number.isSafeInteger(n)&&n>0&&n<=limit;
const checkRect=(box,W,H)=>{
  need(Array.isArray(box)&&box.length===4&&box.every(Number.isSafeInteger),'裁切格式为 [左,上,宽,高]');
  const [left,top,width,height]=box;
  need(left>=0&&top>=0&&positive(width)&&positive(height)&&left+width<=W&&top+height<=H,'裁切超出图像');
  return {left,top,width,height};
};
const rawImage=b=>sharp(b,{limitInputPixels:100e6}).autoOrient().toColourspace('srgb').ensureAlpha().raw().toBuffer({resolveWithObject:true});
export async function prepareImage(file,op,aux){
  const {data,info}=await rawImage(file);
  const {width,height}=info;
  const raw={width,height,channels:4};
  if(op.mask){
    const mask=await rawImage(aux);
    need(mask.info.width===width&&mask.info.height===height,'遮罩必须与原图等大');
    for(let i=0;i<data.length;i+=4){
      let a=op.maskChannel==='alpha'?mask.data[i+3]/255:
        (.2126*mask.data[i]+.7152*mask.data[i+1]+.0722*mask.data[i+2])/255;
      data[i+3]=Math.round(data[i+3]*(op.invert?1-a:a));
    }
  }
  if(op.key){
    const {rgb,threshold=22,softness=26}=op.key;
    need(Array.isArray(rgb)&&rgb.length===3&&rgb.every(n=>Number.isInteger(n)&&n>=0&&n<256)&&
      [threshold,softness].every(n=>Number.isFinite(n)&&n>=0&&n<=441),'色键需要 rgb 与有效阈值');
    for(let i=0;i<data.length;i+=4){
      const d=Math.hypot(data[i]-rgb[0],data[i+1]-rgb[1],data[i+2]-rgb[2]);
      const u=softness?Math.min(1,Math.max(0,(d-threshold)/softness)):Number(d>threshold);
      const a=u*u*(3-2*u);
      if(op.key.despill&&a>0&&a<1)for(let j=0;j<3;j++)
        data[i+j]=Math.min(255,Math.max(0,Math.round((data[i+j]-(1-a)*rgb[j])/a)));
      data[i+3]=Math.round(data[i+3]*a);
    }
  }
  if(op.normal!=null){
    const amount=op.normal;
    need(Number.isFinite(amount)&&amount>0&&amount<=100,'法线强度应在 0 至 100 之间');
    const lum=new Float32Array(width*height);
    for(let i=0;i<lum.length;i++)lum[i]=(.2126*data[4*i]+.7152*data[4*i+1]+.0722*data[4*i+2])/255;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=y*width+x;
      const dx=amount*(lum[i-(x>0)]-lum[i+(x+1<width)]);
      const dy=amount*(lum[i+width*(y+1<height)]-lum[i-width*(y>0)]);
      const norm=127.5/Math.hypot(dx,dy,1);
      data[4*i]=Math.round(127.5+dx*norm);
      data[4*i+1]=Math.round(127.5+dy*norm);
      data[4*i+2]=Math.round(127.5+norm);
    }
  }
  let image=sharp(data,{raw});
  if(op.crop)image=image.extract(checkRect(op.crop,width,height));
  if(op.resize){
    const [w,h]=op.resize,fit=op.fit??'contain';
    need(positive(w)&&positive(h)&&w*h<=64e6&&['contain','cover','inside'].includes(fit),'尺寸或适配方式无效');
    image=image.resize(w,h,{fit,background:'#00000000'});
  }
  if(op.grade){
    const {brightness=1,saturation=1,hue=0}=op.grade;
    need([brightness,saturation].every(v=>Number.isFinite(v)&&v>=0&&v<=4)&&Number.isInteger(hue),'调色参数无效');
    image=image.modulate({brightness,saturation,hue});
  }
  return image.png().toBuffer();
}
export async function atlas(files,op){
  const cols=op.columns??Math.ceil(Math.sqrt(files.length)),rows=Math.ceil(files.length/cols);
  need(files.length&&positive(cols,128)&&cols<=files.length,'图集列数无效');
  const meta=await sharp(files[0]).metadata();
  const [width,height]=op.cell??[meta.width,meta.height];
  need([width,height].every(v=>positive(v))&&positive(width*cols)&&positive(height*rows)&&width*height*cols*rows<=64e6,'图集过大，拆分序列');
  const parts=[];
  for(const [n,file] of files.entries()){
    const input=await sharp(file).autoOrient().resize(width,height,{fit:'contain',background:'#00000000'}).png().toBuffer();
    parts.push({input,left:(n%cols)*width,top:Math.floor(n/cols)*height});
  }
  return {buffer:await sharp({create:{width:cols*width,height:rows*height,channels:4,background:'#00000000'}}).composite(parts).png().toBuffer(),
    grid:{columns:cols,rows,count:files.length}};
}
export function clipFrames(input,op,stage){
  // Only the requested interval. CFR conversion follows PTS, no frame interpolation or invented body poses.
  const {fps,start=0,seconds,width=1920,alpha=false}=op;
  need(Number.isFinite(start)&&start>=0&&Number.isFinite(seconds)&&seconds>0&&seconds<=600&&
    Number.isFinite(fps)&&fps>0&&fps<=120&&positive(width,7680),'clip 需要起点、有效时长、宽度和帧率');
  const count=Math.ceil(fps*seconds-1e-7);
  const fmt=alpha?'png':'jpg';
  const res=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-nostdin','-n','-xerror',
    '-protocol_whitelist','file,pipe','-ss',String(start),'-t',String(seconds),'-i',input,'-map','0:v:0','-an',
    '-vf','setpts=PTS-STARTPTS,fps='+fps+':round=near:eof_action=pass,scale='+width+':-2:flags=lanczos',
    '-frames:v',String(count),...(alpha?['-pix_fmt','rgba']:['-q:v','2','-pix_fmt','yuvj444p']),
    '-threads','2',path.join(stage,'cel-%06d.'+fmt)],{windowsHide:true,encoding:'utf8'});
  need(res.status===0,'视频解帧失败 '+(res.error?.message||res.stderr));
  const files=fs.readdirSync(stage).filter(n=>/^cel-\d+\.(jpg|png)$/.test(n)).sort();
  need(files.length&&files.length>=count-1,'源视频有效时长不足，请核对素材区间。需要 '+count+' 帧，实际 '+files.length);
  return files.map(n=>local(stage,n));
}
export function parts(op){
  if(op.op!=='split')return [op];
  need(Array.isArray(op.parts)&&op.parts.length,'split 需要 parts');
  return op.parts.map(row=>({op:'image',from:op.from,...row,id:checkId(row.id)}));
}
