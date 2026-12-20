import test from 'node:test';
import assert from 'node:assert/strict';
import {calendarDuplicateSource,calendarDuplicatePlacement,createCalendarDuplicate} from '../dist/calendar-day-templates.js';
import {calendarTaskBlock} from '../dist/calendar.js';
import {calendarReadingTarget} from '../dist/calendar-reading.js';
import {eventCalendarColor} from '../dist/calendar-layers.js';
import {freshState,loadState,STORAGE_KEY} from '../dist/state.js';

const day='2026-12-20',next='2026-12-21';
const at=(date,time)=>+new Date(date+'T'+time);
const ids=()=>{let count=0;return ()=>String(++count);};

test('duplicating a recurring task booking retains exact occurrence settings and reading targets',()=>{
  const state=freshState();
  state.tasks=[{id:'reading',text:'Read',repeat:'daily',date:day,time:'10:00',estimate:45,done:false,
    occurrenceMinutes:{[day]:60},occurrenceRhythms:{[day]:'frequent'},calendarColor:'#456789',
    pinnedOccurrences:[day],tentativeOccurrences:[day],flexibility:{mode:'flexible',earliest:'09:00',latest:'18:00',tomorrow:true}}];
  state.calendarReadingTargets=[calendarReadingTarget({taskId:'reading',day,bookId:'book',from:10,to:25})];
  const source=calendarDuplicateSource(state,{taskId:'reading',occurrence:day});
  const result=createCalendarDuplicate(state,source,next,'16:00','linked',ids());
  const copy=result.changes.tasks[0],slot=calendarTaskBlock(copy,result.destination.blockId,next);
  assert.equal(slot.minutes,60);
  assert.equal(slot.rhythm,'frequent');
  assert.equal(slot.taskDay,day);
  assert.equal(slot.pinned,true);
  assert.equal(slot.tentative,true);
  assert.deepEqual(slot.flexibility,state.tasks[0].flexibility);
  assert.equal(copy.calendarColor,'#456789');
  assert.deepEqual([result.target.from,result.target.to],[10,25]);
  assert.equal(copy.occurrenceMinutes[day],60);
  assert.equal(state.tasks[0].blocks,undefined);
  const restored=loadState({getItem:key=>key===STORAGE_KEY?JSON.stringify({...state,...result.changes}):null});
  assert.equal(calendarTaskBlock(restored.tasks[0],result.destination.blockId,next).minutes,60);
  assert.equal(restored.calendarReadingTargets.length,2);
});

test('a separate task copy has a fresh checklist and exact overnight booking',()=>{
  const state=freshState();
  state.tasks=[{id:'done',text:'Essay',repeat:'none',date:day,time:'23:30',estimate:45,done:true,
    occurrenceMinutes:{[day]:90},bookingRhythm:'uninterrupted',subtasks:[{id:'step',text:'Read',done:true}]}];
  const source=calendarDuplicateSource(state,{taskId:'done',occurrence:day});
  assert.equal(source.canLink,false);
  const result=createCalendarDuplicate(state,source,next,'23:45','separate',ids());
  const copy=result.addedTask,slot=calendarTaskBlock(copy,null,next);
  assert.equal(copy.done,false);
  assert.equal(copy.subtasks[0].done,false);
  assert.equal(copy.repeat,'none');
  assert.equal(slot.minutes,90);
  assert.equal(slot.rhythm,'uninterrupted');
  assert.equal(+slot.end,at('2026-12-22','01:15'));
});

test('event copies preserve duration and overrides without retaining series or import identities',()=>{
  const state=freshState();
  const event={id:'lecture',title:'Lecture',manual:true,repeat:'daily',start:at(day,'10:00'),end:at(day,'11:00'),
    calendarId:'personal',color:'#123456',bufferBefore:10,bufferAfter:15,flexibility:{mode:'fixed'},tentative:true,
    planSeriesId:'old',excludedDays:[next]};
  state.calendarEvents=[event,{id:'imported',title:'Imported',source:'School',day,endDay:next}];
  const source=calendarDuplicateSource(state,{eventId:'lecture',occurrence:day});
  const result=createCalendarDuplicate(state,source,next,'13:00','separate',ids());
  const copy=result.changes.calendarEvents.at(-1);
  assert.equal(copy.repeat,undefined);
  assert.equal(copy.planSeriesId,undefined);
  assert.equal(copy.excludedDays,undefined);
  assert.deepEqual([copy.start,copy.end],[at(next,'13:00'),at(next,'14:00')]);
  for(const key of ['color','calendarId','bufferBefore','bufferAfter','flexibility','tentative'])assert.deepEqual(copy[key],event[key]);
  const imported=calendarDuplicateSource(state,{eventId:'imported',occurrence:day});
  const allDay=createCalendarDuplicate(state,imported,next,'','separate',ids()).changes.calendarEvents.at(-1);
  assert.equal(allDay.manual,true);
  assert.equal(allDay.source,undefined);
  assert.equal(allDay.day,next);
  assert.equal(allDay.endDay,'2026-12-22');
  assert.equal(allDay.color,eventCalendarColor(state.calendarEvents[1],state.calendars));
  assert.equal(calendarDuplicatePlacement(source,'2026-02-30','12:00'),null);
});
