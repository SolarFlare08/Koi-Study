import {calendarFocusKey,calendarFocusRecords,calendarTaskBlock,eventOccurrenceDay,moveTimedTaskBlock,setStudyBlockPin,timeMinutes} from './calendar.js';
import {attendanceId} from './event-attendance.js';
import {checkedOffSessions,replaySessions} from './focus-replay.js';
import {dayKey} from './state.js';

const minute=60000;
const dayPattern=/^\d{4}-\d{2}-\d{2}$/;
const timePattern=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
const validDay=day=>typeof day==='string'&&dayPattern.test(day)&&dayKey(new Date(day+'T12:00:00'))===day;
const stamp=at=>Number.isFinite(at)&&Math.abs(at)<=8.64e15;
const validRange=(from,to)=>stamp(from)&&stamp(to)&&to>from;
const modes=['done','skipped','moved','logged'];

export function loadBookingReviews(value){
  if(!Array.isArray(value))return [];
  return [...new Map(value.flatMap(item=>{
    if(typeof item?.id!=='string'||typeof item.title!=='string'||!validDay(item.day)||
      !['task','event'].includes(item.type)||!modes.includes(item.status)||!validRange(item.start,item.end)||
      (item.status!=='skipped'&&!validRange(item.afterStart,item.afterEnd)))return [];
    const {id,title,day,type,status,start,end,afterStart,afterEnd}=item;
    return [[id,{id,title:title.slice(0,500),day,type,status,start,end,afterStart,afterEnd}]];
  })).values()];
}

const bookingReviewKey=(type,key,start,end)=>JSON.stringify([type,key,start,end]);

const skippedCache=new WeakMap();
export function bookingWasSkipped(reviews,task,occurrence,blockId){
  if(!reviews?.length)return false;
  let ids=skippedCache.get(reviews);
  if(!ids){
    ids=new Set(reviews.filter(item=>item.status==='skipped'&&item.type==='task').map(item=>item.id));
    skippedCache.set(reviews,ids);
  }
  const slot=ids.size&&calendarTaskBlock(task,blockId,occurrence);
  return Boolean(slot&&ids.has(bookingReviewKey('task',calendarFocusKey(task.id,occurrence,blockId),+slot.start,+slot.end)));
}

export function unrecordedBookings(state,tasks,blocks,date,now){
  const day=dayKey(date),reviewed=(state.bookingReviews||[]).filter(item=>item.day===day);
  const handled=new Set(reviewed.map(item=>item.id));
  const past=blocks.filter(block=>!block.continues);
  if(!past.length)return {pending:[],reviewed};
  const liveSession=state.timer?.id?replaySessions([],state.timer,+now)[0]:null;
  const focus=calendarFocusRecords(state.history,tasks,liveSession);
  const checkedOff=new Set(checkedOffSessions(state.taskActivity).map(({taskId,calendarBlock})=>
    calendarFocusKey(taskId,calendarBlock.occurrence,calendarBlock.blockId)));
  const attendance=new Set(state.eventAttendance.map(item=>item.id));
  const pending=past.flatMap(block=>{
    const {task,event,occurrence,blockId}=block;
    const slot=task&&calendarTaskBlock(task,blockId,occurrence);
    if(!event&&!slot)return [];
    const start=event?event.start:+slot.start,end=event?Math.max(start+minute,event.end):+slot.end;
    if(end>+now||!validRange(start,end))return [];
    const key=event?attendanceId(event.id,eventOccurrenceDay(event)):calendarFocusKey(task.id,occurrence,blockId);
    const id=bookingReviewKey(event?'event':'task',key,start,end);
    if(handled.has(id)||event&&attendance.has(key)||task&&(focus.has(key)||checkedOff.has(key)))return [];
    return [{id,day,type:event?'event':'task',title:event?.title||task.text,
      start,end,task,event,occurrence,blockId:blockId||null,slot}];
  });
  return {pending:pending.sort((a,b)=>a.start-b.start),reviewed:[...reviewed].sort((a,b)=>a.start-b.start)};
}

