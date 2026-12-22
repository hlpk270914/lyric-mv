import {create} from './render.mjs';

const $ = id => document.getElementById(id);
const audio = $('audio'), screen = $('view');
const fmt = (t,ms=true) => {
  const n=Math.max(0,Math.round(t*1000)), pad=x=>String(x).padStart(2,'0');
  return pad(Math.floor(n/60000))+':'+pad(Math.floor(n/1000)%60)+(ms?'.'+String(n%1000).padStart(3,'0'):'');
};
const icons={
  play:'<path d="M6 3 21 12 6 21Z"/>', pause:'<path d="M5 4h5v16H5zm9 0h5v16h-5z"/>',
  prev:'<path d="M5 5v14M19 5 9 12l10 7Z" fill="currentColor"/>',
  next:'<path d="M19 5v14M5 5l10 7-10 7Z" fill="currentColor"/>',
  back:'<path d="M6 5v14M18 6l-8 6 8 6Z"/>', forward:'<path d="M18 5v14M6 6l8 6-8 6Z"/>',
  muted:'<path d="M3 9v6h4l5 4V5L7 9zM16 10l5 5m0-5-5 5"/>',
  volume:'<path d="M3 9v6h4l5 4V5L7 9zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
  cc:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M10 10a3 3 0 1 0 0 4m8-4a3 3 0 1 0 0 4"/>',
  full:'<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/>',
  exit:'<path d="M8 4v5H3m18 0h-5V4m0 16v-5h5M3 15h5v5"/>'
};
function icon(id,key,label,active) {
  const b=$(id);
  b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[key]+'</svg>';
  b.title=label;b.setAttribute('aria-label',label);
  if(active!=null)b.setAttribute('aria-pressed', String(active));
}
function notice(msg='') {
  $('notice').textContent=msg;
  $('notice').hidden=!msg;
}
function make(tag,cls,text='') {
  const el=document.createElement(tag);
  el.className=cls; el.textContent=text; return el;
}
function last(items,t,field) {
  let l=0,r=items.length;
  while(l<r) {const m=(l+r)>>1; if(items[m][field]<=t)l=m+1;else r=m;}
  return l-1;
}

// Draw the measured audio envelope once per resize. The playhead is a separate layer.
function timeline({duration,shots,features},seek,now) {
  const track=$('seek'), wave=$('wave'), signal=features.rms;
  let w,h,env,head,dragging=false,resume=false;
  const x=t=>t/duration*w;
  function set(g,tick) {
    g.fillStyle=tick;g.strokeStyle=tick;
  }
  function line(g,px,top,bottom,color) {
    set(g,color);g.fillRect(Math.floor(px),top,1,bottom-top);
  }
  function resize() {
    const ratio=Math.min(3,window.devicePixelRatio||1);
    w=track.clientWidth;h=track.clientHeight;
    if(!w||!h)return;
    for(const c of [track,wave]) {
      c.width=Math.round(w*ratio);c.height=Math.round(h*ratio);
      c.getContext('2d').setTransform(ratio,0,0,ratio,0,0);
    }
    env=wave.getContext('2d');head=track.getContext('2d');
    const g=env, center=(h+23)/2;
    g.font='11px Consolas,monospace';
    const target=duration*82/w;
    const step=[.1,.2,.5,1,2,5,10,15,30,60,120,300,600,900,1800,3600].find(d=>d>=target) || 7200;
    for(let i=0;i*step/5<=duration;i++) {
      const t=i*step/5, px=x(t);
      line(g,px,i%5?17:14,21,'#696d76');
      if(!(i%5) && px+51<w){
        g.fillStyle='#999da7'; g.fillText(step>=1?fmt(t,false):t.toFixed(1)+'s',px,10);
      }
    }
    g.fillStyle='#17181d'; g.fillRect(0,23,w,h-23);
    if(signal?.length>0){
      // Max RMS in each visible time bin. Preserve silence instead of inventing a minimum waveform.
      const n=Math.ceil(w/3), span=duration*features.fps/n;
      for(let i=0;i<n;i++){
        const start=Math.floor(i*span), end=Math.min(signal.length,Math.ceil((i+1)*span));
        let peak=0;
        for(let j=start;j<end;j++)peak=Math.max(peak,signal[j]);
        const amp=Math.min(1,peak)*(h-29)/2;
        g.fillStyle='#717887'; g.fillRect(3*i,center-amp,2,amp*2);
      }
    }
    if(features.beats?.length && w/features.beats.length>6){
      for(const beat of features.beats)line(g,x(beat),h-5,h,'#bcc3ce80');
    }
    for(const shot of shots){
      const px=x(shot.at);
      line(g,px,20,h,'#dee1ebad');g.fillStyle='#dedfe5';g.fillRect(px,20,5,2);
      if(Number.isFinite(shot.hit) && shot.hit>=shot.at && shot.hit<shot.end){
        g.save();g.translate(x(shot.hit),21);g.rotate(Math.PI/4);
        g.fillStyle='#ffd0a5';g.fillRect(-2.6,-2.6,5.2,5.2);g.restore();
      }
    }
    paint(now());
  }
  function paint(t) {
    if(!head||w<=0||h<=0)return;
    const at=Math.min(w-1,Math.max(1,x(t)));
    head.clearRect(0,0,w,h);head.fillStyle='#f8994b2e';head.fillRect(0,23,at,h-23);
    head.fillStyle='#ffad69';head.fillRect(at-1,13,2,h-13);
    head.beginPath();head.moveTo(at-6,13);head.lineTo(at+6,13);head.lineTo(at,21);head.fill();
    track.setAttribute('aria-valuenow',t.toFixed(3));track.setAttribute('aria-valuetext',fmt(t));
  }
  const move=e=>seek((e.clientX-track.getBoundingClientRect().left)/w*duration);
  track.setAttribute('aria-valuemax',duration);
  track.onpointerdown=e=>{
    if(e.button!==0||dragging)return;
    dragging=true;resume=!audio.paused;audio.pause();track.setPointerCapture(e.pointerId);move(e);
  };
  track.onpointermove=e=>{if(dragging)move(e);};
  track.onlostpointercapture=()=>{dragging=false;if(resume)audio.play().catch(e=>notice(e.message));};
  new ResizeObserver(resize).observe(track);resize();
  return paint;
}

