import {shiftDay} from './calendar.js';
import {loadCrochet} from './crochet.js';
import {replaySessions} from './focus-replay.js';
import {countReadingChapters,readingShelf} from './reading-shelf.js';
import {validReadingDay} from './reading-progress.js';
import {dayKey} from './state.js';
import {summarizeWeek,weeklyStudySummary} from './weekly-planning.js';

const sections={focus:'Focus time',completed:'Completed tasks',reading:'Reading',crochet:'Crochet',upcoming:'Open work to carry forward'};
const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const atDay=day=>new Date(day+'T00:00:00');
const fullDate=day=>atDay(day).toLocaleDateString([],{dateStyle:'long'});
const shortDate=day=>atDay(day).toLocaleDateString([],{month:'short',day:'numeric'});
const minutes=ms=>Math.round(ms/6000)/10;
const listOr=(items,render,empty)=>items.length?`<ul>${items.map(render).join('')}</ul>`:`<p>${empty}</p>`;

export function weeklyPrintData(state,tasks,crochet,date){
  const week=summarizeWeek(state,tasks,date),{first,last}=week;
  const within=day=>Boolean(day&&day>=first&&day<=last);
  const start=+atDay(first),end=+shiftDay(atDay(last),1);
  const {completed,upcoming,nextSteps}=weeklyStudySummary(state,week);
  const focusByDay=week.timeline.map(({key,day})=>({day:key,start:+day,end:+shiftDay(day,1),ms:0}));
  let focusCount=0;
  for(const {segments} of replaySessions(state.history.filter(item=>item.finishedAt>=start))){
    let recorded=false;
    for(const span of segments){
      for(const day of focusByDay){
        const ms=Math.max(0,Math.min(day.end,span.end)-Math.max(day.start,span.at));
        day.ms+=ms;
        if(ms)recorded=true;
      }
    }
    if(recorded)focusCount++;
  }
  const projectNames=new Map(state.projects.map(project=>[project.id,project.name]));
  const notes=nextSteps.map(item=>({section:'focus',title:`Handoff · ${item.title} · ${projectNames.get(item.projectId)||'Inbox'}`,
    text:[item.location,item.next].filter(Boolean).join('\n')}));
  const rituals=Object.fromEntries(Object.entries(state.dailyRituals).filter(([day])=>within(day)));
  const reading=readingShelf(rituals,[],state.finishedBooks,state.libraryBooks).flatMap(book=>{
    const sessions=(book.library?.bookmark?.sessions||[book.library?.bookmark?.last]).filter(item=>item?.finishedAt&&
      within(dayKey(new Date(item.finishedAt))));
    const finishes=(book.finished?[book.finished,...(book.finished.rereads||[])]:[]).filter(record=>within(record.finishedOn));
    const name=[book.title,book.author].filter(Boolean).join(' · ');
    for(const record of finishes){
      const text=[record.review,record.takeaway].filter(Boolean).join('\n\n');
      if(text)notes.push({section:'reading',title:`Review · ${book.title}`,day:record.finishedOn,text});
    }
    if(!book.entries.length&&!sessions.length&&!finishes.length)return [];
    return [{name,annotationDays:book.entries.length,sittings:sessions.length,pages:sessions.reduce((sum,item)=>sum+item.to-item.from,0),
      ms:sessions.reduce((sum,item)=>sum+item.duration,0),finishes:finishes.map(record=>({day:record.finishedOn,reread:record!==book.finished}))}];
  });
  const projects=new Map(crochet.projects.map(project=>[project.id,{name:project.name,ms:0,sessions:0,checkpoints:0,patternChanges:0,days:0,grams:0}]));
  for(const item of crochet.timeLog){
    const project=projects.get(item.projectId);
    if(!project)continue;
    const ms=item.endedAt?Math.max(0,Math.min(end,item.endedAt)-Math.max(start,item.startedAt)):
      within(item.date)?item.minutes*60000:0;
    if(ms){project.ms+=ms;project.sessions++;}
  }
  for(const use of crochet.usage){
    const project=projects.get(use.projectId);
    if(project&&use.at>=start&&use.at<end)project.grams+=use.grams;
  }
  for(const {crochet:ritual} of Object.values(rituals)){
    const project=projects.get(ritual?.projectId);
    if(project&&ritual.done)project.days++;
  }
  for(const project of crochet.projects){
    const row=projects.get(project.id);
    for(const [key,label] of [['checkpoints','Checkpoint'],['patternChanges','Pattern change']]){
      for(const item of project[key]){
        if(item.at<start||item.at>=end)continue;
        row[key]++;
        if(item.note)notes.push({section:'crochet',title:`${label} · ${project.name}`,day:dayKey(new Date(item.at)),text:item.note});
      }
    }
  }
  return {first,last,focusByDay,focusCount,focusMs:focusByDay.reduce((total,day)=>total+day.ms,0),
    completed:completed.map(task=>({...task,project:projectNames.get(task.projectId)||'Inbox'})),
    upcoming,reading,chapters:countReadingChapters(rituals),
    crochet:[...projects.values()].filter(row=>row.sessions||row.checkpoints||row.patternChanges||row.days||row.grams),
    notes:notes.map((note,index)=>({...note,id:String(index)}))};
}

