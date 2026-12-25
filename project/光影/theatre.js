'use strict'
document.querySelectorAll('#motion').forEach(root=>{
  const data=JSON.parse(root.querySelector('#rgdata').textContent)
  const choices=Array.from(root.querySelectorAll('[data-pose]'))
  const layers=Array.from(root.querySelectorAll('[data-look]'))
  const input=root.querySelector('#divider')
  const passages=Array.from(root.querySelectorAll('[data-take]'))
  let index=1,mode='plain',take=0
  const name=()=>mode==='plain'?'三维原色':'弱特效'
  function update(){
    input.parentElement.style.setProperty('--x',input.value+'%')
    input.setAttribute('aria-valuetext',name()+input.value+'%，成片'+(100-input.value)+'%')
  }
  function show(){
    const {poses,scene,line}=data[take],row=poses[index]
    for(const b of passages)b.setAttribute('aria-pressed',String(Number(b.dataset.take)===take))
    for(const [j,b] of choices.entries())b.textContent=poses[j].label
    root.querySelector('#takecredit').textContent=row.shot+'　 /　 In motion'
    root.querySelector('#taketitle').textContent=scene
    root.querySelector('#takestory').textContent=line
    root.querySelector('#rigstart').href=row.start
    root.querySelector('#rigcue').href='开始阅读.html#f='+row.f
    for(const b of choices)b.setAttribute('aria-pressed',String(Number(b.dataset.pose)===index))
    for(const b of layers)b.setAttribute('aria-pressed',String(b.dataset.look===mode))
    const first=root.querySelector('#firstpass')
    first.src=row[mode]
    first.alt=row.label+'，'+name()
    const out=root.querySelector('#rigout')
    out.src=row.full
    out.alt=row.label+'，成片画面'
    root.querySelector('#shotat').textContent=row.at
    root.querySelector('#weakfile').textContent=name()+' ↗'
    root.querySelector('#weakfile').href=row[mode]
    root.querySelector('#lastfile').href=row.full
    update()
  }
  for(const b of passages)b.addEventListener('click',()=>{
    if(take===Number(b.dataset.take))return
    take=Number(b.dataset.take);index=1;show()
  })
  for(const b of choices)b.addEventListener('click',()=>{index=Number(b.dataset.pose);show()})
  for(const b of layers)b.addEventListener('click',()=>{mode=b.dataset.look;show()})
  input.addEventListener('input',update)
  show()
})
document.querySelectorAll('[data-compare]').forEach(button=>{
  button.addEventListener('click',()=>{
    const row=button.closest('.shot'),clean=row.classList.toggle('pure')
    button.setAttribute('aria-pressed',String(clean))
    button.textContent=clean?'返回三帧':'查看弱特效帧'
  })
})
const v=document.getElementById('film')
if(v){
  const buttons=Array.from(document.querySelectorAll('button.chapter'))
  const current=document.getElementById('current'),line=document.getElementById('caption'),jump=document.getElementById('view')
  const cue=document.getElementById('cue')
  const again=document.getElementById('again'), position=document.getElementById('position')
  const desk=document.getElementById('desk'), rates=Array.from(document.querySelectorAll('[data-rate]'))
  const clamp=n=>Math.max(0,Math.min(13936,n))
  const frameOf=t=>clamp(Math.floor(t*60+.001))
  const frameLabel=n=>[Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(i=>String(i).padStart(2,'0')).join('∶')
  let index=-1, cycle=null, lastFrame=-1, watching=false
  function stopCycle(){
    cycle=null
    again.setAttribute('aria-pressed','false')
    again.textContent='循环本镜'
  }
  function updatePosition(){
    const n=frameOf(v.currentTime)
    if(n===lastFrame)return
    lastFrame=n
    if(desk.open)position.textContent=frameLabel(n)
  }
  function tick(){
    if(v.paused||!desk.open&&!cycle){watching=false;return}
    if(cycle&&!v.seeking&&v.currentTime>=cycle.end-.001)v.currentTime=cycle.start+.0002
    if(!v.seeking)paint()
    requestAnimationFrame(tick)
  }
  function track(){
    if(watching||v.paused||!desk.open&&!cycle)return
    watching=true;requestAnimationFrame(tick)
  }
  desk.addEventListener('toggle',()=>{lastFrame=-1;updatePosition();track()})
  v.addEventListener('playing',track)
  v.addEventListener('ended',()=>{
    if(cycle&&cycle.end>=v.duration-.002){
      v.currentTime=cycle.start+.0002
      v.play().catch(()=>stopCycle())
    }
  })
  v.addEventListener('seeking',()=>{
    const pos=v.currentTime
    if(cycle&&(pos<cycle.start-.001||pos>cycle.end+.06||v.paused&&pos>=cycle.end))stopCycle()
  })
  for(const b of rates)b.addEventListener('click',()=>{v.playbackRate=Number(b.dataset.rate)})
  v.addEventListener('ratechange',()=>{for(const b of rates)b.setAttribute('aria-pressed',String(v.playbackRate===Number(b.dataset.rate)))})
  again.addEventListener('click',()=>{
    if(!v.readyState)return
    if(cycle){stopCycle();return}
    const n=frameOf(v.currentTime),time=window.filmShots
    const j=time.reduce((idx,a,i)=>a<=n?i:idx,0)
    cycle={start:time[j]/60,end:j+1<time.length?time[j+1]/60:v.duration}
    again.setAttribute('aria-pressed','true')
    again.textContent='结束循环'
    seek(cycle.start+.0002,true)
    track()
  })
  function step(n){
    if(!v.readyState)return
    v.pause()
    const t=(clamp(frameOf(v.currentTime)+n)+.018)/60
    if(cycle&&(t<cycle.start||t>=cycle.end))stopCycle()
    seek(t)
  }
  document.getElementById('prev').addEventListener('click',()=>step(-1))
  document.getElementById('next').addEventListener('click',()=>step(1))
  jump.addEventListener('click',paint)
  v.addEventListener('pause',paint)
  function paint(){
    updatePosition()
    let i=0
    while(i+1<buttons.length&&Number(buttons[i+1].dataset.time)<=v.currentTime+1/2000)i++
    const match=Array.isArray(window.filmShots)?window.filmShots:null
    if(match){
      let j=0;while(j+1<match.length&&match[j+1]<=v.currentTime*60+.001)j++
      const id='S'+String(j+1).padStart(3,'0')
      if(jump.dataset.target!==id){jump.href='分镜.html#'+id;jump.textContent='分镜 '+id+' ↗';jump.dataset.target=id}
    }
    if(index===i)return
    index=i
    for(const [n,b] of buttons.entries())n===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')
    const b=buttons[i].dataset
    current.textContent=b.label
    line.textContent=b.line
    if(!match)jump.href='分镜.html#'+b.shot
  }
  function seek(at,run=false){
    if(!Number.isFinite(at)||at<0||at>=v.duration)return
    if(cycle&&(at<cycle.start||at>=cycle.end))stopCycle()
    v.currentTime=at
    cue.hidden=true
    paint()
    if(run){cue.hidden=true;v.play().catch(()=>{cue.hidden=false;cue.textContent='已定位，点播放器内的播放键继续。'})}
  }
  function loadCue(){
    const r=/^#f=(\d{1,6})$/.exec(location.hash)
    if(r&&Number(r[1])/60<v.duration){
       const t=(Number(r[1])+.018)/60
       v.pause();seek(t)
       cue.hidden=false
       cue.textContent='已定位到 '+String(Math.floor(t/60)).padStart(2,'0')+'∶'+String(Math.floor(t%60)).padStart(2,'0')+'，按播放键继续。'
    }
    paint()
  }
  function ready(){
    buttons.forEach(b=>{b.disabled=false})
    loadCue()
    if(window.VTTCue&&v.addTextTrack){
      const track=v.addTextTrack('chapters','Chapters','en')
      buttons.forEach((b,i)=>track.addCue(new VTTCue(Number(b.dataset.time),Number(buttons[i+1]?.dataset.time??v.duration),b.dataset.english)))
    }
  }
  if(v.readyState>=1)ready()
  else v.addEventListener('loadedmetadata',ready,{once:true})
  buttons.forEach(b=>b.addEventListener('click',()=>{stopCycle();seek(Number(b.dataset.time),true);if(innerWidth<1051)v.scrollIntoView({block:'center'})}))
  v.addEventListener('play',()=>cue.hidden=true)
  v.addEventListener('timeupdate',paint)
  v.addEventListener('seeked',paint)
  v.addEventListener('error',()=>{cue.hidden=false;cue.textContent='播放器无法打开文件。可从下方直接打开 MP4，或确认已将压缩包完整解压。'})
  window.addEventListener('hashchange',loadCue)
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||!v.readyState||/INPUT|TEXTAREA|SELECT/.test(e.target.nodeName))return
    switch(e.key.toLowerCase()){
      case 'k':v.paused?v.play().catch(()=>{}):v.pause();break
      case '[':stopCycle();seek(Number(buttons[Math.max(index-1,0)].dataset.time));break
      case ']':stopCycle();seek(Number(buttons[Math.min(index+1,buttons.length-1)].dataset.time));break
      case ',':case '.':step(e.key===','?-1:1);break
      case 'f':if(document.fullscreenElement)document.exitFullscreen();else v.requestFullscreen?.().catch(()=>{});break
      default:return
    }
    e.preventDefault()
  })
  paint()
}

