import {test} from 'node:test';
import {customCalendarColor,eventColorAttributes,calendarCatalog,calendarSlotMinute,calendarTheme,eventCalendarColor,loadCalendars,visibleCalendarEvents,loadFavoriteTaskColors} from '../dist/calendar-layers.js';
import {scheduledRituals} from '../dist/daily-rituals.js';
import {loadSoundSettings,completionSounds} from '../dist/garden-audio.js';
import {loadSidebarLayout} from '../dist/sidebar-layout.js';
import {calendarAllDayTasks,calendarBlocks,calendarEventFromFields,calendarTaskBlock,focusTaskQueue} from '../dist/calendar.js';
import {captureCalendarDay,copyCalendarDay,loadDayTemplates,previewCalendarDay} from '../dist/calendar-day-templates.js';
import {loadProjectResources} from '../dist/project-planning.js';
import assert from 'node:assert/strict';
import {applyBackupRestore,applyProtectedBackupRestore,createBackup,loadRestorePoints,planBackupRestore,readBackup,rehearseBackup,restoreBackup,restorePreviousImport,saveRestorePoint} from '../dist/backup.js';
import {CAPTURE_PREFIX,readCaptures} from '../dist/capture.js';
import {CROCHET_KEY,crochetSessionBlocks,crochetTimerChange,loadCrochet,logCrochetTime} from '../dist/crochet.js';
import {JOURNAL_KEY,loadJournal} from '../dist/journal.js';
import {boardMapProjection,loadNoteAreas} from '../dist/notes-board.js';
import {annotationContext,editFinishedBook,manageShelfBook,mergeShelfBooks,readingForecast,readingShelf,saveLibraryBook,loadRecentReadingBooks,rememberRecentReadingBook} from '../dist/reading-shelf.js';
import {loadReadingPlan,readingDay,readingWeekPlan,readingCarryOffer,updatePageBookmark} from '../dist/reading-progress.js';
import {readingIndexKey,readingRoomLayout,updateReadingRoom} from '../dist/reading-rooms.js';
import {youtubeContent,youtubeLinks} from '../dist/youtube-embed.js';
import {dayKey,STORAGE_KEY,freshState,loadState,settle,startBlockFocus,loadTaskTypeCatalog,taskPriority,taskStatus,taskTypeDefinition} from '../dist/state.js';
import {weeklyTaskTypeTime} from '../dist/weekly-planning.js';
import {matchCommands} from '../dist/command-palette.js';
import {exportCalendar} from '../dist/calendar-export.js';
import {calendarReadingTarget,nextCalendarReadingTarget,readingTargetForBooking} from '../dist/calendar-reading.js';
import {protectedGap} from '../dist/availability.js';
import {parseCalendarImport} from '../dist/calendar-import.js';
import {loadSubscriptions,nextSubscriptionRenewal,subscriptionAlert,subscriptionLink} from '../dist/subscriptions.js';
import {earnGardenDetail,gardenComparison,gardenCourses,gardenRange,loadGardenGrowth} from '../dist/garden-growth.js';
import {pavilionFoundation} from '../dist/garden-ornaments.js';
import {gardenPieceOptions,gardenPropCategories,gardenPropTypes,gardenPropLimit,gardenPropsInOrder,moveGardenPropLayer,dropGardenPropLayer,gardenPropMoveBounds,duplicateGardenProps,loadGardenProps,defaultGardenDesign,gardenLandmarkKey,gardenViewport,loadGardenDesign,gardenActivityLayout,loadGardenActivityLayouts} from '../dist/garden-layout.js';
import {eveningCamera,renderLandscape,gardenGrowthMarkup,gardenLandmarkPositions} from '../dist/scenery.js';
import {gardenPropBounds,gardenScenery,gardenSceneryObject,snapGardenPoint,loadGardenArrangements,placeGardenArrangement} from '../dist/garden-layout.js';
import {activityRecord,actualActivityBlocks,actualActivityGap} from '../dist/actual-activities.js';
import {captureActualDay,loadActualDayDraft,previewActualDay} from '../dist/actual-day-draft.js';
import {attendanceBlocks,attendanceRecord} from '../dist/event-attendance.js';
import {sessionHandoff} from '../dist/session-handoff.js';

test('Journal passage links survive backup with their handoff and tomorrow pin',()=>{
  const state=freshState();
  const source={entryId:'recap',quote:'Recheck problem 4b.',offset:54};
  state.tasks=[{id:'practice',text:'Practice',done:false,resumeNote:source.quote,resumeJournal:source,journalEntryIds:['recap']}];
  state.tomorrowPin={day:'2026-12-11',taskId:'practice',journalAction:source};
  const storage={getItem:key=>key===JOURNAL_KEY?JSON.stringify([{id:'recap',title:'Day review',date:'2026-12-10',
    draft:true,digestDay:'2026-12-10',body:source.quote}]):null};
  const restored=readBackup(JSON.stringify(createBackup(state,storage,[])));
  assert.deepEqual(sessionHandoff(restored.state.tasks[0]).resumeJournal,source);
  assert.deepEqual(restored.state.tomorrowPin.journalAction,source);
  assert.equal(restored.journal[0].id,source.entryId);
  assert.equal(sessionHandoff({...restored.state.tasks[0],resumeNote:'A different next step'}).resumeJournal,undefined);
});

test('a skipped task survives reload without a completion, scheduled blocks, or a focus queue entry',()=>{
  const day='2026-12-10',date=new Date(day+'T12:00:00');
  const state=freshState();
  state.tasks=[
    {id:'optional',text:'Optional reading',done:false,skipped:true,date:day,time:'13:00',
      blocks:[{id:'extra',date:day,time:'14:00',minutes:30}]},
    {id:'errand',text:'Optional errand',done:false,skipped:true,deadline:day}
  ];
  state.activeTask='optional';
  const saved=loadState({getItem:()=>JSON.stringify(state)});
  assert.equal(taskStatus(saved.tasks[0],date),'skipped');
  assert.equal(saved.tasks[0].done,false);
  assert.equal(saved.activeTask,null);
  assert.deepEqual(focusTaskQueue(saved.tasks,date),[]);
  assert.deepEqual(calendarBlocks(saved.tasks,date),[]);
  assert.deepEqual(calendarAllDayTasks(saved.tasks,date,true),[]);
  assert.equal(calendarTaskBlock(saved.tasks[0],'extra',day),null);
  delete saved.tasks[0].skipped;
  assert.equal(calendarBlocks(saved.tasks,date).length,2);
});

test('task type defaults upgrade older catalogs and preserve explicit clearing',()=>{
  const old=[{id:'reading',label:'Read',color:'#548e8d'},{id:'exam',label:'Exam prep',color:'rose'}];
  const upgraded=loadTaskTypeCatalog(old);
  assert.equal(taskTypeDefinition('reading',upgraded).estimate,25);
  assert.equal(taskTypeDefinition('exam',upgraded).subtasks.length,3);
  const cleared=loadTaskTypeCatalog([{...old[0],estimate:null,subtasks:[]},{...old[1],estimate:75,subtasks:[' Practice ', 'Practice', 'Review']}]);
  const state=loadState({getItem:()=>JSON.stringify({...freshState(),taskTypeCatalog:cleared})});
  assert.equal(taskTypeDefinition('reading',state.taskTypeCatalog).estimate,null);
  assert.equal(taskTypeDefinition('exam',state.taskTypeCatalog).estimate,75);
  assert.deepEqual(taskTypeDefinition('exam',state.taskTypeCatalog).subtasks,['Practice','Review']);
});

test('weekly type report clips bookings and splits paired focus while preserving custom type order in backups',()=>{
  const state=freshState(),id='type:10000000-0000-4000-8000-000000000001',min=60000;
  const sunday='2026-12-06',monday='2026-12-07';
  const start=+new Date(sunday+'T23:50'),first=+new Date(monday+'T00:00');
  state.taskTypeCatalog=loadTaskTypeCatalog([{id,label:'Problem set',color:'#aa6677'}]);
  state.tasks=[
    {id:'problem',text:'Problem set',type:id,date:sunday,time:'23:50',estimate:20,done:false},
    {id:'reading',text:'Read chapter',type:'reading',date:monday,time:'13:00',estimate:30,done:false}
  ];
  state.history=[{id:'focus',mode:'focus',outcome:'completed',taskId:'problem',focusMs:20*min,finishedAt:first+10*min,replay:[
    {action:'start',at:start,taskId:'problem',title:'Problem set'},
    {action:'pair',at:first+2*min,taskId:'problem',title:'Problem set',pairedTask:{id:'reading',title:'Read chapter'}},
    {action:'finish',at:first+10*min,taskId:'problem',title:'Problem set'}
  ]}];
  const groups=weeklyTaskTypeTime(state,state.tasks,new Date(monday+'T12:00'),first+24*60*min);
  assert.deepEqual(groups.map(group=>[group.type.id,group.planned/min,group.actual/min]),[[id,10,6],['reading',30,4]]);
  assert.equal(groups[1].tasks[0].title,'Read chapter');
  const entries=new Map();
  const storage={getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value)};
  const backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['planner'])));
  const restored=loadState(storage);
  assert.equal(restored.taskTypeCatalog[0].id,id);
  assert.equal(restored.tasks[0].type,id);
});

test('attendance is per occurrence, clips at midnight, and restores with Calendar',()=>{
  const day='2026-12-08',next='2026-12-09';
  const at=(date,time)=>+new Date(date+'T'+time);
  const early=attendanceRecord({eventId:'class',day,title:'Lab',status:'early',
    plannedStart:at(day,'23:30'),plannedEnd:at(next,'01:00'),start:at(day,'23:45'),end:at(next,'00:30')});
  const missed=attendanceRecord({eventId:'class',day:next,title:'Lab',status:'missed',
    plannedStart:at(next,'23:30'),plannedEnd:at('2026-12-10','01:00')});
  assert.notEqual(early.id,missed.id);
  assert.equal(attendanceRecord({...early,end:early.plannedEnd}),null);
  const state=freshState(),entries=new Map();
  const storage={getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value)};
  state.eventAttendance=[early,missed];
  const backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['calendar'])));
  const restored=loadState(storage);
  assert.deepEqual(restored.eventAttendance,state.eventAttendance);
  assert.deepEqual(attendanceBlocks(restored.eventAttendance,new Date(day+'T12:00')).map(({start,end})=>[start,end]),[[1425,1440]]);
  assert.deepEqual(attendanceBlocks(restored.eventAttendance,new Date(next+'T12:00')).map(({start,end})=>[start,end]),[[0,30]]);
});

test('tomorrow draft uses actual timestamps and detects event buffers',()=>{
  const source='2026-12-08',target='2026-12-09',state=freshState();
  const today=new Date(source+'T12:00'),start=+new Date(source+'T13:00'),end=+new Date(source+'T13:25');
  state.tasks=[{id:'study',text:'Study',type:'study',date:source,time:'10:00',estimate:50,done:false}];
  state.history=[{id:'session',mode:'focus',outcome:'completed',taskId:'study',taskTitle:'Study',finishedAt:end,focusMs:end-start,
    replay:[{action:'start',at:start,taskId:'study',title:'Study'},{action:'finish',at:end,taskId:'study',title:'Study'}]}];
  state.calendarEvents=[{id:'class',title:'Class',start:+new Date(target+'T13:30'),end:+new Date(target+'T14:00'),bufferBefore:10}];
  const draft=loadActualDayDraft({source,target,rows:captureActualDay(state,today),selected:[0,0,9]});
  assert.deepEqual(draft.selected,[0]);
  assert.deepEqual(draft.rows.map(({start,minutes,type})=>[start,minutes,type]),[[780,25,'study']]);
  assert.deepEqual(previewActualDay(draft,state)[0].conflicts,['Class buffer']);
  const copy=copyCalendarDay(draft,target,draft.selected,state);
  assert.equal(copy.tasks[0].time,'13:00');
  assert.equal(copy.tasks[0].date,target);
  assert.equal(state.tasks.length,1);
  const loaded=loadState({getItem:()=>JSON.stringify({...state,actualTomorrowDraft:draft})});
  assert.deepEqual(loaded.actualTomorrowDraft,draft);
});

test('logged activities bound gaps and restore through Calendar backups',()=>{
  const day='2026-12-08',state=freshState(),entries=new Map();
  const storage={getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value)};
  const activity=activityRecord({id:'walk',title:'Walk to class',day,start:510,end:540,kind:'commute'});
  assert.equal(activityRecord({...activity,end:510}),null);
  assert.equal(activityRecord({...activity,day:'2026-02-30'}),null);
  state.actualActivities=[activity];
  const backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['calendar'])));
  const restored=loadState(storage);
  assert.deepEqual(restored.actualActivities,[activity]);
  const blocks=[...actualActivityBlocks(restored.actualActivities,day),{start:570,end:590}];
  assert.deepEqual(actualActivityGap(blocks,550),{start:540,end:570});
  assert.equal(actualActivityGap(blocks,570),null);
});

test('renewal dates clamp to short months, alerts deduplicate, and canceled subscriptions do not renew',()=>{
  const [item]=loadSubscriptions([{id:'sub',name:' Example ',renewal:'2026-01-31',cycle:'monthly',alertDays:7,alertTime:'09:00'}]);
  assert.equal(nextSubscriptionRenewal(item,'2026-02-01'),'2026-02-28');
  assert.equal(nextSubscriptionRenewal(item,'2026-03-01'),'2026-03-31');
  assert.equal(nextSubscriptionRenewal({...item,cycle:'yearly',renewal:'2024-02-29'},'2025-01-01'),'2025-02-28');
  assert.equal(nextSubscriptionRenewal({...item,cycle:'weekly'},'2026-02-01'),'2026-02-07');
  assert.equal(nextSubscriptionRenewal({...item,cycle:'once'},'2026-02-01'),'');
  assert.equal(subscriptionAlert(item,new Date('2026-02-21T08:59')),null);
  const reminder=subscriptionAlert(item,new Date('2026-02-21T09:00'));
  assert.deepEqual(reminder,{day:'2026-02-28',days:7,key:'2026-02-28:advance'});
  item.lastAlert=reminder.key;
  assert.equal(subscriptionAlert(item,new Date('2026-02-25T10:00')),null);
  assert.equal(subscriptionAlert(item,new Date('2026-02-28T10:00')).key,'2026-02-28:renewal');
  item.canceledOn='2026-02-27';
  assert.equal(nextSubscriptionRenewal(item,'2026-01-31'),'2026-01-31');
  assert.equal(nextSubscriptionRenewal(item,'2026-02-28'),'');
  assert.equal(subscriptionAlert(item,new Date('2026-02-28T10:00')),null);
  assert.equal(subscriptionLink('javascript:alert(1)'),'');
});

test('subscriptions and their alert state restore with the Calendar section',()=>{
  const storage=memoryStorage(),state=freshState();
  state.subscriptions=loadSubscriptions([{id:'sub',name:'Sample subscription',renewal:'2026-12-12',cycle:'monthly',
    link:'https://example.com/billing',lastAlert:'2026-12-12:advance'}]);
  const backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['calendar'])));
  assert.deepEqual(loadState(storage).subscriptions,state.subscriptions);
  assert.equal(loadState(storage).calendarEvents.length,0);
});

test('named board areas round-trip through Notes backups without modifying note stacks',()=>{
  const storage=memoryStorage(),state=freshState();
  state.noteAreas=loadNoteAreas([{id:'exam',name:' Exam prep ',tone:'lake',x:3500,y:200,width:600,height:390}]);
  state.stickyNotes=[{id:'outline',title:'Outline',body:'Study outline',x:3520,y:230,width:250,height:170}];
  const backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['notes'])));
  const restored=loadState(storage);
  assert.deepEqual(restored.noteAreas,state.noteAreas);
  assert.equal(restored.stickyNotes[0].stackId,undefined);
  assert.deepEqual([restored.stickyNotes[0].x,restored.stickyNotes[0].y],[3520,230]);
  assert.deepEqual(boardMapProjection(4000,1000,200,100),{ratio:.05,x:0,y:25});
});

