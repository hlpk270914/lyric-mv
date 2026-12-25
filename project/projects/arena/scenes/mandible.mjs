import {T,tau,PI,sm,mix,abs,sin,cos,exp,sqrt,pow,max,min,sat,through,gridGeo,geo} from './atelier.mjs'

// All landmarks are in the eye-line frame. Distance is measured down
// the face, along +Z toward the viewer. Each character has a separate
// nasion, tip, lip line and chin. A small forward roll of the vermilion
// gives the lips a genuine silhouette even when the camera is edge-on.
export const features=[
 // chin, tip Y, tip depth, lip Y, lip depth, resting half lip span, chin depth
 [7.361,1.954,8.984,4.186,8.303,1.217,5.94],
 [7.381,1.94,8.995,4.081,8.285,1.335,5.814],
 [7.932,2.149,9.221,4.579,8.473,1.329,6.18],
 [7.73,2.088,9.056,4.544,8.285,1.207,6.051]
]
const bell=(d,s)=>exp(-(d*d)/(s*s))
export function buildFace(head,id,profile,d,tex){
 const [chin,nose,peak,lipZeroth,pout,lipW,base]=features[id]
 const lip=lipZeroth,neon=id===1
 const nasal=[
  [-4.5,d+.086],[-2.33,d+.126],[-1.46,d+.063],
  [-.52,d-.064],[.008,d-.062],[.82,d+.126],
  [nose-.49,peak-.308],[nose-.163,peak-.077],[nose,peak],
  [nose+.142,peak-.045],[nose+.514,peak-.28],
  [lip-.932,pout+.127],[lip-.605,pout+.071],
  [lip-.278,pout+.072],[lip-.132,pout+.047],[lip-.032,pout-.017],[lip,pout-.043],
  [lip+.034,pout-.033],[lip+.155,pout-.039],[lip+.264,pout-.093],
  ...Array.from({length:36},(_,i)=>{
    const t=.099+.901*(1-(1-i/35)**1.671)
    const breakDepth=[.106,.079,.142,.114][id]
    const prominence=[.054,.067,.039,.052][id]
    const line=base+(pout-base)*sqrt(max(0,1-t))
    const z=line-breakDepth*bell(t-.277,.149)+prominence*bell(t-.536,.179)
    return [mix(lip,chin,t),z]
  })
 ]
 const rows=[]
 function run(a,b,n,f=k=>k){for(let j=0;j<n;j++)rows.push(mix(a,b,f(j/n)))}
 run(-12.35,-3.4,49)
 run(-3.4,lip-1.3,82)
 run(lip-1.3,lip-.328,12)
 run(lip-.328,lip-.034,10)
 const upper=rows.length
 run(lip-.034,lip+.034,16)
 const lower=rows.length
 run(lip+.034,lip+.397,11)
 run(lip+.397,lip+1.4,15)
 run(lip+1.4,chin,32,x=>1-(1-x)**1.51)
 rows.push(chin)
 const rings=rows.map(y=>{
    const f=max(-1,-y/chin),t=(y-lip)/(chin-lip)
    const [r,b,F,z]=through(f,profile)
    const delta=max(.0,chin-y)
    const r0=r*(1+.072*bell(f+.986,.094)+[.031,.021,.021,.017][id]*bell(f+.61,.182))
    const radius=mix(r0,.006+1.09*sqrt(delta)+1.47*delta,sm(1.62,.04,delta)*.72)
    const back=base-1.19*sqrt(delta)-1.14*delta-.511*delta*delta
    const rear=mix(b,back,sm(3.76,1.69,delta))
    const soft=mix(F,pout-.21-.39*t,sm(-1.43,-.43,t))
    const front=mix(soft,base+1.64*(1-sm(.62,1,t)**1.74),sm(.46,1,t))
    const arch=through(y,nasal)[0]
    const spread=mix(.906,1.989,sm(nose-.262,lip-.432,y))+.226*sm(lip+.411,chin,y)
    const ridge=arch-mix(front,F,sm(1.28,-.26,y))
    const dep=mix(arch,F,sm(-1.68,-4.5,y))
    const shape=mix(.976,1.223,sm(.317,.896,-f))
    const plane=min(dep-.007,mix(z,base-.367*delta-.165*delta*delta,sm(2.46,.68,delta)))
    return {r:radius,rear:max(-10,min(plane-.009,rear)),plane,front:mix(front,F,sm(1.28,-.26,y)),shape,spread,dep,y}
 })
 const n=256,m=rows.length-1,stride=n+1
 const q=gridGeo(n,m,(u,v,i,j)=>{
   const t=tau*(u-.5),a=t-.676*sin(t)
   const {r,rear,plane,front,dep,spread,y,shape}=rings[j]
   const x=r*sin(a),c=cos(a),eye=abs(x)-3.95
   let z=plane+(c<0?(plane-rear)*c:(dep-plane)*pow(c,shape))
   if(c>0){
    const swell=bell(x,spread)
    const across=mix(front,dep,swell)
    // A broad cheek becoming a narrower muzzle and then a round point.
    z=plane+(across-plane)*pow(c,shape)
    z-=.397*bell(abs(x)-3.433,1.905)*bell(y+.133,1.498)
    z+=[.127,.148,.083,.146][id]*bell(abs(x)-4.738,1.96)*bell(y-2.819,1.438)
    z-=.061*bell(y-lip,.789)*bell(abs(x)-1.37,.91)*sm(0,.93,abs(x))
    if(y>chin-.914)z=mix(z,plane+(dep-plane)*pow(c,shape),sm(chin-.914,chin,y))
   }
   return [x,-y,z]
 })
 const P=q.attributes.position,UV=q.attributes.uv
 const movers=[]
 const mid=(upper+lower)*.5,sep=.682
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const k=j*stride+i,x=P.getX(k),y=rows[j],z=P.getZ(k)
   const angle=tau*(i/n-.5)
   const front=abs(angle-.676*sin(angle))<PI*.5
   let ty=y
   const l=y-lip
   const v=sat((j-upper)/(lower-upper))
   // UV coordinates inside the mouth always address the same recessed
   // lining, from the lip edge over the teeth to the tongue. The opening
   // is the distance between the actual upper and lower rings.
   if(j>=upper&&j<=lower)ty=lip+mix(-sep,sep,v)
   else if(j<upper)ty-=sm(1.36,.022,-l)*(sep-.022)
   else ty+=sm(1.66,.022,l)*(sep-.022)
   const active=front&&abs(x)<3.069&&abs(l)<1.683
   const paint=active?sm(3.06,2.163,abs(x)):0
   UV.setXY(k,front?.5+x/20:(i>n/2?1:0),.5+mix(y,ty,paint)/20)
   if(y<lip-1.685)continue
   // The lower jaw swings down and back. The cheek remains attached to
   // the zygomatic arch and the underside blends into the neck.
   const hinge=sm(lip-.22,chin-.28,y)*sm(-3.87,4.16,z)
   const center=sm(3.136,1.75,abs(x))*(front?1:0)
   const follow=j<=upper?sm(lip-1.678,lip-.034,y):j>=lower?sm(chin-.32,lip+.034,y):1
   const uvOffset=ty-y
   const back=j<upper?sm(lip-1.4,lip,y):j>lower?sm(chin-.11,lip,y):1
   const lining=j>upper&&j<lower
   if(hinge>0||center*follow>0)movers.push({k,x,y,z,hinge,v,follow:follow*center,lining,paint,uvOffset,back:back*center})
 }
 const mesh=geo(head,q,0xffe2d8,2,{tex})
 const normals=q.attributes.normal
 P.setUsage(T.DynamicDrawUsage);UV.setUsage(T.DynamicDrawUsage);normals.setUsage(T.DynamicDrawUsage)
 let previous
 function articulate(width,smile,mouth){
   const opening=sat(mouth)
   const code=[width,smile,opening].map(v=>Math.round(v*256)).join()
   if(previous===code)return
   previous=code
   const top=neon?.973:.691,down=neon?1.449:1.017
   const excursion=neon?.279:.218
   for(let i=0;i<movers.length;i++){
     const {k,x,y,z,hinge,v,follow,lining,paint,uvOffset,back}=movers[i]
     const s=abs(x)/width,r=sat(s)
     const round=r*r
     const fall=sm(.123,1.14,s)*sm(2.63,1.174,s)
     // Keep the centre quiet. The corners rise in a short arc, different for
     // each face. Spread the change into the cheek outside the visible line.
     const arc=s<1?s:1+.173*(1-exp(-(s-1)*5.78))
     const lift=pow(arc,[2.73,2.13,2.08,3.03][id])*sm(2.02,1.196,s)
     const inflect=[.054,.061,.034,-.018][id]*smile*arc*(x>0?1:-1)*sm(2.1,1.05,s)
     const corner=([.397,.353,.388,.342][id]*smile+.025)*lift+inflect
     const bow=mix(.021*bell(s,.59)-corner,-.343*smile*fall+.048*(1-round),sm(.09,.79,opening))*(1-opening*.82)
     const perimeter=pow(max(0,1-r**2.372),.652)*sm(1.081,.907,r)
     const height=opening*(mix(-top,down,v)*perimeter-(neon?.759:.434)*fall*(1-perimeter))
     const move=height*follow
     const deltaY=excursion*hinge*opening+bow*follow+move
     const center=pow(max(0,1-round),.84)
     const cavity=lining?pow(sin(v*PI),1.014)*center*(.027+.31*opening):0
     const smilePull=-(.137+.134*smile)*sm(.0,1.472,s)*sm(2.916,1.36,s)
     const jawFall=.397*opening*hinge
     const retract=sm(.061,1.43,s)*sm(2.33,1.365,s)*.789
     // The commissures glide back into the cheek with the smile. The
     // upper lip keeps the incisors forward of the moving mandible.
     const rail=opening*(-.118-.187*v)*center
     const flare=-.139*move
     const p=y+deltaY-lip
     const tuck=-.114*bell(p+1.249,.292)-.144*bell(p-1.588,.336)-.04*bell(p-2.249,.247)
     const deltaZ=-jawFall+back*(-cavity+smilePull-opening*retract+rail)+flare+tuck*opening*center*follow
     P.setY(k,-y-deltaY);P.setZ(k,z+deltaZ)
     if(paint>0)UV.setXY(k,.5+x*mix(1,1.322/width,paint)/20,.5+(y+paint*uvOffset*sm(.017,.493,opening))/20)
   }
   const a=P.array,norm=normals.array,L=a.length
   for(let j=0;j<movers.length;j++){
     const h=movers[j].k*3
     const a1=max(0,h-3),a2=min(L-3,h+3),b1=h-3*stride,b2=h+3*stride>=L?h:h+3*stride
     const x=a[a2]-a[a1],y=a[a2+1]-a[a1+1],z=a[a2+2]-a[a1+2]
     const i=a[b2]-a[b1],u=a[b2+1]-a[b1+1],v=a[b2+2]-a[b1+2]
     const A=u*z-v*y,B=v*x-i*z,C=i*y-u*x,n=1/(sqrt(A*A+B*B+C*C)||1)
     norm[h]=A*n;norm[h+1]=B*n;norm[h+2]=C*n
   }
   P.needsUpdate=UV.needsUpdate=normals.needsUpdate=true
 }
 return {mesh,articulate}
}