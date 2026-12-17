import {addTaskBlock, allDayEvents, calendarBlocks, calendarBlockDurationChange, calendarFocusKey, calendarTaskBlock, focusTaskHolds, focusTaskQueue, nextCalendarEntry, openFocusBlock, planningEventRanges, shiftDay, taskTimeFit, timeMinutes, timeValue, withCooldown} from './calendar.js';
import {dayKey,remaining,taskEstimateOn,taskOccursOn,taskPriority,taskStartsLater,taskStatus,unfinishedPrerequisites} from './state.js';
import {scheduledRituals} from './daily-rituals.js';
import {unavailableRanges} from './availability.js';
import {correctedFocusBy,replaySessions} from './focus-replay.js';
import {taskPlanningDeadlines,validCautiousEstimate} from './project-planning.js';
import {deadlineEndMinute,deadlinePassed,taskDeadlineAt,taskDeadlineTime} from './task-deadline.js';
import {reviewDayCapacity} from './day-capacity.js';

const dayMinutes = 24 * 60;
const minuteMs = 60_000;
const workdayStart = 9 * 60;
const focusBlockMinutes = 50;

function occupiedMinutes(ranges, from, to) {
  if (from >= to) return 0;
  let cursor = from;
  let minutes = 0;
  for (const range of [...ranges].sort((a, b) => a.start - b.start)) {
    const end = Math.min(to, range.end);
    const start = Math.max(cursor, range.start);
    if (end <= start) continue;
    minutes += end - start;
    cursor = end;
  }
  return minutes;
}

function commitments(tasks, events, date, replacing) {
  return calendarBlocks(tasks, date, events).filter(block => {
    if (block.event) return true;
    if (!openFocusBlock(block)) return false;
    return !replacing || block.task.id !== replacing.taskId ||
      (block.blockId || null) !== replacing.blockId ||
      Boolean(replacing.occurrence&&block.occurrence!==replacing.occurrence);
  });
}

function minuteOfDay(date) {
  return date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60 + date.getMilliseconds() / minuteMs;
}

export function scheduleImpact(tasks, events, {date, start, minutes, replacing}, now, cutoff) {
  const day = new Date(`${date}T00:00:00`);
  if (!Number.isFinite(+day) || dayKey(day) !== date ||
      !Number.isInteger(start) || start < 0 || start >= dayMinutes ||
      !Number.isInteger(minutes) || minutes < 1 || minutes > dayMinutes) return null;
  const isToday = date === dayKey(now);
  const from = isToday ? Math.ceil(minuteOfDay(now)) : workdayStart;
  const proposal = {start, end: Math.min(start + minutes, dayMinutes)};
  const busy = commitments(tasks, events, day, replacing);
  const freeBefore = Math.max(0, cutoff - from) - occupiedMinutes(busy, from, cutoff);
  const freeAfter = Math.max(0, cutoff - from) - occupiedMinutes([...busy, proposal], from, cutoff);
  const overlaps = [];
  function addOverlaps(ranges, window, day) {
    for (const block of ranges) {
      const start = Math.max(window.start, block.start);
      const end = Math.min(window.end, block.end);
      if (end > start) overlaps.push({title: block.event ? block.event.title : block.task.text, date: day, start, end});
    }
  }
  addOverlaps(busy, proposal, date);
  if (start + minutes > dayMinutes) {
    const next = shiftDay(day, 1);
    addOverlaps(commitments(tasks, events, next, replacing), {start: 0, end: start + minutes - dayMinutes}, dayKey(next));
  }
  return {isToday, freeAfter, usesFreeMinutes: freeBefore - freeAfter, overlaps};
}

function freeRanges(busy, from, to) {
  const ranges = [];
  let cursor = from;
  for (const block of busy) {
    if (cursor >= to || block.start >= to) break;
    if (block.start > cursor) ranges.push({start: cursor, end: block.start});
    cursor = Math.max(cursor, block.end);
  }
  if (cursor < to) ranges.push({start: cursor, end: to});
  return ranges;
}

export function afternoonReflow({day,from,delay,tasks,events,availability=[],rituals=[],focus=new Map(),
  locked,protectedBlock,cutoff=dayMinutes,cooldown=0},now=new Date()){
  const date=new Date(`${day}T00:00:00`);
  if(!Number.isFinite(+date)||dayKey(date)!==day||day<dayKey(now))return {error:'Choose today or a future date.'};
  if(!Number.isInteger(from)||from<0||from>=dayMinutes||!Number.isInteger(delay)||delay<1||delay>180)
    return {error:'Enter the original end time and a delay from 1 to 180 minutes.'};
  const delayedEnd=from+delay;
  if(delayedEnd>dayMinutes)return {error:'The delay must end on the selected day.'};
  const allDay=allDayEvents(events,date);
  if(allDay.length)return {error:`This day is reserved by an all-day event: ${allDay[0].title}.`};

  const currentMinute=day===dayKey(now)?Math.ceil(minuteOfDay(now)):0;
  const fixed=[...unavailableRanges(availability,date),...rituals];
  const busy=[...fixed];
  const candidates=[],flexibleEvents=new Set();
  for(const block of commitments(tasks,events,date)){
    const {task,event,start,end,blockId,occurrence}=block;
    const minutes=end-start;
    const title=event?.title||task.text;
    const range={title,start,end};
    if(event){
      const flexible=event.manual&&(!event.repeat||event.repeat==='none')&&event.flexibility?.mode==='flexible'&&
        !block.continues&&event.end<=+shiftDay(date,1)&&start>=Math.max(currentMinute,from)&&(event.end-event.start)===minutes*minuteMs;
      if(flexible){
        flexibleEvents.add(event.id);
        candidates.push({...range,eventId:event.id,minimum:minutes,policy:event.flexibility,
          before:Math.max(cooldown,event.bufferBefore||0),after:Math.max(cooldown,event.bufferAfter||0)});
      }else fixed.push(range);
      continue;
    }
    const booking=calendarTaskBlock(task,blockId,occurrence);
    const reserved=protectedBlock?.taskId===task.id&&protectedBlock.blockId===(blockId||null)&&protectedBlock.day===day;
    const worked=focus.get(calendarFocusKey(task.id,occurrence,blockId));
    if(block.continues||occurrence!==day||booking?.minutes!==minutes||booking.pinned||booking.flexibility?.mode==='fixed'||
      reserved||worked||task.id===locked||start<from){
      fixed.push(range);
      busy.push(...withCooldown([range],cooldown));
    }else candidates.push({...range,taskId:task.id,blockId:blockId||null,occurrence,policy:booking.flexibility,
      minimum:Math.min(minutes,Math.max(15,task.minimumUsefulMinutes||0)),before:cooldown,after:cooldown});
  }
  busy.push(...planningEventRanges(events.filter(event=>!flexibleEvents.has(event.id)),date,cooldown));
  const conflicts=fixed.flatMap(block=>{
    const start=Math.max(from,block.start),end=Math.min(delayedEnd,block.end);
    return end>start?[{title:block.title||block.name||'Unavailable time',start,end}]:[];
  });
  const padded=block=>({start:block.start-block.before,end:block.end+block.after});
  // Reserve the original slots of unplaced blocks, then recalculate around them.
  const unplaced=new Set();
  let moves;
  for(;;){
    const occupied=[...busy,...[...unplaced].map(padded)].sort((a,b)=>a.start-b.start);
    let cursor=delayedEnd, retry=false;
    moves=[];
    for(const block of candidates){
      if(unplaced.has(block))continue;
      if(block.start-block.before>=cursor)break;
      const length=block.end-block.start;
      const earliest=block.policy?.earliest?timeMinutes(block.policy.earliest):0;
      const latest=block.policy?.latest?timeMinutes(block.policy.latest):dayMinutes;
      const windows=freeRanges(occupied,Math.max(cursor,currentMinute,block.start-block.before),cutoff);
      const slot=windows.map(range=>{
        const to=Math.ceil(Math.max(range.start+block.before,earliest));
        return {to,minutes:Math.min(length,Math.floor(Math.min(range.end-block.after,latest)-to))};
      }).find(slot=>slot.minutes>=block.minimum);
      if(!slot){unplaced.add(block);retry=true;break;}
      const {title,taskId,eventId,blockId,occurrence,start,end}=block;
      moves.push({title,taskId,eventId,blockId,occurrence,start,end,...slot});
      cursor=slot.to+slot.minutes+block.after;
    }
    if(!retry)break;
  }
  return {delayedEnd,cutoff,moves,conflicts,unplaced:[...unplaced].map(({title,start,end})=>({title,start,end}))};
}

