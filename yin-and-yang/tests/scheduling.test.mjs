import {test} from 'node:test';
import {finishesAfterDeadline} from '../dist/task-deadline.js';
import assert from 'node:assert/strict';
import {addTaskBlock,applyCalendarReplan,calendarTaskBlock,releaseTentativeTaskBooking,replanToday,calendarBlocks,calendarFocusKey,focusTaskQueue,planningEventRanges,tasksWithinTime,timeValue} from '../dist/calendar.js';
import {calendarMoveComparison,displacedDeadlineWork,afternoonReflow,agendaConflicts,agendaGaps,applyDisplacedFocus,breakReturnWindow,catchUpWork,compareStudyWeeks,displacedFocusPlan,draftCatchUp,draftStudyWeek,examStudyBlocks,focusPlanGaps,forecastDeadline,morningFallbackPlan,nextGapForBlock,openingChoices,planDeadline,projectHealth,reminderBookingWindows,scheduleImpact,taskTimeBudget,todayTradeoffs} from '../dist/scheduling.js';
import {completeTask,createsDependencyCycle,dependentsWaitingOnlyOn,freshState,loadState,recordTaskCompletion} from '../dist/state.js';
import {loadRitualSchedules} from '../dist/daily-rituals.js';
import {capacityTaskFit,reviewDayCapacity} from '../dist/day-capacity.js';
import {protectedGap,unavailableRanges} from '../dist/availability.js';
import {calendarTaskLinks} from '../dist/project-planning.js';

const date = (day,hour=0,minute=0) => new Date(2026,10,day,hour,minute);
const event = (title,start,end) => ({title,start:+start,end:+end});

test('protected gaps block booking suggestions and Replan on just the selected date',()=>{
  const day='2026-11-11',now=date(11,14),task={id:'missed',text:'Missed',date:day,time:'12:00',estimate:30};
  const state=freshState();
  state.availability=[protectedGap({id:'free',day,from:14*60,to:15*60})];
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.deepEqual(unavailableRanges(restored.availability,now),[{name:'Protected time',start:840,end:900}]);
  assert.deepEqual(unavailableRanges(restored.availability,date(18)),[]);
  assert.equal(nextGapForBlock([],[],restored.availability,null,30,now,16*60,0).start,900);
  assert.equal(replanToday([task],[],now,null,{cutoff:16*60,availability:restored.availability}).moves[0].to,900);
  assert.equal(replanToday([task],[],now,null,{cutoff:16*60,availability:[]}).moves[0].to,840);
  assert.equal(protectedGap({id:'invalid',day:'2026-11-31',from:0,to:1440}),null);
});

test('Calendar move comparison updates both days, unions booked hours, and leaves buffers out of gaps',()=>{
  const today='2026-11-11',tomorrow='2026-11-12';
  const lab={id:'lab',text:'Lab report',date:today,time:'14:00',estimate:60,deadline:today,deadlineTime:'16:00'};
  const paper={id:'paper',text:'Read paper',deadline:tomorrow};
  const done={id:'done',text:'Submitted',deadline:tomorrow,done:true};
  const events=[
    {...event('Class',date(11,14,30),date(11,15,30)),bufferBefore:20,bufferAfter:30},
    event('Meeting',date(12,10),date(12,11))
  ];
  const before={tasks:[lab,paper,done],events};
  const after={tasks:[{...lab,date:tomorrow,time:'09:30'},paper,done],events};
  const [first,second]=calendarMoveComparison(before,after,date(11,14),{cutoff:1080,cooldown:10});
  assert.deepEqual(
    [first.day,first.bookedBefore,first.bookedAfter,first.gaps,first.deadlines],
    [today,90,60,[{start:840,end:850},{start:960,end:1080}],[{id:'lab',text:'Lab report',deadlineTime:960}]]
  );
  assert.deepEqual(
    [second.day,second.bookedBefore,second.bookedAfter,second.gaps,second.deadlines],
    [tomorrow,60,90,[{start:540,end:560},{start:670,end:1080}],[{id:'paper',text:'Read paper',deadlineTime:1440}]]
  );
  const holiday={day:tomorrow,endDay:'2026-11-13',title:'All-day event'};
  const allDay=calendarMoveComparison(before,{...after,events:[...events,holiday]},date(11,14))[1];
  assert.equal(allDay.allDay,1);
  assert.equal(allDay.bookedAfter,90);
  assert.deepEqual(allDay.gaps,[]);
  assert.equal(lab.date,today);
});

test('Replan compares held and released time and only names bookings selected moves need',()=>{
  const day='2026-11-11',now=date(11,16);
  const missed={id:'missed',text:'Missed work',date:day,time:'14:00',estimate:45,repeat:'none'};
  const heldTask={id:'hold',text:'Tentative work',date:day,time:'16:30',estimate:30,repeat:'none',tentativeOccurrences:[day]};
  const tentative={...event('Tentative class',date(11,16),date(11,16,30)),id:'class',manual:true,tentative:true};
  const tomorrow={...event('Tentative tomorrow',date(12,15),date(12,16)),id:'next',manual:true,tentative:true};
  const tasks=[missed,heldTask],events=[tentative,tomorrow],options={cutoff:17*60};
  const kept=replanToday(tasks,events,now,null,options);
  assert.equal(kept.moves[0].day,'2026-11-12');
  assert.equal(kept.moves[0].releases,undefined);
  const released=replanToday(tasks,events,now,null,{...options,releaseTentative:true});
  assert.equal(released.moves[0].day,day);
  assert.deepEqual(released.moves[0].releases.map(item=>item.eventId||item.taskId),['class','hold']);
  assert.equal(heldTask.time,'16:30');
  assert.equal(tentative.skippedOccurrence,undefined);
  const saved=loadState({getItem:()=>JSON.stringify({...freshState(),tasks:tasks.map(task=>({...task,done:false})),calendarEvents:events})});
  const task=saved.tasks.find(task=>task.id==='hold');
  assert.equal(calendarTaskBlock(task,null,day).tentative,true);
  assert.equal(saved.calendarEvents[0].tentative,true);
  assert.equal(releaseTentativeTaskBooking(task,null,day),true);
  assert.equal(task.time,'');
  assert.equal(task.done,false);
  assert.equal(calendarTaskBlock(task,null,day),null);
});

