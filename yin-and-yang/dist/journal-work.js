import {replaySessions} from './focus-replay.js';
import {validReadingDay} from './reading-progress.js';
import {sessionHandoff,sessionTaskHandoffs} from './session-handoff.js';

export function journalWorkSessions(history,day){
  if(!validReadingDay(day))return [];
  const date=new Date(day+'T00:00:00');
  const start=+date,end=+new Date(date.getFullYear(),date.getMonth(),date.getDate()+1);
  const results=[];
  for(const session of replaySessions(history.filter(item=>item.finishedAt>=start))){
    let startedAt=Infinity,duration=0;
    const titles=new Set(),tasks=new Map();
    for(const segment of session.segments){
      const from=Math.max(start,segment.at),to=Math.min(end,segment.end);
      if(to<=from)continue;
      startedAt=Math.min(startedAt,from);
      duration+=to-from;
      const title=segment.title||'Unassigned focus';
      titles.add(title);
      if(segment.taskId)tasks.set(segment.taskId,title);
      if(segment.pairedTask){
        tasks.set(segment.pairedTask.id,segment.pairedTask.title);
        titles.add(segment.pairedTask.title);
      }
    }
    if(!duration)continue;
    const handoffs=sessionTaskHandoffs(session).filter(item=>tasks.has(item.taskId))
      .map(item=>({...item,title:tasks.get(item.taskId)}));
    const starting=sessionHandoff(session.startHandoff);
    if(starting&&tasks.has(session.taskId)&&!handoffs.some(item=>item.taskId===session.taskId)){
      handoffs.push({taskId:session.taskId,title:tasks.get(session.taskId),handoff:starting,starting:true});
    }
    results.push({id:session.id,title:[...titles].join(' + '),startedAt,duration,handoffs,estimated:session.estimated});
  }
  return results.sort((a,b)=>b.startedAt-a.startedAt);
}

export function journalWorkDuration(milliseconds){
  const seconds=Math.round(milliseconds/1000);
  if(seconds===0)return 'Under 1 sec';
  const parts=[];
  if(seconds>=3600)parts.push(`${Math.floor(seconds/3600)} hr`);
  if(seconds%3600>=60)parts.push(`${Math.floor(seconds%3600/60)} min`);
  if(seconds%60)parts.push(`${seconds%60} sec`);
  return parts.join(' ');
}

export function journalWorkReflection(session){
  const parts=[`Work session: ${session.title}`,
    `Time worked: ${journalWorkDuration(session.duration)}${session.estimated?' (estimated)':''}`];
  for(const {title,handoff,starting} of session.handoffs){
    const details=[handoff.resumeLocation&&`Stopping point: ${handoff.resumeLocation}`,
      handoff.resumeNote&&`Next step: ${handoff.resumeNote}`,handoff.resumeResource&&`Resource: ${handoff.resumeResource}`].filter(Boolean);
    parts.push(`${starting?'Starting handoff':'Handoff'} for ${title}:\n${details.join('\n')}`);
  }
  return parts.join('\n\n')+'\n\nWhat moved forward?\n\nWhere will I pick up next?\n';
}
