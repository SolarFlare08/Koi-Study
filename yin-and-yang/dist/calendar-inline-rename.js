const taskBlock='button:is(.calendar-block,.calendar-all-day-task,.planner-month-task,.planner-event)[data-task]';
const titleSelector='[data-calendar-task-title]';
const columnKey=block=>{const column=block.closest('[data-date],[data-board-day]');return column?.dataset.date||column?.dataset.boardDay;};

export function installCalendarInlineRename({calendar,host,enabled,getTask,saveTitle,onSaved,notify}){
  let pending,edit;
  const form=document.createElement('form');
  form.className='calendar-inline-rename';form.hidden=true;
  form.setAttribute('aria-label','Rename calendar task');
  form.innerHTML='<input type="text" name="title" aria-label="Task title" required><button type="submit" aria-label="Save title" title="Save title (Enter)">✓</button><button type="button" data-cancel-rename aria-label="Cancel rename" title="Cancel rename (Escape)">×</button>';
  host.append(form);
  const input=form.elements.title;

  function clearPending(){
    if(pending)clearTimeout(pending.timer);
    pending=null;
  }
  function matchingBlock(info){
    if(info.block.isConnected&&info.block.getClientRects().length)return info.block;
    const matches=[...calendar.querySelectorAll(taskBlock)].filter(block=>block.dataset.task===info.taskId&&
      block.dataset.block===info.blockId&&block.dataset.occurrence===info.occurrence&&block.getClientRects().length);
    return matches.find(block=>columnKey(block)===info.day)||matches[0];
  }
  function close(restore=false){
    if(!edit)return;
    const info=edit;
    edit=null;form.hidden=true;input.setCustomValidity('');
    if(restore)(matchingBlock(info)||calendar.querySelector('#calendar-scroll:not([hidden])')||calendar.querySelector('#planner-heading'))?.focus({preventScroll:true});
  }
  function position(){
    if(!edit)return;
    const block=matchingBlock(edit);
    if(!enabled()||!block){close();return;}
    const title=block.querySelector(titleSelector);
    const rect=(title?.getClientRects().length?title:block).getBoundingClientRect();
    const view=block.closest('#calendar-scroll,#planner-content')?.getBoundingClientRect();
    if(view&&(rect.bottom<=view.top||rect.top>=view.bottom||rect.right<=view.left||rect.left>=view.right)){close();return;}
    const bounds=host.getBoundingClientRect();
    const width=Math.min(Math.max(215,block.getBoundingClientRect().width),440,bounds.width-16);
    form.style.width=`${width}px`;
    form.style.left=`${Math.max(8,Math.min(rect.left-bounds.left,bounds.width-width-8))}px`;
    form.style.top=`${Math.max(8,Math.min(rect.top-bounds.top-4,bounds.height-form.offsetHeight-8))}px`;
    edit.block=block;
  }
  function begin(block){
    clearPending();
    if(!enabled())return;
    const task=getTask(block.dataset.task);
    if(!task)return;
    close();
    edit={block,taskId:task.id,blockId:block.dataset.block,occurrence:block.dataset.occurrence,original:task.text,
      day:columnKey(block)};
    input.maxLength=Math.max(300,task.text.length);
    input.value=task.text;form.hidden=false;position();
    if(!form.hidden){input.focus({preventScroll:true});input.select();}
  }

  // A title click waits for a possible second click; the rest of the block opens immediately.
  calendar.addEventListener('click',event=>{
    const title=event.target.closest(titleSelector),block=title?.closest(taskBlock);
    if(!enabled()||!block||event.detail===0||event.target.closest('[data-resize-edge]')){clearPending();return;}
    event.preventDefault();event.stopImmediatePropagation();
    clearPending();
    if(event.detail>1){begin(block);return;}
    const click={bubbles:true,cancelable:true,detail:1,clientX:event.clientX,clientY:event.clientY,
      ctrlKey:event.ctrlKey,metaKey:event.metaKey,altKey:event.altKey,shiftKey:event.shiftKey};
    pending={timer:setTimeout(()=>{
      pending=null;
      if(enabled()&&block.isConnected)block.dispatchEvent(new MouseEvent('click',click));
    },500)};
  },true);
  calendar.addEventListener('dblclick',event=>{
    const block=event.target.closest(titleSelector)?.closest(taskBlock);
    if(!enabled()||!block)return;
    event.preventDefault();event.stopImmediatePropagation();
    if(edit?.block!==block)begin(block);
  },true);
  calendar.addEventListener('keydown',event=>{
    if(event.key!=='F2'||!enabled())return;
    const block=event.target.closest(taskBlock);
    if(!block)return;
    event.preventDefault();event.stopPropagation();begin(block);
  },true);
  form.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close(true);}
  });
  form.addEventListener('input',()=>input.setCustomValidity(''));
  form.addEventListener('focusout',event=>{if(event.relatedTarget&&!form.contains(event.relatedTarget))close();});
  form.querySelector('[data-cancel-rename]').addEventListener('click',()=>close(true));
  form.addEventListener('submit',event=>{
    event.preventDefault();event.stopPropagation();
    if(!edit)return;
    const text=input.value.trim();
    if(!text){input.setCustomValidity('Enter a task name.');input.reportValidity();return;}
    const info=edit;
    if(text===info.original){close(true);return;}
    const result=saveTitle(info.taskId,info.original,text);
    if(result.error){notify(result.error);return;}
    close(true);
    onSaved(result);
  });
  document.addEventListener('pointerdown',event=>{
    if(edit&&!form.contains(event.target))close();
    if(pending&&!calendar.contains(event.target))clearPending();
  },true);
  calendar.addEventListener('scroll',position,true);
  window.addEventListener('resize',position);
  return {close:()=>{clearPending();close();},position};
}