test('Replan keeps started, pinned, and fixed tentative bookings occupied',()=>{
  const day='2026-11-11',now=date(11,16);
  const missed={id:'missed',text:'Missed work',date:day,time:'14:00',estimate:30,repeat:'none'};
  const pinned={id:'hold',text:'Protected work',date:day,time:'16:30',estimate:30,repeat:'none',
    tentativeOccurrences:[day],pinnedOccurrences:[day]};
  const started={...event('Started class',date(11,15,55),date(11,16,30)),id:'started',manual:true,tentative:true};
  const fixed={...pinned,pinnedOccurrences:[],flexibility:{mode:'fixed'}};
  for(const protectedTask of [pinned,fixed]){
    const plan=replanToday([missed,protectedTask],[started],now,null,{cutoff:17*60,releaseTentative:true});
    assert.equal(plan.moves[0].day,'2026-11-12');
    assert.equal(plan.tentative,undefined);
  }
});

test('only the last unfinished prerequisite unlocks a dependent task',()=>{
  const analysis={id:'analysis',repeat:'none'},data={id:'data',repeat:'daily'};
  const report={id:'report',prerequisiteIds:['analysis','data']};
  const reading={id:'reading',prerequisiteIds:['analysis']};
  const completed={id:'done',done:true,prerequisiteIds:['analysis']};
  const skipped={id:'skipped',skipped:true,prerequisiteIds:['analysis']};
  const tasks=[analysis,data,report,reading,completed,skipped];
  assert.deepEqual(dependentsWaitingOnlyOn(tasks,analysis.id).map(task=>task.id),['reading']);
  assert.deepEqual(dependentsWaitingOnlyOn(tasks,data.id),[]);
  completeTask(analysis,true,date(12));
  assert.deepEqual(dependentsWaitingOnlyOn(tasks,data.id).map(task=>task.id),['report']);
  completeTask(data,true,date(12));
  assert.deepEqual(dependentsWaitingOnlyOn(tasks,data.id),[]);
  completeTask(analysis,false,date(13));
  assert.deepEqual(dependentsWaitingOnlyOn(tasks,analysis.id).map(task=>task.id),['report','reading']);
});

test('a non-overlapping booking can take the last continuous opening before an exact deadline',()=>{
  const state=freshState(),now=date(11,16),day='2026-11-11';
  const task={id:'lab',text:'Lab report',deadline:day,deadlineTime:'17:00',estimate:45};
  const tasks=[task,{...task,id:'later',deadline:'2026-11-12'},
    {...task,id:'finished',done:true},{...task,id:'waiting',waitingFor:{subject:'Feedback'}},
    {...task,id:'later-start',startAfter:'2026-11-12'}];
  state.tasks=tasks;
  const before={tasks,events:[]};
  const proposal=event('Proposed',date(11,16,25),date(11,16,35));
  const warnings=displacedDeadlineWork(state,before,{tasks,events:[proposal]},now);
  assert.deepEqual(warnings.map(({task,minutes,lost})=>[task.id,minutes,lost]),[
    ['lab',45,{date:day,start:960,end:1020}]
  ]);
  assert.deepEqual(displacedDeadlineWork(state,before,{tasks,events:[event('Later',date(11,17,15),date(11,18))]},now),[]);
  assert.deepEqual(displacedDeadlineWork(state,before,{tasks,events:[proposal]},now,[task.id]),[]);
});

test('a move that frees a suitable opening produces no last-slot warning',()=>{
  const state=freshState(),now=date(11,15),day='2026-11-11';
  const task={id:'exam',text:'Exam prep',estimate:45,deadline:day,deadlineTime:'17:00'};
  const tasks=[task];
  state.tasks=tasks;
  const prior=event('Old place',date(11,15),date(11,16));
  const moved=event('New place',date(11,16),date(11,17));
  assert.deepEqual(displacedDeadlineWork(state,{tasks,events:[prior]},{tasks,events:[moved]},now),[]);
  assert.equal(displacedDeadlineWork(state,{tasks,events:[prior]},{tasks,events:[prior,moved]},now).length,1);
});

test('tomorrow’s fallback uses the first buffered opening and shows a later slot for the main task',()=>{
  const state=freshState(),now=date(12,18),tomorrow=date(13),day='2026-11-13';
  const main={id:'report',text:'Lab report',estimate:45};
  state.tasks=[main];
  state.calendarEvents=[{...event('Class',date(13,9,30),date(13,10,30)),bufferBefore:10,bufferAfter:10}];
  state.availability=[{days:[tomorrow.getDay()],start:'11:30',end:'21:00'}];
  const plan=morningFallbackPlan(state,state.tasks,tomorrow,main,45,15,now);
  assert.deepEqual(plan,{day,first:{day,start:540,end:560},next:{day,start:640,end:685},short:true,fallbackFits:true});
  assert.equal(morningFallbackPlan(state,state.tasks,tomorrow,main,45,25,now).fallbackFits,false);
  assert.deepEqual(morningFallbackPlan(state,state.tasks,tomorrow,main,75,15,now).next,{day:'2026-11-14',start:540,end:615});
  main.date=day;main.time='10:40';
  assert.deepEqual(morningFallbackPlan(state,state.tasks,tomorrow,main,45,15,now).next,{day,start:640,end:685,booked:true});
});

test('the shorter fallback is optional when the first opening already fits the main task',()=>{
  const state=freshState(),now=date(12,18),tomorrow=date(13);
  const main={id:'report',text:'Lab report',estimate:45};
  state.tasks=[main];
  const plan=morningFallbackPlan(state,state.tasks,tomorrow,main,45,15,now);
  assert.equal(plan.short,false);
  assert.equal(plan.fallbackFits,false);
  assert.deepEqual(plan.next,{day:'2026-11-13',start:540,end:585});
});

test('displacing booked work previews a buffered opening and swaps only the time left',()=>{
  const day='2026-11-12',now=date(12,14,20),state=freshState();
  const source={id:'lab',text:'Lab',date:day,time:'14:00',estimate:60,repeat:'daily'};
  const target={id:'read',text:'Read',date:day,time:'17:00',estimate:45};
  state.tasks=[source,target];
  state.calendarEvents=[{...event('Class',date(12,15,5),date(12,16)),bufferBefore:5,bufferAfter:10}];
  const plan=displacedFocusPlan(state,state.tasks,target,now);
  assert.equal(plan.minutes,40);
  assert.equal(plan.swap.start,17*60);
  assert.deepEqual(plan.opening,{date:day,start:16*60+10});
  assert.equal(source.occurrenceMinutes,undefined);
  const newBooking=applyDisplacedFocus(plan,'swap');
  assert.equal(source.occurrenceMinutes[day],20);
  assert.deepEqual(source.blocks.map(({date,time,minutes,taskDay})=>[date,time,minutes,taskDay]),[[day,'17:00',40,day]]);
  assert.equal(target.occurrenceTimes[day],'');
  assert.equal(newBooking.time,'14:20');
  assert.equal(newBooking.minutes,40);
  assert.equal(source.estimate,60);
  assert.equal(source.repeat,'daily');
});

