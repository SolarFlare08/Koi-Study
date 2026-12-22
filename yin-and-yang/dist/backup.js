import {CAPTURE_PREFIX,cleanCaptureContext} from './capture.js';
import {CROCHET_KEY,loadCrochet} from './crochet.js';
import {JOURNAL_KEY,loadJournal} from './journal.js';
import {STORAGE_KEY,freshState,loadState,reset} from './state.js';
import {scratchNoteId,stickyPinIds} from './sticky-notes.js';
import {validReadingDay} from './reading-progress.js';

const format='yin-and-yang-backup';
const version=1;
const RESTORE_POINTS_KEY='yin-and-yang.restore-points.v1';
const IMPORT_POINT_KEY='yin-and-yang.previous-import.v1';
const restorePointLimit=5;
const validCapture=note=>typeof note?.key==='string'&&
  (note.key.startsWith(CAPTURE_PREFIX)||/^native:[a-f0-9]{32}$/.test(note.key))&&
  typeof note.text==='string'&&Number.isFinite(note.createdAt);
const preferences=['settings','appearance','gardenSchedule','gardenDesign','gardenActivityLayouts','sounds','notifications','intention','spotify','youtube','mediaSource','focusOvertime','focusMode','lastFocusSetupId','replanCutoff','studyCapacity','dayCapacity','planningCooldown','shutdownSteps','shutdownProgress','gardenReminderDismissals'];

export function createBackup(state,storage,captures,now=new Date()){
  return {
    format,version,exportedAt:now.toISOString(),
    data:{state,journal:loadJournal(storage),crochet:loadCrochet(storage,{includeTimer:false}),captures}
  };
}

export function loadRestorePoints(storage){
  try{
    const value=JSON.parse(storage.getItem(RESTORE_POINTS_KEY));
    return Array.isArray(value)?value.filter(item=>typeof item?.id==='string'&&item.snapshot?.format===format&&
      Number.isFinite(Date.parse(item.snapshot.exportedAt))).slice(0,restorePointLimit):[];
  }catch{return [];}
}

export function saveRestorePoint(storage,snapshot){
  const point={id:crypto.randomUUID(),snapshot};
  const points=[point,...loadRestorePoints(storage)].slice(0,restorePointLimit);
  storage.setItem(RESTORE_POINTS_KEY,JSON.stringify(points));
  return point;
}

function backupEnvelope(text){
  let backup;
  try{backup=JSON.parse(text);}catch{throw new Error('Choose a valid Yin and Yang backup file.');}
  if(backup?.format!==format||backup.version!==version)throw new Error('This file is not a supported Yin and Yang backup.');
  return backup;
}

function decodeBackup(data,exportedAt){
  const parts=new Map([[STORAGE_KEY,data.state],[JOURNAL_KEY,data.journal],[CROCHET_KEY,data.crochet]]);
  const source={getItem:key=>parts.has(key)?JSON.stringify(parts.get(key)):null};
  const state=loadState(source),journal=loadJournal(source),crochet=loadCrochet(source,{includeTimer:false});
  reset(state,state.timer.mode);
  const captures=new Map();
  for(const {key,text,createdAt,context} of data.captures){
    const note={text,createdAt};
    const cleaned=cleanCaptureContext(context);
    if(cleaned)note.context=cleaned;
    if(key.startsWith('native:')){
      captures.set(CAPTURE_PREFIX+'portable-'+key.slice(7),note);
      if(!state.processedCaptures.includes(key))state.processedCaptures.push(key);
    }else captures.set(key,note);
  }
  return {state,journal,crochet,captures,exportedAt:typeof exportedAt==='string'?exportedAt:''};
}

export function readBackup(text){
  const backup=backupEnvelope(text);
  const data=backup.data;
  if(!Array.isArray(data?.state?.tasks)||!data.state.settings||
    !Array.isArray(data.journal)||!Array.isArray(data.crochet?.projects)||
    !Array.isArray(data.crochet.yarn)||!Array.isArray(data.crochet.usage)||
    (Object.hasOwn(data.crochet,'timeLog')&&!Array.isArray(data.crochet.timeLog))||
    !Array.isArray(data.captures)||!data.captures.every(validCapture)){
    throw new Error('This backup is missing data or contains an invalid record.');
  }
  const parsed=decodeBackup(data,backup.exportedAt),{state,journal,crochet}=parsed;
  if(state.tasks.length!==data.state.tasks.length||journal.length!==data.journal.length||
    crochet.projects.length!==data.crochet.projects.length||crochet.yarn.length!==data.crochet.yarn.length||
    crochet.usage.length!==data.crochet.usage.length||crochet.timeLog.length!==(data.crochet.timeLog?.length??0)){
    throw new Error('This backup contains a damaged record. Your current data is safe.');
  }
  return parsed;
}

export function restoreBackup(storage,{state,journal,crochet,captures}){
  const next=new Map([
    [STORAGE_KEY,JSON.stringify(state)],
    [JOURNAL_KEY,JSON.stringify(journal)],
    [CROCHET_KEY,JSON.stringify(crochet)]
  ]);
  for(const [key,note] of captures)next.set(key,JSON.stringify(note));
  const remove=[];
  for(let index=0;index<storage.length;index++){
    const key=storage.key(index);
    if(key?.startsWith(CAPTURE_PREFIX)&&!next.has(key))remove.push(key);
  }
  writeBackupChanges(storage,next,remove);
}

function writeBackupChanges(storage,next,remove=[]){
  const previous=new Map();
  for(const key of [...remove,...next.keys()])previous.set(key,storage.getItem(key));
  const touched=new Set();
  try{
    for(const key of remove){storage.removeItem(key);touched.add(key);}
    for(const [key,value] of next){storage.setItem(key,value);touched.add(key);}
  }catch{
    try{
      // Free space used by this import before putting the previous values back.
      for(const key of touched)storage.removeItem(key);
      for(const key of touched)if(previous.get(key)!==null)storage.setItem(key,previous.get(key));
    }catch{throw new Error('The restore stopped, and some previous data could not be recovered. Keep your backup file.');}
    throw new Error('Could not restore the backup. Your previous data was restored.');
  }
}

const comparable=value=>JSON.stringify(value,(_,item)=>item&&typeof item==='object'&&!Array.isArray(item)?
  Object.fromEntries(Object.keys(item).sort().map(key=>[key,item[key]])):item);
