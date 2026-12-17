import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseCalendarImport,previewCalendarImport} from '../dist/calendar-import.js';
import {calendarBlocks,allDayEvents,calendarEventOccurrences,calendarTaskBlock} from '../dist/calendar.js';
import {summarizeWeek,weeklyActualTime,weeklyMissedDeadlines,weeklyPlannedTime,weeklyRhythmFinishRates,weeklyStudySummary,weeklyTaskTypeTime,weeklyVisualTimeline} from '../dist/weekly-planning.js';
import {actualDayEntries,actualOverlapPairs,distinctActualTime} from '../dist/actual-overlaps.js';
import {replayBlocks,replaySessions} from '../dist/focus-replay.js';
import {calendarCatalog,importFreshness} from '../dist/calendar-layers.js';
import {applyBackupRestore,createBackup,planBackupRestore,readBackup} from '../dist/backup.js';
import {loadWeeklyDecision,repairWeeklyDecision,reviewWeeklyDecision,weeklyDecisionChanges} from '../dist/weekly-review-decision.js';
import {createPrerequisiteForecast} from '../dist/prerequisite-forecast.js';
import {freshState,loadState} from '../dist/state.js';
import {loadGardenSchedule,scheduledAppearance} from '../dist/garden-appearance.js';
import {applyWeeklyEdit,pinDeferredSlot,previewFixedDeferredSlot,previewWeeklyEdit,splitDeferredStep,weeklyEditSuggestions} from '../dist/weekly-next-edits.js';
import {calendarMovesInReviewWeek,recordPlanChanges,snapshotPlan,taskMovesInReviewWeek} from '../dist/plan-history.js';

test('prerequisite forecast follows linked bookings through a chain and flags a tight exact deadline',()=>{
  const now=new Date('2026-12-17T09:00:00'),day='2026-12-17',state=freshState();
  const task=(id,extra)=>({id,text:id,done:false,repeat:'none',date:day,bookingRhythm:'uninterrupted',...extra});
  state.planningCooldown=0;
  state.tasks=[
    task('research',{time:'10:00',estimate:60}),
    task('outline',{time:'11:00',estimate:60,prerequisiteIds:['research']}),
    task('report',{estimate:60,deadline:day,deadlineTime:'12:40',prerequisiteIds:['outline']})
  ];
  const result=createPrerequisiteForecast(state,now)(state.tasks[2]);
  assert.equal(result.readyAt,+new Date(day+'T12:00:00'));
  assert.equal(result.room,40);
  assert.equal(result.risk,'short');
  assert.deepEqual(result.rows.map(row=>row.task.id),['outline','research']);
  state.tasks[2].deadlineTime='11:59';
  assert.equal(createPrerequisiteForecast(state,now)(state.tasks[2]).risk,'late');
  state.tasks[0].done=true;
  assert.deepEqual(createPrerequisiteForecast(state,now)(state.tasks[2]).rows.map(row=>row.task.id),['outline']);
});

test('prerequisite forecast does not assume overlapping or partly booked work will finish',()=>{
  const now=new Date('2026-12-17T09:00:00'),day='2026-12-17',state=freshState();
  state.tasks=[
    {id:'a',text:'A',estimate:50,date:day,time:'10:00',occurrenceMinutes:{[day]:60}},
    {id:'b',text:'B',estimate:25,date:day,time:'10:30',occurrenceMinutes:{[day]:30}},
    {id:'next',text:'Next',estimate:30,prerequisiteIds:['a','b']}
  ];
  let result=createPrerequisiteForecast(state,now)(state.tasks[2]);
  assert.equal(result.readyAt,null);
  assert.equal(result.overlap,true);
  state.tasks[1].time='11:00';
  state.tasks[0].estimate=65;
  result=createPrerequisiteForecast(state,now)(state.tasks[2]);
  assert.equal(result.readyAt,null);
  assert.equal(result.rows.find(row=>row.task.id==='a').missing,15);
  state.history=[{id:'focus',mode:'focus',outcome:'completed',taskId:'a',focusMs:15*60000,finishedAt:+now}];
  result=createPrerequisiteForecast(state,now)(state.tasks[2]);
  assert.equal(result.readyAt,+new Date(day+'T11:30:00'));
});

