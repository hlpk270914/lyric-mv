import {T,S,tau,PI,deg,sin,cos,min,max,abs,sqrt,pow,mix,vec,grid,sm,seed,blend,tint,sample} from './atelier.mjs'

// Each row is a separate pen stroke built around a volume, seen from the back.
// x, y from the nape, radius. The far end of every stroke has its own curl.
const waves=[
 [[8.3,5,1.6],[13,-4,3.94],[23,-10,4.19],[34,-13,3.35],[41,-21,2.43],[39,-27,1.85],[34,-28,.98],[32.1,-25,.02]],
 [[7,6,1.6],[12,-7,4.41],[22,-17,5.7],[36,-23,6.14],[43,-30,4.83],[40,-39,3.57],[33,-44,2.27],[31,-49,1.07],[34,-52,.04]],
 [[6,8,1.95],[11,-12,5.46],[22,-25,6.2],[36,-35,5.7],[46,-40,3.41],[48,-47,2.08],[45,-52,.81],[42,-51,.02]],
 [[5,7,1.81],[8,-13,6.14],[21,-31,6.48],[35,-42,6.23],[41,-50,4.71],[39,-58,3.3],[35,-64,2.3],[38,-70,.88],[44,-68,.07]],
 [[4,7,2.71],[9,-17,6.93],[16,-36,6.41],[29,-46,5.63],[34,-56,5.15],[42,-64,4.45],[46,-72,2.74],[42,-79,1.48],[37,-80,.06]],
 [[3,6,2.13],[6,-18,6.71],[11,-35,7.61],[18,-49,7.18],[29,-62,6.09],[29,-74,4.16],[26,-82,1.97],[20,-83,.255],[19,-80,.025]],
 [[2,8,2.06],[3,-10,6.85],[4,-33,6.98],[9,-51,6.19],[13,-63,5.44],[18,-69,4.18],[20,-77,2.12],[16,-82,.04]],
 [[1.56,5,1.91],[1.21,-9,6.31],[2,-26,6.89],[4,-46,7.1],[1,-65,4.72],[4,-78,2.38],[8,-81,.76],[10,-78,.032]]
]
// Astra's long hair falls in nested curls. The tips turn inward while
// the neighboring sweep is still moving outward. A second ridge of
// mint runs along the edge of a darker green inner layer.
const helix=[
 [[8,5,1.39],[11,.5,2.51],[14,-1.4,2.63],[21,-3.3,2.41],[26,-6,1.95],[26.2,-9.8,1.36],[24,-11.2,.78],[22,-10.6,.028]],
 [[7.6,6,1.9],[9.5,-2.5,3.3],[15,-8.2,3.71],[24,-9,3.47],[31,-11.5,3.49],[36.3,-16.8,3.23],[35.3,-22,2.61],[30.5,-24.5,1.53],[27.7,-21.8,.73],[29,-19.3,.023]],
 [[6,7,2.33],[8.6,-4,4.23],[15,-11.25,4.71],[25,-17.4,5.1],[36,-19.5,4.6],[43,-23,4.26],[47,-28.7,3.1],[45,-35.2,2.83],[39,-37.4,1.65],[34,-35.5,.86],[34.6,-32,.028]],
 [[5,6,2.12],[7,-6,5.3],[18,-15,6.5],[25.4,-22,6.1],[24,-29.5,5.4],[30,-34,5.2],[38.1,-33.3,4.6],[45.5,-36.3,4.8],[49.8,-43.7,4.1],[48.4,-49.7,3.1],[42.7,-52.7,2.14],[38.5,-51.6,1.37],[36.8,-48,.63],[38.9,-46.33,.034]],
 [[4,6,2.77],[6,-8,5.7],[11,-15,6.8],[15,-26.7,7.2],[25,-32,6.7],[32.6,-37.9,5.63],[31,-44.3,5.4],[38,-50.7,4.89],[44,-56.7,4.12],[43,-63,3.61],[37.7,-66,2.4],[32,-63,1.12],[32.4,-59.4,.031]],
 [[3,6,2.41],[3.7,-6,4.81],[8,-17,7.41],[13,-33,7.56],[24,-39.2,7.2],[27,-47,5.6],[24,-53,5.3],[27,-58,4.6],[34,-61.9,4.4],[38.3,-68,3.56],[37,-74,2.46],[32.7,-76,1.79],[29,-74,.92],[30.1,-70.6,.066]],
 [[2,7,2.15],[3,-9,6.7],[4,-25,8.1],[10,-42,8.1],[18,-49,7.11],[19,-57.5,6.28],[14,-65,5.29],[19,-72,4.48],[23,-78,3.21],[21,-84,1.7],[17.5,-84.3,.76],[17,-82,.034]],
 [[1.56,5,1.87],[1.4,-10,6.6],[2,-24.6,7.3],[4,-45,7.9],[1,-54,6.3],[3,-63,5.7],[9,-69.6,5.2],[11.8,-78,4.37],[9,-83.3,2.91],[5.3,-85.2,1.62],[2.3,-83,.081]]
]
const surge=[
 [[8,7,1.9],[14,-1,2.27],[25,-5,2.24],[34,-4,2.66],[40,2,2.38],[39,8,1.58],[33,9,.79],[32,5,.02]],
 [[7,5,2.05],[14,-7,4.19],[24,-12,3.8],[36,-14,5.02],[46,-10,3.77],[48,-3,2.67],[44,2,1.47],[40,1,.47],[40,-2,.03]],
 [[6,6,2.73],[9,-10,5.18],[18,-18,5.45],[28,-21,5.04],[42,-20,4.9],[48,-24,3.01],[45,-30,1.38],[39,-30,.04]],
 [[5,7,2.34],[7,-13,6.1],[14,-22,6.43],[27,-29,5.7],[39,-30,4.75],[45,-36,4.69],[41,-44,2.42],[34,-45,.79],[32,-42,.02]],
 [[4,5,2.29],[5,-16,6.52],[15,-27,6.89],[25,-33,5.69],[32,-44,5.56],[39,-48,4.77],[42,-57,2.94],[36,-64,1.48],[30,-63,.02]],
 [[3,5,2.75],[6,-17,6.38],[11,-34,7.12],[20,-43,6.63],[31,-52,5.38],[31,-62,3.4],[25,-68,1.97],[18,-68,.08]],
 [[2.17,5,2.34],[3,-15,6.19],[4,-35,7.2],[7,-45,6.7],[14,-56,6.44],[20,-60,3.28],[22,-66,.91],[18,-72,.026]],
 [[.78,4,1.94],[1,-13,6.93],[2,-29,7.64],[3,-43,6.55],[3,-52,4.84],[8,-62,2.61],[7,-73,1.38],[3,-75,.06]]
]
const palette=[
 [0x423884,0x8c88ed,0xc0c2ff,0xf9ecff,0x8879d7],
 [0x332564,0x636de6,0x628af4,0xe895ff,0x5e4dcc],
 [0x45171d,0xd26029,0xf78139,0xffaa5e,0xa33620],
 [0x37615a,0x95b8a8,0xbcd9c8,0xe5f5df,0x83ac9e]
]
const Z=vec(0,0,1),up=vec(0,1,0)
function cascade(g,id,s,points,widths,phase,weight,role=0,layer=0){
 const main=role===0,fill=role===1,thin=role===2,ray=role===3
 const [deep,mid,field,tip,darkDetail]=palette[id]
 const curve=new T.CatmullRomCurve3(points,false,'centripetal')
 const width=widths.map(w=>[w])
 const m=main?92:thin?64:77,n=main?22:thin?8:ray?10:16
 const frame=[],centers=[]
 const soften=(list,passes)=>{
  for(let j=0;j<passes;j++){
   const next=list.map((v,i)=>i<1||i===list.length-1?v:v.clone().multiplyScalar(.425).addScaledVector(list[i-1],.2875).addScaledVector(list[i+1],.2875))
   list.splice(0,list.length,...next)
  }
 }
 for(let j=0;j<=m;j++)centers.push(curve.getPoint(j/m))
 soften(centers,id===3?17:id===2?10:17)
 let prior=null,axis=null
 const transport=new T.Quaternion()
 const dims=main?.813:fill?.475:thin?(layer===1?.229:.086):layer===1?.123:.214
 for(let j=0;j<=m;j++){
  const v=j/m
  const center=centers[j].clone(),dir=centers[min(m,j+3)].clone().sub(centers[max(0,j-3)]).normalize()
  const w=max(.009,sample(width,v)[0]),a=phase*tau+v*9.214
  const gleam=(id>1?(.47+.43*sm(.017,.38,v))*(id===3?.695:.706)*sin(v*(id===3?16.32:10.47)+phase*6.28):0)
  const turn=(.083+.546*sin(a+.33*v)+.137*cos(2.3*a+phase)+gleam)*s
  // Keep each broad curl parallel-transported around its own centerline.
  // A branch can double back without reflecting its entire cross section.
  const base=dir.clone().cross(Z)
  if(base.lengthSq()<.008)base.crossVectors(dir,up)
  base.normalize()
  if(prior){
   axis.applyQuaternion(transport.setFromUnitVectors(prior,dir))
   if(axis.dot(base)<0)base.negate()
   base.lerp(axis,.949).normalize()
  }
  prior=dir;axis=base
  const X=base.clone().applyAxisAngle(dir,turn)
  const Y=dir.clone().cross(X)
  const drift=sm(.04,.59,v)*(id===3?(fill?.831:.45):1)
  let lateral=0,depth=0
  if(fill){
   lateral=w*(-.66+.13*sin(a*1.71))
   depth=-.15*w
   center.x+=s*drift*(3.87*sin(a)+1.81)
   center.y+=drift*(2.46*cos(a)-3.07)
   center.z-=3.78*drift
  }
  if(thin){
   lateral=(layer===1?-1:1)*(w*.88+drift*(.43+1.38*sin(a*1.421)+1.26*phase))
   depth=drift*(1.18+2.51*cos(a*1.035))
   center.z+=.88*drift
   center.x+=s*drift*.71
   center.y+=drift*(.84+3.82*cos(a))
  }
  if(ray){
   lateral=w*(layer===1?-.62:.34)*sin(a*.88)+s*(layer===1?1:-1)*drift*.67
   depth=-w*.58
   center.z+=drift*(layer===1?1.7:1.5)
  }
  center.addScaledVector(X,lateral).addScaledVector(Y,depth)
  const taper=sm(-.14,.17,v)*(1-.965*sm(.827,1,v))
  const r=max(.017,w*dims*(thin?.63+.3*sin(a):.979+.131*cos(a))*(thin||ray?1:.851+.18*sm(.052,.392,v)))
  const d=thin?r*.87:ray?r*.55:r*(.448+.087*sin(a+.8))
  frame.push({center,X,Y,r,d,base})
 }
 const rungs=frame.map(k=>k.center)
 soften(rungs,id===3?3:id===2?4:thin?10:7)
 for(let j=0;j<=m;j++){
  const t=j/m,f=frame[j]
  f.r*=1-(id===3?.594:id===2?.691:.761)*sm(id===3?.78:.637,1,t)
  f.d*=1-(id===3?.44:.67)*sm(id===3?.784:.677,1,t)
  f.center=rungs[j]
  const tangent=rungs[min(j+2,m)].clone().sub(rungs[max(j-2,0)]).normalize()
  f.X.addScaledVector(tangent,-f.X.dot(tangent)).normalize()
  f.Y.crossVectors(tangent,f.X)
 }
 const section=(u,v,i,j)=>{
  const {center,X,Y,r,d}=frame[j]
  const a=PI*2*u
  const x=r*cos(a),y=d*sin(a)*(1+.042*sin(3*a+v*2))
  return [center.x+x*X.x+y*Y.x,center.y+x*X.y+y*Y.y,center.z+x*X.z+y*Y.z]
 }
 function dye(u,v){
  const edge=abs(cos(tau*u))
  const vol=sm(.07,.82,v)
  let tone=blend(mid,field,vol)
  const ending=id===0?.879:id===1?.858:id===2?.61:.842
  tone=blend(tone,tip,ending*sm(.43,1,v))
  if(id===1)tone=blend(tone,0x58f0ff,.266*sm(.16,.77,v)*(.5+.5*cos(8*v+phase*5.6)))
  if(id===3)tone=fill?blend(tone,0x305a53,.42):blend(tone,0xdcebd4,.174+.149*vol)
  if(ray){
    const hue=layer===1?0x57f7ff:0xff67ef
    tone=blend(tone,hue,sm(.097,.67,v)*.926)
    tone=blend(tone,0xffeeff,.19*pow(1-edge,3))
  }else if(fill)tone=blend(tone,darkDetail,.137+.17*(1-vol))
  if(thin)tone=blend(tone,layer===1?tip:darkDetail,.37)
  return blend(tone,deep,(.101+.22*(1-vol))*sm(.778,.998,edge))
 }
 grid(g,n,m,section,dye,21+id,{ph:phase,type:1,wave:(u,v)=>weight*sm(.025,1,v)**1.26})
}

