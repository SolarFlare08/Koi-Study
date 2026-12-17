import {calendarTaskBlock,calendarEventOccurrences,eventOccurrenceDay,eventSeriesRule,nextSeriesDates,shiftDay,timeMinutes,timeValue} from './calendar.js';
import {dayKey,taskScheduleOn} from './state.js';
import {deadlineEndMinute,finishesAfterDeadline} from './task-deadline.js';
import {agendaGaps,nextGapForBlock} from './scheduling.js';
import {deferredStepLimit,nextDeferredBooking,nextWeeklyEditOccurrence,previewFixedDeferredSlot,previewWeeklyEdit} from './weekly-next-edits.js';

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
      ...(value.type==='event'?{eventId:value.eventId}:{}),
      ...(value.change==='estimate'&&validTime(value.startTime)?{startTime:value.startTime}:{})};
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
  if(decision.startTime&&!occurrence)return null;
  const before=kind==='estimate'?rule.workEstimate||task.estimate||rule.minutes:occurrence&&wallTime(occurrence.start);
  if(!before)return null;
  return previewWeeklyEdit(state,{id,type,eventId,title:task?.text||event.title,kind,from,before,startTime:decision.startTime},value,now);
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
  const constraints={deadline:task?.deadline||'',deadlineTime:task?.deadlineTime||'',startAfter:task?.startAfter||''};
  if(kind==='split'){
    if(decision.minutes>deferredStepLimit(task))return {error:'The first step must be shorter than the task’s current estimate.'};
    const timer=state.timer;
    if(timer.id&&(timer.block?.taskId||timer.replay?.at(-1)?.taskId||timer.taskSnapshot?.id)===task.id)
      return {error:'Finish the current focus session before splitting this task.'};
    const start=task.startAfter>dayKey(now)?new Date(task.startAfter+'T00:00:00'):now;
    const gap=nextGapForBlock(state.tasks,state.calendarEvents,state.availability,null,decision.minutes,start,
      timeMinutes(state.replanCutoff)||1440,state.planningCooldown,{through:task.deadline||undefined,task});
    return {task,gap,signature:JSON.stringify([task.estimate,task.deadline,task.startAfter,gap,constraints]),
      warnings:gap?[]:[task.deadline?'No free slot was found this week before the deadline.':'No free slot was found in the next seven days.']};
  }
  if(kind==='fix'){
    const preview=previewFixedDeferredSlot(state,task,decision,now);
    if(!preview)return {error:'This slot is no longer available for the task. Choose a future date and time.'};
    if(task.startAfter>preview.day)preview.conflicts.push('This task starts on '+task.startAfter);
    if(finishesAfterDeadline(task,endOfSlot(preview)))preview.conflicts.push('This slot ends after the task deadline');
    return {task,preview,signature:JSON.stringify({...preview,constraints}),warnings:preview.conflicts};
  }
  const preview=seriesPreview(state,decision,task,now);
  if(!preview)return {error:'The saved start date or recurring change is no longer applicable. Choose a different first affected date.'};
  if(task)for(const row of preview.rows){
    if(!row.changed)continue;
    if(finishesAfterDeadline(task,+row.after.end))row.conflicts.push('Ends after the task deadline');
    if(task.startAfter>row.day)row.conflicts.push('Task is not available yet');
  }
  return {task,preview,signature:JSON.stringify([preview.suggestion.before,preview.plan.until,preview.rows,constraints]),
    warnings:preview.rows.flatMap(row=>row.conflicts)};
}

function signatureData(value){
  try{return JSON.parse(value);}catch{return null;}
}

const safeBooking=slot=>validMinutes(slot?.minutes)&&Number.isFinite(+new Date(slot.start))?slot:null;
const bookingKey=slot=>safeBooking(slot)?JSON.stringify([slot.start,slot.minutes]):'';
const signatureRows=value=>Array.isArray(value)?value.filter(row=>validDay(row?.day)):[];
const addConflictChanges=(changes,before=[],after=[],day)=>{
  const prior=Array.isArray(before)?before.filter(item=>typeof item==='string'):[];
  const current=Array.isArray(after)?after:[];
  for(const title of current)if(!prior.includes(title))changes.push({label:'New conflict',detail:title,day});
  for(const title of prior)if(!current.includes(title))changes.push({label:'Conflict cleared',detail:title,day});
};