test('a saved weekly estimate survives Planner restore and is checked against new commitments',()=>{
  const state=freshState(),now=new Date('2026-12-05T14:00'),from='2026-12-07';
  state.tasks=[{id:'set',text:'Problem set',repeat:'daily',date:'2026-11-30',time:'10:00',estimate:30,done:false}];
  const draft=loadWeeklyDecision({id:'set',title:'Problem set',week:'2026-11-30',kind:'series',type:'task',change:'estimate',from,value:45});
  const initial=reviewWeeklyDecision(state,draft,now);
  assert.deepEqual(initial.warnings,[]);
  state.weeklyDecision={...draft,signature:initial.signature};
  const data=new Map();
  const storage={getItem:key=>data.get(key)||null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)};
  const backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['planner'])));
  const restored=loadState(storage);
  assert.deepEqual(restored.weeklyDecision,state.weeklyDecision);
  restored.calendarEvents.push({id:'class',title:'New class',start:+new Date(from+'T10:35:00'),end:+new Date(from+'T11:00:00')});
  const updated=reviewWeeklyDecision(restored,restored.weeklyDecision,now);
  assert.notEqual(updated.signature,initial.signature);
  assert.deepEqual(updated.warnings,['New class']);
  assert.deepEqual(weeklyDecisionChanges(restored.weeklyDecision,updated),[{label:'New conflict',detail:'New class',day:from}]);
  const repaired=repairWeeklyDecision(restored,restored.weeklyDecision,updated,now);
  assert.equal(repaired.startTime,'09:36');
  assert.equal(repaired.value,45);
  const check=reviewWeeklyDecision(restored,repaired,now);
  assert.deepEqual(check.warnings,[]);
  const undo=applyWeeklyEdit(restored,check.preview);
  assert.equal(calendarTaskBlock(restored.tasks[0],null,from).minutes,54);
  assert.equal(undo(restored),true);
  const later=new Date('2026-12-08T12:00');
  const expired=reviewWeeklyDecision(restored,restored.weeklyDecision,later);
  assert.ok(expired.error);
  const restarted=repairWeeklyDecision(restored,restored.weeklyDecision,expired,later);
  assert.equal(restarted.from,'2026-12-09');
  assert.deepEqual(reviewWeeklyDecision(restored,restarted,later).warnings,[]);
  assert.equal(restored.tasks[0].estimate,30);
});

test('saved fixed slots and first steps are checked against current constraints',()=>{
  const state=freshState(),now=new Date('2026-12-05T14:00'),day='2026-12-07';
  state.tasks=[{id:'lab',text:'Lab',date:day,time:'10:00',estimate:60,done:false,deadline:day,deadlineTime:'12:30'}];
  const draft={id:'lab',title:'Lab',week:'2026-11-30',kind:'fix',day,time:'12:00',minutes:60};
  const fixed=reviewWeeklyDecision(state,loadWeeklyDecision(draft),now);
  assert.ok(fixed.warnings.includes('This slot ends after the task deadline'));
  const repaired=repairWeeklyDecision(state,draft,fixed,now);
  assert.equal(repaired.time,'11:30');
  assert.equal(repaired.day,day);
  const saved={...draft,signature:fixed.signature};
  state.tasks[0].deadlineTime='12:15';
  assert.ok(weeklyDecisionChanges(saved,reviewWeeklyDecision(state,saved,now)).some(change=>change.label==='Deadline changed'));
  const split=loadWeeklyDecision({...draft,kind:'split',step:'Read the rubric',minutes:15});
  assert.ok(reviewWeeklyDecision(state,split,now).gap);
  state.tasks[0].estimate=10;
  assert.match(reviewWeeklyDecision(state,split,now).error,/shorter/);
  state.tasks[0].done=true;
  assert.match(reviewWeeklyDecision(state,split,now).error,/no longer open/);
});

test('rhythm finish rates count elapsed bookings once and attribute checkoffs to one block',()=>{
  const state=freshState(),now=new Date('2026-12-13T14:00'),m=60000;
  const task=(id,date,time,estimate,bookingRhythm)=>({id,text:id,date,time,estimate,bookingRhythm,repeat:'none',done:false});
  const checked=task('checked','2026-12-09','13:00',60,'standard');
  checked.done=true;
  checked.blocks=[{id:'missed',date:'2026-12-10',time:'13:00',minutes:60}];
  state.tasks=[
    task('previous-week','2026-12-06','23:45',30,'uninterrupted'),
    task('overnight','2026-12-08','23:45',30,'uninterrupted'),
    task('missed','2026-12-09','11:00',30,'uninterrupted'),
    checked,
    task('frequent','2026-12-12','10:00',60,'frequent'),
    task('longer','2026-12-12','13:00',60,'longer'),
    task('ongoing','2026-12-13','13:45',45,'frequent'),
    task('future','2026-12-13','15:00',30,'standard')
  ];
  const session=(id,occurrence,end,minutes)=>({id,taskId:id,mode:'focus',outcome:'completed',
    finishedAt:+new Date(end),focusMs:minutes*m,calendarBlock:{occurrence,blockId:null}});
  state.history=[
    session('overnight','2026-12-08','2026-12-09T00:15',30),
    session('frequent','2026-12-12','2026-12-12T10:50',50),
    session('longer','2026-12-12','2026-12-12T13:44',44)
  ];
  state.taskActivity=[{id:'checked:once',taskId:'checked',at:+new Date('2026-12-09T12:30'),
    bookedTime:{occurrence:'2026-12-09',blockId:null}}];
  assert.deepEqual(weeklyRhythmFinishRates(state,state.tasks,now,now),[
    {rhythm:'uninterrupted',samples:2,finished:1},
    {rhythm:'standard',samples:2,finished:1},
    {rhythm:'frequent',samples:1,finished:1},
    {rhythm:'longer',samples:1,finished:0}
  ]);
  assert.deepEqual(weeklyRhythmFinishRates(state,state.tasks,new Date('2026-11-29T14:00'),now).map(row=>row.samples),[0,0,0]);
});

