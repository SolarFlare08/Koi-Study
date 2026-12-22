import {test} from 'node:test';
import assert from 'node:assert/strict';
import {addTaskBlock, allDayEvents, applyCalendarReplan, applyReplanAlternative, blockFocusTiming, calendarAgendaWindow, calendarBlockProgress, calendarBlocks, calendarEventFromFields, calendarFocusTotals, nextCalendarWorkDay, planningEventRanges, focusPlanAgendaRange, focusTaskQueue, replanToday, reserveTomorrowFocus, scheduleTask, tomorrowFocusSlot, weekDays} from '../dist/calendar.js';
import {dayKey, freshState, loadState, pendingTaskCompletion, record, recordTaskCompletion, reset, setTaskAlmostFinished, taskAlmostFinished, settle, startBlockFocus, startPause, stuckFocusAvailable, switchStuckFocus} from '../dist/state.js';
import {actualScheduleSessions,stuckSwitchTaskId} from '../dist/focus-replay.js';
import {exportCalendar} from '../dist/calendar-export.js';
import {loadRitualSchedules,ritualComplete} from '../dist/daily-rituals.js';
import {calendarCurrentAt,calendarCurrentAttributes,calendarCurrentRange,calendarPastAge,calendarTaskBlock,calendarBlockDurationChange,calendarDragRange,calendarEarlyFinishes,calendarEntryOnDay,calendarFocusBooking,calendarFocusFillMinutes,calendarFocusKey,calendarFocusRecords,calendarProgressLabel,calendarTimingComparison,lateBlockStartOptions,moveTimedTaskBlock,planRunningBlockExtension,splitAcrossTwoSlots} from '../dist/calendar.js';
import {extendCalendarTimer} from '../dist/state.js';

test('almost finished markers persist, apply to a single recurring occurrence, and clear on completion with Undo',()=>{
  const day='2026-12-20',tomorrow='2026-12-21',date=new Date(day+'T12:00');
  const state=freshState();
  const task={id:'read',text:'Read',repeat:'daily',date:day,done:false};
  state.tasks=[task];
  assert.equal(setTaskAlmostFinished(task,day,true),true);
  assert.equal(taskAlmostFinished(task,tomorrow),false);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.equal(taskAlmostFinished(restored.tasks[0],day),true);
  const undo=recordTaskCompletion(state,task,true,date,+date);
  assert.equal(taskAlmostFinished(task,day),false);
  assert.deepEqual(task.almostFinishedOccurrences,[]);
  assert.equal(undo(state),true);
  assert.equal(taskAlmostFinished(task,day),true);
  assert.equal(setTaskAlmostFinished(task,day,false),true);
  const once={id:'once',text:'Write',date:day,repeat:'none',done:false};
  assert.equal(setTaskAlmostFinished(once,day,true),true);
  state.tasks=[once];
  recordTaskCompletion(state,once,true,date,+date);
  assert.equal(taskAlmostFinished(once,day),false);
  assert.equal(setTaskAlmostFinished(once,day,true),false);
});

test('the calendar glow follows exact boundaries and only the visible portion of overnight bookings',()=>{
  const date=new Date('2026-12-20T12:00'),tomorrow=new Date('2026-12-21T12:00');
  const start=+new Date('2026-12-20T23:30'),end=+new Date('2026-12-21T00:15');
  const slot={start,end};
  const first=calendarCurrentRange(slot,date),second=calendarCurrentRange(slot,tomorrow);
  const combined=calendarCurrentRange(slot,date,0,1500);
  assert.equal(calendarCurrentAt(first,start-1),false);
  assert.equal(calendarCurrentAt(first,start),true);
  assert.equal(calendarCurrentAt(first,second.start),false);
  assert.equal(calendarCurrentAt(second,second.start),true);
  assert.equal(calendarCurrentAt(combined,second.start),true);
  assert.equal(calendarCurrentAt(second,end),false);
  assert.equal(calendarCurrentAt(second,second.start,'done'),false);
  assert.equal(calendarCurrentAt(second,second.start,'skipped'),false);
  assert.equal(calendarCurrentAt(second,second.start,'',false),false);
  assert.match(calendarCurrentAttributes(second,'',{now:second.start}),/aria-current="time"/);
  assert.doesNotMatch(calendarCurrentAttributes(first,'',{now:end}),/aria-current="time"/);
});

test('past bookings fade according to elapsed time while active and upcoming bookings stay vivid',()=>{
  const end=+new Date('2026-12-21T10:00'),range={start:end-3600000,end};
  assert.equal(calendarPastAge(range,end-1),'');
  assert.equal(calendarPastAge(range,end),'recent');
  assert.equal(calendarPastAge(range,end+3600000),'earlier');
  assert.equal(calendarPastAge(range,end+6*3600000),'older');
  assert.equal(calendarPastAge(null,end),'');
  assert.match(calendarCurrentAttributes(range,'done',{now:end}),/data-calendar-past="recent"/);
  assert.doesNotMatch(calendarCurrentAttributes(range,'done',{now:end-1}),/data-calendar-past=/);
  const recorded=calendarCurrentAttributes(range,'',{now:end-1,pastOnly:true});
  assert.match(recorded,/data-calendar-past-only/);
  assert.doesNotMatch(recorded,/aria-current/);
});

test('a stuck switch keeps the booked focus and break, and records separate Actual spans after reload',()=>{
  const state=freshState(),day='2026-12-17',start=+new Date(day+'T10:00:00'),minute=60000;
  const task=(id,extra={})=>({id,text:id,date:day,done:false,repeat:'none',...extra});
  state.tasks=[task('Draft',{time:'10:00',estimate:60}),task('Read',{estimate:15})];
  startBlockFocus(state,'Draft',60*minute,'ratio',start,day);
  const switchedAt=start+20*minute,focusEnd=state.timer.endAt;
  assert.equal(stuckFocusAvailable(state,switchedAt),27*minute);
  assert.equal(switchStuckFocus(state,state.tasks[1],switchedAt),true);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.equal(stuckSwitchTaskId(restored.timer),'Read');
  assert.equal(restored.timer.endAt,focusEnd);
  assert.equal(restored.timer.block.taskId,'Draft');
  assert.equal(settle(restored,focusEnd).completionDay,day);
  assert.equal(restored.timer.mode,'break');
  assert.equal(restored.timer.total,10*minute);
  assert.equal(restored.timer.endAt,start+60*minute);
  const [session]=actualScheduleSessions(restored.history,restored.timer,focusEnd,restored.taskActivity).filter(item=>item.mode==='focus');
  assert.deepEqual(session.segments.map(({at,end,title,reason})=>[at,end,title,reason]),[
    [start,switchedAt,'Draft',undefined],[switchedAt,focusEnd,'Read','stuck']
  ]);
  assert.equal(calendarFocusTotals(restored.history,restored.tasks).get(calendarFocusKey('Draft',day,null)),20*minute);
  assert.equal(restored.tasks[0].time,'10:00');
  assert.equal(restored.tasks[0].done,false);
});

test('switching during a paused countdown keeps the pause and suppresses overtime at the scheduled end',()=>{
  const state=freshState(),start=+new Date('2026-12-17T10:00:00');
  state.tasks=[{id:'a',text:'A'},{id:'b',text:'B'}];
  state.focusOvertime=true;
  startPause(state,start,'a');startPause(state,start+60000,'a');
  const left=state.timer.remaining;
  assert.equal(switchStuckFocus(state,state.tasks[1],start+120000),true);
  assert.equal(state.timer.status,'paused');
  assert.equal(state.timer.remaining,left);
  startPause(state,start+180000,'b');
  const end=state.timer.endAt;
  assert.ok(settle(state,end));
  assert.equal(state.timer.mode,'break');
  assert.equal(state.timer.status,'idle');
});

