import {focusTaskHolds, focusTaskQueue} from './calendar.js';
import {milestoneProgress, projectFocusTime, remainingTaskWork} from './project-planning.js';
import {dayKey, unfinishedPrerequisites} from './state.js';

function dependencyContext(tasks,projects,history,now){
  return {byId:new Map(tasks.map(task=>[task.id,task])),focus:projectFocusTime(history),
    archived:new Set(projects.filter(project=>project.archived).map(project=>project.id)),now};
}

export function milestoneDependencies(milestone,tasks,projects,history,now=new Date()){
  return describeMilestone(milestone,dependencyContext(tasks,projects,history,now));
}

export function projectMilestoneMap(project,tasks,projects,history,now=new Date()){
  const context=dependencyContext(tasks,projects,history,now);
  return [...(project.milestones||[])].sort((a,b)=>a.date.localeCompare(b.date)).map(milestone=>{
    const detail=describeMilestone(milestone,context);
    const {progress,rows,next,missing}=detail;
    const blocked=rows.filter(node=>node.linked&&(node.prerequisites.length||node.hold?.kind==='waiting'||node.unresolved||node.archived)).length+missing;
    const status=progress.complete?'complete':!progress.tasks.length?'unlinked':next?'ready':
      blocked?'blocked':rows.some(node=>node.hold?.kind==='snoozed')?'snoozed':'scheduled';
    return {...detail,status,blocked};
  });
}

function describeMilestone(milestone,{byId,focus,archived,now}){
  const progress=milestoneProgress(milestone,byId);
  const linked=new Set(milestone.taskIds);
  const missing=progress.tasks.filter(item=>!item.task).length;
  const nodes=new Map();
  const pending=progress.tasks.filter(item=>item.task&&!item.done).map(item=>item.task);
  for(let i=0;i<pending.length;i++){
    const task=pending[i];
    if(nodes.has(task.id))continue;
    const prerequisites=unfinishedPrerequisites(task,byId);
    nodes.set(task.id,{task,linked:linked.has(task.id),prerequisites,dependents:[],minutes:remainingTaskWork(task,focus)});
    for(const prerequisite of prerequisites)if(!nodes.has(prerequisite.id))pending.push(prerequisite);
  }
  let estimate=0,unestimated=0;
  const counts=new Map(),ordered=[];
  for(const node of nodes.values()){
    if(node.minutes===null)unestimated++;
    else estimate+=node.minutes;
    counts.set(node.task.id,node.prerequisites.length);
    if(!node.prerequisites.length)ordered.push(node);
    for(const task of node.prerequisites)nodes.get(task.id).dependents.push(node);
  }
  // Processing prerequisites first gives each task the longest path leading into it.
  const paths=new Map();
  let longest=null;
  for(let i=0;i<ordered.length;i++){
    const node=ordered[i];
    let previous=null;
    for(const task of node.prerequisites){
      const path=paths.get(task.id);
      if(!previous||longer(path,previous))previous=path;
    }
    const path={node,previous,minutes:(previous?.minutes||0)+(node.minutes||0),length:(previous?.length||0)+1};
    paths.set(node.task.id,path);
    if(node.linked&&(!longest||longer(path,longest)))longest=path;
    for(const dependent of node.dependents){
      const id=dependent.task.id,left=counts.get(id)-1;
      counts.set(id,left);
      if(!left)ordered.push(dependent);
    }
  }
  const unresolved=[...nodes.values()].filter(node=>!paths.has(node.task.id));
  const chain=[];
  for(let path=unresolved.length?null:longest;path;path=path.previous)chain.push(path.node);
  chain.reverse();

  const queue=focusTaskQueue([...nodes.values()].map(node=>node.task).filter(task=>!archived.has(task.projectId)),now,[],byId);
  const ready=new Set(queue.map(task=>task.id));
  let next=null;
  for(const task of queue){
    const node=nodes.get(task.id);
    const unlocks=node.dependents.filter(dependent=>dependent.prerequisites.length===1).map(dependent=>dependent.task);
    if(!next||unlocks.length>next.unlocks.length)next={task,unlocks};
  }
  const rows=[...ordered,...unresolved].map(node=>{
    const hold=focusTaskHolds(node.task,dayKey(now),byId).find(item=>item.kind!=='blocked');
    return {...node,ready:ready.has(node.task.id),hold,archived:archived.has(node.task.projectId),unresolved:!paths.has(node.task.id)};
  });
  return {progress,missing,rows,minutes:Math.ceil(estimate),unestimated,next,chain,chainMinutes:chain.length?Math.ceil(longest.minutes):0};
}

function longer(a,b){
  return a.minutes>b.minutes||a.minutes===b.minutes&&a.length>b.length;
}
