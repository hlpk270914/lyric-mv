import {T,S,tau,PI,deg,vec,abs,min,max,mix,cos,sin,sqrt,pow,sm,blend,tint,group,joint,rot,ball,grid,ring,pipe,wire,prism,loft,comet,brass,lightGold,snow,skin} from './atelier.mjs'

function pendant(g,k=1){
 const pearl=0xf3a745
 for(let i=0;i<2;i++){
  const q=rot(ring(g,0,-.26-i*.58,.06,.32,.078,brass,4,{seg:14,rad:6}),0,i*76,0)
  q.scale.y=1.39
 }
 for(const [y,r,c]of [[1.364,.396,pearl],[1.82,.213,lightGold],[2.373,.576,pearl],[3.054,.212,lightGold]]){
   ball(g,0,-y,.093,r,r*1.12,r,c,4,{res:16})
 }
 const L=k*2.58
 for(let j=0;j<9;j++){
   const a=tau*j/9
   wire(g,v=>[cos(a)*(.138+.419*v),-3.02-v*(L+.29*cos(j*1.4)),.08+sin(a)*(.128+.352*v)],.123,j%2?0xffe1a4:0xffd078,4,{n:4,rad:5})
 }
 ball(g,0,-3.27,.06,.343,.39,.343,lightGold,4)
}
// A modeled rim and concha under the sideburns, plus a hinged pendant.
// Restrained swing keeps the posts attached to the lobes on fast turns.
export function jewelry(h,id){
 const twins=id<2,f=id===2,links=[]
 for(const s of S){
  const x=s*(f?9.142:id===3?8.13:9.249)-(s<0?-.33:0)
  const z=(f?3.257:id===3?1.227:3.498)-(s<0?.826:0)
  const q=rot(group(h,[x,-1.347,z]),-4,s*44,-s*14)
  q.scale.set(.937,.861,.851)
  ball(h,s*7.224,-1.11,.067,1.176,1.594,.739,skin,1,{res:22,rows:16})
  pipe(h,[[s*7.214,-1.21,.631],[s*8.26,-1.42,1.014],[x,-1.65,z-.21]],.62,skin,1,{n:11,rad:12})
  ball(q,0,-.012,.072,.944,1.814,.438,0xffcdbc,1,{res:28,rows:22})
  const ear=(u,v)=>{
    const a=tau*u,b=cos(a),l=sin(a)
    return [s*(.969+.147*l)*b*v,1.894*l*v,.672+.131*l*v+.241*sm(.52,.91,v)]
  }
  grid(q,37,12,ear,(u,v)=>blend(0xd58879,0xffd1be,sm(.147,.962,v)),1)
  wire(q,u=>ear(u,.925),.146,skin,1,{n:36})
  pipe(q,[[.234*s,.948,.897],[.12*s,.49,.882],[-.163*s,.021,.774],[.263*s,-.547,.721]],.124,0xffd3c4,1)
  const px=x+s*.15,py=-2.787,pz=z+.695
  if(id===3)continue
  ball(h,px,py,pz,.263,.324,.298,brass,4)
  const swivel=joint(h,[px,py,pz],'earring'+s)
  links.push([swivel,s])
  const link=rot(group(swivel),0,s*24,0)
  if(twins){
    ring(link,0,-.42,.128,.254,.075,brass,4,{rad:6,seg:12})
    pipe(link,[[0,-.54,.133],[s*.013,-1.59,.395],[0,-2.17,.46]],.068,lightGold,4)
    ball(link,0,-1.672,.42,.16,.247,.164,0xffb055,4)
    const drop=comet(link,0,-2.94,.5,1.124,0)
    drop.scale.set(.823,1.255,.667)
    ball(link,0,-3,.875,.116,.182,.114,0xffe3ff,7)
  }else{
    pipe(link,[[0,0,0],[s*.01,-1.241,.412],[-s*.17,-2.64,.574]],.061,brass,4)
    for(let j=0;j<3;j++)ball(link,.036*s,-.38-.743*j,.181+.143*j,.176,.261,.181,brass,4)
    pendant(group(link,[-s*.164,-2.432,.528]),1.09)
  }
 }
 const y=vec(0,-1,0),inv=new T.Quaternion(),down=vec()
 return (t,force)=>{
   h.getWorldQuaternion(inv).invert()
   down.copy(y).applyQuaternion(inv)
   for(const [g,s] of links){
    const x=.54*down.x+.008*s+(.037+.077*force)*sin(4.31*t+s),z=.27*down.z+(f?.577:.271)+(.04+.061*force)*sin(t*3.99)
    g.quaternion.setFromUnitVectors(y,vec(x,-1,z).normalize())
   }
 }
}

