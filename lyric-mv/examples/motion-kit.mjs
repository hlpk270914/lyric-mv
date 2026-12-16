// Self-contained shot tools, installed into scenes/ so the normal revision includes all code.
// No wall clocks, implicit stateful springs or random numbers. Time is supplied by the editor.
export const saturate=x=>Math.min(1,Math.max(0,x));
const tau=Math.PI*2,rad=Math.PI/180;
const lerp=(a,b,t)=>a+(b-a)*t;
const unit=(x,y)=>{const d=Math.hypot(x,y);return d>1e-10?[x/d,y/d]:[1,0]};

// Shape-preserving cubic. Nonzero speed at intermediate through-points.
export function flow(t,...p){
  if(p.length<2||p.length%2)throw Error('flow needs time/value pairs');
  if(t<=p[0])return p[1];
  if(t>=p.at(-2))return p.at(-1);
  const slope=i=>(p[i+3]-p[i+1])/(p[i+2]-p[i]);
  function tangent(i){
    if(!i||i===p.length-2)return 0;
    const a=slope(i-2),b=slope(i);
    if(a*b<=0)return 0;
    const h=p[i]-p[i-2],j=p[i+2]-p[i];
    return (3*h+3*j)/((h+2*j)/a+(2*h+j)/b);
  }
  for(let i=0;i<p.length-2;i+=2){
    const h=p[i+2]-p[i];
    if(!(h>0))throw Error('flow: expected increasing key times');
    if(t>p[i+2])continue;
    const u=(t-p[i])/h,v=1-u;
    return p[i+1]*(1+2*u)*v*v+p[i+3]*(1+2*v)*u*u+h*u*v*(v*tangent(i)-u*tangent(i+2));
  }
}
export function twoLink([x,y],[tx,ty],a,b,bend=1){
  if(![x,y,tx,ty,a,b,bend].every(Number.isFinite)||a<=0||b<=0||!bend)throw Error('Invalid two-link rig');
  const dx=tx-x,dy=ty-y,dist=Math.hypot(dx,dy),[ux,uy]=unit(dx,dy);
  const d=Math.max(Math.abs(a-b),Math.min(a+b,dist));
  const lead=d===0?0:(a*a+d*d-b*b)/(2*d),arc=Math.sign(bend)*Math.sqrt(Math.max(0,a*a-lead*lead));
  const elbow=[x+lead*ux-arc*uy,y+lead*uy+arc*ux],tip=[x+ux*d,y+uy*d];
  return {elbow,tip,error:Math.abs(d-dist),upper:Math.atan2(elbow[1]-y,elbow[0]-x),
    lower:Math.atan2(tip[1]-elbow[1],tip[0]-elbow[0])};
}

// GLSL cel shading uses the normals after skinning. Use the original PBR material for
// textured actors whose hand-painted identity must be preserved.
function cel(T,source){
  return new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{pigment:{value:source?.color?.clone()??new T.Color(0xffffff)},
      wash:{value:new T.Color()},mixInk:{value:0},shade:{value:1},rim:{value:new T.Color(0xffedc9)},
      edge:{value:.1},key:{value:new T.Vector3(.5,.6,.5)}},
    vertexShader:[
      '#include <common>','#include <morphtarget_pars_vertex>','#include <skinning_pars_vertex>',
      'varying vec3 lightNormal;','void main(){',
      '#include <morphinstance_vertex>','#include <morphcolor_vertex>',
      '#include <beginnormal_vertex>','#include <morphnormal_vertex>',
      '#include <skinbase_vertex>','#include <skinnormal_vertex>','#include <defaultnormal_vertex>',
      '#include <begin_vertex>','#include <morphtarget_vertex>','#include <skinning_vertex>',
      '#include <project_vertex>','lightNormal = transformedNormal;','}'
    ].join('\n'),
    fragmentShader:[
      'varying vec3 lightNormal; uniform vec3 pigment, wash, rim, key; uniform float mixInk, shade, edge;',
      'void main(){',
      'vec3 n=normalize(lightNormal)*(gl_FrontFacing?1.:-1.);',
      'float d=dot(n,normalize(key)); float cut=max(.012,fwidth(d)*.6);',
      'vec3 base=mix(pigment,wash,mixInk);',
      'float val=.49+.32*smoothstep(-.07-cut,-.07+cut,d)+.19*smoothstep(.56-cut,.56+cut,d);',
      'vec3 col=base*mix(vec3(1.),vec3(val*.99,val,.16+.84*val),shade);',
      'float fres=1.-smoothstep(.075,.38,abs(n.z));',
      'col=mix(col,rim,edge*fres*smoothstep(-.24,.54,d));',
      'gl_FragColor=vec4(col,1.);','#include <colorspace_fragment>','}'
    ].join('\n')
  });
}

