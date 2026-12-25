import {T,U,group,compact,rot,S} from './atelier.mjs'
import {portrait} from './portraits.mjs'
import {coiffure,tresses} from './coiffure.mjs'
import {optics} from './glass.mjs'
export function lab(){
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 r.setSize(780,780,false);r.setClearColor(0xf6f2eb);const scene=new T.Scene(),cam=new T.PerspectiveCamera(21,1,.3,1000)
 const arr=[],draw=optics(r,780,780)
 for(let i=0;i<4;i++){
  const base=group(scene),h=group(base)
  const f=portrait(h,i);coiffure(h,i);tresses(group(base,[0,-11,0]),i)
  compact(base);base.traverse(m=>m.layers.enable(1));arr.push({base,f})
 }
 return arg=>{
  const [k,y=0,p=0,z=0,view=0,m=0]=arg.split('_').map(Number)
  const can=document.createElement('canvas'),g=can.getContext('2d')
  const list=k===4?[0,1,2,3]:[k]
  can.width=list.length===4?1560:780;can.height=can.width
  for(let j=0;j<list.length;j++){
   const i=list[j]
   for(let n=0;n<4;n++)arr[n].base.visible=n===i
   rot(arr[i].base,p,y,z)
   arr[i].f.update({mouth:i===1?.81:0,smile:i===1?1:.58,blink:m})
   cam.position.set(0,view?0:2,view?60:113);cam.lookAt(0,view?0:2,0)
   draw(scene,cam,{anchor:new T.Vector3(),span:21,vig:0,bloom:.045,curve:.06});g.drawImage(r.domElement,j%2*780,Math.floor(j/2)*780)
  }
  return can
 }
}
