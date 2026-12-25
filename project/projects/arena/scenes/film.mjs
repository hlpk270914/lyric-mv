import {T,U,PI,tau,deg,sin,cos,min,max,abs,mix,sm,step,bell,sat,rot,put,vec,v3,rgb,through,blend,tint} from './atelier.mjs'
import {buildActor} from './anatomy.mjs'
import {animate} from './dance.mjs'
import {objects,pin,quillGrip,quillMount} from './relics.mjs'
import {nibY} from './binding.mjs'
import {optics} from './glass.mjs'
import {sparks,hues} from './fireflies.mjs'
import {wardrobe} from './wardrobe.mjs'
import {spray} from './spindrift.mjs'
import {squall} from './squall.mjs'
import {artwork} from './plates.mjs'
import {exposures} from './exposure.mjs'
import {celAt,lines} from './takes.mjs'
import {passages} from './transit.mjs'
import {heavens} from './firmament.mjs'
import {landmark} from './temple.mjs'
import {elements} from './elements.mjs'
import {currents,move,midway,path,spline,at,part} from './currents.mjs'
import {opening} from './overture.mjs'
import {pursuit} from './race.mjs'
import {rivals} from './eclipse.mjs'
import {ending} from './fifth.mjs'
const seat=[0,1,2,3],zero=[0,0,0]
function typography(g,t,v,clean){
 if(clean)return
 const mark=(y,a,size,space,text,sub=false)=>{
  if(a<.001)return
  g.save()
  g.globalAlpha=a;g.textAlign='center'
  g.font=(sub?'500 ':'400 ')+size+'px '+(sub?'"Garamond", Georgia,serif':'"Times New Roman",Georgia,serif')
  g.letterSpacing=space+'px'
  const ink=g.createLinearGradient(0,y-size,0,y+3)
  ink.addColorStop(0,'#f5be7d');ink.addColorStop(.39,'#fff8dd');ink.addColorStop(1,'#e4af70')
  g.shadowColor='rgba(19,9,43,.91)';g.shadowBlur=size*.23;g.shadowOffsetY=3
  g.fillStyle=ink;g.strokeStyle='rgba(45,18,45,.57)';g.lineWidth=1.67
  g.strokeText(text,960+space*.5,y);g.fillText(text,960+space*.5,y)
  g.restore()
 }
 if(v==='arena'){
  const a=sm(17,18.49,t)*sm(22,21.29,t)
  const s=13+.84*(t-16.62)
  const y=908-9*sm(17,21,t)
  const shade=g.createLinearGradient(0,660,0,1080)
  shade.addColorStop(0,'rgba(16,5,37,0)');shade.addColorStop(1,'rgba(9,4,29,.83)')
  g.globalAlpha=a;g.fillStyle=shade;g.fillRect(0,660,1920,420);g.globalAlpha=1
  mark(y,a,114,s,'THE ARENA')
  mark(y+75,a*.99,36,6.7,'THE FIFTH TRAJECTORY',true)
  g.save();g.strokeStyle='#ffda97';g.lineWidth=1.4
  for(let sign of [-1,1]){
   g.globalAlpha=a*.87;g.beginPath();g.moveTo(960+sign*341,y+59);g.lineTo(960+sign*(341+a*81),y+59);g.stroke()
   g.beginPath();g.moveTo(960+sign*311,y+59);g.lineTo(960+sign*324,y+55);g.lineTo(960+sign*336,y+59);g.lineTo(960+sign*324,y+63);g.closePath();g.stroke()
  }
  g.restore()
 }
 if(v==='coda'){
  const a=sm(227.76,229.52,t)*sm(232.18,231.42,t)
  mark(853,a,41,9,'LINDSEY STIRLING')
  mark(939,a,62,12,'THE ARENA')
 }
}
export function setup({width,height,three,images,data}){
 const r=three.renderer,scene=new T.Scene(),cam=new T.PerspectiveCamera(31,16/9,.94,11000)
 const art=artwork(images,data),print=exposures(r,art,lines),carry=passages(r,width,height,print,data)
 const sky=heavens(scene,art),world=landmark(scene),actors=seat.map(id=>buildActor(scene,id))
 const grains=spray(actors,height)
 const props=objects(scene),fx=sparks(scene,height),el=elements(scene,fx),fxm=currents(fx,el),draw=optics(r,width,height)
 const eyes=id=>pin(actors[id].eyes),palm=(id,s=1,up=0)=>move(pin(actors[id].arms[s].center),0,up),tip=(id,s=1)=>pin(actors[id].arms[s].fist.fingers[0].tip)
 const foot=(id,s=1)=>pin(actors[id].feet[s].sole)
 const V=vec
 function light(p,i=0,strength=.61){
  U.hotspot.value.copy(p);U.flare.value.set(...rgb(hues[i][1])).multiplyScalar(strength)
 }
 function pen(id=2,angle=0,lean=-36,roll=-27,grasp=quillGrip){
  const root=props.pen,b=actors[id],arm=b.arms[1],L=b.current.left
  root.visible=true
  // The shaft is held between index pad and thumb. Changing the
  // writing angle turns the hand and plume together around their grip.
  const intended=new T.Quaternion().setFromEuler(new T.Euler(lean*deg,angle*deg,roll*deg,'YXZ')).multiply(quillMount.clone().invert())
  if(!L.style?.quill){
   L.orientation.slerp(intended,.857)
   L.style={quill:1}
   b.pose(b.current,b.time)
  }
  root.position.copy(pin(arm.hand,...grasp))
  root.quaternion.copy(arm.hand.getWorldQuaternion(new T.Quaternion())).multiply(quillMount)
  return pin(root,0,nibY,0)
 }
 return (g,state)=>{
  const {t:T0,dt:t,u,duration:D,a,shot,clean}=state,v=shot.view,h=shot.hit-shot.at,x=t-h
  const K=(...keys)=>through(t,keys),one=(...keys)=>K(...keys)[0],M=(from,to)=>mix(from,to,u),E=(lo,hi)=>sm(lo,hi,t)
  // Keep high-frequency detail quiet when a lattice sweeps past the lens.
  U.veil.value=({arena:.37,amend:.46,threshold:.86,reject:.81,decision:.36,flock:.56,bank:.77,lastpage:.53,unfold:.22,reply:.64,inhalation:.39,supernova:.48,parallel:.45,wings:.45,race:.45,horizon:.45})[v]??0
  U.crystal.value=({skate:.79,ignition:.34,lattice:.19,reject:.53,supernova:.29,parallel:.36,wings:.36})[v]??0
  U.spark.value=({ignition:.83,skate:.87,amend:.71,somersault:.52,bank:.64,threshold:.78,reject:.66,decision:.77,nod:.67,flock:.73,reply:.73,bridge:.71,light:.69,supernova:.73,parallel:.79,wings:.79,race:.84,horizon:.84})[v]??1
  U.clock.value=T0;U.pulse.value=min(1,a.rms*.26+a.onset*.31+a.beat*.31)
  U.fogFar.value=2780;U.keyL.value.set(-.53,.79,.62).normalize();U.rimL.value.set(.96,.82,.99)
  U.fillL.value.set(.88,.84,1);U.flare.value.set(0,0,0);U.hotspot.value.set(0,0,0)
  for(let b of actors)b.root.visible=false
  props.clear();world.start();el.start();fx.start();fxm.frame(T0,a)
  const lens={bloom:.255+a.rms*.035,ink:.72,aperture:2.25,exposure:1,curve:.114,vig:.29,grains:.012,mirror:0,span:118}
  let hero=null,focused=false,point=null,span=0
  function setting(name,op={}){
   sky(name,op)
   U.fogFar.value=op.fog||2780
   lens.mirror=op.reflect||0
   const warm=['memory','gold','rose','eclipse'].includes(name)
   U.fillL.value.set(...(warm?[.94,.79,.92]:[.84,.85,1]))
   U.rimL.value.set(...(warm?[1.15,.7,.39]:[.54,.85,1.24]))
   if(op.key)U.keyL.value.set(...op.key).normalize()
  }
  // Aim in stage units. Vertical framing is fixed independently of focal length.
  function shotAt(target,size,yaw=0,pitch=0,roll=0,fov=30,depth=null){
   const center=v3(target),d=size/(2*Math.tan(fov*deg*.5)),b=yaw*deg,e=pitch*deg
   cam.fov=fov;cam.far=max(7100,d+4900);cam.near=max(.41,d*.0032);cam.updateProjectionMatrix()
   cam.position.set(center.x+d*sin(b)*cos(e),center.y+d*sin(e),center.z+d*cos(b)*cos(e))
   cam.lookAt(center);cam.rotateZ(roll*deg);cam.updateMatrixWorld(true)
   fx.lines.toward.copy(cam.position)
   lens.motion=[yaw,pitch,roll];point=center;span=size;lens.focus=d+(depth||0);focused=true
   lens.aperture=sm(350,59,size)*3.75+1.13
   return cam
  }
  function play(id,keys,p=[0,0,0],turn=[0,0,0],opt={}){
   const b=actors[id];b.root.visible=true
   hero??=b
   const pos=v3(p).toArray()
   if(opt.pivot){
    const R=new T.Euler(...turn.map(a=>a*deg),'YXZ')
    const q=vec(0,b.level,0).applyEuler(R)
    pos[0]-=q.x;pos[1]+=b.level-q.y;pos[2]-=q.z
   }
   b.time=opt.clock??t;b.current=animate(b,b.time,keys,{...opt,pos,turn})
   if(opt.book)props.hold(b,t,opt.angle??17,opt.tilt??-35)
   return b
  }
  const f={v,T:T0,t,h,u,x,D,a,K,E,M,one,V,sky:setting,cam:shotAt,lens,stage:world,actors,props,fx,el,q:fxm,tip,eyes,palm,foot,play,light,pen,clean}
  function finish(){
   if(v==='folio'||v==='coda'){
    const fade=v==='folio'?1-sm(-.23,1.29,t):sm(D-2.31,D-.046,t)
    g.fillStyle='rgba(7,4,20,'+fade+')';g.fillRect(0,0,1920,1080)
   }
   typography(g,T0,v,clean)
  }
  const cel=celAt(v,T0)
  // An illustrated shot uses a fixed layout plus the live effect geometry.
  // The separate fitting lab can still access the alternate puppetry tests.
  if(cel&&!window.observe){
   print(g,f,cel)
   if(!clean)carry(g,f,cel)
   if(window.probe)window.probe={v,illustration:cel.name,visible:{}}
   finish();return
  }
  U.shell.value=window.observe?0:clean?1:2
  if(!opening(f)&&!pursuit(f)&&!rivals(f)&&!ending(f))throw Error('Missing shot '+v)
  if(!focused)throw Error('Missing focal point '+v)
  sky.paint({v,T:T0,t,u,motion:lens.motion},cam,lens,world)
  for(let b of actors)if(b.root.visible)b.torsoSpace.copy(b.hip.matrixWorld).invert()
  wardrobe(f)
  grains(f)
  el.end()
  el.contacts(actors)
  const k=lens.focus
  U.backdrop.value.set(k+max(58,span*.35),k+max(220,span*1.24),lens.back??mix(.49,.92,sm(65,540,span)))
  if(clean){fx.start();lens.bloom=0;lens.aperture=0;U.flare.value.set(0,0,0)}
  const dots=fx.end(cam,actors)
  if(hero){
   lens.anchor=lens.anchor||pin(hero.chest,0,10,0);lens.wind=hero.wind;lens.grip=hero.grip;lens.gust=.61
  }
  if(lens.mirror)sky.reflect(r,cam,lens.mirror)
  if(window.probe){
   const project=p=>p.project(cam).toArray().map(x=>Math.round(x*1000)/1000),visible={}
   for(let b of actors)if(b.root.visible){
    const i=b.id
    visible[i]={tips:[tip(i,0).toArray(),tip(i).toArray()],sole:[foot(i,0).toArray(),foot(i).toArray()],eye:project(eyes(i)),palms:[project(palm(i,0)),project(palm(i))],feet:[project(foot(i,0)),project(foot(i))]}
   }
   window.probe={v,dots,visible,gate:lens.gate?project(lens.gate.clone()):null,touch:v==='threshold'?project(tip(1,0)):null,tree:lens.tree?[project(lens.tree.contact.clone()),project(lens.tree.root.clone()),lens.tree.dx,lens.tree.dy,lens.tree.turn,lens.tree.zoom]:null,stroke:lens.stroke?{k:lens.stroke.k,active:lens.stroke.guide,cm:lens.stroke.error,index:project(lens.stroke.X.clone()),end:project(lens.stroke.end.clone()),origin:project(lens.stroke.p.clone())}:null,tide:lens.tide?[project(lens.tide.Z.clone()),...lens.tide.signs.map(p=>project(p.clone())),lens.tide.crystal?project(lens.tide.crystal.clone()):null]:null,costume:lens.fabric,embers:lens.embers,crane:lens.crane?project(lens.crane.clone()):null,nib:lens.nib?project(lens.nib.clone()):null}
  }
  const canvas=draw(scene,cam,lens)
  g.drawImage(canvas,0,0,1920,1080)
  squall(g,f,cam)
  if(!clean)carry(g,f,cel)
  finish()
 }
}
