import {shiftDay,timeLabel} from './calendar.js';
import {journalWorkDuration} from './journal-work.js';
import {dayKey} from './state.js';
import {reminderKinds} from './reminders.js';
import {todayPriorityLimit} from './today-priorities.js';

const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const dateLabel=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric'});
const clock=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'});
const shortDate=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',year:'numeric'});
const duration=ms=>ms?journalWorkDuration(ms):'0 min';
const action=(name,label,extra='')=>`<button type="button" data-today-action="${name}" ${extra}>${label}</button>`;
const taskButton=task=>action('task',escape(task.text),`data-task-id="${escape(task.id)}" class="today-text"`);
const list=(items,render,empty)=>items.length?`<ul class="today-list">${items.map(render).join('')}</ul>`:`<p class="today-quiet">${empty}</p>`;

const priorityLabels={completed:'Completed',worked:'Worked on',open:'Left open',skipped:'Skipped',unavailable:'Task unavailable'};

function prioritiesMarkup(items,choices){
  const planning=choices!==undefined,completed=items.filter(item=>item.status==='completed').length;
  const labels={...priorityLabels,open:planning?'Open':'Left open'};
  const candidates=choices?.filter(task=>!items.some(item=>item.taskId===task.taskId))||[];
  if(!planning&&!items.length)return '';
  return `<section class="today-card today-priorities" aria-labelledby="today-priorities-title">
    <header><h3 id="today-priorities-title">${planning?'Today’s priorities':'Priorities for this day'}</h3>
      <span class="today-priority-count">${planning?`${items.length} of ${todayPriorityLimit} pinned`:`${completed} of ${items.length} completed`}</span></header>
    ${items.length?`<ul class="today-list">${items.map(item=>`<li>
      <div>${item.available?action('priority-task',escape(item.title),`class="today-text" data-task-id="${escape(item.taskId)}"`):`<span>${escape(item.title)}</span>`}
      <small class="today-priority-status" data-priority-status="${item.status}">${labels[item.status]}${item.focus?` · ${duration(item.focus)} focused`:''}</small></div>
      ${planning?`<button type="button" class="today-priority-remove" data-remove-today-priority="${escape(item.taskId)}" aria-label="Unpin ${escape(item.title)}">Unpin</button>`:''}
    </li>`).join('')}</ul>`:planning?'<p class="today-quiet">Pin the tasks that would make today feel complete.</p>':''}
    ${planning&&items.length<todayPriorityLimit?(candidates.length?`<form data-today-priority-form>
      <select name="task" aria-label="Task to pin" required><option value="">Choose a task</option>${candidates.map(task=>
        `<option value="${escape(task.taskId)}">${escape([task.title,task.project].filter(Boolean).join(' · '))}</option>`).join('')}</select>
      <button type="submit" class="today-primary">Pin task</button></form>`:'<p class="today-quiet">No eligible tasks to add.</p>'):''}
  </section>`;
}

function sourceButton(source){
  return `<button type="button" class="today-text journal-passage-link" data-open-journal-source="${escape(source.entryId)}"
    data-journal-passage="${escape(JSON.stringify(source))}">Open Journal passage</button>`;
}

function tomorrowWorkloadMarkup(workload){
  if(!workload)return '';
  const {bookedMs,taskCount,unbookedTaskCount}=workload;
  return `<dl class="today-tomorrow-workload" aria-label="Tomorrow’s workload">
    <div><dt>Booked time</dt><dd data-tomorrow-booked>${duration(bookedMs)}</dd></div>
    <div><dt>Tasks</dt><dd data-tomorrow-task-count>${taskCount}</dd>
      ${unbookedTaskCount?`<small>${unbookedTaskCount} without booked time</small>`:''}</div>
  </dl>`;
}