function fall(q,s,c1,c2,start,end,width,depth,trim){
 const v0=start[1]-end[1]
 const f=(u,v)=>{
   const a=u*2-1,t=2.03*PI*u+.629*v+.64*s
   const w=width*(.46+.54*sm(0,.48,v)+.13*sin(6*v))
   const x=mix(start[0],end[0],v)+.303*sin(v*4.3)
   const y=mix(start[1],end[1],v)-(.25+v*.38)*a+.167*v*cos(3.28*a)
   const z=mix(start[2],end[2],v)+depth*sin(t)+.131*sin(4*t+v)
   return [x+s*.872*a*w,y,z-.41*a*w]
 }
 grid(q,25,31,f,(u,v)=>blend(c1,c2,.53+.29*sin(tau*u+.36*v)+.116*sin(u*16+v)),6)
 for(const u of [0,1])wire(q,v=>f(u,v),.057,trim,6,{n:28})
 wire(q,u=>f(u,1),.059,trim,6,{n:22})
 if(c1===0x1e1316)for(const u of [.11,.895])wire(q,v=>{const [x,y,z]=f(u,v);return[x,y,z+.044]},.049,0xd59342,4,{n:26})
}
export function rosette(h){
 const b=rot(group(h,[10.27,5.21,3.66]),-7,24,6)
 const black=0x1e1316,warm=0x53302a
 // Cream grosgrain under dark satin ribbon tails.
 fall(b,1,0xe3b49e,0xfffbef,[.5,-.21,-.627],[3.21,-14.36,.12],2.64,.362,0x623a27)
 fall(b,1,black,warm,[.84,-.32,.06],[1.94,-8.57,.73],1.496,.251,black)
 fall(b,1,black,warm,[.93,-.31,.15],[4.39,-9.52,.25],1.39,.266,black)
 for(let j=0;j<2;j++){
   const q=rot(group(b,[.25+j*.253,-.73,.433]),0,9,-j*31-13)
   const loop=(u,v)=>{
     const l=tau*u,z=sin(l),w=cos(l)
     return [(.41+1.227*v)*w+.247*v,-4.45*v+.342*w*v,.174+(.38+.66*v)*z+.19*cos(u*PI*6+v)-.348*w]
   }
   grid(q,34,17,loop,(u,v)=>blend(black,warm,.52+.384*sin(u*tau*3+v)),6)
   grid(q,34,4,(u,v)=>{const [x,y,z]=loop(u,1);return [x*(1-v),y+.23*v,z*(1-v)]},0x1c1013,6)
   wire(q,u=>loop(u,1),.055,0x2d1517,6,{n:36})
   wire(q,v=>loop(.366,v),.04,0xc88742,4)
 }
 ball(b,.85,-.72,.42,1.21,1.07,.964,0x301e1b,6)
 wire(b,v=>[.86+v*1.91+.24*sin(v*PI),-.72-10.64*v,1.53+.48*sin(v*PI)],.074,brass,4,{n:21})
 pendant(group(b,[2.776,-11.321,1.536]),.951)
}