test('rhythm comparisons combine task type and booked length without changing checkoff attribution',()=>{
  const state=freshState(),day='2026-12-11',now=new Date(day+'T16:00');
  const task=(id,type,time,estimate)=>({id,text:id,type,date:day,time,estimate,repeat:'none',done:false});
  const reading=task('reading','reading','09:00',20);
  reading.blocks=[{id:'shorter',date:day,time:'10:00',minutes:29},{id:'medium',date:day,time:'11:00',minutes:30}];
  state.tasks=[reading,task('assignment','assignment','11:00',59),task('untyped',undefined,'12:00',60)];
  state.taskActivity=[{id:'reading:once',taskId:'reading',at:+new Date(day+'T11:25'),bookedTime:{occurrence:day,blockId:'medium'}}];
  const standard=filters=>weeklyRhythmFinishRates(state,state.tasks,now,now,filters).find(row=>row.rhythm==='standard');
  assert.deepEqual(standard({type:'reading',length:'short'}),{rhythm:'standard',samples:2,finished:0});
  assert.deepEqual(standard({type:'reading',length:'medium'}),{rhythm:'standard',samples:1,finished:1});
  assert.deepEqual(standard({length:'medium'}),{rhythm:'standard',samples:2,finished:1});
  assert.deepEqual(standard({type:'',length:'long'}),{rhythm:'standard',samples:1,finished:0});
  assert.equal(standard({type:'reading',length:'long'}).samples,0);
});

test('missed deadline review restores the as-of schedule and clips focus at the end of the due date',()=>{
  const state=freshState(),day='2026-12-11',at=value=>+new Date(value),now=new Date('2026-12-13T14:00');
  const task={id:'lab',text:'Lab report',deadline:day,date:day,time:'23:30',estimate:60,repeat:'none',done:false,
    blocks:[{id:'prep',date:day,time:'14:00',minutes:25}]};
  const done={id:'done',text:'Completed on time',deadline:day,completedOn:day,done:true};
  state.tasks=[task,done];
  let before=snapshotPlan(state);
  task.blocks[0].date='2026-12-12';
  state.planHistory=recordPlanChanges([],before,snapshotPlan(state),at(day+'T13:00'),'Class ran late');
  before=snapshotPlan(state);
  task.time='15:00';task.date='2026-12-13';task.estimate=90;
  state.planHistory=recordPlanChanges(state.planHistory,before,snapshotPlan(state),at('2026-12-12T10:00'),'Resumed later');
  state.history=[{id:'night',taskId:'lab',mode:'focus',outcome:'completed',finishedAt:at('2026-12-12T00:10'),focusMs:30*60000}];
  const rows=weeklyMissedDeadlines(state,state.tasks,now,now);
  assert.deepEqual(rows.map(row=>row.task.id),['lab']);
  const [row]=rows;
  assert.equal(row.estimate,60*60000);
  assert.equal(row.booked,30*60000);
  assert.equal(row.focus,20*60000);
  assert.deepEqual(row.moves.map(move=>move.reason),['Class ran late']);
  assert.ok(row.moves[0].legs[0].after.start>=row.cutoff);
});

test('missed deadlines distinguish same-day checkoffs and totals on either side of the cutoff',()=>{
  const state=freshState(),day='2026-12-16',at=time=>+new Date(day+'T'+time),m=60000;
  const task={id:'lab',text:'Lab report',deadline:day,deadlineTime:'17:00',date:day,time:'16:40',estimate:45,repeat:'none',done:true,
    completedOn:day};
  state.tasks=[task,{...task,id:'exact',text:'Submitted exactly on time'}];
  state.taskActivity=[{taskId:'lab',at:at('17:08')},{taskId:'exact',at:at('17:00')}];
  state.history=[{id:'session',taskId:'lab',mode:'focus',outcome:'completed',finishedAt:at('17:05'),focusMs:15*m}];
  const rows=now=>weeklyMissedDeadlines(state,state.tasks,new Date(at(now)),at(now));
  assert.equal(rows('16:59').length,0);
  const [row]=rows('17:10');
  assert.deepEqual(rows('17:10').map(item=>item.task.id),['lab']);
  assert.equal(row.booked,20*m);
  assert.equal(row.focus,10*m);
  assert.equal(row.completedAt,at('17:08'));
});

