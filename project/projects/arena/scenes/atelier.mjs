import * as T from 'three'
import {costume} from './sidereal.mjs'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export {T}
export const {sin,cos,atan2,pow,abs,sqrt,min,max,PI,exp}=Math,tau=PI*2,deg=PI/180,S=[-1,1]
export const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,step=(a,b,t)=>sat((t-a)/(b-a)),ease=x=>(3-2*x)*x*x,sm=(a,b,x)=>ease(step(a,b,x)),bell=(x,w=1)=>exp(-x*x/(w*w)),fract=x=>x-Math.floor(x)
export function seed(n=17){return ()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}}
export const vec=(...v)=>new T.Vector3(...v),v3=a=>a.isVector3?a:vec(...a),put=(o,p=[0,0,0])=>(o.position.set(...p),o),rot=(o,x=0,y=0,z=0)=>(o.rotation.set(x*deg,y*deg,z*deg,'YXZ'),o)
export function group(p,xyz,name){const g=put(new T.Group(),xyz);p?.add(g);g.name=name||'';return g}
export function joint(p,xyz,name){const g=group(p,xyz,name);g.userData.bone=true;return g}
export function sample(a,t){
 const u=sat(t)*(a.length-1),i=Math.floor(u),f=u-i,b=a[i],c=a[min(a.length-1,i+1)]
 return b.map((v,k)=>{const l=a[max(0,i-1)][k]??v,r=a[min(a.length-1,i+2)][k]??0,n=c[k]??0;return v+.5*f*((n-l)+f*(2*l-5*v+4*n-r+f*(3*(v-n)+r-l)))})
}
export function through(t,a){
 if(t<=a[0][0])return a[0].slice(1)
 let i=1;while(i<a.length&&a[i][0]<t)i++
 if(i===a.length)return a[i-1].slice(1)
 const b=a[i-1],c=a[i],l=a[max(0,i-2)],r=a[min(a.length-1,i+1)],d=c[0]-b[0],f=sat((t-b[0])/d)
 return b.slice(1).map((v,j)=>{
  const k=j+1,u=c[k]
  let m=(u-l[k])*d/(c[0]-l[0]),n=(r[k]-v)*d/(r[0]-b[0])
  if((v-l[k])*(u-v)<=0)m=0;if((u-v)*(r[k]-u)<=0)n=0
  return mix(v,u,ease(f))+f*(1-f)*((1-f)*m-f*n)
 })
}
export function rgb(c){if(Array.isArray(c))return c;if(typeof c==='string')c=parseInt(c.replace('#',''),16);return [c>>16&255,c>>8&255,c&255].map(a=>a/255)}
export const tint=(c,s)=>rgb(c).map(x=>x*s),blend=(a,b,t)=>{const k=rgb(b);return rgb(a).map((v,i)=>mix(v,k[i],t))}
export const brass=0xffc578,lightGold=0xffdfa4,snow=0xfff9f6,skin=0xffdfd7,plum=0x352955,night=0x312428
export const U={themes:{value:new T.Vector4()},cue:{value:new T.Vector4()},shell:{value:0},scenery:{value:null},paperPan:{value:new T.Vector4()},tintSky:{value:vec(1,1,1)},skyMix:{value:0},veil:{value:0},crystal:{value:0},spark:{value:1},clock:{value:0},keyL:{value:vec(-.45,.72,.55).normalize()},fillL:{value:vec(.86,.84,.98)},rimL:{value:vec(.95,.83,1)},pulse:{value:0},mist:{value:vec(.25,.34,.53)},fogFar:{value:2400},seaClip:{value:-100000},backdrop:{value:vec(1e4,2e4,1)},hotspot:{value:vec()},flare:{value:vec()},matSh:{value:new T.Matrix4()},shadeTex:{value:null},shadowOn:{value:0},bias:{value:.0007}}
export const warpCode=`
 attribute vec4 mark;
 uniform float clock;
 uniform vec3 wind;
 uniform float gust;
 uniform vec3 grip;
 uniform mat4 hairFall;
 uniform mat4 tuckFrame;
 uniform vec3 leftFingers,rightFingers;
 uniform vec3 leftKnee,rightKnee;
 uniform vec4 hem;
 uniform vec4 sleeves[12];
 uniform vec4 guards[38];
 uniform mat4 roots;
 uniform vec4 throatrig;
 // Sample the arm in the rotating frame of the skirt. Gather a broad
 // pleat under the forearm, with smaller folds following the fingers.
 vec3 foldIn(vec3 p){
    float r=length(p.xz),dip=0.;
    if(r<9.||p.y>16.||p.y< -57.)return p;
    vec2 n=p.xz/r;
    for(int j=0;j<12;j++){
       vec4 c=sleeves[j];
       float high=(p.y-c.y)*.97;
       float across=dot(c.xz,vec2(-n.y,n.x));
       float dist=length(vec2(high,across));
       float k=dot(n,c.xz);
       float w=smoothstep(7.86,14.51,k)*(1.-smoothstep(.989*c.w,c.w+9.97,dist));
       float cut=r-k+c.w;
       dip=max(dip,.5*(cut+sqrt(cut*cut+2.4))*w);
    }
    float ease=smoothstep(9.,14.74,r)*smoothstep(-16.,-8.,-p.y);
    float shift=min(dip,max(.0,r-10.62))*ease;
    p.xz-=n*shift;
    p.y-=.074*shift;
    return p;
 }
 // Upper envelope of the thigh in the waist frame. Keep a little ease
 // at the sides and taper the fold out before reaching the back seam.
 float drape(vec3 p,vec3 knee,float side){
    float front=smoothstep(7.,29.,knee.z);
    float t=clamp((p.z+2.2)/max(1.,knee.z),0.,1.);
    float m=abs(p.x-mix(5.97*side,knee.x,t));
    float span=1.-smoothstep(5.7,23.2,m);
    float goal=mix(-14.,knee.y,t)+8.9-.19*m-.020*m*m;
    float lift=goal-p.y;
    return .5*(lift+sqrt(lift*lift+1.5))*span*front*smoothstep(-3.,8.,p.z)*smoothstep(1.,10.,-p.y);
 }
 uniform vec4 heelR,heelL;
 // The foot rotates below a soft strip across the instep.
 // These vertices belong to the shin. Their lower row follows the
 // ankle exactly, including the far rim while pointing the toe.
 float ankleWeight(vec3 p){
   return 1.-smoothstep(-2.68,6.382,p.y-.391*max(0.,p.z));
 }
 vec3 instep(vec3 p,vec3 v){
   vec4 q=mark.w< -90.?heelR:heelL;
   return v+2.*ankleWeight(p)*cross(q.xyz,cross(q.xyz,v)+q.w*v);
 }
 vec3 warp(vec3 p){
  if(mark.w< -80.)return instep(p,p);
  float w=mark.z, id=mod(mark.w,20.);
  if(abs(w)>.0001){
    float k=mark.w>19.5?(-.048*p.y+.034*p.x+.013*p.z):mark.y*6.28318+uv.y*3.7;
    float a=sin(clock*2.28+k)+.32*sin(clock*3.48-k*2.);
    float b=sin(clock*1.91+k*.74+2.);
    if(id>4.5){
      float fore=mark.y;
      vec3 pendulum=vec3(0.);
      if(id>8.5){
        vec3 joint=vec3(0.,mark.yz);
        pendulum=(p-joint)*mat3(modelMatrix);
        p=joint;
        fore=hem.z>.5 ? 20.16 : 20.63;
        id-=4.;
      }
      // Let the brocade fall toward the elbow as soon as a hand lifts.
      vec3 down=vec3(0.,-1.,0.)*mat3(modelMatrix);
      float lift=smoothstep(-.60,.48,down.y);
      float loose=smoothstep(5.,22.,-p.y);
      p.y+=max(0.,-p.y-7.7)*lift*.147;
      p.xz*=1.-.043*lift*loose;
      p.xz+=down.xz*loose*(1.76+1.19*lift);
      float hang=smoothstep(4.7,10.75,length(p.xz))*loose;
      float train=smoothstep(1.9,12.7,-p.y-fore+3.55)*smoothstep(4.,9.4,length(p.xz));
      p.y+=train*lift*6.68;
      p+=down*(hang*(2.19+4.43*lift)+train*(2.91+10.94*lift));
      p.xz+=hang*(.53+.17*lift)*down.xz;
      vec3 along=id>5.5 ? leftFingers : rightFingers;
      vec3 rel=p+vec3(0.,fore,0.);
      float h=dot(rel,along);
      float radial=length(rel-along*h);
      float gather=smoothstep(-.6,2.8,h)*(1.-smoothstep(3.4,7.1,radial));
      p.y+=gather*4.6;
      p-=along*gather*2.1;
      p+=pendulum;
    }else if(id>3.5){p+=w*grip;}else if(id<1.5){
      p+=w*(wind*(1.+.083*a)+vec3((1.1+.96*gust)*a,.78*b,-.95*b));
    }else if(id<2.5){
      p+=w*(wind*.49+vec3(.86*a,.65*b,-.88*b));
    }else{
      p+=w*(wind*.12+vec3(.25*a,.14*b,-.25*b));
    }
  }
  if(mark.w>7.9&&mark.w<8.1){
    vec3 center=vec3(0.,mark.y,0.);
    vec3 q=throatrig.xyz;
    float s=smoothstep(-1.09,5.18,p.y-mark.y);
    vec3 w=p-center;
    vec3 t=2.*cross(q,w);
    p+=s*(throatrig.w*t+cross(q,t));
  }
  if(mark.w>19.5){
    if(mark.w<39.5&&hem.z<1.5){
       float h=max(drape(p,rightKnee,-1.),drape(p,leftKnee,1.));
       float loose=smoothstep(-2.,15.,-p.y);
       p.z+=.37*h;
       p.y+=h*.95;
       float side=(1.-smoothstep(2.,24.,abs(p.z-5.)))*smoothstep(8.,23.,-p.x)*loose*hem.w;
       p.x+=side*max(0.,-p.x-14.)*.91;
       p.z-=side*3.1;
       p.y+=side*1.4;
    }
    // Above the clouds the two wing ribbons part to catch the slipstream.
    // The inner seam clears the fur in the frame of the waist.
    if(abs(mark.w-21.)<.01&&hem.z>.5&&hem.z<1.5&&position.x<0.){
       float flight=smoothstep(.075,.543,gust);
       float breeze=.941+.059*sin(2.82*clock+.051*position.y+.49);
       float bend=-0.3190*smoothstep(1.,43.,-position.y)*flight*breeze;
       p.xy=mat2(cos(bend),sin(bend),-sin(bend),cos(bend))*(p.xy-vec2(-14.,1.))+vec2(-14.,1.);
    }
    if(mark.w<39.5)p=mix(foldIn(p),p,(abs(id-4.)<.4?smoothstep(.47,.83,w)*smoothstep(.3,5.,length(grip)):0.));
    // Wrap the first centimetres of a raised edge around the pinch.
    // Work in the palm frame at the grip, then let the gold piping and
    // both silk layers share the same fan of creases down to the hem.
    if(abs(mark.w-24.)<.1&&mark.z>.001&&tuckFrame[3].w>.001){
      vec3 d=position-tuckFrame[3].xyz;
      float weight=tuckFrame[3].w;
      float drop=length(d);
      float fan=dot(d,vec3(.94,.313,-.04));
      vec3 tangent=mat3(tuckFrame)*vec3(
       fan*(.262+.368*smoothstep(.81,5.77,drop)),
       .899*drop+fan*smoothstep(.82,3.71,drop)*.287,
       -.179*drop+.051*fan+.073*d.z+smoothstep(.72,3.849,drop)*(.46*drop-.664*fan));
      float rake=atan(fan,max(1.27,-d.y+1.));
      float ridge=sin(rake*7.31+1.73-.062*drop);
      float crease=ridge*smoothstep(1.42,6.3,drop)*(1.-smoothstep(11.,22.,drop));
      vec3 low=p+vec3(.064,-.161,.487)*crease;
      vec3 held=tuckFrame[3].xyz+grip+tangent;
      p=mix(p,mix(held,low,smoothstep(1.71,8.473,drop)),weight);
    }
    // Free-flight follow through. Work on the actual tufts, using three
    // overlapping bending zones rather than stretching a screen silhouette.
    if(mark.w>39.5&&mark.w<59.5&&hem.z>.5&&hem.z<1.5){
       float away=1.-smoothstep(90.,92.,clock)+smoothstep(102.,104.6,clock);
       float swift=clamp(gust*.952,0.,1.)*away;
       float v=-position.y,wave=clock*3.261;
       float spread=4.410*sin(wave-2.61);
       float guide=smoothstep(6.,27.,v)*swift*(0.664+0.132*cos(wave));
       float fold=smoothstep(32.,56.,v)*swift*(-0.492+.179*cos(wave-1.7));
       float turn=smoothstep(51.,73.,v)*swift*(-.172+.291*cos(wave-2.961));
       p.yz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*(p.yz+vec2(58.,21.))-vec2(58.,21.);
       p.yz=mat2(cos(fold),sin(fold),-sin(fold),cos(fold))*(p.yz+vec2(41.,27.))-vec2(41.,27.);
       p.yz=mat2(cos(guide),sin(guide),-sin(guide),cos(guide))*(p.yz+vec2(13.,18.))-vec2(13.,18.);
       p.x+=swift*spread*smoothstep(21.,79.,v);
    }
    if(mark.w>59.5){
       float neck=smoothstep(-16.,7.8,p.y);
       // A lock may return to nape height far from the head. Transfer
       // the head turn only through the part surrounding the skull.
       if(hem.z>2.5||hem.z<1.5)neck*=1.-smoothstep(11.,28.,length(p.xz));
       p=mix(p,(roots*vec4(p,1.)).xyz,neck);
       // The two curls in front bend over the mantle in shoulder space.
       if(abs(mark.w-61.25)<.01){
         vec3 across=normalize(guards[2].xyz-guards[0].xyz);
         vec3 above=normalize(-guards[2].xyz-guards[0].xyz);
         vec3 toward=cross(across,above);
         float down=-dot(p,above),depth=dot(p,toward);
         float split=abs(dot(p,across));
         if(hem.z<1.5){
           // When the face turns toward one shoulder the temple locks
           // must remain outside the dark collar and the front lacing.
           float sweep=5.63+4.51*smoothstep(-4.86,3.21,down)+4.55*smoothstep(1.89,10.67,down);
           float pinch=sweep-.327*(split-8.6)-depth;
           float ease=smoothstep(-5.04,.68,down)*(1.-smoothstep(13.71,23.52,down));
           float shift=.441*(pinch+sqrt(pinch*pinch+7.49));
           p+=toward*shift*ease;
           float k=dot(p,across);
           p-=across*sign(k)*max(0.,abs(k)-10.479)*ease*.79;
         }else{
         float cover=4.25+11.723*smoothstep(-2.26,5.25,down)+3.07*smoothstep(5.43,12.,down);
         float rest=cover-.397*(split-9.3)-depth;
         float shift=.38*(rest+sqrt(rest*rest+7.14));
         p+=toward*shift*smoothstep(-5.5,-.32,down)*(1.-smoothstep(11.,21.,down));
         }
       }
       if(hem.z<1.5&&mark.w<61.21){
         // Comb the rear mass on the far side of each arm. Always
         // measure depth along the sternum rather than along the ray.
         vec3 across=normalize(guards[2].xyz-guards[0].xyz);
         vec3 above=normalize(-guards[2].xyz-guards[0].xyz);
         vec3 toward=cross(across,above);
         float down=-dot(p,above),depth=dot(p,toward);
         float rear=0.;
         for(int j=0;j<4;j++){
           int i=j/2;
           vec4 h=guards[j];
           vec4 e=j%2==0?guards[j+1]:guards[4+i];
           vec4 d=e-h;
           // The entire sleeve can point down this axis. Sample its
           // contour in depth so that the elbow and the cuff still exert
           // distinct pressure when they share a projected position.
           for(int l=0;l<7;l++){
             vec4 g=h+d*(float(l)/6.);
             float r=depth-dot(g.xyz,toward);
             float dis=length(p-g.xyz-r*toward);
             float slope=1.-smoothstep(g.w*.23,g.w+18.85,dis);
             float clear=r+g.w+1.731;
             float hairpin=.441*(clear+sqrt(clear*clear+32.8))*slope;
             float u=max(0.,1.-abs(rear-hairpin)/1.18);
             rear=max(rear,hairpin)+.295*u*u*min(1.,min(rear,hairpin)*.45);
           }
         }
         // Push the lock past the moving hem of the flared cuff, then
         // past the fingertips. The shoulder carries only the lower tress.
         for(int j=6;j<38;j++){
           vec4 g=guards[j];
           float r=depth-dot(g.xyz,toward);
           float dis=length(p-g.xyz-r*toward);
           // A quick backward stroke lifts the nearby locks before the hem reaches
           // them. Its reach in the vertical direction grows with its depth.
           vec3 delta=p-g.xyz-r*toward;
           float rearDepth=max(0.,-dot(g.xyz,toward));
           float wx=g.w+16.7+.61*rearDepth;
           float wy=g.w+18.4+1.12*rearDepth;
           vec2 at=vec2(dot(delta,across),dot(delta,above))/vec2(wx,wy);
           float slope=1.-smoothstep(.013,1.,length(at));
           float clear=r+g.w+1.83;
           float q=.499*(clear+sqrt(clear*clear+23.4))*slope;
           float u=max(0.,1.-abs(q-rear)*.48);
           rear=max(q,rear)+.52*u*u*min(1.,min(q,rear)*.31);
         }
         // The outer loops rise past the nape during a bank.
         float loose=smoothstep(11.,23.,abs(dot(p,across)));
         float gate=smoothstep(-7.8-22.*loose,1.78-16.*loose,down);
         float root=1.-smoothstep(hem.z<.5?-3.72:-5.,5.13,position.y)*(1.-smoothstep(10.2,18.24,length(position.xz)));
         p-=toward*rear*gate*root*(1.-smoothstep(58.,84.,down));
         if(hem.z<.5){
           // Let the upper lock skim the small crystal on the shoulder.
           float w=1.-smoothstep(1.6,8.3,length(vec2(abs(dot(p,across))-12.,down-1.06)));
           float q=dot(p,toward)+8.14;
           p-=toward*w*.49*(q+sqrt(q*q+1.48))*(1.-smoothstep(.52,5.07,position.y));
         }
       }
       if(hem.z>1.5&&hem.z<2.5&&mark.w<61.21){
         vec3 across=normalize(guards[2].xyz-guards[0].xyz);
         vec3 above=normalize(-guards[2].xyz-guards[0].xyz);
         vec3 toward=cross(across,above);
         float down=-dot(p,above),depth=dot(p,toward);
         float spread=abs(dot(p,across));
         float crest=2.875+smoothstep(-4.1,8.9,down)*6.61;
         float limit=1.-smoothstep(19.,34.,spread);
         float q=depth+crest;
         p-=toward*(q+sqrt(q*q+12.01))*.411*limit*smoothstep(-7.,2.44,down)*(1.-smoothstep(26.,47.,down));
       }
       // A back tress parts behind the sleeve in the moving shoulder frame.
       // Use a smooth, bounded depth change near the tangents of the sleeve.
       float free=mark.w>61.21||hem.z<1.5?0.:(1.-smoothstep(-3.75,1.7,p.z))*(1.-smoothstep(1.09,9.61,p.y));
       if(free>.0001&&p.y> -48.&&p.z> -44.){
         float recess=0.;
         for(int j=0;j<2;j++){
           vec4 h=guards[2*j],e=guards[2*j+1],d=e-h;
           vec3 tangent=vec3(1.,1.,.381);
           vec3 a=d.xyz*tangent,b=(p-h.xyz)*tangent;
           vec4 center=h+d*clamp(dot(a,b)/max(.1,dot(a,a)),0.,1.);
           float r=length(p.xy-center.xy);
           float prox=(1.-smoothstep(center.w*.609,center.w+5.25,r))*(1.-smoothstep(6.,16.,p.z-center.z));
           float amount=p.z-center.z+center.w+1.32;
           recess=max(recess,.5*(amount+sqrt(amount*amount+.954))*prox);
         }
         p.z-=free*recess;
         // Meet the outside of Fable's three-layer cape on the way
         // down. Its rear edge flares well beyond the shoulder bones.
         if(hem.z>1.5&&hem.z<2.5){
           float v0=smoothstep(-5.5,6.1,-p.y);
           float v1=smoothstep(-.3,12.1,-p.y);
           float R=7.431+7.149*v0+10.7*v1;
           float sq=R*R-p.x*p.x;
           float depth=.792*sqrt(.5*(sq+sqrt(sq*sq+884.)));
           float split=1.071*mark.y+.577*cos(mark.y*8.+mark.x*2.)+1.23;
           float pressure=p.z+depth+1.14+split;
           float release=(1.-smoothstep(18.,35.,-p.y))*(1.-smoothstep(-2.5,1.5,position.z));
           p.z-=.409*(pressure+sqrt(pressure*pressure+10.84))*release*smoothstep(.0,.136,free);
         }
       }
       if(hem.z>1.5&&mark.w<61.21){
         vec3 across=normalize(guards[2].xyz-guards[0].xyz);
         vec3 above=normalize(-guards[2].xyz-guards[0].xyz);
         vec3 toward=normalize(cross(across,above));
         float down=-dot(p,above),depth=dot(p,toward);
         float rear=0.;
         for(int j=0;j<2;j++){
           vec4 h=guards[2*j],e=guards[2*j+1];
           for(int l=0;l<6;l++){
             vec4 g=mix(h,e,float(l)/6.);
             float r=depth-dot(g.xyz,toward);
             float dis=length(p-g.xyz-r*toward);
             float slope=1.-smoothstep(g.w*.43,g.w+12.81,dis);
             float clear=r+g.w+1.24;
             float pull=.494*(clear+sqrt(clear*clear+12.45))*slope;
             rear=max(rear,pull);
           }
         }
         // Push the lock past the moving hem of the flared cuff, then
         // past the fingertips. The shoulder carries only the lower tress.
         for(int j=6;j<38;j++){
           vec4 g=guards[j];
           float r=depth-dot(g.xyz,toward);
           float dis=length(p-g.xyz-r*toward);
           // A quick backward stroke lifts the nearby locks before the hem reaches
           // them. Its reach in the vertical direction grows with its depth.
           vec3 delta=p-g.xyz-r*toward;
           float rearDepth=max(0.,-dot(g.xyz,toward));
           float wx=g.w+15.1+.49*rearDepth;
           float wy=g.w+16.3+.89*rearDepth;
           vec2 at=vec2(dot(delta,across),dot(delta,above))/vec2(wx,wy);
           float slope=1.-smoothstep(.013,1.,length(at));
           float clear=r+g.w+1.61;
           float q=.499*(clear+sqrt(clear*clear+23.4))*slope;
           float u=max(0.,1.-abs(q-rear)*.48);
           rear=max(q,rear)+.52*u*u*min(1.,min(q,rear)*.31);
         }
         // The outer loops rise past the nape during a bank.
         float loose=smoothstep(11.,23.,abs(dot(p,across)));
         float gate=smoothstep(-7.8-22.*loose,1.78-16.*loose,down);
         float root=1.-smoothstep(-5.,5.13,position.y)*(1.-smoothstep(10.2,18.24,length(position.xz)));
         p-=toward*rear*gate*root*(1.-smoothstep(58.,84.,down));
       }
       // Turn the trailing locks around the *moving* dress. In skirt
       // coordinates +Z faces forward. A soft maximum preserves separate
       // curls as they approach the flared back panel under acceleration.
       if(mark.w<61.21&&(p.y< -5.||(hem.z>.5&&hem.z<1.5))){
          vec3 r=(hairFall*vec4(p,1.)).xyz;
          float h=max(0.,-r.y);
          if(hem.z>1.5){
          bool fable=hem.z<2.5;
          float t=clamp((h+1.)/82.,0.,1.);
          t=clamp((h+1.+.49*wind.y*t*t)/81.,0.,1.);
          vec3 offset=.49*wind*t*t;
          float H=h+offset.y;
          float R=fable?17.23+min(29.8,H*.39)+4.28*smoothstep(0.,42.,H):16.51+min(26.7,H*.377)+5.23*smoothstep(3.,36.,H);
          float x=(r.x-offset.x)*.913;
          float d=R*R-x*x;
          float z=.816*sqrt(.5*(d+sqrt(d*d+1805.)))+2.54;
          float sliver=.72*mark.y+.461*sin(mark.y*8.61+mark.x);
          float edge=r.z+z+sliver-offset.z;
          float b=smoothstep(-11.4,1.,-r.y)*smoothstep(10.,18.,-p.y);
          float relief=.5*(edge+sqrt(edge*edge+13.16))*(1.-smoothstep(2.,9.,abs(x)-R));
          p-=(vec3(0.,0.,b*relief)*mat3(hairFall));
          }else{
           // The short overskirt catches the air well before the long train.
           // Track the hem in hip space, leaving the surface free at the tips.
           bool neon=hem.z>.5;
           float rise=clamp(.49*wind.y,-1.5,13.);
           float height=-r.y+3.97;
           float t=smoothstep(-9.8-.98*rise,(neon?16.:26.)-rise,height);
           float train=smoothstep(-7.17-.51*rise,(neon?25.7:52.)-rise,height);
           float lean=(neon?.674:.499)*t+(neon?.326:.501)*train;
           float rx=r.x-wind.x*lean*.47;
           float rz=wind.z*.52*lean;
           float R=(neon?16.7+16.72*t+8.69*train:17.15+20.38*t+10.65*train);
           float d=R*R-rx*rx*.816;
           float z=(neon?.847:.874)*sqrt(.5*(d+sqrt(d*d+12840.)))+2.25+(neon?1.62:3.76)*train;
           float envelope=1.-smoothstep(2.,20.,abs(rx)-R);
           float depth=(z-rz)*envelope;
           if(neon){
             float loose=smoothstep(12.-9.7*smoothstep(10.,35.,height),31.,abs(rx));
             float bend=clamp(gust*.948,0.,1.);
             float left=1.-smoothstep(-17.,3.,rx);
             float s=smoothstep(-5.1,23.-bend*3.1,height);
             float f=smoothstep(6.,63.-12.8*bend*left,height);
             float outer=1.-smoothstep(62.,85.,abs(rx));
             float ribbon=outer*loose*s*(23.4+24.*f-wind.z*(.267*f+.87*f*f));
             float rim=outer*loose*smoothstep(-7.,7.,height)*(6.3+.16*abs(wind.x));
             float u=depth-ribbon;
             depth=.5*(depth+ribbon+sqrt(u*u+147.));
             float m=depth-rim;
             depth=.5*(depth+rim+sqrt(m*m+20.));
           }
           float sliver=.62*mark.y+.475*sin(mark.y*8.61+mark.x);
           float edge=r.z+depth+sliver;
           float b=smoothstep(-23.,3.,-r.y)*smoothstep(5.,22.,-p.y);
           float relief=.5*(edge+sqrt(edge*edge+73.8));
           float draw=b*relief;
           if(neon){
             // The knot on the left rises above the belt on a tight turn.
             // Start bending at the ribs and follow the rotating hip.
             float tether=smoothstep(11.,26.,-r.x)*(1.-smoothstep(9.,24.,r.y));
             float tape=r.z+10.8+max(0.,-wind.z*.49);
             float low=.5*(tape+sqrt(tape*tape+14.))*tether;
             float delta=abs(draw-low);
             draw=max(draw,low)+.17*tether*max(0.,1.-delta/1.9)*max(0.,1.-delta/1.9);
           }
           p-=(vec3(0.,0.,draw)*mat3(hairFall));
          }
       }
    }
    if(hem.x>-8000.){
       vec3 wp=(modelMatrix*vec4(p,1.)).xyz;
       float x=hem.x+1.1-wp.y;
       float fold=.5*(x+sqrt(x*x+14.));
       vec3 up=vec3(0.,1.,0.)*mat3(modelMatrix);
       vec3 back=vec3(.23*sign(p.x),0.,-.87);
       vec3 spread=back-dot(up,back)*up;
       p+=(up+spread)*fold+up*(smoothstep(.1,15.,fold)*(.67+.32*sin(fold*.5)));
    }
  }
  return p;
 }
`
const vertexShader=warpCode+`
 attribute vec3 ink;
 varying vec3 N,P,C,localP;
 varying vec2 st;
 varying vec4 kind;
 uniform mat4 matSh;
 varying vec4 q;
 void main(){
  vec3 p=warp(position);
  localP=position;
  N=normalize(vec3(vec4(normalMatrix*(mark.w< -80.?instep(position,normal):normal),0.)*viewMatrix));
  P=(modelMatrix*vec4(p,1.)).xyz;
  C=ink;
  kind=mark;
  st=uv;
  q=matSh*vec4(P,1.);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`
