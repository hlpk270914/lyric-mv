// Kirigami and lettering. Paper points are in a local 3-axis frame.
// The folds pivot at the back of the diamond and the base of the neck.
// No sprite or sampled poses: every face and edge is projected separately.
import {PI,tau,deg,sm,cos,sin,abs,sat,max,min,mix,bell} from './atelier.mjs'
import {star,needle,offshoots,haze,pollen,roll,point,wrap} from './gilding.mjs'
export const amber=['#ffad45','#ffdd9b','#fff3c7','#ff9756','#fffdf0'],jade=['#77ffcf','#b9fff6','#68d9ff','#84edbc','#ffffe9']
export function letter(g,x,y,R,t,op={}){
 if(R<.1)return
 const {tilt=0,yaw=-.39,nod=0,flap=.13*sin(4.1*t),fold=1,gold=1,weight=.78,trail=.43,edge=1}=op
 g.save();g.translate(x,y);g.rotate(tilt)
 g.scale(R/214,R/214)
 const hue=gold>0?amber:jade
 const S=sm(.11,.78,fold),L=sm(.26,.92,fold),w=L*(.97+flap)
 const A=[-39,0,0],B=[24,0,0],C=[-8,7+29*S,0],D=[-8,-2-24*S,0],E=[-12,0,25-9*S],F=[-12,0,-25+9*S]
 const back=[-38-81*cos(.14+.38*S),3-81*sin(.14+.38*S),0]
 const J=[-34,-11*S,0],K=[-33,8*S,0],P=[21,-9*S,0],Q=[20,6*S,0]
 const a=-.31-.79*L,bend=2.36-2.022*sm(.53,.97,fold)
 const neck=[28+78*cos(a),78*sin(a),0],throat=[neck[0]-1,neck[1]+12*L,1],crown=[neck[0]+7,neck[1]-2,0]
 const beak=[neck[0]+32*cos(bend),neck[1]+5+32*sin(bend),0]
 function flat(v){
  const [X,Y,Z]=v
  let h=X*cos(yaw)-Z*sin(yaw),z=Z*cos(yaw)+X*sin(yaw),v1=Y*cos(nod)-z*sin(nod),d=z*cos(nod)+Y*sin(nod)
  const s=560/(560-d)
  return [h*s,v1*s,d]
 }
 let faces=[]
 const palette=gold?['#723756','#af654c','#e8934f','#ffce82','#ffebc1','#fffbde','#fffcec','#e79e60']:['#12384e','#256764','#52b697','#88efbe','#c2ffe6','#e4fffa','#fbfff2','#74cfbf']
 const add=(color,...points)=>{
  const a=points.map(flat)
  faces.push({a,color,z:a.reduce((sum,p)=>sum+p[2],0)/a.length})
 }
 for(const j of [-1,1]){
  const W=j===1?E:F
  add(7,A,W,back);add(j===1?4:5,J,back,W);add(6,back,J,[-52,-11*S,0])
  add(1,J,A,D);add(j===1?2:4,D,W,C);add(3,A,C,W);add(2,C,W,B)
  add(2,W,B,throat);add(j===1?4:5,W,neck,throat);add(6,W,P,neck)
  add(2,throat,crown,beak);add(5,neck,crown,beak);add(3,throat,neck,crown)
  add(6,D,W,A);add(j===1?4:5,D,W,B)
  // Two sheets hinge upward from their short longitudinal ridges.
  const arm=w+.11*j
  const tip=[-37-13*L,-93*sin(arm),j*(25+97*cos(arm))]
  const mid=[-20,-20*sin(arm),j*(23+18*cos(arm))]
  const base=[-43,0,j*6],point=[31,1,j*6]
  add(2,base,W,C);add(3,W,C,point)
  add(j>0?5:4,base,point,tip)
  add(7,base,mid,tip);add(6,mid,tip,point)
  add(4,base,W,mid);add(3,W,point,mid)
  add(5,C,[8,9,j*11],point)
 }
 faces.sort((a,b)=>a.z-b.z)
 const stroke=gold?'#e9a04d':'#67c8af'
 g.lineJoin='round'
 for(const {a,color,z} of faces){
  g.beginPath();for(const p of a)g.lineTo(p[0],p[1]);g.closePath()
  const edgeColor=palette[color]
  const grad=g.createLinearGradient(a[0][0],a[0][1],a[1][0],a[1][1])
  grad.addColorStop(0,edgeColor);grad.addColorStop(1,palette[min(6,color+1)])
  g.fillStyle=grad;g.globalAlpha=sat(.93+.06*fold);g.fill()
  g.lineWidth=min(2.76,.62+143/(R+5))*edge;g.strokeStyle=stroke;g.globalAlpha=.699*weight;g.stroke()
  if(color>=4){
   g.globalAlpha=.84;g.strokeStyle=palette[6];g.lineWidth=weight
   g.beginPath();g.moveTo(a[0][0],a[0][1]);g.lineTo(a[1][0],a[1][1]);g.stroke()
  }
 }
 // tiny punched gold motifs on the nearest wing
 if(R>53)for(let i=0;i<13;i++){
  const d=.22+.053*i,z=.63+sin(d*13.7+t)*.16
  const [p,q]=flat([-33*d+5,-89*d*sin(w+.11),22+93*d*cos(w+.11)])
  g.globalAlpha=z*.8;g.fillStyle=stroke
  g.beginPath();g.ellipse(p,q,i%3?1.01:2.4,i%3?1.4:1.92,i*.43,0,tau);g.fill()
 }
 g.restore()
 if(trail>0)haze(g,x,y,R*.79,R*.563,hue[1],trail*.32,tilt)
}