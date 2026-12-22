export const personalCalendarId='personal';
export const calendarColors={jade:'Jade',blue:'Blue',plum:'Plum',rose:'Rose',amber:'Amber',slate:'Slate'};
export const calendarThemes={day:'Day',dusk:'Dusk',night:'Night'};
export const calendarTheme=value=>Object.hasOwn(calendarThemes,value)?value:'day';
export function customCalendarColor(value){
  if(typeof value!=='string')return '';
  const color=value.trim().toLowerCase();
  if(/^#[0-9a-f]{6}$/.test(color))return color;
  if(/^#[0-9a-f]{3}$/.test(color))return '#'+[...color.slice(1)].map(digit=>digit.repeat(2)).join('');
  return '';
}
export function loadFavoriteTaskColors(value){
  return Array.isArray(value)?[...new Set(value.map(customCalendarColor).filter(Boolean))]:[];
}
export const calendarColor=value=>Object.hasOwn(calendarColors,value)?value:customCalendarColor(value);
export const calendarColorName=color=>calendarColors[color]||color.toUpperCase();
export function customColorStyle(property,value){
  const hex=customCalendarColor(value);
  return hex?`${property}:${hex};`:'';
}
export function eventColorAttributes(color,style=''){
  const tone=calendarColor(color);
  const rules=customColorStyle('--event-color',tone)+style;
  return `data-event-tone="${tone}"${rules?` style="${rules}"`:''}`;
}
export const defaultCalendar={id:personalCalendarId,name:'Personal',color:'jade'};
export function loadCalendars(value){
  const calendars=new Map([[defaultCalendar.id,defaultCalendar]]);
  for(const item of Array.isArray(value)?value:[]){
    const name=typeof item?.name==='string'?item.name.trim().slice(0,60):'';
    if(!name||typeof item.id!=='string'||!/^[a-z0-9_-]{1,80}$/i.test(item.id)||item.id==='tasks')continue;
    calendars.set(item.id,{id:item.id,name,color:calendarColor(item.color)||'jade'});
  }
  return [...calendars.values()];
}
export function loadHiddenCalendars(value){
  return Array.isArray(value)?[...new Set(value.filter(id=>typeof id==='string'&&id.length>0&&id.length<=190))]:[];
}
export function eventCalendarId(event,calendars){
  if(!event.manual)return 'import:'+(event.source||'Imported calendar');
  return calendars.some(calendar=>calendar.id===event.calendarId)?event.calendarId:personalCalendarId;
}
const importedColors=['blue','plum','amber','rose','slate'];
function importedCalendarColor(id){
  let hash=0;
  for(const character of id)hash=(hash*31+character.codePointAt(0))>>>0;
  return importedColors[hash%importedColors.length];
}
export function eventCalendarColor(event,calendars){
  const id=eventCalendarId(event,calendars);
  return calendarColor(event.color)||(event.manual?(calendars.find(calendar=>calendar.id===id)?.color||'jade'):importedCalendarColor(id));
}
export function loadCalendarImports(value){
  const records=new Map();
  for(const item of Array.isArray(value)?value:[]){
    if(typeof item?.id==='string'&&item.id&&item.id.length<=150&&Number.isFinite(item.importedAt)&&item.importedAt>0&&item.importedAt<=8.64e15){
      records.set(item.id,{id:item.id,importedAt:item.importedAt});
    }
  }
  return [...records.values()];
}
export function importFreshness(importedAt,now=Date.now()){
  if(!importedAt)return {label:'Import date unknown',stale:true};
  const stale=now-importedAt>=14*86400000;
  return {label:`Last import ${new Date(importedAt).toLocaleDateString([],{dateStyle:'medium'})}${stale?' · May be out of date':''}`,stale};
}
export function calendarCatalog(calendars,events,history=[]){
  const imports=new Map();
  const dates=new Map(history.map(item=>[item.id,item.importedAt]));
  function add(source){
    const id='import:'+source;
    if(!imports.has(id))imports.set(id,{id,source,name:source.replace(/[.]ics$/i,''),color:importedCalendarColor(id),imported:true,importedAt:dates.get(source)});
  }
  for(const {id} of history)add(id);
  for(const event of events){
    if(!event.manual)add(event.source||'Imported calendar');
  }
  return [...calendars,...[...imports.values()].sort((a,b)=>a.name.localeCompare(b.name))];
}
export function visibleCalendarEvents(events,calendars,hidden){
  if(!hidden.length)return events;
  const omitted=new Set(hidden);
  return events.filter(event=>!omitted.has(eventCalendarId(event,calendars)));
}
export function calendarSlotMinute(offset,height){
  return Math.max(0,Math.min(1425,Math.floor(offset/Math.max(1,height)*96)*15));
}
