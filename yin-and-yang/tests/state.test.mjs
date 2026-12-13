import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshState,startPause,startBlockFocus,skipPhase,remaining,settle,recoverTimer,record,reset,consumeTimerWarning,parseDuration,formatTypedDuration,todayProgress,loadState,STORAGE_KEY,dayKey,taskStatus,completeTask} from '../dist/state.js';
import {countdownFinishTime,finishBreakEarly,incompleteFocusSessions,loadRoutinePhase,loadFocusSetups} from '../dist/state.js';

test('ending a break early credits elapsed rest and preserves the next booked phase',()=>{
  const start=+new Date(2026,11,12,14),minute=60000,state=freshState();
  startBlockFocus(state,'reading',60*minute,'ratio',start,'2026-12-12',null,'2026-12-12','frequent');
  assert.equal(finishBreakEarly(state,start+minute),null);
  settle(state,start+25*minute);
  const result=finishBreakEarly(state,start+27*minute);
  assert.equal(result.savedMs,3*minute);
  assert.equal(result.session.breakMs,2*minute);
  assert.equal(result.session.finishedAt,start+27*minute);
  assert.equal(result.session.outcome,'completed');
  assert.equal(state.timer.mode,'focus');
  assert.equal(state.timer.block.taskId,'reading');
  assert.equal(state.timer.total,25*minute);
});

test('a paused break returns only its remaining timer time and has no spillover from the pause',()=>{
  const at=+new Date(2026,11,12,14),minute=60000,state=freshState();
  reset(state,'break');
  startPause(state,at);
  startPause(state,at+minute);
  const result=finishBreakEarly(state,at+30*minute);
  assert.equal(result.savedMs,4*minute);
  assert.equal(result.session.breakMs,minute);
  assert.equal(state.timer.mode,'focus');
  assert.equal(state.timer.status,'idle');
});

test('countdown finish times accept clock phrases and calculate from the current second',()=>{
  const now=new Date(2026,11,4,15,57,29,123);
  const finish=new Date(2026,11,4,16,25);
  for(const input of ['finish at 4:25 PM','16:25','4:25pm']){
    assert.deepEqual(countdownFinishTime(input,now),finish);
    assert.equal(countdownFinishTime(input,now)-now,1650877);
  }
  for(const input of ['','4:62 pm','24:00','0:10 AM','finish at sometime']){
    assert.equal(countdownFinishTime(input,now),null);
  }
});

test('a finish time near midnight targets the next calendar day',()=>{
  const now=new Date(2026,11,31,23,56);
  const finish=countdownFinishTime('12:05 AM',now);
  assert.deepEqual(finish,new Date(2027,0,1,0,5));
  assert.equal(finish-now,9*60000);
});

test('focus setup layouts persist through reload and into the next routine phase',()=>{
  const state=freshState();
  state.gardenLayouts=[{id:'hills',name:'Hills',design:{mountains:'terraces'}}];
  state.focusSetups=loadFocusSetups([{id:'setup',name:' Deep Garden ',routineId:'deep',layoutId:'hills',soundtrackId:''}]);
  state.lastFocusSetupId='setup';
  loadRoutinePhase(state,{name:'Deep work',setupLayoutId:'hills',
    phases:[{name:'Focus',mode:'focus',ms:3000000},{name:'Rest',mode:'break',ms:600000}]});
  startPause(state,1000000);
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.deepEqual(restored.focusSetups,state.focusSetups);
  assert.equal(restored.lastFocusSetupId,'setup');
  assert.equal(loadState({getItem:()=>JSON.stringify({...state,focusSetups:[]})}).lastFocusSetupId,'');
  assert.equal(restored.timer.sequence.setupLayoutId,'hills');
  settle(restored,restored.timer.endAt);
  assert.equal(restored.timer.mode,'break');
  assert.equal(restored.timer.sequence.setupLayoutId,'hills');
});

