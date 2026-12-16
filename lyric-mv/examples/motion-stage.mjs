// An optional stand-alone custom shot. For more control import the kit in your own scene.
import {loadActor,accent} from './motion-kit.mjs';
export async function setup({data,three,compose,curve}){
  const actors=new Map();
  for(const sh of data.shots.filter(s=>s.script==='motion-stage.mjs')){
    const a=sh.actor;
    if(!a)continue;
    const file=sh.resources?.[a.resource??'actor'];
    const handle=await loadActor(three,file,a);
    if(a.clip&&!handle.clips.includes(a.clip))throw Error(sh.id+' missing action '+a.clip);
    actors.set(sh.id,handle);
  }
  return (g,s)=>{
    const {shot:sh,t,dt}=s,a=sh.actor;
    g.save();
    g.fillStyle=sh.backdrop??'#131527';g.fillRect(0,0,1920,1080);
    if(sh.layers)compose(g,s);
    let pose;
    if(a){
      const p={...a,time:dt*(a.speed??1)+(a.offset??0)};
      for(const key of ['x','y','h','angle','yaw','pitch','shade','edge'])if(a[key]!=null)p[key]=curve(a[key],dt);
      pose=actors.get(sh.id).frame(p);
    }
    const cues=sh.cues??sh.fxPlan?.events?.map(at=>({...sh.fxPlan,at,protect:sh.fxPlan.boxes??[]}))??[];
    function fx(pass){
      for(const c of cues){
        const [x,y]=c.joint?pose.pin(c.joint,c.offset):[c.x,c.y];
        accent(g,t,{...c,x,y,pass});
      }
    }
    fx('back');pose?.draw(g);fx('front');g.restore();
  };
}
