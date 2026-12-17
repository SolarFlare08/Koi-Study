import test from 'node:test';
import assert from 'node:assert/strict';
import {bookingReviewTime,bookingWasSkipped,manualBookingSession,moveReviewedBooking,reviewedBooking,unrecordedBookings} from '../dist/booking-review.js';
import {calendarBlocks,calendarEventOccurrences,calendarTaskBlock,replanToday} from '../dist/calendar.js';
import {freshState,loadState,STORAGE_KEY} from '../dist/state.js';

const day='2026-12-17',next='2026-12-18';
const at=(time,date=day)=>+new Date(date+'T'+time);
const date=new Date(at('12:00')),now=new Date(at('15:00'));
const overview=state=>unrecordedBookings(state,state.tasks,calendarBlocks(state.tasks,date,state.calendarEvents),date,now);

test('review uses booking identity rather than titles and counts an overnight booking once',()=>{
  const state=freshState();
  state.tasks=[
    {id:'lab',text:'Lab',date:day,time:'09:00',estimate:45,done:false,
      blocks:[{id:'extra',date:day,time:'11:00',minutes:30}]},
    {id:'same',text:'Lab',date:day,time:'12:00',estimate:30,done:false},
    {id:'night',text:'Night',date:'2026-12-16',time:'23:30',estimate:60,done:false},
    {id:'future',text:'Future',date:day,time:'16:00',estimate:30,done:false}
  ];
  const [first]=overview(state).pending;
  state.history=[manualBookingSession(first,{start:at('07:00'),end:at('07:45')},'first-log')];
  assert.deepEqual(overview(state).pending.map(row=>[row.task.id,row.blockId]),[['lab','extra'],['same',null]]);
  const old=new Date(at('12:00','2026-12-16'));
  assert.deepEqual(unrecordedBookings(state,state.tasks,calendarBlocks(state.tasks,old),old,now).pending.map(row=>row.task.id),['night']);
});

test('moving a recurring booking keeps its original review after reload and leaves the next regular occurrence intact',()=>{
  const state=freshState();
  state.tasks=[{id:'lab',text:'Lab',date:day,time:'09:00',estimate:45,repeat:'daily',done:false}];
  state.calendarEvents=[{id:'meeting',title:'Class',start:at('10:00'),end:at('11:00'),manual:true,repeat:'daily'}];
  const [task,event]=overview(state).pending;
  const timing=bookingReviewTime(task,'moved',{date:next,time:'14:00'},now);
  Object.assign(state,moveReviewedBooking(state,task,timing,()=> 'task'));
  state.bookingReviews=[reviewedBooking(task,'moved',timing)];
  const eventTiming=bookingReviewTime(event,'moved',{date:next,time:'16:00'},now);
  Object.assign(state,moveReviewedBooking(state,event,eventTiming,()=> 'event'));
  state.bookingReviews.push(reviewedBooking(event,'moved',eventTiming));
  const restored=loadState({getItem:key=>key===STORAGE_KEY?JSON.stringify(state):null});
  const {pending,reviewed}=overview(restored);
  assert.equal(pending.length,0);
  assert.deepEqual(reviewed.map(row=>[row.start,row.afterStart]),[[at('09:00'),at('14:00',next)],[at('10:00'),at('16:00',next)]]);
  assert.equal(+calendarTaskBlock(restored.tasks[0],null,next).start,at('09:00',next));
  assert.equal(restored.tasks[0].blocks[0].taskDay,day);
  assert.deepEqual(calendarEventOccurrences(restored.calendarEvents,new Date(at('12:00',next))).map(event=>event.start),
    [at('10:00',next),at('16:00',next)]);
});

test('skipping one linked booking leaves the task open and leaves its other booking in Replan',()=>{
  const state=freshState();
  state.tasks=[{id:'lab',text:'Lab',date:day,time:'09:00',estimate:45,done:false,
    blocks:[{id:'extra',date:day,time:'11:00',minutes:30}]}];
  const [primary]=overview(state).pending;
  state.bookingReviews=[reviewedBooking(primary,'skipped',{})];
  const skipped=block=>bookingWasSkipped(state.bookingReviews,block.task,block.occurrence,block.blockId);
  assert.deepEqual(overview(state).pending.map(row=>row.blockId),['extra']);
  assert.equal(state.tasks[0].done,false);
  assert.deepEqual(replanToday(state.tasks,[],now,null,{skipped}).moves.map(move=>move.blockId),['extra']);
});

test('logging actual time preserves the booked range and requires an elapsed recording',()=>{
  const state=freshState();
  state.tasks=[{id:'lab',text:'Lab',date:day,time:'09:00',estimate:45,done:false}];
  const [booking]=overview(state).pending;
  const timing=bookingReviewTime(booking,'logged',{date:day,time:'13:00',minutes:15},now);
  assert.deepEqual(timing,{start:at('13:00'),end:at('13:15')});
  assert.ok(bookingReviewTime(booking,'logged',{date:day,time:'15:00',minutes:15},now).error);
  state.history=[manualBookingSession(booking,timing,'actual')];
  state.bookingReviews=[reviewedBooking(booking,'logged',timing)];
  assert.equal(state.tasks[0].done,false);
  assert.equal(+calendarTaskBlock(state.tasks[0],null,day).start,at('09:00'));
  assert.equal(overview(state).reviewed[0].start,at('09:00'));
});
