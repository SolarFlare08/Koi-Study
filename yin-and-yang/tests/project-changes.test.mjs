import {test} from 'node:test';
import assert from 'node:assert/strict';
import {projectVisitChanges,projectVisitSnapshot,readProjectVisit,saveProjectVisit} from '../dist/project-changes.js';
import {freshState,loadState,STORAGE_KEY} from '../dist/state.js';

const storage=()=>{
  const entries=new Map();
  return {getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value)};
};

test('project changes distinguish edits, deadlines, completion, linked notes, and deleted records',()=>{
  const device=storage(),state=freshState();
  const project={id:'course',name:'Physics',thoughts:[{key:'thought',text:'Ask about damping'}],resources:[]};
  state.tasks=[
    {id:'work',text:'Practice',projectId:project.id,deadline:'2026-12-03',done:false},
    {id:'moved',text:'Reading',projectId:project.id,done:false},
    {id:'deleted',text:'Old task',projectId:project.id,done:false}
  ];
  state.stickyNotes=[{id:'linked',title:'Questions',body:'Why?',taskId:'work'},{id:'layout',title:'Formulas',body:'Constant',related:[{kind:'project',id:project.id}],x:1}];
  const first=projectVisitSnapshot(state,project,123);
  assert.equal(readProjectVisit(device,project.id),null);
  assert.ok(saveProjectVisit(device,project.id,first));
  state.tasks[0].deadline='2026-12-05';
  state.tasks[0].done=true;
  state.tasks[1].projectId='different';
  state.tasks.pop();
  state.stickyNotes[0].body='Why does it decay?';
  state.stickyNotes[1].x=70;
  project.thoughts=[];
  project.resources=[{id:'resource',kind:'note',title:'Timing',value:'Revisit on Friday'}];
  const current=projectVisitSnapshot(state,project,456);
  const result=projectVisitChanges(readProjectVisit(device,project.id),current,state);
  assert.deepEqual(result.tasks.map(({id,action,open})=>[id,action,open]),[
    ['work','Completed',true],['moved','Moved out of project',true],['deleted','Deleted',false]]);
  assert.deepEqual(result.deadlines.map(({before,deadline})=>[before,deadline]),[['2026-12-03','2026-12-05']]);
  assert.deepEqual(result.notes.map(({id,action,open})=>[id,action,open]),[
    ['linked','Edited',true],['resource','Added to project',true],['thought','Removed',false]]);
  assert.equal(readProjectVisit(device,'different'),null);
});

test('existing projects and notes keep a stable baseline through app state loading',()=>{
  const device=storage(),state=freshState();
  const project={id:'physics',name:'Physics'};
  state.projects=[project];
  state.tasks=[{id:'task',text:'Review',done:false,projectId:project.id}];
  state.stickyNotes=[{id:'note',title:'',body:'A thought',taskId:'task'}];
  const first=projectVisitSnapshot(state,project);
  device.setItem(STORAGE_KEY,JSON.stringify(state));
  const restored=loadState(device);
  const current=projectVisitSnapshot(restored,restored.projects[0]);
  assert.deepEqual(projectVisitChanges(first,current,restored),{tasks:[],deadlines:[],notes:[]});
});
