import {addTaskBlock,calendarEventOccurrences,calendarTaskBlock,eventSeriesRule,followingTaskSchedule,moveTimedTaskBlock,nextSeriesDates,openFocusBlock,setStudyBlockPin,shiftDay,splitFollowingEvent,timeMinutes,timeValue,timerExtensionConflicts,weekDays} from './calendar.js';
import {calendarFocusBudget,dayKey,taskDroppedOn,taskScheduleOn,taskStatus} from './state.js';
import {planMovesForReview} from './plan-history.js';
import {agendaGaps,nextGapForBlock,scheduleImpact} from './scheduling.js';
import {captureAddedTask,captureTaskChange,groupScheduleUndos,undoSlot,withUndoDetails} from './task-undo.js';
import {weeklyOverruns} from './weekly-overruns.js';
import {cleanTaskCopy} from './planner-data.js';

const minute=60000;
const date=day=>new Date(day+'T12:00:00');
const wallMinute=at=>{const clock=new Date(at);return clock.getHours()*60+clock.getMinutes();};
const repeating=item=>item?.repeat&&item.repeat!=='none';
const groupId=event=>event.planSeriesId||event.id;
const midpoint=values=>{
  const ordered=[...values].sort((a,b)=>a-b),middle=Math.floor(ordered.length/2);
  return ordered.length%2?ordered[middle]:(ordered[middle-1]+ordered[middle])/2;
};
const later=(a,b)=>a>b?a:b;

function taskStart(task,from){
  if(!repeating(task)||task.skipped||taskDroppedOn(task,from))return null;
  const exception=new Set([...Object.keys(task.occurrenceTimes||{}),...Object.keys(task.occurrenceMinutes||{}),
    ...Object.keys(task.occurrenceRhythms||{}),...Object.keys(task.occurrenceEstimates||{}),...(task.pinnedOccurrences||[]),...(task.completions||[]),task.completedOn]);
  const futureExceptions=[...exception].filter(day=>day>=from).length;
  return nextSeriesDates(task,from,futureExceptions+1).find(day=>!exception.has(day)&&taskStatus(task,date(day))==='todo');
}
function eventStart(events,id,from){
  return events.filter(event=>event.manual&&repeating(event)&&!event.day&&groupId(event)===id&&!event.skippedOccurrence)
    .map(event=>({event,day:nextSeriesDates(eventSeriesRule(event),from,1)[0]})).filter(item=>item.day)
    .sort((a,b)=>a.day.localeCompare(b.day))[0];
}

export function nextWeeklyEditOccurrence(state,decision,from){
  if(decision.type==='event'){
    const next=eventStart(state.calendarEvents,decision.id,from);
    return next?{from:next.day,eventId:next.event.id}:null;
  }
  const task=state.tasks.find(item=>item.id===decision.id);
  const day=taskStart(task,from);
  return day?{from:day}:null;
}

export function weeklyEditSuggestions(state,week,now=new Date(),overruns=weeklyOverruns(state,week,now)){
  const last=weekDays(week)[6],first=shiftDay(last,-27);
  const from=later(dayKey(shiftDay(last,1)),dayKey(shiftDay(now,1)));
  const upcoming=new Map(state.tasks.flatMap(task=>{
    const day=taskStart(task,from);
    return day?[[task.id,{task,day}]]:[];
  }).filter(([,item])=>!state.projects.some(project=>project.id===item.task.projectId&&project.archived)));
  const repeats=new Map();
  for(const {event,focus,focusOver} of overruns.groups.flatMap(group=>group.cases)){
    if(!upcoming.has(event.taskId)||focusOver<minute||event.overrunReason==='scope')continue;
    const values=repeats.get(event.taskId)||[];
    values.push(focus);repeats.set(event.taskId,values);
  }
  const suggestions=[];
  for(const [id,values] of repeats){
    if(values.length<2)continue;
    const {task,day}=upcoming.get(id),rule=taskScheduleOn(task,day);
    const before=rule.workEstimate||task.estimate||rule.minutes;
    const proposed=Math.min(rule.time?1200:1440,Math.ceil(midpoint(values)/(5*minute))*5);
    if(proposed>before)suggestions.push({key:JSON.stringify(['estimate',id]),id,kind:'estimate',type:'task',
      title:task.text,from:day,before,proposed,samples:values.length});
  }
  const moved=new Map();
  const end=Math.min(+now,+shiftDay(last,1)-1);
  for(const change of planMovesForReview(state.planHistory,first,last,end)){
    const [type,id,occurrence]=JSON.parse(change.key);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(occurrence)||occurrence<dayKey(first)||occurrence>dayKey(last))continue;
    const key=JSON.stringify([type,id]),values=moved.get(key)||[];
    values.push(wallMinute(change.after.start));moved.set(key,values);
  }
  for(const [key,values] of moved){
    if(values.length<2)continue;
    const [type,id]=JSON.parse(key),item=type==='task'?upcoming.get(id):eventStart(state.calendarEvents,id,from);
    if(!item)continue;
    const {task,event,day}=item;
    const slot=task?calendarTaskBlock(task,null,day):calendarEventOccurrences([event],date(day)).find(item=>dayKey(new Date(item.start))===day);
    if(!slot)continue;
    const votes=new Map();
    for(const value of values)votes.set(value,(votes.get(value)||0)+1);
    const preferred=[...values].reverse().sort((a,b)=>votes.get(b)-votes.get(a))[0];
    const proposed=timeValue(preferred),before=timeValue(wallMinute(slot.start));
    if(proposed!==before)suggestions.push({key,id,type,kind:'time',title:task?.text||event.title,
      from:day,before,proposed,samples:values.length,eventId:event?.id});
  }
  return suggestions.sort((a,b)=>b.samples-a.samples||a.title.localeCompare(b.title));
}

