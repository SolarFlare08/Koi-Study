import {dayKey,formatDuration} from './state.js';
import {checkpointPhotoLimit,encodeCheckpointPhoto,loadCheckpointPhotos,loadCheckpointPins} from './checkpoint-photos.js';

export const CROCHET_KEY='yin-and-yang.crochet.v1';
const statuses={planned:'Planned',making:'In progress',paused:'Paused',finished:'Finished'};
const weights=['Lace','Fingering','Sport','DK','Worsted','Aran','Bulky','Super bulky','Jumbo'];
const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const clean=(value,limit)=>typeof value==='string'?value.trim().slice(0,limit):'';
const whole=(value,max=100000)=>Math.min(max,Math.max(0,Math.trunc(Number(value)||0)));
const validStamp=value=>Number.isSafeInteger(value)&&value>0&&value<=8.64e15;
const validCount=value=>Number.isInteger(value)&&value>=0&&value<=100000;
const countChangeDate=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'});
const countDelta=new Intl.NumberFormat(undefined,{signDisplay:'always'});
function cleanCountChange(change,count){
  if(typeof change?.id!=='string'||!change.id||!validStamp(change.at)||!validCount(change.from)||
    change.to!==count||change.from===count)return null;
  return {id:change.id,at:change.at,from:change.from,to:count,
    ...(change.undone===true?{undone:true}:{}),
    ...(change.to===0&&(change.previousResetAt===null||validStamp(change.previousResetAt))?{previousResetAt:change.previousResetAt}:{})};
}
const counterCount=(project,counter)=>counter?counter.count:project.rows;

export function setCrochetCount(project,counter,to,{now=Date.now(),reset=false,undone=false}={}){
  const from=counterCount(project,counter);
  if(!validCount(to)||to===from)return false;
  const target=counter||project;
  const change={id:crypto.randomUUID(),at:now,from,to};
  if(reset){
    change.previousResetAt=target.yarnResetAt??null;
    target.yarnResetAt=now;
  }
  if(undone)change.undone=true;
  if(counter)counter.count=to;else project.rows=to;
  target.lastCountChange=change;
  return true;
}

export function undoCrochetCount(project,counter,id,now=Date.now()){
  const target=counter||project,change=target.lastCountChange;
  if(!change||change.id!==id||change.undone||change.to!==counterCount(project,counter))return false;
  if(Object.hasOwn(change,'previousResetAt')){
    if(target.yarnResetAt!==change.at)return false;
    if(change.previousResetAt===null)delete target.yarnResetAt;else target.yarnResetAt=change.previousResetAt;
  }
  return setCrochetCount(project,counter,change.from,{now,undone:true});
}

export const crochetCountChangeLabel=change=>`${countDelta.format(change.to-change.from)} · ${countChangeDate.format(change.at)}`;
function cleanYarnSample(sample){
  const {basis,from,to}=sample||{};
  return typeof basis==='string'&&Number.isInteger(from)&&Number.isInteger(to)&&from>=0&&to>from&&to<=100000?{basis,from,to}:null;
}
function counterCheckpoint(project,counter){
  if(!counter){
    const point=project.checkpoints.findLast(item=>!item.counterId);
    return point?{row:point.rows,note:point.note}:null;
  }
  const recorded=point=>point.counters.find(value=>value.id?value.id===counter.id:value.name===counter.name);
  const point=project.checkpoints.findLast(recorded);
  return point?{row:recorded(point).count,note:point.note}:null;
}
function makeCheckpoint(project,note,{counter,rowsOnly=false,photos=[]}={}){
  const counters=counter?[counter]:rowsOnly?[]:project.counters;
  return {id:crypto.randomUUID(),at:Date.now(),note,rows:project.rows,
    counters:counters.map(({id,name,count})=>({id,name,count})),
    ...(counter?{counterId:counter.id}:{}),...(photos.length?{photos}:{})};
}
const color=value=>/^#[\da-f]{6}$/i.test(value)?value:'#ad7d76';
const number=new Intl.NumberFormat().format;
function checkpointCounts(point){
  return [...(point.counterId?[]:[`Rows ${number(point.rows)}`]),...point.counters.map(counter=>`${counter.name} ${number(counter.count)}`)].join(' · ');
}
export function crochetResumeDetails(project){
  const checkpoint=project.checkpoints.reduce((latest,point)=>
    !latest||point.at>=latest.at?point:latest,null);
  const counters=[{name:'Rows',count:project.rows,instruction:project.rowInstruction},...project.counters];
  const instructions=counters.filter(counter=>counter.instruction?.row>counter.count)
    .map(({name,instruction})=>({name,...instruction}));
  return {checkpoint,counts:checkpoint?checkpointCounts(checkpoint):'',instructions};
}
const validTimeLog=({date,minutes})=>/^\d{4}-\d{2}-\d{2}$/.test(date)&&dayKey(new Date(date+'T12:00:00'))===date&&
  Number.isInteger(minutes)&&minutes>=1&&minutes<=1440;
const timedLog=item=>validStamp(item?.startedAt)&&validStamp(item?.endedAt)&&item.endedAt>item.startedAt;
const loggedTime=item=>timedLog(item)?item.endedAt-item.startedAt:item.minutes*60000;
const formatTime=ms=>{
  const seconds=Math.round(ms/1000),minutes=Math.floor(seconds/60);
  if(!seconds)return ms?'Less than 1 sec':'0 min';
  return [minutes>=60?`${number(Math.floor(minutes/60))} h`:'',minutes%60?`${minutes%60} min`:'',
    seconds%60?`${seconds%60} sec`:''].filter(Boolean).join(' ');
};
const patternUrl=value=>{
  try {
    const url=new URL(value);
    return ['https:','http:'].includes(url.protocol)?url.href:'';
  } catch { return ''; }
};
function rowInstruction(value,count){
  const text=clean(value?.text,500),row=Number(value?.row);
  return text?{text,row:Number.isInteger(row)&&row>=1&&row<=100000?row:Math.min(count+1,100000)}:undefined;
}
function cleanProject(item){
  const rows=whole(item.rows);
  const counters=Array.isArray(item.counters)?item.counters.filter(counter=>typeof counter?.id==='string'&&clean(counter.name,60))
    .map(counter=>{
      const count=whole(counter.count),instruction=rowInstruction(counter.instruction,count);
      const lastCountChange=cleanCountChange(counter.lastCountChange,count);
      return {id:counter.id,name:clean(counter.name,60),count,...(instruction&&{instruction}),
        ...(lastCountChange&&{lastCountChange}),
        ...(whole(counter.goal)?{goal:whole(counter.goal)}:{}),...(validStamp(counter.yarnResetAt)?{yarnResetAt:counter.yarnResetAt}:{})};
    }):[];
  const instruction=rowInstruction(item.rowInstruction,rows);
  const lastCountChange=cleanCountChange(item.lastCountChange,rows);
  const checkpoints=Array.isArray(item.checkpoints)?item.checkpoints.filter(point=>typeof point?.id==='string'&&Number.isFinite(point.at)&&clean(point.note,1000))
    .map(point=>({id:point.id,at:point.at,note:clean(point.note,1000),rows:whole(point.rows),
      ...(typeof point.counterId==='string'&&point.counterId?{counterId:point.counterId}:{}),
      ...(point.photos?.length&&{photos:loadCheckpointPhotos(point.photos)}),
      counters:Array.isArray(point.counters)?point.counters.filter(counter=>clean(counter?.name,60))
        .map(counter=>({name:clean(counter.name,60),count:whole(counter.count),...(typeof counter.id==='string'&&{id:counter.id})})):[]})):[];
  const patternChanges=Array.isArray(item.patternChanges)?item.patternChanges.filter(change=>
    typeof change?.id==='string'&&Number.isFinite(change.at)&&clean(change.note,1000))
    .map(change=>({id:change.id,at:change.at,row:whole(change.row),note:clean(change.note,1000)})):[];
  const yarnIds=Array.isArray(item.yarnIds)?[...new Set(item.yarnIds.filter(id=>typeof id==='string'))]:[];
  return {id:item.id,name:clean(item.name,100),status:Object.hasOwn(statuses,item.status)?item.status:'planned',
    rows,...(instruction&&{rowInstruction:instruction}),goal:whole(item.goal),hook:clean(item.hook,40),pattern:patternUrl(clean(item.pattern,1000)),
    ...(lastCountChange&&{lastCountChange}),
    ...(counters.some(counter=>counter.id===item.yarnForecastCounterId)?{yarnForecastCounterId:item.yarnForecastCounterId}:{}),
    ...(counters.some(counter=>counter.id===item.patternCounterId)?{patternCounterId:item.patternCounterId}:{}),
    ...(validStamp(item.yarnResetAt)?{yarnResetAt:item.yarnResetAt}:{}),
    notes:clean(item.notes,3000),counters,checkpoints,patternChanges,yarnIds,
    yarnNeeds:Object.fromEntries(Object.entries(item.yarnNeeds||{}).filter(([id,grams])=>yarnIds.includes(id)&&Number.isInteger(grams)&&grams>0&&grams<=1000000))};
}
const skeinMeasure=value=>{
  const amount=Number(value);
  return amount>=0.01&&amount<=1000000?amount:0;
};
function cleanYarn(item){
  const skeinYards=skeinMeasure(item.skeinYards),skeinGrams=skeinMeasure(item.skeinGrams);
  return {id:item.id,name:clean(item.name,100),colorway:clean(item.colorway,75),color:color(item.color),
    grams:whole(item.grams,1000000),weight:weights.includes(item.weight)?item.weight:'',fiber:clean(item.fiber,80),lot:clean(item.lot,45),...(skeinYards&&{skeinYards}),...(skeinGrams&&{skeinGrams})};
}
export function loadCrochet(storage,{includeTimer=true}={}){
  try {
    const data=JSON.parse(storage.getItem(CROCHET_KEY));
    const records=key=>Array.isArray(data?.[key])?data[key].filter(item=>typeof item?.id==='string'):[];
    const yarn=records('yarn').map(cleanYarn).filter(item=>item.name);
    const yarnIds=new Set(yarn.map(item=>item.id));
    const projects=records('projects').map(cleanProject).filter(item=>item.name);
    for (const project of projects) project.yarnIds=project.yarnIds.filter(id=>yarnIds.has(id));
    const usage=records('usage').filter(item=>typeof item.yarnId==='string'&&Number.isInteger(item.grams)&&item.grams>0&&Number.isFinite(item.at))
      .map(({id,yarnId,projectId,grams,at,sample})=>{
        const measured=cleanYarnSample(sample);
        return {id,yarnId,projectId,grams,at,...(measured?{sample:measured}:{})};
      });
    const projectIds=new Set(projects.map(item=>item.id));
    const timeLog=records('timeLog').filter(item=>projectIds.has(item.projectId)&&(timedLog(item)||validTimeLog(item)))
      .map(({id,projectId,date,minutes,startedAt,endedAt})=>timedLog({startedAt,endedAt})?
        {id,projectId,date:dayKey(new Date(startedAt)),minutes:Math.ceil((endedAt-startedAt)/60000),startedAt,endedAt}:{id,projectId,date,minutes});
    const timer=data?.timer;
    const active=includeTimer&&typeof timer?.id==='string'&&timer.id&&projectIds.has(timer.projectId)&&validStamp(timer.startedAt);
    return {projects,yarn,usage,timeLog,...(active?{timer:{id:timer.id,projectId:timer.projectId,startedAt:timer.startedAt}}:{})};
  } catch { return {projects:[],yarn:[],usage:[],timeLog:[]}; }
}
export function logCrochetTime(data,{projectId,date,minutes}){
  if(!data.projects.some(item=>item.id===projectId)||!validTimeLog({date,minutes})||date>dayKey())return false;
  (data.timeLog??=[]).unshift({id:crypto.randomUUID(),projectId,date,minutes});
  return true;
}
export function crochetTimerChange(data,action,projectId,timerId,now=Date.now()){
  const project=data.projects.find(item=>item.id===projectId);
  if(!project)return {error:'This project is no longer available.'};
  const timer=data.timer;
  if(action==='start'){
    if(timer)return {error:'A Stitchbook timer is already running. Stop it before starting another.'};
    data.timer={id:crypto.randomUUID(),projectId,startedAt:now};
    return {message:'Crochet timer started.'};
  }
  if(!timer||timer.id!==timerId||timer.projectId!==projectId)return {error:'This timer has already changed.'};
  if(action==='save'){
    if(now<=timer.startedAt)return {error:'Let the timer run for a moment before saving.'};
    data.timeLog.unshift({...timer,date:dayKey(new Date(timer.startedAt)),minutes:Math.ceil((now-timer.startedAt)/60000),endedAt:now});
  }
  delete data.timer;
  return {message:action==='save'?'Crochet session saved in Stitchbook and Actual time.':'Crochet timer discarded.'};
}

