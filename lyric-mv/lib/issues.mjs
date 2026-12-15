import path from 'node:path';
import fs from 'node:fs';
import {need,local,json,save,checkId,hash} from './io.mjs';

export const tickets=dir=>fs.existsSync(path.join(dir,'issues.json'))?json(local(dir,'issues.json')):[];
const text=s=>typeof s==='string'&&s.trim().length>0;
export function issue(dir,data,opt){
  const rows=tickets(dir),at=Number(opt.at),s=data.shots.find(q=>q.id===opt.shot);
  need(s&&Number.isFinite(at)&&s.at<=at&&at<s.end,'返修位置应为镜头内的歌曲秒数');
  need(text(opt.unit)&&text(opt.problem),'请写明组件和看见的问题');
  const id='R'+String(rows.length+1).padStart(3,'0');
  const row={id,shot:s.id,at,unit:opt.unit,problem:opt.problem,before:data.revision,opened:new Date().toISOString(),state:'open'};
  if(opt.evidence){
    const file=local(dir,opt.evidence,'out');row.evidence={file:opt.evidence,sha256:hash(file)};
  }
  rows.push(row);save(path.join(dir,'issues.json'),rows);
  console.log('已登记返修',row);
  return row;
}
export function resolveIssue(dir,data,opt,state){
  const rows=tickets(dir),row=rows.find(r=>r.id===checkId(opt.ticket));
  need(row?.state==='open'&&text(opt.fix)&&text(opt.notes),'需要未关闭编号、修改和复审记录');
  need(row.before!==data.revision,'输入没有发生变化，不能把原版本记作修复');
  const shot=data.shots.find(s=>s.id===row.shot);
  const at=Number(opt.at??row.at);
  need(Number.isFinite(at)&&at>=0&&at<data.duration&&(!shot||shot.at<=at&&at<shot.end),'请提供修改后镜头内的复看时间');
  const film=[state.full,state.sample].find(v=>v&&v.first<=at*v.fps+.0001&&v.first+v.frames>at*v.fps);
  need(film&&state.board,'需重新出分镜和覆盖问题时间的影片');
  Object.assign(row,{state:'rechecked',after:data.revision,fix:opt.fix,notes:opt.notes,checkedAt:at,
    verified:new Date().toISOString(),videoSha256:film.sha256,qaSha256:film.qaHash,board:state.board.folder});
  save(path.join(dir,'issues.json'),rows);
  console.log('复审记录',row);return row;
}