export function bookingLength(estimate,rhythm){
  let length=estimate;
  while(length<1440&&calendarFocusBudget(length*minute,rhythm)<estimate*minute)length++;
  return length;
}
function taskRevision(task,suggestion,value){
  const {from,kind}=suggestion,rule=taskScheduleOn(task,from);
  if(kind==='estimate'&&!rule.time){
    return {updated:{...task,estimate:value,cautiousEstimate:task.cautiousEstimate?Math.max(value,task.cautiousEstimate):null},
      fields:['estimate','cautiousEstimate']};
  }
  if(kind==='estimate'&&value>1200)return null;
  const nextRule=task.seriesSchedules?.find(item=>item.from>from);
  const updated=followingTaskSchedule(task,{...rule,from,date:from,cadenceDate:rule.cadenceDate||rule.date,
    time:kind==='time'?value:suggestion.startTime||rule.time,
    minutes:kind==='estimate'?bookingLength(value):calendarTaskBlock(task,null,from)?.minutes,
    workEstimate:kind==='estimate'?value:rule.workEstimate},day=>`weekly-exception:${day}`);
  if(!updated)return null;
  if(nextRule)updated.seriesSchedules.push(...task.seriesSchedules.filter(item=>item.from>=nextRule.from));
  return {updated,until:nextRule?.from,fields:['seriesSchedules','occurrenceTimes','occurrenceMinutes','pinnedOccurrences','blocks']};
}
function eventRevision(event,from,value){
  const original=calendarEventOccurrences([event],date(from)).find(item=>dayKey(new Date(item.start))===from);
  if(!original)return null;
  const start=+new Date(from+'T'+value);
  if(!Number.isFinite(start)||timeValue(wallMinute(start))!==value)return null;
  const changed={...event,id:`weekly-preview:${event.id}`,planSeriesId:groupId(event),
    start,end:start+(original.end-original.start),cadenceDate:event.cadenceDate||dayKey(new Date(event.start))};
  return splitFollowingEvent(event,changed,from);
}

