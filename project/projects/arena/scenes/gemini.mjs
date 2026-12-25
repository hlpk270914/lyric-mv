import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'

const snow=['#afe7ff','#f1faff','#bdcded','#f2f5ff','#ffffff'],vivid=['#6eeeff','#ff71e6','#95a2ff','#fffef1','#ce92ff']
const spine=[[-84,846],[133,728],[294,590],[436,509],[572,424],[699,383],[831,344],[955,302],[1110,285],[1222,267],[1347,246]]
const branch=[[721,383],[808,404],[869,423],[961,443],[1028,438],[1134,423],[1217,414],[1274,424],[1312,447]]
const down=[[531,439],[412,539],[452,674],[549,771],[675,848],[874,928],[995,963]]
function sparks(g,p,u,L,n,color,scale,seed,power=1){
 const [x,y]=point(p,u)
 const m=sm(-.06,.07,u)*sm(1.099,.968,u)*power
 for(let j=0;j<6;j++){
  const s=j%2?1:-1
  needle(g,p,u-.029*j,L+.014*j,color[j%color.length],(j===0?3.8:.89+1.18*roll(seed+j))*scale,power*(j===0?.84:.44),s*(j*j+3)*scale,11+j*2.65,seed+j*2.27+u*4)
 }
 haze(g,x,y,277*scale,106*scale,color[0],m*.56,-.3)
 haze(g,x,y,221*scale,8*scale,color[1],m*.42,-.15)
 star(g,x,y,58*scale,m*.95,color[2],.75-u*.54,1.11)
 star(g,x,y,24*scale,m*.94,'#fffef4',.09+u*.49,1.3)
 offshoots(g,p,u,n,seed,color,.94*power,scale*1.61,.25)
}
// Stagger the vertices on alternate rows to share bonds. No sprites.
export function honey(g,cx,cy,radius,cols,rows,clock,turn,flatten,al=1,ink=snow,drift=.0){
 if(al<.005)return
 g.save();g.translate(cx,cy);g.rotate(turn);g.scale(1,flatten);g.globalCompositeOperation='lighter'
 for(let i=-cols;i<=cols;i++)for(let j=-rows;j<=rows;j++){
  const r=radius,x=1.5*r*i,y=1.73205*r*(j+.5*(Math.abs(i)%2))
  const q=1053+i*107+j*7,a=clock-(Math.hypot(x,y)/radius)*.073-.25*roll(q)
  if(a<0)continue
  const f=al*(.73+.22*sin(clock*5+q))*(1-.53*roll(q+3))
  const k=f*sm(-.0,.096,a)*sm(1.77,.66,a)
  if(k<.007)continue
  for(let n=0;n<6;n++){
   if(n>2&&abs(i)!==cols&&abs(j)!==rows)continue
   const b=a-n*.024,theta=n*PI/3+drift,at=sm(0,.152,b)
   if(at<=0)continue
   const x0=x+r*cos(theta),y0=y+r*sin(theta)
   const x1=x+r*cos(theta+PI/3),y1=y+r*sin(theta+PI/3)
   g.globalAlpha=sat(k)
   g.strokeStyle=ink[(n+i*i+j*j)%ink.length];g.lineWidth=.96+bell(b-.079,.12)*1.61
   g.beginPath();g.moveTo(x0,y0);g.lineTo(mix(x0,x1,at),mix(y0,y1,at));g.stroke()
   const R=max(.94,r*.043)*(1+bell(b-.031,.081))
   g.fillStyle='#ffedce';g.beginPath();g.arc(x0,y0,R,0,2*PI);g.fill()
   if((i*5+j*3+n)%6===0)star(g,x0,y0,7+bell(b,.095)*12,k*1.21,'#fffadb',.4+n*.1)
  }
 }
 g.restore()
}
function crystal(g,{t,u,a,T,grow,bud}){
 const t1=grow*.957+.027,t2=bud*.813+.05,z=sm(-.19,1.93,t)
 radiate(g,spine,t1,113,581,1.64,false)
 if(t>1.478)radiate(g,branch,t2,59,364,.87,true)
 if(t>.83)radiate(g,down,(t-.86)*.76,38,377,1.72,true)
 honey(g,227,668,94,3,2,t+.2,-.49,.71,.91)
 honey(g,674,410,43,2,2,t-.686,-.373,.64,.83)
 honey(g,1178,410,31.9,3,2,t-2.85,-.195,.55,.74)
 sparks(g,spine,t1,.373,834,snow,1.43-.87*z,656,.72)
 sparks(g,spine,(t-1.21)*.735,.533,593,['#e7f4ff','#bde4ff','#ebfaff'],1.17,857,.54)
 if(t>.86)sparks(g,down,(t-.86)*.76,.5,477,snow,1.18,881,.51)
 if(t>1.62)sparks(g,branch,t2,.51,538,snow,.79,1133,.85)
 if(t>2.48)sparks(g,branch,(t-2.68)*.829,.42,729,snow,.89,838,.85)
 // Speculars split at the fork. As velocity ebbs, let the light
 // fall down each irregular spike instead of popping over the drawing.
 for(const [i,[x,y,y1,b]]of [[122,272,520,.22],[451,484,796,.85],[377,635,831,1.47],[665,477,816,1.68],[771,446,669,1.94],[1036,435,561,2.6],[951,301,426,2.09],[1124,264,338,2.27],[1272,254,323,2.42],[1307,443,476,3.42]].entries()){
  const p=[[x,y],[x-3,y1]],u=(t-b)*1.26
  const v=sat(u)
  needle(g,p,u,.64,i%2?'#ecc8ff':'#a9efff',1.5,.99)
  star(g,x,mix(y,y1,v),11+19*bell(u-.16,.1),bell(u-.26,.43)+.97*bell(u-1,.1),snow[i%5],.63+.56*v)
  if(u>1)offshoots(g,p,u,179,317+i,snow,.99,.48,.74)
 }
 const flare=bell(t-1.365,.223)
 haze(g,531,412,403,236,'#a3eaff',.24*flare,-.41)
 haze(g,0,787,761,471,'#a4dcff',.26*bell(t-.28,.34),-.41)
 const [X,Y]=[1308,444]
 const handoff=sm(3.31,3.9,t)
 star(g,X,Y,13+66*handoff,.97*handoff,'#d4f7ff',.12,.86)
 haze(g,X,Y,136,91,'#93c7ff',.26*handoff)
 // The pink and cyan flash crosses the axis to Neon's finger.
 const relay=[[X,Y],[1336,435],[1366,415],[1395,411],[1449,415]]
 if(t>3.65)sparks(g,relay,(t-3.713)*3.361,.52,310,snow,.845,726,.71)
 flakes(g,t,243,166,sm(.36,1.11,t),snow,(x,y,d)=>.36+.53*sm(391,850,y),1.34,.89)
 pollen(g,T,[1672,941],490,snow,(x,y)=>.48+.42*sm(301,840,y),1.47,.82)
}
function solitaire(g,{u,t,T,a}){
 const sight=(x,y)=>sm(.73,1.1,Math.hypot((x-706)/265,(y-467)/218))
 pollen(g,T,[1672,941],362,snow,sight,-.87,.83)
 const strike=bell(t-.031,.151)
 haze(g,1192,494,484,232,'#b9dbff',.29*strike,.13)
 haze(g,1191,491,266,7,'#fbe4ff',strike*.74,-.05)
 for(const [i,[x,y]]of [[1198,491],[1193,577],[1195,454],[1094,495],[1285,486],[931,257],[881,324],[330,568],[750,794],[1171,317],[618,462],[818,407]].entries()){
  const b=bell(t-(.038+i*.122),.132)
  star(g,x,y,5+29*b+i%3*1.47,b+.27*a,i<4?'#fffefa':'#ffd7bd',t*.62+i,1.44)
 }
 for(const [k,p]of [
  [[1092,492],[1073,468],[1070,435],[1044,418],[1021,433],[1022,464],[1049,476],[1071,465]],
  [[1092,492],[1094,445],[1139,426],[1144,368],[1174,355],[1198,368],[1197,400],[1171,413]],
  [[1285,488],[1330,484],[1347,440],[1336,419],[1280,414],[1252,434],[1206,457]],
  [[1188,578],[1138,531],[1104,557],[1098,591],[1076,571],[1093,529],[1092,489]]
 ].entries()){
  const u=t*1.08-.112*k
  needle(g,p,u,.46,'#ffc392',1.49,.86)
  offshoots(g,p,u,120,854+k,snow,.81,.35,.23)
 }
 const bend=[[1192,575],[1174,562],[1157,541],[1154,505],[1184,456],[1294,399],[1411,379],[1453,393],[1469,410]]
 const k=(t-.85)*2.2
 if(k>0)sparks(g,bend,k,.46,413,snow,.88,917,.86)
 // colored caustics crossing skin
 const z=sm(0,1.37,t)
 for(let j=-1;j<=1;j++){
  const x=1022+z*296,y=774-z*142+j*7
  haze(g,x,y,82,7,['#ff7940','#92ffdf','#6d8bff'][j+1],.29+.12*a,-.52)
 }
}

