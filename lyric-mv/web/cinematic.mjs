// Independent of frame order. All distances are in the caller's drawing space.
const clip=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=x=>clip(x)**2*(3-2*clip(x));
const noise=n=>{const r=Math.sin(81.319*n+7.7)*45151.237;return r-Math.floor(r)};
const tau=Math.PI*2;
export function phases(d){
  const anticipation=smooth((d+.78)/.76)*(1-smooth(d/.35));
  const burst=smooth(d/.12)*Math.exp(-Math.max(0,d-.14)*3.2);
  const trail=smooth(d/.38)*(1-smooth((d-.56)/1.8));
  return {anticipation,burst,trail,light:.16*anticipation+.65*burst+.29*trail};
}
// A curved path with an exponential drag term, wind shear, gravity and delayed embers.
export function pathAt(i,age,spread,wind,sky){
  const a=(sky?tau:Math.PI)*(noise(i+5)+.045*Math.sin(i*13)),depth=.44+.6*noise(i+97);
  const v=(108+noise(i+70)**.55*395)*depth*spread;
  const r=v*(1-Math.exp(-1.7*age));
  return [Math.cos(a)*r+wind*age**2*61+11*age*Math.sin(i+age*5),
    -Math.abs(Math.sin(a))*r*(sky?Math.sign(Math.sin(a)):1.19)+(sky?42:139)*age**2,depth];
}
function halo(g,x,y,w,h,hue,a){
  if(a<=0)return;
  g.save();g.translate(x,y);g.scale(w,h);
  const grad=g.createRadialGradient(0,0,0,0,0,1);
  for(const [r,l,k] of [[0,89,1],[.23,70,.61],[.61,55,.16],[1,48,0]])
    grad.addColorStop(r,'hsla('+hue+',94%,'+l+'%,'+clip(a*k)+')');
  g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
}
export function drawSpectacle(g,{t,x,y,width=1920,height=1080,waterY=height,at,params={},layer='air'}){
  const d=t-at;
  if(d<-.8||d>2.4||!Number.isFinite(d))return;
  const {anticipation,burst,trail,light}=phases(d);
  const E=clip(params.energy??1,0,2),S=clip(params.spread??1,.4,2),H=clip(params.hue??40,0,360);
  const wind=clip(params.wind??.2,-1,1),count=clip(params.count??148,12,400);
  if(!E)return;
  const sky=waterY-y>height*.2;
  g.save();g.globalCompositeOperation='lighter';g.lineCap='round';
  if(layer==='light'){
    halo(g,x,y,width*.31*S,height*.42*S,H,E*light*.48);
    halo(g,x,y,150*S,126*S,H+12,E*light*.64);
    // Scattered shafts in haze. The water plane only receives a broken reflection.
    g.save();g.beginPath();g.rect(0,0,width,waterY);g.clip();g.translate(x,y);
    for(let i=0;i<17;i++){
      const a=i*2.4+.14*Math.sin(i*3+d),r=(180+noise(i)*490)*S;
      const L=g.createLinearGradient(0,0,0,-r);
      L.addColorStop(0,'hsla('+H+',100%,75%,'+clip(E*light*.106)+')');L.addColorStop(1,'transparent');
      g.save();g.rotate(a);g.fillStyle=L;g.beginPath();g.moveTo(0,0);g.lineTo(-13,-r);g.lineTo(12+noise(23+i)*45,-r);g.fill();g.restore();
    }
    g.restore();
    for(let i=0;i<110;i++){
      const z=noise(i+847),w=(6+z*z*160)*S,dx=Math.sin(i*7+d*4)*w*.55;
      const yy=waterY+z*z*(height-waterY)+2*Math.sin(i+t*7);
      g.fillStyle='hsla('+(H+noise(i)*29)+',87%,68%,'+clip(E*light*(1-z*.7)*noise(i+123)*.53)+')';
      g.fillRect(x+dx-.5*w,yy,w,.9+z*3);
    }
    for(let i=0;i<4;i++){
      const age=d-i*.138;if(age<=0)continue;
      const r=S*(25+310*age**.74);
      g.strokeStyle='hsla('+H+',85%,74%,'+clip(trail*E*.42/(1+i))+')';
      g.lineWidth=1.7;g.beginPath();g.ellipse(x,waterY,r,r*.118,0,.13,3.03);g.stroke();
    }
  }else{
    halo(g,x,y,275*S,5+burst*6,H+6,E*light*.74);
    halo(g,x,y,19+burst*54,19+burst*54,H+6,E*light);
    for(let i=0;i<count;i++){
      const age=d-.21*noise(i+18),life=.68+noise(i+101)*1.68;
      if(age<=0||age>life)continue;
      const [dx,dy,z]=pathAt(i,age,S,wind,sky);
      if(y+dy>waterY+2)continue;
      const a=E*z*smooth(age/.08)*(1-smooth((age/life-.17)/.83)),h=H+noise(i+51)*52-17;
      // Short tapered brush trails and out-of-focus hot cores.
      const [px,py]=pathAt(i,Math.max(0,age-.056*z),S,wind,sky);
      g.strokeStyle='hsla('+h+',90%,70%,'+clip(a*.74)+')';g.lineWidth=z*(1.25+noise(i+90)*2);
      g.beginPath();g.moveTo(x+px,y+py);g.quadraticCurveTo(x+(dx+px)/2,y+(dy+py)/2-1.2,x+dx,y+dy);g.stroke();
      if(i%5===0)halo(g,x+dx,y+dy,13*z,13*z,h,a*.8);
    }
    for(let i=0;i<32;i++){
      const a=tau*noise(i+273)+d*.68,r=(1-anticipation)*(70+noise(i)*200);
      halo(g,x+Math.cos(a)*r,y-Math.abs(Math.sin(a))*r*.8,4,4,H,.4*E*anticipation*(1-anticipation));
    }
  }
  g.restore();
}

