import {T,U,PI,tau,deg,sin,cos,abs,mix,sm,sat,fract,max,seed,vec,rgb,blend,tint,group,joint,rot,put,ball,ring,prism,block,pipe,wire,grid,geo,compact,faceGeo,lightGold,brass} from './atelier.mjs'
import {hues} from './fireflies.mjs'
const bone=0xced8e3,enamel=0x273056,lapis=0x283054,indigo=0x1d1e40,pewter=0x7082a7,edge=0xe2aa55,white=0xfff2d5
const rc=(x,r,y=0)=>[sin(x)*r,y,cos(x)*r]
function circ(p,y,r,w,c=edge,k=4,n=96,z=0){
 return rot(ring(p,0,y,z,r,w,c,k,{rad:5,seg:n}),90)
}
function lathe(p,rows,color=bone,k=0,m=20){
 const q=new T.LatheGeometry(rows.map(v=>new T.Vector2(...v)),m)
 return geo(p,q,color,k)
}
function tower(p,h,r,tall){
 lathe(p,[[r*1.67,-190],[r*1.67,8],[r*1.36,12],[r*1.36,44],[r*1.2,66],[r,.26*h],[r*.75,.9*h],[r*.81,.93*h],[r*1.3,.97*h],[r*1.37,h]],(u,v)=>blend(pewter,bone,v),0,12)
 for(const [y,s,b] of [[10,1.61,6],[54,1.27,2],[63,1.17,5],[74,1.17,2],[.91*h,.86,3],[.94*h,1.16,4],[h,1.45,5],[h+10,1.2,2.3]]){
  circ(p,y,r*s,b,edge,4,12)
 }
 for(let i=0;i<7;i++){
  const a=(i-3)*PI/6
  pipe(p,[rc(a,r*1.21,61),rc(a,r,.26*h),rc(a,r*.75,.91*h)],1.72,i%3?0x7281ab:brass,4,{n:3,rad:4})
 }
 block(p,0,h+5,0,r*2.85,9,r*2.93,bone)
 if(!tall)return
 const side=group(p,[0,h,0])
 block(side,0,42,0,r*1.93,72,r*2.02,lapis)
 prism(side,[0,94,0],[1.65*r,91,1.65*r],enamel,6)
 prism(side,[0,171,0],[r*.54,49,r*.54],edge,4)
 prism(side,[0,221,0],[6,14,6],lightGold,7)
 for(let j=0;j<4;j++){
  const s=rot(group(side),0,j*90)
  block(s,0,43,r*1.05,r,52,3,edge,4)
  block(s,0,43,r*1.1,r*.78,46,4,0xffbb6c,7)
  prism(s,[0,83,r*.89],[r*.77,74,r*.49],brass,4)
 }
 for(let i=0;i<3;i++)circ(side,152+9*i,39-8*i,1.44,lightGold,4,32)
}
function pointArch(p,W,Y,H){
 function path(a){return [a*W,Y+H*Math.sqrt(max(0,1-abs(a)*.61-a*a*.39)),0]}
 for(let i of [-1,1]){
  for(let j=0;j<4;j++){
   const b=group(p,[0,-j*7,2*j])
   wire(b,t=>path(i*t),j===0?13:j===1?7:2.22,j===1?lapis:j===0?bone:edge,j>1?4:0,{n:18,rad:7})
  }
  const fn=t=>[W*i*(.56+.42*cos(PI*t)),Y+13+H*.53*sin(PI*t),-5]
  wire(p,fn,4,edge,4,{n:21})
  wire(p,t=>[W*i*(.55+.37*cos(PI*t)),Y+13+H*.47*sin(PI*t),-5],2.4,pewter,0,{n:17})
  pipe(p,[[i*W*.14,Y+26,0],[i*W*.06,Y+H*.586,0],[0,Y+H+9,0]],2.38,edge,4,{n:14})
 }
 ring(p,0,Y+H*.483,4,H*.154,3.01,edge,4,{seg:22,rad:5})
 prism(p,[0,Y+H*.487,4],[7.5,18,8],0xffde8f,7)
 prism(p,[0,Y+H,-4],[18,69,16],brass,4)
 prism(p,[0,Y+H+32,2],[8,38,9],enamel,6)
}
function stands(scene){
 const root=group(scene),n=36,r=1410,R=r*Math.tan(PI/n)
 const bay=group(),h=356
 const shaft=group(bay,[-R,h*.02,0])
 tower(shaft,h,20,false)
 pointArch(bay,R,h,177)
 for(const [y,w,f,c,k] of [[-87,80,144,lapis,0],[-42,14,153,pewter,0],[-28,8,158,brass,4],[-16,22,136,bone,0],[1,7,153,edge,4],[13,13,116,bone,0],[21,4,121,brass,4]]){
  block(bay,0,y,0,2*R+6,w,f,c,k)
 }
 for(let i=-3;i<4;i++){
  const x=i*29
  block(bay,x,43,36,10,39,12,pewter)
  prism(bay,[x,59,36],[6,17,6],edge,4)
 }
 block(bay,0,46,37,R*2,6,8,edge,4)
 compact(bay)
 const spire=group()
 tower(spire,h+212,27,true)
 for(let i of [-1,1]){
  prism(spire,[i*45,h+141,-26],[23,216,26],pewter)
  prism(spire,[i*45,h+248,-24],[12,150,16],brass,4)
 }
 compact(spire)
 for(let j=0;j<n;j++){
  const a=j*tau/n
  const item=bay.clone()
  put(item,rc(a,-r));rot(item,0,a/deg);root.add(item)
  if(j%3===1){
   const s=spire.clone(),b=a-PI/n
   put(s,rc(b,-r-72,-35));rot(s,0,b/deg);root.add(s)
  }
 }
 const top=group(root)
 for(const [y,r0,w,c,k] of [[-57,1213,12,pewter,0],[-47,1223,2,brass,4],[-30,1303,17,enamel,6],[-9,1292,4,brass,4],[607,1472,7,enamel,4],[613,1480,2,edge,4],[635,1481,1.8,white,7],[686,1447,1.5,edge,4]]){
  circ(top,y,r0,w,c,k,228)
 }
 compact(top)
 return root
}
function rosette(p){
 const root=group(p),c=0xfedb80,panels=group(root),n=16
 for(let j=0;j<n;j++){
  const a=tau*j/n
  const f=rot(group(panels),0,0,a/deg)
  const phi=PI/8
  function petal(t,k){
   const ang=t*PI,X=sin(ang),Y=cos(ang)
   const y=150+103*Y
   return [k*(22+11*Y)*X,y,8*X]
  }
  for(let d of [-1,1]){
   grid(f,12,4,(u,v)=>petal(u,d*v),(u,v)=>blend(j%2?0xe66d3b:0x2e376c,j%2?0xffd06f:0x7299cc,.15+.6*u+.24*v),9)
   wire(f,u=>petal(u,d),2,edge,4,{n:18})
   wire(f,t=>[sin(t*phi*.47)*d*(248-26*sin(t*PI)),cos(t*phi*.47)*(248-26*sin(t*PI)),2],1.7,brass,4,{n:15})
  }
  pipe(f,[[0,26,1],[0,259,1]],1.78,edge,4,{n:1})
  prism(f,[0,172,4],[10,46,10],j%2?0xffe79e:0xff953f,7)
  prism(f,[0,268,4],[17,49,12],lightGold,4)
 }
 for(let i of [24,49,61,211,251,259,264,315])ring(panels,0,0,-.5,i,i===259?7:2.2,i===259?enamel:c,4,{seg:125})
 ball(panels,0,0,2,41,41,8,0xffb53c,7)
 compact(panels);return root
}
function stage(scene){
 const g=group(scene)
 lathe(g,[[0,-104],[44,-85],[111,-58],[221,-31],[224,-23],[236,-22],[243,-14],[240,-12],[235,-8],[233,-2],[226,-.54],[0,-.54]],(u,v)=>blend(indigo,lapis,.38+.43*cos(PI*v*5)),6,128)
 for(let r of [29,43,81,84,147,179,183,219,224,237]){
  circ(g,r>231?-11:-.53,r,r>231?2.3:r===224?1.37:.61,r%2?0x966b4b:edge,4,160)
 }
 for(let i=0;i<60;i++){
  const arm=rot(group(g),0,i*6)
  const big=i%5===0
  block(arm,0,-.38,206,big?2.75:.71,.36,big?26:14,brass,4)
  if(big){
   const fn=(u,v)=>[(u-.5)*29*sin(PI*v),-.28,47+128*v]
   grid(arm,3,12,fn,(u,v)=>blend(0x642f43,0xb27b50,v),4)
   for(let a of [0,1])wire(arm,v=>fn(a,v),.42,brass,4,{n:14,rad:4})
   prism(arm,[0,-.49,196],[5.8,.67,10],lightGold,7)
   prism(arm,[0,-25,214],[9,36,9],brass,4)
   prism(arm,[0,-78,214],[8,25,9],0x7beaff,5)
  }
 }
 compact(g)
 return g
}
function orbitBand(p,r,j){
 const g=group(p)
 const k=j%2?0x2c406c:0x381e4c
 for(let [s,w,c,h,z] of [[1,6,k,6,0],[.966,2.2,edge,4,1],[1.036,2.5,brass,4,2],[1.068,.78,white,7,0],[.94,1,lightGold,4,0],[1.1,1,edge,4,0]]){
  ring(g,0,0,z,r*s,w,c,h,{seg:196,rad:6})
 }
 const n=j===0?96:60
 for(let i=0;i<n;i++){
  const a=i*tau/n,q=rot(group(g),0,0,a/deg)
  const big=i%5===0
  block(q,0,r,6,big?3.51:1.31,big?25:8,2,lightGold,4)
  if(big){
   prism(q,[0,r,7],[6,13,4],j===2?0x6bd8ed:lightGold,7)
   ring(q,0,r,9,9,.94,brass,4,{seg:16,rad:4})
   prism(q,[0,r+29,1],[6,17,5],edge,4)
  }
 }
 compact(g);return g
}
function arrow(p){
 const g=group(p)
 for(let i of [-1,1]){
  const poly=[[0,71,0],[i*38,109,0],[i*18,186,0],[0,251,0],[i*26,162,14],[0,86,12],[0,143,23]]
  const tri=[[0,1,5],[5,1,4],[4,2,1],[5,4,6],[6,4,3],[4,2,3]]
  geo(g,faceGeo(poly,tri),(_,v,k)=>[0xffd18e,pewter,0xffd18e,lapis,0x554769,0xc07934][k/3|0],4)
  for(const [x,y] of [[0,1],[1,2],[2,3],[4,5],[3,6],[5,6]])pipe(g,[poly[x],poly[y]],1.2,lightGold,4,{n:1,rad:5})
  const fn=u=>[i*78*sin(PI*u*.5),87-(87-78*cos(PI*u*.5))*u,0]
  wire(g,fn,2.36,brass,4,{n:28})
  wire(g,u=>[i*21*sin(PI*u),80+223*u,-3],2,brass,4,{n:29})
 }
 prism(g,[0,114,21],[9,27,7],0xffefbd,7)
 prism(g,[0,271,0],[7,33,6],brass,4)
 compact(g);return g
}
function lens(p){
 const m=new T.ShaderMaterial({uniforms:{clock:U.clock,veil:U.veil,black:{value:0},radiance:{value:0},iris:{value:0}},side:T.DoubleSide,
 vertexShader:`varying vec2 pt;void main(){pt=position.xy/108.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec2 pt;
 uniform float clock,black,radiance,iris,veil;
 void main(){
  float r=length(pt),a=atan(pt.y,pt.x);
  float q=pow(abs(sin(a*2.)),.74);
  float R=r*(1.+1.33*q);
  float ap=mix(R,r,clamp(iris*1.3,0.,1.));
  if(ap<iris)discard;
  float e=exp(-18.*abs(R-.877)),f=exp(-65.*abs(R-.881));
  float l=pow(.5+.5*cos(a*4.-clock*.73+r*10.),5.);
  float d=.5+.5*cos(a*31.+r*18.+clock*1.4);
  float v=.13+.08*d+.28*l+.38*r;
  vec3 star=mix(vec3(.21,.76,1.),vec3(1.,.59,.17),sin(3.*a+clock*.46)*.5+.5);
  vec3 shell=vec3(.115,.081,.24)+star*v;
  vec3 light=mix(vec3(.98,.8,.49),vec3(1.),.55*l);
  vec3 core=mix(vec3(.043,.023,.13),vec3(.54,.95,1.),radiance);
  vec3 c=mix(core,shell,smoothstep(.87,.88,R));
  c*=1.-.89*black;
  c+=(e*.57+f*1.2)*mix(light,vec3(.43,.49,.88),black);
  c+=light*exp(-67.*abs(ap-iris))*smoothstep(.001,.071,iris);
  c+=star*exp(-67.*abs(r-.916))*.65;
  c+=light*exp(-68.*abs(R-.65))*(1.-black);
  c+=mix(light,vec3(.27,.76,1.),l)*radiance*(.2+.98*exp(-4.*r));
  c=mix(c,min(c,vec3(1.))*.71,veil);
  gl_FragColor=vec4(c,1.);
 }`})
 const body=new T.Mesh(new T.CircleGeometry(108,192),m);p.add(body);body.position.z=-2
 return m.uniforms
}
function portal(scene){
 const root=group(scene),orbs=[orbitBand(root,247,0),orbitBand(root,195,1),orbitBand(root,143,2)],rays=[]
 const model=arrow(null)
 for(let i=0;i<4;i++){
  const q=rot(group(root),0,0,i*90)
  const f=model.clone();q.add(f);rays.push(f)
 }
 const body=group(root),u=lens(body)
 const rim=group(body)
 for(let r of [103,109,115,121])ring(rim,0,0,1,r,r===109?3.2:1.41,r===109?indigo:lightGold,4,{seg:125})
 for(let j=0;j<48;j++){
  const p=rot(group(rim),0,0,360*j/48)
  prism(p,[0,113,4],[2.22,6.76,2],j%3?0xffc882:0xfff4d2,j%3?4:7)
 }
 compact(rim)
 const wreath=group(root)
 for(let i=0;i<28;i++){
  const y=rot(group(wreath),0,0,i*360/28)
  const long=i%7===0
  prism(y,[0,283,-16],[6,long?113:45,8],brass,4)
  prism(y,[0,long?414:335,-16],[7,22,7],lightGold,7)
  for(let s of [-1,1]){
   wire(y,t=>[s*22*sin(t*PI),240+t*(long?149:86),-16+5*sin(t*PI)],1.19,brass,4,{n:14})
  }
 }
 compact(wreath)
 root.traverse(q=>{
  const a=q.geometry?.attributes.mark
  if(a)for(let j=0;j<a.count;j++)a.setW(j,9)
 })
 function frame(t,pos,s=1,op={}){
  const {open=0,spin=t*6,black=0,lit=0,turn=[0,0,0],tilt=1}=op
  root.visible=true;put(root,pos);root.scale.setScalar(s);rot(root,...turn)
  rot(orbs[0],8*cos(t*.73)*tilt,10*sin(t*.75)*tilt,spin)
  rot(orbs[1],38*sin(t*.94+1)*tilt,42*cos(t*.61)*tilt,-spin*1.6)
  rot(orbs[2],48*cos(t*.81+1)*tilt,-42*sin(t*.82)*tilt,spin*2.12)
  orbs.forEach((o,j)=>o.scale.setScalar(1+open*(.27+.61*j)))
  rays.forEach((o,j)=>{rot(o,open*54,0,open*21);o.position.set(0,open*189,14-open*33)})
  rot(wreath,0,0,-spin*.41)
  wreath.scale.setScalar(1+open*.81)
  u.black.value=black;u.radiance.value=lit;u.iris.value=op.iris||0
  body.scale.setScalar(1+open*.49)
 }
 return {root,frame}
}

