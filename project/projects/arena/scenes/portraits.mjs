import {features,buildFace} from './mandible.mjs'
import {T,S,sin,cos,abs,sqrt,max,min,exp,tau,PI,sm,mix,sat,through,blend,ball,group,rot,gridGeo,geo,skin,material,canvas,lightGold,pipe,prism} from './atelier.mjs'
const irisSets=[
 ['#480d36','#91205c','#de307e','#ff88b4','#ffe3ec'],
 ['#502438','#885028','#f3a634','#ffdc62','#fff6ae'],
 ['#3d1712','#67301c','#cd702d','#fbab57','#ffe2a1'],
 ['#122c33','#31635e','#7ba969','#b4dd80','#f3fcb5']
]
const faceProfiles=[
 // Half-width across cheekbones, eye line to chin, depth, orbital offset
 [7.998,7.731,8.36,3.963,2.205,1.62,.036,1.429,1.201],
 [8.04,7.847,8.39,3.974,2.21,1.69,.061,1.43,1.205],
 [7.965,8.37,8.48,3.924,2.276,1.213,.048,1.17,1.104],
 [7.96,8.173,8.35,3.928,2.067,1.41,.015,1.342,1.186]
]
export function portrait(head,id){
 const [w,jaw,d,space,width,open,tilt,ry,rx]=faceProfiles[id],twin=id<2,scribe=id===2
 const shades=['#703e79','#6f3985','#924d28','#899282']
 const [g,tex]=canvas(1024,1024)
 tex.generateMipmaps=true
 // Facial rings are keyed in the orbit-to-chin frame. The z value of
 // the widest point moves forward through the cheek and mandibular arc.
 // Columns are height, right contour, back, front and malar plane.
 const outlines=[
  [
   [-1,.004,6.65,6.67,6.66],[-.995,.24,6.19,6.842,6.56],
   [-.969,.77,4.67,7.16,6.08],[-.91,1.76,2.62,7.29,5.84],
   [-.81,3.24,.47,7.42,5.06],[-.692,4.53,-2.16,7.643,4.29],
   [-.594,5.294,-4.81,7.847,3.61],[-.451,5.92,-6.49,8.12,2.99],
   [-.296,6.419,-7.77,8.249,2.49],[-.14,6.99,-8.73,d-.014,1.76],
   [.08,7.58,-9.31,d+.087,.68]
  ],[
   [-1,.006,6.54,6.57,6.56],[-.991,.326,5.83,6.94,6.41],
   [-.956,1.052,4.15,7.19,6.03],[-.884,2.34,2.07,7.29,5.77],
   [-.788,3.69,-.29,7.495,5.11],[-.696,4.616,-2.16,7.68,4.48],
   [-.612,5.289,-4.25,7.891,3.83],[-.49,5.98,-6.11,8.126,3.31],
   [-.311,6.62,-7.67,8.29,2.64],[-.161,7.07,-8.68,d-.015,1.85],
   [.08,7.61,-9.25,d+.104,.72]
  ],[
   [-1,.004,6.68,6.71,6.69],[-.995,.224,6.07,6.908,6.58],
   [-.963,.861,4.74,7.18,6.23],[-.893,2.009,2.27,7.347,5.81],
   [-.789,3.36,.14,7.59,5.22],[-.674,4.503,-2.84,7.803,4.46],
   [-.553,5.22,-5.12,7.986,3.87],[-.417,5.768,-6.98,8.154,3.12],
   [-.268,6.236,-8.12,8.328,2.24],[-.12,6.923,-8.86,d-.022,1.52],
   [.08,7.612,-9.38,d+.077,.65]
  ],[
   [-1,.003,6.604,6.625,6.617],[-.989,.39,5.96,6.932,6.46],
   [-.956,1.177,4.51,7.174,6.07],[-.89,2.339,2.16,7.264,5.72],
   [-.815,3.436,.35,7.436,5.09],[-.709,4.5,-2.096,7.654,4.51],
   [-.591,5.303,-4.69,7.89,3.846],[-.452,5.87,-6.51,8.115,3.17],
   [-.279,6.407,-7.86,8.217,2.46],[-.121,6.891,-8.7,d-.012,1.71],
   [.081,7.518,-9.18,d+.071,.74]
  ]
 ]
 const profile=[...outlines[id],[.32,w*1.014,-9.829,d+.153,.06],[.63,w*1.008,-9.49,d-.077,-.365],[.936,w*.91,-8.29,d-.81,-.42],[1.2,w*.735,-6.34,d-2.48,-.61],[12.35/jaw,.005,-.57,-.55,-.56]]
 const {mesh,articulate}=buildFace(head,id,profile,d,tex)
 const [chin,tipY,peak,lip,pout,restWidth]=features[id]
 const path=(d,c,w=0)=>{const p=new Path2D(d);if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}}
 const ellipse=(x,y,a,b,c,ang=0)=>{g.beginPath();g.ellipse(x,y,a,b,ang,0,tau);g.fillStyle=c;g.fill()}
 const grad=(a,b,list)=>{const h=g.createLinearGradient(0,a,0,b);list.forEach((c,i)=>h.addColorStop(i/(list.length-1),c));return h}
 function glow(x,y,rx,ry,c){
  g.save();g.translate(x,y);g.scale(rx,ry);const h=g.createRadialGradient(0,0,0,0,0,1);h.addColorStop(0,c);h.addColorStop(1,c.slice(0,7)+'00');ellipse(0,0,1,1,h);g.restore()
 }
 const star=(x,y,s,c)=>{g.save();g.translate(x,y);g.scale(s,s);path('M0 -1 Q.1 -.1 .88 0 Q.1 .1 0 1 Q-.1 .1 -.88 0 Q-.1 -.1 0 -1',c);g.restore()}
 function jewel(index,rx,ry,side,alert){
  // A narrow oval core, the dark reflection above it and bright caustic
  // at the lower rim are all clipped by the moving eyelid.
  const P=irisSets[index],w=rx*(1-.064*alert),h=ry*(1-.059*alert)
  g.save();g.scale(w,h)
  ellipse(0,0,1.046,1.051,grad(-1,1,[P[0],P[0],P[1],P[0]+'b0',P[1]+'ca']))
  ellipse(0,0,.954,.968,grad(-.85,.96,P))
  g.save();g.clip(new Path2D('M-.956 0 A.956 .966 0 1 0 .956 0 A.956 .966 0 1 0 -.956 0'))
  glow(0,.68,1.04,.76,P[4]+'df')
  for(let j=0;j<36;j++){
    const t=tau*j/36,v=.53+.27*sin(63.51*j)
    const x=sin(t),y=cos(t)
    path('M'+x*v+' '+y*v+'L'+(.96*x)+' '+(.91*y),j%2?P[1]+'35':P[4]+'4d',j%3?.012:.028)
  }
  path('M-1.1 .26 Q-.71 -.29 -.12 -.12 Q.31 -.37 1.1 .11L1.1 -1.1L-1.1 -1.1Z',grad(-1,.26,[P[0]+'fc',P[0]+'d1',P[0]+'94',P[1]+'31']))
  path('M-1.05 -.4Q-.7 -.09 -.32 -.22Q.39 -.51 1.05 .08L1 -1.1L-1 -1Z',grad(-1,.07,[P[0]+'fc',P[0]+'7a',P[1]+'3a']))
  const pupil=index===3?.188:index===2?.166:.19
  glow(.012,.014,.376,.557,P[0]+'91')
  ellipse(.005,.001,pupil*1.17,.316,P[1]+'96',.07)
  ellipse(0,-.011,pupil,.243,grad(-.24,.28,[P[0],P[0],P[0]+'99']),.073)
  ellipse(-.01,-.04,.093,.137,'#261730b6')
  ellipse(.01,.21,.042,.087,P[2]+'9c')
  path('M-.9 .3Q-.57 .95 .1 .89Q.74 .78 .91 .29Q.74 .99 .03 .994Q-.79 .95 -.9 .3',P[3])
  glow(.018,.76,.71,.32,P[4]+'d8')
  glow(-.72,.46,.29,.35,P[3]+'cc')
  glow(.71,.51,.21,.32,P[3]+'e8')
  for(let [x,y,d] of [[-.62,.61,.041],[-.45,.44,.064],[.21,.56,.038],[.67,.29,.048],[.48,.62,.089],[-.12,.83,.052],[-.75,-.17,.06]]){
    ellipse(x,y,d,d*1.14,'#fff9c998')
  }
  g.restore()
  const s=side
  glow(s*-.19,-.51,.356,.32,'#fff4ecba')
  ellipse(-s*.211,-.511,.155,.129,'#fffcfe',s*-.35)
  ellipse(-s*.318,-.56,.073,.098,'#ffffff')
  ellipse(-s*.868,.008,.161,.056,'#fff9f6',-.095)
  ellipse(s*.771,.04,.064,.058,'#fffefd')
  ellipse(s*.547,.454,.068,.064,'#fffdfc')
  star(-s*.674,.252,.093,'#fff6e4')
  star(.41,.58,.124,'#fffcec')
  if(index===3){ellipse(-.61,-.182,.075,.078,'#fffff5');ellipse(.64,-.214,.086,.105,'#fffde8c9')}
  g.restore()
 }
 let memo=''
 function update({blink=0,gaze=0,up=0,smile=.35,mouth=0,arch=0,tense=0,wide=0,wink=0}={}){
  const key=[blink,gaze,up,smile,mouth,arch,tense,wide,wink].map(a=>Math.round(a*128)).join()
  if(key===memo)return;memo=key
  g.resetTransform();g.fillStyle=scribe?'#ffe6da':id===3?'#ffe5dd':'#ffe0da';g.fillRect(0,0,1024,1024);g.translate(512,512);g.scale(51.2,51.2)
  g.lineCap=g.lineJoin='round'
  g.fillStyle=grad(-7,2,['#ab415039','#dd7c7333','#f0777700']);g.fillRect(-8.9,-10,17.8,15)
  glow(.31,2.71,3.84,3.15,scribe?'#fffcf45a':'#fffff747')
  glow(-.21,5.87,2.64,1.52,'#fff5e963')
  for(const s of S){
   const index=twin?(s<0?0:1):id,A=id===3,N=id===1
   const close=sm(0,1,sat(blink+(s===-1?wink:0)))
   const shut=1-close
   const o=shut*(1+.206*wide-.093*tense-(N?.058:.062)*smile)
   const dark=scribe?'#321410':A?'#4c2b26':'#471529',brown=scribe?'#7a3320':A?'#73453c':'#8a3648'
   const brow=shades[id]
   g.save();g.scale(s,1);g.translate(space,0)
   glow(.55,1.89,3.98,2.04,N?'#f6798c70':scribe?'#e689703c':A?'#fa8c8943':'#fa829450')
   glow(.72,1.67,2.41,.94,N?'#ee767859':'#e8817836')
   glow(.63,1.21,1.74,.28,'#ffb4a456')
   for(let j=0;j<7;j++){
    const t=1.73+.1*cos(j*1.73)
    path('M'+(.09+j*.274)+' '+t+'l-.19 '+(.34+.14*sin(j*.71)),twin?'#d8737a5a':'#da7e6e29',.034)
   }
   g.save();g.translate(0,-(scribe?3.36:A?3.286:3.709)-arch*.61+.061*s+.11*tense)
   g.rotate(-tense*.16+arch*.092+(scribe?.068:A?.086:.026)-.043*Math.max(0,s*gaze));g.scale(1,scribe?.59:A?.631:.715)
   path('M-2.37 .32Q-.98 -.87 1.02 -.39Q1.83 -.18 2.69 .43Q1.73 -.07 .56 -.2Q-1.29 -.41 -2.08 .368Q-2.39 .57 -2.37 .32',brow)
   path('M-1.96 .193Q-.74 -.68 1.38 -.245',brow+'a7',.049);g.restore()
   g.rotate(-tilt-.113*tense+.048*arch)
   g.scale(width/2.25,1)
   const low=(scribe?.85:A?1.046:1.101)*o,high=-(scribe?.866:A?1.135:N?1.291:1.188)*o
   const inner=(scribe?.097:A?.151:.133)*o,outer=(scribe?-.168:A?.018:-.072)*o
   const shutY=mix(.681,-.49,sm(.36,.75,smile))*close,shutB=mix(.109,.235,sm(.36,.75,smile))*close
   const cp1=high*(scribe?1.118:A?1.324:1.242),cp2=high*(scribe?1.417:A?1.37:1.342)
   const a=inner+shutB,bb=outer+shutB,h1=cp1+shutY,h2=cp2+shutY
   const top='M-2.17 '+a+' C-1.22 '+h1+' 1.26 '+h2+' 2.04 '+bb
   const d=top+' Q1.97 '+(bb+.37*o)+' 1.53 '+(low*.803+shutY)+' Q.27 '+(low*1.344+shutY)+' -1.28 '+(low*.772+shutY)+' Q-1.89 '+(a+.366*o)+' -2.17 '+a+'Z'
   glow(.04,high-.18,2.56,.91,scribe?'#88352579':'#ac496a56')
   glow(1.47,high+.18,1.27,.64,'#fe92934d')
   if(shut>.041){
    if(close>.80)g.globalAlpha=sm(.96,.80,close)
    const aperture=new Path2D(d)
    g.save();g.clip(aperture)
    g.fillStyle=grad(high*.965,low*.87,[scribe?'#966451':'#956978','#e8d8e1','#fffaf9','#fffdfa','#fffefd'])
    g.fillRect(-4,-3.94,8,7.99)
    g.save()
    g.translate(-(A?.19:scribe?.143:.14)+gaze*s*.672,(scribe?-.011:-.051)-up*.557)
    g.rotate(tilt+.138*tense-.056*arch)
    jewel(index,rx,ry,s,wide)
    g.restore()
    path(top,scribe?'#4b190f5b':'#4d11315a',.33)
    path(top,'#450d203f',.6)
    g.restore()
    // Thin, discontinuous lower lashes with a light tear line.
    const y=low+shutY
    path('M-1.14 '+(y-.12)+'Q.02 '+(y+.158)+' 1.34 '+(y-.06)+'Q1.067 '+(y+.055)+' .48 '+(y+.019)+'Q-.21 '+(y-.007)+' -1.14 '+(y-.12),brown+'9e')
    path('M1.01 '+(y-.022)+'q.271 -.021 .45 -.149l-.18 .171Z',brown)
    path('M1.174 '+(y-.04)+'q.149 .116 .246 .054l-.083 .102',brown+'a4')
    ellipse(.78,y+.163,.117,.034,'#fffbf3')
   }
   // A bent upper line ending in an outward stroke, not a ring around the eye.
   g.globalAlpha=1
   const rise=(scribe?.497:A?.324:.401)*(.65+.35*shut)
   const edge=bb-.128*shut
   const sweep=(A?.268:scribe?.537:.412)*shut
   const lash=top+' Q2.029 '+(bb+.216*shut)+' 1.691 '+(bb+.689*shut)+' C1.914 '+(bb+.41*shut)+' 2.199 '+(bb-.101*shut)+' '+(2.153+sweep)+' '+(edge-.286*shut)+' Q2.13 '+(edge-.129*shut)+' 1.698 '+(edge-.491*shut)+' C.76 '+(h2-rise*1.08)+' -1.007 '+(h1-rise*.826)+' -2.17 '+a+'Z'
   path(lash,grad(high-.53,bb+.493,[brown,dark,dark,scribe?'#642618':'#77212c']))
   path(top,dark,.082)
   path('M-1.62 '+(a-.08)+' Q-.531 '+(high*1.77+shutY)+' 1.73 '+(edge-.37*shut),brown+'51',.064)
   path('M-2.23 '+(a+.142)+'Q-1.83 '+(a-.428)+' -1.22 '+(high*.74+shutY-.131)+'Q-1.96 '+(a-.155)+' -2.23 '+(a+.142),brown+'ca')
   if(close>.66){
    g.save();g.globalAlpha=sm(.66,.948,close)
    path('M1.29 '+(bb-.063)+' Q1.87 '+(bb+.01)+' 2.27 '+(bb-.41)+' Q2.07 '+(bb+.04)+' 1.67 '+(bb+.14)+' Z',dark)
    path('M-.94 '+(shutY-.31)+'q1.19 -.26 2.41 .037',brown+'66',.046)
    g.restore()
   }
   if(close<.944){
    g.save();g.globalAlpha=sm(.94,.6,close)
    const y=high+shutY
    path('M-2.22 '+(a-.43)+' Q-.84 '+(y*1.31-.84)+' .968 '+(y-.494),brown+'9a',.055)
    path('M-1.98 '+(a-.571)+'Q-.56 '+(y*1.53-.816)+' 1.37 '+(y-.49),brown+'50',.042)
    path('M-1.31 '+(y*.69-.18)+' Q-.22 '+(y*1.37-.15)+' 1.52 '+(y*.81-.29),brown+'a0',.067)
    path('M.517 '+(y-.173)+' Q.995 '+(y-.151)+' 1.437 '+(y-.476)+' Q1.361 '+(y-.181)+' 1.102 '+(y+.029),dark)
    path('M1.17 '+(y*.784-.123)+' Q1.798 '+(y*.912-.096)+' 2.194 '+(y*.858-.256)+' Q1.993 '+(y*.817-.015)+' 1.673 '+(y*.719+.084),dark)
    path('M1.774 '+(edge-.224)+' Q2.137 '+(edge-.195)+' 2.591 '+(edge-.528)+' Q2.284 '+(edge-.157)+' 2.015 '+(edge-.031),dark)
    for(let i=0;i<(A?6:4);i++){
     const x=.557+i*.213,t=x*x*.206-.218
     path('M'+x+' '+(y+t)+' q.177 -.021 .301 '+(-.124-.095*sin(i*1.3))+' q-.062 .201 -.228 .319',dark+'e8')
    }
    for(const k of [0,1,2])ellipse(-.08+.316*k,y-.095+.041*k,k===1?.111:.042,.021,'#ffedce8e',.106)
    g.restore()
   }
   g.restore()
  }
  const noseY=tipY-(scribe?.159:twin?.291:.207)
  g.save();g.translate(0,noseY)
  glow(.01,.16,.77,.51,'#e4816c38')
  if(scribe)path('M-.116 -.03Q-.298 .37 -.118 .614Q-.045 .778 -.026 .57Q-.107 .258 -.116 -.03','#bb705e94')
  else path('M-.17 .13 Q-.12 .45 -.014 .43 L.031 .12Z','#ac655581')
  glow(-.03,-.07,.52,.44,'#fff8ed91')
  path(scribe?'M-.116 -.048L-.068 -.292Q.1 -.197 .232 -.021Q-.063 .099 -.116 .25Z':'M-.099 -.003Q-.067 -.227 .041 -.197Q.14 -.161 .178 -.006Q.026 .081 -.082 .179Z','#fffcf3')
  g.restore()
  const part=sm(.006,.887,mouth)
  const breadth=restWidth+.079*smile+.229*part-.174*tense
  articulate(breadth,smile,mouth)
  g.save()
  g.translate(0,lip);g.scale(1.322,1)
  const lipTone=scribe?'#9e4737':id===3?'#9d534f':'#9b4652'
  glow(-.01,.097,1.159,.593,scribe?'#d9644528':'#ed627522')
  const ratio=mix(.034/.682,1,sm(.017,.493,mouth))
  g.save();g.scale(1,ratio)
  const cut=new Path2D('M-.99 -.05 Q-.968 -.595 -.82 -.651 Q.01 -.738 .83 -.642 Q.972 -.551 .99 -.029 Q.974 .633 .803 .665 Q.064 .741 -.79 .672 Q-.96 .649 -.99 -.05Z')
  g.save();g.clip(cut)
  g.fillStyle=grad(-.703,.694,[lipTone,'#9f394b','#cc535e','#ef797a'])
  if(mouth<=.113){g.fillStyle=lipTone;g.globalAlpha=(id===2?.45:.31)+(id===2?.55:.69)*sm(.02,.113,mouth)}
  g.fillRect(-1,-.82,2,1.74)
  if(mouth>.068){
    g.globalAlpha=sm(.058,.334,mouth)
    ellipse(.049,.688,.799,.946,grad(-.56,.76,['#eb7276','#f88f90','#ffa4a4']))
    glow(.16,.477,.77,.524,'#ffa6a7d3')
    path('M-.99 -.761 L.95 -.738 L.844 -.434 Q.014 -.534 -.864 -.476Z','#fff5f2')
    if(id===1)path('M.51 -.554Q.532 -.21 .714 -.377L.746 -.626Z','#fffef6')
    path('M-.93 -.625 Q-.233 -.66 .911 -.621','#84353f',.054)
  }
  g.restore()
  g.restore()
  if(mouth<.27){
    g.globalAlpha=1-sm(.068,.269,mouth)
    const thin=g.createLinearGradient(-.971,0,.971,0)
    const quill=scribe?'#81312a':id===3?'#85303b':'#983c4d'
    for(const [a,c] of [[0,'fd'],[.071,'c7'],[.238,scribe?'b1':'78'],[.471,'20'],[.622,'5a'],[.911,'d9'],[1,'ff']])thin.addColorStop(a,quill+c)
    path('M-.993 -.007 Q-.881 .019 -.665 .012 Q-.264 .004 -.132 .008 M.086 .006 Q.277 .021 .545 .012 Q.877 .018 .979 -.006',thin,scribe?.05:.043)
    ellipse(-.058,-.006,.124,.041,'#ffe8db87')
    // Darkest pressure at the corners, especially in Astra’s smaller smile.
    for(const side of [-1,1]){
      g.save();g.scale(side,1)
      glow(.873,.033,.226,.156,lipTone+'42')
      path('M.706 .009 Q.896 -.001 .938 -.049 Q1.031 -.101 .983 .012 Q.957 .096 .706 .009',quill+'c2')
      ellipse(.943,.006,id===3?.048:.033,id===3?.051:.043,quill+'bb',-.48)
      g.restore()
    }
    glow(-.027,.243,.63,.168,'#fffaf0b7')
    ellipse(-.052,.241,.139,.042,'#fff9f2')
    ellipse(.162,.231,.048,.031,'#fffdf5')
  }
  g.restore()
  tex.needsUpdate=true
 }
 update()
 return {update,tex,mesh}
}