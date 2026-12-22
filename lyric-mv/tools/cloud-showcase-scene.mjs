// Paper harbour. The imported code is local and versioned with this suite.
import {clamp01,ease,lerp,reach,hinge,rack,match} from '/web/cloud-motion.mjs';
import {drawSpectacle} from '/web/cinematic.mjs';
const {sin,cos,PI}=Math;
const tau=2*PI;
const palettes=[
  {sky:['#111934','#335977','#9aa297','#ecbb7d'],haze:'#76b3ba',far:'#497987',mid:'#285364',
    lake:['#497a84','#102644'],dark:'#0d1d36',ink:'#142f47',cyan:'#58c5c1',wing:'#23687b',rim:'#c5ead8',
    light:'#ffb64b',warm:'#ff7a47',white:'#fff0bc'},
  {sky:['#6260a1','#be798d','#feb174','#ffe18d'],haze:'#ffbd8b',far:'#b56878',mid:'#6f4266',
    lake:['#e09377','#46224e'],dark:'#251933',ink:'#402443',cyan:'#fb9672',wing:'#ab3e4b',rim:'#ffc593',
    light:'#ffe78a',warm:'#ff733d',white:'#fff5cc'}
];
function pen(g){
  function line(color,w,pts){
    g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);
    g.strokeStyle=color;g.lineWidth=w;g.stroke();
  }
  function oval(color,x,y,a,b=a,angle=0){
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,angle,0,tau);g.fill();
  }
  function shape(color,d){g.fillStyle=color;g.fill(new Path2D(d))}
  function fill(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function grad(y,h,colors){
    const c=g.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>c.addColorStop(i/(colors.length-1),v));return c;
  }
  function glow(color,x,y,r,power){
    const c=g.createRadialGradient(x,y,0,x,y,r);
    c.addColorStop(0,color);c.addColorStop(1,color+'00');
    g.save();g.globalCompositeOperation='screen';g.globalAlpha*=power;fill(c,x-r,y-r,r*2,r*2);g.restore();
  }
  return {oval,shape,fill,line,grad,glow};
}

function marsh(g,p,t,second,cam,warm){
  const {oval,shape,fill,line,grad,glow}=pen(g);
  const x=(second?455:1460)-cam.x*.18,y=(warm?511:287)-cam.y*.18,r=warm?213:126;
  fill(grad(0,720,p.sky),0,0,1920,720);
  if(!warm)for(let i=0;i<133;i++){
    g.globalAlpha=.4+.3*sin(i+1.2*t);
    oval(p.white,(i*137.519)%1920,(i*i*99.5)%422,1+(i%4)*.45);
  }
  g.globalAlpha=1;
  glow(p.light,x,y,r*2.4,.41);
  oval(p.white,x,y,r);
  g.save();g.globalAlpha=.32;g.translate(-cam.x*.08,0);
  for(let i=0;i<12;i++){
    const u=2100-((531*i+t*11)%2660),v=100+(i*157)%432;
    g.save();g.translate(u,v);g.scale(.7+(i%5)*.2,.45+(i%3)*.19);
    shape(p.haze,'M-282 7 Q-238 -2 -76 -8 Q-4 -57 70 -20 Q120 -27 168 -3 L279 5Z');
    fill(p.haze,-70,12,226,2);g.restore();
  }
  g.restore();
  for(let j=0;j<3;j++){
    const h=warm?110:64,base=580+j*60;
    g.save();g.translate(-cam.x*(.21+j*.13),-cam.y*.25);
    if(!j&&cam.far>.4)g.filter='blur('+cam.far*g.canvas.width/1920+'px)';
    let d='M-400 735';
    for(let i=-8;i<40;i++){
      const u=i*88,v=base-h*(.58+.36*sin(i*.8+j*4)+.23*cos(i*2.6-j));
      d+='L'+u+' '+v+'l37 -12';
    }
    shape([p.far,p.mid,p.ink][j],d+'L3170 735Z');
    if(j>0)for(let k=-2;k<31;k++){
      const u=k*98,v=base-41-34*sin(k*7+j);
      if(warm){
        for(let m=0;m<4;m++){
          const top=v-44+23*sin(k+m);
          shape(j===1?p.mid:p.ink,'M'+(u+21*m)+' '+top+'l-22 77h43Z');
          fill(j===1?p.mid:p.ink,u+21*m-3,top+55,6,46);
        }
      }else{
        fill(j===1?p.mid:p.ink,u,v,74,90);
        shape(j===1?p.mid:p.ink,'M'+u+' '+v+'l37 -24l37 24Z');
        if(k%3===1)line(p.mid,5,[[u+24,v],[u+24,v-82],[u+30,v-82]]);
        for(let n=0;n<4;n++)if(sin(k*3+n)>.1)fill(p.light,u+8+n*15,v+12,6,9);
      }
    }
    g.restore();
  }
  fill(grad(704,376,p.lake),0,704,1920,376);
  for(let i=0;i<320;i++){
    const v=708+Math.pow((i*71%317)/317,1.95)*380;
    const u=((i*171.3+18*sin(i+t*1.2)+100)%2050)-80-cam.x*.25;
    g.globalAlpha=.13+.12*sin(i*.82+t);
    fill(i%4?p.rim:p.dark,u,v,26+(i*7%152),1.5+(v-700)*.007);
  }
  for(let i=0;i<100;i++){
    const q=i/99,u=x+sin(i*19+t*2)*(130-q*56)+38*sin(i*3.4);
    g.globalAlpha=.36+.3*sin(i*27+t);oval(p.white,u,708+q*q*360,6+48*(1-q),1.6+q*2);
  }
  g.globalAlpha=1;
}

