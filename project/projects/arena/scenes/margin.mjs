import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

import {refold} from './antiphon.mjs'
import {galaxies,orbitLines} from './orchestra.mjs'
import {cursive} from './parable.mjs'

// Every quotation uses exactly the same cusps as the moving fingertip,
// including the 90-degree silence to the right.
export function asterism(X,Y,r,a=0,b=.75,rot=0,n=216){
 return Array.from({length:n+1},(_,i)=>{
  const theta=PI*.25+tau*mix(a,b,i/n)
  const x=r*cos(theta)**3,y=-r*sin(theta)**3
  return [X+x*cos(rot)-y*sin(rot),Y+x*sin(rot)+y*cos(rot)]
 })
}
function quoin(g,X,Y,S,theta,t,al){
 g.save();g.translate(X,Y);g.rotate(theta)
 g.lineWidth=1.28
 for(let s of [-1,1]){
  g.beginPath();g.moveTo(-s*3,-S*.92);g.quadraticCurveTo(s*4,-S*.29,s*23,0)
  g.quadraticCurveTo(s*4,S*.23,s*1,S*.74)
  g.strokeStyle='#b97339';g.globalAlpha=.71*al;g.stroke()
  g.beginPath();g.moveTo(s*2,-S*.82);g.quadraticCurveTo(s*5,-S*.09,s*19,0)
  g.quadraticCurveTo(s*2,S*.16,s*1,S*.61)
  g.fillStyle=s>0?'#f5c475':'#7e3832';g.globalAlpha=.93*al;g.fill()
 }
 g.restore()
 star(g,X,Y,15,al*(.78+.195*sin(t*7+X)),'#fffacf',theta)
}
// The imprint is pressed into the vellum by the light. Glints travel
// back from the crease to the two ends. A missing side faces the text.
function caesura(g,{t,T,u,a}){
 const reset=sm(-.252,.422,t),X=542+311*(1-reset),Y=463-13*(1-reset),r=202+75*reset,k=sm(-.32,.441,t),alpha=.83+.17*k
 const light=134+733*t,after=sm(.322,2.181,t)
 const p=asterism(X,Y,r),p2=asterism(X,Y,r*.85)
 const carve=(p,w,col,a,dx=0,dy=0)=>{
  if(a<.01)return
  g.save();g.translate(dx,dy);g.globalAlpha=sat(a)
  g.beginPath();for(let q of p)g.lineTo(...q)
  g.strokeStyle=col;g.lineWidth=w;g.stroke();g.restore()
 }
 g.save();g.lineJoin='round';g.lineCap='round'
 const patina=g.createLinearGradient(X-r,Y+r*.353,X+r*.56,Y-.61*r)
 for(let [n,c]of [[0,'#561c2d'],[.168,'#b54d22'],[.338,'#dd9e44'],[.431,'#813c20'],[.719,'#83441e'],[1,'#7c2037']])patina.addColorStop(n,c)
 const metal=g.createLinearGradient(X,Y-r,X,Y+r)
 for(let [n,c]of [[0,'#dd9841'],[.136,'#fff7ca'],[.317,'#c88838'],[.473,'#f6ae36'],[.596,'#ffed8f'],[.861,'#b55d25'],[1,'#eead6b']])metal.addColorStop(n,c)
 // Oblique highlights retain the selvage and its paper fibres.
 carve(p,17,'#fff6cb',.7,2.3,1.8)
 carve(p,12.1,patina,.979)
 carve(p,7.1,metal,alpha,0,1.7)
 carve(p,1.6,'#fffcce',.93,1.5,2.41)
 carve(p2,1.7,'#824327',.893)
 carve(p2,1.1,'#fffecb',1,0,1.5)
 for(let i=0;i<828;i++){
  const n=i*47.383+23,u=roll(n)
  const q=asterism(X,Y,r*(1.094+.101*roll(n+.118)),.75*u,.75*u,0,1)[0]
  const [x,y]=q,z=roll(n+.44)
  const a=bell((x-light+y*.481)/216,1)
  const siz=.37+z*z*1.646
  if(i%14===2||z>.938){
   g.beginPath();g.moveTo(x,y-siz*2.7);g.lineTo(x+siz,y)
   g.lineTo(x,y+siz*2.7);g.lineTo(x-siz,y)
  }else{g.beginPath();g.arc(x,y,siz*.536,0,tau)}
  g.fillStyle=z>.93?'#8e431a':z>.63?'#c57717':'#a44825'
  g.globalAlpha=(.36+.49*z)*(.367+.633*k);g.fill()
  if(a>.07&&z>.673)star(g,x,y,5+9*z,a*.717,'#fffadb',-.32)
 }
 for(let [j,v]of [1/6,.5,5/6].entries()){
  const [x,y]=point(p,v),s=[0,-PI/2,PI][j]
  quoin(g,x,y,54,s,t,1)
  let sa=bell(t-.418-j*.533,.273)
  haze(g,x,y,167,68,'#ffe29a',.81*sa,s)
  star(g,x,y,41,sa,'#fffbd7',.13-.274*j)
 }
 g.restore()
 const pen=[p.at(-1),[X+163,634],[X+309,599],[943,565],[1105,566],[1217,536],[1241,498]]
 const [A,B]=p.at(-1),[C,D]=p[0]
 // The open ends are crowned with the same lozenges as the cover.
 quoin(g,A,B,28,-.782,t,.95)
 quoin(g,C,D,28,-2.357,t,.95)
 needle(g,p,(t+.294)*.827,.217,'#fffff2',4,.93)
 needle(g,p2,(t+.016)*.859,.417,'#ffeecc',1.552,.486)
 const passage=(t-.156)*.728
 stroke(g,pen,passage,.41,1.39,.91,amber,96,448)
 let angle=sm(1.213,2.784,t)
 for(let i=0;i<3;i++){
  const px=[1470,1379,1527][i],py=[773,813,611][i],lev=bell(t-1.46-i*.221,.216)
  star(g,px,py,19+28*angle,lev,'#fff9ce',.27+i)
 }
 pollen(g,T,[1672,941],286,amber,(x,y)=>sm(.78,1.361,Math.hypot((x-1063)/311,(y-432)/184)),.671,.772)
 paperWind(g,t,628,42,.66,.37,(x,y)=>sm(.61,1.211,Math.hypot((x-896)/811,(y-441)/409)))
}

