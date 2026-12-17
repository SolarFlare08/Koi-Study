import {calendarAllDayTasks,calendarEventOccurrences,calendarTaskBlock,eventOccurrenceDay,shiftDay,weekDays} from './calendar.js';
import {dayKey} from './state.js';

const historyLimit=500;
export const moveReasonLimit=160;
const moveReasonText=value=>typeof value==='string'?value.trim().slice(0,moveReasonLimit):'';
const repeats=record=>record.repeat&&record.repeat!=='none'&&(record.kind==='task'||record.manual);
const midday=day=>new Date(day+'T12:00:00');
const dayString=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value);
const position=(start,end,allDay=false)=>({start:+start,end:+end,allDay});
const allDayPosition=(day,endDay)=>position(shiftDay(midday(day),0),endDay?shiftDay(midday(endDay),0):shiftDay(midday(day),1),true);
function recordedSlot(slot){
  if(!dayString(slot?.date))return null;
  const start=+new Date(slot.date+'T'+(slot.time||'00:00'));
  return Number.isFinite(start)?{start,allDay:!slot.time}:null;
}

export function snapshotPlan(state){
  const records=new Map();
  for(const {id,text,date,time,estimate,deadline,repeat,repeatEvery,repeatBefore,skipped,excludedDays,
    blocks,occurrenceTimes,occurrenceMinutes,seriesSchedules} of state.tasks){
    if(!date&&!deadline&&!blocks?.length)continue;
    const record={kind:'task',id,title:text,date,time,estimate,deadline,repeat,repeatEvery,repeatBefore,skipped,excludedDays,
      blocks:blocks?.map(({id,date,time,minutes,taskDay})=>({id,date,time,minutes,taskDay})),occurrenceTimes,occurrenceMinutes,seriesSchedules};
    records.set('task:'+id,structuredClone(record));
  }
  for(const {id,title,start,end,day,endDay,manual,repeat,repeatEvery,repeatBefore,excludedDays,skippedOccurrence,
    planSeriesId,planOccurrenceDay,cadenceDate} of state.calendarEvents){
    records.set('event:'+id,structuredClone({kind:'event',id,title,start,end,day,endDay,manual,repeat,repeatEvery,repeatBefore,
      excludedDays,skippedOccurrence,planSeriesId,planOccurrenceDay,cadenceDate}));
  }
  return records;
}

function scheduleKey(record){
  if(!record)return '';
  const {title,...timing}=record;
  return JSON.stringify(timing);
}

export function recordPlanChanges(history,before,after,now=Date.now(),moveReason){
  const changes=[];
  for(const key of new Set([...before.keys(),...after.keys()])){
    const previous=before.get(key),current=after.get(key);
    if(scheduleKey(previous)!==scheduleKey(current))changes.push({before:previous,after:current});
  }
  if(!changes.length)return history;
  const reason=moveReasonText(moveReason);
  return [...history,{id:globalThis.crypto.randomUUID(),at:now,changes,...(reason?{reason}:{})}].slice(-historyLimit);
}

export function loadPlanHistory(value){
  if(!Array.isArray(value))return [];
  const usable=record=>record&&['task','event'].includes(record.kind)&&typeof record.id==='string'&&typeof record.title==='string'&&
    ['blocks','seriesSchedules','excludedDays'].every(key=>record[key]===undefined||Array.isArray(record[key]))&&
    (record.blocks||[]).every(block=>block&&dayString(block.date)&&typeof block.time==='string'&&Number.isFinite(block.minutes))&&
    (record.seriesSchedules||[]).every(rule=>rule&&dayString(rule.from)&&dayString(rule.date));
  return value.flatMap(item=>{
    if(typeof item?.id!=='string'||!Number.isFinite(item.at)||!Number.isFinite(+new Date(item.at))||!Array.isArray(item.changes))return [];
    const changes=item.changes.filter(change=>change&&(usable(change.before)||usable(change.after))&&
      (!change.before||usable(change.before))&&(!change.after||usable(change.after)));
    const reason=moveReasonText(item.reason);
    return changes.length?[{id:item.id,at:item.at,changes,...(reason?{reason}:{})}]:[];
  }).sort((a,b)=>a.at-b.at).slice(-historyLimit);
}

