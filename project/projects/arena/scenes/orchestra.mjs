import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

// A self-similar disc with continuous Kepler-like shear. Near stars
// arrive later and swing forward as the normal tilts toward us.
export function galaxies(g,t,seed,x,y,r,tilt,rot,scale,strength,opt={}){
 if(r<4||strength<.018)return
 const {ink=jade,arms=3,N=2864,core=.4,mask=()=>1,fall=0,sweep=1,direction=-1,bend=.4}=opt
 const c=cos(rot),s=sin(rot)
 g.save();g.translate(x,y);g.rotate(rot);g.globalCompositeOperation='screen'
 for(let i=0;i<N;i++){
  const q=i*4.61551+seed,W=roll(q+1.21),step=roll(q+.632),k=roll(q+.433)
  const a=roll(q+.975),angle=i%arms*tau/arms,q1=roll(q+.847)
  const z=wrap(step+1-fall*(.74+.41*k))
  const u=.021+z**1.201
  const opening=sm(-.17,.067,sweep-u)
  if(opening<.01)continue
  const arm=angle+u**.59*7.54+(a-.5)*(.271+3.21*q1**4)
  const time=t*(.39+.79/(.31+u**1.54))
  const turn=(arm+time*.77+.53)*direction
  const radius=r*u*(.947+.128*k)
  const X=radius*cos(turn),Y=radius*tilt*sin(turn)+r*(W-.5)*(.012+q1*q1*.194)
  const size=scale*(.847+.68*sin(turn))*(.72+3.844*q1**15)
  const bright=(.65+.35*sin(t*(3+5*k)+i))*(.813+.37*sin(turn))*(.71+.29*k)
  const shade=strength*opening*bright*sm(1.02,.857,u)*sm(.01,.132,u)*mask(x+X*c-Y*s,y+Y*c+X*s)
  if(shade<.018)continue
  const hue=ink[i%ink.length],power=sat(shade)
  g.globalAlpha=power;g.fillStyle=hue
  if(i%11>7){
   const arc=turn-.024-.074*bend*W*W
   g.beginPath();g.moveTo(X,Y);g.lineTo(X+radius*(cos(arc)-cos(turn)),Y+radius*tilt*(sin(arc)-sin(turn)))
   g.strokeStyle=hue;g.lineWidth=.38+.657*size;g.stroke()
  }else if(i%14===8&&size>1.84){
   star(g,X,Y,size*3.3,power*.88,hue,t*.451+turn,.926)
  }else{
   g.beginPath();g.arc(X,Y,.63*size+.21,0,tau);g.fill()
  }
 }
 g.restore()
 if(core>.0){
  haze(g,x,y,.51*r*scale,.41*r*scale*tilt,ink[0],core*strength,rot)
  haze(g,x,y,.27*r,.153*r,ink[2],core*.62*strength,rot)
  star(g,x,y,(9+r*.073)*scale,strength*core,ink[4],t*.151-.13)
 }
}
export function orbitLines(g,t,seed,x,y,r,R,angle,travel,d,weight=1,hue=jade,proportion=.5){
 for(let i=0;i<3;i++){
  const h=(i%2?-1:1)*PI,arc=ellipse(x,y,r*(1+i*.081),R*(1+i*.029),angle+.028*i,h*.27,h*.27+h*2.11,94)
  const k=travel-.049*i
  stroke(g,arc,k,proportion,weight*(i?.943:1.873),d*.88,hue,seed+77*i,224)
  needle(g,arc,k-.023,.463,hue[i],weight*(1.33-.32*i),d*.682,4+i*2.51,13.46,t+.35*i)
 }
}
function observe(g,{t,x,T,a,u,camera}){
 const enter=sm(.1,1.25,t),snare=sm(-1.211,.13,x),release=sm(.91,2.811,x),peak=bell(x,.176)
 const X=1188+34*sin(t*1.121)-86*release,Y=403-96*snare+119*release
 const gate=sm(.465,1.677,t)*(1-.21*release)
 const room=(x,y)=>sm(.848,1.291,Math.hypot((x-534)/262,(y-315)/234))*sm(.7,1.77,Math.hypot((x-678)/82,(y-480)/142))
 const sky=(x,y)=>room(x,y)*(.32+.71*sm(646,936,x))
 const path=[[748,191],[789,174],[855,182],[982,193],[1231,251],[1358,414],[1106,522],[1024,353],[1136,418],[1065,509],[1226,472],[1428,366],[1731,266],[1851,151]]
 const f=.14+.263*sm(-.347,1.489,t)+.189*sm(1.241,2.556,t)+.117*sm(2.32,4.023,t)+.317*sm(3.831,5.611,t)
 const [bx,by]=point(path,f),[bx1,by1]=point(path,f+.01)
 const size=(96+52*sm(-.02,.514,t)-62*snare+81*release)*sm(-.21,-.014,t)
 const spin=-.42+.873*snare-.861*release
 const R=288+96*snare-181*release
 const dial1={x:X,y:Y,T:t,r:R,a:gate*.92,twist:spin,tilt:.451,key:2,spin:1.23,n:3,scale:1.06,dense:1.068}
 const colors=['#31efaa','#27c8ac','#96ffcf','#51bfee','#f6fff8']
 const point1=[[730,476],[819,539],[1006,555],[1140,472],[1187,375],[X,Y]]
 haze(g,X,Y,R*1.61,R*.501,'#15dc9e',.372*gate,-.13+.37*snare)
 stroke(g,point1,(t-.438)*1.155,.59,1.74,.92,jade,98,518)
 offshoots(g,point1,(t-.479)*1.132,493,71,jade,.79,.64,.31)
 star(g,716,459,6+12*bell(t-.57,.318),.861*enter,jade[1],spin)
 const rate=t*.934+.318*snare+.23*release
 const normal=-.513+.743*snare-.429*release
 galaxies(g,rate,87,X,Y,R*1.28,.243+.238*snare,normal,1,gate*1.188,{mask:room,arms:3,N:4875,ink:colors,core:.62,fall:snare*.36,sweep:sm(.539,2.05,t)*1.18})
 astrolabe(g,{...dial1,block:-1})
 orbitLines(g,t,651,X,Y,R*1.34,R*.292,normal,(t-1.238)*.457,gate,1.14,jade)
 if(t>2.11)orbitLines(g,t,744,X,Y,R*.916,R*.134,-normal-.26,(x+.18)*.614,gate,1.326,colors,.783)
 for(let j=0;j<3;j++){
  needle(g,path,f-j*.009,.238,amber[j+1],2.66-j*.831,.86,-3+7.45*j,33,t*.837)
  offshoots(g,path,f-j*.013,248,830+j,amber,.84,.423,.217)
 }
 star(g,bx,by,14+.087*size,.68,amber[2],.54*rate)
 const yaw=.44+2.39*sm(.68,1.44,t)-2.26*sm(2.18,2.72,t)-.67*sm(2.839,3.384,t)+.544*sin(t*1.619)
 letter(g,bx,by,size,t,{flap:.21*cos(5.71*t),yaw,tilt:.49*Math.atan2(by1-by,abs(bx1-bx)+1),nod:.19*sin(t*3.91)})
 astrolabe(g,{...dial1,block:1})
 splash(g,X,Y,439,sm(-.09,1.267,x),.79*sm(-.081,-.037,x)*sm(.983,.24,x),jade,731,431,.419,.48)
 haze(g,X,Y,461,46,jade[2],peak*.59,.164)
 star(g,X,Y,12+25*peak,gate*.9,jade[4],-.37)
 star(g,534,260,(peak+.69*bell(x-1.562,.142))*6.1,.8,jade[1],-.26)
 g.save();g.translate(-camera.x*.38,-camera.y*.76)
 pollen(g,T,[1672,941],817,colors,sky,1.153,.86)
 g.restore()
}

export function orchestra(g,f){
 const fn=({a01:observe})[f.name];if(!fn)return false
 fn(g,f);return true
}
