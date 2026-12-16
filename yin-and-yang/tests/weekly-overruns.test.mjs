import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshState,loadState,record} from '../dist/state.js';
import {weeklyOverruns} from '../dist/weekly-overruns.js';
import {deadlinePace,estimateAccuracy,reportEvents,reportMetrics,suggestTaskEstimate} from '../dist/planner-report.js';
import {weeklyEditSuggestions} from '../dist/weekly-next-edits.js';

const minute=60_000;
const at=(day,hour=12)=>+new Date(2026,11,day,hour);
const completion=(id,text,estimate,day,extra={})=>({id:id+':once',taskId:id,text,estimate,at:at(day),...extra});
const session=(taskId,day,minutes,extra={})=>({id:`${taskId}-${day}`,taskId,mode:'focus',outcome:'completed',
  finishedAt:at(day,10),focusMs:minutes*minute,...extra});

test('scope changes remain in Weekly Review and actual totals but do not train estimates or consume the next sample',()=>{
  const state=freshState(),now=new Date(at(12,14));
  const task={id:'set',text:'Problem set',repeat:'daily',date:'2026-12-07',time:'10:00',estimate:30,done:false};
  state.tasks=[task];
  for(const [day,minutes,overrunReason] of [[8,90,'scope'],[9,40,'underestimated'],[10,25,null]]){
    const date=`2026-12-${String(day).padStart(2,'0')}`;
    state.taskActivity.push(completion(task.id,task.text,30,day,{id:`set:${date}`,overrunReason}));
    state.history.push(session(task.id,day,minutes,{day:date,calendarBlock:{occurrence:date,blockId:null}}));
  }
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  const review=weeklyOverruns(restored,now,now);
  assert.deepEqual(review.reasons,{scope:1,underestimated:1,unclassified:0});
  assert.deepEqual(review.groups[0].cases.map(({reason,focus})=>[reason,focus/minute]),[['underestimated',40],['scope',90]]);
  assert.equal(review.groups[0].focusOver,1);
  assert.equal(review.groups[0].typicalFocusOver,false);
  assert.equal(reportMetrics(reportEvents(restored)).total.ms,155*minute);
  assert.deepEqual(suggestTaskEstimate(restored,task),{count:2,min:25,max:40,estimate:33});
  assert.equal(estimateAccuracy(restored,{},now)[0].actualMs,65*minute);
  assert.deepEqual(deadlinePace(restored,task,now),{factor:65/60,count:2,scope:'project'});
  assert.deepEqual(weeklyEditSuggestions(restored,now,now),[]);
});

test('weekly overruns separate short estimates, setup focus and paused interruption time over four weeks',()=>{
  const state=freshState(),now=new Date(at(3,21));
  state.taskActivity=[
    completion('prep','Read chapter',30,2),completion('interrupt','Annotate article',30,3),
    completion('set1','Problems 1–4',20,1),completion('set2','Thermodynamics',20,-5,{labels:['problem sets']}),
    completion('older','Assigned reading',10,-25)
  ];
  const finish=at(3,10);
  state.history=[
    session('prep',2,15,{id:'setup',setup:true,finishedAt:at(2,9)}),session('prep',2,30),
    session('interrupt',3,25,{replay:[
      {action:'start',taskId:'interrupt',at:finish-35*minute},
      {action:'pause',taskId:'interrupt',at:finish-25*minute,note:'Interrupted by a phone call'},
      {action:'resume',taskId:'interrupt',at:finish-15*minute},
      {action:'finish',taskId:'interrupt',at:finish}
    ]}),
    session('set1',1,34,{outcome:'skipped'}),session('set2',-5,31),session('older',-25,60)
  ];
  const report=weeklyOverruns(state,now,now);
  assert.equal(report.samples,4);
  const reading=report.groups.find(group=>group.label==='Reading');
  const problems=report.groups.find(group=>group.label==='Problem sets');
  assert.deepEqual([reading.focusOver,reading.pauseOnly,reading.setup,reading.interrupt,reading.typicalFocusOver],[1,1,1,1,false]);
  assert.deepEqual(reading.cases.map(({focus,paused,setupFocus,interrupt})=>[focus,paused,setupFocus,interrupt].map(ms=>ms/minute)),
    [[25,10,0,10],[45,0,15,0]]);
  assert.equal(problems.typicalFocusOver,true);
});

test('overruns keep linked repeat occurrences and switched focus segments separate',()=>{
  const state=freshState(),now=new Date(at(3,21)),end=at(3,10);
  state.taskActivity=[
    completion('repeat','Reading practice',20,3,{id:'repeat:2026-12-02'}),
    completion('repeat','Reading practice',20,2,{id:'repeat:2026-12-01'}),
    completion('other','Project implementation',20,3)
  ];
  state.history=[
    session('repeat',1,30,{calendarBlock:{occurrence:'2026-12-02'}}),
    session('repeat',2,5,{calendarBlock:{taskDay:'2026-12-01',occurrence:'2026-12-02'}}),
    session('repeat',3,45,{calendarBlock:{occurrence:'2026-12-03'},replay:[
      {action:'start',taskId:'repeat',at:end-45*minute},
      {action:'switch',taskId:'other',at:end-35*minute},
      {action:'skip',taskId:'other',at:end}
    ]})
  ];
  const report=weeklyOverruns(state,now,now);
  const reading=report.groups.find(group=>group.label==='Reading');
  const project=report.groups.find(group=>group.label==='Lab & project work');
  assert.equal(reading.samples,2);
  assert.deepEqual(reading.cases.map(({event,focus})=>[event.id,focus/minute]),[['repeat:2026-12-02',30]]);
  assert.equal(project.cases[0].focus/minute,35);
});

test('sessions started from a setup step record explicit setup evidence',()=>{
  const state=freshState();
  state.timer={id:'setup',mode:'focus',status:'paused',total:5*minute,remaining:minute,
    taskPlan:{taskId:'work',setupStepId:'step'},taskSnapshot:{id:'work',text:'Read'}};
  const logged=record(state,'completed',at(3),{early:true});
  assert.equal(logged.focusMs,4*minute);
  assert.equal(logged.setup,true);
  state.timer={...state.timer,id:'regular',taskPlan:{taskId:'work'}};
  assert.equal(record(state,'completed',at(3),{early:true}).setup,undefined);
});
