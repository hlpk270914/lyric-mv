import {T as Three,U,PI,tau,deg,sin,cos,abs,sqrt,mix,sm,sat,fract,step,bell,max,min,vec,v3,rgb,blend,tint,rot,put,through} from './atelier.mjs'
import {hues} from './fireflies.mjs'
import {pin} from './relics.mjs'
import {move,midway,path,spline,at,part} from './currents.mjs'
const C=0,N=1,F=2,A=3,blue=hues[C],pink=hues[N],gold=hues[F],jade=hues[A]

function wake(f,id,pos,fn,w=2.11,amp=.84,lag=1,side=1){
 const {t,q,palm,actors,T}=f
 const p=palm(id,side)
 const cloud=u=>{
  const s=t-(1-u)*lag,A=move(fn(s),0,99+sin(T*3+u*11)*12,cos(u*9)*28)
  return midway(A,p,sm(.65,1,u))
 }
 if(id===N)q.neon(cloud,w,amp,769)
 else q.thread(cloud,id,w,amp,707,{speed:.89,loose:1.61})
}
// Two phrases, a single route through a single moving reference frame.
// s is shared across the bar line; no positions are baked into the cut.
function chase(f){
 const {T,t,v,a,V,sky,cam,lens,actors,fx,el,q,tip,eyes,palm,foot,play,light,clean}=f
 const s=T-70.475,b=T-74.558,x=T-73.2,y=T-77.3
 const K=(...k)=>through(s,k)[0]
 const j=sm(2.305,3.035,s),push=sm(1.875,3.395,s),open=sm(.24,2.725,s),follow=sm(2.832,4.667,s)
 const flip=sm(5.355,6.885,s),flick=sin(PI*flip),go=sm(6.405,7.135,s),h=6.825
 const arc=sm(3.207,6.01,s),z=sm(.33,2.69,s)
 sky('space',{to:'neon',factor:.37*push,planet:[.56,.4,-1],sun:[.21,.31,-1],orbit:.87,water:0,level:.87})
 const rn=d=>V(-611+276*d-112*max(0,d-3.59)*sm(3.59,5.457,d),
   -49+172*sm(1.16,2.67,d)+201*sm(2.565,4.524,d)+63*sm(4.124,5.724,d)-124*sm(5.632,6.925,d)+138*sm(6.87,8.55,d),
   53+57*sin(d*1.44)+28*sm(3.874,6.04,d)*sin(d*1.683))
 const ra=d=>V(-332+211*d+114*sm(1.54,3.34,d)-91*max(0,d-3.7)*sm(3.7,5.91,d),
   84-24*sm(.83,2.6,d)+66*sm(2.355,4.083,d)-69*sm(2.39,3.86,d)-157*sm(3.72,5.33,d),-96-26*sin(d*2))
 const n=rn(s),r=ra(s),center=midway(n,r,.46)
 const lean=K([0,29],[2.16,29],[3.06,-27],[4.23,-22],[5.06,-8],[5.353,9],[h+.1,341],[8.183,383])
 const yaw=58+17*sin(s*1.73)+arc*(9-17*sin(s*1.73)+14*flick-16*go)
 const bank=K([0,-16],[1.93,-16],[3.41,8],[4.51,-1],[5.06,-2],[7.361,-23],[8.36,-19])
 lens.needle=V(151,137,29)
 if(b<1.432){
  play(A,[[0,'chase',{look:[-21,-33,2]}],[1.14,'check',{look:[8,-38,-5]}],[2.1,'orbit',{look:[-8,-29,-9]}],[2.485,'pull',{look:[-7,19,4]}],[3.005,'echo',{look:[-23,22,5]}],[4.083,'rush',{look:[-17,14,4]}],[5.61,'halt']],r,[15-19*push,42-44*open+26*j,-6+7*sin(s*2.1)],{pivot:true,gaze:-.53+.97*push,blinks:[.71],force:.71,sway:[-18,12,-19],clock:s})
 }
 play(N,[[0,'zoom'],[1.24,'rush'],[2.06,'vault'],[2.505,'zoom'],[3.005,'check'],[3.42,'dodge'],[4.083,'vault'],
  [4.853,'wheel'],[5.413,'lean'],[6.003,'draw',{r:'curl',l:'fist',stride:'tuck'}],[6.373,'hinge',{stride:'tuck'}],[h+.11,'spread',{stride:'ballet',mouth:.76}],[7.543,'chase'],[8.183,'rush']],n,[lean,yaw,bank],{pivot:true,force:1-.13*follow,gaze:.44,blinks:[1.94,5.023,6.195],sway:[-15+follow*(2+4*sin(s*3)),17+6*sin(s*2.8)+7*flick,-21+14*flick],clock:s})
 const span=K([0,443],[1.44,383],[2.31,367],[3.115,439],[3.821,481],[4.441,332],[5.213,282],[6.173,287],[h-.1,349],[7.523,308],[8.183,402])
 cam(midway(move(center,21,87,7),move(n,17+18*go,94,0),follow),span,
    K([0,13],[2.361,-3],[3.453,-12],[4.804,16],[8.183,-5]),
    K([0,-8],[3.639,10],[5.31,4],[8.183,1]),4-16*j+19*follow-19*flick,41-3*follow)
 lens.span=213;lens.crossing=1;lens.flip=flick;lens.sail=n;lens.hook=sm(2.16,3.036,s)
 if(b<1.432){
   const p=lens.needle,H=palm(A,0),keep=sm(1.417,.485,b)
   const curve=spline(V(-707,-71,-56),V(0,63,13),p,V(321,117+212*push,21),V(741-348*push,141+531*push,-24))
   q.thread(curve,A,4.18,.88*keep,1877,{speed:.71})
   q.thread(path(H,p,36,-53,73),A,1.21,.81*z*keep,423)
   q.orrery(p,142,.16+.72*j,.74*z*keep,push*.67,1,3,-.18)
   q.pulse(p,278,A,x,.96,.7,.28)
   q.burst(p,A,293,x,1749,1.68,{twirl:1.69,drift:[54,117,0]})
   wake({...f,t:s},A,r,ra,1.88,.81*keep,1.68,1)
   fx.magic(A,H,T,46,382,.73*keep)
   light(H,A,.67*keep)
 }
 wake({...f,t:s},N,n,rn,2.56,.832,1.51+.26*follow,0)
 fx.magic(N,palm(N,1),T,29,211,.71)
 if(b>-.571){
   const reveal=sm(-.57,.82,b)
   const loop=V(827,414,-184),H=palm(N)
   q.disk(loop,324,.3,.22,.52*reveal,4657,1.32)
   q.orrery(loop,299,.41,.45*reveal,.16,-1,3,.21)
   const cur=a=>{
    const ph=b*3.3-4.46*(1-a)
    return midway(move(n,131*cos(ph),92+119*sin(ph),74*sin(2.17*ph)),H,sm(.68,1,a))
   }
   q.neon(cur,1.77,.76*sin(PI*sm(.21,3.62,b)),821)
   const takeoff=move(rn(h),6,66,0)
   lens.launch=takeoff
   q.pulse(takeoff,238,N,y,.92,.23,.81)
   q.burst(takeoff,N,226,y,1021,1.83,{drift:[223,-61,0],flat:.67,twirl:.82})
   if(b>.44)light(H,N,.59*reveal)
 }
 q.ambient(move(midway(center,n,follow),0,75,8),N,1.63,1807,-1.51-.83*follow,.79)
 return true
}

