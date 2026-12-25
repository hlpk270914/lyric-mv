import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

// Surface wind is independent from the reflected ripple shader. The
// divergent wakes each carry a different spacing and a different tempo.
export function ripple(g,x,y,r,tilt,T,energy,hue,wide=1,phase=0){
 if(r<1||energy<.018)return
 g.save();g.translate(x,y);g.rotate(tilt)
 g.globalCompositeOperation='screen'
 for(let i=0;i<3;i++){
  const k=r*(1-.164*i)
  const height=k*wide
  for(let v=0;v<58;v++){
   const u=tau*(v/58+.174*i+phase+.003*T)
   const a=roll(v+i*17+.473),glide=.53+.41*sin(T*(1.25+a)*2+v*2+i*32)
   const b=glide*energy*(.31+.57*a)
   if(b<.049)continue
   g.globalAlpha=sat(b);g.strokeStyle=hue[v%hue.length]
   g.beginPath();g.ellipse(0,0,k,height,0,u,u+.096*(.257+1.18*roll(v+.211+i*58)))
   g.lineWidth=(.56+1.432*a)*(i===0?1:.754);g.stroke()
   if(v%11===0&&i===0)star(g,k*cos(u),height*sin(u),9.53,b*.93,hue[2],.25)
  }
 }
 g.restore()
}
function choosing(g,{T,t,x,u,a,camera}){
 const [X,Y]=[833,602]
 const fracture=sm(-.19,.43,x),echo=sm(.56,2.386,x)
 const edge=(x,y)=>sm(.72,1.23,Math.hypot((x-400)/214,(y-333)/229))*sm(.77,1.26,Math.hypot((x-1266)/203,(y-323)/237))
 const bird=[[947,483],[885,395],[717,357],[646,449],[680,512],[786,507],[868,451],[865,377],[811,329],[792,222],[822,134],[841,-46]]
 const z=.046+.444*sm(-.41,1.94,t)+.51*sm(1.385,3.267,t)
 const [bx,by]=point(bird,z)
 const drop=[[848,435],[833,481],[822,531],[X,Y]]
 const q=sm(.845,2.694,t)
 const lift=bell(x,.239)
 const [px,py]=point(drop,q)
 g.save();g.translate(bx,769-(by-430)*.437);g.scale(.765,-.41)
 g.globalAlpha=.3;g.globalCompositeOperation='screen'
 haze(g,0,0,147,48,amber[0],.129*sm(.76,.324,z));g.restore()
 if(by>-70){
  const dim=sm(1.014,.841,z)
  offshoots(g,bird,z,412,611,amber,.71,.94,.456)
  stroke(g,bird,z,.22,1.479,.774,amber,84,356)
  letter(g,bx,by,(129-79*z)*dim,T,{yaw:-.51-1.61*sm(.1,.61,z),flap:.32*cos(4.717*t),tilt:.31*sin(6.136*t),nod:-.236})
 }
 if(t>.81){
  stroke(g,drop,q,.473,1.631,sm(.128,-.152,x),amber,413,246)
  star(g,px,py,14+14*q,sm(.86,1.431,t)*sm(.428,.03,x),'#fffae4',t*.624)
 }
 // Both paths follow the paper reflection as far as the center.
 for(const i of [-1,1]){
  const W=i<0?409:1262,H=i<0?amber:jade
  const A=[[W,767],[W+46*i,744],[W+90*i,715],[W+142*i,623],[W+169*i,546],[W+181*i,462],[W+196*i,404]]
  ripple(g,W,767,15+161*sm(-.21,1.85,t),.004,t,sm(0,.76,t)*sm(2.164,1.078,t)*.74,H,.128)
  ripple(g,W,767,15+248*sm(.59,2.624,x),-.012*i,t,sm(.39,1.058,x)*sm(3.02,1.83,x)*.97,H,.157)
  stroke(g,A,(t-.612)*.741,.324,1.461,.676,H,i+73,297)
  const side=i<0?[[X,Y],[725,636],[627,718],[511,774],[398,778],[229,760],[129,691],[130,531],[165,338],[245,172],[414,111],[594,120],[753,207],[853,261]]:
    [[X,Y],[990,647],[1062,706],[1143,764],[1243,784],[1426,734],[1534,614],[1514,410],[1403,219],[1217,128],[1061,171],[914,218],[850,271]]
  const v=(x+.066+i*.026)*.377
  for(let j=0;j<4;j++){
   const w=v-j*.064,n=.49-.063*j
   if(w<-.07)continue
   needle(g,side,w,n,H[j],j?.921:2.414,j?.71:.934,i*(.655+4.86*j),13.43+2*j,t*.68+j*2.63)
   offshoots(g,side,w,426,196+j+(i+1)*12,H,.81,.848,.29)
   if(j===0){
    const [x,y]=point(side,w)
    haze(g,x,y,153,59,H[0],.427*fracture)
    star(g,x,y,21+9*a,fracture,H[1],.13*T)
   }
  }
 }
 haze(g,X,Y,327,49,'#fff5bf',.448*lift)
 star(g,X,Y,8+26*lift,sm(-.534,-.026,x)*sm(.836,.057,x),'#e1ffed',.12)
 splash(g,X,Y,317,sm(-.061,1.539,x),sm(-.031,.108,x)*sm(1.247,.289,x),[...amber,...jade],1712,152,.174,.131)
 for(let i=0;i<4;i++){
  const k=sm(-.164+i*.142,2.61+i*.24,x)
  ripple(g,X,Y,k*821,-.008,t,sm(0,.091,k)*sm(.93,.516,k),i%2?jade:amber,.208,i*.137)
 }
 if(echo>.08){
  const lift=[[835,757],[840,678],[843,566],[839,442],[851,267],[847,149],[844,-79]]
  stroke(g,lift,(x-.978)*.587,.418,2.78,echo,amber,269,688)
 }
 g.save();g.translate(-camera.x*.642,-camera.y*.432)
 paperWind(g,t,62,154,.513,.76,edge)
 pollen(g,T,[1672,941],583,amber,(x,y)=>edge(x,y)*sm(999,306,x),.76,.74)
 pollen(g,T,[1672,941],589,jade,(x,y)=>edge(x,y)*sm(603,1339,x),-.8,.761)
 g.restore()
}

export function waterLight(g,f){
 const fn=({divide:choosing})[f.name];if(!fn)return false
 fn(g,f);return true
}