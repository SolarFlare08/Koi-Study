import {loadReadingRoom} from './reading-rooms.js';

const pad=value=>String(value).padStart(2,'0');
export function readingDay(now=new Date(),offset=0){
  const day=new Date(now.getFullYear(),now.getMonth(),now.getDate()+offset);
  return `${day.getFullYear()}-${pad(day.getMonth()+1)}-${pad(day.getDate())}`;
}

export function validReadingDay(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const date=new Date(`${value}T00:00:00Z`);
  return Number.isFinite(+date)&&date.toISOString().slice(0,10)===value;
}

const validPage=value=>Number.isInteger(value)&&value>0&&value<=100000;

function loadPageRange(value){
  return validReadingDay(value?.date)&&validPage(value.from)&&validPage(value.to)&&value.from<=value.to?
    {date:value.date,from:value.from,to:value.to}:null;
}

function loadSittingTarget(value){
  const range=loadPageRange(value);
  if(!range)return null;
  const next=loadPageRange(value.next);
  return {...range,...(next&&next.date>range.date&&next.from===range.to+1?{next}:{})};
}

export const readingWeekdays=[1,2,3,4,5,6,0];
export function loadReadingPlan(value){
  if(!validReadingDay(value?.finishBy)||!validReadingDay(value.startedOn)||value.finishBy<value.startedOn)return null;
  const days=Array.isArray(value.days)?readingWeekdays.filter(day=>value.days.includes(day)):[];
  if(!days.length)return null;
  const startPage=Number.isInteger(value.startPage)&&value.startPage>=0&&value.startPage<=100000?value.startPage:0;
  const pace=Number.isInteger(value.pace)&&value.pace>0&&value.pace<=100000?value.pace:0;
  const carry=value.carry;
  const savedCarry=validReadingDay(carry?.date)&&validPage(carry.to)&&validPage(carry.missedTo)&&carry.missedTo<=carry.to?
    {date:carry.date,to:carry.to,missedTo:carry.missedTo}:null;
  return {finishBy:value.finishBy,days,startedOn:value.startedOn,startPage,pace,...(savedCarry?{carry:savedCarry}:{})};
}

const dayMs=86400000;
const readingIndex=day=>Date.parse(day+'T00:00:00Z')/dayMs;
const indexedDate=index=>new Date(index*dayMs).toISOString().slice(0,10);
function readingDayOffsets(start,days){
  const weekday=new Date(start*dayMs).getUTCDay();
  return days.map(day=>(day-weekday+7)%7).sort((a,b)=>a-b);
}
function countReadingDays(start,end,days){
  const length=Math.max(0,end-start+1);
  return Math.floor(length/7)*days.length+readingDayOffsets(start,days).filter(offset=>offset<length%7).length;
}
function readingDayAt(start,offsets,index){
  return indexedDate(start+Math.floor(index/offsets.length)*7+offsets[index%offsets.length]);
}
export const readingPlanBatchSize=7;
export function readingWeekPlan(plan,{current=0,total,pace=0,offset=0},now=new Date()){
  if(!plan||!total)return null;
  const today=readingDay(now),deadline=readingIndex(plan.finishBy);
  const carry=plan.carry&&Math.min(total,plan.carry.to)>current?plan.carry:null;
  const start=readingIndex(carry&&carry.date>today?carry.date:today);
  const available=countReadingDays(start,deadline,plan.days),days=readingDayOffsets(start,plan.days);
  const remaining=Math.max(0,total-current);
  const baseline=readingIndex(plan.startedOn),originalPages=Math.max(0,total-plan.startPage);
  const originalDays=countReadingDays(baseline,deadline,plan.days);
  const originalSittings=Math.min(originalPages,originalDays,plan.pace?Math.ceil(originalPages/plan.pace):Infinity);
  const elapsed=countReadingDays(baseline,Math.min(start-1,deadline),plan.days);
  const expected=originalSittings?plan.startPage+Math.ceil(originalPages*Math.min(elapsed,originalSittings)/originalSittings):plan.startPage;
  const behind=Math.max(0,Math.min(expected,total)-current);
  const typical=pace?Math.max(1,Math.round(pace)):0;
  const projectedSittings=typical?Math.ceil(remaining/typical):null;
  const required=available?Math.ceil(remaining/available):null;
  const fallback=originalSittings?Math.ceil(originalPages/originalSittings):remaining;
  const firstTarget=carry?Math.min(total,carry.to):current;
  const otherPages=Math.max(0,total-firstTarget);
  const otherDays=Math.max(0,available-Number(Boolean(carry)));
  const otherAtPace=typical?Math.ceil(otherPages/typical):null;
  const otherSittings=Math.min(otherPages,otherDays?Math.min(otherDays,otherAtPace??otherDays):
    otherAtPace??Math.ceil(otherPages/Math.max(1,fallback)));
  const sittings=otherSittings+Number(Boolean(carry));
  const first=Math.min(Math.max(0,offset),Math.max(0,Math.floor((sittings-1)/readingPlanBatchSize)*readingPlanBatchSize));
  const rows=Array.from({length:Math.min(readingPlanBatchSize,Math.max(0,sittings-first))},(_,i)=>{
    const index=first+i;
    const date=readingDayAt(start,days,index);
    if(carry&&index===0)return {date,from:current+1,to:firstTarget,carried:Math.max(0,Math.min(total,carry.missedTo)-current)};
    const follow=index-Number(Boolean(carry));
    return {date,from:firstTarget+Math.ceil(otherPages*follow/otherSittings)+1,
      to:firstTarget+Math.ceil(otherPages*(follow+1)/otherSittings)};
  });
  return {today,remaining,behind,typical,required,sittings,rows,offset:first,available,
    finish:sittings?readingDayAt(start,days,sittings-1):'',
    atPace:projectedSittings?readingDayAt(start,days,projectedSittings-1):''};
}

