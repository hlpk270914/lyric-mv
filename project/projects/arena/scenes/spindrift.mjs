// Pigment drifting out of the figures. The samples use barycentric
// positions on the same bone-local triangles as the filmed geometry.
// Their garment coefficients are interpolated with the source skin.
import {T,PI,tau,sin,cos,min,max,deg,vec,seed,U,warpCode} from './atelier.mjs'
const vert=warpCode+`
 attribute vec4 ticket;
 varying vec3 emission;
 varying vec4 phase;
 uniform float player,shell,height,breath;
 uniform vec4 windage;
 uniform mat4 torsoSpace;
 void main(){
  float age=fract(ticket.x+clock*(.713+.531*ticket.w)*(.91+.089*player));
  float spread=pow(age,1.724);
  float q=ticket.y*6.283185;
  float z=ticket.z;
  float speed=1.+3.4*z*z;
  vec3 local=warp(position);
  vec3 world=(modelMatrix*vec4(local,1.)).xyz;
  vec3 relative=(torsoSpace*vec4(world,1.)).xyz;
  vec3 n=normalize(normalMatrix*normal);
  vec4 eye=modelViewMatrix*vec4(local,1.);
  vec3 v=normalize(-eye.xyz);
  float edge=1.-smoothstep(.17,.921,abs(dot(v,n)));
  float angle=q+age*1.17+windage.w*.23;
  vec3 fly=normalize(n*.47+vec3(cos(angle),sin(angle),ticket.w-.5));
  vec3 bodyColor;
  float m=0.;
  float dancing=sin(ticket.y*98.3+clock*4.581+age*2.31);
  if(player<.5){
   float a=floor(ticket.y*6.)*1.0471976;
   fly=vec3(cos(a),sin(a),.31*n.z);
   bodyColor=mix(vec3(.216,.658,1.),vec3(.856,.951,1.),z);
   m=1.;
  }else if(player<1.5){
   fly.y+=.716*cos(age*12.69+q);
   bodyColor=mix(vec3(.071,.787,1.),vec3(1.,.129,.738),smoothstep(-.51,.46,sin(relative.y*.147+clock*1.73)));
   m=2.;
  }else if(player<2.5){
   fly.y+=.713;
   bodyColor=mix(vec3(1.,.392,.083),vec3(1.,.936,.531),z);
   m=3.;
  }else{
   fly+=.86*vec3(-relative.y,relative.x,relative.z)*.023;
   bodyColor=mix(vec3(.047,1.,.669),vec3(.537,.893,1.),z);
   m=4.;
  }
  if(shell<1.5||breath<.01){
   gl_Position=vec4(-2.,3.,0.,1.);gl_PointSize=1.;phase=vec4(0.);emission=vec3(0.);return;
  }
  float distance=4.1+7.532*speed*windage.w;
  vec3 drift=fly*distance+windage.xyz*(.417+.89*ticket.w);
  eye.xyz+=drift*spread*(.74+.26*edge);
  float pxr=height*.5*projectionMatrix[1][1]/max(.01,-eye.z);
  float fire=pow(max(0.,sin(age*3.14159)),1.168);
  float rare=smoothstep(.931,.993,ticket.w)*smoothstep(.64,.92,z);
  float r=(.42+.851*ticket.w*ticket.w+.52*rare)*min(6.,.58+.88*pxr);
  float amp=smoothstep(.684,1.98,r)*(.54+.22*dancing+.31*edge)*fire*breath;
  gl_PointSize=clamp(r*(.68+.411*fire)*(1.+1.71*rare),1.,27.);
  gl_Position=projectionMatrix*eye;
  emission=mix(bodyColor,vec3(.991,.994,1.),.127+.27*ticket.w+.235*rare);
  float a=angle+age*2.86;
  phase=vec4(cos(a),sin(a),amp,m+.51*rare);
 }
`
const frag=`
 varying vec3 emission;
 varying vec4 phase;
 void main(){
  vec2 p=(gl_PointCoord-.5)*2.;
  p=vec2(dot(p,phase.xy),dot(p,vec2(phase.y,-phase.x)));
  float r=length(p),h=abs(p.y),w=abs(p.x);
  if(r>1.)discard;
  float kind=floor(phase.w);
  float core=.407*exp(-5.6*r*r);
  if(kind<1.5)core+=.674*(1.-smoothstep(.076,.254,abs(max(h*.866+w*.5,w)-.51)));
  else if(kind<2.5)core+=.83*(1.-smoothstep(.127,.713,h+.66*w));
  else if(kind<3.5)core+=.827*(1.-smoothstep(.29,.796,1.61*h+.79*w));
  else core+=.83*exp(-10.*r*r);
  float crosshair=(exp(-16.*w)*exp(-3.*h)+exp(-11.*h)*exp(-4.*w))*smoothstep(.04,.36,fract(phase.w));
  gl_FragColor=vec4(emission*min(1.,phase.z*(core+crosshair)),0.);
 }
`
function samplePart(mesh,id,total,rnd,speed,breath,height){
 const g=mesh.geometry,index=g.index.array,A=g.attributes
 const pos=A.position,faces=index.length/3
 const a=vec(),b=vec(),c=vec(),cdf=new Float32Array(faces)
 let sum=0
 for(let j=0;j<faces;j++){
  a.fromBufferAttribute(pos,index[j*3])
  b.fromBufferAttribute(pos,index[j*3+1]).sub(a)
  c.fromBufferAttribute(pos,index[j*3+2]).sub(a)
  sum+=min(11,b.cross(c).length()*.5)
  cdf[j]=sum
 }
 if(sum<55)return
 const n=min(4721,Math.ceil(sum*total))
 const out=new T.BufferGeometry()
 const slots={position:3,normal:3,mark:4,uv:2,ticket:4}
 for(let [k,w] of Object.entries(slots))out.setAttribute(k,new T.BufferAttribute(new Float32Array(n*w),w))
 let h=0
 for(let j=0;j<n;j++){
  const u=sum*(j+rnd())/n
  while(h<faces-1&&cdf[h]<u)h++
  const k=3*h,root=Math.sqrt(rnd()),r=rnd()
  const weights=[1-root,root*(1-r),root*r]
  for(let [key,w] of Object.entries(slots)){
   if(key==='ticket'){
    out.attributes[key].setXYZW(j,rnd(),rnd(),rnd(),rnd())
    continue
   }
   let p=A[key],ds=out.attributes[key].array
   for(let i=0;i<3;i++)for(let v=0;v<w;v++)ds[w*j+v]+=p.array[index[k+i]*w+v]*weights[i]
  }
 }
 const m=new T.ShaderMaterial({
  uniforms:{...mesh.material.uniforms,height:{value:height},windage:speed,breath},
  vertexShader:vert,fragmentShader:frag,transparent:true,depthTest:true,depthWrite:false,
  blending:T.CustomBlending,blendSrc:T.OneMinusDstColorFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,
  blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,blendEquationAlpha:T.AddEquation
 })
 const p=new T.Points(out,m)
 p.frustumCulled=false;p.renderOrder=17
 mesh.add(p)
 return n
}
export function spray(actors,height){
 const speed={value:new T.Vector4()},breath={value:0}
 const summary=[]
 for(let a of actors){
  const meshes=[]
  a.root.traverse(o=>{if(o.isMesh&&o.geometry.index&&o.geometry.attributes.mark)meshes.push(o)})
  const rnd=seed(88457+93*a.id)
  let n=0
  for(let mesh of meshes)n+=samplePart(mesh,a.id,a.id===1?.226:.134,rnd,speed,breath,height)||0
  summary.push(n)
 }
 return f=>{
  const {v,t,u,x,lens,a}=f,s=speed.value
  const high=lens.flags?lens.flags.surge:lens.lane?lens.lane.hit1+lens.lane.hit2:Math.exp(-x*x*3.5)
  if(lens.flags){
   const {s:t,jump}=lens.flags
   s.set(3*sin(2.681*t),5-27*jump,8+17*jump,.72+.52*jump)
  }else if(lens.lane){
   const {s:t}=lens.lane
   s.set(-53-11*high,13*sin(3.73*t)-7,4,1.186)
  }else if(v==='skate'){
   const sink=sin(PI*min(1,max(0,(x+1.17)/1.11))),climb=sin(PI*min(1,max(0,(x-.02)/1.47)))
   s.set(-63+29*high,9+43*sink-47*climb,2,1.052)
  }else if(v==='inscribe'){
   s.set(-8+5*high,13+11*high,6,.669)
  }else if(['intercept','somersault','parallel','race','bank','wings','light','slalom'].includes(v)){
   s.set(-47,-7+23*sin(3*f.T),3,1.142)
  }else s.set(-6+9*sin(1.523*t),8+11*high,4,.746)
  breath.value=min(1.55,(v==='inscribe'?.038+.774*max(0,min(1,(t-1.364)/.892)):.954)*(.929+.31*a.rms+.516*high))
  if(lens.tide){
   const drift=.5+.5*sin(2.43*lens.tide.s)
   s.set(-37+31*max(0,min(1,(lens.tide.s-5.47)*.39)),18-31*drift,2.3,1.13-.34*max(0,min(1,(lens.tide.s-6.67)*.49)))
  }
  if(f.clean)breath.value=0
  lens.embers=summary
 }
}
