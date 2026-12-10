import assert from 'node:assert/strict';
import {test} from 'node:test';
import {calendarFocusRecords,calendarFocusKey} from '../dist/calendar.js';
import {correctedFocusBy,previewFocusCorrection,replaySessions} from '../dist/focus-replay.js';
import {freshState,loadState} from '../dist/state.js';

const day='2026-12-10',start=+new Date(day+'T13:00:00'),m=60000;
const tasks=[{id:'a',text:'Calculus',projectId:'math',date:day,time:'13:00',estimate:60,done:false},
  {id:'b',text:'Chemistry',projectId:'science',date:day,time:'13:10',estimate:20,done:false}];

test('focus corrections split a recording and update attribution while retaining the plan and timer replay',()=>{
  const state=freshState();
  state.tasks=tasks;
  const booking={occurrence:day,blockId:null};
  const raw={id:'focus',mode:'focus',outcome:'completed',finishedAt:start+60*m,focusMs:50*m,
    taskId:'a',projectId:'math',calendarBlock:booking,
    replay:[{action:'start',at:start,taskId:'a',title:'Calculus',projectId:'math',booking},
      {action:'pause',at:start+30*m},{action:'resume',at:start+40*m,taskId:'a',title:'Calculus',projectId:'math',booking},
      {action:'finish',at:start+60*m}]};
  const session=replaySessions([raw])[0];
  const task={id:'b',title:'Chemistry',projectId:'science'};
  assert.equal(previewFocusCorrection(session,0,{from:start+20*m,to:start+45*m,task}),null);
  const assignment=previewFocusCorrection(session,0,{from:start+10*m,to:start+25*m,task});
  assert.equal(assignment.focusMs,50*m);
  assert.deepEqual(assignment.segments.map(span=>span.taskId),['a','b','a','a']);
  const next=previewFocusCorrection({...session,segments:assignment.segments},3,{from:start+50*m,to:start+60*m,task:null});
  state.history=[{...raw,recordedFocusMs:raw.focusMs,focusMs:next.focusMs,focusCorrections:[assignment.correction,next.correction]}];
  const saved=loadState({getItem:()=>JSON.stringify(state)});
  const corrected=saved.history[0],actual=replaySessions([corrected])[0];
  assert.equal(corrected.focusMs,40*m);
  assert.equal(actual.segments.at(-1).end,start+50*m);
  assert.equal(actual.events.at(-1).at,raw.finishedAt);
  assert.deepEqual([...correctedFocusBy(corrected,'taskId')],[['a',25*m],['b',15*m]]);
  const records=calendarFocusRecords(saved.history,saved.tasks);
  assert.equal(records.get(calendarFocusKey('a',day,null)).focusMs,25*m);
  assert.equal(records.get(calendarFocusKey('b',day,null)).focusMs,15*m);
  assert.deepEqual(saved.tasks.map(({time,estimate,done})=>({time,estimate,done})),
    tasks.map(({time,estimate,done})=>({time,estimate,done})));
});

test('trimming all of an old unassigned session keeps its estimated original range without a visible span',()=>{
  const raw={id:'older',mode:'focus',focusMs:30*m,finishedAt:start+30*m};
  const session=replaySessions([raw])[0];
  const edit=previewFocusCorrection(session,0,{from:start,to:start+30*m,task:null});
  assert.equal(edit.focusMs,0);
  const saved=replaySessions([{...raw,focusMs:0,recordedFocusMs:raw.focusMs,focusCorrections:[edit.correction]}])[0];
  assert.equal(saved.estimated,true);
  assert.deepEqual(saved.segments,[]);
  assert.equal(previewFocusCorrection({...session,live:'paused'},0,{from:start,to:start+m,task:null}),null);
});
