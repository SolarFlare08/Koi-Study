import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createTaskBatch,freshState,loadState,moveTaskBatchItem,setTaskBatchItem,startPause,startBlockFocus,record,settle,pendingTaskCompletion,breakIdeasThatFit,startTaskTiming,taskFinishBreak,finishOvertime,overtimeElapsed,loadSoundtracks,stopTimerAtCommitment,recoverTimer,timerFinishPreview,adjustCountdown,loadRoutinePhase} from '../dist/state.js';
import {actualScheduleSessions,actualScheduleTotals,replaySessions,replayTaskSwitch,replayBlocks,projectSessionTimeline,setPairedFocusTask,finishPairedFocusTask} from '../dist/focus-replay.js';
import {calendarBlockIsVisible,calendarBlockProgress,calendarFocusKey,calendarFocusTotals,focusTaskQueue,timerCommitmentOverrun} from '../dist/calendar.js';
import {createBackup,readBackup} from '../dist/backup.js';
import {examPlan} from '../dist/exam-plans.js';
import {handoffLink,saveSessionHandoff,sessionTaskHandoffs} from '../dist/session-handoff.js';
import {sessionOutputFile,sessionOutputTargets} from '../dist/session-output.js';
import {journalWorkReflection,journalWorkSessions} from '../dist/journal-work.js';
import {carryoverTaskHandoff,focusFollowUpBudget,scheduleFocusFollowUp} from '../dist/focus-follow-up.js';
import {carryoverTaskBudget,focusSpentOnTask} from '../dist/scheduling.js';
import {taskCompletionSummary,remainingCompletionTasks} from '../dist/task-completion-summary.js';

test('completion summaries distinguish tracked focus and credited checkoffs and count distinct unfinished tasks',()=>{
  const state=freshState(),day='2026-12-21',now=+new Date(day+'T14:00:00'),minute=60000;
  const task={id:'work',text:'Report',done:true,repeat:'none'};
  state.projects=[{id:'archived',archived:true}];
  state.tasks=[task,{id:'linked',text:'Linked work',date:day,time:'15:00',estimate:40,blocks:[{id:'extra',date:day,time:'16:00',minutes:30}],done:false,repeat:'none'},
    {id:'batch',text:'Quick work',date:day,time:'17:00',estimate:30,batchTaskIds:['member','finished'],done:false,repeat:'none'},
    {id:'member',text:'Open member',done:false,repeat:'none'},{id:'finished',text:'Done member',done:true,repeat:'none'},
    {id:'future',text:'Tomorrow',date:'2026-12-22',done:false,repeat:'none'},{id:'archive',text:'Archived',projectId:'archived',done:false,repeat:'none'}];
  state.history=[{id:'session',mode:'focus',outcome:'completed',finishedAt:now-minute,day,taskId:task.id,focusMs:25*minute}];
  const activity={id:'work:once',taskId:task.id,text:task.text,at:now,
    bookedTime:{from:now-60*minute,to:now,occurrence:day,blockId:null,focusDuration:50*minute}};
  const summary=taskCompletionSummary(state,activity,now);
  assert.equal(summary.loggedMs,25*minute);assert.equal(summary.creditedMs,60*minute);assert.equal(summary.remaining,2);
  assert.equal(taskCompletionSummary(state,{...activity,creditMode:'focus'},now).creditedMs,50*minute);
  assert.equal(remainingCompletionTasks(state,new Date(now)),2);
});

test('a recurring task summary includes only the completed occurrence, including an active focus session',()=>{
  const state=freshState(),day='2026-12-21',now=+new Date(day+'T14:00:00'),minute=60000;
  const task={id:'daily:1',text:'Daily reading',date:'2026-12-20',repeat:'daily',completedOn:day,completions:[day]};
  state.tasks=[task];
  state.history=[{id:'yesterday',mode:'focus',taskId:task.id,finishedAt:now-86400000,day:'2026-12-20',focusMs:30*minute},
    {id:'today',mode:'focus',taskId:task.id,finishedAt:now-20*minute,day,focusMs:15*minute}];
  state.timer={mode:'focus',status:'paused',id:'live',total:25*minute,remaining:15*minute,taskSnapshot:{id:task.id,text:task.text},
    replay:[{action:'start',at:now-15*minute,taskId:task.id},{action:'pause',at:now-5*minute,taskId:task.id}]};
  const summary=taskCompletionSummary(state,{id:task.id+':'+day,taskId:task.id,text:task.text,at:now},now);
  assert.equal(summary.loggedMs,25*minute);assert.equal(summary.creditedMs,0);assert.equal(summary.remaining,0);
});

