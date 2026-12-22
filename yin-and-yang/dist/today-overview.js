import {actualActivityBlocks} from './actual-activities.js';
import {unrecordedBookings} from './booking-review.js';
import {earlyOpeningReview} from './early-openings.js';
import {allDayEvents,calendarAllDayTasks,calendarBlocks,calendarBlockTimeLabel,calendarTaskBlock,openFocusBlock,shiftDay,timeMinutes} from './calendar.js';
import {attendanceBlocks} from './event-attendance.js';
import {actualScheduleSessions,actualScheduleTotals,replayBlocks} from './focus-replay.js';
import {journalWorkDuration,journalWorkSessions} from './journal-work.js';
import {dayKey,taskStatus} from './state.js';
import {ritualComplete,scheduledRituals} from './daily-rituals.js';
import {biggestDayPlanChange,compareDayPlan} from './day-plan-snapshot.js';
import {dayPlanRows,planChangesOn} from './plan-history.js';
import {actualDayEntries,distinctActualTime} from './actual-overlaps.js';
import {prioritiesOn} from './today-priorities.js';
import {firstTaskOutcome,rememberFirstTaskPlans} from './first-task-plans.js';
import {summarizeDay,unfinishedRecapItems} from './day-recap.js';

// Count overlapping bookings once. Calendar can intentionally schedule two tasks together.
function bookedMinutes(blocks){
  let end=0,minutes=0;
  for(const block of blocks.filter(item=>item.task).sort((a,b)=>a.start-b.start)){
    minutes+=Math.max(0,block.end-Math.max(block.start,end));
    end=Math.max(end,block.end);
  }
  return minutes;
}

export function tomorrowWorkload(state,date,tasks){
  const next=shiftDay(date,1),day=dayKey(next);
  const recap=summarizeDay(state,tasks,date);
  const first=+next,last=+shiftDay(next,1);
  const ranges=[],bookedTasks=new Set(),allTasks=new Set(),byId=new Map(tasks.map(task=>[task.id,task]));
  const addRange=(start,end)=>{
    const from=Math.max(first,+start),to=Math.min(last,+end);
    if(to>from)ranges.push({from,to});
  };
  const addTask=(task,booked=false)=>{
    const ids=task.batchTaskIds?.length?task.batchTaskIds.filter(id=>{
      const member=byId.get(id);
      return member&&!['done','skipped'].includes(taskStatus(member,next));
    }):[task.id];
    for(const id of ids){
      allTasks.add(id);
      if(booked)bookedTasks.add(id);
    }
  };
  for(const block of recap.blocks){
    const slot=block.event||calendarTaskBlock(block.task,block.blockId,block.occurrence);
    if(!slot)continue;
    addRange(slot.start,block.event?Math.max(slot.start+60000,slot.end):slot.end);
    if(block.task)addTask(block.task,true);
  }
  for(const task of recap.due){
    if(!['done','skipped'].includes(taskStatus(task,next)))addTask(task);
  }
  if(recap.firstTask)addTask(recap.firstTask);
  for(const kind of scheduledRituals(state.ritualSchedules,next,'timed')){
    if(ritualComplete(kind,state.dailyRituals[day]?.[kind]))continue;
    const {time,minutes}=state.ritualSchedules[kind];
    const start=new Date(next),end=new Date(next);
    start.setMinutes(timeMinutes(time));end.setMinutes(timeMinutes(time)+minutes);
    addRange(start,end);
  }
  return {bookedMs:distinctActualTime(ranges),taskCount:allTasks.size,unbookedTaskCount:allTasks.size-bookedTasks.size};
}

