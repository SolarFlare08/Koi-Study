import assert from 'node:assert/strict';
import test from 'node:test';
import {calendarEventOccurrences,calendarTaskBlock} from '../dist/calendar.js';
import {freshState,loadState,STORAGE_KEY,taskEstimateOn} from '../dist/state.js';
import {applyWeeklyEdit} from '../dist/weekly-next-edits.js';
import {keepWeeklyTrialPreview,previewWeeklyTrial,startWeeklyTrial,weeklyTrialResults,weeklyTrialTargets} from '../dist/weekly-trials.js';

const at=(day,time='12:00')=>+new Date(day+'T'+time);
const now=new Date(at('2026-12-17','08:00'));
const idMaker=()=>{let id=0;return ()=>String(++id);};
function taskState(){
  const state=freshState();
  state.tasks=[{id:'lab',text:'Read the lab guide',repeat:'daily',date:'2026-12-10',time:'09:00',estimate:25,done:false,
    pinnedOccurrences:['2026-12-18']}];
  return state;
}
function install(state,preview){
  const {trial,tasks,calendarEvents}=startWeeklyTrial(state,preview,idMaker(),now);
  return {...state,tasks,calendarEvents,weeklyTrials:[trial]};
}

test('an estimate trial skips pinned bookings, preserves the usual rhythm and reports linked and unrecorded work after reload',()=>{
  const state=taskState();
  state.history=[{id:'previous',mode:'focus',outcome:'completed',taskId:'lab',focusMs:30*60000,finishedAt:at('2026-12-16','09:30'),
    calendarBlock:{taskId:'lab',occurrence:'2026-12-16'}}];
  state.taskActivity=[{id:'lab:2026-12-16',taskId:'lab',text:'Read the lab guide',estimate:25,at:at('2026-12-16','09:30')}];
  const target=weeklyTrialTargets(state)[0];
  const preview=previewWeeklyTrial(state,target,'estimate',50,now);
  assert.deepEqual(preview.rows.map(row=>row.day),['2026-12-17','2026-12-19']);
  const installed=install(state,preview);
  assert.equal(installed.weeklyTrials[0].baseline[0].elapsed,30*60000);
  installed.history.push({id:'first-trial',mode:'focus',outcome:'completed',taskId:'lab',focusMs:43*60000,finishedAt:at('2026-12-18','10:00'),
    calendarBlock:{taskId:'lab',occurrence:'2026-12-18',taskDay:'2026-12-17'}});
  const saved=loadState({getItem:key=>key===STORAGE_KEY?JSON.stringify(installed):null});
  const [trial]=saved.weeklyTrials,[task]=saved.tasks;
  assert.equal(taskEstimateOn(task,'2026-12-17'),50);
  assert.equal(calendarTaskBlock(task,null,'2026-12-17').minutes,60);
  assert.equal(taskEstimateOn(task,'2026-12-18'),25);
  assert.equal(calendarTaskBlock(task,null,'2026-12-20').minutes,25);
  const reviewed=weeklyTrialResults(saved,trial,new Date(at('2026-12-19','08:00')));
  assert.equal(reviewed.ready,false);
  assert.equal(reviewed.rows[0].result.elapsed,43*60000);
  assert.equal(reviewed.rows[1].result,undefined);
  const decisionTime=new Date(at('2026-12-19','11:00'));
  assert.equal(weeklyTrialResults(saved,trial,decisionTime).ready,true);
  const keep=keepWeeklyTrialPreview(saved,trial,decisionTime);
  assert.equal(keep.suggestion.from,'2026-12-20');
  applyWeeklyEdit(saved,keep,idMaker());
  assert.equal(taskEstimateOn(task,'2026-12-18'),25);
  assert.equal(taskEstimateOn(task,'2026-12-20'),50);
});

test('a timed event trial replaces exactly two dates and compares the detached event’s attendance',()=>{
  const state=freshState();
  const event={id:'lab',title:'Lab',manual:true,repeat:'daily',start:at('2026-12-10','12:00'),end:at('2026-12-10','13:00'),
    excludedDays:['2026-12-18']};
  state.calendarEvents=[event];
  const target=weeklyTrialTargets(state)[0];
  const preview=previewWeeklyTrial(state,target,'time','14:00',now);
  assert.deepEqual(preview.rows.map(row=>row.day),['2026-12-17','2026-12-19']);
  assert.equal(preview.rows.some(row=>row.conflicts.includes('Lab')),false);
  const installed=install(state,preview);
  const [trial]=installed.weeklyTrials;
  const occurrences=day=>calendarEventOccurrences(installed.calendarEvents,new Date(at(day)))
    .filter(item=>item.start>=at(day,'00:00')&&item.start<=at(day,'23:59'));
  assert.deepEqual(occurrences('2026-12-17').map(item=>item.start),[at('2026-12-17','14:00')]);
  assert.deepEqual(occurrences('2026-12-18'),[]);
  assert.deepEqual(occurrences('2026-12-20').map(item=>item.start),[at('2026-12-20','12:00')]);
  installed.eventAttendance.push({eventId:trial.rows[0].eventId,day:'2026-12-17',status:'attended',
    start:at('2026-12-17','14:03'),end:at('2026-12-17','14:55')});
  const reviewDate=new Date(at('2026-12-19','16:00'));
  const result=weeklyTrialResults(installed,trial,reviewDate);
  assert.equal(result.rows[0].result.elapsed,52*60000);
  assert.equal(result.rows[1].result,undefined);
  assert.equal(result.ready,true);
  applyWeeklyEdit(installed,keepWeeklyTrialPreview(installed,trial,reviewDate),()=> 'kept');
  assert.deepEqual(occurrences('2026-12-17').map(item=>item.start),[at('2026-12-17','14:00')]);
  assert.deepEqual(occurrences('2026-12-20').map(item=>item.start),[at('2026-12-20','14:00')]);
});

test('a trial requires two available dates and warns before booking conflicts',()=>{
  const state=taskState();
  state.tasks[0].repeatBefore='2026-12-19';
  assert.equal(previewWeeklyTrial(state,weeklyTrialTargets(state)[0],'time','14:00',now),null);
  delete state.tasks[0].repeatBefore;
  state.calendarEvents=[{id:'class',title:'Class',start:at('2026-12-17','14:05'),end:at('2026-12-17','14:50')}];
  const preview=previewWeeklyTrial(state,weeklyTrialTargets(state)[0],'time','14:00',now);
  assert.deepEqual(preview.rows[0].conflicts,['Class']);
});
