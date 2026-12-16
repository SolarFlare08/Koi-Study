import {calendarAllDayTasks,calendarBlocks,calendarFocusKey,calendarFocusTotals,calendarTaskBlock,allDayEvents,layoutBlocks,planningEventRanges,shiftDay,taskCheckoffBooking,timeMinutes,weekDays} from './calendar.js';
import {calendarFocusBudget,calendarRhythm,dayKey,taskCompletionId,taskOccursOn,taskStatus,taskTypeOptions} from './state.js';
import {countReadingChapters} from './reading-shelf.js';
import {reportEvents} from './planner-report.js';
import {sessionHandoff,sessionTaskHandoffs} from './session-handoff.js';
import {actualScheduleSessions,checkedOffSessions,replayBlocks,replaySessions} from './focus-replay.js';
import {actualDayEntries,distinctActualTime} from './actual-overlaps.js';
import {actualActivityBlocks} from './actual-activities.js';
import {attendanceBlocks} from './event-attendance.js';
import {unavailableRanges} from './availability.js';
import {milestoneProgress} from './project-planning.js';
import {deadlinePassed,taskDeadlineAt,taskDeadlineTime} from './task-deadline.js';
import {taskMovesBeforeDeadline,taskPlanBeforeDeadline} from './plan-history.js';

export function weeklyMissedDeadlines(state,tasks,date,now=Date.now()){
  const week=new Set(weekDays(date).map(dayKey));
  const due=tasks.filter(task=>week.has(task.deadline)&&deadlinePassed(task,now)&&!task.skipped&&!task.batchClosedChecklist);
  if(!due.length)return [];
  const sessions=replaySessions(state.history.filter(session=>session.finishedAt<=+now),state.timer,+now);
  const sumBefore=(spans,cutoff)=>distinctActualTime(spans.map(({from,to})=>({from,to:Math.min(to,cutoff)})));
  return due.flatMap(task=>{
    const deadline=new Date(task.deadline+'T12:00:00'),cutoff=taskDeadlineAt(task),timed=Boolean(taskDeadlineTime(task));
    const plan=taskPlanBeforeDeadline(state.planHistory,task,cutoff);
    const source=plan.snapshot||task;
    let occurrence='';
    if(source.repeat&&source.repeat!=='none'){
      for(let offset=0;offset<366;offset++){
        const day=shiftDay(deadline,-offset);
        if(taskOccursOn(source,day)){occurrence=dayKey(day);break;}
      }
      if(!occurrence)return [];
    }
    const completionId=taskCompletionId(source,occurrence?new Date(occurrence+'T12:00:00'):deadline);
    const checked=state.taskActivity.find(event=>event.taskId===task.id&&(!occurrence||event.id===completionId));
    const occurrenceCompleted=occurrence&&(task.completedOn===occurrence||task.completions?.includes(occurrence));
    const completedDay=checked?dayKey(new Date(checked.at)):occurrence?occurrenceCompleted?occurrence:'':task.completedOn;
    const completed=Boolean(checked||(occurrence?occurrenceCompleted:task.done));
    const onTime=timed&&checked?checked.at<=cutoff:!completedDay||completedDay<=task.deadline;
    if(completed&&onTime)return [];
    const bookings=plan.snapshot?[
      calendarTaskBlock(source,null,occurrence||source.date),
      ...(source.blocks||[]).filter(block=>!occurrence||(block.taskDay||block.date)===occurrence)
        .map(block=>calendarTaskBlock(source,block.id,block.date))
    ].filter(Boolean).sort((a,b)=>a.start-b.start):[];
    const logged=sessions.flatMap(session=>session.segments.flatMap(segment=>{
      const pair=segment.pairedTask?.id===task.id?segment.pairedTask:null;
      if(!pair&&segment.taskId!==task.id)return [];
      const booking=pair||segment.booking||(session.taskId===task.id?session.calendarBlock:null);
      const day=booking?.taskDay||booking?.occurrence||dayKey(new Date(segment.at));
      return !occurrence||day===occurrence?[{from:segment.at,to:segment.end}]:[];
    }));
    const booked=sumBefore(bookings.map(slot=>({from:+slot.start,to:+slot.end})),cutoff);
    const focus=sumBefore(logged,cutoff);
    const estimate=plan.snapshot?.estimate>0?plan.snapshot.estimate*60000:null;
    const moves=taskMovesBeforeDeadline(plan.entries,task.deadline,occurrence,state.scheduleMoves,task.id,timed);
    return [{task,cutoff,booked,focus,estimate,moves,bookings,recorded:plan.recorded,completedDay:completed?completedDay:'',completedAt:checked?.at}];
  }).sort((a,b)=>a.cutoff-b.cutoff||a.task.text.localeCompare(b.task.text));
}