test('Start after persists alongside the deadline and gates focus and suggested moves by local date',()=>{
  const state=freshState(),today='2026-12-13',tomorrow='2026-12-14',later='2026-12-15';
  const todayAt=time=>new Date(today+'T'+time);
  const task={id:'lab',text:'Lab report',date:today,time:'10:00',estimate:45,repeat:'none',done:false,startAfter:tomorrow,deadline:tomorrow};
  state.tasks=[task,{...task,id:'later',time:'11:00',startAfter:later}];
  const saved=loadState({getItem:()=>JSON.stringify(state)});
  assert.equal(saved.tasks[0].startAfter,tomorrow);
  assert.equal(saved.tasks[0].deadline,tomorrow);
  assert.deepEqual(focusTaskQueue(saved.tasks,todayAt('14:00'),['lab','later']),[]);
  assert.deepEqual(focusTaskQueue(saved.tasks,new Date(tomorrow+'T00:00')).map(task=>task.id),['lab']);
  assert.deepEqual(calendarBlocks(saved.tasks,todayAt('14:00')).map(block=>block.task.id),['lab','later']);
  const options={cutoff:21*60};
  const result=replanToday(saved.tasks,[],todayAt('14:00'),null,options);
  assert.deepEqual(result.moves.map(move=>[move.taskId,move.day]),[['lab',tomorrow]]);
  assert.deepEqual(result.unplaced.map(item=>[item.taskId,item.startAfter,item.deadline]),[['later',later,tomorrow]]);
  assert.throws(()=>reserveTomorrowFocus(saved.tasks,[],new Date(tomorrow+'T12:00'),{taskId:'later',start:540,minutes:30}),/not available/);
});
import {calendarEventOccurrences,eventSeriesRule,followingTaskSchedule,nextSeriesDates,splitFollowingEvent} from '../dist/calendar.js';
import {checkedOffSessions,editCheckedOffTime,moveCheckedOffTime,setCheckedOffCredit} from '../dist/focus-replay.js';
import {calendarBookingDragLabel,calendarRestBands,setCalendarBookingRhythm,taskCheckoffBooking,tasksWithinTime} from '../dist/calendar.js';
import {checkedOffPlacement} from '../dist/checked-off-drag.js';
import {continuousTaskDay,dayCanvasGap,dayCanvasScale,calendarTimelineDensity,loadCalendarZoom} from '../dist/calendar-day-canvas.js';

const workDate=key=>new Date(`${key}T12:00:00`);

test('checkoff credit can use booked focus or an exact range without changing the booking',()=>{
  const day='2026-12-12',at=time=>+new Date(day+'T'+time),now=at('14:00');
  const state=freshState();
  const task={id:'report',text:'Report',date:day,time:'16:00',estimate:60,bookingRhythm:'longer',repeat:'none',done:false};
  state.tasks=[task];
  const bookedTime={from:at('16:00'),to:at('17:00'),occurrence:day,blockId:null,focusDuration:45*60000};
  const undoCompletion=recordTaskCompletion(state,task,true,workDate(day),now,bookedTime);
  const session=profile=>checkedOffSessions(profile.taskActivity)[0];
  const expected=profile=>({...session(profile).segments[0],creditMode:session(profile).creditMode});
  assert.equal(session(state).creditMode,'whole');
  assert.equal(session(state).segments[0].at,at('13:00'));
  const useFocus=setCheckedOffCredit(state,'report:once',expected(state),'focus',null,now);
  assert.equal(session(state).segments[0].at,at('13:15'));
  assert.equal(session(state).finishedAt,now);
  assert.equal(undoCompletion(state),false);
  const useActual=setCheckedOffCredit(state,'report:once',expected(state),'actual',{at:at('09:10'),end:at('09:30')},now);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.equal(session(restored).focusMs,20*60000);
  assert.equal(session(restored).creditMode,'actual');
  assert.equal(restored.tasks[0].time,'16:00');
  assert.deepEqual(restored.taskActivity[0].bookedTime,bookedTime);
  assert.equal(useFocus(restored),false);
  assert.equal(useActual(restored),true);
  assert.equal(session(restored).creditMode,'focus');
  assert.equal(useFocus(restored),true);
  assert.equal(session(restored).creditMode,'whole');
  assert.equal(undoCompletion(restored),true);
});

test('booking drag previews use the timer split and distinguish tasks from events',()=>{
  const date=workDate('2026-12-11');
  assert.equal(calendarBookingDragLabel(date,{start:840,end:900},'create'),
    '2 PM–3 PM · If saved as a task: 50 min focus · 10 min break');
  assert.equal(calendarBookingDragLabel(date,{start:840,end:855},'task'),
    '2 PM–2:15 PM · 12 min 30 sec focus · 2 min 30 sec break');
  assert.equal(calendarBookingDragLabel(date,{start:1410,end:1500},'task'),
    '11:30 PM–1 AM Sat · 75 min focus · 15 min break');
  assert.equal(calendarBookingDragLabel(date,{start:840,end:900},'event'),'2 PM–3 PM · 60 min');
});

test('planned rest falls at the end of each focus cycle inside one booking',()=>{
  assert.deepEqual(calendarRestBands(60),[{start:50,length:10}]);
  assert.deepEqual(calendarRestBands(30),[{start:25,length:5}]);
  assert.deepEqual(calendarRestBands(90),[{start:50,length:10},{start:85,length:5}]);
  assert.deepEqual(calendarRestBands(60,0,60,'frequent'),[{start:25,length:5},{start:55,length:5}]);
  assert.deepEqual(calendarRestBands(60,0,60,'longer'),[{start:45,length:15}]);
  assert.deepEqual(calendarRestBands(90,0,90,'uninterrupted'),[]);
});

test('a rhythm follows a moved recurring occurrence and leaves its neighboring bookings alone',()=>{
  const day='2026-12-11',tomorrow='2026-12-12',state=freshState();
  const task={id:'study',text:'Study',done:false,repeat:'daily',date:day,time:'14:00',estimate:60};
  state.tasks=[task];
  assert.equal(setCalendarBookingRhythm(task,null,day,'frequent'),true);
  assert.equal(calendarTaskBlock(task,null,tomorrow).rhythm,undefined);
  assert.equal(calendarTaskBlock(task,null,day).rhythm,'frequent');
  moveTimedTaskBlock(task,day,null,tomorrow,[{to:600,minutes:60}]);
  const [stored]=loadState({getItem:()=>JSON.stringify(state)}).tasks;
  const block=calendarTaskBlock(stored,stored.blocks[0].id,tomorrow);
  assert.equal(block.rhythm,'frequent');
  const recorded=new Map([[calendarFocusKey(task.id,tomorrow,stored.blocks[0].id),50*60000]]);
  assert.equal(calendarBlockProgress(stored,stored.blocks[0].id,tomorrow,recorded).status,'focused');
  assert.equal(calendarTaskBlock(stored,null,tomorrow).rhythm,undefined);
});

test('planned rest keeps its position when a booking is clipped by a day or agenda window',()=>{
  assert.deepEqual(calendarRestBands(60,0,55),[{start:50,length:5}]);
  assert.deepEqual(calendarRestBands(60,55,5),[{start:0,length:5}]);
  assert.deepEqual(calendarRestBands(90,45,12),[{start:5,length:7}]);
  assert.deepEqual(calendarRestBands(60,10,30),[]);
});

test('manual checkoff credits the selected started booking and undo removes its recorded time',()=>{
  const first='2026-12-10',second='2026-12-11',now=+new Date(first+'T23:45');
  const task={id:'overnight',text:'Overnight task',repeat:'none',done:false,date:first,time:'23:30',estimate:45,
    blocks:[{id:'next',date:second,time:'09:00',minutes:25}]};
  const state=freshState();
  state.tasks=[task];
  const booking=taskCheckoffBooking(task,first,now);
  assert.equal(booking.occurrence,first);
  assert.equal(taskCheckoffBooking(task,second,now,{occurrence:second,blockId:'next'}).blockId,'next');
  const undo=recordTaskCompletion(state,task,true,workDate(first),now,booking);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  const [session]=checkedOffSessions(restored.taskActivity);
  assert.equal(session.focusMs,45*60000);
  assert.equal(dayKey(new Date(session.finishedAt)),second);
  assert.equal(undo(state),true);
  assert.deepEqual(checkedOffSessions(state.taskActivity),[]);
  assert.equal(undo.redo(state),true);
  assert.equal(checkedOffSessions(state.taskActivity)[0].focusMs,45*60000);
  recordTaskCompletion(state,task,false,workDate(first),now+1);
  assert.deepEqual(checkedOffSessions(state.taskActivity),[]);
});

test('an early checkoff fills the booking and puts the full credit before the checkoff in Actual time',()=>{
  const day='2026-12-11',now=+new Date(day+'T09:30');
  const task={id:'early',text:'Done in the morning',repeat:'none',done:false,date:day,time:'16:00',estimate:45,
    blocks:[{id:'later',date:day,time:'17:00',minutes:25}]};
  const state=freshState();
  state.tasks=[task];
  const booking=taskCheckoffBooking(task,day,now);
  assert.equal(booking.from,+new Date(day+'T16:00'));
  recordTaskCompletion(state,task,true,workDate(day),now,booking);
  const [session]=checkedOffSessions(state.taskActivity);
  assert.equal(session.checkedOffEarly,true);
  assert.equal(session.focusMs,45*60000);
  assert.equal(session.finishedAt,now);
  assert.equal(session.segments[0].at,+new Date(day+'T08:45'));
  assert.equal(session.calendarBlock.occurrence,day);
});