test('landmark placement survives loading and keeps grouped landmarks in the same area',()=>{
  let history=earnGardenDetail([],'project','a','Project','2026-09-01',{zone:'east',group:'Fall'});
  history=earnGardenDetail(history,'book','b','Book','2026-09-02',{zone:'east',group:'Fall'});
  history=earnGardenDetail(history,'test','c','Test','2026-09-03',{zone:'east',group:'Fall'});
  const loaded=loadGardenGrowth(history);
  assert.equal(loaded[1].group,'Fall');
  assert.equal(loaded[2].zone,undefined);
  assert.ok(gardenLandmarkPositions(loaded).slice(0,2).every(item=>item.position[0]>1000));
  for(const [width,height] of [[390,844],[1440,900],[1600,600]]){
    const view=eveningCamera(width,height);
    assert.ok(Math.abs(view.x)<=(view.width*view.zoom-width)/2);
    assert.ok(Math.abs(view.y)<=(view.height*view.zoom-height)/2);
  }
});

test('the Field Guide uses inclusive dates and snapshots keep original landmark coordinates',()=>{
  let history=earnGardenDetail([],'book','a','Early book','2026-09-01');
  history=earnGardenDetail(history,'book','b','Late book','2026-11-15');
  assert.deepEqual(gardenRange(history,'2026-09-01','2026-09-01').map(entry=>entry.index),[0]);
  assert.equal(gardenGrowthMarkup(history,{through:'2026-10-31'}).lanterns,gardenGrowthMarkup(history.slice(0,1)).lanterns);
});

test('course skies connect earned exams in date order and keep legacy and standalone stars',()=>{
  let history=earnGardenDetail([],'test','later','Final','2026-11-12');
  history=earnGardenDetail(history,'test','earlier','Midterm','2026-10-01',{courseId:'course',courseName:'Calculus'});
  history=earnGardenDetail(history,'test','manual','Placement test','2026-09-01');
  const projects=[{id:'course',name:'Calculus II',exams:[{id:'later'}]}];
  const courses=gardenCourses(history,projects);
  assert.equal(courses[0].name,'Calculus II');
  assert.deepEqual(courses[0].stars.map(entry=>entry.index),[1,0]);
  assert.equal(gardenCourses(loadGardenGrowth(history),[])[0].name,'Calculus');
  assert.match(gardenGrowthMarkup(history,{courses}).stars,/<polyline /);
  assert.doesNotMatch(gardenGrowthMarkup(history,{courses,through:'2026-10-01'}).stars,/<polyline /);
});
import {recordScheduleMoves,snapshotSchedule,summarizeDay,firstTaskMorning,recapMoveTarget,unfinishedRecapItems} from '../dist/day-recap.js';
import {endOfDayReview,todayOverview,todayReflection,tomorrowWorkload} from '../dist/today-overview.js';
import {dayPlanRows,recordPlanChanges,snapshotPlan} from '../dist/plan-history.js';
import {changeTodayPriorities,prioritiesOn} from '../dist/today-priorities.js';
import {rememberFirstTaskPlans} from '../dist/first-task-plans.js';

test('Day review keeps the previous plan after repinning and derives whether the fallback helped',()=>{
  const state=freshState(),day='2026-12-15',at=time=>+new Date(day+'T'+time);
  state.tasks=['main','fallback','next'].map(id=>({id,text:id,done:false}));
  state.tomorrowPin={day,taskId:'main',fallbackTaskId:'fallback'};
  assert.equal(loadState({getItem:()=>JSON.stringify(state)}).firstTaskPlans[0].fallback.id,'fallback');
  state.firstTaskPlans=rememberFirstTaskPlans(state,'2026-12-14');
  state.tomorrowPin={day:'2026-12-16',taskId:'next'};
  state.firstTaskPlans=rememberFirstTaskPlans(state,day);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  const review=()=>todayOverview(restored,{date:new Date(at('12:00')),now:new Date(at('20:00')),tasks:restored.tasks,events:[]}).firstTask;
  assert.equal(review().status,'none');
  restored.firstTaskPlans.find(plan=>plan.day===day).noRoom=true;
  assert.equal(review().status,'no-room');
  const session=(id,end)=>({id,taskId:id,mode:'focus',outcome:'completed',finishedAt:at(end),focusMs:10*60000});
  restored.history=[session('fallback','09:25')];
  assert.equal(review().status,'fallback');
  assert.equal(review().mainAt,null);
  restored.history.push(session('main','13:00'));
  assert.equal(review().mainAt,at('12:50'));
  assert.equal(review().fallbackAt,at('09:15'));
  restored.history=[session('main','09:00'),session('fallback','10:00')];
  assert.equal(review().status,'main');
});

test('Today priorities stop at three and retain separate dated lists through reload',()=>{
  const state=freshState(),today='2026-12-12',yesterday='2026-12-11';
  const task=id=>({taskId:id,title:`Task ${id}`});
  state.todayPriorities=changeTodayPriorities(state.todayPriorities,yesterday,task('old'));
  for(const id of ['a','b','c'])state.todayPriorities=changeTodayPriorities(state.todayPriorities,today,task(id));
  assert.equal(changeTodayPriorities(state.todayPriorities,today,task('d')),null);
  assert.equal(changeTodayPriorities(state.todayPriorities,today,task('a')),null);
  state.todayPriorities=changeTodayPriorities(state.todayPriorities,today,task('b'),true);
  state.todayPriorities=changeTodayPriorities(state.todayPriorities,today,task('d'));
  const loaded=loadState({getItem:()=>JSON.stringify(state)});
  assert.deepEqual(prioritiesOn(loaded.todayPriorities,today).map(pin=>pin.taskId),['a','c','d']);
  assert.deepEqual(prioritiesOn(loaded.todayPriorities,yesterday).map(pin=>pin.taskId),['old']);
});

test('Day review compares dated priorities with actual focus and all task completions',()=>{
  const state=freshState(),day='2026-12-11',date=new Date(day+'T12:00'),at=time=>+new Date(day+'T'+time);
  state.tasks=[{id:'a',text:'Submit problem set',done:true},{id:'b',text:'Read chapter'},{id:'c',text:'Lab notes',done:true}];
  state.todayPriorities=[{day,entries:[{taskId:'a',title:'Old title'},{taskId:'b',title:'Read chapter'},{taskId:'c',title:'Lab notes'}]}];
  state.taskActivity=[
    {id:'a:once',taskId:'a',text:'Submit problem set',at:at('09:15')},
    {id:'other:once',taskId:'other',text:'Another completed task',at:at('11:00')},
    {id:'c:once',taskId:'c',text:'Lab notes',at:at('11:00')+86400000}
  ];
  state.history=[{id:'read',taskId:'b',taskTitle:'Read chapter',mode:'focus',outcome:'completed',finishedAt:at('10:20'),focusMs:20*60000}];
  const overview=todayOverview(state,{date,now:new Date('2026-12-12T12:00'),tasks:state.tasks,events:[]});
  assert.deepEqual(overview.priorities.map(({title,status,focus})=>[title,status,focus]),[
    ['Submit problem set','completed',0],['Read chapter','worked',20*60000],['Lab notes','open',0]
  ]);
  assert.deepEqual(overview.finished.map(item=>item.taskId),['other','a']);
});

test('tomorrow workload counts distinct tasks and the union of timed commitments, including overnight and hidden calendars',()=>{
  const state=freshState(),day='2026-12-20',next='2026-12-21',date=new Date(day+'T12:00');
  const at=(day,time)=>+new Date(day+'T'+time);
  state.tasks=[
    {id:'lab',text:'Lab',date:next,time:'09:00',estimate:60,done:false,blocks:[{id:'extra',date:next,time:'13:00',minutes:30}]},
    {id:'study',text:'Study',date:next,time:'09:30',estimate:60,done:false},
    {id:'deadline',text:'Deadline',date:'',deadline:next,done:false},
    {id:'overnight',text:'Late study',date:day,time:'23:30',estimate:60,done:false},
    {id:'first',text:'Pinned first task',date:'',done:false},
    {id:'complete',text:'Already finished',date:next,time:'16:00',estimate:60,done:true},
    {id:'drop',text:'Dropped',date:next,done:false,optionalDroppedFrom:next}
  ];
  state.tomorrowPin={day:next,taskId:'first'};
  state.calendarEvents=[
    {id:'meeting',title:'Meeting',start:at(next,'10:00'),end:at(next,'11:00')},
    {id:'hidden',title:'Hidden class',manual:true,calendarId:'hidden',start:at(next,'13:15'),end:at(next,'14:00')},
    {id:'all-day',title:'All day',day:next,endDay:'2026-12-22'}
  ];
  state.hiddenCalendars=['hidden'];
  state.ritualSchedules.journal={placement:'timed',days:[0,1,2,3,4,5,6],time:'14:00',minutes:30};
  assert.deepEqual(tomorrowWorkload(state,date,state.tasks),{bookedMs:240*60000,taskCount:5,unbookedTaskCount:2});
  const empty=freshState();
  assert.deepEqual(tomorrowWorkload(empty,date,[]),{bookedMs:0,taskCount:0,unbookedTaskCount:0});
});

test('Wrap up ranks changes from the original plan and lists tomorrow and unfinished priorities',()=>{
  const state=freshState(),day='2026-12-17',tomorrow='2026-12-18';
  const date=new Date(day+'T12:00:00');
  state.tasks=[
    {id:'brief',text:'Write brief',date:day,time:'09:00',estimate:60,resumeLocation:'Outline'},
    {id:'moved',text:'Write report',date:day,time:'10:00',estimate:120},
    {id:'priority',text:'Read chapter',date:day,resumeNote:'Start at page 14'},
    {id:'finished',text:'Review notes',date:day,done:true}
  ];
  state.calendarEvents=[{id:'visit',title:'Campus visit',day:tomorrow,endDay:'2026-12-19'}];
  state.tomorrowPin={day:tomorrow,taskId:'moved'};
  const priorities=[{taskId:'priority',status:'worked'},{taskId:'finished',status:'completed'}];
  const review=()=>endOfDayReview(state,date,state.tasks,state.calendarEvents,priorities);
  assert.equal(review().hasSnapshot,false);
  state.dayPlanSnapshots=[{day,at:+new Date(day+'T08:00:00'),rows:dayPlanRows(state,date)}];
  const before=snapshotPlan(state);
  state.tasks[0].text='Revise brief';
  assert.equal(review().biggest,null);
  state.tasks[0].time='09:10';
  state.tasks[1].date=tomorrow;
  state.tasks.push({id:'new',text:'Read messages',date:day,time:'15:00',estimate:30});
  state.planHistory=recordPlanChanges([],before,snapshotPlan(state),+date);

  const result=review();
  assert.equal(result.biggest.title,'Write report');
  assert.equal(result.biggest.label,'Moved off today’s plan');
  assert.equal(result.biggest.after.start,+new Date(tomorrow+'T10:00:00'));
  assert.equal(result.firstTask.id,'moved');
  assert.deepEqual(result.tomorrow.map(item=>item.title),['Campus visit','Write report']);
  assert.deepEqual(result.candidates.map(({id,note,location})=>[id,note,location]),[
    ['priority','Start at page 14',''],['brief','','Outline'],['new','','']
  ]);
});

test('Day review compares a saved baseline with later bookings and nonduplicated actual time',()=>{
  const state=freshState(),day='2026-12-09',at=time=>+new Date(day+'T'+time);
  const date=new Date(at('12:00')),minute=60000;
  state.tasks=[{id:'move',text:'Original title',date:day,time:'09:00',estimate:60,done:false},
    {id:'remove',text:'Moved away',date:day,time:'10:00',estimate:30,done:false}];
  state.calendarEvents=[{id:'all-day',title:'Campus visit',day,endDay:'2026-12-10'}];
  state.dayPlanSnapshots=[{day,at:at('08:00'),rows:dayPlanRows(state,date)}];
  state.tasks[0]={...state.tasks[0],text:'Updated title',time:'09:30'};
  state.tasks[1].date='2026-12-10';
  state.tasks.push({id:'later',text:'Later booking',date:day,time:'10:00',estimate:45,done:false});
  state.history=[{id:'latest',mode:'focus',outcome:'completed',taskId:'later',taskTitle:'Later booking',
    focusMs:30*minute,finishedAt:at('10:30')}];
  state.actualActivities=[{id:'offline',day,title:'Paper notes',start:10*60+15,end:10*60+45,kind:'study'}];
  state.taskActivity=[{id:'ad-hoc:once',taskId:'ad-hoc',text:'Email instructor',at:at('11:00')}];

  const storage=memoryStorage();
  const backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['planner','calendar','garden'])));
  const restored=loadState(storage);
  assert.deepEqual(restored.dayPlanSnapshots,state.dayPlanSnapshots);
  const getReview=date=>todayOverview(restored,{date,now:new Date(at('19:00')),tasks:restored.tasks,events:[]});
  const {comparison}=getReview(date);
  assert.deepEqual(comparison.original.map(row=>[row.title,row.status]),[
    ['Campus visit',''],['Original title',''],['Moved away','Off the final plan']
  ]);
  assert.deepEqual(comparison.final.map(row=>[row.title,row.status]),[
    ['Campus visit',''],['Updated title','Changed'],['Later booking','Added to plan']
  ]);
  assert.deepEqual(comparison.actual.map(row=>row.title),['Later booking','Paper notes']);
  assert.equal(comparison.originalTime,90*minute);
  assert.equal(comparison.finalTime,75*minute);
  assert.equal(comparison.actualTime,45*minute);
  assert.equal(comparison.untimed[0].outside,true);
  assert.equal(getReview(new Date('2026-12-08T12:00')).comparison,null);
});

test('Today combines real activity with unioned booked time and generates a day-specific reflection',()=>{
  const state=freshState(),day='2026-12-09',date=new Date(day+'T12:00:00');
  const start=+new Date(day+'T13:00:00'),minute=60000;
  state.tasks=[{id:'lecture',text:'Lecture',date:day,time:'13:00',estimate:30},
    {id:'notes',text:'Notes',date:day,time:'13:10',estimate:35}];
  state.history=[{id:'focus',mode:'focus',outcome:'completed',taskId:'lecture',taskTitle:'Lecture',
    focusMs:12*minute,finishedAt:start+12*minute,nextHandoff:{resumeNote:'Review the diagram'},
    replay:[{taskId:'lecture',title:'Lecture',action:'start',at:start},
      {taskId:'lecture',title:'Lecture',action:'finish',at:start+12*minute}]}];
  state.actualActivities=[{id:'offline',day,title:'Read notes',start:14*60,end:14*60+10,kind:'study'}];
  state.taskActivity=[{id:'done',text:'Submit assignment',at:start+8*minute},{id:'later',text:'Tomorrow',at:start+24*60*minute}];
  const crochet=[{crochetSession:{id:'scarf',title:'Scarf',from:start+90*minute},elapsed:75000}];
  const overview=todayOverview(state,{date,now:new Date(start+4*60*minute),tasks:state.tasks,events:[],crochet});
  assert.equal(overview.booked,45*minute);
  assert.equal(overview.focus,12*minute);
  assert.equal(overview.logged,10*minute);
  assert.equal(overview.crochet,75000);
  assert.deepEqual(overview.strip.map(item=>item.kind),['Focus','Logged','Crochet']);
  assert.deepEqual(overview.strip.map(item=>item.id),['focus','offline','scarf']);
  const reflection=todayReflection(overview);
  assert.match(reflection,/Tasks completed: 1/);
  assert.match(reflection,/Lecture: Review the diagram/);
  assert.match(reflection,/Scarf · 1 min 15 sec · Crochet/);
  assert.doesNotMatch(reflection,/Tomorrow/);
});
import {remainingProjectWork} from '../dist/project-planning.js';
import {milestoneDependencies,projectMilestoneMap} from '../dist/milestone-dependencies.js';

