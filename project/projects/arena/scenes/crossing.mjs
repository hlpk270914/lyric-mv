import {T,U,PI,tau,sin,cos,abs,sqrt,mix,sm,sat,fract,bell,max,min,through,vec} from './atelier.mjs'
import {move,midway,path,part} from './currents.mjs'
import {hues} from './fireflies.mjs'
const C=0,N=1,F=2,A=3
// Start with the two old friends still turned to each other. Carbon,
// Fable, Astra, Neon: the order across the screen never ranks the four.
// We stop chasing their heels on the high note and let them get away.
export function crossing(f){
 const {T:song,sky,cam,lens,actors,fx,el,q,palm,tip,eyes,play,light,clean}=f
 const s=song-217.75,time=s-2.725
 const read=(...keys)=>through(s,keys)[0]
 const order=[C,F,A,N],arrival=[.51,.871,.803,.31],push=[.051,.013,.044,0]
 const bend=sm(.531,2.546,s)
 const rise=sm(-.61,.291,time),jump=sm(-.189,.847,time)
 const surge=bell(time,.213),depart=sm(3.171,5.761,s)
 const farther=sm(3.857,5.947,s),beyond=sm(4.611,6.217,s)
 sky('dawn',{to:'sunlit',factor:.536+.19*jump,water:0,orbit:.131,sol:.7,sun:[-.31,.171,-1]})
 // Distance in centimetres. No reset at the musical hinge, 4.083 s.
 const flight=t=>{
  const k=max(0,t-1.936)
  return k*k*(123+733/(1.251+k))+188*sm(.397,2.67,t)
 }
 const cameraD=flight(s)
 const route=(i,t)=>{
  let j=order.indexOf(i),edge=j===0||j===3,side=j<2?-1:1
  let turn=sm(arrival[i],2.213+.071*j,t)
  let m=sm(1.783,3.074,t),k=sm(2.569,4.319,t),k2=sm(3.941,6.171,t)
  const crest=sin(PI*turn),y0=[33,-21,7,48][j],n=j-1.5
  const x=n*(166-12*turn+35*m+48*sin(k*PI)-7*k2)
  const flank=19*side*sin(2.397*t+.811*j)*(.569+.416*crest)
  const y=y0+15*cos(2.527*t+1.539*j)+crest*(edge?38:12)*side-27*bell(t-2.24-.091*i,.316)
  const vault=63*m+76*k+44*k2+(edge?1:-1)*(22*k+31*k2)+37*sin(t*2.447+i)*(m+.427*k2)
  const z=(edge?-61:27)+31*sin(t*2.12+i)*turn+51*side*k+21*sin(1.81*t+1.735*j)*k2
  return vec(x+flank,y+vault,z-flight(t-push[i]))
 }
 const target=vec(16*sin(s*1.871)*(1-depart),read([0,105],[1.193,93],[2.281,102],[2.836,179],[3.787,194],[4.638,237],[6.117,273]),-cameraD)
 const size=read([0,448],[.913,427],[1.882,473],[2.48,524],[2.827,614],[3.268,648],[3.91,737],[4.62,1187],[5.483,1853],[6.179,2531])
 const yaw=read([0,-14],[.91,1],[1.648,13],[2.753,-7],[3.951,-3],[5.1,1],[6.117,0])
 const roll=read([0,3],[1.46,-3],[2.42,5],[3.31,-4],[4.552,1.81],[5.76,0],[6.22,.3])
 const pitch=read([0,-4],[.44,-2],[1.52,-11],[2.67,-5],[3.253,1],[4.292,-5],[5.71,-7])
 const focal=34+9*jump-5*depart
 const center=move(target,0,read([0,0],[1.29,-3],[2.43,3],[3.712,0],[4.591,63],[5.847,467],[6.117,548]),0)
 cam(center,size,yaw,pitch,roll,focal)
 lens.back=.787;lens.span=447;lens.bloom=.181+.033*surge
 const flags=lens.flags={s,flight,roll,route,center,farther,beyond,depart,cameraD,jump,surge,time,order,flow:[],size,events:[]}
 const seq=[
  [[0,'offer',{r:'drape',lift:.847,look:[9,18,-2]}],[.657,'gaze'],[1.13,'weigh',{l:'cupped',r:'guide',look:[4,13,8]}],[1.727,'draw',{l:'cross',r:'arc'}],[2.171,'part',{l:'sign',r:'sweep'}],[2.441,'lean',{l:'sweep',r:'curl'}],[2.812,'snap'],[3.23,'rush'],[4.19,'spread'],[5.06,'lean',{l:'reach'}],[5.911,'chase'],[6.34,'rush',{r:'sweep'}]],
  [[0,'spark',{look:[9,-27,-8]}],[.57,'hinge',{l:'flare',r:'rear'}],[1.081,'lean'],[1.52,'vault'],[1.881,'wheel',{r:'sweep'}],[2.213,'dodge',{r:'brace'}],[2.518,'draw',{stride:'tuck',l:'arc',r:'fist'}],[2.821,'zoom'],[3.26,'spark'],[3.819,'chase'],[4.529,'wheel'],[5.061,'zoom'],[5.635,'dodge'],[6.22,'rush']],
  [[0,'know',{look:[1,27,6],r:'heart',l:'offer'}],[.869,'vow',{look:[6,23,-5],l:'sign'}],[1.432,'part',{r:'arc',l:'flare'}],[1.979,'open',{l:'guide',r:'wait'}],[2.47,'draw',{r:'heart',l:'sweep'}],[2.853,'rush'],[3.58,'chase'],[4.271,'part',{r:'arc',l:'drive'}],[5.49,'lean'],[6.34,'chase']],
  [[0,'old',{r:'guide',l:'temple',look:[8,-27,-3]}],[.734,'know',{r:'heart',l:'offer'}],[1.29,'part',{l:'arc',r:'greet'}],[1.87,'orbit',{l:'star',r:'out'}],[2.413,'pull',{r:'cross',left:[10.4,-14.5,18.58,.76,-1,-.79,-.11,.85,.58,-.07,.43,-.98,.52,.31,0]}],[2.777,'echo'],[3.224,'rush'],[3.96,'open'],[4.573,'chase'],[5.603,'rush'],[6.34,'open']]
 ]
 for(let j=0;j<4;j++){
  const i=order[j],side=j<2?-1:1,edge=j===0||j===3
  const p=route(i,s),turn=sm(arrival[i],2.213+.071*j,s)
  const bank=sin(PI*turn)
  const face=mix(edge?21:39,180,turn)
  let back=read([0,5],[.517,-3],[1.289,7],[1.918,-4],[2.473,8],[2.862,31],[3.53,27],[4.526,29],[5.722,41],[6.117,37])
  let spine=6.63*sin(s*3.156+j)+side*bank*11.27
  let yaw=-side*face+6.217*cos(s*3.172+j)-17.8*side*jump*sin(s*3.31+i)*sm(5.8,3.91,s)
  if(i===N)spine+=360*sm(1.117,2.164,s)
  play(i,seq[i],p,[back+(i===N?11:5.4)*cos(s*3.87+i),yaw,spine],{pivot:true,clock:s,force:.387+.491*rise+.181*bank,gaze:-side*(.523-.373*turn),blinks:[.487+.151*j,2.113+.061*j],sway:[side*(5-11*bank),7+8*rise,-9-11*bank-22*rise]})
 }
 const L=fx.lines
 for(let j=0;j<4;j++){
  const i=order[j],side=j<2?-1:1,edge=j===0||j===3
  const p=route(i,s),H=palm(i,j%2),Q=tip(i,j%2),O=move(p,0,91,2)
  const height=sm(2.007,3.747,s)
  const delay=.306+.413*farther
  const tail=u=>{
   const w=1-u,history=route(i,s-delay*w)
   // A lance of each colour leaves actual unprojected hand position.
   const angle=j*1.611+1.731*s+w*4.38
   const span=184*w*(.547+farther*4.26)
   const q=move(history,span*(side*.719+.275*cos(angle)),
     82+w*(edge?-1:1)*(-61+58*height)+sin(angle)*.44*span-162*w*farther,
     68*w*(1.31-.56*height)+3*cos(w*8.374))
   return midway(q,H,sm(.527,1,u))
  }
  const glint=bell(s-1.218-j*.184,.372)
  flags.flow.push({tail,i,j,side,H,Q,O,glint})
  const w=(.723+.242*glint+.878*rise+4.517*farther)
  const opacity=.187+.39*bend+.143*glint+.193*jump
  if(i===N)q.neon(tail,w*1.14,.794*opacity,1223)
  if(i===F){
   q.writing(tail,1,w*.744,.873*opacity,743)
   q.flock(part(tail,0,.887),23,s*.382,(.423+.213*rise+1.17*farther)*(.47+.58*bend),63+67*farther)
  }
  if(i===C){
   q.thread(tail,C,w*1.349,.892*opacity,1124,{speed:.691,sign:1,ripple:1.32})
   q.genome(tail(.447),17+11*rise+58*farther,1,.79*opacity,.78,s*.83,1)
  }
  if(i===A){
   q.thread(tail,A,w*1.171,.889*opacity,943,{speed:.864,sign:1,ripple:.427})
   q.disk(tail(.417),72+32*rise+157*farther,.526-.837*bend,.214,.671*opacity,1547,.919,.71)
  }
  const p0=move(route(i,2.725),0,76,0)
  q.burst(p0,i,226,time-.022*j,736,1.341,{flat:.491,drift:[29*side,-58,274],power:.592,offset:481*j})
  fx.magic(i,Q,song,12+9*glint+23*rise+89*farther,227,(.41+.21*jump))
  fx.gleam(H,17+11*surge+39*farther,hues[i][2],.639+.27*glint)
  if(farther>.002){
   const h=move(p,0,89,53)
   fx.gleam(h,83+157*beyond,hues[i][1],.89*farther)
  }
 }
 const thresh=[451,869,1557,2641,4287,6761]
 for(let [j,d] of thresh.entries()){
  // No two gates have the same axis. The light follows the real
  // distance of the quartet through the open circle.
  const arrival=sm(-813-j*91,-33,cameraD-d),peak=bell((cameraD-d)/(237+24*j))
  const first=sm(-.336,.92,s-.112*j)
  const R=397+21*j+36*sin(j*7.371)
  const base=vec(0,161+126*sm(433,1567,d),-d)
  const rotary=(j%2?-1:1)*(.064*s+.139*j+.42*arrival)
  const size=(.817+.187*arrival)*R
  const z=sm(-2419,-781,cameraD-d)
  const sig=first*(.129+.171*z+.426*peak)
  const tilt=.19*cos(j+s*.163)
  const sweep=u=>{
   const a=tau*u+rotary,rad=size*(1+.076*cos(4*a+.061*s)+.002*cos(19*a))
   return move(base,rad*1.117*cos(a),rad*sin(a)*(.938-.143*cos(j*1.114)),size*(.137*cos(a)+tilt*sin(a)))
  }
  flags.events.push({sweep,arrival,peak,j,d,base,R})
  if(sig<.02)continue
  const axis=part(sweep,.361*peak,.361*peak+.373+.579*first)
  L.strip(axis,1.01+.162*j,0xffcc7e,sig,216,.021)
  L.strip(axis,14+2*peak,0xffc58d,.154*sig,158,.041)
  for(let i=0;i<4;i++){
   const k=i*.25+.023*tau*s*(j%2?1:-1)
   const curve=part(sweep,k,k+.254)
   const inner=u=>midway(base,curve(u),.972+.013*sin(PI*u))
   L.ribbon(inner,(.83+.133*j)*(1+.75*peak),hues[i][2],sig,57,.079)
   fx.gleam(curve(.646),17+7*peak+2.1*j,hues[i][3],sig)
  }
  const thin=37+j*5
  for(let n=0;n<128;n++){
   let p=sweep(n/128)
   const od=n%8?1.009:1.046
   const v=midway(base,p,od),u=n%32===0
   fx.puff(v,u?thin:n%4?3.51:7.27,n%2===0?0xffe4a9:hues[(n+j)%4][1],sig*(.41+.52*arrival),u?0:6,s*.217)
   if(n%4===0)L.strip(path(p,v),u?2:1.27,0xffc279,sig,2)
  }
  if(peak>.001){
   for(let n=0;n<418;n++){
    const [a,b,c,d,e]=fx.table[447+j*826+n]
    const f=fract(b+s*(.411+.17*d))
    const pos=move(midway(base,sweep(a),1+.23*f*f),0,0,64*f)
    fx.puff(pos,1.72+6.31*d*d,hues[n%4][3],peak*sin(PI*f)*(.287+.627*c),n%6===0?4:6,a*tau)
   }
  }
 }
 q.burst(vec(-59,123,-606),F,287,time,921,1.369,{power:.612,twirl:.817,flat:.733,drift:[-146,124,-541]})
 q.burst(vec(67,179,-649),A,274,time-.083,878,1.527,{power:.516,twirl:-.725,flat:.532,drift:[156,77,-573]})
 const skyDust=move(center,0,-22,-71)
 q.ambient(skyDust,F,1.071+1.016*jump+5*farther,2136,-1.186,.716)
 q.ambient(move(skyDust,24,171,-156),C,1.671+2.47*jump+3.607*farther,1761,.818,.641)
 light(center,F,.259)
 return true
}