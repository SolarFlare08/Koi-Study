const validTime=value=>typeof value==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);

export function taskDeadlineTime(task){
  return task.deadline&&validTime(task.deadlineTime)?task.deadlineTime:'';
}

export function taskDeadlineAt(task){
  if(!task.deadline)return null;
  const time=taskDeadlineTime(task);
  const cutoff=new Date(`${task.deadline}T${time||'00:00'}`);
  if(!Number.isFinite(+cutoff))return null;
  if(!time)cutoff.setDate(cutoff.getDate()+1);
  return +cutoff;
}

export function deadlineEndMinute(task,day,end=1440){
  if(!task.deadline||day<task.deadline)return end;
  if(day>task.deadline)return 0;
  const time=taskDeadlineTime(task);
  if(!time)return end;
  const cutoff=new Date(taskDeadlineAt(task));
  return Math.min(end,cutoff.getHours()*60+cutoff.getMinutes());
}

export function deadlinePassed(task,now){
  const cutoff=taskDeadlineAt(task);
  return cutoff!==null&&+now>=cutoff;
}

export function finishesAfterDeadline(task,end){
  const cutoff=taskDeadlineAt(task);
  return cutoff!==null&&+end>cutoff;
}
