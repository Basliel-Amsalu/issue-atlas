export async function api(path,method='GET',body){
  const response=await fetch('/api'+path,{method,credentials:'same-origin',headers:body===undefined?{}:{'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});
  let data;try{data=await response.json();}catch{throw Error('The service returned an unreadable response. Please try again.');}
  if(!response.ok){const error=Error(data.error||'Could not complete the request.');error.status=response.status;throw error;}
  return data;
}