test('moving a checkoff preserves the booking and duration through reload and undo',()=>{
  const day='2026-12-11',now=+new Date(day+'T13:00');
  const task={id:'early',text:'Done in the morning',repeat:'none',done:false,date:day,time:'16:00',estimate:45};
  const state=freshState();
  state.tasks=[task];
  const booking=taskCheckoffBooking(task,day,now);
  const undoCompletion=recordTaskCompletion(state,task,true,workDate(day),now,booking);
  const original=now-45*60000,moved=+new Date(day+'T09:30');
  assert.equal(moveCheckedOffTime(state,'early:once',original,now,now),null);
  const undo=moveCheckedOffTime(state,'early:once',original,moved,now);
  assert.equal(moveCheckedOffTime(state,'early:once',original,moved-60000,now),null);
  assert.equal(undoCompletion(state),false);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  const [session]=checkedOffSessions(restored.taskActivity);
  assert.equal(session.segments[0].at,moved);
  assert.equal(session.finishedAt,moved+45*60000);
  assert.equal(session.checkedOffMoved,true);
  assert.deepEqual(restored.taskActivity[0].bookedTime,booking);
  assert.equal(restored.tasks[0].time,'16:00');
  assert.equal(undo(state),true);
  assert.equal(checkedOffSessions(state.taskActivity)[0].segments[0].at,original);
  assert.equal(undo.redo(state),true);
  assert.equal(checkedOffSessions(state.taskActivity)[0].segments[0].at,moved);
});

test('resizing and then moving checked-off work preserves the adjusted duration and the plan',()=>{
  const day='2026-12-11',at=time=>+new Date(day+'T'+time),now=at('14:00');
  const task={id:'early',text:'Done',repeat:'none',done:false,date:day,time:'16:00',estimate:45};
  const state=freshState();
  state.tasks=[task];
  recordTaskCompletion(state,task,true,workDate(day),now,taskCheckoffBooking(task,day,now));
  const [original]=checkedOffSessions(state.taskActivity);
  const resize=checkedOffPlacement(original.segments[0],'end',0,at('13:40'));
  const undoResize=editCheckedOffTime(state,'early:once',original.segments[0],resize,now);
  assert.equal(checkedOffSessions(state.taskActivity)[0].focusMs,25*60000);
  const move=checkedOffPlacement(resize,undefined,10*60000,at('10:12'));
  const undoMove=editCheckedOffTime(state,'early:once',resize,move,now);
  assert.equal(checkedOffSessions(state.taskActivity)[0].segments[0].at,at('10:00'));
  assert.equal(checkedOffSessions(state.taskActivity)[0].focusMs,25*60000);
  assert.equal(task.time,'16:00');
  assert.equal(undoResize(state),false);
  assert.equal(undoMove(state),true);
  assert.equal(undoResize(state),true);
  assert.equal(checkedOffSessions(state.taskActivity)[0].focusMs,45*60000);
});

test('Today’s plan shows recent and upcoming bookings across midnight',()=>{
  const date=new Date(2026,11,13,0,30);
  const range=focusPlanAgendaRange(date);
  assert.deepEqual(range,{now:30,start:-90,end:450});
  const task=(id,date,time,estimate=30)=>({id,text:id,date,time,estimate});
  const bookings=[
    task('earlier','2026-12-12','21:00'),
    task('overnight','2026-12-12','23:45',60),
    task('morning','2026-12-13','07:00'),
    task('outside','2026-12-13','07:30')
  ];
  const agenda=({start,end})=>calendarAgendaWindow(bookings,[],date,start,end)
    .flatMap(day=>day.entries.map(entry=>entry.block.task.id));
  assert.deepEqual(agenda(range),['overnight','morning']);
  assert.deepEqual(agenda(focusPlanAgendaRange(date,true)),['earlier','overnight','morning']);
});

test('Garden agenda merges overnight cards by booking identity and lays out overlaps across dates',()=>{
  const first='2026-12-10',second='2026-12-11';
  const overnight={id:'original',text:'CHEM Final Cribsheet',date:first,time:'23:30',estimate:45};
  const sameTitle={...overnight,id:'other',date:second,time:'00:05',estimate:30};
  const event={id:'event',title:'Night lab',start:+new Date(first+'T23:50'),end:+new Date(second+'T00:25')};
  const days=calendarAgendaWindow([overnight,sameTitle],[event],workDate(first),1320,1620);
  assert.equal(days.length,2);
  assert.deepEqual(days.map(day=>day.entries.map(entry=>[entry.block.task?.id||entry.block.event.id,entry.start,entry.end,entry.lanes])),[
    [['original',1410,1455,3],['event',1430,1465,3]],[['other',1445,1475,3]]
  ]);
  const clipped=calendarAgendaWindow([overnight],[],workDate(first),1445,1745)[0].entries[0];
  assert.equal(clipped.block.occurrence,first);
  assert.equal(clipped.block.continues,true);
  assert.equal(clipped.clipOffset,5);
});

test('Day Canvas joins only the continuation of the same overnight task booking',()=>{
  const first='2026-12-10',second='2026-12-11';
  const task={id:'a1',text:'Task A.1',date:first,time:'23:30',estimate:75,repeat:'none',done:false,
    blocks:[{id:'extra',date:second,time:'00:50',minutes:15}]};
  const linked={id:'a2',text:'Task A.2',date:second,time:'00:15',estimate:30,repeat:'none',done:false,prerequisiteIds:[task.id]};
  const tasks=[task,linked],today=calendarBlocks(tasks,workDate(first)),tomorrow=calendarBlocks(tasks,workDate(second));
  const {blocks,end}=continuousTaskDay(today,tomorrow);
  assert.deepEqual(blocks.map(block=>[block.task.id,block.blockId,block.occurrence,block.start,block.end]),[
    ['a1',undefined,first,1410,1485],['a2',undefined,second,1455,1485],['a1','extra',second,1490,1500]
  ]);
  assert.equal(today[0].end,1440);
  assert.equal(end,1500);
  assert.equal(dayCanvasScale(blocks,end).minute(dayCanvasScale(blocks,end).offset(1485)),1485);
});

test('Overlay compares the first and last recorded intervals for each booking',()=>{
  const day='2026-12-08',start=+new Date(day+'T13:00'),at=offset=>start+offset*60000;
  const task={id:'study',text:'Study',date:day,time:'13:00',estimate:60,done:true};
  const session=(from,to)=>({taskId:task.id,mode:'focus',finishedAt:at(to),focusMs:(to-from)*60000,
    calendarBlock:{occurrence:day,blockId:null},replay:[
      {action:'start',taskId:task.id,at:at(from)},{action:'finish',taskId:task.id,at:at(to)}
    ]});
  const records=calendarFocusRecords([session(18,25),session(35,48)],[task]);
  const recording=records.get(calendarFocusKey(task.id,day,null)),slot=calendarTaskBlock(task,null,day);
  assert.equal(recording.focusMs,20*60000);
  const comparison=calendarTimingComparison(slot,recording,true);
  assert.equal(comparison.start.label,'Started 18 min late');
  assert.equal(comparison.end.label,'Finished 12 min early');
  assert.equal(comparison.end.actual,at(48));
  assert.equal(calendarTimingComparison(slot,{...recording,live:true},false).end,null);
  assert.equal(calendarTimingComparison(slot,{...recording,estimatedStart:true},false).start.label,'Est. start 18 min late');
  assert.equal(calendarTimingComparison(slot,recording,false).end.label,'Last worked 12 min early');
});

