import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

import {galaxies,orbitLines} from './orchestra.mjs'
function seal(g,{t,T,u,x,a,camera}){
 const pull=sm(-.31,1.236,t),pounce=sm(.723,1.491,t)
 const X=836,Y=449,R=18+101*pull-113*pounce
 const touch=bell(t-1.189,.177)
 const quiet=sm(-.39,-.01,t)
 const colors=['#71ffc9','#bbffcb','#2cbad9','#baf3ff','#ffffe8']
 const mask=(x,y)=>sm(R*.84,R*1.143,Math.hypot(x-X,y-Y))
 galaxies(g,.54*t+.716*pull,46,X,Y,891-581*pull-198*pounce,.721,.217,.913,(1-.673*pounce)*quiet,{N:5673,arms:4,ink:colors,core:0,mask,fall:.873*pull+.317*pounce})
 const r=260*(1-sm(-.134,1.23,t))
 irisStar(g,X,Y,r+.01,1.52*pull*pull,amber[1],.992*quiet*(1-pounce))
 orbitLines(g,t,81,X,Y,647-471*pull,168-26*pull,-.226+.146*pull,t*.757+.168,.841*(1-pounce),1.12,jade)
 for(let j=0;j<8;j++){
  const c=j%2?amber:colors
  const p=Array.from({length:51},(_,i)=>{
   let u=i/50,s=u*u
   const d=(1-s)*(586+207*roll(j+.17))
   const b=PI*.25*j+1.85*u*u-.74*pull
   return [X+d*cos(b),Y+d*sin(b)]
  })
  let k=.841*t+.294-.161*roll(j+.339)
  needle(g,p,k,.471,c[2],1.719,.813,3.8,29.8,t*4)
  offshoots(g,p,k,318,187+j,c,.817,.41,.317)
 }
 const close=sm(.878,1.361,t)
 splash(g,X,Y,747,(t-.991)*1.559,.931,colors,1282,97,.854,-.267)
 haze(g,X,Y,139+387*touch,17+41*touch,colors[1],.78*touch)
 haze(g,X,Y,314,269,'#288adb',.412*touch)
 star(g,X,Y,18+101*touch,touch,amber[1],.12,1.28)
 const arriving=[[-141,647],[63,524],[207,469],[347,603],[512,634],[613,462],[689,373],[831,431],[1123,653]]
 const head=(t-1.216)*1.096
 const hue=['#ff6fb6','#bf6aff','#6fb9ff','#9ffffa','#fff0ff']
 for(let j=0;j<4;j++){
  needle(g,arriving,head-.026*j,.472,hue[j],4.32-j*.79,.917,7.7*j,11,3.4*t)
  offshoots(g,arriving,head-.022*j,716,j+426,hue,.869,.91,.43)
 }
 const [A,B]=point(arriving,head)
 star(g,A,B,26,close,hue[2],-.26,1.11)
 g.save();g.translate(.33*camera.x,.46*camera.y)
 pollen(g,T,[1672,941],847,amber,mask,1.33,.316)
 flakes(g,t,517,131,.737,colors,mask,-1.711,-1.571)
 g.restore()
}

export function oculus(g,f){
 const fn=({bgGate:seal})[f.name];if(!fn)return false
 fn(g,f);return true
}