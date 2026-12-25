import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

function pause(g,{T,t,x,a,u,camera}){
 const exhale=sm(-.19,1.728,t),intake=sm(1.174,2.43,t),h=bell(t-1.689,.42)
 const room=(x,y)=>sm(.79,1.307,Math.hypot((x-846)/263,(y-331)/291))
 for(let sign of [-1,1]){
   const P=(x,y)=>[847+sign*x,y]
   const path=[P(893,84),P(776,193),P(693,303),P(514,328),P(583,404),P(782,432),P(627,543),P(466,619),P(319,741),P(196,789),P(0,854)]
   const k=sm(-.523,1.95,t)
   needle(g,path,k,.234,amber[0],.887,.537,-4.73,16,2.143*t)
   offshoots(g,path,k,388,184+sign,amber,.684,.639,.18)
   const [H,K]=point(path,k)
   haze(g,H,K,126,69,'#ff8653',.183*(1-intake))
   const route=[P(331,851),P(223,849),P(133,852),P(71,852),P(4,853)]
   stroke(g,route,t*.693,.69,1.21,.632,amber,186+sign,146)
 }
 for(let [i,[X,Y,q]]of [[1146,135,.156],[1034,453,.392],[661,456,.539],[761,361,.617],[946,361,.659],[838,634,1.134],[845,854,1.74]].entries()){
  const k=bell(t-q,.227)
  star(g,X,Y,(i===3||i===4?9:i===6?39:18)*k,.812,amber[2],.147)
  haze(g,X,Y,57,38,'#ffac73',k*.242)
 }
 haze(g,844,852,262+99*h,59,'#ff9231',.184+.253*h)
 haze(g,844,852,423,3.1,'#fff1c2',.517*exhale)
 const rise=[[843,854],[894,766],[830,642],[803,521],[745,432],[778,358],[856,294],[1006,317],[1068,219]]
 const f=(t-1.463)*.526
 needle(g,rise,f,.217,jade[2],1.42,.687)
 offshoots(g,rise,f,487,183,jade,.716,.512,.173)
 const [A,B]=point(rise,f)
 star(g,A,B,12*intake,.896,jade[1],-.537)
 g.save();g.translate(-.713*camera.x,-.716*camera.y)
 pollen(g,T,[1672,941],561,amber,room,.57,.764)
 paperWind(g,-t,446,147,.483,.621*(1-exhale),room)
 g.restore()
}
export function maestoso(g,f){
 const fn=({f04:pause})[f.name];if(!fn)return false
 fn(g,f);return true
}