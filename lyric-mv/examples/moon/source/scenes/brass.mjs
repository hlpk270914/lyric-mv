export const tau=Math.PI*2;
export const mix=(a,b,t)=>a+(b-a)*t;
export const cut=(a,b,t)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
export const ease=(a,b,t)=>{const h=cut(a,b,t);return h*h*h*(10+h*(6*h-15))};
export const seed=n=>{const v=Math.sin(n*67.12876+16.288)*45702.419;return v-Math.floor(v)};
export function kit(T){
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  function put(parent,node,x=0,y=0,z=0){
    parent.add(node);node.position.set(x,y,z);return node;
  }
  const group=(p,...pos)=>put(p,new T.Group(),...pos);
  function mat(color,metalness=.8,roughness=.28,options={}){
    return new T.MeshStandardMaterial({color,metalness,roughness,...options});
  }
  const brass=mat(0x9c5c31,.88,.35),gold=mat(0xd69c54,.84,.283),dark=mat(0x342124,.81,.41),
    edge=mat(0xefbd7b,.9,.25),azure=mat(0x123e50,.49,.25),blue=mat(0x07202e,.64,.31),lacquer=mat(0x07131e,.54,.37),
    ivory=mat(0xffcf7a,.36,.38,{emissive:0x8f420c,emissiveIntensity:.34});
  const sphere=new T.SphereGeometry(1,24,18);
  function mesh(p,geo,material,...xyz){
    const m=put(p,new T.Mesh(geo,material),...xyz);
    m.castShadow=m.receiveShadow=true;
    return m;
  }
  function oval(p,m,x,y,z,rx,ry=rx,rz=rx){
    const n=mesh(p,sphere,m,x,y,z);n.scale.set(rx,ry,rz);return n;
  }
  function tube(p,m,points,r=.01,n=24){
    const path=new T.CatmullRomCurve3(points.map(a=>v(...a)));
    return mesh(p,new T.TubeGeometry(path,n,r,7,false),m);
  }
  function ring(p,m,r,wire,z,x=0,y=0){
    return mesh(p,new T.TorusGeometry(r,wire,10,Math.max(48,Math.ceil(r*124))),m,x,y,z);
  }
  function disk(p,m,r,h,z,x=0,y=0){
    const node=mesh(p,new T.CylinderGeometry(r,r,h,Math.min(220,Math.max(32,Math.round(r*135)))),m,x,y,z);
    node.rotation.x=Math.PI/2;return node;
  }
  function lathe(p,m,profile){
    const shape=profile.map(([r,z])=>new T.Vector2(r,z));
    const n=mesh(p,new T.LatheGeometry(shape,180),m);n.rotation.x=Math.PI/2;return n;
  }
  function stars(p,m,r,count,z,step,rad=.01,phase=0){
    const g=new T.SphereGeometry(1,10,7);
    return instances(p,g,m,count,(o,i)=>{
      const a=phase+i*tau/count;
      o.position.set(Math.cos(a)*r,Math.sin(a)*r,z);
      const f=(i%step===0?1.6:1)*rad;o.scale.setScalar(f);
    });
  }
  function instances(p,geo,m,total,fn){
    const cl=put(p,new T.InstancedMesh(geo,m,total)),obj=new T.Object3D();
    for(let i=0;i<total;i++){
      obj.position.set(0,0,0);obj.rotation.set(0,0,0);obj.scale.set(1,1,1);
      fn(obj,i);obj.updateMatrix();cl.setMatrixAt(i,obj.matrix);
    }
    cl.instanceMatrix.needsUpdate=true;
    cl.castShadow=cl.receiveShadow=true;
    return cl;
  }
  function stamp(p,m,x,y,z,rx,ry,sz=.006,angle=0){
    const path=new T.Shape();
    path.moveTo(0,ry);
    path.bezierCurveTo(.1*rx,.23*ry,.19*rx,.12*ry,rx,0);
    path.bezierCurveTo(.17*rx,-.1*ry,.09*rx,-.23*ry,0,-ry);
    path.bezierCurveTo(-.09*rx,-.23*ry,-.15*rx,-.1*ry,-rx,0);
    path.bezierCurveTo(-.19*rx,.12*ry,-.1*rx,.23*ry,0,ry);
    const o=mesh(p,new T.ExtrudeGeometry(path,{depth:sz,bevelSize:sz*.34,bevelThickness:sz*.3,bevelSegments:2,curveSegments:6}),m,x,y,z);
    o.rotation.z=angle;return o;
  }
  function wheel(p,r,teeth,bore,depth,z,material=gold){
    const shape=new T.Shape();
    const angle=tau/teeth;
    const point=(k,h,initial=false)=>shape[initial?'moveTo':'lineTo'](Math.cos(k*angle)*h,Math.sin(k*angle)*h);
    for(let i=0;i<teeth;i++){
      point(i,r,i===0);point(i+.15,r);point(i+.255,r+r*2.05/teeth);
      point(i+.57,r+r*2.05/teeth);point(i+.72,r);
    }
    shape.closePath();
    const circle=new T.Path();circle.absarc(0,0,bore,0,tau,true);shape.holes.push(circle);
    const size=Math.min(.008,r/teeth*.21);
    return mesh(p,new T.ExtrudeGeometry(shape,{depth,bevelSize:size,bevelThickness:size,bevelSegments:2,curveSegments:80}),material,0,0,z);
  }
  return {T,put,v,mat,group,mesh,oval,tube,ring,disk,lathe,instances,stars,stamp,wheel,brass,gold,edge,dark,ivory,azure,blue,lacquer};
}

export function studio(T,renderer){
  // Procedural studio reflected in all polished metals, in linear scene space.
  const W=512,H=256,data=new Float32Array(W*H*4);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const v=j/H,u=i/W;
    const box=(x,y,w,h)=>Math.exp(-((Math.abs(u-x)/w)**6+(Math.abs(v-y)/h)**6));
    const top=box(.65,.75,.225,.037)+box(.15,.79,.18,.027)*.64;
    const fill=box(.92,.45,.033,.262)+box(.46,.54,.018,.22)+box(.31,.25,.22,.016)*.7;
    const warm=box(.27,.57,.059,.16)+box(.61,.39,.037,.025)+box(.18,.32,.08,.01);
    const ground=.06+.19*v+.05*Math.cos(11*v);
    const k=4*(i+j*W);
    data[k]=ground*.36+top*1.54+fill*1.5+warm*6.7;
    data[k+1]=ground*.64+top*3.02+fill*2.77+warm*3.12;
    data[k+2]=ground+top*5.7+fill*4.94+warm*1.25;
    data[k+3]=1;
  }
  const t=new T.DataTexture(data,W,H,T.RGBAFormat,T.FloatType);
  t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;
  const capture=new T.PMREMGenerator(renderer);
  const target=capture.fromEquirectangular(t);capture.dispose();t.dispose();
  return target.texture;
}