test('Weekly Review counts repeated edits to one booking and includes landings outside the selected week',()=>{
  const state=freshState(),at=(day,time)=>+new Date(day+'T'+time);
  const now=new Date(at('2026-12-13','14:00'));
  const task={id:'lab',text:'Lab report',date:'2026-12-08',time:'11:00',estimate:45,repeat:'none'};
  const repeating={id:'reading',text:'Reading',date:'2026-12-07',time:'08:00',estimate:30,repeat:'daily'};
  state.tasks=[task,repeating];
  let before=snapshotPlan(state);
  task.date='2026-12-10';
  repeating.time='09:00';
  state.planHistory=recordPlanChanges([],before,snapshotPlan(state),at('2026-12-08','09:00'));
  before=snapshotPlan(state);
  task.date='2026-12-19';task.time='15:00';
  state.planHistory=recordPlanChanges(state.planHistory,before,snapshotPlan(state),at('2026-12-10','09:30'));
  const rows=taskMovesInReviewWeek(state,now,now);
  assert.deepEqual(rows.map(row=>row.id),['lab']);
  assert.deepEqual(rows[0].moves.map(move=>move.legs[0].after.start),[
    at('2026-12-10','11:00'),at('2026-12-19','15:00')
  ]);
});

test('Calendar move reasons survive reload and stay attached to the edit that supplied them',()=>{
  const state=freshState(),day='2026-12-13',at=time=>+new Date(day+'T'+time),now=new Date(at('14:00'));
  const task={id:'lab',text:'Lab report',date:day,time:'11:00',estimate:45,repeat:'none'};
  const event={id:'meeting',title:'Meeting',manual:true,start:at('12:00'),end:at('12:30')};
  const series={id:'office',title:'Office hours',manual:true,repeat:'weekly',start:at('13:00'),end:at('13:30')};
  state.tasks=[task];state.calendarEvents=[event,series];
  let before=snapshotPlan(state);
  task.time='15:00';event.start=at('16:00');event.end=at('16:30');
  state.planHistory=recordPlanChanges([],before,snapshotPlan(state),at('10:00'),'  Class ran late  ');
  before=snapshotPlan(state);
  task.time='17:00';
  state.planHistory=recordPlanChanges(state.planHistory,before,snapshotPlan(state),at('11:00'));
  before=snapshotPlan(state);
  series.start=+new Date('2026-12-15T13:00');series.end=+new Date('2026-12-15T13:30');
  state.planHistory=recordPlanChanges(state.planHistory,before,snapshotPlan(state),at('12:00'),'Moved office hours to Tuesday');
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  const moves=calendarMovesInReviewWeek(restored,now,now);
  assert.deepEqual(moves.map(({id,reason})=>[id,reason]),[
    ['office','Moved office hours to Tuesday'],['lab',undefined],['lab','Class ran late'],['meeting','Class ran late']
  ]);
  assert.equal(moves[0].legs[0].after.start,series.start);
  assert.deepEqual(taskMovesInReviewWeek(restored,now,now)[0].moves.map(move=>move.reason),['Class ran late',undefined]);
  assert.deepEqual(calendarMovesInReviewWeek(restored,new Date('2026-12-06T14:00'),now),[]);
  const current=snapshotPlan(restored);
  assert.equal(recordPlanChanges(restored.planHistory,current,current,at('13:00'),'Unused'),restored.planHistory);
});

test('Weekly Review fixes an existing booking and creates a separately estimated prerequisite with Undo',()=>{
  const state=freshState(),day='2026-12-14',now=new Date('2026-12-13T14:00');
  const task={id:'lab',text:'Lab report',date:day,time:'11:00',estimate:45,repeat:'none',prerequisiteIds:['materials']};
  state.tasks=[task];
  const preview=previewFixedDeferredSlot(state,task,{day,time:'13:30',minutes:35},now);
  assert.equal(preview.source.occurrence,day);
  const fixed=pinDeferredSlot(task,preview);
  assert.equal(fixed.blockId,null);
  assert.equal(calendarTaskBlock(task,null,day).pinned,true);
  assert.equal(calendarTaskBlock(task,null,day).minutes,35);
  assert.equal(fixed.undo(state),true);
  assert.equal(calendarTaskBlock(task,null,day).minutes,45);
  const {step,undo}=splitDeferredStep(state,task,'Outline the results',10);
  assert.equal(step.estimate,10);
  assert.deepEqual(task.prerequisiteIds,['materials',step.id]);
  assert.equal(undo(state),true);
  assert.deepEqual(state.tasks.map(row=>row.id),['lab']);
  assert.deepEqual(state.tasks[0].prerequisiteIds,['materials']);
});

