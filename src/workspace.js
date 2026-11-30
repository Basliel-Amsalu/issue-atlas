const WEEK=7*24*60*60*1000;
export async function getWorkspace(request,db){
  const now=Date.now();const raw=request.headers.get('cookie')?.match(/(?:^|;\s*)atlas_workspace=([^;]+)/)?.[1];
  if(raw&&/^[a-f0-9-]{36}$/.test(raw)){
    const existing=await db.prepare('SELECT id, expires_at FROM workspaces WHERE id=? AND expires_at>?').bind(raw,now).first();
    if(existing)return {id:existing.id,expiresAt:existing.expires_at,cookie:null};
  }
  // Only expired demo data is removed. Active workspaces are isolated by an opaque cookie.
  await db.prepare('DELETE FROM workspaces WHERE expires_at<?').bind(now).run();
  const id=crypto.randomUUID(),expiresAt=now+WEEK;
  const seed=[
    ['Make the empty state useful','Explain what the next step is when a workspace has no issues.','backlog','medium','Design'],
    ['Keep keyboard focus visible','Review form controls and board actions with keyboard navigation.','progress','high','Frontend'],
    ['Validate issue titles in the API','Reject empty titles and preserve the current issue when a save fails.','done','high','Backend']
  ];
  await db.batch([db.prepare('INSERT INTO workspaces(id,expires_at) VALUES (?,?)').bind(id,expiresAt),...seed.map(([title,description,status,priority,assignee])=>db.prepare('INSERT INTO issues(id,workspace_id,title,description,status,priority,assignee,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)').bind(crypto.randomUUID(),id,title,description,status,priority,assignee,now,now))]);
  const secure=new URL(request.url).protocol==='https:'?'; Secure':'';
  return {id,expiresAt,cookie:`atlas_workspace=${id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${secure}`};
}