export function agendaGaps(tasks,events,availability,date,cutoff,cooldown,from=workdayStart,replacing){
  if(allDayEvents(events,date).length)return [];
  const busy=[...withCooldown(commitments(tasks,[],date,replacing),cooldown),...planningEventRanges(events,date,cooldown),
    ...unavailableRanges(availability,date)];
  for(const offset of [-1,1]){
    if(!cooldown||!(offset<0?from<cooldown:cutoff>dayMinutes-cooldown))continue;
    const adjacent=withCooldown(commitments(tasks,[],shiftDay(date,offset),replacing),cooldown);
    for(const {start,end} of adjacent){
      const range={start:start+offset*dayMinutes,end:end+offset*dayMinutes};
      if(range.start<cutoff&&range.end>from)busy.push(range);
    }
  }
  busy.sort((a,b)=>a.start-b.start);
  return freeRanges(busy,from,cutoff);
}

export function calendarMoveComparison(before,after,now,{availability=[],ritualSchedules,cutoff=dayMinutes,cooldown=0}={}){
  return [0,1].map(offset=>{
    const date=shiftDay(now,offset),day=dayKey(date);
    const from=offset?workdayStart:Math.ceil(minuteOfDay(now));
    const rituals=ritualSchedules?scheduledRituals(ritualSchedules,date,'timed').map(kind=>{
      const {time,minutes}=ritualSchedules[kind],start=+new Date(day+'T'+time);
      return {id:'ritual:'+kind,title:kind,start,end:start+minutes*minuteMs};
    }):[];
    const events=[...after.events,...rituals];
    const booked=schedule=>occupiedMinutes(calendarBlocks(schedule.tasks,date,[...schedule.events,...rituals]),0,dayMinutes);
    const deadlines=after.tasks.filter(task=>task.deadline===day&&taskStatus(task,date)!=='done'&&!task.skipped&&!task.batchClosedChecklist)
      .sort((a,b)=>taskDeadlineAt(a)-taskDeadlineAt(b)||a.text.localeCompare(b.text))
      .map(({id,text,deadlineTime})=>({id,text,deadlineTime:deadlineEndMinute({deadline:day,deadlineTime},day)}));
    return {day,bookedBefore:booked(before),bookedAfter:booked(after),allDay:allDayEvents(events,date).length,deadlines,
      gaps:agendaGaps(after.tasks,events,availability,date,cutoff,cooldown,from)};
  });
}

// Compare the current calendar with the proposed one, so an edited block can free
// up a different opening even while it takes the original candidate's slot.
export function displacedDeadlineWork(state,before,after,now=new Date(),ignoreTaskIds=[]){
  const today=dayKey(now),last=dayKey(shiftDay(now,6));
  const cutoff=timeMinutes(state.replanCutoff)||dayMinutes;
  const byId=new Map(state.tasks.map(task=>[task.id,task]));
  const afterById=new Map(after.tasks.map(task=>[task.id,task]));
  const days=new Map();
  function gaps(day){
    const key=dayKey(day);
    if(!days.has(key)){
      const from=key===today?Math.max(workdayStart,Math.ceil(minuteOfDay(now))):workdayStart;
      const rituals=scheduledRituals(state.ritualSchedules,day,'timed').map(kind=>{
        const {time,minutes}=state.ritualSchedules[kind],start=+new Date(key+'T'+time);
        return {id:'ritual:'+kind,title:kind,start,end:start+minutes*minuteMs};
      });
      days.set(key,[before,after].map(({tasks,events,replacing})=>
        agendaGaps(tasks,[...events,...rituals],state.availability,day,cutoff,state.planningCooldown,from,replacing)));
    }
    return days.get(key);
  }
  return before.tasks.flatMap(task=>{
    if(ignoreTaskIds.includes(task.id)||!task.deadline||task.deadline<today||task.deadline>last||deadlinePassed(task,now)||
      task.done||task.skipped||task.waitingFor||!(task.estimate>0)||unfinishedPrerequisites(task,byId).length)return [];
    const updated=afterById.get(task.id);
    if(!updated)return [];
    const due=new Date(task.deadline+'T00:00'),through=taskDeadlineAt(task);
    const recurring=task.repeat&&task.repeat!=='none';
    let occurrence=null;
    if(recurring){
      for(let day=due;dayKey(day)>=today;day=shiftDay(day,-1)){
        if(taskStatus(task,day)==='todo'){occurrence=dayKey(day);break;}
      }
      if(!occurrence)return [];
    }
    const work=task.estimate*minuteMs-focusSpentOnTask(task,state.history,+now,occurrence);
    const minutesLeft=item=>Math.ceil(Math.max(0,work-bookedTaskTime(item,now,through,occurrence))/minuteMs);
    const priorMinutes=minutesLeft(task),minutes=updated===task?priorMinutes:minutesLeft(updated);
    if(!priorMinutes||!minutes)return [];
    let lost=null;
    for(let date=shiftDay(now,0);date<=due;date=shiftDay(date,1)){
      const day=dayKey(date);
      if(taskStartsLater(task,day)||task.snoozedUntil>day||taskStatus(task,date)==='skipped')continue;
      const end=deadlineEndMinute(task,day,cutoff);
      const [prior,next]=gaps(date);
      const fits=(range,length)=>Math.min(range.end,end)-range.start>=length;
      if(next.some(range=>fits(range,minutes)))return [];
      const slot=!lost&&prior.find(range=>fits(range,priorMinutes));
      if(slot)lost={date:day,start:slot.start,end:Math.min(slot.end,end)};
    }
    return lost?[{task,minutes,lost}]:[];
  }).sort((a,b)=>taskDeadlineAt(a.task)-taskDeadlineAt(b.task)||a.task.text.localeCompare(b.task.text));
}

export function morningFallbackPlan(state,tasks,date,main,minutes,fallbackMinutes,now=new Date(),daysAhead=7){
  const day=dayKey(date),today=dayKey(now);
  const cutoff=timeMinutes(state.replanCutoff)||dayMinutes;
  const tasksById=new Map(state.tasks.map(task=>[task.id,task]));
  let first=null,next=null,mainBeforeFirst=false;
  for(let offset=0;offset<=daysAhead&&!next;offset++){
    const current=shiftDay(date,offset),key=dayKey(current);
    const from=Math.max(workdayStart,key===today?Math.ceil(minuteOfDay(now)):0);
    if(key<today||from>=cutoff)continue;
    const rituals=scheduledRituals(state.ritualSchedules,current,'timed').map(kind=>{
      const {time,minutes}=state.ritualSchedules[kind],start=+new Date(key+'T'+time);
      return {id:kind,title:kind,start,end:start+minutes*minuteMs};
    });
    const events=[...state.calendarEvents,...rituals];
    const gaps=replacing=>agendaGaps(tasks,events,state.availability,current,cutoff,state.planningCooldown,from,replacing);
    const openings=gaps();
    if(offset===0&&openings.length)first={day,...openings[0]};
    if(!main||focusTaskHolds(main,key,tasksById,+new Date(key+'T'+timeValue(from))).length||
      main.repeat&&main.repeat!=='none'&&taskStatus(main,current)!=='todo')continue;
    const end=taskDeadlineTime(main)?deadlineEndMinute(main,key,cutoff):cutoff;
    const open=openings.find(slot=>Math.min(slot.end,end)-slot.start>=minutes);
    const booked=calendarBlocks([main],current).find(block=>{
      if(block.continues||block.start<from||block.start+minutes>end||block.end-block.start<minutes||!openFocusBlock(block))return false;
      const replacing={taskId:main.id,blockId:block.blockId||null,occurrence:block.occurrence};
      return gaps(replacing).some(slot=>slot.start<=block.start&&slot.end>=block.start+minutes);
    });
    if(booked&&(!open||booked.start<=open.start)){
      next={day:key,start:booked.start,end:booked.start+minutes,booked:true};
      mainBeforeFirst=offset===0&&(!first||booked.start<=first.start);
    }else if(open)next={day:key,start:open.start,end:open.start+minutes};
  }
  const short=!mainBeforeFirst&&(!first||first.end-first.start<minutes);
  return {day,first,next,short,fallbackFits:Boolean(short&&first&&fallbackMinutes>0&&fallbackMinutes<=first.end-first.start)};
}

export function focusPlanGaps(blocks,days,{tasks,events,availability,cooldown}){
  if(blocks.length<2)return [];
  const from=blocks[0].at,to=blocks.at(-1).at;
  const between=freeRanges(blocks.map(({at,end})=>({start:at,end})),from,to);
  const gaps=[];
  for(const {date,offset,from:dayStart,to:dayEnd} of days){
    const start=Math.max(dayStart,from-offset),end=Math.min(dayEnd,to-offset);
    if(start>=end)continue;
    const free=agendaGaps(tasks,events,availability,date,end,cooldown,start);
    for(const range of free){
      for(const gap of between){
        const start=Math.max(gap.start,range.start+offset),end=Math.min(gap.end,range.end+offset);
        if(start>=end)continue;
        const previous=gaps.at(-1);
        if(previous?.end===start)previous.end=end;
        else gaps.push({start,end});
      }
    }
  }
  return gaps;
}

