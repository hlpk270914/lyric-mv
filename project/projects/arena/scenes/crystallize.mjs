import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

import {jewel} from './adamant.mjs'
import {galaxies,orbitLines} from './orchestra.mjs'
const ice=['#8cc7ff','#cef3ff','#9ceaff','#d3bbfc','#fff8eb','#856de4']
const green=['#adfff4','#49ffc7','#69ddff','#96faa8','#c1ffff','#fffff9']
function borrow(g,{x,t,T,u,a,camera}){
 const catchIt=sm(.123,.961,t),hear=sm(.729,2.217,t),bloom=sm(-.181,.234,x),pulse=bell(x,.133)
 const line=sm(-.073,1.033,x),thought=sm(.08,1.374,x)
 const X=423+51*catchIt-113*hear,Y=496+46*catchIt-149*hear
 const r=186+168*hear,turn=.314*t-.247*hear
 const room=(x,y)=>sm(.827,1.327,Math.hypot((x-991)/283,(y-286)/291))*sm(.6,1.28,Math.hypot((x-426)/213,(y-655)/88))
 g.save()
 const field=catchIt*(1-line)
 haze(g,X,Y,252,184,'#3aa9fb',.249+.13*hear)
 orbitLines(g,t,441,X,Y,r,r*.37,-.343,(t+.117)*.596,.794*field,1.246,jade)
 galaxies(g,t*.653,244,X,Y,r*1.183,.463,-.379,.91,field*.969,{N:2762,ink:green,core:.23,mask:room,sweep:sm(-.16,1.64,t),fall:hear*.37})
 const size=(59+17*catchIt-39*hear)*(1-bloom)
 const rise=sm(.63,1.718,t)
 jewel(g,X,Y,size,t,{tilt:.096-.47*hear,angle:.23-.46*rise})
 star(g,X,Y,size*.373+61*pulse,.848,ice[3],turn)
 haze(g,X,Y,166,79,'#74fff8',.372*pulse+.13)
 for(let [j,[P,Q,k]]of [[1013,278,.591],[920,360,.753],[776,167,1.193],[1261,764,1.347],[372,549,1.533],[179,493,1.781],[311,647,2.038],[917,362,2.844],[1021,277,2.868]].entries()){
  const eye=j<2||j>6
  const f=bell(t-k,.18)
  star(g,P,Q,f*(eye?10:21),.82,ice[1],turn+.177)
  haze(g,P,Q,eye?31:47,eye?24:32,green[1],.313*f)
 }
 // A family of orbits unwinds. The two arms of every cell share vertices,
 // and the points survive the change from ellipse to translating rail.
 const source=(i,j,theta)=>{
   const a=1.5*i+cos(theta),b=1.73205*(j+.5*(abs(i)%2))+sin(theta)
   const d=Math.hypot(a,b),angle=Math.atan2(b,a)+turn
   const rr=(.187+.131*d)*r
   const A=X+rr*cos(angle),B=Y+rr*.437*sin(angle)-rr*.319*cos(angle)
   const q=sm(1.124+.076*d,2.267+.076*d,t)
   const xs=X+60*a+26*b,ys=Y+50*b-21*a
   const decay=sm(-.231,.673,x-.039*abs(b))
   const div=1-.049*b
   const hi=373+(89*(a+.416*b)+103*b)/div,lo=313+93*b/div
   const sx=mix(mix(A,xs,q),hi,decay),sy=mix(mix(B,ys,q),lo,decay)
   return [sx,sy,d]
 }
 g.globalCompositeOperation='screen'
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)for(let l=0;l<6;l++){
   if(l>2&&abs(i)!==4&&abs(j)!==4)continue
   const [ax,ay,delta]=source(i,j,l*PI/3)
   const next=source(i,j,(l+1)*PI/3)
   const k=423*i+23*j+l+618
   const on=sm(.416,1.437,t-.138*delta-.21*roll(k+.623))
   const bright=on*sm(7.31,3.687,delta)*room(ax,ay)*sm(788,474,ax)*sm(680,483,ay)
   if(bright<.002)continue
   const flex=sm(.861,2.162,t-.044*delta)
   const response=sm(-.592,.061,x-.088*i)
   let bx=mix(ax,next[0],flex),by=mix(ay,next[1],flex)
   const v=roll(k+.72),shine=bell(x-.069*delta+.174,.18)
   const col=(response>.79?green:ice)[(i*i+j*j+l)%6]
   if(flex>.04){
    const width=1.163+2.21*shine
    g.lineWidth=width;g.strokeStyle=col;g.globalAlpha=.911*bright*flex
    g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke()
    g.lineWidth=width*4;g.globalAlpha=.263*bright*flex;g.stroke()
   }
   g.globalAlpha=bright;g.fillStyle=col
   g.beginPath();g.arc(ax,ay,1.7+3.51*v*v+3.6*shine,0,tau);g.fill()
   if((i*i+j*j+l)%4===1)star(g,ax,ay,5+4*v+17*shine,bright,col,t*.54)
 }
 g.restore()
 splash(g,X,Y,468,(x+.011)*1.361,.753,green,726,3,.491,.707)
 const plane=[[-191,-178],[61,50],[303,265],[534,452],[786,631],[1039,822],[1417,1147]]
 for(let j=0;j<5;j++){
  const y=(j-2)*26,p=plane.map(([a,b],k)=>[a+y*(.16+.26*k),b-y*(.113+.327*k)])
  const v=.338+(x+.083)*.68-.035*j
  stroke(g,p,v,.47,2.517-.297*j,bloom*.916,green,521+j,349)
  needle(g,p,v,.683,green[(j+3)%6],2.147,j?.48*bloom:.92*bloom,11,9,2.13*t)
 }
 for(let [j,[P,Q]]of [[1018,273],[921,356]].entries())honey(g,P,Q,7,1,1,x+.673-.071*j,turn,.864,.324,green)
 g.save();g.translate(-.619*camera.x,-.52*camera.y)
 pollen(g,T,[1672,941],671,ice,room,1.143,.793)
 flakes(g,t,146,181,.487+.3*hear,ice,room,1.18,-.73)
 g.restore()
}