test('the milestone map orders target dates and distinguishes completed, ready and blocked work',()=>{
  const now=new Date(2026,11,4,10);
  const projects=[{id:'report',milestones:[
    {id:'submit',date:'2026-12-12',taskIds:['submit']},
    {id:'research',date:'2026-12-01',taskIds:['research']},
    {id:'outline',date:'2026-12-07',taskIds:['draft','review']},
    {id:'empty',date:'2026-12-13',taskIds:[]}
  ]}];
  const tasks=[
    {id:'research',done:true},
    {id:'draft',estimate:40},
    {id:'review',estimate:20,prerequisiteIds:['draft']},
    {id:'submit',estimate:15,prerequisiteIds:['feedback']},
    {id:'feedback',projectId:'class',estimate:10,waitingFor:{subject:'Instructor'}}
  ];
  const history=[{taskId:'draft',focusMs:15*60000,mode:'focus',outcome:'completed'}];
  const map=()=>projectMilestoneMap(projects[0],tasks,projects,history,now);
  const stops=map();
  assert.deepEqual(stops.map(stop=>[stop.progress.milestone.id,stop.status]),[
    ['research','complete'],['outline','ready'],['submit','blocked'],['empty','unlinked']
  ]);
  assert.equal(stops[1].blocked,1);
  assert.equal(stops[1].minutes,45);
  assert.equal(stops[1].next.task.id,'draft');
  assert.equal(stops[2].minutes,25);
  assert.equal(stops[2].next,null);
  tasks[4].waitingFor=null;
  assert.equal(map()[2].next.task.id,'feedback');
});

test('milestone work follows cross-project prerequisites and counts shared work once',()=>{
  const task=(id,estimate,prerequisiteIds=[],extra={})=>({id,estimate,prerequisiteIds,...extra});
  const tasks=[
    task('submit',40,['draft','check']),
    task('draft',45,['data']),
    task('check',null,['data']),
    task('data',30,['finished'],{projectId:'other'}),
    task('finished',90,[],{done:true})
  ];
  const history=[{taskId:'data',focusMs:10*60000,mode:'focus',outcome:'completed'}];
  const milestone={taskIds:['submit','draft']};
  const plan=milestoneDependencies(milestone,tasks,[],history);
  assert.deepEqual(plan.rows.map(node=>node.task.id),['data','draft','check','submit']);
  assert.deepEqual([plan.minutes,plan.unestimated,plan.chainMinutes],[105,1,105]);
  assert.deepEqual(plan.chain.map(node=>node.task.id),['data','draft','submit']);
  assert.equal(plan.next.task.id,'data');
  assert.deepEqual(plan.next.unlocks.map(task=>task.id),['draft','check']);
  tasks[3].done=true;
  assert.equal(milestoneDependencies(milestone,tasks,[],history).next.task.id,'draft');
});

test('milestone work reports blocked, missing, and cyclic items while keeping other work available',()=>{
  const tasks=[
    {id:'root',estimate:30,prerequisiteIds:['loop']},
    {id:'loop',estimate:20,prerequisiteIds:['root']},
    {id:'waiting',waitingFor:{subject:'Feedback'}},
    {id:'snoozed',snoozedUntil:'2026-12-02'},
    {id:'archived',projectId:'old'},
    {id:'ready'}
  ];
  const milestone={taskIds:['root','waiting','snoozed','archived','ready','removed']};
  const plan=milestoneDependencies(milestone,tasks,[{id:'old',archived:true}],[],new Date(2026,11,1,10));
  assert.equal(plan.missing,1);
  assert.equal(plan.next.task.id,'ready');
  assert.deepEqual(plan.rows.filter(node=>node.unresolved).map(node=>node.task.id),['root','loop']);
  assert.deepEqual(plan.rows.filter(node=>node.hold).map(node=>node.hold.kind),['waiting','snoozed']);
  assert.equal(plan.rows.find(node=>node.task.id==='archived').archived,true);
  assert.equal(plan.chain.length,0);
});
import {borrowedReturnStatus,reviewChapter,ratingTier} from '../dist/reading-progress.js';
import {needsRetry} from '../dist/mistake-notebook.js';
import {bundleProgress,loadTaskBundles} from '../dist/task-bundles.js';
import {entriesInWeek,journalAnniversaries,journalFacets,journalLabels,journalWeek,matchingJournal} from '../dist/journal-patterns.js';

test('a bundle keeps its order and waits for the first unfinished occurrence',()=>{
  const [bundle]=loadTaskBundles([{id:'lab',name:'Lab',taskIds:['reading','setup','setup','quiz']}]);
  const tasks=new Map([['reading',{id:'reading',repeat:'daily',completions:['2026-11-10','2026-11-12']}],
    ['setup',{id:'setup',done:false}],['quiz',{id:'quiz',done:false}]]);
  const ready=new Set(['quiz']);
  const status=bundleProgress(bundle,tasks,ready,'2026-11-11');
  assert.deepEqual(bundle.taskIds,['reading','setup','quiz']);
  assert.equal(status.done,1);
  assert.equal(status.next.id,'setup');
  assert.equal(status.next.ready,false);
  assert.equal(bundleProgress(bundle,tasks,ready,'2026-11-13').next.id,'reading');
  assert.equal(bundleProgress(bundle,new Map([['quiz',tasks.get('quiz')]]),ready,'2026-11-13').next.task,undefined);
});

test('weekly journal patterns use completed entries and filter labels without case sensitivity',()=>{
  const week=journalWeek('2026-11-13');
  const entries=[{id:'a',date:'2026-11-09',title:'A',body:'First proof',mood:'Calm',tags:journalLabels('Study, STUDY'),themes:['Momentum']},
    {id:'b',date:'2026-11-15',title:'B',body:'Second proof',mood:'Tired',tags:['study']},
    {id:'draft',date:'2026-11-13',draft:true},{id:'other',date:'2026-11-16'}];
  assert.equal(week,'2026-11-09');
  const items=entriesInWeek(entries,week);
  assert.deepEqual(items.map(item=>item.id),['a','b']);
  assert.deepEqual(journalFacets(items).tags,[{key:'study',label:'Study',count:2}]);
  assert.deepEqual(matchingJournal(items,'proof',{mood:'calm',tags:'study',themes:'momentum'}).map(item=>item.id),['a']);
});

test('selective Planner and Journal backup restores keep bundle and reflection references',()=>{
  const state=freshState(),entry={id:'entry',title:'Friday',date:'2026-11-13',body:'Useful examples',tags:['Study'],themes:['Momentum']};
  const source=memoryStorage([[JOURNAL_KEY,JSON.stringify([entry])]]);
  state.tasks=[{id:'lab',text:'Lab',done:false}];
  state.taskBundles=[{id:'prep',name:'Prep',taskIds:['lab'],startedOn:'2026-11-12'}];
  state.activeBundle={id:'prep',startedOn:'2026-11-12',paused:true};
  state.weeklyReflections=[{week:'2026-11-09',body:'Weekly thoughts',entryIds:['entry'],updatedAt:5}];
  const backup=readBackup(JSON.stringify(createBackup(state,source,[])));
  const target=memoryStorage();
  applyBackupRestore(target,planBackupRestore(target,freshState(),backup,new Set(['journal'])));
  let restored=loadState(target);
  assert.deepEqual(restored.weeklyReflections,state.weeklyReflections);
  assert.deepEqual(restored.taskBundles,[]);
  assert.deepEqual(loadJournal(target),[entry]);
  applyBackupRestore(target,planBackupRestore(target,restored,backup,new Set(['planner'])));
  restored=loadState(target);
  assert.deepEqual(restored.activeBundle,state.activeBundle);
  assert.deepEqual(restored.taskBundles,state.taskBundles);
  assert.deepEqual(restored.weeklyReflections,state.weeklyReflections);
});

test('restore rehearsal round-trips the backup and leaves the live profile untouched until selected sections are applied',()=>{
  const state=freshState(),live=freshState(),storage=memoryStorage();
  state.tasks=[{id:'task',text:'Read Chapter 2',done:false}];
  state.stickyNotes=[{id:'sticky',title:'Research',body:'Look up the author'}];
  state.libraryBooks=[{title:'The Lake',author:'Lee',status:'reading'}];
  state.dailyRituals={'2026-12-02':{annotate:{done:true,title:'The Lake',author:'Lee',chapters:'Chapter 1'}}};
  state.settings.focus=47;state.settings.break=9;
  const key=CAPTURE_PREFIX+'thought';
  live.tasks=[{id:'live',text:'Current task',done:false}];
  storage.setItem(STORAGE_KEY,JSON.stringify(live));
  const before=storage.getItem(STORAGE_KEY);
  const {incoming,results}=rehearseBackup(JSON.stringify(createBackup(state,memoryStorage(),[{key,text:'A thought',createdAt:15}])));
  assert.equal(Object.values(results).filter(result=>result.error).length,0);
  assert.equal(results.planner.counts.Tasks,1);
  assert.equal(results.notes.counts['Sticky notes'],1);
  assert.equal(results.notes.counts['Captured thoughts'],1);
  assert.equal(results.reading.counts['Annotation logs'],1);
  assert.equal(results.garden.counts['Focus duration'],'47 min');
  assert.equal(storage.getItem(STORAGE_KEY),before);
  assert.equal(storage.getItem(key),null);
  applyBackupRestore(storage,planBackupRestore(storage,loadState(storage),incoming,new Set(['reading'])));
  const restored=loadState(storage);
  assert.equal(restored.libraryBooks[0].title,'The Lake');
  assert.deepEqual(restored.tasks.map(task=>task.id),['live']);
  assert.equal(restored.settings.focus,25);
  assert.equal(storage.getItem(key),null);
});

test('restore rehearsal reports damaged sections while retaining readable sections and supporting older exports',()=>{
  const state=freshState(),backup=createBackup(state,memoryStorage(),[]);
  state.projects=[{id:'project',name:'Course'}];
  state.tasks=[{id:'task',text:'Missing completion state'}];
  state.settings.focus='invalid';
  state.readingNotes=[{id:'chapter',chapter:'2',kind:'invalid'}];
  backup.data.captures=[{key:'wrong',text:'A thought',createdAt:1}];
  backup.data.journal=[{id:'entry',title:'Reading',body:'Made progress',date:'2026-12-02'}];
  delete backup.data.crochet.timeLog;
  const {incoming,results}=rehearseBackup(JSON.stringify(backup));
  assert.match(results.planner.error,/Tasks/);
  assert.match(results.garden.error,/settings/);
  assert.match(results.reading.error,/reading notes/i);
  assert.match(results.notes.error,/thoughts/);
  assert.equal(results.journal.counts.Entries,1);
  assert.equal(results.stitchbook.error,'');
  assert.equal(incoming.journal[0].title,'Reading');
  assert.throws(()=>rehearseBackup(JSON.stringify({...backup,version:99})),/not a supported/);
});

test('pre-import recovery restores replaced records and removes additions while keeping unselected edits',async()=>{
  const original=freshState(),rawBackup=freshState(),day='2026-11-20';
  original.tasks=[{id:'task',text:'Local task',done:false}];
  original.dailyRituals={[day]:{annotate:{title:'Local book'},journal:{done:false}}};
  rawBackup.tasks=[{id:'task',text:'Replaced task',done:false},{id:'added',text:'Added task',done:false}];
  rawBackup.dailyRituals={[day]:{annotate:{title:'Imported book'},journal:{done:true}}};
  const storage=memoryStorage([[STORAGE_KEY,JSON.stringify(original)]]);
  const noteKey=CAPTURE_PREFIX+'recovery-test',points=new Map();
  const incoming=readBackup(JSON.stringify(createBackup(rawBackup,memoryStorage(),[{key:noteKey,text:'Imported thought',createdAt:42}])));
  const current=loadState(storage),sections=new Set(['planner','reading','notes']);
  await applyProtectedBackupRestore(storage,current,planBackupRestore(storage,current,incoming,sections),sections,points);
  const after=loadState(storage);
  assert.deepEqual(after.tasks.map(task=>task.text),['Replaced task','Added task']);
  assert.equal(after.dailyRituals[day].annotate.title,'Imported book');
  assert.equal(JSON.parse(storage.getItem(noteKey)).text,'Imported thought');

  after.calendarTheme='night';
  after.dailyRituals[day].journal={done:true};
  storage.setItem(STORAGE_KEY,JSON.stringify(after));
  await restorePreviousImport(storage,points);
  const restored=loadState(storage);
  assert.deepEqual(restored.tasks.map(task=>task.text),['Local task']);
  assert.equal(restored.dailyRituals[day].annotate.title,'Local book');
  assert.equal(restored.dailyRituals[day].journal.done,true);
  assert.equal(restored.calendarTheme,'night');
  assert.equal(storage.getItem(noteKey),null);
  assert.equal(points.size,0);
});

test('protected restore stops if its checkpoint cannot save, and guards newer edits on rollback',async()=>{
  const state=freshState(),incomingState=freshState(),sections=new Set(['planner']);
  state.tasks=[{id:'t',text:'Before',done:false}];
  incomingState.tasks=[{id:'t',text:'After',done:false}];
  const storage=memoryStorage([[STORAGE_KEY,JSON.stringify(state)]]);
  const current=loadState(storage);
  const incoming=readBackup(JSON.stringify(createBackup(incomingState,memoryStorage(),[])));
  const plan=planBackupRestore(storage,current,incoming,sections);
  await assert.rejects(applyProtectedBackupRestore(storage,current,plan,sections,{
    set(){throw new Error('No storage');}
  }),/No sections were restored/);
  assert.equal(loadState(storage).tasks[0].text,'Before');
  const points=new Map();
  await applyProtectedBackupRestore(storage,current,plan,sections,points);
  const edited=loadState(storage);
  edited.tasks[0].text='Later edit';
  storage.setItem(STORAGE_KEY,JSON.stringify(edited));
  await assert.rejects(restorePreviousImport(storage,points),/Data changed/);
  assert.equal(loadState(storage).tasks[0].text,'Later edit');
  assert.equal(points.size,1);
});

test('selective Planner restore includes mistake corrections and retry status',()=>{
  const state=freshState(), storage=memoryStorage();
  state.mistakes=[{id:'m',examId:'e',topicId:'topic',mistake:'Used the wrong sign',correction:'Check the orientation',createdAt:1,
    retries:[{at:3,passed:true},{at:2,passed:false}]}];
  const backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  const plan=planBackupRestore(storage,freshState(),backup,new Set(['planner']));
  applyBackupRestore(storage,plan);
  const [item]=loadState(storage).mistakes;
  assert.equal(item.topicId,'topic');
  assert.equal(item.correction,'Check the orientation');
  assert.equal(needsRetry(item),false);
});

test('scheduled reviews space out and a reread stays separate through a Reading restore',()=>{
  const state=freshState(), storage=memoryStorage(), date=new Date(2026,10,12,10);
  const note=reviewChapter({id:'note',bookTitle:'The Waves',chapter:'1',text:'Think about the voices.',kind:'question'},'schedule',date);
  assert.equal(note.reviewDue,'2026-11-15');
  assert.equal(reviewChapter(note,'remembered',new Date(2026,10,15,10)).reviewDue,'2026-11-22');
  assert.equal(reviewChapter(note,'again',new Date(2026,10,15,10)).reviewDue,'2026-11-16');
  state.readingNotes=[note];
  state.finishedBooks=[{id:'waves',title:'The Waves',finishedOn:'2026-11-01',review:'First reading'}];
  state.readingCollections=[{id:'course',name:'Modernism',kind:'course',books:['["the waves",""]']}];
  const edit=editFinishedBook(state,'waves',{rereads:[{id:'two',finishedOn:'2026-11-12',review:'A different impression',rating:5}]});
  Object.assign(state,edit.changes);
  const backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['reading'])));
  const restored=loadState(storage);
  assert.equal(restored.finishedBooks[0].review,'First reading');
  assert.equal(restored.finishedBooks[0].rereads[0].review,'A different impression');
  assert.equal(restored.readingNotes[0].reviewDue,'2026-11-15');
  assert.deepEqual(restored.readingCollections,state.readingCollections);
});

