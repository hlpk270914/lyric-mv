import {T,U,vec,v3,PI,tau,deg,sin,cos,pow,max,min,sqrt,abs,fract,sat,mix,sm,step,seed,through,group,joint,rot,put,prism,grid,geo,faceGeo,compact,ring,ball,pipe,block,canvas,rgb,blend,tint,brass,lightGold} from './atelier.mjs'
import {hues} from './fireflies.mjs'
import {crane,diamond,pin} from './relics.mjs'
function shape(cell){
 const pts=[],colors=[],bar=[]
 const n=6,P=(a,y,w,x=0,z=0)=>[x+w*sin(a*tau/n),y,z+w*cos(a*tau/n)]
 function tri(A,B,C,col,lit=0,lines=[1,1,1]){
  pts.push(...A,...B,...C)
  for(let i=0;i<3;i++){
   colors.push(...rgb(col),lit)
   for(let j=0;j<3;j++)bar.push(lines[j]?(i===j?1:0):10)
  }
 }
 function quad(a,b,c,d,t,e=0,t2=t){
  tri(a,b,c,t,e,[1,0,1]);tri(c,d,a,t2,e,[1,0,1])
 }
 if(cell){
  // The underside is a suspended cut, dark at its core. Only a thin lip
  // of silver plate and the sixfold star sit on the plane of contact.
  for(let i=0;i<6;i++){
   const v=i%2,tip=[0,-1.147,0]
   const x=P(i,0,1),y=P(i+1,0,1),a=P(i,.001,.978),b=P(i+1,.001,.978)
   const l=P(i,-.096,.984),m=P(i+1,-.096,.984),e=P(i+.5,-.255,.892)
   const tail=P(i,-.432-v*.217,.636)
   const next=P(i+1,-.432-(1-v)*.217,.636)
   const t=P(i+.5,.001,.688),c=P(i,.001,.369),d=P(i+1,.001,.369),o=[0,.001,0]
   quad(x,y,b,a,0xffefcd,1)
   tri(a,b,t,0xedefff,.731);tri(c,t,d,0xc8ccff,.612)
   tri(a,t,c,0x91b1fc,.58);tri(b,t,d,0xb5d9ff,.48)
   tri(o,c,d,0xbca3fa,.69)
   quad(x,y,m,l,0xa4ebff,.85,0xe6edff)
   tri(l,m,e,0x7786ff,.44)
   tri(l,e,tail,0x6b70cc,.29)
   tri(m,e,next,0x8260bf,.21)
   tri(tail,e,next,0x6c8ed7,.38)
   tri(tail,tip,next,0x9094fa,.31)
  }
 }else{
  // An asymmetric termination with a swept axis. Thin long faces
  // dominate. A few bevels catch the sun only at grazing angles.
  for(let i=0;i<n;i++){
   const foot=j=>P(j,-.184,.793+.076*sin(7.91*j),-.116,.061)
   const tier=j=>P(j,.281+.198*sin(7.62*j),.97-.12*cos(9.21*j),-.074,-.052)
   const high=j=>P(j,.729+.103*sin(4.93*j),.764-.138*sin(7.8*j),.097,-.13)
   const x=foot(i),y=foot((i+1)%6),a=tier(i),b=tier((i+1)%6),c=high(i),d=high((i+1)%6)
   const e=P(i+.381,.838+.081*cos(i*17.69),.49,.15,-.128),tip=[.312,1,-.179]
   const f=P(i+.326,.31+.179*sin(i*4.27),.868,-.067,-.061)
   tri(x,y,f,0x5c65cd,.267);tri(x,a,f,0x8072cf,.26);tri(f,y,b,0x767cf1,.35)
   tri(a,c,f,0x7799f6,.45);tri(c,d,f,0x8498ea,.57);tri(d,b,f,0x7b64bf,.32)
   tri(c,e,d,0xb4d7ff,.53);tri(c,e,tip,0xc4b7ef,.59);tri(d,e,tip,0xf0eaff,.82)
   tri(x,y,[-.1,-.33,.12],0x5e5097,.16)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('facet',new T.Float32BufferAttribute(colors,4))
 g.setAttribute('bary',new T.Float32BufferAttribute(bar,3))
 g.computeVertexNormals()
 return g
}
function units(parent,cell,maxCount,feet){
 const g=shape(cell),level=new T.InstancedBufferAttribute(new Float32Array(maxCount*4),4)
 g.setAttribute('energy',level)
 const m=new T.ShaderMaterial({defines:cell?{CELL:1}:{},uniforms:{...U,feet:{value:feet}},side:T.DoubleSide,vertexShader:`
  attribute vec4 energy;
  attribute vec4 facet;
  attribute vec3 bary;
  varying vec3 Q,B;varying float key,ridge;
  varying vec4 projectGlass;
  varying vec3 P,N,F;
  varying vec3 arc;
  void main(){
   vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
   P=p.xyz;
   Q=position;B=bary;key=energy.z;ridge=energy.w;
   mat3 mat=mat3(instanceMatrix);
   N=normalize(mat*(normal/vec3(dot(mat[0],mat[0]),dot(mat[1],mat[1]),dot(mat[2],mat[2]))));
   F=facet.rgb;arc=vec3(energy.xy,facet.a);
   projectGlass=projectionMatrix*viewMatrix*p;gl_Position=projectGlass;
  }`,
 fragmentShader:`
  varying vec3 P,N,F,arc,Q,B;varying float key,ridge;
  varying vec4 projectGlass;
  uniform float clock,seaClip,fogFar,crystal;
  uniform vec3 mist,keyL,backdrop,tintSky;
  uniform sampler2D scenery;
  uniform float skyMix;
  uniform vec4 paperPan;
  vec3 throughGlass(vec2 bend){
    vec2 pt=(projectGlass.xy/projectGlass.w)*.5;
    float a=-paperPan.w;
    vec2 t=mat2(cos(a),-sin(a),sin(a),cos(a))*vec2(pt.x*1.77778,pt.y);
    vec2 q=vec2(t.x/1.77778,t.y)*paperPan.z+.5+paperPan.xy;
    return texture2D(scenery,clamp(q+bend,.001,.999)).rgb*tintSky;
  }
  uniform mat4 matSh;
  uniform float shadowOn,bias;
  uniform sampler2D shadeTex;
  uniform vec3 feet[8];
  float castShadow(){
   if(shadowOn<=.001)return 0.;
   vec4 wp=matSh*vec4(P,1.);
   vec3 cp=wp.xyz/wp.w*.5+.5;
   float edge=max(abs(cp.x-.5),abs(cp.y-.5));
   if(cp.z<0.||cp.z>1.||edge>.499)return 0.;
   float sh=0.;
   for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
    float o=textureLod(shadeTex,cp.xy+vec2(x,y)*.00132,0.).x;
    sh+=smoothstep(.0,.001,cp.z-bias-o);
   }
   return shadowOn*sh*(1.-smoothstep(.34,.495,edge))/9.;
  }
  float spark(float x,float w){return exp(-x*x/(w*w));}
  float triWave(float a){return abs(fract(a)-.5)*2.;}
  float stroke(float x,float w){
   float e=fwidth(x)*.501+.00001;
   return 1.-smoothstep(w-e,w+e,abs(x));
  }
  // A branch repeats along six axes of each interlocked crystal. The
  // returning pulse lights the veins before reaching the plates below.
  float vein(vec2 p){
   float phi=atan(p.y,p.x),rad=length(p);
   float k=1.04719755,angle=mod(phi,k)-.5*k;
   vec2 q=vec2(cos(angle),abs(sin(angle)))*rad;
   float t=stroke(q.y,.0051)*smoothstep(.043,.142,rad);
   float d=abs(q.x-1.727*q.y);
   float fil=stroke(d-.322,.0034)+stroke(d-.389,.0027);
   t+=fil*(1.-smoothstep(.126,.188,q.y));
   t+=.791*stroke(q.x+1.724*q.y-.31,.004)*(1.-smoothstep(.046,.084,q.y));
   t+=.533*stroke(q.x-.87,.0031);
   t+=smoothstep(.96,1.,rad)+.71*stroke(q.x+.577*q.y-.919,.004);
   t+=.84*smoothstep(.922,1.,spark(length(q-vec2(.687,0.)),.148));
   return t;
  }
  void main(){
   if(P.y<seaClip)discard;
   vec3 D=normalize(P-cameraPosition),n=normalize(N);
   if(dot(n,D)>0.)n=-n;
   vec3 r=reflect(D,n);
   float fall=smoothstep(-.41,.62,dot(keyL,n));
   float phi=dot(r,vec3(.81,-.38,.27));
   float shine=smoothstep(.882,.998,abs(dot(r,keyL)));
   float rim=pow(1.-abs(dot(n,D)),3.);
   float core=arc.z;
   float sx=Q.x+Q.z*.673;
   float sy=Q.y;
   float a=.57*phi+.4*core+fract(key)*.327;
   vec2 slope=vec2(sx+.814*sy,sy-.068*sx);
   float part=triWave(dot(slope,vec2(1.127,.972))+a*1.71);
   float ray=triWave(.957*sy-.706*sx+.957*a);
   float web=mix(ray,part,step(part,ray));
   float seg=dot(slope,vec2(-.65,.715))+.628*a;
   float cut=triWave(seg);
   float facet=.57*smoothstep(.15,.237,web)+.43*smoothstep(.598,.64,ray);
   float variation=sin(floor(key)*2.53+3.*a);
   float u=clamp(core*.616+.32*fall+.216*(.5+.5*r.y)+.06*variation,0.,1.);
   vec3 base=mix(vec3(.164,.16,.417),vec3(.34,.432,.784),smoothstep(.05,.614,u));
   base=mix(base,vec3(.74,.811,.99),smoothstep(.546,.914,u));
   vec3 tone=mix(vec3(.992,.704,.764),vec3(.34,.711,1.),.43+.51*sin(a*16.+phi));
   base=mix(base,tone,.113+.093*facet);
   vec3 c=mix(base,F,.146);
   float high=smoothstep(-.167,.939,sy);
   float w=length(fwidth(Q));
   float fade=1.-smoothstep(.054,.287,w);
   float fire=stroke(cut-.895,.018)*.154+stroke(web-.076,.067)*.168;
   c*=.816+.181*web+.126*facet+.083*cut+.105*high;
   c+=vec3(.998,.777,.597)*spark(ray-.37,.158)*.126;
   c+=vec3(.457,.612,.924)*(.152*part*part+.082*rim+.146*shine);
   float flick=spark(.391-.25*sx-.348*Q.z-sy,.063);
   float scarf=.5+.5*cos(16.*a+sx*4.314+sy*.613);
   vec3 spectrum=.5+.5*cos(vec3(0.,2.1,4.2)+14.*cut-.134*Q.y);
   float width=clamp(.052+1.43*w,.01,.17);
   float bend=triWave(2.6*seg+1.36*sy);
   c+=fade*(fire*tone+.27*flick*mix(spectrum,vec3(.93,.88,.96),.418)+.18*spark(bend-.37,width)*spectrum*scarf);
   c=mix(c,vec3(.286,.287,.639),.12*(1.-facet)*(1.-high));
   vec3 edge=B/max(fwidth(B),vec3(.0001));
   float feather=1.-smoothstep(.0,.812,min(edge.x,min(edge.y,edge.z)));
   float rand=fract(1.718*key);
   float etch=.28+.46*rand+.28*arc.x;
   vec3 pale=vec3(1.064,.891,1.013);
   float veins=0.;
   #ifdef CELL
    float top=smoothstep(-.05,.00,Q.y);
    float scale=length(Q.xz);
    veins=vein(Q.xz)*top;
    float altitude=smoothstep(-.84,.088,sy);
    vec3 surface=mix(vec3(.316,.303,.687),vec3(.638,.831,1.),.12+.53*ray+.35*cut);
    c=mix(c,surface,top*.59);
    c=mix(c,vec3(.138,.166,.411),.521*(1.-altitude));
    c+=vec3(.285,.361,.553)*.31*top*pow(1.-scale*.92,3.);
    c+=pale*veins*(.33+.461*arc.x)*(.17+.83*fade);
    c+=vec3(.84,.98,1.)*.14*spark(sy+.076,.013);
    c=mix(c,vec3(1.11,.979,.777),.718*smoothstep(.97,1.,arc.z));
    etch*=.68;
   #else
    float streaks=triWave(sx*21.38-sy*.29+15.*a);
    float trace=stroke(.79-.12*sy-streaks,.052)*(1.-smoothstep(.011,.057,w));
    c+=.046*trace+.093*spark(cut-.081,.073)*fade;
    c+=vec3(.44,.656,.94)*.173*smoothstep(.46,1.,high);
    c=mix(c,vec3(.33,.373,.746),.417*(1.-high));
    c=mix(c,vec3(1.14,1.045,.981),smoothstep(.793,1.,sy)*(.37+.24*fall));
    c+=spark(sy-.94,.134)*spectrum*.31;
   #endif
   c=mix(c,pale,feather*etch*(.24+.76*fade));
   vec3 behind=vec3(.127,.186,.376);
   if(skyMix>.0){
    vec2 refraction=r.xy*vec2(.017,.048)+vec2(-1.,1.)*(ray-.5)*.039;
    vec3 sampleGlass=throughGlass(refraction);
    behind=throughGlass(vec2(.0));
    #ifdef CELL
     float inside=.33+.193*cut+.116*web;
     c=mix(c,sampleGlass*1.08,inside*(1.-.73*veins*fade)*(1.-.79*feather));
     c+=vec3(.138,.138,.167)*veins*fade;
    #else
     c=mix(c,sampleGlass+vec3(.06,.052,.097),.17+.26*cut);
    #endif
   }
   float pulse=arc.x;
   vec3 radiance=mix(vec3(.19,.847,1.),vec3(.939,.17,.901),arc.y);
   c+=pulse*radiance*(.12+.16*arc.z+.117*rim+.174*shine+.118*veins);
   c=mix(c,c*.692+.381*radiance,.67*min(pulse,1.));
   #ifdef CELL
    if(clock>92.21&&clock<104.59){
     // Reflected surroundings and a fine line of cold light first.
     // Only the new current can disperse it into its opalescent colours.
     float wave=length((P-vec3(4.3,-7.6,-6.7))*vec3(1.,.26,.81));
     float front=454.*(clock-99.091)-wave;
     float opal=smoothstep(-3.,35.,front);
     float light=exp(-front*front/1581.);
     // Fold the reflected sky about each of the six edge normals.
     // The lower cut retains its own light after the sky changes.
     float phi0=atan(Q.z,Q.x);
     float a0=mod(phi0+.523598776,1.04719755)-.523598776;
     vec2 mirror=vec2(cos(a0),sin(a0))*scale;
     float m0=mirror.x, m1=abs(mirror.y);
     float bevel=smoothstep(.759,.853,m0)*top;
     float seam=stroke(.85-m0,.013)*top;
     float inlay=stroke(.777-m0,.0046)*top;
     float pillar=1.-smoothstep(.002,.026,abs(m1-.57735*m0));
     float fracture=step(.268,m1+.253*m0)+step(.621,m0-.36*m1);
     float glint=spark(m0*1.071+mirror.y*.772-.68+.27*cos(P.z*.042+clock*.861-.31*P.x*.024),.084);
     float prism=.5+.5*sin(phi0-a0+clock*.59+P.y*.077+P.z*.023);
     float starburst=stroke(m0+1.732*m1-.391,.0048);
     starburst+=.37*stroke(.72-m0-2.31*m1,.006);
     starburst+=.66*stroke(length(vec2(m0-.649,mirror.y))-.051,.005);
     float freeRay=stroke(fract(1.66*m0+.5)-.496,.0127)*.47;
     float glimmer=smoothstep(.641,.981,prism);
     float vein0=clamp(starburst*.661+veins*.556+.145*freeRay,0.,1.);
     float l=dot(c,vec3(.222,.687,.091));
     vec2 warped=r.xy*vec2(.018,.047)+(ray-.5)*vec2(.068,-.052);
     vec3 b=throughGlass(warped+vec2(.011*fracture,.023*mirror.y));
     vec3 under=throughGlass(vec2(.007,.018)*(1.-m0)+.018*vec2(sx,-sy));
     float L=dot(b,vec3(.2126,.7152,.0722));
     float reflection=.273+.237*core+.218*glimmer+.129*fracture;
     vec3 silver=vec3(.826,.915,1.016);
     vec3 flake=mix(under*.68+.03,b*.96+.08,top);
     flake*=.636+.31*ray+.233*glimmer;
     flake=mix(flake,mix(L*vec3(1.,.883,1.12),silver,reflection)*(.67+.243*l),.181+.338*bevel+.183*fracture);
     float engraving=fade*(vein0*.462+.123*feather)*top;
     float strokeEdge=.44*seam+.271*inlay+.162*pillar*top+.064*rim;
     float henna=clamp(engraving+strokeEdge+.32*feather*(1.-top),0.,1.);
     float angleEdge=1.-smoothstep(.031,.181,length(Q.yz)-.761);
     float support=length((P-vec3(57.,-8.,37.))*vec3(1.,.22,1.));
     float pressure=spark(support-281.*(clock-94.319),20.43);
     float stress=1.-smoothstep(29.,48.,support);
     stress*=smoothstep(94.07,94.359,clock)*(1.-smoothstep(95.16,95.78,clock));
     float cold=pressure+.567*stress;
     flake+=silver*(henna*(.644+.427*pulse+.473*cold)+.094*shine+.083*glint);
     flake+=vec3(.981,.923,1.11)*(.12*glimmer+.097*angleEdge)*glint*(.546+bevel);
     flake+=silver*(.107+.372*vein0*fade)*cold;
     flake+=vec3(.482,.617,1.)*spark(sy+.128,.082)*(.163+.482*glimmer);
     flake+=silver*bevel*(.034+.126*glimmer+.264*glint);
     float m=.497+.457*sin(.027*P.x-.022*P.z+1.159*clock+web*1.76+1.573*core);
     vec3 nacre=mix(vec3(.774,.647,.868),vec3(.33,.781,.948),smoothstep(.067,.53,m));
     nacre=mix(nacre,vec3(1.,.553,.716),smoothstep(.487,.892,m));
     nacre=mix(nacre,vec3(1.,.794,.492),smoothstep(.861,.991,m));
     vec3 illuminated=mix(flake,nacre*(.48+.291*l+.225*cut),.481)+nacre*(henna*.597+.136*pulse);
     c=mix(flake,illuminated,opal);
     c+=light*(.236+.367*henna)*vec3(1.,.916,.96);
    }
   #endif
   float dist=length(P-cameraPosition);
   float contact=0.;
   for(int i=0;i<8;i++){
     vec3 q=feet[i]-P;
     vec3 d=q*vec3(.12,.18,.09);
     contact=max(contact,exp(-dot(d,d))+.23*exp(-.115*dot(d,d)));
   }
   c*=1.-.49*contact-.21*castShadow()*(1.-min(contact,.93));
   c=mix(c,min(c,vec3(1.))*.4+vec3(.085,.071,.16),crystal);
   c=mix(c,mist,smoothstep(.14*fogFar,.94*fogFar,length(P-cameraPosition)));
   c*=mix(1.,.49+.52*backdrop.z,smoothstep(backdrop.x,backdrop.y,length(cameraPosition-P)));
   c-=.417*max(vec3(0.),c-.693);
   #ifndef CELL
    float haze=smoothstep(.0,.891,Q.y+(key-.35)*.018);
    if(skyMix>.0)c=mix(c,behind,ridge*(.34+.66*(1.-haze)));
   #endif
   gl_FragColor=vec4(c,1.);
  }`})
 const mesh=new T.InstancedMesh(g,m,maxCount),tmp=new T.Object3D()
 mesh.frustumCulled=false;mesh.count=0;parent.add(mesh)
 function add(p,r,h,turn=[0,0,0],amp=0,hue=.1,z=r,seed=2.711,ridge=0){
  if(r<.05||h<.05||mesh.count>=maxCount)return
  tmp.position.copy(v3(p));rot(tmp,...turn)
  tmp.scale.set(r,h,z);tmp.updateMatrix()
  const i=mesh.count++;mesh.setMatrixAt(i,tmp.matrix)
  level.setXYZW(i,amp,hue,seed,ridge)
 }
 function start(){mesh.count=0}
 function finish(){mesh.visible=!!mesh.count;if(mesh.count){mesh.instanceMatrix.needsUpdate=true;level.needsUpdate=true}}
 return {add,start,finish}
}
function sheet(scene){
 const paper=group(scene),[g,tex]=canvas(256,356)
 g.fillStyle='#ffe5af';g.fillRect(0,0,256,356)
 g.fillStyle='#fff1c9';g.fillRect(8,8,240,340)
 g.strokeStyle='#b97d37';g.lineWidth=2;g.strokeRect(17,19,222,318)
 g.strokeStyle='#c68d44';g.lineWidth=1.1;g.strokeRect(22,24,212,308)
 g.translate(128,167);g.fillStyle='#e88d28'
 for(let i=0;i<12;i++){g.beginPath();g.ellipse(0,37,7,23,0,0,tau);g.fill();g.rotate(PI/6)}
 g.beginPath();g.arc(0,0,15,0,tau);g.fill()
 for(let i of [-1,1]){g.fillRect(-77,i*85,154,2);g.fillRect(-53,i*93,106,1)}
 for(let s of [-1,1]){
  const fn=(u,v)=>[s*u*10,13.88-27.76*v,.28*sin(u*PI)+1.7*u*u+.71*cos(v*tau)]
  const f=grid(paper,9,6,fn,0xffefb1,8,{tex})
  const uv=f.geometry.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setX(j,.5+s*uv.getX(j)*.5)
 }
 compact(paper);return paper
}
function darkSphere(parent){
 const body=group(parent)
 const g=new T.SphereGeometry(1,100,80)
 const mat=new T.ShaderMaterial({uniforms:{clock:U.clock},vertexShader:`
 varying vec3 P,N;void main(){N=normalize(normalMatrix*normal);P=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(P,1.);}`,
 fragmentShader:`
 varying vec3 P,N;uniform float clock;
 void main(){
  float co=1.-max(0.,dot(normalize(N),-normalize(P)));
  vec3 c=vec3(.021,.009,.061)+vec3(.13,.48,.55)*pow(co,4.)+vec3(1.,.78,.69)*pow(co,12.);
  float r=length(N.xy),a=atan(N.y,N.x);
  float t=exp(-256.*abs(r-.93));
  c+=t*vec3(.22,.65,.68)*(.5+.5*cos(5.*a-clock));
  gl_FragColor=vec4(c,1.);
 }`})
 body.add(new T.Mesh(g,mat));return body
}
export function elements(scene,fx){
 const feet=Array.from({length:8},()=>vec(0,1e4,0))
 const nodes=units(scene,true,580,feet),peaks=units(scene,false,1300,feet)
 function contacts(actors){
  let j=0
  for(const actor of actors)if(actor.root.visible)for(const shoe of actor.feet)shoe.support.getWorldPosition(feet[j++])
  for(;j<8;j++)feet[j].set(0,1e4,0)
 }
 const birds=[],pages=[],cranes=[crane(null),crane(null)],paper=sheet(null),core=darkSphere(scene)
 const gem=diamond(scene),xform=new T.Quaternion()
 for(const o of [cranes[1].root])o.traverse(q=>{
  if(q.isMesh){
   const f=q.geometry.attributes.ink
   for(let k=0;k<f.count;k++){
    const a=f.getY(k),b=f.getZ(k),h=b*.68
    f.setXYZ(k,h*.8,.44+.63*a,.54+.66*b)
   }
   const v=q.geometry.attributes.mark
   for(let k=0;k<v.count;k++)if(v.getX(k)===4)v.setX(k,7)
  }
 })
 let n=0,m=0
 function start(){
  for(let o of birds)o.root.visible=false
  for(let o of pages)o.visible=false
  nodes.start();peaks.start()
  gem.visible=false;core.visible=false;n=0;m=0
 }
 function end(){nodes.finish();peaks.finish()}
 function bird(p,t,s=.74,turn=[0,65,0],fold=0,green=false){
  if(s<.003)return
  if(!birds[n]||birds[n].green!==green){
   if(birds[n])birds[n].root.removeFromParent()
   const proto=cranes[green?1:0],root=proto.root.clone()
   scene.add(root);birds[n]={root,wings:root.children.filter(d=>d.userData.bone),green}
  }
  const {root,wings}=birds[n++]
  root.visible=true;root.position.copy(v3(p));root.scale.setScalar(s)
  rot(root,...turn);wings.forEach((g,i)=>rot(g,0,0,(i?1:-1)*mix(23+28*sin(t*7.6),86,fold)))
  return root
 }
 function page(p,s=.91,turn=[0,0,0]){
  if(s<.002)return
  if(!pages[m]){pages[m]=paper.clone();scene.add(pages[m])}
  const root=pages[m++];root.visible=true;root.position.copy(v3(p));root.scale.setScalar(s);rot(root,...turn);return root
 }
 function singular(p,r){
  core.visible=r>.01;core.position.copy(v3(p));core.scale.setScalar(max(.001,r))
 }
 function jewel(p,s=1,angle=0){
  gem.visible=s>.001;gem.position.copy(v3(p));gem.scale.setScalar(s);rot(gem,7,angle,3);return gem
 }
 function ridge(xpos,ypos,zpos,t,opts={}){
  const {radius=1020,height=435,n=235,advance=2,pulse=-2,rate=0,angle=0,drop=0}=opts
  const list=fx.table
  for(let j=0;j<n;j++){
   const [a,b,c,d,e]=list[j+633]
   if(j%23!==0||a>.273&&a<.707)continue
   const f=fract(a+t*rate)
   const x=xpos+(f-.5)*radius*2,z=zpos-(b*.88+e*.13)*radius*.76
   const fr=.5+.5*sin(f*29+b*4)
   const rise=(.22+.48*fr+.3*e)*(.28+.74*c*c)*sm(advance+.15,advance-.08,f)
   const h=height*rise*(1.03+.37*d+.021*sin(t*.7+d*7))
   const active=Math.exp(-((f-pulse)**2)/.0062)
   const r=height*(.032+.079*d)*sm(0,.19,rise)
   const twist=angle+(d-.5)*32
   for(let k=0;k<8;k++){
    const slope=k===0?0:(k%2?1:-1)*(.48+.66*sin(k*3.71+.83))
    const f=k===0?1:.186+.628*fract(53.71*c+2.91*k)
    peaks.add([x+slope*r*2.7,ypos-drop*b-.6*height,z+1.65*r*cos(2.1*k)],r*f*1.186,h*f,[e*22-17+4.1*cos(k),a*360+k*56,twist-slope*12],active*.81,d,r*f*.886,1.761*d+.31*k,1)
   }
   if(active>.22)fx.add(x-h*sin(twist*deg),ypos+h-drop*b-.6*height,z,29+e*46,hues[1][j%3],active*.7,0)
  }
 }
 function bridge(a,b,count,r,t,opt={}){
  const {cols=1,progress=1.22,boost=-1,delay=.18,gap=-1,close=0,lift=0,slope=0,curl=0,thick=.98,reverse=0}=opt
  const A=v3(a),B=v3(b),D=B.clone().sub(A),side=vec(-D.z,0,D.x).normalize()
  for(let c=0;c<cols;c++)for(let j=0;j<count;j++){
   const center=c-Math.floor(cols/2),i=j+.5*(c%2)
   const f=i/(count-1),v=reverse?1-f:f
   const phase=sm(v+abs(center)*.048-delay,v+abs(center)*.048,progress)*(abs(f-gap)<.061?sm(.5+(f-gap)*4-.25,.75+(f-gap)*4,close):1)
   if(phase<.01)continue
   const pulse=Math.exp(-((v-boost)**2)/.021)
   const p=A.clone().addScaledVector(D,f).addScaledVector(side,center*r*1.49)
   p.y+=sin(f*PI)*lift-(1-phase)*r*1.74+cos(f*tau+t*1.5)*curl
   const twist=Math.atan2(-D.z,D.x)/deg
   const vein=.5+.5*cos(5.017*i+2.64*c)
   const skirt=r*thick*(.417+.618*vein+.104*center)
   const width=r*(.991-.08*abs(center)*vein)*phase
   nodes.add(p,width,skirt*phase,[0,twist,slope+(1-phase)*31],pulse*.96,.58+.39*sin(i*.62+t*2),width,1.127*c+.718*i+.86)
   if(pulse>.31||phase<.92)fx.gleam(p.clone().add(vec(0,1,0)),r*.94,hues[pulse>.3?1:0][1],.27+.39*pulse)
  }
 }
 start()
 function rock(p,r,h,turn,amp=0,hue=.12,z=r){
  peaks.add(p,r*.782,h,turn,amp,hue,z*.884)
  if(h>118&&h>r*3.08&&amp<1.5){
   const w=6*sm(118,173,h),P=v3(p)
   for(let j=0;j<6;j++){
    const rise=sm(j-.33,j+.96,w)
    const k=(j%2?-1:1),f=(.327+.45*fract(j*.273+.194))*rise
    peaks.add([P.x+r*k*(.59+1.26*(j%3)*.5),P.y,P.z+z*sin(2.97*j+1.3)],r*f*.731,h*f,[turn[0]+12*sin(j),turn[1]+52*j,turn[2]-k*(8+1.93*j)],amp*.76,hue)
   }
  }
 }
 return {start,end,contacts,cell:nodes.add,rock,bird,page,singular,jewel,ridge,bridge}
}