function ripples(g,p,t,x,y,{speed,strength}){
  for(let i=0;i<4;i++){
    const dt=t-i*.19;
    if(dt<0||dt>2.6)continue;
    const r=12+dt*speed;
    g.save();g.translate(x,y);g.scale(1,.22);
    g.globalAlpha=clamp01((1-dt/2.6)*strength);
    g.strokeStyle=i%2?p.cyan:p.light;g.lineWidth=14-i;
    g.beginPath();g.arc(0,0,r,-.13,PI*1.16);g.stroke();g.restore();
  }
  for(let i=0;i<16&&t>=0&&t<1;i++){
    const q=t*(1.3+.35*cos(i*4));
    if(q>1)continue;
    pen(g).oval(i%3?p.white:p.light,x+sin(i*41)*207*q,y-(120+74*sin(i*28))*q*(1-q)*3.5,4*(1-q)+1,9*(1-q)+1);
  }
}

function pose(t,cloud,warm,broken){
  const motion=cloud.dip;
  const actual=reach(t,3,motion);
  const update=broken&&t>=2&&t<3?Math.floor(t*4+1e-5)/4:t;
  const action=reach(update,3,motion);
  const cx=556+actual.weight,cy=505+actual.weight*.53;
  const anchor=[cx+109,cy-24];
  const angle=.04+action.angle;
  const tip=[motion.contactX,motion.contactY];
  const neckTarget=[lerp(870,tip[0]-238*cos(angle),action.reach),lerp(210-42*action.lift,tip[1]-238*sin(angle),action.reach)];
  const {joint,tip:head,miss}=hinge(anchor,neckTarget,256,243,-1);
  if(miss>.01)throw Error('接触点超出颈部范围，请收近目标或调整姿态');
  const bill=[head[0]+238*cos(angle),head[1]+238*sin(angle)];
  return {anchor,joint,head,bill,angle,actual,cx,cy,tip};
}