test('restore points retain the five newest snapshots and preserve optional capture context',()=>{
  const storage=memoryStorage(),state=freshState();
  const context={taskId:'read',title:'Read chapter',block:{occurrence:'2026-11-12',time:'09:30',blockId:null}};
  for(let day=1;day<=6;day++){
    state.intention=`Day ${day}`;
    saveRestorePoint(storage,createBackup(state,storage,[{key:CAPTURE_PREFIX+'test',text:'A thought',createdAt:1,context}],new Date(2026,10,day)));
  }
  const points=loadRestorePoints(storage);
  assert.deepEqual(points.map(point=>point.snapshot.data.state.intention),['Day 6','Day 5','Day 4','Day 3','Day 2']);
  const incoming=readBackup(JSON.stringify(points.at(-1).snapshot));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),incoming,new Set(['notes'])));
  assert.deepEqual(readCaptures(storage)[0].context,context);
  assert.equal(loadState(storage).intention,'');
});

test('sticky pins load in order and a Notes restore only fills the remaining slots',()=>{
  const storage=memoryStorage(),current=freshState(),saved=freshState();
  const note=id=>({id,title:id,body:id});
  current.stickyNotes=['a','b'].map(note);
  current.notePins=['b','missing','b','a'];
  storage.setItem(STORAGE_KEY,JSON.stringify(current));
  const local=loadState(storage);
  assert.deepEqual(local.notePins,['b','a']);
  saved.stickyNotes=['c','d','e'].map(note);
  saved.notePins=['d','e','c'];
  const backup=readBackup(JSON.stringify(createBackup(saved,storage,[])));
  const plan=planBackupRestore(storage,local,backup,new Set(['notes']));
  applyBackupRestore(storage,plan);
  assert.deepEqual(loadState(storage).notePins,['b','a','d']);
  assert.deepEqual(plan.preview.find(section=>section.id==='notes').details.find(entry=>entry.label==='Pinned notes').changes,
    [{action:'Add',title:'d'}]);
  assert.deepEqual(backup.state.notePins,['d','e','c']);
});

test('merged reading logs retain notes and give a range when session pace varies',()=>{
  const state=freshState(), target='["the waves",""]', source='["the wave",""]';
  state.dailyRituals={'2026-11-10':{annotate:{title:'The Waves',position:'20',totalPages:140}},
    '2026-11-11':{annotate:{title:'The Wave',position:'60'}},
    '2026-11-12':{annotate:{title:'The Waves',position:'80'}}};
  state.readingNotes=[{id:'note',bookTitle:'The Wave',chapter:'1',text:'A detail',kind:'insight'}];
  const merge=mergeShelfBooks(state,source,target);
  assert.ok(merge.changes);
  const books=readingShelf(merge.changes.dailyRituals,merge.changes.readingNotes);
  assert.equal(books.length,1);
  assert.equal(books[0].entries.length,3);
  assert.equal(merge.changes.readingNotes[0].bookTitle,'The Waves');
  assert.deepEqual(readingForecast(books[0]).range,[2,3]);
});

test('a reading plan uses selected days and redistributes missed pages from the current bookmark',()=>{
  const goal=loadReadingPlan({startedOn:'2026-12-02',finishBy:'2026-12-12',days:[3,6,6,19],startPage:40,pace:30});
  assert.deepEqual(goal.days,[3,6]);
  const first=readingWeekPlan(goal,{current:40,total:140,pace:30},new Date(2026,11,2));
  assert.deepEqual(first.rows,[{date:'2026-12-02',from:41,to:65},{date:'2026-12-05',from:66,to:90},
    {date:'2026-12-09',from:91,to:115},{date:'2026-12-12',from:116,to:140}]);
  const missed=readingWeekPlan(goal,{current:50,total:140,pace:30},new Date(2026,11,6));
  assert.equal(missed.behind,40);
  assert.equal(missed.required,45);
  assert.equal(missed.atPace,'2026-12-16');
  assert.deepEqual(missed.rows,[{date:'2026-12-09',from:51,to:95},{date:'2026-12-12',from:96,to:140}]);
  const expired=readingWeekPlan(goal,{current:100,total:140},new Date(2026,11,13));
  assert.equal(expired.available,0);
  assert.deepEqual(expired.rows,[{date:'2026-12-16',from:101,to:120},{date:'2026-12-19',from:121,to:140}]);
  const longer=readingWeekPlan({...goal,finishBy:'2027-03-01'},{current:40,total:270,pace:30,offset:7},new Date(2026,11,2));
  assert.equal(longer.sittings,8);
  assert.equal(longer.offset,7);
  assert.deepEqual(longer.rows,[{date:'2026-12-26',from:243,to:270}]);
});

test('journal commitments keep their source links and follow-up dates in a backup',()=>{
  const state=freshState(),storage=memoryStorage(),id='journal-entry',quote='Read the next chapter.';
  const followUp={id:'question',quote,question:'What should I annotate?',revisit:'2026-12-04'};
  state.tasks=[{id:'task',text:quote,done:false,journalEntryIds:[id,id,null]}];
  state.stickyNotes=[{id:'note',title:'Next chapter',body:quote,related:[{kind:'journal',id}]}];
  storage.setItem(JOURNAL_KEY,JSON.stringify([{id,title:'Study recap',body:quote,date:'2026-12-02',futureQuestions:[followUp]}]));
  const restored=readBackup(JSON.stringify(createBackup(state,storage,[])));
  assert.deepEqual(restored.state.tasks[0].journalEntryIds,[id]);
  assert.deepEqual(restored.state.stickyNotes[0].related,[{kind:'journal',id}]);
  assert.deepEqual(restored.journal[0].futureQuestions,[followUp]);
});

test('quick shelf logs save page and chapter independently and keep the note with the right book',()=>{
  const state=freshState();
  const first=saveLibraryBook(state,null,{title:'Lake',totalPages:180});
  Object.assign(state,first.changes);
  const second=saveLibraryBook(state,null,{title:'Hill'});
  Object.assign(state,second.changes);
  const {bookId}=first;
  const original=JSON.stringify(state);
  assert.ok(manageShelfBook(state,bookId,'quick-log',{page:181,note:'This should not be saved'}).error);
  assert.equal(JSON.stringify(state),original);
  Object.assign(state,manageShelfBook(state,bookId,'quick-log',{page:72,chapter:'8',note:'Check the map'}).changes);
  Object.assign(state,manageShelfBook(state,second.bookId,'quick-log',{page:null,chapter:'Prologue'}).changes);
  const storage=memoryStorage(),backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['reading'])));
  const loaded=loadState(storage),[lake,hill]=loaded.libraryBooks;
  assert.equal(lake.bookmark.position.page,72);
  assert.equal(lake.bookmark.chapter,'Chapter 8');
  assert.equal(hill.bookmark.chapter,'Prologue');
  assert.equal(hill.bookmark.position,undefined);
  assert.deepEqual(loaded.readingNotes.map(({bookTitle,chapter,text})=>[bookTitle,chapter,text]),[['Lake','Chapter 8','Check the map']]);
  let bookmark=updatePageBookmark(lake.bookmark,'start',72,180,Date.now());
  bookmark=updatePageBookmark(bookmark,'finish',90,180,Date.now());
  assert.equal(bookmark.chapter,'Chapter 8');
});

test('a Stitchbook stopwatch survives reload and makes one saved session across two Actual dates',()=>{
  const storage=memoryStorage(),data={projects:[{id:'socks',name:'Socks'}],timeLog:[],usage:[],yarn:[]};
  const midnight=+new Date(2026,11,9);
  assert.ok(crochetTimerChange(data,'start','socks',null,midnight-52000).message);
  assert.ok(crochetTimerChange(data,'start','socks',null,midnight-50000).error);
  storage.setItem(CROCHET_KEY,JSON.stringify(data));
  const reloaded=loadCrochet(storage);
  assert.equal(reloaded.timer.startedAt,midnight-52000);
  assert.equal(createBackup(freshState(),storage,[]).data.crochet.timer,undefined);
  assert.ok(crochetTimerChange(reloaded,'save','socks',data.timer.id,midnight+19000).message);
  assert.ok(crochetTimerChange(reloaded,'save','socks',data.timer.id,midnight+20000).error);
  assert.equal(reloaded.timeLog.length,1);
  storage.setItem(CROCHET_KEY,JSON.stringify(reloaded));
  const backup=readBackup(JSON.stringify(createBackup(freshState(),storage,[])));
  const yesterday=crochetSessionBlocks(backup.crochet,new Date(midnight-1000));
  const today=crochetSessionBlocks(backup.crochet,new Date(midnight));
  assert.deepEqual([...yesterday,...today].map(({start,end,elapsed})=>[start,end,elapsed]),[[1439,1440,52000],[0,1,19000]]);
  assert.equal(yesterday[0].crochetSession.id,today[0].crochetSession.id);
  assert.equal(today[0].crochetSession.title,'Socks');
});

test('Reading carries the unfinished pages into the next saved target through a Reading-only restore',()=>{
  const state=freshState(),now=new Date(),day=readingDay(now),tomorrow=readingDay(now,1);
  const days=[now.getDay(),(now.getDay()+1)%7];
  Object.assign(state,saveLibraryBook(state,null,{title:'Current book',totalPages:191}).changes);
  const id=state.libraryBooks[0].id;
  const edit=(action,fields)=>Object.assign(state,manageShelfBook(state,id,action,fields).changes);
  edit('bookmark',{action:'position',page:139});
  edit('reading-plan',{finishBy:tomorrow,days});
  edit('bookmark',{action:'start',page:139});
  assert.equal(state.libraryBooks[0].bookmark.active.target.to,165);
  edit('bookmark',{action:'finish',page:153});

  const storage=memoryStorage(),backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['reading'])));
  const restored=loadState(storage),record=restored.libraryBooks[0];
  const offer=readingCarryOffer(record.readingPlan,record.bookmark,{current:153,total:191},now);
  assert.deepEqual(offer,{from:154,missedTo:165,next:{date:tomorrow,from:166,to:191},carry:{date:tomorrow,to:191,missedTo:165}});
  const applied=manageShelfBook(restored,id,'carry-reading','apply').changes.libraryBooks[0];
  assert.equal(applied.bookmark.last.target,undefined);
  assert.deepEqual(readingWeekPlan(applied.readingPlan,{current:153,total:191},now).rows,[
    {date:tomorrow,from:154,to:191,carried:12}
  ]);
  assert.equal(readingWeekPlan(applied.readingPlan,{current:160,total:191},now).rows[0].carried,5);
  assert.equal(readingWeekPlan(applied.readingPlan,{current:191,total:191},now).sittings,0);
  const keep=manageShelfBook(restored,id,'carry-reading','keep').changes.libraryBooks[0];
  assert.equal(keep.readingPlan.carry,undefined);
  assert.equal(keep.bookmark.last.target,undefined);
  assert.equal(keep.readingPlan.startedOn,day);
});

test('Reading can carry the final missed target beyond the finish date',()=>{
  const now=new Date(2026,11,16,20),date=readingDay(now);
  const plan=loadReadingPlan({startedOn:date,finishBy:date,days:[3],startPage:10});
  const target={date,from:11,to:30};
  const active=updatePageBookmark({},'start',10,30,+now,target);
  const stopped=updatePageBookmark(active,'finish',19,30,+now+60000);
  const offer=readingCarryOffer(plan,stopped,{current:19,total:30},now);
  assert.deepEqual(offer.carry,{date:'2026-12-23',to:30,missedTo:30});
  assert.deepEqual(readingWeekPlan({...plan,carry:offer.carry},{current:19,total:30},now).rows,[
    {date:'2026-12-23',from:20,to:30,carried:11}
  ]);
  const finished=updatePageBookmark(active,'finish',30,30,+now+60000);
  assert.equal(readingCarryOffer(plan,finished,{current:30,total:30},now),null);
});

test('reading plans and bookmark pace survive a Reading-only backup and avoid counting the same log twice',()=>{
  const state=freshState(),title='The Lake',storage=memoryStorage();
  Object.assign(state,saveLibraryBook(state,null,{title,totalPages:180}).changes);
  const id=state.libraryBooks[0].id,day=readingDay(),later=readingDay(new Date(),14);
  assert.ok(manageShelfBook(state,id,'reading-plan',{finishBy:later,days:[]}).error);
  Object.assign(state,manageShelfBook(state,id,'reading-plan',{finishBy:later,days:[1,3,5]}).changes);
  const at=new Date(day+'T12:00:00').getTime();
  let bookmark=updatePageBookmark({},'start',20,180,at);
  bookmark=updatePageBookmark(bookmark,'finish',50,180,at+60000);
  bookmark=updatePageBookmark(bookmark,'start',50,180,at+120000);
  bookmark=updatePageBookmark(bookmark,'finish',70,180,at+180000);
  state.libraryBooks[0].bookmark=bookmark;
  state.dailyRituals[readingDay(new Date(),-1)]={annotate:{title,position:'20'}};
  state.dailyRituals[day]={annotate:{title,position:'82',positionSavedAt:at+240000}};
  const backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['reading'])));
  const restored=loadState(storage);
  assert.deepEqual(restored.libraryBooks[0].readingPlan,state.libraryBooks[0].readingPlan);
  const book=readingShelf(restored.dailyRituals,[],[],restored.libraryBooks)[0];
  const forecast=readingForecast(book);
  assert.equal(forecast.current,82);
  assert.equal(forecast.samples,2);
  assert.equal(forecast.pace,25);
  assert.equal(manageShelfBook(restored,id,'reading-plan',null).changes.libraryBooks[0].readingPlan,undefined);
});

test('editing a legacy finished book keeps annotations, links, and its original lantern',()=>{
  const state=freshState(), day='2026-11-12', id='["draft title","author"]';
  state.dailyRituals[day]={annotate:{title:'Draft Title',author:'Author',chapters:'Chapter 2',totalPages:180}};
  state.readingNotes=[{id:'chapter',bookTitle:'Draft Title',bookAuthor:'Author',chapter:'2',text:'Consider the theme',kind:'insight'}];
  state.stickyNotes=[{id:'sticky',body:'A quote',related:[{kind:'book',id}]}];
  state.gardenGrowth=earnGardenDetail([], 'book',id,'Draft Title · Author',day);
  const loaded=loadState(memoryStorage([[STORAGE_KEY,JSON.stringify(state)]]));
  assert.equal(loaded.finishedBooks[0].totalPages,180);
  const edit=editFinishedBook(loaded,id,{...loaded.finishedBooks[0],title:'Correct Title',rating:5,review:'Memorable.',takeaway:'Notice the framing.'});
  assert.ok(edit.changes);
  Object.assign(loaded,edit.changes);
  const backup=readBackup(JSON.stringify(createBackup(loaded,memoryStorage(),[])));
  const storage=memoryStorage();
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['reading'])));
  const restored=loadState(storage);
  const [book]=readingShelf(restored.dailyRituals,restored.readingNotes,restored.finishedBooks);
  assert.equal(book.title,'Correct Title');
  assert.deepEqual(book.chapters,['Chapter 2']);
  assert.equal(book.finished.review,'Memorable.');
  assert.equal(restored.readingNotes[0].bookTitle,'Correct Title');
  assert.equal(loaded.stickyNotes[0].related[0].id,edit.bookId);
  assert.deepEqual(loaded.gardenGrowth,state.gardenGrowth);
});

