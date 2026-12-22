import {calendarCycleMs,calendarFocusBudget,calendarRestMs,calendarRhythm,canExtendCalendarTimer,dayKey,durationWords, normalizeSeriesSchedule, optionalCutoffPassed, repeatSettings, taskDroppedOn, taskIntervalRestMs, taskOccursOn, taskPriority, taskScheduleOn, taskStartsLater, taskStatus, unfinishedPrerequisites} from './state.js';

export function calendarRestBands(minutes, offset=0, length=minutes, rhythm){
  const bands=[];
  const cycle=calendarCycleMs(rhythm)/60000;
  for(let cycleStart=0;cycleStart<minutes;cycleStart+=cycle){
    const cycleEnd=Math.min(minutes,cycleStart+cycle);
    const restMinutes=calendarRestMs((cycleEnd-cycleStart)*60000,rhythm)/60000;
    const start=Math.max(offset,cycleEnd-restMinutes);
    const end=Math.min(offset+length,cycleEnd);
    if(end>start)bands.push({start:start-offset,length:end-start});
  }
  return bands;
}
import {deadlineEndMinute,taskDeadlineTime} from './task-deadline.js';
import {unavailableRanges} from './availability.js';
import {replaySessions} from './focus-replay.js';
import {ritualComplete,rituals,scheduledRituals} from './daily-rituals.js';

const minutesPerDay = 24 * 60;
export const defaultBlockMinutes = 60;
export const calendarDragType = 'application/x-yin-task';

export function shiftDay(date, offset) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
}

export function weekDays(date) {
  const monday = shiftDay(date, -((date.getDay() + 6) % 7));
  return Array.from({length: 7}, (_, index) => shiftDay(monday, index));
}