export function readingCarryOffer(plan,bookmark,{current=0,total},now=new Date()){
  const sitting=bookmark?.last,target=sitting?.target;
  if(!plan||!total||bookmark.active||!target)return null;
  const from=Math.max(current,sitting.to)+1,missedTo=Math.min(target.to,total);
  if(from>missedTo)return null;
  const today=readingDay(now);
  const afterTarget=readingIndex(target.date)+1;
  const start=Math.max(readingIndex(today),afterTarget,target.next?readingIndex(target.next.date):afterTarget);
  const date=readingDayAt(start,readingDayOffsets(start,plan.days),0);
  const next=target.next&&target.next.from<=total?{...target.next,to:Math.min(total,target.next.to)}:null;
  const to=next?.to??missedTo;
  return {from,missedTo,next,carry:{date,to,missedTo}};
}

export function borrowedReturnStatus(book,now=new Date()){
  if(!book?.lender||!validReadingDay(book.returnBy))return '';
  const today=readingDay(now),sunday=readingDay(now,(7-now.getDay())%7);
  return book.returnBy<today?'overdue':book.returnBy<=sunday?'week':'later';
}

const reviewGaps=[3,7,14,30,60];
export function reviewChapter(note,action,now=new Date()){
  if(action==='remove')return {...note,queued:false,reviewDue:'',reviewLevel:0};
  const previous=Number.isInteger(note.reviewLevel)?note.reviewLevel:0;
  const level=action==='remembered'?Math.min(previous+1,reviewGaps.length-1):0;
  const days=action==='again'?1:reviewGaps[level];
  return {...note,queued:true,reviewDue:readingDay(now,days),reviewLevel:level};
}

export const collectionKinds={series:'Series',course:'Course',theme:'Theme'};
export function loadReadingCollections(value){
  if(!Array.isArray(value))return [];
  const seen=new Set();
  return value.flatMap(item=>{
    if(typeof item?.id!=='string'||!item.id||seen.has(item.id)||typeof item.name!=='string'||!item.name.trim()||!Object.hasOwn(collectionKinds,item.kind))return [];
    seen.add(item.id);
    const books=Array.isArray(item.books)?[...new Set(item.books.filter(id=>typeof id==='string'&&id))]:[];
    const room=loadReadingRoom(item.room,books);
    return [{id:item.id,name:item.name.trim().slice(0,80),kind:item.kind,books,...(room?{room}:{})}];
  });
}

export function relinkReadingCollections(collections,from,to){
  return (collections||[]).map(collection=>{
    if(!collection.books.includes(from)||from===to)return collection;
    const books=collection.books.includes(to)?collection.books.filter(id=>id!==from):collection.books.map(id=>id===from?to:id);
    if(!collection.room)return {...collection,books};
    const positions=collection.room.positions||[];
    const keepTarget=positions.some(item=>item.id===to);
    const room=loadReadingRoom({...collection.room,positions:positions.flatMap(item=>
      item.id!==from?[item]:keepTarget?[]:[{...item,id:to}])},books);
    return {...collection,books,room};
  });
}

export function bookRating(value){
  return typeof value==='number'&&Number.isFinite(value)&&value>=1&&value<=6?Math.round(value*10)/10:null;
}