function tomorrowMarkup({date,task,handoff,journalAction,booked,following,fallbackRows=[]},workload){
  return `<section class="today-card today-tomorrow" aria-labelledby="today-tomorrow-title">
    <header><div><h3 id="today-tomorrow-title">Tomorrow</h3><p>${dateLabel.format(date)}</p></div>${action('tomorrow-calendar','Open Calendar')}</header>
    ${tomorrowWorkloadMarkup(workload)}
    ${task?`<div class="today-tomorrow-main">
      <div><p class="today-kicker">Pinned first task</p><h4>${escape(task.text)}</h4>
        ${journalAction?`<p><strong>First action</strong> ${escape(journalAction.quote)}</p>${sourceButton(journalAction)}`:''}
        ${handoff?.resumeLocation?`<p><strong>Stopped at</strong> ${escape(handoff.resumeLocation)}</p>`:''}
        ${handoff?.resumeNote?`<p><strong>Next step</strong> ${escape(handoff.resumeNote)}</p>`:''}
        ${handoff?.resumeResource?`<p><a href="${escape(handoff.resumeResource)}" target="_blank" rel="noopener noreferrer">Open handoff resource</a></p>`:''}
        ${handoff?.resumeJournal&&handoff.resumeJournal.entryId!==journalAction?.entryId?sourceButton(handoff.resumeJournal):''}
        ${handoff||journalAction?'':'<p>No handoff saved.</p>'}
      </div>
      <dl>
        <div><dt>First focus block</dt><dd>${booked?escape(booked):'No time booked.'}</dd></div>
        <div><dt>${booked?'Following commitment':'First timed commitment'}</dt>
          <dd>${following?`<time>${clock.format(following.start)}</time> · ${escape(following.title)}`:booked?'No later timed commitment.':'No timed commitments.'}</dd></div>
        ${fallbackRows.map(({label,text})=>`<div><dt>${escape(label)}</dt><dd>${escape(text)}</dd></div>`).join('')}
      </dl>
    </div>
    <div class="today-actions" aria-label="Tomorrow’s first task actions">
      ${action('task','Open task',`data-task-id="${escape(task.id)}"`)}
      ${action('tomorrow',booked?'Review booking':'Book focus block','class="today-primary"')}
    </div>`:`<p class="today-quiet">No first task pinned for tomorrow.</p>
      <div class="today-actions">${action('tomorrow','Plan tomorrow')}</div>`}
  </section>`;
}

function originalPlanControl(model){
  return model.originalPlan?`<p>Saved at ${clock.format(model.originalPlan.at)}</p>
    <button type="button" data-compare-original-plan>Compare plans</button>`:
    '<p>Keep a copy of today’s bookings to compare with what you end up doing.</p><button type="button" data-save-original-plan>Save original plan</button>';
}

function planMarkup(model,plan){
  const {current,queue,attention,timerLabel,next,inboxCount}=plan;
  const currentTitle=plan.timerTitle||current?.text||'Choose your next focus';
  const schedule=model.schedule.slice(0,10);
  const context=current?.resumeNote||current?.resumeLocation;
  return `<section class="today-current">
    <div><span class="today-kicker">${escape(plan.timerStatus)}</span><h3>${escape(currentTitle)}</h3>
      ${context?`<p>${escape(context)}</p>`:''}</div>
    ${action('timer',escape(timerLabel),'class="today-primary"')}
  </section>
  ${prioritiesMarkup(model.priorities,plan.priorityChoices)}
  <div class="today-columns">
    <section class="today-card"><header><div><h3>Schedule</h3>${next?`<p>Next · ${escape(next)}</p>`:''}</div>${action('planned','Calendar')}</header>
      <div class="today-original-control">${originalPlanControl(model)}</div>
      ${list(schedule,item=>{
        const timing=item.detail||`${timeLabel(item.start)}–${timeLabel(item.end%1440)}`;
        const key=JSON.stringify([item.eventId,item.taskId,item.blockId,item.date]);
        return `<li data-done="${item.done}"><span class="today-list-time">${escape(timing)}</span>${action('block',escape(item.title),
          `class="today-text" data-block-key="${escape(key)}" data-destination="${escape(JSON.stringify(item))}"`)}${item.done?'<small>Done</small>':''}</li>`;
      },'Nothing scheduled for today.')}
      ${model.schedule.length>schedule.length?action('planned',`Show all ${model.schedule.length} in Calendar`,'class="today-text today-more"'):''}
    </section>
    <div class="today-stack">
      <section class="today-card"><header><h3>Ready to work</h3>${action('queue','Focus queue')}</header>
        ${list(queue,item=>`<li>${taskButton(item.task)}${item.minutes?`<small>${item.minutes} min</small>`:''}</li>`,'No other ready tasks.')}
      </section>
      <section class="today-card"><header><h3>Needs attention</h3>${action('planner','Planner')}</header>
        ${list(attention,item=>{
          const {label,action:button}=reminderKinds[item.kind];
          return `<li class="today-reminder" data-reminder-kind="${item.kind}">
            <div><span class="reminder-kind-badge">${label}</span><strong>${escape(item.title)}</strong><small>${escape(item.detail)}</small></div>
            ${action('attention',button,`data-reminder-key="${escape(item.key)}" aria-label="${button} · ${escape(item.title)}"`)}</li>`;
        },'No due reminders.')}
      </section>
    </div>
  </div>
  ${tomorrowMarkup(plan.tomorrow,model.tomorrowWorkload)}
  <nav class="today-actions" aria-label="Planning actions">
    ${action('quick-add','Quick add','aria-haspopup="dialog"')}${action('replan','Replan today')}
    ${action('inbox',`Note inbox${inboxCount?` · ${inboxCount}`:''}`)}
  </nav>`;
}

