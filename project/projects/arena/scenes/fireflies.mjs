import {T,U,vec,v3,S,PI,tau,deg,sin,cos,sqrt,pow,abs,max,min,sm,sat,step,fract,mix,seed,rgb,blend,tint,group} from './atelier.mjs'
export const clear=0xe8fdff
export const hues=[
 [0x639bff,0x99edff,0x8a7eff,0xedfbff],
 [0xff39cf,0x14eaff,0xc05cff,0xffebfc],
 [0xf78c19,0xffce58,0xff9a40,0xfff0c6],
 [0x1ec396,0x70ffdf,0x54baff,0xd2fff9]
]
const vertex=`
 attribute vec3 lane,flare;
 attribute float alpha;
 varying vec3 radiant;
 varying vec2 st;
 varying float opacity,style;
 uniform float height,spark;
 uniform vec4 eyeA,eyeB,eyeC,eyeD;
 float guard(vec4 eye,vec3 pt){
  return eye.w<=0.?1.:smoothstep(.56,1.19,length((pt.xy-eye.xy)/vec2(.76,1.))*eye.w+step(eye.z+7.,pt.z));
 }
 void main(){
  vec4 eye=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*eye;
  vec3 ndc=vec3(gl_Position.xy/gl_Position.w,-eye.z);
  float k=guard(eyeA,ndc)*guard(eyeB,ndc)*guard(eyeC,ndc)*guard(eyeD,ndc);
  float pxr=height*.5*projectionMatrix[1][1]/max(.01,-eye.z);
  float size=lane.x*pxr;
  style=lane.z;radiant=flare;opacity=spark*k*alpha*smoothstep(.26,1.12,size);
  gl_PointSize=clamp(size,1.,650.);
  st=vec2(cos(lane.y),sin(lane.y));
 }
`
const pixel=`
 varying vec3 radiant;
 varying vec2 st;
 varying float opacity,style;
 float line(float x,float w){return 1.-smoothstep(w,w+.037,abs(x));}
 void main(){
  vec2 xy=(gl_PointCoord-.5)*2.;
  vec2 p=vec2(dot(xy,st),dot(xy,vec2(-st.y,st.x)));
  float r=length(p),x=abs(p.x),y=abs(p.y),a=0.;
  if(r>1.)discard;
  float gl=exp(-5.8*r*r)*(1.-r);
  if(style<.5){
   a=gl*.42+exp(-r*r*36.)+.69*(line(x,.013)*exp(-y*3.8)+line(y,.012)*exp(-x*4.8));
  }else if(style<1.5){
   float h=max(x*.866+y*.5,y);
   a=line(h-.65,.059)+.87*line(x*.54+y-.22,.033)+gl*.42;
  }else if(style<2.5){
   a=smoothstep(1.,0.,length(vec2(x*1.14,y*9.)))+.19*exp(-x*x*2.-y*y*46.);
  }else if(style<3.5){
   a=line(x-.24,.042)*step(y,.71)+line(p.y-.54*p.x,.039)*step(x,.51)+line(x+.58*y-.48,.051)*step(y,.61);
  }else if(style<4.5){
   a=smoothstep(.81,.08,x*y*8.+x+y)+.4*gl+.41*line(x+.35*y-.13,.051)*step(y,.55);
  }else if(style<5.5){
   a=.84*exp(-r*5.)+.36*gl+.67*exp(-r*22.);
  }else if(style<6.5){
   a=.41*gl+(1.-smoothstep(.2,.34,r))*.91;
  }else if(style<7.5){
   a=.48*(1.-smoothstep(.67,.93,r))+.34*line(r-.75,.031);
  }else{
   a=.24*gl+.94*exp(-x*4.-y*62.)+.61*exp(-x*3.-y*135.);
  }
  gl_FragColor=vec4(radiant*min(1.,opacity*a*1.23),opacity*a);
 }
`
export function sparks(parent,height,cap=52000){
 const geometry=new T.BufferGeometry(),arrays={}
 for(let [k,n] of [['position',3],['lane',3],['flare',3],['alpha',1]]){
  const attr=new T.BufferAttribute(new Float32Array(n*cap),n)
  attr.setUsage(T.DynamicDrawUsage);geometry.setAttribute(k,attr);arrays[k]=attr.array
 }
 const shields=[0,1,2,3].map(()=>({value:new T.Vector4(0,0,0,0)}))
 const mat=new T.ShaderMaterial({uniforms:{spark:U.spark,height:{value:height},eyeA:shields[0],eyeB:shields[1],eyeC:shields[2],eyeD:shields[3]},vertexShader:vertex,fragmentShader:pixel,transparent:true,depthTest:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneMinusDstColorFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,blendEquationAlpha:T.AddEquation})
 const dots=new T.Points(geometry,mat);parent.add(dots);dots.frustumCulled=false;dots.renderOrder=25
 let total=0
 const colors=new Map()
 function color(c){
  if(Array.isArray(c))return c
  let C=colors.get(c)
  if(!C){C=rgb(c);colors.set(c,C)}
  return C
 }
 function add(x,y,z,size,c,a=1,style=0,rot=0){
  if(a<.002||size<.01||total>=cap)return
  const i=total*3,C=color(c),P=arrays.position,L=arrays.lane,F=arrays.flare
  P[i]=x;P[i+1]=y;P[i+2]=z
  L[i]=size;L[i+1]=rot;L[i+2]=style
  F[i]=C[0];F[i+1]=C[1];F[i+2]=C[2];arrays.alpha[total++]=a
 }
 function puff(p,d,c,a=1,style=0,rot=0){add(p.x,p.y,p.z,d,c,a,style,rot)}
 function gleam(p,r,c,alpha=1){
  puff(p,r*2.8,c,.55*alpha,5);puff(p,r*.56,c,alpha,0);puff(p,r*1.72,c,alpha*.77,8)
 }
 function flush(cam,actors=[]){
  for(const attr of Object.values(geometry.attributes)){attr.clearUpdateRanges();attr.addUpdateRange(0,total*attr.itemSize);attr.needsUpdate=true}
  geometry.setDrawRange(0,total)
  cam.updateMatrixWorld(true)
  for(let i=0;i<4;i++){
   const guard=shields[i].value,a=actors[i]
   if(!a||!a.root.visible){guard.w=0;continue}
   const p=a.eyes.getWorldPosition(vec()).applyMatrix4(cam.matrixWorldInverse),z=-p.z
   p.applyMatrix4(cam.projectionMatrix)
   guard.set(p.x,p.y,z,z/(cam.projectionMatrix.elements[5]*14))
  }
  return total
 }
 function reset(){total=0}
 const lines=filaments(parent,mat.uniforms)
 function start(){reset();lines.reset()}
 function end(cam,actors){lines.flush();return flush(cam,actors)}
 const table=[],rand=seed(987)
 for(let i=0;i<38000;i++)table.push([rand(),rand(),rand(),rand(),rand()])
 function magic(i,p,t,r=26,n=400,alpha=1,power=.61){
  const c=hues[i],k=sin(t*2)
  for(let j=0;j<n;j++){
   const [u,v,w,d,b]=table[j+195*i],e=v*6.28+t*(.62+.78*d),phase=fract(w+t*(.23+.25*b)),amp=sm(0,.14,phase)*sm(1,.74,phase)*alpha
   let X,Y,Z,a=0,size=1,style=0
   if(i===0){
    const R=(.26+.74*phase)*r,A=(j%6)*PI/3
    X=cos(A)*R+sin(A)*(u-.5)*r*.32;Y=sin(A)*R+cos(A)*(u-.5)*r*.32;Z=(d-.5)*R*.88
    a=A+t*.48;style=j%7===0?1:4;size=(.021+.143*b**3)*r
   }else if(i===1){
    const A=v*5+t*3.14+phase*2,R=(.11+phase)*r
    X=cos(A)*R;Y=sin(A)*R*.67;Z=(u-.5)*R
    a=-A+1.51;style=j%5===0?4:2;size=r*(.04+.22*b*b)
   }else if(i===2){
    X=(u-.5)*r*2*phase+sin(e)*phase*r*.31;Y=(phase-.33)*r*1.46;Z=(d-.5)*r*phase
    a=v*1.8-.9+t*.44;style=j%5===1?3:0;size=r*(j%5===1?.066+.084*b:.029+.064*b)
   }else{
    const R=phase*r,A=v*tau+t*1.4+phase*6
    X=cos(A)*R;Y=sin(A)*R*.38+(u-.5)*r*.2+X*.25;Z=sin(A)*R
    a=A;style=j%13===0?0:6;size=r*(.017+.126*b**5)
   }
   add(p.x+X,p.y+Y,p.z+Z,size,c[j%4],amp*(.39+.57*d),style,a)
  }
  gleam(p,r*.74,c[1],alpha*power)
 }
 return {add,puff,gleam,magic,start,end,lines,table,color}
}
function filaments(parent,uniforms){
 const maxCount=90000,geometry=new T.BufferGeometry()
 const xyz=new Float32Array(maxCount*3),rgba=new Float32Array(maxCount*4),indices=new Uint32Array(maxCount*3)
 let n=0,k=0
 const attr=(name,buf,size)=>geometry.setAttribute(name,new T.BufferAttribute(buf,size).setUsage(T.DynamicDrawUsage))
 attr('position',xyz,3);attr('color',rgba,4);geometry.setIndex(new T.BufferAttribute(indices,1).setUsage(T.DynamicDrawUsage))
 const mat=new T.ShaderMaterial({uniforms,vertexShader:`
 attribute vec4 color;
 varying vec4 tone;
 varying vec4 clip;
 void main(){tone=color;clip=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=clip;}
 `,fragmentShader:`varying vec4 tone,clip;
 uniform float spark;
 uniform vec4 eyeA,eyeB,eyeC,eyeD;
 float maskLine(vec4 eye){
  return eye.w<=0.?1.:smoothstep(.61,1.21,length((clip.xy/clip.w-eye.xy)/vec2(.71,1.))*eye.w);
 }
 void main(){float a=spark*tone.a*maskLine(eyeA)*maskLine(eyeB)*maskLine(eyeC)*maskLine(eyeD);gl_FragColor=vec4(tone.rgb*min(1.,1.22*a),a);}`,side:T.DoubleSide,depthTest:true,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneMinusDstColorFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,blendEquationAlpha:T.AddEquation})
 mat.forceSinglePass=true
 const mesh=new T.Mesh(geometry,mat);mesh.frustumCulled=false;mesh.renderOrder=19;parent.add(mesh)
 const toward=vec(0,0,300)
 function strip(fn,w,c,alpha=1,num=60,damp=0){
  if(n+num*2+2>=maxCount)return
  let p=fn(0),q=fn(1/num)
  for(let i=0;i<=num;i++){
   const t=i/num,a=typeof alpha==='function'?alpha(t):alpha,v=typeof w==='function'?w(t):w
   const z=typeof c==='function'?rgb(c(t)):rgb(c)
   let d=q.clone().sub(p).cross(toward.clone().sub(p)).normalize().multiplyScalar(v*.5)
   if(i===num)d.set(xyz[(n-1)*3]-xyz[(n-2)*3],xyz[(n-1)*3+1]-xyz[(n-2)*3+1],xyz[(n-1)*3+2]-xyz[(n-2)*3+2]).multiplyScalar(.5)
   for(let s of S){
    xyz.set([p.x+s*d.x,p.y+s*d.y,p.z+s*d.z],n*3)
    rgba.set([...z,a*(damp?sm(0,damp,t)*sm(1,1-damp,t):1)],n*4)
    n++
   }
   if(i){const b=n-4;indices.set([b,b+1,b+2,b+1,b+2,b+3],k);k+=6}
   p=q;q=fn(min(1,(i+2)/num))
  }
 }
 function ribbon(fn,w,col,a=1,num=72,d=.08){
  strip(fn,t=>w*(.43+t*.63),col,a,num,d)
  strip(fn,t=>w*(2.1+t*2.69),col,a*.19,num,d)
  strip(fn,t=>w*(.096+t*.24),clear,a*.97,num,d)
 }
 function loop(p,x,y,z,c,w=.31,a=.7,tilt=0,turn=0,parts=128,sweep=tau,off=0){
  const fn=t=>{
   const b=off+t*sweep,X=x*cos(b),Y=y*sin(b),Z=z*sin(b)
   return vec(p.x+X*cos(tilt)-Y*sin(tilt),p.y+X*sin(tilt)+Y*cos(tilt),p.z+Z+X*turn)
  }
  strip(fn,w,c,a,parts,sweep<6.27?.09:0)
  return fn
 }
 function reset(){k=0;n=0}
 function flush(){
  geometry.setDrawRange(0,k)
  for(let a of Object.values(geometry.attributes)){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
  geometry.index.clearUpdateRanges();geometry.index.addUpdateRange(0,k);geometry.index.needsUpdate=true
 }
 return {reset,flush,toward,strip,ribbon,loop}
}
