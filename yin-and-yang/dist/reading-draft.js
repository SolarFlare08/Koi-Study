import {saveStatus} from './save-status.js';

const draftKey=(kind,id)=>`yin-and-yang.reading-draft.v1.${JSON.stringify([kind,id])}`;

function readDraft(storage,key){
  try{
    const draft=JSON.parse(storage.getItem(key));
    if(draft?.fields&&typeof draft.fields==='object'&&!Array.isArray(draft.fields))return draft;
  }catch{ /* Reading still works when local storage is unavailable. */ }
  return {fields:{},cursor:null};
}

export function hasReadingDraft(storage,kind,id){
  return Object.keys(readDraft(storage,draftKey(kind,id)).fields).length>0;
}

export function bindReadingDraft(form,storage,kind,id,{onRestore}={}){
  const key=draftKey(kind,id);
  const fields=[...form.querySelectorAll('input[name],textarea[name],select[name]')];
  const value=field=>field.type==='checkbox'?field.checked:field.value;
  const snapshot=()=>Object.fromEntries(fields.map(field=>[field.name,value(field)]));
  const baseline=snapshot();
  let observed=readDraft(storage,key),cursor=observed.cursor,closed=false,failed=false,submitRetry=null;
  const restored=Object.keys(observed.fields).length>0;
  for(const field of fields){
    const saved=Object.hasOwn(observed.fields,field.name)?observed.fields[field.name]:undefined;
    if(field.type==='checkbox'&&typeof saved==='boolean')field.checked=saved;
    else if(typeof saved==='string'&&field.type!=='checkbox'){
      if(field.tagName==='SELECT'&&![...field.options].some(option=>option.value===saved))continue;
      field.value=field.maxLength>0?saved.slice(0,field.maxLength):saved;
    }
  }
  let previous=snapshot();
  const tools=document.createElement('div');
  tools.className='reading-draft-tools';
  tools.innerHTML='<button class="text-button" type="button">Discard draft</button>';
  form.append(tools);
  const discard=tools.querySelector('button'),indicator=saveStatus(tools);
  const copyDraft=()=>fields.filter(field=>field.type!=='checkbox'&&field.value&&field.value!==baseline[field.name])
    .map(field=>field.value).join('\n\n');
  function status(text,show){
    discard.hidden=!show;
    if(submitRetry)indicator.set('Update could not be saved · Draft still available',{tone:'warning',retrySave:submitRetry,copyDraft});
    else if(failed)indicator.set('Draft could not be saved · Keep this editor open',{tone:'warning',retrySave:save,copyDraft});
    else indicator.set(show?text:'');
  }
  status('Draft restored on this device.',restored);
  if(restored)onRestore?.();

  function save(){
    if(closed)return true;
    const values=snapshot();
    const edited=fields.filter(field=>values[field.name]!==previous[field.name]);
    const stored=readDraft(storage,key);
    const draft={fields:{...stored.fields},cursor:stored.cursor};
    for(const {name} of edited){
      if(values[name]===baseline[name])delete draft.fields[name];
      else draft.fields[name]=values[name];
    }
    const hasDraft=Object.keys(draft.fields).length>0;
    if(hasDraft&&(edited.length||JSON.stringify(stored.fields)===JSON.stringify(observed.fields)))draft.cursor=cursor;
    if(!edited.length&&JSON.stringify(draft.cursor)===JSON.stringify(stored.cursor)&&!failed)return true;
    try{
      if(hasDraft)storage.setItem(key,JSON.stringify(draft));
      else storage.removeItem(key);
      observed=draft;previous=values;failed=false;
      status('Draft saved on this device.',hasDraft);return true;
    }catch{failed=true;status('',true);return false;}
  }
  function rememberCursor(event){
    const field=event.target;
    if(fields.includes(field)&&typeof field.selectionStart==='number'&&
      (document.activeElement===field||event.type==='focusout')){
      cursor={name:field.name,start:field.selectionStart,end:field.selectionEnd,
        direction:field.selectionDirection,scrollTop:field.scrollTop};
    }
    save();
  }
  for(const event of ['input','change','focusin'])form.addEventListener(event,rememberCursor);
  for(const field of fields){
    for(const event of ['select','selectionchange','focusout','mouseup','keyup','scroll'])field.addEventListener(event,rememberCursor);
  }
  function clear(){
    const stored=readDraft(storage,key),values=snapshot();
    for(const name of Object.keys(stored.fields)){
      if(stored.fields[name]===values[name])delete stored.fields[name];
    }
    try{
      if(Object.keys(stored.fields).length)storage.setItem(key,JSON.stringify(stored));
      else storage.removeItem(key);
    }catch{ /* The submitted update is stored independently of the draft. */ }
  }
  discard.onclick=()=>{
    clear();form.reset();previous=snapshot();cursor=null;observed={fields:{},cursor:null};failed=false;submitRetry=null;
    status('',false);onRestore?.();
    fields[0]?.focus({preventScroll:true});
  };
  return {save,hasFailure:()=>failed,submitFailed(retry){submitRetry=retry;status('',true);},
    focus(){
      if(!Object.keys(observed.fields).length||!cursor)return false;
      const field=fields.find(item=>item.name===cursor.name&&typeof item.selectionStart==='number');
      if(!field)return false;
      const {start,end,direction,scrollTop}=cursor;
      field.focus();
      field.setSelectionRange(Number.isInteger(start)?start:field.value.length,
        Number.isInteger(end)?end:field.value.length,direction);
      field.scrollTop=Number.isFinite(scrollTop)?scrollTop:0;
      return true;
    },
    clear(){clear();closed=true;}
  };
}