function slotOn(item,type,day){
  if(type==='task')return calendarTaskBlock(item,null,day);
  const slot=calendarEventOccurrences([item],date(day)).find(item=>dayKey(new Date(item.start))===day);
  return slot?{start:slot.start,end:slot.end,minutes:Math.round((slot.end-slot.start)/minute)}:null;
}
export function proposedConflicts(state,suggestion,slot,day,now){
  const events=state.calendarEvents.filter(item=>item.id!==suggestion.eventId);
  const replacing=suggestion.type==='task'?{taskId:suggestion.id,blockId:null,occurrence:day}:null;
  const start=wallMinute(slot.start),end=start+slot.minutes;
  const impact=scheduleImpact(state.tasks,events,{date:day,start,minutes:slot.minutes,replacing},now,1440);
  const overlaps=impact?.overlaps.map(item=>item.title)||[];
  const gaps=agendaGaps(state.tasks,events,state.availability,date(day),1440,state.planningCooldown,start,replacing);
  if(!overlaps.length&&!gaps.some(item=>item.start<=start&&item.end>=Math.min(end,1440)))
    overlaps.push('Unavailable time or a calendar buffer');
  return [...new Set(overlaps)];
}
export function previewWeeklyEdit(state,suggestion,value,now=new Date(),{allowToday=false}={}){
  const today=dayKey(now);
  if(!suggestion||suggestion.from<today||!allowToday&&suggestion.from===today||(value===suggestion.before&&!suggestion.startTime))return null;
  const {id,type,kind,from}=suggestion;
  if(kind==='estimate'&&(!Number.isInteger(value)||value<1||value>1440)||
      kind==='time'&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value))return null;
  const task=type==='task'&&state.tasks.find(item=>item.id===id);
  const event=type==='event'&&state.calendarEvents.find(item=>item.id===suggestion.eventId);
  const plan=task?taskRevision(task,suggestion,value):event&&eventRevision(event,from,value);
  if(!plan)return null;
  const source=task||event,updated=plan.updated||plan.following;
  const days=nextSeriesDates(task?source:eventSeriesRule(source),from,4).filter(day=>!plan.until||day<plan.until);
  const rows=days.map(day=>{
    const before=slotOn(source,type,day),after=slotOn(updated,type,day);
    const changed=Boolean(before&&after&&(+before.start!==+after.start||before.minutes!==after.minutes));
    return {day,before,after,changed,conflicts:changed?proposedConflicts(state,suggestion,after,day,now):[]};
  });
  if(from===today&&(!rows[0]?.before||!rows[0].after||+rows[0].before.start<=+now||+rows[0].after.start<=+now))return null;
  return {source,plan,rows,value,suggestion};
}

export function applyWeeklyEdit(state,preview,makeId=()=>globalThis.crypto.randomUUID()){
  const {source,plan,rows}=preview;
  const details=rows.filter(row=>row.changed).map(row=>({title:preview.suggestion.title,
    before:undoSlot(row.day,wallMinute(row.before.start),row.before.minutes),
    after:undoSlot(row.day,wallMinute(row.after.start),row.after.minutes)}));
  if(plan.updated){
    const capture=captureTaskChange(source,plan.fields);
    for(const field of plan.fields)source[field]=plan.updated[field];
    const undo=capture();
    return details.length?withUndoDetails(undo,details):undo;
  }
  const following={...plan.following,id:`manual:${makeId()}`},earlier=plan.earlier;
  state.calendarEvents=state.calendarEvents.flatMap(item=>item===source?[earlier,following]:[item]);
  const undo=latest=>{
    const current=latest.calendarEvents.find(item=>item.id===source.id);
    const added=latest.calendarEvents.find(item=>item.id===following.id);
    if(JSON.stringify(current)!==JSON.stringify(earlier)||JSON.stringify(added)!==JSON.stringify(following))return false;
    latest.calendarEvents=latest.calendarEvents.filter(item=>item!==added).map(item=>item===current?source:item);
    return true;
  };
  undo.previewSchedule=undo;
  return withUndoDetails(undo,details);
}

export function nextDeferredBooking(state,task,now=new Date()){
  const today=dayKey(now),running=state.timer.id&&state.timer.block;
  const count=2+(task.completions||[]).filter(day=>day>=today).length+Number(task.completedOn>=today);
  const primary=repeating(task)?nextSeriesDates(task,today,count):task.date?[task.date]:[];
  const bookings=[...primary.map(occurrence=>({blockId:null,occurrence})),
    ...(task.blocks||[]).map(block=>({blockId:block.id,occurrence:block.date}))];
  return bookings.flatMap(({blockId,occurrence})=>{
    const slot=calendarTaskBlock(task,blockId,occurrence);
    if(!slot||+slot.start<+now||!openFocusBlock({task,occurrence,taskDay:slot.taskDay})||
      running&&running.taskId===task.id&&running.occurrence===occurrence&&(running.blockId||null)===blockId)return [];
    return [{blockId,occurrence,slot}];
  }).sort((a,b)=>a.slot.start-b.slot.start)[0];
}

