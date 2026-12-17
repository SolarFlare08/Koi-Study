import {calendarTaskBlock,calendarEventOccurrences,eventOccurrenceDay,eventSeriesRule,nextSeriesDates,timeMinutes,timeValue} from './calendar.js';
import {dayKey,taskScheduleOn} from './state.js';
import {finishesAfterDeadline} from './task-deadline.js';
import {nextGapForBlock} from './scheduling.js';
import {deferredStepLimit,previewFixedDeferredSlot,previewWeeklyEdit} from './weekly-next-edits.js';

function validDay(value){
  return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&dayKey(new Date(value+'T12:00:00'))===value;
}
const validTime=value=>typeof value==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
const validMinutes=value=>Number.isInteger(value)&&value>=1&&value<=1440;
const wallTime=value=>{const date=new Date(value);return timeValue(date.getHours()*60+date.getMinutes());};

export function loadWeeklyDecision(value){
  if(!validDay(value?.week)||typeof value.id!=='string'||!value.id||typeof value.title!=='string')return null;
  const {id,week,kind,title}=value;
  const result={id,week,kind,title,
    signature:typeof value.signature==='string'?value.signature.slice(0,40000):''};
  if(kind==='split'&&typeof value.step==='string'&&value.step.trim()&&value.step.length<=160&&validMinutes(value.minutes))
    return {...result,step:value.step,minutes:value.minutes};
  if(kind==='fix'&&validDay(value.day)&&validTime(value.time)&&validMinutes(value.minutes))
    return {...result,day:value.day,time:value.time,minutes:value.minutes};
  if(kind==='series'&&validDay(value.from)&&(
      value.type==='task'&&value.change==='estimate'&&validMinutes(value.value)||
      value.change==='time'&&validTime(value.value)&&(value.type==='task'||value.type==='event'&&typeof value.eventId==='string'))){
    return {...result,from:value.from,type:value.type,change:value.change,value:value.value,
      ...(value.type==='event'?{eventId:value.eventId}:{})};
  }
  return null;
}

function seriesPreview(state,decision,task,now){
  const {type,id,eventId,change:kind,from,value}=decision;
  const event=type==='event'&&state.calendarEvents.find(item=>item.id===eventId&&item.manual&&!item.day&&!item.skippedOccurrence);
  const source=task||event;
  if(!source?.repeat||source.repeat==='none'||nextSeriesDates(task||eventSeriesRule(event),from,1)[0]!==from)return null;
  const occurrence=task?calendarTaskBlock(task,null,from):
    calendarEventOccurrences([event],new Date(from+'T12:00:00')).find(item=>eventOccurrenceDay(item)===from);
  const rule=task&&taskScheduleOn(task,from);
  const before=kind==='estimate'?rule.workEstimate||task.estimate||rule.minutes:occurrence&&wallTime(occurrence.start);
  if(!before)return null;
  return previewWeeklyEdit(state,{id,type,eventId,title:task?.text||event.title,kind,from,before},value,now);
}

function endOfSlot({day,time,minutes}){
  const end=new Date(day+'T00:00:00');
  end.setMinutes(timeMinutes(time)+minutes);
  return +end;
}

export function reviewWeeklyDecision(state,decision,now=new Date()){
  const task=decision.type==='event'?null:state.tasks.find(item=>item.id===decision.id);
  if(decision.type!=='event'&&(!task||task.done||task.skipped||state.projects.some(project=>project.id===task.projectId&&project.archived)))
    return {error:'The task is no longer open.'};
  const {kind}=decision;
  if(kind==='split'){
    if(decision.minutes>deferredStepLimit(task))return {error:'The first step must be shorter than the task’s current estimate.'};
    const timer=state.timer;
    if(timer.id&&(timer.block?.taskId||timer.replay?.at(-1)?.taskId||timer.taskSnapshot?.id)===task.id)
      return {error:'Finish the current focus session before splitting this task.'};
    const start=task.startAfter>dayKey(now)?new Date(task.startAfter+'T00:00:00'):now;
    const gap=nextGapForBlock(state.tasks,state.calendarEvents,state.availability,null,decision.minutes,start,
      timeMinutes(state.replanCutoff)||1440,state.planningCooldown,{through:task.deadline||undefined,task});
    return {task,gap,signature:JSON.stringify([task.estimate,task.deadline,task.startAfter,gap]),
      warnings:gap?[]:[task.deadline?'No free slot was found this week before the deadline.':'No free slot was found in the next seven days.']};
  }
  if(kind==='fix'){
    const preview=previewFixedDeferredSlot(state,task,decision,now);
    if(!preview)return {error:'This slot is no longer available for the task. Choose a future date and time.'};
    if(task.startAfter>preview.day)preview.conflicts.push('This task starts on '+task.startAfter);
    if(finishesAfterDeadline(task,endOfSlot(preview)))preview.conflicts.push('This slot ends after the task deadline');
    return {task,preview,signature:JSON.stringify(preview),warnings:preview.conflicts};
  }
  const preview=seriesPreview(state,decision,task,now);
  if(!preview)return {error:'The saved start date or recurring change is no longer applicable. Open a new suggestion to choose a different starting occurrence.'};
  if(task)for(const row of preview.rows){
    if(row.changed&&finishesAfterDeadline(task,+row.after.end))row.conflicts.push('Ends after the task deadline');
  }
  return {preview,signature:JSON.stringify([preview.suggestion.before,preview.plan.until,preview.rows]),
    warnings:preview.rows.flatMap(row=>row.conflicts)};
}
