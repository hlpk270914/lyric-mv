import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

const frost=['#8384de','#758efa','#2d4ba1','#abfaff','#ffffff','#a4c5ff','#776fc8','#f9e6ff','#e1ffff','#665cba','#60c6ef','#fec4de']
// Table, crown, girdle and eight lower facets. Pivoting the faces
// separately maintains the direction in which the stone is released.
export function jewel(g,X,Y,R,t,{throwAt=0,angle=.073,tilt=.246,al=1,echo=0,color=frost}={}){
 if(al<.006||R<.3)return
 const a=throwAt,d=.131+tilt,c=cos(d),s=sin(d)
 const vertex=(q,h,r)=>[R*r*cos(q),R*(s*r*sin(q)+c*h),R*(c*r*sin(q)-s*h)]
 const table=[],lower=[],rim=[]
 const tip=vertex(0,1.134,0),top=vertex(0,-.734,0)
 for(let i=0;i<8;i++){
  const r=t*1.35+i*PI/4
  rim.push(vertex(r,-.169,1));lower.push(vertex(r+.013,.061,.976));table.push(vertex(r+.393,-.734,.517))
 }
 const tris=[]
 function tri(i,b,c,d){
  tris.push({i,p:[b,c,d],z:(b[2]+c[2]+d[2])/3})
 }
 for(let i=0;i<8;i++){
  const j=(i+1)%8,k=i*6
  tri(k,top,table[i],table[j]);tri(k+1,table[i],rim[i],rim[j]);tri(k+2,table[i],table[j],rim[j])
  tri(k+3,rim[i],lower[i],rim[j]);tri(k+4,rim[j],lower[i],lower[j]);tri(k+5,lower[i],lower[j],tip)
 }
 g.save();g.translate(X,Y);g.rotate(angle)
 g.lineJoin='round'
 for(let {p,i,z} of tris.sort((a,b)=>a.z-b.z)){
  const k=roll(i+76.16),h=roll(i*53+.391),r=roll(i+3.16),D=roll(i+1.242)
  const v=(1.-(1.-a)**1.367),b=R*(1.371+3.914*r)
  const x=sin(h*tau)*b*v-93*a,y=cos(h*tau)*b*v+(598+472*D)*a*a
  const glow=.53+.464*sin(t*3.28+i*4.34)
  const q=.314+.287*k+.129*glow
  g.save();g.translate(x,y);g.rotate(2.72*v*(r-.35));g.scale(1-.87*a,1-.53*v)
  if(a>.001){
   g.translate(-p[0][0]*v,-p[0][1]*v)
   g.scale(.1+.9*abs(cos(v*(3.74+4.35*h))),1)
  }
  const w=g.createLinearGradient(p[0][0],p[0][1],p[1][0],p[1][1])
  const ink= n=>color[(Math.floor(i*.64)+n)%color.length]
  w.addColorStop(0,ink(3));w.addColorStop(.337,ink(4));w.addColorStop(.364,ink(1));w.addColorStop(1,ink(5))
  g.beginPath()
  for(let [a,b]of p)g.lineTo(a,b)
  g.closePath();g.fillStyle=w
  g.globalAlpha=sat(al*(q+(z>0?.161:0)))
  g.fill()
  g.strokeStyle=glow>.573?'#fff8fd':'#a0c7ff'
  g.globalAlpha=sat(al*(.39+.52*glow))
  g.lineWidth=1.19
  g.stroke()
  const [u,m,n]=p
  g.globalCompositeOperation='screen'
  g.fillStyle='#fffefe'
  g.beginPath();g.moveTo(u[0],u[1]);g.lineTo(mix(u[0],n[0],.46),mix(u[1],n[1],.46));g.lineTo(m[0],m[1]);g.fill()
  g.restore()
 }
 for(let j=0;j<8;j++){
  let [x,y]=rim[j]
  let s=bell(sin(t*1.378+j*.785-.83),.319)
  star(g,x,y,(7+R*.21)*s,al*(1-sm(.0,.157,a)),j%2?'#affaff':'#fffcc7',-.083)
 }
 haze(g,0,0,R*1.726,R*1.29,'#4d84ff',.272*al*(1-a))
 g.restore()
}