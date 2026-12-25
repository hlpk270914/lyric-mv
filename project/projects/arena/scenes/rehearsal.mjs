import {T,vec,rgb,U,PI,tau,sin,cos,sm} from './atelier.mjs'
import {buildActor} from './anatomy.mjs'
import {animate,testMotion} from './dance.mjs'
import {objects,pin} from './relics.mjs'
import {optics} from './glass.mjs'
import {sparks,hues} from './fireflies.mjs'
export function setup({width,height,three}){
 const r=three.renderer,scene=new T.Scene(),cam=new T.PerspectiveCamera(26,16/9,1.42,3500)
 const arr=[0,1,2,3].map(i=>buildActor(scene,i)),props=objects(scene),draw=optics(r,width,height),fx=sparks(scene,height)
 return (g,{t:tt,clean})=>{
  const i=Math.floor(tt/3.4)%5,t=tt%3.4,duet=i===4
  U.clock.value=tt
  for(const a of arr)a.root.visible=false
  const bright=!clean
  r.setClearColor(bright?0x272344:0xb8bdcc)
  const span=(duet?201:i===1?204:158)-22*sm(1.9,3.39,t),center=vec(0,duet?91:i===1?92:113,6)
  const dist=span/(2*Math.tan(cam.fov*Math.PI/360)),yaw=.43*sin(t*1.92)
  cam.position.set(dist*sin(yaw),center.y+17*cos(t*2.21),dist*cos(yaw));cam.lookAt(center)
  props.clear();fx.start();fx.lines.toward.copy(cam.position)
  U.flare.value.set(0,0,0)
  for(let j of duet?[0,1]:[i]){
   const a=arr[j];a.root.visible=true
   const pos=[duet?(j===0?-51:51):0,j===1?6*sin(t*2.36):0,0]
   const spin=j===1?360*sm(1.73,2.81,t):0
   const turn=[0,(duet?(j===0?28:-28):0)+sin(t*2.68)*27+spin, j===1?sin(t*4)*8:0]
   animate(a,t,testMotion(j,t),{pos,turn,force:j===1?.85:.22,blinks:[.34,1.82],hold:j===2})
   const p=pin(a.arms[1].center)
   if(j===2)props.pose(a,t)
   if(bright){
    const h=hues[j]
    if(j===1)p.copy(pin(a.arms[0].fist.fingers[0].tip))
    U.hotspot.value.copy(p);U.flare.value.set(...rgb(h[1])).multiplyScalar(.54)
    fx.magic(j,p,t,28,490,.85)
    if(j===3){
     for(let l=0;l<4;l++)fx.lines.loop(p,24+7*l,13,23,h[1],.36,.84,.7*l+t,.23)
    }
   }
  }
  fx.end(cam,arr)
  const canvas=draw(scene,cam,{anchor:center,span:115,bloom:bright?.22:0,wind:arr[i%4].wind})
  g.drawImage(canvas,0,0,1920,1080)
 }
}
export function lab(){
 const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true,powerPreference:'high-performance'})
 renderer.setSize(1920,1080,false)
 const c=document.createElement('canvas');c.width=1920;c.height=1080
 const g=c.getContext('2d'),draw=setup({width:1920,height:1080,three:{renderer}})
 return k=>{
  const [t,m]=k.split('_').map(Number)
  draw(g,{t,clean:!!m});return c
 }
}
