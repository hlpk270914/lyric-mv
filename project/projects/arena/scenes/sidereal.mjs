// All values, including the flecks in the silk, are sampled on the
// posed 3-D surfaces. Neither a matte nor a source picture is cached.
// In the beauty pass RGB contains ink and gold leaf. A keeps the body
// identity until the optical pass; firefly blending preserves the tag.
export const costume=`
 uniform mat4 torsoSpace;
 uniform vec4 themes,cue;
 uniform float shell,player;
 float astralHash(vec3 p){
   vec3 q=fract(p*vec3(.1031,.11369,.13787));
   q+=dot(q,q.zyx+19.19);
   return fract((q.x+q.y)*q.z);
 }
 float veilHash(vec2 p){
   return astralHash(vec3(p,1.121));
 }
 float current(vec2 x){
   vec2 a=floor(x),b=fract(x);b=b*b*(3.-2.*b);
   float s0=mix(veilHash(a),veilHash(a+vec2(1.,0.)),b.x);
   float s1=mix(veilHash(a+vec2(0.,1.)),veilHash(a+vec2(1.,1.)),b.x);
   return mix(s0,s1,b.y);
 }
 float marble(vec2 x){
   mat2 rot=mat2(1.372,1.423,-1.423,1.372);
   float s=current(x);
   x=rot*x+9.117;s+=.543*current(x);
   x=rot*x+4.671;s+=.26*current(x);
   x=rot*x+5.384;s+=.158*current(x);
   return .51*s;
 }
 float grainLight(vec3 p,float time,float edge,float amp){
   vec3 base=floor(p),v=fract(p)-.5;
   float h=astralHash(base+1.17);
   vec3 jitter=vec3(astralHash(base+7.61),astralHash(base+.422),astralHash(base+5.32));
   v-=(jitter-.5)*.497;
   float b=.554+.437*cos(time*(1.13+1.37*h)+jitter.x*16.);
   float size=.079+.108*h*h;
   float r=length(v);
   float w=clamp(edge,.014,.412);
   float core=1.-smoothstep(max(.001,size-w),size+w,r);
   float spark=(.31+.69*jitter.z)*(.51+.49*b);
   return spark*core*(.42+.81*h)*amp;
 }
 float pinprick(vec2 q,float tick,float edge){
   vec2 ip=floor(q),s=fract(q)-.5;
   float a=veilHash(ip),h=veilHash(ip+1.233);
   s-=(vec2(a,h)-.5)*.462;
   float d=length(s),m=.5+.5*sin(4.*tick+h*35.32);
   float r=(.018+.046*h)*(.61+.67*m);
   float b=r+clamp(edge,.017,.213);
   float c=1.-smoothstep(.0,b,d);
   float f=(1.-smoothstep(.002,.015+edge,abs(s.x*s.y)*6.21))*(1.-smoothstep(.016,.247,d));
   return (.51+.49*m)*smoothstep(.43,.79,a)*(c+.95*f*m+.22*exp(-d*d*64.));
 }
 float engrave(vec2 p,float size,float line){
   const vec2 z=vec2(1.,1.73205);
   p/=size;
   vec2 u=mod(p,z)-.5*z,v=mod(p+.5*z,z)-.5*z;
   vec2 q=abs(dot(u,u)<dot(v,v)?u:v);
   float d=max(q.x,dot(q,vec2(.5,.866025)));
   return smoothstep(.5-line,.5,d);
 }
 vec4 radiantShadow(vec3 viewer,vec3 normal){
   vec3 body=(torsoSpace*vec4(P,1.)).xyz;
   float t=clock;
   vec2 u=vec2(body.x-.54*body.z,body.y+.19*body.z);
   float k=kind.x;
   float loose=smoothstep(17.,73.,length(u*vec2(1.18,.71)));
   float front=abs(dot(normal,viewer));
   float accent=1.-smoothstep(.04,.36,front);
   vec3 black,halfInk,lamp,ice;
   vec2 band=vec2(u.x*.029-u.y*.013-.099*t,u.y*.036+u.x*.012+.21*t);
   float cloud=marble(band+4.854);
   float wisp=marble(band*1.96+cloud*1.811);
   float w=.64*cloud+.36*wisp;
   float filigree=0.;
   float aura=0.;
   float gild=(1.-smoothstep(.123,.472,abs(k-4.)))+(1.-smoothstep(.091,.332,abs(k-5.)));
   float hot=step(6.81,k)*(1.-step(7.42,k));
   float beam=0.;
   float f=0.;
   float coverage=max(length(dFdx(body)),length(dFdy(body)));
   float pixel=clamp(coverage*.31,.012,.23);
   if(player<.5){
    black=vec3(.041,.039,.179);halfInk=vec3(.147,.228,.621);
    lamp=vec3(.296,.747,1.);ice=vec3(.922,.967,1.);
    vec2 p=mat2(.866,.5,-.5,.866)*u;
    vec2 tri=fract(p*.051);
    float s=step(tri.x,tri.y);
    float a=veilHash(floor(p*.051)+s*1.72);
    float h=1.36*w+.241*a+.119*s;
    f=.86*smoothstep(.534,.793,h);
    float wave=sin(u.y*.087+t*2.25+cloud*2.61);
    filigree=engrave(p+vec2(4.,4.),11.76,.061)*(.136+.68*smoothstep(.48,.91,wave))*.71;
    beam=.31*smoothstep(.84,1.,wave)*a+.142*smoothstep(.5,.76,w)*loose;
    aura=smoothstep(.521,.742,w)*.7;
   }else if(player<1.5){
    black=vec3(.052,.015,.184);halfInk=vec3(.158,.147,.634);
    float ribbon=sin(.131*u.x+.062*u.y+6.23*cloud+t*1.745);
    lamp=mix(vec3(.026,.713,1.),vec3(1.,.116,.694),smoothstep(-.53,.54,ribbon));
    ice=mix(vec3(.523,.98,1.),vec3(1.,.802,.984),smoothstep(-.48,.56,ribbon));
    float theta=.132*u.x+.036*u.y+6.24*w+.97*t;
    float wave=sin(theta),m=sin(theta*3.+.11*t+3.1*cloud);
    f=smoothstep(.299,.636,w+.111*wave);
    filigree=.411*smoothstep(.93,1.,wave)*(.71+.29*m)+.24*smoothstep(.953,1.,m)*smoothstep(.49,.71,cloud);
    aura=smoothstep(.566,.841,w+.161*m)*.53;
    beam=.091*(.5+.5*m)+.159*smoothstep(.53,.77,w)*loose;
   }else if(player<2.5){
    black=vec3(.068,.026,.135);halfInk=vec3(.357,.114,.213);
    lamp=vec3(1.,.662,.138);ice=vec3(1.,.937,.656);
    vec2 p=u-vec2(.1,14.);
    float d=length(p),h=atan(p.y,p.x);
    float feather=.5+.5*sin(h*17.+sin(d*.09+t*.404)+d*.103);
    float petal=sin(.467*d-4.21*feather+t*1.41+2.6*w);
    f=smoothstep(.27,.737,w+.162*feather);
    filigree=.281*smoothstep(.93,1.,petal)*smoothstep(.37,.68,cloud+.171*feather);
    aura=smoothstep(.51,.746,w)*.72;
    beam=.283*feather*smoothstep(.39,.73,w)+.14*loose;
   }else{
    black=vec3(.017,.059,.169);halfInk=vec3(.019,.316,.386);
    lamp=vec3(.109,.961,.713);ice=vec3(.861,1.,.931);
    vec2 p=u-vec2(-6.,20.);
    float d=length(p*vec2(.73,1.));
    float h=atan(p.y,p.x);
    float spiral=.5+.5*cos(h*3.+pow(d,.76)*.691-1.68*t+5.27*cloud);
    f=.83*smoothstep(.32,.613,w+.09*spiral);
    filigree=.316*smoothstep(.768,1.,spiral)*smoothstep(.32,.684,w);
    aura=.834*smoothstep(.506,.811,w+.121*spiral);
    beam=.19*spiral*smoothstep(.281,.711,w)+.061;
   }
   // Value design in bands, deliberately no surface diffuse or skin.
   vec3 color=mix(black,halfInk,.661*f);
   float shadow=.62+.38*smoothstep(-41.,31.,u.y+u.x*.36);
   color+=lamp*(beam*.714+filigree*.89+aura*.241)*shadow;
   float skyCut=.246*accent*(.53+.47*cloud);
   float hair=smoothstep(.06,.411,abs(C.r-C.b))*(1.-smoothstep(.1,.459,abs(k-3.)))+(1.-smoothstep(1.5,1.97,abs(k-22.5)));
   color+=lamp*skyCut+.118*lamp*hair*(.271+.59*cloud);
   float edge=smoothstep(.621,.875,C.r)*gild;
   float thin=clamp(.274*hot+(.236+.154*w)*gild+.048*edge,0.,.56);
   color=mix(color,mix(lamp,ice,.28+.37*cloud),thin);
   float bright=pow(clamp(.38+.61*sin(.112*u.y+.079*u.x+t*2.71),0.,1.),3.);
   color+=vec3(1.,.891,.591)*(.292*gild*bright+.097*hot);
   if(shell>1.5){
    // The small points stay in the rest coordinates of an actual triangle.
    // The larger glints travel in the moving frame of the torso.
    float close=1.-smoothstep(.039,.112,coverage);
    float dust=grainLight(localP*.731+vec3(2.,17.,1.),t,pixel,1.);
    dust+=grainLight(localP*.331+vec3(.63,1.,4.),t+.9,pixel*.53,1.);
    float a=pinprick(u/8.47+vec2(4.6,.053*t),t,min(.151,coverage/10.));
    float b=pinprick(u/17.29+vec2(.055*t,11.7),t*.652,min(.127,coverage/21.));
    dust=mix(dust,grainLight(localP*2.867+3.34,t,.039,1.)*.382,close);
    float glow=(.816+.19*pulse+.19*bright)*(1.-.236*close);
    color+=ice*(dust*.91+(.956*a+.973*b)*(1.-.934*close))*glow;
    color+=lamp*.072*bright;
   }
   // A handful of large, stable shapes survive even the very wide shots.
   // Sub-pixel detail is integrated analytically when foreshortened.
   float design=player<.5?themes.x:player<1.5?themes.y:player<2.5?themes.z:themes.w;
   float currentSweep=0.;
   if(player>.5&&player<1.5&&cue.w>4.9){
    float boundary=body.y-407.*(cue.w-6.)+19.*(w-.5);
    design=boundary>0.?4.:2.;
    currentSweep=1.-smoothstep(.4,15.6,abs(boundary));
   }
   if(player>2.5&&clock>137.286&&clock<148.208){
    float boundary=body.y-236.*(clock-144.123)+23.*(w-.5);
    design=boundary>0.?2.:3.;
    currentSweep=1.-smoothstep(.7,13.1,abs(boundary));
   }
   if(design>.5){
    if(player>.5&&player<1.5&&cue.w< -1.01){
     float threshold=.47+.25*cloud+body.y*.0028+cue.w+2.;
     design=threshold<1.?6.:5.;
     currentSweep=1.-smoothstep(.0,.151,abs(threshold-1.));
    }
    float stitch=clamp(.071*hot+gild*(.274+.371*bright)+.21*edge,.0,.811);
    vec3 outline=mix(lamp,ice,.37+.47*bright);
    float blink=cue.x;
    float wave=.5+.5*sin(u.x*.073+u.y*.057+clock*2.159+cloud*4.781);
    float stroke=smoothstep(.073,.664,filigree+beam);
    float inside=1.-smoothstep(.09,.41,abs(k-6.));
    float across=dot(u,vec2(.55,.84));
    float yy=u.y*.036;
    float shadowPass=smoothstep(.19,.87,cloud);
    vec3 baseInk=black*.731+vec3(.012,.007,.041);
    vec3 starlit=ice*pinprick(u/14.017+vec2(.106*t,.033*t),t*.79,min(.16,coverage/18.));
    vec3 misted=mix(halfInk,lamp,.38);
    if(design<1.5){
     // Diamond foil. A hexagonal cell has six possible faces.
     vec2 p=vec2(u.x*.069+.029*u.y,u.y*.053);
     vec2 s=vec2(1.,1.73205);
     vec2 a=mod(p,s)-s*.5,b=mod(p+s*.5,s)-s*.5;
     vec2 h=dot(a,a)<dot(b,b)?a:b;
     float face=floor(atan(h.y,h.x)*.954929+3.);
     float panel=veilHash(floor((p-h)*2.+.5)+face*7.543);
     float radius=max(abs(h.x),dot(abs(h),vec2(.5,.866025)));
     float panelRim=smoothstep(.417,.507,radius);
     float glass=.112+.771*panel+.061*smoothstep(.42,.61,w);
     float gold=smoothstep(.62,.943,panel)*wave*.713;
     vec3 moon=mix(baseInk,halfInk,.12+.71*glass);
     color=mix(moon,mix(lamp,ice,glass),gold+.124*glass);
     color+=outline*(panelRim*.263+.082*accent+.147*stroke);
     float point=engrave(u+vec2(8.,0.),13.6,.037);
     color+=ice*point*(.067+.297*blink);
     color+=.87*starlit*(.741+blink*.639);
     color+=.093*color*bright;
    }else if(design<2.5){
     // Tangled constellations. Individual grains run up the spine,
     // and the silhouette sheds small perforated pieces at the apex.
     // Scattered beads fixed into the silk in all three dimensions.
     // A sheet of dots would turn to long bars at a grazing angle.
     float printed=1.-step(.373,abs(player-2.));
     float flash=1.-step(.4,abs(player-1.));
     vec3 mesh=localP*(.47+.413*printed)+vec3(.13,.62,.242);
     float pitch=max(length(dFdx(mesh)),length(dFdy(mesh)));
     float h=clamp(pitch*.513,.032,.201);
     float resolved=1.-smoothstep(.253,.784,pitch);
     vec3 cell=floor(mesh);
     vec3 jitter=vec3(astralHash(cell+.131),astralHash(cell+17.81),astralHash(cell-6.331))-.5;
     vec3 p=fract(mesh)-.5-jitter*.321;
     float seed=astralHash(cell+3.71),r=length(p);
     float power=smoothstep(.13,.949,.47*wave+seed*.53+.13*bright);
     float value=.085+.153*power+.051*max(-.6,sin(t*1.71+seed*17.4+5.*jitter.y))-.014*printed;
     float dotA=mix(value*value*value*4.18879,1.-smoothstep(value-h,value+h,r),resolved);
     float halation=exp(-r*r/(.72*value*value));
     float coat=grainLight(localP*.384,t+.43,pixel,1.);
     float dust=grainLight(localP*.963,t,pixel,.876);
     float glow=(.32+.62*seed)*dotA+.32*halation+.88*coat+.58*dust;
     float mask=smoothstep(.22,.711,w*.93+.12*wave);
     vec3 silk=mix(lamp,ice,.06+.83*power);
     float ripples=.43+.42*sin(4.31*w+.088*u.y-2.93*t+.061*u.x);
     float sweep=pow(ripples+.103,4.)*(.274+.72*mask);
     color=mix(baseInk,halfInk,.093+.19*stroke+.18*mask);
     color+=silk*(glow*(1.11-.27*printed)+.106*blink*mask);
     color+=lamp*(.319*sweep+.111*stroke+.17*aura+.329*flash*filigree);
     float crescent=smoothstep(.85,1.,sweep+.06*blink);
     color+=ice*(.121+.117*wave)*crescent;
     color+=starlit*1.52;
     float running=smoothstep(.24,.74,loose+.117*blink);
     vec3 ink=mix(lamp,ice,.163+seed*.327);
     color+=ink*(flash*.171+.129)*running*abs(accent)*(.37+.628*mask);
     color+=ice*grainLight(localP*.647+vec3(.12,.31,.8),t*1.39,pixel*.71,.887)*(.463+wave);
     if(shell>1.5&&blink>.24&&mask<.79){
      float lose=smoothstep(.34,.91,loose+.51*blink-.277*wave);
      if(seed+.52*dotA<.136*lose*blink*resolved&&coverage<.737)discard;
     }
    }else if(design<3.5){
     // Charcoal and shell gold. Leave the negative space unbroken.
     color=baseInk*.62+.113*halfInk*shadowPass;
     float seam=smoothstep(.77,.984,wave)*(.13+.27*bright);
     color+=mix(halfInk,ice,.41)*seam;
     color+=lamp*(.122*stroke+.086*hair);
     color+=starlit*.614;
     color+=outline*(.377*gild+.24*hot)*(.271+.73*bright);
    }else if(design<4.5){
     // Curved copperplate hatching, cut across, then with the contour.
     float line=across*.938+cloud*6.745+wisp*2.621+clock*1.973;
     float width=clamp(.377*fwidth(line),.017,.379);
     float hatch=1.-smoothstep(.085-width,.167+width,abs(fract(line*.281)-.5));
     float crossLine=1.-smoothstep(.02,.24+width,abs(fract((.715*u.x-.358*u.y+2.*wisp)*.344)-.5));
     float flank=smoothstep(.162,.633,wave);
     color=mix(baseInk,.731*halfInk,.43*flank+.22*shadowPass);
     float ink=clamp(.064+.43*smoothstep(-36.,11.,u.y)+.56*hair+.46*inside*smoothstep(-37.,-11.,u.y),0.,1.);
     color+=lamp*(.166+.452*flank)*hatch*ink;
     color+=ice*(.067+.264*bright)*crossLine*smoothstep(.33,.42,w)*ink;
     color+=ice*hot*bright*.118+lamp*.082*smoothstep(29.,89.,-body.y);
     color+=outline*(.039+.322*stroke+.097*hair+.449*hot);
     color+=starlit*.836;
    }else if(design<5.5){
     // Starless dark centre with two streamers and lit extremities.
     float g=u.y+.219*u.x+cloud*44.+6.4*sin(.116*u.y+clock*2.97);
     float c=.5+.5*cos(.158*g+3.554*clock);
     float dash=.5+.5*cos(.523*g+.66*u.x-4.118*t);
     float light=pow(max(0.,c),14.)*(.491+.73*wave);
     float islands=pow(max(dash,0.),10.)*smoothstep(.41,.781,wave);
     color=baseInk*.533+halfInk*(.058+.178*stroke);
     color+=lamp*(.37*light+.26*islands+.084*hair+.144*accent);
     color+=outline*(.172*hot+.141*blink+bright*.251)*light;
     color+=starlit*.837;
    }else if(design<6.5){
     // The fold of an aurora. Moving silk, with no screen projection.
     vec2 p=vec2(.031*u.x-.021*u.y,.024*u.y);
     float r1=sin(.77*t+p.y*3.211+sin(p.x*3.+t*.92));
     float r2=cos(p.x*7.311+p.y*2.128+1.762*r1+3.81*w+1.17*t);
     float r3=cos(p.x*12.317+10.*wisp+8.*cloud+1.371*t);
     float back=.6*wave+.4*wisp;
     color=mix(baseInk,halfInk,.191+.62*back);
     color+=lamp*(.207+.214*r1+.33*smoothstep(-.029,.96,r2)+.212*stroke)*(player>1.5?.938:.792);
     color+=ice*(.312*smoothstep(.79,.976,r3)+.179*r2*r2)*(.29+.71*cloud);
     color+=.88*starlit+.106*outline*hair;
    }else{
     // Dyed rice paper with shell-gold marbling. The two figures
     // lend their colours to one another only after first contact.
     float margin=body.y+.264*u.x+26.*(w-.371)+8.3*sin(.081*u.x+t*.61);
     float mask=smoothstep(-62.,52.,margin);
     float crush=1.-smoothstep(-12.,3.,margin);
     float bleed=smoothstep(-3.,61.,abs(u.x)+.131*body.y);
     float comb=.473+.473*sin(.273*margin+2.64*cloud+.17*t);
     float vein=pow(comb,12.)*(.617+.367*stroke);
     float unionLight=smoothstep(.091,.893,cue.y);
     vec3 dye=player<2.5?vec3(.054,.497,.461):vec3(.628,.228,.106);
     vec3 depth=mix(halfInk,dye,unionLight*crush*.681);
     color=mix(baseInk,depth,.65+.31*shadowPass);
     float height=.64*mask+.167*wave+.27*shadowPass;
     color=mix(color,mix(lamp,ice,.373+.527*mask),smoothstep(.247,1.061,height)*.926);
     color+=mix(ice,lamp,.747)*(.151*vein+.091*hair*bleed);
     color-=vec3(.381,.368,.413)*(.192*stroke+.29*gild+.163*hot+.124*hair)*mask;
     color+=.671*starlit;
     color+=outline*grainLight(localP*.56+3.9,t,pixel,.432)*.78;
     color+=ice*.146*blink*(.363+.612*shadowPass);
    }
    float shine=step(.5,hot)+step(.5,gild);
    color=mix(color,outline,stitch*(.634+.211*blink));
    color+=vec3(.091,.036,.012)*shine*blink;
   }
   color+=ice*currentSweep*.458;
   // Red-violet and aquamarine travel through the long fur in two waves.
   // Keep the tuft recognisable where it crosses the silhouette of a boot.
   if(kind.w>39.5&&kind.w<59.5&&player>.5&&player<1.5){
     float v=-localP.y;
     float fringe=.64*cloud+.36*wisp;
     float bias=v+6.36*(fringe-.47)+1.45*sin(1.5*localP.z);
     float fall=smoothstep(18.2,67.,bias);
     float comb=sin(localP.x*.73-localP.z*.71-v*.194+4.851*wisp);
     float pink=smoothstep(46.,73.,bias+4.57*comb);
     vec3 tailDye=mix(vec3(.174,.697,.991),vec3(.989,.267,.899),pink);
     float corona=smoothstep(.61,.924,comb)*.127+accent*.13;
     float spark=smoothstep(.56,.861,fringe)*.721;
     float trail=sin(bias*.141-4.37*t+1.63*comb);
     float weight=.436+.371*fall+.093*trail;
     color=mix(color,tailDye*weight+ice*(corona+spark+.091*fall),.785*smoothstep(11.,48.,bias));
     color+=ice*.261*pow(max(.0,trail),7.)*fall;
   }
   // Facets on the twins' real double star barrette.
   float enamel=1.-smoothstep(.17,.51,abs(k-20.));
   if(enamel>.001){
    vec3 opal=mix(lamp,ice,.617+.283*sin(t*2.673));
    color=mix(color,.69*opal+.31*C.rgb+.349*vec3(1.,.747,.339),.823*enamel);
   }
   return vec4(color,.062+.133*player);
 }
`

