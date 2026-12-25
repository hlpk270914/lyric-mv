// The slalom, slingshot and rescue share a single world, a single moving
// camera and a single crossing time for each arch. No cuts at the bar lines.
import {T as Three,U,PI,tau,deg,sin,cos,abs,sqrt,mix,sm,sat,fract,step,bell,max,min,vec,v3,rgb,blend,tint,rot,put,through} from './atelier.mjs'
import {hues} from './fireflies.mjs'
import {move,midway,path,spline,at,part} from './currents.mjs'
const C=0,N=1,A=3,blue=hues[C],pink=hues[N],jade=hues[A]
const flightN=[
 [-2,-751,141,12],[-1,-603,113,97],[-.46,-447,12,141],[0,-296,-39,62],
 [.579,-158,54,-7],[1.358,35,-58,106],[2.149,239,67,-3],[2.794,371,11,72],
 [3.719,573,-92,111],[4.317,783,-111,37],[4.989,947,-23,-89],
 [5.442,926,102,-109],[5.823,943,268,9],[6.216,1073,408,63],[6.848,1429,532,98],[7.81,1961,671,131]]
const flightA=[
 [-2,-471,123,-117],[0,-67,107,-97],[.577,55,72,-146],[1.41,263,157,-93],
 [2.16,409,-12,-130],[2.83,477,126,-126],[3.71,446,303,-201],[4.47,402,366,-137],
 [5.23,324,221,-94],[5.843,317,24,-13],[6.81,408,33,77],[7.568,531,4,27],
 [8.376,631,19,73],[9.49,672,104,16],[9.81,669,114,18],[10.58,649,99,46],[11.371,638,102,39]]
const flightC=[
 [4.13,-573,741,236],[5.72,-326,437,149],[6.413,-116,188,57],[6.82,64,36,-55],[7.235,119,-14,56],[7.919,241,4,168],[8.64,377,42,134],[9.514,437,66,107],[10.376,443,62,73],[11.1,455,69,68]]
