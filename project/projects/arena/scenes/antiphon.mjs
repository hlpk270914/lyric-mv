import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'
import {sigil,cursive} from './parable.mjs'
import {galaxies,orbitLines} from './orchestra.mjs'

function earlier(g,{t,x,T,u,a,camera}){
 const gold=[790,369],ice=[874,346],meet=[837,494]
 const breeze=(X,Y)=>sm(.644,1.372,Math.hypot((X-398)/167,(Y-232)/187))*sm(.641,1.358,Math.hypot((X-1267)/161,(Y-221)/187))
 const dust=(x,y)=>breeze(x,y)*sm(.22,.97,Math.hypot((x-833)/191,(y-358)/103))
 const G=[gold,[819,386],[777,425],[633,467],[567,552],[693,589],meet]
 const L=[ice,[846,363],[867,412],[976,404],[1016,462],[972,504],meet]
 const palace=[[420,962],[291,846],[247,759],[335,677],[535,648],[658,562],[756,527],[790,504],[821,497],[839,494]]
 const emerge=sm(.151,1.13,t)
 const notice=sm(.794,1.949,t)
 const gap=sm(1.241,2.459,t)
 const lift=bell(x,.219),doubt=sm(.19,.967,x)
 const k=sm(-.541,2.973,t)
 const [X,Y]=point(palace,k)
 const bridge={x:883,y:497,r:165+61*gap-44*doubt,a:notice*.982,T:1.18*t,key:2,open:gap,tilt:.52,twist:.817,spin:.78,spread:1.07,n:2}
 // The aperture opens almost three quarters before the bird arrives.
 // Its flight loses the final cadence. Hold between the two tips.
 astrolabe(g,{...bridge,block:-1})
 for(let [i,P,ink] of [[0,G,amber],[1,L,jade]]){
  const q=(t-(i?.26:.635))*.673
  stroke(g,P,q,.66,2.1,.94,ink,34+i,477)
  stroke(g,P,q-.271,.44,1.42,.895,ink,87+i,314)
  if(i)orbitLines(g,T,230,836,489,288+56*gap,109+42*notice,-.631+.36*gap,(t-.677)*.487,.818*emerge*sm(.461,-.37,x),.883,jade)
  const [xp,yp]=P[0],level=.56*emerge+.42*(i?notice:doubt)
  const r=bell(t-.94-.27*i,.341)+(i?1.314*lift:1.27*doubt)
  star(g,xp,yp,9+15*r,level,ink[2],t*.46)
  haze(g,xp,yp,81,44,ink[0],level*(.27+.266*r))
 }
 stroke(g,palace,k,.34,1.67,sm(2.962,2.429,t),amber,421,515)
 if(k<.999)offshoots(g,palace,k,342,231,amber,.931,.68,.454)
 const size=103+64*notice+18*lift+14*doubt
 haze(g,X,Y,size*.932,size*.67,'#edab3f',.239+.224*lift)
 letter(g,X,Y+3*cos(t*4),size,t,{yaw:-.72+.14*gap+.106*doubt,tilt:-.31+.462*k-.197*doubt,flap:.312*(1-gap)*sin(t*7.9)+.038*cos(t*3.71),nod:-.24+.21*doubt})
 astrolabe(g,{...bridge,block:1})
 // A withheld drop between the posed hand and the sheet.
 const bead=sm(.34,1.559,x),p=790+31*bead,j=370+bead*66
 if(x>.18){
  needle(g,[gold,[796,385],[p,j]],bead,.591,'#ffecb0',1.48,.879)
  star(g,p,j,bead*14,.836,'#fff0be',.77)
  haze(g,p,j,116,73,'#ff9635',bead*.36)
 }
 for(let [i,[U,V]] of [[422,138],[382,376],[292,559],[1355,165],[1371,376],[1423,510],[1268,237],[375,241]].entries()){
  const r=bell(t-.373-.562*i,.238)+.347*lift
  star(g,U,V,r*(i>5?6:18),r,i>2&&i!==7?'#9cffe2':'#fff1bf',T*.348)
 }
 g.save();g.translate(-camera.x*.63,-camera.y*.39)
 pollen(g,T,[1672,941],648,amber,(x,y)=>dust(x,y)*sm(1000,376,x),.96,.84)
 pollen(g,T,[1672,941],631,jade,(x,y)=>dust(x,y)*sm(637,1194,x),-.861,.813)
 paperWind(g,t,553,136,.817,.632,dust)
 g.restore()
}

