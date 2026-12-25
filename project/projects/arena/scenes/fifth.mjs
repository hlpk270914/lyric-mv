import {T as Three,U,PI,tau,deg,sin,cos,abs,sqrt,mix,sm,sat,fract,step,bell,max,min,vec,v3,rgb,blend,tint,rot,put,through} from './atelier.mjs'
import {crossing} from './crossing.mjs'
import {slipstream} from './slipstream.mjs'
import {hues} from './fireflies.mjs'
import {pin} from './relics.mjs'
import {move,midway,path,spline,at,part} from './currents.mjs'
const C=0,N=1,F=2,A=3,blue=hues[C],pink=hues[N],gold=hues[F],jade=hues[A]

// One missing quadrant. The last arm runs counter to the original pen stroke.
function starline(p,r,spin=0){
 return u=>{
  const a=2*PI*u+.25*PI+spin,w=(.96-.667*Math.pow(abs(sin(2*(a-spin))),.76))*r
  return move(p,w*cos(a),w*sin(a),0)
 }
}
function branches(f,origin,progress,shine,r,depth=4,phi=0){
 const {fx,T,el}=f
 let label=0
 function branch(p,a,L,level,z,begin,end,j){
  const n=label++,tip=move(p,L*cos(a),L*sin(a),z*L)
  const s=sm(begin,end,progress)
  if(s<=0){label+=2**(level+1)-2;return}
  const pt=midway(p,tip,s),pow=bell(shine-(.5*begin+.5*end),.15)
  const fn=path(p,pt)
  const width=(1.3+.77*level)*(r/130)
  const c=blend(blue[(n+level)%3],pink[(n+j)%3],pow)
  fx.lines.strip(fn,width,c,.71,5);fx.lines.strip(fn,width*.21,blue[3],.92,5)
  fx.lines.strip(fn,width*4,c,.14+.13*pow,5)
  const sz=(5.9+3.4*level)*s*r/130
  fx.puff(pt,sz*2.31,c,.93,1,T*.64)
  fx.gleam(pt,sz*2.14,c,.48+.41*pow)
  el.rock(pt,sz*.46,sz*1.53,[z*64,j*37,a/deg-90],.33+pow,.71*pow)
  for(let k=0;k<14;k++){
   const [a,b,d,w,e]=fx.table[1000+n*15+k]
   const K=sz*(.7+w)
   fx.puff(move(fn(fract(a+T*.4)),(b-.5)*K,(e-.5)*K,(w-.5)*K),sz*(.12+.63*d**3),c,.73*d,k%4===0?4:6)
  }
  if(level>0){
   const split=.49+.25*sin(j*3.43+level*1.76)
   for(let k of [-1,1])branch(tip,a+split*k,L*(.57+.16*cos(1.6*j+k)),level-1,z*.63+k*.39,end,end+.145,j+3+k)
  }
 }
 for(let i=0;i<6;i++)branch(origin,phi+i*PI/3,r,depth,.49*sin(i*2.36+.45),0,.24,i)
}
export function ending(f){
 const {v,T,t,h,x,D,u,a,K,E,M,one,V,sky,cam,lens,stage,actors,props,fx,el,q,tip,eyes,palm,foot,play,light,pen,clean}=f
 const L=fx.lines,hit=bell(x,.27),run=E(h-.42,h+.31),pulse=E(h-.27,h+.03),push=E(h-.85,h+.67)
 if(v==='blank'){
  sky('dark',{to:'eclipse',factor:.47*push,sol:.21,orbit:0,level:.74,water:0})
  const s=E(.204,2.791),settle=E(.195,.851),fold=E(.26,.947)
  const free=E(.247,1.751)
  const k=one([0,0],[.823,0],[1.241,.125],[1.946,.375],[2.431,.625],[2.727,.75],[3.25,.75],[D,.75])
  const guide=E(.21,.799)*(1-E(3.079,3.627))
  const shape=v=>{
   const a=PI*.25+tau*v
   return [3.73+15.21*cos(a)**3,4.07+15.21*sin(a)**3,46.1+1.331*sin(a*2)]
  }
  const [tx,ty,tz]=shape(k)
  const P=V(-26,-3*cos(t),-14)
  play(F,[[0,'page',{r:'book',l:'cupped',look:[11,-7,4],smile:.071}],
   [.51,'scribe',{r:'book',l:'sign',look:[4,6,0]}],[.804,'vow',{r:'book',l:'trace',look:[1,16,4]}],
   [1.243,'part',{l:'trace',r:'low',look:[-7,18,4]}],[1.947,'see',{r:'heart',l:'trace',look:[4,1,1]}],
   [2.472,'vow',{r:'heart',l:'trace',look:[17,11,4]}],[2.736,'part',{r:'heart',l:'trace',look:[11,19,4]}],
   [3.89,'see',{r:'heart',l:'wait',look:[5,16,6]}],[D,'know',{r:'heart',l:'sign'}]],P,
   [0,-7+17*s,-2.21*sin(1.217*t)],{pivot:true,gaze:.383+.237*sin(7.31*k),blinks:[.29,3.43],force:.19+.286*s,book:true,angle:76,tilt:-22+11*settle,
    edit:pose=>{
     const a=pose.left
     a.air={x:tx,y:ty,z:tz,weight:guide}
     const order=new Three.Quaternion().setFromEuler(new Three.Euler(-.17+.026*cos(k*tau),-.053+.044*sin(k*tau),-.481,'YXZ'))
     a.orientation.slerp(order,guide)
     a[12]=mix(a[12],.19,guide);a[13]=mix(a[13],.13,guide);a[14]=mix(a[14],1,guide)
     pose.right.style.book=1-E(.53,.91)
    }})
  const B=palm(F,0),H=eyes(F),X=tip(F),chest=actors[F].chest
  const pad=actors[F].arms[1].shoulder.position
  const trail=([x,y,z])=>pin(chest,x+pad.x,y+pad.y,z+pad.z)
  const mark=v=>trail(shape(v))
  const p=trail([3.73,4.07,46.1]),end=mark(k)
  const vol=props.volume.root
  vol.position.add(V(-131*free,23.7*E(.247,.791)-164*free*free,26*free))
  vol.rotateY(1.42*free);vol.rotateX(-1.061*free);vol.rotateZ(-.657*free)
  vol.visible=t<1.733
  const follow=E(.16,2.47)
  const book=midway(move(B,0,7,0),H,.391)
  const mid=midway(midway(H,X,.561),move(p,1,-2,-9),E(1.458,2.861))
  cam(midway(book,mid,E(-.09,1.282)),one([0,112],[.731,127],[1.492,107],[2.053,102],[2.761,79],[3.716,83],[D,138]),one([0,12],[1.427,-16],[2.41,-23],[3.817,-13],[D,-7]),M(12,-6),-4+7*follow,34)
  const w=sm(.682,.891,t)
  q.writing(mark,k,.36,.89,716)
  lens.stroke={k,guide,X,end,p,vol:vol.position.clone(),active:w,mark,error:end.distanceTo(X)}
  // The loose page has already left her other hand before she writes.
  q.burst(B,F,51,t-.524,357,.951,{flat:.73,twirl:.77,power:.619})
  q.burst(X,F,36,x,327,1.49,{flat:.57,twirl:1.31,power:.384})
  fx.magic(F,X,T,7.81,187,.19+.41*w)
  q.ambient(H,F,.743,1235,-.41,.84)
  light(X,F,.43)
  return true
 }
 if(v==='unfold'){
  sky('eclipse',{to:'dark',factor:.39,sol:.19,orbit:0,level:.66,water:0})
  const lift=E(.81,h+.63),open=E(h-.24,h+.64),out=E(.67,4.81)
  const Z=V(36,143,12),p=V(-113,-7+14*sin(t*.91),21)
  stage.gate(T,[36,143,-109],1.02,{black:1,tilt:.12,spin:65-4*T})
  play(F,[[0,'part',{r:'heart',l:'trace'}],[1.24,'pull',{r:'heart',look:[9,18,-7]}],[h-.17,'draw',{r:'heart',look:[11,23,1]}],[h+.23,'spread',{look:[-4,34,7],mouth:.09}],[3.37,'open',{look:[-12,16,7]}],[4.41,'part',{l:'guide',look:[-2,13,6]}],[D,'see',{look:[-3,21,9],smile:.11}]],p,[0,46-17*push,4*sin(t*1.47)],{pivot:true,blinks:[1.11,2.54,4.44],gaze:.56,force:.39+.43*run,sway:[-14-9*push,7+9*hit,-9]})
  const H=palm(F,1,9),pt=V(17+19*lift,131+12*lift+6*sin(t*1.63),54-41*lift)
  const guide=starline(Z,92)
  const c=midway(pt,move(Z,-43,0,0),out)
  cam(c,one([0,53],[1.06,111],[h-.23,219],[3.17,347],[4.41,416],[D,358]),M(-13,5),M(7,-4),M(-4,3),32)
  lens.back=.54
  const fl=E(h-.81,h-.19)
  el.bird(pt,T,1.24*(1-open),[-8+11*fl,73-38*fl,17*cos(t*2.11)],fl*(1-open))
  el.page(pt,open*(1.68+4.7*sm(h+.32,4.12,t))*(1-E(3.61,4.92)),[12-23*open,-42+43*open,132*open])
  q.writing(path(H,pt,7,29,-8),.96,.51,.78*(1-.81*open),353)
  q.writing(guide,.763*sm(h-.1,4.69,t),1.61,.97,1543)
  for(let j=0;j<4;j++){
   const a=PI*.25+j*PI*.5,R=241*sm(h-.24,h+1.81,t)
   const q0=move(pt,R*cos(a),R*sin(a),-19)
   q.thread(path(pt,q0),F,1.71,open*.84*sm(5.38,3.92,t),367)
  }
  q.burst(pt,F,238,x,1839,2.72,{twirl:.11,flat:.91,power:.77})
  q.pulse(Z,265,F,x,.72,0,.92,2.21)
  q.ambient(Z,F,.51+1.78*out,2195,-.69,.72)
  light(pt,F,.57)
  return true
 }
 if(v==='impossible'){
  sky('dark',{water:0,level:.51})
  const Z=V(0,142,14),R=starline(Z,89),k=E(h-.13,D-.54),a0=E(.41,h+.14)
  stage.gate(T,[0,142,-113],1.02,{black:1,tilt:.02,spin:65-4*T})
  const start=R(1),finish=R(.763)
  cam(midway(move(midway(start,finish,.5),14,0,0),Z,.07+.86*E(.13,D)),one([0,123],[h,101],[D,211]),M(3,-4),0,M(3,-6),29)
  lens.back=.48
  q.writing(R,.763,1.24,.98,1228)
  const stroke=part(R,1,1-.237*k)
  q.thread(stroke,A,1.26,.93*a0,471,{speed:.19})
  const P=move(stroke(1),0,0,4)
  const fly=sm(2.62,D,t)
  const crane=midway(P,move(Z,-39,25,17),fly)
  el.bird(crane,T,1.37*E(.81,h+.42),[6*sin(t*2.74),-73+184*sm(1.24,2.33,t),-13*sin(t*3.31)],sm(h+.81,h-.29,t),true)
  const other=path(Z,start,9,-7,1)
  q.thread(part(other,0,a0),A,.81,a0*(1-.71*k),417)
  fx.magic(A,crane,T,17,284,.43*a0)
  q.burst(start,A,86,x,678,1.86,{twirl:-1.36,flat:.63,power:.73})
  q.pulse(Z,112,A,t-2.42,.53,.16,.73,1.22)
  q.ambient(Z,A,.74,1110,-.37,.61)
  light(crane,A,.39)
  return true
 }
 if(v==='reply'){
  sky('dark',{to:'dawn',factor:.54*push,level:.82,orbit:.13,water:0,sol:.26})
  // Their raised hands will become the two halves of the same aperture.
  const g=E(.24,h+.16),d=E(h-.07,D)
  const l=E(h-1.141,h-.237)*(1-E(h+.349,h+1.108))
  const F0=V(-104+38*g+14.313*l-29*d,4+7*sin(t*1.91),3),A0=V(104-39*g-11.237*l+29*d,8-6*sin(t*1.91),6)
  const contact=E(h-.786,h)*(1-E(h+.221,h+.671))
  const touch=V(-2.191+2.388*x,139.17+7.03*x,10.24+1.747*x)
  const link=s=>p=>{
   if(contact<.00001)return
   const hand=s===1?p.left:p.right
   const away=s===1?p.right:p.left
   const cover=sm(-.292,-.099,x)*sm(.297,.131,x)
   // The counterbalancing arm goes out and down, describing an arc
   // at constant extension. Adding a vector without projecting it back
   // onto the reach sphere over-straightens the elbow for twelve frames.
   const extension=Math.hypot(...away.slice(0,3))
   away[0]+=9.4*cover
   away[1]-=17.9*cover
   away[2]-=6.7*cover
   const length=Math.hypot(...away.slice(0,3))
   for(let k=0;k<3;k++)away[k]*=extension/length
   const orient=new Three.Quaternion().setFromEuler(new Three.Euler(s===1?-.161:-.039,s*(s===1?1.367:1.518),2.481*s,'YXZ'))
   hand[12]=mix(hand[12],.283,contact);hand[13]=mix(hand[13],.161,contact);hand[14]=mix(hand[14],1,contact)
   if(s===1){
    hand[3]=mix(hand[3],.215,contact);hand[4]=mix(hand[4],-1.12,contact);hand[5]=mix(hand[5],.017,contact)
   }
   hand.air={weight:contact,world:move(touch,-s*(.0145+12.06*(1-contact)),0,0),orient}
  }
  play(F,[[0,'see',{look:[-5,24,5]}],[.87,'know',{l:'offer',r:'heart',look:[1,31,9]}],[1.59,'draw',{r:'heart',l:'wait',look:[4,24,-1]}],[h-.24,'part',{r:'heart',l:'trace',look:[1,19,6]}],[h+.27,'part',{r:'arc',l:'drive',look:[-6,11,2]}],[3.89,'open',{look:[-13,8,6]}],[D,'spread',{look:[1,21,4]}]],F0,[0,34+12*push,3*cos(t*1.92)],{pivot:true,force:.32+.39*push,blinks:[.91,2.91],gaze:.51,edit:link(1)})
  play(A,[[0,'know',{look:[-1,-18,-7]}],[1.03,'vow',{look:[3,-15,7]}],[1.59,'pull',{r:'wait',l:'heart',look:[4,-26,1]}],[h-.24,'answer',{r:'trace',l:'heart',look:[1,-22,4]}],[h+.27,'halt',{r:'drive',l:'arc',look:[-6,-7,6]}],[3.89,'echo',{look:[-13,-9,-6]}],[D,'spread',{look:[1,-19,-4]}]],A0,[0,-37-12*push,3*sin(t*1.47)],{pivot:true,gaze:-.56,blinks:[1.41,3.21],force:.32+.39*push,edit:link(-1)})
  const Z=midway(V(0,141,41),touch,contact),P=tip(F),Q=tip(A,0)
  lens.link={contact,touch,g,d,Z,P,Q}
  cam(V(-4.413+8.13*u,132-31*d,12),one([0,248],[1.59,176],[h,163],[3.39,197],[D,307]),M(-8,7),M(1,-6),M(-3,3),31)
  lens.span=176;lens.back=.56
  const rods=[path(P,Z,4,16*(1-g),4),path(Q,Z,-4,-17*(1-g),-4)]
  const radius=29+57*d
  const H=k=>move(Z,radius*cos(tau*k+PI*.25)**3,radius*sin(tau*k+PI*.25)**3,-13+21*d)
  lens.link.star=H
  const away=1-E(h-.731,h-.084)*(1-E(h+.271,h+.613))
  for(let i=0;i<2;i++){
   const id=i?A:F,k=sm(.74,h,t)
   q.thread(part(rods[i],0,k),id,.58,.566*away,387)
   const curve=part(H,.375,i?.375-.5*k:.375+.5*k)
   q.thread(curve,id,.591,.644*k,691)
   el.bird(midway(rods[i](k),move(Z,(i?1:-1)*(42+189*d),172*d,-87*d),d),T+i*2,away*(.63*(1-.83*run)+.39*d),[-17*d,i?-81:81,23*sin(t*3)],.27*hit,!!i)
   q.burst(Z,id,153,x-.238,861,1.89,{flat:.56,twirl:(i?1:-1)*1.27,power:.71,drift:[i?83:-83,34,2]})
  }
  fx.gleam(Z,5+28*bell(x-.336,.191),0xfffedd,.473*push)
  q.pulse(Z,228,A,x-.238,.416,.43,.62,1.77,2)
  q.pulse(Z,228,F,x-.374,.379,-.43,.64,1.77,2)
  q.ambient(Z,A,1.19,1732,1.41)
  light(Z,A,.51)
  return true
 }
 if(v==='bridge'||v==='light'){
  const fast=v==='light',turn=E(.11,h+.44),launch=E(h-.34,D)
  sky(fast?'neon':'ice',{to:'space',factor:.41,level:.71,orbit:.41,planet:fast?[.76,.67,-1]:[-.53,.36,-1],water:0})
  const P=V(-33,94,-146)
  if(!fast)stage.hall(-241,27+T*1.71,1.36)
  if(!fast){
   const b=V(-39,1+57*launch,8)
   play(C,[[0,'offer',{r:'drape',lift:.67}],[.68,'weigh',{r:'drape',lift:.43}],[1.12,'draw'],[h+.14,'snap',{l:'flare',look:[-3,-7,3]}],[2.13,'open',{look:[-13,17,6]}],[D,'spread',{look:[-7,4,-3],smile:.87}]],b,[0,18+23*turn-47*launch,-6*sin(3.13*t)],{pivot:true,gaze:.49-.46*turn,blinks:[.91,2.76],force:.39+.49*turn})
   const H=palm(C,1,6)
   cam(midway(move(eyes(C),9,-8,4),move(P,19,39,0),E(.15,D-.17)),one([0,101],[.73,152],[h,211],[h+.61,417],[D,829]),M(7,-19),M(8,-12),M(-4,11),32+9*turn)
   lens.span=147
   el.jewel(H,1.13*(1-run),72*T)
   q.genome(H,14,1,.79*(1-launch),.73,T*.38,1)
   el.bridge([-519,-23,-64],[563,-23,-64],18,36,T,{cols:3,progress:1.16-1.32*launch,boost:1-launch,lift:17})
   q.thread(path(H,P,49,-16,37),C,1.74,.83*turn,673)
   branches(f,P,1.16*sm(h-.33,D+.09,t),-.9,181,4,.18+.14*launch)
   q.burst(P,C,574,x,2720,2.67,{twirl:.87,drift:[0,114,-14]})
   q.pulse(P,391,C,x,.71,.1,.81,1.71)
   fx.magic(C,H,T,37,511,.81)
   light(H,C,.51)
  }else{
   const route=z=>V(-341+226*z,87+142*sin(z*2.1-.48),24+63*sin(2.31*z))
   const B=route(t),rate=.83*E(0,2.87)
   play(N,[[0,'chase',{r:'sweep',l:'arc'}],[.537,'spark',{r:'aim',l:'arc',look:[5,-21,3]}],[.929,'vault',{l:'out',r:'rise'}],[1.31,'wheel'],[h-.21,'draw',{stride:'tuck'}],[h+.23,'spread',{mouth:.86,stride:'ballet'}],[D,'zoom']],B,[one([0,23],[.5,7],[1.16,-14],[1.829,19],[2.41,2],[D,39]),34+21*cos(t*2.91)+360*sm(.724,2.119,t),13*sin(t*4.71)],{pivot:true,force:1,gaze:.53,blinks:[1.51],sway:[-17,21,-21]})
   const peep=E(.08,.82),spin=E(.78,2.287)
   const lead=one([0,99],[.69,56],[1.29,-74],[1.84,-43],[h+.31,39],[D,317])
   const axis=move(B,lead,86+31*sin(t*2.74),7)
   cam(axis,one([0,429],[.81,334],[1.49,293],[h,369],[D,743]),M(23,-21),one([0,-8],[.78,8],[1.85,-7],[D,12]),one([0,8],[.73,-11],[1.94,9],[D,17]),39)
   const turn=.223-.367*peep+.254*spin
   const spread=.763-.219*peep+.226*spin
   const zoom=spread/(cos(turn)+1.778*abs(sin(turn)))
   const dx=-.108-.128*peep+.319*spin,dy=.029+.098*sin(t*2.23)-.063*spin
   lens.tree={dx,dy,turn,zoom,peep,spin,root:P,contact:tip(N,0)}
   lens.back=.773
   const H=tip(N,0)
   for(let j=0;j<2;j++){
    const q0=palm(N,j)
    const arc=z=>{
     const t0=t-2.11*(1-z)
     return midway(move(route(t0),0,89+28*cos(z*12+j*3.14),18*cos(z*15+j*3)),q0,sm(.78,1,z))
    }
    q.neon(arc,2.327,.771,968)
   }
   q.burst(H,N,274,x,1479,1.729,{twirl:-1.31,flat:.651,power:.624,drift:[177,86,0]})
   q.pulse(H,287,N,x,.491,.31,.617,1.731,3)
   light(H,N,.53)
  }
  q.ambient(P,fast?N:C,2.61+launch,3121,1.4)
  return true
 }
 if(v==='supernova'){
  const awaken=sm(0,h,t),burst=sm(h-.06,h+.69,t),w=sm(h-.12,D-.06,t)
  sky('dark',{to:'sunlit',factor:.91*sm(h+.17,D,t),level:.67+.29*w,orbit:.44*w,water:0,sun:[.43,.24,-1],sol:.44*w})
  const P=V(0,166,0),center=V(0,159,-277)
  stage.gate(T,center.toArray(),1.41,{black:1-burst,lit:.11+.43*burst,open:1.16*w,tilt:.03+1.17*w,spin:122+73*burst+147*w})
  cam(midway(P,center,.31*w),one([0,215],[h-.18,144],[h+.08,243],[2.29,1157],[3.17,1381],[D,1019]),-9*w,-2*w,18*w,35+11*w)
  lens.back=.72;lens.aperture=.91;lens.bloom=.17+.03*hit;lens.exposure=.94-.093*hit
  const r=12+528*sm(h-.09,2.81,t)
  const halo=starline(P,9+39*awaken+141*burst)
  for(let j=0;j<4;j++){
   const k=sm(.09+j*.18,h,t)
   q.thread(part(halo,j*.25,(j+k)*.25),j,.87+3*burst,.76*(1-w),408)
   const a=j*PI/2+t*.63
   const pt=move(P,23*cos(a)*(1-awaken),23*sin(a)*(1-awaken),1)
   fx.magic(j,pt,T,6+16*awaken,202,.49*(1-burst))
   q.burst(P,j,918+143*j,x-.064*j,1344,2.68,{twirl:(j%2?1:-1)*1.23,flat:.72,offset:3312*j,power:.25+.14*w})
   q.pulse(P,1130-78*j,j,x-.11*j,.57,a-j*.22,.51+.13*j,2.32)
  }
  for(let j=0;j<38;j++){
   const g=j/38*tau+t*.23,seed=fx.table[j+133],s=seed[2],delay=seed[3]*.18
   const k=sm(h-.05+delay,3.18+delay,t)
   const fn=u=>{
    const a=g+(.46+1.17*s)*u+.46*k
    const L=(74+1111*k)*u
    return move(P,L*cos(a),L*sin(a),(.89-1.68*seed[1])*L+.19*L*sin(6*u+g))
   }
   const a=burst*sm(1.2,.31,w)
   if(a>.01){
    L.strip(part(fn,.56*k,1),u=>(1-u)*(.53+3.71*k),hues[j%4][1],a*.68,81,.16)
    L.strip(part(fn,.56*k,1),u=>(1-u)*(4+49*k),hues[j%4][0],a*.11,81,.13)
    if(j%2===0)fx.gleam(fn(.68),97,hues[j%4][1],a*.78)
   }
  }
  if(x>0){
   branches(f,move(P,0,0,-137),sm(h,2.71,t),w,232,4,t*.31)
   for(let j=0;j<239;j++){
    const [o,b,c,d,e]=fx.table[462+j],a=o*tau+.47*t,q=sm(.02+.41*d,2.21+.52*c,x)
    const R=(218+779*c)*q
    const pos=move(P,R*cos(a),R*sin(a),(e-.58)*R*.94-94)
    el.rock(pos,(6+24*b)*q,(21+169*b)*q,[e*56-31,32*j+t*93,a/deg-90],.34+.31*d,j%3===0?.87:.09)
   }
   const spiral=z=>move(center,(614*w+41)*cos(z*tau*1.52)*z,(611*w+52)*sin(z*tau*1.52)*z,288*z)
   q.flock(spiral,66,T*.21,(.79+.73*w)*burst,231,1.41)
   q.disk(move(P,0,0,-41),1.64*r,.16+t*.46,.36,.49*burst,4360,1.53,.1*t,A)
  }
  fx.gleam(P,13+21*awaken+122*hit,0xfff4d6,.92)
  q.ambient(P,A,1+6*w,2771,2.51,.69)
  return true
 }
 if(v==='parallel'||v==='wings')return slipstream(f)
 if(v==='salute'){
  const d=E(h-.51,D+.17)
  sky('sunlit',{level:.78,orbit:.12,water:0,sol:.71,sun:[-.53,.38,-1]})
  const p=V(-62-81*d,3*sin(t*1.91)+29*d,-21*d),s=V(62+87*d,6+4*cos(2.11*t)+35*d,41*d)
  stage.hall(-151,7,1.24);stage.window(-314,256,-649,.74,-13+T*1.71)
  play(F,[[0,'rush',{look:[-3,21,-7]}],[.82,'see',{look:[-4,29,6],mouth:.14}],[1.54,'page',{r:'heart',l:'offer',look:[1,23,9],smile:.71}],[2.16,'know',{look:[4,26,5],smile:.92}],[h,'part',{look:[-2,7,3]}],[3.38,'spread'],[D,'chase']],p,[17-17*E(0,.74)+24*d,17+9*E(.12,1.36)-119*d,6*d],{pivot:true,gaze:.58-1.03*d,blinks:[1.83,3.11],force:.28+.49*d,sway:[-8+22*d,6+9*d,-11-13*d]})
  play(A,[[0,'chase',{look:[-4,-22,0]}],[.74,'know',{look:[6,-16,6]}],[1.47,'old',{look:[-3,-28,-8]}],[2.19,'vow',{look:[4,-17,4],smile:.82}],[h,'rise',{look:[-4,-14,-4]}],[3.34,'open'],[D,'rush']],s,[21-21*E(0,.77)+29*d,-17-12*E(.07,1.24)+118*d,-8*d],{pivot:true,gaze:-.55+1.12*d,blinks:[.54,2.21],force:.29+.51*d})
  const PF=palm(F),PA=palm(A,0)
  const fn=spline(PF,V(-23,121,51),V(0,151,47),V(29,137,51),PA)
  cam(move(midway(eyes(F),eyes(A),.51),0,-17-29*d,11),one([0,157],[1.08,121],[2.18,105],[h,152],[D,313]),M(-11,13),M(4,-4),M(-3,3),31)
  lens.span=164;lens.back=.44
  for(let j=0;j<2;j++){
   const k=j?.91-.73*u:.08+.71*u,R=fn(k)
   q.thread(part(fn,j?1:0,k),j?A:F,.88,.78*(1-d),454)
   el.bird(move(R,0,10*(j?-1:1),j?8:-8),T+j,(.44+.14*E(.91,1.52))*(1-.87*d),[-11,j?-73:87,-14*sin(t*2)],.13,!!j)
   q.burst(V(0,147,46),j?A:F,122,x,634,1.47,{flat:.63,twirl:(j?1:-1)*.69,drift:[j?43:-43,21,0],power:.63})
  }
  q.ambient(V(0,111,16),F,1.16,1623,-1.18)
  light(PF,F,.37)
  return true
 }
 if(v==='race'||v==='horizon')return crossing(f)
 if(v==='coda'){
  const returnLight=E(.09,3.91),back=E(3.31,8.12)
  sky('memory',{to:'sunlit',factor:.74*returnLight,sun:[.32,.17,-1],sol:.64,level:.47+.23*returnLight,sea:-51,reflect:.92,orbit:0})
  stage.hall(-41,-6,.83)
  stage.window(-459,367,-562,.79,24+T*.63)
  const b=props.volume.root;b.visible=true;put(b,[0,112+sin(t*1.13),-3])
  rot(b,3*sin(t*.86),-9+18*u,-3*sin(t*.83));props.volume.frame(16+8*back+3*sin(t))
  const p=pin(b,0,3.47,0),q0=move(p,0,8,0)
  const birdPath=spline(move(p,26,29,-24),move(p,-13,16,-9),move(p,-5,8,3),move(p,9,11,16),move(p,21,22,-9),move(p,27,41,-92),move(p,91,137,-154))
  const z=one([0,.02],[h,.32],[3.11,.46],[4.37,.61],[6.08,.81],[D,.97])
  const B=birdPath(z),body=el.bird(B,T,.67,[-19+11*sin(t*2.17),-72+152*E(.51,2.77)+76*E(3.01,5.81),-12*cos(3*t)],.26*hit)
  cam(move(q0,3*sin(t*.73),-4+11*back,0),one([0,44],[h,38],[3.61,64],[6.77,84],[D,87]),M(21,-17),M(37,7),M(6,-2),30)
  lens.aperture=4.51;lens.exposure=.9;lens.bloom=.21
  const crease=path(pin(b,-7,4.1,-4),pin(b,8,4,4),0,.58,0)
  q.writing(crease,sm(.8,h+.67,t),.14,.78,192)
  for(let j=0;j<4;j++){
   const a=PI*j*.5+T*.66,fn=z0=>{
    const f=mix(max(0,z-.29),z,z0)
    return move(birdPath(f),1.4*cos(a+7*f),1.4*sin(a+7*f),.81*sin(a))
   }
   q.thread(fn,j,.24,.74,174,{speed:.41})
   fx.gleam(move(B,(j-1.5)*3.1,3.51,0),3.42,hues[j][1],.91)
  }
  q.burst(p,F,16,x,157,1.67,{flat:.51,power:.41})
  q.ambient(p,F,.32,1131,.21,.81)
  light(p,F,.21)
  return true
 }
 return false
}