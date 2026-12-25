import {T,S,PI,tau,deg,sin,cos,min,max,sqrt,pow,abs,mix,sm,sat,step,sample,through,group,joint,rot,ball,block,grid,wire,pipe,ring,loft,strap,prism,bow,sun,comet,geo,faceGeo,skin,night,plum,brass,snow,lightGold,tint,blend,canvas,seed} from './atelier.mjs'
import {knot,lock,palettes} from './coiffure.mjs'
export const velvet=0x362864,gloss=0x59469b,ube=0xaba0ff,alba=0xfff3f0,green=0x26755d,deepGreen=0x155440,tea=0xfce3d2,ochre=0xe36220,lace=0xf6e8ff,azure=0x32ebff,magenta=0xff40e8
const swatch=new Map()
function pattern(kind,id){
 const code=kind*10+id
 if(swatch.has(code))return swatch.get(code)
 const [g,tex]=canvas(2048,1024);const rng=seed(2200+id)
 const gold='#f4bc73',lite='#fff6bf',line=(pts,c=gold,w=2)=>{
  g.strokeStyle=c;g.lineWidth=w;g.beginPath()
  pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()
 }
 const poly=(pts,c)=>{g.beginPath();for(const pt of pts)g.lineTo(...pt);g.closePath();g.fillStyle=c;g.fill()}
 const leaf=(x,y,a,c,r=1)=>{
  g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-13,-12,-7,-22,0,-34);g.bezierCurveTo(11,-18,9,-12,0,0);g.fill();g.restore()
 }
 if(kind===0){
  for(let x=0;x<=2048;x+=128){
   for(let y=-1;y<7;y++){
    const X=x+((y%2)*64),Y=y*164
    const vs=Array.from({length:7},(_,i)=>[X+56*sin(i*PI/3),Y+79*cos(i*PI/3)])
    if(rng()>.4)line(vs,'#ffe1b98f',2.9)
    if(rng()>.61)poly([[X,Y-38],[X+5,Y-6],[X+22,Y],[X+4,Y+7],[X,Y+39],[X-5,Y+7],[X-22,Y],[X-6,Y-6]],lite)
   }
  }
 }else if(kind===1){
  for(let i=0;i<186;i++){
   const x=rng()*2048,y=1000-rng()*546,d=68+152*rng()
   poly([[x,y],[x+d*(rng()-.5),y+d],[x-d*.76,y+d*.56]],['#ffc9f18b','#9882fd94','#82dbff98','#ffffffbc','#9992d9a1','#b3f6ff89'][i%6])
  }
  for(let m=0;m<119;m++){
   const x=rng()*2048,y=456+rng()*546,s=.43+rng()
   line([[x,y-s*7],[x,y+7*s]],lite,1.78);line([[x-5*s,y],[x+5*s,y]],lite,1.7)
  }
  for(let x=0;x<=2048;x+=256)line([[x,998],[x+128,686],[x+256,998]],'#fff1b9',5)
 }else if(kind===2){
  const gold=id<=1?'#d58738d1':'#eeaa4bc9'
   const count=id===3?19:id>1?27:35
  for(let i=0;i<=count;i++){
   const x=2048*i/count,y=881+22*cos(i*PI)
   g.save();g.translate(x,y);g.scale(.536,.711);g.translate(-x,-y)
   for(const s of S){
    let a=[]
    for(let j=0;j<=24;j++)a.push([x+s*j*4,y+81+sin(j*.25)*16-j*1.52])
    line(a,gold,3)
    for(let j=1;j<19;j+=4){const [u,v]=a[j];leaf(u,v,j%8===1?s*.49:s*1.3,gold,.71)}
    line([[x,y],[x+s*7,y+42],[x,y+94]],gold,3)
    for(let j=0;j<4;j++)leaf(x+s*3,y+20+j*15,s*(.61+j*.19),gold,.68)
   }
   for(let a=0;a<tau-.01;a+=tau/12)leaf(x,y,a,gold,(i%2?.58:.84))
   for(let j=1;j<7;j++)for(let s of S)leaf(x+s*(1+j)*2.5,y-17-j*12,s*(.49+.03*j),gold,.34)
   line([[x,y-14],[x,y-83],[x,y-108]],gold,1.55)
   g.beginPath();g.arc(x,y,11,0,tau);g.fillStyle=lite;g.fill();g.strokeStyle='#a05220';g.stroke();g.restore()
  }
 }else if(kind===3){
  for(let x=0;x<=2048;x+=128)for(let y=0;y<960;y+=148){
   line([[x,y],[x+64,y+76],[x,y+148],[x-64,y+76],[x,y]],'#fff1c662',3)
   poly([[x,y-9],[x+6,y],[x,y+9],[x-6,y]],'#ffdc96')
  }
 }
 if(kind===4){
   for(const side of [1,-1])for(let x=45;x<2048;x+=344){
     const y=771-83*(x/2048)
     for(let j=0;j<7;j++)leaf(x+side*(j*15+9),y+9*j+19*sin(j*.56),side*(.51+.09*j),'#ffe685c3',.53)
     for(let j=0;j<9;j++)leaf(x,y,2*PI*j/9,'#ffdd91',.89)
     g.beginPath();g.arc(x,y,12,0,tau);g.fillStyle='#ad4624';g.fill()
   }
  }
  if(kind===5){
    g.save()
    g.scale(2048/154,1)
    const color='#ffe38c'
    for(const s of S){
      const x=s===1?148:6
      line([[x,0],[x,1024]],'#ffb842',2.86)
      line([[x-s*5,0],[x-s*5,1024]],color,1.1)
      const curve=v=>[77+s*(.5+41*sin(PI*v)),955-137*v]
      const top=v=>[77+s*(2+21*sin(PI*v*2)-7*v),885-v*213]
      line(Array.from({length:47},(_,i)=>curve(i/46)),color,2.6)
      line(Array.from({length:94},(_,i)=>top(i/93)),color,2)
      for(let i=1;i<=9;i++){
        const [x,y]=top(i/10)
        leaf(x,y,.819*s*(i%2?1:-1),color,.69)
        if(i<7){
         const d=curve(i/6)
         for(let k of S)leaf(...d,s*(1.141+i*.08+k*.51),color,.476)
        }
      }
    }
    for(let j=0;j<16;j++)leaf(77,874,PI*j/8,color,1.024)
    g.fillStyle='#b9601f';g.beginPath();g.arc(77,874,11,0,tau);g.fill()
    g.restore()
  }
   if(kind===6||kind===7||kind===8){
   // The printed shards have common edges, unlike independently
   // scattered triangles. Make the large changes of plane first.
   const cuff=kind===8, neon=kind===7
   const n=cuff?9:neon?(id===4?3:5):7
   const milk=neon?['#dcc7ff','#5afffc','#fff1fd','#ff93f7','#949aff','#f778fa']:['#e5d9ff','#ffdfa5','#b9b6ff','#b4f6fe','#fae7ff','#ffbcde','#cdbaf9']
   const shade=neon?['#626cea','#383483','#542798','#824aa8','#38419e']:['#635aab','#534da5','#8064be','#554386','#49499e','#a686e7']
   const one=arr=>arr[~~(rng()*arr.length)]
   const fill=(p,c,d,opacity,stripe=false)=>{
     const [a,b]=p[0],[x,y]=p[1],l=g.createLinearGradient(a,b,x,y)
     l.addColorStop(0,c);l.addColorStop(stripe?.62:1,d)
     if(stripe){l.addColorStop(.712,one(milk));l.addColorStop(1,c)}
     g.globalAlpha=opacity;poly(p,l);g.globalAlpha=1
   }
   const grid=[]
   for(let i=0;i<5;i++){
     const row=[]
     for(let j=-2;j<=n+2;j++){
       const x=(j+.485*(i%2)+rng()*.231)*(2048/n)
       const y=(neon&&id===4?[4,176,442,721,1132]:[8,377,674,883,1116])[i]-(i===0?108:0)+(i===1?123:67)*sin(j*2.376+i*3.711+.36*id)+90*(rng()-.5)
       row.push([x,y])
     }
     grid.push(row)
   }
   for(let i=0;i<4;i++)for(let j=0;j<n+4;j++){
     const top=grid[i],bottom=grid[i+1]
     const p=top[j],q=top[j+1],r=bottom[j],s=bottom[j+1]
     const a=i%2?[p,q,s]:[p,q,r],b=i%2?[p,s,r]:[q,s,r]
     const density=(cuff?[.04,.36,.93,1]:[.079,.72,.997,1])[i]
     fill(a,(i>1?one(milk):one(shade)),i>1?one(milk):one(shade),density*.92,i>1&&rng()>.56)
     fill(b,one(shade),i>0?one(milk):one(shade),density*.97)
     if(i>0){
       const [l,h,k]=b
       const m=[mix(l[0],h[0],.652),mix(l[1],h[1],.652)]
       fill([k,m,h],one(milk),one(shade),i===1?.436:.811,rng()>.39)
       if(i>1||rng()>.48)line([k,m],'#fff1b5cf',3.3)
     }
     if(i>0&&(i===2||rng()>.53))line([a[1],a[2],a[0]],'#ffedb9df',2.674)
     if(i===2){
       line([p,q],'#fff3cb',4.19)
       const [x,y]=p,w=11,H=41
       poly([[x,y-H],[x+w*.18,y-3],[x+w,y],[x+w*.18,y+3],[x,y+H],[x-w*.18,y+3],[x-w,y],[x-w*.18,y-3]],'#fffbe6')
     }
   }
   for(let i=0;i<122;i++){
     const x=rng()*2048,y=197+rng()*831,r=1.2+4.3*rng()**4
     g.fillStyle='#fff9eabf';g.beginPath();g.arc(x,y,r,0,tau);g.fill()
   }
   for(const d of [-1,1]){
     const x=d===1?8:2040
     line([[x,0],[x,1024]],'#f8c276',6.41)
   }
 }
  if(kind===9){
    const shades=['#b1b8ff','#5b4a98','#8197eb','#8164bd','#7761ba','#584a9d','#a892fa','#8483d5','#9072be','#b99feb','#acb5ef','#d1cff5']
    const jewels=['#ffe0fb','#ffe0bc','#b5a5ff','#b1fffb','#fee6ff','#ffbadf','#beacfa','#c8e7ff','#d6cdfe']
    const pick=ar=>ar[~~(rng()*ar.length)]
    const fill=(a,b,c,op,hot=false)=>{
      const l=g.createLinearGradient(...b,...c)
      l.addColorStop(0,pick(shades));l.addColorStop(.718,pick(hot?jewels:shades))
      if(hot)l.addColorStop(.788,pick(jewels))
      l.addColorStop(1,hot?pick(jewels):pick(shades))
      g.globalAlpha=op;poly([a,b,c],l);g.globalAlpha=1
    }
    const hi=[[-123,0],[371,-35],[997,77],[1651,-73],[2129,54]]
    const low=[[-356,858],[260,237],[669,564],[1363,367],[1907,281],[2256,478]]
    const edge=[[-189,1105],[52,1061],[511,1124],[1029,1057],[1576,1097],[2038,1038],[2256,1121]]
    for(let k=0;k<5;k++){
      fill(hi[k],low[k+1],low[k],.269)
      if(k<4)fill(hi[k],hi[k+1],low[k+1],.245)
      if(k===1||k===3)line([hi[k],low[k+1],hi[k+1]],'#ffddea83',3.62)
    }
    for(let k=0;k<6;k++){
      const a=low[k],b=edge[k],c=edge[k+1],d=low[k+1],m=[.62*c[0]+.38*a[0],.62*c[1]+.38*a[1]]
      fill(b,a,m,.93,true);fill(b,m,c,.91,k%3!==1)
      if(d){
        fill(a,d,m,.87,k%3!==2)
        fill(m,c,d,.944,true)
        line([b,a,d,c],'#ffeebfdb',5.123)
        line([m,d],'#fbfdff8c',3.146)
        if(k!==2)line([m,b],'#fff9eda3',3.381)
      }
      line([a,c],'#fffede9f',2.832)
      const x=a[0],y=a[1]
      g.fillStyle='#fff'
      poly([[x,y-153],[x+10,y-9],[x+138,y],[x+8,y+9],[x,y+114],[x-8,y+9],[x-81,y],[x-9,y-8]],'#fffaffbe')
    }
    for(let i=0;i<244;i++){
       const r=1+4*rng()**4
       g.beginPath();g.arc(rng()*2048,rng()*1024,r,0,tau);g.fillStyle='#ffe7ebd9';g.fill()
    }
  }
 if(kind!==0&&!(kind===7&&id===4)){line([[0,992],[2048,992]],gold,9);line([[0,974],[2048,974]],gold,3);line([[0,1003],[2048,1003]],lite,4)}
 swatch.set(code,tex);return tex
}
// Faceted setting with a raised table, a gold girdle and a shallow pavilion.
function cutStone(g,x,y,z,r,h,b,turn=0,gem=0){
 const o=rot(group(g,[x,y,z]),0,0,turn)
 const rim=[[.065*r,h,.0],[.94*r,.071*h,0],[0,-.78*h,0],[-r,-.14*h,0]]
 const band=rim.map(([u,v],j)=>[u*.88,v*.911,b*.263])
 const table=rim.map(([u,v],j)=>[u*.423,v*.466+.061*h,b*(.764+.11*sin(j*2.71))])
 const ink=[0x7351b1,0xd9eafc,0x6a8ada,0x8b56d2,0x87d7ff,0x514ab4,0xe7b8fc,0xcabaff,0xcea0da,0x89bffa,0x7777d6,0x7557b2]
 const dots=[],ids=[],paint=[]
 const add=(a,b,c,j)=>{
   const i=dots.length;dots.push(a,b,c);ids.push([i,i+1,i+2]);paint.push(ink[(j+gem*4+168)%12])
 }
 const peak=[.062*r,-.082*h,b*1.079],base=[-.011*r,.061*h,-.54*b]
 for(let j=0;j<4;j++){
   const i=(j+1)%4
   add(peak,table[j],table[i],j+1)
   add(table[i],table[j],band[j],j+6)
   add(band[i],table[i],band[j],j+4)
   add(band[i],band[j],rim[j],j+1);add(band[i],rim[j],rim[i],j+8)
   add(base,rim[i],rim[j],j+10)
   pipe(o,[rim[j],rim[i]],.116,brass,4,{n:1})
   pipe(o,[table[j],band[j]],.037,0xfff3ea,4,{n:1})
 }
 geo(o,faceGeo(dots,ids),(_,v,i)=>paint[~~(i/3)],27)
}
export function braid(g,fn,count=24,opt={}){
 wire(g,fn,.07,brass,4,{n:count,...opt})
 for(let i=0;i<=count;i++){
  const v=i/count,p=fn(v),q=fn(v+.01)
  const o=ring(g,...p,.376,.093,0xffcc64,4,{seg:10,rad:4,...opt})
  o.scale.set(1.36,.85,1);rot(o,i%2?61:0,0,Math.atan2(q[1]-p[1],q[0]-p[0])/deg)
 }
}
function fringe(g,r,y,h,w,c,count=14,d=1,oo={}){
 const fn=(u,v)=>{
  const a=tau*u,b=1+v*w+v*.14*sin(count*a+v*1.3),R=r*b
  return [R*sin(a),y-h*v+v*.37*cos(count*a),R*cos(a)*d]
 }
 grid(g,count*7,12,fn,(u,v)=>tint(c,.95+.085*sin(tau*u*count+v*.91)),6,oo)
 wire(g,u=>fn(u,1),.067,oo.rim||lightGold,4,{...oo,n:count*7})
}
export function tassel(g,x,y,z,n,c,opt={}){
 const f=group(g,[x,y,z]);f.scale.setScalar(n)
 pipe(f,[[0,0,0],[0,-3,0]],.1,brass,4,opt)
 for(let j=0;j<4;j++)ball(f,0,-.5-j*.71,0,.24,.24,.24,lightGold,4,opt)
 if(c===null){comet(f,0,-4.23,0,1.54,0,opt);return f}
 ball(f,0,-3,0,.54,.76,.48,brass,4,opt)
 if(c===snow){ball(f,0,-4.17,0,.58,1.12,.51,snow,6,opt);return f}
 loft(f,[[-3.54,.39,.39],[-4,.52,.51],[-6.96,.89,.77]],(u,v)=>tint(c,.91+.12*sin(u*tau*8)),6,opt)
 return f
}
export function lower(g,id,w,level){
 const twin=id<2,N=id===1,F=id===2,A=id===3,p=palettes[id],r=id===2?41.8:id===3?37:N?28:34
 const wind=(u,v)=>pow(v,2)
 let clasp=null
 function shell({start=-PI,end=PI,top=0,length,radius,front=.81,pleat=.057,tone=alba,kind=6,tex=null,trim=lightGold,n=144,m=24,phase=0,scallop=0,ribs=17,z=0,drop=0,edge=0,lip=0,under=false,back=0,layer=0}){
  const fn=(u,v)=>{
   const a=mix(start,end,u),s=sin(a),d=cos(a),v2=sm(0,.2,v)
   const L=typeof length==='number'?length:length(a,u)
   const mod=sin(a*ribs+phase+v*1.2)+.27*cos(a*(ribs*2)+v*2.43+phase)
   const jag=scallop*(.5+.5*cos(a*(N?8:10)+phase))
   const R=(typeof radius==='number'?radius:radius(a,u))
   const b=mix(w+layer,R,pow(v,.89))+1.9*sin(v*PI)
   const fold=1+pleat*mod*v2*.96
   const x=s*b*fold,y=top-(L+jag+mod*lip)*v+drop*abs(s)*v+edge*mod*v,z0=d*(b*(.76+.06*(1-v))+b*(front-.76)*v)*fold+z-back*v*v
   return [x,y,z0]
  }
  const color=(u,v)=>{const a=mix(start,end,u),c=typeof tone==='function'?tone(a,u,v):tone
   return tint(c,(.93+.084*sin(a*ribs+phase+v*1.2)+.022*sin(a*2*ribs+v*2.2))*(under?.82+.17*v:1))}
  const opt={ph:phase/tau,type:2,wave:wind,tex}
  grid(g,n,m,fn,color,kind,opt)
  const side=(value)=>wire(g,v=>fn(value,v),.147,trim,4,{n:m*2,type:2,ph:phase/tau,wave:u=>u*u})
  if(trim){
   wire(g,u=>fn(u,1),.127,trim,4,{n,type:2,ph:phase/tau,wave:1})
   if(end-start<tau-.01){side(0);side(1)}
  }
  return fn
 }
 if(twin){
  const h=N?22.04:41.08
  for(let j=0;j<3;j++){
   const rim=j===0?0xa981b0:0xe5af9f
   const len=a=>h-(N?2.52:5.46)*j-(N?1.71:2.45)*sin(2*a+.747)+(.42+j*.53)*cos(3*a+.33*j+.51)+(N?0:1.61)*sin(6*a+1.32)
   const fn=shell({length:len,top:-2.48,radius:a=>(r-(N?5.13:4.68)+j*(N?1.05:1.91))*(1-(N?.134:.321)*sm(.683,1.25,abs(a))),pleat:.051+.009*j,ribs:24+j,lip:(N?.83:1.37)+.17*j,phase:.31*j,trim:rim,tone:j===0?0xe4c8f2:j===1?0xffefff:0xfffaff,layer:.18*j,n:200})
   const ruffle=(u,v)=>{
    const a=u*tau,l=cos(a*37+j*.18+v*.9),[x,y,z]=fn(u,.869+.131*v),m=1.001+((N?.042:.064)+.039*l)*v
    return [x*m,y+.65*l*v+(N?.023:.51)*v,z*m]
   }
   grid(g,231,10,ruffle,(u,v)=>tint(j===0?0xe2cffd:0xfff7fc,.976+.102*cos(tau*37*u+v*1.17+j*.28)),6,{type:2,wave:(u,v)=>(.869+.131*v)**2})
   wire(g,u=>ruffle(u,1),.062,rim,4,{n:231,type:2,wave:1})
  }
  const theta=N?.878:.653
  const slash=(a,o,w)=>max(0,1-abs(a-o)/w)
  const frontCut=a=>N?
    17.31+2.91*sm(.41,1.33,abs(a))-2.6*sin(a*2+.52)+3.67*(1-abs(sin((a-.42)*4)))-9.74*slash(a,-.534,.31)-6.88*slash(a,.581,.276):
    23.27+8.42*sm(.52,1.08,abs(a))-5.81*sin(2*a+.32)+2.93*(1-abs(sin(a*5-.84)))-8.39*slash(a,.197,.33)+1.537*slash(a,-.201,.079)
  const width=a=>N?29.711-4.22*slash(a,-.534,.31)-3.8*slash(a,.58,.28):33.117-5.41*slash(a,.197,.31)
  const main=shell({top:1.34,length:frontCut,radius:width,layer:2.14,pleat:.046,ribs:10,tone:(a,u,v)=>blend(velvet,gloss,.18+v*.33+.069*cos(11*a)),tex:pattern(0,id),n:364,m:36})
  for(const j of (N?[0,1]:[1])){
    const d=j?.971:.891
    const line=u=>{
      const [x,y,z]=main(u,d)
      return [1.014*x,y,1.014*z]
    }
    wire(g,line,j?.129:.147,N&&!j?magenta:lightGold,N&&!j?7:4,{type:2,wave:d**2,n:364})
  }
  for(const s of S){
   const fn=shell({start:theta*s,end:PI*s,top:.78,length:(a,u)=>N?14.91+u*16.21+2.98*cos(u*16):29+44*sm(.6,1.56,abs(a))-22*sm(1.69,2.839,abs(a))+4.3*abs(cos(5*a+.513)),radius:(a,u)=>N?32.84+6*u:31.17+10.84*sm(.47,1.646,abs(a)),back:N?2:4.6,layer:2.54,scallop:N?3.2:4.1,lip:1.06,phase:2.3,pleat:.072,ribs:10,tone:(a,u,v)=>blend(velvet,ube,v*v*.86),tex:pattern(N?7:6,id),kind:28,n:192,m:44})
   for(const j of (N?[0,.41]:[.371,.801]))tassel(g,...fn(j,1),N?.69:.93,null,{type:2,ph:2.3/tau,wave:1})
   const edge=main(.5+s*.065,.981);comet(g,edge[0]*1.046,edge[1],edge[2]*1.046,2.27,0,{type:2,wave:1})
   if(!N){
    for(let j=0;j<3;j++){
     const a=s*(.52+.57*j),b=rot(group(g,[12.34*sin(a),1.26,10.31*cos(a)]),-28,a/deg,0)
     cutStone(b,0,-4.536,2.94,4.83,6.196,1.951,-s*11.43,j)
     comet(b,0,-5.63,4.873,2.273)
    }
   }
   // Gold links rest on the top overskirt and follow its drape on a lunge.
   const curtain=u=>{
     if(!N){
       const [x,y,z]=sample([[.146,-1.755,14.846],[4.736,-4.691,17.944],[9.331,-7.276,18.428],[14.29,-6.117,14.913],[16.177,-4.568,10.997]],u)
       return [x*s,y,z]
     }
     const a=.016+1.12*u,t=.169+.248*sin(PI*u)+.009*u
     const [x,y,z]=main(.5+s*a/tau,t),high=sin(PI*u)
     return [x+s*.34*sin(a),y-.9-.968*high,z+1.236*cos(a)+3.12*high]
   }
   braid(g,curtain,23)
   for(const u of [0,1])ball(g,...curtain(u),.47,.54,.39,lightGold,4)
   if(!N){
     const p=u=>{
       const [x,y,z]=sample([[5.11,-5.064,18.661],[8.243,-9.31,21.572],[12.559,-11.364,21.632],[17.481,-10.145,18.931],[16.46,-4.61,11.362]],u)
       return [s*x,y,z]
     }
     braid(g,p,24)
     for(const u of [0,1])ball(g,...p(u),.481,.527,.499,lightGold,4)
     const f=curtain(.669)
     comet(g,f[0],f[1]+.683,f[2]+1.86,2.681,-s*12)
     const down=v=>{
       const [x,y,z]=main(.5+s*(.71-.062*v)/tau,.324+.437*v)
       return [mix(f[0],x,v),mix(f[1],y,v),mix(f[2],z*1.19+2.717,v)+2.679*sin(PI*v)]
     }
     wire(g,down,.152,lightGold,4,{n:32})
     tassel(g,...down(1),1.33,null,{type:2,wave:0})
   }else{
     const f=curtain(.484)
     comet(g,f[0],f[1]+.237,f[2]+.71,2.1,-s*18)
     const ring=v=>{
       const [x,y,z]=main(.5+s*(.024+.63*v)/tau,.242+.606*v)
       return [x*1.04,y+.08,z*1.074+.55]
     }
     wire(g,ring,.168,s<0?azure:magenta,7,{n:58,type:2,wave:u=>u*u*.8})
   }
   if(N){
    const wing=group(g,[s*14,1,-3])
    const fn=(u,v)=>{
     const a=v*(s<0?8.216:7.941)+s*.86,p=(u-.5)*2,sw=sin(PI*v),theta=(.423*sin(1.96*a+.527)+.232*cos(v*5.28+s)*s)*(1-.52*sm(.592,1,v))+.349*s
     const dx=p*(3.89+7.36*sw+2.891*v+1.61*sm(.52,.823,v)-3.136*sm(.714,.996,v))
     return [s*(29.51*v+12.13*sin(a+.11)*v+dx*cos(theta)+1.71*sw+(s<0?5.836*sm(.19,.545,v):0)), -(s<0?61.5:68.8)*v+dx*.747*sin(a+5.86)-2.431*p*p*sw-6.37*sm(.72,1,v)*(1.162-1.367*Math.abs(p-.27*s)),-11*v-16*v*v+9*v*sin(a)+dx*sin(theta)+4.37*p*p*sw]
    }
    grid(wing,25,87,fn,(u,v)=>blend(blend(0x594186,0x7c65ff,sm(.012,.533,v)),blend(0x76eaff,0xff94fc,.45+.451*sin(22.6*v+u*2.94)),sm(.19,.91,v)),28,{wave:wind,type:1,tex:pattern(7,4)})
    wire(wing,u=>fn(u,1),.142,lightGold,4,{n:25,type:1,wave:1})
    for(const a of [0,1])wire(wing,v=>fn(a,v),.143,a===0?brass:s===1?azure:magenta,a===0?4:7,{n:87,type:1,wave:u=>u*u})
    tassel(wing,...fn(s<0?.365:.635,1),1.23,null,{type:1,wave:1})
   }
  }
  if(!N){
   for(const s of S){
    // A flared train with hard creases and a lighter, angular facing.
    // Each row runs from the side into the center pleat. The left
    // gathering point is a material vertex shared with the right hand.
    const left=s<0
    const waist=left?
       [[31.90,-21.4,17.46],[25.27,-24.17,17.73],[21.81,-23.17,18.17],[20.43,-20.1,17.79],[18.14,-15.69,16.93],[15.82,-10.54,15.813],[13.28,-6.88,14.77],[11.72,-3.46,13.017],[8.09,.49,10.34]]:
       [[14.61,-.21,1.57],[13.97,-.02,4.62],[13.49,.04,6.54],[12.83,.25,7.5],[11.913,.25,8.45],[11.35,.55,9.12],[10.18,.447,10.61],[9.45,.391,11.55],[7.61,.388,11.94]]
    const arc=left?
       [[51.07,-46.24,13.464],[51.821,-48.73,17.82],[46.178,-47.73,19.753],[42.314,-48.37,20.93],[39.514,-44.88,18.891],[35.84,-42.12,22.52],[29.77,-39.44,26.74],[23.55,-35.69,26.17],[16.47,-31.38,24.82]]:
       [[39.52,-30.68,-1.33],[38.23,-32,6.49],[36.78,-34.67,11.791],[35.12,-35.63,13.12],[32.71,-33.58,17.84],[28.131,-31.5,21.46],[24.19,-29.43,23.17],[20.63,-26.62,22.86],[16.46,-23.21,20.82]]
    const tip=left?
       [[42.437,-54.133,4.36],[43.97,-61.87,14.14],[47.521,-68.63,22.81],[38.88,-56.76,23.52],[40.46,-53.46,18.24],[36.3,-50.91,21.52],[32.15,-46.04,25.22],[26.91,-41.01,28.891],[20.02,-32.16,29.42]]:
       [[48.91,-57.26,-2.21],[45.11,-61.67,6.4],[41.37,-55.91,14.18],[38.37,-63.65,17.41],[33.4,-57.97,16.81],[27.8,-53.47,21.41],[24.24,-49.41,25.84],[20.39,-41.48,28.949],[16.016,-32.7,29.17]]
    const fold=(list,u)=>{
      const q=u*(list.length-1),j=min(list.length-2,Math.floor(q)),ease=sample(list,u)
      return ease.map((v,k)=>mix(v,mix(list[j][k],list[j+1][k],q-j),.46))
    }
    const flap=(u,v)=>{
     const top=fold(waist,u),belt=fold(arc,u),base=fold(tip,u)
     const C=left?.607:.582,mid=1-C
     const q=v<C?v/C:(v-C)/mid
     const P=top.map((p,k)=>{
       const d=(base[k]-p),hinge=.671*min(abs(belt[k]-p),abs(base[k]-belt[k]))*Math.sign(d)
       const a=v<C?p:belt[k],b=v<C?belt[k]:base[k]
       return mix(a,b,q)+q*(q-1)*((v<C?0:1-q)*(a-b+hinge)+(v<C?q:0)*(hinge-(b-a)))
     })
     const ridge=sin(PI*v)*sin(18.44*u-.94*v+.67)*.548-1.52*slash(u,.227+.201*v,.166)*sin(.781*PI*v)
     return [s*(P[0]+ridge),P[1]-.37*ridge,P[2]+1.47*ridge+1.67*sin(PI*v)]
    }
    const weight=(u,v)=>left?sm(1.1,-.015,u)*sm(.843,-.009,v):0
    if(left)clasp=flap(0,0)
    grid(g,88,64,flap,(u,v)=>blend(velvet,ube,.164+v*.548+.075*cos(u*24+v*4)+.079*sin(v*8.3+u*16)),28,{type:4,wave:weight,tex:pattern(6,s+1)})
    for(const y of [0,1])wire(g,u=>flap(u,y),.138,lightGold,4,{n:88,type:4,wave:u=>weight(u,y)})
    for(const x of [0,1])wire(g,v=>flap(x,v),.146,brass,4,{n:64,type:4,wave:v=>weight(x,v)})
    for(const u of [left?.25:.375])tassel(g,...flap(u,1),1.119,null,{type:4,wave:0})
    const foldV=(u,v)=>.008+v*((left?.711:.619)-.283*u+.334*slash(u,left?.118:.077,.178))
    const shine=(u,v)=>{
      const t=foldV(u,v)
      const [x,y,z]=flap(u,t)
      const crest=sin(PI*v)*(.328+1.97*slash(u,.158+.193*v,.102))
      const k=sm(.004,.316,v)
      return [x+s*(k*(1-u)*1.81+crest*.427), y+.42*crest-.47*k, z+.321+k*1.959+crest*.686]
    }
    const ww=(u,v)=>weight(u,foldV(u,v))
    grid(g,96,52,shine,(u,v)=>blend(0x392862,0xb0a8ff,.118+.458*v+.187*cos(14.86*u-3.41*v+.519)),28,{type:4,wave:ww,tex:pattern(9,left?1:2)})
    for(const u of [0,1])wire(g,v=>shine(u,v),.128,lightGold,4,{n:52,type:4,wave:v=>ww(u,v)})
    wire(g,u=>shine(u,1),.173,lightGold,4,{n:96,type:4,wave:u=>ww(u,1)})
    const corner=left?.118:.077
    tassel(g,...shine(corner,1),1.27,null,{type:4,wave:ww(corner,1)})
   }
  }
  if(N){
   const side=rot(group(g,[-10.917,1.846,11.241]),-19,-39,11)
   bow(side,[0,0,0],2.187,0x8265d7,0)
   comet(side,0,0,2.97,4.22,-13)
   for(const sign of S){
     // Both tails of the sash turn the corner of the skirt. The back
     // ribbon has more slack, while the front lies on the short train.
     const back=sign<0
     const path=back?
       [[-12.31,1.77,11.536,1.81],[-17.167,-.347,10.002,2.713],[-21.04,-3.757,8.85,2.28],[-26.383,-5.74,5.96,3.362],[-32.4,-6.81,6.103,3.127]]:
       [[-12.31,1.638,12.67,1.37],[-15.6,-3.007,13.018,2.841],[-19.441,-6.2,13.671,1.948],[-22.843,-10.086,17.2,2.743],[-26.23,-13.974,17.87,3.1]]
     const trail=(u,v)=>{
       const k=sign,P=(u-.5)*2.0,p=v*(1.-.159*(1-abs(P))*v*v)
       const [x,y,z,H]=sample(path,p),r=P*H
       return [x-r*.47,y+r*(back?.96:.73),z+r*.4+.587*sin(PI*u)+.283*sin(v*6+P*2)]
     }
     const wave=(u,v)=>v*v*(back?.931:.458)
     grid(g,28,55,trail,(u,v)=>blend(0x5a3ab9,0xff95fa,v*.311+.192*sin(PI*u)),28,{tex:pattern(7,2),type:2,wave})
     for(const u of [0,1])wire(g,v=>trail(u,v),.133,u===0?magenta:brass,u===0?7:4,{type:2,wave:q=>wave(u,q),n:55})
     wire(g,u=>trail(u,1),.123,lightGold,4,{n:28,type:2,wave:wave(1,1)})
   }
  }
  const tail=joint(g,[0,-9,-9],'tail')
  const a=[[0,0,0,2,2],[-4,-11,-17,2.83,3.04],[-6,-26,-27,3.83,3.74],[-17,-39,-27,4.84,4.07],[-25,-51,-24,4.95,4.52],[-26,-60,-21,4.33,3.87],[-22,-70,-19,3.79,3.24],[-15,-76,-18,2.56,2.61],[-15,-81,-16,.03,.03]]
  const colors=[0x4e538f,N?0x8086ee:0x9b9af6,0xd7ebff,N?0xef8afc:0xd6abff,0x6660b7]
  lock(tail,a,colors,.63,{long:true,wave:.21,n:24})
  for(let j=0;j<9;j++){
   const th=j*tau/9
   const px=a.map(([x,y,z,r,d],l)=>{
    const u=th+l*.19,fl=.93+.1*sin(1.36*l+th)
    return [x+fl*r*sin(u),y+1.04*sin(l*.92+j),z+fl*d*cos(u),r*.34,d*.31]
   })
   lock(tail,px,colors,.36+.03*j,{long:true,wave:.21,m:52,n:9})
  }
  // The tail has tapered overlapping tufts that break its silhouette.
  for(let j=2;j<7;j++)for(let k=0;k<5;k++){
   const th=k*tau/5+j*.919,px=[]
   for(let d=0;d<4;d++){
    const [x,y,z,w,dep]=a[min(j+(d>>1),7)],f=(d%2)*.56
    const to=a[min(j+1+(d>>1),8)],m=[.74,1.04,1.22,1.54][d],wd=[.27,.43,.24,.018][d]
    px.push([mix(x,to[0],f)+m*w*sin(th),mix(y,to[1],f),mix(z,to[2],f)+m*dep*cos(th),wd*w,wd*dep])
   }
   const c=blend(colors[1],colors[3],sm(2,6.5,j))
   lock(tail,px,[colors[0],c,colors[2],blend(c,colors[3],.28),colors[4]],.25+.07*k,{wave:.11,m:17,n:8})
  }
  return {tail,clasp}
 }else{
  if(F){
   // Three nested skirts are cut on the same grain. At each height the
   // dark panels follow the ivory pleats with a small radial allowance.
   const vertical=(a,v)=>sin(47*a+1.29*v+.17*sin(13*a-v))+.31*sin(94*a+2.1*v)
   const grain=(a,v)=>.764*vertical(a,v)+.383*sin(19*a-2.81*v)-.19*cos(7*a+v*3)
   const rate=(a,v)=>.876+.131*sm(-.64,.86,grain(a,v))+.043*cos(4*a-v)
   function petticoat(a,h,layer=0){
    const v=sm(0,1,h/96),f=max(0,h/95)
    const R=11.74+29.32*pow(f,.906)+sin(f*PI)*2.46+(1.2*f+.47*sm(0,.3,f))*grain(a,v)+layer
    return [R*sin(a),-h,cos(a)*(R*(.798+.024*f))]
   }
   function insert(start,end,depth,extra,tone,texture,segments,rim,w=0){
    const shape=(u,v)=>{
      const b=mix(start,end,u)
      const a=b+v*(.0062*sin(9*b+.17)+.018*sin(b*2))
      const len=depth(a,u)
      const tip=(v-.92)*12.5
      const radial=typeof extra==='number'?extra:extra(a,v)
      const h=mix(-.16,len,v)+sm(.87,1,v)*(.42*cos(47*a+1.32)+.19*cos(12*a))
      const o=petticoat(a,h,radial)
      return o
    }
    const sway=(u,v)=>sat(-shape(u,v)[1]/97)**2
    grid(g,segments,43,shape,(u,v)=>tint(tone,rate(mix(start,end,u),v)),6,{type:2,wave:sway,tex:texture})
    wire(g,u=>shape(u,1),rim,lightGold,4,{n:segments,type:2,wave:u=>sway(u,1)})
    if(end-start<tau-.01)for(let x of [0,1]){
      const seam=v=>shape(x,v)
      wire(g,seam,.122,brass,4,{n:48,type:2,wave:v=>sway(x,v)})
    }
    return shape
   }
   const hem=(a)=>90.87-4.89*(1-cos(a))-.57*cos(a*5)
   const skirt=insert(-PI,PI,a=>hem(a)-2.67*sm(.498,1.24,abs(a)),.14,0xffefe1,pattern(2,1),474,.115)
   const under=(u,v)=>{
     const a=tau*(u-.5),r=cos(66*a+v*1.27)+.27*sin(132*a+v*1.67)
     const h=hem(a)-12.86+v*(19.53+.69*r+.42*cos(a*13))
     return petticoat(a,h,-1.746+(.597*r+.328)*v)
   }
   grid(g,528,21,under,(u,v)=>tint(tea,.88+.114*sin(66*tau*u+v*.871)),6,{type:2,wave:(u,v)=>sat(-under(u,v)[1]/97)**2})
   wire(g,u=>under(u,1),.068,0xb57655,4,{n:527,type:2,wave:u=>sat(-under(u,1)[1]/97)**2})
   insert(-PI,PI,a=>hem(a)-2.89,-1.974,tea,null,288,.103)
   const length=(a,u)=>hem(a)+2.71*cos(a+.02)-.89
   insert(.32,.64,(a,u)=>length(a,u)-3.52*u,.997,0xe2601c,pattern(5,2),37,.175)
   insert(.59,tau-.493,(a,u)=>length(a,u)-4.19*sin(a)**2,1.182,night,pattern(2,2),456,.142)
   for(const s of S){
    const fn=shell({start:.469*s,end:PI*s,top:1.49,length:(a,u)=>21.78+53.21*sm(.423,1.438,abs(a))+2.61*sin(u*19*PI)*sm(.052,.24,u),radius:(a,u)=>23.22+23.83*sm(.37,1.41,abs(a)),layer:1.61,tone:tea,ribs:15,lip:1.676,pleat:.079,tex:pattern(2,3),trim:0xcf8033,n:216,m:48})
    const deco=rot(group(g,[s*17.19,-36.43-s*1.73,21.11+s*.39]),-17.1,s*28,s*6.4)
    bow(deco,[0,-2.71,0],2.434,night,0)
    for(const d of S){
      const ribbon=(u,v)=>[d*(.887+4.45*v)+(u-.5)*(4.336+v),-1.931-14.21*v+3.38*u+1.33*cos(u*8),1.73+v*5.41+1.51*sin(PI*v)+.381*cos(u*6.28)]
      grid(deco,17,26,ribbon,d===s?night:ochre,6,{tex:pattern(4,id)})
      for(const k of [0,1])wire(deco,v=>ribbon(k,v),.065,brass,4)
    }
    sun(deco,0,0,2.1,4.209);tassel(deco,0,-2.02,2.57,1.71,brass)
    for(const t of [.023,.083,.249])tassel(g,...fn(t,1),.924,snow,{type:2,wave:1})
    // Bind the peplum to the *same* silk surface at the waist.
    const edge=(u,v)=>{
      const h=4.46+7.35*sm(0,.47,u)+.91*sin(17*u+1.71)
      const end=fn(u,1),t=v*h/max(1,1.49-end[1])
      const p=fn(u,t),large=1.042-.016*sm(0,.75,v)
      return [p[0]*large,p[1],p[2]*large]
    }
    grid(g,182,33,edge,(u,v)=>tint(0x2b1d24,.93+.061*sin(41*u)),6,{type:2,wave:(u,v)=>.012*v*v})
    wire(g,u=>edge(u,1),.094,brass,4,{n:151,type:2,wave:.012})
    wire(g,v=>edge(0,v),.107,brass,4,{n:24,type:2,wave:u=>.012*u*u})
    const web=u=>{const [x,y,z]=edge(.02+.361*u,.71+.27*sin(PI*u));return [x*1.024,y-.67*sin(PI*u),z*1.026]}
    braid(g,web,25)
    for(const j of [.097,.43,.64,.883])tassel(g,...web(j),.74,snow)
    const cord=u=>{
      const k=sm(.01,.97,u)
      const x=5.52+12.16*u+1.91*sin(u*PI)-.52*sin(u*PI*2)
      return [s*x,1.21-u*(36.82+s*1.71),11.57+9.86*u+1.95*sin(PI*u)+.943*k]
    }
    braid(g,cord,42)
    for(const j of [.0,.217,.739,.979])ball(g,...cord(j),.363,.529,.32,brass,4)
   }
   const belt=u=>[(u-.5)*10.41,1.56-2.087*sin(PI*u),12.7+.76*sin(PI*u)]
   braid(g,belt,16)
   const sash=(u,v)=>{
     const w=1.31+4.14*sm(0,.68,v),f=u*2-1
     return [3.96+2.86*v+w*f-1.08*sin(v*6.67),2.1-(44.11-8.67*u)*v,11.92+v*12.69+v*.76*cos(u*8+v)+v*1.87*sin(v*PI)]
   }
   const back=(u,v)=>{const [x,y,z]=sash(1-u,1);return [x+v*1.766,y-15.1*(1-u)*v,z-.19+4.77*v+.59*u*v]}
   for(const fn of [sash,back]){
    grid(g,30,48,fn,(u,v)=>tint(ochre,.971+.054*cos(PI*5*u+v)),6,{tex:pattern(5,2)})
    wire(g,u=>fn(u,1),.15,lightGold,4)
    for (const x of [0,1])wire(g,u=>fn(x,u),.139,brass,4)
   }
   const keeper=rot(group(g,[4.23,.05,12.91]),-18,0,1.18)
   strap(keeper,[[.15,0,.11,1.46],[.21,-9,.38,1.79],[.19,-13,.21,1.05],[.05,-22,.76,1.13],[.03,-26,.96,1.21]],night)
   for(const s of S)strap(keeper,[[s*.11,0,.18,.77],[s*1.22,-2,1.13,1.68],[s*2.51,-12.78+s*2,1.24,1.16]],ochre)
   ball(keeper,0,0,1.91,.86,1.03,.59,brass,4)
   prism(keeper,[0,-1.42,1.61],[1.64,1.71,.68],0xbd5c17,4)
   tassel(keeper,0,-1.3,2.63,2.38,brass)
   for(const d of [0,1]){
     const seal=rot(group(g,[7.57+d*.326,-1.83+d*.324,13.96+d*.066]),-17,21,34)
     ring(seal,0,0,0,3.09,.138,brass)
   }
  }else{
   const d=level-18.11
     shell({length:d+1.4,top:0,radius:r-.84,tone:F?tea:alba,pleat:.046,phase:3.65,ribs:F?49:38,lip:F?1.13:.86,trim:F?0xac6b44:0xc6bccc,n:240})
     shell({length:d-4.8,top:1,radius:r,layer:.55,tone:F?0xffefe3:0xfff9fd,tex:F?pattern(2,1):null,phase:1.2,trim:F?brass:0xefd8da,pleat:F?.039:.057,ribs:F?45:27,lip:1.11,n:312})
   shell({top:1.45,length:d-10.4,layer:1.74,radius:r+1.15,lip:1.15,pleat:.071,ribs:21,phase:2.61,trim:0xdebec0,tone:alba,scallop:1.6})
   for(const s of S){
    // The waterfall starts at the front bow and overlaps the shorter white panel.
    shell({start:s*.003,end:s*.53,top:1.95,length:(a,u)=>67.05+8.41*u-7.11*sin(PI*u)+3.28*sin(PI*u*3+.19),radius:(a,u)=>29.3+3*u,front:.998,tone:alba,ribs:28,phase:.73,layer:1.714,lip:3.13,pleat:.119,trim:0xedd7d5,n:80,m:42})
    shell({start:s*.3,end:s*PI,top:1.6,length:(a,u)=>24+58*sm(.31,1.92,abs(a)),radius:(a,u)=>18.2+22.45*sm(.31,1.91,abs(a)),tone:green,ribs:9,phase:1.3,layer:1.21,lip:3.36,pleat:.093})
    const fn=shell({start:s*.24,end:s*PI,top:2.13,length:(a,u)=>23+53*sm(.23,1.75,abs(a)),radius:(a,u)=>20.73+21.31*sm(.24,1.81,abs(a)),tone:alba,ribs:11,phase:.31,layer:1.56,lip:4.12,pleat:.129,trim:0xc9b4c3})
    for(let layer=0;layer<2;layer++){
     // A flounce has a shorter edge sewn to the organza and a long free
     // edge. Project its bias cut out towards the lining in a falling wave.
     const cascade=(u,v)=>{
       const hem=sm(.868,1,v),t=sm(.011,.291,v)
       const width=(.283+.599*t+.175*v)*(1-.574*hem)
       const w=u*width
       const a=v*(27.112-.637*layer)-u*1.017+layer*1.31+.75*sin(8*v+s*.09)+.172*s-.535
       const p=a+.18*sin(a-.5)-.11*sin(a*2)
       const radius=5.93+1.61*v+layer*.236
       const vent=v*(10.33+13.07*layer)+1.66*layer*sin(PI*v)
       const dx=w*(3.41+radius*sin(p)+.51*sin(2*p))
       const x=5.468+vent+1.53*layer+.49*sin(12*v-.25)*width+dx
       const y=1.42-v*(79.81-1.53*layer)-w*(7.62-1.95*cos(p+.21)+.52*cos(p*2+1.146)+layer*2)-dx*.376+.419*sin(11*v)
       const z=10.87+v*19.27+4.81*sin(PI*v)+1.479*sin(2*PI*v)-layer*(1.28+6.794*v)+w*(5.74+2.641*cos(p-.177)+.471*cos(2*p+.926))-.227*dx
       return [s*x,y,z]
     }
     grid(g,37,214,cascade,(u,v)=>tint(alba,.986+.024*sin(9*u+v*4)+.016*cos(21*u-v*5)),s>0?12+2*layer:13+2*layer,{type:2,wave:wind})
     wire(g,v=>cascade(1,v),.064,0xd1bbb7,6,{n:221,type:2,wave:q=>q*q})
    }
    const x=s*7.941
    const rosette=rot(bow(g,[x,1.007,11.43],1.53,0x277b5b,0),-19,s*33,-s*7)
    ball(rosette,0,0,.783,.62,.64,.41,brass,4)
    prism(rosette,[0,0,1.07],[.381,.428,.216],snow,5)
    for(const k of S){
      const small=(u,v)=>{
       const q=2*u-1,w=1.113+.573*v
       const X=x+s*(1.1*v*q+v*(k*1.76+.518)),Y=.75-10.19*v+q*v*1.527
       return [X+s*q*w,Y,11.37+v*(8.261-k*1.29)-q*.401+.834*sin(v*PI)+.091*cos(u*PI*2)]
      }
      grid(g,12,26,small,(u,v)=>tint(0x258660,.83+.098*cos(u*4)+.13*sin(v*PI)),6)
    }
    const ribbon=(u,v)=>{
      const w=1.363+.343*v,q=2*u-1
      return [x+s*(3.38*v+.62*sin(v*4.21)+w*q),.62-v*(19.876-q*2.221),12.84+v*15.45+2.38*sin(v*PI)-.149*q-.276*q*q]
    }
    grid(g,18,44,ribbon,(u,v)=>tint(green,.967+.051*sin(u*6.28+v*2.01)),6)
    for(const u of [0,.975])wire(g,v=>ribbon(u,v),.052,0x91c197,6,{n:44})
    const [cx,cy,cz]=ribbon(.036,1)
    const bit=rot(group(g,[cx,cy-2.44,cz+.461]),-4,-2.631,0)
    pipe(bit,[[0,2.6,0],[0,2,.07]],.119,brass,4,{n:6})
    pipe(bit,[[-1.28,0,.07],[0,2,.07],[1.28,0,.07],[0,-2,.07],[-1.28,0,.07]],.142,brass,4,{n:4})
    prism(bit,[0,0,.07],[.866,1.37,.41],0x43b689,5)
    for(let i=0;i<5;i++)ball(bit,0,-2.13-i*.654,i*.11,.289,.346,.25,brass,4)
    prism(bit,[0,-5.42,.479],[.94,1.13,.67],brass,4)
    // The lattice and tassel use the same surface and wind coefficient as
    // the satin. Keep both on the outside of the final two skirt flounces.
    const drape=(u,v)=>{
      const w=1.507+2.691*v,q=2*u-1,h=q*w
      const z=8.446+14.96*v+10.74*sin(PI*v)+6.63*sm(.71,.896,v)-.67*h+.432*cos(u*5.571)
      return [s*(10.43+27.88*v+1.19*sin(2*PI*v)-1.63*sin(PI*v)+h),1-55.68*v+v*h*.652+.54*sin(u*7+v),z]
    }
    grid(g,34,69,drape,(u,v)=>tint(green,1.014+.037*cos(5.57*u-.91*v)+.045*v),6,{type:2,wave:wind})
    for(const u of [.056,.167])wire(g,v=>{const [x,y,z]=drape(u,v);return [x+s*.03,y,z+.214]},.073,lightGold,4,{n:86,type:2,wave:v=>v*v})
    const stroke=(u,v)=>{
       const [x,y,z]=drape(u,v)
       return [x+s*.084,y,z+.262]
    }
    for(const [a,b,w,d] of [[.525,.90,.339,.061],[.512,.899,.217,.038],[.308,.943,.191,.033],[.742,.94,.171,.036]]){
     for(let j=0;j<4;j++){
       const corner=k=>[a+w*sin(k*PI*.5),b+d*cos(k*PI*.5)]
       const [u0,v0]=corner(j),[u1,v1]=corner(j+1)
       wire(g,t=>stroke(mix(u0,u1,t),mix(v0,v1,t)),.121,lightGold,4,{n:7,type:2,wave:t=>mix(v0,v1,t)**2})
     }
    }
    const [X,Y,Z]=drape(.045,.997)
    tassel(g,X,Y,Z,1.287,brass,{type:2,wave:1})
   }
   shell({length:(a,u)=>64+3.84*cos(a*4),top:1.24,radius:34.89,layer:1.02,tone:alba,ribs:16,lip:2.99,trim:0xcac1cc,pleat:.091})
   for(let l=0;l<2;l++)shell({length:(a,u)=>67.8+l*8.82+cos(a*6+l)*1.33,top:.64,radius:34.45+l*1.87,layer:.94,front:.86,phase:1.3+l,pleat:.069,tone:0xfff8f8,ribs:24,lip:1.76,n:225,trim:0xe3d6e0})
  }
 }
 return {}
}

