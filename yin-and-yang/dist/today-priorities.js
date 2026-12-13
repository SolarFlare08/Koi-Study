export const todayPriorityLimit=3;
const validDay=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&
  Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;

export function loadTodayPriorities(records){
  if(!Array.isArray(records))return [];
  const days=new Map();
  for(const record of records){
    if(!validDay(record?.day)||!Array.isArray(record.entries))continue;
    const entries=new Map();
    for(const entry of record.entries){
      if(typeof entry?.taskId!=='string'||!entry.taskId||typeof entry.title!=='string'||!entry.title.trim()||entries.has(entry.taskId))continue;
      entries.set(entry.taskId,{taskId:entry.taskId,title:entry.title.trim().slice(0,300),
        ...(validDay(entry.occurrence)?{occurrence:entry.occurrence}:{})});
      if(entries.size===todayPriorityLimit)break;
    }
    days.set(record.day,{day:record.day,entries:[...entries.values()]});
  }
  return [...days.values()];
}

export function prioritiesOn(records,day){
  return records?.find(item=>item.day===day)?.entries||[];
}

export function changeTodayPriorities(records,day,entry,remove=false){
  const entries=prioritiesOn(records,day);
  const included=entries.some(item=>item.taskId===entry.taskId);
  if(remove?!included:included||entries.length>=todayPriorityLimit)return null;
  const next=remove?entries.filter(item=>item.taskId!==entry.taskId):[...entries,entry];
  return [...records.filter(item=>item.day!==day),{day,entries:next}];
}
