import {dayKey,taskAlmostFinished,taskColorAttributes,taskDroppedOn,taskOccursOn,taskPriority,taskStatus,taskType,taskTypeDefinition} from './state.js';
import {openFocusBlock, scheduledTaskTime, shiftDay, timeValue, weekDays} from './calendar.js';
import {taskReference} from './focus-reference.js';
import {rubricPoints} from './rubric.js';
import {handoffLink} from './session-handoff.js';

export function almostFinishedBadge(task,day,compact=false){
  if(!taskAlmostFinished(task,day))return '';
  return compact?'<span class="task-almost-finished-mark" aria-hidden="true">◕</span>':
    '<span class="task-almost-finished-badge"><span aria-hidden="true">◕</span> Almost finished</span>';
}

export function taskTypeBadge(task,catalog){
  const type=taskTypeDefinition(task.type,catalog);
  const label=type?.label.replace(/[&<>]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[char]));
  return type?`<span class="task-type-badge" ${taskColorAttributes(type.color)}>${label}</span>`:'';
}

const weekdays = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
const relativeDates={today:0,tomorrow:1,'next week':7};
export const plannerDateWords=[...Object.keys(relativeDates),...weekdays];

export function plannerDate(value, now = new Date()) {
  const word = value.trim().toLowerCase();
  if (Object.hasOwn(relativeDates,word)) return dayKey(shiftDay(now,relativeDates[word]));
  const weekday = weekdays.indexOf(word);
  if (weekday >= 0) return dayKey(shiftDay(now,(weekday-now.getDay()+7)%7||7));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(word)) return '';
  return dayKey(new Date(`${word}T00:00:00`)) === word ? word : '';
}

export function nextTaskDate(task, start = new Date(), includeDone = false) {
  if(task.skipped||taskDroppedOn(task,dayKey(start)))return '';
  if (!task.repeat || task.repeat === 'none'){
    const day=task.date||task.deadline||'';
    return taskDroppedOn(task,day)?'':day;
  }
  if (!task.date) return '';
  const first = new Date(`${task.date}T00:00:00`);
  const from = first > start ? first : start;
  for (let offset = 0; offset <= 366; offset++) {
    const date = shiftDay(from,offset);
    if(taskDroppedOn(task,dayKey(date)))break;
    if (taskOccursOn(task,date) && (includeDone || taskStatus(task,date) !== 'done')) return dayKey(date);
  }
  return '';
}

export function overdueTaskDate(task, now = new Date()) {
  if (task.repeat !== 'none' || task.done) return '';
  const due = nextTaskDate(task,now);
  return due < dayKey(now) ? due : '';
}

export function taskCompletionDate(task, preferred){
  if(task.skipped||taskDroppedOn(task,dayKey(preferred)))return null;
  if(!task.repeat||task.repeat==='none'||taskOccursOn(task,preferred))return preferred;
  const next=nextTaskDate(task,preferred,true);
  return next?new Date(next+'T12:00:00'):null;
}

export function focusPlanWork(tasks,queue,blocks,date){
  const today=dayKey(date), ready=new Set(queue.map(task=>task.id));
  const todayBookings=new Map(), items=new Map();
  for(const block of blocks){
    if(block.task&&openFocusBlock(block)&&!todayBookings.has(block.task.id))todayBookings.set(block.task.id,block.start);
  }
  const unscheduled=[], overdue=[], other=[];
  for(const task of tasks){
    if(task.skipped||taskDroppedOn(task,today))continue;
    if(!ready.has(task.id)&&taskStatus(task,date)==='done')continue;
    const next=nextTaskDate(task,date);
    const due=[overdueTaskDate(task,date),task.deadline<today?task.deadline:''].filter(Boolean).sort()[0];
    const scheduledDays=(task.blocks||[]).filter(block=>block.date>=today&&!task.excludedDays?.includes(block.taskDay)
      &&openFocusBlock({task,occurrence:block.date,taskDay:block.taskDay||block.date})).map(block=>block.date);
    if(next>=today&&scheduledTaskTime(task,next))scheduledDays.push(next);
    if(todayBookings.has(task.id))scheduledDays.push(today);
    const booked=scheduledDays.sort()[0];
    const entry={task,due,booked,next,todayStart:todayBookings.get(task.id),ready:ready.has(task.id)};
    items.set(task.id,entry);
    if(due)overdue.push(entry);
    if(!booked)unscheduled.push(entry);
    if(!entry.ready)other.push(entry);
  }
  overdue.sort((a,b)=>a.due.localeCompare(b.due));
  unscheduled.sort((a,b)=>taskPriority(a.task)-taskPriority(b.task));
  return {order:queue.map(task=>items.get(task.id)),unscheduled,overdue,other};
}

