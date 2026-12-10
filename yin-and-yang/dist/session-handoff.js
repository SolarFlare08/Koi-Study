export function handoffLink(value){
  if(typeof value!=='string'||value.length>2000)return '';
  try{
    const url=new URL(value.trim());
    return ['https:','http:'].includes(url.protocol)&&!url.username&&!url.password?url.href:'';
  }catch{return '';}
}

export const nextFocusSubtask=task=>task?.subtasks?.find(item=>!item.done);

export function journalPassage(value){
  const {entryId,quote,offset}=value||{};
  if(typeof entryId!=='string'||!entryId||typeof quote!=='string'||!quote.trim()||quote.length>500||
      !Number.isSafeInteger(offset)||offset<0)return null;
  return {entryId,quote,offset};
}

export function sessionHandoff(value){
  const location=typeof value?.resumeLocation==='string'?value.resumeLocation.trim().slice(0,240):'';
  const note=(typeof value?.resumeNote==='string'?value.resumeNote.trim().slice(0,500):'')||nextFocusSubtask(value)?.text||'';
  const resource=handoffLink(value?.resumeResource);
  const source=journalPassage(value?.resumeJournal);
  return location||note||resource?{resumeLocation:location,resumeNote:note,resumeResource:resource,
    ...(source?.quote===note?{resumeJournal:source}:{})}:null;
}

export function loadTaskHandoffs(value){
  const entries=new Map();
  for(const item of Array.isArray(value)?value:[]){
    if(typeof item?.taskId!=='string'||!item.taskId)continue;
    const handoff=sessionHandoff(item.handoff);
    if(handoff)entries.set(item.taskId,{taskId:item.taskId,
      title:typeof item.title==='string'?item.title.slice(0,300):'',handoff});
  }
  return [...entries.values()];
}

export function sessionTaskHandoffs(session){
  const entries=session.taskHandoffs||[];
  const taskId=session.handoffTaskId||session.taskId||session.taskSnapshot?.id;
  const handoff=sessionHandoff(session.nextHandoff);
  if(!taskId||!handoff||entries.some(item=>item.taskId===taskId))return entries;
  const title=session.replay?.find(item=>item.taskId===taskId)?.title||
    session.replay?.find(item=>item.pairedTask?.id===taskId)?.pairedTask.title||
    (taskId===session.taskId?session.taskTitle:session.taskSnapshot?.id===taskId?session.taskSnapshot.text:'')||'';
  return [...entries,{taskId,title,handoff}];
}

export function saveSessionHandoff(session,task,handoff){
  if(!session.taskHandoffs&&!session.replay?.some(event=>event.pairedTask)){
    return {nextHandoff:handoff||undefined,handoffTaskId:handoff?task.id:undefined};
  }
  const taskHandoffs=sessionTaskHandoffs(session).filter(item=>item.taskId!==task.id);
  if(handoff)taskHandoffs.push({taskId:task.id,title:task.text,handoff});
  return {taskHandoffs,nextHandoff:undefined,handoffTaskId:undefined};
}
