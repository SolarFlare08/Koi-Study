import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshState,loadState,record,reset,startPause,STORAGE_KEY} from '../dist/state.js';
import {courseTaskContext,pauseCourseSession} from '../dist/course-sessions.js';
import {replaySessions} from '../dist/focus-replay.js';
import {weeklyOverruns} from '../dist/weekly-overruns.js';
import {createBackup,readBackup,planBackupRestore,applyBackupRestore} from '../dist/backup.js';

const minute=60_000;
function memory(){
  const data=new Map();
  return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)};
}

test('parking and restoring a course keeps its exact countdown and omits away time from its original replay',()=>{
  const state=freshState();
  const project={id:'physics',name:'Physics'};
  const task={id:'problem',text:'Practice',projectId:project.id,done:false,resumeNote:'Review the equation',reference:{text:'F = ma',image:''}};
  state.projects=[project];state.tasks=[task];state.activeTask=task.id;
  startPause(state,minute);
  const originalId=state.timer.id;
  const parked=pauseCourseSession(state.timer,task,project,'Problem 4b','2026-12-03',5*minute+123);
  assert.equal(parked.timer.status,'paused');
  assert.equal(parked.timer.remaining,21*minute-123);
  assert.equal(state.timer.status,'running');
  state.courseSessions=[parked];reset(state,'focus');
  task.reference={text:'New course pin',image:''};
  const local=memory();
  local.setItem(STORAGE_KEY,JSON.stringify(state));
  const restored=loadState(local);
  assert.equal(restored.courseSessions.length,1);
  restored.timer=restored.courseSessions.pop().timer;
  assert.equal(restored.timer.id,originalId);
  assert.equal(courseTaskContext(restored.tasks[0],restored.timer).resumeLocation,'Problem 4b');
  assert.equal(courseTaskContext(restored.tasks[0],restored.timer).reference.text,'F = ma');
  startPause(restored,100*minute);
  assert.equal(restored.timer.endAt,121*minute-123);
  const log=record(restored,'completed',103*minute,{early:true});
  const [session]=replaySessions([log],null,103*minute);
  assert.equal(session.segments.reduce((sum,span)=>sum+span.end-span.at,0),7*minute+123);
  assert.equal(log.focusMs,7*minute+123);
  assert.equal(log.nextHandoff.resumeLocation,'Problem 4b');
  const now=new Date(104*minute);
  restored.taskActivity=[{id:'problem:once',taskId:'problem',text:'Practice',estimate:5,at:+now}];
  assert.equal(weeklyOverruns(restored,now,now).groups[0].cases[0].paused,0);
});

test('course slots are backed up by project and a finished session cannot be restored as a parked duplicate',()=>{
  const state=freshState(),source=memory();
  const project={id:'physics',name:'Physics'},task={id:'p',projectId:project.id,text:'Practice',done:false};
  state.projects=[project];state.tasks=[task];state.activeTask=task.id;
  startPause(state,minute);
  const first=pauseCourseSession(state.timer,task,project,'Page 9','2026-12-03',2*minute);
  const newer={...first,parkedAt:3*minute,timer:{...first.timer,id:'newer'}};
  state.courseSessions=[first,newer];reset(state,'focus');
  const incoming=readBackup(JSON.stringify(createBackup(state,source,[])));
  const dest=memory();
  const plan=planBackupRestore(dest,loadState(dest),incoming,new Set(['garden']));
  applyBackupRestore(dest,plan);
  const loaded=loadState(dest);
  assert.equal(loaded.courseSessions.length,1);
  assert.equal(loaded.courseSessions[0].timer.id,'newer');
  loaded.history=[{id:'newer',mode:'focus',outcome:'completed',focusMs:minute,finishedAt:4*minute}];
  dest.setItem(STORAGE_KEY,JSON.stringify(loaded));
  assert.deepEqual(loadState(dest).courseSessions,[]);
});
