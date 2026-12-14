import {addTaskBlock,calendarTaskBlock,timeValue} from './calendar.js';
import {carryoverTaskBudget} from './scheduling.js';
import {saveSessionHandoff,sessionHandoff,sessionTaskHandoffs} from './session-handoff.js';
import {dayKey,focusCompletionTaskId,taskDroppedOn,taskStatus} from './state.js';
import {captureTaskChange,withUndoDetails} from './task-undo.js';

const minute=60000;

export function followUpOccurrence(task,session){
  if(!task.repeat||task.repeat==='none')return null;
  const booking=session.replay?.findLast(event=>event.taskId===task.id&&event.booking)?.booking||
    (session.taskId===task.id?session.calendarBlock:null);
  return session.completionDay||booking?.taskDay||
    (booking&&calendarTaskBlock(task,booking.blockId,booking.occurrence)?.taskDay)||booking?.occurrence||
    dayKey(new Date(session.finishedAt));
}

export function focusFollowUpBudget(task,history,session,now){
  const occurrence=followUpOccurrence(task,session);
  const budget=carryoverTaskBudget(task,history,now,occurrence);
  const fallback=Math.ceil(Math.max(0,(session.remainingMs??0)-budget.bookedMs)/minute);
  return {...budget,minutes:Math.min(1440,budget.minutes??fallback)||null};
}

export function carryoverTaskHandoff(task,history,now,occurrence){
  if(task.resumeNote||task.resumeLocation||task.resumeResource)return sessionHandoff(task);
  for(const session of [...history].sort((a,b)=>b.finishedAt-a.finishedAt)){
    if(session.mode!=='focus'||session.finishedAt>+now||occurrence&&followUpOccurrence(task,session)!==occurrence)continue;
    const saved=sessionTaskHandoffs(session).find(item=>item.taskId===task.id);
    if(saved)return saved.handoff;
  }
  return null;
}

export function openFollowUpTask(task,session,now){
  if(!task||!session||session.mode!=='focus'||session.followUp||focusCompletionTaskId(session)!==task.id||
      task.done||task.skipped||taskDroppedOn(task,dayKey(now)))return false;
  const occurrence=followUpOccurrence(task,session);
  return !occurrence||taskStatus(task,new Date(occurrence+'T12:00:00'))==='todo';
}

export function scheduleFocusFollowUp(state,task,session,{date,time,minutes,location,note},now=new Date()){
  const current=state.history.find(item=>item.id===session?.id);
  const start=new Date(date+'T'+time);
  if(current!==session||!openFollowUpTask(task,current,now)||!Number.isInteger(minutes)||minutes<1||minutes>1440||
      !Number.isFinite(+start)||+start<+now||dayKey(start)!==date||timeValue(start.getHours()*60+start.getMinutes())!==time)return null;

  const takeUndo=captureTaskChange(task,['blocks','resumeLocation','resumeNote','resumeJournal']);
  const block=addTaskBlock(task,date,time,minutes);
  const occurrence=followUpOccurrence(task,session);
  if(occurrence)block.taskDay=occurrence;
  if(note!==task.resumeNote)delete task.resumeJournal;
  task.resumeLocation=location.trim().slice(0,240);
  task.resumeNote=note.trim().slice(0,500);
  const updated={...session,...saveSessionHandoff(session,task,sessionHandoff(task)),followUp:'rescheduled'};
  delete updated.completionDay;
  state.history=state.history.map(item=>item===session?updated:item);
  const undoTask=takeUndo();
  const apply=(latest,expected,replacement,applyTask)=>{
    const record=latest.history.find(item=>item.id===session.id);
    if(JSON.stringify(record)!==JSON.stringify(expected)||!applyTask(latest))return false;
    latest.history=latest.history.map(item=>item===record?structuredClone(replacement):item);
    return true;
  };
  const undo=latest=>apply(latest,updated,session,undoTask);
  undo.redo=latest=>apply(latest,session,updated,undoTask.redo);
  undo.previewSchedule=undo;
  return {block,undo:withUndoDetails(undo,undoTask.details)};
}
