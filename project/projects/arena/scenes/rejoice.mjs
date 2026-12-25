import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'
import {orbitLines} from './orchestra.mjs'
// Her smile belongs to this accent; an amber reflection moves through the
// emerald pupils. A single unmodified celsheet, two highlights only.
function amused(g,{t,T,x,u,a,camera}){
 const flash=bell(x,.178),lit=sm(-.579,.056,x),gasp=bell(t-.411,.157)
 const eyes=[[687,395],[888,296]]
 const clear=(X,Y,d=0)=>sm(.817,1.159,Math.hypot((X-809)/387,(Y-372)/344))*sm(.61,.971,Math.hypot((X-538)/211,(Y-172)/176))
 for(let i=0;i<2;i++){
  const [X,Y]=eyes[i]
  const close=sm(.079,.682,t)*sm(2.541,1.569,t)
  const v=bell(x+.266-.113*i,.169)+.529*flash
  const R=i?23:13
  haze(g,X,Y,R*1.924,R*1.714,'#ffe478',.221*close+.183*v,-.13)
  star(g,X-3,Y,R*v,v*.82,'#fff8cb',-.27+T*.02)
  // reflected arc sweeps the lower edge of the iris
  const arc=ellipse(X,Y,R*1.04,R*.973,-.221,.01,3.22)
  needle(g,arc,.23+1.12*t,.41,amber[2],1.1,.81*close)
 }
 const feather=[[-168,682],[27,570],[153,485],[228,377],[314,222],[477,91],[586,36],[789,-84]]
 for(let j=0;j<4;j++){
  const k=t*.861+.103-.052*j
  needle(g,feather,k,.457,amber[(j+1)%5],2.36-.399*j,.74,-16+13*j,14.2,t*3.11)
  offshoots(g,feather,k,335,263+j,amber,.866,1.1,.356)
 }
 for(let [X,Y,z] of [[534,64,.43],[503,199,1.19],[410,264,1.23],[668,126,1.368],[820,572,1.499],[1142,829,1.617]]){
  let s=bell(t-z,.129)
  star(g,X,Y,s*(Y>500&&Y<700?6:18),s*.92,Y>600?jade[1]:amber[2],-.16)
 }
 const fold=sm(1.442,2.442,t)
 if(t>1.051){
  const call=[[466,215],[348,246],[145,348],[88,502],[154,683],[361,798],[658,853],[1022,801],[1451,749],[1723,614],[1865,421]]
  let q=(t-1.156)*.668
  for(let j=0;j<4;j++){
   const s=q-.083*j
   needle(g,call,s,.428,jade[j],3.41-j*.719,.942,(7-j*8),9.54+.57*j,2.2*t)
   offshoots(g,call,s,491,277+j,jade,.767,1.17,.332)
  }
  const [X,Y]=point(call,q)
  star(g,X,Y,27+13*fold,lit,jade[1],.174*t)
  haze(g,X,Y,191,87,'#22d9bc',.456*lit,-.372)
  const p=[[-150,389],[61,296],[208,287],[320,327],[419,479],[380,653],[225,739],[16,705],[-69,654]]
  stroke(g,p,q+.139,.632,1.79,.844*lit,jade,383,476)
 }
 haze(g,528,139,241,133,'#35f3bd',flash*.319)
 haze(g,319,328,417,251,'#ffbf75',gasp*.271)
 g.save();g.translate(-camera.x*.92,-camera.y*.73)
 pollen(g,T,[1672,941],542,amber,clear,.86,.867*(1.-fold))
 pollen(g,T,[1672,941],771,jade,clear,-1.34,.86*lit)
 flakes(g,t,476,121,.927*lit,jade,clear,.96,1.43)
 g.restore()
}

export function rejoice(g,f){
 const fn=({a02b:amused})[f.name];if(!fn)return false
 fn(g,f);return true
}