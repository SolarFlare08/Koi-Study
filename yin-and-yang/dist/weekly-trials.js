import {calendarEventOccurrences,calendarTaskBlock,eventSeriesRule,nextSeriesDates,openFocusBlock,shiftDay,timeValue} from './calendar.js';
import {calendarFocusBudget,dayKey,taskEstimateOn,taskScheduleOn} from './state.js';
import {replaySessions} from './focus-replay.js';
import {distinctActualTime} from './actual-overlaps.js';
import {finishesAfterDeadline} from './task-deadline.js';
import {bookingLength,nextWeeklyEditOccurrence,previewWeeklyEdit,proposedConflicts} from './weekly-next-edits.js';

const DAY=/^\d{4}-\d{2}-\d{2}$/,TIME=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
const date=day=>new Date(day+'T12:00:00');
const isDay=day=>typeof day==='string'&&DAY.test(day)&&dayKey(date(day))===day;
const asClock=at=>{const local=new Date(at);return timeValue(local.getHours()*60+local.getMinutes());};
const validMinutes=value=>Number.isInteger(value)&&value>0&&value<=1440;
const validStamp=value=>Number.isFinite(value)&&Math.abs(value)<=8.64e15;
const seriesId=event=>event.planSeriesId||event.id;
const repeats=item=>Boolean(item.repeat&&item.repeat!=='none');
const trialState=state=>state.weeklyTrials||[];

export function loadWeeklyTrials(value){
  if(!Array.isArray(value))return [];
  return [...new Map(value.flatMap(item=>{
    if(typeof item?.id!=='string'||typeof item.target!=='string'||typeof item.title!=='string'||
      !['task','event'].includes(item.type)||!['estimate','time'].includes(item.kind)||
      !(item.kind==='estimate'?item.type==='task'&&validMinutes(item.value):typeof item.value==='string'&&TIME.test(item.value))||
      !['active','kept','usual'].includes(item.status)||!Array.isArray(item.rows)||item.rows.length!==2||
      item.rows.some(row=>!isDay(row?.day)||!validStamp(row.end)||row.start!==null&&(!validStamp(row.start)||row.end<=row.start)||
        item.type==='event'&&typeof row.eventId!=='string')||item.rows[0].day>=item.rows[1].day)return [];
    const baseline=(Array.isArray(item.baseline)?item.baseline:[]).filter(row=>isDay(row?.day)&&
      (row.start===null||validStamp(row.start))&&
      (row.elapsed===null||Number.isFinite(row.elapsed)&&row.elapsed>=0)&&
      (row.estimate===null||validMinutes(row.estimate))&&typeof row.status==='string').slice(-2);
    return [[item.id,{id:item.id,target:item.target,title:item.title.slice(0,500),type:item.type,kind:item.kind,
      value:item.value,status:item.status,baseline,rows:item.rows.map(({day,start,end,eventId})=>({day,start,end,eventId}))}]];
  })).values()];
}

function eligibleTask(task,state){
  return repeats(task)&&!task.done&&!task.skipped&&!state.projects.some(project=>project.id===task.projectId&&project.archived);
}
const eligibleEvent=event=>event.manual&&!event.day&&repeats(event)&&!event.skippedOccurrence&&!event.pinned;
export function weeklyTrialTargets(state){
  const blocked=new Set(trialState(state).filter(trial=>trial.status==='active').map(trial=>JSON.stringify([trial.type,trial.target])));
  const items=new Map();
  for(const task of state.tasks){
    if(!eligibleTask(task,state))continue;
    const key=JSON.stringify(['task',task.id]);
    if(!blocked.has(key))items.set(key,{key,type:'task',id:task.id,title:task.text});
  }
  for(const event of state.calendarEvents){
    if(!eligibleEvent(event))continue;
    const id=seriesId(event),key=JSON.stringify(['event',id]);
    if(!blocked.has(key))items.set(key,{key,type:'event',id,title:event.title});
  }
  return [...items.values()].sort((a,b)=>a.title.localeCompare(b.title));
}

function taskOptions(task,kind,now){
  const from=[dayKey(now),task.startAfter||''].sort().at(-1);
  const exceptions=new Set([...Object.keys(task.occurrenceTimes||{}),...Object.keys(task.occurrenceMinutes||{}),
    ...Object.keys(task.occurrenceEstimates||{}),...Object.keys(task.occurrenceRhythms||{}),
    ...(task.pinnedOccurrences||[]),...(task.blocks||[]).map(block=>block.taskDay||block.date),...(task.completions||[]),
    task.completedOn]);
  const limit=3+[...exceptions].filter(day=>day>=from).length;
  return nextSeriesDates(task,from,limit).flatMap(day=>{
    if(exceptions.has(day)||!openFocusBlock({task,occurrence:day}))return [];
    const before=calendarTaskBlock(task,null,day);
    if((kind==='time'&&!before)||(before?+before.start<=+now:day===dayKey(now)))return [];
    return [{day,before,estimate:taskEstimateOn(task,day)}];
  }).slice(0,2);
}

