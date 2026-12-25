// Original painted backgrounds, matched to the pitch of the shot.
// Screen-space shifts refit the distant horizon. Foreground elements,
// including the landing and the growing branches, stay in world space.
export const plates={
 race:["bgInfinity",0.849,0,0,1,0.024],
 horizon:["bgInfinity",0.849,0,0,1,0.024],
 wings:["bgBeyond",0.838,0,0,1],
 parallel:["bgBeyond",0.838,0,0,1],
 light:["bgBough",0.834,0,0,1],
 reply:["bgUnfold",0.813,0,0,1,0.04],
 lastpage:["bgGate",0.687,0.02,-0.01,1],
 silence:["bgGate",0.687,0.02,-0.01,1],
 blank:["bgWell",0.486,-0.053,0.052,1],
 distort:["bgWell",0.9239999999999999,0,0,1],
 answer:["bgWell",0.8835466029163963,0.03546259964620159,0.0471223751492422,1],
 refuse:["bgWell",0.7993790783838515,-0.0295152973170092,0.050920655902238175,1],
 lock:["bgWell",0.7488806602991608,-0.010897204429758108,0.007902720451352565,1],
 slalom:["bgWell",0.7784793613640021,0.03858497161831189,-0.04238093973724398,1],
 bank:["bgWell",0.8609622723207638,-0.02121682332468542,-0.053699759381135755,1],
 bruise:["bgWell",0.9204949852252322,-0.020926343802016963,-0.01564726789913985,1],
 borrow:["bgWell",0.9023433983822108,0.03863368687209994,0.03679124952825219,1],
 threshold:["bgGate",0.728,0,0,1],
 reject:["bgGate",0.632,0,0,1],
 intercept:["bgVault",0.709,-0.057,-0.03,1],
 somersault:["bgVault",0.709,0.087,0.061,1],
 inscribe:["bgAurum",0.719,-0.008,0.017,1,0.05],
 fission:['bgFriends',.681,.003,.021,1,.08],
 seed:['bgIce',.853,-.032,.034,1],
 lattice:['bgIce',.93,.052,.011,1],
 wink:['bgIce',.736,.061,.051,1],
 ignition:['bgIce',.84,.038,-.013,1],
 skate:['bgRun',.826,0,0,1],
 prism:['bgIce',.74,.062,-.033,1],
 catch:['bgDusk',.862,.027,-.014,1],
 return:['bgDusk',.948,-.091,.048,1],
 lift:['bgDusk',.948,-.09,0,1],
 nod:['bgIce',.642,.055,.016,1]
}
export const artwork=(images,data)=>{
 const art=new Map()
 if(!images)return art
 for(let [file,image] of images)art.set(file.replace(/(?:-[a-f0-9]{16})?\.[^.]+$/,''),image)
 for(const s of data?.shots||[])for(let [key,file] of Object.entries(s.resources||{})){
  if(images.has(file))art.set(key,images.get(file))
 }
 return art
}