export function breakReturnWindow(tasks,events,availability,now,reclaimedUntil,{buffer=0,cooldown=0,replacing}={}){
  const from=minuteOfDay(now);
  const next=nextCalendarEntry(tasks,events,now,replacing);
  const today=next&&dayKey(new Date(next.start))===dayKey(now);
  const until=today?Math.min(dayMinutes,from+(next.start-now)/minuteMs-Math.max(buffer,next.event?.bufferBefore||0)):
    Math.min(dayMinutes,from+(reclaimedUntil-now)/minuteMs);
  if(until<=from)return {minutes:0,next:today?next:null};
  const gap=agendaGaps(tasks,events,availability,now,until,cooldown,from,replacing)[0];
  return {minutes:gap?.start===from?Math.floor(gap.end-from):0,next:today?next:null};
}

export function reminderBookingWindows(state,tasks,task,date,now=new Date()){
  const timer=state.timer,live=timer.status==='running'||timer.status==='paused';
  const readyAt=new Date(+now+(live?remaining(state,+now):0)),day=dayKey(date);
  if(day<dayKey(readyAt)||task.repeat&&task.repeat!=='none'&&(!taskOccursOn(task,date)||taskStatus(task,date)==='done'))return [];
  const from=day===dayKey(readyAt)?Math.max(workdayStart,Math.ceil(minuteOfDay(readyAt))):workdayStart;
  const cutoff=deadlineEndMinute(task,day,timeMinutes(state.replanCutoff)||dayMinutes);
  if(from>=cutoff)return [];
  const rituals=scheduledRituals(state.ritualSchedules,date,'timed').map(kind=>{
    const {time,minutes}=state.ritualSchedules[kind],start=+new Date(day+'T'+time);
    return {id:`ritual:${kind}`,title:kind,start,end:start+minutes*minuteMs};
  });
  return agendaGaps(tasks,[...state.calendarEvents,...rituals],state.availability,date,cutoff,state.planningCooldown,from);
}

export function nextGapForBlock(tasks,events,availability,source,minutes,now,cutoff,cooldown,{earliest=0,latest=cutoff,through,task}={}){
  const fromToday=Math.max(workdayStart,Math.ceil(minuteOfDay(now)));
  for(let offset=0;offset<=7;offset++){
    const date=shiftDay(now,offset),day=dayKey(date);
    if(through&&day>through)break;
    const end=task?deadlineEndMinute(task,day,Math.min(cutoff,latest)):Math.min(cutoff,latest);
    const ranges=agendaGaps(tasks,events,availability,date,end,cooldown,Math.max(earliest,offset?workdayStart:fromToday),source);
    for(const range of ranges){
      for(let start=range.start;start+minutes<=range.end;start++){
        const time=new Date(day+'T'+timeValue(start));
        if(minuteOfDay(time)===start)return {date:day,start};
      }
    }
  }
  return null;
}

function openBooking(block){
  return {...block,blockId:block.blockId||null,slot:calendarTaskBlock(block.task,block.blockId,block.occurrence)};
}

export function displacedFocusPlan(state,tasks,target,now=new Date()){
  const at=+now,day=dayKey(now);
  const activeId=state.timer.block?.taskId||state.timer.replay?.at(-1)?.taskId||state.timer.taskSnapshot?.id;
  const covering=calendarBlocks(tasks,now).filter(openFocusBlock).map(openBooking)
    .filter(({slot})=>+slot.start<=at&&at<+slot.end);
  const booked=covering.find(({task})=>task.id===activeId);
  if(booked?.task===target||!booked&&covering.some(({task})=>task===target))return null;
  const source=booked||covering[0];
  if(!source)return null;
  const {slot}=source,end=+slot.end;
  const startAt=Math.ceil(at/minuteMs)*minuteMs,start=minuteOfDay(new Date(startAt));
  const minutes=Math.max(0,Math.floor((end-startAt)/minuteMs));
  const elapsed=slot.minutes-minutes;
  const targetBookings=Array.from({length:8},(_,offset)=>shiftDay(now,offset)).flatMap(date=>
    calendarBlocks([target],date).filter(openFocusBlock).map(openBooking));
  const targetOverlap=targetBookings.some(({slot})=>+slot.start<end&&+slot.end>startAt);
  const movable=minutes>0&&!targetOverlap&&!slot.pinned&&slot.flexibility?.mode!=='fixed'&&
    end-+slot.start===slot.minutes*minuteMs&&dayKey(new Date(startAt))===day;
  const plan={source,target,day,start,minutes,elapsed,end,swap:null,opening:null};
  if(!movable){
    plan.reason=slot.pinned||slot.flexibility?.mode==='fixed'?'The booked block is protected.':
      targetOverlap?'The selected task already has overlapping booked time.':'There is no full minute left to reassign.';
    return plan;
  }

  const policy=slot.flexibility;
  const earliest=policy?.earliest?timeMinutes(policy.earliest):0;
  const latest=policy?.latest?timeMinutes(policy.latest):dayMinutes;
  const through=policy?.mode==='flexible'&&!policy.tomorrow?day:undefined;
  const accepts=(date,minute)=>minute>=earliest&&minute+minutes<=deadlineEndMinute(source.task,date,latest)&&(!through||date<=through);
  const ritualEvents=Array.from({length:9},(_,offset)=>shiftDay(now,offset)).flatMap(date=>
    scheduledRituals(state.ritualSchedules,date,'timed').map(kind=>{
      const {time,minutes}=state.ritualSchedules[kind],start=+new Date(dayKey(date)+'T'+time);
      return {id:kind,title:kind,start,end:start+minutes*minuteMs};
    }));
  const events=[...state.calendarEvents,...ritualEvents];
  const other=targetBookings.find(({slot})=>+slot.start>=end);
  plan.targetDay=taskOccursOn(target,now)?day:other?.slot.taskDay||day;
  if(!other)plan.swap={other:null};
  else if(!other.slot.pinned&&other.slot.flexibility?.mode!=='fixed'&&other.slot.minutes>=minutes&&
    accepts(other.occurrence,minuteOfDay(other.slot.start))){
    const replacement={taskId:target.id,blockId:other.blockId,occurrence:other.occurrence};
    const minute=minuteOfDay(other.slot.start),date=shiftDay(other.slot.start,0);
    if(agendaGaps(tasks,events,state.availability,date,Math.min(dayMinutes,minute+minutes),
      state.planningCooldown,minute,replacement).some(gap=>gap.start===minute&&gap.end>=minute+minutes)){
      plan.swap={other,date:other.occurrence,start:minute};
    }
  }
  plan.opening=nextGapForBlock(tasks,events,state.availability,null,minutes,new Date(end),
    timeMinutes(state.replanCutoff)||dayMinutes,state.planningCooldown,{earliest,latest,through,task:source.task});
  return plan;
}

function clearFocusBooking({task,blockId,occurrence}){
  if(blockId)task.blocks=task.blocks.filter(block=>block.id!==blockId);
  else task.occurrenceTimes={...task.occurrenceTimes,[occurrence]:''};
}

export function applyDisplacedFocus(plan,choice){
  const placement=choice==='swap'?plan.swap:choice==='move'?plan.opening:null;
  if(!placement)return null;
  const {source,target,day,start,minutes,elapsed}=plan;
  if(elapsed)Object.assign(source.task,calendarBlockDurationChange(source.task,source.blockId,source.occurrence,elapsed));
  else clearFocusBooking(source);
  const swapped=choice==='swap'?placement.other:null;
  if(swapped)clearFocusBooking(swapped);
  if(placement.date){
    const block=addTaskBlock(source.task,placement.date,timeValue(placement.start),minutes);
    if(source.task.repeat&&source.task.repeat!=='none')block.taskDay=source.slot.taskDay;
    if(source.slot.rhythm)block.rhythm=source.slot.rhythm;
    if(source.slot.flexibility)block.flexibility=source.slot.flexibility;
  }
  const booking=addTaskBlock(target,day,timeValue(start),minutes);
  if(swapped?.slot.rhythm||target.bookingRhythm)booking.rhythm=swapped?.slot.rhythm||target.bookingRhythm;
  if(target.repeat&&target.repeat!=='none')booking.taskDay=swapped?.slot.taskDay||plan.targetDay;
  return booking;
}

