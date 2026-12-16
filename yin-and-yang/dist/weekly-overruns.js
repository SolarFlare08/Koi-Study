import {shiftDay,weekDays} from './calendar.js';
import {dayKey,overrunReasons} from './state.js';
import {replaySessions} from './focus-replay.js';

const minute=60_000;
const taskTypes=[
  ['Exam prep',/\b(?:exam prep|practice (?:test|exam|quiz)|test prep|mock exam|study for|quiz prep)\b/i],
  ['Reading',/\b(?:read(?:ing)?|annotat\w*|chapters?)\b/i],
  ['Problem sets',/\b(?:problem[ -]sets?|homework|worksheets?|exercises?|problems?)\b/i],
  ['Writing',/\b(?:writ(?:e|ing)|essays?|draft(?:ing)?|reports?|paper)\b/i],
  ['Lab & project work',/\b(?:lab(?:oratory)?|projects?|coding|implement(?:ation)?|debug(?:ging)?)\b/i],
  ['Admin',/\b(?:e-?mail|forms?|appointments?|admin|applications?)\b/i]
];
const setupReason=/\b(?:set[ -]?up|setting up|install(?:ing|ation)?|configur(?:e|ing|ation))\b/i;
const interruptReason=/\b(?:interrupt\w*|distract\w*|phone call|doorbell|got called)\b/i;

function workType(event,task){
  const labels=(Array.isArray(event.labels)?event.labels:task?.labels||[]).filter(label=>typeof label==='string'&&label.trim());
  const recognized=text=>taskTypes.find(([,pattern])=>pattern.test(text))?.[0];
  const type=labels.map(recognized).find(Boolean)||recognized(event.text)||labels[0]?.trim()||'Other tasks';
  return {key:type.toLowerCase(),label:type};
}

function completionOccurrence(event){
  const day=event.id.slice(event.taskId.length+1);
  return event.id.startsWith(event.taskId+':')&&/^\d{4}-\d{2}-\d{2}$/.test(day)?day:'';
}

function taskSpans(history,now,taskIds){
  const byTask=new Map();
  function add(session,taskId,start,end,kind){
    if(!taskId||end<=start)return;
    const link=taskId===session.taskId?session.calendarBlock:null;
    const occurrence=link?.taskDay||link?.occurrence||'';
    if(!byTask.has(taskId))byTask.set(taskId,[]);
    byTask.get(taskId).push({start,end,kind,occurrence,id:session.id});
  }
  const relevant=history.filter(session=>session.mode==='focus'&&session.finishedAt<=now&&
    (taskIds.has(session.taskId)||session.replay?.some(event=>taskIds.has(event.taskId))));
  for(const session of replaySessions(relevant,null,now)){
    for(const segment of session.segments){
      add(session,segment.taskId,segment.at,Math.min(segment.end,session.finishedAt),
        session.setup===true&&segment.taskId===session.taskId?'setupFocus':'focus');
    }
    let pause;
    for(const event of session.events){
      if(event.action==='pause')pause=event;
      else if(event.action==='resume'&&pause){
        if(pause.taskId===event.taskId){
          const note=pause.note||'';
          add(session,pause.taskId,pause.at,Math.min(event.at,session.finishedAt),
            setupReason.test(note)?'setupPause':interruptReason.test(note)?'interrupt':'pause');
        }
        pause=null;
      }else if(['start','park','finish','early','skip'].includes(event.action))pause=null;
    }
  }
  for(const spans of byTask.values())spans.sort((a,b)=>a.start-b.start);
  return byTask;
}