test('timer finish preview follows the countdown through start, adjustment, pause, resume and midnight',()=>{
  const state=freshState(),at=+new Date('2026-12-21T23:45:00'),minute=60000;
  const ready=timerFinishPreview(state,at);
  assert.equal(ready.phaseEnd,at+25*minute);
  assert.equal(ready.breakEnd,at+30*minute);
  startPause(state,at);
  assert.equal(timerFinishPreview(state,at+3*minute).phaseEnd,ready.phaseEnd);
  assert.equal(adjustCountdown(state,5*minute,at+3*minute),true);
  assert.equal(timerFinishPreview(state,at+4*minute).breakEnd,at+35*minute);
  startPause(state,at+10*minute);
  const paused=timerFinishPreview(state,at+12*minute);
  assert.equal(paused.status,'paused');assert.equal(paused.phaseEnd,at+32*minute);
  startPause(state,at+12*minute);
  assert.equal(timerFinishPreview(state,at+13*minute).phaseEnd,paused.phaseEnd);
  settle(state,paused.phaseEnd);
  assert.equal(timerFinishPreview(state,paused.phaseEnd).phaseEnd,paused.breakEnd);
});

test('timer finish preview uses actual task split, routine and booked break timing without changing the timer',()=>{
  const at=+new Date('2026-12-21T10:00:00'),minute=60000;
  const state=freshState();state.tasks=[{id:'work',text:'Study',done:false,repeat:'none'}];
  startTaskTiming(state,'work',90);
  const before=JSON.stringify(state.timer),split=timerFinishPreview(state,at);
  assert.equal(split.phaseEnd,at+45*minute);assert.equal(split.breakEnd,at+54*minute);
  assert.equal(JSON.stringify(state.timer),before);
  startPause(state,at);settle(state,split.phaseEnd);
  assert.equal(state.timer.total,split.breakEnd-split.phaseEnd);
  loadRoutinePhase(state,{name:'Review',phases:[{name:'Warmup',mode:'focus',ms:10*minute},
    {name:'Practice',mode:'focus',ms:30*minute},{name:'Rest',mode:'break',ms:8*minute}]});
  const routine=timerFinishPreview(state,at);
  assert.equal(routine.breakLater,true);assert.equal(routine.breakEnd,at+48*minute);
  startBlockFocus(state,'work',60*minute,'ratio',at,'2026-12-21',null,'2026-12-21','longer');
  const booked=timerFinishPreview(state,at);
  assert.equal(booked.phaseEnd,at+45*minute);assert.equal(booked.breakEnd,at+60*minute);
  assert.equal(stopTimerAtCommitment(state,at+50*minute,at),true);
  assert.equal(timerFinishPreview(state,at).breakEnd,at+50*minute);
  startBlockFocus(state,'work',60*minute,'ratio',at,'2026-12-21',null,'2026-12-21','uninterrupted');
  assert.equal(timerFinishPreview(state,at).breakEnd,null);
});

test('overtime preview marks the focus target and estimates a break if finished now',()=>{
  const state=freshState(),at=+new Date('2026-12-21T10:00:00'),minute=60000;
  state.focusOvertime=true;startPause(state,at);
  assert.equal(timerFinishPreview(state,at).overtimeTarget,true);
  settle(state,at+25*minute);
  const preview=timerFinishPreview(state,at+27*minute);
  assert.equal(preview.phaseEnd,null);assert.equal(preview.status,'overtime');assert.equal(preview.breakEnd,at+32*minute);
});

test('focus outputs keep separate paired-task links through replay and backup restore',()=>{
  const state=freshState(),at=+new Date('2026-12-16T14:00');
  const path=String.raw`C:\Study\Lab report.docx`;
  const session={id:'finished',mode:'focus',outcome:'completed',finishedAt:at+20*60000,focusMs:20*60000,
    taskId:'lab',taskTitle:'Lab report',day:'2026-12-16',
    replay:[{action:'start',at,taskId:'lab',title:'Lab report'},
      {action:'pair',at:at+60000,taskId:'lab',title:'Lab report',pairedTask:{id:'reading',title:'Reading'}}],
    outputs:[
      {taskId:'lab',text:' Draft saved ',file:{value:path},noteId:'methods'},
      {taskId:'reading',text:'Pages 14–20',file:{value:'https://example.com/notes.pdf'}},
      {taskId:'other',text:'Unrelated work'}
    ]};
  state.history=[session];
  assert.deepEqual(sessionOutputTargets(session).map(task=>task.id),['lab','reading']);
  const restored=readBackup(JSON.stringify(createBackup(state,{getItem:()=>null},[]))).state;
  const [saved]=restored.history;
  assert.deepEqual(saved.outputs,[
    {taskId:'lab',text:'Draft saved',file:{kind:'path',value:path},noteId:'methods'},
    {taskId:'reading',text:'Pages 14–20',file:{kind:'link',value:'https://example.com/notes.pdf'},noteId:''}
  ]);
  assert.deepEqual(replaySessions(restored.history)[0].outputs,saved.outputs);
  assert.equal(sessionOutputFile('javascript:alert(1)'),null);
  assert.equal(sessionOutputFile('https://user:password@example.com/file'),null);
});

