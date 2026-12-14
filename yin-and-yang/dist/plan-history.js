import {calendarAllDayTasks,calendarEventOccurrences,calendarTaskBlock,eventOccurrenceDay,shiftDay,weekDays} from './calendar.js';
import {dayKey} from './state.js';

const historyLimit=500;
const repeats=record=>record.repeat&&record.repeat!=='none'&&(record.kind==='task'||record.manual);
const midday=day=>new Date(day+'T12:00:00');
const dayString=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value);
const position=(start,end,allDay=false)=>({start:+start,end:+end,allDay});
const allDayPosition=(day,endDay)=>position(shiftDay(midday(day),0),endDay?shiftDay(midday(endDay),0):shiftDay(midday(day),1),true);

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

export function recordPlanChanges(history,before,after,now=Date.now()){
  const changes=[];
  for(const key of new Set([...before.keys(),...after.keys()])){
    const previous=before.get(key),current=after.get(key);
    if(scheduleKey(previous)!==scheduleKey(current))changes.push({before:previous,after:current});
  }
  if(!changes.length)return history;
  return [...history,{id:globalThis.crypto.randomUUID(),at:now,changes}].slice(-historyLimit);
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
    return changes.length?[{id:item.id,at:item.at,changes}]:[];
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

export function planChangesOn(history=[],date){
  const from=+shiftDay(date,0),to=+shiftDay(date,1);
  return planPositionsChanged(history,[dayKey(date),dayKey(shiftDay(date,-1))],from,to)
    .map(({key,...change})=>change);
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

export function taskMovesInReviewWeek(state,week,now=new Date()){
  const dates=weekDays(week),start=dates[0],end=shiftDay(start,7);
  const firstDay=dayKey(start),lastDay=dayKey(end),through=Math.min(+now,+end-1);
  const days=dates.map(dayKey);
  const result=new Map(),audited=new Set();
  const append=(id,move)=>{
    const entries=result.get(id)||[];
    entries.push(move);result.set(id,entries);
  };
  for(const entry of state.planHistory||[]){
    if(entry.at<+start||entry.at>through)continue;
    const changes=entry.changes.filter(change=>(change.after||change.before)?.kind==='task');
    const grouped=new Map();
    for(const {key,labels,before,after} of planPositionsChanged([{...entry,changes}],days,-Infinity,Infinity,true)){
      if(!labels.includes('Moved')&&!labels.includes('Time changed'))continue;
      const [,id]=JSON.parse(key);
      const legs=grouped.get(id)||[];
      legs.push({before,after});grouped.set(id,legs);
    }
    for(const [id,legs] of grouped){
      append(id,{at:entry.at,legs});
      audited.add(JSON.stringify([dayKey(new Date(entry.at)),id]));
    }
  }
  // Older backups only have the daily move summary, which combines edits on the same day.
  const legacy=new Map();
  const recordedSlot=slot=>{
    if(!dayString(slot?.date))return null;
    const start=+new Date(slot.date+'T'+(slot.time||'00:00'));
    return Number.isFinite(start)?{start,allDay:!slot.time}:null;
  };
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
