import {spotifyPath} from './spotify-embed.js';
import {youtubeContent} from './youtube-embed.js';
import {gardenPropCategories,loadGardenDesign,loadGardenLayouts,loadGardenActivityLayouts,loadGardenArrangements} from './garden-layout.js';
import {loadPostcardViewpoints} from './postcard-viewpoints.js';
import {taskReference} from './focus-reference.js';
import {loadCourseContext,loadCourseSessions} from './course-sessions.js';
import {loadAppearance,loadGardenLooks} from './garden-appearance.js';
import {loadSoundSettings} from './garden-audio.js';
import {loadSidebarLayout} from './sidebar-layout.js';
import {loadCalendarZoom} from './calendar-day-canvas.js';
import {captureTaskChange} from './task-undo.js';
import {loadGardenSchedule} from './garden-appearance.js';
import {loadDailyRituals,loadRitualSchedules} from './daily-rituals.js';
import {loadFinishedBooks,loadReadingNotes,loadLibraryBooks,loadShelfRows,loadBookends,loadRecentReadingBooks} from './reading-shelf.js';
import {loadCalendarReadingTargets,loadReadingFocusTarget} from './calendar-reading.js';
import {loadReadingCollections} from './reading-progress.js';
import {loadAvailability} from './availability.js';
import {loadStickyNotes,stickyPinIds} from './sticky-notes.js';
import {loadNoteAreas} from './notes-board.js';
import {projectDecision,projectMilestone,taskTemplate,loadProjectResources,validCautiousEstimate} from './project-planning.js';
import {loadGardenGrowth} from './garden-growth.js';
import {addReplayEvent,loadFocusCorrections,loadReplay,stuckSwitchTaskId} from './focus-replay.js';
import {loadActualActivities} from './actual-activities.js';
import {loadTodayPriorities} from './today-priorities.js';
import {loadEarlyOpening} from './early-openings.js';
import {loadDayPlanSnapshots} from './day-plan-snapshot.js';
import {loadBookingReviews} from './booking-review.js';
import {loadFirstTaskPlans,rememberFirstTaskPlans} from './first-task-plans.js';
import {loadActualTimeTrims,loadIntentionalActualOverlaps} from './actual-overlaps.js';
import {loadActualDayDraft} from './actual-day-draft.js';
import {loadEventAttendance} from './event-attendance.js';
import {loadPlanHistory} from './plan-history.js';
import {loadExamPlans} from './exam-plans.js';
import {loadDayTemplates} from './calendar-day-templates.js';
import {calendarColor,customCalendarColor,customColorStyle,loadCalendarImports,loadCalendars,loadHiddenCalendars,calendarTheme,loadFavoriteTaskColors} from './calendar-layers.js';
import {loadSessionOutputs} from './session-output.js';
import {handoffLink,journalPassage,loadTaskHandoffs,sessionHandoff} from './session-handoff.js';
import {loadMistakes} from './mistake-notebook.js';
import {loadTaskBundles,taskBatchIds} from './task-bundles.js';
import {loadContextReminders} from './reminders.js';
import {blockFlexibility,waitingForRecord} from './task-readiness.js';
import {loadWeeklyDecision} from './weekly-review-decision.js';
import {loadWeeklyReflections} from './journal-patterns.js';
import {loadSubscriptions} from './subscriptions.js';

import {loadWeeklyTrials} from './weekly-trials.js';

export const STORAGE_KEY = 'yin-and-yang.v1';
import {loadQuestions} from './office-hours.js';
export const taskEnergyLevels={light:'Light',moderate:'Moderate',demanding:'Demanding'};
export const overrunReasons={scope:'Scope changed',underestimated:'Work was underestimated'};
export const dayCapacityModes={light:{label:'Light',factor:0.5},normal:{label:'Normal',factor:1},full:{label:'Full',factor:1.5}};
export const dayKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export const taskFrequencies = { none:'Does not repeat', daily:'Every day', weekdays:'Weekdays', weekly:'Every week', monthly:'Every month', yearly:'Every year', interval:'Every N days' };
export const calendarRhythms={
  standard:{label:'Standard · 50 focus / 10 break',cycle:60,rest:10},
  longer:{label:'Longer breaks · 45 focus / 15 break',cycle:60,rest:15},
  frequent:{label:'Short, frequent breaks · 25 focus / 5 break',cycle:30,rest:5},
  uninterrupted:{label:'Uninterrupted focus',cycle:1440,rest:0}
};
export const calendarRhythm=value=>Object.hasOwn(calendarRhythms,value)?value:'standard';
const isDay = value => /^\d{4}-\d{2}-\d{2}$/.test(value);
const isTime = value => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
const dateNumber = date => Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
export function repeatSettings(repeat,every){
  return {repeat:Object.hasOwn(taskFrequencies,repeat)?repeat:'none',
    repeatEvery:Number.isInteger(Number(every))&&Number(every)>=2&&Number(every)<=365?Number(every):2};
}
const loadCalendarEvents=value=>Array.isArray(value)?value.filter(item=>typeof item?.id==='string'&&typeof item.title==='string'&&
  (isDay(item.day)&&isDay(item.endDay)&&item.endDay>item.day||Number.isFinite(item.start)&&Number.isFinite(item.end)&&item.end>=item.start))
  .map(item=>({...item,
    ...(Object.hasOwn(item,'excludedDays')?{excludedDays:Array.isArray(item.excludedDays)?item.excludedDays.filter(isDay):[]}:{}),
    ...(Object.hasOwn(item,'repeatBefore')?{repeatBefore:isDay(item.repeatBefore)?item.repeatBefore:''}:{}),
    ...(item.manual&&Object.hasOwn(item,'color')?{color:calendarColor(item.color)}:{}),
    ...(item.manual&&Object.hasOwn(item,'repeat')?repeatSettings(item.repeat,item.repeatEvery):{}),
    ...(item.flexibility?{flexibility:blockFlexibility(item.flexibility)}:{})})):[];

export function taskScheduleOn(task,day){
  return task.seriesSchedules?.findLast(rule=>rule.from<=day)||task;
}

export function taskEstimateOn(task,day){
  return task.occurrenceEstimates?.[day]||taskScheduleOn(task,day).workEstimate||task.estimate||null;
}

export function taskDroppedOn(task,day){
  return Boolean(task.optionalDroppedFrom&&day>=task.optionalDroppedFrom);
}

export function optionalCutoffPassed(task,day){
  return Boolean(task.optional&&task.optionalCutoff&&task.optionalCutoff<day&&
    !task.done&&!task.skipped&&!taskDroppedOn(task,day));
}

export function taskOccursOn(task, date) {
  const day = dayKey(date);
  if(task.skipped||taskDroppedOn(task,day))return false;
  const rule=taskScheduleOn(task,day);
  if (!rule.date || rule.date > day || rule.repeatBefore&&day>=rule.repeatBefore ||
      task.repeat&&task.repeat!=='none'&&task.excludedDays?.includes(day)) return false;
  if (rule.repeat === 'daily') return true;
  if (rule.repeat === 'weekdays') return date.getDay() !== 0 && date.getDay() !== 6;
  const first = new Date(`${rule.cadenceDate||rule.date}T00:00:00`);
  if (rule.repeat === 'weekly') return first.getDay() === date.getDay();
  if (rule.repeat === 'interval') return (dateNumber(date)-dateNumber(first))%(rule.repeatEvery||2) === 0;
  if (rule.repeat === 'monthly' || rule.repeat === 'yearly') {
    const last = new Date(date.getFullYear(),date.getMonth()+1,0).getDate();
    return date.getDate() === Math.min(first.getDate(),last) && (rule.repeat === 'monthly' || date.getMonth() === first.getMonth());
  }
  return rule.date === day;
}

export function normalizeSeriesSchedule(value){
  if(!isDay(value?.from)||!isDay(value.date)||value.date<value.from||!isTime(value.time)||
    !Number.isInteger(value.minutes)||value.minutes<1||value.minutes>1440)return null;
  return {from:value.from,date:value.date,time:value.time,minutes:value.minutes,...repeatSettings(value.repeat,value.repeatEvery),
    ...(isDay(value.cadenceDate)&&value.cadenceDate<=value.date?{cadenceDate:value.cadenceDate}:{}),
    ...(Number.isInteger(value.workEstimate)&&value.workEstimate>0&&value.workEstimate<=1440?{workEstimate:value.workEstimate}:{})};
}

export function taskStatus(task, date = new Date()) {
  const today = dayKey(date);
  if(task.skipped||taskDroppedOn(task,today))return 'skipped';
  if (task.repeat === 'none' || !task.repeat) {
    if (task.done) return 'done';
    return task.date > today ? 'upcoming' : 'todo';
  }
  if (!taskOccursOn(task, date)) return 'upcoming';
  return task.completedOn === today || task.completions?.includes(today) ? 'done' : 'todo';
}


export function canMarkAlmostFinished(task,day=dayKey()){
  if(!task||task.done||task.skipped||task.batchClosedChecklist||taskDroppedOn(task,day))return false;
  if(!isDay(day)||dayKey(new Date(day+'T12:00:00'))!==day)return false;
  return !task.repeat||task.repeat==='none'||taskStatus(task,new Date(day+'T12:00:00'))==='todo';
}

export function taskAlmostFinished(task,day=dayKey()){
  if(!task)return false;
  const marked=task.repeat&&task.repeat!=='none'?task.almostFinishedOccurrences?.includes(day)===true:task.almostFinished===true;
  return marked&&canMarkAlmostFinished(task,day);
}

export function setTaskAlmostFinished(task,day,marked){
  if(!task||marked&&!canMarkAlmostFinished(task,day))return false;
  if(task.repeat&&task.repeat!=='none'){
    const days=new Set(task.almostFinishedOccurrences||[]);
    if(marked===days.has(day))return false;
    if(marked)days.add(day);else days.delete(day);
    task.almostFinishedOccurrences=[...days].sort();
  }else{
    if(marked===(task.almostFinished===true))return false;
    task.almostFinished=marked;
  }
  return true;
}

