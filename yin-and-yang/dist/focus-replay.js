import {sessionTaskHandoffs} from './session-handoff.js';
import {calendarFocusBudget} from './state.js';

const actions=new Set(['start','pause','park','resume','switch','pair','unpair','pair-finish','overtime','finish','early','skip']);
const stops=new Set(['pause','park','finish','early','skip']);
const taskChanges=new Set(['switch','pair','unpair','pair-finish']);
const isDay=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value);

function normalizedCorrection(item){
  if(!Number.isFinite(item?.from)||!Number.isFinite(item?.to)||Math.abs(item.from)>8.64e15||
      Math.abs(item.to)>8.64e15||item.to<=item.from)return null;
  const task=item.task;
  if(task===null)return {from:item.from,to:item.to,task:null};
  if(typeof task?.id!=='string'||!task.id||typeof task.title!=='string')return null;
  return {from:item.from,to:item.to,task:{id:task.id,title:task.title.slice(0,300),projectId:typeof task.projectId==='string'?task.projectId:''}};
}

export function loadFocusCorrections(value){
  return Array.isArray(value)?value.map(normalizedCorrection).filter(Boolean):[];
}

function correctSegment(segments,index,{from,to,task}){
  const source=segments[index];
  if(!source||from<source.at||to>source.end||task&&task.id===source.taskId)return null;
  const parts=[];
  if(source.at<from)parts.push({...source,end:from});
  if(task){
    const {booking,pairedTask,...prior}=source;
    parts.push({...prior,at:from,end:to,taskId:task.id,title:task.title,projectId:task.projectId,
      ...(pairedTask&&pairedTask.id!==task.id?{pairedTask}:{})});
  }
  if(to<source.end)parts.push({...source,at:to});
  return {parts,segments:[...segments.slice(0,index),...parts,...segments.slice(index+1)]};
}

export function previewFocusCorrection(session,index,value){
  if(!session||session.mode!=='focus'||session.live)return null;
  const correction=normalizedCorrection(value);
  const result=correction&&correctSegment(session.segments,index,correction);
  if(!result)return null;
  return {...result,correction,focusMs:result.segments.reduce((sum,{at,end})=>sum+end-at,0)};
}

export function correctedFocusBy(session,key){
  if(!session.focusCorrections?.length)return new Map([[session[key],session.focusMs]]);
  const totals=new Map();
  for(const span of replaySessions([session])[0].segments){
    const id=key==='projectId'?span.projectId??null:span[key];
    totals.set(id,(totals.get(id)||0)+span.end-span.at);
  }
  return totals;
}

function replayBooking(value){
  if(!isDay(value?.occurrence))return null;
  return {occurrence:value.occurrence,blockId:typeof value.blockId==='string'?value.blockId:null,
    ...(isDay(value.taskDay)?{taskDay:value.taskDay}:{})};
}

export function loadReplay(value){
  const events=[];
  for(const item of Array.isArray(value)?value:[]){
    if(!actions.has(item?.action)||!Number.isFinite(item.at)||Math.abs(item.at)>8.64e15||item.at<(events.at(-1)?.at??-Infinity))continue;
    const booking=replayBooking(item.booking);
    events.push({action:item.action,at:item.at,taskId:typeof item.taskId==='string'?item.taskId:'',
      title:typeof item.title==='string'?item.title.slice(0,160):'',
      projectId:typeof item.projectId==='string'?item.projectId:'',
      ...(typeof item.pairedTask?.id==='string'&&typeof item.pairedTask.title==='string'?{pairedTask:{
        id:item.pairedTask.id,title:item.pairedTask.title.slice(0,300),projectId:typeof item.pairedTask.projectId==='string'?item.pairedTask.projectId:'',
        ...replayBooking(item.pairedTask),
      }}:{}),
      ...(booking?{booking}:{}),
      ...(item.action==='pair-finish'&&typeof item.finishedTask==='string'?{finishedTask:item.finishedTask.slice(0,300)}:{}),
      ...(item.action==='switch'&&item.reason==='stuck'?{reason:'stuck'}:{}),
      ...(item.action==='pause'&&typeof item.note==='string'&&item.note.trim()?{note:item.note.trim().slice(0,240)}:{})});
  }
  return events;
}

export function currentFocusPause(timer){
  if(timer?.mode!=='focus'||timer.status!=='paused'||!timer.id)return null;
  const index=timer.replay?.findLastIndex(event=>event.action==='pause')??-1;
  return index<0?null:{sessionId:timer.id,index,event:timer.replay[index]};
}

