const validDay=day=>typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&
  Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day;

function savedTask(task){
  if(typeof task?.id!=='string'||!task.id||typeof task.title!=='string'||!task.title.trim())return null;
  return {id:task.id,title:task.title.trim().slice(0,300)};
}

export function loadFirstTaskPlans(value){
  if(!Array.isArray(value))return [];
  const byDay=new Map();
  for(const item of value){
    const main=savedTask(item?.main),fallback=savedTask(item?.fallback);
    if(!validDay(item?.day)||!main)continue;
    byDay.set(item.day,{day:item.day,main,
      ...(fallback&&fallback.id!==main.id?{fallback}:{}),...(item.noRoom===true?{noRoom:true}:{})});
  }
  return [...byDay.values()];
}

export function rememberFirstTaskPlans(state,today){
  const current=new Map();
  const saved=new Map((state.firstTaskPlans||[]).filter(item=>item.day<=today).map(item=>[item.day,item]));
  for(const pin of [state.tomorrowPlan,state.tomorrowPin]){
    if(!pin||pin.day<=today&&saved.has(pin.day))continue;
    const main=state.tasks.find(task=>task.id===pin.taskId),fallback=state.tasks.find(task=>task.id===pin.fallbackTaskId);
    if(!main)continue;
    current.set(pin.day,{day:pin.day,main:{id:main.id,title:main.text},
      ...(fallback?{fallback:{id:fallback.id,title:fallback.text}}:{})});
  }
  for(const [day,plan] of current)saved.set(day,plan);
  return [...saved.values()];
}

export function firstTaskOutcome(plan,focusBlocks,dayStart){
  if(!plan)return null;
  let mainAt=null,fallbackAt=null;
  for(const {segment,actualEntry} of focusBlocks){
    if(segment.at<dayStart||actualEntry.to<=actualEntry.from)continue;
    const ids=[segment.taskId,segment.pairedTask?.id];
    if(ids.includes(plan.main.id))mainAt=Math.min(mainAt??Infinity,actualEntry.from);
    if(plan.fallback&&ids.includes(plan.fallback.id))fallbackAt=Math.min(fallbackAt??Infinity,actualEntry.from);
  }
  const usedFallback=fallbackAt!==null&&(mainAt===null||fallbackAt<mainAt);
  const status=usedFallback?'fallback':mainAt!==null?'main':plan.noRoom?'no-room':'none';
  return {...plan,status,mainAt,fallbackAt};
}
