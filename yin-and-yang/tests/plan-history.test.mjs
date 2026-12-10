import assert from 'node:assert/strict';
import {test} from 'node:test';
import {freshState,loadState} from '../dist/state.js';
import {planChangesOn,recordPlanChanges,snapshotPlan} from '../dist/plan-history.js';
import {resizedCalendarItem,resizeSource} from '../dist/calendar-resize.js';
import {applyBatch,batchChoices,batchPreview} from '../dist/calendar-batch.js';
import {createBackup,readBackup} from '../dist/backup.js';

const originalDay='2026-12-09',destinationDay='2026-12-10';
const date=(day,time='12:00')=>new Date(day+'T'+time);

test('Day review keeps each edit with before and after times and shows a move on both dates',()=>{
  const state=freshState(),task={id:'task',text:'Practice',done:false,date:originalDay,time:'10:00',estimate:60};
  state.tasks=[task];
  const firstEdit=+date(originalDay,'08:15'),secondEdit=+date(originalDay,'09:00');
  const initial=snapshotPlan(state);
  task.estimate=30;
  const shortened=snapshotPlan(state);
  state.planHistory=recordPlanChanges([],initial,shortened,firstEdit);
  task.date=destinationDay;
  const moved=snapshotPlan(state);
  state.planHistory=recordPlanChanges(state.planHistory,shortened,moved,secondEdit);
  task.skipped=true;
  state.planHistory=recordPlanChanges(state.planHistory,moved,snapshotPlan(state),secondEdit+60000);
  const saved=loadState({getItem:()=>JSON.stringify(state)});
  const backup=createBackup(saved,{getItem:()=>null},[]);
  assert.deepEqual(readBackup(JSON.stringify(backup)).state.planHistory,saved.planHistory);
  const original=planChangesOn(saved.planHistory,date(originalDay));
  assert.deepEqual(original.map(row=>row.labels),[['Shortened'],['Moved']]);
  assert.deepEqual(original.map(row=>row.at),[firstEdit,secondEdit]);
  assert.equal(original[0].before.end,+date(originalDay,'11:00'));
  assert.equal(original[0].after.end,+date(originalDay,'10:30'));
  assert.equal(original[1].after.start,+date(destinationDay,'10:00'));
  const destination=planChangesOn(saved.planHistory,date(destinationDay));
  assert.deepEqual(destination.map(row=>row.labels),[['Moved'],['Canceled']]);
  assert.equal(destination[1].before.start,+date(destinationDay,'10:00'));
  assert.equal(destination[1].after,undefined);
  assert.deepEqual(planChangesOn(saved.planHistory,date('2026-12-08')),[]);
});

test('resizing and moving a recurring occurrence preserve its original position in history',()=>{
  const state=freshState();
  state.calendarEvents=[{id:'lab',manual:true,title:'Lab',repeat:'daily',
    start:+date(originalDay,'09:00'),end:+date(originalDay,'10:00')}];
  const before=snapshotPlan(state);
  const source=resizeSource(state,{eventId:'lab',date:originalDay});
  Object.assign(state,resizedCalendarItem(state,source,{start:540,end:570}).changes);
  const resized=snapshotPlan(state);
  const firstEdit=+date(originalDay,'07:30');
  state.planHistory=recordPlanChanges([],before,resized,firstEdit);
  assert.deepEqual(planChangesOn(state.planHistory,date(originalDay)).map(row=>row.labels),[['Shortened']]);
  assert.deepEqual(planChangesOn(state.planHistory,date(destinationDay)),[]);
  const rows=batchChoices(state.tasks,state.calendarEvents,destinationDay);
  const {moves}=batchPreview(state.tasks,state.calendarEvents,destinationDay,'2026-12-11',60,rows);
  Object.assign(state,applyBatch(state.tasks,state.calendarEvents,destinationDay,'2026-12-11',moves));
  state.planHistory=recordPlanChanges(state.planHistory,resized,snapshotPlan(state),firstEdit+60000);
  const moved=planChangesOn(state.planHistory,date(destinationDay));
  assert.deepEqual(moved.map(row=>row.labels),[['Moved']]);
  assert.equal(moved[0].after.start,+date('2026-12-11','10:00'));
});