function addTaskPositions(positions,task,days){
  if(task.skipped)return;
  const recurring=repeats(task);
  const add=(key,slot)=>positions.set(JSON.stringify(['task',task.id,key]),{...slot,title:task.title});
  for(const day of days){
    const slot=calendarTaskBlock(task,null,day);
    const key=recurring?day:'main';
    if(slot)add(key,position(slot.start,slot.end));
    else if(calendarAllDayTasks([task],midday(day),true).length)add(key,allDayPosition(day));
  }
  const replaced=new Set();
  for(const {id,date,taskDay} of task.blocks||[]){
    const slot=calendarTaskBlock(task,id,date);
    if(!slot)continue;
    let key='block:'+id;
    if(recurring&&taskDay&&!replaced.has(taskDay)&&task.occurrenceTimes?.[taskDay]===''){
      key=taskDay;
      replaced.add(taskDay);
    }
    add(key,position(slot.start,slot.end));
  }
}

function addEventPositions(positions,event,days){
  for(const day of days){
    for(const item of calendarEventOccurrences([event],midday(day))){
      const occurrence=event.planOccurrenceDay||(repeats(event)?eventOccurrenceDay(item):'main');
      const key=JSON.stringify(['event',event.planSeriesId||event.id,occurrence]);
      const slot=item.day?allDayPosition(item.day,item.endDay):position(item.start,item.end);
      positions.set(key,{...slot,title:event.title});
    }
  }
}

export function dayPlanRows(state,date){
  const start=+shiftDay(date,0),end=+shiftDay(date,1);
  const days=[dayKey(shiftDay(date,-1)),dayKey(date)];
  const positions=new Map();
  for(const task of state.tasks)addTaskPositions(positions,{...task,kind:'task',title:task.text},days);
  for(const event of state.calendarEvents)addEventPositions(positions,{...event,kind:'event'},days);
  return [...positions].filter(([,slot])=>slot.start<end&&slot.end>start)
    .map(([key,slot])=>({key,...slot})).sort((a,b)=>Number(b.allDay)-Number(a.allDay)||a.start-b.start);
}

export function planChangesOn(history=[],date,{includeKeys=false}={}){
  const from=+shiftDay(date,0),to=+shiftDay(date,1);
  return planPositionsChanged(history,[dayKey(date),dayKey(shiftDay(date,-1))],from,to)
    .map(({key,...change})=>includeKeys?{key,...change}:change);
}

export function taskPlanBeforeDeadline(history,task,cutoff){
  const entries=(history||[]).flatMap(entry=>{
    const changes=entry.changes.filter(change=>{
      const record=change.after||change.before;
      return record.kind==='task'&&record.id===task.id;
    });
    return changes.length?[{...entry,changes}]:[];
  });
  const after=entries.find(entry=>entry.at>=cutoff);
  const before=entries.filter(entry=>entry.at<cutoff);
  const snapshot=after?after.changes[0].before:before.length?before.at(-1).changes.at(-1).after:
    snapshotPlan({tasks:[task],calendarEvents:[]}).get('task:'+task.id);
  return {snapshot,entries:before,recorded:entries.length>0};
}

export function taskMovesBeforeDeadline(entries,deadline,occurrence,legacy=[],taskId,timed=false){
  const moves=entries.flatMap(entry=>{
    const records=entry.changes.flatMap(({before,after})=>[before,after].filter(Boolean));
    const linked=new Set(records.flatMap(record=>(record.blocks||[])
      .filter(block=>(block.taskDay||block.date)===occurrence).map(block=>'block:'+block.id)));
    const legs=planPositionsChanged([entry],[occurrence||deadline],-Infinity,Infinity,true)
      .filter(({key,labels})=>{
        const [, ,slot]=JSON.parse(key);
        return (!occurrence||slot===occurrence||linked.has(slot))&&(labels.includes('Moved')||labels.includes('Time changed'));
      }).map(({before,after})=>({before,after}));
    return legs.length?[{at:entry.at,reason:entry.reason,legs}]:[];
  });
  const auditedDays=new Set(entries.map(entry=>dayKey(new Date(entry.at))));
  for(const move of legacy){
    if(!dayString(move.day)||move.day>deadline||timed&&move.day===deadline||auditedDays.has(move.day))continue;
    let id,type;
    try{[id,type]=JSON.parse(JSON.parse(move.id)[1]);}catch{continue;}
    if(id!==taskId||type==='event'||occurrence&&occurrence!==move.from?.date&&occurrence!==move.to?.date)continue;
    const before=recordedSlot(move.from),after=recordedSlot(move.to);
    if(before&&after&&(before.start!==after.start||before.allDay!==after.allDay))
      moves.push({at:+midday(move.day),dateOnly:true,legs:[{before,after}]});
  }
  return moves.sort((a,b)=>b.at-a.at);
}