export async function loadActor(three,file,{height=1.75,style='cel',center=[0,.875],span=2.45}={}){
  if(!three||!file||!/\.glb$/i.test(file)||/[\\\/]/.test(file))throw Error('Expected three:true and a registered GLB');
  if(!['cel','original'].includes(style)||!(height>0&&span>0))throw Error('Invalid actor presentation');
  const {T,renderer,world}=three;
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
  const manager=new T.LoadingManager();
  manager.setURLModifier(url=>{
    if(!/^(blob:|data:)/.test(url))throw Error('GLB must be self-contained');
    return url;
  });
  const src=await fetch('/assets/'+encodeURIComponent(file));
  if(!src.ok)throw Error('Missing actor '+file);
  const {scene:actor,animations}=await new GLTFLoader(manager).parseAsync(await src.arrayBuffer(),'');
  const scene=new T.Scene(),root=new T.Group();
  root.add(actor);scene.add(root);
  const light=new T.DirectionalLight(0xffefd8,2.65);light.position.set(1,2,2);
  scene.add(light,new T.HemisphereLight(0xe0faff,0x574764,1.6));
  const inks=[],bones=new Map(),clips=new Map(animations.map(clip=>[clip.name,clip]));
  const mixer=new T.AnimationMixer(actor);
  actor.traverse(obj=>{
    if(obj.isBone)bones.set(obj.name,obj);
    if(!obj.isMesh)return;
    obj.frustumCulled=false;
    if(style==='cel'){
      const convert=src=>{const m=cel(T,src);inks.push(m.uniforms);return m};
      obj.material=Array.isArray(obj.material)?obj.material.map(convert):convert(obj.material);
    }
  });
  if(!clips.size||!bones.size)throw Error('Expected skeletal animation in '+file);
  let previous=null;
  const camera=new T.OrthographicCamera(-1,1,1,-1,.01,400);
  camera.position.set(center[0],center[1],100);
  const surface=document.createElement('canvas'),mask=document.createElement('canvas');
  const ctx=surface.getContext('2d'),paint=mask.getContext('2d');
  const buffer=renderer.getDrawingBufferSize(new T.Vector2());
  // Rendering uses a cropped viewport on the shared WebGL context, not one context per actor.
  function frame({clip=animations[0].name,time=0,loop=false,x=960,y=1000,h=780,angle=0,yaw=0,pitch=0,
      tint=null,mix=1,shade=1,rim='#fff5c3',edge=.15,key=[.5,.6,.5],detail=1.3}={}){
    const motion=clips.get(clip);
    if(!motion||!Number.isFinite(time)||!(h>0))throw Error('Invalid actor clip or scale '+clip);
    const action=mixer.clipAction(motion);
    if(previous!==action){
      previous?.stop();previous=action;
      action.reset().setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();
    }
    action.paused=true;action.enabled=true;
    action.time=loop?((time%motion.duration)+motion.duration)%motion.duration:Math.max(0,Math.min(time,motion.duration));
    mixer.update(0);
    root.rotation.set(pitch*rad,yaw*rad,0,'YXZ');
    root.updateMatrixWorld(true);
    const scale=h/height,cs=Math.cos(angle*rad),sn=Math.sin(angle*rad);
    function pin(name,offset=[0,0,0]){
      const bone=bones.get(name);
      if(!bone)throw Error('No joint '+name);
      const w=bone.localToWorld(new T.Vector3(...offset));
      return [x+scale*(cs*w.x+sn*w.y),y+scale*(sn*w.x-cs*w.y),w.z];
    }
    for(const u of inks){
      u.mixInk.value=tint?saturate(mix):0;
      if(tint)u.wash.value.set(tint);
      u.rim.value.set(rim);u.edge.value=saturate(edge);u.shade.value=saturate(shade);u.key.value.fromArray(key);
    }
    const aw=span*buffer.x/buffer.y,ah=span;
    const sh=Math.min(buffer.y,Math.max(1,Math.round(scale*span*buffer.y/1080*detail)));
    const sw=Math.min(buffer.x,Math.max(1,Math.round(sh*buffer.x/buffer.y)));
    if(surface.width!==sw||surface.height!==sh){
      surface.width=mask.width=sw;surface.height=mask.height=sh;
    }
    camera.left=-aw/2;camera.right=aw/2;camera.top=ah/2;camera.bottom=-ah/2;
    camera.updateProjectionMatrix();
    const vp=renderer.getViewport(new T.Vector4()),sc=renderer.getScissor(new T.Vector4()),old=renderer.getScissorTest();
    try{
      renderer.setViewport(0,0,sw,sh);renderer.setScissor(0,0,sw,sh);renderer.setScissorTest(true);
      const gl=world(scene,camera);
      ctx.globalCompositeOperation='copy';
      ctx.drawImage(gl,0,buffer.y-sh,sw,sh,0,0,sw,sh);
    }finally{
      renderer.setViewport(vp);renderer.setScissor(sc);renderer.setScissorTest(old);
    }
    // Consume immediately. The next frame reuses the same scratch surfaces.
    const draw=(g,{dx=0,dy=0,ink=null,opacity=1}={})=>{
      if(ink){
        paint.globalCompositeOperation='copy';paint.drawImage(surface,0,0);
        paint.globalCompositeOperation='source-in';paint.fillStyle=ink;paint.fillRect(0,0,sw,sh);
      }
      g.save();g.globalAlpha*=saturate(opacity);g.translate(x+dx,y+dy);g.rotate(angle*rad);
      g.drawImage(ink?mask:surface,(center[0]-aw/2)*scale,(-center[1]-ah/2)*scale,aw*scale,ah*scale);
      g.restore();
    };
    return {draw,pin};
  }
  return {frame,clips:[...clips.keys()],bones:[...bones.keys()]};
}