function weeklyFocusBlocks(state,days,now,completedOnly=false){
  const history=state.history.filter(item=>item.finishedAt>=+days[0]&&(!completedOnly||item.outcome==='completed'));
  const sessions=[...replaySessions(history,completedOnly?null:state.timer,+now),...checkedOffSessions(state.taskActivity||[])];
  return days.map(day=>actualDayEntries(replayBlocks(sessions,day),day,state.actualTimeTrims));
}

export function weeklyActualTime(state,date,now=Date.now(),crochetForDay=()=>[],includeLive=true){
  const days=weekDays(date),start=+days[0];
  const sessions=actualScheduleSessions(state.history.filter(item=>item.finishedAt>=start),includeLive?state.timer:null,+now,state.taskActivity);
  const focusIds=new Set();
  const rows=days.map(day=>{
    const key=dayKey(day),blocks=[...replayBlocks(sessions,day),...actualActivityBlocks(state.actualActivities||[],key),
      ...attendanceBlocks(state.eventAttendance||[],day),...crochetForDay(day)];
    const entries=actualDayEntries(blocks,day,state.actualTimeTrims);
    const focus=entries.filter(block=>block.actualEntry.kind==='focus');
    for(const block of focus)focusIds.add(block.session.id);
    return {day:key,start:+day,end:+shiftDay(day,1),ms:distinctActualTime(focus.map(block=>block.actualEntry)),
      actualMs:distinctActualTime(entries.map(block=>block.actualEntry))};
  });
  return {focusByDay:rows,focusCount:focusIds.size,focusMs:rows.reduce((total,day)=>total+day.ms,0),
    actualMs:rows.reduce((total,day)=>total+day.actualMs,0)};
}

export const weeklyRhythmLengths={
  all:{label:'Any length',min:0,max:Infinity},
  short:{label:'Under 30 min',min:0,max:30},
  medium:{label:'30–59 min',min:30,max:60},
  long:{label:'60 min or more',min:60,max:Infinity}
};

export function weeklyRhythmFinishRates(state,tasks,date,now=Date.now(),{type=null,length='all'}={}){
  const rows=['uninterrupted','standard','frequent','longer'].map(rhythm=>({rhythm,samples:0,finished:0}));
  const byRhythm=new Map(rows.map(row=>[row.rhythm,row]));
  const {min,max}=weeklyRhythmLengths[length]||weeklyRhythmLengths.all;
  const knownTypes=new Set(taskTypeOptions(state.taskTypeCatalog).map(item=>item.id));
  const elapsed=weekDays(date).flatMap(day=>calendarBlocks(tasks,day).flatMap(({task,blockId,occurrence,continues})=>{
    if(continues)return [];
    const taskType=knownTypes.has(task.type)?task.type:'';
    if(type!==null&&taskType!==type)return [];
    const slot=calendarTaskBlock(task,blockId,occurrence);
    return slot&&+slot.end<=+now&&slot.minutes>=min&&slot.minutes<max?[{task,blockId,occurrence,slot}]:[];
  }));
  if(!elapsed.length)return rows.filter(row=>row.rhythm!=='longer');

  const history=state.history.filter(session=>session.finishedAt<=+now);
  const focus=calendarFocusTotals(history,state.tasks);
  const completedSessions=new Map(history.filter(session=>session.mode==='focus'&&session.outcome==='completed'&&session.calendarBlock)
    .map(session=>[JSON.stringify([session.taskId,session.finishedAt]),session.calendarBlock]));
  const needed=new Map(elapsed.map(({task})=>[task.id,task]));
  const checked=new Set();
  for(const event of state.taskActivity){
    const task=needed.get(event.taskId);
    if(!task||event.at>+now)continue;
    const completionDay=dayKey(new Date(event.at)),occurrence=event.id.slice(task.id.length+1);
    const explicit=event.bookedTime||completedSessions.get(JSON.stringify([task.id,event.at]));
    if(explicit?.occurrence){
      checked.add(calendarFocusKey(task.id,explicit.occurrence,explicit.blockId));
      continue;
    }
    const logicalDay=/^\d{4}-\d{2}-\d{2}$/.test(occurrence)?occurrence:completionDay;
    const booking=taskCheckoffBooking(task,logicalDay,event.at);
    if(booking&&booking.from<=event.at&&(event.at<=booking.to||dayKey(new Date(booking.to))===completionDay)){
      checked.add(calendarFocusKey(task.id,booking.occurrence,booking.blockId));
    }
  }
  for(const {task,blockId,occurrence,slot} of elapsed){
    const row=byRhythm.get(calendarRhythm(slot.rhythm));
    const key=calendarFocusKey(task.id,occurrence,blockId);
    const target=calendarFocusBudget(slot.minutes*60000,slot.rhythm);
    row.samples++;
    if(checked.has(key)||(focus.get(key)||0)>=target)row.finished++;
  }
  return rows.filter(row=>row.rhythm!=='longer'||row.samples>0);
}

