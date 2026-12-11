import {saveStatus} from './save-status.js';

export const CAPTURE_PREFIX = 'yin-and-yang.capture.';
const CAPTURE_DRAFT_KEY = 'yin-and-yang.capture-draft.v1';

export function bindCaptureDraft(editor,storage){
  const read=()=>{
    const raw=storage.getItem(CAPTURE_DRAFT_KEY);
    try{
      const value=JSON.parse(raw);
      return typeof value?.text==='string'?value:null;
    }catch{return null;}
  };
  try{
    const draft=read();
    if(draft){
      editor.value=draft.text.slice(0,editor.maxLength);
      const start=Number.isInteger(draft.start)?Math.max(0,draft.start):editor.value.length;
      const end=Number.isInteger(draft.end)?Math.max(start,draft.end):start;
      editor.setSelectionRange(start,end,draft.direction);
    }
  }catch{ /* A missing or damaged draft should not prevent capture. */ }
  const current=()=>({text:editor.value,start:editor.selectionStart,end:editor.selectionEnd,direction:editor.selectionDirection});
  let previous=current(),failed=false,submitRetry=null;
  const status=editor.form&&saveStatus(editor.form);
  const copyDraft=()=>editor.value;
  function paint(){
    if(submitRetry)status?.set('Note could not be filed · Your text is still here',{tone:'warning',retrySave:submitRetry,copyDraft});
    else if(failed)status?.set('Draft could not be saved · Keep this editor open',{tone:'warning',retrySave:save,copyDraft});
    else status?.set(previous.text?'Draft saved on this device':'');
  }
  paint();
  function save(){
    const draft=current();
    if(draft.text===previous.text&&draft.start===previous.start&&draft.end===previous.end&&draft.direction===previous.direction){if(failed){failed=false;paint();}return true;}
    try{
      // A cursor move in an older window must not overwrite newer text from another window.
      const stored=read();
      if(draft.text&&(draft.text!==previous.text||stored?.text===draft.text)){
        storage.setItem(CAPTURE_DRAFT_KEY,JSON.stringify(draft));
      }else if(!draft.text&&stored?.text===previous.text)storage.removeItem(CAPTURE_DRAFT_KEY);
      previous=draft;
      failed=false;paint();return true;
    }catch{failed=true;paint();return false;}
  }
  for(const event of ['input','selectionchange','select','blur'])editor.addEventListener(event,save);
  return {save,hasFailure:()=>failed,submitFailed(retry){submitRetry=retry;paint();},clear(){
    try{
      const stored=read();
      if(stored&&(stored.text===editor.value||stored.text===previous.text))storage.removeItem(CAPTURE_DRAFT_KEY);
    }catch{ /* The submitted note is already stored. */ }
    editor.value='';
    previous=current();failed=false;submitRetry=null;paint();
  }};
}

export function cleanCaptureContext(value){
  if(typeof value?.taskId!=='string'||!value.taskId||typeof value.title!=='string'||!value.title.trim())return undefined;
  const block=value.block;
  const result={taskId:value.taskId,title:value.title.trim().slice(0,200)};
  if(/^\d{4}-\d{2}-\d{2}$/.test(block?.occurrence)&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(block.time)){
    result.block={occurrence:block.occurrence,time:block.time,blockId:typeof block.blockId==='string'?block.blockId:null};
  }
  return result;
}

export function saveCapture(storage, text, context) {
  const note = {text: text.trim(), createdAt: Date.now(),context};
  if (!note.text) return false;
  storeCapture(storage,note);
  return true;
}

export function storeCapture(storage,{text,createdAt,context}) {
  const key=CAPTURE_PREFIX+crypto.randomUUID();
  storage.setItem(key,JSON.stringify({text,createdAt,context:cleanCaptureContext(context)}));
  return key;
}

export function readCaptures(storage) {
  const notes = [];
  for (let index = 0; index < (storage.length || 0); index++) {
    const key = storage.key(index);
    if (!key?.startsWith(CAPTURE_PREFIX)) continue;
    try {
      const note = JSON.parse(storage.getItem(key));
      if (note && typeof note.text === 'string' && Number.isFinite(note.createdAt)) notes.push({...note, key});
    } catch { /* Ignore a damaged note without losing the rest. */ }
  }
  return notes.sort((a, b) => b.createdAt - a.createdAt);
}
