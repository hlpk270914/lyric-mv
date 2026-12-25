import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

import {refold} from './antiphon.mjs'
// A sun low in the pass. The last words are a private thought. Nothing
// crosses the eyes, the lips or the sliver of sky between their foreheads.
function raceYou(g,{t,x,u,a,T}){
 // Dovetail the origami with the sisters' answer. Keep the exit velocities
 // nonzero so that the two strokes persist over the optical transition.
 t*=1.7736;x=t-2.725
 const skyX=783,skyY=841
 const rise=sm(-.13,1.671,t),open=sm(1.034,2.616,t),hour=sm(-.089,1.379,x)
 const flare=bell(x,.319)
 const mask=(x,y,d=0)=>sm(.707,1.196,Math.hypot((x-488)/207,(y-553)/206))*sm(.673,1.28,Math.hypot((x-1104)/191,(y-424)/178))*sm(.643,1.276,Math.hypot((x-766)/191,(y-211)/141))
 // Two bits of the old emblem, cast separately. Their first meeting
 // takes the bottom two corners and their next touch will start the race.
 const gold=[[15,763],[41,808],[131,856],[253,885],[339,863],[382,840],[417,789],[476,758],[609,771],[683,758],[759,653]]
 const green=[[1657,495],[1559,579],[1464,668],[1371,656],[1289,652],[1211,707],[1114,749],[1031,728],[871,719],[827,697],[759,653]]
 for(let j=0;j<2;j++){
  const path=j?green:gold,hue=j?jade:amber
  const k=(t-.044-.241*j)*.489
  const shine=sm(.141,.491,t)*sm(2.897,1.997,t)
  stroke(g,path,k,.411,1.713,.883*shine,hue,451+j,643)
  needle(g,path,k-.034,.376,hue[0],2.74,.617*shine,9,14,t*2)
  offshoots(g,path,k,507,167+j,hue,.872*shine,.541,.261)
  const wind=(x,y,d)=>mask(x,y,d)*sm(267,580,j?x:1672-x)
  pollen(g,T,[1672,941],374,hue,wind,j?-.73:.73,.717,412+j)
  paperWind(g,t,53+j,99,j?1.471:-1.628,.613,wind,hue)
 }
 for(let [i,[X,Y,s,k]]of [[373,846,17,.624],[322,505,7,.374],[648,548,9,.914],[623,297,13,1.11],[484,541,4.67,1.594],[590,503,4,1.657],[1377,656,16,1.33],[965,148,9,1.507],[1101,363,4.46,1.841],[1017,442,4,1.987],[1502,786,17,2.384]].entries()){
  let v=bell(t-k,.171)+.516*bell(x-.039*i,.227)
  let col=i<6?'#ffe0a1':'#edfff2'
  star(g,X,Y,s,.973*v,col,.07+t*.461)
  if(s>=7)haze(g,X,Y,116,76,col,v*.431)
 }
 const meet=[759,653]
 const clip=sm(1.632,2.14,t)*sm(3.907,3.279,t)
 const r=(11+56*sm(1.963,2.744,t)+164*hour)
 haze(g,...meet,113+155*flare,137,'#ffdeb0',.227*clip)
 haze(g,skyX,skyY,847,15,'#ffdeb4',.152+.317*flare)
 star(g,skyX,skyY,32+36*flare,.58,'#fff3ae',.63)
 star(g,...meet,15+19*flare,clip,'#ffefbc',.046)
 const turn=t*1.537
 for(let j of [0,1]){
  const p=ellipse(...meet,r*1.247,r*.511,(j?1:-1)*(.417+.36*open),turn,turn+tau)
  const c=j?jade:amber
  needle(g,p,.982,.789,c[0],1.726,clip*.927)
  offshoots(g,p,1-.19*j,248,319+j,c,.917*clip,.59,.617)
 }
 if(t>1.997){
  // One gold wing and one green wing turn away at the sound of the bow.
  for(let j of [0,1]){
   const ink=j?jade:amber
   const path=j?[[759,653],[911,697],[1032,773],[1161,784],[1514,913],[1774,859]]:[[759,653],[648,721],[513,811],[412,891],[247,939],[-111,807]]
   const k=sm(2.698,3.983,t)*(1.061+j*.014)
   const [x0,y0]=point(path,k)
   const X=x0+(j?1:-1)*(21+13*sm(2.039,2.712,t))*(1-k)
   const Y=y0+(j?1:-1)*13*(1-k)
   let size=94*sm(2.017,2.481,t)*sm(1,.819,k)
   refold(g,X,Y,size,t,1,{heading:j?.279:PI-.321,tilt:(j?.191:-.176)-.149*cos(t*4.1),flap:.337*sin(t*9.41),green:j,nod:.219})
   stroke(g,path,k,.462,.971,.851,ink,391+j,319)
   offshoots(g,path,k,743,931+j,ink,.913,.76,.417)
  }
 }
 if(x>-.124){
  splash(g,...meet,419,(x+.068)*.827,.372,amber,537,329,.48,.17)
  splash(g,...meet,537,(x-.032)*.936,.326,jade,558,655,.391,-.21)
  haze(g,...meet,473,6,'#fff3ae',.736*flare)
 }
}

export function challenge(g,f){
 const fn=({rivalsB:raceYou})[f.name];if(!fn)return false
 fn(g,f);return true
}