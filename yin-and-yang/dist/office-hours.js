import {needsRetry} from './mistake-notebook.js';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validTime=value=>Number.isFinite(value)&&Math.abs(value)<=8.64e15;
const retryHistory=value=>(Array.isArray(value)?value:[]).filter(attempt=>
  validTime(attempt?.at)&&typeof attempt.solved==='boolean').slice(-50).map(({at,solved,note})=>({
    at,solved,...(typeof note==='string'&&note.trim()?{note:note.trim().slice(0,2000)}:{})
  }));
export function loadQuestions(raw){
  return (Array.isArray(raw)?raw:[]).filter(q=>q&&typeof q.id==='string'&&typeof q.question==='string').map(q=>({
    id:q.id,question:q.question.slice(0,2000),projectId:String(q.projectId||''),taskId:String(q.taskId||''),taskTitle:String(q.taskTitle||''),
    ref:String(q.ref||'').slice(0,300),answer:String(q.answer||'').slice(0,3000),answered:q.answered===true,mistakeId:String(q.mistakeId||''),
    ...(validTime(q.createdAt)?{createdAt:q.createdAt}:{}),
    ...(validTime(q.answerAt)?{answerAt:q.answerAt}:{}),
    ...(q.retries?{retries:retryHistory(q.retries)}:{})
  }));
}
export function officeHoursQuestion(question,{projectId='',task,ref=''}={}){
  return {id:crypto.randomUUID(),projectId,taskId:task?.id||'',taskTitle:task?.text||'',question,ref,createdAt:Date.now(),answered:false,answer:''};
}
export function recordOfficeRetry(question,solved,note='',at=Date.now()){
  return {...question,retries:retryHistory([...(question.retries||[]),{at,solved,note}])};
}
export const officeRetryOutcome=solved=>solved?'Solved independently':'Still stuck';
const dateLabel=at=>new Date(at).toLocaleDateString();
export function meetingItems(state,projectId){
  const project=state.projects.find(p=>p.id===projectId);
  const questions=state.studyQuestions.filter(q=>q.projectId===projectId);
  const linked=new Set(questions.map(q=>q.mistakeId));
  const mistakes=state.mistakes.filter(m=>!linked.has(m.id)&&needsRetry(m)&&
    (state.tasks.some(t=>t.id===m.taskId&&(t.projectId||'')===projectId)||project?.exams?.some(e=>e.id===m.examId)));
  return [...questions,...mistakes.map(m=>({id:'mistake:'+m.id,mistakeId:m.id,taskId:m.taskId,projectId,
    question:m.mistake,ref:m.source,taskTitle:state.tasks.find(t=>t.id===m.taskId)?.text||'Exam mistake',createdAt:m.createdAt,answered:false,answer:''}))];
}
export function installOfficeHours({getState,save,focusedTask,switchTask,switchPlan,applySwitch,startRetry,notify}){
  const dialog=document.createElement('dialog');dialog.className='workspace-dialog study-companion';dialog.setAttribute('aria-labelledby','office-title');
  document.body.append(dialog);
  const header=title=>`<header><h2 id="office-title">${title}</h2><button type="button" data-close aria-label="Close">×</button></header>`;
  const show=()=>{if(!dialog.open)dialog.showModal();};
  let course='',includeAnswered=false;
  const answerDrafts=new Map();
  function capture(initialCourse,task){
    const state=getState();
    const initialSwitch=task?.id&&switchPlan(task.id);
    const recent=task?.id?state.studyQuestions.filter(q=>q.taskId===task.id).slice(-3).reverse():[];
    dialog.innerHTML=header(task?'Where are you stuck?':'Capture a question')+`<form id="office-capture">
      <label>Question<textarea required name="question" maxlength="2000" placeholder="What do you need to understand?"></textarea></label>
      <label>Page, problem, or file<input name="ref" maxlength="300" placeholder="e.g. Chapter 3, page 42"></label>
      <label>Question sheet<select name="course"><option value="">General</option>${state.projects.map(p=>`<option value="${esc(p.id)}" ${p.id===initialCourse?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>
      <div class="companion-actions">${task?`<button value="continue">Try another approach</button>${initialSwitch?'<button type="button" data-open-stuck-switch aria-expanded="false">Switch within this block</button>':
        `<button value="switch" ${state.timer.id||state.timer.block||state.timer.sequence||state.timer.mistakeId?'disabled':''}>Switch task</button>`}`:''}<button class="workspace-primary" value="sheet">Save for office hours</button></div>
      ${initialSwitch?`<section class="stuck-switch" data-stuck-switch hidden aria-labelledby="stuck-switch-title">
        <h3 id="stuck-switch-title">Switch within this block</h3>
        <p data-stuck-switch-time></p>
        <label>Stopping point<textarea name="stoppingPoint" maxlength="500" placeholder="What should you do when you come back?"></textarea></label>
        <p class="panel-subtle">You can also use the page, problem, or question above as your stopping point.</p>
        <label>Switch to<select name="focusReplacement"></select></label>
        <p data-stuck-switch-error role="alert" hidden></p>
        <div class="companion-actions"><button type="button" data-refresh-stuck-switch>Refresh choices</button>
        <button class="workspace-primary" value="focus-switch" formnovalidate>Save and switch</button></div>
      </section>`:''}</form>
      <button type="button" data-browse>View questions</button>
      ${recent.length?`<section class="office-recent"><h3>Recent questions for this task</h3>${recent.map(q=>`<button type="button" data-question="${esc(q.id)}">${esc(q.question)}</button>`).join('')}</section>`:''}`;
    course=initialCourse;show();dialog.querySelector('textarea').focus();
    const captureForm=dialog.querySelector('form');
    const refreshChoices=()=>{
      const plan=switchPlan(task.id),field=captureForm.elements.focusReplacement,selected=field.value;
      const sameSession=plan?.sessionId===initialSwitch.sessionId;
      const choices=sameSession?plan.choices:[];
      field.innerHTML=choices.length?`<option value="">Choose a task</option>`+choices.map(({task,minutes,partial,step})=>
        `<option value="${esc(task.id)}">${esc(task.text)} · ${minutes} min${partial?' first step':''}${step?' · '+esc(step):''}</option>`).join(''):
        '<option value="">No ready task fits</option>';
      if(choices.some(item=>item.task.id===selected))field.value=selected;
      field.disabled=!choices.length;
      captureForm.querySelector('[value="focus-switch"]').disabled=!choices.length;
      captureForm.querySelector('[data-stuck-switch-time]').textContent=sameSession?
        `${plan.minutes?plan.minutes+' min available before wrap-up':'Less than a minute available before wrap-up'}.${plan.paused?' The timer stays paused.':' The countdown and break stay on schedule.'}`:
        'This focus phase has ended or changed.';
    };
    const showSwitch=captureForm.querySelector('[data-open-stuck-switch]');
    if(showSwitch){
      showSwitch.onclick=()=>{
        captureForm.querySelector('[data-stuck-switch]').hidden=false;
        showSwitch.setAttribute('aria-expanded','true');
        refreshChoices();captureForm.elements.stoppingPoint.focus();
      };
      captureForm.querySelector('[data-refresh-stuck-switch]').onclick=()=>{
        captureForm.querySelector('[data-stuck-switch-error]').hidden=true;
        refreshChoices();
      };
    }
    captureForm.onsubmit=e=>{
      e.preventDefault();
      const fields=e.target.elements,question=fields.question.value.trim();
      if(e.submitter?.value==='focus-switch'){
        const error=captureForm.querySelector('[data-stuck-switch-error]'),note=fields.stoppingPoint.value.trim(),
          location=fields.ref.value.trim(),targetId=fields.focusReplacement.value;
        const message=!targetId?'Choose a task that fits.':!question&&!note&&!location?'Add a stopping point, page, or question before switching.':
          applySwitch({sourceId:task.id,sessionId:initialSwitch.sessionId,targetId,question,note,location,course:fields.course.value});
        if(message){refreshChoices();error.textContent=message;error.hidden=false;return;}
        dialog.close();return;
      }
      if(!question)return;
      course=fields.course.value;
      const entry=officeHoursQuestion(question,{projectId:course,task,ref:fields.ref.value.trim()});
      if(!save([...getState().studyQuestions,entry]))return;
      if(e.submitter?.value==='sheet'){openQuestion(entry.id,course);return;}
      dialog.close();if(e.submitter?.value==='switch')switchTask();else notify('Question saved. Your session can continue.');
    };
  }
  function openQuestion(id,projectId){
    const state=getState();
    const stored=state.studyQuestions.find(q=>q.id===id);
    course=stored?.projectId??projectId??course;
    const q=stored||meetingItems(state,course).find(item=>item.id===id);
    if(!q){sheet(course);return;}
    const title=state.projects.find(p=>p.id===course)?.name||'General';
    const retries=(q.retries||[]).slice().reverse();
    const draft=answerDrafts.get(id);
    dialog.innerHTML=header('Question & resolution')+`
      <button type="button" data-sheet>Back to ${esc(title)} questions</button>
      <ol class="office-resolution">
        <li><h3>Original question</h3><p class="office-text">${esc(q.question)}</p>
          <small>${esc([q.taskTitle,q.ref,validTime(q.createdAt)?dateLabel(q.createdAt):''].filter(Boolean).join(' · '))}</small></li>
        <li><h3>Office-hours answer</h3>
          ${validTime(q.answerAt)&&q.answer?`<small>Recorded ${esc(dateLabel(q.answerAt))}</small>`:''}
          <form><label><span class="sr-only">Meeting answer</span><textarea name="answer" maxlength="3000" placeholder="What did you learn at office hours?">${esc(draft??q.answer)}</textarea></label>
          <div class="companion-actions"><button value="save">Save answer</button><button value="status">${q.answered?'Reopen question':'Mark answered'}</button></div></form>
        </li>
        <li><h3>Independent retry</h3>
          ${retries.length?`<ul class="office-retry-history">${retries.map(({at,solved,note})=>`<li><strong>${officeRetryOutcome(solved)}</strong> <small>${esc(dateLabel(at))}</small>${note?`<p class="office-text">${esc(note)}</p>`:''}</li>`).join('')}</ul>`:`<p>${q.answer?'No independent attempts yet.':'Save a meeting answer to unlock an independent retry.'}</p>`}
          <button type="button" data-office-retry ${q.answer.trim()?'':'hidden'}>Try it myself</button>
        </li>
      </ol><p role="status" data-office-status></p>`;
    const form=dialog.querySelector('form'),retry=dialog.querySelector('[data-office-retry]');
    const status=dialog.querySelector('[data-office-status]');
    function updateDraft(){
      const value=form.elements.answer.value;
      retry.disabled=value.trim()!==q.answer.trim();
      if(retry.disabled)answerDrafts.set(id,value);else answerDrafts.delete(id);
      status.textContent=retry.disabled?'Answer has unsaved changes.':'';
    }
    form.elements.answer.oninput=updateDraft;
    if(draft!==undefined)updateDraft();
    form.onsubmit=e=>{
      e.preventDefault();
      const all=getState().studyQuestions,latest=all.find(item=>item.id===id)||q;
      const answer=e.target.elements.answer.value.trim();
      const answered=e.submitter?.value==='status'?!latest.answered:latest.answered;
      const next={...latest,answer,answered,...(answer!==latest.answer?{answerAt:answer?Date.now():undefined}:{})};
      const questions=all.some(item=>item.id===id)?all.map(item=>item.id===id?next:item):[...all,next];
      if(!save(questions)){status.textContent='Could not save the answer on this device.';return;}
      answerDrafts.delete(id);
      const action=e.submitter?.value||'save';
      openQuestion(id,course);
      dialog.querySelector(`[value="${action}"]`)?.focus({preventScroll:true});
      dialog.querySelector('[data-office-status]').textContent=action==='save'?'Answer saved.':answered?'Question marked answered.':'Question reopened.';
    };
    retry.onclick=()=>{
      if(!getState().studyQuestions.find(item=>item.id===id)?.answer.trim())return;
      dialog.close();startRetry(id);
    };
    show();dialog.scrollTop=0;dialog.querySelector('[data-sheet]').focus({preventScroll:true});
  }
  function sheet(projectId){
    course=projectId;const state=getState(),items=meetingItems(state,course);
    const title=state.projects.find(p=>p.id===course)?.name||'General';
    dialog.innerHTML=header('Office-hours questions')+`<p>${esc(title)}</p>
      <div class="companion-actions"><button type="button" data-new>Add question</button><button type="button" data-print>Print sheet</button>
      <label><input type="checkbox" data-answered ${includeAnswered?'checked':''}> Show answered</label></div><section class="office-items"></section>`;
    const list=dialog.querySelector('section');
    items.filter(q=>includeAnswered||!q.answered).forEach(q=>{
      const card=document.createElement('article');
      const last=q.retries?.at(-1);
      card.innerHTML=`<strong>${esc(q.question)}</strong><small>${esc([q.taskTitle,q.ref].filter(Boolean).join(' · '))}</small>
        <small>${last?`${officeRetryOutcome(last.solved)} · ${esc(dateLabel(last.at))}`:q.answered?'Answered':q.answer?'Answer recorded':'Open question'}</small>
        <div class="companion-actions"><button type="button" data-question="${esc(q.id)}">View resolution</button></div>`;
      list.append(card);
    });
    if(!list.children.length)list.textContent='No outstanding questions on this sheet.';
    dialog.querySelector('[data-answered]').onchange=e=>{includeAnswered=e.target.checked;sheet(course);};
    dialog.querySelector('[data-print]').onclick=()=>{
      const page=document.createElement('article');page.id='office-print';
      page.innerHTML=`<h1>${esc(title)} · Office hours</h1>`+meetingItems(getState(),course).filter(q=>includeAnswered||!q.answered).map(q=>`<section><h3>${q.answered?'☑':'☐'} ${esc(q.question)}</h3><p>${esc([q.taskTitle,q.ref].filter(Boolean).join(' · '))}</p><p>${esc(q.answer)||'Answer ______________________________________'}</p></section>`).join('');
      document.body.append(page);try{window.print();}finally{page.remove();}
    };
    show();
  }
  dialog.onclick=e=>{
    const question=e.target.closest('[data-question]');
    if(question)openQuestion(question.dataset.question,course);
    if(e.target.closest('[data-close]'))dialog.close();
    if(e.target.closest('[data-new]'))capture(course,null);
    if(e.target.closest('[data-browse]'))sheet(dialog.querySelector('[name=course]')?.value||'');
    if(e.target.closest('[data-sheet]'))sheet(course);
  };
  document.addEventListener('click',e=>{const button=e.target.closest('[data-office-course]');if(button){includeAnswered=false;sheet(button.dataset.officeCourse);}});
  return {openQuestion,captureFocused:()=>{const task=focusedTask();capture(task?.projectId||'',task||{text:'Independent focus'});}};
}
