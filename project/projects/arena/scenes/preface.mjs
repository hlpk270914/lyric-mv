import {PI,tau,deg,sm,cos,sin,abs,sat,max,min,mix,bell,through} from './atelier.mjs'
import {star,needle,offshoots,haze,pollen,roll,point,wrap} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'

// Two dreams on the same page. Motifs attached to the topography
// of openBook, quoted again in the last movement.
const stem=[[963,821],[951,763],[933,706],[916,653],[886,567],[862,492],[817,338],[776,223]]
const sunflower=[[960,762],[894,683],[831,659],[739,679],[615,676],[516,706],[417,701],[390,653],[425,604],[472,626],[443,648]]
const starway=[[963,782],[1001,705],[1096,678],[1142,629],[1201,546],[1174,447],[1158,366]]
const quill=[[244,858],[163,768],[111,691],[54,592],[26,453],[54,346]]
// A genuine polygonal paper plane hinged down the central crease.
function leaf(g,x,y,R,angle,k){
 if(R<.1)return
 g.save();g.translate(x,y);g.rotate(angle)
 g.scale(R,R)
 const n=60
 const P=(a,b)=>[a*(1-.633*k),b*(.56+.24*k)-abs(a)*.53*k]
 for(let i of [-1,1]){
  const base=g.createLinearGradient(0,-n,i*n,-n*.78)
  base.addColorStop(0,i<0?'#e1a361':'#fff9cb')
  base.addColorStop(.67,i<0?'#ffefc2':'#f2c88c')
  base.addColorStop(1,'#fffceb')
  for(let [w,c] of [[1,base],[.91,null],[.862,null]]){
   g.beginPath()
   for(let p of [P(0,-n*w),P(i*n*w,0),P(0,n*w)])g.lineTo(...p)
   g.closePath();g.lineWidth=.77;g.strokeStyle=i<0?'#c9773a':'#df9533'
   if(c){g.fillStyle=c;g.fill()}
   g.stroke()
  }
  for(let j=0;j<7;j++){
   let f=j/6,a=mix(-n*.72,n*.72,f)
   g.fillStyle='#bf713e'
   g.beginPath();g.arc(...P(i*(n*.726-abs(a)),a),1.7,0,tau);g.fill()
  }
 }
 g.restore()
}
export function stroke(g,p,t,len=.42,w=2,al=1,ink=amber,key=51,n=124){
 if(t<0||t>1+len+.21)return
 const [x,y]=point(p,t),q=sm(-.03,.039,t)*sm(1.17,.997,t)
 if(t<1.004&&al>0){
  star(g,x,y,7+11*q,q*al,ink[1],key*.42+t)
  haze(g,x,y,53,49,ink[0],al*q*.64)
 }
 needle(g,p,t,len,ink[3],w*1.93,al*.79)
 needle(g,p,t,len*.66,ink[2],w*.61,al)
 offshoots(g,p,t,n,key,ink,.91*al,.367,.28)
}
export function ellipse(x,y,r,s,a,begin=0,end=tau,n=64){
 const p=[]
 for(let i=0;i<=n;i++){
  const q=mix(begin,end,i/n)
  p.push([x+cos(q)*r*cos(a)-sin(q)*s*sin(a),y+cos(q)*r*sin(a)+sin(q)*s*cos(a)])
 }
 return p
}
export function paperWind(g,t,seed,n,wind=1,strength=1,mask=()=>1,color=amber){
 g.save()
 for(let i=0;i<n;i++){
  const k=seed+i*8.653,z=roll(k+.173)**3,v=(.71+1.82*z)*wind
  const x=wrap(roll(k+.91)+v*.073*t)*1869-96+41*sin(k+t*1.21)
  const y=wrap(roll(k+1.31)-abs(v)*.065*t)*1091-73+21*cos(k+t*1.78)
  const alpha=mask(x,y,z)*strength*(.49+.45*sin(k+t*(2+z*2)))
  if(alpha<.012)continue
  const R=(1.69+12*z)*(.77+.4*roll(k))
  g.save();g.translate(x,y);g.rotate(.8*k+v*t*1.3)
  g.scale(R,R*(.17+.73*abs(sin(k-t*2.1))))
  const c=i%color.length
  g.globalCompositeOperation=i%3?'screen':'source-over';g.globalAlpha=sat(alpha)
  g.fillStyle=color[c];g.beginPath()
  g.moveTo(-1.14,-.12);g.quadraticCurveTo(-.49,-.59,.078,-.514);g.lineTo(1.32,.035);g.lineTo(.06,.34);g.quadraticCurveTo(-.44,.33,-1.14,-.12);g.fill()
  g.fillStyle=i%2?'#fffbee':color[(c+3)%color.length];g.beginPath()
  g.moveTo(-1.08,-.098);g.lineTo(.22,-.048);g.lineTo(1.25,.033);g.lineTo(.09,.32);g.closePath();g.fill()
  g.restore()
 }
 g.restore()
}
function codex(g,{T,t,u,a,x}){
 const h=3.742
 const open=sm(.32,2.9,t),awake=sm(1.64,3.42,t)
 const cot=bell(x,.288),gold=bell(t-1.29,.264)
 const src=[[964,723],[894,546],[671,520],[511,462],[391,319],[587,234],[881,429],[1158,365]]
 const ring=ellipse(1158,362,186,161,-.175,PI*.51,.51*PI+tau)
 const sphere=ellipse(1158,362,185,86,-.19,PI,3*PI)
 const tilt=ellipse(1158,362,166,76,-.8,.61,6.89)
 const exposure=.082+.21*gold+.52*cot
 pollen(g,T,[1672,941],418,amber,(x,y,z)=>sm(.7,1.3,Math.hypot((x-800)/641,(y-432)/338))*.76+.14,.63,1.14)
 stroke(g,stem,(t-.08)*.91,.63,2.51,.86)
 stroke(g,quill,(t-.58)*1.293,.58,1.38,.73)
 stroke(g,sunflower,(t-.36)*.834,.47,3.1,.89)
 stroke(g,starway,(t-.76)*1.03,.57,2.1,.87)
 stroke(g,ring,(t-1.393)*.943,.64,3.2,1)
 stroke(g,sphere,(t-1.721)*1.03,.48,2.1,.93,jade,451)
 stroke(g,tilt,(t-2.157)*1.024,.53,2.4,.97,amber,552)
 // The diagram exhales the marks inscribed on the following pages.
 for(const [j,p] of [[-.1,[396,318]],[.21,[518,354]],[.42,[622,355]],[.61,[717,309]],[.88,[898,342]],[1.11,[1157,366]],[1.43,[1206,536]]]){
  const E=bell(t-1.323-j,.16)
  star(g,p[0],p[1],12+47*E,.88*E,'#fff3c2',.17)
  haze(g,p[0],p[1],123,111,'#ffae59',.68*E)
 }
 let crane=[[1157,366],[1082,369],[971,347],[872,307],[807,226],[868,164],[1032,161],[1190,234],[1390,267],[1586,216],[1847,72]]
 let s=through(t,[[0,0],[2.013,0],[3.19,.22],[3.742,.34],[4.5,.47],[4.93,.574],[5.8167,.967]])[0]
 const [X,Y]=point(crane,s),k=sm(2.09,3.71,t)
 const r=sm(2.216,3.513,t),fold=sm(2.77,3.95,t)
 const hue=sm(4.17,5.74,t)
 g.save();g.globalCompositeOperation='multiply';g.globalAlpha=r*.331
 const S=g.createRadialGradient(X+68,Y+154,0,X+68,Y+154,158)
 S.addColorStop(0,'#632840');S.addColorStop(1,'#82515700')
 g.fillStyle=S;g.fillRect(X-103,Y-9,318,329);g.restore()
 haze(g,1157,366,389,229,'#ff9a35',.21*awake+.15*a)
 haze(g,X,Y,227,199,'#ffb651',.72*r+.31*cot)
 stroke(g,crane,s,.26,1.87,awake,amber,154,682)
 if(t>2.26){
  offshoots(g,crane,s,1583,521,amber,.93,1.614,.28)
  offshoots(g,crane,s-.123,721,522,jade,.62,.681,.16)
  if(fold<.64)leaf(g,X,Y,1.461*sm(2.18,3.214,t)*(1-sm(.31,.65,fold)),-.78+.37*t,fold)
  if(fold>.19)letter(g,X,Y,(311+42*hue)*sm(.19,.68,fold),t,{fold:sm(.21,.87,fold),tilt:-.415+.52*sin(3*t)+.13*fold,nod:-.21+.23*sin(5.16*t),yaw:-.61+.46*sin(3*t),flap:.275*sin(x*7.71),edge:1.47})
  star(g,X,Y,141*cot,cot*.97,'#fff1c1',x*.24,1.6)
  haze(g,X,Y,688,8,'#fff2cb',.87*cot)
  for(let i=0;i<493;i++){
   const q=x+.194*roll(i+.74),d=roll(i*.71+.86),a=roll(i+.42)*tau
   const L=(93+417*d**1.9)*sm(-.14,1.23,q),alt=sm(-.163,.17,q)*sm(1.71,.33,q)
   if(alt<.015)continue
   const x0=822+L*cos(a)+q*39,y0=249+L*sin(a)*.791+q*q*43
   if(i%15===4)star(g,x0,y0,11,alt,amber[i%5],a+q)
   else{
    g.save();g.globalAlpha=alt*.92;g.translate(x0,y0);g.rotate(a)
    g.fillStyle=amber[i%5];g.fillRect(-1,-.94,2.6+8*d,.94+d*.799);g.restore()
   }
  }
 }
 paperWind(g,T,583,81,.57,.71)
}

