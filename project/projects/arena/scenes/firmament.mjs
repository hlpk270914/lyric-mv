import {T,vec,rgb,blend,mix,seed,PI,tau,sin,cos,max,sm,fract,U} from './atelier.mjs'
import {plates} from './plates.mjs'
const vert=`
 varying vec3 ray;
 varying vec2 fpos;
 void main(){
  fpos=uv;
  ray=vec3(vec4(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.,0.)*viewMatrix);
  gl_Position=vec4(position.xy,.999999,1.);
 }
`
const frag=`
 varying vec3 ray;
 varying vec2 fpos;
 uniform float clock,storm,shimmer,veil,orbit,sol,stars,water,seaY,level;
 uniform vec3 zenith,low,fog,cloud,gilt,starColor,sunPos,planetPos;
 uniform sampler2D noiseTex,reflection;
 uniform float silver;
 uniform vec4 pan;
 uniform sampler2D backdropArt;
 uniform vec3 grade;
 uniform vec3 haze;
 uniform float painted,closed;
 float hash(vec2 p){
  vec3 x=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));x+=dot(x,x.yzx+19.19);return fract((x.x+x.y)*x.z);
 }
 float noise(vec2 p){return textureLod(noiseTex,(p+.5)/512.,0.).r;}
 mat2 turn(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
 float fbm(vec2 p){
  float x=.0,f=.526;
  mat2 m=mat2(1.61,-1.28,1.28,1.61);
  for(int i=0;i<6;i++){
   x+=noise(p)*f;p=m*p+31.37;f*=.496;
  }
  return x;
 }
 float speck(vec2 p,float dens){
  vec2 a=floor(p),v=fract(p)-.5;
  float h=hash(a);
  vec2 off=vec2(fract(h*123.2),fract(h*132.1))*.64-.32;
  float r=length(v-off)*mix(11.,3.37,pow(h,84.));
  return smoothstep(1.-dens,1.,h)*exp(-r*r)*(.79+.21*sin(clock*(1.+h)+5689.*h));
 }
 float layerCloud(vec2 p){
  float n=fbm(p);
  vec2 q=p*.92+n*.94;
  return n*.73+fbm(q+.51*clock*.08)*.31;
 }
 vec3 upper(vec3 rd){
  float t=clock*.013,s=clamp(rd.y,0.,1.);
  float az=atan(rd.x,-rd.z),h=asin(clamp(rd.y,-1.,1.));
  vec2 a=vec2(az,h);
  vec2 uv=vec2(rd.x-.74*rd.z,rd.y+.15*rd.x+.14*rd.z);
  vec3 color=mix(low,zenith,1.-exp(-abs(s)*3.1));
  vec3 L=normalize(sunPos);
  float sun=max(0.,dot(L,rd));
  float disc=length(rd-L);
  float scatter=exp(-disc*5.43);
  float m=fbm(uv*4.7+vec2(t*.57,1.23)),ridge=fbm(uv*11.5+2.*m+t*.27);
  float gap=abs(uv.y-.25+sin(uv.x*3.6+1.1)*.12+ridge*.43-.22);
  float dust=exp(-gap*9.)*mix(.12,1.,m)*smoothstep(.21,.68,ridge);
  color+=stars*(mix(starColor,vec3(.94,.38,.87),smoothstep(.46,.74,m))*dust*.86+starColor*.19*pow(m,3.5));
  float small=speck(a*147.+vec2(t*.14,t*.25),.108)*.72+speck(a*411.+vec2(0.,t*.61),.37)*.5+speck(a*51.+t*.23,.056)*1.23;
  color+=mix(starColor,vec3(1.,.93,.84),m)*small*stars*(.28+1.6*dust);
  vec3 planet=normalize(planetPos);
  float dd=length(rd-planet)/.247;
  if(orbit>.01){
    vec3 B=normalize(cross(vec3(0.,1.,0.),planet));
    vec3 E=cross(planet,B);
    vec2 ap=vec2(dot(rd,B),dot(rd,E))/.247;
    vec2 band=turn(.25)*ap;
    float R=length(vec2(band.x,band.y*5.3));
    float dn=sqrt(max(0.,1.-dd*dd));
    vec3 pn=normalize(vec3(ap,dn));
    float l=dot(pn,normalize(vec3(-.7,.45,-.17)));
    float noiseband=fbm(ap*vec2(3.,31.)+t);
    vec3 c=mix(zenith*.44,starColor*.69,smoothstep(-.13,.73,l)*(.6+.73*noiseband));
    c+=mix(gilt,starColor,.56)*pow(max(0.,dd),12.)*(.07+.73*max(0.,l+.23));
    float front=step(0.,band.y)+step(1.,dd);
    float b=(smoothstep(1.15,1.19,R)-smoothstep(2.16,2.28,R))*(.28+pow(noise(vec2(R*148.,0.)),2.))*(1.-.8*smoothstep(.015,.004,abs(R-1.53)));
    if(dot(planet,rd)>.78){
     color=mix(color,c,(1.-smoothstep(.996,1.003,dd))*orbit);
     color+=orbit*(starColor*.34*exp(-abs(dd-1.)*18.)+b*.48*mix(gilt,starColor,.68)*clamp(front,0.,1.));
    }
  }
  color+=gilt*(pow(sun,7.)*.27+scatter*.39+.012/(.009+disc))*sol;
  float halo=exp(-abs(disc-.053)*254.);
  color+=sol*gilt*(halo*.58+smoothstep(.048,.046,disc));
  vec2 q=rd.xz*1.08/(.13+abs(rd.y))*1.39;
  float cloudBase=layerCloud(q+vec2(t,.1));
  float aCloud=smoothstep(.49,.73,cloudBase)*.75+smoothstep(.32,.75,cloudBase)*.26;
  float e=layerCloud(q*1.99-vec2(t*.63,1.6));
  float cover=smoothstep(.41,.69,e)*.87;
  vec3 cumulus=mix(zenith*.69,cloud,clamp((cloudBase-.45)*3.+pow(sun,4.)*.63,0.,1.));
  cumulus+=gilt*(.19+.81*pow(sun,9.))*exp(-abs(cloudBase-.553)*25.);
  color=mix(color,cumulus,aCloud*veil*.91);
  color=mix(color,mix(zenith*.7,cloud*.91,smoothstep(.36,.79,e)),cover*veil*.74);
  float rayA=atan((rd.y-L.y)+.0001,dot(rd-L,normalize(cross(L,vec3(0.,1.,0.)))));
  color+=gilt*pow(sun,6.)*pow(noise(vec2(rayA*43.+clock*.06,.343)),3.)*.115*sol;
  color=mix(color,fog,smoothstep(.135,-.108,h)*storm);
  return color;
 }
 void main(){
  vec3 d=normalize(ray);
  if(painted>.0001){
   vec2 pt=fpos-.5;
   vec2 t=turn(-pan.w)*vec2(pt.x*1.7777778,pt.y);
   t=vec2(t.x/1.7777778,t.y)*pan.z+.5+pan.xy;
   vec2 flow=t*vec2(871.,167.)+vec2(clock*3.57,1.);
   float mist=layerCloud(flow*.041+17.113);
   vec3 c=texture2D(backdropArt,t).rgb;
   c*=grade;
   if(clock>=196.617&&clock<200.025){
    // The two fronts run to the tips, independently of camera roll.
    vec2 q=vec2(1672.*t.x-294.,941.*(1.-t.y)-433.);
    float z=clock-197.124;
    float n=fbm(q*.029+clock*.236)-.5;
    float delay=27.*n+18.*cos(q.x*.014+q.y*.018);
    float lengthFromSeed=length(q)+.312*abs(q.y)+.062*abs(q.y+.112*q.x)+delay;
    float travel=627.*z-lengthFromSeed;
    float bg=dot(c,vec3(.243,.654,.103));
    float branch=smoothstep(.158,.519,bg);
    float border=exp(-pow(abs(travel/79.),2.));
    float catchUp=exp(-pow(abs((travel-311.)/157.),2.));
    float awake=smoothstep(-.015,.106,z);
    float split=.5+.5*sin(.022*q.x+.017*q.y-3.197*z+2.612*n);
    vec3 aurora=mix(vec3(.997,.19,.721),vec3(.099,.541,1.),split*split);
    vec3 edge=mix(vec3(.391,.956,1.),vec3(1.,.368,.987),split);
    float surface=awake*smoothstep(-83.,88.,travel)*(1.-smoothstep(270.,436.,q.y));
    float weave=surface*branch;
    c=mix(c,.679*c+.561*aurora,weave*(.979-.286*border));
    c+=awake*branch*edge*(.33*border+.378*catchUp);
    c+=surface*edge*.039;
    c+=awake*aurora*(.093+.193*n)*border;
    c+=edge*weave*(.088+.103*cos(q.x*.0161+clock*4.53+3.*n));
   }
   float h=exp(-13.4*abs(t.y-.23+mist*.13));
   vec3 bounce=vec3(.37,.49,.87)+gilt*.21;
   float smoke=smoothstep(.31,.85,mist)*(1.-smoothstep(.11,.63,t.y));
   c=mix(c,bounce,h*.11+.14*smoke);
   c+=gilt*.032*pow(smoothstep(.54,.91,noise(flow*.025+vec2(12.,clock*.25))),3.);
   c=mix(c,haze*.48+c*.43,(1.-painted));
   if(closed>.0){
    vec2 axis=vec2((t.x-.5)*1.777778,t.y-.522848);
    float r=length(axis);
    float dist=length((fpos-.5)*vec2(1.7778,1.));
    vec2 cloud=19.*fpos-vec2(.49*clock,.43*clock);
    float wind=fbm(cloud);
    float hard=smoothstep(.06,.54,closed);
    vec3 ink=vec3(.026,.023,.078)+vec3(.08,.11,.149)*wind;
    ink+=smoothstep(.452,.87,wind)*vec3(.037,.042,.127);
    float dust=speck(cloud*3.74,.152);
    ink+=dust*.471*vec3(.809,.759,1.);
    float open=smoothstep(.029,.08,closed);
    vec3 grade2=mix(c,c*vec3(.471,.613,.844)+ink*.75,open);
    float ripple=(r-.146-.873*closed);
    grade2+=.11*vec3(.5,.61,1.)*exp(-ripple*ripple*278.);
    c=mix(grade2,ink,smoothstep(.23,1.,closed+.27*wind-.3*r));
    c*=1.-.113*dist;
   }
   gl_FragColor=vec4(c,1.);
   return;
  }
  float ht=(seaY-cameraPosition.y)/min(d.y,-.0003);
  vec3 c;
  if(d.y<-.001&&water>.01&&ht>0.){
    vec3 pos=cameraPosition+d*ht;
    vec2 coord=pos.xz*.032;coord.y*=2.27;
    float v=fbm(coord*.21+vec2(clock*.34,clock*.53));
    float w=fbm(coord*vec2(.49,1.22)-clock*.72+v);
    vec3 refl=reflect(d,vec3(0.,1.,0.));
    float blurry=smoothstep(3800.,120.,ht);
    refl.xz+=vec2(v-.5,w-.5)*.079*blurry;
    refl.y+=.036*(w-.5)*blurry;
    vec3 sky=upper(normalize(refl));
    c=mix(zenith*.48,sky,.16+.55*pow(1.+d.y,4.));
    float glint=pow(max(0.,dot(normalize(sunPos),normalize(refl))),17.);
    c+=gilt*glint*sol*(smoothstep(.47,.76,w)*.6+smoothstep(.78,.81,v));
    c+=starColor*smoothstep(.697,.81,w)*(.21+.57*shimmer);
    c=mix(c,fog,smoothstep(1680.,9000.,ht)*storm*.92);
    if(silver>.01){
     vec2 offset=(vec2(v,w)-.5)*vec2(.004,.043);
     vec4 r=texture2D(reflection,clamp(fpos+offset,.001,.999));
     c=mix(c,r.rgb*(.67+.38*w),r.a*silver*.76);
    }
    c=mix(upper(d),c,water);
  }else c=upper(d);
  gl_FragColor=vec4(c*level,1.);
 }
`
const palettes={
 rose:[0x211337,0x89678a,0xf6a789,0xd8999b,0xffb95e,0xffcfb1,.76,.74,.64,.0,1.26,1,1],
 memory:[0x201944,0x715885,0xefa486,0xcf898f,0xffbd78,0xffad88,.84,.79,.67,0,1.15,.83,1],
 dawn:[0x122851,0x747cba,0xefd2b9,0xeca8a7,0xffcf91,0x9bdeff,.85,.81,.74,.89,.94,.96,1],
 ice:[0x101447,0x233c78,0x79b7ec,0x7199d0,0xfadcff,0x78c6ff,.82,.59,1.21,.9,.58,.88,1],
 neon:[0x130c35,0x361869,0x83499d,0x7741b4,0xff59b1,0x54c6ff,.67,.28,1.41,.75,.64,.8,.87],
 gold:[0x211639,0x845068,0xef995e,0xc37662,0xffae53,0xffd895,.81,.78,.54,0,.96,.94,.84],
 sea:[0x06152c,0x0a3360,0x1d908e,0x365e8c,0x73ffdf,0x63fff1,.54,.21,1.72,1,.42,.93,.88],
 space:[0x080422,0x110935,0x693287,0x382153,0xc980f8,0x6ac5ff,.16,.09,1.96,.75,.22,.84,0],
 dark:[0x050416,0x110e2a,0x26235c,0x221836,0xaa7cff,0x8687ff,.26,.085,1.14,0,.23,.72,0],
 eclipse:[0x08051b,0x1e0d2b,0x683852,0x532536,0xff7b48,0xffb677,.51,.16,1.61,0,.51,.8,0],
 sunlit:[0x253c86,0xd78e9b,0xffdda7,0xffcecb,0xffe8af,0x8cefff,.77,.83,.76,.53,1.17,.96,1]
}
export function heavens(scene,art=new Map()){ 
 const table=new Uint8Array(512*512),r=seed(802)
 for(let j=0;j<table.length;j++)table[j]=r()*256
 const nt=new T.DataTexture(table,512,512,T.RedFormat)
 nt.wrapS=nt.wrapT=T.RepeatWrapping;nt.minFilter=nt.magFilter=T.LinearFilter;nt.needsUpdate=true
 const pics=new Map()
 const u={closed:{value:0},painted:U.skyMix,pan:U.paperPan,backdropArt:U.scenery,grade:U.tintSky,haze:{value:vec()},reflection:{value:null},silver:{value:0},clock:U.clock,noiseTex:{value:nt},sunPos:{value:vec()},planetPos:{value:vec()},seaY:{value:-123},shimmer:{value:0}}
 const fields=['zenith','low','fog','cloud','gilt','starColor','storm','veil','stars','orbit','sol','level','water']
 for(let i=0;i<fields.length;i++)u[fields[i]]={value:i<6?vec():0}
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,depthWrite:false,depthTest:false,uniforms:u}))
 sky.frustumCulled=false;sky.renderOrder=-200;scene.add(sky)
 const set=(name,opt={})=>{
  u.closed.value=0;u.painted.value=0;u.backdropArt.value=null
  const p=palettes[name],q=palettes[opt.to]||p,t=opt.factor||0
  for(let j=0;j<p.length;j++){
   if(j<6)u[fields[j]].value.set(...blend(p[j],q[j],t))
   else u[fields[j]].value=mix(p[j],q[j],t)
  }
  U.mist.value.copy(u.fog.value).multiplyScalar(.84)
  u.sunPos.value.set(...(opt.sun||[-.51,.22,-1]));u.planetPos.value.set(...(opt.planet||[.46,.35,-1]))
  u.seaY.value=opt.sea??-121;U.seaClip.value=u.water.value>.25?u.seaY.value:-1e5;u.silver.value=0
  for(let k of ['level','storm','water','shimmer','veil','orbit','sol','stars'])if(opt[k]!=null)u[k].value=opt[k]
  U.seaClip.value=u.water.value>.25?u.seaY.value:-1e5
 }
 set.paint=(shot,camera,lens,world)=>{
  const {v,T:seconds,t,u:time}=shot
  const spec=plates[v]
  if(!spec)return
  const [name,light=1,x=0,y=0,alpha=1,warmth=0]=spec
  const src=art.get(name)
  if(!src)return
  if(!pics.has(name)){
   const tex=new T.Texture(src);tex.needsUpdate=true;tex.anisotropy=4
   pics.set(name,tex)
  }
  const [yaw,pitch,roll]=shot.motion
  const scale=.805-.067*Math.sin(time*PI)+.009*Math.sin(seconds*1.14)
  const rad=Math.tanh(roll/34)*.186
  const z=scale/(Math.cos(rad)+1.78*Math.abs(Math.sin(rad)))
  const clamp=(v,r)=>r*Math.tanh(v/r)
  const offset=.499-.5*scale
  u.pan.value.set(clamp(x-.00176*yaw-(time-.5)*.075,offset),clamp(y-pitch*.004+.021*Math.cos(time*PI),offset),z,rad)
  if(v==='intercept'||v==='somersault'){
   const k=(seconds-70.475)/8.183
   const span=.72+.027*Math.cos(6.28*k)
   const h=sm(.167,.718,k)
   u.pan.value.set(-.119+.238*k,-.089+.124*h+.041*Math.sin(2.71*k),span/(Math.cos(rad)+1.778*Math.abs(Math.sin(rad))),rad)
  }
  if(v==='return'||v==='lift'){
   const h=sm(97.633,100.811,seconds),k=sm(100.071,104.838,seconds)
   const span=.683+.124*k,turn=.047-.12*h+.163*k
   u.pan.value.set(-.067-.054*h+.221*k,-.061-.038*h+.178*k,span/(Math.cos(turn)+1.778*Math.abs(Math.sin(turn))),turn)
  }
  if(lens.tide){
   const {s,roll}=lens.tide
   const plunge=sm(2.23,4.18,s),flight=sm(4.41,6.54,s),chase=sm(6.42,9.83,s)
   const progress=.416*sm(-.496,4.04,s)+.23*flight+.354*chase
   const span=.694-.054*plunge+.153*flight-.063*chase
   const turn=roll*.013+.043*(1.-plunge)
   u.pan.value.set((.5-progress)*.209,.016-.107*plunge+.159*flight-.112*chase,span/(Math.cos(turn)+1.778*Math.abs(Math.sin(turn))),turn)
  }
  if(lens.gate){
   // Optical axis of the concave star. Its centre is (836,449) in the painting.
   const t=lens.almanac??shot.t
   const dst=lens.gate.clone().project(camera)
   const x=dst.x*.5,y=dst.y*.5
   const after=v==='reject',locked=lens.almanac!=null
   const a=locked?.101-.214*sm(1.738,3.894,t):after?-.064+.227*sm(.11,1.76,t):.061-.136*sm(-.13,2.715,t)
   const c=Math.cos(a),s=Math.sin(a),k=1.77777778
   const xx=x*c-y*s/k,yy=x*s*k+y*c
   const edgeX=.5*Math.abs(c)+.5*Math.abs(s)/k+Math.abs(xx)
   const edgeY=.5*Math.abs(c)+.5*Math.abs(s)*k+Math.abs(yy)
   const upper=Math.min(.498/edgeX,.473/edgeY)
   const size=locked?.352+.271*sm(.013,2.87,t)-.217*sm(2.881,4.187,t):after?.45+.263*sm(.01,1.64,t):.537-.152*sm(.0,2.655,t)
   const z=Math.min(upper,size)
   u.pan.value.set(-xx*z,.022848-yy*z,z,a)
   u.closed.value=locked?.077+1.49*sm(2.719,3.917,t):after?.041+1.52*sm(.027,2.141,t):.0
   lens.radius=260/z
   lens.lift=a
  }
  if(v==='inscribe'){
   const turn=sm(1.04,3.66,t),rise=sm(2.47,5.4,t)
   const z=.587+.259*turn+.089*rise,d=-.113+.146*turn
   const x=(.5-.5*z)*(.941-1.773*turn)
   const y=(.5-.5*z)*(-.78+.131*turn+.849*rise)
   u.pan.value.set(x,y,z/(Math.cos(d)+1.778*Math.abs(Math.sin(d))),d)
  }
  if(lens.elevation!=null){
   const bearing=roll*.0134-.063+time*.084,extent=.559+.021*Math.sin(time*8)
   const trim=.5-.505*extent
   const rail=Math.tanh((lens.elevation+62)/124)
   u.pan.value.set((time-.5)*.339,trim*.883*rail,extent/(Math.cos(bearing)+1.778*Math.abs(Math.sin(bearing))),bearing)
   u.grade.value.set(.938,.868,.98)
  }
  if(lens.flags){
   const {roll,s,jump,depart,farther}=lens.flags
   const turn=roll*.0115
   const size=.727+.159*sm(-.14,2.731,s)+.054*jump-.024*farther
   const speed=size/(Math.cos(turn)+1.778*Math.abs(Math.sin(turn)))
   const p=(.5-size*.5)
   u.pan.value.set(p*(-.39+.71*sm(.21,2.43,s))*(1-farther),p*(.71-.81*sm(.211,2.729,s)-.611*jump+.906*farther),speed,turn)
  }
  if(lens.lane){
   const {s,roll,k,tipOver,rise,dash,launch}=lens.lane
   const run=s/6.816
   const spin=roll*.0128
   const span=.651+.063*Math.sin(s*1.773)+.094*Math.sin(3.14159*tipOver)
   const view=span/(Math.cos(spin)+1.778*Math.abs(Math.sin(spin)))
   let h=.443*(1-span)
   u.pan.value.set(h*(1.91*run-.96),h*(.771-.416*k-1.15*tipOver+.606*rise),view,spin)
  }
  if(lens.tree){
   const {turn,zoom,contact}=lens.tree
   const {x,y}=contact.clone().project(camera)
   const pull=sm(.013,.488,t)*sm(.917,.542,t)
   const sx=836*x,sy=-470.5*y
   const X=(-542-zoom*(sx*cos(turn)+sy*sin(turn)))/1672
   const Y=(37.5+zoom*(sy*cos(turn)-sx*sin(turn)))/941
   const dx=lens.tree.dx=mix(lens.tree.dx,X,pull)
   const dy=lens.tree.dy=mix(lens.tree.dy,Y,pull)
   u.pan.value.set(dx,dy,zoom,turn)
  }
  u.painted.value=alpha;u.backdropArt.value=pics.get(name)
  u.grade.value.set(light*(.983+warmth),light*.974,light*1.02)
  if(lens.tide)u.grade.value.set(.931,.913,.986)
  u.haze.value.copy(U.mist.value)
  U.mist.value.set(.526,.572,.889).multiplyScalar(light)
  U.seaClip.value=-1e5
  lens.mirror=0
  world.paint()
 }
 const mirror=new T.PerspectiveCamera(),mat=new T.Matrix4(),color=new T.Color()
 const rt=new T.WebGLRenderTarget(960,540,{depthBuffer:true})
 mirror.matrixAutoUpdate=mirror.matrixWorldAutoUpdate=false
 set.reflect=(r,cam,strength=1)=>{
  const y=u.seaY.value
  if(!strength||u.water.value<.09||cam.position.y<=y)return
  if(cam.getWorldDirection(vec()).y>Math.sin(cam.fov*Math.PI/300))return
  cam.updateMatrixWorld(true)
  mat.makeScale(1,-1,1);mat.elements[13]=2*y
  mirror.matrixWorld.multiplyMatrices(mat,cam.matrixWorld)
  mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert()
  mirror.projectionMatrix.copy(cam.projectionMatrix)
  mirror.projectionMatrixInverse.copy(cam.projectionMatrixInverse)
  const prev=r.getRenderTarget(),alpha=r.getClearAlpha()
  r.getClearColor(color);r.setClearColor(0,0)
  sky.visible=false;U.shadowOn.value=0
  r.setRenderTarget(rt);r.render(scene,mirror);r.setRenderTarget(prev);r.setClearColor(color,alpha)
  sky.visible=true
  u.reflection.value=rt.texture;u.silver.value=strength
 }
 return set
}
