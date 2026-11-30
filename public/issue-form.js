import {api} from './api.js';
export function setupEditor(onSaved){
  const dialog=document.querySelector('#issue-dialog'),form=document.querySelector('#issue-form'),save=document.querySelector('#save-issue'),archive=document.querySelector('#archive-issue'),error=document.querySelector('#form-error');let current=null,busy=false;
  const showError=message=>{error.textContent=message;error.hidden=false;};
  function pending(value){busy=value;save.disabled=value;archive.disabled=value;save.textContent=value?'Saving…':current?'Save changes':'Create issue';}
  document.querySelectorAll('.close-dialog').forEach(button=>button.addEventListener('click',()=>{if(!busy)dialog.close();}));
  dialog.addEventListener('cancel',event=>{if(busy)event.preventDefault();});dialog.addEventListener('close',()=>document.body.style.overflow='');
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(busy||!form.reportValidity())return;
    const data=Object.fromEntries(new FormData(form));if(!data.title.trim()){showError('Give the issue a title.');return;}
    error.hidden=true;pending(true);
    try{await api(current?'/issues/'+current.id:'/issues',current?'PATCH':'POST',{...data,...(current?{version:current.version}:{})});dialog.close();await onSaved(current?'Issue updated.':'Issue created.');}
    catch(e){showError(e.message+(e.status===409?' Close the editor, refresh the board, and try again.':''));}finally{pending(false);}
  });
  archive.addEventListener('click',async()=>{
    if(!current||busy)return;error.hidden=true;pending(true);
    try{await api('/issues/'+current.id,'PATCH',{archived:!current.archived,version:current.version});dialog.close();await onSaved(current.archived?'Issue restored.':'Issue archived. Restore it from Archived at any time.');}catch(e){showError(e.message);}finally{pending(false);}
  });
  return function open(issue=null,status='backlog'){
    current=issue;form.reset();error.hidden=true;pending(false);
    for(const key of ['title','description','assignee','priority','status'])form.elements[key].value=issue?.[key]??(key==='priority'?'medium':key==='status'?status:'');
    document.querySelector('#issue-reference').textContent=issue?'IA-'+issue.id.slice(0,6).toUpperCase():'NEW ISSUE';document.querySelector('#dialog-title').textContent=issue?'The details matter.':'Make the next step clear.';
    archive.hidden=!issue;archive.textContent=issue?.archived?'Restore issue':'Archive issue';dialog.showModal();document.body.style.overflow='hidden';form.elements.title.focus();
  };
}