test('pinned booked work offers no plan changes and an unscheduled swap keeps displaced work open',()=>{
  const day='2026-11-12',now=date(12,14),state=freshState();
  const source={id:'lab',text:'Lab',date:day,time:'14:00',estimate:60,pinnedOccurrences:[day]};
  const target={id:'read',text:'Read',estimate:45};
  state.tasks=[source,target];
  assert.equal(displacedFocusPlan(state,state.tasks,source,now),null);
  const pinned=displacedFocusPlan(state,state.tasks,target,now);
  assert.match(pinned.reason,/protected/);
  assert.equal(pinned.swap,null);
  assert.equal(pinned.opening,null);
  source.pinnedOccurrences=[];
  const plan=displacedFocusPlan(state,state.tasks,target,now);
  assert.equal(plan.swap.other,null);
  assert.ok(applyDisplacedFocus(plan,'swap'));
  assert.equal(source.occurrenceTimes[day],'');
  assert.equal(source.blocks,undefined);
  assert.equal(source.done,undefined);
});

test('early break fit respects calendar buffers and uses only reclaimed time on an open day',()=>{
  const now=date(12,14),until=+date(12,14,8);
  const meetings=[{...event('Class',date(12,14,35),date(12,15,20)),bufferBefore:10}];
  assert.equal(breakReturnWindow([],meetings,[],now,until,{buffer:5}).minutes,25);
  assert.equal(breakReturnWindow([],meetings,[],date(12,14,26),until,{buffer:5}).minutes,0);
  assert.equal(breakReturnWindow([],[],[],now,until).minutes,8);
  assert.equal(breakReturnWindow([],[],[],date(12,14,5),until).minutes,3);
});

test('Today’s plan finds only interior gaps and respects overlaps, hidden commitments, and overnight buffers',()=>{
  const events=[
    event('Study',date(13,22,10),date(13,22,40)),
    event('Overlapping block',date(13,22,30),date(13,23)),
    {...event('Hidden appointment',date(13,23,30),date(13,23,40)),bufferAfter:10},
    {...event('Lab',date(14,0,40),date(14,1,15)),bufferBefore:30,bufferAfter:10},
    event('Final block',date(14,1,45),date(14,2))
  ];
  const days=[{date:date(13),offset:0,from:1320,to:1440},{date:date(14),offset:1440,from:0,to:120}];
  const blocks=[{at:1330,end:1360},{at:1350,end:1380},{at:1480,end:1515},{at:1545,end:1560}];
  assert.deepEqual(focusPlanGaps(blocks,days,{tasks:[],events,availability:[],cooldown:5}),[
    {start:1385,end:1405},{start:1430,end:1450},{start:1525,end:1540}
  ]);
});

test('reminder slots respect a running timer, event buffers, and timed rituals',()=>{
  const state=freshState(),task={id:'reminded',text:'Review',repeat:'none'};
  state.timer={...state.timer,status:'running',remaining:40*60000,endAt:+date(12,14,40)};
  state.replanCutoff='17:00';
  state.planningCooldown=0;
  state.calendarEvents=[{...event('Lab',date(12,14,45),date(12,15,20)),bufferAfter:10}];
  state.ritualSchedules=loadRitualSchedules({journal:{placement:'timed',time:'15:50',minutes:30}});
  assert.deepEqual(reminderBookingWindows(state,[task],task,date(12),date(12,14,15)),[
    {start:880,end:885},{start:930,end:950},{start:980,end:1020}
  ]);
});

test('weekly planning uses linked milestone dates and the saved blocks appear on Calendar',()=>{
  const task={id:'report',text:'Review results',projectId:'lab',estimate:40,repeat:'none'};
  const dependent={id:'submit',text:'Submit report',projectId:'lab',estimate:20,prerequisiteIds:[task.id]};
  const unscheduled={id:'other',text:'Sort references',estimate:10};
  const tasks=[task,dependent,unscheduled];
  const projects=[{id:'lab',milestones:[{name:'Lab hand-in',date:'2026-11-12',taskIds:[task.id,dependent.id]}]}];
  const input={tasks,projects,events:[],history:[],availability:[],tasksById:new Map(tasks.map(item=>[item.id,item]))};
  const settings={date:'2026-11-12',start:540,end:660,capacity:120};
  const now=date(12,8),draft=draftStudyWeek(input,settings,now);
  const [slot]=draft.days[0].slots;
  assert.equal(slot.taskId,task.id);
  assert.equal(slot.minutes,40);
  assert.deepEqual(draftStudyWeek(input,{...settings,proposed:[slot]},now).invalid,[]);
  assert.equal(draft.days[0].slots.length,1);
  addTaskBlock(task,slot.date,timeValue(slot.start),slot.minutes);
  const [block]=calendarBlocks(tasks,now);
  assert.equal(block.task,task);
  assert.equal(task.deadline,undefined);
  assert.deepEqual([...calendarTaskLinks(tasks,projects).get(task.id)],['Milestone · Lab hand-in','Prerequisite for Submit report']);
});

test('catch-up review credits future bookings and identifies the latest missed repeat and held work',()=>{
  const now=date(13,10);
  const tasks=[
    {id:'report',text:'Report',deadline:'2026-11-10',estimate:70,blocks:[{id:'report-booked',date:'2026-11-14',time:'10:00',minutes:20}]},
    {id:'repeat',text:'Quiz practice',date:'2026-11-01',repeat:'daily',completions:['2026-11-12'],excludedDays:['2026-11-11']},
    {id:'waiting',text:'Email',date:'2026-11-08',waitingFor:{subject:'a reply'}},
    {id:'missed',text:'Clean up',blocks:[{id:'missed-block',date:'2026-11-09',time:'10:00',minutes:20}]},
    {id:'done',text:'Done',date:'2026-11-10',done:true}
  ];
  const work=catchUpWork(tasks,[],new Map(tasks.map(task=>[task.id,task])),now);
  assert.equal(work.find(row=>row.task.id==='report').minutes,50);
  assert.equal(work.find(row=>row.task.id==='repeat').occurrence,'2026-11-10');
  assert.equal(work.find(row=>row.task.id==='waiting').hold,'Waiting for a reply');
  assert.equal(work.find(row=>row.task.id==='missed').source,'Missed block');
  assert.equal(work.some(row=>row.task.id==='done'),false);
});

