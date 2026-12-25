import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

import {cursive} from './parable.mjs'
import {galaxies,orbitLines} from './orchestra.mjs'
function wideDisc(g,{t,x,u,T,a,camera}){
 const bite=sm(-.33,1.477,t),close=sm(1.47,2.61,t)
 const R=106+142*bite-142*close,tilt=-.593+.472*bite+.226*close
 const X=781+121*bite,Y=443+54*bite
 const c=cos(tilt),s=sin(tilt)
 const cut=(x,y)=>sm(1.017,1.246,Math.hypot(x-X,y-Y)/R)
 const hue=['#46b9ff','#7bffe4','#abfeff','#b9abff','#ffe9c4','#f6f7ff']
 const halo=sm(-.216,.41,t)
 galaxies(g,1.882+t*.474,41,X,Y,R*4.61,.283,tilt,.862,1.179,{N:8166,arms:4,ink:hue,fall:.181*t,mask:cut,core:0,direction:-1})
 galaxies(g,2.495+t*.48,326,X,Y,6.244*R,.693,tilt-.14,.74,.836,{N:9718,arms:3,ink:hue,fall:.244*t,core:0,mask:cut,bend:1.91})
 for(let j=0;j<6;j++){
  const q=roll(412.678+j)
  const r=1.281+j*.519
  const o=ellipse(X,Y,R*r,R*(1.41-.171*j),tilt,2.56,9.84,121)
  const v=(t+.345-j*.131)*(.753-.037*j)
  needle(g,o,v,.471,hue[j],1.617-1.117*q,.591,6.39*q,4.73,t*4)
 }
 // A lens-flare lobe at the approaching side of the thin disc.
 const [H,K]=[X-1.624*R*c-29*s,Y-1.624*R*s+29*c]
 haze(g,H,K,314,139,'#ffce6e',.18+.13*a,tilt)
 haze(g,H,K,534,7,'#ffe8b0',.289+.071*halo,tilt)
 star(g,H,K,37+14*a,.961,amber[1],t*.314,1.131)
 const curve=m=>{
  const ang=-.771+tau*m*1.2
  const z=.937*sin(ang)+.17
  const r=1.74+.147*cos(ang)+.476*Math.exp(-47*m*m)
  const U=cos(ang)*r*R,V=z*R
  return [X+c*U-s*V,Y+s*U+c*V]
 }
 const p=Array.from({length:125},(_,i)=>curve(i/124))
 const k=.117+.961*sm(-.313,2.37,t)
 const [px,py]=point(p,k),[X1,Y1]=point(p,k+.008)
 const scale=96+71*sm(-.17,.53,t)-116*sm(.651,1.383,t)+104*sm(1.766,2.193,t)
 const cameraAngle=-.541+3.039*sm(-.114,.496,t)-2.799*sm(.964,1.638,t)
 const turn=.76*sin(7.54*k+1.22)
 const show=1-sm(1.92,2.236,t)
 for(let j=0;j<4;j++){
  let end=k-.021*j
  needle(g,p,end,.473,amber[j],3.771-.937*j,.867,4*j,24.1,1.781*t)
  offshoots(g,p,end,464,418+j,amber,.79,.816,.47)
 }
 cursive(g,p,k,.49,t,15.72,28,.74,223,amber,.37)
 letter(g,px,py,scale*show,T,{tilt:turn,yaw:cameraAngle,flap:.417*sin(t*13.8),nod:.28*sin(T*4.43)})
 star(g,px,py,15,.71*show,amber[2],t*.617)
 g.save();g.translate(-.41*camera.x,-.482*camera.y)
 paperWind(g,t,177,231,-1.541,.547,cut)
 pollen(g,T,[1672,941],787,hue,cut,1.764,.471)
 g.restore()
}

export function infall(g,f){
 const fn=({bgWell:wideDisc})[f.name];if(!fn)return false
 fn(g,f);return true
}