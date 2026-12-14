import assert from 'node:assert/strict';
import {test} from 'node:test';
import {contextBlockEnd,contextReminderRecord,dueContextReminders,dueReminders,reminderKinds} from '../dist/reminders.js';
import {freshState,loadState,reset,settle,startPause} from '../dist/state.js';
import {addReplayEvent} from '../dist/focus-replay.js';
import {createBackup,readBackup} from '../dist/backup.js';
import {recordWaitingReply} from '../dist/task-readiness.js';
import {subscriptionAlert} from '../dist/subscriptions.js';

test('Garden reminders wait for a real rest start or task start and survive reload',()=>{
  const state=freshState(),at=time=>+new Date('2026-12-13T'+time);
  const lab={id:'lab',text:'Lab report',done:false},review={id:'review',text:'Review',done:false};
  state.tasks=[lab,review];
  startPause(state,at('13:55'),lab.id);
  startPause(state,at('13:57'));
  const reminder=(id,kind,taskId)=>contextReminderRecord({id,text:id,kind,taskId,createdAt:at('14:00')});
  state.contextReminders=[reminder('rest','break-start'),reminder('lab','task-start',lab.id),reminder('review','task-start',review.id)];
  startPause(state,at('14:01'),lab.id);
  assert.deepEqual(dueContextReminders(state,at('14:01')),[]);
  startPause(state,at('14:02'));
  addReplayEvent(state.timer,'switch',at('14:03'),review);
  assert.deepEqual(dueContextReminders(state,at('14:03')),[]);
  startPause(state,at('14:04'),review.id);
  const [started]=dueContextReminders(state,at('14:04'));
  assert.deepEqual([started.id,started.firedAt],['review',at('14:04')]);
  state.contextReminders[2]=started;
  reset(state,'break');
  assert.deepEqual(dueContextReminders(state,at('14:05')),[]);
  startPause(state,at('14:06'));
  settle(state,at('14:11'));
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.deepEqual(dueContextReminders(restored,at('14:15')).map(item=>[item.id,item.firedAt]),[['rest',at('14:06')]]);
  const backup=readBackup(JSON.stringify(createBackup(restored,{getItem:()=>null},[]))).state;
  assert.deepEqual(backup.contextReminders,restored.contextReminders);
});

test('a block-end reminder follows edits and skips removed bookings',()=>{
  const state=freshState(),day='2026-12-13',at=time=>+new Date(day+'T'+time);
  const task={id:'lab',text:'Lab report',date:day,time:'15:00',estimate:30,done:false};
  const booking={type:'task',id:task.id,occurrence:day};
  state.tasks=[task];
  state.contextReminders=[contextReminderRecord({id:'end',text:'Email notes',kind:'block-end',booking,createdAt:at('14:00')})];
  assert.deepEqual(dueContextReminders(state,at('15:29')),[]);
  task.time='16:00';
  assert.deepEqual(dueContextReminders(state,at('15:30')),[]);
  assert.deepEqual(dueContextReminders(state,at('16:31')).map(item=>item.firedAt),[at('16:30')]);
  state.tasks=[];
  assert.deepEqual(dueContextReminders(state,at('16:31')),[]);
});

test('Garden backup reminders keep the earlier trigger and deliver once after reload',()=>{
  const state=freshState(),day='2026-12-13',at=time=>+new Date(day+'T'+time);
  const reminder=(id,backupAt)=>contextReminderRecord({id,kind:'break-start',text:id,createdAt:at('14:00'),backupAt});
  state.contextReminders=[reminder('break first',at('17:00')),reminder('clock first',at('15:00')),
    reminder('tie',at('16:00'))];
  assert.deepEqual(dueContextReminders(state,at('14:59')),[]);
  reset(state,'break');
  startPause(state,at('16:00'));
  const fired=dueContextReminders(state,at('17:30'));
  assert.deepEqual(fired.map(item=>[item.id,item.firedAt,item.firedBy]),[
    ['break first',at('16:00'),undefined],['clock first',at('15:00'),'backup'],['tie',at('16:00'),undefined]
  ]);
  state.contextReminders=fired;
  const restored=loadState({getItem:()=>JSON.stringify(state)});
  assert.deepEqual(restored.contextReminders,fired);
  assert.deepEqual(dueContextReminders(restored,at('18:00')),[]);
  const backup=readBackup(JSON.stringify(createBackup(restored,{getItem:()=>null},[]))).state;
  assert.deepEqual(backup.contextReminders,fired);
  assert.equal(reminder('old date',at('13:00')).backupAt,undefined);
});

