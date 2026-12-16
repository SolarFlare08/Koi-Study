import {calendarClockLabel,shiftDay,timeLabel,timeMinutes} from './calendar.js';
import {dayKey} from './state.js';

const snapshot=(task,fields)=>Object.fromEntries(fields.map(key=>[key,structuredClone(task[key])]));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const scheduleFields=new Set(['date','time','estimate','blocks','occurrenceTimes','occurrenceMinutes','pinnedOccurrences','tentativeOccurrences','seriesSchedules','projectId','sectionId']);
const dateFormat=new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'});
export function undoDate(day){
  const date=new Date(day+'T12:00:00');
  return Number.isFinite(+date)?dateFormat.format(date):'No date';
}
export function undoSlot(day,start,minutes){
  const date=new Date(day+'T00:00:00');
  if(!Number.isFinite(start)||!Number.isFinite(+date))return undoDate(day);
  return `${undoDate(day)} · ${timeLabel(start)}${minutes?`–${calendarClockLabel(date,start+minutes)}`:''}`;
}
export function undoEventTime(event){
  if(event.day){
    const end=new Date(event.endDay+'T12:00:00');
    const last=Number.isFinite(+end)?dayKey(shiftDay(end,-1)):event.day;
    return `${undoDate(event.day)} · All day${last>event.day?` through ${undoDate(last)}`:''}`;
  }
  const start=new Date(event.start),end=new Date(event.end);
  const format=date=>`${dateFormat.format(date)} · ${date.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}`;
  if(!Number.isFinite(+start)||!Number.isFinite(+end))return 'Calendar event';
  return start.toDateString()===end.toDateString()?`${format(start)}–${end.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}`:`${format(start)} – ${format(end)}`;
}
export function withUndoDetails(undo,details){
  if(undo)undo.details=details;
  return undo;
}

const taskPosition=(task,location=false)=>({text:task.date?undoSlot(task.date,task.time?timeMinutes(task.time):NaN,task.occurrenceMinutes?.[task.date]??task.estimate):'Unscheduled',
  ...(location?{projectId:task.projectId||'',sectionId:task.sectionId||''}:{})});
const blockLabel=block=>`${undoSlot(block.date,timeMinutes(block.time),block.minutes)}${block.pinned?' · Pinned':''}`;
function taskUndoDetails(before,after,changed){
  const title=(after||before).text,details=[];
  const showLocation=!before||!after||(before.projectId||'')!==(after.projectId||'')||(before.sectionId||'')!==(after.sectionId||'');
  const pair=(from,to,label=title)=>{if(!same(from,to))details.push({title:label,before:from,after:to});};
  if(!before||!after||changed.some(key=>['date','time','estimate','projectId','sectionId'].includes(key)))
    pair(before?taskPosition(before,showLocation):'No task',after?taskPosition(after,showLocation):'Task deleted');
  const oldBlocks=new Map((before?.blocks||[]).map(block=>[block.id,block]));
  const newBlocks=new Map((after?.blocks||[]).map(block=>[block.id,block]));
  for(const id of new Set([...oldBlocks.keys(),...newBlocks.keys()])){
    const old=oldBlocks.get(id),next=newBlocks.get(id);
    pair(old?blockLabel(old):'No block',next?blockLabel(next):'Block removed',`${title} · Scheduled block`);
  }
  const days=new Set([...(before?.pinnedOccurrences||[]),...(after?.pinnedOccurrences||[]),
    ...Object.keys(before?.occurrenceTimes||{}),...Object.keys(after?.occurrenceTimes||{}),
    ...Object.keys(before?.occurrenceMinutes||{}),...Object.keys(after?.occurrenceMinutes||{})]);
  const occurrence=(task,day)=>{
    if(!task)return 'No occurrence';
    const time=task.occurrenceTimes?.[day]??task.time;
    return time?`${undoSlot(day,timeMinutes(time),task.occurrenceMinutes?.[day]??task.estimate)}${task.pinnedOccurrences?.includes(day)?' · Pinned':''}`:'No timed occurrence';
  };
  for(const day of [...days].sort()){
    const sameOverrides=(before?.occurrenceTimes?.[day]??null)===(after?.occurrenceTimes?.[day]??null)&&
      (before?.occurrenceMinutes?.[day]??null)===(after?.occurrenceMinutes?.[day]??null)&&
      Boolean(before?.pinnedOccurrences?.includes(day))===Boolean(after?.pinnedOccurrences?.includes(day));
    if(!sameOverrides)pair(occurrence(before,day),occurrence(after,day),`${title} · ${undoDate(day)}`);
  }
  if(changed.includes('seriesSchedules')){
    const series=task=>task.seriesSchedules?.map(rule=>`${undoSlot(rule.from,rule.time?timeMinutes(rule.time):NaN,rule.estimate)} · ${rule.repeat}`).join('\n')||'Uses the original series schedule';
    pair(series(before),series(after),`${title} · Series schedule`);
  }
  if(changed.includes('deadline'))pair(before.deadline?undoDate(before.deadline):'No deadline',after.deadline?undoDate(after.deadline):'No deadline',`${title} · Deadline`);
  return details;
}

export function captureTaskChange(task,fields) {
  if(fields.some(key=>key==='time'||key==='occurrenceTimes')&&!fields.includes('tentativeOccurrences'))fields=[...fields,'tentativeOccurrences'];
  const before=snapshot(task,fields);
  const previous=structuredClone(task);
  return ()=>{
    const after=snapshot(task,fields);
    const changed=fields.filter(key=>!same(before[key],after[key]));
    if (!changed.length) return null;
    const apply=(state,from,to)=>{
      const latest=state.tasks.find(item=>item.id===task.id);
      if (!latest||changed.some(key=>!same(latest[key],from[key]))) return false;
      for (const key of changed) latest[key]=structuredClone(to[key]);
      return true;
    };
    const undo=state=>apply(state,after,before);
    undo.redo=state=>apply(state,before,after);
    if(changed.some(key=>scheduleFields.has(key)))undo.previewSchedule=undo;
    return withUndoDetails(undo,taskUndoDetails(previous,task,changed));
  };
}