export function editFocusPause(timer,expected,text){
  const pause=currentFocusPause(timer);
  if(!pause||pause.sessionId!==expected?.sessionId||pause.index!==expected.index||pause.event.at!==expected.event.at)return null;
  const note=text.trim().slice(0,240);
  const event={...pause.event};
  if(note)event.note=note;else delete event.note;
  return timer.replay.map((item,index)=>index===pause.index?event:item);
}

export function addReplayEvent(timer,action,now,task,pairedTask){
  if(!['focus','break'].includes(timer.mode))return;
  if(action!=='start'&&!timer.replay?.length)return;
  const last=timer.replay?.at(-1);
  const current=task===undefined?(last||timer.taskSnapshot):task;
  const pair=action==='pair'?pairedTask:taskChanges.has(action)?null:last?.pairedTask;
  const booking=action==='switch'?null:last?.booking;
  timer.replay=[...(timer.replay||[]),{action,at:Math.max(now,last?.at??now),
    taskId:current?.taskId??current?.id??'',title:current?.title??current?.text??'',projectId:current?.projectId||'',
    ...(pair?{pairedTask:pair}:{}),...(booking?{booking}:{})}];
}

function canChangeFocusPair(timer,now){
  const previous=timer.replay?.at(-1);
  return timer.mode==='focus'&&timer.id&&previous?.taskId&&!timer.mistakeId&&!timer.sequence&&
    ['running','paused','overtime'].includes(timer.status)&&(timer.status!=='running'||timer.endAt>now);
}

export function setPairedFocusTask(timer,pairedTask,now){
  const previous=timer.replay?.at(-1);
  if(!canChangeFocusPair(timer,now)||pairedTask?.id===previous.taskId||(!pairedTask&&!previous.pairedTask))return false;
  addReplayEvent(timer,pairedTask?'pair':'unpair',now,undefined,pairedTask);
  return true;
}

export function finishPairedFocusTask(timer,task,now){
  const previous=timer.replay?.at(-1),pair=previous?.pairedTask;
  if(!pair||!canChangeFocusPair(timer,now)||![previous.taskId,pair.id].includes(task.id))return false;
  const promote=task.id===previous.taskId;
  addReplayEvent(timer,'pair-finish',now,promote?pair:previous);
  const event=timer.replay.at(-1);
  event.finishedTask=task.text;
  if(promote){
    event.booking=replayBooking(pair);
    if(timer.block)timer.calendarBlock=timer.block;
    delete timer.block;
    delete timer.taskPlan;
    delete timer.courseContext;
  }
  return true;
}

export function stuckSwitchTaskId(timer){
  const latest=timer?.replay?.findLast(event=>event.action==='switch'||event.action==='pair-finish');
  return latest?.reason==='stuck'?latest.taskId:null;
}

export function replayTaskSwitch(timer,task,now){
  if(timer.mode!=='focus'||!timer.id||timer.block||timer.status==='overtime')return;
  if(timer.status==='running'&&now>=timer.endAt)return;
  const last=timer.replay?.at(-1);
  if((last?.taskId??timer.taskSnapshot?.id??'')!==(task?.id||''))addReplayEvent(timer,'switch',now,task||null);
}

export function replaySessions(history,timer,now,mode='focus'){
  const sessions=history.filter(item=>item.mode===mode);
  const timeField=mode==='break'?'breakMs':'focusMs';
  if(timer?.mode===mode&&timer.id&&!sessions.some(item=>item.id===timer.id)){
    sessions.push({id:timer.id,mode,replay:timer.replay,taskId:timer.taskSnapshot?.id,taskTitle:timer.taskSnapshot?.text,
      calendarBlock:timer.block||timer.calendarBlock,
      taskHandoffs:timer.taskHandoffs,
      projectId:timer.taskSnapshot?.projectId,[timeField]:Math.max(0,timer.total-(timer.status==='running'?Math.max(0,timer.endAt-now):timer.remaining))+
        (timer.status==='overtime'?Math.max(0,now-timer.endAt):0),
      finishedAt:timer.status==='running'?Math.min(now,timer.endAt):now,live:timer.status,
      overtimeMs:timer.status==='overtime'?Math.max(0,now-timer.endAt):0});
  }
  return sessions.map(session=>{
    const events=session.replay||[];
    let segments=[];
    let start, running=false;
    function close(at){
      if(start&&at>=start.at)segments.push({...start,end:at});
      start=null;
    }
    for(const event of events){
      if(stops.has(event.action)){close(event.at);running=false;}
      else if(taskChanges.has(event.action)){close(event.at);if(running)start=event;}
      else{close(event.at);running=true;start=event;}
    }
    if(start)close(session.finishedAt);
    const elapsed=mode==='focus'?session.recordedFocusMs??session.focusMs:session[timeField];
    const estimated=!events.length&&Number.isFinite(elapsed)&&elapsed>0&&!session.live;
    if(estimated)segments.push({at:session.finishedAt-elapsed,end:session.finishedAt,
      taskId:session.taskId,title:session.taskTitle,projectId:session.projectId});
    if(!segments.length&&events.length){
      const event=events[0];
      segments.push({...event,end:event.at});
    }
    for(const correction of session.focusCorrections||[]){
      const index=segments.findIndex(span=>span.at<=correction.from&&span.end>=correction.to);
      const result=correctSegment(segments,index,correction);
      if(result)segments=result.segments;
    }
    return {...session,events,segments,estimated};
  });
}

