const minuteMs=60000;
const validTime=value=>Number.isFinite(value)&&Math.abs(value)<=8.64e15;
const validId=value=>typeof value==='string'&&value.length>0&&value.length<=2000;

export function loadActualTimeTrims(items){
  if(!Array.isArray(items))return [];
  return [...new Map(items.filter(item=>validId(item?.id)&&validTime(item.from)&&validTime(item.to)&&item.to>item.from)
    .map(({id,from,to})=>[id,{id,from,to}])).values()];
}

export function loadIntentionalActualOverlaps(items){
  return Array.isArray(items)?[...new Set(items.filter(validId))]:[];
}

export function actualDayEntries(blocks,date,trims=[]){
  const first=new Date(date.getFullYear(),date.getMonth(),date.getDate());
  const last=+new Date(first.getFullYear(),first.getMonth(),first.getDate()+1);
  const corrections=new Map(trims.map(trim=>[trim.id,trim]));
  const clockMinute=at=>{
    if(at===last)return 1440;
    const value=new Date(at);
    return value.getHours()*60+value.getMinutes()+value.getSeconds()/60;
  };
  const stamp=minute=>{
    const value=new Date(first);value.setMinutes(minute);
    return +value;
  };
  return blocks.flatMap(block=>{
    let kind,key,from,to,title,live=false;
    if(block.segment){
      const {session,segment,index}=block;
      kind=session.mode==='break'?'break':'focus';
      key=[session.id,index];from=segment.at;to=segment.end;live=Boolean(session.live);
      title=kind==='break'?'Break':[segment.title||session.taskTitle||'Unassigned focus',segment.pairedTask?.title].filter(Boolean).join(' + ');
    }else if(block.attendance){
      kind='attendance';
      ({id:key,start:from,end:to,title}=block.attendance);
    }else if(block.crochetSession){
      kind='crochet';
      ({id:key,from,to,title}=block.crochetSession);
    }else if(block.activity){
      kind='activity';key=block.activity.id;title=block.activity.title;
      from=stamp(block.activity.start);to=stamp(block.activity.end);
    }
    if(!validTime(from)||!validTime(to))return [];
    from=Math.max(+first,from);to=Math.min(last,to);
    if(to<=from)return [];
    const id=JSON.stringify([+first,kind,key,from,to]),trim=corrections.get(id);
    const adjusted=trim&&trim.from>=from&&trim.to<=to;
    const entry={id,kind,title,live,originalFrom:from,originalTo:to,
      from:adjusted?trim.from:from,to:adjusted?trim.to:to};
    const start=adjusted?Math.floor(clockMinute(entry.from)):block.start;
    const end=adjusted?Math.max(start+1,Math.ceil(clockMinute(entry.to))):block.end;
    return [{...block,start,end,elapsed:entry.to-entry.from,actualEntry:entry}];
  });
}

export function distinctActualTime(entries,minimum=1){
  const points=entries.flatMap(({from,to})=>to>from?[[from,1],[to,-1]]:[]).sort((a,b)=>a[0]-b[0]);
  let ms=0,count=0,previous=0;
  for(const [at,delta] of points){
    if(count>=minimum)ms+=at-previous;
    count+=delta;previous=at;
  }
  return ms;
}

export function actualOverlapPairs(entries,intentional=[]){
  const accepted=new Set(intentional),pairs=[],active=[];
  for(const entry of [...entries].sort((a,b)=>a.from-b.from)){
    for(let index=active.length-1;index>=0;index--){
      const prior=active[index];
      if(prior.to<=entry.from){active.splice(index,1);continue;}
      const from=entry.from,to=Math.min(prior.to,entry.to);
      const id=JSON.stringify([[prior.id,entry.id].sort(),from,to]);
      pairs.push({id,first:prior,second:entry,from,to,intentional:accepted.has(id)});
    }
    active.push(entry);
  }
  return pairs;
}
