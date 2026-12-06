import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cleanTaskCopy,focusPlanWork,importTodoistProject,likelyTaskMatches,matchesPlannerQuery,nextTaskDate,quickTask,taskCompletionDate,taskTitleShorthand} from '../dist/planner-data.js';
import {calendarBlocks,focusTaskQueue} from '../dist/calendar.js';
import {completeTask,dayKey,freshState,loadState,recordTaskCompletion,settle,skipPhase,startPause,taskStatus} from '../dist/state.js';
import {deadlinePace,estimateAccuracy,estimateReportDays,courseEstimateAccuracy,courseEstimateCsv,reportCsv,reportEvents,reportExportFilename,reportMetrics} from '../dist/planner-report.js';
import {blockingScheduleUndo,captureCalendarChange,captureTaskChange,restoreActiveTask,restoreDeletedTask,undoEventTime,undoSlot} from '../dist/task-undo.js';
import {markWaitingTaskReady,waitingForRecord} from '../dist/task-readiness.js';

test('task shorthand adds priority and description without treating notes as scheduling commands',()=>{
  const now=new Date('2026-12-06T12:00:00');
  const task=quickTask('** Review chapter ** tomorrow at 4pm for 45m ***Ask about @rubric p3 at 8am***',{},[],now);
  assert.deepEqual([task.text,task.date,task.time,task.estimate,task.priorityLevel,task.description,task.labels],
    ['Review chapter','2026-12-07','16:00',45,1,'Ask about @rubric p3 at 8am',[]]);
  assert.deepEqual(taskTitleShorthand('** File report ***First*** ***Second***','Existing description'),
    {text:'File report',important:true,description:'Existing description\n\nFirst\n\nSecond'});
  assert.deepEqual(taskTitleShorthand('Calculate 5 ** 2 and ***unfinished'),
    {text:'Calculate 5 ** 2 and ***unfinished',important:false,description:''});
  assert.equal(quickTask('***Only a note***',{},[],now),null);
});

test('completion targets the selected recurring occurrence or the next valid date',()=>{
  const date=key=>new Date(key+'T12:00:00');
  const task={repeat:'weekly',date:'2026-12-04',excludedDays:['2026-12-11'],completedOn:'2026-12-04'};
  assert.equal(dayKey(taskCompletionDate(task,date('2026-12-04'))),'2026-12-04');
  assert.equal(dayKey(taskCompletionDate(task,date('2026-12-05'))),'2026-12-18');
  assert.equal(dayKey(taskCompletionDate({repeat:'none'},date('2026-12-05'))),'2026-12-05');
});

test('today’s plan keeps the pinned focus order and identifies overdue, untimed, and held work',()=>{
  const today='2026-12-05',date=new Date(today+'T12:00:00');
  const tasks=[
    {id:'booked',date:today,time:'09:00',deadline:'2026-12-03',repeat:'none',estimate:30},
    {id:'free',repeat:'none'},
    {id:'past',date:'2026-12-02',time:'11:00',repeat:'none',blocks:[{id:'next',date:'2026-12-06',time:'09:00',minutes:30}]},
    {id:'waiting',repeat:'none',deadline:'2026-12-04',waitingFor:{subject:'Feedback'}},
    {id:'later',date:'2026-12-06',time:'14:00',repeat:'none'},
    {id:'done',date:today,time:'10:00',repeat:'none',done:true}
  ];
  const result=focusPlanWork(tasks,focusTaskQueue(tasks,date,['free']),calendarBlocks(tasks,date),date);
  const ids=entries=>entries.map(({task})=>task.id);
  assert.deepEqual(ids(result.order),['free','booked','past']);
  assert.deepEqual(ids(result.unscheduled),['free','waiting']);
  assert.deepEqual(ids(result.overdue),['past','booked','waiting']);
  assert.deepEqual(ids(result.other),['waiting','later']);
  assert.equal(result.order[1].todayStart,540);
});

