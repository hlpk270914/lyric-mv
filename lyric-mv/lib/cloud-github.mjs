import {execFileSync} from 'node:child_process';
import http from 'node:http';
import {need} from './io.mjs';

export const repo='hlpk270914/lyric-mv', branch='assets';
export const sha=s=>typeof s==='string'&&/^[0-9a-f]{40}$/.test(s);
function auth(){
  const token=process.env.GH_TOKEN||process.env.GITHUB_TOKEN;
  if(token)return token;
  try{return execFileSync('gh',['auth','token','--hostname','github.com'],{windowsHide:true,stdio:['ignore','pipe','ignore'],encoding:'utf8',timeout:8000}).trim()}
  catch{return ''}
}
// Origin and repository are constants. No redirects, external download_url or user-supplied hosts.
export function github(){
  const base='https://api.github.com/repos/'+repo;
  let token;
  async function call(endpoint,{method='GET',body,raw=false,missing=false}={}){
    if(process.env.MV_OFFLINE==='1')throw Error('断网模式');
    if(token===undefined){
      token=auth();
      // Use the user's existing proxy for anonymous reads where Node supports it.
      if(!token&&(process.env.HTTPS_PROXY||process.env.https_proxy))http.setGlobalProxyFromEnv?.();
    }
    const headers={Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json','User-Agent':'Lyric-MV'};
    if(token)headers.Authorization='Bearer '+token;
    if(body)headers['Content-Type']='application/json';
    const res=await fetch(base+endpoint,{method,headers,body:body?JSON.stringify(body):undefined,redirect:'error',signal:AbortSignal.timeout(90000)});
    if(!res.ok){
      await res.body?.cancel();
      if(missing&&res.status===404)return null;
      throw Object.assign(Error('GitHub '+method+' '+endpoint+' HTTP '+res.status+(res.status===403?'，检查权限、API 配额或 gh auth status':'')),{status:res.status});
    }
    return raw?res.body:res.json();
  }
  return {
    async access(){
      token??=auth();need(token,'写入需要 GitHub CLI 登录或环境令牌');
      const info=await call('');
      need(info.full_name===repo&&info.permissions?.push&&info.visibility==='public'&&!info.archived,'目标仓库、权限或可见范围不符合预期');
      return {repo,visibility:info.visibility,defaultBranch:info.default_branch,push:true};
    },
    async head(){
      const r=await call('/git/ref/heads/'+branch,{missing:true});
      if(!r)return null;
      need(r.ref==='refs/heads/'+branch&&sha(r.object.sha),'分支引用异常');
      return r.object.sha;
    },
    async read(commit,p){
      need(sha(commit)&&/^(index\.json|README\.md|objects\/[a-f0-9]{2}\/[a-f0-9]{64}\.[a-z0-9]+)$/.test(p),'云端读取路径或版本无效');
      return call('/contents/'+p+'?ref='+commit,{raw:true});
    },
    async commit(parent,files){
      need(parent===null||sha(parent),'父提交无效');
      const base_tree=parent?(await call('/git/commits/'+parent)).tree.sha:undefined;
      const post=(endpoint,body)=>call('/git/'+endpoint,{method:'POST',body});
      const tree=[];
      for(const [path,bytes] of files){
        const blob=await post('blobs',{content:bytes.toString('base64'),encoding:'base64'});
        tree.push({path,mode:'100644',type:'blob',sha:blob.sha});
      }
      const next=await post('trees',{base_tree,tree});
      const created=await post('commits',{message:'更新 Lyric MV 可复用素材与中文目录 [skip ci]',parents:parent?[parent]:[],tree:next.sha});
      if(parent)await call('/git/refs/heads/'+branch,{method:'PATCH',body:{sha:created.sha,force:false}});
      else await post('refs',{ref:'refs/heads/'+branch,sha:created.sha});
      return created.sha;
    }
  };
}
