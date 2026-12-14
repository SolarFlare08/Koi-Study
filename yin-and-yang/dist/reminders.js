import {dayKey,optionalCutoffPassed,taskStatus} from './state.js';
import {subscriptionReminder} from './subscriptions.js';
import {calendarEventOccurrences,calendarTaskBlock,eventOccurrenceDay} from './calendar.js';

export const reminderKinds={
  'optional-cutoff':{label:'Optional cutoff passed',action:'Review task'},
  deadline:{label:'Deadline',action:'Open task'},
  'follow-up':{label:'Follow-up',action:'Record reply'},
  renewal:{label:'Subscription renewal',action:'Review renewal'},
  task:{label:'Task reminder',action:'Open task'},
  context:{label:'Garden reminder',action:''}
};

export const contextReminderKinds={
  'break-start':{option:'When my next break starts',label:'Break started'},
  'task-start':{option:'When I start a task',label:'Task started',action:'Open task'},
  'block-end':{option:'When a Calendar block ends',label:'Calendar block ended',action:'Open block'}
};
export const contextReminderLimit=100;
export const contextReminderLabel=record=>record.firedBy==='backup'?'Backup time reached':contextReminderKinds[record.kind].label;
const stamp=value=>Number.isFinite(value)&&value>0&&value<=8.64e15;
const day=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value);
const repeating=item=>item?.repeat&&item.repeat!=='none';

export function contextReminderRecord(value){
  const {id,kind,text,createdAt,taskId,booking,backupAt,firedAt,firedBy}=value||{};
  if(typeof id!=='string'||!id||!Object.hasOwn(contextReminderKinds,kind)||typeof text!=='string'||!text.trim()||!stamp(createdAt))return null;
  const record={id,kind,text:text.trim().slice(0,240),createdAt};
  if(kind==='task-start'){
    if(typeof taskId!=='string'||!taskId)return null;
    record.taskId=taskId;
  }
  if(kind==='block-end'){
    if(!booking||!['task','event'].includes(booking.type)||typeof booking.id!=='string'||!booking.id||!day(booking.occurrence))return null;
    record.booking={type:booking.type,id:booking.id,occurrence:booking.occurrence,
      ...(typeof booking.blockId==='string'&&booking.blockId?{blockId:booking.blockId}:{}),
      ...(typeof booking.seriesId==='string'&&booking.seriesId?{seriesId:booking.seriesId}:{})};
  }
  if(stamp(backupAt)&&backupAt>createdAt)record.backupAt=backupAt;
  if(stamp(firedAt)&&firedAt>createdAt){
    record.firedAt=firedAt;
    if(firedBy==='backup'&&firedAt===record.backupAt)record.firedBy='backup';
  }
  return record;
}

export function loadContextReminders(value){
  return [...new Map((Array.isArray(value)?value:[]).map(contextReminderRecord).filter(Boolean)
    .map(item=>[item.id,item])).values()].slice(0,contextReminderLimit);
}

export function contextBlockEnd(state,{type,id,occurrence,blockId,seriesId}){
  if(type==='task'){
    const task=state.tasks.find(item=>item.id===id);
    if(!task)return null;
    const find=(blockId,date)=>{
      const slot=calendarTaskBlock(task,blockId,date);
      return slot&&{at:+slot.end,title:task.text,destination:{taskId:id,blockId,date}};
    };
    if(blockId){
      const block=task.blocks?.find(item=>item.id===blockId);
      return block?find(blockId,block.date):null;
    }
    if(!repeating(task))return find(null,task.date);
    return find(null,occurrence)||task.blocks?.filter(block=>block.taskDay===occurrence)
      .map(block=>find(block.id,block.date)).filter(Boolean).sort((a,b)=>b.at-a.at)[0]||null;
  }
  const source=state.calendarEvents.find(item=>item.id===id);
  const series=seriesId||source?.planSeriesId||(repeating(source)?id:null);
  const occurrenceOn=(item,date)=>calendarEventOccurrences([item],new Date(date+'T12:00'))
    .find(event=>eventOccurrenceDay(event)===date);
  const replacementId=source?.planOccurrenceDay||occurrence;
  const replacement=series&&state.calendarEvents.find(item=>item.planSeriesId===series&&item.planOccurrenceDay===replacementId);
  let event;
  if(replacement)event=occurrenceOn(replacement,eventOccurrenceDay(replacement));
  else if(!series&&source)event=occurrenceOn(source,eventOccurrenceDay(source));
  else if(series){
    for(const item of state.calendarEvents){
      if((item.planSeriesId||item.id)!==series||item.planOccurrenceDay)continue;
      event=occurrenceOn(item,occurrence);
      if(event)break;
    }
  }
  return event&&!event.day?{at:event.end,title:event.title,destination:{eventId:event.id,date:eventOccurrenceDay(event)}}:null;
}