test('estimate tracking counts live focus without counting pauses or other repeat occurrences',()=>{
  const day='2026-12-15',at=time=>+new Date(day+'T'+time),state=freshState();
  const task={id:'lab',text:'Lab report',date:day,time:'14:00',estimate:10,repeat:'daily'};
  state.tasks=[task];
  state.history=[
    {id:'prior-day',taskId:task.id,mode:'focus',finishedAt:+new Date('2026-12-14T14:30'),focusMs:20*60000},
    {id:'earlier',taskId:task.id,mode:'focus',finishedAt:at('13:00'),focusMs:6*60000}
  ];
  startBlockFocus(state,task.id,10*60000,'ratio',at('14:00'),day,null,day,'uninterrupted');
  startPause(state,at('14:04'));
  assert.equal(focusSpentOnTask(task,state.history,at('14:07'),day,state.timer),10*60000);
  assert.equal(focusSpentOnTask(task,state.history,at('14:07'),'2026-12-14',state.timer),20*60000);
});

test('a commitment cutoff stops focus at the travel buffer, even with overtime and after a pause',()=>{
  const at=time=>+new Date('2026-12-15T'+time),state=freshState();
  state.focusOvertime=true;
  startPause(state,at('14:00'));
  const next={start:at('14:30'),title:'Class',event:{id:'class',bufferBefore:10}};
  const preview=timerCommitmentOverrun(state.timer,next,5);
  assert.equal(preview.cutoff,at('14:20'));
  assert.equal(preview.end,at('14:25'));
  assert.ok(stopTimerAtCommitment(state,preview.cutoff,at('14:03')));
  assert.equal(timerCommitmentOverrun(state.timer,next,5),null);
  startPause(state,at('14:05'));
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  startPause(restored,at('14:12'));
  const {sessions}=recoverTimer(restored,at('14:20'));
  assert.equal(sessions[0].focusMs,13*60000);
  assert.equal(sessions[0].finishedAt,at('14:20'));
  assert.equal(restored.timer.status,'idle');
});

test('a commitment cutoff can stop an automatic Calendar break without changing the booking',()=>{
  const day='2026-12-15',at=time=>+new Date(day+'T'+time),state=freshState();
  state.tasks=[{id:'lab',text:'Lab',date:day,time:'14:00',estimate:60,repeat:'none',done:false}];
  startBlockFocus(state,'lab',60*60000,'ratio',at('14:00'),day,null,day,'standard');
  const preview=timerCommitmentOverrun(state.timer,{start:at('15:00'),title:'Class'},5);
  assert.equal(preview.end,at('15:00'));
  assert.ok(stopTimerAtCommitment(state,preview.cutoff,at('14:10')));
  const {sessions}=recoverTimer(state,at('14:55'));
  assert.deepEqual(sessions.map(session=>[session.mode,session.finishedAt]),[
    ['focus',at('14:50')],['break',at('14:55')]
  ]);
  assert.equal(sessions[1].breakMs,5*60000);
  assert.equal(state.tasks[0].estimate,60);
  assert.equal(state.timer.status,'idle');
});

test('a booked batch completes linked tasks while retaining one running timer through reload',()=>{
  const day='2026-12-13',now=+new Date(day+'T14:00'),minute=60000,state=freshState();
  const batch=createTaskBatch({title:'Quick tasks',date:day,time:'14:00',minutes:25,taskIds:['first','second','first','batch']},'batch');
  state.tasks=[{id:'first',text:'Reply to email',done:false},{id:'second',text:'Print notes',done:false},batch];
  assert.deepEqual(batch.batchTaskIds,['first','second']);
  assert.equal(batch.bookingRhythm,'uninterrupted');
  startBlockFocus(state,batch.id,25*minute,'ratio',now,day,null,day,batch.bookingRhythm);
  const timerId=state.timer.id,endAt=state.timer.endAt;
  assert.ok(setTaskBatchItem(state,batch.id,'first',true,now+5*minute));
  assert.equal(batch.done,false);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  const restoredBatch=restored.tasks[2];
  assert.deepEqual(restoredBatch.batchTaskIds,['first','second']);
  const backup=readBackup(JSON.stringify(createBackup(state,{getItem:()=>null},[]))).state;
  assert.deepEqual(backup.tasks.find(task=>task.id===batch.id).batchTaskIds,['first','second']);
  const undo=setTaskBatchItem(restored,batch.id,'second',true,now+10*minute);
  assert.equal(restoredBatch.done,true);
  assert.deepEqual(restored.taskActivity.map(item=>item.taskId),['first','second']);
  assert.equal(restored.timer.id,timerId);
  assert.equal(restored.timer.endAt,endAt);
  assert.equal(restored.history.length,0);
  assert.equal(undo(restored),true);
  assert.equal(restoredBatch.done,false);
  assert.equal(restored.tasks[1].done,false);
  assert.equal(undo.redo(restored),true);
  assert.equal(restoredBatch.done,true);
});

