import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

const glaze=['#74e2ff','#ff78e7','#ffffef','#a092ff','#e4e4ff']
// The alphabet is made of folds and flourishes. Each stroke appears
// with a travelling tip. No words, subtitles or bitmapped lettering.
const marks=[
 [[0,-1],[.38,-.54],[.79,.46],[1.07,.15],[1.03,-.42],[.41,-.32],[.19,.08],[.28,.55],[.89,.62],[1.35,.21]],
 [[.03,-.57],[.6,-.81],[1.05,-.55],[.1,.61],[.38,.59],[.96,.134],[.83,-.26],[.42,-.11],[.67,.46],[1.11,.53],[1.36,-.21]],
 [[-.39,-.3],[.23,.14],[.77,.13],[.94,-.44],[.54,-.81],[.23,-.37],[.25,.13],[1.11,1.2],[1.34,.97],[1.16,.69],[.86,.72]],
 [[.09,.76],[.76,.11],[1.16,-.52],[1.1,-.84],[.76,-.93],[.53,-.55],[.18,.77],[1.17,.33],[1.45,.45]],
 [[-.24,.26],[.67,-.43],[.32,-.59],[.08,-.35],[.65,.53],[.99,.62],[1.06,-.01],[.87,-.46],[.12,.23],[1.48,.08]],
 [[0,-.84],[.51,-.2],[1.36,-.67],[.72,.18],[.01,.59],[.29,.14],[1.07,.27],[.89,.77],[.38,1.04],[.58,.25]]
]
export function sigil(g,x,y,r,theta,k,u,op,hue=amber){
 if(op<.012||r<.26)return
 const h=Math.floor(roll(k+.61)*marks.length)
 const p=marks[h]
 g.save();g.translate(x,y);g.rotate(theta);g.scale(r,r)
 g.transform(1,0,-.227,1,0,0)
 g.globalCompositeOperation='screen';g.lineCap='round';g.lineJoin='round'
 const end=sm(.0,.81,u)
 for(let j=0;j<2;j++){
  g.beginPath()
  for(let i=0;i<=18;i++){
   const [a,b]=point(p,end*i/18)
   g.lineTo(a,b)
  }
  g.strokeStyle=j?hue[2]:hue[0];g.lineWidth=(j?.052:.192)+.399/r;g.globalAlpha=sat(op*(j?.99:.769));g.stroke()
 }
 const seed=roll(k+.5)
 if(u>.46){
  g.fillStyle=hue[4];g.globalAlpha=sat(op*sm(.46,.92,u))
  for(let i=0;i<1+seed*2;i++){
   let a=1.31+.14*i,b=-1+.283*i
   g.beginPath();g.moveTo(a,b-.172);g.lineTo(a+.093,b);g.lineTo(a,b+.172);g.lineTo(a-.093,b);g.closePath();g.fill()
  }
 }
 g.restore()
}
// Reading direction can reverse without moving the page. The calligraphic
// penumbra grows heavy on downstrokes, then goes gold as the light arrives.
export function cursive(g,path,travel,tail,t,h=17,count=19,force=1,key=478,palette=amber,dry=.3){
 if(travel<-.13||travel>1+tail+.39||force<.006)return
 const p=Math.min(1,travel)
 const dark='#8f2d36'
 g.save()
 g.globalCompositeOperation='multiply';g.strokeStyle=dark;g.lineCap='round'
 for(let i=0;i<91;i++){
  const v=i/91,alpha=sm(v-.012,v+.033,p)*sm(v+tail+.21,v+tail-.11,travel)
  if(alpha*force<.003)continue
  let [a,b]=point(path,v),[x,y]=point(path,(i+1.1)/91)
  g.lineWidth=(.71+h*.115)*(1+.61*sin(21*v+key)+.15*cos(v*37));g.globalAlpha=sat(force*alpha*dry)
  g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke()
 }
 g.restore()
 stroke(g,path,travel,tail,1.08+h*.066,.94*force,palette,key,318)
 for(let i=0;i<count;i++){
  const q=key+i*3.651,v=(i+.16+.53*roll(q+.74))/count
  const z=(travel-v)*count,al=sm(.1,.82,z)*sm(tail+.094,tail*.527,travel-v)
  if(al*force<.01)continue
  const [x,y]=point(path,v),[a,b]=point(path,v+.002)
  const angle=Math.atan2(b-y,a-x),f=roll(q+.34),s=(1-2*(i%2))*(1.34+.352*sin(t+i))+sm(.4,tail,travel-v)*2.6
  const H=h*(.56+.51*f)
  const wobble=sin(t*2.3+i)*.14
  sigil(g,x+sin(angle)*H*s,y-cos(angle)*H*s,H,angle+wobble,q,z,force*al,palette)
 }
}

