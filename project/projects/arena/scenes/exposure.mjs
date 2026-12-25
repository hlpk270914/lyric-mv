// Full-frame exposures. Texture coordinates on faces, scenery and hands are
// invariant. All changing values here describe illumination, ink or projection
// of rays. Absolute sampling also works for the clean inspection renders.
import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {replies} from './marginalia.mjs'
import {correspondence} from './correspondence.mjs'
import {stand,operate,duetMask} from './rostrum.mjs'
import {horizon} from './nocturne.mjs'
const vtx=`varying vec2 paperUV;
void main(){
 paperUV=vec2(uv.x,1.-uv.y);
 gl_Position=vec4(position.xy,0.,1.);
}`
const frag=`varying vec2 paperUV;
uniform sampler2D art,base,cutout;
uniform vec4 glass;
uniform vec2 parallax;
uniform float t,u,h,accent,grow,bud,key,feel;
uniform int mode;
${horizon}
float sq(float x){return x*x;}
float soft(float x){return exp(-x*x);}
float rng(vec2 a){
 vec3 p=fract(a.xyx*vec3(.1031,.1030,.0973));
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float silk(vec2 q){
 vec2 p=floor(q),f=fract(q);
 f=f*f*(3.-2.*f);
 return mix(mix(rng(p),rng(p+vec2(1,0)),f.x),mix(rng(p+vec2(0,1)),rng(p+vec2(1,1)),f.x),f.y);
}

// Project onto the branch itself. The nearest arclength is the exposure
// clock of the material and is independent of the world-space pan.
vec3 measure(vec2 p,vec2 a,vec2 b,float t0,float t1,float w0,float w1){
 vec2 axis=b-a;
 float f=clamp(dot(p-a,axis)/dot(axis,axis),0.,1.);
 vec2 d=p-(a+axis*f);
 float w=mix(w0,w1,f);
 return vec3(length(d)/w,mix(t0,t1,f),(axis.x*d.y-axis.y*d.x)/(length(axis)*w));
}
vec3 best(vec3 a,vec3 b){return a.x<b.x?a:b;}
vec3 clearGlass(vec3 raw,vec3 sky,float lum){
 float strength=max(raw.r,max(raw.g,raw.b));
 float bridge=smoothstep(.28,.859,lum);
 vec3 transparent=sky*vec3(.855,.897,.966)+vec3(.023,.016,.057);
 float brightness=.69*lum+.31*strength;
 vec3 ice=vec3(.79,.907,1.05)*brightness;
 vec3 surface=mix(transparent,ice,smoothstep(.18,.828,lum));
 float edge=smoothstep(.525,.983,lum);
 float rim=smoothstep(.48,.98,strength)*smoothstep(.37,.67,lum);
 return surface+vec3(.175,.133,.09)*edge+.052*rim*vec3(.749,.94,1.);
}
float lightness(vec3 a){return dot(a,vec3(.241,.663,.096));}
vec3 prism(float u){return .56+.43*cos(6.283185*(vec3(.0,.15,.43)-u));}
void main(){
 vec2 paperSize=vec2(1672.,941.);
 vec2 delta=(paperUV-.5)*paperSize;
 float ax=cos(glass.z),ay=sin(glass.z);
 vec2 p=.5*paperSize+glass.xy+mat2(ax,-ay,ay,ax)*delta/glass.w;
 vec2 page=p/paperSize;
 vec2 uv=vec2(page.x,1.-page.y);
 vec3 a=texture2D(art,uv).rgb,c=a;
 float l=lightness(a);
 float grain=(rng(floor(p*1.31))-.5)*.013;
 float vign=dot(paperUV-.5,paperUV-.5);
 float edge=1.-vign*.22;
 if(mode==6){
  float lake=smoothstep(636.,705.,p.y);
  vec2 q=vec2(p.x*.031,p.y*.31)+vec2(t*.61,t*1.178);
  float crest=silk(q*vec2(.352,.93))+silk(q*vec2(.517,.417)-1.682*t);
  float shaft=soft((p.x-855.)/447.);
  vec2 wave=vec2(silk(p*vec2(.0027,.084)+t*.92)-.5,crest-1.);
  c=mix(c,texture2D(art,uv+wave*vec2(.0028,.0082)).rgb,lake*.81);
  float gentle=.27+.731*smoothstep(0.,1.95,t);
  c*=mix(vec3(.63,.64,.814),vec3(.966,.97,.99),gentle);
  c+=lake*shaft*vec3(.51,.29,.116)*smoothstep(.97,1.953,crest);
  c+=vec3(1.,.67,.38)*.167*shaft*soft((p.y-384.)/181.)*soft(h/.421);
  c+=.085*soft((p.y-467.)/353.)*vec3(.92,.658,.43)*pow(silk(vec2(p.x*.013+p.y*.00476+t*.343,t*.06)),3.);
  c*=1.-.194*smoothstep(644.,842.,p.y);
 }else if(mode==7){
  vec2 q=p-vec2(729.,647.);
  float sky=soft((p.x-348.)/475.)*soft((p.y-233.)/313.);
  float cloud=pow(silk(vec2((p.x+p.y*.241)*.007+t*.38,.09)),3.);
  float d=soft((p.x-431.)/342.)*soft((p.y-528.)/201.);
  float s=smoothstep(1.76,3.55,t);
  float a0=soft((t-1.61)/.484);
  float a1=soft(h/.367);
  float face=soft((p.x-987.)/169.)*soft((p.y-298.)/129.);
  c*=1.-.23*sky-.16*(1.-s)*(1.-face*.48);
  c+=sky*vec3(.051,.043,.147)*cloud;
  c+=vec3(.036,.128,.237)*d*a0;
  c+=vec3(.196,.112,.052)*(a1+.231*s)*soft(length(q*vec2(.912,1.4))/318.);
  c+=vec3(.139,.079,.037)*face*(.473*a0+.81*a1+.23*s);
  float shaft=pow(silk(vec2(.009*(p.x+.87*p.y)+.377*t,.349)),3.);
  c+=vec3(.123,.083,.057)*soft((p.x-1296.)/813.)*shaft;
  c+=vec3(.073,.049,.031)*soft((length(q)-237.*(h+.224))/93.)*smoothstep(.47,.87,l);
 }else if(mode==8){
  float wave=soft((t-1.277)/.43);
  float blink=soft(h/.277)+.17*accent;
  vec2 q=p-vec2(1165.,407.);
  float y=length(q*vec2(.51,1.06));
  float ring=soft((y-147.+21.*sin(t*1.77))/113.);
  float light=soft(length(q)/545.);
  float pupil=soft((p.x-579.)/196.)*soft((p.y-276.)/93.);
  float hands=soft((p.x-728.)/113.)*soft((p.y-443.)/83.);
  float brush=soft((p.x-418.-p.y*.22)/181.);
  c*=.924+.077*smoothstep(.13,1.82,t);
  c+=vec3(.08,.17,.23)*hands*(wave+.44*blink);
  c+=vec3(.062,.134,.111)*pupil*(blink+wave*.34);
  c+=vec3(.044,.12,.151)*light*(ring*smoothstep(.58,2.51,t)*.611+blink*.482);
  c+=vec3(.062,.122,.143)*brush*smoothstep(.32,.89,l)*soft((p.y-p.x*.38-t*172.+452.)/133.);
 }else if(mode==9){
  float light=soft((p.x-368.)/634.);
  float dim=soft(h/.546);
  float pool=smoothstep(770.,793.,p.y);
  float middle=soft((p.x-846.)/194.)*smoothstep(452.,480.,p.y);
  float spare=max(pool,middle);
  vec2 q=(p-vec2(833.,602.))*vec2(1.,4.81);
  float ring=length(q)-h*437.;
  float r=soft(ring/217.)*sin(.063*ring+3.183*t);
  vec2 f=vec2(silk(vec2(p.x*.014,p.y*.297)+.658*t)-.5,silk(vec2(p.x*.019,p.y*.323)-.73*t)-.5);
  c=mix(c,texture2D(art,uv+f*vec2(.006,.011)+vec2(0.,.0039*r)).rgb,spare*.894);
  c*=1.-.168*dim-.174*soft((p.x-821.)/347.);
  float shaft=pow(silk(vec2((p.y-p.x*.41)*.013+t*.491,.47)),3.);
  c+=light*shaft*vec3(.204,.126,.071);
  float sunset=soft((p.x-211.)/316.)*soft((p.y-397.)/427.);
  c+=sunset*vec3(.127,.067,.038)*soft((t-.735)/.739);
  float tide=soft((p.x-1434.)/296.)*soft((p.y-451.)/470.);
  c+=tide*vec3(.049,.181,.133)*smoothstep(-.319,1.254,h);
  c+=mix(vec3(.061,.131,.144),vec3(.213,.118,.069),light)*spare*max(r,0.);
 }else if(mode==10){
  float cloud=soft((p.y-517.)/186.)*soft((p.x-861.)/254.);
  vec2 gap=vec2(p.x-846.,p.y-492.);
  float shade=soft((p.x-841.)/434.);
  float hue=smoothstep(351.,1341.,p.x);
  float gold=soft(length(p-vec2(784.,366.))/271.);
  float green=soft(length(p-vec2(876.,371.))/247.);
  float edge=soft(length(p-vec2(1271.,226.))/144.)+soft(length(p-vec2(391.,224.))/133.);
  float open=smoothstep(1.248,2.642,t);
  float wait=soft(h/.341);
  float ink=smoothstep(.196,1.216,h);
  c*=1.-shade*.179-.124*ink*shade;
  c+=vec3(.178,.116,.064)*gold*(.577*soft((t-.61)/.341)+ink);
  c+=vec3(.045,.177,.173)*green*soft((t-1.81)/.489);
  c+=mix(vec3(.237,.128,.064),vec3(.061,.168,.146),hue)*cloud*wait;
  c+=mix(vec3(.139,.049,.021),vec3(.032,.127,.154),hue)*edge*(.51*open+.21*wait);
  c+=.079*vec3(.41,1.,.91)*open*soft((length(gap*vec2(.61,1.))-202.)/99.);
  c+=vec3(.113,.063,.037)*pow(silk(vec2(p.x*.009+p.y*.005+t*.231,.756)),3.)*(1.-hue);
 }else if(mode==11){
  float n=soft(length((p-vec2(927.,541.))*vec2(1.,1.4))/233.);
  float ink=soft(h/.321)+.49*soft((h+.861)/.173);
  float wave=smoothstep(.83,2.43,t);
  float e=soft((p.x-1171.)/253.)*soft((p.y-513.)/219.);
  c*=vec3(.94,.92,.913)-.124*soft((p.x-436.)/466.);
  c+=vec3(.231,.137,.071)*n*ink;
  c+=vec3(.063,.106,.121)*e*(1.-wave);
  c+=vec3(.191,.089,.041)*e*ink;
  float streak=soft((p.x*.62-p.y+437.-t*371.)/213.);
  c+=vec3(.118,.091,.098)*streak*smoothstep(.41,.79,l);
 }else if(mode==12){
  float pass=soft((p.x+p.y*.479-132.-956.*t)/274.);
  float mood=smoothstep(.571,1.789,t),retort=smoothstep(1.473,2.467,t);
  float mask=smoothstep(.256,.79,l);
  float edgeLight=soft((p.x-449.)/484.)+soft((p.x-1521.)/351.);
  c*=mix(vec3(.788,.827,.931),vec3(1.,1.,1.),mood);
  c+=vec3(.123,.079,.031)*pass*mask;
  c+=vec3(.177,.109,.041)*soft(h/.273)*soft((p.x-768.)/283.)*soft((p.y-329.)/223.);
  c+=vec3(.009,.134,.127)*retort*edgeLight;
  c+=vec3(.049,.133,.123)*soft((p.y+.286*p.x-791.*(t-1.398))/163.)*mask*edgeLight*smoothstep(1.073,1.412,t);
 }else if(mode==13){
  vec2 d=p-vec2(1470.,529.);
  float k=smoothstep(-.813,.0,h);
  float pulse=soft(h/.218);
  float prism=smoothstep(-1.,2.,d.y-min(0.,d.x)*(-.677)-max(0.,d.x)*.362);
  float ridge=soft((d.y+.674*d.x)/4.4)*step(d.x,.0);
  float fold=soft((d.x+.272*d.y)/7.4)*step(0.,d.y);
  vec2 q=vec2(.97*d.x+.244*d.y,d.y-.471*d.x);
  float blaze=soft((length(d)-636.*h)/68.)*smoothstep(-.21,.09,h);
  float slant=soft((q.x+511.-421.*(h+.819))/149.);
  float haze=soft(length(d*vec2(1.,1.73))/631.);
  float silkLight=silk(4.+q*vec2(.036,.004)+vec2(-t*.56,t*.91));
  float veins=soft((.53-silkLight)/.072);
  float air=soft((p.x+.516*p.y-68.-1263.*t)/184.);
  c*=vec3(.914,.937,.988)+.062*k;
  c+=vec3(.017,.147,.088)*air*smoothstep(.33,.911,l);
  c+=prism*vec3(.216,.298,.343)*((.21+.4*veins)*(slant+.76*blaze)+.667*(ridge+.69*fold)*k);
  c+=haze*(.092*k+.171*pulse)*vec3(.37,.991,.831);
  c+=vec3(.102,.124,.22)*k*prism*veins*smoothstep(.073,.946,l);
  c+=vec3(.039,.077,.139)*blaze;
  c+=vec3(.218,.193,.414)*soft((p.x-.386*p.y-1679.+751.*(h-.25))/152.)*smoothstep(.32,.913,l)*smoothstep(.07,.46,h);
 }else if(mode==14){
  vec2 d=p-vec2(1341.,418.);
  float r=length(d),edge=soft((p.x+p.y*.41-1349.-1517.*h)/188.);
  float force=smoothstep(-.33,.03,h),pop=soft(h/.154);
  float closed=smoothstep(.237,1.157,h);
  float hollow=1.-smoothstep(0.,192.,r-594.*closed);
  float fall=smoothstep(.546,1.27,h);
  float contact=soft(r/218.);
  float ring=soft((r-866.*h)/67.)*smoothstep(-.07,.03,h);
  vec3 air=c*vec3(.423,.412,.619)+vec3(.03,.03,.08);
  c=mix(c,air,min(1.,.66*fall+closed*hollow*.43));
  c+=vec3(.133,.147,.15)*(edge+.77*pop)*smoothstep(.31,.96,l);
  c+=vec3(.211,.144,.088)*ring;
  c+=vec3(.225,.143,.067)*pop*contact;
  c+=vec3(.118,.036,.074)*force*soft(r/518.)*(1.-fall);
  c+=vec3(.046,.073,.156)*soft((r-594.*closed)/45.)*closed;
  c*=1.-.87*closed*contact;
 }else if(mode==15){
  float hand=soft((p.x-292.)/337.)*soft((p.y-608.)/264.);
  float eye=soft((p.x-1062.)/438.)*soft((p.y-477.)/333.);
  float origin=smoothstep(-1.681,-.684,h);
  float ripple=soft((length(p-vec2(316.,448.))-1661.*h)/131.)*smoothstep(-.03,.07,h);
  float spark=soft(h/.136);
  float shine=soft((p.x+p.y*.773-3.-913.*t)/219.);
  float coat=smoothstep(.147,.487,l);
  c*=vec3(.84,.864,.961)+(.139*origin+.066*spark);
  c+=vec3(.067,.121,.154)*hand*origin*(1.-smoothstep(.21,.612,h));
  c+=vec3(.088,.157,.26)*eye*(.86*shine+.733*spark)*coat;
  c+=vec3(.024,.078,.142)*ripple;
  c+=vec3(.157,.038,.057)*soft((p.x-413.)/583.)*soft((p.y-138.)/285.)*soft((t-.33)/.18);
 }else if(mode==16){
  float eye=soft((p.x-1116.)/142.)*soft((p.y-406.)/83.);
  float light=smoothstep(.26,1.117,t),turn=soft((t-.971)/.193);
  float flash=soft((p.y+.113*p.x-1068.+731.*t)/187.);
  float rim=smoothstep(.51,.993,l)*soft((p.x-1370.)/547.);
  c*=vec3(.881,.901,.945)+.118*light;
  c+=vec3(.065,.132,.216)*flash*(.31+.627*smoothstep(.41,.781,l));
  c+=vec3(.096,.038,.056)*turn*rim;
  c+=vec3(.112,.081,.034)*eye*turn;
 }else if(mode==17){
  float glass=soft((p.x-859.)/149.)*soft((p.y-532.)/121.);
  float paper=soft((p.x-699.)/246.)*soft((p.y-704.)/109.);
  float ask=smoothstep(.104,1.347,t),answer=smoothstep(-.713,.091,h);
  float arrival=soft(h/.187);
  float blue=soft((p.x-.238*p.y-1574.+697.*t)/169.);
  float gold=soft((p.y+.37*p.x-926.+749.*(h-.163))/249.);
  c*=vec3(.82,.849,.934)+vec3(.147,.123,.036)*answer;
  c+=blue*vec3(.081,.108,.201)*smoothstep(.327,.826,l);
  c+=glass*vec3(.071,.139,.208)*ask*(1.-answer);
  c+=paper*vec3(.154,.091,.021)*answer;
  c+=vec3(.211,.121,.018)*gold*answer*smoothstep(.3,.874,l);
  c+=vec3(.107,.084,.029)*arrival*soft((p.x-679.)/483.);
 }else if(mode==18){
  float page=soft((p.x-310.)/322.)*soft((p.y-749.)/173.);
  float flare=soft(h/.157);
  float fly=smoothstep(.07,1.674,t);
  float gold=soft((p.x+.468*p.y-379.-655.*t)/174.);
  float pulse=soft((p.x+.941*p.y-621.-471.*t)/94.);
  float w=smoothstep(.531,.946,l);
  float cold=smoothstep(.093,1.447,h);
  c*=mix(vec3(.821,.866,.916),vec3(1.,.97,.971),fly);
  c+=vec3(.187,.117,.056)*gold*(.31+.69*w);
  c+=vec3(.039,.092,.129)*pulse*w;
  c+=vec3(.044,.082,.144)*page*(.371+.729*flare+.526*fly);
  c+=vec3(.117,.064,.013)*flare*w;
  c*=mix(vec3(1.),vec3(.571,.713,.873),cold);
  c+=vec3(.039,.168,.154)*cold*soft((p.y-911.)/493.)*smoothstep(.38,.96,l);
 }else if(mode==19){
  float rise=smoothstep(.17,2.72,t);
  float plunge=smoothstep(-.36,.43,h);
  float spin=smoothstep(-.09,1.71,h);
  vec2 hand=(p-vec2(376.,493.))/vec2(391.,331.);
  float d=length(hand);
  float light=soft(d*.916)*(.296*rise+.481*plunge+.22*soft(h/.171));
  float crest=soft((d-3.174*spin)/.37);
  vec3 green=vec3(.086,.473,.332);
  float w=smoothstep(.38,.86,l);
  c*=mix(vec3(.916,.836,.924),vec3(.725,.871,.947),rise);
  c+=green*light+c.bgr*light*.186;
  c+=green*(.052+.151*w)*crest*plunge;
  c+=vec3(.141,.154,.067)*w*soft((p.x-.97*p.y-447.+437.*(h-.232))/199.)*rise;
  c*=1.-.264*spin*(1.-w);
  c+=green*spin*soft((p.x-.85*p.y-889.)/336.)*w*.237;
 }else if(mode==20){
  float bite=smoothstep(-.33,1.477,t);
  float close=smoothstep(1.47,2.61,t);
  float radius=106.+142.*bite-142.*close;
  float tilt=.593-.472*bite-.226*close;
  vec2 pos=p-vec2(781.+121.*bite,443.+54.*bite);
  float aspect=length(pos);
  vec2 point=pos*vec2(1.,-1.)/radius;
  float rad=max(length(point),.061);
  vec4 ring=veil(point,tilt,3.933+t,radius*glass.w*1.148);
  float bend=(1.-smoothstep(.91,3.766,rad))*.729;
  float curve=bend/max(.3,rad*rad);
  vec2 field=uv+point*vec2(.153,.219)*curve;
  vec2 stars=clamp(field,vec2(.0),vec2(1.));
  c=texture2D(art,stars).rgb*vec3(.721,.94,.977);
  float polar=atan(point.y,point.x+.0001)*2.;
  float plume=silk(11.*point+vec2(.73*t,.0))*.28+silk(4.*point-.65*t)*.47+silk(1.7*point-t*.294)*.37;
  float rays=pow(clamp(.5+.5*cos(polar+2.76*log(rad)-1.77*plume+.41*t),.0,1.),1.4);
  vec3 haze=mix(vec3(.084,.16,.472),vec3(.037,.637,.491),rays);
  c+=haze*rays*plume*plume*soft((rad-1.37)/1.33)*.8;
  c+=vec3(.533,.417,.244)*(.578-.26*rays)*soft((rad-1.231)/.34);
  vec3 milky=ring.rgb*(.88+.064*accent);
  c=mix(c,vec3(.005,.009,.037),ring.a);
  c+=milky;
  c+=.103*vec3(.421,1.,.792)*soft((p.y-439.+sin(t*.87)*37.)/186.)*soft((rad-1.23)/.47);
  c+=.023*vec3(.092,.144,.23)*plume;

 }else if(mode==21){
  vec2 delta=p-vec2(829.,478.);
  float across=soft((delta.x+.216*delta.y)/353.);
  float crossed=smoothstep(-.04,1.843,t);
  c*=mix(vec3(.813,.714,.787),vec3(.63,.742,.857),crossed);
  vec3 signet=vec3(.103,.581,.396);
  vec3 amber=vec3(.788,.312,.071);
  float a=smoothstep(.284,.83,l);
  float line=soft((p.y+128.*sin(p.x*.0055-2.15*t)-413.)/129.);
  float advance=soft((p.x-143.-932.*t)/226.);
  float back=soft((p.x-1633.+911.*(t-.54))/264.);
  c+=across*(.092+.213*a)*mix(amber,signet,crossed)+.237*line*a*mix(amber,signet,crossed);
  c+=(.081+.224*a)*(advance*amber+back*signet);
  c+=soft((delta.y+41.)/289.)*(1.-smoothstep(.218,.892,abs(delta.x)/655.))*.033;
  
 }else if(mode==22){
  float o=soft((p.x-1233.)/301.)*soft((p.y-631.)/178.);
  float cold=smoothstep(.41,2.617,t);
  float dim=smoothstep(.16,1.633,h);
  float beam=soft((p.x+.579*p.y-2287.+541.*t)/271.);
  float lobe=smoothstep(.412,.831,l);
  c*=mix(vec3(.856,.863,.966),vec3(.763,.834,.979),cold);
  c+=vec3(.084,.283,.278)*lobe*beam;
  c+=vec3(.369,.217,.079)*o*(.21+cold*.41+.371*soft(h/.237));
  c+=vec3(.047,.082,.126)*(lobe+.149)*soft((p.y-717.+128.*t)/137.);
  c*=1.-dim*vec3(.216,.174,.143);
  c+=dim*o*vec3(.019,.064,.097);
  c+=.184*dim*vec3(.123,.253,.439)*lobe;
 }else if(mode==23){
  vec2 q=p-vec2(836.,449.);
  float r=length(q);
  float theta=atan(q.y,q.x+.001);
  float pull=smoothstep(-.31,1.236,t);
  float pounce=smoothstep(.723,1.491,t);
  float mag=.086+.937*pull;
  float band=1.-smoothstep(.0,671.,r);
  float tint=silk(p*.019-.851*t);
  float tendril=max(.0,r-23.)*band;
  float ang=band*mag*1.136;
  vec2 twist=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*q;
  vec2 look=twist*(1.+mag*1.818*band);
  vec2 coords=(look+vec2(836.,449.))/paperSize;
  vec3 portal=texture2D(art,vec2(coords.x,1.-coords.y)).rgb;
  vec3 ruins=texture2D(base,uv).rgb;
  float gap=smoothstep(.139,.911,pull+.23*tint+.103*sin(theta*3.)-.00011*r);
  vec2 deep=(p-vec2(836.,449.))*vec2(1.,-1.);
  float size=18.+101.*pull-113.*pounce;
  vec4 lens=veil(deep/size,.64-.724*pull,t+18.572,1.22*size);
  float core=soft(r/146.);
  float outwards=soft((r-54.-741.*pounce)/66.);
  c=mix(portal*vec3(.635,.66,.847),ruins*.916,gap);
  c=mix(c,vec3(.005,.007,.039),lens.a);
  c+=lens.rgb*(1.-.51*pounce);
  c+=.427*vec3(.391,.887,.819)*core*soft((t-1.22)/.21);
  c+=.237*vec3(.731,.891,1.)*outwards*tint*pounce;
 }else if(mode==24){
  float open=smoothstep(.193,1.787,t);
  float bloom=smoothstep(-.531,.183,h);
  float peak=soft(h/.291);
  float w=smoothstep(.319,.834,l);
  float hand=soft((p.x-431.)/357.)*soft((p.y-612.)/261.);
  float air=soft((p.x-634.)/673.)*soft((p.y-466.)/564.);
  float crest=soft((p.x-.8*p.y-1196.+697.*t)/146.);
  c*=mix(vec3(.764,.824,.918),vec3(.827,.927,1.),open);
  c+=mix(vec3(.147,.276,.527),vec3(.038,.531,.343),bloom)*((.17+.274*open+.214*peak)*hand+.219*air*w);
  c+=vec3(.121,.136,.048)*crest*w;
  c+=vec3(.091,.061,.044)*w*soft((p.x-2.21*p.y-371.+867.*h)/196.)*bloom;
  c+=vec3(.053,.086,.104)*w*peak;
 }else if(mode==25){
  float w=smoothstep(.37,.922,l);
  float green=soft((p.x-.77*p.y-651.+624.*h)/176.);
  float edge=soft((p.x-843.)/513.)*soft((p.y-374.)/336.);
  float warm=smoothstep(-.722,1.136,h);
  c*=mix(vec3(.779,.769,.946),vec3(.926,.917,.976),warm);
  c+=vec3(.157,.102,.046)*warm*w;
  c+=vec3(.074,.284,.264)*green*(.313+.61*w)*edge;
  c+=vec3(.099,.137,.212)*edge*w*soft((h-.19)/.33);
  c*=1.-vec3(.216,.127,.081)*smoothstep(.81,1.59,h);
 }else if(mode==26){
  float exit=smoothstep(.01,1.661,t);
  float rise=smoothstep(1.292,2.613,t);
  float pulse=soft((t-1.659)/.316);
  float pen=soft((p.y-850.)/223.)*soft((p.x-836.)/416.);
  float w=smoothstep(.347,.921,l);
  float veil=soft((p.y-896.*exit-111.)/147.);
  c*=mix(vec3(.813,.793,.836),vec3(.427,.471,.641),exit);
  c+=vec3(.19,.071,.03)*veil*w;
  c+=vec3(.231,.097,.051)*pen*(.37+.43*exit+.33*pulse);
  c+=vec3(.024,.153,.146)*w*soft((p.y-932.+664.*rise)/246.)*rise;
  c+=vec3(.047,.021,.019)*w*pulse;
 }else if(mode==27){
  float band=soft((p.x+p.y*.742-456.-367.*t)/404.);
  float spot=soft((p.x-989.)/838.)*soft((p.y-451.)/479.);
  float silver=smoothstep(1.711,2.843,t);
  float glow=smoothstep(-.293,.247,t);
  c*=vec3(.917,.841,.863)-vec3(.141,.052,.061)*silver;
  c*=mix(.731,1.,glow);
  c+=vec3(.131,.169,.134)*spot;
  c+=vec3(.111,.104,.092)*band;
  c*=1.-vec3(.094,.144,.141)*soft((p.x+p.y*.779-263.)/271.);
 }else if(mode==28){
  float warm=soft((p.x+.68*p.y-1591.+214.*t)/466.);
  float luster=smoothstep(.413,.873,l);
  float mist=soft((p.x-.61*p.y-344.-116.*t)/279.);
  float fill=soft(h/.761);
  vec3 tea=vec3(1.031,.847,.796)*l;
  c=mix(c,tea,.526-.221*smoothstep(.131,3.81,t));
  c*=vec3(.923,.883,.913);
  c+=warm*(.051+.137*luster)*vec3(.47,1.,.937);
  c+=vec3(.151,.114,.063)*luster*(mist+fill*.571);
  c+=vec3(.061,.042,.051)*soft((p.y-331.)/521.);
  c*=1.-vec3(.171,.133,.068)*smoothstep(.32,2.51,h);
 }else if(mode==29){
  // The film's written opening. The irregular ink front is sampled
  // from the folds, so it crosses the paper before entering the sky.
  vec2 q=p-vec2(836.,443.);
  float z=length(q);
  float k=atan(q.y,q.x);
  float age=t-2.4;
  float answer=t-6.808;
  float wait=smoothstep(4.67,5.51,t)*(1.-smoothstep(6.81,7.79,t));
  float crease=smoothstep(1.44,2.423,t);
  float seal=smoothstep(2.2,3.961,t);
  float gold=soft(age/.284);
  float green=smoothstep(-.014,1.326,answer);
  float white=soft((answer-1.103)/.631);
  float R=144.+209.*smoothstep(2.37,4.087,t)-53.*smoothstep(4.14,5.697,t)+147.*smoothstep(7.806,9.336,t);
  vec2 d=abs(q);
  float full=pow(pow(d.x/R,.666666)+pow(d.y/R,.666666),1.5)-1.;
  float innerArc=soft(full/.191);
  float ni=silk(p*.00931+t*.137)-.5;
  float noise=.62*ni+.24*(silk(.0331*p)-.5)+.14*(silk(.121*p-t*.6)-.5);
  float ridge=sin(k*4.);
  float city=smoothstep(816.,833.,p.y);
  vec2 drift=vec2(silk(p*vec2(.033,.23)+t)-.5,silk(p*vec2(.009,.19)-t*.861)-.5);
  c=mix(c,texture2D(art,uv+vec2(.004,.008)*drift).rgb,city*.787);
  float pool=soft((p.x-836.+111.*drift.x)/127.);
  float backlit=soft((p.x-836.)/555.)*soft((p.y-416.)/563.);
  c*=mix(vec3(.821,.85,.962),vec3(.516,.557,.71),seal);
  c*=1.-.341*wait;
  // Travelling light along the real horizon and through every facet.
  vec3 light=mix(vec3(1.,.452,.14),vec3(.126,.961,.729),green);
  c+=light*(.12*seal+.31*gold+.214*white)*pool*city*(.77+.581*drift.y);
  c+=vec3(.58,.331,.174)*backlit*(.171+.19*crease+.359*gold)*(1.-seal);
  float r=abs(d.x-d.y)+.05;
  float slide=soft((z-94.-(age+.191)*469.+47.*noise)/173.);
  c+=vec3(1.,.671,.243)*exp(-r*.037)*slide*.179;
  float spread=smoothstep(.0,1.,.814*age+.289);
  float optic=soft((full+.091*noise)/.65);
  c+=light*optic*(.181+.242*white+.35*noise)*seal;
  if(t>2.186){
   float w=smoothstep(2.168,3.097,t);
   float ink=1.-smoothstep(-.064,.184,full+.191*noise+.016*ridge-1.33*w+1.21);
   float phase=(.5+.5*cos(k*8.+.67*t+5.4*ni));
   float scale=1.43+.51*green;
   vec2 inside=(q*vec2(.87,-1.287)+vec2(28.*sin(.4*t),72.*cos(.32*t)))*scale;
   vec3 remote=texture2D(base,clamp(.5+inside/paperSize,.0,1.)).rgb;
   vec3 hidden=remote*mix(vec3(.893,.701,.901),vec3(.601,1.018,1.023),green);
   hidden+=vec3(.023,.166,.144)*(.573+noise)*green;
   hidden*=mix(.523,1.581,green);
   c=mix(c,hidden,ink*seal);
   float response=.5+.5*cos(13.*green+z*.017+5.11*noise-.27*t+5.*k);
   float ray=pow(max(0.,response),3.51)*pow(phase,4.2)*soft(z/463.);
   c+=light*ray*(.304+.389*white)*seal;
   // The missing quarter is intentionally dark until the reply.
   float silence=smoothstep(-16.,18.,q.x-d.y);
   float shadow=1.-silence*(1.-green);
   float arrival=smoothstep(2.23,4.63,t);
   c+=vec3(1.,.47,.09)*innerArc*arrival*shadow*(.121+.182*phase)*(.664+noise)*(1.-silence*green);
   c+=vec3(.086,.984,.803)*innerArc*green*silence*(.473+.19*phase+.342*noise);
   c+=vec3(.124,.269,.183)*white*soft((z-R*.88)/393.)*(.54+noise);
   float ridge2=soft((full-.056-.154*noise)/.146);
   c+=mix(vec3(.468,.318,.567),light,.51)*ridge2*shadow*.19*arrival;
  }
  c+=light*(.23*gold+.076*white)*backlit;
 }else if(mode==30){
  vec2 eye=(p-vec2(935.,341.))/vec2(71.,92.);
  float gaze=soft(length(eye));
  float ray=soft((p.x-.72*p.y-417.-336.*t)/408.);
  float warm=smoothstep(-1.16,.723,h);
  float peak=soft(h/.47);
  float finger=soft((p.x-.413*p.y-113.-517.*t)/163.);
  float rim=smoothstep(.412,.841,l);
  float shadow=soft((p.y-506.)/213.)*soft((p.x-316.)/357.);
  c*=mix(vec3(.616,.774,.861),vec3(.992,.943,.981),warm);
  c+=vec3(.043,.143,.131)*rim*(.82*ray+.419*finger);
  c+=vec3(.174,.137,.053)*warm*(rim*.268+.634*gaze);
  c+=vec3(.051,.216,.163)*gaze*(.264+.426*peak);
  c*=1.-.217*shadow;
  c*=1.-vec3(.183,.062,.097)*smoothstep(2.46,3.75,h);
 }else if(mode==31){
  // The boughs begin at the centre of her diamond, then follow
  // the topology of a single painted tree, behind the hand.
  float cs=cos(.327),sn=sin(.327);
  vec2 q=mat2(cs,-sn,sn,cs)*(p-vec2(1012.,174.))/.821;
  vec2 pic=(vec2(294.,433.)+q)/paperSize;
  vec3 paint=texture2D(base,vec2(pic.x,1.-pic.y)).rgb;
  float margin=smoothstep(.0,.074,min(pic.x,pic.y))*(1.-smoothstep(.773,.872,pic.y));
  float contrast=lightness(paint);
  float sky=smoothstep(.041,.148,c.b-c.r)*(1.-smoothstep(.218,.563,l));
  float lift=soft((p.x-1018.)/278.)*soft((p.y-229.)/166.);
  float mask=smoothstep(679.,822.,p.x)*smoothstep(318.-p.y*.096,370.-p.y*.096,p.x);
  mask*=smoothstep(mix(733.,932.,smoothstep(151.,321.,p.y)),mix(778.,976.,smoothstep(151.,321.,p.y)),p.x);
  float w=smoothstep(.12,.662,contrast);
  float gap=abs(q.y+.1*q.x);
  float turbulence=(silk(q*.021)-.5)*97.+(silk(.053*q)-.5)*57.;
  float birth=h+.223;
  float d=length(q*vec2(1.,1.354))+.61*max(0.,gap-84.)-turbulence;
  float front=birth*978.-d;
  float sprout=smoothstep(-43.,64.,front);
  float glint=soft(front/73.);
  float peak=soft(h/.247);
  float adv=soft((d-(h-.279)*1311.)/184.);
  float grainy=.5+.5*cos(37.*t+q.y*.426+q.x*.114);
  float tip=smoothstep(.153,.54,contrast)*(1.-smoothstep(.86,.951,pic.x));
  float b=smoothstep(.02,.339,t);
  c*=mix(vec3(.641,.722,.911),vec3(.964,.932,.992),smoothstep(.03,1.46,t));
  c+=vec3(.139,.148,.171)*(.397+.387*peak)*lift;
  c+=vec3(.081,.149,.21)*peak*smoothstep(.331,.77,l);
  c+=vec3(.141,.042,.016)*smoothstep(.473,.888,l)*soft((p.x+.76*p.y-1312.+738.*t)/211.);
  c+=mask*margin*sky*(.744+.671*w)*sprout*(.219+1.057*w)*max(vec3(.0),paint-vec3(.027,.05,.144))*.793;
  c+=mask*margin*sky*vec3(.63,.87,1.)*((.467*glint+.316*adv)*tip+.063*glint+.051*sprout*w*grainy);
  c+=vec3(.091,.183,.241)*soft((h-.446)/.643)*mask*sky*lift;
 }else if(mode==32){
  float blue=soft((p.x+.731*p.y+211.-1736.*t)/259.);
  float amber=soft((p.x+.573*p.y-1751.+1207.*t)/527.);
  float gloss=smoothstep(.621,.907,l);
  float glare=soft((p.x-876.)/199.)*soft((p.y-476.)/129.);
  float peach=soft((p.x-984.)/318.)*soft((p.y-539.)/261.);
  float ion=smoothstep(.046,.157,a.b-a.r);
  float fl=pow(silk(vec2((p.x-.652*p.y)*.014+t*.85,t*.276)),3.);
  c*=mix(vec3(.774,.751,.952),vec3(.947,1.,1.),smoothstep(-.267,.379,t));
  c+=blue*vec3(.063,.117,.239)*(.07+.819*gloss+.411*ion);
  c+=vec3(.28,.076,.171)*amber*(.536*ion+.173*gloss);
  c+=vec3(.174,.097,.059)*soft((t-.241)/.221)*(.241*peach+.313*gloss);
  c+=vec3(.063,.213,.221)*fl*ion;
  c+=glare*vec3(.117,.093,.052)*smoothstep(.61,.91,l)*soft((t-.243)/.189);
  c*=1.-.217*smoothstep(.767,1.173,t);
 }else if(mode==33){
  // The same four streams are stated twice. First as filaments falling
  // inwards, then as four columns of light travelling out through paint.
  vec2 q=p-vec2(834.,464.);
  vec3 night=texture2D(base,uv).rgb;
  float d=length(q);
  float th=atan(q.y,q.x);
  float b=t-4.092;
  float pulse=soft((t-1.708)/.218);
  float drawing=smoothstep(-.36,1.721,t);
  float dim=smoothstep(1.664,2.759,t);
  float flicker=soft((t-2.503)/.243);
  float quiet=1.-smoothstep(2.352,2.793,t);
  float touch=smoothstep(3.931,4.106,t);
  float push=smoothstep(-.06,1.707,b);
  
  float tex=silk((p+64.*vec2(cos(th+t),sin(th+t)))*.0146);
  float detail=silk(q*.03385+vec2(t*.386,.02));
  float threshold=smoothstep(.21,.589,l+.089*detail);
  float haze=soft(d/312.);
  vec2 surf=q*vec2(.357,1.);
  float moon=soft(length(surf-vec2(3.,355.))/47.);
  night=night*mix(vec3(.919,.967,1.116),vec3(.281,.277,.468),dim);
  float nightlight=smoothstep(750.,913.,p.y)*soft((q.x+.53*q.y-195.)/345.);
  night+=vec3(.3,.317,.44)*nightlight*pow(silk(p*vec2(.037,.423)+vec2(.38*t,-.61*t)),3.)*(.38+.51*drawing)*quiet;
  float farShock=soft((d-(1.65-t)*553.)/206.)+.72*soft((d-(2.788-t)*864.)/151.);
  float initial=quiet*(1.-smoothstep(.041,1.618,t));
  float striae=smoothstep(.349,.82,l)*(.25+.75*tex);
  float hunger=1.-smoothstep(mix(908.,0.,dim)-163.,mix(908.,0.,dim)+115.,d-87.*(tex-.5));
  night+=max(a-.157,vec3(0.))*(.072+.247*initial+.487*farShock)*striae*hunger*quiet;
  night+=vec3(.06,.095,.164)*farShock*(.684*detail+.439*threshold)*quiet;
  night+=vec3(.241,.178,.335)*haze*quiet*(pulse+.349*flicker);
  night+=vec3(.313,.167,.158)*moon*(.71*farShock+.231*quiet);
  float gleam=soft((b-.047)/.162);
  float first=mix(0.,1167.,1.-pow(1.-smoothstep(-.114,1.506,b),2.74));
  float jitter=36.*sin(4.*th-.012*d-1.29*t)+75.*(tex-.547)+39.*(detail-.5);
  float f=first-d+jitter*smoothstep(34.,283.,d);
  float light=smoothstep(-41.,97.,f+118.*striae)*touch;
  float lip=soft(f/122.)*touch;
  float echo=soft((d-817.*(b-.368)+jitter*.73)/133.)*push;
  float after=soft((d-962.*(b-1.25)+jitter)/184.);
  float stellar=pow(.5+.5*sin(17.*th+cos(th*19.)*2.31-.021*d+.713*t),9.);
  float streak=pow(.5+.5*cos(27.*th+.031*d+sin(th*4.+.17*t)*11.),13.);
  float cusp=(pow(abs(q.x),.667)+pow(abs(q.y),.667));
  float center=1.-smoothstep(16.2,18.7,cusp);
  vec3 tint=mix(vec3(.47,.76,1.),vec3(1.,.62,.34),smoothstep(-177.,106.,q.x-q.y*.936));
  float shade=1.-.137*smoothstep(451.,933.,d);
  vec3 blue=a*mix(.841,1.,light)*shade;
  blue+=a*threshold*(.217*lip+.049*echo+.143*after+.094*tex);
  blue+=tint*(.229*lip+.183*echo+.083*after)*(.191+.76*stellar+.541*streak);
  blue+=vec3(.051,.096,.142)*soft((d-189.)/287.)*sin(4.*th-2.1*t+.031*d)*(.41+.39*push);
  blue+=vec3(.066,.104,.129)*center*max(0.,1.-push);
  c=mix(night,blue,light);
  c+=vec3(.271,.363,.417)*lip*(.238+.619*threshold);
  c+=vec3(.97,.77,.51)*gleam*soft(d/317.)*(.353+.496*stellar+.327*streak)*(1.-.759*center);
  c+=vec3(.26,.153,.073)*soft((t-2.678)/.106)*soft(d/172.);
  c+=vec3(.09,.18,.19)*soft((t-4.039)/.16)*soft(d/84.);
 }else if(mode==34){
  vec2 d=p-vec2(783.,839.);
  float shine=soft(h/.216)+.346*soft((t-.414)/.43);
  float dawn=soft(length(d*vec2(.91,.737))/311.);
  float screen=soft((p.x-773.)/233.)*soft((p.y-182.)/159.);
  float leftward=soft((p.x+p.y*.681-1226.+687.*t)/216.);
  float rightward=soft((p.x-p.y*.601-122.+437.*(1.727-t))/238.);
  float gold=soft((p.x-494.)/169.)*soft((p.y-534.)/117.);
  float green=soft((p.x-1082.)/157.)*soft((p.y-416.)/111.);
  float jewelled=smoothstep(.523,.911,l);
  float thread=silk(vec2(p.x*.014-p.y*.0116+.471*t,.327*t));
  float shadow=soft((t-.116)/.817);
  c*=mix(vec3(.772,.736,.874),vec3(.971,.981,1.),smoothstep(-.34,1.547,t));
  c+=vec3(.031,.021,.091)*shadow*smoothstep(.139,.596,1.-l);
  c+=vec3(.102,.067,.045)*leftward*jewelled;
  c+=vec3(.086,.113,.095)*rightward*jewelled;
  c+=vec3(.081,.056,.021)*gold*soft((t-1.624)/.267);
  c+=vec3(.053,.091,.079)*green*soft((t-1.857)/.313);
  c+=vec3(.127,.081,.051)*dawn*(.273+.311*thread+.539*shine);
  c*=1.-.172*soft(length((p-vec2(759.,653.))*vec2(.63,1.))/179.)*soft((h+.132)/.841);
  c+=vec3(.076,.059,.034)*pow(thread,4.)*smoothstep(.53,.896,l);
  c*=1.-.23*screen*smoothstep(.271,.812,t)*(1.-smoothstep(3.31,3.922,t));
  c*=1.-.099*smoothstep(3.493,4.317,t);
 }else if(mode==35){
  vec2 q=vec2(p.x-947.,p.y-329.);
  float dist=length(q);
  float awake=smoothstep(-.33,1.764,t);
  float music=soft(h/.311);
  float page=soft((p.y-511.)/144.)*soft((p.x-814.)/677.);
  float sky=1.-smoothstep(331.,393.,p.y);
  float lamps=soft(length(q*vec2(.38,1.))/96.);
  float throwLight=soft((p.x-197.)/643.);
  float d=p.y-p.x*.541;
  float w=pow(silk(vec2(.009*d-.092*t,.31)),3.);
  float shake=soft((t-2.016)/.324);
  float shadow=soft((p.x-1311.)/384.)*soft((p.y-492.)/116.);
  float fibres=pow(silk(vec2((p.y-p.x*.432-t*21.)*.022,.017)),2.);
  float ray=soft((p.y-33.-.27*p.x)/241.)*throwLight;
  float glaze=pow(smoothstep(.44,.899,l),2.);
  float castLight=soft((p.y-.48*p.x+149.-191.*t)/156.);
  float warm=smoothstep(2.081,4.349,t);
  c*=mix(vec3(.571,.684,.911),vec3(.984,.966,.977),awake);
  c*=1.-.129*page-.047*shadow;
  c+=vec3(.211,.123,.062)*lamps*(.143+.334*warm);
  c+=vec3(.116,.086,.054)*castLight*(.432+.473*glaze);
  c+=vec3(.124,.081,.032)*ray*(.374+.431*w+.718*fibres);
  c+=vec3(.115,.08,.047)*soft(dist/313.)*music;
  c+=vec3(.093,.141,.149)*soft((dist-347.*(t-.351))/113.)*sky*.551;
  c+=vec3(.061,.071,.114)*shadow*shake;
  float credits=smoothstep(3.393,5.256,t);
  c*=1.-credits*.581*smoothstep(486.,841.,p.y);
  c*=1.-.127*smoothstep(4.871,6.316,t);
  c+=vec3(.086,.093,.163)*sky*soft((t-5.344)/1.27);
 }else if(mode>=36 && mode<=41){
  // The six held drawings share the same exposure stock. Only painted
  // surfaces touched by the energy of the second person receive bounce.
  float edgeInk=smoothstep(.47,.93,l);
  float shine=smoothstep(.76,.96,l);
  float air=silk((p+vec2(t*71.,t*27.))*.0064);
  float pass=soft((p.x+.45*p.y-2401.*u)/164.);
  c*=vec3(.926,.922,.983)+.039*edgeInk;
  c+=vec3(.09,.069,.043)*(shine*pass*(.73+.42*air));
  if(mode==36){
   float touch=soft((t-.56)/.22);
   float book=soft((t-1.72)/.46);
   float stroke=soft((p.x-440.-273.*t-.49*(p.y-576.))/147.);
   c+=vec3(.136,.048,.165)*soft(length(p-vec2(865.,575.))/233.)*(.46+touch);
   c+=vec3(.107,.134,.217)*soft(length(p-vec2(1196.,801.))/411.)*(book+.42*stroke);
   c+=vec3(.187,.099,.026)*soft((p.y-817.)/436.)*soft((p.x-1156.)/449.)*smoothstep(1.69,2.73,t);
   c+=vec3(.043,.117,.124)*stroke*edgeInk;
  }else if(mode==37){
   float bet=.44+soft((t-.669)/.33)+.61*soft((t-2.646)/.36);
   float paid=soft(length((p-vec2(853.,613.))*vec2(.74,1.))/244.);
   c+=vec3(.124,.161,.117)*paid*bet;
   c+=vec3(.052,.174,.144)*edgeInk*soft((p.x-1655.+523.*t)/161.);
   c+=vec3(.165,.047,.116)*edgeInk*soft((p.x+147.-699.*t)/183.);
  }else if(mode==38){
   float arm=soft((p.y+p.x*.577-1030.)/86.);
   float steel=smoothstep(.291,.976,t);
   c*=mix(vec3(.842,.864,.937),vec3(.961,.975,1.),steel);
   float knot=soft((t-1.231)/.254);
   c+=vec3(.055,.143,.177)*arm*(.47+.76*knot)*soft((p.x-967.)/391.);
   c+=vec3(.024,.137,.156)*edgeInk*soft((p.x-591.-433.*t)/181.);
   c+=vec3(.044,.093,.102)*soft((p.x-1247.)/423.)*smoothstep(1.1,2.,t);
  }else if(mode==39){
   float arch=soft((p.y-683.-.0046*sq(p.x-799.))/99.);
   float travel=soft((p.x-1040.+337.*t)/136.);
   float arrival=smoothstep(.74,1.54,t);
   c+=vec3(.084,.167,.251)*arch*travel;
   c+=vec3(.061,.127,.181)*soft((p.x-449.)/186.)*soft((p.y-558.)/151.)*arrival;
   c+=vec3(.153,.104,.041)*soft((p.x-1288.)/214.)*soft((p.y-439.)/151.)*arrival;
   c+=vec3(.119,.07,.038)*soft((p.y-777.)/366.)*(.421+.432*pass);
  }else if(mode==40){
   float receive=soft((t-1.16)/.237);
   float palm=soft(length(p-vec2(686.,618.))/218.);
   float release=smoothstep(1.48,2.19,t);
   c+=mix(vec3(.068,.173,.13),vec3(.168,.061,.175),release)*(.23+.84*receive)*palm;
   c+=vec3(.06,.074,.103)*soft((p.x-614.-531.*t)/203.)*edgeInk;
   c+=vec3(.082,.053,.096)*release*shine;
  }else{
   float sun=soft(length((p-vec2(673.,708.))*vec2(.63,1.))/231.);
   float breath=soft((t-.301)/.177);
   float rim=soft((p.y-934.+p.x*.18)/291.)*(.22+.54*pass);
   c+=vec3(.146,.102,.048)*sun*(.49+.71*breath);
   c+=vec3(.141,.078,.07)*rim*edgeInk;
   c+=vec3(.086,.119,.178)*soft((p.x-1261.)/196.)*edgeInk*soft((t-1.03)/.243);
  }
 }else if(mode==2){
  // Two branches split at (800,393). Dendrites and the lower sheaf
  // lag the top of the crystal. Crystal faces never move relative to sky.
  vec3 old=texture2D(base,uv).rgb;
  float d=length((a-old)*vec3(.75,.97,.6));
  float x=p.x,y=p.y;
  float spine=250.+432.*pow(max(0.,1.-x/1380.),1.81);
  float fork=433.-.00073*sq(x-1018.)+23.*smoothstep(1050.,1290.,x);
  float low=smoothstep(637.,768.,y)*smoothstep(347.,586.,x);
  float right=smoothstep(735.,965.,x);
  float sprout=right*smoothstep(spine+31.,max(spine+34.,(spine+fork)*.51+31.),y)*(1.-smoothstep(525.,647.,y));
  float dist=mix(abs(y-spine),abs(y-fork),sprout);
  float dent=abs(fract(x*.003+y*.007)*2.-1.)+.5*abs(fract(y*.014-x*.003)*2.-1.);
  float n=.5*silk(p*.021)+.28*silk(p*.057)+.22*silk(p*.131);
  float front=mix(grow*1330.-x,bud*541.+781.-x,sprout);
  front-=max(0.,dist-6.)*mix(.61,.12,low);
  front-=low*257.;
  front+=(n-.5)*81.+(dent-.75)*49.;
  float forming=smoothstep(-48.,79.,front);
  float border=soft(front/39.);
  float sheet=smoothstep(.106,.57,d)*smoothstep(155.,234.,y);
  float sweep=soft((front-123.)/83.);
  vec3 rim=vec3(.729,.893,1.);
  float reach=smoothstep(171.,257.,y)*(1.-smoothstep(1284.,1498.,x));
  float matter=reach*smoothstep(.039,.292,d);
  // Secondary rainbow illumination belongs to the activated version.
  vec3 achromat=mix(a,old, .883*smoothstep(605.,701.,y)*smoothstep(682.,937.,x)*(1.-smoothstep(.481,.793,l)));
  vec3 crystal=mix(achromat,clearGlass(a,old,l),min(1.,matter*1.238)*smoothstep(.24,.64,l));
  crystal=mix(crystal,crystal*vec3(.924,.977,1.05)+vec3(.032,.056,.083),soft(front/177.));
  crystal=mix(crystal,old*.71+crystal*.29,.216*matter*(1.-smoothstep(.771,.937,l)));
  float inc=smoothstep(0.,.63,t);
  float full=smoothstep(3.26,3.91,t);
  c=mix(old*(.74+.26*inc),crystal,mix(forming,1.,full));c*=1.-sheet*.068*(1.-full);
  c+=sheet*inc*(1.-full)*(rim*(.157*sweep+.31*border)+vec3(.741,.901,.99)*.14*border);
  c+=.064*vec3(.58,.88,1.)*soft((dist+52.)/201.)*soft(front/227.);
  // light travels first down the long icy spine, then the crooked branch
  float ripple=x+(.00285*sq(y-308.))+y*.137;
  float chase=soft((ripple-((t-1.18)*999.-108.))/129.);
  float after=soft((ripple-((t-1.57)*894.-97.))/70.);
  float tint=soft((ripple-((t-2.59)*1005.+301.))/103.);
  c+=.48*forming*sheet*(vec3(.43,.54,.67)*chase+vec3(.27,.12,.18)*after+sprout*vec3(.19,.22,.28)*tint);
  // Far shafts coming from the right. Very slow modulation, no pixel warp.
  float ray=x+.93*y;
  c+=vec3(1.,.68,.59)*.083*soft((y-503.)/405.)*soft((x-1330.)/415.)*pow(silk(vec2(ray*.008+2.*t,ray*.002)),3.);
 }else if(mode==4){
  float l0=smoothstep(.06,4.25,t);
  float shade=soft((p.x-839.)/911.)*soft((p.y-357.)/733.);
  vec3 shadow=vec3(.32,.29,.507),warm=vec3(1.,.72,.42);
  float hand=soft((p.x-1134.)/637.)*soft((p.y-435.)/381.);
  float q=.16+.76*soft((p.y-287.+p.x*.237-t*191.)/173.);
  c*=mix(shadow,vec3(.74,.701,.74),l0);
  c*=1.-.31*soft((t-3.784)/1.26)*shade;
  c+=warm*shade*smoothstep(0.,.54,t)*(.16*q+.132*hand+.068*soft((t-3.7)/.681));
  c+=vec3(1.,.78,.47)*.39*l*pow(silk(vec2((p.y-.57*p.x)*.010+t*.17,.55)),3.);
 }else if(mode==5){
  float lamp=soft((p.x-456.)/348.)*soft((p.y-442.)/333.);
  float right=soft((p.x-1237.)/296.)*soft((p.y-473.)/339.);
  c+=lamp*vec3(.154,.081,.045)*soft((t-1.16)/.55);
  c+=right*vec3(.031,.111,.083)*soft((t-3.107)/1.024);
  c+=pow(silk(vec2((p.y-.38*p.x)*.008+t*.21,.5)),4.)*soft((p.x-316.)/533.)*vec3(.26,.136,.041);
 }else if(mode==3){
  // A silver scaffold conducts two wavefronts. Both are fired by
  // Neon's tap. They arrive at the fork together on the second accent.
  vec2 dUV=parallax*vec2(1.,-1.)/paperSize;
  vec2 localP=p-parallax;
  float clear=texture2D(cutout,uv).r*smoothstep(20.,165.,p.y);
  vec3 farPlate=texture2D(base,uv-dUV).rgb;
  float y=localP.y,x=localP.x;
  vec3 left=measure(localP,vec2(572.,902.),vec2(628.,637.),.24,.966,301.,186.);
  left=best(left,measure(localP,vec2(628.,637.),vec2(699.,459.),.966,1.779,186.,118.));
  left=best(left,measure(localP,vec2(699.,459.),vec2(832.,370.),1.779,2.24,118.,58.));
  left=best(left,measure(localP,vec2(832.,370.),vec2(919.,293.),2.24,2.725,58.,31.));
  vec3 right=measure(localP,vec2(1310.,821.),vec2(970.,639.),.02,.814,191.,107.);
  right=best(right,measure(localP,vec2(970.,639.),vec2(828.,538.),.814,1.596,107.,82.));
  right=best(right,measure(localP,vec2(828.,538.),vec2(840.,417.),1.596,2.134,82.,57.));
  right=best(right,measure(localP,vec2(840.,417.),vec2(919.,293.),2.134,2.725,57.,31.));
  vec3 east=measure(localP,vec2(919.,293.),vec2(1044.,257.),2.725,2.981,29.,22.);
  east=best(east,measure(localP,vec2(1044.,257.),vec2(1157.,221.),2.981,3.231,22.,17.));
  east=best(east,measure(localP,vec2(1157.,221.),vec2(1061.,195.),3.231,3.571,17.,9.));
  vec3 west=measure(localP,vec2(919.,293.),vec2(783.,234.),2.725,3.027,26.,19.);
  west=best(west,measure(localP,vec2(783.,234.),vec2(872.,213.),3.027,3.243,19.,12.));
  west=best(west,measure(localP,vec2(872.,213.),vec2(1027.,188.),3.243,3.571,12.,7.));
  vec3 route=best(best(left,right),best(east,west));
  float n=silk(localP*.0127)+.41*silk(localP*.057);
  float luma=lightness(farPlate);
  float wide=(1.-smoothstep(.91,1.693,route.x))*smoothstep(157.,199.,y);
  float prismMask=wide*(.097+.903*smoothstep(.382,.741,luma));
  vec3 clearLight=clearGlass(farPlate,vec3(.23,.342,.67),luma);
  float timer=t-route.y-(n-.63)*.189-route.x*.14;
  float wake=smoothstep(-.13,.294,timer);
  float flash=soft((timer-.041)/.149);
  float crest=soft((timer-.48)/.17);
  float side=smoothstep(-.34,.34,min(left.x,west.x)-min(right.x,east.x));
  // The paint itself contains the dispersed spectrum. Refraction is
  // strongest where the dichroic panels turn away from the sun. Only
  // the travelling highlight carries a separate cyan or rose dye.
  vec3 plasma=mix(vec3(.347,.802,1.),vec3(1.,.451,.809),side);
  float flake=smoothstep(.392,.829,luma)*smoothstep(.314,.711,n);
  vec3 opal=farPlate*vec3(.954,.961,.984);
  float prisms=clamp(max(prismMask,wide*smoothstep(.346,.537,luma)),0.,1.);
  vec3 steel=mix(clearLight,vec3(.457,.567,.805)*luma,.306)*vec3(.82,.816,.963);
  vec3 front=mix(steel,opal,wake);
  vec3 environment=mix(farPlate,front,prisms);
  environment+=soft(route.x/1.29)*plasma*(.185*flash+.061*crest);
  float linger=soft((timer-1.078)/.141);
  environment+=vec3(.082,.055,.041)*flake*linger*prisms;
  float sheen=pow(smoothstep(.488,1.,luma),2.);
  environment+=vec3(.018,.013,.009)*wake*sheen*prisms;
  environment+=vec3(.067,.057,.097)*soft(h/.311)*soft((y-596.)/433.)*prisms;
  environment+=vec3(.215,.111,.098)*soft(h/.329)*soft((x-928.)/207.)*soft((y-251.)/151.);
  environment+=vec3(.068,.031,.055)*soft((y-268.)/231.)*soft((x-989.)/501.)*soft((timer-.134)/.23);
  c=mix(a,environment,clear);
  // The complete foreground silhouettes are held on a single cel.
  // Only a very narrow rim receives light from the growing spectrum.
  float back=soft((p.x-593.)/117.)*soft((p.y-553.)/249.);
  float backR=soft((p.x-1109.)/134.)*soft((p.y-599.)/161.);
  c+=vec3(.054,.158,.203)*back*(.81*soft((t-1.432)/.677)+.153*wake);
  c+=vec3(.26,.021,.175)*backR*(.763*soft((t-.831)/.633)+.24*wake);
  float high=soft((t-4.934)/.316);
  c+=soft((x-1032.)/315.)*soft((y-170.)/148.)*(.13*soft((t-3.21)/.31)+.114*high)*vec3(.97,.74,.49);
  c+=.065*high*soft((y-231.)/284.);

 }else{
  // Diffuse bounce on pigment, fine highlights on existing speculars.
  float sweep=soft((p.x+p.y*.47-t*755.-115.)/203.);
  float raking=pow(smoothstep(.76,1.,l),2.)*(.05+.079*accent+.061*sin(9.*t+p.x*.031+p.y*.019));
  c+=sweep*(.013+.042*smoothstep(.52,.9,l))*vec3(.89,.71,1.)+raking;
 }
 c*=edge;
 c+=feel*vec3(.039,.022,.016)*soft((p.x-1370.)/917.)*soft((p.y-193.)/749.);
 c+=grain;
 gl_FragColor=vec4(c,1.);
}`
export function exposures(r,images,lines){
 const cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const un=Object.fromEntries('art base t u h accent grow bud key feel mode'.split(' ').map(k=>[k,{value:0}]))
 un.cutout={value:duetMask()};un.glass={value:new T.Vector4()};un.parallax={value:new T.Vector2()}
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:vtx,fragmentShader:frag,uniforms:un,depthWrite:false,depthTest:false}))
 mesh.frustumCulled=false
 const stack=new T.Scene();stack.add(mesh)
 const maps=new Map()
 function paper(name){
  if(!maps.has(name)){
   const image=images.get(name)
   if(!image)throw Error('缺原画 '+name)
   const tex=new T.Texture(image)
   tex.needsUpdate=true;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false
   maps.set(name,tex)
  }
  return maps.get(name)
 }
 return function print(g,f,plate){
  const {name,under,start,end,layer,feel=0}=plate,T=f.T
  // Scored events in the outgoing plates remain pinned to the music.
  // Keep the new picture travel independent of the pre-existing FX clock.
  const old={f01:[43.9,49.358],a01:[54.8,60.25],a04:[149.423,152.292],bgCrown:[200.025,206.842]}[name]
  const t=T-(old?.[0]??start),D=old?old[1]-old[0]:end-start,u=sat(t/D),x=f.x
  const grow=-.035+.38*t+.44*sm(.59,2.33,t)
  const bud=-.12+1.47*sm(1.424,3.67,t)
  const a=sat(.21*f.a.rms+.44*f.a.beat+.43*f.a.onset)
  const camera=stand(plate,T)
  un.glass.value.set(camera.x,camera.y,camera.d,camera.k);un.parallax.value.set(...camera.parallax)
  const vals={art:paper(name),base:paper(under||name),t,u,h:x,grow,bud,key:f.h,accent:a,mode:layer,feel}
  for(const [k,v] of Object.entries(vals))un[k].value=v
  r.setRenderTarget(null);r.render(stack,cam)
  g.save()
  g.drawImage(r.domElement,0,0,1920,1080)
  g.scale(1920/1672,1080/941)
  g.imageSmoothingQuality='high'
  operate(g,camera)
  if(!f.clean){
   const sheet={...f,...plate,t,D,u,a,grow,bud,camera}
   lines(g,sheet)
   correspondence(g,sheet)
   replies(g,sheet)
  }
  g.restore()
 }
}
