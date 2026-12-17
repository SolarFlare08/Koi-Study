import {calendarRestBands,calendarTaskBlock,focusTaskHolds,nextSeriesDates,openFocusBlock,shiftDay,timeMinutes} from './calendar.js';
import {agendaGaps,focusSpentOnTask} from './scheduling.js';
import {dayKey,taskScheduleOn,unfinishedPrerequisites} from './state.js';
import {deadlineEndMinute,taskDeadlineAt} from './task-deadline.js';

const minuteMs=60000;
const minuteAt=date=>date.getHours()*60+date.getMinutes()+date.getSeconds()/60+date.getMilliseconds()/minuteMs;
const midnight=day=>+new Date(day+'T00:00:00');
const stamp=(day,minute)=>+new Date(day.getFullYear(),day.getMonth(),day.getDate(),0,Math.floor(minute),Math.round((minute%1)*60));
const repeats=task=>Boolean(task.repeat&&task.repeat!=='none');

function bookingGroups(task,ready){
  const repeat=repeats(task);
  const primary=repeat?nextSeriesDates(task,dayKey(shiftDay(new Date(ready),-1)),8):[task.date].filter(Boolean);
  const explicit=(task.blocks||[]).map(block=>({id:block.id,day:block.date}));
  if(repeat)for(const block of task.blocks||[]){
    if(block.taskDay&&!primary.includes(block.taskDay))primary.push(block.taskDay);
  }
  const groups=new Map();
  for(const {id,day} of [...primary.map(day=>({id:null,day})),...explicit]){
    const slot=calendarTaskBlock(task,id,day);
    if(!slot||+slot.end<=ready||!openFocusBlock({task,occurrence:day,taskDay:slot.taskDay}))continue;
    const key=repeat?slot.taskDay:'';
    const list=groups.get(key)||[];
    list.push(slot);
    groups.set(key,list);
  }
  return groups;
}

function bookingFocus(slot,ready,openRanges){
  const available=openRanges(Math.max(ready,+slot.start),+slot.end);
  const length=(slot.end-slot.start)/minuteMs;
  const breaks=calendarRestBands(length,0,length,slot.rhythm);
  const work=[];
  let start=+slot.start;
  for(const {start:offset,length} of breaks){
    work.push({start,end:+slot.start+offset*minuteMs});
    start=+slot.start+(offset+length)*minuteMs;
  }
  if(start<+slot.end)work.push({start,end:+slot.end});
  return available.flatMap(free=>work.flatMap(span=>{
    const start=Math.max(span.start,free.start),end=Math.min(span.end,free.end);
    return end>start?[{start,end,bookingEnd:+slot.end,tentative:slot.tentative}]:[];
  }));
}

function workInBookings(slots,ready,remaining,openRanges){
  const pieces=slots.flatMap(slot=>bookingFocus(slot,ready,openRanges)).sort((a,b)=>a.start-b.start||a.bookingEnd-b.bookingEnd);
  if(!pieces.length)return {reason:'No usable upcoming booking'};
  if(remaining===0)return {finish:pieces[0].bookingEnd,tentative:pieces[0].tentative,used:[]};
  const used=[];
  let earned=0,latest=ready,tentative=false,finish=ready;
  for(const piece of pieces){
    const start=Math.max(piece.start,latest);
    const duration=Math.min(piece.end-start,remaining===null?Infinity:remaining-earned);
    if(duration<=0)continue;
    latest=start+duration;
    earned+=duration;
    finish=Math.max(finish,piece.bookingEnd);
    tentative||=Boolean(piece.tentative);
    used.push({start,end:latest});
    if(remaining!==null&&earned>=remaining)return {finish,tentative,used};
  }
  if(remaining===null)return {finish,tentative,used,unestimated:true};
  return {reason:'Needs more booked focus',missing:Math.ceil((remaining-earned)/minuteMs)};
}

function whenAllowed(holds,now){
  let at=+now;
  for(const hold of holds){
    if(hold.kind==='start-after'||hold.kind==='snoozed')at=Math.max(at,midnight(hold.day));
    if(hold.kind==='reminder')at=Math.max(at,hold.at);
  }
  return at;
}

function unresolvedHold(task,holds,archived){
  if(task.skipped||archived.has(task.projectId))return 'Unavailable in Planner';
  if(holds.some(hold=>hold.kind==='waiting'))return 'Waiting for a reply or material';
  if(holds.some(hold=>hold.kind==='optional-cutoff'))return 'Optional cutoff passed';
  return '';
}

function bookingsOverlap(nodes){
  const pieces=nodes.flatMap(({task,used=[]})=>used.map(piece=>({...piece,id:task.id}))).sort((a,b)=>a.start-b.start);
  let previous=null;
  for(const piece of pieces){
    if(previous&&piece.start<previous.end&&piece.id!==previous.id)return true;
    if(!previous||piece.end>previous.end)previous=piece;
  }
  return false;
}

