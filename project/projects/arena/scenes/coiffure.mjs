import {mantle} from './cascade.mjs'
import {rosette} from './filigree.mjs'
import {crown} from './sculpt.mjs'
import {T,geo,S,deg,PI,tau,cos,sin,min,max,mix,abs,sqrt,sm,sat,seed,blend,tint,group,rot,ball,grid,strap,sample,pipe,ring,wire,bow,sun,comet,brass,snow,lightGold,prism,loft} from './atelier.mjs'
export const palettes=[
 [0x485099,0x848ae8,0xc6c5ff,0xcab2ff,0x312045],
 [0x303d90,0x6a7eed,0x81d2ff,0xf686ff,0x281944],
 [0x783123,0xda662d,0xffad69,0xeb7536,0x461b1a],
 [0x618479,0xc5d5be,0xfff9e4,0xb4c9b8,0x527868]
]
// Six overlapping scallops with raised mint enamel and a hexagonal inset.
export function knot(g,x,y,z,r,white=true){
 const q=group(g,[x,y,z]);q.scale.setScalar(r)
 const jade=0x188069
 function inlay(o,shape,h=.021){
  const pane=new T.ExtrudeGeometry(shape,{depth:h,steps:1,curveSegments:12,bevelEnabled:true,bevelSegments:2,bevelSize:.011,bevelThickness:.011})
  const panel=geo(o,pane,jade,11)
  panel.scale.x=panel.scale.y=1.072;panel.position.z=.218
 }
 // Form one scalloped porcelain disk. Its planar face keeps an even
 // margin under the green enamel in three-quarter views.
 const plaque=new T.Shape()
 for(let n=0;n<192;n++){
   const a=tau*n/192
   let r=.834
   for(let i=0;i<6;i++){
     const d=cos(a-deg*(60*i+61))
     r=max(r,.492*d+sqrt(.559**2-.492**2*(1-d*d)))
   }
   plaque[n?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)
 }
 plaque.closePath()
 const disc=new T.ExtrudeGeometry(plaque,{depth:.292,steps:1,bevelEnabled:true,bevelSegments:4,bevelThickness:.049,bevelSize:.022})
 const plate=geo(q,disc,(u,v,i)=>disc.attributes.position.getZ(i)<.15?0xe4dbed:snow,11);plate.scale.z=.671
 plate.position.z=-.018
 const medallion=new T.Shape()
 for(let j=0;j<6;j++){
   const a=(j*60+29)*deg
   medallion[j?'lineTo':'moveTo'](cos(a)*.197,sin(a)*.197)
 }
 medallion.closePath();inlay(q,medallion)

 for(let i=0;i<6;i++){
  const l=rot(group(q),0,0,i*60+3)

  const u=new T.Shape()
  u.moveTo(-.249,.209);u.lineTo(-.249,.39);u.lineTo(.018,.656)
  u.bezierCurveTo(.184,.825,.455,.79,.581,.56)
  u.lineTo(.295,.586);u.quadraticCurveTo(.216,.61,.155,.573)
  u.lineTo(-.249,.209);u.closePath()
  inlay(l,u)
 }
 return q
}
function ear(p,s,id){
 const q=rot(group(p,[s*7.49,8.42,-1.61]),6,s*11,-s*31)
 q.scale.set(.974,.986,.962)
 const [deep,base,pale,pink,ink]=palettes[id]
 function section(v,e){
  const r=(1-v)**.723
  const outer=sm(.0,.15,v)*(1-sm(.80,.938,v)),t=(e-s*.116)/.677
  const recess=outer*(1-sm(.0,1,abs(t)))
  return [(4.88*r+.022)*e+s*(v*.11-.16*sin(v*PI)),v*12.49,(3.45*r+.021)*sqrt(max(0,1-e*e))+v*.28-recess*r*1.78]
 }
 const f=(u,v)=>{
  const x=cos(tau*u),p=section(v,x)
  if(u>.5)p[2]=sin(tau*u)*((1-v)**.751*3.55+.021)+v*.28
  return p
 }
 grid(q,88,48,f,(u,v)=>blend(base,blend(pink,pale,.26),sm(.21,.95,v)*.59),3,{ph:.43})
 const inside=(u,v)=>{
  const a=(u-.5)*2,r=.062+.863*v
  const e=a*.627*(1-Math.pow(v,8))**.76+s*(.094+.071*v)
  const p=section(r,e)
  p[2]+=.052
  return p
 }
 grid(q,42,56,inside,(u,v)=>blend(0xffccdc,0xbb4f7b,.06+sm(.33,.95,abs(u-.5)*2)*.131+v*.061+.24*(s>0?1-u:u)),1)
 for(const d of S)wire(q,v=>inside((d+1)/2,v),d===s?.048:.069,d===s?0x924978:0x5a4078,0,{n:49})
 // One convex puff. New locks start under its surface and curl toward
 // the patch of pink. Their short silhouettes break at different radii.
 const tu=rot(group(q,[-s*.237,3.593,2.058]),-13,s*3,s*5)
 tu.scale.set(1.048,1.026,.911)
 const roll=seed(426+id*28+(s>0?6:0))
 const tintDown=(x,y,z,k=0)=>{
    const tone=.427+.561*sm(-1.449,1.508,y+.713*x+.315*z+k)
    return blend(0xaa74af,0xfffdff,tone)
 }
 const fur=(u,v)=>{
    const a=tau*u,t=PI*v,r=sin(t),lobe=1+.027*sin(5*a+.94*t)+.018*cos(8*a-1.9*t)
    return [s*(2.042*cos(a)*r*lobe-.378),2.247*sin(a)*r*lobe-.075,1.737*cos(t)]
 }
 grid(tu,74,29,fur,(u,v)=>{const [x,y,z]=fur(u,v);return tintDown(s*x,y,z)},19)
 const lock=(a,reach,rise,wave,turn,h,offset,k)=>{
    const hx=cos(a),hy=sin(a)
    const plume=(u,v)=>{
      const t=tau*u
      const l=offset+(reach-offset)*v
      const z=.281+rise*(.867+.223*sin(v*PI))*(1-.71*sm(.46,1,v))
      const width=wave*(1-v)**.827*(.81+.46*sin(PI*v))
      const drift=turn*v*(1.82-v)
      const lift=h*sin(v*PI)
      const X=l*cos(a+drift)+.211*lift-.34
      const Y=l*sin(a+drift)+.69*lift-.08
      const d=cos(t)*width,b=sin(t)*width
      return [s*(X-sin(a+drift)*d+.291*b*hx),Y+cos(a+drift)*d+.291*b*hy,z+.771*b+.46*lift]
    }
    grid(tu,11,16,plume,(u,v)=>{const [x,y,z]=plume(u,v);return tintDown(s*x,y,z,k+(.01+.21*v)*cos(tau*u))},19,{ph:.713+.078*k})
 }
 for(const [a,L,R,w,t] of [
    [-1.54,2.09,.641,.818,.29],[-1.084,2.137,.963,1.047,.36],[-.871,2.566,.944,.738,.407],
    [-.466,2.396,.881,.912,.263],[-.306,2.983,.853,.971,.293],
    [.213,2.694,.991,.938,.211],[.519,3.124,.871,1.171,.318],
    [.989,2.672,.853,.573,.044],[1.211,3.15,.916,1.033,.316],
    [1.889,2.26,.937,.778,-.16],[2.406,1.946,.922,1.041,-.18],[3.12,2.166,.881,1.11,-.24]
 ])lock(a,L,R,w,t,.139+.162*roll(),.482,.479*roll()-.24)
 // Longer, brushed curls lift from the bottom edge, never radially.
 const lay=(x,y,X,Y,H,w,tint)=>{
   const blade=(u,v)=>{
     const d=sin(v*PI),a=tau*u
     const t=v*v*.29+.71*v,soft=(1.-t)**.834*(.42+.893*sm(.0,.38,v))
     const P=x+(X-x)*t-d*.043-body(v)*.19,Q=y+(Y-y)*t+d*H
     const A=Math.atan2(Y-y+PI*cos(v*PI)*H,X-x)
     const l=cos(a)*w*soft
     const b=sqrt(max(.117,1.-((P+.273)**2+Q*Q)/5.31))
     return [s*(P-l*sin(A)),Q+l*cos(A),b*1.62+.086*body(v)+.299*sm(.11,.67,v)+sin(a)*soft*.342*w]
   }
   function body(v){return sin(v*PI)}
   grid(tu,12,21,blade,(u,v)=>blend(0xb984b8,0xfffdff,.318+.661*sm(.202,.537,v)+tint+.034*sin(u*tau)),19,{ph:.811})
 }
 lay(-1.92,-1.71,1.47,-1.25,.632,.594,-.032)
 lay(-2.01,-1.41,2.033,.016,.537,.805,.027)
 lay(-2.11,-1.021,1.92,1.20,.29,.544,-.027)
 lay(-2.076,-.538,.611,1.963,.496,.824,.015)
 // Smaller strands bridge the broad curved lobes at the rim.
 for(const [a,R,h]of [[-.931,2.433,.921],[-.616,2.741,.974],[-.294,2.81,.953],[-.132,2.714,.849],
 [.192,2.817,.88],[.34,2.896,.812],[.617,2.953,.967],[.923,2.827,.926],[1.248,2.943,.977],[1.513,2.672,.851]]){
   lock(a,R,h,.183+.091*roll(),.177+.067*roll(),.127+.128*roll(),.89,.32*roll())
 }
 lay(-1.93,-1.131,1.867,.718,.631,.209,.021)
 lay(-2.091,-1.664,1.97,-.463,.731,.241,.068)
}
export function lock(p,path,pal,ph=.5,opt={}){
 const [dark,base,hi,tip,outline]=pal
 const m=opt.m||max(24,path.length*5),n=opt.n||16,flow=opt.wave||0
 const a=Array.from({length:m+1},(_,i)=>sample(path,i/m))
 const fn=(u,v,i,j)=>{
  const [x,y,z,w,d,ang=0]=a[j],angle=ang*deg
  const r=cos(tau*u)*w,b=sin(tau*u)*d*(.955+.045*cos(u*25+v*2))
  const [xx,yy]=a[max(0,j-1)],[ex,ey]=a[min(m,j+1)],dx=ex-xx,dy=ey-yy,len=sqrt(dx*dx+dy*dy)||1
  return [x+(-dy/len)*r*cos(angle)-b*sin(angle),y+dx/len*r*cos(angle),z+b*cos(angle)+r*sin(angle)]
 }
 const color=(u,v)=>{
  const silk=blend(dark,base,.69+.35*sin(v*2.88)+.16*ph)
  const f=opt.long?sm(.44,1,v):sm(.43,1,v)*.54
  let value=blend(silk,tip,f)
  const strip=sin(u*tau)
  value=blend(value,hi,.038+.12*sin(v*5+u*2+ph)+.09*max(0,strip))
  return blend(value,outline,(1-sm(.018,.53,abs(strip)))*(opt.long?.33:.53))
 }
 return grid(p,n,m,fn,opt.color||color,opt.kind||3,{ph,wave:(u,v)=>flow*sm(0,1,v)**1.23,type:opt.fall?1.25:1})
}
// The twin hairpins. An enamel rim around two tilted, eight-facet stones.
// Each triangular facet carries three colours of refracted light. Under
// the larger jewel a curved clasp spans the temple lock.
function starglass(o,r,neon){
 const points=[]
 for(let i=0;i<8;i++){
  const a=PI*i/4,R=[1.07,.436,1.065,.414,1.34,.414,1.079,.425][i]*r
  points.push([R*sin(a),R*cos(a),.053*r])
 }
 const colors=neon?[0xff74e1,0xbc86ff,0xff38d9,0xbc59ec,0x58dfff,0xc7f8ff,0x7375dd,0x77fcf2]:
                   [0xfea3ff,0xe3aaff,0x8c51d1,0xd560db,0x6dccff,0x87eeff,0x8954dc,0x6bbbff]
 const corners=[0xffffe3,0x9b70ce,0xffeeee,0x5640bb,0x6efcff,0x88f8ff,0x91dcff,0x95ccff]
 const foot=group(o,[0,0,-.074*r])
 ball(foot,0,0,-.067*r,.441*r,.456*r,.177*r,0x784d50,4)
 for(let i=0;i<8;i++){
  const a=points[i],b=points[(i+1)%8]
  const tri=(u,v)=>[mix(a[0],b[0],u)*v,mix(a[1],b[1],u)*v,r*mix(.32,.053,v)]
  grid(o,9,14,tri,(u,v)=>{
   const center=i%2===0?0xffffff:0xfef2ff
   const c=blend(colors[i],corners[i],sm(.46,1,v)*.62)
   const d=(i%2?u:1-u)
   const ray=.74*sm(.77,.975,d)*sm(.986,.37,v)
   return blend(c,center,.91*(1-sm(0,.369,v))+.67*ray)
  },20,{ph:i*.126})
  grid(o,1,6,(u,v)=>[mix(a[0],b[0],u)*v,mix(a[1],b[1],u)*v,-r*(.12-.11*v)],0x7e564e,4)
  pipe(foot,[a,b],r*.069,0x986a49,4,{n:1,rad:8})
  pipe(o,[a,b],r*.045,lightGold,4,{n:1,rad:9})
  ball(o,...a,.047*r,.047*r,.047*r,lightGold,4,{res:8,rows:6})
 }
}
export function coiffure(h,id){
 const pal=palettes[id], [dark,base,hi,tip,ink]=pal,twin=id<2,nz=id===1,f=id===2,A=id===3,rand=seed(136+id*123)
 crown(h,id)
 const fringe=(p)=>lock(h,p,pal,rand(),{m:42,n:26})
 if(twin){
  for(const s of S){
   ear(h,s,id)
   const bun=rot(group(h,[s*12.63,4.57,-3.07]),8,s*16,s*15)
   ball(bun,0,0,0,3.59,3.55,3.58,blend(dark,base,.81),3,{res:36,rows:18})
   // Uneven loops wind around the bun front and back. The ends dive
   // back into the roll so that the fastening is hidden in profile.
   for(let i=0;i<7;i++){
    const wind=rot(group(bun),i*12-29,s*(6+i*34),s*(i*18+17))
    const path=Array.from({length:23},(_,j)=>{
     const v=j/22,t=(.84*v-.32)*tau,R=3.06+.41*sin(PI*v)+.15*cos(t*2+i*2.2)
     const w=(i%4===2?.99:1.37)*(.23+.87*sin(v*PI)**.8)
     return [s*(cos(t)*R-.57+v*1.22),sin(t)*R*.98,-1.81+3.63*v,w,.83*w,-21*s]
    })
    lock(wind,path,pal,i/9,{n:16,m:49})
   }
   for(let i=0;i<3;i++){
     const path=Array.from({length:23},(_,j)=>{
       const v=j/22,t=(.86*v-.32+i*.33)*tau,r=3.66+sin(v*PI)*(.55+.54*sin(2*t+i))
       const w=.08+.135*sin(v*PI)
       return [s*cos(t)*r,sin(t)*r,.3+sin(t+i*2.6)*2.31,w,w*.59]
     })
     lock(bun,path,pal,.1+i*.2,{m:46,n:9})
   }
   fringe([[s*11.97,5.24,-2.17,.55,.52],[s*15.54,1.79,-2.77,.58,.43],[s*17.66,1.25,-3.41,.39,.37],[s*18.79,2.25,-4,.2,.12],[s*18.62,3.27,-4.29,.021,.012]])
  }
  fringe([[-.46,13.87,1.52,.67,.91],[-1.73,17.08,2.73,1.22,.7],[-1.2,19.88,2.49,.82,.54],[1.87,21.87,1.96,.53,.23],[5.09,21.33,1.15,.23,.12],[6.08,20.09,.67,.017,.017]])
  const g=rot(group(h,[10.23,6.86,5.59]),-12,42,3.5)
  pipe(g,[[-3.26,-2.09,-1.1],[-3.08,-2.41,-.07],[-1.05,-.15,-.41],[.71,.76,-.77],[.62,.86,-3.38]],.14,brass,4)
  starglass(g,4.02,nz)
  const little=rot(group(g,[-3.13,-2.76,.637]),4,-9,-9)
  starglass(little,1.54,nz)
 }else{
  const s=f?1:-1
  if(f)rosette(h)
  else {
  const b=rot(group(h,[s*10.378,4.05,-.131]),8,s*22,s*9)
  bow(b,[0,0,0],1.628,0x1d8366,1.289)
  strap(b,[[0,-.45,-.55,2],[s*1.4,-5,-.41,2.26],[s*1.75,-11,-.06,2.41]],0x3f9581)
  }
  const o=rot(group(h,[s*(f?10.01:9.118),f?5.922:7.41,f?5.415:6.513]),-16,s*38,-s*11)
  if(f){const flower=sun(o,0,0,0,4.22);flower.scale.set(1.006,1.11,1.159)}
  else knot(o,0,0,0,4.924)
 }
}
export function tresses(g,id){
 const pal=palettes[id], [dark,base,hi,tip,ink]=pal,twin=id<2,nz=id===1,f=id===2,A=id===3,rand=seed(562+id)
 mantle(g,id)
 for(const s of S){
  // The upper mantle opens over the shoulder blades. These locks
  // share the head motion at the roots and acquire their own lag
  // below the shoulder before joining the outer curls.
  for(let k=0;k<3;k++){
   const u=k/2,shift=sin((id+1)*.87+k*2.16+s*1.07)
   const az=(A?.991:nz?1.038:f?.94:.969)
   const len=(A?77:f?64:nz?49:58)+6.23*shift-4.17*u
   const path=Array.from({length:18},(_,j)=>{
    const v=j/17,t=shift+v*(A?14.1:nz?12.31:10.16)+u*3.782
    const r=sm(.063,.75,v),knot=sm(.035,.394,v)
    const width=(1.222+.431*cos(2*t)+sin(v*PI)*1.147)*sm(-.13,.213,v)*(.994-.987*sm(.562,1,v))
    const x=8.806+(1.42+u*1.91)*sm(0,.198,v)+az*r*(11.39+8.637*u)+knot*(A?3.13:nz?3.973:3.398)*sin(t)-r*sm(.801,1,v)*5.91
    const z=-.467-u*4.771-knot*(6.63+4.81*u)-v*(7.76+6.34*u)+r*5.138*cos(t+.56)
    const y=11-v*len+r*(1.936*cos(t*.671)+.729*sin(t*1.167))-sm(.04,.634,v)*(nz?1.871:3.667+7.43*u)
    // Tuck the long locks below the top layer. A slight offset in
    // emergence lets the three sweeps overlap at the cheek.
    const comb=sm(.091+.027*k,.523+.071*k,v),tail=sm(14,1,y)
    const rootx=(7.41-1.16*u)*(1-.126*tail)
    const rootz=-2.-.38*tail-5.4*u
    const bridge=sm(7.,-10.,y)
    const xx=mix(rootx,x,comb*(.34+.66*bridge))+sm(.19,.59,v)*(1.62+u)*sin(1.47*t+.744*s)
    const zz=mix(rootz,z,sm(.031,.593,v))-1.66*sm(.19,.547,v)
    return [s*xx,y,zz,width,width*.547,s*(-25.72+23.6*shift+32.75*sin(t*1.41))]
   })
   for(let sweep=0;sweep<2;sweep++){
     const smoothed=path.map((p,j)=>(!j||j>=path.length-1)?p:p.map((val,l)=>l<3?.48*val+.26*(path[j-1][l]+path[j+1][l]):val))
     path.splice(0,path.length,...smoothed)
   }
   lock(g,path,pal,.142+.095*k,{m:71,n:15,wave:.426+.029*k,long:true,color:(u,v)=>blend(blend(dark,base,.58+.324*sm(.1,.584,v)),tip,(.59+.15*sin(u*6.28))*sm(.489,.979,v))})
   if(k===0||k===2||k===4){
     const fly=path.map(([x,y,z,r,d,a],i)=>[x+s*r*(.947+.53*sin(i*.41+shift)),y-r*.21,z+d*.73,.146*r,.122*d,a+21*s])
     lock(g,fly,pal,.123*k,{m:76,n:8,wave:.426+.029*k,long:true})
   }
  }
  for(let k=0;k<(f?3:2);k++){
   const front=k===0,sw=s===-1?-1:1
   const path=front?[[6*s,11,-1,2.11,2.66],[8.34*s,7,1.67,2.22,2.26],[8.71*s,3.49,4.261,2.169,1.852],[8.84*s,-.53,4.681,2.182,1.647],[8.45*s,-4.32,7.782,2.05,1.64],[8.43*s,-10.42,13.879,1.91,1.478],[10.09*s,-17,15.91,1.54,1.36],[9*s,-23,15.9,1.37,1.32],[7.13*s,-28,15.2,.73,.69],[7.12*s,-31,14.27,.03,.04]]:[[6.9*s,11,0,1.16,1.49],[7.95*s,1,-3.98,1.39,1.28],[9.4*s,-7.12,-8.26,1.49,1.19],[17.48*s,-12,-12.51,1.21,.91],[22.31*s,-17,-13.01,.73,.72],[21.46*s,-22,-16.54,.02,.04]]
   if(f&&front)path.push([8*s,-36,14.2,.6,.51],[10.6*s,-42,18.71,.48,.41],[13.11*s,-40.11,19.92,.023,.032])
   if(f&&front){path[9].splice(3,2,.76,.61);for(let p of path)if(p[1]<-.05){p[0]*=1+.109*sm(2,-7,p[1]);p[2]+=2.66*sm(-1.37,-9.68,p[1])+sm(-26,-43,p[1])*5.1}}
   if(A||nz)for(const a of path){if(a[1]<-4)a[1]=-4-(abs(a[1])-4)*(A?.72:.661);a[3]*=.819;if(a[1]<0)a[2]+=.54}
   if(front)for(const a of path){
     const t=sm(2,-16,a[1]),roll=sin(.224*a[1]+s*.761)
     a[0]+=s*(A?2.61*t+.89*roll:nz?1.94*t+1.46*roll:f?.42*t+1.15*roll:t*.81+2.15*roll)*sm(4,-6,a[1])
     a[0]+=s*(A?1.26:.78)*sm(7,-4,a[1])*sm(-14.,-5.,a[1])
     if(a[1]===-.53)a[2] -=.47
     if(twin)a[2]+=2.63*sm(4.37,-4.821,a[1])*sm(-17.,-8.21,a[1])
     if(f)a[2]+=4.787*sm(3.67,-4.74,a[1])*sm(-13.6,-4.,a[1])
     if(!nz&&!A&&!f&&a[1]<-13)a[1]=-13+(a[1]+13)*.814
     if(!f){a[3]*=1-.13*t;a[4]*=1-.21*t}
     if(f){
       const d=sm(6.3,-10.,a[1])
       a[0]-=s===1?(2.912*d+1.173*sin((-a[1]+.3)*.124)*d):.871*d
       a[3]*=1-.31*d
       a[4]*=1-.27*d
     }
    }
   if(k===2)for(const a of path){a[0]*=1.09;a[3]*=.28;a[4]*=.37;a[1]*=1.3}
   lock(g,path,pal,.3+k*.32,{wave:front?.059:.46,long:true,n:18,fall:!A&&front})
   if(front){
    const wirelock=path.map(([x,y,z,w,d])=>[x*.924+1.623*s*sin(y*.309),y+.631,z+1.773*sm(4,-13,y),.175*w,.196*d])
    if(f){
       const thread=path.map(([x,y,z,w,d])=>[x*1.241+1.534*s*sin(y*.204-.63),y-.213,z+.653*sm(6,-16,y),.089*w,.1*d])
       lock(g,thread,pal,.72,{wave:.148,long:true,n:9,fall:true})
     }
     lock(g,wirelock,pal,.3,{wave:.07,long:true,n:10,fall:!A})
   }
  }
 }
}