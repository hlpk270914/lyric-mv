import {T,S,vec,max,PI,tau,sin,cos,deg,mix,sm,group,joint,rot,ball,pipe,wire,ring,strap,grid,block,loft,bow,sun,prism,geo,compact,faceGeo,canvas,skin,lightGold,snow,brass,night,blend,tint} from './atelier.mjs'
import {bookSeat,inscribeAt,pointAt} from './binding.mjs'
export const seat=[-.041,1.974,10.583],quillGrip=[2.077,4.512,6.695]
export const bookDip=new T.Quaternion().setFromAxisAngle(vec(1,0,0),deg*4.73)
export const quillAxis=vec(.847,.306,.435).normalize()
export const quillMount=(()=>{
 const z=vec(-.67,.16,.71).normalize(),x=vec(-1,-.01,-.17).cross(z).normalize()
 const base=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,z.clone().cross(x),z))
 const q=base.invert().multiply(new T.Quaternion().setFromEuler(new T.Euler(-24*deg,7*deg,-13*deg,'YXZ')))
 return q.premultiply(new T.Quaternion().setFromUnitVectors(vec(0,1,0).applyQuaternion(q),quillAxis))
})()
export const pin=(bone,x=0,y=0,z=0)=>bone.localToWorld(vec(x,y,z))
function foil(g,faces,c,k=8,border=.079,line=brass){
 const a=faces.flat(1),ix=a.map((x,i)=>i)
 geo(g,faceGeo(a,ix),(_,v,i)=>c[(i/3|0)%c.length],k)
 if(border)for(const f of faces)for(let i=0;i<3;i++)pipe(g,[f[i],f[(i+1)%3]],border,line,4,{n:1,rad:5})
}
export function crane(parent){
 const root=joint(parent),org=[0,0,0],peak=[0,5.4,0],tail=[0,8.9,-14.7],a=[0,.91,5.62],b=[0,.82,-6.46]
 const head=[0,11.73,10.55],tip=[0,9.11,14.71],base=[0,10.82,9.15]
 const wings=[]
 for(const s of S){
  const Y=[1.98*s,2.1,.51],Z=[.94*s,.54,-3.15],K=[.81*s,4.43,6.24],M=[.51*s,10.24,9.74]
  foil(root,[[org,Y,a],[b,peak,Y],[Y,peak,a],[org,b,Y],[b,tail,Z],[tail,Y,Z],[Y,K,a],[a,K,M],[M,K,base],[base,head,M],[head,M,tip]],s>0?[0xffeac6,snow,0xfab658]:[0xffcf8b,0xfff7df,0xffeac6])
  const wing=joint(root,[1.12*s,1.24,.07])
  const p=[s*16.5,1.6,-5.48],q=[s*5.96,.16,3.39],r=[s*4.01,.86,-6.93],e=[0,0,-4.86],d=[0,0,5.21]
  foil(wing,[[p,q,org],[p,org,r],[r,org,e],[q,d,org]],[0xfff6d9,0xffdf95,0xffba58,0xffecbd])
  pipe(wing,[[s*2.3,.56,1.7],[s*5.33,.68,1.18],[s*13.31,1.62,-4.1]],.092,0xf19030,4)
  for(let j=0;j<4;j++)prism(wing,[s*(3.51+1.5*j),.53+.141*j,.98-j*.61],[.34,.17,.53],0xffa231,4)
  wings.push(wing)
 }
 compact(root)
 return {root,wings,frame(t,fold=0){
  wings.forEach((b,i)=>rot(b,0,0,S[i]*(mix(24+26*sin(t*7.21),83,fold))))
 }}
}
let typeface=null
function folioImage(chart,held=false){
 const [g,tex]=canvas(1024,1424)
 g.scale(2,2)
 if(held){g.translate(512,712);g.rotate(PI)}
 const ink='#78340f',foil='#b97c29',dark='#2d213d'
 const parchment=g.createLinearGradient(0,0,512,0)
 parchment.addColorStop(0,'#cf9358');parchment.addColorStop(.06,'#ffe0a3');parchment.addColorStop(.41,'#fff2c8');parchment.addColorStop(.94,'#ffe4ad');parchment.addColorStop(1,'#e7b369')
 g.fillStyle=parchment;g.fillRect(0,0,512,712)
 function line(x,y,a,b,c=ink,w=2){
  g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function circle(x,y,r,c,w=2,fill=false){
  g.beginPath();g.arc(x,y,r,0,tau)
  if(fill){g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 }
 function diamond(x,y,w,h,c){
  g.beginPath();g.moveTo(x-w,y);g.lineTo(x,y-h);g.lineTo(x+w,y);g.lineTo(x,y+h);g.fillStyle=c;g.fill()
 }
 function rosette(x,y,r,c){
  g.save();g.translate(x,y)
  for(let j=0;j<12;j++){g.rotate(PI/6);diamond(0,r*.67,r*.112,r*.37,c)}
  circle(0,0,r*.33,c,1,true);g.restore()
 }
 for(let [w,n,col] of [[4,27,ink],[1.1,32,foil],[2,39,foil]]){
  g.strokeStyle=col;g.lineWidth=w;g.strokeRect(n,n,512-n*2,712-n*2)
 }
 for(let j=0;j<4;j++){
  const x=j%2===0?46:466,y=j<2?46:666
  circle(x,y,19,parchment,1,true);rosette(x,y,19,foil)
 }
 g.textAlign='center';g.fillStyle=ink
 if(!chart){
  g.font='italic 52px Georgia';g.fillText('To the stars',256,111)
  line(77,133,432,133,foil)
  // The four names and diagrammatic seals are a shared memory carried on the left page.
  for(let i=0;i<4;i++){
   g.save();g.translate(160+(i%2)*193,216+Math.floor(i/2)*243)
   const tint=['#525193','#a73765','#ac591f','#236452'][i]
   circle(0,0,63,foil,1.91);circle(0,0,69,ink,1.13)
   for(let j=0;j<24;j++){
    g.rotate(PI/12)
    if(j%6===5)diamond(0,66,3,9,tint)
    else line(0,65,0,68,foil,1.4)
   }
   if(i===0){
    for(let k=0;k<6;k++){
     const a=k*PI/3,b=a+PI/3
     for(const [r,w] of [[25,4],[45,2]]){
      line(r*sin(a),r*cos(a),r*sin(b),r*cos(b),tint,w)
      circle(r*sin(a),r*cos(a),5,tint,1,true)
     }
     line(25*sin(a),25*cos(a),45*sin(a),45*cos(a),tint)
    }
    diamond(0,0,7,15,tint)
   }else if(i===1){
    for(const a of [-.4,0,.4]){
     g.beginPath();g.moveTo(-47,21+21*a);g.bezierCurveTo(-8,-102*a,8,102*a,47,-21+21*a)
     g.strokeStyle=tint;g.lineWidth=3.6;g.stroke()
    }
    for(let j of [-1,1]){diamond(j*21,j*31,4,11,tint);diamond(j*21,j*31,12,2,tint)}
   }else if(i===2){
    for(const sign of [-1,1]){
     const x=sign*46
     line(x,-21,0,-4,tint,4);line(x,-21,0,28,tint,3);line(0,28,sign*7,2,tint,2);line(x,-21,sign*13,5,tint,2)
    }
    line(0,28,-9,-33,tint,3);line(-9,-33,-28,-28,tint,4);line(-9,-33,-18,-2,tint,2)
    diamond(13,-33,4,9,tint)
   }else{
    g.save()
    for(let j=0;j<3;j++){
     g.rotate(PI/3);g.beginPath();g.ellipse(0,0,51,22,0,0,tau);g.strokeStyle=tint;g.lineWidth=2.7;g.stroke();circle(49,5,5,tint,2,true)
    }
    g.restore()
    diamond(0,0,6,17,tint);diamond(0,0,17,6,tint)
   }
   g.fillStyle=ink;g.font='italic 41px Georgia';g.fillText(['Carbon','Neon','Fable','Astra'][i],0,113)
   // A miniature version of each traveller's path under her name.
   // The gap in the centre is deliberately left to the reader.
   g.save()
   g.translate(0,140)
   g.lineCap='round';g.lineJoin='round'
   const motif=(d,w=2.1,c=tint)=>{
    g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))
   }
   for(const s of [-1,1]){
    diamond(69*s,0,5.7,2.7,foil)
    line(65*s,0,54*s,0,ink,1.7)
   }
   if(i===0){
    motif('M-56 0L-36 0L-25 -7L-13 0L0 -8L13 0L25 -7L36 0L56 0')
    motif('M-36 0L-25 7L-13 0L0 8L13 0L25 7L36 0',1.5,foil)
    diamond(0,0,4,4,tint)
   }else if(i===1){
    motif('M-56 0C-22 -1 -32 -16 0 0S31 1 56 0')
    motif('M-56 0C-22 1 -32 16 0 0S31 -1 56 0',1.91,foil)
    diamond(0,0,3.1,8,tint)
   }else if(i===2){
    motif('M-56 0C-27 -11 -29 13 -11 3Q-4 0 0 0Q4 0 11 3C29 13 27 -11 56 0')
    motif('M-36 0Q-28 -7 -21 -3T0 0Q14 3 21 -3T36 0',1.62,foil)
    diamond(0,0,2.7,7,ink)
   }else{
    motif('M-56 0Q-30 1 -16 -5C12 -18 45 9 0 9S-12 -18 16 -5Q30 1 56 0')
    diamond(0,0,9,2,tint);diamond(0,0,2.37,7,tint)
   }
   g.restore()
   g.restore()
  }
  line(69,375,232,375,foil,1.33);line(280,375,443,375,foil,1.33)
  diamond(232,375,12,3,ink);diamond(280,375,12,3,ink)
  diamond(256,375,13,7,foil);diamond(256,375,8,4,parchment)
  diamond(256,375,2.1,2.8,ink)
  line(76,627,436,627,foil);rosette(256,627,17,ink)
 }else{
  rosette(256,88,27,ink);line(65,88,216,88,foil,3);line(297,88,448,88,foil,3)
  g.font='bold 92px "Times New Roman",Georgia,serif'
  for(let j=0;j<3;j++)g.fillText('AGI'[j],142+114*j,199)
  diamond(199,169,5,8,foil);diamond(313,169,5,8,foil)
  g.save();g.translate(256,416)
  for(let r of [194,182,169,134,121,98])circle(0,0,r,ink,r===134?7:r===182?4:2)
  circle(0,0,120,dark,1,true)
  for(let j=0;j<64;j++){
   g.rotate(tau/64);line(0,170,0,j%4?177:183,ink,2.4)
   if(!(j%4)){diamond(0,143,5,22,foil);diamond(0,146,2,9,ink)}
   if(!(j%8)){circle(0,182,9,ink,2,true);circle(0,182,4,'#fce0aa',2,true)}
  }
  for(let j=0;j<4;j++){
   g.rotate(PI*.5)
   g.beginPath();g.moveTo(0,-112);g.bezierCurveTo(15,-34,34,-15,112,0);g.lineTo(0,0);g.closePath()
   g.fillStyle=['#b9bdff','#ffafa3','#f9d182','#81d5bc'][j];g.fill()
   diamond(0,70,6,36,'#fff3d1');diamond(70,74,3,9,'#ffdc91')
  }
  diamond(0,0,19,19,dark);g.restore()
  line(66,639,449,639,ink);diamond(256,639,17,8,foil)
 }

 // Flecks of gold on the paper, sunflowers embedded into the margins.
 g.save()
 for(let j=0;j<4;j++){
  let right=j%2,bottom=j>=2
  g.save();g.translate(right?476:35,bottom?676:36)
  g.scale(right?-1:1,bottom?-1:1)
  for(let m=0;m<2;m++){
   g.save();if(m===1)g.transform(0,1,1,0,0,0)
   g.beginPath();g.moveTo(1,16);g.bezierCurveTo(45,60,67,-1,112,25)
   g.bezierCurveTo(126,33,142,26,142,16);g.bezierCurveTo(142,7,130,9,135,15)
   g.strokeStyle=foil;g.lineWidth=1.69;g.stroke()
   for(let k=0;k<8;k++){
    let x=k*11+18,y=23+9*sin(k*.68+.32)
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-1,y-9,x+6,y-11)
    g.quadraticCurveTo(x+8,y-2,x,y)
    g.fillStyle=k%2?'#ca7d28':'#e0a947';g.fill()
    circle(x+3,y+8,1.85+k%3,'#b86619',.8)
   }
   g.restore()
  }
  rosette(18,18,18,ink);rosette(18,18,15,'#d18b32')
  circle(18,18,6,foil,1.3,true);circle(16,16,2,'#fff6ac',1,true)
  g.restore()
 }
 if(chart){
  g.save();g.translate(256,416);g.globalAlpha=.61
  for(let i=0;i<3;i++){
   g.rotate(.35+PI*.29)
   g.beginPath();g.ellipse(0,0,177,73,0,0,tau);g.lineWidth=i===0?3:1.47
   g.strokeStyle=i===1?'#fdbe43':'#e6952a';g.stroke()
   circle(177,0,5.5,'#ffdc74',1.84,true)
  }
  g.restore()
 }
 let w=719
 const rand=()=>{w=(1664525*w+1013904223)>>>0;return w/4294967296}
 for(let i=0;i<17843;i++){
  g.globalAlpha=rand()**1.5*.222
  g.fillStyle=rand()<.57?'#ed8809':'#f9fbdf'
  g.fillRect(rand()*512,rand()*712,.7+rand()*5,.59+rand()*.99)
 }
 g.restore()
 return tex
}
// Stamped leather and the edge of the folded gatherings. One binding
// wraps both boards. The tooling on the spine follows the opening angle.
let die=null
function gildedBoard(){
 const [g,tex]=canvas(768,1056)
 g.scale(1.5,1.5)
 const w=512,h=704
 const wash=g.createRadialGradient(224,316,25,255,356,421)
 wash.addColorStop(0,'#622e1c');wash.addColorStop(.42,'#51231b')
 wash.addColorStop(.81,'#351824');wash.addColorStop(1,'#26111a')
 g.fillStyle=wash;g.fillRect(0,0,w,h)
 const burn=g.createLinearGradient(0,0,w,0)
 for(const [x,c]of [[0,'#23101ff8'],[.044,'#271521aa'],[.063,'#d8804c4a'],[.077,'#230e1395'],[.093,'#1c0d1300'],[.92,'#19091000'],[.972,'#ca612f41'],[1,'#250f19e3']])burn.addColorStop(x,c)
 g.fillStyle=burn;g.fillRect(0,0,w,h)
 let seed=45171
 const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 g.save()
 for(let j=0;j<44192;j++){
   const x=rand()*w,y=rand()*h
   g.globalAlpha=.067+rand()**2*.142;g.fillStyle=j%2?'#290a0a':'#d38452'
   g.fillRect(x,y,.25+rand()*1.76,.58+rand()*3.27)
 }
 for(let j=0;j<267;j++){
   g.globalAlpha=.07*rand();g.strokeStyle=j%2?'#251416':'#f5cb84'
   const x=rand()*w,y=rand()*h
   g.lineWidth=.46+rand()**2*2.6
   g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+7,y-17,x-11,y-46,x+rand()*11,y-76);g.stroke()
 }
 g.restore()
 const gilt=g.createLinearGradient(0,0,w,h)
 ;['#c07124','#ffe4a4','#e48427','#ffda76','#d7933f','#f58731','#ffe38e','#bc662c'].forEach((c,i)=>gilt.addColorStop(i/7,c))
 const flourish=(d,b=2,c=gilt)=>{
   const path=new Path2D(d)
   g.save();g.translate(1.3,1.7);g.lineWidth=b+1.2;g.strokeStyle='#260b13';g.stroke(path);g.restore()
   g.lineWidth=b;g.strokeStyle=c;g.stroke(path)
 }
 const lens=(x,y,angle,r,b,c=gilt)=>{
   g.save();g.translate(x,y);g.rotate(angle);g.scale(r,b)
   g.fillStyle=c;g.fill(new Path2D('M0 -1 C1.16 -.39 1.16 .37 0 1 C-1.16 .37 -1.16 -.39 0 -1Z'))
   g.restore()
 }
 g.lineCap='round';g.lineJoin='round'
 for(const l of [8,12,27,49]){
   g.strokeStyle=l===49?'#91441b':gilt;g.lineWidth=l===12?2.31:1.45
   g.strokeRect(l,l,w-2*l,h-2*l)
 }
 for(let q=0;q<4;q++){
   g.save();g.translate(q%2?w:0,q<2?0:h);g.scale(q%2?-1:1,q<2?1:-1)
   g.translate(31,31)
   for(let a=0;a<2;a++){
     if(a)g.transform(0,1,1,0,0,0)
     flourish('M13 110 Q10 94 21 84 C61 54 106 113 144 61 C155 38 134 30 124 42 Q116 53 131 58 Q139 59 137 51',2.67)
     flourish('M21 7 C66 53 138 -7 177 37 Q201 60 223 37',2.45)
     flourish('M31 22 C49 44 64 51 119 38',1.56)
     for(let i=0;i<8;i++){
       const x=51+i*17,y=17+5.3*sin(i*.95+1)
       lens(x,y+4,-.72,.46+2.5*sin(PI*i/8),6+5*rand())
       lens(x+6,y-2,.86,3,6+6*rand())
       lens(x+9,8,.72,1.9,2.38)
     }
     for(let j=0;j<5;j++)lens(58+12*j,78-j*2.8,-.87,4,9.7)
   }
   for(let i=0;i<9;i++){
     const a=i*tau/9
     lens(30+15*sin(a),30-15*cos(a),a,4.51,14.42)
   }
   for(let i=0;i<5;i++)lens(72+37*i,9,0,1.57,3.27)
   g.restore()
 }
 for(let i=0;i<2;i++){
   g.save();g.translate(i?w-62:62,h/2);if(i)g.scale(-1,1)
   for(let s of S){
     g.save();g.scale(1,s)
     flourish('M8 5 Q47 35 8 92 T11 186 Q20 213 37 181 Q33 156 25 169',1.94)
     for(let m=0;m<7;m++)lens(16+11*sin(.77*m),m*21+30,.532,2.46,6.18)
     g.restore()
   }
   lens(6,0,0,6.23,20.48);lens(6,0,PI*.5,3.9,12.96)
   g.restore()
 }
 g.translate(247,h/2)
 for(let j=0;j<24;j++){
   g.rotate(PI/12)
   lens(0,65,0,2.42,54,j%2?'#ad581b':'#e19236')
   lens(0,104,0,1.91,4.23)
 }
 g.beginPath();g.arc(0,0,15,0,tau);g.fillStyle='#ffaf43';g.fill()
 return tex
}
function binding(parent,s){
 if(!die)die=gildedBoard()
 const cover=block(parent,6.86*s,0,0,13.72,.63,18.91,0x4c2a22,6,{tex:die})
 const {normal,uv}=cover.geometry.attributes
 for(let j=0;j<uv.count;j++){
   if(normal.getY(j)>-.9)uv.setXY(j,.005,.484)
   else if(s<0)uv.setX(j,1.-uv.getX(j))
 }
 // Coarser packets at the head and foot, fine gilt lines at the fore edge.
 for(let j=0;j<12;j++){
   const t=(j+.5)/12,depth=1.36/12
   const hue=j%5===2?0xffe8b4:j%2?0xe3b471:0xeec68d
   const len=12.92+.074*sin(j*2.748)
   block(parent,6.58*s,.29+1.36*t,0,len,depth,18.04+.037*cos(j*4.371),hue,8)
 }
}
export function book(parent){
 const root=joint(parent),covers=[],ink=[]
 if(!typeface)typeface=[folioImage(false),folioImage(true),folioImage(false,true),folioImage(true,true)]
 for(const s of S){
  const c=joint(root)
  binding(c,s)
  for(const d of S){
   pipe(c,[[s*.41,-.38,d*8.96],[s*13.14,-.38,d*8.96]],.114,brass,4,{n:1})
   if(d===1)pipe(c,[[s*13.14,-.38,d*8.96],[s*13.14,-.38,-d*8.96]],.114,brass,4,{n:1})
   block(c,6.68*s,-.41,8.27*d,11.63,.12,.15,lightGold,4)
   block(c,(d>0?12.55:1.23)*s,-.41,0,.17,.12,16.51,lightGold,4)
   for(const v of [1.86,11.94])prism(c,[s*v,-.43,7.59*d],[.61,.15,1.12],brass,4)
  }
  const emblem=rot(group(c,[s*6.61,-.41,0]),90)
  for(let i=0;i<12;i++){
    const a=tau*i/12
    const ray=(u,v)=>{
      const w=(.012+.182*sin(v*PI)**.703)*(2*u-1),l=.58+2.35*v
      return [l*sin(a)+w*cos(a),l*cos(a)-w*sin(a),.082+.103*sin(u*PI)]
    }
    grid(emblem,4,13,ray,(u,v)=>blend(0xffd965,0xff8b1a,.5+.43*sin(u*PI+v*2.63)),4)
  }
  for(const d of S){
   wire(emblem,v=>[d*(4.46+sin(v*2*PI)*.46),v*14.42-7.21,.023],.044,0xd08d3f,4)
   for(const r of S)wire(emblem,v=>[d*(1.37+3.12*v),r*(6.91+.61*cos(v*PI)+.74*sm(.83,1,v)),.053],.092,brass,4)
  }
  for(let i=0;i<5;i++){
   const fn=(u,v)=>[s*(.147+12.72*u),1.64+.15*i+(1-u)*(.54+sin(u*PI)*(.64+.32*i)),-9.11+v*18.22]
   const page=grid(c,25,3,fn,i%2?0xf7e0b5:0xfff6d3,8,{tex:i===4?typeface[s===1?1:0]:null})
   if(i===4)ink.push(page.material.uniforms.paint)
   if(s<0){const uv=page.geometry.attributes.uv;for(let j=0;j<uv.count;j++)uv.setX(j,1-uv.getX(j))}
   wire(c,u=>fn(u,1),.06,brass,4,{n:20})
  }
  covers.push(c)
 }
 const bind=joint(root),join=joint(root)
 const rail=geo(bind,new T.CylinderGeometry(1,1,18.91,36),0x542311,6)
 rot(rail,90);rail.scale.set(1,1,.78)
 for(const z of [-9.36,-8.63,-7.88,7.88,8.63,9.36]){
  const loop=ring(bind,0,0,z,1,.07,brass,4);loop.scale.y=.79
 }
 const pageEdges=[[-1,0,-9.04],[1,0,-9.04],[0,1,-9.04],[-1,0,9.04],[1,0,9.04],[0,1,9.04]]
 geo(join,faceGeo(pageEdges,[[0,2,1],[3,4,5],[0,3,2],[2,3,5],[1,2,4],[2,5,4]]),0xedca87,8)
 compact(root)
 const strokes=[]
 for(let r=0;r<2;r++){
  const parts=240
  const line=grid(covers[1],1,parts,(u,v)=>{
   const p=inscribeAt(v),v0=inscribeAt(max(0,v-.002)),v1=inscribeAt(v+.002)
   const w=vec(v0.z-v1.z,0,v1.x-v0.x).normalize().multiplyScalar((u*2-1)*(r?.048:.134)*(.277+.744*sin(PI*v)**.62)*(.78+.28*sin(6.824*PI*v)))
   const j=pointAt(p.x+w.x,p.z+w.z);j.y+=.013+.009*r
   return j.toArray()
  },r?0xffcb50:0x6e2816,r?7:8)
  line.visible=false;strokes.push(line)
 }
 return {root,write(progress){
  for(const line of strokes){
   line.visible=progress>0
   line.geometry.setDrawRange(0,6*Math.min(240,Math.round(progress*240)))
  }
 },frame(angle=20,held=false){
  ink.forEach((u,j)=>u.value=typeface[j+(held?2:0)])
  const d=2.71*sin(angle*deg)-.119
  covers.forEach((g,i)=>{rot(g,0,0,S[i]*angle);g.position.x=S[i]*d})
  join.scale.set(max(.41,d+.011),2.78*cos(angle*deg),1)
  bind.scale.set(max(.62,d+.14),.86,1)
 }}
}
export function quill(p){
 const root=joint(p)
 pipe(root,[[0,-4,0],[0,0,0],[0,6,0],[1.51,16,0],[3.5,24,0]],.164,lightGold,4)
 prism(root,[0,-4.12,0],[.5,1.23,.42],0xffde74,4)
 for(const s of S)for(let j=0;j<30;j++){
  const t=j/30,r=sin((t*.92+.08)*PI),x=t*t*3.27
  const y=6+16*t,L=s*2.31*r*(j%6===0?.86:1)
  strap(root,[[x,y,0,.11],[x+L*.61,y+1.54,.1,.56],[x+L,y+3.77,.27,.03]],j%4===0?0xffcd67:0xffedbe,8,{m:7,n:3})
 }
 compact(root);return root
}
import {diamond,lattice} from './brilliant.mjs'
export {diamond}
export function objects(scene){
 const volume=book(scene),bird=crane(scene),jewel=diamond(scene),veil=lattice(scene),pen=quill(scene)
 for(const ob of [volume.root,bird.root,jewel,veil,pen])ob.traverse(n=>n.layers.enable(1))
 function clear(){volume.write(0);for(const ob of [volume.root,bird.root,jewel,veil,pen])ob.visible=false}
 function hold(a,t,angle=18,tilt=-36){
  const g=volume.root;g.visible=true
  const wrist=a.arms[0].hand
  g.position.copy(pin(wrist,...bookSeat(angle)))
  g.quaternion.copy(wrist.getWorldQuaternion(new T.Quaternion())).multiply(bookDip)
  volume.frame(angle,true)
 }
 function pose(a,t){
  if(a.id===2){
   hold(a,t)
   bird.root.visible=true;bird.root.position.copy(pin(a.arms[1].center)).add(vec(0,10,0))
   rot(bird.root,0,-65,0);bird.root.scale.setScalar(.594);bird.frame(t)
  }
  if(a.id===0){
   jewel.visible=true;jewel.position.copy(pin(a.arms[1].center)).add(vec(0,11.91,1.33));rot(jewel,8,t*25,1.62)
   jewel.scale.setScalar(1.114);veil.visible=true;veil.position.copy(jewel.position);rot(veil,11,-6,-23);veil.scale.setScalar(.991)
  }
 }
 clear()
 return {clear,pose,hold,volume,bird,jewel,pen}
}