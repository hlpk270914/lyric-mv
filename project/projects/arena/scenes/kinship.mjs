// A bet, two ways across the same bridge, and a shared page.
// These paths live on the animation stand. No pixels of a character
// change shape. The glints, caustics and reflected colours have clocks.
import {sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,splash} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'
import {refold} from './antiphon.mjs'
import {handoff} from './margin.mjs'
const frost=['#62cdff','#f7ffff','#b3dfff','#8eefff','#e9d9ff']
const glow=['#ff7fd9','#fff7fe','#79f5ff','#ffa3ed','#8fbfff']
const aurum=['#ffd779','#fffbde','#c3fdf3','#ffd798','#fff3ce']
const eyes=(...ellipses)=>(x,y)=>ellipses.reduce((w,[a,b,r,s])=>w*sm(.761,1.27,Math.hypot((x-a)/r,(y-b)/s)),1)
function air(g,f,seed,guard,left,right,wind=1,life=1){
 const {T,t,camera}=f
 const L=(x,y)=>guard(x,y)*sm(1273,426,x),R=(x,y)=>guard(x,y)*sm(431,1221,x)
 pollen(g,T,[1672,941],534,left,L,wind,.819*life,seed)
 pollen(g,T,[1672,941],471,right,R,-.743*wind,.798*life,seed+209)
 g.save();g.translate(-camera.x*.73,-camera.y*.63)
 paperWind(g,t,seed+43,76,.942*wind,.733*life,guard,[left[2],right[1],right[2],left[4],left[3]])
 g.restore()
}
function glints(g,t,array,col){
 for(const [i,[x,y,r,delay]]of array.entries()){
  const b=.122+.871*bell(t-delay,.113+.082*roll(i+31))
  star(g,x,y,r*(.71+.42*b),b,col[i%col.length],t*.22+.261*i)
  if(r>9)haze(g,x,y,r*4,r*3.81,col[0],.47*b)
 }
}
function thread(g,p,k,a,t,col,key,w=1){
 if(k<-.03||k>1.774||a<.005)return
 stroke(g,p,k,.547,2.01*w,.832*a,col,key,419)
 needle(g,p,k-.017,.316,col[0],1.67*w,a*.884,4*w,34,t*6.3)
 needle(g,p,k-.039,.516,col[2],.96*w,a*.691,-8*w,21,t*7.71)
 offshoots(g,p,k,592,key+421,col,a*.859,.74*w,.337)
}
// A tilted gold wire, one mint bead and one rose bead make this particular
// star recognisable at its four appearances. The wire passes behind it.
function stake(g,x,y,r,t,k,power=0){
 if(k<.005||r<.5)return
 const live=sin(t*3.71)
 haze(g,x,y,r*3.57,r*2.677,'#3bccff',k*(.366+.073*live))
 haze(g,x,y,r*3.106,r*2.81,'#ffcb60',k*(.39+.3*power))
 g.save();g.translate(x,y);g.rotate(-.443+.078*sin(t*2.31))
 const h=.39+.08*sin(t*2.29),R=1.87*r
 const ring=(a,b)=>{
  const arc=ellipse(0,0,R,R*h,0,a,b,64)
  g.save();g.globalAlpha=.86*k;g.beginPath()
  for(let v of arc)g.lineTo(...v)
  g.lineWidth=max(.86,r*.041);g.strokeStyle='#fff6bd'
  g.shadowColor='#ffe682';g.shadowBlur=6;g.stroke();g.restore()
  needle(g,arc,.997,.937,'#ffdf73',max(.86,r*.042),.87*k)
 }
 const orbit=s=>{
  for(let j=0;j<2;j++){
   const z=2.373*t+PI*j
   if((sin(z)>0)!==s)continue
   const X=R*cos(z),Y=R*h*sin(z),col=j?'#ff82da':'#5effde'
   star(g,X,Y,r*(.293+.061*j),k,col,t*.473)
   haze(g,X,Y,r*.71,r*.619,col,.581*k)
   g.globalAlpha=k;g.fillStyle=col;g.beginPath();g.arc(X,Y,r*.093+.56,0,tau);g.fill()
  }
 }
 ring(PI,tau);orbit(false)
 g.save();g.rotate(.548+.094*live)
 const tips=[[0,-1.337],[.209,-.216],[.932,0],[.18,.179],[0,1.337],[-.209,.214],[-.934,0],[-.198,-.218]]
 const jewels=['#fffbe7','#ffd87b','#ffb23a','#f2913a','#fffffc','#ffe0b2','#fff8d5','#ffb549']
 const P=([u,v])=>[u*r,v*r]
 g.globalAlpha=k
 for(let j=0;j<8;j++){
  g.beginPath();g.moveTo(0,0);g.lineTo(...P(tips[j]));g.lineTo(...P(tips[(j+1)%8]));g.closePath()
  g.fillStyle=jewels[j];g.strokeStyle=jewels[j];g.lineWidth=1.11;g.fill();g.stroke()
 }
 g.strokeStyle='#fff9d2';g.lineWidth=1.13;g.beginPath()
 for(let v of tips)g.lineTo(...P(v))
 g.closePath();g.stroke()
 star(g,0,0,.91*r,k*(.58+.243*live),'#ffffd0',.74,.94)
 star(g,0,0,r*1.21,k*(.41+.56*power),'#fff6d3')
 g.restore();ring(0,PI);orbit(true)
 g.restore()
 haze(g,x,y,239+107*power,2.64,'#fffab8',.516*power*k)
}
function question(g,f){
 const {t,T,u}=f
 const guard=eyes([433,281,198,149],[1220,413,181,207],[423,688,191,119],[827,471,69,89])
 air(g,f,431,guard,glow,amber,.651)
 const start=[865,575],heart=[1105,864]
 const coil=[[116,262],[81,94],[252,91],[452,96],[578,89],[647,152],[737,321],[793,376],[837,491],start]
 const ray=[start,[829,622],[737,640],[635,602],[627,521],[742,509],[752,592],[684,659],[670,727],[772,769],[851,751],[934,776],[1022,827],heart]
 const fold=[heart,[1049,848],[1006,816],[957,841],[925,816],[856,856],[802,829],[736,867],[565,831]]
 const upper=[heart,[1208,897],[1274,874],[1375,839],[1433,821],[1486,818],[1577,809],[1763,771]]
 // One curl of plasma casts a reflection on the page, which is read
 // in reverse as a warm, pointed, folded line.
 const touch=bell(t-.539,.154),turn=bell(t-1.733,.183),caught=sm(1.54,1.967,t)
 thread(g,coil,.49+t*.969,1,t,glow,772,.68)
 const phase=(t-.51)/1.221,trace=sm(.391,.76,t)*sm(2.81,1.943,t)
 if(trace>.004){
  // Leave the question mark in the air, while the other end folds into ink.
  const head=sat(phase),tail=sat(.857*(t-1.641))
  g.save()
  const color=g.createLinearGradient(659,559,1011,815)
  color.addColorStop(0,'#f682f4');color.addColorStop(.31,'#91fbff')
  color.addColorStop(.63,'#ff97f2');color.addColorStop(1,'#ffe59b')
  g.beginPath()
  for(let j=0;j<=107;j++)g.lineTo(...point(ray,mix(tail,head,j/107)))
  g.lineCap='round';g.lineJoin='round';g.strokeStyle=color
  g.shadowColor='#b441ff';g.shadowBlur=15
  g.globalAlpha=.718*trace;g.lineWidth=5.26;g.stroke()
  g.shadowBlur=0;g.globalAlpha=.97*trace;g.lineWidth=1.73;g.strokeStyle='#fff8fd';g.stroke()
  g.restore()
  const echo=sm(1.18,2.26,t)
  needle(g,ray,echo,.54,'#69f4ff',2.078,trace,-8,19,3.7*t)
  offshoots(g,ray,echo,431,114,glow,.782*trace,.617,.291)
  if(phase<1.1){
   const [x,y]=point(ray,head)
   haze(g,x,y,130,84,'#cd39ef',.57*trace)
   star(g,x,y,27,trace,'#ffcefa',t*.73)
  }
 }
 thread(g,ray,phase,1,t,glow,741,1.28)
 for(let i=0;i<2;i++){
  let v=(t-1.717-i*.11)*.854
  thread(g,i?upper:fold,v,1.,t,amber,911+i,.927)
 }
 star(g,...start,19+23*touch,.95-.52*caught,'#ffe7fe',-.079)
 haze(g,...start,161,116,'#ec40fb',.263+.36*touch)
 haze(g,...heart,401,103,'#ffb951',.213+.551*turn+.281*caught)
 splash(g,...heart,378,(t-1.683)*1.357,.813,aurum,544,17,.74,-.264)
 for(let j=0;j<7;j++){
  const p=[[1202,902],[1058-14*j,856-j*3],[933-9*j,841-4*j],[783-22*j,889-10*j],[610-26*j,884-6*j]]
  const q=(t-1.827-.066*j)*1.06
  needle(g,p,q,.627,amber[j%5],1.08,.786)
  offshoots(g,p,q,111,123+j,amber,.86,.53,.43)
 }
 glints(g,t,[[284,313,17,.28],[325,242,8,.49],[425,245,6,.63],[517,314,6,1.18],[1265,385,6,1.737],[1432,302,15,2.21],[1278,693,16,2.83]],aurum)
}
function firstBet(g,f){
 const {t,T,u}=f
 const guard=eyes([581,368,226,206],[1141,397,169,206],[807,719,171,93],[1218,754,231,122])
 air(g,f,186,guard,jade,glow,.872)
 const hand=[848,721]
 const A=[[438,619],[549,711],[617,693],[712,724],hand,[958,681],[981,594],[933,525],[831,514]]
 const B=[[1687,234],[1437,129],[1279,205],[1118,156],[948,163],[857,224],[808,323],[839,409],[933,486],[994,582],[887,626],[834,535]]
 const minted=sm(.324,.84,t),stamp=bell(t-.772,.168),seal=bell(t-2.338,.174)
 const X=834+11*sin(2.539*t),Y=692-163*minted+12*sin(3*t+.243)
 thread(g,A,(t+.103)*1.139,.87,t,jade,172)
 thread(g,B,(t-1.126)*.823,.96,t,glow,183,.923)
 const z=ellipse(855,662,167,34,-.139,1.48+t*3,1.48+t*3+tau)
 needle(g,z,.982,.591,jade[0],1.143,minted*.746)
 offshoots(g,z,.84,197,132,jade,.75*minted,.269,.413)
 for(let i=0;i<3;i++){
  const ring=ellipse(X,Y,89+18*i,27+12*i,-.474+.247*i,2.387*t+i,2.387*t+i+tau)
  const k=(t-1.984-i*.134)*1.377
  stroke(g,ring,k,.591,1.376,.731,glow,357+i,134)
 }
 stake(g,X,Y,(36+7*stamp+4*seal)*minted,t,sm(.391,.661,t),stamp+seal)
 haze(g,...hand,206,65,'#fff6b4',.186+.423*stamp+.364*seal,-.13)
 splash(g,X,Y,194,(t-2.226)*1.496,.907,aurum,441,91,.507,-.113)
 glints(g,t,[[359,141,12,.171],[602,317,5,.747],[1142,356,6,1.074],[1345,176,23,1.233],[1306,258,12,1.411],[751,772,11,2.266],[604,319,7,2.547],[1334,163,17,2.8]],aurum)
}
function lifeline(g,f){
 const {t,x,T,u}=f
 const guard=eyes([398,548,153,131],[1261,151,134,102],[765,252,253,132])
 air(g,f,492,guard,frost,jade,-.923)
 const drop=sm(.486,1.179,t),ease=bell(t-1.189,.153),crest=bell(t-2.137,.183)
 const P=[832,591],Q=[1089,421]
 const p=Array.from({length:38},(_,i)=>{
  const u=i/37,m=sin(u*PI)*(1-drop)
  return [mix(P[0],Q[0],u)-21*m,mix(P[1],Q[1],u)+m*(119+16*sin(7*t+5*u))]
 })
 // Take up the slack from the far palm, then seat the individual
 // hexagonal joints. The aquamarine reply flows down those same facets.
 const k=sm(.139,.978,t),slack=(t-.164)*1.157,pass=(t-1.206)*1.153
 const reverse=p.slice().reverse()
 thread(g,p,slack,1,t,frost,408,.779)
 thread(g,reverse,pass,1,t,jade,423,.821)
 for(let j=0;j<3;j++){
  const path=p.map(([x,y],i)=>[x+3.6*(j-1),y+(j-1)*(5.23+5.27*ease)*sin(i*.653-6*t)])
  needle(g,path,k,1,j===1?'#efffff':frost[3],j===1?2.47:1.17,.823)
  needle(g,path.slice().reverse(),k,1,j===2?jade[2]:frost[3],.941,.513*drop)
 }
 for(let j=0;j<10;j++){
  const a=(j+.421)*.101
  const [x,y]=point(p,a)
  const on=sm(a-.146,a+.038,k),back=sm(1-a-.12,1-a+.12,pass),q=bell(k-a,.146)+bell(pass-1+a,.107)
  const r=(14.8+4.71*q+3.537*ease)*on
  if(r<.044)continue
  const fill=j%2===1,turn=-.057+.463*(1-drop)+sin(3.113*t+j)*.076
  g.save();g.translate(x,y);g.rotate(turn)
  const pts=Array.from({length:7},(_,n)=>[r*cos(n*PI/3),r*.81*sin(n*PI/3)])
  g.globalCompositeOperation='screen';g.beginPath();for(let a of pts)g.lineTo(...a)
  g.fillStyle=back>.5?'#2de2bf':'#52acff';g.globalAlpha=.116+.17*q;g.fill()
  g.strokeStyle=back>.5?'#aaffdc':'#bcfaff';g.lineWidth=1.49;g.globalAlpha=.63+.26*q;g.stroke()
  g.beginPath();g.moveTo(...pts[0]);g.lineTo(...pts[fill?2:4]);g.lineTo(...pts[3]);g.closePath()
  g.fillStyle=fill?'#fff0ff':'#9bdeff';g.globalAlpha=.124+.116*q;g.fill()
  star(g,...pts[fill?1:4],6+4*ease,.216+.69*q,'#e0fcff',.31)
  g.restore()
 }
 for(const [i,[x,y]] of [P,Q].entries()){
  const c=i?jade:frost,b=i?ease:crest,an=sm(i?.817:-.096,i?1.141:.353,t)
  const flight=i?[[2021,31],[1769,267],[1606,295],[1543,376],[1406,328],[1202,354],Q]:[[-83,931],[269,746],[465,721],[626,698],[716,677],P]
  thread(g,flight,i?(t-.619)*1.853:.712+t*1.581,.673,t,c,669+i,.893)
  honey(g,x,y,18,2,2,t-.46*i,.821,.683,.319*an,c,.13*t)
  star(g,x,y,14+21*b,.921*an,c[1],.27)
  haze(g,x,y,106,72,c[0],.26*an+.177*b)
  splash(g,x,y,256,(t-(i?1.089:1.907))*1.698,.641,c,414,731+i,.63,.284)
 }
 const hold=bell(t-1.282,.49)
 haze(g,967,505,241,33,'#69d6fe',.384*hold,-.585)
 glints(g,t,[[475,490,14,.236],[395,562,6,.64],[1172,93,9,1.16],[1287,134,6,1.362],[453,574,5,1.821],[1446,166,12,2.12]],frost)
 flakes(g,t,391,89,.534,frost,guard,.788,.862)
}
function paper(g,f){
 const {t,T,camera}=f
 const guard=eyes([508,516,152,142],[1281,462,196,157],[1039,813,89,66])
 air(g,f,222,guard,amber,frost,.621,.919)
 // Camera-space bridge measurements. The two threads cross in the middle.
 const arch=[[639,830],[677,764],[712,725],[758,696],[808,684],[861,688],[900,712],[933,749],[952,784],[965,828]]
 const E=[[1033,839],[998,843],...[...arch].reverse(),[551,849],[411,827]]
 const W=[[406,839],[514,854],...arch,[1003,842],[1034,839]]
 const silver=(t-.062)*.801,gold=(t-.274)*.916
 const meet=bell(t-.837,.213),read=bell(t-1.334,.193)
 g.save()
 g.globalCompositeOperation='multiply'
 for(let i=0;i<2;i++){
  const k=i?silver:gold
  if(k<.03)continue
  g.strokeStyle=i?'#724fbe':'#bb561c';g.globalAlpha=.67*sm(1.621,1.,k);g.lineWidth=2.2
  g.beginPath()
  for(let j=0;j<67;j++){
   let [x,y]=point(i?E:W,min(1,k)*j/66);g.lineTo(x,y+3)
  }
  g.stroke()
 }
 g.restore()
 thread(g,E,silver,.986,t,frost,151,.874)
 thread(g,W,gold,.94,t,amber,174,.81)
 for(let i=0;i<9;i++){
  const [x,y]=point(arch,i/8),q=.813*bell(t-.725-abs(i-4)*.119,.167)
  star(g,x,y,9+8*q,q,i%2?'#c0eaff':'#fff1bc',.36)
 }
 haze(g,812,692,136,61,'#fff9d8',.691*meet)
 const returnLine=[[639,827],[603,779],[632,747],[722,777],[808,781],[850,727],[811,688],[727,661],[683,702],[699,754],[766,735],[825,685]]
 thread(g,returnLine,(t-.983)*1.553,.843,t,aurum,162,.74)
 const lamp=sm(.686,1.376,t)
 honey(g,813,713,17,3,2,t-1.58,.711,.564,.447*lamp*sm(2.419,1.37,t),frost,.193)
 glints(g,t,[[1035,839,17,.21],[1404,222,13,.37],[1146,450,5,.57],[470,529,5,1.223],[506,757,11,1.57],[629,221,12,1.762],[693,451,11,2.149]],aurum)
 splash(g,809,691,271,(t-1.073)*1.141,.819,aurum,455,633,.73,.723)
 // The newly folded body is continuous through the next optical cut.
 const rise=sm(1.064,2.571,t),born=sm(1.012,1.632,t)
 if(t>1.004){
  const loft=[[811,691],[807,631],[839,567],[894,484],[962,395],[1003,304]]
  const [X,Y]=point(loft,rise)
  const [x,y,r,heading,nod,flap,tilt]=handoff(T-174.1,camera,[X,Y,(79+216*rise)*born,-.633+.217*rise,.161-.279*rise,.184*sin(5*t)+.058,-.13])
  const s=sm(2.29,1.523,t)
  haze(g,x,y,169,161,'#ffb261',.26*born+.27*read)
  needle(g,loft,rise,.468,'#fff3c6',2.07,.786*s)
  offshoots(g,loft,rise,457,145,amber,.869*s,.728,.544)
  refold(g,x,y,r,T-174.1,born,{heading,nod,flap,tilt,accent:.39*read})
 }
}
function pay(g,f){
 const {t,T,u}=f
 const guard=eyes([482,324,173,136],[1234,415,202,182],[702,662,201,81],[731,246,209,87])
 air(g,f,566,guard,jade,glow,.817)
 const P=[680,564]
 const coin=[[283,462],[421,471],[481,379],[569,334],[727,348],[833,425],[811,514],[734,552],P]
 const claim=[P,[586,534],[566,464],[676,424],[802,444],[869,507],[818,564],[765,527],[762,441],[808,383],[834,464]]
 const k=sm(.013,1.118,t),gift=sm(1.494,2.396,t)
 const [a,b]=point(coin,k),[c,d]=point(claim,gift)
 const X=mix(a,c,sm(1.16,1.489,t)),Y=mix(b,d,sm(1.16,1.489,t))+6*sin(t*3.621)*sin(k*PI)
 const catchIt=bell(t-1.117,.183),send=bell(t-1.764,.139),leave=sm(2.034,2.49,t)
 const coinSize=(34+8*catchIt+7*send-25*leave)*sm(.014,.484,t)
 thread(g,coin,k+.317*sm(1.14,1.347,t),sm(1.176,.95,t),t,jade,54,.919)
 thread(g,claim,gift,.97,t,glow,266,.858)
 for(let i=0;i<3;i++){
  const p=ellipse(696,627-14*i,157+31*i,29+13*i,.057-.107*i,t*3.69+i,t*3.69+i+tau)
  stroke(g,p,(t-.671-i*.156)*1.458,.638,1.23,.68,i?glow:jade,278+i,233)
 }
 stake(g,X,Y,coinSize,t,sm(-.13,.417,t)*sm(2.497,2.167,t),catchIt+.791*send)
 haze(g,677,652,182,62,'#ffd88a',.195+.424*catchIt+.281*send,-.072)
 splash(g,677,614,227,(t-1.02)*1.568,.794,aurum,524,726,.547,-.57)
 splash(g,713,508,339,(t-1.572)*1.342,.787,glow,582,994,.926,.481)
 // Responding to the fly-by along the lower edge: her comet heads inward.
 const arc=[[1794,542],[1571,647],[1332,738],[1221,883],[1062,929],[857,859],[857,681],[810,602],[829,477]]
 thread(g,arc,(t-.786)*.621,1,t,glow,911,1.32)
 glints(g,t,[[305,167,13,.217],[471,270,6,.525],[1255,335,6,1.141],[1402,194,23,1.291],[1398,276,9,1.462],[1138,406,6,1.72],[1162,808,17,1.934]],aurum)
}
function ahead(g,f){
 const {t,T,camera}=f
 const guard=eyes([479,351,182,149],[1171,542,199,176])
 air(g,f,51,guard,frost,glow,1.43)
 const laugh=bell(t-.307,.144),go=bell(t-1.127,.17)
 const X=667,Y=702
 haze(g,X,Y,557,29,'#ffde8c',.17+.347*laugh)
 haze(g,X,Y,222,169,'#ffe883',.279+.33*go)
 star(g,X,Y,31+18*laugh,.817,'#ffffbc')
 // An echoed pair of glints answers the gold and green origami in the
 // reverse angle. The sisters split to either side of the camera.
 const east=[[673,704],[797,707],[863,798],[1025,879],[1215,882],[1418,773],[1663,711],[1781,536]]
 const west=[[673,704],[618,641],[534,593],[436,600],[371,664],[241,667],[89,537],[-79,504]]
 const k=.171+t*.676
 for(let j=0;j<2;j++){
  const p=j?east:west,col=j?glow:frost,z=k-j*.084
  thread(g,p,z,.883,t,col,772+j,1.124)
  needle(g,p,z-.089,.436,col[1],1.016,.847,17,17,t*4.1)
  offshoots(g,p,z-.13,387,84+j,col,.858,1.074,.421)
 }
 glints(g,t,[[639,238,16,.23],[594,290,9,.34],[436,306,5,.448],[550,353,5,.52],[464,583,17,.657],[1371,286,22,.815],[1351,379,11,.96],[1249,491,6,1.066],[1512,786,21,1.261]],aurum)
 flakes(g,t,611,83,.412,frost,guard,1.249,1.893)
}
export function kinship(g,f){
 const fn=({inklingB:question,wager:firstBet,moorB:lifeline,paperSpanB:paper,keeper:pay,together:ahead})[f.name]
 if(!fn)return false
 fn(g,f);return true
}
// Brief reflections on already-established art. Score time is preserved.
export function afterglow(g,{name,T,t,x}){
 if(name==='n03b'){
  const k=sm(-.053,.142,x)*sm(.942,.511,x)
  stake(g,1358+13*k,409-23*k,26*k,t,k,.62*k)
 }
 if(name==='f01'){
  const p=[[1373,792],[1060,798],[837,743],[613,633],[567,565],[701,551],[824,617],[771,707],[729,646]]
  thread(g,p,(T-46.936)*1.123,.758,T,glow,754,.761)
 }
 if(name==='allianceB'){
  const p=[[1009,572],[977,533],[865,470],[789,428],[674,462],[603,568],[641,658],[701,701]]
  thread(g,p,(t-.936)*.603,.682,t,frost,341,.577)
  thread(g,p.slice().reverse(),(t-2.74)*.814,.839,t,amber,127,.567)
 }
 if(name==='bgCrown'){
  const k=sm(201.22,201.5,T)*sm(201.966,201.631,T)
  stake(g,834,464,32*k,T-199.017,k,k)
 }
}