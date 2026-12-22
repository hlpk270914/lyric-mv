import path from 'node:path';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {hash,json,save} from './project.mjs';
import {tickets} from './issues.mjs';
import {local} from './io.mjs';
const sig=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const exists=(f,h)=>fs.existsSync(f)&&hash(f)===h;
const name=s=>typeof s==='string'&&/^[a-zA-Z0-9_\-\p{L}\p{N}][a-zA-Z0-9_\-.\p{L}\p{N}]*$/u.test(s);
function latest(out,kind,data){
  try{return inspectLatest(out,kind,data)}catch{return null}
}
function inspectLatest(out,kind,data){
  const p=path.join(out,'latest-'+kind+'.json');
  if(!fs.existsSync(p))return null;
  const v=json(local(out,path.basename(p)));
  if(v.revision!==data.revision||!name(v.folder)||!v.folder.startsWith(kind+'-'))return null;
  const folder=local(out,v.folder,'','dir');
  if(kind==='board'){
    if(v.rows.length!==data.shots.length||!v.rows.every((r,i)=>r.id===data.shots[i].id&&
       name(r.jpg)&&name(r.png)&&exists(path.join(folder,r.jpg),r.stripHash)&&exists(path.join(folder,r.png),r.cleanHash)))return null;
    if(sig(json(path.join(folder,'frames.json')))!==sig(v))return null;
  }else{
    if(v.kind!==kind||v.file!==kind+'.mp4'||!exists(path.join(folder,v.file),v.sha256)||!exists(path.join(folder,'qa.json'),v.qaHash))return null;
    const qa=json(path.join(folder,'qa.json'));
    if(sig(json(local(folder,'record.json')))!==sig(v)||qa.errors.length||qa.frames!==v.frames||v.fps!==data.project.fps||
       qa.stream?.width!==v.width||qa.stream?.height!==v.height||qa.ptsCount!==v.frames||
       qa.fps!==v.fps||Math.abs(qa.startSec-v.first/v.fps)>1e-7||sig(qa.warnings)!==sig(v.warnings))return null;
    const total=Math.ceil(data.duration*v.fps-1e-7);
    if(kind==='render'&&(v.first!==0||v.frames!==total))return null;
  }
  return v;
}

export function snapshot(dir,data) {
  const out=path.join(dir,'out');
  const board=latest(out,'board',data), sample=latest(out,'sample',data),render=latest(out,'render',data);
  // A full-length proof of a very short piece can also be the release master.
  const marker=path.join(out,'latest-render.json');
  let renderRequired=false;
  if(fs.existsSync(marker)){
    try{renderRequired=json(local(out,'latest-render.json')).revision===data.revision}catch{renderRequired=true}
  }
  const full=render??(!renderRequired&&sample?.first===0&&sample.frames===Math.ceil(data.duration*sample.fps-1e-7)?sample:null);
  const repairs=tickets(dir);
  const playFile=full?path.join(out,full.folder,'playback.json'):null;
  const play=playFile&&fs.existsSync(playFile)?json(playFile):null;
  const validPlay=play?.sha256===full?.sha256&&play?.revision===data.revision&&play?.rate===1&&play.ended===true&&
    play.width===full.width&&play.height===full.height&&play.total>0&&play.wallSec>=Math.max(0,play.duration-.5)&&Math.abs(play.duration-full.frames/full.fps)<.06;
  const refs={format:2,revision:data.revision,board:board?.folder??null,sample:sample?.folder??null,full:full?.folder??null,
    evidence:sig({board,sample,full,repairs,play})};
  const token=sig(refs).slice(0,16);
  const receipt=path.join(out,'review-'+token+'.json');
  return {refs,receipt,board,sample,full,token,repairs,play:validPlay?play:null};
}

