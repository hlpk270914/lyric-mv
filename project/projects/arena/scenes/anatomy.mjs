import {palm} from './manus.mjs'
import {T,S,PI,deg,tau,sin,cos,sqrt,max,min,sat,abs,mix,sm,vec,v3,group,joint,rot,ball,block,loft,grid,pipe,wire,ring,strap,comet,prism,bow,sun,brass,snow,skin,plum,night,lightGold,compact,tint,blend,U,put} from './atelier.mjs'
import {jewelry} from './filigree.mjs'
import {coiffure,tresses} from './coiffure.mjs'
import {portrait} from './portraits.mjs'
import {lower,bodice,sleeves,tassel,velvet,gloss,ube,alba,green,deepGreen,tea,ochre,lace,azure,magenta} from './couture.mjs'
const yAxis=vec(0,1,0),zAxis=vec(0,0,1),xAxis=vec(1,0,0)
export const rotQ=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x*deg,y*deg,z*deg,'YXZ'))
function basis(x,y,z){return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}
function safeNormal(d,r){
 const p=r.clone().addScaledVector(d,-d.dot(r))
 return p.lengthSq()<.0001?(abs(d.x)<.97?xAxis:yAxis).clone().cross(d).normalize():p.normalize()
}
function down(d,x){
 const y=d.clone().negate().normalize(),right=safeNormal(y,x)
 return basis(right,y,right.clone().cross(y))
}
function two(target,pole,a,b){
 const L=target.length(),d=target.clone().normalize(),m=max(abs(a-b)+.02,min(a+b-.008,L)),x=(a*a-b*b+m*m)/(m*2)
 const elbow=safeNormal(d,pole).multiplyScalar(sqrt(max(.0001,a*a-x*x))).addScaledVector(d,x)
 const tip=d.multiplyScalar(m)
 return {elbow,tip,delta:L-m}
}
import {footwear,tread} from './shoes.mjs'
function legs(hip,s,id,level){
 const L=(level-14-(id<2?8.26:7.35))*.513,B=(level-14-(id<2?8.26:7.35))*.487
 const thigh=joint(hip,[s*5.97,-14,0],'leg'+s),calf=joint(thigh,[0,-L,0],'shin'+s),ankle=joint(calf,[0,-B,0],'ankle'+s)
 loft(thigh,[[2.06,6.56,7.59],[-.34,7.17,8.12],[-L*.29,7.16,7.54],[-L*.59,5.723,6.231],[-L*.87,4.43,4.67],[-L,4.08,4.31]],skin,1)
 loft(thigh,[[4.3,7.31,8.11],[-3.04,7.69,8.34],[-6.71,7.49,8.03]],id<2?velvet:alba,6)
 if(id===1&&s===-1){
  loft(thigh,[[-15,7.18,7.66],[-17.42,6.98,7.42]],velvet,6)
  for(const y of [-15,-17.42])wire(thigh,u=>[7.17*sin(u*tau),y,7.61*cos(u*tau)],.081,0xd49c83,4,{n:48})
  comet(thigh,-.46,-16.19,7.72,1.66);tassel(thigh,-.46,-16.97,7.69,.86,null)
 }
 ball(calf,0,0,0,4.13,4.24,4.32,skin,1)
 loft(calf,[[0,4.09,4.31,0,0],[-B*.17,4.32,4.28,0,-.69],[-B*.37,4.87,5.07,0,-1.21],[-B*.68,3.79,4.27,0,-.56],...(id<2?[[-B*.84,3.356,3.422,0,-.069],[-B*.892,2.76,2.864,0,0]]:[[-B+8.63,3.075,3.227,0,-.085],[-B+5.13,2.636,2.732,0,-.039]])],skin,1)
 if(id<2)ball(ankle,0,0,0,2.86,2.997,3.131,0xfef2ff,6)
 footwear(ankle,s,id,joint(calf,[0,-B,0],"spat"+s))
 function plant(target,heading=0,heel=0,release=0){
  if(release>=1)return 0
  const prior=release>0?[thigh,calf,ankle].map(o=>o.quaternion.clone()):null
  const ankleQ=rotQ(heel,heading,0),shoeDepth=id<2?8.26:7.35,offset=vec(0,-shoeDepth,3.27).applyQuaternion(ankleQ)
  // Roll over the actual profile of the toe box. Preserve lateral and
  // forward contact as the ankle rises and roll the pressure point.
  support.position.set(0,-shoeDepth,3.27)
  if(heel>.001){
   const a=heel*deg
   let minY=1e3
   for(let j=0;j<=22;j++){
    const t=cos(tau*j/44),[y,z]=tread(t,id<2)
    const h=y*cos(a)-z*sin(a)
    if(h<minY){minY=h;support.position.set(0,y,z)}
   }
   const dz=12.13*cos(a)+(shoeDepth-.91)*sin(a)-8.86
   offset.set(sin(heading*deg)*dz,minY,cos(heading*deg)*dz)
  }
  const to=v3(target).clone().sub(offset).sub(thigh.position)
  const {elbow,tip,delta}=two(to,vec(.12*s,.03,1),L,B)
  const a=down(elbow,xAxis),b=down(tip.clone().sub(elbow),xAxis)
  thigh.quaternion.copy(a);calf.quaternion.copy(a).invert().multiply(b)
  ankle.quaternion.copy(b).invert().multiply(ankleQ)
  if(prior)for(const [i,o] of [thigh,calf,ankle].entries())o.quaternion.slerp(prior[i],release)
  return delta
 }
 const sole=joint(ankle,[0,-(id<2?8.26:7.35),3.27],'sole'+s)
 const support=joint(ankle,[0,-(id<2?8.26:7.35),3.27],'contact'+s)
 function pose(a=[0,0,0,0,0,0]){
  support.position.copy(sole.position)
  const [bend=0,knee=0,out=0,turn=0,foot=0,twist=0]=a
  // Recover the knee beside the other boot, in the pelvis frame.
  // We soften the inward limit only during the free swing. The sole
  // targets below are still solved in full when there is a support.
  const air=id===1?1.846:id===0?1.084:.491
  const arc=(air+.087)-out
  const turnout=a[6]?out:out+.5*(arc+sqrt(arc*arc+2.19))
  rot(thigh,-bend,turn,turnout*s);rot(calf,knee,0,0);rot(ankle,foot,twist,0)
 }
 return {thigh,calf,ankle,sole,support,pose,plant,L,B}
}
export function wrist(data,s){
 const [fx,fy,fz,ux,uy,uz]=data.slice(6)
 const f=vec(fx*s,fy,fz).normalize(),n=safeNormal(f,vec(ux*s,uy,uz))
 return basis(n.clone().cross(f),n,f)
}
// Interpolate the elbow's bending plane in SO(3). Interpolating both the
// target and the pole in Cartesian coordinates can make them collinear
// for a single frame during a large sweep, flipping an entire sleeve.
const fallAxis=vec(0,-1,0)
function armPlane(data,s,L,B){
 const delta=vec(data[0]*s,data[1],data[2])
 const pole=vec(data[3]*s,data[4],data[5])
 const d=delta.clone().normalize(),e=safeNormal(d,pole)
 const q=basis(d.clone().cross(e),d.clone().negate(),e.clone().negate())
 const {elbow,tip}=two(delta,pole,L,B),low=tip.clone().sub(elbow)
 return {q,bend:low.angleTo(elbow),up:down(elbow,xAxis),fore:down(low,xAxis)}
}
export function guideArm(hand,left,right,s,weight,arm,waypoint){
 const {L,B}=arm
 const p=armPlane(left,s,L,B),q=armPlane(right,s,L,B)
 const r=waypoint?armPlane(waypoint,s,L,B):null
 const curve=name=>r?p[name].slerp(r[name],weight).slerp(r[name].slerp(q[name],weight),weight):p[name].slerp(q[name],weight)
 const guide=curve('q')
 const angle=mix(p.bend,q.bend,weight),reach=sqrt(L*L+B*B+2*L*B*cos(angle))
 const direction=fallAxis.clone().applyQuaternion(guide)
 const pole=zAxis.clone().negate().applyQuaternion(guide)
 hand.splice(0,6,direction.x*reach*s,direction.y*reach,direction.z*reach,pole.x*s,pole.y,pole.z)
 hand.elbowRoll=[curve('up'),curve('fore')]
 // Roll into the salute in forearm space, keeping the fingertips moving
 // with the elbow as the hand leaves the cheek.
 if((left===nearFace&&right[1]<-32)||(right===nearFace&&left[1]<-32)){
  const local=p.fore.clone().invert().multiply(wrist(left,s)).slerp(q.fore.clone().invert().multiply(wrist(right,s)),weight)
  hand.orientation=hand.elbowRoll[1].clone().multiply(local)
 }
}
function rolled(dir,prior){
 if(!prior)return down(dir,xAxis)
 const y=fallAxis.clone().applyQuaternion(prior)
 return new T.Quaternion().setFromUnitVectors(y,dir.clone().normalize()).multiply(prior)
}
function armature(chest,s,id,h,w,skirt){
 const L=[22.8,22.14,23.39,22.83][id],B=[20.63,20.16,21.7,22.12][id]
 const shoulder=joint(chest,[s*w,h,0],'shoulder'+s),arm=joint(shoulder,[0,-L,0],'elbow'+s),hand=joint(arm,[0,-B,0],'palm'+s)
 ball(shoulder,0,0,0,4.07,3.97,4.09,skin,1,{res:24})
 loft(shoulder,[[.45,3.97,3.97],[-5.41,3.93,3.89],[-L*.57,3.45,3.51],[-L,2.74,2.83]],skin,1)
 ball(arm,0,0,0,2.74,2.79,2.84,skin,1)
 const gusset=sleeves(shoulder,arm,s,id,L,B)
 const fist=palm(hand,s,id,B),center=joint(hand,[0,1.71,4.45],'center'+s)
 function pose(data,ease=1){
  const [x,y,z,px,py,pz,fx,fy,fz,ux,uy,uz,curl=.25,spread=.3,point=0]=data
  const v=vec(x*s,y,z),pole=vec(px*s,py,pz)
  // Arc lowered wrists round the waist, preserving arm length. A cloth
  // grip and a planted hand are explicit contact poses and take priority.
  const through=chest.quaternion
  const local=v.clone().add(shoulder.position).applyQuaternion(through)
  if(ease>0&&local.y<10&&!data.style?.book&&!data.style?.quill){
   const side=local.x*s,depth=local.z,d=Math.hypot(side,depth)
   const pad=sm(10,-8,local.y)*ease
   const radius=21.8+6.9*sm(7,-24,local.y)
   const deficit=radius-d,c=10*Math.tanh(.05*(deficit+sqrt(deficit*deficit+31)))*pad
   const push=vec(s*(16+.45*side),0,depth*.85+2.23).normalize().multiplyScalar(c)
   const force=push.applyQuaternion(through.clone().invert())
   const length=v.length()
   v.add(force).setLength(length)
   pole.addScaledVector(force,.012)
  }
  const {elbow,tip,delta}=two(v,pole,L,B)
  // Let the free elbow lead around the belt. Keep the full length of both
  // bones. The wrist follows on a smaller arc. At a prescribed contact the
  // hand takes precedence so the body can lower over the crystal.
  if(id<2&&ease>.001&&!data.air){
   const chart=skirt.quaternion.clone().invert().multiply(through)
   const base=shoulder.position.clone().applyQuaternion(chart)
   const E=elbow.clone().applyQuaternion(chart).add(base)
   const W=tip.clone().applyQuaternion(chart).add(base)
   const lead=(p,off=0)=>{
    const X=p.x,Z=p.z,d=sqrt(X*X+1.09*Z*Z+.18)
    const bow=id===1&&s<0?sm(-1,11,Z)*sm(6.9,18.4,-X):0
    const side=id===1&&s<0?sm(5,19,-X):0
    const width=(id===1?17.52:16.94)+sm(10.4,1.73,p.y)*(3.11+2.16*side+2.38*bow)+off
    const delta=width-d
    const pressure=.512*(delta+sqrt(delta*delta+5.4))*sm(14.5,3.51,p.y)*sm(-37,-11,p.y)*sm(.02,.891,ease)
    const n=vec(X+2.7*s,1.59,Z+1.58)
    return n.normalize().multiplyScalar(9.37*Math.tanh(pressure/9.37))
   }
   const high=lead(E),cross=lead(E.clone().lerp(W,.439),-.57),hand=lead(W,-1.18)
   const aim=E.clone().addScaledVector(high,.931).addScaledVector(cross,.573)
   const next=aim.sub(base).setLength(L).add(base)
   const exit=W.clone().addScaledVector(hand,.824).addScaledVector(cross,.846).addScaledVector(high,.136)
   const end=exit.sub(next).setLength(B).add(next)
   const inverse=chart.invert()
   elbow.copy(next).sub(base).applyQuaternion(inverse)
   tip.copy(end).sub(base).applyQuaternion(inverse)
  }
  const a=rolled(elbow,data.elbowRoll?.[0]),b=rolled(tip.clone().sub(elbow),data.elbowRoll?.[1])
  // Let the free shoulder open toward the outside of the turn.
  // Both segments travel on one arc about the socket. Keep the original
  // wrist roll and the exact reach of any planted or writing hand.
  const fan=id===1&&!data.air&&!data.style?.book&&!data.style?.quill&&ease>0?
    -s*sm(1.4,35.7,-tip.z)*(.314+.312*sm(29.,-.2,s*tip.x))*sm(.12,.81,ease):0
  if(fan){
   const arc=new T.Quaternion().setFromAxisAngle(yAxis,fan)
   a.premultiply(arc);b.premultiply(arc)
  }
  shoulder.quaternion.copy(a);arm.quaternion.copy(a).invert().multiply(b)
  if(gusset){
    const parentAxis=fallAxis.clone().applyQuaternion(arm.quaternion.clone().invert())
    const reach=new T.Quaternion().setFromUnitVectors(fallAxis,parentAxis)
    gusset.quaternion.identity().slerp(reach,.5)
  }
  const q=wrist(data,s)
  const facing=data.orientation||q
  const drape=id===0&&s<0?sm(.967,.268,ease):0
  const aim=drape>0?facing.clone().slerp(new T.Quaternion(.83469423,.06292352,-.51190162,.19308783).normalize(),drape):facing
  hand.quaternion.copy(b).invert().multiply(fan?aim.clone().premultiply(new T.Quaternion().setFromAxisAngle(yAxis,fan)):aim)
  // Limit the swing only. The palm can still roll freely during a flourish.
  const along=zAxis.clone().applyQuaternion(hand.quaternion)
  const swing=along.angleTo(fallAxis)
  if(swing>53*deg){
   const soft=deg*(53+20*Math.tanh((swing/deg-53)/20))
   hand.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(along,fallAxis).slerp(new T.Quaternion(),soft/swing))
  }
  if(data.style?.quill){
    // Lift the feather past the scalloped cuff. The line from the
    // wrist back to the elbow is measured in the writer's palm frame.
    const toElbow=yAxis.clone().applyQuaternion(hand.quaternion.clone().invert())
    if(data.style.plume!=null){
     const aim=vec(-.572,.287,-.77).normalize()
     hand.quaternion.multiply(new T.Quaternion().identity().slerp(new T.Quaternion().setFromUnitVectors(aim,toElbow),data.style.plume))
    }else{
     // Opening the wrist during the aerial stroke keeps the other
     // end of the quill clear of the flounce.
     const home=vec(0,0,-1)
     const ang=home.angleTo(toElbow)
     const soft=deg*(21+7.3*Math.tanh(Math.max(0,ang/deg-21)/7.3))
     if(ang>soft)hand.quaternion.multiply(new T.Quaternion().identity().slerp(new T.Quaternion().setFromUnitVectors(home,toElbow),1-soft/ang))
    }
  }
  fist.pose(curl,spread,point,id===0&&s<0?sm(.14,.65,1-ease):0,data.style)
  return delta
 }
 return {shoulder,arm,hand,center,fist,pose,L,B}
}
export const proportions=[
 [106,22.56,15.48,14.08,10.12],
 [104.5,22.41,15.21,13.76,9.54],
 [113,23.56,16.51,14.86,10.81],
 [110,24.13,16.08,14.49,10.21]]
