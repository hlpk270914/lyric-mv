import {T,U,S,PI,tau,deg,sin,cos,abs,sqrt,mix,sm,sat,fract,step,bell,max,min,seed,vec,v3,rgb,blend,tint} from './atelier.mjs'
import {hues} from './fireflies.mjs'
export const move=(p,x=0,y=0,z=0)=>vec(p.x+x,p.y+y,p.z+z)
export const midway=(p,q,f)=>v3(p).clone().lerp(v3(q),f)
export const path=(p,q,x=0,y=0,z=0)=>f=>{
 const pos=midway(p,q,f),h=sin(f*PI)
 return move(pos,x*h,y*h,z*h)
}
export const spline=(...pts)=>{
 const cv=new T.CatmullRomCurve3(pts.map(v3),false,'centripetal');return f=>cv.getPoint(sat(f))
}
export const part=(fn,a,b)=>u=>fn(mix(a,b,u))
export const at=(fn,u)=>fn(sat(u))
const hi=0xfff5d9
export function currents(fx,el){
 const {puff,gleam,add,table,lines:L}=fx
 let t,am,push
 function frame(tt,a){
  t=tt;am=.49*min(1,a.high)+.27*a.rms+.18*a.onset;push=.53*a.low+.18*a.onset+.19*a.beat
 }
 function ambient(p,i=0,size=1,amount=800,drift=1,intensity=1){
  const c=hues[i]
  for(let j=0;j<amount;j++){
   const [u,v,w,d,e]=table[j+2032],a=t*(.13+e*.114)+tau*d
   const x=(fract(u+t*drift*.011)-.5)*695+sin(a*3.01)*19
   const y=(fract(v+t*(.009+.024*d))-.5)*362+sin(a)*15
   const z=(w-.55)*415+cos(a)*23
   const fade=sm(349,268,abs(x))*sm(197,123,abs(y))*intensity
   const b=(.24+.64*e)*(.7+.3*sin(1.79*t+j))
   add(p.x+x*size,p.y+y*size,p.z+z*size,size*(.67+6.38*e**4),c[j%4],fade*b*(.69+.28*am),j%9===0?[1,2,3,4][i]:j%3===1?0:6,a)
   if(j%23===0)add(p.x+x*size,p.y+y*size,p.z+z*size,8*size+14*d*size,c[j%3],.115*fade*b,7)
  }
 }
 function burst(p,i,r,dt,n=410,span=1.42,op={}){
  if(dt<-.17||dt>span*1.4)return
  const {flat=1,drift=[0,0,0],power=1,twirl=0,fall=.04,offset=0}=op,c=hues[i]
  const u=dt/span
  for(let j=0;j<n;j++){
   const [a,b,q,d,v]=table[j+396+offset],f=step(d*.14-.028,1+q*.19,u)
   const alpha=sm(0,.049,f)*sm(.94,.23+.44*v,f)*power
   if(alpha<.01)continue
   const ang=a*tau+twirl*f,R=r*(.23+.832*v)*(1-(1-f)**(2.21+q)),s=(b*2-1),k=sqrt(1-s*s)
   const x=cos(ang)*R*k,y=sin(ang)*R*k*flat-r*f*f*fall,z=R*s
   const style=j%6===0?[1,4,3,0][i]:j%4===1?6:2
   add(p.x+x+drift[0]*f,p.y+y+drift[1]*f,p.z+z+drift[2]*f,r*(.008+.067*q**4)*(style===2?2.16:.98),c[j%4],alpha*(.4+.57*b),style,style===2?-ang:a+t*.79)
  }
  gleam(p,r*.8,c[1],power*.53*bell(dt-.055,span*.13))
 }
 function thread(fn,i,width=1,a=1,n=320,opt={}){
  if(a<.002||width<.001)return
  const {speed=.39,loose=1,sign=0,shine=1,ripple=.7,slope=0,offset=0,weight=1}=opt
  const c=hues[i],size=width
  L.ribbon(fn,width*weight,c[sign],a*.81,96,.047)
  for(let j=0;j<n;j++){
   const [u,v,w,d,e]=table[j+5417+offset],f=fract(u+t*(speed*(.34+.53*d)))
   const env=sm(0,.063,f)*sm(1,.931,f)
   const p=fn(f),ang=t*1.79+w*tau
   let rad=(.28+6.77*e**3)*size*loose
   const x=sin(ang)*rad,y=cos(ang)*rad+ripple*sin(18*f+v+t*2)*size,z=(v-.5)*2.32*rad
   const style=j%5===0?[1,2,3,4][i]:j%3===1?6:0
   add(p.x+x,p.y+y,p.z+z,size*(.53+3.13*d*d)*(style===2?2:style===3?1.61:1),c[j%4],a*env*(.24+.69*v)*shine,style,style===2?slope:ang*.27)
  }
 }
 function neon(fn,w=1,a=1,n=940,turn=0){
  if(a<=.001)return
  for(let j=0;j<5;j++){
   const f=u=>{
    const p=fn(u),h=u*8+4.19*t+j*tau/5,d=(w*4.92+sin(u*12-j+t)*w*2.86)*sm(1.04,.66,u)
    return move(p,.23*d*sin(h),d*cos(h),d*sin(h))
   }
   const c=[0xff42c8,0x2ceaff,0x8066ff,0xfe90ff,0x4adaff][j]
   L.strip(f,u=>w*(6.31+sin(u*6+t)*2.1),c,u=>a*(.015+u*.076),114,.1)
   L.strip(f,u=>w*(.4+u*.45),c,u=>a*(.099+.53*u),114,.069)
  }
  thread(fn,1,w*.79,a*.72,n,{speed:1.27,loose:1.77,slope:turn})
  for(let j=0;j<2;j++){
   const k=u=>move(fn(u),0,w*1.83*(sin(u*79+t*18)+sin(u*151-t*14)+.67*sin(u*371+t*17))*sin(u*PI),w*j)
   L.strip(k,w*.34,hues[1][j],a*.49,113,.08)
  }
 }
 function writing(fn,f=1,w=1,a=1,n=500){
  if(f<=.003||a<.003)return
  const curve=part(fn,0,min(1,f))
  thread(curve,2,w*1.38,a,n,{speed:.172,loose:.92})
  L.strip(curve,u=>w*(1.38+.81*sin(u*9.73)),hi,.72*a,111,.025)
  const q=curve(1)
  gleam(q,w*23,hues[2][1],a)
  for(let j=0;j<3;j++){
   const b=u=>move(curve(u),sin(27*u+j)*w,sin(15*u+t*3.1+j*.62)*w*(2.71+j*1.58)*sin(u*PI),w*sin(7*u+j)*5.74)
   L.strip(b,w*.42,0xffc14f,a*.8,108,.04)
  }
 }
 function genome(p,r,phase=1,amp=1,swing=0,roll=0,rings=1,id=0){
  if(amp<.003||phase<.003)return
  const hx=1.732,centers=[[0,0],[1,0],[.5,1],[-.5,1],[-1,0],[-.5,-1],[.5,-1],[1.5,-1],[-1.5,1],[0,2],[0,-2],[2,0],[-2,0],[1.5,1],[-1.5,-1]]
  function point(x,y){
   const u=x*cos(roll)-y*sin(roll),v=y*cos(roll)+x*sin(roll)
   return move(p,u*r*cos(swing),v*r,u*r*sin(swing))
  }
  for(let j=0;j<(rings===0?1:rings===1?7:15);j++){
   const [x,y]=centers[j],q=sm(j*.041,j*.041+.29,phase)
   if(q<.009)continue
   const nodes=[]
   for(let i=0;i<6;i++){
    const a=i*PI/3,H=point(hx*x+sin(a)*q,y*1.5+cos(a)*q)
    nodes.push(H)
    puff(H,r*.32,hues[id][1],amp*.89,6)
    puff(H,r*.54,hues[id][2],amp*.47,5)
   }
   for(let i=0;i<6;i++){
    const f=path(nodes[i],nodes[(i+1)%6])
    L.strip(f,r*.024,hues[id][1],amp*.91,2)
    L.strip(f,r*.15,hues[id][0],amp*.16,2)
    if((i+j)%2===0)puff(f(fract(t*.72+j*.31)),.25*r,hues[id][3],amp,0)
   }
  }
 }
 function disk(p,r,tilt=.2,thin=.26,amp=.91,count=3400,spin=1,shift=0,id=3){
  if(amp<.001||r<.05)return
  const c=hues[id],ca=cos(tilt),sa=sin(tilt),time=spin*t
  const point=(a,R,h=0)=>{
   const x=cos(a)*R,y=sin(a)*R*thin+h
   return move(p,x*ca-y*sa,x*sa+y*ca,sin(a)*R*.98)
  }
  for(let j=0;j<count;j++){
   const [u,v,w,d,e]=table[357+j]
   const rib=j%4===2
   const f=fract(u+shift*.11)
   const R=(.163+f*(1.05+.06*v))*r
   const a=spin*t*(.23+2.4/(2.2+f*7.2))+tau*(rib?v:(j%3)/3+.061*v)+5.36*Math.log(R/r+.23)+d*.32
   const h=(w+v-1)*r*(rib?.119:.029)*(.4+f)
   const H=point(a,R,h),b=sm(0,.06,f)*sm(1,.59,f)
   puff(H,r*(.005+.034*d**5)*(rib?1.33:1),c[j%4],amp*b*(.28+.65*e)*(.79+am*.31),j%37===0?0:6,-a)
   if(j%88===0)puff(H,r*.23,c[j%3],b*amp*.12,5)
  }
  for(let j=0;j<8;j++){
   const ratio=[.238,.261,.379,.4,.676,.785,.81,1.025][j],f=u=>point(u*(j%2?4.1:tau)+time*(.45+.41*ratio)+j,r*ratio,sin(t*1.31+j)*r*.016)
   L.strip(f,(j%2?.0071:.0036)*r,c[j%3],amp*(.76+.17*sin(t+j)),168,j%2?.12:0)
   L.strip(f,.046*r,c[j%3],.091*amp,168,.11)
   if(j%2)gleam(f(.83),r*.12,c[j%3],amp*.76)
  }
  gleam(p,r*.7,c[1],amp*.47)
 }
 function orrery(p,r=75,open=0,amp=.86,spin=0,side=1,n=4,tilt=.1){
  if(amp<.01||r<=.01)return
  const c=hues[3]
  for(let k=0;k<n;k++){
   const f=k/(n-1||1),s=k%2?1:-1,off=(side===1?0:PI)+s*.05
   const phi=tilt+s*(.14+.55*f)+sin(t*.63+k)*.24+spin
   const R=r*(.62+.37*f)
   const gap=open*(.64+f*.41)
   const fn=L.loop(p,R,R*(.45+f*.46),R*.61,c[k%4],r*(k%2?.008:.0048),amp*.94,phi,.15,155,tau-2*gap,off+gap)
   L.strip(fn,r*.058,c[k%2],.113*amp,116,.04)
   for(let j=0;j<121;j++){
    const [u,v,w,d,e]=table[4531+k*262+j],h=fract(u+t*(.087+.11*f)),b=sm(0,.04,h)*sm(1,.96,h)
    puff(move(fn(h),(w-.5)*r*.13,(v-.5)*r*.089,(e-.5)*r*.086),(.008+.056*d**4)*r,c[j%4],amp*b*(.31+.68*v),j%7===0?4:6)
   }
   for(let u of [.13,.69,.91]){
    const h=fract(u+t*.22+k*.37)
    gleam(fn(h),r*.116,c[k%3],.94*amp*sm(0,.085,h)*sm(1,.915,h))
   }
   if(open>.05)for(let q of [0,1])gleam(fn(q),r*.22,c[1],amp*open)
  }
 }
 function petals(p,r,dt,n=47,opt={}){
  const {speed=.4,spread=.83,size=.86,gravity=.73,whirl=.49,delay=.24}=opt
  for(let j=0;j<n;j++){
   const [u,v,w,a,b]=table[2216+j]
   const f=step(delay*u,1.24+.5*v,dt*speed),h=a*tau+whirl*f
   const m=(1-(1-f)**3)*r*(.35+w*.73)
   const q=move(p,cos(h)*m*spread,(.32+sin(h))*m*.61-gravity*r*(f*f),(b-.58)*m*.97)
   const s=sm(0,.092,f)*sm(.99,.79,f)*size*(.41+.81*u)
   el.page(q,s,[u*128+f*221,w*281-f*541,a*360+f*250])
   puff(q,37*s,0xff9b30,.16,5)
  }
 }
 function flock(fn,n=32,lo=0,sz=.77,drift=53,bank=1){
  for(let j=0;j<n;j++){
   const [u,v,w,y,e]=table[507+j],s=fract(lo+u)
   const h=sm(0,.09,s)*sm(1,.81,s)
   const D=fn(s+.002>.999?s-.002:s).clone(),Q=fn(s+.002>.999?s:s+.002)
   const d=Q.sub(D).normalize()
   const q=move(D,(e-.5)*drift,(v-.5)*drift+sin(t*2.53+j)*7,(w-.5)*drift*2.46)
   el.bird(q,t*1.31+u*7,sz*h*(.49+.74*y),[-Math.asin(d.y)/deg,Math.atan2(d.x,d.z)/deg,bank*sin(s*7+j)*23])
   puff(q,43*h*sz,0xffb839,.31,5)
  }
 }
 function pulse(p,r,i,dt,amp=1,tilt=.0,thin=.76,life=1.43,rings=4){
  const k=dt/life,c=hues[i]
  if(k<0||k>1.24)return
  for(let j=0;j<rings;j++){
   const d=step(j*.063,1.12,k),R=r*(1-(1-d)**2),a=sm(0,.06,d)*sm(.98,.16,d)*amp
   if(a>.002){
    const fn=L.loop(p,R,R*thin,R*.46,c[j%4],(.0039+j*.0013)*r,a,tilt,0,168)
    L.strip(fn,.041*r,c[1],a*.19,168)
   }
  }
 }
 return {frame,ambient,burst,thread,neon,writing,genome,disk,orrery,petals,flock,pulse}
}