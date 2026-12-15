import fs from 'node:fs';
import {folder,list,local,copyOnce} from '../lib/io.mjs';
import path from 'node:path';
import {home,workspace,newProject,build,json,save} from '../lib/project.mjs';
const from=n=>path.join(home,'examples',n);
for(const style of ['tide','press']){
  const sea=style==='tide';
  if(!fs.existsSync(from(style+'.wav'))){console.log('当前精简包未附教学原件',style);continue}
  const dir=workspace(style);
  if(fs.existsSync(dir)){console.log('保留已有项目',dir);continue}
  newProject(style,{style,title:sea?'潮汐邮局':'回声印刷所',fps:60,audio:from(style+'.wav'),lyrics:from(style+'.lrc')});
  const file=path.join(dir,'project.json'),p=json(file);
  const shot=(id,at,hit,view,intent,extra={})=>({id,at,hit,view,intent,enter:'cut',draft:false,...extra});
  if(sea){
    p.brief='从桌面的一枚邮戳到海上灯光。暮色由杏色落向靛蓝，风向和纸飞机引导视线，最后让灯塔回应飞信。';
    p.shots=[
      shot('Seal',0,2.08,'detail','信角先动，邮戳落下，红色飞鸟留下印记。'),
      shot('Flight',5+1/3,8,'travel','跟随纸飞机越过山脊，让印记从纸面飞向海面。'),
      shot('Beacon',10+2/3,13+1/3,'wide','从近景放到全岛，用塔灯与水面倒影回应飞信。')
    ];
  }else{
    p.brief='鼓组变为套色压辊，字形随低音受压、走纸和重印。用纸白、墨黑、朱红与钴蓝做克制的色彩对位。';
    p.keywords={'1':'转','2':'蓝','3':'印','4':'ECHO','5':'近','6':'回'};
    p.shots=[
      shot('Drum',0,2,'wide','双辊转动，第一次下压后留下蓝色偏移。'),
      shot('Feed',4,6,'travel','镜头跟随输纸方向，短词在纸带上来回传递。'),
      shot('Proof',8,12,'detail','变速后靠近字模，看套色的偏差怎样重新合拢。')
    ];
  }
  save(file,p);
  const data=build(dir);
  console.log(dir,data.features.bpm,data.shots.length,data.lines.length,data.issues);
}
// A distributable plugin may carry the reviewed hybrid tutorial. It contains inputs, never review signoff.
const source=from('moon/source');
if(fs.existsSync(source)){
  const target=workspace('moon');
  if(fs.existsSync(target))console.log('保留已有项目',target);
  else{
    const stage=fs.mkdtempSync(path.join(path.dirname(target),'.tutorial-'));
    try{
      for(const s of list(source)){
        const parts=s.split('/'),leaf=parts.pop();
        const dir=parts.reduce((d,n)=>folder(d,n),stage);
        copyOnce(local(source,s),path.join(dir,leaf));
      }
      const data=build(stage);
      if(data.issues.length)throw Error('教学工程资料不全 '+data.issues.join(' / '));
      fs.renameSync(stage,target);
      console.log('混合动画教学工程',target);
    }catch(e){
      if(path.dirname(fs.realpathSync(stage))===path.dirname(target)&&path.basename(stage).startsWith('.tutorial-'))
        fs.rmSync(stage,{recursive:true});
      throw e;
    }
  }
}
