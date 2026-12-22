import {bookendArt,bookendDesigns} from './reading-bookends.js';
import {booksPerShelf,maxShelfRows,loadShelfRows,loadBookends,shelfSlots,shelfRowCount,readingRoomLayout,roomFinishes,updateReadingRoom,readingIndexKey} from './reading-rooms.js';
export {loadShelfRows,loadBookends} from './reading-rooms.js';
import {installReadingComparison,installReadingDiscussion} from './reading-discussion.js';
import {bindReadingDraft,hasReadingDraft} from './reading-draft.js';
import {relinkCalendarReading} from './calendar-reading.js';
import {pageBookmark,currentPageBookmark,recordReadingSitting,updatePageBookmark,readingPassages,loadReadingPlan,readingWeekPlan,readingWeekdays,readingPlanBatchSize,readingCarryOffer} from './reading-progress.js';
import {borrowedReturnStatus,collectionKinds,loadReadingCollections,readingDay,relinkReadingCollections,rereadRecord,reviewChapter,validReadingDay,bookRating,ratingTier,radiantRatingLabels} from './reading-progress.js';

const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const normalized=value=>String(value??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
const formatDay=day=>new Date(day+'T12:00:00').toLocaleDateString([],{dateStyle:'medium'});
const shelfDateFormat=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric'});
const bookKey=(title='',author='')=>JSON.stringify([normalized(title),normalized(author)]);
export function loadRecentReadingBooks(value){
  return Array.isArray(value)?[...new Set(value.filter(id=>typeof id==='string'&&id))].slice(0,3):[];
}
export function rememberRecentReadingBook(recent,id){
  return loadRecentReadingBooks([id,...(recent||[])]);
}
function relinkRecentReadingBooks(recent,from,to){
  return loadRecentReadingBooks((recent||[]).map(id=>id===from?to:id));
}
export const libraryStatuses={want:'Want to read',reading:'Reading'};
const cleanText=(value,limit)=>typeof value==='string'?value.trim().slice(0,limit):'';
const pageCount=value=>Number.isInteger(value)&&value>=1&&value<=100000?value:null;
export const bookPageCount=book=>book.finished?.totalPages||book.library?.totalPages||book.entries.find(entry=>entry.totalPages)?.totalPages;

export function loadLibraryBooks(value){
  const books=new Map();
  for(const item of Array.isArray(value)?value:[]){
    const title=cleanText(item?.title,250),author=cleanText(item?.author,200);
    if(!title)continue;
    const id=bookKey(title,author);
    const readingPlan=loadReadingPlan(item.readingPlan);
    books.set(id,{id,title,author,status:Object.hasOwn(libraryStatuses,item.status)?item.status:'want',
      totalPages:pageCount(item.totalPages),addedOn:validReadingDay(item.addedOn)?item.addedOn:'',
      ...(item.bookmark?{bookmark:pageBookmark(item.bookmark)}:{}),
      ...(readingPlan?{readingPlan}:{}),
      ...(pageCount(item.pageGoal?.page)&&validReadingDay(item.pageGoal.day)?{pageGoal:{page:item.pageGoal.page,day:item.pageGoal.day}}:{}),
      ...(Number.isInteger(item.cutoff)&&item.cutoff>0?{cutoff:item.cutoff}:{}),
      ...(cleanText(item.lender,120)?{lender:cleanText(item.lender,120),returnBy:validReadingDay(item.returnBy)?item.returnBy:''}:{}),
      ...(item.archived===true?{archived:true}:{}),
      ...(item.favorite===true?{favorite:true}:{}),
      ...(Number.isSafeInteger(item.shelfOrder)&&item.shelfOrder>=0?{shelfOrder:item.shelfOrder}:{})});
  }
  return [...books.values()];
}

const chapterLines=value=>(value||'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
const lastPosition=item=>item.position||chapterLines(item.chapters).at(-1)||'';

export function annotationContext(rituals,date,book,library=[]){
  const entry=rituals[date]?.annotate;
  const records=Object.entries(rituals).filter(([day,item])=>day<=date&&item.annotate?.title?.trim())
    .sort(([a],[b])=>b.localeCompare(a));
  const selected=book||records[0]?.[1].annotate||library.filter(item=>item.pageGoal?.day<=date)
    .sort((a,b)=>b.pageGoal.day.localeCompare(a.pageGoal.day))[0];
  const key=selected&&bookKey(selected.title,selected.author);
  const matching=records.filter(([,item])=>bookKey(item.annotate.title,item.annotate.author)===key);
  const last=matching.find(([,item])=>lastPosition(item.annotate));
  const [recentDate,recentDay]=matching[0]||[];
  const recent=recentDay?.annotate;
  const checkedSince=recent?.goal&&Object.entries(rituals).some(([day,item])=>
    day>recentDate&&day<=date&&item.annotate?.done&&!item.annotate.title);
  const sameBook=entry?.title&&bookKey(entry.title,entry.author)===key;
  const stored=selected?.library?.pageGoal||library.find(item=>item.id===key)?.pageGoal;
  if(stored&&stored.day<=date&&(!recentDate||recentDate<=stored.day)){
    return {book:selected,last:last?lastPosition(last[1].annotate):'',goal:String(stored.page),goalType:'page'};
  }
  const goal=sameBook?entry:(!entry?.title&&entry?.done)||recent?.done||checkedSince?null:recent;
  return {book:selected,last:last?lastPosition(last[1].annotate):'',goal:goal?.goal,goalType:goal?.goalType};
}

export function clearLibraryPageGoal(library,book,date){
  const id=bookKey(book.title,book.author);
  return library.map(item=>{
    if(item.id!==id||!item.pageGoal||item.pageGoal.day>date)return item;
    const {pageGoal,...rest}=item;
    return rest;
  });
}

const noteKinds={question:'Question',quote:'Quote',insight:'Insight'};
const numberedChapter=/^(?:ch(?:apters?)?\.?\s*)?(\d+)(?:\s*[-–—]\s*(\d+))?(\s*[:·].*)?$/i;

export function withinCutoff(chapter,limit){
  if(!limit)return true;
  const match=String(chapter).trim().match(numberedChapter);
  return !!match&&Math.max(Number(match[1]),Number(match[2]||0))<=limit;
}

export function chapterReviewQueue(notes,library,day=readingDay()){
  const limits=new Map(library.map(book=>[book.id,book.cutoff]));
  const queued=notes.filter(note=>note.queued&&withinCutoff(note.chapter,limits.get(bookKey(note.bookTitle,note.bookAuthor))));
  return {
    due:queued.filter(note=>!note.reviewDue||note.reviewDue<=day),
    upcoming:queued.filter(note=>note.reviewDue>day).sort((a,b)=>a.reviewDue.localeCompare(b.reviewDue))
  };
}

export function chapterReference({bookTitle,chapter}){
  const name=chapter.trim(),match=name.match(numberedChapter);
  const reference=match?`Ch. ${match[1]}${match[2]?'–'+match[2]:''}${match[3]||''}`:name;
  return `${bookTitle.trim()} · ${reference}`;
}

export function readingNoteThemes(value){
  const values=typeof value==='string'?value.split(','):Array.isArray(value)?value:[];
  const themes=new Map();
  for(const item of values){
    const label=cleanText(item,40).replace(/\s+/g,' ');
    const key=normalized(label);
    if(key&&!themes.has(key))themes.set(key,label);
    if(themes.size===8)break;
  }
  return [...themes.values()];
}

export function compareChapterNotes(books,notes,query=''){
  const chapters=new Intl.Collator(undefined,{numeric:true,sensitivity:'base'});
  const needle=normalized(query);
  const columns=new Map(books.map(book=>[book.id,{
    id:book.id,title:book.title,author:book.author||'',cutoff:book.library?.cutoff,visible:0,matches:[]
  }]));
  const themes=new Map();
  for(const note of notes){
    const column=columns.get(bookKey(note.bookTitle,note.bookAuthor));
    if(!column||!withinCutoff(note.chapter,column.cutoff))continue;
    column.visible++;
    const tags=readingNoteThemes(note.themes);
    for(const tag of tags){
      const key=normalized(tag);
      if(!themes.has(key))themes.set(key,tag);
    }
    if(!needle||tags.some(tag=>normalized(tag).includes(needle))||normalized(note.text).includes(needle))column.matches.push(note);
  }
  const ordered=[...columns.values()].sort((a,b)=>a.title.localeCompare(b.title)||a.author.localeCompare(b.author));
  for(const column of ordered)column.matches.sort((a,b)=>chapters.compare(a.chapter,b.chapter));
  return {columns:ordered,themes:[...themes.values()].sort((a,b)=>a.localeCompare(b))};
}

export function loadReadingNotes(value){
  if(!Array.isArray(value))return [];
  return value.filter(note=>typeof note?.id==='string'&&typeof note.bookTitle==='string'&&note.bookTitle.trim()&&
    typeof note.chapter==='string'&&note.chapter.trim()&&typeof note.text==='string'&&note.text.trim()&&Object.hasOwn(noteKinds,note.kind))
    .map(note=>{
      const themes=readingNoteThemes(note.themes);
      return {id:note.id,bookTitle:note.bookTitle.slice(0,250),bookAuthor:typeof note.bookAuthor==='string'?note.bookAuthor.slice(0,200):'',
        chapter:note.chapter.slice(0,120),text:note.text.slice(0,2000),kind:note.kind,queued:note.queued===true,
        ...(themes.length?{themes}:{}),
        ...(note.queued&&validReadingDay(note.reviewDue)?{reviewDue:note.reviewDue,reviewLevel:Number.isInteger(note.reviewLevel)?Math.min(4,Math.max(0,note.reviewLevel)):0}:{})};
    });
}

export function readingShelf(rituals,notes=[],finished=[],library=[]){
  const books=new Map(library.map(item=>[item.id,{id:item.id,title:item.title,author:item.author,library:item,entries:[]}]));
  for(const [date,day] of Object.entries(rituals).sort(([a],[b])=>b.localeCompare(a))){
    const entry=day.annotate;
    if(!entry?.title?.trim())continue;
    const title=entry.title.trim(),author=entry.author?.trim()||'';
    const id=bookKey(title,author);
    if(!books.has(id))books.set(id,{id,title,author,entries:[]});
    const chapters=chapterLines(entry.chapters);
    books.get(id).entries.push({date,chapters,...(entry.position?{position:entry.position}:{}),
      ...(entry.positionSavedAt?{positionSavedAt:entry.positionSavedAt}:{}),
      ...(entry.totalPages?{totalPages:entry.totalPages}:{})});
  }
  for(const note of notes){
    const id=bookKey(note.bookTitle,note.bookAuthor);
    if(!books.has(id))books.set(id,{id,title:note.bookTitle,author:note.bookAuthor,entries:[]});
  }
  for(const record of finished){
    const id=bookKey(record.title,record.author);
    const book=books.get(id)||{id,entries:[]};
    books.set(id,{...book,title:record.title,author:record.author,finished:record});
  }
  return [...books.values()].map(book=>{
    const chapters=new Map();
    for(const entry of book.entries){
      for(const chapter of entry.chapters)if(!chapters.has(normalized(chapter)))chapters.set(normalized(chapter),chapter);
    }
    const last=book.entries.find(entry=>entry.position||entry.chapters.length);
    return {...book,chapters:[...chapters.values()],last:last?{date:last.date,chapter:last.position||last.chapters.at(-1)}:null};
  });
}

export function finishedBook(value){
  if(typeof value?.id!=='string'||!value.id||typeof value.title!=='string'||!value.title.trim())return null;
  const date=new Date(`${value.finishedOn}T00:00:00Z`);
  if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==value.finishedOn)return null;
  const clean=(text,limit)=>typeof text==='string'?text.trim().slice(0,limit):'';
  return {id:value.id,title:clean(value.title,250),author:clean(value.author,200),finishedOn:value.finishedOn,
    totalPages:pageCount(value.totalPages),
    rating:bookRating(value.rating),
    review:clean(value.review,6000),takeaway:clean(value.takeaway,500),
    ...(clean(value.passages,6000)?{passages:clean(value.passages,6000)}:{}),
    ...(Array.isArray(value.rereads)?{rereads:[...new Map(value.rereads.map(rereadRecord).filter(Boolean).map(item=>[item.id,item])).values()]}:{})};
}

export function loadFinishedBooks(value,growth,rituals,notes){
  const records=new Map((Array.isArray(value)?value:[]).map(finishedBook).filter(Boolean).map(item=>[item.id,item]));
  let books;
  for(const reward of growth){
    if(reward.kind!=='book'||records.has(reward.sourceId))continue;
    if(!reward.sourceId.startsWith('['))continue;
    books??=new Map(readingShelf(rituals,notes).map(book=>[book.id,book]));
    const book=books.get(reward.sourceId);
    if(book){
      const totalPages=book.entries.find(entry=>entry.totalPages)?.totalPages;
      records.set(reward.sourceId,finishedBook({id:reward.sourceId,title:book.title,author:book.author,finishedOn:reward.day,totalPages}));
    }else{
      // Old lanterns used the normalized title/author tuple as their identity.
      try{
        const [title,author]=JSON.parse(reward.sourceId);
        if(typeof title!=='string'||typeof author!=='string'||bookKey(title,author)!==reward.sourceId)continue;
        const displayTitle=author?reward.title.slice(0,reward.title.lastIndexOf(' · ')):reward.title;
        const record=finishedBook({id:reward.sourceId,title:displayTitle||title,author,finishedOn:reward.day});
        if(record)records.set(reward.sourceId,record);
      }catch{ /* Other landmark IDs do not identify a shelf entry. */ }
    }
  }
  return [...records.values()];
}

function calendarReadingIdentityChanges(state,from,to){
  if(from===to)return {};
  const rename=timer=>timer?.readingTarget?.bookId===from?{...timer,readingTarget:{...timer.readingTarget,bookId:to}}:timer;
  return {calendarReadingTargets:relinkCalendarReading(state.calendarReadingTargets,from,to),timer:rename(state.timer),
    history:state.history.map(rename),courseSessions:state.courseSessions.map(item=>({...item,timer:rename(item.timer)}))};
}
function readingIdentityChanges(state,oldKey,updated,{syncPages=false}={}){
  const newKey=bookKey(updated.title,updated.author);
  const matches=(title,author)=>bookKey(title,author)===oldKey;
  const dailyRituals=Object.fromEntries(Object.entries(state.dailyRituals).map(([day,rituals])=>{
    if(!rituals.annotate?.title||!matches(rituals.annotate.title,rituals.annotate.author))return [day,rituals];
    const annotate={...rituals.annotate,title:updated.title,author:updated.author};
    if(syncPages){
      if(updated.totalPages)annotate.totalPages=updated.totalPages;else delete annotate.totalPages;
    }
    return [day,{...rituals,annotate}];
  }));
  const readingNotes=state.readingNotes.map(note=>matches(note.bookTitle,note.bookAuthor)?
    {...note,bookTitle:updated.title,bookAuthor:updated.author}:note);
  const stickyNotes=newKey===oldKey?state.stickyNotes:state.stickyNotes.map(note=>{
    if(!note.related?.some(item=>item.kind==='book'&&item.id===oldKey))return note;
    const related=note.related.filter(item=>item.kind!=='book'||item.id!==oldKey&&item.id!==newKey);
    return {...note,related:[...related,{kind:'book',id:newKey}]};
  });
  return {...calendarReadingIdentityChanges(state,oldKey,newKey),dailyRituals,readingNotes,stickyNotes,readingCollections:relinkReadingCollections(state.readingCollections,oldKey,newKey),
    recentReadingBooks:relinkRecentReadingBooks(state.recentReadingBooks,oldKey,newKey)};
}

export function saveLibraryBook(state,id,values,roomId=''){
  const library=state.libraryBooks||[];
  const previous=library.find(item=>item.id===id);
  const [updated]=loadLibraryBooks([{addedOn:readingDay(),...previous,...values}]);
  if(!updated)return {error:'Enter a book title.'};
  const shelf=readingShelf(state.dailyRituals,state.readingNotes,state.finishedBooks,library);
  const current=shelf.find(book=>book.id===id);
  if(id&&!current)return {error:'This book is no longer on the shelf.'};
  if(current?.finished)return {error:'Use Edit book details for a finished book.'};
  if(updated.id!==id&&shelf.some(book=>book.id===updated.id))return {error:'A book with that title and author is already on your shelf.'};
  const room=!id&&roomId?state.readingCollections.find(group=>group.id===roomId):null;
  if(!id&&roomId&&!room)return {error:'This room is no longer available. Reopen Add book from the library.'};
  return {bookId:updated.id,changes:{
    ...(id?readingIdentityChanges(state,id,updated):{}),
    ...(room?{readingCollections:state.readingCollections.map(group=>group===room?{...group,books:[...group.books,updated.id]}:group)}:{}),
    libraryBooks:previous?library.map(item=>item===previous?updated:item):[...library,updated]
  }};
}

export function editFinishedBook(state,id,values){
  const previous=state.finishedBooks.find(item=>item.id===id);
  const updated=finishedBook({...previous,...values,id});
  if(!previous||!updated)return {error:'Enter a title and a valid finish date.'};
  const oldKey=bookKey(previous.title,previous.author), newKey=bookKey(updated.title,updated.author);
  const books=readingShelf(state.dailyRituals,state.readingNotes,state.finishedBooks,state.libraryBooks);
  if(newKey!==oldKey&&books.some(book=>book.id===newKey))return {error:'A book with that title and author is already on your shelf.'};
  return {bookId:newKey,changes:{
    ...readingIdentityChanges(state,oldKey,updated,{syncPages:updated.totalPages!==previous.totalPages}),
    libraryBooks:(state.libraryBooks||[]).map(item=>item.id===oldKey?{...item,id:newKey,title:updated.title,author:updated.author,totalPages:updated.totalPages}:item),
    finishedBooks:state.finishedBooks.map(item=>item===previous?updated:item)}};
}

export function mergeShelfBooks(state,sourceId,targetId){
  const books=readingShelf(state.dailyRituals,state.readingNotes,state.finishedBooks,state.libraryBooks);
  const source=books.find(book=>book.id===sourceId),target=books.find(book=>book.id===targetId);
  if(!source||!target||source===target)return {error:'Choose another book to keep.'};
  const from=source.finished,into=target.finished,kept=into||from;
  const combine=(first,second)=>[...new Set([first,second].filter(Boolean))].join('\n\n');
  const review=combine(into?.review,from?.review),takeaway=combine(into?.takeaway,from?.takeaway);
  if(review.length>6000||takeaway.length>500)return {error:'The combined reviews or takeaways exceed the editor limit. Shorten them before merging.'};
  const finishedBooks=state.finishedBooks.filter(item=>item!==from&&item!==into);
  if(kept)finishedBooks.push({...kept,title:target.title,author:target.author,review,takeaway,
    rereads:[...new Map([...(from?.rereads||[]),...(into?.rereads||[])].map(item=>[item.id,item])).values()],
    rating:into?.rating??from?.rating,totalPages:into?.totalPages??from?.totalPages});
  const dailyRituals=Object.fromEntries(Object.entries(state.dailyRituals).map(([date,day])=>{
    if(!day.annotate||bookKey(day.annotate.title,day.annotate.author)!==sourceId)return [date,day];
    return [date,{...day,annotate:{...day.annotate,title:target.title,author:target.author}}];
  }));
  const readingNotes=state.readingNotes.map(note=>bookKey(note.bookTitle,note.bookAuthor)===sourceId?
    {...note,bookTitle:target.title,bookAuthor:target.author}:note);
  const stickyNotes=state.stickyNotes.map(note=>{
    if(!note.related?.some(item=>item.kind==='book'&&item.id===sourceId))return note;
    const related=note.related.filter(item=>item.kind!=='book'||item.id!==sourceId&&item.id!==targetId);
    return {...note,related:[...related,{kind:'book',id:targetId}]};
  });
  let gardenGrowth=state.gardenGrowth;
  if(from&&into){
    const hasTargetLantern=gardenGrowth.some(item=>item.kind==='book'&&item.sourceId===into.id);
    gardenGrowth=gardenGrowth.flatMap(item=>item.kind==='book'&&item.sourceId===from.id?
      hasTargetLantern?[]:[{...item,sourceId:into.id}]:[item]);
  }
  const libraryBooks=(state.libraryBooks||[]).filter(item=>item.id!==sourceId&&item.id!==targetId);
  if(target.library||source.library)libraryBooks.push({...source.library,...target.library,id:targetId,title:target.title,author:target.author,
    ...(source.library?.favorite||target.library?.favorite?{favorite:true}:{}),
    totalPages:target.library?.totalPages||source.library?.totalPages||null});
  return {bookId:targetId,changes:{...calendarReadingIdentityChanges(state,sourceId,targetId),dailyRituals,readingNotes,stickyNotes,finishedBooks,gardenGrowth,libraryBooks,
    readingCollections:relinkReadingCollections(state.readingCollections,sourceId,targetId),
    recentReadingBooks:relinkRecentReadingBooks(state.recentReadingBooks,sourceId,targetId)}};
}

const shelfOrder=(a,b)=>(a.library?.shelfOrder??Infinity)-(b.library?.shelfOrder??Infinity)||
  a.title.localeCompare(b.title)||a.author.localeCompare(b.author);
const mainShelfSlots=(books,bookends)=>shelfSlots([...books].sort(shelfOrder),bookends,book=>book.library?.shelfOrder);

export function manageShelfBook(state,id,action,targetId){
  const books=readingShelf(state.dailyRituals,state.readingNotes,state.finishedBooks,state.libraryBooks);
  const bookends=state.readingBookends||[];
  const slots=mainShelfSlots(books,bookends);
  const rows=shelfRowCount(loadShelfRows(state.readingShelfRows),slots.keys());
  if(action==='add-shelf')return rows>=maxShelfRows?{error:'The shelf limit has been reached.'}:
    {changes:{readingShelfRows:rows+1}};
  if(action==='save-bookend'){
    const [item]=loadBookends([targetId]);
    if(!item||item.position>=rows*booksPerShelf)return {error:'Choose a shelf slot.'};
    const occupant=slots.get(item.position);
    if(occupant&&!(item.position===id&&occupant.bookend))return {error:'That slot is occupied.'};
    return {changes:{readingBookends:[...bookends.filter(entry=>entry.position!==id),item]}};
  }
  if(action==='remove-bookend')return {changes:{readingBookends:bookends.filter(entry=>entry.position!==id)}};
  const book=books.find(item=>item.id===id);
  if(!book)return {error:'This book is no longer on the shelf.'};
  const libraryBooks=[...state.libraryBooks];
  const update=(item,changes)=>{
    const [record]=loadLibraryBooks([{title:item.title,author:item.author,status:bookStatus(item)==='reading'?'reading':'want',
      ...item.library,...changes}]);
    const index=libraryBooks.findIndex(entry=>entry.id===item.id);
    if(index<0)libraryBooks.push(record);else libraryBooks[index]=record;
  };
  if(action==='cutoff'){
    update(book,{cutoff:Number(targetId)});
    return {bookId:id,changes:{libraryBooks}};
  }
  if(action==='calendar-log'){
    const {from,to,duration,finishedAt}=targetId;
    const maximum=bookPageCount(book)||100000;
    if(!pageCount(from)||!pageCount(to)||from>to||to>maximum||!Number.isSafeInteger(duration)||duration<0||
      !Number.isSafeInteger(finishedAt)||finishedAt<=0)return {error:'Enter an ending page within this book and after your starting point.'};
    if(book.library?.bookmark?.active)return {error:'There’s already an open sitting for this book in Reading. End or cancel it before logging this block.'};
    const bookmark=recordReadingSitting(book.library?.bookmark,{from,to,duration,finishedAt});
    const current=readingPagePosition(book).current;
    if(current>to)bookmark.position={page:current,savedAt:finishedAt};
    update(book,{bookmark});
    return {bookId:id,changes:{libraryBooks}};
  }
  if(action==='bookmark'){
    const maximum=bookPageCount(book);
    const now=new Date(),goal=book.library?.readingPlan;
    let target;
    if(targetId.action==='start'&&goal&&!book.finished){
      const [first,next]=readingWeekPlan(goal,{...readingPagePosition(book),pace:recentReadingPace(book).pace},now)?.rows||[];
      if(first)target={...first,next};
    }
    const bookmark=updatePageBookmark(book.library?.bookmark,targetId.action,targetId.page,maximum,+now,target);
    if(!bookmark)return {error:'Enter a valid page. The ending page must be at or after the starting page.'};
    update(book,{bookmark});
    return {bookId:id,changes:{libraryBooks}};
  }
  if(action==='carry-reading'){
    const readingPlan=book.library?.readingPlan,bookmark=pageBookmark(book.library?.bookmark);
    const offer=!book.finished&&readingCarryOffer(readingPlan,bookmark,readingPagePosition(book));
    if(!offer)return {error:'This reading target has changed.'};
    delete bookmark.last.target;
    const {carry,...goal}=readingPlan;
    update(book,{bookmark,readingPlan:targetId==='apply'?{...goal,carry:offer.carry}:goal});
    return {bookId:id,changes:{libraryBooks}};
  }
  if(action==='quick-log'){
    const {page,chapter:chapterText,note:noteText}=targetId;
    const cleaned=cleanText(chapterText,120);
    const chapter=/^\d+(?:\s*[-–—]\s*\d+)?$/.test(cleaned)?`Chapter ${cleaned}`.slice(0,120):cleaned;
    const text=cleanText(noteText,500);
    if(page==null&&!chapter&&!text)return {error:'Enter a page, chapter, or note.'};
    const saved=page==null?pageBookmark(book.library?.bookmark):
      updatePageBookmark(book.library?.bookmark,'position',page,bookPageCount(book));
    if(!saved)return {error:'Enter a page within this book’s page count.'};
    if(chapter)saved.chapter=chapter;
    const changes={};
    if(page!=null||chapter){
      update(book,{bookmark:saved});
      changes.libraryBooks=libraryBooks;
    }
    if(text){
      const reference=chapter||(page!=null?`Page ${page}`:saved.chapter)||'General note';
      changes.readingNotes=[...state.readingNotes,{id:crypto.randomUUID(),bookTitle:book.title,bookAuthor:book.author,
        chapter:reference,text,kind:'insight',queued:false}];
    }
    return {bookId:id,changes};
  }
  if(action==='reading-plan'){
    if(book.finished)return {error:'This book is already finished.'};
    let readingPlan;
    if(targetId){
      const startedOn=readingDay(),{finishBy,days}=targetId;
      readingPlan=loadReadingPlan({finishBy,days,startedOn,
        startPage:readingPagePosition(book).current??0,pace:Math.round(recentReadingPace(book).pace)});
      if(!readingPlan)return {error:'Choose a finish date today or later and at least one reading day.'};
    }
    const bookmark=pageBookmark(book.library?.bookmark);
    if(bookmark.active)delete bookmark.active.target;
    if(bookmark.last)delete bookmark.last.target;
    update(book,{readingPlan,bookmark});
    return {bookId:id,changes:{libraryBooks}};
  }
  if(action==='goal'){
    const {page,day}=targetId,maximum=bookPageCount(book);
    if(!pageCount(page)||!validReadingDay(day)||maximum&&page>maximum){
      return {error:'Enter a valid target page within the book.'};
    }
    update(book,{pageGoal:{page,day}});
    return {bookId:id,changes:{libraryBooks}};
  }
  if(action==='return'){
    update(book,{lender:'',returnBy:''});
    return {bookId:id,changes:{libraryBooks}};
  }
  if(action==='loan'){
    if(!cleanText(targetId?.lender,120))return {error:'Enter who lent you the book.'};
    update(book,{lender:targetId.lender,returnBy:targetId.returnBy});
    return {bookId:id,changes:{libraryBooks}};
  }
  if(action==='archive'||action==='restore'){
    update(book,{archived:action==='archive'});
    return {bookId:id,changes:{libraryBooks}};
  }
  if(action==='favorite'){
    update(book,{favorite:!book.library?.favorite});
    return {bookId:id,changes:{libraryBooks}};
  }
  if(action==='move'||action==='place'){
    const from=[...slots].find(([,item])=>item===book)[0];
    const to=action==='place'?targetId:[...slots].find(([,item])=>item.id===targetId)?.[0];
    if(!Number.isInteger(to)||to<0||to>=rows*booksPerShelf||to===from)return {error:'Choose another position.'};
    const displaced=slots.get(to);
    if(displaced?.bookend)return {error:'Move the bookend before using that slot.'};
    slots.delete(from);
    if(displaced)slots.set(from,displaced);
    slots.set(to,book);
    for(const [position,item] of slots)if(!item.bookend)update(item,{shelfOrder:position});
    return {bookId:id,changes:{libraryBooks}};
  }
  if(action!=='delete')return {error:'Unknown shelf action.'};
  const matches=(title,author)=>bookKey(title,author)===id;
  const finished=state.finishedBooks.filter(item=>matches(item.title,item.author));
  const rewards=new Set([id,...finished.map(item=>item.id)]);
  return {bookId:id,changes:{
    libraryBooks:libraryBooks.filter(item=>item.id!==id),
    recentReadingBooks:relinkRecentReadingBooks(state.recentReadingBooks,id,''),
    finishedBooks:state.finishedBooks.filter(item=>!finished.includes(item)),
    gardenGrowth:state.gardenGrowth.filter(item=>item.kind!=='book'||!rewards.has(item.sourceId)),
    dailyRituals:Object.fromEntries(Object.entries(state.dailyRituals).map(([date,day])=>
      matches(day.annotate?.title,day.annotate?.author)?[date,{...day,annotate:{done:day.annotate.done===true}}]:[date,day])),
    readingNotes:state.readingNotes.filter(note=>!matches(note.bookTitle,note.bookAuthor)),
    stickyNotes:state.stickyNotes.map(note=>note.related?.some(item=>item.kind==='book'&&item.id===id)?
      {...note,related:note.related.filter(item=>item.kind!=='book'||item.id!==id)}:note),
    readingCollections:loadReadingCollections(state.readingCollections.map(group=>({...group,books:group.books.filter(key=>key!==id)})))
  }};
}

export function countReadingChapters(rituals){
  return readingShelf(rituals).reduce((total,book)=>{
    const ranges=[],names=new Set();
    for(const chapter of book.chapters){
      const match=normalized(chapter).match(/^(?:chapters?\s+)?(\d{1,5})(?:\s*[-–—]\s*(\d{1,5}))?$/);
      if(!match){names.add(normalized(chapter));continue;}
      const start=Number(match[1]),end=Number(match[2]||match[1]);
      if(end>=start)ranges.push({start,end});
      else names.add(normalized(chapter));
    }
    ranges.sort((a,b)=>a.start-b.start);
    let last=-1, count=names.size;
    for(const {start,end} of ranges){
      count+=Math.max(0,end-Math.max(last,start-1));
      last=Math.max(last,end);
    }
    return total+count;
  },0);
}

function readingPageLogs(book){
  return book.entries.flatMap(entry=>{
    const match=normalized(entry.position).match(/^(?:page\s+|p\.?\s*)?(\d{1,6})$/);
    return match?[{page:Number(match[1]),date:entry.date,at:entry.positionSavedAt}]:[];
  });
}
export function readingPagePosition(book,logs=readingPageLogs(book)){
  const total=bookPageCount(book);
  const log=logs[0];
  const {page:bookmarkPage,at:bookmarkAt}=currentPageBookmark(book.library?.bookmark)||{};
  const bookmarkDay=bookmarkAt?readingDay(new Date(bookmarkAt)):'';
  const newerBookmark=bookmarkDay&&(!log||bookmarkDay>log.date||bookmarkDay===log.date&&bookmarkAt>=(log.at||0));
  const page=newerBookmark?bookmarkPage:log?.page??bookmarkPage;
  const current=page===undefined?undefined:Math.min(total??Infinity,page);
  return {current,total,remaining:total&&current!==undefined?total-current:undefined};
}
function recentReadingPace(book,logs=readingPageLogs(book)){
  const bookmark=book.library?.bookmark;
  const sittings=(bookmark?.sessions||[bookmark?.last]).filter(item=>item?.finishedAt&&item.to>item.from)
    .map(item=>({date:readingDay(new Date(item.finishedAt)),pages:item.to-item.from}));
  const advances=logs.slice(0,-1).flatMap(({page,date},index)=>{
    const earlier=logs[index+1],pages=page-earlier.page;
    return pages>0&&!sittings.some(item=>item.date>=earlier.date&&item.date<=date)?[{date,pages}]:[];
  });
  const samples=[...sittings.reverse(),...advances].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5).map(item=>item.pages);
  return {samples,pace:samples.length?samples.reduce((sum,pages)=>sum+pages,0)/samples.length:0};
}
export function readingForecast(book){
  const logs=readingPageLogs(book),{current,total,remaining}=readingPagePosition(book,logs);
  if(remaining===undefined)return null;
  const {samples:advances,pace}=recentReadingPace(book,logs);
  const range=advances.length>1&&remaining?[Math.ceil(remaining/Math.max(...advances)),Math.ceil(remaining/Math.min(...advances))]:null;
  return {current,total,remaining,samples:advances.length,pace,range,sittings:remaining===0?0:pace?Math.ceil(remaining/pace):null};
}