test('incomplete focus keeps remaining time and ignores resolved or superseded reviews',()=>{
  const state=freshState();
  state.tasks=[{id:'read',text:'Read',done:false}];
  state.activeTask='read';
  startPause(state,1000000);
  const session=record(state,'completed',1120000,{early:true});
  assert.equal(session.focusMs,120000);
  assert.equal(session.remainingMs,1380000);
  assert.deepEqual(incompleteFocusSessions(state.history),[session]);
  assert.deepEqual(incompleteFocusSessions([{...session,followUp:'rescheduled'}]),[]);
  assert.deepEqual(incompleteFocusSessions([session,{...session,id:'new',finishedAt:1220000,incomplete:false}]),[]);
});
test('finishing focus early credits elapsed time and the original task',()=>{
  const state=freshState(), start=1000000, finish=start+90000;
  state.tasks.push({id:'read',text:'Read the chapter'});
  startPause(state,start,'read');
  const session=record(state,'completed',finish,{early:true});
  assert.equal(session.finishedAt,finish);
  assert.equal(session.focusMs,90000);
  assert.equal(session.taskId,'read');
  assert.equal(record(state,'completed',finish,{early:true}),null);
});
test('running timer recovers from storage and completes once after inactive deadline',()=>{
  const s=freshState();startPause(s,1000000);
  const recovered=loadState({getItem:key=>key===STORAGE_KEY?JSON.stringify(s):null});
  assert.equal(remaining(recovered,1000000+5000),1495000);
  const h=settle(recovered,1000000+1600000);
  assert.equal(h.outcome,'completed');assert.equal(h.focusMs,1500000);assert.equal(h.finishedAt,2500000);
  assert.equal(recovered.timer.mode,'break');assert.equal(recovered.timer.status,'idle');
  assert.equal(settle(recovered,999999999),null);assert.equal(recovered.history.length,1);
});
test('paused time is excluded and pause survives refresh',()=>{
  const s=freshState();startPause(s,1000000);startPause(s,1060000);
  const recovered=loadState({getItem:()=>JSON.stringify(s)});
  assert.equal(remaining(recovered,5000000),1440000);
  startPause(recovered,5000000);assert.equal(recovered.timer.endAt,6440000);
  assert.equal(settle(recovered,6440000).focusMs,1500000);
});
test('skipped sessions do not inflate completed sessions or focus minutes',()=>{
  const s=freshState(),now=new Date(2026,10,6,10).getTime();
  startPause(s,now);record(s,'skipped',now+60000);reset(s);
  startPause(s,now+120000);settle(s,now+1620000);
  const p=todayProgress(s,new Date(now));
  assert.equal(p.completed,1);assert.equal(p.skipped,1);assert.equal(p.minutes,25);
});
test('completion belongs to its actual local finish day even when resumed the next day',()=>{
  const s=freshState(),now=new Date(2026,10,6,22).getTime();startPause(s,now);
  settle(s,now+24*3600000);assert.equal(s.history[0].day,dayKey(new Date(now+1500000)));
  assert.equal(todayProgress(s,new Date(now)).completed,1);
  assert.equal(todayProgress(s,new Date(now+24*3600000)).completed,0);
});
test('malformed storage safely falls back and invalid durations are ignored',()=>{
  assert.equal(loadState({getItem:()=>'{'}).timer.remaining,1500000);
  assert.equal(loadState({getItem:()=>JSON.stringify({settings:{focus:-1,break:Infinity},tasks:[null,{}],timer:{status:'running'}})}).settings.focus,25);
  assert.deepEqual(loadState({getItem:()=>JSON.stringify({tasks:[null,{}]})}).tasks,[]);
});
test('recording a session twice cannot duplicate progress',()=>{
  const s=freshState();startPause(s,1000000);assert.ok(record(s,'skipped',1010000));
  assert.equal(record(s,'skipped',1020000),null);assert.equal(s.history.length,1);
});
test('a daily task stays done after reload and returns to To do the next day',()=>{
  const state=freshState();
  const today=new Date(2026,10,8,23,59);
  const task={id:'reading',text:'Read notes',done:false,repeat:'daily',date:dayKey(today),time:'09:30',estimate:20,description:'Review chapter two.'};
  state.tasks.push(task);
  completeTask(task,true,today);
  const [saved]=loadState({getItem:()=>JSON.stringify(state)}).tasks;
  assert.equal(taskStatus(saved,today),'done');
  assert.equal(taskStatus(saved,new Date(2026,10,9,0,1)),'todo');
  assert.equal(saved.description,task.description);
  assert.equal(saved.time,'09:30');
});
test('weekly tasks follow their start weekday and older completed tasks remain done',()=>{
  const state=freshState();
  state.tasks.push({id:'weekly',text:'Review',done:false,repeat:'weekly',date:'2026-11-08'},{id:'old',text:'Old task',done:true});
  const [weekly,old]=loadState({getItem:()=>JSON.stringify(state)}).tasks;
  assert.equal(taskStatus(weekly,new Date(2026,10,1)),'upcoming');
  assert.equal(taskStatus(weekly,new Date(2026,10,9)),'upcoming');
  assert.equal(taskStatus(weekly,new Date(2026,10,15)),'todo');
  assert.equal(taskStatus(old,new Date(2026,10,15)),'done');
});