const describe=item=>String(typeof item==='string'?item:item.title||item.name||item.taskTitle||item.text||item.date||item.day||'').slice(0,100);
function backupConflict(title,local,incoming){
  const record=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{value};
  const current=record(local), backup=record(incoming);
  const fields=[...new Set([...Object.keys(current),...Object.keys(backup)])]
    .filter(field=>comparable(current[field])!==comparable(backup[field]))
    .map(field=>({field,current:current[field],incoming:backup[field]}));
  return {action:'Replace',title,fields};
}

export function planBackupRestore(storage,current,incoming,sections){
  const state={...current,dailyRituals:{...current.dailyRituals}};
  const writes=new Map(), preview=[];
  let stateChanged=false, details;
  const include=id=>sections?.has(id)??true;
  function section(id,label,description,plan){
    details=[];
    plan(include(id));
    preview.push({id,label,description,details});
  }
  function merge(label,local,backup,key=item=>item.id){
    const items=new Map(local.map(item=>[key(item),item]));
    let added=0,replaced=0;
    const changes=[];
    const unique=new Map(backup.map(item=>[key(item),item]));
    for(const [id,item] of unique){
      let action;
      if(!items.has(id)){added++;action='Add';}
      else if(comparable(items.get(id))!==comparable(item)){replaced++;action='Replace';}
      if(action==='Replace')changes.push(backupConflict(describe(item)||describe(items.get(id))||String(id),items.get(id),item));
      else if(action==='Add'&&added<=10)changes.push({action,title:describe(item)||String(id)});
      items.set(id,item);
    }
    if(unique.size)details.push({label,added,replaced,unchanged:unique.size-added-replaced,changes});
    return [...items.values()];
  }
  function stateList(apply,key,label,identify){
    const records=merge(label,current[key],incoming.state[key],identify);
    if(apply){state[key]=records;stateChanged=true;}
  }
  function rituals(apply,kind,label){
    const entries=value=>Object.entries(value).filter(([,day])=>day[kind]).map(([date,day])=>({date,entry:day[kind]}));
    const merged=merge(label,entries(current.dailyRituals),entries(incoming.state.dailyRituals),item=>item.date);
    if(!apply)return;
    for(const {date,entry} of merged)state.dailyRituals[date]={...state.dailyRituals[date],[kind]:entry};
    stateChanged=true;
  }
  section('planner','Planner','Tasks, bundles, scheduled blocks, exam plans, and the mistake notebook.',apply=>{
    stateList(apply,'calendarReadingTargets','Calendar reading targets');
    stateList(apply,'tasks','Tasks');stateList(apply,'projects','Projects');stateList(apply,'taskTemplates','Task templates');
    if(incoming.state.taskTypeCatalog.length){
      const restored=new Map(incoming.state.taskTypeCatalog.map(type=>[type.id,type]));
      const catalog=[...restored.values(),...current.taskTypeCatalog.filter(type=>!restored.has(type.id))];
      if(comparable(catalog)!==comparable(current.taskTypeCatalog)){
        details.push({label:'Task types and order',added:current.taskTypeCatalog.length?0:1,replaced:current.taskTypeCatalog.length?1:0,unchanged:0,
          changes:[backupConflict('Task types and order',current.taskTypeCatalog,catalog)]});
        if(apply){state.taskTypeCatalog=catalog;stateChanged=true;}
      }
    }
    stateList(apply,'plannerFilters','Saved views');stateList(apply,'plannerLabels','Labels',item=>item);
    stateList(apply,'taskActivity','Task completions');stateList(apply,'scheduleMoves','Schedule moves');
    stateList(apply,'mistakes','Mistake notebook');
    stateList(apply,'studyQuestions','Office-hours questions');
    stateList(apply,'taskBundles','Task bundles');
    stateList(apply,'todayPriorities','Daily priorities',item=>item.day);
    stateList(apply,'firstTaskPlans','First task and fallback history',item=>item.day);
    stateList(apply,'dayPlanSnapshots','Original day plans',item=>item.day);
    stateList(apply,'weeklyTrials','Weekly Review trials');
    const run=incoming.state.activeBundle;
    if(run){
      const local=current.activeBundle;
      const changes=local&&comparable(local)!==comparable(run)?[backupConflict('Active task bundle',local,run)]:[];
      details.push({label:'Active task bundle',added:local?0:1,replaced:changes.length,unchanged:local&&!changes.length?1:0,changes});
      if(apply)state.activeBundle=run;
    }
    for(const [key,label] of [['tomorrowPlan','First focus reservation'],['tomorrowPin','Pinned first task'],['focusPins','Pinned focus order'],['recapOpen','Daily recap decisions'],['weeklyDecision','Saved Weekly Review decision']]){
      const local=current[key], backup=incoming.state[key];
      if(!backup||local?.day>backup.day)continue;
      const changed=comparable(local)!==comparable(backup);
      details.push({label,added:!local?1:0,replaced:local&&changed?1:0,unchanged:changed?0:1,
        changes:local&&changed?[backupConflict(label,local,backup)]:[]});
      if(apply)state[key]=backup;
    }
    if(apply)state.gardenClearedDone={...current.gardenClearedDone,...incoming.state.gardenClearedDone};
  });
  section('calendar','Calendar','Events, subscriptions, and recurring unavailable hours.',apply=>{
    if(current.calendarTheme!==incoming.state.calendarTheme)details.push({label:'Calendar appearance',added:0,replaced:1,unchanged:0,
      changes:[backupConflict('Calendar theme',current.calendarTheme,incoming.state.calendarTheme)]});
    if(apply)state.calendarTheme=incoming.state.calendarTheme;
    if(JSON.stringify(current.ritualSchedules)!==JSON.stringify(incoming.state.ritualSchedules)){
      details.push({label:'Ritual schedules',added:0,replaced:1,unchanged:0,
        changes:[backupConflict('Ritual schedules',current.ritualSchedules,incoming.state.ritualSchedules)]});
      if(apply)state.ritualSchedules=incoming.state.ritualSchedules;
    }
    stateList(apply,'calendars','Calendars');stateList(apply,'hiddenCalendars','Hidden calendars',id=>id);
    stateList(apply,'calendarEvents','Events');stateList(apply,'actualActivities','Logged activities');stateList(apply,'eventAttendance','Event attendance');stateList(apply,'bookingReviews','Reviewed bookings');stateList(apply,'calendarDayTemplates','Day templates');stateList(apply,'availability','Availability rules');
    stateList(apply,'planHistory','Plan history');
    stateList(apply,'actualTimeTrims','Actual time adjustments');
    stateList(apply,'intentionalActualOverlaps','Intentional overlaps',id=>id);
    if(incoming.state.actualTomorrowDraft&&comparable(current.actualTomorrowDraft)!==comparable(incoming.state.actualTomorrowDraft)){
      details.push({label:'Actual time draft',added:current.actualTomorrowDraft?0:1,replaced:current.actualTomorrowDraft?1:0,unchanged:0,
        changes:[backupConflict('Actual time draft',current.actualTomorrowDraft,incoming.state.actualTomorrowDraft)]});
      if(apply)state.actualTomorrowDraft=incoming.state.actualTomorrowDraft;
    }
    stateList(apply,'subscriptions','Subscriptions');
    stateList(apply,'calendarOpenings','Calendar openings');
    stateList(apply,'calendarImports','Calendar import dates');
  });
  section('notes','Notes','Sticky notes, board areas, and captured thoughts.',apply=>{
    stateList(apply,'stickyNotes','Sticky notes');stateList(apply,'noteAreas','Board areas');stateList(apply,'captureArchive','Archived thoughts',item=>item.key);
    const byId=new Map([...current.stickyNotes,...incoming.state.stickyNotes].map(note=>[note.id,note]));
    const allNotes=[...byId.values()],pinned=stickyPinIds([...current.notePins,...incoming.state.notePins],allNotes);
    const additions=pinned.filter(id=>!current.notePins.includes(id));
    if(additions.length)details.push({label:'Pinned notes',added:additions.length,replaced:0,unchanged:pinned.length-additions.length,
      changes:additions.map(id=>({action:'Add',title:byId.get(id).title||'Untitled note'}))});
    const active=[...incoming.captures].map(([key,note])=>({key,...note}));
    const local=active.flatMap(({key})=>{
      const archived=current.captureArchive.find(note=>note.key===key);
      if(archived)return [archived];
      try{const note=JSON.parse(storage.getItem(key));return note?[{key,text:note.text,createdAt:note.createdAt,context:cleanCaptureContext(note.context)}]:[];}catch{return [];}
    });
    const captures=merge('Unsorted thoughts',local,active,item=>item.key);
    if(apply){
      state.notes=state.stickyNotes.find(note=>note.id===scratchNoteId)?.body||'';
      state.notePins=pinned;
      state.captureArchive=state.captureArchive.filter(note=>!incoming.captures.has(note.key));
      state.processedCaptures=[...new Set([...current.processedCaptures,...incoming.state.processedCaptures,...state.captureArchive.map(note=>note.key)])]
        .filter(key=>!incoming.captures.has(key));
      for(const {key,text,createdAt,context} of captures)writes.set(key,JSON.stringify({text,createdAt,context}));
    }
  });
  section('reading','Reading','Library books, reviews, and annotation logs matched by calendar day.',apply=>{
    rituals(apply,'annotate','Annotation logs');stateList(apply,'readingNotes','Chapter notes');
    stateList(apply,'finishedBooks','Finished books and reviews');
    stateList(apply,'libraryBooks','Library books');
    stateList(apply,'readingBookends','Bookends',item=>item.position);
    if(current.readingShelfRows!==incoming.state.readingShelfRows)details.push({label:'Bookshelves',added:0,replaced:1,unchanged:0,
      changes:[backupConflict('Shelf count',current.readingShelfRows,incoming.state.readingShelfRows)]});
    if(apply)state.readingShelfRows=incoming.state.readingShelfRows;
    if(comparable(current.recentReadingBooks)!==comparable(incoming.state.recentReadingBooks))details.push({label:'Recently opened books',added:0,replaced:1,unchanged:0,
      changes:[backupConflict('Recent Reading list',current.recentReadingBooks,incoming.state.recentReadingBooks)]});
    if(apply)state.recentReadingBooks=incoming.state.recentReadingBooks;
    stateList(apply,'readingCollections','Reading collections');
  });
  section('journal','Journal','Entries, weekly reflections, templates, and daily completion marks.',apply=>{
    const records=merge('Journal entries',loadJournal(storage),incoming.journal);
    rituals(apply,'journal','Journal completion marks');stateList(apply,'journalTemplates','Journal templates');
    stateList(apply,'weeklyReflections','Weekly reflections',item=>item.week);
    if(apply)writes.set(JOURNAL_KEY,JSON.stringify(records));
  });
  section('stitchbook','Stitchbook','Projects, checkpoint photos, yarn, usage, and crochet logs.',apply=>{
    const local=loadCrochet(storage);
    const fields={projects:'Projects',yarn:'Yarn',usage:'Yarn usage',timeLog:'Time logs'};
    const records=Object.fromEntries(Object.entries(fields).map(([key,label])=>[key,merge(label,local[key],incoming.crochet[key])]));
    rituals(apply,'crochet','Crochet check-ins');
    if(apply){
      const active=local.timer&&records.projects.some(project=>project.id===local.timer.projectId);
      writes.set(CROCHET_KEY,JSON.stringify(active?{...records,timer:local.timer}:records));
    }
  });
  section('garden','Garden & focus','Focus history, landscape, and preferences.',apply=>{
    stateList(apply,'history','Focus and rest sessions');stateList(apply,'breakIdeas','Break ideas');stateList(apply,'routines','Timer routines');
    stateList(apply,'contextReminders','Garden reminders');
    stateList(apply,'courseSessions','Paused course sessions');
    stateList(apply,'gardenGrowth','Garden landmarks',item=>JSON.stringify([item.kind,item.sourceId]));
    stateList(apply,'gardenLooks','Saved Garden looks');
    stateList(apply,'soundtracks','Saved soundtracks');
    stateList(apply,'focusSetups','Saved focus setups');
    stateList(apply,'gardenLayouts','Saved Studio layouts');
    stateList(apply,'gardenArrangements','Saved prop arrangements');
    stateList(apply,'postcardViewpoints','Postcard viewpoints');
    const keys=preferences;
    const changes=keys.filter(key=>comparable(current[key])!==comparable(incoming.state[key]))
      .map(key=>backupConflict(fieldLabel(key),current[key],incoming.state[key]));
    details.push({label:'Preferences',added:0,replaced:changes.length,unchanged:keys.length-changes.length,changes});
    if(apply){for(const key of keys)state[key]=incoming.state[key];}
  });
  if(stateChanged)writes.set(STORAGE_KEY,JSON.stringify(state));
  return {preview,writes};
}

