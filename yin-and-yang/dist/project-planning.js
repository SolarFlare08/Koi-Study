import {handoffLink} from './session-handoff.js';
import {correctedFocusBy} from './focus-replay.js';

export function projectResource(value){
  const title=typeof value?.title==='string'?value.title.trim().slice(0,80):'';
  const kind=value?.kind;
  const content=typeof value?.value==='string'?value.value.trim().slice(0,2000):'';
  const entry=kind==='link'?handoffLink(content):content;
  return typeof value?.id==='string'&&value.id&&title&&entry&&['link','note','path'].includes(kind)
    ?{id:value.id,title,kind,value:entry}:null;
}

export function loadProjectResources(project){
  const resources=new Map();
  for(const entry of Array.isArray(project?.resources)?project.resources:[]){
    const resource=projectResource(entry);
    if(resource)resources.set(resource.id,resource);
  }
  return {resources:[...resources.values()],pinnedResourceId:resources.has(project?.pinnedResourceId)?project.pinnedResourceId:''};
}

const strings=(values,limit)=>Array.isArray(values)
  ? [...new Set(values.filter(value=>typeof value==='string').map(value=>value.trim().slice(0,limit)).filter(Boolean))]
  : [];

export function validCautiousEstimate(likely,cautious){
  return Number.isInteger(likely)&&likely>0&&Number.isInteger(cautious)&&cautious>=likely&&cautious<=1440?cautious:null;
}

export function taskTemplate(value){
  if(typeof value?.id!=='string'||typeof value.name!=='string'||!value.name.trim())return null;
  return {
    id:value.id,name:value.name.trim().slice(0,100),
    description:typeof value.description==='string'?value.description.slice(0,2000):'',
    subtasks:strings(value.subtasks,160),
    labels:strings(value.labels,40),
    estimate:Number.isInteger(value.estimate)&&value.estimate>=1&&value.estimate<=1440?value.estimate:null,
    cautiousEstimate:validCautiousEstimate(value.estimate,value.cautiousEstimate)
  };
}

export function projectMilestone(value){
  if(typeof value?.id!=='string'||typeof value.name!=='string'||!value.name.trim()||
    typeof value.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value.date))return null;
  const date=new Date(value.date+'T00:00:00Z');
  if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==value.date)return null;
  return {id:value.id,name:value.name.trim().slice(0,100),date:value.date,taskIds:strings(value.taskIds,Infinity)};
}

export function milestoneProgress(milestone,tasksById){
  const tasks=milestone.taskIds.map(id=>{
    const task=tasksById.get(id);
    const done=Boolean(task?.done || task?.repeat&&task.repeat!=='none'&&(task.completedOn||task.completions?.length));
    return {id,task,done};
  });
  const done=tasks.filter(item=>item.done).length;
  return {milestone,tasks,done,complete:tasks.length>0&&done===tasks.length};
}

export function taskPlanningDeadlines(tasks,projects){
  const byId=new Map(tasks.map(task=>[task.id,task]));
  const deadlines=new Map(tasks.filter(task=>task.deadline).map(task=>[task.id,task.deadline]));
  for(const project of projects){
    if(project.archived)continue;
    for(const milestone of project.milestones||[]){
      for(const id of milestone.taskIds){
        const task=byId.get(id);
        if(task?.projectId!==project.id||task.repeat&&task.repeat!=='none'&&(task.completedOn||task.completions?.length))continue;
        const prior=deadlines.get(id);
        if(!prior||milestone.date<prior)deadlines.set(id,milestone.date);
      }
    }
  }
  return deadlines;
}

export function calendarRelatedTasks(task,tasks,projects){
  const ids=new Set(task.prerequisiteIds||[]);
  for(const item of tasks)if(item.prerequisiteIds?.includes(task.id))ids.add(item.id);
  for(const project of projects){
    if(project.archived)continue;
    for(const milestone of project.milestones||[]){
      if(milestone.taskIds.includes(task.id))for(const id of milestone.taskIds)ids.add(id);
    }
  }
  return tasks.filter(item=>item.id!==task.id&&ids.has(item.id)&&!item.skipped);
}

export function calendarTaskLinks(tasks,projects){
  const labels=new Map(),names=new Map(tasks.map(task=>[task.id,task.text]));
  function add(id,label){
    if(!labels.has(id))labels.set(id,new Set());
    labels.get(id).add(label);
  }
  for(const project of projects){
    if(project.archived)continue;
    for(const {name,taskIds} of project.milestones||[]){
      for(const id of taskIds)if(names.has(id))add(id,`Milestone · ${name}`);
    }
  }
  for(const task of tasks){
    for(const id of task.prerequisiteIds||[]){
      if(!names.has(id))continue;
      add(task.id,`Depends on ${names.get(id)}`);
      add(id,`Prerequisite for ${task.text}`);
    }
  }
  return labels;
}

export function projectFocusTime(history){
  const focus=new Map();
  for(const session of history){
    if(session.mode!=='focus'||session.outcome!=='completed')continue;
    for(const [taskId,ms] of correctedFocusBy(session,'taskId'))focus.set(taskId,(focus.get(taskId)||0)+ms);
  }
  return focus;
}

export function remainingTaskWork(task,focus){
  return task.estimate?Math.max(0,task.estimate-(focus.get(task.id)||0)/60000):null;
}

export function remainingProjectWork(items,history){
  const focus=projectFocusTime(history);
  let minutes=0, unestimated=0;
  for(const {task,done} of items){
    if(done||!task)continue;
    const remaining=remainingTaskWork(task,focus);
    if(remaining===null)unestimated++;
    else minutes+=remaining;
  }
  return {minutes:Math.ceil(minutes),unestimated};
}

export function projectDecision(value){
  const date=new Date(`${value?.date}T00:00:00Z`);
  if(typeof value?.id!=='string'||!Number.isFinite(+date)||date.toISOString().slice(0,10)!==value.date)return null;
  const name=typeof value.name==='string'?value.name.trim().slice(0,120):'';
  const reason=typeof value.reason==='string'?value.reason.trim().slice(0,3000):'';
  if(!name||!reason)return null;
  return {id:value.id,date:value.date,name,reason,taskIds:strings(value.taskIds,Infinity),
    milestoneId:typeof value.milestoneId==='string'?value.milestoneId:''};
}