test('clean copies keep task setup, reset progress, and include only selected extras',()=>{
  const original={
    id:'source',text:'Lab report',description:'Use the assignment rubric',projectId:'physics',sectionId:'reports',
    estimate:45,cautiousEstimate:60,minimumUsefulMinutes:15,energy:'moderate',priorityLevel:2,calendarColor:'plum',
    subtasks:[{id:'first',text:'Analysis',done:true,points:12.5},{id:'last',text:'References',done:false,points:0}],
    labels:['lab'],reference:{text:'Compare both measurements',image:''},resumeResource:'https://example.org/rubric',
    journalEntryIds:['journal1'],resumeLocation:'Page 6',resumeNote:'Work from the second table',
    done:true,completedOn:'2026-12-02',completions:['2026-12-02'],comments:[{id:'comment',text:'Old progress'}],
    date:'2026-12-02',time:'13:00',deadline:'2026-12-05',repeat:'weekly',
    blocks:[{id:'booking',date:'2026-12-02',pinned:true}],occurrenceTimes:{'2026-12-02':'15:00'},
    pinnedOccurrences:['2026-12-02'],prerequisiteIds:['prep'],snoozedUntil:'2026-12-09',waitingFor:{subject:'Feedback'}
  };
  let next=0;
  const copy=cleanTaskCopy(original,{title:' Lab report II ',subtasks:true,labels:false,references:true},()=>`new-${++next}`);
  assert.deepEqual([copy.id,copy.text,copy.projectId,copy.sectionId,copy.estimate,copy.cautiousEstimate,copy.priorityLevel],
    ['new-1','Lab report II','physics','reports',45,60,2]);
  assert.deepEqual(copy.subtasks,[
    {id:'new-2',text:'Analysis',done:false,points:12.5},{id:'new-3',text:'References',done:false,points:0}
  ]);
  assert.deepEqual([copy.done,copy.completedOn,copy.completions,copy.comments,copy.date,copy.time,copy.deadline,copy.repeat,copy.blocks],
    [false,'',[],[],'','','','none',[]]);
  assert.equal(copy.occurrenceTimes,undefined);
  assert.equal(copy.pinnedOccurrences,undefined);
  assert.deepEqual(copy.prerequisiteIds,[]);
  assert.equal(copy.waitingFor,undefined);
  assert.equal(copy.resumeLocation,'');
  assert.equal(copy.resumeNote,'');
  assert.deepEqual(copy.labels,[]);
  assert.deepEqual(copy.journalEntryIds,['journal1']);
  assert.deepEqual(copy.reference,original.reference);
  assert.notEqual(copy.reference,original.reference);
  assert.equal(copy.resumeResource,original.resumeResource);
  assert.equal(original.subtasks[0].done,true);
  const noReferences=cleanTaskCopy(original,{title:'Labels only',subtasks:false,labels:true,references:false},()=>`new-${++next}`);
  assert.deepEqual(noReferences.labels,['lab']);
  assert.deepEqual(noReferences.subtasks,[]);
  assert.equal(noReferences.reference,undefined);
  assert.equal(noReferences.journalEntryIds,undefined);
  assert.equal(noReferences.resumeResource,'');
});

test('task capture matches titles and small typos inside one project while keeping numbered work distinct',()=>{
  const tasks=[
    {id:'exact',text:'Review chapter 4',projectId:'course'},
    {id:'typo',text:'Review chpater 4 notes',projectId:'course'},
    {id:'other',text:'Review chapter 5',projectId:'course'},
    {id:'done',text:'Review chapter 4',projectId:'course',done:true},
    {id:'different-project',text:'Review chapter 4',projectId:'second'},
    {id:'context',text:'Lab report',projectId:'course'},
    {id:'inbox',text:'Review chapter 4'}
  ];
  const ids=draft=>likelyTaskMatches(tasks,draft).map(task=>task.id);
  assert.deepEqual(ids({text:'review CHAPTER 4!',projectId:'course'}),['exact','typo']);
  assert.deepEqual(ids({text:'Review chapter 4'}),['inbox']);
  assert.deepEqual(ids({text:'Add the citation',projectId:'course',contextTaskId:'context'}),['context']);
});