// Stroke of a pen. All joins are made in world coordinates so the
// fold, the amber stroke and the orbit are pulled into the same cusp.
export function sheetKite(g,x,y,r,t,f,d,turn=0,hue=amber){
 if(r<1||d<.01)return
 g.save();g.translate(x,y);g.rotate(turn)
 const a=.431+.569*f,b=.013+.987*f
 const P=(p,q)=>[r*(p*a+q*.148),r*(q*b-(1-f)*abs(p)*.617)]
 for(let i of [-1,1]){
  const pts=[P(0,1),P(i,0),P(0,-1),P(0,-.17)]
  g.globalAlpha=d
  let shade=g.createLinearGradient(0,-r*.44,r*i,0)
  shade.addColorStop(0,hue[2]);shade.addColorStop(.181,i<0?hue[1]:hue[4]);shade.addColorStop(.98,i<0?'#e99750':'#fff0a1')
  g.beginPath();for(let p of pts)g.lineTo(...p);g.closePath();g.fillStyle=shade;g.fill()
  g.strokeStyle='#bb6925';g.lineWidth=1.131;g.stroke()
  g.beginPath();for(let p of pts)g.lineTo(p[0]*.904,p[1]*.904)
  g.closePath();g.strokeStyle='#de8239';g.stroke()
  g.beginPath();g.moveTo(...P(0,0));g.lineTo(...P(i,0));g.stroke()
  for(let j=1;j<=3;j++){
   let p=P(i*j*.18,0)
   g.beginPath();g.moveTo(...p);g.lineTo(...P(0,j*.18));g.strokeStyle=hue[j];g.stroke()
  }
 }
 g.restore()
}

