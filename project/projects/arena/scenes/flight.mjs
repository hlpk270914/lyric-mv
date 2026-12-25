import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

import {cursive} from './parable.mjs'
import {jewel} from './adamant.mjs'
const blue=['#80edff','#fef7ff','#bcc2ff','#84aaff','#e7fcff']
function flightOfBirds(g,{t,T,u,x,a,camera}){
 const hit=bell(x,.163),lit=sm(.214,1.381,t),turn=sm(-.173,.864,x),rush=sm(.753,1.851,x)
 const clear=(x,y)=>sm(.913,1.381,Math.hypot((x-396)/323,(y-247)/287))
 const lifted=[[241,862],[431,727],[624,751],[795,696],[854,541],[986,453],[1181,422],[1447,281],[1591,106],[1799,21]]
 const sky=[[614,807],[956,666],[1111,501],[1096,398],[1297,281],[1451,174],[1791,151]]
 const low=[[346,873],[658,862],[1076,757],[1331,604],[1482,431],[1621,323],[1803,277]]
 const dart=[ [974,-129],[1082,114],[1152,286],[1261,414],[1422,401],[1441,246],[1291,159],[1167,214],[1106,364],[1167,562],[1309,787],[1487,1009],[1587,1124] ]
 const current=sm(-.38,2.287,t)*.543+sm(-.029,2.189,x)*.477
 const [X,Y]=point(dart,current)
 const awake=sm(-.531,-.059,x)
 const wave=11.43*t
 // Small independent helixes above and below the main route.
 for(let [j,p]of [lifted,sky,low].entries()){
  const k=(t-.21*j)*(.411-.013*j)
  for(let i=0;i<3;i++){
   let c=j===0&&i===0?blue:amber
   let u=k-.047*i
   needle(g,p,u,.442,c[i],2.214-i*.561,.87,21*i,13.17-j,3.11*T+.61*j)
   offshoots(g,p,u,426,477+11*j+i,c,.813,1.326,.268)
  }
  if(j===0)cursive(g,p,k,.492,T,14.7,31,.861,917)
  for(let i=0;i<19;i++){
   const m=317.647*i+j*651,r=roll(m+.198),seed=roll(m+.133),z=roll(m+.893)
   let u=(t+.04-.197*j-.096*i)*(.39+.124*z)
   if(u<0||u>=1.03)continue
   let [A,B]=point(p,u),[C,D]=point(p,u+.011)
   let q=sm(0,.173,u)
   const yaw=-.669+.193*sin(T*3.31+j*4.87+13*z)+.751*seed
   let px=A+(z-.5)*144*q,py=B+(r-.5)*(157+94*z)*q
   const scale=49*(.42+1.072*r*r)*q
   const tilt=Math.atan2(D-B,C-A)*.569+.16*sin(m+T*3.6)
   letter(g,px,py,scale,T,{yaw,nod:.336+.21*cos(2.71*T+i),tilt,flap:.44*sin(wave*(1-.19*r)+m),weight:.81,edge:.78})
  }
 }
 for(let [j,[X,Y,b]]of [[357,211,.427],[484,228,.616],[536,125,.861],[607,302,.993],[636,407,1.21],[535,509,1.449],[355,575,1.683],[668,638,2.031]].entries()){
  let s=bell(t-b,.131)
  star(g,X,Y,(j<2?9:26)*s,.832,amber[1],.245)
  haze(g,X,Y,58,37,amber[0],.193*s)
 }
 const blueWing=sm(.151,1.023,t)
 for(let j=0;j<3;j++){
  const k=current-j*.016
  needle(g,dart,k,.281,blue[j],2.819-.86*j,.92,6*j,11.344,2.26*T)
  offshoots(g,dart,k,775,541+j,blue,.873,.811,.281)
 }
 splash(g,1198,201,483,(x+.053)*1.017,.761,blue,813,307,.673,-.453)
 const size=131+73*turn+121*rush
 const tilt=-.043-.517*bell(t-1.313,.546)+.261*turn+.481*rush
 const bank=-.43-2.593*sm(-1.07,-.117,x)+2.837*sm(.263,1.039,x)
 letter(g,X,Y,size,T,{yaw:bank,tilt,nod:-.206+.397*sin(t*6.467),flap:.374*cos(wave*.69)})
 const [P,Q]=[X-11*sin(tilt),Y+size*.127]
 jewel(g,P,Q,13+9*turn+8*rush,t,{tilt:.1})
 star(g,P,Q,12+13*hit,.831,blue[2],.491+t*.632)
 haze(g,X,Y,size*.768,size*.477,'#58bcff',.226+.133*turn)
 g.save();g.translate(-camera.x*.72,-camera.y*.65)
 pollen(g,T,[1672,941],671,amber,clear,1.531,.851)
 paperWind(g,t,796,226,1.173,.637+.268*lit,clear)
 flakes(g,-t,493,114,.391+.531*rush,blue,clear,-.917,1.512)
 g.restore()
}

export function flight(g,f){
 const fn=({f02:flightOfBirds})[f.name];if(!fn)return false
 fn(g,f);return true
}