export function applyBackupRestore(storage,plan){writeBackupChanges(storage,plan.writes);}

const plainRecord=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const rehearsalSections={
  planner:{lists:['tasks','calendarReadingTargets','projects','taskTemplates','taskTypeCatalog','plannerFilters','plannerLabels','taskActivity','scheduleMoves','mistakes','studyQuestions','taskBundles','todayPriorities','firstTaskPlans','dayPlanSnapshots','weeklyTrials'],
    fields:['activeBundle','tomorrowPlan','tomorrowPin','focusPins','recapOpen','gardenClearedDone','weeklyDecision']},
  calendar:{lists:['calendars','hiddenCalendars','calendarEvents','actualActivities','eventAttendance','bookingReviews','subscriptions','calendarDayTemplates','availability','calendarOpenings','calendarImports','planHistory','actualTimeTrims','intentionalActualOverlaps'],fields:['calendarTheme','ritualSchedules','actualTomorrowDraft']},
  notes:{lists:['stickyNotes','captureArchive','processedCaptures','notePins','noteAreas'],fields:['notes']},
  reading:{lists:['readingNotes','finishedBooks','libraryBooks','readingBookends','readingCollections','recentReadingBooks'],fields:['readingShelfRows'],ritual:'annotate'},
  journal:{lists:['journalTemplates','weeklyReflections'],ritual:'journal'},
  stitchbook:{lists:[],ritual:'crochet'},
  garden:{lists:['history','courseSessions','breakIdeas','routines','gardenGrowth','gardenLooks','soundtracks','focusSetups','gardenLayouts','gardenArrangements','postcardViewpoints','contextReminders'],fields:preferences}
};
const emptyBackupData=()=>({state:{},journal:[],crochet:{projects:[],yarn:[],usage:[],timeLog:[]},captures:[]});
function collectRehearsalData(data,id){
  const part=emptyBackupData(),source=data.state;
  const {lists,fields=[],ritual}=rehearsalSections[id];
  for(const key of [...lists,...fields])if(Object.hasOwn(source,key))part.state[key]=source[key];
  if(ritual&&plainRecord(source.dailyRituals)){
    part.state.dailyRituals=Object.fromEntries(Object.entries(source.dailyRituals).filter(([,day])=>day?.[ritual]!==undefined)
      .map(([date,day])=>[date,{[ritual]:day[ritual]}]));
  }
  if(id==='journal')part.journal=data.journal;
  if(id==='stitchbook')part.crochet=data.crochet;
  if(id==='notes')part.captures=data.captures;
  return part;
}