test('manually finishing a moved recurring occurrence overrides partial focus on its block',()=>{
  const state=freshState(),day='2026-12-06',occurrence='2026-12-05';
  const task={id:'review',text:'Review',repeat:'weekly',date:occurrence,time:'11:00',estimate:45,
    blocks:[{id:'moved',date:day,time:'13:00',minutes:45,taskDay:occurrence}]};
  state.tasks=[task];
  const at=+new Date(day+'T13:00');
  startBlockFocus(state,task.id,45*60000,false,at,day,'moved',occurrence);
  record(state,'completed',at+8*60000,{early:true});
  assert.equal(pendingTaskCompletion(state),null);
  const undo=recordTaskCompletion(state,task,true,workDate(occurrence),at+8*60000);
  const totals=calendarFocusTotals(state.history);
  assert.deepEqual(calendarBlockProgress(task,'moved',day,totals,at+8*60000),{status:'done',focusMs:8*60000});
  const early=calendarEarlyFinishes(state.history,state.taskActivity);
  assert.deepEqual(calendarBlockProgress(task,'moved',day,totals,at+8*60000,early),
    {status:'done',focusMs:8*60000,finishedEarly:true});
  assert.equal(calendarBlockProgress(task,null,'2026-12-12',totals,at+8*60000).status,'');
  assert.equal(undo(state),true);
  assert.equal(calendarBlockProgress(task,'moved',day,totals,at+8*60000).status,'partial');
});

test('focus fill is constrained to the visible slice of the original booking',()=>{
  assert.equal(calendarFocusFillMinutes(18*60000,0,45),18);
  assert.equal(calendarFocusFillMinutes(18*60000,15,20),3);
  assert.equal(calendarFocusFillMinutes(18*60000,30,20),0);
  assert.equal(calendarFocusFillMinutes(120*60000,0,45),45);
});

test('focus continued after a booking counts across timer edits, even in older saved history',()=>{
  const day='2026-12-07', minute=60000, start=+new Date(day+'T13:00');
  const task={id:'practice',text:'Practice exam',date:day,time:'13:00',estimate:30,done:false,
    blocks:[{id:'review',date:day,time:'16:00',minutes:30}]};
  const session=(from,to,fields={})=>({taskId:task.id,mode:'focus',outcome:'completed',
    finishedAt:start+to*minute,focusMs:(to-from)*minute,...fields});
  const initial=session(0,20,{outcome:'skipped',calendarBlock:{occurrence:day,blockId:null}});
  const second=session(20,50);
  const third=session(50,65);
  const separate=session(180,200);
  const match=calendarFocusBooking(task,start+50*minute,{...second,calendarBlock:initial.calendarBlock});
  assert.equal(match?.occurrence,day);
  assert.equal(match?.blockId,null);
  assert.equal(calendarFocusBooking(task,start+180*minute,initial)?.blockId,'review');
  const totals=calendarFocusTotals([initial,second,third,separate,session(240,270,{taskId:'other'})],[task]);
  const progress=calendarBlockProgress({...task,done:true},null,day,totals);
  assert.deepEqual(progress,{status:'done',focusMs:65*minute,overrunMs:35*minute});
  assert.equal(calendarProgressLabel(progress),'Done · 35 min over');
  assert.equal(calendarBlockProgress(task,'review',day,totals).focusMs,20*minute);
  assert.equal(calendarFocusFillMinutes(progress.focusMs,0,30),30);
});

test('natural completion asks after the final focus segment and the prompt survives reload',()=>{
  const state=freshState(),day='2026-12-06',at=+new Date(day+'T13:00'),minute=60000;
  state.tasks=[{id:'notes',text:'Review notes',repeat:'none',date:day,time:'13:00',estimate:70,done:false}];
  startBlockFocus(state,'notes',70*minute,true,at,day);
  settle(state,at+50*minute);
  assert.equal(pendingTaskCompletion(state),null);
  settle(state,at+60*minute);
  settle(state,at+70*minute);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  const pending=pendingTaskCompletion(restored);
  assert.equal(pending.task.id,'notes');
  assert.equal(pending.session.completionDay,day);
  assert.equal(pending.task.done,false);
});

test('dragging a new Calendar range snaps both directions and stays within the day',()=>{
  assert.deepEqual(calendarDragRange(600,643,false),{start:600,end:645});
  assert.deepEqual(calendarDragRange(600,550,true),{start:555,end:600});
  assert.deepEqual(calendarDragRange(600,602,true),{start:585,end:600});
  assert.deepEqual(calendarDragRange(600,604,false),{start:600,end:615});
  assert.deepEqual(calendarDragRange(0,-12,true),{start:0,end:15});
  assert.deepEqual(calendarDragRange(1425,1455,false),{start:1425,end:1440});
});

test('Day Canvas expands scheduled hours and round-trips times through every section',()=>{
  const scale=dayCanvasScale([{start:600,end:675},{start:840,end:870}]);
  assert.equal(scale.start,540);
  assert.equal(scale.start+scale.span,900);
  assert.ok(scale.offset(660)-scale.offset(600)>scale.offset(60)-scale.offset(0));
  for(let minute=0;minute<=1440;minute+=5){
    assert.ok(Math.abs(scale.minute(scale.offset(minute))-minute)<1e-8);
  }
  assert.equal(dayCanvasScale([{start:1435,end:1440}]).start,1380);
});

test('Calendar zoom expands each Day Canvas section and reveals short block labels',()=>{
  const blocks=[{start:600,end:675},{start:1425,end:1485}];
  const normal=dayCanvasScale(blocks,1500),zoomed=dayCanvasScale(blocks,1500,250);
  for(const minute of [0,60,540,650,1440,1485,1500]){
    assert.ok(Math.abs(zoomed.offset(minute)-normal.offset(minute)*2.5)<1e-8);
    assert.ok(Math.abs(zoomed.minute(zoomed.offset(minute))-minute)<1e-8);
  }
  assert.equal(calendarTimelineDensity(8,100),'marker');
  assert.equal(calendarTimelineDensity(8,150),'compact');
  assert.equal(calendarTimelineDensity(8,300),'full');
  assert.equal(calendarTimelineDensity(10,75),'marker');
  assert.equal(loadCalendarZoom(999),100);
});

test('Day Canvas only suggests work in the selected gap and stops at timed rituals',()=>{
  const ranges=[{start:550,end:650},{start:720,end:900}];
  const rituals=[{start:590,end:610}];
  assert.deepEqual(dayCanvasGap(ranges,rituals,570),{start:570,end:590});
  assert.equal(dayCanvasGap(ranges,rituals,590),null);
  assert.equal(dayCanvasGap(ranges,rituals,650),null);
  assert.deepEqual(dayCanvasGap(ranges,rituals,750),{start:750,end:900});
});

test('next day with work jumps over empty dates to distant bookings and keeps the start time',()=>{
  const distant={id:'event',start:+new Date('2030-02-03T14:00:00'),end:+new Date('2030-02-03T15:00:00')};
  const task={id:'deadline',deadline:'2027-01-25',repeat:'none'};
  const wrapped={id:'wrapped',date:'2026-12-03',time:'23:45',estimate:45,repeat:'none'};
  const from=workDate('2026-12-03');
  const result=nextCalendarWorkDay(from,{tasks:[task],events:[distant]});
  assert.deepEqual([dayKey(result.date),result.minute],['2027-01-25',480]);
  const future=nextCalendarWorkDay(result.date,{tasks:[task],events:[distant]});
  assert.deepEqual([dayKey(future.date),future.minute],['2030-02-03',810]);
  assert.equal(dayKey(nextCalendarWorkDay(from,{tasks:[wrapped],events:[distant]}).date),'2026-12-04');
  assert.equal(nextCalendarWorkDay(future.date,{tasks:[task],events:[distant]}),null);
});

test('next day with work uses recurring skips, completion visibility, and schedule changes',()=>{
  const task={id:'task',date:'2026-12-03',time:'09:00',repeat:'daily',completions:['2026-12-04'],
    excludedDays:['2026-12-05'],occurrenceTimes:{'2026-12-06':''},
    seriesSchedules:[{from:'2026-12-07',date:'2026-12-09',time:'11:00',minutes:40,repeat:'weekly'}]};
  const options={tasks:[task],events:[]};
  const from=workDate('2026-12-03');
  assert.equal(dayKey(nextCalendarWorkDay(from,options).date),'2026-12-09');
  assert.equal(dayKey(nextCalendarWorkDay(from,{...options,showCompleted:true}).date),'2026-12-04');
  assert.equal(dayKey(nextCalendarWorkDay(from,{...options,hasFocus:()=>true}).date),'2026-12-04');
});