// The ring is resolved into two half orbits. Astra rotates the outer orbit
// first, then separates the tips of the two arcs to leave one passage.
export function astrolabe(g,o){
 const {T,x,y,r,a=.81,open=0,twist=.37,tilt=.48,key=0,spin=1,n=3,hue=jade,block=0,spread=1,scale=1,dense=1}=o
 if(r<.24||a<.01)return
 const pos=(i,u,inner=0)=>{
  const angle=twist+i*PI/(n+.4)+.23*sin(T*.563+i*.471+key),
    f=Math.cos(T*.613+i*.616+key),depth=tilt+.198*f,S=r*(1-i*.17+inner)
  const v=cos(u)*S,w=sin(u)*S*depth,side=sin(u+angle)>0?1:-1
  const gap=sm(.19,.962,abs(sin(u+angle)))*open
  return [x+v*cos(angle)-w*sin(angle)+spread*open*.089*r*cos(u),
   y+v*sin(angle)+w*cos(angle)+side*spread*r*(.254*open+.463*gap),sin(u)*S*.73]
 }
 g.save()
 const rot=T*spin
 for(let i=0;i<n;i++){
  let hue1=hue[(i+key)%hue.length]||hue[1]
  let angle=twist+i*PI/(n+.4)+.23*sin(T*.563+i*.471+key)
  for(let j=0;j<2;j++){
   let a0=j*PI-angle+.48*open,b0=(j+1)*PI-angle-.48*open
   for(let band=0;band<2;band++){
    const R=band?-.036:0
    const trace=Array.from({length:90},(_,k)=>pos(i,mix(a0,b0,k/89),R))
    g.lineJoin='round';g.lineCap='round';g.globalCompositeOperation='screen'
    for(let [w,z]of (band?[[.704,.47]]:[[14,.071],[5,.151],[1.55,.88]])){
     g.beginPath();let draw=false
     for(const [X,Y,Z]of trace){
      if(block&&Z*block<0){draw=false;continue}
      if(draw)g.lineTo(X,Y);else g.moveTo(X,Y)
      draw=true
     }
     g.strokeStyle=hue1;g.lineWidth=w*scale;g.globalAlpha=sat(z*a);g.stroke()
    }
    if(band===0){
     for(let v=0;v<19;v++){
      let U=(v+.5)/19,h=mix(a0,b0,U),tick=v%3===0
      let [X,Y,Z]=pos(i,h)
      if(block&&Z*block<0)continue
      let [X1,Y1]=pos(i,h,tick?-.068:-.033)
      g.beginPath();g.moveTo(X,Y);g.lineTo(X1,Y1);g.lineWidth=tick?1.12:.92;g.strokeStyle=hue[4];g.globalAlpha=sat(.54*a)
      g.stroke()
     }
     if(open>.12)for(let t of [a0,b0]){
      const [X,Y,Z]=pos(i,t)
      if(!block||Z*block>=0)star(g,X,Y,5.31+10*open,a*open,hue1,angle)
     }
    }
   }
   const count=Math.round((118+i*25)*dense)
   for(let k=0;k<count;k++){
    const q=i*193+k*12.036+j*.442+key,R=roll(q+.52),w=(.41+R*.59)*(i%2?-1:1)
    const u=wrap(roll(q)+rot*(.41+.339*R)*w),h=mix(a0,b0,u)
    const d=(roll(q+.232)-.5)*(.02+.29*roll(q+.623)**3)
    const [X,Y,Z]=pos(i,h,d)
    if(block&&Z*block<0)continue
    const amp=a*sin(u*PI)**.68*(.42+.33*sin(T*3.91+q))
    const radius=(.48+2.33*R**5)*scale
    g.globalAlpha=sat(amp);g.fillStyle=hue[k%hue.length]
    g.beginPath();g.arc(X,Y,radius,0,tau);g.fill()
    if(k%23===5)star(g,X,Y,radius*6,amp,hue1,T*.72)
   }
   const u=wrap(rot*(.54+.17*i)*(j?-1:1)+i*.24+.13*j)
   const [X,Y,Z]=pos(i,mix(a0,b0,u),-.019)
   if(block&&Z*block<0)continue
   const z=sin(u*PI)*a
   haze(g,X,Y,32*scale,32*scale,hue1,z)
   star(g,X,Y,14.3*scale,z,hue[3],.33*rot)
  }
 }
 g.restore()
}
function promise(g,f){
 let {t,x,T,u,a}=f
 const left=[626,644],right=[983,531],line=[[261,961],[416,896],[515,713],[573,600],[618,579],[664,531],[744,475],[819,449],[919,438],[983,465],[968,519]]
 const start=sm(.076,.763,t),open=sm(1.573,3.072,t)*sm(5.94,4.777,t)
 const bird=through(t,[[0,.365],[.93,.393],[1.71,.444],[2.37,.53],[3.01,.681],[3.92,.832],[4.68,.883],[5.352,.99]])[0]
 const [X,Y]=point(line,bird)
 const look=(x,y)=>sm(.7,1.21,Math.hypot((x-399)/239,(y-342)/196))*sm(.69,1.21,Math.hypot((x-1311)/191,(y-331)/195))
 const light=sm(.81,1.82,t)
 const loop={T:t+.622,x:881,y:456,r:179,a:light*.96,open,spin:.67,twist:.817,tilt:.39,n:2,key:2}
 haze(g,858,461,531,259,'#3fa7ac',.096+.214*open)
 astrolabe(g,{...loop,block:-1})
 const guide=[[983,531],[943,561],[848,549],[835,516],[868,472],[951,461],[1069,412]]
 stroke(g,guide,(t-.75)*.671,.59,1.36,.87,jade,273,258)
 stroke(g,guide,(t-2.12)*.539,.39,1.11,.84,jade,576,182)
 const pen=[[366,589],[411,639],[489,688],[552,684],[612,634],[594,582],[653,526],[701,483]]
 stroke(g,pen,t*.635,.67,1.81,.88,amber,148,471)
 stroke(g,line,bird,.35,1.75,start,amber,341,539)
 offshoots(g,line,bird,845,358,amber,.935,.82,.213)
 haze(g,X,Y,213,161,'#ffc060',.321*start+.089*a)
 letter(g,X,Y,142+83*sm(.14,2.58,t)-77*sm(3.31,5.47,t),T,{yaw:-.67+.21*cos(t*1.82),nod:-.21+.11*sin(t*3.3),flap:.341*sin(t*5.32),tilt:-.14*cos(t*3)+.13})
 astrolabe(g,{...loop,block:1})
 for(const [j,[x1,y1]]of [[365,593],[504,182],[410,343],left,right,[1294,311],[1189,187]].entries()){
  const live=j===4?light*.56:j===3?sm(.07,.49,t)*sm(2.89,1.01,t)*.74:0
  const z=live+.71*bell(t-.372-j*.632,.246)
  const size=j===2||j===5?7:j===3||j===4?22:19
  star(g,x1,y1,size*z,z,j<4?'#ffde89':'#a2ffee',T*.393)
  if(j===3||j===4)haze(g,x1,y1,95,73,j===3?'#ffb848':'#46ffd0',z*.531)
 }
 haze(g,831,457,288,122,'#fff4ca',.27*bell(x,.28))
 pollen(g,T,[1672,941],380,amber,look,.68,.81)
 pollen(g,T,[1672,941],175,jade,(x,y)=>look(x,y)*sm(560,988,x),-.741,.7)
 paperWind(g,t,62,89,.71,.66,look)
}