function planPosition(slot,day){
  if(!slot)return '—';
  const start=new Date(slot.start),end=new Date(slot.end);
  const caption=date=>dayKey(date)===day?'':shortDate.format(date)+' · ';
  if(slot.allDay){
    const last=shiftDay(end,-1);
    return dayKey(start)===dayKey(last)?caption(start)+'All day':
      `${shortDate.format(start)}–${shortDate.format(last)} · All day`;
  }
  return `${caption(start)}${clock.format(start)}–${dayKey(start)===dayKey(end)?'':shortDate.format(end)+' · '}${clock.format(end)}`;
}

function planHistoryMarkup(model){
  return `<section class="today-card today-plan-history" aria-labelledby="today-plan-history-title">
    <header><h3 id="today-plan-history-title">Plan changes</h3></header>
    ${model.planChanges.length?`<ol class="today-history-list">${model.planChanges.map(change=>`
      <li>
        <header><div><strong>${escape(change.title)}</strong><p>${change.labels.join(' · ')}</p></div>
          <time datetime="${new Date(change.at).toISOString()}">${shortDate.format(change.at)} · ${clock.format(change.at)}</time></header>
        <dl>
          <div><dt>Before</dt><dd>${escape(planPosition(change.before,model.day))}</dd></div>
          <div><dt>After</dt><dd>${escape(planPosition(change.after,model.day))}</dd></div>
        </dl>
      </li>`).join('')}</ol>`:'<p class="today-quiet">No recorded plan changes for this date.</p>'}
  </section>`;
}

function firstTaskMarkup(outcome){
  if(!outcome)return '';
  const {main,fallback,mainAt,fallbackAt,status}=outcome;
  const started=(name,at)=>`${escape(name)} at ${clock.format(at)}`;
  const heading=fallback?'First task and fallback':'First task';
  const result=status==='main'?`Started the main task · ${started(main.title,mainAt)}`:
    status==='fallback'?`Used the fallback · ${started(fallback.title,fallbackAt)}`:
    status==='no-room'?'Ran out of room':fallback?'Neither task has recorded focus yet.':'The first task has no recorded focus yet.';
  const followThrough=mainAt!==null?`Returned to ${started(main.title,mainAt)}.`:`${escape(main.title)} · 0 min focused`;
  const canMark=status==='none'||status==='no-room';
  return `<section class="today-card today-first-task" aria-labelledby="today-first-task-title">
    <header><h3 id="today-first-task-title">${heading}</h3></header>
    <p><strong>${result}</strong></p>
    ${status==='fallback'? `<p>${followThrough}</p>`:''}
    ${canMark?`<p class="today-quiet">${escape(main.title)}${fallback?` · Fallback ${escape(fallback.title)}`:''}</p>
      <div class="today-actions"><button type="button" data-first-task-no-room>${status==='no-room'?'Clear status':'Mark ran out of room'}</button></div>`:''}
  </section>`;
}

function planComparisonMarkup(model){
  if(!model.comparison)return `<section class="today-card today-comparison" aria-labelledby="today-comparison-title">
    <h3 id="today-comparison-title" tabindex="-1">Plan comparison</h3>
    <p class="today-quiet">No original plan saved for this date.</p>
    ${model.day===dayKey()?'<button class="today-comparison-link" type="button" data-today-view="plan">Go to Today</button>':''}
  </section>`;
  const {original,final,actual,untimed,originalTime,finalTime,actualTime}=model.comparison;
  const row=item=>{
    const kind=item.allDay&&!item.label&&JSON.parse(item.key)[0]==='task'?'Untimed':planPosition(item,model.day);
    return `<li><strong>${escape(item.title)}</strong><small>${escape(kind)}${item.label?` · ${escape(item.label)}`:''}</small>
      ${item.status?`<span class="today-plan-badge">${escape(item.status)}</span>`:''}</li>`;
  };
  return `<section class="today-card today-comparison" aria-labelledby="today-comparison-title">
    <header><div><h3 id="today-comparison-title" tabindex="-1">Plan comparison</h3>
      <p>Original saved at ${clock.format(model.originalPlan.at)} · Final plan reflects the latest saved bookings.</p></div></header>
    <div class="today-comparison-grid">
      <section><h4>Original plan</h4><p>${duration(originalTime)} booked</p>
        ${list(original,row,'Nothing booked when you saved.')}</section>
      <section><h4>Final plan</h4><p>${duration(finalTime)} booked</p>
        ${list(final,row,'No bookings for this date.')}</section>
      <section><h4>Actual time</h4><p>${duration(actualTime)} recorded</p>
        ${list(actual,row,'No timed work recorded.')}
        ${untimed.length?`<h5>Completed without a timed record</h5>${list(untimed,item=>`<li>
          <strong>${escape(item.text)}</strong><small>${clock.format(item.at)}</small>
          ${item.outside?'<span class="today-plan-badge">Outside the plan</span>':''}</li>`)}`:''}
        ${action('actual','Open Actual time','class="today-comparison-link"')}</section>
    </div>
  </section>`;
}