test('catch-up draft respects a short daily budget, hidden commitments, timed rituals, and selected work',()=>{
  const now=date(13,9);
  const tasks=[
    {id:'report',text:'Report',deadline:'2026-11-10',estimate:80},
    {id:'other',text:'Other work',date:'2026-11-10',estimate:90},
    {id:'deferred',text:'Deferred',date:'2026-11-10',estimate:25,snoozedUntil:'2026-11-16'}
  ];
  const work=catchUpWork(tasks,[],new Map(tasks.map(task=>[task.id,task])),now);
  const selected=new Map([['report',{occurrence:null,minutes:80}],['deferred',{occurrence:null,minutes:25}]]);
  const draft=draftCatchUp({tasks,events:[{...event('Class',date(13,9),date(13,10)),bufferAfter:15}],
    availability:[],ritualsForDate:day=>day.getDate()===13?[{start:615,end:640}]:[],
    todayCapacity:65,todayUsed:35,todayFrom:0,capacity:90,cutoff:690,cooldown:5},
  work,selected,{days:2,limit:40,tomorrow:false},now);
  assert.deepEqual(draft.days.map(day=>day.slots.map(({taskId,start,minutes})=>[taskId,start,minutes])),
    [[['report',645,30]],[['report',540,40]]]);
  assert.deepEqual(draft.leftovers.map(({title,minutes})=>[title,minutes]),[['Report',10],['Deferred',25]]);
  assert.equal(tasks[0].deadline,'2026-11-10');
});

test('afternoon reflow shortens study, moves a flexible event with its buffers, and keeps fixed work in place',()=>{
  const day='2026-11-13', now=date(13,13,25);
  const study=(id,time,estimate,extra={})=>({id,text:id,date:day,time,estimate,...extra});
  const plan=afternoonReflow({day,from:780,delay:25,cutoff:1080,cooldown:5,
    tasks:[study('Reading','13:25',60),study('Exam','15:00',30,{pinnedOccurrences:[day]}),study('Later work','17:00',30)],
    events:[
      event('Meeting',date(13,12,30),date(13,13)),
      event('Class',date(13,14,15),date(13,15)),
      {...event('Office hours',date(13,14),date(13,14,30)),id:'office',manual:true,bufferBefore:10,bufferAfter:5,flexibility:{mode:'flexible'}}
    ]},now);
  assert.deepEqual(plan.moves.map(({title,to,minutes})=>[title,to,minutes]),[
    ['Reading',810,35],['Office hours',945,30]
  ]);
  assert.deepEqual(plan.unplaced,[]);
  assert.deepEqual(plan.conflicts,[]);
});

test('afternoon reflow reserves blocks that cannot fit instead of moving another block over them',()=>{
  const day='2026-11-13', now=date(13,13,25);
  const study=(id,time,estimate,extra={})=>({id,text:id,date:day,time,estimate,...extra});
  const plan=afternoonReflow({day,from:780,delay:25,cutoff:870,
    tasks:[study('Reading','13:00',40),study('Must finish','13:45',45,{minimumUsefulMinutes:45})],
    events:[event('Class',date(13,13,15),date(13,13,30))]},now);
  assert.deepEqual(plan.moves.map(({title,to,minutes})=>[title,to,minutes]),[['Reading',810,15]]);
  assert.deepEqual(plan.unplaced,[{title:'Must finish',start:825,end:870}]);
  assert.deepEqual(plan.conflicts,[{title:'Class',start:795,end:805}]);
});

test('released time offers ready work and a useful part of tomorrow without moving pins or overlapping buffers',()=>{
  const state=freshState(),tomorrow='2026-11-14',today='2026-11-13',now=date(13,13);
  state.planningCooldown=5;
  state.tasks=[
    {id:'waiting',text:'Waiting',estimate:25,waitingFor:{subject:'Feedback'}},
    {id:'ready',text:'Read chapter',estimate:20},
    {id:'pinned',text:'Pinned quiz',date:tomorrow,time:'09:00',estimate:25,pinnedOccurrences:[tomorrow]},
    {id:'booked',text:'Study',date:tomorrow,time:'10:00',estimate:60}
  ];
  state.calendarEvents=[event('Class',date(13,13,40),date(13,14))];
  const opening={start:+date(13,13,10),end:+date(13,14)};
  const {ready,tomorrow:move}=openingChoices(state,state.tasks,opening,now);
  assert.deepEqual([ready.taskId,ready.date,ready.start,ready.minutes],['ready',today,790,20]);
  assert.deepEqual([move.taskId,move.source.occurrence,move.start,move.minutes],['booked',tomorrow,790,25]);
  state.tasks[3].pinnedOccurrences=[tomorrow];
  assert.equal(openingChoices(state,state.tasks,opening,now).tomorrow,null);
  state.dayCapacity={day:today,mode:'light'};
  state.studyCapacity=30;
  assert.equal(openingChoices(state,state.tasks,opening,now).ready,null);
});

test('cautious estimates use only free time around automatic and edited weekly blocks',()=>{
  const task={id:'report',text:'Report',estimate:30,cautiousEstimate:70,deadline:'2026-11-13'};
  const input={tasks:[task],events:[],history:[],availability:[],tasksById:new Map([[task.id,task]])};
  const settings={date:'2026-11-13',start:540,end:600,capacity:60,cooldown:5};
  const now=date(13,8);
  const draft=draftStudyWeek(input,settings,now);
  assert.equal(draft.days[0].slots[0].minutes,30);
  assert.deepEqual(draft.cautious.days[0],{date:task.deadline,minutes:25,before:25,after:0});
  assert.equal(draft.cautious.risks[0].unplaced,15);
  assert.equal(draft.risks.length,0);
  const proposed=[{...draft.days[0].slots[0],start:560}];
  const edited=draftStudyWeek(input,{...settings,proposed},now);
  assert.deepEqual(edited.days[0].slots,proposed);
  assert.deepEqual(edited.cautious.days[0],{date:task.deadline,minutes:20,before:20,after:0});
  assert.equal(edited.cautious.risks[0].unplaced,20);
  assert.equal(edited.cautious.days[1].minutes,0);
});

test('cautious estimates credit focus and existing bookings and survive reload',()=>{
  const state=freshState(),now=date(13,8);
  state.tasks=[{id:'paper',text:'Paper',done:false,estimate:45,cautiousEstimate:75,deadline:'2026-11-13',
    blocks:[{id:'reserved',date:'2026-11-13',time:'09:00',minutes:15}]}];
  state.taskTemplates=[{id:'template',name:'Paper',estimate:45,cautiousEstimate:75}];
  const saved=loadState({getItem:()=>JSON.stringify(state)});
  assert.equal(saved.taskTemplates[0].cautiousEstimate,75);
  const [task]=saved.tasks;
  assert.equal(task.cautiousEstimate,75);
  const input={tasks:[task],events:[],history:[{taskId:task.id,mode:'focus',outcome:'completed',focusMs:50*60000,finishedAt:+now}],
    availability:[],tasksById:new Map([[task.id,task]])};
  const draft=draftStudyWeek(input,{date:task.deadline,start:540,end:600,capacity:60,cooldown:5},now);
  assert.equal(draft.days[0].slots.length,0);
  assert.equal(draft.cautious.minutes,10);
  assert.equal(draft.cautious.days[0].minutes,10);
  assert.equal(draft.cautious.risks.length,0);
});