function forecastMarkup(book){
  const forecast=readingForecast(book);
  if(!forecast)return '';
  const {current,total,remaining,sittings,pace,samples,range}=forecast;
  const percentage=remaining?Math.min(99,Math.round(current/total*100)):100;
  const prediction=!remaining?'Finished':sittings===null?'Finish a sitting or log another page position to estimate your pace.':
    range&&range[0]!==range[1]?`About ${range[0]}–${range[1]} sittings left, based on your fastest and slowest recent advances.`:
    `About ${sittings} ${sittings===1?'sitting':'sittings'} left at ${Math.round(pace)} pages per sitting.`;
  return `<section class="reading-forecast"><h4>Reading progress</h4>
    <p class="reading-progress-summary"><strong>${percentage}% read</strong> · ${remaining} ${remaining===1?'page':'pages'} left</p>
    <p>Page ${current} of ${total}${prediction?' · '+prediction:''}${samples&&remaining?` Based on ${samples} recent ${samples===1?'sitting or page advance':'sittings or page advances'}.`:''}</p></section>`;
}

const readingWeekdayNames=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const readingPlanDate=new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric'});
const pageRange=({from,to})=>from===to?`Page ${to}`:`Pages ${from}–${to}`;
function readingPlanMarkup(book,offset){
  const goal=book.library?.readingPlan,today=readingDay();
  const progress=readingPagePosition(book);
  const plan=goal&&readingWeekPlan(goal,{...progress,pace:recentReadingPace(book).pace,offset});
  const rows=plan?.rows||[];
  const noRoom=plan?.remaining>0&&!plan.available;
  const atRisk=plan?.atPace&&plan.atPace>goal.finishBy;
  return `<section class="reading-week-plan">
    ${goal?`<h4 tabindex="-1">Reading plan</h4><p class="reading-plan-deadline">Finish by <time datetime="${goal.finishBy}">${formatDay(goal.finishBy)}</time> · ${goal.days.map(day=>readingWeekdayNames[day]).join(', ')}</p>
      ${!plan?'<p>Add the total page count in Edit library entry to generate page ranges.</p>':!plan.remaining?'<p>You’ve reached the last page.</p>':`
        ${plan.behind?`<p class="reading-plan-adjusted">${plan.behind} ${plan.behind===1?'page':'pages'} behind the original plan. Targets below start from ${progress.current===undefined?'the beginning':`page ${progress.current}`}.</p>`:''}
        ${noRoom?'<p class="reading-plan-adjusted">No selected reading days remain by your deadline. These targets continue on your next available days.</p>':''}
        ${atRisk||noRoom&&!plan.typical?`<p class="reading-plan-adjusted">${plan.typical?`At your recent pace of ${plan.typical} pages per sitting, you’d finish around ${formatDay(plan.atPace)}.`:`Estimated catch-up finish ${formatDay(plan.finish)}.`}${atRisk&&plan.required?` The deadline needs about ${plan.required} pages per available day.`:''}</p>`:
          !noRoom?`<p>${plan.typical?`Recent pace · ${plan.typical} pages per sitting.`:'Targets are split evenly until you log some reading.'} Planned finish ${formatDay(plan.finish)}.</p>`:''}
        <ol class="reading-plan-targets">${rows.map(row=>`<li><time datetime="${row.date}">${row.date===plan.today?'Today':readingPlanDate.format(new Date(row.date+'T12:00:00'))}</time><strong>${pageRange(row)}${row.carried?`<small> · ${row.carried} carried over</small>`:''}</strong></li>`).join('')}</ol>
        ${plan.sittings>readingPlanBatchSize?`<nav class="reading-plan-navigation" aria-label="Reading targets"><button type="button" data-reading-plan-page="${plan.offset-readingPlanBatchSize}" ${plan.offset?'':'disabled'}>Earlier</button><span>${plan.offset+1}–${plan.offset+rows.length} of ${plan.sittings} sittings</span><button type="button" data-reading-plan-page="${plan.offset+readingPlanBatchSize}" ${plan.offset+rows.length<plan.sittings?'':'disabled'}>Later</button></nav>`:''}
      `}`:''}
    <details class="reading-plan-editor"><summary>${goal?'Edit reading plan':'Set a reading plan'}</summary>
      <form id="reading-plan-form"><label>Finish by<input name="finishBy" type="date" min="${today}" value="${goal?.finishBy||''}" required></label>
        <fieldset><legend>Days you can read</legend><div class="reading-plan-days">${readingWeekdays.map(day=>`<label><input type="checkbox" name="day" value="${day}" ${!goal||goal.days.includes(day)?'checked':''}> ${readingWeekdayNames[day]}</label>`).join('')}</div></fieldset>
        <p>${progress.total?'Save your page or finish a sitting to refresh the targets.':'Set your goal now and add the book’s total pages to see targets.'}</p>
        <div class="reading-plan-navigation"><button type="submit" value="save">Save reading plan</button>${goal?'<button type="submit" value="remove" formnovalidate>Remove plan</button>':''}</div>
        <p data-reading-plan-error role="alert" hidden></p>
      </form></details>
  </section>`;
}