function allocateWeeklyFocus(blocks,add,limit=Infinity){
  const points=blocks.flatMap(block=>{
    const {from,to}=block.actualEntry,end=Math.min(to,limit);
    return end>from?[[from,block,true],[end,block,false]]:[];
  }).sort((a,b)=>a[0]-b[0]);
  const active=new Set();
  let previous=0;
  for(const [at,block,starts] of points){
    if(active.size&&at>previous){
      const share=(at-previous)/active.size;
      for(const {segment} of active){
        const pair=segment.pairedTask,ms=pair?share/2:share;
        add(segment,ms);
        if(pair)add({taskId:pair.id,title:pair.title,projectId:pair.projectId},ms);
      }
    }
    if(starts)active.add(block);else active.delete(block);
    previous=at;
  }
}

export function weeklyTaskTypeTime(state,tasks,date,now=Date.now()){
  const days=weekDays(date),start=+days[0],end=+shiftDay(days[6],1);
  const taskIndex=new Map(state.tasks.map(task=>[task.id,task]));
  const types=[...taskTypeOptions(state.taskTypeCatalog),{id:'',label:'No type'}];
  const groups=new Map(types.map(type=>[type.id,{type,planned:0,actual:0,tasks:new Map()}]));
  const clip=(from,to,limit)=>Math.max(0,Math.min(to,limit)-Math.max(from,start));
  const add=(id,title,key,ms)=>{
    if(!ms)return;
    const task=taskIndex.get(id);
    const group=groups.get(task?.type)||groups.get('');
    const rowKey=id?`task:${id}`:`title:${title}`;
    const row=group.tasks.get(rowKey)||{id,title:task?.text||title||'Unassigned focus',planned:0,actual:0,available:Boolean(task)};
    row[key]+=ms;
    group[key]+=ms;
    group.tasks.set(rowKey,row);
  };
  const seen=new Set();
  for(const day of days){
    for(const {task,blockId,occurrence} of calendarBlocks(tasks,day)){
      const key=JSON.stringify([task.id,blockId,occurrence]);
      if(seen.has(key))continue;
      seen.add(key);
      const slot=calendarTaskBlock(task,blockId,occurrence);
      if(slot)add(task.id,task.text,'planned',clip(+slot.start,+slot.end,end));
    }
  }
  allocateWeeklyFocus(weeklyFocusBlocks(state,days,now).flat(),(segment,ms)=>
    add(segment.taskId,segment.title,'actual',ms),Math.min(end,+now));
  return [...groups.values()].filter(group=>group.planned||group.actual).map(group=>({
    ...group,tasks:[...group.tasks.values()].sort((a,b)=>b.planned+b.actual-a.planned-a.actual||a.title.localeCompare(b.title))
  }));
}

