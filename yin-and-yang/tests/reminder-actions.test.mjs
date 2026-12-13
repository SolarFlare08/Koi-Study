import assert from 'node:assert/strict';
import {test} from 'node:test';
import {dueReminders,reminderKinds} from '../dist/reminders.js';
import {recordWaitingReply} from '../dist/task-readiness.js';
import {subscriptionAlert} from '../dist/subscriptions.js';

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