export function openingChoices(state,tasks,opening,now=new Date()){
  const running=state.timer.status==='running'?state.timer.endAt:0;
  const from=Math.max(opening.start,+now,running||0),until=opening.end;
  if(from>=until)return {ready:null,tomorrow:null};
  const tomorrow=shiftDay(now,1),tomorrowKey=dayKey(tomorrow),today=dayKey(now);
  const first=new Date(from),cutoff=timeMinutes(state.replanCutoff),byId=new Map(state.tasks.map(task=>[task.id,task]));
  const queue=focusTaskQueue(tasks,now,[],byId);
  const upcoming=calendarBlocks(tasks,tomorrow).filter(block=>!block.continues&&openFocusBlock(block))
    .map(block=>({...block,slot:calendarTaskBlock(block.task,block.blockId,block.occurrence)}));
  const active=state.timer.block||state.timer.calendarBlock;
  const activeTask=state.timer.block?.taskId||state.timer.taskSnapshot?.id;
  let ready=null,reduce=null;
  for(let offset=0;offset<7;offset++){
    const date=shiftDay(first,offset),key=dayKey(date);
    if(+date>=until||ready&&(reduce||key>=tomorrowKey))break;
    const next=shiftDay(date,1);
    const start=key===dayKey(first)?Math.ceil(minuteOfDay(first)):0;
    const end=Math.min(cutoff,until>=+next?1440:Math.floor(minuteOfDay(new Date(until))));
    if(end<=start)continue;
    const gaps=agendaGaps(tasks,state.calendarEvents,state.availability,date,end,state.planningCooldown,start);
    if(!gaps.length)continue;
    const elapsed=key===today?Math.ceil(minuteOfDay(now)):0;
    const booked=calendarBlocks(tasks,date).filter(openFocusBlock)
      .reduce((sum,block)=>sum+Math.max(0,block.end-Math.max(block.start,elapsed)),0);
    const budget=key===today?reviewDayCapacity(state,tasks,now).remaining:state.studyCapacity;
    const remaining=Math.max(0,budget-booked);
    if(!remaining)continue;
    if(!ready)for(const task of queue){
      if(task.id===opening.taskId||task.id===activeTask&&state.timer.id)continue;
      const recurring=task.repeat&&task.repeat!=='none';
      if(recurring&&(!taskOccursOn(task,date)||taskStatus(task,date)==='done'))continue;
      const time=taskTimeBudget(task,state.history,now,recurring?key:null);
      if(time.bookedMs||!time.remainingMs)continue;
      for(const gap of gaps){
        const fit=taskTimeFit({...task,estimate:Math.ceil(time.remainingMs/minuteMs)},Math.min(remaining,deadlineEndMinute(task,key,gap.end)-gap.start));
        if(fit){ready={taskId:task.id,title:task.text,date:key,start:gap.start,minutes:fit.minutes,
          partial:fit.partial,taskDay:recurring?key:null};break;}
      }
      if(ready)break;
    }
    if(!reduce&&key<tomorrowKey)for(const {task,slot,blockId,occurrence} of upcoming){
      const id=blockId||null, pin=state.tomorrowPlan;
      if(!slot||slot.pinned||slot.flexibility?.mode==='fixed'||focusTaskHolds(task,key,byId).length||
        task.deadline&&key>task.deadline||
        pin?.taskId===task.id&&pin.day===tomorrowKey&&pin.blockId===id||
        state.timer.id&&activeTask===task.id&&active?.occurrence===occurrence&&(active.blockId||null)===id)continue;
      for(const gap of gaps){
        const start=Math.max(gap.start,slot.flexibility?.earliest?timeMinutes(slot.flexibility.earliest):0);
        const end=deadlineEndMinute(task,key,Math.min(gap.end,slot.flexibility?.latest?timeMinutes(slot.flexibility.latest):1440));
        const room=Math.min(remaining,end-start);
        const minutes=room>=slot.minutes?slot.minutes:Math.min(room,slot.minutes-5);
        if(minutes<=0||minutes<slot.minutes&&minutes<(task.minimumUsefulMinutes||15))continue;
        reduce={taskId:task.id,title:task.text,date:key,start,minutes,
          source:{blockId:id,occurrence,taskDay:slot.taskDay,minutes:slot.minutes,start:+slot.start}};
        break;
      }
      if(reduce)break;
    }
  }
  return {ready,tomorrow:reduce};
}
export function agendaConflicts(tasks,events,date){
  const from=+shiftDay(date,0),to=+shiftDay(date,1);
  const spans=[
    ...allDayEvents(events,date).map(event=>({title:event.title,allDay:true,start:from,end:to})),
    ...commitments(tasks,events,date).flatMap(block=>{
      const slot=block.event||calendarTaskBlock(block.task,block.blockId,block.occurrence);
      if(!slot)return [];
      const start=Math.max(from,+slot.start);
      const end=Math.min(to,+slot.end);
      return end>start?[{title:block.event?.title||block.task?.text||'Event',start,end}]:[];
    })
  ].sort((a,b)=>a.start-b.start||a.end-b.end);
  const overlaps=[];
  for(const [index,first] of spans.entries()){
    for(let next=index+1;next<spans.length&&spans[next].start<first.end;next++){
      const second=spans[next];
      overlaps.push({first,second,start:second.start,end:Math.min(first.end,second.end)});
    }
  }
  return overlaps.sort((a,b)=>a.start-b.start||a.end-b.end);
}

function studyDay(tasks,events,availability,day,from,end,capacity,cooldown){
  const busy=commitments(tasks,[],day);
  const eventRanges=planningEventRanges(events,day,cooldown);
  const unavailable=unavailableRanges(availability,day);
  const allDay=allDayEvents(events,day);
  const booked=busy.reduce((total,block)=>total+(block.task?block.end-block.start:0),0);
  const ranges=allDay.length?[]:freeRanges([...withCooldown(busy,cooldown),...eventRanges,...unavailable].sort((a,b)=>a.start-b.start),from,end);
  const context={from,end,booked,free:ranges.reduce((total,range)=>total+range.end-range.start,0),
    commitments:[...allDay.map(event=>({title:event.title,allDay:true})),...busy.map(block=>({title:block.task.text,start:block.start,end:block.end})),
      ...eventRanges,...unavailable.map(block=>({title:block.name,start:block.start,end:block.end}))].filter(block=>block.allDay||block.end+cooldown>from&&block.start-cooldown<end)};
  return {date:dayKey(day),ranges,context,remaining:Math.max(0,capacity-booked),slots:[]};
}