export function weeklyVisualTimeline(state,tasks,date,now=Date.now()){
  const dates=weekDays(date),first=dayKey(dates[0]),last=dayKey(dates[6]);
  const taskIndex=new Map(state.tasks.map(task=>[task.id,task])),completions=new Map(),milestones=[];
  for(const event of reportEvents(state,{type:'task'})){
    if(event.day&&(!completions.has(event.taskId)||event.day<completions.get(event.taskId)))completions.set(event.taskId,event.day);
  }
  for(const project of state.projects){
    for(const milestone of project.milestones||[]){
      if(!milestoneProgress(milestone,taskIndex).complete)continue;
      const days=milestone.taskIds.map(id=>completions.get(id));
      if(days.some(day=>!day))continue;
      milestones.push({day:days.sort().at(-1),title:milestone.name,project:project.name,taskIds:milestone.taskIds});
    }
  }
  for(const item of state.gardenGrowth||[]){
    if(item.kind==='milestone')milestones.push({day:item.day,title:item.title,taskIds:[]});
  }
  const recorded=weeklyFocusBlocks(state,dates,now);
  const lastBookingBySession=new Map();
  const events=state.calendarEvents||[];
  let from=9*60,to=17*60;
  const days=dates.map((day,index)=>{
    const key=dayKey(day);
    const planned=calendarBlocks(tasks,day,events);
    const dayEvents=allDayEvents(events,day);
    const allDay=[...dayEvents.map(event=>({event})),...calendarAllDayTasks(tasks,day,true).map(task=>({task}))];
    const slices=recorded[index];
    const actual=layoutBlocks(slices).map(block=>{
      const {taskId}=block.segment;
      if(!taskId)return {...block,overrun:0};
      if(!lastBookingBySession.has(block.session))lastBookingBySession.set(block.session,new Map());
      const bookings=lastBookingBySession.get(block.session);
      let latest=bookings.get(taskId);
      for(const slot of planned){
        if(slot.task?.id!==taskId||block.start>=slot.end||block.end<=slot.start)continue;
        if(latest?.day!==key||slot.end>latest.end)latest={day:key,end:slot.end};
      }
      if(latest)bookings.set(taskId,latest);
      const overrun=latest?Math.max(0,block.end-Math.max(block.start,latest.day===key?latest.end:0)):0;
      return {...block,overrun};
    });
    for(const item of [...planned,...actual]){
      from=Math.min(from,Math.floor(item.start/60)*60);
      to=Math.max(to,Math.ceil(item.end/60)*60);
    }
    const until=Math.min(17*60,timeMinutes(state.replanCutoff)||1440),gaps=[];
    const busy=[...planned,...planningEventRanges(events,day,state.planningCooldown),...unavailableRanges(state.availability||[],day)]
      .sort((a,b)=>a.start-b.start);
    let start=9*60;
    if(!dayEvents.length){
      for(const item of busy){
        if(item.start>=until)break;
        if(item.start-start>=30)gaps.push({start,end:item.start});
        start=Math.max(start,item.end);
      }
      if(until-start>=30)gaps.push({start,end:until});
    }
    return {day,key,allDay,planned,actual,gaps,milestones:milestones.filter(item=>item.day===key)};
  });
  return {first,last,from,to,days};
}