test('long block phases survive reload and catch up from their scheduled deadlines',()=>{
  const s=freshState(), minute=60000, start=new Date(2026,10,6,10).getTime();
  s.tasks.push({id:'reading',text:'Read chapter two',done:false,date:'2026-11-07'});
  startBlockFocus(s,'reading',90*minute,true,start);
  const recovered=loadState({getItem:()=>JSON.stringify(s)});
  assert.equal(recovered.activeTask,'reading');
  assert.equal(recovered.timer.total,50*minute);
  const wake=start+65*minute;
  assert.equal(settle(recovered,wake).intention,'Read chapter two');
  assert.equal(recovered.timer.mode,'break');
  assert.equal(recovered.timer.endAt,start+60*minute);
  assert.equal(settle(recovered,wake).mode,'break');
  assert.equal(recovered.timer.total,30*minute);
  assert.equal(remaining(recovered,wake),25*minute);
  settle(recovered,start+90*minute);
  assert.equal(todayProgress(recovered,new Date(start)).minutes,80);
  assert.equal(recovered.timer.total,25*minute);
  assert.equal(recovered.timer.status,'idle');
});

test('short blocks preserve their exact countdown and skipping rest advances a long block',()=>{
  const s=freshState(), minute=60000;
  startBlockFocus(s,'reading',33*minute+23500,false,0);
  assert.equal(s.timer.endAt,33*minute+23500);
  settle(s,s.timer.endAt);
  assert.equal(s.timer.block,undefined);
  startBlockFocus(s,'reading',120*minute,true,0);
  settle(s,50*minute);
  assert.equal(skipPhase(s,51*minute).outcome,'skipped');
  assert.equal(s.timer.endAt,101*minute);
  reset(s);
  assert.equal(s.timer.block,undefined);
});
test('timer digits fill the seconds side first',()=>{
  for(const [digits,display,seconds] of [['1','00:01',1],['10','00:10',10],['100','01:00',60],['2500','25:00',1500],['18000','180:00',10800]]){
    assert.equal(formatTypedDuration(digits),display);
    assert.equal(parseDuration(digits),seconds*1000);
    assert.equal(parseDuration(display),seconds*1000);
  }
  assert.equal(parseDuration('00:00'),null);
  assert.equal(parseDuration('18001'),null);
});