const bookingLabels={done:'Done',skipped:'Skipped',moved:'Moved',logged:'Actual time logged'};
function bookingReviewMarkup(model,lastBookingReview){
  const review=model.bookingReview;
  if(!review)return '';
  const range=(start,end)=>planPosition({start,end},model.day);
  return `<section class="today-card today-booking-review" aria-labelledby="today-booking-review-title">
    <header><h3 id="today-booking-review-title" tabindex="-1">Review unrecorded blocks</h3>
      <span>${review.pending.length} to review</span></header>
    ${review.pending.length?`<ul>${review.pending.map(booking=>{
      const {id,title,start,end,type}=booking,date=new Date(start);
      return `<li><details>
        <summary><strong>${escape(title)}</strong><small>${type==='task'?'Task':'Event'} · ${escape(range(start,end))} planned</small></summary>
        <form data-review-booking="${escape(id)}">
          <label>What happened?<select name="mode">
            <option value="done">Done · use the booked time</option><option value="skipped">Skipped</option>
            <option value="moved">Move to a new time</option><option value="logged">Enter actual time</option>
          </select></label>
          <fieldset data-booking-times hidden disabled>
            <label><span data-booking-date-label>Actual date</span><input type="date" name="date" value="${dayKey(date)}" required></label>
            <label>Start time<input type="time" name="time" value="${date.toTimeString().slice(0,5)}" required></label>
            <label data-booking-minutes>Minutes<input type="number" name="minutes" min="1" max="10080" value="${Math.max(1,Math.round((end-start)/60000))}" required></label>
          </fieldset>
          <p class="today-quiet" data-booking-hint></p>
          <label data-booking-confirm hidden><input type="checkbox" name="approve"> Move despite the listed overlap</label>
          <button type="submit" class="today-primary">Save review</button>
          <p data-booking-error role="alert" hidden></p>
        </form>
      </details></li>`;
    }).join('')}</ul>`:'<p class="today-quiet">No elapsed bookings need review for this date.</p>'}
    ${review.reviewed.length?`<h4>Reviewed bookings</h4><ul>${review.reviewed.map(row=>`<li class="today-booking-result">
      <div><strong>${escape(row.title)}</strong><small>Originally planned · ${escape(range(row.start,row.end))}</small>
        <small>${bookingLabels[row.status]}${row.status==='moved'||row.status==='logged'? ' · '+escape(range(row.afterStart,row.afterEnd)):''}</small></div>
      ${row.id===lastBookingReview?`<button type="button" data-undo-booking="${escape(row.id)}">Undo</button>`:''}
    </li>`).join('')}</ul>`:''}
  </section>`;
}

function updateBookingForm(form,changeMode){
  const mode=form.elements.mode.value,moving=mode==='moved',logging=mode==='logged';
  const fieldset=form.querySelector('[data-booking-times]');
  fieldset.hidden=fieldset.disabled=!moving&&!logging;
  const minutes=form.querySelector('[data-booking-minutes]');
  minutes.hidden=form.elements.minutes.disabled=!logging;
  if(changeMode){
    const input=form.elements.date;
    input.value=moving?dayKey(shiftDay(new Date(),1)):input.defaultValue;
    form.elements.time.value=form.elements.time.defaultValue;
    form.querySelector('[data-booking-date-label]').textContent=moving?'New date':'Actual date';
    form.querySelector('[data-booking-hint]').textContent={
      done:'Credits the full booking and completes the task if it’s still open.',
      skipped:'Marks this booking skipped and keeps the booked time in the review.',
      moved:'Moves only this booking and keeps the original time in the review.',
      logged:'Adds a record to Actual time without changing the booking or completing the task.'
    }[mode];
  }
  form.querySelector('[data-booking-confirm]').hidden=true;
  form.elements.approve.checked=false;
  form.querySelector('[data-booking-error]').hidden=true;
  delete form.dataset.conflictKey;
}