const tierBadges={
  dud:{label:'Poop',art:'<path fill="#a76539" stroke="#f8c895" stroke-width="1.3" d="M7.1 11.3c-1.3-2 .4-3.7 2.4-3.8C9 5.7 10.5 4.2 13.8 3c-.6 1.7-.2 3 1.5 4 1.6.9 2.1 2.5 1.4 4.1 3.1.1 4.4 2.5 3.2 4.4 1.1.4 2.1 1.6 2.1 3 0 1.6-1 2.4-2.8 2.4H4.8c-1.8 0-2.8-.8-2.8-2.4 0-1.4 1-2.6 2.1-3-1.1-1.9.3-4.3 3-4.2Z"/><circle fill="#fff0d1" cx="9" cy="14.8" r="1"/><circle fill="#fff0d1" cx="15" cy="14.8" r="1"/><path stroke="#fff0d1" stroke-width="1.2" stroke-linecap="round" d="M10 17.2q2 2 4 0" fill="none"/>'},
  bronze:{label:'Bronze',art:'<circle cx="12" cy="12" r="9" fill="#9a5b3d" stroke="#f2bb87" stroke-width="1.5"/><circle cx="12" cy="12" r="6.2" fill="none" stroke="#edab75"/><path fill="#ffe0ab" d="m12 7.8 1.2 2.8 3 .2-2.3 2 .7 3L12 14.2l-2.6 1.6.7-3-2.3-2 3-.2Z"/>'},
  silver:{label:'Silver',art:'<path fill="#a7c3d5" stroke="#f3fbff" stroke-width="1.5" d="M12 2.9 20 6v5.6c0 4.5-3.5 7.7-8 9.5-4.5-1.8-8-5-8-9.5V6Z"/><path fill="none" stroke="#31485a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="m8 10 4 4 4-4"/>'},
  gold:{label:'Gold',art:'<path fill="#d19027" stroke="#ffeb9e" stroke-width="1.4" stroke-linejoin="round" d="m9 14-3 7 4-1 2 2 1-6m2-2 3 7-4-1-2 2-1-6"/><circle cx="12" cy="9.5" r="6.5" fill="#ffcd55" stroke="#fff3b9" stroke-width="1.4"/><path stroke="#885413" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="none" d="m8.5 9.3 2.4 2.4 4.7-4.5"/>'},
  crystal:{label:'Crystal',art:'<path fill="#5be2d4" stroke="#e0fff5" stroke-width="1.45" stroke-linejoin="round" d="m6 4.5 12 0 4 5L12 21 2 9.5Z"/><path fill="#147d98" d="m2.5 9.5 9.5 10.8-3.6-10.8Zm13.1 0L12 20.3l9.5-10.8Z"/><path fill="none" stroke="#e3fff7" stroke-width="1.15" stroke-linejoin="round" d="M2.7 9.5h18.6m-14.8-5 2 5L12 21l3.5-11.5 2-5"/>'},
  aurora:{label:'Aurora',art:'<circle cx="12.1" cy="11.9" r="6.2" fill="#d69bff" stroke="#fff2ff" stroke-width="1.3"/><path fill="none" stroke="#fff1a5" stroke-width="1.65" stroke-linecap="round" d="M6.6 10.4C2.7 13.1.9 15.6 2 17q2.2 2.7 11.7-2.8C20 10.4 23 6.7 21.7 5.5q-1.1-1-3.5 0"/><path fill="#fff9c9" d="M4 2.2 4.7 4 6.5 4.7 4.7 5.4 4 7.2 3.3 5.4 1.5 4.7 3.3 4Zm15.8 14.4.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7Z"/>'},
  unrated:{label:'Unrated',art:'<path fill="none" stroke="#eee8ce" stroke-width="1.6" stroke-linejoin="round" d="M7 4h10v16l-5-4-5 4Z"/>'}
};
function tierBadge(tier){
  return `<svg class="reading-tier-badge" data-tier="${tier}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${tierBadges[tier].art}</svg>`;
}
function stars(rating,{number=true}={}){
  if(!rating)return '';
  const tier=ratingTier(rating);
  return `<span class="reading-rating" data-tier="${tier}" role="img" aria-label="${rating} out of 5 stars · ${tierBadges[tier].label}">${tierBadge(tier)}<span class="reading-stars" aria-hidden="true">
    ${Array.from({length:rating>5?6:5},(_,index)=>{
      const fill=Math.max(0,Math.min(1,rating-index))*100;
      const shape=index===5?'M12 0 15 8.5 24 12l-9 3.5L12 24l-3-8.5L0 12l9-3.5Z':'m12 1 3.4 7 7.6 1-5.5 5.5 1.3 7.6-6.8-3.6-6.8 3.6 1.3-7.6L1 9l7.6-1Z';
      const svg=`<svg viewBox="0 0 24 24" focusable="false"><path fill="currentColor" d="${shape}"/></svg>`;
      return `<span class="reading-star" style="--star-fill:${fill.toFixed(0)}%">${svg}${svg}</span>`;
    }).join('')}</span>${number?`<b aria-hidden="true">${rating}<small>/5</small></b>`:''}</span>`;
}
function ratingInput(label,rating){
  return `<div class="reading-rating-editor">
    <label>${label}<input type="number" name="rating" inputmode="decimal" min="1" max="6" step="0.1" placeholder="Unrated" value="${rating??''}"></label>
    <div class="reading-rating-int" aria-label="Quick star ratings" role="group">${[1,2,3,4,5,6].map(value=>
      `<button type="button" data-book-stars="${value}" aria-label="Rate ${value} out of 5" title="${value}/5">${value===6?'✦':value}</button>`).join('')}</div>
    <span data-rating-preview>${stars(rating)||'<small>1–6 · tenths allowed</small>'}</span>
  </div>`;
}
const bookStatus=book=>book.finished?'finished':book.library?.status||(book.entries.length?'reading':'want');
const statusLabels={...libraryStatuses,finished:'Finished'};
function bookMonogram(title){return title.trim().split(/\s+/).slice(0,2).map(word=>Array.from(word)[0]).join('').toUpperCase();}
const coverNumber=book=>Array.from(book.id).reduce((sum,char)=>(sum+char.codePointAt(0))%5,0);
function spineWidth(book){
  const pages=book.finished?.totalPages??book.library?.totalPages??book.entries.find(entry=>entry.totalPages)?.totalPages??350;
  return Math.max(25,Math.min(56,Math.round(23+pages/35)));
}
const bookAttributes=book=>`data-tier="${ratingTier(book.finished?.rating)}" data-cover="${coverNumber(book)}"`;
function coverArt(book){
  return `<span class="reading-cover" ${bookAttributes(book)}>
    <span class="reading-cover-foil" aria-hidden="true">${escape(bookMonogram(book.title))}</span>
    <strong>${escape(book.title)}</strong><small>${escape(book.author)}</small>
    ${stars(book.finished?.rating)||`<span class="reading-cover-state">${statusLabels[bookStatus(book)]}</span>`}
  </span>`;
}