test('a Reading-only restore previews conflicts and preserves local tasks, rituals, and Stitchbook',()=>{
  const current=freshState(), backup=freshState(), day='2026-11-12', next='2026-11-13';
  current.tasks=[{id:'local',text:'Keep local task',done:false}];
  current.dailyRituals[day]={journal:{done:true,stamp:1},annotate:{title:'Local book'}};
  backup.tasks=[{id:'remote',text:'Incoming task',done:false}];
  backup.dailyRituals[day]={journal:{done:false},annotate:{title:'Incoming book'}};
  backup.dailyRituals[next]={annotate:{title:'Next chapter'}};
  const localCrochet=JSON.stringify({projects:[{id:'keep',name:'Keep this project'}],yarn:[],usage:[]});
  const storage=memoryStorage([[STORAGE_KEY,JSON.stringify(current)],[CROCHET_KEY,localCrochet]]);
  const incoming=readBackup(JSON.stringify(createBackup(backup,memoryStorage(),[])));
  const plan=planBackupRestore(storage,loadState(storage),incoming,new Set(['reading']));
  const [logs]=plan.preview.find(section=>section.id==='reading').details;
  assert.deepEqual([logs.added,logs.replaced],[1,1]);
  const [conflict]=logs.changes.filter(change=>change.action==='Replace');
  const entry=conflict.fields.find(field=>field.field==='entry');
  assert.equal(entry.current.title,'Local book');
  assert.equal(entry.incoming.title,'Incoming book');
  assert.equal(loadState(storage).dailyRituals[day].annotate.title,'Local book');
  applyBackupRestore(storage,plan);
  const restored=loadState(storage);
  assert.deepEqual(restored.tasks.map(task=>task.id),['local']);
  assert.equal(restored.dailyRituals[day].journal.done,true);
  assert.equal(restored.dailyRituals[day].annotate.title,'Incoming book');
  assert.equal(restored.dailyRituals[next].annotate.title,'Next chapter');
  assert.equal(storage.getItem(CROCHET_KEY),localCrochet);
});

test('day recap combines completions and tomorrow’s blocks and drops an undone move',()=>{
  const state=freshState(), now=new Date(2026,10,12,18), tomorrow='2026-11-13';
  const task={id:'review',text:'Review chapter',done:false,date:'2026-11-12',time:'17:00',estimate:30};
  state.tasks=[task];
  state.taskActivity=[{id:'done',text:'Finish worksheet',at:+now}];
  const before=snapshotSchedule(state);
  task.date=tomorrow;
  const after=snapshotSchedule(state);
  state.scheduleMoves=recordScheduleMoves([],before,after,now);
  const recap=summarizeDay(state,state.tasks,now);
  assert.equal(recap.finished[0].text,'Finish worksheet');
  assert.equal(recap.moves[0].to.date,tomorrow);
  assert.equal(recap.blocks[0].task.id,task.id);
  assert.deepEqual(recapMoveTarget(recap.moves[0],new Map([[task.id,task]]),[]),{task:task.id,occurrence:tomorrow});
  assert.deepEqual(recordScheduleMoves(state.scheduleMoves,after,before,now),[]);
});

test('unfinished recap distinguishes today’s blocks and leaves already booked future work out of review',()=>{
  const now=new Date(2026,10,12,18),today='2026-11-12',tomorrow='2026-11-13';
  const tasks=[
    {id:'two',blocks:[{id:'first',date:today,time:'09:00',minutes:20},{id:'second',date:today,time:'12:00',minutes:25}]},
    {id:'past',date:'2026-11-11',time:'09:00',estimate:15},
    {id:'future',blocks:[{id:'booked',date:tomorrow,time:'09:00',minutes:20}]},
    {id:'ready',date:today,waitingFor:{subject:'Feedback'}},
    {id:'done',done:true,date:today}
  ];
  const open=unfinishedRecapItems(tasks,now);
  assert.deepEqual(open.map(({task,blockId,slot})=>[task.id,blockId,slot?.minutes]),[
    ['two','first',20],['two','second',25],['past',null,15],['ready',null,undefined]
  ]);
  assert.equal(new Set(open.map(({key})=>key)).size,open.length);
});

test('day recap prioritizes a first-task pin and carries leave-open decisions through backups',()=>{
  const state=freshState(),now=new Date(2026,10,12,18),day='2026-11-12',tomorrow='2026-11-13';
  state.tasks=[{id:'review',text:'Review chapter',done:false},{id:'class',text:'Read lecture notes',done:false}];
  state.tomorrowPlan={day:tomorrow,taskId:'class',blockId:null};
  state.tomorrowPin={day:tomorrow,taskId:'review'};
  state.recapOpen={day,keys:[unfinishedRecapItems(state.tasks,now)[0].key]};
  const storage=memoryStorage();
  const snapshot=readBackup(JSON.stringify(createBackup(state,storage,[],now)));
  assert.deepEqual(snapshot.state.recapOpen,state.recapOpen);
  assert.equal(summarizeDay(snapshot.state,snapshot.state.tasks,now).firstTask?.id,'review');
});

test('morning preview uses the reserved block and finds the commitment starting at its end',()=>{
  const day='2026-11-13',date=new Date(day+'T12:00'),at=time=>+new Date(day+'T'+time);
  const task={id:'read',text:'Reading',resumeNote:'Review the proof',blocks:[
    {id:'early',date:day,time:'08:00',minutes:30},{id:'reserved',date:day,time:'10:00',minutes:30}
  ]};
  const events=[
    {id:'earlier',title:'Breakfast',start:at('09:00'),end:at('09:30')},
    {id:'overlap',title:'Meeting in progress',start:at('10:25'),end:at('10:45')},
    {id:'class',title:'Physics',start:at('10:30'),end:at('11:30')}
  ];
  const preview=firstTaskMorning(task,date,[task],events,{day,taskId:'read',blockId:'reserved'});
  assert.equal(+preview.booked.start,at('10:00'));
  assert.deepEqual(preview.following,{title:'Physics',start:at('10:30')});
  assert.equal(preview.nextStep,'Review the proof');

  const unbooked={id:'notes',text:'Notes',subtasks:[{text:'Gather sources',done:false}]};
  const openMorning=firstTaskMorning(unbooked,date,[task,unbooked],events);
  assert.equal(openMorning.booked,null);
  assert.deepEqual(openMorning.following,{title:'Reading',start:at('08:00')});
  assert.equal(openMorning.nextStep,'Gather sources');
  assert.equal(firstTaskMorning(task,date,[task],[],{day,taskId:'read',blockId:'reserved'}).following,null);
});

test('earned Garden details stay unique and survive a backup without the original project or book',()=>{
  const state=freshState();
  assert.deepEqual(gardenGrowthMarkup(state.gardenGrowth),{trees:'',lanterns:'',lights:'',reflections:'',stars:'',swallows:'',cairns:''});
  const grove=earnGardenDetail(state.gardenGrowth,'project','studio','Studio portfolio','2026-11-12');
  const earned=earnGardenDetail(grove,'book','["the waves","virginia woolf"]','The Waves · Virginia Woolf','2026-11-19');
  assert.strictEqual(earnGardenDetail(earned,'project','studio','Renamed portfolio','2026-11-20'),earned);
  state.gardenGrowth=earned;

  const restored=readBackup(JSON.stringify(createBackup(state,memoryStorage(),[]))).state;
  assert.deepEqual(restored.gardenGrowth,earned);
  assert.deepEqual(restored.projects,[]);
  assert.deepEqual(restored.dailyRituals,{});
  const art=gardenGrowthMarkup(restored.gardenGrowth);
  assert.equal(art.trees,gardenGrowthMarkup(grove).trees);
  assert.match(art.trees,/winter-scene/);
  assert.match(art.lanterns,/translate\(921 745\)/);
  assert.match(art.lights,/lamp-halo/);
});

test('test stars and milestone cairns retain their details and stable positions through a backup',()=>{
  const state=freshState(),day='2026-11-12';
  const test=earnGardenDetail([],'test','exam','Calculus midterm',day,{result:'94%',detail:'Retake practice set 3'});
  state.gardenGrowth=earnGardenDetail(test,'milestone','first','First public talk',day);
  const before=gardenLandmarkPositions(state.gardenGrowth);
  const restored=readBackup(JSON.stringify(createBackup(state,memoryStorage(),[]))).state;
  assert.deepEqual(gardenLandmarkPositions(restored.gardenGrowth),before);
  assert.equal(restored.gardenGrowth[0].result,'94%');
  assert.equal(restored.gardenGrowth[0].detail,'Retake practice set 3');
  const art=gardenGrowthMarkup(restored.gardenGrowth);
  assert.ok(art.stars.includes(`translate(${before[0].position.slice(0,2).join(' ')})`));
  assert.match(art.cairns,/translate\(792 681\)/);
});

test('milestone work credits completed focus only and surfaces unknown estimates',()=>{
  const tasks=[{task:{id:'reading',estimate:60}},{task:{id:'draft',estimate:20}},
    {task:{id:'finished',estimate:90},done:true},{task:{id:'check'}}];
  const session=(taskId,minutes,outcome='completed')=>({taskId,mode:'focus',outcome,focusMs:minutes*60000});
  assert.deepEqual(remainingProjectWork(tasks,[session('reading',25),session('reading',10,'skipped'),session('draft',45)]),
    {minutes:35,unestimated:1});
});

test('calendar export preserves short and instant events at midnight',()=>{
  const day=new Date(2026,10,11);
  const midnight=day.getTime();
  const short={id:'short',title:'Quick check-in',start:midnight-10000,end:midnight+10000};
  const instant={id:'point',title:'Midnight reminder',start:midnight,end:midnight};
  const previous={id:'previous',title:'Previous day reminder',start:midnight-1000,end:midnight-1000};
  const {content,count}=exportCalendar([],[short,instant,previous],{scope:'day',date:dayKey(day)},day);
  assert.equal(count,2);
  const {events,skipped}=parseCalendarImport(content,day);
  assert.equal(skipped,0);
  assert.deepEqual(events.map(({title,start,end})=>({title,start,end})),
    [short,instant].map(({title,start,end})=>({title,start,end})));
});

function memoryStorage(initial=[]){
  const values=new Map(initial);
  return {
    values,
    get length(){return values.size;},
    key:index=>[...values.keys()][index],
    getItem:key=>values.get(key)??null,
    setItem:(key,value)=>values.set(key,value),
    removeItem:key=>values.delete(key)
  };
}

test('a backup restores linked notes, journal, projects, settings and pending captures on another device',()=>{
  const state=freshState();
  state.settings.focus=45;
  state.tasks.push({id:'read',text:'Read the book',done:false});
  const editedAt=+new Date('2026-11-10T14:30:00Z');
  state.stickyNotes.push({id:'quote',title:'Quote',body:'A passage',taskId:'read',editedAt});
  const journal=[{id:'journal',title:'Evening',body:'Read two chapters',date:'2026-11-10'}];
  const crochet={projects:[{id:'socks',name:'Socks'}],yarn:[],usage:[],timeLog:[]};
  const day=dayKey();
  assert.equal(logCrochetTime(crochet,{projectId:'unknown',date:day,minutes:75}),false);
  assert.equal(logCrochetTime(crochet,{projectId:'socks',date:'2026-02-30',minutes:75}),false);
  assert.equal(logCrochetTime(crochet,{projectId:'socks',date:day,minutes:75}),true);
  const original=memoryStorage([[JOURNAL_KEY,JSON.stringify(journal)],[CROCHET_KEY,JSON.stringify(crochet)]]);
  const capture={key:'native:0123456789abcdef0123456789abcdef',text:'Read chapter 3',createdAt:10};
  const backup=JSON.stringify(createBackup(state,original,[capture]));
  const target=memoryStorage([[CAPTURE_PREFIX+'old','{}'],['unrelated','keep']]);
  restoreBackup(target,readBackup(backup));
  const restored=loadState(target);
  assert.equal(restored.settings.focus,45);
  assert.equal(restored.tasks[0].id,restored.stickyNotes[0].taskId);
  assert.equal(restored.stickyNotes[0].editedAt,editedAt);
  assert.deepEqual(loadJournal(target),journal);
  assert.equal(loadCrochet(target).projects[0].name,'Socks');
  assert.deepEqual(loadCrochet(target).timeLog,crochet.timeLog);
  assert.deepEqual(readCaptures(target).map(note=>note.text),['Read chapter 3']);
  assert.equal(target.getItem(CAPTURE_PREFIX+'old'),null);
  assert.equal(target.getItem('unrelated'),'keep');
});

test('borrowed shelf distinguishes overdue loans and the end of the current local week',()=>{
  const now=new Date(2026,10,25,14);
  const loan=returnBy=>({lender:'Campus library',returnBy});
  assert.equal(borrowedReturnStatus(loan('2026-11-24'),now),'overdue');
  assert.equal(borrowedReturnStatus(loan('2026-11-25'),now),'week');
  assert.equal(borrowedReturnStatus(loan('2026-11-29'),now),'week');
  assert.equal(borrowedReturnStatus(loan('2026-11-30'),now),'later');
  assert.equal(borrowedReturnStatus(loan('2026-11-30'),new Date(2026,10,29,23)),'later');
  assert.equal(borrowedReturnStatus(loan(''),now),'');
  assert.equal(borrowedReturnStatus({returnBy:'2026-11-25'},now),'');
});

test('failed writes roll back the previous backup data and invalid files fail validation',()=>{
  const target=memoryStorage([[STORAGE_KEY,'old state'],[JOURNAL_KEY,'old journal'],[CAPTURE_PREFIX+'old','old capture']]);
  const before=new Map(target.values);
  const setItem=target.setItem;
  let fail=true;
  target.setItem=(key,value)=>{
    if(key===JOURNAL_KEY&&fail){fail=false;throw new Error('Quota exceeded');}
    setItem(key,value);
  };
  const backup=readBackup(JSON.stringify(createBackup(freshState(),memoryStorage(),[])));
  assert.throws(()=>restoreBackup(target,backup),/previous data was restored/);
  assert.deepEqual(target.values,before);
  assert.throws(()=>readBackup('{"data":{}}'),/not a supported/);
});

test('the reading shelf groups matching book logs and finds the last chapter recorded',()=>{
  const books=readingShelf({
    '2026-11-08':{annotate:{title:'The Book',author:'A. Writer',chapters:'Chapter 1\nChapter 2'}},
    '2026-11-09':{annotate:{title:'the  book',author:'a. writer',chapters:'chapter 2\nChapter 3'}},
    '2026-11-10':{annotate:{title:'The Book',author:'A. Writer',chapters:''}},
    '2026-11-11':{annotate:{title:'The Book',author:'Other Writer',chapters:'Chapter 8'}}
  });
  assert.equal(books.length,2);
  const book=books.find(item=>item.author==='A. Writer');
  assert.equal(book.entries.length,3);
  assert.equal(book.chapters.length,3);
  assert.deepEqual(book.last,{date:'2026-11-09',chapter:'Chapter 3'});
});

test('an unfinished page goal carries forward without mixing stopping points from different books',()=>{
  const state=freshState();
  state.dailyRituals={
    '2026-11-08':{annotate:{title:'Tides',chapters:'Chapter 1',position:'Page 25',done:true}},
    '2026-11-09':{annotate:{title:'Dunes',position:'Page 51',done:true}},
    '2026-11-10':{annotate:{title:'tides',goal:'50',goalType:'page',done:false}},
  };
  const {dailyRituals}=loadState(memoryStorage([[STORAGE_KEY,JSON.stringify(state)]]));
  const next=annotationContext(dailyRituals,'2026-11-11');
  assert.deepEqual([next.goalType,next.goal,next.last],['page','50','Page 25']);
  dailyRituals['2026-11-11']={annotate:{title:'Dunes',goal:'80',goalType:'page',done:false}};
  const otherBook=annotationContext(dailyRituals,'2026-11-11',{title:'Tides'});
  assert.deepEqual([otherBook.goal,otherBook.last],['50','Page 25']);
  dailyRituals['2026-11-11']={annotate:{done:true}};
  assert.equal(annotationContext(dailyRituals,'2026-11-12').goal,undefined);
  dailyRituals['2026-11-10'].annotate.done=true;
  assert.equal(annotationContext(dailyRituals,'2026-11-11').goal,undefined);
  assert.equal(annotationContext(dailyRituals,'2026-11-10').goal,'50');
});

