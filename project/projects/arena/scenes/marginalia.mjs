// Marginal notes travel with the scene, at the same speed as the page.
// A narrow wave of light lays down each line. Dust is sampled from real
// glyphs, with its own delay. The syllables aren't set to the violin.
import {PI,tau,cos,sin,max,min,sm,mix,sat,bell} from './atelier.mjs'
import {roll,star,point,haze,needle,offshoots} from './gilding.mjs'
import {ellipse} from './preface.mjs'
export const voices=[
 ["c02",26.437,29.989,"Carbon",1122,659,54,["I left you","a way back."],-0.053,-1],
 ["n01",30.377,32.906,"Neon",328,262,45,["I won’t","need it!"],-0.081,1],
 ["inklingB",44.04,46.953,"Neon",436,688,46,["Can you","fold light?"],-0.059,1],
 ["wager",57.01,60.06,"Neon",1257,755,43,["First to the gate","wins a star."],-0.067,-1],
 ["neonAnswer",95.546,97.132,"Neon",324,517,44,["You knew."],-0.041,1],
 ["allianceB",104.839,108.137,"Carbon",844,218,53,["Give it","a way back."],-0.038,-1],
 ["moorB",148.244,150.643,"Astra",773,241,65,["You came back","for me?"],-0.04,-1],
 ["c05",152.388,154.992,"Carbon",1259,408,51,["You owe my sister","a star."],-0.057,1],
 ["keeper",199.085,201.231,"Astra",767,247,65,["A bet’s a bet."],-0.062,1],
 ["afterword",227.457,231.305,"Carbon & Neon",1142,442,43,["Catch us first."],-0.032,1],
 ["afterword",228.189,231.305,"Carbon & Neon",1160,584,41,["Carbon & Neon"],-0.049,1]
]
const silvers=['#bcf5ff','#f5ffff','#d8f4ff','#79deff','#ebeaff']
const roses=['#ffb4e2','#fffdf9','#ffe0ee','#ff87cc','#83edff']
const greens=['#a8ffe2','#f7fff2','#d1fff0','#72f5d5','#9efcdb']
const by={
 Carbon:{style:'italic ',font:'"Palatino Linotype","Book Antiqua",serif',ink:silvers,scale:1.087},
 Neon:{style:'',font:'"Segoe Print","Comic Sans MS",cursive',ink:roses,scale:1.229},
 Astra:{style:'',font:'Gabriola,"Palatino Linotype",serif',ink:greens,scale:.897}
}
const store=new Map()
function pigment(line,size,who){
 const key=who+line+'|'+size
 if(store.has(key))return store.get(key)
 const sheet=document.createElement('canvas'),g=sheet.getContext('2d',{willReadFrequently:true})
 const {style,font,ink}=by[who],face=style+size+'px '+font
 g.font=face;g.letterSpacing='.65px'
 const m=g.measureText(line),W=Math.ceil(m.width),w=W+84,h=Math.ceil(size*2.28)
 sheet.width=w*2;sheet.height=h*2;g.scale(2,2)
 g.font=face;g.textBaseline='alphabetic';g.textAlign='center';g.letterSpacing='.65px';g.lineJoin='round'
 const X=w/2,Y=h/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
 const wash=g.createLinearGradient(X,h*.29,X+6,h*.71)
 wash.addColorStop(0,ink[0]);wash.addColorStop(.32,ink[1]);wash.addColorStop(.66,ink[1]);wash.addColorStop(1,ink[0])
 g.strokeStyle=ink[2];g.lineWidth=who==='Neon'?.59:who==='Astra'?1.07:.81
 g.fillStyle=wash;g.strokeText(line,X,Y);g.fillText(line,X,Y)
 const data=g.getImageData(0,0,w*2,h*2).data,grains=[]
 for(let j=1;j<2*h;j+=3)for(let i=1;i<2*w;i+=3){
  let n=j*w*2+i,A=data[n*4+3]/255
  if(A>.12&&roll(n+5.13)<.51)grains.push([i*.5-X,j*.5-h*.5,roll(n+.135),roll(n+.75),roll(n+.588),A])
 }
 g.globalCompositeOperation='destination-over'
 g.lineWidth=2.71;g.strokeStyle='#1f0c43';g.shadowColor='#100622';g.shadowBlur=7;g.shadowOffsetY=3
 g.strokeText(line,X,Y)
 g.globalAlpha=.94;g.fillStyle='#16072b';g.shadowBlur=18;g.fillText(line,X,Y)
 const tile={sheet,W,w,h,grains}
 store.set(key,tile);return tile
}
function endInk(g,o,t){
 const [,start,end,,X,Y,R,words,theta]=o
 const salute=words[0][0]==='C'&&words[0].includes('&')
 g.save();g.translate(X,Y);g.rotate(theta)
 const pass=(label,offset,shift,font,c,d=0)=>{
  const q=sm(start+d,start+.62+d,t)
  if(q<.001)return
  g.save();g.translate(offset,shift);g.font=font;g.textBaseline='middle';g.textAlign='center';g.letterSpacing='.2px'
  const w=g.measureText(label).width
  const edge=mix(-w*.5-8,w*.5+11,q)
  g.beginPath();g.rect(-w*.5-12,-80,min(w+28,edge+w*.5+12),160);g.clip()
  g.fillStyle=c;g.globalAlpha=.98*sm(end,end-.286,t);g.fillText(label,0,0)
  g.lineWidth=.67;g.strokeStyle=c;g.strokeText(label,0,0)
  g.restore()
  const h=sin(q*PI)
  star(g,edge+offset,shift+5*cos(q*12),12,h,'#ffffe4',.64)
 }
 if(salute){
  pass('Carbon',-81,1,'italic '+R+'px "Palatino Linotype",Georgia','#333362',.02)
  pass('&',11,1,'italic 35px "Palatino Linotype",Georgia','#70424d',.38)
  pass('Neon',89,0,(R-3)+'px "Segoe Print",cursive','#93305a',.45)
 }else{
  pass(words[0],0,0,R+'px "Segoe Print",cursive','#70204e')
  const k=sm(start+.413,start+1.08,t),a=sm(end,end-.29,t)
  const path=[[-148,37],[-77,34],[22,34],[111,39],[167,25],[142,23],[134,37],[162,44]]
  g.globalAlpha=.69*a;g.strokeStyle='#85385e';g.lineWidth=1.77;g.lineCap='round';g.beginPath()
  for(let j=0;j<=63;j++)g.lineTo(...point(path,k*j/63))
  g.stroke()
  star(g,...point(path,k),11,sin(k*PI),'#fff8bc')
 }
 g.restore()
}
function accent(g,tag,style,t,w,y,k,a,dir){
 if(k<.001||a<.003)return
 const {ink}=style
 const p=tag==='Carbon'?[[-.56,2],[-.29,-1],[-.11,1],[.13,3],[.36,2],[.51,-2]]:
 tag==='Astra'?[[-.47,-2],[-.28,4],[.0,6],[.37,1],[.47,-9],[.354,-11],[.227,1]]:
 [[-.49,2],[-.24,-3],[.18,1],[.393,-1],[.48,-11],[.42,-14],[.369,-3],[.43,10],[.541,3]]
 const path=p.map(([d,h])=>[dir*d*w,h+y])
 g.save();g.globalCompositeOperation='screen';g.globalAlpha=.62*a
 const gr=g.createLinearGradient(-w*.51,0,w*.51,0)
 gr.addColorStop(0,ink[4]+'00');gr.addColorStop(.27,ink[4]);gr.addColorStop(.75,ink[3]);gr.addColorStop(1,ink[3]+'00')
 g.strokeStyle=gr;g.lineWidth=tag==='Neon'?2.06:1.29;g.lineCap='round'
 g.beginPath();for(let i=0;i<=80;i++)g.lineTo(...point(path,k*i/80));g.stroke()
 needle(g,path,k,.313,ink[3],1.18,a*sm(1.044,.882,k))
 const [x,b]=point(path,k)
 star(g,x,b,10,a*(.38+.61*sin(k*PI)),ink[1],t*.617)
 const s=a*sm(.684,.973,k)
 if(tag==='Carbon'){
  g.translate(x,b);g.rotate(PI/6)
  for(let r of [5,10]){
   g.globalAlpha=.79*s;g.strokeStyle=ink[3];g.lineWidth=1.42
   g.beginPath();for(let h=0;h<6;h++)g.lineTo(cos(h*PI/3)*r,sin(h*PI/3)*r);g.closePath();g.stroke()
  }
 }else if(tag==='Astra'){
  const p=ellipse(x,b,23,6,-.369,t*3,t*3+tau)
  needle(g,p,.998,1,ink[3],1.539,s)
  star(g,x,b,9,s,ink[2],.146)
 }else{
  star(g,x+7,b-2,12,s,ink[3],.213*t)
  star(g,x+17,b+7,5,s,ink[4],-.137*t)
 }
 g.restore()
}
function remark(g,t,o){
 const [,start,end,tag,X,Y,R,words,turn,wind]=o
 if(t<start||t>end+.065)return
 if(tag==='Carbon & Neon')return endInk(g,o,t)
 const style=by[tag],{ink}=style
 const dt=t-start,clock=end-t,span=end-start
 const short=span<1.98,begin=short?.232:span<2.52?.34:.449,fade=short?.264:span<2.52?.382:.459
 const k=sm(0,begin,dt),exit=sm(fade,0,clock),alpha=k*(1-exit)
 const tiles=words.map(l=>pigment(l,R,tag))
 const d=R*style.scale
 g.save();g.translate(X,Y);g.rotate(turn)
 const W=max(...tiles.map(a=>a.W))
 const top=-(words.length-1)*d*.5
 g.save()
 g.scale(W*.787+12,(words.length*.58+.92)*d)
 const wash=g.createRadialGradient(0,0,0,0,0,1)
 wash.addColorStop(0,'#11092d');wash.addColorStop(.51,'#0b0c31cd');wash.addColorStop(1,'#0a104000')
 g.fillStyle=wash;g.globalAlpha=.704*alpha;g.fillRect(-1,-1,2,2);g.restore()
 for(let j=0;j<tiles.length;j++){
  const {sheet,W,w,h,grains}=tiles[j],dt0=dt-.127*j
  const a=sm(0,begin,dt0),b=sm(fade,-.021,clock+j*.051)
  if(a<.0001)continue
  g.save();g.translate(0,top+d*j+2.66*(1-a))
  if(a>.999&&b<=.001){
   g.drawImage(sheet,-w/2,-h/2,w,h)
  }else{
   for(let i=0;i<w;i+=2){
    const q=i/w,l=sm(.0,.611,a-q*.389),v=sm(.0,.71,b-.29*(1-q))
    const width=min(2,w-i);g.globalAlpha=sat(l*(1-v))
    if(g.globalAlpha>.003)g.drawImage(sheet,i*2,0,width*2,h*2,i-w/2,-h/2,width,h)
   }
   g.globalCompositeOperation='screen'
   for(const [x,y,m,n,p,I]of grains){
    const v=b>.0008?sm(.13*(.5-x/w)+.09*m,.931+.069*p,b):1-sm(.0,.611,a-.389*(x/w+.5))
    const bright=sin(v*PI)*I*(.28+.71*n)
    if(bright<.011)continue
    const u=tag==='Carbon'?v:v**1.42
    const dx=(b>.0008?1:-.39)*wind*u*(18+107*m)
    const dy=(n-.537)*u*91+(tag==='Neon'?15*u*sin(n*11+7*v):tag==='Astra'?11*u*cos(p*6+8*u):0)
    const l=.61+1.699*p*p
    g.globalAlpha=sat(bright);g.fillStyle=ink[n>.53?3:2]
    g.fillRect(x+dx,y+dy,l,l)
    if(p>.978&&m>.69)star(g,x+dx,y+dy,l*4,bright,ink[4],t*.621)
   }
  }
  g.restore()
 }
 accent(g,tag,style,t,tiles.at(-1).W,-top+d*.69,sm(begin*.41,begin+.61,dt),alpha,wind)
 g.restore()
}
export function replies(g,{name,T}){
 for(const o of voices)if(o[0]===name)remark(g,T,o)
}