import {api} from './api.js';
import {renderBoard} from './board.js';
import {setupEditor} from './issue-form.js';
const $=selector=>document.querySelector(selector);
let issues=[],archived=false,requestId=0,toastTimer;
function toast(message){$('#toast').textContent=message;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,4500);}
const open=setupEditor(async message=>{toast(message);await load();});
function render(){
  const query=$('#search').value.trim().toLocaleLowerCase(),priority=$('#priority').value;
  const visible=issues.filter(i=>(priority==='all'||i.priority===priority)&&(i.title+' '+i.description+' '+i.assignee).toLocaleLowerCase().includes(query));
  renderBoard($('#board'),visible,{archived,onOpen:open,onNew:status=>open(null,status)});
  $('#result-count').textContent=visible.length+' shown';$('#total-count').textContent=issues.length;$('#total-label').textContent=archived?'archived issues':'active issues';
  for(const status of ['backlog','progress','done'])$('#'+status+'-count').textContent=issues.filter(i=>i.status===status).length;
  $('#completion-bar').style.width=(issues.length?issues.filter(i=>i.status==='done').length/issues.length*100:0)+'%';
  $('#show-active').setAttribute('aria-pressed',String(!archived));$('#show-archived').setAttribute('aria-pressed',String(archived));
  $('#page-title').textContent=archived?'A place to keep the past.':'The issue board.';$('#breadcrumb-view').textContent=archived?'Archived':'Issue board';$('#page-description').textContent=archived?'Open an issue to restore it to the board.':'Capture the details. Move the work forward.';
}
async function load(){
  const id=++requestId;$('#save-state').textContent='Syncing…';$('#error').hidden=true;
  try{const data=await api('/issues'+(archived?'?archived=true':''));if(id!==requestId)return;issues=data.issues;render();$('#save-state').textContent='Up to date';$('#expires').textContent='Demo expires '+new Date(data.workspace.expiresAt).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});}
  catch(error){if(id!==requestId)return;$('#error').textContent=error.message;$('#error').hidden=false;$('#save-state').textContent='Could not sync';if(!issues.length)$('#board').replaceChildren();}
}
$('#new-issue').addEventListener('click',()=>open());$('#refresh').addEventListener('click',load);$('#search').addEventListener('input',render);$('#priority').addEventListener('change',render);
$('#show-active').addEventListener('click',()=>{archived=false;load();});$('#show-archived').addEventListener('click',()=>{archived=true;load();});
load();
