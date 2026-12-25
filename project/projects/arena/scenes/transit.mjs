// A single optical hand-off may span two score entries. Particle paths use
// absolute time. We don't move either cel, nor interpolate adjacent poses.
import {T,PI,tau,sin,cos,abs,max,min,mix,sm,sat,bell} from './atelier.mjs'
import {point,haze,roll,needle,offshoots,star,pollen} from './gilding.mjs'
import {keys} from './takes.mjs'
import {letter,amber,jade} from './airmail.mjs'
import {stand,framed} from './rostrum.mjs'
const icy=['#8bdfff','#fff7ca','#bdafff','#7ddefa','#ffffff']
const beam=['#ff84f2','#66fbff','#f7ecf8','#bda6ff','#ffdaa8']
const passes=[
 [223.8667,.347,0,10,[[842,628],[901,562],[968,414],[953,326],[931,333],[947,331]],amber,.363],
 [213.658,.442,0,4,[[1532,374],[1423,212],[1093,68],[947,92],[832,312],[811,481]],amber,.491],
 [216.083,.201,.242,2,[[759,653],[721,693],[643,719],[597,670],[698,623],[771,582]],amber,.476],
 [217.75,0,.483,9,[[1259,785],[1158,712],[852,636],[768,531],[875,371],[877,357]],beam,.671],
 [199.017,.221,0,4,[[1348,673],[1392,561],[1427,438],[1423,251],[1324,176]],beam,.496],
 [201.333,.201,.285,5,[[702,533],[658,455],[679,349],[758,334],[823,405],[834,464]],beam,.562],
 [206.842,0,.599,8,[[833,453],[833,456],[831,449],[861,472],[1026,467],[1408,392]],jade,.881],
 [196.617,0,.411,5,[[1431,606],[1313,544],[1087,323],[823,218],[581,246],[314,409]],icy,.637],
 [193.208,.418,0,3,[[809,361],[874,343],[926,278],[987,194],[1012,174]],icy,.682],
 [188.442,0,.439,4,[[1631,474],[1376,349],[1216,331],[1099,461],[877,513]],jade,.529],
 [182.983,.276,.288,2,[[594,485],[519,441],[441,373],[154,311],[-88,265]],jade,.382],
 [171.375,.277,.276,4,[[859,485],[858,533],[735,565],[718,704],[799,691],[960,821]],icy,.589],
 [174.1,.343,.311,2,[[905,419],[964,361],[988,347],[949,389],[864,447]],amber,.414],
 [166.233,.307,0,2,[[893,529],[899,532],[899,527],[867,534],[824,551]],amber,.351],
 [168.65,.351,.314,1,[[629,564],[746,612],[789,539],[882,469],[993,523]],amber,.534],
 [160.842,.357,0,2,[[401,516],[521,647],[681,749],[798,827],[861,849]],amber,.536],
 [163.192,0,.341,7,[[833,864],[841,738],[812,624],[749,346],[931,216]],amber,.53],
 [148.208,.391,0,4,[[1196,364],[1086,421],[992,492],[937,542],[854,586]],icy,.65],
 [150.675,.202,.206,3,[[1025,451],[936,493],[845,549],[681,601],[561,590],[421,546]],icy,.523],
 [152.292,.339,.319,1,[[477,441],[387,349],[279,212],[473,80],[739,33],[870,169],[831,271]],jade,.673],
 [155.025,0,.423,3,[[747,438],[969,317],[1157,473],[1471,392],[1674,288]],icy,.67],
 [135.572,.338,0,6,[[1202,269],[1067,193],[826,221],[624,343],[713,547],[818,472]],jade,.67],
 [137.3,0,.347,1,[[-72,738],[176,552],[391,641],[533,672],[677,584],[793,414]],beam,.719],
 [128.433,.313,.318,4,[[981,573],[797,528],[687,441],[763,338],[899,339],[1077,467]],amber,.584],
 [133.55,0,.427,5,[[1296,570],[1160,472],[970,391],[776,359],[483,421]],jade,.692],
 [125.9,.378,0,7,[[1128,407],[938,359],[788,384],[732,551],[838,654],[987,532]],amber,.744],
 [120.933,.431,0,6,[[601,490],[732,462],[969,357],[1087,381],[1097,513],[878,622]],jade,.558],
 [122.983,0,.388,2,[[1203,367],[1038,488],[827,542],[615,514],[517,428]],amber,.682],
 [112.4,.311,.392,3,[[1193,549],[1397,807],[1608,1017]],icy,.719],
 [117.533,0,.45,6,[[377,481],[457,456],[513,377],[434,326],[321,341],[289,444]],jade,.672],
 [108.658,.197,.263,5,[[1034,188],[1221,103],[1398,54],[1422,78],[1379,145],[1232,172]],amber,.813],
 [104.567,.366,0,1,[[1477,264],[1214,179],[1023,209],[941,314],[868,462]],icy,.748],
 [95.525,.339,0,4,[[1441,412],[1338,338],[1223,331],[1156,393],[1098,407]],icy,.743],
 [97.107,0,.289,7,[[1366,225],[1374,314],[1456,411],[1263,661],[868,742]],beam,.688],
 [85.147,.374,0,3,[[1139,391],[1194,418],[1279,391],[1340,418]],beam,.631],
 [86.833,0,.388,6,[[1348,417],[1311,424],[1202,423],[1142,429]],icy,.679],
 [89.567,.354,0,7,[[622,572],[539,687],[363,702],[288,662]],beam,.63],
 [92.292,0,.347,3,[[279,615],[371,873],[568,941],[766,832],[880,582]],icy,.816],
 [78.658,.389,0,4,[[1414,410],[1479,269],[1526,134],[1211,153],[931,269],[756,251]],icy,.81],
 [82.742,0,.352,7,[[1564,232],[1407,111],[1013,35],[739,158],[538,419]],icy,.90],
 [67.75,.268,.287,1,[[1359,301],[1619,156],[1697,81],[1327,105],[1010,194],[894,276]],amber,.916],
 [70.475,0,.347,7,[[1168,748],[1420,682],[1648,571],[1776,415]],jade,.811],
 [56.833,.21,.245,1,[[1184,412],[1155,458],[1035,515],[879,518],[836,541]],jade,.561],
 [60.25,.283,.364,4,[[836,541],[880,522],[941,411],[896,357],[814,312],[793,277],[874,346]],jade,.71],
 [64.342,.239,.252,6,[[789,366],[812,445],[836,501],[949,535],[1102,513],[1188,509]],amber,.891],
 [54.8,.331,0,2,[[874,181],[882,186],[855,179],[862,184]],amber,.87],
 [43.9,.378,0,4,[[1481,438],[1151,487],[1139,653],[977,705],[865,576]],beam,.82],
 [47.117,.231,.271,2,[[1129,869],[1011,855],[708,774],[413,676],[429,595],[726,648]],amber,.653],
 [49.358,0,.261,2,[[870,880],[763,852],[611,822],[674,638],[881,592]],amber,.77],
 [16.625,.272,.413,1,[[863,114],[917,184],[1004,237],[984,314],[902,361],[821,306]],amber,.88],
 [22.075,.314,.364,3,[[830,297],[865,323],[915,377],[879,409],[863,431]],icy,.76],
 // Cut time, advance, decay, field, path, RGB stroke, breadth
 [5.8167,.217,.34,1,[[1496,191],[1663,129],[1662,13],[1321,58],[913,204],[697,397],[620,585]],amber,1.18],
 [11.1667,.238,.373,2,[[978,512],[925,498],[812,421],[776,333],[642,222]],jade,.63],
 [24.8,.234,.231,3,[[893,256],[993,262],[1098,307],[1175,409],[1193,492]],icy,1.04],
 [26.167,.28,.302,4,[[1188,575],[1273,424],[1476,401],[1397,555],[1124,669],[752,717],[423,755],[115,804],[-18,827]],icy,1.08],
 [30.25,.273,.301,5,[[1304,441],[1428,410],[1411,458],[1164,604],[877,619],[621,537],[484,488],[351,472]],beam,.92],
 [32.983,.296,.319,6,[[337,478],[261,560],[274,682],[444,779],[723,765],[972,689],[1109,681]],beam,.81],
 [38.433,0,.383,7,[[1295,179],[1486,191],[1646,238],[1723,305],[1908,313]],beam,.91]
]
const vtx=`varying vec2 page;
void main(){
 page=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);
}`
const frag=`varying vec2 page;
uniform sampler2D before,after;
uniform int mode;
uniform vec3 tint;
uniform vec2 p;
uniform float u;
float sat(float x){return clamp(x,0.,1.);}
float sb(float t){return exp(-t*t);}
float lum(vec3 a){return dot(a,vec3(.2126,.7152,.0722));}
float hash(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float n(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
}
vec3 scatterLight(sampler2D layer,vec2 uv,vec3 pixel,float radius){
 vec3 total=.92*pixel;
 float norm=.92;
 for(int j=0;j<32;j++){
  float s=float(j)+.5,d=sqrt(s/32.),a=s*2.399963;
  vec2 dx=vec2(cos(a),sin(a))*d*radius/vec2(1672.,941.);
  vec3 c=texture2D(layer,uv+dx).rgb;
  float w=(1.+lum(c)*.77)*(1.-.76*d*d);
  total+=w*c;norm+=w;
 }
 return total/norm;
}
float ink(vec2 p){
 return .473*n(p)+.294*n(p*2.07+1.511)+.15*n(p*4.13)+.083*n(p*12.37);
}
void main(){
 vec2 tex=vec2(page.x,1.-page.y);
 vec3 A=texture2D(before,tex).rgb,B=texture2D(after,tex).rgb;
 float x=page.x,y=page.y,phase=sin(3.141593*u);
 vec2 L=vec2(1.,.563),D=(page-p)*L;
 float dist=length(D);
 float theta=atan(D.y,D.x);
 vec2 w=vec2(2.7*x,1.61*y);
 float clouds=ink(w*1.82)-.5,grain=ink(w*7.9)-.5;
 float field=.5,scatter=.2,softness=.28,gain=.117;
 vec3 light=tint;
 if(mode==1){
  field=length((page-vec2(.97,.098))*vec2(.86,.69));
  field=.27*field+.63*(.93-.64*x+.38*y-.087*sin(x*4.4+1.27));
  scatter=.44;softness=.21;
 }else if(mode==2){
  field=.4*(1.-x)+.32*(1.-y)+.089*sin(x*3.81-.23)+.086;
  softness=.306;gain=.078;
 }else if(mode==3){
  // The facet carrying the highlight crosses the optical axis first.
  vec2 delta=(page-vec2(.562,.348))*L;
  float r=length(delta);
  float a=atan(delta.y,delta.x);
  float shard=abs(fract(a*1.2732+.17)-.5);
  field=.419+.463*x-.357*y+.078*r*shard+.031*cos(2.*a+r*8.);
  scatter=.147;softness=.139;
  light=mix(light,vec3(.86,.62,.83),.38+.31*cos(28.*r+1.8*a));
  gain=.18;
 }else if(mode==4){
  // The backlight of the cloud field continues the bow from the palm.
  field=.901-.754*x-.058*y+.064*cos(y*4.712);
  scatter=.333;softness=.226;gain=.187;
  light=mix(vec3(.53,.58,.95),vec3(.99,.782,.595),.21+.65*y);
 }else if(mode==5){
  field=.916-.816*x+.077*(y-.5)+.046*sin(6.6*y+2.*x)+.043*sin(x*4.141);
  scatter=.193;softness=.16;gain=.16;
  light=mix(light,vec3(.43,.84,.99),smoothstep(.0,.52,abs(y-.49)));
 }else if(mode==6){
  field=.112+.863*length((page-vec2(.224,.514))*vec2(.965,.739));
  field+=.231*(.56-y)+.091*sin(5.4*x+1.72*y);
  scatter=.123;softness=.177;gain=.168;
 }else if(mode==10){
  // The cloud line drops to the table. Echo the same sun and colonnade.
  field=.174+.696*(1.-y)+.064*sin(7.4*x+.31)-.06*x;
  scatter=.374;softness=.314;gain=.061;
  light=mix(vec3(.98,.78,.47),vec3(.691,.534,.981),.38+.25*cos(theta*2.));
 }else if(mode==8||mode==9){
  vec2 origin=mode==9?vec2(.411,.739):vec2(.457,.507);
  vec2 q=abs((page-origin)*L);
  float inside=pow(pow(q.x,.667)+pow(q.y,.667),1.5);
  field=.036+.893*inside;
  scatter=.051;softness=.087;gain=.132;
  light=mix(vec3(.39,.98,.95),vec3(.99,.731,.436),.53+.43*cos(theta*4.));
 }else if(mode==7){
  field=.148+.613*y-.109*x+.143*sin(x*6.188);
  scatter=.257;softness=.239;gain=.115;
 }
 field+=scatter*(clouds+.243*grain);
 field+=.069*(lum(A)-lum(B));
 // A moderately soft penumbra. Only the zone behind the moving edge
 // contains a mixture. No scaling, optical flow or texture-space shift.
 field=clamp(field,.041,.963);
 float k=mix(-softness,1.+softness,u)-field;
 float alpha=smoothstep(-softness,softness,k);
 float front=sb(k/(softness*.684))*phase;
 float spec=sb((k+grain*.113)/.048)*phase;
 float edge=sb(dist/.264);
 if(phase>.023&&abs(k)<softness*1.74){
  float far=sb(k/(softness*.926))*phase;
  float fA=sb((k-softness*.19)/(softness*.767))*phase;
  float fB=sb((k+softness*.19)/(softness*.767))*phase;
  A=mix(A,scatterLight(before,tex,A,13.6*fA+1.6*far),sat(1.34*fA));
  B=mix(B,scatterLight(after,tex,B,14.1*fB+1.3*far),sat(1.31*fB));
 }
 vec3 center=mix(A,B,alpha);
 // Preserve contrast on either side without an opaque center flash.
 float middle=alpha*(1.-alpha)*4.;
 center*=1.-.017*middle;
 center+=light*(gain*front+spec*.076+edge*.241*phase)*(1.-center*.71);
 center+=.033*vec3(.39,.56,.91)*middle;
 gl_FragColor=vec4(center,1.);
}`
function pathLight(g,t,k,definition){
 const [cut,from,to,mode,route,paint,scale]=definition
 const v=sm(-.106,1.051,k),time=t-cut
 const [x,y]=point(route,v)
 const amp=sm(-.03,.319,k)*sm(1.037,.784,k),a=amp*scale
 g.save();g.scale(1920/1672,1080/941)
 // The streak is already visible while the previous picture is legible
 // and splits into motes only once it enters the new picture.
 const m=mode===3?.67:mode===5?.46:.495
 for(let j=0;j<6;j++){
   const side=j%2?1:-1,offset=side*(j*j*.91+1.2)*scale
   needle(g,route,v-j*.013,m-.031*j,paint[j%paint.length],(j===0?3.671:1.48)*scale,a*(j?.5:.91),offset,6.7+j,t*.91+j*.7)
 }
 offshoots(g,route,v,521,739+mode,paint,.97*a,1.45,.3)
 offshoots(g,route,v-.019,372,873+mode,paint,.76*a,.71,.29)
 const flare=mode===3?.95:mode===4?.476:mode===6?.57:.68
 star(g,x,y,(23+59*a)*flare,a,paint[1],.33*k,1.31)
 star(g,x,y,(13+26*a)*flare,a,paint[2],.73-.07*k,.86)
 haze(g,x,y,(245+295*a)*flare,144,paint[0],.62*a)
 haze(g,x,y,528,6+3*a,paint[1],.52*a,.01-.12*k)
 if(mode===6){
  const r=[[346,474],[502,526],[615,624],[584,677],[566,619]]
  needle(g,r,k,.45,beam[1],2,a*.87,-4,8.15,1.24)
  offshoots(g,r,k,485,436,beam,.91*a,.83,.284)
  const [X,Y]=point(r,k)
  star(g,X,Y,27*a,a,beam[1],.49)
 }
 g.restore()
}
export function passages(r,width,height,print,data){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 const other=canvas.getContext('2d')
 const at=t=>keys.find(k=>t>=k.start&&t<k.end)
 const texture=c=>{
  const t=new T.CanvasTexture(c)
  t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter
  return t
 }
 const sub=texture(canvas),u={before:{value:sub},after:{value:sub},mode:{value:0},tint:{value:new T.Vector3()},p:{value:new T.Vector2()},u:{value:0}}
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,vertexShader:vtx,fragmentShader:frag,depthTest:false,depthWrite:false}))
 mesh.frustumCulled=false;scene.add(mesh)
 const source=new WeakMap()
 const shots=Object.fromEntries(data.shots.map(s=>[s.view,s]))
 return function carry(g,f,cel){
  const t=f.T
  const def=passes.find(([T,a,b])=>t>=T-a&&t<T+b)
  if(!def)return
  const [cut,from,to,mode,route,paint,scale]=def
  const head=t<cut,sibling=at(cut+(head?.00013:-.00013))
  if(!sibling||sibling===cel)return
  const k=sat((t-cut+from)/(from+to))
  // At an exact cut with a leading illustration we still need its
  // final exposure on the first rigged frame, even when k is zero.
  if(head?k<=.000001:k>=.999999)return
  // No adjacent 3D poses are frozen. For mixed junctions the entire
  // exposure is placed on the side with a live rig.
  const shot=shots[sibling.v],v=sibling.v
  other.reset();other.scale(width/1920,height/1080)
  const time=head?max(sibling.start-.42,t):min(sibling.end+.42,t)
  print(other,{...f,T:time,v,x:time-shot.hit,h:shot.hit-shot.at},sibling)
  if(!source.has(g.canvas))source.set(g.canvas,texture(g.canvas))
  const main=source.get(g.canvas);main.needsUpdate=true;sub.needsUpdate=true
  u.before.value=head?main:sub;u.after.value=head?sub:main
  u.mode.value=mode;u.u.value=k
  const cA=stand(at(cut-.00003),t),cB=stand(at(cut+.00003),t)
  const curve=route.map((p,i)=>{
   const a=framed(cA,p),b=framed(cB,p),r=sm(0,route.length-1,i)
   return [mix(a[0],b[0],r),mix(a[1],b[1],r)]
  })
  const [x,y]=point(curve,sm(-.106,1.051,k))
  u.p.value.set(x/1672,y/941)
  const rgb=parseInt(paint[0].slice(1),16)
  u.tint.value.set((rgb>>16)/255,((rgb>>8)&255)/255,(rgb&255)/255)
  r.setRenderTarget(null);r.render(scene,cam)
  g.drawImage(r.domElement,0,0,1920,1080)
  pathLight(g,t,k,[cut,from,to,mode,curve,paint,scale])
 }
}