function heron(g,p,s,t,warm){
  const {oval,shape,fill,line,grad,glow}=pen(g);
  const {cx,cy,anchor,joint,head,angle,actual}=s;
  function pin(x,y,r){
    oval(p.dark,x,y,r);oval(p.light,x,y,r*.81);oval(p.ink,x,y,r*.56);oval(p.rim,x,y,r*.25);
  }
  for(const f of [1,0]){
    const x=505+f*107,foot=[x+f*50-38,819];
    const hip=[cx-48+f*76,cy+56],knee=hinge(hip,foot,155,154,1).joint;
    line(p.dark,21,[hip,knee,foot]);line(p.light,8,[hip,knee,[foot[0],802]]);
    pin(...knee,17);oval(p.cyan,foot[0],821,38,3);
  }
  line(p.dark,65,[anchor,joint,head]);line(p.rim,55,[anchor,joint,head]);
  line(p.wing,39,[anchor,joint,head]);line(p.ink,18,[anchor,joint,head]);
  line(p.light,5,[anchor,joint,head]);pin(...joint,42);
  g.save();g.translate(cx,cy);g.rotate(.08+actual.reach*.21);
  shape(p.dark,'M-368 110L-155 -40Q8 -167 146 -64Q200 35 63 99Q-29 145 -169 61Z');
  shape(p.rim,'M-327 91L-135 -23Q-18 -152 137 -58Q166 34 57 86Q-29 132 -158 50Z');
  shape(p.wing,'M-190 45Q-95 -20 143 -50Q116 36 53 54Q-19 84 -190 45');
  g.rotate(-.15*actual.reach);
  for(let i=0;i<6;i++){
    g.save();g.translate(49,18-i*8);g.rotate(.07*i+.025*sin(t*2+i));
    g.scale(1-i*.062,1);shape(p.dark,'M0 0Q-131 -122 -377 84Q-138 95 0 0');
    shape(i%2?p.wing:p.cyan,'M-10 -1Q-156 -99 -353 76Q-147 86 -10 -1');
    shape(i%2?p.cyan:p.rim,'M-86 6Q-168 21 -338 70Q-161 13 -86 6');g.restore();
  }
  pin(47,-15,46);g.restore();
  g.save();g.translate(...head);g.rotate(angle);
  for(let i=0;i<3;i++){
    g.save();g.rotate(.1*i+.043*sin(t*4+i)-.18*actual.reach);
    shape(i===2?p.light:p.cyan,'M-5 -43Q-75 -73 -215 -11Q-95 -37 -21 -14');
    g.restore();
  }
  shape(p.dark,'M9 -28L242 0L6 32Z');shape(p.light,'M11 -22L235 0L16 0Z');
  shape(p.warm,'M15 6L225 2L15 22Z');
  shape(p.dark,'M-71 22Q-69 -74 6 -63Q53 -61 81 -17L61 29Q17 71 -71 22');
  shape(grad(-62,112,[p.white,p.rim]),'M-64 16Q-57 -68 5 -55Q50 -51 71 -15L53 24Q12 59 -64 16');
  shape(p.ink,'M-58 -2L4 -25L67 -13L51 8L7 22Z');
  oval(p.light,17,-9,22);oval(p.dark,17,-9,16);oval(p.cyan,17+actual.gaze,-9+actual.gaze,9);
  oval(p.white,21+actual.gaze,-12+actual.gaze,4);
  g.restore();
}

function reeds(g,p,t,cam,warm){
  const {shape,oval}=pen(g);
  for(let i=0;i<66;i++){
    const x=i%2?1788+sin(i*24)*226:34+sin(i*62)*178;
    const h=105+(i*117%403),lean=sin(i*2.61)*.32+.08*sin(i+t*1.3);
    g.save();g.translate(x-cam.x*.94,1100);g.rotate(lean);
    const soft=i%3===1;
    if(soft&&cam.near>.4)g.filter='blur('+cam.near*g.canvas.width/1920+'px)';
    shape(soft?p.ink:p.dark,'M-18 0Q-30 '+(-h*.62)+' 13 '+(-h)+'Q-2 '+(-h*.56)+' 11 0Z');
    if(i%5===1){
      oval(p.dark,13,-h-20,9,43,.04);
      oval(p.warm,16,-h-28,3,29,.04);
    }
    g.restore();
  }
}

