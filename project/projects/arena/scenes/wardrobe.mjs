// The material of a silhouette tells us what the moving figure is doing.
// The rig is shared by all seven treatments. Never call a beauty pass with
// a skin shader, even when a hand fills the frame.
import {U,sm,mix,bell,max,sin} from './atelier.mjs'
const glass=1,stars=2,ink=3,etch=4,lights=5,aurora=6,pearl=7
export const catalog={
 0:'星尘和染色流光',1:'棱镜切面',2:'点阵和星屑',3:'墨影描金',4:'蚀刻排线',
 5:'亮边残光',6:'流动极光',7:'白昼剪纸'
}
// Order Carbon, Neon, Fable, Astra. An unspecified row can be sampled
// in the fitting room, even when its release shot is a painted portrait.
export const fabrics={
 skate:[0,0,0,0],
 inscribe:[0,0,0,0],
 intercept:[0,etch,0,aurora],somersault:[0,stars,0,aurora],
 prism:[glass,0,0,ink],threshold:[0,lights,0,0],reject:[0,stars,0,0],
 decision:[ink,0,0,0],catch:[glass,etch,0,0],return:[stars,aurora,0,0],lift:[stars,lights,0,0],
 alliance:[etch,0,ink,0],flock:[0,0,pearl,0],well:[0,0,0,aurora],
 distort:[0,0,0,stars],lock:[0,0,0,aurora],answer:[0,0,etch,lights],refuse:[0,0,ink,0],
 slalom:[0,aurora,0,stars],bank:[0,lights,0,stars],
 bruise:[glass,0,0,ink],borrow:[0,0,0,glass],nod:[stars,0,0,0],
 lastpage:[0,etch,ink,0],silence:[0,etch,ink,0],blank:[0,0,stars,0],
 memory:[0,0,ink,etch],understand:[0,0,0,ink],reply:[0,0,pearl,pearl],
 bridge:[glass,0,0,0],light:[0,aurora,0,0],parallel:[stars,lights,etch,stars],
 wings:[stars,lights,etch,stars],salute:[0,0,ink,ink],race:[glass,lights,ink,aurora],horizon:[glass,lights,ink,aurora]
}
export function wardrobe(f){
 const {v,x,t,T,a,u}=f
 const cfg=fabrics[v]||[0,0,0,0]
 U.themes.value.set(...cfg)
 let blow=bell(x,.317)
 if(v==='reject')blow=sm(.117,1.643,t)*sm(2.832,2.281,t)
 if(v==='somersault')blow=sm(-1.49,-.465,x)*sm(.571,-.086,x)
 if(v==='slalom')blow=.5+.446*sin(t*7.48)
 if(v==='race')blow=sm(-.096,1.3,x)
 if(v==='bank')blow=sm(-1.25,.062,x)
 if(f.lens.almanac!=null)blow=bell(T-157.742,.217)+bell(T-160.467,.217)
 if(f.lens.tide)blow=.231+.556*(bell(T-138.658,.271)+bell(T-142.742,.217)+bell(T-146.833,.276))
 if(f.lens.flags){
  const {s,surge,jump,time}=f.lens.flags
  U.cue.value.set(.367*jump+.61*surge,time,s,sm(.149,2.416,s))
  f.lens.fabric=cfg
  return
 }
 if(f.lens.lane){
  const {s,hit1,hit2}=f.lens.lane
  U.cue.value.set(hit1+hit2,s-2.725,s,.976)
  f.lens.fabric=cfg
  return
 }
 U.cue.value.set(blow,x,t,f.lens.tide?(-2.95+1.891*sm(139.347,140.753,T)):v==='return'||v==='lift'?(-1.059-.94*(1.-sm(100.058,100.872,T))-.86*(1.-sm(99.04,99.539,T))):v==='somersault'||v==='intercept'?6+max(-1,Math.min(1,T-74.558)):sm(-1.1,.117,x))
 f.lens.fabric=cfg
}