export function captureAddedTask(task,index){
  const restore=restoreDeletedTask(task,index);
  const added=structuredClone(task);
  const undo=state=>{
    const position=state.tasks.findIndex(item=>item.id===added.id);
    if(position<0||!same(state.tasks[position],added)||state.activeTask===added.id||state.timer?.taskSnapshot?.id===added.id||
      state.tasks.some(item=>item.prerequisiteIds?.includes(added.id))||state.stickyNotes?.some(note=>note.taskId===added.id))return false;
    state.tasks.splice(position,1);
    return true;
  };
  undo.redo=state=>(!added.projectId||state.projects.some(project=>project.id===added.projectId&&!project.archived))&&restore(state);
  return withUndoDetails(undo,taskUndoDetails(null,added,['date']));
}

export function restoreDeletedTask(task,index) {
  const deleted=structuredClone(task);
  return withUndoDetails(state=>{
    if (state.tasks.some(item=>item.id===deleted.id)) return false;
    state.tasks.splice(Math.min(index,state.tasks.length),0,structuredClone(deleted));
    return true;
  },taskUndoDetails(deleted,null,['date']));
}

export function restoreActiveTask(undo,before,after) {
  if (!undo||before===after) return undo;
  const restore=state=>{
    if (!undo(state)) return false;
    if (state.activeTask===after) state.activeTask=before;
    return true;
  };
  restore.previewSchedule=undo.previewSchedule;
  return withUndoDetails(restore,undo.details);
}

export function groupScheduleUndos(undos,details=undos.flatMap(undo=>undo.details||[])){
  const undo=state=>{
    const draft=structuredClone({tasks:state.tasks,calendarEvents:state.calendarEvents});
    if(!undos.every(revert=>revert(draft)))return false;
    for(const key of ['tasks','calendarEvents']){
      const current=new Map((state[key]||[]).map(item=>[item.id,item]));
      if(draft[key])state[key]=draft[key].map(item=>same(current.get(item.id),item)?current.get(item.id):item);
    }
    return true;
  };
  undo.previewSchedule=undo;
  return withUndoDetails(undo,details);
}

export function captureCalendarChange(before,after){
  const undos=[];
  const tasks=new Map(after.tasks.map(task=>[task.id,task]));
  for(const task of before.tasks){
    const updated=tasks.get(task.id);
    if(!updated||updated===task)continue;
    const copy={...task},finish=captureTaskChange(copy,[...scheduleFields]);
    Object.assign(copy,snapshot(updated,[...scheduleFields]));
    const undo=finish();if(undo)undos.push(undo);
  }
  const events=new Map(after.calendarEvents.map(event=>[event.id,event]));
  const prior=new Map(before.calendarEvents.map(event=>[event.id,event]));
  const touched=[...new Set([...prior.keys(),...events.keys()])].filter(id=>!same(prior.get(id),events.get(id)));
  if(touched.length){
    const expected=new Map(touched.map(id=>[id,structuredClone(events.get(id))]));
    const previous=new Map(touched.map(id=>[id,structuredClone(prior.get(id))]));
    const undo=state=>{
      const current=new Map(state.calendarEvents.map(event=>[event.id,event]));
      if(touched.some(id=>!same(current.get(id),expected.get(id))))return false;
      state.calendarEvents=state.calendarEvents.flatMap(event=>previous.has(event.id)?previous.get(event.id)?[structuredClone(previous.get(event.id))]:[]:[event]);
      state.calendarEvents.push(...touched.filter(id=>!current.has(id)&&previous.get(id)).map(id=>structuredClone(previous.get(id))));
      return true;
    };
    undos.push(withUndoDetails(undo,touched.map(id=>{
      const old=prior.get(id),next=events.get(id),renamed=old&&next&&old.title!==next.title;
      const location=old&&next&&old.calendarId!==next.calendarId;
      const describe=event=>({text:[renamed?event.title:'',undoEventTime(event)].filter(Boolean).join(' · '),...(location?{calendarId:event.calendarId||''}:{})});
      return {title:(next||old).title,before:old?describe(old):'No event',after:next?describe(next):'Event deleted'};
    })));
  }
  return undos.length?groupScheduleUndos(undos):null;
}

export function blockingScheduleUndo(state,older,recent) {
  const preview=older.undo.previewSchedule,index=recent.indexOf(older);
  if(!preview||index<=0)return null;
  const copy=()=>structuredClone({tasks:state.tasks,calendarEvents:state.calendarEvents});
  if(preview(copy()))return null;
  const newer=recent.slice(0,index).filter(entry=>entry.undo.previewSchedule);
  // Test short chains first. A later edit is a blocker only if undoing it helps restore the older edit.
  function findChain(start,needed,chain){
    if(!needed){
      const draft=copy();
      if(chain.every(entry=>entry.undo.previewSchedule(draft))&&preview(draft))return chain[0];
      return null;
    }
    for(let index=start;index<=newer.length-needed;index++){
      const blocker=findChain(index+1,needed-1,[...chain,newer[index]]);
      if(blocker)return blocker;
    }
    return null;
  }
  for(let count=1;count<=newer.length;count++){
    const blocker=findChain(0,count,[]);
    if(blocker)return blocker;
  }
  return null;
}
