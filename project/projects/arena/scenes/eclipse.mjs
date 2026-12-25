import {T as Three,U,PI,tau,deg,sin,cos,abs,sqrt,mix,sm,sat,fract,step,bell,max,min,vec,v3,rgb,blend,tint,rot,put,through} from './atelier.mjs'
import {hues} from './fireflies.mjs'
import {pin} from './relics.mjs'
import {move,midway,path,spline,at,part} from './currents.mjs'
const C=0,N=1,F=2,A=3,blue=hues[C],pink=hues[N],gold=hues[F],jade=hues[A]

function spiral(f,p,r,turn,tilt,amp=1,n=11800){
 const {T:t,fx,q,a}=f,c=cos(tilt),s=sin(tilt)
 for(let j=0;j<n;j++){
  const [u,v,w,d,e]=fx.table[3189+j],f=(j%9===0?u:u**1.42)
  const phi=(j%3)*2.094+5.41*Math.sqrt(f)+turn*(.53+1.09/(.55+f))+.78*(d+w-1)
  const R=r*(.16+f*(1+.15*v)),h=(v+w+u-1.61)*r*(d**6*.184+.019)
  const X=R*cos(phi),Y=R*sin(phi)*.51+h
  const position=move(p,X*c-Y*s,X*s+Y*c,sin(phi)*R*.87+(e-.5)*r*.036)
  const col=j%12===0?0xef91ff:j%7===0?0xffdfc6:jade[j%4],op=amp*sm(0,.1,f)*sm(1,.61,f)*(.27+.57*v)
  fx.puff(position,r*(.004+.017*e**4),col,op*(.8+.27*a.rms),j%39===0?0:6,phi)
  if(j%23===0)fx.puff(position,r*(.16+.23*e),j%2?0x435ddf:0x09b8af,.095*op,5)
 }
}
function singular(f,core,r,tilt,amp=1,intense=1){
 const {T:t,fx,q,el,lens}=f
 if(r<.01||amp<.01)return
 el.singular(core,r)
 lens.gravity=[core,r,.227*amp,tilt,amp]
 const c=cos(tilt),s=sin(tilt)
 const ring=(a,d,h=0)=>{
  let X=cos(a)*d,Y=sin(a)*d*.179+h
  return move(core,X*c-Y*s,X*s+Y*c,sin(a)*d)
 }
 for(let j=0;j<12;j++){
  const [u,v,w,d,e]=fx.table[2523+j],R=r*(1.14+1.39*u*u),head=t*(.34+1.67*d)+j*2.3
  const fn=z=>ring(head+z*(2+3*v),R,(w-.5)*.11*r)
  const color=j%3===0?0x8ceaff:j%3===1?0x72ffc6:0xc7aeff
  fx.lines.strip(fn,r*(.006+.019*d),color,.185*amp*intense,162,.087)
  fx.lines.strip(fn,r*(.06+.143*v),color,.077*amp*intense,162,.11)
 }
 fx.lines.loop(core,r*1.02,r*1.02,0,0xcffff0,.029*r,.91*amp,0,0,191)
 fx.lines.loop(core,r*1.06,r*1.06,0,0x00b0ff,.08*r,.21*amp,0,0,191)
 fx.gleam(move(core,-r*c,-r*s,0),r*1.29,0x85e5ff,.61*amp)
 fx.gleam(move(core,r*c,r*s,0),r*1.89,0xffdea0,.69*amp)
}
export function rivals(f){
 const {v,T,t,h,x,D,u,a,K,E,M,one,V,sky,cam,lens,stage,actors,props,fx,el,q,tip,eyes,palm,foot,play,light,pen,clean}=f
 const L=fx.lines,hit=bell(x,.27),run=E(h-.42,h+.31),pulse=E(h-.27,h+.03),push=E(h-.85,h+.67)
 if(v==='well'){
  sky('sea',{to:'space',factor:.41,planet:[-.51,.61,-1],level:.73,water:0,orbit:.62})
  const Y=V(41,0,0),B=V(-42,263,42)
  play(A,[[0,'listen',{look:[-16,-16,-7]}],[1.13,'old',{look:[-11,-21,-5]}],[2.41,'know',{r:'offer',look:[-5,-12,9]}],[h-.29,'vow',{r:'catch',look:[1,-14,2]}],[h+.16,'pull',{r:'cupped',look:[9,-9,-4]}],[3.91,'orbit',{r:'offer',look:[6,-14,7]}],[D,'part',{r:'offer',look:[-2,-11,6]}]],Y,[0,-11+21*push,4*sin(t*1.37)],{pivot:true,force:.19+.21*run,blinks:[.92,3.33],gaze:-.42,up:.46-.58*E(1.12,h)})
  const H=palm(A,0,8),anchor=V(12,113,28),X=V(-134,186,-3)
  const route=spline(B,X,V(-48,148,28),H),d=sm(-1.01,h,t),p=route(d)
  const recede=E(.61,h+.86)
  cam(move(midway(p,midway(H,eyes(A),.49),.11+.72*recede),0,7*recede,0),one([0,138],[1.28,249],[h,123],[4.09,148],[D,194]),M(-32,8),M(57,-2),M(-15,4),31)
  const arc=E(h-.63,h+.37)
  const flight=move(p,-12-32*arc,11+26*arc,15)
  el.bird(flight,T,.83,[29-38*arc,-129+77*run,-13*sin(t*2.8)],.35-.22*push)
  el.jewel(p,.91-.85*arc,T*79)
  q.thread(part(route,0,d),C,.81,.78*(1-arc),513)
  q.genome(p,7.97,1,.69*bell(x+.17,.89),-.14,T*.27,0)
  q.disk(H,19+78*arc,.24+.49*u,.31,.17+.39*arc,2972,.69)
  spiral(f,V(-36,25,-163),347,t*.21,-.24,.63,5913)
  q.burst(H,A,86,x,735,1.69,{twirl:1.78,flat:.43})
  q.ambient(anchor,A,1.09,1373,.61,.87)
  light(p,A,.44)
  return true
 }
 if(v==='distort'){
  sky('space',{planet:[.48,.55,-1],level:.91,orbit:.87,water:0})
  const Z=V(-43,146,4),aa=V(108+65*push,9+23*sin(t*1.31),17+128*run)
  play(A,[[0,'part',{r:'offer',look:[-1,-22,6]}],[.82,'vow',{r:'sign',look:[3,-16,8]}],[1.69,'draw',{look:[1,-19,-6]}],[h-.23,'pull',{look:[7,-21,-5]}],[h+.22,'echo',{look:[-5,-13,1]}],[3.83,'orbit',{r:'guide',look:[3,-24,3]}],[D,'halt',{r:'guide',look:[0,-11,7]}]],aa,[0,-41+13*run,6*sin(2*t)],{pivot:true,force:.39+.41*push,gaze:-.5,blinks:[1.51,3.82]})
  const H=palm(A,0,4),R=E(.28,h+1.51)
  cam(midway(move(H,11,7,2),move(Z,19,-22,-3),.11+.89*E(.21,h+.39)),one([0,137],[1.76,346],[h,483],[3.63,551],[D,393]),M(3,-26),M(1,33),M(4,-16),38)
  const orbit=u=>{
   const a=1.47+u*tau*1.21,t=-.23+.66*push,r=141+.66*u
   return move(Z,r*cos(a),r*sin(a)*.59+t*r*cos(a),102*sin(a))
  }
  const start=path(V(-32,174,42),V(-228,141,-23),0,42,28)
  const loop=s=>midway(start(s),orbit(s),sm(0,.46,s))
  const trail=u=>loop(u*(.04+f.u*.94))
  const p=trail(1)
  lens.starlit=p.clone()
  el.bird(p,T,1.72,[-14+7*sin(T),-123+u*423,27*cos(T*3.1)])
  q.thread(trail,F,1.19,.92,1274,{speed:.17})
  q.thread(path(H,Z,13,-28,32),A,1.76,.84,733)
  spiral(f,Z,137+235*R,t*.45,.19+.24*R,.717,12764)
  q.disk(Z,164+101*R,.34,.27,.57,3272,1.11)
  singular(f,Z,8+33*R,.34,.93)
  q.pulse(Z,347,A,x,.87,.31,.41,1.81)
  q.burst(Z,A,332,x,1514,1.86,{flat:.35,twirl:2.61})
  q.ambient(Z,A,2.64,2158,1.41,.79)
  light(H,A,.62)
  return true
 }
 if(v==='answer'){
  sky('space',{to:'eclipse',factor:.25+.41*sin(u*PI),level:.82,planet:[-.57,.44,-1],water:0,orbit:.67})
  const P=V(-157+47*E(.39,2.61)-36*run,26+18*sin(t*1.61),31-47*sin(t*.79)),Q=V(143+14*sin(t*2),58-44*E(1.54,4.02),-32+55*E(2.31,D)),Z=V(0,139,0)
  play(F,[[0,'wing'],[1.04,'scribe'],[1.65,'amend',{look:[3,11,-7]}],[2.16,'script',{l:'drive'}],[h,'send',{look:[2,14,0]}],[3.41,'shield',{r:'book',l:'brace'}],[4.28,'weigh',{r:'book',l:'fist',look:[-4,23,3]}],[D,'page',{smile:-.12,look:[3,19,-6]}]],P,[1,38,-5+7*push],{pivot:true,book:true,hold:true,edit:pose=>{pose.left[2]+=6.4*sm(1.03,1.61,t)*sm(2.115,1.66,t)},force:.53+.27*hit,blinks:[1.44,3.38],gaze:.59})
  play(A,[[0,'orbit'],[1.13,'know',{look:[-1,-21,5]}],[2.12,'pull',{look:[5,-28,2]}],[h+.09,'halt',{look:[-7,-16,7]}],[3.68,'part',{r:'guide',look:[-3,-21,7]}],[4.58,'open',{r:'rise',look:[3,-21,-8]}],[D,'vow']],Q,[4,-41,-4*sin(t*1.43)],{pivot:true,gaze:-.54,force:.43+.34*hit,blinks:[.91,2.39,4.77]})
  const H=pen(F,23,-41,-57),K0=palm(A,0)
  cam(move(Z,24*sin(t*1.32),-18,0),one([0,351],[1.39,277],[2.44,237],[3.1,296],[4.36,331],[D,292]),M(-25,24),M(-9,17),-7+14*push,32)
  lens.span=238
  const k=E(1.49,2.62),d=E(h-.08,3.93),psi=.26+.84*d
  const half=V(21,141,71)
  const fold=spline(H,V(-29,181,32),V(21,164,47),move(half,-44*d,-31*d,0),V(157-249*d,152+78*d,28))
  const S=sm(.77,2.82,t),p=fold(S)
  q.writing(fold,S,.97,.77,631)
  lens.starlit=p.clone()
  el.bird(p,T,1.48,[-17,72-136*d,17*sin(2.91*t)],.43*run)
  q.orrery(Z,102,.61*(1-run),.81,1.08*push,-1,3,-.36)
  q.thread(path(K0,Z,0,49,12),A,1.31,.76,576)
  q.disk(Z,129,psi,.31,.75,2872,1-.54*d)
  singular(f,Z,23+17*push,psi,.78)
  spiral(f,V(-12,83,-236),512,t*.26,-.32,.69,7641)
  q.petals(move(Z,-39,4,-21),214,x,26,{size:.79,spread:1,whirl:2.86,gravity:.57})
  q.burst(half,F,161,x,927,1.87,{drift:[-86,6,-22],twirl:1.69})
  q.pulse(Z,228,A,x,.71,.71,.54)
  q.ambient(Z,A,1.61,2260,-1.41)
  light(H,F,.58)
  return true
 }
 if(v==='refuse'){
  sky('eclipse',{to:'dark',factor:.67*u,sol:.29,level:.68,water:0})
  const k=sm(0,h,t),turn=E(h-.41,h+.49)
  play(F,[[0,'page',{look:[2,18,-5],smile:-.04}],[.92,'amend',{look:[-1,28,6]}],[2.17,'script',{look:[-7,14,1],smile:-.17}],[h,'scribe',{l:'offer',look:[8,19,2],smile:.02,arch:.59,mouth:.33}],[3.37,'read',{l:'wait',look:[13,8,-2],smile:-.27}],[4.13,'weigh',{r:'book',look:[13,14,2],smile:-.22}],[D,'scribe',{look:[1,24,0],smile:0}]],[-71,2+4*sin(t),0],[0,19-9*push,0],{book:true,hold:true,gaze:.56-.42*k,blinks:[1.29,3.38],force:.36})
  const H=move(palm(F,1,5),7,0,1),K=eyes(F),Z=V(41,151,27),p=pen(F,-31,-12,-6-21*turn)
  const fn=spline(V(-13,230,12),V(91,217,66),V(108,122,-6),V(19,87,-39),V(-17,119,1),H)
  const bird=fn(k)
  cam(midway(bird,move(K,5,-6,7),.11+.89*E(.76,4.31)),one([0,111],[1.46,224],[h,114],[3.4,97],[D,61]),M(-28,7),M(16,-3),M(9,-4),25)
  q.disk(move(Z,67,-11,-78),152,.39,.54,.61,3744,-.73)
  singular(f,move(Z,67,-11,-78),26,.39,.6)
  q.thread(part(fn,0,k),F,.79,.71*(1-.84*turn),622)
  el.bird(bird,T,.87,[12-12*turn,81-159*sm(1,2.31,t),-13*sin(t*3)],turn*.93)
  q.burst(H,F,41,x,432,1.37,{flat:.36,twirl:1.37,power:.53})
  fx.magic(F,p,T,12,133,.26*sm(4.71,.92,t))
  q.ambient(K,F,.73,951,.61,.71)
  light(bird,F,.28)
  return true
 }
 if(v==='lock'||v==='inhalation'){
  const last=v==='inhalation'
  sky('dark',{to:last?'eclipse':'space',factor:.28,level:.73-.29*run,water:0,orbit:0})
  const cap=sm(h-.77,h+.21,t),P=last?V(0,166,0):V(0,143,2)
  if(!last){
   play(A,[[0,'open',{look:[0,-27,3]}],[.71,'orbit',{look:[4,-14,-4]}],[h-.26,'pull'],[h,'hinge',{r:'fist',l:'heart',look:[-3,-25,-6]}],[2.21,'echo',{look:[-17,-12,-5]}],[D,'orbit',{look:[-3,-23,3]}]],[125+79*cap,2+33*sin(t*1.63),67-49*cap],[0,-27-23*run,9*sin(t*1.38)],{pivot:true,gaze:-.47,blinks:[1.26],force:.47+.47*cap})
   const p=palm(A,0)
   cam(midway(move(eyes(A),-16,-12,4),P,E(.11,1.96)),one([0,108],[.81,211],[h-.21,277],[h+.43,671],[D,951]),M(21,-11),M(4,-6),M(3,-12),37)
   q.thread(path(p,P,7,-31,31),A,2.09,.67,654)
   fx.magic(A,p,T,31,321,.63)
   q.burst(P,A,426,x,2393,2.17,{twirl:-1.53,flat:.52,power:.65})
   q.pulse(P,472,A,x,.81,.37,.29,2.16)
   light(p,A,.41)
  }else{
   cam(P,one([0,1041],[1.12,509],[h+.03,273],[D,216]),M(-7,0),M(4,0),M(9,0),35)
   for(let i=0;i<4;i++){
    const b=i*PI/2
    const f=z=>{
     const a=b+z*4.3+t*.39,r=491*(1-z)
     return move(P,r*cos(a),r*sin(a),r*.27)
    }
    q.thread(part(f,.97*sm(.23,h+.21,t),1),i,2.63,.83*(1-cap),1122,{speed:.73})
   }
  }
  const S=last?1-.98*sm(.16,h+.27,t):1-.67*cap
  if(last)stage.gate(T,[0,159,-277],last?1.41:1.1,{spin:38+84*sm(-2,h+.09,t),tilt:1-cap*.97,black:.83+.17*cap,lit:0})
  if(!last)lens.veilGate=P.clone()
  spiral(f,P,492*S,T*.52+t*cap*.61,.19,.61*(last?1-cap:1),11213)
  singular(f,P,58*S,.16+.47*cap,1-.81*(last?cap:0))
  if(!last&&lens.gravity)lens.gravity[2]*=E(1.27,1.87)
  q.disk(P,216*S,-.34+.67*push,.23,.74*(1-cap),3729,1.74,t*3.1)
  if(last)fx.gleam(move(P,0,0,4),24-13*cap,jade[3],.97)
  q.ambient(P,A,3.51,2637,1.73,.77*(1-.77*cap))
  return true
 }
 if(v==='borrow'){
  sky('sea',{to:'ice',factor:.73*run,water:0,level:.71,orbit:.41,planet:[.53,.4,-1]})
  const k=E(.67,h+.16),stretch=E(h-.09,D-.04)
  play(A,[[0,'know',{r:'offer',look:[7,-11,-5]}],[.92,'pull',{r:'cupped',look:[12,-11,-4]}],[1.59,'weigh',{r:'cupped',l:'heart',look:[14,-27,1]}],[h-.37,'draw',{r:'fist',look:[2,-13,4]}],[h+.14,'halt',{r:'guide',look:[-3,-7,5]}],[3.38,'raise',{l:'flare',r:'guide',look:[-7,-24,6]}],[D,'spread']],[-8+19*stretch,4*sin(t*1.19),7],[0,-17+34*stretch,2*sin(t*1.5)],{pivot:true,force:.23+.44*run,gaze:-.46,blinks:[.64,2.21]})
  const p=palm(A,0,11),H=eyes(A),c=midway(H,p,.52)
  cam(midway(c,V(-29,117,9),k),one([0,106],[.94,84],[1.86,107],[h-.22,139],[h+.39,235],[D,364]),M(16,-22),M(8,-7),5-14*k,32)
  stage.hall(-121,-21,1.11)
  el.jewel(p,1.19*(1-run),T*63)
  q.genome(p,9+23*push,sm(.16,2.16,t),.66,-.63+.44*push,1.87+.46*t,2,C)
  q.genome(move(p,-28*push,0,-71*push),21+33*push,k,.73*k,.41,-.71+.29*push,2,A)
  const flight=V(-326,16,37),end=V(512,67,-241)
  for(let j=0;j<4;j++){
   const fn=z=>{
    const a=z*tau+.39*T+.11*j,R=86+j*9
    return midway(move(p,R*cos(a),R*.42*sin(a)+cos(a)*24,R*sin(a)),move(midway(flight,end,z),0,11*j,23*j),push)
   }
   q.thread(fn,j%2?A:C,1.39,.72,607,{speed:.47})
  }
  el.bridge([-337,11,26],[632,61,-132],18,33.23,T,{cols:3,boost:stretch,progress:1.19*stretch,lift:7})
  q.burst(p,C,198,x,1149,1.82,{drift:[-126,-51,113],twirl:.92,power:.64})
  q.pulse(p,179,A,x,.84,.17,.42)
  q.ambient(c,A,.98+stretch,1383,1.43)
  light(p,C,.61)
  return true
 }
 if(v==='lastpage'||v==='silence'){
  // The return wave catches the two pilots. Keep them in the same world.
  // Track the sheet thrown out of the gate until it brushes the book.
  const t=T-155.025,h=2.717,b=t-4.175,x=t-h,y=t-5.442
  const K=(...k)=>through(t,k)[0],E=(lo,hi)=>sm(lo,hi,t)
  const grow=E(.14,h+.09),halt=E(h-.33,h+.47),recoil=E(h-.13,4.404)
  const lose=E(2.638,3.579),turn=E(3.147,4.967),closed=E(4.384,5.541)
  sky('ice',{to:'dark',factor:.19+.76*halt,water:0,level:.77,orbit:.46-.41*halt})
  const G=V(314,157,-97),K0=move(G,-37,0,58)
  lens.gate=K0.clone();lens.almanac=t
  const n=V(-362+483*grow-37*recoil+138*E(3.79,5.16),8+52*sin(t*1.128)+138*recoil+122*turn,39+23*sin(1.31*t)+72*recoil)
  const B=V(-581+558*grow-66*recoil,-8+47*grow-19*recoil-12*turn,-84+22*sin(t*3.14)-19*turn)
  if(t<5.37)play(N,[[0,'zoom'],[1.23,'rush'],[2.13,'chase'],[h-.21,'vault'],[h+.18,'shield'],[3.62,'reel'],[4.15,'check'],[5.37,'spread']],n,[27-47*halt-14*turn,62-33*recoil,-9+38*recoil],{clock:t,pivot:true,gaze:.58-.813*turn,blinks:[h+.12],force:.84})
  play(F,[[0,'send'],[1.33,'script'],[2.04,'wing'],[h-.13,'send',{l:'drive'}],[3.22,'shield',{r:'book'}],[4.075,'page',{smile:-.27,arch:.58}],[4.619,'weigh',{r:'book',l:'wait',look:[13,3,6],smile:-.32}],[5.442,'read',{look:[19,-14,-4],smile:-.27,arch:-.43}],[6.317,'scribe',{look:[12,-6,-6],blink:.99,smile:-.22}],[7.292,'page',{l:'offer',look:[8,11,6],smile:.17}]],B,[16-21*halt+5*turn,57-23*recoil-43*turn,8*recoil-8*turn],{clock:t,pivot:true,book:true,angle:16+60*closed,tilt:-35+11*closed,hold:true,force:.76-.51*turn,gaze:.51-.539*closed,blinks:[.61,h+.36,5.46]})
  const hand=palm(F,1,13)
  const fn=spline(hand,move(n,-63,174,-32),move(n,79,166,-21),K0)
  const r=fn(sm(-1.2,h,t))
  const P=pin(props.volume.root,0,7,0),Q=palm(F,1,6),H=eyes(F)
  const c0=midway(midway(move(n,0,114,0),move(B,0,97,0),.39),K0,.092+.358*grow)
  const c1=midway(move(B,14,123,23),midway(P,H,.51),E(3.552,5.331))
  cam(midway(c0,c1,turn),K([0,314],[1.71,328],[h-.07,293],[3.48,414],[4.12,309],[4.918,166],[5.69,117],[6.312,81]),K([0,8],[3.254,-7],[4.131,-12],[5.81,13]),K([0,7],[3.059,-5],[5.841,9]),K([0,-6],[3.697,8],[5.869,-3]),38-10*turn)
  lens.span=211-103*turn
  if(t<4.833){
   if(t<h+.168)lens.starlit=r.clone()
   lens.ride=n.clone()
   for(let j=0;j<4;j++){
    const rail=s=>move(midway(V(-734,24,121),K0,s),0,17*(j-1.58)*(1.-.31*s),-18*j)
    q.thread(rail,j%2?C:A,1.764,(1.-halt)*.683,467,{speed:.587})
   }
   el.bird(r,T,1.94*(1-E(h,h+.24)),[1,82,-19*cos(2*T)],.54*halt)
   q.thread(part(fn,0,sm(-1.2,h,t)),F,1.67,.73*(1-lose),813)
   const trail=path(move(n,-613,82,112),palm(N,0),0,46,-53)
   q.neon(trail,2.81,.76*(1-E(2.212,4.775)),980)
   q.flock(fn,9,t*.31,.83*(1-halt),79)
   q.burst(K0,F,288,x,1808,1.93,{drift:[-174,41,34],flat:.74,twirl:1.46})
   q.pulse(K0,314,N,x,.83,.61,.72)
  }
  q.petals(K0,289,x+.04,73,{speed:.51,gravity:.36,spread:1.19,whirl:1.38,size:.89})
  const under=spline(K0,move(B,277,247,24),move(B,171,197,87),move(B,94,168,62),Q)
  const a0=E(2.701,5.492),page=under(a0)
  const fade=E(2.673,2.945)
  el.page(page,fade*(.93-.411*a0),[-16-45*a0,207-212*a0,301*a0])
  q.petals(move(B,82,257,-28),269,b+1.289,29,{size:.721,gravity:1.096,speed:.321,spread:1.14})
  q.thread(part(under,sm(3.13,5.436,t),a0),F,.881,.716*fade*(1-closed),454)
  q.burst(P,F,41,y,229,1.09,{flat:.51,power:.53})
  lens.blown=page.clone();lens.binding=P.clone()
  fx.magic(F,page,T,13,136,.36*a0)
  q.ambient(midway(r,H,turn),F,1.83-1.13*turn,1531,-1.61+1.91*turn)
  light(midway(r,page,turn),F,.61-.32*turn)
  return true
 }
 return false
}