export const taskStartsLater=(task,day)=>Boolean(task?.startAfter&&task.startAfter>day);

export function completeTask(task, checked, date = new Date()) {
  const day = dayKey(date);
  if(checked)setTaskAlmostFinished(task,day,false);
  if (!task.repeat || task.repeat === 'none') {
    task.done = checked;
    task.completedOn = checked ? day : '';
  } else {
    const completions = new Set(task.completions||[]);
    if (task.completedOn) completions.add(task.completedOn);
    if (checked) completions.add(day);
    else completions.delete(day);
    task.completions = [...completions].sort();
    task.completedOn = task.completions.at(-1)||'';
  }
}

export function taskCompletionId(task, occurrence) {
  return `${task.id}:${task.repeat && task.repeat !== 'none' ? dayKey(occurrence) : 'once'}`;
}

export function recordTaskCompletion(state, task, checked, occurrence = new Date(), now = Date.now(), bookedTime) {
  const recurring = task.repeat && task.repeat !== 'none';
  const id = taskCompletionId(task,occurrence);
  const finishUndo=captureTaskChange(task,['done','completedOn','completions','almostFinished','almostFinishedOccurrences']);
  const prior=state.taskActivity.find(event=>event.id===id);
  completeTask(task, checked, recurring ? occurrence : new Date(now));
  state.taskActivity = state.taskActivity.filter(event => event.id !== id);
  const estimate=recurring?taskEstimateOn(task,dayKey(occurrence)):task.estimate||null;
  if (checked) state.taskActivity.push({id, taskId:task.id, text:task.text, projectId:task.projectId||'', labels:[...(task.labels||[])], estimate, at:now, ...(bookedTime?{bookedTime}:{})});
  const taskUndo=finishUndo(),recorded=state.taskActivity.find(event=>event.id===id);
  const apply=(latest,from,to,change)=>{
    const current=latest.taskActivity.find(event=>event.id===id);
    if ((current?.at??null)!==(from?.at??null)||current?.actualStart!==from?.actualStart||
        current?.actualDuration!==from?.actualDuration||current?.creditMode!==from?.creditMode) return false;
    if (!change?.(latest)) return false;
    latest.taskActivity=latest.taskActivity.filter(event=>event.id!==id);
    if (to) latest.taskActivity.push(to);
    return true;
  };
  const undo=latest=>apply(latest,recorded,prior,taskUndo);
  undo.redo=latest=>apply(latest,prior,recorded,taskUndo?.redo);
  return undo;
}

export function createTaskBatch({title,date,time,minutes,taskIds,sourceBatch},id=crypto.randomUUID()){
  const ids=taskBatchIds(taskIds,id);
  if(ids.length<(sourceBatch?1:2)||sourceBatch&&ids.some(id=>!sourceBatch.batchTaskIds.includes(id))||
    !isDay(date)||!isTime(time)||!Number.isInteger(minutes)||minutes<1||minutes>1440)return null;
  return loadTask({id,text:title.trim().slice(0,100)||'Quick tasks',date,time,estimate:minutes,
    done:false,repeat:'none',bookingRhythm:'uninterrupted',batchTaskIds:ids});
}

export function isTaskBatchMember(task,date=new Date()){
  return Boolean(task&&!task.skipped&&!task.batchTaskIds?.length&&
    (!task.repeat||task.repeat==='none')&&!taskDroppedOn(task,dayKey(date)));
}

export function timedTaskBatch(state,timer=state.timer){
  if(!timer.id)return;
  const id=timer.block?.taskId||timer.taskSnapshot?.id;
  return state.tasks.find(task=>task.id===id&&task.batchTaskIds?.length);
}

export function moveTaskBatchItem(state,batch,taskId,step){
  if(!batch||timedTaskBatch(state)!==batch||batch.batchClosedChecklist||![-1,1].includes(step))return null;
  const index=batch.batchTaskIds.indexOf(taskId),other=index+step;
  if(index<0||other<0||other>=batch.batchTaskIds.length)return null;
  const capture=captureTaskChange(batch,['batchTaskIds']);
  const ids=[...batch.batchTaskIds];
  [ids[index],ids[other]]=[ids[other],ids[index]];
  batch.batchTaskIds=ids;
  return capture();
}

export function setTaskBatchItem(state,batchId,taskId,checked,now=Date.now()){
  const batch=state.tasks.find(item=>item.id===batchId),task=state.tasks.find(item=>item.id===taskId);
  const date=new Date(now);
  if(!batch?.batchTaskIds?.includes(taskId)||batch.batchClosedChecklist||!isTaskBatchMember(task,date)||task.done===checked)return null;
  const itemUndo=recordTaskCompletion(state,task,checked,date,now);
  const finishBatch=captureTaskChange(batch,['done','completedOn','completions']);
  const members=state.tasks.filter(item=>batch.batchTaskIds.includes(item.id)&&isTaskBatchMember(item,date));
  const finished=members.length>0&&members.every(item=>item.done);
  if(finished!==batch.done)completeTask(batch,finished,date);
  const batchUndo=finishBatch();
  const apply=(latest,change,parent,rollback)=>{
    if(!change(latest))return false;
    if(parent&&!parent(latest)){rollback(latest);return false;}
    return true;
  };
  const undo=latest=>apply(latest,itemUndo,batchUndo,itemUndo.redo);
  undo.redo=latest=>apply(latest,itemUndo.redo,batchUndo?.redo,itemUndo);
  return undo;
}

export const taskCalendarColors={jade:'Jade',lake:'Lake blue',plum:'Plum',rose:'Rose',amber:'Amber',clay:'Terracotta'};
export const taskTypes={
  admin:{label:'Admin',color:'clay'},
  assignment:{label:'Assignment',color:'lake'},
  exam:{label:'Exam prep',color:'rose',estimate:50,subtasks:['Choose topics to practice','Work through practice questions','Review mistakes and note what to revisit']},
  personal:{label:'Personal',color:'amber'},
  project:{label:'Project work',color:'plum'},
  reading:{label:'Reading',color:'#548e8d',estimate:25},
  study:{label:'Study',color:'jade'}
};
export const taskType=value=>typeof value==='string'&&(Object.hasOwn(taskTypes,value)||/^type:[a-f0-9-]{36}$/i.test(value))?value:'';
const defaultTaskTypes=Object.entries(taskTypes).map(([id,type])=>({id,estimate:null,subtasks:[],...type}));
export const taskTypeOptions=catalog=>catalog?.length?catalog:defaultTaskTypes;
export const taskTypeDefinition=(id,catalog)=>taskTypeOptions(catalog).find(type=>type.id===id);
export const taskDisplayColor=(task,catalog)=>task.calendarColor||taskTypeDefinition(task.type,catalog)?.color||'';
export function loadTaskTypeCatalog(value){
  const types=new Map();
  for(const item of Array.isArray(value)?value:[]){
    const id=taskType(item?.id),label=typeof item?.label==='string'?item.label.trim().slice(0,40):'',color=taskCalendarColor(item?.color);
    if(!id||!label||!color)continue;
    const estimate=Object.hasOwn(item,'estimate')?item.estimate:taskTypes[id]?.estimate;
    const steps=Object.hasOwn(item,'subtasks')?item.subtasks:taskTypes[id]?.subtasks;
    const subtasks=Array.isArray(steps)?[...new Set(steps.filter(line=>typeof line==='string').map(line=>line.trim().slice(0,160)).filter(Boolean))].slice(0,20):[];
    types.set(id,{id,label,color,
      estimate:Number.isInteger(estimate)&&estimate>=1&&estimate<=1440?estimate:null,subtasks});
  }
  if(!types.size)return [];
  for(const fallback of defaultTaskTypes)if(!types.has(fallback.id))types.set(fallback.id,fallback);
  return [...types.values()];
}
export const taskCalendarColor=value=>Object.hasOwn(taskCalendarColors,value)?value:customCalendarColor(value);
export function taskColorAttributes(value,style=''){
  const color=taskCalendarColor(value);
  const rules=customColorStyle('--task-color',color)+style;
  return `data-task-color="${color}"${rules?` style="${rules}"`:''}`;
}
export function taskPriority(task) { return task.priorityLevel || (task.priority ? 1 : 4); }

export function unfinishedPrerequisites(task, tasksById) {
  return (task.prerequisiteIds || []).flatMap(id => {
    const prerequisite = tasksById.get(id);
    if (!prerequisite || prerequisite.done) return [];
    const recurring = prerequisite.repeat && prerequisite.repeat !== 'none';
    if (recurring && (prerequisite.completedOn || prerequisite.completions?.length)) return [];
    return [prerequisite];
  });
}

export function dependentsWaitingOnlyOn(tasks,prerequisiteId){
  const byId=new Map(tasks.map(task=>[task.id,task]));
  return tasks.filter(task=>{
    if(task.done||task.skipped||task.batchClosedChecklist||!task.prerequisiteIds?.includes(prerequisiteId))return false;
    const remaining=unfinishedPrerequisites(task,byId);
    return remaining.length===1&&remaining[0].id===prerequisiteId;
  });
}

export function createsDependencyCycle(taskId, prerequisiteIds, tasksById) {
  const pending = [...prerequisiteIds];
  const visited = new Set();
  while (pending.length) {
    const id = pending.pop();
    if (id === taskId) return true;
    if (visited.has(id)) continue;
    visited.add(id);
    pending.push(...(tasksById.get(id)?.prerequisiteIds || []));
  }
  return false;
}