// Reuse the physical painting, re-exposed like a memory. Start a little
// closer this time, from Astra's side. Her motion lives in the orbit.

// A change of focal plane cannot duplicate the same bird. For the
// duration of the exposure both passes include a single screen-space
// trajectory and the very same wing angle and pose.
export function handoff(t,camera,args,side=1){
 const {x,y,d,k}=camera
 const blend=sm(-.897,-.357,t)*sm(1.061,.321,t)
 if(blend<.00001)return args
 let A=1013-77*t-42*t*t,B=324-97*t+9*t*t,size=407+43*t
 let heading=-.296+.191*t,nod=-.203+.079*cos(4*t),flap=.197*sin(6.18*t+2.708)+.046,tilt=-.116-.235*t
 if(side<0){
  A=338-814*t-153*t*t;B=319-176*t+89*t*t;size=476+233*t
  heading=-.541+.126*t;tilt=-.171+.081*cos(5*t)
  nod=-.158-.125*t;flap=.313*sin(7.919*t-.717)
 }
 const U=(A-836)/k,V=(B-470.5)/k
 const want=[836+x+U*cos(d)+V*sin(d),470.5+y+V*cos(d)-U*sin(d),size/k,heading,nod,flap,tilt-d*side]
 return args.map((a,i)=>mix(a,want[i],blend))
}

