import assert from 'node:assert/strict';
import test from 'node:test';
import {earlyOpeningReview,earlyOpeningSnapshot} from '../dist/early-openings.js';
import {actualScheduleSessions} from '../dist/focus-replay.js';
import {recordPlanChanges,snapshotPlan} from '../dist/plan-history.js';
import {freshState,loadState,STORAGE_KEY} from '../dist/state.js';

const minute=60000;
const day='2026-12-17',tomorrow='2026-12-18';
const stamp=(time,date=day)=>+new Date(date+'T'+time);
function focus(id,title,from,to){
  return {id,mode:'focus',outcome:'completed',taskId:id,taskTitle:title,focusMs:to-from,finishedAt:to};
}
function rest(id,from,to){
  return {id,mode:'break',outcome:'completed',focusMs:0,breakMs:to-from,finishedAt:to};
}
function review(state,now){
  return earlyOpeningReview(state,new Date(stamp('12:00')),new Date(now),
    actualScheduleSessions(state.history,state.timer,now,state.taskActivity));
}
function release(state,start,end,slot,bookedMinutes){
  const source=focus('original','Practice exam',slot,start);
  source.finishedTaskEarly=true;
  source.earlyOpening=earlyOpeningSnapshot({id:'opening',start,end},{start:slot,minutes:bookedMinutes});
  state.history=[source];state.taskActivity=[{id:'original:once',taskId:'original',text:'Practice exam',at:start}];
}

test('early finish review allocates elapsed time once and compares rest with the original booking',()=>{
  const state=freshState();
  release(state,stamp('13:30'),stamp('14:00'),stamp('13:00'),60);
  state.history.push(rest('break',stamp('13:30'),stamp('13:47')),
    focus('lab','Write lab notes',stamp('13:45'),stamp('13:55')));
  const [opening]=review(state,stamp('14:15'));
  assert.deepEqual(opening.uses.map(({kind,ms})=>[kind,ms/minute]),[['break',15],['tasks',10],['unrecorded',5]]);
  assert.equal(opening.restExtra,5*minute);
  assert.deepEqual(opening.uses[1].titles,['Write lab notes']);
  assert.equal(opening.parts[0].from,stamp('13:30'));
  assert.equal(opening.parts.at(-1).to,stamp('14:00'));
  const [partial]=review({...state,history:state.history.slice(0,1)},stamp('13:35'));
  assert.deepEqual(partial.uses.map(({kind,ms})=>[kind,ms/minute]),[['unrecorded',5],['remaining',25]]);
});

test('openings retain the kept-free choice and include next-day activity without duplicating the card',()=>{
  const state=freshState();
  release(state,stamp('23:50'),stamp('00:30',tomorrow),stamp('23:30'),60);
  state.history[0].earlyOpening.keptFree=true;
  state.history.push(rest('break',stamp('23:50'),stamp('00:05',tomorrow)),
    focus('next','Sketch figure',stamp('00:10',tomorrow),stamp('00:20',tomorrow)));
  const restored=loadState({getItem:key=>key===STORAGE_KEY?JSON.stringify(state):null});
  const now=stamp('00:35',tomorrow);
  const [opening]=review(restored,now);
  assert.equal(opening.keptFree,true);
  assert.deepEqual(opening.uses.map(({kind,ms})=>[kind,ms/minute]),[['break',15],['unrecorded',15],['tasks',10]]);
  const nextReview=earlyOpeningReview(restored,new Date(stamp('12:00',tomorrow)),new Date(now),
    actualScheduleSessions(restored.history,restored.timer,now,restored.taskActivity));
  assert.deepEqual(nextReview,[]);
});

test('older early finishes recover the booking as it was and an undone completion is excluded',()=>{
  const state=freshState();
  state.tasks=[{id:'original',text:'Practice exam',date:day,time:'13:00',estimate:60,done:true}];
  const before=snapshotPlan(state);
  state.tasks[0].estimate=40;
  state.planHistory=recordPlanChanges([],before,snapshotPlan(state),stamp('15:00'));
  const finishedAt=stamp('13:30');
  state.history=[{...focus('original','Practice exam',stamp('13:00'),finishedAt),finishedTaskEarly:true,
    calendarBlock:{occurrence:day,blockId:null}}];
  state.taskActivity=[{id:'original:once',taskId:'original',text:'Practice exam',at:finishedAt}];
  const [opening]=review(state,stamp('15:30'));
  assert.equal(opening.end,stamp('14:00'));
  assert.equal(opening.restExtra,null);
  state.taskActivity=[];
  assert.deepEqual(review(state,stamp('15:30')),[]);
});