function accept(g,{x,T,t,a,u,camera}){
 const page=[728,649],M=bell(x,.196),K=bell(t-1.548,.209)
 const face=(x,y,d=0)=>sm(133,276+23*d,Math.hypot(x-1008,(y-264)*1.13))
 const air=(x,y,d=0)=>face(x,y,d)*(.4+.6*sm(31,332,abs(y-481)))
 const blue=[[-256,343],[47,461],[237,373],[414,235],[561,239],[577,332],[489,389],[336,433],[306,496],[367,544],[419,603]]
 const pink=[[-227,408],[6,383],[159,427],[292,315],[372,164],[517,125],[605,163],[593,233],[483,296],[413,391],[479,532],[419,603]]
 const moon=[[419,603],[455,623],[479,665],[576,708],[616,707],[720,705],[799,683],[820,646],[784,615],[697,623],[696,664],[725,650]]
 const fold=[[726,650],[823,650],[791,688],[712,698],[632,654],[579,614],[508,604],[396,541],[251,506]]
 const fountain=[[725,650],[722,551],[673,447],[539,388],[354,343],[205,266],[201,176],[304,128],[455,139],[540,232],[496,306],[353,354],[304,415],[354,494],[541,566],[602,752]]
 const returnPath=[[595,768],[728,762],[884,776],[966,783],[994,795],[955,865],[853,892],[704,879],[604,831]]
 const seed=sm(.03,.39,t)
 // Incoming electrical twins enter from outside the shot together.
 for(let [i,P] of [blue,pink].entries()){
  const v=(t+.153)/1.701,q=v-.053*i*sm(.99,.738,v)
  const [X,Y]=point(P,q),H=glaze[i]
  if(v<1.53){
   const d=seed*sm(1.284,.972,q)
   for(let j=0;j<5;j++){
    const s=(i?1:-1)*(j*j*1.24+1.6),k=j?1.48:.03
    needle(g,P,q-.029*j,.529+.017*j,j?H:glaze[2],j?1.161:3.623,seed*(j?.63:.97),s,16+12*k+j*1.86,T*1.1+j*.144)
   }
   offshoots(g,P,q,1033,303+i,glaze,.81,.84,.53)
   star(g,X,Y,(26+11*a)*d,d,H,t*1.31+i,.76)
   haze(g,X,Y,168,100,H,.611*d)
   haze(g,X,Y,173,4,H,.671*d)
  }
 }
 haze(g,418,590,178,54,'#ffcfff',K*.421,.328)
 splash(g,418,603,167,(t-1.56)*1.091,.94*sm(1.51,1.58,t)*sm(2.561,1.798,t),glaze,456,767,.51,.537)
 const annulus=sm(1.006,1.763,t)*sm(3.22,2.359,t)
 if(annulus>.006){
  honey(g,420,591,27,2,1,t-1.163,.721,.548,annulus*.77,glaze,t*.13)
 }
 // The light vanishes into the sunflower chain and comes back out as ink.
 const q=(t-1.54)/1.868
 for(let j=0;j<3;j++){
  stroke(g,moon,q-j*.072,.617,2.64-j*.68,1-.19*j,j===0?glaze:amber,233+j,311)
 }
 for(let [j,[X,Y]] of [[418,599],[442,624],[477,668],[572,702],[635,652],[724,701],[804,676],[824,647],[703,576],[756,712]].entries()){
  const a=sm(1.381+j*.143,1.672+j*.149,t)
  const v=bell(t-1.614-.149*j,.168)+M
  star(g,X,Y,a*(3.46+v*21.27),a*.89,amber[j%5],-.73+t*.153,1.19)
 }
 const burn=sm(2.83,3.53,t)*sm(5.49,4.94,t)
 haze(g,729,646,223,142,'#ffb347',.299*burn+.357*M)
 irisStar(g,...page,14+M*42,.339-.378*M,amber[2],burn,1.19)
 astrolabe(g,{x:728,y:650,r:112+32*M,a:burn*.87,T:t,twist:.07+sin(t*2)*.157,tilt:.47,n:2,spin:1.42,key:1,hue:amber})
 splash(g,729,637,338,sm(.001,.946,x),.916*sm(-.02,.04,x)*sm(1.213,.231,x),amber,628,675,.61,-.383)
 stroke(g,fold,(x+.047)*1.64,.641,1.672,.876,amber,90,271)
 // The arch of new writing rains back into the gutter.
 cursive(g,fountain,(x+.178)*.572,.583,t,13,27,.97,402)
 for(let i=0;i<3;i++){
  const p=(x+.178)*.572-i*.083
  needle(g,fountain,p,.56,amber[i+1],1.64-i*.29,.731,-4+11*i,12.46,t+i*.5)
  offshoots(g,fountain,p,529,736+i,amber,.81,.759,.577)
 }
 stroke(g,returnPath,(x-1.14)*1.099,.421,1.8,.9,amber,849,319)
 // In her gaze, the gold pin and the knot of the chain.
 for(const [X,Y,delay] of [[1030,252,.127],[949,297,.06],[1176,306,.233],[1068,496,.296],[1154,95,.359],[1334,540,.664]]){
  const eyes=Y<301&&Y>160,amount=bell(x-delay,.171)+.46*bell(t-1.578-delay,.233)
  star(g,X,Y,amount*(eyes?5.1:12.2),amount*.86,'#fff7da',-.67)
  haze(g,X,Y,eyes?16:64,eyes?13:41,'#ffa826',amount*.422)
 }
 g.save();g.translate(-camera.x*.5,-camera.y*.64)
 paperWind(g,t,255,212,.61+.092*burn,.429+.431*burn,air)
 pollen(g,T,[1672,941],834,amber,air,1,.76)
 g.restore()
}

export function parable(g,f){
 const fn=({f01:accept})[f.name];if(!fn)return false
 fn(g,f);return true
}
