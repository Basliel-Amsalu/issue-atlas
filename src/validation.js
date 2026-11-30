export class HttpError extends Error {constructor(status,message){super(message);this.status=status;}}
const allowed=new Set(['title','description','status','priority','assignee','archived','version']);
export function validateIssue(body,partial=false){
  if(!body||typeof body!=='object'||Array.isArray(body))throw new HttpError(400,'Send a JSON object.');
  if(Object.keys(body).some(key=>!allowed.has(key)))throw new HttpError(400,'Unknown issue field.');
  const result={};
  for(const [key,max]of [['title',120],['description',2000],['assignee',40]]){
    if(partial&&!(key in body))continue;
    const value=body[key]??(key==='title'?null:'');
    if(typeof value!=='string'||value.trim().length>max||(key==='title'&&!value.trim()))throw new HttpError(400,`${key} must be ${key==='title'?'1 to ': 'at most '}${max} characters.`);
    result[key]=value.trim();
  }
  for(const [key,values,fallback]of [['status',['backlog','progress','done'],'backlog'],['priority',['low','medium','high'],'medium']]){
    if(partial&&!(key in body))continue;const value=body[key]??fallback;if(!values.includes(value))throw new HttpError(400,`Invalid ${key}.`);result[key]=value;
  }
  if('archived'in body){if(typeof body.archived!=='boolean')throw new HttpError(400,'archived must be true or false.');result.archived=body.archived?1:0;}
  if(partial){if(!Number.isSafeInteger(body.version)||body.version<1)throw new HttpError(400,'Supply the current issue version.');if(!Object.keys(result).length)throw new HttpError(400,'Supply a change to save.');result.version=body.version;}
  return result;
}
export async function readJSON(request){
  const length=Number(request.headers.get('content-length')||0);if(length>16000)throw new HttpError(413,'Request is too large.');
  const reader=request.body?.getReader();let bytes=0,chunks=[];
  if(!reader)throw new HttpError(400,'A JSON body is required.');
  while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>16000){await reader.cancel();throw new HttpError(413,'Request is too large.');}chunks.push(value);}
  const joined=new Uint8Array(bytes);let offset=0;for(const chunk of chunks){joined.set(chunk,offset);offset+=chunk.length;}
  try{return JSON.parse(new TextDecoder().decode(joined));}catch{throw new HttpError(400,'Request body is not valid JSON.');}
}
