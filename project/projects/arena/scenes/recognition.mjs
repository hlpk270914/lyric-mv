import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

import {refold} from './antiphon.mjs'
import {asterism,handoff} from './margin.mjs'
import {galaxies,orbitLines} from './orchestra.mjs'
function witness(g,f){
 const {t,T,a,x,u,camera}=f
 const h=sm(.04,1.872,t),watch=sm(.168,1.436,t),answer=sm(-.397,.527,x)
 const beat=bell(x,.273)
 const depart=sm(.51,1.727,x)
 const inSky=(X,Y,d=0)=>sm(647,398,X)*sm(.487,1.031,Math.hypot((X-307)/334,(Y-546)/191))
 // In front of her, the crane is already moving out of frame. It
 // crosses the iris much more slowly, with a reversed highlight.
 if(t<1.181){
  let [A,B,size,heading,nod,flap,tilt]=handoff(t,camera,[304-864*t,323-107*t,468+231*t,-.27,-.26,.37*cos(8.36*t),-.164],-1)
  const path=[[880,462],[736,426],[591,373],[351,332],[162,278],[12,249],[-293,201]]
  const trail=sm(-.852,.842,t)
  stroke(g,path,trail,.437,1.63,sm(1.164,.344,t),jade,318,616)
  haze(g,A,B,316,168,'#52ffc1',.286)
  g.save();g.translate(A,B);g.scale(-1,1)
  refold(g,0,0,size,t,1,{green:1,heading,nod,flap,tilt})
  g.restore()
 }
 // Follow the lower lid and never touch the contour or the lashes.
 const wake=sm(-.36,.97,t)*sm(3.79,1.523,t)
 const route=[[967,346],[961,343],[946,335],[931,331],[919,331],[898,333]]
 const l=sm(.061,2.91,t),[bx,by]=point(route,l)
 const reflected=asterism(936,338,35,0,1,-.423)
 g.save()
 g.beginPath()
 g.moveTo(905,395);g.bezierCurveTo(905,347,913,293,942,293)
 g.bezierCurveTo(977,277,976,334,939,379);g.closePath();g.clip()
 needle(g,reflected,h,.697,'#ffd873',1.148,.51*wake)
 needle(g,reflected,l+.23,.34,'#86ffc4',1.362,.832*wake)
 const r=8+17*wake
 g.save();g.translate(bx,by);g.scale(-1,1)
 // Restrained enough to live inside the painted catchlight.
 g.globalCompositeOperation='screen'
 refold(g,0,0,r,t,.98,{green:1,heading:-.53,nod:-.134,flap:.327*cos(t*6.7),tilt:.202})
 g.restore()
 star(g,bx+1.3,by-1.7,5+8*beat,wake,'#fffef3',-.28)
 g.restore()
 const lash=[[1052,333],[1027,352],[973,374],[927,389],[908,397]]
 stroke(g,lash,(t-.641)*.479,.261,.783,.473,jade,127,64)
 haze(g,933,335,153,109,'#6affe0',.107*wake+.118*beat)
 const world=ellipse(313,188,636,214,-.383,.771,3.777)
 const eye=sm(-.583,1.621,t)
 stroke(g,world,eye*1.191,.534,1.427,.91,jade,316,441)
 galaxies(g,t*.391,592,103,202,592,.384,-.55,.981,.589,{ink:jade,N:1948,core:.0,mask:inSky,arms:3,bend:.446})
 const page=[[209,71],[176,139],[189,218],[263,279],[348,272],[389,216],[336,181],[231,229],[82,375],[-101,446]]
 stroke(g,page,(t-.221)*.276,.411,1.087,.673,amber,911,471)
 const far=[[119,856],[245,872],[423,841],[517,817],[581,851],[702,917]]
 stroke(g,far,(t-1.771)*.326,.521,1.181,.731,jade,617,283)
 const sky=(X,Y)=>inSky(X,Y)*sm(3.381,1.617,t)+sm(3.27,4.421,t)*sm(681,518,X)
 paperWind(g,T,317,51,-.26,.441,sky,jade)
 pollen(g,T,[1672,941],451,jade,inSky,-.252,.773,871)
 pollen(g,T,[1672,941],398,amber,(x,y)=>sm(947,1443,x)+.413*inSky(x,y),.327,.637,372)
 for(let [j,[a,b]] of [[608,104],[718,677],[828,454],[928,318],[1121,159],[1237,516],[1363,687],[1574,367]].entries()){
  const w=bell(t-.47-j*.543,.296)
  star(g,a,b,j===3?11:j===1?8:14,w*.739,j%2?'#fff1cd':'#aaffe6',j)
 }
 const pull=sm(1.516,3.57,x)
 if(pull>.001){
  let z=[[1697,212],[1516,365],[1244,413],[1108,557],[1199,766],[1438,707],[1719,631]]
  stroke(g,z,pull,.318,1.723,.772,jade,529,971)
  needle(g,z,pull,.431,'#ffe1b3',1.117,.781,9,16,t*2.19)
 }
}
export function recognition(g,f){
 const fn=({a05:witness})[f.name];if(!fn)return false
 fn(g,f);return true
}