test('Light capacity survives reload for today, counts focus across midnight, and protects near deadlines and prerequisites',()=>{
  const day='2026-11-13', now=date(13,10);
  const state=freshState();
  state.studyCapacity=100;
  state.dayCapacity={day,mode:'light'};
  state.history=[
    {id:'focus',mode:'focus',outcome:'skipped',finishedAt:+date(13,0,10),focusMs:30*60000},
    {id:'rest',mode:'break',outcome:'completed',finishedAt:+date(13,9),focusMs:15*60000}
  ];
  state.tasks=[
    {id:'report',text:'Report',deadline:'2026-11-15',estimate:15,prerequisiteIds:['data']},
    {id:'data',text:'Read data',estimate:10,prerequisiteIds:['source']},
    {id:'source',text:'Find source',estimate:5},
    {id:'booking',text:'Booked study',date:day,time:'12:00',estimate:5},
    {id:'flex',text:'Organize',estimate:10},
    {id:'unknown',text:'Unestimated'}
  ].map(task=>({...task,done:false}));
  const saved=loadState({getItem:()=>JSON.stringify(state)});
  const review=reviewDayCapacity(saved,saved.tasks,now);
  assert.deepEqual([review.mode,review.capacity,review.used,review.remaining,review.flexible],['light',50,10,40,5]);
  assert.deepEqual(review.protectedTasks.map(({task})=>task.id),['report','data','source','booking']);
  assert.deepEqual(review.deferred.map(({task})=>task.id),['flex']);
  assert.equal(capacityTaskFit(focusTaskQueue(saved.tasks,now),review,30).task.id,'source');
  const tomorrow=reviewDayCapacity(saved,saved.tasks,date(14,9));
  assert.deepEqual([tomorrow.mode,tomorrow.capacity,tomorrow.used],['normal',100,0]);
});

test('capacity limits Garden suggestions, keeps the next block out, and prefers lighter work at equal priority',()=>{
  const state=freshState(),now=date(13,10),day='2026-11-13';
  state.studyCapacity=60;
  state.dayCapacity={day,mode:'light'};
  state.tasks=[
    {id:'heavy',energy:'demanding',estimate:30},
    {id:'short',energy:'light',estimate:15},
    {id:'long',energy:'demanding',estimate:85}
  ];
  const pick=(window,next)=>capacityTaskFit(state.tasks,reviewDayCapacity(state,state.tasks,now),window,next)?.task.id;
  assert.equal(pick(100),'short');
  assert.equal(pick(25,'short'),undefined);
  state.dayCapacity.mode='full';
  assert.equal(reviewDayCapacity(state,state.tasks,now).capacity,90);
  assert.equal(pick(100),'heavy'); // The 85-minute task also needs a timer break.
});

test('full-day agenda windows respect event buffers, availability and cooldowns across midnight',()=>{
  const tasks=[
    {id:'before',text:'Late work',date:'2026-11-12',time:'23:45',estimate:12},
    {id:'after',text:'Early work',date:'2026-11-14',time:'00:03',estimate:20}
  ];
  const events=[{...event('Lab',date(13,9),date(13,10)),bufferBefore:30,bufferAfter:15}];
  const availability=[{days:[date(13).getDay()],start:'11:00',end:'12:00'}];
  assert.deepEqual(agendaGaps(tasks,events,availability,date(13),1440,5,0),[
    {start:2,end:510},{start:615,end:660},{start:720,end:1438}
  ]);
  assert.deepEqual(agendaGaps(tasks,[{day:'2026-11-13',endDay:'2026-11-14'}],availability,date(13),1440,5,0),[]);
});

test('next gap fits a complete block and ignores only the source reservation',()=>{
  const today='2026-11-13',tomorrow='2026-11-14',now=date(13,11);
  const source={taskId:'lab',blockId:'move',occurrence:tomorrow};
  const tasks=[{id:'lab',text:'Lab',blocks:[
    {id:'move',date:tomorrow,time:'09:10',minutes:45},
    {id:'keep',date:tomorrow,time:'10:10',minutes:30}
  ]}];
  const events=[{...event('Meeting',date(14,8,30),date(14,9,5)),bufferAfter:10}];
  const availability=[{days:[now.getDay()],start:'11:00',end:'12:00'}];
  assert.deepEqual(nextGapForBlock(tasks,events,availability,source,45,now,720,5),{date:tomorrow,start:555});
  assert.deepEqual(nextGapForBlock(tasks,events,availability,source,60,now,720,5),{date:tomorrow,start:645});
  assert.equal(nextGapForBlock(tasks,events,availability,source,181,now,720,5),null);
});

test('agenda conflicts report each actual overlap once, clipped to the requested day',()=>{
  const minute=60000,day='2026-11-13';
  const tasks=[{id:'overnight',text:'Overnight',date:'2026-11-12',time:'23:45',estimate:45},
    {id:'done',text:'Finished',date:day,time:'00:12',estimate:30,done:true}];
  const meeting={...event('Meeting',date(13,0,10),date(13,0,35)),bufferAfter:30};
  const handoff=event('Handoff',date(13,0,35),date(13,0,40));
  const report=events=>agendaConflicts(tasks,events,date(13)).map(({first,second,start,end})=>[first.title,second.title,(end-start)/minute]);
  assert.deepEqual(report([meeting,handoff]),[['Overnight','Meeting',20]]);
  assert.deepEqual(report([meeting,handoff,{title:'Retreat',day,endDay:'2026-11-14'}]),[
    ['Overnight','Retreat',30],['Overnight','Meeting',20],['Retreat','Meeting',25],['Retreat','Handoff',5]
  ]);
});

test('task time budget deduplicates bookings and counts only that task’s recorded focus',()=>{
  const minute=60000,day='2026-11-13',now=date(13,10,30),started=+date(13,9);
  const task={id:'lab',estimate:90,blocks:[
    {id:'early',date:day,time:'08:00',minutes:30},
    {id:'current',date:day,time:'10:00',minutes:60},
    {id:'overlap',date:day,time:'10:45',minutes:30}
  ]};
  const history=[
    {mode:'focus',taskId:'lab',outcome:'completed',finishedAt:started-10*minute,focusMs:10*minute,day},
    {mode:'focus',taskId:'other',outcome:'skipped',finishedAt:started+15*minute,focusMs:15*minute,replay:[
      {action:'start',at:started,taskId:'other'},
      {action:'switch',at:started+10*minute,taskId:'lab'},
      {action:'skip',at:started+15*minute,taskId:'lab'}
    ]},
    {mode:'break',taskId:'lab',finishedAt:started+30*minute,focusMs:10*minute}
  ];
  assert.deepEqual(taskTimeBudget(task,history,now),{estimateMs:90*minute,loggedMs:15*minute,bookedMs:45*minute,remainingMs:75*minute});
});

