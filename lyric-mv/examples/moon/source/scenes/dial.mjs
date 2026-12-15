import {tau,ease,cut,seed} from './brass.mjs';
export function instrument(k,scene){
  const {T,group,put,mesh,ring,disk,stars,wheel,instances,oval,stamp,lathe,mat,brass,gold,dark,edge,ivory,azure,blue,lacquer}=k;
  const dial=group(scene);
  dial.rotation.z=-.17;
  const copper=mat(0x783f29,.85,.35);
  disk(dial,lacquer,11,.14,-.67);
  lathe(dial,brass,[[2.4,-.43],[2.48,-.24],[2.46,-.09],[2.41,-.025],[2.375,-.09],[2.37,-.31]]);
  disk(dial,blue,2.45,.21,-.42);
  ring(dial,dark,2.13,.1,-.21);
  const edgeTeeth=group(dial);
  wheel(edgeTeeth,2.295,120,2.025,.055,-.235);
  ring(edgeTeeth,edge,2.258,.014,-.175);
  ring(edgeTeeth,dark,2.21,.024,-.18);
  stars(edgeTeeth,ivory,2.212,120,-.158,5,.012);
  disk(dial,brass,2.017,.15,-.23);
  disk(dial,lacquer,1.996,.175,-.196);
  ring(dial,edge,1.995,.029,-.123);
  ring(dial,brass,1.958,.006,-.102);
  ring(dial,brass,1.61,.015,-.094);
  const calendar=group(dial);
  const box=new T.BoxGeometry(1,1,1);
  instances(calendar,box,gold,192,(o,i)=>{
    const a=i*tau/192,rd=i%16===0?1.794:i%4===0?1.862:1.898;
    o.rotation.z=a;o.position.set(rd*Math.cos(a),rd*Math.sin(a),-.09);
    o.scale.set(i%16===0?.25:i%4===0?.145:.065,i%16===0?.024:i%4===0?.012:.008,.028);
  });
  for(let i=0;i<12;i++){
    const a=(i+.5)*tau/12;
    stamp(calendar,i%3?gold:edge,1.715*Math.cos(a),1.715*Math.sin(a),-.09,.047,i%3?.072:.092,.011,a+Math.PI/2);
    const b=i*tau/12;
    oval(calendar,ivory,1.715*Math.cos(b),1.715*Math.sin(b),-.071,.024);
  }
  const mechanism=group(dial);
  wheel(mechanism,1.507,84,1.349,.06,-.138,brass);
  ring(mechanism,edge,1.411,.009,-.07);
  ring(mechanism,dark,1.377,.019,-.076);
  stars(mechanism,copper,1.455,84,-.076,7,.017);
  disk(dial,azure,1.34,.12,-.108);
  const navy=mat(0x0b1d30,.46,.46),moon=group(dial);
  disk(moon,navy,1.298,.042,-.049);
  for(const [r,m,z,w] of [[1.295,gold,-.027,.012],[1.26,brass,-.026,.004],[1.105,edge,-.024,.003],
    [.91,brass,-.02,.005],[.86,brass,-.022,.0025],[.65,brass,-.022,.0045],[.37,gold,-.022,.004]])ring(moon,m,r,w,z);
  stars(moon,gold,1.155,120,-.024,10,.006);
  for(const sign of [-1,1]){
    ring(moon,brass,.86,.004,-.016,sign*.29,.079);
    ring(moon,edge,.433,.003,-.016,sign*.692,-.155);
  }
  const points=new T.SphereGeometry(1,8,5);
  const specks=instances(moon,ivory,325,(o,i)=>{
    const r=Math.sqrt(seed(i*3))*1.23,a=seed(i*3+1)*tau;
    const sz=.001+seed(i*3+2)**4*.008;
    o.position.set(Math.sin(a)*r,Math.cos(a)*r,-.015);o.scale.setScalar(sz);
  });
  specks.castShadow=false;
  for(let i=0;i<20;i++){
    const a=i*tau/20,r=i%2===0?.805:1.02;
    stamp(moon,i%3?gold:ivory,r*Math.sin(a),r*Math.cos(a),-.013,.011+i%3*.004,.026+i%3*.009,.004,-a);
  }
  const gears=[];
  function movement(x,y,r,teeth,reverse,phase,z){
    const body=group(dial,x,y,z),spin=group(body);
    disk(body,dark,r*1.105,.13,-.032);
    disk(body,lacquer,r*1.04,.094,.007);
    wheel(spin,r,teeth,r*.745,.042,.058,reverse?copper:brass);
    const arms=group(spin);
    instances(arms,box,reverse?brass:gold,6,(o,i)=>{
      const a=i*tau/6;o.position.set(.41*r*Math.cos(a),.41*r*Math.sin(a),.075);
      o.scale.set(.75*r,.094*r,.045);o.rotation.z=a;
    });
    ring(spin,edge,.88*r,.008,.102);
    ring(spin,gold,.755*r,.006,.102);
    disk(spin,brass,.26*r,.062,.067);
    disk(body,gold,.16*r,.025,.111);
    ring(body,dark,.11*r,.006,.126);
    oval(body,azure,0,0,.126,.085*r,.085*r,.07*r);
    gears.push({spin,teeth,reverse,phase});
  }
  movement(1.57,-.43,.497,29,0,.1,-.065);
  movement(1.44,.524,.426,25,1,.21,-.069);
  movement(-1.698,.168,.58,34,1,.16,-.07);
  movement(-1.594,-.735,.281,17,0,.26,-.054);
  movement(.725,-1.55,.358,21,1,.05,-.075);
  movement(-.68,1.765,.512,30,0,.14,-.078);
  for(let i=0;i<9;i++){
    const a=(i+.1)*tau/9;
    movement(3.06*Math.cos(a),3.06*Math.sin(a),.45+.23*seed(i),31+i%10,i%2,a,-.34);
  }
  const orbits=[group(dial),group(dial)];
  for(let i=0;i<2;i++){
    const base=orbits[i],r=2.15+i*.36;
    ring(base,i?brass:edge,r,.018,0);
    ring(base,gold,r+.079,.009,0);
    stars(base,brass,r,48,0,4,.015);
    for(let n=0;n<4;n++){
      const a=tau*n/4;
      oval(base,azure,r*Math.cos(a),r*Math.sin(a),0,.047,.047,.037);
      const trim=ring(base,brass,.056,.005,0,r*Math.cos(a),r*Math.sin(a));
      trim.rotation.y=.27;trim.rotation.x=.7;
    }
  }
  const hand=group(dial,0,0,.018);
  const pointer=new T.Shape();
  pointer.moveTo(.035,-.64);pointer.lineTo(.013,1.34);pointer.lineTo(.078,1.52);pointer.lineTo(0,1.916);pointer.lineTo(-.078,1.52);pointer.lineTo(-.013,1.34);pointer.lineTo(-.035,-.64);
  const needle=mesh(hand,new T.ExtrudeGeometry(pointer,{depth:.018,bevelSize:.005,bevelThickness:.004,bevelSegments:2}),edge);
  needle.receiveShadow=true;
  ring(hand,brass,.081,.016,.01,0,-.64);ring(hand,gold,.042,.01,.01,0,-.64);
  disk(dial,brass,.245,.08,.074);
  disk(dial,dark,.212,.03,.127);
  disk(dial,azure,.175,.022,.15);
  ring(dial,edge,.204,.014,.148);
  stars(dial,ivory,.209,24,.154,6,.01);
  const core=mat(0xf8ba69,.5,.18,{emissive:0xff862d});
  oval(dial,core,0,0,.156,.12,.12,.062);
  return {
    dial,advance(t,heat){
      const f=t*3,n=Math.floor(f);
      const pulse=n+ease(0,.28,f-n)-.037*Math.sin((f-n)*tau)*Math.exp(-(f-n)*4);
      const turn=pulse*.16+t*.82;
      for(const {spin,teeth,reverse,phase} of gears)spin.rotation.z=phase+(reverse?-1:1)*turn*tau/teeth;
      edgeTeeth.rotation.z=turn*tau/120;
      mechanism.rotation.z=-turn*tau/84;
      moon.rotation.z=-t*.031;
      hand.rotation.z=1.95-pulse*tau/180;
      calendar.rotation.z=t*.009;
      core.emissiveIntensity=.16+1.75*heat;
      for(let i=0;i<2;i++){
        const o=orbits[i];o.rotation.order='ZYX';
        o.rotation.set(.18+i*.09+.068*Math.sin(t*.32+i),.09+.17*i,(i?-.06:.08)*t+(i?2.91:.71));
        o.position.z=-.019;
      }
    }
  };
}