test('clearing a waiting hold preserves dependencies and can be undone after reloading the task',()=>{
  const hold=waitingForRecord({subject:'Professor reply',followUp:'2026-12-01',decisionOn:'2026-12-02',fallback:'Use dataset B'});
  const state=freshState(),task={id:'report',text:'Lab report',done:false,waitingFor:hold,prerequisiteIds:['analysis']};
  state.tasks=[task];
  assert.equal(markWaitingTaskReady(task,()=>false),null);
  assert.deepEqual(task.waitingFor,hold);
  const undo=markWaitingTaskReady(task,()=>true);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.equal(restored.tasks[0].waitingFor,undefined);
  assert.equal(undo(restored),true);
  assert.deepEqual(restored.tasks[0].waitingFor,hold);
  assert.deepEqual(restored.tasks[0].prerequisiteIds,['analysis']);
  assert.equal(undo.redo(restored),true);
  assert.equal(restored.tasks[0].waitingFor,undefined);
});

test('Quick Add creates a timed project task that shows in the shared calendar and saved filters',()=>{
  const now=new Date(2026,10,8), tomorrow=new Date(2026,10,9);
  const projects=[{id:'studio',name:'Studio work'}];
  const task=quickTask('Review drawings tomorrow at 4pm for 45m p2 %review #"Studio work" {2026-11-10}',{},projects,now);
  assert.equal(task.text,'Review drawings');
  assert.equal(task.deadline,'2026-11-10');
  assert.deepEqual(calendarBlocks([task],tomorrow).map(block=>[block.start,block.end]),[[960,1005]]);
  assert.equal(matchesPlannerQuery(task,'tomorrow & #"Studio work" & p2 & %review',projects,now),true);
  assert.equal(matchesPlannerQuery(task,'p1 | !%review',projects,now),false);
});

test('completing one recurrence preserves older completions and exposes the next occurrence after reload',()=>{
  const jan31=new Date(2026,0,31), feb28=new Date(2026,1,28);
  const task=quickTask('Review budget every month',{},[],jan31);
  completeTask(task,true,jan31);
  assert.equal(nextTaskDate(task,jan31),'2026-02-28');
  completeTask(task,true,feb28);
  const state=freshState(); state.tasks.push(task);
  const [saved]=loadState({getItem:()=>JSON.stringify(state)}).tasks;
  assert.equal(taskStatus(saved,jan31),'done');
  assert.equal(taskStatus(saved,feb28),'done');
  assert.equal(nextTaskDate(saved,feb28),'2026-03-31');
  completeTask(saved,false,jan31);
  assert.equal(taskStatus(saved,jan31),'todo');
  assert.equal(taskStatus(saved,feb28),'done');
});

test('Todoist CSV import preserves quoted content and keeps unrecognized schedules in task descriptions',()=>{
  const csv='TYPE,CONTENT,DESCRIPTION,PRIORITY,INDENT,DATE,DURATION\r\nsection,Reading,,,,,\r\ntask,"Read, review",Notes,1,1,2026-11-09 16:00,45\r\ntask,Chapter 1,,,2,,\r\nnote,"Bring the ""old"" copy",,,,,\r\ntask,Visit library,,,1,every last working day,';
  const {project,tasks,unmappedDates}=importTodoistProject(csv,'Course',new Date(2026,10,8));
  assert.equal(tasks[0].sectionId,project.sections[0].id);
  assert.equal(tasks[0].text,'Read, review');
  assert.equal(tasks[0].estimate,45);
  assert.equal(tasks[0].subtasks[0].text,'Chapter 1');
  assert.equal(tasks[0].comments[0].text,'Bring the "old" copy');
  assert.equal(tasks[0].time,'16:00');
  assert.match(tasks[1].description,/every last working day/);
  assert.equal(unmappedDates,1);
  assert.throws(()=>importTodoistProject('random,file\nA,B','Course'),/TYPE and CONTENT/);
});

