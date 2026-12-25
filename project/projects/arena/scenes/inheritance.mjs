import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

import {refold} from './antiphon.mjs'
import {jewel} from './adamant.mjs'
import {cursive} from './parable.mjs'
const pearl=['#f1dcff','#fffefe','#9ae1ff','#fec8c1','#b7d8ff']
function colleagues(g,{x,t,T,a,u,camera}){
 const pulse=bell(x,.153),catchIt=sm(.226,1.17,t),open=sm(-1.44,-.22,x),give=sm(-.36,.018,x),page=sm(-.057,.28,x),release=sm(.14,1.292,x)
 const p=[[1677,211],[1411,110],[1173,131],[1122,258],[1054,421],[924,483],[870,462]]
 const drift=(X,Y)=>sm(.81,1.197,Math.hypot((X-441)/247,(Y-262)/241))*sm(.811,1.221,Math.hypot((X-1312)/249,(Y-267)/229))
 const k=t/1.134
 stroke(g,p,k,.47,1.92,.93,pearl,718,419)
 offshoots(g,p,k-.041,344,445,pearl,.73,1.33,.24)
 const lift=[[866,472],[857,398],[792,372],[715,416],[655,517],[662,619],[699,698]]
 const r=sm(-1.339,.023,x)
 const [X,Y]=point(lift,r)
 stroke(g,lift,r-.021,.314,1.26,.849*sm(-1.23,-.86,x)*sm(.13,-.04,x),pearl,689,275)
 const theLight=sm(-.13,.16,x)
 honey(g,X,Y,21,3,3,t,.852,.561,.533*catchIt*(1-give),pearl)
 jewel(g,X,Y,54*catchIt*(1-.48*give),t,{tilt:.214,angle:.117+.213*sin(t*1.861),al:1-page})
 haze(g,849,558,154,39,'#aadaff',.343*catchIt*(1-open),.128)
 for(let [j,[x1,y1]]of [[1385,182],[1346,251],[1308,486],[1311,600],[1537,821],[1208,584],[1149,547],[398,467],[308,371],[437,294],[500,322]].entries()){
  let s=bell(t-.196-.231*j,.163),z=j>=9?7:17
  star(g,x1,y1,z*s,.93,j<7?pearl[1]:amber[1],.47*T)
 }
 for(let j=0;j<3;j++){
  let edge=ellipse(692,699,98+56*j,57+21*j,.057,2.17*j,tau+2.17*j,71)
  let u=(t-1.214-j*.186)*.816
  stroke(g,edge,u,.47,2-.266*j,.929,amber,642+j,216)
 }
 const folio=[[454,808],[506,756],[561,706],[594,647],[678,632],[729,714],[596,769],[496,702],[524,627],[648,583],[696,693]]
 cursive(g,folio,(t-1.56)*.912,.523,T,16,22,.832,115)
 splash(g,699,693,387,(x+.023)*1.164,.933,pearl,918,416,.784,-.383)
 haze(g,696,684,317,143,'#fff7b9',pulse*.236)
 const crane=[[699,691],[636,561],[764,391],[889,266],[1004,173],[1228,107],[1481,35]]
 if(x>-.13){
  const l=sm(-.017,1.923,x)
  const [A,B]=point(crane,l)
  for(let j=0;j<3;j++){
   needle(g,crane,l-.025*j,.286,amber[j],2.69-.451*j,.839,9*j,8.14,T*2.21)
   offshoots(g,crane,l-.018*j,553,418+j,amber,.91,1.17,.319)
  }
  const fold=sm(.041,.68,x)
  const R=(143+79*fold)*page
  refold(g,A,B,R,T,fold,{heading:-.46-.39*fold+.83*release,tilt:-.179-.28*fold,nod:-.736+.63*fold,flap:.264*cos(t*7.64)})
  star(g,A,B,28*(1.-fold),page,pearl[1])
  haze(g,A,B,R*.611,R*.419,amber[0],.311)
  if(fold>.32)jewel(g,A-4,B+17,15*fold,t,{tilt:.16,al:.891})
 }
 g.save();g.translate(-camera.x*.917,-camera.y*.9)
 pollen(g,T,[1672,941],763,pearl,(x,y)=>drift(x,y)*sm(372,1331,x),-1.247,.869)
 pollen(g,T,[1672,941],713,amber,(x,y)=>drift(x,y)*sm(1331,372,x),1.043,.883)
 paperWind(g,t,778,174,1.17,.251+.35*page,drift)
 g.restore()
}

export function inheritance(g,f){
 const fn=({allianceB:colleagues})[f.name];if(!fn)return false
 fn(g,f);return true
}