async function init(){
  const engine=await create(screen,{width:1280,height:720,flip:false});
  const {project,duration,features,shots,lines=[],pending=[]}=engine.data;
  const fps=project.fps||60, title=project.title||'制作预览';
  let time=0,clean=false,tab=pending.length?'align':'shots', selected=-2,rows=[],anim=0;
  const marks=[];
  const lastFrame=Math.max(0,Math.ceil(duration*fps-1e-7)-1);
  $('title').textContent=title;document.title=title+' · Lyric MV';
  const tempi=(features.beatInfo?.segments||[]).map(s=>Math.round(s.bpm));
  const variable=tempi.length>1&&Math.max(...tempi)>1.1*Math.min(...tempi);
  $('tempo').textContent=variable?'≈ '+Math.min(...tempi)+'–'+Math.max(...tempi)+' BPM':Number.isFinite(features.bpm)&&features.bpm>0?'≈ '+Number(features.bpm.toFixed(1))+' BPM':'';
  $('spec').textContent=screen.width+' × '+screen.height+'  /  '+fps+' fps';
  $('total').textContent=fmt(duration);$('count').textContent=shots.length;
  $('lyrics').hidden=!lines.length;
  $('align').hidden=!pending.length;
  $('align').textContent=lines.length?'补打轴':'歌词打轴';
  $('timingKeys').hidden=!pending.length;
  $('cc').disabled=!lines.length;
  icon('prev','prev','上一镜');icon('next','next','下一镜');
  icon('back','back','上一帧 ( , )');icon('forward','forward','下一帧 ( . )');
  icon('play','play','播放 (Space)');icon('cc','cc','隐藏字幕 (C)',!!lines.length);
  icon('mute','volume','静音 (M)');icon('full','full','全屏 (F)');
  const paint=timeline(engine.data,seek,()=>time);
  const viewNames={wide:'远景',travel:'跟拍',detail:'特写',portrait:'人物近景'};
  function refreshMarks(){
    const finished=marks.length===pending.length;
    $('tip').textContent=marks.length+' / '+pending.length+'　'+(finished?'已标完，请下载保存':'在每行唱起时按 Enter')+(lines.length?'。只下载补标行。':'');
    $('undo').disabled=marks.length===0;
    $('dl').disabled=!finished;$('mark').disabled=finished;
    for(const i of [marks.length-1,marks.length]){
      const row=rows[i];if(!row)continue;
      row.disabled=marks[i]==null;
      row.firstElementChild.textContent=row.disabled?String(i+1).padStart(2,'0'):fmt(marks[i]);
    }
    highlight();
  }
  function renderList(){
    const isShot=tab==='shots', timing=tab==='align';
    $('shots').setAttribute('aria-pressed',String(isShot));
    $('lyrics').setAttribute('aria-pressed',String(tab==='lyrics'));
    $('align').setAttribute('aria-pressed',String(timing));
    $('live').hidden=!isShot||(!lines.length&&!pending.length);$('timing').hidden=!timing;
    const list=$('list');list.replaceChildren();selected=-2;rows=[];
    if(isShot){
      shots.forEach((s,i)=>{
        const row=make('button','row'),headline=make('span','headline',viewNames[s.view]||s.view||s.id);
        headline.append(make('span','duration',fmt(s.at)+' – '+fmt(s.end)));
        row.append(make('span','number',String(i+1).padStart(2,'0')),headline,make('span','intent',s.intent||(s.draft?'节奏草案 · 待设计本镜动作':s.id)));
        row.onclick=()=>seek(s.at);rows.push(row);
      });
    }else{
      (timing?pending:lines).forEach((l,i)=>{
        const start=timing?marks[i]:l.start;
        const row=make('button','row lyric');
        row.append(make('span','stamp',start==null?String(i+1).padStart(2,'0'):fmt(start)),make('span','lineText',timing?l:l.text));
        row.disabled=start==null;row.onclick=()=>seek(timing?marks[i]:l.start);rows.push(row);
      });
    }
    list.append(...rows);
    if(isShot&&engine.data.cloudBindings?.length){
      const panel=make('details','cloud');
      panel.append(make('summary','','锁定素材 · '+engine.data.cloudBindings.length));
      for(const binding of engine.data.cloudBindings){
        const item=make('p','','@'+binding.id+' · '+binding.key);
        item.append(make('span','',binding.purpose),make('span','',binding.effect));
        const sheet=Object.values(project.cast??{}).find(a=>a.sheet?.startsWith(binding.id+'.'))?.sheet;
        if(sheet&&engine.data.assets.includes(sheet)){
          const a=make('a','','打开角色设定图');
          a.href='/assets/'+encodeURIComponent(sheet);a.target='_blank';a.rel='noopener';
          item.append(a);
        }
        panel.append(item);
      }
      list.append(panel);
    }
    if(timing)refreshMarks();else highlight();
  }
  function highlight(){
    const line=last(lines,time,'start'), s=last(shots,time,'at');
    const live=line>=0 && time<(lines[line].end??duration);
    const idx=tab==='shots'?s:tab==='align'?marks.length:live?line:-1;
    $('prev').disabled=s<=0;$('next').disabled=s>=shots.length-1;
    const current=live?lines[line].text:pending.length?(pending[marks.length]||'已标完'):'—';
    if($('current').textContent!==current)$('current').textContent=current;
    if(idx===selected)return;
    rows[selected]?.classList.remove('active');selected=idx;
    const el=rows[idx];if(!el)return;
    el.classList.add('active');
    const list=$('list'),bounds=list.getBoundingClientRect(),box=el.getBoundingClientRect();
    if(box.top<bounds.top || box.bottom>bounds.bottom) list.scrollTop+=box.top-bounds.top-12;
  }
  let drawToken=0;
  function show(t){
    time=Math.max(0,Math.min(t,duration));
    const at=Math.min(time,lastFrame/fps),token=++drawToken;
    const paintCurrent=()=>{if(drawToken===token)engine.draw(at,{clean})};
    if(engine.ready(at))paintCurrent();
    else engine.prepare(at).then(paintCurrent).catch(e=>{if(token===drawToken)notice(e.message)});
    engine.warm(at);
    $('time').textContent=fmt(time);highlight();paint(time);
  }
  function seek(t){
    if(!Number.isFinite(t))return;
    const v=Math.max(0,Math.min(t,duration));
    audio.currentTime=v;show(v);
  }
  function step(d){
    const idx=time>=duration?lastFrame+1:Math.round(time*fps);
    audio.pause();seek(Math.max(0,Math.min(lastFrame,idx+d))/fps);
  }
  function toggle(){
    if(!audio.paused){audio.pause();return;}
    if(audio.ended||time>=duration)seek(0);
    audio.play().catch(e=>{if(e.name!=='AbortError')notice('无法播放音频 · '+e.message);});
  }
  function tick(){
    if(audio.paused)return;
    if(!audio.seeking && time!==audio.currentTime)show(audio.currentTime);
    anim=requestAnimationFrame(tick);
  }
  audio.onplaying=()=>{
    notice();icon('play','pause','暂停 (Space)');cancelAnimationFrame(anim);tick();
  };
  audio.onpause=()=>{
    cancelAnimationFrame(anim);icon('play','play','播放 (Space)');
    if(!audio.seeking)show(audio.ended?duration:audio.currentTime);
  };
  audio.onended=()=>show(duration);
  audio.onerror=()=>notice('音频读取失败，请检查工程中的音源。');
  $('play').onclick=screen.onclick=toggle;
  $('prev').onclick=()=>seek(shots[last(shots,time,'at')-1]?.at??0);
  $('next').onclick=()=>seek(shots[last(shots,time,'at')+1]?.at??duration);
  $('back').onclick=()=>step(-1);$('forward').onclick=()=>step(1);
  $('mute').onclick=()=>{audio.muted=!audio.muted;icon('mute',audio.muted?'muted':'volume',audio.muted?'取消静音 (M)':'静音 (M)',audio.muted);};
  $('cc').onclick=()=>{clean=!clean;icon('cc','cc',clean?'显示字幕 (C)':'隐藏字幕 (C)',!clean);show(time);};
  $('speed').onchange=e=>{audio.playbackRate=Number(e.target.value);e.target.blur();};
  $('full').hidden=!document.fullscreenEnabled;
  $('full').onclick=()=> (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(e=>notice(e.message));
  document.onfullscreenchange=()=>icon('full',document.fullscreenElement?'exit':'full',document.fullscreenElement?'退出全屏 (F)':'全屏 (F)');
  for(const id of ['shots','lyrics','align'])$(id).onclick=()=>{tab=id;renderList();};
  $('keys').onclick=()=>$('help').showModal();$('close').onclick=()=>$('help').close();
  $('mark').onclick=()=>{
    const at=Math.round((audio.paused?time:audio.currentTime)*1000)/1000;
    if(at>=duration||at<=(marks.at(-1)??-1)){$('tip').textContent='请定位到上一标记之后、歌曲结束之前。';return;}
    if(marks.length<pending.length){marks.push(at);refreshMarks();}
  };
  $('undo').onclick=()=>{const t=marks.pop();if(t!=null){audio.pause();seek(t);refreshMarks();}};
  $('dl').onclick=()=>{
    if(!pending.length||marks.length!==pending.length)return;
    const lrc=marks.flatMap((v,i)=>pending[i].split(/\r?\n/).map(line=>'['+fmt(v)+']'+line)).join('\r\n')+'\r\n';
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([lrc],{type:'text/plain;charset=utf-8'}));
    link.download=title.replace(/[\\/:*?"<>|]/g,'-')+(lines.length?'-补标':'')+'.lrc';
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),20000);
  };
  document.addEventListener('keydown',e=>{
    if($('help').open||e.target.tagName==='SELECT'||e.altKey)return;
    const timing=tab==='align';
    if(e.ctrlKey||e.metaKey){
      if(timing&&e.code==='KeyZ'){e.preventDefault();if(!e.repeat)$('undo').click();}
      return;
    }
    const buttons={Space:'play',KeyM:'mute',KeyC:'cc',KeyF:'full'};
    if(timing)buttons.Enter='mark';
    if(e.key==='?'){$('keys').click();return;}
    if(buttons[e.code]){e.preventDefault();if(!e.repeat)$(buttons[e.code]).click();return;}
    const jump=e.shiftKey?5:1;
    if(e.code==='Comma'||e.code==='Period')step(e.code==='Comma'?-1:1);
    else if(e.code==='ArrowLeft'||e.code==='ArrowRight')seek(time+(e.code==='ArrowLeft'?-jump:jump));
    else if(e.code==='Home')seek(0);
    else if(e.code==='End'){audio.pause();seek(lastFrame/fps);}
    else return;
    e.preventDefault();
  });
  renderList();show(0);
  if(audio.error)audio.onerror();else notice();
  window.player={engine,audio,seek};
}
init().catch(e=>{window.mvFailure=e.message;notice('预览载入失败 · '+e.message);console.error(e);});