test('new Calendar blocks reserve rest within the booking in a 5:1 ratio',()=>{
  const now=Date.now(),minute=60000;
  for(const [length,expected] of [[30,[25,5]],[60,[50,10]],[90,[50,10,25,5]]]){
    let state=freshState();
    startBlockFocus(state,'reading',length*minute,'ratio',now);
    for(const [i,total] of expected.entries()){
      assert.equal(state.timer.mode,i%2?'break':'focus');
      assert.equal(state.timer.total,total*minute);
      const end=state.timer.endAt;
      state=loadState({getItem:()=>JSON.stringify(state)});
      settle(state,end);
    }
    assert.equal(state.timer.status,'idle');
    assert.equal(state.history.at(-1).finishedAt,now+length*minute);
  }
});

test('a booking rhythm controls the timer’s complete phase sequence after reload',()=>{
  const at=+new Date(2026,11,12,9),minute=60000;
  for(const [rhythm,expected] of [
    ['longer',[['focus',45],['break',15]]],
    ['frequent',[['focus',25],['break',5],['focus',25],['break',5]]],
    ['uninterrupted',[['focus',90]]]
  ]){
    let state=freshState();
    const minutes=expected.reduce((sum,[,phase])=>sum+phase,0);
    startBlockFocus(state,'reading',minutes*minute,'ratio',at,'2026-12-12',null,'2026-12-12',rhythm);
    for(const [mode,length] of expected){
      assert.equal(state.timer.mode,mode);
      assert.equal(state.timer.total,length*minute);
      state=loadState({getItem:()=>JSON.stringify(state)});
      settle(state,state.timer.endAt);
    }
    assert.equal(state.timer.status,'idle');
    assert.equal(state.history.at(-1).finishedAt,at+minutes*minute);
  }
});

test('each running phase warns once at its own threshold, including after reload',()=>{
  const state=freshState(),start=100000;
  startPause(state,start);
  const warnAt=start+20*60000;
  assert.equal(consumeTimerWarning(state,warnAt-1),null);
  assert.equal(consumeTimerWarning(state,warnAt).left,5*60000);
  const saved=loadState({getItem:()=>JSON.stringify(state)});
  assert.equal(consumeTimerWarning(saved,warnAt+1000),null);
  settle(saved,start+25*60000);
  const breakStart=start+25*60000;
  startPause(saved,breakStart);
  assert.equal(consumeTimerWarning(saved,breakStart+149999),null);
  assert.equal(consumeTimerWarning(saved,breakStart+150000).mode,'break');
  assert.equal(consumeTimerWarning(saved,breakStart+151000),null);
});
test('recovery advances past a phase already in history and catches up to the correct calendar phase',()=>{
  const state=freshState(),minute=60000,start=Date.now(),day=dayKey(new Date(start));
  state.tasks=[{id:'read',text:'Reading',done:false}];
  startBlockFocus(state,'read',150*minute,true,start,day);
  const stale=structuredClone(state.timer);
  settle(state,start+50*minute);
  state.timer=stale;
  const recovery=recoverTimer(state,start+125*minute);
  assert.equal(recovery.changed,true);
  assert.deepEqual(recovery.sessions.map(item=>item.mode),['break','focus','break']);
  assert.equal(state.history.filter(item=>item.id===stale.id).length,1);
  assert.equal(state.timer.mode,'focus');
  assert.equal(remaining(state,start+125*minute),25*minute);
  assert.deepEqual(recoverTimer(state,start+125*minute),{changed:false,sessions:[]});
  assert.equal(recoverTimer(state,start+180*minute).sessions.length,1);
  assert.equal(state.timer.status,'idle');
});

test('a backward clock correction cannot extend the last saved countdown or unpause the timer',()=>{
  const state=freshState(),now=Date.now(),length=state.timer.total;
  startPause(state,now);
  assert.equal(remaining(state,now-3600000),length);
  startPause(state,now+60000);
  assert.equal(recoverTimer(state,now+86400000).changed,false);
  assert.equal(remaining(state,now+86400000),length-60000);
});