// Independent ringlets with changing inclinations, contours and moving
// pinpoints. Drawn around a fixed four-point negative space.
export function dial(g,x,y,r,angle,spin,t,stroke,alpha,flames=4,n=72){
 if(alpha<.005||r<1)return
 g.save();g.translate(x,y);g.rotate(angle);g.scale(1,spin)
 g.globalCompositeOperation='screen';g.strokeStyle=stroke;g.fillStyle=stroke
 g.globalAlpha=sat(alpha);g.lineWidth=1.04
 g.beginPath();g.arc(0,0,r,0,tau);g.stroke()
 g.lineWidth=.74;g.globalAlpha=sat(.62*alpha)
 g.beginPath();g.arc(0,0,r*.971,0,tau);g.stroke()
 for(let j=0;j<n;j++){
  const a=j/n*tau,c=cos(a),s=sin(a)
  const m=r*(1-(j%6?.027:.083))
  g.beginPath();g.moveTo(c*r,s*r);g.lineTo(c*m,s*m);g.stroke()
  if(j%9===3)star(g,c*r,s*r,r*.021,alpha*.81,stroke,-angle)
 }
 for(let i=0;i<flames;i++){
  const a=t*1.83+i*tau/flames
  const X=r*cos(a),Y=r*sin(a)
  for(const [c,w]of [[.19,7.51],[.53,2.17],[.93,.98]]){
   g.globalAlpha=alpha*c;g.lineWidth=w;g.beginPath();g.arc(0,0,r,a-.42,a);g.stroke()
  }
  star(g,X,Y,7+r*.024,alpha,stroke,.22*t)
 }
 g.restore()
}
export function rays(g,x,y,R,T,density,strength,color,jitter=.03){
 g.save();g.translate(x,y)
 for(let j=0;j<density;j++){
  const u=roll(j+.43),r=R*(.2+.91*u),w=R*(.002+roll(j+3.71)**2*.061),a=j*2.4+T*(.109+sin(j)*jitter)
  const alpha=.041+.171*roll(j+.81)+.072*cos(j*2.13+T*4.3)
  haze(g,r*.69*cos(a),r*.69*sin(a),r,w,color[j%color.length],strength*alpha,a)
 }
 g.restore()
}
export function splash(g,x,y,R,u,opacity,colors,n=734,seed=65,ratio=1,twist=.27){
 if(u<-.09||u>1.35)return
 const k=sat(u),col=n
 g.save();g.globalCompositeOperation='lighter'
 for(let i=0;i<n;i++){
  const j=seed+i*361.38,v=roll(j+.2),z=roll(j+.47),hue=colors[i%colors.length]
  const t=(u+.1*v)/(.43+.73*z),b=sin(PI*sat(t))*opacity
  if(b<.01)continue
  const a=roll(j+1.24)*tau+t*twist*(.61+v*1.937),r=R*(.29+.81*roll(j+.88))*(1-(1-sat(t))**2.38)
  const X=x+r*cos(a),Y=y+r*sin(a)*ratio,sz=(.58+2.36*v*v)*(.56+.43*z)
  g.save();g.translate(X,Y);g.rotate(a+.07*twist)
  g.globalAlpha=sat(b*(.22+.73*z));g.fillStyle=hue
  g.beginPath();g.moveTo(-sz*(2.1+6.34*(1-t)),0);g.lineTo(0,-sz*.58);g.lineTo(1.71*sz,0);g.lineTo(0,.67*sz);g.fill()
  g.restore()
  if(i%23===9)star(g,X,Y,sz*5.171,b*.87,hue,a+.47)
 }
 g.restore()
}