function recollection(g,f){
 if(f.v!=='memory')return false
 const {t,x,T,u,a}=f
 const hold=sm(.191,2.797,t),d=sm(1.077,2.417,t),launch=sm(3.302,5.921,t)
 const wind=sm(2.473,3.496,t)
 const door=sm(.032,1.721,t)
 const gap=sm(.871,2.379,t)
 const path=[[593,651],[617,606],[677,523],[724,487],[819,458],[915,441],[987,416],[944,317],[808,301]]
 const guide=[[984,530],[956,576],[845,558],[840,512],[893,449],[1008,421],[1178,397]]
 const face=(x,y)=>sm(.67,1.228,Math.hypot((x-396)/238,(y-351)/201))*sm(.717,1.21,Math.hypot((x-1309)/211,(y-321)/221))
 const clock=1.592+t*.561
 const orbit={T:clock,x:891,y:437,r:186+51*door+26*launch,a:.347+.648*door,open:gap,spin:.67,twist:.817,tilt:.39,n:2,key:2}
 astrolabe(g,{...orbit,block:-1})
 const head=.018+.459*hold+.185*launch
 const [nx,ny]=point(path,head),glow=bell(x,.277)
 const [X,Y,size,heading,nod,flap,tilt]=handoff(T-174.1,f.camera,[nx,ny+8*cos(t*2.17),110+84*hold+154*launch,-.583+.19*hold+.146*launch,-.167,.177*sin(t*5.163)+.046,-.13+.163*d-.114*wind])
 const halo=asterism(842,451,232*door+23+197*launch)
 needle(g,halo,(t-.16)*.46,1.37,'#ffdd7d',1.48,.72*d)
 needle(g,halo,(t-2.463)*.434,.37,'#f7d281',1.53,wind)
 stroke(g,guide,(t+.09)*.552,.637,1.533,.973,jade,623,557)
 stroke(g,guide,(t-1.241)*.491,.589,1.237,.84,jade,316,633)
 stroke(g,path,head,.276,1.983,.91,amber,631,591)
 orbitLines(g,clock,130,863,437,347,187,-.538+.36*gap,(t-.31)*.397,.716*door,.724,jade)
 haze(g,X,Y,132+.39*size,157,'#ffb531',.19+.163*d+.071*glow)
 refold(g,X,Y,size,t,1,{heading,nod,flap,tilt,accent:glow})
 astrolabe(g,{...orbit,block:1})
 // The paper holds on the inward facing seam. Its loose thread
 // passes Astra without her having to touch it.
 const trail=[pvt(X,Y),[845,468],[879,421],[936,365],[1041,379],[1120,483],[1044,579],[994,550],[984,531]]
 function pvt(x,y){return [x+39,y-41]}
 const h=sm(2.616,4.487,t)
 if(t>2.579)cursive(g,trail,h*1.193,.371,T,13,16,.873,185,amber)
 for(let [j,[A,B]] of [[620,637],[982,532],[422,341],[1286,308],[507,168],[1205,164],[1271,682],[344,747]].entries()){
  const lift=bell(t-.329-j*.622,.316),angle=.18+.086*T
  const r=(j===1?.521*gap:j===0?.476*(1-d):.09)+.816*lift
  star(g,A,B,j===2||j===3?7:21,r,j===1||j===3||j===5||j===6?'#a2ffe4':'#ffdc88',angle)
  if(j<2)haze(g,A,B,146,96,j?'#59ffd7':'#ffb541',r*.423)
 }
 haze(g,841,472,431,141,'#ffcf9b',glow*.34)
 pollen(g,T,[1672,941],462,amber,face,.573,.773)
 pollen(g,T,[1672,941],316,jade,(x,y)=>face(x,y)*sm(571,1161,x),-.391,.773)
 paperWind(g,t,411,126,.673,.829,face)
 return true
}

export function margin(g,f){
 const fn=({palimpsest:caesura,oldFriendB:f.v==='memory'?recollection:null})[f.name];if(!fn)return false
 fn(g,f);return true
}