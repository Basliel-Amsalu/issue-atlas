export const statuses={backlog:'Backlog',progress:'In progress',done:'Done'};
const el=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;};
export function renderBoard(root,issues,{archived,onOpen,onNew}){
  root.replaceChildren();
  function card(issue){
    const button=el('button','issue-card');button.type='button';button.addEventListener('click',()=>onOpen(issue));
    const top=el('span','card-top');top.append(el('span','card-id','IA-'+issue.id.slice(0,6).toUpperCase()),el('span','priority priority-'+issue.priority,issue.priority));
    button.append(top,el('span','card-title',issue.title));if(issue.description)button.append(el('span','card-description',issue.description));
    const bottom=el('span','card-bottom'),person=el('span','assignee');person.append(el('span','avatar',(issue.assignee||'?').slice(0,1).toUpperCase()),document.createTextNode(issue.assignee||'Unassigned'));
    const date=new Date(issue.updated_at).toLocaleDateString(undefined,{month:'short',day:'numeric'});bottom.append(person,el('span','card-date',date));button.append(bottom);return button;
  }
  if(archived){const grid=el('div','archive-grid');if(!issues.length)grid.append(el('p','empty-archive','No archived issues match this view.'));else issues.forEach(issue=>grid.append(card(issue)));root.append(grid);return;}
  for(const [key,label]of Object.entries(statuses)){
    const column=el('section','board-column'),heading=el('div','column-header'),items=issues.filter(i=>i.status===key);
    heading.append(el('span','legend-square '+key+'-square'),el('h2','',label),el('span','column-count',String(items.length)));
    const add=el('button','column-add','+');add.type='button';add.setAttribute('aria-label','Add issue to '+label);add.addEventListener('click',()=>onNew(key));heading.append(add);column.append(heading);
    if(!items.length)column.append(el('p','empty-column','A little room for what’s next.'));else items.forEach(issue=>column.append(card(issue)));root.append(column);
  }
}