export const rest=[15.5,-37.2,13.4,1,-.36,-.76,.16,-1,.32,-1,.08,.26,.27,.21,0]
export const palmUp=[17,-8,21,.71,-1,-.78,.45,.32,1,-.11,1,0,.22,.42,0]
export const point=[32.12,27.03,5.84,.42,-1,-.22,1,.51,.37,-.11,-1,-.22,.13,.43,1]
export const nearFace=[-.78,3.61,11.93,.26,-1,.21,-.93,.45,-.15,.08,-.79,-.82,.37,.27,.68]
export function buildActor(world,id){
 const [level,h,neckH,w,r]=proportions[id]
 const root=joint(world,[0,0,0],['Carbon','Neon','Fable','Astra'][id]),hip=joint(root,[0,level,0],'pelvis'),chest=joint(hip,[0,0,0],'spine')
 const skirt=joint(hip,[0,0,0],'garments')
 const neck=joint(chest,[0,h+6.6,0],'neck'),head=joint(neck,[0,neckH-6.6,0],'head'),hair=joint(chest,[0,h+neckH-11,0],'locks')
 const face=portrait(head,id),chains=jewelry(head,id)
 coiffure(head,id);tresses(hair,id)
 ball(hip,0,-8,0,12.12,11.03,9.11,id<2?velvet:alba,6)
 bodice(chest,id,r,h,w)
 const {tail,clasp}=lower(skirt,id,r,level)
 const arms=S.map(s=>armature(chest,s,id,h,w,skirt)),feet=S.map(s=>legs(hip,s,id,level))
 compact(root)
 const collection=new Map(),wind=vec(),grip=vec(),leftFingers=vec(),rightFingers=vec(),gust={value:0}
 const hairFall=new T.Matrix4(),tuckFrame=new T.Matrix4(),torsoSpace=new T.Matrix4(),roots=new T.Matrix4(),falling=new T.Matrix4().makeTranslation(0,-11,0)
 const guards=Array.from({length:38},()=>new T.Vector4(0,1000,0,0))
  const sleeves=Array.from({length:12},()=>new T.Vector4(0,1000,0,0))
 const rightKnee=vec(),leftKnee=vec(),hem=new T.Vector4(-1e4,0,id,0)
 let faces=0,parts=0
 root.traverse(o=>{
  if(o.isMesh){
   faces+=o.geometry.index.count/3;parts++
   if(!Number.isFinite(o.geometry.boundingSphere.radius))throw Error('invalid vertices '+o.parent.name)
   o.layers.enable(1)
   const m=o.material
   if(o.parent===skirt||o.parent===tail||o.parent===hair){
    const tag=o.parent===skirt?20:o.parent===tail?40:60,mark=o.geometry.attributes.mark
    for(let j=0;j<mark.count;j++)mark.setW(j,tag+mark.getW(j))
   }
   if(id>=2&&(o.parent.name==='spat-1'||o.parent.name==='spat1')){
      const mark=o.geometry.attributes.mark
      for(let j=0;j<mark.count;j++)mark.setW(j,o.parent.name==='spat-1'?-91:-89)
   }
   if(!collection.has(m)){
    const c=new T.ShaderMaterial({uniforms:{...m.uniforms,player:{value:id},torsoSpace:{value:torsoSpace},throatrig:{value:neck.quaternion},heelR:{value:feet[0].ankle.quaternion},heelL:{value:feet[1].ankle.quaternion},roots:{value:roots},sleeves:{value:sleeves},guards:{value:guards},rightKnee:{value:rightKnee},leftKnee:{value:leftKnee},hem:{value:hem},wind:{value:wind},grip:{value:grip},hairFall:{value:hairFall},tuckFrame:{value:tuckFrame},leftFingers:{value:leftFingers},rightFingers:{value:rightFingers},gust},vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,defines:m.defines,side:T.DoubleSide})
    collection.set(m,c)
   }
   o.material=collection.get(m)
   // All characters share one depth pass. Restore the actual character's
   // deformation controls before casting its shadow, including the skirt grip.
   o.onBeforeRender=(renderer,scene,cam,geom,mat)=>{
    if(mat.colorWrite===false&&mat.uniforms?.grip){
     mat.uniforms.grip.value.copy(grip);mat.uniforms.hairFall.value=hairFall;mat.uniforms.tuckFrame.value=tuckFrame;mat.uniforms.sleeves.value=sleeves;mat.uniforms.guards.value=guards;mat.uniforms.roots.value=roots;mat.uniforms.throatrig.value=neck.quaternion
     mat.uniforms.heelR.value=feet[0].ankle.quaternion;mat.uniforms.heelL.value=feet[1].ankle.quaternion
     mat.uniforms.rightKnee.value.copy(rightKnee);mat.uniforms.leftKnee.value.copy(leftKnee);mat.uniforms.hem.value.copy(hem)
     mat.uniforms.leftFingers.value.copy(leftFingers);mat.uniforms.rightFingers.value.copy(rightFingers);mat.uniforms.wind.value.copy(wind)
     mat.uniforms.gust.value=gust.value;mat.uniformsNeedUpdate=true
    }
   }
  }
 })
 const eyes=joint(head,[0,0,8.25],'gaze')
 function pose(a,t=0){
  const {pos=[0,0,0],turn=[0,0,0],waist=[0,0,0],spine=[0,0,0],look=[0,0,0],left=rest,right=rest,legL=[0,0,1,0,0,5],legR=[0,0,1,0,0,-5],dress=[0,0,0],sway=[0,0,0],force=0}=a
  put(root,pos);rot(root,...turn);rot(hip,...waist);rot(chest,...spine)
  rot(neck,...look.map(n=>n*.58));rot(head,...look.map(n=>n*.42))
  rot(hair,look[0]*.021,look[1]*.064+(a.hairYaw??0),look[2]*.065)
  rot(skirt,...dress)
  if(tail)rot(tail,sin(t*1.43)*5+force*7+(a.tuck||0)*46,sin(t*1.06)*12+10-(a.tuck||0)*24,sin(t*1.21)*8+(a.tuck||0)*8)
  wind.set(...sway);gust.value=force
  face.update(a);chains(t,force)
  arms[0].pose(right,1-max(a.brace||0,a.lift||0));arms[1].pose(left)
  // Work in the space of the moving breastbone. The air-written stroke
  // is three dimensional and the drawn endpoint is the same index pad.
  function registerTip(data,i){
   const {x,y,z,weight,world,orient}=data.air,hand=arms[i],s=i?1:-1
   const finger=hand.fist.fingers[0]
   if(orient){
    const local=chest.getWorldQuaternion(new T.Quaternion()).invert().multiply(orient)
    data.orientation.slerp(local,weight)
    hand.pose(data)
   }
   const mark=()=>chest.worldToLocal(finger.tip.localToWorld(vec(0,0,world?finger.r*.65:0))).sub(hand.shoulder.position)
   const start=mark(),wanted=world?chest.worldToLocal(world.clone()).sub(hand.shoulder.position):vec(x,y,z)
   const goal=start.clone().lerp(wanted,weight)
   for(let j=0;j<(world?12:7);j++){
    const ds=goal.clone().sub(mark())
    if(ds.lengthSq()<.00000001)break
    data[0]+=ds.x*s;data[1]+=ds.y;data[2]+=ds.z
    hand.pose(data)
   }
  }
  if(left.air)registerTip(left,1)
  if(right.air)registerTip(right,0)
  rightFingers.set(0,0,1).applyQuaternion(arms[0].hand.quaternion)
  leftFingers.set(0,0,1).applyQuaternion(arms[1].hand.quaternion)
  feet[0].pose(legR);feet[1].pose(legL)
  if(a.plant)for(let i=0;i<2;i++)if(a.plant[i])feet[i].plant(...a.plant[i])
  root.updateMatrixWorld(true)
  torsoSpace.copy(hip.matrixWorld).invert()
  roots.copy(hair.matrixWorld).invert().multiply(head.matrixWorld).multiply(falling)
  skirt.worldToLocal(feet[0].calf.getWorldPosition(rightKnee))
  skirt.worldToLocal(feet[1].calf.getWorldPosition(leftKnee))
  hem.set(a.floorLevel??-1e4,a.tuck||0,id,a.brace||0)
  const inv=skirt.matrixWorld.clone().invert()
  hairFall.copy(inv).multiply(hair.matrixWorld)
  const follow=o=>vec().setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv)
  for(let i=0;i<2;i++){
   const {arm,hand,center,fist}=arms[i],wrist=follow(hand),palm=follow(center)
   for(const [j,pt] of [arms[i].shoulder,arm].entries()){
    const u=hair.worldToLocal(pt.getWorldPosition(vec()))
    guards[2*i+j].set(u.x,u.y,u.z,j===0?(id===2?8.02:5.41):(id<2?3.97:5.17))
   }
   const wristOuter=hair.worldToLocal(hand.getWorldPosition(vec()))
   guards[4+i].set(wristOuter.x,wristOuter.y,wristOuter.z,id<2?9.861:5.61)
   // Motion of the two cuffs is transferred to the outside locks.
   // Wrist, palm and distal pads follow the same solved hand as the shot.
   // The points round the perimeter include the brocade's gravity offset.
   {
     const base=6+16*i,invHair=hair.matrixWorld.clone().invert()
     const sample=(j,pt,r)=>{
       const q=pt.applyMatrix4(invHair)
       guards[base+j].set(q.x,q.y,q.z,r)
     }
     sample(0,center.getWorldPosition(vec()),5.37)
     for(let j=0;j<4;j++)sample(1+j,fist.fingers[j].tip.getWorldPosition(vec()),2.89)
     if(id>=2){
       // Volume of the full sleeve follows the elbow and its bias cuff.
       for(let j=0;j<11;j++){
         const v=j/10
         const f=arm.localToWorld(vec(0,-v*arms[i].B,0))
         sample(j+5,f,5.83+.97*sin(v*PI)+.86*sm(.82,.98,v))
       }
     }else{
     const B=arms[i].B,N=id===1
     const local=vec(0,-1,0).transformDirection(arm.matrixWorld.clone().invert())
     const lift=sm(-.6,.48,local.y)
     for(let j=0;j<10;j++){
       const a=tau*j/10
       const r=3.33+(N?9.31:8.24)+1.31*cos(a*6+.87)+.34*sin(12*a-9)
       const p=vec(sin(a)*r,.69-B-(1-cos(a))*(N?6.15:7.52),r*cos(a)-(N?6.14:5.07))
       const soft=sm(5,22,-p.y)
       p.y+=max(0,-p.y-7.7)*lift*.147
       p.x=p.x*(1-.043*lift*soft)+local.x*soft*(1.76+1.19*lift)
       p.z=p.z*(1-.043*lift*soft)+local.z*soft*(1.76+1.19*lift)
       const rad=Math.hypot(p.x,p.z),hang=sm(4.7,10.75,rad)*soft,swag=sm(1.9,12.7,-p.y-B+3.55)*sm(4,9.4,rad)
       p.y+=swag*lift*6.68
       p.addScaledVector(local,hang*(2.19+4.43*lift)+swag*(2.91+10.94*lift))
       p.x+=hang*(.53+.17*lift)*local.x;p.z+=hang*(.53+.17*lift)*local.z
       const pt=arm.localToWorld(p)
       sample(j+5,pt.clone(),5.12)
       if(j===5)sample(15,pt.add(vec(0,-5.41,0)),3.21)
     }
     }
   }
   const cap=follow(arm),middle=cap.clone().lerp(wrist,.33)
    sleeves[8+i*2].set(cap.x,cap.y,cap.z,id<2?5.21:4.72)
    sleeves[9+i*2].set(middle.x,middle.y,middle.z,id<2?5.23:4.91)
    const samples=[follow(arm).lerp(wrist,.68),wrist,palm,follow(fist.fingers[0].tip).lerp(palm,.24)]
   for(let j=0;j<4;j++){
    const p=samples[j],r=[5.4,4.59,3.4,2.35][j]
    sleeves[i*4+j].set(p.x,p.y,p.z,r)
   }
  }
  if(clasp){
   grip.set(0,0,0)
   tuckFrame.elements[15]=0
   if(a.lift>0){
     tuckFrame.copy(skirt.matrixWorld).invert().multiply(arms[0].hand.matrixWorld)
     const corner=vec(...clasp)
     // The last small fold slides past the finger pad as it opens.
     const slip=sm(.644,.512,a.lift)*sm(.29,.452,a.lift)
     grip.copy(vec(-2.065,4.244+1.389*slip,5.454+.279*slip).applyMatrix4(tuckFrame)).sub(corner).multiplyScalar(sm(.151,.642,a.lift))
     tuckFrame.setPosition(corner)
     tuckFrame.elements[15]=sm(.127,.54,a.lift)
   }
  }
 }
 pose({})
 return {id,root,chest,hip,torsoSpace,head,eyes,skirt,hair,arms,feet,wind,grip,level,h,neckH,face,chains,pose,parts,faces}
}
export const original=[
 {turn:[0,17.6,0],spine:[0,4,4],look:[-1,-36.6,17.69],lift:1,smile:.39,gaze:.69,right:[31.7,-28.7,11.8,1,-.62,-.57,.36,-.91,.38,-.88,.1,.63,.624,.12,0],left:[19.4,-8.77,22.1,.58,-1,-.89,.31,.23,.97,-.28,.96,.17,.134,.45,0],legR:[11.61,10.87,-10.44,-1,11.57,-7,1],legL:[-5.1,6.31,-3.79,-3,-9.1,-8,1],sway:[1,1,-1],hairYaw:-14},
 {turn:[0,42,0],dress:[-2,2,1.9],spine:[-4,-1,6],look:[-.35,-49,14.6],smile:.96,gaze:.65,mouth:.94,right:[37.64,18.82,6.3,.59,-1,-.25,1,.51,.13,-.24,-1,-.52,.13,.43,1],left:[25.3,-27,15.7,.71,.06,-1,1,.28,.63,.52,.24,.89,.023,.93,0],legR:[56.77,138,-8.92,8,26,-9,1],legL:[-10.41,4.9,-2.3,0,6.76,-2,1],sway:[6,-.5,-2],hairYaw:-33},
 {turn:[0,-13,0],dress:[0,13.7,0],spine:[0,1,-5],look:[6,5,21.61],gaze:.44,up:.06,smile:.7,wide:-.51,right:[10.93,-19.56,25,.71,-1,-.31,-.31,.62,1,-.06,1,-.42,.159,.27,0],left:[21.36,2.09,17.13,.21,-1,-.27,1,.31,.409,-.247,1,.26,.21,.48,0],legL:[-5.21,1.82,-3.64,0,-1.94,4,1],legR:[5.94,2,-1.98,2.51,-1,-7,1],sway:[1,2,-3],hairYaw:16},
 {turn:[0,20.4,0],dress:[0,-13.8,.97],spine:[0,3,1],look:[8,-6.97,-18.6],smile:.47,gaze:-.77,right:[16.36,-30.26,25.87,.911,-1,-.41,.513,-.834,.396,.61,.41,.944,.063,.672,0],left:nearFace,legR:[2.51,1,-.58,2,2,-8,1],legL:[.67,2,-.79,2,3,4,1],sway:[3,2,-6],hairYaw:-22}
]

// Gesture weights can be interpolated independently from wrist rotation.
palmUp.style={offer:1}
nearFace.style={temple:1}
original[0].left.style={offer:1}
original[1].left.style={out:1}
original[2].right.style={book:1}
original[2].right.orientation=rotQ(-36,12,3).multiply(rotQ(-4.73))
original[2].left.style={offer:1}
original[3].right.style={greet:1}