export function fixedDeferredDraft(state,task,now=new Date()){
  const source=nextDeferredBooking(state,task,now);
  if(source)return {day:source.occurrence,time:timeValue(wallMinute(source.slot.start)),minutes:source.slot.minutes};
  const minutes=task.estimate||25;
  const opening=nextGapForBlock(state.tasks,state.calendarEvents,state.availability,null,minutes,now,
    timeMinutes(state.replanCutoff)||1440,state.planningCooldown);
  const rounded=new Date(Math.ceil(+now/minute)*minute);
  return {day:opening?.date||dayKey(rounded),time:timeValue(opening?.start??wallMinute(rounded)),minutes};
}

export function previewFixedDeferredSlot(state,task,{day,time,minutes},now=new Date()){
  if(!task||task.done||task.skipped||taskDroppedOn(task,day)||!Number.isInteger(minutes)||minutes<1||minutes>1440||
    !/^\d{4}-\d{2}-\d{2}$/.test(day)||!/^\d{2}:\d{2}$/.test(time))return null;
  const start=+new Date(day+'T'+time),end=new Date(day+'T00:00');
  end.setMinutes(timeMinutes(time)+minutes);
  if(!Number.isFinite(start)||dayKey(new Date(start))!==day||timeValue(wallMinute(start))!==time||start<+now||+end<=start)return null;
  const source=nextDeferredBooking(state,task,now);
  const replacing=source&&{taskId:task.id,blockId:source.blockId,occurrence:source.occurrence};
  const taskDay=source?.slot.taskDay||(repeating(task)?nextSeriesDates(task,day,1)[0]:day);
  if(!taskDay||!openFocusBlock({task,occurrence:day,taskDay}))return null;
  const conflicts=timerExtensionConflicts(state,[[start,+end]],replacing).map(item=>item.title);
  const from=timeMinutes(time),to=from+minutes;
  const isFree=(day,from,to)=>agendaGaps(state.tasks,state.calendarEvents,state.availability,day,to,state.planningCooldown,from,replacing)
    .some(gap=>gap.start===from&&gap.end>=to);
  const first=date(day);
  if(!conflicts.length&&(!isFree(first,from,Math.min(to,1440))||to>1440&&!isFree(shiftDay(first,1),0,to-1440))){
    conflicts.push('Unavailable time, a calendar buffer, or an all-day commitment');
  }
  return {day,time,minutes,taskDay,source,conflicts:[...new Set(conflicts)]};
}

export function pinDeferredSlot(task,preview){
  const {source,day,time,minutes,taskDay}=preview;
  const capture=captureTaskChange(task,['date','time','blocks','occurrenceTimes','occurrenceMinutes','pinnedOccurrences']);
  let blockId=source?.blockId||null;
  if(source){
    const sameTime=source.occurrence===day&&time===timeValue(wallMinute(source.slot.start));
    if(!sameTime||minutes!==source.slot.minutes){
      moveTimedTaskBlock(task,source.occurrence,blockId,day,[{to:timeMinutes(time),minutes}]);
      if(!blockId&&source.occurrence!==day){
        task.pinnedOccurrences=task.pinnedOccurrences?.filter(key=>key!==source.occurrence);
        if(repeating(task))blockId=task.blocks.at(-1).id;
      }else if(!blockId&&repeating(task)){
        task.occurrenceMinutes={...task.occurrenceMinutes,[day]:minutes};
      }
    }
  }else{
    const block=addTaskBlock(task,day,time,minutes);
    if(repeating(task))block.taskDay=taskDay;
    blockId=block.id;
  }
  setStudyBlockPin(task,blockId,day,true);
  return {undo:capture(),blockId};
}

export function deferredStepLimit(task){
  return Math.max(1,(task.estimate||1441)-1);
}

export function splitDeferredStep(state,task,title,minutes){
  title=title.trim();
  if(!title||title.length>160||!Number.isInteger(minutes)||minutes<1||minutes>deferredStepLimit(task))return null;
  const step=cleanTaskCopy(task,{title,subtasks:false,labels:true,references:false});
  Object.assign(step,{description:'',estimate:minutes,cautiousEstimate:null,minimumUsefulMinutes:null});
  const capture=captureTaskChange(task,['prerequisiteIds']);
  task.prerequisiteIds=[...(task.prerequisiteIds||[]),step.id];
  const index=state.tasks.length;
  state.tasks.push(step);
  return {step,undo:groupScheduleUndos([capture(),captureAddedTask(step,index)])};
}