test('next day with work handles skipped recurring events, their last continuation, and visible rituals',()=>{
  const event={id:'repeat',day:'2026-12-01',endDay:'2026-12-03',manual:true,repeat:'weekly',
    excludedDays:['2026-12-08'],repeatBefore:'2026-12-16'};
  const options={tasks:[],events:[event]},from=workDate('2026-12-03');
  assert.equal(dayKey(nextCalendarWorkDay(from,options).date),'2026-12-15');
  assert.equal(dayKey(nextCalendarWorkDay(workDate('2026-12-15'),options).date),'2026-12-16');
  assert.equal(nextCalendarWorkDay(workDate('2026-12-16'),options),null);
  const ritual=nextCalendarWorkDay(from,{...options,rituals:date=>({allDay:false,timed:date.getDay()===6?[{start:800}]:[]})});
  assert.deepEqual([dayKey(ritual.date),ritual.minute],['2026-12-05',770]);
});

test('following task schedule keeps the task and past dates while retaining future pins, skips and edits',()=>{
  const state=freshState(),date='2026-12-01',from='2026-12-03';
  const task={id:'daily',text:'Review',done:false,date,time:'09:00',estimate:30,repeat:'daily',
    excludedDays:['2026-12-10'],pinnedOccurrences:['2026-12-04'],completions:[date],
    occurrenceTimes:{'2026-12-02':'11:00','2026-12-05':'10:00'},occurrenceMinutes:{'2026-12-05':55},
    blocks:[{id:'detached',taskDay:'2026-12-06',date:'2026-12-07',time:'14:00',minutes:30}]};
  state.tasks=[followingTaskSchedule(task,{from,date:from,time:'13:00',minutes:45,repeat:'weekly'},day=>'pin:'+day)];
  const [saved]=loadState({getItem:()=>JSON.stringify(state)}).tasks;
  const slot=(day,block=null)=>calendarTaskBlock(saved,block,day);
  assert.equal(saved.id,task.id);
  assert.deepEqual(saved.completions,[date]);
  assert.equal(slot('2026-12-02').start.getHours(),11);
  assert.equal(slot(from).start.getHours(),13);
  assert.equal(slot(from).minutes,45);
  assert.equal(slot('2026-12-04','pin:2026-12-04').pinned,true);
  assert.equal(slot('2026-12-05','pin:2026-12-05').minutes,55);
  assert.equal(slot('2026-12-07','detached').taskDay,'2026-12-06');
  assert.equal(slot('2026-12-10'),null);
  assert.deepEqual(nextSeriesDates(saved,from,2),[from,'2026-12-17']);
});

test('splitting a recurring event preserves past overnight spans, saved skips and an existing end boundary',()=>{
  const state=freshState(),from='2026-12-03';
  const event={id:'manual:old',title:'Lab',manual:true,repeat:'daily',repeatBefore:'2026-12-07',
    start:+new Date('2026-12-01T23:30:00'),end:+new Date('2026-12-02T01:00:00'),
    excludedDays:['2026-12-04']};
  const next={id:'manual:new',title:'Lab review',manual:true,repeat:'daily',
    start:+new Date(from+'T14:00:00'),end:+new Date(from+'T15:00:00')};
  const split=splitFollowingEvent(event,next,from);
  state.calendarEvents=[split.earlier,split.following];
  const {calendarEvents}=loadState({getItem:()=>JSON.stringify(state)});
  const day=value=>calendarEventOccurrences(calendarEvents,new Date(value+'T12:00:00'));
  assert.deepEqual(day(from).map(item=>item.id),['manual:old','manual:new']);
  assert.equal(day('2026-12-02').every(item=>item.title==='Lab'),true);
  assert.equal(day('2026-12-04').length,0);
  assert.equal(day('2026-12-07').length,0);
  assert.deepEqual(nextSeriesDates(eventSeriesRule(split.following),from),[from,'2026-12-05','2026-12-06']);
});

test('a recap split finds two short openings that fit the full duration',()=>{
  assert.deepEqual(splitAcrossTwoSlots([{start:540,end:552},{start:600,end:608}],20,1),
    [{to:540,minutes:12},{to:600,minutes:8}]);
  assert.equal(splitAcrossTwoSlots([{start:540,end:552},{start:600,end:607}],20,1),null);
});

test('moving a primary block in two parts updates the task date and preserves separate recurring occurrences',()=>{
  const today='2026-11-12',tomorrow='2026-11-13';
  const original={id:'read',text:'Reading',date:today,time:'11:00',estimate:70,deadline:today};
  const parts=[{to:550,minutes:40},{to:720,minutes:30}];
  const task={...original,repeat:'none'};
  moveTimedTaskBlock(task,today,null,tomorrow,parts);
  assert.equal(task.date,tomorrow);
  assert.equal(task.deadline,today);
  assert.equal(task.estimate,70);
  assert.equal(calendarTaskBlock(task,null,today),null);
  assert.equal(calendarTaskBlock(task,null,tomorrow).minutes,40);
  assert.equal(calendarTaskBlock(task,task.blocks[0].id,tomorrow).minutes,30);

  const recurring={...original,repeat:'daily'};
  moveTimedTaskBlock(recurring,today,null,tomorrow,parts);
  assert.equal(calendarTaskBlock(recurring,null,today),null);
  assert.equal(calendarTaskBlock(recurring,null,tomorrow).minutes,70);
  assert.deepEqual(recurring.blocks.map(({date,time,minutes,taskDay})=>[date,time,minutes,taskDay]),[
    [tomorrow,'09:10',40,today],[tomorrow,'12:00',30,today]
  ]);
});

test('moving an overnight or all-day entry to a new date preserves its span',()=>{
  const entry={startDay:'2026-11-10',endDay:'2026-11-11',startTime:'23:30',endTime:'01:00',allDay:false};
  assert.deepEqual(calendarEntryOnDay(entry,'2026-12-31'),{startDay:'2026-12-31',endDay:'2027-01-01',endTime:'01:00'});
  assert.deepEqual(calendarEntryOnDay({...entry,allDay:true,endDay:'2026-11-12'},'2026-12-31'),
    {startDay:'2026-12-31',endDay:'2027-01-02',endTime:'01:00'});
});

test('late-start choices compare both timer budgets and timed overlaps across midnight',()=>{
  const day='2026-12-13',next='2026-12-14',at=(date,time)=>+new Date(`${date}T${time}`),minute=60000;
  const state=freshState();
  const task={id:'lab',text:'Lab report',date:day,time:'23:30',estimate:60};
  state.tasks=[task,{id:'review',text:'Review',date:next,time:'00:25',estimate:10}];
  state.calendarEvents=[{id:'class',title:'Class',start:at(next,'00:45'),end:at(next,'01:30'),bufferBefore:10}];
  state.ritualSchedules=loadRitualSchedules({journal:{placement:'timed',time:'00:35',minutes:15}});

  assert.equal(lateBlockStartOptions(state,task,null,day,at(day,'23:30')),null);
  const plan=lateBlockStartOptions(state,task,null,day,at(day,'23:50'));
  assert.equal(plan.end.endAt,at(next,'00:30'));
  assert.deepEqual([plan.end.available,plan.end.focusMs,plan.end.breakMs],[40*minute,2000*1000,400*1000]);
  assert.equal(plan.full.endAt,at(next,'00:50'));
  assert.deepEqual([plan.full.available,plan.full.focusMs,plan.full.breakMs],[60*minute,50*minute,10*minute]);
  const overlaps=option=>option.conflicts.map(item=>[item.title,item.type,item.overlapMs/minute]);
  assert.deepEqual(overlaps(plan.end),[['Review','Task block',5]]);
  assert.deepEqual(overlaps(plan.full),[
    ['Review','Task block',10],['Class','Event buffer',10],['Journal','Timed ritual',15],['Class','Event',5]
  ]);
  const expired=lateBlockStartOptions(state,task,null,day,at(next,'00:40'));
  assert.equal(expired.end.available,0);
  assert.deepEqual(expired.end.conflicts,[]);
  assert.equal(expired.full.available,60*minute);
});

