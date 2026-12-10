import {unavailableRanges} from './availability.js';
import {timerExtensionConflicts} from './calendar.js';
import {loadDayTemplates,previewCalendarDay,validTemplateDay} from './calendar-day-templates.js';
import {actualScheduleSessions,replayBlocks} from './focus-replay.js';
import {dayKey} from './state.js';
import {attendanceBlocks} from './event-attendance.js';

export function captureActualDay(state,date,crochetBlocks=[]){
  const sessions=actualScheduleSessions(state.history,null,0),day=dayKey(date);
  const tasks=new Map(state.tasks.map(task=>[task.id,task]));
  const recorded=replayBlocks(sessions,date).filter(({segment})=>segment.end>segment.at).map(({session,segment,start,end})=>{
    const timing={start,minutes:end-start};
    if(session.mode==='break')return {kind:'event',title:'Break',color:'blue',...timing};
    const task=tasks.get(segment.taskId),pair=segment.pairedTask;
    const title=pair?[segment.title||'Focus',pair.title].join(' + '):segment.title||session.taskTitle||'Focus';
    return {kind:'task',title,taskKey:pair?JSON.stringify([segment.taskId,pair.id]):segment.taskId,
      projectId:task?.projectId||segment.projectId,description:pair?'':task?.description,type:pair?'':task?.type,
      calendarColor:task?.calendarColor,priorityLevel:task?.priorityLevel||(task?.priority?1:4),...timing};
  });
  const activities=state.actualActivities.filter(activity=>activity.day===day).map(activity=>({
    kind:'event',title:activity.title,description:activity.notes,color:'plum',start:activity.start,minutes:activity.end-activity.start
  }));
  const attendance=attendanceBlocks(state.eventAttendance,date).map(({attendance,start,end})=>({
    kind:'event',title:attendance.title,calendarId:attendance.calendarId,start,minutes:end-start
  }));
  const crochet=crochetBlocks.map(({crochetSession,start,end})=>({
    kind:'event',title:crochetSession.title,color:'rose',start,minutes:end-start
  }));
  return [...recorded,...activities,...attendance,...crochet].sort((a,b)=>a.start-b.start);
}

export function loadActualDayDraft(value){
  if(!validTemplateDay(value?.source)||!validTemplateDay(value?.target)||value.target<=value.source)return null;
  const [template]=loadDayTemplates([{id:'actual-day',name:'Actual day',rows:value.rows}]);
  if(!template||template.rows.length!==value.rows.length||template.rows.some(row=>row.allDay||row.start+row.minutes>1440))return null;
  const selected=Array.isArray(value.selected)?[...new Set(value.selected.filter(index=>
    Number.isInteger(index)&&index>=0&&index<template.rows.length))]:[];
  return {source:value.source,target:value.target,rows:template.rows,selected};
}

export function previewActualDay(draft,state,rituals=[]){
  const date=new Date(draft.target+'T00:00:00'),unavailable=unavailableRanges(state.availability,date);
  return previewCalendarDay(draft,draft.target,[],[]).map(item=>{
    const {row}=item,end=row.start+row.minutes;
    const from=new Date(date),to=new Date(date);
    from.setMinutes(row.start);to.setMinutes(end);
    const conflicts=timerExtensionConflicts(state,[[+from,+to]]).map(({title,type})=>type==='Event buffer'?`${title} buffer`:title);
    if(unavailable.some(block=>block.start<end&&row.start<block.end))conflicts.push('unavailable hours');
    for(const block of rituals){
      if(block.start<end&&row.start<block.end)conflicts.push(block.title);
    }
    const unavailableTime=item.unavailable||to.getHours()*60+to.getMinutes()!==end%1440;
    return {...item,unavailable:unavailableTime,conflicts:[...new Set(conflicts)]};
  });
}
