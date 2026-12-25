import {T,U,vec,warpCode} from './atelier.mjs'
import {gildEdge} from './sidereal.mjs'
import {horizon} from './nocturne.mjs'
const screen=`
varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const down=`
uniform sampler2D src;
uniform vec2 dp;
uniform float first;
varying vec2 st;
void main(){
 vec3 c=texture2D(src,st).rgb*.2;
 for(int x=0;x<4;x++){
   vec2 d=dp*vec2(x<2?1.:-1.,x%2==1?1.:-1.);
   c+=texture2D(src,st+d).rgb*.125;
   c+=texture2D(src,st+d*2.55).rgb*.075;
 }
 float m=max(max(c.r,c.g),c.b),a=dot(c,vec3(.24,.56,.2));
 if(first>.5)c=c*(.7*smoothstep(.71,1.,a)+.44*smoothstep(.88,1.,m));
 gl_FragColor=vec4(c,1.);
}
`
const finish=`
uniform sampler2D raw,dep,h1,h2,h3,h4;
uniform vec2 pixel,range;
uniform vec4 well;
uniform float bending;
uniform vec2 orbitZ;
${horizon}
uniform vec3 grade;
uniform float bloom,ink,focus,aperture,exposure,grains,curve,vig,clock;
varying vec2 st;
${gildEdge}
float linearZ(vec2 p){
 float d=texture2D(dep,p).r;
 return range.x*range.y/(range.y-d*(range.y-range.x));
}
vec3 readColor(vec2 p){return texture2D(raw,p).rgb;}
float lum(vec3 c){return dot(c,vec3(.24,.57,.19));}
void main(){
 vec2 p=st-.5;
 vec2 at=st;
 if(bending>.0001){
  vec2 xy=st-well.xy;float k=length(xy*vec2(1.777778,1.))/well.z;
  float lock=smoothstep(.71,1.01,linearZ(st)/well.w);
  float shift=bending*(1.-smoothstep(1.11,4.8,k))*smoothstep(.81,1.,k)*lock;
  vec2 q=st+xy*(shift/max(.14,k*k));
  at=mix(st,q,smoothstep(.74,1.,linearZ(q)/well.w));
 }
 float z=linearZ(at);
 vec3 c=readColor(at);
 float id=texture2D(raw,at).a,character=bodyMask(id)*step(.5,shell);
 float l=lum(c);
 float coc=min(5.25,aperture*abs(z-focus)/max(1.,z));
 float dif=0.,sharp=0.,splits=0.;
 vec3 neighborhood=vec3(0.);
 for(int i=0;i<4;i++){
   vec2 q=at+pixel*vec2(i==0?1.:i==1?-1.:0.,i==2?1.:i==3?-1.:0.);
   float dz=(linearZ(q)-z)/z;
   float silhouette=smoothstep(.006,.025,dz);
   dif=max(dif,silhouette);splits+=silhouette;
   vec3 other=readColor(q);
   sharp=max(sharp,smoothstep(.079,.41,l-lum(other)));
   neighborhood+=other*.25;
 }
 float line=mix(max(dif,.39*sharp),0.,smoothstep(460.,1300.,z));
 c=mix(c,c*vec3(.21,.12,.29)+vec3(.038,.014,.026),line*ink*(1.-character)*(1.-.59*smoothstep(1.68,3.1,splits))*(1.-.13*smoothstep(.7,.9,l)));
 c+=.071*(c-neighborhood);
 coc*=1.-character*.893;
 if(coc>.6){
  vec3 sum=vec3(0.);
  for(int j=0;j<12;j++){
    float t=float(j),a=t*2.4;
    vec2 pos=at+pixel*coc*sqrt(t/11.)*vec2(cos(a),sin(a));
    sum+=readColor(pos);
  }
  c=mix(c,sum/12.,smoothstep(.6,1.83,coc));
 }
 c=brush(c,at,id,dif,sharp);
 vec3 b=texture2D(h1,at).rgb*.19+texture2D(h2,at).rgb*.22+texture2D(h3,at).rgb*.32+texture2D(h4,at).rgb*.45;
 c+=b*bloom*(1.-.7*c);
 if(orbitZ.y>.0001){
  vec2 to=(st-well.xy)*vec2(1.777778,1.)/well.z;
  if(dot(to,to)<80.){
   vec4 ribbon=veil(to,orbitZ.x,clock-117.,well.z*1080.);
   float open=orbitZ.y*(1.-character)*smoothstep(.574,.871,z/well.w);
   vec3 front=vec3(.004,.008,.034)+ribbon.rgb*.783;
   c=mix(c,c*(1.-ribbon.a)+front,open*(1.-smoothstep(5.5,8.73,length(to))));
  }
  c=clamp(c,vec3(0.),vec3(1.329));
 }
 c*=grade*exposure;
 c*=1.-vig*dot(p,p);
 c=mix(c,c*c*(3.-2.*c),curve);
 c+=grains*(fract(52.982*fract(dot(gl_FragCoord.xy+clock*31.2,vec2(.06711056,.00583715))))-.5);
 gl_FragColor=vec4(c,1.);
}
`
function full(frag,uniforms){
 const scene=new T.Scene()
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,vertexShader:screen,fragmentShader:frag,depthWrite:false,depthTest:false})))
 return scene
}
export function optics(renderer,width,height){
 const r=renderer,depth=(x,y,samples=0)=>{
  const t=new T.WebGLRenderTarget(x,y,{samples,depthBuffer:true,depthTexture:new T.DepthTexture(x,y,T.UnsignedIntType)})
  t.depthTexture.minFilter=t.depthTexture.magFilter=T.NearestFilter;t.texture.generateMipmaps=false;return t
 }
 const target=depth(width,height,4),shadow=depth(2048,2048)
 const shadowCam=new T.OrthographicCamera(-100,100,100,-100,1,620)
 const sh=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:U.clock,throatrig:{value:new T.Quaternion()},heelR:{value:new T.Quaternion()},heelL:{value:new T.Quaternion()},roots:{value:new T.Matrix4()},guards:{value:Array.from({length:38},()=>new T.Vector4())},sleeves:{value:Array.from({length:12},()=>new T.Vector4())},rightKnee:{value:vec()},leftKnee:{value:vec()},hem:{value:new T.Vector4(-1e4,0,0,0)},wind:{value:vec()},gust:{value:0},grip:{value:vec()},hairFall:{value:new T.Matrix4()},tuckFrame:{value:new T.Matrix4()},leftFingers:{value:vec()},rightFingers:{value:vec()}},vertexShader:warpCode+`
 void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(warp(position),1.);}
 `,fragmentShader:'void main(){gl_FragColor=vec4(1.);}',colorWrite:false})
 const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1),blur=[]
 const entry=v=>({value:v})
 const b={src:entry(null),dp:entry(new T.Vector2()),first:entry(0)},ds=full(down,b)
 const final={shell:U.shell,themes:U.themes,cue:U.cue,bending:entry(0),orbitZ:entry(new T.Vector2()),well:entry(new T.Vector4()),raw:entry(target.texture),dep:entry(target.depthTexture),pixel:entry(new T.Vector2(1/width,1/height)),range:entry(new T.Vector2()),grade:entry(vec(1,1,1)),clock:U.clock}
 for(let i=1;i<=4;i++){
  const k=2**i,rt=new T.WebGLRenderTarget(Math.floor(width/k),Math.floor(height/k),{depthBuffer:false})
  blur.push(rt);final['h'+i]=entry(rt.texture)
 }
 const def={bloom:.21,ink:.75,aperture:0,focus:100,exposure:1,grains:.007,curve:.09,vig:.16}
 for(const k in def)final[k]=entry(def[k])
 const last=full(finish,final)
 r.toneMapping=T.NoToneMapping
 function draw(scene,cam,o={}){
  const opt={...def,...o}
  if(o.anchor){
   const center=o.anchor,span=o.span||76
   shadowCam.position.copy(center).addScaledVector(U.keyL.value,300);shadowCam.lookAt(center)
   shadowCam.left=shadowCam.bottom=-span;shadowCam.right=shadowCam.top=span;shadowCam.updateProjectionMatrix()
   shadowCam.layers.set(1)
   const old=scene.overrideMaterial
   scene.overrideMaterial=sh;sh.uniforms.wind.value.copy(o.wind||vec());sh.uniforms.gust.value=o.gust||0;sh.uniforms.grip.value.copy(o.grip||vec())
   r.setRenderTarget(shadow);r.render(scene,shadowCam)
   scene.overrideMaterial=old
   U.matSh.value.multiplyMatrices(shadowCam.projectionMatrix,shadowCam.matrixWorldInverse)
   U.shadeTex.value=shadow.depthTexture;U.shadowOn.value=o.shade??.95;U.bias.value=.00016*span/60
  }else U.shadowOn.value=0
  r.setRenderTarget(target);r.render(scene,cam)
  let prev=target
  for(let i=0;i<4;i++){
   const next=blur[i]
   b.first.value=Number(i===0);b.src.value=prev.texture
   b.dp.value.set(.93/prev.width,.93/prev.height)
   r.setRenderTarget(next);r.render(ds,ortho);prev=next
  }
  final.bending.value=o.gravity?.[2]||0
  final.orbitZ.value.set(0,0)
  if(o.gravity){
   const [p,radius,mag,angle=.13,strength=.91]=o.gravity,c=p.clone().applyMatrix4(cam.matrixWorldInverse),z=-c.z
   const axis=p.clone().add(vec(Math.cos(angle),Math.sin(angle),0)).project(cam).sub(p.clone().project(cam))
   if(z>1.)final.orbitZ.value.set(Math.atan2(axis.y,axis.x*1.777778),strength)
   c.applyMatrix4(cam.projectionMatrix)
   final.well.value.set(.5+.5*c.x,.5+.5*c.y,.5*cam.projectionMatrix.elements[5]*radius/Math.max(.01,z),z)
  }
  final.range.value.set(cam.near,cam.far);final.grade.value.set(...(opt.grade||[1,1,1]))
  for(const k in def)final[k].value=opt[k]
  r.setRenderTarget(null);r.render(last,ortho)
  return r.domElement
 }
 return draw
}