function eventOptions(state,id,now){
  return state.calendarEvents.filter(event=>eligibleEvent(event)&&seriesId(event)===id).flatMap(event=>
    nextSeriesDates(eventSeriesRule(event),dayKey(now),3).flatMap(day=>{
      const before=calendarEventOccurrences([event],date(day)).find(item=>dayKey(new Date(item.start))===day);
      return before&&before.start>+now?[{day,before,event}]:[];
    })).sort((a,b)=>a.before.start-b.before.start).slice(0,2);
}

function taskTrialSpec(task,options,kind,value){
  const updated={...task,occurrenceTimes:{...task.occurrenceTimes},occurrenceMinutes:{...task.occurrenceMinutes},
    occurrenceEstimates:{...task.occurrenceEstimates}};
  for(const {day,before} of options){
    if(kind==='time')updated.occurrenceTimes[day]=value;
    else{
      updated.occurrenceEstimates[day]=value;
      if(before)updated.occurrenceMinutes[day]=bookingLength(value,before.rhythm);
    }
  }
  return updated;
}

export function previewWeeklyTrial(state,target,kind,value,now=new Date()){
  if(!target||!['estimate','time'].includes(kind)||
    (kind==='estimate'?(target.type!=='task'||!validMinutes(value)):typeof value!=='string'||!TIME.test(value)))return null;
  if(trialState(state).some(trial=>trial.status==='active'&&trial.type===target.type&&trial.target===target.id))return null;
  const task=target.type==='task'&&state.tasks.find(item=>item.id===target.id&&eligibleTask(item,state));
  if(target.type==='task'&&!task)return null;
  const options=task?taskOptions(task,kind,now):eventOptions(state,target.id,now);
  if(options.length!==2||options[0].day===options[1].day)return null;
  if(options.every(row=>kind==='estimate'?row.estimate===value:asClock(+row.before.start)===value))return null;
  if(kind==='estimate'&&options.some(({before})=>before&&calendarFocusBudget(1440*60000,before.rhythm)<value*60000))return null;
  const updated=task&&taskTrialSpec(task,options,kind,value);
  const rows=options.map(({day,before,event,estimate})=>{
    const start=before?+(kind==='time'?new Date(day+'T'+value):before.start):null;
    const revised=task?calendarTaskBlock(updated,null,day):null;
    const end=revised?+revised.end:before?start+(before.end-before.start):+shiftDay(date(day),1);
    const conflictState=event?{...state,calendarEvents:state.calendarEvents.map(item=>item===event?
      {...item,excludedDays:[...(item.excludedDays||[]),day]}:item)}:state;
    const conflicts=start===null?[]:proposedConflicts(conflictState,{...target},{start,end,
      minutes:revised?.minutes??Math.round((end-start)/60000)},day,now);
    if(task&&start!==null&&finishesAfterDeadline(task,end))conflicts.push('Ends after the task deadline');
    return {day,start,end,before:before?+before.start:null,beforeEnd:before?+before.end:null,estimate,event,conflicts};
  });
  if(rows.some(row=>row.start!==null&&(row.start<=+now||row.end<=row.start||
    kind==='time'&&asClock(row.start)!==value)))return null;
  if(rows[0].start!==null&&rows[1].start!==null&&rows[0].end>rows[1].start){
    for(const row of rows)row.conflicts.push('The two trial bookings overlap');
  }
  return {target,kind,value,task,updated,rows};
}