function unreadableList(raw,loaded,key){
  if(!Array.isArray(raw)||raw.length>loaded.length)return true;
  const identity=item=>plainRecord(item)?item.id??item.key:item;
  const source=raw.map(identity).filter(value=>typeof value==='string');
  if(new Set(source).size!==source.length)return true;
  // Book IDs in older backups are re-derived from the title and author.
  if(['libraryBooks','processedCaptures'].includes(key))return false;
  const restored=new Set(loaded.map(identity));
  return source.some(value=>!restored.has(value));
}

function checkRehearsalPart(data,part,id){
  const {lists,ritual}=rehearsalSections[id];
  if(id==='planner'&&!Array.isArray(part.state.tasks))return 'The task list is missing or unreadable.';
  if(id==='garden'&&!plainRecord(part.state.settings))return 'Saved settings are missing or unreadable.';
  if(id==='notes'&&(!Array.isArray(part.captures)||!part.captures.every(validCapture)))return 'The captured thoughts list contains unreadable data.';
  if(id==='journal'&&!Array.isArray(part.journal))return 'The journal entries list is missing or unreadable.';
  const crochetFields=['projects','yarn','usage','timeLog'];
  if(id==='stitchbook'&&(!plainRecord(part.crochet)||crochetFields.some(key=>!(key==='timeLog'&&!Object.hasOwn(part.crochet,key))&&!Array.isArray(part.crochet[key]))))
    return 'The Stitchbook data is missing or unreadable.';
  if(ritual&&Object.hasOwn(data.state,'dailyRituals')&&!plainRecord(data.state.dailyRituals))return 'The shared daily log is unreadable.';
  const loaded=decodeBackup(part);
  const failures=lists.filter(key=>Object.hasOwn(part.state,key)&&unreadableList(part.state[key],loaded.state[key],key));
  if(failures.length)return `Some records could not load in ${failures.map(fieldLabel).join(', ')}.`;
  if(ritual&&Object.entries(part.state.dailyRituals||{}).some(([day,entry])=>!validReadingDay(day)||!plainRecord(entry[ritual])||!loaded.state.dailyRituals[day]?.[ritual]))
    return 'One or more daily records could not load.';
  if(id==='garden'&&['focus','break','fitMinutes','classBuffer','dailyFocusGoal','taskBoardCollapsed'].some(key=>
    Object.hasOwn(part.state.settings,key)&&part.state.settings[key]!==loaded.state.settings[key]))return 'One or more saved focus settings could not load.';
  if(id==='notes'&&loaded.captures.size!==part.captures.length)return 'Some captured thoughts conflict with one another.';
  if(id==='journal'&&(unreadableList(part.journal,loaded.journal)||part.journal.some(entry=>!validReadingDay(entry?.date))))return 'Some journal entries could not load.';
  if(id==='stitchbook'&&crochetFields.some(key=>unreadableList(part.crochet[key]||[],loaded.crochet[key])))return 'Some Stitchbook records could not load.';
  return '';
}

function loadedRehearsalCounts(parsed){
  const {state,journal,crochet,captures}=parsed;
  const entries=Object.values(state.dailyRituals);
  return {
    planner:{Tasks:state.tasks.length,Projects:state.projects.length},
    calendar:{Events:state.calendarEvents.length,'Logged activities':state.actualActivities.length,'Attendance records':state.eventAttendance.length,Calendars:state.calendars.length,Subscriptions:state.subscriptions.length},
    notes:{'Sticky notes':state.stickyNotes.length,'Captured thoughts':captures.size,'Archived thoughts':state.captureArchive.length},
    reading:{'Library books':state.libraryBooks.length,'Finished books':state.finishedBooks.length,'Annotation logs':entries.filter(day=>day.annotate).length,'Chapter notes':state.readingNotes.length},
    journal:{Entries:journal.length},
    stitchbook:{Projects:crochet.projects.length,Yarns:crochet.yarn.length,'Usage logs':crochet.usage.length},
    garden:{'Focus duration':`${state.settings.focus} min`,'Break duration':`${state.settings.break} min`,'Recorded sessions':state.history.length,'Paused courses':state.courseSessions.length}
  };
}