// Analytic accents in 1920x1080 design units. A cue lasts only for its declared interval.
// Use the same anchor as the physical interaction. A plant stays at its world contact point.
const rv=(seed,i)=>{let x=(Math.imul((seed|0)^0x342fa1,131)+(i|0))|0;
  x=Math.imul(x^x>>>16,0x7feb352d);x=Math.imul(x^x>>>15,0x846ca68b);return ((x^x>>>16)>>>0)/4294967296};
function tintLine(g,c,w,a,fn,fill=false){
  if(a<=0)return;
  const opacity=g.globalAlpha;
  g.globalAlpha*=saturate(a);g.beginPath();fn(g);
  if(fill){g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  g.globalAlpha=opacity;
}
export function radiance(g,x,y,r,color,amount=1,aspect=1){
  if(r<.1||amount<=0||aspect<=0)return;
  g.save();g.translate(x,y);g.scale(1,aspect);
  const glow=g.createRadialGradient(0,0,0,0,0,r);
  glow.addColorStop(0,color);glow.addColorStop(.28,color+'70');glow.addColorStop(1,color+'00');
  g.fillStyle=glow;g.globalAlpha*=saturate(amount);g.fillRect(-r,-r,2*r,2*r);g.restore();
}
export function spark(g,x,y,r,color,amount=1,rot=0,ratio=1){
  if(r<=0||amount<=0)return;
  g.save();g.translate(x,y);g.rotate(rot*rad);g.scale(1,ratio);
  tintLine(g,color,1,amount,p=>{
    for(let j=0;j<4;j++){p.lineTo(r,0);p.quadraticCurveTo(r*.036,r*.042,0,r);p.rotate(Math.PI/2)}
    p.closePath();
  },true);
  g.restore();
}
export function protect(g,boxes){
  for(const rect of boxes){
    const [x,y,w,h]=rect;
    if(![x,y,w,h].every(Number.isFinite)||w<0||h<0)throw Error('Expected [x,y,width,height] protection');
    g.beginPath();g.rect(-9000,-9000,18000,18000);g.rect(x,y,w,h);g.clip('evenodd');
  }
}
export function accent(g,t,{kind='pulse',at=0,duration=.72,x=960,y=540,radius=360,angle=0,sy=1,level=.7,
     colors=['#edfff4','#66dfed','#fab972'],seed=1,protect:boxes=[],pass='all',count=1}={}){
  if(kind==='none'||t<at||t>=at+duration||level<=0)return;
  if(!['pulse','fracture','wake','bloom','orbit'].includes(kind)||!(radius>0&&duration>0&&sy>0)||
     colors.length!==3||colors.some(c=>!/^#[\da-f]{6}$/i.test(c)))throw Error('Invalid accent');
  const q=(t-at)/duration,open=1-(1-q)**3,fade=1-q*q*(3-2*q);
  const [white,light,alt]=colors,u=i=>rv(seed,i);
  const n=Math.round(Math.min(2,Math.max(.1,count))*(kind==='fracture'?65:41));
  g.save();protect(g,boxes);g.globalAlpha*=saturate(level);
  g.translate(x,y);g.rotate(angle*rad);g.scale(radius/360,sy*radius/360);
  g.lineCap='round';g.lineJoin='round';
  // Velvet-blurred key light behind, thin overbright contours in front.
  if(pass!=='front'){
    g.save();g.globalCompositeOperation='screen';
    radiance(g,0,0,172+open*186,light,.6*fade);
    radiance(g,0,0,536-115*q,alt,.7*fade,.07+.07*q);
    if(kind!=='wake')radiance(g,0,0,96,white,.72*fade);
    g.restore();
  }
  if(kind==='wake'){
    if(pass!=='front'){
      for(let i=0;i<11;i++){
        const w=1.5+i*.33,h=(.4+u(i))*(1-q)*83;
        tintLine(g,i%3?light:alt,w,fade*(i%3?.57:.97),p=>{
          p.moveTo(36*q,10*q);
          p.bezierCurveTo(-109*open,h*.44,-136*open,-h*1.3,(-186-u(i+204)*351)*open,h*(.38-1.5*u(i+34)));
        });
      }
    }
  }else if(kind==='orbit'||kind==='bloom'){
    const petals=kind==='bloom'?5:7;
    g.save();g.rotate(q*(kind==='bloom'?.72:1.42)-Math.PI*.5);
    for(let j=0;j<petals;j++){
      const a=j*tau/petals,around=Math.cos(a+q*3);
      if(pass==='all'||(pass==='back')===(around<0)){
        const r=284*open*(.95+.05*around);
        for(let k=0;k<5;k++){
          let c=[light,light,alt,white,light][k];
          let d=.16+.042*k,b=r*(1.14-.033*k);
          tintLine(g,c,k===3?2.6:1.3,fade*(k===3?.97:.6),p=>{
            p.moveTo(17,0);p.bezierCurveTo(.38*r,-d*r,.84*r,-1.05*d*r,b,0);
            p.bezierCurveTo(.76*r,.45*d*r,.43*r,1.13*d*r,17,0);
          });
        }
        spark(g,r,0,9+14*(1-q),white,fade,18+q*180,.56);
      }
      g.rotate(tau/petals);
    }
    g.restore();
  }else if(kind==='fracture'){
    if(pass!=='front'){
      for(let j=0;j<13;j++){
        g.save();g.rotate((j+.29*u(j+511))*tau/13);
        let x=0,y=0;
        for(let k=1;k<10;k++){
          const X=(32+u(j+516)*22)*k,Y=(u(j*103+k)-.5)*k*9;
          if(X<478*open){
            tintLine(g,k%3?light:white,2.7-k*.21,fade*.91,p=>{p.moveTo(x,y);p.lineTo(X,Y)});
            if(!(k%3))tintLine(g,alt,1.1,fade,p=>{p.moveTo(x,y);p.lineTo(x+28,y+20);p.lineTo(X+28,Y+32)});
          }
          x=X;y=Y;
        }
        g.restore();
      }
    }
  }
  if(pass!=='front'){
    for(let j=0;j<4;j++){
      const v=saturate((q-.044*j)/(1-.044*j));
      if(v===0)continue;
      const r=(1-(1-v)**3)*(342-13*j);
      tintLine(g,j===1?white:j%2?alt:light,j===0?4.1:1.3,fade*(1-.085*j),p=>{
        for(let k=0;k<5;k++){
          const a=k*tau/5+(j-1.5)*q;
          p.moveTo(Math.cos(a)*r,Math.sin(a)*r);p.arc(0,0,r,a,a+tau/5-(.018+.049*j));
        }
      });
    }
    spark(g,0,0,100*fade,white,.96*fade,0,.36);
  }
  for(let i=0;i<n;i++){
    const front=u(701+i)>.73;
    if(pass!=='all'&&front!==(pass==='front'))continue;
    const v=saturate((q-u(i+927)*.19)/.81);
    if(!v)continue;
    const a=kind==='wake'?Math.PI+u(i+11)*1.7-.24:tau*u(i+11)+v*.18;
    const r=(1-(1-v)**2)*(.24+u(i+29)*1.09)*369;
    const dx=r*Math.cos(a),dy=r*Math.sin(a)+v*v*(kind==='orbit'?0:82);
    const c=i%5===0?alt:i%3?white:light;
    const sz=(front?1.8:1)*(.9+u(i+472)*4.2),alpha=Math.sin(Math.PI*v**.73);
    if(kind==='fracture'&&i%4){
      g.save();g.translate(dx,dy);g.rotate(a+(u(i+550)-.5)*v*5);g.scale(sz*3.6,sz*(.71+3.4*Math.abs(Math.sin(v*5+i))));
      const path=p=>{p.moveTo(-1.7,0);p.lineTo(-.25,-.37);p.lineTo(1.17,.06);p.lineTo(.17,.79);p.closePath()};
      tintLine(g,c,1,alpha*.51,path,true);tintLine(g,white,.073,alpha*.91,path);
      tintLine(g,alt,.068,alpha,p=>{p.moveTo(-1.65,.06);p.lineTo(1.16,.08);p.lineTo(.23,.77)});
      g.restore();
    }else if(i%4===0)spark(g,dx,dy,sz*2.6,c,alpha,i*39+q*86,.72);
    else tintLine(g,c,sz*.86,alpha,p=>{p.moveTo(dx,dy);p.lineTo(dx+sz*Math.cos(a)*4,dy+sz*Math.sin(a)*4)});
  }
  g.restore();
}
