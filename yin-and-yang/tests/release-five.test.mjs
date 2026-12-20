import {test} from 'node:test';
import assert from 'node:assert/strict';
import {adjustCountdown,canAdjustCountdown,applyQuickTimerLength,extendTimer,freshState,startPause,reset,loadState,remaining,settle,startTaskTiming,startBlockFocus,STORAGE_KEY,dayKey} from '../dist/state.js';
import {focusCompass,focusWeek} from '../dist/focus-compass.js';
import {createBackup,readBackup,saveRestorePoint,loadRestorePoints} from '../dist/backup.js';
import {installAutomaticBackup,rotateAutomaticPoints} from '../dist/automatic-backup.js';

const memory=()=>{const map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};};
test('automatic backups initialize on the website without a desktop bridge',async t=>{
  t.mock.timers.enable({apis:['setTimeout','setInterval']});
  const window=new EventTarget();
  const document=new EventTarget();
  const globals={window,document,location:{hostname:'127.0.0.1'}};
  for(const [key,value] of Object.entries(globals)){
    const original=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,configurable:true});
    t.after(()=>{if(original)Object.defineProperty(globalThis,key,original);else delete globalThis[key];});
  }
  const statusEvent=new Promise(resolve=>window.addEventListener('garden-backup-status',resolve,{once:true}));
  const backups=installAutomaticBackup({storage:memory(),getState:freshState,getCaptures:()=>[]});
  assert.equal(backups.desktop,false);
  assert.doesNotThrow(()=>backups.openFolder());
  const event=await statusEvent;
  assert.match(event.detail.disk,/Windows app/);
});
test('Windows disk retries independently of local snapshots and ignores an old acknowledgement',async t=>{
  t.mock.timers.enable({apis:['setTimeout','setInterval','Date'],now:Date.now()});
  const host=new EventTarget(),window=new EventTarget(),messages=[];
  host.postMessage=message=>messages.push(message);
  window.chrome={webview:host};
  let points=[];
  const indexedDB={open(){
    const request={result:{close(){},transaction(){
      const transaction={objectStore:()=>({
        get(){
          const result={result:points};
          queueMicrotask(()=>{result.onsuccess?.();transaction.oncomplete();});
          return result;
        },
        put(value){points=value;}
      })};
      return transaction;
    }}};
    queueMicrotask(()=>request.onsuccess());return request;
  }};
  for(const [key,value] of Object.entries({window,document:new EventTarget(),location:{hostname:'yin-and-yang.local'},indexedDB})){
    const original=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,configurable:true});
    t.after(()=>{if(original)Object.defineProperty(globalThis,key,original);else delete globalThis[key];});
  }
  const state=freshState(),backup=installAutomaticBackup({storage:memory(),getState:()=>state,getCaptures:()=>[]});
  const requests=()=>messages.filter(item=>item.type==='backup');
  const reply=data=>host.dispatchEvent(new MessageEvent('message',{data:{type:'backup-result',...data}}));
  await backup.run();
  assert.equal(points.length,1);
  const [first]=requests();
  reply({requestId:first.requestId,error:'Drive unavailable'});
  assert.match(backup.status().disk,/Drive unavailable/);
  t.mock.timers.tick(5*60000);
  const second=requests()[1];
  assert.ok(second);
  assert.notEqual(second.requestId,first.requestId);
  assert.equal(points.length,1);
  const at=new Date().toISOString();
  reply({requestId:first.requestId,at,path:'old.json'});
  assert.equal(backup.diskPoint(),undefined);
  reply({requestId:second.requestId,at,path:'current.json'});
  assert.equal(backup.diskPoint()?.path,'current.json');
  t.mock.timers.tick(5*60000);
  assert.equal(requests().length,2);
  await backup.retry('disk');
  const third=requests()[2];
  assert.ok(third);
  assert.equal(backup.status().diskPending,true);
  assert.equal(points.length,1);
  reply({requestId:third.requestId,error:'Drive unavailable',at,path:'current.json'});
  assert.equal(backup.status().diskError,'Drive unavailable');
  assert.equal(backup.diskPoint()?.path,'current.json');
  backup.refresh();
  reply({at,path:'current.json'});
  assert.equal(backup.status().diskError,'Drive unavailable');
  await backup.retry('local');
  assert.equal(points.length,2);
  assert.equal(requests().length,3);
  assert.equal(backup.status().diskError,'Drive unavailable');
  await backup.retry('disk');
  reply({requestId:requests()[3].requestId,at,path:'updated.json'});
  assert.equal(backup.status().diskError,'');
});
test('focus ring follows timestamps and pauses, resets without retaining old progress',()=>{
  const state=freshState(),now=Date.now();startPause(state,now);
  assert.equal(focusCompass(state,now).progress,0);
  assert.equal(focusCompass(state,now+state.timer.total/2).progress,.5);
  startPause(state,now+60000);
  assert.equal(focusCompass(state,now+600000).endsAt,null);
  assert.equal(focusCompass(state,now+600000).progress,focusCompass(state,now+60000).progress);
  reset(state,'focus',now+600000);
  assert.equal(focusCompass(state,now+600000).progress,0);
});
test('daily goal survives settings load and portable backup, excluding skipped sessions',()=>{
  const state=freshState(),storage=memory(),now=Date.now();state.settings.dailyFocusGoal=90;
  state.history=[{id:'done',day:dayKey(new Date(now)),mode:'focus',outcome:'completed',focusMs:30*60000,finishedAt:now},
    {id:'skip',day:dayKey(new Date(now)),mode:'focus',outcome:'skipped',focusMs:20*60000,finishedAt:now}];
  storage.setItem(STORAGE_KEY,JSON.stringify(state));
  const loaded=loadState(storage);assert.equal(loaded.settings.dailyFocusGoal,90);
  const summary=focusCompass(loaded,now);assert.equal(summary.today.minutes,30);assert.equal(summary.ratio,1/3);
  assert.equal(readBackup(JSON.stringify(createBackup(state,storage,[]))).state.settings.dailyFocusGoal,90);
});
test('automatic snapshots rotate independently, remain restorable, and do not mutate previous snapshots',()=>{
  const storage=memory(),state=freshState();saveRestorePoint(storage,createBackup(state,storage,[]));
  let points=[];
  for(let i=0;i<5;i++){state.intention='Snapshot '+i;points=rotateAutomaticPoints(points,createBackup(structuredClone(state),storage,[]));}
  assert.equal(loadRestorePoints(storage).length,1);
  assert.equal(points.length,3);assert.equal(points[0].snapshot.data.state.intention,'Snapshot 4');
  assert.equal(readBackup(JSON.stringify(points[2].snapshot)).state.intention,'Snapshot 2');
  const before=JSON.stringify(points);rotateAutomaticPoints(points,createBackup(state,storage,[]));
  assert.equal(JSON.stringify(points),before);
});
test('adding time keeps elapsed progress and the same session across reloads and pauses',()=>{
  const state=freshState(),storage=memory(),start=Date.now(),minute=60000;
  const time=start+10*minute;startPause(state,start);
  const {id,endAt}=state.timer,before=focusCompass(state,time).progress;
  assert.equal(extendTimer(state,5*minute,time),true);
  assert.equal(state.timer.id,id);assert.equal(state.timer.endAt,endAt+5*minute);
  assert.equal(focusCompass(state,time).progress,before);
  storage.setItem(STORAGE_KEY,JSON.stringify(state));
  const loaded=loadState(storage);
  assert.equal(focusCompass(loaded,time).progress,before);
  startPause(loaded,time+minute);
  const progress=focusCompass(loaded,time+minute).progress;
  assert.equal(extendTimer(loaded,minute,time+2*minute),true);
  assert.equal(remaining(loaded,time+4*minute),20*minute);
  assert.equal(loaded.timer.endAt,null);
  assert.equal(focusCompass(loaded,time+4*minute).progress,progress);
  startPause(loaded,time+4*minute);
  assert.equal(extendTimer(loaded,minute,loaded.timer.endAt),false);
  assert.equal(settle(loaded,loaded.timer.endAt+minute).focusMs,31*minute);
  reset(loaded,'focus');assert.equal(loaded.timer.total,25*minute);
});
test('quick times set the default or change one task phase without discarding its plan',()=>{
  const state=freshState();
  assert.equal(applyQuickTimerLength(state,45),true);
  reset(state);assert.equal(state.timer.total,45*60000);
  startTaskTiming(state,'task',90);
  assert.equal(applyQuickTimerLength(state,25),true);
  assert.equal(state.timer.taskPlan.totalMs,90*60000);
  const now=Date.now();startPause(state,now);
  assert.equal(applyQuickTimerLength(state,15),false);
  state.timer.block={taskId:'task',left:60000};
  assert.equal(extendTimer(state,60000,now),false);
});
test('quick countdown adjustments preserve elapsed time and pause state',()=>{
  const state=freshState(),minute=60000,now=+new Date('2026-12-20T13:00');
  assert.equal(adjustCountdown(state,5*minute,now),true);
  assert.equal(state.timer.remaining,30*minute);
  assert.equal(state.settings.focus,25);
  startPause(state,now);
  const id=state.timer.id,time=now+6*minute;
  assert.equal(adjustCountdown(state,10*minute,time),true);
  assert.equal(remaining(state,time),34*minute);
  assert.equal(adjustCountdown(state,-5*minute,time),true);
  assert.equal(state.timer.total-remaining(state,time),6*minute);
  assert.equal(state.timer.id,id);
  startPause(state,time);
  assert.equal(adjustCountdown(state,5*minute,time+minute),true);
  assert.equal(state.timer.status,'paused');
  assert.equal(state.timer.endAt,null);
  const restored=loadState({getItem:key=>key===STORAGE_KEY?JSON.stringify(state):null});
  assert.equal(restored.timer.id,id);
  assert.equal(restored.timer.total-restored.timer.remaining,6*minute);
  reset(state,'break');
  assert.equal(canAdjustCountdown(state,-5*minute,now),false);
});

