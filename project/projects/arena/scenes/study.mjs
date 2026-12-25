import {T,vec,rot,U,deg} from './atelier.mjs'
import {buildActor,original,rotQ} from './anatomy.mjs'
import {objects} from './relics.mjs'
import {optics} from './glass.mjs'
export function lab(){
 const width=760
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 r.setSize(width,width,false);r.setClearColor(0xfefcfa)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(10,1,.41,1536)
 const actors=[0,1,2,3].map(i=>buildActor(scene,i)),props=objects(scene),draw=optics(r,width,width)
 return arg=>{
  const [i,yaw=[-16,-15,-8,18][+arg],pitch=[-1,-4,5,1][i],roll=0,eye=arg.includes("_")?0:[.69,.65,.44,-.77][i],expr=0,span=36.05,lit=0]=arg.split('_').map(Number)
  const a=actors[i];for(const x of actors)x.root.visible=x===a
  const opt={...original[i]}
  if(expr===1)Object.assign(opt,{blink:1,smile:.43})
  if(expr===2)Object.assign(opt,{smile:-.17,arch:-.59,tense:.7,mouth:.27})
  if(expr===3)Object.assign(opt,{smile:.2,arch:.65,wide:.63,mouth:.39})
  if(expr===4)Object.assign(opt,{smile:.87,mouth:.06,blink:.19})
  if(expr===5)Object.assign(opt,{wink:.97,smile:.98,mouth:.56})
  opt.gaze=eye;opt.up=0
  a.pose(opt,2.1);U.clock.value=2.1
  props.clear();props.pose(a,2.1)
  a.head.quaternion.copy(a.head.parent.getWorldQuaternion(new T.Quaternion()).invert()).multiply(rotQ(pitch,yaw,roll))
  a.chains(2.1,0);a.root.updateMatrixWorld(true)
  a.hair.traverse(o=>{if(o.isMesh)o.material.uniforms.roots.value.copy(a.hair.matrixWorld).invert().multiply(a.head.matrixWorld).multiply(new T.Matrix4().makeTranslation(0,-11,0))})
  const at=a.head.localToWorld(vec(0,.0,7.64)),center=at.clone()
  center.y+=(471-380)*span/width
  const dist=span/(2*Math.tan(cam.fov*deg*.5))
  cam.position.set(center.x,center.y,center.z+dist);cam.lookAt(center)
  if(lit===1){U.keyL.value.set(1,.26,-.31).normalize();U.fillL.value.set(.86,.77,.88)}
  else {U.keyL.value.set(-.49,.78,.62).normalize();U.fillL.value.set(.87,.845,.98)}
  draw(scene,cam,{anchor:at,span:Math.max(25,span*.63),wind:a.wind,grip:a.grip,vig:0,bloom:.062,curve:.07,grains:.004})
  return r.domElement
 }
}