function flourish(g,{T,t,u,x,a,camera}){
 const plume=[925,542],drop=[924,598]
 const gold=sm(.176,1.138,t),turn=sm(-.43,.16,x),release=sm(.052,.631,x),pull=sm(.117,1.558,x),pulse=bell(x,.157)
 const fill=(x,y)=>sm(.43,1.13,Math.hypot((x-423)/453,(y-355)/411))
 const nib=(X,Y)=>sm(.089,1.011,Math.hypot((X-811)/277,(Y-491)/203))
 const clear=(x,y)=>fill(x,y)*nib(x,y)
 const stem=[[924,591],[947,627],[993,643],[1031,635],[1084,601],[1124,546],[1169,494],[1231,482],[1263,521],[1221,566],[1141,592],[1062,554],[1054,496],[1112,435],[1194,375],[1297,327]]
 const away=[[1188,509],[1278,467],[1344,379],[1339,282],[1262,226],[1135,227],[1087,262],[1134,316],[1297,326],[1514,196],[1755,57]]
 const emerald={x:1233-77*pull,y:476-63*pull,T:.52*t,r:249+42*gold+63*turn-226*pull,a:.91*sm(1.584,.443,x),twist:-.36+.5*pull,open:1.-pull,spin:.98,n:2,scale:1.28,key:1}
 const center=[1188,509]
 const entry=sm(-.043,1.29,t),fold=sm(-.87,-.16,x)
 const glow=sm(.652,1.192,t)
 const k=sm(.097,2.114,x)
 const [X,Y]=point(away,k)
 // A paper crane opening on the folds of its body. The second wing
 // absorbs the new stroke before the sheet is allowed to fold back.
 astrolabe(g,{...emerald,block:-1})
 const W=214+19*fold+29*release
 const billow=(1-fold)+sm(.032,.61,x)
 refold(g,X,Y-12*fold+12*release,W,t,billow,{heading:-.63+.56*fold-.479*release+.17*k,tilt:.17-.274*fold-.351*release+.316*sin(t*5.026)*release,nod:-.247-1.148*fold+1.471*release,flap:.14*sin(t*6.318),accent:pulse})
 for(let j=0;j<2;j++){
  let q=(t-.147)/1.167-j*.273
  stroke(g,stem,q*.587,.294,2.27-j*.66,sm(.853,.031,x),amber,759+j,296)
 }
 star(g,924,591,10+.92*pulse*16,entry,amber[1],.47*t)
 star(g,859,477,13*bell(t-.382,.267),.99,amber[3],-.17)
 haze(g,924,581,174,127,'#ffc173',.393*gold)
 if(x<.572){
  const path=[[1101,498],[1152,481],[1207,448],[1224,478],[1159,541],[1201,551],[1277,416]]
  const v=(x+.341)/.368
  stroke(g,path,v,.88,3.74,sm(.53,.125,x),amber,54,317)
  sigil(g,1158,511,45,-.47,46,sm(-.33,.02,x),glow*sm(.547,.229,x))
 }
 astrolabe(g,{...emerald,block:1})
 const path2=[[941,601],[961,654],[1048,699],[1272,703],[1436,618],[1519,541],[1479,418],[1371,366],[1252,433],[1188,499]]
 for(let j=0;j<3;j++){
  let s=(t-.041)*.745
  let P=x<-.12?path2:[...path2].reverse()
  const v=x<-.12?s-.071*j:(x+.12)*.886-.126*j
  let d=x<-.12?sm(-.126,-.597,x):sm(-.11,.164,x)
  stroke(g,P,v,.512,j?1.172:2.749,d*.929,x<-.12?jade:amber,981+j,412)
  offshoots(g,P,v,434,83+j,x<-.12?jade:amber,d*.959,.726,.411)
 }
 cursive(g,away,k,.47,T,15.8,18,.88*release,317)
 if(x>.073){
  let z=sm(.082,.389,x)
  haze(g,X,Y,67,27,amber[0],.066+.177*z)
  for(let j=0;j<3;j++){
   needle(g,away,k-.033*j,.381,[amber[2],jade[1],amber[0]][j],2.53-j*.571,.886,(j-1)*21,11.44,t+j)
   offshoots(g,away,k-.023*j,449,811+j,j===1?jade:amber,.835,.829,.281)
  }
 }
 star(g,...center,61*pulse,pulse,amber[4],T*.243)
 haze(g,...center,361,91,'#ffab43',.48*pulse,-.49)
 splash(g,...center,353,sm(-.028,.942,x),sm(-.052,.043,x)*sm(1.124,.336,x),amber,1242,383,.726,.518)
 g.save();g.translate(-camera.x*.48,-camera.y*.54)
 paperWind(g,t,465,224,.791,.956,clear)
 pollen(g,T,[1672,941],756,amber,clear,1.07,.89)
 pollen(g,T,[1672,941],441,jade,clear,-.78,.86*(1.-pull))
 g.restore()
}
// A square, four physical hinges, two layers of wings and a reverse
// crease in the neck. The same vertices and face indices are used from
// the first frame to the last, also when the action runs backwards.
export function refold(g,x,y,size,t,amount,opts={}){
 if(size<.05)return
 const {heading=-.24,tilt=.04,nod=.16,flap=.24*sin(t*4.61),green=0,accent=.0,reflection=0,spectrum=0,tips=null}=opts
 const fold=sm(.131,.863,amount),wing=sm(.0,.814,amount),tail=sm(.13,.89,amount)
 const neck=sm(.371,.929,amount),beak=sm(.651,1.,amount)
 const aN=1.192*neck,aB=aN-1.607*beak
 const c=cos(heading),s=sin(heading)
 const cheek=nod+.092*fold,co=cos(cheek),si=sin(cheek)
 const proj=([a,b,z])=>{
  let X=a*c-z*s,Z=a*s+z*c
  let Y=b*co-Z*si,D=b*si+Z*co
  let q=631/(631+D)
  return [X*q,Y*q,D]
 }
 const palette=green?['#22625c','#54b594','#7ae8bd','#b8ffda','#e0fff6','#f9fff8','#fffdf3']:['#9e4336','#d07936','#edb052','#ffcc75','#ffe7a6','#fff9d6','#fffdea']
 const tint=green?'#419785':'#ce7d21',light=green?'#beffe1':'#fff4bd'
 let faces=[]
 const tri=(h,...v)=>{
  const p=v.map(proj)
  const wing=spectrum?v.findIndex(w=>w[0]<0&&abs(w[2])>13&&w[1]<-56):-1
  faces.push({p,h,z:p.reduce((a,b)=>a+b[2],0)/v.length,wing,side:wing<0?0:v[wing][2]>0?1:-1})
 }
 const mid=[-8,-24*fold,0],bottom=[-8,24*fold,0]
 const A=[-34,0,0],B=[30,1*fold,0]
 const end=[A[0]-81*cos(.582*tail),-81*sin(.582*tail),0]
 const crown=[B[0]+66*cos(aN),B[1]-66*sin(aN),0]
 const tip=[crown[0]+25*cos(aB),crown[1]-25*sin(aB),0]
 const chin=[crown[0]+7*neck,crown[1]+4.816*neck,0]
 const n=[crown[0]+.6,crown[1]+11.433*neck,0]
 for(let i of [-1,1]){
  const base=[-11,0,i*(24-6*fold)]
  const crease=[-15-11*wing,-8*fold,i*(54-31*wing)]
  const a=(1.031+flap)*wing
  const point=[-42*sin(a),-99*sin(a),i*(117*cos(a)+11*wing)]
  if(tips){
   const [X,Y]=proj(point),k=size/228
   tips.push([x+k*(X*cos(tilt)-Y*sin(tilt)),y+k*(Y*cos(tilt)+X*sin(tilt))])
  }
  const L=[-51,-7*fold,i*(62-51*fold)],R=[49,-8*fold,i*(62-51*fold)]
  const Q=[10,0,i*9],root=[12*fold,3*fold,i*8]
  const slip=[15,-1*fold,i*(47-43*fold)]
  tri(2,end,A,L);tri(3,A,L,base)
  tri(2,A,base,bottom);tri(1,base,B,bottom);tri(5,base,A,mid);tri(6,base,B,mid)
  tri(3,base,crease,L);tri(5,crease,L,end)
  tri(5,A,point,crease);tri(5,i>0?R:L,point,base)
  tri(4,L,crease,point);tri(6,point,crease,base)
  tri(1,L,base,point)
  tri(i<0?4:5,point,base,slip);tri(5,slip,R,point)
  tri(4,B,R,slip);tri(5,base,B,slip)
  tri(3,R,B,crown);tri(4,tip,n,chin);tri(6,crown,chin,tip)
  tri(3,B,n,crown);tri(5,root,crown,B);tri(2,root,B,n)
  tri(5,Q,mid,B);tri(3,tip,crown,R)
 }
 faces.sort((a,b)=>b.z-a.z)
 g.save();g.translate(x,y);g.rotate(tilt);g.scale(size/228,size/228)
 g.lineCap='round';g.lineJoin='round'
 for(let {p,h,wing,side} of faces){
  let [A,B,C]=p
  const area=abs((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]))
  if(area<.231)continue
  let col=g.createLinearGradient(A[0],A[1],C[0],C[1])
  col.addColorStop(0,palette[h]);col.addColorStop(1,palette[min(6,h+1)])
  g.beginPath();for(let [a,b]of p)g.lineTo(a,b);g.closePath()
  g.fillStyle=col;g.globalAlpha=.963;g.fill()
  if(wing>=0&&spectrum>.001){
   const [U,V]=p[wing]
   const W=p[(wing+1)%3],Z=p[(wing+2)%3]
   const spectrumInk=g.createLinearGradient(U,V,.5*(W[0]+Z[0]),.5*(W[1]+Z[1]))
   const pigments=side===1?['#fff7ef','#ed65c8','#966ddd','#66e7ff','#8ea8ff','#fffce5']:['#e2fff3','#1caf9c','#8ff2c5','#ffb541','#de6742','#ffffcd']
   for(let j=0;j<6;j++)spectrumInk.addColorStop([0,.139,.263,.367,.42,.644][j],pigments[j])
   g.globalAlpha=sat(spectrum*(h<3?.779:.922));g.fillStyle=spectrumInk;g.fill()
  }
  g.strokeStyle=tint;g.lineWidth=.706+58/(size+16);g.globalAlpha=.589;g.stroke()
  g.strokeStyle=light;g.lineWidth=.531+39/(size+18)
  g.globalAlpha=.78;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke()
 }
 g.restore()
 haze(g,x,y,size*.63,size*.419,light,.142+.213*accent,tilt)
}


export function antiphon(g,f){
 const fn=({twoFriendsB:earlier,flourish:flourish})[f.name];if(!fn)return false
 fn(g,f);return true
}