// The rescue, the contact and the crossing are one change of intention.
// Releasing the back foot leads the load-bearing foot by one count.
// The lattice is laid with two interleaved sets of bonds. Each pulse
// touches a shared vertex before entering the neighbouring crystal.
// Both transmissions use the actual coordinates of the seven stones.
function underfoot(f,o,j,R,yaw,phase,back=false){
 if(f.clean||phase<.012)return
 const {fx,T,foot}=f,L=fx.lines
 const h=back?T-99.108:T-94.342
 const ice=[0xdaf5ff,0xaeaaff,0xfcfeff,0xafd7ff,0xe6efff,0xaeefff]
 const colour=[0xff8de1,0xffccf4,0x78ffff,0xbb99ff,0xfdbeaf,0x8cdeff]
 const birth=sin(PI*sm(.32,1,phase))
 const awake=back?sm(-.18,.48,h)*sm(1.8,.92,h):0
 const fade=back?sm(2.24,1.027,h):sm(.01,.198,phase)
 const launch=back?sm(-.47,.21,h):sm(.19,1.,phase)
 const root=back?vec(4.3,-7.63,-6.7):vec(57.,-8.,40.)
 const arc=(k,r,l)=>{
   const a=(k*60+yaw)*deg
   return move(o,R*r*sin(a),l,R*r*cos(a))
 }
 for(let k=0;k<6;k++){
   const v=arc(k,.986,.38),w=arc(k+1,.986,.38),d=root.distanceTo(v),n=root.distanceTo(w)
   const chord=(d+n)*.5,fly=(h+.009)*(back?427:286)
   const echo=bell(fly-chord,back?19:27)
   const near=bell(fly-d,back?18:21)
   const s=j*6+k
   const b=.5+.5*cos(T*3.82-k*PI*.667+1.671*j)
   const heat=fade*(.751*birth+.912*near+.227*launch*b*b+.051)
   const inset=fade*(.453*birth+.756*echo+.177*b)
   const c=back?blend(ice[k],colour[k],sm(-21,7,fly-d)):ice[k]
   if(phase>.92||back){
     L.strip(path(v,w),.56+1.33*echo,c,inset,4)
     L.strip(path(v,w),4.28+3.*echo,c,.118*inset,4)
     if(heat>.06)fx.gleam(v,3.+5.83*heat,c,heat)
     if(k%2==0&&heat>.15){
       const e=move(v,0,-R*(.971+.214*b),0)
       L.strip(u=>midway(v,e,u),u=>(1.-u)*(.141+.364*heat),c,u=>(1.-u)*heat,8)
       fx.puff(midway(v,e,fract(.51*T+.48*s)),.937+heat,c,heat,4,T)
     }
   }
   // Thin growing inclusions inside the bottom cut, kept below the
   // plane of the shoes. The silhouette of the step stays legible.
   for(let m=0;m<9;m++){
     const [a,b,e,g]=fx.table[3793+s*31+m]
     const tl=fract(.469*T+a+.63*k),r=1.013+(.27+e*.373)*tl
     const u=arc(k+.071+g*.852+.07*tl,r,-.91-tl*R*(.26+.68*b))
     const cut=fade*launch*(.17+.614*birth+.4*near+.37*awake)*sin(PI*tl)
     if(cut>.018)fx.puff(u,(.793+e*e*2.441+.86*near)*phase,c,cut,m%3===0?4:6,T*.81+a)
   }
 }
 if(!j){
   // There is only one true load-bearing cell.
   const s=bell(h-.091,.319)
   if(!back&&h>-.32&&h<.91){
     for(let side=0;side<2;side++){
       const source=foot(N,side)
       const top=move(source,0,1.57,0)
       const lit=s*sm(27,2,abs(source.y+8))
       fx.puff(top,49,0xc8dfff,lit*.37,5)
       for(let i=0;i<3;i++){
         const j=i*2+side
         const strike=sm(-.029+.036*i,.243+.046*i,h)
         const beam=path(top,arc(j,.98,1.17))
         L.ribbon(part(beam,0,strike),.824,ice[j],.727*lit,11)
       }
     }
   }
 }
}
function relay(f,c,h){
 if(f.clean||h<.46||h>3.72)return
 const {fx,T,tip}=f,L=fx.lines
 const w=sm(.512,.986,h)*sm(3.544,2.184,h)
 const start=vec(4.3,-6.7,-6.7),end=tip(C,1)
 const weave=spline(start,move(start,-75,4,-17),move(c,-123,21,-12),move(c,-96,166,-59),move(c,-29,202,-71),move(end,26,42,-31),end)
 const A=[0x86ffff,0xe7b8ff,0xff83d1]
 for(let j=0;j<3;j++){
   const phase=j*tau/3
   const blade=s=>{
     const a=phase+12.51*s-2.48*T,b=(1.46+14.36*sin(PI*s)**2)*sin(PI*s)
     return move(weave(s),b*sin(a),b*cos(a),b*.74*cos(a+.631))
   }
   const edge=sm(.479+.062*j,2.268+.053*j,h)
   const wire=part(blade,sm(1.4,3.55,h),edge)
   L.ribbon(wire,.94+1.36*bell(h-1.741,.522),A[j],.746*w,121)
   const dot=blade(edge)
   fx.gleam(dot,16+9*bell(h-1.49,.591),A[j],.843*w)
   for(let n=0;n<322;n++){
     const [a,b,r,d]=fx.table[4191+839*j+n],v=fract(.423*h+a)
     const rad=1.8+13.53*(1.-v)**2*(d-.38)
     const p=move(wire(v),rad*cos(tau*b),rad*sin(tau*b),3.4*d)
     fx.puff(p,.861+4.3*r**3,A[j],w*(.19+.63*v)*sin(PI*v),n%5===1?0:6,r*4+T*.8)
   }
 }
 const mark=bell(h-2.31,.32)
 if(mark>.012){
   fx.gleam(end,31.2,0xc6ecff,mark*.867)
   f.q.genome(move(end,6,9,-2),22.34,1,.585*mark,-.726,.982*T,1)
 }
}