test('a booked countdown adjustment affects the current phase and preserves later rest',()=>{
  const state=freshState(),minute=60000,now=+new Date('2026-12-20T13:00'),day=dayKey(new Date(now));
  state.tasks=[{id:'task',text:'Practice',time:'13:00',date:day,estimate:60,repeat:'none',done:false}];
  startBlockFocus(state,'task',60*minute,'ratio',now,day);
  assert.equal(state.timer.total,50*minute);
  assert.equal(adjustCountdown(state,5*minute,now+10*minute),true);
  assert.equal(remaining(state,now+10*minute),45*minute);
  assert.equal(state.timer.block.left,10*minute);
  assert.equal(state.tasks[0].estimate,60);
  assert.equal(adjustCountdown(state,-5*minute,now+10*minute),true);
  assert.equal(state.timer.total,50*minute);
});

test('focus week spans seven local dates and distinguishes skipped sessions from goal progress',()=>{
  const state=freshState(),now=new Date(2026,10,3,10);
  state.settings.dailyFocusGoal=30;
  state.history=[
    {day:'2026-10-27',mode:'focus',outcome:'completed',focusMs:60*60000},
    {day:'2026-10-28',mode:'focus',outcome:'completed',focusMs:15*60000},
    {day:'2026-11-01',mode:'focus',outcome:'skipped',focusMs:30*60000},
    {day:'2026-11-03',mode:'focus',outcome:'completed',focusMs:30*60000},
    {day:'2026-11-03',mode:'break',outcome:'completed',focusMs:5*60000}
  ];
  const week=focusWeek(state,+now);
  assert.equal(week.days[0].key,'2026-10-28');assert.equal(week.days.length,7);
  assert.equal(week.days.find(day=>day.key==='2026-11-01').skipped,1);
  assert.equal(week.total,45);assert.equal(week.met,1);
});
