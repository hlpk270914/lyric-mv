// 拨弦上的晶格线与折射光，所有坐标均在原画的空间内。
// Paths follow the contours in the painted layout. Time is absolute per cut,
// so a still, a single re-rendered frame and a long run have the same lights.
import {PI,tau,sm,mix,abs,sat,max,min,bell,cos,sin} from './atelier.mjs'
export const roll=n=>{let a=sin(n*13.7219)*18807.7341021;return a-Math.floor(a)}
export const wrap=x=>x-Math.floor(x)
export function star(g,x,y,r,amount,ink='#ffedc1',turn=0,stretch=1.31){
 if(amount<.008||r<.02)return
 g.save();g.translate(x,y);g.rotate(turn)
 g.globalCompositeOperation='screen'
 const z=r*1.42+1
 const b=g.createRadialGradient(0,0,0,0,0,z)
 b.addColorStop(0,ink);b.addColorStop(.121,ink+'7e');b.addColorStop(.31,ink+'28');b.addColorStop(1,ink+'00')
 g.fillStyle=b;g.globalAlpha=sat(amount*.58);g.fillRect(-z,-z,2*z,2*z)
 g.globalAlpha=sat(amount);g.fillStyle=ink
 const h=r*stretch,w=r*.089
 g.beginPath();g.moveTo(0,-h);g.bezierCurveTo(w*.49,-w,w,-w*.61,r,0);g.bezierCurveTo(w,w*.61,w*.49,w,0,h);g.bezierCurveTo(-w*.49,w,-w,w*.61,-r,0);g.bezierCurveTo(-w,-w*.61,-w*.49,-w,0,-h);g.fill()
 g.fillStyle='#fffff8';g.beginPath();g.arc(0,0,w+.19,0,tau);g.fill()
 g.restore()
}
export function haze(g,x,y,rx,ry,c,a,w=0){
 if(a<.004||rx<=0||ry<=0)return
 g.save();g.translate(x,y);g.rotate(w);g.scale(rx,ry)
 let s=g.createRadialGradient(0,0,0,0,0,1)
 s.addColorStop(0,c);s.addColorStop(.27,c+'73');s.addColorStop(.64,c+'1c');s.addColorStop(1,c+'00')
 g.globalCompositeOperation='screen';g.globalAlpha=sat(a)
 g.fillStyle=s;g.fillRect(-1,-1,2,2);g.restore()
}
export function point(p,u){
 const n=p.length-1,z=sat(u)*n,i=min(n-1,Math.floor(z)),q=z-i,a=p[max(0,i-1)],b=p[i],c=p[i+1],d=p[min(i+2,n)]
 let B=.5*q*(1-q)*(1-q),C=.5*q*q*(1-q),t=q*q*(3-2*q)
 return [0,1].map(k=>mix(b[k],c[k],t)+B*(c[k]-a[k])-C*(d[k]-b[k]))
}
export function needle(g,p,u,len,c,w=1,al=1,offset=0,freq=0,phase=0){
 let a=max(0,u-len),b=min(1,u)
 if(a>b-.001||al<=.006)return
 const [x,y]=point(p,a),[X,Y]=point(p,b),dt=max(.002,(b-a)/47)
 if(Math.hypot(X-x,Y-y)<.24)return
 const grad=g.createLinearGradient(x,y,X,Y)
 grad.addColorStop(0,c+'00');grad.addColorStop(.54,c+'75');grad.addColorStop(.915,c);grad.addColorStop(1,'#fffde7')
 g.save();g.lineJoin='round';g.lineCap='round';g.globalCompositeOperation='screen'
 g.beginPath()
 for(let i=a;i<=b+dt;i+=dt){
  const k=min(i,b),[px,py]=point(p,k)
  g.lineTo(px,py+offset*(freq?sin(k*freq+phase):1))
 }
 g.strokeStyle=grad
 for(let [sz,t]of [[w*15,.056],[w*4,.18],[w,.96]]){
  g.lineWidth=sz;g.globalAlpha=sat(t*al);g.stroke()
 }
 g.restore()
}
export function offshoots(g,p,u,n,key,hue,amp=1,sigma=1,life=.18){
 g.save();g.globalCompositeOperation='lighter'
 for(let j=0;j<n;j++){
  const q=key+j*11.7,r=s=>roll(q+s)
  const pos=r(.521),age=(u-pos+.028*r(0))/life
  if(age<0||age>1)continue
  const [x,y]=point(p,pos),peak=sin(age*PI),z=1-r(1)**.5
  const dx=(15+111*r(2))*sigma*age,dy=(r(3)-.59)*sigma*(48+218*z)*Math.pow(age,.76)
  const w=amp*peak*(.29+r(4)*.77),size=.53+z*3.36
  g.globalAlpha=sat(w)
  g.fillStyle=hue[j%hue.length]
  g.save();g.translate(x+dx,y+dy);g.rotate(Math.atan2(dy,dx))
  g.beginPath();g.moveTo(-size*(1.7+1.9*age),0);g.lineTo(.6*size,size*.54);g.lineTo(1.6*size,.035);g.lineTo(.6*size,-size*.54);g.fill();g.restore()
  if(j%12===3)star(g,x+dx,y+dy,size*(2.79+2*r(5)),w,hue[j%hue.length],.74+age*.48)
 }
 g.restore()
}
export function pollen(g,T,bounds,count,color,exclusion=()=>1,wind=1,alpha=1,key=751){
 const [W,H]=bounds
 g.save();g.globalCompositeOperation='lighter'
 for(let i=0;i<count;i++){
  const k=key+i*27.113,z=roll(k+.354)**2,r=.25+z*2.33,rate=.61+2.7*z
  const x=wrap(roll(k+1.34)+T*.044*wind*rate)*(W+142)-71+18*sin(T*.63+k)
  const y=wrap(roll(k+.73)-T*.033*rate)*(H+130)-65+24*cos(k+T*.96)
  const t=(.49+.42*sin(k*.27+T*(1+roll(k+.11)*5.3)))**2*alpha*exclusion(x,y,z)
  if(t<.02)continue
  const hue=color[i%color.length]
  g.fillStyle=hue;g.globalAlpha=sat(t*.89)
  if(z>.53&&i%7===4)star(g,x,y,4.32*r,t*.74,hue,T*.16+.11)
  else if(i%5===2){
   g.save();g.translate(x,y);g.rotate(T*rate+k)
   g.beginPath();g.moveTo(-r*2,0);g.lineTo(.53*r,r*.66);g.lineTo(2*r,0);g.lineTo(.53*r,-r*.66);g.fill();g.restore()
  }else {g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 }
 g.restore()
}