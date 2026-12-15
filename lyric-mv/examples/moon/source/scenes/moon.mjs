import {makeLens} from '/web/lens.mjs';
import {kit,studio,seed,ease,tau,mix,cut} from './brass.mjs';
import {instrument} from './dial.mjs';
import {moth} from './moth.mjs';

function pool(g,x,y,r,alpha=1,col='255,157,56',mode='screen'){
  if(alpha<=0||r<=0)return;
  g.save();
  g.globalCompositeOperation=mode;
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  for(const [point,value] of [[0,1],[.12,.86],[.36,.47],[.67,.147],[1,0]])grad.addColorStop(point,'rgba('+col+','+Math.min(1,alpha*value)+')');
  g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
}
function atmosphere(g,t,alpha,density=72){
  g.save();g.globalCompositeOperation='screen';
  for(let i=0;i<density;i++){
    const k=seed(i*41+57),w=.41+seed(i+270),r=.5+2.52*k*k;
    const x=seed(i+429)*2100-100+25*Math.sin(w*t+k*40);
    const y=(seed(i+12)*1580-t*(12+15*k)+1630)%1600-200;
    const l=.25+.75*Math.sin(t*.91+230*k)**2;
    if(i%13===0)pool(g,x,y,r*9,.153*l*alpha);
    else{
      g.globalAlpha=alpha*l*(.16+.48*k);
      g.fillStyle=i%3===0?'#ffbb6a':'#fff2c8';g.beginPath();g.arc(x,y,r,0,tau);g.fill();
    }
  }
  g.restore();
}
function faceLight(g,t,f){
  const follow=t>=10;
  const x=follow?760-290*ease(10,11.8,t):730;
  const w=follow?760-415*ease(10,11.67,t):816+45*Math.cos(t);
  pool(g,x,w,570,f*(.26+.039*Math.sin(t*6)),'246,121,44');
  pool(g,x+200,w,246,f*.126,'255,202,116');
  if(!follow&&t>4.35&&!(t>=5.25&&t<5.42)){
    pool(g,912,454,18,f*.47,'255,210,130','lighter');
  }
  if(follow&&t>=10.64)pool(g,900,408,19,f*.58,'255,224,155','lighter');
  // A reflected glint travels over the earring with the passage of the moth.
  const q=follow?ease(10.09,11.36,t):ease(4.16,5.38,t);
  const angle=1.38-q*1.62;
  const sx=1467+37*Math.cos(angle),sy=593+37*Math.sin(angle);
  const reflection=Math.sin(Math.PI*q)**2*(follow?.73:.35);
  pool(g,sx,sy,43,reflection*.62,'255,164,62');
  pool(g,sx,sy,9,reflection,'254,207,125','lighter');
}
function moon(g,t){
  const light=ease(13.55,14.72,t);
  const r=86+9*ease(13.52,15.26,t);
  const cx=956,cy=272;
  pool(g,cx,cy,524,.3+.43*light,'78,134,208');
  pool(g,cx,cy,r*3.6,.29*light,'255,191,111');
  g.save();g.translate(cx,cy);
  g.rotate(.49-.02*(t-12));g.globalAlpha=1;
  g.strokeStyle='rgba(157,186,211,.16)';g.lineWidth=1.75;
  g.beginPath();g.arc(0,0,r,0,tau);g.stroke();
  const body=g.createRadialGradient(-r*.35,-r*.33,0,6,6,r*1.06);
  body.addColorStop(0,'#fffbea');body.addColorStop(.61,'#ffe9be');body.addColorStop(1,'#ffcd87');
  const terminator=r*mix(.73,-1,light);
  g.fillStyle=body;g.beginPath();g.arc(0,0,r,-Math.PI/2,Math.PI/2);
  g.ellipse(0,0,Math.abs(terminator),r,0,Math.PI/2,-Math.PI/2,terminator>0);
  g.closePath();g.fill();
  if(light>.04){
    g.save();g.globalAlpha=.036*light;
    g.clip();
    g.fillStyle='#8e646a';
    for(let i=0;i<38;i++){
      const a=seed(i+550)*tau,d=seed(i+205)*r;
      g.beginPath();g.arc(Math.cos(a)*d,Math.sin(a)*d,1+seed(i+674)**3*13,0,tau);g.fill();
    }
    g.restore();
  }
  const halo=ease(13.52,14.18,t)*(1-ease(14.26,15.5,t));
  for(let i=0;i<2;i++){
    const k=ease(13.8+i*.21,15.77,t);
    g.strokeStyle='rgba(249,207,132,'+(.21*halo*(1-k))+')';g.lineWidth=1.46;
    g.beginPath();g.arc(0,0,106+k*183,0,tau);g.stroke();
  }
  g.restore();
  for(let i=0;i<210;i++){
    const y=seed(i*11)*536,x=seed(i+142)*1930;
    if(Math.hypot(cx-x,cy-y)<1.12*r)continue;
    const glow=.28+.68*Math.sin(seed(i)*70+t*.76)**2;
    const br=(.31+.57*light)*glow;
    const rad=seed(i+258)**4*1.22+.68;
    g.fillStyle='rgba(218,234,246,'+br+')';g.beginPath();g.arc(x,y,rad,0,tau);g.fill();
    if(i%23===0)pool(g,x,y,9*rad,br*.21,'130,186,255');
  }
  g.save();g.globalCompositeOperation='screen';
  for(let i=0;i<242;i++){
    const y=705+seed(i+5)*372,f=(y-705)/372;
    const basin=y<812?1029+(y-705)*.53:1008+Math.sin((y-777)*.02)*34;
    if(y>799&&y<851)continue;
    const x=basin+(seed(i+530)-.5)*(26+Math.max(0,f-.3)*272)+4*Math.sin(t*2+i);
    g.globalAlpha=(.07+light*.56)*(.27+.73*Math.sin(i*.32+t*2.6)**2);
    g.fillStyle=i%4?'#ffcb7f':'#ffedde';g.fillRect(x,y,2+8*f*seed(i+11),.5+f*1.1);
  }
  g.restore();
  pool(g,986,905,219,light*.16);
  // Ripples catch the light after it reaches each bank.
  for (const [j,[x,y]] of [[1095,691],[954,716],[788,761],[1266,823],[665,819],[1447,882],[342,787],[1630,967]].entries()){
    const response=ease(14.05+j*.118,14.86+j*.118,t);
    pool(g,x,y,102+seed(130+j)*49,.116*response,'253,160,70');
  }
  return light;
}
function trail(g,t,pos,age,bright,n=48){
  g.save();g.globalCompositeOperation='screen';
  for(let j=1;j<=n;j++){
    const u=j/n,[x,y]=pos(t-u*age);
    const xx=x+(seed(j+480)-.5)*64*u,yy=y+u*(12+seed(j+57)*51);
    g.fillStyle='#ffb860';g.globalAlpha=bright*(1-u)*(.34+.53*seed(j));
    g.beginPath();g.arc(xx,yy,1+2.7*seed(j+691)*(1-u),0,tau);g.fill();
  }
  g.restore();
}
export function setup({three,width,height}){
  const {T,renderer}=three;
  const k=kit(T),{v,put}=k;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,16/9,.065,45);
  scene.environment=studio(T,renderer);
  scene.environmentIntensity=.79;
  const {dial,advance}=instrument(k,scene);
  const insect=moth(k,scene),body=insect.main;
  const key=put(scene,new T.DirectionalLight(0xffcf94,3.1),-3,-2.4,4.2);
  key.castShadow=true;
  key.shadow.mapSize.set(1536,1536);
  Object.assign(key.shadow.camera,{left:-2.8,right:2.8,top:2.8,bottom:-2.8,near:.2,far:12});
  key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.00019;key.shadow.normalBias=.006;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  const sky=put(scene,new T.DirectionalLight(0x7dbfff,2.12),2.6,4,2.35);
  const amber=put(scene,new T.PointLight(0xff8620,1,4,2),-.15,.068,.95);
  const hemi=put(scene,new T.HemisphereLight(0xafccfa,0xd77932,.33));
  const lens=makeLens(three,width,height);
  function station(g,t,s){
    const flying=t>=6;
    dial.visible=true;scene.background=new T.Color(0x041021);
    const lock=ease(1.31,2.42,t),take=ease(8.06,10.21,t),flex=ease(6.5,8.32,t);
    const progress=flying?flex:lock;
    const heat=flying?.41+.56*flex:.08+.68*lock;
    const throb=(1+Math.sin(t*2.3))*.035;
    const ticking=Math.exp(-8*((t*3) % 1));
    key.intensity=1.68+progress*.32;key.position.set(-3.4+.82*progress,-2.5,3.4);
    sky.intensity=1.48;hemi.intensity=.22;
    scene.environmentIntensity=.56;
    body.visible=true;body.scale.setScalar(.91);
    const phase=(t-8)*tau*2.08;
    const flutter=ease(7.92,8.58,t);
    const lift=.33+take*1.37;
    const swing=.039*flutter*Math.sin(phase-.73)-.042*ease(7.84,8.16,t)*(1-take);
    body.position.set(-.49*take+.21*Math.sin(take*Math.PI),.53*take+.24*take*take,lift+swing);
    body.rotation.order='ZYX';
    body.rotation.set(-.18*take+.043*flutter*Math.sin(phase-.63),-.21*take+.077*flutter*Math.cos(t*4.8),-.17+.58*take);
    insect.move(t,heat+throb,flutter,.13+.22*lock+.64*flex+.038*Math.sin(t*4),phase);
    advance(t,heat);
    amber.position.copy(body.position).add(v(-.23,.043,.53));
    amber.intensity=.046+.168*heat+.019*ticking;
    const a=flying?ease(5.38,8.52,t):ease(-.29,3.86,t),pivot=v(0,0,.187);
    if(!flying){
      const x=mix(-2.32,-.52,a);
      camera.position.set(x,mix(-1.36,-.63,a),mix(1.62,3.5,a));
      pivot.set(mix(-.84,.06,a),mix(-.63,.185,a),.32);
      camera.fov=mix(34,39,a);
    }else{
      const follow=ease(8.12,10.25,t);
      // Dampen the track. Following the instantaneous wing beat shakes the entire dial.
      camera.position.set(mix(.89,-.19,a)-.26*follow,mix(-1.2,.06,a)+.19*follow,mix(4.51,4.31,a)+1.11*follow);
      pivot.set(-.23*follow,.984*follow,.3+.66*follow);
      camera.fov=41+3*follow;
    }
    camera.lookAt(pivot);
    camera.rotateZ((flying?.28:-.18)*(1-a)+.036*Math.sin(t*.83));
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    const target=body.position.clone().add(v(0,.04,.16-swing));
    const dist=-target.clone().applyMatrix4(camera.matrixWorldInverse).z;
    const focal=flying?dist:mix(-v(-.81,-.66,.01).applyMatrix4(camera.matrixWorldInverse).z,dist,ease(.46,2.55,t));
    const image=lens.render(scene,camera,{focus:focal,aperture:flying?23:26,maxRadius:10,exposure:.76,
      beam:{origin:[1.08+take*.22,.68,1.12],direction:[.58,.94,1],radius:.68,color:0x7596c0,strength:.056+heat*.028}
    });
    g.drawImage(image,0,0,1920,1080);
    const edge=g.createRadialGradient(925,486,238,965,528,1116);
    edge.addColorStop(0,'#04182c00');edge.addColorStop(.7,'#00102b45');edge.addColorStop(1,'#010b1b99');
    g.fillStyle=edge;g.fillRect(0,0,1920,1080);
    target.project(camera);
    const xx=(1+target.x)*960,yy=(1-target.y)*540;
    pool(g,xx,yy,96+105*heat,.065+.12*heat);
    pool(g,xx,yy,23,.13*heat,'255,211,114','lighter');
    pool(g,120,990,830,.114+.079*progress,'230,124,51');
    pool(g,1720,36,710,.156,'52,140,229');
    atmosphere(g,t,.94);
  }
  function flight(g,t,x,y,size,rot,blur,opacity,front=false){
    if(size<.01||opacity<=0)return;
    dial.visible=false;scene.background=null;
    amber.intensity=0;key.intensity=2.63;key.position.set(-3,3.2,4.8);sky.intensity=1.89;hemi.intensity=.48;
    scene.environmentIntensity=.82;
    const f=54;
    camera.position.set(0,0,5);
    camera.fov=f;camera.lookAt(0,0,0);camera.updateProjectionMatrix();
    const fac=10*Math.tan(f*Math.PI/360)/1080;
    body.position.set((x-960)*fac,(540-y)*fac,0);
    body.rotation.order='ZYX';body.rotation.set(front?.32:-.29,.28*Math.sin(t*4.64),rot);
    body.scale.setScalar(size/2.28*fac);
    insect.move(t,1,1,.97,(t-8)*tau*2.08);
    renderer.setClearColor(0,0);renderer.toneMappingExposure=1.04;
    const im=three.world(scene,camera);
    g.save();g.globalAlpha=opacity;
    if(blur>.1)g.filter='blur('+(blur*width/1920)+'px)';
    g.drawImage(im,0,0,1920,1080);g.restore();
    pool(g,x,y,Math.max(79,size*.55),.27*opacity,'255,153,51');
    pool(g,x,y,Math.max(24,size*.111),.41*opacity,'255,203,92','lighter');
  }
  return (g,s)=>{
    const {shot,t}=s;
    if(shot.id==='Spring'||shot.id==='Flight')station(g,t,s);
    if(shot.cast){
      s.compose(g,s);
      const follow=shot.id==='Follow';
      const wake=follow?1-ease(11.28,12,t):.4+.59*ease(4.03,5.56,t);
      faceLight(g,t,wake);
      if(follow){
        const p=time=>{
          const q=(time-10)*.5;
          return [520-259*q+75*Math.sin(6*q),887-1132*(.36*q+.64*q*q)-96*Math.sin(4*q)];
        };
        const [x,y]=p(t);
        trail(g,t,p,.52,.62*ease(10,10.25,t),36);
        flight(g,t,x,y,593-386*ease(10,11.84,t),.37+.14*Math.cos(t*6),9-7.8*ease(10,11.34,t),1,true);
      }else{
        const a=(t-4)*.5;
        pool(g,304+58*Math.sin(a*4),1098-84*a,493,.41*wake,'255,137,35');
        for(let i=0;i<16;i++){
          const x=460+Math.sin(i+.31*t)*264,y=1050-((seed(i)*346+a*256)%411);
          pool(g,x,y,seed(i+4)*25+6,seed(i)*wake*.37);
        }
      }
      atmosphere(g,t,.68,68);
    }
    if(shot.id==='Return'){
      s.compose(g,s);
      const pct=moon(g,t);
      const p=time=>{
        const a=cut(12,14,time),q=1-(1-a)**1.65;
        return [504+452*q+130*Math.sin(q*tau)*(1-q),543-q*271-82*Math.sin(q*Math.PI)*Math.sin(q*7.2)];
      };
      const [x,y]=p(t);
      trail(g,t,p,.54,.79*(1-ease(13.95,14.46,t))*ease(12,12.26,t),56);
      const scale=1-cut(12,14.13,t);
      pool(g,x,y,110*scale+57,.25*scale,'255,222,142');
      flight(g,t,x,y,184*scale**1.23+32,-.59+.46*Math.sin(t*3.7),0,1-ease(13.83,14.22,t));
      pool(g,956,272,242,Math.sin(pct*Math.PI)*.36,'255,215,139');
      atmosphere(g,t,.32,42);
      g.save();g.globalAlpha=ease(15.51,15.98,t);g.fillStyle='#06111f';g.fillRect(0,0,1920,1080);g.restore();
    }
  };
}