export function ratingTier(rating){
  return rating===6?'aurora':rating>=5?'crystal':rating>=4?'gold':rating>=3?'silver':rating>=2?'bronze':rating>=1?'dud':'unrated';
}

export const radiantRatingLabels={crystal:'Crystal',aurora:'Aurora'};

export function pageBookmark(value){
  const page=validPage;
  const active=value?.active;
  const last=value?.last;
  const position=value?.position;
  const bookmark={};
  if(page(active?.page)&&Number.isSafeInteger(active.startedAt)&&active.startedAt>=0&&active.startedAt<=8.64e15){
    const target=loadSittingTarget(active.target);
    bookmark.active={page:active.page,startedAt:active.startedAt,...(target?{target}:{})};
  }
  const sitting=item=>page(item?.from)&&page(item.to)&&item.to>=item.from&&Number.isSafeInteger(item.duration)&&item.duration>=0;
  const dated=item=>Number.isSafeInteger(item.finishedAt)&&item.finishedAt>0&&item.finishedAt<=8.64e15;
  if(sitting(last)){
    const target=loadSittingTarget(last.target);
    bookmark.last={from:last.from,to:last.to,duration:last.duration,...(dated(last)?{finishedAt:last.finishedAt}:{}),...(target?{target}:{})};
  }
  const sessions=(Array.isArray(value?.sessions)?value.sessions:[]).filter(item=>sitting(item)&&dated(item)&&item.to>item.from)
    .slice(-5).map(({from,to,duration,finishedAt})=>({from,to,duration,finishedAt}));
  if(sessions.length)bookmark.sessions=sessions;
  if(page(position?.page)&&Number.isSafeInteger(position.savedAt)&&position.savedAt>0&&position.savedAt<=8.64e15){
    bookmark.position={page:position.page,savedAt:position.savedAt};
  }
  if(typeof value?.chapter==='string'&&value.chapter.trim())bookmark.chapter=value.chapter.trim().slice(0,120);
  return bookmark;
}

export function currentPageBookmark(bookmark){
  const {active,last,position}=bookmark||{};
  const sitting=active?{page:active.page,at:active.startedAt}:last?{page:last.to,at:last.finishedAt}:null;
  return position&&position.savedAt>=(sitting?.at||0)?{page:position.page,at:position.savedAt}:sitting;
}

export function recordReadingSitting(value,last){
  const bookmark=pageBookmark(value);
  const prior=bookmark.sessions||[bookmark.last].filter(item=>item?.finishedAt&&item.to>item.from);
  const sessions=(last.to>last.from?[...prior,last]:prior).slice(-5);
  return {last,...(sessions.length?{sessions}:{}),...(bookmark.chapter?{chapter:bookmark.chapter}:{})};
}

export function updatePageBookmark(value,action,page,maximum,now=Date.now(),plannedTarget){
  const bookmark=pageBookmark(value);
  if(action==='cancel'){
    delete bookmark.active;
    return bookmark;
  }
  if(!Number.isInteger(page)||page<1||page>(maximum||100000))return null;
  if(action==='position')return {...bookmark,position:{page,savedAt:now}};
  if(action==='start'&&!bookmark.active){
    const target=loadSittingTarget(plannedTarget);
    const onTarget=target&&page>=target.from-1&&page<target.to;
    return {...bookmark,active:{page,startedAt:now,...(onTarget?{target}:{})}};
  }
  if(action==='finish'&&bookmark.active&&page>=bookmark.active.page){
    const {target}=bookmark.active;
    const last={from:bookmark.active.page,to:page,duration:Math.max(0,now-bookmark.active.startedAt),finishedAt:now};
    const result=recordReadingSitting(bookmark,last);
    if(target&&page<target.to)result.last={...last,target};
    return result;
  }
  return null;
}

export function readingPassages(value){
  return (typeof value==='string'?value.split(/\r?\n/):[]).flatMap(line=>{
    const separator=line.indexOf('|');
    if(separator<=0)return [];
    const chapter=line.slice(0,separator).trim().slice(0,120),text=line.slice(separator+1).trim().slice(0,1000);
    return chapter&&text?[{chapter,text}]:[];
  });
}

export function rereadRecord(item){
  if(typeof item?.id!=='string'||!item.id||!validReadingDay(item.finishedOn))return null;
  return {id:item.id,finishedOn:item.finishedOn,
    rating:bookRating(item.rating),
    review:typeof item.review==='string'?item.review.trim().slice(0,6000):'',
    ...(typeof item.passages==='string'&&item.passages.trim()?{passages:item.passages.trim().slice(0,6000)}:{})};
}