export function todayTradeoffs({task,tasks,events,availability,focus,locked,cutoff,capacity,cooldown,protectedBlock},now=new Date()){
  const today=dayKey(now),tomorrowDate=shiftDay(now,1),tomorrow=dayKey(tomorrowDate);
  const minutes=task.estimate||60;
  if(task.done||task.optionalDroppedFrom||task.waitingFor||taskStartsLater(task,today)||task.snoozedUntil>today||task.deadline&&task.deadline<today||
    task.repeat&&task.repeat!=='none'&&taskStatus(task,now)!=='todo'||
    unfinishedPrerequisites(task,new Map(tasks.map(item=>[item.id,item]))).length)return [];
  const from=Math.max(workdayStart,Math.ceil(minuteOfDay(now)));
  const endToday=deadlineEndMinute(task,today,cutoff);
  if(allDayEvents(events,now).length||from>=endToday||minutes>capacity)return [];
  const scheduled=commitments(tasks,[],now);
  if(scheduled.some(block=>block.task.id===task.id&&block.end>minuteOfDay(now)))return [];
  const fixed=new Map([now,tomorrowDate].map(date=>[date,[...planningEventRanges(events,date,cooldown),...unavailableRanges(availability,date)]]));
  function free(blocks,day,start,extra=[],excludedEvent){
    const limits=excludedEvent?[...planningEventRanges(events.filter(event=>event!==excludedEvent),day,cooldown),...unavailableRanges(availability,day)]:fixed.get(day);
    const busy=[...limits,...withCooldown([...blocks,...extra],cooldown)].sort((a,b)=>a.start-b.start);
    return freeRanges(busy,start,cutoff);
  }
  const find=(ranges,length)=>ranges.find(range=>range.end-range.start>=length)?.start;
  const enough=(blocks,additional)=>blocks.reduce((sum,block)=>sum+block.end-block.start,additional)<=capacity;
  const options=[];
  const fitTarget=ranges=>ranges.map(range=>({...range,end:Math.min(range.end,endToday)}));
  const open=fitTarget(free(scheduled,now,from));
  if(enough(scheduled,minutes)){
    const start=find(open,minutes);
    if(start!==undefined)return [{parts:[{start,minutes}]}];
    for(const [index,first] of open.entries()){
      const firstMinutes=Math.min(first.end-first.start,minutes-15);
      if(firstMinutes<15)continue;
      const second=find(open.slice(index+1),minutes-firstMinutes);
      if(second!==undefined){
        options.push({parts:[{start:first.start,minutes:firstMinutes},{start:second,minutes:minutes-firstMinutes}]});
        break;
      }
    }
  }
  const nextBlocks=commitments(tasks,[],tomorrowDate);
  const nextOpen=allDayEvents(events,tomorrowDate).length?[]:free(nextBlocks,tomorrowDate,workdayStart);
  const moved=new Set();
  for(const block of scheduled){
    const {task:other,blockId,occurrence,start,end}=block;
    if(block.continues||occurrence!==today||start<=minuteOfDay(now)||other.id===locked||other.id===task.id||moved.has(other.id)||
      (protectedBlock?.taskId===other.id&&protectedBlock.blockId===(blockId||null)&&protectedBlock.day===today)||
      focus.get(calendarFocusKey(other.id,occurrence,blockId)))continue;
    const booking=calendarTaskBlock(other,blockId,occurrence);
    const length=end-start;
    if(!booking||booking.pinned||booking.minutes!==length||booking.flexibility?.mode==='fixed'||other.deadline&&other.deadline<today)continue;
    const policy=booking.flexibility;
    const fitMoved=(ranges,day)=>find(ranges.map(range=>({start:Math.max(range.start,policy?.earliest?timeMinutes(policy.earliest):0),
      end:deadlineEndMinute(other,day,Math.min(range.end,policy?.latest?timeMinutes(policy.latest):dayMinutes))})),length);
    const remaining=scheduled.filter(item=>item!==block);
    if(!enough(remaining,minutes))continue;
    const openWithoutBlock=fitTarget(free(remaining,now,from)).filter(range=>range.end-range.start>=minutes);
    if(!openWithoutBlock.length)continue;
    const nextStart=policy&&!policy.tomorrow||other.deadline&&other.deadline<tomorrow||taskStartsLater(other,tomorrow)||
      other.snoozedUntil>tomorrow||!enough(nextBlocks,length)?undefined:fitMoved(nextOpen,tomorrow);
    let startNew=openWithoutBlock[0].start, sameStart;
    if(enough(scheduled,minutes)){
      for(const range of openWithoutBlock){
        for(const start of [range.start,range.end-minutes]){
          sameStart=fitMoved(free(remaining,now,from,[{start,end:start+minutes}]),today);
          if(sameStart!==undefined){startNew=start;break;}
        }
        if(sameStart!==undefined)break;
      }
    }
    const startMoved=sameStart??nextStart;
    if(startMoved===undefined)continue;
    options.push({parts:[{start:startNew,minutes}],move:{taskId:other.id,title:other.text,blockId:blockId||null,from:start,
      day:sameStart===undefined?tomorrow:today,parts:[{to:startMoved,minutes:length}]}});
    moved.add(other.id);
    if(options.length===3)break;
  }
  if(enough(scheduled,minutes))for(const event of events){
    if(options.length>=3)break;
    const policy=event.flexibility;
    if(!event.manual||event.day||event.repeat&&event.repeat!=='none'||policy?.mode!=='flexible'||event.start<=+now)continue;
    const startDate=new Date(event.start),endDate=new Date(event.end),length=(event.end-event.start)/60000;
    if(dayKey(startDate)!==today||dayKey(endDate)!==today||!Number.isInteger(length)||length<1)continue;
    const before=Math.max(event.bufferBefore||0,cooldown),after=Math.max(event.bufferAfter||0,cooldown);
    const earliest=policy.earliest?timeMinutes(policy.earliest):0,latest=policy.latest?timeMinutes(policy.latest):dayMinutes;
    const findEvent=ranges=>find(ranges.map(range=>({start:Math.max(range.start+before,earliest),
      end:Math.min(range.end-after,latest)})),length);
    const nextStart=policy.tomorrow&&!allDayEvents(events,tomorrowDate).length?findEvent(free(nextBlocks,tomorrowDate,workdayStart,[],event)):undefined;
    const available=free(scheduled,now,from,[],event);
    let proposal;
    for(const range of available){
      if(range.end-range.start<minutes)continue;
      for(const start of [range.start,range.end-minutes]){
        const same=findEvent(free(scheduled,now,from,[{start,end:start+minutes}],event));
        if(same===undefined&&nextStart===undefined)continue;
        proposal={parts:[{start,minutes}],move:{eventId:event.id,title:event.title,from:minuteOfDay(startDate),day:same===undefined?tomorrow:today,
          parts:[{to:same??nextStart,minutes:length}]}};
        break;
      }
      if(proposal)break;
    }
    if(proposal)options.push(proposal);
  }
  return options;
}

export function projectHealth(state,now=new Date()){
  const {tasks,projects,calendarEvents,availability,history,studyCapacity,planningCooldown}=state;
  const today=dayKey(now), cutoff=timeMinutes(state.replanCutoff)||dayMinutes;
  const horizon=shiftDay(now,365), lastDay=dayKey(horizon);
  const activeProjects=projects.filter(project=>!project.archived);
  const archived=new Set(projects.filter(project=>project.archived).map(project=>project.id));
  const activeTasks=tasks.filter(task=>!archived.has(task.projectId));
  const byId=new Map(tasks.map(task=>[task.id,task]));
  const ready=new Set(activeTasks.filter(task=>!task.waitingFor&&taskStatus(task,now)==='todo'&&!taskStartsLater(task,today)&&!(task.snoozedUntil>today)&&
    !unfinishedPrerequisites(task,byId).length).map(task=>task.id));
  const deadlineByTask=taskPlanningDeadlines(activeTasks,activeProjects);
  const timed=activeTasks.filter(task=>!task.done&&deadlineByTask.has(task.id))
    .map(task=>withPlanningDeadline(task,deadlineByTask.get(task.id)))
    .sort(comparePlanningDeadlines);
  const days=new Map(), shortfalls=new Map(), capacityByTask=new Map();
  for(const task of timed){
    if(!canPlanDeadline(task)||task.deadline>lastDay)continue;
    const deadline=new Date(task.deadline+'T00:00:00');
    if(!Number.isFinite(+deadline)||dayKey(deadline)!==task.deadline)continue;
    const work=deadlineWork(task,history,now,shiftDay(now,0),deadline);
    let left=work.unplaced;
    if(work.noOccurrence&&task.deadline>=today)continue;
    const original=left;
    for(let date=shiftDay(now,0);left>0&&date<=deadline;date=shiftDay(date,1)){
      const key=dayKey(date);
      if(taskStartsLater(task,key)||task.snoozedUntil>key)continue;
      if(!days.has(key)){
        const from=key===today?Math.max(workdayStart,Math.ceil(minuteOfDay(now))):workdayStart;
        days.set(key,studyDay(activeTasks,calendarEvents,availability,date,from,cutoff,studyCapacity,planningCooldown));
      }
      const day=days.get(key);
      const end=deadlineEndMinute(task,key);
      while(left>0&&day.remaining>0&&day.ranges[0]?.start<end){
        const range=day.ranges[0];
        const minutes=Math.min(left,day.remaining,Math.min(range.end,end)-range.start,focusBlockMinutes);
        left-=minutes;day.remaining-=minutes;range.start+=minutes+planningCooldown;
        if(range.start>=range.end)day.ranges.shift();
      }
    }
    capacityByTask.set(task.id,{required:original,available:original-left});
    if(left)shortfalls.set(task.id,{task,minutes:left});
  }
  return activeProjects.map(project=>{
    const open=activeTasks.filter(task=>task.projectId===project.id&&!task.done);
    const next=open.find(task=>ready.has(task.id));
    const stalled=open.flatMap(task=>{
      const waiting=unfinishedPrerequisites(task,byId);
      return waiting.length?[{task,waiting}]:[];
    });
    const risks=open.flatMap(task=>shortfalls.has(task.id)?[shortfalls.get(task.id)]:[]);
    const {required,available}=open.reduce((total,task)=>{
      const capacity=capacityByTask.get(task.id);
      return capacity?{required:total.required+capacity.required,available:total.available+capacity.available}:total;
    },{required:0,available:0});
    const unestimated=open.filter(task=>deadlineByTask.has(task.id)&&!task.estimate).length;
    return {project,open:open.length,next,stalled,risks,required,available,unestimated};
  });
}

export function canPlanDeadline(task) {
  return !task.done && !task.skipped && !task.optionalDroppedFrom && Number.isInteger(task.estimate) && task.estimate > 0 && Boolean(task.deadline);
}