const openingUseLabels={
  break:'Break',tasks:'Another task',returned:'Returned to this task',other:'Other activity',
  credited:'Checked-off time',unrecorded:'Free or unrecorded',remaining:'Time still open'
};
function earlyOpeningsMarkup(model){
  if(!model.earlyOpenings.length)return '';
  return `<section class="today-card today-early-openings" aria-labelledby="today-early-openings-title">
    <header><h3 id="today-early-openings-title">Time freed by early finishes</h3>
      <span>${model.earlyOpenings.length} ${model.earlyOpenings.length===1?'opening':'openings'}</span></header>
    <ul class="today-opening-list">${model.earlyOpenings.map(opening=>{
      const length=opening.end-opening.start;
      return `<li>
        <strong>${escape(opening.title)}</strong>
        <small>${opening.finished?'Finished':'Ended'} early · ${duration(length)} freed · ${escape(planPosition(opening,model.day))}</small>
        <div class="today-opening-bar" aria-hidden="true">${opening.parts.map(part=>
          `<span data-opening-use="${part.kind}" style="flex-basis:${(part.to-part.from)*100/length}%"></span>`).join('')}</div>
        <dl class="today-opening-uses">${opening.uses.map(({kind,ms,titles})=>`<div>
          <dt><i data-opening-use="${kind}" aria-hidden="true"></i>${openingUseLabels[kind]}</dt>
          <dd>${duration(ms)}${kind==='break'&&opening.restExtra? ` · ${duration(opening.restExtra)} beyond planned rest`:''}
            ${titles.length?`<small>${escape(titles.join(', '))}</small>`:''}</dd>
        </div>`).join('')}</dl>
        ${opening.keptFree?'<p class="today-quiet">You chose to keep this opening free.</p>':''}
      </li>`;
    }).join('')}</ul>
  </section>`;
}

function reviewMarkup(model,lastBookingReview){
  const max=Math.max(1,model.booked,model.focus);
  const summary=[['Focus recorded',duration(model.focus)],['Focus booked',duration(model.booked)],['Tasks completed',model.finished.length]];
  const extra=[['Rest',model.rest],['Logged activity',model.logged],['Attended',model.attended],['Crochet',model.crochet]].filter(([,ms])=>ms);
  return `<section class="today-review-totals" aria-label="Day totals">
    ${summary.map(([label,value],i)=>`<article><span>${label}</span><strong>${value}</strong>
      ${i<2?`<div class="today-meter" aria-hidden="true"><i style="--fill:${(i?model.booked:model.focus)/max*100}%"></i></div>`:''}</article>`).join('')}
  </section>
  ${extra.length?`<ul class="today-breakdown" aria-label="Other recorded time">${extra.map(([label,ms])=>`<li>${label} <strong>${duration(ms)}</strong></li>`).join('')}</ul>`:''}
  ${prioritiesMarkup(model.priorities)}
  ${earlyOpeningsMarkup(model)}
  ${bookingReviewMarkup(model,lastBookingReview)}
  ${planComparisonMarkup(model)}
  ${firstTaskMarkup(model.firstTask)}
  <div class="today-columns">
    <section class="today-card"><header><h3>Recorded work</h3>${action('actual','Actual time')}</header>
      ${list(model.strip,item=>`<li><span class="today-list-time">${item.at!==undefined?clock.format(item.at):timeLabel(item.minute)}</span>
        ${action('recorded-block',`<strong>${escape(item.title)}</strong><small>${item.kind} · ${duration(item.elapsed)}</small>`,
          `class="today-text" data-record-kind="${item.kind}" data-record-id="${escape(item.id)}"`)}</li>`,'No saved sessions or timed activity for this date.')}
    </section>
    <section class="today-card"><header><h3>Completed</h3></header>
      ${list(model.finished,item=>`<li>${action('task',escape(item.text),`data-task-id="${escape(item.taskId)}" class="today-text"`)}<small>${clock.format(item.at)}</small></li>`,'No task completions for this date.')}
    </section>
  </div>
  ${planHistoryMarkup(model)}
  <nav class="today-actions" aria-label="Review actions">
    ${action('quick-add','Quick add','aria-haspopup="dialog"')}
    ${action('journal','Write journal recap','class="today-primary"')}
    ${model.day===dayKey()?action('recap','End-of-day recap')+action('focus-history','Focus history'):''}
  </nav>`;
}