const ice=['#8adeff','#c8c6ff','#fff9ff','#83b4ff','#ffdfc2']
const neon=['#ff88e7','#6ffaff','#a2afff','#ff66d2','#ffffff']
const white=['#f9f2b0','#ffd88d','#fff5dc','#a9dfff','#f8fcff']
export function irisStar(g,x,y,r,angle,hue,alpha=1,stretch=1){
 if(alpha<.005||r<.42)return
 g.save();g.translate(x,y);g.rotate(angle);g.scale(1,stretch)
 g.globalCompositeOperation='screen';g.strokeStyle=hue
 for(let [w,q] of [[21,.08],[7,.193],[1.61,1]]){
  g.lineWidth=w;g.globalAlpha=sat(alpha*q)
  g.beginPath()
  for(let i=0;i<=160;i++){
   let t=tau*i/160
   g.lineTo(r*cos(t)**3,r*sin(t)**3)
  }
  g.stroke()
 }
 g.restore()
}
function ringDust(g,T,x,y,r,amp,n,hue,spin=.47,ellipticity=.97,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.globalCompositeOperation='screen'
 for(let j=0;j<n;j++){
  let k=831+j*84.527,z=roll(k+.3),a=roll(k+.7)*tau+T*spin*(1+.338*roll(k+.417)),d=r*(.471+.418*roll(k+4)+.143*sin(T*.57+k)),R=(.27+2.21*z*z*z)*amp
  if(R<.05)continue
  const X=d*cos(a),Y=d*sin(a)*ellipticity
  g.fillStyle=hue[j%hue.length];g.globalAlpha=sat(amp*(.271+.537*sin(T*2.74+k)**2))
  g.beginPath();g.arc(X,Y,R,0,tau);g.fill()
  if(j%31===4)star(g,X,Y,R*8,amp*z,hue[j%hue.length],k-a,1.22)
 }
 g.restore()
}
function stadium(g,{t,T,a,u,x}){
 const focus=sm(1.81,3.13,t),b=bell(x,.27),awake=sm(2.73,4.06,t),turn=sm(2.24,4.17,t),far=sm(4.37,5.371,t)
 const cx=837,cy=296,r=164
 // Four platforms answer the orbit. The ripples share the index and
 // clock of the trail that originates on that platform.
 const axis=[
  [[316,595],[236,399],[385,297],[553,288],[699,376],[822,324]],
  [[605,602],[634,519],[573,421],[593,243],[771,204],[829,273]],
  [[1066,603],[1166,458],[1261,362],[1072,166],[929,174],[855,282]],
  [[1354,594],[1471,398],[1326,274],[1117,274],[997,350],[860,308]]
 ]
 for(let j=0;j<4;j++){
  let path=axis[j],hue=[ice,neon,amber,jade][j],p=path[0]
  let delay=.33+[0,.92,.46,1.28][j],v=(t-delay)/(3.067-delay)
  const rise=sm(-.1,.26,t-delay),q=bell(t-delay,.326)
  if(rise>.001){
   star(g,...p,15+q*43+a*11,rise,hue[1],t*.393,.91)
   haze(g,p[0],p[1],143,82,hue[0],.48*q+.271*rise)
   for(let k=0;k<3;k++){
    const s=wrap((t-delay)*.571+.31*k)
    const ring=ellipse(p[0],p[1]+37,113+181*s,14+19*s,.007)
    for(let f=0;f<8;f++){
     const m=(f+.85)/8
     needle(g,ring,m,.098,hue[(k+f)%5],1.19,.69*rise*(1-s))
    }
   }
   for(let f=0;f<64;f++){
    const k=f*.42+17*j,q=wrap(t*.27+k),px=p[0]+sin(t+32*k)*(71+24*q),py=p[1]+93+211*q
    const alpha=.471*rise*sm(1,.031,q)*(.61+.39*sin(t*6+k*33))
    haze(g,px,py,37*roll(k)+3,3.31,hue[f%5],alpha,0)
   }
  }
  stroke(g,path,v,.449,2.31,.96,hue,145+j*25,676)
  for(let k=0;k<3;k++){
   const z=v-.02*k
   needle(g,path,z,.65,hue[k],1.39,.72,11+8*k,8+k,2*t+j)
   offshoots(g,path,z,419,113+23*j+5*k,hue,.85,.94,.26)
  }
  const [X,Y]=point(path,v)
  if(v>0&&v<1)haze(g,X,Y,114,94,hue[1],.47*sin(v*PI))
 }
 // From a flat engraving to the open sky
 for(let i=0;i<3;i++){
  let a=t*.217+turn*1.72+i*2.09
  let R=(147+i*28)*(.783+.217*focus)+118*sm(.28,1.82,x)*i*.45
  dial(g,cx,cy,R,a,.64+.281*cos(a*1.73+i),T*.71,white[i],sm(.74,2.67,t)*(.67-.34*far)*sm(2.33,1.06,x),3+i,64)
 }
 const shadows=sm(.64,1.97,t)*(.52+.28*awake)
 ringDust(g,T,cx,cy,r*1.57,shadows,1041,white)
 ringDust(g,T,cx,cy,r*2.16,shadows*.86,756,ice,-.361,.64,.32)
 irisStar(g,cx,cy,63,0,'#fffade',.296+focus*.61)
 irisStar(g,cx,cy,64+369*sm(-.13,1.85,x),0,'#fff4d6',.73*sm(-.15,.03,x)*sm(1.43,.14,x))
 star(g,cx,cy,34*b,b,'#fff9c1',.11,.98)
 rays(g,cx,cy,389,t,45,b*.76+.31*awake,white)
 haze(g,cx,cy,706,14,'#f9c466',b*.43)
 splash(g,cx,cy,649,(x+.04)/1.66,.86,white,1659,212,.82,.057)
 for(let i=0;i<4;i++){
  let p=axis[i],H=[ice,neon,amber,jade][i]
  const v=(x-.05*i)*.75,k=(t-4.17)*1.208
  needle(g,[...p].reverse(),v,.73,H[2],1.41,.92)
  if(i===0){
   let leave=[[838,297],[739,226],[644,255],[628,334],[711,396],[822,441],[912,469]]
   stroke(g,leave,k,.336,2.31,far,H,31,544)
   haze(g,cx,cy,191,141,H[0],far*.24)
  }
 }
 for(let [j,p]of [[316,595],[605,602],[1066,603],[1354,594],[838,562],[834,144],[1013,296],[837,44],[658,296]].entries()){
  const z=bell((t*.738+j*.178)%2-.33,.26)
  star(g,p[0],p[1],14+32*z,z*.77,'#ffe7ad',.31*T+j)
 }
 pollen(g,T,[1672,941],536,white,(_,y)=>sm(788,535,y),.57,.78,252)
 paperWind(g,t,718,114,.91,.87,(x,y,z)=>sm(809,618,y)*(z*.71+.42))
}

export function preface(g,f){const fn=({openBook:codex,oldFriendB:promise,eyes:stadium})[f.name];if(!fn)return false;fn(g,f);return true}