function contextTimerStarts(state,from,now){
  const breaks=[],tasks=new Map();
  const addTask=(id,at)=>{
    if(!id||!Number.isFinite(at)||at<=from||at>now)return;
    const timestamps=tasks.get(id)||[];
    timestamps.push(at);tasks.set(id,timestamps);
  };
  const read=session=>{
    if(session.finishedAt<from||!session.id)return;
    const events=session.replay||[];
    if(session.mode==='break'){
      const at=events.find(item=>item.action==='start')?.at??session.startedAt;
      if(at>from&&at<=now)breaks.push(at);
      return;
    }
    if(session.mode!=='focus')return;
    if(!events.length){addTask(session.taskSnapshot?.id||session.taskId,session.startedAt);return;}
    let running=false;
    const worked=new Set();
    for(const event of events){
      if(event.at>now)break;
      if(event.action==='start'||event.action==='resume')running=true;
      if(['pause','skip','finish','early'].includes(event.action))running=false;
      if(!running)continue;
      const ids=[event.taskId,event.pairedTask?.id].filter(Boolean);
      for(const id of worked)if(!ids.includes(id))worked.delete(id);
      for(const id of ids){
        if(!worked.has(id))addTask(id,event.at);
        worked.add(id);
      }
    }
  };
  state.history.forEach(read);
  read(state.timer);
  return {breaks,tasks};
}

export function dueContextReminders(state,now=Date.now()){
  const pending=(state.contextReminders||[]).filter(item=>!item.firedAt);
  const starts=pending.filter(item=>item.kind!=='block-end');
  const history=starts.length?contextTimerStarts(state,Math.min(...starts.map(item=>item.createdAt)),+now):null;
  return pending.flatMap(item=>{
    let at;
    if(item.kind==='block-end')at=contextBlockEnd(state,item.booking)?.at;
    else{
      const times=item.kind==='break-start'?history.breaks:history.tasks.get(item.taskId)||[];
      at=times.reduce((first,time)=>time>item.createdAt&&time<first?time:first,Infinity);
    }
    const contextual=at>item.createdAt&&at<=+now;
    const backup=item.backupAt>item.createdAt&&item.backupAt<=+now;
    if(backup&&(!contextual||item.backupAt<at))return [{...item,firedAt:item.backupAt,firedBy:'backup'}];
    return contextual?[{...item,firedAt:at}]:[];
  });
}

export const taskReminderDue=(task,now)=>!task.waitingFor&&Number.isFinite(task.reminderAt)&&task.reminderAt>0&&task.reminderAt<=+now;

export function dueReminders(tasks,subscriptions,now){
  const today=dayKey(now),rows=[];
  for(const task of tasks){
    if(optionalCutoffPassed(task,today)){
      rows.push({kind:'optional-cutoff',id:task.id,title:task.text,day:task.optionalCutoff,
        key:JSON.stringify(['optional-cutoff',task.id,task.optionalCutoff])});
      continue;
    }
    if(taskStatus(task,now)==='skipped')continue;
    if(task.done||task.skipped||taskStatus(task,now)==='done')continue;
    const {id,text:title,deadline,waitingFor,reminderAt}=task;
    if(deadline&&deadline<=today)
      rows.push({kind:'deadline',id,title,day:deadline,overdue:deadline<today,key:JSON.stringify(['deadline',id,deadline])});
    if(waitingFor?.followUp&&waitingFor.followUp<=today)
      rows.push({kind:'follow-up',id,title,day:waitingFor.followUp,subject:waitingFor.subject,
        key:JSON.stringify(['follow-up',id,waitingFor.followUp,waitingFor.subject])});
    if(taskReminderDue(task,now))
      rows.push({kind:'task',id,title,day:dayKey(new Date(reminderAt)),at:reminderAt,acknowledged:task.reminderPopupAt===reminderAt,
        key:JSON.stringify(['task',id,reminderAt])});
  }
  for(const item of subscriptions){
    const reminder=subscriptionReminder(item,now);
    if(reminder)rows.push({kind:'renewal',id:item.id,title:item.name,day:reminder.day,days:reminder.days,
      key:JSON.stringify(['renewal',item.id,reminder.key])});
  }
  const order=Object.keys(reminderKinds);
  return rows.sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind)||a.day.localeCompare(b.day)||
    (a.at||0)-(b.at||0)||a.title.localeCompare(b.title));
}
