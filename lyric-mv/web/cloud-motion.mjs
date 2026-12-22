// Deterministic curves for custom scenes. All times are in seconds.
export const clamp01=x=>Math.max(0,Math.min(1,x));
export function ease(q){q=clamp01(q);return q*q*(3-2*q)}
export const lerp=(a,b,q)=>a+(b-a)*q;

// Keep both lengths fixed, even when the target goes outside the annulus.
export function hinge([x,y],[tx,ty],a,b,side=1){
  if(!(a>0&&b>0))throw Error('关节长度必须为正数');
  const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy);
  const u=d?dx/d:1,v=d?dy/d:0,r=Math.min(a+b,Math.max(Math.abs(a-b),d));
  const k=r?(a*a-b*b+r*r)/(2*r):0,h=(side<0?-1:1)*Math.sqrt(Math.max(0,a*a-k*k));
  return {joint:[x+u*k-v*h,y+v*k+u*h],tip:[x+r*u,y+r*v],miss:Math.abs(d-r)};
}

// At the join, position and derivative in screen coordinates are identical.
export function match(t,{from,via,to,velocity}){
  const [a,b]=t<via.at?[from,via]:[via,to],span=b.at-a.at;
  if(!(span>0))throw Error('匹配运动需要递增时间');
  const q=clamp01((t-a.at)/span),v=(a===via?q*(q-1)**2:q*q*(q-1))*span;
  return a.xy.map((x,i)=>lerp(x,b.xy[i],ease(q))+velocity[i]*v);
}

// Anticipation, contact and recovery with separate eye and body leads.
export function reach(t,at,{duration,amplitude,weight,gaze,hold}){
  const s=(t-at)/duration;
  const bend=u=>ease(1+u)-ease(u-hold/duration);
  const lift=ease((s+1.45)/.45)-ease((s+1)/.38);
  return {
    reach:bend(s), angle:amplitude*(bend(s)-.13*lift),
    weight:weight*bend(s-.06), gaze:gaze*bend(s+.18), lift
  };
}

export function rack(t,start,{duration,stop,travel,rise,focus}){
  const q=ease((t-start-stop)/duration);
  return {x:travel*q,y:rise*q,near:q*focus,far:(1-q)*focus};
}