function loadTask(task) {
  const repeat = Object.hasOwn(taskFrequencies,task.repeat) ? task.repeat : 'none';
  const batchTaskIds=taskBatchIds(task.batchTaskIds,task.id);
  const closedChecklist=Array.isArray(task.batchClosedChecklist)?
    new Map(task.batchClosedChecklist.filter(row=>row&&typeof row.title==='string').map(row=>[row.id,row])):null;
  return {
    id:task.id, text:task.text, done:task.done,
    ...(batchTaskIds.length?{batchTaskIds}:{}),
    ...(batchTaskIds.length&&closedChecklist?{batchClosedChecklist:batchTaskIds.map(id=>{
      const row=closedChecklist.get(id);
      return {id,title:row?.title.slice(0,500)||'Task unavailable',done:row?.done===true,carried:row?.carried===true};
    })}:{}),
    ...(repeat==='none'&&!task.done&&task.skipped===true?{skipped:true}:{}),
    description:typeof task.description === 'string' ? task.description : '',
    ...(Array.isArray(task.journalEntryIds)?{journalEntryIds:[...new Set(task.journalEntryIds.filter(id=>typeof id==='string'&&id))]}:{}),
    resumeNote:typeof task.resumeNote==='string'?task.resumeNote.slice(0,500):'',
    resumeLocation:typeof task.resumeLocation==='string'?task.resumeLocation.trim().slice(0,240):'',
    resumeResource:handoffLink(task.resumeResource),
    ...(sessionHandoff(task)?.resumeJournal?{resumeJournal:journalPassage(task.resumeJournal)}:{}),
    ...(task.reference?{reference:taskReference(task.reference)}:{}),
    date:/^\d{4}-\d{2}-\d{2}$/.test(task.date) ? task.date : repeat === 'none' ? '' : dayKey(),
    time:isTime(task.time) ? task.time : '',
    occurrenceTimes:Object.fromEntries(Object.entries(task.occurrenceTimes||{}).filter(([day,time])=>isDay(day)&&(time===''||isTime(time)))),
    ...(task.occurrenceEstimates?{occurrenceEstimates:Object.fromEntries(Object.entries(task.occurrenceEstimates)
      .filter(([day,estimate])=>isDay(day)&&Number.isInteger(estimate)&&estimate>0&&estimate<=1440))}:{}),
    occurrenceMinutes:Object.fromEntries(Object.entries(task.occurrenceMinutes||{}).filter(([day,minutes])=>isDay(day)&&Number.isInteger(minutes)&&minutes>0&&minutes<=1440)),
    ...(calendarRhythm(task.bookingRhythm)!=='standard'?{bookingRhythm:calendarRhythm(task.bookingRhythm)}:{}),
    ...(task.occurrenceRhythms?{occurrenceRhythms:Object.fromEntries(Object.entries(task.occurrenceRhythms)
      .filter(([day,rhythm])=>isDay(day)&&calendarRhythm(rhythm)!=='standard'))}:{}),
    ...(Array.isArray(task.seriesSchedules)?{seriesSchedules:[...new Map(task.seriesSchedules.map(normalizeSeriesSchedule)
      .filter(Boolean).map(rule=>[rule.from,rule])).values()].sort((a,b)=>a.from.localeCompare(b.from))}:{}),
    ...(Array.isArray(task.pinnedOccurrences)?{pinnedOccurrences:[...new Set(task.pinnedOccurrences.filter(isDay))]}:{}),
    ...(Array.isArray(task.tentativeOccurrences)?{tentativeOccurrences:[...new Set(task.tentativeOccurrences.filter(isDay))]}:{}),
    ...(Array.isArray(task.excludedDays)?{excludedDays:task.excludedDays.filter(isDay)}:{}),
    estimate:Number.isInteger(task.estimate) && task.estimate > 0 && task.estimate <= 1440 ? task.estimate : null,
    cautiousEstimate:validCautiousEstimate(task.estimate,task.cautiousEstimate),
    minimumUsefulMinutes:Number.isInteger(task.minimumUsefulMinutes)&&task.minimumUsefulMinutes>=1&&task.minimumUsefulMinutes<=1440?task.minimumUsefulMinutes:null,
    energy:Object.hasOwn(taskEnergyLevels,task.energy)?task.energy:'',
    repeat,
    priority:task.priority === true,
    almostFinished:repeat==='none'&&task.almostFinished===true&&!task.done,
    ...(repeat!=='none'&&Array.isArray(task.almostFinishedOccurrences)?{almostFinishedOccurrences:[...new Set(task.almostFinishedOccurrences.filter(day=>isDay(day)&&dayKey(new Date(day+'T12:00:00'))===day&&!(Array.isArray(task.completions)&&task.completions.includes(day))&&task.completedOn!==day))].sort()}:{}),
    optional:task.optional === true,
    optionalCutoff:task.optional===true&&isDay(task.optionalCutoff)?task.optionalCutoff:'',
    ...(isDay(task.optionalDroppedFrom)?{optionalDroppedFrom:task.optionalDroppedFrom}:{}),
    calendarColor:taskCalendarColor(task.calendarColor),
    type:taskType(task.type),
    priorityLevel:[1,2,3,4].includes(task.priorityLevel)?task.priorityLevel:undefined,
    projectId:typeof task.projectId==='string'?task.projectId:'',
    sectionId:typeof task.sectionId==='string'?task.sectionId:'',
    labels:Array.isArray(task.labels)?task.labels.filter(label=>typeof label==='string'&&label.length<=40):[],
    deadline:isDay(task.deadline)?task.deadline:'',
    deadlineTime:isDay(task.deadline)&&isTime(task.deadlineTime)?task.deadlineTime:'',
    startAfter:isDay(task.startAfter)&&dayKey(new Date(task.startAfter+'T12:00:00'))===task.startAfter?task.startAfter:'',
    snoozedUntil:isDay(task.snoozedUntil)?task.snoozedUntil:'',
    ...(task.waitingFor?{waitingFor:waitingForRecord(task.waitingFor)}:{}),
    ...(task.flexibility?{flexibility:blockFlexibility(task.flexibility)}:{}),
    prerequisiteIds:Array.isArray(task.prerequisiteIds)
      ? [...new Set(task.prerequisiteIds.filter(id=>typeof id==='string'&&id!==task.id))]
      : [],
    reminderAt:Number.isFinite(task.reminderAt)&&Math.abs(task.reminderAt)<=8.64e15?task.reminderAt:null,
    reminderShown:task.reminderShown===true,
    ...(Number.isFinite(task.reminderPopupAt)&&task.reminderPopupAt===task.reminderAt?{reminderPopupAt:task.reminderPopupAt}:{}),
    ...(task.reminderHold===true?{reminderHold:true}:{}),
    repeatEvery:Number.isInteger(task.repeatEvery)&&task.repeatEvery>=2&&task.repeatEvery<=365?task.repeatEvery:2,
    subtasks:Array.isArray(task.subtasks)?task.subtasks.filter(item=>item&&typeof item.id==='string'&&typeof item.text==='string'&&typeof item.done==='boolean'):[],
    comments:Array.isArray(task.comments)?task.comments.filter(item=>item&&typeof item.id==='string'&&typeof item.text==='string'&&Number.isFinite(item.at)):[],
    completions:Array.isArray(task.completions)?task.completions.filter(isDay):[],
    blocks:Array.isArray(task.blocks) ? task.blocks.filter(block=>block && typeof block.id==='string' && /^\d{4}-\d{2}-\d{2}$/.test(block.date) && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(block.time) && Number.isInteger(block.minutes) && block.minutes>0 && block.minutes<=1440)
      .map(block=>block.flexibility?{...block,flexibility:blockFlexibility(block.flexibility)}:block) : [],
    completedOn:/^\d{4}-\d{2}-\d{2}$/.test(task.completedOn) ? task.completedOn : ''
  };
}
export const duration = (state, mode = state.timer.mode) => Math.round(state.settings[mode] * 60) * 1000;
export function formatTypedDuration(text) {
  const digits=text.replace(/\D/g,'').replace(/^0+(?=\d)/,'').slice(0,5).padStart(4,'0');
  return `${digits.slice(0,-2)}:${digits.slice(-2)}`;
}
export function parseDuration(text) {
  const value=text.trim();
  const match = /^(\d{1,3}):(\d{1,2})$/.exec(/^\d{1,5}$/.test(value)?formatTypedDuration(value):value);
  if (!match) return null;
  const seconds = Number(match[1]) * 60 + Number(match[2] || 0);
  return seconds >= 1 && seconds <= 10800 ? seconds * 1000 : null;
}
export function parseClockMinutes(text) {
  const match=/^(\d{1,2})(?::([0-5]\d))?\s*(am|pm)?$/i.exec(text.trim());
  if(!match)return -1;
  const hour=Number(match[1]),period=match[3]?.toLowerCase();
  if(period?(hour<1||hour>12):hour>23)return -1;
  return (period?hour%12+(period==='pm'?12:0):hour)*60+Number(match[2]||0);
}
export function countdownFinishTime(text,now=new Date()){
  const minutes=parseClockMinutes(text.trim().replace(/^finish\s+at\s+/i,''));
  if(minutes<0)return null;
  const hour=Math.floor(minutes/60),minute=minutes%60;
  const finish=new Date(now);
  finish.setHours(hour,minute,0,0);
  if(finish<=now){
    finish.setDate(finish.getDate()+1);
    finish.setHours(hour,minute,0,0);
  }
  // A clock time skipped by daylight saving does not exist on that day.
  if(finish.getHours()!==hour||finish.getMinutes()!==minute)return null;
  return finish;
}
export function durationWords(ms){
  const seconds=Math.round(ms/1000);
  if(!seconds)return 'less than 1 sec';
  const minutes=Math.floor(seconds/60),extra=seconds%60;
  return [minutes&&`${minutes} min`,extra&&`${extra} sec`].filter(Boolean).join(' ');
}