function repay(f){
 const {T,sky,cam,lens,V,q,play,palm,tip,eyes,light,fx,el}=f
 const t=T-96.383,b=T-100.475,h=2.725,x=t-h,y=T-103.208
 const one=(...q)=>through(t,q)[0],E=(a,b)=>sm(a,b,t)
 const k=sm(.139,.657,b),jump=sm(.143,.976,b),run=sm(2.31,3.07,b),high=sm(-.684,1.18,b)
 sky('ice',{to:'neon',factor:.63*sm(-.85,.67,x),orbit:.71,level:.76,water:0})
 const fold=one([0,.07],[1.12,0],[2.47,.92],[h,1],[3.11,.97],[4.08,.151],[4.29,0])
 const rc=z=>V(-248+66*sm(-1.023,.232,z)+421*sm(.014,4.627,z),9+248*sm(-.266,1.851,z)+23*sin(z*1.66)*sm(-.82,.14,z),-118+86*sm(-1.184,.294,z)-96*sin(z*.82)*sm(.01,.627,z))
 const rn=z=>V(31-224*sm(.42,2.94,z)+139*sm(2.86,4.611,z),-8+41*sm(.117,.93,z)+34*sm(.941,2.64,z)+217*sm(2.513,4.623,z),28+61*sin(z*1.06)*sm(.07,1.21,z))
 const P=rn(b),c=rc(b)
  play(N,[[0,'weigh',{look:[-1,-26,3],smile:.49}],[.84,'hinge',{l:'fist',look:[4,-22,6],smile:.84}],[1.61,'draw',{look:[7,9,-6],l:'rear',r:'ready'}],[2.23,'lean',{look:[4,17,8]}],[h-.04,'check',{r:'down',l:'arc',spine:[41,-12,7],look:[-7,4,5]}],[3.08,'check',{r:'down',l:'arc',spine:[39,-6,7],look:[-18,-11,5]}],[3.967,'hinge',{look:[-4,-22,8]}],[4.662,'vault'],[5.562,'rush'],[6.342,'wheel',{look:[-13,19,-6]}],[6.731,'lean'],[7.322,'spark'],[8.184,'chase']],P,[k*(12+18*jump-28*run),-18-23*jump+98*run,k*(-9+15*sin(b*2.43))],{clock:t,pivot:true,landing:-8,release:k,floor:[fold,-30.5*fold,12],depth:3*(1-k)+51.732*fold,blinks:[1.03,2.59,5.271,6.712],gaze:-.42+.83*sm(1.66,2.47,b),force:.29+.52*fold+.54*k,sway:[3-14*fold-18*k,2+11*fold+8*k,-8-fold*12-8*k],edit:pose=>{
   const a=pose.right
   a[0]=mix(a[0],16.4,fold);a[1]=mix(a[1],-28.5,fold);a[2]=mix(a[2],28,fold)
   a[14]=mix(a[14],.837,sm(-.646,-.157,x)*sm(.831,.278,x))
   const step=E(1.16,2.34),heel=fold*(1.48-.48*fold)
   pose.plant[0][0][2]-=53.94*step
   pose.plant[0][0][1]+=9.1*sin(step*PI)
   pose.plant[0][2]=84*heel+6.93*bell(t-3.948,.217)
   // During the rise the hips are still below standing height. Keep
    // the rear boot folded in the air until the pelvis has cleared it.
    const recover=sm(3.223,4.486,t)
    pose.plant[0][0][2]+=43.714*recover
    pose.plant[0][0][1]+=sm(3.187,3.926,t)*(10.273+9.863*bell(t-3.92,.31))
    pose.plant[0][3]=sm(4.321,4.868,t)
   pose.plant[1][2]=18*sm(.08,.72,fold)-7*sm(.75,1,fold)
   pose.brace=sm(.33,.95,fold)
  }})

 if(t>2.16){
  play(C,[[2.16,'offer',{look:[8,16,-9]}],[3.551,'weigh'],[4.092,'offer',{look:[14,16,-4]}],[4.722,'pull'],[5.252,'rise',{look:[-14,17,6]}],[5.972,'spread',{look:[2,-21,7]}],[6.825,'raise'],[7.422,'chase'],[8.184,'part']],c,
   [3+14*run,28+42*sat(b/4.09),9*sin(2.53*b)*high],{clock:t,pivot:true,force:.58+.21*k,gaze:.49-.82*bell(b-2.1,.61),blinks:[4.88,7.052]})
 }
 const S=V(31,-8,28)
 const hand=tip(N,0),key=sm(-.793,-.016,x)*sm(.652,.149,x)
 // The landing pad rises to the finger pad. Read its last seven rings
 // after wrist rotation. The rendered crystal lip is .001 of its depth.
 const fist=f.actors[N].arms[0].fist
 const raw=fist.mesh.attributes.position.array,M=fist.carpus.matrixWorld.elements
 let lowest=Infinity
 for(const row of fist.fingers[0].rings.slice(-7))for(const j of row.ids){
   const p=j*3
   lowest=min(lowest,M[1]*raw[p]+M[5]*raw[p+1]+M[9]*raw[p+2]+M[13])
 }
 const H=V(4.3,mix(-7.63,min(8.917,lowest-.01617),key),-6.7)
 lens.tap=H
 const mid=midway(P,c,.51),chase=E(3.29,4.717)
 const focus=midway(move(S,-6,87,0),move(H,13,57,0),E(1,2.764)*E(4.416,3.209))
 const target=midway(focus,move(mid,4,92-14*bell(b-2.023,.763),0),chase)
 cam(target,one([0,235],[1.32,217],[2.561,169],[2.97,178],[3.68,239],[4.757,375],[5.611,477],[6.718,487],[7.331,439],[8.184,465]),
   one([0,-16],[1.37,-32],[2.95,-54],[4.441,-21],[5.51,-14],[7.176,9],[8.184,27]),
   one([0,9],[2.898,23],[4.376,7],[5.773,-7],[7.493,-14],[8.184,-5]),
   one([0,7],[2.381,-6],[3.71,-4],[4.988,7],[6.661,-9],[8.184,5]),36)
 lens.span=219
 // Physical, transparent landing. Chromaticity arrives after contact.
 const sink=sm(1.277,3.394,b)
 const coat=sm(-.079,.227,x)
 el.cell(move(H,0,-139*sink,0),11.14,14.17,[0,30,0],.04+.47*coat,.6)
 for(let j=0;j<7;j++){
  const r=sink*(.81+.44*sin(1.949*j))
  let d=j?move(S,68.5*sin((j-1)*PI/3),0,68.5*cos((j-1)*PI/3)):S
  if(sink<.05)underfoot(f,d,j,39.27,30,1,true)
  el.cell(move(d,(j-3)*28*r,-132*r,83*r*sin(j)),39.27*(1-sink),31,[13*r,30+79*r,-7*r],.13+.54*sm(h+.19*(j>0)-.07,h+.22+.17*(j>0),t),.76)
 }
 const fn=spline(H,move(H,-74,7,0),V(-127,2,18),V(-334,32,-11),V(-584,123,-71))
 el.bridge([-96,-8-67*sink,32],[-843,54,-17],13,36,T,{cols:2,boost:-.18+coat*.271+.61*E(h+.11,4.092),progress:1.06})
 relay(f,c,x)
 const flow=sm(-.06,1.727,x),stay=sm(1.216,.237,b)
 // The light starts under the pad, runs through six channels in
 // the cap, then reaches the much larger unbroken hexagons below.
 const atFinger=V(hand.x,H.y+.164,hand.z)
 const line=midway(atFinger,H,sm(.099,.427,x)),surgeOut=sm(.08,.341,x)
 if(!f.clean&&x>-.051&&x<.651){
   const L=fx.lines
   const quad=[0xff8de4,0x6decff,0xefe2ff]
   for(let j=0;j<6;j++){
    const a=PI/6+PI*j/3,corner=move(H,sin(a)*10.92,.251,cos(a)*10.92)
    const t=sm(.002*j-.021,.136,x),level=sm(-.027,.044,x)*sm(.409,.101,x)
    if(t>.001){
      const branch=m=>midway(line,corner,m*t)
      L.strip(branch,.242,quad[j%3],level*.946,12)
      L.strip(branch,1.236,quad[j%3],level*.132,12)
      fx.gleam(corner,3.61,quad[j%3],level*sm(.32,.88,t))
    }
   }
   fx.gleam(line,3.27,0xcaf7ff,sm(-.015,.012,x)*sm(.122,.021,x))
 }
 q.neon(part(fn,0,flow),1.84,flow*stay,633)
 const trace=sm(.026,.345,x)*sm(1.13,.55,x)
 q.thread(path(hand,H,-3,0,0),N,.473,fold*.392*trace,69,{slope:1.51})
 q.pulse(move(H,0,-1.629,0),263,N,x-.022,.791,.04,.31,1.73)
 q.burst(move(H,0,-2.084,0),N,153,x-.061,765,1.57,{drift:[-113,18,-7],flat:.23,power:.89*sm(.041,.334,x)})
 fx.magic(N,hand,T,17,132,.105+.159*fold+.33*surgeOut)
 q.ambient(move(midway(P,mid,chase),0,76,0),N,.94+1.03*chase,1727,-1.66)
 light(H,N,(.227+.48*surgeOut)*stay)
 if(b>-.963){
  const cross=spline(V(53,-2,44),V(-172,3,-29),V(-96,149,-83),V(211,203,-121),V(666,273,-319))
  const fwd=sm(-.96,3.908,b),leader=sm(-.912,-.08,b)
  q.neon(part(cross,.046+.23*run,.05+.912*fwd),2.63,.737*leader,935)
  for(let j=0;j<17;j++){
   const s=j/17,p=cross(s),d=sm(s-.12,s+.07,fwd)*leader
   if(j<4)continue
   const press=bell(s-fwd,.126)
   const plate=move(p,0,-59*(1-d),0)
   el.cell(plate,32*d,27*d,[0,14,21*cos(s*8)],.67*press,1-s)
   if(d>.03){
     const bright=d*(.22+.58*press)
     fx.gleam(plate,18+28*press,blue[1],bright)
     for(let m=0;m<44;m++){
       const [a,r,k,mix0]=fx.table[11717+57*j+m]
       const ph=fract(.584*T+k)
       const start=move(plate,cos(tau*a)*d*(21+22*r),(.35-ph)*47,sin(tau*a)*d*(21+22*r))
       fx.puff(start,1.371+5.41*r**3,(j+m)%3==0?pink[0]:blue[m%4],bright*sin(PI*ph),m%7?6:4,tau*mix0+T)
     }
   }
  }
  q.pulse(V(-151,9,-54),157,N,b-.34,.76,.12,.29)
  q.pulse(V(-115,49,63),227,C,y,.82,.26,.33)
  q.burst(V(-62,107,-29),C,261,y,1332,1.51,{drift:[191,59,0]})
  wake({...f,t:b},N,P,rn,2.43,.81*jump,1.61,0)
  wake({...f,t:b},C,c,rc,2.12,.84*leader,1.63,1)
  fx.magic(C,palm(C),T,37,326,.69*leader)
  if(b>.12)light(palm(C),C,.54)
 }
 return true
}

