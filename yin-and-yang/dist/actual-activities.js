const dayFormat=/^\d{4}-\d{2}-\d{2}$/;
export const activityKinds={class:'Class',commute:'Commute',study:'Offline study',other:'Other'};

export function activityRecord(item){
  if(typeof item?.id!=='string'||!item.id||typeof item.title!=='string'||!item.title.trim()||
      !dayFormat.test(item.day)||!Number.isInteger(item.start)||!Number.isInteger(item.end)||
      item.start<0||item.end>1440||item.end<=item.start)return null;
  const date=new Date(item.day+'T00:00:00Z');
  if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==item.day)return null;
  return {id:item.id,title:item.title.trim().slice(0,160),day:item.day,start:item.start,end:item.end,
    kind:Object.hasOwn(activityKinds,item.kind)?item.kind:'other',notes:typeof item.notes==='string'?item.notes.trim().slice(0,1000):''};
}

export function loadActualActivities(items){
  return Array.isArray(items)?[...new Map(items.map(activityRecord).filter(Boolean).map(item=>[item.id,item])).values()]:[];
}

export function actualActivityBlocks(items,day){
  return items.filter(item=>item.day===day).map(activity=>({activity,start:activity.start,end:activity.end}));
}

export function actualActivityGap(blocks,minute){
  let start=0,end=1440;
  for(const block of blocks){
    if(block.start<=minute&&minute<block.end)return null;
    if(block.end<=minute)start=Math.max(start,block.end);
    if(block.start>minute)end=Math.min(end,block.start);
  }
  return {start,end};
}
