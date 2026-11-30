import {HttpError} from './validation.js';
export async function listIssues(db,workspace,url){
  const archived=url.searchParams.get('archived')==='true'?1:0;
  const query=(url.searchParams.get('q')||'').trim();if(query.length>200)throw new HttpError(400,'Search is too long.');
  const {results}=await db.prepare('SELECT * FROM issues WHERE workspace_id=? AND archived=? AND instr(lower(title || ? || description),lower(?))>0 ORDER BY updated_at DESC, id').bind(workspace.id,archived,' ',query).all();
  return {issues:results.map(normalize),workspace:{expiresAt:workspace.expiresAt}};
}
const normalize=({workspace_id,...issue})=>({...issue,archived:!!issue.archived});
export async function createIssue(db,workspace,input){
  const id=crypto.randomUUID(),now=Date.now();
  const inserted=await db.prepare('INSERT INTO issues(id,workspace_id,title,description,status,priority,assignee,created_at,updated_at) SELECT ?,?,?,?,?,?,?,?,? WHERE (SELECT count(*) FROM issues WHERE workspace_id=?)<200').bind(id,workspace.id,input.title,input.description,input.status,input.priority,input.assignee,now,now,workspace.id).run();
  if(!inserted.meta.changes)throw new HttpError(429,'This demo workspace has reached its 200-issue limit.');
  return normalize(await db.prepare('SELECT * FROM issues WHERE id=? AND workspace_id=?').bind(id,workspace.id).first());
}
export async function updateIssue(db,workspace,id,input){
  const {version,...changes}=input;
  const keys=Object.keys(changes),now=Date.now();
  const result=await db.prepare(`UPDATE issues SET ${keys.map(k=>k+'=?').join(',')}, version=version+1, updated_at=? WHERE id=? AND workspace_id=? AND version=?`).bind(...keys.map(k=>changes[k]),now,id,workspace.id,version).run();
  if(!result.meta.changes){const existing=await db.prepare('SELECT id FROM issues WHERE id=? AND workspace_id=?').bind(id,workspace.id).first();throw new HttpError(existing?409:404,existing?'This issue changed elsewhere. Refresh the board before saving.':'Issue not found.');}
  return normalize(await db.prepare('SELECT * FROM issues WHERE id=? AND workspace_id=?').bind(id,workspace.id).first());
}