function activitySamples(state,item,through){
  if(item.type==='event'){
    const aliases=new Map(state.calendarEvents.filter(event=>seriesId(event)===item.target)
      .map(event=>[event.id,event.planOccurrenceDay]));
    for(const row of item.rows||[])if(row.eventId)aliases.set(row.eventId,row.day);
    return new Map(state.eventAttendance.filter(record=>aliases.has(record.eventId)&&
      (record.status==='missed'?record.plannedEnd:record.end)<=through).map(record=>{
      const day=aliases.get(record.eventId)||record.day;
      return [day,{day,start:record.start??null,elapsed:record.end===undefined?null:record.end-record.start,
        estimate:null,status:{attended:'Attended',early:'Ended early',missed:'Missed'}[record.status]}];
    }));
  }
  const samples=new Map(),spans=new Map();
  const relevant=state.history.filter(session=>session.finishedAt<=through&&
    (session.taskId===item.target||session.replay?.some(part=>part.taskId===item.target||part.pairedTask?.id===item.target)||
      session.focusCorrections?.some(change=>change.task?.id===item.target)));
  for(const session of replaySessions(relevant)){
    for(const segment of session.segments){
      const link=segment.taskId===item.target?segment.booking||(session.taskId===item.target?session.calendarBlock:null):
        segment.pairedTask?.id===item.target?segment.pairedTask:null;
      if(segment.taskId!==item.target&&!link)continue;
      const day=link?.taskDay||link?.occurrence||dayKey(new Date(segment.at));
      const daySpans=spans.get(day)||[];
      daySpans.push({from:segment.at,to:segment.end});
      spans.set(day,daySpans);
    }
  }
  for(const record of state.taskActivity){
    if(record.taskId!==item.target||record.at>through)continue;
    const day=record.id.slice(record.taskId.length+1);
    if(isDay(day))samples.set(day,{day,estimate:record.estimate||null,start:null,elapsed:null,
      status:record.overrunReason==='scope'?'Completed · scope changed':'Completed'});
  }
  for(const [day,parts] of spans){
    samples.set(day,{day,estimate:null,status:'Focus recorded',...samples.get(day),
      start:Math.min(...parts.map(part=>part.from)),elapsed:distinctActualTime(parts)});
  }
  return samples;
}

export function startWeeklyTrial(state,{target,kind,value,task,updated,rows},makeId=()=>globalThis.crypto.randomUUID(),now=new Date()){
  const eventDates=new Map(),added=[];
  const trial={id:makeId(),target:target.id,type:target.type,title:target.title,kind,value,status:'active'};
  trial.baseline=[...activitySamples(state,trial,+now).values()].filter(row=>row.day<rows[0].day&&
    (kind!=='estimate'||row.elapsed!==null&&row.status!=='Completed · scope changed'))
    .sort((a,b)=>a.day.localeCompare(b.day)).slice(-2);
  trial.rows=rows.map(({day,start,end,event})=>{
    if(!event)return {day,start,end};
    const id='manual:'+makeId(),days=eventDates.get(event.id)||[];
    days.push(day);eventDates.set(event.id,days);
    const {repeat,repeatEvery,repeatBefore,excludedDays,cadenceDate,...fields}=event;
    added.push({...fields,id,start,end,planSeriesId:target.id,planOccurrenceDay:day});
    return {day,start,end,eventId:id};
  });
  return {trial,
    tasks:task?state.tasks.map(item=>item===task?updated:item):state.tasks,
    calendarEvents:eventDates.size?[...state.calendarEvents.map(event=>eventDates.has(event.id)?
      {...event,excludedDays:[...(event.excludedDays||[]),...eventDates.get(event.id)]}:event),...added]:state.calendarEvents};
}

export function weeklyTrialResults(state,trial,now=new Date()){
  const actual=activitySamples(state,trial,+now);
  const rows=trial.rows.map(row=>({...row,result:actual.get(row.day),ended:row.end<=+now}));
  return {rows,ready:rows.every(row=>row.ended||['Attended','Ended early','Missed','Completed','Completed · scope changed'].includes(row.result?.status))};
}

export function keepWeeklyTrialPreview(state,trial,now=new Date()){
  const today=dayKey(now),following=dayKey(shiftDay(date(trial.rows.at(-1).day),1));
  const from=following>today?following:today;
  return keepPreviewFrom(state,trial,now,from)||
    (from===today?keepPreviewFrom(state,trial,now,dayKey(shiftDay(now,1))):null);
}

function keepPreviewFrom(state,trial,now,from){
  const next=nextWeeklyEditOccurrence(state,{type:trial.type,id:trial.target},from);
  if(!next)return null;
  const task=trial.type==='task'&&state.tasks.find(item=>item.id===trial.target&&eligibleTask(item,state));
  const event=trial.type==='event'&&state.calendarEvents.find(item=>item.id===next.eventId&&eligibleEvent(item));
  const time=task?taskScheduleOn(task,next.from).time:event&&asClock(event.start);
  const before=trial.kind==='estimate'?task&&taskEstimateOn(task,next.from):time;
  if(!task&&!event||trial.kind==='time'&&!time)return null;
  if(trial.value===before)return {already:true,from:next.from};
  const preview=previewWeeklyEdit(state,{id:trial.target,type:trial.type,title:trial.title,
    kind:trial.kind,before,...next},trial.value,now,{allowToday:true});
  if(preview&&task)for(const row of preview.rows){
    if(row.after&&finishesAfterDeadline(task,+row.after.end))row.conflicts.push('Ends after the task deadline');
    if(row.day<task.startAfter)row.conflicts.push('Task is not available yet');
  }
  return preview;
}