test('command search finds text inside records and ranks matching titles first',()=>{
  const action={kind:'Action',title:'Start timer',search:'focus'},
    note={kind:'Note',title:'Ideas',search:'A résumé for the garden'},
    task={kind:'Task',title:'Resume for the garden'},
    journal={kind:'Journal',title:'Tuesday',search:'A draft of the résumé'};
  const entries=[action,note,task,journal];
  assert.deepEqual(matchCommands(entries,''),[action]);
  assert.deepEqual(matchCommands(entries,'resume'),[task,note,journal]);
  assert.deepEqual(matchCommands(entries,'journal resume'),[journal]);
});

test('past journal weeks follow the anniversary across leap days and year boundaries',()=>{
  const entries=[
    {id:'jan',date:'2025-01-01'},{id:'dec',date:'2024-12-30'},{id:'draft',date:'2025-01-02',draft:true},
    {id:'before',date:'2024-12-29'},{id:'after',date:'2025-01-06'},
    {id:'leap',date:'2024-02-29'},{id:'feb',date:'2027-02-28'},{id:'march',date:'2027-03-01'}
  ];
  const reflections=[{week:'2024-12-30'},{week:'2023-12-25'}];
  const anniversary=journalAnniversaries(entries,reflections,'2026-01-01');
  assert.deepEqual(anniversary.map(({year,week,reflection,entries})=>[year,week,reflection,entries.map(entry=>entry.id)]),[
    [2025,'2024-12-30',true,['dec','jan']]
  ]);
  const leap=journalAnniversaries(entries,[],'2028-02-29');
  assert.deepEqual(leap.map(group=>[group.year,group.entries.map(entry=>entry.id)]),[[2027,['feb']],[2024,['leap']]]);
  assert.deepEqual(journalAnniversaries([],[],'2026-01-01'),[]);
});

test('landmark inscriptions survive backup and compare counts include both cutoff dates',()=>{
  const state=freshState();
  state.gardenGrowth=loadGardenGrowth([
    {kind:'project',sourceId:'tree',title:'Research',day:'2026-09-01',inscription:'  For the team.  '},
    {kind:'book',sourceId:'lantern',title:'A book',day:'2026-10-12'},
    {kind:'milestone',sourceId:'cairn',title:'Final draft',day:'2026-10-12',inscription:'A'.repeat(100)},
    {kind:'test',sourceId:'star',title:'Midterm',day:'2026-10-13',inscription:'Only for other landmarks'}
  ]);
  const {state:restored}=readBackup(JSON.stringify(createBackup(state,{getItem:()=>null},[])));
  assert.equal(restored.gardenGrowth[0].inscription,'For the team.');
  assert.equal(restored.gardenGrowth[2].inscription.length,90);
  assert.equal(restored.gardenGrowth[3].inscription,undefined);
  assert.deepEqual(gardenComparison(restored.gardenGrowth,'2026-09-01','2026-10-12','2026-11-14'),
    {before:'2026-09-01',after:'2026-10-12',earlier:1,later:3,added:2});
  assert.equal(gardenComparison(restored.gardenGrowth,'2026-10-12','2026-09-01','2026-11-14'),null);
  assert.equal(gardenComparison(restored.gardenGrowth,'2026-09-01','2026-11-15','2026-11-14'),null);
});

test('Studio layouts use the original scenery for old data and restore separate named designs',()=>{
  const state=freshState();
  assert.deepEqual(state.gardenDesign,defaultGardenDesign);
  const tree={kind:'project',sourceId:'section "A"',title:'First project',day:'2026-09-10'};
  const other={kind:'book',sourceId:tree.sourceId,title:'A book',day:'2026-10-01'};
  const key=gardenLandmarkKey(tree);
  const design=loadGardenDesign({mountains:'highlands',shoreline:'inlet',pavilion:'tea',path:'lanterns',camera:'lake',
    placements:{[key]:{x:1000.3,y:652.7},notJson:{x:10,y:20}}});
  assert.deepEqual(design.placements,{[key]:{x:1000,y:653}});
  state.gardenDesign=design;state.gardenGrowth=[tree,other];
  state.gardenLayouts=[{id:'autumn',name:' Autumn ',design,appearance:{season:'autumn'},through:'2026-09-30'},
    {id:'winter',name:'Winter',design:{...design,placements:{}},appearance:{season:'winter'},through:'2026-02-30'}];
  const {state:restored}=readBackup(JSON.stringify(createBackup(state,{getItem:()=>null},[])));
  assert.deepEqual(restored.gardenDesign,design);
  assert.equal(restored.gardenLayouts[0].name,'Autumn');
  assert.equal(restored.gardenLayouts[0].through,'2026-09-30');
  assert.equal(restored.gardenLayouts[1].through,'');
  const [a,b]=gardenLandmarkPositions(state.gardenGrowth,[],restored.gardenLayouts[0].design.placements);
  assert.deepEqual(a.position.slice(0,2),[1000,653]);
  assert.notDeepEqual(b.position.slice(0,2),[1000,653]);
  const scene=renderLandscape(design);
  assert.match(scene,/viewBox="155 171 1280 720"/);
  assert.match(scene,/data-garden-piece="pavilion" data-variant="tea"/);
  assert.match(scene,/data-garden-piece="path" data-variant="lanterns"/);
  const {scale,x,y}=gardenViewport('lake',1280,720);
  assert.deepEqual([scale,x+155*scale,y+171*scale],[1,0,0]);
});

test('calendar task colors, importance and both media links are portable across backups',()=>{
  const state=freshState();
  state.tasks=[{id:'color',text:'Exam review',done:false,priorityLevel:1,calendarColor:'plum'},
    {id:'legacy',text:'Old task',done:false,calendarColor:'url(fake)'}];
  state.spotify='https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO';
  state.youtube='https://youtu.be/M7lc1UVf-VE';state.mediaSource='youtube';
  const {state:restored}=readBackup(JSON.stringify(createBackup(state,{getItem:()=>null},[])));
  assert.equal(restored.tasks[0].calendarColor,'plum');
  assert.equal(taskPriority(restored.tasks[0]),1);
  assert.equal(restored.tasks[1].calendarColor,'');
  assert.equal(restored.spotify,state.spotify);assert.equal(restored.youtube,state.youtube);
  assert.equal(restored.mediaSource,'youtube');
});
test('YouTube links normalize to official watch and embed URLs',()=>{
  const link='https://youtu.be/M7lc1UVf-VE?list=PL1234567890';
  const content=youtubeContent(link);
  const urls=youtubeLinks(content,'http://localhost:5180');
  assert.equal(new URL(urls.watch).searchParams.get('v'),'M7lc1UVf-VE');
  assert.equal(new URL(urls.embed).searchParams.get('listType'),'playlist');
  assert.equal(new URL(urls.embed).searchParams.get('origin'),'http://localhost:5180');
  assert.deepEqual(youtubeContent('https://www.youtube.com/playlist?list=PL1234567890'),{video:'',list:'PL1234567890'});
  assert.equal(youtubeContent('https://www.youtube.com.other.example/watch?v=M7lc1UVf-VE'),null);
});

test('day templates preserve selected task blocks and report destination overlaps',()=>{
  const source='2026-11-17',target='2026-11-18',state=freshState();
  state.projects.push({id:'lab',name:'Lab'});
  state.tasks.push({id:'write',text:'Lab report',done:true,date:source,time:'09:00',estimate:40,projectId:'lab',
    blocks:[{id:'second',date:source,time:'13:00',minutes:25}]});
  state.calendarEvents.push(
    calendarEventFromFields({title:'Office hours',description:'Ask about methods',startDay:source,endDay:source,startTime:'14:00',endTime:'14:30'},'manual:office'),
    calendarEventFromFields({title:'Appointment',description:'',startDay:target,endDay:target,startTime:'09:15',endTime:'10:00'},'manual:appointment')
  );
  const [template]=loadDayTemplates([{id:'lab-day',name:'Lab day',rows:captureCalendarDay(state.tasks,state.calendarEvents,source)}]);
  const preview=previewCalendarDay(template,target,state.tasks,state.calendarEvents);
  assert.deepEqual(preview.map(entry=>entry.conflicts),[['Appointment'],[],[]]);
  const skippedEvent=copyCalendarDay(template,target,[0,1],state);
  assert.equal(skippedEvent.events.length,0);
  assert.equal(skippedEvent.tasks.length,1);
  assert.equal(skippedEvent.tasks[0].id===state.tasks[0].id,false);
  assert.equal(skippedEvent.tasks[0].done,false);
  assert.equal(skippedEvent.tasks[0].projectId,'lab');
  assert.deepEqual(calendarBlocks(skippedEvent.tasks,new Date(target+'T12:00:00')).map(block=>[block.start,block.end]),[[540,580],[780,805]]);
  const copiedEvent=copyCalendarDay(template,target,[2],state).events[0];
  assert.equal(copiedEvent.manual,true);
  assert.equal(dayKey(new Date(copiedEvent.start)),target);
  assert.equal(state.tasks[0].done,true);
});

test('day templates and pinned resources round-trip in their backup sections',()=>{
  const storage=memoryStorage(),state=freshState();
  const resources=loadProjectResources({pinnedResourceId:'note',resources:[
    {id:'unsafe',title:'Bad link',kind:'link',value:'javascript:alert(1)'},
    {id:'note',title:'Lab protocol',kind:'note',value:'Read section 4'},
    {id:'path',title:'Draft',kind:'path',value:'C:/Labs/draft.md'}
  ]});
  assert.equal(resources.resources.length,2);
  assert.equal(loadProjectResources({pinnedResourceId:'missing',resources:resources.resources}).pinnedResourceId,'');
  state.projects.push({id:'lab',name:'Lab',...resources});
  state.calendarDayTemplates.push(...loadDayTemplates([{id:'lab-day',name:'Lab day',rows:[{kind:'task',title:'Read',allDay:true}]}]));
  storage.setItem(STORAGE_KEY,JSON.stringify(state));
  assert.deepEqual(loadState(storage).projects[0].resources,resources.resources);
  assert.equal(loadState(storage).projects[0].pinnedResourceId,'note');
  assert.deepEqual(loadState(storage).calendarDayTemplates,state.calendarDayTemplates);
  const target=memoryStorage();
  restoreBackup(target,readBackup(JSON.stringify(createBackup(state,storage,[]))));
  assert.equal(loadState(target).projects[0].pinnedResourceId,'note');
  assert.equal(loadState(target).calendarDayTemplates[0].name,'Lab day');
});

test('Garden activities resolve independently, ignore missing layouts, and survive Garden & focus restore',()=>{
  const state=freshState(),storage=memoryStorage();
  state.gardenLayouts=[{id:'trees',name:'Grove'},{id:'lake',name:'Quiet lake'},{id:'path',name:'Lantern path'}];
  state.gardenActivityLayouts={focus:'trees',rest:'lake',shutdown:'path'};
  storage.setItem(STORAGE_KEY,JSON.stringify(state));
  const loaded=loadState(storage),layouts=loaded.gardenLayouts,assignments=loaded.gardenActivityLayouts;
  assert.equal(gardenActivityLayout(layouts,assignments,{mode:'focus'}).id,'trees');
  assert.equal(gardenActivityLayout(layouts,assignments,{mode:'break'}).id,'lake');
  assert.equal(gardenActivityLayout(layouts,assignments,{mode:'break',shutdown:true}).id,'path');
  assert.deepEqual(loadGardenActivityLayouts(assignments,layouts.slice(0,2)),{focus:'trees',rest:'lake'});
  assert.equal(gardenActivityLayout(layouts,{}, {mode:'break'}),undefined);
  const incoming=readBackup(JSON.stringify(createBackup(loaded,storage,[])));
  const target=memoryStorage();
  applyBackupRestore(target,planBackupRestore(target,freshState(),incoming,new Set(['garden'])));
  assert.deepEqual(loadState(target).gardenActivityLayouts,assignments);
});