test('a running batch retains its order and set-aside items through reload and its next phase',()=>{
  const day='2026-12-13',now=+new Date(day+'T14:00'),minute=60000,state=freshState();
  const batch=createTaskBatch({title:'Quick tasks',date:day,time:'14:00',minutes:60,taskIds:['first','second']},'batch');
  state.tasks=[{id:'first',text:'First',done:false},{id:'second',text:'Second',done:false},batch];
  assert.equal(moveTaskBatchItem(state,batch,'second',-1),null);
  startBlockFocus(state,batch.id,60*minute,'ratio',now,day,null,day,'standard');
  const {id,endAt}=state.timer;
  const undo=moveTaskBatchItem(state,batch,'second',-1);
  state.timer.batchDeferredIds=['second','other','second'];
  assert.deepEqual(batch.batchTaskIds,['second','first']);
  assert.equal(state.timer.id,id);
  assert.equal(state.timer.endAt,endAt);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.deepEqual(restored.timer.batchDeferredIds,['second']);
  settle(restored,endAt);
  assert.equal(restored.timer.mode,'break');
  assert.deepEqual(restored.timer.batchDeferredIds,['second']);
  settle(restored,now+60*minute);
  assert.equal(restored.timer.batchDeferredIds,undefined);
  assert.deepEqual(restored.tasks[2].batchTaskIds,['second','first']);
  assert.equal(restored.tasks[1].done,false);
  assert.ok(undo(restored));
  assert.deepEqual(restored.tasks[2].batchTaskIds,['first','second']);
});

test('a single rebooked item leaves the original checklist and planned time in Calendar',()=>{
  const day='2026-12-13',now=+new Date(day+'T14:00'),state=freshState();
  const booking={title:'Quick tasks',date:day,time:'14:00',minutes:25};
  const original=createTaskBatch({...booking,taskIds:['done','carry','open']},'original');
  const followUp=createTaskBatch({...booking,time:'16:00',minutes:10,taskIds:['carry'],sourceBatch:original},'follow-up');
  assert.equal(createTaskBatch({...booking,taskIds:['carry']},'new'),null);
  assert.deepEqual(followUp.batchTaskIds,['carry']);
  original.batchClosedChecklist=[
    {id:'done',title:'Already done',done:true,carried:false},
    {id:'carry',title:'Work to carry',done:false,carried:true},
    {id:'open',title:'Keep open',done:false,carried:false}
  ];
  state.tasks=[
    {id:'done',text:'Already done',done:true},
    {id:'carry',text:'Work to carry',done:false},
    {id:'open',text:'Keep open',done:false},
    original,followUp
  ];
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  const saved=restored.tasks.find(task=>task.id==='original');
  assert.ok(setTaskBatchItem(restored,'follow-up','carry',true,now+120*60000));
  assert.equal(setTaskBatchItem(restored,'original','open',true,now),null);
  assert.deepEqual(saved.batchClosedChecklist,original.batchClosedChecklist);
  assert.equal(saved.time,'14:00');
  assert.equal(saved.estimate,25);
  assert.deepEqual(calendarBlockProgress(saved,null,day,new Map(),now),{status:'closed',focusMs:0});
  assert.equal(calendarBlockIsVisible({task:saved,occurrence:day},false,()=>false),true);
  assert.equal(focusTaskQueue(restored.tasks,new Date(now)).some(task=>task.id==='original'),false);
});

test('carryover subtracts logged time and other bookings, excluding the booking being moved',()=>{
  const day='2026-12-13',tomorrow='2026-12-14',now=new Date(day+'T14:00'),minute=60000;
  const task={id:'lab',text:'Lab report',date:day,time:'15:00',estimate:90,repeat:'none',
    blocks:[{id:'tomorrow',date:tomorrow,time:'17:00',minutes:20}]};
  const history=[{id:'initial',mode:'focus',taskId:task.id,outcome:'partial',focusMs:25*minute,
    day,finishedAt:+new Date(day+'T13:30'),nextHandoff:{resumeLocation:'Page 8',resumeNote:'Check the units'}}];
  const replacing={taskId:task.id,blockId:null,occurrence:day};
  assert.deepEqual(carryoverTaskBudget(task,history,now,null,replacing),{
    estimateMs:90*minute,loggedMs:25*minute,bookedMs:20*minute,remainingMs:65*minute,minutes:45
  });
  assert.equal(carryoverTaskBudget(task,[{...history[0],focusMs:75*minute}],now,null,replacing).minutes,0);
  assert.equal(carryoverTaskBudget({...task,estimate:null},history,now,null,replacing).minutes,null);
  assert.equal(carryoverTaskHandoff(task,history,now,null).resumeNote,'Check the units');
  assert.equal(carryoverTaskHandoff({...task,resumeNote:'Check the diagram'},history,now,null).resumeNote,'Check the diagram');
});