test('Weekly Review previews repeat overruns and applies only to future unpinned task dates',()=>{
  const state=freshState(),now=new Date('2026-12-12T14:00'),m=60000;
  const task={id:'set',text:'Problem set',repeat:'daily',date:'2026-12-07',time:'10:00',estimate:30,pinnedOccurrences:['2026-12-14'],
    seriesSchedules:[{from:'2026-12-16',date:'2026-12-16',repeat:'daily',repeatEvery:2,time:'13:00',minutes:25}]};
  state.tasks=[task];
  for(const [day,minutes] of [['2026-12-08',43],['2026-12-09',47]]){
    const finish=+new Date(day+'T11:00');
    state.history.push({id:day,mode:'focus',outcome:'completed',taskId:'set',finishedAt:finish,focusMs:minutes*m,
      calendarBlock:{occurrence:day,blockId:null}});
    state.taskActivity.push({id:`set:${day}`,taskId:'set',text:task.text,estimate:30,at:finish});
  }
  const [suggestion]=weeklyEditSuggestions(state,now,now);
  assert.deepEqual([suggestion.proposed,suggestion.from,suggestion.samples],[45,'2026-12-15',2]);
  const plan=previewWeeklyEdit(state,suggestion,45,now);
  assert.deepEqual(plan.rows.map(({day,before,after})=>[day,before.minutes,after.minutes]),[['2026-12-15',30,54]]);
  const undo=applyWeeklyEdit(state,plan);
  assert.equal(calendarTaskBlock(task,null,'2026-12-09').minutes,30);
  assert.equal(calendarTaskBlock(task,null,'2026-12-14').minutes,30);
  assert.equal(calendarTaskBlock(task,null,'2026-12-15').minutes,54);
  assert.equal(calendarTaskBlock(task,null,'2026-12-16').minutes,25);
  assert.equal(undo(state),true);
  assert.equal(calendarTaskBlock(task,null,'2026-12-15').minutes,30);
});

test('repeated event moves suggest the landing time and show conflicts without changing past occurrences',()=>{
  const state=freshState(),now=new Date('2026-12-12T14:00'),at=(day,time)=>+new Date(day+'T'+time);
  state.calendarEvents=[{id:'review',manual:true,repeat:'weekly',title:'Lab meeting',start:at('2026-11-30','09:00'),end:at('2026-11-30','09:30')}];
  for(const day of ['2026-11-30','2026-12-07']){
    const before=snapshotPlan(state),series=state.calendarEvents[0];
    series.excludedDays=[...(series.excludedDays||[]),day];
    state.calendarEvents.push({id:day,manual:true,repeat:'none',title:series.title,
      planSeriesId:'review',planOccurrenceDay:day,start:at(day,'11:00'),end:at(day,'11:30')});
    state.planHistory=recordPlanChanges(state.planHistory,before,snapshotPlan(state),at(day,'08:00'));
  }
  state.calendarEvents.push({id:'course',title:'Class',manual:true,start:at('2026-12-14','11:15'),end:at('2026-12-14','12:00')});
  const [suggestion]=weeklyEditSuggestions(state,now,now);
  assert.deepEqual([suggestion.proposed,suggestion.from,suggestion.samples],['11:00','2026-12-14',2]);
  const preview=previewWeeklyEdit(state,suggestion,'11:00',now);
  assert.deepEqual(preview.rows[0].conflicts,['Class']);
  const undo=applyWeeklyEdit(state,preview,()=> 'next');
  const occurrences=day=>calendarEventOccurrences(state.calendarEvents,new Date(day+'T12:00')).filter(event=>
    event.title==='Lab meeting'&&event.start>=at(day,'00:00')&&event.start<at(day,'00:00')+86400000);
  assert.equal(occurrences('2026-12-07')[0].start,at('2026-12-07','11:00'));
  assert.equal(occurrences('2026-12-14')[0].start,at('2026-12-14','11:00'));
  assert.equal(undo(state),true);
  assert.equal(occurrences('2026-12-14')[0].start,at('2026-12-14','09:00'));
});

test('Weekly Review counts overlapping focus and activity once, even when marked intentional',()=>{
  const state=freshState(),day='2026-11-09',at=time=>+new Date(day+'T'+time),minute=60000;
  const date=new Date(at('14:00'));
  state.history=[
    {id:'first',mode:'focus',outcome:'completed',taskTitle:'Reading',finishedAt:at('11:00'),focusMs:60*minute},
    {id:'second',mode:'focus',outcome:'completed',taskTitle:'Practice',finishedAt:at('11:30'),focusMs:60*minute}
  ];
  state.actualActivities=[{id:'study',day,title:'Offline study',kind:'study',start:645,end:675}];
  const focusBlocks=actualDayEntries(replayBlocks(replaySessions(state.history),date),date);
  const entries=[...focusBlocks.map(block=>block.actualEntry),{id:'activity',from:at('10:45'),to:at('11:15')}];
  assert.equal(distinctActualTime(entries,2),45*minute);
  const pair=actualOverlapPairs(entries)[0];
  state.intentionalActualOverlaps=[pair.id];
  const saved=loadState({getItem:()=>JSON.stringify(state)});
  assert.equal(actualOverlapPairs(entries,saved.intentionalActualOverlaps)[0].intentional,true);
  assert.equal(weeklyActualTime(saved,date).actualMs,90*minute);
  assert.equal(weeklyActualTime(saved,date).focusMs,90*minute);
  saved.actualTimeTrims=[{id:focusBlocks[1].actualEntry.id,from:at('11:00'),to:at('11:15')}];
  const trimmed=loadState({getItem:()=>JSON.stringify(saved)});
  assert.equal(weeklyActualTime(trimmed,date).actualMs,75*minute);
  assert.equal(weeklyActualTime(trimmed,date).focusMs,75*minute);
  assert.equal(weeklyTaskTypeTime(trimmed,[],date)[0].actual,75*minute);
  assert.equal(trimmed.history[1].focusMs,60*minute);
});