test('extending a running recurring block previews overnight conflicts and updates only its occurrence',()=>{
  const minute=60000,day='2026-11-10',next='2026-11-11',start=+new Date(day+'T23:30');
  const state=freshState(),task={id:'read',text:'Read',done:false,date:day,time:'23:30',repeat:'daily',estimate:30};
  state.tasks=[task,{id:'review',text:'Review',done:false,date:next,time:'00:03',repeat:'none',estimate:20}];
  state.calendarEvents=[{id:'class',title:'Class',start:+new Date(next+'T00:12'),end:+new Date(next+'T01:00'),bufferBefore:5}];
  startBlockFocus(state,task.id,30*minute,false,start,day);
  const original=state.timer,now=start+3*minute;
  const plan=planRunningBlockExtension(state,10,now);
  assert.deepEqual(plan.conflicts.map(row=>[row.title,row.type,row.overlapMs]),[
    ['Review','Task block',7*minute],['Class','Event buffer',3*minute]
  ]);
  assert.equal(state.timer,original);
  assert.equal(extendCalendarTimer(state,10*minute,now),true);
  Object.assign(task,calendarBlockDurationChange(task,null,day,plan.minutes));
  assert.equal(state.timer.id,original.id);
  assert.equal(state.timer.endAt,original.endAt+10*minute);
  const restored=loadState({getItem:()=>JSON.stringify(state)}).tasks[0];
  assert.equal(calendarTaskBlock(restored,null,day).minutes,40);
  assert.equal(calendarTaskBlock(restored,null,next).minutes,30);
});

test('extension overlap counts shared time once and excludes gaps and time already scheduled',()=>{
  const minute=60000,day='2026-11-10',start=+new Date(day+'T09:00'),end=start+30*minute;
  const state=freshState(),task={id:'read',text:'Read',date:day,time:'09:00',estimate:30};
  state.tasks=[task];
  state.calendarEvents=[
    {id:'existing',title:'Existing conflict',start:end-5*minute,end},
    {id:'lab',title:'Lab',start:end+6*minute,end:end+9*minute},
    {id:'later',title:'Later',start:end+12*minute,end:end+18*minute}
  ];
  startBlockFocus(state,task.id,30*minute,false,start,day);
  const overlaps=()=>planRunningBlockExtension(state,10,start+minute).conflicts.map(row=>[row.title,row.overlapMs/minute]);
  assert.deepEqual(overlaps(),[['Lab',3]]);
  state.timer.endAt=end+15*minute;
  assert.deepEqual(overlaps(),[['Lab',3],['Later',3]]);
});

test('extending a split calendar session keeps its current phase and adds time after the queued phases',()=>{
  const minute=60000,day='2026-11-10',start=+new Date(day+'T09:00');
  const state=freshState(),task={id:'read',text:'Read',blocks:[{id:'a',date:day,time:'09:00',minutes:75}]};
  state.tasks=[task];
  startBlockFocus(state,task.id,75*minute,true,start,day,'a');
  const original=state.timer;
  assert.equal(extendCalendarTimer(state,10*minute,start+minute),true);
  assert.equal(state.timer.endAt,original.endAt);
  assert.equal(state.timer.block.left,35*minute);
  settle(state,start+50*minute);
  assert.equal(state.timer.mode,'break');
  assert.equal(state.timer.total,10*minute);
  assert.equal(state.timer.block.left,25*minute);
});

test('tomorrow’s reservation avoids commitments, persists, and replaces only its own block',()=>{
  const date=new Date(2026,10,11),day='2026-11-11',state=freshState();
  const read={id:'read',text:'Read',done:false,blocks:[{id:'manual',date:day,time:'10:30',minutes:45}]};
  const review={id:'review',text:'Review',done:false,blocks:[]};
  state.tasks=[read,review];
  const events=[{start:+new Date(2026,10,11,8,30),end:+new Date(2026,10,11,9,45)}];
  const start=tomorrowFocusSlot(state.tasks,events,date,30);
  assert.equal(start,585);
  assert.throws(()=>reserveTomorrowFocus(state.tasks,events,date,{taskId:'read',start:540,minutes:30}),/overlaps/);
  const apply=({plan,changes})=>{
    for(const task of state.tasks)if(changes.has(task.id))task.blocks=changes.get(task.id);
    state.tomorrowPlan=plan;
  };
  apply(reserveTomorrowFocus(state.tasks,events,date,{taskId:'read',start,minutes:30}));
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.deepEqual(restored.tomorrowPlan,state.tomorrowPlan);
  assert.deepEqual(restored.tasks[0].blocks.map(block=>block.time),['10:30','09:45']);
  apply(reserveTomorrowFocus(state.tasks,events,date,{taskId:'review',start,minutes:30},state.tomorrowPlan));
  assert.deepEqual(read.blocks.map(block=>block.id),['manual']);
  assert.equal(review.blocks[0].id,state.tomorrowPlan.blockId);
  apply(reserveTomorrowFocus(state.tasks,events,date,{taskId:'read',start:630,minutes:45},state.tomorrowPlan));
  assert.equal(state.tomorrowPlan.ownsBlock,false);
  assert.equal(state.tomorrowPlan.blockId,'manual');
  assert.equal(read.blocks.length,1);
  assert.equal(review.blocks.length,0);
});

test('a cutoff splits a missed block or offers tomorrow while preserving recurrence',()=>{
  const now=new Date(2026,10,10,19), day='2026-11-10', tomorrow='2026-11-11';
  const state=freshState();
  const split={id:'read',text:'Read',done:false,repeat:'daily',date:day,time:'08:00',estimate:60};
  const move={id:'write',text:'Write',done:false,repeat:'daily',date:day,time:'11:00',estimate:45};
  state.tasks=[split,move];
  const event={start:+new Date(2026,10,10,19,30),end:+new Date(2026,10,10,20,30)};
  const plan=replanToday(state.tasks,[event],now,null,{cutoff:21*60});
  assert.deepEqual(plan.moves.map(item=>[item.day,item.parts]),[
    [day,[{to:1140,minutes:30},{to:1230,minutes:30}]],
    [tomorrow,[{to:540,minutes:45}]]
  ]);
  applyCalendarReplan(split,day,plan.moves[0]);
  applyCalendarReplan(move,day,plan.moves[1]);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.deepEqual(calendarBlocks(restored.tasks,now).map(block=>[block.task.id,block.start]),[['read',1140],['read',1230]]);
  assert.deepEqual(calendarBlocks(restored.tasks,new Date(2026,10,11)).map(block=>[block.task.id,block.start,block.taskDay]),[
    ['read',480,undefined],['write',540,day],['write',660,undefined]
  ]);
});

test('Replan previews independent first-step, split, and optional-move alternatives',()=>{
  const now=new Date(2026,10,10,15),day=dayKey(now),tomorrow='2026-11-11';
  const task=(id,time,estimate,extra={})=>({id,text:id,date:day,time,estimate,repeat:'none',done:false,...extra});
  const missed=task('missed','13:00',60,{minimumUsefulMinutes:15,subtasks:[{id:'step',text:'Read the rubric',done:false}]});
  const optional=task('optional','15:30',30,{optional:true});
  const fixed=task('fixed','16:00',60,{optional:true,pinnedOccurrences:[day]});
  const plan=replanToday([missed,optional,fixed],[],now,null,{cutoff:17*60});
  const [first,split,move]=plan.alternatives[0].choices;
  assert.deepEqual([first.kind,first.step,first.remaining,first.move.parts],['first','Read the rubric',35,[{to:900,minutes:25}]]);
  assert.deepEqual(split.move.parts,[{to:900,minutes:30}]);
  assert.deepEqual(split.move.continuation,{day:tomorrow,parts:[{to:540,minutes:30}]});
  assert.equal(move.displaced.taskId,'optional');
  assert.deepEqual(move.move.parts,[{to:900,minutes:60}]);
  assert.equal(optional.date,day);
  assert.equal(missed.time,'13:00');

  const shorter=structuredClone(missed);
  applyReplanAlternative(shorter,day,first.move);
  const [booking]=calendarBlocks([shorter],now);
  assert.equal(booking.end-booking.start,25);
  assert.equal(shorter.estimate,60);
  const recurring={...missed,repeat:'daily'};
  applyReplanAlternative(recurring,day,split.move);
  assert.equal(calendarBlocks([recurring],now)[0].end-900,30);
  assert.equal(calendarBlocks([recurring],new Date(tomorrow+'T12:00')).find(block=>block.start===540)?.taskDay,day);

  const strict=replanToday([{...missed,deadline:day,deadlineTime:'15:20'},optional,fixed],[],now,null,{cutoff:17*60});
  assert.deepEqual(strict.alternatives[0].choices.map(item=>item.kind),['first']);
  assert.equal(strict.alternatives[0].choices[0].move.parts[0].minutes,20);
});