test('follow-up books only the chosen remaining time, saves a handoff, and can be undone',()=>{
  const day='2026-12-12',now=new Date(day+'T14:00'),m=60000,state=freshState();
  const task={id:'course',text:'Homework',date:day,time:'13:00',estimate:90,repeat:'none',done:false,
    occurrenceMinutes:{[day]:25},blocks:[{id:'covered',date:day,time:'17:00',minutes:20}]};
  const session={id:'done-for-now',taskId:task.id,mode:'focus',outcome:'completed',focusMs:25*m,day,
    finishedAt:+new Date(day+'T13:25'),completionDay:day};
  state.tasks=[task];state.history=[session];
  assert.equal(focusFollowUpBudget(task,state.history,session,now).minutes,45);
  const values={date:day,time:'15:30',minutes:25,location:'Problem 3b',note:'Check the sign on the boundary term'};
  const {block,undo}=scheduleFocusFollowUp(state,task,session,values,now);
  assert.equal(block.minutes,25);
  assert.equal(task.estimate,90);
  assert.equal(task.time,'13:00');
  assert.equal(task.done,false);
  assert.equal(task.resumeLocation,'Problem 3b');
  assert.equal(state.history[0].followUp,'rescheduled');
  assert.equal(state.history[0].nextHandoff.resumeNote,values.note);
  assert.equal(pendingTaskCompletion(state),null);
  assert.equal(scheduleFocusFollowUp(state,task,state.history[0],values,now),null);
  assert.equal(undo(state),true);
  assert.deepEqual(task.blocks,[{id:'covered',date:day,time:'17:00',minutes:20}]);
  assert.equal(state.history[0].completionDay,day);
});

test('a later booking for a recurring follow-up stays tied to the original occurrence',()=>{
  const day='2026-12-12',tomorrow='2026-12-13',now=new Date(day+'T14:00'),state=freshState();
  const task={id:'reading',text:'Reading',date:day,time:'10:00',repeat:'daily',done:false};
  const session={id:'stopped',taskId:task.id,mode:'focus',outcome:'skipped',focusMs:5*60000,
    remainingMs:12*60000,day,finishedAt:+now,calendarBlock:{occurrence:day,blockId:null}};
  state.tasks=[task];state.history=[session];
  assert.equal(focusFollowUpBudget(task,state.history,session,now).minutes,12);
  const result=scheduleFocusFollowUp(state,task,session,{date:tomorrow,time:'09:00',minutes:12,location:'Page 43',note:''},now);
  assert.equal(result.block.taskDay,day);
  assert.equal(result.block.date,tomorrow);
});

test('paired tasks credit both bookings without counting elapsed time twice',()=>{
  let state=freshState();
  const day='2026-12-07',minute=60000,start=+new Date(day+'T13:00'),at=offset=>start+offset*minute;
  state.tasks=[{id:'one',text:'Watch lecture',done:false},{id:'two',text:'Draft notes',done:false,projectId:'course'}];
  startPause(state,at(0),'one');
  state.timer.calendarBlock={occurrence:day,blockId:'primary'};
  assert.equal(setPairedFocusTask(state.timer,{id:'two',title:'Draft notes',projectId:'course',occurrence:day,blockId:'secondary'},at(5)),true);
  startPause(state,at(8));
  state=loadState({getItem:()=>JSON.stringify(state)});
  startPause(state,at(10));
  assert.equal(setPairedFocusTask(state.timer,null,at(12)),true);
  record(state,'completed',at(15),{early:true});
  const totals=calendarFocusTotals(state.history,state.tasks);
  assert.equal(totals.get(calendarFocusKey('one',day,'primary')),13*minute);
  assert.equal(totals.get(calendarFocusKey('two',day,'secondary')),5*minute);
  const date=new Date(start),sessions=actualScheduleSessions(state.history,null,at(15));
  assert.deepEqual(actualScheduleTotals(replayBlocks(sessions,date),date),{focus:13*minute,break:0});
  assert.deepEqual(actualScheduleTotals(replayBlocks(sessions,date,'course'),date),{focus:5*minute,break:0});
});

test('finishing the first paired task preserves its booking and resumes solo work on the second occurrence',()=>{
  let state=freshState();
  const day='2026-12-09',priorDay='2026-12-08',minute=60000,at=offset=>+new Date(day+'T13:00')+offset*minute;
  const first={id:'first',text:'Lecture',date:day,done:false};
  const second={id:'second',text:'Notes',date:priorDay,repeat:'daily',done:false};
  state.tasks=[first,second];
  startBlockFocus(state,first.id,90*minute,true,at(0),day,'lecture');
  const {id,endAt}=state.timer;
  assert.ok(setPairedFocusTask(state.timer,{id:second.id,title:second.text,occurrence:day,taskDay:priorDay,blockId:'notes'},at(5)));
  startPause(state,at(10));
  assert.ok(finishPairedFocusTask(state.timer,first,at(12)));
  state=loadState({getItem:()=>JSON.stringify(state)});
  assert.equal(state.timer.id,id);
  assert.equal(state.timer.status,'paused');
  assert.equal(state.timer.remaining,endAt-at(10));
  assert.equal(state.timer.block,undefined);
  startPause(state,at(15));
  const session=settle(state,state.timer.endAt);
  const [replay]=actualScheduleSessions([session],null,session.finishedAt);
  assert.deepEqual(replay.segments.map(({taskId,pairedTask,at:start,end})=>[taskId,pairedTask?.id,start,end]),[
    [first.id,undefined,at(0),at(5)],[first.id,second.id,at(5),at(10)],[second.id,undefined,at(15),session.finishedAt]
  ]);
  assert.equal(replay.events.find(event=>event.action==='pair-finish').at,at(12));
  assert.equal(replay.events.find(event=>event.action==='pair-finish').finishedTask,first.text);
  const totals=calendarFocusTotals(state.history,state.tasks);
  assert.equal(totals.get(calendarFocusKey(first.id,day,'lecture')),10*minute);
  assert.equal(totals.get(calendarFocusKey(second.id,day,'notes')),5*minute+session.finishedAt-at(15));
  assert.equal(pendingTaskCompletion(state)?.task.id,second.id);
  assert.equal(session.completionDay,priorDay);
});

