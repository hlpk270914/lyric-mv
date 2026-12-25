import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

import {cursive} from './parable.mjs'
import {orbitLines,galaxies} from './orchestra.mjs'
const aurora=['#4effbc','#9affbb','#8cf9ff','#f2ffca','#b8fff6']
function cross(g,{t,x,T,u,a,camera}){
 const beat=bell(t-.84,.176),advance=sm(-.31,.842,t),stop=sm(.227,1.023,t),retreat=sm(.871,2.481,t)
 const safe=(x,y)=>sm(.61,1.016,Math.hypot((x-379)/279,(y-383)/274))*sm(.719,1.11,Math.hypot((x-1301)/305,(y-417)/243))
 const ring=sm(.159,1.024,t)
 const p=[[116,953],[370,824],[589,701],[739,629],[823,471],[789,344],[904,233],[1048,294],[1043,471],[913,579],[742,528],[733,423],[763,389],[783,431],[719,613],[510,787],[163,986]]
 const q=[[1686,-109],[1229,-44],[918,58],[712,298],[753,536],[978,583],[991,372],[796,339],[629,658],[638,812],[799,1066]]
 let k=advance*.432+sm(.726,1.532,t)*.291+sm(1.416,2.676,t)*.312
 const hue=mix(.0,1,sm(.29,1.12,t)),verge=sm(-.188,1.792,t)
 const size=86+36*retreat
 const angle=-.413-.411*ring-.226*retreat
 const [px,py]=point(p,k)
 haze(g,834,448,213,387,'#26efbf',.296*stop,-.18)
 galaxies(g,t*1.109,191,831,466,261,.531,angle,.78,.937*stop,{N:1292,arms:2,fall:.441*retreat,mask:safe,core:0,ink:aurora})
 orbitLines(g,t,218,827,441,212,79,angle,(t+.32)*.842,.893*stop,1.321,aurora,.887)
 for(let i=0;i<3;i++){
  const z=i*.023,m=(t+.083)*.546-z
  needle(g,p,k-z,.449,amber[i],3.18-i*1.103,.891,i*5.73,14.13,t*4.96)
  offshoots(g,p,k-z,441,347+i,amber,.78,.73,.372)
  needle(g,q,m,.421,aurora[i],3.11-i*1.227,.81,8*i,18.1-i*4,t*4.76)
  offshoots(g,q,m,367,64+i,aurora,.91,.871,.438)
 }
 cursive(g,p,k,.453,t,14.73,26,.84,219)
 letter(g,px,py,size,T,{tilt:-.24+.631*retreat,yaw:-.44+2.64*stop-.511*retreat,flap:.271*sin(t*11.43),nod:.223*sin(t*7.86)})
 haze(g,px,py,93,81,'#ff9937',.171+.439*beat)
 star(g,px,py,15+29*beat,.817,amber[2],.167+t*.362)
 splash(g,974,257,289,(t-.813)*1.32,.917,jade,627,261,.631,.749)
 for(let [X,Y,r,c,b] of [[1269,366,13,aurora,.519],[1285,355,17,amber,.692],[423,355,14,aurora,1.316],[506,402,8,aurora,1.439],[600,154,24,amber,1.464],[1173,45,25,jade,1.13]]){
  let h=bell(t-b,.173)
  haze(g,X,Y,r*3.4,r*2.71,c[1],.287*h)
  irisStar(g,X,Y,r*h,.266+t*.302,c[3],.921)
 }
 g.save();g.translate(-.73*camera.x,-.41*camera.y)
 pollen(g,T,[1672,941],671,amber,safe,1.239,.839)
 paperWind(g,t,351,181,-1.637,.532+.14*a,safe)
 flakes(g,t,241,79,.683,aurora,safe,.91,-.812)
 g.restore()
}

export function deflect(g,f){
 const fn=({duel:cross})[f.name];if(!fn)return false
 fn(g,f);return true
}