import {sling} from './sling.mjs'
export function pursuit(f){
 if(['slalom','bank','bruise'].includes(f.v))return sling(f)
 if(f.v==='intercept'||f.v==='somersault')return chase(f)
 const {v,T,t,h,x,D,u,a,K,E,M,one,V,sky,cam,lens,stage,actors,props,fx,el,q,tip,eyes,palm,foot,play,light,pen,clean}=f
 const L=fx.lines,hit=bell(x,.27),run=E(h-.42,h+.31),pulse=E(h-.27,h+.03),push=E(h-.85,h+.67)
 if(v==='prism'){
  const k=E(.7,2.5)
  sky('ice',{to:'sea',factor:u*.71,level:.78,water:0,planet:[.48,.46,-1]})
  stage.hall(-163,11,1.06)
  const center=V(42,119,-8),G=V(-134,4,18)
  const r=z=>V(-215+z*133,188-109*sin(z*1.16-.51)+31*z+66*bell(z-1.27,.77),-196-26*cos(z))
  const B=r(t)
  play(C,[[0,'gaze'],[.71,'draw',{look:[6,4,1]}],[h-.12,'weigh',{l:'fist'}],[h+.19,'snap',{look:[-10,-7,1]}],[2.37,'raise'],[3.13,'orbit',{look:[-19,16,-6]}],[D,'part']],G,[3,24,-3],{pivot:true,force:.57,blinks:[.93,3.3],gaze:.54})
  play(A,[[0,'chase'],[1.02,'halt'],[h+.28,'check'],[2.51,'orbit',{look:[9,-27,-2]}],[3.09,'rush'],[D,'chase']],B,[18-23*run,59-13*sin(t*2.16),-7+11*cos(t*3)],{pivot:true,force:.77,blinks:[2.24]})
  cam(midway(move(G,41,106,9),move(B,41,110,22),.32+.53*E(h-.85,D-.13)),one([0,325],[h,398],[2.57,418],[D,369]),M(-21,14),M(8,-9),M(9,-9),42)
  el.ridge(61,-238,-415,T,{radius:1166,height:538,advance:.37+.68*k})
  for(let j=0;j<4;j++){
   const w=sm(.53+.15*j,h+.41+.23*j,t)
   el.rock([40+39*j,-83,-47-j*29],51*w,(245+39*j)*w,[-6,27*j,-9-j*4],.22+.58*hit,.09)
  }
  const p=palm(C)
  q.thread(path(p,center,-12,29,41),C,1.58,.79,535)
  q.genome(move(center,21,23,49),27,k,.72,-.51,t*.41,1)
  q.thread(path(V(-642,317,19),center,0,-32,-17),A,2.34,.77,1293)
  for(let j=0;j<4;j++){
   const trail=path(center,V(618,331+68*j,-241+39*j),-74,47+j*21,-21)
   q.thread(part(trail,0,sm(h- .08,h+1.32,t)),j,2.49,run*.74,763)
  }
  q.burst(center,C,231,x,1260,1.79,{drift:[114,42,1]})
  q.pulse(center,214,A,x,.82,.36,.47)
  wake(f,A,B,r,2.46,.86,1.65,0)
  q.ambient(center,C,1.74,2107)
  light(p,C,.69)
  return true
 }
 if(v==='threshold'||v==='reject'){
  const loss=v==='reject',close=loss?1:sm(h-.04,h+.49,t),black=loss?1:sm(h+.11,h+.77,t)
  const pos=V(123,155,-14),s=loss?E(h-.06,D+.53):0
  sky('neon',{to:'dark',factor:.22+.78*black,orbit:.14*(1-black),water:0,level:.81,sol:.2})
  // The gate is painted into the projection after the camera takes its mark.
  const target=move(pos,-12,0,23);lens.gate=target
  const seq=loss?[[0,'miss',{r:'drive',l:'reach',look:[-3,-12,-7]}],[.36,'check',{look:[-11,-21,-6]}],[.98,'reel',{r:'catch',look:[12,-27,6],mouth:.52}],[1.87,'sink',{look:[13,-31,9]}],[D,'reel',{look:[7,-22,-7],stride:'fall'}]]:
   [[0,'zoom'],[1.27,'chase'],[2.05,'lean',{r:'fist',look:[-13,3,12]}],[h-.21,'rush',{r:'drive',l:'fly'}],[h+.086,'rush',{r:'drive',l:'fly',look:[-3,-4,6],mouth:.28}],[h+.705,'miss',{r:'drive',l:'brace',look:[6,-16,-4]}],[D,'miss',{r:'drive',look:[-3,-12,-7]}]]
  const route=z=>loss?V(31-239*sm(.27,D+.89,z),20-255*sm(.53,D+.81,z)+41*sin(z*1.8),49+116*sm(.19,2.82,z)):V(-461+489*sm(-.43,h+.09,z),-9+42*sin(1.41*z-.23)+17*sm(.87,h,z),47+21*cos(z*2.14))
  const P=route(t)
  const actor=play(N,seq,P,loss?[-7-116*s,93-64*s,16+25*s]:[14+5*sin(t*2)-13*push,77+23*push,-6+8*sin(t*1.7)],{pivot:true,force:loss?.74:1-.72*push,blinks:loss?[.48,1.79]:[1.56,3.14],gaze:loss?.45-.65*s:.53,up:loss?.24:.04,sway:loss?[12*sin(t*1.21),16+11*push,11*run-6]:[-6,14-9*push,-21+14*push]})
  const reach=loss?sm(.5,0,t):sm(1.18,h,t)*(1-.19*sm(h+.44,D,t))
  const shift=target.clone().sub(tip(N,0)).multiplyScalar(reach)
  actor.root.position.add(shift);actor.root.updateMatrixWorld(true);P.add(shift)
  const H=tip(N,0),B=eyes(N)
  if(!loss){
   const eye=midway(B,H,.58)
   cam(midway(midway(move(P,33,93,0),pos,.409),move(eye,-68,-31,6),E(.521,2.391)),one([0,372],[1.42,307],[h-.48,208],[h+.21,144],[D,166]),M(5,21),M(8,-3),M(-3,7),36)
   wake(f,N,P,route,2.37,.71*(1-close),1.22,1)
   q.neon(path(V(-151,96,17),H,-17,63,51),1.08,run*(1-black),469)
   q.pulse(target,99,N,x,.81,-.19,.88,1.53,2)
   q.burst(target,N,93,x,528,1.53,{flat:.88,twirl:1.67})
   for(let j=0;j<6;j++){
    const a=j*PI/3+T*.64
    const fn=path(move(pos,153*cos(a),154*sin(a),71),target,-33*sin(a),46*cos(a),28)
    q.thread(part(fn,sm(h+.47,D+.21,t),1),N,1.19,black*.74,284,{speed:1.23})
   }
   fx.magic(N,H,T,21,289,.19+.67*(1-black))
   light(H,N,.58*(1-black))
  }else{
   cam(midway(move(midway(B,H,.56),-79,-35,6),move(P,74,91,-38),E(.0,1.52)),one([0,226],[.39,314],[1.25,456],[D,511]),M(18,-8),M(0,24),M(7,-21),41)
   const core=target
   // The painted void remains at the point of contact.
   q.disk(core,98+54*run,-.61,.48,.68*E(.02,.51),4181,-2.11,-t*2.19,C)
   q.pulse(core,357,C,x,.81,.35,.86,1.91,3)
   q.burst(core,C,352,x,2117,2.46,{twirl:.91,flat:.62,drift:[-141,-22,79]})
   for(let j=0;j<71;j++){
    const [a,b,c,d,e]=fx.table[j+83],w=sm(.07+.21*d,2.4+b,t),m=418*w,scale=sm(.014+.18*d,.37+.24*d,t)*(1-w)
    el.rock(move(core,-a*m,(c-.57)*m*.89,(e-.39)*m),6*b*scale,29*d*scale,[t*136+58*j,e*157+t*93,a*360+t*84],d*.61)
   }
   q.neon(path(H,core,8,-31,53),1.14,.77*sm(1.17,.21,t),403)
   fx.magic(N,H,T,17,153,.75*sm(1.38,0,t))
   light(core,C,.38)
  }
  q.ambient(P,loss?C:N,loss?1.59:1.06,loss?2191:1413,-1.5,.79)
  return true
 }
 if(v==='decision'||v==='nod'){
  const nod=v==='nod'
  sky(nod?'sea':'dark',{to:'ice',factor:push*.47,level:.68,orbit:.18,water:0})
  if(nod)stage.hall(-83,-11,1.08)
  else stage.gate(T,[-312,226,-651],.94,{black:1,tilt:.39})
  const P=V(0,nod?3*sin(t*1.5):-79*E(h-.27,D+.34),0)
  const seq=nod?[[0,'weigh',{look:[13,-11,7]}],[.9,'see',{look:[-4,-23,-5],arch:.67}],[1.42,'touch',{look:[3,-14,6],smile:.39}],[1.86,'know',{look:[9,-11,6],blink:.94}],[2.29,'offer',{look:[-5,-18,7],smile:.72}],[D+.21,'open']]:
   [[0,'raise',{l:'offer',look:[-3,4,-5]}],[.71,'see',{l:'sweep',look:[21,-19,4],arch:.86}],[1.44,'weigh',{l:'wait',look:[19,-18,-2],smile:-.19}],[h-.19,'draw'],[h+.21,'snap',{l:'brace',look:[13,12,4]}],[D,'lean',{l:'drive',look:[9,11,0]}]]
  play(C,seq,P,nod?[0,12,0]:[16*run,19-39*E(.47,1.52)+69*run,-6*run],{pivot:true,gaze:nod?-.51:.23-.66*E(.21,.71)+.92*push,up:nod?.24:-.42,force:.23+.58*run,blinks:nod?[]:[1.38]})
  const H=eyes(C),p=palm(C,1,nod?9:7)
  if(nod){
   cam(move(H,-5,-5,3),one([0,91],[h-.26,64],[1.94,61],[D,81]),M(19,-5),M(3,1),M(5,-5),23)
   q.genome(move(H,-19,1,26),9,1,.45*(1-run),-.67,.19*T,1,A)
   q.disk(move(p,0,6,0),34,.21,.22,.71,721,.76)
   q.burst(p,C,71,x,481,1.61,{twirl:.61})
   light(H,C,.27)
  }else{
   cam(midway(move(H,7,-1,2),move(P,34,87,5),E(.7,D)),one([0,86],[.81,63],[h-.31,99],[D,253]),M(9,32),M(-4,21),M(-3,17),31)
   el.jewel(p,1.19*(1-pulse),T*63)
   q.genome(p,11.04,1,.67*(1-run),.61,t*.71,1)
   q.burst(p,C,149,x,1069,1.71,{drift:[89,-141,19]})
   for(let j=0;j<13;j++){
    const v=sm(h-.17+j*.016,D+.46+.031*j,t)
    const P0=move(p,(37+j*21)*v,-(151+51*sin(j))*v,88*sin(j*3.7)*v)
    el.cell(P0,26*v,26*v,[46-38*v,t*73+j*43,27*sin(t*3+j)],.77-v*.53)
    fx.puff(P0,13*v,blue[1],.83,1,t+j)
   }
   light(p,C,.44)
  }
  q.ambient(H,C,nod?.43:.71+run*.37,1210,.8)
  return true
 }
 if(v==='catch'){
  sky('dark',{to:'ice',factor:.29+.51*push,water:0,level:.87,orbit:.21})
  stage.hall(-244,7,1.51)
  const g=E(.04,h),brake=E(h-.435,h-.005),contact=E(h-.04,h+.09)
  const jet=E(h+.32,D),n=V(108-47*g,372*(1-g)-8+11*(1-brake),38),c=V(-161+67*push,99-93*g,-32)
  play(C,[[0,'zoom',{r:'heart',l:'drive'}],[.81,'weigh'],[1.42,'draw'],[h-.16,'snap',{l:'brace',look:[-7,8,2]}],[2.64,'raise',{l:'guide',look:[-3,16,7]}],[D,'offer',{look:[6,16,-9]}]],c,[16-14*brake,36-13*brake,-4+3*push],{force:.78-.37*jet,pivot:true,blinks:[1.24,2.91],gaze:.61})
  play(N,[[0,'reel',{look:[1,-19,13]}],[.62,'sink',{look:[11,-13,2]}],[1.33,'dodge',{look:[21,-18,-6]}],[h-.18,'check',{stride:'brake'}],[h+.24,'lean',{look:[-17,-4,7],l:'sweep',r:'brace'}],[3.07,'hinge',{look:[-2,-37,1]}],[D,'weigh',{look:[-2,-26,4],smile:.44}]],n,[-79*(1-brake),36-62*brake,24*(1-brake)],{force:.9-.6*jet,pivot:true,blinks:[.48,2.22],gaze:-.57,landing:-8,floor:[1.3+4*jet,1-6*bell(x-.21,.37),11],depth:3+23*bell(x-.21,.37)+3*jet,release:1-E(h-.472,h-.017),sway:[3-8*jet,24-26*jet,-2-11*jet]})
  const S=V(54,-8,39)
  cam(midway(move(n,-41,88,0),move(c,36,78,0),.18+.29*g),one([0,348],[.95,438],[h-.13,336],[2.61,279],[D,203]),M(21,-13),M(24,-3),M(-13,4),39)
  lens.span=195
  lens.rescue=S
  const p=palm(C),grow=E(.14,h-.04)
  for(let j=0;j<7;j++){
   const end=j?move(S,68.5*sin((j-1)*PI/3),0,68.5*cos((j-1)*PI/3)):S
   const phase=sm(.26+j*.094,h-.11+(j?j*.086:0),t),R=midway(p,end,phase)
   underfoot(f,R,j,39.2*phase,30+71*(1-phase),phase)
   el.cell(R,39.2*phase,32*phase,[58*(1-phase),30+71*(1-phase),44*(1-phase)],.16+.37*hit)
  }
  q.thread(path(p,S,-34,-32,23),C,1.67,sm(.13,h,t),680)
  q.genome(move(S,0,4,-49),32,grow,.48*grow,-.46,.11*T,1)
  q.pulse(S,217,C,x,.84,.02,.19,1.64)
  q.burst(S,C,172,x,1234,1.72,{flat:.42,drift:[17,54,8]})
  q.neon(path(V(226,535,17),palm(N),-48,23,71),1.34,.53*(1-contact),496)
  fx.magic(C,p,T,26,331,.81)
  q.ambient(move(n,0,56,0),C,1.5,1719,-1.58)
  light(S,C,.78)
  return true
 }
 if(v==='return'||v==='lift')return repay(f)
 if(v==='alliance'){
  sky('ice',{to:'gold',factor:.14+.74*push,level:.72,orbit:.26,sol:.52,water:0})
  stage.hall(-114,-12,1.04)
  stage.window(-379,246,-645,.86,T*1.64)
  const c=V(91-17*push,13+6*sin(t*2),-14),b=V(-92+9*push,0,6)
  play(C,[[0,'orbit',{r:'offer',look:[7,-31,2]}],[1.23,'know',{r:'offer',look:[3,-9,6]}],[2.03,'part',{r:'guide',l:'heart',look:[2,-27,-2]}],[h,'vow',{r:'trace',look:[-1,-5,-3]}],[3.39,'know',{look:[-5,-9,5]}],[D,'spread']],c,[0,-29,0],{gaze:-.54,force:.39,blinks:[1.01,3.13]})
  play(F,[[0,'read',{look:[7,21,3]}],[1.23,'page',{look:[1,23,6]}],[2.03,'send',{look:[0,16,7]}],[h,'script',{l:'trace',look:[8,17,-3]}],[3.41,'page',{look:[-4,16,7]}],[D,'wing']],b,[0,27,0],{gaze:.51,blinks:[.71,2.47],hold:true,book:true,force:.33})
  const sa=move(palm(C,0),0,11),sb=move(palm(F),0,8),fn=spline(sa,V(11,144,31),V(-11,141,31),sb),transfer=sm(.77,h+.23,t)
  const P=fn(transfer)
  cam(midway(move(P,0,-2,0),V(0,119,7),.22+.71*E(.31,1.58)),one([0,113],[1.38,169],[h,132],[D,244]),M(-18,13),M(7,-8),M(-4,6),29)
  lens.span=172
  const k=E(h-.36,h+.68)
  el.jewel(P,1.23-.54*k,T*69)
  q.genome(P,11.43,1,.78-.42*k,.52,T*.22,1)
  q.thread(fn,C,1.07,.74,461)
  q.writing(part(fn,1,0),E(1.64,h+.28),.67,.77,384)
  q.pulse(V(0,132,29),107,F,x,.64,0,.89)
  q.burst(P,F,92,x,728,1.52,{twirl:1.52})
  const arch=spline(V(-153,13,-77),V(-116,171,-61),V(1,217,-47),V(129,173,-79),V(169,-21,-58))
  const f=E(h-.44,D-.08)
  q.writing(arch,f,1.14,.74,671)
  for(let j=0;j<29;j++){
   const a=j/28,R=arch(a),s=sm(a-.21,a,f)
   el.page(R,s*1.04,[12,33*cos(6*a+T),-161*a-16])
  }
  q.ambient(P,F,1.33,1628,.79)
  light(P,F,.42)
  return true
 }
 if(v==='flock'){
  sky('gold',{to:'sea',factor:.53*E(1,D),sun:[-.46,.35,-1],level:.78,water:0,orbit:.13})
  stage.hall(-144,T*1.1,1.04)
  stage.gate(T,[526,227,-604],.91,{black:.71})
  const P=V(-86,9+8*sin(t*1.83),-33)
  play(F,[[0,'wing'],[.74,'page'],[1.42,'read'],[h-.14,'amend'],[h+.28,'script',{l:'trace'}],[D,'send',{look:[-6,11,7]}]],P,[0,31+18*run,0],{hold:true,book:true,force:.39+.33*push,blinks:[1.52],gaze:.54})
  const origin=palm(F,1,14),whole=spline(origin,V(-11,169,5),V(116,161,61),V(247,183,-43),V(413,246,-369))
  const turn=spline(V(-11,169,5),V(108,163,59),V(134,181,41),V(119,212,-16),V(37,197,81),V(-31,61,128))
  const k=one([0,.02],[1.35,.19],[h,.39],[2.54,.62],[D,.97])
  const bird=turn(k)
  cam(midway(move(eyes(F),18,-14,12),bird,.09+.91*E(.1,2.74)),one([0,137],[1.33,255],[h,206],[2.93,143],[D,81]),M(-22,19),M(-9,24),-6+17*run,37)
  q.flock(whole,28,t*.173,.93,123,.95)
  q.thread(whole,F,2.43,.73,1220)
  el.bird(bird,T,1.11,[-19+64*E(2.44,D),77-194*push,27*sin(3.14*t)],.03)
  el.jewel(move(bird,0,-6,1),.69,T*114)
  q.thread(part(turn,0,k),C,1.08,.83,731)
  q.pulse(bird,81,F,x,.58,.61,.72)
  q.ambient(bird,F,1.2,1938,1.61)
  light(bird,C,.58)
  return true
 }
 return false
}
