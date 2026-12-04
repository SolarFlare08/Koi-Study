const dayMinutes=1440;
const base=0.8;
const extra=0.95;

export function dayCanvasScale(blocks){
  const first=blocks.reduce((min,block)=>Math.min(min,block.start),dayMinutes);
  const last=blocks.reduce((max,block)=>Math.max(max,block.end),0);
  const start=blocks.length?Math.max(0,Math.floor((first-30)/60)*60):480;
  const end=blocks.length?Math.min(dayMinutes,Math.ceil((last+30)/60)*60):1080;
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