export function weeklyDecisionChanges(saved,current){
  if(saved.signature===current.signature)return [];
  const before=signatureData(saved.signature),after=signatureData(current.signature);
  if(!before)return [];
  if(current.error)return [{label:'Decision needs review',detail:current.error}];
  if(!after)return [];
  const changes=[];
  if(saved.kind==='fix'){
    addConflictChanges(changes,before.conflicts,after.conflicts,saved.day);
    if(bookingKey(before.source?.slot)!==bookingKey(after.source?.slot)){
      changes.push({label:'Task booking changed',before:safeBooking(before.source?.slot),after:after.source?.slot});
    }
  }else if(saved.kind==='split'){
    if(before[0]!==after[0])changes.push({label:'Task estimate changed',detail:`${before[0]||'No estimate'} → ${after[0]||'No estimate'} min`});
    if(JSON.stringify(before[3])!==JSON.stringify(after[3])){
      const gap=current.gap;
      changes.push({label:'First open slot changed',detail:gap?timeValue(gap.start):'No open slot found',day:gap?.date});
    }
  }else{
    if(before[0]!==after[0])changes.push({label:saved.change==='estimate'?'Current estimate changed':'Current start time changed',
      detail:`${before[0]} → ${after[0]}`});
    if(before[1]!==after[1])changes.push({label:'Series boundary changed',day:after[1],
      detail:after[1]?'A later schedule takes over on this date':'No later schedule takes over'});
    const original=new Map(signatureRows(before[2]).map(row=>[row.day,row]));
    for(const row of signatureRows(after[2])){
      const previous=original.get(row.day);
      if(!previous)changes.push({label:'New occurrence in preview',day:row.day});
      else if(bookingKey(previous.before)!==bookingKey(row.before))
        changes.push({label:'Occurrence booking changed',day:row.day,before:safeBooking(previous.before),after:row.before});
      else if(bookingKey(previous.after)!==bookingKey(row.after))
        changes.push({label:'Proposed time changed',day:row.day,before:safeBooking(previous.after),after:row.after});
      addConflictChanges(changes,previous?.conflicts,row.conflicts,row.day);
      original.delete(row.day);
    }
    for(const day of original.keys())changes.push({label:'Occurrence left the preview',day});
  }
  const oldLimits=saved.kind==='fix'?before.constraints:saved.kind==='split'?before[4]:before[3];
  const limits=saved.kind==='fix'?after.constraints:saved.kind==='split'?after[4]:after[3];
  if(oldLimits&&limits){
    if(oldLimits.deadline!==limits.deadline||oldLimits.deadlineTime!==limits.deadlineTime)
      changes.push({label:'Deadline changed',detail:limits.deadline?limits.deadline+(limits.deadlineTime?' · '+limits.deadlineTime:''):'Deadline removed'});
    if(oldLimits.startAfter!==limits.startAfter)
      changes.push({label:'Availability changed',detail:limits.startAfter?'Available from '+limits.startAfter:'Start-after date removed'});
  }
  return changes;
}

const dayDate=day=>new Date(day+'T12:00:00');
const slotStamp=(day,start)=>+new Date(day+'T'+timeValue(start));
const preferNear=(a,b,target)=>Math.abs(a-target)-Math.abs(b-target)||a-b;
const taskBounds=(task,source)=>source?.flexibility?.mode==='flexible'?source.flexibility:task?.flexibility?.mode==='flexible'?task.flexibility:null;

function fitRanges(state,{day,minutes,task,source,replacing,events=state.calendarEvents,from=0}){
  if(task?.startAfter>day)return [];
  const rules=taskBounds(task,source);
  const left=source?.manual?source.bufferBefore||0:0,right=source?.manual?source.bufferAfter||0:0;
  const earliest=rules?.earliest?timeMinutes(rules.earliest):0;
  const cutoff=Math.min(timeMinutes(state.replanCutoff)||1440,rules?.latest?timeMinutes(rules.latest):1440);
  const end=deadlineEndMinute(task||{},day,cutoff);
  return agendaGaps(state.tasks,events,state.availability,dayDate(day),end,state.planningCooldown,0,replacing)
    .map(gap=>({start:Math.ceil(Math.max(gap.start+left,earliest,from)),last:Math.floor(gap.end-minutes-right)}))
    .filter(range=>range.last>=range.start);
}