export const checkoffCreditLabels={whole:'Whole block',focus:'Focus only',actual:'Enter actual time'};

export function checkedOffSessions(completions){
  return completions.flatMap(({id,taskId,text,projectId,at,bookedTime,actualStart,actualDuration,creditMode})=>{
    const {from,to,occurrence,blockId}=bookedTime||{};
    if(!isDay(occurrence)||!Number.isFinite(from)||!Number.isFinite(to)||to<=from||
        Math.abs(from)>8.64e15||Math.abs(to)>8.64e15||to-from>25*3600000)return [];
    const bookedDuration=to-from;
    const bookedFocus=Number.isFinite(bookedTime.focusDuration)&&bookedTime.focusDuration>0&&bookedTime.focusDuration<=bookedDuration?
      bookedTime.focusDuration:calendarFocusBudget(bookedDuration);
    const custom=Number.isFinite(actualDuration)&&actualDuration>0&&actualDuration<=25*3600000;
    const mode=Object.hasOwn(checkoffCreditLabels,creditMode)?creditMode:custom?'actual':'whole';
    const duration=mode==='focus'?bookedFocus:mode==='actual'&&custom?actualDuration:bookedDuration;
    const checkedOffEarly=Number.isFinite(at)&&at<from;
    const moved=Number.isFinite(actualStart)&&Math.abs(actualStart)<=8.64e15&&actualStart+duration<=8.64e15;
    const start=moved?actualStart:checkedOffEarly?at-duration:from;
    const finish=start+duration;
    return [{id:`checked-off:${id}`,completionId:id,taskId,taskTitle:text,projectId,mode:'focus',outcome:'completed',
      checkedOff:true,checkedOffEarly,checkedOffMoved:moved,creditMode:mode,bookedDuration,bookedFocus,focusMs:duration,
      finishedAt:finish,calendarBlock:{occurrence,blockId},
      events:[],segments:[{at:start,end:finish,taskId,title:text,projectId}]}];
  });
}

export function moveCheckedOffTime(state,id,expectedStart,start,now=Date.now()){
  const completion=state.taskActivity.find(item=>item.id===id);
  const span=completion&&checkedOffSessions([completion])[0]?.segments[0];
  if(!span||span.at!==expectedStart)return null;
  return editCheckedOffTime(state,id,span,{at:start,end:start+span.end-span.at},now);
}

export function editCheckedOffTime(state,id,expected,{at:start,end},now=Date.now()){
  const completion=state.taskActivity.find(item=>item.id===id);
  const session=completion&&checkedOffSessions([completion])[0];
  const span=session?.segments[0],duration=end-start;
  if(!span||span.at!==expected.at||span.end!==expected.end||
      (start===span.at&&end===span.end)||!Number.isFinite(start)||!Number.isFinite(end)||
      Math.abs(start)>8.64e15||end>Math.min(now,8.64e15)||duration<=0||duration>25*3600000)return null;
  const mode=duration===session.focusMs?session.creditMode:'actual';
  return changeCheckoff(state,completion,{start,mode,duration:mode==='actual'?duration:undefined});
}

export function setCheckedOffCredit(state,id,expected,mode,manual,now=Date.now()){
  const completion=state.taskActivity.find(item=>item.id===id);
  const session=completion&&checkedOffSessions([completion])[0];
  const span=session?.segments[0];
  if(!span||span.at!==expected.at||span.end!==expected.end||
      session.creditMode!==expected.creditMode||!Object.hasOwn(checkoffCreditLabels,mode))return null;
  if(mode==='actual'){
    const {at:start,end}=manual||{}, duration=end-start;
    if(!Number.isFinite(start)||!Number.isFinite(end)||Math.abs(start)>8.64e15||
      end>Math.min(now,8.64e15)||duration<=0||duration>25*3600000)return null;
    return changeCheckoff(state,completion,{start,duration,mode});
  }
  const duration=mode==='focus'?session.bookedFocus:session.bookedDuration;
  const start=session.checkedOffMoved?span.at:undefined;
  if(start!==undefined&&start+duration>Math.min(now,8.64e15))return null;
  return changeCheckoff(state,completion,{start,mode});
}