// An illustrated still of the upturned palm. Rotating carbon sites grow
// from a single projected point into hexagons, then an octagonal jewel.
function nucleate(g,{t,T,u,a}){
 const cx=871+29*sm(.31,1.65,t),cy=435-181*sm(.107,2.097,t)
 const catchlight=sm(.03,.91,t),bound=sm(.43,1.77,t),collapse=sm(1.552,2.417,t)
 const strike=sm(2.579,2.781,t)
 const contact=bell(t-.603,.192)+.7*bell(t-1.45,.163)+.33*a
 haze(g,cx,cy,476,197,'#87adff',.12*catchlight+.44*collapse,-.04)
 haze(g,817,583,316,91,'#ffe3a3',(.12+.13*contact+.13*strike)*catchlight,-.1)
 haze(g,649,667,282,11,'#ffdc81',.12*catchlight+.29*strike,-.38)
 // Inward spiral of seeds, on three inclinations
 g.save();g.globalCompositeOperation='lighter'
 for(let i=0;i<1421;i++){
  let k=743+i*7.652,r=s=>roll(k+s)
  let age=(t-.99*r(.1)*1.33+.44)/(.73+1.156*r(.2))
  if(age<0||age>1)continue
  const e=1-age,theta=t*(1.51+r(.3)*1.57)+r(1.6)*tau+collapse*2.21
  const size=(.41+2.83*r(.6)**3)*(.74+contact*.29)
  const R=(e**1.38*(456+r(.7)*551)+29*(1-collapse)+7)*(.83+.17*cos(r(1.8)*tau))
  const x=cx+R*cos(theta),y=cy+R*(.4*sin(theta)-(i%3-1)*.217)+.021*R*cos(k)
  const al=sat(sin(age*PI)*1.41)*sm(616,405,y)*(.74+.22*sin(6*t+k))
  if(al<.016)continue
  const col=snow[i%snow.length]
  g.globalAlpha=al;g.fillStyle=col;g.strokeStyle=col
  const len=2+.015*R
  g.lineWidth=size
  g.beginPath();g.moveTo(x,y);g.lineTo(x+(cos(theta)+sin(theta))*len,y+.47*len*(sin(theta)-cos(theta)));g.stroke()
  if(i%31===0)star(g,x,y,4.7*size,al,col,theta)
 }
 g.restore()
 for(let i=0;i<3;i++){
  const turn=t*(.19+i*.068)-.47-i*.253,R=(168+i*56)*(.067+.97*bound-.86*collapse),v=sm(.03,.68,t-.171*i)*(1-.94*collapse)
  g.save();g.translate(cx,cy);g.rotate(turn)
  g.globalCompositeOperation='lighter'
  for(let j=0;j<73;j++){
   const q=(j/73)*tau+t*(1.23+i*.76)
   const x=R*1.29*cos(q),y=R*(.25+i*.066)*sin(q)
   const x1=R*1.29*cos(q+.091),y1=R*(.25+i*.066)*sin(q+.091)
   const col=snow[(i+1)%5]
   g.strokeStyle=col;g.globalAlpha=v*(.26+.27*cos(2*q-t*6.3))
   g.lineWidth=.93+.55*sin(q);g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke()
   if(j%7===3)star(g,x,y,6.4,v*(.61+.35*sin(q+t*5)),col,q+.45)
  }
  g.restore()
 }
 const b=1-.53*collapse
 honey(g,cx,cy,47.1*b,3,1,t-.52,-.31+t*.084,.91,.87,snow)
 honey(g,cx,cy,73*b,3,1,t-1.362,.562-t*.15,.72,.79,['#fff2c3','#ffe2aa','#d0ecff'])
 haze(g,cx,cy,117+100*bound+232*strike,116+82*bound+108*strike,'#99d9ff',.45*catchlight+.32*strike)
 star(g,cx,cy,6+16*catchlight+42*contact+109*strike,.88*catchlight,'#fffcef',t*.18,.91)
 if(t>1.58)cutGem(g,cx,cy,160*sm(1.59,2.645,t),t,a)
 haze(g,cx,cy,816,7+11*strike,'#fff8ff',.54*strike)
 haze(g,cx,cy,588,188,'#ffeee2',.24*strike)
 for(let i=0;i<4;i++){
  const x=633+u*319+i*16,y=699-u*119-i*.83
  haze(g,x,y,123,10,['#72abff','#47ffea','#ffe450','#ff537c'][i],.29*collapse,-.43)
 }
 pollen(g,T,[1672,941],216,snow,(x,y)=>.4+.53*sm(669,254,y),.32,.87)
}
function cutGem(g,x,y,R,t,pulse){
 if(R<.43)return
 g.save();g.translate(x,y);g.rotate(.088*cos(3*t));g.globalCompositeOperation='source-over'
 const ring=(r,h,f=0)=>Array.from({length:17},(_,j)=>{
  let a=2*t+PI*j/8+f
  return [r*R*cos(a),R*(h+.196*r*sin(a)),sin(a)]
 })
 const top=ring(.614,-.32,PI/16),mid=ring(1,0),shoulder=ring(.488,.35,PI/16),bottom=[0,.882*R,0]
 const tri=(a,b,c,i)=>{const p=['#5943c3','#f4e0ff','#55bdff','#edcbfe','#5954c6','#fff0ac','#85faef','#392392']
  g.beginPath();g.moveTo(...a.slice(0,2));g.lineTo(...b.slice(0,2));g.lineTo(...c.slice(0,2));g.closePath()
  const z=sin(t*7.33+i*15.23)
  const grad=g.createLinearGradient(a[0],a[1],c[0],c[1])
  grad.addColorStop(0,p[i%8]);grad.addColorStop(.52+.22*z,p[(i+2)%8]);grad.addColorStop(.97,p[(i+6)%8]);grad.addColorStop(1,'#fffcea')
  g.globalAlpha=.463+.387*(z*.5+.5)+.037*pulse
  g.fillStyle=grad;g.fill()
  g.lineWidth=1.12+.39*z;g.strokeStyle=i%4?'#fffdee':'#ffc2ce';g.globalAlpha=.74+.19*z;g.stroke()
 }
 for(let i=0;i<16;i++){
  tri(top[i],top[i+1],mid[i+1],i+3);tri(mid[i],top[i],mid[i+1],i)
  tri(mid[i],mid[i+1],shoulder[i],i+5);tri(shoulder[i],shoulder[i+1],mid[i+1],i+6)
  tri(shoulder[i],shoulder[i+1],bottom,i+2)
  if(i%4===0)star(g,...mid[i].slice(0,2),13.2,.63+.33*sin(t*8+i),'#ffdfaa',t)
 }
 star(g,0,.882*R,22,1,'#fff7e0',.63)
 g.restore()
}

