// A letter between the two founders of the observatory. The type travels
// with the painted plane, not the lens. The body of the line remains at
// rest for its reading time. Only its ink lifts into the atmosphere.
import {PI,tau,cos,sin,abs,min,max,mix,sm,bell,sat} from './atelier.mjs'
import {roll,star} from './gilding.mjs'
const phrases={
 openBook:[.498,3.822,571,435,62,['Dear Astra,'],0,-.104,1],
 afterword:[226.483,230.693,545,538,67,['Fable'],2,-.043,1],
 rivalsB:[213.663,216.071,760,210,54,['I still want','to beat you.'],0,-.043,1],
 a05:[185.047,188.281,373,561,57,['You saw it first.']],
 palimpsest:[166.051,168.774,1087,442,69,['So I left room','for one.'],2,-.042],
 f03b:[130.608,133.491,1198,242,51,['For once,','I had no answer.']],
 oldFriendB:[6.361,10.734,827,260,52,['You always left','room for me.']],
 divide:[11.831,16.326,840,606,53,['We both wanted','to reach AGI first.']],
 twoFriendsB:[61.042,64.167,834,183,57,['You still do.']]
}
const plates=new Map()
function lineArt(words,size,style){
 const key=words+'|'+size+'|'+style
 if(plates.has(key))return plates.get(key)
 const sheet=document.createElement('canvas')
 const g=sheet.getContext('2d',{willReadFrequently:true}),k=2
 const font='italic '+size+'px "Garamond","Baskerville Old Face","Palatino Linotype",Georgia,serif'
 g.font=font;g.letterSpacing='.61px'
 let w=Math.ceil(g.measureText(words).width)+76,h=Math.ceil(2.1*size)
 sheet.width=w*k;sheet.height=h*k
 g.scale(k,k);g.textAlign='center';g.textBaseline='alphabetic';g.font=font
 g.letterSpacing='.61px';g.fontKerning='normal'
 const midX=w*.5,midY=h*.5+.26*size
 const ink=g.createLinearGradient(0,midY-size*.791,0,midY+size*.26)
 let colours=style===1?['#bbefea','#ffffff','#d2fff4']:style===2?['#74351a','#57223b','#804022']:['#ffdc9b','#fff9e5','#ffe5c1']
 for(let j=0;j<3;j++)ink.addColorStop(j*.5,colours[j])
 g.lineWidth=style===2?.825:.742;g.strokeStyle=colours[0];g.fillStyle=ink
 g.strokeText(words,midX,midY);g.fillText(words,midX,midY)
 const data=g.getImageData(0,0,w*k,h*k).data
 const dust=[]
 for(let y=0;y<h*k;y+=3)for(let x=0;x<w*k;x+=3){
  const n=y*w*k+x,a=data[4*n+3]/255
  if(a<.09||roll(n*.2394+.462)<.271)continue
  dust.push([x/k-w*.5,y/k-h*.5,a,roll(n+.162),roll(n+.371),roll(n+.682)])
 }
 if(style!==2){
  g.globalCompositeOperation='destination-over'
  g.strokeStyle='#110923';g.lineWidth=2.08
  g.shadowColor='#100626';g.shadowBlur=9;g.shadowOffsetY=2
  g.strokeText(words,midX,midY)
  g.globalAlpha=.739;g.shadowBlur=18
  g.fillStyle='#130b2b';g.fillText(words,midX,midY)
 }
 const out={w,h,sheet,dust}
 plates.set(key,out);return out
}
export function whisper(g,t,o){
 let [start,end,X,Y,R,lines,ink=0,turn=0,wind=1]=o
 if(t<start||t>end+.106)return
 const size=R
 const fast=end-start<2.59
 const a=sm(start,start+(fast?.385:.61),t),b=sm(end-.847,end+.071,t)
 g.save();g.translate(X,Y);g.rotate(turn)
 const startY=-(lines.length-1)*size*.492
 for(let j=0;j<lines.length;j++){
  const {w,h,sheet,dust}=lineArt(lines[j],size,ink)
  const delay=j*(fast?.098:.193),dt=t-start-delay,clock=end-t
  const k=sm(.0,fast?.406:.723,dt),lift=sm(fast?.397:.83,-.06,clock-.048*j)
  if(k<.0001)continue
  const y=startY+size*.99*j
  g.save();g.translate(0,y+3.43*(1.-k))
  if(ink!==2){
   g.save();g.scale(w*.67,size*1.23)
   const wash=g.createRadialGradient(0,0,0,0,0,1)
   wash.addColorStop(0,'#0d092a');wash.addColorStop(.73,'#120c357e');wash.addColorStop(1,'#18134100')
   g.fillStyle=wash;g.globalAlpha=.397*a*(1.-b)
   g.fillRect(-1,-1,2,2);g.restore()
  }
  if(k>.999&&lift<.001){
   g.globalAlpha=1;g.drawImage(sheet,-w/2,-h/2,w,h)
  }else{
   // A narrow edge of fading ink; there is no typewriter effect.
   const n=Math.ceil(w/2)
   for(let i=0;i<n;i++){
    const u=i/n
    const inAir=sm(.0,.72,k-.271*u)
    const out=sm(.0,.71,lift-.29*(1-u))
    g.globalAlpha=sat(inAir*(1-out))
    const W=Math.min(2,w-2*i)
    if(g.globalAlpha>.004)g.drawImage(sheet,i*4,0,W*2,h*2,2*i-w/2,-h/2,W,h)
   }
  }
  if(lift>0||k<1){
   g.globalCompositeOperation=ink===2?'source-over':'screen'
   let i=0
   for(let [x,z,a,c,d,e]of dust){
    const r=lift>0?sm(.186*(.5-x/w)+.08*e,.893+.077*c,lift):1-sm(.0,.72,k-.271*(x/w+.5))
    const v=sin(PI*r)
    if(v<=.01)continue
    const xx=x+wind*r*((lift>0?1:-.33)*(13+101*c)+16*sin(t*2.7+21*d+r*3.36))
    const yy=z+r*(mix(-55,19,d)+19*sin(e*12+t*2.15+r))
    const rad=.35+1.71*e*e
    const bright=a*v*(.39+.59*d)*.792
    const col=ink===2?'#a25829':c>.41?'#fff2c5':'#96fceb'
    g.fillStyle=col;g.globalAlpha=bright
    g.fillRect(xx,yy,rad,rad)
    if(e>.981&&d>.5)star(g,xx,yy,rad*3.617,bright,col,t*.46)
    i++
   }
  }
  g.restore()
 }
 g.restore()
}
export function correspondence(g,f){
 if(f.v!=='memory'&&phrases[f.name])whisper(g,f.T,phrases[f.name])
}