export function timeValue(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function calendarDragRange(anchor,minute,upward){
  const step=15,end=Math.min(1440,Math.max(0,Math.round(minute/step)*step));
  if(upward&&anchor>0)return {start:Math.min(end,anchor-step),end:anchor};
  return {start:anchor,end:Math.max(anchor+step,end)};
}

export function timeLabel(minutes) {
  const hours = Math.floor(minutes / 60) % 24;
  const fraction = minutes % 60;
  return `${hours % 12 || 12}${fraction ? ':' + String(fraction).padStart(2, '0') : ''} ${hours < 12 ? 'AM' : 'PM'}`;
}
const weekdayLabel=new Intl.DateTimeFormat('en-US',{weekday:'short'});
const clockMinute=date=>date.getHours()*60+date.getMinutes();
export function calendarClockLabel(date,minutes,showDay=minutes>=1440){
  const time=timeLabel(minutes);
  return showDay?`${time} ${weekdayLabel.format(shiftDay(date,Math.floor(minutes/1440)))}`:time;
}
export function calendarBookingDragLabel(date,{start,end},kind,rhythm){
  const range=`${timeLabel(start)}–${calendarClockLabel(date,end)}`;
  const total=(end-start)*60000;
  if(kind==='event')return `${range} · ${end-start} min`;
  const focus=calendarFocusBudget(total,rhythm);
  const split=`${durationWords(focus)} focus · ${focus===total?'No break':durationWords(total-focus)+' break'}`;
  return `${range} · ${kind==='create'?'If saved as a task: ':''}${split}`;
}
export function calendarBlockTimeLabel(block,slot=block.event||(block.task&&calendarTaskBlock(block.task,block.blockId,block.occurrence))){
  if(!slot)return `${timeLabel(block.start)}–${timeLabel(block.end)}`;
  const start=new Date(slot.start),end=new Date(slot.end);
  return `${timeLabel(clockMinute(start))}–${calendarClockLabel(end,clockMinute(end),dayKey(start)!==dayKey(end))}`;
}

export function scheduleTask(task, date, start) {
  task.date = date;
  task.time = timeValue(start);
}

export function timeMinutes(time) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

export function calendarEventFromFields(fields, id) {
  const {startDay, endDay, startTime, endTime, allDay} = fields;
  const title = fields.title.trim();
  if (!title) throw new Error('Give the event a title.');
  const localDay = value => {
    const date = new Date(`${value}T00:00:00`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(+date) || dayKey(date) !== value) {
      throw new Error('Choose valid start and end dates.');
    }
    return date;
  };
  localDay(startDay);
  const last = localDay(endDay);
  const event = {id, title, description: fields.description.trim(), manual: true,...(fields.repeat&&fields.repeat!=='none'?repeatSettings(fields.repeat,fields.repeatEvery):{})};
  if (allDay) {
    if (endDay < startDay) throw new Error('The last day can’t be before the first day.');
    return {...event, day: startDay, endDay: dayKey(shiftDay(last, 1))};
  }
  const localTime = (day, time) => {
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error('Choose valid start and end times.');
    const date = new Date(`${day}T${time}:00`);
    if (timeValue(date.getHours() * 60 + date.getMinutes()) !== time) throw new Error('That time is unavailable on this date.');
    return +date;
  };
  const start = localTime(startDay, startTime), end = localTime(endDay, endTime);
  if (end <= start) throw new Error('The end needs to be after the start.');
  return {...event, start, end,...(fields.tentative?{tentative:true}:{}),...calendarPlanningBuffers(fields)};
}

export function calendarEntryOnDay({startDay,endDay,startTime,endTime,allDay},day){
  // Date-only ISO values measure calendar days independent of daylight saving changes.
  const days=(Date.parse(endDay)-Date.parse(startDay))/86400000;
  const span=Number.isInteger(days)&&days>0?days:0;
  const newStart=new Date(`${day}T${startTime}:00`);
  const duration=Date.parse(`${endDay}T${endTime}:00`)-Date.parse(`${startDay}T${startTime}:00`);
  if(!allDay&&duration>0&&timeValue(newStart.getHours()*60+newStart.getMinutes())===startTime){
    const newEnd=new Date(+newStart+duration);
    return {startDay:day,endDay:dayKey(newEnd),endTime:timeValue(newEnd.getHours()*60+newEnd.getMinutes())};
  }
  return {startDay:day,endDay:dayKey(shiftDay(new Date(`${day}T00:00:00`),span)),endTime};
}

export function calendarPlanningBuffers(fields){
  const result={};
  for(const key of ['bufferBefore','bufferAfter']){
    const value=Number(fields[key]||0);
    if(!Number.isInteger(value)||value<0||value>180)throw new Error('Use 0 to 180 minutes for each planning buffer.');
    if(value)result[key]=value;
  }
  return result;
}

export function planningEventRanges(events,date,cooldown=0,releaseFor){
  const first=+shiftDay(date,0),last=+shiftDay(date,1);
  const minute=(timestamp,round)=>{
    const local=new Date(timestamp);
    return round(local.getHours()*60+local.getMinutes()+local.getSeconds()/60+local.getMilliseconds()/60000);
  };
  const duration=value=>Number.isInteger(value)&&value>0&&value<=180?value:0;
  return calendarEventOccurrences(events,date,Math.max(180,cooldown)).flatMap(event=>{
    if(event.day||!Number.isFinite(event.start)||!Number.isFinite(event.end))return [];
    const before=duration(event.bufferBefore),after=duration(event.bufferAfter);
    const start=event.start-Math.max(before,cooldown)*60000;
    const end=Math.max(event.end,event.start+60000)+Math.max(after,cooldown)*60000;
    if(start>=last||end<=first)return [];
    const from=start<=first?0:minute(start,Math.floor);
    const release=releaseFor?.(event);
    return [{title:event.title,start:from,end:end>=last?1440:Math.min(1440,Math.max(from+1,minute(end,Math.ceil))),before,after,
      ...(release?{release}:{})}];
  });
}

export function addTaskBlock(task, date, time, minutes = task.estimate || defaultBlockMinutes) {
  const block = {id: globalThis.crypto.randomUUID(), date, time, minutes};
  (task.blocks ??= []).push(block);
  return block;
}

export function scheduledTaskTime(task,occurrence){
  const time=taskScheduleOn(task,occurrence).time;
  return time ? task.occurrenceTimes?.[occurrence]??time : '';
}
const scheduledTaskMinutes=(task,occurrence)=>task.occurrenceMinutes?.[occurrence]??(taskScheduleOn(task,occurrence).minutes||task.estimate||defaultBlockMinutes);

export function calendarTaskBlock(task,blockId,occurrence){
  if(task.skipped||taskDroppedOn(task,occurrence))return null;
  const date = new Date(`${occurrence}T00:00:00`);
  const entry = blockId
    ? task.blocks?.find(block => block.id === blockId && block.date === occurrence)
    : taskOccursOn(task, date) && task;
  const time=entry&&(blockId?entry.time:scheduledTaskTime(task,occurrence));
  if (!time || entry.taskDay&&task.excludedDays?.includes(entry.taskDay)) return null;
  const minutes = blockId?entry.minutes:scheduledTaskMinutes(task,occurrence);
  const start = new Date(`${occurrence}T${time}`);
  const end = new Date(date);
  end.setMinutes(timeMinutes(time) + minutes);
  const pinned=blockId?entry.pinned===true:task.pinnedOccurrences?.includes(occurrence);
  const tentative=blockId?entry.tentative===true:task.tentativeOccurrences?.includes(occurrence);
  const rhythm=calendarRhythm(blockId?entry.rhythm:task.repeat&&task.repeat!=='none'?task.occurrenceRhythms?.[occurrence]:task.bookingRhythm);
  return {start,end,minutes,taskDay:entry.taskDay||occurrence,...(entry.flexibility?{flexibility:entry.flexibility}:{}),
    ...(pinned?{pinned:true}:{}),...(tentative?{tentative:true}:{}),...(rhythm!=='standard'?{rhythm}:{})};
}

export function setTentativeTaskBooking(task,blockId,occurrence,tentative){
  if(!calendarTaskBlock(task,blockId,occurrence))return false;
  if(blockId){
    task.blocks=task.blocks.map(block=>block.id===blockId?{...block,tentative}:block);
  }else{
    const days=new Set(task.tentativeOccurrences||[]);
    if(tentative)days.add(occurrence);else days.delete(occurrence);
    task.tentativeOccurrences=[...days];
  }
  return true;
}

export function releaseTentativeTaskBooking(task,blockId,occurrence){
  if(!calendarTaskBlock(task,blockId,occurrence)?.tentative)return false;
  if(!setTentativeTaskBooking(task,blockId,occurrence,false))return false;
  if(blockId)task.blocks=task.blocks.filter(block=>block.id!==blockId);
  else if(task.repeat&&task.repeat!=='none')task.occurrenceTimes={...task.occurrenceTimes,[occurrence]:''};
  else task.time='';
  return true;
}

export function setCalendarBookingRhythm(task,blockId,occurrence,value){
  if(!calendarTaskBlock(task,blockId,occurrence))return false;
  const rhythm=calendarRhythm(value);
  if(blockId){
    const block=task.blocks.find(item=>item.id===blockId);
    if(rhythm==='standard')delete block.rhythm;else block.rhythm=rhythm;
  }else if(task.repeat&&task.repeat!=='none'){
    task.occurrenceRhythms={...task.occurrenceRhythms};
    if(rhythm==='standard')delete task.occurrenceRhythms[occurrence];else task.occurrenceRhythms[occurrence]=rhythm;
  }else if(rhythm==='standard')delete task.bookingRhythm;
  else task.bookingRhythm=rhythm;
  return true;
}

export function setStudyBlockPin(task,blockId,occurrence,pinned){
  if(!calendarTaskBlock(task,blockId,occurrence))return false;
  if(blockId){
    task.blocks=task.blocks.map(block=>block.id===blockId?{...block,pinned}:block);
  }else{
    const days=new Set(task.pinnedOccurrences||[]);
    if(pinned)days.add(occurrence);else days.delete(occurrence);
    task.pinnedOccurrences=[...days];
  }
  return true;
}

export function changesPinnedSchedule(before,after){
  return Boolean(before.pinnedOccurrences?.some(day=>{
    const prior=calendarTaskBlock(before,null,day);
    if(!prior)return false;
    const updated=calendarTaskBlock(after,null,day);
    return !updated||+prior.start!==+updated.start||prior.minutes!==updated.minutes;
  }));
}

export function followingTaskSchedule(task,fields,makeId=()=>globalThis.crypto.randomUUID()){
  const rule=normalizeSeriesSchedule(fields);
  if(!rule)return null;
  const start=new Date(`${rule.date}T${rule.time}`);
  if(dayKey(start)!==rule.date||timeValue(clockMinute(start))!==rule.time||
    !taskOccursOn(task,new Date(rule.from+'T12:00:00')))return null;
  const schedules=(task.seriesSchedules||[]).filter(item=>item.from<rule.from);
  const updated={...task,seriesSchedules:[...schedules,rule],blocks:[...(task.blocks||[])],
    occurrenceTimes:{...task.occurrenceTimes},occurrenceMinutes:{...task.occurrenceMinutes},pinnedOccurrences:[...(task.pinnedOccurrences||[])]};
  const exceptionDays=new Set([...Object.keys(updated.occurrenceTimes),...Object.keys(updated.occurrenceMinutes),...updated.pinnedOccurrences]);
  for(const day of exceptionDays){
    if(day<rule.from)continue;
    const previous=calendarTaskBlock(task,null,day);
    if(!previous)continue;
    const time=timeValue(clockMinute(previous.start));
    if(calendarTaskBlock(updated,null,day)){
      updated.occurrenceTimes[day]=time;
      updated.occurrenceMinutes[day]=previous.minutes;
    }else{
      updated.blocks.push({id:makeId(day),date:day,taskDay:day,time,minutes:previous.minutes,
        ...(previous.flexibility?{flexibility:previous.flexibility}:{}),...(previous.pinned?{pinned:true}:{})});
      updated.pinnedOccurrences=updated.pinnedOccurrences.filter(item=>item!==day);
      delete updated.occurrenceTimes[day];
      delete updated.occurrenceMinutes[day];
    }
  }
  return updated;
}

export function eventSeriesRule(event){
  return {date:eventOccurrenceDay(event),repeat:event.repeat,repeatEvery:event.repeatEvery,
    repeatBefore:event.repeatBefore,excludedDays:event.excludedDays,cadenceDate:event.cadenceDate};
}

export function splitFollowingEvent(series,event,from){
  const start=eventOccurrenceDay(event);
  if(!series.repeat||series.repeat==='none'||!taskOccursOn(eventSeriesRule(series),new Date(from+'T00:00:00'))||
    start<from||series.repeatBefore&&start>=series.repeatBefore||
    (!event.repeat||event.repeat==='none')&&series.excludedDays?.includes(start))return null;
  return {
    earlier:{...series,repeatBefore:from,excludedDays:(series.excludedDays||[]).filter(day=>day<from)},
    following:{...event,repeatBefore:series.repeatBefore||'',excludedDays:(series.excludedDays||[]).filter(day=>day>=from)}
  };
}

export function nextSeriesDates(rule,from,count=4){
  const start=taskScheduleOn(rule,from).date;
  const first=new Date((start&&start>from?start:from)+'T12:00:00'),dates=[];
  if(!Number.isFinite(+first))return dates;
  for(let offset=0;offset<=366*6&&dates.length<count;offset++){
    const date=shiftDay(first,offset),day=dayKey(date);
    if(rule.repeatBefore&&day>=rule.repeatBefore)break;
    if(taskOccursOn(rule,date)&&(!taskScheduleOn(rule,day).time||scheduledTaskTime(rule,day)))dates.push(day);
  }
  return dates;
}

export function blockFocusTiming(task, blockId, occurrence, now = Date.now()) {
  const scheduled=calendarTaskBlock(task,blockId,occurrence);
  if(!scheduled)return null;
  const {start,end,minutes}=scheduled;
  return {available: Math.max(0, end - Math.max(start, now)), split: minutes > 60, early: now < start};
}

export function lateBlockStartOptions(state,task,blockId,occurrence,now=Date.now()){
  const slot=calendarTaskBlock(task,blockId,occurrence);
  if(!slot||now<=+slot.start||!openFocusBlock({task,occurrence,taskDay:slot.taskDay}))return null;
  const originalEnd=+slot.end,fullEnd=now+slot.minutes*60000;
  const conflicts=timerExtensionConflicts(state,[[now,Math.max(originalEnd,fullEnd)]],{taskId:task.id,blockId,occurrence});
  const option=endAt=>{
    const available=Math.max(0,endAt-now),focusMs=calendarFocusBudget(available,slot.rhythm);
    return {available,endAt,focusMs,breakMs:available-focusMs,conflicts:conflicts.flatMap(item=>{
      const overlapMs=Math.min(item.end,endAt)-Math.max(item.start,now);
      return overlapMs>0?[{...item,overlapMs}]:[];
    })};
  };
  return {originalEnd,minutes:slot.minutes,rhythm:calendarRhythm(slot.rhythm),end:option(originalEnd),full:option(fullEnd)};
}

export function calendarBlockDurationChange(task,blockId,occurrence,minutes){
  return blockId?{blocks:task.blocks.map(block=>block.id===blockId&&block.date===occurrence?{...block,minutes}:block)}:
    {occurrenceMinutes:{...task.occurrenceMinutes,[occurrence]:minutes}};
}

export function planRunningBlockExtension(state,addMinutes,now=Date.now()){
  const extra=addMinutes*60000,t=state.timer;
  if(!canExtendCalendarTimer(state,extra,now))return null;
  const {taskId,blockId,occurrence}=t.block;
  const task=state.tasks.find(item=>item.id===taskId);
  const slot=task&&calendarTaskBlock(task,blockId,occurrence);
  if(!slot||slot.minutes+addMinutes>minutesPerDay)return null;
  const minutes=slot.minutes+addMinutes;
  const revised=calendarTaskBlock({...task,...calendarBlockDurationChange(task,blockId,occurrence,minutes)},blockId,occurrence);
  const plannedEnd=+slot.end,newPlannedEnd=+revised.end,focusEnd=t.endAt+t.block.left,newFocusEnd=focusEnd+extra;
  const ranges=[[plannedEnd,newPlannedEnd],[focusEnd,newFocusEnd]]
    .filter(([from,to])=>from<to).sort((a,b)=>a[0]-b[0]);
  if(ranges.length===2&&ranges[1][0]<=ranges[0][1]){
    ranges[0][1]=Math.max(ranges[0][1],ranges[1][1]);
    ranges.pop();
  }
  return {timerId:t.id,taskId,blockId,occurrence,minutes,plannedEnd,newPlannedEnd,focusEnd,newFocusEnd,
    conflicts:timerExtensionConflicts(state,ranges,{taskId,blockId,occurrence})};
}

export function timerExtensionConflicts(state,ranges,activeBlock){
  const conflicts=new Map();
  const add=(key,title,start,end,type)=>{
    const overlapMs=ranges.reduce((total,[from,to])=>total+Math.max(0,Math.min(to,end)-Math.max(from,start)),0);
    if(overlapMs)conflicts.set(key,{title,start,end,type,overlapMs});
  };
  const days=new Set(ranges.flatMap(([from,to])=>{
    const result=[];
    for(let day=shiftDay(new Date(from),0);+day<to;day=shiftDay(day,1))result.push(+day);
    return result;
  }));
  for(const date of days){
    const day=new Date(date);
    for(const block of calendarBlocks(state.tasks,day)){
      if(!openFocusBlock(block)||(activeBlock&&block.task.id===activeBlock.taskId&&(block.blockId||null)===(activeBlock.blockId||null)&&block.occurrence===activeBlock.occurrence))continue;
      const item=calendarTaskBlock(block.task,block.blockId,block.occurrence);
      if(item)add(calendarFocusKey(block.task.id,block.occurrence,block.blockId),block.task.text,+item.start,+item.end,'Task block');
    }
    for(const event of calendarEventOccurrences(state.calendarEvents,day,180)){
      if(event.day)continue;
      const end=Math.max(event.end,event.start+60000);
      const key=JSON.stringify([event.id,event.start]);
      add(key,event.title,event.start,end,'Event');
      if(event.bufferBefore)add(key+'-before',event.title,event.start-event.bufferBefore*60000,event.start,'Event buffer');
      if(event.bufferAfter)add(key+'-after',event.title,end,end+event.bufferAfter*60000,'Event buffer');
    }
    if(state.ritualSchedules){
      const dateKey=dayKey(day);
      for(const kind of scheduledRituals(state.ritualSchedules,day,'timed')){
        if(ritualComplete(kind,state.dailyRituals?.[dateKey]?.[kind]))continue;
        const {time,minutes}=state.ritualSchedules[kind],end=new Date(day);
        end.setMinutes(Math.min(1440,timeMinutes(time)+minutes));
        add(`ritual:${kind}:${dateKey}`,rituals[kind].label,+new Date(`${dateKey}T${time}`),+end,'Timed ritual');
      }
    }
  }
  return [...conflicts.values()].sort((a,b)=>a.start-b.start);
}

export function calendarFocusKey(taskId,occurrence,blockId){
  return JSON.stringify([taskId,occurrence,blockId||null]);
}

export function calendarCurrentRange(slot,date,fromMinute=0,toMinute=1440){
  if(!slot)return null;
  const from=shiftDay(date,0),to=shiftDay(date,0);
  from.setMinutes(fromMinute);to.setMinutes(toMinute);
  const start=Math.max(+slot.start,+from),end=Math.min(+slot.end,+to);
  return Number.isFinite(start)&&Number.isFinite(end)&&start<end?{start,end}:null;
}

export function calendarCurrentAt(range,now,status='',live=true){
  return Boolean(range&&live&&!['done','skipped','closed','missed-attendance','ended-early'].includes(status)&&
    now>=range.start&&now<range.end);
}

export function calendarPastAge(range,now){
  if(!range||now<range.end)return '';
  const hours=(now-range.end)/3600000;
  return hours<1?'recent':hours<6?'earlier':'older';
}

export function calendarCurrentAttributes(range,status='',{now=Date.now(),liveId='',pastOnly=false}={}){
  if(!range)return '';
  const safeId=String(liveId).replace(/[&"<>]/g,char=>({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;'}[char]));
  const live=liveId?` data-calendar-current-live="${safeId}"`:'';
  const marker=!pastOnly&&calendarCurrentAt(range,now,status)?' data-calendar-current aria-current="time"':'';
  const age=calendarPastAge(range,now);
  return ` data-calendar-current-from="${range.start}" data-calendar-current-to="${range.end}"${live}${marker}${pastOnly?' data-calendar-past-only':''}${age?` data-calendar-past="${age}"`:''}`;
}

export const blockProgressLabels={done:'Done',focused:'Focused',partial:'Partly done',missed:'Missed',skipped:'Skipped',closed:'Batch closed'};

export function calendarProgressLabel({status,finishedEarly,overrunMs}){
  if(overrunMs){
    const extra=overrunMs<60000?'Under 1 min':`${Math.floor(overrunMs/60000)} min`;
    return `${status==='done'?'Done · ':''}${extra} over`;
  }
  return finishedEarly?'Finished early':blockProgressLabels[status]||'';
}

// Prefer the chosen booking, then the latest started booking or the next upcoming one.
export function taskCheckoffBooking(task,day,now,selection){
  const repeating=task.repeat&&task.repeat!=='none';
  const candidates=selection?[selection]:[
    {occurrence:repeating?day:task.date},
    ...(task.blocks||[]).map(block=>({occurrence:block.date,blockId:block.id}))
  ];
  const slots=candidates.flatMap(({occurrence,blockId})=>{
    const slot=occurrence&&calendarTaskBlock(task,blockId,occurrence);
    if(!slot||(repeating&&slot.taskDay!==day)||+slot.end<=+slot.start)return [];
    return [{occurrence,blockId:blockId||null,from:+slot.start,to:+slot.end}];
  });
  slots.sort((a,b)=>a.from-b.from);
  return slots.findLast(slot=>slot.from<=now)||slots[0];
}

export function calendarFocusBooking(task,at,previous,{includeCompleted=false,end=at}={}){
  const date=new Date(at),day=dayKey(date);
  const bookings=calendarBlocks([task],date).map(({occurrence,blockId})=>{
    const slot=calendarTaskBlock(task,blockId,occurrence);
    return {...slot,occurrence,blockId:blockId||null};
  });
  const eligible=booking=>includeCompleted||openFocusBlock({...booking,task});
  const covering=bookings.filter(slot=>eligible(slot)&&+slot.start<=at&&+slot.end>at);
  if(covering.length)return covering.length===1?covering[0]:null;
  if(previous?.taskId===task.id&&previous.calendarBlock&&previous.finishedAt<=at&&dayKey(new Date(previous.finishedAt))===day){
    const {occurrence,blockId}=previous.calendarBlock;
    const slot=calendarTaskBlock(task,blockId,occurrence);
    if(slot&&eligible({...slot,occurrence})&&+slot.end<=at&&
        !bookings.some(other=>+other.start>+slot.start&&+other.start<=at)){
      return {...slot,occurrence,blockId:blockId||null};
    }
  }
  const overlapping=bookings.filter(slot=>eligible(slot)&&+slot.start<end&&+slot.end>at);
  return overlapping.length===1?overlapping[0]:null;
}

export function calendarFocusRecords(history,tasks=[],liveSession){
  const records=new Map();
  const add=(id,booking,elapsed,segments,session)=>{
    if(!booking||!elapsed)return;
    const key=calendarFocusKey(id,booking.occurrence,booking.blockId);
    const record=records.get(key)||{focusMs:0};
    if(!session.live)record.focusMs+=elapsed;
    for(const {at,end} of segments){
      if(!Number.isFinite(at)||!Number.isFinite(end)||end<=at)continue;
      if(record.startAt===undefined||at<record.startAt){
        record.startAt=at;
        record.estimatedStart=session.estimated;
      }
      record.endAt=Math.max(record.endAt??end,end);
    }
    const foreground=session.events.at(-1);
    if(session.live&&(foreground?.taskId===id||foreground?.pairedTask?.id===id))record.live=true;
    records.set(key,record);
  };
  const byId=new Map(tasks.map(task=>[task.id,task]));
  const sessions=replaySessions(history).filter(session=>session.focusMs>0).sort((a,b)=>a.finishedAt-b.finishedAt);
  if(liveSession?.focusMs>0)sessions.push(liveSession);
  let previous;
  for(const session of sessions){
    const task=byId.get(session.taskId);
    const at=session.replay?.[0]?.at??session.finishedAt-(session.recordedFocusMs??session.focusMs);
    const booking=session.calendarBlock||(task&&Number.isFinite(at)?
      calendarFocusBooking(task,at,previous,{includeCompleted:true,end:session.finishedAt}):null);
    const switched=session.replay?.some(event=>event.action==='switch'||event.action==='pair-finish'&&event.taskId!==session.taskId);
    previous=switched?null:{...session,calendarBlock:booking};
    if(session.focusCorrections?.length){
      for(const segment of session.segments){
        const {taskId,at,end,pairedTask}=segment;
        const destination=byId.get(taskId);
        const matched=segment.booking||(taskId===session.taskId?booking:
          destination&&calendarFocusBooking(destination,at,null,{includeCompleted:true,end}));
        if(matched)add(taskId,matched,end-at,[segment],session);
        if(pairedTask?.occurrence)add(pairedTask.id,pairedTask,end-at,[segment],session);
      }
      continue;
    }
    if(!switched&&!session.replay?.some(event=>event.action==='pair')){
      add(session.taskId,booking,session.focusMs,session.segments,session);
      continue;
    }
    for(const segment of session.segments){
      const {taskId,at,end,pairedTask,booking:segmentBooking}=segment;
      if(segmentBooking||taskId===session.taskId)add(taskId,segmentBooking||booking,end-at,[segment],session);
      if(pairedTask?.occurrence)add(pairedTask.id,pairedTask,end-at,[segment],session);
    }
  }
  return records;
}

export function calendarFocusTotals(history,tasks=[]){
  return new Map([...calendarFocusRecords(history,tasks)].map(([key,record])=>[key,record.focusMs]));
}

export function calendarTimingComparison(slot,record,done){
  if(!slot||!Number.isFinite(record?.startAt))return null;
  function compare(actual,planned,verb){
    const delta=actual-planned,minutes=Math.sign(delta)*Math.round(Math.abs(delta)/60000);
    return {label:minutes?`${verb} ${Math.abs(minutes)} min ${minutes<0?'early':'late'}`:`${verb} on time`,
      direction:minutes<0?'early':minutes>0?'late':'on-time',actual,planned:+planned};
  }
  return {start:compare(record.startAt,slot.start,record.estimatedStart?'Est. start':'Started'),
    end:record.live?null:compare(record.endAt,slot.end,done?'Finished':'Last worked')};
}

export function calendarEarlyFinishes(history,completions){
  const finished=new Map();
  const recorded=new Set(completions.map(({taskId,at})=>JSON.stringify([taskId,at])));
  for(const session of history){
    const {calendarBlock,taskId,finishedAt}=session;
    if(session.mode!=='focus'||session.outcome!=='completed'||!calendarBlock||
      !recorded.has(JSON.stringify([taskId,finishedAt]))||
      !(session.finishedTaskEarly||session.incomplete||session.replay?.at(-1)?.action==='early'))continue;
    finished.set(calendarFocusKey(taskId,calendarBlock.occurrence,calendarBlock.blockId),finishedAt);
  }
  return finished;
}

export function calendarFocusFillMinutes(focusMs,offset,length){
  return Math.min(length,Math.max(0,focusMs/60000-offset));
}

export function calendarBlockProgress(task,blockId,occurrence,totals,now=Date.now(),earlyFinishes){
  const scheduled=calendarTaskBlock(task,blockId,occurrence);
  if(!scheduled)return {status:'',focusMs:0};
  const key=calendarFocusKey(task.id,occurrence,blockId);
  const focusMs=totals.get(key)||0;
  const overrunMs=Math.max(0,focusMs-scheduled.minutes*60000);
  const actual={focusMs,...(overrunMs?{overrunMs}:{})};
  if(task.batchClosedChecklist)return {status:'closed',...actual};
  if(!openFocusBlock({task,occurrence,taskDay:scheduled.taskDay})){
    const finishedEarly=!overrunMs&&earlyFinishes?.get(key)<+scheduled.end;
    return {status:'done',...actual,...(finishedEarly?{finishedEarly}:{})};
  }
  const target=calendarFocusBudget(scheduled.minutes*60000,scheduled.rhythm);
  const status=focusMs>=target?'focused':focusMs>0?'partial':scheduled.end<=now?'missed':'';
  return {status,...actual};
}

// Expand local dates before converting to timestamps so a series keeps its wall-clock time.
export function calendarEventOccurrences(events,date,marginMinutes=0){
  const first=+shiftDay(date,0)-marginMinutes*60000,last=+shiftDay(date,1)+marginMinutes*60000;
  const ordinal=day=>Date.UTC(day.getFullYear(),day.getMonth(),day.getDate())/86400000;
  const onDay=(day,clock)=>new Date(day.getFullYear(),day.getMonth(),day.getDate(),
    clock.getHours(),clock.getMinutes(),clock.getSeconds(),clock.getMilliseconds());
  return events.flatMap(event=>{
    if(event.skippedOccurrence===true)return [];
    if(!event.manual||!event.repeat||event.repeat==='none')return [event];
    const start=event.day?new Date(event.day+'T00:00:00'):new Date(event.start);
    const end=event.day?new Date(event.endDay+'T00:00:00'):new Date(event.end);
    const span=ordinal(end)-ordinal(start);
    if(!Number.isFinite(span)||span<0)return [];
    const rule=eventSeriesRule(event);
    const occurrences=[];
    for(let candidate=new Date(Math.max(+shiftDay(new Date(first),-span),+shiftDay(start,0)));+candidate<last;candidate=shiftDay(candidate,1)){
      if(!taskOccursOn(rule,candidate))continue;
      const endDay=shiftDay(candidate,span);
      const from=event.day?+candidate:+onDay(candidate,start);
      const to=event.day?+endDay:Math.max(+onDay(endDay,end),from+60000);
      if(from>=last||to<=first)continue;
      occurrences.push(event.day?
        {...event,day:dayKey(candidate),endDay:dayKey(endDay)}:
        {...event,start:from,end:to});
    }
    return occurrences;
  });
}

export const eventOccurrenceDay=event=>event.day||dayKey(new Date(event.start));

export function calendarBufferBands(events,date){
  const first=+shiftDay(date,0),last=+shiftDay(date,1);
  const bands=[];
  for(const event of calendarEventOccurrences(events,date,180)){
    if(event.day)continue;
    const end=Math.max(event.end,event.start+60000);
    for(const [edge,minutes,from,to] of [
      ['before',event.bufferBefore,event.start-event.bufferBefore*60000,event.start],
      ['after',event.bufferAfter,end,end+event.bufferAfter*60000]
    ]){
      if(!minutes||from>=last||to<=first)continue;
      const start=from<=first?0:clockMinute(new Date(from));
      const finish=to>=last?1440:Math.max(start+1,clockMinute(new Date(to)));
      bands.push({edge,start,end:finish});
    }
  }
  return bands;
}

export function allDayEvents(events,date){
  const day=dayKey(date);
  return calendarEventOccurrences(events,date).filter(event=>event.day&&event.day<=day&&day<event.endDay);
}

export function calendarBlocks(tasks, date, events=[]) {
  const previous = shiftDay(date, -1);
  const blocks = [];
  const today = dayKey(date);
  const yesterday = dayKey(previous);
  for (const task of tasks) {
    if(task.skipped)continue;
    for (const day of [today,yesterday]) {
      if(taskDroppedOn(task,day))continue;
      const schedules=(task.blocks||[]).filter(entry=>entry.date===day&&(!entry.taskDay||!task.excludedDays?.includes(entry.taskDay)));
      const time=scheduledTaskTime(task,day);
      if(time&&taskOccursOn(task,day===today?date:previous))schedules.push({time,minutes:scheduledTaskMinutes(task,day)});
      for(const entry of schedules){
        const start=timeMinutes(entry.time), end=start+entry.minutes;
        if(day===today)blocks.push({task,blockId:entry.id,taskDay:entry.taskDay,start,end:Math.min(end,minutesPerDay),occurrence:today,continues:false});
        else if(end>minutesPerDay)blocks.push({task,blockId:entry.id,taskDay:entry.taskDay,start:0,end:end-minutesPerDay,occurrence:yesterday,continues:true});
      }
    }
  }
  const dayStart=new Date(date.getFullYear(),date.getMonth(),date.getDate()).getTime();
  const dayEnd=shiftDay(date,1).getTime();
  for(const event of calendarEventOccurrences(events,date)){
    if(event.day||event.start>=dayEnd||Math.max(event.end,event.start+60000)<=dayStart)continue;
    const start=event.start<=dayStart?0:clockMinute(new Date(event.start));
    const end=event.end>=dayEnd?1440:Math.max(start+1,clockMinute(new Date(event.end)));
    blocks.push({event,start,end,continues:event.start<dayStart});
  }
  return layoutBlocks(blocks);
}

export function focusPlanAgendaRange(date,earlier=false){
  const now=clockMinute(date);
  return {now,start:now-(earlier?5:2)*60,end:now+7*60};
}

// A rolling agenda has a single time axis, even when its source days are separate.
export function calendarAgendaWindow(tasks,events,now,start,end){
  const days=[],visible=[],previous=new Map();
  const firstDay=Math.floor(start/minutesPerDay),lastDay=Math.floor((end-1)/minutesPerDay);
  for(let index=firstDay;index<=lastDay;index++){
    const date=shiftDay(now,index),offset=index*minutesPerDay;
    const from=Math.max(0,start-offset),to=Math.min(minutesPerDay,end-offset);
    const day={date,from,to,offset,entries:[]};
    days.push(day);
    for(const block of calendarBlocks(tasks,date,events)){
      const clippedStart=Math.max(block.start,from),clippedEnd=Math.min(block.end,to);
      if(clippedEnd<=clippedStart)continue;
      const key=block.task?calendarFocusKey(block.task.id,block.occurrence,block.blockId):
        JSON.stringify(['event',block.event.id,block.event.start]);
      const entry=previous.get(key),absoluteStart=offset+clippedStart,absoluteEnd=offset+clippedEnd;
      if(block.continues&&entry?.end===absoluteStart){
        entry.end=absoluteEnd;
      }else{
        const item={block,start:absoluteStart,end:absoluteEnd,clipOffset:clippedStart-block.start};
        previous.set(key,item);
        day.entries.push(item);
        visible.push(item);
      }
    }
  }
  layoutBlocks(visible);
  return days;
}

export function openFocusBlock({task,occurrence,taskDay=occurrence}){
  return !task.done&&!task.skipped&&!task.batchClosedChecklist&&!taskDroppedOn(task,occurrence)&&task.completedOn!==taskDay&&!task.completions?.includes(taskDay);
}

export function calendarAllDayTasks(tasks,date,showCompleted){
  const day=dayKey(date);
  return tasks.filter(task=>!task.skipped&&!taskDroppedOn(task,day)&&!taskScheduleOn(task,day).time&&(taskOccursOn(task,date)||!task.date&&task.deadline===day)&&
    (showCompleted||taskStatus(task,date)!=='done'));
}

export function calendarBlockIsVisible(block,showCompleted,hasFocus){
  return Boolean(block.event||block.task?.batchClosedChecklist||showCompleted||openFocusBlock(block)||hasFocus(block));
}

function spacingDays(rule){
  return {daily:1,weekdays:3,weekly:7,monthly:31,yearly:366,interval:rule.repeatEvery||2}[rule.repeat]||0;
}

// Build date windows first so gaps between far-apart bookings never need to be scanned.
export function nextCalendarWorkDay(from,{tasks,events,showCompleted=false,hasFocus=()=>false,rituals=()=>({allDay:false,timed:[]})}){
  const next=shiftDay(from,1);
  const windows=[];
  const parse=key=>new Date(key+'T00:00:00');
  const add=(start,end)=>{
    const first=new Date(Math.max(+start,+next));
    if(+first<+end)windows.push({first,end});
  };
  for(const task of tasks){
    if(task.skipped)continue;
    for(const block of task.blocks||[]){
      if(taskDroppedOn(task,block.date))continue;
      const start=parse(block.date);
      add(start,shiftDay(start,timeMinutes(block.time)+block.minutes>minutesPerDay?2:1));
    }
    if(!task.date&&task.deadline){const day=parse(task.deadline);add(day,shiftDay(day,1));}
    const rules=[task,...(task.seriesSchedules||[])];
    const exceptions=(task.excludedDays?.length||0)+(task.completions?.length||0)+Number(Boolean(task.completedOn))+
      Object.keys(task.occurrenceTimes||{}).length;
    rules.forEach((rule,index)=>{
      if(!rule.date)return;
      const start=parse(rule.date),spacing=spacingDays(rule);
      const base=new Date(Math.max(+start,+next));
      const candidateEnd=spacing?shiftDay(base,spacing*(exceptions+1)+2):shiftDay(start,rule.time?2:1);
      const endKey=[rule.repeatBefore,rules[index+1]?.from,task.optionalDroppedFrom].filter(Boolean).sort()[0];
      // A timed occurrence can continue one day past the end of its rule.
      const end=endKey?new Date(Math.min(+candidateEnd,+shiftDay(parse(endKey),rule.time?1:0))):candidateEnd;
      add(start,end);
    });
  }
  for(const event of events){
    if(event.skippedOccurrence)continue;
    const start=event.day?parse(event.day):shiftDay(new Date(event.start),0);
    const last=event.day?parse(event.endDay):shiftDay(new Date(Math.max(event.end,event.start+60000)-1),1);
    if(!Number.isFinite(+start)||!(+last>+start))continue;
    const spacing=event.manual?spacingDays(event):0;
    if(!spacing){add(start,last);continue;}
    const base=new Date(Math.max(+start,+next));
    const limit=shiftDay(base,spacing*((event.excludedDays?.length||0)+1)+1);
    // Keep the final occurrence's continuation in range if it spans midnight or several days.
    const span=Math.round((+last-+start)/86400000);
    const end=event.repeatBefore?new Date(Math.min(+limit,+shiftDay(parse(event.repeatBefore),Math.max(0,span-1)))):limit;
    add(start,end);
  }
  // Rituals repeat by weekday and are already filtered to the visible calendar.
  for(let offset=0;offset<7;offset++){
    const date=shiftDay(next,offset),items=rituals(date);
    if(items.allDay||items.timed.length){add(date,shiftDay(date,1));break;}
  }
  windows.sort((a,b)=>a.first-b.first);
  let cursor=next;
  for(const {first,end} of windows){
    if(cursor<first)cursor=first;
    for(;cursor<end;cursor=shiftDay(cursor,1)){
      const items=rituals(cursor);
      const blocks=calendarBlocks(tasks,cursor,events).filter(block=>calendarBlockIsVisible(block,showCompleted,hasFocus));
      const timed=[...blocks,...items.timed];
      if(timed.length||items.allDay||allDayEvents(events,cursor).length||calendarAllDayTasks(tasks,cursor,showCompleted).length){
        const minute=timed.length?Math.max(0,Math.min(...timed.map(block=>block.start))-30):8*60;
        return {date:cursor,minute};
      }
    }
  }
  return null;
}

export function focusCalendarBlock(task,date=new Date()){
  return calendarBlocks([task],date).find(openFocusBlock);
}

export const taskReminderHeld=(task,now=Date.now())=>task.reminderHold===true&&task.reminderAt>now;

export function focusTaskHolds(task,day,tasksById,now=Date.now()){
  const holds=[];
  if(taskStartsLater(task,day))holds.push({kind:'start-after',day:task.startAfter});
  if(optionalCutoffPassed(task,day))holds.push({kind:'optional-cutoff'});
  if(taskReminderHeld(task,now))holds.push({kind:'reminder',at:task.reminderAt});
  if(task.snoozedUntil>day)holds.push({kind:'snoozed',day:task.snoozedUntil});
  if(task.waitingFor)holds.push({kind:'waiting',subject:task.waitingFor.subject});
  const prerequisites=unfinishedPrerequisites(task,tasksById);
  if(prerequisites.length)holds.push({kind:'blocked',prerequisites});
  return holds;
}

const optionalOrder=(a,b)=>Number(a.optional===true)-Number(b.optional===true);

export function focusTaskQueue(tasks,date=new Date(),pinnedIds=[],tasksById=new Map(tasks.map(task=>[task.id,task]))){
  const day=dayKey(date);
  const ready=tasks.filter(task=>!task.batchClosedChecklist&&!taskDroppedOn(task,day)&&!focusTaskHolds(task,day,tasksById,+date).length);
  const scheduled=[...new Set(calendarBlocks(ready,date).filter(openFocusBlock).map(block=>block.task))];
  const queued=new Set(scheduled);
  const unscheduled=ready.filter(task=>!queued.has(task)&&taskStatus(task,date)==='todo');
  const automatic=[...scheduled,...unscheduled.sort((a,b)=>optionalOrder(a,b)||taskPriority(a)-taskPriority(b))];
  const rank=new Map(pinnedIds.map((id,index)=>[id,index]));
  return pinnedIds.length?automatic.sort((a,b)=>(rank.get(a.id)??pinnedIds.length)-(rank.get(b.id)??pinnedIds.length)):automatic;
}

export function taskTimeFit(task,available,includeRest=false){
  const estimate=task.estimate||0;
  const capacity=available*60000;
  const rest=minutes=>includeRest&&minutes>60?taskIntervalRestMs(minutes*60000):0;
  const cost=minutes=>minutes*60000+rest(minutes);
  const fit=(minutes,partial)=>({minutes,partial,restMs:rest(minutes),spareMs:capacity-cost(minutes)});
  if(estimate>0&&cost(estimate)<=capacity)return fit(estimate,false);
  const minimum=task.minimumUsefulMinutes;
  if(!minimum||cost(minimum)>capacity)return null;
  let minutes=Math.min(available,estimate||available);
  while(minutes>minimum&&cost(minutes)>capacity)minutes--;
  return fit(minutes,true);
}
export function tasksWithinTime(queue,minutes,energy='',includeRest=false){
  return queue.filter(task=>!energy||task.energy===energy).map(task=>({task,fit:taskTimeFit(task,minutes,includeRest)}))
    .filter(({fit})=>fit).sort((a,b)=>optionalOrder(a.task,b.task)||taskPriority(a.task)-taskPriority(b.task)||Number(a.fit.partial)-Number(b.fit.partial)||b.fit.minutes-a.fit.minutes)
    .slice(0,5).map(({task})=>task);
}

export function calendarFocusWindow(events,buffer,now=new Date()){
  const time=+now;
  for(let offset=0;offset<=7;offset++){
    const day=shiftDay(now,offset),key=dayKey(day);
    const next=calendarEventOccurrences(events,day).filter(event=>!event.day&&Math.max(event.start+1,event.end)>time&&event.start<time+7*86400000&&
      event.start<+shiftDay(day,1)&&(event.start>=+day||key===dayKey(now)))
      .sort((a,b)=>a.start-b.start)[0];
    if(next)return {event:next,ongoing:next.start<=time,minutes:Math.max(0,Math.floor((next.start-time)/60000)-buffer)};
  }
  return null;
}

export function nextCalendarCommitment(tasks,events,now=new Date(),activeBlock=null){
  const entry=nextCalendarEntry(tasks,events,now,activeBlock);
  return entry?{title:entry.title,start:entry.start}:null;
}

export function nextCalendarEntry(tasks,events,now=new Date(),activeBlock=null){
  for(let offset=0;offset<=7;offset++){
    const day=shiftDay(now,offset),dayEnd=+shiftDay(day,1);
    let next=null;
    const consider=entry=>{
      const {start}=entry;
      if(start>now&&start>=day&&start<dayEnd&&(!next||start<next.start))next=entry;
    };
    for(const event of calendarEventOccurrences(events,day)){
      if(!event.day)consider({title:event.title||'Event',start:event.start,end:event.end,event});
    }
    for(const block of calendarBlocks(tasks,day)){
      if(block.continues||!openFocusBlock(block))continue;
      if(activeBlock?.taskId===block.task.id&&activeBlock.occurrence===block.occurrence&&
        (activeBlock.blockId||null)===(block.blockId||null))continue;
      const slot=calendarTaskBlock(block.task,block.blockId,block.occurrence);
      if(slot)consider({title:block.task.text,start:+slot.start,end:+slot.end,taskId:block.task.id,
        blockId:block.blockId||null,occurrence:block.occurrence});
    }
    if(next)return next;
  }
  return null;
}

export function timerCommitmentOverrun(timer,next,buffer=5){
  if(timer.status!=='running'||!next||!Number.isFinite(timer.endAt))return null;
  const end=timer.endAt+(timer.block?.left||0);
  const bufferMinutes=Math.max(buffer,next.event?.bufferBefore||0);
  const cutoff=next.start-bufferMinutes*60000;
  if(end<=cutoff)return null;
  const key=JSON.stringify([next.event?.id||next.taskId,next.blockId,next.start,cutoff,end]);
  return {title:next.title,start:next.start,end,cutoff,key,bufferMinutes};
}

export function focusWindowTasks(queue,minutes){
  return tasksWithinTime(queue,minutes,'',true);
}

const replanStep=15;
const roundUp=minute=>Math.ceil(minute/replanStep)*replanStep;
function openSlots(busy,from,cutoff){
  const slots=[];
  let start=roundUp(from);
  for(const block of busy){
    if(start>=cutoff)break;
    const end=Math.min(block.start,cutoff);
    if(start<end)slots.push({start,end});
    start=Math.max(start,roundUp(block.end));
  }
  if(start<cutoff)slots.push({start,end:cutoff});
  return slots;
}
function tomorrowBusy(tasks,events,date,previous){
  const day=dayKey(date);
  return calendarBlocks(tasks,date,events).filter(block=>(block.event||openFocusBlock(block))&&
    !(previous?.ownsBlock&&previous.day===day&&block.occurrence===day&&block.task?.id===previous.taskId&&block.blockId===previous.blockId));
}
export function withCooldown(blocks,minutes=0){
  return blocks.map(block=>({...block,start:block.start-minutes,end:block.end+minutes}));
}

export function tomorrowFocusSlot(tasks,events,date,minutes,previous,availability=[],cooldown=0){
  const busy=[...withCooldown(tomorrowBusy(tasks,events,date,previous),cooldown),...unavailableRanges(availability,date)].sort((a,b)=>a.start-b.start);
  return openSlots(busy,9*60,minutesPerDay)
    .find(slot=>slot.end-slot.start>=minutes)?.start??null;
}
export function reserveTomorrowFocus(tasks,events,date,{taskId,start,minutes},previous,availability=[]){
  const day=dayKey(date),task=tasks.find(item=>item.id===taskId);
  if(!task||!Number.isInteger(start)||start<0||!Number.isInteger(minutes)||minutes<1||start+minutes>minutesPerDay){
    throw new Error('Choose a task and a focus block that fits within tomorrow.');
  }
  if(taskStartsLater(task,day))throw new Error('This task is not available tomorrow. Choose another task.');
  const blocked=unavailableRanges(availability,date).find(range=>range.start<start+minutes&&range.end>start);
  if(blocked)throw new Error(`That time is unavailable (${blocked.name}). Choose a different time.`);
  const overlaps=tomorrowBusy(tasks,events,date,previous).filter(block=>block.start<start+minutes&&block.end>start);
  const existing=overlaps.find(block=>block.task?.id===taskId&&!block.continues&&block.start===start&&block.end===start+minutes);
  if(overlaps.some(block=>block!==existing))throw new Error('That time overlaps a calendar block. Pick another time.');
  const changes=new Map();
  const ownedTask=previous?.day===day&&previous.ownsBlock&&tasks.find(item=>item.id===previous.taskId);
  const owned=ownedTask?.blocks?.find(block=>block.id===previous.blockId&&block.date===day);
  if(owned)changes.set(ownedTask.id,ownedTask.blocks.filter(block=>block!==owned));
  const block=existing?null:{...(ownedTask===task?owned:null),id:ownedTask===task&&owned?owned.id:globalThis.crypto.randomUUID(),date:day,time:timeValue(start),minutes};
  if(block)changes.set(task.id,[...(changes.get(task.id)||task.blocks||[]),block]);
  return {plan:{day,taskId,blockId:block?.id||existing?.blockId||null,ownsBlock:Boolean(block)},changes};
}
export function splitAcrossTwoSlots(slots,minutes,minimum=replanStep){
  if(minutes<2*minimum)return null;
  for(let index=0;index<slots.length;index++){
    const first=slots[index];
    const firstMinutes=Math.min(first.end-first.start,minutes-minimum);
    if(firstMinutes<minimum)continue;
    const second=slots.slice(index+1).find(slot=>slot.end-slot.start>=minutes-firstMinutes);
    if(second)return [{to:first.start,minutes:firstMinutes},{to:second.start,minutes:minutes-firstMinutes}];
  }
  return null;
}

function replanBlockAlternatives({block,booking,details,day,tomorrow,occupied,busyTomorrow,optionalBookings,from,until,nextFrom,nextUntil,findParts,limits,key}){
  const {task}=block,{minutes,rhythm}=booking;
  const todaySlots=openSlots(occupied,from,until);
  if(todaySlots.some(slot=>slot.end-slot.start>=minutes))return [];
  const choices=[];
  const move=(parts,target=day)=>({...details,day:target,to:parts[0].to,parts});
  const useful=task.minimumUsefulMinutes||0;
  for(const slot of todaySlots){
    const first=Math.floor(Math.min(slot.end-slot.start,minutes-1,Math.max(25,useful*2)));
    if(first<5||calendarFocusBudget(first*60000,rhythm)<useful*60000)continue;
    let length=first;
    while(length>25&&calendarFocusBudget((length-1)*60000,rhythm)>=useful*60000)length--;
    const step=task.subtasks?.find(item=>!item.done)?.text;
    choices.push({kind:'first',move:move([{to:slot.start,minutes:length}]),remaining:minutes-length,...(step?{step}:{})});
    break;
  }
  const todaySplit=splitAcrossTwoSlots(todaySlots,minutes);
  if(todaySplit)choices.push({kind:'split',move:move(todaySplit)});
  else if(nextUntil>nextFrom){
    for(const slot of todaySlots){
      const first=Math.floor(Math.min(slot.end-slot.start,minutes-replanStep));
      if(first<replanStep)continue;
      const remaining=findParts(busyTomorrow,nextFrom,nextUntil,minutes-first);
      if(!remaining)continue;
      choices.push({kind:'split',move:{...move([{to:slot.start,minutes:first}]),continuation:{day:tomorrow,parts:remaining}}});
      break;
    }
  }
  if(!task.optional)for(const {block:optional,booking:slot} of optionalBookings){
    const occupiedSlot=occupied.find(item=>item.task&&key(item)===key(optional));
    if(!occupiedSlot||optionalCutoffPassed(optional.task,tomorrow))continue;
    const parts=findParts(occupied.filter(item=>item!==occupiedSlot),from,until,minutes);
    if(!parts)continue;
    const [earliest,latest]=limits(slot.flexibility);
    const destination=findParts(busyTomorrow,Math.max(9*60,earliest),deadlineEndMinute(optional.task,tomorrow,latest),slot.minutes);
    if(!destination)continue;
    choices.push({kind:'optional',move:move(parts),displaced:{
      taskId:optional.task.id,blockId:optional.blockId||null,title:optional.task.text,from:optional.start,minutes:slot.minutes,
      day:tomorrow,to:destination[0].to,parts:destination
    }});
    break;
  }
  return choices;
}

export function replanToday(tasks,events,now=new Date(),lockedTaskId,options){
  const cutoff=options?.cutoff??minutesPerDay;
  const cooldown=options?.cooldown??0;
  const focus=options?.focus??new Map();
  const day=dayKey(now);
  const nextDate=shiftDay(now,1), tomorrow=dayKey(nextDate);
  const elapsed=now.getHours()*60+now.getMinutes()+now.getSeconds()/60+now.getMilliseconds()/60000;
  const lostMinutes=options?.lostMinutes;
  const lostFrom=Number.isInteger(lostMinutes)&&lostMinutes>0?Math.max(0,Math.floor(elapsed)-lostMinutes):null;
  const blocks=calendarBlocks(tasks,now);
  const key=block=>calendarFocusKey(block.task.id,block.occurrence,block.blockId);
  const releaseTask=block=>{
    const slot=calendarTaskBlock(block.task,block.blockId,block.occurrence);
    if(!slot?.tentative||slot.pinned||slot.flexibility?.mode==='fixed'||+slot.start<+now||
      block.task.id===lockedTaskId||focus.get(key(block)))return null;
    return {taskId:block.task.id,blockId:block.blockId||null,occurrence:block.occurrence,
      title:block.task.text,start:+slot.start,end:+slot.end};
  };
  const releaseEvent=event=>event.tentative&&event.manual&&event.flexibility?.mode!=='fixed'&&event.start>=+now?
    {eventId:event.id,occurrence:eventOccurrenceDay(event),title:event.title,start:event.start,end:event.end}:null;
  const busyFor=(date,taskBlocks)=>[
    ...withCooldown(taskBlocks.filter(openFocusBlock),cooldown).map(block=>{
      const release=options&&releaseTask(block);
      return release?{...block,release}:block;
    }),
    ...planningEventRanges(events,date,cooldown,options?releaseEvent:undefined),
    ...unavailableRanges(options?.availability||[],date)
  ].sort((a,b)=>a.start-b.start);
  const todayRanges=busyFor(now,blocks),tomorrowRanges=options?busyFor(nextDate,calendarBlocks(tasks,nextDate)):[];
  const tentative=[...new Map([...todayRanges.filter(range=>range.end>elapsed&&range.start<cutoff),...tomorrowRanges.filter(range=>range.start<cutoff)]
    .flatMap(({release})=>release?[[JSON.stringify(release),release]]:[])).values()];
  const heldRanges=ranges=>ranges.filter(range=>!options?.releaseTentative||!range.release);
  const busy=heldRanges(todayRanges),busyTomorrow=heldRanges(tomorrowRanges);
  const movable=blocks.filter(block=>!block.task.waitingFor&&!block.continues&&!optionalCutoffPassed(block.task,day)&&
    block.task.id!==lockedTaskId&&openFocusBlock(block)&&!focus.get(key(block))&&!options?.skipped?.(block));
  const missed=movable.filter(block=>lostFrom===null?block.end<=elapsed:block.start<elapsed&&block.end>lostFrom)
    .sort((a,b)=>optionalOrder(a.task,b.task));
  const deferred=new Set();
  const optionalBookings=options?movable.filter(block=>block.task.optional&&block.start>=elapsed&&block.start<cutoff&&
    !taskStartsLater(block.task,tomorrow)&&(!block.task.deadline||block.task.deadline>=tomorrow)).flatMap(block=>{
      const booking=calendarTaskBlock(block.task,block.blockId,block.occurrence);
      const rules=booking?.flexibility;
      return booking&&!booking.tentative&&!booking.pinned&&rules?.mode!=='fixed'&&(rules?.mode!=='flexible'||rules.tomorrow)&&
        block.start+booking.minutes<=minutesPerDay?[{block,booking}]:[];
    }):[];
  const limits=rules=>[rules?.earliest?timeMinutes(rules.earliest):0,
    rules?.latest?Math.min(cutoff,timeMinutes(rules.latest)):cutoff];
  const detailsFor=(block,minutes)=>({taskId:block.task.id,blockId:block.blockId||null,title:block.task.text,
    from:block.start,minutes,...(block.task.optional?{optional:true}:{})});
  const findParts=(occupied,from,until,minutes,split=false)=>{
    const slots=openSlots(occupied,from,until);
    const whole=slots.find(slot=>slot.end-slot.start>=minutes);
    return whole?[{to:whole.start,minutes}]:split?splitAcrossTwoSlots(slots,minutes):null;
  };
  const reserve=(busy,parts)=>{
    busy.push(...withCooldown(parts.map(part=>({start:part.to,end:part.to+part.minutes})),cooldown));
    busy.sort((a,b)=>a.start-b.start);
  };
  const moves=[], unplaced=[], pinned=[], alternatives=[];
  for(const block of missed){
    const {task,blockId}=block;
    const booking=calendarTaskBlock(task,blockId,block.occurrence);
    if(!booking)continue;
    const {minutes,flexibility}=booking;
    const held=taskStartsLater(task,day);
    const details={...detailsFor(block,minutes),...(held?{startAfter:task.startAfter,deadline:task.deadline}:{})};
    if(booking.pinned){pinned.push(details);continue;}
    if(booking.tentative)continue;
    if(flexibility?.mode==='fixed')continue;
    const [earliest,latest]=limits(flexibility);
    const dueToday=taskDeadlineTime(task)?deadlineEndMinute(task,day,latest):latest;
    // Keep other original bookings occupied so applying a subset of the draft stays safe.
    const occupied=lostFrom!==null&&block.end>elapsed?
      busy.filter(item=>!item.task||key(item)!==key(block)):busy;
    const from=Math.max(elapsed,earliest);
    if(options&&!held){
      const available=heldRanges(todayRanges).filter(item=>!item.task||key(item)!==key(block));
      const allowTomorrow=(flexibility?.mode!=='flexible'||flexibility.tomorrow)&&
        !taskStartsLater(task,tomorrow)&&!optionalCutoffPassed(task,tomorrow);
      const choices=replanBlockAlternatives({block,booking,details,day,tomorrow,occupied:available,
        busyTomorrow:heldRanges(tomorrowRanges),optionalBookings,from,until:deadlineEndMinute(task,day,latest),
        nextFrom:Math.max(9*60,earliest),nextUntil:allowTomorrow?deadlineEndMinute(task,tomorrow,latest):0,findParts,limits,key});
      if(choices.length)alternatives.push({title:task.text,from:block.start,minutes,choices});
    }
    let parts=held?null:findParts(occupied,from,dueToday,minutes,Boolean(options));
    let requires=[];
    if(!parts&&!held&&!task.optional&&optionalBookings.length){
      let available=occupied;
      const draftTomorrow=[...busyTomorrow],candidates=[];
      for(const {block:optional,booking} of optionalBookings){
        const id=key(optional);
        const busySlot=available.find(item=>item.task&&key(item)===id);
        if(deferred.has(id)||!busySlot||busySlot.start>=dueToday||busySlot.end<=from)continue;
        const [first,last]=limits(booking.flexibility);
        const destination=findParts(draftTomorrow,Math.max(9*60,first),deadlineEndMinute(optional.task,tomorrow,last),booking.minutes);
        if(!destination)continue;
        available=available.filter(item=>item!==busySlot);
        candidates.push({id,busySlot,move:{...detailsFor(optional,booking.minutes),day:tomorrow,
          to:destination[0].to,parts:destination,releasedMinutes:Math.min(optional.end,cutoff)-optional.start}});
        reserve(draftTomorrow,destination);
        parts=findParts(available,from,dueToday,minutes,true);
        if(!parts)continue;
        // Only include optional moves whose old blocks actually prevent this placement.
        for(const {id,busySlot,move} of candidates){
          if(!parts.some(part=>part.to<busySlot.end&&part.to+part.minutes>busySlot.start))continue;
          moves.push(move);
          requires.push(id);
          deferred.add(id);
          reserve(busyTomorrow,move.parts);
        }
        break;
      }
    }
    let targetDay=day, reserved=busy;
    if(!parts&&options&&!taskStartsLater(task,tomorrow)&&(flexibility?.mode!=='flexible'||flexibility.tomorrow)&&
      (!task.optional||!task.deadline||task.deadline>=tomorrow)){
      parts=findParts(busyTomorrow,Math.max(9*60,earliest),taskDeadlineTime(task)?deadlineEndMinute(task,tomorrow,latest):latest,minutes);
      if(parts){targetDay=tomorrow;reserved=busyTomorrow;}
    }
    if(!parts){unplaced.push(details);continue;}
    moves.push({...details,to:parts[0].to,...(options?{day:targetDay,parts}:{}),...(requires.length?{requires}:{})});
    reserve(reserved,parts);
  }
  const suggestions=moves.sort((a,b)=>Number(Boolean(b.optional))-Number(Boolean(a.optional)));
  if(options?.releaseTentative){
    const markReleases=move=>{
      const ranges=move.day===day?todayRanges:tomorrowRanges;
      const releases=ranges.flatMap(({start,end,release})=>release&&move.parts.some(part=>part.to<end&&part.to+part.minutes>start)?[release]:[]);
      if(releases.length)move.releases=releases;
    };
    for(const move of suggestions)markReleases(move);
    for(const {choices} of alternatives)for(const {move,displaced} of choices){
      markReleases(move);
      if(move.continuation)markReleases(move.continuation);
      if(displaced)markReleases(displaced);
    }
  }
  return {day,moves:suggestions,unplaced,...(alternatives.length?{alternatives}:{}),...(tentative.length?{tentative}:{}),
    ...(pinned.length?{pinned}:{}),...(lostFrom===null?{}:{lostFrom,lostUntil:Math.floor(elapsed)})};
}

export function applyCalendarReplan(task,sourceDay,move){
  const {day,parts,blockId}=move;
  const recurring=task.repeat&&task.repeat!=='none';
  const existing=task.blocks?.find(block=>block.id===blockId);
  const slot=calendarTaskBlock(task,blockId,sourceDay);
  const {rhythm,tentative}=slot||{};
  const taskDay=existing?.taskDay||(recurring?sourceDay:undefined);
  const first=parts[0];
  if(existing){
    Object.assign(existing,{date:day,time:timeValue(first.to),minutes:first.minutes,taskDay});
  }else if(parts.length===1&&!recurring){
    if(tentative)setTentativeTaskBooking(task,null,sourceDay,false);
    scheduleTask(task,day,first.to);
    task.occurrenceTimes={};
    if(tentative)setTentativeTaskBooking(task,null,day,true);
    return;
  }else if(parts.length===1&&day===sourceDay){
    task.occurrenceTimes={...task.occurrenceTimes,[sourceDay]:timeValue(first.to)};
    return;
  }else{
    if(tentative)setTentativeTaskBooking(task,null,sourceDay,false);
    task.occurrenceTimes={...task.occurrenceTimes,[sourceDay]:''};
  }
  for(const part of existing?parts.slice(1):parts){
    const block=addTaskBlock(task,day,timeValue(part.to),part.minutes);
    if(taskDay)block.taskDay=taskDay;
    if(rhythm)block.rhythm=rhythm;
    if(tentative)block.tentative=true;
    const flexibility=existing?.flexibility||task.flexibility;
    if(flexibility)block.flexibility=flexibility;
  }
}

export function moveTimedTaskBlock(task,occurrence,blockId,date,parts){
  if(blockId||task.repeat&&task.repeat!=='none'){
    applyCalendarReplan(task,occurrence,{day:date,blockId,parts});
    return;
  }
  const [first,...extra]=parts;
  // Keep the first part on the task's primary schedule so its date moves too.
  applyCalendarReplan(task,occurrence,{day:date,blockId,parts:[first]});
  task.occurrenceMinutes={...task.occurrenceMinutes};
  delete task.occurrenceMinutes[occurrence];
  task.occurrenceMinutes[date]=first.minutes;
  for(const part of extra){
    const block=addTaskBlock(task,date,timeValue(part.to),part.minutes);
    if(task.bookingRhythm)block.rhythm=task.bookingRhythm;
    if(task.tentativeOccurrences?.includes(date))block.tentative=true;
    if(task.flexibility)block.flexibility=task.flexibility;
  }
}

export function applyReplanAlternative(task,sourceDay,move){
  const {continuation,blockId,day,parts}=move;
  const booking=calendarTaskBlock(task,blockId,sourceDay);
  moveTimedTaskBlock(task,sourceDay,blockId,day,parts);
  if(!blockId&&task.repeat&&task.repeat!=='none'&&parts.length===1){
    task.occurrenceMinutes={...task.occurrenceMinutes,[day]:parts[0].minutes};
  }
  if(continuation)for(const part of continuation.parts){
    const block=addTaskBlock(task,continuation.day,timeValue(part.to),part.minutes);
    if(task.repeat&&task.repeat!=='none')block.taskDay=booking.taskDay;
    if(booking.rhythm)block.rhythm=booking.rhythm;
    if(booking.flexibility)block.flexibility=booking.flexibility;
  }
}

export function layoutBlocks(blocks) {
  blocks.sort((a, b) => a.start - b.start || b.end - a.end);
  let group = [];
  let laneEnds = [];
  let groupEnd = 0;
  function finishGroup() {
    for (const block of group) block.lanes = laneEnds.length;
    group = [];
    laneEnds = [];
    groupEnd = 0;
  }
  for (const [index,block] of blocks.entries()) {
    block.overlapping=block.start<groupEnd||Boolean(blocks[index+1]?.start<block.end);
    if (block.start >= groupEnd) finishGroup();
    const free = laneEnds.findIndex(end => end <= block.start);
    block.lane = free === -1 ? laneEnds.length : free;
    laneEnds[block.lane] = block.end;
    groupEnd = Math.max(groupEnd, block.end);
    group.push(block);
  }
  finishGroup();
  return blocks;
}

export function overlappingBlockGroups(blocks){
  const groups=new Map();
  const ordered=[...blocks].sort((a,b)=>a.start-b.start||b.end-a.end);
  let first=0,end=-Infinity;
  for(let index=0;index<=ordered.length;index++){
    const block=ordered[index];
    if(!block||block.start>=end){
      if(index-first>1){
        for(let member=first;member<index;member++)groups.set(ordered[member],first);
      }
      first=index;
      end=-Infinity;
    }
    if(block)end=Math.max(end,block.end);
  }
  return groups;
}
