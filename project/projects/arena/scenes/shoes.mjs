import {T,S,PI,tau,deg,sin,cos,sqrt,pow,max,min,sat,sm,abs,vec,group,rot,ball,block,grid,wire,pipe,ring,strap,comet,prism,bow,sun,brass,lightGold,snow,skin,night,blend,U,put,tint,mix,loft,through,sample} from './atelier.mjs'
import {tassel,velvet,gloss,ube,alba,green,deepGreen,tea,ochre,lace,azure,magenta} from './couture.mjs'

const toe=t=>.91*sm(.59,1,t)
const soleArc=(t,twin)=>toe(t)+(twin?.367*Math.exp(-(((t+.076)/.294)**2)):3.97*sm(.343,-.621,t))
export const tread=(t,twin)=>[soleArc(t,twin)-(twin?8.26:7.35),3.27+8.86*t]
export function footwear(g,s,id,shin){
 const twin=id<2,N=id===1,F=id===2,A=id===3
 const h=twin?8.26:7.35,param=twin?3.77:1.04
 const edgeColor=twin?0x382752:F?0x62281a:0x194438
 const leather=twin?(N?0x251a4f:0x312750):F?0xffebd7:0xfffbf6
 const w=t=>(twin?4.48:F?4.013:3.65)+(twin?.556:.269)*t+(twin?.26:.502)*sm(.1,.36,t)-(twin?0:.948*sm(.521,1,t))-1.171*Math.exp(-(((t+.181)/.298)**2))
 function point(t){
  const y=soleArc(t,twin)-h
  const z=3.27+8.86*t
  const width=w(t)*sqrt(max(0,1-t*t))
  const top=y+param
  const height=through(t,[[-1,.32],[-.94,1.29],[-.71,2.14],[-.433,2.48],[-.224,2.11],[.01,1.46],[.264,.28],[.512,-1.055],[.714,-1.74],[.907,-2.54],[1,-3.381]])[0]-(twin?0:.66*sm(-.3,.3,t))
  const side=top+.31+sm(-.31,-.91,t)*(twin?2.64:1.34)+.12*cos(t*4.56)
  return {y,z,width,top,height,side}
 }
 function rim(u,f,expand=0){
   const a=tau*u,t=cos(a)
   const {y,z}=point(t)
   return [sin(a)*(w(t)+expand),y+f*param,z+t*.219*expand]
 }
 // The heel lift, shank and welt all share the toe used by the foot solver.
 grid(g,86,9,(u,v)=>rim(u,v,-.19*(1-v)+.041*sin(PI*v)),(u,v)=>{
  if(!twin)return blend(edgeColor,F?0x995132:green,.53*v)
  const arg=u*tau
  const hue=.414+.29*sin(3*arg+v*.33)+.264*cos(6*arg-v*.39)
  return blend(0x7168bd,0xa9dcff,hue)
 },twin?25:6)
 grid(g,86,4,(u,v)=>{
   const [x,y,z]=rim(u,0,-.19)
   return [x*v,mix(y,point((z-3.27)*v/8.86).y,1-v),3.27+(z-3.27)*v]
 },edgeColor,6)
 const band=(a,b,r,c,k)=>grid(g,88,3,(u,v)=>rim(u,mix(a,b,v),r),c,k)
 band(.018,.076,.042,edgeColor,6)
 band(.813,1.024,.059,twin?lightGold:edgeColor,twin?4:6)
 band(.981,1.016,.088,twin?0xd99868:F?0x8d5f49:0x92ae93,6)
 if(N)band(.763,.948,.108,0xff58e6,7)
 if(!twin){
  const size=F?1.524:.818
  const heel=(u,v)=>{
    const a=tau*u,R=(size-.221*sin(v*PI)+.491*v*v)
    const smooth=x=>Math.sign(x)*pow(abs(x),.512)
    return [R*smooth(sin(a)), -h+4.73*v, -3.09+R*.952*smooth(cos(a))-.12*v]
  }
  grid(g,32,14,heel,F?0xdfac87:deepGreen,6)
  grid(g,32,2,(u,v)=>{
   const [x,y,z]=heel(u,v*.087);return [x*1.037,y,(z+3)*1.037-3]
  },edgeColor,6)
  grid(g,32,2,(u,v)=>{
   const [x,y,z]=heel(u,0);return [v*x,y,(z+3.09)*v-3.09]
  },edgeColor,6)
 }
 if(!twin){
  // Rows from the welt to the leg. The same fitted sections are used
  // for the upper, the two edges of the tongue and the shoelaces.
  const upper=(u,v,r=0)=>{
    const a=u*tau,t=cos(a),b=sin(a),h=point(t)
    const side=sm(.24,-.93,t),front=sm(.08,.98,t)
    const soft=F?.084*sin(11*a-.12*sin(v*21))*sm(.37,.55,v):0
    const calf=F?1:0
    const [x,y,z]=through(v,[
     [0,w(t)-.013,h.top-.038,3.27+8.86*t],
     [.089,w(t)+.046,h.top+.721+.038*front,3.27+8.902*t],
     [.19,w(t)+.048-.134*side,h.top+1.115+front*.051,3.124+8.617*t],
     [.26,mix(w(t),3.747,.269+.302*side),-3.652+3.032*side+.295*front,2.84+7.636*t+.424*front],
     [.36,3.496+.484*front+.148*calf,-2.838+2.78*side+.481*front,1.626+6.047*t+.621*front+.244*side],
     [.445,3.126+.291*calf,-1.354+2.172*side+.359*front,.773+4.625*t+.512*front+.33*calf*t],
     [.509,2.957+.537*calf,.153+1.56*side+.145*front,.45+3.746*t+.282*front+.379*calf*t],
     [.572,2.824+.668*calf,1.775+.991*side,.16+3.237*t+.496*calf*t],
     [.661,2.808+.739*calf,3.862+.052*side,.048+2.96*t+.693*calf*t],
     [.747,2.923+.854*calf,6.28,-.04+3.043*t+.846*calf*t],
     [.815,3.043+.806*calf,8.081,-.091+3.182*t+.828*calf*t],
     [.911,3.051+1.112*calf,10.61,-.113+3.188*t+1.13*calf*t],
     [1,2.853+1.773*calf,13.18,-.269+2.962*t+1.819*calf*t]
    ])
    const rumple=soft*(1-.79*front)+.178*sin(57*v+a*2.74)*sm(.4,.59,v)*sm(.81,.555,v)*(1.-front)*calf
    const shell=r+rumple
    const eh=sm(.12,.287,v)*sm(.61,.306,v)
    return [b*(x+shell),y+shell*eh*.68,z+t*shell]
  }
  if(F){
   const rose=0x974f32,hide=0xffeee3
   grid(shin,96,84,upperPoint,hide,30)
   function upperPoint(u,v){return upper(u,v)}
   // Two fitted panels meet each other under the laces.
   const vamp=(u,v,r=0)=>upper((u-.5)*(.223-.05*v),.325+.593*v,.06+r)
   grid(shin,19,46,(u,v)=>vamp(u,v),(u,v)=>blend(0xf5dfc4,0xa6654b,.39*pow(abs(2*u-1),3)),30)
   for(const d of S){
    wire(shin,v=>vamp(.5+.497*d,v),.074,rose,6,{n:43})
    wire(shin,v=>vamp(.5+.449*d,v),.027,0xffe587,4,{n:39})
    const panel=(u,v)=>upper(d*(.104+.379*u),.343+.06*v+.144*sm(0,.71,u)-.032*sin(5.71*u),.073)
    for(const edge of [0,1])wire(shin,u=>panel(u,edge),edge?.036:.067,edge?0xf1c193:0xad7145,6,{n:47})
   }
   wire(shin,u=>upper(u,1),.134,rose,6,{n:61})
   wire(shin,u=>upper(.5,.431+.566*u,.08),.071,0xbf8c64,6,{n:23})
   for(let j=0;j<8;j++){
    for(const d of S){
     const x=.5+d*.377,y=(j+.249)/8.54
     const [a,b,c]=vamp(x,y,.101)
     ball(shin,a,b,c,.241,.211,.187,0x87421e,4,{res:9,rows:5})
     const hoop=ring(shin,a,b+.072,c+.063,.183,.057,0xefbc75,4,{seg:14,rad:5})
     rot(hoop,-57*sm(.613,0,y),17*d)
     wire(shin,u=>{
       const [x0,y0,z0]=vamp(.5+d*.383*(1-2*u),y+u*.109,.144+(.036+(d>0?.183:0))*sin(PI*u))
       return [x0,y0+.087,z0+.046]
     },.127,0x673024,6,{n:15})
    }
   }
   wire(shin,u=>vamp(.121+.758*u,.917,.218),.127,0x673024,6,{n:15})
  }else{
   // The ivory shoe wraps one continuous opening around the foot.
   const lip=u=>{
    const f=cos(tau*u)
    return .372-.045*f+.008*sm(.41,.916,f)+.153*sm(-.12,-1,f)
   }
   const pump=(u,v,r=0)=>upper(u,lip(u)*v,.094+r)
   grid(shin,96,42,(u,v)=>upper(u,.896*v,-.049),skin,1)
   grid(shin,112,31,pumpPoint,0xfffcf2,31)
   function pumpPoint(u,v){return pump(u,v)}
   wire(shin,u=>pump(u,1,.023),.078,0xc7af87,4,{n:108})
   wire(shin,u=>pump(u,.946,.018),.031,0xf0dcbf,6,{n:108})
   const satin=(t,v,d)=>{
      const u=d*(t-.5)*.996
      return upper(u,.553+.241*t+.055*(v-.5),.121+.094*(d>0?1:0))
   }
   for(const d of S){
     grid(shin,61,6,(t,v)=>satin(t,v,d),(u,v)=>blend(0xfffbfa,0x9ac7b7,.334-.316*sin(PI*v)),31)
     for(const z of [0,1])wire(shin,t=>satin(t,z,d),.045,0xc9a974,4,{n:53})
   }
   const tie=rot(group(shin,[s*3.227,5.427,-.691]),-6,67*s,9*s)
   bow(tie,[0,0,0],.897,green,.789)
   ball(tie,0,0,.51,.436,.462,.284,0xc3e0c4,4)
   const bud=rot(group(g,[0,-2.83,10.34]),-45,0,-6*s)
   bow(bud,[0,0,0],.516,green,0)
   for(const d of S){
    const strip=(u,v)=>{
     const a=d*(.007+.046*u+.023*(v-.5))
     return pump(a,.974-.318*u-.062*abs(2*v-1)*u*u,.073+.124*sin(PI*u)+.083*(1-u))
    }
    grid(shin,18,8,strip,green,6)
    wire(shin,u=>strip(u,.878),.033,0x819874,6,{n:15})
   }
   for(let j=0;j<7;j++){const a=j/7*tau;ball(bud,.417*cos(a),.381*sin(a),.405,.152,.148,.132,0xffea9a,4,{res:9,rows:5})}
   ball(bud,0,0,.482,.369,.361,.291,brass,4)
  }
  return
 }
 grid(g,84,9,(u,v)=>{
   const a=tau*u,t=cos(a),{top,side,z}=point(t)
   return [sin(a)*(w(t)-.075*v+.022*sin(PI*v)),mix(top-.042,side,v),z]
 },leather,26)
 function crown(t,v,r=0){
   const a=PI*v,{width,side,height,z}=point(t)
   const rise=(height-side)*sm(0,.167,1-abs(t))
   return [cos(a)*(width-.082*sqrt(1-t*t)+r*.59),side+(rise+r)*pow(max(0,sin(a)),.775),z]
 }
 const vamp=(u,v)=>crown(-cos(u*PI),v)
 grid(g,84,38,vamp,A?skin:leather,A?1:26)
 {
  const f=(u,v)=>crown(.174+u*.306,v,.121)
  grid(g,7,36,f,N?0x915ace:0x7160b3,26)
  for(const u of [0,1])wire(g,v=>f(u,v),.056,0xd6a35a,4,{n:22})
  const center=.5+s*.192
  const clasp=(u,v)=>{
    const [x,y,z]=f(.493+.322*v,center+.069*u)
    return [x*1.041,y+.071,z+.042]
  }
  for(let k of S){
    wire(g,v=>clasp(k,v*2-1),.117,brass,4,{n:14})
    wire(g,u=>clasp(u*2-1,k),.119,lightGold,4,{n:12})
  }
  wire(g,v=>clasp(.0,v*1.39-1.097),.106,0xffc470,4,{n:15})
  // Knit lining under the warmers, velvet loops outside the counter.
  loft(shin,[[9.6,3.622,3.893,0,-.323],[5.1,3.454,3.707,0,-.104],[2.34,3.212,3.399],[.21,3.187,3.286],[ -1.504,2.66,2.83]],0xfffbff,6)
  const heelTie=rot(group(g,[0,-.192,-6.321]),-6,180,0)
  bow(heelTie,[0,0,0],1.068,velvet,.808)
  ball(heelTie,0,0,.873,.51,.424,.256,N?0xff62d1:0xe2b977,4)
  // A short velvet bridge seats the knot against the heel.
  block(g,0,-.792,-5.742,1.288,2.57,1.341,velvet,6)
  wire(g,u=>crown(.801-.154*(2*u-1)**2,.177+.646*u,.026),.064,0x512e80,6,{n:33})
  const stitch=u=>crown(.91-.246*(2*u-1)**2,u,.029)
  wire(g,stitch,.057,0x736198,6,{n:29})
  warmers(shin,s,N)
 }
}
function warmers(g,s,N){
 const h=N?22.31:23.84
 // The knitting folds in alternating slants, from the top of the
 // instep to the plain ribbing. The inside edge is kept above the shin.
 const field=(u,v)=>{
   const a=(u-.5)*tau,b=sin(a*3+.47*sin(a*2))
const wave=2*.919*Math.asin(.9991*sin(3.0*a+.172))*.72
   const tilt=1.58*sin(PI*v*4.661+s*.319)*wave+.91*cos(2*a+2.832*v)
   const p=v*24.761+tilt+.361*sin(2*a-.413*v)
   const t=sm(.012,.224,v)*sm(.897,.75,v)
   const ridge=1-2*Math.acos(.993*sin(p))/PI
   const fold=sin(.7)*ridge-.27*sin(2*p-1.71)+.21*cos(3*a+2*p)*sin(a)
   const bottom=sm(.23,0,v)
   const r=3.966+1.127*sm(.114,.707,v)+.437*sm(.524,.92,v)+t*(.311+.831*fold)+bottom*.994
   const flap=bottom*(.337-1.146*cos(3.0*a+.37))+.449*sin(2*a-1.58)
   const y=-.762+h*v+flap+t*(.493*ridge-.249*b+.51*wave)
   const z=(r+.435+.27*v+.361*bottom)*cos(a)-1.013*v
   const depth=sm(.29,-.62,ridge)
   const faces=.127+.697*t*sm(.002,.821,depth)+.239*pow(max(0,sin(1.63*p-1.291)),4)
   return [[r*sin(a),y,z],faces*t]
 }
 const fn=(u,v)=>field(u,v)[0]
 const color=(u,v)=>blend(0xfff9ff,0xb897df,.004+.329*field(u,v)[1])
 grid(g,92,94,fn,color,6)
 for(const i of [0,1]){
   grid(g,92,5,(u,v)=>{
     const [x,y,z]=fn(u,i),w=1-.146*v
     return [x*w,y+.23*v*(i===1?-1:1),z*w]
   },0xffecf3,6)
   wire(g,u=>fn(u,i),.071,0xb987bf,6,{n:92})
 }
 const rib=(u,v)=>{
   const [x,y,z]=fn(u,.837+v*.163)
   const r=1.033+.014*sin(PI*28*u)+v*.013
   return [x*r,y+.082,z*r]
 }
 grid(g,140,15,rib,(u,v)=>tint(0xfff5ff,1-.121*pow(max(0,cos(28*PI*u)),5)),6)
 for(let i=0;i<14;i++)wire(g,v=>rib(i/14,v),.039,0xb292b6,6,{n:13})
 wire(g,u=>rib(u,0),.052,0xd2b7e2,6,{n:92})
 const tr=rib(.5+(N?-s*.157:s*.097),.137)
 const clasp=rot(group(g,[tr[0]*1.16,tr[1],tr[2]*1.156]),-4,(N?-s*46:s*35),(N?-12:6)*s)
 comet(clasp,0,0,.442,2.536)
 for(let j=0;j<6;j++){
   const a=ring(clasp,0,-2.551-.711*j,.52+.137*j,.413,.107,0xe6a754,4,{seg:12,rad:5})
   rot(a,0,j%2?56:3,0)
 }
 comet(clasp,0,-7.591,1.328,1.526)
 const gem=(N?-1:1)*s
 const mid=[gem*3.718,1.324,3.844]
 ball(g,...mid,1.061,.756,1.163,0x8776b7,6)
 const mount=rot(group(g,mid),-17,gem*34,s*14)
 comet(mount,0,0,.975,2.127)
}