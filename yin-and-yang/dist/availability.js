const isTime=value=>typeof value==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
const minute=value=>Number(value.slice(0,2))*60+Number(value.slice(3));

export const protectedGapName='Protected time';
function validDate(day){
  if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
  const date=new Date(day+'T00:00:00Z');
  return Number.isFinite(+date)&&date.toISOString().slice(0,10)===day;
}

export function protectedGap(value){
  const {id,day,from,to}=value||{};
  if(typeof id!=='string'||!id||!validDate(day)||!Number.isInteger(from)||!Number.isInteger(to)||from<0||to>1440||from>=to)return null;
  return {id,name:protectedGapName,day,from,to};
}

export function protectedGapsOn(rules,day){
  return rules.filter(rule=>rule.day===day);
}

export function loadAvailability(value){
  if(!Array.isArray(value))return [];
  return value.flatMap(rule=>{
    if(rule?.day){const gap=protectedGap(rule);return gap?[gap]:[];}
    if(typeof rule?.id!=='string'||typeof rule.name!=='string'||!rule.name.trim()||!Array.isArray(rule.days))return [];
    const days=[...new Set(rule.days.filter(day=>Number.isInteger(day)&&day>=0&&day<=6))].sort();
    if(!days.length)return [];
    const allDay=rule.allDay===true;
    if(!allDay&&(!isTime(rule.start)||!isTime(rule.end)||rule.start===rule.end))return [];
    return [{id:rule.id,name:rule.name.trim().slice(0,60),days,allDay,start:allDay?'':rule.start,end:allDay?'':rule.end}];
  });
}

export function unavailableRanges(rules,date){
  const weekday=date.getDay(),previous=(weekday+6)%7;
  const day=`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const ranges=[];
  for(const rule of rules){
    if(rule.day){
      if(rule.day===day)ranges.push({start:rule.from,end:rule.to,name:rule.name});
      continue;
    }
    if(rule.allDay){
      if(rule.days.includes(weekday))ranges.push({start:0,end:1440,name:rule.name});
      continue;
    }
    const start=minute(rule.start),end=minute(rule.end),overnight=end<start;
    if(rule.days.includes(weekday))ranges.push({start,end:overnight?1440:end,name:rule.name});
    if(overnight&&end>0&&rule.days.includes(previous))ranges.push({start:0,end,name:rule.name});
  }
  return ranges.sort((a,b)=>a.start-b.start);
}