export function weeklyPlannedTime(state,tasks,date,now=Date.now()){
  const days=weekDays(date), start=+days[0], end=Math.min(+shiftDay(days[6],1),+now);
  const totals={intended:0,other:0,unused:0}, unused=[];
  const rows={intended:new Map(),other:new Map()};
  const changes=[],seen=new Set(),taskNames=new Map(state.tasks.map(task=>[task.id,task.text]));
  function addSpan(group,item,from,to){
    const left=Math.max(start,from),right=Math.min(end,to);
    if(!(right>left))return;
    changes.push({at:left,group,item,enter:true},{at:right,group,item,enter:false});
  }
  for(const day of days){
    if(+day>=end)break;
    for(const {task,blockId,occurrence} of calendarBlocks(tasks,day)){
      const key=JSON.stringify([task.id,blockId,occurrence]);
      if(seen.has(key))continue;
      seen.add(key);
      const slot=calendarTaskBlock(task,blockId,occurrence);
      if(slot)addSpan('planned',task,+slot.start,+slot.end);
    }
  }
  if(!changes.length)return {planned:0,totals,intended:[],other:[],unused};
  for(const {session,segment,actualEntry} of weeklyFocusBlocks(state,days,now).flat())
    addSpan('actual',{session,segment},actualEntry.from,actualEntry.to);
  const active={planned:new Map(),actual:new Map()};
  function attribute(from,to){
    const planned=[...active.planned.keys()];
    if(!planned.length)return;
    let best,bestRank=-1,matchesPlan=false;
    for(const item of active.actual.keys()){
      const matches=planned.some(task=>task.id===item.segment.taskId);
      const rank=(item.session.estimated?0:2)+Number(matches);
      if(rank>bestRank||rank===bestRank&&item.segment.at>best.segment.at){
        bestRank=rank;best=item;matchesPlan=matches;
      }
    }
    const ms=to-from,kind=best?(matchesPlan?'intended':'other'):'unused';
    totals[kind]+=ms;
    if(!best){
      const key=JSON.stringify(planned.map(task=>task.id).sort()),prior=unused.at(-1);
      if(prior?.key===key&&prior.to===from){prior.to=to;prior.ms+=ms;}
      else unused.push({from,to,ms,key,planned:planned.map(task=>task.text)});
      return;
    }
    const {session,segment}=best;
    let row=rows[kind].get(session.id);
    if(!row){
      row={id:session.id,from,ms:0,estimated:session.estimated,actual:new Set(),planned:new Set()};
      rows[kind].set(session.id,row);
    }
    row.ms+=ms;
    row.actual.add(segment.title||taskNames.get(segment.taskId)||(segment.taskId===session.taskId&&session.taskTitle)||'Unassigned focus');
    for(const task of planned)if(kind==='other'||task.id===segment.taskId)row.planned.add(task.text);
  }
  let previous=start;
  for(const {at,group,item,enter} of changes.sort((a,b)=>a.at-b.at)){
    if(at>previous)attribute(previous,at);
    const groupItems=active[group];
    const count=(groupItems.get(item)||0)+(enter?1:-1);
    if(count>0)groupItems.set(item,count);else groupItems.delete(item);
    previous=at;
  }
  const details=kind=>[...rows[kind].values()].map(row=>({...row,actual:[...row.actual],planned:[...row.planned]}));
  return {planned:totals.intended+totals.other+totals.unused,totals,intended:details('intended'),other:details('other'),unused};
}

export function weeklyStudySummary(state,week,{includeHandoffs=true,hideZeroFocus=false,openTaskIds}={}){
  const within=day=>day>=week.first&&day<=week.last;
  const completed=reportEvents(state,{type:'task'}).filter(event=>within(event.day));
  const records=weeklyFocusBlocks(state,week.timeline.map(({day})=>day),Date.now(),true);
  const focusByDay=week.timeline.map(({key},index)=>[key,distinctActualTime(records[index].map(block=>block.actualEntry))]);
  const nextSteps=new Map();
  const sessions=includeHandoffs?[...state.history].sort((a,b)=>a.finishedAt-b.finishedAt):[];
  const tasks=new Map(state.tasks.map(task=>[task.id,task]));
  function saveNextStep(session,taskId,next,location=''){
    if(!taskId||(!next&&!location)||(openTaskIds&&!openTaskIds.has(taskId)))return;
    const task=tasks.get(taskId),sessionTask=taskId===session.taskId;
    nextSteps.set(taskId,{
      title:(sessionTask&&session.taskTitle)||task?.text||'Focus task',
      projectId:(sessionTask?session.projectId:null)??task?.projectId??'',
      next,location
    });
  }
  for(const session of sessions){
    if(session.mode!=='focus'||!within(session.day))continue;
    const handoffs=sessionTaskHandoffs(session);
    const reviewNext=session.review?.next||'';
    for(const {taskId,handoff} of handoffs){
      saveNextStep(session,taskId,(taskId===session.taskId&&reviewNext)||handoff.resumeNote,handoff.resumeLocation);
    }
    if(!handoffs.some(item=>item.taskId===session.taskId))saveNextStep(session,session.taskId,reviewNext);
  }
  if(includeHandoffs&&openTaskIds){
    for(const task of [...week.carried,...week.unfinished.map(({task})=>task)]){
      if(!openTaskIds.has(task.id)||nextSteps.has(task.id))continue;
      const handoff=sessionHandoff(task);
      if(handoff?.resumeNote||handoff?.resumeLocation)nextSteps.set(task.id,{
        title:task.text,projectId:task.projectId||'',next:handoff.resumeNote,location:handoff.resumeLocation
      });
    }
  }
  const upcoming=new Map();
  for(const {task,key} of [...week.next,...week.unfinished,...week.carried.map(task=>({task,key:task.date||task.deadline}))]){
    if(!upcoming.has(task.id))upcoming.set(task.id,{title:task.text,day:key});
  }
  return {completed,focusByDay:focusByDay.filter(([,ms])=>!hideZeroFocus||ms>0),focusMs:focusByDay.reduce((sum,[,ms])=>sum+ms,0),
    nextSteps:[...nextSteps.values()],upcoming:[...upcoming.values()]};
}