export function bodice(g,id,w,h,shoulder){
 const twin=id<2,N=id===1,F=id===2,A=id===3,b=twin?velvet:F?tea:alba,dark=twin?velvet:F?night:green
 // Chest and neckline are continuous curved panels
 const profile=[[ -5,w+.67,8.41,-.44],[0,w,7.71,-.51],[6,w-.49,7.68,-.22],[9,w+.39,8.31,.63],[13,w+2.27,10.12,1.68],[16,w+2.51,10.09,1.69],[19,w+1.89,8.68,.92],[h-1.8,shoulder,7.69,0],[h+.19,shoulder+.47,6.71,0],[h+1.97,shoulder-2.32,6.14,0],[h+3.32,5.81,5.49,0],[h+4.36,4.02,4.19,0],[h+6.64,3.36,3.64,-.125],[h+8.2,3.31,3.54,-.21],[h+10.57,3.63,3.74,-.18],[h+12.74,4.24,3.98,-.11],[h+14,4.22,4.15,-.14]]
 const rows=profile.sort((a,b)=>a[0]-b[0])
 function shape(a,y,pad=0){
  let [rx,rz,z]=through(y,rows),x=sin(a),k=cos(a)
  const middle=sm(7,13,y)*sm(20,15,y)*sm(.45,1,k)*.87*sin(a*3.61)**2
  return [x*(rx+pad),y,k*(rz+pad)+z+middle]
 }
 function cloth(top,bot,c,k=6,opts={}){
  const {r=.12,open=PI,trim,pleat=0,n=96,m=24,tex}=opts
  const f=(a,v)=>{
   const y=mix(typeof top==='function'?top(a):top,typeof bot==='function'?bot(a):bot,v)
   return shape(a,y,r+pleat*sin(a*27+v+sin(v*3))*.75)
  }
  grid(g,n,m,(u,v)=>f((u*2-1)*open,v),c,k,{tex,type:opts.type||0,ph:opts.ph||0})
  if(trim){
   for(let v of [0,1])wire(g,u=>f((u*2-1)*open,v),.134,trim,4,{n})
   if(open<PI)for(const s of S)wire(g,v=>f(open*s,v),.124,trim,4)
  }
  return f
 }
 const neckShade=(u,v)=>{
  const ang=(u-.5)*tau,y=mix(h+14,-3,v)-h
  const occlusion=sm(4.23,9.07,y+1.67*cos(ang))*.92+sm(6,11,y)*.051
  const tendon=sm(3.,8.86,y)*Math.exp(-((abs(ang)-(.53+(y-5)*.12))**2)/.027)
  return blend(skin,0xd58577,sat(.53*occlusion+.115*tendon))
 }
 cloth(h+14,-3,neckShade,1,{r:0,n:84,m:93,type:8,ph:h+6.6})
 if(twin){
  // Follow the seams in the drawing. The panel of silk under the
  // interlocking diamonds narrows at the collar and waist.
  const skirtTop=a=>N?8.78+1.82*cos(a*2.17):-.76
  const baseTop=a=>h+1.13-2.99*abs(sin(a))
  cloth(baseTop,skirtTop,velvet,6,{r:.47,trim:brass,n:134,m:56,tex:N?null:pattern(0,0)})
  const vault=(u,v)=>{
    const a=(2*u-1)*(.041+.62*sm(0,.56,v))
    const y=mix(h+1.97,12.27+5.97*sm(.01,.737,abs(a)),v)
    return shape(a,y,.807+.114*sin(a*27+v)*sm(.04,.51,v))
  }
  grid(g,74,41,vault,(u,v)=>tint(0xfff0fb,.986+.048*sin(17*u+v)),6)
  const scallop=a=>h+6.682-1.23*sm(.542,0,abs(a))
  cloth(scallop,a=>h-2.21+2.78*sm(.93,.096,abs(a)),0x302151,6,{r:.72,trim:brass,tex:pattern(0,0)})
  for(const s of S){
    const u0=s===1?1:0
    wire(g,v=>vault(u0,v),.123,lightGold,4,{n:41})
    wire(g,v=>shape(s*.94*v,scallop(.94*v)-.412,.789),.069,0xd5a76e,4,{n:21})
    const line=v=>shape(s*(.036+.84*v),h+4.898-.633*cos(v*4.236)+.15*v,.812)
    wire(g,line,.043,0xc1885f,4,{n:19})
    for(const v of [.09,.47,.78])prism(g,line(v),[.124,.297,.114],lightGold,4)
    wire(g,v=>shape(s*(.241+.693*v),h+2.633-3.321*v,.885),.09,brass,4,{n:33})
    wire(g,v=>shape(s*(.719+.168*v),h+.683-6.881*v,.98),.17,brass,4,{n:46})
    const trim=u=>shape(s*(.053+.954*u),h+.746-3.162*sm(.079,1.,u),.946)
    wire(g,trim,.113,brass,4,{n:43})
    for(const v of [.227,.599,.904])ball(g,...trim(v),.12,.14,.124,lightGold,4)
  }
  wire(g,v=>shape(0,h+5.39-3.993*v,.771),.141,brass,4,{n:18})
  const arch=a=>12.98+5.46*sm(.0,.758,abs(a))
  const band=a=>N?9.1+2.61*cos(a*2.19):7.977+2.65*cos(a*2.266)
  cloth(arch,band,(u,v)=>blend(velvet,gloss,.128+.114*cos(10*u+v*.481)),6,{open:1.091,trim:brass,r:1.039,n:131,m:51})
  for(const s of S){
    const trim=v=>shape(s*(.071+.91*v),10.686-2.551*v+.81*sin(v*PI),1.339)
    wire(g,trim,.137,lightGold,4,{n:38})
    if(N){
      const line=v=>shape(s*(.711-.249*v+.081*sin(v*PI)),h-.631-12.89*v,1.27)
      wire(g,line,.193,s>0?magenta:azure,7,{n:44})
      wire(g,v=>shape(s*(.079+.939*v),band(.079+.939*v)+.511,1.367),.157,magenta,7,{n:35})
    }
  }
  if(N){
    // Offset hems, so both neon edges follow the fitted bodice.
    cloth(a=>10.67-1.32*cos(a*2.41),a=>5.97+1.67*cos(a*1.93),0x8260d1,6,{r:1.541,trim:brass,n:161})
    cloth(a=>2.17-3.741*cos(a),-4.67,velvet,6,{r:.91,trim:brass})
    for(const s of S)wire(g,v=>shape(s*(.06+1.13*v),6.12+1.61*cos(2.33*v),1.69),.153,magenta,7,{n:38})
  }else{
    cloth(8.71,-1.8,0x463373,6,{r:.812,pleat:.093,trim:brass,tex:pattern(0,id)})
    strap(g,[[0,11.93,12.67,1.406],[0,7.86,10.94,1.621],[0,1.94,9.49,1.582],[0,-1.81,10.63,1.24]],gloss,6)
    for(const s of S)for(let j=0;j<3;j++){
     const d=(j===2?1:-1)
     const fn=v=>shape(s*(.667+.182*sin(tau*v)+.209*d*(j>0?1:0)),(j===1?5.699:2.672)+1.81*cos(tau*v),1.121)
     wire(g,fn,.068,brass,4,{n:6})
     for(let k=0;k<6;k++)ball(g,...fn(k/6),.181,.192,.19,lightGold,4)
    }
  }
  for(const [y,z,r] of [[h+.986,8.381,2.31],[h-3.19,11.52,1.862],[11.22,13.14,2.671],[-.227,13.706,3.727]])comet(g,0,y,z,r)
  for(const s of S){
    const a=[0,h+.128,9.014],tip=[s*2.651,h-3.23,11.366],b=[0,h-6.94,13.284]
    pipe(g,[a,tip,b],.153,brass,4,{n:2})
  }
  cutStone(g,0,h-3.986,11.351,1.59,2.079,.769,0,1)
 }else if(F){
  cloth(h+2.55,4,tea,6,{r:.31,pleat:.24,n:148})
  cloth(8.81,-1.49,night,6,{r:1.05,trim:brass})
  const chain=v=>shape(.413-v*.82,1.23-1.39*sin(v*PI),1.74)
  braid(g,chain,14)
  for(const s of S)wire(g,v=>shape(s*.413,8.71-10.29*v,1.21),.053,0x7e4730,6)
  for(const s of S)for(const y of [2.1,6.16])ball(g,...shape(s*.421,y,1.33),.72,.81,.61,brass,4)
  cloth(h+6.49,h-1.45,tea,6,{r:1.178,pleat:.12,n:147,m:123,type:8,ph:h+6.6})
  fringe(g,4.82,h+5.27,-2.73,.12,tea,12,.92,{rim:0xa76342})
   for(let tier=0;tier<2;tier++){
    const pleat=(u,v)=>{
     const a=u*tau,k=cos(a*18+v*.77+tier*.65)
     const d=4.84+v*(3.86+tier*.85)+v*k*.31
     return [d*sin(a),h+5.753-tier*.68-v*(1.651+1.24*tier)+v*k*.285,cos(a)*d*.899]
    }
    grid(g,186,15,pleat,(u,v)=>tint(tea,.981+.086*cos(18*tau*u+.71*v+tier*.651)),6)
    wire(g,u=>pleat(u,1),.057,brass,4,{n:186})
   }
  for(let j=0;j<3;j++){
   const f=(u,v)=>{
    const a=(2*u-1)*PI
    const r=mix(5.18+j*.32,21.6-.58*j,v)+1.73*sin(v*PI)+.83*sin(a*12+.4*j)*v
    const cap=sm(.41,.935,abs(sin(a)))
    const dome=Math.exp(-((r-15.03)**2)/22.7)*sm(.46,.946,abs(sin(a)))
    const crest=2.51*cap*sm(.01,.42,v)*sm(.995,.58,v)+1.368*dome*(1-.25*j)
    const y=h+4.48+j*.46-(9.77+2.76*j)*v+sin(v*PI)*1.79+.67*cos(a*8)*v+crest
    return [r*sin(a),y,r*cos(a)*(.78-.02*j)]
   }
   const start=j===0?.18:.1
   const panel=(u,v)=>f(u*(1-start)+.5*start+(u>.5?1:-1)*start*v*.37,v)
   for(const s of S){
    const q=(u,v)=>f(.5+s*((.016+.06*v+(.485-.06*v)*u)),v)
    grid(g,144,31,q,j===0?0xfffaf1:tea,6,{tex:pattern(2,j)})
    wire(g,u=>q(u,1),.13,brass,4,{n:110});wire(g,v=>q(0,v),.116,brass,4)
    if(j===2)for(let i of [.04,.16,.31,.42,.57,.78])tassel(g,...q(i,1),.94,snow)
    if(j===0&&s===1){
     // Twelve stitched petals attached to the curved shoulder panel.
     const seam=(x,y,bias=.086)=>{
        const [X,Y,Z]=q(.273+.0248*x,.592+.0551*y)
        return [X+.061,Y+bias,Z+.088]
     }
     for(let petal=0;petal<12;petal++){
       const a=petal*tau/12
       grid(g,6,23,(u,v)=>{
          const L=.761+v*2.18,w=.297*(u*2-1)*sin(PI*v)**.49
          return seam(L*sin(a)+w*cos(a),L*cos(a)-w*sin(a))
       },0xef6c20,6)
     }
     grid(g,24,4,(u,v)=>seam(.549*sin(u*tau)*v,.549*cos(u*tau)*v),0xfb8925,6)
    }
   }
  }
  for(let j=0;j<3;j++){
   const j0=j*3.05,y=h-3.77-j0
   const ruff=(u,v)=>{
    const x=u*2-1,m=sin(x*4.2*PI+.7*v+j*1.718)
    return [x*(2.74+1.42*v),y-4.98*v+.552*m*v+2.21*x*x,13.41+1.18*j+v*(2.66+.65*m)-.51*x*x]
   }
   grid(g,75,15,ruff,(u,v)=>tint(tea,.98+.08*sin(12*PI*u+.71*v)),6)
   wire(g,u=>ruff(u,1),.081,0xd49a51,4,{n:75})
  }
  for(const s of S){
   const fn=u=>[s*(5.35+13.17*u),h-4.71-4.81*sin(u*PI)-.64*u,16.66+1.77*sin(PI*u)-6.31*u*u]
   braid(g,fn,19)
   ball(g,...fn(1),.61,.64,.71,brass,4)
  }
  for(let i of S){
   
   strap(g,[[i*.41,h+1,7.51,.91],[i*1.7,h-1.96,13.76,1.24],[i*2.73,h-6.2,18.45,1.42],[i*3.31,h-8.72,19.43,1.92],[i*3.38,h-9.52,19.79,.17]],night,6)
   wire(g,v=>[i*(1.16+2.04*v),h-5.86-2.7*v,18.45+1.12*v],.088,brass,4)
  }
  rot(sun(g,0,h+.73,10.46,3.67),-33,0,0)
 }else{
  cloth(a=>h-1.807+sin(abs(a))*.735,3.67,alba,6,{r:.5,pleat:.31,n:164})
  cloth(h+6.24,h+3.52,alba,6,{r:.38,pleat:.22})
  fringe(g,4.55,h+4.92,-2.41,.11,alba,12,1,{rim:0xf7eae8})
  cloth(h+4.16,h+2.8,alba,6,{r:.47,pleat:.13,trim:0xffe7ea})
  for(const s of S){
   const q=strap(g,[[s*9.47,h+.91,-6.22,.74],[s*9.16,h+2.96,-3.31,.73],[s*9.02,h+3.15,.64,.81],[s*8.67,h+2.77,5.27,.78],[s*8.54,h+.12,6.69,.78],[s*8.366,h-3.79,7.21,.71]],green)
   braid(g,v=>shape(s*(.122+v*.96),6.92-v*6,1.31),13)
  }
  const fn=(u,v)=>{
   const a=tau*(u-.5),petal=.625*sin(a*18+v*.73)+.315*cos(a*36+.42)
   const cup=sm(.11,.61,abs(a))*sm(1.542,.76,abs(a))
   const raised=cup*1.166*sm(.01,.64,v)
   return shape(a,h-3.79+1.952*v+raised+.633*petal*v,1.059+(1.08*petal+.349)*v)
  }
  grid(g,212,23,fn,(u,v)=>tint(alba,.965+.101*cos(tau*18*u+v*.73)),6)
  wire(g,u=>fn(u,1),.083,0xe4bfca,6,{n:225})
  for(const s of S){
   wire(g,u=>shape(s*(.34+.473*u),h-1.76+.921*sin(u*PI),1.351),.097,0xffeadb,6)
   for(let j=0;j<2;j++){
     const lay=u=>shape(s*(.19+u*(1.18-j*.086)),1.466+4.97*(j===0?u:1-u)+j*1.07,1.437)
     braid(g,lay,15)
   }
   braid(g,u=>shape(s*(.12+.53*u),h+2.27-4.742*u,1.31),8)
  }
  cloth(8.29,-.88,green,6,{r:.87,trim:lightGold,tex:pattern(3,0)})
  bow(g,[0,h+1.81,7.55],1.21,green,0)
  for(const s of S)strap(g,[[s*.61,h+1.38,7.97,.71],[s*1.6,h-1,10.18,1.03],[s*2.81,h-2.94,12.16,1.21],[s*4.72,h-5.17,13.39,1.33,s*-19]],green)
  ball(g,0,h+1.862,8.854,.673,.69,.376,brass,4);ball(g,0,h+1.862,9.084,.422,.441,.243,0xfff2d2,5)
  rot(bow(g,[0,11.73,13.768],1.953,green,0),-14,0,0)
  for(const s of S)strap(g,[[s*.84,11.01,13.35,1.371],[s*1.58,8.72,14.41,1.75],[s*3.48,6.48,13.66,1.951,s*-19],[s*4.3,5.18,13.02,1.962,s*-13]],green)
  knot(g,0,12.72,15.93,3.35)
  const pendant=group(g,[0,9.83,15.465])
  for(let j=0;j<7;j++)ring(pendant,0,-.4-j*1.046,-j*.414,.563,.149,brass,4,{seg:16,rad:5})
  prism(pendant,[0,-7.783,-2.806],[.86,1.71,.6],lightGold,4)
  for(const d of S)wire(g,u=>shape(d*(.071+.91*u),7.83-2.81*sin(u*PI),1.46),.133,brass,4,{n:20})
  for(let j=0;j<3;j++)prism(g,[0,1.38+j*2.3,9.22],[.81,1.19,.41],lightGold,4)
 }
}
export function sleeves(upper,arm,s,id,L,B){
 const twin=id<2,N=id===1,F=id===2,A=id===3,c=twin?velvet:F?tea:alba
 const stripe=(p,y,r=4.1,h=.85,k=brass)=>loft(p,[[y,r,r],[y-h,r,r]],k,4,{m:3})
 if(twin){
  const t=N?-6:-3.31
  const end=N?-14.56:-15.4
  loft(upper,[[t,4.04,4.1],[t-2,3.94,3.94],[end+2.08,3.97,3.95],[end,3.64,3.61]],velvet,6)
  // Smocked silk, gathered above the elbow.
  loft(upper,[[t-1.02,4.23,4.21],[t-2.81,4.53,4.51,0,0,.071],[end+2.31,4.76,4.73,0,0,.112],[end,4.24,4.31,0,0,.051]],(u,v)=>tint(lace,.967+.061*cos(u*tau*11+v)),6,{n:84,flutes:11})
  loft(upper,[[end+2.31,4.07,4.03],[end+.86,4.39,4.34],[end-1.59,4.67,4.62,0,0,.036],[-L+1.24,3.56,3.45,0,0,.026],[-L-.31,3.32,3.37]],velvet,6,{n:64})
  const top=upper
  stripe(top,t,4.39,2.08,velvet);stripe(top,t-1.87,4.54,.29)
  fringe(upper,4.16,t-1.84,N?1.91:2.63,.131,lace,11,.966,{rim:0xe4af99})
  stripe(top,end+.64,4.89,1.96,velvet);stripe(top,end+.68,4.94,.33)
  for(const h of [-1,1]){
   wire(top,v=>{const a=tau*(h*.011+v*.24-.113);return [4.875*sin(a),end+.35-1.59*sin(PI*v)+h*.28,4.875*cos(a)]},.075,lightGold,4)
  }
  comet(top,0,end-.56,4.84,1.55)
  stripe(top,-L+1.31,3.64,1.34,gloss)
  if(!N){
   const f=rot(group(upper,[s*2.94,-4.22,2.46]),7,s*26,s*-21)
   for(let j=-1;j<=1;j++){
    const q=rot(group(f,[j*2.66,0,2.01]),0,0,j*32)
    cutStone(q,0,.247,.69,3.46,j===0?6.78:4.891,1.93,j*(-54),j+1)
   }
   comet(f,0,-.54,4.08,3.53)
   for(const sign of S)comet(f,3.08*sign,-1.26,3.36,1.92,sign*29)
  }else{
   comet(upper,s*3.35,-7.21,2.61,1.81)
   stripe(upper,t-.21,4.53,.26,s===1?magenta:azure)
  }
  const dropCuff={type:s<0?5:6,wave:1,ph:B}
  const coat=(u,v)=>{
   const a=tau*u,q=pow(v,3.12),rad=3.33+sin(PI*v)*.58+q*(N?9.31:8.24)+1.31*cos(a*6+.87*v)*q+.34*sin(12*a-9*v)*sm(.13,.41,v)
   return [sin(a)*rad,1-v*(B+.31)-q*(1-cos(a))*(N?6.15:7.52),rad*cos(a)-q*(N?6.14:5.07)]
  }
  grid(arm,112,34,coat,(u,v)=>blend(velvet,gloss,v*v),28,{tex:pattern(8,id),...dropCuff})
  wire(arm,u=>coat(u,1),.168,brass,4,{n:110,...dropCuff})
  for(const s of S){
   wire(arm,v=>coat(.5+s*.35*(1-v),.62+.372*v),.132,lightGold,4,{n:31,...dropCuff})
   wire(arm,v=>coat(.27*s+.19*s*v,.987-.24*abs(1-2*v)),.124,N?azure:brass,N?7:4,{n:32,...dropCuff})
  }
  for(let j=0;j<7;j++){
   const a=tau*j/7
   const layer=(u,v)=>{
    const h=a+u*.943-.555,R=3.01+v*v*(4.84+1.77*cos(u*6.28))+.089*sin(j*2.718)
    return [sin(h)*R,3.7-B-v*(4+3.98*(1-cos(h))+1.18*sin(u*PI)),R*cos(h)-2.67*v]
   }
   grid(arm,11,11,layer,(u,v)=>blend(0xafa6f3,lace,v),6,dropCuff)
   wire(arm,u=>layer(u,1),.079,brass,4,{n:13,...dropCuff})
  }
  for(let j of [-.13,.13])wire(arm,v=>coat(j+v*.18,v),.184,N?(s===1?azure:magenta):brass,N?7:4,{n:48,...dropCuff})
  for(let j=0;j<4;j++)wire(arm,v=>coat((j+v)*.25,.978-.121*(1-abs(2*v-1))),N?.196:.146,N?(s===1?magenta:azure):lightGold,N?7:4,{n:32,...dropCuff})
  const bob=coat(.5,1)
  tassel(arm,...bob,.98,null,{type:s<0?9:10,ph:bob[1],wave:bob[2]})
  fringe(arm,3.14,-B+2.84,3.43,.47,lace,9,.966,{rim:0xc79184})
  // Fitted inner sleeve under the moving bell, with a close cuff.
  loft(arm,[[.15,3.07,3.1],[-B*.36,3.18,3.11],[-B*.68,2.94,2.83],[-B*.949,2.18,2.17],[-B+.11,2.24,2.11]],velvet,6,{n:41})
  loft(arm,[[-B+4.11,2.78,2.73],[-B+2.83,3.29,3.27],[-B+.966,2.43,2.46],[-B+.134,2.23,2.26]],lace,6,{n:45})
  stripe(arm,-B+.67,2.331,.61,0x9a80d2)
  comet(arm,s*2.07,-2.15,2.86,1.67)
  // The short silk gusset turns with the bisector of upper arm and
  // forearm. Bias the creases towards the outside of the elbow.
  const gusset=joint(arm,[0,0,0],'turnback'+s)
  const pleat=(u,v)=>{
    const a=tau*u,b=PI*(v-.5),y=-4.18*sin(b)
    const wave=sin(a*4.0+b*2.9+.91)+.48*sin(a*7.0-b*4.6)
    const r=(3.432+.119*wave+.042*cos(b*11.+sin(a)*3.74))*cos(b)
    return [r*sin(a),y,r*cos(a)]
  }
  grid(gusset,68,32,pleat,(u,v)=>tint(velvet,.989+.049*sin(8*PI*u+v*6.21)),6)
  return gusset
 }else{
  const lim=F?-.26:-7.84
  if(F){
   ball(upper,0,0,0,4.38,4.125,4.38,0xfff9ef,6,{res:28})
   for(let layer=0;layer<2;layer++){
    const fn=(u,v)=>{
     const a=tau*u,R=3.97+v*(3.94-.43*layer)+.46*v*sin(9*a)
     return [sin(a)*R,1.146-v*(5.67+3.86*layer+cos(7*a)*.71),cos(a)*R]
    }
    grid(upper,96,24,fn,layer===0?0xfff1e3:tea,6,{tex:pattern(2,1)})
    wire(upper,u=>fn(u,1),.13,brass,4,{n:79})
   }

  }
  loft(upper,[[lim,4.12,4.02,0,0,.034],[lim-2.2,4.48,4.24,0,0,.062],[-L+4.54,4.88,4.62,0,0,.064],[-L,4.39,4.35,0,0,.06]],c,6,{n:64})
  if(A){
   stripe(upper,lim,4.84,1.86,green);fringe(upper,4.784,lim+.097,-3.09,.215,alba,12,1.069,{rim:0xd6cecb})
   fringe(upper,4.634,lim+.23,-2.311,.15,alba,12,.921,{rim:0xe9cfb6})
   const tie=rot(group(upper,[s*3.39,lim-1.03,4.29]),12,s*36,s*-9)
   bow(tie,[0,0,1.02],.972,green,.987)
   ball(tie,0,0,2.04,.39,.49,.4,lightGold,4)
  }
  ball(arm,0,0,0,4.43,4.24,4.44,c,6)
  const puff=(u,v)=>{
   const a=u*tau,t=sm(.063,.21,v)*sm(.979,.71,v)
   const fold=3.61*sin(a*2.0+v*5.41)+v*18.57+.9*cos(a+v*9.12)
   const spike=abs(sin(a*4.5+v*1.38+.23*sin(fold)))
   const R=4.22+1.73*sin(v*PI-.16)-1.39*sm(.62,.981,v)+(.314*cos(fold)+.18*sin(2*fold-1.074)-.317*spike)*t
   return [R*sin(a),.33-v*(.857*B+.33)+.215*t*sin(fold),R*cos(a)]
  }
  grid(arm,90,59,puff,(u,v)=>tint(c,1-.031*sin(v*19.8+sin(u*PI*4.0+v*5.41)*3.61)),6)
  stripe(arm,-B*.771,4.21,1.41,F?brass:green)
  if(F){
    const cuff=(u,v)=>{
       const a=u*tau,t=10*a+v*1.39+.438*sin(a*5+.61*v)
       const r=3.86+1.68*v+v*(.717*sin(t)+.327*cos(2*t-.73))
       return [r*sin(a),-B*.823-4.39*v+.91*v*cos(t+.682),r*cos(a)]
    }
    grid(arm,164,18,cuff,(u,v)=>tint(c,.931+.072*sin(10*tau*u+v)),6)
    wire(arm,u=>cuff(u,1),.052,0xc78c60,4,{n:176})
    loft(arm,[[-B*.812,4.03,4.03],[-B*.862,3.83,3.84],[-B*.908,2.327,2.351],[-B*.951,2.11,2.12]],0xfce1ca,6,{n:75})
    stripe(arm,-B*.801,4.28,.332,0x99603d)
    for(let k=0;k<14;k++){
       const a=k/14*tau
       prism(arm,[4.32*sin(a),-B*.811,4.31*cos(a)],[.126,.24,.13],lightGold,4)
    }
   }else fringe(arm,3.46,-B*.823,4.11,.793,c,11,1,{rim:0xe6dcf1})
  if(F){for(const s of S)pipe(arm,[[s*2.974,-3.11,3.89],[s*4.472,-8.51,4.68],[s*3.67,-B*.687,3.65],[s*2.418,-B*.77,3.44]],.123,brass,4)}
 }
}