function bookedTaskTime(task, now, through, occurrence, replacing){
  const existing=(task.blocks||[]).filter(block=>!occurrence||(block.taskDay||block.date)===occurrence)
    .filter(block=>!replacing||block.id!==replacing.blockId||block.date!==replacing.occurrence)
    .map(block=>calendarTaskBlock(task,block.id,block.date));
  const primary=occurrence||task.date;
  if(task.date&&!(replacing&&!replacing.blockId&&primary===replacing.occurrence))existing.push(calendarTaskBlock(task,null,primary));
  const availableFrom=task.startAfter?+new Date(task.startAfter+'T00:00:00'):+now;
  return occupiedMinutes(existing.filter(Boolean).map(block=>({start:+block.start,end:+block.end})),Math.max(+now,availableFrom),through);
}

function linkedTaskDay(task,link){
  const block=link?.blockId&&task.blocks?.find(item=>item.id===link.blockId);
  return link?.taskDay||block?.taskDay||link?.occurrence;
}

export function focusSpentOnTask(task,history,now,occurrence,timer=null){
  const related=history.filter(session=>session.finishedAt<=now&&
    (session.taskId===task.id||session.replay?.some(event=>event.taskId===task.id||event.pairedTask?.id===task.id)||
      session.focusCorrections?.some(change=>change.task?.id===task.id)));
  return replaySessions(related,timer,now).reduce((total,session)=>total+session.segments.reduce((spent,segment)=>{
    const primary=segment.taskId===task.id;
    const pair=segment.pairedTask?.id===task.id&&segment.pairedTask;
    if(!primary&&!pair)return spent;
    const booking=pair||segment.booking||(session.taskId===task.id?session.calendarBlock:null);
    const day=linkedTaskDay(task,booking)||dayKey(new Date(segment.at));
    return !occurrence||day===occurrence?spent+segment.end-segment.at:spent;
  },0),0);
}

export function taskTimeBudget(task,history,now=new Date(),occurrence=null,replacing=null){
  const related=history.filter(session=>session.finishedAt<=+now&&
    (session.taskId===task.id||session.replay?.some(event=>event.taskId===task.id)||
      session.focusCorrections?.some(change=>change.task?.id===task.id)));
  const loggedMs=replaySessions(related,null,+now).reduce((total,session)=>{
    const day=(session.taskId===task.id&&linkedTaskDay(task,session.calendarBlock))||session.day||dayKey(new Date(session.finishedAt));
    if(occurrence&&day!==occurrence)return total;
    return session.segments.reduce((sum,segment)=>segment.taskId===task.id?sum+segment.end-segment.at:sum,total);
  },0);
  const bookedMs=task.done||occurrence&&(task.completedOn===occurrence||task.completions?.includes(occurrence))?
    0:bookedTaskTime(task,now,Infinity,occurrence,replacing);
  const estimate=occurrence?taskEstimateOn(task,occurrence):task.estimate;
  const estimateMs=estimate>0?estimate*minuteMs:null;
  const remainingMs=estimateMs===null?null:Math.max(0,estimateMs-loggedMs);
  return {estimateMs,loggedMs,bookedMs,remainingMs};
}

export function carryoverTaskBudget(task,history,now,occurrence,replacing){
  const budget=taskTimeBudget(task,history,now,occurrence,replacing);
  const minutes=budget.remainingMs===null?null:Math.ceil(Math.max(0,budget.remainingMs-budget.bookedMs)/minuteMs);
  return {...budget,minutes};
}

export function catchUpWork(tasks,history,tasksById,now=new Date(),activeTaskId){
  const today=dayKey(now);
  const pastWeek=Array.from({length:7},(_,index)=>shiftDay(now,-index-1));
  const weekStart=dayKey(pastWeek.at(-1));
  return tasks.flatMap(task=>{
    if(task.done||task.optionalDroppedFrom)return [];
    const recurring=Boolean(task.repeat&&task.repeat!=='none');
    const missed=recurring?pastWeek.find(date=>taskStatus(task,date)==='todo'):null;
    const occurrence=missed?dayKey(missed):null;
    const deadline=task.deadline&&task.deadline<today?task.deadline:null;
    const plannedDay=task.date&&task.date<today?task.date:null;
    const missedBlock=(task.blocks||[]).reduce((latest,block)=>
      block.date>=weekStart&&block.date<today&&block.date>latest?block.date:latest,'');
    const overdue=recurring?occurrence:deadline||plannedDay||missedBlock;
    if(!overdue)return [];
    const {estimateMs,loggedMs,bookedMs}=taskTimeBudget(task,history,now,occurrence);
    const minutes=Math.max(0,Math.ceil(((estimateMs??30*minuteMs)-loggedMs-bookedMs)/minuteMs));
    const blocked=unfinishedPrerequisites(task,tasksById);
    const hold=task.id===activeTaskId?'Focus session in progress':task.waitingFor?`Waiting for ${task.waitingFor.subject}`:
      blocked.length?`Blocked by ${blocked.map(item=>item.text).join(', ')}`:'';
    return [{task,occurrence,overdue,source:recurring?'Missed repeat':deadline?'Overdue deadline':plannedDay?'Past task date':'Missed block',
      minutes,booked:Math.floor(bookedMs/minuteMs),estimated:estimateMs!==null,hold}];
  }).sort((a,b)=>taskPriority(a.task)-taskPriority(b.task)||a.overdue.localeCompare(b.overdue));
}

export function draftCatchUp({tasks,events,availability,ritualsForDate,todayCapacity,todayUsed,
  todayFrom,capacity,cutoff,cooldown},work,selected,{days,limit,tomorrow},now=new Date()){
  const today=dayKey(now);
  const preview=Array.from({length:days},(_,index)=>{
    const offset=index+Number(tomorrow);
    const date=shiftDay(now,offset);
    const from=offset?workdayStart:Math.max(workdayStart,Math.ceil(minuteOfDay(now)),todayFrom);
    const scheduled=commitments(tasks,[],date);
    const booked=occupiedMinutes(scheduled,offset?0:Math.ceil(minuteOfDay(now)),dayMinutes);
    const remaining=Math.min(limit,Math.max(0,offset?capacity-booked:todayCapacity-todayUsed-booked));
    const rituals=withCooldown(ritualsForDate(date),cooldown).sort((a,b)=>a.start-b.start);
    const ranges=agendaGaps(tasks,events,availability,date,cutoff,cooldown,from)
      .flatMap(range=>freeRanges(rituals,range.start,range.end));
    return {date:dayKey(date),remaining,ranges,slots:[]};
  });
  const leftovers=[];
  const reviewed=new Set();
  for(const {task,occurrence,hold} of work){
    const selection=selected.get(task.id);
    if(!selection||selection.occurrence!==occurrence)continue;
    reviewed.add(task.id);
    let left=selection.minutes;
    if(!hold)for(const day of preview){
      if(!left)break;
      if(taskStartsLater(task,day.date)||task.snoozedUntil>day.date)continue;
      const nextRanges=[];
      for(const range of day.ranges){
        let start=range.start;
        while(left&&day.remaining>0&&start<range.end){
          const minimum=Math.min(left,Math.max(15,task.minimumUsefulMinutes||0));
          const minutes=Math.min(Math.max(focusBlockMinutes,minimum),left,day.remaining,range.end-start);
          if(minutes<minimum)break;
          day.slots.push({taskId:task.id,title:task.text,occurrence,start,minutes});
          day.remaining-=minutes;
          left-=minutes;
          start+=minutes+cooldown;
        }
        if(start<range.end)nextRanges.push({start,end:range.end});
      }
      day.ranges=nextRanges;
    }
    if(left)leftovers.push({title:task.text,minutes:left,reason:hold||
      (taskStartsLater(task,preview.at(-1).date)?`Available from ${task.startAfter}`:
        task.snoozedUntil>preview.at(-1).date?`Snoozed until ${task.snoozedUntil}`:'No room within the selected limits')});
  }
  const skipped=[...selected.keys()].filter(id=>!reviewed.has(id)).length;
  return {today,days:preview.map(({date,slots})=>({date,slots:slots.sort((a,b)=>a.start-b.start)})),leftovers,skipped};
}