export function planMovesForReview(history,first,last,through){
  const from=+shiftDay(first,0),to=+shiftDay(last,1),days=[];
  for(let day=shiftDay(first,-1);+day<to;day=shiftDay(day,1))days.push(dayKey(day));
  const moves=new Map();
  for(const change of planPositionsChanged((history||[]).filter(item=>item.at>=from&&item.at<=through),days,from,to)){
    if(!change.labels.includes('Moved')||change.before.allDay||change.after.allDay)continue;
    const prior=moves.get(change.key);
    moves.set(change.key,{...change,before:prior?.before||change.before});
  }
  return [...moves.values()].filter(move=>move.before.start!==move.after.start);
}

// A series can change weekdays, leaving no dates with both an old and new occurrence.
function seriesMoveAnchor({before,after},changes){
  if(!before||!after||!repeats(before))return;
  if(before.kind==='task'){
    const oldRules=new Map((before.seriesSchedules||[]).map(rule=>[rule.from,rule]));
    const rule=(after.seriesSchedules||[]).find(item=>JSON.stringify(oldRules.get(item.from))!==JSON.stringify(item));
    const from=calendarTaskBlock(before,null,rule?.from||before.date);
    const to=calendarTaskBlock(after,null,rule?.date||after.date);
    if(from&&to)return [position(from.start,from.end),position(to.start,to.end)];
    return;
  }
  const following=after.repeatBefore&&after.repeatBefore!==before.repeatBefore&&changes.find(change=>
    !change.before&&change.after?.kind==='event'&&change.after.planSeriesId===(before.planSeriesId||before.id))?.after;
  const original=following?calendarEventOccurrences([before],midday(after.repeatBefore))
    .find(item=>eventOccurrenceDay(item)===after.repeatBefore):before;
  if(!original)return;
  const slot=event=>event.day?allDayPosition(event.day,event.endDay):position(event.start,event.end);
  return [slot(original),slot(following||after)];
}

export function calendarMovesInReviewWeek(state,week,now=new Date()){
  const dates=weekDays(week),start=+dates[0],end=+shiftDay(dates[0],7);
  const days=dates.map(dayKey),through=Math.min(+now,end-1);
  return (state.planHistory||[]).filter(entry=>entry.at>=start&&entry.at<=through).flatMap(entry=>{
    const grouped=new Map();
    for(const {key,title,labels,before,after} of planPositionsChanged([entry],days,-Infinity,Infinity,true)){
      if(!labels.includes('Moved')&&!labels.includes('Time changed'))continue;
      const [kind,id]=JSON.parse(key),group=JSON.stringify([kind,id]);
      if(!grouped.has(group))grouped.set(group,{id,kind,title,at:entry.at,reason:entry.reason,legs:[]});
      grouped.get(group).legs.push({before,after});
    }
    for(const change of entry.changes){
      const record=change.after;
      if(!record)continue;
      const {id,kind,title}=record;
      const key=JSON.stringify([kind,record.planSeriesId||id]);
      if(grouped.has(key))continue;
      const legs=seriesMoveAnchor(change,entry.changes);
      if(!legs)continue;
      const [before,after]=legs;
      if(Number.isFinite(before.start)&&Number.isFinite(after.start)&&(before.start!==after.start||before.allDay!==after.allDay))
        grouped.set(key,{id,kind,title,at:entry.at,reason:entry.reason,legs:[{before,after}]});
    }
    return [...grouped.values()];
  }).sort((a,b)=>b.at-a.at);
}

