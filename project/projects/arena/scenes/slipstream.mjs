import {T,U,PI,tau,sin,cos,abs,sqrt,mix,sm,sat,fract,bell,max,min,through,vec} from './atelier.mjs'
import {move,midway,path,part} from './currents.mjs'
import {hues} from './fireflies.mjs'
const C=0,N=1,F=2,A=3
// Two parallel braids. The camera follows the turquoise pair over the
// threshold, then banks under their trails to find the other two racers.
// All four actors use the same clock on both sides of the score line.
export function slipstream(f){
 const {T:song,v,sky,cam,lens,actors,fx,el,q,tip,eyes,palm,foot,play,light,clean}=f
 const s=song-206.842
 const read=(...keys)=>through(s,keys)[0]
 const k=sm(.407,2.717,s),tipOver=sm(2.278,4.59,s),rise=sm(3.697,6.716,s)
 const hit1=bell(s-2.725,.291),hit2=bell(s-5.791,.297)
 const dash=sm(2.173,2.991,s),launch=sm(5.34,6.23,s)
 sky('sea',{to:'sunlit',factor:.69+.178*rise,orbit:.417,sol:.463,water:0})
 // Relative velocities reverse twice. The overtakes use real height
 // and depth, even when both lanes happen to line up on the screen.
 const track=t=>-1687+438*t+77*sm(1.944,3.048,t)+67*sm(5.32,6.321,t)
 const way=(i,t)=>{
  const M=(...keys)=>through(t,keys)
  const X=track(t),G=sm(-.38,3.26,t),H=sm(3.18,6.821,t)
  if(i===N||i===A){
   const [x,y,z]=M([-.51,-172,32,-38],[.47,-141,49,-16],[1.032,-100,82,41],[1.619,3,122,57],[2.172,113,34,19],[2.712,147,-51,-24],[3.871,119,-37,-76],[4.948,137,62,-36])
   let u=i===N?1:-1
   return vec(X+u*x,279+u*y+54*sin(4.671*G)+98*sm(3.276,4.814,t),u*z-27)
  }
  const [x,y,z]=M([1.22,-181,9,48],[2.87,-163,-53,71],[3.783,-121,-69,46],[4.32,-98,-74,34],[4.927,11,-121,-4],[5.43,93,-84,-29],[5.893,152,-57,-28],[6.657,138,11,-3],[7.7,129,46,36])
  let u=i===F?1:-1
  return vec(X+u*x,-174+u*y+48*sin(4.136*H)+168*sm(5.141,6.866,t),u*z+39)
 }
 const upper=midway(way(N,s),way(A,s),.5),lower=midway(way(C,s),way(F,s),.5)
 const center=midway(upper,lower,tipOver)
 const roll=read([0,-8],[.81,3],[1.71,9],[2.47,-4],[3.603,-9],[4.28,-9],[5.18,11],[5.81,6],[6.816,-4])
 const yaw=read([0,21],[1.711,-17],[3.494,-16],[4.345,-2],[5.19,17],[6.816,8])
 const pitch=read([0,4],[1.662,-9],[3.41,17],[4.92,3],[6.816,-12])
 const size=read([0,479],[.947,472],[1.681,597],[2.47,398],[3.388,913],[3.623,918],[4.246,538],[4.931,543],[5.82,399],[6.816,421])
 const aim=move(center,21+27*sin(2.43*s),91+8*sin(s*3.91)-49*bell(s-3.571,.597)-27*bell(s-4.206,.327),2)
 cam(aim,size,yaw,pitch,roll,34+4*tipOver)
 lens.span=263;lens.back=.704;lens.exposure=.99
 const lane=lens.lane={s,way,roll,upper,lower,k,tipOver,rise,dash,launch,hit1,hit2}
 if(s<5.332){
  const rollN=sm(1.13,2.192,s),spin=sin(PI*rollN)
  const b=way(N,s),a=way(A,s)
  play(N,[[0,'zoom'],[.521,'dodge',{look:[-13,21,-9]}],[.91,'draw',{stride:'tuck',r:'curl',l:'arc'}],[1.252,'vault',{look:[-21,15,7]}],[1.67,'wheel',{l:'out'}],[2.116,'check',{stride:'tuck'}],[2.578,'lean',{r:'drive',l:'rear'}],[2.786,'rush',{r:'reach',l:'fly'}],[3.373,'spark',{l:'sweep'}],[4.177,'chase'],[5.64,'zoom']],b,
   [read([0,24],[.83,30],[1.39,-19],[1.82,4],[2.33,41],[3.04,27],[4.45,9],[5.3,32]),66+12*sin(3.51*s)-19*spin,8*cos(4.631*s)-360*rollN],{pivot:true,clock:s,gaze:.371+.34*cos(s*3.1),force:.88,blinks:[.79,2.04],sway:[-17+14*spin,12+9*hit1,-21-8*dash]})
  play(A,[[0,'rush',{r:'drive'}],[.692,'orbit',{r:'greet',l:'rise'}],[1.098,'know',{look:[-13,-21,7]}],[1.539,'pull',{r:'catch',l:'flare',look:[-21,12,9]}],[1.96,'rise',{r:'arc',l:'guide'}],[2.731,'open',{look:[8,9,-6]}],[3.17,'lean',{l:'arc',r:'gather'}],[3.816,'rush'],[5.31,'part']],a,
   [19-28*bell(s-1.324,.517)+12*bell(s-3.152,.476),56-66*bell(s-1.188,.639)+61*bell(s-2.249,.517),-13*cos(s*3.617)],{pivot:true,clock:s,gaze:-.18+.419*k,force:.84,blinks:[1.168,2.833],sway:[-13,16,-23]})
 }
 if(s>1.416){
  const b=way(C,s),a=way(F,s)
  play(C,[[1.31,'zoom'],[2.353,'lean'],[3.49,'rush',{r:'drive',l:'fly'}],[4.17,'gaze',{look:[3,-24,6]}],[4.62,'weigh',{l:'cupped',r:'flare'}],[5.041,'raise',{r:'sign',l:'sweep'}],[5.494,'draw',{stride:'brake',r:'brace',l:'cupped'}],[5.791,'snap',{r:'sweep',l:'push'}],[6.213,'open'],[6.911,'chase']],b,
   [read([1,27],[3.56,17],[4.13,-1],[4.913,-14],[5.406,8],[5.791,27],[6.244,4],[6.933,19]),63-57*bell(s-4.473,.557)+22*bell(s-5.121,.526)-14*hit2,7*cos(s*3.6)-14*hit2],{pivot:true,clock:s,blinks:[4.328,5.132],force:.61+.37*launch,gaze:.614-.91*bell(s-4.214,.62),sway:[-9,7+9*hit2,-21-6*launch]})
  play(F,[[1.078,'see'],[2.469,'rush'],[3.627,'lean',{r:'sweep',l:'drive'}],[4.162,'draw',{r:'heart',l:'cupped'}],[4.57,'part',{r:'flare',l:'guide'}],[4.921,'spread',{r:'arc',l:'flare',look:[-17,26,11]}],[5.293,'chase'],[5.84,'rush',{r:'trace'}],[6.31,'wing',{r:'heart',l:'rise'}],[6.913,'part',{r:'arc',l:'drive'}]],a,
   [23+13*bell(s-3.826,.437)-17*bell(s-4.819,.421)-13*bell(s-6.519,.39),52+22*sin(2.04*s)+52*bell(s-5.59,.589),9.31*sin(3.467*s)-12*bell(s-5.01,.571)],{pivot:true,clock:s,blinks:[4.121,6.179],force:.737+.19*rise,gaze:.392-.44*rise,sway:[-21+9*launch,12,-19-8*launch]})
 }
 const level=sm(1.607,2.977,s)*sm(5.312,3.881,s)
 const flows=lane.flows={}
 for(let i=0;i<4;i++){
  if(!actors[i].root.visible)continue
  const lowerPair=i===F||i===C
  const weight=lowerPair?sm(1.771,3.122,s):sm(5.154,3.737,s)
  if(weight<.005)continue
  const t0=i===N?2.725:i===A?1.622:i===C?5.791:4.877
  const peak=bell(s-t0,.227)
  const P=way(i,s),Q=palm(i,i===N||i===F?0:1),B=tip(i,i===N||i===F?0:1)
  const lead=u=>{
   const h=s-(1-u)*(lowerPair?1.524:1.781)
   let p=move(way(i,h),-8,86+11*cos(u*8+song+i),-9+14*sin(u*17+i*.731))
   return midway(p,Q,sm(.829,1,u))
  }
  flows[i]={lead,P,Q,B,weight,peak,t0}
  const cut=part(lead,.097,.947)
  if(i===N)q.neon(lead,2.321,weight*.769,921,.16)
  if(i===F){
   q.writing(lead,1,1.339,.92*weight,821)
   q.flock(cut,33,s*.394,(.62+.23*launch)*weight,82,.87)
   q.petals(move(P,-77,79,-3),121,s-4.35,31,{})
  }
  if(i===A){
   q.thread(lead,i,2.046,weight*.841,891,{speed:.786})
   q.disk(move(P,-67,94,-87),124+44*peak,.23+.56*cos(s*4.13),.283,.84*weight,2186,1.461)
  }
  if(i===C){
   q.thread(lead,i,2.137,weight*.927,976,{speed:.74,loose:.889})
   q.genome(move(P,-97,78,-57),27,1,.81*weight,.72,.31+.277*s,2)
   q.genome(move(P,-211,57,7),21,1,.68*weight,-.37,.51*s,1)
  }
  const orig=move(way(i,t0),12,101,9)
  q.pulse(orig,284,i,s-t0,.684*weight,(lowerPair?-1:1)*.761,.463,1.631,3)
  q.burst(orig,i,291,s-t0,1113,1.733,{flat:.419,twirl:i%2?1.21:-1.41,drift:[287,28,-41],power:.771*weight,offset:791*i})
  fx.magic(i,B,song,22+14*peak,246,weight*.58)
 }
 // One geodesic goes right through both braids. Its trail establishes
 // depth while all four of the figures are visible.
 const chicane=lane.chicane=u=>{
  const a=u*PI*2.327-2.191,X=track(2.497+1.861*u)
  return vec(X+78*sin(a),mix(264,-37,u)+96*cos(a+.32),41+127*sin(a))
 }
 if(level>.0001){
  const head=sm(2.311,4.687,s)
  q.neon(part(chicane,0,head),1.471,.704*level,863)
  const fn=part(chicane,max(0,head-.643),head)
  q.thread(fn,C,1.71,.813*level,544,{speed:.884,sign:1})
  fx.gleam(fn(.99),57,hues[C][1],.751*level)
 }
 q.ambient(aim,A,2.717,2842,-1.537,.613)
 q.ambient(move(aim,123,87,-153),F,2.49,1822,-2.611,.689)
 light(aim,F,.16)
 return true
}