document.querySelectorAll('.turn').forEach(root=>{
  const choices=Array.from(root.querySelectorAll('[data-angle]'))
  const link=root.querySelector('#posed'),img=link.querySelector('img')
  const show=b=>{
    for(const item of choices)item.setAttribute('aria-pressed',String(b===item))
    const file='光影/'+root.dataset.figure+'-view'+b.dataset.angle+'.jpg'
    link.setAttribute('href',file)
    img.alt=b.textContent
    img.src=file
  }
  choices.forEach((b,i)=>{
    b.addEventListener('click',()=>show(b))
    b.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
      const index=e.key==='Home'?0:e.key==='End'?choices.length-1:(i+choices.length+(e.key==='ArrowLeft'?-1:1))%choices.length
      e.preventDefault();choices[index].focus();show(choices[index])
    })
  })
})

for(const section of document.querySelectorAll('section.letter')){
  const folio=section.querySelector('.folio')
  if(!folio)continue
  const image=folio.querySelector('img')
  section.querySelectorAll('[data-letter]').forEach(item=>{
    function show(){
      image.src=folio.href=item.dataset.letter
      image.alt=item.dataset.words
    }
    item.addEventListener('pointerenter',show)
    item.addEventListener('focus',show)
  })
}

if(window.plateData){
 const rows=window.plateData
 const byId=id=>document.getElementById(id)
 let which=rows.findIndex(m=>m.id==='c02sky')
 const tabs=Array.from(document.querySelectorAll('button[data-paint]'))
 const duo=byId('duo'),wipe=byId('wipe'),divider=byId('divider')
 function compare(){
   divider.parentElement.style.setProperty('--x',divider.value+'%')
   divider.setAttribute('aria-valuetext','弱特效 '+divider.value+'%，成片 '+(100-Number(divider.value))+'%')
 }
 function display(wiping){
   byId('artdual').hidden=wiping
   byId('artwipe').hidden=!wiping
   duo.setAttribute('aria-pressed',String(!wiping))
   wipe.setAttribute('aria-pressed',String(wiping))
   byId('modehint').textContent=wiping?'左右拖动分界线，或用方向键调整':'点击画面可放大查看'
 }
 duo.addEventListener('click',()=>display(false))
 wipe.addEventListener('click',()=>display(true))
 divider.addEventListener('input',compare)
 compare()
 function show(j,scroll,focus=false){
   if(j<0||j>=rows.length)return
   which=j
   const m=rows[j]
   for(let b of tabs){
     b.setAttribute('aria-selected',String(b.dataset.paint===m.id))
     b.tabIndex=b.dataset.paint===m.id?0:-1
     if(b.tabIndex===0&&focus)b.focus()
   }
   for(let i=0;i<2;i++){
     const a=document.querySelector('.print'+i),img=a.querySelector('img')
     a.href=document.querySelector('.open'+i).href=i?m.after:m.source
     img.src=i?m.after:m.clean
     img.alt=m.title+' · '+(i?'电影画面':'二维底稿')
   }
   byId('weakfile').href=byId('firstpass').src=m.weak
   byId('lastfile').href=byId('lastpass').src=m.after
   byId('firstpass').alt=m.title+' · 同一时刻的弱特效帧'
   byId('lastpass').alt=m.title+' · 电影帧'
   byId('shotat').textContent=m.shown+'　'+m.t+'∶'+String(m.at%60).padStart(2,'0')
   byId('printnum').textContent=m.n+'　 /　 '+rows.length
   byId('printname').textContent=m.title
   byId('printdesc').textContent=m.line
   byId('printtime').textContent='▷　'+m.shown+'　·　'+m.t
   byId('printtime').href='开始阅读.html#f='+m.at
   byId('prompt').href=m.prompt
   const used=byId('printuse')
   used.replaceChildren()
   for(const id of m.shots){
     const x=document.createElement('a')
     x.href='分镜.html#'+id;x.textContent=id;used.append(x)
   }
   if(location.hash!=='#art-'+m.id&&(scroll||focus||location.hash.startsWith('#art-')))history.replaceState(null,'','#art-'+m.id)
   if(scroll){
     byId('display').scrollIntoView({block:'start'})
   }
 }
 const initial=()=>{const j=rows.findIndex(m=>location.hash==='#art-'+m.id)
     show(j<0?which:j,j>=0)}
 initial()
 window.addEventListener('hashchange',initial)
 for(let t of tabs){
   const n=rows.findIndex(m=>t.dataset.paint===m.id)
   t.addEventListener('click',()=>show(n,true))
   t.addEventListener('keydown',e=>{
      if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End'].includes(e.key)){
        const j=e.key==='Home'?0:e.key==='End'?rows.length-1:(n+rows.length+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))%rows.length
        show(j,false,true);e.preventDefault()
      }
   })
 }
 const advance=k=>{show((which+rows.length+k)%rows.length,false);history.replaceState(null,'','#art-'+rows[which].id)}
 byId('prevprint').addEventListener('click',()=>advance(-1))
 byId('nextprint').addEventListener('click',()=>advance(1))
}