test('Actual time records breaks across midnight while leaving paused minutes untracked',()=>{
  let state=freshState();
  const minute=60000,start=+new Date(2026,11,7,23,58),at=offset=>start+offset*minute;
  taskFinishBreak(state,25);
  startPause(state,at(0));
  startPause(state,at(1));
  startPause(state,at(3));
  assert.equal(actualScheduleSessions(state.history,state.timer,at(4))[0].breakMs,2*minute);
  const done=settle(state,at(7));
  assert.equal(done.breakMs,5*minute);
  assert.equal(done.focusMs,0);
  state=loadState({getItem:()=>JSON.stringify(state)});
  const sessions=actualScheduleSessions(state.history,state.timer,at(7));
  const first=new Date(at(0)),next=new Date(at(7));
  assert.deepEqual(sessions[0].events.map(({action})=>action),['start','pause','resume','finish']);
  assert.deepEqual(actualScheduleTotals(replayBlocks(sessions,first),first),{focus:0,break:minute});
  assert.deepEqual(actualScheduleTotals(replayBlocks(sessions,next),next),{focus:0,break:4*minute});
  assert.deepEqual(replayBlocks(sessions,next,'inbox'),[]);
  assert.deepEqual(replaySessions(state.history,state.timer,at(7)),[]);
});

test('paired handoffs preserve a prior solo handoff and survive recording and backup independently',()=>{
  let state=freshState();
  const start=+new Date(2026,11,9,13),at=minutes=>start+minutes*60000;
  const first={id:'first',text:'Lecture',done:false},second={id:'second',text:'Notes',done:false};
  state.tasks=[first,second];
  startPause(state,start,first.id);
  Object.assign(state.timer,saveSessionHandoff(state.timer,first,{resumeLocation:'Lecture paused at 31:20'}));
  assert.ok(setPairedFocusTask(state.timer,{id:second.id,title:second.text,occurrence:'2026-12-09'},at(3)));
  Object.assign(state.timer,saveSessionHandoff(state.timer,second,{resumeNote:'Finish the diagram'}));
  state=loadState({getItem:()=>JSON.stringify(state)});
  assert.ok(finishPairedFocusTask(state.timer,first,at(5)));
  const session=record(state,'completed',at(8),{early:true});
  const backup=readBackup(JSON.stringify(createBackup(state,{getItem:()=>null},[])));
  const saved=backup.state.history.find(item=>item.id===session.id);
  assert.deepEqual(sessionTaskHandoffs(saved).map(({taskId,handoff})=>[taskId,handoff.resumeLocation,handoff.resumeNote]),[
    [first.id,'Lecture paused at 31:20',''],[second.id,'','Finish the diagram']
  ]);
  const cleared={...saved,...saveSessionHandoff(saved,first,null)};
  assert.deepEqual(sessionTaskHandoffs(cleared).map(item=>item.taskId),[second.id]);
});

test('Journal reflects the selected day’s actual focus once and keeps both task handoffs',()=>{
  const state=freshState(),day='2026-12-09';
  const start=+new Date('2026-12-08T23:56'),at=mins=>start+mins*60000;
  const first={id:'first',text:'Lecture'},second={id:'second',text:'Notes'};
  state.tasks=[first,second];
  startPause(state,start,first.id);
  assert.ok(setPairedFocusTask(state.timer,{id:second.id,title:second.text},at(2)));
  startPause(state,at(5));
  startPause(state,at(8));
  Object.assign(state.timer,saveSessionHandoff(state.timer,first,{resumeLocation:'31:20'}));
  Object.assign(state.timer,saveSessionHandoff(state.timer,second,{resumeNote:'Finish the diagram'}));
  record(state,'completed',at(11),{early:true});
  const [session]=journalWorkSessions(state.history,day);
  assert.equal(session.duration,4*60000);
  assert.equal(session.title,'Lecture + Notes');
  assert.match(journalWorkReflection(session),/Time worked: 4 min/);
  assert.match(journalWorkReflection(session),/Handoff for Lecture:\nStopping point: 31:20/);
  assert.match(journalWorkReflection(session),/Handoff for Notes:\nNext step: Finish the diagram/);
  assert.equal(journalWorkSessions(state.history,'2026-12-10').length,0);
});

