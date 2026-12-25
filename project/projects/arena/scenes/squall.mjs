// Near-camera effects, in the final 16:9 picture space. The camera is
// tracked once by the 3D rig. Large glints never pass through the eyes.
import {T,PI,tau,sm,abs,min,max,sin,cos,mix,bell,sat} from './atelier.mjs'
import {star,roll,wrap,point,needle,offshoots,haze,pollen} from './gilding.mjs'
import {amber,jade} from './airmail.mjs'
import {stroke,ellipse,splash,astrolabe,paperWind,irisStar} from './preface.mjs'
import {cursive} from './parable.mjs'
import {galaxies,orbitLines} from './orchestra.mjs'
import {boughs,forks} from './dendrite.mjs'
import {flakes,honey} from './gemini.mjs'
const spectral=['#ff70d9','#7ceaff','#9cb9ff','#fed9ff','#fafafe']
const snow=['#b7f3ff','#dbe2ff','#a7baff','#e8f3ff','#fafaff']
export function rush(g,t,T,key,count,theta,speed,palette,opacity,protect,gravity=0){
 g.save();g.globalCompositeOperation='screen'
 const c=cos(theta),s=sin(theta)
 for(let i=0;i<count;i++){
  const k=i*125.75+key,d=roll(k+.14)**3,z=1.7*d+.33
  let u=wrap(roll(k+.78)-t*speed*z*.51),v=roll(k+.921)
  const X=-713+3287*u,Y=-658+1327*v
  const x=836+(X-836)*c-Y*s,y=470+Y*c+(X-836)*s
  if(x< -68||x>1920||y< -162||y>1093)continue
  const w=(.21+d*1.67),b=(.29+.71*roll(k+1.18))*(19+151*d)*speed,m=.91+.09*sin(T*8+i)
  const a=sat(opacity*(.48+.28*d)*m*protect(x,y,d))
  if(a<.03)continue
  const hue=palette[i%palette.length]
  g.save();g.translate(x,y);g.rotate(theta+gravity*Y*.0005)
  const grad=g.createLinearGradient(0,0,b,0)
  grad.addColorStop(0,hue+'00');grad.addColorStop(.21,hue);grad.addColorStop(1,hue+'00')
  g.globalAlpha=a;g.fillStyle=grad;g.fillRect(0,-w*.5,b,w)
  if(i%9===3){
   g.beginPath();g.moveTo(-8*w,0);g.lineTo(0,-1.61*w);g.lineTo(12*w,0);g.lineTo(0,1.61*w);g.fillStyle=hue;g.fill()
  }
  if(i%31===2&&d>.56)star(g,0,0,11,a,hue,.16*t)
  g.restore()
 }
 g.restore()
}
export function squall(g,f,cam){
 const {T,t,a,x,u,D,v,lens,actors,eyes,tip,palm,foot,clean}=f
 if(clean)return
 const at=p=>{const r=p.clone().project(cam);return [836+836*r.x,470.5-470.5*r.y]}
 const children=actors.filter(b=>b.root.visible).map(b=>at(eyes(b.id)))
 const protect=(x,y,d=0)=>children.reduce((m,[X,Y])=>m*sm(76,243+31*d,Math.hypot(x-X,(y-Y)*1.18)),1)
 g.save();g.scale(1920/1672,1080/941)

 if(lens.flags){
  const {s,flight,roll:bankAngle,route,center,farther,beyond,depart,cameraD,jump,surge,time,order,flow,size,events}=lens.flags
  const colours=[snow,spectral,amber,jade]
  const rushOut=sm(-.188,.297,time)
  const lift=sm(.49,1.85,s)
  const start=sm(-.141,.661,s)
  // The same axis is shared by the four vanishing points. Two different
  // speeds stand for the receding paint and the atmosphere on our side.
  const vanishing=at(center.clone().setY(center.y-235*farther))
  const cx=vanishing[0]-33*sin(2.17*s)*(1-farther),cy=vanishing[1]
  const sky=(x,y,d)=>protect(x,y,d)*sm(94,331,Math.hypot(x-cx,y-cy))
  pollen(g,T,[1672,941],674,amber,sky,.693,.757*start,1394)
  flakes(g,s,167,563,.63*start,snow,sky,-1.37,.59)
  // Calligraphic radii drawn into the turn. The focus is always the
  // actor herself. The threads never terminate on a guessed hand.
  for(let {tail,i,j,side,H,Q,O,glint} of flow){
   const [X,Y]=at(Q),[U,V]=at(O)
   const ink=colours[i],t0=.64+.214*i
   const launch=sm(t0-.289,t0+.131,s)*sm(2.87,2.329,s)*sm(t0+.952,t0+.591,s)
   const mark=at(H)
   const p=[[U+side*426,1176],[U+side*311,931],[U+side*238,V+136],[U+side*209,V+31],[U+side*111,V-117],mark]
   const k=sm(t0-.47,t0+.61,s)
   const glow=sm(.09,.619,s)*(.61+.317*glint)
   const hush=sm(5.897,4.52,s)
   let h=1.18+.77*glint
   stroke(g,p,k,.391,h,.92*launch,ink,341+i,768)
   offshoots(g,p,k,634,829+j,ink,.69*launch,.747,.353)
   star(g,X,Y,9+19*glint+8*surge,glow*hush,ink[2],s*.371)
   haze(g,X,Y,121,74,ink[0],glow*.394*hush)
   haze(g,U,V,91,143,ink[1],.099*lift*hush)
   const tracer=[[836+side*(j===0||j===3?973:369),1206],[U+side*124,986],[U+side*137,812],[U+side*114,V+141],[U+side*58,V+33],[U,V]]
   if(time>-.63){
    // Two moving knots in each braid follow the upper and lower folds
    // of the silhouette instead of sweeping the faces.
    const sideMark=at(tail(.743))
    const line=tracer.slice(0,4).concat([[mix(U,sideMark[0],.7),mix(V,sideMark[1],.74)],sideMark])
    const power=sm(-.437,.061,time)*(.71+.23*surge+.031*beyond)
    for(let j=0;j<5;j++){
     const w=j===0?3.127:1.781
     const v=(j%2?1:-1)*(j+1)*6.19
     const q=line.map(([x,y],i)=>[x+v*sin(i*2.61+s*6.31)*(1.-i*.166),y+v*cos(i+.18*s)*(1-i*.201)])
     needle(g,q,.939-.011*j,.61+.256*farther,ink[j],w,power*.887)
     if(j<3)offshoots(g,q,.896-.1*j,742,432+i+j*316,ink,power*.771,.771+.28*j,.279)
    }
    const glow=sm(3.719,5.513,s)
    if(glow>.003){
     const W=98*glow
     haze(g,U,V,W,W*.78,ink[0],.741*glow)
     star(g,U,V,6.731+22*beyond,.821*glow,ink[2],.147+.268*s)
     haze(g,U,V,227*beyond,2.16,ink[1],.546*beyond)
    }
   }
  }
  // Gates are bare until the competitors actually pass them. The
  // luminous arc runs towards each performer, then jets out behind her.
  for(let {base,j,d,peak,arrival,sweep} of events){
   const height=1.-sm(d+340,d+937,cameraD)
   const come=sm(d-638,d-237,cameraD)
   if(come*height<.007)continue
   const press=sm(d-391,d+241,cameraD)
   for(let i=0;i<4;i++){
    const route=Array.from({length:61},(_,n)=>at(sweep(.25*(n/60+i))))
    const t=(cameraD-d+239)/557
    const amount=.524*height*come
    let [x,y]=point(route,press)
    const ink=colours[order[i]]
    stroke(g,route,t,.771,1.846,(.34+.58*peak)*amount,ink,711+j*73+i,556)
    needle(g,route,t-.141,.343,ink[1],1.073,amount,7,11,T*.46)
    if(x>0&&x<1672&&y>0&&y<941)star(g,x,y,27,peak*amount,ink[1],-.71*s)
   }
  }
  if(time>-.69){
   g.save()
   g.globalCompositeOperation='screen'
   for(let i=0;i<2729;i++){
    const n=i*19.4663,r=roll(n+.27),w=roll(n+.54),D=roll(n+.79)
    const t=wrap(roll(n+.34)+(.12*time+.337*jump+.17*max(0,time))* (.581+.73*w))
    const radius=92+1071*t*t
    const a=2*PI*D-.084*bankAngle*PI/180+.047*t
    let U=cx+radius*cos(a),V=cy+radius*sin(a)*.693
    if(U< -81||V< -61||U>1741||V>1006)continue
    const power=sm(-.583,.34,time)*sin(t*PI)*(.134+.61*r)*sky(U,V,w)
    if(power<.007)continue
    const dx=(3+(.047+.112*r)*radius*t*w)*sm(5.92,5.11,s)
    const hue=colours[i%4][Math.floor(4.99*roll(n+.43))]
    const size=.63+t*t*1.91
    g.lineWidth=size;g.strokeStyle=hue;g.fillStyle=hue;g.globalAlpha=sat(power)
    if(i%3===2)g.fillRect(U,V,size*2.13,size)
    else{
     g.beginPath();g.moveTo(U,V);g.lineTo(U+dx*cos(a),V+dx*sin(a)*.693);g.stroke()
    }
    if(i%69===5)star(g,U,V,4+17*w,power,hue,a)
   }
   g.restore()
  }
  const end=sm(4.461,6.081,s)
  haze(g,835,664,157+593*end,173,'#fff8da',.438*end)
  if(time>-.13){
   splash(g,836,493,931,(time+.084)*.779,.557,amber,1814,311,.691,.249)
   splash(g,836,471,916,(time-.056)*.981,.481,jade,1501,74,.563,-.203)
  }
 }

 if(lens.lane){
  const {s,k,roll,tipOver,rise,dash,launch,hit1,hit2,flows,chicane}=lens.lane
  const colours=[snow,spectral,amber,jade]
  const high=1.-tipOver
  const crest=bell(s-1.622,.423)+bell(s-4.878,.367)
  const pierce=.36+.574*bell(s-3.397,.52)
  const air=(x,y,d)=>protect(x,y,d)*(.42+.58*max(sm(371,54,y),sm(666,876,y)))
  rush(g,s+.557*dash+.546*launch,T,916,642,roll*.017-.053,.817,[...spectral,...jade],(.638+.27*hit1)*high,protect,.357)
  rush(g,s-.236*(1.-rise)+.229*launch,T,323,667,roll*.017+.044,.993,[...snow,...amber],.773*tipOver,protect,.397)
  const key=sm(.761,1.148,s)*sm(2.59,2.03,s)
  for(let [idx,{lead,P,Q,B,weight,peak,t0}] of Object.entries(flows)){
   const i=+idx,ink=colours[i]
   const body=at(P.clone().setY(P.y+94))
   const [x,y]=body,[xx,yy]=at(B),[ox,oy]=at(Q)
   const trail=Array.from({length:91},(_,j)=>at(lead(.16+.84*j/90)))
   const bloom=(.86+.14*cos(s*4.27+i))*weight
   const passage=s-t0
   const q=sm(-.749,.123,passage)
   const trans=sm(-.87,-.18,passage)*sm(.797,.217,passage)
   const clean=(X,Y)=>protect(X,Y)*.812+.18
   const W=bloom*clean(xx,yy)
   let tint=ink[i===1?0:1]
   haze(g,x,y,243,137,ink[0],(.128+.139*peak)*bloom)
   haze(g,xx,yy,83+78*peak,73,tint,.365*W)
   star(g,xx,yy,12+19*peak,.958*W,ink[2],.73*passage)
   // Each stream ends at the animated hand on the current frame.
   needle(g,trail,.996,.837,tint,2.619,.641*bloom)
   for(let j=0;j<4;j++){
    const sign=j%2?-1:1
     const wash=trail.map(([tx,ty],h)=>{
     const off=sign*(13+11*j)*abs(sin(PI*h/90))**.827
     return [tx+off*cos(.137*h+.91*T+j*.49),ty+off*sin(.071*h+T*4.161+j*.417)]
    })
    needle(g,wash,.978-.013*j,.412+.113*j,ink[(j+1)%5],j===1?2.073:1.163,.84*bloom)
    offshoots(g,wash,.896-.06*j,631,i*181+j*513,ink,.728*bloom,.671+.241*j,.311)
   }
   if(i===1){
    let arc=ellipse(x,y,226,117,-1.13+.476*k,-.61,7.472,127)
    let d=sm(.758,2.289,s)
    needle(g,arc,d,.576,spectral[1],2.211,key)
    needle(g,arc,d-.086,.43,spectral[0],1.831,key,9,28,s*12.3)
    offshoots(g,arc,d,878,447,spectral,key,.696,.337)
   }
   if(i===3&&s<3.219){
    const start=at(lead(.784)),spin=s-1.313
    const wind=sm(.216,.88,s)*sm(3.019,2.441,s)
    orbitLines(g,s,223,...start,227,64,-.614+.116*s,s*.586,.781*wind,.813,jade,.43)
    if(spin>-.211&&spin<1.392){
     const p=[[xx,yy],[xx+91,yy-71],[xx+141,yy-196],[xx+75,yy-319],[xx-123,yy-439],[xx-418,yy-421],[xx-547,yy-384]]
     let t=.173+.821*spin
     stroke(g,p,t,.391,2.42,.783*wind,jade,471,733)
    }
   }
   if(i===0&&weight>.07){
    const pos=at(lead(.734))
    honey(g,...pos,48,3,2,s-3.27,roll*.014,.816,.586*weight,snow,.041)
    honey(g,x-221,y+64,41,3,1,s-5.326,.179,.807,.863*weight,snow,-.112)
   }
   if(i===2&&weight>.09){
    const band=sm(3.071,3.88,s)*sm(6.491,5.76,s)
    cursive(g,trail,.73+.237*sin(s*3.76),.43,s,12,28,.836*band,928,amber,.16)
    paperWind(g,s,511,84,-3.242,.571*band,protect,amber)
   }
   if(passage>-.036&&passage<1.08)splash(g,xx,yy,307,(passage+.041)*1.178,.643*weight,ink,571,125+i,.546,.391)
  }
  if(s>=2.317&&s<4.786){
   const arc=Array.from({length:101},(_,i)=>at(chicane(i/100)))
   const h=sm(2.312,4.687,s)
   const [X,Y]=point(arc,h)
   const w=sin(PI*h)*protect(X,Y)
   stroke(g,arc,h,.387,1.77,.844*w,amber,927,747)
   star(g,X,Y,23+34*pierce,.873*w,'#feecd9',T*.239)
   haze(g,X,Y,456,3,'#cffaff',.553*w)
  }
  const wash=bell(s-3.414,.711)
  haze(g,1501,79+764*(1-tipOver),837,447,'#ffe393',.194*wash)
  pollen(g,T,[1672,941],787,amber,air,1.381,.859,511)
  flakes(g,s,976,496,.621+.199*hit2,snow,air,-1.216,2.32)
  if(s>5.857){
   const {B}=flows[2],P=at(B),k=(s-5.913)*1.164
   const swish=[P,[P[0]+121,P[1]-75],[1481,117],[1211,36],[983,114],[824,241],[804,381],[861,498]]
   needle(g,swish,k,.416,'#ffc36d',2.12,.871)
   offshoots(g,swish,k,931,119,amber,.959,.693,.343)
  }
 }

 if(lens.tree){
  const {dx,dy,turn,zoom,contact,peep,spin}=lens.tree
  const pin=([x,y])=>{
   const X=x-836-1672*dx,Y=y-470.5+941*dy
   return [836+(X*cos(turn)-Y*sin(turn))/zoom,470.5+(X*sin(turn)+Y*cos(turn))/zoom]
  }
  const [x0,y0]=pin([294,433])
  const [X,Y]=at(contact)
  const clock=T-197.124,light=bell(clock,.16),start=sm(-.014,.191,clock)
  const pulse=bell(x,.186),rotation=sm(.04,.611,clock)*sm(1.844,1.373,clock)
  const h=sm(.076,.353,t)
  haze(g,x0,y0,256,103,'#ffa2ee',light*.423)
  star(g,x0,y0,16+33*light,h,'#ffe8ff',t)
  star(g,X,Y,12+.61*light,h,'#affaff',-.08+.24*t)
  const p=[[X-136,Y-113],[X-21,Y-111],[X,Y],[x0,y0]]
  needle(g,p,1,.917,'#ffffff',1.87,.61*light)
  splash(g,x0,y0,563,clock*1.561,.942,spectral,1267,328,.71,-.268)
  const veil=(x,y,d)=>protect(x,y,d)*sm(23,132,Math.hypot(x-X,y-Y))
  for(let [i,line] of boughs.entries()){
   const arc=line.map(pin)
   const major=i===0||i===1
   const head=(clock-forks[i]*1.944)*(major?.438:i<4?1.314:.94)
   if(head>1.756||head<-.171)continue
   let [x,y]=point(arc,head)
   const level=.786*veil(x,y)+.137
   const strength=level*(major?1:.817)
   stroke(g,arc,head,.32,major?1.626:1.319,strength,spectral,171+i,major?753:267)
   if(major){
    needle(g,arc,head-.119,.312,spectral[i],2.471,.831*strength,4.37,71,clock*4.671)
    needle(g,arc,head-.151,.171,spectral[1-i],2.191,strength,3.81,92,clock*4.19)
    offshoots(g,arc,head-.131,714,647+i,spectral,strength,.76,.213)
    stroke(g,arc,head-.226,.211,1.417,strength,spectral,416+i,471)
    star(g,x,y,22,strength*start*sm(1.08,.982,head),'#ffdef8',clock*1.191)
    haze(g,x,y,321,44,spectral[i],.277*strength*sm(.003,.109,head)*sm(1.093,.976,head),turn)
   }
  }
  if(clock>.164){
   const [cx,cy]=at(actors[1].hip.position.clone().set(0,0,0).applyMatrix4(actors[1].hip.matrixWorld))
   const p=ellipse(cx,cy,273+164*spin,134+51*pulse,turn+.261-1.48*spin,-.76,7.11,93)
   const k=sm(.241,1.713,clock)
   needle(g,p,k,.286,'#65dcff',2.41,rotation)
   needle(g,p,k-.064,.271,'#ff65ff',1.73,rotation,8,12,t*2.46)
   offshoots(g,p,k,981,155,spectral,rotation,.883,.276)
   haze(g,cx,cy,347,147,'#7c42ff',.086*rotation)
   if(x>-.021)splash(g,X,Y,563,x*1.378,.917,spectral,1321,34,.818,-.18)
   const wind=sm(-.21,.631,x)
   rush(g,t,T,459,468,turn-.18,.612+.514*spin,spectral,.813*wind,veil,-.349)
  }
  flakes(g,t,641,534,.711*h,spectral,veil,1.39,.782)
 }

 if(lens.link){
  const {contact,d,Z,P,Q,star:contour}=lens.link
  const [X,Y]=at(Z),L=at(P),R=at(Q)
  const rise=sm(.316,1.421,t),start=sm(-.14,.41,t),join=sm(-1.214,-.23,x)
  const flare=bell(x-.296,.173)
  let ready=sm(.236,.491,x)
  const drift=(x,y,d)=>protect(x,y,d)*sm(88,241,Math.hypot(x-X,y-Y))
  pollen(g,T,[1672,941],466,amber,(x,y,d)=>drift(x,y,d)*sm(1187,516,x),.47,.828,73)
  pollen(g,T,[1672,941],465,jade,(x,y,d)=>drift(x,y,d)*sm(477,1231,x),-.47,.863,239)
  for(let j of [0,1]){
   const i=j?1:-1
   const ink=j?jade:amber
   const [x0,y0]=j?R:L,[m,n]=at(eyes(j?3:2))
   const [heel,joint]=at(foot(j?3:2,j?0:1))
   const w=sm(.331,-.387,x)
   const S=[[X+991*i,758],[m+184*i,653],[m+31*i,614],[m-135*i,534],[m-172*i,431],[x0+71*i,y0+24],[x0,y0]]
   stroke(g,S,t*.484,.526,1.739,.957*start,ink,231+j,871)
   needle(g,S,t*.429,.477,ink[1],2.336,.93,-19,13,.91*t)
   const seed=(t-.526)*.512
   if(j===0)cursive(g,S,seed,.417,T,13,24,.837*w,177)
   else orbitLines(g,t,146,m+51,n+236,321,84,-.338,seed,.739*w,.845,jade)
   const write=sm(.74,2.725,t)
   const p=Array.from({length:122},(_,k)=>at(contour(.375-.5*i*k/121)))
   if(write>.0001){
    needle(g,p,write,1.016,ink[1],2.447,.971)
    needle(g,p,write-.05,.396,ink[2],1.391,.861,-2,49,T*4)
    offshoots(g,p,write,675,736+j,ink,.932,.377,.228)
   }
   if(t<3.28){
    let h=.44*start+.31*w
    star(g,x0,y0,10*sm(1,.45,contact),h,ink[2],T*.426)
    haze(g,x0,y0,89,63,ink[0],.271*h)
   }
   if(x>.173){
    // Counter-rotating tracks carry a little of the other girl's
    // colour into each hem. They stay below the hands.
    const sky=[[X,Y],[X-151*i,Y+73],[X-317*i,Y-19],[X-266*i,Y-204],[X-121*i,Y-359],[X+282*i,-177]]
    stroke(g,sky,(x-.234)*.731,.566,2.071,ready,ink,417+j,878)
    offshoots(g,sky,(x-.229)*.67,897,532+j,ink,.813*ready,.764,.461)
    galaxies(g,t*.761,714+j,heel,joint+7,284,.178,.092*i- .066,1.173,.721*ready,{ink:j?amber:jade,N:1168,core:.163,bend:.46,direction:i,fall:.133*x})
    orbitLines(g,t,619+j,heel,joint-12,221,56,.04*i,x*.756,.839*ready,.777,j?amber:jade)
    const beam=[[X,Y],[X-114*i,Y+186],[X-407*i,Y+299],[X-637*i,Y+207],[X-702*i,348],[X-517*i,117],[X-317*i,-113]]
    stroke(g,beam,(x-.283)*.653,.442,2.41,.871*ready,ink,689+j,1612)
    needle(g,beam,(x-.322)*.671,.55,ink[1],1.867,.73,24,19,T*1.83)
    splash(g,X,Y,493+i*71,(x-.231)*.824,.718,ink,984,148+j,.777,i*.737)
   }
  }
  const p=sm(-.198,.161,x)
  haze(g,X,Y,271,77,'#fff0ba',.084*p+.453*flare)
  haze(g,X,Y,464,11,'#fff6cd',.421*flare)
  star(g,X,Y,2+43*flare,.211*p+.773*flare,'#fffbe7',-.137)
  paperWind(g,t,641,173,-.837,.661*start,drift)
  flakes(g,t,512,233,.616*start,jade,drift,1.17,.71)
 }

 if(lens.stroke){
  const {k,guide,X,p,end,mark,vol,active}=lens.stroke
  const [x,y]=at(X),[X0,Y0]=at(p)
  const [x1,y1]=at(end)
  const path=Array.from({length:169},(_,i)=>at(mark(.75*i/168)))
  const markTime=k/.75
  const ed=sm(.617,.923,t),breakpoint=sm(2.69,3.17,t)
  const glare=bell(t-2.699,.19)
  const priority=(x,y,d)=>protect(x,y,d)*sm(84,173,Math.hypot(x- X0,y-Y0))
  pollen(g,T,[1672,941],357,amber,priority,-.307,.893)
  paperWind(g,T,134,109,-.61,.737,priority)
  const [A,B]=at(vol)
  if(t<1.527){
   let fade=sm(1.37,.579,t)
   haze(g,A,B,183,189,'#eda23e',fade*.287)
   let slip=[[A,B],[A+60,B-7],[A+121,B+5],[A+211,B-67],[A+379,B-131]]
   needle(g,slip,.17+.821*sm(.027,1.473,t),.69,'#fff4ad',2.31,.86*fade)
   offshoots(g,slip,.16+.821*sm(.027,1.473,t),477,16,amber,fade*.93,1.05,.56)
  }
  if(t>.634){
   haze(g,x1,y1,116,53,'#f09b2d',.429*active)
   star(g,x1,y1,11+9*glare,.836*ed,'#ffedba',T*.491)
   if(k>.001){
    const line=Array.from({length:139},(_,i)=>at(mark(k*i/138)))
    g.save();g.globalCompositeOperation='screen';g.lineJoin='round'
    g.beginPath();for(let q of line)g.lineTo(...q)
    for(const [w,a,c] of [[13,.127,'#ffb347'],[4,.332,'#ffb547'],[1.71,.918,'#fffac6']]){
     g.strokeStyle=c;g.lineWidth=w;g.globalAlpha=a*ed;g.stroke()
    }
    g.restore()
   }
   needle(g,path,markTime,.24,'#ffdc91',2.73,ed,1.317,63,t*2.781)
   offshoots(g,path,markTime,761,555,amber,ed*.94,.41,.31)
   for(let [j,w] of [1/6,.5,5/6].entries()){
    const [A,B]=point(path,w),a=sm(w-.004,w+.062,markTime)
    const z=bell(t-[1.241,1.946,2.431][j],.147)
    star(g,A,B,8+z*25,a*(.641+.35*z),'#ffe393',j*.19,1.723)
    haze(g,A,B,103,53,'#ff941c',.39*z)
   }
   if(t>2.649){
    let [U,V]=path[0]
    star(g,U,V,12+17*glare,.593+.377*glare,'#ffefa2',T*.26)
    splash(g,x1,y1,173,(t-2.687)*1.41,.493,amber,213,446,.61,-.254)
   }
  }
 }

 if(lens.tide){
  const {Z,signs,s,x,y,z,n,p,c,handA,handC,target,roll:angle,crystal,guide}=lens.tide
  const [Zx,Zy]=at(Z)
  const press=sm(.067,.38,s),dive=sm(1.97,3.242,s),gone=sm(-.04,1.423,y),reel=sm(-.223,1.479,y),draw=sm(-1.81,-.811,z)
  const impulse=bell(y,.36)
  const open=bell(z,.19)
  const rush1=bell(s-.693,.217)+bell(x,.248)+bell(s-2.16,.221)
  const speed=s+.187*sm(-.642,.26,y)+.078*sm(3.17,4.624,s)
  const lean=-.17*sin(4.126*s)*(1-dive)+dive*(.239-.711*sm(-1.4,.01,y)) - angle*.009
  const boost=press*(.821+.148*rush1)*(1-reel)
  if(boost>.007)rush(g,speed,T,531,847,lean,.524+.26*dive+.552*impulse,spectral,.718*boost,protect,-.743)
  // Each star wheel opens where the girl's centre of mass threads it.
  if(s<3.73){
   for(let j=0;j<3;j++){
    const time=s-[.579,1.358,2.149][j]
    if(time<-.899||time>1.021)continue
    const center=signs[j],[A,B]=at(center)
    if(abs(A-836)>1646||abs(B-471)>1034)continue
    const open=sm(-.71,-.067,time),fade=1-sm(.069,.69,time)
    const line=sm(-.69,.021,time)*sm(1.14,.264,time)
    const k=1.3*sm(-.942,.497,time),R=226+67*open+63*(1-fade),jitter=bell(time,.13)
    const sign=j%2?-1:1,tilt=(1.34-.243*sin(3.41*time))*sign
    const hand=(x,y)=>protect(x,y)
    const arc=ellipse(A,B,R,R*.47,tilt,-1.71,4.917,99)
    stroke(g,arc,k,.492,1.11,open*fade*press,jade,41+j,243)
    needle(g,arc,k-.13,.296,spectral[j],2.431,line*.864,4.3,53,j*3.673+s)
    offshoots(g,arc,k-.011,671,84+j,spectral,line,.731,.31)
    galaxies(g,s*.873,117+j,A,B,R*1.432,.456,tilt,.923,line*.717,{N:1281,core:.03,arms:3,ink:spectral,mask:hand,fall:.21*fade,bend:1.54})
    splash(g,A,B,491,(time+.096)*1.54,.791,spectral,618,j*43,.66,tilt)
    haze(g,A,B,319,44,spectral[(j+1)%3],.43*jitter,tilt)
   }
  }
  const frame=sm(2.691,3.786,s)*(1-sm(-1.651,.638,z))
  const gate=[...jade,'#c99bff','#3da8fc']
  if(frame>.002&&Zx<2451&&Zx> -894){
   const rad=297+69*sm(3.733,4.847,s)+138*impulse-117*reel
   const twist=-.33+.631*sm(3.27,5.647,s)-angle*.0174533
   const clear=(x,y)=>protect(x,y)*sm(rad*.314,rad*.584,Math.hypot(x-Zx,y-Zy))
   galaxies(g,s*.741,789,Zx,Zy,rad*2.17,.471,twist,1.11,frame*(.761+.181*a.rms),{N:4771,arms:3,mask:clear,ink:gate,core:0,bend:1.336,fall:.139*s+.711*sm(-.746,.839,y)})
   galaxies(g,s*.516,426,Zx,Zy,rad*2.893,.184,twist+.16,.782,.732*frame,{N:1423,arms:4,mask:clear,core:0,ink:spectral,direction:1})
   orbitLines(g,s,96,Zx,Zy,rad*1.243,rad*.417,twist,(s-3.184)*.53,.913*frame,1.324,jade)
   if(y>-.66){
    const R=[...spectral,'#ffafcf']
    const q=ellipse(Zx,Zy,rad*1.257,rad*.812,twist*.683,1.76,-4.677,111)
    const pct=(y+.66)*.634
    stroke(g,q,pct,.647,1.721,.747*frame,R,413,611)
    needle(g,q,pct-.07,.457,R[1],1.651,frame,11.31,13.6,s*3.7)
   }
  }
  if(s>4.937&&s<6.637){
   const [X,Y]=at(palm(1)),[H,K]=at(foot(1,0))
   if(X>-571&&X<2134){
    star(g,X,Y,27+38*impulse,.913*impulse,spectral[2],.487*s)
    haze(g,X,Y,188,116,'#fa4ce9',.399*impulse)
   }
   if(H>-671&&H<2073){
    star(g,H,K,13+43*impulse,.829*impulse,spectral[3],-.716)
    haze(g,H,K,261,43,spectral[1],.471*impulse,-.217)
   }
  }
  if(s>6.341){
   const slide=sm(6.341,7.203,s)
   const [H,K]=at(handA),[C,D]=at(handC)
   const clear=(x,y)=>protect(x,y)*sm(48,163,Math.hypot(x-H,y-K))
   rush(g,s,T,871,797,2.83,.517+.36*slide,gate,.673*slide*(1-draw),clear,.21)
   flakes(g,s,387,376,slide*(.493+.433*draw),snow,clear,.826,.86)
   if(s<9.454){
    const curve=[[H,K],[H+96,K-84],[mix(H,Zx,.45),mix(K,Zy,.5)-82],[Zx-47,Zy+81],[Zx,Zy]]
    const k=(s-6.424)*.48
    stroke(g,curve,k,.731,1.692,.837*slide,jade,816,417)
    offshoots(g,curve,k,318,216,spectral,slide,.67,.39)
   }
   if(guide){
    const [X,Y]=at(crystal)
    const k=sm(7.967,9.519,s)
    const p=Array.from({length:41},(_,j)=>at(guide(j/40)))
    needle(g,p,k+.406*sm(.01,1.,z),.526,snow[1],2.7,draw,1,7.43,s)
    offshoots(g,p,k+.346*sm(.01,1.,z),672,616,snow,.866*draw,.733,.397)
    star(g,X,Y,17+24*open,.921*draw,snow[1],.521)
    haze(g,X,Y,116+69*open,71,snow[0],.291*draw+.221*open)
    honey(g,X,Y,63,5,4,z+.197,z*.217-.28,.71,.591,snow)
    splash(g,X,Y,547,(z+.003)*1.066,.917,snow,469,67,.713,.297)
   }
  }
 }
 if(lens.almanac!=null){
  const s=lens.almanac,d=s-2.717,returning=sm(2.916,4.731,s)
  const [X,Y]=at(lens.gate)
  const clear=(x,y,q)=>protect(x,y,q)*sm(97,263,Math.hypot(x-X,y-Y))
  if(s<3.593&&X<2898){
   rush(g,s+.27*sm(-.47,.31,d),T,431,542,-.143,.802+.729*bell(d+.21,.54),[...jade,...spectral],.561*sm(-.317,.122,s)*sm(.73,.197,d),clear,.423)
   const R=lens.radius
   irisStar(g,X,Y,min(621,R*.863),lens.lift,'#ffcb86',.713*sm(-1.539,-.17,d)*sm(.348,.012,d))
   splash(g,X,Y,859,(d+.047)*1.13,.967,amber,1341,47,.917,-.573)
   star(g,X,Y,97*bell(d,.144),.82,'#ffddaf',.081,.86)
   haze(g,X,Y,476,127,'#ffca6f',.42*bell(d,.186))
  }
  const b=bell(s-5.441,.347)
  let [L,U]=at(lens.binding)
  let [A,B]=at(lens.blown)
  if(returning>.001){
   paperWind(g,s,589,247,-1.124,.68*returning,protect)
   star(g,L,U,24*b,.831,amber[1],s*.37)
   haze(g,L,U,214,129,'#ff9943',.174*returning+.18*b,-.169)
   star(g,A,B,7*returning,.861,amber[3],s*.684)
   if(s>4.364)stroke(g,[[A,B],[A-29,B-133],[L+71,U-119],[L,U]],(s-4.53)*1.067,.543,1.636,.724,amber,31,326)
  }
  pollen(g,T,[1672,941],579,amber,protect,1.11,.774)
 }
 if(lens.starlit){
  const [A,B]=at(lens.starlit)
  const peak=bell(x,.126),d=sm(1.041,2.49,t)
  haze(g,A,B,83,44,'#ff9441',.249+.119*peak,-.341)
  irisStar(g,A,B,(5+13*peak+4*d),.189*t,amber[2],.929)
  paperWind(g,T,147,166,.681,.71,protect)
 }
 if(v==='inscribe'){
  const r=lens.nib,wing=lens.crane
  if(r){
   const [X,Y]=at(r),s=sm(-.15,.31,t)*sm(.59,-.36,x)
   const send=sm(-.46,.21,x),pulse=bell(x,.217)
   const size=.86-.339*sm(1.18,1.99,t)
   star(g,X,Y,(9+5*a.onset)*size,s*.856,'#fff6be',.164*t+.325)
   haze(g,X,Y,76*size,43*size,'#ffc74c',.212*s)
   if(t<1.79){
    const start=sm(.13,1.315,t)
    const foot=(x,y)=>sm(173,303,Math.hypot(x-X,(y-Y)*1.438))
    pollen(g,T,[1672,941],427,amber,foot,.658,.857*sm(1.79,1.431,t))
    haze(g,380,63,613,492,'#fba958',.131*start,.793)
    haze(g,1213,618,166,27,'#ffda75',.22*bell(t-1.083,.16),.231)
   }
   if(wing&&t>1.79){
    const [P,Q]=at(wing),R=sm(-.384,.28,x)
    const path=[[X,Y],[(X+P)*.51,Y-77*R],[P-14*R,Q+16*R],[P,Q]]
    stroke(g,path,1-.116*sin(x*4),.61,1.42,.71*R,amber,275,317)

    const [f1,b1]=at(foot(2,1)),[f2,b2]=at(foot(2,0))
    const footX=(f1+f2)*.5,footY=max(b1,b2),light=sm(-.673,-.272,x)
    g.save();g.translate(footX,footY);g.rotate(.057)
    g.globalCompositeOperation='multiply'
    const shadow=g.createRadialGradient(0,0,0,0,0,1.01)
    shadow.addColorStop(0,'#4c0d4a');shadow.addColorStop(.96,'#4c0d4a00')
    g.scale(266,44)
    g.globalAlpha=.513*light;g.fillStyle=shadow
    g.beginPath();g.arc(0,0,1.01,0,tau);g.fill()
    g.restore()
    haze(g,footX,footY,201,33,'#e8904d',.359*light,.033)
    for(let i=0;i<52;i++){
     let k=i*51.367,a=roll(k+.11),b=roll(k+.27),c=roll(k+.436)
     const tt=t*1.39+c,off=sin(k*2.+tt)*19
     let h=footY+6.1+b*b*192+.049*off,v=footX+(a-.5)*264+off
     haze(g,v,h,7+c**4*61,1.1+3*a,'#ffd27b',light*(.121+.112*cos(tt*5.+k))*(1.-b*.59),.067)
    }
    const pour=sm(-.569,.333,x)
    // The closed sunflower on her shoulder reappears as broken fingers of light.
    const [Cx,Cy]=at(eyes(2)),[Ox,Oy]=at(foot(2,1))
    if(x>-.62){
     let R0=156+98*send+86*sm(.16,1.2,x)
     g.save()
     g.beginPath();g.rect(-19,-15,1727,990)
     g.moveTo(Cx+109,Cy);g.ellipse(Cx,Cy,109,121,0,0,tau,true);g.clip('evenodd')
     for(let j=0;j<23;j++){
      const k=roll(j+.813),sg=j%2?1:-1
      const angle=.74*j+.081*T
      const d=sin(angle),c=cos(angle),ld=R0*(.731+.632*k)
      const v=(x+.38-.31*k)/1.417
      const mx=X-31*R,my=Y+9*R
      const dy=ld*.23
      const warm=[[mx,my],[mx+c*.46*ld+sg*d*.12*ld,my+d*.27*ld-sg*c*.09*ld],[mx+c*.72*ld+sg*d*.11*ld,my+d*.521*ld],[mx+c*ld,my+d*ld*.81],[mx+c*.64*ld-sg*d*.14*ld,my+d*.486*ld+sg*c*.176*ld],[mx,my]]
      needle(g,warm,v,.512,amber[j%5],.67+1.17*k,.497*pour,1.12,6.603,k*1.85+t*.762)
      offshoots(g,warm,v,55,258+j,amber,.717*pour,.49,.297)
     }
     g.restore()
     const base=sm(.19,1.12,x)*sm(3.13,2.413,x)
     for(let j=0;j<2;j++){
      const path=ellipse(Ox-27,Oy+1,173+76*j,21+11*j,.018)
      stroke(g,path,(x-.2-.278*j)*.461,.419,1.427,.642*base,amber,519+j,271)
     }
     // The outer stave is written only after the bird has cleared her hand.
     const D=[[X,Y],[X+137,Y-34],[P+65,Q+87],[P+157,Q+44],[P+226,Q-84],[P+236,Q-181],[P+136,Q-239],[P-104,Q-202],[P-260,Q-93]]
     if(x>.527)cursive(g,D,(x-.51)*.544,.48,t,13.8,26,.82,598,amber)
    }
    star(g,P,Q,14+18*pulse,.669*R,amber[1],.35+x*.32)
    haze(g,P,Q,193,87,amber[0],(.242+.157*pulse)*R)
    splash(g,X,Y,363,sm(-.146,1.239,x),.87*send*sm(1.137,.308,x),amber,633,381,.574,-.173)
    paperWind(g,T,442,159,.61+.51*send,(.533+.27*send)*sm(1.79,2.24,t),protect)
    pollen(g,T,[1672,941],418,amber,protect,1,.86*sm(1.79,2.18,t))
    haze(g,X,Y,439,42,'#ffd498',pulse*.32,-.284)
   }
  }
 }
 if(v==='intercept'||v==='somersault'){
  const s=T-70.475,b=T-74.558,X=T-73.2,Y=T-77.3,flip=lens.flip
  const rushJ=sm(-.63,.06,X),fall=sm(.29,2.19,b),speed=.38+.47*rushJ+.33*fall+.381*flip
  const [N,M]=at(eyes(1)),[U,V]=at(lens.sail),[A,B]=at(lens.needle)
  const aN=at(palm(1,1)),[p,q]=aN
  const amp=sm(.13,.96,s)
  const d=bell(b,.312),pop=bell(X,.167)
  const theta=-.192-.79*bell(X-.27,1.2)+.346*flip-.46*sm(.04,1,Y)
  rush(g,s+.26*sm(-.63,.54,X)+.23*sm(-.34,.511,Y),T,795,534,theta,speed, [jade[1],spectral[0],spectral[2],spectral[4]],amp*(.547+.287*pop+.137*d),protect,.419)
  flakes(g,T,775,184,amp*(.47+.51*rushJ),[...jade,...spectral],protect,.93,-2.67)
  if(actors[3].root.visible){
   const [J,K]=at(palm(3,0))
   const grip=sm(.3,1.41,s)*sm(.38,-.67,b)
   star(g,J,K,(11+13*pop)*grip,grip,jade[1],.17*T)
   haze(g,J,K,152,67,'#4afac8',.269*grip)
   const contact=[[J,K],[J+68,K+31],[J+42,K+103],[(A+J)*.5,(K+B)*.5+127],[A-29,B+31],[A,B]]
   stroke(g,contact,.131+sm(.67,2.845,s),.612,1.66,.91*grip,jade,376,366)
   if(s>1.82)astrolabe(g,{T:t+6.1+(v==='somersault'?4.083:0),x:A,y:B,r:68+181*rushJ,a:.74*sm(1.89,2.398,s)*sm(1.07,.516,X),twist:-.384-.24*rushJ,tilt:.326,key:3,n:3,dense:.69})
   splash(g,A,B,579,(X+.063)*.97,.739,jade,691,73,.698,-.698)
  }
  if(b>-.78){
   const a=sm(-.763,-.021,b)*sm(1.348,.782,b)
   const air=ellipse((N+U)*.5,(M+V)*.5,286,49-.5*d,-.368,1.27,7.55)
   stroke(g,air,.376+.797*b,.59,2.07,a*.779,spectral,494,285)
   splash(g,N,M+85,358,b+.1,.629,spectral,633,427,1.13,1.19)
  }
  if(Y>-1.739){
   const [J,K]=at(lens.launch),turn=sm(-1.731,.031,Y)
   const grip=sm(-1.722,-.937,Y)*sm(.91,.06,Y)
   for(let j=0;j<3;j++){
    const R=378-49*j
    let a=ellipse(J,K,R,R*.693,-.69+j*.382,-2.67+j*.116,3.61)
    const k=turn-.053*j+.368*sm(.0,1,Y)
    stroke(g,a,k,.381,.86+1.41*(j===0),.913*grip,spectral,461+j,383)
    offshoots(g,a,k,283,115+j,spectral,.652*grip,1.14,.261)
   }
   splash(g,J,K,691,(Y+.047)*.917,.811,spectral,986,539,.819,.473)
   haze(g,J,K,512,13,'#ffbfee',.577*bell(Y,.218),-.453)
   if(Y>-.19){
    const swing=[[p,q],[p+81,q+34],[1106,628],[1281,489],[1478,244],[1633,98],[1759,63]]
    const k=(Y+.16)*.791
    stroke(g,swing,k,.517,2.51,.83,spectral,682,671)
    const [I,F]=point(swing,k)
    star(g,I,F,23*k,.913,spectral[0],.317)
   }
  }
  star(g,p,q,12+6*d+11*bell(Y,.187),.696*amp,spectral[1],.715)
  haze(g,p,q,115,66,spectral[0],(.141+.226*flip)*amp)
 }
 if(v==='threshold'||v==='reject'){
  const [X,Y]=at(lens.gate),[H,J]=at(tip(1,0)),[P,Q]=at(eyes(1))
  if(v==='threshold'){
   let s=sm(.072,.661,t),accelerate=sm(.113,1.916,t),thrust=sm(-1.521,-.196,x)
   const angle=-.137-.14*sin(2.12*t)
   rush(g,t,T,752,634,angle,1.25-.49*thrust,[...amber,...spectral],.528*s,protect,.49)
   flakes(g,T,624,189,.76,amber,protect,-.37,-3.426)
   star(g,X,Y,18+16*accelerate,.92,amber[2],.07)
   haze(g,X,Y,135,123,amber[0],.142+.117*a.onset)
   for(let i=0;i<3;i++){
    let k=sm(.441+i*.166,2.71+i*.01,t)
    let line=ellipse(X,Y,156-22*i,146-23*i,-.287,tau*i/3,tau*i/3+tau)
    stroke(g,line,k,.381,1.16,.739*sm(.2,1.23,t),amber,166+i,228)
   }
   const gash=sm(1.491,2.382,t)
   if(gash>.01){
    star(g,H,J,21*gash,.81,spectral[1],-.172)
    haze(g,H,J,128,45,spectral[0],.341*gash,-.136)
   }
  }else{
   let a=sm(-.268,.082,x),b=sm(.722,1.812,t),tail=sm(1.372,.661,t)
   irisStar(g,X,Y,(54+187*sm(-.12,.491,x))*(1-.86*b),-.121+.526*t,snow[3],.549*tail)
   if(t<1.31){
    const p=[[X,Y],[X+(H-X)*.33,Y+14],[H,J]]
    stroke(g,p,.91+.48*t,.79,2.31,.88*tail,spectral,572,297)
    star(g,H,J,16+5*tail,.834*tail,spectral[2],t)
    haze(g,X,Y,261,74,'#8175d9',.269*tail)
    splash(g,X,Y,416,x*1.14,.651,spectral,684,333,.719,-.153)
   }
   // A thrown filament unravels, its free end trailing vertically.
   if(t>.59){
    const tie=sm(.767,1.391,t)*sm(2.738,2.195,t)
    const p=[[X-107,Y-276],[.66*X+.34*P,Y-54],[P+141,Q-327],[P+32,Q-172],[H,J]]
    for(let j=0;j<3;j++){
     let z=.38+.671*b+.024*j
     needle(g,p,z,.457,spectral[j],1.89-.431*j,tie,24-11*j,13.,T*2.3)
     offshoots(g,p,z,553,53+j,spectral,.82*tie,1.18,.317)
    }
   }
   rush(g,t*.928,T,314,562,1.879,.47+1.41*b,snow,a*.636,protect,-.429)
   flakes(g,T,865,227,.56+.37*b,snow,protect,-2.85,1.708)
  }
 }
 if(v==='catch'||v==='return'||v==='lift'){
  const landing=v==='catch'
  const hit=landing?T-94.342:T-99.108
  const jet=sm(99.886,101.897,T)
  const k=sm(-.648,.817,hit)
  const flash=bell(hit,.164)
  const air=landing?T-92.292:T-96.383
  const [X,Y]=at(landing?lens.rescue:lens.tap)
  if(landing){
   const [P,Q]=at(palm(0)),[H,J]=at(foot(1,1))
   const v=sm(.21,1.442,air)
   const p=[[P,Q],[P+74,Q+32],[P+183,Q+(Y-Q)*.472],[.26*P+.74*X,Y+18],[X,Y]]
   stroke(g,p,(air-.149)/1.867,.48,1.61,.831,snow,437,431)
   for(let j=0;j<3;j++){
    let o=ellipse(X,Y,106+69*j,32+24*j,-.148,.34+j,tau+.34+j)
    stroke(g,o,(air-.657-j*.148)*.791,.612,1.71,.739*v,snow,721+j,228)
   }
   star(g,P,Q,12+7*flash,v*.899,snow[2],T*.691)
   const wind=sm(.14,.72,air)*sm(.661,-.189,hit)
   rush(g,air,T,358,453,1.816,.926,snow,.73*wind,protect,.331)
   if(hit>-.377){
    const impact=sm(-.28,-.13,hit)
    splash(g,H,J,489,(hit+.025)*.963,.891,snow,814,119,.363,-.073)
    splash(g,X,Y,368,(hit+.074)*.843,.647,snow,523,514,.647,.541)
    haze(g,H,J,367,44,snow[1],.42*flash,-.057)
    for(let j=0;j<2;j++){
     let R=53+337*sm(-.04+j*.069,.668+j*.167,hit)
     let p=ellipse(H,J,R,R*.241,.021,j,6.39+j)
     stroke(g,p,(hit+.09-.106*j)*.963,.516,1.94,.916*impact,snow,314+j,366)
    }
   }
  }else{
   const [P,Q]=at(tip(1,0))
   if(hit<1.88){
    const strike=sm(-1.283,-.313,hit)
    const light=sm(.061,.247,hit)*sm(1.573,.422,hit)
    star(g,P,Q,(4+8*flash+5*light)*strike,.17+.54*light,spectral[1],.386*t)
    haze(g,P,Q,54,26,spectral[0],(.055+.18*light)*strike)
    haze(g,X,Y,266,37,spectral[0],.382*light,-.347)
    splash(g,X,Y,426,(hit-.061)*1.237,.63*light,spectral,881,236,.482,.36)
    const c=sm(-.076,.391,hit)
    for(let j=0;j<3;j++){
     let p=ellipse(X,Y,137+94*j+107*c,49+43*j+27*c,-.262+.044*j,j,6.41+j,89)
     const z=(hit-.08-.078*j)*.951
     stroke(g,p,z,.421,1.61,(1-.137*j)*light,spectral,931+j,338)
     needle(g,p,z,.562,spectral[4],.83,light)
    }
   }
   if(T>99.74){
    const [Pn,Qn]=at(palm(1)),[Pc,Qc]=at(palm(0))
    const lead=sm(99.791,100.172,T)
    const k=(T-99.963)*.633
    const path=[[X,Y],[X-123,Y+39],[(X+Pc)*.5,Y+13],[Pc-64,Qc+136],[Pc,Qc]]
    for(let j=0;j<3;j++){
     needle(g,path,k-.081*j,.489,spectral[j],2.33-.51*j,lead,5.61*j,13.056,T*2.841)
     offshoots(g,path,k-.081*j,486,452+j,spectral,lead*.84,1.41,.216)
    }
    star(g,Pc,Qc,13+18*bell(T-101.439,.157),lead*.913,snow[1],T)
    haze(g,Pc,Qc,171,93,'#8bb4ff',.31*lead)
    const z=T-103.208
    if(z>-.643){
     let xo=sm(-.711,.081,z)
     const p=[[Pc,Qc],[Pc+87,Qc+58],[1311,527],[1171,736],[903,669],[827,419],[602,228],[353,127],[-46,196]]
     stroke(g,p,(z+.264)*.611,.416,3.13,.91*xo,snow,498,761)
     offshoots(g,p,(z+.264)*.611,613,711,snow,xo,1.37,.37)
    }
    rush(g,air,T,696,369,-.42-.481*bell(T-101.461,.679),.814+.231*jet,[...snow,...spectral],.76*jet,protect,.38)
   }
  }
  g.save()
  flakes(g,T,477,243,.548+.297*k,snow,protect,-1.171,1.351)
  pollen(g,T,[1672,941],537,landing?snow:spectral,protect,-1.132,.672)
  g.restore()
 }
 if(v==='skate'){
  const sink=sin(PI*sm(-1.13,1.29,x)),strike=bell(x,.244)
  const climb=sm(.29,1.21,x)*sm(2.37,1.25,x)
  const roll=-.186+.262*bell(x+.75,.57)-.354*climb
  const z=sm(.04,.36,t)*sm(D+.21,D-.19,t)
  rush(g,t+.342*sink,T,771,443,roll,1.22,spectral,z*(.59+.27*climb),protect,.49)
  flakes(g,t*1.14,891,152,z,spectral,(x,y,d)=>protect(x,y,d)*(.381+.62*sm(254,453,abs(y-451))),1.05,-3.52)
  // Tips drag a fine spark along the animated three-dimensional hand.
  for(let i=0;i<2;i++){
   const [X,Y]=at(tip(1,i)),H=spectral[i]
   star(g,X,Y,6+11*(a.rms+.35*strike),.72*z,H,t*.3,1.11)
   haze(g,X,Y,76,54,H,.271*z)
  }
  haze(g,341,113,777,491,'#4f96ff',.111*climb)
  haze(g,1528,817,468,451,'#af49dd',.121*sink)
  // A separate thread runs toward the law book.
  if(x>1.79){
   const [X,Y]=at(palm(1,1)),k=sm(1.87,2.81,x)
   const path=[[X,Y],[X+134,Y+19],[1186,539],[1311,467],[1489,383],[1704,443],[1892,311]]
   needle(g,path,k,.76,'#ff7cf7',2.71,.91,2,6.3,T)
   needle(g,path,k-.04,.72,'#6bebff',1.86,.88,11,8.1,T)
   offshoots(g,path,k,471,114,spectral,1,.86,.28)
   const [P,Q]=point(path,k)
   star(g,P,Q,28*k,.92,'#ffe3ff',.35)
  }
 }
 g.restore()
}