export function rehearseBackup(text){
  const {data,exportedAt}=backupEnvelope(text);
  if(!plainRecord(data?.state))throw new Error('This backup does not contain an app profile.');
  const prepared=emptyBackupData(),results={};
  for(const id of Object.keys(rehearsalSections)){
    const part=collectRehearsalData(data,id),error=checkRehearsalPart(data,part,id);
    results[id]={error};
    if(error)continue;
    const {dailyRituals,...fields}=part.state;
    Object.assign(prepared.state,fields);
    for(const [date,day] of Object.entries(dailyRituals||{})){
      prepared.state.dailyRituals??={};
      prepared.state.dailyRituals[date]={...prepared.state.dailyRituals[date],...day};
    }
    if(id==='journal')prepared.journal=part.journal;
    if(id==='stitchbook')prepared.crochet=part.crochet;
    if(id==='notes')prepared.captures=part.captures;
  }
  const incoming=decodeBackup(prepared,exportedAt);
  const healthy=new Set(Object.keys(results).filter(id=>!results[id].error));
  const records=new Map(),memory={getItem:key=>records.get(key)??null,setItem:(key,value)=>records.set(key,value),removeItem:key=>records.delete(key)};
  const plan=planBackupRestore(memory,freshState(),incoming,healthy);
  applyBackupRestore(memory,plan);
  const staged={state:loadState(memory),journal:loadJournal(memory),crochet:loadCrochet(memory),captures:new Map([...records].filter(([key])=>key.startsWith(CAPTURE_PREFIX)))};
  const expected=loadedRehearsalCounts(incoming),counts=loadedRehearsalCounts(staged);
  for(const id of healthy){
    const failed=rehearsalSections[id].lists.some(key=>unreadableList(incoming.state[key],staged.state[key],key))||
      Object.entries(expected[id]).some(([key,value])=>typeof value==='number'?counts[id][key]<value:counts[id][key]!==value);
    results[id]=failed?{error:'Some records did not survive the isolated restore.'}:{error:'',counts:counts[id]};
  }
  return {incoming,results};
}

const importPoints={
  get:id=>importPointRequest('readonly',store=>store.get(id)),
  set:(id,point)=>importPointRequest('readwrite',store=>store.put(point,id)),
  delete:id=>importPointRequest('readwrite',store=>store.delete(id))
};
function importPointRequest(mode,access){
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open('yin-and-yang.import-restore-points',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('points');
    open.onerror=open.onblocked=()=>reject(new Error('Restore point storage is unavailable.'));
    open.onsuccess=()=>{
      const db=open.result;
      const transaction=db.transaction('points',mode);
      const request=access(transaction.objectStore('points'));
      transaction.oncomplete=()=>{db.close();resolve(request.result);};
      transaction.onabort=()=>{db.close();reject(transaction.error);};
    };
  });
}
function importPointInfo(storage){
  try{
    const value=JSON.parse(storage.getItem(IMPORT_POINT_KEY));
    return typeof value?.id==='string'&&Array.isArray(value.sections)&&Number.isFinite(Date.parse(value.at))?value:null;
  }catch{return null;}
}
function changedImportState(before,after){
  const changes=[];
  const compare=(path,previous,next)=>{
    if(comparable(previous)!==comparable(next))changes.push({path,before:previous,after:next});
  };
  for(const key of Object.keys(after)){
    if(key!=='dailyRituals'){compare([key],before[key],after[key]);continue;}
    for(const [day,entries] of Object.entries(after.dailyRituals||{})){
      for(const kind of Object.keys(entries))compare([key,day,kind],before.dailyRituals?.[day]?.[kind],entries[kind]);
    }
  }
  return changes;
}
export async function applyProtectedBackupRestore(storage,current,plan,sections,points=importPoints){
  const previous=importPointInfo(storage);
  const raw=new Map([...plan.writes.keys(),IMPORT_POINT_KEY].map(key=>[key,storage.getItem(key)]));
  const writes=new Map(plan.writes);
  const fields=writes.has(STORAGE_KEY)?changedImportState(current,JSON.parse(writes.get(STORAGE_KEY))):[];
  if(!fields.length)writes.delete(STORAGE_KEY);
  const records=[];
  for(const [key,after] of writes){
    if(key===STORAGE_KEY)continue;
    const before=raw.get(key);
    if(before===after)writes.delete(key);
    else records.push({key,before,after});
  }
  if(!writes.size)return false;
  const point={id:crypto.randomUUID(),at:new Date().toISOString(),sections:[...sections]};
  try{await points.set(point.id,{fields,records});}
  catch{throw new Error('Could not save the pre-import restore point. No sections were restored.');}
  try{
    if([...raw].some(([key,value])=>storage.getItem(key)!==value)){
      throw new Error('Your data changed while creating the restore point. Review the backup preview again.');
    }
    writes.set(IMPORT_POINT_KEY,JSON.stringify(point));
    writeBackupChanges(storage,writes);
  }catch(error){
    try{await points.delete(point.id);}catch{ /* Keep the original error. */ }
    throw error;
  }
  if(previous){
    try{await points.delete(previous.id);}catch{ /* The new point is already active. */ }
  }
  return true;
}
export async function restorePreviousImport(storage,points=importPoints){
  const point=importPointInfo(storage);
  if(!point)throw new Error('No pre-import restore point is available.');
  const saved=await points.get(point.id);
  if(!saved||importPointInfo(storage)?.id!==point.id)throw new Error('The pre-import restore point is no longer available.');
  const {fields,records}=saved;
  const writes=new Map(),remove=[IMPORT_POINT_KEY];
  const conflict=()=>new Error('Data changed in the imported sections. The previous version was not applied.');
  if(fields.length){
    const current=JSON.parse(storage.getItem(STORAGE_KEY));
    for(const {path,before,after} of fields){
      const parent=path.slice(0,-1).reduce((data,key)=>data?.[key],current),key=path.at(-1);
      if(!parent||comparable(parent[key])!==comparable(after))throw conflict();
      if(before===undefined){
        delete parent[key];
        if(path.length===3&&!Object.keys(parent).length)delete current.dailyRituals[path[1]];
      }else parent[key]=before;
    }
    writes.set(STORAGE_KEY,JSON.stringify(current));
  }
  for(const {key,before,after} of records){
    if(storage.getItem(key)!==after)throw conflict();
    if(before===null)remove.push(key);else writes.set(key,before);
  }
  writeBackupChanges(storage,writes,remove);
  try{await points.delete(point.id);}catch{ /* The restored point is already inactive. */ }
}