function nod(g,{t,T,x,u,a,camera}){
 const wake=sm(-.053,.832,t),glint=bell(x,.176),take=sm(-.527,.221,x),fade=sm(.361,1.614,x)
 const clear=(x,y)=>sm(.812,1.266,Math.hypot((x-631)/249,(y-423)/244))
 const match=sm(.614,1.826,t)
 // The straight line she lent to Astra carries a green reply.
 const spine=[[1801,731],[1639,661],[1198,478],[989,366],[831,292],[608,196],[224,42],[-74,-83]]
 for(let i=0;i<4;i++){
  let k=(t+.278)*.429-.014*i
  needle(g,spine,k,.38,green[i],2.31-.47*i,.764,4.31*i,4.712,1.87*t)
  offshoots(g,spine,k,678,633+i,green,.831,.993,.379)
 }
 const path=[[811,269],[876,278],[1093,311],[1243,413],[1248,535],[1366,567],[1571,539],[1798,460]]
 for(let i=0;i<4;i++){
  const k=(x+.071)*.86-.021*i
  needle(g,path,k,.448,ice[i],2.621-.571*i,.889,4.77*i,12,t*3.32)
  offshoots(g,path,k,531,122+i,ice,.817,1.26,.334)
 }
 honey(g,1251,476,61,4,2,1.19*t,-.24,.87,.476,green)
 honey(g,858,216,42,2,2,1.16*(t-.58),.21,.93,.384,green)
 for(let [X,Y,theta,r]of [[577,386,.179,22],[739,438,.37,18]]){
   const s=sm(.639,1.43,t-.04*theta)
   g.save()
   g.translate(X,Y);g.rotate(theta);g.scale(.89,1.16)
   const mask=new Path2D();mask.arc(0,0,r,0,tau);g.clip(mask)
   honey(g,0,0,10,2,2,x+.589,.09*t,.943,.496,green)
   g.restore()
   haze(g,X,Y,44,26,'#37eed7',.37*glint+.164*s*(1-fade),theta)
   star(g,X-9,Y+8,r*(.21+glint*.38),.86,green[4],.44+t*.17)
 }
 for(let [X,Y,k,r]of [[813,281,1.119,67],[788,351,1.473,29],[616,854,1.74,39],[312,872,2.174,62],[1427,686,2.384,54]]){
   const flash=bell(t-k,.146)
   star(g,X,Y,r*flash,.844,green[4],.32)
   haze(g,X,Y,r*3.19,r*1.63,green[0],.392*flash,.31)
 }
 const horizon=[[934,731],[1164,727],[1294,718],[1361,705],[1422,681],[1457,699],[1511,666],[1571,712],[1594,687],[1674,667]]
 stroke(g,horizon,(x-.14)*.992,.529,2.16,.846,amber,528,576)
 g.save();g.translate(-.716*camera.x,-.51*camera.y)
 pollen(g,T,[1672,941],711,amber,clear,.981,.763)
 flakes(g,-t,471,233,.641+.163*fade,ice,clear,.936,-.716)
 g.restore()
}

export function crystallize(g,f){
 const fn=({a04:borrow,c05:nod})[f.name];if(!fn)return false
 fn(g,f);return true
}