test('replay preserves pauses and task switches after reload and ends at the actual early stop',()=>{
  let state=freshState();
  const start=+new Date(2026,10,13,23,55),at=minute=>start+minute*60000;
  const taskA={id:'a',text:'Review',done:false,projectId:'course'};
  const taskB={id:'b',text:'Practice',done:false};
  state.tasks=[taskA,taskB];
  startPause(state,at(0),'a');
  startPause(state,at(2));
  replayTaskSwitch(state.timer,taskB,at(4));
  state=loadState({getItem:()=>JSON.stringify(state)});
  startPause(state,at(6));
  const recorded=record(state,'completed',at(10),{early:true});
  const [session]=replaySessions(state.history,state.timer,at(10));
  assert.equal(recorded.focusMs,6*60000);
  assert.deepEqual(session.events.map(event=>event.action),['start','pause','switch','resume','early']);
  assert.deepEqual(session.segments.map(({taskId,at,end})=>[taskId,(at-start)/60000,(end-start)/60000]),
    [['a',0,2],['b',6,10]]);
  assert.deepEqual(replayBlocks([session],new Date(at(8)),'inbox').map(({start,end})=>[start,end]),[[1,5]]);
  assert.equal(replayBlocks([session],new Date(at(8)),'course').length,0);
});

test('a session settled after inactivity closes replay at its countdown deadline',()=>{
  const state=freshState(),start=Date.now();
  startPause(state,start);
  const end=state.timer.endAt;
  const recorded=settle(state,end+50000);
  assert.equal(recorded.replay.at(-1).at,end);
  assert.equal(recorded.replay.at(-1).action,'finish');
  const [legacy]=replaySessions([{mode:'focus',focusMs:60000,finishedAt:end}],state.timer,end);
  assert.equal(legacy.estimated,true);
  assert.equal(legacy.segments[0].at,end-60000);
});

test('exam plans and handoffs survive an existing-format backup',()=>{
  const state=freshState(),date='2026-11-13';
  const exam=examPlan({id:'exam',title:'Midterm',date,
    topics:[{id:'topic',title:'Proofs',confidence:3}],
    practice:[{id:'good',title:'Mock exam',date,score:16,maximum:20},{id:'bad',title:'Invalid',date,score:50,maximum:20}],
    result:{takenOn:date,score:'92%',reflection:'Practice timed proofs.'}});
  state.projects=[{id:'course',name:'Algebra',exams:[exam]}];
  state.tasks=[{id:'a',text:'Review',done:false,resumeLocation:'Proof 4',resumeNote:'Check the base case',resumeResource:'https://example.org/proofs'}];
  const restored=readBackup(JSON.stringify(createBackup(state,{getItem:()=>null},[]))).state;
  assert.deepEqual(restored.projects[0].exams,[exam]);
  assert.equal(exam.practice.length,1);
  assert.equal(restored.tasks[0].resumeLocation,'Proof 4');
  assert.equal(restored.tasks[0].resumeResource,'https://example.org/proofs');
  assert.equal(handoffLink('javascript:alert(1)'),'');
});

test('project timeline splits actual time at task switches and keeps the saved handoffs',()=>{
  let state=freshState();
  const a={id:'a',text:'Review',done:false,projectId:'course',resumeNote:'Start at problem 4'};
  const b={id:'b',text:'Practice',done:false,projectId:'course'};
  state.tasks=[a,b];
  const start=Date.now(), at=minutes=>start+minutes*60000;
  state.timer.goal='Finish problem 4';
  startPause(state,at(0),a.id);
  startPause(state,at(2));
  replayTaskSwitch(state.timer,b,at(3));
  startPause(state,at(4));
  state.timer.nextHandoff={resumeLocation:'Problem 5'};
  state.timer.handoffTaskId=b.id;
  state=loadState({getItem:()=>JSON.stringify(state)});
  const session=record(state,'completed',at(7),{early:true});
  session.review={result:'reached',next:'Check the result'};
  const [review,practice]=projectSessionTimeline(state.history,'course',state.tasks);
  assert.equal(review.entries[0].ms,120000);
  assert.equal(review.entries[0].goal,'Finish problem 4');
  assert.equal(review.entries[0].startHandoff.resumeNote,'Start at problem 4');
  assert.equal(review.entries[0].review.result,'reached');
  assert.equal(practice.entries[0].ms,180000);
  assert.equal(practice.entries[0].nextHandoff.resumeLocation,'Problem 5');
  assert.equal(practice.entries[0].goal,undefined);
});