function deadlineWork(task, history, now, firstDay, deadline) {
  const cutoff=taskDeadlineAt(task),timed=Boolean(taskDeadlineTime(task));
  const recurring = task.repeat && task.repeat !== 'none';
  let occurrence = null;
  if (recurring) {
    for (let date = deadline; date >= firstDay; date = shiftDay(date, -1)) {
      if (taskStartsLater(task,dayKey(date))||taskStatus(task, date) !== 'todo') continue;
      occurrence = dayKey(date);
      break;
    }
    if (!occurrence) return {unplaced: task.estimate, booked: 0, recorded: 0, noOccurrence: true};
  }
  const recorded = Math.floor(history.filter(session => {
    if (session.mode !== 'focus' || session.outcome !== 'completed' ||
      session.finishedAt > +now || !timed&&session.finishedAt>=cutoff) return false;
    if (!recurring) return true;
    const booking=session.taskId===task.id?session.calendarBlock:null;
    return (linkedTaskDay(task,booking)||session.day) === occurrence;
  }).reduce((total,session)=>{
    if(session.finishedAt<=cutoff)return total+(correctedFocusBy(session,'taskId').get(task.id)||0);
    const [replay]=replaySessions([session]);
    return total+(replay?.segments||[]).reduce((sum,span)=>span.taskId===task.id?
      sum+Math.max(0,Math.min(span.end,cutoff)-span.at):sum,0);
  },0)/minuteMs);

  const booked = Math.floor(bookedTaskTime(task,now,cutoff,occurrence)/minuteMs);
  return {unplaced: Math.max(0, task.estimate - recorded - booked), booked, recorded, occurrence};
}

export function planDeadline(task, tasks, events, history, now, cutoff, dailyCapacity, {availability=[],cooldown=0}={}) {
  if (!canPlanDeadline(task)||task.waitingFor) return null;
  const deadline = new Date(`${task.deadline}T00:00:00`);
  if (!Number.isFinite(+deadline) || dayKey(deadline) !== task.deadline) return null;
  const today = shiftDay(now, 0);
  const firstDay = new Date(Math.max(+today, +shiftDay(deadline, -365)));
  const work = deadlineWork(task, history, now, firstDay, deadline);
  if (work.noOccurrence) return {slots: [], ...work};
  let {unplaced, booked, recorded, occurrence} = work;
  const days = [];
  const slots = [];

  function takeLatest(day) {
    const range = day.ranges.at(-1);
    if (!range || day.capacity <= 0 || unplaced <= 0) return;
    const minutes = Math.min(focusBlockMinutes, day.capacity, unplaced, range.end - range.start);
    slots.push({date: day.date, start: range.end - minutes, minutes});
    day.capacity -= minutes;
    unplaced -= minutes;
    range.end -= minutes+cooldown;
    if (range.end <= range.start) day.ranges.pop();
  }

  // Spread the first blocks over separate days before adding more on a day.
  for (let date = deadline; unplaced > 0 && date >= firstDay; date = shiftDay(date, -1)) {
    if(taskStartsLater(task,dayKey(date)))break;
    const from = dayKey(date) === dayKey(now) ? Math.max(workdayStart, Math.ceil(minuteOfDay(now))) : workdayStart;
    const day = studyDay(tasks,events,availability,date,from,deadlineEndMinute(task,dayKey(date),cutoff),dailyCapacity,cooldown);
    if(!day.ranges.length||!day.remaining)continue;
    day.capacity=day.remaining;
    days.push(day);
    takeLatest(day);
  }
  for (const day of days) {
    while (unplaced > 0 && day.capacity > 0 && day.ranges.length) takeLatest(day);
  }
  slots.sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
  return {slots, unplaced, booked, recorded, occurrence, lastYearOnly: firstDay > today,
    contexts:Object.fromEntries(days.map(day=>[day.date,day.context]))};
}

export function remainingDeadlineEstimate(task,history,now=new Date()){
  if(!canPlanDeadline(task))return null;
  const deadline=new Date(task.deadline+'T00:00:00'),first=shiftDay(now,0);
  return Math.max(0,task.estimate-deadlineWork(task,history,now,first,deadline).recorded);
}

export function forecastDeadline(task,tasks,events,history,now,cutoff,dailyCapacity,
  {availability=[],cooldown=0,pace=1,occurrence=null}={}){
  const adjusted=Math.ceil(task.estimate*pace);
  const logged=Math.floor(taskTimeBudget(task,history,now,occurrence).loggedMs/minuteMs);
  const remaining=Math.max(0,adjusted-logged),today=dayKey(now);
  const result=()=>({left:remaining,beforeDeadline:0,finish:null});
  const booked=result(),standard=result(),split=result(),openBefore=[];
  let move=null;
  if(!remaining)return {adjusted,logged,remaining,booked,standard,split,move};
  const deadline=new Date(task.deadline+'T00:00:00');
  const through=new Date(Math.min(+shiftDay(now,365),Math.max(+shiftDay(now,60),+shiftDay(deadline,30))));

  function allocate(plan,day,ranges,minimum,capacity){
    for(const range of ranges){
      let start=range.start;
      while(plan.left&&start<range.end){
        const target=range.booked?plan.left:Math.min(focusBlockMinutes,plan.left);
        const length=range.booked?Math.min(target,range.end-start):Math.min(target,range.end-start,capacity);
        if(!length||!range.booked&&length<Math.min(target,minimum))break;
        plan.left-=length;
        plan.beforeDeadline+=Math.max(0,Math.min(start+length,deadlineEndMinute(task,day))-start);
        if(!plan.left)plan.finish={day,minute:start+length};
        if(range.booked)break;
        capacity-=length;
        start+=length+cooldown;
      }
    }
  }

  for(let date=shiftDay(now,0);date<=through;date=shiftDay(date,1)){
    const day=dayKey(date);
    if(taskStartsLater(task,day)||day<task.snoozedUntil||allDayEvents(events,date).length)continue;
    const currentMinute=day===today?Math.ceil(minuteOfDay(now)):0;
    const from=Math.max(workdayStart,currentMinute);
    const schedule=commitments(tasks,[],date);
    const own=schedule.filter(block=>block.task.id===task.id&&(!occurrence||(block.taskDay||block.occurrence)===occurrence));
    const hard=[...schedule.filter(block=>!own.includes(block)),...planningEventRanges(events,date),...unavailableRanges(availability,date)]
      .sort((a,b)=>a.start-b.start);
    let previousEnd=currentMinute;
    const bookings=own.flatMap(block=>freeRanges(hard,Math.max(previousEnd,block.start),block.end).map(range=>{
      previousEnd=range.end;
      return {...range,booked:true};
    }));
    const study=studyDay(tasks,events,availability,date,from,cutoff,dailyCapacity,cooldown);
    const ranges=[...bookings,...study.ranges].sort((a,b)=>a.start-b.start);
    allocate(booked,day,bookings,0,0);
    allocate(standard,day,ranges,focusBlockMinutes,study.remaining);
    allocate(split,day,ranges,15,study.remaining);
    const dueMinute=deadlineEndMinute(task,day);
    if(dueMinute&&study.remaining){
      for(const gap of study.ranges){
        const end=Math.min(gap.end,dueMinute);
        if(end>gap.start)openBefore.push({day,start:gap.start,end,capacity:study.remaining});
      }
    }
    if(day>=task.deadline&&!move&&booked.beforeDeadline<remaining){
      for(const block of own){
        const slot=calendarTaskBlock(task,block.blockId,block.occurrence);
        if(!slot||block.end<=dueMinute||slot.pinned||block.continues||slot.minutes!==block.end-block.start||slot.flexibility?.mode==='fixed')continue;
        const earliest=slot.flexibility?.earliest?timeMinutes(slot.flexibility.earliest):0;
        const latest=slot.flexibility?.latest?timeMinutes(slot.flexibility.latest):dayMinutes;
        const candidate=openBefore.find(gap=>(gap.day===day||slot.flexibility?.mode!=='flexible'||slot.flexibility.tomorrow)&&gap.capacity>=slot.minutes&&
          Math.min(gap.end,latest)-Math.max(gap.start,earliest)>=slot.minutes);
        if(candidate){
          move={from:{day,minute:block.start},to:{day:candidate.day,minute:Math.max(candidate.start,earliest)},
            gained:Math.min(block.end-Math.max(block.start,dueMinute),remaining-booked.beforeDeadline)};
          break;
        }
      }
    }
    if(day>=task.deadline&&booked.finish&&standard.finish&&split.finish&&(move||!openBefore.length||booked.beforeDeadline>=remaining))break;
  }
  return {adjusted,logged,remaining,booked,standard,split,move};
}

function withPlanningDeadline(task,date){
  return task.deadline===date?task:{...task,deadline:date,deadlineTime:''};
}

function comparePlanningDeadlines(a,b){
  return a.deadline.localeCompare(b.deadline)||deadlineEndMinute(a,a.deadline)-deadlineEndMinute(b,b.deadline)||taskPriority(a)-taskPriority(b);
}

function weekTaskHold(task,work,now,tasksById){
  if(deadlinePassed(task,now))return 'overdue';
  if(task.waitingFor)return 'waiting';
  if(work.noOccurrence)return 'occurrence';
  if(unfinishedPrerequisites(task,tasksById).length)return 'prerequisite';
  return '';
}