const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const fieldLabel=field=>field.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,char=>char.toUpperCase());
function conflictValue(value,field){
  if(field==='checkpoints'&&Array.isArray(value))value=value.map(point=>({...point,
    ...(point.photos?.length&&{photos:point.photos.map(photo=>photo.pins?.length?{name:photo.name,pins:photo.pins}:photo.name)})}));
  if(value===undefined)return 'Missing';
  if(value===null||value==='')return 'Empty';
  if(typeof value==='boolean')return value?'Yes':'No';
  return escape(typeof value==='object'?JSON.stringify(value,null,2):value);
}
function backupRecordMarkup(change){
  if(!change.fields)return `<li>${change.action} ${escape(change.title)}</li>`;
  return `<li><details class="backup-conflict"><summary>Replace ${escape(change.title)}</summary>
    <table aria-label="Changed fields"><thead><tr><th scope="col">Field</th><th scope="col">Current</th><th scope="col">Incoming</th></tr></thead>
      <tbody>${change.fields.map(({field,current,incoming})=>`<tr><th scope="row">${escape(fieldLabel(field))}</th>
        <td><pre>${conflictValue(current,field)}</pre></td><td><pre>${conflictValue(incoming,field)}</pre></td></tr>`).join('')}</tbody>
    </table></details></li>`;
}

function previewMarkup(rows,selected,rehearsal){
  return rows.map(row=>{
    const result=rehearsal[row.id];
    return `<section class="backup-preview-section">
    <label><input type="checkbox" name="section" value="${row.id}" ${result.error?'disabled':selected.has(row.id)?'checked':''}><strong>${row.label}</strong>
      <span class="backup-rehearsal-state" data-state="${result.error?'failed':'ready'}">${result.error?'Couldn’t load':'Loaded'}</span></label>
    ${result.error?`<p class="backup-rehearsal-error">${escape(result.error)} This section can’t be selected.</p>`:`
    <dl class="backup-rehearsal-counts">${Object.entries(result.counts).map(([label,count])=>`<div><dt>${escape(label)}</dt><dd>${escape(count)}</dd></div>`).join('')}</dl>
    <p>${row.description}</p>
    ${row.details.length?`<ul>${row.details.map(detail=>`<li>${detail.label} · ${detail.added} added · ${detail.replaced} replaced${detail.unchanged?` · ${detail.unchanged} unchanged`:''}
      ${detail.changes?.length?`<details><summary>Show records</summary><ul>${detail.changes.map(backupRecordMarkup).join('')}
      ${detail.added+detail.replaced>detail.changes.length?'<li>Additional records are included in the counts.</li>':''}</ul></details>`:''}</li>`).join('')}</ul>`:
      '<p>No records in this backup section.</p>'}`}</section>`;
  }).join('');
}