test('overlaps detect exact clock minutes on both sides of midnight',()=>{
  const first=new Date(2026,10,9),next=new Date(2026,10,10),minute=60000;
  const midnight=+next;
  const history=[{id:'one',mode:'focus',finishedAt:midnight+15*minute,focusMs:30*minute},
    {id:'two',mode:'focus',finishedAt:midnight+10*minute,focusMs:20*minute}];
  const sessions=replaySessions(history);
  for(const day of [first,next]){
    const entries=actualDayEntries(replayBlocks(sessions,day),day).map(block=>block.actualEntry);
    assert.equal(distinctActualTime(entries,2),10*minute);
    assert.equal(actualOverlapPairs(entries).length,1);
  }
});

test('weekly planned time counts overlaps once and attributes focus segments, pauses and skips',()=>{
  const state=freshState(),day='2026-11-09',at=time=>+new Date(day+'T'+time),ms=60000;
  state.tasks=[
    {id:'a',text:'Reading',done:true,date:day,time:'09:00',estimate:60},
    {id:'b',text:'Lab',date:day,time:'09:30',estimate:60},
    {id:'later',text:'Later',date:day,time:'10:30',estimate:30}
  ];
  const click=(action,time,taskId,title)=>({action,at:at(time),taskId,title});
  state.history=[
    {id:'switch',mode:'focus',outcome:'completed',finishedAt:at('09:50'),replay:[
      click('start','08:55','a','Reading'),click('pause','09:20','a','Reading'),click('resume','09:30','a','Reading'),
      click('switch','09:35','x','Other work'),click('finish','09:50','x','Other work')]},
    {id:'legacy',mode:'focus',outcome:'skipped',finishedAt:at('10:10'),taskId:'b',taskTitle:'Lab',focusMs:10*ms}
  ];
  const plan=weeklyPlannedTime(state,state.tasks,new Date(at('10:15')),at('10:15'));
  assert.equal(plan.planned,75*ms);
  assert.deepEqual(plan.totals,{intended:35*ms,other:15*ms,unused:25*ms});
  assert.deepEqual(plan.intended.map(row=>[row.id,row.ms,row.estimated]),[['switch',25*ms,false],['legacy',10*ms,true]]);
  assert.deepEqual(plan.other[0].actual,['Other work']);
  assert.deepEqual(plan.unused.map(row=>row.ms),[10*ms,10*ms,5*ms]);
});

test('weekly planned time includes the spillover of a block that starts before the week',()=>{
  const state=freshState(),now=new Date('2026-11-09T01:00');
  state.tasks=[{id:'night',text:'Night reading',date:'2026-11-08',time:'23:30',estimate:60}];
  const plan=weeklyPlannedTime(state,state.tasks,now,+now);
  assert.equal(plan.totals.unused,1800000);
  assert.equal(new Date(plan.unused[0].from).getHours(),0);
});

test('weekly review plots dated milestones, focus overruns, and calendar gaps around buffers',()=>{
  const state=freshState(),day='2026-12-02',at=time=>+new Date(day+'T'+time);
  state.tasks=[
    {id:'reading',text:'Chapter review',date:day,time:'10:00',estimate:40,done:true,completedOn:day},
    {id:'sources',text:'Gather sources',done:true,completedOn:'2026-12-01'},
    {id:'undated',text:'Legacy completion',done:true}
  ];
  state.projects=[{id:'course',name:'Course',milestones:[
    {name:'Ready for exam',date:'2026-12-05',taskIds:['reading','sources']},
    {name:'Unknown finish date',taskIds:['undated']}
  ]}];
  state.calendarEvents=[
    {id:'lecture',title:'Lecture',start:at('12:00'),end:at('12:30'),bufferBefore:15,bufferAfter:20},
    {id:'travel',title:'Travel',day:'2026-12-03',endDay:'2026-12-04'}
  ];
  state.history=[
    {id:'reading-session',mode:'focus',taskId:'reading',finishedAt:at('11:00'),focusMs:50*60000},
    {id:'free-session',mode:'focus',finishedAt:at('13:30'),focusMs:20*60000}
  ];
  const week=weeklyVisualTimeline(state,state.tasks,new Date(at('14:00')),at('14:00'));
  assert.deepEqual([week.days.length,week.first,week.last],[7,'2026-11-30','2026-12-06']);
  const wednesday=week.days[2],thursday=week.days[3];
  assert.deepEqual(wednesday.planned.map(block=>[block.start,block.end]),[[600,640],[720,750]]);
  assert.deepEqual(wednesday.actual.map(block=>[block.session.id,block.overrun]),[['reading-session',20],['free-session',0]]);
  assert.deepEqual(wednesday.gaps,[
    {start:540,end:600},{start:640,end:705},{start:770,end:1020}
  ]);
  assert.equal(thursday.allDay[0].event.title,'Travel');
  assert.deepEqual(thursday.gaps,[]);
  assert.deepEqual(week.days.flatMap(item=>item.milestones.map(m=>[item.key,m.title])),[[day,'Ready for exam']]);
});

