// All key times are shot-local seconds. Rigid transforms use a single scale to preserve anatomy.
export const clamp=x=>Math.min(1,Math.max(0,x));
export const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const ease={
  smooth,linear:t=>t,hold:()=>0,in:t=>t*t*t,out:t=>1-(1-t)**3,sine:t=>(1-Math.cos(Math.PI*t))/2,
  soft:t=>t**3*(10+t*(6*t-15)),spring:t=>1-(1-t)**3*Math.cos(t*7.6)
};
export function curve(keys,t,def=0){
  if(keys==null)return def;
  if(typeof keys==='number')return keys;
  if(t<=keys[0][0])return keys[0][1];
  for(let i=1;i<keys.length;i++){
    const [a,u,e='smooth']=keys[i-1],[b,v]=keys[i];
    if(t<b)return u+(v-u)*ease[e]((t-a)/(b-a));
  }
  return keys.at(-1)[1];
}
export function cel(layer,local,duration){
  const n=layer.frames?.length??layer.grid?.count??1;
  let t=Math.max(0,(local-(layer.from??0))*(layer.speed??1)+(layer.offset??0));
  const xs=layer.exposures;
  if(xs){
    let index=0;
    for(const [at,key] of xs){if(at>t+1e-8)break;index=key}
    return index;
  }
  const rate=layer.fps??n/((layer.until??duration)-(layer.from??0));
  const idx=Math.floor(t*rate+1e-7);
  return layer.loop?idx%n:Math.min(n-1,idx);
}
export function layerImage(l,t,d){
  if(t<(l.from??0)-1e-8||t>=(l.until??Infinity)-1e-8)return null;
  return l.frames?.[cel(l,t,d)]??l.file;
}
export function keyImages(shot,t){
  const dt=t-shot.at,d=shot.end-shot.at;
  const list=new Set();
  if(shot.image)list.add(shot.image);
  if(shot.frames)list.add(shot.frames[cel(shot,dt,d)]);
  for(const l of shot.layers??[]){
    const image=layerImage(l,dt,d);
    if(image)list.add(image);
    if(l.mask)list.add(l.mask);
  }
  return [...list];
}
function matrix(camera,layer,t,parents){
  const move=new DOMMatrix();
  const depth=layer.depth??1, factor=Math.max(.001,1+(curve(camera?.zoom,t,1)-1)*depth);
  if(layer.parent)move.multiplySelf(parents.get(layer.parent).matrix);
  else move.translateSelf(960,540).rotateSelf(-curve(camera?.rotate,t)*depth).scaleSelf(factor)
    .translateSelf(-960-curve(camera?.x,t)*depth,-540-curve(camera?.y,t)*depth);
  move.translateSelf(curve(layer.x,t,layer.parent?0:960),curve(layer.y,t,layer.parent?0:540))
    .rotateSelf(curve(layer.rotate,t)).scaleSelf(Math.max(.001,curve(layer.scale,t,1)));
  return {matrix:move,alpha:clamp(curve(layer.opacity,t,1))*(parents.get(layer.parent)?.alpha??1)};
}
export function compositor(width,height,models){
  const masked=document.createElement('canvas');
  let scratch,exposure;
  function draw(g,state){
    const {images,shot,project}=state,{camera}=shot;
    const parents=new Map(),dt=state.t-shot.at;
    const byId=new Map((shot.layers??[]).map(l=>[l.id,l]));
    function sampleTransform(l,t){
      if(t<(l.from??0)-1e-8||t>=(l.until??Infinity)-1e-8)return null;
      const lineage=new Map();
      if(l.parent){
        const parent=sampleTransform(byId.get(l.parent),t);
        if(!parent)return null;
        lineage.set(l.parent,parent);
      }
      return matrix(camera,l,t,lineage);
    }
    for(const l of shot.layers??[]){
      const transform=matrix(camera,l,dt,parents);
      const visible=dt>=(l.from??0)-1e-8&&dt<(l.until??Infinity)-1e-8;
      if(!visible)transform.alpha=0;
      parents.set(l.id,transform);
      if(l.group||transform.alpha===0)continue;
      const src=layerImage(l,dt,state.duration);
      const obj=l.model?models.paint(l,dt):images.get(src);
      if(!l.solid&&!obj)throw Error(shot.id+' / '+l.id+' 素材尚未加载 '+src);
      let iw=obj?.naturalWidth||obj?.width||1920,ih=obj?.naturalHeight||obj?.height||1080,sx=0,sy=0;
      if(l.grid){
        const idx=cel(l,dt,state.duration);
        iw/=l.grid.columns;ih/=l.grid.rows;
        sx=(idx%l.grid.columns)*iw;sy=Math.floor(idx/l.grid.columns)*ih;
      }
      const ratio=l.width?l.width/iw:l.height?l.height/ih:l.fit==='native'?1:
        (l.fit==='contain'?Math.min:Math.max)(1920/iw,1080/ih);
      const w=iw*ratio,h=ih*ratio,[ax,ay]=l.anchor??[.5,.5];
      const x=-w*ax,y=-h*ay;
      if(l.mask||l.feather){
        const mw=Math.max(1,Math.ceil(w*width/1920)),mh=Math.max(1,Math.ceil(h*height/1080));
        if(mw*mh>4*width*height)throw Error('蒙版尺寸过大，请先裁切 '+l.id);
        if(masked.width!==mw||masked.height!==mh){masked.width=mw;masked.height=mh}
        scratch??=masked.getContext('2d');
        scratch.reset();
        if(l.solid){scratch.fillStyle=l.solid;scratch.fillRect(0,0,mw,mh)}
        else scratch.drawImage(obj,sx,sy,iw,ih,0,0,mw,mh);
        if(l.mask){
          scratch.globalCompositeOperation=l.invertMask?'destination-out':'destination-in';
          scratch.drawImage(images.get(l.mask),0,0,mw,mh);
        }
        if(l.feather){
          scratch.globalCompositeOperation='destination-in';
          for(const axis of [0,1]){
            const grad=scratch.createLinearGradient(0,0,axis?0:mw,axis?mh:0);
            grad.addColorStop(0,'transparent');grad.addColorStop(l.feather,'#fff');
            grad.addColorStop(1-l.feather,'#fff');grad.addColorStop(1,'transparent');
            scratch.fillStyle=grad;scratch.fillRect(0,0,mw,mh);
          }
        }
      }
      const focus=curve(camera?.focus,dt,1);
      const blur=curve(l.blur,dt)+Math.abs(focus-(l.depth??1))*curve(camera?.aperture,dt);
      const count=l.shutter?5:1;
      let target=g;
      if(count>1){
        if(!exposure){
          const buffer=document.createElement('canvas');buffer.width=width;buffer.height=height;
          exposure=buffer.getContext('2d');
        }
        target=exposure;target.reset();target.scale(width/1920,height/1080);
      }
      for(let n=0;n<count;n++){
        const sample=n?sampleTransform(l,dt-l.shutter*n/((count-1)*project.fps)):transform;
        if(!sample)continue;
        const m=sample.matrix;
        target.save();
        target.transform(m.a,m.b,m.c,m.d,m.e,m.f);
        target.globalAlpha=sample.alpha/count;
        target.globalCompositeOperation=count>1?'lighter':l.composite??'source-over';
        if(blur>.05||l.brightness!=null||l.saturation!=null)
          target.filter='brightness('+Math.max(0,curve(l.brightness,dt,1))+') saturate('+Math.max(0,curve(l.saturation,dt,1))+') blur('+Math.max(0,blur*width/1920)+'px)';
        if(l.mask||l.feather)target.drawImage(masked,x,y,w,h);
        else if(l.solid){target.fillStyle=l.solid;target.fillRect(x,y,w,h)}
        else target.drawImage(obj,sx,sy,iw,ih,x,y,w,h);
        target.restore();
      }
      // Accumulate premultiplied samples offscreen. Never blur the background along with the sprite.
      if(count>1){
        g.save();g.globalCompositeOperation=l.composite??'source-over';
        g.drawImage(exposure.canvas,0,0,1920,1080);g.restore();
      }
    }
  }
  return draw;
}
