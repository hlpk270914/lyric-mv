import fs from 'node:fs';
import path from 'node:path';
import {mediaFile} from './io.mjs';

function html(s) {
  return String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
}
const image=(url,caption)=>'<figure><a href="'+url+'"><img loading="lazy" src="'+url+'" alt="'+html(caption)+'"></a><figcaption>'+html(caption)+'</figcaption></figure>';
export function gallery(dir,data,board){
  const cards=[];
  const people=[...new Set(data.shots.map(s=>s.cast).filter(Boolean))];
  for(const person of people) {
    const info=data.project.cast[person];
    const views=board.rows.filter((_,i)=>data.shots[i].cast===person).map(r=>image(encodeURIComponent(r.png),r.id+' · 无字幕动作帧'));
    cards.push('<section><h2>人物对照　'+html(person)+'</h2><p>'+html(info.design)+'</p><div class="pair">'+
      (mediaFile(data,info.sheet)?'<p>云端设定图 '+html(info.sheet)+' · 在工程预览中调取锁定原件。</p>':
        image('../../assets/'+encodeURIComponent(info.sheet),'设定图 · 工作区当前素材'))+
      views.join('')+
      '</div><p>核对五官、轮廓、服装、体态与受光。点开原图检查手和发丝边缘。</p></section>');
  }
  board.rows.forEach((r,i)=>{
    const s=data.shots[i];
    const badge=board.changed?.includes(r.id)?'　·　与上次抽帧有差异':'';
    cards.push('<section><h2>'+html(r.id)+'　'+s.at.toFixed(3)+' – '+s.end.toFixed(3)+' s'+badge+'</h2><p>'+
      html(s.intent||'镜头意图待定')+'</p>'+image(encodeURIComponent(r.jpg),'首帧 / 关键动作 / 末帧　·　帧号 '+r.frames.join(' / '))+
      '<details><summary>检查无字幕原图</summary>'+image(encodeURIComponent(r.png),'关键动作　'+html(s.view))+'</details></section>');
  });
  const text='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<title>分镜复核 · '+html(data.project.title)+'</title><style>body{margin:36px auto;padding:0 5vw;max-width:1440px;background:#121417;color:#eee;font:16px/1.65 system-ui}'+
  'h2{font-size:19px}section{border-top:1px solid #3e4248;padding:18px 0}summary{cursor:pointer;color:#ffc292}figure{margin:18px 0}img{width:100%;display:block}'+
  'figcaption,p{color:#c1c6cc}figcaption{margin-top:6px;font-size:14px}.pair{display:grid;gap:18px;grid-template-columns:1fr 1fr}@media(max-width:760px){.pair{display:block}}</style>'+
  '<body><h1>'+html(data.project.title)+'　·　分镜复核</h1><p>'+html(data.project.brief||'美术方向待定')+'</p>'+
  '<p>版本 '+data.revision.slice(0,12)+'　·　'+data.project.fps+' fps　·　抽检图仅用于复核，需另看成片并听检。</p>'+
  cards.join('\n')+'</body></html>';
  fs.writeFileSync(path.join(dir,'out',board.folder,'index.html'),text);
}