export function mantle(g,id){
 const N=id===1,F=id===2,A=id===3,rng=seed(2169+id)
 for(const s of S)for(const [i,path] of (N?surge:A?helix:waves).entries()){
  const phase=rng(),flip=phase*6.28,jitter=(s<0?-.841:1.47)
  const aspect=(N?.942:F?.905:A?.884:.855)*(.97+rng()*.078)
  const l=(N?1.076:F?1.045:A?1.026:.967)*(.98+rng()*.073)
  const thickness=(N?.862:A?.791:F?.628:.808)
  const u=i/7
  const points=[],widths=[]
  points.push(vec(s*(8.37-5.76*u),12.5,-4.446-5.84*u));widths.push(.883)
  for(const [j,[x,y,w]] of path.entries()){
   const v=j/(path.length-1),mixing=sm(.02,.64,v),wind=sin(v*(F?8.6:A?12.43:6.25)+flip)
   const tuck=N&&i<3?sm(0,.7,v)*((s>0?14.28:9.19)-2.29*i):0
   const droop=(F?2.1:A?1.23:N?0:1.74)*(1-sm(1.5,5.7,i))*sm(0,.51,v)
   const height=y*l-droop+mixing*(2.41*wind-.97*jitter)-tuck+(!N&&i<3?sm(0,.541,v)*(A?.41:F?2.9:4.33):0)
   const wide=F?3.07:A?1.031:1.79
   const gather=(1-sm(.65,3.3,i))*(A?.148:F?.106:N?0:.104)
   const fall=sm(.04,.51,v)*sm(1,.46,v)*gather
   const flank=x*(1-fall)*(i<3?(N?.917:1.04)*aspect:aspect)+mixing*(wide*wind+.72*jitter)+(F?1.82:0)*sm(0,.48,v)
   const depth=-4.3-6.94*u-sm(.0,.37,v)*(4.11+u*6.84)-v*(N?8:11.6)-mixing*(21*u+5.19*cos(v*7.69+flip))
   const spiral=A||F?sm(.13,.62,v)*(A?2.1:3.17)*sin((A?13.2:9.17)*v+flip+u*4.11):0
   let z=depth+(i<3?mixing*(A?3.1:F?4.19:N?1.25:5.82):0)+spiral-(N?7.01*sm(.12,.77,v):0)
   if(A){
    // The mass hangs vertically at the shoulder. Lower locks turn
    // towards the outer skirt instead of fanning out behind the back.
    const down=-height,lay=sm(1,46,down)
    const slope=sm(12,52,down)*sm(104,72,down)
    const t=sm(8,32,down)
    const coat=13.41+.322*max(0,down-34)
    const circle=coat*coat-flank*flank
    const inner=.854*sqrt(.5*(circle+sqrt(circle*circle+740.)))+5.814
    const flow=z+lay*(-.432*z+1.32+sin(13.1*v+flip)*1.37)
    const delta=flow+inner+.83*u
    z=flow-.5*t*(delta+sqrt(delta*delta+15.661))-1.02*slope
   }
   const windUp=A?mixing*((i<3?.83:2.09)*sin(v*10.36+flip)*sm(.987,.783,v)-1.627+1.482*cos(v*14.796-i*.87+s*.11)):0
   points.push(vec((flank+windUp)*s,height+(A?.276*spiral+sm(.04,.61,v)*(2.14*cos(10.72*v+i*1.306+flip)-.803):F?.399*spiral:0),z))
   widths.push(w*thickness*(1-.124*sm(.66,1,v))*(1-.132*fall))
  }
  const weight=(.747+.346*phase)*(N?.83:.856)
  for(const [role,layer] of [[0,0],[1,0],[2,0],[2,1]]){
   if(role===2&&(i>4&&layer===1||A&&i<1))continue
   cascade(g,id,s,points,widths,phase,weight,role,layer)
  }
  if(i<5&&(!A||i>0)){
   const near=points.map((p,k)=>{
    const v=k/(points.length-1),a=flip+v*7.94
    const t=sm(.091,.628,v)*(A?(i===0?.138:.75):N?.771:1)
    return vec(p.x+s*t*(1.31+4.29*sin(a)),p.y+t*(-2.32+4.48*cos(a)),p.z+1.8*t+2.54*sin(v*PI))
   })
   const size=widths.map(v=>v*(F?.433:A?.58:.513))
   cascade(g,id,s,near,size,phase+.197,weight*.91,0)
  }
  if((F||A&&i>0)&&i<6){
    // A smaller contour turns inside each sweep. Change the phase
    // independently along its length to expose overlapping curls.
    const second=points.map((p,k)=>{
     const v=k/(points.length-1),a=flip+(A?8.9:8.3)*v+1.23
     const f=sm(.071,.54,v)*(A?sm(.36,.78,v)*.63:.943)
     return vec(p.x+s*f*((A?-2.56:-3.1)+(A?4.41:5.12)*cos(a)),p.y+f*((A?1.87:6.26)+(A?5.03:5.27)*sin(a+.3)),p.z+f*((F?-.91:4.29)+(F?1.73:3.7)*cos(a+.73)))
    })
    const size=widths.map((w,k)=>w*(A?.514:.436)*(1.0+.22*cos(flip+k*1.37)))
    cascade(g,id,s,second,size,phase+.753,weight*.904,0)
   }
   if(A&&i>=1&&i<=5){
   // Light travels down a narrow secondary lock before it turns back
   // into the denser, cooler mass at the nape.
   for(let q=0;q<2;q++){
    const tangles=points.map((p,k)=>{
      const v=k/(points.length-1),a=(i*1.617+q*PI)+v*(11.936+.57*i)+.476*s
      const t=sm(.07,.48,v)
      return vec(p.x+s*t*(-3.43+q*.97+4.76*sin(a)),p.y+t*(5.15*cos(a)-2.83+q*5.53),p.z+t*(-1.88+q*3.93+1.31*cos(a+1)))
    })
    const size=widths.map((w,k)=>w*(q===0?.737:.531)*(1+.243*sin(flip+k*1.874)))
    cascade(g,id,s,tangles,size,phase+.315+q*.273,weight*(.91+.071*q),0)
    if(q===1&&i<5)cascade(g,id,s,tangles,size,phase+.897,weight*.96,2,1)
   }
  }
  if(N&&i<6)cascade(g,id,s,points,widths,phase,weight,3,i%2)
 }
}