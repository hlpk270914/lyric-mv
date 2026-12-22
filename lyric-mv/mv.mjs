#!/usr/bin/env node
import {parseArgs} from 'node:util';
import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import path from 'node:path';
import {home,workspace,exec,locked,need} from './lib/io.mjs';
import {checkpoint,restore,progress} from './lib/history.mjs';
import {doctor} from './tools/doctor.mjs';
import {search,select,clean,hydrate,previewAsset,stageFor,saveStage} from './lib/cloud.mjs';
import {publish,prepareStage} from './lib/cloud-store.mjs';
import {github} from './lib/cloud-github.mjs';

const shared=['height','chunk','cpu','keep-parts','stop-after'];
const commands={
  'fx-compare':['start','seconds','height','cpu'],
  motion:['install','bake','blender','name','rights','source','probe','verify'],
  doctor:[],examples:[],new:['audio','lyrics','style','title','fps'],build:[],plan:[],assets:['recipe'],shelve:['asset'],
  preview:['no-open'],check:[],board:[],sample:['start','seconds',...shared],render:shared,play:['kind'],
  review:[],status:[],release:[],issue:['shot','at','unit','problem','evidence'],resolve:['ticket','at','fix','notes'],
  checkpoint:['label'],restore:['ref','as'],progress:[],deliver:['to','offline'],
  catalog:['query','category','style','shot','max-bytes','status'],'preview-asset':['key'],
  'cloud-use':['key','as','params'],'cloud-stage':[],'cloud-save':['stage','publish'],'cloud-clean':['abandon'],hydrate:[]
};
const switches=['help','no-open','cpu','keep-parts','install','probe','verify','offline','publish','abandon'];
const usage='Lyric MV 2.2.0  ·  本地制作\n'+
  'node mv.mjs catalog [--query 关键词] [--category 特效] [--style 风格] [--shot 镜头] [--max-bytes 字节] [--status candidate]\n'+
  'node mv.mjs preview-asset 项目名 --key id@1.0.0  /  cloud-use 项目名 --key id@1.0.0 --as 代号 [--params JSON]\n'+
  'node mv.mjs cloud-save --stage 素材暂存目录 [--publish]  /  hydrate 项目名  /  cloud-clean 项目名 --abandon\n'+
  'node mv.mjs cloud-stage 项目名  /  cloud-save 项目名 [--publish]（交付核验后清除已回读的专用暂存）\n'+
  'node mv.mjs doctor | examples\n'+
  'node mv.mjs new 项目名 --audio 歌曲.wav [--lyrics 歌词.lrc] [--title 片名] [--fps 60] [--style tide|press]\n'+
  'node mv.mjs plan|build|preview|check|board|progress|review|status|release 项目名\n'+
  'node mv.mjs motion 项目名 [--probe] [--verify] [--install] [--bake art/动作.rig.json --name 编号 --source 来源 --rights 使用范围] [--blender 程序路径]\n'+
  'node mv.mjs assets 项目名 --recipe 素材配方.json   /   shelve 项目名 --asset 代号\n'+
  'node mv.mjs sample 项目名 [--start 0] [--seconds 16] [--height 720]\n'+
  'node mv.mjs render 项目名 [--height 2160] [--chunk 12] [--cpu] [--stop-after 1] [--keep-parts]\n'+
  'node mv.mjs play 项目名 [--kind render|sample]\n'+
  'node mv.mjs fx-compare 项目名 --start 起点秒 --seconds 4 --height 720\n'+
  'node mv.mjs issue 项目名 --shot 镜号 --at 歌曲秒数 --unit 组件 --problem 问题 [--evidence out/相对路径]\n'+
  'node mv.mjs resolve 项目名 --ticket R001 --fix 修复 --notes 复审结果 [--at 秒数]\n'+
  'node mv.mjs checkpoint 项目名 [--label 版本名]   /   restore 项目名 --ref 编号 --as 新项目名\n'+
  'node mv.mjs deliver 项目名 --to 新交付文件夹 [--offline]';