export function formatDuration(ms) {
  const seconds = Math.ceil(ms / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}
export const breakIdeaMinutes=[2,5,10];
export function breakIdeasThatFit(ideas,ms){
  const choices=ideas.filter(idea=>idea.minutes*60000<=ms);
  const best=Math.max(...choices.map(idea=>idea.minutes));
  return choices.filter(idea=>idea.minutes===best);
}
export function loadSoundtracks(value){
  const records=new Map();
  for(const item of Array.isArray(value)?value:[]){
    if(typeof item?.id!=='string'||!item.id||typeof item.name!=='string'||!item.name.trim()||typeof item.link!=='string')continue;
    const valid=item.source==='spotify'?spotifyPath(item.link):item.source==='youtube'?youtubeContent(item.link):null;
    if(valid)records.set(item.id,{id:item.id,name:item.name.trim().slice(0,80),source:item.source,link:item.link});
  }
  return [...records.values()];
}
export function freshState() {
  return { settings: { focus:25, break:5, savesInlineDuration:true, taskBoardCollapsed:false, fitMinutes:20, sidebarLayout:loadSidebarLayout(), favoriteTaskColors:[], calendarZoom:100 }, appearance:loadAppearance(), gardenSchedule:loadGardenSchedule(), calendarEvents:[], subscriptions:[], calendars:loadCalendars(), hiddenCalendars:[], calendarTheme:'day', calendarDayTemplates:[], dailyRituals:{}, ritualSchedules:loadRitualSchedules(), studyCapacity:240, processedCaptures:[], sounds:loadSoundSettings(), notifications:false, routines:[], intention:'', tasks:[], taskTemplates:[], projects:[], plannerFilters:[], plannerLabels:[], taskActivity:[], gardenClearedDone:{}, activeTask:null, focusPins:null, notes:'', stickyNotes:[], history:[], spotify:'', youtube:'', mediaSource:'spotify', soundtracks:[], focusOvertime:false, focusMode:false,
    replanCutoff:'21:00', planningCooldown:5, dayCapacity:null, tomorrowPlan:null, calendarOpenings:[], calendarImports:[], activeTaskDay:null, readingNotes:[], libraryBooks:[], recentReadingBooks:[], readingShelfRows:loadShelfRows(), readingBookends:[], finishedBooks:[], availability:[], calendarReadingTargets:[], journalTemplates:[], gardenGrowth:[], scheduleMoves:[], planHistory:[], captureArchive:[], gardenReminderDismissals:[],contextReminders:[],
    shutdownSteps:[{id:'notes',text:'Clear the note inbox'},{id:'tomorrow',text:'Choose tomorrow’s first task'}],shutdownProgress:null,recapOpen:null,readingCollections:[],mistakes:[],studyQuestions:[],
    taskBundles:[],activeBundle:null,weeklyDecision:null,weeklyTrials:[],weeklyReflections:[],gardenLooks:[],gardenDesign:loadGardenDesign(),gardenLayouts:[],gardenArrangements:[],gardenActivityLayouts:{},focusSetups:[],lastFocusSetupId:'',postcardViewpoints:[],breakIdeas:[],courseSessions:[],notePins:[],noteAreas:[],
    taskTypeCatalog:[],todayPriorities:[],firstTaskPlans:[],dayPlanSnapshots:[],bookingReviews:[],actualActivities:[],actualTimeTrims:[],intentionalActualOverlaps:[],actualTomorrowDraft:null,eventAttendance:[],timerFinishNotice:null,timer:{ mode:'focus', status:'idle', remaining:25*60000, endAt:null, total:25*60000, startedAt:null, id:null } };
}
export function routinePhases(value) {
  if(!Array.isArray(value)||value.length<2||value.length>12)return null;
  if(!value.every(phase=>typeof phase?.name==='string'&&phase.name.trim()&&
    ['focus','break'].includes(phase.mode)&&Number.isInteger(phase.ms)&&phase.ms>=1000&&phase.ms<=10800000))return null;
  return value.map(({name,mode,ms})=>({name:name.trim().slice(0,40),mode,ms}));
}
export function loadRoutinePhase(state,sequence,index=0){
  const phase=sequence.phases[index];
  reset(state,phase.mode);
  Object.assign(state.timer,{remaining:phase.ms,total:phase.ms,sequence:{...sequence,index}});
}

export function loadPromptAliases(value){
  const aliases=new Map();
  for(const item of Array.isArray(value)?value:[]){
    if(typeof item?.name!=='string'||typeof item.command!=='string')continue;
    const name=item.name.trim().toLowerCase(),command=item.command.trim();
    if(/^[a-z][a-z0-9_-]{0,23}$/.test(name)&&command&&command.length<=2040)aliases.set(name,{name,command});
  }
  return [...aliases.values()].slice(0,40);
}

export function loadNamedPromptHistory(value){
  const named=new Map();
  for(const item of Array.isArray(value)?value:[]){
    if(typeof item?.name!=='string'||typeof item.command!=='string')continue;
    const name=item.name.trim().slice(0,80),command=item.command.trim();
    if(name&&command&&command.length<=2040)named.set(name.toLowerCase(),{name,command});
  }
  return [...named.values()].slice(0,40);
}

export function loadFocusSetups(value){
  if(!Array.isArray(value))return [];
  return [...new Map(value.flatMap(item=>{
    const {id,routineId,layoutId,soundtrackId}=item||{};
    const name=typeof item?.name==='string'?item.name.trim().slice(0,70):'';
    return name&&[id,routineId,layoutId,soundtrackId].every(key=>typeof key==='string')&&id&&routineId?
      [[id,{id,name,routineId,layoutId,soundtrackId}]]:[];
  })).values()];
}

export function incompleteFocusSessions(history){
  const pending=new Map();
  for(const session of [...history].sort((a,b)=>b.finishedAt-a.finishedAt)){
    if(session.mode!=='focus'||!session.taskId||pending.has(session.taskId))continue;
    if(session.focusMs<=0&&session.outcome==='skipped')continue;
    pending.set(session.taskId,session);
  }
  return [...pending.values()].filter(item=>!item.followUp&&(item.outcome==='skipped'||item.incomplete||item.review?.result==='partial'));
}

export function loadState(storage) {
  const base = freshState();
  try {
    const raw = JSON.parse(storage.getItem(STORAGE_KEY));
    if (!raw || typeof raw !== 'object') return base;
    const notice=raw.timerFinishNotice;
    if(typeof notice?.id==='string'&&typeof notice.title==='string'&&typeof notice.message==='string'){
      base.timerFinishNotice={id:notice.id,title:notice.title.slice(0,80),message:notice.message.slice(0,300),acknowledged:notice.acknowledged===true,
        ...(typeof notice.batchId==='string'&&notice.batchId?{batchId:notice.batchId}:{})};
    }
    base.appearance=loadAppearance(raw.appearance);
    base.gardenLooks=loadGardenLooks(raw.gardenLooks);
    base.gardenDesign=loadGardenDesign(raw.gardenDesign);
    base.gardenLayouts=loadGardenLayouts(raw.gardenLayouts);
    base.gardenArrangements=loadGardenArrangements(raw.gardenArrangements);
    base.focusSetups=loadFocusSetups(raw.focusSetups);
    if(base.focusSetups.some(item=>item.id===raw.lastFocusSetupId))base.lastFocusSetupId=raw.lastFocusSetupId;
    base.postcardViewpoints=loadPostcardViewpoints(raw.postcardViewpoints);
    base.gardenActivityLayouts=loadGardenActivityLayouts(raw.gardenActivityLayouts,base.gardenLayouts);
    base.gardenSchedule=loadGardenSchedule(raw.gardenSchedule);
    base.calendarEvents=loadCalendarEvents(raw.calendarEvents);
    base.actualActivities=loadActualActivities(raw.actualActivities);
    base.todayPriorities=loadTodayPriorities(raw.todayPriorities);
    base.firstTaskPlans=loadFirstTaskPlans(raw.firstTaskPlans);
    base.dayPlanSnapshots=loadDayPlanSnapshots(raw.dayPlanSnapshots);
    base.bookingReviews=loadBookingReviews(raw.bookingReviews);
    base.actualTimeTrims=loadActualTimeTrims(raw.actualTimeTrims);
    base.intentionalActualOverlaps=loadIntentionalActualOverlaps(raw.intentionalActualOverlaps);
    base.actualTomorrowDraft=loadActualDayDraft(raw.actualTomorrowDraft);
    base.eventAttendance=loadEventAttendance(raw.eventAttendance);
    base.subscriptions=loadSubscriptions(raw.subscriptions);
    base.calendarImports=loadCalendarImports(raw.calendarImports);
    if(Array.isArray(raw.calendarOpenings))base.calendarOpenings=raw.calendarOpenings.filter(item=>
      typeof item?.id==='string'&&typeof item.title==='string'&&Number.isFinite(item.start)&&
      Number.isFinite(item.end)&&item.end>item.start)
      .map(({id,title,start,end,taskId})=>({id,title:title.slice(0,160),start,end,...(typeof taskId==='string'?{taskId}:{})}));
    base.calendars=loadCalendars(raw.calendars);
    base.hiddenCalendars=loadHiddenCalendars(raw.hiddenCalendars);
    base.calendarTheme=calendarTheme(raw.calendarTheme);
    base.calendarDayTemplates=loadDayTemplates(raw.calendarDayTemplates);
    if(isTime(raw.replanCutoff))base.replanCutoff=raw.replanCutoff;
    if(Number.isInteger(raw.planningCooldown)&&raw.planningCooldown>=0&&raw.planningCooldown<=30)base.planningCooldown=raw.planningCooldown;
    base.dailyRituals=loadDailyRituals(raw.dailyRituals);
    base.ritualSchedules=loadRitualSchedules(raw.ritualSchedules);
    base.readingNotes=loadReadingNotes(raw.readingNotes);
    base.readingCollections=loadReadingCollections(raw.readingCollections);
    base.libraryBooks=loadLibraryBooks(raw.libraryBooks);
    base.recentReadingBooks=loadRecentReadingBooks(raw.recentReadingBooks);
    base.readingShelfRows=loadShelfRows(raw.readingShelfRows);
    base.readingBookends=loadBookends(raw.readingBookends);
    base.availability=loadAvailability(raw.availability);
    base.calendarReadingTargets=loadCalendarReadingTargets(raw.calendarReadingTargets);
    base.mistakes=loadMistakes(raw.mistakes);
    base.studyQuestions=loadQuestions(raw.studyQuestions);
    if(Array.isArray(raw.breakIdeas))base.breakIdeas=[...new Map(raw.breakIdeas.flatMap(idea=>
      typeof idea?.id==='string'&&breakIdeaMinutes.includes(idea.minutes)&&typeof idea.text==='string'&&idea.text.trim()
        ?[[idea.id,{id:idea.id,minutes:idea.minutes,text:idea.text.trim().slice(0,160)}]]:[])).values()];
    base.taskBundles=loadTaskBundles(raw.taskBundles);
    base.weeklyReflections=loadWeeklyReflections(raw.weeklyReflections);
    base.weeklyDecision=loadWeeklyDecision(raw.weeklyDecision);
    base.weeklyTrials=loadWeeklyTrials(raw.weeklyTrials);
    if(isDay(raw.activeBundle?.startedOn)&&base.taskBundles.some(bundle=>bundle.id===raw.activeBundle.id)){
      base.activeBundle={id:raw.activeBundle.id,startedOn:raw.activeBundle.startedOn,paused:raw.activeBundle.paused===true};
    }
    if(Array.isArray(raw.journalTemplates))base.journalTemplates=raw.journalTemplates.filter(item=>
      typeof item?.id==='string'&&typeof item.name==='string'&&item.name.trim()&&typeof item.body==='string'&&item.body.trim())
      .map(({id,name,body})=>({id,name:name.slice(0,80),body:body.slice(0,6000)}));
    if(isDay(raw.focusPins?.day)&&Array.isArray(raw.focusPins.ids)){
      base.focusPins={day:raw.focusPins.day,ids:[...new Set(raw.focusPins.ids.filter(id=>typeof id==='string'))]};
    }
    if(raw.gardenClearedDone&&typeof raw.gardenClearedDone==='object'&&!Array.isArray(raw.gardenClearedDone)){
      base.gardenClearedDone=Object.fromEntries(Object.entries(raw.gardenClearedDone).filter(([,key])=>typeof key==='string'));
    }
    if(Number.isInteger(raw.studyCapacity)&&raw.studyCapacity>=15&&raw.studyCapacity<=1440)base.studyCapacity=raw.studyCapacity;
    if(isDay(raw.dayCapacity?.day)&&Object.hasOwn(dayCapacityModes,raw.dayCapacity.mode)){
      base.dayCapacity={day:raw.dayCapacity.day,mode:raw.dayCapacity.mode};
    }
    if(Array.isArray(raw.processedCaptures))base.processedCaptures=raw.processedCaptures.filter(key=>typeof key==='string');
    if(Array.isArray(raw.captureArchive))base.captureArchive=raw.captureArchive.filter(item=>typeof item?.key==='string'&&
      typeof item.text==='string'&&Number.isFinite(item.createdAt)&&Number.isFinite(item.archivedAt));
    if(Array.isArray(raw.shutdownSteps))base.shutdownSteps=[...new Map(raw.shutdownSteps.filter(item=>typeof item?.id==='string'&&
      typeof item.text==='string'&&item.text.trim()).slice(0,20).map(item=>[item.id,{id:item.id,text:item.text.trim().slice(0,100)}])).values()];
    if(isDay(raw.shutdownProgress?.day)&&Array.isArray(raw.shutdownProgress.ids)){
      const valid=new Set(base.shutdownSteps.map(item=>item.id));
      base.shutdownProgress={day:raw.shutdownProgress.day,ids:[...new Set(raw.shutdownProgress.ids.filter(id=>valid.has(id)))]};
    }
    if(Array.isArray(raw.scheduleMoves))base.scheduleMoves=raw.scheduleMoves.filter(item=>typeof item?.id==='string'&&isDay(item.day)&&
      typeof item.title==='string'&&[item.from,item.to].every(place=>place&&typeof place.date==='string'&&typeof place.time==='string'));
    base.planHistory=loadPlanHistory(raw.planHistory);
    if(Array.isArray(raw.gardenReminderDismissals))base.gardenReminderDismissals=raw.gardenReminderDismissals.filter(key=>typeof key==='string').slice(-200);
    base.contextReminders=loadContextReminders(raw.contextReminders);
    base.sounds=loadSoundSettings(raw.sounds);
    base.notifications=raw.notifications===true;
    if (Array.isArray(raw.routines)) base.routines=raw.routines.flatMap(routine=>{
      if(typeof routine?.id!=='string'||typeof routine.name!=='string')return [];
      const phases=routinePhases(routine.phases);
      if(phases)return [{id:routine.id,name:routine.name,phases}];
      return ['focus','rest'].every(key=>Number.isInteger(routine[key])&&routine[key]>=1000&&routine[key]<=10800000)?[routine]:[];
    });
    for (const key of ['intention','notes','spotify','youtube']) if (typeof raw[key] === 'string') base[key] = raw[key];
    base.mediaSource=raw.mediaSource==='youtube'?'youtube':'spotify';
    base.soundtracks=loadSoundtracks(raw.soundtracks);
    base.focusOvertime=raw.focusOvertime===true;
    base.stickyNotes=loadStickyNotes(raw.stickyNotes,base.notes);
    base.notePins=stickyPinIds(raw.notePins,base.stickyNotes);
    base.noteAreas=loadNoteAreas(raw.noteAreas);
    base.gardenGrowth=loadGardenGrowth(raw.gardenGrowth);
    base.finishedBooks=loadFinishedBooks(raw.finishedBooks,base.gardenGrowth,base.dailyRituals,base.readingNotes);
    base.settings.taskBoardCollapsed=raw.settings?.taskBoardCollapsed===true;
    base.settings.sidebarLayout=loadSidebarLayout(raw.settings?.sidebarLayout);
    base.settings.favoriteTaskColors=loadFavoriteTaskColors(raw.settings?.favoriteTaskColors);
    base.settings.calendarZoom=loadCalendarZoom(raw.settings?.calendarZoom);
    base.settings.promptAliases=loadPromptAliases(raw.settings?.promptAliases);
    base.settings.namedPromptHistory=loadNamedPromptHistory(raw.settings?.namedPromptHistory);
    if(Object.hasOwn(gardenPropCategories,raw.settings?.studioPropCategory))base.settings.studioPropCategory=raw.settings.studioPropCategory;
    if(Number.isInteger(raw.settings?.fitMinutes)&&raw.settings.fitMinutes>=1&&raw.settings.fitMinutes<=1440)base.settings.fitMinutes=raw.settings.fitMinutes;
    base.settings.wrapMinutes=wrapUpMinutes(raw.settings?.wrapMinutes);
    if(Number.isInteger(raw.settings?.classBuffer)&&raw.settings.classBuffer>=0&&raw.settings.classBuffer<=180)base.settings.classBuffer=raw.settings.classBuffer;
    if(Number.isInteger(raw.settings?.dailyFocusGoal)&&raw.settings.dailyFocusGoal>=5&&raw.settings.dailyFocusGoal<=720)base.settings.dailyFocusGoal=raw.settings.dailyFocusGoal;
    for (const mode of ['focus','break']) if (Number.isFinite(raw.settings?.[mode]) && raw.settings[mode]>=1/60 && raw.settings[mode]<=180) base.settings[mode]=raw.settings[mode];
    if (Array.isArray(raw.tasks)) base.tasks=raw.tasks.filter(t=>t && typeof t.id==='string' && typeof t.text==='string' && typeof t.done==='boolean').map(loadTask);
    base.taskTypeCatalog=loadTaskTypeCatalog(raw.taskTypeCatalog);
    base.taskTemplates=Array.isArray(raw.taskTemplates)?raw.taskTemplates.map(taskTemplate).filter(Boolean):[];
    if (Array.isArray(raw.projects)) base.projects=raw.projects.filter(project=>project&&typeof project.id==='string'&&typeof project.name==='string').map(project=>({
      id:project.id,name:project.name,color:/^#[\da-f]{6}$/i.test(project.color)?project.color:'#d94b49',favorite:project.favorite===true,archived:project.archived===true,
      sections:Array.isArray(project.sections)?project.sections.filter(section=>section&&typeof section.id==='string'&&typeof section.name==='string'):[],
      milestones:Array.isArray(project.milestones)?project.milestones.map(projectMilestone).filter(Boolean):[],
      ...loadProjectResources(project),
      decisions:Array.isArray(project.decisions)?project.decisions.map(projectDecision).filter(Boolean):[],
      exams:loadExamPlans(project.exams),
      weeklyGoals:Object.fromEntries(['focusMinutes','chapters'].filter(key=>
        Number.isInteger(project.weeklyGoals?.[key])&&project.weeklyGoals[key]>0&&project.weeklyGoals[key]<=(key==='focusMinutes'?10080:1000))
        .map(key=>[key,project.weeklyGoals[key]])),
      thoughts:Array.isArray(project.thoughts)?project.thoughts.filter(note=>typeof note?.key==='string'&&typeof note.text==='string'&&Number.isFinite(note.createdAt)):[]
    }));
    if (Array.isArray(raw.plannerFilters)) base.plannerFilters=raw.plannerFilters.filter(filter=>filter&&typeof filter.id==='string'&&typeof filter.name==='string'&&typeof filter.query==='string')
      .map(filter=>({...filter,pinned:filter.pinned===true}));
    if (Array.isArray(raw.plannerLabels)) base.plannerLabels=raw.plannerLabels.filter(label=>typeof label==='string'&&label.length>0&&label.length<=40);
    if (Array.isArray(raw.taskActivity)) base.taskActivity=raw.taskActivity.filter(event=>event&&typeof event.id==='string'&&typeof event.taskId==='string'&&typeof event.text==='string'&&Number.isFinite(event.at))
      .map(({overrunReason,...event})=>Object.hasOwn(overrunReasons,overrunReason)?{...event,overrunReason}:event);
    base.activeTask=base.tasks.some(t=>t.id===raw.activeTask&&!t.done&&!t.skipped)?raw.activeTask:null;
    if(base.activeTask&&isDay(raw.activeTaskDay))base.activeTaskDay=raw.activeTaskDay;
    const plan=raw.tomorrowPlan;
    const pin=raw.tomorrowPin;
    if(isDay(pin?.day)&&base.tasks.some(task=>task.id===pin.taskId)){
      const source=journalPassage(pin.journalAction);
      const fallback=base.tasks.find(task=>task.id!==pin.taskId&&task.id===pin.fallbackTaskId);
      base.tomorrowPin={day:pin.day,taskId:pin.taskId,...(source?{journalAction:source}:{}),
        ...(fallback?{fallbackTaskId:fallback.id}:{})};
    }
    if(isDay(raw.recapOpen?.day)&&Array.isArray(raw.recapOpen.keys)){
      base.recapOpen={day:raw.recapOpen.day,keys:[...new Set(raw.recapOpen.keys.filter(key=>typeof key==='string'))]};
    }
    if(isDay(plan?.day)&&base.tasks.some(task=>task.id===plan.taskId)&&
        (plan.blockId===null||typeof plan.blockId==='string')){
      base.tomorrowPlan={day:plan.day,taskId:plan.taskId,blockId:plan.blockId,ownsBlock:plan.ownsBlock===true&&Boolean(plan.blockId)};
    }
    if(base.tomorrowPlan||base.tomorrowPin)base.firstTaskPlans=rememberFirstTaskPlans(base,dayKey());
    if (Array.isArray(raw.history)) base.history=raw.history.filter(h=>h && typeof h.id==='string' && ['completed','skipped'].includes(h.outcome) && ['focus','break'].includes(h.mode) && Number.isFinite(h.finishedAt) && Number.isFinite(h.focusMs))
      .map(h=>({...h,
        ...(Array.isArray(h.replay)?{replay:loadReplay(h.replay)}:{}),
        ...(Object.hasOwn(h,'focusCorrections')?{focusCorrections:h.mode==='focus'?loadFocusCorrections(h.focusCorrections):[]} :{}),
        ...(Object.hasOwn(h,'recordedFocusMs')?{recordedFocusMs:Number.isFinite(h.recordedFocusMs)&&h.recordedFocusMs>=0?h.recordedFocusMs:h.focusMs}:{}),
        ...(h.taskHandoffs?{taskHandoffs:loadTaskHandoffs(h.taskHandoffs)}:{}),
        ...(Object.hasOwn(h,'earlyOpening')?{earlyOpening:loadEarlyOpening(h.earlyOpening)}:{}),
        ...(h.readingTarget?{readingTarget:loadReadingFocusTarget(h.readingTarget)}:{}),
        ...(Object.hasOwn(h,'outputs')?{outputs:loadSessionOutputs(h)}:{})}));
    base.focusMode=raw.focusMode===true;
    const timer=loadTimerSnapshot(raw.timer,base);
    if(timer){
      base.timer=timer;
      const taskId=timer.block?.taskId||timer.courseContext?.taskId;
      if(base.tasks.some(task=>task.id===taskId))base.activeTask=taskId;
      // Older versions saved inline edits only in the active timer.
      if (!raw.settings?.savesInlineDuration && timer.total >= 1000) {
        base.settings[timer.mode] = timer.total / 60000;
      }
    }
    else base.timer.remaining=base.timer.total=duration(base);
    base.courseSessions=loadCourseSessions(raw.courseSessions,t=>loadTimerSnapshot(t,base,true),base.history,base.timer);
    return base;
  } catch { return base; }
}
function loadTimerSnapshot(t,state,parked=false){
  const taskPlan=loadTaskTiming(t?.taskPlan,state.tasks);
  const context=loadCourseContext(t?.courseContext);
  const replay=Array.isArray(t?.replay)?loadReplay(t.replay):null;
  const maxTimer=parked||context||taskPlan||typeof t?.block?.taskId==='string'||replay?.at(-1)?.booking||t?.taskBreak===true?86400000:10800000;
  if(!t||!['focus','break'].includes(t.mode)||!['idle','running','paused','overtime'].includes(t.status)||
    !Number.isFinite(t.remaining)||t.remaining<0||t.remaining>maxTimer||!Number.isFinite(t.total)||t.total<=0||t.total>maxTimer||
    ['running','overtime'].includes(t.status)&&(!Number.isFinite(t.endAt)||typeof t.id!=='string'||!Number.isFinite(t.startedAt)))return null;
  const timer={...t};
  if(!Number.isFinite(t.commitmentStopAt)||t.commitmentStopAt<=0||!t.id)delete timer.commitmentStopAt;
  if(typeof t.keptCommitment!=='string'||t.keptCommitment.length>500||!t.id)delete timer.keptCommitment;
  if(t.mode!=='focus'||!validWrapUpMinutes(t.wrapMinutes))delete timer.wrapMinutes;
  const pacing=t.pacing;
  if(!pacing||!Number.isFinite(pacing.left)||pacing.left<=0||pacing.left>t.total||
    !Number.isFinite(pacing.progress)||pacing.progress<0||pacing.progress>=1)delete timer.pacing;
  if(t.taskBreak!==true||!Number.isInteger(t.baseTotal)||t.baseTotal<1000||t.baseTotal>maxTimer)delete timer.baseTotal;
  if(taskPlan)timer.taskPlan=taskPlan;else delete timer.taskPlan;
  if(t.mode!=='focus'||!state.mistakes.some(item=>item.id===t.mistakeId))delete timer.mistakeId;
  if(t.mode==='focus'&&t.id&&context)timer.courseContext=context;else delete timer.courseContext;
  timer.startHandoff=sessionHandoff(t.startHandoff);
  if(t.taskHandoffs)timer.taskHandoffs=loadTaskHandoffs(t.taskHandoffs);
  if(t.readingTarget)timer.readingTarget=loadReadingFocusTarget(t.readingTarget);
  if(replay)timer.replay=replay;
  else delete timer.replay;
  const sequence=t.sequence,phases=routinePhases(sequence?.phases);
  if(phases&&typeof sequence.name==='string'&&Number.isInteger(sequence.index)&&phases[sequence.index]?.mode===t.mode){
    timer.sequence={name:sequence.name,phases,index:sequence.index};
    if(state.gardenLayouts.some(layout=>layout.id===sequence.setupLayoutId))timer.sequence.setupLayoutId=sequence.setupLayoutId;
  }else delete timer.sequence;
  if(typeof t.goal==='string')timer.goal=t.goal.slice(0,160);
  else delete timer.goal;
  const block=t.block;
  if(t.status==='idle'||typeof block?.taskId!=='string'||!Number.isFinite(block.left)||block.left<0||block.left>25*3600000)delete timer.block;
  const batch=timedTaskBatch(state,timer);
  const deferred=batch?taskBatchIds(t.batchDeferredIds).filter(id=>batch.batchTaskIds.includes(id)):[];
  if(deferred.length)timer.batchDeferredIds=deferred;else delete timer.batchDeferredIds;
  return timer;
}
export function remaining(state, now=Date.now()) {
  const {status,endAt,remaining:left}=state.timer;
  if(status==='overtime')return 0;
  return status==='running'?Math.max(0,Math.min(left,endAt-now)):left;
}
export function stuckFocusAvailable(state,now=Date.now()){
  const timer=state.timer;
  if(timer.mode!=='focus'||!timer.id||!['running','paused'].includes(timer.status)||timer.mistakeId||
    timer.taskPlan?.setupStepId||timer.replay?.at(-1)?.pairedTask||timedTaskBatch(state,timer))return 0;
  return Math.max(0,remaining(state,now)-focusWrapUpDuration(state));
}

export function switchStuckFocus(state,task,now=Date.now()){
  const timer=state.timer;
  if(!stuckFocusAvailable(state,now)||!task?.id)return false;
  if(!timer.replay?.length){
    addReplayEvent(timer,'start',timer.startedAt??now);
    if(timer.status==='paused')addReplayEvent(timer,'pause',now);
  }
  if(timer.replay.at(-1)?.taskId===task.id)return false;
  addReplayEvent(timer,'switch',now,task);
  timer.replay.at(-1).reason='stuck';
  return true;
}

export function timerProgress(state,now=Date.now()){
  const {pacing,total}=state.timer,left=remaining(state,now);
  const progress=pacing?1-left/pacing.left*(1-pacing.progress):1-left/total;
  return Math.max(0,Math.min(1,progress));
}


export function canAdjustCountdown(state,ms,now=Date.now()){
  const t=state.timer,left=remaining(state,now);
  const limit=t.taskPlan||t.taskBreak||t.block||t.courseContext||t.replay?.at(-1)?.booking?86400000:10800000;
  return Number.isInteger(ms)&&ms!==0&&['idle','running','paused'].includes(t.status)&&left>0&&
    left+ms>=1000&&t.total+ms+(t.block?.left||0)<=limit;
}

export function adjustCountdown(state,ms,now=Date.now()){
  if(!canAdjustCountdown(state,ms,now))return false;
  const t=state.timer,left=remaining(state,now)+ms;
  const next={...t,total:t.total+ms,remaining:left,endAt:t.status==='running'?now+left:null};
  if(t.status!=='idle')next.pacing={left,progress:timerProgress(state,now)};
  else delete next.pacing;
  if(t.taskBreak)next.baseTotal=t.baseTotal||t.total;
  if(ms>0&&next.commitmentStopAt&&now+left+(t.block?.left||0)>next.commitmentStopAt)delete next.commitmentStopAt;
  state.timer=next;
  return true;
}

export function canExtendTimer(state,ms,now=Date.now()){
  const t=state.timer,limit=t.taskPlan||t.taskBreak?86400000:10800000;
  return Number.isInteger(ms)&&ms>0&&t.total+ms<=limit&&
    ['running','paused'].includes(t.status)&&remaining(state,now)>0&&!t.block&&!t.sequence&&!t.mistakeId;
}

export function extendTimer(state,ms,now=Date.now()){
  if(!canExtendTimer(state,ms,now))return false;
  const t=state.timer,left=remaining(state,now)+ms,pacing={left,progress:timerProgress(state,now)};
  state.timer={...t,total:t.total+ms,remaining:left,pacing,endAt:t.status==='running'?t.endAt+ms:null};
  delete state.timer.commitmentStopAt;
  if(t.taskBreak)state.timer.baseTotal=t.baseTotal||t.total;
  return true;
}

export function canExtendCalendarTimer(state,ms,now=Date.now()){
  const {timer:t}=state;
  return Boolean(t.block&&t.status==='running'&&remaining(state,now)>0&&Number.isInteger(ms)&&ms>0&&
    t.total+t.block.left+ms<=86400000);
}

export function extendCalendarTimer(state,ms,now=Date.now()){
  if(!canExtendCalendarTimer(state,ms,now))return false;
  const t=state.timer;
  if(t.mode==='break'||t.block.left>0){
    state.timer={...t,block:{...t.block,left:t.block.left+ms}};
  }else{
    const left=remaining(state,now)+ms;
    state.timer={...t,total:t.total+ms,remaining:left,endAt:t.endAt+ms,pacing:{left,progress:timerProgress(state,now)}};
  }
  delete state.timer.commitmentStopAt;
  return true;
}

export function stopTimerAtCommitment(state,at,now=Date.now()){
  const t=state.timer,endAt=t.endAt+(t.block?.left||0);
  if(t.status!=='running'||!Number.isFinite(at)||at>=endAt)return false;
  const cutoff=Math.max(now,at);
  const phaseEnd=Math.min(t.endAt,cutoff);
  const left=Math.max(0,phaseEnd-now);
  const total=t.total-(remaining(state,now)-left);
  state.timer={...t,endAt:phaseEnd,remaining:left,total:Math.max(1,total),commitmentStopAt:at};
  if(phaseEnd<t.endAt){
    if(left)state.timer.pacing={left,progress:timerProgress({timer:t},now)};
    else delete state.timer.pacing;
  }
  if(t.block)state.timer.block={...t.block,left:Math.max(0,cutoff-phaseEnd)};
  return true;
}

export function quickTimerLengths(mode){return mode==='break'?[2,5,10,15]:[15,25,45,60];}

export function applyQuickTimerLength(state,minutes){
  const t=state.timer;
  if(t.status!=='idle'||t.block||t.sequence||t.mistakeId||!quickTimerLengths(t.mode).includes(minutes))return false;
  if(t.taskPlan||t.taskBreak){
    state.timer={...t,total:minutes*60000,remaining:minutes*60000};
    if(t.taskBreak)state.timer.baseTotal=t.baseTotal||t.total;
  }else{
    state.settings={...state.settings,[t.mode]:minutes};
    reset(state,t.mode);
    if(t.goal)state.timer.goal=t.goal;
  }
  return true;
}
export function consumeTimerWarning(state,now=Date.now()) {
  const timer=state.timer;
  if (timer.status!=='running'||timer.warningSent) return null;
  const limit=timer.mode==='focus'?5*60000:150000;
  const left=remaining(state,now);
  if (timer.total<limit||left>limit||left===0) return null;
  timer.warningSent=true;
  return {id:timer.id,mode:timer.mode,left};
}
const validWrapUpMinutes=value=>Number.isInteger(value)&&value>=0&&value<=15;
export function wrapUpMinutes(value){
  return validWrapUpMinutes(value)?value:3;
}
export function focusWrapUpDuration(state){
  const {timer,settings}=state;
  if(timer.mode!=='focus')return 0;
  return Math.max(0,Math.min(wrapUpMinutes(timer.wrapMinutes??settings.wrapMinutes)*60000,timer.total-60000));
}
export function focusWrapUp(state,now=Date.now()){
  const {timer}=state,left=remaining(state,now);
  return Boolean(timer.id&&['running','paused'].includes(timer.status)&&left>0&&left<=focusWrapUpDuration(state));
}
export function startPause(state, now=Date.now(), taskId=state.activeTask) {
  const t=state.timer;
  if(t.status==='running') {
    addReplayEvent(t,'pause',Math.min(now,t.endAt));
    t.remaining=remaining(state,now);t.endAt=null;t.status='paused';
  }
  else {
    const fresh=!t.id;
    if (fresh) {
      t.id=globalThis.crypto.randomUUID();
      t.startedAt=now;
      const task=state.tasks.find(item=>item.id===(t.block?.taskId||taskId));
      if (task) {
        t.taskSnapshot={id:task.id,text:task.text,projectId:task.projectId||''};
        if(t.mode==='focus')t.startHandoff=sessionHandoff(task);
      }
    }
    addReplayEvent(t,fresh?'start':'resume',now);
    t.endAt=now+t.remaining;
    t.status='running';
    if(t.commitmentStopAt)stopTimerAtCommitment(state,t.commitmentStopAt,now);
  }
}
export function reset(state, mode=state.timer.mode) {
  state.timer={mode,status:'idle',remaining:duration(state,mode),total:duration(state,mode),endAt:null,startedAt:null,id:null};
}
const taskStages=['first','interval','second','final'];
function loadTaskTiming(plan,tasks){
  const task=tasks.find(item=>item.id===plan?.taskId);
  if(!task||!taskStages.includes(plan.stage)||!Number.isInteger(plan.totalMs)||plan.totalMs<1000||plan.totalMs>86400000)return null;
  const timing={taskId:plan.taskId,totalMs:plan.totalMs,stage:plan.stage};
  if(plan.stage==='first'&&task.subtasks?.some(item=>item.id===plan.setupStepId))timing.setupStepId=plan.setupStepId;
  return timing;
}
const firstTaskHalfMs=totalMs=>Math.ceil(totalMs/2000)*1000;
export const taskIntervalRestMs=totalMs=>Math.round(firstTaskHalfMs(totalMs)/5000)*1000;
function taskStageDuration(plan){
  const {totalMs,stage}=plan,first=firstTaskHalfMs(totalMs);
  return stage==='first'?(totalMs>3600000?first:totalMs):stage==='second'?totalMs-first:
    stage==='interval'?taskIntervalRestMs(totalMs):Math.round(totalMs/5000)*1000;
}
export function resetTaskTiming(state,plan){
  const rest=plan.stage==='interval'||plan.stage==='final';
  const length=taskStageDuration(plan);
  reset(state,rest?'break':'focus');
  Object.assign(state.timer,{remaining:length,total:length,taskPlan:{...plan}});
  if(plan.stage!=='first')delete state.timer.taskPlan.setupStepId;
}
export function startTaskTiming(state,taskId,minutes,setupStepId){
  if(!Number.isFinite(minutes)||minutes<=0||minutes>1440)return false;
  resetTaskTiming(state,{taskId,totalMs:Math.round(minutes*60000),stage:'first',...(setupStepId?{setupStepId}:{})});
  return true;
}
export function taskFinishBreak(state,minutes){
  reset(state,'break');
  if(Number.isFinite(minutes)&&minutes>0&&minutes<=1440){
    const ms=Math.max(1000,Math.round(minutes*12)*1000);
    Object.assign(state.timer,{total:ms,remaining:ms,taskBreak:true});
  }
}
export const overtimeElapsed=(timer,now=Date.now())=>timer.status==='overtime'?Math.max(0,now-timer.endAt):0;
export function finishOvertime(state,now=Date.now()){
  if(state.timer.status!=='overtime')return null;
  const timer=state.timer;
  const session=record(state,'completed',now,{early:true});
  advanceTimer(state,now);
  queueFocusCompletion(state,session,timer);
  return session;
}
const blockPhaseMinutes={focus:50,break:10};

export function blockSplitPreview(minutes,focusMinutes=blockPhaseMinutes.focus){
  if(!Number.isInteger(minutes)||!Number.isInteger(focusMinutes)||minutes<1||focusMinutes<1)return [];
  const phases=[];
  let offset=0,mode='focus';
  while(offset<minutes){
    const length=Math.min(minutes-offset,mode==='focus'?focusMinutes:blockPhaseMinutes.break);
    phases.push({mode,offset,minutes:length});
    offset+=length;
    mode=mode==='focus'?'break':'focus';
  }
  return phases;
}

export function calendarCycleMs(rhythm){
  return calendarRhythms[calendarRhythm(rhythm)].cycle*60000;
}
export function calendarRestMs(cycle,rhythm){
  const {rest,cycle:minutes}=calendarRhythms[calendarRhythm(rhythm)];
  return Math.round(cycle*rest/(minutes*1000))*1000;
}
export function calendarFocusBudget(available,rhythm){
  const cycle=calendarCycleMs(rhythm),tail=available%cycle;
  return Math.floor(available/cycle)*(cycle-calendarRestMs(cycle,rhythm))+tail-calendarRestMs(tail,rhythm);
}

function blockRestLength(available,split,restAfter){
  return split==='ratio'?Math.min(available,restAfter):split?Math.min(available,blockPhaseMinutes.break*60000):available;
}

function startBlockPhase(state, mode, taskId, available, split, now, calendarBlock, restAfter=0) {
  const ratio=split==='ratio';
  const cycle=Math.min(available,calendarCycleMs(calendarBlock.rhythm));
  const rest=ratio&&mode==='focus'?calendarRestMs(cycle,calendarBlock.rhythm):0;
  const total=mode==='break'?blockRestLength(available,split,restAfter):ratio?cycle-rest:
    split?Math.min(available,blockPhaseMinutes.focus*60000):available;
  reset(state,mode);
  Object.assign(state.timer,{remaining:total,total,block:{taskId,left:available-total,...calendarBlock,...(ratio?{ratio,restAfter:rest}:{})}});
  startPause(state,now);
}

export function startBlockFocus(state, taskId, available, split, now=Date.now(), occurrence, blockId=null, taskDay=occurrence, rhythm) {
  state.activeTask=taskId;
  state.activeTaskDay=dayKey(new Date(now));
  startBlockPhase(state,'focus',taskId,available,split,now,{occurrence,blockId,taskDay,...(rhythm?{rhythm:calendarRhythm(rhythm)}:{})});
}

function nextTaskStage(state,plan,now){
  const task=state.tasks.find(item=>item.id===plan.taskId);
  const date=new Date(now),ready=task&&!task.waitingFor&&!taskStartsLater(task,dayKey(date))&&taskStatus(task,date)==='todo';
  return plan.stage==='first'?(plan.totalMs>3600000&&ready?'interval':'final'):
    plan.stage==='interval'?(ready?'second':''):plan.stage==='second'?'final':'';
}
function canEnterFocusOvertime(state){
  const timer=state.timer;
  return state.focusOvertime&&timer.mode==='focus'&&!timer.block&&!timer.sequence&&!timer.mistakeId&&
    !timer.taskPlan?.setupStepId&&!timer.commitmentStopAt&&!stuckSwitchTaskId(timer);
}

export function timerFinishPreview(state,now=Date.now()){
  const timer=state.timer,{mode,status,taskPlan,sequence,block,commitmentStopAt}=timer;
  const overtime=status==='overtime';
  const target=now+remaining(state,now);
  const end=Number.isFinite(commitmentStopAt)?Math.min(target,Math.max(now,commitmentStopAt)):target;
  const preview={mode,status,phaseEnd:overtime?null:end,breakEnd:null,breakLater:false,
    overtimeTarget:!overtime&&Boolean(canEnterFocusOvertime(state))};
  if(mode!=='focus')return preview;
  let breakMs=0;
  if(taskPlan){
    const stage=nextTaskStage(state,taskPlan,end);
    if(stage==='interval'||stage==='final')breakMs=taskStageDuration({...taskPlan,stage});
  }else if(sequence){
    const phases=sequence.phases.slice(sequence.index+1),index=phases.findIndex(phase=>phase.mode==='break');
    if(index>=0){
      preview.breakLater=index>0;
      breakMs=phases.slice(0,index+1).reduce((sum,phase)=>sum+phase.ms,0);
    }
  }else if(block){
    const available=Number.isFinite(commitmentStopAt)?Math.min(block.left,Math.max(0,commitmentStopAt-end)):block.left;
    if(available>0)breakMs=blockRestLength(available,block.ratio?'ratio':true,block.restAfter||0);
  }else breakMs=duration(state,'break');
  if(breakMs>0)preview.breakEnd=end+breakMs;
  return preview;
}

function advanceTimer(state, now) {
  const {mode,block,sequence,taskPlan,batchDeferredIds,commitmentStopAt,keptCommitment,readingTarget}=state.timer;
  const next=mode==='focus'?'break':'focus';
  if(taskPlan){
    const stage=nextTaskStage(state,taskPlan,now);
    if(stage)resetTaskTiming(state,{...taskPlan,stage});else reset(state,'focus');
  }else if(sequence){
    if(sequence.index+1<sequence.phases.length)loadRoutinePhase(state,sequence,sequence.index+1);
    else reset(state,'focus');
  }else if (block?.left>0) {
    const {occurrence,blockId,taskDay,rhythm}=block;
    const restAfter=block.ratio?block.restAfter||0:0;
    const nextMode=block.ratio&&next==='break'&&!restAfter?'focus':next;
    startBlockPhase(state,nextMode,block.taskId,block.left,block.ratio?'ratio':true,now,{occurrence,blockId,taskDay,...(rhythm?{rhythm}:{})},restAfter);
    if(readingTarget)state.timer.readingTarget=readingTarget;
    if(batchDeferredIds?.length)state.timer.batchDeferredIds=batchDeferredIds;
    if(commitmentStopAt)state.timer.commitmentStopAt=commitmentStopAt;
    if(keptCommitment)state.timer.keptCommitment=keptCommitment;
  }
  else reset(state,block?'focus':next);
}

export function skipPhase(state, now=Date.now()) {
  const h=record(state,'skipped',now);
  advanceTimer(state,now);
  return h;
}
export function finishBreakEarly(state,now=Date.now()){
  const timer=state.timer,savedMs=remaining(state,now);
  if(timer.mode!=='break'||!timer.id||!['running','paused'].includes(timer.status)||savedMs<=0)return null;
  const session=record(state,'completed',now,{early:true});
  if(!session)return null;
  advanceTimer(state,now);
  return {session,savedMs};
}
export function record(state, outcome, now=Date.now(), {early=false}={}) {
  const t=state.timer;
  if(!t.id || state.history.some(h=>h.id===t.id)) return null;
  const overtime=t.status==='overtime',overtimeMs=overtimeElapsed(t,now);
  if(overtime)outcome='completed';
  const finish=outcome==='completed' && t.endAt && !early&&!overtime ? t.endAt : now;
  const task=t.taskSnapshot||state.tasks.find(task=>task.id===t.block?.taskId);
  const examId=t.mistakeId&&state.mistakes.find(item=>item.id===t.mistakeId)?.examId;
  const examProject=examId&&state.projects.find(project=>project.exams?.some(exam=>exam.id===examId));
  const intention=t.block?(task?.text||state.intention):(state.intention||task?.text||'');
  const h={id:t.id,mode:t.mode,outcome,finishedAt:finish,day:dayKey(new Date(finish)),focusMs:t.mode==='focus'?Math.max(0,t.total-remaining(state,now))+overtimeMs:0,intention,taskTitle:task?.text||'',taskId:task?.id||'',projectId:task?task.projectId||'':examProject?.id||null};
  if(t.mode==='break')h.breakMs=Math.max(0,t.total-remaining(state,now));
  if(overtime)h.overtimeMs=overtimeMs;
  if(t.replay?.length){
    // Record the closing event on the snapshot so a failed save can restore the running timer.
    const snapshot={...t};
    addReplayEvent(snapshot,outcome==='skipped'?'skip':early&&!overtime?'early':'finish',finish);
    h.replay=snapshot.replay;
  }
  if(t.mode==='focus'){
    if(t.taskPlan?.setupStepId&&t.taskPlan.taskId===task?.id)h.setup=true;
    if(early||outcome==='skipped'){
      h.incomplete=true;
      h.remainingMs=remaining(state,now);
    }
    if(t.goal)h.goal=t.goal;
    if(t.readingTarget)h.readingTarget=t.readingTarget;
    if(t.mistakeId)h.mistakeId=t.mistakeId;
    if(t.startHandoff)h.startHandoff=t.startHandoff;
    const nextHandoff=sessionHandoff(t.nextHandoff);
    if(nextHandoff){h.nextHandoff=nextHandoff;h.handoffTaskId=t.handoffTaskId||h.taskId;}
    if(t.taskHandoffs?.length)h.taskHandoffs=loadTaskHandoffs(t.taskHandoffs);
  }
  const block=t.block||t.calendarBlock;
  if(t.mode==='focus'&&isDay(block?.occurrence)&&Object.hasOwn(block,'blockId')){
    h.calendarBlock={occurrence:block.occurrence,blockId:block.blockId||null};
    if(isDay(block.taskDay)&&block.taskDay!==block.occurrence)h.calendarBlock.taskDay=block.taskDay;
  }
  state.history.push(h); return h;
}
export const focusCompletionTaskId=session=>session.replay?.at(-1)?.taskId??session.taskId;
function queueFocusCompletion(state,session,timer){
  if(session?.mode!=='focus'||timer.mistakeId||timer.taskPlan?.setupStepId||
      timer.taskPlan?.stage==='first'&&state.timer.taskPlan?.stage==='interval'||
      timer.block?.left>(timer.block?.ratio?timer.block.restAfter:blockPhaseMinutes.break*60000)||
      timer.sequence?.phases.slice(timer.sequence.index+1).some(phase=>phase.mode==='focus'))return;
  const taskId=focusCompletionTaskId(session);
  const task=state.tasks.find(item=>item.id===taskId);
  if(!task||task.done||task.batchTaskIds?.length)return;
  const date=dayKey(new Date(session.finishedAt));
  const soloBooking=session.replay?.at(-1)?.booking;
  const otherBooking=stuckSwitchTaskId(session)&&taskId!==session.taskId?null:session.calendarBlock;
  const taskDay=soloBooking?.taskDay||soloBooking?.occurrence||otherBooking?.taskDay||otherBooking?.occurrence||timer.courseContext?.taskDay;
  const selectedAt=session.replay?.findLast(event=>event.taskId===taskId&&(event.action==='start'||event.action==='switch'))?.at;
  const startDay=dayKey(new Date(selectedAt??timer.startedAt??session.finishedAt));
  const candidates=taskDay?[taskDay]:[startDay,date];
  const day=candidates.find(key=>!task.repeat||task.repeat==='none'||taskOccursOn(task,new Date(key+'T12:00:00')));
  if(day&&taskStatus(task,new Date(day+'T12:00:00'))!=='done')session.completionDay=day;
}

export function pendingTaskCompletion(state){
  for(let i=state.history.length-1;i>=0;i--){
    const session=state.history[i];
    if(!session.completionDay||!isDay(session.completionDay))continue;
    const taskId=focusCompletionTaskId(session);
    const task=state.tasks.find(item=>item.id===taskId),day=new Date(session.completionDay+'T12:00:00');
    if(task&&!task.done&&!task.skipped&&(!task.repeat||task.repeat==='none'||taskStatus(task,day)==='todo'))return {session,task,day};
  }
  return null;
}

export function settle(state, now=Date.now()) {
  if(state.timer.status!=='running' || remaining(state,now)>0) return null;
  const timer=state.timer;
  if(canEnterFocusOvertime(state)){
    addReplayEvent(timer,'overtime',timer.endAt);
    timer.status='overtime';timer.remaining=0;
    return null;
  }
  const h=record(state,'completed',now);
  advanceTimer(state,state.timer.endAt);
  queueFocusCompletion(state,h,timer);
  return h;
}
export function recoverTimer(state,now=Date.now()){
  const previous=state.timer,status=previous.status,sessions=[];
  while(state.timer.status==='running'&&remaining(state,now)===0){
    const phase=settle(state,now);
    if(phase)sessions.push(phase);
  }
  return {sessions,changed:state.timer!==previous||state.timer.status!==status};
}
export function todayProgress(state, date=new Date()) {
  const items=state.history.filter(h=>h.day===dayKey(date) && h.mode==='focus');
  return {items,completed:items.filter(h=>h.outcome==='completed').length,skipped:items.filter(h=>h.outcome==='skipped').length,minutes:Math.floor(items.filter(h=>h.outcome==='completed').reduce((s,h)=>s+h.focusMs,0)/60000)};
}
