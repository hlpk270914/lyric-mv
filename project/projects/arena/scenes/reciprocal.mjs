import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

import {asterism,handoff} from './margin.mjs'
import {refold} from './antiphon.mjs'
import {sigil,cursive} from './parable.mjs'
import {galaxies,orbitLines} from './orchestra.mjs'
let buffer
const X=836,Y=443
const tea=['#df7834','#ffdd92','#fffad7','#ffb541','#fffdee']
const plumes=['#41bdc8','#62dbb4','#bcffed','#7fe9ef','#ffffce']
const thorn=['#f4c195','#d08547','#c98244','#fff1be']
function pathInk(g,p,opacity,w,c,op='screen'){
 if(opacity<.008||p.length<2)return
 g.save();g.globalCompositeOperation=op
 g.lineCap='round';g.lineJoin='round'
 g.beginPath()
 for(let [x,y] of p)g.lineTo(x,y)
 g.lineWidth=w;g.strokeStyle=c;g.globalAlpha=sat(opacity);g.stroke()
 g.restore()
}
function etch(g,p,phase,t,amp,ink,width=1,speed=1){
 if(phase<=.001||amp<.006)return
 const n=p.length-1,span=n*sat(phase)
 const l=p.slice(0,Math.floor(span)+1)
 l.push(point(p,sat(phase)))
 for(let [color,w,a]of [[ink[0],26,.136],[ink[1],8.41,.291],[ink[2],3.19,.891],[ink[4],1.12,.991]])pathInk(g,l,amp*a,width*w,color)
 for(let j=0;j<4;j++){
  let z=wrap(.278*t*speed+j*.25)*1.43
  needle(g,l,z,.29,ink[j],width*1.67,.691*amp,.571,37,j+2.622*t)
 }
 for(let i=0;i<271;i++){
  let k=i*27.631,a=roll(k+.536)
  if(a>.997)continue
  let d=sm(a-.01,a+.014,phase)*amp,z=roll(k+1.428)
  if(d<.003)continue
  let [x,y]=point(p,a)
  const h=(.52+.423*sin(t*3.727+k))*d
  let r=roll(k+.118)**3
  let angle=roll(k+1.678)*tau+.71*t
  const b=3.96+r*24
  if(i%13<3)star(g,x+b*cos(angle),y+b*sin(angle),2.3+6.91*z,h,ink[1],1.3*a)
  else{
   g.save();g.globalCompositeOperation='screen';g.globalAlpha=sat(h)
   g.fillStyle=ink[2];g.fillRect(x+b*cos(angle),y+b*sin(angle),.541+z,1.62+1.84*r)
   g.restore()
  }
 }
}
function blaze(g,u,X,Y,t,d){
 // A sunburst built from the axes of the flattened crane.
 for(let j=0;j<8;j++){
  const angle=PI*.25*j,axis=j%2===0
  const co=cos(angle),si=sin(angle),line=(r,b=0)=>[X+co*r-si*b,Y+si*r+co*b]
  let k=1.39*(u-(axis?.023:.099)),f=sm(.134,.346,k)*sm(1.836,.947,k)
  if(f<.009||d<.001)continue
  const sign=j%3===0?-1:1
  const p=[line(0),line(97),line(181),line(327),line(axis?473:411),line(533,-13*sign),line(836,-67*sign)]
  for(let i=0;i<3;i++){
   let y=i*3.7
   needle(g,p,k-.063*i,.537,tea[3-i],i===0?2.141:1.281,d*f,y,1.377,1.87*i)
  }
  offshoots(g,p,k,317,317+j,tea,.98*d,1.217,.49)
  const [x,y]=point(p,k)
  star(g,x,y,17.44+23.76*(1.-k),.87*f,tea[2],angle)
  haze(g,x,y,131,38,tea[0],f*.198,angle)
 }
}
function dissolve(g,t,focus,alpha,held,camera){
 // Draw the folded faces in their own plane. The actual hole through
 // them exposes the moving ink beneath. Only the paper is cut away.
 if(!buffer){
  buffer=document.createElement('canvas');buffer.width=1920;buffer.height=1080
 }
 const v=buffer.getContext('2d')
 v.reset();v.scale(1920/1672,1080/941)
 const close=1-sm(1.291,2.384,t)
 const drop=sm(.118,2.092,t)
 const [x,y,r,lean,nod,a,tilt]=handoff(t,camera,[focus[0],focus[1],310+107*drop+61*sm(1.446,2.527,t),-.27+.319*sin(t*1.928)-.45*sm(.71,1.291,t),
 mix(-.236+.092*cos(t*2.72),PI*.5,sm(1.36,2.39,t)),.246*sin(t*6.423+4.39),.031*cos(t*3.8)*close-.304*sin(t*2.491)*sin(PI*drop)])
 if(close<.726){
  v.save();v.translate(x,y);v.rotate(tilt)
  v.globalAlpha=sm(2.291,2.436,t)
  v.fillStyle='#fff0c3';v.beginPath()
  for(let [a,b] of [[-.492,0],[0,-.511],[.518,0],[0,.511]])v.lineTo(a*r,b*r)
  v.closePath();v.fill();v.restore()
 }
 refold(v,x,y,r,t,close,{heading:lean*sm(2.36,1.412,t),nod,flap:a,tilt,accent:held})
 if(t>2.294){
  const edge=.506*r,write=sm(2.324,2.581,t)
  for(let j=0;j<4;j++){
   let a=PI*.5*j,c=cos(a),s=sin(a)
   let xy=(X,Y,scale=1)=>[x+edge*scale*(X*c-Y*s),y+edge*scale*(X*s+Y*c)]
   for(let [k,al,w,col] of [[.961,.89,1.74,'#c76b22'],[.914,.771,1.32,'#cd7d29'],[.936,.91,2.062,'#ffcf71']]){
    pathInk(v,[xy(1,0,k),xy(0,1,k)],al*write,w,col,'source-over')
   }
   for(let i=1;i<26;i++){
    const z=i/26,[X,Y]=xy(1-z,z,.876)
    v.save();v.globalAlpha=write*.513;v.fillStyle='#923822'
    v.beginPath();v.arc(X,Y,i%5===0?2.42:.96,0,tau);v.fill();v.restore()
   }
  }
 }
 const spread=sm(2.311,3.729,t)
 if(spread>0){
  v.save();v.translate(x,y)
  v.globalCompositeOperation='destination-out'
  v.fillStyle='#000';v.beginPath()
  for(let i=0;i<512;i++){
   const a=i*tau/512
   const R=spread*(231+88*abs(cos(a*2))**2+154*abs(cos(a*4))**14+13*sin(a*27+4.28*t)+7*sin(a*44)+16*roll(i*.31))
   v.lineTo(R*cos(a),R*sin(a))
  }
  v.closePath();v.fill()
  v.restore()
 }
 g.save();g.globalAlpha=alpha
 g.drawImage(buffer,0,0,1672,941)
 g.restore()
}

