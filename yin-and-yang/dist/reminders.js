import {dayKey,taskStatus} from './state.js';
import {subscriptionReminder} from './subscriptions.js';

export const reminderKinds={
  deadline:{label:'Deadline',action:'Open task'},
  'follow-up':{label:'Follow-up',action:'Record reply'},
  renewal:{label:'Subscription renewal',action:'Review renewal'},
  task:{label:'Task reminder',action:'Open task'}
};

export const taskReminderDue=(task,now)=>!task.waitingFor&&Number.isFinite(task.reminderAt)&&task.reminderAt>0&&task.reminderAt<=+now;

export function dueReminders(tasks,subscriptions,now){
  const today=dayKey(now),rows=[];
  for(const task of tasks){
    if(task.done||task.skipped||taskStatus(task,now)==='done')continue;
    const {id,text:title,deadline,waitingFor,reminderAt}=task;
    if(deadline&&deadline<=today)
      rows.push({kind:'deadline',id,title,day:deadline,overdue:deadline<today,key:JSON.stringify(['deadline',id,deadline])});
    if(waitingFor?.followUp&&waitingFor.followUp<=today)
      rows.push({kind:'follow-up',id,title,day:waitingFor.followUp,subject:waitingFor.subject,
        key:JSON.stringify(['follow-up',id,waitingFor.followUp,waitingFor.subject])});
    if(taskReminderDue(task,now))
      rows.push({kind:'task',id,title,day:dayKey(new Date(reminderAt)),at:reminderAt,acknowledged:task.reminderPopupAt===reminderAt,
        key:JSON.stringify(['task',id,reminderAt])});
  }
  for(const item of subscriptions){
    const reminder=subscriptionReminder(item,now);
    if(reminder)rows.push({kind:'renewal',id:item.id,title:item.name,day:reminder.day,days:reminder.days,
      key:JSON.stringify(['renewal',item.id,reminder.key])});
  }
  const order=Object.keys(reminderKinds);
  return rows.sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind)||a.day.localeCompare(b.day)||
    (a.at||0)-(b.at||0)||a.title.localeCompare(b.title));
}