// Parallax shards tumble in front of the shoulders and behind the ears.
// 3D spin, a changing, foreshortened silhouette and color split on the edge.
export function flakes(g,t,key,n,surge=1,palette=snow,exclusion=()=>1,speed=1,wind=.47){
 g.save()
 for(let i=0;i<n;i++){
  const base=key*941+i*116.698,r=q=>roll(base+q),d=r(1)**4,
  rate=(.5+2.46*d)*speed,a=wrap(r(2)+t*.113*rate),z=.44+.56*sin(a*PI),
  y=mix(1058,-127,a),x=wrap(r(3)+(t*.089*rate+.043*sin(2*a*PI+base))*wind)*1902-115
  const alpha=sat(surge)*sm(-63,16,y)*sm(1018,909,y)*exclusion(x,y,d)
  if(alpha<.012)continue
  const tilt=t*(3.34*r(4)-1.69)+base
  const spin=t*(2.41+r(5)*3.11)+base*.72
  const size=(1.1+19.79*d)*(.72+.57*r(6)),width=(.19+.81*abs(cos(spin)))*size*(.21+.31*r(7))
  const glint=abs(sin(spin))**29
  g.save();g.translate(x,y);g.rotate(tilt)
  g.globalCompositeOperation='screen'
  for(let j=0;j<3;j++){
   const s=j===0?-1:1,c=palette[(i+j*2)%palette.length]
   g.globalAlpha=sat((.13+.56*abs(sin(spin+j*1.59))**3)*alpha*z)
   g.fillStyle=j===2?'#ffffff':c
   g.beginPath();g.moveTo(0,-size*1.69);g.lineTo(width*s,.16*size);g.lineTo(0,size*1.53)
   if(j===2)g.lineTo(width*.8,.11*size)
   g.fill()
  }
  g.globalAlpha=sat((.33+glint*.67)*alpha*z)
  g.strokeStyle='#fff1da';g.lineWidth=.52+.51*d;g.beginPath()
  g.moveTo(0,-size*1.61);g.lineTo(-width,.16*size);g.lineTo(0,1.52*size);g.lineTo(width,.16*size);g.closePath();g.stroke()
  if(glint>.026)star(g,0,-size*1.69,4+size*.91,glint*alpha,palette[i%palette.length],-.41*tilt)
  g.restore()
 }
 g.restore()
}