export function landmark(scene){
 const gallery=stands(scene),rose=rosette(scene),gate=portal(scene),dais=stage(scene),terraces=[dais]
 for(let i=1;i<5;i++){const q=dais.clone();scene.add(q);terraces.push(q)}
 const next=gate.root.clone();scene.add(next)
 next.traverse(o=>{if(o.material?.uniforms?.iris){o.material=o.material.clone();o.material.uniforms.clock=U.clock;o.material.uniforms.radiance.value=.12}})
 let count=0
 function start(){
  for(let item of [gallery,rose,gate.root,...terraces,next])item.visible=false
  count=0
 }
 function hall(y=-63,a=0,s=1){
  gallery.visible=true;put(gallery,[0,y,0]);rot(gallery,0,a);gallery.scale.setScalar(s)
 }
 function sill(pos=[0,0,0],s=1,angle=0){
  const q=terraces[count++];q.visible=true;put(q,pos);q.scale.setScalar(s);rot(q,0,angle)
 }
 function window(x=0,y=216,z=-487,s=1,a=0){
  rose.visible=true;put(rose,[x,y,z]);rose.scale.setScalar(s);rot(rose,0,0,a)
 }
 function after(pos,s,turn=[0,0,0]){next.visible=true;put(next,pos);next.scale.setScalar(s);rot(next,...turn)}
 start()
 return {start,hall,sill,window,after,gate:gate.frame,ocular:gate.root,paint(){gallery.visible=false;rose.visible=false}}
}
import {heavens} from './firmament.mjs'
import {optics} from './glass.mjs'
export function lab(){
 const scene=new T.Scene(),sky=heavens(scene),world=landmark(scene)
 const r=new T.WebGLRenderer({preserveDrawingBuffer:true,powerPreference:'high-performance'})
 r.setSize(1920,1080,false)
 const draw=optics(r,1920,1080),cam=new T.PerspectiveCamera(46,16/9,2,8200)
 return k=>{
  const [name,time,sub]=k.split('_'),t=Number(time)
  U.clock.value=t;U.fogFar.value=4250
  sky(name);world.start()
  cam.position.set(300*sin(t),125+78*sin(.58*t),1180);cam.lookAt(0,236,-90)
  world.hall(-75,t*2)
  world.gate(t,[0,284,-415],1,{black:name==='dark'?1:0,lit:name==='sunlit'?.8:0,open:sub==='1'?.76:0})
  for(let j=0;j<4;j++)world.sill([-591+395*j,0,178-(j-1.5)**2*140],.63,t*2)
  if(sub==='2'){
   world.start();world.hall(-76,5,.55);world.window(-60,144,-520,.89,t*3);world.sill()
   cam.position.set(-140,100,346);cam.lookAt(0,74,0)
  }
  sky.reflect(r,cam);draw(scene,cam,{bloom:.3,aperture:.83,focus:1000})
  return r.domElement
 }
}