function changeCheckoff(state,completion,next){
  const booking=JSON.stringify(completion.bookedTime);
  const id=completion.id;
  const before={start:completion.actualStart,duration:completion.actualDuration,mode:completion.creditMode};
  if(before.start===next.start&&before.duration===next.duration&&before.mode===next.mode)return null;
  const apply=(latest,expected,next)=>{
    const current=latest.taskActivity.find(item=>item.id===id);
    if(!current||current.at!==completion.at||JSON.stringify(current.bookedTime)!==booking||
        current.actualStart!==expected.start||current.actualDuration!==expected.duration||current.creditMode!==expected.mode)return false;
    const updated={...current,actualStart:next.start,actualDuration:next.duration,creditMode:next.mode};
    if(next.start===undefined)delete updated.actualStart;
    if(next.duration===undefined)delete updated.actualDuration;
    if(next.mode===undefined)delete updated.creditMode;
    latest.taskActivity=latest.taskActivity.map(item=>item===current?updated:item);
    return true;
  };
  apply(state,before,next);
  const undo=latest=>apply(latest,next,before);
  undo.redo=latest=>apply(latest,before,next);
  return undo;
}

export function actualScheduleSessions(history,timer,now,completions=[]){
  return [...replaySessions(history,timer,now),...replaySessions(history,timer,now,'break'),...checkedOffSessions(completions)];
}

export function actualScheduleTotals(blocks,date){
  const start=+new Date(date.getFullYear(),date.getMonth(),date.getDate());
  const end=+new Date(date.getFullYear(),date.getMonth(),date.getDate()+1);
  const totals={focus:0,break:0};
  for(const {segment,session} of blocks){
    totals[session.mode==='break'?'break':'focus']+=Math.max(0,Math.min(end,segment.end)-Math.max(start,segment.at));
  }
  return totals;
}

export function replayBlocks(sessions,date,project='all'){
  const day=new Date(date.getFullYear(),date.getMonth(),date.getDate());
  const next=new Date(day);next.setDate(day.getDate()+1);
  const minute=timestamp=>{
    const local=new Date(timestamp);
    return local.getHours()*60+local.getMinutes()+local.getSeconds()/60;
  };
  const blocks=[];
  for(const session of sessions){
    session.segments.forEach((segment,index)=>{
      if(segment.end===segment.at&&['pair','unpair','pair-finish'].includes(segment.action))return;
      if(session.mode==='break'&&(project!=='all'||segment.end<=segment.at))return;
      if(project!=='all'&&(segment.projectId||'inbox')!==project&&
          (!segment.pairedTask||(segment.pairedTask.projectId||'inbox')!==project))return;
      if(segment.at>=+next||segment.end<+day||segment.end===+day&&segment.at<+day)return;
      const start=segment.at<=+day?0:Math.min(1439,Math.floor(minute(segment.at)));
      const end=segment.end>=+next?1440:Math.max(start+1,Math.ceil(minute(segment.end)));
      blocks.push({session,segment,index,start,end});
    });
  }
  return blocks;
}

export function projectSessionTimeline(history,projectId,tasks){
  const titles=new Map(tasks.map(task=>[task.id,task.text])), groups=new Map();
  const recorded=replaySessions(history,null,0).filter(session=>Math.abs(session.finishedAt)<=8.64e15);
  for(const session of recorded.sort((a,b)=>b.finishedAt-a.finishedAt)){
    const durations=new Map();
    const handoffs=new Map(sessionTaskHandoffs(session).map(item=>[item.taskId,item.handoff]));
    const spans=session.segments.length?session.segments:[{taskId:session.taskId,end:0,at:0,projectId:session.projectId}];
    for(const span of spans){
      const taskId=span.taskId||'';
      const project=span.projectId||(!taskId?session.projectId:null);
      if(project!==projectId)continue;
      const previous=durations.get(taskId);
      durations.set(taskId,{ms:(previous?.ms||0)+span.end-span.at,title:span.title||previous?.title||''});
    }
    for(const [taskId,{ms,title}] of durations){
      const original=taskId===(session.taskId||'');
      const group=groups.get(taskId)||{title:titles.get(taskId)||title||session.taskTitle||'Exam and project practice',entries:[]};
      group.entries.push({id:session.id,at:session.finishedAt,ms,completed:session.outcome==='completed',
        goal:original?session.goal:undefined,review:original?session.review:undefined,
        startHandoff:original?session.startHandoff:undefined,
        nextHandoff:handoffs.get(taskId),
        retry:session.mistakeId?session.mistakeResult===true?'Solved':session.mistakeResult===false?'Still stuck':session.outcome==='completed'?'Awaiting review':'Skipped':undefined});
      groups.set(taskId,group);
    }
  }
  return [...groups.values()];
}
