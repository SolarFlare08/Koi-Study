import {taskPriority} from './state.js';
import {noteRelatedItems,noteTaskIds} from './sticky-notes.js';

const prefix='yin-and-yang.project-visit.v1:';

// Store summaries locally without duplicating note bodies and task descriptions.
function revision(value){
  const json=JSON.stringify(value,(_key,item)=>item&&typeof item==='object'&&!Array.isArray(item)
    ?Object.fromEntries(Object.keys(item).sort().map(key=>[key,item[key]])):item);
  let hash=0xcbf29ce484222325n;
  for(let index=0;index<json.length;index++)hash=BigInt.asUintN(64,(hash^BigInt(json.charCodeAt(index)))*0x100000001b3n);
  return hash.toString(36);
}

function noteTitle(value,fallback){
  return value.trim().split(/\r?\n/,1)[0].slice(0,85)||fallback;
}

export function projectVisitSnapshot(state,project,at=Date.now()){
  const tasks=state.tasks.filter(task=>task.projectId===project.id);
  const ids=new Set(tasks.map(task=>task.id));
  const notes=state.stickyNotes.flatMap(note=>{
    const related=noteRelatedItems(note),taskIds=noteTaskIds(note).sort();
    if(!related.some(link=>link.kind==='project'&&link.id===project.id)&&!taskIds.some(id=>ids.has(id)))return [];
    return [{kind:'sticky',id:note.id,title:note.title||noteTitle(note.body,'Untitled note'),
      content:revision([note.title||'',note.body]),links:revision([taskIds,related.map(link=>[link.kind,link.id]).sort()])}];
  });
  for(const note of project.thoughts||[])notes.push({kind:'thought',id:note.key,title:noteTitle(note.text,'Captured thought'),content:revision(note.text)});
  for(const note of project.resources||[]){
    if(note.kind==='note')notes.push({kind:'resource',id:note.id,title:note.title,content:revision(note.value)});
  }
  return {at,notes,tasks:tasks.map(task=>({
    id:task.id,title:task.text,deadline:task.deadline||'',done:Boolean(task.done),
    completions:revision([...new Set([...(task.completions||[]),task.completedOn].filter(Boolean))].sort()),
    details:revision([task.description||'',task.sectionId||'',taskPriority(task),[...(task.labels||[])].sort(),task.estimate||null,
      task.cautiousEstimate||null,task.minimumUsefulMinutes||null,task.energy||'',task.waitingFor||null,task.snoozedUntil||'',
      [...(task.prerequisiteIds||[])].sort(),task.subtasks||[],task.comments||[],task.resumeNote||'',task.resumeLocation||'',
      task.resumeResource||'',task.reference||null,task.reminderAt||null,task.calendarColor||'',task.journalEntryIds||[]]),
    schedule:revision([task.date||'',task.time||'',task.repeat||'none',task.repeatEvery||2,task.blocks||[],
      task.seriesSchedules||[],task.occurrenceTimes||{},task.occurrenceMinutes||{},[...(task.excludedDays||[])].sort(),
      [...(task.pinnedOccurrences||[])].sort(),task.flexibility||null])
  }))};
}

export function projectVisitChanges(previous,current,state){
  const groups={tasks:[],deadlines:[],notes:[]};
  if(!previous)return groups;
  const liveTasks=new Set(state.tasks.map(task=>task.id));
  const liveNotes=new Set(state.stickyNotes.map(note=>note.id));
  const currentTasks=new Map(current.tasks.map(task=>[task.id,task]));
  const priorTasks=new Map(previous.tasks.map(task=>[task.id,task]));
  for(const item of current.tasks){
    const old=priorTasks.get(item.id);
    if(!old){
      groups.tasks.push({...item,kind:'task',action:'Added to project',open:true});
      continue;
    }
    const action=[];
    if(item.title!==old.title)action.push('Renamed');
    if(item.done!==old.done)action.push(item.done?'Completed':'Reopened');
    else if(item.completions!==old.completions)action.push('Completion updated');
    if(item.details!==old.details)action.push('Details edited');
    if(item.schedule!==old.schedule)action.push('Schedule changed');
    if(action.length)groups.tasks.push({...item,kind:'task',action:action.join(' · '),open:true});
    if(item.deadline!==old.deadline)groups.deadlines.push({...item,kind:'task',before:old.deadline,open:true});
  }
  for(const item of previous.tasks)if(!currentTasks.has(item.id)){
    const open=liveTasks.has(item.id);
    groups.tasks.push({...item,kind:'task',action:open?'Moved out of project':'Deleted',open});
  }
  const noteKey=note=>JSON.stringify([note.kind,note.id]);
  const priorNotes=new Map(previous.notes.map(note=>[noteKey(note),note]));
  for(const item of current.notes){
    const key=noteKey(item),old=priorNotes.get(key);
    priorNotes.delete(key);
    const action=!old?(item.kind==='sticky'?'Linked to project':'Added to project'):
      old.title!==item.title||old.content!==item.content?'Edited':old.links!==item.links?'Links changed':'';
    if(action)groups.notes.push({...item,action,open:true});
  }
  for(const item of priorNotes.values()){
    const open=item.kind==='sticky'&&liveNotes.has(item.id);
    groups.notes.push({...item,action:open?'Unlinked from project':'Removed',open});
  }
  return groups;
}

export function readProjectVisit(storage,projectId){
  try{
    const snapshot=JSON.parse(storage.getItem(prefix+projectId));
    const validRows=items=>Array.isArray(items)&&items.every(item=>typeof item?.id==='string'&&typeof item.title==='string');
    if(!Number.isFinite(snapshot?.at)||Math.abs(snapshot.at)>8.64e15||!validRows(snapshot.tasks)||!validRows(snapshot.notes))return null;
    return snapshot;
  }catch{return null;}
}

export function saveProjectVisit(storage,projectId,snapshot){
  try{
    storage.setItem(prefix+projectId,JSON.stringify(snapshot));
    return true;
  }catch{return false;}
}
