import {dayKey} from './state.js';

const minuteMs=60000;
const minuteOf=date=>date.getHours()*60+date.getMinutes()+date.getSeconds()/60;
const clock=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'});
const position=(day,minute)=>{
  const date=new Date(day+'T00:00:00');
  date.setMinutes(Math.round(minute));
  return +date;
};
const snap=at=>{
  const date=new Date(at);
  return position(dayKey(date),Math.round(minuteOf(date)/5)*5);
};

export function checkedOffPlacement(span,edge,offset,at){
  if(edge==='start')return {at:snap(at),end:span.end};
  if(edge==='end')return {at:span.at,end:snap(at)};
  const start=snap(at-offset);
  return {at:start,end:start+span.end-span.at};
}

export function installCheckedOffDrag(grid,{enabled,getSession,minuteAt,save}){
  let gesture,suppressClick=false;
  const ghost=document.createElement('span');
  ghost.className='calendar-block checkoff-ghost';
  ghost.setAttribute('aria-hidden','true');
  const tip=document.createElement('div');
  tip.className='calendar-resize-tip';
  tip.setAttribute('role','status');
  function point(event,column){
    return position(column.dataset.date,Math.max(0,Math.min(1440,minuteAt(event,column))));
  }
  function clear(){
    gesture?.block.classList.remove('calendar-resizing','checkoff-drag-source');
    gesture=null;
    ghost.remove();
    tip.remove();
  }
  grid.addEventListener('pointerdown',event=>{
    const block=event.target.closest('[data-checkoff-edit]'),column=block?.closest('.calendar-day');
    if(!column||!enabled()||!event.isPrimary||event.button!==0)return;
    const session=getSession(block.dataset.replaySession),span=session?.segments[0];
    if(!span)return;
    gesture={block,session,span,pointer:event.pointerId,x:event.clientX,y:event.clientY,
      edge:event.target.closest('[data-checkoff-edge]')?.dataset.checkoffEdge,offset:point(event,column)-span.at};
  });
  grid.addEventListener('pointermove',event=>{
    if(event.pointerId!==gesture?.pointer)return;
    const {block,span,edge,offset}=gesture;
    if(!gesture.started){
      if(Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)<5)return;
      gesture.started=true;
      grid.setPointerCapture(event.pointerId);
      block.classList.add('calendar-resizing','checkoff-drag-source');
    }
    const column=document.elementFromPoint(event.clientX,event.clientY)?.closest('.calendar-day');
    gesture.draft=null;
    ghost.remove();
    tip.remove();
    if(!column||!grid.contains(column))return;
    const draft=checkedOffPlacement(span,edge,offset,point(event,column));
    if(draft.end<=draft.at||draft.end-draft.at>25*3600000)return;
    gesture.draft=draft;
    const first=position(column.dataset.date,0),last=position(column.dataset.date,1440);
    const start=draft.at<=first?0:minuteOf(new Date(draft.at));
    const end=draft.end>=last?1440:minuteOf(new Date(draft.end));
    if(draft.end>first&&draft.at<last){
      ghost.style.setProperty('--start',start);
      ghost.style.setProperty('--length',Math.max(1,end-start));
      column.append(ghost);
    }
    tip.textContent=clock.format(draft.at)+' – '+clock.format(draft.end)+' · '+Math.round((draft.end-draft.at)/minuteMs)+' min';
    document.body.append(tip);
    tip.style.left=Math.max(8,Math.min(event.clientX+14,innerWidth-tip.offsetWidth-8))+'px';
    tip.style.top=Math.max(8,Math.min(event.clientY+12,innerHeight-tip.offsetHeight-8))+'px';
  });
  grid.addEventListener('pointerup',event=>{
    if(event.pointerId!==gesture?.pointer)return;
    const {session,span,draft,edge,started}=gesture;
    clear();
    if(!started)return;
    suppressClick=true;
    setTimeout(()=>{suppressClick=false;},0);
    if(draft&&(draft.at!==span.at||draft.end!==span.end))save(session,draft,Boolean(edge));
  });
  for(const name of ['pointercancel','lostpointercapture','pointerleave'])grid.addEventListener(name,event=>{
    if(event.pointerId===gesture?.pointer&&(name!=='pointerleave'||!gesture.started))clear();
  });
  grid.addEventListener('click',event=>{
    if(!suppressClick&&!event.target.closest('[data-checkoff-edge]'))return;
    event.preventDefault();
    event.stopImmediatePropagation();
  },true);
  window.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||!gesture)return;
    event.preventDefault();
    event.stopPropagation();
    clear();
  },true);
}
