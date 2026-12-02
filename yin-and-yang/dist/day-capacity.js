import {calendarBlocks, focusTaskQueue, openFocusBlock, shiftDay, taskTimeFit} from './calendar.js';
import {replaySessions} from './focus-replay.js';
import {dayCapacityModes, dayKey, taskPriority, taskStatus, unfinishedPrerequisites} from './state.js';

const minuteMs=60_000;

export function reviewDayCapacity(state,tasks,now=new Date()){
  const day=dayKey(now),today=+shiftDay(now,0),tomorrow=+shiftDay(now,1);
  const mode=state.dayCapacity?.day===day?state.dayCapacity.mode:'normal';
  const capacity=Math.min(1440,Math.round((state.studyCapacity??240)*dayCapacityModes[mode].factor));
  const logged=new Map();
  let usedMs=0;
  const history=state.history.filter(session=>session.finishedAt>=today);
  for(const {segments} of replaySessions(history,state.timer,+now)){
    for(const segment of segments){
      const ms=Math.max(0,Math.min(segment.end,tomorrow,+now)-Math.max(segment.at,today));
      if(ms<=0)continue;
      usedMs+=ms;
      logged.set(segment.taskId,(logged.get(segment.taskId)||0)+ms);
    }
  }
  const used=Math.floor(usedMs/minuteMs), remaining=Math.max(0,capacity-used);
  const byId=new Map(state.tasks.map(task=>[task.id,task]));
  const nextDay=dayKey(shiftDay(now,1)),deadlineLimit=dayKey(shiftDay(now,2));
  const deadlineLabels={[day]:'Due today',[nextDay]:'Due tomorrow',[deadlineLimit]:'Due in 2 days'};
  const urgent=new Map();
  for(const task of tasks){
    if(!task.deadline||task.deadline>deadlineLimit||taskStatus(task,now)==='done')continue;
    urgent.set(task.id,deadlineLabels[task.deadline]||'Overdue deadline');
  }
  for(const id of urgent.keys()){
    for(const task of unfinishedPrerequisites(byId.get(id),byId)){
      if(!urgent.has(task.id))urgent.set(task.id,'Prerequisite for a near deadline');
    }
  }
  const booked=new Map();
  const minute=now.getHours()*60+now.getMinutes();
  for(const block of calendarBlocks(tasks,now).filter(openFocusBlock)){
    const time=Math.max(0,block.end-Math.max(block.start,minute));
    if(time)booked.set(block.task.id,(booked.get(block.task.id)||0)+time);
  }
  const timer=state.timer;
  const active=timer?.block?.taskId||(timer?.mode==='focus'&&timer.id&&(timer.replay?.at(-1)?.taskId||timer.taskSnapshot?.id));
  const estimate=task=>Math.max(0,(task.estimate||0)-Math.floor((logged.get(task.id)||0)/minuteMs));
  const protectedTasks=tasks.flatMap(task=>{
    const reason=urgent.get(task.id)||(task.id===active?'Current session':booked.has(task.id)?'Booked today':'');
    return reason?[{task,reason,minutes:Math.max(booked.get(task.id)||0,urgent.has(task.id)||task.id===active?estimate(task):0)}]:[];
  });
  const reserved=protectedTasks.reduce((sum,item)=>sum+item.minutes,0);
  const flexible=Math.max(0,remaining-reserved);
  const ready=focusTaskQueue(tasks,now,[],byId);
  let budget=flexible;
  const deferred=[];
  for(const task of ready.filter(task=>!urgent.has(task.id)&&!booked.has(task.id)&&task.id!==active)
    .sort((a,b)=>taskPriority(a)-taskPriority(b)||energyRank(a,mode)-energyRank(b,mode)||estimate(b)-estimate(a))){
    if(!task.estimate)continue;
    const minutes=estimate(task);
    if(minutes<=budget)budget-=minutes;
    else deferred.push({task,minutes});
  }
  return {mode,capacity,used,remaining,flexible,reserved,protectedTasks,deferred,urgent,logged};
}

function energyRank(task,mode){
  if(mode!=='light')return 0;
  return task.energy==='light'?0:task.energy==='demanding'?2:1;
}

export function capacityTaskFit(queue,review,windowMinutes,nextTaskId){
  const protectedIds=new Set(review.protectedTasks.map(({task})=>task.id));
  return queue.flatMap(task=>{
    if(task.id===nextTaskId)return [];
    const estimate=(task.estimate||0)-Math.floor((review.logged.get(task.id)||0)/minuteMs);
    if(estimate<=0)return [];
    const budget=protectedIds.has(task.id)?review.remaining:review.flexible;
    const fit=taskTimeFit({...task,estimate},Math.min(budget,windowMinutes),true);
    return fit&&(!fit.partial||review.urgent.has(task.id))?[{task,...fit}]:[];
  }).sort((a,b)=>Number(review.urgent.has(b.task.id))-Number(review.urgent.has(a.task.id))||
    taskPriority(a.task)-taskPriority(b.task)||energyRank(a.task,review.mode)-energyRank(b.task,review.mode)||
    Number(a.partial)-Number(b.partial)||b.minutes-a.minutes)[0]||null;
}