test('recorded focus follows a specific block and keeps partially worked blocks out of Replan',()=>{
  const day='2026-11-10', state=freshState();
  const task={id:'study',text:'Study',done:false,blocks:[
    {id:'a',date:day,time:'08:00',minutes:30},
    {id:'b',date:day,time:'09:00',minutes:30},
    {id:'c',date:day,time:'10:00',minutes:30}
  ]};
  state.tasks.push(task);
  const start=+new Date(2026,10,10,8);
  startBlockFocus(state,task.id,30*60000,false,start,day,'a');
  record(state,'skipped',start+8*60000);
  reset(state);
  startBlockFocus(state,task.id,30*60000,false,start+3600000,day,'b');
  settle(state,start+90*60000);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  const totals=calendarFocusTotals(restored.history), now=new Date(2026,10,10,11);
  assert.deepEqual(['a','b','c'].map(id=>calendarBlockProgress(task,id,day,totals,+now)),[
    {status:'partial',focusMs:8*60000},{status:'focused',focusMs:30*60000},{status:'missed',focusMs:0}
  ]);
  assert.deepEqual(replanToday([task],[],now,null,{cutoff:21*60,focus:totals}).moves.map(move=>move.blockId),['c']);
});

test('lost-time recovery stays inside the window and respects existing commitments and buffers',()=>{
  const now=new Date(2026,10,10,15),day='2026-11-10';
  const task=(id,time,estimate,extra={})=>({id,text:id,repeat:'none',date:day,time,estimate,...extra});
  const tasks=[
    task('earlier','12:45',45),task('fixed','13:30',15,{flexibility:{mode:'fixed'}}),
    task('finished','13:45',15,{done:true}),task('missed','14:00',30),
    task('recorded','14:15',15),task('active','14:30',15),
    task('interrupted','14:45',30),task('later','16:30',60)
  ];
  const event={start:+new Date(2026,10,10,15,45),end:+new Date(2026,10,10,16),bufferBefore:15,bufferAfter:15};
  const plan=replanToday(tasks,[event],now,'active',{
    cutoff:18*60,lostMinutes:90,focus:new Map([[JSON.stringify(['recorded',day,null]),5*60000]])
  });
  assert.equal(plan.lostFrom,13*60+30);
  assert.equal(plan.lostUntil,15*60);
  assert.deepEqual(plan.moves.map(move=>[move.taskId,move.day,move.parts]),[
    ['missed',day,[{to:17*60+30,minutes:30}]],
    ['interrupted',day,[{to:15*60,minutes:30}]]
  ]);
  assert.deepEqual(plan.unplaced,[]);
  assert.equal(tasks.find(item=>item.id==='interrupted').time,'14:45');
});

test('replan can defer optional bookings to recover regular work and names each required move',()=>{
  const now=new Date(2026,10,10,15),day=dayKey(now),tomorrow='2026-11-11';
  const task=(id,time,estimate,extra={})=>({id,text:id,repeat:'none',date:day,time,estimate,...extra});
  const tasks=[
    task('missed','13:00',60),
    task('optional-a','15:00',30,{optional:true}),
    task('optional-b','15:30',30,{optional:true}),
    task('pinned','16:00',30,{optional:true,pinnedOccurrences:[day]}),
    task('fixed','16:30',30,{optional:true,flexibility:{mode:'fixed'}})
  ];
  const plan=replanToday(tasks,[],now,null,{cutoff:17*60});
  assert.deepEqual(plan.moves.map(move=>[move.taskId,move.day,move.to]),[
    ['optional-a',tomorrow,540],['optional-b',tomorrow,570],['missed',day,900]
  ]);
  assert.deepEqual(plan.moves.slice(0,2).map(move=>move.releasedMinutes),[30,30]);
  assert.deepEqual(plan.moves[2].requires,[
    calendarFocusKey('optional-a',day,null),calendarFocusKey('optional-b',day,null)
  ]);
  assert.equal(tasks[1].date,day);
  moveTimedTaskBlock(tasks[1],day,null,plan.moves[0].day,plan.moves[0].parts);
  assert.equal(tasks[0].time,'13:00');
  assert.equal(tasks[1].date,tomorrow);
  assert.equal(tasks[2].date,day);
});

test('replan keeps optional bookings in place when recovery fits or their dates are protected',()=>{
  const now=new Date(2026,10,10,15),day=dayKey(now);
  const tasks=[
    {id:'missed',text:'Required work',repeat:'none',date:day,time:'13:00',estimate:30},
    {id:'due',text:'Optional today',repeat:'none',date:day,time:'15:00',estimate:30,optional:true,deadline:day},
    {id:'study',text:'Optional study',repeat:'none',date:day,time:'15:30',estimate:30,optional:true,
      flexibility:{mode:'flexible',tomorrow:false}}
  ];
  const booked=replanToday(tasks,[],now,null,{cutoff:17*60});
  assert.deepEqual(booked.moves.map(move=>[move.taskId,move.day,move.to]),[['missed',day,960]]);
  const overloaded=replanToday(tasks,[],now,null,{cutoff:16*60});
  assert.deepEqual(overloaded.moves.map(move=>move.taskId),['missed']);
  assert.notEqual(overloaded.moves[0].day,day);
});

test('the focus queue follows calendar blocks before unscheduled priority',()=>{
  const date=new Date(2026,10,10);
  const dated={id:'later',date:'2026-11-10',time:'14:00',repeat:'none'};
  const custom={id:'earlier',date:'2026-11-12',repeat:'none',blocks:[{id:'review',date:'2026-11-10',time:'09:00',minutes:60}]};
  const unscheduled={id:'unscheduled',priorityLevel:1,repeat:'none'};
  const done={id:'done',date:'2026-11-10',time:'08:00',done:true,repeat:'none'};
  const tasks=[unscheduled,dated,custom,done];
  assert.deepEqual(focusTaskQueue(tasks,date).map(task=>task.id),['earlier','later','unscheduled']);
  assert.deepEqual(focusTaskQueue(tasks,date,['later','done','unscheduled']).map(task=>task.id),['later','unscheduled','earlier']);
  custom.done=true;
  assert.deepEqual(focusTaskQueue(tasks,date).map(task=>task.id),['later','unscheduled']);
});

test('optional tasks survive reload and yield to regular work unless booked or pinned',()=>{
  const date=new Date(2026,10,10),day=dayKey(date);
  const state=freshState();
  state.tasks=[
    {id:'extra',text:'Extra reading',optional:true,priorityLevel:1,estimate:20,done:false,repeat:'none'},
    {id:'work',text:'Required reading',estimate:20,done:false,repeat:'none'},
    {id:'appointment',text:'Optional study group',optional:true,date:day,time:'09:00',estimate:30,done:false,repeat:'none'}
  ];
  const {tasks}=loadState({getItem:()=>JSON.stringify(state)});
  assert.deepEqual(tasks.map(task=>task.optional),[true,false,true]);
  assert.deepEqual(focusTaskQueue(tasks,date).map(task=>task.id),['appointment','work','extra']);
  assert.deepEqual(focusTaskQueue(tasks,date,['extra']).map(task=>task.id),['extra','appointment','work']);
  assert.deepEqual(tasksWithinTime(tasks,20).map(task=>task.id),['work','extra']);
});

test('expired optional work waits for review and dropping it preserves past recurring bookings',()=>{
  const cutoff='2026-12-11',today='2026-12-12',now=workDate(today);
  const state=freshState();
  state.tasks=[{id:'reading',text:'Bonus reading',done:false,optional:true,optionalCutoff:cutoff,
    repeat:'daily',date:cutoff,time:'14:00',estimate:30,blocks:[{id:'extra',date:today,time:'16:00',minutes:30}]}];
  const loaded=loadState({getItem:()=>JSON.stringify(state)});
  assert.equal(loaded.tasks[0].optionalCutoff,cutoff);
  assert.equal(focusTaskQueue(loaded.tasks,workDate(cutoff)).length,1);
  assert.deepEqual(focusTaskQueue(loaded.tasks,now),[]);
  loaded.tasks[0].optionalDroppedFrom=today;
  const restored=loadState({getItem:()=>JSON.stringify(loaded)});
  assert.equal(calendarBlocks(restored.tasks,workDate(cutoff)).length,1);
  assert.deepEqual(calendarBlocks(restored.tasks,now),[]);
});

