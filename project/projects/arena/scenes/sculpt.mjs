import {T,S,tau,PI,deg,vec,max,min,abs,sqrt,pow,exp,sin,cos,mix,sm,sat,through,sample,seed,grid,tint,blend,group,rot,wire,ball} from './atelier.mjs'

// Dyes in the deep underlayer, base, reflection, transparent tips and line.
export const dye=[
 [0x403879,0x8987e2,0xd3cbff,0xc19afb,0x3d275f],
 [0x373485,0x6778eb,0xb8daff,0xd094ff,0x331c62],
 [0x8c3618,0xe87231,0xffb878,0xd65520,0x5b2317],
 [0x688379,0xc8d7c5,0xfffbea,0xb5d0bf,0x607e70]
]
export const dimensions=[
 [10.42,13.84,11.27,1.63,-1.2,.36,-.028],
 [10.41,13.767,11.27,1.51,-1.25,.34,.024],
 [10.56,14.634,11.38,1.83,-1.04,.424,-.086],
 [10.66,14.46,11.49,1.76,-1.16,.411,.071]
]
// Spherical coordinates measured from a point just in front of the crown.
// A part in the hair must never cut a notch into the silhouette.
export function dome(i,a,t,pad=0){
 const [X,Y,Z,y,z,b,d]=dimensions[i]
 const s=sin(t),k=cos(t),aX=sin(a)*s,aZ=cos(a)*s
 const x=aX*cos(d)+k*sin(d),h=k*cos(d)-aX*sin(d)
 const l=h*cos(b)-aZ*sin(b),f=h*sin(b)+aZ*cos(b)
 return [(X+pad)*x,y+(Y+pad)*l,z+(Z+pad)*f]
}
const sampleV=(q,t)=>q[Math.min(q.length-1,t)]
function body(h,id){
 const [dark,base,hi,tip,line]=dye[id]
 // Ease the inner cap under the swept locks as they reach the nape.
 // The upper dome and the part keep their original volume.
 const underneath=(p,a)=>{
   const t=sm(.84,1.43,abs(a))*sm(9.41,-.5,p[1])
   p[0]*=1-.176*t
   p[2]=-1.15+(p[2]+1.15)*(1-.137*t)
   return p
 }
 const field=(u,v)=>{
   const a=(2*u-1)*PI,x=abs(a)
   const bottom=.765+.24*sm(.41,1.,x)+1.06*sm(.79,1.89,x)+.65*sm(1.55,3.11,x)
   const t=.00005+v*(bottom+.012*sin(18*a)+.027*sin(8.3*a))
   const p=dome(id,a,t,-.041)
   return underneath(p,a)
 }
 const shade=(u,v)=>{
   const a=(2*u-1)*PI
   return blend(dark,base,.69+.084*sin(18*a+.71*v)+.045*cos(34*a+v)-.19*sm(.65,1,v))
 }
 grid(h,200,65,field,shade,17,{ph:.51})
 // Flowing panels tile the dome. They are gently cambered, tucked into
 // the common base and grow longer at the nape.
 for(const s of S)for(let j=0;j<12;j++){
  const a0=.071+j*.264,ph=(j*.463+(s<0?.014:.73))%1
  const border=(u,v)=>{
   const w=u*2-1,a=s*(a0+.23*w+.074*sin(v*PI)*sin(j*2.72)+.032*cos(2.91*v+j))
   const length=.72+.3*sm(.43,1.,a0)+1.09*sm(.86,1.94,a0)+.54*sm(1.61,2.85,a0)
   const t=.0001+v*(length-.056*w*w+.063*sin(j*2.3))
   const crown=sin(PI*v)**.71
   const lift=(.192-.298*w*w+.06*sin(j*2.6))*(.41+.67*crown)*sm(.12,.51,t)
   const p=dome(id,a,t,lift)
   const f=sm(.51,1,v)*sm(1.06,1.74,a0)
   p[0]+=s*f*(.77+.9*cos(j+.43*v))
   p[1]-=f*(1+.51*sin(j*3.12)+.48*sin(v*13))
   p[2]-=f*.41
   return underneath(p,a)
  }
  grid(h,24,56,border,(u,v)=>blend(dark,base,.49+.34*sin(u*PI)+.15*sm(.04,.16,v)-.24*sm(.5,1,v)),16,{ph})
 }
}
// A three-dimensional swept clump. Width follows a transported cross
// direction. Its front, back, root and tip all have depth.
export function clump(h,id,points,ph,opt={}){
 const pal=opt.pal||dye[id], [dark,base,hi,tip,ink]=pal
 const count=opt.count||Math.max(24,points.length*8),sides=opt.sides||26
 const rows=Array.from({length:count+1},(_,j)=>sample(points,j/count))
 const at=j=>vec(...rows[max(0,min(count,j))].slice(0,3))
 let last
 const sections=rows.map(([x,y,z,w,d,angle=0],j)=>{
   const t=at(j+1).sub(at(j-1)).normalize(),a=angle*deg
   const up=vec(sin(a),.77*sm(5,14,y),cos(a))
   const b=up.clone().cross(t)
   if(b.lengthSq()<.008)b.copy(last||vec(1,0,0))
   b.addScaledVector(t,-t.dot(b)).normalize()
   if(last&&last.dot(b)<0)b.negate()
   const axis=t.clone().cross(b)
   last=b
   return {p:vec(x,y,z),B:b.clone().multiplyScalar(max(.009,w)),N:axis.multiplyScalar(max(.008,d))}
 })
 const fn=(u,v,i,j)=>{
   const a=tau*(u-.5),{p,B,N}=sections[j]
   const x=sin(a),z=cos(a)*(1+.056*sin(3*a+ph*5+v*.38))
   return p.clone().addScaledVector(B,x).addScaledVector(N,z).toArray()
 }
 const shade=(u,v)=>{
   const a=tau*(u-.5),x=sin(a),front=cos(a),val=.98-.16*abs(x)+.09*sin(ph*16+v*3.72)
   let c=blend(dark,base,val-.17*sm(.17,-.1,v)-.31*sm(0,-1,front))
   c=blend(c,tip,.64*sm(.41,1,v))
   c=blend(c,hi,.05+.057*(sin(x*5-.81*v+ph*19)))
   const l=sm(.91,1,abs(x))*(id===3?.38:.57)+sm(.83,.997,v)*.27
   return blend(c,ink,l)
 }
 return grid(h,sides,count,fn,opt.tone||shade,opt.kind||15,{ph})
}
// The front sweeps follow the sphere until the hair clears the forehead.
// Each path is sculpted independently from part to tip.
export function crown(h,id){
 const twin=id<2,N=id===1,F=id===2,A=id===3,D=dimensions[id]
 body(h,id)
 const top=D[1]+D[3],rand=seed(713+id*53),tof=top-15.37
 function blade(path,o={}){
   return clump(h,id,path,o.ph??rand(),o)
 }
 function wisp(path,o={}){
   return blade(path,{...o,sides:o.sides||10,count:39,kind:18})
 }
 const part=[-.47,.35,-.83,.95][id]
 const root=[part,top-(F?1.14:.86),3.25]
 // A taper near the crown leaves the continuous contour intact.
 const b=(x2,bridge,tip,z,weight=1,offset=0)=>{
  const [exit,height]=tip
  const [vx,vy,tx]=bridge
  const s=x2<0?-1:1
  const side=Math.min(1,Math.abs(x2)/5)
  const a=[
   [part+offset,top-1.04,2.62,.18,.12,0],
   [part+.36*(x2-part)+offset,top-1.53,4.58+z*.31,1.19*weight,.58,0],
   [part+.69*(x2-part),top-3.14,6.55+z*.61-.4*side,2.06*weight,.86,x2*3.45],
   [x2,top-5.77,8.31+z*.83-.64*side,2.45*weight,.93,x2*4.7],
   [vx,6.64+tof*.51,9.23+z-.84*side,2.29*weight,.74,vx*5.03],
   [vy,4.19+tof*.23,9.5+z-.84*side,1.69*weight,.587,vy*4.32],
   [tx,2.19+height*.45,9.53+z-.93*side,.84*weight,.354,tx*4.32],
   [mix(tx,exit,.43),height+.66,9.51+z-.92*side,.387*weight,.192,exit*5.28],
   [exit,height,9.29+z-.94*side,.013,.013,exit*5.32]
  ]
  blade(a,{kind:15})
  return a
 }
 if(twin){
   b(3.82,[5.24,5.87,5.59],[4.93,1.67],.09,.674,.28)
   b(-3.53,[-4.64,-5.11,-5.38],[-4.63,1.73],.22,.63,-.11)
   b(1.26,[2.01,1.86,1.07],[-.93,.227],.29,.94,.73)
   b(-1.16,[-2.21,-2.35,-1.47],[1.21,.22],.49,.85,-.31)
   b(.14,[.24,.31,.04],[-1.14,.387],.76,.903,.17)
   // Two long, fine forelocks meet in an X over the bridge.
   wisp([[.83,top-1.19,4.47,.023,.04],[1.71,top-3.63,7.97,.19,.154],[1.44,8.43,10.32,.163,.145],[.62,6.31,10.87,.117,.092],[-.996,4.27,10.95,.109,.079],[-2.46,3.69,10.75,.011,.018]])
   wisp([[-1.12,top-1.34,4.26,.032,.02],[-2.32,top-4.22,8.23,.175,.17],[-2.28,8.38,10.07,.144,.137],[-1.65,6.1,10.76,.11,.131],[-.12,3.69,10.93,.121,.11],[1.37,3.431,10.74,.018,.014]])
   wisp([[-2.4,10.98,8.59,.091,.064],[-3.02,7.79,9.57,.21,.14],[-2.78,3.62,10.19,.17,.12],[-1.51,1.2,10.12,.157,.089],[.33,.54,9.85,.036,.02],[.72,.68,9.51,.01,.01]])
 }else if(F){
   b(-4.04,[-5.71,-6.65,-6.73],[-6.31,.89],.19,.79,-.49)
   b(2.19,[3.97,5.17,6.17],[7.21,.38],.24,.86,.42)
   b(-2.09,[-2.58,-2.21,-1.55],[-.22,.071],.41,.82,-.21)
   b(.54,[1.27,1.05,.34],[1.19,-.27],.46,.77,.37)
   b(-.86,[-1.26,-1.06,-.72],[.63,-.131],.93,.761,-.08)
   wisp([[-.64,top-1.19,4.16,.12,.09],[-2.47,11.55,8.28,.19,.14],[-2.71,7.54,10.32,.19,.13],[-2.48,3.43,10.39,.172,.12],[-1.62,1.13,10.42,.146,.08],[-.39,-.36,9.78,.024,.012]])
   wisp([[-.18,top-1.24,4.27,.02,.02],[1.1,12.68,7.5,.096,.053],[1.32,7.4,10.3,.136,.11],[.89,4.02,10.53,.091,.11],[.51,1.64,10.32,.078,.069],[1.76,.37,9.87,.01,.01]])
 }else{
   b(-2.73,[-4.2,-4.67,-5.21],[-6.34,1.26],.15,.83,-.6)
   b(3.56,[4.94,5.97,6.43],[5.73,1.067],.24,.689,.54)
   b(-.82,[-1.03,-1.82,-2.88],[-4.46,1.44],.34,.68,-.37)
   b(2.47,[2.97,2.4,1.4],[-.68,.13],.49,.84,.54)
   b(.64,[.56,-.07,-.85],[-2.41,.75],.72,.815,-.16)
   wisp([[1.36,top-1.3,4.09,.029,.03],[2.62,11.73,8.86,.157,.071],[2.66,7.07,10.25,.139,.08],[1.83,3.04,10.18,.14,.106],[.84,1.19,10.22,.104,.061],[-1.26,.16,9.96,.021,.018]])
   wisp([[-.33,top-1.53,5.72,.061,.061],[-1.03,10.12,9.49,.147,.104],[-1.1,6.81,10.11,.163,.08],[-2.17,3.18,10.31,.093,.049],[-3.21,1.44,10.24,.013,.009]])
 }
 for(const s of S){
   const mirror=(path,thin=false,opts={})=>(thin?wisp:blade)(path.map(([x,y,z,b,d,t=0])=>{
    const side=sm(5.01,7.55,x)*sm(6.19,1.61,y)*sm(-.13,4.22,z)
    const hollow=sm(5.18,.96,y)*sm(-4.41,-.89,y)
    const push=side*(.697+1.224*hollow+.156*sm(3.,-4.,y))
    const e=(id===3?0:s<0?.08:id===2?.82:.609)*sm(7.165,9.472,x)*sm(2.33,-.126,y)*sm(-5.492,-2.876,y)*sm(.44,3.92,z)
    return [(x+.152*side-e*.53)*s,y,z-push-.407*e,b*(1-.117*e),d*(1-.186*e),t*s]
   }),opts)
   const xs=s*part
   const curve=(id===3&&s===-1)||(id===2&&s===1)
   mirror([[xs+.42,top-1.16,3.04,.26,.16],[2.91+.58*xs,top-2.08,4.71,1.16,.61,18],[5.39,top-4.31,6.34,1.92,.82,29],[6.61,8.14,7.48,1.79,.97,39],[7.21,4.26,7.57,1.46,.76,41],[7.48,1.86,6.87,.98,.52,45],[7.25,.34,6.25,.37,.28,38],[6.62,-.74,6.06,.014,.013,39]])
   // Short soft rolls. A single nested curl frames the face on the
   // far side. The long section sweeps back to expose the earring.
   const open=F&&s>0||A&&s<0||twin&&s>0
   const end=F?(s>0?-4.66:-6.23):A?-5.88:(s>0?-5.16:-4.36)
   const ledge=F&&(s>0)
   const e=ledge?1.08:0
   mirror([[xs+.9,top-1.19,2.62,.27,.16,9],[4.74+.39*xs,top-2.2,3.6,1.35,.74,19],[7.74,top-5.06,4.35,2.13,1.31,45],[9.34,6.37,4.69,2.1,1.38,59],[9.25,2.26,4.91,2.31,1.36,59],[8.94-e*.43,-.78,5.02,2.24-e*.44,1.25,57],[8.03-e*.62,end+1.78,5.5,1.28-e*.39,.82,49],[7.01-e*.5,end+.82,5.98,.744-e*.27,.51,35],[F?6.21:5.81,end+.23,F?5.29:6.21,.29,.22,24],[F?5.75:4.93,end+.29,F?5.41:6.54,.011,.014,21]])
   const curls=twin?(s>0?[
      [-1.46,4.94,.931,1.21,1.24],[-2.86,4.43,.773,1.02,1],[-3.86,4.31,.54,.84,.64]]:
     [[-2.49,4.14,1.21,1.32,1.1],[-3.71,5.88,.81,.81,.62]]):
    F?(s>0?[[-1.69,5.81,.74,.82,.64],[-3.29,5.09,.83,.74,.63],[-4.82,4.79,.39,.79,.73]]:
     [[-2.49,5.14,.92,1.16,.97],[-4.34,6.08,.693,.91,.73]]):
    (s<0?[[-2.23,4.73,.934,1.057,.53],[-3.58,4.24,.63,.97,.51],[-4.84,4.94,.937,.96,.34]]:
     [[-2.36,5.78,1.02,.87,.47],[-4.52,4.88,.637,1.03,.46]])
   for(const [j,[y,tip,w,fall,curl]] of curls.entries()){
     const bias=F?-.011:(twin?.176:.094)
     const pts=[
      [6.19,10.06,5.66,.086,.061,18],[7.82,6.46,6.27,1.18,.72,43],[8.1+j*.31,2.53,6.51-j*.26,1.41,.79,42],
      [7.84+j*.29,y+2.54*fall,6.77-j*.27,1.21,.7,33],
      [7.27+j*.27,y+1.16*fall,6.99-j*.25,.923,.52,31],[6.69+j*.34,y+.37*fall,7.21-j*.26,.529,.322,27],
      [mix(tip,6.64+.32*j,.46),y-.12*curl,7.35-j*.21,.29,.178,15],
      [tip+.29,y-.19*curl,7.43-j*.17,.097,.058,12],[tip,y-.063*curl+.069,7.51-j*.141,.012,.011,12]]
     for(let k=0;k<pts.length;k++){
       const p=pts[k],f=sm(1,6,k)
       p[0]+=f*bias;p[3]*=w;p[4]*=w
       p[1]+=f*sin(j*2.6+.85*s)*.079
       p[2]+=f*(A?.039:F?-.048:.023)-sm(2.1,6,k)*(.413+j*.061)
       if(F&&s>0)p[3]*=.86
     }
     mirror(pts)
     if(j===1||A&&j===0)mirror(pts.map(([x,y,z,w,d,a],k)=>[x+.14+.19*cos(k*.6),y-(A?.293:.192)*sm(2,6,k),z+d*.89+.046,max(.014,w*(A?.078:.069)),max(.013,d*.07),a]),true)
   }
   if(!curve){
    for(let j=0;j<2;j++)mirror([[5.06,top-2.7,3.3,.052,.031,35],[9.31,8.57,4.26,1.44,1.08,54],[10.1+j*.91,3.56,3.81,1.52,1.04,62],[10.51+j*.42,-.31,2.44,.97,.71,64],[10.64-j*.47,-5.62,1.94,.48,.39,62],[F?12.36:9.81,-9.91,.78,.012,.016,51]])
   }
   if((twin||F)&&s>0){
    // A temple strand falls in front of the upper helix, then curls
    // away from the stud. The inner cheek locks stay under it.
    blade([[6.82,9.55,5.43,.12,.124,26],[8.82,6.08,5.964,1.164,.644,43],[9.27,2.803,5.332,1.09,.769,52],[9.11,.429,5.034,1.084,.729,54],[8.716,-1.125,5.178,F?.636:.894,.516,46],[8.091,-2.591,5.274,.767,.446,37],[7.016,-3.94,5.916,.593,.327,31],[6.166,-4.371,6.314,.279,.171,19],[5.623,-4.449,6.525,.019,.014,16]])
   }
   // A rising pair of lifted curves marks the crown part. The line
   // underneath turns into the deeper underlayer between two panels.
   const c=A?.57:1
   
   const apex=top-(A?2.21:F?2.359:2.197)
   const sweep=[
    [xs,apex-.14,6.53,.039,.023,1],
    [xs+.71,apex+.91*c,6.16,.343,.219,2],
    [xs*.69+2.12,top-(A?1.58:1.24),5.32,.717,.52,7],
    [4.22+.34*xs,top-2.38,5.36,1.146,.92,25],
    [6.19,top-3.97,5.51,1.436,.854,36],
    [7.84,top-6.04,5.34,1.54,.93,42],
    [8.94,6.19,5.4,.944,.62,51],[9.42,4.26,5.31,.399,.286,54],
    [9.21,2.13,5.15,.016,.012,53]]
   mirror(sweep)
   const crease=sweep.slice(0,7).map(([x,y,z,w,d,t],i)=>[x+.13*w,y-w*.684-.41,z+.863*d+.615,max(.012,w*.218),max(.012,d*.211),t])
   crease[0]=[xs,apex-.3,6.92,.012,.013,13]
   crease.at(-1).splice(3,2,.017,.012)
   mirror(crease,true)
   // A second slim sweep binds the raised part to the front locks.
   mirror([[xs,apex-.29,6.87,.016,.016,7],[xs+.81,apex-.071,6.89,.256,.18,6],[xs*.73+2.21,top-2.87,7.23,.432,.354,14],[4.25,top-4.34,7.97,.594,.42,24],[5.87,9.09,7.89,.408,.28,31],[6.45,7.11,7.98,.052,.052,43],[6.71,6.57,7.93,.011,.011,43]])
   for(let j=0;j<2;j++){
    const f=(F?1.19:A?.94:.68)+j*.516,q=F?-.71:A?.28:.81
    const X=10.18+f
    mirror([[xs+.7,top-1.19,3.76,.011,.011],[6.29,top-3.49,5.6,.154,.124,24],[9.53+f*.41,8.37,5.19,.19,.122,47],[X-.26,5.87,4.61,.159,.121,39],[X+.39,3.71,4.01,.123,.089,43],[X+.53+j*.157,.79,3.29,.089,.067,37],[X+.078,-1.36+q-.79*j,3.34,.081,.066,23],[X-1.07,-2.64+q-j,3.91,.056,.042,16],[X-2.76,-2.86+q-j,4.93,.019,.012,12]],true)
   }
   // Soft ends layer over the nape. Bury their roots in the crown,
   // taper them into the longer dynamic locks coming off the back.
   for(let j=0;j<10;j++){
    const a=1.487+j*.174+.037*sin(j*14+s),p=sin(a),z=cos(a),r=10.67+sin(j*7.37+s)*.13,L=(j%2?12.12:15.77)+2.82*sin(j*1.217-s)
    const h=j*.149+sin(j*1.41),wx=cos(a)*.84*sin(j*2.71)
    const X=p*r,Z=z*(r+.97)-1.2,B=a/deg
    if(open&&j===0){
      mirror([[8.67,8.91,1.41,.37,.49,77],[9.54,4.73,1.32,1.68,.94,79],[9.46,.63,.47,1.87,.873,94],[9.69,-3.31,-.661,1.53,.79,105],[10.25,-7.01,.089,1.67,.61,96],[10.71,-9.63,.54,.97,.48,79],[11.39,-13.61,-.72,.012,.013,57]])
      continue
     }
    const tail=[
      [X*.6,11.93,Z*.48,.12,.11,B*.64],
      [X*.83,9.32,Z*.77,1.42,.58,B*.93],
      [X*.998,5.83,Z*.96,1.76,.74,B],
      [X*1.02+wx*.16,1.06,Z*1.014,1.87,.81,B+7.4],
      [X*1.01+wx*.6,-3.29,Z*1.02-.27,1.55,.68,B+11],
      [X*1.01+wx,-6.39,Z*1.027-.64,1.516,.68,B+8.9],
      [X*1.031+wx*.49,-L*.821,Z-1.31,.77,.45,B+4.16],
      [X*1.12-.471*wx,-L,Z-2.86,.013,.011,B-9]
    ]
    const swing=(F?1.294:A?1.146:.71)*sin(j*4.51+.364*s)
    for(let [i,q] of tail.entries()){
      q[0]+=.74*sm(1,7,i)*swing
      q[2]+=sm(1,7,i)*(.691*sin(3.43*j+i*.77)+.452*swing)
      if(i===7)q[0]+=.449*swing
    }
    mirror(tail,false,{sides:17,count:42})
    if(j%3===0){
     const strand=tail.map(([x,y,z,r,d,t],k)=>{
       const rise=sm(0,4,k),delta=.976+.46*sin(k*1.166+j)
       return [x+rise*(r*delta*cos(a)+(.77+sin(k*1.03+j)*.63)*sin(a)),y+rise*.723,z+rise*(-r*delta*sin(a)+.84*cos(a)),.081*r,.077*d,t]
     })
     mirror(strand,true,{ph:h*.913})
    }
   }
 }
}