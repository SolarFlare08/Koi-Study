import {calendarTaskBlock,openFocusBlock} from './calendar.js';
import {validReadingDay} from './reading-progress.js';

const page=value=>Number.isInteger(value)&&value>=1&&value<=100000;
const repeats=task=>Boolean(task.repeat&&task.repeat!=='none');
const keyFor=(taskId,blockId,day)=>JSON.stringify([taskId,blockId||null,blockId?'':day||'']);

export function calendarReadingTarget(value){
  const {taskId,blockId,day,bookId,from,to}=value||{};
  if(typeof taskId!=='string'||!taskId||typeof bookId!=='string'||!bookId||
    !page(from)||!page(to)||to<from||day&&!validReadingDay(day))return null;
  const block=typeof blockId==='string'&&blockId?blockId:null;
  return {id:keyFor(taskId,block,day),taskId,blockId:block,day:block?'':day||'',bookId,from,to};
}

export function loadCalendarReadingTargets(items){
  return Array.isArray(items)?[...new Map(items.map(calendarReadingTarget).filter(Boolean).map(item=>[item.id,item])).values()]:[];
}

export function calendarReadingKey(task,blockId,occurrence){
  const block=task.blocks?.find(item=>item.id===blockId);
  const linkedDay=block?.taskDay;
  // A moved occurrence keeps its reading assignment on the same logical occurrence.
  if(linkedDay&&repeats(task)&&!calendarTaskBlock(task,null,linkedDay))return {blockId:null,day:linkedDay};
  return {blockId:blockId||null,day:!blockId&&repeats(task)?occurrence:''};
}

export function readingTargetForBooking(targets,task,blockId,occurrence){
  if(!task)return null;
  const exact=targets.find(item=>item.id===keyFor(task.id,blockId,repeats(task)?occurrence:''));
  if(exact)return exact;
  const identity=calendarReadingKey(task,blockId,occurrence);
  return targets.find(item=>item.id===keyFor(task.id,identity.blockId,identity.day))||null;
}

export function loadReadingFocusTarget(value){
  const target=calendarReadingTarget(value);
  if(!target||typeof value.runId!=='string'||!value.runId||!Number.isFinite(value.startedAt)||value.startedAt<0||value.startedAt>8.64e15||!page(value.startPage))return null;
  const logged=value.logged;
  return {...target,runId:value.runId,startedAt:value.startedAt,startPage:value.startPage,
    ...(page(logged?.page)?{logged:{page:logged.page,handled:logged.handled===true}}:{})};
}

export function nextCalendarReadingTarget(targets,tasks,current,now=Date.now()){
  const byId=new Map(tasks.map(task=>[task.id,task]));
  const candidates=[];
  for(const target of targets){
    if(target.bookId!==current.bookId||target.id===current.id)continue;
    const task=byId.get(target.taskId);
    if(!task||task.done||task.skipped)continue;
    const blocks=target.blockId?task.blocks?.filter(item=>item.id===target.blockId)||[]:
      [{id:null,date:target.day||task.date},...(target.day?task.blocks?.filter(item=>item.taskDay===target.day)||[]:[])];
    for(const block of blocks){
      const occurrence=block.date,slot=occurrence&&calendarTaskBlock(task,block.id,occurrence);
      if(!slot||+slot.start<=now||!openFocusBlock({task,occurrence,taskDay:slot.taskDay}))continue;
      if(readingTargetForBooking(targets,task,block.id,occurrence)?.id!==target.id)continue;
      candidates.push({target,start:+slot.start});
    }
  }
  return candidates.sort((a,b)=>a.start-b.start)[0]||null;
}

export function relinkCalendarReading(targets,from,to){
  return (targets||[]).map(target=>target.bookId===from?{...target,bookId:to}:target);
}

export function readingPageRange(from,to){
  return from===to?`Page ${to}`:`Pages ${from}–${to}`;
}