test('a timed mistake retry has a stable link after reload and backup, and break ideas fit the available time',()=>{
  let state=freshState();
  const now=Date.now();
  state.projects=[{id:'course',name:'Algebra',exams:[{id:'exam',title:'Exam',topics:[{id:'topic',title:'Proofs'}]}]}];
  state.mistakes=[{id:'mistake',examId:'exam',topicId:'topic',mistake:'Proof gap',correction:'Check the base case.',createdAt:now,retries:[]}];
  state.timer.mistakeId='mistake';
  state.breakIdeas=[{id:'short',minutes:2,text:'Get water'},{id:'mid',minutes:5,text:'Walk'},{id:'long',minutes:10,text:'Make tea'}];
  startPause(state,now,null);
  state=loadState({getItem:()=>JSON.stringify(state)});
  const session=record(state,'completed',now+2000,{early:true});
  assert.equal(session.mistakeId,'mistake');
  assert.equal(session.projectId,'course');
  session.mistakeResult=false;
  state.mistakes[0].retries.push({at:now+2000,passed:false,sessionId:session.id});
  const restored=readBackup(JSON.stringify(createBackup(state,{getItem:()=>null},[]))).state;
  assert.equal(restored.mistakes[0].retries[0].sessionId,session.id);
  assert.equal(projectSessionTimeline(restored.history,'course',[])[0].entries[0].retry,'Still stuck');
  assert.deepEqual(breakIdeasThatFit(restored.breakIdeas,5*60000).map(idea=>idea.id),['mid']);
  assert.deepEqual(breakIdeasThatFit(restored.breakIdeas,5*60000-1).map(idea=>idea.id),['short']);
  assert.deepEqual(breakIdeasThatFit(restored.breakIdeas,60000),[]);
});

test('a setup session restores its first step and ends on time with the subtask still open',()=>{
  const state=freshState(),step={id:'rubric',text:'List the required sections',done:false};
  const task={id:'assignment',text:'Lab report',done:false,estimate:120,subtasks:[step]};
  state.tasks=[task];
  state.focusOvertime=true;
  const start=+new Date(2026,11,1,18),minute=60000;
  assert.equal(startTaskTiming(state,task.id,10,step.id),true);
  startPause(state,start,task.id);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.equal(restored.timer.taskPlan.setupStepId,step.id);
  assert.equal(restored.timer.startHandoff.resumeNote,step.text);
  assert.equal(restored.timer.endAt,start+10*minute);
  const session=settle(restored,start+10*minute);
  assert.equal(session.taskId,task.id);
  assert.equal(session.focusMs,10*minute);
  assert.equal(restored.timer.mode,'break');
  assert.equal(restored.timer.total,2*minute);
  assert.equal(restored.timer.taskPlan.setupStepId,undefined);
  assert.deepEqual(restored.tasks[0].subtasks,[step]);
  assert.equal(restored.tasks[0].estimate,120);
});

test('selected tasks over an hour keep both halves and a proportional final break through reload',()=>{
  const state=freshState(),task={id:'long',text:'Exam review',done:false};
  state.tasks=[task];const start=+new Date(2026,10,15,17),minute=60000;
  assert.equal(startTaskTiming(state,task.id,91),true);
  assert.equal(state.timer.total,45.5*minute);
  startPause(state,start,task.id);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  const deadline=restored.timer.endAt;
  settle(restored,deadline);
  assert.equal(restored.timer.taskPlan.stage,'interval');
  assert.equal(restored.timer.total,9.1*minute);
  startPause(restored,deadline);
  settle(restored,restored.timer.endAt);
  assert.equal(restored.timer.taskPlan.stage,'second');
  assert.equal(restored.timer.total,45.5*minute);
  startPause(restored,deadline+10*minute,task.id);
  settle(restored,restored.timer.endAt);
  assert.equal(restored.timer.total,18.2*minute);
  assert.equal(restored.timer.taskPlan.stage,'final');
  assert.equal(task.done,false);
  taskFinishBreak(state,50);
  assert.equal(state.timer.total,10*minute);
});

test('overtime starts at the original deadline and stays distinct in calendar replay after refresh',()=>{
  const state=freshState(),start=Date.now();
  state.focusOvertime=true;
  startPause(state,start);
  const deadline=state.timer.endAt;
  assert.equal(settle(state,deadline+42000),null);
  assert.equal(state.timer.status,'overtime');
  assert.equal(state.history.length,0);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.equal(overtimeElapsed(restored.timer,deadline+60000),60000);
  const completed=finishOvertime(restored,deadline+60000);
  assert.equal(completed.focusMs,26*60000);
  assert.equal(completed.overtimeMs,60000);
  assert.deepEqual(replaySessions(restored.history,restored.timer,deadline+60000)[0].segments.map(item=>[item.action,item.end-item.at]),
    [['start',25*60000],['overtime',60000]]);
  assert.equal(restored.timer.mode,'break');
});

test('soundtracks preserve valid Spotify and YouTube entries across backup',()=>{
  const state=freshState();
  state.soundtracks=loadSoundtracks([
    {id:'1',name:'  Deep work ',source:'spotify',link:'https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO'},
    {id:'2',name:'Review',source:'youtube',link:'https://youtu.be/M7lc1UVf-VE'},
    {id:'3',name:'Invalid',source:'youtube',link:'https://example.org'}
  ]);
  const {state:restored}=readBackup(JSON.stringify(createBackup(state,{getItem:()=>null},[])));
  assert.deepEqual(restored.soundtracks.map(item=>item.name),['Deep work','Review']);
});
