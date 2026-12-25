// Virtual animation stand. The camera tracks the light through a still
// layout. dz=1 at the character plane. |z| > 1 on the distant sky, <1
// for independently drawn near effects. No tracking on rigged scenes.
import {T,PI,cos,sin,min,max,abs,sat,sm,mix} from './atelier.mjs'
export const travel={
 afterword:[51,-56,-26,14,1.099,0.314,-0.421,-6],
 rivalsB:[-57,47,23,-11,1.092,-0.43,0.539,5],
 inklingB:[-53,59,-8,35,1.085,.27,-.21,14],
 wager:[49,-62,-18,23,1.102,.439,-.31,5],
 moorB:[-63,58,32,-24,1.109,-.85,.46,-1],
 paperSpanB:[49,-48,5,34,1.092,.248,-.58,3],
 keeper:[-48,63,-21,18,1.107,-.48,.53,-3],
 together:[-29,55,12,-12,1.082,-.27,.473,-5],
 bgCrown:[-66,58,14,-23,1.127,-2.471,1.826,-6],
 c06b:[-63,83,11,-57,1.144,-0.631,0.523,-6],
 a05:[-73,59,42,23,1.116,-0.23,0.461,5],
 bgUnfold:[58,-64,31,-27,1.121,-1.271,1.68,-8],
 palimpsest:[-31,48,-17,11,1.087,-0.749,0.837,3],
 f04:[-19,28,23,-23,1.094,0.23,-0.381,-7],
 a04:[31,-36,-8,12,1.095,.41,-.373,3],
 c05:[-47,59,-7,16,1.096,-0.23,0.51,1],
 bgGate:[21,-36,17,-6,1.108,-0.787,0.782,3],
 f03b:[-67,81,24,-21,1.133,-0.491,0.387,3],
 duel:[55,-46,8,-19,1.094,-0.216,0.327,1],
 bgWell:[-39,64,-11,21,1.128,1.649,-1.412,3],
 a03b:[72,-81,26,-24,1.141,0.613,-0.427,-4],
 f02:[-71,79,14,-21,1.122,-0.083,0.619,3],
 allianceB:[78,-74,-22,19,1.126,0.412,-0.265,6],
 neonAnswer:[51,-36,11,-9,1.092,0.327,-0.067,4],
 n03b:[9,77,7,-16,1.117,0.41,-0.245,-2],
 c04:[11,-46,-17,17,1.082,0.336,-0.579,3],
 c03:[-71,77,18,-22,1.132,-0.33,0.43,6],
 a02b:[49,-56,18,-12,1.108,-0.271,0.459,2],
 twoFriendsB:[-74,74,13,-18,1.129,-0.387,0.241,-5],
 flourish:[-57,76,-21,9,1.127,0.813,-0.541,-5],
 a01:[-44,51,-15,13,1.104,-0.23,0.34,4],
 divide:[-88,88,-27,20,1.145,0.08,-0.086,11],
 f01:[33,-57,-2,19,1.109,0.21,-0.307,-4],
 // Left/right trim, top/bottom trim, overscan, bank in degrees, height of arc
 openBook:[-79,64,21,-17,1.139,-.54,.63,-4],
 oldFriendB:[-76,67,8,-6,1.128,-.23,.38,9],
 c00b:[-71,57,20,-29,1.12,-.54,.26,4],
 c01:[-26,44,-7,5,1.082,.08,-.37,2],
 c02:[-102,106,40,-38,1.172,.66,-.81,-11],
 n01:[41,-55,-9,6,1.103,-.28,.574,1],
 n02b:[-88,92,-3,-27,1.147,.18,-.44,-7],
 eyes:[-29,29,26,-19,1.079,-.45,.22,3]
}
export function stand(plate,T0){
 if(!plate||!travel[plate.name])return {x:0,y:0,d:0,k:1,parallax:[0,0]}
 const params=plate.v==='memory'&&plate.name==='oldFriendB'?[94,-69,-25,27,1.239,.49,-.52,6]:travel[plate.name], [X,X1,Y,Y1,k,a=0,a1=0,float=0]=params
 const progress=(T0-plate.start)/(plate.end-plate.start)
 const u=.397*max(-.12,min(1.12,progress))+.603*sm(-.084,1.055,progress)
 const d=mix(a,a1,u)*PI/180
 const w0=836,h0=470.5,margin=2.561
 const edgeX=w0-(abs(cos(d))*w0+abs(sin(d))*h0)/k-margin
 const edgeY=h0-(abs(sin(d))*w0+abs(cos(d))*h0)/k-margin
 const x=max(-edgeX,min(edgeX,mix(X,X1,u)))
 const y=max(-edgeY,min(edgeY,mix(Y,Y1,u)+float*sin(u*PI)))
 const far=plate.name==='n02b'?.539:0
 return {x,y,d,k,parallax:[x*far,y*far],u}
}
export function operate(g,camera,z=1){
 const {x,y,k,d}=camera
 g.translate(836,470.5);g.rotate(d);g.scale(k,k)
 g.translate(-836-x/z,-470.5-y/z)
}
export function framed(camera,p,z=1){
 const {x,y,k,d}=camera
 const X=p[0]-836-x/z,Y=p[1]-470.5-y/z
 return [836+k*(X*cos(d)-Y*sin(d)),470.5+k*(Y*cos(d)+X*sin(d))]
}
// A single, unbroken foreground silhouette. No parts of either girl
// articulate independently. The bridge exposure is behind the shoulders.
export function duetMask(){
 const c=document.createElement('canvas')
 c.width=1672;c.height=941
 const g=c.getContext('2d')
 g.fillStyle='#000';g.fillRect(0,0,1672,941)
 const open=new Path2D('M 484 -4 L 477 36 L 475 86 Q 473 164 465 193 Q 489 210 484 218 C 514 265 528 292 501 314 Q 507 347 486 362 C 497 389 479 412 451 407 Q 453 438 433 449 L 437 479 Q 478 470 500 491 L 522 531 L 523 547 L 550 514 L 575 577 L 618 620 L 585 649 L 604 711 L 574 695 L 591 753 Q 622 775 626 814 L 758 953 L 938 951 L 952 853 L 963 855 L 1028 771 L 1083 707 L 1062 708 L 1098 649 Q 1118 665 1131 646 L 1155 559 Q 1171 487 1197 484 Q 1173 438 1210 403 Q 1196 369 1198 325 Q 1174 300 1202 249 L 1187 242 L 1215 219 L 1197 179 L 1195 80 L 1198 -2 Z')
 g.filter='blur(1.9px)';g.fillStyle='#fff';g.fill(open)
 const tex=new T.CanvasTexture(c)
 tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 return tex
}