export function crochetSessionBlocks(data,date){
  const first=new Date(date.getFullYear(),date.getMonth(),date.getDate());
  const next=new Date(date.getFullYear(),date.getMonth(),date.getDate()+1);
  const names=new Map(data.projects.map(project=>[project.id,project.name]));
  const wallMinutes=timestamp=>{
    const time=new Date(timestamp);
    return time.getHours()*60+time.getMinutes()+time.getSeconds()/60+time.getMilliseconds()/60000;
  };
  return data.timeLog.flatMap(item=>{
    if(!timedLog(item)||item.endedAt<=+first||item.startedAt>=+next)return [];
    const from=Math.max(+first,item.startedAt),to=Math.min(+next,item.endedAt);
    const start=Math.floor(wallMinutes(from)),end=to===+next?1440:Math.max(start+1,Math.ceil(wallMinutes(to)));
    return [{start,end,elapsed:to-from,crochetSession:{...item,title:names.get(item.projectId)||'Crochet project',from,to}}];
  });
}
export function logYarnUse(data,{yarnId,projectId='',grams,sample},now=Date.now()){
  const yarn=data.yarn.find(item=>item.id===yarnId);
  const project=data.projects.find(item=>item.id===projectId);
  if (!yarn||!Number.isInteger(grams)||grams<1||grams>yarn.grams||projectId&&!project?.yarnIds.includes(yarnId)) return false;
  const measurement=cleanYarnSample(sample);
  if(sample){
    const progress=project&&forecastProgress(project);
    if(!measurement||!progress||measurement.basis!==progress.basis||measurement.to>progress.count||now<progress.since)return false;
    const uses=projectYarnUse(data,project,yarnKey(yarn));
    if(sampledYarnUse(uses,progress).some(({sample:prior})=>prior.from<measurement.to&&prior.to>measurement.from&&
      (prior.from!==measurement.from||prior.to!==measurement.to)))return false;
  }
  yarn.grams-=grams;
  data.usage.push({id:crypto.randomUUID(),yarnId,projectId,grams,at:now,...(measurement?{sample:measurement}:{})});
  return true;
}

export function yarnStashYards(yarn){
  const yards=skeinMeasure(yarn.skeinYards),grams=skeinMeasure(yarn.skeinGrams);
  return yards&&grams?whole(yarn.grams,1000000)*yards/grams:0;
}
export function yarnSubstitution(totalYards,yardsPerSkein,stashYards=0){
  if(!skeinMeasure(totalYards)||!skeinMeasure(yardsPerSkein)||!Number.isFinite(stashYards)||stashYards<0)return null;
  const skeins=yards=>{
    const result=yards/yardsPerSkein;
    const nearest=Math.round(result);
    return nearest&&Math.abs(result-nearest)<=4*Number.EPSILON*result?nearest:Math.ceil(result);
  };
  const difference=totalYards-stashYards;
  const remainingYards=difference<=4*Number.EPSILON*totalYards?0:difference;
  return {totalSkeins:skeins(totalYards),remainingYards,toBuy:skeins(remainingYards)};
}

const yarnKey=yarn=>JSON.stringify([yarn.name,yarn.colorway,yarn.weight].map(value=>String(value||'').trim().replace(/\s+/g,' ').toLowerCase()));
function forecastProgress(project){
  const counter=project.counters?.find(item=>item.id===project.yarnForecastCounterId);
  return {basis:counter?.id||'',name:counter?.name||'Rows',count:counter?.count??project.rows,
    goal:counter?counter.goal||0:project.goal,since:(counter||project).yarnResetAt||0};
}
function projectYarnUse(data,project,key){
  const matchingIds=new Set(data.yarn.filter(yarn=>yarnKey(yarn)===key).map(yarn=>yarn.id));
  return data.usage.filter(use=>use.projectId===project.id&&matchingIds.has(use.yarnId));
}
function sampledYarnUse(uses,progress){
  return uses.filter(use=>use.sample?.basis===progress.basis&&use.at>=progress.since&&use.sample.to<=progress.count);
}
export function projectYarnForecast(data,project){
  const linked=data.yarn.filter(yarn=>project.yarnIds.includes(yarn.id));
  const progress=forecastProgress(project),remaining=Math.max(0,progress.goal-progress.count);
  return [...new Map(linked.map(yarn=>[yarnKey(yarn),yarn])).entries()].map(([key,yarn])=>{
    const uses=projectYarnUse(data,project,key),intervals=new Map();
    for(const {sample,grams} of sampledYarnUse(uses,progress)){
      const id=`${sample.from}:${sample.to}`;
      const interval=intervals.get(id)||{from:sample.from,to:sample.to,units:sample.to-sample.from,grams:0};
      interval.grams+=grams;intervals.set(id,interval);
    }
    let end=0;
    const samples=[...intervals.values()].sort((a,b)=>a.from-b.from||a.to-b.to).filter(sample=>{
      if(sample.from<end)return false;
      end=sample.to;return true;
    });
    const tally=samples.reduce((sum,item)=>sum+item.grams,0),units=samples.reduce((sum,item)=>sum+item.units,0);
    const used=uses.reduce((sum,use)=>sum+use.grams,0);
    const onHand=data.yarn.reduce((sum,item)=>sum+(yarnKey(item)===key?item.grams:0),0);
    const manual=linked.reduce((sum,item)=>sum+(yarnKey(item)===key?(project.yarnNeeds?.[item.id]||0):0),0);
    const legacy=!samples.length&&!progress.basis&&!progress.since&&progress.count>0&&used>0&&!uses.some(use=>use.sample);
    const rate=units?tally/units:legacy?used/progress.count:0;
    let forecast=null;
    if(progress.goal&&rate){
      const rates=samples.map(item=>item.grams/item.units),low=Math.min(rate,...rates),high=Math.max(rate,...rates);
      const stable=high<=low*1.25,covered=units>=progress.count/2;
      const confidence=samples.length>=3&&stable&&covered?'high':samples.length>=2&&high<=low*1.75?'medium':'low';
      forecast={remaining,rate,grams:Math.ceil(remaining*rate-1e-9),
        range:[Math.ceil(remaining*low-1e-9),Math.ceil(remaining*high-1e-9)],
        runout:Math.floor(onHand/rate+1e-9),confidence,samples:samples.length,units};
    }
    return {key,yarn,progress,onHand,forecast,manual:manual?Math.max(0,manual-used):null};
  });
}
export function yarnShoppingList(data){
  const stock=new Map();
  for(const yarn of data.yarn){
    const id=yarnKey(yarn), row=stock.get(id)||{name:yarn.name,colorway:yarn.colorway,weight:yarn.weight,color:yarn.color,onHand:0,needed:0,projects:[]};
    row.onHand+=yarn.grams;stock.set(id,row);
  }
  for(const project of data.projects){
    if(project.status!=='planned'&&project.status!=='making')continue;
    for(const {key,forecast,manual} of projectYarnForecast(data,project)){
      const prediction=forecast&&(forecast.samples||manual===null)?forecast:null;
      const grams=prediction?.grams??manual??0;
      if(grams<=0)continue;
      const row=stock.get(key);row.needed+=grams;row.projects.push({name:project.name,grams,...(prediction?{confidence:prediction.confidence}:{})});
    }
  }
  return [...stock.values()].filter(row=>row.needed>row.onHand).map(row=>({...row,shortage:row.needed-row.onHand}))
    .sort((a,b)=>(a.colorway||a.name).localeCompare(b.colorway||b.name));
}
const yarnIllustration=`<svg viewBox="0 0 230 125" fill="none" aria-hidden="true">
  <defs><pattern id="stitchwork" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 6 7 0" stroke="#a96c62" opacity=".28" stroke-width="1.1"/></pattern></defs>
  <path d="M14 102C42 91 47 114 74 102C93 93 97 78 102 73" stroke="#ab796b" stroke-width="2.1" stroke-linecap="round"/>
  <path d="M78 34C103 14 151 31 161 57C173 83 152 105 123 105C98 106 69 92 65 72C61 56 67 45 78 34Z" fill="#cda099" stroke="#98645d" stroke-width="1.4"/>
  <path d="M78 34C103 14 151 31 161 57C173 83 152 105 123 105C98 106 69 92 65 72C61 56 67 45 78 34Z" fill="url(#stitchwork)"/>
  <path d="M69 49c17 6 34 22 52 54M74 43c19 5 40 26 57 61M79 38c23 7 44 30 60 65M88 34c24 9 46 32 60 65M97 31c25 9 46 33 59 60M108 30c22 9 39 26 51 46" stroke="#f4d3c4" stroke-width="1.5" stroke-linecap="round"/>
  <path d="m132 68 61-39c8-4 8-12 2-12-4 0-7 3-7 6" stroke="#7f8866" stroke-width="4" stroke-linecap="round"/>
  <path d="M160 86q13 15 29 11m-16-3q1-13 11-16m-5 19q10 1 14 7" stroke="#8f9879" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M37 54v12m-6-6h12m167-9v9m-5-4h10" stroke="#b98769" stroke-width="1.25" stroke-linecap="round"/>
</svg>`;