function priorityOutcomes(state,day,now,finished,focusBlocks){
  const tasks=new Map(state.tasks.map(task=>[task.id,task]));
  return prioritiesOn(state.todayPriorities,day).map(pin=>{
    const task=tasks.get(pin.taskId);
    const matches=item=>item.taskId===pin.taskId&&(!pin.occurrence||item.id===`${pin.taskId}:${pin.occurrence}`);
    const completed=finished.some(matches)||!state.taskActivity.some(matches)&&
      (task?.completedOn===day&&(!pin.occurrence||pin.occurrence===day)||
       pin.occurrence===day&&task?.completions?.includes(day));
    const focus=distinctActualTime(focusBlocks.filter(({segment,session})=>{
      if(segment.pairedTask?.id===pin.taskId){
        return !pin.occurrence||!segment.pairedTask.taskDay||pin.occurrence===segment.pairedTask.taskDay;
      }
      if(segment.taskId!==pin.taskId)return false;
      const occurrence=segment.booking?.taskDay||segment.booking?.occurrence||session.calendarBlock?.taskDay||session.calendarBlock?.occurrence;
      return !pin.occurrence||!occurrence||pin.occurrence===occurrence;
    }).map(block=>block.actualEntry));
    const skipped=task&&(task.excludedDays?.includes(pin.occurrence)||
      task.optionalDroppedFrom===day||day===dayKey(now)&&taskStatus(task,now)==='skipped');
    return {...pin,title:task?.text||pin.title,available:Boolean(task),focus,
      status:completed?'completed':skipped?'skipped':focus?'worked':task?'open':'unavailable'};
  });
}

export function todayOverview(state,{date,now,tasks,events,crochet=[],crochetForDay,includePlanChanges=true}){
  const day=dayKey(date),start=+shiftDay(date,0),end=+shiftDay(date,1);
  const planned=calendarBlocks(tasks,date,events);
  const schedule=[
    ...allDayEvents(events,date).map(event=>({title:event.title,detail:'All day',eventId:event.id,date:day})),
    ...calendarAllDayTasks(tasks,date,true).map(task=>({title:task.text,detail:'Untimed',taskId:task.id,date:day,done:taskStatus(task,date)==='done'})),
    ...planned.map(({task,event,blockId,occurrence,start,end,taskDay})=>({
      title:event?.title||task.text,start,end,eventId:event?.id,taskId:task?.id,blockId,date:occurrence||day,
      done:task?!openFocusBlock({task,occurrence,taskDay}):false
    }))
  ];
  const finished=state.taskActivity.filter(item=>item.at>=start&&item.at<end).sort((a,b)=>b.at-a.at);
  const sessions=actualScheduleSessions(state.history,state.timer,+now,state.taskActivity);
  const replays=replayBlocks(sessions,date);
  const totals=actualScheduleTotals(replays,date);
  const originalPlan=state.dayPlanSnapshots?.find(item=>item.day===day);
  const comparison=includePlanChanges&&originalPlan?compareDayPlan(originalPlan,dayPlanRows(state,date),[
    ...replays,...actualActivityBlocks(state.actualActivities,day),...attendanceBlocks(state.eventAttendance,date),...crochet
  ],finished,date,state.actualTimeTrims):null;
  const pins=prioritiesOn(state.todayPriorities,day);
  const firstPlan=includePlanChanges?rememberFirstTaskPlans(state,dayKey(now)).find(item=>item.day===day):null;
  const focusBlocks=pins.length||firstPlan?
    actualDayEntries(replayBlocks(sessions.filter(item=>item.mode==='focus'&&!item.checkedOff),date),date,state.actualTimeTrims):[];
  const priorities=pins.length?priorityOutcomes(state,day,now,finished,focusBlocks):[];
  const manual=new Set(state.history.filter(item=>item.manuallyLogged).map(item=>item.id));
  const strip=[
    ...journalWorkSessions(state.history,day).map(item=>({
      id:item.id,title:item.title,at:item.startedAt,elapsed:item.duration,kind:manual.has(item.id)?'Logged task':'Focus',
      handoffs:item.handoffs.map(({title,handoff})=>({title,text:[handoff.resumeLocation,handoff.resumeNote].filter(Boolean).join(' · ')||handoff.resumeResource}))
    })),
    ...replayBlocks(sessions.filter(session=>session.checkedOff),date).map(({session,segment})=>({
      id:session.id,title:session.taskTitle,at:Math.max(start,segment.at),elapsed:Math.min(end,segment.end)-Math.max(start,segment.at),kind:'Checked off'
    })),
    ...actualActivityBlocks(state.actualActivities,day).map(({activity,start,end})=>({
      id:activity.id,title:activity.title,minute:start,elapsed:(end-start)*60000,kind:'Logged'
    })),
    ...attendanceBlocks(state.eventAttendance,date).map(({attendance,start,elapsed})=>({
      id:attendance.id,title:attendance.title,minute:start,elapsed,kind:'Attended'
    })),
    ...crochet.map(({crochetSession,elapsed})=>({
      id:crochetSession.id,title:crochetSession.title,at:crochetSession.from,elapsed,kind:'Crochet'
    }))
  ].sort((a,b)=>(a.at??start+a.minute*60000)-(b.at??start+b.minute*60000));
  const totalByKind=kind=>strip.reduce((total,item)=>total+(item.kind===kind?item.elapsed:0),0);
  const bookingReview=includePlanChanges?unrecordedBookings(state,tasks,planned,date,now):null;
  const earlyOpenings=includePlanChanges?earlyOpeningReview(state,date,now,sessions,crochet,crochetForDay):[];
  return {day,date,schedule,finished,strip,priorities,originalPlan,comparison,bookingReview,earlyOpenings,
    tomorrowWorkload:tomorrowWorkload(state,date,tasks),firstTask:firstTaskOutcome(firstPlan,focusBlocks,start),
    planChanges:includePlanChanges?planChangesOn(state.planHistory,date):[],
    focus:totals.focus,rest:totals.break,booked:bookedMinutes(planned)*60000,
    crochet:totalByKind('Crochet'),logged:totalByKind('Logged'),attended:totalByKind('Attended')};
}

