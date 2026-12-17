import {shiftDay} from './calendar.js';
import {actualDayEntries,distinctActualTime} from './actual-overlaps.js';

function validDay(day){
  if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
  const date=new Date(day+'T00:00:00Z');
  return Number.isFinite(+date)&&date.toISOString().slice(0,10)===day;
}
const validTime=value=>Number.isFinite(value)&&Math.abs(value)<=8.64e15;

function loadRows(rows){
  const usable=rows.filter(row=>typeof row?.key==='string'&&planSubject(row.key)&&typeof row.title==='string'&&
    validTime(row.start)&&validTime(row.end)&&row.end>row.start);
  return [...new Map(usable.map(({key,title,start,end,allDay})=>[key,{key,title,start,end,allDay:allDay===true}])).values()];
}

export function loadDayPlanSnapshots(value){
  if(!Array.isArray(value))return [];
  const saved=value.filter(item=>validDay(item?.day)&&validTime(item.at)&&Array.isArray(item.rows));
  return [...new Map(saved.map(({day,at,rows})=>[day,{day,at,rows:loadRows(rows)}])).values()];
}

function changed(before,after){
  return before.start!==after.start||before.end!==after.end||before.allDay!==after.allDay||before.title!==after.title;
}

function planTotal(rows,date){
  const start=+shiftDay(date,0),end=+shiftDay(date,1);
  return distinctActualTime(rows.filter(row=>!row.allDay).map(row=>({from:Math.max(start,row.start),to:Math.min(end,row.end)})));
}

function subject(kind,id){
  return id?JSON.stringify([kind,id]):null;
}

function planSubject(key){
  try{
    const [kind,id]=JSON.parse(key);
    return ['task','event'].includes(kind)&&typeof id==='string'?subject(kind,id):null;
  }catch{return null;}
}

export function biggestDayPlanChange(original,final,date){
  const start=+shiftDay(date,0),end=+shiftDay(date,1);
  const before=new Map(original.rows.map(row=>[row.key,row]));
  const after=new Map(final.map(row=>[row.key,row]));
  const bounds=slot=>slot&&!(slot.allDay&&JSON.parse(slot.key)[0]==='task')?
    [Math.max(start,slot.start),Math.min(end,slot.end)]:[0,0];
  let biggest=null;
  for(const key of new Set([...before.keys(),...after.keys()])){
    const previous=before.get(key),current=after.get(key);
    if(previous&&current&&previous.start===current.start&&previous.end===current.end&&previous.allDay===current.allDay)continue;
    const [leftStart,leftEnd]=bounds(previous),[rightStart,rightEnd]=bounds(current);
    const overlap=Math.max(0,Math.min(leftEnd,rightEnd)-Math.max(leftStart,rightStart));
    const impact=Math.max(leftEnd-leftStart,rightEnd-rightStart)-overlap;
    const distance=previous&&current?Math.abs(current.start-previous.start):0;
    if(biggest&&(impact<biggest.impact||impact===biggest.impact&&distance<=biggest.distance))continue;
    const label=!previous?'Added to the plan':!current?'Off today’s plan':
      previous.allDay!==current.allDay?'Changed timing':previous.start!==current.start?'Moved':
      current.end<previous.end?'Shortened':'Lengthened';
    biggest={key,title:(current||previous).title,before:previous,after:current,impact,distance,label};
  }
  return biggest;
}

export function compareDayPlan(original,final,recorded,finished,date,trims){
  const before=new Map(original.rows.map(row=>[row.key,row]));
  const after=new Map(final.map(row=>[row.key,row]));
  const originalSubjects=new Set(original.rows.map(row=>planSubject(row.key)).filter(Boolean));
  const plannedSubjects=new Set([...originalSubjects,...final.map(row=>planSubject(row.key)).filter(Boolean)]);
  const timedSubjects=new Set();
  const actual=actualDayEntries(recorded,date,trims).map(({actualEntry,segment,session,activity,attendance})=>{
    const {kind,title,from,to}=actualEntry;
    const subjects=[subject('task',segment?.taskId),subject('task',segment?.pairedTask?.id),
      subject('event',attendance?.eventId)].filter(Boolean);
    for(const key of subjects)timedSubjects.add(key);
    const label=kind==='activity'?'Logged':kind==='attendance'?'Attended':kind==='crochet'?'Crochet':
      kind==='break'?'Rest':session?.checkedOff?'Checked off':'Focus';
    const outside=subjects.filter(key=>!plannedSubjects.has(key)).length;
    const status=outside===0?'':outside<subjects.length?'Includes unplanned work':'Outside the plan';
    return {title,start:from,end:to,label,status};
  }).sort((a,b)=>a.start-b.start);
  const untimed=finished.filter(item=>!timedSubjects.has(subject('task',item.taskId)))
    .map(item=>({...item,outside:!plannedSubjects.has(subject('task',item.taskId))}));
  return {
    original:original.rows.map(row=>({...row,status:after.has(row.key)?'':'Off the final plan'})),
    final:final.map(row=>{
      const previous=before.get(row.key);
      return {...row,status:!previous?'Added to plan':changed(previous,row)?'Changed':''};
    }),
    actual,untimed,
    originalTime:planTotal(original.rows,date),finalTime:planTotal(final,date),
    actualTime:distinctActualTime(actual.map(row=>({from:row.start,to:row.end})))
  };
}
