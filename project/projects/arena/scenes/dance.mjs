import {vec,v3,PI,deg,tau,sin,cos,sat,min,max,mix,sm,step,bell,through} from './atelier.mjs'
import {rotQ,rest,palmUp,point,nearFace,original,wrist,guideArm} from './anatomy.mjs'
export const hands={
 low:rest, offer:palmUp, aim:point, temple:nearFace, book:original[2].right,
 drape:original[0].right, greet:original[3].right, out:original[1].left,
 down:[15,-37,13, .61,-1,-1, .46,-.88,.26, -.41,.17,.88, .052,.58,0],
 sweep:[33,-18,19,.57,-.62,-1,.92,-.41,.4, .16,-1,-.07,.073,.47,0],
 flare:[33,4,24,.27,-1,-.24,.86,.38,.34,-.01,.51,.97,.067,.58,0],
 screen:[-13.72,.48,22.71,.81,-1,.42,-.492,.503,.72,.16,.62,-.79,.13,.414,0],
 fold:[-15.66,-3.2,27.19,.75,-1,.449,-.68,.311,.61,.18,.693,-.84,.22,.281,0],
 ready:[.72,-13.26,19.71,.96,-1,-.31,-.42,.76,.43,.14,.12,-.99,.689,.18,0],
 cross:[-25,-8,18,.77,-1,.6,-.87,.14,.37,0,.81,.66,.15,.35,0],
 cover:[-18,1,16,.67,-1,.23,-.91,.6,.14,.36,.27,.98,.1,.34,0],
 catch:[-9,1,25,.74,-1,.39,-.33,1,.08,-.73,.02,.91,.22,.28,0],
 cupped:[-9,-13,23,.72,-1,-.15,-.49,.39,.94,-.22,.95,.09,.28,.19,0],
 gather:[-8,-17,15,.91,-1,-.44,-.28,.25,1,-.27,1,.07,.52,.31,0],
 heart:[-11,-4,15,.74,-1,-.09,-.46,1,.26,-.14,-.01,-1,.24,.32,0],
 fist:[-4,-8,16,.41,-1,-.21,-.07,.85,.48,-1,.02,.14,.85,.08,0],
 brace:[-1,-15,38,.65,-.98,-.46,-.41,.51,.91,-.15,-.82,.55,.085,.41,0],
 rise:[16,29,23,.91,-.14,-.94,.13,.94,.43,-.43,.74,.81,.172,.45,0],
 reach:[-3,12,40,.83,-1,-.15,-.21,.48,.79,-.02,.96,-.24,.061,.47,0],
 guide:[18,4,36,1,-1,-.33,.46,.16,.92,-.12,1,-.12,.19,.25,0],
 push:[-7,4,41,.97,-.89,-.19,.12,1,.51,.32,-.28,.86,.07,.41,0],
 sign:[-5,6,26,.8,-.93,-.48,-.25,1,.27,-.2,-.26,.94,.2,.42,.89],
 trace:[9,-5,35,.92,-.87,-.41,.26,.06,1,.07,-.41,.67,.12,.34,1],
 star:[6,36,23,.78,-.85,-.34,-.16,1,.37,.04,.09,.88,.04,.48,.09],
 drive:[1,-3,42,.92,-.82,-.08,.07,.12,1,-.31,-.84,.32,.081,.46,.39],
 fly:[16,-9,-36,1,-.29,-.46,.71,-.45,-.63,.08,-1,.16,.16,.64,0],
 arc:[30,-11,-24,.72,-1,-.31,.96,-.35,-.26,.04,-.78,.62,.164,.41,0],
 rear:[12,-28,-24,.72,-.06,-1,.08,-.87,-.38,-.95,.07,.23,.26,.16,0],
 curl:[-5,-22,22,1,-.66,-1,-.31,.32,.87,-1,.11,.02,.81,.16,0],
 wait:[-9,-12,23,1,-1,.26,-.56,.31,.87,-.31,.91,-.16,.18,.25,0],
 write:[-6,-12,31,.74,-1,.31,-.53,.37,.83,-1,.21,.11,.6,.26,0],
 pause:[5,-8,26,.41,-1,-.21,-.33,.41,.86,-1,.26,.32,.63,.26,0],
 pledge:[-2,13,19,.68,-.83,-.64,-.06,1,.33,-1,.05,.01,.19,.26,.78],
 seal:[-12,-13,24,.89,-.92,-.22,-.77,-.15,1,-.04,-1,.05,.12,.21,.47],
 lift:[-3,21,34,.83,-1,-.22,.07,.8,.52,-.32,.73,-.34,.11,.45,0]
}
export const strides={
 base:[1,4,1,0,2,0,-1,2,2,0,1,0],
 drift:[5,15,-4,5,13,-8, -2,12,2,-2,18,6],
 step:[14,24,-6,2,11,-7, -6,17,4,5,11,6],
 leap:[41,72,5,-6,16,0, -12,19,5,10,24,3],
 dart:[-7,17,3,-5,26,-4, 24,53,3,2,19,6],
 wind:[-19,11,7,4,21,0, 13,31,-2,0,23,3],
 brake:[32,44,8,3,18,-9, 4,21,5,8,16,7],
 reverse:[-8,21,-4,2,22,-2, 38,76,4,7,16,8],
 heel:[10,8,-6,0,4,-4,-5,7,-5,0,8,3],
 tuck:[41,65,1,4,14,-4,22,51,2,2,18,6],
 ballet:[56,102,-3,-2,13,-4, -4,7,1,3,17,7],
 fall:[-6,21,6,0,12,0,8,30,8,6,15,8]
}
// Right and left wrists, thorax, gaze, expression, hips and legs. The arm endpoints and elbow poles are in the actor's rotating shoulder frame.
export const poses={
 listen:['low','low',[0,0,2],[8,-9,3],.31,0,.01,'drift'],
 offer:['low','offer',[-3,11,3],[6,16,-7],.48,.01,.12,'step'],
 weigh:['heart','cupped',[7,9,-3],[13,13,2],.08,.19,-.12,'heel'],
 draw:['gather','fold',[13,-18,6],[9,19,-5],-.28,.03,-.34,'brake'],
 raise:['sweep','rise',[-8,18,4],[-15,5,-8],.31,.16,.21,'drift'],
 snap:['arc','push',[12,24,-8],[-6,-15,4],-.21,.13,-.3,'wind'],
 spread:['flare','flare',[-6,1,4],[-11,4,-5],.56,.15,.06,'step'],
 gaze:['down','offer',[1,-12,-5],[-7,21,6],.18,.11,.4,'drift'],
 hinge:['fist','sweep',[4,22,6],[-5,-24,-6],.32,.04,.19,'step'],
 clasp:['cupped','cupped',[9,0,0],[19,0,0],.09,0,.07,'heel'],
 touch:['guide','wait',[6,-12,-4],[9,10,2],.38,0,.14,'heel'],
 shield:['cover','brace',[15,-17,2],[0,11,7],-.24,.22,-.48,'brake'],
 lean:['curl','rear',[28,-19,-8],[-14,16,5],.26,.08,-.41,'tuck'],
 spark:['aim','out',[-4,-7,12],[-2,-12,5],.93,.84,.22,'ballet'],
 vault:['rise','arc',[-12,-18,11],[-16,12,-9],.72,.61,.31,'leap'],
 zoom:['drive','fly',[21,-16,-6],[-17,12,9],.41,.31,-.42,'dart'],
 dodge:['cross','fly',[16,27,24],[-13,-19,-18],.03,.43,.51,'reverse'],
 wheel:['arc','flare',[-9,4,-19],[-7,-14,16],.57,.51,.41,'ballet'],
 chase:['fly','drive',[20,19,8],[-17,-24,-7],.36,.14,-.52,'wind'],
 check:['brace','sweep',[12,-14,-11],[-13,18,2],-.12,.26,-.43,'brake'],
 rush:['reach','arc',[14,-21,-8],[-11,11,7],.43,.17,-.2,'dart'],
 miss:['reach','reach',[18,3,8],[-18,-4,-2],-.27,.41,.66,'fall'],
 reel:['catch','flare',[-16,12,-16],[15,-7,14],-.41,.34,.73,'tuck'],
 sink:['down','rear',[21,2,14],[23,5,-9],-.43,.08,.21,'fall'],
 rise:['lift','down',[-11,-17,6],[-17,5,-9],.47,.16,.15,'step'],
 scribe:['book','pause',[4,-11,-2],[10,-8,8],.3,0,.04,'heel'],
 read:['book','write',[9,-13,3],[14,-13,3],.16,0,-.23,'heel'],
 amend:['book','seal',[6,-16,3],[7,-16,-2],.06,.06,-.4,'step'],
 script:['book','trace',[2,9,-5],[3,12,7],.36,.09,.04,'step'],
 send:['book','guide',[-3,14,-7],[-6,9,4],.64,.06,.19,'drift'],
 wing:['book','rise',[-6,18,-4],[-17,2,9],.43,.12,.21,'step'],
 page:['book','offer',[0,-9,-4],[0,17,11],.61,0,.12,'drift'],
 old:['heart','temple',[2,13,1],[3,-16,-12],.57,0,.21,'heel'],
 calm:['greet','temple',[3,13,4],[2,-8,-11],.62,0,.13,'drift'],
 orbit:['offer','sign',[-5,11,-6],[-4,-9,6],.43,0,.29,'heel'],
 pull:['cupped','catch',[8,6,8],[9,8,-5],.03,.03,-.31,'step'],
 part:['sweep','guide',[-4,24,-8],[-5,-13,11],.48,.08,.23,'drift'],
 open:['flare','star',[-12,18,-9],[-16,-12,9],.61,.2,.27,'step'],
 halt:['push','screen',[10,-22,6],[-7,17,-4],-.31,.07,-.46,'brake'],
 see:['heart','catch',[-5,6,2],[-3,11,-6],-.08,.25,.62,'drift'],
 know:['offer','heart',[3,-14,6],[1,-7,4],.78,0,.42,'heel'],
 vow:['pledge','down',[-2,-8,5],[-4,8,-6],.45,.06,.23,'drift'],
 answer:['sign','heart',[2,-9,-3],[-2,8,6],.64,.09,.23,'step'],
 echo:['star','flare',[-11,-17,9],[-21,14,-8],.56,.23,.34,'drift']
}
export function keyPose(name,opts={}){
 if(typeof name!=='string')return name
 const [r,l,spine,look,smile,mouth,arch,stride]=poses[name]
 return {right:hands[opts.r||r],left:hands[opts.l||l],spine,look,smile,mouth,arch,stride,...opts}
}
export function animate(a,t,keys,params={}){
 const seq=keys.map(([time,name,opt])=>[time,keyPose(name,opt)])
 const a1=seq[0][0],an=seq.at(-1)[0],span=an-a1
 const k=t<=a1?1:seq.findIndex(([at],i)=>i>0&&at>=t)
 const prev=k<0?seq.at(-1):seq[k-1],next=k<0?prev:seq[k],blend=k<0?1:sm(prev[0],next[0],t)
 function read(fn,at=t){return through(at,seq.map(([tt,p])=>[tt,...fn(p)]))}
 const f=(name,value=0,at=t)=>read(p=>[p[name]??value],at)[0]
 const pose={},P=p=>strides[p.stride]||strides.drift
 for(const [side,s] of [['right',-1],['left',1]]){
  const hand=pose[side]=read(p=>p[side],t)
  const start=wrist(prev[1][side],s),end=wrist(next[1][side],s)
  hand.orientation=start.slerp(end,blend)
  const restA=prev[1][side],restB=next[1][side]
  const back=restA[2]<0?restA:restB,front=restA[2]<0?restB:restA
  const arc=(back===hands.fly&&[hands.drive,hands.brace,hands.push,hands.fist,hands.screen,hands.fold,hands.cross,hands.cover,hands.trace,hands.curl].includes(front))||((back===hands.arc||back===hands.rear)&&(front===hands.cross||front===hands.gather||front===hands.screen||front===hands.fold))
  guideArm(hand,restA,restB,s,blend,a.arms[(s+1)/2],arc?hands.sweep:null)
  hand.style={}
  for(let name of ['temple','offer','book','greet','out']){
   const intensity=p=>p?.style?.[name]??(p===hands[name]?1:0)
   hand.style[name]=mix(intensity(restA),intensity(restB),blend)
  }
  if(side==='right'&&params.book){hand.style.book=1;hand.style.cover=params.angle??17}
  if(side==='right'&&params.hold){
   hand[0]+=1.1*sin(t*1.9);hand[1]+=.71*sin(t*2.8);hand[2]+=.52*sin(t*1.83)
  }
 }
 pose.spine=read(p=>p.spine,t-.045);pose.look=read(p=>p.look,t+.065)
 const rhythm=sin(t*2.81+a.id*1.4),breath=cos(t*2.35+a.id*1.3),surge=params.force??.28
 pose.spine[0]+=breath*.74;pose.spine[2]+=1.08*rhythm
 pose.look[1]+=1.74*sin(t*1.7+a.id);pose.look[0]+=1.07*rhythm;pose.look[2]+=1.05*sin(t*2.2)
 if(params.look)for(let i=0;i<3;i++)pose.look[i]+=params.look[i]
 if(params.spine)for(let i=0;i<3;i++)pose.spine[i]+=params.spine[i]
 pose.smile=f('smile',.24,t-.047);pose.mouth=max(0,f('mouth')*(a.id===1?1:.74)+.014*rhythm)
 pose.arch=f('arch',0,t+.11)
 pose.tense=sat(-pose.arch*1.53);pose.wide=sat(pose.arch)
 pose.gaze=params.gaze??f('gaze',.01,t+.14)+.092*sin(t*2.13)
 pose.up=params.up??f('up',.03,t+.093)
 const shut=(params.blinks||[]).reduce((x,v)=>max(x,sm(v-.088,v,t)*sm(v+.144,v+.025,t)),0)
 pose.blink=max(shut,f('blink'),params.shut||0);pose.wink=params.wink??f('wink')
 const legs=read(P,t-.11);pose.legR=legs.slice(0,6);pose.legL=legs.slice(6)
 if(a.id>1){
  // Old friends with different tempos. The long hem moves past
  // the leading foot before the trailing knee recovers.
  const lead=a.id===2?0:1
  const hang=.5+.5*sin(t*2.718+.29+a.id*1.942)
  const phrase=.5+.5*cos(t*1.627+a.id*1.028)
  for(const [k,foot] of [pose.legR,pose.legL].entries()){
    const take=k===lead,p=take?hang:1-hang
    const sweep=surge*(.38+.47*(take?phrase:1-phrase))
    foot[0]=foot[0]*.361+(take?2.46:-1.67)+2.61*(p-.41)
    foot[1]=foot[1]*.424+(take?1.31:3.46)+(4.66+7.17*p)*sweep
    foot[2]=foot[2]*.562+.64*p
    foot[4]=foot[4]*.82+3.32+5.631*p+5.42*sweep
  }
 }
 pose.pos=(params.pos||[0,0,0]).slice();pose.turn=(params.turn||[0,0,0]).slice()
 pose.waist=params.waist||[0,-pose.spine[1]*.22,-pose.spine[2]*.14]
 pose.sway=(params.sway||[3.2*sin(t*1.92+a.id)-surge*9,2*sin(t*1.71)+surge*6,-3-surge*13]).slice()
 // Sample recent poses instead of integrating per frame. This keeps inertia
 // continuous when the film is rendered in independently resumable chunks.
 const lag=read(p=>p.spine,t-.282),lag2=read(p=>p.spine,t-.44)
 const recoil=lag.map((v,i)=>(v-pose.spine[i])-.38*(lag2[i]-v))
 const drift=(v,maxDist)=>Math.tanh(v/maxDist)*maxDist
 pose.sway[0]+=drift(-.36*recoil[1]+.92*recoil[2],13)
 pose.sway[1]+=drift(.22*recoil[0]+Math.abs(recoil[1])*.091,5)
 pose.sway[2]+=drift(-.71*recoil[0],12)
 pose.force=surge
 pose.dress=params.dress||[max(-9,-surge*5)+.081*recoil[0],1.73*sin(t*1.29)+.22*recoil[1],2.1*rhythm+.14*pose.sway[0]+.14*recoil[2]]
 pose.lift=params.lift??f('lift')
 if(params.floor){
  const [x,z,stance=9,dx=0,dz=0]=params.floor
  const dy=params.depth??4+breath*.84
  const yaw=(pose.turn[1]||0)*deg
  pose.pos[0]+=x*cos(yaw)+z*sin(yaw);pose.pos[1]-=dy;pose.pos[2]+=z*cos(yaw)-x*sin(yaw)
  const level=a.level
  pose.floorLevel=params.landing??params.pos?.[1]??0
  pose.tuck=sm(12,60,dy)*(1-(params.release||0))
  pose.waist=[0,0,0]
  pose.plant=[[[dx-stance-x,-level+dy,dz-z+9],-7,0,params.release||0],[[dx+stance-x,-level+dy,dz-z-1],8,0,params.release||0]]
 }
 if(params.book){pose.right.orientation=rotQ(params.tilt??-35,12,3).multiply(rotQ(-4.73))}
 params.edit?.(pose)
 a.pose(pose,t)
 return pose
}
export function testMotion(i,t){
 return [
 [[0,'listen'],[.42,'weigh'],[1.02,'draw'],[1.47,'snap'],[2.09,'raise'],[2.72,'offer'],[3.31,'gaze']],
 [[0,'hinge'],[.51,'lean'],[.98,'vault'],[1.46,'zoom'],[1.95,'dodge'],[2.51,'wheel'],[3.33,'spark']],
 [[0,'page'],[.53,'read'],[1.14,'amend'],[1.74,'script'],[2.39,'wing'],[3.38,'send']],
 [[0,'calm'],[.53,'see'],[1.29,'pull'],[1.84,'part'],[2.46,'open'],[3.12,'know']]
 ][i]
}