export function installBackup({dialog,storage,getState,getCaptures,notify,automaticBackup,sandbox=false}){
  const copyStatus=(copy,title)=>`<section class="backup-copy-card" data-backup-copy="${copy}" aria-labelledby="backup-${copy}-title">
    <h4 id="backup-${copy}-title">${title}</h4>
    <p data-copy-status role="status"></p>
    <p data-copy-success></p>
    <p class="backup-location" data-copy-path hidden></p>
    <div class="backup-copy-actions" hidden>
      <button type="button" data-copy-retry>Retry</button>
      <button type="button" data-copy-download>Download backup</button>
      <p data-copy-download-result role="status"></p>
    </div>
  </section>`;
  dialog.innerHTML=`<form id="backup-form">
    <header><h2 id="backup-title">Backup and restore</h2><button type="button" data-backup-close aria-label="Close backup and restore">×</button></header>
    <p>Download your tasks, calendar, journal, notes, reading history, crochet projects, and settings in one file.</p>
    <section class="backup-profile" aria-labelledby="backup-profile-title">
      <h3 id="backup-profile-title">Current app profile</h3>
      <p id="backup-profile-kind"></p>
      <p id="backup-profile-location" class="backup-location"></p>
      <h4>Latest recovery copy</h4>
      <div role="status">
        <p id="backup-copy-summary"></p>
        <p id="backup-copy-location" class="backup-location" hidden></p>
      </div>
    </section>
    <p id="backup-result" role="status" hidden></p>
    <section id="backup-previous" class="backup-previous" aria-labelledby="backup-previous-title" hidden>
      <h3 id="backup-previous-title">Before the last import</h3>
      <p id="backup-previous-detail"></p>
      <button type="button" id="restore-previous-backup" aria-controls="backup-rollback" aria-expanded="false">Restore previous version</button>
      <div id="backup-rollback" hidden>
        <p>Restore the affected data and remove records added by this import.</p>
        <button type="button" id="cancel-backup-rollback">Cancel</button>
        <button type="button" id="confirm-backup-rollback" class="workspace-primary">Restore previous version</button>
      </div>
      <p id="backup-rollback-status" role="status" hidden></p>
    </section>
    <section class="automatic-backup-card"><h3>Automatic protection</h3>
      <p>Every five minutes while open, changed data gets a snapshot. Keep the last three automatic snapshots separately from your five manual restore points.</p>
      <div id="automatic-backup-status">${copyStatus('local','Profile backup')}${automaticBackup?.desktop?copyStatus('disk','Windows disk backup'):''}</div>
      <button type="button" id="automatic-backup-now">Back up now</button> <button type="button" id="automatic-backup-folder" hidden>Open backup folder</button>
    </section><button type="button" id="download-backup">Download backup</button>
    <section class="backup-restore" aria-labelledby="restore-points-heading"><h3 id="restore-points-heading">Local restore points</h3>
      <p>Keep up to five snapshots in this profile. Saving another drops the oldest.</p>
      <button type="button" id="save-restore-point" class="workspace-primary">Save restore point</button>
      <ul id="restore-points-list"></ul></section>
    <div class="backup-restore">
      <label for="backup-file">Rehearse a backup restore</label><input type="file" id="backup-file" accept=".json,application/json">
      <p id="backup-status" role="status" hidden></p>
      <fieldset id="backup-preview" hidden><legend>Choose sections to restore</legend>
        <p id="backup-rehearsal-summary"></p>
        <p>Matching records are replaced and new records are added. A recovery point is saved for the affected data before the import.</p>
        <div id="backup-preview-sections"></div></fieldset>
      <button type="submit" id="apply-backup" hidden disabled>Restore selected sections</button>
    </div></form>`;
  const autoStatus=dialog.querySelector('#automatic-backup-status');
  const backupNow=dialog.querySelector('#automatic-backup-now');
  const setText=(element,text)=>{if(element.textContent!==text)element.textContent=text;};
  const formatBackupTime=at=>new Date(at).toLocaleString([],{dateStyle:'medium',timeStyle:'short'});
  const profileKind=dialog.querySelector('#backup-profile-kind'),profileLocation=dialog.querySelector('#backup-profile-location');
  const copySummary=dialog.querySelector('#backup-copy-summary'),copyLocation=dialog.querySelector('#backup-copy-location');
  const desktop=Boolean(automaticBackup?.desktop||location.hostname==='yin-and-yang.local'&&window.chrome?.webview);
  profileKind.textContent=sandbox?(desktop?'Windows app · Admin sandbox':'Browser · Admin sandbox'):desktop?'Windows app profile':'Current browser profile';
  if(sandbox)dialog.querySelector('.automatic-backup-card').hidden=true;
  function updateAutomaticStatus(){
    const value=automaticBackup?.status();
    const latestLocal=automaticBackup?.points()[0]?.snapshot.exportedAt;
    const disk=automaticBackup?.diskPoint();
    for(const row of autoStatus.children){
      const copy=row.dataset.backupCopy,error=value?.[copy+'Error'];
      const pending=value?.[copy+'Pending'],actions=row.querySelector('.backup-copy-actions');
      const retry=row.querySelector('[data-copy-retry]'),last=copy==='local'?latestLocal:disk?.at;
      row.toggleAttribute('data-copy-error',Boolean(error));
      setText(row.querySelector('[data-copy-status]'),pending?'Saving backup…':error||(last?'Backup saved.':value?.[copy]||'Automatic backup unavailable.'));
      setText(row.querySelector('[data-copy-success]'),last?`Last successful backup · ${formatBackupTime(last)}`:'No successful backup found yet.');
      const path=row.querySelector('[data-copy-path]');
      setText(path,copy==='disk'?(disk?.path||''):'');
      path.hidden=!path.textContent;
      if(!error&&actions.contains(document.activeElement))backupNow.focus({preventScroll:true});
      actions.hidden=!error;
      retry.setAttribute('aria-disabled',String(Boolean(pending)));
      setText(retry,pending?'Retrying…':'Retry');
      if(!error)setText(row.querySelector('[data-copy-download-result]'),'');
    }
    renderPoints();
  }
  window.addEventListener('garden-backup-status',updateAutomaticStatus);
  backupNow.onclick=()=>automaticBackup?.run();
  autoStatus.addEventListener('click',event=>{
    const button=event.target.closest('button'),row=button?.closest('[data-backup-copy]');
    if(!row)return;
    if(button.hasAttribute('data-copy-retry')&&button.getAttribute('aria-disabled')!=='true')automaticBackup?.retry(row.dataset.backupCopy);
    if(button.hasAttribute('data-copy-download')){
      const message=downloadBackup()?'Backup download started.':'Could not prepare the backup download.';
      setText(row.querySelector('[data-copy-download-result]'),message);
    }
  });
  const folder=dialog.querySelector('#automatic-backup-folder');folder.hidden=!automaticBackup?.desktop;
  folder.onclick=()=>automaticBackup.openFolder();
  const file=dialog.querySelector('#backup-file');
  const status=dialog.querySelector('#backup-status');
  const apply=dialog.querySelector('#apply-backup');
  const preview=dialog.querySelector('#backup-preview');
  const sectionList=dialog.querySelector('#backup-preview-sections');
  const rehearsalSummary=dialog.querySelector('#backup-rehearsal-summary');
  const pointList=dialog.querySelector('#restore-points-list');
  const previous=dialog.querySelector('#backup-previous'),rollback=dialog.querySelector('#backup-rollback');
  const restorePrevious=dialog.querySelector('#restore-previous-backup'),confirmRollback=dialog.querySelector('#confirm-backup-rollback');
  const result=dialog.querySelector('#backup-result'),rollbackStatus=dialog.querySelector('#backup-rollback-status');
  const resultKey=sandbox?'yin-and-yang.sandbox-restore-result':'yin-and-yang.restore-result';
  let staged,shown,rehearsal,pointsMarkup,revision=0,busy=false;
  const selected=()=>new Set([...sectionList.querySelectorAll('input:checked:not(:disabled)')].map(input=>input.value)
    .filter(id=>rehearsal?.[id]&&!rehearsal[id].error));
  function setBusy(value){
    busy=value;
    dialog.setAttribute('aria-busy',String(value));
    file.disabled=preview.disabled=restorePrevious.disabled=confirmRollback.disabled=value;
    apply.disabled=value||!selected().size;
  }
  function finish(message){
    try{sessionStorage.setItem(resultKey,message);}catch{ /* The recovery point is still accessible in Backups. */ }
    location.reload();
  }
  function showPrevious(){
    const point=importPointInfo(storage);
    previous.hidden=!point;
    if(point){
      const time=new Date(point.at).toLocaleString([],{dateStyle:'medium',timeStyle:'short'});
      dialog.querySelector('#backup-previous-detail').textContent=[time,...point.sections].join(' · ');
    }
    rollback.hidden=rollbackStatus.hidden=true;
    restorePrevious.setAttribute('aria-expanded','false');
  }
  restorePrevious.onclick=()=>{
    rollback.hidden=false;
    restorePrevious.setAttribute('aria-expanded','true');
    confirmRollback.focus();
  };
  dialog.querySelector('#cancel-backup-rollback').onclick=()=>{
    if(busy)return;
    showPrevious();
    restorePrevious.focus();
  };
  confirmRollback.onclick=async()=>{
    if(busy)return;
    rollbackStatus.hidden=true;
    setBusy(true);
    try{
      await restorePreviousImport(storage);
      finish('Previous version restored.');
    }catch(error){
      rollbackStatus.textContent=error.message;
      rollbackStatus.hidden=false;setBusy(false);
    }
  };
  function report(message){
    status.textContent=message;
    status.hidden=!message;
  }
  function clear(){
    revision++;
    staged=null;rehearsal=null;
    file.value='';
    apply.hidden=true;apply.disabled=true;preview.hidden=true;sectionList.replaceChildren();
    report('');
  }
  function renderPoints(){
    const automatic=automaticBackup?.points()||[],manual=loadRestorePoints(storage);
    const disk=automaticBackup?.diskPoint();
    const localProfile=sandbox?'this sandbox':desktop?'this Windows profile':'this browser profile';
    profileLocation.textContent=desktop?automaticBackup?.status().profilePath||'On this device':location.origin;
    const latest=[
      {at:disk?.at,label:'Windows disk backup',where:disk?.path||'Windows backup folder'},
      {at:automatic[0]?.snapshot.exportedAt,label:'Automatic restore point',where:'IndexedDB in '+localProfile},
      {at:manual[0]?.snapshot.exportedAt,label:'Manual restore point',where:'Local storage in '+localProfile}
    ].filter(copy=>Number.isFinite(Date.parse(copy.at))).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0];
    const summary=latest?`${latest.label} · ${formatBackupTime(latest.at)}`:'No recovery copy found yet.';
    if(copySummary.textContent!==summary)copySummary.textContent=summary;
    if(copyLocation.textContent!==(latest?.where||''))copyLocation.textContent=latest?.where||'';
    copyLocation.hidden=!latest;
    const markup=[...automatic.map(p=>({...p,automatic:true})),...manual].map(point=>{
      const date=new Date(point.snapshot.exportedAt).toLocaleString([],{dateStyle:'medium',timeStyle:'medium'});
      return `<li><button type="button" data-restore-point="${escape(point.id)}">${point.automatic?'Automatic · ':'Manual · '}${escape(date)}</button></li>`;
    }).join('')||'<li>No restore points saved yet.</li>';
    if(markup!==pointsMarkup){pointList.innerHTML=markup;pointsMarkup=markup;}
  }
  function stage({incoming,results},label){
    staged=incoming;rehearsal=results;
    shown=planBackupRestore(storage,getState(),staged,new Set()).preview;
    sectionList.innerHTML=previewMarkup(shown,new Set(),rehearsal);
    const ready=Object.values(results).filter(item=>!item.error).length;
    const date=new Date(incoming.exportedAt);
    const source=Number.isFinite(+date)?`${label} from ${formatBackupTime(+date)}.`:`${label} checked.`;
    report(`${source} Rehearsal complete. ${ready} of ${shown.length} sections loaded.`);
    rehearsalSummary.textContent='These sections were checked in a temporary profile. Choose what to import into your current profile.';
    preview.hidden=false;apply.hidden=!ready;apply.disabled=true;
  }
  dialog.querySelector('#save-restore-point').addEventListener('click',()=>{
    try{
      saveRestorePoint(storage,createBackup(getState(),storage,getCaptures()));
      renderPoints();report('Restore point saved.');
    }catch{report('Could not save a restore point. Existing restore points are still available.');}
  });
  pointList.addEventListener('click',event=>{
    const button=event.target.closest('[data-restore-point]');
    if(!button)return;
    clear();
    const point=[...(automaticBackup?.points()||[]),...loadRestorePoints(storage)].find(item=>item.id===button.dataset.restorePoint);
    if(!point){report('That restore point is no longer available.');renderPoints();return;}
    try{stage(rehearseBackup(JSON.stringify(point.snapshot)),'Restore point');preview.querySelector('input:enabled')?.focus();}
    catch(error){report(error.message);}
  });
  file.addEventListener('change',async()=>{
    const request=++revision, chosen=file.files[0];
    staged=null;rehearsal=null;
    apply.hidden=true;apply.disabled=true;preview.hidden=true;sectionList.replaceChildren();
    if(!chosen){report('');return;}
    report('Rehearsing restore…');
    try{
      const text=await chosen.text();
      if(request!==revision||!dialog.open)return;
      stage(rehearseBackup(text),'Backup');
    }catch(error){if(request===revision)report(error.message);}
  });
  sectionList.addEventListener('change',()=>{apply.disabled=!selected().size;});
  function downloadBackup(){
    try{
      const backup=createBackup(getState(),storage,getCaptures());
      const file=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});
      const url=URL.createObjectURL(file);
      const link=document.createElement('a');
      link.href=url;
      link.download=`yin-and-yang-${sandbox?'sandbox-':''}backup-${backup.exportedAt.slice(0,10)}.json`;
      dialog.append(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
      return true;
    }catch{return false;}
  }
  dialog.querySelector('#download-backup').addEventListener('click',()=>{
    notify(downloadBackup()?'Backup download started.':'Could not prepare the backup download.');
  });
  dialog.querySelector('[data-backup-close]').addEventListener('click',()=>{if(!busy)dialog.close();});
  dialog.addEventListener('cancel',event=>{if(busy)event.preventDefault();});
  dialog.addEventListener('submit',async event=>{
    event.preventDefault();
    const choices=selected();
    if(busy||!staged||!choices.size)return;
    try{
      const current=getState(),plan=planBackupRestore(storage,current,staged,choices);
      const chosen=rows=>rows.filter(row=>choices.has(row.id));
      if(comparable(chosen(shown))!==comparable(chosen(plan.preview))){
        shown=plan.preview;sectionList.innerHTML=previewMarkup(shown,choices,rehearsal);
        report('Your data changed after the preview. Review the updated comparisons before restoring.');return;
      }
      setBusy(true);
      report('Saving a pre-import restore point…');
      if(await applyProtectedBackupRestore(storage,current,plan,chosen(plan.preview).map(row=>row.label))){
        finish('Import complete. Your previous version is saved.');return;
      }
      report('The selected sections already match this backup.');
    }
    catch(error){report(error.message);}
    setBusy(false);
  });
  dialog.addEventListener('close',clear);
  function open(message=''){
    clear();updateAutomaticStatus();showPrevious();
    automaticBackup?.refresh();
    result.textContent=message;result.hidden=!message;
    dialog.showModal();
    if(message&&!previous.hidden)restorePrevious.focus({preventScroll:true});
  }
  queueMicrotask(()=>{
    let message;
    try{message=sessionStorage.getItem(resultKey);if(message)sessionStorage.removeItem(resultKey);}
    catch{ /* Reopening the dialog is optional. */ }
    if(message)open(message);
  });
  return {open};
}
