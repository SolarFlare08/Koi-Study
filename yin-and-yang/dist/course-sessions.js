import {addReplayEvent} from './focus-replay.js';
import {taskReference} from './focus-reference.js';
import {sessionHandoff} from './session-handoff.js';

const isDay=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value);

export function courseSessionTaskId(timer){
  return timer.block?.taskId||timer.courseContext?.taskId||
    (timer.replay?.at(-1)?.taskId??timer.taskSnapshot?.id);
}

export function loadCourseContext(value){
  if(typeof value?.projectId!=='string'||!value.projectId||typeof value.taskId!=='string'||!value.taskId||!isDay(value.taskDay))return null;
  return {projectId:value.projectId,taskId:value.taskId,taskDay:value.taskDay,
    handoff:sessionHandoff(value.handoff),reference:taskReference(value.reference)};
}

export function courseTaskContext(task,timer){
  const context=timer.courseContext;
  if(!task||context?.taskId!==task.id)return task;
  return {...task,resumeLocation:'',resumeNote:'',resumeResource:'',...context.handoff,reference:context.reference};
}

export function pauseCourseSession(timer,task,project,location,day,now){
  if(timer.mode!=='focus'||!['running','paused'].includes(timer.status)||!timer.id||
      !project||project.archived||task?.projectId!==project.id||courseSessionTaskId(timer)!==task.id)return null;
  const left=timer.status==='running'?Math.max(0,timer.endAt-now):timer.remaining;
  if(!(left>0))return null;
  const source=courseTaskContext(task,timer);
  const bookmark=timer.block||timer.calendarBlock;
  const context=loadCourseContext({projectId:project.id,taskId:task.id,
    taskDay:bookmark?.taskDay||bookmark?.occurrence||timer.courseContext?.taskDay||day,
    handoff:{...source,resumeLocation:location.trim()||source.resumeLocation},reference:source.reference});
  if(!context)return null;
  const paused={...structuredClone(timer),mode:'focus',status:'paused',remaining:left,endAt:null,courseContext:context,
    nextHandoff:context.handoff||undefined,handoffTaskId:context.handoff?task.id:undefined};
  if(!paused.replay?.length){
    const worked=Math.max(0,timer.total-left);
    const stopped=timer.status==='paused'&&Number.isFinite(timer.startedAt)?Math.min(now,timer.startedAt+worked):now;
    addReplayEvent(paused,'start',stopped-worked,task);
    if(stopped<now)addReplayEvent(paused,'pause',stopped,task);
  }
  addReplayEvent(paused,'park',now,task);
  return {id:project.id,parkedAt:now,projectTitle:project.name,taskTitle:task.text,timer:paused};
}

export function loadCourseSessions(value,normalizeTimer,history,activeTimer){
  const saved=new Map();
  const used=new Set(history.map(item=>item.id));
  used.add(activeTimer.id);
  for(const item of Array.isArray(value)?value:[]){
    const raw=item?.timer;
    if(!Number.isFinite(item?.parkedAt)||raw?.mode!=='focus'||raw.status!=='paused'||!(raw.remaining>0)||
      typeof raw.id!=='string'||!raw.id||used.has(raw.id))continue;
    const timer=normalizeTimer(raw);
    if(!timer?.courseContext||timer.courseContext.projectId!==item.id)continue;
    if((saved.get(item.id)?.parkedAt??-Infinity)>=item.parkedAt)continue;
    used.add(raw.id);
    saved.set(item.id,{id:item.id,parkedAt:item.parkedAt,
      projectTitle:typeof item.projectTitle==='string'?item.projectTitle.slice(0,100):'Course',
      taskTitle:typeof item.taskTitle==='string'?item.taskTitle.slice(0,160):'Focus task',timer:{...timer,endAt:null}});
  }
  return [...saved.values()].sort((a,b)=>b.parkedAt-a.parkedAt);
}