test('reporting records a recurring completion on the actual completion day and can reopen it',()=>{
  const occurrence=new Date(2026,10,7);
  const now=new Date(2026,10,8,10);
  const state=freshState();
  const repeating=quickTask('Review budget every day',{projectId:'studio'},[],occurrence);
  const legacy=quickTask('Read notes',{},[],occurrence);
  completeTask(legacy,true,occurrence);
  state.tasks.push(repeating,legacy);
  recordTaskCompletion(state,repeating,true,occurrence,now.getTime());
  repeating.projectId='';
  const saved=loadState({getItem:()=>JSON.stringify(state)});
  const events=reportEvents(saved,{period:'1',project:'studio'},now);
  assert.deepEqual(events.map(event=>[event.day,event.text,event.at]),[['2026-11-08','Review budget',now.getTime()]]);
  assert.equal(reportEvents(saved).length,2);
  assert.equal(reportEvents(saved,{project:'inbox'})[0].at,null);
  recordTaskCompletion(saved,saved.tasks[0],false,occurrence,now.getTime());
  assert.equal(reportEvents(saved).length,1);
});

test('focus metrics keep project attribution after reload and exclude skips from focus minutes',()=>{
  const now=new Date(2026,10,8,10);
  const state=freshState();
  const task=quickTask('Review drawings',{projectId:'studio'},[],now);
  state.tasks.push(task);
  state.activeTask=task.id;
  startPause(state,now.getTime());
  task.projectId='';
  const saved=loadState({getItem:()=>JSON.stringify(state)});
  settle(saved,now.getTime()+25*60000);
  startPause(saved,now.getTime()+25*60000);
  settle(saved,now.getTime()+30*60000);
  saved.tasks[0].projectId='studio';
  startPause(saved,now.getTime()+30*60000);
  skipPhase(saved,now.getTime()+31*60000);
  const events=reportEvents(saved,{project:'studio',period:'1'},now);
  assert.deepEqual(events.map(event=>[event.type,event.text]),[['skipped','Review drawings'],['focus','Review drawings']]);
  assert.deepEqual(reportMetrics(events).total,{task:0,focus:1,skipped:1,ms:25*60000,days:1,average:25*60000,rate:0.5});
  assert.match(reportCsv(events,()=> 'Studio, "Design"'),/"Review drawings","Studio, ""Design""","25"/);
});
test('estimate accuracy assigns completed focus to separate occurrences and flags repeated overruns',()=>{
  const state=freshState();
  const task=quickTask('Review notes every day',{projectId:'study'},[],new Date(2026,10,8));
  task.estimate=20;
  state.tasks.push(task);
  for(let day=8;day<=10;day++){
    const date=new Date(2026,10,day,10);
    state.history.push({id:`focus-${day}`,mode:'focus',outcome:'completed',taskId:task.id,projectId:'study',finishedAt:date.getTime(),focusMs:(day===10?15:30)*60000});
    state.history.push({id:`skip-${day}`,mode:'focus',outcome:'skipped',taskId:task.id,finishedAt:date.getTime(),focusMs:25*60000});
    recordTaskCompletion(state,task,true,date,date.getTime()+1);
  }
  task.estimate=90;
  const [row]=estimateAccuracy(state,{project:'study'},new Date(2026,10,10));
  assert.equal(row.estimatedMs,60*60000);
  assert.equal(row.actualMs,75*60000);
  assert.equal(row.over,2);
  assert.equal(row.samples,3);
  assert.equal(row.consistent,true);
  task.projectId='different';
  const [course]=courseEstimateAccuracy(state,{project:'study',period:'1'},new Date(2026,10,10));
  assert.deepEqual(course,{projectId:'study',samples:1,estimatedMs:20*60000,actualMs:15*60000,
    differenceMs:-5*60000,averageDifferenceMs:-5*60000});
  assert.match(courseEstimateCsv([course],()=> 'Calculus'),/"Calculus","1","20","15","-5","-5"/);
  assert.deepEqual(estimateReportDays(state,{project:'study',period:'1'},new Date(2026,10,10)),['2026-11-10']);
  assert.deepEqual(deadlinePace(state,{projectId:'study'},new Date(2026,10,10,14)),{factor:1.5,count:3,scope:'project'});
  assert.deepEqual(deadlinePace(state,{projectId:'study'},new Date(2026,11,12)),{factor:1,count:0,scope:null});
});

