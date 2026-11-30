import {HttpError} from './validation.js';
export async function listIssues(db,workspace,url){
  const archived=url.searchParams.get('archived')==='true'?1:0;
  const query=(url.searchParams.get('q')||'').trim();if(query.length>200)throw new HttpError(400,'Search is too long.');
  const {results}=await db.prepare('SELECT * FROM issues WHERE workspace_id=? AND archived=? AND instr(lower(title || ? || description),lower(?))>0 ORDER BY updated_at DESC, id').bind(workspace.id,archived,' ',query).all();
  return {issues:results.map(normalize),workspace:{expiresAt:workspace.expiresAt}};
}
const normalize=issue=>({...issue,archived:!!issue.archived});
