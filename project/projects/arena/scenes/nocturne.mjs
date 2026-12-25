// A thin equatorial veil, the bent image of its far rim, a lower echo
// and a photon ring. R is expressed in projected shadow radii. Spin is
// continuous across cuts. This is an art-directed lens, not a GR solver.
export const horizon=`
float seedVeil(vec2 a){
 vec3 g=fract(a.xyx*vec3(.1013,.1617,.1539));
 g+=dot(g,g.yzx+31.56);
 return fract((g.x+g.y)*g.z);
}
float mistV(vec2 q){
 vec2 f=fract(q),p=floor(q);f=f*f*(3.-2.*f);
 return mix(mix(seedVeil(p),seedVeil(p+vec2(1.,0.)),f.x),mix(seedVeil(p+vec2(0.,1.)),seedVeil(p+1.),f.x),f.y);
}
float emberV(float x){return exp(-x*x);}
float striae(float r,float phi,float clock,float aa){
 float spin=phi-2.87*clock/(.32+sqrt(max(.5,r)*max(.5,r)*max(.5,r)));
 vec2 v=vec2(cos(spin),sin(spin));
 float haze=mistV(v*2.29+vec2(32.12,r*8.21));
 float froth=mistV(v*4.1+vec2(r*44.71+1.64*haze,7.61));
 float narrow=mistV(v*7.76+vec2(2.83*haze,r*118.));
 float pattern=.57*haze+.52*froth+.39*narrow;
 float z=.71+.26*cos(61.7*r+2.1*haze)+.17*sin(31.39*r-2.46*froth);
 return mix(.35+.84*pow(pattern,2.61)*z,.74,smoothstep(.011,.083,aa));
}
vec4 veil(vec2 point, float tilt, float time, float pixels){
 float co=cos(tilt),si=sin(tilt);
 vec2 p=mat2(co,-si,si,co)*point;
 float r=max(.00001,length(p)),f=1./max(10.,pixels);
 vec2 n=p/r;
 float az=atan(p.y,p.x+.0001);
 float top=smoothstep(-.11,.29,n.y);
 float lower=smoothstep(.04,.29,-n.y);
 float shift=1.-.54*n.x;
 float rimR=r-(1.078+.174*max(0.,n.y)-.039*max(0.,-n.y));
 float thick=.067+.163*max(.0,n.y);
 float k=1.52+rimR*1.631;
 float stripe=striae(k,az,time,length(vec2(dFdx(k),dFdy(k))));
 float arc=top*(.927*emberV(rimR/thick)+.26*emberV((rimR-.18)/(thick*2.6)));
 float echo=lower*(.68*emberV((rimR-.02)/(.049+f))+.31*emberV((rimR-.062)/.131));
 float speed=1.03+.673*cos(az+2.62)+.138*sin(az*3.5+.21*time);
 float tail=exp(-max(.0,r-2.1)*.621);
 float slope=.0026*sin(.694*time);
 float above=p.y+p.x*slope;
 float foreshorten=.136+.021*sin(.278*time);
 float d=length(vec2(p.x,(above+.076)/foreshorten));
 float s=atan(above/foreshorten,p.x+.0003);
 float gap=smoothstep(1.07,1.42,d);
 float rim=gap*(1.-smoothstep(1.48,5.91,d))*(1.-smoothstep(-.026,.167,above));
 float col=striae(d,s,time,length(vec2(dFdx(d),dFdy(d))));
 float crest=emberV((d-1.41)/(.097+2.1*f));
 float line=exp(-abs(above+.038)*11.71)*smoothstep(.719,1.671,abs(p.x))*tail;
 float wing=smoothstep(.31,.89,r)*(.547+.513*speed);
 float flare=emberV((p.x+1.502)*1.12)*emberV((above+.062)*2.81);
 float strand=wing*(.79*arc+.45*echo)*stripe;
 float sun=shift*rim*(.639+.36*crest)*col;
 float belt=sun+.48*line*shift;
 float glow=exp(-abs(r-1.2)*2.6)*smoothstep(.791,1.13,r);
 float edge=exp(-abs(r-1.003)*(.71/max(.0089,f)));
 float hole=1.-smoothstep(.983-f,1.015+f,r);
 vec3 sea=mix(vec3(.061,.549,.594),vec3(.58,1.06,.897),clamp(.19+sun*.81,0.,1.));
 vec3 sky=mix(vec3(.188,.491,.984),vec3(.468,1.,.873),top);
 vec3 c=sea*belt+sky*strand+vec3(.021,.218,.284)*glow;
 c+=vec3(.072,.16,.28)*tail*exp(-abs(above)*2.316);
 c+=vec3(.72,.982,1.)*edge*shift*(.571+.17*sin(az*3.-.7*time));
 c+=vec3(1.,.617,.309)*(.35*flare+.327*line*shift+.197*sun);
 c+=vec3(.295,.581,.983)*exp(-abs(above-.006)*101.)*tail*smoothstep(.62,1.219,r);
 c+=vec3(.056,.055,.193)*exp(-abs(r-1.62)*2.1)*(.43+.62*stripe);
 return vec4(c,clamp(hole+rim*.621,0.,1.));
}
`