test('recurring task time budget keeps moved blocks and logs with their original occurrence',()=>{
  const minute=60000,day='2026-11-13',tomorrow='2026-11-14';
  const task={id:'lab',date:day,repeat:'daily',estimate:50,blocks:[
    {id:'moved',date:tomorrow,taskDay:day,time:'10:00',minutes:20},
    {id:'next',date:tomorrow,time:'11:00',minutes:40}
  ]};
  const history=[
    {mode:'focus',taskId:'lab',day:tomorrow,finishedAt:+date(14,9),focusMs:10*minute,
      calendarBlock:{blockId:'moved',occurrence:tomorrow}},
    {mode:'focus',taskId:'lab',day:tomorrow,finishedAt:+date(14,9,30),focusMs:20*minute}
  ];
  assert.deepEqual(taskTimeBudget(task,history,date(14,9,45),day),{estimateMs:50*minute,loggedMs:10*minute,bookedMs:20*minute,remainingMs:40*minute});
});

test('trade-offs honor fixed blocks and event move windows',()=>{
  const day='2026-11-13',task={id:'new',estimate:60};
  const held={id:'held',text:'Booked',estimate:60,date:day,time:'10:00',flexibility:{mode:'fixed'}};
  const meetup={...event('Meetup',date(13,11),date(13,12)),id:'event',manual:true,flexibility:{mode:'flexible',earliest:'10:10',latest:'11:10',tomorrow:false}};
  const settings={task,tasks:[task,held],events:[meetup],availability:[],focus:new Map(),cutoff:12*60,capacity:180,cooldown:0};
  assert.deepEqual(todayTradeoffs(settings,date(13,9,40)),[]);
  meetup.flexibility.tomorrow=true;
  const options=todayTradeoffs(settings,date(13,9,40));
  assert.deepEqual(options.map(item=>[item.move.eventId,item.move.day,item.move.parts[0].to]),[['event','2026-11-14',610]]);
});

test('waiting tasks preserve follow-ups and stay out of focus until ready',()=>{
  const state=freshState();
  state.tasks=[{id:'pending',text:'Edit',done:false,waitingFor:{subject:' Feedback ',followUp:'2026-11-12'}},{id:'ready',text:'Read',done:false}];
  const loaded=loadState({getItem:()=>JSON.stringify(state)});
  assert.deepEqual(loaded.tasks[0].waitingFor,{subject:'Feedback',followUp:'2026-11-12',notified:false});
  assert.deepEqual(focusTaskQueue(loaded.tasks,date(13)).map(task=>task.id),['ready']);
  loaded.tasks[0].waitingFor=null;
  assert.equal(focusTaskQueue(loaded.tasks,date(13)).length,2);
});

test('exam blocks prioritize unresolved mistakes, avoid commitments and stop before exam day',()=>{
  const exam={id:'exam',date:'2026-11-14',topics:[{id:'a',title:'Series',confidence:0},{id:'b',title:'Proofs',confidence:3}]};
  const slots=examStudyBlocks({exam,mistakes:[{examId:'exam',topicId:'b',retries:[{passed:false}]}],tasks:[],
    events:[event('Class',date(13,9),date(13,10))],availability:[],cutoff:11*60,capacity:120,cooldown:5,budget:60},date(13,8));
  assert.deepEqual(slots.map(({topicId,start,minutes})=>[topicId,start,minutes]),[['b',605,40]]);
});

test('weekly comparison makes the earlier-finish draft use more daily time',()=>{
  const task={id:'task',estimate:150,deadline:'2026-11-15'};
  const [light,early]=compareStudyWeeks({tasks:[task],events:[],history:[],availability:[],tasksById:new Map([[task.id,task]])},
    {date:'2026-11-13',start:540,end:720,capacity:100,cooldown:5},date(13,8));
  assert.equal(light.settings.capacity,66);
  assert.equal(light.draft.days.filter(day=>day.slots.length).at(-1).date,'2026-11-15');
  assert.equal(early.draft.days.filter(day=>day.slots.length).at(-1).date,'2026-11-14');
});

test('trade-offs name distinct future bookings and preserve deadlines and worked blocks',()=>{
  const day='2026-11-13', task={id:'new',text:'New reading',estimate:60};
  const booked=(id,time,deadline)=>({id,text:id,estimate:60,date:day,time,deadline});
  const a=booked('a','10:00'),b=booked('b','11:05'),due=booked('due','12:10',day);
  const focus=new Map([[calendarFocusKey('b',day,null),1000]]);
  const args={task,tasks:[task,a,b,due],events:[],availability:[],focus,cutoff:13*60+10,capacity:180,cooldown:5};
  const options=todayTradeoffs(args,date(13,9,30));
  assert.deepEqual(options.map(item=>item.move?.taskId),['a']);
  assert.deepEqual(options[0].parts,[{start:570,minutes:60}]);
  assert.equal(options[0].move.day,'2026-11-14');
  a.pinnedOccurrences=[day];
  assert.deepEqual(todayTradeoffs(args,date(13,9,30)),[]);
  a.pinnedOccurrences=[];
  applyCalendarReplan(a,day,options[0].move);
  assert.equal(a.date,'2026-11-14');
  assert.equal(a.time,'09:00');
});

test('trade-offs can use two short gaps without moving commitments',()=>{
  const task={id:'review',estimate:50};
  const result=todayTradeoffs({task,tasks:[task],events:[event('Seminar',date(13,9,30),date(13,10))],
    availability:[],focus:new Map(),cutoff:630,capacity:120,cooldown:0},date(13,9));
  assert.deepEqual(result,[{parts:[{start:540,minutes:30},{start:600,minutes:20}]}]);
});

test('project health shares deadline capacity and uses dates from linked milestones',()=>{
  const state=freshState();
  state.replanCutoff='10:00';state.studyCapacity=60;state.planningCooldown=0;
  state.projects=[{id:'a',name:'A'},{id:'b',name:'B',milestones:[{date:'2026-11-13',taskIds:['b1','b2']}]}];
  state.tasks=[{id:'a1',projectId:'a',text:'First deadline',estimate:45,deadline:'2026-11-13'},
    {id:'b1',projectId:'b',text:'Blocked draft',estimate:40,prerequisiteIds:['a1']},
    {id:'b2',projectId:'b',text:'No estimate',snoozedUntil:'2026-11-14'}];
  const [a,b]=projectHealth(state,date(13,9));
  assert.equal(a.available,45);
  assert.equal(b.next,undefined);
  assert.equal(b.stalled[0].waiting[0].id,'a1');
  assert.equal(b.available,15);
  assert.equal(b.risks[0].minutes,25);
  assert.equal(b.unestimated,1);
});

