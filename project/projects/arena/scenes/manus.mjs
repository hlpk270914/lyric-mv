import {T,tau,PI,deg,vec,abs,min,max,mix,cos,sin,sqrt,pow,exp,sm,sat,blend,rot,geo,joint,skin} from './atelier.mjs'

import {gripCurve} from './binding.mjs'
const newQ=()=>new T.Quaternion(),euler=(x,y=0,z=0)=>newQ().setFromEuler(new T.Euler(x*deg,y*deg,z*deg,'YXZ'))
const X=vec(1,0,0),Z=vec(0,0,1),Y=vec(0,1,0)
const ease=(x,w)=>x<=-w?0:x>=w?x:(x+w)**2/(4*w)
const gauss=(x,w)=>exp(-x*x/(w*w))
const radial=24,half=radial/2
const section=Array.from({length:radial},(_,i)=>[cos(tau*i/radial),sin(tau*i/radial)])
const resolve=(p,a,b,t)=>p.copy(a).lerp(b,sat(t))
const nailRose=[0xf8bfbf,0xffb4c6,0xf8bdac,0xffc7c2]

export function palm(hand,s,id,forearm=0){
 // The first ring of every finger shares vertices with the same palm.
 // Finger +Z, palmar normal +Y. Right and left are mirror rigs (s = ±1).
 const scale=[1,.986,1.016,.975][id]
 const m=joint(hand,[0,0,0],'metacarpus'+s)
 m.scale.setScalar(scale)
 const lengths=[5.91,6.569,6.022,4.917,5.89]
 const baseX=[2.021,.659,-.709,-1.972,1.476],baseZ=[6.423,6.881,6.536,5.701,1.977],baseY=[.049,-.097,-.019,.226,.359]
 const radii=[.641,.67,.607,.539,.819]
 const P=[],shades=[],indices=[]
 function vertex(color){const i=P.length/3;P.push(0,0,0);shades.push(color);return i}
 const connect=(a,b,open=false,flip=false)=>{
    for(let i=0;i<a.length-(open?1:0);i++){
      const l=(i+1)%a.length
      if((s===1)!==flip)indices.push(a[i],a[l],b[i],b[i],a[l],b[l])
      else indices.push(a[i],b[i],a[l],b[i],b[l],a[l])
    }
 }
 const fingers=[]
 const nNail=10,mNail=14
 for(let j=0;j<5;j++){
   const thumb=j===4,labels=['index','middle','ring','little','thumb']
   const x=baseX[j]*s,y=baseY[j],z=baseZ[j],len=lengths[j],nodes=[]
   let parent=m,off=[x,y,z]
   const seg=(thumb?[.426,.322,.252]:[.441,.316,.243]).map(l=>l*len)
   for(let k=0;k<3;k++){
     const q=joint(parent,off,labels[j]+k)
     parent=q;off=[0,0,seg[k]];nodes.push(q)
   }
   const tip=joint(parent,off,labels[j]+'End')
   const r=radii[j],p1=seg[0],p2=seg[0]+seg[1]
   const rings=[],nails=[]
   const offset=thumb?-.884:0
   for(let k=0;k<=36;k++){
     const u=k<12?mix(offset,p1,k/12):k<22?mix(p1,p2,(k-12)/10):k<30?mix(p2,len,(k-22)/8):len+.65*r*sin((k-30)*PI/12)
     const tipArc=k<=30?1:max(.017,cos((k-30)*PI/12))
     const D=thumb?1.127:1
     const taper=mix(1.041,.608,sm(-.063,1.17,u/len))
     const ridge=.059*gauss(u-p1,.265*D)+.049*gauss(u-p2,.215*D)
     const lower=thumb?.427*sm(p1+.543,-.351,u):.066*sm(p1,.16,u)
     const w=r*(taper+ridge+lower)*tipArc
     const thick=r*(.927*taper+.72*ridge+.83*lower+.076*gauss(u-(len-.127),.566))*tipArc
     const blush=.149*gauss(u-p1,.379)+.138*gauss(u-p2,.271)+.29*sm(.683*len,len,u)
     const ids=section.map(([cs,sn],i)=>{
       if(j>0&&j<4&&k===0&&i===0)return fingers[j-1].rings[0].ids[half]
       // Warm creases on the palm side and a soft interdigital shadow.
       const fold=(k===12?.18:k===22?.145:0)*max(0,sn)**3
       const sideShade=(.15+.39*sm(1.8,.19,u))*max(0,abs(cs)-.18)
       const ambient=.12*sm(.73*len,0,u)+sideShade*(thumb?.24:.7)
       return vertex(blend(blend(0xffe2da,0xffa5a0,blush+.083*sn),0xad5148,fold+.871*ambient))
     })
     if(k)connect(rings.at(-1).ids,ids)
     rings.push({u,w,thick,ids})
   }
   const cap=rings.at(-1).ids
   for(let i=1;i<radial-1;i++)indices.push(cap[0],cap[i],cap[i+1])
   for(let row=0;row<=mNail;row++){
     const u=row/mNail
     const ids=Array.from({length:nNail+1},(_,i)=>{
       const w=i/nNail*2-1
       const l=.121+.267*sm(.69,.993,u)+.316*gauss(u-.772,.073)*gauss(w+.37,.19)
       const edge=1-sm(.0,.276,min(1-abs(w),u*2))
       return vertex(blend(blend(nailRose[id],0xfff8ef,l),0xb5575a,edge*.32))
     })
     if(row)connect(nails.at(-1),ids,true)
     nails.push(ids)
   }
   fingers.push({tip,nodes,thumb,seg,r,len,rings,nails})
 }
 const webs=[],steps=18
 for(let k=0;k<=steps;k++){
   const row=[]
   for(let side=0;side<2;side++)for(let i=0;i<4*half;i++){
     const index=side?4*half-i:i
     const j=min(3,Math.floor(index/half)),local=index-j*half
     let id
     if(k===steps)id=fingers[j].rings[0].ids[side?(radial-local)%radial:local]
     else{
       const t=k/steps,f=(index/(4*half))*2-1
       const contour=sin(PI*(f+1)*.5)
       const fold1=.176*gauss(t-.653+.095*f-.129*f*f,.027)*gauss(f+.017,.516)
       const fold2=.184*gauss(f+.047-.89*(t-.402),.052)*gauss(t-.399,.193)
       const mound=.083*gauss(f+.291,.539)*gauss(t-.315,.29)
       const hollow=sm(.636,1,t)*(.12+.16*gauss(cos(PI*f*2),.52))
       const warmth=side?.0:(fold1+fold2+mound)*contour
       id=vertex(blend(blend(0xffe2da,0xf49c8e,(side?.051:.068)+.072*sm(.46,.93,t)),0xb65e52,warmth+hollow))
     }
     row.push(id)
   }
   if(k)connect(webs.at(-1),row)
   webs.push(row)
 }
 const extension=[]
 if(forearm){
  for(let k=0;k<22;k++){
   const z=k<13?mix(-forearm/scale,-3.65,k/13):mix(-3.65,-.386,(k-13)/9)
   const X=1.784+1.19*sm(1.5,forearm*.79,-z)-.28*sm(forearm*.8,forearm,-z)+.082*gauss(z+1.76,.829)
   const Y=1.652+1.303*sm(1,forearm*.79,-z)-.23*sm(forearm*.8,forearm,-z)
   const row=webs[0].map(()=>vertex(blend(0xffe1d8,0xffbdb6,.055+.071*gauss(z+.59,.871))))
   if(k)connect(extension.at(-1).row,row)
   extension.push({z,row,X,Y})
  }
  connect(extension.at(-1).row,webs[0])
 }
 const geometry=new T.BufferGeometry(),attr=new T.Float32BufferAttribute(P,3)
 attr.setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',attr);geometry.setIndex(indices)
 const A=attr.array
 function write(k,x,y,z){const n=k*3;A[n]=x;A[n+1]=y;A[n+2]=z}
 // Keep webs shallow between the fingers, with a metacarpal arch across
 // the back and a teardrop of flesh on either side of the palmar hollow.
 for(let j=0;j<4;j++){
   const ids=fingers[j].rings[0].ids
   for(let i=0;i<radial;i++){
     const [c,t]=section[i],u=abs(c),other=min(3,max(0,j+(c>=0?-1:1)))
     const X=baseX[j],Y=baseY[j],Z=baseZ[j]
     const w=other!==j?.5*abs(baseX[other]-X):radii[j]*1.066
     const x=X+c*w
     const y=mix(Y,.5*(Y+baseY[other]),u*u*u)+t*radii[j]*1.086
     const z=mix(Z,.5*(Z+baseZ[other]),u*u*u)+.126*max(0,t)-.096*u*u
     write(ids[i],s*x,y,z)
   }
 }

 for(let k=0;k<steps;k++)for(let i=0;i<8*half;i++){
   const side=i<4*half?1:-1,v=k/steps,l=i/(8*half)
   const q=1-2*(side===1?l*2:(1-l)*2)
   const uv=mix(cos(l*tau),q,sm(0,.783,v))
   const end=webs[steps][i]*3
   const near=sm(.485,1,v),yEdge=sm(.621,1,v)
   const width=1.784+1.054*sm(.013,.721,v)+.076*sin(v* PI)
   const depth=1.652-.663*sm(0,.861,v)
   const x=s*uv*width-s*.054*sin(v*PI)
   const thenar=(.562*gauss(uv-.475,.342)+.331*gauss(uv+.576,.33)) * gauss(v-.468,.314)
   const pad=.213*gauss(v-.86,.171)
   const arch=.294*(uv*uv-.46)*sm(.04,.632,v)
   const y=side*depth*pow(max(0,1-uv*uv),mix(.5,.21,sm(.2,.75,v))) + arch + (side>0?thenar+pad-.133*gauss(uv,.428)*gauss(v-.613,.33):-.051*gauss(v-.774,.151)*cos(uv*PI*4))
   const z=-.386+v*6.876
   write(webs[k][i],mix(x,A[end],near),mix(y,A[end+1],yEdge),mix(-.386,A[end+2],v))
 }
 // Bend the wrist as one skin. Sections are perpendicular to the
 // tangent of a fillet between the forearm and metacarpal, including
 // both sides of the joint even for a strongly bent hand.
 const crossSections=[]
 if(forearm){
  const save=(x,y,z,index)=>({x,y,z,index})
  for(const {z,row,X,Y} of extension){
   crossSections.push(row.map((i,k)=>save(s*X*cos(tau*k/row.length),Y*sin(tau*k/row.length),z,i)))
  }
  for(const row of webs.slice(0,10))crossSections.push(row.map(i=>save(A[i*3],A[i*3+1],A[i*3+2],i)))
 }
 const proximal=vec(),direction=vec(),center=vec(),u0=vec(),v0=vec(),basis=newQ()
 function bendWrist(){
  const radius=2.53
  proximal.set(0,-1,0).applyQuaternion(basis.copy(hand.quaternion).invert()).normalize()
  for(const pts of crossSections){
   const z=pts[0].z,a=ease(z,radius),t=sat((z+radius)/(2*radius))
   center.copy(proximal).multiplyScalar(z-a).addScaledVector(Z,a)
   direction.copy(proximal).lerp(Z,t).normalize()
   basis.setFromUnitVectors(Z,direction)
   u0.copy(X).applyQuaternion(basis);v0.copy(Y).applyQuaternion(basis)
   for(const {x,y,z:h,index} of pts){
    write(index,center.x+u0.x*x+v0.x*y,center.y+u0.y*x+v0.y*y,center.z+u0.z*x+v0.z*y+h-z)
   }
  }
 }
 const root=vec(),pace=vec(),p=vec(),w=vec(),n=vec(),qa=newQ(),qb=newQ(),qc=newQ()
 const h0=vec(),h1=vec(),h2=vec(),e0=vec(),e1=vec(),e2=vec()
 function skinDigit({nodes,seg,thumb,r,len,rings,nails},j){
    root.copy(nodes[0].position)
    qa.copy(nodes[0].quaternion)
    qb.copy(qa).multiply(nodes[1].quaternion)
    qc.copy(qb).multiply(nodes[2].quaternion)
    h0.copy(Z).applyQuaternion(qa);h1.copy(Z).applyQuaternion(qb);h2.copy(Z).applyQuaternion(qc)
    e0.copy(X).applyQuaternion(qa);e1.copy(X).applyQuaternion(qb);e2.copy(X).applyQuaternion(qc)
    const b1=seg[0],b2=b1+seg[1],ww1=min(seg[1]*.49,r*1.36),ww2=min(seg[2]*.49,r*1.201)
    const z0=thumb?0:r*1.114
    for(let k=thumb?0:1;k<rings.length;k++){
      const {u,ids,w:width,thick}=rings[k]
      // Integrate the tangent over a short bend either side of each
      // joint. Unlike a chain of separate phalanges this never opens
      // a crack at the back of a knuckle.
      const a=thumb?u:u<z0?u*u*(2*z0-u)/(z0*z0):u
      const b=ease(u-b1,ww1),c=ease(u-b2,ww2)
      p.copy(root).addScaledVector(Z,u-a).addScaledVector(h0,a-b).addScaledVector(h1,b-c).addScaledVector(h2,c)
      const t0=thumb?1:sm(.002,z0*.94,u),t1=sat(.5+.5*(u-b1)/ww1),t2=sat(.5+.5*(u-b2)/ww2)
      pace.copy(Z).lerp(h0,t0).lerp(h1,t1).lerp(h2,t2).normalize()
      w.copy(X).lerp(e0,t0).lerp(e1,t1).lerp(e2,t2)
      w.addScaledVector(pace,-w.dot(pace)).normalize()
      n.crossVectors(pace,w)
      const pad=(.041*gauss(u-b1,.18)+.037*gauss(u-b2,.153))*r
      for(let i=0;i<radial;i++){
        const [a,d]=section[i]
        const W=width*a*s
        const H=d*thick*(d<0?.958:1.036)-pad*max(0,d)+.056*r*sm(len-r,len,u)
        write(ids[i],p.x+w.x*W+n.x*H,p.y+w.y*W+n.y*H,p.z+w.z*W+n.z*H)
      }
    }
    for(let k=0;k<=mNail;k++){
      const u=k/mNail,l=u*(rings.length-31+7.6)+20.85
      for(let i=0;i<=nNail;i++){
        // The fine free edge curves around the rounded end of the finger.
        const f=i/nNail*2-1,l2=mix(23.16+1.23*f*f,31.886-.756*f*f,u)
        const m=Math.floor(l2),t=l2-m
        const q=18+f*(1.21+1.149*pow(max(0,sin(u*PI)),.376))
        const j=Math.floor(q),g=q-j
        const a=rings[m].ids[j]*3,b=rings[m].ids[j+1]*3,c=rings[m+1].ids[j]*3,d=rings[m+1].ids[j+1]*3
        const height=.015+.031*(1-f*f)*sin(PI*u)
        const value=o=>mix(mix(A[a+o],A[b+o],g),mix(A[c+o],A[d+o],g),t)
        write(nails[k][i],value(0)-n.x*height,value(1)-n.y*height,value(2)-n.z*height)
      }
    }
 }
 let memo=''
 function pose(bend=.22,spread=.27,point=0,pinch=0,style={}){
  const {book=0,cover=18,quill=0,greet=0,temple=0,out=0,offer=0}=style
  const key=[...(Array.isArray(bend)?bend:[bend]),spread,point,pinch,book,cover,quill,greet,temple,out,offer,style.signature||0,...hand.quaternion.toArray()].map(n=>Math.round(n*16384)).join()
  if(key===memo)return
  memo=key
  const load=book>0?gripCurve(cover):null
  if(forearm)bendWrist()
  for(let j=0;j<5;j++){
   const {nodes,thumb}=fingers[j]
   let k=Array.isArray(bend)?bend[j]:bend*[.817,.924,1.014,1.116,.596][j]
   if(!thumb)k+=[.004,.026,.053,.111][j]*(1-min(1,k))
   if(point)k=mix(k,[.009,.914,.939,.962,.458][j],point)
   if(out)k=mix(k,[.017,.048,.019,.09,.043][j],out)
   if(offer)k=mix(k,(id===2?[.079,.065,.218,.312,.142]:[.144,.109,.328,.394,.086])[j],offer)
   if(temple)k=mix(k,[.061,.531,.659,.769,.261][j],temple)
   if(greet)k=mix(k,[.053,.077,.619,.732,.055][j],greet)
   if(quill)k=mix(k,[.61,.635,.697,.677,.46][j],quill)
   if(pinch)k=mix(k,[.67,.713,.824,.841,.396][j],pinch)
   k=min(.98,k)
   const fan=(1-sm(.17,.886,k)*.928)*(2.546+11.14*spread+3.2*greet)*(1-.496*temple)
   if(thumb){
     const across=sm(.026,.529,k)
     rot(nodes[0],-13.92-36.4*k,s*(36.39+16.6*spread-24.9*k),s*(47.67+16.3*across))
     rot(nodes[1],-31.83*k-4.29,s*(1.783+1.25*spread),0);rot(nodes[2],6.3-15.64*k,s*2.3,0)
   }else{
     const a=[1.097,.269,-.629,-1.519][j]*fan
     const b=[1.491,.294,-2.089,-5.364][j]*(1+.147*k)
     const joint=sm(.361,.91,k)
     rot(nodes[0],3.17-(59.95+16.82*joint)*k-j*.437,s*a,s*b)
     rot(nodes[1],-(83.77+11.93*joint)*k,s*[-.16,.0,.65,.93][j]);rot(nodes[2],1.297-(42.21+5.23*joint)*k,0)
   }
   const set=(key,m)=>{if(m>0)nodes.forEach((o,i)=>o.quaternion.slerp(euler(...key[i]),sat(m)))}
   if(thumb){
    set([[-44.18,34.59*s,53*s],[-37.7,1*s,0],[-16.81,-2*s,0]],sm(.214,.494,k)*(1-point))
    set([[-39.71,25.54*s,55.87*s],[-36.11,-2.21*s,0],[-14.77,-4.54*s,0]],point)
     const midway=point*(1-point)*(.604+2.467*point)
     const tight=sm(.854,.978,Array.isArray(bend)?bend[0]:bend)*(1-point)
     nodes[0].quaternion.premultiply(euler(-2.41*midway-6.4*tight,s*(21.8*midway+5.46*tight),0))
    set([[-20.17,40*s,59*s],[-29,5*s,0],[1.96,4*s,0]],offer)
    set([[-27.46,29*s,63*s],[-20.61,2*s,0],[-3.77,4*s,0]],temple)
   }
   if(pinch>0&&(thumb||j===0)){
    set(thumb?[[-34.92,-24.93,40.66],[-18.15,29.17,.01],[-6.65,17.41,0]]:[[-60.36,-3.1,.82],[-54.75,-.34,.05],[-29.35,-.1,0]],pinch)
     if(thumb){
       // The thumb leaves the folded cloth first, then the index uncurls.
       nodes[0].quaternion.premultiply(euler(-.548*pinch,0,0))
       const open=pinch*(1-pinch)
       nodes[0].quaternion.premultiply(euler(-23.6*open,-1.64*open,0))
     }
   }
   if(pinch>0&&j===0)nodes[0].quaternion.premultiply(euler(.663*pinch,0,0))
   if(book>0){
    const pose=thumb?[[-15.33+load[5],-32.5,-54.72],[-19.8,6.8,0],[-.031,2.91,0]]:[
      [[-1.84+load[1],-16.92,-1],[-14.87,0,0],[-9.5,0,0]],
      [[-.612+load[2],-3.62,.2],[-11.25,0,0],[-8.34,0,0]],
      [[-2.08+load[3],3.63,1],[-12.43,0,0],[-6.32,0,0]],
      [[-3.62+load[4],19.923,4],[-17.79,0,0],[-10.4,0,0]]][j]
    set(pose,book)
   }
   if(quill>0&&(thumb||j===0)){
    set(thumb?[[-35.6,34.42,65.7],[-28.62,3.86,-.02],[-5.97,-4.54,0]]:[[-42.97,1.6,8.72],[-58.83,4.62,.05],[-30.45,2.87,0]],quill)
   }
   if(quill>0&&j===1)set([[-36.22,-2.88,-1.21],[-90.85,-.66,-.12],[-36.16,.19,0]],quill)
   // Two fingers extended in the original greeting.
   if(style.signature){
     if(id===3&&s<0){
       if(thumb)set([[-4,-55,-47],[-7,-3,0],[5,-1,0]],1)
       else if(j===2)set([[-48,14.6,-10],[-53,6,-4],[-6,2,0]],1)
       else if(j===3)set([[-54,15.1,-2],[-74,3,0],[-20,2,0]],1)
     }
   }
   skinDigit(fingers[j],j)
  }
  attr.needsUpdate=true
  geometry.computeVertexNormals()
 }
 pose()
 geo(m,geometry,(_,v,i)=>shades[i],1)
 return {fingers,pose,mesh:geometry,carpus:m,webs}
}