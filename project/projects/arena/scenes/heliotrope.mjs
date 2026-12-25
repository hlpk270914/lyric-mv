import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

import {asterism} from './margin.mjs'
import {refold} from './antiphon.mjs'
import {radiate} from './gemini.mjs'
import {galaxies,orbitLines} from './orchestra.mjs'
import {cursive} from './parable.mjs'
const azure=['#64cafa','#effaff','#dbfaff','#9eefff','#eddaff']
const fire=['#ff5cac','#ebdcff','#8df7ff','#fa82ec','#326dff']
const inks=[azure,fire,amber,jade]
function tumbler(g,{t,T,u,a}){
 const bright=bell(t-.246,.211)
 const safe=(x,y)=>sm(.814,1.297,Math.hypot((x-969)/249,(y-446)/242))
 const reflection=[[1680,367],[1532,475],[1467,556],[1334,562]]
 const lightning=[[1639,142],[1493,262],[1369,354],[1309,378],[1239,453],[1323,586],[1454,674],[1714,475]]
 const stream=[[936,-74],[721,57],[683,137],[650,189],[695,291],[734,352],[831,438]]
 const arch=[[885,672],[783,707],[693,777],[594,787],[508,852],[349,883],[239,971]]
 const filigree=[[632,449],[515,421],[438,433],[326,436],[214,517],[110,586],[26,620],[18,681],[158,703],[324,775],[464,849],[773,972]]
 for(let [i,p]of [reflection,lightning,stream,arch,filigree].entries()){
  const k=(t+.314-.127*i)*(i===4?1.28:i===3?1.32:1.49)
  const blue=!(i%2)
  const col=blue?azure:fire
  if(k<0||k>1.73)continue
  stroke(g,p,k,.514,i===4?3.407:1.776,.861,col,1097+i,381)
  if(i!==2){
   needle(g,p,k-.156,.497,col[2],2.117,.82,9.1,28,t*3.83)
   needle(g,p,k-.073,.41,col[3],.93,.92,18.41,21,t*7.93)
   offshoots(g,p,k,412,465+i,col,.91,.791,.229)
  }
 }
 for(let [x,y,s,r,c]of [[1088,367,4,.17,'#fff9df'],[849,472,4,.231,'#ffebff'],[1324,176,29,.13,'#fff1e8'],[1272,293,9,.41,'#8bfaff'],[1318,878,12,.39,'#ffbf8d'],[560,464,10,.51,'#ff90e1'],[203,522,21,.673,'#9affff'],[47,595,14,.813,'#91e5ff']]){
  const co=bell(t-r,.178)
  star(g,x,y,s*(1+.39*co),co,c,.23+.49*t)
  if(s>=9)haze(g,x,y,91,61,c,.491*co)
 }
 // Electric wake moving through the hair, with a break over her cheek
 // and the bridge of the nose. One single held expression.
 let mask=(x,y,z)=>safe(x,y)*(.16+.84*sm(714,441,y-x*.217))
 flakes(g,t,181,557,.939+.369*bright,azure,mask,1.73,-1.43)
 pollen(g,T,[1672,941],403,fire,safe,1.942,.938,428)
 let beam=[[1519,1002],[1163,932],[869,918],[592,823],[384,697],[356,541],[238,389],[83,274],[-153,189]]
 for(let j=0;j<5;j++){
  let k=(t-.247)*1.331-j*.046
  needle(g,beam,k,.295,(j%2?fire:azure)[j%5],(j===0?3.25:1.83),.893,j*13.21,11,j*1.137+t*4.89)
  if(j<2)offshoots(g,beam,k,688,123+j,fire,.92,.633,.243)
 }
}
const X=834,Y=464
const volutes=[
 [[834,464],[714,444],[569,393],[435,320],[377,253],[344,168],[350,81],[421,-57]],
 [[834,464],[759,571],[642,628],[505,658],[463,719],[501,791],[668,855],[878,904],[1103,903],[1327,875],[1604,817],[1787,631]],
 [[834,464],[944,397],[1021,321],[1134,275],[1197,220],[1263,146],[1356,78],[1491,18],[1577,-78]],
 [[834,464],[965,567],[1117,644],[1238,660],[1415,583],[1524,496],[1585,460],[1634,486],[1610,564],[1494,639],[1354,701],[1128,758],[914,820],[729,856]]
]
const eddies=[
 [[834,464],[691,443],[567,417],[426,358],[251,313],[91,326],[-117,289]],
 [[834,464],[705,518],[571,513],[424,563],[341,611],[232,603],[112,549],[36,464],[-93,387]],
 [[834,464],[964,410],[1085,419],[1166,395],[1283,332],[1423,298],[1584,231],[1752,145]],
 [[834,464],[962,529],[1048,632],[1073,705],[981,786],[803,810],[681,791],[539,893],[438,1046]]
]
// The counterstroke is the only thing left when the orchestra falls away.
// The very same four arcs carry the shock back to the four corners.
function streams(g,t){
 const b=t-4.092,gather=sm(-.04,1.708,t),crush=sm(1.692,2.693,t)
 const contraction=sm(2.742,2.362,t),spark=sm(-.158,.138,b)
 for(let j=0;j<4;j++){
  const colour=inks[j]
  const main=volutes[j],p=eddies[j]
  const magnitude=1.14-.12*(j%2)
  if(t<2.788){
   const s=sm(-.566+.143*j,1.69+.012*j,t)
   // Bring the trails with them, then coil all four around the aperture.
   let theta=[3.94,2.27,5.59,.81][j]-1.747*gather-1.831*crush
   const s0=1-s
   let z=218-68*s-144*crush
   let a=Array.from({length:114},(_,i)=>{
    const u=i/113,[x,y]=point(p,1-u),m=sm(.214,.919,u)
    const ang=theta-3.11*(1-u)
    return [mix(x,X+z*cos(ang),m),mix(y,Y+z*.921*sin(ang),m)]
   })
   const k=.039+.959*(.23*sat((t+.566-.143*j)/(2.27-.132*j))+.77*s)
   const e=sm(1.481,2.742,t)
   const l=(.36+.253*s)*(1-.968*e)
   const w=(.89+1.47*s)*magnitude
   stroke(g,a,k,l,w,contraction,colour,223+j,781)
   let [U,V]=point(a,k)
   for(let m=0;m<6;m++){
    const n=m+1,pr=k-m*.023*(1-e)
    needle(g,a,pr,l*.85,colour[n%5],1.83-.159*m,.926*contraction,(m%2?1:-1)*(3+5.1*m)*(1-e),11+n,t*6.04+j)
   }
   offshoots(g,a,k,954,343+j,colour,.943*contraction,.479*(1-.89*e),.312*(1-.62*e))
   haze(g,U,V,128,82,colour[0],.713*contraction)
   star(g,U,V,26+21*bell(t-1.707,.192),contraction,colour[1],t*.426)
   if(j===0){
    honey(g,U,V,26*(1-.93*e),2,1,t+.51,-.917*t,.751,.788*contraction,azure)
    if(s0>.14)radiate(g,a,k,41,100,.47,true)
   }
   if(j===1)needle(g,a,k-.02,.227,'#779fff',2.17,contraction,12*(1-e),64,t*9.7)
   if(j===2&&t<2.787){
    const before=point(a,k-.006)
    const angle=Math.atan2(V-before[1],U-before[0])
    refold(g,U,V,98*(1-.94*e),t,1,{heading:.25*sin(t*6.1),flap:.24*sin(14.71*t),tilt:angle,nod:.218,accent:contraction})
   }
   if(j===3)astrolabe(g,{T:t,x:U,y:V,r:73*(1-.89*e),a:.871*contraction,open:0,twist:-.76,tilt:.42,key:319,spin:-1.381,n:2,dense:.31})
  }
  if(b<-.12)continue
  const k=1.376*(1-Math.exp(-max(0,b+.095-.03*j)*1.71))
  const k2=(b-.312-.045*j)*.861
  let h=sm(2.68,1.41,b)*spark
  stroke(g,main,k,.467,2.728,h,colour,411+j,1083)
  stroke(g,p,k-.124,.416,1.51,h*.814,colour,227+j,512)
  for(let m=0;m<5;m++)needle(g,main,k-.063*m,.357,colour[m%5],1.8-.19*m,h*.842,(m+.4)*(m%2?4.17:-5.22),17-j,b*6.1)
  if(k2>-.01&&k2<1.6){
   offshoots(g,p,k2,1934,271+j,colour,h,1.064,.276)
   stroke(g,main,k2,.291,1.521,h*.826,colour,163+j,641)
  }
  if(j===0&&k<1.5)radiate(g,main,k,116,539,.827,true)
  if(j===2&&k2>-.269){
   // Shining birds are only released after the stroke has swept past.
   for(let i=0;i<34;i++){
    const z=roll(513.4+31.9*i),u=k2-.046*i+.129*z+.251
    if(u<0||u>=1.03)continue
    let [x,y]=point(i%2?p:main,u)
    let H=sm(0,.191,u)*sm(1.03,.81,u)*(.13+.87*z*z)
    y+=H*(64+81*roll(i+.579))*sin(i*4.81+b*2.51)
    refold(g,x,y,56*H,b+i,1,{heading:-.27+.26*cos(b*4.81+i),flap:.41*sin(i+b*13.41),tilt:.176,nod:.193,accent:H})
   }
  }
  if(j===3&&k2>0&&k2<1.631)orbitLines(g,t,421,1251,621,463,107,-.317,k2,1.063,.71,jade,.284)
 }
}
// Perspective expansion of the near dust compared with the distant
// painted columns. The same deterministic position is used on every pass.
function cinders(g,t){
 const b=t-4.092,emit=sm(-.066,.104,b),hush=sm(2.769,2.351,t)
 if(hush+emit<.001)return
 g.save();g.globalCompositeOperation='screen';g.lineCap='round'
 const drift=t<4.02
 const len=drift?4488:7197
 for(let i=0;i<len;i++){
  const a=i*8.275,q=roll(a+23.5),key=roll(a+1.36),w=roll(a+2.22)
  const z=roll(a+2.73),part=i%4,step=roll(a+.28)
  const age=(drift?2.773-t-.782*q:b-.573*q)*(1.121+.688*step)
  if(age<0)continue
  const spin=drift?1.13-.643*age:.239*age
  const angle=PI*.5*[2,1,3,0][part] + .835 + (key-.5)*1.931
  const l=age*.67
  const twist=(part===1||part===2?1:-1)
  const swirl=angle+spin*twist+.166*sin(1.81*age+key*12.438)
  const R=17.4+(162+533*z**2)*(l+(.463+step*.287)*l*l)
  const x=X+R*cos(swirl),y=Y+.817*R*sin(swirl)
  if(x< -64||y< -64||x>1736||y>1005)continue
  const alpha=sm(.001,.331,age)*(.761+.239*sin(19*q+t*(6.471+5.81*z)))*(.287+.722*w)*(drift?hush:emit)
  const col=inks[part][Math.floor(w*4.999)]
  const sz=.39+2.96*w**4+1.83*step**4
  if(i%181===0&&w>.377){
   haze(g,x,y,14+33*z*z,17+19*z,col,alpha*.814,swirl)
   star(g,x,y,16+13*step,alpha,col,swirl)
  }
  g.globalAlpha=sat(alpha)
  if(i%5!==1&&i%7!==0){
   const d=sz*(.64+R*.002)
   g.fillStyle=col;g.fillRect(x-d*.5,y-d*.5,d,d)
  }else{
   const d=(.391+z*.771)*(.36+R*.002)
   const len=(.23+.77*w)*R*(.018+.063*z*z)*sm(.04,.309,age)
   const a=swirl+twist*(drift?-.37:.203)*sm(-.09,1.792,age)
   g.beginPath();g.moveTo(x,y);g.lineTo(x+len*cos(a),y+.817*len*sin(a))
   g.lineWidth=d;g.strokeStyle=col;g.stroke()
  }
 }
 g.restore()
}
function aRing(g,t,r,tilt,rot,ink,alpha,seed){
 if(alpha<.01||r<.01)return
 const q=ellipse(X,Y,r,r*tilt,rot,0,tau,128)
 g.save();g.globalCompositeOperation='screen'
 g.beginPath();for(let p of q)g.lineTo(...p)
 g.strokeStyle=ink[2];g.globalAlpha=sat(alpha*.64);g.lineWidth=1.17;g.stroke()
 for(let j=0;j<352;j++){
  const k=wrap(j/352+t*.311),[x,y]=point(q,k)
  const w=.183+.721*roll(seed+j*107)
  g.globalAlpha=sat(alpha*w);g.fillStyle=ink[j%5]
  const size=j%22?1.391:5.31
  g.fillRect(x-size*.5,y-size*.5,size,size)
  if(j%88===0)star(g,x,y,16.1,alpha,ink[2],k*tau)
  if(j%2)continue
  const l=1+(j%22?2.7:8.1)*max(.002,alpha)/r
  g.beginPath();g.moveTo(x,y);g.lineTo(X+l*(x-X),Y+l*(y-Y));g.stroke()
 }
 for(let i=0;i<3;i++){
  let u=wrap(t*.341+i/3)
  let p=ellipse(X,Y,r,r*tilt,rot,(u-.193)*tau,u*tau,61)
  needle(g,p,.999,.997,ink[(i+3)%5],1.923,.81*alpha)
 }
 g.restore()
}
function crown(g,{t,T,u,a}){
 const b=t-4.092
 const gather=sm(-.151,1.708,t),rush=sm(1.61,2.74,t)
 const first=bell(t-1.708,.262),sink=bell(t-2.548,.206),reprise=bell(t-2.733,.132),clear=sm(2.823,2.648,t)
 const ignite=bell(b-.053,.158),fire=sm(-.087,.119,b),after=sm(.771,2.562,b)
 const R=318-199*gather-116.17*rush
 const dot=1-.921*clear
 if(t<2.87){
  for(let j=0;j<4;j++){
   const ink=inks[j]
   const ratio=[.51,.616,.841,.929][j]
   const r=R*(1.81-.21*j)
   aRing(g,t*(j%2?-1:1)*.67,r,ratio,j*PI*.245+.237*t+.918*rush,ink,(.237+.24*first+.44*sink)*clear,51+j)
  }
  const r=(213.17-143.6*gather)*(1-rush)+1.831
  const twist=.37*(1.-gather)
  for(let j=0;j<4;j++){
   let p=asterism(X,Y,r,j*.25,(j+1)*.25,twist,91)
   let co=inks[[0,1,3,2][j]]
   stroke(g,p,sm(-.371+j*.14,1.682,t),.951,1.736,.923*clear,co,346+j,412)
  }
 }
 streams(g,t)
 cinders(g,t)
 // A very slight sympathetic shimmer through the empty bar.
 pollen(g,T,[1672,941],737,amber,(x,y)=>sm(22,231,Math.hypot(x-X,y-Y)),.43,.128+.47*clear+.36*fire,31)
 if(b<.379){
  const sub=1+.143*sin(t*9.21)
  const sustain=sm(4.527,4.061,t)
  const r=(7*sub+17*first+26*sink+37*reprise+49*sm(-.18,.08,b))*sustain
  star(g,X,Y,r,1,'#fff5d8',.113*(1-gather),1.31)
  star(g,X,Y,.86*r,.627,'#a6eeff',.787,.861)
  haze(g,X,Y,226+67*sub,81,'#62d0fc',(.34+.48*reprise)*sustain)
  haze(g,X,Y,417,2.72,'#fff5ac',(.33+.48*sink+.27*reprise)*sustain)
 }
 if(b>-.133){
  // An apparent shock travelling out past the spectator, followed by a
  // much slower wake along the celestial equator.
  const pressure=sm(-.094,.813,b),tail=sm(.332,2.021,b)
  for(let j=0;j<4;j++){
   const theta=PI*.25+PI*j*.5
   const hue=inks[[3,1,0,2][j]]
   splash(g,X,Y,1014+.71*j,(b+.041-.063*j)*.816,.351,hue,1277,51+j,.791+.071*j,.327+.17*sin(j))
   const r=91+1041*pressure
   const p=asterism(X,Y,r,j*.25,(j+1)*.25,0,91)
   const strength=sm(-.111,.114,b)*sm(1.14,.439,b)
   needle(g,p,.999,.997,hue[2],2.381,strength*.638)
   let d=.051*j
   let v=sm(.139+d,.958+d,b)
   const fixed=asterism(X,Y,78,j*.25,(j+1)*.25,0,53)
   stroke(g,fixed,v,.833,1.972,.89*sm(1.824,1.04,b),hue,807+j,316)
   let [xp,yp]=point(fixed,.5)
   star(g,xp,yp,13.73+15*bell(b-1.369,.296),fire*.891,hue[1],.01+b*.13)
  }
  aRing(g,-t*1.17,74+1471*pressure,.87,.19+.367*pressure,azure,.74*fire*sm(1.514,.391,b),26)
  aRing(g,t*.33,62+1228*tail,.342,-.337-.187*tail,amber,.853*sm(.167,.701,b)*sm(2.342,1.28,b),39)
  for(let j=0;j<3;j++){
   const fade=sm(.719,1.624,b)*sm(2.936,2.217,b)
   const q=b-1.211-j*.163
   let r=104+1116*sm(.091,1.665,q)
   let p=asterism(X,Y,r,0,1,0,227)
   let co=[jade,amber,azure][j]
   if(q>0){
    for(let i=0;i<4;i++){
     const v=sm(.12,.84,q)
     const path=asterism(X,Y,r,.25*i,.25*i+.25,0,66)
     needle(g,path,v,.893,co[i%5],.991,fade*.636)
     offshoots(g,path,v,213,172+i+41*j,co,fade*.89,.44,.53)
    }
   }
  }
  star(g,X,Y-11,47*(.44+.56*after),.919*fire,'#f6faff',0)
  haze(g,X,Y,867,17,'#ffe3af',.667*ignite)
  haze(g,X,Y,471,231,'#fbefc7',.391*ignite)
  const follow=sm(1.51,2.68,b)
  haze(g,X,Y,189+377*follow,119+316*follow,'#9ffff8',.682*follow)
  const mask=(x,y)=>sm(68,143,Math.hypot(x-X,y-Y))
  if(b>.891)paperWind(g,b,231,117,-1.31,sm(.91,1.848,b)*.781,mask)
 }
}

export function heliotrope(g,f){
 const fn=({n04b:tumbler,bgCrown:crown})[f.name];if(!fn)return false
 fn(g,f);return true
}