function nearestFixedDecision(state,decision,task,now){
  const today=dayKey(now),start=[decision.day,today,task.startAfter||''].sort().at(-1);
  const source=nextDeferredBooking(state,task,now);
  const replacing=source&&{taskId:task.id,blockId:source.blockId,occurrence:source.occurrence};
  const target=Math.max(+now,+new Date(decision.day+'T'+decision.time));
  const targetStart=timeMinutes(wallTime(target));
  const options=[];
  for(let offset=-7;offset<=7;offset++){
    const day=dayKey(shiftDay(dayDate(start),offset));
    if(day<today||day<task.startAfter)continue;
    if(source&&day!==source.occurrence&&source.slot.flexibility?.mode==='flexible'&&!source.slot.flexibility.tomorrow)continue;
    const from=day===today?now.getHours()*60+now.getMinutes()+Number(Boolean(now.getSeconds()||now.getMilliseconds())):0;
    for(const range of fitRanges(state,{day,from,minutes:decision.minutes,task,source:source?.slot,replacing})){
      // The nearest endpoint on earlier or later dates is the one facing the original target.
      let minute=day<dayKey(new Date(target))?range.last:day>dayKey(new Date(target))?range.start:
        Math.min(range.last,Math.max(range.start,targetStart));
      const step=day<dayKey(new Date(target))?-1:1;
      while(minute>=range.start&&minute<=range.last&&wallTime(slotStamp(day,minute))!==timeValue(minute))minute+=step;
      if(minute>=range.start&&minute<=range.last)options.push({day,time:timeValue(minute),at:slotStamp(day,minute)});
    }
  }
  options.sort((a,b)=>preferNear(a.at,b.at,target));
  for(const {day,time} of options){
    const revised={...decision,day,time},review=reviewWeeklyDecision(state,revised,now);
    if(!review.error&&!review.warnings.length)return revised;
  }
  return null;
}

function nearestSeriesDecision(state,decision,initial,now){
  let revised=decision,review=initial;
  if(review.error){
    const tomorrow=dayKey(shiftDay(now,1));
    const next=nextWeeklyEditOccurrence(state,decision,decision.from>tomorrow?decision.from:tomorrow);
    if(!next)return null;
    revised={...decision,...next};
    review=reviewWeeklyDecision(state,revised,now);
    if(review.error)return null;
    if(!review.warnings.length)return revised;
  }
  const {preview,task}=review;
  const changed=preview.rows.filter(row=>row.changed&&row.after);
  if(!changed.length)return null;
  const target=timeMinutes(decision.change==='time'?decision.value:decision.startTime||wallTime(changed[0].after.start));
  const source=preview.source;
  const events=state.calendarEvents.filter(item=>item.id!==preview.suggestion.eventId);
  let times=Array.from({length:1440},(_,i)=>i);
  for(const {day,after,before} of changed){
    const replacing=task&&{taskId:task.id,blockId:null,occurrence:day};
    const ranges=fitRanges(state,{day,minutes:after.minutes,task,source:task?before:source,replacing,events});
    times=times.filter(minute=>ranges.some(range=>minute>=range.start&&minute<=range.last));
    if(!times.length)return null;
  }
  times.sort((a,b)=>preferNear(a,b,target));
  for(const minute of times){
    const time=timeValue(minute);
    const candidate={...revised,...(decision.change==='time'?{value:time}:{startTime:time})};
    const checked=reviewWeeklyDecision(state,candidate,now);
    if(!checked.error&&!checked.warnings.length)return candidate;
  }
  return null;
}

export function repairWeeklyDecision(state,decision,review,now=new Date()){
  if(!review.error&&!review.warnings.length)return null;
  if(decision.kind==='series')return nearestSeriesDecision(state,decision,review,now);
  if(decision.kind==='fix'){
    const task=review.task||state.tasks.find(task=>task.id===decision.id);
    if(task&&!task.done&&!task.skipped)return nearestFixedDecision(state,decision,task,now);
  }
  return null;
}