// Only tag discontinuities produce the illuminated contour. Heel,
// fingers and the undercut between the elbow and waist remain hollow.
export const gildEdge=`
 uniform float shell;
 uniform vec4 themes,cue;
 float bodyMask(float code){return 1.-smoothstep(.494,.993,code);}
 vec3 aurora(float alpha,float phase){
  if(alpha<.1285)return mix(vec3(.284,.713,1.),vec3(.871,.81,1.),phase);
  if(alpha<.2615)return mix(vec3(.104,.811,1.),vec3(1.,.196,.823),phase);
  if(alpha<.3945)return mix(vec3(1.,.391,.08),vec3(1.,.89,.411),phase);
  return mix(vec3(.029,.923,.882),vec3(.716,1.,.658),phase);
 }
 vec3 brush(vec3 col,vec2 uv,float center,float innerDepth,float sub){
  if(shell<.5)return col;
  float mask=bodyMask(center);
  float colorID=center;
  float horizontal=uv.x*138.-uv.y*31.;
  float shine=.5+.5*sin(41.*uv.x+24.*uv.y-2.31*clock+1.63*cos(7.1*uv.y+clock));
  float subline=.5+.5*sin(horizontal+clock*3.11);
  float W=1.22+.469*shine;
  vec2 xy=pixel*W;
  float feather=0.,off=0.,core=0.,area=0.,inner=0.;
  vec2 grad=vec2(0.);
  for(int j=0;j<8;j++){
   float angle=float(j)*.785398;
   vec2 d=vec2(cos(angle),sin(angle));
   float other=texture2D(raw,uv+d*xy).a;
   colorID=min(colorID,other);
   float s=bodyMask(other);
   float change=abs(s-mask);
   grad+=d*(mask-s)*.423;
   core=max(change,core);area+=s*.125;
   inner=max(inner,mask*s*smoothstep(.071,.131,abs(center-other)));
   float edge=texture2D(raw,uv+d*pixel*3.569).a;
   feather+=bodyMask(edge)*.125;
  }
  float inside=smoothstep(.72,.95,area);
  if(mask<=.002&&area<.002&&feather<.002)return col;
  float halo=feather*(1.-mask)+(1.-feather)*mask;
  float middle=.57+.43*sin(29.43*uv.x+17.83*uv.y+clock*2.83);
  vec3 light=aurora(colorID,shine),white=mix(light,vec3(1.),.77);
  float directional=dot(vec2(.58,.72),grad);
  float sweep=.49+.39*directional+.154*subline;
  float pen=smoothstep(.08,.581,core)*(.552+.258*shine+.168*subline);
  float rim=clamp(pen*(.566+.496*sweep),0.,1.);
  float innerLine=max(.752*inner,mask*innerDepth*.61)*inside;
  vec3 hot=mix(light,white,.42+.414*smoothstep(.43,.95,sweep));
  vec3 result=mix(col,hot,rim);
  result+=light*halo*(.33+.25*middle);
  result+=mix(light,white,.271)*innerLine*(.52+.18*sub);
  float design=colorID<.1285?themes.x:colorID<.2615?themes.y:colorID<.3945?themes.z:themes.w;
  if(design>4.5&&design<5.5){
    float draw=clamp(core*.61+innerLine*.426+halo*.42,0.,1.);
    result+=light*draw*(.26+.16*shine);
    result+=white*.614*rim;
  }else if(design>6.5){
    result=mix(result,vec3(.141,.046,.193)+.32*light,rim*.798);
  }else if(design>1.5&&design<2.5){
    result=mix(result,col,.201+.217*cue.x);
  }else if(design>2.5&&design<3.5){
    result=mix(result,mix(vec3(1.,.846,.471),light,.371),rim*.39);
  }
  return result;
 }
`