test('movable Garden buildings use land and water foundations and keep their lights and options through backup',()=>{
  const state=freshState();
  const design=loadGardenDesign({pavilion:'tiered',boat:'junk',lantern:'hex',path:'boardwalk',pavilionPosition:{x:785,y:685},pavilionSize:65});
  assert.equal(pavilionFoundation(design),'stone');
  assert.equal(pavilionFoundation(loadGardenDesign({...design,pavilionPosition:{x:1260,y:601}})),'land');
  assert.equal(pavilionFoundation(loadGardenDesign({...design,foundation:'timber'})),'timber');
  assert.deepEqual(loadGardenDesign({...design,pavilionPosition:{x:1,y:10}}).pavilionPosition,{x:90,y:557});
  const markup=renderLandscape(design);
  assert.match(markup,/data-garden-piece="pavilion" data-variant="tiered"[^>]*><g transform="translate\(785 685\) scale\([^)]*\)" data-foundation="stone"/);
  assert.match(markup,/data-garden-piece="pavilionLights" data-variant="tiered"[^>]*><g transform="translate\(785 685\)/);
  assert.match(markup,/data-garden-piece="boat" data-variant="junk"/);
  state.gardenDesign=design;
  state.gardenLayouts=[{id:'lake',name:'A quieter lake',design:{...design,boat:'none'}}];
  const {state:restored}=readBackup(JSON.stringify(createBackup(state,memoryStorage(),[])));
  assert.deepEqual(restored.gardenDesign,design);
  assert.deepEqual(restored.gardenLayouts[0].design,{...design,boat:'none'});
});

test('resizing an earned landmark preserves its anchor and saves the scale',()=>{
  const state=freshState();
  const item={kind:'project',sourceId:'cedar',title:'Cedar',day:'2026-11-21'};
  const key=gardenLandmarkKey(item);
  state.gardenDesign=loadGardenDesign({landmarkSizes:{[key]:37}});
  const {state:restored}=readBackup(JSON.stringify(createBackup(state,memoryStorage(),[])));
  const [x,y,scale]=gardenLandmarkPositions([item])[0].position;
  assert.equal(restored.gardenDesign.landmarkSizes[key],35);
  assert.deepEqual(gardenLandmarkPositions([item],[],{},restored.gardenDesign.landmarkSizes)[0].position,[x,y,scale*.35]);
});

test('Garden mountain presets have distinct artwork and props survive layout and backup round trips',()=>{
  const presets=Object.keys(gardenPieceOptions.mountains).map(mountains=>renderLandscape(loadGardenDesign({mountains})));
  const mountainMarkup=presets.map(svg=>svg.split('data-garden-piece="mountains"')[1].split('d="M0 548')[0]);
  assert.equal(new Set(mountainMarkup.map(markup=>markup.slice(markup.indexOf('>')))).size,presets.length);
  assert.match(presets[1],/data-summit-snow/);
  const props=loadGardenProps([
    {id:'bridge',kind:'bridge',x:-9,y:711,size:190},
    {id:'lamp',kind:'lantern',x:1451,y:865,size:300},
    {id:'bad',kind:'invalid',x:1,y:2},
    {id:'bad2',kind:'reeds',x:3,y:Infinity}
  ]);
  assert.deepEqual(props.map(prop=>[prop.id,prop.x,prop.size]),[['bridge',32,190],['lamp',1451,200]]);
  const state=freshState(),design=loadGardenDesign({mountains:'summit',props});
  state.gardenDesign=design;
  state.gardenLayouts=[{id:'river',name:'River crossing',design}];
  const {state:restored}=readBackup(JSON.stringify(createBackup(state,memoryStorage(),[])));
  assert.deepEqual(restored.gardenDesign,design);
  assert.deepEqual(restored.gardenLayouts[0].design.props,props);
  const svg=renderLandscape(restored.gardenDesign);
  assert.match(svg,/data-garden-prop="lamp"[^]*?class="garden-prop-light"/);
  assert.equal(svg.split('data-garden-prop="bridge"').length-1,1);
});

test('new waterfront styles and props render and round-trip with a Studio layout',()=>{
  const props=Object.entries(gardenPropTypes).map(([kind,{x,y,category}])=>{
    assert.ok(Object.hasOwn(gardenPropCategories,category));
    return {id:kind,kind,x,y,size:130};
  });
  const state=freshState(),design=loadGardenDesign({
    shoreline:'slate',path:'gravel',pavilion:'shrine',foundation:'terrace',boat:'festival',lantern:'glass',
    props:props.slice(0,gardenPropLimit)
  });
  const svg=renderLandscape(design);
  for(const [piece,style] of [['westBank','slate'],['eastBank','slate'],['path','gravel'],['pavilion','shrine'],['boat','festival']]){
    assert.ok(svg.includes('data-garden-piece="'+piece+'" data-variant="'+style+'">'));
  }
  assert.equal(pavilionFoundation(design),'terrace');
  assert.doesNotMatch(svg,/undefined/);
  state.gardenLayouts=[{id:'water',name:'Terrace',design}];
  const restored=readBackup(JSON.stringify(createBackup(state,memoryStorage(),[]))).state;
  assert.deepEqual(restored.gardenLayouts[0].design,design);
  for(let start=0;start<props.length;start+=gardenPropLimit){
    const batch=props.slice(start,start+gardenPropLimit);
    const copy=loadGardenDesign({...design,props:batch});
    const artwork=renderLandscape(copy);
    assert.doesNotMatch(artwork,/undefined/);
    for(const {kind} of batch){
      const {group,style}=gardenPropTypes[kind];
      const lights=group==='pavilion'||group==='lantern'||style==='lanterns'||['lantern','floater','beacon'].includes(kind);
      assert.equal(artwork.split('data-prop-type="'+kind+'"').length-1,1,kind);
      const body=artwork.split('data-prop-type="'+kind+'"')[1].split('data-garden-prop=')[0];
      assert.equal(body.includes('class="garden-prop-light"'),lights,kind);
    }
  }
  const sky=loadGardenDesign({props:[
    {id:'cloud',kind:'cloud',x:400,y:130,size:65},
    {id:'swallow',kind:'swallow',x:600,y:125,size:75},
    {id:'star',kind:'star',x:650,y:140,size:85},
    {id:'stone',kind:'boulder',x:450,y:130,size:100}
  ]});
  assert.deepEqual(sky.props.map(prop=>prop.y),[130,125,140,446]);
  state.gardenDesign=sky;
  assert.deepEqual(readBackup(JSON.stringify(createBackup(state,memoryStorage(),[]))).state.gardenDesign,sky);
  const skyArtwork=renderLandscape(sky);
  const ridge=skyArtwork.indexOf('data-garden-piece="mountains"');
  const layer=skyArtwork.indexOf('data-garden-piece="skyProps"');
  for(const [id,phase] of [['cloud','sky'],['swallow','day'],['star','night']]){
    const prop=skyArtwork.indexOf(`data-garden-prop="${id}" data-prop-type="${id}" data-prop-phase="${phase}"`);
    assert.ok(layer<prop&&prop<ridge);
  }
  for(const [piece,styles] of Object.entries({pavilion:['watch','cloister'],boat:['cargo','canopy'],lantern:['lotus','window']})){
    const variants=styles.map(style=>renderLandscape(loadGardenDesign({...design,[piece]:style})));
    variants.forEach(svg=>assert.doesNotMatch(svg,/undefined/));
    assert.notEqual(...variants);
  }
  for(const shoreline of ['slate','shallows']){
    const shore=loadGardenDesign({...design,shoreline,foundation:'auto',pavilionPosition:{x:94,y:822}});
    assert.equal(pavilionFoundation(shore),'land');
    assert.equal(pavilionFoundation(loadGardenDesign({...shore,pavilionPosition:{x:650,y:717}})),'stone');
  }
});

test('Garden layer edits preserve position and survive backup and SVG rendering',()=>{
  const props=loadGardenProps([
    {id:'tree',kind:'cherry',x:815,y:691,size:130},
    {id:'rock',kind:'boulder',x:810,y:680,size:95},
    {id:'lamp',kind:'beacon',x:813,y:700,size:65},
    {id:'lake',kind:'ripple',x:815,y:680,band:'back'},
    {id:'flowers',kind:'wildflowers',x:815,y:680,band:'front'}
  ]);
  const order=items=>gardenPropsInOrder(items,'middle').map(({id})=>id);
  assert.deepEqual(order(props),['rock','tree','lamp']);
  const forward=moveGardenPropLayer(props,'rock','forward');
  assert.deepEqual(order(forward),['tree','rock','lamp']);
  const back=moveGardenPropLayer(forward,'lamp','back');
  assert.deepEqual(order(back),['lamp','tree','rock']);
  assert.equal(moveGardenPropLayer(back,'lamp','backward'),back);
  assert.deepEqual(back.map(({id,x,y,size})=>({id,x,y,size})),props.map(({id,x,y,size})=>({id,x,y,size})));
  const state=freshState();
  state.gardenDesign=loadGardenDesign({props:back});
  state.gardenLayouts=[{id:'bank',name:'Lake bank',design:state.gardenDesign}];
  const {state:restored}=readBackup(JSON.stringify(createBackup(state,memoryStorage(),[])));
  assert.deepEqual(restored.gardenLayouts[0].design,state.gardenDesign);
  const svg=renderLandscape(restored.gardenDesign);
  const indices=['data-garden-prop="lake"','data-garden-piece="westBank"','data-garden-prop="lamp"',
    'data-garden-prop="tree"','data-garden-prop="rock"','id="garden-growth-cairns"','data-garden-prop="flowers"'].map(value=>svg.indexOf(value));
  assert.ok(indices.every((value,i)=>value>=0&&(!i||indices[i-1]<value)));
  const dragged=dropGardenPropLayer(back,'tree','front','flowers',true);
  assert.deepEqual(gardenPropsInOrder(dragged,'front').map(prop=>prop.id),['flowers','tree']);
  assert.equal(dropGardenPropLayer(dragged,'tree','sky'),dragged);
  const changed=dragged.map(prop=>prop.id==='tree'?{...prop,locked:true}:prop.id==='lamp'?{...prop,hidden:true}:prop);
  assert.equal(dropGardenPropLayer(changed,'tree','back'),changed);
  assert.equal(moveGardenPropLayer(changed,'tree','back'),changed);
  state.gardenDesign={...state.gardenDesign,props:changed};
  const saved=readBackup(JSON.stringify(createBackup(state,memoryStorage(),[]))).state.gardenDesign;
  assert.deepEqual(saved.props,changed);
  assert.doesNotMatch(renderLandscape(saved),/data-garden-prop="lamp"/);
});

test('Garden group copies keep spacing, scene layers, and stack order near an edge',()=>{
  const originals=loadGardenProps([
    {id:'lamp',kind:'beacon',x:1568,y:878,band:'front',size:125,groupId:'gate'},
    {id:'bridge',kind:'bridge',x:1555,y:868,band:'back',size:70,groupId:'gate',locked:true,rotation:335,flipped:true},
    {id:'tree',kind:'cherry',x:1460,y:883,band:'front'}
  ]);
  assert.equal(gardenPropMoveBounds(originals.slice(0,2),originals[0]).x[1],1568);
  let serial=0;
  const result=duplicateGardenProps(originals,originals[0],()=>`copy-${++serial}`);
  assert.equal(result.id,'copy-2');
  const saved=loadGardenProps(result.props);
  const [lamp,bridge]=saved.filter(prop=>prop.groupId==='copy-1');
  assert.deepEqual([lamp.x-bridge.x,lamp.y-bridge.y,lamp.size,bridge.size,lamp.band,bridge.band],[13,10,125,70,'front','back']);
  assert.equal(bridge.locked,undefined);
  assert.equal(bridge.rotation,-25);
  assert.equal(bridge.flipped,true);
  assert.match(renderLandscape(loadGardenDesign({props:saved})),/data-garden-prop="copy-3"[^>]*rotate\(-25\) scale\(-[\d.]+ [\d.]+\)/);
  assert.deepEqual(gardenPropsInOrder(saved,'front').map(prop=>prop.id),['lamp','copy-2','tree']);
});

test('Garden snaps to nearby anchors and restores edited original scenery',()=>{
  const targets=[{x:820,y:715},{x:821,y:510}];
  assert.deepEqual(snapGardenPoint({x:825,y:751},gardenPropBounds,targets,10),{
    point:{x:820,y:751},guides:{x:targets[0]}
  });
  const state=freshState();
  state.gardenDesign=loadGardenDesign({scenery:{
    'west-tree-2':{x:252,size:145},'east-reeds':{hidden:true},unknown:{hidden:true}
  }});
  const restored=readBackup(JSON.stringify(createBackup(state,memoryStorage(),[]))).state.gardenDesign;
  assert.deepEqual(restored.scenery,{'west-tree-2':{x:252,size:145},'east-reeds':{hidden:true}});
  assert.equal(gardenSceneryObject(restored,'west-tree-2').y,gardenScenery['west-tree-2'].y);
  const svg=renderLandscape(restored);
  assert.match(svg,/data-garden-scenery="west-tree-2" transform="translate\(252 767\)/);
  assert.doesNotMatch(svg,/data-garden-scenery="east-reeds"/);
});

test('Saved Garden arrangements round-trip and retain spacing and layers on placement',()=>{
  const state=freshState();
  state.gardenArrangements=loadGardenArrangements([{id:'walk',name:' Lantern walk ',props:[
    {id:'stone',kind:'ford',x:800,y:690,band:'back',groupId:'bank',groupName:' East bank '},
    {id:'lamp',kind:'beacon',x:850,y:700,band:'front',size:135,rotation:-15,name:' Path lantern ',groupId:'bank'}
  ]}]);
  const restored=readBackup(JSON.stringify(createBackup(state,memoryStorage(),[]))).state;
  assert.deepEqual(restored.gardenArrangements,state.gardenArrangements);
  let id=0;
  const result=placeGardenArrangement([],restored.gardenArrangements[0],{x:1500,y:900},()=>`placed-${++id}`);
  const [stone,lamp]=result.props;
  assert.equal(lamp.y,883);
  assert.deepEqual([lamp.x-stone.x,lamp.y-stone.y,lamp.size,lamp.rotation],[50,10,135,-15]);
  assert.deepEqual([stone.band,lamp.band],['back','front']);
  assert.equal(stone.groupId,lamp.groupId);
  assert.equal(lamp.name,'Path lantern');
  assert.deepEqual([stone.groupName,lamp.groupName],['East bank','East bank']);
  const [single]=loadGardenProps([lamp]);
  assert.equal(single.groupId,undefined);
  assert.equal(single.groupName,undefined);
  assert.equal(single.name,'Path lantern');
  assert.equal(placeGardenArrangement(Array(gardenPropLimit-1),restored.gardenArrangements[0],{x:100,y:700}),null);
});

test('Reading keeps standalone library books, fractional reviews and rereads in backups',()=>{
  const state=freshState();
  const result=saveLibraryBook(state,'',{title:'A personal library',author:'W. Lin',totalPages:410,status:'reading'});
  Object.assign(state,result.changes);
  const [book]=readingShelf(state.dailyRituals,state.readingNotes,state.finishedBooks,state.libraryBooks);
  assert.equal(book.library.totalPages,410);
  assert.equal(book.library.status,'reading');
  assert.deepEqual(book.entries,[]);
  assert.ok(saveLibraryBook(state,'',{title:' A Personal Library ',author:'W. Lin'}).error);
  state.finishedBooks.push({id:'review',title:book.title,author:book.author,finishedOn:'2026-11-16',rating:5.7,
    rereads:[{id:'reread',finishedOn:'2026-11-16',rating:6}]});
  let restored=readBackup(JSON.stringify(createBackup(state,memoryStorage(),[]))).state;
  assert.equal(restored.finishedBooks[0].rating,5.7);
  assert.equal(ratingTier(5),'crystal');
  assert.equal(ratingTier(5.9),'crystal');
  assert.equal(ratingTier(6),'aurora');
  assert.equal(restored.finishedBooks[0].rereads[0].rating,6);
  assert.deepEqual(restored.libraryBooks,state.libraryBooks);
  const edit=editFinishedBook(restored,'review',{title:'The personal library',rating:6,totalPages:410});
  assert.equal(edit.changes.libraryBooks[0].id,edit.bookId);
  assert.equal(edit.changes.finishedBooks[0].rating,6);
});

test('recent Reading books keep the three most recently opened distinct titles and follow edits and Reading restores',()=>{
  const state=freshState();
  const apply=edit=>{assert.ok(!edit.error,edit.error);Object.assign(state,edit.changes);return edit.bookId;};
  const ids=['A','B','C','D'].map(title=>apply(saveLibraryBook(state,'',{title})));
  assert.deepEqual(loadRecentReadingBooks([ids[0],null,ids[0],ids[1],ids[2],ids[3]]),ids.slice(0,3));
  for(const id of [...ids,ids[1]])state.recentReadingBooks=rememberRecentReadingBook(state.recentReadingBooks,id);
  assert.deepEqual(state.recentReadingBooks,[ids[1],ids[3],ids[2]]);
  const renamed=apply(saveLibraryBook(state,ids[1],{title:'B revised'}));
  assert.deepEqual(state.recentReadingBooks,[renamed,ids[3],ids[2]]);
  apply(mergeShelfBooks(state,ids[3],ids[2]));
  assert.deepEqual(state.recentReadingBooks,[renamed,ids[2]]);
  apply(manageShelfBook(state,ids[2],'archive'));
  assert.deepEqual(state.recentReadingBooks,[renamed,ids[2]]);
  const storage=memoryStorage(),backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['reading'])));
  assert.deepEqual(loadState(storage).recentReadingBooks,[renamed,ids[2]]);
  apply(manageShelfBook(state,ids[2],'delete'));
  assert.deepEqual(state.recentReadingBooks,[renamed]);
});

test('Calendar timeline zoom persists with Settings backups and validates old or unknown values',()=>{
  const state=freshState();
  assert.equal(state.settings.calendarZoom,100);
  state.settings.calendarZoom=200;
  assert.equal(loadState({getItem:()=>JSON.stringify(state)}).settings.calendarZoom,200);
  assert.equal(readBackup(JSON.stringify(createBackup(state,memoryStorage(),[]))).state.settings.calendarZoom,200);
  state.settings.calendarZoom=999;
  assert.equal(loadState({getItem:()=>JSON.stringify(state)}).settings.calendarZoom,100);
});

test('pinned task colors normalize and deduplicate custom hex values and survive settings backups',()=>{
  const state=freshState();
  assert.deepEqual(state.settings.favoriteTaskColors,[]);
  state.settings.favoriteTaskColors=loadFavoriteTaskColors(['#AbC','#aabbcc','#123456','jade','invalid',null]);
  assert.deepEqual(state.settings.favoriteTaskColors,['#aabbcc','#123456']);
  assert.deepEqual(loadState({getItem:()=>JSON.stringify(state)}).settings.favoriteTaskColors,state.settings.favoriteTaskColors);
  assert.deepEqual(readBackup(JSON.stringify(createBackup(state,memoryStorage(),[]))).state.settings.favoriteTaskColors,state.settings.favoriteTaskColors);
});