export function weeklyPrintMarkup(data,selected,noteIds,hideZeroFocus=false){
  const section=(key,body)=>selected.has(key)?`<section><h2>${sections[key]}</h2>${body()}
    ${listOr(data.notes.filter(note=>note.section===key&&noteIds.has(note.id)),note=>`<li class="weekly-print-note">
      <strong>${escape(note.title)}</strong>${note.day?` <small>· ${shortDate(note.day)}</small>`:''}<p>${escape(note.text)}</p></li>`,'')}</section>`:'';
  const number=(count,singular,plural=singular+'s')=>`${count} ${count===1?singular:plural}`;
  const detail=parts=>parts.filter(Boolean).join(' · ');
  const days=data.focusByDay.filter(row=>!hideZeroFocus||row.ms);
  return `<header><h1>Weekly review</h1><p>${fullDate(data.first)} – ${fullDate(data.last)}</p></header>
    ${section('focus',()=>`<p><strong>${minutes(data.focusMs)} min</strong> across ${number(data.focusCount,'recorded session')}.</p>
      ${days.length?`<table><thead><tr><th scope="col">Day</th><th scope="col">Focus minutes</th></tr></thead>
        <tbody>${days.map(row=>`<tr><th scope="row">${shortDate(row.day)}</th><td>${minutes(row.ms)}</td></tr>`).join('')}</tbody></table>`:'<p>No focus time recorded this week.</p>'}`)}
    ${section('completed',()=>`<p>${number(data.completed.length,'task')} completed.</p>${listOr(data.completed,item=>
      `<li>${escape(item.text)} <small>· ${escape(detail([item.project,shortDate(item.day)]))}</small></li>`,'')}`)}
    ${section('reading',()=>`<p>${number(data.chapters,'chapter')} annotated.</p>${listOr(data.reading,book=>
      `<li><strong>${escape(book.name)}</strong><p>${escape(detail([book.annotationDays&&number(book.annotationDays,'annotation day'),
        book.sittings&&number(book.sittings,'reading session'),book.pages&&number(book.pages,'page'),book.ms&&`${minutes(book.ms)} min`,
        ...book.finishes.map(item=>`${item.reread?'Reread':'Finished'} ${shortDate(item.day)}`)]))}</p></li>`,'<p>No reading recorded this week.</p>')}`)}
    ${section('crochet',()=>listOr(data.crochet,project=>`<li><strong>${escape(project.name)}</strong><p>${escape(detail([
      project.ms&&`${minutes(project.ms)} min logged`,project.sessions&&number(project.sessions,'session'),
      project.checkpoints&&number(project.checkpoints,'checkpoint'),project.patternChanges&&number(project.patternChanges,'pattern change'),
      project.grams&&`${project.grams} g yarn used`,project.days&&number(project.days,'crochet day')
    ]))}</p></li>`,'<p>No crochet recorded this week.</p>'))}
    ${section('upcoming',()=>listOr(data.upcoming,item=>`<li>${escape(item.title)}${item.day?` <small>· ${shortDate(item.day)}</small>`:''}</li>`,
      '<p>No open work to carry forward.</p>'))}`;
}

export function installWeeklyReviewPrint({dialog,storage,getState,getTasks}){
  const form=dialog.querySelector('form'),picker=form.elements.weekDate;
  const notes=dialog.querySelector('[data-week-print-notes]');
  const preview=dialog.querySelector('[data-week-print-preview]');
  const button=form.querySelector('[type=submit]');
  let data,anchor,previousDate,selectedNotes=new Set();
  const selectedSections=()=>new Set([...form.querySelectorAll('[name=section]:checked')].map(input=>input.value));
  function render(){
    const selected=selectedSections();
    const candidates=data.notes.filter(note=>selected.has(note.section));
    const visible=new Set(candidates.map(note=>note.id));
    selectedNotes=new Set([...selectedNotes].filter(id=>visible.has(id)));
    notes.innerHTML=candidates.length?candidates.map(note=>`<label><input type="checkbox" name="privateNote" value="${note.id}" ${selectedNotes.has(note.id)?'checked':''}>
      ${escape(note.title)}${note.day?` · ${shortDate(note.day)}`:''}</label>`).join(''):'<p>No private notes are available for the selected sections.</p>';
    form.elements.hideZero.disabled=!selected.has('focus');
    button.disabled=!selected.size;
    preview.innerHTML=selected.size?weeklyPrintMarkup(data,selected,selectedNotes,form.elements.hideZero.checked):
      '<p>Select at least one section to preview the review.</p>';
  }
  function loadWeek(value){
    if(!validReadingDay(value)){picker.value=previousDate;return;}
    const next=weeklyPrintData(getState(),getTasks(),loadCrochet(storage,{includeTimer:false}),atDay(value));
    selectedNotes.clear();
    previousDate=value;data=next;render();
  }
  form.addEventListener('change',event=>{
    if(event.target===picker){loadWeek(picker.value);return;}
    if(event.target.name==='privateNote'){
      const input=event.target;
      if(input.checked)selectedNotes.add(input.value);else selectedNotes.delete(input.value);
      preview.innerHTML=weeklyPrintMarkup(data,selectedSections(),selectedNotes,form.elements.hideZero.checked);
      return;
    }
    render();
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!selectedSections().size)return;
    const page=document.createElement('article');
    page.id='weekly-study-print';
    page.innerHTML=preview.innerHTML;
    document.getElementById(page.id)?.remove();
    document.body.append(page);
    window.addEventListener('afterprint',()=>page.remove(),{once:true});
    window.print();
  });
  dialog.querySelector('[data-close-week-print]').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{
    preview.replaceChildren();
    notes.replaceChildren();
    data=null;selectedNotes.clear();
    if(anchor?.isConnected)anchor.focus({preventScroll:true});
  });
  return (date,trigger)=>{
    anchor=trigger;form.reset();selectedNotes.clear();
    picker.value=dayKey(date);loadWeek(picker.value);
    dialog.showModal();picker.focus({preventScroll:true});
  };
}
