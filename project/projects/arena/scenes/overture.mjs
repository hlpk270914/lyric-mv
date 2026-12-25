import {T as Three,U,PI,tau,deg,sin,cos,abs,sqrt,mix,sm,sat,fract,step,bell,max,min,vec,v3,rgb,blend,tint,rot,put,through} from './atelier.mjs'
import {hues} from './fireflies.mjs'
import {rotQ,wrist} from './anatomy.mjs'
import {nibY,bookSeat,tempo,inscribeAt} from './binding.mjs'
import {pin} from './relics.mjs'
import {move,midway,path,spline,at,part} from './currents.mjs'
const C=0,N=1,F=2,A=3,blue=hues[C],pink=hues[N],gold=hues[F],jade=hues[A]

export function opening(f){
 const {v,T,t,h,x,D,u,a,K,E,M,one,V,sky,cam,lens,stage,actors,props,fx,el,q,tip,eyes,palm,foot,play,light,pen,clean}=f
 const L=fx.lines,hit=bell(x,.27),run=E(h-.42,h+.31),pulse=E(h-.27,h+.03),push=E(h-.85,h+.67)
 if(v==='folio'){
  sky('memory',{level:.47,sol:.24,fog:2110})
  stage.window(-291,432,-617,.64,-24+T*.94);stage.hall(-114,-9,.67)
  const sc=sm(1.1,4.54,t),zoom=sm(.11,2.17,t)
  const book=props.volume.root
  book.visible=true;book.position.set(0,116+sin(t*1.34)*.68,18)
  rot(book,6-9*sc,8-14*sc,3*sin(t))
  props.volume.frame(65-54*sm(.1,3.5,t))
  const p=pin(book,0,3.41,0),R=1.5+12*sm(3.14,5.43,t)
  const q0=move(p,-4+9*sm(4.4,5.81,t),R,-1.83+3*sc)
  const b=sm(3.24,4.3,t)
  cam(move(midway(p,q0,.14+.64*sc),M(-3.3,1.32),-1+5.3*sc,0),17+14*zoom+21*u**2, M(58,-23),M(48,12),M(-15,5),33)
  lens.aperture=3.85;lens.bloom=.17;lens.exposure=.9
  const ink=spline(move(p,-6,2,-4),move(p,0,2.3,-2),move(p,7,3.4,1),move(p,6,2,6),p,q0)
  q.writing(ink,sm(.21,3.7,t),.16,.87*(1-.67*b),257)
  el.page(q0,.36*sm(1.22,2.51,t)*(1-b),[-65+38*b,18+67*b,18*t])
  el.bird(q0,T,.71*b,[-6*cos(t*2),71-48*(1-b),-12+19*b],sm(4.51,3.55,t))
  q.ambient(p,F,.21,1641,.27,1.26);fx.magic(F,q0,T,11,294,.31+.51*hit)
  q.burst(q0,F,20,x,570,1.68,{flat:.69,twirl:.72})
  light(q0,F,.52)
  return true
 }
 if(v==='vow'||v==='memory'){
  const late=v==='memory',s=E(0,D),gap=one([0,.04],[1.1,.08],[2.3,.68],[h,1],[4.7,.82],[5.5,.95])
  sky(late?'eclipse':'memory',{sun:[.42,.23,-1],sol:late?.28:.7,level:.59,water:1,sea:-190,reflect:.62,fog:2360})
  stage.hall(-124,12,.76)
  if(!late){stage.sill([0,0,0],.87);stage.window(-319,263,-547,.73,13-t*1.66)}
  else stage.gate(T,[0,181,-461],.93,{black:1,tilt:.28})
  const by=late?3*sin(t*2):0
  const ff=play(F,[[0,late?'weigh':'read',{look:[11,16,3]}],[1.48,late?'vow':'scribe',{look:[2,14,5],smile:late?.19:.46}],[late?2.14:2.69,late?'part':'script',{look:[-3,12,3],l:'trace'}],[h+.06,late?'part':'send',{look:[-2,15,4],l:'guide'}],[4.12,late?'see':'page',{look:[-3,27,8],smile:.51,l:'offer'}],[5.74,late?'gaze':'page',{look:[-1,19,11],smile:.84}]],[-79,by,0],[0,33,0],{book:!late,hold:!late,gaze:.42,blinks:[.81,3.74],floor:late?null:[2*s,0,8],force:.17})
  const aa=play(A,[[0,late?'see':'old',{look:[6,-28,-7]}],[1.12,'know',{look:[2,-14,6]}],[2.02,'orbit',{r:'greet',look:[-4,-23,1]}],[2.83,'part',{r:'guide',l:'heart',look:[-1,-30,-7]}],[3.72,'answer',{r:'rise',look:[3,-17,-9],smile:late?.3:.7}],[5.43,late?'see':'know',{r:'offer',look:[7,-19,6],smile:late?.2:.78}]], [78,-by,1],[0,-34,0],{gaze:-.5,blinks:[1.49,4.72],force:.19,floor:late?null:[-1.5*s,0,8]})
  const port=move(palm(F),0,7,0),exit=move(palm(A,0),-3,11,0),mid=V(4,142,34)
  const fn=spline(port,V(-22,147,41),mid,V(18,138,34),exit)
  const rod=one([0,.06],[1.46,.24],[2.29,.33],[h,.54],[h+.72,late?.57:.86],[D,late?.61:1])
  const p=fn(rod)
  cam(V(M(-6,6),M(118,135),18),M(188,141),M(-15,9),M(8,-2),-2+2*s,28)
  lens.span=158;lens.aperture=4.18;lens.back=.44
  q.orrery(V(44,139,21),46,gap,.92,.07,-1,3,.02)
  q.writing(fn,rod,.49,.62,321)
  if(late){
   fx.magic(F,p,T,16,235,.68)
   q.thread(part(fn,rod,1),A,.57,.66,299,{speed:-.43})
   q.pulse(mid,89,A,x,.56)
  }else{
   el.bird(p,T,.86,[5*sin(t*2),80+21*sin(t),-7*sin(t*3)],.12)
   const b=pin(props.volume.root,0,5,0)
   q.thread(path(b,port,-8,11),F,.42,.8,210)
  }
  fx.magic(A,palm(A,0),T,17,169,.61);light(p,F,.34)
  q.ambient(mid,late?A:F,.91,1270,.76,.81)
  return true
 }
 if(v==='fission'){
  const k=E(h-1.06,h+.73),separate=E(h-.32,D+.67),m=E(.5,2)
  sky('memory',{to:'dawn',factor:separate,sun:[.06,.24,-1],sol:.67,water:1,level:.82,reflect:.57})
  stage.window(-389,342,-711,.79,M(-22,-13))
  stage.hall(-107,-6,.91)
  const d=66+92*separate
  play(F,[[0,'page',{look:[4,19,7],smile:.79}],[1.69,'read',{look:[3,33,10],smile:.43}],[2.4,'amend',{look:[4,2,4]}],[3.16,'script',{look:[-7,-13,1]}],[5.49,'wing']],[-d,1+6*m,-24*separate],[0,31-125*k,5*separate],{hold:true,book:true,blinks:[1.9],gaze:.44-k*.76,force:.22+.44*k})
  play(A,[[0,'know',{look:[7,-23,-6]}],[1.44,'vow',{look:[-1,-29,3]}],[2.33,'pull',{look:[7,-11,2],smile:.06}],[3.22,'orbit',{look:[-2,7,-9]}],[5.48,'raise',{look:[-13,4,3]}]],[d,4*sin(t)+18*separate,17*separate],[0,-30+119*E(h-.81,h+.96),-5*separate],{gaze:-.43+k*.78,blinks:[2.04,4.3],force:.14+.53*k})
  const p=V(0,134+23*m+84*separate,32+91*k)
  const center=midway(eyes(A),eyes(F),M(.038,.57))
  cam(move(center,0,-4-32*separate,7),one([0,72],[1.62,105],[2.82,141],[5.52,329]),M(16,-21),M(2,8),M(3,-8),35)
  q.ambient(p,F,1,929)
  const r1=palm(F),r2=palm(A,0)
  for(let [i,hand,sign] of [[F,r1,-1],[A,r2,1]]){
   const curve=spline(hand,move(hand,sign*42,18,21),V(sign*(44+100*k),183+29*k,-52),V(0,166,-151),p)
   q.thread(curve,i,1.1+1.16*k,.82,575,{speed:-.33})
   fx.magic(i,hand,T,18+14*k,280,.64)
  }
  el.bird(p,T,.75+separate,[-19,53-97*k,26*sin(t*2)],.17)
  q.burst(V(0,158,39),F,193,x,1580,2.83,{twirl:.88})
  return true
 }
 if(v==='arena'){
  const e=E(.03,4.37),p=V(0,288,-322)
  sky('dawn',{sun:[-.57,.23,-1],planet:[.58,.47,-1],fog:4190,orbit:.64,reflect:.91,sol:.74,sea:-103,shimmer:.4,level:.95})
  stage.hall(-60,3,1.08)
  stage.gate(T,p,.86+.21*e,{spin:28+144*E(0,h+.17)+17*t,tilt:1.24-.86*run,lit:.09+.24*hit})
  const pos=V(0,one([0,-257],[.42,-172],[1.49,74],[h,231],[5.52,234]),-46)
  cam(pos,one([0,424],[1.73,1057],[h,1192],[5.51,1066]),M(-12,6),one([0,20],[1.46,6],[h,1],[5.55,7]),M(-9,1),47)
  lens.aperture=.47;lens.bloom=.19
  for(let j=0;j<4;j++){
   const H=V(-525+j*350,-11+22*sin(t*1.36+j)-110*(1-E(.39+j*.22,2.44+j*.15)),132-(j-1.5)**2*131)
   stage.sill(H.toArray(),.67,-20+t*2.41)
   const curve=path(H,move(p,(j-1.5)*38,0,13),120*(j-1.5),70*sin(j*3.51),104)
   q.thread(part(curve,0,sm(.18+j*.26,h+.17,t)),j,3.8,.75*sm(.45,1.51,t),693)
   q.pulse(H,212,j,t-.81-j*.32,.72,0,.13)
   fx.magic(j,move(H,0,32,0),T,97,385,.86)
  }
  q.ambient(p,C,6.2,3558,1.7,.94)
  q.burst(p,C,915,x,2140,2.95,{flat:.48,twirl:.73});q.pulse(p,728,F,x,.58,.13,.71,2.5)
  return true
 }
 if(v==='seed'||v==='lattice'){
  const cast=v==='lattice',open=cast?sm(h-.26,D-.21,t):0,g=cast?1:run
  sky('ice',{sun:[.67,.27,-1],planet:[-.51,.29,-1],orbit:.53,level:.76,fog:2610,reflect:open*.84,sea:-116})
  stage.hall(-140,12,.91);stage.sill([-74,0,0],.76)
  const seq=cast?[[0,'offer',{look:[10,4,-5],lift:.48,r:'drape'}],[.62,'weigh',{lift:.08}],[1.12,'draw',{r:'heart'}],[h+.17,'snap',{l:'guide',look:[-12,1,-8]}],[2.13,'raise',{l:'flare',look:[-2,6,-6]}],[3.23,'part',{l:'guide',r:'heart',look:[1,16,0]}],[D,'offer',{look:[2,22,4],smile:.66}]]:
   [[0,'listen',{look:[8,24,6],lift:.8,r:'drape'}],[1.35,'weigh',{r:'drape',lift:.85}],[2.16,'draw',{r:'drape',lift:.51}],[h-.18,'pull',{r:'heart'}],[h+.27,'raise',{l:'offer',r:'heart',look:[-2,9,4]}],[3.52,'offer',{r:'drape',lift:.72}],[D,'offer',{look:[10,4,-5],lift:.48,r:'drape'}]]
  const weight=cast?4+8*bell(t-1,.31):3.4+8*bell(x+.51,.39)
  play(C,seq,[0,0,0],[0,14,0],{floor:[cast?7*run-2:4*push-2,3*sin(t*1.47),9],depth:weight,blinks:cast?[.92,3.12]:[1.27,2.35],force:cast?.32+.46*hit:.17+.21*hit,gaze:cast?.13+.45*push:.31-.21*push})
  const p=move(palm(C),1,11+2*sin(T*2.41),0)
  const size=cast?1-pulse*.96:.02+g
  if(cast){
   const d=E(h-.36,h+1.67)
   cam(midway(move(p,-17,4,0),V(205,97,-74),d),one([0,77],[.94,128],[1.52,254],[3.12,426],[D,378]),M(14,-23),M(4,24),-5+8*d,35+9*d)
   el.bridge([69,2,3],[793,94,-138],15,31,T,{cols:3,progress:open*1.21,gap:.73,lift:34,slope:6})
   const fn=spline(p,V(113,47,-38),V(286,62,-84),V(618,142,-96),V(798,103,-143))
   q.thread(part(fn,0,.01+open*.99),C,2.71,.8*run,720)
   q.genome(fn(open),21,run,.79*run,.81,t*.71,1)
   q.pulse(V(104,37,0),210,C,x,.87,.29,.45)
   q.burst(V(87,32,0),C,178,x,871,1.82,{drift:[161,41,-54]})
   for(let j=0;j<5;j++){
    const w=sm(1.6+.27*j,2.23+.27*j,t)
    el.rock([123+102*j,-77,-91-j*37],32*w,(210+53*cos(j*3))*w,[-7,41*j,-22],.39*hit)
   }
  }else{
   const target=midway(move(eyes(C),-13,-56,0),midway(eyes(C),p,.41),E(0,2.69))
   cam(target,one([0,229],[1.72,128],[h,91],[D,81]),M(-13,23),M(-9,2),M(4,-2),29)
   q.pulse(p,63,C,x,.67,.23,.69)
   q.burst(p,C,74,x,690,1.85,{flat:.83,twirl:.65})
  }
  el.ridge(0,-167,-462,T,{height:472,advance:cast?.53+.54*open:.53,radius:983})
  el.jewel(p,size*1.36,T*55)
  q.genome(p,10.86,cast?1:E(h-.58,h+.58),size*.71,.69*sin(t*1.21),t*.43,1)
  fx.magic(C,p,T,29,318,.31+.51*size)
  q.ambient(V(22,120,-4),C,1+1.4*open,1352,1.36)
  light(p,C,.39+.34*hit)
  return true
 }
 if(v==='wink'){
  sky('neon',{planet:[-.52,.41,-1],level:.83,sol:.31})
  stage.hall(-131,-14,1.01)
  const wink=E(h-.38,h-.14)*E(h+.31,h+.078)
  play(N,[[0,'listen',{look:[1,-16,11],mouth:.18}],[.68,'hinge',{r:'heart',look:[5,-4,-7],smile:.67}],[h-.37,'vow',{look:[-2,-5,8],mouth:.41}],[h+.13,'spark',{r:'trace',look:[2,4,-13],mouth:.83}],[2.04,'spark',{r:'guide',look:[5,-3,-2]}],[D,'lean',{look:[-8,21,4]}]],[0,2,0],[0,-12+17*push,0],{floor:[-1+3*push,0,8],depth:3+9*E(2.17,D),force:.48,wink,gaze:-.41+.69*push})
  const p=tip(N,0),y=eyes(N),reach=E(.62,h)
  cam(move(y,-9-7*reach,-5-5*push,5),one([0,84],[.91,58],[1.54,68],[D,108]),M(-23,8),M(7,-4),-8+8*run,26,-1)
  el.ridge(0,-112,-423,T,{height:458,radius:1012})
  const r=path(V(-178,126,-77),p,37,71,4)
  q.neon(part(r,0,.03+.97*reach),.65,.62,525)
  q.genome(p,6.31,E(h-.59,h+.12),.67,.73,t*.91,0)
  fx.magic(N,p,T,14,186,.24+.25*reach)
  q.burst(p,N,49,x,482,.93,{flat:.72,power:.7})
  q.ambient(y,N,.62,1013,2.4,.8)
  light(p,N,.37)
  return true
 }
 if(v==='ignition'){
  const jet=E(h-.13,h+.63),launch=E(h-.18,D+.54),moveOn=E(h-.21,D),mark=E(.36,1.91)
  sky('ice',{to:'neon',factor:moveOn*.98,planet:[-.44,.3,-1],level:.88,fog:3050,water:1,reflect:.71})
  stage.hall(-140,-12+u*23,1.05);stage.sill([-128,0,-53],.56)
  const pos=V(14+554*launch,167*sin(launch*PI)+23*launch,17+21*sin(launch*4.43))
  play(C,[[0,'offer'],[1.16,'weigh',{r:'heart'}],[1.96,'part',{l:'flare'}],[h-.4,'draw'],[h+.11,'raise',{l:'rise',look:[-12,15,0]}],[3.49,'part',{l:'flare',look:[-9,26,0]}],[D,'gaze',{look:[-14,31,2]}]],[-104,0,-54],[0,23,0],{floor:[-1+4*run,1,9],force:.29+.29*hit,blinks:[1.33,3.12],gaze:.63})
  play(N,[[0,'lean',{look:[-7,-17,3]}],[.75,'hinge',{look:[-3,-29,2]}],[1.57,'wheel',{r:'offer',l:'flare',look:[6,-33,5]}],[2.1,'draw',{look:[-8,35,1],l:'rear'}],[h-.22,'lean',{look:[-17,24,2]}],[h+.27,'vault'],[3.63,'zoom'],[4.41,'wheel'],[D,'chase']],pos,[12*jet+8*launch,18+41*jet,8*jet*sin(4*t)],{floor:[5*mark-3,3,9],release:jet,landing:0,pivot:true,depth:5+15*bell(x+.28,.29)-5*jet,edit:p=>{p.plant[1][2]=7.2*bell(x+.28,.29)},blinks:[1.22],force:.37+.53*jet,sway:[-9-9*jet,4+jet*15,-9-jet*11],gaze:-.59+1.01*E(1.44,2.17)})
  const p=palm(C),n0=palm(N,0),n1=palm(N,1)
  cam(midway(V(-46,107,-16),move(pos,26,91,0),.13+.9*E(1.9,3.49)),one([0,176],[1.57,145],[h-.23,214],[3.31,301],[4.21,269],[D,235]),one([0,-14],[1.54,3],[h,9],[D,25]),M(5,-9),-5+11*jet,33)
  lens.span=151
  el.bridge([-12,0,4],[1059,114,-59],21,31.1,T,{cols:3,boost:launch+.17*jet-.13,progress:1.06,lift:17,gap:.74,close:jet})
  el.ridge(416,-123,-311,T,{radius:1013,height:437,pulse:.22+moveOn*.71})
  const link=path(p,n0,0,28-17*mark,17)
  q.thread(link,C,.93,.74*(1-jet),371)
  q.neon(part(link,1,1-mark*.99),.92,.87*mark*(1-jet),376)
  for(let [pt,s] of [[n0,-1],[n1,1]]){
   const f=spline(V(25,9,18+s*11),V(72+launch*71,123*jet,s*25),move(pos,-112*jet,57+55*jet,s*57),pt)
   q.neon(f,1.51,.76*jet,616)
   fx.magic(N,pt,T,29,219,.56)
  }
  fx.magic(C,p,T,34,291,.77)
  q.pulse(V(24,4,17),226,N,x,.94,0,.24,1.73)
  q.burst(V(21,0,17),N,222,x,1550,2.17,{drift:[123,96,0],twirl:.93})
  q.ambient(move(pos,0,87,-14),N,1.39,1819,1.47)
  light(n0,N,.61)
  return true
 }
 if(v==='skate'){
  const rise=E(.44,1.74),arc=E(h-1.13,h+1.29),dive=sin(arc*PI)
  sky('neon',{to:'space',factor:.37*arc,planet:[.41,.54,-1],sol:.33,level:.76,sea:-513,water:1,reflect:.48})
  const route=s=>V(-772+302*s,82+67*cos(s*1.32)-295*sin(PI*sm(h-1.13,h+1.29,s)),59+52*sin(s*1.43)+67*sm(h-1.31,h+.05,s))
  const pos=route(t),roll=-28*sin(arc*tau)
  play(N,[[0,'chase'],[1.16,'zoom'],[1.81,'dodge'],[h-.48,'lean'],[h,'wheel',{look:[-12,31,11]}],[h+.59,'vault'],[4.2,'spark'],[D,'zoom']],pos,[24+11*sin(t*3.3)+16*dive,62-37*dive+13*sin(t*1.7),roll],{pivot:true,force:1,gaze:.51,blinks:[1.51,3.81],sway:[-12,18+5*sin(t*2),-28]})
  cam(move(pos,34,90,3),one([0,364],[1.36,287],[h-.29,493],[h+.45,551],[4.56,289],[D,353]),M(24,-14)+17*dive,8-29*dive,-5-9*sin(arc*tau)+6*rise,41)
  // Only one arcing rig and its trajectories move here. The original
  // side elevation of the branch is the depth reference on the far wall.
  lens.elevation=pos.y
  lens.grade=[1.014,.971,1.022]
  lens.bloom=.283
  lens.ink=.643
  lens.back=.229
  U.rimL.value.set(.788,.467,1.442)
  U.fillL.value.set(.753,.783,1.011)
  for(let j=0;j<2;j++){
   const w=palm(N,j)
   const fn=f=>{
    const z=route(t-1.83*(1-f)),m=move(z,0,98+24*sin(9*f+T+j*3.14),42*cos(f*7+j*PI))
    return midway(m,w,sm(.75,1,f))
   }
   q.neon(fn,2.62,.81,1170,.29*cos(t))
  }
  q.pulse(V(0,-27,-77),298,N,x,.63,.29,.35)
  q.burst(V(-46,-91,19),N,348,x,900,1.85,{drift:[323,94,0]})
  q.ambient(move(pos,0,89,0),N,1.64,1933,-2.7)
  light(palm(N,1),N,.59)
  return true
 }
 if(v==='receive'||v==='inscribe'){
  const script=v==='inscribe'
  sky(script?'gold':'neon',{to:'gold',factor:script?0:E(.22,4.09),planet:[-.55,.41,-1],level:.69,sol:.48,water:1,reflect:.41,sun:[.65,.47,-1]})
  lens.back=.36;lens.grade=[1.071,1.04,1.084]
  const seq=script?[[0,'read',{r:'book'}],[1.04,'amend',{spine:[3,-16,0],look:[14,-11,6]}],[1.82,'read',{look:[8,-7,9]}],[2.29,'amend',{look:[12,-9,-2],smile:.07}],[h+.08,'script',{look:[7,2,-4]}],[3.6,'send',{look:[-2,13,4]}],[D,'wing',{look:[-6,18,-6]}]]:
   [[0,'page',{l:'flare',look:[-2,-24,7],smile:.39}],[1.22,'scribe',{look:[3,-18,8]}],[2.67,'amend',{look:[11,-8,2]}],[h,'read',{look:[16,-7,-3]}],[4.33,'page',{look:[8,-2,8]}],[D,'read']]
  // A writer's tripod grip. The feather leans back across the first web
  // space, with the nib below the knuckles. Start in page coordinates.
  const rise=E(h-.27,h+.67)
  const grip=[1.180673324,3.62,8.066168273]
  const mount=new Three.Quaternion(-.001025716,-.483787486,.821197854,-.302626340).normalize().multiply(rotQ(0,-39,0))
  const pageTilt=rotQ(-24,12,3).multiply(rotQ(0,0,14))
  const lay=rotQ(14.1+1.54*sin(t*3.16+.28),-78+4.1*sin(t*2.18),130+3.3*sin(t*2.65-.41))
  const writing=pageTilt.clone().multiply(lay)
  const nib=writing.clone().multiply(mount)
  const inkPose=pose=>{
   if(!script)return
   const reach=sm(h+.43,h-.115,t),course=tempo(t/(h-.337))
   const R=pose.right,Y=pose.left
   const dip=bell(t-1.23,.403)*reach
   R[0]-=8.8*reach+1.92*dip;R[2]+=3.08*reach-1.397*dip;R[1]+=1.57*reach
   Y.orientation.slerp(writing,1.-rise)
   Y.style.quill=1;Y.style.plume=sm(h-.331,h+.162,t)
   Y[12]=mix(Y[12],.764,reach);Y[13]=mix(Y[13],.067,reach)
   Y[3]=mix(Y[3],.87,reach);Y[4]=mix(Y[4],-.12,reach);Y[5]=mix(Y[5],.72,reach)
   const p=V(-14.86-R[0],R[1],R[2]).add(V(...bookSeat(14)).applyQuaternion(R.orientation))
   const pos=inscribeAt(course)
   pos.y+=.006+11.6*sm(h-.337,h+.28,t)
   pos.applyQuaternion(rotQ(0,0,14)).add(V(2.71*sin(14*deg)-.119,0,0)).applyQuaternion(rotQ(-24,12,3))
   p.add(pos).sub(V(14.86,0,0)).sub(V(...grip).applyQuaternion(Y.orientation)).sub(V(0,nibY,0).applyQuaternion(nib))
   for(let j=0;j<3;j++)Y[j]=mix(Y[j],p.toArray()[j],reach)
   // The wrist arcs forward as soon as the ink lifts. The long feather
   // has to clear her fringe before she straightens up.
   Y[2]+=7.2*sm(h-.337,h+.006,t)*sm(h+.523,h+.07,t)
  }
  const b=play(F,seq,[0,0,0],[0,-8,0],{floor:[-3+3*run,-3*push,7],depth:4+3*hit,hold:true,book:true,edit:inkPose,angle:script?14:12+25*bell(x,.39),tilt:-24,blinks:script?[.68,3.68]:[1.84,3.43],gaze:script?-.26+.73*push:-.53+.52*u,force:.29})
  const P=pin(props.volume.root,0,5.56,0),H=eyes(F),z=palm(F)
  const j=V(-35,117,49)
  if(!script){
   const d=E(.33,3.08)
   cam(midway(move(P,-6,3,5),move(H,-8,-26,2),d),one([0,82],[1.59,142],[h,132],[D,81]),M(-51,15),M(17,4),M(7,-4),32)
   const fn=spline(V(-391,167,-107),V(-216,122,31),V(-123,174,96),move(P,-39,14,13),P)
   const w=E(0,2.47)
   q.neon(part(fn,E(2.11,3.61)*.99,.36+.64*w),1.62,.79*(1-pulse),786,-.12)
   const y=fn(.36+.64*w)
   q.genome(y,10,E(.27,1.22),.71*(1-run),-.42,T*.34,1)
   el.jewel(y,.87*(1-pulse),T*116)
   const cover=path(P,z,13,28,0)
   q.writing(cover,E(2.24,4.21),.58,.76,274)
   q.burst(P,F,69,x,741,1.82,{flat:.61,twirl:1.12})
   q.petals(move(P,-17,0,-19),87,x+.23,7,{size:.29,gravity:.29,spread:.72})
   q.pulse(P,63,F,x,.67,.37,.49)
   fx.magic(N,P,T,27,243,w*(1-pulse)*.72)
   fx.magic(F,z,T,25,214,.39+.33*run);light(P,F,.33+.47*hit)
  }else{
   props.volume.write(tempo(t/(h-.337)))
   const turn=sm(h-.56,h+.39,t),holder=b.arms[1].hand
   const plume=props.pen
   plume.visible=true
   plume.position.copy(pin(holder,...grip))
   plume.quaternion.copy(holder.getWorldQuaternion(new Three.Quaternion())).multiply(mount)
   const r=pin(plume,0,nibY,0)
   const p=midway(z,P,.44-.38*turn),c=midway(H,P,.67)
   const seen=E(.87,3.18)
   const clear=E(1.287,3.316),follow=E(2.426,D)
   const d=E(0,1.954)
   const hand=midway(P,r,.828-.213*d)
   const body=move(H,33+66*follow,-77+15*follow,9)
   const far=midway(hand,body,clear)
   const height=one([0,26.7],[1.159,30.7],[1.479,38.76],[1.953,86],[2.439,211],[3.339,237],[4.42,253],[D,263])
   cam(far,height,one([0,-177],[1.237,-161],[1.516,-137],[2.031,-91],[2.751,-49],[4.286,-23],[D,-8]),
    one([0,32],[1.23,39],[1.693,36],[2.675,16],[4.073,2],[D,-4]),
    one([0,-6],[1.238,2],[2.366,9],[3.628,3],[D,-1]),29+7*clear)
   const runic=spline(P,move(P,14,16,0),move(P,19,1,11),r)
   q.writing(runic,.27+.72*sm(.24,2.64,t),.29,.23+.19*seen,167)
   lens.exposure=.87+.13*seen;lens.bloom=.16+.11*seen
   fx.magic(F,r,T,16,183,.12+.27*turn)
   const fn=spline(r,move(z,13,11,1),V(91,159,41),V(161,191,-55),V(303,252,-161))
   const trace=step(h-.24,D+.61,t)**1.61
   q.writing(fn,trace,.91,.86,641)
   const flight=fn(trace)
   lens.crane=flight;lens.nib=r
   el.bird(flight,T,.74*E(h-.61,h+.14),[-11,74+23*turn,17*cos(t*3.66)],sm(h+.61,h-.13,t))
   el.page(flight,.42*E(1.33,h-.23)*(1-turn),[16,51,31*sin(t*4)])
   q.burst(r,F,64,x,463,1.79,{drift:[64,41,0],twirl:1.23})
   light(r,F,.28)
  }
  q.ambient(H,F,.61+u*.23,1362,.71,.76)
  return true
 }
 if(v==='orbits'||v==='smile'||v==='understand'){
  const smile=v==='smile',know=v==='understand'
  sky(know?'eclipse':smile?'gold':'sea',{to:'space',factor:know?.52:.28,planet:[-.53,.37,-1],level:know?.46:.69,sol:.44,orbit:.76,water:0})
  if(!know)stage.hall(-234,-18,1.46)
  else stage.gate(T,[-319,344,-715],1.44,{black:.83,tilt:.45})
  const seq=know?[[0,'see',{look:[-1,14,-7],smile:-.21,mouth:.12,arch:.34}],[1.29,'see',{look:[-7,-11,-3],smile:-.04,mouth:.44,arch:.98}],[2.3,'weigh',{look:[8,-14,2],arch:.44,smile:.07}],[3.41,'know',{look:[4,-14,7],smile:.57,arch:.16}],[4.41,'answer',{look:[-2,-12,8],smile:.93,mouth:.16}],[D,'vow',{look:[-6,-13,1],smile:.73}]]:
   smile?[[0,'pull',{look:[8,-19,-3],mouth:.36}],[.74,'see',{look:[12,-26,-9],arch:.77}],[1.39,'orbit',{look:[-9,9,4],r:'cupped',l:'heart',mouth:.23}],[2.1,'know',{look:[-3,17,9],smile:.86,l:'heart'}],[D,'vow',{look:[-7,23,1]}]]:
   [[0,'calm',{look:[1,-23,-13]}],[1.35,'old',{look:[-3,-29,-7]}],[2.32,'see',{r:'offer',look:[2,-14,0],smile:.2}],[h+.37,'orbit',{r:'guide',look:[3,-19,6]}],[3.92,'pull',{look:[8,-13,-4]}],[4.76,'part',{r:'guide',look:[-3,-22,6]}],[D,'vow',{look:[-5,-9,1]}]]
  const k=E(h-.51,h+.68)
  play(A,seq,[0,4*sin(t*1.38),0],[0,know?11-18*k:smile?-11+18*k:16-31*k,0],{blinks:know?[2.56,4.87]:smile?[.98]:[.84,3.56],force:know?.19:.26+.19*k,gaze:know?.41-.97*E(.59,1.73):smile?-.48+.97*E(.62,1.35):-.49+.18*sin(t*1.43),up:know?.34*bell(t-1.31,.63)-.09:0})
  const H=eyes(A),p=palm(A,0,11),b=V(-58,142,19)
  if(know){
   const green=E(.09,2.2),r=spline(V(63,144,49),V(25,153,46),move(H,-18,-1,27),V(-57,154,34),V(-108,175,22))
   const F1=sm(-.3,3.64,t)
   cam(move(H,-1-3*green,-5,1),one([0,69],[1.34,43],[h+.17,39],[3.82,46],[D,71]),M(19,-16),M(2,-2),M(-5,2),24)
   const B=r(F1)
   if(abs(B.x-H.x)<14)B.y+=14*bell(B.x-H.x,13)
   el.bird(B,T,.56,[-7,-71,13*sin(t*4)],.11,true)
   q.thread(part(r,0,F1),A,.51,.64*(1-E(1.96,3.66)),333,{speed:.14})
   q.disk(move(H,7,7,-93),118,.4,.49,.62,3265,.39)
   light(H,A,.36)
  }else if(smile){
   const o=E(.14,1.42)
   cam(midway(move(p,2,5,2),move(H,1,-4,2),.41+.59*o),one([0,79],[h,45],[2.12,38],[D,63]),M(-21,11),M(11,0),M(3,-4),26)
   const trail=path(p,move(p,112,72,-79),-5,-33,18)
   q.writing(part(trail,sm(0,1.69,t),1),1,.56,(1-o)*.81)
   q.orrery(p,21,1-o,.67-.41*o,2*t,1,3)
   fx.magic(A,p,T,19,186,.32+.5*hit)
   light(p,A,.46)
  }else{
   cam(midway(move(H,-7,-6,0),V(-13,118,0),E(.11,3.61)),one([0,67],[1.44,98],[h+.21,184],[4.13,231],[D,201]),M(-33,17),M(3,-8),M(-6,8),29)
   q.disk(move(p,-18,-1,2),38+89*k,.34-.81*k,.27,.86,4807,1)
   q.orrery(move(p,-17,7,-13),36+75*k,.16,.68,1.14*t,-1,4)
   const bird=path(V(-331,118,28),V(-59,146,37),14,57,-21)
   const w=E(1.04,D)
   el.bird(bird(w),T,.84,[-11+20*k,68,-13])
   q.thread(part(bird,0,w),F,.69,.74,377)
   q.pulse(p,122,A,x,.71,.21,.31)
   q.burst(p,A,111,x,981,1.81,{flat:.46,twirl:2.71})
   light(p,A,.62)
  }
  q.ambient(H,know?F:A,know?.44:smile?.34:.77,know?823:1320,.94,.84)
  return true
 }
 if(v==='recognize'||v==='amend'){
  const fix=v==='amend'
  sky('sea',{to:'gold',factor:fix?.24+.65*push:.24,planet:[.39,.55,-1],level:.69,water:0,orbit:.36})
  stage.hall(-201,24,1.23);stage.gate(T,[0,266,-673],.87,{tilt:.77})
  const turn=fix?0:one([0,0],[.67,.06],[2.14,.83],[h,.97],[D,1])
  const ff=play(F,fix?[[0,'scribe',{look:[-1,17,7]}],[.84,'amend',{look:[7,11,0]}],[h-.12,'read',{look:[11,3,-3]}],[h+.24,'script',{l:'trace',look:[4,9,4]}],[2.11,'send',{look:[-2,13,5]}],[D,'rush',{r:'book',l:'drive'}]]:
   [[0,'wing'],[1.2,'send'],[2.45,'script',{look:[-1,17,8]}],[h+.13,'scribe',{look:[1,36,4],smile:.12}],[D,'scribe',{look:[0,22,6],smile:.57}]],[-113+26*(fix?E(1.5,D):0),5*sin(t*1.27),0],[0,29,0],{book:true,hold:true,gaze:.5,blinks:[.63,2.71],force:fix?.57:.28})
  const B=pin(props.volume.root,0,4,1),G=V(4,145,43)
  if(!fix){
   play(A,[[0,'vow'],[1.06,'orbit',{look:[3,-23,-6]}],[1.89,'part',{l:'heart',r:'guide',look:[2,-25,4]}],[h,'answer',{r:'rise',look:[-3,-13,-4]}],[3.44,'see',{r:'offer'}],[D,'pull',{r:'offer',look:[3,-19,6]}]],[102,8*sin(T*1.5),-13],[0,-39,0],{gaze:-.56,blinks:[1.28,3.53],force:.44})
   cam(V(1,M(117,134),20),M(221,157),M(14,-11),M(-6,7),M(3,-4),30)
   const fn=spline(palm(F,1,8),V(-43,128,49),G,V(56,144,-1),palm(A,0,6))
   const k=one([0,.05],[1.41,.27],[2.63,.5],[D,.51])
   el.bird(fn(k),T,.96,[sin(t*2)*9,83+22*run,-9*sin(t*2.5)],.89*E(2.89,3.97))
   q.thread(part(fn,0,k),F,.92,.78,377)
   q.orrery(V(48,143,26),63,turn,.97,.01,-1,4)
   q.disk(palm(A,0,7),36,.27,.39,.68,1201,.8)
   lens.span=178;lens.back=.49
   light(G,F,.43)
  }else{
   const r=pen(F,-12,-26,-32+15*hit),fl=sm(h-.37,h+.36,t),swap=E(1.23,2.11)
   cam(midway(G,move(eyes(F),19,-24,8),E(.12,2.21)),one([0,59],[.87,93],[h+.14,157],[D,235]),M(3,-16),M(-6,11),M(6,-8),32)
   const fn=spline(B,r,move(r,13,13,5),move(G,-19,18,-11),G)
   el.bird(G,T,1.04*(1-fl),[10*sin(t*3),77-44*t,9],.78*(1-fl))
   el.page(move(G,0,-20*swap,0),1.34*fl,[12+21*swap,18+t*18,7+150*swap])
   q.writing(fn,E(.21,h+.07),.71,.8,464)
   q.orrery(V(48-154*swap,143-55*swap,26-112*swap),63+108*swap,1-swap,.81,swap*2.88,-1,4)
   q.burst(G,F,176,x,1057,1.89,{twirl:1.55})
   q.petals(G,156,x,23,{gravity:.23,spread:.91,speed:.54,size:.72})
   q.pulse(G,163,F,x,.71,.45,.53)
   fx.magic(F,r,T,19,239,.57);light(r,F,.58)
  }
  q.ambient(G,F,1.18,1542,-1.16,.92)
  return true
 }
 return false
}