// A chain of individually grown, linked prisms on the advancing edge.
// Each shoot gets a socket, a 6-sided crown and a tip. Tendrils sprout
// once the parent's shoulder has reached its half-length.
function thorn(g,x,y,X,Y,w,stage,c,al,j){
 if(stage<.007||al<.001)return
 const l=Math.hypot(X-x,Y-y)*sm(-.04,.87,stage)
 if(l<1)return
 const r=w*sm(-.08,.46,stage),sx=r*(.19+.11*roll(j)),sy=l*(.53+.29*roll(j+2))
 g.save();g.translate(x,y);g.rotate(Math.atan2(Y-y,X-x))
 const face=(col,t,...pts)=>{
  g.beginPath();g.moveTo(pts[0],pts[1]);for(let k=2;k<pts.length;k+=2)g.lineTo(pts[k],pts[k+1])
  g.closePath();g.globalAlpha=sat(t*al);g.fillStyle=col;g.fill()
 }
 face('#2d4766',.69,-r,0,sy,-r,l,0,sy,r*.56,0,r*.54)
 const G=g.createLinearGradient(0,0,l,0)
 G.addColorStop(0,'#5e79953c');G.addColorStop(.45,c);G.addColorStop(.87,'#b2fdff');G.addColorStop(1,'#fff9ec')
 face(G,.93,0,-r*.41,sy,-r,sy+sx,-r*.18,l,0,0,r*.3)
 face('#c1d7ff',.41,0,r*.51,sy,-r,sy+sx,-r*.18,.7*sy,.52*r)
 face('#cde7f8',.53,sy+sx,-r*.18,l,0,sy,r*.56)
 face('#f5fcff',.79,sy,-r,l,0,sy+sx,-r*.18)
 g.strokeStyle='#e8faff';g.globalAlpha=sat(.86*al);g.lineWidth=.52+.42*roll(j)
 g.beginPath();g.moveTo(0,-r*.34);g.lineTo(sy,-r);g.lineTo(l,0);g.lineTo(sy,.58*r);g.lineTo(0,r*.54);g.stroke()
 if(roll(j)>.75)star(g,l,0,3+min(9,r*.7),al,'#ffe6c6',j+.71*stage)
 g.restore()
}
export function radiate(g,p,u,n,key,scale,late){
 for(let i=0;i<n;i++){
  const j=key+i*85.3,r=s=>roll(j+s),h=(i+.22*r(.5))/n
  const age=(u-h+.073-.036*r(1))/.098
  if(age<0||age>2.58)continue
  const al=.92*sm(-.024,.36,age)*sm(2.52,.721,age)
  const [x,y]=point(p,h),[X,Y]=point(p,h+.029+.047*r(2))
  const z=scale*(.33+.68*(1-h)),w=(4+18*r(3))*z
  const side=r(4)>.62?1:-1,m=side*(19+73*r(5))*z
  const tipX=X+w,tipY=Y+m
  thorn(g,x,y,tipX,tipY,w,age,snow[i%5],al*.94,j)
  const off=r(7)
  if(off>.18&&age>.4){
   for(let k=0;k<3;k++){
    const f=.12+.25*k,L=w*(1+2*r(k+5))
    const bx=mix(x,tipX,f),by=mix(y,tipY,f)
    thorn(g,bx,by,bx+L,by+m*(k===0?-.71:.17)*(1+.63*r(k+2)),w*.47,age-.21-.13*k,snow[(i+k)%5],al*.81,j+9+k)
   }
  }
 }
 if(!late){
  for(const [i,[x,y,X,Y,r,b]]of [[-26,546,122,269,39,.04],[71,516,158,360,31,.09],[210,477,327,382,34,.18],[392,451,511,361,25,.31],[546,427,701,274,38,.42],[688,379,791,287,19,.53],[819,339,958,263,17,.61],[1006,303,1083,251,11,.716],[562,513,536,806,35,.49],[663,478,670,737,22,.576],[761,446,764,657,17,.655],[878,366,876,491,9,.71]].entries()){
   let q=(u-b)/.174
   thorn(g,x,y,X,Y,r,q,snow[(i+2)%5],sm(-.17,.36,q)*sm(2.16,.62,q),i)
  }
 }
}