function beacon(g,p,x,y,t,warm){
  const {oval,shape,fill,line,grad,glow}=pen(g);
  g.save();g.translate(x,y);
  const u=t-8.5;
  if(u>0){
    g.save();g.rotate(.17*sin(u*1.9));
    g.globalAlpha=.34*ease(u/.55);
    const light=g.createLinearGradient(-1690,0,0,0);light.addColorStop(0,p.light+'00');light.addColorStop(1,p.light);
    shape(light,'M0 0L-1690 -242L-1690 253Z');g.restore();
  }
  shape(p.dark,'M-58 90L-96 528H99L55 90Z');
  shape(p.rim,'M-53 90L-84 488H8L6 90Z');
  shape(p.wing,'M-54 149L8 191L8 244L-59 208ZM-65 302L8 347L8 402L-68 362Z');
  for(let i=0;i<3;i++)fill(p.light,23,146+i*101,13,27);
  for(let i=-1;i<2;i+=2)fill(p.dark,i*72-6,-71,12,133);
  fill(p.dark,-106,63,212,35);fill(p.cyan,-103,63,206,6);
  shape(p.dark,'M-106 -59L-31 -118L0 -146L30 -118L106 -59Z');
  line(p.dark,6,[[0,-118],[0,-201]]);oval(p.light,0,-201,7);
  if(warm)shape(p.warm,'M-2 -194L-115 -176L-67 -159L-4 -166Z');
  g.restore();
  shape(p.dark,'M'+(x-490)+' 883l271 -105l155 -13l91 -38l103 40l96 114l-171 15Z');
  for(let i=0;i<38;i++)oval(i%3?p.dark:p.light,x+86*sin(i*5+t*2),896+i*4.4,78-i*1.9,2);
  for(let i=0;i<8;i++){
    const bx=190+90*i+t*32,by=281+sin(i*3)*90+(t-6)*23;
    const wing=sin(i+t*4)*19;
    line(p.ink,4,[[bx-25,by-wing],[bx,by],[bx+25,by-wing]]);
  }
}

export function draw(g,{project,t}){
  const warm=project.harbour==='B',second=t>=6,p=palettes[+warm];
  const c=project.localProof??project.cloud,film=c.join.dependencies['ripple-film'];
  const cam=rack(t,second?6:0,c.camera);
  const s=pose(t,c,warm,project.defect);
  const x=warm?1280:1420,y=warm?321:263;
  const origin=pose(4.8,c,warm,false).bill,depart=rack(4.8,0,c.camera);
  const {oval,glow}=pen(g);
  g.lineCap='round';g.lineJoin='round';
  const event=second?{at:8.5,x,y,waterY:870}:{at:3,x:s.tip[0]-cam.x,y:s.tip[1]-cam.y,waterY:s.tip[1]-cam.y};
  const fx=layer=>{
    if(project.noFX)return;
    const {energy,spread,count,hue}=c.bloom;
    const params=second?{...c.bloom,energy:Math.min(2,energy*1.55),spread:Math.min(2,spread*1.9),
      count:Math.min(400,Math.round(count*2.25)),hue:hue+14*sin(2*(t-8.5))}:c.bloom;
    g.save();drawSpectacle(g,{...event,t,width:1920,height:1080,params,layer});g.restore();
  };
  marsh(g,p,t,second,cam,warm);
  fx('light');
  if(!second){
    g.save();g.translate(-cam.x,-cam.y);
    // Reflect the same rig, attenuated towards the viewer.
    g.save();g.beginPath();g.rect(0,820,2060,460);g.clip();g.globalAlpha=.29;
    g.translate(0,820);g.scale(1,-.61);g.translate(0,-820);heron(g,p,s,t,warm);g.restore();
    heron(g,p,s,t,warm);
    ripples(g,p,t-3,...s.tip,film);
    g.restore();
  }else beacon(g,p,x,y,t,warm);
  if(t>=3){
    const route={from:{at:4.8,xy:[origin[0]-depart.x,origin[1]-depart.y]},via:{at:6,xy:[c.join.x,c.join.y]},to:{at:8.5,xy:[x,y]},velocity:[c.join.vx,c.join.vy]};
    const [u,v]=t<4.8?[s.bill[0]-cam.x,s.bill[1]-cam.y]:match(t,route);
    const r=20+18*ease((t-4.8)/1.6)+9*ease((t-8.5)/.41);
    if(t>4.8)for(let i=1;i<=16;i++){
      if(t-i*.018<4.8)break;
      const [a,b]=match(t-i*.018,route);
      oval(p.light,a,b,13*(1-i/17));
    }
    glow(p.light,u,v,r*4.4,.64);oval(p.light,u,v,r);oval(p.white,u-r*.08,v-r*.13,r*.79);
    if(t>=8.5)glow(p.light,u,v,226,.57+.2*cos(t*4));
  }
  fx('air');
  reeds(g,p,t,cam,warm);
}