function wrapReviewMarkup(model,review,selected,draft){
  const biggest=review.biggest;
  const position=slot=>{
    if(!slot)return 'No booking';
    if(slot.allDay&&JSON.parse(biggest.key)[0]==='task'){
      return slot.start===+shiftDay(model.date,0)?'Untimed':`${shortDate.format(slot.start)} · Untimed`;
    }
    return planPosition(slot,model.day);
  };
  const progress=model.priorities.filter(item=>item.status==='completed').length;
  const visible=review.tomorrow.slice(0,3);
  return `<div class="today-wrap-grid">
    <section class="today-card"><header><h3>Today’s priorities</h3>
      ${model.priorities.length?`<span>${progress}/${model.priorities.length} done</span>`:''}</header>
      ${list(model.priorities,item=>`<li><div>
        ${item.available?action('priority-task',escape(item.title),`class="today-text" data-task-id="${escape(item.taskId)}"`):escape(item.title)}
        <small class="today-priority-status" data-priority-status="${item.status}">${priorityLabels[item.status]}${item.focus?` · ${duration(item.focus)} focused`:''}</small>
      </div></li>`,'No priorities were pinned today.')}</section>
    <section class="today-card"><header><h3>Biggest plan change</h3></header>
      ${biggest?`<p><strong>${escape(biggest.title)}</strong><small>${biggest.label}</small></p>
        <dl><div><dt>Original</dt><dd>${escape(position(biggest.before))}</dd></div>
          <div><dt>Final</dt><dd>${escape(position(biggest.after))}</dd></div></dl>`:
        `<p class="today-quiet">${review.hasSnapshot?'The schedule matches your saved plan.':'No original plan was saved today.'}</p>`}
      ${review.hasSnapshot?'<button type="button" class="today-comparison-link" data-compare-original-plan>Compare plans</button>':''}</section>
    <section class="today-card"><header><div><h3>Tomorrow</h3><p>${dateLabel.format(shiftDay(model.date,1))}</p></div></header>
      ${tomorrowWorkloadMarkup(model.tomorrowWorkload)}
      ${review.firstTask?`<p><small>Pinned first task</small>${action('priority-task',escape(review.firstTask.text),
        `class="today-text" data-task-id="${escape(review.firstTask.id)}"`)}</p>`:''}
      ${list(visible,item=>`<li><div><strong>${escape(item.title)}</strong><small>${escape(item.time)}</small></div></li>`,'Nothing lined up yet.')}
      ${review.tomorrow.length>visible.length?`<p class="today-quiet">${review.tomorrow.length-visible.length} more on the plan</p>`:''}
      ${action('tomorrow-calendar','Open tomorrow','class="today-comparison-link"')}</section>
  </div>
  <section class="today-card today-wrap-next" aria-labelledby="today-wrap-next-title">
    <h3 id="today-wrap-next-title">Leave a next step</h3>
    ${selected?`<form data-today-next-step>
      <label>Unfinished task<select name="task">
        ${review.candidates.map(item=>`<option value="${escape(item.id)}" ${item.id===selected.id?'selected':''}>${escape(item.text)}</option>`).join('')}</select></label>
      <p class="today-quiet" data-wrap-location ${selected.location?'':'hidden'}>${selected.location?'Stopped at '+escape(selected.location):''}</p>
      <label>Next step<textarea name="note" rows="2" maxlength="500" required placeholder="What should you do when you pick this up?">${escape(draft??selected.note)}</textarea></label>
      <button type="submit" class="today-primary">Save next step</button></form>`:
      '<p class="today-quiet">No unfinished tasks from today to leave a next step for.</p>'}
  </section>`;
}

