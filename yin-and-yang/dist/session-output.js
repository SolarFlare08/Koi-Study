import {handoffLink} from './session-handoff.js';

export function sessionOutputFile(value){
  if(typeof value!=='string'||value.length>2000)return null;
  const text=value.trim();
  const link=handoffLink(text);
  if(link)return {kind:'link',value:link};
  if(!/[\u0000-\u001f\u007f]/.test(text)&&/^(?:[a-z]:[\\/]|\\\\[^\\]|\/(?!\/))\S/i.test(text)){
    return {kind:'path',value:text};
  }
  return null;
}

export function sessionOutputTargets(session){
  const tasks=new Map();
  const add=(id,title)=>{
    if(typeof id==='string'&&id&&!tasks.has(id))tasks.set(id,typeof title==='string'?title:'');
  };
  for(const event of session.replay||[]){
    add(event.taskId,event.title);
    add(event.pairedTask?.id,event.pairedTask?.title);
  }
  add(session.taskId,session.taskTitle);
  return tasks.size?[...tasks].map(([id,title])=>({id,title})):[{id:'',title:'Unassigned focus'}];
}

export function sessionOutput(value){
  const text=typeof value?.text==='string'?value.text.trim().slice(0,1000):'';
  const file=sessionOutputFile(value?.file?.value);
  const noteId=typeof value?.noteId==='string'&&value.noteId.length<=240?value.noteId:'';
  return text||file||noteId?{text,file,noteId}:null;
}

export function loadSessionOutputs(session){
  if(session.mode!=='focus'||!Array.isArray(session.outputs))return [];
  const taskIds=new Set(sessionOutputTargets(session).map(task=>task.id));
  const outputs=new Map();
  for(const item of session.outputs){
    const output=taskIds.has(item?.taskId)&&sessionOutput(item);
    if(output)outputs.set(item.taskId,{taskId:item.taskId,...output});
  }
  return [...outputs.values()];
}