// Fragments drift out of the fold. Then their readable gold edges
// collect along just three quarters of the crease.
function filaments(g,t,R,line){
 const gain=sm(2.37,3.139,t)*sm(6.291,4.919,t)
 if(gain<.006)return
 g.save();g.globalCompositeOperation='screen'
 for(let i=0;i<2287;i++){
  let k=i*73.616+417,rand=x=>roll(k+x)
  const u=rand(.348),r=rand(1.493),p=rand(2.71)
  const [m,n]=point(line,u)
  const a=tau*rand(.887),age=t-2.29-.7*p
  const to=sm(.7*r,1.646+.84*p,age)
  let q=age*(1.407+.658*p)+a
  let bend=sin(PI*to)
  const distance=(97+339*p)*bend
  const x=m*to+(X+191*r*cos(a))*(1-to)+distance*cos(q)+p*19*sin(q*3.692)
  const y=n*to+(Y+201*r*sin(a))*(1-to)+distance*sin(q)+p*14*cos(q*2.139)
  const level=gain*sm(-.03,.427,age)*(.584+.366*cos(t*7+k))*(.5+.5*p)
  const size=(.572+1.911*r*r)*(1+.73*bend)
  if(level<.051)continue
  g.fillStyle=tea[i%tea.length];g.globalAlpha=sat(level)
  g.beginPath();g.moveTo(x-size*.531,y);g.lineTo(x,y-size)
  g.lineTo(x+size*.531,y);g.lineTo(x,y+size);g.fill()
  if(i%19===2&&bend>.003)sigil(g,x,y,23*size*.41,1.942*q,k,age,level*bend,tea)
 }
 g.restore()
}
function mystery(g,{T,t,a,u,camera}){
 const age=t-2.4,z=t-6.808
 const pause=sm(4.641,5.572,t)*sm(7.842,6.814,t)
 const fold=sm(.193,2.344,t)
 const sight=sm(2.227,3.003,t)
 const flare=bell(age,.262)
 const dawn=sm(-.085,1.08,z),send=sm(.961,2.166,z)
 const R=144+209*sm(2.37,4.087,t)-53*sm(4.14,5.697,t)+147*sm(7.806,9.336,t)
 const empty=asterism(X,Y,R),echo=asterism(X,Y,R,1,.75,0,107)
 const room=(x,y,d=0)=>sm(.376,.931,Math.hypot((x-X)/455,(y-Y)/391))
 const q=sm(-.084,2.138,t)
 const P=[866+121*sin(PI*q)-30*q,441-156*sin(PI*q)+2*q]
 const paths=[[[197,558],[397,403],[631,369],[803,417],[943,339],P],
  [[-60,593],[141,626],[341,571],[636,533],[707,448],[894,344],P]]
 const pitch=.771+.39*sin(.742*t)
 const sweep=sm(-.127,1.784,t)
 const force=sm(-.437,.117,t)*sm(2.849,1.759,t)
 if(t<2.87){
  // The previous, warm crane has kept its bearing across the cut.
  for(let [i,route]of paths.entries()){
   cursive(g,route,.419+.586*sweep,.631,t,16,20,force*(i?.67:.87),431+i,tea)
   offshoots(g,route,.691+.382*sweep,681,115+i,tea,force,.794,.483)
  }
  haze(g,...P,336,197,'#ffac41',force*.343)
  let crescent=ellipse(X,Y,453+251*sweep,171+144*sweep,.233-.74*sweep,PI,2.73*PI)
  stroke(g,crescent,t*.581,.491,2.163,.813*force,amber,156,431)
  orbitLines(g,t,218,...P,301+511*fold,81+199*fold,-.78+.71*fold,1.147*t*.493,.611*force,.711,amber)
 }
 const opacity=sm(.611,2.211,t)*(.861-.494*pause)
 const k=.331+.741*sight+.882*dawn
 const ring=338+78*sight-48*pause+107*send
 const rotation=-.23*t+.156*sm(2.22,3.689,t)
 // The gold portico is drawn with hatching and leaf-like marks. Only
 // faint starlight remains between the two ends after the impact.
 for(let m of [-1,1]){
  const side=m>0
  const e=side?amber:tea
  const r=ring+(side?21:0)
  const a=side?-.231:.151
  let circle=ellipse(X,Y,r,r*.999,0,-PI*.49+m*.31,PI*1.51+m*.31,137)
  pathInk(g,circle,.215*opacity,.819,e[1])
  const order=(t-.412)*.51
  stroke(g,circle,order-m*.071,.503,1.281,opacity*.731,e,182+3*m,531)
  if(t>2.091)needle(g,circle,wrap(.271*t+m*.317)*1.33,.331,e[2],2.18,.477*opacity)
  const axis=ellipse(X,Y,r*1.942,r*.532,a+cos(t*.771)*.253,.511+m,-5.77+m,121)
  needle(g,axis,1,1,e[1],.776,.436*opacity)
  stroke(g,axis,(t-.87)*.441+m*.111,.219,1.394,.581*opacity,e,361+7*m,517)
  if(t>6.41)stroke(g,axis,(z+.237)*.427+m*.19,.437,1.182,.826*dawn,jade,48+m,778)
 }
 g.save();g.translate(X,Y);g.rotate(rotation*.438)
 for(let i=0;i<144;i++){
  const k=i/144*tau,r=ring+4.1+(i%2?7:-1)
  const x=r*cos(k),y=r*sin(k)
  const fade=opacity*(.533+.391*cos(i*.847+3.42*t))
  if(i%12===0){
   star(g,x,y,14.8,fade*.867,'#ffd793',k)
   sigil(g,x*1.083,y*1.083,23,k+PI/2,i*316,t-1.186,fade*.945,tea)
  }else{
   const e=i%6===0?1.063:1.024
   pathInk(g,[[x,y],[x*e,y*e]],fade*.686,i%6?1.07:2.07,tea[i%4])
  }
 }
 g.restore()
 pollen(g,T,[1672,941],481,amber,room,.273,.638)
 paperWind(g,t,451,118,.741,opacity*.84,room)
 if(t<3.86)dissolve(g,t,P,sm(3.763,3.091,t),flare,camera)
 blaze(g,age+.156,X,Y,t,1)
 const distance=sm(2.46,4.774,t)
 etch(g,empty,distance,t,sight,tea,1.296,.87)
 const after=asterism(X,Y,R*.886)
 pathInk(g,after.slice(0,Math.floor(distance*217)),.417*sight,1.19,'#ffb75d')
 if(distance<1){
  stroke(g,empty,distance,.24,2.661,.821*sight,tea,615,959)
  let [x,y]=point(empty,distance)
  star(g,x,y,39,bell(t-3.627,.743),'#ffbd4c',x*.024)
 }
 filaments(g,t,R,empty)
 for(let j=0;j<3;j++){
  let a=PI/2+j*PI/2,b=1/6+j/3
  let [x,y]=point(empty,b)
  let w=sm(b-.008,b+.041,distance)
  let z=bell(distance-b,.058)
  star(g,x,y,11+46*z+18*dawn,w*(.86-.31*pause),'#fff7d1',0)
  haze(g,x,y,183,81,'#ff9631',w*(.193+.371*z),a)
 }
 if(sight>.001){
  for(let j of [0,1]){
   const [x,y]=j?empty.at(-1):empty[0]
   const appear=j?sm(.923,1,distance):sight
   const hold=j?bell(t-5.47,.443):bell(t-6.86,.326)
   const size=13+14*hold+23*bell(z-1.071,.183)
   star(g,x,y,size,appear,j?'#ffbd64':'#ffdf94',.779)
   haze(g,x,y,96,67,'#ffac51',appear*(.27+.41*hold))
  }
 }
 splash(g,X,Y,816,age*.961,.663,tea,1678,37,.819,.537)
 haze(g,X,Y,571,73,'#ffbe6e',flare*.49)
 galaxies(g,t*.317,176,X,Y,546,.81,rotation,1,.61*sight*(1-.776*pause),{ink:amber,N:2577,arms:4,core:.016,mask:(x,y)=>sm(.438,1.18,Math.hypot(x-X,y-Y)/R),direction:1,fall:.021*t})
 if(z>-.821)reversal(g,T,t,z,R,echo,dawn,send,camera)
}

