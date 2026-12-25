import {T,U,vec,deg} from './atelier.mjs'
import {buildActor,original} from './anatomy.mjs'
import {optics} from './glass.mjs'
// Portrait contact sheets from the actual rig. Turn the whole figure
// under a fixed light for the profile, then let the neck lead at the end.
export function lab(){
 const w=960
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 r.setSize(w,w,false)
 r.setClearColor(0xfffefa)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(14,1,1,800)
 const cast=[0,1,2,3].map(i=>buildActor(scene,i)),draw=optics(r,w,w)
 return arg=>{
  const [i,yaw,expression=0,n=3]=arg.split('_').map(Number)
  const a=cast[i]
  for(const item of cast)item.root.visible=a===item
  const {smile,mouth=0,wide=0}=original[i]
  const base={smile,mouth,wide,turn:[0,yaw,0],look:[0,0,0],gaze:0}
  if(expression===1)Object.assign(base,{blink:1,smile:.24,look:[8,8,-5]})
  if(expression===2)Object.assign(base,{smile:-.17,arch:-.59,tense:.7,mouth:.27,look:[-4,-7,4],gaze:-.26})
  if(expression===3)Object.assign(base,{smile:.83,mouth:.06,blink:.19,arch:.3,look:[-3,6,-6],gaze:-.57})
  if(expression===4)Object.assign(base,{wink:.98,smile:.98,mouth:.56,look:[-1,-3,8],gaze:.8})
  const t=2.1
  a.pose(base,t);U.clock.value=t
  const center=a.head.localToWorld(vec(0,i<2?4.91:3.21,2.59))
  const span=i<2?41.67:36.57
  cam.position.copy(center).add(vec(0,0,span/(2*Math.tan(.5*cam.fov*deg))))
  cam.lookAt(center)
  U.keyL.value.set(-.45,.794,.54).normalize()
  U.fillL.value.set(.91,.841,.999)
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=w
  const g=canvas.getContext('2d')
  for(let k=0;k<n*n;k++){
    cam.setViewOffset(w,w,((k%n)+.5)/n-.5,(Math.floor(k/n)+.5)/n-.5,w,w)
    draw(scene,cam,{anchor:center,span:span*.71,wind:a.wind,grip:a.grip,vig:0,bloom:.046,curve:.075,grains:.0011,ink:.746,shade:.886})
    g.globalAlpha=1/(k+1)
    g.drawImage(r.domElement,0,0)
  }
  cam.clearViewOffset()
  return canvas
 }
}