import {actualActivityBlocks} from './actual-activities.js';
import {actualDayEntries,distinctActualTime} from './actual-overlaps.js';
import {calendarRestBands,calendarTaskBlock,shiftDay} from './calendar.js';
import {attendanceBlocks} from './event-attendance.js';
import {replayBlocks} from './focus-replay.js';
import {taskPlanBeforeDeadline} from './plan-history.js';
import {dayKey} from './state.js';

const minute=60000;
const validTime=at=>Number.isFinite(at)&&Math.abs(at)<=8.64e15;
const validWindow=(from,to)=>validTime(from)&&validTime(to)&&to>from&&to-from<=25*60*minute;
const order=['tasks','returned','other','break','credited'];

export function loadEarlyOpening(value){
  if(typeof value?.id!=='string'||!validWindow(value.start,value.end))return null;
  const {id,start,end}=value;
  const plannedRest=Array.isArray(value.plannedRest)?value.plannedRest.filter(range=>
    validWindow(range?.from,range?.to)&&range.from>=start&&range.to<=end).map(({from,to})=>({from,to})):null;
  return {id,start,end,plannedRest,...(value.keptFree===true?{keptFree:true}:{})};
}

export function earlyOpeningSnapshot(opening,slot){
  if(!opening||!slot)return null;
  const {id,start,end}=opening;
  const plannedRest=calendarRestBands(slot.minutes,0,slot.minutes,slot.rhythm).flatMap(band=>{
    const from=Math.max(start,+slot.start+band.start*minute),to=Math.min(end,+slot.start+(band.start+band.length)*minute);
    return to>from?[{from,to}]:[];
  });
  return loadEarlyOpening({id,start,end,plannedRest});
}

function priorOpening(state,session){
  if(!session.finishedTaskEarly||!session.calendarBlock)return null;
  const task=state.tasks.find(item=>item.id===session.taskId)||{id:session.taskId};
  const {snapshot}=taskPlanBeforeDeadline(state.planHistory||[],task,session.finishedAt+1);
  const {occurrence,blockId}=session.calendarBlock;
  const slot=snapshot&&calendarTaskBlock(snapshot,blockId,occurrence);
  if(!slot)return null;
  return loadEarlyOpening({id:session.id,start:Math.max(session.finishedAt,+slot.start),end:+slot.end});
}

function actualUse(block,source){
  const {actualEntry,segment,session}=block;
  if(actualEntry.kind==='break')return {kind:'break'};
  if(!segment)return {kind:'other',title:actualEntry.title};
  if(session.id===source.id)return null;
  if(session.checkedOff&&session.creditMode!=='actual'&&!session.checkedOffMoved)
    return {kind:'credited',title:actualEntry.title};
  const others=[{id:segment.taskId,title:segment.title||session.taskTitle},segment.pairedTask]
    .filter(item=>item?.id&&item.id!==source.taskId);
  if(others.length)return {kind:'tasks',title:others.map(item=>item.title||'Untitled task').join(' + ')};
  return segment.taskId===source.taskId?{kind:'returned',title:segment.title||source.taskTitle}:
    {kind:'other',title:actualEntry.title};
}

function openingUse(opening,source,blocks,now){
  const {start,end}=opening,elapsed=Math.min(end,Math.max(start,now));
  const spans=blocks.flatMap(block=>{
    const from=Math.max(start,block.actualEntry.from),to=Math.min(elapsed,block.actualEntry.to);
    const item=to>from&&actualUse(block,source);
    return item?[{...item,from,to}]:[];
  }).sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind)||a.from-b.from);
  const edges=[...new Set([start,elapsed,...spans.flatMap(({from,to})=>[from,to])])].sort((a,b)=>a-b);
  const parts=[];
  for(let index=1;index<edges.length;index++){
    const from=edges[index-1],to=edges[index];
    const span=spans.find(item=>item.from<=from&&item.to>=to);
    const kind=span?.kind||'unrecorded',title=span?.title;
    const previous=parts.at(-1);
    if(previous?.kind===kind&&previous.title===title)previous.to=to;
    else parts.push({kind,title,from,to});
  }
  if(elapsed<end)parts.push({kind:'remaining',from:elapsed,to:end});
  const uses=new Map();
  for(const {kind,title,from,to} of parts){
    const use=uses.get(kind)||{kind,ms:0,titles:new Set()};
    use.ms+=to-from;
    if(title)use.titles.add(title);
    uses.set(kind,use);
  }
  const rest=uses.get('break')?.ms||0;
  const planned=opening.plannedRest?distinctActualTime(opening.plannedRest):null;
  return {parts,uses:[...uses.values()].map(({titles,...use})=>({...use,titles:[...titles]})),
    restExtra:planned===null?null:Math.max(0,rest-planned)};
}

export function earlyOpeningReview(state,date,now,sessions,dayCrochet=[],crochetForDay){
  const day=dayKey(date);
  const completed=new Set(state.taskActivity.map(({taskId,at})=>JSON.stringify([taskId,at])));
  const windows=state.history.flatMap(session=>{
    if(session.mode!=='focus'||session.outcome!=='completed'||(!session.earlyOpening&&!session.finishedTaskEarly)||
      session.finishedTaskEarly&&!completed.has(JSON.stringify([session.taskId,session.finishedAt])))return [];
    // Legacy finishes were only marked when released time was observed, but didn't store its original bounds.
    if(!session.earlyOpening&&dayKey(new Date(session.finishedAt))!==day&&
      dayKey(shiftDay(new Date(session.finishedAt),1))!==day)return [];
    const opening=loadEarlyOpening(session.earlyOpening)||priorOpening(state,session);
    return opening&&dayKey(new Date(opening.start))===day?[{opening,session}]:[];
  }).sort((a,b)=>a.opening.start-b.opening.start);
  const days=new Map();
  function activityOn(date){
    const key=dayKey(date);
    if(!days.has(key)){
      days.set(key,actualDayEntries([
        ...replayBlocks(sessions,date),...actualActivityBlocks(state.actualActivities,key),
        ...attendanceBlocks(state.eventAttendance,date),...(key===day?dayCrochet:crochetForDay?.(date)||[])
      ],date,state.actualTimeTrims));
    }
    return days.get(key);
  }
  return windows.map(({opening,session})=>{
    const blocks=[];
    for(let date=shiftDay(new Date(opening.start),0);+date<opening.end;date=shiftDay(date,1))
      blocks.push(...activityOn(date));
    return {...opening,title:session.taskTitle||'Focus session',finished:session.finishedTaskEarly===true,
      ...openingUse(opening,session,blocks,+now)};
  });
}