test('a travel buffer can reserve time on the day before its event',()=>{
  const meeting={...event('Lab',date(13,0,15),date(13,1)),bufferBefore:45,bufferAfter:20};
  assert.deepEqual(planningEventRanges([meeting],date(12),5),[{title:'Lab',start:1410,end:1440,before:45,after:20}]);
  assert.equal(planningEventRanges([meeting],date(13),5)[0].end,80);
  const task={id:'work',deadline:'2026-11-12',estimate:45};
  const plan=draftStudyWeek({tasks:[task],events:[meeting],history:[],availability:[],tasksById:new Map([[task.id,task]])},
    {date:'2026-11-12',start:1380,end:1440,capacity:60},date(12,20));
  assert.equal(plan.days[0].slots[0].minutes,30);
  assert.equal(plan.risks[0].unplaced,15);
});

test('energy and duration filter the ready task list before ranking suggestions',()=>{
  const queue=[{id:'large',energy:'light',estimate:30},{id:'heavy',energy:'demanding',estimate:10},
    {id:'short',energy:'light',estimate:15},{id:'unrated',estimate:10}];
  assert.deepEqual(tasksWithinTime(queue,20,'light').map(task=>task.id),['short']);
  assert.equal(tasksWithinTime(queue,20).length,3);
});

test('weekly edits keep the cooldown and report work left after shortening or skipping',()=>{
  const task={id:'paper',text:'Paper',deadline:'2026-11-13',estimate:70};
  const input={tasks:[task],tasksById:new Map([[task.id,task]]),history:[],availability:[],
    events:[event('Class',date(12,9),date(12,9,30))]};
  const options={date:'2026-11-12',start:540,end:660,capacity:120,cooldown:5};
  const now=date(12,8);
  const draft=draftStudyWeek(input,options,now);
  const [first,second]=draft.days[0].slots;
  assert.equal(first.start,575);
  assert.equal(second.start,630);
  assert.equal(draft.days[0].context.commitments[0].title,'Class');
  const moved={...first,date:'2026-11-13',start:540,minutes:35};
  const result=draftStudyWeek(input,{...options,proposed:[moved]},now);
  assert.deepEqual(result.invalid,[]);
  assert.deepEqual(result.days[1].slots,[moved]);
  assert.equal(result.risks[0].unplaced,35);
  assert.equal(draftStudyWeek(input,{...options,proposed:[{...first,start:573},second]},now).invalid.length,1);
  assert.equal(draftStudyWeek(input,{...options,proposed:[first,{...second,start:628}]},now).invalid.length,1);
});

test('a weekly draft protects commitments, prioritizes deadlines, and reports work that cannot fit',()=>{
  const urgent={id:'urgent',text:'Lab report',deadline:'2026-11-12',estimate:70,blocks:[{id:'first',date:'2026-11-12',time:'09:20',minutes:15}]};
  const later={id:'later',text:'Read chapter',deadline:'2026-11-14',estimate:50};
  const waiting={id:'waiting',text:'Review report',deadline:'2026-11-13',estimate:20,prerequisiteIds:['urgent']};
  const unknown={id:'unknown',text:'Unestimated',deadline:'2026-11-15'};
  const tasks=[later,waiting,urgent,unknown];
  const input={tasks,tasksById:new Map(tasks.map(task=>[task.id,task])),history:[],events:[
    event('Class',date(12,9),date(12,9,20)),
    {title:'Away',day:'2026-11-13',endDay:'2026-11-14'}
  ],availability:[{days:[date(12).getDay()],start:'09:50',end:'10:00'}]};
  const options={date:'2026-11-12',start:540,end:600,capacity:50};
  const draft=draftStudyWeek(input,options,date(12,9,5));
  assert.deepEqual(draft.days.slice(0,3).map(day=>day.slots.map(({taskId,start,minutes})=>({taskId,start,minutes}))),[
    [{taskId:'urgent',start:575,minutes:15}],[],[{taskId:'later',start:540,minutes:50}]
  ]);
  assert.deepEqual(draft.risks.map(({task,reason,unplaced})=>[task.id,reason,unplaced]),[
    ['urgent','capacity',40],['waiting','prerequisite',20],['unknown','estimate',undefined]
  ]);
  assert.equal(urgent.blocks.length,1);

  // Simulate approving Thursday and redrafting. Only Saturday still needs approval.
  urgent.blocks.push({id:'approved',date:'2026-11-12',time:'09:35',minutes:15});
  const refreshed=draftStudyWeek(input,options,date(12,9,5));
  assert.deepEqual(refreshed.days[0].slots,[]);
  assert.deepEqual(refreshed.days[2].slots,draft.days[2].slots);
  assert.equal(refreshed.risks[0].unplaced,40);
});

test('deadline plans work backward, credit existing effort, and show a shortfall',()=>{
  const task={id:'report',text:'Write report',estimate:150,deadline:'2026-11-13',done:false,blocks:[
    {id:'draft',date:'2026-11-11',time:'20:00',minutes:30}
  ]};
  const other={id:'read',text:'Read',done:false,blocks:[{id:'reading',date:'2026-11-13',time:'19:00',minutes:20}]};
  const events=[event('Meeting',date(12,20,15),date(12,21))];
  const history=[{taskId:task.id,mode:'focus',outcome:'completed',finishedAt:+date(10,17),focusMs:15*60_000}];
  const plan=planDeadline(task,[task,other],events,history,date(11,18),21*60,50);
  assert.deepEqual(plan.slots,[
    {date:'2026-11-11',start:1240,minutes:20},
    {date:'2026-11-12',start:1165,minutes:50},
    {date:'2026-11-13',start:1230,minutes:30}
  ]);
  assert.equal(plan.recorded,15);
  assert.equal(plan.booked,30);
  assert.equal(plan.unplaced,5);
  assert.equal(task.blocks.length,1);
});