const item=criterion=>({criterion,pass:false,notes:''});
export function rubric(data,state) {
  const cast=[...new Set(data.shots.map(s=>s.cast).filter(Boolean))];
  const base={
    continuity:item('从哪一个动作、声音、构图或情绪进入下一镜？逐镜核对惯性、移焦、遮挡和停顿。'),
    detail:item('检查材质厚度、受光、接触阴影、次级运动与环境反馈，跨媒介变化有无统一的视觉依据？'),
    rhythm:item('指出最密与最疏的段落、注视点及重音关系。静止和高密度段分别解决了什么叙事需要？'),
    concept:item('构图、色彩和层次是否服务本曲，有无模板堆叠、无意义装饰或粗糙占位？'),
    action:item('样片是否覆盖最难的人物或转场？检查动作弧线、惯性、次级运动、连续性，避免反复平移静图。'),
    playback:item('以原速完整观看并听检实际输出。核对情绪曲线、切点、声画关系、开头和结尾。'),
    checks:item('复核技术报告、风险提示、修复前后差异，以及最终尺寸下的清晰度。')
  };
  if(data.shots.some(s=>s.fxPlan?.signature||s.fxPlan?.layers?.length||s.cues?.length)||data.cloudBindings?.some(b=>b.category==='特效'))
    base.spectacle=item('写明特效镜号与时间，复看铺垫、峰值和余韵。记录同段开关对照或不适用依据、环境互动与主体可读性，决定保留、加强或重做。');
  if(data.lines.length)base.type=item('检查逐句可读时间、歌词与人声、分行、字形、对比度和关键词的视觉峰值。');
  const warnings=[...new Set([...data.warnings,...state.board?.warnings??[],...state.sample?.warnings??[],...state.full?.warnings??[],
    ...(state.play?.dropped>0?['本机放映丢帧 '+state.play.dropped+'，对照视频时间戳与复播放映情况']:[])])];
  const extra=state.refs.format===2?{
    reviewer:'',userAcceptance:'未记录用户验收',reviewedVideo:state.full?.sha256??null,
    playback:state.play,rights:item('音乐、歌词、角色、字体、模型和派生资产来源与本次用途是否相符？'),
    film:item('复核开始至片尾的因果、呼吸、音乐起伏、色彩收放、无意义重复及收束。写入观看范围与听到的具体声音。'),
    method:{video:'',audio:'',coverage:[]},
    motion:data.shots.map(s=>({id:s.id,at:s.hit,...item('在实际成片复看起势、运动轨迹、接触、收势和出入镜。涉及人物时说明表演与身体结构。')})),
    alerts:warnings.map((w,i)=>({id:i+1,...item(w)})),
    repairs:state.repairs.map(r=>({id:r.id,...item(r.problem)}))
  }:{};
  return {...state.refs,...extra,decision:'pending',notes:'',checks:base,
    characters:cast.map(id=>({id,sheet:data.project.cast[id].sheet,...item('对照设定图与实际近景，检查脸型、五官、眼神、发型、服装、手部、重心和姿势。核对跨镜比例、遮挡、光向与人物是否融入背景。')})),
    shots:data.shots.map(s=>({id:s.id,...item('首帧能否读出主体？关键动作是否兑现意图？末帧是否能接下一镜？检查无字幕原图。')})),
    warnings};
}
export function validateReview(data,state,form) {
  const missing=[...data.issues];
  if(!state.board)missing.push('缺少本版本的分镜抽帧或文件已改变');
  if(!state.sample)missing.push('缺少本版本已通过技术检查的样片');
  if(!state.full)missing.push('缺少本版本已通过技术检查的全曲视频');
  if(!form)return [...missing,'未登记本版本审片记录'];
  const expected=rubric(data,state);
  for(const k of Object.keys(state.refs))if(form[k]!==expected[k])missing.push('审片记录版本不符 '+k);
  const ok=(v,match)=>v?.pass===true&&typeof v.notes==='string'&&v.notes.trim().length>0&&(!match||match.criterion===v.criterion);
  for(const k of Object.keys(expected.checks))if(!ok(form.checks?.[k],expected.checks[k]))missing.push('复核项未完成 '+k);
  for(const k of ['characters','shots']){
    if(!Array.isArray(form[k])||form[k].length!==expected[k].length){missing.push('复核行数不符 '+k);continue}
    for(const row of expected[k]){
      const entry=form[k].find(v=>v?.id===row.id);
      if(!ok(entry,row)||entry.sheet!==row.sheet)missing.push('缺少对应的复核记录 '+row.id);
    }
  }
  if(state.refs.format===2){
    if(!state.play)missing.push('请先 play 放映本版全长影片，再生成审片记录');
    if(form.reviewedVideo!==state.full?.sha256||sig(form.playback??null)!==sig(state.play??null))missing.push('放映记录与审片影片不符');
    if(form.userAcceptance!==expected.userAcceptance)missing.push('本表只登记制作方审片，用户最终验收另行保存');
    if(typeof form.reviewer!=='string'||!form.reviewer.trim())missing.push('请标明审片者或所用的 AI 评审方式');
    if(!ok(form.film,expected.film)||!ok(form.rights,expected.rights))missing.push('整片复核或使用范围尚未完成');
    const method=form.method,coverage=method?.coverage;
    if(typeof method?.video!=='string'||typeof method.audio!=='string'||!method.video.trim()||!method.audio.trim()||!Array.isArray(coverage)||!coverage.length||
        !coverage.every((v,i)=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)&&v[1]>v[0]&&v[0]>=0&&
          v[0]<=(coverage[i-1]?.[1]??0)+.0005&&v[1]>(coverage[i-1]?.[1]??0)&&v[1]<=data.duration+1/data.project.fps+.0005)||
        coverage.at(-1)[1]+.0005<data.duration)missing.push('需要对成片进行完整视频理解与声音复听，并登记连续覆盖范围');
    for(const key of ['alerts','repairs','motion']){
      const rows=form[key];
      if(!Array.isArray(rows)||rows.length!==expected[key].length){missing.push('复核条目数量不符 '+key);continue}
      for(const [i,row] of expected[key].entries()){
        const entry=rows[i],s=data.shots[i];
        if(!ok(entry)||entry.id!==row.id||row.criterion!==entry.criterion)missing.push(key+' 待复核 '+row.id);
        if(key==='motion'&&!(Number.isFinite(entry?.at)&&entry.at>=s.at&&entry.at<s.end))missing.push('镜内证据时间不符 '+s.id);
      }
    }
    for(const r of state.repairs)if(r.state!=='rechecked'||!r.after||r.after===r.before||r.before===data.revision||!r.videoSha256||!r.qaSha256||!r.fix?.trim()||!r.notes?.trim())missing.push('返修未关闭 '+r.id);
    if(JSON.stringify(form.warnings)!==JSON.stringify(expected.warnings))missing.push('请保留每一条原始告警');
  }
  if(form.decision!=='approved'||!form.notes?.trim())missing.push('尚未给出带说明的通过结论');
  return missing;
}

export function assessment(dir,data,command) {
  const state=snapshot(dir,data);
  const {receipt,full}=state;
  if(command==='review'&&!fs.existsSync(receipt))save(receipt,rubric(data,state));
  const form=fs.existsSync(receipt)?json(receipt):null, missing=validateReview(data,state,form);
  console.log(state.refs,'\n'+(form?receipt:'使用 review 生成当前版本的审片表。'));
  if(missing.length)console.log('尚未验收',missing);
  else console.log('本版本已登记完整的审片结论。');
  if(command!=='release')return {missing,state,form};
  if(missing.length)throw Error('保留工作版，暂不生成交付副本。');
  const output=path.join(dir,'out','master-'+state.token+'.mp4');
  const origin=path.join(dir,'out',full.folder,full.file);
  if(!fs.existsSync(output))fs.copyFileSync(origin,output,fs.constants.COPYFILE_EXCL);
  if(hash(output)!==full.sha256)throw Error('交付副本与审片版不一致。');
  save(output+'.json',{...state.refs,sha256:full.sha256,qaHash:full.qaHash,reviewHash:hash(receipt),review:form});
  console.log('已核验交付副本',output);
  return {output,receipt,form,state};
}