export function installCrochet({root,storage,storageEvent=key=>key,notify}){
  let data=loadCrochet(storage),view='projects',statusFilter='all',editor=null,anchor=null,patternBoard;
  let sessionRevision=0;
  const $=selector=>root.querySelector(selector);
  root.innerHTML=`<div class="crochet-wrap">
    <header class="crochet-hero"><div><span>THE CRAFT ROOM</span><h2 id="crochet-heading">Stitchbook</h2><p>Keep your projects, time, row counts, and yarn in one place.</p></div>${yarnIllustration}</header>
    <div class="crochet-navigation"><div class="crochet-tabs" role="group" aria-label="Crochet views"><button type="button" data-crochet-view="projects">Projects</button><button type="button" data-crochet-view="yarn">Yarn stash</button><button type="button" data-crochet-view="shopping">Shopping list</button></div><button type="button" class="crochet-primary" id="crochet-add"></button></div>
    <div id="crochet-content"></div>
  </div><dialog id="crochet-dialog"></dialog><dialog id="crochet-pattern-board" aria-labelledby="pattern-board-title"></dialog>`;
  const content=$('#crochet-content'), dialog=$('#crochet-dialog');
  const add=$('#crochet-add');
  const patternDialog=$('#crochet-pattern-board');

  function commit(next){
    try { storage.setItem(CROCHET_KEY,JSON.stringify(next)); }
    catch { notify('Could not save your crochet changes on this device.'); return false; }
    data=next;
    sessionRevision++;
    return true;
  }
  function editCounterCount(projectId,counterId,apply){
    const next=loadCrochet(storage),project=next.projects.find(item=>item.id===projectId);
    const counter=project?.counters.find(item=>item.id===counterId);
    if(!project||(counterId!=null&&!counter))return {error:'This counter is no longer available.'};
    const error=apply(project,counter);
    if(error)return {error};
    return commit(next)?{project,counter,count:counterCount(project,counter)}:{error:'Could not save the counter on this device.'};
  }
  function changeCounter(projectId,counterId,step){
    return editCounterCount(projectId,counterId,(project,counter)=>{
      const count=counterCount(project,counter)+step;
      if(!validCount(count))return 'The resulting row count must be between 0 and 100,000.';
      setCrochetCount(project,counter,count);
    });
  }
  function countChangeMarkup(change,name){
    if(!change)return '';
    return `<span>${change.undone?'Undo applied':'Last change'} <strong>${countDelta.format(change.to-change.from)}</strong>
      <time datetime="${new Date(change.at).toISOString()}">${escape(countChangeDate.format(change.at))}</time></span>
      ${change.undone?'':`<button type="button" class="crochet-link" data-counter-undo="${escape(change.id)}" aria-label="Undo last change to ${escape(name)}">Undo</button>`}`;
  }
  function countChangeRow(target,name){
    return `<div class="crochet-counter-change" data-counter-change ${target.lastCountChange?'':'hidden'}>${countChangeMarkup(target.lastCountChange,name)}</div>`;
  }
  function instructionMarkup(instruction,count){
    if(!instruction)return '';
    return `<p class="crochet-row-instruction"><strong>Row ${number(instruction.row)}</strong> · ${escape(instruction.text)}
      <small data-instruction-done ${count<instruction.row?'hidden':''}>Done</small></p>`;
  }
  function checkpointMarkup(point){
    return point?`<p class="crochet-counter-checkpoint"><span>Last checkpoint</span><strong>Row ${number(point.row)}</strong> · ${escape(point.note)}</p>`:'';
  }
  function instructionFields(instruction){
    return `<fieldset class="crochet-instruction-fields"><legend>Next row instruction</legend>
      <label>Row number<input name="instructionRow" type="number" min="1" max="100000" step="1" value="${instruction?.row||''}" placeholder="Defaults to the next row"></label>
      <label>Instruction<textarea name="instructionText" rows="2" maxlength="500" placeholder="e.g. Decrease at both ends">${escape(instruction?.text)}</textarea></label></fieldset>`;
  }
  const confidenceLabel={low:'Low confidence',medium:'Moderate confidence',high:'High confidence'};
  function forecastMarkup(project){
    if(project.status==='finished'||!project.yarnIds.length)return '';
    const items=projectYarnForecast(data,project);
    if(!items.length)return '';
    const {goal,name,count,basis}=items[0].progress;
    const unit=basis?'counts':'rows';
    return `<h4>Yarn forecast</h4><p>${escape(name)} · ${number(count)}${goal?` of ${number(goal)}`:''}</p>
      ${goal?`<ul>${items.map(({yarn,forecast,manual,onHand})=>{
        const shortage=forecast&&forecast.grams>onHand,range=forecast?.range;
        return `<li><strong>${escape(yarn.colorway||yarn.name)}</strong>${forecast?` <small data-yarn-confidence="${forecast.confidence}">${confidenceLabel[forecast.confidence]}</small>
          <p>${forecast.remaining?`About ${number(forecast.grams)} g needed · ${number(onHand)} g in matching stash`:'Progress goal reached.'}</p>
          ${shortage?`<p class="crochet-forecast-shortage">${forecast.runout?`May run out after about ${number(forecast.runout)} more ${forecast.runout===1?unit.slice(0,-1):unit}, at ${basis?escape(name)+' count':'row'} ${number(count+forecast.runout)}.`:'May run out before finishing the next '+(basis?'count.':'row.')}</p>`:
            range[1]>onHand?'<p class="crochet-forecast-shortage">Stash may fall short if the remaining work uses yarn at the higher observed rate.</p>':''}
          ${forecast.samples?`<p>${forecast.samples} measured ${forecast.samples===1?'interval':'intervals'} across ${number(forecast.units)} ${forecast.units===1?unit.slice(0,-1):unit}${range[0]!==range[1]?` · ${number(range[0])}–${number(range[1])} g at the observed rates`:''}</p>`:
            `<p>Based on all project usage divided by the current row count.${manual!==null?' Shopping still uses your entered total until you log an interval.':''}</p>`}`:
          '<p>Log yarn use with a starting and ending count to get an estimate.</p>'}</li>`;
      }).join('')}</ul>`:`<p>${basis?'Set a goal in the selected counter’s editor.':'Set a row goal in Edit project, or choose a counter with a goal.'}</p>`}`;
  }
  function refreshProjectForecast(card,project){
    const container=card.querySelector('[data-yarn-forecast]');
    container.innerHTML=forecastMarkup(project);container.hidden=!container.childElementCount;
  }
  function projectCard(project){
    const yarn=project.yarnIds.flatMap(id=>data.yarn.find(item=>item.id===id)||[]);
    const used=data.usage.filter(item=>item.projectId===project.id).reduce((sum,item)=>sum+item.grams,0);
    const worked=data.timeLog.filter(item=>item.projectId===project.id).reduce((sum,item)=>sum+loggedTime(item),0);
    const timer=data.timer?.projectId===project.id?data.timer:null;
    const percent=project.goal?Math.min(100,Math.floor(project.rows/project.goal*100)):null;
    const checkpoint=project.checkpoints.at(-1);
    const change=project.patternChanges.at(-1);
    return `<article class="crochet-project" data-crochet-id="${escape(project.id)}">
      <div class="crochet-card-heading"><div><span class="crochet-status" data-status="${project.status}">${statuses[project.status]}</span><h3>${escape(project.name)}</h3></div><button type="button" class="crochet-link" data-crochet-edit="projects" aria-label="Edit ${escape(project.name)}">Edit</button></div>
      <div class="crochet-project-meta">${[project.hook?`Hook ${escape(project.hook)}`:'',project.pattern?`<a href="${escape(project.pattern)}" target="_blank" rel="noopener noreferrer">Pattern ↗</a>`:'',used?`${number(used)} g used`:''].filter(Boolean).join('<span aria-hidden="true"> · </span>')||'Project details'}</div>
      <div class="crochet-counter"><div><span>Rows</span><output aria-label="Rows for ${escape(project.name)}">${number(project.rows)}${project.goal?` <small>/ ${number(project.goal)}</small>`:''}</output></div><div class="crochet-counter-buttons"><button type="button" data-row-step="-1" aria-label="Subtract a row from ${escape(project.name)}" ${project.rows?'':'disabled'}>−</button><button type="button" data-row-step="1" aria-label="Add a row to ${escape(project.name)}" ${project.rows>=100000?'disabled':''}>+</button></div><button type="button" class="crochet-link" data-counter-reset aria-label="Reset rows for ${escape(project.name)}" ${project.rows?'':'disabled'}>Reset</button></div>
      ${countChangeRow(project,'Rows')}
      ${instructionMarkup(project.rowInstruction,project.rows)}
      ${checkpointMarkup(counterCheckpoint(project))}
      ${percent===null?'':`<progress aria-label="Row goal progress for ${escape(project.name)}" max="100" value="${percent}"></progress>`}
      <div class="crochet-counters">${project.counters.map(counter=>`<div data-counter-id="${escape(counter.id)}"><div class="crochet-counter">
        <div><span>${escape(counter.name)}</span><output aria-label="${escape(counter.name)} count">${number(counter.count)}${counter.goal?` <small>/ ${number(counter.goal)}</small>`:''}</output></div>
        <div class="crochet-counter-buttons"><button type="button" data-counter-step="-1" aria-label="Decrease ${escape(counter.name)}" ${counter.count?'':'disabled'}>−</button>
        <button type="button" data-counter-step="1" aria-label="Increase ${escape(counter.name)}" ${counter.count>=100000?'disabled':''}>+</button></div>
        <button type="button" class="crochet-link" data-crochet-counter aria-label="Edit ${escape(counter.name)} counter">Edit</button>
        <button type="button" class="crochet-link" data-counter-reset aria-label="Reset ${escape(counter.name)} counter" ${counter.count?'':'disabled'}>Reset</button>
        </div>${countChangeRow(counter,counter.name)}${instructionMarkup(counter.instruction,counter.count)}${checkpointMarkup(counterCheckpoint(project,counter))}</div>`).join('')}</div>
      <div class="crochet-checkpoint-actions"><button type="button" class="crochet-link" data-crochet-counter>Add counter</button>
        <button type="button" class="crochet-link" data-crochet-checkpoint>${checkpoint?'Checkpoints':'Save checkpoint'}</button>
        <button type="button" class="crochet-link" data-pattern-board aria-haspopup="dialog">Pattern board</button></div>
      ${checkpoint?.photos?.length?`<div class="crochet-resume"><details class="crochet-photo-details"><summary>Latest checkpoint photos (${checkpoint.photos.length})</summary>${checkpointGallery(checkpoint.photos)}</details></div>`:''}
      <div class="crochet-worked"><span>Time worked <strong>${formatTime(worked)}</strong></span><div class="crochet-timer-actions">
        <button type="button" class="crochet-link" data-crochet-time aria-label="Log time for ${escape(project.name)}">Log time</button>
        ${timer?`<output data-crochet-elapsed aria-label="Crochet timer" aria-live="off">${formatDuration(Math.max(0,Date.now()-timer.startedAt))}</output>
          <button type="button" class="crochet-primary" data-crochet-timer="save" data-timer-id="${escape(timer.id)}">Stop &amp; save</button>
          <button type="button" class="crochet-link" data-crochet-timer="discard" data-timer-id="${escape(timer.id)}">Discard</button>`:
          `<button type="button" class="crochet-link" data-crochet-timer="start" aria-label="Start timer for ${escape(project.name)}">Start timer</button>`}
      </div></div>
      <div class="crochet-worked"><span>Pattern changes <strong>${project.patternChanges.length}</strong></span>
        <button type="button" class="crochet-link" data-crochet-pattern>Log pattern change</button></div>
      ${change?`<p class="crochet-pattern-latest"><strong>Row ${number(change.row)}</strong> · ${escape(change.note)}</p>`:''}
      ${yarn.length?`<ul class="crochet-project-yarn">${yarn.map(item=>`<li><i style="--swatch:${item.color}"></i>${escape(item.colorway||item.name)}<button type="button" class="crochet-link" data-crochet-use="${escape(item.id)}" ${item.grams?'':'disabled'} aria-label="Log use of ${escape(item.colorway||item.name)} for ${escape(project.name)}">Log use</button></li>`).join('')}</ul>`:''}
      <section class="crochet-yarn-forecast" data-yarn-forecast ${yarn.length&&project.status!=='finished'?'':'hidden'}>${forecastMarkup(project)}</section>
      ${project.notes?`<p class="crochet-project-notes">${escape(project.notes)}</p>`:''}
    </article>`;
  }
  function yarnRow(item){
    const linked=data.projects.filter(project=>project.yarnIds.includes(item.id)).length;
    const specs=[item.weight,item.fiber,item.lot?`Lot ${item.lot}`:''].filter(Boolean).join(' · ');
    return `<li class="crochet-yarn-row" data-crochet-id="${escape(item.id)}"><i class="crochet-swatch" style="--swatch:${item.color}" aria-hidden="true"></i>
      <div class="crochet-yarn-name"><h3>${escape(item.name)}</h3><p>${escape([item.colorway,specs].filter(Boolean).join(' · '))||'Yarn details'}${linked?` · ${linked} linked ${linked===1?'project':'projects'}`:''}</p></div>
      <div class="crochet-stock"><strong>${number(item.grams)} g</strong><span>on hand</span></div>
      <div class="crochet-yarn-actions"><button type="button" data-crochet-use ${item.grams?'':'disabled'} aria-label="Log yarn used from ${escape(item.name)}">Log use</button><button type="button" data-crochet-edit="yarn" aria-label="Edit ${escape(item.name)}">Edit</button></div></li>`;
  }
  function render(){
    root.querySelectorAll('[data-crochet-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.crochetView===view)));
    add.textContent=view==='projects'?'+ New project':'+ Add yarn';
    if(view==='shopping'){
      const rows=yarnShoppingList(data);
      content.innerHTML=`<div class="crochet-list-heading"><p>Shortages for planned and in-progress projects</p></div>
        ${substitutionMarkup()}
        ${rows.length?`<ul class="crochet-yarn-list shopping-shortages">${rows.map(row=>`<li>
          <h3>${escape(row.colorway||row.name)}</h3><p>${escape([row.colorway?row.name:'',row.weight].filter(Boolean).join(' · '))}</p>
          <strong>${number(row.shortage)} g to buy</strong><p>${number(row.needed)} g still needed · ${number(row.onHand)} g on hand</p>
          <ul>${row.projects.map(project=>`<li>${escape(project.name)} · ${number(project.grams)} g · ${project.confidence?confidenceLabel[project.confidence]:'Entered estimate'}</li>`).join('')}</ul></li>`).join('')}</ul>`:
          '<div class="crochet-empty"><h3>No shortages calculated</h3><p>Link yarn to a project and log use against its progress goal, or enter total grams needed, to see what to buy.</p></div>'}`;
    }else if (view==='projects') {
      const items=data.projects.filter(item=>statusFilter==='all'||item.status===statusFilter);
      const open=data.projects.filter(item=>item.status==='making').length;
      const finished=data.projects.filter(item=>item.status==='finished').length;
      content.innerHTML=`<div class="crochet-list-heading"><p>${open} in progress <span>·</span> ${finished} finished</p><label>Status <select id="crochet-filter"><option value="all">All projects</option>${Object.entries(statuses).map(([key,name])=>`<option value="${key}" ${key===statusFilter?'selected':''}>${name}</option>`).join('')}</select></label></div>
        ${items.length?`<div class="crochet-projects">${items.map(projectCard).join('')}</div>`:`<div class="crochet-empty"><h3>${data.projects.length?'No projects with this status':'Room for your first project'}</h3><p>${data.projects.length?'Choose a different status to see more projects.':'Add a pattern, start counting rows, and link yarn from your stash.'}</p></div>`}`;
    } else {
      const total=data.yarn.reduce((sum,item)=>sum+item.grams,0);
      content.innerHTML=`<div class="crochet-list-heading"><p>${data.yarn.length} ${data.yarn.length===1?'yarn':'yarns'} <span>·</span> ${number(total)} g on hand</p></div>
        ${data.yarn.length?`<ul class="crochet-yarn-list">${data.yarn.map(yarnRow).join('')}</ul>`:'<div class="crochet-empty"><h3>Your yarn basket is empty</h3><p>Add a yarn to track its colorway, dye lot, and how much you have left.</p></div>'}`;
    }
    if(view==='shopping')updateSubstitution();
    if(patternDialog.open)renderPatternBoard();
  }

  function renderPatternBoard(){
    const project=data.projects.find(item=>item.id===patternBoard.id);
    if(!project){patternDialog.close();return;}
    const photos=[...project.checkpoints].reverse().flatMap(point=>(point.photos||[]).map((photo,index)=>({
      photo,index,point,key:JSON.stringify([point.id,index])
    })));
    const picture=photos.find(item=>item.key===patternBoard.photo)||photos[0];
    patternBoard.photo=picture?.key;
    patternBoard.picture=picture;
    const counter=project.counters.find(item=>item.id===project.patternCounterId);
    const name=counter?.name||'Rows',count=counterCount(project,counter);
    const instruction=counter?counter.instruction:project.rowInstruction;
    const pins=(picture?.photo.pins||[]).flatMap(pin=>{
      const point=project.checkpoints.find(item=>item.id===pin.checkpointId);
      return point?[{pin,point}]:[];
    });
    const point=project.checkpoints.find(item=>item.id===patternBoard.point)||picture?.point;
    patternBoard.point=point?.id;
    const saved=pins.find(item=>item.point.id===point?.id)?.pin;
    const displayDate=point=>new Date(point.at).toLocaleDateString([],{dateStyle:'medium'});
    patternDialog.innerHTML=`<header class="pattern-board-header"><div><span>Pattern board</span><h3 id="pattern-board-title" tabindex="-1">${escape(project.name)}</h3></div>
      <button type="button" data-pattern-close aria-label="Close Pattern board">×</button></header>
      <div class="pattern-board-layout"><section class="pattern-board-photo" aria-label="Progress photo">
      ${picture?`<label>Progress photo<select data-pattern-photo>${photos.map(item=>
        `<option value="${escape(item.key)}" ${item===picture?'selected':''}>${escape(item.photo.name)} · ${escape(displayDate(item.point))}</option>`).join('')}</select></label>
        <div class="pattern-board-mat"><div class="pattern-board-image">
          <img src="${escape(picture.photo.src)}" alt="${escape(picture.photo.name)}">
          ${pins.map(({pin,point:target},index)=>`<button type="button" class="pattern-board-pin" data-pattern-marker="${escape(target.id)}"
            style="left:${pin.x*100}%;top:${pin.y*100}%" aria-pressed="${point===target}" aria-label="Show checkpoint ${index+1}: ${escape(target.note)}">${index+1}</button>`).join('')}
          <button type="button" data-pattern-placement aria-label="Set pin position with arrow keys" hidden></button><span class="pattern-board-pin pattern-board-preview" hidden aria-hidden="true">+</span>
        </div></div>
        <label>Checkpoint<select data-pattern-point>${[...project.checkpoints].reverse().map(item=>
          `<option value="${escape(item.id)}" ${item===point?'selected':''}>${escape(displayDate(item))} · ${escape(item.note.slice(0,110))}</option>`).join('')}</select></label>
        <div class="pattern-board-caption"><strong>${escape(checkpointCounts(point))}</strong><p>${escape(point.note)}</p></div>
        <div class="pattern-board-actions"><button type="button" class="crochet-link" data-pattern-place>${saved?'Move pin':'Place pin'}</button>
          ${saved?'<button type="button" class="crochet-link" data-pattern-remove>Remove pin</button>':''}
          <button type="button" class="crochet-primary" data-pattern-save hidden>Save pin</button>
          <button type="button" class="crochet-link" data-pattern-cancel hidden>Cancel</button></div>`:'<p>No progress photos yet. Save a checkpoint with a photo to begin.</p>'}
        <button type="button" class="crochet-link" data-pattern-checkpoints>${picture?'Manage checkpoint photos':'Add checkpoint photo'}</button>
      </section><section class="pattern-board-counter" aria-label="Active counter">
        <label>Active counter<select data-pattern-counter><option value="">Rows</option>${project.counters.map(item=>
          `<option value="${escape(item.id)}" ${item===counter?'selected':''}>${escape(item.name)}</option>`).join('')}</select></label>
        <div class="pattern-board-count"><button type="button" data-pattern-step="-1" aria-label="Decrease ${escape(name)}" ${count?'':'disabled'}>−</button>
          <output aria-label="${escape(name)} count">${number(count)}${(counter||project).goal?` <small>/ ${number((counter||project).goal)}</small>`:''}</output>
          <button type="button" data-pattern-step="1" aria-label="Increase ${escape(name)}" ${count>=100000?'disabled':''}>+</button></div>
        <section class="pattern-board-instruction"><h4>Next row instruction</h4>${instructionMarkup(instruction,count)||'<p>No instruction saved for this counter.</p>'}</section>
        ${checkpointMarkup(counterCheckpoint(project,counter))}
      </section></div><p class="pattern-board-status" role="status"></p>`;
    patternBoard.pending=null;
  }

  function refreshPatternControl(selector){
    render();
    patternDialog.querySelector(selector)?.focus({preventScroll:true});
  }

  function showPatternPosition(){
    const marker=patternDialog.querySelector('.pattern-board-preview'),pending=patternBoard.pending;
    marker.style.left=pending.x*100+'%';marker.style.top=pending.y*100+'%';
  }

  function savePatternPin(remove){
    const {picture,point,pending}=patternBoard;
    const next=loadCrochet(storage),project=next.projects.find(item=>item.id===patternBoard.id);
    const photo=project?.checkpoints.find(item=>item.id===picture.point.id)?.photos?.[picture.index];
    const status=patternDialog.querySelector('[role=status]');
    if(!photo||photo.src!==picture.photo.src||photo.name!==picture.photo.name||!project.checkpoints.some(item=>item.id===point)){
      status.textContent='The photo or checkpoint changed. Reopen the board to see the latest version.';return;
    }
    const pins=loadCheckpointPins(photo.pins).filter(pin=>pin.checkpointId!==point);
    if(!remove&&pins.length>=50){status.textContent='This photo already has 50 pins. Remove one to make room.';return;}
    if(!remove)pins.push({checkpointId:point,...pending});
    if(pins.length)photo.pins=pins;else delete photo.pins;
    if(!commit(next))return;
    refreshPatternControl('[data-pattern-place]');
    patternDialog.querySelector('[role=status]').textContent=remove?'Pin removed.':'Checkpoint pinned.';
  }

  function substitutionMarkup(){
    const available=data.yarn.filter(item=>yarnStashYards(item)>0);
    return `<details class="crochet-substitution"><summary>Yarn substitution calculator</summary>
      <form id="crochet-substitution-form" class="crochet-dialog-fields">
        <div class="crochet-fields"><label>Pattern total yardage<input name="total" type="number" min="0.01" max="1000000" step="any" inputmode="decimal" placeholder="e.g. 1200"></label>
        <label>Replacement yards per skein<input name="skein" type="number" min="0.01" max="1000000" step="any" inputmode="decimal" placeholder="e.g. 220"></label></div>
        <fieldset><legend>Usable stash</legend>
          ${available.length?`<div class="crochet-yarn-choices">${available.map(item=>`<label class="crochet-yarn-choice">
            <input type="checkbox" name="stash" value="${escape(item.id)}"><span>${escape([item.name,item.colorway,item.lot&&'Lot '+item.lot].filter(Boolean).join(' · '))} · approx. ${number(yarnStashYards(item))} yd</span></label>`).join('')}</div>`:
            '<small>Add yards and grams per skein to a yarn in Yarn stash to include it here.</small>'}
          <label>Other usable stash (yards)<input name="extra" type="number" min="0" max="1000000" step="any" inputmode="decimal" placeholder="0"></label>
        </fieldset>
        <output id="crochet-substitution-result" aria-live="polite"></output>
      </form></details>`;
  }
  function updateSubstitution(){
    const form=$('#crochet-substitution-form');
    if(!form)return;
    const {total,skein,extra}=form.elements;
    const selected=new Set(new FormData(form).getAll('stash'));
    const stash=(extra.valueAsNumber||0)+data.yarn.reduce((yards,item)=>yards+(selected.has(item.id)?yarnStashYards(item):0),0);
    const result=extra.validity.valid?yarnSubstitution(total.valueAsNumber,skein.valueAsNumber,stash):null;
    const output=$('#crochet-substitution-result');
    if(!result){
      output.textContent=[total,skein,extra].some(input=>!input.validity.valid)
        ?'Check the yardage ranges.' : 'Enter both yardages to calculate how many skeins to buy.';
      return;
    }
    const label=count=>`${number(count)} ${count===1?'skein':'skeins'}`;
    output.innerHTML=`<strong>${label(result.toBuy)} to buy</strong>
      <span>${label(result.totalSkeins)} without stash · approx. ${number(stash)} yd of usable stash · ${number(result.remainingYards)} yd left to cover</span>`;
  }

  function projectFields(item){
    const yarn=data.yarn.map(y=>`<div class="crochet-yarn-need"><label class="crochet-yarn-choice"><input type="checkbox" name="yarnIds" value="${escape(y.id)}" ${item?.yarnIds.includes(y.id)?'checked':''}><i style="--swatch:${y.color}"></i><span>${escape(y.colorway?`${y.name} · ${y.colorway}`:y.name)}</span></label>
      <label>Total grams needed<input name="need:${escape(y.id)}" type="number" min="0" max="1000000" step="1" value="${item?.yarnNeeds?.[y.id]||''}"></label></div>`).join('');
    return `<label>Project name<input name="name" required maxlength="100" value="${escape(item?.name)}" placeholder="e.g. Willow cardigan"></label>
      <div class="crochet-fields"><label>Status<select name="status">${Object.entries(statuses).map(([key,name])=>`<option value="${key}" ${item?.status===key?'selected':''}>${name}</option>`).join('')}</select></label><label>Hook size<input name="hook" maxlength="40" value="${escape(item?.hook)}" placeholder="e.g. 4 mm"></label>
      <label>Rows worked<input name="rows" type="number" min="0" max="100000" step="1" value="${item?.rows??0}"></label><label>Row goal (optional)<input name="goal" type="number" min="1" max="100000" step="1" value="${item?.goal||''}"></label></div>
      ${instructionFields(item?.rowInstruction)}
      ${item?.counters.length?`<label>Yarn forecast uses<select name="yarnForecastCounterId"><option value="">Project rows</option>${item.counters.map(counter=>`<option value="${escape(counter.id)}" ${item.yarnForecastCounterId===counter.id?'selected':''}>${escape(counter.name)}</option>`).join('')}</select></label>`:''}
      <label>Pattern link<input name="pattern" type="url" maxlength="1000" value="${escape(item?.pattern)}" placeholder="https://…"></label>
      <fieldset><legend>Yarn for this project</legend>${yarn?`<div class="crochet-yarn-choices">${yarn}</div>`:'<small>Add yarn to your stash to link it here.</small>'}</fieldset>
      <label>Project notes<textarea name="notes" maxlength="3000" rows="3" placeholder="Changes to the pattern, next steps…">${escape(item?.notes)}</textarea></label>`;
  }
  function yarnFields(item){
    return `<label>Yarn name<input name="name" maxlength="100" required value="${escape(item?.name)}" placeholder="e.g. Cascade 220"></label>
      <div class="crochet-fields"><label>Colorway<input name="colorway" maxlength="75" value="${escape(item?.colorway)}" placeholder="e.g. Dusty rose"></label><label>Swatch<input name="color" type="color" value="${color(item?.color)}"></label>
      <label>Yarn weight<select name="weight"><option value="">Choose a weight</option>${weights.map(weight=>`<option ${item?.weight===weight?'selected':''}>${weight}</option>`).join('')}</select></label>
      <label>Grams on hand<input name="grams" type="number" required min="0" max="1000000" step="1" value="${item?.grams??''}" placeholder="e.g. 100"></label>
      <label>Fiber<input name="fiber" maxlength="80" value="${escape(item?.fiber)}" placeholder="e.g. Merino wool"></label><label>Dye lot<input name="lot" maxlength="45" value="${escape(item?.lot)}"></label></div>
      <fieldset class="crochet-skein-fields"><legend>Skein label (optional)</legend><div class="crochet-fields">
        <label>Yards per skein<input name="skeinYards" type="number" min="0.01" max="1000000" step="any" inputmode="decimal" value="${item?.skeinYards||''}"></label>
        <label>Grams per skein<input name="skeinGrams" type="number" min="0.01" max="1000000" step="any" inputmode="decimal" value="${item?.skeinGrams||''}"></label></div>
        <small>Enter both values to estimate usable yards from grams on hand.</small></fieldset>`;
  }
  function measurementFields(projectId,yarnId){
    const project=data.projects.find(item=>item.id===projectId),yarn=data.yarn.find(item=>item.id===yarnId);
    if(!project||!yarn)return '';
    const progress=forecastProgress(project);
    if(!progress.count)return '<p class="crochet-use-context">Update the project counter after working to log a measured interval.</p>';
    const recorded=sampledYarnUse(projectYarnUse(data,project,yarnKey(yarn)),progress);
    const previous=recorded.reduce((end,use)=>Math.max(end,use.sample.to),0);
    return `<fieldset><legend>Progress covered (optional) · ${escape(progress.name)}</legend><div class="crochet-fields">
      <input type="hidden" name="forecastBasis" value="${escape(progress.basis)}">
      <label>Starting count<input name="sampleFrom" type="number" min="0" max="${progress.count-1}" step="1" placeholder="e.g. ${number(previous<progress.count?previous:0)}"></label>
      <label>Ending count<input name="sampleTo" type="number" min="1" max="${progress.count}" step="1" value="${progress.count}"></label></div>
      <small>For rows 1–10, enter 0 and 10. Leave the starting count blank to log grams only.</small></fieldset>`;
  }
  function timeFields(project){
    const today=dayKey();
    const sessions=data.timeLog.filter(item=>item.projectId===project.id).sort((a,b)=>b.date.localeCompare(a.date));
    return `<p class="crochet-use-context">${escape(project.name)} · ${formatTime(sessions.reduce((sum,item)=>sum+loggedTime(item),0))} logged</p>
      <div class="crochet-fields"><label>Date<input name="date" type="date" required max="${today}" value="${today}"></label>
      <label>Minutes worked<input name="minutes" type="number" min="1" max="1440" step="1" required placeholder="e.g. 45"></label></div>
      ${sessions.length?`<div class="crochet-time-history"><h4>Recent sessions</h4><ul>${sessions.slice(0,5).map(item=>`<li><time datetime="${item.date}">${escape(new Date(item.date+'T12:00:00').toLocaleDateString([],{dateStyle:'medium'}))}</time><span>${formatTime(loggedTime(item))}${timedLog(item)?' · Timer':''}</span></li>`).join('')}</ul></div>`:''}`;
  }
  function checkpointGallery(photos,editable=false){
    return `<div class="crochet-photo-gallery">${photos.map((photo,index)=>`<figure>
      <img src="${escape(photo.src)}" alt="Progress photo ${index+1}: ${escape(photo.name)}" loading="lazy">
      ${editable?`<label><input type="checkbox" name="removePhoto" value="${index}"> Remove photo ${index+1}</label>`:''}</figure>`).join('')}</div>`;
  }
  function checkpointFields(project,point){
    if(point)return `<p class="crochet-use-context">${escape(project.name)} · ${escape(checkpointCounts(point))}</p>
      <p class="crochet-photo-note">${escape(point.note)}</p>
      ${point.photos?.length?checkpointGallery(point.photos,true):''}${checkpointUpload()}`;
    return `<p class="crochet-use-context">${escape(project.name)} · ${escape(checkpointCounts(project))}</p>
      <label>Where to resume<textarea name="note" maxlength="1000" rows="4" required placeholder="Start the next sleeve at row 18"></textarea></label>
      ${checkpointUpload()}
      ${project.checkpoints.length?`<h4>Saved checkpoints</h4><ul class="crochet-checkpoint-history">${[...project.checkpoints].reverse().map(point=>`<li>
        <small>${escape(new Date(point.at).toLocaleString())}</small><p>${escape(point.note)}</p><small>${escape(checkpointCounts(point))}</small>
        <button type="button" class="crochet-link" data-checkpoint-photos="${escape(point.id)}">${point.photos?.length?`View / edit photos (${point.photos.length})`:'Add photos'}</button></li>`).join('')}</ul>`:''}`;
  }
  function checkpointUpload(){
    return `<label class="crochet-photo-upload">Progress photos (optional)
      <input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple aria-describedby="crochet-photo-hint">
      <small id="crochet-photo-hint">Up to ${checkpointPhotoLimit} photos per checkpoint. Images are compressed and saved with Stitchbook on this device.</small></label>`;
  }
  function patternChangeFields(project){
    return `<p class="crochet-use-context">${escape(project.name)} · ${number(project.rows)} rows</p>
      <label>Row<input name="row" type="number" min="0" max="100000" value="${project.rows}" required></label>
      <label>Pattern change<textarea name="note" rows="3" maxlength="1000" placeholder="Switched to a 4 mm hook" required></textarea></label>
      ${project.patternChanges.length?`<h4>Change history</h4><ul class="crochet-checkpoint-history">${[...project.patternChanges].reverse().map(change=>
        `<li><small>${escape(new Date(change.at).toLocaleDateString())} · Row ${number(change.row)}</small><p>${escape(change.note)}</p></li>`).join('')}</ul>`:''}`;
  }
  function openEditor(kind,id,trigger,checkpointId,usageProject=''){
    if(dialog.open&&editor?.saving)return;
    const item=data[['projects','time','counter','checkpoint','pattern-change'].includes(kind)?'projects':'yarn'].find(record=>record.id===id);
    if(!['projects','yarn'].includes(kind)&&!item)return;
    const counterId=trigger.closest('[data-counter-id]')?.dataset.counterId;
    const counter=item?.counters?.find(record=>record.id===counterId);
    const point=item?.checkpoints?.find(record=>record.id===checkpointId);
    if(checkpointId&&!point)return;
    const countTarget=kind==='counter'?counter:kind==='projects'?item:null;
    editor={kind,id,counterId,checkpointId,usageProject,initialPhotos:point?.photos||[],
      openedCount:kind==='counter'?counter?.count:item?.rows,openedChange:countTarget?.lastCountChange?.id};
    if(!dialog.open)anchor=trigger;
    const title=kind==='pattern-change'?'Pattern changes':kind==='counter'?(counter?'Edit counter':'Add counter'):kind==='checkpoint'?(point?'Checkpoint photos':'Checkpoints'):kind==='time'?'Log crochet time':kind==='use'?'Log yarn used':kind==='projects'?(item?'Edit project':'New project'):(item?'Edit yarn':'Add yarn');
    const linked=kind==='use'?data.projects.filter(project=>project.yarnIds.includes(id)):[];
    const fields=kind==='counter'?`<label>Counter name<input name="name" maxlength="60" value="${escape(counter?.name)}" required></label><div class="crochet-fields"><label>Count<input name="count" type="number" min="0" max="100000" required value="${counter?.count??0}"></label><label>Goal (optional)<input name="counterGoal" type="number" min="1" max="100000" value="${counter?.goal||''}"></label></div>${instructionFields(counter?.instruction)}`:
      kind==='pattern-change'?patternChangeFields(item):kind==='checkpoint'?checkpointFields(item,point):kind==='time'?timeFields(item):kind==='projects'?projectFields(item):kind==='yarn'?yarnFields(item):
      `<p class="crochet-use-context">${escape(item.name)} · ${number(item.grams)} g on hand</p><label>Grams used<input name="grams" type="number" min="1" max="${item.grams}" required step="1"></label>
      <label>Project (optional)<select name="projectId"><option value="">Stash only</option>${linked.map(project=>`<option value="${escape(project.id)}" ${project.id===usageProject?'selected':''}>${escape(project.name)}</option>`).join('')}</select></label>
      <div data-yarn-measurement>${measurementFields(usageProject,id)}</div>`;
    const removable=counter||item&&(kind==='projects'||kind==='yarn');
    dialog.innerHTML=`<form><header><h3 id="crochet-dialog-title">${title}</h3><button type="button" data-crochet-close aria-label="Close dialog">×</button></header><div class="crochet-dialog-fields">${fields}<p role="alert" id="crochet-form-error" hidden></p></div>
      <footer>${point?`<button type="button" class="crochet-link" data-checkpoint-list>Back to checkpoints</button>`:''}${removable?'<button type="button" class="crochet-delete" data-crochet-delete>Delete</button>':''}<button class="crochet-primary" type="submit" value="save">${kind==='pattern-change'?'Save change':kind==='checkpoint'?(point?'Save photos':'Save checkpoint'):kind==='time'?'Log time':kind==='use'?'Log use':'Save'}</button></footer></form>`;
    dialog.setAttribute('aria-labelledby','crochet-dialog-title');
    if(!dialog.open)dialog.showModal();
    dialog.querySelector(kind==='time'?'[name="minutes"]':'input,textarea')?.focus();
  }

  function openCounterReset(id,button){
    const project=data.projects.find(item=>item.id===id);
    const counterId=button.closest('[data-counter-id]')?.dataset.counterId;
    const counter=project?.counters.find(item=>item.id===counterId);
    const count=counterId===undefined?project?.rows:counter?.count;
    if(!count)return;
    const name=counter?.name??'Rows';
    editor={kind:'reset',id,counterId,count,openedChange:(counter||project).lastCountChange?.id};
    anchor=button;
    dialog.innerHTML=`<form><header><h3 id="crochet-dialog-title">Reset counter?</h3></header><div class="crochet-dialog-fields">
      <p class="crochet-use-context"><strong>${escape(name)}</strong> will go from ${number(count)} to 0. Saved checkpoints will still show their recorded counts.</p>
      <p role="alert" id="crochet-form-error" hidden></p></div>
      <footer><button type="button" class="crochet-link" data-crochet-close autofocus>Cancel</button><button type="submit" class="crochet-primary">Reset to 0</button></footer></form>`;
    dialog.setAttribute('aria-labelledby','crochet-dialog-title');
    dialog.showModal();
  }

  function resetCounter({id,counterId,count,openedChange}){
    const next=loadCrochet(storage),project=next.projects.find(item=>item.id===id);
    const counter=project?.counters.find(item=>item.id===counterId);
    const current=counterId===undefined?project?.rows:counter?.count;
    if(current!==count||(counter||project)?.lastCountChange?.id!==openedChange){
      const error=$('#crochet-form-error');
      error.textContent='This counter changed. Close this dialog to check the latest count.';
      error.hidden=false;
      return;
    }
    setCrochetCount(project,counter,0,{reset:true});
    if(!commit(next)){
      const error=$('#crochet-form-error');
      error.textContent='The reset could not be saved on this device.';
      error.hidden=false;
      return;
    }
    render();
    const card=content.querySelector(`[data-crochet-id="${CSS.escape(id)}"]`);
    anchor=counter?card?.querySelector(`[data-counter-id="${CSS.escape(counterId)}"] [data-counter-step="1"]`):card?.querySelector('[data-row-step="1"]');
    dialog.close();
    notify('Counter reset.');
  }

  function saveEditor(form,remove,photos=[],fields=new FormData(form)){
    const {kind,id,counterId,checkpointId,usageProject,initialPhotos,openedCount,openedChange}=editor;
    const next=loadCrochet(storage);
    const readInstruction=count=>rowInstruction({text:fields.get('instructionText'),row:fields.get('instructionRow')},count);
    const error=$('#crochet-form-error');
    const fail=message=>{error.hidden=false;error.textContent=message;};
    const countConflict=(target,count,requested)=>requested!==openedCount&&
      (count!==openedCount||target.lastCountChange?.id!==openedChange);
    if(kind==='counter'||kind==='checkpoint'||kind==='pattern-change'){
      const project=next.projects.find(item=>item.id===id);
      if(!project)return fail('This project was removed in another tab.');
      if(kind==='pattern-change'){
        const note=clean(fields.get('note'),1000);
        if(!note)return fail('Enter the pattern change.');
        project.patternChanges.push({id:crypto.randomUUID(),at:Date.now(),row:whole(fields.get('row')),note});
      }else if(kind==='checkpoint'){
        const checkpoint=project.checkpoints.find(point=>point.id===checkpointId);
        if(checkpointId){
          if(!checkpoint||JSON.stringify(checkpoint.photos||[])!==JSON.stringify(initialPhotos))return fail('This checkpoint changed in another tab. Reopen it to see the latest photos.');
          const removed=new Set(fields.getAll('removePhoto').map(Number));
          const kept=(checkpoint.photos||[]).filter((_,index)=>!removed.has(index));
          if(kept.length+photos.length>checkpointPhotoLimit)return fail('Keep up to three photos per checkpoint.');
          if(kept.length||photos.length)checkpoint.photos=[...kept,...photos];else delete checkpoint.photos;
        }else{
          const note=clean(fields.get('note'),1000);
          if(!note)return fail('Enter a note about where to resume.');
          project.checkpoints.push(makeCheckpoint(project,note,{photos}));
        }
      }else{
        const index=project.counters.findIndex(item=>item.id===counterId);
        if(counterId&&index<0)return fail('This counter was removed in another tab.');
        if(remove){
          project.counters.splice(index,1);
          if(project.yarnForecastCounterId===counterId)delete project.yarnForecastCounterId;
          if(project.patternCounterId===counterId)delete project.patternCounterId;
        }
        else{
          const name=clean(fields.get('name'),60);
          if(!name)return fail('Enter a counter name.');
          const prior=project.counters[index],goal=whole(fields.get('counterGoal')),requested=whole(fields.get('count'));
          if(prior&&countConflict(prior,prior.count,requested))return fail('The count changed in another window. Reopen the counter before changing it.');
          const count=prior&&requested===openedCount?prior.count:requested;
          const counter={...prior,id:counterId||crypto.randomUUID(),name,count:prior?.count??count,instruction:readInstruction(count),goal:goal||undefined};
          if(prior)setCrochetCount(project,counter,count,{reset:count===0});
          if(index<0)project.counters.push(counter);else project.counters[index]=counter;
        }
      }
    }else if(kind==='time'){
      if(!logCrochetTime(next,{projectId:id,date:fields.get('date'),minutes:Number(fields.get('minutes'))}))return fail('Choose a past or current date and enter the minutes worked.');
    } else if (kind==='use') {
      const from=fields.get('sampleFrom'),to=fields.get('sampleTo');
      const sample=from?{basis:fields.get('forecastBasis'),from:Number(from),to:to?Number(to):NaN}:undefined;
      if(!logYarnUse(next,{yarnId:id,projectId:fields.get('projectId'),grams:Number(fields.get('grams')),sample}))return fail(sample?
        'Check the grams and current count. Use a measured interval that does not overlap a different saved interval.' : 'Check the amount remaining and the linked project.');
    } else if (remove) {
      next[kind]=next[kind].filter(item=>item.id!==id);
      if (kind==='yarn') for (const project of next.projects) project.yarnIds=project.yarnIds.filter(yarnId=>yarnId!==id);
      if (kind==='projects'){
        next.timeLog=next.timeLog.filter(item=>item.projectId!==id);
        if(next.timer?.projectId===id)delete next.timer;
      }
    } else {
      const name=String(fields.get('name')).trim();
      if (!name) return fail('Enter a name.');
      const values={...Object.fromEntries(fields),id:id||crypto.randomUUID()};
      if (kind==='projects'&&values.pattern&&!patternUrl(values.pattern)) return fail('Use an http or https pattern link.');
      const yarnIds=fields.getAll('yarnIds').filter(yarnId=>next.yarn.some(item=>item.id===yarnId));
      const index=next[kind].findIndex(record=>record.id===id);
      if (id&&index<0) return fail('This item was removed in another tab.');
      const yarnNeeds=Object.fromEntries(yarnIds.map(id=>[id,Number(fields.get(`need:${id}`))]));
      const prior=next.projects[index],requested=whole(values.rows);
      if(kind==='projects'&&prior&&countConflict(prior,prior.rows,requested))return fail('The row count changed in another window. Reopen the project before changing it.');
      const rows=kind==='projects'&&prior&&requested===openedCount?prior.rows:requested;
      const item=kind==='projects'?cleanProject({...prior,...values,rows:prior?.rows??rows,yarnIds,yarnNeeds,rowInstruction:readInstruction(rows)}):cleanYarn(values);
      if(kind==='projects'&&prior)setCrochetCount(item,null,rows,{reset:rows===0});
      if (index<0) next[kind].unshift(item); else next[kind][index]=item;
    }
    if (!commit(next)) return fail(photos.length?'Could not save these photos. This browser may be low on storage. Try fewer photos or remove an older photo.':'Changes could not be saved on this device.');
    if (kind==='projects'&&!remove&&statusFilter!=='all'&&fields.get('status')!==statusFilter) statusFilter='all';
    render();
    if(kind==='use')anchor=usageProject?content.querySelector(`[data-crochet-id="${CSS.escape(usageProject)}"] [data-crochet-use="${CSS.escape(id)}"]`):content.querySelector(`[data-crochet-id="${CSS.escape(id)}"] [data-crochet-use]`);
    if(kind==='time')anchor=content.querySelector(`[data-crochet-id="${CSS.escape(id)}"] [data-crochet-time]`);
    if(kind==='pattern-change')anchor=content.querySelector(`[data-crochet-id="${CSS.escape(id)}"] [data-crochet-pattern]`);
    if(kind==='counter'||kind==='checkpoint'){
      const card=content.querySelector(`[data-crochet-id="${CSS.escape(id)}"]`);
      anchor=kind==='checkpoint'?(patternDialog.open?patternDialog.querySelector('[data-pattern-checkpoints]'):card?.querySelector('[data-crochet-checkpoint]')):
        (counterId&&card?.querySelector(`[data-counter-id="${CSS.escape(counterId)}"] [data-crochet-counter]`))||card?.querySelector('.crochet-checkpoint-actions [data-crochet-counter]');
    }
    dialog.close();
    notify(remove?'Removed from Stitchbook.':kind==='time'?'Crochet time logged.':kind==='use'?'Yarn use logged.':'Saved in Stitchbook.');
  }

  dialog.addEventListener('input',event=>{
    if(event.target.name?.startsWith('need:')&&event.target.valueAsNumber>0){
      event.target.closest('.crochet-yarn-need').querySelector('[name="yarnIds"]').checked=true;
    }
  });
  dialog.addEventListener('change',event=>{
    if(editor?.kind==='use'&&event.target.name==='projectId')dialog.querySelector('[data-yarn-measurement]').innerHTML=measurementFields(event.target.value,editor.id);
  });
  function refreshCounter(card,row,project,counter,activeButton){
    const target=counter||project,count=counterCount(project,counter);
    row.querySelector(':scope > .crochet-counter output').innerHTML=`${number(count)}${target.goal?` <small>/ ${number(target.goal)}</small>`:''}`;
    const instruction=row.querySelector(':scope > .crochet-row-instruction [data-instruction-done]');
    if(instruction)instruction.hidden=count<(counter?counter.instruction:project.rowInstruction).row;
    if(!counter){
      const progress=card.querySelector('progress');
      if(progress)progress.value=Math.min(100,Math.floor(count/project.goal*100));
    }
    const step=counter?'data-counter-step':'data-row-step';
    row.querySelector(`:scope > .crochet-counter [${step}="-1"]`).disabled=count===0;
    row.querySelector(`:scope > .crochet-counter [${step}="1"]`).disabled=count>=100000;
    row.querySelector(':scope > .crochet-counter [data-counter-reset]').disabled=count===0;
    const change=row.querySelector(':scope > [data-counter-change]');
    change.hidden=!target.lastCountChange;
    change.innerHTML=countChangeMarkup(target.lastCountChange,counter?.name||'Rows');
    if(activeButton.disabled||!activeButton.isConnected)
      (row.querySelector(`:scope > .crochet-counter [${step}="1"]:not(:disabled)`)||
        row.querySelector(`:scope > .crochet-counter [${step}="-1"]:not(:disabled)`))?.focus();
    refreshProjectForecast(card,project);
  }
  patternDialog.addEventListener('close',()=>{
    const id=patternBoard?.id;
    patternBoard=null;
    (content.querySelector(`[data-crochet-id="${CSS.escape(id||'')}"] [data-pattern-board]`)||add).focus({preventScroll:true});
  });
  patternDialog.addEventListener('change',event=>{
    const field=event.target;
    if(field.matches('[data-pattern-photo],[data-pattern-point]')){
      if(field.hasAttribute('data-pattern-photo')){patternBoard.photo=field.value;patternBoard.point='';}
      else patternBoard.point=field.value;
      renderPatternBoard();
      patternDialog.querySelector(field.hasAttribute('data-pattern-photo')?'[data-pattern-photo]':'[data-pattern-point]').focus({preventScroll:true});
    }else if(field.hasAttribute('data-pattern-counter')){
      const next=loadCrochet(storage),project=next.projects.find(item=>item.id===patternBoard.id);
      if(!project)return;
      if(project.counters.some(item=>item.id===field.value))project.patternCounterId=field.value;
      else delete project.patternCounterId;
      if(commit(next))refreshPatternControl('[data-pattern-counter]');
      else renderPatternBoard();
    }
  });
  patternDialog.addEventListener('keydown',event=>{
    if(!event.target.matches('[data-pattern-placement]')||!patternBoard.pending)return;
    const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
    if(!direction)return;
    event.preventDefault();
    const step=event.shiftKey ? .05 : .01;
    for(const [i,key] of ['x','y'].entries())patternBoard.pending[key]=Math.max(0,Math.min(1,patternBoard.pending[key]+direction[i]*step));
    showPatternPosition();
  });
  patternDialog.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    const action=button.dataset;
    if('patternClose' in action)return patternDialog.close();
    if('patternCheckpoints' in action)return openEditor('checkpoint',patternBoard.id,button);
    if(action.patternStep){
      const counter=patternDialog.querySelector('[data-pattern-counter]').value||null;
      const result=changeCounter(patternBoard.id,counter,Number(action.patternStep));
      if(result.error){patternDialog.querySelector('[role=status]').textContent=result.error;return;}
      refreshPatternControl(`[data-pattern-step="${action.patternStep}"]:not(:disabled)`);
      if(!patternDialog.contains(document.activeElement))patternDialog.querySelector('[data-pattern-counter]').focus();
      return;
    }
    if(action.patternMarker){
      patternBoard.point=action.patternMarker;renderPatternBoard();
      patternDialog.querySelector(`[data-pattern-marker="${CSS.escape(action.patternMarker)}"]`).focus({preventScroll:true});return;
    }
    if('patternPlace' in action){
      const old=patternBoard.picture.photo.pins?.find(pin=>pin.checkpointId===patternBoard.point);
      patternBoard.pending={x:old?.x??.5,y:old?.y??.5};
      for(const selector of ['[data-pattern-placement]','.pattern-board-preview','[data-pattern-save]','[data-pattern-cancel]'])
        patternDialog.querySelector(selector).hidden=false;
      button.hidden=true;
      showPatternPosition();patternDialog.querySelector('[data-pattern-placement]').focus({preventScroll:true});
      patternDialog.querySelector('[role=status]').textContent='Click the photo or use arrow keys to position the pin, then choose Save pin.';
    }
    if('patternPlacement' in action&&event.detail&&patternBoard.pending){
      const rect=button.getBoundingClientRect();
      patternBoard.pending={x:Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width)),y:Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height))};
      showPatternPosition();
    }
    if('patternSave' in action&&patternBoard.pending)savePatternPin(false);
    if('patternRemove' in action)savePatternPin(true);
    if('patternCancel' in action){renderPatternBoard();patternDialog.querySelector('[data-pattern-place]').focus({preventScroll:true});}
  });
  root.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button) return;
    const id=button.closest('[data-crochet-id]')?.dataset.crochetId;
    const action=button.dataset;
    if (action.crochetView) { view=action.crochetView; render(); }
    if (button===add) openEditor(view==='projects'?'projects':'yarn',null,button);
    if (action.crochetEdit) openEditor(action.crochetEdit,id,button);
    if ('crochetUse' in action) openEditor('use',action.crochetUse||id,button,undefined,action.crochetUse?id:'');
    if ('crochetTime' in action) openEditor('time',id,button);
    if(action.crochetTimer){
      if(action.crochetTimer==='discard'&&!button.dataset.confirm){
        button.dataset.confirm='true';button.textContent='Confirm discard';return;
      }
      const next=loadCrochet(storage),result=crochetTimerChange(next,action.crochetTimer,id,action.timerId);
      if(result.error){notify(result.error);return;}
      if(commit(next)){
        render();
        const nextAction=action.crochetTimer==='start'?'save':'start';
        content.querySelector(`[data-crochet-id="${CSS.escape(id)}"] [data-crochet-timer="${nextAction}"]`)?.focus({preventScroll:true});
        notify(result.message);
      }
      return;
    }
    if ('crochetCounter' in action) openEditor('counter',id,button);
    if ('counterReset' in action) return openCounterReset(id,button);
    if ('crochetCheckpoint' in action) openEditor('checkpoint',id,button);
    if ('patternBoard' in action){
      patternBoard={id};
      renderPatternBoard();patternDialog.showModal();
      patternDialog.querySelector('h3').focus({preventScroll:true});
    }
    if(action.checkpointPhotos&&editor?.kind==='checkpoint')openEditor('checkpoint',editor.id,button,action.checkpointPhotos);
    if('checkpointList' in action&&editor?.kind==='checkpoint')openEditor('checkpoint',editor.id,button);
    if ('crochetPattern' in action) openEditor('pattern-change',id,button);
    if ('crochetClose' in action) dialog.close();
    if ('crochetDelete' in action) {
      if (button.dataset.confirm) return saveEditor(button.form,true);
      button.dataset.confirm='true';button.textContent='Confirm delete';
      const error=$('#crochet-form-error');
      error.hidden=false;error.textContent=editor.kind==='counter'?'Remove this counter? Saved checkpoints keep its recorded count.':
        editor.kind==='yarn'?'This also unlinks the yarn from its projects.':'This removes the project, its counters, checkpoints, and time log.';
    }
    if(action.counterStep||action.rowStep||action.counterUndo){
      const card=button.closest('[data-crochet-id]'),row=button.closest('[data-counter-id]')||card;
      const counterId=row.dataset.counterId;
      const result=action.counterUndo?editCounterCount(id,counterId,(project,counter)=>
        undoCrochetCount(project,counter,action.counterUndo)?'':'This counter has a newer change. Review its current count.'):
        changeCounter(id,counterId,Number(action.counterStep||action.rowStep));
      if(result.error){notify(result.error);return;}
      refreshCounter(card,row,result.project,result.counter,button);
      if(action.counterUndo)notify(`Restored ${result.counter?.name||'Rows'} to ${number(result.count)}.`);
    }
  });
  content.addEventListener('input',event=>{
    if(event.target.form?.id==='crochet-substitution-form')updateSubstitution();
  });
  content.addEventListener('submit',event=>{
    if(event.target.id==='crochet-substitution-form')event.preventDefault();
  });
  content.addEventListener('change',event=>{
    if (event.target.id!=='crochet-filter') return;
    statusFilter=event.target.value; render(); $('#crochet-filter').focus();
  });
  dialog.addEventListener('submit',async event=>{
    event.preventDefault();
    const current=editor,form=event.target;
    if(!current||current.saving)return;
    if(current.kind==='reset')return resetCounter(current);
    const fields=new FormData(form),files=fields.getAll('photos').filter(file=>file.name);
    if(!files.length){saveEditor(form,false,[],fields);return;}
    const error=$('#crochet-form-error');
    const total=current.initialPhotos.length-fields.getAll('removePhoto').length+files.length;
    if(total>checkpointPhotoLimit){error.hidden=false;error.textContent='Keep up to three photos per checkpoint.';return;}
    const button=form.querySelector('[type="submit"]');
    current.saving=true;button.disabled=true;error.hidden=true;
    const text=button.textContent;button.textContent='Preparing photos…';
    try{
      const photos=[];
      for(const file of files)photos.push(await encodeCheckpointPhoto(file));
      if(dialog.open&&editor===current)saveEditor(form,false,photos,fields);
    }catch(reason){
      if(dialog.open&&editor===current){error.hidden=false;error.textContent=reason.message;}
    }finally{
      current.saving=false;button.disabled=false;button.textContent=text;
    }
  });
  dialog.addEventListener('close',()=>{(anchor?.isConnected?anchor:add).focus({preventScroll:true});editor=null;});
  window.addEventListener('storage',event=>{
    const key=storageEvent(event.key);
    if(key===CROCHET_KEY||key===null){data=loadCrochet(storage);sessionRevision++;render();}
  });
  function updateTimerClock(){
    const clock=!root.hidden&&data.timer&&content.querySelector('[data-crochet-elapsed]');
    if(!clock)return;
    const elapsed=formatDuration(Math.max(0,Date.now()-data.timer.startedAt));
    if(clock.value!==elapsed)clock.value=elapsed;
  }
  setInterval(updateTimerClock,1000);
  new MutationObserver(updateTimerClock).observe(root,{attributes:true,attributeFilter:['hidden']});
  render();
  return {
    sessionRevision:()=>sessionRevision,
    sessionBlocks:date=>crochetSessionBlocks(data,date),
    counterStatus(projectId,counterId){
      const project=loadCrochet(storage).projects.find(item=>item.id===projectId);
      const counter=project?.counters.find(item=>item.id===counterId);
      if(!project||(counterId!=null&&!counter))return {error:'This counter is no longer available.'};
      return {name:counter?.name??'Rows',project:project.name,count:counter?.count??project.rows,
        instruction:counter?counter.instruction:project.rowInstruction,checkpoint:counterCheckpoint(project,counter),
        lastCountChange:(counter||project).lastCountChange};
    },
    checkpointCounter(projectId,counterId,note){
      const next=loadCrochet(storage),project=next.projects.find(item=>item.id===projectId);
      const counter=project?.counters.find(item=>item.id===counterId);
      if(!project||(counterId!=null&&!counter))return {error:'This counter is no longer available.'};
      if(!note.trim()||note.length>1000)return {error:'Enter a checkpoint note of 1–1,000 characters.'};
      project.checkpoints.push(makeCheckpoint(project,note,{counter,rowsOnly:!counter}));
      if(!commit(next))return {error:'Could not save the checkpoint on this device.'};
      render();
      return {name:counter?.name??'Rows',project:project.name,count:counter?.count??project.rows};
    },
    adjustCounter(projectId,counterId,step){
      const result=changeCounter(projectId,counterId,step);
      if(result.error)return result;
      render();
      const {project,counter,count}=result;
      return {name:counter?.name??'Rows',project:project.name,count,checkpoint:counterCheckpoint(project,counter)};
    },
    focusProject(id){
      view='projects';statusFilter='all';render();
      const project=id&&content.querySelector(`[data-crochet-id="${CSS.escape(id)}"]`);
      project?.scrollIntoView({block:'center'});
      (project?.querySelector('[data-crochet-edit]')||add).focus({preventScroll:true});
    }
  };
}