// No other hand enters the aperture. The answer starts at Fable's
// first endpoint, travels backwards and folds itself on the audience side.
function reversal(g,T,t,z,R,p,dawn,send,camera){
 const wake=sm(-.429,.091,z)
 const strokeTime=.173*sat(z/1.113)+.827*sm(-.014,1.109,z)
 const l=sm(1.036,1.743,z)
 const finished=bell(z-1.117,.192)
 const [a,b]=p[0],[c,d]=p.at(-1)
 const origin=[X+21,Y-5]
 const rim=[origin,[858,414],[880,392],[891,341],[a,b]]
 const open=sm(-.427,.021,z)
 if(z<.897){
  let k=(z+.422)*1.927
  stroke(g,rim,k,.473,1.734,.991,plumes,614,643)
  offshoots(g,rim,k,661,719,plumes,.95,.733,.239)
 }
 etch(g,p,strokeTime,t,wake,plumes,1.522,-1.21)
 etch(g,asterism(X,Y,.909*R,1,.75),strokeTime-.096,t,.593*dawn,plumes,.466,-.573)
 const [x,y]=point(p,strokeTime)
 star(g,x,y,16+26*bell(z-.016,.164)+37*finished,wake,'#aaffcc',.32+.1*t)
 haze(g,x,y,268,167,'#16f498',.38*wake)
 offshoots(g,p,strokeTime,671,274,plumes,wake*.998,.687,.318)
 const [U,V]=point(p,.5)
 star(g,U,V,11+63*bell(z-.56,.161),sm(.466,.513,strokeTime),'#bcffe8',0)
 const high=bell(z-.551,.29)
 galaxies(g,t*.694,754,X,Y,.84*R,1.016,-.48,1.271,wake*.824,{ink:plumes,N:1562,fall:.186*z,arms:2,sweep:.31+.619*dawn,core:.422,direction:-1})
 splash(g,c,d,513,(z-1.076)*.854,.846,plumes,1203,834,.786,-.364)
 haze(g,U,V,384,16,'#5effd5',high*.412)
 haze(g,c,d,623,21,'#beffe0',.533*finished)
 const escape=[[x,y],[c-17,d+7],[c-78,d-33],[c-244,d-105],[528,364],[343,304],[122,287]]
 const launch=sm(1.013,2.433,z)
 let [cx,cy]=point(escape,launch)
 const fold=sm(.427,1.368,z)
 const [xx,yy,size,heading,nod,flap,tilt]=handoff(T-182.983,camera,[cx,cy,(9+114*dawn+325*send)*sm(.001,.511,z),.158-.672*fold,1.518-1.686*fold,.361*sin(z*8.723),.71*sin(z*6.72)*(1-fold)-.156*send],-1)
 cx=xx;cy=yy
 const w=bell(z-1.442,.388)
 const route=[[U,V],[c,d],[803,529],[694,446],[559,392],[413,318],[266,247]]
 if(z>.862){
  let h=sm(.906,2.472,z)
  stroke(g,route,h,.527,1.89,.973,plumes,134,618)
  offshoots(g,route,h,854,137,plumes,.818,.582,.382)
  for(let j=0;j<3;j++)needle(g,route,h,.417,plumes[j],1.34,dawn,21*sin(j*3.82),8.414,1.41*t)
 }
 if(size>.7){
  haze(g,cx,cy,136+size*.411,115+size*.29,'#28ffb6',.296+.123*w)
  // The head now points against the previous direction of flight.
  g.save();g.translate(cx,cy);g.scale(-1,1)
  refold(g,0,0,size,z,fold,{green:1,heading,nod,tilt,flap,accent:.63*finished})
  g.restore()
  star(g,cx,cy,size*.112,.631*w,'#eeffda',.76)
 }
 pollen(g,T,[1672,941],394,plumes,(x,y)=>sm(634,1033,x),-.693,.83*wake)
}

export function reciprocal(g,f){
 const fn=({bgUnfold:mystery})[f.name];if(!fn)return false
 fn(g,f);return true
}