function measuredWork(state,from,through,now){
  const tasks=new Map(state.tasks.map(task=>[task.id,task]));
  const eventsByTask=new Map(),work=[];
  for(const event of state.taskActivity){
    if(event.at>through)continue;
    if(!eventsByTask.has(event.taskId))eventsByTask.set(event.taskId,[]);
    eventsByTask.get(event.taskId).push(event);
  }
  const relevant=new Set([...eventsByTask].filter(([,events])=>events.some(event=>event.at>=from&&event.estimate>0))
    .map(([id])=>id));
  if(!relevant.size)return work;
  const byTask=taskSpans(state.history,now,relevant);
  for(const [taskId,events] of eventsByTask){
    if(!relevant.has(taskId))continue;
    const spans=byTask.get(taskId)||[];
    const recurring=events.some(event=>completionOccurrence(event)),calendar=new Map(),unlinked=[];
    // Explicitly linked work belongs to its occurrence, even if another was completed first.
    for(const span of spans){
      if(span.occurrence&&recurring){
        if(!calendar.has(span.occurrence))calendar.set(span.occurrence,[]);
        calendar.get(span.occurrence).push(span);
      }else unlinked.push(span);
    }
    let index=0,previous=-Infinity;
    for(const event of events.sort((a,b)=>a.at-b.at)){
      const start=previous;
      previous=event.at;
      if(event.at<from||!Number.isFinite(event.estimate)||event.estimate<=0)continue;
      const totals={focus:0,setupFocus:0,pause:0,setupPause:0,interrupt:0},sessions=new Set();
      function measure(span,after){
        const duration=Math.min(span.end,event.at)-Math.max(span.start,after);
        if(duration<=0)return;
        totals[span.kind]+=duration;
        sessions.add(span.id);
      }
      while(index<unlinked.length&&unlinked[index].end<=start)index++;
      for(let next=index;next<unlinked.length&&unlinked[next].start<event.at;next++)measure(unlinked[next],start);
      for(const span of calendar.get(completionOccurrence(event))||[])measure(span,-Infinity);
      const focus=totals.focus+totals.setupFocus,paused=totals.pause+totals.setupPause+totals.interrupt;
      if(!focus)continue;
      const estimate=event.estimate*minute;
      work.push({event,type:workType(event,tasks.get(taskId)),estimate,focus,paused,
        setupFocus:totals.setupFocus,setupPause:totals.setupPause,interrupt:totals.interrupt,
        focusOver:focus-estimate,elapsedOver:focus+paused-estimate,sessions:[...sessions]});
    }
  }
  return work;
}

export function weeklyOverruns(state,week,now=new Date()){
  const days=weekDays(week),first=shiftDay(days[0],-21),last=days[6],through=Math.min(+now,+shiftDay(last,1)-1);
  const groups=new Map();
  const reasons={scope:0,underestimated:0,unclassified:0};
  for(const sample of measuredWork(state,+first,through,+now)){
    const {key,label}=sample.type;
    if(!groups.has(key))groups.set(key,{key,label,samples:0,estimateSamples:0,cases:[],focusOver:0,workOver:0,pauseOnly:0,setup:0,interrupt:0,paused:0});
    const group=groups.get(key);
    const reason=Object.hasOwn(overrunReasons,sample.event.overrunReason)?sample.event.overrunReason:'unclassified';
    group.samples++;
    if(reason!=='scope')group.estimateSamples++;
    if(sample.elapsedOver<minute)continue;
    group.cases.push({...sample,reason});
    reasons[reason]++;
    if(reason!=='scope'){
      group.focusOver+=Number(sample.focusOver>=minute);
      group.workOver+=Number(sample.focusOver-sample.setupFocus>=minute);
    }
    group.pauseOnly+=Number(sample.focusOver<minute);
    group.setup+=Number(sample.setupFocus+sample.setupPause>0);
    group.interrupt+=Number(sample.interrupt>0);
    group.paused+=Number(sample.paused>0);
  }
  const rows=[...groups.values()].filter(group=>group.cases.length);
  for(const row of rows){
    row.cases.sort((a,b)=>b.event.at-a.event.at);
    row.typicalFocusOver=row.workOver>=2&&row.workOver*2>row.estimateSamples;
  }
  rows.sort((a,b)=>b.cases.length-a.cases.length||b.focusOver-a.focusOver||a.label.localeCompare(b.label));
  return {first:dayKey(first),last:dayKey(last),samples:[...groups.values()].reduce((sum,group)=>sum+group.samples,0),groups:rows,reasons};
}
