import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

const ice=['#92d9ff','#d0fbff','#acaaff','#e8f1ff','#fffbed']
const mixed=['#7febe4','#f6d985','#b3baff','#fee1f5','#ffffff']
function bend(g,{x,t,T,a,u,camera}){
 const X=1470,Y=529,precise=sm(-.991,-.058,x),hit=bell(x,.152),hold=sm(-.16,.153,x)
 const throwOff=sm(-.051,1.141,x),close=sm(.83,2.24,x)
 const clear=(X,Y,d=0)=>sm(.86,1.47,Math.hypot((X-553)/267,(Y-321)/237))*sm(.373,1.,Math.hypot((X-1325)/226,(Y-560)/119))
 // Her eye flashes with the colour of the borrowed trajectory.
 for(let [X,Y,z,r] of [[737,268,.188,27],[711,305,.286,12],[579,309,.593,7],[677,351,.769,9],[299,608,1.507,18],[611,606,1.344,21],[702,794,1.809,22]]){
  const s=bell(t-z,.127)
  star(g,X,Y,r*(.42+.82*s),.129+.812*s,Y===351?jade[2]:ice[1],.093)
  haze(g,X,Y,r*3.571,r*1.692,jade[1],s*.284)
 }
 const p=[[782,-76],[931,39],[1031,141],[1138,236],[1301,312],[1434,397],[X,Y]]
 const travel=1+x*.738
 if(travel<1.77){
  for(let j=0;j<5;j++){
   const k=travel-.024*j
   needle(g,p,k,.586,jade[j],2.98-j*.53,.91,j*9,7.51+j,2.4*t)
   offshoots(g,p,k,366,482+j,jade,.714,1.38,.311)
  }
  const [P,Q]=point(p,travel)
  star(g,P,Q,24+15*a,.939*sm(.436,-.02,x),jade[1],-.321)
  haze(g,P,Q,64,121,'#2ee39c',.351*sm(.729,.067,x),-.417)
 }
 const edge=[[741,1030],[931,898],[1107,778],[1283,652],[X,Y]]
 const spine=[[1316,1053],[1389,825],[X,Y]]
 for(let [j,line] of [edge,spine].entries()){
  const k=sm(-.969,-.034,x)
  stroke(g,line,k,.638,1.74,.83*sm(-1.031,-.819,x)*sm(.58,-.017,x),ice,714+j,423)
  const r=[...line].reverse()
  stroke(g,r,(x+.036)*1.197,.69,1.98,.873,ice,718+j,436)
 }
 g.save()
 g.beginPath();g.moveTo(X,Y);g.lineTo(1828,659);g.lineTo(1915,1074);g.lineTo(663,1077);g.closePath();g.clip()
 honey(g,1223,793,34,10,7,T,-.386,-.68,.64*precise,ice,.46)
 honey(g,1438,701,61,7,7,t,.342,.77,.53*hold,mixed,.239)
 g.restore()
 // The incoming emerald ray is split once, at the index, then each
 // colour crosses a different face and travels off along its own normal.
 for(let j=0;j<4;j++){
  const k=(x+.016-j*.028)/2.103,d=96*j
  const line=[[X,Y],[1405-d*.71,797+d*.22],[1311-d*1.32,814+d*.33],
   [1275-d*1.13,664+d*.42],[1381-d*1.13,417+d*.33],[1457-d*.849,259+d*.114],[1549-d*.284,188-d*.13],[1644+d*.23,184-d*.177],[1754+d*.671,201-d*.124]]
  if(j===0)line.splice(2,2,[1467,823],[1574,711])
  const paint=[ice,amber,jade,['#ff86f7','#abdfff','#fae1ff','#a891ff','#fffff4']][j]
  for(let i=0;i<3;i++){
   needle(g,line,k-.018*i,.49,paint[i],3.127-i*.986,.841,6.39*i,13.4,t*2.19+j*1.73)
   offshoots(g,line,k-.021*i,463,657+11*j+i,paint,.751,1.147,.231)
  }
  let [P,Q]=point(line,k)
  star(g,P,Q,(15+12*a)*hold,.88,paint[1],.16+t*.273)
  haze(g,P,Q,126,75,paint[0],.348*hold)
 }
 star(g,X,Y,19+57*hit+12*precise,.63+.27*precise,'#fff7d9',.11)
 haze(g,X,Y,309,95,'#75ffe6',.411*hit+.159*precise,-.361)
 splash(g,X,Y,472,(x+.013)*.797,.878,ice,933,642,.781,-.214)
 irisStar(g,X,Y,78+133*throwOff,.76-.184*throwOff,ice[2],.371*hold*sm(1.249,.187,x),.972)
 g.save();g.translate(-camera.x*.917,-camera.y*.786)
 pollen(g,T,[1672,941],783,ice,clear,1.11,.932)
 flakes(g,t,773,214,.495+.417*throwOff,ice,clear,.893,-2.731+3.63*close)
 g.restore()
}

export function refract(g,f){
 const fn=({c03:bend})[f.name];if(!fn)return false
 fn(g,f);return true
}