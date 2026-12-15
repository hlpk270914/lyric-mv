// Tide Post — original, time-addressable illustrations. All dimensions are in 1920×1080 design pixels.
// The registration marks on the envelope and the glider are impressions of the same die.
const { PI, sin, cos, exp, floor, abs, pow, sqrt } = Math;
const tau = PI * 2, clamp = x => Math.min(1, Math.max(0, x));
const ease = x => (x = clamp(x), x*x*(3-2*x));
const num = i => { const f = sin(41.8357*i + 4.915) * 31853.313; return f-floor(f); };
const paths = new Map();
function path(g, d, col, ink, weight=1) {
  let p = paths.get(d);
  if (!p) { p = new Path2D(d); paths.set(d,p); }
  if (col) { g.fillStyle=col; g.fill(p); }
  if (ink) { g.strokeStyle=ink; g.lineWidth=weight; g.stroke(p); }
}
function poly(g, c, ...v) {
  g.fillStyle = c; g.beginPath(); g.moveTo(v[0],v[1]);
  for(let i=2;i<v.length;i+=2) g.lineTo(v[i],v[i+1]); g.closePath(); g.fill();
}
function pen(g,c,w,...v) {
  g.strokeStyle=c; g.lineWidth=w; g.beginPath(); g.moveTo(v[0],v[1]);
  for(let i=2;i<v.length;i+=2) g.lineTo(v[i],v[i+1]); g.stroke();
}
function rect(g,c,x,y,w,h) {g.fillStyle=c;g.fillRect(x,y,w,h);}
function oval(g,c,x,y,r,s=r) {g.fillStyle=c; g.beginPath(); g.ellipse(x,y,r,s,0,0,tau);g.fill();}
function ramp(g,y,to,...colors){
  const gr=g.createLinearGradient(0,y,0,to);
  colors.forEach((c,i)=>gr.addColorStop(i/(colors.length-1),c));return gr;
}
function glow(g,x,y,r,start,mid,end) {
  const gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,start); gr.addColorStop(.34,mid);gr.addColorStop(1,end);
  rect(g,gr,x-r,y-r,r*2,r*2);
}
let flecks;
function paper(g) {
  if(!flecks && typeof OffscreenCanvas !== 'undefined') {
    flecks=new OffscreenCanvas(487,487);
    const b=flecks.getContext('2d'), image=b.createImageData(487,487);
    for (let i=0;i<image.data.length;i+=4) {
      const f=num(i+239);
      image.data[i]=image.data[i+1]=image.data[i+2]=f<.5?15:253;
      image.data[i+3]=abs(f-.5)*24;
    }
    b.putImageData(image,0,0);
  }
  if(flecks)rect(g,g.createPattern(flecks,'repeat'),0,0,1920,1080);
}
function cloud(g,x,y,s,base,underside) {
  g.save(); g.translate(x,y); g.scale(s,s);
  path(g,'M-360 15 Q-291 8 -257 0 Q-250 -10 -200 -13 Q-168 -24 -131 -23 Q-83 -57 -45 -44 Q-16 -84 43 -67 Q65 -91 108 -88 Q193 -91 254 -123 Q296 -139 358 -106 Q425 -99 453 -65 L557 -57 L391 -38 L495 -37 Q305 -5 241 -7 L120 11 L202 8 Q130 23 22 21 L-72 37 L-54 24 L-197 31 L-170 20 Z',base);
  path(g,'M-177 2 Q-147 -6 -108 -9 Q-85 -24 -48 -23 Q-20 -52 20 -50 Q55 -62 97 -47 Q126 -72 172 -61 L254 -64 L97 -36 L146 -36 L35 -18 L-38 -15Z', '#fba39529');
  path(g,'M-395 17 L-291 8 L-336 17 Q-104 2 37 -13 L-24 1 L230 -15 L187 -5 L335 -18 Q119 24 56 20 L-90 36 L-38 24 L-264 37 L-162 20 Z M-296 47 L-196 36 L-220 43 Z M40 36 L142 24 L103 33 Z',underside);
  g.restore();
}
function sky(g,t,seed,sun,h,pan,travel,dusk=0) {
  rect(g,ramp(g,-45,h+35,travel?'#102247':'#122043','#38416d','#816187','#e58284','#ffbb82','#ffe3a6'),-120,-90,2160,h+185);
  glow(g,sun,h-111,652,'#fffbd1fa','#ffae5ca0','#fc6a3d00');
  for(let i=0;i<79;i++){
    const x=2040*num(i*3+seed)-80-pan*.05, y=num(i+450)*255-12;
    const w=(i%17===0?2.1:.95)*(.9+.24*cos(t*1.1+i));
    oval(g,'#ffecbeb5',x,y,w);
    if(i%17===0){oval(g,'#ffedc37f',x,y,.72,w*4);oval(g,'#ffedc372',x,y,6,.72);}
  }
  // The clouds move as coherent, sheared masses, well behind the islands.
  const drift=11*sin(t*.049)-pan*.16;
  g.save(); g.translate(drift+20,-2);
  cloud(g,1447,217,1.42,'#574c78','#ae6885');
  cloud(g,318,233,.62,'#b3718e','#f69784');
  cloud(g,-8,161,.90,'#675480','#ce7e91');
  cloud(g,1024,308,.43,'#d17786','#ffa77e');
  cloud(g,1890,336,.87,'#cc7080','#ffb78c');
  for(let j=0;j<25;j++){
    const y=h-95-147*num(j+366);
    const x=2010*num(j+893)-74;
    const w=38+num(j+4)*200;
    poly(g,j%2?'#ffca9999':'#ed938485',x-w*.7,y+10,x+w*.55,y-5,x+w,y-7,x,y+6);
  }
  g.restore();
  if(dusk>0){
    // Turn towards the darker eastern headland. The remaining cloud edges catch the westerly light.
    g.save();g.globalAlpha*=dusk;
    rect(g,ramp(g,0,h,'#283454cc','#5a5579b0','#745d819f','#aa636c74','#dd64529a'),-120,-90,2160,h+150);
    cloud(g,914+drift,119+82*dusk,1.05,'#574966ba','#f68b70a0');
    cloud(g,651+drift,252+141*dusk,.51,'#664866a1','#ef876d97');
    cloud(g,173+drift,336+167*dusk,.62,'#a05b75c2','#ffa461bd');
    g.restore();
  }
  const sy = h-100+(travel?16:0)+dusk*59,r=travel?79:99-38*dusk;
  glow(g,sun,sy,244,'#fff2a8de','#ffebb17e','#ffa53600');
  oval(g,'#fff6cb',sun,sy,r);
  // Broken slivers of light cutting cloud.
  for(const [y,x,w] of [[-32,64,305],[14,-115,233],[33,-46,153],[53,140,326]]){
    poly(g,'#ffa16a99',sun+x-w*.6,sy+y,sun+x+w*.5,sy+y-4,sun+x+w*.34,sy+y+1,sun+x-w*.18,sy+y+3);
  }
  for(let j=0;j<2;j++) {
    g.beginPath();g.moveTo(-130,h+20);
    for(let i=-4;i<=63;i++){
      let x=i*35-pan*(.09+j*.09);
      let l=abs(x-sun);
      let m=clamp(l/475)*(.35+num(j+2*i)*.21+.28*cos(i*.42+j)+.29*cos(i*.196-j));
      g.lineTo(x,h+5-7*j-(j?72:115)*m);
    }
    g.lineTo(2200,h+30);g.closePath();
    g.fillStyle=j?'#875a76':'#af7183';g.fill();
  }
}
function sea(g,t,seed,sun,h,pan,a,travel) {
  rect(g,ramp(g,h,h+465,'#d58075','#895673','#4b4f79','#254567','#163552','#0d203d'),-140,h,2220,700);
  const sw=g.createLinearGradient(-80,h,1780,h);
  sw.addColorStop(0,'#212e56a1');sw.addColorStop(clamp((sun+80)/1860),'#ee886700');sw.addColorStop(1,'#1b2d5add');
  rect(g,sw,-130,h,2200,600);
  g.save();g.translate(sun,h+2);g.scale(1,1.53);
  g.beginPath();g.rect(-400,0,800,410);g.clip();
  glow(g,0,0,364,'#ffc777c2','#ff915e71','#f2564300');g.restore();
  rect(g,'#ffdba98a',-100,h,2100,1.7);
  // Depth drives foreshortening and parallax, not the amount of audio.
  for(let i=0;i<450;i++){
    const z=num(i+886), x0=num(i*5+1300+seed);
    const x=(((x0-pan*(.08+z*.6)/2420)%1+1)%1)*2420-190;
    const d=z*z;
    const y=h+6+490*d+(1+6*d)*sin(1.28*t+24*z+i);
    const len=(12+142*d)*(num(i+9)+.33);
    const b=sin(i+t*1.6);
    poly(g,i%3===0?'#9fb3c343':'#161f494b',x-len,y+1,x,y-(1.5+8*d),x+len*.42,y+(3+b)*d,x+len,y+1,x,y+2+6*d);
  }
  for(let i=0;i<218;i++){
    const z=num(i+8.7), f=z*z, q=sin(t*1.45+i+6*z), dy=f*350+z*32;
    const y=h+3+dy+q*(.5+3*f);
    const x=sun+(2*num(i*7+91)-1)*(92+190*z)+8*sin(t*.87+i);
    const len=3+pow(.5+.5*cos(i*27),2)*(29+33*f)*(1+q*.41);
    const b=z>.63?'#ffa980ae':(i%4?'#ffcd8ab5':'#fff2b8');
    poly(g,b,x-len,y,x+2,y-1.9-f*3,x+len,y,x,y+2+f);
    if (i%23===4){
      const v=pow(.5+.5*sin(i*17+t*2.1),4);
      oval(g,'#ffeebbe8',x,y,1+v,1+v*(7+a.high*4));
    }
  }
}
function pine(g,x,y,s,c) {
  g.save();g.translate(x,y);g.scale(s,s);
  path(g,'M-2 0 L-2 -14 L-13 -12 L-8 -21 L-15 -19 L-6 -35 L-12 -32 L-4 -46 L-8 -44 L0 -69 L7 -43 L4 -45 L11 -34 L7 -34 L14 -23 L9 -24 L15 -14 L3 -17 L2 0 Z',c);
  g.restore();
}
function birds(g,t,x,y,s,near) {
  for(let i=0;i<(near?3:7);i++){
    const b=(.46+i*.11)*s, f=sin(t*3+i*2.7), span=b*(17-4*abs(f)), h=10*b*(1.2*f-.1);
    const dx=x+(i-3)*(32+7*i)*s,dy=y+abs(i-2)*15*s+sin(t+i)*6*s;
    g.save();g.translate(dx,dy); g.rotate(.08*sin(i+t)-.15);
    g.beginPath();g.moveTo(-span,h);
    g.quadraticCurveTo(-span*.43,h*.48-10*b,0,0);
    g.quadraticCurveTo(span*.43,h*.42-10*b,span,h-5*b);
    g.quadraticCurveTo(span*.54,h*.62-3*b,0,4*b);
    g.quadraticCurveTo(-span*.48,h*.48-4*b,-span,h);
    g.fillStyle=near?'#ffdfad':'#453459';g.fill();g.restore();
  }
}
function mailmark(g,x,y,k,col) {
  g.save();g.translate(x,y);g.scale(k,k);g.rotate(-.19);
  g.strokeStyle=col;
  for(const r of [47,41,33]){
    g.beginPath();g.arc(0,0,r,0,tau);g.lineWidth=r===47?3.4:1.65;g.stroke();
  }
  // A swallow over the sea, repeated on the wings.
  path(g,'M-26 -9 Q-13 -19 -2 -6 Q11 -21 26 -17 Q11 -10 7 -1 L13 0 Q6 6 -1 9 L-16 14 L-8 4 Q-13 -6 -26 -9 Z',col);
  path(g,'M-21 19 Q-10 13 0 17 T22 13 M-14 24 Q-6 19 1 22 T15 20',null,col,2.3);
  for(let j=0;j<24;j++) oval(g,col,37*cos(j*tau/24),37*sin(j*tau/24),1.17);
  for(let j=0;j<4;j++){
    g.translate(0,8);path(g,'M-44 -23 C-58 -18 -75 -33 -96 -24 Q-110 -17 -125 -23',null,col,2.4);
  }
  g.restore();
}
function letterPlane(g,x,y,s,angle,roll) {
  g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);
  // Two folded wings with a small bank. The dark ridge and reverse of the paper
  // share the same two hinge vertices. Foreshorten the high wing as it rolls.
  g.save();g.translate(0,-45);g.scale(1,.83-.33*roll);g.translate(0,45);
  poly(g,ramp(g,-143,0,'#ffeebc','#ead1af','#be857f'),-231,-136,-89,2,263,-45);
  poly(g,'#ffc184',-231,-136,-191,-111,257,-45);
  poly(g,'#f6d4ab',-231,-136,-113,-78,-89,2);
  pen(g,'#fff6c3',2.9,-229,-135,264,-45);
  g.restore();
  poly(g,'#985779',-115,-10,265,-46,-39,111);
  poly(g,'#d9806c',-39,111,265,-46,-72,55);
  poly(g,'#743d65',-115,-10,-39,111,-28,66);
  const dy=123+26*roll;
  poly(g,ramp(g,-45,dy,'#ffecb4','#fff3d7','#ffc693'),-115,-10,267,-46,-198,dy);
  poly(g,'#eca7889e',-115,-10,-85,12,-198,dy);
  poly(g,'#fffdebda',-115,-10,267,-46,-96,1);
  pen(g,'#fff2b8',2.5,-198,dy,267,-46,-115,-10);
  const ky=(dy+45)/168;
  g.save();g.translate(-54,34+roll*8);g.rotate(-.23);g.scale(.84,.57*ky);
  mailmark(g,0,0,.92,'#c84734');g.restore();
  for(let j=0;j<6;j++){
    const q=j/7, ax=-192+q*437, ay=dy-3-q*(dy+42);
    pen(g,j%2?'#535480':'#ce4441',3.8,ax,ay,ax+18,ay-(dy+42)*18/437);
  }
  g.restore();
}
function flags(g,t){
  rect(g,'#332b42',135,-171,2.7,111); oval(g,'#ffcb80',136,-173,4.6);
  const p = (i,dy=0)=>-168+sin(t*3.5-i*.49)*i*.33+sin(i*.88-t*2.1)*1.9+dy;
  g.beginPath(); g.moveTo(136,-168);
  for(let i=0;i<=17;i++)g.lineTo(136+i*4,p(i));
  for(let i=16;i>=0;i--)g.lineTo(136+i*4,p(i,25*(1-i/17)));
  g.closePath();g.fillStyle='#ec4a31';g.fill();
  pen(g,'#ff9871',1.8,136,-168,162,p(7),200,p(16));
}
function house(g,x,y,s){
  g.save();g.translate(x,y);g.scale(s,s);
  // Tide office, dormer windows and chimney.
  rect(g,'#632e41',50,-110,15,47);rect(g,'#ed8050',48,-114,19,6);
  poly(g,'#ef9a5b',-65,0,-65,-62,-30,-99,5,-62,5,0);
  poly(g,'#c56347',-65,-62,-30,-99,5,-62,5,-47,-30,-91,-65,-49);
  rect(g,'#73334c',5,-66,120,66);rect(g,'#46263e',5,-66,120,22);
  poly(g,'#9b3c41',-30,-99,96,-99,137,-58,3,-58);
  for(let j=0;j<11;j++) pen(g,'#d4644d',1.5,-22+j*11,-98,11+j*11,-59);
  pen(g,'#49263c',7,-74,-57,-30,-102,4,-58,135,-58);
  pen(g,'#ffd085',3,-74,-60,-30,-104,96,-104);
  rect(g,'#55283a',-41,-41,21,41);rect(g,'#ffdf7c',-37,-37,13,18);
  for(const x of [-57,-11,18,40,62,84,105]){
    rect(g,'#52233a',x-2,-41,14,23);rect(g,'#ffb352',x,-38,10,19);
    rect(g,'#ffec93',x,-38,10,8);rect(g,'#713944',x+4,-38,1.8,19);
  }
  rect(g,'#47263e',-65,-5,191,5);rect(g,'#ffda89',-35,-75,8,13);
  g.restore();
}
function tower(g,x,y,s,t,a,pass) {
  g.save();g.translate(x,y);g.scale(s,s);
  const dark='#211e37';
  // Ivory stucco, a sunlit western rim and reflected blue light on the shadow side.
  poly(g,'#795969',-52,0,-33,-232,33,-232,52,0);
  const plaster=g.createLinearGradient(-49,0,50,-5);
  for(const [p,c] of [[0,'#fff0b9'],[.24,'#ffdc9d'],[.53,'#eab58c'],[.72,'#ab8c87'],[1,'#635878']])plaster.addColorStop(p,c);
  poly(g,plaster,-52,0,-33,-232,33,-232,52,0);
  poly(g,'#fff1b5',-52,0,-33,-232,-28,-232,-44,0);
  poly(g,'#62486645',18,0,15,-232,33,-232,52,0);
  for (let i=0;i<5;i++){
    const y=-46*i,w=52-i*3.8;
    pen(g,'#7337492a',1,-w,y,w,y);
    for(let j=0;j<6;j++){
      const px=(num(i*8+j)*2-1)*(w-16);
      rect(g,'#64323721',px,y-15-num(j+i)*26,5+num(j+7)*7,3);
    }
  }
  for(const y of [-202,-112]){
    rect(g,'#522144',-24,y,13,26);oval(g,'#522144',-17.5,y,6.5);
    rect(g,'#fead52',-22,y,8,20);rect(g,'#ffe584',-22,y,8,7);
    pen(g,'#ffcc82',2,-26,y+25,-9,y+25);
  }
  rect(g,dark,-33,-35,24,35);oval(g,dark,-21,-35,12);rect(g,'#ff942e',-29,-35,15,18);
  // Gallery supports, parapet, Fresnel room, copper cap.
  poly(g,dark,-52,-241,-36,-219,36,-219,52,-241);
  rect(g,'#572943',-43,-230,84,5);rect(g,'#ffbc68',-49,-237,65,3);
  rect(g,dark,-57,-245,114,8);rect(g,'#ef6542',-36,-255,71,10);
  rect(g,dark,-32,-304,64,50);
  rect(g,ramp(g,-301,-254,'#ce4725','#ffd066','#fff1a6','#ea6628'),-27,-298,54,40);
  for (let j=-1;j<=1;j++)rect(g,dark,j*18-1.7,-301,3.4,47);
  for(let j=-5;j<=5;j++)rect(g,dark,j*11-1.2,-267,2.4,24);
  rect(g,dark,-57,-268,114,3);rect(g,'#f8843b',-57,-269,74,1.8);
  rect(g,dark,-40,-309,80,9);rect(g,'#ff8551',-40,-310,65,2.3);
  path(g,'M-36 -310 Q-32 -329 -6 -337 L0 -346 L7 -337 Q30 -330 35 -310Z','#612943');
  path(g,'M-36 -310 Q-32 -329 -6 -337 Q-18 -328 -17 -310Z','#f26440');
  pen(g,dark,3,0,-333,0,-373); oval(g,'#eb894d',0,-355,5.2);
  // A rotating beam dims at the horizon, briefly facing the camera.
  const phase=pass==null?t*.76-.86:PI/2+2.72*pass;
  const dx=cos(phase), cat=(1+sin(phase))*.5;
  const beam=g.createLinearGradient(0,-277,1220*dx+.1,-277);
  beam.addColorStop(0,'#fff6be9f');beam.addColorStop(.32,'#ffe89c46');beam.addColorStop(1,'#ffda7200');
  poly(g,beam,0,-285,dx*1300,-310-146*abs(dx),dx*1300,-232+101*abs(dx),0,-269);
  const b=pass==null ? .55+.55*cat+a.beat*.11 : .7+.37*cat+.74*exp(-pass*pass*64)+a.beat*.068;
  glow(g,0,-278,128*b,'#fff9cf','#ffb42270','#ff751300');
  oval(g,'#ffffce',0,-277,13*b,13.5);oval(g,'#fff8b3be',0,-277,57*b,1.65);
  g.restore();
}
function cape(g,t,a,pass) {
  // Local shore in the right half of the frame, light falls from the left.
  // Continue the wooded coast well outside the close framing for the pullback.
  path(g,'M1746 475 Q1880 408 2030 346 L2108 310 C2220 254 2231 368 2420 271 L2582 197 Q2709 136 2790 182 L2912 127 Q2978 107 3104 122 Q3395 133 3580 -8 L3660 -18 3773 -41 4058 25 4570 -75 4730 871 1957 718Z',ramp(g,114,800,'#785571','#493e5d','#322e4c','#252843'));
  path(g,'M1870 654 Q2183 372 2327 441 L2466 378 Q2566 268 2743 354 Q2863 340 2998 259 L3156 239 Q3332 130 3482 141 Q3678 94 3863 13 L3980 47 4632 -72 4780 878 2973 796 2104 738Z','#27243f');
  for(let i=0;i<168;i++){
    const x=1950+num(i+944)*2640, y=524-.24*(x-1950)+44*num(i+417);
    pine(g,x,y,.25+num(i+43)*1.44,'#2c2944');
  }
  const water='#ffba8390';
  for(let i=0;i<47;i++) {
    const x=952+num(i)*1030,y=721+53*num(i+311)+4*sin(i+t*2);
    const len=20+60*num(i+654);
    poly(g,i%4?'#1c2c50':water,x-len,y,x,y-4,x+len,y,x,y+4);
  }
  path(g,'M940 726 L967 710 1008 693 1025 649 1072 633 1081 566 1159 546 1220 518 1256 497 1311 511 1416 497 1477 503 1544 468 1678 472 1770 438 1970 428 2040 732 1212 740Z',ramp(g,470,730,'#452949','#21223e','#122041'));
  path(g,'M950 724 L1008 693 1025 649 1072 633 1081 566 1143 555 1132 610 1105 629 1099 671 1043 685 1017 713Z M1158 550 L1228 515 1184 586 1184 647 1131 714 1147 618Z M1224 556 L1296 522 1255 591 1201 653Z M1310 519 L1458 506 1442 534 1360 534 1325 554Z','#7e3e58');
  path(g,'M1080 575 L1141 564 1129 592 1091 592 1071 631 Z M1025 649 L1067 631 1056 660 1008 692 Z M1214 523 L1194 553 1169 560 1141 618 1150 547 Z M1310 520 L1431 505 1370 524Z','#cb614d');
  path(g,'M1074 570 L1148 539 1259 488 1379 498 1464 492 1527 469 1720 431 L1859 380 1982 380 2040 553 1772 485 1650 523 1484 500 1310 518 1239 505Z','#732f46');
  path(g,'M1071 568 L1132 537 1242 483 1382 490 1464 487 1539 460 1636 449 1430 499 1257 496 1187 521Z','#ee7e44');
  for(let i=0;i<29;i++){
    const x=1535+num(i+145)*441,y=485-(x-1535)*.158+num(i+5)*36;
    pine(g,x,y,.4+1.55*num(i+34),i%3?'#392346':'#552a48');
  }
  house(g,1478,490,.87);tower(g,1370,491,1.07,t,a,pass);
  house(g,1253,496,.69);
  g.save();g.translate(1462,490);flags(g,t);g.restore();
  // Wires, the shore rail and switchback steps.
  path(g,'M1232 461 Q1320 500 1432 444 Q1540 471 1695 375 M1432 448 Q1540 483 1695 383',null,'#3f2337',2);
  for(const [x,y] of [[1432,434],[1694,361]]){
    rect(g,'#322036',x,y,4,118);rect(g,'#28223e',x-7,y+4,18,3);
  }
  pen(g,'#392238',2.3,1088,545,1245,477,1450,480);
  for(let i=0;i<23;i++){
    const x=1093+16*i;const y=x<1245?544-(x-1093)*.438:477+(x-1245)*.013;
    rect(g,'#45243a',x,y-5,3,24);
  }
  for(let i=-8;i<52;i++){
    const x=1067+5*i,y=668-3*i;
    rect(g,'#121c31',x,y,22,5);rect(g,'#e48659',x,y-1,22,1.6);
  }
  pen(g,'#2e1b30',2.3,1028,671,1315,499);
  for(let i=-8;i<=50;i+=4)rect(g,'#2e1b30',1067+5*i,647-3*i,3,23);
  // Sparse windows set into the jetty.
  for(const [i,x,y,size,ratio] of [[0,1205,665,.38,1.28],[1,1280,657,.47,.68],[2,1426,666,.65,-1.12],[3,1480,697,.38,.91],[4,1650,680,.48,.83]]){
    g.save();g.translate(x,y);g.scale(ratio,1);house(g,0,0,size);g.restore();
    glow(g,x,y-11,49,'#ffb1359a','#ff961642','#f7360900');
    const west=x-(ratio<0?98:39);
    poly(g,'#10192e',west,y,west+144,y,west+150,717,west+98,731,west+35,726,west-15,715);
    for(let j=0;j<10;j++){
      const lightx=x+num(11*i+j)*28+8*cos(t*1.6+i*j);
      const lighty=741+j*4+6*sin(i+j+t*1.84);
      oval(g,'#e68a5477',lightx,lighty,8+num(i*5+j)*19,1.8);
    }
  }
  // Weathered wooden landing, a row of small lights and gently rocking reflections.
  rect(g,'#161b35',990,703,241,8);rect(g,'#d46543',992,702,222,2.4);
  for(let i=0;i<8;i++)rect(g,'#191931',1005+i*29,695,6,40+4*sin(i));
  for(const x of [1005,1137,1288,1485]){
    rect(g,'#171734',x-1.6,660,3.2,44);
    rect(g,'#ffd082',x-3.4,651,6.8,11);
    poly(g,'#221a30',x-7,651,x,645,x+7,651);
    glow(g,x,655,32,'#fffa9f','#ff871a53','#fa440000');
    for(let i=0;i<6;i++){
      oval(g,'#ffb14d87',x+7*sin(i*2.2+1.3*t),735+8*i+4*sin(i+1.25*t),9+6*cos(i+t),1.62);
    }
  }
  for(let i=0;i<30;i++){
    const x=1090+num(i+344)*1040;
    poly(g,'#0e1b34',x-89,732,x-52,695,x+12,700-num(i)*32,x+81,730);
  }
  for(let i=0;i<18;i++) {
    const x=1510+num(i+204)*541;
    pine(g,x,658+num(i+71)*90,.88+(x-1510)*.007,'#101a35');
  }
  for(let i=0;i<102;i++) {
    const x=1994+29*i, y=737+(x-1994)*.044+9*sin(i*.56)+9*num(i+432);
    poly(g,i%3?'#222239':'#171f38',x-62,y,x-28,y-63-94*num(i+21),x+23,y-98*num(i+7),x+51,y-7,x+3,y+4);
    oval(g,'#b7939c59',x,y+15+6*sin(i+t*1.2),17+42*num(i+14),2.5);
  }
}
function rocks(g,x,y,s,n,near) {
  g.save();g.translate(x,y);g.scale(s*(.92+num(n+46)*.42),s*(.44+num(n+63)*.47+(near ? .27 : 0)));
  const dark=near?'#111e38':'#393159';
  path(g,'M-300 1 L-220 -27 -188 -89 -139 -108 -120 -151 -79 -164 -68 -201 -12 -207 10 -227 64 -201 121 -183 152 -121 190 -104 229 -40 316 1Z',dark);
  path(g,'M10 -227 L64 -201 121 -183 152 -121 190 -104 229 -40 312 -1 216 -7 155 -64 139 -111 91 -144 64 -142 Z M55 -107 L116 -94 157 -2 111 -21Z M-46 -178 L11 -222 22 -172 -19 -107 Z',near?'#293055':'#99526a');
  path(g,'M-137 -108 L-120 -151 -79 -164 -68 -201 -12 -207 10 -227 64 -201 121 -183 87 -181 42 -185 6 -201 -65 -177 -65 -148 -102 -144 Z',near?'#67425f':'#ee805c');
  for(let i=0;i<17;i++){
    const px=99-180*num(i+n+4), py=-202+abs(px)*.42;
    pine(g,px,py,.43+num(i+n)*.98,dark);
  }
  for(let i=0;i<12;i++){
    const x=num(i*6+8)*650-325;
    poly(g,i%3?'#dec19d82':'#fcdfaa',x-46,i*.8,x,i*.8-2,x+80,i*.8+1);
  }
  g.restore();
}
function sloop(g,x,y,s,t){
  g.save();g.translate(x,y+sin(t*1.6)*3);g.scale(s,s);g.rotate(.036*sin(t*1.77));
  path(g,'M-48 -12 Q0 -6 53 -14 L32 1 L-38 1Z','#1f2743');
  path(g,'M2 -15 Q42 -21 47 -12 L2 -83 Z M-3 -110 Q-53 -57 -40 -19 L-2 -15 Z','#ffdcab');
  path(g,'M-3 -110 Q-19 -40 -7 -18 L-37 -20 Q-48 -68 -3 -110 Z','#fff1c4');
  pen(g,'#4c3754',2,0,-114,0,-6);poly(g,'#e23c33',1,-114,-24,-109,1,-105);
  pen(g,'#ffdd99',2,-115,2,14,3);g.restore();
}
function ground(g,t,pan) {
  // Foreground paper-cut coastal plants.
  g.save();g.translate(-pan,0);
  path(g,'M-210 709 L112 769 232 794 355 863 462 876 584 927 912 941 1140 925 1447 840 1560 816 1733 761 2030 746 2288 721 2288 1240 -210 1240 Z','#121933');
  for(let i=0;i<113;i++){
    const x=-140+2250*num(i+15);
    const y=945-pow(abs(x-890)/1090,1.8)*221+48*num(i+19);
    const h=(23+110*num(i*3))*(.33+pow(abs(x-920)/1000,1.8));
    const r=h*(.23*sin(t*1.8-i*.17)+.35*sin(i*17)+.22);
    g.fillStyle=i%3?'#13182f':'#24203a';
    g.beginPath();g.moveTo(x-5,y+20);g.quadraticCurveTo(x-14,y-h*.5,x+r,y-h);
    g.quadraticCurveTo(x,y-h*.56,x+7,y+21);g.fill();
    if(i%3===0) {
      g.save();g.translate(x+r,y-h);g.rotate(.34+r/h);
      oval(g,i%2?'#af5360':'#642c4a',0,0,4.8,h*.18);
      oval(g,'#f4ae73',-2,-h*.09,1,h*.098);g.restore();
    }
  }
  g.restore();
}
function panorama(g,{t,u,a,shot,duration},seed,travel) {
  // Pan in the direction of flight and ease back until the light, at (764,532),
  // registers with the tiny distant beacon in the following portrait.
  const shift=travel?0:ease(u);
  const h=travel?436:535+132*shift;
  const sun=travel?1442-140*u:587-668*shift;
  const pan=travel?u*620:603*shift;
  sky(g,t,seed,sun,h,pan,travel,shift);sea(g,t,seed,sun,h,pan,a,travel);
  if(travel){
    for(let i=0;i<7;i++) {
      const d=num(i+413), depth=.17+d*.44;
      const x=558*i+215+num(i)*200-pan*(.38+depth*.57);
      g.save();g.globalAlpha*=.72+.28*d;
      rocks(g,x,h+65*depth,depth,i,false);
      g.restore();
    }
    sloop(g,1510-pan*.9,619,.85,t);sloop(g,2170-pan*1.1,553,.45,t+3);
    birds(g,t,1475-474*u,276+12*cos(t),1.47,false);
    // A rear tracking camera banks with the glider around stacks of basalt.
    g.save();g.translate(960,628);g.rotate(.05*cos(u*tau+.4));g.translate(-960,-628);
    rocks(g,630-u*1678,817,1.13,5,true);rocks(g,2680-u*1596,835,1.42,18,true);
    for(let i=0;i<21;i++){
      const p=(num(i*11+55)+.39*t)%1, x=2010-p*2300, y=152+593*num(i+77);
      pen(g,'#ffecbf36',1.3,x,y,x+72+num(i)*134,y-(8+sin(t)*9));
    }
    const x=732+439*u+33*sin(t*.67), y=448+84*sin(tau*u+.14)+20*cos(t*.97);
    const roll=sin(tau*u-.63)*.72+.22*sin(t*1.9);
    const tilt=.15*cos(tau*u)-.081+.036*sin(t), size=1.16+.38*sin(PI*u)+.018*a.rms;
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(size,size);
    for(const sign of [1,-1]){
      g.save();g.translate(sign===1?-198:-231,sign===1?123+26*roll:-45-91*(.83-.33*roll));
      const trail=g.createLinearGradient(0,0,-498,0);
      trail.addColorStop(0,'#fffac380');trail.addColorStop(1,'#ffed9f00');
      g.strokeStyle=trail;g.lineWidth=1.65;g.beginPath();g.moveTo(0,0);
      g.bezierCurveTo(-167,6,-298,sign*51+78*sin(t*1.5),-523,40+98*sin(t*1.26));
      g.stroke();g.restore();
    }
    g.restore();
    letterPlane(g,x,y,size,tilt,roll);
    g.restore();
    birds(g,t,1784-2201*u,192+87*sin(t*.8),2.83,true);
    // Fast foreground shelf near the lens.
    rocks(g,650-u*3407,1134,2.4,93,true);rocks(g,4168-u*2936,1240,2.1,39,true);
  } else {
    const size=1-.60*shift;
    rocks(g,110-pan*.84,h+54*size,.78*size,3,false);
    rocks(g,873-pan*.83,h+38*size,.39*size,2,false);
    birds(g,t,515-217*shift,160+112*shift,1.13-.33*shift,false);
    sloop(g,387+54*u-pan*1.16,h+142*size,.89*size,t);
    sloop(g,845-65*u-pan*.83,h+83*size,.52*size,t+2);
    const cue=Number.isFinite(shot.hit)&&Number.isFinite(shot.at)&&duration>0?(shot.hit-shot.at)/duration:.47;
    g.save();g.translate(1370-pan,h-43*size+17*(1-shift));g.scale(size,size);g.translate(-1370,-491);
    cape(g,t,a,u-cue);g.restore();
    const x=130+636*u+61*sin(u*PI), y=491-180*sin(PI*u)+38*shift+15*sin(tau*u);
    letterPlane(g,x,y,(.31-.25*u)*(1-ease((u-.85)/.15)),-.20-.4*cos(PI*u)+.09*sin(8*u),.67*sin(t*1.9));
    if(shift>0){
      // Sea spray and cool evening shadow connect the headland to the painted coastline.
      g.save();g.globalAlpha*=shift;
      rect(g,ramp(g,h-498,h+429,'#34436a00','#60567722','#684b6268','#3d586476','#1a324c70'),-84,h-498,2130,962);
      glow(g,53,h-22,449,'#ffd276a8','#ff7f4e51','#fe5a6100');
      for(let i=0;i<137;i++){
        const x=num(i+708)*936, y=h+12+154*num(3*i-11)+5*cos(i+1.67*t);
        const width=(14+27*num(i+30))*(1+.33*cos(3*i+t));
        poly(g,i%5?'#9baabc38':'#ed9e7969',x-width,y,x,y-1.8,x+width,y-3.1,x+width*.54,y+.8);
      }
      for(let i=0;i<17;i++){
        const cx=1728+num(i+3)*1650-pan*1.7+12*sin(i+t*.41), cy=h+43-108*num(i+71);
        g.save();g.translate(cx,cy);g.rotate(-.22+.14*sin(t*.3+i));g.scale(2.5,.54);
        glow(g,0,0,94,'#e9c8cc35','#a9abc925','#bbc0ce00');g.restore();
      }
      glow(g,1370-pan,h-340*size+17*(1-shift),84,'#fff5adb5','#ffba4138','#ffe3ad00');
      g.restore();
    }
    g.save();g.translate(0,114*shift);ground(g,t,150*shift);g.restore();
  }
}
function plank(g,t) {
  rect(g,ramp(g,446,1042,'#c66b3a','#ad542e','#702d2d','#341d2b','#19172a'),-120,446,2160,778);
  for (let i=0;i<105;i++) {
    const y=478+num(i+413)*409;
    const x=num(i*2+821)*2319-213;
    const s=16+319*num(i+833);
    pen(g,i%2?'#491e2380':'#ffba652f',1.8,x,y,x+s*.47,y-2,x+s,y);
  }
  for(const y of [533,672,862]) {
    rect(g,'#4e2433',-100,y,2200,6);rect(g,'#ffbb645e',-100,y+6,2200,2);
  }
  // Shadow of the sash.
  poly(g,'#281a3276',1154,445,1191,445,1966,1129,1886,1129);
  poly(g,'#25152fa8',1611,445,2037,445,2037,804);
  poly(g,'#25152f7d',-140,447,94,447,548,1200,-140,1200);
  glow(g,850,499,690,'#ffad657b','#ff923e45','#ffd84c00');
}
function envelope(g,x,y,s,r,stack,seal) {
  g.save();g.translate(x,y);g.rotate(r);g.scale(s,s*.78);
  const sheet=ramp(g,-239,240,stack?'#df8c61':'#ffeaaf',stack?'#b85446':'#ffcb87',stack?'#783449':'#c8634f');
  rect(g,'#301e3895',-404,-215,845,505);
  rect(g,'#512437',-417,-214,843,471);
  rect(g,sheet,-420,-240,840,480);
  // Two layers of striped airmail edging, ink kept back from the corners.
  g.save();g.beginPath();g.rect(-411,-232,822,463);g.clip();
  for(let i=-9;i<9;i++) {
    const x=i*63;
    poly(g,i%2?'#b73331':'#24425a',x,-243,x+32,-243,x-125,256,x-157,256);
  }
  rect(g,sheet,-393,-216,785,432);g.restore();
  path(g,'M-390 216 L-19 -46 Q0 -62 29 -42 L392 216Z',stack?'#ac5343':'#f2aa6b');
  pen(g,'#ffebb584',3,-389,214,-193,76,147,45,390,214);
  path(g,'M-390 -207 L-36 83 Q-3 111 29 89 L392 -197 L392 -210Z','#8c413b9e');
  path(g,'M-393 -216 L-28 61 Q-2 83 26 62 L392 -216Z',ramp(g,-201,70,stack?'#d88558':'#fff0c6',stack?'#ce7255':'#ffcc8f'));
  pen(g,'#f6d598',2,-391,-215,-35,57,-19,67,1,73,30,59,391,-214);
  if(!stack){
    // Printed crest and folded lower edge catch the window light.
    path(g,'M-342 118 L-312 94 -326 120 -319 135 -334 126 -342 131Z','#af493b');
    pen(g,'#af493b',1.6,-342,118,-334,126,-312,94);
    if(seal>0) { g.save();g.globalAlpha*=seal;mailmark(g,0,0,1.95,'#c62f26');g.restore(); }
  }
  g.restore();
}
function stamp(g,x,y,a) {
  g.save();g.translate(x,y);g.rotate(a);
  // The ovoid impression pad is seen from the desk height. Neck rises vertically.
  const metal=g.createLinearGradient(-117,0,117,0);
  for (const [p,c] of [[0,'#3e1a27'],[.05,'#ba6041'],[.2,'#6d3123'],[.53,'#f8a13b'],[.62,'#ffd36a'],[.78,'#c45d1d'],[1,'#51242a']])metal.addColorStop(p,c);
  const lacquer=g.createLinearGradient(-84,0,88,0);
  for(const [p,c] of [[0,'#1f1629'],[.19,'#713433'],[.39,'#422338'],[.63,'#24182c'],[.9,'#271a28'],[1,'#984035']])lacquer.addColorStop(p,c);
  oval(g,'#7e1421',0,0,116,35);rect(g,'#3e1924',-116,-15,232,15);
  oval(g,'#491b28',0,-5,116,34);
  rect(g,metal,-122,-56,244,42);oval(g,metal,0,-15,122,33);
  oval(g,'#5c2530',0,-54,122,34);oval(g,metal,0,-61,118,31);
  oval(g,'#b45b2e',0,-68,103,24);oval(g,'#4f2730',0,-77,82,23);
  path(g,'M-81 -74 Q-47 -94 -43 -140 Q-40 -169 -71 -204 C-128 -264 -69 -328 -2 -330 C70 -330 133 -270 74 -203 Q41 -174 47 -139 Q49 -100 80 -74 C57 -52 -61 -50 -81 -74Z',lacquer);
  path(g,'M-99 -256 Q-92 -337 17 -329 Q-68 -322 -76 -271Z','#ffbc6d');
  path(g,'M-78 -251 Q-70 -295 -47 -291 L-51 -272 L-64 -249Z','#df7947');
  path(g,'M-83 -237 Q-64 -192 -38 -198 Q-56 -212 -63 -246Z','#ad513f');
  for(const y of [-77,-100,-133,-148]){
    rect(g,metal,y===-77?-75:-53,y, y===-77?150:106,7);oval(g,metal,0,y+6,y===-77?75:53,6);
  }
  g.restore();
}
function desk(g,t,u,a,seed){
  // The view outside is sheltered by a broad, mullioned, salt-worn window.
  g.save(); g.translate(-8,3); sky(g,t,seed,511,378,21*u,false);
  sea(g,t,seed,511,378,18*u,a,false);
  rocks(g,1480,410,.64,6,false);birds(g,t,600+u*245,229-54*u,.91,false);
  poly(g,'#512b47',1369,376,1409,339,1433,317,1497,317,1527,344,1592,376,1484,361);
  poly(g,'#d9644c',1369,376,1409,339,1433,317,1497,317,1465,326,1443,328,1417,351);
  tower(g,1465,318,.47,t,a);
  g.restore();
  rect(g,'#382133',-120,420,2160,52);rect(g,'#da7341',-120,418,2160,6);
  rect(g,'#663035',-120,432,2160,21);rect(g,'#2a1a2f',-120,451,2160,19);
  for(const [x,w] of [[-48,262],[325,43],[1140,52],[1694,240]]){
    rect(g,'#211c34',x,-145,w,561);
    rect(g,'#65303a',x+4,-135,w-17,545);
    rect(g,'#321e32',x+6,-133,w-26,553);
    rect(g,'#ff9955',x+w-4,-140,8,554);
    rect(g,'#e3763a',x+1,-145,4,562);
  }
  rect(g,'#28192e',-50,33,2050,26);rect(g,'#ec7d44',-50,59,2050,4);
  plank(g,t);
  // A bundled pile of old dispatches, leaking out of the lower frame.
  for(let i=0;i<7;i++) envelope(g,106+i*7,668-i*22,.78,.16+.23*num(i+399),true,false);
  pen(g,'#60322c',21,217,399,96,717,85,836);pen(g,'#ea954c',12,220,399,97,717,85,836);
  pen(g,'#764031',16,-58,497,458,635,467,736);pen(g,'#f1b673',6,-58,495,458,632,465,733);
  path(g,'M168 552 C136 541 113 508 133 507 C166 502 163 536 168 552 C192 538 212 515 219 535 Q226 555 168 552 Q117 586 103 577 M168 552 Q205 576 213 609',null,'#64312a',12);
  path(g,'M168 549 C136 538 113 505 133 504 C166 499 163 533 168 549 C192 535 212 512 219 532 Q226 552 168 549 Q117 583 103 574 M168 549 Q205 573 213 606',null,'#febf6d',7);
  oval(g,'#bd683c',168,550,14,11);oval(g,'#f1a35e',165,545,10,7);
  // Ink bottle.
  g.save();g.translate(1714,472);
  rect(g,'#291829',-66,-159,132,191);oval(g,'#291829',0,26,67,22);
  oval(g,'#44304a',0,-157,68,24);rect(g,'#211726',-42,-189,85,36);
  oval(g,'#553441',0,-185,49,15);oval(g,'#14162b',0,-187,39,10);
  rect(g,'#bd5e3a',-66,-152,5,172);rect(g,'#ef9760',-55,-138,8,83);
  rect(g,'#ba5a43',-45,-113,91,91);g.beginPath();g.rect(-45,-113,91,91);g.clip();
  mailmark(g,5,-67,.67,'#672838');
  g.restore();
  envelope(g,1737,720,.83,-.31,true,false);
  envelope(g,955,652,1.18,-.108,false,ease((u-.327)/.062));
  const down=ease((u-.105)/.23), up=ease((u-.467)/.36);
  const lift=1-down+up, dx=156*(1-down)+508*up;
  const sx=955+dx,sy=650-337*lift-342*up;
  g.save();g.globalAlpha*=(.43-.39*lift)*(1-up);
  oval(g,'#43172b',sx+lift*130,657+dx*.1,123+lift*67,42+lift*39);
  poly(g,'#43172b',sx+46,653,sx+394,835,sx+296,862,sx-82,667);
  g.restore();
  stamp(g,sx,sy,.19*(1-down)+.46*up);
  // The gleam is reflected sunlight, local to the wet ink.
  if (u>.51 && u<.93){
    g.save();g.globalAlpha*=.55*sin((u-.51)*PI/.42);
    glow(g,845+443*(u-.51),651-73*(u-.51),72,'#fff9dc98','#ffdb5b50','#ffdb5b00');
    g.restore();
  }
  glow(g,477,325,369,'#fff6bb82','#ffb85252','#ffb54900');
  for(let i=0;i<57;i++){
    const x=203+num(i+64)*1308+16*sin(i+1.2*t), y=48+num(i)*458+24*sin(i+t*.85);
    oval(g,'#ffebb990',x,y,(.5+num(i+7)*1.76)*(1+.19*sin(t+i)));
  }
}
export function draw(g,{t,u,duration,a,shot,project}){
  const travel=shot.view==='travel', detail=shot.view==='detail';
  const seed=Number(project.seed)%2311;
  g.save();
  g.lineJoin='round'; g.lineCap='round';
  const zoom=detail ? 1.015+.11*ease(u) : 1.015+(travel ? .045*sin(PI*u) : 0);
  g.translate(960,detail?575:470);g.scale(zoom,zoom);g.translate(-960,detail?-575:-470);
  if(detail)desk(g,t,u,a,seed);
  else panorama(g,{t,u,a,shot,duration},seed,travel);
  g.restore();
  // Keep a consistent area of quiet dark colour behind external lyric layers.
  g.save();
  rect(g,ramp(g,687,1080,'#080e2700','#0c112845','#0a1027bd','#090e22ef','#080e20'),0,687,1920,393);
  paper(g);g.restore();
}

