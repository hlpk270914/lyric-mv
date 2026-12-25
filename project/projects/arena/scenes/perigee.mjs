import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

import {jewel} from './adamant.mjs'
import {galaxies,orbitLines} from './orchestra.mjs'
const ice=['#91bfff','#d9fbff','#bee4ff','#fcf3ff','#86e5ff']
function inward(g,{t,x,u,T,a,camera}){
 const call=sm(.317,2.689,t),snare=sm(-1.761,.124,x),peak=bell(x,.182),spin=sm(-.327,1.891,x)
 const X=394+33*call-68*spin,Y=534+58*call-152*spin
 const mask=(x,y)=>sm(.871,1.32,Math.hypot((x-1017)/337,(y-301)/211))*sm(.71,1.18,Math.hypot((x-556)/176,(y-712)/66))
 const power=sm(.692,3.592,t),rate=t*.81+spin*1.21
 const twist=-.49+.24*call-.176*spin
 const ring=154+117*call+164*spin
 const path=[[-272,-152],[-54,-58],[161,48],[339,216],[390,378],[289,453],[162,333],[277,228],[417,276],[518,379],[417,484],[240,491],[96,411],[126,272],[381,207],[671,211],[923,47],[1084,-132]]
 const v=.263*sm(-.47,1.11,t)+.253*sm(.841,2.184,t)+.291*sm(1.997,3.99,t)+.192*sm(3.659,5.18,t)
 const [bx,by]=point(path,v)
 const [nextX,nextY]=point(path,v+.012)
 const range=sm(-1.468,.023,x),swing=sm(-1.417,.371,x)
 const slope=.831-.992*sm(.43,1.81,t)-.393*sm(3.058,3.964,t)
 const dx=13*sin(t*3.47),dy=31+3.77*cos(11*t)
 const cx=mix(bx+dx,405+22*range,range),cy=mix(by+dy,592,range)-19*bell(x+.27,.38)
 const dust=sm(0,.652,t)
 const god=.572*snare+.571*spin
 const shine=['#2bffbe','#adf9e3','#17ecca','#52bdeb','#ffefdb','#c57aff']
 haze(g,X,Y,ring*1.19,ring*.552,'#13d2ae',.38*power,twist)
 galaxies(g,rate,1391,X,Y,ring*1.43,.29+.157*spin,twist,.86+.26*spin,god,{mask,arms:2,N:5163,ink:shine,core:.421,fall:spin*.76,sweep:1.4*snare,bend:.94})
 const lean=.283+.124*spin
 if(t>1.1){
  orbitLines(g,t,153,X,Y,ring*1.19,ring*lean,twist,(t-1.19)*.398,power,1.13,shine,.67)
  orbitLines(g,t,237,X,Y,ring*.846,ring*.154,twist-.269,(t-2.61)*.519,power,1.291,ice,.81)
 }
 if(t>2.373)astrolabe(g,{x:X,y:Y,T:rate,r:ring*.954,a:.693*sm(2.373,3.24,t),twist:twist+.148,tilt:.331,key:17,spin:1.363,n:2,scale:1.12,dense:.783})
 const day=sm(3.18,4.99,t)
 for(let i=0;i<4;i++){
  let colors=i%2?ice:amber
  needle(g,path,v-i*.007,.18+.058*day,colors[i],2.69-i*.61,.764,6*i,27.9,t*3.141)
  offshoots(g,path,v-i*.007,519,87+7*i,colors,.748,.58,.17+.083*day)
 }
 if(x> -1.46&&x<.67){
  const thread=[[527,332],[553,409],[516,517],[440,581]]
  stroke(g,thread,(x+1.46)*.678,.43,1.327,.891,ice,149,272)
  offshoots(g,thread,(x+1.46)*.678,438,221,ice,.82,.642,.301)
 }
 const yaw=-.41+3.21*sm(.811,1.237,t)-2.62*sm(1.392,1.928,t)+2.658*sm(2.29,2.811,t)-2.69*sm(3.318,3.812,t)
 const S=237-159*sm(.0,1.617,t)+54*snare-19*spin
 letter(g,bx,by,S,t,{yaw,nod:.142+.28*cos(4.348*t),flap:.513*sin(t*10.93),tilt:slope+.129*sin(t*4.11),trail:.21})
 const jewelSize=(22+12*range)*(1-sm(-.076,.447,x))
 if(jewelSize>.4){
  jewel(g,cx,cy,jewelSize,t,{tilt:.327,angle:.144*t})
  star(g,cx,cy,jewelSize*.76,.813,ice[1],t*.841)
  haze(g,cx,cy,146,111,ice[2],.292)
 }
 for(let [i,[X,Y,k]]of [[904,376,.614],[1030,297,.829],[765,178,1.04],[1238,575,1.488],[1264,776,1.973],[597,734,2.271],[356,602,2.562],[252,594,2.767],[144,539,2.908],[446,717,3.294],[911,373,3.527],[1036,292,3.61]].entries()){
  let over=bell(t-k,i<2?.229:.137),eye=i<2||i>9
  star(g,X,Y,over*(eye?11:24),.83,jade[2],twist)
  haze(g,X,Y,eye?42:71,eye?27:51,jade[0],over*.251)
 }
 splash(g,427,592,513,(x+.113)*.812,.871,shine,939,4,.53,-.379)
 splash(g,427,592,381,(x+.046)*.63,.784,ice,413,63,.27,.049)
 haze(g,X,Y,152+126*peak,96+118*peak,'#39fcaa',.531*peak+.327*spin,-.52)
 star(g,X,Y,39*power+69*peak,.91,jade[2],.374+rate*.426,1.217)
 g.save();g.translate(-camera.x*.64,-camera.y*.72)
 pollen(g,T,[1672,941],832,jade,mask,1.212,.83)
 flakes(g,t,134,93,.612*power,ice,mask,.694,-1.216)
 g.restore()
}

export function perigee(g,f){
 const fn=({a03b:inward})[f.name];if(!fn)return false
 fn(g,f);return true
}