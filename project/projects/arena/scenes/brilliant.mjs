import {T,U,deg,tau,sin,cos,vec,group,joint,pipe,ball,prism,compact,rot,put,lightGold} from './atelier.mjs'

// Build a convex brilliant from its table, crown, two lips of the
// girdle, pavilion and culet. The glass shader uses the same planes
// as the drawn facets, so inner reflections remain inside their cuts.
let master
function cut(){
 const pts=[],planes=new Map()
 function tier(n,y,r,phase=0){
  for(let i=0;i<n;i++){
   const a=tau*(i+phase)/n
   pts.push(vec(sin(a)*r,y,cos(a)*r))
  }
 }
 tier(8,.539,.533)
 tier(8,.386,.783,.5)
 tier(16,.164,1)
 tier(16,.111,1)
 tier(8,-.548,.295,.5)
 pts.push(vec(0,-.823,0))
 const p=vec(),q=vec()
 for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++)for(let k=j+1;k<pts.length;k++){
  const n=p.copy(pts[k]).sub(pts[i]).cross(q.copy(pts[j]).sub(pts[i]))
  if(n.lengthSq()<1e-13)continue
  n.normalize()
  if(n.dot(pts[i])<0)n.negate()
  const h=n.dot(pts[i]),ids=[]
  for(let t=0;t<pts.length;t++){
   const f=pts[t].dot(n)-h
   if(f>1e-5){ids.length=0;break}
   if(Math.abs(f)<1e-5)ids.push(t)
  }
  if(ids.length>2)planes.set(ids.join('-'),{ids,n:n.clone(),h})
 }
 const V=[],norm=[],eq=[],edge=[],tag=[]
 for(const {ids,n,h} of planes.values()){
  const m=ids.length,c=ids.reduce((a,i)=>a.add(pts[i]),vec()).divideScalar(m)
  const x=pts[ids[0]].clone().sub(c).normalize(),y=n.clone().cross(x)
  const phi=i=>Math.atan2(p.copy(pts[i]).sub(c).dot(y),p.dot(x))
  ids.sort((a,b)=>phi(a)-phi(b))
  eq.push(new T.Vector4(n.x,n.y,n.z,h))
  for(let i=1;i<m-1;i++)for(let j=0;j<3;j++){
   const a=[ids[0],ids[i],ids[i+1]][j]
   V.push(...pts[a].toArray())
   norm.push(...n.toArray())
   edge.push(j===0?1:0,(i===m-2?0:2)+(j===1?1:0),(i===1?0:2)+(j===2?1:0))
   tag.push(0,0,0,0)
  }
 }
 const g=new T.BufferGeometry()
 for(const [name,arr,w] of [['position',V,3],['normal',norm,3],['bar',edge,3],['mark',tag,4]])g.setAttribute(name,new T.Float32BufferAttribute(arr,w))
 const m=new T.ShaderMaterial({
  uniforms:{...U,plane:{value:eq}},defines:{FACES:eq.length},vertexShader:`
   attribute vec3 bar;
   varying vec3 pos,incident,n0,bary;
   varying mat3 stage;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    stage=mat3(normalize(modelMatrix[0].xyz),normalize(modelMatrix[1].xyz),normalize(modelMatrix[2].xyz));
    pos=position;bary=bar;
    incident=(p.xyz-cameraPosition)*stage;
    n0=normal;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,fragmentShader:`
   varying vec3 pos,incident,n0,bary;
   varying mat3 stage;
   uniform vec4 plane[FACES];
   uniform vec3 keyL,mist;
   uniform float fogFar;
   float band(float d,float w){return exp(-d*d/(w*w));}
   vec3 exitFacet(inout vec3 p,vec3 d,out float boundary){
    float near=6.,second=6.;
    vec3 side=vec3(0.,1.,0.);
    for(int j=0;j<FACES;j++){
     vec4 x=plane[j];
     float a=dot(d,x.xyz);
     float len=(x.w-dot(p,x.xyz))/max(.0001,a);
     if(a>.001&&len>1.e-4&&len<second){
      if(len<near){second=near;near=len;side=x.xyz;}
      else second=len;
     }
    }
    boundary=second-near;
    p+=near*d;
    return side;
   }
   // Hand-chosen planes of deep blue, lilac, pale aquamarine and
   // silver stand for the vault, the water and the reflected sunrise.
   vec3 sky(vec3 r,float angle){
    float y=r.y+.17*r.x-.08*r.z;
    vec3 deep=vec3(.174,.153,.436);
    vec3 blue=vec3(.298,.379,.746),lila=vec3(.653,.528,.924);
    vec3 c=mix(deep,blue,smoothstep(-.81,-.12,y));
    c=mix(c,lila,smoothstep(-.4,.18,y));
    c=mix(c,vec3(.96,.89,1.09),smoothstep(.12,.49,y));
    c=mix(c,vec3(.578,.825,1.04),smoothstep(.57,.86,y));
    float h=r.x-.54*r.y+angle;
    c=mix(c,vec3(.992,.79,.796),.81*band(h-.21,.122));
    c=mix(c,vec3(.29,.264,.587),.77*band(h+.41,.254));
    c+=.628*band(y+.73,.092)*vec3(.79,.93,1.);
    c+=vec3(.56,.462,.587)*(band(y-.154,.038)+.58*band(y-.036,.052));
    return c;
   }
   void main(){
    vec3 inc=normalize(incident);
    vec3 ray=refract(inc,n0,.431);
    vec3 p=pos+.00071*ray;
    float a,b;
    vec3 n1=exitFacet(p,ray,a);
    vec3 reflected=reflect(ray,n1);
    vec3 u=stage*reflected;
    p+=reflected*.00071;
    vec3 n2=exitFacet(p,reflected,b);
    vec3 v=stage*reflect(reflected,n2);
    vec3 s=stage*reflect(inc,n0);
    vec3 r=stage*(p*.25+pos*.14);
    float facing=clamp(dot(n0,-inc),0.,1.);
    float rayEdge=pow(1.-facing,3.);
    vec3 inner=sky(u+r*.24,p.z*.31);
    vec3 outer=sky(s+r,.15);
    vec3 c=inner*.348+sky(v-r*.21,p.x*.3)*.462+outer*.19;
    c=mix(c,outer,rayEdge*.49);
    float dispersion=dot(u,vec3(.64,-.42,.516))+.68*p.y+pos.x*.06;
    vec3 fire=.51+.49*cos(vec3(.37,2.23,4.16)+dispersion*27.);
    c=mix(c,vec3(.59,.49,.78)+.71*fire,.68*band(dispersion,.138));
    float dash=pos.y-pos.x*.31-.109*pos.z;
    c+=band(dash-.437,.052)*vec3(.213,.185,.185);
    c+=band(dash-.339,.019)*vec3(.21,.261,.32);
    float l=max(dot(s,keyL),0.);
    c+=pow(l,19.)*vec3(.79,.68,.59);
    c+=vec3(.4,.474,.61)*band(pos.y+.65,.167);
    float w=clamp(1.18*length(fwidth(pos)),.002,.102);
    float cut=band(a,1.21*w)*.28+.236*band(b,1.14*w);
    float edge=clamp(min(bary.x/max(1.e-4,fwidth(bary.x)),min(bary.y/max(1.e-4,fwidth(bary.y)),bary.z/max(1.e-4,fwidth(bary.z)))),0.,3.);
    float line=(1.-smoothstep(.066,.696,edge))*(1.-smoothstep(.046,.149,w))*.658;
    c=mix(c,vec3(1.,.969,1.172),line+cut*.64);
    float lip=band(pos.y-.136,.027);
    c=mix(c,vec3(1.18,1.013,.886),lip*.722);
    c=mix(c,vec3(.839,.801,1.),.19*smoothstep(.061,.319,w));
    c=mix(c,mist,smoothstep(fogFar*.28,fogFar,length(incident)));
    gl_FragColor=vec4(c,1.);
   }`
 })
 return {g,m}
}
export function diamond(p,scale=1){
 if(!master)master=cut()
 const g=joint(p)
 g.scale.setScalar(scale)
 const body=new T.Mesh(master.g,master.m)
 body.scale.setScalar(7.42);g.add(body)
 return g
}
export function lattice(p){
 const g=joint(p)
 const points=new Map(),lines=new Set()
 for(const [x,y] of [[1,0],[.5,1],[-1,0],[-.5,-1],[0,-2],[-1.5,-1],[0,2],[1.5,1]]){
  const center=vec(6.41*x,5.55*y,-4.36),loop=[]
  for(let j=0;j<6;j++){
   const a=j*tau/6,q=vec(sin(a)*3.701,cos(a)*3.701,0).add(center)
   q.z+=q.x*.17+q.y*.041
   const k=Math.round(q.x*8)+'/'+Math.round(q.y*8)
   if(!points.has(k)){
    points.set(k,q)
    ball(g,...q.toArray(),.239,.239,.239,0xe1b69c,4,{res:12})
   }
   loop.push(k)
  }
  for(let i=0;i<6;i++){
   const a=loop[i],b=loop[(i+1)%6],name=[a,b].sort().join(':')
   if(lines.has(name))continue
   lines.add(name)
   pipe(g,[points.get(a),points.get(b)],.045,0xdba7a3,4,{n:1})
  }
 }
 for(const s of [-1,1]){
  const x=12*s,y=4*s,z=-1.76
  const u=rot(group(g,[x,y,z]),9,34*s,-41*s)
  prism(u,[0,0,0],[.91,2.66,.91],0xaaccff,5)
 }
 compact(g)
 return g
}