test('the weekly timeline carries a running overrun past midnight',()=>{
  const state=freshState(),now=new Date('2026-12-03T01:00');
  state.tasks=[{id:'read',text:'Read',date:'2026-12-02',time:'23:30',estimate:25}];
  state.history=[{id:'night',mode:'focus',taskId:'read',finishedAt:+new Date('2026-12-03T00:15'),focusMs:30*60000}];
  const {days}=weeklyVisualTimeline(state,state.tasks,now,+now);
  assert.deepEqual([days[2].actual[0].overrun,days[3].actual[0].overrun],[5,15]);
});

test('import preview matches moved events, honors explicit cancellations, and keeps old and unsupported entries',()=>{
  const now=new Date('2026-12-02T08:00'),source='Class.ics';
  const file=items=>['BEGIN:VCALENDAR','VERSION:2.0',...items.flatMap(fields=>['BEGIN:VEVENT',...fields,'END:VEVENT']),'END:VCALENDAR'].join('\n');
  const entry=(uid,time,title,extra=[])=>['UID:'+uid,'DTSTART:'+time,'SUMMARY:'+title,...extra];
  const initial=parseCalendarImport(file([
    entry('moved','20261203T090000','Lecture'),entry('gone','20261203T100000','Canceled class'),
    entry('omitted','20261204T090000','Missing'),entry('old','20261130T090000','Past'),
    entry('unsupported','20261205T090000','Unsupported')
  ]),now);
  const saved=previewCalendarImport([],initial,source,now).events;
  const lecture=saved.find(event=>event.importUid==='moved');
  lecture.bufferBefore=10;
  const next=parseCalendarImport(file([
    entry('moved','20261203T110000','Lecture'),['UID:gone','STATUS:CANCELLED'],
    entry('new','20261204T100000','New lab'),
    entry('unsupported','20261205T090000','Unsupported',['RRULE:FREQ=YEARLY'])
  ]),now);
  const preview=previewCalendarImport(saved,next,source,now);
  assert.deepEqual(preview.added.map(item=>item.title),['New lab']);
  assert.deepEqual(preview.changed.map(({before,after})=>[before.id,after.id,after.bufferBefore]),[[lecture.id,lecture.id,10]]);
  assert.deepEqual(preview.canceled.map(({event,explicit})=>[event.title,explicit]),[['Canceled class',true],['Missing',false]]);
  assert.deepEqual(previewCalendarImport(saved,next,source,now,true).canceled.map(({event})=>event.title),['Canceled class']);
  assert.equal(preview.events.some(event=>event.title==='Past'),true);
  assert.equal(preview.events.some(event=>event.title==='Unsupported'),true);
  const state=freshState();state.calendarImports=[{id:source,importedAt:+now}];
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.equal(calendarCatalog([],[],restored.calendarImports)[0].importedAt,+now);
  assert.equal(importFreshness(+now,+now+14*86400000).stale,true);
});

test('iCalendar import expands weekly classes across DST, skips exclusions, and keeps all-day dates',()=>{
  const file=[
    'BEGIN:VCALENDAR','VERSION:2.0','BEGIN:VEVENT','UID:class',
    'DTSTART;TZID=America/New_York:20261026T090000','DTEND;TZID=America/New_York:20261026T100000',
    'RRULE:FREQ=WEEKLY;COUNT=4','EXDATE;TZID=America/New_York:20261109T090000',
    'SUMMARY:Materials\\, Lab','END:VEVENT',
    'BEGIN:VEVENT','UID:break','DTSTART;VALUE=DATE:20261109','DTEND;VALUE=DATE:20261111',
    'SUMMARY:Campus closure','END:VEVENT',
    'BEGIN:VEVENT','UID:unsupported','DTSTART:20261109T120000Z','RRULE:FREQ=MONTHLY;BYDAY=2MO',
    'SUMMARY:Unsupported repeat','END:VEVENT','END:VCALENDAR'
  ].join('\r\n');
  const result=parseCalendarImport(file,new Date(2026,10,9));
  assert.equal(result.skipped,1);
  assert.deepEqual(result.events.filter(event=>event.start).map(event=>[event.title,new Date(event.start).toISOString()]),[
    ['Materials, Lab','2026-10-26T13:00:00.000Z'],['Materials, Lab','2026-11-02T14:00:00.000Z'],['Materials, Lab','2026-11-16T14:00:00.000Z']
  ]);
  assert.equal(allDayEvents(result.events,new Date(2026,10,10)).length,1);
  assert.equal(allDayEvents(result.events,new Date(2026,10,11)).length,0);
});

