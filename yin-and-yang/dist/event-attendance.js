export const attendanceStatuses={attended:'Attended',missed:'Missed',early:'Ended early'};
export const attendanceId=(eventId,day)=>JSON.stringify([eventId,day]);
const validTime=value=>Number.isFinite(value)&&Math.abs(value)<=8.64e15;

export function attendanceRecord(item){
  if(typeof item?.eventId!=='string'||!item.eventId||!/^\d{4}-\d{2}-\d{2}$/.test(item.day)||
      typeof item.title!=='string'||!item.title.trim()||typeof item.status!=='string'||!Object.hasOwn(attendanceStatuses,item.status)||
      !validTime(item.plannedStart)||!validTime(item.plannedEnd)||item.plannedEnd<=item.plannedStart)return null;
  const date=new Date(item.day+'T00:00:00Z');
  if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==item.day)return null;
  const missed=item.status==='missed';
  if(!missed&&(!validTime(item.start)||!validTime(item.end)||item.end<=item.start||
      item.status==='early'&&item.end>=item.plannedEnd))return null;
  return {id:attendanceId(item.eventId,item.day),eventId:item.eventId,day:item.day,title:item.title.trim().slice(0,500),
    status:item.status,plannedStart:item.plannedStart,plannedEnd:item.plannedEnd,
    calendarId:typeof item.calendarId==='string'?item.calendarId:'',
    ...(missed?{}:{start:item.start,end:item.end})};
}

export function loadEventAttendance(value){
  return Array.isArray(value)?[...new Map(value.map(attendanceRecord).filter(Boolean).map(item=>[item.id,item])).values()]:[];
}

export function attendanceBlocks(records,date){
  const first=+new Date(date.getFullYear(),date.getMonth(),date.getDate());
  const last=+new Date(date.getFullYear(),date.getMonth(),date.getDate()+1);
  const minute=at=>{
    const clock=new Date(at);
    return clock.getHours()*60+clock.getMinutes();
  };
  return records.filter(item=>item.status!=='missed'&&item.start<last&&item.end>first).map(attendance=>{
    const start=attendance.start<=first?0:minute(attendance.start);
    const end=attendance.end>=last?1440:Math.max(start+1,minute(attendance.end));
    return {attendance,start,end,elapsed:Math.min(last,attendance.end)-Math.max(first,attendance.start)};
  });
}