test('replan fits unfinished past blocks around timed commitments and reports those with no room',()=>{
  const date=new Date(2026,10,10,20,3), day='2026-11-10';
  const first={id:'first',text:'First',date:day,time:'12:00',estimate:30};
  const second={id:'second',text:'Second',blocks:[{id:'extra',date:day,time:'13:00',minutes:60}]};
  const tooLong={id:'long',text:'Long',date:day,time:'14:00',estimate:120};
  const locked={id:'locked',text:'Locked',date:day,time:'16:00',estimate:20};
  const upcoming={id:'upcoming',date:day,time:'22:00',estimate:30};
  const event={start:+new Date(2026,10,10,20,45),end:+new Date(2026,10,10,21,15)};
  const plan=replanToday([first,second,tooLong,locked,upcoming],[event],date,'locked');
  assert.deepEqual(plan.moves.map(move=>[move.taskId,move.to,move.minutes]),[['first',1215,30],['second',1350,60]]);
  assert.deepEqual(plan.unplaced.map(move=>move.taskId),['long']);
  assert.equal(second.blocks[0].time,'13:00');
});

test('moving a recurring occurrence changes its calendar and focus time only on that day',()=>{
  const state=freshState();
  state.tasks.push({id:'read',text:'Read',done:false,repeat:'daily',date:'2026-11-10',time:'09:00',
    estimate:30,occurrenceTimes:{'2026-11-10':'14:00'}});
  const task=loadState({getItem:()=>JSON.stringify(state)}).tasks[0];
  assert.equal(calendarBlocks([task],new Date(2026,10,10))[0].start,14*60);
  assert.equal(calendarBlocks([task],new Date(2026,10,11))[0].start,9*60);
  assert.equal(blockFocusTiming(task,null,'2026-11-10',+new Date(2026,10,10,14,15)).available,15*60000);
});

test('daily ritual logs survive reload and a newer journal entry completes a reopened day',()=>{
  const state=freshState(), date='2026-11-09';
  state.dailyRituals[date]={
    crochet:{done:true,projectId:'cardigan'},
    annotate:{done:true,title:'Pride and Prejudice',author:'Jane Austen',chapters:'1\n2'},
    journal:{done:false,stamp:1000}
  };
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.deepEqual(restored.dailyRituals[date],state.dailyRituals[date]);
  assert.equal(restored.dailyRituals['2026-11-10'],undefined);
  assert.equal(ritualComplete('journal',restored.dailyRituals[date].journal,1000),false);
  assert.equal(ritualComplete('journal',restored.dailyRituals[date].journal,2000),true);
  assert.equal(ritualComplete('journal',undefined,2000),true);
});

test('a manual overnight event survives reload and appears on both calendar days',()=>{
  const event=calendarEventFromFields({
    title:'  Observing night  ',description:'  Bring a coat  ',
    startDay:'2026-11-09',startTime:'23:30',endDay:'2026-11-10',endTime:'00:30'
  },'manual:1');
  const state=freshState();
  state.calendarEvents.push(event);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.deepEqual(restored.calendarEvents,[event]);
  assert.equal(event.title,'Observing night');
  assert.equal(event.description,'Bring a coat');
  assert.equal(calendarBlocks([],new Date(2026,10,9),restored.calendarEvents)[0].start,23*60+30);
  assert.equal(calendarBlocks([],new Date(2026,10,10),restored.calendarEvents)[0].end,30);
});

test('manual all-day events include the last date and reject invalid ranges',()=>{
  const fields={title:'Conference',description:'',allDay:true,startDay:'2026-11-09',endDay:'2026-11-10'};
  const event=calendarEventFromFields(fields,'manual:2');
  assert.equal(allDayEvents([event],new Date(2026,10,10)).length,1);
  assert.equal(allDayEvents([event],new Date(2026,10,11)).length,0);
  assert.throws(()=>calendarEventFromFields({...fields,endDay:'2026-11-08'},'manual:2'),/last day/);
  assert.throws(()=>calendarEventFromFields({...fields,endDay:'2026-11-31'},'manual:2'),/valid start and end dates/);
  assert.throws(()=>calendarEventFromFields({...fields,allDay:false,endDay:fields.startDay,startTime:'10:00',endTime:'09:00'},'manual:2'),/after the start/);
});

test('overlapping tasks get different lanes and an unsized task occupies one hour',()=>{
  const date=new Date(2026,10,9);
  const first={id:'reading',repeat:'none'};
  const second={id:'notes',repeat:'none',estimate:30};
  const next={id:'practice',repeat:'none',estimate:30};
  scheduleTask(first,'2026-11-09',540);
  scheduleTask(second,'2026-11-09',555);
  scheduleTask(next,'2026-11-09',600);
  const blocks=calendarBlocks([first,second,next],date);
  assert.equal(blocks[0].end-blocks[0].start,60);
  assert.deepEqual(blocks.map(block=>[block.lane,block.lanes]),[[0,2],[1,2],[0,1]]);
});

test('priority and a scheduled repeating block survive reload and continue after midnight',()=>{
  const state=freshState();
  const task={id:'review',text:'Review',done:false,repeat:'daily',priority:true,estimate:90};
  scheduleTask(task,'2026-11-08',23*60+30);
  state.tasks.push(task);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  const [startOfWeek]=weekDays(new Date(2026,10,9));
  const [carry,evening]=calendarBlocks(restored.tasks,startOfWeek);
  assert.equal(carry.task.priority,true);
  assert.deepEqual([carry.start,carry.end,carry.continues],[0,60,true]);
  assert.deepEqual([evening.start,evening.end,evening.continues],[1410,1440,false]);
  assert.deepEqual(calendarBlocks([],startOfWeek),[]);
});

test('one task keeps multiple overlapping blocks and its recurring schedule after reload',()=>{
  const state=freshState();
  const task={id:'practice',text:'Practice',done:false,repeat:'daily',date:'2026-11-09',time:'09:00'};
  state.tasks.push(task);
  const first=addTaskBlock(task,'2026-11-09','09:30');
  const second=addTaskBlock(task,'2026-11-09','10:15',30);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  const blocks=calendarBlocks(restored.tasks,new Date(2026,10,9));
  assert.deepEqual(blocks.map(block=>block.blockId),[undefined,first.id,second.id]);
  assert.deepEqual(blocks.map(block=>[block.start,block.end]),[[540,600],[570,630],[615,645]]);
  assert.equal(calendarBlocks(restored.tasks,new Date(2026,10,10)).length,1);
});

test('block focus measures time to the end of the original overnight occurrence',()=>{
  const task={id:'reading',repeat:'daily',date:'2026-11-09',time:'23:30',estimate:90};
  const [carry]=calendarBlocks([task],new Date(2026,10,10));
  assert.deepEqual(blockFocusTiming(task,carry.blockId,carry.occurrence,new Date(2026,10,10,0,15,30).getTime()),{
    available:44.5*60000, split:true, early:false
  });
  assert.equal(blockFocusTiming(task,null,carry.occurrence,new Date(2026,10,10,1).getTime()).available,0);
  const block=addTaskBlock(task,'2026-11-10','09:00',60);
  assert.deepEqual(blockFocusTiming(task,block.id,block.date,new Date(2026,10,10,8,30).getTime()),{
    available:60*60000, split:false, early:true
  });
});

test('repeating events keep local times, overnight tails, and planning buffers',()=>{
  const state=freshState();
  state.calendarEvents=[calendarEventFromFields({
    title:'Study group',description:'',startDay:'2026-03-01',startTime:'23:30',endDay:'2026-03-02',endTime:'00:30',
    repeat:'weekly',bufferBefore:15,bufferAfter:20
  },'manual:weekly')];
  const {calendarEvents}=loadState({getItem:()=>JSON.stringify(state)});
  const sunday=new Date(2026,2,8),monday=new Date(2026,2,9);
  const [start]=calendarBlocks([],sunday,calendarEvents),[tail]=calendarBlocks([],monday,calendarEvents);
  assert.deepEqual([start.start,start.end,tail.start,tail.end,tail.continues],[1410,1440,0,30,true]);
  assert.equal(planningEventRanges(calendarEvents,monday)[0].end,50);
  assert.equal(calendarBlocks([],new Date(2026,2,7),calendarEvents).length,0);
  const exported=exportCalendar([],calendarEvents,{scope:'week',date:'2026-03-09'});
  assert.equal(exported.count,2);
});

test('an all-day series spans its original number of days on each interval',()=>{
  const event=calendarEventFromFields({
    title:'Workshop',description:'',allDay:true,startDay:'2026-11-17',endDay:'2026-11-18',
    repeat:'interval',repeatEvery:'4'
  },'manual:interval');
  assert.equal(allDayEvents([event],new Date(2026,10,20)).length,0);
  const [repeat]=allDayEvents([event],new Date(2026,10,22));
  assert.equal(repeat.day,'2026-11-21');
  assert.equal(repeat.endDay,'2026-11-23');
});
