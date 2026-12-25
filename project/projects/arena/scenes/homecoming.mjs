import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

import {cursive} from './parable.mjs'
import {galaxies,orbitLines} from './orchestra.mjs'
function returning(g,{t,x,T,u,a,camera}){
 const arrival=sm(-2.297,-.059,x),rest=sm(-.17,.961,x),peak=bell(x,.174),fade=sm(.181,1.983,x)
 const clear=(X,Y)=>sm(.817,1.198,Math.hypot((X-484)/224,(Y-323)/293))*(1-.97*sm(1.48,2.577,t)*sm(1.261,.894,Math.hypot((X-1186)/297,(Y-246)/153)))
 const arc=[[1784,696],[1553,628],[1312,507],[1083,414],[1051,236],[1237,113],[1407,236],[1376,386],[1224,431],[1144,551],[1243,648]]
 const k=.182+.363*sm(-.36,1.242,t)+.263*sm(.991,2.026,t)+.192*sm(1.798,2.769,t)
 const [X,Y]=point(arc,k)
 const rate=k+.173*sm(-.031,.964,x)
 const hour=1-sm(1.237,2.453,t)
 const size=157-67*sm(0,.983,t)+133*sm(1.441,2.88,t)
 const cold=['#53ffbe','#63d2dd','#e2fff7','#c1e5ff','#8ef1d3']
 const open=sm(-.254,.347,t)
 if(hour>.001){
  galaxies(g,t*.912,367,1231,278,293,.364,-.171-.54*arrival,.741,hour*.837,{N:1846,arms:3,fall:arrival*.319,mask:clear,core:.181,ink:cold})
  orbitLines(g,t,377,1231,277,212,177,-.32,t*.79+.273,hour,1,cold,.616)
 }
 for(let j=0;j<3;j++){
  let u=rate-j*.016
  needle(g,arc,u,.192,amber[j],2.97-.836*j,.81*(1-rest),5.64*j,11,t*5)
  offshoots(g,arc,u,371,148+j,amber,.873*(1-rest),.213+.846*hour,.19)
 }
 if(t<3.16)cursive(g,arc,rate+.066*rest,.223,T,13.6,25,.861*(1-rest),11,amber,.374)
 const bank=2.571-2.961*sm(.331,1.314,t)+3.26*sm(1.4,2.299,t)-.521*rest
 const turn=.516*hour-.077-.212*sin(3*t)*(1-rest)
 const flap=(.436*sin(10*t)+.17)*(1-rest)-.11*rest
 const wing=1-.067*sm(.36,2.56,x)
 haze(g,1227,665,208,75,'#ffac5c',.36*arrival+.16*peak-.243*fade)
 if(rest>.018){
  g.save()
  g.translate(1249,686);g.rotate(-.069);g.scale(1,.164)
  const under=g.createRadialGradient(0,0,0,0,0,66)
  under.addColorStop(0,'#8f416b');under.addColorStop(1,'#8f416b00')
  g.globalAlpha=.619*rest;g.fillStyle=under;g.fillRect(-75,-75,150,150)
  g.restore()
 }
 letter(g,X,Y+6.8*rest,size,T,{yaw:bank,tilt:turn,nod:-.087+.219*sin(t*4.311)*(1-rest),flap,fold:wing,trail:.42-.34*rest,weight:.92})
 splash(g,1225,673,256,(x+.019)*.97,.643,amber,418,84,.261,-.18)
 star(g,1228,667,5+25*peak,.91*arrival,amber[2],t*.381)
 haze(g,1221,629,106,81,'#ffb968',.293*peak+.117*(1-fade))
 for(let [X,Y,q]of [[683,443,.371],[662,158,.852],[541,344,1.49],[467,311,1.732],[446,299,2.78],[1252,621,2.526],[1401,622,2.636],[1344,642,2.74]]){
  let r=bell(t-q,.172),eye=X<581
  star(g,X,Y,r*(eye?8:18),.694,amber[2],.321)
  haze(g,X,Y,41,27,eye?jade[1]:amber[0],.219*r)
 }
 for(let i=0;i<169;i++){
  const seed=roll(i*38+.431),d=roll(i*2.84+.97)
  const w=(x-.42-.874*seed)*.81
  if(w<0||w>=1)continue
  let X=1267-112*seed+w*(243*d-106),Y=609-57*d-132*w
  star(g,X,Y,1.88+d,sm(.017,.184,w)*sm(.94,.19,w),amber[i%5],w*.42)
 }
 g.save();g.translate(-.62*camera.x,-.49*camera.y)
 pollen(g,T,[1672,941],627,amber,clear,.793,.79)
 paperWind(g,-t,841,186,-.671,.67-.262*rest,clear)
 g.restore()
}

export function homecoming(g,f){
 const fn=({f03b:returning})[f.name];if(!fn)return false
 fn(g,f);return true
}