import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

import {through} from './atelier.mjs'
import {refold} from './antiphon.mjs'
// Bookend. The grain follows the tabletop. Optical flares respect the
// scored paper and the camera moves once in the direction of the flight.
const colours=[['#94bdff','#d7eeff','#67deff','#758fff','#c3efff'],['#ff8ccf','#ffd4fc','#dba6ff','#79e4ff','#ffbbda'],amber,jade]
const P=[1159,508],Q=[948,332]
const line=[[871,671],[879,659],[932,615],[989,576],[1067,542],[1116,525],P]
const flight=[P,[1089,502],[1008,498],[905,513],[804,548],[721,551],[626,512],[586,428],[631,353],[729,306],[843,298],[1012,261],[1143,167],[1167,111],[1103,97],[1028,143],[993,187],[949,252],[926,289],[931,311],Q]
function etch(g,k,t){
 let h=sm(-.144,.779,t)*sm(7.191,5.431,t)
 const crease=(p,k,r,col,alpha,dx=0,dy=0)=>{
  if(k<=.001||alpha<.005)return
  g.save();g.translate(dx,dy)
  g.beginPath()
  for(let j=0;j<=91;j++)g.lineTo(...point(p,k*j/91))
  g.strokeStyle=col;g.lineWidth=r;g.lineCap='round'
  g.globalAlpha=alpha;g.stroke();g.restore()
 }
 const shadow=g.createLinearGradient(891,668,1159,508)
 shadow.addColorStop(0,'#98472a00');shadow.addColorStop(.29,'#974528');shadow.addColorStop(.76,'#97552f');shadow.addColorStop(1,'#cb7c29')
 crease(line,k,5.69,shadow,h*.267,-1.3,-1.91)
 crease(line,k,1.23,shadow,h*.837)
 crease(line,k,2.213,'#fffbd8',h*.937,1.91,1.73)
 const [X,Y]=point(line,k)
 const wake=bell(t-1.587,.517)
 star(g,X,Y,16+h*7,wake,'#fff8d1',.41)
 haze(g,...P,172,59,'#ffcd6c',.384*bell(t-2.019,.351))
 const summit=[[1124,508],[1145,503],[1159,494],[1167,484],[1169,497],[1177,505],[1191,509],[1169,512],[1159,521],[1151,534],[1151,516],[1137,510],[1124,508]]
 stroke(g,summit,(t-1.131)*1.238,.631,1.11,.876,amber,642,318)
}
function returnToPaper(g,{t,x,T,u,a}){
 const Z=through(t,[[-1,0],[0,0],[1.238,0],[1.811,.036],[2.331,.112],[2.924,.258],[3.466,.354],[4.073,.439],[4.651,.561],[5.17,.691],[5.716,.807],[6.476,.951],[7.513,1.]])[0]
 const [X,Y]=point(flight,Z)
 const crease=sm(.251,1.558,t),mark=bell(x,.211)
 const emerge=sm(1.001,1.661,t)
 const fold=sm(1.053,2.312,t)
 const away=sm(3.897,6.96,t)
 const soft=sm(6.931,4.336,t)
 const tint=sm(1.433,2.189,t)
 const size=through(t,[[-1,0],[.806,0],[1.412,113],[2.237,206],[2.863,251],[3.639,291],[4.517,219],[5.173,139],[5.662,97],[6.281,39],[6.874,4],[7.311,0]])[0]
 const yaw=through(t,[[0,2.807],[1.193,2.773],[2.271,2.877],[3.036,3.751],[3.519,4.291],[3.92,5.561],[4.374,5.991],[4.797,5.511],[5.217,4.581],[5.791,4.187],[6.609,4.598],[7.161,5.611]])[0]
 const tilt=.334*sin(t*3.561+.24)*fold-.097*mark
 const bob=mix(-1.087,.047,fold)+.231*sin(t*3.416)-.319*away
 const mask=(x,y,d)=>sm(73,198,Math.hypot(x-X,y-Y))*sm(.441,1.121,Math.hypot((x-552)/166,(y-536)/93))
 const dust=(x,y,d)=>mask(x,y,d)*(.28+.721*sm(733,164,y))
 pollen(g,T,[1672,941],624,amber,dust,.291,.719*soft,257)
 pollen(g,T,[1672,941],267,['#faf9fe','#c6faff','#ffecba','#eac8ff','#fff5cc'],dust,-.237,.634*soft,558)
 // The preceding gates are still reflected in the balcony at the top.
 for(let [j,[px,py]] of [[519,156],[591,153],[651,204],[706,244],[753,267],[795,293],[1418,139],[1324,184],[1261,214],[1201,242],[1167,263],[1119,281]].entries()){
  let a=bell(t-.137-(j%6)*.109,.14)*.86+.76*bell(t-6.469+(j%6)*.147,.237)
  star(g,px,py,8+7*roll(j),a,'#fff7bd',.08*t)
 }
 for(let [i,s]of [[0,-1],[1,-1],[2,1],[3,1]]){
  const wind=colours[i],p=[Q,[943+27*s,367],[934+51*s,392],[914+146*s,413],[947+211*s,459],P]
  p[3][1]+=(i%2?1:-1)*59;p[4][1]+=(i%2?1:-1)*47
  const travel=.083+(t-.089*i)*.787
  stroke(g,p,travel,.362,1.367,.622*soft,wind,313+i,376)
 }
 etch(g,crease,t)
 if(size>.003){
  const shade=sm(1.08,1.691,t)*sm(4.391,3.287,t)
  if(shade>.002){
   g.save();g.translate(X+29+15*fold,522+57*fold)
   g.rotate(-.128);g.scale(1,.25)
   g.globalCompositeOperation='multiply';g.globalAlpha=shade*.33
   const grad=g.createRadialGradient(0,0,0,0,0,118+93*fold)
   grad.addColorStop(0,'#684253');grad.addColorStop(.37,'#82243377');grad.addColorStop(1,'#8c341900')
   g.fillStyle=grad;g.fillRect(-229,-229,458,458);g.restore()
  }
  const arrival=sm(6.961,5.812,t)
  for(let i=0;i<4;i++){
   const shift=sin(t*4.43+.51*i)*8
   const swish=Array.from({length:53},(_,j)=>{
    let [x,y]=point(flight,sat(Z-.211*(1-j/52)-.002*i))
    return [x,y+sin(j/52*PI)*((i-1.5)*9.74+shift)]
   })
   const ink=colours[i]
   const active=emerge*arrival*sm(1.461,2.286,t)
   needle(g,swish,.991,.921,ink[1],1.148,.772*active)
   offshoots(g,swish,1,541,157+i,ink,.696*active,.612,.721)
  }
  const tips=[]
  refold(g,X,Y,size,t,fold,{heading:yaw,tilt,nod:bob,flap:.387*sin(.691+6.141*t)-.041,accent:.417*mark,spectrum:tint,tips})
  for(let [j,[x,y]]of tips.entries()){
   const col=j?'#ffbfe9':'#94ffde'
   let b=bell(sin(6.141*t+.691),.69)
   star(g,x,y,(9+8*b)*size/216,(.53+.42*b)*tint,col,.414*t)
   haze(g,x,y,53,32,col,.21*b*tint)
  }
 }
 const sigh=bell(t-6.716,.471)
 star(g,...Q,14+18*sigh,.807,'#fff8e6')
 haze(g,...Q,329,3.47,'#fff9ce',.477*sigh+.243*soft)
 star(g,...P,21,mark,'#ffef92',.32)
 haze(g,277,623,169,49,'#ffa341',.44*bell(t-2.691,.47))
 // The score loses its last high note, leaving only dust.
 paperWind(g,t,571,41,.374,.631*soft,(x,y,d)=>sm(716,231,y)*sm(364,694,abs(x-831)),['#d4c3ed','#e9c8ff','#ffd798','#fff9df','#e29cbc'])
}
export function postscript(g,f){
 const fn=({afterword:returnToPaper})[f.name];if(!fn)return false
 fn(g,f);return true
}