function allocateWeeklyWork(days,task,work,minutes,cooldown){
  for(const day of days){
    if(day.date>task.deadline||!minutes)break;
    if(taskStartsLater(task,day.date)||task.snoozedUntil>day.date)continue;
    const end=deadlineEndMinute(task,day.date);
    while(minutes&&day.remaining&&day.ranges[0]?.start<end){
      const range=day.ranges[0];
      const length=Math.min(focusBlockMinutes,day.remaining,minutes,Math.min(range.end,end)-range.start);
      day.slots.push({taskId:task.id,date:day.date,start:range.start,minutes:length,occurrence:work.occurrence});
      range.start+=length+cooldown;
      day.remaining-=length;
      minutes-=length;
      if(range.start>=range.end)day.ranges.shift();
    }
  }
  return minutes;
}

function spareStudyTime(day){
  return Math.min(day.remaining,day.ranges.reduce((total,range)=>total+range.end-range.start,0));
}

function weeklyEstimateImpact(days,deadlines,workByTask,planned,now,tasksById,cooldown){
  const preview=days.map(day=>({...day,ranges:day.ranges.map(range=>({...range})),slots:[]}));
  const risks=[];
  let minutes=0;
  for(const task of deadlines){
    const work=workByTask.get(task.id),cautious=validCautiousEstimate(task.estimate,task.cautiousEstimate);
    if(!work||!cautious||cautious===task.estimate)continue;
    const credited=work.recorded+work.booked+(planned.get(task.id)||0);
    const extra=Math.max(0,cautious-credited)-Math.max(0,task.estimate-credited);
    if(!extra)continue;
    minutes+=extra;
    const hold=weekTaskHold(task,work,now,tasksById);
    const unplaced=hold?extra:allocateWeeklyWork(preview,task,work,extra,cooldown);
    if(unplaced)risks.push({task,reason:hold||'capacity',unplaced});
  }
  if(!minutes)return null;
  const impact=preview.map((day,index)=>({date:day.date,
    minutes:day.slots.reduce((sum,slot)=>sum+slot.minutes,0),
    before:spareStudyTime(days[index]),after:spareStudyTime(day)}));
  return {minutes,risks,days:impact};
}

export function draftStudyWeek({tasks, projects=[], events, history, availability, tasksById}, {date, start, end, capacity,cooldown=0,proposed}, now = new Date()) {
  const first = new Date(`${date}T00:00:00`);
  const today = dayKey(now);
  if (!Number.isFinite(+first) || dayKey(first) !== date || date < today ||
    !Number.isInteger(start) || start < 0 || !Number.isInteger(end) || end > dayMinutes || start >= end ||
    !Number.isInteger(capacity) || capacity < 1 || capacity > dayMinutes || !Number.isInteger(cooldown)||cooldown<0||cooldown>30) return null;

  const days = Array.from({length: 7}, (_, index) => {
    const day = shiftDay(first, index);
    const key = dayKey(day);
    const from = key === today ? Math.max(start, Math.ceil(minuteOfDay(now))) : start;
    return studyDay(tasks,events,availability,day,from,end,capacity,cooldown);
  });

  const last = days.at(-1).date;
  const risks = [];
  const targets=taskPlanningDeadlines(tasks,projects);
  const deadlines = tasks.filter(task => !task.done && targets.has(task.id) && targets.get(task.id) <= last)
    .map(task=>withPlanningDeadline(task,targets.get(task.id)))
    .sort(comparePlanningDeadlines);
  const workByTask=new Map(deadlines.filter(canPlanDeadline).flatMap(task=>{
    const deadline=new Date(`${task.deadline}T00:00:00`);
    return dayKey(deadline)===task.deadline?[[task.id,deadlineWork(task,history,now,shiftDay(now,0),deadline)]]:[];
  }));
  const invalid=[],planned=new Map();
  if(proposed){
    const byDay=new Map(days.map(day=>[day.date,day]));
    const byTask=new Map(deadlines.map(task=>[task.id,task]));
    const reservations=new Map(days.map(day=>[day.date,[]]));
    for(const slot of [...proposed].sort((a,b)=>a.start-b.start)){
      const day=byDay.get(slot.date),task=byTask.get(slot.taskId),work=workByTask.get(slot.taskId);
      if(!day)continue;
      day.slots.push(slot);
      const minutes=slot.minutes,start=slot.start;
      const fits=day.ranges.some(range=>range.start<=start&&start+minutes<=range.end);
      const reserved=reservations.get(day.date);
      const prior=reserved.at(-1);
      const overlaps=prior&&prior.end+cooldown>start;
      if(!task||task.waitingFor||!work||work.noOccurrence||slot.occurrence!==work.occurrence||start+minutes>deadlineEndMinute(task,slot.date)||
        taskStartsLater(task,slot.date)||task.snoozedUntil>slot.date||
        unfinishedPrerequisites(task,tasksById).length||!Number.isInteger(start)||!Number.isInteger(minutes)||minutes<1||
        minutes>focusBlockMinutes||minutes>day.remaining||!fits||overlaps){invalid.push(slot);continue;}
      day.remaining-=minutes;
      reserved.push({start,end:start+minutes});
      planned.set(task.id,(planned.get(task.id)||0)+minutes);
    }
    for(const day of days){
      const busy=withCooldown(reservations.get(day.date),cooldown);
      day.ranges=day.ranges.flatMap(range=>freeRanges(busy,range.start,range.end));
    }
  }
  for (const task of deadlines) {
    const deadline = new Date(`${task.deadline}T00:00:00`);
    if (!Number.isFinite(+deadline) || dayKey(deadline) !== task.deadline) continue;
    if (!canPlanDeadline(task)) {
      if (task.repeat === 'none' || !task.repeat || !task.completedOn || task.completedOn < task.deadline) {
        risks.push({task, reason: 'estimate'});
      }
      continue;
    }
    const work = workByTask.get(task.id);
    let unplaced = Math.max(0,work.unplaced-(planned.get(task.id)||0));
    if (!unplaced) continue;
    const hold=weekTaskHold(task,work,now,tasksById);
    const reason=hold||(proposed?'unplanned':'capacity');
    if(!hold&&!proposed){
      const needed=unplaced;
      unplaced=allocateWeeklyWork(days,task,work,unplaced,cooldown);
      planned.set(task.id,needed-unplaced);
    }
    if (unplaced) risks.push({task, reason, unplaced});
  }

  return {days: days.map(day=>({date:day.date,slots:day.slots,context:day.context,flexibility:spareStudyTime(day)})),
    risks,invalid,deadlines:deadlines.length,cautious:weeklyEstimateImpact(days,deadlines,workByTask,planned,now,tasksById,cooldown)};
}

export function compareStudyWeeks(data,settings,now=new Date()){
  return [
    {id:'light',name:'Lighter week',settings:{...settings,capacity:Math.max(1,Math.floor(settings.capacity*2/3))}},
    {id:'early',name:'Earlier finish',settings}
  ].map(option=>({...option,draft:draftStudyWeek(data,option.settings,now)}));
}

export function examStudyBlocks({exam,mistakes,tasks,events,availability,cutoff,capacity,cooldown,budget},now=new Date()){
  const today=dayKey(now);
  if(exam.result||!Number.isInteger(budget)||budget<15||budget>600||exam.date&&exam.date<=today)return [];
  const retryCounts=new Map();
  for(const item of mistakes){
    if(item.examId!==exam.id||item.retries?.at(-1)?.passed===true)continue;
    retryCounts.set(item.topicId,(retryCounts.get(item.topicId)||0)+1);
  }
  const queue=exam.topics.map(topic=>({topic,retries:retryCounts.get(topic.id)||0}))
    .filter(({topic,retries})=>topic.confidence<3||retries)
    .sort((a,b)=>Number(Boolean(b.retries))-Number(Boolean(a.retries))||a.topic.confidence-b.topic.confidence||b.retries-a.retries);
  const slots=[];
  for(let offset=0;offset<14&&budget>=15&&queue.length;offset++){
    const date=shiftDay(now,offset),key=dayKey(date);
    if(exam.date&&key>=exam.date)break;
    const from=offset?workdayStart:Math.max(workdayStart,Math.ceil(minuteOfDay(now)/15)*15);
    const day=studyDay(tasks,events,availability,date,from,cutoff,capacity,cooldown);
    for(const range of day.ranges){
      while(queue.length&&budget>=15&&day.remaining>=15&&range.end-range.start>=15){
        const {topic,retries}=queue.shift();
        const minutes=Math.min(retries?40:30,budget,day.remaining,range.end-range.start);
        slots.push({topicId:topic.id,title:topic.title,retries,date:key,start:range.start,minutes});
        budget-=minutes;day.remaining-=minutes;range.start+=minutes+cooldown;
      }
    }
  }
  return slots;
}