export function bookingReviewTime(booking,mode,{date,time,minutes},now){
  if(!modes.includes(mode))return {error:'Choose a review action.'};
  if(mode==='done')return {start:booking.start,end:booking.end};
  if(mode==='skipped')return {};
  if(!validDay(date)||typeof time!=='string'||!timePattern.test(time))return {error:'Enter a valid date and time.'};
  const local=new Date(date+'T'+time),start=+local;
  if(dayKey(local)!==date||local.toTimeString().slice(0,5)!==time)return {error:'That time does not exist on the selected date.'};
  if(mode==='logged'){
    if(!Number.isInteger(minutes)||minutes<1||minutes>10080)return {error:'Enter a duration from 1 minute to 7 days.'};
    const end=start+minutes*minute;
    return end<=+now?{start,end}:{error:'Choose an actual time that has already ended.'};
  }
  if(start<+now)return {error:'Choose an upcoming time to move this booking.'};
  const duration=booking.slot?.minutes;
  if(duration){
    const end=new Date(date+'T00:00');
    end.setMinutes(timeMinutes(time)+duration);
    if(+end<=start)return {error:'Choose a booking that ends after it starts.'};
    return {start,end:+end};
  }
  return {start,end:start+booking.end-booking.start};
}

export function reviewedBooking(booking,status,time){
  const {id,day,type,title,start,end}=booking;
  return {id,day,type,title,status,start,end,afterStart:time.start,afterEnd:time.end};
}

export function manualBookingSession(booking,{start,end},id){
  const {task,occurrence,blockId,slot}=booking;
  const calendarBlock={taskId:task.id,occurrence,blockId,taskDay:slot.taskDay};
  const segment={taskId:task.id,title:task.text,projectId:task.projectId||'',booking:calendarBlock};
  return {id,mode:'focus',outcome:'completed',day:dayKey(new Date(end-1)),finishedAt:end,focusMs:end-start,
    manuallyLogged:true,taskId:task.id,taskTitle:task.text,projectId:task.projectId||'',calendarBlock,
    replay:[{...segment,action:'start',at:start},{...segment,action:'finish',at:end}]};
}

export function moveReviewedBooking(state,booking,timing,makeId){
  const {task,event,occurrence,blockId,slot}=booking;
  const {start,end}=timing,clock=new Date(start),day=dayKey(clock);
  if(task){
    const updated=structuredClone(task);
    moveTimedTaskBlock(updated,occurrence,blockId,day,[{to:clock.getHours()*60+clock.getMinutes(),minutes:slot.minutes}]);
    if(slot.pinned&&day!==occurrence&&!blockId){
      updated.pinnedOccurrences=updated.pinnedOccurrences?.filter(item=>item!==occurrence);
      const linked=task.repeat&&task.repeat!=='none'?updated.blocks.at(-1).id:null;
      setStudyBlockPin(updated,linked,day,true);
    }
    return {tasks:state.tasks.map(item=>item===task?updated:item),calendarEvents:state.calendarEvents};
  }
  const source=state.calendarEvents.find(item=>item.id===event.id);
  if(!source)return null;
  if(!source.manual||!source.repeat||source.repeat==='none'){
    return {tasks:state.tasks,calendarEvents:state.calendarEvents.map(item=>item===source?{...source,start,end}:item)};
  }
  const plannedDay=eventOccurrenceDay(event);
  const {repeat,repeatEvery,repeatBefore,excludedDays,cadenceDate,...base}=source;
  const single={...base,id:'manual:'+makeId(),planSeriesId:source.planSeriesId||source.id,
    planOccurrenceDay:plannedDay,start,end};
  return {tasks:state.tasks,calendarEvents:[...state.calendarEvents.map(item=>item===source?
    {...source,excludedDays:[...(source.excludedDays||[]),plannedDay]}:item),single]};
}