export function installTodayDashboard({dialog,getOverview,getPlan,runAction,openQuickAdd,savePriority,saveFirstTaskNoRoom,saveOriginalPlan,getWrapReview,saveNextStep,reviewBooking,undoBooking}){
  const heading=dialog.querySelector('h2'),body=dialog.querySelector('[data-today-body]');
  const dateInput=dialog.querySelector('[data-today-date]');
  const timerNotice=dialog.querySelector('.today-timer-notice');
  const saveStatus=dialog.querySelector('[data-today-save-status]');
  let view='plan',day='',model,origin,restoreFocus,wrapReview,wrapSelected='';
  let lastBookingReview='';
  const wrapDrafts=new Map();
  const draftKey=id=>JSON.stringify([day,id]);
  function render(){
    const today=dayKey();
    if(view!=='review')day=today;
    model=getOverview(new Date(day+'T12:00:00'),view);
    heading.textContent=view==='plan'?'Today':view==='wrap'?'End-of-day review':'Day review';
    dateInput.value=day;dateInput.max=today;
    dialog.querySelector('[data-today-next]').disabled=day>=today;
    dialog.querySelector('.today-date-tools').hidden=view!=='review';
    dialog.querySelector('[data-today-date-label]').textContent=dateLabel.format(model.date);
    for(const button of dialog.querySelectorAll('.today-view-control [data-today-view]'))button.setAttribute('aria-pressed',String(button.dataset.todayView===view));
    if(view==='wrap'){
      wrapReview=getWrapReview(model);
      const selected=wrapReview.candidates.find(item=>item.id===wrapSelected)||wrapReview.candidates[0];
      wrapSelected=selected?.id||'';
      body.innerHTML=wrapReviewMarkup(model,wrapReview,selected,wrapDrafts.get(draftKey(wrapSelected)));
    }else body.innerHTML=view==='plan'?planMarkup(model,getPlan()):reviewMarkup(model,lastBookingReview);
    body.scrollTop=0;
    saveStatus.hidden=true;
  }
  function changePriority(id,remove){
    const scrollTop=body.scrollTop;
    const result=savePriority(model.day,id,remove);
    if(!result.error){
      render();body.scrollTop=scrollTop;
      (body.querySelector('[data-today-priority-form] select')||body.querySelector('.today-priority-remove')||heading).focus({preventScroll:true});
    }
    saveStatus.hidden=false;
    saveStatus.textContent=result.error||result.message;
  }
  function renderBookingReview(message){
    const scrollTop=body.scrollTop;
    render();
    body.scrollTop=scrollTop;
    const next=body.querySelector('[data-review-booking]')?.closest('details').querySelector('summary');
    (next||body.querySelector('#today-booking-review-title'))?.focus({preventScroll:true});
    saveStatus.hidden=false;
    saveStatus.textContent=message;
  }
  dialog.addEventListener('input',event=>{
    const form=event.target.form;
    if(form?.matches('[data-review-booking]')&&event.target.name!=='approve'){
      updateBookingForm(form,event.target.name==='mode');
    }
    if(form?.matches('[data-today-next-step]')&&event.target===form.elements.note){
      wrapDrafts.set(draftKey(form.elements.task.value),form.elements.note.value);
    }
  });
  dialog.addEventListener('change',event=>{
    const form=event.target.form;
    if(!form?.matches('[data-today-next-step]')||event.target!==form.elements.task)return;
    const choice=wrapReview.candidates.find(item=>item.id===form.elements.task.value);
    if(!choice)return;
    wrapSelected=choice.id;
    form.elements.note.value=wrapDrafts.get(draftKey(choice.id))??choice.note;
    const location=form.querySelector('[data-wrap-location]');
    location.hidden=!choice.location;
    location.textContent=choice.location?'Stopped at '+choice.location:'';
    saveStatus.hidden=true;
  });
  dialog.addEventListener('submit',event=>{
    if(event.target.matches('[data-review-booking]')){
      event.preventDefault();
      const form=event.target,fields=form.elements,id=form.dataset.reviewBooking;
      const result=reviewBooking(model.day,id,fields.mode.value,{
        date:fields.date.value,time:fields.time.value,minutes:fields.minutes.valueAsNumber,
        approvedConflicts:fields.approve.checked?form.dataset.conflictKey:null
      });
      if(result.error){
        const error=form.querySelector('[data-booking-error]');
        error.hidden=false;error.textContent=result.error;
        if(result.conflictKey){
          form.dataset.conflictKey=result.conflictKey;
          form.elements.approve.checked=false;
          form.querySelector('[data-booking-confirm]').hidden=false;
        }
        return;
      }
      lastBookingReview=id;
      renderBookingReview(result.message);
      return;
    }
    if(event.target.matches('[data-today-next-step]')){
      event.preventDefault();
      const form=event.target,scrollTop=body.scrollTop;
      const choice=wrapReview.candidates.find(item=>item.id===form.elements.task.value);
      if(!choice)return;
      const result=saveNextStep(model.day,choice.id,form.elements.note.value,choice.note);
      if(!result.error){
        wrapDrafts.delete(draftKey(choice.id));render();body.scrollTop=scrollTop;
        body.querySelector('[data-today-next-step] textarea')?.focus({preventScroll:true});
      }
      saveStatus.hidden=false;saveStatus.textContent=result.error||result.message;
      return;
    }
    if(!event.target.matches('[data-today-priority-form]'))return;
    event.preventDefault();
    changePriority(event.target.elements.task.value,false);
  });
  dialog.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.dataset.undoBooking){
      const result=undoBooking(button.dataset.undoBooking);
      lastBookingReview='';
      renderBookingReview(result.message);
      return;
    }
    if(button.hasAttribute('data-save-original-plan')){
      const scrollTop=body.scrollTop;
      const result=saveOriginalPlan(model.day);
      if(!result.error){
        render();body.scrollTop=scrollTop;
        body.querySelector('[data-compare-original-plan]')?.focus({preventScroll:true});
      }
      saveStatus.hidden=false;saveStatus.textContent=result.error||result.message;
      return;
    }
    if(button.hasAttribute('data-compare-original-plan')){
      view='review';render();
      body.querySelector('#today-comparison-title')?.focus();
      return;
    }
    if(button.dataset.removeTodayPriority){changePriority(button.dataset.removeTodayPriority,true);return;}
    if(button.hasAttribute('data-first-task-no-room')){
      const scrollTop=body.scrollTop,result=saveFirstTaskNoRoom(model.day);
      render();body.scrollTop=scrollTop;
      (body.querySelector('[data-first-task-no-room]')||heading).focus({preventScroll:true});
      saveStatus.hidden=false;saveStatus.textContent=result.error||result.message;
      return;
    }
    if(button.hasAttribute('data-today-close')){dialog.close();return;}
    if(button.dataset.todayView){view=button.dataset.todayView;render();return;}
    if(button.hasAttribute('data-today-prev')||button.hasAttribute('data-today-next')){
      const next=dayKey(shiftDay(model.date,button.hasAttribute('data-today-prev')?-1:1));
      if(next<=dayKey()){day=next;render();}
      if(button.disabled)dateInput.focus();
      return;
    }
    if(!button.dataset.todayAction)return;
    if(button.dataset.todayAction==='timer-ack'){
      runAction('timer-ack',button.dataset,model,origin);
      heading.focus();return;
    }
    if(button.dataset.todayAction==='quick-add'){
      const scrollTop=body.scrollTop;
      openQuickAdd(button,model.day,message=>{
        render();
        saveStatus.hidden=false;
        saveStatus.textContent=message;
        body.scrollTop=scrollTop;
        body.querySelector('[data-today-action="quick-add"]')?.focus({preventScroll:true});
      });
      return;
    }
    const {todayAction,blockKey,recordKind,recordId,reminderKey,taskId}=button.dataset;
    const place={view,day,scrollTop:body.scrollTop};
    const resume=anchor=>{
      ({view,day}=place);
      show(anchor);
      const trigger=[...body.querySelectorAll('[data-today-action]')].find(({dataset})=>
        dataset.todayAction===todayAction&&dataset.blockKey===blockKey&&dataset.recordKind===recordKind&&
        dataset.recordId===recordId&&dataset.reminderKey===reminderKey&&dataset.taskId===taskId);
      body.scrollTop=place.scrollTop;
      (trigger||heading).focus({preventScroll:true});
    };
    restoreFocus=false;
    origin?.setAttribute('aria-expanded','false');
    dialog.close();
    runAction(todayAction,button.dataset,model,origin,resume);
  });
  dateInput.addEventListener('change',()=>{
    if(!dateInput.value||!dateInput.validity.valid){dateInput.value=day;return;}
    day=dateInput.value;render();
  });
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    origin?.setAttribute('aria-expanded','false');
    if(restoreFocus&&origin?.isConnected)origin.focus({preventScroll:true});
  });
  function show(anchor){
    origin=anchor;restoreFocus=true;
    render();
    if(!dialog.open)dialog.showModal();
    origin?.setAttribute('aria-expanded','true');
  }
  return {
    updateTimer({timerStatus,timerLabel,notice}){
      if(!dialog.open)return;
      timerNotice.hidden=!notice;
      const text=(element,value)=>{if(element&&element.textContent!==value)element.textContent=value;};
      if(notice){
        text(timerNotice.querySelector('strong'),notice.title);
        text(timerNotice.querySelector('p'),notice.message);
      }
      text(body.querySelector('.today-kicker'),timerStatus);
      text(body.querySelector('[data-today-action="timer"]'),timerLabel);
    },
    open(anchor,initialView='plan'){
      view=initialView;day=dayKey();
      show(anchor);
      heading.focus();
    }
  };
}
