const dayMinutes=1440;
const base=0.8;
const extra=0.95;

// Join only the two pieces of the same booking. Independent bookings keep their own identities.
export function continuousTaskDay(today,tomorrow){
  const key=({task,occurrence,blockId})=>JSON.stringify([task.id,occurrence,blockId]);
  const continuations=new Map(tomorrow.filter(block=>block.task&&block.continues).map(block=>[key(block),block]));
  let end=dayMinutes;
  const blocks=today.map(block=>{
    const continuation=block.task&&!block.continues&&continuations.get(key(block));
    if(!continuation)return block;
    continuations.delete(key(block));
    const finish=dayMinutes+continuation.end;
    end=Math.max(end,finish);
    return {...block,end:finish};
  });
  if(end===dayMinutes)return {blocks,end};
  end=Math.ceil(end/60)*60;
  for(const block of tomorrow){
    if(block.task&&block.continues&&!continuations.has(key(block)))continue;
    const start=dayMinutes+block.start;
    if(start<end)blocks.push({...block,start,end:Math.min(end,dayMinutes+block.end),nextDay:true});
  }
  return {blocks,end};
}

export function dayCanvasScale(blocks,dayEnd=dayMinutes){
  const first=blocks.reduce((min,block)=>Math.min(min,block.start),dayMinutes);
  const last=blocks.reduce((max,block)=>Math.max(max,block.end),0);
  const start=blocks.length?Math.max(0,Math.floor((first-30)/60)*60):480;
  const end=blocks.length?Math.min(dayEnd,Math.ceil((last+30)/60)*60):1080;
  const span=end-start;
  const boostedStart=start*base;
  const boostedEnd=boostedStart+span*(base+extra);
  return {
    start,span,base,extra,
    offset:minute=>minute*base+Math.max(0,Math.min(minute-start,span))*extra,
    minute:offset=>offset<=boostedStart?offset/base:
      offset<=boostedEnd?start+(offset-boostedStart)/(base+extra):end+(offset-boostedEnd)/base
  };
}

// The click must fall inside an available range. Also stop at timed rituals.
export function dayCanvasGap(ranges,rituals,start){
  const range=ranges.find(item=>item.start<=start&&start<item.end);
  if(!range||rituals.some(ritual=>ritual.start<=start&&start<ritual.end))return null;
  const end=rituals.filter(ritual=>ritual.start>start).reduce((limit,ritual)=>Math.min(limit,ritual.start),range.end);
  return {start,end};
}
