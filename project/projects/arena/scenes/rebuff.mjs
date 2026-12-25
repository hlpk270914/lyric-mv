import {jewel} from './adamant.mjs'
import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

const ice=['#89caff','#f9fafc','#abceff','#b4ecff','#e2dfff']
const neon=['#ff7adc','#ffeefb','#8bdfff','#94faff','#fcdeff']
function first(g,{x,t,T,a,u,camera}){
 const X=1340,Y=418
 const strike=bell(x,.137),late=sm(.252,.864,x),near=sm(-.281,.027,x)
 const fail=sm(.407,.936,x),frost=sm(.714,1.32,x)
 const protect=(X,Y,d)=>sm(.718,1.208,Math.hypot((X-474)/204,(Y-473)/177))*sm(.58,.91,Math.hypot((X-1132)/264,(Y-472)/106))
 // A charge crosses the three metal stitches of the sleeve; the
 // white dot moves the last eight pixels in the opposite direction.
 const incoming=[[-135,364],[111,431],[279,593],[327,788],[555,811],[713,603],[834,531],[872,495],[1043,456],[1186,433],[X,Y]]
 const lead=1+x*1.638
 for(let i=0;i<3;i++){
  const k=lead-.023*i
  needle(g,incoming,k,.452,neon[(i+2)%5],2.88-i*.917,.819,2.7*i,13.871,T*9.17)
  offshoots(g,incoming,k,594,318+i,neon,.91,1.21,.207)
 }
 star(g,X+9*(1-near),Y-2,16+64*strike+13*near,1-fail,'#ffedc2',.31+.39*x)
 haze(g,X,Y,537,39,'#fce3c7',.568*strike+.086*near,-.131)
 haze(g,X,Y,246,192,'#ff84ed',(.237+.13*a)*near*(1-fail))
 star(g,494,465,12*strike,.788*strike,amber[1],.41)
 star(g,876,493,12*bell(x+.209,.136),.83,neon[1],.35)
 for(let j=0;j<4;j++){
  let unfold=sm(-.071+j*.067,.446+j*.097,x)
  let k=(x+.041-j*.047)*1.42
  let p=ellipse(X,Y,316+(1-j)*49,183+j*31,-.414+j*.773,.12,6.42,84)
  if(j!==2)stroke(g,p,k,.471,1.22,.81*(1-late),j===3?neon:amber,418+j,377)
  irisStar(g,X,Y,17+192*unfold+19*j,-.041,amber[j],.586*unfold*(1-fail),.88)
 }
 splash(g,X,Y,527,(x+.022)*1.261,.89,amber,845,271,.927,-.13)
 if(x>.157){
  // Cracks turn against the direction of flight. All vertices persist
  // for the duration of this shot. A fracture does not re-randomize.
  for(let j=0;j<24;j++){
   let angle=.783+j*tau/24,dx=cos(angle),dy=sin(angle)
   if(dx<-.53&&dy>-.21)continue
   let R=267+314*roll(5.917*j+1.15)
   let k=(x-.21-.326*roll(j+.931))/.58
   let p=Array.from({length:10},(_,i)=>{
    let d=i/9,b=d*R,z=(roll(573*j+41*i+.162)-.5)*d*61
    return [X+b*dx+z*dy,Y+b*dy-z*dx]
   })
   needle(g,p,k,.793,ice[j%5],.82+.814*roll(j+.744),.817*late)
   if(j%3===1){
    const b=p.slice(2,7).map(([X,Y],i)=>[X+dy*i*17,Y-dx*i*17])
    needle(g,b,k-.236,.71,ice[3],.741,.76*late)
   }
   offshoots(g,p,k,73,642+j,ice,.68*late,.619,.321)
  }
  // An expanding dark centre consumes the one bright pinprick.
  let r=51*fail+63*frost
  if(r>.1){
   g.save();g.translate(X,Y);g.scale(r,r)
   const sh=g.createRadialGradient(0,0,0,0,0,1)
   sh.addColorStop(0,'#08041b');sh.addColorStop(.36,'#110824ed');sh.addColorStop(.53,'#0d0b2db9');sh.addColorStop(1,'#03031900')
   g.fillStyle=sh;g.fillRect(-1,-1,2,2);g.restore()
   irisStar(g,X,Y,r*.673,.061,ice[2],.513*fail)
   for(let j=0;j<3;j++){
    const circ=ellipse(X,Y,32+j*13,20+7*j,1.763-.33*j,-.35+j,6.211+j)
    stroke(g,circ,(x-.42-.04*j)*1.051,.447,1.26,.79*fail,ice,218+j,163)
   }
  }
 }
 g.save();g.translate(-camera.x*.718,-camera.y*.72)
 pollen(g,T,[1672,941],731,amber,protect,1.031,.91*(1-frost))
 pollen(g,T,[1672,941],334,ice,protect,-1.882,fail*.735)
 flakes(g,t,866,161,.48+.452*frost,ice,protect,1.199,-2.38)
 g.restore()
}