const fragmentShader=`
 varying vec3 N,P,C,localP;
 varying vec2 st;
 varying vec4 kind,q;
 uniform vec3 keyL,fillL,rimL,mist,hotspot,flare,backdrop;
 uniform float clock,pulse,fogFar,shadowOn,bias,seaClip,veil;
 uniform sampler2D shadeTex;
 ${costume}
 #ifdef PRINT
 uniform sampler2D paint;
 #endif
 float fall(float x,float width){return exp(-x*x/(width*width));}
 float shadow(vec3 n){
   if(shadowOn<.001)return 0.;
   vec3 p=q.xyz/q.w*.5+.5;
   if(max(abs(p.x-.5),abs(p.y-.5))>.499||p.z>1.||p.z<0.)return 0.;
   float d=p.z-bias*(.6+1.9*(1.-abs(dot(n,keyL))));
   float s=0.;
   if(abs(kind.x-2.)<.29){
    // More widely spaced taps on the face, which receives the shadow
    // cast by the bangs at the closest camera positions.
    for(int k=0;k<17;k++){
      float i=float(k),phi=2.399963*i;
      vec2 u=p.xy+vec2(cos(phi),sin(phi))*(.00163*sqrt(i*.063));
      s+=smoothstep(.00009,.00071,d-textureLod(shadeTex,u,0.).x);
    }
    return s*shadowOn/17.;
   }
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      vec2 u=p.xy+vec2(float(i),float(j))*.00044;
      s+=smoothstep(.00001,.00029,d-textureLod(shadeTex,u,0.).x);
   }
   return s*shadowOn/9.;
 }
 void main(){
  if(P.y<seaClip)discard;
  vec3 v=normalize(cameraPosition-P),n=normalize(N);
  if(dot(n,v)<0.)n=-n;
  if(shell>.5&&player>-.5){gl_FragColor=radiantShadow(v,n);return;}
  float nv=max(0.,dot(n,v)),diff=dot(n,keyL),h=max(0.,dot(n,normalize(keyL+v)));
  float rim=pow(1.-nv,3.),k=kind.x,s=shadow(n),ph=kind.y;
  vec3 c=C;
  // The upper locks also use material 15. Only cloth with a drape
  // binding has a contrasting reverse on the stepped flounces.
  if(k>11.5&&k<15.5&&kind.w>1.5){
    bool underside=mod(floor(k+.5),2.)>.5?gl_FrontFacing:!gl_FrontFacing;
    if(underside)c=mix(c,vec3(.389,.628,.541)*(.872+.117*sin(st.x*4.14)+.11*cos(20.*st.y)),smoothstep(.06,.48,st.x)*(k>13.5?.458:.826));
    k=6.;
  }
  #ifdef PRINT
    // The neutral exhibition camera can integrate up to 25 sub-pixel
    // samples. Retain the drawn lash line through minification.
    vec4 tex=texture2D(paint,st,(abs(k-2.)<.41 ? -1.11 : 0.));
    c=mix(c,tex.rgb,tex.a);
  #endif
  float lit=smoothstep(-.09,.045,diff-.12);
  float soft=clamp(.55+.57*diff,0.,1.);
  vec3 ambient=mix(fillL,vec3(1.04,1.01,1.),.41*lit+.59*soft);
  vec3 shade=mix(vec3(.73,.62,.8),vec3(1.),.36*lit+.64*soft);
  vec3 col=c*ambient*shade*mix(vec3(1.),vec3(.75,.69,.83),s);
  float edge=.52;
  if(k<.5){
    col+=.027*pow(h,11.);
  }else if(k<1.5){ // porcelain
    col=c*mix(vec3(.971,.877,.875),vec3(1.025,1.,.994),soft*.66+.34*lit);
    col=mix(col,col*vec3(.946,.821,.843),s*.49);
    col+=vec3(1.,.73,.68)*.052*pow(h,22.);
    edge=.25;
  }else if(k<2.5){ // face
    float f=smoothstep(-.76,.02,diff);
    float muzzle=(1.-smoothstep(1.58,3.83,length((localP.xy-vec2(0.,-4.15))*vec2(1.,1.72))))*smoothstep(4.26,6.32,localP.z);
    float smoothness=mix(.56*f+.44*soft,.973,muzzle*.957);
    col=c*mix(vec3(.973,.846,.874),vec3(1.01,1.,1.),smoothness)*mix(vec3(1.),vec3(.946,.794,.813),s*(.33-muzzle*.309));
    col+=.0062*(fract(dot(gl_FragCoord.xy,vec2(.381966,.652692)))-.5);
    edge=.055;
  }else if(k>26.5&&k<27.5){ // prismatic inlay
    vec3 R=reflect(-v,n);
    float angle=1.74*R.x-1.43*R.y+.532*R.z;
    float caustic=fall(angle+.42,.193)+.64*fall(angle-1.281,.114);
    float sky=smoothstep(-.451,.754,R.y);
    vec3 opal=vec3(.706,.761,.924)+.221*cos(angle*3.47+vec3(.017,2.234,3.931));
    col=mix(c,opal,.195+.191*sky)*(.723+.421*lit+.19*soft-.279*s);
    col+=.291*vec3(1.,.921,.94)*caustic+.36*vec3(.921,.987,1.)*pow(h,24.);
    col+=.14*vec3(.926,.918,1.14)*smoothstep(.21,.83,rim);
    edge=.193;
  }else if(k>27.5&&k<28.5){ // iridescent silk facing
    vec3 R=reflect(-v,n);
    float ray=dot(R,normalize(vec3(-.74,.32,-.69)))+.046*st.y;
    float band=fall(ray-.47,.132);
    float luma=dot(c,vec3(.2,.6,.2));
    vec3 hue=.622+.293*cos(vec3(.173,1.62,3.01)+2.16*R.y+3.57*R.z);
    float facet=.61*soft+.28*lit+.14*band;
    col=c*mix(vec3(.623,.541,.782),vec3(1.084,1.023,1.016),facet)*mix(vec3(1.),vec3(.809,.751,.882),s);
    col+=.17*hue*band+.107*vec3(.919,.941,1.02)*smoothstep(.49,.72,luma)*rim;
    col+=.243*vec3(1.,.879,.877)*pow(h,28.);
    if(abs(kind.w-21.)<.01&&player>.5&&player<1.5){
      float floater=st.x+.087*sin(st.y*13.8);
      float spec=.212*fall(floater-.272,.093)+.436*fall(floater-.794,.121);
      vec3 rayCol=.78+.23*cos(30.*st.y+st.x*3.93+vec3(-.85,1.35,2.16));
      col+=spec*rayCol*mix(.46,1.,st.y);
      col=mix(col,vec3(.62,.87,1.),smoothstep(.34,.965,st.y)*.234);
    }
    edge=.277;
  }else if(k>29.5&&k<31.5){
    // Buffed kid leather catches one small window of warm light.
    vec3 shade=k<30.5?vec3(.736,.514,.413):vec3(.612,.684,.687);
    vec3 reflected=reflect(-v,n);
    float plane=dot(reflected,normalize(vec3(-.422,.83,.286)));
    float crest=pow(max(0.,plane),43.);
    float shadow=.43*(1.-soft)+.28*(1.-lit)+.184*s;
    float rub=fall(plane-.823,.083)*.084;
    col=c*mix(vec3(1.066,1.065,1.023),shade,shadow);
    col+=(.319*crest+rub+.157*pow(h,27.))*vec3(1.,.946,.827);
    edge=.23;
  }else if(k>25.5&&k<26.5){
    float angle=dot(reflect(-v,n),normalize(vec3(-.57,.611,.33)));
    float glow=smoothstep(.53,.91,angle);
    float band=fall(angle-.764,.096);
    float bright=pow(h,37.)*.553+.167*band+.171*glow;
    col=c*mix(vec3(.677,.579,.823),vec3(1.127,1.039,1.086),.53*soft+.47*lit)*mix(vec3(1.),vec3(.827,.703,.77),.74*s);
    col+=bright*mix(vec3(.819,.699,1.),vec3(1.,.807,.69),c.r)*(.45+.55*lit);
    edge=.39;
  }else if(k>24.5&&k<25.5){
    float stripe=st.x*6.283185+reflect(-v,n).y*.114;
    vec3 ink=vec3(.476,.491,.873)+.36*(.5+.5*cos(stripe*4.+vec3(1.,2.,4.)));
    col=mix(c,ink,.753)+.064*lit+.149*fall(st.y-.747,.104);
    col+=vec3(.938,.78,.76)*.31*pow(abs(cos(stripe*4.-1.1)),21.);
    edge=.1;
  }else if(k>20.5&&k<24.5){
    // Long hair: full, tapered shapes, with a dark outer wash under
    // the mass, and a broken blade of light on the far edge.
    float u=st.x*6.2831853,vv=st.y;
    bool carbon=k<21.5,neon=k>21.5&&k<22.5,fable=k>22.5&&k<23.5,mint=k>23.5;
    float edgeField=abs(cos(u));
    float strand=u*7.+ph*41.+vv*2.;
    float grain=.41*sin(1.71*strand)+.28*sin(3.2*strand)+.31*sin(.47*strand);
    float fine=1.-smoothstep(.067,.48,fwidth(u));
    float wash= .7*smoothstep(-.22,.28,diff)+.3*soft;
    vec3 deep=mint?vec3(.612,.781,.74):fable?vec3(.769,.48,.537):vec3(.706,.654,.879);
    vec3 shine=mint?vec3(1.031,1.058,.916):fable?vec3(1.24,.764,.463):vec3(.987,.961,1.13);
    if(neon)shine=vec3(.656,.919,1.196);
    float rootShadow=.149*(1.-smoothstep(.109,.397,vv));
    float d= .162*grain*fine+sin(2.*u+ph*6.52)*.38+.39*sin(27.13*vv+ph*4.);
    float stroke=.23*grain*fine+.234*cos(2.53*u+ph*4.1);
    float ribbon=vv*2.26+ph*.673+.042*d+.089*stroke;
    float l=abs(fract(ribbon)-.5);
    float arc=fall(l,.066+.047*stroke);
    float edgeTone=smoothstep(.779,.994,edgeField);
    float silk=.315+.586*wash+.138*arc-.286*s-.163*edgeTone;
    col=c*mix(deep,vec3(1.062,1.028,1.048),silk);
    col*=1.-rootShadow+.021*grain*fine+.051*stroke;
    float haze=smoothstep(.56,.96,vv)*.143;
    float refl=pow(max(0.,dot(n,normalize(vec3(-.6,.354,-.621)))),2.);
    float hi=(.184*arc+.13*smoothstep(.63,.691,arc)+.124*fall(l-.124,.017))*(.581+stroke)*(1.-.64*s);
    col=mix(col,shine,hi+refl*.127+rim*.071+(carbon?.168:mint?.037:.016)*smoothstep(.32,.91,vv));
    col=mix(col,col*(mint?vec3(.71,.84,.821):fable?vec3(.552,.235,.227):vec3(.431,.364,.674)),edgeTone*.57);
    float turn=sin(5.8*vv+ph*5.)*.064;
    float fl=sin(u+.27*turn);
    float mask=pow(1.-abs(cos(u+.163)),2.);
    float luster=.79+.11*cos(vv*12.6+u*3.+ph*29.)+.12*fine*grain;
    float peak=fall(sin(u-.37+turn)+.66,.116)+fall(sin(u-.63+turn)+.411,.051);
    float patina=fall(sin(u-.322+turn)+.843,.162);
    float reverse=.319*fall(fl-.426,.184)+.13*fall(fl-.733,.054);
    float longHighlight=peak*max(.06,sin(5.42*vv+ph*4.17))+.321*patina;
    float broad=fall(fl+.521,.426);
    vec3 warm=mint?vec3(.87,.98,.932):fable?vec3(1.,.556,.313):vec3(.79,.861,1.02);
    float luminous=.076*longHighlight+.082*mask+.184*reverse+.021*fine*grain;
    col+=warm*luminous*max(.16,luster)*(1.-.631*s);
    col*=1.-.126*(1.-abs(fl))-.111*(1.-broad)*(.62-.42*wash);
    col+=shine*(.067+.181*smoothstep(.42,.78,arc))*(.66+.34*grain*fine)*broad;
    float wire=pow(max(0.,sin(strand*1.672+vv*9.+ph*2.18)),24.)*fine;
    col+=shine*wire*(.062+.083*smoothstep(.1,.6,arc))*max(.1,wash);
    if(mint){
     float pearl=fall(fl+.47,.112)+.46*fall(fl+.74,.076);
     col+=vec3(.212,.181,.135)*pearl*(.38+.62*arc)*(.96-.78*s)*fine;
    }
    if(neon){
     float spark=smoothstep(.432,.72,c.r-c.g)*smoothstep(.15,.71,vv);
     float ice=smoothstep(.063,.38,c.g-c.r)*smoothstep(.16,.724,vv);
     col+=spark*vec3(.299,.027,.135)+ice*vec3(.037,.36,.396);
    }
    edge=.136;
  }else if(k>19.5){ // twin opals
    vec3 d=reflect(-v,n);
    float split=ph*6.17+d.x*1.3+d.y*2.8;
    float line=(st.y-.47+.14*sin(split)+st.x*.26);
    float gleam=.29*fall(line,.13)+.13*fall(line,.07);
    col=c*(.942+.141*soft-.147*s)+.13*cos(vec3(1.,3.,5.)+split*1.61)+gleam*vec3(.737,.895,.95);
    col+=.33*pow(h,21.);
    edge=.25;
  }else if(k>18.5){ // soft white ear down
    float colour=step(.5,kind.y);
    float wool=.72*soft+.28*smoothstep(-.39,.542,diff);
    float down=sin(38.0*st.x+.7*cos(st.y*7.9))*.39+cos(61.9*st.x-1.63*st.y)*.61;
    col=c*mix(vec3(.921,.80,.937),vec3(1.037,1.021,1.042),.48+.48*wool-.396*s);
    col+=.018*pow(nv,3.)+.017*down*colour;
    edge=.175;
    col*=.98-.069*(1.-colour)*smoothstep(.338,.593,st.y);
    col+=.021*colour*smoothstep(.34,.82,st.y);
  }else if(k>14.5){ // crown, bangs and temple locks
    bool panels=k>15.5&&k<17.5;
    bool fine=k>17.5;
    float u=panels?st.x:sin(6.2831853*(st.x-.5));
    float l=st.y;
    vec3 p=localP;
    float width=fwidth(u);
    float red=smoothstep(.22,.51,c.r-c.b);
    float mint=(1.-red)*smoothstep(-.07,.041,c.g-c.b+.017)*smoothstep(-.03,.041,c.g-c.r+.019);
    vec3 deep=mix(vec3(.66,.58,.844),vec3(.735,.486,.416),red);
    deep=mix(deep,vec3(.74,.843,.822),mint);
    vec3 glare=mix(vec3(.887,.851,1.167),vec3(1.142,.783,.52),red);
    glare=mix(glare,vec3(1.043,1.035,.94),mint);
    vec3 outline=mix(vec3(.207,.104,.348),vec3(.325,.094,.038),red);
    outline=mix(outline,vec3(.27,.42,.376),mint);
    float flow=ph*39.+.81*sin(l*4.2+ph*6.);
    float noise=sin(u*24.+flow)*.22+sin(7.96*u-.3*l+ph*28.)*.36+sin(12.1*u+1.2*l+ph*30.)*.43;
    float fade=1.-smoothstep(.039,.25,width);
    float fineStroke=(.56*sin(42.*u+flow)+.31*cos(19.*u-l*1.9+ph*14.)+.13*sin(71.*u+flow+.5*l))*fade;
    float axis=panels?abs(u*2.-1.):abs(u);
    float lit2=smoothstep(-.24,.29,diff)*.47+.53*soft;
    float softOcclusion=(.96-.18*s+.132*lit2)*(.92+.083*fall(axis,.88));
    float root=1.-smoothstep(.025,.29,l);
    float parting=(1.-smoothstep(.88,3.88,length(p-vec3(0.,14.7,3.48))))*(1.-smoothstep(4.,7.,abs(p.x)));
    float depthShadow=.5*root+.34*parting+.43*smoothstep(.71,.991,axis);
    col=c*mix(deep,vec3(1.036,1.01,1.032),.48+.49*lit2-.17*s)*softOcclusion;
    col*=1.+(.047-.009*mint)*noise+.018*fineStroke-.193*depthShadow;
    float scallop=(.54-.21*mint)*(1.-u*u)*sin(3.*u+ph*7.)-.163*noise+.106*fineStroke;
    float stripe=p.y-8.21-.031*min(110.,p.x*p.x)+scallop+.44*cos(ph*6.28);
    float halfWidth=.788+.322*sin(5.33*u+flow)-.141*noise-.027*fineStroke-.22*axis;
    float fw=min(.64,fwidth(stripe)*.36+.032);
    float activeBand=1.-smoothstep(max(.062,halfWidth)-fw,max(.062,halfWidth)+fw,abs(stripe));
    float offsetBand=1.-smoothstep(.41-fw,.41+fw,abs(stripe-3.5+.21*noise+.17*fineStroke));
    float grain=clamp(.95+.34*noise+.19*fineStroke,0.,1.);
    float amount=(.91-.34*axis)*(.37+.51*lit2+.31*pow(h,13.))*(1.-.66*s);
    float glow=(.549*activeBand+.191*offsetBand+.143*fall(stripe,1.74)+.131*pow(h,29.))*grain*amount;
    // Paint the underside of the locks with a broad cooler wash, and
    // let fine, tapered catches of the key light ride along the edges.
    float frontTint=1.-smoothstep(.0,.9,mint+red);
    float shadows=smoothstep(.48,.94,l)*(.696+.303*axis);
    float roll=(1.-smoothstep(.19,.68,abs(u+.26+.083*noise)))*(1.-root);
    col*=1.-.089*shadows-.066*axis;
    col+=vec3(.017,.03,.039)*roll;
    col+=frontTint*vec3(.026,.009,.053)*smoothstep(.149,.971,l);
    float under=fall(stripe+3.61-.34*noise,1.74);
    col=mix(col,glare,.112*under*roll*(1.-.71*s));
    col+=glare*(.124*fall(u+.59+.092*noise+.116*sin(3.95*l+ph*6.),.038)+.073*fall(u-.412+.089*sin(5.3*l+ph*2.),.069))*fade*fall(l-.41-.108*sin(21.*ph),.228)*(1.-.54*s);
    if(fine)glow*=.22;
    float gleam=fall(stripe+.413*noise,.125+fw)*pow(max(.0,.89-.53*axis),2.)*fade;
    col=mix(col,glare,glow);
    col+=vec3(.984,.842,.81)*.147*gleam*lit2*(1.-s);
    col*=1.-(.099-.068*mint)*smoothstep(.67,.956,axis);
    if(!panels&&!fine)col+=.111*glare*pow(max(.0,.41*noise+.521*fineStroke+.223),5.)*smoothstep(.11,.69,l)*fade;
    col+=glare*.074*pow(max(0.,noise+.08),6.)*smoothstep(.16,.53,l)*fade*(1.-.76*s);
    float rimLight=pow(max(0.,dot(n,normalize(vec3(-.631,.376,-.48)))),3.71);
    col+=glare*(.177*rimLight+.052*rim)*(1.-s*.62);
    float side=panels?smoothstep(.91,1.,axis):smoothstep(.966,.998,axis);
    col=mix(col,outline,side*(panels?.289:.475)+.158*root);
    if(fine)col=mix(col,outline,.31+.14*sin(ph*71.));
    edge=panels?.22:.27;
  }else if(k<3.5){ // combed silk
    float strip=st.x*6.283185;
    float fwh=fwidth(strip)*.5;
    float wisps=sin(strip*19.1+ph*89.+st.y*2.31)*.44+sin(strip*7.2+ph*7.63-st.y*1.84)*.41+
      .15*cos(strip*41.+ph*78.+st.y*2.4);
    float precisionGate=1.-smoothstep(.019,.14,fwh);
    float l=st.y+.039*sin(strip+ph*28.)+.013*sin(strip*3.+ph*41.)+wisps*.019*precisionGate;
    float lines=sin(strip*9.+l*2.)*.5+sin(strip*17.+l*5.)*.35+sin(strip*30.-l*5.)*.15;
    float saw=(.029*lines+.026*wisps)*precisionGate+.052*pow(abs(sin(strip*3.+ph*7.)),9.);
    float a=fall(l-(.45+ph*.081),.027+.016*abs(sin(ph*21.+strip*2.6)))+.45*fall(l-.371,.017);
    float bow=1.-smoothstep(.22,.62,abs(st.y-.433));
    float spec=pow(abs(sin(strip+ph*3.)),.5)*pow(max(0.,.52+.49*diff),2.);
    float mint=smoothstep(.008,.084,c.g-c.r)*smoothstep(-.04,.045,c.g-c.b);
    float pale=smoothstep(.61,.89,dot(c,vec3(.28,.54,.18)));
    vec3 deep=mix(vec3(.72,.66,.84),vec3(.715,.862,.794),mint);
    vec3 dark=mix(vec3(.76,.68,.85),vec3(.73,.874,.811),mint);
    col=c*mix(deep,vec3(1.026,1.011,1.034),soft*.51+lit*.49)*mix(vec3(1.),dark,s*(.71-.24*pale));
    col*=.961+saw+.033*bow;
    // A second, cooler reflected band sits under the first warm sheen.
    vec3 reflectTint=mix(vec3(.64,.64,1.),vec3(1.,.72,.48),smoothstep(.14,.36,c.r-c.b));
    reflectTint=mix(reflectTint,vec3(.67,.98,.85),mint);
    col+=reflectTint*.102*fall(l-.68-.029*sin(ph*80.+strip*3.),.099)*(1.-.76*s);
    edge=.27;
    float sheen=fall(st.y-.25-.01*sin(strip*3.+ph*4.),.084)+.5*fall(st.y-.83,.131);
    float grain=sin(strip*28.+ph*191.+st.y*7.)*.5*precisionGate+.5;
    col+=vec3(.92,.91,1.)*sheen*(.043+.092*grain)*(.74+.26*lit)*(1.-.62*s);
    float spike=.36*a+.64*smoothstep(.29,.71,a+.11*wisps*precisionGate);
    float gleam=spike*(.18+.56*spec)*(.58+.72*smoothstep(.018,.14,saw+.076));
    col+=(c*.35+vec3(.114,.098,.154))*(.27*pow(h,29.)+gleam)*(1.-s*.68);
    col+=vec3(1.,.931,.877)*pow(max(0.,wisps),8.)*precisionGate*.144*bow*(.4+.6*soft)*(1.-.79*s);
    col+=rim*.12*vec3(.9,.84,1.);
  }else if(k<4.5){ // metal
    float f=reflect(-v,n).y;
    col=c*(.67+.28*f+.32*smoothstep(.03,.16,abs(f+.12))+.33*lit-.15*s)+.54*pow(h,28.)+.28*fall(f-.53,.12);
    col=mix(col,c*vec3(.51,.34,.42),.39*fall(f+.16,.13));
    edge=.27;
  }else if(k<5.5){ // prism
    vec3 d=reflect(-v,n);
    col=c*(.67+.19*lit-.15*s)+.299*(.5+.5*cos(vec3(1.,3.,5.)+d.y*7.+d.x*5.+P.y*.13));
    col+=.31*pow(h,10.)+rim*.17;
    edge=.18;
  }else if(k<6.5){ // silk, velvet
    float pale=smoothstep(.58,.89,min(c.r,min(c.g,c.b)));
    col=mix(col,c*mix(vec3(.77,.743,.822),vec3(1.03,1.01,1.),.49*soft+.51*lit)*mix(vec3(1.),vec3(.805,.768,.835),s*.75),pale*.84);
    col+=.057*pow(h,18.)+.057*rim;
    edge=.43-.19*pale;
  }else if(k<7.5){ // luminous seam
    col=c*(1.21+.135*pulse)+.05;
    edge=.03;
  }else if(k<8.5){ // paper
    col=c*mix(vec3(.73,.60,.65),vec3(1.04,1.02,1.),soft*.56+.44*lit)+.05*rim;
  }else if(k<9.5){
    col=c*(.99+soft*.38)+.34*pow(h,14.);
  }else{
    col=c;edge=0.;
  }
  col*=1.-edge*(1.-smoothstep(.018,.18,nv));
  float sideLight=max(0.,dot(n,normalize(vec3(.48,.77,-.53))));
  col+=rimL*(.07+.34*sideLight)*rim*(1.-s*.65);
  vec3 lightDir=hotspot-P;
  col+=(1.-.91*col)*flare*max(.06,dot(n,normalize(lightDir)))*(.18+.82*rim)*(abs(k-2.)<.25?.28:1.)/(1.+dot(lightDir,lightDir)*.00093);
  col-=.19*max(col-vec3(.78),vec3(0.));
  float z=length(cameraPosition-P);
  float fog=smoothstep(fogFar*.14,fogFar,z)*.88;
  float behind=smoothstep(backdrop.x,backdrop.y,z);
  vec3 result=mix(col,mist,fog);
  result=mix(result,result*backdrop.z+vec3(.016,.018,.052),behind);
  if(kind.w>8.5 && kind.w<19.5){
    // The gold clockwork enters the shadow of the iris at speed.
    vec3 amber=vec3(.134,.094,.108)+min(result,vec3(1.04))*.302;
    result=mix(result,amber,veil);
  }
  gl_FragColor=vec4(result,1.);
 }
`
export const materials=new Map()
export function material(texture=null){
 if(materials.has(texture))return materials.get(texture)
 const m=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,defines:texture?{PRINT:1}:{},uniforms:{...U,player:{value:-1},torsoSpace:{value:new T.Matrix4()},paint:{value:texture},throatrig:{value:new T.Quaternion()},heelR:{value:new T.Quaternion()},heelL:{value:new T.Quaternion()},roots:{value:new T.Matrix4()},guards:{value:Array.from({length:38},()=>new T.Vector4())},sleeves:{value:Array.from({length:12},()=>new T.Vector4())},rightKnee:{value:vec()},leftKnee:{value:vec()},hem:{value:new T.Vector4(-1e4,0,0,0)},wind:{value:vec()},gust:{value:0},grip:{value:vec()},tuckFrame:{value:new T.Matrix4()}}})
 materials.set(texture,m);return m
}
export function canvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d'),tex=new T.CanvasTexture(c)
 tex.anisotropy=8;tex.flipY=false
 return [g,tex]
}
export function geo(parent,geometry,color,k=0,opt={}){
 const g=geometry,pos=g.attributes.position,uv=g.attributes.uv
 if(!g.index){const ix=Array.from({length:pos.count},(_,i)=>i);g.setIndex(ix)}
 if(!g.attributes.normal)g.computeVertexNormals()
 if(!uv)g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.count*2),2))
 const ink=new Float32Array(pos.count*3),mark=new Float32Array(pos.count*4)
 const pal=typeof color==='function'?null:rgb(color)
 for(let i=0;i<pos.count;i++){
  const u=uv?.getX(i)||0,v=uv?.getY(i)||0
  ink.set(pal||rgb(color(u,v,i)),i*3)
  mark.set([k,opt.ph||0,typeof opt.wave==='function'?opt.wave(u,v,i):opt.wave||0,opt.type||0],i*4)
 }
 g.setAttribute('ink',new T.BufferAttribute(ink,3));g.setAttribute('mark',new T.BufferAttribute(mark,4))
 const o=new T.Mesh(g,opt.mat||material(opt.tex));parent.add(o)
 return o
}
export function gridGeo(n,m,f){
 const g=new T.BufferGeometry(),vs=[],uv=[],ix=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/m,b=j*(n+1)+i
  vs.push(...f(u,v,i,j));uv.push(u,v)
  if(i<n&&j<m)ix.push(b,b+n+1,b+1,b+1,b+n+1,b+n+2)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix)
 g.computeVertexNormals();return g
}
export function grid(p,n,m,f,c,k,opt){return geo(p,gridGeo(n,m,f),c,k,opt)}
export function ball(p,x,y,z,a,b,d,c,k=0,opt={}){
 const g=new T.SphereGeometry(1,opt.res||16,opt.rows||12)
 return put(geo(p,g,c,k,opt),[x,y,z]).scale.set(a,b,d).isVector3?p.children.at(-1):null
}
export function block(p,x,y,z,a,b,d,c,k=0,opt={}){return put(geo(p,new T.BoxGeometry(a,b,d),c,k,opt),[x,y,z])}
export function ring(p,x,y,z,r,w,c,k=4,opt={}){
 return put(geo(p,new T.TorusGeometry(r,w,opt.rad||7,opt.seg||48,opt.arc||tau),c,k,opt),[x,y,z])
}
export function pipe(p,points,r,c,k=0,opt={}){
 const path=new T.CatmullRomCurve3(points.map(v3),!!opt.closed,'catmullrom',.47)
 const g=new T.TubeGeometry(path,opt.n||max(6,points.length*2),r,opt.rad||6,!!opt.closed)
 return geo(p,g,c,k,opt)
}
export function wire(p,fn,r,c,k=0,opt={}){
 const n=opt.n||32
 return pipe(p,Array.from({length:n+1},(_,i)=>fn(i/n)),r,c,k,{...opt,n})
}
export function loft(p,rows,c,k=0,opt={}){
 const m=opt.m||max(10,rows.length*3),n=opt.n||32,cache=[]
 for(let i=0;i<=m;i++)cache.push(sample(rows,i/m))
 const fn=(u,v,i,j)=>{
  const [y,w,d,x=0,z=0,pleat=0]=cache[j],a=(opt.start??-PI)+u*(opt.arc??tau)
  const fl=1+sin(a*(opt.flutes||13)+v*1.6)*pleat
  return [x+sin(a)*w*fl,y,z+cos(a)*d*fl]
 }
 return grid(p,n,m,fn,c,k,opt)
}
export function strap(p,points,c,k=6,opt={}){
 const vs=[],m=opt.m||max(14,points.length*5),n=opt.n||10
 for(let i=0;i<=m;i++)vs.push(sample(points,i/m))
 const fn=(u,v,i,j)=>{
  const [x,y,z,w,angle=0,curl=.12]=vs[j],a=angle*deg,f=u*2-1
  return [x+cos(a)*w*f+sin(a)*curl*f*f,y,z+sin(a)*w*f-cos(a)*curl*f*f]
 }
 return grid(p,n,m,fn,c,k,opt)
}
export function compact(p){
 p.updateWorldMatrix(true,true)
 const bins=new Map(),roots=[],del=[],world=new T.Matrix4().copy(p.matrixWorld).invert()
 function scan(o){
  if(o.userData.bone){roots.push(o);return}
  if(o.isMesh){
   const a=bins.get(o.material)??[],mat=new T.Matrix4().multiplyMatrices(world,o.matrixWorld)
   const g=o.geometry;g.applyMatrix4(mat);a.push(g);bins.set(o.material,a)
  }
  for(const ch of o.children)scan(ch)
  del.push(o)
 }
 for(const ch of p.children)scan(ch)
 for(const ob of del)if(!ob.children.length)ob.removeFromParent()
 for(const [mat,list] of bins){
  const g=list.length>1?mergeGeometries(list,false):list[0];g.computeBoundingSphere();g.boundingSphere.radius+=48
  const mesh=new T.Mesh(g,mat);p.add(mesh)
  if(list.length>1)for(const a of list)a.dispose()
 }
 for(const b of roots)compact(b)
 return p
}
export function faceGeo(points,indices){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setIndex(indices.flat());return g.toNonIndexed()
}
export function prism(p,xyz,r,c=0xb6a5ff,k=5,opt={}){
 const q=put(geo(p,new T.OctahedronGeometry(1),c,k,opt),xyz);q.scale.set(...r);return q
}
export function comet(p,x,y,z,r,a=0,op={}){
 const q=rot(group(p,[x,y,z]),0,0,a),cont=[]
 for(let i=0;i<8;i++){const t=i*PI/4,R=r*(i%2?.42:i===0?1.05:i===4?1.28:1);cont.push([sin(t)*R,cos(t)*R,0])}
 const dots=[[0,0,.47*r],...cont],tri=cont.map((_,i)=>[0,i+1,(i+1)%8+1])
 geo(q,faceGeo(dots,tri),(_,v,i)=>[0xe4beff,0x7b9fff,0x9369ea,0xfa78db,0x716aca,0x65d7fa,0xf3cbff,0x9455de][Math.floor(i/3)],27,op)
 for(let i=0;i<8;i++)pipe(q,[cont[i],cont[(i+1)%8]],r*.045,op.trim||brass,4,{...op,n:1,rad:5})
 return q
}
export function sun(p,x,y,z,r,count=14,opt={}){
 const f=group(p,[x,y,z])
 for(let i=0;i<count;i++){
  const a=tau*i/count,m=rot(group(f),0,0,a/deg)
  const L=i%2?.684:.804
  // Leaf-shaped, folded cloisonné petals with their own concave edge.
  const petal=(u,v)=>{
    const z=u*2-1,w=.019+.135*pow(max(0,sin(v*PI)),.71)
    return [r*w*z,r*(.226+L*v),r*(.021+.094*sin(v*PI)+.06*v+.034*(1-abs(z))-.056*z*z)]
  }
  grid(m,8,11,petal,(u,v)=>blend(i%2?0xffac39:0xe7651a,0xffe899,sm(.13,.92,v)*(.48+.33*(1-abs(u*2-1)))),6,opt)
  for(const side of [0,1])wire(m,v=>petal(side,v),r*.018,0x76381a,4,{n:9,rad:4,...opt})
  wire(m,v=>petal(.5,v),r*.013,lightGold,4,{n:8,rad:4,...opt})
 }
 ball(f,0,0,0,r*.45,r*.45,r*.18,0x80370f,4,opt)
 ring(f,0,0,.12*r,r*.355,.041*r,lightGold,4,opt)
 ball(f,0,0,r*.155,r*.305,r*.306,r*.181,0xf47816,4,{res:22,rows:16,...opt})
 for(let i=0;i<12;i++){
  const a=tau*i/12
  ball(f,r*.34*sin(a),r*.34*cos(a),r*.168,r*.033,r*.033,r*.034,lightGold,4,{res:6,rows:4,...opt})
 }
 ball(f,-r*.097,r*.094,r*.319,r*.076,r*.042,r*.014,0xffdeaa,7,opt)
 return f
}
export function bow(p,xyz,s,c,trail=1,opt={}){
 const g=group(p,xyz);g.scale.setScalar(s)
 for(const d of S){
  const l=rot(group(g),0,0,d*12)
  const wing=(u,v)=>{
   const a=u*tau,t=sin(a)
   return [d*(.25+3*v+.29*cos(a)*v-.22*sin(v*7)+.38*t*t*v),t*(.53+1.13*v+.26*sin(v*4.13)),cos(a)*(.33+.61*v)+.29*sin(v*7)+.18*sin(a*4)]
  }
  grid(l,28,16,wing,(u,v)=>tint(c,.95+.17*sin(u*tau*3)+.135*sm(.79,1,v)),6,opt)
  wire(l,u=>wing(u,1),.044,blend(c,lightGold,.45),6,{n:34,...opt})
  grid(l,28,6,(u,v)=>{
    const [x,y,z]=wing(u,1)
    return [x-v*.3*d,y*(1-v),z*(1-v)]
  },tint(c,.52),6,opt)
  if(trail)strap(g,[[d*.42,0,0,.46],[d*1.13,-2,.23,.85],[d*1.84,-4.3*trail,.01,.98,d*17],[d*2.44,-5.8*trail,.5,1.06,d*25]],c,6,opt)
 }
 ball(g,0,0,.23,.81,.9,.65,c,6,opt)
 return g
}