export function cleanTaskCopy(task,{title,subtasks,labels,references},newId=()=>crypto.randomUUID()){
  const id=newId(),priorityLevel=taskPriority(task);
  const reference=references&&taskReference(task.reference);
  const checklist=subtasks?(task.subtasks||[]).map(item=>{
    const points=rubricPoints(item.points);
    return {id:newId(),text:item.text,done:false,...(points===null?{}:{points})};
  }):[];
  return {
    id,text:title.trim(),description:task.description||'',projectId:task.projectId||'',sectionId:task.sectionId||'',
    estimate:task.estimate??null,cautiousEstimate:task.cautiousEstimate??null,minimumUsefulMinutes:task.minimumUsefulMinutes??null,
    energy:task.energy||'',priority:priorityLevel!==4,priorityLevel,optional:task.optional===true,optionalCutoff:task.optionalCutoff||'',calendarColor:task.calendarColor||'',type:taskType(task.type),
    labels:labels?[...(task.labels||[])]:[],subtasks:checklist,
    ...(reference?{reference}:{}),
    ...(references&&task.journalEntryIds?.length?{journalEntryIds:[...task.journalEntryIds]}:{}),
    resumeResource:references?handoffLink(task.resumeResource):'',resumeNote:'',resumeLocation:'',
    done:false,completedOn:'',completions:[],comments:[],prerequisiteIds:[],
    date:'',time:'',deadline:'',repeat:'none',blocks:[]
  };
}

const titleWords=value=>value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];
const smallWords=new Set(['a','an','the','my','to','of','for','and']);

function closeTitleWord(left,right){
  if(left===right)return true;
  if(Math.min(left.length,right.length)<5||Math.abs(left.length-right.length)>1||/\p{N}/u.test(left+right))return false;
  const [short,long]=left.length<=right.length?[left,right]:[right,left];
  let index=0;
  while(short[index]===long[index])index++;
  if(short.length!==long.length)return short.slice(index)===long.slice(index+1);
  return short.slice(index+1)===long.slice(index+1)||
    short[index]===long[index+1]&&short[index+1]===long[index]&&short.slice(index+2)===long.slice(index+2);
}

export function likelyTaskMatches(tasks,{text,projectId='',contextTaskId},limit=3){
  const title=titleWords(text||'').join(' ');
  if(!title)return [];
  const words=[...new Set(titleWords(text).filter(word=>!smallWords.has(word)))];
  const numbers=items=>items.filter(word=>/\p{N}/u.test(word)).sort().join('|');
  const identifiers=numbers(words);
  return tasks.flatMap(task=>{
    if(task.done||(task.projectId||'')!==projectId)return [];
    if(task.id===contextTaskId)return [{task,score:3}];
    const candidate=titleWords(task.text);
    if(candidate.join(' ')===title)return [{task,score:2}];
    const terms=[...new Set(candidate.filter(word=>!smallWords.has(word)))];
    if(words.length<2||terms.length<2||numbers(terms)!==identifiers)return [];
    const unused=new Set(terms),unmatched=[];
    let shared=0;
    for(const word of words){
      if(unused.delete(word))shared++;
      else unmatched.push(word);
    }
    for(const word of unmatched){
      const match=[...unused].find(term=>closeTitleWord(word,term));
      if(match){unused.delete(match);shared++;}
    }
    const score=shared/Math.max(words.length,terms.length);
    return shared>=2&&score>=.75?[{task,score}]:[];
  }).sort((a,b)=>b.score-a.score||taskPriority(a.task)-taskPriority(b.task)).slice(0,limit).map(({task})=>task);
}

export function taskTitleShorthand(input,description=''){
  let important=false;
  const notes=[];
  const text=input.trim().replace(/(?<![\\*])\*{3}(?!\*)([^\r\n]+?)(?<![\\*])\*{3}(?!\*)/g,(match,note)=>{
    if(!note.trim())return match;
    notes.push(note.trim());
    return ' ';
  }).replace(/(?<![\\*])\*{2}(?!\*)([^\r\n]+?)(?<![\\*])\*{2}(?!\*)/g,(match,title)=>{
    if(!title.trim())return match;
    important=true;
    return title.trim();
  }).trim().replace(/^\*{2}(?=\s|$)/,()=>{
    important=true;
    return '';
  }).trim();
  return {
    text:notes.length?text.replace(/[^\S\r\n]{2,}/g,' '):text,
    important,
    description:[description.trim(),...notes].filter(Boolean).join('\n\n')
  };
}