function pageLookupMarkup(){
  return `<div class="reading-page-lookup">
    <label>ISBN (optional)<input name="lookupISBN" inputmode="text" maxlength="25" placeholder="For your edition’s page count"></label>
    <button type="button" data-lookup-pages>Find pages on Open Library</button>
    <p data-lookup-status role="status" hidden></p>
    <div data-lookup-results></div>
  </div>`;
}

export function installReadingShelf({root,storage,getRituals,getNotes,saveNotes,getLibrary,saveLibrary,manageBook,getShelfRows,getBookends,openCalendar,linkedNotes=()=>'',getFinished,bookReward,finishBook,saveBook,mergeBooks,getCollections,saveCollections,getRecentBooks,rememberBook,notify}){
  let noteDraft,reviewDraft;
  root.innerHTML=`<div class="reading-wrap">
    <header class="reading-heading"><div><h2 id="reading-heading">My library</h2><p id="reading-count"></p></div>
      <div class="reading-actions"><button type="button" id="reading-collections-toggle" aria-expanded="false" aria-controls="reading-collections">Collections</button>
      <button type="button" id="reading-review">Review queue</button><button type="button" id="reading-compare-notes" aria-haspopup="dialog">Compare notes</button><button type="button" id="reading-calendar">Calendar</button>
      <button type="button" id="reading-add-book">+ Add book</button></div></header>
    <p class="sr-only" id="reading-note-status" role="status"></p>
    <section id="reading-recent" aria-labelledby="reading-recent-heading" hidden><h3 id="reading-recent-heading">Recently opened</h3><div id="reading-recent-books"></div></section>
    <section id="reading-collections" aria-label="Reading collections" hidden></section>
    <section class="reading-books" aria-label="Bookshelf">
      <div class="reading-room-bar">
        <label>Library room<select id="reading-room-picker"></select></label>
        <label id="reading-room-finish-field" hidden>Shelf finish<select id="reading-room-finish">${Object.entries(roomFinishes).map(([id,name])=>
          `<option value="${id}">${name}</option>`).join('')}</select></label>
        <button id="reading-index-toggle" type="button" aria-expanded="false" aria-controls="reading-index">A–Z index</button>
      </div>
      <div class="reading-shelf-tools">
        <div class="reading-filters" role="group" aria-label="Filter bookshelf">
          <button type="button" data-reading-filter="all" aria-pressed="true">All books</button>
          <button type="button" data-reading-filter="reading" aria-pressed="false">Reading</button>
          <button type="button" data-reading-filter="want" aria-pressed="false">Want to read</button>
          <button type="button" data-reading-filter="finished" aria-pressed="false">Finished</button>
          <button type="button" data-reading-filter="favorites" aria-pressed="false"><span aria-hidden="true">♥</span> Favorites</button>
          <button type="button" data-reading-filter="archived" aria-pressed="false">Archived</button>
          <button type="button" data-reading-filter="borrowed" aria-pressed="false">Borrowed</button>
        </div>
        <label class="sr-only" for="reading-search">Find a book</label><input type="search" id="reading-search" placeholder="Find a book">
        <label class="reading-sort"><span class="sr-only">Sort books</span><select id="reading-sort"><option value="shelf">Shelf order</option><option value="last">Recent activity</option><option value="title">Title</option><option value="finished">Finish date</option><option value="rating">Rating</option></select></label>
      </div>
      <section id="reading-index" aria-label="A–Z index" hidden>
        <nav id="reading-index-letters" aria-label="Browse by letter"></nav><div id="reading-index-books"></div>
      </section>
      <button id="reading-add-shelf" type="button">+ Add shelf</button>
      <button id="reading-add-bookend" type="button" aria-haspopup="dialog">+ Add bookend</button>
      <div id="reading-books"></div>
    </section></div>
    <dialog id="reading-history" aria-labelledby="reading-detail-title"><button type="button" class="reading-dialog-close" data-reading-close aria-label="Close book">×</button><div id="reading-detail"></div></dialog>
    <dialog id="reading-library-editor" aria-labelledby="reading-library-title"></dialog>
    <dialog id="reading-quick-log" class="workspace-dialog" aria-labelledby="reading-quick-log-title"></dialog>
    <dialog id="reading-bookend-editor" class="workspace-dialog" aria-labelledby="reading-bookend-title"></dialog>`;
  const search=root.querySelector('#reading-search');
  const list=root.querySelector('#reading-books');
  const recentSection=root.querySelector('#reading-recent'),recentList=root.querySelector('#reading-recent-books');
  let recentMarkup='';
  const details=root.querySelector('#reading-history'),history=details.querySelector('#reading-detail');
  const libraryEditor=root.querySelector('#reading-library-editor');
  const quickLog=root.querySelector('#reading-quick-log');
  const addBook=root.querySelector('#reading-add-book'),addShelf=root.querySelector('#reading-add-shelf');
  const addBookend=root.querySelector('#reading-add-bookend'),bookendEditor=root.querySelector('#reading-bookend-editor');
  let selected='',review=false,editingNote='',editingBook=false,filter='all',editingLibraryId='',detailAnchor=null;
  let detailSearchReturn;
  let collectionId='',roomId='',indexLetter='',editingReread=null,visibleBooks=[],draggedBook='',readingPlanOffset=0;
  const collections=root.querySelector('#reading-collections');
  const collectionToggle=root.querySelector('#reading-collections-toggle');
  const sort=root.querySelector('#reading-sort');
  const reviewButton=root.querySelector('#reading-review');
  const roomPicker=root.querySelector('#reading-room-picker'),roomFinish=root.querySelector('#reading-room-finish');
  const indexToggle=root.querySelector('#reading-index-toggle'),index=root.querySelector('#reading-index');
  const letters=root.querySelector('#reading-index-letters'),indexBooks=root.querySelector('#reading-index-books');

  const status=root.querySelector('#reading-note-status');
  const shelf=()=>readingShelf(getRituals(),getNotes(),getFinished(),getLibrary());
  function renderRecentBooks(books){
    const byId=new Map(books.map(book=>[book.id,book]));
    const recent=getRecentBooks().map(id=>byId.get(id)).filter(Boolean);
    recentSection.hidden=!recent.length;
    const markup=recent.map(book=>{
      const subtitle=[book.author,book.library?.archived?'Archived':statusLabels[bookStatus(book)]].filter(Boolean).join(' · ');
      return `<button type="button" class="reading-recent-book" data-recent-book="${escape(book.id)}" aria-haspopup="dialog" title="${escape([book.title,subtitle].join(' · '))}">
        <span class="reading-recent-emblem" aria-hidden="true">${escape(bookMonogram(book.title))}</span>
        <span class="reading-recent-copy"><strong>${escape(book.title)}</strong><small>${escape(subtitle)}</small></span>
        ${book.finished?.rating?tierBadge(ratingTier(book.finished.rating)):''}
      </button>`;
    }).join('');
    if(recentMarkup!==markup){recentList.innerHTML=markup;recentMarkup=markup;}
  }
  const activeRoom=()=>getCollections().find(group=>group.id===roomId);
  function shelfLayout(books,room=activeRoom()){
    if(room)return readingRoomLayout(room,books);
    const slots=mainShelfSlots(books,getBookends());
    return {members:books,slots,rows:shelfRowCount(getShelfRows(),slots.keys())};
  }
  function switchRoom(id){
    roomId=id;
    search.value='';filter='all';sort.value='shelf';indexLetter='';
    render();
    list.scrollLeft=0;indexBooks.scrollTop=0;
    roomPicker.focus({preventScroll:true});
  }
  function renderIndex(books){
    if(index.hidden)return;
    const groups=new Map();
    for(const book of books){
      const key=readingIndexKey(book.title);
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(book);
    }
    const keys=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'];
    if(!groups.has(indexLetter))indexLetter=keys.find(key=>groups.has(key))||'';
    const results=(groups.get(indexLetter)||[]).sort((a,b)=>a.title.localeCompare(b.title)||a.author.localeCompare(b.author));
    const scroll=indexBooks.scrollTop;
    letters.innerHTML=keys.map(key=>`<button type="button" data-index-letter="${key}" aria-pressed="${key===indexLetter}"
      ${groups.has(key)?'':'disabled'}${key==='#'?' aria-label="Numbers and other titles"':''}>${key}</button>`).join('');
    indexBooks.innerHTML=results.length?`<ul>${results.map(book=>`<li><button type="button" data-index-book="${escape(book.id)}" aria-haspopup="dialog">
      <strong>${escape(book.title)}</strong>${book.author?`<span>${escape(book.author)}</span>`:''}</button></li>`).join('')}</ul>`:'<p>No books match this view.</p>';
    indexBooks.scrollTop=scroll;
  }
  const discussion=installReadingDiscussion(root,noteKinds);
  const comparison=installReadingComparison(root,noteKinds,query=>compareChapterNotes(shelf(),getNotes(),query));
  root.querySelector('#reading-compare-notes').onclick=event=>comparison.open(event.currentTarget);
  const notesForBook=(book,notes=getNotes())=>notes.filter(note=>bookKey(note.bookTitle,note.bookAuthor)===book.id&&withinCutoff(note.chapter,book.library?.cutoff));

  function collectionMarkup(books){
    const groups=getCollections();
    const group=groups.find(item=>item.id===collectionId);
    const names=new Map(books.map(book=>[book.id,book]));
    return `<h3>Reading collections</h3><label>Collection<select id="reading-collection-picker"><option value="">New collection</option>${groups.map(item=>
      `<option value="${escape(item.id)}" ${item===group?'selected':''}>${collectionKinds[item.kind]} · ${escape(item.name)}</option>`).join('')}</select></label>
      <form id="reading-collection-form"><label>Name<input name="name" maxlength="80" required value="${escape(group?.name)}"></label>
        <label>Type<select name="kind">${Object.entries(collectionKinds).map(([key,label])=>`<option value="${key}" ${group?.kind===key?'selected':''}>${label}</option>`).join('')}</select></label>
        <button type="submit">${group?'Save collection':'Create collection'}</button>
        ${group?'<button type="button" data-open-reading-room>Open room</button>':''}</form>
      ${group?`<ol class="reading-collection-order" aria-label="Collection order">${group.books.map((id,index)=>{
        const title=names.get(id)?.title;
        return `<li>${title?`<button type="button" data-open-collection-book="${escape(id)}">${escape(title)}</button>`:'<span>Book unavailable</span>'}
          <button type="button" data-collection-index="${index}" data-collection-move="-1" ${index===0?'disabled':''} aria-label="Move ${escape(title||'book')} up">↑</button>
          <button type="button" data-collection-index="${index}" data-collection-move="1" ${index===group.books.length-1?'disabled':''} aria-label="Move ${escape(title||'book')} down">↓</button>
          <button type="button" data-collection-index="${index}" data-collection-remove aria-label="Remove ${escape(title||'book')}">Remove</button></li>`;
      }).join('')}</ol><form id="reading-collection-add"><label>Book to add<select name="book" required><option value="">Choose a book</option>${books.filter(book=>!group.books.includes(book.id)).map(book=>
        `<option value="${escape(book.id)}">${escape([book.title,book.author].filter(Boolean).join(' · '))}</option>`).join('')}</select></label><button type="submit">Add book</button></form>`:''}`;
  }

  function saveCollection(updated){
    const all=getCollections(),existing=all.some(item=>item.id===updated.id);
    const next=existing?all.map(item=>item.id===updated.id?updated:item):[...all,updated];
    return saveCollections(loadReadingCollections(next));
  }
  function updateCollection(updated){
    if(!saveCollection(updated))return false;
    collectionId=updated.id;render();return true;
  }

  function rereadsMarkup(record){
    const entries=[...(record.rereads||[])].sort((a,b)=>b.finishedOn.localeCompare(a.finishedOn));
    const current=entries.find(item=>item.id===editingReread);
    return `<section class="reading-rereads"><h4>Reread log</h4>${entries.map(item=>`<article>
      <p><time datetime="${item.finishedOn}">${formatDay(item.finishedOn)}</time>${item.rating?stars(item.rating):''}</p>
      ${item.review?`<p class="finished-book-review">${escape(item.review)}</p>`:''}<button type="button" data-edit-reread="${escape(item.id)}">Edit reread</button></article>`).join('')}
      ${editingReread===null?'<button type="button" data-edit-reread="">Log a reread</button>':`<form id="reading-reread-form">
        <label>Reread finish date<input type="date" name="finishedOn" value="${current?.finishedOn||readingDay()}" required></label>
        ${ratingInput('Reread rating',current?.rating)}
        <label>Reread review<textarea name="review" rows="5" maxlength="6000">${escape(current?.review)}</textarea></label>
        ${passageFields(current)}
        <p role="alert" id="reread-error" hidden></p><div class="reading-note-actions"><button type="submit">Save reread</button><button type="button" data-cancel-reread>Cancel</button></div>
      </form>`}</section>`;
  }

  function passageFields(record){
    return `<label>Passage reactions<textarea name="passages" rows="3" maxlength="6000" placeholder="Chapter 4 | The conversation reads differently now.">${escape(record?.passages)}</textarea>
      <small>Use one chapter and reaction per line, separated by |, so the spoiler cutoff can filter them.</small></label>`;
  }
  function checkPassages(form){
    const field=form.elements.passages;
    const lines=field.value.split(/\r?\n/).filter(line=>line.trim());
    if(lines.length===readingPassages(field.value).length)return true;
    field.setCustomValidity('Use one chapter and reaction per line, separated by |.');
    field.reportValidity();return false;
  }

  function comparisonColumns(book,reread){
    const first=book.finished,cutoff=book.library?.cutoff;
    const ratingDiff=first.rating&&reread.rating?Number((reread.rating-first.rating).toFixed(1)):null;
    function column(record,label){
      const reactions=readingPassages(record.passages).filter(p=>withinCutoff(p.chapter,cutoff));
      const passages=reactions.map(p=>`<li><strong>${escape(p.chapter)}</strong><p>${escape(p.text)}</p></li>`).join('');
      return `<article><h5>${label}</h5><time datetime="${record.finishedOn}">${formatDay(record.finishedOn)}</time>
        <div>${stars(record.rating)||'Unrated'}</div>
        ${!cutoff&&record.review?`<p class="finished-book-review">${escape(record.review)}</p>`:''}
        ${!cutoff&&record.takeaway?`<p class="finished-book-review">${escape(record.takeaway)}</p>`:''}
        ${passages?`<ul>${passages}</ul>`:'<p>No visible passage reactions.</p>'}</article>`;
    }
    return `${cutoff?`<p>Showing chapter-tagged reactions through chapter ${cutoff}. General reviews are hidden while the cutoff is on.</p>`:''}
      ${ratingDiff===null?'':`<p>Rating change: ${ratingDiff>0?'+':''}${ratingDiff}</p>`}
      <div class="reading-compare-columns">${column(first,'First read')}${column(reread,'Reread')}</div>`;
  }

  function rereadComparison(book){
    const rereads=[...book.finished.rereads].sort((a,b)=>b.finishedOn.localeCompare(a.finishedOn));
    return `<details class="reading-merge"><summary>Compare first read and reread</summary>
      <label>Reread<select id="reading-compare-reread">${rereads.map(item=>`<option value="${escape(item.id)}">${formatDay(item.finishedOn)}${item.rating?` · ${item.rating}/5`:''}</option>`).join('')}</select></label>
      <section id="reading-compare-result">${comparisonColumns(book,rereads[0])}</section></details>`;
  }

  function previewContext(book){
    const now=new Date(),day=readingDay(now);
    const progress=readingPagePosition(book);
    const {last,goal,goalType}=book.entries.length||book.library?.pageGoal?annotationContext(getRituals(),day,book):{};
    const plan=book.library?.readingPlan;
    const target=!book.finished&&plan?readingWeekPlan(plan,{...progress,pace:recentReadingPace(book).pace},now)?.rows[0]:null;
    const explicit=!book.finished&&goal&&(goalType!=='page'||Number(goal)>(progress.current||0));
    const place=[progress.current?`page ${progress.current}`:'',book.library?.bookmark?.chapter].filter(Boolean).join(' · ');
    return {
      bookmark:place?`Resume at ${place}`:last?`Left off at ${last}`:'',
      goal:explicit?`${goalType==='page'?'Page':'Chapter'} ${goal}`:target?`Page ${target.to} · ${target.date===day?'Today':formatDay(target.date)}`:''
    };
  }
  function fillSpinePreview(event){
    const button=event.target.closest('[data-reading-book]');
    if(!button||list.classList.contains('reading-reordering'))return;
    const preview=button.querySelector('.reading-spine-preview');
    if(preview.hasChildNodes())return;
    const book=visibleBooks.find(item=>item.id===button.dataset.readingBook);
    if(!book)return;
    const {bookmark,goal}=previewContext(book);
    preview.innerHTML=`${coverArt(book)}<span class="reading-preview-context">
      <span>${escape(bookmark||'No bookmark yet')}</span>
      ${book.finished?'':`<span>${goal?'Next · '+escape(goal):'No reading goal yet'}</span>`}</span>`;
  }
  function readingCarryMarkup(offer){
    const {from,missedTo,next,carry}=offer;
    return `<div class="reading-carry" aria-labelledby="reading-carry-title">
      <strong id="reading-carry-title">Carry unfinished pages forward?</strong>
      <p>${pageRange({from,to:missedTo})} remain. Next reading day: ${formatDay(carry.date)}.</p>
      <dl><div><dt>Previous target</dt><dd>${next?pageRange(next):'No later target'}</dd></div>
        <div><dt>With carry-over</dt><dd>${pageRange({from,to:carry.to})}</dd></div></dl>
      <div class="reading-carry-actions"><button type="button" data-reading-carry="apply">Carry to next sitting</button>
        <button type="button" data-reading-carry="keep">Use recalculated plan</button></div>
    </div>`;
  }
  function bookmarkMarkup(book){
    const {active,last}=book.library?.bookmark||{};
    const maximum=bookPageCount(book)||100000;
    const progress=readingPagePosition(book),{current}=progress;
    const offer=!book.finished&&readingCarryOffer(book.library?.readingPlan,book.library?.bookmark,progress);
    const minutes=last?Math.round(last.duration/60000):0;
    const duration=minutes?minutes+' min':'Less than a minute';
    const {bookmark,goal}=previewContext(book);
    return `<section class="reading-resume reading-bookmark"><h4>Reading bookmark</h4>
      ${bookmark?`<strong>${escape(bookmark)}</strong>`:''}
      ${goal?`<span>Next reading goal · ${escape(goal)}</span>`:''}
      ${active?.target?`<span>Planned for this sitting · ${pageRange(active.target)}</span>`:''}
      ${last?`<span>Last sitting · ${duration} · pages ${last.from}–${last.to}</span>`:''}
      <form id="reading-bookmark-form"><label>${active?'Ending page':'Page'}<input name="page" type="number" min="${active?.page||1}" max="${maximum}" value="${Math.min(Math.max(current||1,active?.page||1),maximum)}" required></label>
        <button value="${active?'finish':'start'}">${active?'End sitting':'Start sitting'}</button>
        ${active?'<button value="cancel" formnovalidate>Cancel sitting</button>':'<button value="position">Save page</button>'}
      </form><p role="alert" data-bookmark-error hidden></p>${offer?readingCarryMarkup(offer):''}</section>`;
  }

  function finishedMarkup(record){
    const hasReview=record.review||record.takeaway||record.rating;
    const lamp=bookReward(record.id)?' · Lantern lit':'';
    return `<section class="finished-book" aria-labelledby="finished-book-title">
      <h4 id="finished-book-title">Finished book</h4>
      <p><time datetime="${record.finishedOn}">${escape(formatDay(record.finishedOn))}</time>${record.totalPages?` · ${record.totalPages} pages`:''}${lamp}</p>
      ${editingBook?`<form id="finished-book-form">
        <div class="finished-book-fields">
          <label>Book title<input name="title" maxlength="250" required value="${escape(record.title)}"></label>
          <label>Author<input name="author" maxlength="200" value="${escape(record.author)}"></label>
          <label>Finish date<input type="date" name="finishedOn" required value="${record.finishedOn}"></label>
          <label>Total pages<input type="number" name="totalPages" min="1" max="100000" value="${record.totalPages??''}"></label>
        </div>
        ${pageLookupMarkup()}
        ${ratingInput('Rating',record.rating)}
        <label>Final review<textarea name="review" maxlength="6000" rows="7" placeholder="What did you think of the book?">${escape(record.review)}</textarea></label>
        ${passageFields(record)}
        <label>Main takeaway<textarea name="takeaway" maxlength="500" rows="2" placeholder="What do you want to remember?">${escape(record.takeaway)}</textarea></label>
        <p role="alert" id="finished-book-error" hidden></p>
        <div class="reading-note-actions"><button type="submit">Save finished book</button><button type="button" data-finished-cancel>Close editor</button></div>
      </form>`:`<div class="reading-note-actions">
        <button type="button" data-edit-finished="title">Edit book details</button>
        <button type="button" data-edit-finished="review">${hasReadingDraft(storage,'review',record.id)?'Resume final review draft':hasReview?'Edit final review':'Write final review'}</button></div>
        ${hasReview?`<h4>Final review</h4>${stars(record.rating)}
          ${record.review?`<p class="finished-book-review">${escape(record.review)}</p>`:''}
          ${record.takeaway?`<p class="finished-book-review"><strong>Main takeaway</strong><br>${escape(record.takeaway)}</p>`:''}`:''}`}
    </section>`;
  }

  function noteList(notes,showBook=false){
    return `<ul class="reading-note-list">${notes.map(note=>`<li>
      <p class="reading-note-meta">${showBook?`${escape(note.bookTitle)} · `:''}${escape(note.chapter)} · ${noteKinds[note.kind]}</p>
      <p class="reading-note-text">${escape(note.text)}</p>
      ${note.themes?.length?`<ul class="reading-theme-tags" aria-label="Themes">${note.themes.map(theme=>`<li>${escape(theme)}</li>`).join('')}</ul>`:''}
      ${note.queued?`<p>${note.reviewDue&&note.reviewDue>readingDay()?`Due ${formatDay(note.reviewDue)}`:'Due now'}</p>`:''}
      <div class="reading-note-actions">
        <button type="button" data-copy-chapter-reference="${escape(note.id)}">Copy chapter reference</button>
        ${showBook?`<button type="button" data-review-result="again" data-note-review="${escape(note.id)}">Again tomorrow</button>
          <button type="button" data-review-result="remembered" data-note-review="${escape(note.id)}">Remembered</button>`:''}
        <button type="button" data-note-review="${escape(note.id)}" data-review-result="${note.queued?'remove':'schedule'}">${note.queued?'Remove from queue':'Schedule review'}</button>
        ${showBook?'':`<button type="button" data-note-edit="${escape(note.id)}">${hasReadingDraft(storage,'note',note.id)?'Resume note draft':'Edit'}</button>`}
      </div></li>`).join('')}</ul>`;
  }

  function noteEditor(book,notes){
    const note=notes.find(item=>item.id===editingNote);
    const suggestedChapters=book.chapters.filter(chapter=>withinCutoff(chapter,book.library?.cutoff));
    const marked=book.library?.bookmark?.chapter;
    const chapter=note?.chapter||(marked&&withinCutoff(marked,book.library?.cutoff)?marked:'')||
      book.entries.flatMap(entry=>entry.chapters.filter(c=>withinCutoff(c,book.library?.cutoff)).slice(-1))[0]||'';
    return `<section class="reading-notes"><div class="reading-chapter-heading"><h4>Chapter notes</h4>
      <button type="button" data-reading-discussion aria-haspopup="dialog">Discussion sheet</button></div>
      <details data-chapter-note-editor ${note?'open':''}><summary>${note?'Edit chapter note':hasReadingDraft(storage,'new-note',book.id)?'Resume chapter note draft':'Add chapter note'}</summary>
        <form id="reading-note-form">
          <label>Chapter<input name="chapter" maxlength="120" required list="reading-note-chapters" value="${escape(chapter)}"></label>
          <datalist id="reading-note-chapters">${suggestedChapters.map(item=>`<option value="${escape(item)}"></option>`).join('')}</datalist>
          <label>Type<select name="kind">${Object.entries(noteKinds).map(([value,label])=>`<option value="${value}" ${note?.kind===value?'selected':''}>${label}</option>`).join('')}</select></label>
          <label>Note<textarea name="text" maxlength="2000" required rows="4">${escape(note?.text)}</textarea></label>
          <label>Themes <span>(optional)</span><input name="themes" maxlength="400" value="${escape(note?.themes?.join(', '))}" placeholder="Identity, loyalty">
            <small>Separate themes with commas.</small></label>
          <label class="reading-note-check"><input name="queued" type="checkbox" ${note?.queued?'checked':''}> Schedule chapter review</label>
          <div class="reading-note-actions"><button type="submit">Save note</button>${note?'<button type="button" data-note-cancel>Close editor</button><button type="button" data-note-delete>Delete note</button>':''}</div>
        </form></details>${noteList(notes)}</section>`;
  }

  function saveEditorDrafts(){
    const noteSaved=noteDraft?.save(),reviewSaved=reviewDraft?.save();
    return noteSaved!==false&&reviewSaved!==false;
  }
  function render(){
    if(!saveEditorDrafts())return;
    noteDraft=null;reviewDraft=null;
    comparison.refresh();
    const query=normalized(search.value);
    const notes=getNotes(),{due,upcoming}=chapterReviewQueue(notes,getLibrary());
    reviewButton.textContent=`Review queue${due.length?` (${due.length})`:''}`;
    for(const button of root.querySelectorAll('[data-reading-filter]'))button.setAttribute('aria-pressed',String(button.dataset.readingFilter===filter));
    const all=shelf();
    renderRecentBooks(all);
    const room=activeRoom();
    if(!room)roomId='';
    const roomOptions='<option value="">Main library</option>'+getCollections().map(group=>
      `<option value="${escape(group.id)}">${escape(group.name)} · ${collectionKinds[group.kind]}</option>`).join('');
    if(roomPicker.dataset.options!==roomOptions){roomPicker.innerHTML=roomOptions;roomPicker.dataset.options=roomOptions;}
    roomPicker.value=roomId;
    const layout=shelfLayout(all,room),{members,slots,rows}=layout;
    roomFinish.parentElement.hidden=!room;
    roomFinish.value=layout.room?.finish||'cedar';
    list.dataset.roomFinish=layout.room?.finish||'';
    root.querySelector('#reading-count').textContent=members.length?`${members.length} ${members.length===1?'book':'books'} · ${members.filter(book=>book.finished).length} finished`:'';
    if(!collections.hidden)collections.innerHTML=collectionMarkup(all);
    const finishedOn=book=>[book.finished?.finishedOn||'',...(book.finished?.rereads||[]).map(item=>item.finishedOn)].sort().at(-1);
    const last=book=>[book.entries[0]?.date||'',book.library?.addedOn||'',finishedOn(book)].sort().at(-1);
    const books=members.filter(book=>(filter==='borrowed'?book.library?.lender:filter==='archived'?book.library?.archived:!book.library?.archived&&
      (filter==='all'||filter==='favorites'&&book.library?.favorite||bookStatus(book)===filter))&&normalized(`${book.title} ${book.author}`).includes(query));
    books.sort((a,b)=>{
      if(sort.value==='shelf')return room?0:shelfOrder(a,b);
      if(sort.value==='title')return a.title.localeCompare(b.title)||a.author.localeCompare(b.author);
      if(sort.value==='rating'&&(a.finished?.rating||0)!==(b.finished?.rating||0))return (b.finished?.rating||0)-(a.finished?.rating||0);
      if(sort.value==='finished'&&finishedOn(a)!==finishedOn(b))return finishedOn(b).localeCompare(finishedOn(a));
      return last(b).localeCompare(last(a))||a.title.localeCompare(b.title);
    });
    const current=all.find(book=>book.id===selected);
    const arranged=sort.value==='shelf'&&filter==='all'&&!query;
    addShelf.hidden=addBookend.hidden=!arranged;
    renderIndex(books);
    list.classList.toggle('reading-spatial-shelf',arranged);
    list.classList.toggle('reading-shelf-empty',!arranged&&!books.length);
    visibleBooks=arranged?[...slots].sort(([a],[b])=>a-b).map(([,book])=>book).filter(book=>!book.bookend&&!book.library?.archived):books;
    const now=new Date();
    const bookMarkup=book=>{
      const status=borrowedReturnStatus(book.library,now),day=book.library?.returnBy;
      const due=status?`${status==='overdue'?'Overdue since':'Due'} ${formatDay(day)}${status==='week'?' · This week':''}`:'';
      const rating=book.finished?.rating?`${book.finished.rating}/5 · ${tierBadges[ratingTier(book.finished.rating)].label}`:'';
      const label=[book.title,book.author,rating,book.library?.favorite?'Favorite':'',due].filter(Boolean).join(' · ');
      return `<div class="reading-spine-item" style="--book-width:${spineWidth(book)}px"><button type="button" class="reading-spine-button" ${bookAttributes(book)} data-reading-book="${escape(book.id)}"
        ${status?`data-loan-due="${status}"`:''} draggable="${arranged}" aria-label="${escape(label)}" aria-haspopup="dialog">
        <span class="reading-spine"><span>${escape(book.title)}</span>${book.library?.favorite?'<i class="reading-spine-favorite" aria-hidden="true">♥</i>':''}${tierBadge(ratingTier(book.finished?.rating))}
          ${status?`<time class="reading-return-date" datetime="${escape(day)}" title="${escape(due)}">${escape(shelfDateFormat.format(new Date(day+'T12:00:00')))}</time>`:''}</span>
        <span class="reading-spine-preview" aria-hidden="true"></span></button>
        ${book.finished?'':`<button type="button" class="reading-spine-log" data-quick-reading-log="${escape(book.id)}"
          aria-haspopup="dialog" aria-label="Log reading for ${escape(book.title)}" title="Log reading"><span aria-hidden="true">+</span></button>`}</div>`;
    };
    list.innerHTML=arranged?Array.from({length:rows},(_,row)=>`<div class="reading-shelf-row" role="group" aria-label="Shelf ${row+1}">
      ${Array.from({length:booksPerShelf},(_,index)=>{
        const position=row*booksPerShelf+index,book=slots.get(position);
        return `<div class="reading-shelf-slot" data-book-position="${position}">${book?.bookend?
          `<button type="button" class="reading-bookend" data-edit-bookend="${position}" aria-haspopup="dialog"
            aria-label="Edit ${bookendDesigns[book.bookend.kind].name} bookend, shelf ${row+1}, slot ${index+1}">${bookendArt(book.bookend.kind,book.bookend.facing)}</button>`:
          book&&!book.library?.archived?bookMarkup(book):''}</div>`;
      }).join('')}</div>`).join(''):books.map(bookMarkup).join('')||
      `<p>${query?'No books match your search.':filter==='favorites'?'Open a book and select Favorite to add it here.':filter!=='all'?'No books on this shelf yet.':'Add a book to start your library.'}</p>`;
    if(!details.open)return;
    if(review){
      details.dataset.tier='unrated';
      history.innerHTML=`<h3 id="reading-detail-title">Review queue</h3>${due.length?noteList(due,true):'<p>No chapter reviews due today.</p>'}
        ${upcoming.length?`<h4>Upcoming reviews</h4><ul>${upcoming.map(note=>`<li>${escape(note.bookTitle)} · ${escape(note.chapter)} · ${formatDay(note.reviewDue)}</li>`).join('')}</ul>`:''}`;
      return;
    }
    if(!current){
      history.innerHTML='<h3 id="reading-detail-title">Book unavailable</h3>';
      return;
    }
    selected=current.id;
    const bookNotes=notesForBook(current,notes);
    if(editingNote&&!bookNotes.some(note=>note.id===editingNote))editingNote='';
    const memberships=getCollections().filter(group=>group.books.includes(current.id));
    const chips=current.chapters.map(chapter=>`<li>${escape(chapter)}</li>`).join('');
    const rating=current.finished?.rating;
    const tier=ratingTier(rating),tierLabel=radiantRatingLabels[tier];
    details.dataset.tier=tier;
    const detailLayout=room&&!room.books.includes(current.id)?shelfLayout(all,null):layout;
    const currentSlot=[...detailLayout.slots].find(([,book])=>book===current)?.[0];
    const neighbors=[...detailLayout.slots].sort(([a],[b])=>a-b).map(([,book])=>book).filter(book=>!book.bookend&&!book.library?.archived);
    const index=neighbors.indexOf(current);
    const moveButton=(step,label)=>neighbors[index+step]?`<button type="button" data-shelf-move="${escape(neighbors[index+step].id)}" data-shelf-step="${step}">${label}</button>`:'';
    history.innerHTML=`<header class="reading-detail-hero">
      ${coverArt(current)}
      <div><p class="reading-detail-state">${statusLabels[bookStatus(current)]}${tierLabel?' · '+tierLabel:''}</p>
        <h3 id="reading-detail-title">${escape(current.title)}</h3>${current.author?`<p class="reading-author">${escape(current.author)}</p>`:''}
        ${stars(rating)}
        ${!current.finished&&current.library?.totalPages?`<p>${current.library.totalPages} pages</p>`:''}
      </div></header>
      ${current.finished?'':forecastMarkup(current)}
      ${bookmarkMarkup(current)}
      ${current.finished?'':readingPlanMarkup(current,readingPlanOffset)}
      ${current.library?.lender?`<div class="reading-resume"><strong>Borrowed from ${escape(current.library.lender)}</strong><span>${current.library.returnBy?(current.library.returnBy<readingDay()?'Overdue since ':'Due ')+formatDay(current.library.returnBy):'No return date'}</span><button type="button" data-shelf-action="return">Mark returned</button></div>`:''}
      <div class="reading-note-actions reading-shelf-actions">
        <button type="button" class="reading-favorite-toggle" data-shelf-action="favorite" aria-pressed="${Boolean(current.library?.favorite)}"><span aria-hidden="true">${current.library?.favorite?'♥':'♡'}</span> Favorite</button>
        <button type="button" data-shelf-action="${current.library?.archived?'restore':'archive'}">${current.library?.archived?'Restore to shelf':'Archive book'}</button>
        ${index<0?'':moveButton(-1,'Move left')+moveButton(1,'Move right')}
      </div>
      ${current.finished?`<details class="reading-merge"><summary>Loan details</summary><form id="reading-loan"><label>Borrowed from<input name="lender" maxlength="120" required value="${escape(current.library?.lender)}"></label><label>Return by<input name="returnBy" type="date" value="${escape(current.library?.returnBy)}"></label><button>Save loan</button></form></details>`:''}
      ${currentSlot===undefined||current.library?.archived?'':`<details class="reading-merge"><summary>Place on shelf</summary>
        <form id="reading-place-book"><div class="finished-book-fields">
          <label>Shelf<select name="shelf">${Array.from({length:detailLayout.rows},(_,row)=>`<option value="${row}" ${Math.floor(currentSlot/booksPerShelf)===row?'selected':''}>Shelf ${row+1}</option>`).join('')}</select></label>
          <label>Slot<select name="slot">${Array.from({length:booksPerShelf},(_,slot)=>`<option value="${slot}" ${currentSlot%booksPerShelf===slot?'selected':''}>${slot+1}</option>`).join('')}</select></label>
        </div><button type="submit">Place book</button><p data-place-error role="alert" hidden></p></form></details>`}
      <details class="reading-merge"><summary>Delete book</summary>
        <form id="reading-delete-form">
          <p>Delete this book’s reviews, reading notes, annotation history, and any earned Garden lantern. Linked sticky notes stay in Notes.</p>
          <label class="reading-delete-confirm"><input type="checkbox" required> Permanently delete this book</label>
          <button type="submit">Delete book</button><p data-shelf-error role="alert" hidden></p>
        </form>
      </details>
      ${memberships.length?`<p class="reading-author">${memberships.map(group=>`${escape(group.name)} · #${group.books.indexOf(current.id)+1}`).join(' / ')}</p>`:''}
      ${all.length>1?`<details class="reading-merge"><summary>Merge duplicate book</summary><form id="reading-merge-form">
        <p>Move this book’s annotation history and notes into the book you keep. If both are finished, the kept book supplies the rating and finish date. Review text is combined.</p>
        <label>Book to keep<select name="target" required><option value="">Choose a book</option>${all.filter(book=>book!==current).map(book=>
          `<option value="${escape(book.id)}">${escape([book.title,book.author].filter(Boolean).join(' · '))}</option>`).join('')}</select></label>
        <p role="alert" id="reading-merge-error" hidden></p><button type="submit">Merge into selected book</button></form></details>`:''}
      ${current.finished?finishedMarkup(current.finished):'<div class="reading-growth-action reading-note-actions"><button type="button" data-edit-library>Edit library entry</button><button type="button" class="garden-growth-action" data-finish-book>Mark book finished</button></div>'}
      ${current.finished?rereadsMarkup(current.finished):''}
      ${current.finished?.rereads?.length?rereadComparison(current):''}
      ${current.last?`<div class="reading-resume"><span>Where you left off</span><strong>${escape(current.last.chapter)}</strong><time datetime="${current.last.date}">${escape(formatDay(current.last.date))}</time></div>`:''}
      ${chips?`<h4>Chapters annotated</h4><ul class="reading-chapters">${chips}</ul>`:''}
      ${linkedNotes(current.id)}
      <details class="reading-merge"><summary>Spoiler cutoff · ${current.library?.cutoff?'Chapter '+current.library.cutoff:'Off'}</summary>
        <form id="reading-cutoff"><label>Show notes through chapter<input name="chapter" type="number" min="1" max="99999" placeholder="No cutoff" value="${current.library?.cutoff||''}"></label>
        <p>Later chapters and unnumbered notes stay hidden from reviews, comparisons, and discussion sheets. Clear the number to show everything.</p><button>Save cutoff</button></form></details>
      ${noteEditor(current,bookNotes)}
      ${current.entries.length?`<h4>Annotation history</h4><ol class="reading-timeline">${current.entries.map(entry=>`<li>
        <time datetime="${entry.date}">${escape(formatDay(entry.date))}</time>
        ${entry.chapters.length?`<ul>${entry.chapters.map(chapter=>`<li>${escape(chapter)}</li>`).join('')}</ul>`:''}
        ${entry.position?`<p>Stopped at ${escape(entry.position)}</p>`:entry.chapters.length?'':'<p>No chapters logged.</p>'}
      </li>`).join('')}</ol>`:''}`;
    const noteForm=history.querySelector('#reading-note-form'),noteEditorDetails=noteForm.closest('details');
    noteDraft=bindReadingDraft(noteForm,storage,editingNote?'note':'new-note',editingNote||current.id);
    noteEditorDetails.addEventListener('toggle',()=>{
      if(!noteEditorDetails.isConnected||editingNote)return;
      const summary=noteEditorDetails.querySelector('summary');
      if(noteEditorDetails.open)noteDraft?.focus();
      if(!noteEditorDetails.open)summary.textContent=hasReadingDraft(storage,'new-note',current.id)?'Resume chapter note draft':'Add chapter note';
    });
    const reviewForm=history.querySelector('#finished-book-form');
    if(reviewForm)reviewDraft=bindReadingDraft(reviewForm,storage,'review',current.finished.id,{onRestore:()=>refreshStars(reviewForm)});
  }
  search.addEventListener('input',render);
  roomPicker.addEventListener('change',()=>switchRoom(roomPicker.value));
  function changeRoom(room,id,action,target){
    const result=updateReadingRoom(room,shelf(),id,action,target);
    if(result.error)return result;
    return saveCollection(result.collection)?{}:{error:'Could not save the room. Try again.'};
  }
  roomFinish.addEventListener('change',()=>{
    const room=activeRoom();
    if(!room)return;
    const result=changeRoom(room,'','finish',roomFinish.value);
    render();status.textContent=result.error||'Shelf finish saved.';
  });
  indexToggle.addEventListener('click',()=>{
    index.hidden=!index.hidden;
    indexToggle.setAttribute('aria-expanded',String(!index.hidden));
    if(!index.hidden){renderIndex(visibleBooks);letters.querySelector('[aria-pressed=true]')?.focus();}
  });
  index.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(button?.dataset.indexLetter){
      indexLetter=button.dataset.indexLetter;
      renderIndex(visibleBooks);indexBooks.scrollTop=0;
      letters.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
    }else if(button?.dataset.indexBook)showDetail(button.dataset.indexBook,button);
  });
  collectionToggle.addEventListener('click',()=>{
    collections.hidden=!collections.hidden;
    collectionToggle.setAttribute('aria-expanded',String(!collections.hidden));
    if(!collections.hidden){
      if(roomId)collectionId=roomId;
      collections.innerHTML=collectionMarkup(shelf());collections.querySelector('select').focus();
    }
  });
  collections.addEventListener('change',event=>{
    if(event.target.id!=='reading-collection-picker')return;
    collectionId=event.target.value;collections.innerHTML=collectionMarkup(shelf());collections.querySelector('select').focus();
  });
  collections.addEventListener('submit',event=>{
    event.preventDefault();
    const fields=new FormData(event.target),group=getCollections().find(item=>item.id===collectionId);
    if(event.target.id==='reading-collection-form'){
      const [updated]=loadReadingCollections([{...group,id:group?.id||crypto.randomUUID(),name:fields.get('name'),kind:fields.get('kind')}]);
      if(updated&&updateCollection(updated)){
        status.textContent='Collection saved.';
        if(!group){switchRoom(updated.id);collections.querySelector('#reading-collection-add select').focus();}
        else collections.querySelector('#reading-collection-picker').focus();
      }
    }else if(event.target.id==='reading-collection-add'&&group){
      const id=fields.get('book');
      if(shelf().some(book=>book.id===id)&&!group.books.includes(id)&&updateCollection({...group,books:[...group.books,id]})){
        status.textContent='Book added.';collections.querySelector('#reading-collection-add select').focus();
      }
    }
  });
  collections.addEventListener('click',event=>{
    const data=event.target.closest('button')?.dataset;
    if(!data)return;
    if('openReadingRoom' in data){
      switchRoom(collectionId);collections.hidden=true;collectionToggle.setAttribute('aria-expanded','false');return;
    }
    if(data.openCollectionBook){
      showDetail(data.openCollectionBook,event.target.closest('button'));return;
    }
    if(data.collectionIndex===undefined)return;
    const group=getCollections().find(item=>item.id===collectionId),index=Number(data.collectionIndex);
    if(!group?.books[index])return;
    const books=[...group.books],next=index+Number(data.collectionMove||0);
    if('collectionRemove' in data)books.splice(index,1);
    else if(books[next])[books[index],books[next]]=[books[next],books[index]];
    if(updateCollection({...group,books})){
      status.textContent='Collection order updated.';
      const controls=collections.querySelectorAll(`[data-collection-index="${next}"]:not(:disabled)`);
      (controls[0]||collections.querySelector('#reading-collection-picker')).focus();
    }
  });
  sort.addEventListener('change',render);
  reviewButton.addEventListener('click',()=>showDetail('',reviewButton));
  for(const button of root.querySelectorAll('[data-reading-filter]')){
    button.addEventListener('click',()=>{filter=button.dataset.readingFilter;render();});
  }
  root.querySelector('#reading-calendar').addEventListener('click',openCalendar);
  const bookButtonFor=id=>[...list.querySelectorAll('[data-reading-book]')].find(button=>button.dataset.readingBook===id);
  function changeShelf(action,target){
    if(action==='favorite'&&!saveEditorDrafts())return false;
    const room=activeRoom();
    const arranging=action==='move'||action==='place';
    const result=room?.books.includes(selected)&&arranging?changeRoom(room,selected,action,target):manageBook(selected,action,target);
    if(result.error){status.textContent=result.error;return false;}
    if(action==='move'||action==='place'){
      sort.value='shelf';
      if(action==='place'){filter='all';search.value='';}
    }else if(action!=='favorite')details.close();
    render();
    if(action==='favorite'){
      const favorite=history.querySelector('[data-shelf-action="favorite"]');
      status.textContent=favorite?.getAttribute('aria-pressed')==='true'?'Book added to Favorites.':'Book removed from Favorites.';
      favorite?.focus({preventScroll:true});
      return true;
    }
    status.textContent={return:'Book marked returned.',move:'Shelf order saved.',place:'Book placed.',archive:'Book archived.',restore:'Book restored.',delete:'Book deleted.'}[action];
    return true;
  }
  function openBookendEditor(position){
    const room=activeRoom(),{slots,rows}=shelfLayout(shelf(),room);
    const current=slots.get(position)?.bookend;
    const available=Array.from({length:rows*booksPerShelf},(_,index)=>index).filter(index=>index===position||!slots.has(index));
    bookendEditor.innerHTML=`<header><h3 id="reading-bookend-title">${current?'Edit bookend':'Add a bookend'}</h3>
      <button type="button" data-close-bookend aria-label="Close bookend editor">×</button></header>
      <form data-position="${current?.position??''}" data-room="${escape(room?.id)}">
        <fieldset class="reading-bookend-choices"><legend>Design</legend>${Object.entries(bookendDesigns).map(([kind,design])=>
          `<label><input type="radio" name="kind" value="${kind}" ${kind===(current?.kind||'jade')?'checked':''}>${bookendArt(kind,'left')}<span>${design.name}</span></label>`
        ).join('')}</fieldset>
        <label>Position<select name="position" required>${available.map(index=>`<option value="${index}" ${index===position?'selected':''}>Shelf ${Math.floor(index/booksPerShelf)+1} · Slot ${index%booksPerShelf+1}</option>`).join('')}</select></label>
        <label>Orientation<select name="facing"><option value="left">Original</option><option value="right" ${current?.facing==='right'?'selected':''}>Mirrored</option></select></label>
        <p data-bookend-error role="alert" ${available.length?'hidden':''}>Add a shelf or clear a slot to make room.</p>
        <footer>${current?'<button type="button" data-remove-bookend>Remove bookend</button>':''}
          <button type="submit" class="planner-primary" ${available.length?'':'disabled'}>${current?'Save bookend':'Add bookend'}</button></footer>
      </form>`;
    bookendEditor.showModal();
  }
  addBookend.addEventListener('click',()=>openBookendEditor());
  function saveBookend(action,form,bookend){
    const original=form.dataset.position===''?undefined:Number(form.dataset.position);
    const room=form.dataset.room&&getCollections().find(group=>group.id===form.dataset.room);
    const result=room?changeRoom(room,original,action,bookend):form.dataset.room?{error:'This room is no longer available.'}:manageBook(original,action,bookend);
    if(result.error){
      const error=form.querySelector('[data-bookend-error]');error.hidden=false;error.textContent=result.error;return;
    }
    bookendEditor.close();render();
    const anchor=bookend&&list.querySelector('[data-edit-bookend="'+bookend.position+'"]');
    (anchor||addBookend).focus();
    status.textContent=bookend?'Bookend saved.':'Bookend removed.';
  }
  bookendEditor.addEventListener('submit',event=>{
    event.preventDefault();
    const fields=Object.fromEntries(new FormData(event.target));
    saveBookend('save-bookend',event.target,{...fields,position:Number(fields.position)});
  });
  bookendEditor.addEventListener('click',event=>{
    if(event.target.closest('[data-close-bookend]'))bookendEditor.close();
    const remove=event.target.closest('[data-remove-bookend]');
    if(remove)saveBookend('remove-bookend',remove.form);
  });
  addShelf.addEventListener('click',()=>{
    const room=activeRoom();
    const result=room?changeRoom(room,'','add-shelf'):manageBook('','add-shelf');
    if(result.error){status.textContent=result.error;return;}
    render();
    list.lastElementChild?.scrollIntoView({block:'nearest'});
    status.textContent='Shelf added.';
  });
  list.addEventListener('pointerover',fillSpinePreview);
  list.addEventListener('focusin',fillSpinePreview);
  list.addEventListener('dragstart',event=>{
    const button=event.target.closest('[data-reading-book][draggable="true"]');
    if(!button)return;
    draggedBook=button.dataset.readingBook;
    event.dataTransfer.setData('text/plain',draggedBook);
    event.dataTransfer.effectAllowed='move';
    list.classList.add('reading-reordering');
  });
  list.addEventListener('dragover',event=>{
    const slot=event.target.closest('[data-book-position]');
    if(!draggedBook||!slot||slot.querySelector('[data-edit-bookend]'))return;
    event.preventDefault();event.dataTransfer.dropEffect='move';
  });
  list.addEventListener('drop',event=>{
    const slot=event.target.closest('[data-book-position]');
    if(!draggedBook||!slot)return;
    event.preventDefault();
    if(slot.querySelector('[data-reading-book]')?.dataset.readingBook!==draggedBook){
      selected=draggedBook;
      if(changeShelf('place',Number(slot.dataset.bookPosition)))bookButtonFor(selected)?.focus({preventScroll:true});
    }
    draggedBook='';list.classList.remove('reading-reordering');
  });
  list.addEventListener('dragend',()=>{draggedBook='';list.classList.remove('reading-reordering');});
  list.addEventListener('keydown',event=>{
    const button=event.target.closest('[data-reading-book]');
    if(!button||!event.altKey||!list.classList.contains('reading-spatial-shelf')||!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    const index=visibleBooks.findIndex(book=>book.id===button.dataset.readingBook);
    const target=visibleBooks[index+(event.key==='ArrowLeft'?-1:1)];
    if(!target)return;
    selected=button.dataset.readingBook;
    if(changeShelf('move',target.id))bookButtonFor(selected)?.focus();
  });
  list.addEventListener('click',event=>{
    const end=event.target.closest('[data-edit-bookend]');
    if(end){openBookendEditor(Number(end.dataset.editBookend));return;}
    const log=event.target.closest('[data-quick-reading-log]');
    if(log){openQuickLog(log.dataset.quickReadingLog);return;}
    const book=event.target.closest('[data-reading-book]');
    if(!book)return;
    showDetail(book.dataset.readingBook,book);
  });
  function openQuickLog(id){
    const book=visibleBooks.find(item=>item.id===id);
    if(!book||book.finished)return;
    const {bookmark}=previewContext(book);
    quickLog.dataset.bookId=id;
    quickLog.innerHTML=`<button type="button" class="reading-dialog-close" data-quick-log-close aria-label="Close quick log">×</button>
      <header><h3 id="reading-quick-log-title">Log reading</h3><p>${escape(book.title)}</p>
        ${bookmark?`<small>${escape(bookmark)}</small>`:''}</header>
      <form>
        <div class="reading-quick-position">
          <label>Page<input name="page" type="number" inputmode="numeric" min="1" max="${bookPageCount(book)||100000}" autofocus></label>
          <label>Chapter<input name="chapter" maxlength="120" placeholder="e.g. Chapter 8"></label>
        </div>
        <label>Quick note<textarea name="note" maxlength="500" rows="3"></textarea></label>
        <p data-quick-log-error role="alert" hidden></p>
        <button type="submit" class="planner-primary">Save log</button>
      </form>`;
    quickLog.showModal();
  }
  quickLog.addEventListener('click',event=>{
    if(event.target.closest('[data-quick-log-close]'))quickLog.close();
  });
  quickLog.addEventListener('submit',event=>{
    event.preventDefault();
    const form=event.target,{page,chapter,note}=form.elements;
    const result=manageBook(quickLog.dataset.bookId,'quick-log',{page:page.value?page.valueAsNumber:null,chapter:chapter.value,note:note.value});
    if(result.error){
      const error=form.querySelector('[data-quick-log-error]');
      error.textContent=result.error;error.hidden=false;return;
    }
    quickLog.close();
    render();
    notify('Reading log saved.');
  });
  quickLog.addEventListener('close',()=>{
    if(root.hidden)return;
    const id=CSS.escape(quickLog.dataset.bookId);
    (list.querySelector(`[data-quick-reading-log="${id}"]`)||search).focus({preventScroll:true});
  });
  history.addEventListener('submit',event=>{
    if(event.target.id==='reading-plan-form'){
      event.preventDefault();
      const remove=event.submitter?.value==='remove',fields=new FormData(event.target);
      const result=manageBook(selected,'reading-plan',remove?null:{finishBy:fields.get('finishBy'),days:fields.getAll('day').map(Number)});
      if(result.error){const error=event.target.querySelector('[data-reading-plan-error]');error.textContent=result.error;error.hidden=false;return;}
      readingPlanOffset=0;render();history.querySelector('.reading-plan-editor summary')?.focus({preventScroll:true});
      status.textContent=remove?'Reading plan removed.':'Reading plan saved.';
      return;
    }
    if(event.target.id==='reading-bookmark-form'){
      event.preventDefault();
      const action=event.submitter?.value;
      const result=manageBook(selected,'bookmark',{action,page:event.target.elements.page.valueAsNumber});
      if(result.error){const error=history.querySelector('[data-bookmark-error]');error.textContent=result.error;error.hidden=false;return;}
      readingPlanOffset=0;render();
      (history.querySelector('[data-reading-carry="apply"]')||history.querySelector('#reading-bookmark-form input'))?.focus();
      status.textContent=action==='start'?'Reading sitting started.':action==='cancel'?'Reading sitting canceled.':'Reading bookmark saved.';
      return;
    }
    if(event.target.id==='reading-cutoff'){
      event.preventDefault();const result=manageBook(selected,'cutoff',event.target.elements.chapter.value);
      if(result.error)status.textContent=result.error;else render();return;
    }
    if(event.target.id==='reading-loan'){
      event.preventDefault();
      const result=manageBook(selected,'loan',Object.fromEntries(new FormData(event.target)));
      if(result.error)status.textContent=result.error;else render();
      return;
    }
    if(event.target.id==='reading-place-book'){
      event.preventDefault();
      const {shelf,slot}=event.target.elements;
      if(changeShelf('place',Number(shelf.value)*booksPerShelf+Number(slot.value)))focusDetailTitle();
      else{
        const error=event.target.querySelector('[data-place-error]');error.hidden=false;error.textContent=status.textContent;
      }
      return;
    }
    if(event.target.id==='reading-delete-form'){
      event.preventDefault();
      if(!changeShelf('delete')){
        const error=event.target.querySelector('[data-shelf-error]');
        error.textContent='Could not delete the book. Try again.';error.hidden=false;
      }
      return;
    }
    if(event.target.id==='reading-reread-form'){
      event.preventDefault();
      if(!checkPassages(event.target))return;
      const record=shelf().find(book=>book.id===selected)?.finished;
      if(!record)return;
      const fields=new FormData(event.target);
      const item=rereadRecord({id:editingReread||crypto.randomUUID(),finishedOn:fields.get('finishedOn'),rating:Number(fields.get('rating')),review:fields.get('review'),passages:fields.get('passages')});
      if(!item)return;
      const result=saveBook(record.id,{rereads:[...(record.rereads||[]).filter(entry=>entry.id!==item.id),item]});
      if(result.error){const error=history.querySelector('#reread-error');error.hidden=false;error.textContent=result.error;return;}
      editingReread=null;render();history.querySelector('[data-edit-reread=""]')?.focus();status.textContent='Reread saved.';return;
    }
    if(event.target.id==='reading-merge-form'){
      event.preventDefault();
      const result=mergeBooks(selected,new FormData(event.target).get('target'));
      if(result.error){const error=history.querySelector('#reading-merge-error');error.hidden=false;error.textContent=result.error;return;}
      selected=result.bookId;search.value='';editingBook=false;editingNote='';editingReread=null;render();
      focusDetailTitle();status.textContent='Books merged.';return;
    }
    if(event.target.id==='finished-book-form'){
      event.preventDefault();
      if(!checkPassages(event.target))return;
      const book=shelf().find(item=>item.id===selected);
      if(!book?.finished)return;
      const values=Object.fromEntries(new FormData(event.target));
      values.rating=Number(values.rating);values.totalPages=Number(values.totalPages);
      const result=saveBook(book.finished.id,values);
      if(result.error){
        const error=history.querySelector('#finished-book-error');error.hidden=false;error.textContent=result.error;
        if(result.writeFailed)reviewDraft?.submitFailed(()=>event.target.requestSubmit());
        return;
      }
      reviewDraft?.clear();
      if(result.bookId!==selected)search.value='';
      selected=result.bookId;editingBook=false;render();
      history.querySelector('[data-edit-finished="review"]')?.focus({preventScroll:true});
      status.textContent='Finished book saved.';return;
    }
    if(event.target.id!=='reading-note-form')return;
    event.preventDefault();
    const form=event.target,fields=new FormData(form),notes=getNotes();
    const book=shelf().find(item=>item.id===selected);
    if(!book)return;
    const chapter=String(fields.get('chapter')).trim(),text=String(fields.get('text')).trim();
    if(!chapter||!text){
      const input=chapter?form.elements.text:form.elements.chapter;
      input.setCustomValidity('Enter a chapter and a note.');input.reportValidity();return;
    }
    const previous=notes.find(item=>item.id===editingNote);
    let note={...previous,id:editingNote||crypto.randomUUID(),bookTitle:book.title,bookAuthor:book.author,chapter,text,kind:fields.get('kind')};
    const themes=readingNoteThemes(fields.get('themes'));
    if(themes.length)note.themes=themes;else delete note.themes;
    if(!fields.has('queued'))note=reviewChapter(note,'remove');
    else if(!previous?.queued)note=reviewChapter(note,'schedule');
    const next=editingNote?notes.map(item=>item.id===editingNote?note:item):[...notes,note];
    if(saveNotes(next)){noteDraft?.clear();editingNote='';render();history.querySelector('[data-chapter-note-editor] summary')?.focus();status.textContent='Chapter note saved.';}
    else noteDraft?.submitFailed(()=>form.requestSubmit());
  });
  function refreshStars(form){
    const input=form.elements.rating,preview=form.querySelector('[data-rating-preview]');
    preview.innerHTML=stars(bookRating(Number(input.value)))||'<small>1–6 · tenths allowed</small>';
  }
  history.addEventListener('input',event=>{
    if(event.target.name==='passages')event.target.setCustomValidity('');
    event.target.setCustomValidity?.('');
    if(event.target.name==='rating')refreshStars(event.target.form);
  });
  history.addEventListener('change',event=>{
    if(event.target.id!=='reading-compare-reread')return;
    const book=shelf().find(item=>item.id===selected);
    const reread=book?.finished?.rereads?.find(item=>item.id===event.target.value);
    if(reread)history.querySelector('#reading-compare-result').innerHTML=comparisonColumns(book,reread);
  });
  history.addEventListener('click',async event=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.dataset.readingCarry){
      const decision=button.dataset.readingCarry,result=manageBook(selected,'carry-reading',decision);
      if(result.error){status.textContent=result.error;return;}
      readingPlanOffset=0;render();
      history.querySelector('.reading-week-plan h4')?.focus();
      status.textContent=decision==='apply'?'Unfinished pages carried to the next reading day.':'Kept the recalculated reading plan.';
      return;
    }
    if('readingPlanPage' in button.dataset){
      const next=Number(button.dataset.readingPlanPage),direction=next>readingPlanOffset?'last':'first';
      readingPlanOffset=next;render();
      const actions=history.querySelectorAll('.reading-plan-navigation [data-reading-plan-page]:enabled');
      actions[direction==='last'?actions.length-1:0]?.focus({preventScroll:true});return;
    }
    if(button.dataset.copyChapterReference){
      const note=getNotes().find(item=>item.id===button.dataset.copyChapterReference);
      if(!note)return;
      button.disabled=true;
      try{
        await navigator.clipboard.writeText(chapterReference(note));
        status.textContent='Chapter reference copied.';
        button.textContent='Copied';
      }catch{
        status.textContent='Could not copy the chapter reference.';
        button.textContent='Copy failed';
      }
      setTimeout(()=>{
        button.textContent='Copy chapter reference';
        button.disabled=false;
      },1800);
      return;
    }
    if(button.dataset.bookStars){
      const rating=button.form.elements.rating;
      rating.value=button.dataset.bookStars;rating.dispatchEvent(new Event('input',{bubbles:true}));return;
    }
    if(button.dataset.shelfAction){changeShelf(button.dataset.shelfAction);return;}
    if(button.dataset.shelfMove){
      if(changeShelf('move',button.dataset.shelfMove)){
        const next=history.querySelector('[data-shelf-step="'+button.dataset.shelfStep+'"]');
        if(next)next.focus({preventScroll:true});else focusDetailTitle();
      }
      return;
    }
    if('editLibrary' in button.dataset){openLibraryEditor(shelf().find(book=>book.id===selected));return;}
    if('readingDiscussion' in button.dataset){
      const book=shelf().find(item=>item.id===selected);
      if(book)discussion.open(book,notesForBook(book),button);
      return;
    }
    if('editReread' in button.dataset||'cancelReread' in button.dataset){
      editingReread=button.dataset.editReread??null;editingBook=false;render();
      (history.querySelector('#reading-reread-form input')||history.querySelector('[data-edit-reread=""]'))?.focus();return;
    }
    if(button.dataset.editFinished||'finishedCancel' in button.dataset){
      editingBook=Boolean(button.dataset.editFinished);editingNote='';editingReread=null;render();
      const target=editingBook?history.querySelector(`#finished-book-form [name="${button.dataset.editFinished}"]`):history.querySelector('[data-edit-finished]');
      if(!reviewDraft?.focus())target?.focus({preventScroll:true});return;
    }
    if('finishBook' in button.dataset){
      const book=shelf().find(item=>item.id===selected);
      if(book&&finishBook(book)){
        render();
        history.querySelector('[data-edit-finished="review"]')?.focus({preventScroll:true});
      }
      return;
    }
    const {noteReview,noteEdit,noteCancel,noteDelete}=button.dataset;
    if(noteReview){
      const notes=getNotes(),item=notes.find(note=>note.id===noteReview);
      const action=button.dataset.reviewResult;
      if(item&&saveNotes(notes.map(note=>note===item?reviewChapter(note,action):note))){
        render();status.textContent=action==='remove'?'Removed from review queue.':'Review scheduled.';
        (history.querySelector(`[data-note-review="${CSS.escape(noteReview)}"]`)||reviewButton).focus();
      }
    }else if(noteEdit){
      editingNote=noteEdit;render();if(!noteDraft?.focus())history.querySelector('[name="text"]')?.focus();
    }else if(noteCancel!==undefined||noteDelete!==undefined&&saveNotes(getNotes().filter(note=>note.id!==editingNote))){
      if(noteDelete!==undefined)noteDraft?.clear();
      editingNote='';render();history.querySelector('[data-chapter-note-editor] summary')?.focus();
    }
  });
  function focusDetailTitle(){
    const heading=history.querySelector('#reading-detail-title');
    if(!heading)return;
    heading.tabIndex=-1;heading.focus({preventScroll:true});
  }
  function showDetail(id,anchor){
    if(!saveEditorDrafts())return;
    if(id&&shelf().some(book=>book.id===id))rememberBook(id);
    selected=id;review=!id;editingNote='';editingBook=false;editingReread=null;readingPlanOffset=0;detailAnchor=anchor;
    if(!details.open)details.showModal();
    render();details.scrollTop=0;focusDetailTitle();
  }
  function openLibraryEditor(book){
    editingLibraryId=book?.id||'';
    const room=!book&&activeRoom();
    libraryEditor.innerHTML=`<form id="reading-library-form" data-room="${escape(room?.id)}">
      <header><h3 id="reading-library-title">${book?'Edit library entry':'Add a book'}</h3>
        <button type="button" class="reading-dialog-close" data-library-close aria-label="Close book editor">×</button></header>
      ${room?`<p class="reading-author">Adding to ${escape(room.name)}</p>`:''}
      <label>Title<input name="title" required maxlength="250" value="${escape(book?.title)}"></label>
      <label>Author<input name="author" maxlength="200" value="${escape(book?.author)}"></label>
      <div class="finished-book-fields">
        <label>Pages<input type="number" name="totalPages" min="1" max="100000" value="${book?.library?.totalPages??book?.entries.find(entry=>entry.totalPages)?.totalPages??''}"></label>
        <label>Shelf<select name="status">${Object.entries(libraryStatuses).map(([key,label])=>`<option value="${key}" ${bookStatus(book||{entries:[]})===key?'selected':''}>${label}</option>`).join('')}</select></label>
      </div>
      ${pageLookupMarkup()}
      <label>Borrowed from<input name="lender" maxlength="120" placeholder="Person or library" value="${escape(book?.library?.lender)}"></label>
      <label>Return by<input name="returnBy" type="date" value="${escape(book?.library?.returnBy)}"></label>
      <p data-library-error role="alert" hidden></p>
      <button type="submit" class="reading-library-save">${book?'Save changes':'Add to library'}</button>
    </form>`;
    if(!libraryEditor.open)libraryEditor.showModal();
    libraryEditor.querySelector('input').focus();
  }
  addBook.addEventListener('click',()=>openLibraryEditor());
  libraryEditor.addEventListener('click',event=>{
    if(event.target.closest('[data-library-close]'))libraryEditor.close();
  });
  libraryEditor.addEventListener('submit',event=>{
    event.preventDefault();
    const fields=Object.fromEntries(new FormData(event.target));
    fields.totalPages=Number(fields.totalPages);
    if(fields.returnBy&&!fields.lender.trim()){const error=libraryEditor.querySelector('[data-library-error]');error.hidden=false;error.textContent='Enter who lent you the book.';return;}
    const result=saveLibrary(editingLibraryId,fields,event.target.dataset.room);
    if(result.error){const error=libraryEditor.querySelector('[data-library-error]');error.hidden=false;error.textContent=result.error;return;}
    filter='all';search.value='';libraryEditor.close();render();
    const bookButton=[...list.querySelectorAll('[data-reading-book]')].find(button=>button.dataset.readingBook===result.bookId);
    showDetail(result.bookId,bookButton||addBook);
    status.textContent=editingLibraryId?'Library entry saved.':'Book added to your library.';
  });
  root.addEventListener('click',async event=>{
    const button=event.target.closest('[data-lookup-pages]');
    if(!button)return;
    const form=button.form,{title,author,totalPages,lookupISBN}=form.elements;
    const message=form.querySelector('[data-lookup-status]'),results=form.querySelector('[data-lookup-results]');
    const isbn=lookupISBN.value.replace(/[^0-9x]/gi,'').toUpperCase(),titleText=title.value.trim(),authorText=author.value.trim();
    message.hidden=false;results.replaceChildren();
    if(lookupISBN.value&&!/^(?:[0-9]{9}[0-9X]|[0-9]{13})$/.test(isbn)){
      message.textContent='Enter a 10- or 13-character ISBN.';return;
    }
    if(!isbn&&!titleText){message.textContent='Enter a title or ISBN first.';return;}
    button.disabled=true;message.textContent='Searching Open Library…';
    try{
      const params=new URLSearchParams({title:titleText,fields:'title,author_name,number_of_pages_median,first_publish_year',limit:6});
      if(authorText)params.set('author',authorText);
      const path=isbn?`/isbn/${isbn}.json`:`/search.json?${params}`;
      const response=await fetch('https://openlibrary.org'+path,{signal:AbortSignal.timeout(10000)});
      const data=response.ok?await response.json():null;
      if(!response.ok&&response.status!==404)throw new Error('Catalog unavailable');
      if(!form.isConnected||!form.closest('dialog')?.open)return;
      const candidates=isbn?(data?[{title:data.title,pages:data.number_of_pages}]:[]):
        (Array.isArray(data?.docs)?data.docs:[]).map(book=>({title:book.title,author:book.author_name?.[0],pages:book.number_of_pages_median,year:book.first_publish_year}));
      const matches=candidates.filter(item=>pageCount(item.pages));
      message.textContent=matches.length?(isbn?'Select the catalog edition.':'Select a match. Title search uses the median across editions.'):
        'No page count found. Try the ISBN or enter pages manually.';
      for(const match of matches){
        const option=document.createElement('button');option.type='button';
        option.textContent=[match.title,match.author,match.year,match.pages+' pages'].filter(Boolean).join(' · ');
        option.onclick=()=>{
          if(!title.value.trim()&&match.title)title.value=match.title.slice(0,250);
          if(!author.value.trim()&&match.author)author.value=match.author.slice(0,200);
          totalPages.value=String(match.pages);results.replaceChildren();
          totalPages.dispatchEvent(new Event('input',{bubbles:true}));
          message.textContent=match.pages+' pages added. Save the book to keep the page count.';
          totalPages.focus();
        };
        results.append(option);
      }
    }catch{message.textContent='Open Library is unavailable. You can still enter pages manually.';}
    finally{button.disabled=false;}
  });
  details.addEventListener('click',event=>{
    if(event.target.closest('[data-reading-close]')&&saveEditorDrafts())details.close();
  });
  details.addEventListener('cancel',event=>{if(!saveEditorDrafts())event.preventDefault();});
  details.addEventListener('close',()=>{
    noteDraft?.save();reviewDraft?.save();
    const returnToSearch=detailSearchReturn;
    detailSearchReturn=null;
    if(root.hidden)return;
    if(returnToSearch){returnToSearch();return;}
    const bookButton=[...list.querySelectorAll('[data-reading-book]')].find(button=>button.dataset.readingBook===selected);
    const indexButton=detailAnchor?.hasAttribute('data-index-book')&&!index.hidden&&
      [...indexBooks.querySelectorAll('[data-index-book]')].find(button=>button.dataset.indexBook===selected);
    const recentButton=detailAnchor?.hasAttribute('data-recent-book')&&
      [...recentList.querySelectorAll('[data-recent-book]')].find(button=>button.dataset.recentBook===selected);
    const anchor=detailAnchor?.isConnected?detailAnchor:recentButton||indexButton||bookButton||addBook;
    anchor.focus({preventScroll:true});
  });
  recentList.addEventListener('click',event=>{
    const button=event.target.closest('[data-recent-book]');
    if(button)showDetail(button.dataset.recentBook,button);
  });
  let refreshPending=false;
  function refreshFromStorage(){
    refreshPending=Boolean(root.querySelector('dialog[open]'));
    if(!refreshPending)render();
  }
  root.addEventListener('close',()=>{
    if(refreshPending&&!root.hidden)refreshFromStorage();
  },true);
  return {render,refreshFromStorage,hasUnsavedDraft:()=>Boolean(noteDraft?.hasFailure()||reviewDraft?.hasFailure()),openBook(id,returnToSearch){detailSearchReturn=returnToSearch;filter='all';search.value='';if(!activeRoom()?.books.includes(id))roomId='';showDetail(id);},
    close(){if(!saveEditorDrafts())return false;detailSearchReturn=null;filter='all';search.value='';for(const dialog of root.querySelectorAll('dialog[open]'))dialog.close();}};
}