test('workload adds overlapping study blocks but counts overlapping commitments only once',()=>{
  const day=new Date(2026,10,9);
  const state=freshState();
  state.tasks=[
    {id:'read',text:'Read',repeat:'none',done:false,date:'2026-11-09',time:'09:00',estimate:60},
    {id:'lab',text:'Lab',repeat:'none',done:false,date:'2026-11-09',time:'09:30',estimate:60},
    {id:'earlier',text:'Earlier',repeat:'none',done:false,date:'2026-11-08'},
    {id:'next',text:'Next',repeat:'none',done:false,date:'2026-11-17'}
  ];
  const at=hour=>new Date(2026,10,9,hour).getTime();
  state.calendarEvents=[{id:'one',title:'One',start:at(9),end:at(11)},{id:'two',title:'Two',start:at(10),end:at(12)}];
  const saved=loadState({getItem:()=>JSON.stringify(state)});
  const result=summarizeWeek(saved,saved.tasks,day);
  assert.equal(result.timeline[0].planned,120);
  assert.equal(result.timeline[0].busy,180);
  assert.equal(result.carried[0].id,'earlier');
  assert.equal(result.next[0].task.id,'next');
  assert.equal(calendarBlocks(saved.tasks,day,saved.calendarEvents).filter(block=>block.event).length,2);
});

test('the printable week includes its focus, completed tasks, and latest saved next steps',()=>{
  const day='2026-11-10',at=+new Date(day+'T11:00'),state=freshState();
  state.tasks=[{id:'read',text:'Reading',done:true,repeat:'none',completedOn:day,projectId:'new-course'},
    {id:'other-read',text:'Reading',done:false,repeat:'none',projectId:'physics'},
    {id:'lab',text:'Lab notes',done:false,repeat:'none',date:'2026-11-17'}];
  state.history=[
    {id:'focus',taskId:'read',taskTitle:'Reading',mode:'focus',outcome:'completed',day,finishedAt:at,focusMs:1500000,
      nextHandoff:{resumeNote:'Review the example'}},
    {id:'early',taskId:'read',taskTitle:'Reading',projectId:'calculus',mode:'focus',outcome:'skipped',day,finishedAt:at+60000,focusMs:60000,
      nextHandoff:{resumeLocation:'Page 42',resumeNote:'Try problem 4'}},
    {id:'switch',taskId:'read',taskTitle:'Reading',projectId:'calculus',mode:'focus',outcome:'skipped',day,
      finishedAt:at+120000,focusMs:60000,handoffTaskId:'other-read',nextHandoff:{resumeNote:'Review the lecture'}},
    {id:'later',taskId:'read',mode:'focus',outcome:'completed',day:'2026-11-17',finishedAt:at+604800000,focusMs:300000,
      nextHandoff:{resumeNote:'A later week'}}
  ];
  const week=summarizeWeek(state,state.tasks,new Date(at));
  const summary=weeklyStudySummary(state,week);
  assert.equal(summary.focusMs,1500000);
  assert.equal(summary.focusByDay.find(([key])=>key===day)[1],1500000);
  assert.deepEqual(summary.completed.map(task=>task.text),['Reading']);
  assert.deepEqual(summary.nextSteps,[
    {title:'Reading',projectId:'calculus',next:'Try problem 4',location:'Page 42'},
    {title:'Reading',projectId:'physics',next:'Review the lecture',location:''}
  ]);
  assert.deepEqual(summary.upcoming,[{title:'Lab notes',day:'2026-11-17'}]);
  const shared=weeklyStudySummary(state,week,{includeHandoffs:false});
  assert.deepEqual(shared,{...summary,nextSteps:[]});
  assert.equal(summary.focusByDay.length,7);
  const compact=weeklyStudySummary(state,week,{hideZeroFocus:true});
  assert.deepEqual(compact,{...summary,focusByDay:[[day,1500000]]});
});

test('daily Garden presets use the most recent local start time, including the prior night',()=>{
  const base=freshState().appearance;
  const schedule=loadGardenSchedule({enabled:true,presets:[
    {time:'21:30',season:'winter',lighting:'night'},
    {time:'08:00',season:'spring',lighting:'day'}
  ]});
  const overnight=scheduledAppearance(base,schedule,new Date(2026,10,9,5));
  assert.equal(overnight.lighting,'night');
  assert.equal(overnight.weatherSince,new Date(2026,10,8,21,30).getTime());
  assert.equal(scheduledAppearance(base,schedule,new Date(2026,10,9,8)).season,'spring');
  assert.equal(scheduledAppearance(base,{...schedule,enabled:false},new Date(2026,10,9,8)),base);
});