// Motion-weighted tracking, with entrance and exit holds. Call per depth plane for parallax.
export function trackLens({u,from,to,hold=.1,depth=1}){
  const k=smooth((u-clip(hold,0,.45))/(1-2*clip(hold,0,.45)));
  const at=i=>from[i]+k*(to[i]-from[i]);
  return {x:at(0)/depth,y:at(1)/depth,zoom:1+(at(2)-1)/depth,focus:at(3),blur:Math.abs(at(3)-depth)*5};
}

// A local shader selected by a data-only cue. One offscreen context per player,
// with no simulation history: seek, paused render and normal playback agree.
let gpu;
function pointField(){
  const c=document.createElement('canvas');c.width=1280;c.height=720;
  const gl=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true});
  if(!gl)throw Error('星流特效需要 WebGL2');
  const p=gl.createProgram();
  function compile(type,src){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(p,shader);gl.deleteShader(shader);
  }
  compile(gl.VERTEX_SHADER,`#version 300 es
    uniform vec4 cue;
    uniform vec3 motion;
    out vec4 tint;
    float hash(float x){return fract(sin(x*17.17)*2219.1);}
    void main(){
      float i=float(gl_VertexID)+1., z=.32+hash(i)*.91, a=hash(i+7.)*6.283185;
      float t=cue.z-.25*hash(i+91.), dur=1.15+hash(i+31.)*1.5;
      float birth=smoothstep(-.62,0.,t), s=max(0.,t);
      float rad=z*motion.x*(160.*(1.-birth)+390.*(1.-exp(-2.*s)));
      a+=s*motion.y+.28*sin(a*5.+t*2.);
      vec2 q=cue.xy+rad*vec2(cos(a),sin(a))+vec2(55.*s*s*motion.y,49.*s*s);
      gl_Position=vec4(q*vec2(1./960.,-1./540.)+vec2(-1.,1.),0.,1.);
      gl_PointSize=1.6+z*z*5.;
      vec3 color=.55+.45*cos(motion.z+vec3(0.,-2.094,2.094)+hash(i+11.)*.68);
      tint=vec4(color,cue.w*birth*(1.-smoothstep(.25,dur,t))*(.2+.45*z));
    }`);
  compile(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    in vec4 tint;out vec4 color;
    void main(){
      vec2 uv=gl_PointCoord-.5;
      float a=tint.a*exp(-dot(uv,uv)*15.);
      color=vec4(tint.rgb*a,a);
    }`);
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  const u=gl.getUniformLocation(p,'cue'),m=gl.getUniformLocation(p,'motion');
  return (x,y,d,v)=>{
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(u,x,y,d,clip(v.energy??1,0,2));
    gl.uniform3f(m,clip(v.spread??1,.4,2),clip(v.wind??0,-1,1),(v.hue??40)*tau/360);
    gl.drawArrays(gl.POINTS,0,clip(Math.round((v.count??140)*14),1,12000));
    return c;
  };
}
export function compositeEffects(g,shot,t,cloud={}){
  for(const l of shot.fxPlan?.layers??[]){
    const d=t-l.at;
    if(d<-.8||d>3)continue;
    if(l.asset&&!Object.hasOwn(cloud,l.asset))throw Error('缺少特效配方 '+l.asset);
    const params=l.asset?cloud[l.asset]:l.params??{};
    g.save();
    for(const b of shot.fxPlan.boxes??[]){
      g.beginPath();g.rect(0,0,1920,1080);g.rect(...b);g.clip('evenodd');
    }
    if(l.kind==='field'){
      gpu??=pointField();g.globalCompositeOperation='lighter';
      g.drawImage(gpu(l.x,l.y,d,params),0,0,1920,1080);
    }else if(l.kind==='ink'){
      const fade=smooth(d/.52)*(1-smooth((d-1.05)/1.95));
      g.translate(l.x,l.y);g.globalCompositeOperation='multiply';
      for(let i=0;i<26;i++){
        const r=clip(params.spread??1,.4,2)*(26+219*smooth(d/(.6+i*.057)));
        g.fillStyle='hsla('+Number(params.hue??218)+',70%,49%,'+clip(fade*.047*(params.energy??1))+')';
        g.beginPath();
        for(let j=0;j<126;j++){
          const a=tau*j/126,w=r*(1+.15*Math.sin(a*7+i*.17+d)+.07*Math.sin(a*19-i*.22)+.16*noise(i*81+j));
          g.lineTo(w*Math.cos(a),w*.81*Math.sin(a));
        }
        g.fill();
      }
    }else if(l.kind==='bloom'){
      for(const layer of ['light','air'])drawSpectacle(g,{...l,t,params,layer});
    }else throw Error('未知特效层 '+l.kind);
    g.restore();
  }
}
