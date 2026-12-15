import {seed,tau,mix,cut,ease} from './brass.mjs';

function silk(T,back){
  const map=document.createElement('canvas');
  map.width=1024;map.height=1024;
  const g=map.getContext('2d');
  g.scale(1024/1.26,-1024/1.65);g.translate(0,-.93);
  const grad=g.createRadialGradient(.07,.02,0,.12,.02,1.05);
  for(const [at,h] of [[0,'#5d301b'],[.135,'#a4652e'],[.26,'#edb46b'],[.37,'#ecce88'],[.52,'#8dc6ae'],[.67,'#419e9e'],[.82,'#14667c'],[.97,'#11294d'],[1,'#051832']])grad.addColorStop(at,h);
  g.fillStyle=grad;g.fillRect(0,-.72,1.26,1.65);
  for(let i=1;i<9500;i++){
    const u=seed(i),v=seed(20000+i);
    g.fillStyle=i%2?'#fff4c629':'#132b3329';
    g.fillRect(1.26*u,-.71+v*1.65,.003,.002);
  }
  for(let i=0;i<17;i++){
    const ang=i*.047-.14;
    g.strokeStyle=i%3?'#2b342821':'#fff7bc55';
    g.lineWidth=.0022;
    g.beginPath();g.moveTo(0,0);
    g.quadraticCurveTo(.51,.03+.55*Math.sin(ang),1.3,1.42*Math.sin(ang));g.stroke();
  }
  function oval(x,y,rx,ry,a,c){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,tau);g.fill();
  }
  const x=back?.386:.73,y=back?-.245:.384;
  const s=back?.68:1;
  for(const [r,c] of [[1.07,'#795526'],[1,'#f5d28a'],[.92,'#113e51'],[.79,'#0a2739'],[.69,'#031d2f']])
    oval(x,y,.109*s*r,.145*s*r,-.4,c);
  oval(x,y,.056*s,.068*s,-.37,'#fcc764');
  oval(x+.023*s,y+.013*s,.051*s,.055*s,-.38,'#153245');
  oval(x+.012*s,y+.023*s,.009*s,.009*s,0,'#fff3be');
  for(let i=0;i<62;i++){
    const a=seed(i+405)*tau,r=.166+.067*seed(i+780),sz=.003+seed(i+901)**3*.006;
    oval(x+Math.cos(a)*r*s,y+Math.sin(a)*r*s,sz,sz,0,'#fff0beae');
  }
  const tex=new T.CanvasTexture(map);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}
