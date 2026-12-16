import path from 'node:path';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {home,folder,copyOnce,local,json,save,checkId,need,hash,exec} from './io.mjs';
import {movementSheet} from './choreography.mjs';

// Discovery never downloads or launches software. A probe or bake explicitly invokes Blender.
export function findBlender(explicit){
  const exe=process.platform==='win32'?'blender.exe':'blender';
  const candidates=[];
  if(explicit||process.env.LYRIC_MV_BLENDER)candidates.push(path.resolve(explicit||process.env.LYRIC_MV_BLENDER));
  else{
    const roots=[path.resolve(home,'../work-tools/blender'),path.resolve(home,'../../work-tools/blender')];
    if(process.env.ProgramFiles)roots.push(path.join(process.env.ProgramFiles,'Blender Foundation'));
    for(const dir of roots){
      if(!fs.existsSync(dir)||!fs.statSync(dir).isDirectory())continue;
      candidates.push(path.join(dir,exe),...fs.readdirSync(dir).filter(n=>/^blender[- ]\d/i.test(n))
        .sort((a,b)=>b.localeCompare(a,'en',{numeric:true})).map(n=>path.join(dir,n,exe)));
    }
    if(process.platform==='darwin')candidates.push('/Applications/Blender.app/Contents/MacOS/Blender');
    candidates.push(...(process.env.PATH??'').split(path.delimiter).filter(p=>path.isAbsolute(p)).map(p=>path.join(p,exe)));
  }
  return candidates.find(p=>path.basename(p).toLowerCase()===exe&&fs.existsSync(p)&&fs.statSync(p).isFile())??null;
}
export function installKit(dir){
  const scenes=folder(dir,'scenes');
  for(const file of ['motion-kit.mjs','motion-stage.mjs']){
    const src=local(home,'examples/'+file);
    if(fs.existsSync(path.join(scenes,file)))need(hash(local(scenes,file))===hash(src),'已存在同名自定义模块，请先核对差异 '+file);
  }
  for(const file of ['motion-kit.mjs','motion-stage.mjs'])copyOnce(local(home,'examples/'+file),path.join(scenes,file));
}
export function glbInfo(file){
  const buf=fs.readFileSync(file);
  need(buf.length>28&&buf.readUInt32LE(0)===0x46546c67&&buf.readUInt32LE(4)===2&&
    buf.readUInt32LE(8)===buf.length&&buf.readUInt32LE(16)===0x4e4f534a,'GLB 头损坏');
  const size=buf.readUInt32LE(12);
  need(size>=2&&size+20<=buf.length,'GLB JSON 长度错误');
  const gltf=JSON.parse(buf.toString('utf8',20,20+size));
  need([...(gltf.buffers??[]),...(gltf.images??[])].every(x=>!x.uri||x.uri.startsWith('data:')),'GLB 不能引用外部资源');
  const clips=(gltf.animations??[]).map(a=>({name:a.name,channels:a.channels.length,
    seconds:Math.max(...a.samplers.map(s=>gltf.accessors[s.input].max?.[0]??0))}));
  const joints=new Set(gltf.skins?.flatMap(x=>x.joints)??[]).size;
  need(gltf.meshes?.length&&joints&&clips.some(c=>c.channels&&c.seconds>0),'模型缺少网格、蒙皮或有时长的动作');
  return {joints,meshes:gltf.meshes.length,clips};
}
export async function motion(dir,opt={}){
  const bin=findBlender(opt.blender);
  if(opt.probe||opt.bake){
    need(bin,'未找到 Blender。可指定 --blender 完整路径，也可直接导入已有 GLB 或继续二维制作。');
    const version=execFileSync(bin,['--version'],{windowsHide:true,encoding:'utf8',timeout:30000}).split(/\r?\n/)[0];
    need(/^Blender [4-9]\./.test(version),'请使用已验证版本 Blender 4.5 LTS，检测到 '+version);
    console.log(version,bin);
  }
  let result=null;
  if(opt.bake){
    const id=checkId(opt.name),src=local(dir,opt.bake,'art');
    need(/\.(rig\.json|blend|glb)$/i.test(src),'--bake 需要工程 art/ 下的 .rig.json、.blend 或 .glb');
    need(opt.rights?.trim()&&opt.source?.trim(),'请用 --source 和 --rights 登记模型、参考与动作来源和使用范围');
    const input=src.toLowerCase().endsWith('.glb')?glbInfo(src):null;
    const fps=json(local(dir,'project.json')).fps??60;
    const dest=fs.mkdtempSync(path.join(folder(folder(dir,'art'),'bakes'),id+'-'));
    const script=local(home,'tools/rig_bake.py');
    exec(bin,['--background','--factory-startup','--disable-autoexec','--python-exit-code',1,'--python',script,'--',src,dest,fps]);
    const file=local(dest,'actor.glb'),info=glbInfo(file),report=json(local(dest,'rig-report.json'));
    need(report.movingBones?.length,'采样中没有骨骼位移或旋转，停止登记');
    for(const clip of report.expected??input?.clips??[]){
      const found=info.clips.find(c=>c.name===clip.name);
      need(found&&Math.abs(found.seconds-clip.seconds)<.001,'导出动画丢失或时长不符 '+clip.name);
    }
    if(/\.rig\.json$/i.test(src)||opt.verify){
      const {verifyRig}=await import('./rig-check.mjs');
      const data=/\.rig\.json$/i.test(src)?json(src):null;
      const audit=await verifyRig(file,{fps:data?.fps??fps,recipe:data});
      save(path.join(dest,'playback-check.json'),audit);
      for(const c of audit.clips){
        const d=c.keyComparison;
        if(d)need(d.maxDistance<=.0005&&d.maxAngleDeg<=.25,'导出关节与配方不符，核对单位、坐标和蒙皮 '+c.name);
      }
    }
    const origin={source:opt.source,rights:opt.rights,method:'Blender '+report.blender+' · skinned animation',
      input:opt.bake,sha256:hash(src),generator:hash(script),reusable:false};
    const recipe=path.join(dest,'import.json');
    save(recipe,{items:[{id,op:'import',source:'actor.glb',sha256:hash(file),origin}]});
    result={id,path:path.relative(dir,dest),info,origin,sha256:hash(file),scene:hash(local(dest,'actor.blend'))};
    save(path.join(dest,'baked.json'),result);
    await (await import('./assets.mjs')).ingest(dir,recipe);
    console.log('已登记 @'+id,result.path,info);
  }else need(!opt.name&&!opt.rights&&!opt.source,'--name、--rights 和 --source 与 --bake 一起使用');
  if(opt.install){installKit(dir);console.log('镜内模块已就绪。使用自定义场景接入，原分镜未改写。')}
  // Changes to an existing asset ID or the module set must appear in the revision.
  const data=(await import('./project.mjs')).build(dir);
  const shots=movementSheet(data);
  const models=new Map(),contacts=new Map(),loops=new Map();
  for(const s of data.shots){
    const plan=s.motionPlan??{},a=s.actor;
    if(!plan.clips&&!plan.loops&&!plan.contacts&&!a?.clip&&!(s.script==='motion-stage.mjs'&&a))continue;
    const names=plan.clips??(a?.clip?[a.clip]:[]);
    const field=plan.resource??a?.resource;
    const available=Object.values(s.resources??{}).filter(v=>/\.glb$/i.test(v));
    const source=field?s.resources?.[field]:s.resources?.actor??(available.length===1?available[0]:null);
    need(Array.isArray(names)&&names.every(x=>typeof x==='string'&&x.trim())&&/\.glb$/i.test(source),s.id+' 请用 motionPlan.resource 指定 resources 下的角色 GLB');
    if(!models.has(source))models.set(source,glbInfo(local(dir,'assets/'+source,'assets')));
    for(const name of names)need(models.get(source).clips.some(c=>c.name===name),s.id+' 找不到模型动作 '+name);
    const looping=plan.loops??(a?.loop?[a.clip??models.get(source).clips[0]?.name]:[]);
    need(Array.isArray(looping)&&looping.every(n=>models.get(source).clips.some(c=>c.name===n)),s.id+' loops 需要有效动作名数组');
    if(!loops.has(source))loops.set(source,new Set());
    for(const n of looping)loops.get(source).add(n);
    need(plan.contacts===undefined||Array.isArray(plan.contacts),s.id+' contacts 需要数组');
    for(const c of plan.contacts??[]){
      need(c&&typeof c==='object'&&(!names.length||names.includes(c.clip)),s.id+' 接触检查需要指定本镜的动作名称');
      if(!contacts.has(source))contacts.set(source,[]);
      contacts.get(source).push({...c,shot:s.id});
    }
  }
  const alerts=[];
  if(opt.verify){
    if(!models.size&&!result)console.log('没有声明骨架片段，仅保留逐镜制作建议。');
    for(const [source,model] of models){
      const {verifyRig}=await import('./rig-check.mjs');
      const report=await verifyRig(local(dir,'assets/'+source,'assets'),{fps:data.project.fps,contacts:contacts.get(source)});
      model.verification=report;
      for(const c of report.clips){
        if(!c.movingJoints)alerts.push(source+' '+c.name+' 未采到关节变化，核对是否为定格');
        c.loopRequested=loops.get(source).has(c.name);
        if(c.loopRequested&&(c.endGap>.0005||c.endAngleDeg>.25))alerts.push(source+' '+c.name+' 首尾姿势存在偏差，核对循环或有意的根位移');
        for(const a of c.contacts)if(a.exceeded)alerts.push(a.shot+' '+c.name+' '+a.joint+' 偏移 '+a.maxDrift+' 超出 '+a.tolerance);
      }
      console.log('骨架回读',source,report.joints,'关节',report.clips.length,'段');
    }
  }
  for(const msg of alerts)console.warn(msg);
  const sheet={format:1,revision:data.revision,blenderLocated:!!bin,shots,models:Object.fromEntries(models),alerts};
  save(path.join(dir,'motion-plan.json'),sheet);
  const choices=Object.create(null);
  for(const a of shots)(choices[a.route]??=[]).push(a.id);
  console.log('动作与特效建议',path.join(dir,'motion-plan.json'),choices);
  return sheet;
}
