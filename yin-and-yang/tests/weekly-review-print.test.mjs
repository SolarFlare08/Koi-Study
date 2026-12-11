import assert from 'node:assert/strict';
import {test} from 'node:test';
import {freshState} from '../dist/state.js';
import {weeklyPrintData,weeklyPrintMarkup} from '../dist/weekly-review-print.js';

const day='2026-12-07',at=(key,time)=>+new Date(key+'T'+time);
const weekTime=at(day,'12:00'),m=60000;

test('weekly print includes each selected activity and clips timed work to the week',()=>{
  const state=freshState();
  state.projects=[{id:'math',name:'Calculus'}];
  state.tasks=[{id:'work',text:'Finish proof',done:true,completedOn:day,projectId:'math'}];
  state.taskActivity=[{id:'done',taskId:'work',text:'Finish proof',projectId:'math',at:weekTime}];
  state.history=[{id:'focus',mode:'focus',outcome:'skipped',taskId:'work',taskTitle:'Finish proof',projectId:'math',day,
    finishedAt:at(day,'00:15'),focusMs:30*m,nextHandoff:{resumeNote:'Private stopping point'}}];
  state.dailyRituals={[day]:{annotate:{title:'Field Studies',author:'A. Lee',chapters:'2–3'},
    crochet:{done:true,projectId:'scarf'}}};
  state.finishedBooks=[{id:'book',title:'Field Studies',author:'A. Lee',finishedOn:day,review:'Private book review'}];
  const crochet={projects:[{id:'scarf',name:'Scarf',checkpoints:[{at:weekTime,note:'Private checkpoint'}],patternChanges:[]}],
    usage:[{projectId:'scarf',grams:15,at:weekTime}],
    timeLog:[{projectId:'scarf',date:day,minutes:25},{projectId:'scarf',startedAt:at('2026-12-06','23:45'),endedAt:at(day,'00:10')}]};
  const data=weeklyPrintData(state,state.tasks,crochet,new Date(day+'T12:00:00'));
  assert.equal(data.focusMs,15*m);
  assert.equal(data.focusCount,1);
  assert.equal(data.completed[0].text,'Finish proof');
  assert.equal(data.chapters,2);
  assert.equal(data.reading[0].finishes[0].day,day);
  assert.equal(data.crochet[0].ms,35*m);
  assert.equal(data.crochet[0].grams,15);
  const selections=new Set(['focus','completed','reading','crochet']);
  const publicCopy=weeklyPrintMarkup(data,selections,new Set());
  assert.match(publicCopy,/Finish proof/);
  assert.match(publicCopy,/Field Studies/);
  assert.match(publicCopy,/35 min logged/);
  assert.doesNotMatch(publicCopy,/Private/);
  const allowed=new Set(data.notes.filter(note=>note.section==='reading').map(note=>note.id));
  assert.match(weeklyPrintMarkup(data,selections,allowed),/Private book review/);
  assert.doesNotMatch(weeklyPrintMarkup(data,new Set(['focus']),allowed),/Reading|Private book review/);
  const next=weeklyPrintData(state,state.tasks,crochet,new Date('2026-12-14T12:00:00'));
  assert.equal(next.focusMs,0);
  assert.deepEqual(next.reading,[]);
  assert.deepEqual(next.crochet,[]);
});