export function weeklyProjectProgress(state,projectId,week){
  const rituals=Object.fromEntries(Object.entries(state.dailyRituals||{}).filter(([date,day])=>
    date>=week.first&&date<=week.last&&day.annotate?.projectId===projectId));
  let focusMs=0;
  allocateWeeklyFocus(weeklyFocusBlocks(state,week.timeline.map(({day})=>day),Date.now(),true).flat(),(segment,ms)=>{
    if(segment.projectId===projectId)focusMs+=ms;
  });
  return {focusMinutes:Math.floor(focusMs/60000),chapters:countReadingChapters(rituals)};
}

export function summarizeWeek(state,tasks,date){
  const days=weekDays(date);
  const first=dayKey(days[0]),last=dayKey(days[6]);
  const within=key=>key>=first&&key<=last;
  const open=tasks.filter(task=>task.repeat!=='none'||!task.done);
  const carried=open.filter(task=>task.repeat==='none'&&(task.date||task.deadline)&&(task.date||task.deadline)<first);
  const unfinished=open.flatMap(task=>{
    const occurrence=days.find(day=>taskOccursOn(task,day)&&taskStatus(task,day)!=='done');
    const scheduled=task.blocks?.map(block=>block.date).filter(within).sort()[0];
    const key=[occurrence&&dayKey(occurrence),scheduled,within(task.deadline)?task.deadline:''].filter(Boolean).sort()[0];
    return key?[{task,key}]:[];
  }).sort((a,b)=>a.key.localeCompare(b.key));
  const nextStart=dayKey(shiftDay(days[6],1)),nextEnd=dayKey(shiftDay(days[6],7));
  const next=open.flatMap(task=>{
    const upcoming=Array.from({length:7},(_,index)=>shiftDay(days[6],index+1))
      .find(day=>taskOccursOn(task,day)&&taskStatus(task,day)!=='done');
    const block=task.blocks?.map(item=>item.date).filter(day=>day>=nextStart&&day<=nextEnd).sort()[0];
    const deadline=task.deadline>=nextStart&&task.deadline<=nextEnd?task.deadline:'';
    const key=[upcoming&&dayKey(upcoming),block,deadline].filter(Boolean).sort()[0];
    return key?[{task,key}]:[];
  }).sort((a,b)=>a.key.localeCompare(b.key));
  const events=state.calendarEvents||[];
  const timeline=days.map(day=>{
    const key=dayKey(day);
    const blocks=calendarBlocks(open,day,events);
    const planned=blocks.filter(block=>block.task&&taskStatus(block.task,new Date(`${block.occurrence}T00:00:00`))!=='done');
    const estimate=open.filter(task=>task.estimate&&!task.time&&!task.blocks?.length&&
      (taskOccursOn(task,day)||!task.date&&task.deadline===key)&&taskStatus(task,day)!=='done')
      .reduce((sum,task)=>sum+task.estimate,0);
    let busy=0,end=0;
    for(const block of blocks.filter(block=>block.event)){
      busy+=Math.max(0,block.end-Math.max(end,block.start));
      end=Math.max(end,block.end);
    }
    return {day,key,planned:planned.reduce((sum,block)=>sum+block.end-block.start,estimate),busy,allDay:allDayEvents(events,day).length};
  });
  const focus=state.history.filter(item=>item.mode==='focus'&&item.outcome==='completed'&&within(item.day));
  return {timeline,carried,unfinished,next,focus,first,last};
}
