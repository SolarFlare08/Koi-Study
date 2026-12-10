import {dayKey} from './state.js';
import {shiftDay} from './calendar.js';

export const subscriptionCycles={once:'One time',weekly:'Weekly',monthly:'Monthly',yearly:'Yearly'};
const dateAt=day=>new Date(day+'T12:00:00');
const ordinal=date=>Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
const validDay=day=>typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&dayKey(dateAt(day))===day;

export function subscriptionLink(value){
  if(typeof value!=='string'||!value.trim())return '';
  try{
    const url=new URL(value.trim());
    return url.protocol==='https:'&&!url.username&&!url.password?url.href:'';
  }catch{return '';}
}

export function loadSubscriptions(value){
  const entries=new Map();
  for(const item of Array.isArray(value)?value:[]){
    if(typeof item?.id!=='string'||!item.id||typeof item.name!=='string'||!item.name.trim()||!validDay(item.renewal))continue;
    entries.set(item.id,{
      id:item.id,name:item.name.trim().slice(0,100),renewal:item.renewal,
      cycle:Object.hasOwn(subscriptionCycles,item.cycle)?item.cycle:'monthly',
      alertDays:Number.isInteger(item.alertDays)&&item.alertDays>=0&&item.alertDays<=30?item.alertDays:7,
      alertTime:/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(item.alertTime)?item.alertTime:'09:00',
      link:subscriptionLink(item.link),
      notes:typeof item.notes==='string'?item.notes.trim().slice(0,1000):'',
      canceledOn:validDay(item.canceledOn)?item.canceledOn:'',
      lastAlert:typeof item.lastAlert==='string'&&/^\d{4}-\d{2}-\d{2}:(advance|renewal)$/.test(item.lastAlert)?item.lastAlert:''
    });
  }
  return [...entries.values()];
}

export function nextSubscriptionRenewal(item,from){
  const anchor=dateAt(item.renewal),date=dateAt(from);
  let next=item.renewal;
  if(from>next){
    if(item.cycle==='once')return '';
    if(item.cycle==='weekly')next=dayKey(shiftDay(anchor,7*Math.ceil((ordinal(date)-ordinal(anchor))/7)));
    else{
      const stride=item.cycle==='yearly'?12:1;
      const months=(date.getFullYear()-anchor.getFullYear())*12+date.getMonth()-anchor.getMonth();
      const step=Math.floor(months/stride)*stride;
      const inMonth=offset=>{
        const month=anchor.getMonth()+offset,year=anchor.getFullYear();
        const last=new Date(year,month+1,0).getDate();
        return dayKey(new Date(year,month,Math.min(anchor.getDate(),last)));
      };
      next=inMonth(step);
      if(next<from)next=inMonth(step+stride);
    }
  }
  return item.canceledOn&&next>=item.canceledOn?'':next;
}

export function subscriptionRows(items,date=new Date()){
  const today=dayKey(date);
  return items.map(item=>{
    const day=item.canceledOn?'':nextSubscriptionRenewal(item,today);
    const days=day?ordinal(dateAt(day))-ordinal(date):null;
    return {item,day,days,soon:days!==null&&days<=item.alertDays};
  }).sort((a,b)=>Number(Boolean(a.item.canceledOn))-Number(Boolean(b.item.canceledOn))||
    (a.days??Infinity)-(b.days??Infinity)||a.item.name.localeCompare(b.item.name));
}

export function subscriptionReminder(item,now){
  if(item.canceledOn)return null;
  const today=dayKey(now);
  const day=nextSubscriptionRenewal(item,today);
  if(!day)return null;
  const days=ordinal(dateAt(day))-ordinal(now);
  if(days>item.alertDays)return null;
  const threshold=new Date(dayKey(shiftDay(dateAt(day),days===0?0:-item.alertDays))+'T'+item.alertTime);
  if(now<threshold)return null;
  const key=day+':'+(days===0?'renewal':'advance');
  return {day,days,key};
}

export function subscriptionAlert(item,now){
  const reminder=subscriptionReminder(item,now);
  return reminder&&item.lastAlert!==reminder.key?reminder:null;
}