export function quickTask(input, defaults = {}, projects = [], now = new Date()) {
  let date = defaults.date || '', time = '', estimate = null, repeat = 'none', repeatEvery = 2;
  let projectId = defaults.projectId || '', sectionId = defaults.sectionId || '', priorityLevel = 4, deadline = '';
  const labels = [];
  const shorthand=taskTitleShorthand(input,defaults.description);
  let title = shorthand.text.replace(/(?:^|\s)([#%@])(?:"([^"]+)"|([^\s]+))/g,(match,kind,quoted,plain)=>{
    const name = quoted || plain;
    if (kind !== '#') { if (name.length <= 40) labels.push(name); return ' '; }
    const project = projects.find(item=>!item.archived && item.name.toLowerCase() === name.toLowerCase());
    if (!project) return match;
    if (projectId !== project.id) sectionId = '';
    projectId = project.id;
    return ' ';
  }).replace(/(?:^|\s)p([1-4])(?=\s|$)/gi,(_,value)=>{priorityLevel=Number(value);return ' ';})
    .replace(/\{([^{}]+)\}/g,(match,value)=>{
      const parsed = plannerDate(value,now);
      if (!parsed) return match;
      deadline = parsed;
      return ' ';
    }).trim();
  const duration = title.match(/\s+for\s+(\d{1,4})\s*(m|min|minutes|h|hours)$/i);
  if (duration) {
    const minutes = Number(duration[1])*(duration[2].toLowerCase().startsWith('h')?60:1);
    if (minutes > 0 && minutes <= 1440) { estimate=minutes; title=title.slice(0,duration.index); }
  }
  const clock = title.match(/\s+at\s+(\d{1,2})(?::([0-5]\d))?\s*(am|pm)?$/i);
  if (clock) {
    const hour = Number(clock[1]), period = clock[3]?.toLowerCase();
    if (period ? hour>=1&&hour<=12 : hour<=23) {
      time=timeValue((period?hour%12+(period==='pm'?12:0):hour)*60+Number(clock[2]||0));
      title=title.slice(0,clock.index);
    }
  }
  const recurring = title.match(/\s+every\s+(day|weekday|week|month|year|\d{1,3} days|sunday|monday|tuesday|wednesday|thursday|friday|saturday)$/i);
  if (recurring) {
    const value=recurring[1].toLowerCase();
    const interval=Number.parseInt(value,10);
    if (!Number.isFinite(interval)||interval>=2&&interval<=365) {
      const named={day:'daily',weekday:'weekdays',week:'weekly',month:'monthly',year:'yearly'};
      repeat=named[value]||(interval?'interval':'weekly');
      repeatEvery=interval||2;
      const weekday=weekdays.indexOf(value);
      const offset=weekday<0?0:(weekday-now.getDay()+7)%7;
      date=weekday>=0?dayKey(shiftDay(now,offset)):date||dayKey(now);
      title=title.slice(0,recurring.index);
    }
  } else {
    const schedule=title.match(/\s+(today|tomorrow|next week|\d{4}-\d{2}-\d{2}|sunday|monday|tuesday|wednesday|thursday|friday|saturday)$/i);
    const parsed=schedule&&plannerDate(schedule[1],now);
    if (parsed) { date=parsed; title=title.slice(0,schedule.index); }
  }
  if (time&&!date) date=dayKey(now);
  const text=title.trim().replace(/\s{2,}/g,' ').slice(0,160);
  if (!text) return null;
  if(shorthand.important)priorityLevel=1;
  return {id:crypto.randomUUID(),text,done:false,description:shorthand.description,date,time,estimate,repeat,repeatEvery,projectId,sectionId,
    priority:priorityLevel!==4,priorityLevel,deadline,labels:[...new Set(labels)],blocks:[]};
}

export function matchesPlannerQuery(task, query, projects, now = new Date()) {
  const today=dayKey(now), date=nextTaskDate(task,now), project=projects.find(item=>item.id===task.projectId);
  const match = token => {
    const value=token.toLowerCase().replace(/"/g,'');
    if (value.startsWith('!')) return !match(value.slice(1));
    if (value.startsWith('#')) return (project?.name||'Inbox').toLowerCase()===value.slice(1);
    if (/^[@%]/.test(value)) return task.labels?.some(label=>label.toLowerCase()===value.slice(1));
    if (/^p[1-4]$/.test(value)) return taskPriority(task)===Number(value[1]);
    if (value==='overdue') return Boolean(date&&date<today&&taskStatus(task,now)!=='done');
    if (value==='completed') return taskStatus(task,now)==='done';
    if (value==='almost-finished'||value==='almost finished') return taskAlmostFinished(task,date||today);
    if (value==='undated') return !date;
    if (value==='recurring') return Boolean(task.repeat&&task.repeat!=='none');
    const estimate=value.match(/^estimate<=(\d+)$/);
    if(estimate)return Number.isInteger(task.estimate)&&task.estimate>0&&task.estimate<=Number(estimate[1]);
    if(value==='due-this-week'){
      const week=weekDays(now),due=task.deadline||date;
      return Boolean(due&&due>=dayKey(week[0])&&due<=dayKey(week.at(-1)));
    }
    const day=plannerDate(value,now);
    if (day) return date===day;
    return `${task.text} ${task.description||''} ${task.labels?.join(' ')||''}`.toLowerCase().includes(value);
  };
  return query.split('|').some(group=>(group.match(/(?:[^\s&"]+|"[^"]*")+/g)||[]).every(match));
}

function readCsv(text) {
  const rows=[];
  let row=[], value='', quoted=false;
  for (let index=0;index<text.length;index++) {
    const char=text[index];
    if (char==='"') {
      if (quoted&&text[index+1]==='"') { value+='"'; index++; }
      else if (quoted||value==='') quoted=!quoted;
      else value+=char;
    } else if (!quoted&&(char===','||char==='\n'||char==='\r')) {
      row.push(value); value='';
      if (char!==',') {
        if (char==='\r'&&text[index+1]==='\n') index++;
        rows.push(row); row=[];
      }
    } else value+=char;
  }
  if (quoted) throw new Error('A quoted field is incomplete.');
  if (row.length||value) rows.push([...row,value]);
  return rows;
}

export function importTodoistProject(csv, name, now=new Date()) {
  const [header=[],...rows]=readCsv(csv.replace(/^\uFEFF/,''));
  const columns=header.map(value=>value.trim().toUpperCase());
  if (!columns.includes('TYPE')||!columns.includes('CONTENT')) throw new Error('Choose a Todoist project CSV with TYPE and CONTENT columns.');
  const project={id:crypto.randomUUID(),name,color:'#d94b49',favorite:false,archived:false,sections:[]};
  const tasks=[];
  let sectionId='', parent=null, unmappedDates=0;
  for (const row of rows) {
    const field=key=>String(row[columns.indexOf(key)]||'').trim();
    const type=field('TYPE'), content=field('CONTENT');
    if (!content) continue;
    if (type==='section') {
      const section={id:crypto.randomUUID(),name:content.slice(0,80)};
      project.sections.push(section); sectionId=section.id; parent=null;
    } else if (type==='note'&&parent) {
      parent.comments.push({id:crypto.randomUUID(),text:content.slice(0,2000),at:now.getTime()});
    } else if (type==='task'&&Number(field('INDENT'))>1&&parent) {
      parent.subtasks.push({id:crypto.randomUUID(),text:content.slice(0,160),done:false});
    } else if (type==='task') {
      const labels=[];
      const text=content.replace(/\s+[@%]([^\s]+)/g,(_,label)=>{labels.push(label.slice(0,40));return '';}).trim().slice(0,160);
      const dateSource=field('DATE');
      const schedule=quickTask(`Schedule ${dateSource.replace(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})(?::\d{2})?$/, '$1 at $2')}`,{},[],now);
      const parsedDeadline=plannerDate(field('DEADLINE'),now);
      const notes=[field('DESCRIPTION')];
      if (dateSource&&!schedule?.date) { notes.push(`Imported schedule: ${dateSource}`); unmappedDates++; }
      if (field('DEADLINE')&&!parsedDeadline) notes.push(`Imported deadline: ${field('DEADLINE')}`);
      const priority=Number(field('PRIORITY')), priorityLevel=[1,2,3,4].includes(priority)?priority:4;
      const minutes=Number(field('DURATION'))*(field('DURATION_UNIT').toLowerCase().startsWith('hour')?60:1);
      parent={id:crypto.randomUUID(),text,done:false,description:notes.filter(Boolean).join('\n\n').slice(0,2000),projectId:project.id,sectionId,
        date:schedule?.date||'',time:schedule?.time||'',repeat:schedule?.repeat||'none',repeatEvery:schedule?.repeatEvery||2,
        priorityLevel,priority:priorityLevel!==4,deadline:parsedDeadline,estimate:Number.isInteger(minutes)&&minutes>0&&minutes<=1440?minutes:null,
        labels:[...new Set(labels)],subtasks:[],comments:[],blocks:[]};
      tasks.push(parent);
    }
  }
  if (!tasks.length) throw new Error('This file contains no tasks.');
  return {project,tasks,unmappedDates};
}