test('sidebar widths and collapsed sections round-trip through settings and backups',()=>{
  const state=freshState();
  assert.equal(state.settings.sidebarLayout.gardenOpen,null);
  const layout=loadSidebarLayout({widths:{garden:455,planner:999,calendars:260,shelf:315,extra:390},
    gardenOpen:false,gardenDone:true,gardenUpcoming:true,plannerCompact:true,calendarCollapsed:true,shelfOpen:true,
    plannerFolded:['today','overdue','today',null]});
  assert.deepEqual(layout.widths,{garden:455,planner:420,calendars:260,shelf:315});
  assert.deepEqual(layout.plannerFolded,['today','overdue']);
  state.settings.sidebarLayout=layout;
  assert.deepEqual(loadState({getItem:()=>JSON.stringify(state)}).settings.sidebarLayout,layout);
  assert.deepEqual(readBackup(JSON.stringify(createBackup(state,memoryStorage(),[]))).state.settings.sidebarLayout,layout);
});

test('task completion sound choices are opt-in and round-trip through backups',()=>{
  assert.equal(loadSoundSettings().completionSound,'silence');
  assert.equal(loadSoundSettings({completionSound:'invalid'}).completionSound,'silence');
  for(const completionSound of Object.keys(completionSounds)){
    const state=freshState();
    state.sounds=loadSoundSettings({completionSound,muted:true,focus:35});
    const restored=readBackup(JSON.stringify(createBackup(state,memoryStorage(),[]))).state;
    assert.equal(restored.sounds.completionSound,completionSound);
    assert.equal(restored.sounds.muted,true);
    assert.equal(restored.sounds.focus,35);
  }
});

test('Reading favorites survive backups, archives, finished-book edits and duplicate merges',()=>{
  const state=freshState();
  const apply=edit=>{assert.ok(!edit.error,edit.error);Object.assign(state,edit.changes);return edit.bookId;};
  state.finishedBooks.push({id:'review',title:'Finished',author:'',finishedOn:'2026-11-16',rating:5});
  const [derived]=readingShelf(state.dailyRituals,state.readingNotes,state.finishedBooks,state.libraryBooks);
  const favorite=id=>state.libraryBooks.find(book=>book.id===id)?.favorite===true;
  apply(manageShelfBook(state,derived.id,'favorite'));
  assert.equal(favorite(derived.id),true);
  Object.assign(state,readBackup(JSON.stringify(createBackup(state,memoryStorage(),[]))).state);
  assert.equal(favorite(derived.id),true);
  apply(manageShelfBook(state,derived.id,'archive'));
  assert.equal(favorite(derived.id),true);
  apply(manageShelfBook(state,derived.id,'restore'));
  const renamed=apply(editFinishedBook(state,'review',{title:'Renamed'}));
  assert.equal(favorite(renamed),true);
  const other=apply(saveLibraryBook(state,'',{title:'Duplicate'}));
  const kept=apply(mergeShelfBooks(state,renamed,other));
  assert.equal(favorite(kept),true);
  apply(manageShelfBook(state,kept,'favorite'));
  assert.equal(favorite(kept),false);
});

test('renaming a library book moves its annotations, collections and linked notes',()=>{
  const state=freshState();
  const added=saveLibraryBook(state,'',{title:'Old title',status:'want'});
  Object.assign(state,added.changes);
  state.dailyRituals['2026-11-16']={annotate:{title:'Old title',chapters:'1'}};
  state.readingCollections=[{id:'collection',books:[added.bookId]}];
  state.stickyNotes=[{id:'note',related:[{kind:'book',id:added.bookId}]}];
  const edit=saveLibraryBook(state,added.bookId,{title:'New title',status:'reading'});
  assert.equal(edit.changes.dailyRituals['2026-11-16'].annotate.title,'New title');
  assert.deepEqual(edit.changes.readingCollections[0].books,[edit.bookId]);
  assert.equal(edit.changes.stickyNotes[0].related[0].id,edit.bookId);
});

test('Calendar reading targets survive the timer break and Planner backup and find the next booking for the same book',()=>{
  const day='2026-12-17',later='2026-12-18',at=+new Date(day+'T13:00:00'),state=freshState(),storage=memoryStorage();
  Object.assign(state,saveLibraryBook(state,null,{title:'The Lake',totalPages:300}).changes);
  const bookId=state.libraryBooks[0].id;
  const task=(id,date)=>({id,text:id,date,time:'13:00',estimate:60,repeat:'none',done:false});
  state.tasks=[task('first',day),task('next',later),task('other',later)];
  state.calendarReadingTargets=[
    calendarReadingTarget({taskId:'first',bookId,from:140,to:165}),
    calendarReadingTarget({taskId:'next',bookId,from:166,to:191}),
    calendarReadingTarget({taskId:'other',bookId:'elsewhere',from:1,to:15})
  ];
  const current=readingTargetForBooking(state.calendarReadingTargets,state.tasks[0],null,day);
  startBlockFocus(state,'first',60*60000,'ratio',at,day);
  state.timer.readingTarget={...current,runId:state.timer.id,startedAt:at,startPage:139};
  settle(state,at+50*60000);
  assert.equal(state.timer.mode,'break');
  assert.equal(state.timer.readingTarget.runId,state.history[0].readingTarget.runId);
  const logged=manageShelfBook(state,bookId,'calendar-log',{from:139,to:153,duration:50*60000,finishedAt:at+50*60000});
  assert.equal(logged.changes.libraryBooks[0].bookmark.last.to,153);
  assert.equal(nextCalendarReadingTarget(state.calendarReadingTargets,state.tasks,current,at).target.taskId,'next');
  const backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['planner'])));
  assert.deepEqual(loadState(storage).calendarReadingTargets,state.calendarReadingTargets);
  const renamed=saveLibraryBook(state,bookId,{title:'The Lake (second edition)'});
  assert.equal(renamed.changes.calendarReadingTargets[0].bookId,renamed.bookId);
  assert.equal(renamed.changes.timer.readingTarget.bookId,renamed.bookId);
});

test('protected calendar gaps round-trip with Calendar availability',()=>{
  const state=freshState(),storage=memoryStorage();
  state.availability=[protectedGap({id:'gap',day:'2026-12-17',from:840,to:900})];
  const backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['calendar'])));
  assert.deepEqual(loadState(storage).availability,state.availability);
});

test('calendar visibility follows event calendars without removing commitments or backup data',()=>{
  const state=freshState();
  state.calendars=loadCalendars([{id:'school',name:' School ',color:'plum'}]);
  state.hiddenCalendars=['school','import:School.ics'];
  const day='2026-11-17';
  const timed=(id,fields)=>({...calendarEventFromFields({title:id,description:'',startDay:day,endDay:day,startTime:'11:00',endTime:'12:00'},id),...fields});
  state.calendarEvents=[timed('default',{}),timed('class',{calendarId:'school'}),timed('import',{manual:false,source:'School.ics'})];
  assert.deepEqual(calendarCatalog(state.calendars,state.calendarEvents).map(item=>item.name),['Personal','School','School']);
  assert.equal(eventCalendarColor(state.calendarEvents[1],state.calendars),'plum');
  assert.deepEqual(visibleCalendarEvents(state.calendarEvents,state.calendars,state.hiddenCalendars).map(event=>event.id),['default']);
  assert.equal(calendarBlocks([],new Date(day+'T12:00:00'),state.calendarEvents).length,3);
  const template={rows:captureCalendarDay([],state.calendarEvents,day)};
  assert.ok(copyCalendarDay(template,'2026-11-18',[0,1,2],state).events.some(event=>event.calendarId==='school'));
  const restored=readBackup(JSON.stringify(createBackup(state,memoryStorage(),[]))).state;
  assert.deepEqual(restored.calendars,state.calendars);
  assert.deepEqual(restored.hiddenCalendars,state.hiddenCalendars);
  assert.deepEqual(restored.calendarEvents,state.calendarEvents);
  assert.equal(calendarSlotMinute(545,1440),540);
  assert.equal(calendarSlotMinute(5000,1440),1425);
});

test('event colors can override or inherit and survive Calendar backups and day templates',()=>{
  const state=freshState();
  assert.equal(state.calendarTheme,'day');
  assert.equal(calendarTheme('session'),'day');
  state.calendarTheme='dusk';
  state.calendars=loadCalendars([{id:'personal',name:'Personal',color:'blue'}]);
  const day='2026-11-17';
  state.calendarEvents=[{...calendarEventFromFields({title:'Reading',description:'',startDay:day,endDay:day,startTime:'11:00',endTime:'12:00'},'one'),calendarId:'personal',color:'rose'}];
  const [event]=state.calendarEvents;
  assert.equal(eventCalendarColor(event,state.calendars),'rose');
  assert.equal(eventCalendarColor({...event,color:''},state.calendars),'blue');
  assert.equal(eventCalendarColor({...event,color:'invalid'},state.calendars),'blue');
  const [template]=loadDayTemplates([{id:'one',name:'Day',rows:captureCalendarDay([],state.calendarEvents,day)}]);
  const [copy]=copyCalendarDay(template,'2026-11-18',[0],state).events;
  assert.equal(copy.color,'rose');
  const storage=memoryStorage(),backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['calendar'])));
  const restored=loadState(storage);
  assert.equal(restored.calendarTheme,'dusk');
  assert.equal(restored.calendarEvents[0].color,'rose');
});

test('custom calendar colors and independently scheduled rituals restore with Calendar',()=>{
  const state=freshState(),storage=memoryStorage();
  assert.equal(customCalendarColor(' #AbC '),'#aabbcc');
  assert.equal(customCalendarColor('#abc; color: red'),'');
  assert.equal(eventColorAttributes('bad" color'), 'data-event-tone=""');
  state.calendars=loadCalendars([{id:'personal',name:'Personal',color:'#012abc'}]);
  state.ritualSchedules.crochet={placement:'timed',days:[1,4],time:'19:30',minutes:45};
  state.ritualSchedules.journal={placement:'allDay',days:[0],time:'19:00',minutes:30};
  const backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  applyBackupRestore(storage,planBackupRestore(storage,freshState(),backup,new Set(['calendar'])));
  const restored=loadState(storage);
  assert.equal(eventCalendarColor({manual:true},restored.calendars),'#012abc');
  assert.deepEqual(restored.ritualSchedules,state.ritualSchedules);
  assert.deepEqual(scheduledRituals(restored.ritualSchedules,new Date(2026,10,16),'timed'),['crochet']);
  assert.deepEqual(scheduledRituals(restored.ritualSchedules,new Date(2026,10,16),'allDay'),[]);
  assert.deepEqual(scheduledRituals(restored.ritualSchedules,new Date(2026,10,22),'allDay'),['journal']);
});

test('shelf arrangement and archive survive reload, and deletion clears derived shelf entries',()=>{
  const storage=memoryStorage(),state=freshState();
  const apply=edit=>{assert.ok(edit.changes,edit.error);Object.assign(state,edit.changes);return edit.bookId;};
  const first=apply(saveLibraryBook(state,'',{title:'Blue',totalPages:280}));
  const second=apply(saveLibraryBook(state,'',{title:'Amber'}));
  state.dailyRituals['2026-11-16']={annotate:{title:'Blue',author:'',chapters:'1',done:true}};
  state.readingNotes=[{id:'note',bookTitle:'Blue',bookAuthor:'',chapter:'1',kind:'quote',text:'A sentence'}];
  state.finishedBooks=[{id:'finished',title:'Blue',author:'',finishedOn:'2026-11-16',rating:6}];
  apply(manageShelfBook(state,first,'move',second));
  apply(manageShelfBook(state,first,'archive'));
  apply(manageShelfBook(state,'','add-shelf'));
  apply(manageShelfBook(state,second,'place',29));
  assert.ok(manageShelfBook(state,undefined,'save-bookend',{position:29,kind:'cat'}).error);
  apply(manageShelfBook(state,undefined,'save-bookend',{position:30,kind:'moon',facing:'right'}));
  assert.ok(manageShelfBook(state,second,'place',30).error);
  storage.setItem(STORAGE_KEY,JSON.stringify(state));
  const loaded=loadState(storage);
  assert.equal(loaded.libraryBooks.find(book=>book.id===first).archived,true);
  assert.equal(loaded.libraryBooks.find(book=>book.id===first).shelfOrder,0);
  assert.equal(loaded.libraryBooks.find(book=>book.id===second).shelfOrder,29);
  assert.equal(loaded.readingShelfRows,3);
  assert.deepEqual(loaded.readingBookends,[{position:30,kind:'moon',facing:'right'}]);
  const backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  const restored=memoryStorage();
  applyBackupRestore(restored,planBackupRestore(restored,freshState(),backup,new Set(['reading'])));
  assert.deepEqual(loadState(restored).readingBookends,loaded.readingBookends);
  apply(manageShelfBook(state,30,'save-bookend',{position:32,kind:'jade'}));
  assert.deepEqual(state.readingBookends,[{position:32,kind:'jade',facing:'left'}]);
  apply(manageShelfBook(state,32,'remove-bookend'));
  assert.deepEqual(state.readingBookends,[]);
  assert.equal(loaded.libraryBooks.find(book=>book.id===first).totalPages,280);
  apply(manageShelfBook(state,first,'restore'));
  assert.equal(state.libraryBooks.find(book=>book.id===first).archived,undefined);
  apply(manageShelfBook(state,first,'delete'));
  assert.deepEqual(state.dailyRituals['2026-11-16'].annotate,{done:true});
  assert.ok(readingShelf(state.dailyRituals,state.readingNotes,state.finishedBooks,state.libraryBooks).every(book=>book.id!==first));
});

test('Reading rooms preserve separate positions and decoration through renames and backups',()=>{
  const storage=memoryStorage(),state=freshState();
  const first=saveLibraryBook(state,'',{title:'Élan'});
  Object.assign(state,first.changes);
  state.readingCollections=[{id:'course',name:'Seminar',kind:'course',books:[first.bookId]},
    {id:'theme',name:'Rereads',kind:'theme',books:[first.bookId]}];
  const second=saveLibraryBook(state,'',{title:'1984'},'course');
  Object.assign(state,second.changes);
  const shelf=()=>readingShelf(state.dailyRituals,state.readingNotes,state.finishedBooks,state.libraryBooks);
  const edit=(id,action,target)=>{
    const result=updateReadingRoom(state.readingCollections[0],shelf(),id,action,target);
    assert.ok(result.collection,result.error);
    state.readingCollections[0]=result.collection;
  };
  edit(first.bookId,'place',17);
  edit('', 'finish','walnut');
  edit(undefined,'save-bookend',{position:18,kind:'cat',facing:'right'});
  assert.ok(updateReadingRoom(state.readingCollections[0],shelf(),first.bookId,'place',18).error);
  assert.equal(readingRoomLayout(state.readingCollections[1],shelf()).slots.get(0).id,first.bookId);
  assert.equal(state.libraryBooks[0].shelfOrder,undefined);
  const renamed=saveLibraryBook(state,first.bookId,{title:'Élan revised'});
  Object.assign(state,renamed.changes);
  const backup=readBackup(JSON.stringify(createBackup(state,storage,[])));
  const restored=memoryStorage();
  applyBackupRestore(restored,planBackupRestore(restored,freshState(),backup,new Set(['reading'])));
  const loaded=loadState(restored);
  assert.deepEqual(loaded.readingCollections,state.readingCollections);
  const room=readingRoomLayout(loaded.readingCollections[0],shelf());
  assert.equal(room.slots.get(17).id,renamed.bookId);
  assert.equal(room.slots.get(18).bookend.kind,'cat');
  assert.equal(room.room.finish,'walnut');
  assert.equal(readingIndexKey('Élan revised'),'E');
  assert.equal(readingIndexKey('1984'),'#');
});