test('report CSV filenames use inclusive dates or the actual span of all dated rows',()=>{
  const now=new Date(2027,0,3,14),days=['2026-10-10','','2027-01-01','2026-09-20'];
  assert.equal(reportExportFilename('activity','7',days,now),'yin-and-yang-activity-2026-12-28-to-2027-01-03.csv');
  assert.equal(reportExportFilename('estimates','1',[],now),'yin-and-yang-estimates-2027-01-03.csv');
  assert.equal(reportExportFilename('course-estimates','all',days,now),'yin-and-yang-course-estimates-2026-09-20-to-2027-01-01.csv');
  assert.equal(reportExportFilename('activity','all',[''],now),'yin-and-yang-activity-all-dates.csv');
});

test('course estimates rank total and per-task overruns separately',()=>{
  const state=freshState(),now=new Date(2026,10,23,14),minute=60000;
  const complete=(projectId,estimate,actual)=>{
    const taskId='task-'+state.taskActivity.length;
    state.taskActivity.push({id:taskId+':once',taskId,text:taskId,projectId,at:+now,estimate});
    state.history.push({id:taskId,taskId,mode:'focus',outcome:'completed',finishedAt:+now-1,focusMs:actual*minute});
  };
  for(let index=0;index<8;index++)complete('calculus',20,index===0?30:20);
  complete('physics',20,28);
  complete('biology',200,195);
  const totals=courseEstimateAccuracy(state,{},now);
  const average=courseEstimateAccuracy(state,{courseSort:'average'},now);
  assert.deepEqual(totals.map(row=>row.projectId),['calculus','physics','biology']);
  assert.deepEqual(average.map(row=>row.projectId),['physics','calculus','biology']);
  assert.equal(totals[0].samples,8);
  assert.equal(totals[0].differenceMs,10*minute);
  assert.equal(totals[0].averageDifferenceMs,1.25*minute);
  const csv=courseEstimateCsv(totals,id=>id);
  assert.match(csv,/"Average difference per completed task \(min\)"/);
  assert.match(csv,/"calculus","8","160","170","10","1.3"/);
});