function duet(g,{T,t,u,a,x,camera}){
 const [dx,dy]=camera.parallax
 const C=['#53ddff','#c0f7ff','#fff1d3','#819cff','#ffffff']
 const N=['#ff4dd8','#559fff','#ffdbf8','#bc77ff','#61eeff']
 const west=[[570,619],[648,580],[711,513],[761,445],[823,356],[914,291]]
 const east=[[1109,679],[982,647],[890,589],[811,490],[854,391],[914,291]]
 const routeC=[[914,291],[851,264],[792,236],[859,213],[944,197],[1038,182]]
 const routeN=[[914,291],[1022,267],[1122,246],[1152,221],[1106,206],[1057,191]]
 for(const root of [east,west,routeC,routeN]){
  for(let i=0;i<root.length;i++){
   const f=root===east||root===west?sm(0,root.length-1,i):1
   root[i][0]+=f*dx;root[i][1]+=f*dy
  }
 }
 const power=sm(.41,1.837,t)
 const call=bell(x,.174),surge=bell(t-3.435,.181),launch=sm(4.13,5.374,t)
 const gap=(x,y,d)=>{
  const z=sm(424,681,x)*sm(1298,1136,x)
  return (.27+.73*z)*(.38+.62*sm(649,911,y)+.31*sm(321,61,y))
 }
 const A=[[575,615],[487,638],[266,724],[70,730],[-90,686]]
 const B=[[1780,903],[1602,841],[1461,820],[1439,786],[1417,717],[1379,668],[1267,658],[1162,687],[1109,679]]
 sparks(g,B,t*.99+.019,.38,634,N,.92,632,.84)
 sparks(g,[...A].reverse(),t*1.21-.079,.48,392,C,1.12,273,.62)
 // Thread the two roots separately. Acceleration starts after the upbeat.
 for(const [i,[root,road,Hue]]of [[west,routeC,C],[east,routeN,N]].entries()){
  const [xb,yb]=root[0]
  star(g,xb,yb,12+31*bell(t-.754-i*.21,.22)+13*a,.8,Hue[0],t*.27-.13)
  haze(g,xb,yb,118,104,Hue[0],.33*power+.199*call)
  const v=(t-.68-.231*i)/ (2.045-.231*i)
  for(let j=0;j<3;j++){
   const s=v-j*.116+.03*sin(t*3+i)
   const e=sat(s),[X,Y]=point(root,e)
   if(j===0)sparks(g,root,s,.513,802,Hue,1.44-.55*e,535+i,.84)
   else if(s>-.12&&s<1.14){
    needle(g,root,s,.36,Hue[j],1.62-j*.34,.67,(i?1:-1)*(12+j*10),7+j,.95*t+i)
    offshoots(g,root,s,349,500+j*13+i,Hue,.72,.81,.37)
   }
   if(s>0&&s<1.37&&j===0)haze(g,X,Y,251,108,Hue[0],.37*sm(1.37,.91,s),i?.69:-.61)
  }
  const w=(x+.026)*1.23
  if(w>-.023){
   sparks(g,road,w,.7,432,Hue,.89,227+i,.82)
   needle(g,road,w-.219,.51,Hue[0],1.38,.88,6.2,13.48,.36)
   offshoots(g,road,w-.129,192,387+i,Hue,.76,.58,.5)
  }
  const trail=[...root,...road.slice(1)]
  for(let j=0;j<4;j++){
   const q=(x-.394-j*.231)*.868
   needle(g,trail,q,.314,Hue[j],2.8-.53*j,.71,(i?1:-1)*(2+j*2),17.47-j*1.33,t+.61*i)
  }
 }
 g.save();g.translate(dx,dy)
 honey(g,743,584,48,2,2,t-.475,-.59,.76,.754,C)
 honey(g,956,241,22,4,2,x-.08,-.18,.73,.84,N)
 // Thin luminous caustics trapped in the individual panels. They are
 // confined to the bridge and persist after the front has traversed it.
 for(const [i,spans] of [
 [[698,983],[652,758],[667,573],[704,466],[819,379],[918,293]],
 [[1057,903],[971,683],[847,572],[806,504],[839,397],[918,293]]
 ].entries()){
  for(let j=0;j<5;j++){
   const S=j-2
   const path=spans.map(([a,b],k)=>{
    const f=k/5,m=(1-f)*61+7
    return [a+m*S+12*sin(3*k+j+T)*(.07+.33*(1-f)),b+m*.321*S+9*cos(k*.73+j)]
   })
   const h=i?N:C
   const q=(t-.373-.092*j)/1.97
   needle(g,path,q,.48,h[j%3],2.71,.841,-2.6+2*j,13.4,.517*t+j)
   const draw=sm(.94,1.76,t)
   needle(g,path,(t-1.127-.207*j)*.577,1.11,h[(j+3)%5],.93,draw*.81,2.17,18.2,t+j)
   if(q>0&&q<1.12)offshoots(g,path,q,82,i*266+756+j,h,.63,.36,.17)
  }
 }
 // When they agree the two colors make ivory. Fan light out from the
 // crossing through the depth of the cloud bank and into the horizon.
 for(const [j,[x0,y0,K]]of [[914,291,call],[1044,185,surge],[1049,162,launch]].entries()){
  star(g,x0,y0,16+48*K,K*.91,'#fff4ea',.16*t,1.68)
  star(g,x0,y0,9+32*K,K,'#fff8df',.16*t+.73,1.14)
  haze(g,x0,y0,332,128,'#ffbba8',.48*K,-.16);haze(g,x0,y0,621,8,'#fff2d1',.67*K,-.069)
  for(let i=0;i<13;i++){
   let r=roll(i+83+j),h=r*tau+.22*t
   const L=66+r**2*463
   haze(g,x0+cos(h)*L*.48,y0+sin(h)*L*.48,L,1+7*r,'#ffddb4',.19*K,h)
  }
 }
 // The eye travels through the gap, two color trails pull up and right
 // into the next shot. The girls themselves remain completely stationary.
 if(t>3.464){
  const q=(t-3.714)*.669
  const fan1=[[1007,185],[927,190],[819,247],[809,357],[935,413],[1099,373],[1231,236],[1415,144],[1671,174],[1913,341]]
  const fan2=[[1037,185],[1170,185],[1192,210],[1088,316],[929,399],[802,415],[743,336],[812,204],[1006,119],[1305,123],[1551,245],[1764,167]]
  sparks(g,fan1,q,.48,1357,C,1.13+.84*launch,743,.91)
  sparks(g,fan2,q,.45,1462,N,1.04+.84*launch,869,.93)
  haze(g,1235,162,628,84,'#68b4ff',launch*.22,-.31)
 }
 g.restore()
 g.save();g.translate(-dx*.74,-dy*.74)
 pollen(g,T,[1672,941],712,[...C,...N],gap,1.1,.91)
 flakes(g,t+power*.291+launch*.31,174,149,.92,C,gap,1.31,.676)
 g.restore()
}

