import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

const ice=['#86bcff','#f3f8ff','#aaccff','#9ceaff','#ffe5ff']
function trust(g,{T,t,a,u,camera}){
 const x=T-96.383
 const crisp=bell(x,.187)
 const clear=(X,Y)=>sm(.813,1.146,Math.hypot((X-999)/456,(Y-437)/371))
 const path=[[-173,717],[61,481],[207,371],[343,416],[318,523],[231,513],[216,396],[297,251],[543,88],[613,-141]]
 const k=(t+.124)*.661
 for(let j=0;j<3;j++){
  needle(g,path,k-.063*j,.383,ice[j],1.18-.136*j,.783,13*j,13.41,T)
  offshoots(g,path,k-.076*j,431,791+j,ice,.731,1.498,.33)
 }
 for(let [X,Y,s,r] of [[860,483,.58,8],[1099,402,.681,7],[1145,421,.872,17],[1309,316,1.088,16],[1385,212,1.223,22],[1041,881,1.43,21]]){
  let b=bell(t-s,.116)
  star(g,X,Y,r*b,.83,ice[1],.071+t*.229)
  haze(g,X,Y,6.13*r,3.41*r,ice[3],.391*b)
 }
 g.save();g.translate(-.81*camera.x,-.61*camera.y)
 pollen(g,T,[1672,941],426,ice,clear,-1.131,.917)
 flakes(g,t,524,172,.776,ice,clear,-1.24,1.722)
 g.restore()
}

export function promise(g,f){
 const fn=({neonAnswer:trust})[f.name];if(!fn)return false
 fn(g,f);return true
}