export function taskMovesInReviewWeek(state,week,now=new Date(),moves=calendarMovesInReviewWeek(state,week,now)){
  const dates=weekDays(week),start=dates[0],end=shiftDay(start,7);
  const firstDay=dayKey(start),lastDay=dayKey(end);
  const result=new Map(),audited=new Set();
  const append=(id,move)=>{
    const entries=result.get(id)||[];
    entries.push(move);result.set(id,entries);
  };
  for(const {id,kind,at,legs,reason} of moves){
    if(kind!=='task')continue;
    append(id,{at,legs,...(reason?{reason}:{})});
    audited.add(JSON.stringify([dayKey(new Date(at)),id]));
  }
  // Older backups only have the daily move summary, which combines edits on the same day.
  const legacy=new Map();
  for(const move of state.scheduleMoves||[]){
    if(move.day<firstDay||move.day>=lastDay||move.day>dayKey(now))continue;
    let id,type;
    try{[id,type]=JSON.parse(JSON.parse(move.id)[1]);}catch{continue;}
    if(!id||type==='event')continue;
    const key=JSON.stringify([move.day,id]);
    if(audited.has(key))continue;
    const before=recordedSlot(move.from),after=recordedSlot(move.to);
    if(!before||!after||before.start===after.start&&before.allDay===after.allDay)continue;
    if(!legacy.has(key))legacy.set(key,{at:+midday(move.day),dateOnly:true,legs:[]});
    legacy.get(key).legs.push({before,after});
  }
  for(const [key,move] of legacy)append(JSON.parse(key)[1],move);
  return [...result].flatMap(([id,entries])=>entries.length<2?[]:[{
    id,moves:entries.sort((a,b)=>a.at-b.at)
  }]).sort((a,b)=>b.moves.length-a.moves.length||b.moves.at(-1).at-a.moves.at(-1).at);
}

function planPositionsChanged(history,windowDays,from,to,includeTaskDates=false){
  const touches=slot=>slot&&slot.start<to&&Math.max(slot.start+1,slot.end)>from;
  const entries=[];
  for(const {at,changes} of history){
    const days=new Set(windowDays);
    for(const {before,after} of changes){
      for(const record of [before,after].filter(Boolean)){
        const day=record.kind==='task'?record.date||record.deadline:record.day||(Number.isFinite(record.start)?dayKey(new Date(record.start)):'');
        if(dayString(day))days.add(day);
        if(dayString(record.planOccurrenceDay))days.add(record.planOccurrenceDay);
        for(const block of record.blocks||[])if(dayString(block.taskDay))days.add(block.taskDay);
        if(includeTaskDates&&record.kind==='task'){
          for(const date of Object.keys(record.occurrenceTimes||{}))if(dayString(date))days.add(date);
          for(const rule of record.seriesSchedules||[])days.add(rule.date);
        }
      }
    }
    const before=new Map(),after=new Map();
    for(const change of changes){
      for(const [side,positions] of [['before',before],['after',after]]){
        const record=change[side];
        if(record?.kind==='task')addTaskPositions(positions,record,days);
        if(record?.kind==='event')addEventPositions(positions,record,days);
      }
    }
    for(const key of new Set([...before.keys(),...after.keys()])){
      const previous=before.get(key),current=after.get(key);
      if(!touches(previous)&&!touches(current))continue;
      const labels=[];
      if(!previous)labels.push('Added');
      else if(!current)labels.push('Canceled');
      else{
        if(previous.start!==current.start)labels.push('Moved');
        if(previous.allDay!==current.allDay)labels.push('Time changed');
        else{
          const oldLength=previous.end-previous.start,newLength=current.end-current.start;
          if(newLength<oldLength)labels.push('Shortened');
          if(newLength>oldLength)labels.push('Lengthened');
        }
      }
      if(labels.length)entries.push({key,at,title:(current||previous).title,labels,before:previous,after:current});
    }
  }
  return entries.sort((a,b)=>a.at-b.at);
}
