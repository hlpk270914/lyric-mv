import {T,U,vec,group,rot,S} from './atelier.mjs'
import {buildActor,original,palmUp,point,nearFace,rest} from './anatomy.mjs'
import {optics} from './glass.mjs'
import {objects} from './relics.mjs'
// Wrist rotations are expressed in the chest frame. They were fitted
// to the visible knuckles in the four drawings with a soft wrist limit.
// Film motion targets use the same bones and their own prop constraints.
const restHands=[
 [0.83469423,0.06292352,-0.51190162,0.19308783],
 [-0.01492566,0.27297651,0.31462856,0.9089939],
 [0.68272796,-0.42533995,-0.58877435,0.07945582],
 [0.37364666,0.50996422,0.43527759,0.64098213],
 [-0.28103032,-0.10514949,-0.01138729,0.95385317],
 [0.05556842,0.52915931,0.37417272,0.75953759],
 [0.60974588,-0.0623732,-0.15970389,0.77383086],
 null
]
export function referencePose(i){
 const o={...original[i]}
 for(const [j,side] of ['right','left'].entries()){
   const data=Object.assign(o[side].slice(),o[side])
   const target=restHands[i*2+j]
   if(target)data.orientation=new T.Quaternion().fromArray(target).normalize()
   o[side]=data
 }
 if(i===0){o.look=[6.237,-27.38,14.64];o.gaze=.436;o.hairYaw=-13.5;o.legR=[17.37,19.63,-8.918,-1,7.61,-7,1];o.legL=[-8.77,4.31,-2.633,-2,-8.71,-8,1]}
 if(i===1){o.look=[4.17,-45.23,14.3];o.gaze=.541;o.hairYaw=-24.8;o.legR=[53.89,136.17,3.291,5.16,24.141,14.371,1]}
 if(i>1)o.right.style={...o.right.style,signature:1}
 if(i===2){
   o.legR=[9.1,6.87,-.46,2.51,0,-7,1];o.legL=[-7.11,1.133,-2.43,0,-1.94,4,1]
   // Bring the weight of the binding over the elbow.
   o.right.splice(0,6,7.32,-20.31,19.4,.139,-1.53,.31)
   o.left[0]=19.78;o.left[1]=-.74
 }else if(i===3){
   o.legR=[4.33,3.67,.799,0,2,-6,1];o.legL=[-.93,2,.521,3,4,3,1]
   o.right[0]=17.29;o.right[1]=-32.79
 }
 return o
}
export function lab(){
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 r.setSize(1920,1080,false);r.setClearColor(0xe6e3ed);const scene=new T.Scene(),cam=new T.PerspectiveCamera(21,16/9,1,3000)
 const props=objects(scene),arr=[],draw=optics(r,1920,1080)
 for(let i=0;i<4;i++){
  const a=buildActor(scene,i);console.log(a.root.name,a.faces,a.parts)
  arr.push(a)
 }
 return arg=>{
  const [k,y=0,test=0,t=1,side=0,samples=1]=arg.split('_').map(Number)
  const can=document.createElement('canvas'),g=can.getContext('2d')
  const all=k===4
  can.width=all?1920:1920;can.height=1080
  for(const a of arr)a.root.visible=false
  for(const i of all?[0,1,2,3]:[k]){
   const a=arr[i]
   a.root.visible=true;U.clock.value=t
   let o=test?referencePose(i):{turn:[0,y,0]}
   if(test)o.turn=[0,o.turn[1]+y,0]
   if(test===2)o={turn:[0,y,0],left:palmUp,right:rest}
   a.pose(o,t);props.clear();if(test===1||test===3||test===4)props.pose(a,t)
   const c=test===5?a.feet[side].ankle.getWorldPosition(vec()).add(vec(0,5,0)):test===3?vec(0,a.level+24,0):test===4?a.arms[side].center.getWorldPosition(vec()):vec(0,test===1?[83.71,84.13,83.61,81.81][i]:85,0),span=test===5?44:test===3?72:test===4?38:test===1?[180.68,178.39,179.2,180.86][i]:186
   cam.position.set(c.x,c.y+(test===5?17:0),c.z+span/(2*Math.tan(cam.fov*Math.PI/360)));cam.lookAt(c)
   r.setClearColor(test===1||test===3?0xffffff:0xeceaf3);
   // Subpixel coverage in the neutral fitting room. Every sample is
   // taken at the same instant with the film's own native raster.
   const n=Math.max(1,Math.min(5,samples))
   for(let j=0;j<n*n;j++){
   cam.setViewOffset(1920,1080,((j%n)+.5)/n-.5,(Math.floor(j/n)+.5)/n-.5,1920,1080)
   draw(scene,cam,{anchor:c,span:span*.59,wind:a.wind,grip:a.grip,vig:0,bloom:.029,curve:.086,grains:.0012,ink:.613,shade:.847})
   g.globalAlpha=1/(j+1)
   if(all)g.drawImage(r.domElement,720,0,480,1080,480*i,0,480,1080)
   else g.drawImage(r.domElement,0,0)
   }
   g.globalAlpha=1;cam.clearViewOffset()
   a.root.visible=false
  }
  return can
 }
}