test('undo restores a task completion, a move, or a deleted task without replacing unrelated edits',()=>{
  const state=freshState();
  const date=new Date(2026,10,8);
  const task=quickTask('Review notes',{},[],date);
  state.tasks.push(task);
  const undoComplete=recordTaskCompletion(state,task,true,date,date.getTime());
  assert.equal(undoComplete(state),true);
  assert.equal(state.taskActivity.length,0);
  assert.equal(task.done,false);
  assert.equal(undoComplete.redo(state),true);
  assert.equal(state.taskActivity.length,1);
  assert.equal(task.done,true);
  assert.equal(undoComplete(state),true);
  const finishMove=captureTaskChange(task,['date','projectId']);
  task.date='2026-11-09';
  const undoMove=finishMove();
  task.text='Revised title';
  assert.equal(undoMove(state),true);
  assert.equal(task.date,'');
  assert.equal(task.text,'Revised title');
  assert.equal(undoMove.redo(state),true);
  assert.equal(task.date,'2026-11-09');
  task.date='2026-11-10';
  assert.equal(undoMove(state),false);
  assert.equal(task.date,'2026-11-10');
  const undoDelete=restoreDeletedTask(state.tasks.pop(),0);
  assert.equal(undoDelete(state),true);
  assert.equal(state.tasks[0].text,'Revised title');
  assert.equal(undoDelete(state),false);
});
test('recent undo finds the first required newer move without changing live tasks',()=>{
  const task={id:'report',date:'2026-11-09',time:'09:00'};
  const other={id:'reading',date:'2026-11-09',time:'08:00'};
  const state={tasks:[task,other],calendarEvents:[]};
  const edit=(record,fields,values)=>{
    const finish=captureTaskChange(record,fields);
    Object.assign(record,values);
    return {undo:finish()};
  };
  const first=edit(task,['time'],{time:'10:00'});
  const second=edit(task,['time'],{time:'11:00'});
  const third=edit(task,['time'],{time:'12:00'});
  third.undo=restoreActiveTask(third.undo,task.id,null);
  const laterDate=edit(task,['date'],{date:'2026-11-10'});
  const unrelated=edit(other,['time'],{time:'14:00'});
  const recent=[unrelated,laterDate,third,second,first];
  assert.equal(blockingScheduleUndo(state,first,recent),third);
  assert.equal(task.time,'12:00');
  assert.equal(other.time,'14:00');
  assert.equal(blockingScheduleUndo(state,first,[unrelated,laterDate,first]),null);
  third.undo(state);
  assert.equal(blockingScheduleUndo(state,first,[unrelated,laterDate,second,first]),second);
  task.time='13:00';
  assert.equal(blockingScheduleUndo(state,first,[unrelated,laterDate,second,first]),null);
});

test('undo snapshots keep the former placement and each deleted task block',()=>{
  const task={id:'lab',text:'Lab report',date:'2026-12-02',time:'09:00',estimate:45,
    blocks:[{id:'extra',date:'2026-12-03',time:'23:45',minutes:30}]};
  const finish=captureTaskChange(task,['date','time']);
  task.date='2026-12-04';task.time='11:00';
  const move=finish();
  assert.equal(move.details[0].before.text,undoSlot('2026-12-02',540,45));
  assert.equal(move.details[0].after.text,undoSlot('2026-12-04',660,45));
  const deletion=restoreDeletedTask(task,0);
  assert.equal(deletion.details[0].after,'Task deleted');
  assert.equal(deletion.details[1].before,undoSlot('2026-12-03',1425,30));
  assert.match(deletion.details[1].before,/12:15 AM.*Fri/);
  assert.equal(undoEventTime({day:'2026-12-02',endDay:'2026-12-03'}).endsWith('All day'),true);
});

test('grouped calendar undo previews every item and applies atomically if a record changed',()=>{
  const before={tasks:[{id:'a',text:'Study',date:'2026-12-02',time:'09:00'},{id:'b',text:'Independent',date:'2026-12-02'}],
    calendarEvents:[{id:'event',title:'Lab',start:1000000,end:2000000}]};
  const after={tasks:[{...before.tasks[0],time:'10:00'},before.tasks[1]],calendarEvents:[{...before.calendarEvents[0],start:3000000,end:4000000}]};
  const undo=captureCalendarChange(before,after);
  assert.deepEqual(undo.details.map(item=>item.title),['Study','Lab']);
  const draft=structuredClone(after),independent=draft.tasks[1];
  draft.calendarEvents[0].title='Changed since move';
  assert.equal(undo(draft),false);
  assert.equal(draft.tasks[0].time,'10:00');
  draft.calendarEvents[0].title='Lab';
  assert.equal(undo(draft),true);
  assert.equal(draft.tasks[1],independent);
  assert.deepEqual(JSON.parse(JSON.stringify(draft)),before);
});