// A single still from the reverse angle. The arc touches the fingertip
// at (351,473). All nearby glints are timed from that point.
function sparkler(g,{t,T,u,a,x}){
 const src=[351,473],channel=[[-114,670],[22,578],[76,558],[178,550],[198,523],[247,496],[314,477],src]
 const call=[src,[394,294],[517,177],[721,80],[920,-24],[1121,-42],[1377,3],[1617,104],[1808,233]]
 const loop=[src,[204,445],[73,327],[92,183],[217,114],[409,196],[525,307],[614,350],[717,279],[754,142],[867,92]]
 const look=[src,[346,545],[296,680],[316,825],[503,946],[736,975],[1034,925],[1203,865],[1441,861],[1796,667]]
 const K=bell(x-.014,.161),b=sm(.1,.61,t)
 const face=(x,y)=>sm(.81,1.12,Math.hypot((x-1031)/361,(y-407)/271))*sm(.77,1.08,Math.hypot((x-484)/285,(y-702)/282))
 const zap=(line,k,amp,c0,c1,cutoff,long=1.4)=>{
  const n=57,ab=Array.from({length:n+1},(_,i)=>{
   const [x,y]=point(line,i/n),w=i===0||i===n?0:1
   return [x+(roll(k+i*13.4+Math.floor(t*14))-.5)*amp*.31*w,y+(roll(k+i*12.26+Math.floor(t*14))-.5)*amp*w]
  })
  needle(g,ab,cutoff,.75,c0,1.37*long,.72)
  needle(g,ab,cutoff-.009,.62,c1,.8*long,.82,4.5,16,t*3.1)
 }
 sparks(g,channel,t*.942+.114,.45,287,snow,.72,89)
 haze(g,351,473,197+117*K,234,'#fc45e9',b*(.24+.35*K))
 star(g,351,473,29+21*a+81*K,.81,'#ff86fa',.164*x,1.6)
 star(g,351,473,13+59*K,.94,'#ffe3ff',.715-.201*x,.88)
 haze(g,351,473,228+271*K,5.8,'#ff7ddd',.24+.56*K,-.01-.036*x)
 for(let j=0;j<72;j++){
  const ang=tau*j/72+.14*t+roll(j+93)*.15,k=wrap(roll(j*12.992+.31)+.73*t)
  const r=(.14+.89*k*k)*(132+186*K)
  const d=6+19*roll(j+3)*k,A=.88*sin(k*PI)*sm(1.34,.034,abs(x))
  const p=src[0]+r*cos(ang),q=src[1]+r*sin(ang)
  if(q>484&&p>342)continue
  g.save();g.translate(p,q);g.rotate(ang);g.globalCompositeOperation='lighter'
  g.globalAlpha=A;g.fillStyle=vivid[j%5]
  g.beginPath();g.moveTo(-d,0);g.lineTo(0,-1.7);g.lineTo(d*.53,0);g.lineTo(0,1.7);g.fill();g.restore()
  if(j%5===2)star(g,p,q,11,A*.77,vivid[j%5],ang)
 }
 for(const [i,p] of [loop,call,look].entries()){
  const q=(x+.108-i*.14)*(.87+i*.16)
  zap(p,i,9+i*6,vivid[1-i%2],vivid[i%2],q,1.19+.23*i)
  sparks(g,p,q,.44,491,i===1?vivid.slice(1):vivid,1.13+i*.22,71+i,.61)
 }
 for(const [i,[px,py]]of [[1321,143],[1278,251],[1376,746],[1523,860],[1133,330],[1149,361]].entries()){
  const z=bell(t-(i<=3?.384+.302*i:1.414+(i-4)*.07),.16)
  star(g,px,py,(i<=3?7:1.79)+(i<=3?26:6)*z,.23+.56*z,i%2?'#b0ffff':'#ffb3d7',t*.61+.58,.88)
 }
 haze(g,1151,352,74,41,'#ffae74',.11+.23*K,-.26)
 haze(g,1579,719,271,491,'#2475ee',.16+.21*b,.41)
 pollen(g,T,[1672,941],401,vivid,face,1.4,.87,632)
}
export function gemini(g,f){
 const fn=({c00b:nucleate,c01:solitaire,c02:crystal,n01:sparkler,n02b:duet})[f.name]
 if(!fn)return false
 fn(g,f);return true
}