const rn=t=>vec(...through(t,flightN)),ra=t=>vec(...through(t,flightA)),rc=t=>vec(...through(t,flightC))
const gates=[.579,1.358,2.149]
function ribbon(f,time,id,position,girth,strength,history,hand=1){
 const p=f.palm(id,hand)
 const upper=u=>{
  const s=time-(1-u)*history
  const c=move(position(s),0,92+13*sin(f.T*2.78+11*u),16*cos(u*9+id))
  return midway(c,p,sm(.73,1,u))
 }
 if(id===N)f.q.neon(upper,girth,strength,1367)
 else f.q.thread(upper,id,girth,strength,741,{speed:.84,loose:1.44})
}
export function sling(f){
 const {T,t,v,a,V,sky,cam,lens,actors,fx,el,q,tip,eyes,palm,foot,play,light,clean}=f
 const s=T-137.3,r=s-2.717,b=s-6.817,x=s-1.358,y=s-5.442,z=s-9.533
 const K=(...k)=>through(s,k)[0],E=(lo,hi)=>sm(lo,hi,s)
 const press=E(.17,1.52),swoop=E(1.827,3.69),spun=E(3.946,5.561),twirl=sin(PI*spun)
 const fly=E(5.154,5.687),leave=E(5.513,6.954),grip=E(8.547,9.77),snap=E(9.254,9.974)
 const n=rn(s),p=ra(s),c=rc(s),Z=V(755+163*E(8.414,10.949),183-71*E(7.948,10.717),-219-151*E(8.451,10.93))
 const signs=gates.map(a=>move(rn(a),0,93,6))
 sky('space',{to:'ice',level:.84,water:0,planet:[.63,.51,-1],orbit:0,factor:.562*grip})
 if(s<7.67){
  const tilt=K([0,24],[.579,6],[1.201,39],[1.661,16],[2.19,4],[2.824,32],[3.78,26],[4.372,17],[5.411,-12],[5.936,-22],[7.117,41])
  const yaw=K([0,68],[.89,89],[1.143,58],[1.754,39],[2.42,91],[3.271,71],[4.69,55],[5.462,71],[6.269,52],[7.633,63])+360*spun
  const bank=K([0,19],[.57,-27],[1.137,24],[1.74,-21],[2.09,-16],[2.812,29],[3.47,41],[4.264,14],[4.978,-51],[5.571,-33],[6.853,16])
  play(N,[[0,'zoom'],[.33,'wheel'],[.853,'dodge'],[1.265,'lean'],[1.734,'vault'],[2.293,'check'],[2.74,'wheel'],[3.473,'dodge'],[4.063,'lean'],[4.593,'draw',{l:'fist',stride:'tuck'}],[4.987,'hinge',{r:'curl',l:'fist',stride:'tuck'}],[5.327,'wheel'],[5.536,'spark',{mouth:.84,stride:'ballet'}],[6.173,'spread'],[6.955,'zoom'],[7.693,'rush']],n,[tilt,yaw,bank],{clock:s,pivot:true,force:.817+.18*twirl,gaze:.391,blinks:[1.926,3.681,4.883],sway:[-13+4*sin(s*3)-6*fly,14+11*twirl, -21+13*twirl]})
 }
 const lean=K([0,17],[1.737,-6],[3.711,23],[5.423,4],[5.977,34],[6.59,19],[7.661,-12],[8.449,-33],[9.183,-41],[9.72,1],[11.213,8])
 const turn=K([0,41],[1.6,-13],[2.501,18],[3.371,53],[4.211,22],[5.178,19],[6.731,63],[7.416,42],[8.489,-42],[9.48,-49],[10.53,-36],[11.016,-18])
 const bank=K([0,-9],[1.521,7],[2.763,-13],[4.7,2],[6.628,19],[7.667,3],[8.786,-27],[9.533,-9],[10.914,1])
 play(A,[[0,'orbit',{look:[5,-32,-3]}],[.71,'halt'],[1.43,'pull'],[2.19,'open'],[2.786,'check'],[3.624,'draw'],[4.479,'orbit'],[5.271,'halt'],[5.69,'reel'],[6.181,'shield'],[6.916,'chase'],[7.526,'check'],[8.213,'shield',{look:[-7,19,5]}],[8.936,'reel',{look:[11,-21,9]}],[9.533,'miss',{r:'reach',l:'screen',look:[12,-31,7]}],[10.212,'see',{r:'offer',look:[4,-23,-2]}],[10.908,'know',{r:'offer',look:[6,-16,3]}]],p,[lean,turn,bank],{clock:s,pivot:true,gaze:-.49+.877*press-.941*E(7.68,8.89),blinks:[.71,3.13,5.465,7.553,9.692],force:.74-.361*snap,sway:[-18+32*E(6.11,8.4)-26*snap,12+7*bell(z,.26),-19+21*snap]})
 if(s>5.47){
  const rush=E(7.137,9.367)
  play(C,[[5.46,'rush'],[6.15,'chase'],[6.849,'lean'],[7.687,'zoom'],[8.477,'draw'],[9.123,'snap',{l:'drive'}],[9.703,'part',{l:'guide',look:[-3,18,2]}],[10.358,'offer',{look:[3,21,6]}],[10.96,'weigh']],c,[24-23*rush,58-24*rush,11-19*rush],{clock:s,pivot:true,gaze:.53,blinks:[6.981,8.109,10.62],force:.94-.511*rush})
 }
 // The camera briefly stays with the rebound before the pan back to the hand.
 const chase=midway(move(midway(n,p,.45),17,91,0),move(n,23,112,-8),E(1.831,3.517))
 const wheel=midway(chase,Z,.169*E(2.442,4.37))
 const meet=midway(p,c,.43)
 const relay=midway(move(p,34,113,0),move(meet,46,103,13),E(6.243,7.589))
 const handA=palm(A,0),handC=s>5.47?palm(C,1):c
 const target=midway(handC,handA,.53)
 const leanIn=E(7.96,10.976)
 const pullBack=E(5.361,7.026)
 const center=midway(midway(wheel,relay,pullBack),move(target,-3,-3,0),leanIn)
 const span=K([0,457],[.801,408],[1.41,454],[2.298,424],[3.759,368],[4.631,391],[5.31,302],[5.89,572],[6.579,601],[7.622,494],[8.642,427],[9.847,349],[11.14,269])
 const orbit=K([0,-9],[.947,8],[2.331,19],[3.49,-17],[4.533,-34],[5.683,-14],[6.673,17],[7.983,13],[9.498,-3],[11.128,-13])
 const pitch=K([0,-11],[1.557,7],[2.711,17],[3.78,6],[4.51,-5],[5.348,-12],[6.77,17],[8.43,13],[10.919,-9])
 const roll=K([0,1],[.62,-8],[1.528,11],[2.387,-8],[3.147,9],[4.271,-14],[5.518,-17],[6.44,9],[8.194,11],[10.908,-7])
 cam(center,span,orbit,pitch,roll,41)
 lens.span=221
 lens.tide={Z,signs,s,x,y,z,n,p,c,handA,handC,target,roll}
 const start=sm(3.866,2.317,s)
 if(start>.002){
  for(let j=0;j<3;j++){
   const ct=gates[j],e=s-ct,beat=bell(e,.169)
   const phi=(j%2?-1:1)*.42*sin(e*2.346-.39)
   const P=move(signs[j],0,17*sin(e*3.51),11*cos(e*3.52))
   const lit=start*(.56+.39*sm(-.829,-.231,e))*(1-.671*sm(.269,1.18,e))
   q.orrery(P,151+11*beat,.38,.73*lit,phi,j%2?1:-1,3,phi)
   q.pulse(P,239,A,e,.73*start,phi,.61)
   q.burst(P,N,141,e,683,1.34,{drift:[151,17,j*9],flat:.722,power:.96*start})
   const feed=path(handA,P,19,67,-37)
   if(e<.44)q.thread(feed,A,1.73,lit*(1-sm(-.19,.431,e)),377,{loose:.67,speed:.614})
  }
 }
 if(s<7.67){
  let live=1.-E(6.227,7.57)
  ribbon(f,s,N,rn,2.13+.471*twirl,live*.84,1.41+.382*swoop+1.06*fly,0)
  fx.magic(N,palm(N,1),T,42,278,(.743+.21*twirl)*live)
  light(palm(N,1),N,.473*live)
 }
 const reveal=E(2.237,3.276),coil=E(2.928,4.679)
 const size=36+27*coil-19*fly+21*E(6.417,8.738)-27*grip
 if(reveal>.001){
  const released=E(5.273,6.13)
  const live=1-.456*grip
  const tilt=.287-.622*E(3.263,5.541)
  const radius=size*reveal
  el.singular(Z,radius)
  lens.gravity=[Z,radius,.211*reveal,tilt,reveal*.913]
  if(radius>2){
   q.disk(Z,261+23*coil,tilt,.213,.686*live*reveal,3814,1.37)
   q.orrery(Z,272,.41,.463*live*reveal,tilt+.191*sin(3.39*T),-1,3,.211)
   fx.lines.loop(Z,1.079*radius,1.079*radius,0,0x88ffd5,.039*radius,.83*reveal,0,0,183)
  }
  if(s<7.21){
   const charge=E(3.013,4.052)*(1-E(5.393,6.361))
   const snap=sm(-.26,.078,y)
   const hinge=spline(Z,move(Z,83,-139,71),move(n,26,-41,-19),s<7.21?palm(N):n)
   if(charge>.003)q.thread(hinge,A,2.29,charge*.86,857,{speed:.76})
   const kick=rn(5.442).add(V(0,79,0))
   q.burst(kick,N,249,y,1467,1.68,{drift:[137,124,61],flat:.77,twirl:1.567})
   q.pulse(kick,292,N,y,.91,.17,.67)
  }
  const stretch=E(4.389,5.704)*(1-grip)
  const drag=spline(handA,move(handA,52,51,-31),move(Z,14,96,46),move(Z,41,-15,31),Z)
  if(stretch>.003){
   q.thread(drag,A,2.42,.91*stretch,911)
   const t0=sm(.071,1.573,y)
   q.thread(part(drag,1-t0,1),N,1.81,stretch*.871,611)
  }
 }
 // The force leaves the fastest competitor and pulls the other into the well.
 const rescue=E(6.184,7.981)
 ribbon(f,s,A,ra,1.76,.714*(1-.931*rescue),1.59,1)
 fx.magic(A,handA,T,31,257,.529-.263*grip)
 if(s>5.47){
  ribbon(f,s,C,rc,2.313,.817*rescue*(1-.719*snap),1.798,0)
  const reach=E(7.967,9.519)
  const alive=E(7.827,8.366)
  const thread=path(handC,move(handA,1,7*grip,0),8-6*grip,13-6*snap,-21)
  const seed=thread(reach)
  const scale=alive*(1+.671*grip)
  if(alive>.002){
   q.thread(part(thread,0,reach),C,2.314,alive*.857,879)
   el.jewel(seed,scale,T*91)
   q.genome(seed,12+17*snap,reach,.478+.21*snap,-.38,.31,0)
   q.genome(move(target,7,10,-73),39,grip,(.671+.231*snap)*grip,-.42,.34,1)
   q.pulse(target,297,C,z,.773,.381,.671)
   q.burst(target,C,183,z,1371,1.618,{flat:.721,twirl:-.911})
   lens.tide.crystal=seed;lens.tide.guide=thread
   light(seed,C,.57*alive)
  }
 }
 q.ambient(center,A,2.341,2261,-1.42,.834)
 return true
}