test('an exact deadline clips booked time and proposals while a date alone permits the rest of the day',()=>{
  const day='2026-11-11',now=date(11,16,15),task={id:'paper',text:'Paper',deadline:day,deadlineTime:'17:00',
    date:day,time:'16:30',estimate:60,repeat:'none'};
  const history=[{taskId:task.id,mode:'focus',outcome:'completed',finishedAt:+date(11,17,10),focusMs:20*60000}];
  assert.equal(finishesAfterDeadline(task,date(11,17)),false);
  assert.equal(finishesAfterDeadline(task,date(11,17,1)),true);
  assert.equal(finishesAfterDeadline({...task,deadlineTime:''},date(12,0)),false);
  const plan=planDeadline(task,[task],[],[],now,21*60,240);
  assert.equal(plan.booked,30);
  assert.equal(plan.unplaced,15);
  assert.deepEqual(plan.slots,[{date:day,start:975,minutes:15}]);
  assert.equal(planDeadline(task,[task],[],history,date(11,17,20),21*60,240).recorded,10);
  const forecast=forecastDeadline(task,[task],[],[],now,21*60,240);
  assert.equal(forecast.booked.beforeDeadline,30);
  const data={tasks:[task],events:[],history:[],availability:[],tasksById:new Map([[task.id,task]])};
  const settings={date:day,start:540,end:21*60,capacity:240};
  const draft=draftStudyWeek(data,settings,now);
  const late={taskId:task.id,date:day,start:18*60,minutes:15,occurrence:null};
  assert.equal(draft.days[0].slots[0].start,975);
  assert.deepEqual(draftStudyWeek(data,{...settings,proposed:[late]},now).invalid,[late]);
  assert.equal(draftStudyWeek(data,settings,date(11,17,1)).risks[0].reason,'overdue');
});

test('deadline planning can use multiple gaps on a day and skips elapsed time',()=>{
  const task={id:'paper',text:'Paper',estimate:95,deadline:'2026-11-11',done:false};
  const events=[event('Dinner',date(11,19),date(11,20))];
  const plan=planDeadline(task,[task],events,[],date(11,18,25),21*60,240);
  assert.deepEqual(plan.slots,[
    {date:'2026-11-11',start:1105,minutes:35},
    {date:'2026-11-11',start:1200,minutes:10},
    {date:'2026-11-11',start:1210,minutes:50}
  ]);
  assert.equal(plan.unplaced,0);
});

test('deadline forecast credits logged work and compares booked, split, and earlier options',()=>{
  const task={id:'paper',text:'Paper',estimate:100,deadline:'2026-11-11',done:false,blocks:[
    {id:'late1',date:'2026-11-12',time:'09:00',minutes:30},
    {id:'late2',date:'2026-11-12',time:'10:00',minutes:90}
  ]};
  const events=[event('Class',date(11,18,30),date(11,19)),event('Dinner',date(11,19,30),date(11,20,30))];
  const history=[{id:'focus',taskId:task.id,mode:'focus',outcome:'skipped',finishedAt:+date(11,17),focusMs:30*60_000}];
  const forecast=forecastDeadline(task,[task],events,history,date(11,18),21*60,240,{pace:1.2});
  assert.deepEqual([forecast.adjusted,forecast.logged,forecast.remaining],[120,30,90]);
  assert.equal(forecast.booked.beforeDeadline,0);
  assert.deepEqual(forecast.booked.finish,{day:'2026-11-12',minute:11*60});
  assert.equal(forecast.standard.beforeDeadline,0);
  assert.equal(forecast.split.beforeDeadline,90);
  assert.deepEqual(forecast.split.finish,{day:'2026-11-11',minute:21*60});
  assert.deepEqual(forecast.move,{from:{day:'2026-11-12',minute:9*60},to:{day:'2026-11-11',minute:18*60},gained:30});
  assert.equal(task.blocks[0].date,'2026-11-12');
});

test('a recurring deadline plan credits bookings for the chosen occurrence only',()=>{
  const task={id:'practice',text:'Practice',estimate:75,deadline:'2026-11-13',date:'2026-11-11',repeat:'daily',done:false,blocks:[
    {id:'earlier',date:'2026-11-12',time:'18:00',minutes:15},
    {id:'latest',date:'2026-11-13',time:'20:00',minutes:20}
  ]};
  const plan=planDeadline(task,[task],[],[],date(11,18),21*60,45);
  assert.equal(plan.occurrence,'2026-11-13');
  assert.equal(plan.booked,20);
  assert.deepEqual(plan.slots,[
    {date:'2026-11-12',start:1230,minutes:30},
    {date:'2026-11-13',start:1235,minutes:25}
  ]);
});

test('schedule previews count overlapping commitments once and exclude the edited block',()=>{
  const task={id:'report',text:'Report',done:false,blocks:[{id:'draft',date:'2026-11-11',time:'19:00',minutes:60}]};
  const events=[
    event('Class',date(11,18),date(11,19)),
    event('Office hours',date(11,18,30),date(11,19,30)),
    event('Late shift',date(12,0,10),date(12,1))
  ];
  const impact=scheduleImpact([task],events,{date:'2026-11-11',start:19*60,minutes:60,
    replacing:{taskId:task.id,blockId:'draft'}},date(11,17),21*60);
  assert.equal(impact.freeAfter,120);
  assert.equal(impact.usesFreeMinutes,30);
  assert.deepEqual(impact.overlaps,[{title:'Office hours',date:'2026-11-11',start:1140,end:1170}]);
  const overnight=scheduleImpact([task],events,{date:'2026-11-11',start:23*60+30,minutes:60},date(11,17),21*60);
  assert.deepEqual(overnight.overlaps,[{title:'Late shift',date:'2026-11-12',start:10,end:30}]);
});

test('a scheduled task waits for its saved prerequisites and unlocks on completion',()=>{
  const state=freshState();
  state.tasks=[
    {id:'analysis',text:'Finish analysis',done:false},
    {id:'sources',text:'Read sources',done:true},
    {id:'report',text:'Write report',done:false,date:'2026-11-11',time:'16:00',prerequisiteIds:['analysis','sources','analysis']}
  ];
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  const [analysis,,report]=restored.tasks;
  const tasksById=new Map(restored.tasks.map(task=>[task.id,task]));
  assert.deepEqual(report.prerequisiteIds,['analysis','sources']);
  assert.equal(createsDependencyCycle('analysis',['report'],tasksById),true);
  assert.equal(createsDependencyCycle('analysis',['sources'],tasksById),false);
  assert.deepEqual(focusTaskQueue(restored.tasks,date(11,15),['report']).map(task=>task.id),['analysis']);
  const undo=recordTaskCompletion(restored,analysis,true,date(11),+date(11,15));
  assert.deepEqual(focusTaskQueue(restored.tasks,date(11,15)).map(task=>task.id),['report']);
  assert.equal(undo(restored),true);
  assert.deepEqual(focusTaskQueue(restored.tasks,date(11,15)).map(task=>task.id),['analysis']);
});
