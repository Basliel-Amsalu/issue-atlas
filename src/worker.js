import {HttpError,validateIssue,readJSON} from './validation.js';
import {getWorkspace} from './workspace.js';
import {listIssues,createIssue,updateIssue} from './issues.js';
const json=(value,status=200,cookie=null)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...(cookie?{'Set-Cookie':cookie}:{})}});
export default {async fetch(request,env){
  const url=new URL(request.url);if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(request);
  if(url.pathname==='/api/health'&&request.method==='GET')return json({status:'ok',service:'Issue Atlas'});
  let workspace;
  try{
    if(!env.DB)throw new HttpError(503,'The demo database is not configured yet.');
    if(!['GET','POST','PATCH'].includes(request.method))throw new HttpError(405,'Method not supported.');
    if(request.method!=='GET'){
      const origin=request.headers.get('origin');if(origin&&origin!==url.origin)throw new HttpError(403,'Cross-site writes are not allowed.');
      if(!request.headers.get('content-type')?.includes('application/json'))throw new HttpError(415,'Use application/json for changes.');
    }
    if(url.pathname!=='/api/issues'&&!/^\/api\/issues\/[a-f0-9-]{36}$/.test(url.pathname))throw new HttpError(404,'Endpoint not found.');
    workspace=await getWorkspace(request,env.DB);
    if(url.pathname==='/api/issues'&&request.method==='GET')return json(await listIssues(env.DB,workspace,url),200,workspace.cookie);
    if(url.pathname==='/api/issues'&&request.method==='POST')return json(await createIssue(env.DB,workspace,validateIssue(await readJSON(request))),201,workspace.cookie);
    if(request.method==='PATCH'&&url.pathname!=='/api/issues')return json(await updateIssue(env.DB,workspace,url.pathname.split('/').pop(),validateIssue(await readJSON(request),true)),200,workspace.cookie);
    throw new HttpError(405,'Method not supported.');
  }catch(error){if(!error.status)console.error('Issue Atlas request failed:',error.message);return json({error:error.status?error.message:'Could not complete the request. Please try again.'},error.status||500,workspace?.cookie);}
}};