export function endOfDayReview(state,date,tasks,events,priorities){
  const day=dayKey(date);
  const snapshot=state.dayPlanSnapshots?.find(item=>item.day===day);
  const biggest=snapshot&&biggestDayPlanChange(snapshot,dayPlanRows(state,date),date);
  if(biggest&&!biggest.after){
    const lastMove=planChangesOn(state.planHistory,date,{includeKeys:true})
      .findLast(change=>change.key===biggest.key&&change.at>=snapshot.at&&change.after);
    if(lastMove){
      const destination=dayPlanRows(state,new Date(lastMove.after.start)).find(item=>item.key===biggest.key);
      if(destination){biggest.after=destination;biggest.label='Moved off today’s plan';}
    }
  }
  const recap=summarizeDay({...state,calendarEvents:events},tasks,date);
  const tomorrow=[
    ...recap.allDay.map(event=>({title:event.title,time:'All day'})),
    ...recap.blocks.map(block=>({title:block.event?.title||block.task.text,time:calendarBlockTimeLabel(block)})),
    ...recap.due.map(task=>({title:task.text,time:task.deadline===recap.tomorrow?'Due tomorrow':'Planned for tomorrow'}))
  ];
  const pinnedOpen=priorities.filter(item=>['open','worked'].includes(item.status));
  const byId=new Map(tasks.map(task=>[task.id,task]));
  const openById=new Map();
  for(const {taskId,occurrence} of pinnedOpen){
    const task=byId.get(taskId);
    if(task&&!['done','skipped'].includes(taskStatus(task,new Date((occurrence||day)+'T12:00:00'))))openById.set(task.id,task);
  }
  for(const {task} of unfinishedRecapItems(tasks,date))openById.set(task.id,task);
  return {hasSnapshot:Boolean(snapshot),biggest,tomorrow,firstTask:recap.firstTask,
    candidates:[...openById.values()].map(({id,text,resumeNote,resumeLocation})=>({id,text,note:resumeNote||'',location:resumeLocation||''}))};
}

export function todayReflection(overview){
  const duration=ms=>ms?journalWorkDuration(ms):'0 min';
  const lines=[
    `Focus booked: ${duration(overview.booked)}`,
    `Focus recorded: ${duration(overview.focus)}`,
    `Tasks completed: ${overview.finished.length}`
  ];
  if(overview.finished.length)lines.push('', 'Completed',...overview.finished.map(item=>`• ${item.text}`));
  if(overview.strip.length)lines.push('', 'Recorded work', ...overview.strip.flatMap(item=>[
    `• ${item.title} · ${duration(item.elapsed)} · ${item.kind}`,
    ...(item.handoffs||[]).map(handoff=>`  ${handoff.title}: ${handoff.text}`)
  ]));
  return [...lines,'','What helped me make progress?','','What should I pick up next?',''].join('\n');
}