test('a removed Calendar block can still deliver a Garden reminder at its backup time',()=>{
  const state=freshState(),day='2026-12-13',at=time=>+new Date(day+'T'+time);
  const booking={type:'event',id:'canceled',occurrence:day};
  state.contextReminders=[contextReminderRecord({id:'notes',kind:'block-end',text:'Send notes',booking,createdAt:at('14:00'),backupAt:at('17:00')})];
  assert.deepEqual(dueContextReminders(state,at('16:59')),[]);
  assert.deepEqual(dueContextReminders(state,at('17:01')).map(item=>[item.firedAt,item.firedBy]),[[at('17:00'),'backup']]);
});

test('a reminder on a recurring event follows its moved occurrence only',()=>{
  const state=freshState(),day='2026-12-13',next='2026-12-14',at=(date,time)=>+new Date(date+'T'+time);
  const event={id:'class',title:'Class',manual:true,repeat:'daily',start:at(day,'11:00'),end:at(day,'12:00'),excludedDays:[day]};
  const moved={id:'moved',title:'Class',manual:true,repeat:'none',start:at(next,'14:00'),end:at(next,'15:00'),
    planSeriesId:event.id,planOccurrenceDay:day};
  const booking={type:'event',id:event.id,seriesId:event.id,occurrence:day};
  state.calendarEvents=[event,moved];
  assert.deepEqual(contextBlockEnd(state,booking),{at:at(next,'15:00'),title:'Class',destination:{eventId:'moved',date:next}});
  state.calendarEvents=[event];
  assert.equal(contextBlockEnd(state,booking),null);
});

test('an optional cutoff includes the whole date and prompts once that date has passed',()=>{
  const task={id:'reading',text:'Extra reading',optional:true,optionalCutoff:'2026-12-11'};
  assert.deepEqual(dueReminders([task],[],new Date('2026-12-11T23:59')),[]);
  const now=new Date('2026-12-12T00:00');
  assert.equal(dueReminders([task],[],now)[0].kind,'optional-cutoff');
  for(const update of [{done:true},{optional:false},{optionalDroppedFrom:'2026-12-12'}]){
    assert.deepEqual(dueReminders([{...task,...update}],[],now),[]);
  }
});

test('due reminders keep each distinct action and respect the configured renewal time',()=>{
  const today='2026-12-10';
  const now=new Date(today+'T09:30:00');
  const tasks=[
    {id:'submit',text:'Submit assignment',deadline:'2026-12-09'},
    {id:'wait',text:'Confirm lab booking',waitingFor:{subject:'Lab coordinator',followUp:today},reminderAt:+now-1000},
    {id:'personal',text:'Call the shop',reminderAt:+now-60000},
    {id:'complete',text:'Already done',done:true,deadline:today},
    {id:'later',text:'Future deadline',deadline:'2026-12-11'}
  ];
  const subscription={id:'monthly',name:'Library membership',renewal:today,cycle:'monthly',alertDays:2,alertTime:'09:00',lastAlert:today+':renewal'};
  const reminders=dueReminders(tasks,[subscription],now);
  assert.deepEqual(reminders.map(item=>[item.kind,reminderKinds[item.kind].action]),[
    ['deadline','Open task'],['follow-up','Record reply'],['renewal','Review renewal'],['task','Open task']
  ]);
  assert.equal(reminders[0].overdue,true);
  assert.equal(reminders[1].subject,'Lab coordinator');
  assert.equal(subscriptionAlert(subscription,now),null);
  assert.equal(dueReminders([], [subscription], new Date(today+'T08:30:00')).length,0);
});

test('recording a reply keeps or clears the waiting hold and Undo restores the prior comment list and follow-up',()=>{
  const today='2026-12-10';
  const waiting={subject:'Lab coordinator',followUp:today,notified:true,decisionOn:'2026-12-15',fallback:'Check another room'};
  const task={id:'lab',text:'Reserve a room',waitingFor:waiting,comments:[],prerequisiteIds:['approval'],deadline:'2026-12-17'};
  const options={today,at:+new Date(today+'T10:00:00'),id:'reply',clear:false,followUp:'2026-12-12'};
  assert.equal(recordWaitingReply(task,'Not saved',options,()=>false),null);
  assert.deepEqual(task.waitingFor,waiting);
  assert.equal(task.comments.length,0);
  const undo=recordWaitingReply(task,'Room B might be free.',options,()=>true);
  assert.equal(task.waitingFor.followUp,'2026-12-12');
  assert.equal(task.waitingFor.notified,false);
  assert.equal(task.waitingFor.fallback,waiting.fallback);
  assert.equal(task.comments[0].text,'Reply from Lab coordinator: Room B might be free.');
  assert.equal(undo({tasks:[task]}),true);
  assert.deepEqual(task.waitingFor,waiting);
  assert.equal(task.comments.length,0);
  const clear=recordWaitingReply(task,'Room B is available.',{...options,clear:true},()=>true);
  assert.equal(task.waitingFor,undefined);
  assert.deepEqual(task.prerequisiteIds,['approval']);
  assert.equal(task.deadline,'2026-12-17');
  assert.equal(clear({tasks:[task]}),true);
});
