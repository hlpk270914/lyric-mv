import {T,sat,sm,abs,cos,sin,mix,max,min,PI,tau,bell} from './atelier.mjs'
import {roll,wrap,haze,star,needle,point,offshoots,pollen} from './gilding.mjs'
import {letter,jade,amber} from './airmail.mjs'
import {stroke,ellipse,paperWind,astrolabe,splash,dial,rays,irisStar} from './preface.mjs'
import {flakes,honey} from './gemini.mjs'

import {jewel} from './adamant.mjs'
import {radiate} from './gemini.mjs'
// Positions are keyed to the painted seams of the frozen sky. The
// beginning is the same seam as Carbon's gem and no artist-drawn frame
// is exchanged for the next stage of growth.
export const boughs=[
 [[294,433],[346,402],[406,385],[486,369],[571,374],[649,377],[741,367],[809,357],[888,333],[967,321],[1084,279],[1189,254],[1294,207],[1401,165],[1497,121],[1592,88],[1682,61]],
 [[294,433],[362,466],[412,479],[456,530],[554,560],[632,583],[717,599],[796,623],[888,632],[1027,625],[1148,618],[1263,577],[1372,534],[1462,495],[1533,460],[1673,416]],
 [[294,433],[260,396],[241,336],[216,281],[164,231],[117,184],[63,139],[-21,109]],
 [[294,433],[245,472],[196,508],[127,525],[50,550],[-31,588]],
 [[411,382],[491,352],[562,300],[649,261],[754,252],[871,254],[988,213]],
 [[597,375],[678,393],[768,429],[855,464],[966,476],[1086,453],[1168,404],[1272,379],[1386,378]],
 [[927,330],[1002,280],[1028,212],[1016,154],[1029,93],[1064,37],[1154,-7]],
 [[1122,272],[1244,258],[1327,277],[1417,294],[1557,254],[1701,231]],
 [[461,528],[460,587],[421,649],[351,687],[260,706],[205,763],[146,793]],
 [[674,592],[733,624],[789,658],[845,709],[872,761],[901,818]],
 [[1012,632],[1137,653],[1239,694],[1297,739],[1377,783],[1464,773]],
 [[229,296],[213,236],[244,166],[331,94],[377,22],[439,-26]]
]
export const forks=[0,0,0,0,.139,.279,.581,.791,.182,.378,.604,.139]
function miracle(p,theta=.327,scale=.821,X=1012,Y=174){
 let c=cos(theta),s=sin(theta)
 return p.map(([x,y])=>[X+scale*((x-294)*c-(y-433)*s),Y+scale*((y-433)*c+(x-294)*s)])
}
const cold=['#9fd4ed','#fffde8','#b9e4fc','#ccf5ff','#dceaff']
function fracture(g,{t,T,u,x,a}){
 const P=[1012,174],palm=[1008,289]
 const face=(x,y)=>sm(.75,1.413,Math.hypot((x-529)/143,(y-243)/156))
 const open=(x,y)=>face(x,y)*sm(.879,1.286,Math.hypot((x-967)/166,(y-312)/89))
 const silence=sm(.26,.959,t),gather=sm(.17,.918,t),rise=sm(.03,1.374,t)
 const burst=sm(-.06,.46,x),peep=bell(x,.184)
 const air=sm(-.031,.64,x)
 const z=sm(-.203,1.662,x)
 const residual=sm(1.46,2.042,x)
 const line=[[604,646],[637,531],[667,448],[723,343],[721,236],[792,159],[851,193],[904,162],P]
 const lower=[[306,467],[331,432],[391,408],[506,415],[612,388],[732,337],[871,201],P]
 const move=sm(-.114,1.134,t)
 for(let [i,q]of [line,lower].entries()){
  const p=move*(i?1.35:1.117)
  const colour=i?jade:amber
  stroke(g,q,p,.386,1.67,sm(.152,-.221,x),colour,641+i,518)
  offshoots(g,q,p,382,836+i,colour,.791,.373,.357)
 }
 // Glints glance off the brooches first, then arrive together above
 // the open hand. The indigo sleeve never changes local colour.
 for(let [j,[x0,y0]] of [[379,462],[574,544],[570,436],[657,398],[619,192],[510,225],[586,251],[976,244],[1049,245],[1094,268],[1092,298],[1070,319]].entries()){
  let r=[.319,.516,.688,.553,.714,1.042,1.156,.739,.951,1.17,1.281,1.32][j]
  let k=bell(t-r,.148)+.729*bell(t-2.083-.06*j,.197)
  const hue=j===5?'#ffb2ef':j===6?'#ffb841':cold[j%5]
  star(g,x0,y0,j===5||j===6?4:j>6?12:18,k*.919,hue,.47*t)
  if(j<5)haze(g,x0,y0,113,71,hue,.286*k)
 }
 haze(g,...P,287,191,'#62afff',.318*silence+.241*peep)
 const ring=ellipse(...P,101+111*air,31+67*air,-.249-.461*air,1.33,8.31)
 stroke(g,ring,(t-.237)*.79,.459,1.52,.819,cold,638,231)
 honey(g,P[0],P[1],34+8*z,5,1,t-.31,-.266,.92,.831,cold,.049)
 let size=48*sm(.14,.94,t)
 jewel(g,...P,size,t,{angle:.07-.216*rise,tilt:.165+.029*cos(t*5.64),throwAt:.154*burst,al:(1-air*.942)*.936})
 star(g,...P,51*peep,.912*silence,'#ccedff',.21*t)
 splash(g,...P,368,(x+.086)*1.43,.431,cold,747,468,.69,-.243)
 if(x>-.26){
  g.save()
  // The first branch lies behind her lifted hand.
  g.beginPath();g.rect(-20,-20,1720,1000)
  g.moveTo(716,246);g.lineTo(931,221);g.lineTo(988,224);g.lineTo(1118,227)
  g.lineTo(1119,341);g.lineTo(953,391);g.lineTo(928,544)
  g.lineTo(798,843);g.lineTo(731,841);g.closePath()
  g.clip('evenodd')
  for(let [j,l] of boughs.entries()){
   const p=miracle(l),k=(x+.177-.857*forks[j])*(j<2?.707:1.119)
   if(k<-.077)continue
   const bright=j<2?.91:.712
   stroke(g,p,k,.341,j<2?1.84:1.16,bright,cold,341+j,j<2?534:158)
   needle(g,p,k-.017,.429,cold[j%5],.892,bright,4.09,51,t*2)
   if(j<2||j===4||j===5)radiate(g,p,k,71,615+j,j<2?.75:.441,true)
   if(j<2)offshoots(g,p,k,842,334+j,cold,.923,.937,.267)
  }
  honey(g,1411,297,51,5,4,x-.303,-.581,1.072,.486,cold,.149)
  g.restore()
 }
 flakes(g,t,794,611,.696+.318*peep,cold,open,.869,.59)
 pollen(g,T,[1672,941],417,cold,open,.796,.886,451)
 const first=[[1038,170],[1127,166],[1234,185],[1318,259],[1322,377],[1287,457],[1304,579],[1411,624],[1548,551],[1783,427]]
 if(x>.911){
  const w=(x-1.029)*.941
  stroke(g,first,w,.219,2.473,.917,cold,728,519)
  offshoots(g,first,w,781,913,cold,.928,.631,.341)
  if(w>.13)needle(g,first,w-.171,.311,'#fac4ff',1.818,.833,6,19,t*5.42)
 }
}
export function dendrite(g,f){
 const fn=({c06b:fracture})[f.name];if(!fn)return false
 fn(g,f);return true
}