async function main(){
  const options=Object.fromEntries([...Object.values(commands).flat(),...switches].map(k=>[k,{type:switches.includes(k)?'boolean':'string'}]));
  const {positionals:[cmd,id,...extra],values:opt}=parseArgs({allowPositionals:true,options});
  if(!cmd||opt.help||cmd==='help')return console.log(usage);
  need(Object.hasOwn(commands,cmd)&&!extra.length&&(!id||!['examples','doctor'].includes(cmd)),usage);
  for(const key of Object.keys(opt))need(commands[cmd].includes(key),cmd+' 不使用 --'+key);
  if(cmd==='catalog'||cmd==='cloud-save'&&!id){
    need(!id,'该命令无需工程名');
    if(cmd==='catalog')return console.log(JSON.stringify(await search(opt),null,2));
    need(opt.stage,'请指定 --stage');
    const {entries,total}=prepareStage(opt.stage);
    console.log('仅限已核准公开的素材',entries.map(e=>e.id+'@'+e.version),total,'B');
    if(opt.publish){
      const {sources,...result}=await publish(opt.stage,github());
      console.log(result);
    }
    return;
  }
  if(cmd==='doctor'){
    const result=await doctor();console.log(JSON.stringify(result,null,2));
    if(!result.ok)process.exitCode=1;return;
  }
  const {newProject,build}=await import('./lib/project.mjs');
  if(cmd==='examples')return exec(process.execPath,[path.join(home,'examples/install.mjs')]);
  const dir=cmd==='new'?newProject(id,opt):workspace(id);
  need(fs.existsSync(path.join(dir,'project.json')),'找不到工程 '+dir);
  if(cmd==='progress')return console.log(JSON.stringify(progress(dir),null,2));
  return locked(dir,cmd,async()=>{
    if(cmd==='checkpoint'){const c=checkpoint(dir,opt.label);console.log(c);return c}
    if(cmd==='restore'){
      const dest=restore(dir,opt.ref,opt.as);console.log('还原到',dest);
      return locked(dest,'hydrate',async()=>{await hydrate(dest);return build(dest)});
    }
    if(cmd==='cloud-clean'){need(opt.abandon,'明确放弃本次临时取用才可 --abandon');return console.log(clean(dir))}
    if(cmd==='cloud-stage')return console.log(stageFor(dir));
    if(cmd==='cloud-save'){
      need(!opt.stage,'项目专用暂存无需 --stage');
      const stage=prepareStage(stageFor(dir));
      console.log(stage.entries.map(e=>e.id+'@'+e.version),stage.total,'B');
      if(opt.publish)console.log(await saveStage(dir));
      return;
    }
    if(cmd==='cloud-use'){
      need(opt.key,'请指定 --key');
      return console.log(await select(dir,[{key:opt.key,as:opt.as,params:JSON.parse(opt.params??'{}')}]));
    }
    if(cmd==='preview-asset')return console.log(await previewAsset(dir,opt.key));
    if(cmd==='hydrate')return console.log(await hydrate(dir)??'本曲没有云端依赖');
    if(cmd==='assets'||cmd==='shelve'){
      const {ingest,shelve}=await import('./lib/assets.mjs');
      if(cmd==='assets')need(opt.recipe,'请指定 --recipe 本地配方.json');
      return console.log(cmd==='assets'?await ingest(dir,opt.recipe):shelve(dir,opt.asset));
    }
    await hydrate(dir);
    if(cmd==='motion')return (await import('./lib/motion.mjs')).motion(dir,opt);
    const data=build(dir),f=data.features;
    console.log(dir,'\n'+data.project.title,'·',data.duration.toFixed(3)+' s','·',data.shots.length+' 镜','·',data.lines.length+' 行','·',(f.beatSource?f.beats.length+' 个指定拍点或细分 · 自动检测 '+f.detectedBeats.length+' 个':f.beats.length+' 个候选拍点'));
    for(const w of data.warnings)console.warn(w);
    if(data.issues.length)console.log('待处理',data.issues.slice(0,4).join(' / '),data.issues.length>4?'…':'');
    if(cmd==='new'||cmd==='build')return data;
    if(cmd==='plan')return (await import('./lib/plan.mjs')).plan(dir,data);
    if(cmd==='fx-compare')return (await import('./lib/cinematic.mjs')).compare(dir,data,opt);
    if(cmd==='board')return (await import('./lib/jobs.mjs')).makeBoard(dir,data);
    if(cmd==='sample'||cmd==='render')return (await import('./lib/jobs.mjs')).movie(dir,data,opt,cmd);
    if(cmd==='preview'||cmd==='check'){
      const srv=await (await import('./lib/server.mjs')).serve({dir,data});
      let ui;
      try{
        if(cmd==='preview'){
          console.log('预览',srv.url,'  按 Ctrl+C 关闭服务');
          if(!opt['no-open']){
            const [bin,args]=process.platform==='win32'?['rundll32.exe',['url.dll,FileProtocolHandler',srv.url]]:
              [process.platform==='darwin'?'open':'xdg-open',[srv.url]];
            spawn(bin,args,{detached:true,windowsHide:true,stdio:'ignore'}).on('error',()=>console.log('手动访问',srv.url)).unref();
          }
          await once(process,'SIGINT');return;
        }
        ui=await (await import('./lib/board.mjs')).browser();
        const page=await ui.newPage(),errors=[];
        (await import('./lib/encode.mjs')).watchPage(page,e=>errors.push(e.message));
        page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
        await page.goto(srv.url);
        await page.waitForFunction(()=>!!window.player||!!window.mvFailure,null,{timeout:90000});
        const info=await page.evaluate(async()=>{
          if(window.mvFailure)throw Error(window.mvFailure);
          const {engine,audio}=window.player;
          for(const s of engine.data.shots)for(const t of [s.at,s.hit,s.end-.00001]){
            await engine.prepare(t);engine.draw(t);
          }
          return {renderer:engine.renderer,assetCount:Object.keys(engine.sources).length,duration:audio.duration};
        });
        if(errors.length)throw Error(errors.join('\n'));
        console.log(info);return data;
      }finally{await ui?.close();await srv.close()}
    }
    const {snapshot,assessment}=await import('./lib/review.mjs');
    if(cmd==='issue')return (await import('./lib/issues.mjs')).issue(dir,data,opt);
    if(cmd==='resolve')return (await import('./lib/issues.mjs')).resolveIssue(dir,data,opt,snapshot(dir,data));
    if(cmd==='play')return (await import('./lib/playback.mjs')).projectVideo(dir,data,opt.kind??snapshot(dir,data).full?.kind??'sample');
    if(cmd==='deliver'){
      const delivery=await (await import('./lib/delivery.mjs')).deliver(dir,data,opt.to,opt);
      try{console.log('临时素材用量（字节）',clean(dir,(await import('./lib/music.mjs')).clearCloudMix))}
      catch(e){console.warn('交付已完成，缓存残留待查',e.message)}
      return delivery;
    }
    return assessment(dir,data,cmd);
  });
}
main().catch(e=>{
  if(['ERR_MODULE_NOT_FOUND','MODULE_NOT_FOUND','ENOENT'].includes(e.code))console.error('缺少输入文件或依赖。请核对路径，运行 node mv.mjs doctor 检查环境，必要时执行 setup.cmd。');
  console.error(e.stack||e.message);process.exitCode=1;
});