export function createPrerequisiteForecast(state,now=new Date()){
  const byId=new Map(state.tasks.map(task=>[task.id,task]));
  const archived=new Set(state.projects.filter(project=>project.archived).map(project=>project.id));
  const schedulingTasks=state.tasks.filter(task=>!archived.has(task.projectId));
  const cache=new Map(),visiting=new Set(),hardOpen=new Map();
  const today=dayKey(now);
  const holdsFor=task=>focusTaskHolds(task,today,byId,+now);
  const logged=new Map();
  const spent=(task,occurrence)=>{
    const key=JSON.stringify([task.id,occurrence]);
    if(!logged.has(key))logged.set(key,focusSpentOnTask(task,state.history,+now,occurrence,state.timer));
    return logged.get(key);
  };

  function openRanges(start,end){
    const ranges=[];
    for(let date=shiftDay(new Date(start),0);+date<end;date=shiftDay(date,1)){
      const day=dayKey(date);
      if(!hardOpen.has(day))hardOpen.set(day,agendaGaps([],state.calendarEvents,state.availability,date,1440,0,0));
      for(const gap of hardOpen.get(day)){
        const from=Math.max(start,stamp(date,gap.start)),to=Math.min(end,stamp(date,gap.end));
        if(to>from)ranges.push({start:from,end:to});
      }
    }
    return ranges;
  }

  function forecastBooking(task){
    if(cache.has(task.id))return cache.get(task.id);
    if(visiting.has(task.id))return {task,reason:'Dependency loop'};
    visiting.add(task.id);
    const holds=holdsFor(task);
    const chain=unfinishedPrerequisites(task,byId).map(forecastBooking);
    let outcome;
    const reason=unresolvedHold(task,holds,archived);
    if(reason||chain.some(item=>!item.finish))outcome={reason:reason||'Waiting on an unscheduled prerequisite'};
    else{
      const ready=Math.max(whenAllowed(holds,now),...chain.map(item=>item.finish));
      const options=[...bookingGroups(task,ready)].map(([occurrence,slots])=>{
        const rule=occurrence?taskScheduleOn(task,occurrence):null;
        const estimate=rule?.workEstimate||task.estimate;
        const remaining=estimate?Math.max(0,estimate*minuteMs-spent(task,occurrence||null)):null;
        return workInBookings(slots,ready,remaining,openRanges);
      });
      const finished=options.filter(item=>item.finish).sort((a,b)=>a.finish-b.finish);
      outcome=finished[0]||options.filter(item=>item.missing).sort((a,b)=>a.missing-b.missing)[0]||{reason:'No usable upcoming booking'};
    }
    const node={task,chain,...outcome};
    cache.set(task.id,node);visiting.delete(task.id);
    return node;
  }

  function roomBefore(task,after,deadline,need){
    if(after>=deadline||need===0)return 0;
    // Elapsed time is an upper bound when the deadline lies beyond the forecast window.
    if(deadline>+shiftDay(new Date(after),366))return null;
    const otherTasks=schedulingTasks.filter(item=>item.id!==task.id);
    const startDate=new Date(after);
    let room=0;
    for(let date=shiftDay(startDate,0);+date<deadline;date=shiftDay(date,1)){
      const day=dayKey(date),from=day===dayKey(startDate)?Math.ceil(minuteAt(startDate)):0;
      const until=deadlineEndMinute(task,day,timeMinutes(state.replanCutoff)||1440);
      const gaps=agendaGaps(otherTasks,state.calendarEvents,state.availability,date,until,state.planningCooldown,from);
      room+=gaps.reduce((sum,range)=>sum+(stamp(date,range.end)-stamp(date,range.start))/minuteMs,0);
      if(room>=need)return Math.floor(room);
    }
    return Math.max(0,Math.floor(room));
  }

  return function forecast(task,occurrence){
    if(task.done||task.skipped)return null;
    const prerequisites=unfinishedPrerequisites(task,byId);
    if(!prerequisites.length)return null;
    const direct=prerequisites.map(forecastBooking),graph=new Map();
    const pending=[...direct];
    while(pending.length){
      const node=pending.pop();
      if(graph.has(node.task.id))continue;
      graph.set(node.task.id,node);
      pending.push(...(node.chain||[]));
    }
    const rows=[...graph.values()];
    const overlap=bookingsOverlap(rows);
    const holds=holdsFor(task);
    const hold=unresolvedHold(task,holds,archived);
    const lowerBound=Math.max(whenAllowed(holds,now),...rows.map(item=>item.finish||0));
    const readyAt=hold||overlap||direct.some(item=>!item.finish)?null:lowerBound;
    const deadline=taskDeadlineAt(task);
    const key=repeats(task)?occurrence||nextSeriesDates(task,today,1)[0]:null;
    const estimate=(key&&taskScheduleOn(task,key).workEstimate)||task.estimate;
    const need=estimate?Math.max(0,Math.ceil(estimate-spent(task,key||null)/minuteMs)):null;
    const room=deadline!==null&&need!==null?roomBefore(task,lowerBound,deadline,need):null;
    const risk=deadline!==null&&lowerBound>=deadline?'late':room!==null&&room<need?'short':'';
    return {readyAt,rows,overlap,hold,deadline,need,room,risk,
      tentative:rows.some(item=>item.tentative),unestimated:rows.some(item=>item.unestimated)};
  };
}

const forecastClock=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
export function prerequisiteForecastTime(time){
  return forecastClock.format(time);
}

export function prerequisiteRiskText({risk,need,room,readyAt}){
  if(risk==='late')return 'The earliest possible start is at or after the deadline.';
  if(risk==='short')return `${need} min of work remain. ${readyAt?'Only':'At most'} ${room} min fit before the deadline.`;
  return '';
}