function decision(g,{x,t,T,a,u,camera}){
 const flash=bell(x,.163),fall=sm(-.03,.711,x),draw=sm(-1.639,-.79,x),blink=bell(x+.849,.194)
 const X=288+31*sm(-2.13,-.07,x),Y=626-167*draw+14*sin(3.84*t)
 const protect=(X,Y,d)=>sm(.824,1.17,Math.hypot((X-1129)/248,(Y-495)/269))*sm(.71,1.09,Math.hypot((X-261)/216,(Y-691)/152))
 const back=[[411,131],[392,196],[331,302],[272,431],[210,533],[188,663],[246,698],[X,Y]]
 stroke(g,back,t*.661,.518,1.43,.884,neon,217,427)
 for(let [X,Y,t0,z]of [[1037,469,.417,10],[1211,519,.594,11],[1369,365,.762,27],[1312,415,.884,12],[786,481,1.162,24],[1141,752,1.852,16]]){
  const v=bell(t-t0,.152)
  star(g,X,Y,z*v,.88,ice[1],.076)
  haze(g,X,Y,z*5,z*4,'#70c7ff',.21*v)
 }
 haze(g,390,143,321,128,neon[0],.35*bell(t-.345,.133))
 for(let i=0;i<3;i++){
  const q=t-.41-i*.084,l=1.12-.218*i
  const edge=ellipse(X,Y,169*l,42*l,.217-.457*i,1.159*i,tau+1.159*i)
  stroke(g,edge,q*.698,.394,1.672,.819,ice,765+i,232)
 }
 honey(g,X,Y,38,6,4,t,-.841,.713,.487*draw*(1-fall),ice)
 for(let j=0;j<6;j++){
  let n=j*PI/3+.341*T
  const A=X+cos(n)*162,B=Y+sin(n)*85
  const p=[[A,B],[.43*A+.57*X,.43*B+.57*Y],[X,Y]]
  stroke(g,p,(t-.51-.057*j)*1.046,.55,.979,.91,ice,919+j,76)
 }
 const amp=sm(-1.617,-.812,x)
 jewel(g,X,Y,amp*(56+13*flash),t,{al:amp,throwAt:sat((x+.027)/.755),angle:.144*sin(t*3)})
 splash(g,X,Y,516,(x+.06)*1.261,.852,ice,813,472,.969,.14)
 haze(g,X,Y,306,169,'#739bff',.238*draw+.38*flash)
 haze(g,289,702,184,74,'#7dfaff',.337*draw*(1-.89*fall),-.31)
 g.save();g.translate(-camera.x*.891,-camera.y*.799)
 pollen(g,T,[1672,941],541,ice,protect,-1.22,.843)
 flakes(g,t,414,123,.557+.216*draw,ice,protect,1.15,-1.26)
 g.restore()
}
export function rebuff(g,f){
 const fn=({n03b:first,c04:decision})[f.name];if(!fn)return false
 fn(g,f);return true
}