export function moth(k,scene){
  const {T,mat,group,oval,mesh,ring,tube,stamp,edge,ivory,brass,gold,blue,azure,dark}=k;
  const main=group(scene),body=group(main);
  const glow=mat(0xf4b24f,.42,.2,{emissive:0xff811a});
  const jewel=mat(0x087073,.5,.12,{emissive:0x044f4e,emissiveIntensity:.48});
  const tip=mat(0xfef0cf,.16,.31,{emissive:0xfca944});
  const materials=[false,true].map(back=>mat(0xfaefda,.25,.453,{side:T.DoubleSide,map:silk(T,back),emissive:0x9b761b}));
  oval(body,dark,0,.016,0,.108,.266,.099);
  oval(body,brass,0,.187,.014,.118,.136,.111);
  oval(body,azure,0,.266,.026,.091,.082,.085);
  oval(body,edge,0,.147,.088,.058,.124,.033);
  oval(body,glow,0,.137,.116,.031,.094,.016);
  for(let j=0;j<9;j++){
    const r=.081-.0063*j;
    oval(body,j%2===0?gold:blue,0,-.07-.044*j,-.004*j,r,.058,r*.93);
    const hoop=ring(body,edge,r,.008,-.004*j,0,-.071-.044*j);
    hoop.rotation.x=Math.PI/2;
  }
  oval(body,glow,0,-.475,-.029,.022,.064,.024);
  const wings=[],antennae=[],legs=[];
  for(const sign of [-1,1]){
    const half=group(body);half.scale.x=sign;
    oval(half,brass,.07,.279,.058,.043,.051,.034);
    oval(half,jewel,.074,.287,.076,.033,.036,.032);
    oval(half,ivory,.074,.306,.101,.009);
    const antenna=group(half,.05,.314,.032);antennae.push(antenna);
    tube(antenna,gold,[[0,0,0],[.036,.11,.034],[.104,.191,.01],[.21,.229,-.007]],.009);
    tube(antenna,edge,[[.21,.229,-.007],[.259,.215,-.009],[.269,.183,.01],[.231,.176,.028]],.006);
    oval(antenna,glow,.231,.176,.028,.014,.017,.014);
    for(let j=0;j<3;j++){
      const leg=group(half,.041,.194-j*.121,-.027);
      tube(leg,dark,[[0,0,0],[.095,.022,-.06],[.158,.064-j*.058,-.117],[.2,.09-j*.093,-.212]],.013);
      oval(leg,gold,.158,.064-j*.058,-.117,.018);
      tube(leg,gold,[[.2,.09-j*.093,-.211],[.226,.105-j*.09,-.222],[.241,.11-j*.091,-.218]],.009);
      legs.push({leg,j});
    }
    for(const back of [true,false]){
      const pivot=group(half,.061,back?-.053:.061,back?.001:.038);
      const shape=new T.Shape();
      shape.moveTo(0,0);
      if(!back){
        shape.bezierCurveTo(.146,.245,.545,.736,1.062,.789);
        shape.bezierCurveTo(1.145,.788,1.154,.697,1.049,.575);
        shape.bezierCurveTo(1,.476,1.057,.392,.926,.347);
        shape.bezierCurveTo(.914,.249,.871,.203,.787,.203);
        shape.bezierCurveTo(.763,.116,.706,.092,.614,.089);
        shape.bezierCurveTo(.534,-.015,.358,-.056,0,0);
      }else{
        shape.bezierCurveTo(.246,.043,.543,.13,.732,.048);
        shape.bezierCurveTo(.826,-.029,.738,-.173,.672,-.195);
        shape.bezierCurveTo(.675,-.312,.542,-.395,.454,-.385);
        shape.bezierCurveTo(.387,-.45,.336,-.564,.357,-.716);
        shape.bezierCurveTo(.26,-.632,.261,-.434,.19,-.416);
        shape.bezierCurveTo(.073,-.351,.075,-.12,0,0);
      }
      const geo=new T.ShapeGeometry(shape,52),uv=geo.attributes.uv;
      const pos=geo.attributes.position;
      function arch(x,y){return .075*Math.sin(x*2.9)+.068*y*y}
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i);
        pos.setZ(i,arch(x,y));uv.setXY(i,x/1.26,(y+.72)/1.65);
      }
      geo.computeVertexNormals();
      mesh(pivot,geo,materials[back?1:0]);
      const outline=shape.getPoints(20).map(q=>[q.x,q.y,arch(q.x,q.y)+.004]);
      tube(pivot,brass,outline,.0155,130);
      tube(pivot,edge,outline.map(([x,y,z])=>[x*.965,y*.965,z+.004]),.004,135);
      const ribs=back?[[.732,.048],[.672,-.195],[.454,-.385],[.357,-.716],[.19,-.416]]:
        [[1.066,.787],[1.038,.568],[.926,.347],[.787,.203],[.614,.089],[.495,.016]];
      for(const [i,[x,y]] of ribs.entries()){
        const inner=back?-.043:.032;
        const pts=Array.from({length:10},(_,j)=>{
          const t=j/9,xx=t*x,yy=t*y+Math.sin(t*Math.PI)*inner;
          return [xx,yy,arch(xx,yy)+.01];
        });
        tube(pivot,i===0?gold:brass,pts,i===0?.014:.0065);
        oval(pivot,gold,x,y,arch(x,y)+.01,.0175,.0175,.013);
      }
      const px=back?.382:.731,py=back?-.245:.384;
      const medallion=group(pivot,px,py,arch(px,py)+.015);
      medallion.rotation.z=-.4;medallion.rotation.y=.055;
      const scale=back?.68:1;
      medallion.scale.set(scale,scale,scale);
      const gemstone=ring(medallion,gold,.131,.009,0);gemstone.scale.x=.853;
      oval(medallion,blue,0,0,0,.108,.131,.019);
      stamp(medallion,glow,0,0,.019,.064,.109,.009);
      oval(medallion,tip,0,.004,.032,.018);
      for(let n=0;n<12;n++){
        const a=tau*n/12;
        oval(medallion,edge,.112*Math.cos(a),.131*Math.sin(a),.008,.0068);
      }
      if(back)oval(pivot,glow,.354,-.696,.057,.014,.038,.014);
      wings.push({pivot,back,sign});
    }
  }
  function move(t,heat,flying,open,phase){
    const flutter=.014*Math.sin(12*t)+.007*Math.sin(t*21);
    for(const {pivot,back,sign} of wings){
      const cycle=phase-(back?.38:0)+sign*.034;
      const stroke=Math.sin(cycle)*.9+.089*Math.sin(2*cycle-.52);
      const fold=(1-open)*(back?.81:1.16);
      const hinge=fold+.14+flutter+(back?.065:0)+flying*(.15+.568*stroke);
      pivot.rotation.order='ZYX';
      pivot.rotation.y=-hinge;
      pivot.rotation.x=(back?-.041:.036)+.094*flying*Math.sin(cycle-1.1);
      pivot.rotation.z=-(1-open)*(back?.55:.76)+(back?-.05:.006)+flying*.071*Math.cos(cycle);
    }
    for(const [i,a] of antennae.entries()){a.rotation.z=.08*Math.sin(7*t+i)+flying*.14;a.rotation.x=.17*Math.sin(t*8-i)}
    for(const {leg,j} of legs){
      leg.rotation.y=.76*flying;leg.rotation.z=flying*(-.7+.068*Math.sin(t*10-j));
    }
    glow.emissiveIntensity=.26+heat*1.86;
    tip.emissiveIntensity=.63+heat*3;
    for(const mat of materials)mat.emissiveIntensity=.018+heat*.14;
  }
  return {main,body,move};
}
