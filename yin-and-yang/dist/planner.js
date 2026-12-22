import {calendarCurrentAttributes,calendarCurrentRange,calendarProgressLabel,calendarAllDayTasks,calendarBlockIsVisible,calendarBlockTimeLabel,calendarBlocks,calendarTaskBlock,allDayEvents,calendarDragType,changesPinnedSchedule,openFocusBlock,scheduledTaskTime,shiftDay,timeLabel,timeMinutes,weekDays} from './calendar.js';
import {finishesAfterDeadline,taskDeadlineTime} from './task-deadline.js';
import {parseCalendarImport,previewCalendarImport} from './calendar-import.js';
import {calendarCatalog,importFreshness} from './calendar-layers.js';
import {summarizeWeek,weeklyActualTime,weeklyMissedDeadlines,weeklyPlannedTime,weeklyProjectProgress,weeklyRhythmFinishRates,weeklyRhythmLengths,weeklyTaskTypeTime,weeklyVisualTimeline} from './weekly-planning.js';
import {crochetSessionBlocks,loadCrochet} from './crochet.js';
import {installWeeklyReviewPrint} from './weekly-review-print.js';
import {dayCapacityModes,dayKey,taskAlmostFinished,overrunReasons,optionalCutoffPassed,taskDroppedOn,taskPriority,taskColorAttributes,taskDisplayColor,taskTypeOptions,taskScheduleOn,taskStartsLater,taskStatus,unfinishedPrerequisites} from './state.js';
import {reviewDayCapacity} from './day-capacity.js';
import {projectSessionTimeline} from './focus-replay.js';
import {handoffLink,nextFocusSubtask} from './session-handoff.js';
import {captureTaskChange,groupScheduleUndos,undoEventTime,withUndoDetails} from './task-undo.js';
import {preserveTaskCheckFocus} from './task-list-focus.js';
import {almostFinishedBadge,importTodoistProject,matchesPlannerQuery,nextTaskDate,overdueTaskDate as overdueDate,quickTask,taskTypeBadge} from './planner-data.js';
import {activityLabels,estimateAccuracy,estimateCsv,estimateReportDays,estimateSummary,courseEstimateAccuracy,courseEstimateCsv,reportCsv,reportEvents,reportExportFilename,reportMetrics,suggestTaskEstimate} from './planner-report.js';
import {calendarTaskLinks,milestoneProgress,projectDecision,projectMilestone} from './project-planning.js';
import {milestoneDependencies,projectMilestoneMap} from './milestone-dependencies.js';
import {exportCalendar} from './calendar-export.js';
import {cleanCaptureContext} from './capture.js';
import {projectHealth} from './scheduling.js';
import {markWaitingTaskReady,waitingDecisionDue} from './task-readiness.js';
import {rubricPoints,rubricSummary} from './rubric.js';
import {eventOccurrenceDay} from './calendar.js';
import {projectVisitChanges,projectVisitSnapshot,readProjectVisit,saveProjectVisit} from './project-changes.js';
import {weeklyOverruns} from './weekly-overruns.js';
import {applyWeeklyEdit,deferredStepLimit,fixedDeferredDraft,nextDeferredBooking,pinDeferredSlot,previewFixedDeferredSlot,previewWeeklyEdit,splitDeferredStep,weeklyEditSuggestions} from './weekly-next-edits.js';
import {loadWeeklyDecision,repairWeeklyDecision,reviewWeeklyDecision,weeklyDecisionChanges} from './weekly-review-decision.js';
import {createPrerequisiteForecast,prerequisiteForecastTime} from './prerequisite-forecast.js';
import {calendarMovesInReviewWeek,taskMovesInReviewWeek} from './plan-history.js';

import {keepWeeklyTrialPreview,previewWeeklyTrial,startWeeklyTrial,weeklyTrialResults,weeklyTrialTargets} from './weekly-trials.js';

const views={search:'Search',inbox:'Inbox',today:'Today',upcoming:'Upcoming',review:'Weekly review',workload:'Workload',health:'Project health',bundles:'Task bundles',waiting:'Waiting for',filters:'Filters & Labels',reporting:'Reporting'};
const workViewPresets={
  short:{name:'30 minutes or less',query:'estimate<=30 & !completed'},
  week:{name:'Due this week',query:'due-this-week & !completed'}
};
const calendarLayouts={day:1,'3days':3,calendar:7,month:0};
const paths={
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  inbox:'<path d="M4 13 7 5h10l3 8v6H4zM4 13h5l1 3h4l1-3h5"/>',
  today:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4m8-4v4M4 9h16m-10 5h4"/>',
  upcoming:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4m8-4v4M4 9h16M8 13h1m3 0h1m3 0h1m-9 3h1m3 0h1"/>',
  filters:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  reporting:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M7 13h3l2-4 2 6 2-3h2"/>',
  review:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="m8 13 2 2 5-5M8 3v4m8-4v4"/>',
  workload:'<path d="M4 20h16M6 16v-4m4 4V9m4 7V5m4 11v-6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',project:'<path d="m10 4-4 16m12-16-4 16M5 9h15M3 15h15"/>',
  label:'<path d="M4 13 13 4h7v7l-9 9z"/><circle cx="16.5" cy="7.5" r=".7"/>',
  check:'<path d="m6 12 4 4 8-8"/>',down:'<path d="m6 9 6 6 6-6"/>',download:'<path d="M12 3v12m-4-4 4 4 4-4M5 17v3h14v-3"/>',
  pavilion:'<path d="M3 12c4-1 7-3 9-6 2 3 5 5 9 6H3Zm4 0v7m5-7v7m5-7v7M4 19h16M12 6V4"/>',
  upload:'<path d="M12 15V4m-4 4 4-4 4 4M5 16v4h14v-4"/>'
};
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const parseDay=key=>new Date(`${key}T00:00:00`);
const shortDay=date=>date.toLocaleDateString([], {month:'short',day:'numeric'});
const plainDate=key=>shortDay(parseDay(key));
const scheduledTime=value=>timeLabel(timeMinutes(value));
const blankId=()=>crypto.randomUUID();
const milestoneTime=minutes=>minutes<60?`${minutes} min`:`${Math.floor(minutes/60)} h${minutes%60?` ${minutes%60} min`:''}`;
const milestoneMapLabels={complete:'Complete',ready:'Ready',blocked:'Blocked',snoozed:'Snoozed',scheduled:'Scheduled later',unlinked:'No tasks linked'};

export function installPlanner({root,storage,getState,commit,saveSidebarLayout,setDayCapacity,reviewTaskCapture,updateTaskCaptureMatches,handleTaskCaptureClick,editTask,openBlock,taskMenu,calendarChanged,calendarDate,calendarRail,shownEvents,eventAppearance,dailyRituals,monthRituals,renewalMarkup,renewingSoon,blockProgress,notify,completeTask,hasPanel,previewSchedule,linkedNotes=()=>'',nextProjectTask,resumeProject,openResources,projectTimerLocked,projectReward,finishProject,openExamPlans,calendarActivityMode,isPlannerVisible,bundleStatus,startBundle,stopBundle,editBundle}) {
  const $=selector=>root.querySelector(selector);
  const sidebar=$('#planner-sidebar'), content=$('#planner-content'), dialog=$('#planner-dialog');
  const sidebarToggle=$('#planner-toggle-sidebar'), smallScreen=matchMedia('(max-width: 680px)');
  const layoutSelect=$('#planner-layout'), completed=$('#planner-completed'), sort=$('#planner-sort');
  const state=()=>getState();
  const openWeeklyPrint=installWeeklyReviewPrint({dialog:$('#weekly-print-dialog'),storage,getState,getTasks:activeTasks});
  let view='today', selection='', layout='list', query='', date=new Date(), quick=null, expanded=new Set(), dialogAnchor=null;
  let parkedPlanner=null, calendarLayout='calendar', calendarProject='all';
  let reviewWeek=new Date(),blockedTaskForecast;
  let weeklyEditSelection='',weeklyEditChoices=new Map(),weeklyEditBaseline;
  let deferredEdit=null,deferredSlotSignature,weeklyDecisionSignature;
  let reviewTimeKind='',weeklyTrialSeen='';
  const weeklyTrialKeepKeys=new Map();
  const rhythmFilters={type:null,length:'all'};
  let reviewVisualPoints=new Map(),reviewVisualSelection='';
  let calendarImportDraft;
  let calendarImportRequest=0;
  let projectOverviewMarkup='';
  let projectVisitId='',keepProjectVisit=false;
  let reminderMinute=-1;
  const layouts=new Map();
  const quickDrafts=new Map();
  const report={mode:'activity',period:'all',project:'all',type:'task',metric:'ms',courseSort:'total'};
  const layoutKey=()=>`${view}:${selection}`;
  const defaultLayout=()=>['upcoming','project'].includes(view)?'board':'list';

  function syncSidebar(){
    root.classList.toggle('planner-sidebar-compact',!smallScreen.matches&&state().settings.sidebarLayout.plannerCompact);
    const open=smallScreen.matches?root.classList.contains('planner-sidebar-open'):!root.classList.contains('planner-sidebar-compact');
    sidebarToggle.setAttribute('aria-expanded',String(open));
    sidebarToggle.title=open?'Collapse Planner sidebar':'Expand Planner sidebar';
  }
  smallScreen.addEventListener('change',syncSidebar);

  function selectLayout(next,remember=true) {
    layout=next;
    if (view==='calendar') calendarLayout=next;
    else layoutSelect.value=next;
    if (remember) layouts.set(layoutKey(),next);
  }

  function setView(next,value='') {
    if(quick?.draft)quickDrafts.set(layoutKey(),quick);
    else quickDrafts.delete(layoutKey());
    view=next; selection=value; query=''; quick=quickDrafts.get(layoutKey())||null;
    selectLayout(layouts.get(layoutKey())||defaultLayout(),false);
    if (view==='today'||view==='upcoming') date=new Date();
    if(view==='review'&&state().weeklyDecision)reviewWeek=parseDay(state().weeklyDecision.week);
    root.classList.remove('planner-sidebar-open');
    syncSidebar();
    content.scrollLeft=0;
    content.scrollTop=0;
    render();
    if(view==='review'&&state().weeklyDecision)$('#weekly-pending-title')?.focus();
    else if (view==='search') $('#planner-search')?.focus();
    else if(!focusQuickDraft())$('#planner-heading').focus({preventScroll:true});
  }

  function projectFor(task) { return state().projects.find(project=>project.id===task.projectId); }
  function activeTasks({includeSkipped=false,includeDropped=false}={}) {
    const today=dayKey();
    return state().tasks.filter(task=>!projectFor(task)?.archived&&(includeSkipped||!task.skipped&&(includeDropped||!taskDroppedOn(task,today))));
  }
  function todayDate(task,now) { return nextTaskDate(task,now,true)===dayKey(now)||calendarBlocks([task],now).length>0; }
  function timeLayout() { return Boolean(calendarLayouts[layout]); }

  function matchingTasks(now=new Date()) {
    const tasks=view==='project'?state().tasks.filter(task=>task.projectId===selection):activeTasks({
      includeSkipped:['inbox','label','filter','search'].includes(view),includeDropped:view==='calendar'
    }).filter(task=>view==='calendar'||!task.batchClosedChecklist);
    switch (view) {
      case 'calendar': return calendarProject==='all'?tasks:tasks.filter(task=>(projectFor(task)?.id||'inbox')===calendarProject);
      case 'inbox': return tasks.filter(task=>!projectFor(task));
      case 'today': return tasks.filter(task=>todayDate(task,now)||overdueDate(task,now));
      case 'label': return tasks.filter(task=>task.labels?.includes(selection));
      case 'filter': return tasks.filter(task=>matchesPlannerQuery(task,state().plannerFilters.find(item=>item.id===selection)?.query||'',state().projects,now));
      case 'search': return query?tasks.filter(task=>matchesPlannerQuery(task,query,state().projects,now)):[];
      default: return tasks;
    }
  }

  function calendarTasks({includeHidden=false}={}) {
    if(!includeHidden&&view==='calendar'&&state().hiddenCalendars.includes('tasks'))return [];
    return matchingTasks().filter(task=>view==='calendar'||completed.checked||task.repeat!=='none'||!task.done);
  }

  function navItem(key,label,count='',value='',mark=icon(key)) {
    const current=view===key&&selection===value;
    return `<button type="button" class="planner-nav-item" data-planner-view="${key}" data-value="${escape(value)}" title="${escape(label)}" ${current?'aria-current="page"':''}>${mark}<span class="planner-nav-label">${escape(label)}</span>${count!==''&&count>0?`<small>${count}</small>`:''}</button>`;
  }

  function renderSidebar() {
    const now=new Date(), tasks=activeTasks().filter(task=>!task.batchClosedChecklist&&taskStatus(task,now)!=='done');
    const projects=state().projects.filter(project=>!project.archived).sort((a,b)=>Number(b.favorite)-Number(a.favorite));
    const count={inbox:tasks.filter(task=>!projectFor(task)).length,today:tasks.filter(task=>todayDate(task,now)||overdueDate(task,now)).length};
    const plan=['inbox','today','upcoming','review','workload','health'].map(key=>navItem(key,views[key],count[key],'',key==='health'?icon('reporting'):icon(key))).join('');
    const organize=['waiting','bundles','filters','reporting'].map(key=>navItem(key,views[key],key==='waiting'?tasks.filter(task=>task.waitingFor).length:key==='bundles'?state().taskBundles.length:'','',icon(['waiting','bundles'].includes(key)?'review':key))).join('');
    const pinned=state().plannerFilters.filter(filter=>filter.pinned);
    const saved=state().plannerFilters.filter(filter=>!filter.pinned);
    const scroll=sidebar.querySelector('.planner-rail-sections')?.scrollTop||0;
    sidebar.innerHTML=`<div class="planner-brand"><span>${icon('pavilion')}</span><div><strong>Planner</strong><small>Yin and Yang</small></div></div>
      <div class="planner-rail-actions"><button class="planner-add" type="button" title="Add task (Q)" data-planner-add>${icon('plus')} <span>Add task</span> <kbd aria-hidden="true">Q</kbd></button>
      <button class="planner-search-link" type="button" data-planner-view="search" data-value="" title="Search tasks (/)" ${view==='search'?'aria-current="page"':''}>${icon('search')} <span>Search tasks</span> <kbd aria-hidden="true">/</kbd></button>
      <button class="planner-search-link" type="button" data-open-task-reminders aria-haspopup="dialog">${icon('calendar')} <span>Reminders</span></button>
      <button class="planner-search-link" type="button" data-manage-task-types aria-haspopup="dialog">${icon('filters')} <span>Task types</span></button></div>
      <div class="planner-rail-sections">
        ${pinned.length?`<section class="planner-rail-group"><div class="planner-sidebar-heading"><h3>Pinned work views</h3></div><nav aria-label="Pinned work views">${pinned.map(filter=>navItem('filter',filter.name,'',filter.id,icon('filters'))).join('')}</nav></section>`:''}
        <section class="planner-rail-group"><div class="planner-sidebar-heading"><h3>Plan</h3></div><nav aria-label="Plan">${plan}</nav></section>
        <section class="planner-rail-group"><div class="planner-sidebar-heading"><h3>Organize</h3></div><nav aria-label="Organize">${organize}</nav></section>
        <section class="planner-rail-group"><div class="planner-sidebar-heading"><h3>Projects</h3><button type="button" data-manage="project" title="Add project" aria-label="Add project">${icon('plus')}</button></div>
          <nav aria-label="Projects">${projects.map(project=>navItem('project',project.name,tasks.filter(task=>task.projectId===project.id).length,project.id,`<span class="planner-project-mark" style="--project-color:${escape(project.color)}" aria-hidden="true"></span>`)).join('')||'<p class="planner-side-empty">Group related tasks in a project.</p>'}</nav></section>
        ${saved.length?`<section class="planner-rail-group"><div class="planner-sidebar-heading"><h3>Saved filters</h3></div><nav aria-label="Saved filters">${saved.map(filter=>navItem('filter',filter.name,'',filter.id,icon('filters'))).join('')}</nav></section>`:''}
      </div>
      <div class="planner-sidebar-foot"><button type="button" data-manage="import" title="Import Todoist CSV">${icon('upload')}<span>Import Todoist CSV</span></button><small>Stored on this device</small></div>`;
    sidebar.querySelector('.planner-rail-sections').scrollTop=scroll;
  }

  function sortTasks(tasks) {
    const typeRank=sort.value==='type'?new Map(taskTypeOptions(state().taskTypeCatalog).map(({id},index)=>[id,index])):null;
    return [...tasks].sort((a,b)=>{
      if(typeRank)return (typeRank.get(a.type)??typeRank.size)-(typeRank.get(b.type)??typeRank.size)||a.text.localeCompare(b.text);
      if (sort.value==='name') return a.text.localeCompare(b.text);
      if (sort.value==='priority') return taskPriority(a)-taskPriority(b)||a.text.localeCompare(b.text);
      return (a.time||'99:99').localeCompare(b.time||'99:99')||taskPriority(a)-taskPriority(b)||a.text.localeCompare(b.text);
    });
  }

  function taskCards(tasks,dateForTask){
    const ordered=sortTasks(tasks);
    const renderCard=task=>card(task,dateForTask(task));
    if(sort.value!=='type')return ordered.map(renderCard).join('');
    const catalog=state().taskTypeCatalog,typeIds=new Set(taskTypeOptions(catalog).map(type=>type.id));
    const groups=new Map();
    for(const task of ordered){
      const type=typeIds.has(task.type)?task.type:'';
      if(!groups.has(type))groups.set(type,[]);
      groups.get(type).push(task);
    }
    return [...groups].map(([type,group])=>`<section class="planner-type-group">
      <h4>${taskTypeBadge({type},catalog)||'No type'} <small>${group.length}</small></h4>
      ${group.map(renderCard).join('')}</section>`).join('');
  }

  function card(task, occurrence) {
    const current=occurrence||dayKey(), complete=taskStatus(task,parseDay(current))==='done';
    const dropped=taskDroppedOn(task,dayKey());
    const project=projectFor(task), priority=taskPriority(task), recurring=task.repeat&&task.repeat!=='none';
    const title=escape(task.text), dateLabel=occurrence||task.date;
    const time=dateLabel&&scheduledTaskTime(task,dateLabel);
    const labels=(task.labels||[]).map(label=>`<button type="button" class="planner-label" data-planner-view="label" data-value="${escape(label)}">%${escape(label)}</button>`).join('');
    const subtasks=task.subtasks||[], done=subtasks.filter(sub=>sub.done).length;
    const forecast=!complete&&task.prerequisiteIds?.length?blockedTaskForecast(task,current):null;
    const waiting=forecast?.rows.filter(({task:item})=>task.prerequisiteIds.includes(item.id)).map(({task:item})=>item)||[];
    return `<article class="planner-task${complete?' planner-task-done':''}" data-task="${escape(task.id)}" ${taskColorAttributes(taskDisplayColor(task,state().taskTypeCatalog))} data-occurrence="${escape(current)}" data-priority="${priority}" draggable="${!task.skipped&&!dropped}">
      <button type="button" class="planner-check" data-complete-task aria-pressed="${complete}" aria-label="${dropped?'Dropped':task.skipped?'Skipped':complete?'Reopen':'Complete'} ${title}" ${task.skipped||dropped?'disabled':''}>${task.skipped||dropped?'↷':complete?'✓':''}</button>
      <div class="planner-task-copy">
        <button type="button" class="planner-task-title" data-edit-task>${title}</button>
        ${task.description?`<p>${escape(task.description)}</p>`:''}
        <div class="planner-task-meta">
          ${task.skipped?'<span class="task-skip-badge">Skipped</span>':''}
          ${dropped?'<span class="task-skip-badge">Dropped</span>':task.optional?`<span class="task-optional-badge">${optionalCutoffPassed(task,dayKey())?'Review optional cutoff':'Optional'}</span>`:''}
          ${almostFinishedBadge(task,current)}
          ${taskTypeBadge(task,state().taskTypeCatalog)}
          ${dateLabel?`<span class="planner-task-date${dateLabel<dayKey()&&!complete?' is-overdue':''}">${icon('today')} ${dateLabel===dayKey()?'Today':dateLabel===dayKey(shiftDay(new Date(),1))?'Tomorrow':plainDate(dateLabel)}${time&&dateLabel>=dayKey()&&(recurring||task.date===dateLabel)?` ${scheduledTime(time)}`:''}${recurring?' ↻':''}</span>`:''}
          ${view==='inbox'?'':`<span class="planner-task-project">${project?icon('project'):icon('inbox')} ${escape(project?.name||'Inbox')}</span>`}
          ${priority===1?'<span class="task-importance-badge">★ Important</span>':priority<4?`<span class="planner-priority">P${priority}</span>`:''}
          ${task.deadline?`<span class="planner-deadline">Due ${plainDate(task.deadline)}${taskDeadlineTime(task)?` at ${timeLabel(timeMinutes(task.deadlineTime))}`:''}</span>`:''}
          ${!complete&&taskStartsLater(task,dayKey())?`<span>Available from ${plainDate(task.startAfter)}</span>`:''}
          ${!complete&&task.snoozedUntil>dayKey()?`<span>Snoozed until ${plainDate(task.snoozedUntil)}</span>`:''}
          ${task.reminderAt?'<span title="Reminder scheduled">◷</span>':''}
          ${task.comments?.length?`<span>${task.comments.length} ${task.comments.length===1?'comment':'comments'}</span>`:''}
          ${labels}
        </div>
        ${waiting.length?`<p class="task-waiting">Waiting on ${escape(waiting.map(item=>item.text).join(', '))}</p>
          <p class="prerequisite-forecast-summary">${forecast.readyAt?`Could start ${escape(prerequisiteForecastTime(forecast.readyAt))}`:'Start time uncertain'}${forecast.risk?` <strong class="prerequisite-deadline-risk">· Deadline at risk</strong>`:''}</p>`:''}
        ${!complete&&task.waitingFor?`<p class="task-waiting">Waiting for ${escape(task.waitingFor.subject)}${task.waitingFor.followUp?` · Follow up ${plainDate(task.waitingFor.followUp)}`:''}</p>`:''}
        ${subtasks.length?`<details class="planner-subtasks" ${expanded.has(task.id)?'open':''}><summary>${done}/${subtasks.length} subtasks${rubricSummary(subtasks)?' · '+rubricSummary(subtasks):''}</summary>${subtasks.map(sub=>`<label><input type="checkbox" data-planner-subtask="${escape(sub.id)}" ${sub.done?'checked':''}> <span>${escape(sub.text)}${rubricPoints(sub.points)!==null?` <small>· ${rubricPoints(sub.points)} pts</small>`:''}</span></label>`).join('')}</details>`:''}
      </div>
      <button type="button" class="planner-task-more" data-task-menu aria-label="Actions for ${title}" aria-haspopup="menu">⋯</button>
    </article>`;
  }

  function quickScheduling() {
    if (!quick?.draft) return {};
    const task=quickTask(quick.draft,quick.defaults,state().projects);
    if(!task)return {};
    const estimate=task.time?suggestTaskEstimate(state(),task):null;
    return {preview:previewSchedule?.(task),hint:estimate?estimateSummary(estimate):''};
  }

  function quickForm(key,defaults) {
    if (quick?.key!==key) return `<button class="planner-column-add" type="button" data-planner-add data-key="${escape(key)}" data-date="${escape(defaults.date)}" data-section="${escape(defaults.sectionId)}">${icon('plus')} Add task</button>`;
    const {preview,hint}=quickScheduling();
    return `<form class="planner-quick-form" data-quick-form data-capture-project="${escape(quick.defaults.projectId)}"><label class="sr-only" for="planner-quick-name">Task name</label><input id="planner-quick-name" name="name" placeholder="Task name" maxlength="300" required value="${escape(quick.draft)}">
      <div class="planner-quick-meta">${escape(state().projects.find(project=>project.id===quick.defaults.projectId)?.name||'Inbox')}${quick.defaults.date?` · ${plainDate(quick.defaults.date)}`:''}</div>
      <small>Try <code>**Read chapter** tomorrow at 4pm ***bring the textbook***</code></small>
      <div class="schedule-preview" aria-live="polite" ${preview?'':'hidden'}>${preview?.markup||''}</div>
      <p class="estimate-suggestion" ${hint?'':'hidden'}>${hint||''}</p>
      <section class="task-capture-matches" data-task-capture-matches aria-live="polite" hidden></section>
      <div class="planner-quick-actions"><button type="button" data-quick-details>More details</button><button type="button" data-quick-cancel>Cancel</button><button class="planner-primary" type="submit">${preview?.overlaps.length?'Add with overlap':'Add task'}</button></div></form>`;
  }

  function timeStack(tasks,day,splitPast=false,taskLinks) {
    if (!day) return '';
    const blocks=calendarBlocks(tasks,parseDay(day)).filter(block=>calendarBlockIsVisible(block,view==='calendar'||completed.checked,item=>blockProgress(item).focusMs));
    if (!blocks.length) return '';
    const row=block=>{
      const actual=blockProgress(block);
      const {status,finishedEarly,overrunMs}=actual;
      const slot=calendarTaskBlock(block.task,block.blockId,block.occurrence);
      const almost=taskAlmostFinished(block.task,slot?.taskDay||block.occurrence);
      const time=calendarBlockTimeLabel(block,slot);
      const late=slot&&finishesAfterDeadline(block.task,slot.end);
      const tentative=slot?.tentative===true;
      const done=!openFocusBlock(block);
      const progress=calendarProgressLabel(actual);
      const links=taskLinks?.get(block.task.id);
      const label=`${escape(block.task.text)}${almost?', almost finished':''}${taskPriority(block.task)===1?', important':''}, ${time}${links?.size?', linked work':''}${late?', ends after deadline':''}${tentative?', tentative':''}`;
      return `<button type="button" class="planner-event${done?' calendar-done':''}" ${tentative?'data-tentative':''} data-open-time data-task="${escape(block.task.id)}" data-block="${escape(block.blockId)}" data-occurrence="${block.occurrence}" data-task-day="${escape(block.taskDay)}" data-block-status="${status}" ${almost?'data-almost-finished':''}${calendarCurrentAttributes(calendarCurrentRange(slot,parseDay(day)),status)} data-block-label="${label}" ${finishedEarly?'data-finished-early':''} ${overrunMs?'data-focus-overrun':''} data-priority="${taskPriority(block.task)}" ${taskColorAttributes(taskDisplayColor(block.task,state().taskTypeCatalog))} data-important="${taskPriority(block.task)===1}" aria-label="${[label,progress].filter(Boolean).join(', ')}" ${links?.size?`title="${escape([...links].join(' · '))}"`:''}><time>${time}</time><span data-calendar-task-title>${tentative?'<i class="calendar-tentative-badge" aria-hidden="true">Tentative</i>':''}${late?'<i class="calendar-deadline-flag" aria-hidden="true">!</i>':''}${links?.size?'<i class="calendar-linked-indicator" aria-hidden="true">↳</i>':''} ${almostFinishedBadge(block.task,slot?.taskDay||block.occurrence,true)}${escape(block.task.text)}</span><small class="calendar-block-state" ${progress?'':'hidden'}>${progress}</small></button>`;
    };
    const now=new Date(), minute=now.getHours()*60+now.getMinutes();
    const past=splitPast?blocks.filter(block=>block.end<=minute):[];
    const rows=blocks.filter(block=>!splitPast||block.end>minute).map(row);
    return `<div class="planner-event-stack">${rows.slice(0,4).join('')}${rows.length>4?`<details><summary>${rows.length-4} more scheduled</summary>${rows.slice(4).join('')}</details>`:''}${past.length?`<details><summary>${past.length} past ${past.length===1?'event':'events'}</summary>${past.map(row).join('')}</details>`:''}</div>`;
  }

  function listGroup(key,title,body,{action='',count}={}) {
    const open=!state().settings.sidebarLayout.plannerFolded.includes(key);
    return `<section class="planner-list-group"><header><h3><button type="button" data-fold="${key}" aria-expanded="${open}" aria-controls="planner-group-${key}">${icon('down')} ${escape(title)}${count===undefined?'':`<small>${count}</small>`}</button></h3>${action}</header>
      <div id="planner-group-${key}" ${open?'':'hidden'}>${body}</div></section>`;
  }

  function inboxMarkup(tasks) {
    const visible=tasks.filter(task=>completed.checked||taskStatus(task)!=='done');
    return `<section class="planner-flat-inbox">${taskCards(visible,task=>nextTaskDate(task,new Date(),completed.checked))||'<p class="planner-empty workspace-empty">Your Inbox is clear. Use Add task to capture something new.</p>'}${quickForm('general',{})}</section>`;
  }

  function todayMarkup(tasks) {
    const now=new Date(), today=dayKey(now);
    const visible=tasks.filter(task=>completed.checked||taskStatus(task,now)!=='done');
    const overdue=visible.filter(task=>overdueDate(task,now));
    const due=visible.filter(task=>!overdueDate(task,now)&&(task.repeat==='none'||nextTaskDate(task,now,completed.checked)===today));
    const list=taskCards(due,()=>today);
    const schedule=timeStack(tasks,today,true);
    const dateTitle=`${shortDay(now)} · Today · ${now.toLocaleDateString([],{weekday:'long'})}`;
    return `${overdue.length?listGroup('overdue','Overdue',taskCards(overdue,task=>overdueDate(task,now)),{count:overdue.length,action:'<button class="planner-group-action" type="button" data-manage="reschedule">Reschedule</button>'}):''}
      ${listGroup('today',dateTitle,dailyRituals(today)+schedule+list+quickForm(today,{date:today}))}`;
  }

  function column({key,title,tasks,day='',sectionId='',overdue=false,allowAdd=true,scheduleTasks=tasks}) {
    const dateForTask=task=>day||nextTaskDate(task,new Date(),true);
    const cards=taskCards(tasks,dateForTask);
    return `<section class="planner-column" data-board-key="${escape(key)}" ${day?`data-board-day="${day}"`:view==='project'?`data-board-section="${escape(sectionId)}"`:''}>
      <header><h3>${escape(title)} <small>${tasks.length}</small></h3>${overdue?'<button type="button" data-manage="reschedule">Reschedule</button>':''}${sectionId?`<button type="button" data-manage="section" data-value="${escape(sectionId)}" aria-label="Edit ${escape(title)} section">⋯</button>`:''}</header>
      <div class="planner-column-body">${day?dailyRituals(day):''}${timeStack(scheduleTasks,day)}${cards}${allowAdd?quickForm(key,{date:day,sectionId}):''}${!cards&&!allowAdd?'<p class="planner-empty">No tasks here.</p>':''}</div>
    </section>`;
  }

  function boardMarkup(tasks) {
    const now=new Date(),today=dayKey(now);
    const visible=tasks.filter(task=>completed.checked||task.repeat!=='none'||!task.done);
    if (view==='upcoming'||view==='today') {
      const start=view==='today'?now:date;
      const days=Array.from({length:view==='today'?1:15},(_,index)=>shiftDay(start,index));
      const byDate=new Map();
      const overdue=[];
      for (const task of visible) {
        const dateKey=nextTaskDate(task,start,completed.checked);
        if (!dateKey) continue;
        if (dateKey<today&&task.repeat==='none'&&!task.done) overdue.push(task);
        if (!byDate.has(dateKey)) byDate.set(dateKey,[]);
        byDate.get(dateKey).push(task);
      }
      const showOverdue=dayKey(start)===today&&overdue.length;
      return `${showOverdue?column({key:'overdue',title:'Overdue',tasks:overdue,overdue:true,allowAdd:false}):''}${days.map(day=>{
        const key=dayKey(day);
        const suffix=key===today?' · Today':key===dayKey(shiftDay(now,1))?' · Tomorrow':` · ${day.toLocaleDateString([],{weekday:'short'})}`;
        return column({key,title:shortDay(day)+suffix,tasks:byDate.get(key)||[],day:key,scheduleTasks:visible});
      }).join('')}`;
    }
    const listed=visible.filter(task=>completed.checked||taskStatus(task,now)!=='done');
    const project=view==='project'&&state().projects.find(item=>item.id===selection);
    if (project) {
      const sections=project.sections||[];
      return column({key:'unsectioned',title:'Tasks',tasks:listed.filter(task=>!sections.some(section=>section.id===task.sectionId))})+
        sections.map(section=>column({key:section.id,title:section.name,tasks:listed.filter(task=>task.sectionId===section.id),sectionId:section.id})).join('');
    }
    return column({key:'general',title:view==='search'?'Results':view==='inbox'?'Inbox':'Tasks',tasks:listed,allowAdd:view==='inbox'});
  }

  function filtersMarkup() {
    const labels=[...new Set([...state().plannerLabels,...state().tasks.flatMap(task=>task.labels||[])])].sort((a,b)=>a.localeCompare(b));
    const row=(name,view,id,manage,mark)=>`<div class="planner-collection-row">${navItem(view,name,'',id,mark)}<button type="button" data-manage="${manage}" data-value="${escape(id)}" aria-label="Edit ${escape(name)}">⋯</button></div>`;
    const filters=state().plannerFilters;
    const archived=state().projects.filter(project=>project.archived);
    const add=(kind,label)=>`<button class="planner-group-action" type="button" data-manage="${kind}" aria-label="${label}" title="${label}">${icon('plus')}</button>`;
    return `<div class="planner-collection">
      <div class="work-view-presets">${Object.entries(workViewPresets).map(([key,preset])=>
        `<button type="button" data-pin-work-view="${key}">Pin ${preset.name}</button>`).join('')}</div>
      ${listGroup('filters','My filters',filters.map(item=>row(item.name,'filter',item.id,'filter',icon('filters'))).join('')||'<p class="planner-empty workspace-empty">Save a search to revisit it anytime.</p>',{action:add('filter','Add filter'),count:filters.length})}
      ${listGroup('labels','Labels',labels.map(label=>row(label,'label',label,'label',icon('label'))).join('')||'<p class="planner-empty workspace-empty">Create a label to organize related tasks.</p>',{action:add('label','Add label'),count:labels.length})}
      ${archived.length?listGroup('archived','Archived projects',archived.map(project=>row(project.name,'project',project.id,'project',icon('project'))).join('')):''}</div>`;
  }

  function reportProjectName(id) {
    if (id===null) return 'Unassigned focus';
    return id?state().projects.find(project=>project.id===id)?.name||'Former project':'Inbox';
  }

  function reportControl(key,label,options) {
    const choices=options.map(([value,name])=>`<option value="${escape(value)}" ${report[key]===value?'selected':''}>${escape(name)}</option>`).join('');
    return `<select id="planner-report-${key}" data-report-control="${key}" aria-label="${label}">${choices}</select>`;
  }

  function reportDate(key) {
    if (!key) return 'Date unavailable';
    const day=parseDay(key);
    const relative=key===dayKey()?' · Today':'';
    return `${shortDay(day)}${relative} · ${day.toLocaleDateString([],{weekday:'long'})}${day.getFullYear()!==new Date().getFullYear()?` · ${day.getFullYear()}`:''}`;
  }

  function reportActivity(events) {
    const groups=new Map();
    const existing=new Set(state().tasks.map(task=>task.id));
    for (const event of events) {
      if (!groups.has(event.day)) groups.set(event.day,[]);
      groups.get(event.day).push(event);
    }
    const verbs={task:'You completed',focus:'You focused on',skipped:'You skipped focus for'};
    const row=event=>{
      const title=escape(event.text);
      const task=existing.has(event.taskId)?`<button type="button" data-report-task="${escape(event.taskId)}">${title}</button>`:`<span>${title}</span>`;
      const time=event.at?new Date(event.at).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'';
      const details=[reportProjectName(event.projectId)];
      if (event.type==='focus') details.push(`${Math.round((event.ms||0)/6000)/10} min`);
      if (time) details.push(time);
      const mark={task:'check',focus:'reporting',skipped:'today'}[event.type];
      return `<li class="planner-activity-row" data-activity="${event.type}"><span class="planner-activity-icon">${icon(mark)}</span><div>${verbs[event.type]} ${task}</div><small>${escape(details.join(' · '))}</small></li>`;
    };
    return [...groups].map(([key,items])=>`<section class="planner-activity-group"><h3>${reportDate(key)} <small>${items.length}</small></h3><ul>${items.map(row).join('')}</ul></section>`).join('');
  }

  function reportStatistics(events) {
    const {total,days}=reportMetrics(events);
    const metricNames={ms:'Focus minutes',task:'Completed tasks',focus:'Completed focus sessions',skipped:'Skipped focus sessions'};
    const mins=ms=>Math.round(ms/6000)/10;
    const values=[[total.task,'Tasks completed'],[mins(total.ms),'Focus minutes'],[total.focus,'Focus sessions'],
      [total.skipped,'Sessions skipped'],[total.days,'Active days'],[total.focus?`${mins(total.average)} min`:'—','Average focus session'],
      [total.rate===null?'—':`${Math.round(total.rate*100)}%`,'Focus completion rate']];
    const peak=days.reduce((highest,day)=>Math.max(highest,day[report.metric]),1);
    const rows=days.map(day=>`<tr><th scope="row">${reportDate(day.day)}</th><td><div class="planner-report-bar"><span aria-hidden="true" style="--bar:${day[report.metric]/peak*100}%"></span><small>${report.metric==='ms'?mins(day.ms):day[report.metric]}</small></div></td></tr>`);
    return `<dl class="planner-report-stats">${values.map(([value,label])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
      <div class="planner-metric-heading"><h3>Daily activity</h3>${reportControl('metric','Daily metric',Object.entries(metricNames))}</div>
      ${days.length?`<table><thead><tr><th scope="col">Day</th><th scope="col">${metricNames[report.metric]}</th></tr></thead><tbody>${rows.join('')}</tbody></table>`:'<p class="planner-empty">No dated activity in this range.</p>'}`;
  }

  function selectedReportEvents(now=new Date()) {
    return reportEvents(state(),{...report,type:report.mode==='metrics'?'all':report.type},now);
  }
  function reportEstimates(){
    const rows=estimateAccuracy(state(),report);
    const taskIds=new Set(state().tasks.map(task=>task.id));
    const average=(ms,samples)=>Math.round(ms/samples/6000)/10;
    return `<section class="planner-estimates"><h3>Estimate accuracy</h3><p>Compares the estimate saved when you mark a task done with its logged, completed focus time. Recurring tasks count each completed occurrence separately.</p>
      ${rows.length?`<div class="planner-estimates-scroll"><table><thead><tr><th scope="col">Task</th><th scope="col">Avg. estimate</th><th scope="col">Avg. focus</th><th scope="col">Over estimate</th></tr></thead><tbody>
      ${rows.map(row=>`<tr><th scope="row">${taskIds.has(row.taskId)?`<button type="button" data-report-task="${escape(row.taskId)}">${escape(row.text)}</button>`:escape(row.text)}</th><td>${average(row.estimatedMs,row.samples)} min</td><td>${average(row.actualMs,row.samples)} min</td><td>${row.over}/${row.samples}${row.consistent?' <span class="planner-estimate-over">Consistently over</span>':''}</td></tr>`).join('')}
      </tbody></table></div>`:'<p class="planner-empty">Set a task estimate, finish a focus session with that task selected, then mark the task done to start comparing.</p>'}</section>`;
  }
  function reportCourseEstimates(){
    const rows=courseEstimateAccuracy(state(),report),minutes=ms=>Math.round(ms/6000)/10;
    const difference=ms=>ms===0?'0 min':
      `${minutes(Math.abs(ms))||'&lt;0.1'} min ${ms>0?'over':'under'}`;
    return `<section class="planner-estimates planner-course-estimates"><h3>Estimate accuracy by course</h3>
      <p>Each project is a course. Comparisons use completed tasks with a saved estimate and logged focus. Each completed occurrence of a repeating task counts separately.</p>
      ${rows.length?`<div class="planner-estimates-scroll"><table><thead><tr><th scope="col">Course</th><th scope="col">Difference</th>
      <th scope="col">Planned</th><th scope="col">Actual focus</th></tr></thead><tbody>
      ${rows.map(row=>{
        const tasks=`${row.samples} ${row.samples===1?'task':'tasks'}`;
        return `<tr><th scope="row">${escape(reportProjectName(row.projectId))}
          ${row.samples===1?'<small class="course-single-sample">Single sample</small>':''}</th>
          <td class="course-estimate-difference" ${row.differenceMs>0?'data-over-estimate':''}>
            <strong>${difference(row.differenceMs)} across ${tasks}</strong>
            <small>Avg. ${difference(row.averageDifferenceMs)} per completed task</small>
          </td><td>${minutes(row.estimatedMs)} min</td><td>${minutes(row.actualMs)} min</td></tr>`;
      }).join('')}
      </tbody></table></div>`:'<p class="planner-empty">No completed tasks with both an estimate and logged focus in this range.</p>'}</section>`;
  }

  function reportingMarkup() {
    const events=['accuracy','course-accuracy'].includes(report.mode)?[]:selectedReportEvents();
    return `<div class="planner-report"><div class="planner-report-controls">
      ${reportControl('mode','Report view',[['activity','Activity log'],['metrics','Metrics'],['accuracy','Estimate accuracy'],['course-accuracy','Estimate by course']])}
      ${reportControl('project','Report project',[['all','All projects'],['inbox','Inbox'],...state().projects.map(project=>[project.id,project.name]),['unassigned','Unassigned focus']])}
      ${report.mode==='activity'?reportControl('type','Activity type',[['all','All activity'],...Object.entries(activityLabels)]):''}
      ${reportControl('period','Date range',[['all','Any date'],['1','Today'],['7','Last 7 days'],['30','Last 30 days']])}
      ${report.mode==='course-accuracy'?reportControl('courseSort','Sort course estimates',[['total','Biggest total overrun'],['average','Biggest overrun per task'],['planned','Most planned time']]):''}
      </div>${report.mode==='course-accuracy'?reportCourseEstimates():report.mode==='accuracy'?reportEstimates():report.mode==='metrics'?reportStatistics(events):reportActivity(events)||'<p class="planner-empty">No matching activity yet.</p>'}</div>`;
  }

  function exportReport() {
    const now=new Date();
    const accuracy=report.mode==='accuracy';
    const course=report.mode==='course-accuracy';
    const kind=course?'course-estimates':accuracy?'estimates':'activity';
    const events=accuracy||course?[]:selectedReportEvents(now);
    const csv=course?courseEstimateCsv(courseEstimateAccuracy(state(),report,now),reportProjectName):
      accuracy?estimateCsv(estimateAccuracy(state(),report,now)):reportCsv(events,reportProjectName);
    const days=report.period!=='all'?[]:accuracy||course?estimateReportDays(state(),report,now):events.map(event=>event.day);
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url; link.download=reportExportFilename(kind,report.period,days,now);
    root.append(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  function monthMarkup(tasks) {
    const month=date.getMonth(), first=new Date(date.getFullYear(),month,1);
    const start=weekDays(first)[0], today=dayKey();
    const headings=weekDays(first).map(day=>`<div class="planner-month-weekday">${day.toLocaleDateString([],{weekday:'short'})}</div>`).join('');
    const events=shownEvents();
    const taskLinks=view==='calendar'?calendarTaskLinks(state().tasks,state().projects):null;
    const anchor=dayKey(date);
    const cells=Array.from({length:42},(_,index)=>{
      const day=shiftDay(start,index), key=dayKey(day);
      const allDay=view==='calendar'?calendarAllDayTasks(tasks,day,true):
        tasks.filter(task=>!taskScheduleOn(task,key).time&&nextTaskDate(task,day,true)===key&&(completed.checked||taskStatus(task,day)!=='done'));
      return `<section class="planner-month-cell${day.getMonth()!==month?' other-month':''}${view==='calendar'&&key===anchor?' calendar-month-selected':''}" data-board-day="${key}">
        <button type="button" data-month-day="${key}" aria-label="Open ${escape(day.toLocaleDateString([],{dateStyle:'full'}))}" ${key===today?'aria-current="date"':''}>${day.getDate()}</button>
        ${view==='calendar'?`<button type="button" class="calendar-month-create" data-calendar-all-day-create="${key}" aria-label="Add event on ${escape(day.toLocaleDateString([],{dateStyle:'full'}))}">+</button>`:''}
        ${view==='calendar'?(state().hiddenCalendars.includes('tasks')?'':monthRituals(day)):dailyRituals(key)}
        ${view==='calendar'?renewalMarkup(day):''}
        ${allDay.map(task=>{
          const links=taskLinks?.get(task.id),almost=taskAlmostFinished(task,key);
          return `<button type="button" class="planner-month-task${taskStatus(task,day)==='done'?' all-day-done':''}" data-month-task ${taskColorAttributes(taskDisplayColor(task,state().taskTypeCatalog))} ${task.optional?'data-optional':''} ${almost?'data-almost-finished':''} data-important="${taskPriority(task)===1}" aria-label="${escape(task.text)}${almost?', almost finished':''}${task.optional?', optional':''}${taskPriority(task)===1?', important':''}${links?.size?', linked work':''}" data-task="${escape(task.id)}" data-occurrence="${key}" title="${escape([task.text,almost?'Almost finished':'',task.optional?'Optional':'',...(links||[])].filter(Boolean).join(' · '))}">${links?.size?'<span class="calendar-linked-indicator" aria-hidden="true">↳</span>':''}${almostFinishedBadge(task,key,true)}<span data-calendar-task-title>${escape(task.text)}</span></button>`;
        }).join('')}
        ${allDayEvents(events,day).map(event=>`<button type="button" class="planner-month-event" ${eventAppearance(event)} data-calendar-event="${escape(event.id)}" data-event-day="${eventOccurrenceDay(event)}" title="${escape(event.title)}">${escape(event.title)}</button>`).join('')}
        ${calendarBlocks([],day,events).map(block=>{
          const event=block.event,occurrence=eventOccurrenceDay(event);
          const attendance=state().eventAttendance.find(item=>item.eventId===event.id&&item.day===occurrence)?.status;
          const status=attendance==='missed'?'missed-attendance':attendance==='early'?'ended-early':'';
          return `<button type="button" class="planner-month-event" ${event.tentative?'data-tentative':''} ${eventAppearance(event)}
            data-calendar-event="${escape(event.id)}" data-event-day="${occurrence}" ${attendance?`data-attendance-status="${attendance}"`:''}
            ${calendarCurrentAttributes(calendarCurrentRange(event,day),status)} title="${escape(event.title)} · ${calendarBlockTimeLabel(block)}">${timeLabel(block.start)} · ${event.tentative?'Tentative · ':''}${escape(event.title)}</button>`;
        }).join('')}
        ${timeStack(tasks,key,false,taskLinks)}</section>`;
    }).join('');
    return `<div class="planner-month-grid">${headings}${cells}</div>`;
  }

  function weeklyGoalsMarkup(week){
    const projects=state().projects.filter(project=>!project.archived);
    const metrics=[['focusMinutes','Focus','min'],['chapters','Reading','chapters']];
    return `<section class="weekly-project-goals"><h3>Weekly project goals</h3>
      ${projects.length?projects.map(project=>{
        const goals=metrics.filter(([key])=>project.weeklyGoals?.[key]);
        const progress=goals.length?weeklyProjectProgress(state(),project.id,week):{};
        return `<article><header><strong>${escape(project.name)}</strong>
          <button type="button" data-manage="weekly-goals" data-value="${escape(project.id)}" aria-label="Set weekly goals for ${escape(project.name)}">${goals.length?'Edit goals':'Set goals'}</button></header>
          ${goals.map(([key,label,unit])=>{
            const target=project.weeklyGoals[key],actual=progress[key];
            return `<div class="weekly-goal-meter"><span>${label} · ${actual}/${target} ${unit}${actual>=target?' · Reached':''}</span>
              <progress aria-label="${escape(project.name)} ${label.toLowerCase()} goal" max="${target}" value="${Math.min(actual,target)}"></progress></div>`;
          }).join('')}</article>`;
      }).join(''):'<p class="planner-empty">Add a project to set a weekly goal.</p>'}</section>`;
  }

  function dayCapacityMarkup(review){
    const modes=Object.entries(dayCapacityModes).map(([key,{label}])=>
      `<button type="button" data-workload-capacity="${key}" aria-pressed="${review.mode===key}">${label}</button>`).join('');
    const rows=(items,empty)=>items.length?`<ul>${items.map(({task,reason,minutes})=>`<li>
      <button type="button" data-capacity-task="${escape(task.id)}">${escape(task.text)}</button>
      <small>${[reason,minutes?`${minutes} min`:''].filter(Boolean).map(escape).join(' · ')}</small>
    </li>`).join('')}</ul>`:`<p>${empty}</p>`;
    const over=review.reserved-review.remaining;
    return `<section class="day-capacity-review" aria-labelledby="day-capacity-heading">
      <header><div><h2 id="day-capacity-heading">Today’s capacity</h2><p>${review.used} min focused · ${review.remaining} min left of ${review.capacity} min</p></div>
        <div class="capacity-modes" role="group" aria-label="Today’s capacity">${modes}</div></header>
      <p>${over>0?`Protected work is ${over} min above today’s remaining time.`:`${review.flexible} min available after protected work.`}</p>
      <div class="day-capacity-lists"><section><h3>Protected</h3>
        ${rows(review.protectedTasks,'No upcoming bookings or near deadlines.')}</section>
        <section><h3>Can defer</h3>
        ${rows(review.deferred,'Estimated flexible work fits today.')}</section>
      </div>
    </section>`;
  }

  const weeklyTimeKinds={intended:'Intended task',other:'Other work',unused:'Unused'};
  function reviewDuration(ms){
    if(!ms)return '0 min';
    const seconds=Math.floor(ms/1000),hours=Math.floor(seconds/3600),minutes=Math.floor(seconds/60)%60;
    return [hours?`${hours} h`:'',minutes?`${minutes} min`:'',seconds%60?`${seconds%60} sec`:''].filter(Boolean).join(' ')||'Under 1 sec';
  }
  const reviewClock=at=>new Date(at).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
  const reviewStamp=at=>`${shortDay(new Date(at))} · ${reviewClock(at)}`;
  function weeklyVisualDetail(){
    const selected=reviewVisualPoints.get(reviewVisualSelection);
    if(!selected)return '<p>Select a block, overrun, open gap, or milestone to see its details.</p>';
    const {kind,day,item,title}=selected;
    const stamp=day.day.toLocaleDateString([],{weekday:'long',month:'short',day:'numeric'});
    const range=kind==='milestone'?stamp:kind==='all-day'?`${stamp} · All day`:
      `${stamp} · ${timeLabel(item.start)} – ${timeLabel(item.end)}`;
    const sessions=kind==='milestone'||kind==='all-day'?[]:kind==='actual'?[item]:
      day.actual.filter(block=>block.start<item.end&&block.end>item.start);
    const groups=new Map();
    for(const block of sessions){
      const {session,segment}=block;
      if(!groups.has(session.id))groups.set(session.id,{session,blocks:[]});
      groups.get(session.id).blocks.push(block);
    }
    const ids=new Set(kind==='milestone'?item.taskIds:item.task?[item.task.id]:[]);
    for(const block of sessions)if(block.segment.taskId)ids.add(block.segment.taskId);
    const tasks=state().tasks.filter(task=>ids.has(task.id));
    return `<header><div><h4>${escape(title)}</h4><p>${escape(range)}</p></div>
      ${item.overrun?`<span class="weekly-visual-over">${milestoneTime(item.overrun)} past the planned block</span>`:''}</header>
      ${kind==='milestone'?`<p>Completed milestone${item.project?` · ${escape(item.project)}`:''}</p>`:kind==='all-day'?'':groups.size?
        `<ul class="weekly-visual-sessions">${[...groups.values()].map(({session,blocks})=>`<li>
          <div><strong>${escape([...new Set(blocks.map(block=>block.segment.title||'Focus session'))].join(', '))}</strong>
          <small>${blocks.map(block=>`${timeLabel(Math.max(item.start,block.start))}–${timeLabel(Math.min(item.end,block.end))}`).join(' · ')}
          ${session.estimated?' · Estimated time':''}</small></div>
          <button type="button" data-replay-session="${escape(session.id)}" aria-haspopup="dialog">Open replay</button></li>`).join('')}</ul>`:
        '<p>No focus sessions overlap this window.</p>'}
      ${tasks.length?`<div class="weekly-visual-task-links">${tasks.map(task=>`<button type="button" data-week-task="${escape(task.id)}" aria-haspopup="dialog">Open ${escape(task.text)}</button>`).join('')}</div>`:''}`;
  }
  function weeklyVisualMarkup(timeline){
    const {from,to,days}=timeline;
    const ticks=Array.from({length:Math.ceil((to-from)/120)},(_,index)=>from+index*120);
    const pos=minute=>(minute-from)/(to-from)*100;
    const taskTitles=new Map(state().tasks.map(task=>[task.id,task.text]));
    reviewVisualPoints=new Map();
    const button=(day,item,kind,index,title)=>{
      const key=`${day.key}:${kind}:${index}`;
      reviewVisualPoints.set(key,{kind,day,item,title});
      const span=item.end-item.start;
      const timing=kind==='milestone'?'Completed milestone':kind==='all-day'?'All day':`${timeLabel(item.start)} – ${timeLabel(item.end)}`;
      const style=Number.isFinite(span)?`style="--week-top:${pos(item.start)}%;--week-length:${pos(item.end)-pos(item.start)}%;--week-lane:${item.lane??0};--week-lanes:${item.lanes??1}"`:'';
      const label=[title,timing,item.overrun?`${milestoneTime(item.overrun)} over`:''].filter(Boolean).join(' · ');
      return `<button type="button" class="weekly-visual-${kind}" data-week-point="${key}" ${style}
        ${span<28?'data-week-compact':''} ${item.overrun?'data-week-overrun':''} title="${escape(label)}" aria-label="${escape(label)}"
        aria-controls="weekly-visual-detail" aria-pressed="${key===reviewVisualSelection}">
        <strong>${escape(title)}</strong>${item.overrun?`<small>+${milestoneTime(item.overrun)}</small>`:''}</button>`;
    };
    const columns=days.map(day=>{
      const date=day.day.toLocaleDateString([],{weekday:'short',day:'numeric'});
      return `<section class="weekly-visual-day" aria-label="${escape(date)}"><time datetime="${day.key}">${escape(date)}</time>
        <div class="weekly-visual-tracks">
          <div class="weekly-visual-lane">${day.gaps.map((item,index)=>button(day,item,'gap',index,`Open ${milestoneTime(item.end-item.start)}`)).join('')}
          ${day.planned.map((item,index)=>button(day,item,'planned',index,item.task?.text||item.event.title)).join('')}</div>
          <div class="weekly-visual-lane">${day.actual.map((item,index)=>button(day,item,'actual',index,item.segment.title||taskTitles.get(item.segment.taskId)||'Focus session')).join('')}</div>
        </div>
        <div class="weekly-visual-milestones">${day.allDay.map((item,index)=>button(day,item,'all-day',index,item.task?.text||item.event.title)).join('')}
        ${day.milestones.map((item,index)=>button(day,item,'milestone',index,item.title)).join('')}</div></section>`;
    });
    if(!reviewVisualPoints.has(reviewVisualSelection))reviewVisualSelection='';
    return `<section class="weekly-time weekly-visual" aria-labelledby="weekly-visual-title">
      <header><h3 id="weekly-visual-title">Week timeline</h3><div class="weekly-visual-key">
        <span data-week-key="planned">Planned</span><span data-week-key="actual">Actual focus</span>
        <span data-week-key="overrun">Overrun</span><span data-week-key="gap">Open gap</span><span data-week-key="milestone">Completed milestone</span>
      </div></header>
      <div class="weekly-visual-scroll" role="region" aria-label="Seven-day timeline" tabindex="0">
        <div class="weekly-visual-grid" style="--week-grid-step:${120/(to-from)*100}%">
          <div class="weekly-visual-clock" aria-hidden="true"><div>${ticks.map(at=>`<span style="top:${pos(at)}%">${timeLabel(at)}</span>`).join('')}</div></div>
          ${columns.join('')}</div></div>
      <section id="weekly-visual-detail" aria-label="Timeline details" tabindex="-1">${weeklyVisualDetail()}</section>
    </section>`;
  }

  function weeklyTimeMarkup(plan){
    if(!plan.planned)return '<section class="weekly-time"><h3>Where planned time went</h3><p>No elapsed timed task blocks this week.</p></section>';
    const selected=reviewTimeKind;
    const kinds=Object.entries(weeklyTimeKinds);
    const cells=kinds.map(([kind,label])=>`<button type="button" data-review-time-kind="${kind}" aria-expanded="${selected===kind}" aria-controls="weekly-time-detail">
      <span><i class="weekly-time-dot" aria-hidden="true"></i>${label}</span><strong>${reviewDuration(plan.totals[kind])}</strong></button>`).join('');
    const bar=kinds.map(([kind])=>plan.totals[kind]?`<span data-time-band="${kind}" style="flex-grow:${plan.totals[kind]}"></span>`:'').join('');
    const rows=selected==='unused'?plan.unused.map(({from,to,ms,planned})=>`<li><div><strong>${escape(planned.join(', '))}</strong>
      <small>${escape(reviewStamp(from))} – ${escape(dayKey(new Date(from))===dayKey(new Date(to))?reviewClock(to):reviewStamp(to))}</small></div>
      <span>${reviewDuration(ms)}</span></li>`):selected?plan[selected].map(row=>`<li><div>
      <button type="button" data-replay-session="${escape(row.id)}" aria-haspopup="dialog">${escape(row.actual.join(', '))}</button>
      <small>${escape(reviewStamp(row.from))} · Planned ${escape(row.planned.join(', '))}${row.estimated?' · Estimated':''}</small></div>
      <span>${reviewDuration(row.ms)}</span></li>`):[];
    return `<section class="weekly-time" aria-labelledby="weekly-time-title">
      <header><h3 id="weekly-time-title">Where planned time went</h3><span>${reviewDuration(plan.planned)} elapsed</span></header>
      <div class="weekly-time-bar" aria-hidden="true">${bar}</div>
      <div class="weekly-time-breakdown">${cells}</div>
      <section id="weekly-time-detail" ${selected?'':'hidden'}>
        ${selected?`<h4>${weeklyTimeKinds[selected]} ${selected==='unused'?'windows':'sessions'}</h4>
        ${rows.length?`<ul>${rows.join('')}</ul>`:'<p>No entries in this category.</p>'}`:''}
      </section>
      <p>Uses elapsed time in saved Calendar blocks. Unused means no focus was logged in that window.</p>
    </section>`;
  }

  function weeklyOverrunMarkup(report){
    const date=key=>parseDay(key).toLocaleDateString(undefined,{dateStyle:'medium'});
    const stamp=`Completions from ${date(report.first)} to ${date(report.last)}`;
    const labels={...overrunReasons,unclassified:'Unclassified'};
    const openTypes=new Set([...content.querySelectorAll('[data-overrun-type][open]')].map(item=>item.dataset.overrunType));
    const rows=report.groups.map(group=>{
      const patterns=[
        group.typicalFocusOver?'Focus often runs over excluding recorded setup':group.focusOver?`Focus over estimate on ${group.focusOver}`:'',
        group.pauseOnly?`Over only with pauses on ${group.pauseOnly}`:'',
        group.setup?`Setup recorded on ${group.setup}`:'',
        group.interrupt?`Interruptions noted on ${group.interrupt}`:'',
        group.paused?`Pauses on ${group.paused}`:''
      ].filter(Boolean);
      function caseMarkup(sample){
        const {event}=sample;
        const notes=[
          sample.setupFocus?`${reviewDuration(sample.setupFocus)} setup focus`:'',
          sample.setupPause?`${reviewDuration(sample.setupPause)} paused for setup`:'',
          sample.interrupt?`${reviewDuration(sample.interrupt)} in noted interruptions`:''
        ].filter(Boolean);
        const links=sample.sessions.map((id,index)=>`<button type="button" data-replay-session="${escape(id)}" aria-haspopup="dialog"
          aria-label="Open replay ${index+1} for ${escape(event.text)}">${sample.sessions.length===1?'Open replay':`Replay ${index+1}`}</button>`).join('');
        return `<li><div class="weekly-overrun-case-title"><strong>${escape(event.text)}</strong>
          <span>${escape(date(dayKey(new Date(event.at))))} · ${reviewDuration(sample.elapsedOver)} over</span></div>
          <p>${reviewDuration(sample.estimate)} estimated · ${reviewDuration(sample.focus)} focused · ${reviewDuration(sample.paused)} paused</p>
          ${notes.length?`<p>${notes.join(' · ')}</p>`:''}
          <div class="weekly-overrun-actions"><label>Reason
            <select aria-label="Overrun reason for ${escape(event.text)} on ${escape(date(dayKey(new Date(event.at))))}"
              data-overrun-completion="${escape(event.id)}" data-completed-at="${event.at}">
              ${[['',labels.unclassified],...Object.entries(overrunReasons)].map(([id,label])=>
                `<option value="${id}" ${(event.overrunReason||'')===id?'selected':''}>${label}</option>`).join('')}
            </select></label><div class="weekly-overrun-links">${links}</div></div></li>`;
      }
      const cases=Object.entries(labels).map(([kind,label])=>{
        const matching=group.cases.filter(sample=>sample.reason===kind);
        return matching.length?`<section class="weekly-overrun-reason" data-overrun-reason="${kind}">
          <h4>${label} <small>${matching.length}</small></h4>
          <ul class="weekly-overrun-cases">${matching.map(caseMarkup).join('')}</ul></section>`:'';
      }).join('');
      return `<details class="weekly-overrun-type" data-overrun-type="${escape(group.key)}" ${openTypes.has(group.key)?'open':''}><summary><strong>${escape(group.label)}</strong>
        <span>${group.cases.length} of ${group.samples} over</span></summary>
        <ul class="weekly-overrun-patterns" aria-label="Patterns">${patterns.map(pattern=>`<li>${pattern}</li>`).join('')}</ul>
        ${cases}</details>`;
    }).join('');
    return `<section class="weekly-time weekly-overruns" aria-labelledby="weekly-overruns-title">
      <header><h3 id="weekly-overruns-title">Overrun patterns</h3><span>${escape(stamp)}</span></header>
      ${rows?`<dl class="weekly-overrun-summary">${Object.entries(labels).map(([kind,label])=>`<div><dt>${label}</dt><dd>${report.reasons[kind]}</dd></div>`).join('')}</dl>`:''}
      ${rows||`<p>${report.samples?'No measured task completions ran at least a minute over.':'Finish a task with an estimate and logged focus to build a comparison.'}</p>`}
      ${rows?'<p>Scope changes stay in your time history. Estimate suggestions, accuracy reports, and deadline forecasts leave those completions out.</p>':''}</section>`;
  }

  function pendingDecisionChangesMarkup(saved,result){
    const changes=weeklyDecisionChanges(saved,result);
    if(!changes.length)return '';
    const booking=slot=>slot?`${deferredPosition(slot)} · ${slot.minutes} min`:'No booking';
    return `<section class="weekly-decision-changes" aria-label="Changes since saving">
      <h4>Changed since you saved</h4><ul>${changes.map(item=>`<li><strong>${escape(item.label)}</strong>
        ${item.day?`<span> · ${plainDate(item.day)}</span>`:''}
        ${item.detail?`<span> · ${escape(item.detail)}</span>`:''}
        ${Object.hasOwn(item,'before')?`<small>${escape(booking(item.before))} → ${escape(booking(item.after))}</small>`:''}</li>`).join('')}</ul></section>`;
  }

  function pendingDecisionRepairMarkup(decision,result){
    if(!decision||decision.kind==='split'||!result.error&&!result.warnings.length)return '';
    const alternate=repairWeeklyDecision(state(),decision,result);
    if(!alternate)return decision.kind==='fix'?'<p>No opening fits in the week around the proposed date or the next eligible date.</p>':
      '<p>No workable start time was found for the recurring preview.</p>';
    const time=alternate.kind==='fix'?alternate.time:alternate.change==='time'?alternate.value:alternate.startTime;
    return `<div class="weekly-decision-repair"><div><strong>Nearest workable option</strong>
      <p>${plainDate(alternate.day||alternate.from)}${time?` · ${scheduledTime(time)}`:''}${alternate.kind==='series'?' · Applies to the recurring preview':''}</p></div>
      <button type="button" data-use-week-repair>Use this option</button></div>`;
  }

  function pendingDecisionDetails(decision,result){
    const {error,preview,warnings,gap,signature}=result;
    if(error)return `<p><strong>Needs attention</strong> · ${escape(error)}</p>${pendingDecisionRepairMarkup(decision,result)}`;
    const changed=decision.signature!==signature;
    const untimed=decision.kind==='series'&&preview.plan.fields?.includes('estimate');
    const status=warnings.length?'Needs attention':untimed?'Ready to apply':changed?'Still fits · Preview updated':'Still fits';
    const detail=decision.kind==='series'?weeklyEditPreviewMarkup(preview):
      decision.kind==='fix'?`${preview.source?`<p>Current booking · ${escape(deferredPosition(preview.source.slot))}</p>`:''}${deferredSlotMarkup(preview)}`:
      gap?`<p>First open slot · ${plainDate(gap.date)} at ${timeLabel(gap.start)}. The step stays unbooked until you schedule it.</p>`:
        `<p>${escape(warnings[0])} You can still create the step as an unbooked task.</p>`;
    return `<p><strong>${status}</strong>${untimed?' · This estimate updates an untimed task.':''}</p>${detail}${pendingDecisionRepairMarkup(decision,result)}`;
  }

  function pendingDecisionMarkup(now){
    const saved=state().weeklyDecision;
    if(!saved)return '';
    const result=reviewWeeklyDecision(state(),saved,now);
    weeklyDecisionSignature=result.signature;
    const estimate=saved.kind==='series'&&saved.change==='estimate';
    const label=saved.kind==='split'?'Task split':estimate?'Estimate change':'Reschedule';
    return `<section class="weekly-time weekly-pending" aria-labelledby="weekly-pending-title">
      <header><div><h3 id="weekly-pending-title" tabindex="-1">Pending decision</h3>
        <p>${label} · ${escape(saved.title)} · Review week of ${plainDate(saved.week)}</p></div>
        <button type="button" data-discard-week-decision>Discard draft</button></header>
      ${pendingDecisionChangesMarkup(saved,result)}
      <form id="weekly-pending-form" data-event-id="${escape(saved.eventId||'')}">
        ${saved.kind==='series'?`<label>First affected date<input name="from" type="date" value="${saved.from}" required></label>
          <label>${estimate?'Focus estimate (min)':'Start time'}
          <input name="value" ${estimate?'type="number" min="1" max="1440"':'type="time"'} value="${saved.value}" required></label>
          ${estimate&&!result.preview?.plan.fields?.includes('estimate')?`<label>New start time (optional)<input name="startTime" type="time" value="${saved.startTime||''}"></label>`:''}`:
          saved.kind==='fix'?`<label>Date<input name="day" type="date" value="${saved.day}" required></label>
            <label>Start<input name="time" type="time" value="${saved.time}" required></label>
            <label>Duration (min)<input name="minutes" type="number" min="1" max="1440" value="${saved.minutes}" required></label>`:
            `<label>First step<input name="step" maxlength="160" value="${escape(saved.step)}" required></label>
              <label>Estimate (min)<input name="minutes" type="number" min="1" max="1440" value="${saved.minutes}" required></label>`}
        <div data-pending-week-preview aria-live="polite">${pendingDecisionDetails(saved,result)}</div>
        <p data-pending-week-error role="alert" hidden></p>
        <div class="weekly-deferred-actions"><button type="submit" value="apply" class="planner-primary" ${result.error?'disabled':''}>Apply decision</button>
          <button type="submit" value="save" ${result.error?'disabled':''}>Save draft changes</button></div>
      </form></section>`;
  }

  function readPendingDecision(form){
    const saved=state().weeklyDecision;
    if(!saved)return null;
    const {value,day,time,minutes,step,from,startTime}=form.elements;
    return loadWeeklyDecision({...saved,
      ...(saved.kind==='series'?{from:from.value,eventId:form.dataset.eventId,startTime:startTime?.value,
        value:saved.change==='estimate'?value.valueAsNumber:value.value}:
        saved.kind==='fix'?{day:day.value,time:time.value,minutes:minutes.valueAsNumber}:
          {step:step.value.trim(),minutes:minutes.valueAsNumber})});
  }

  function updatePendingPreview(form,decision){
    const result=decision?reviewWeeklyDecision(state(),decision):{error:'Complete the draft fields to check the decision.'};
    weeklyDecisionSignature=result.signature;
    form.querySelector('[data-pending-week-preview]').innerHTML=pendingDecisionDetails(decision,result);
    form.querySelector('[data-pending-week-error]').hidden=true;
    for(const button of form.querySelectorAll('[type="submit"]'))button.disabled=Boolean(result.error);
  }

  function savePendingDecision(draft,fail){
    const decision=loadWeeklyDecision({week:dayKey(weekDays(reviewWeek)[0]),...draft});
    if(!decision)return fail('Complete the proposal before saving it.');
    const result=reviewWeeklyDecision(state(),decision);
    if(result.error)return fail(result.error);
    const previous=state().weeklyDecision;
    state().weeklyDecision={...decision,signature:result.signature};
    if(!commit()){state().weeklyDecision=previous;renderContent();return;}
    weeklyEditSelection='';deferredEdit=null;renderContent();$('#weekly-pending-title')?.focus();
    notify('Decision saved for later.');
  }


  const trialValue=(kind,value)=>kind==='estimate'?value+' min focus':scheduledTime(value);
  const trialTime=at=>at===null?'Untimed':new Date(at).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
  const trialPreviewKey=preview=>preview?JSON.stringify([preview.target.key,preview.kind,preview.value,
    preview.rows.map(({day,start,end,before,beforeEnd,estimate,conflicts})=>[day,start,end,before,beforeEnd,estimate,conflicts])]):'';
  const keepTrialKey=preview=>preview?JSON.stringify([preview.already,preview.from,preview.suggestion,preview.rows]):'';

  function trialSampleMarkup(row,kind,plan){
    if(!row)return 'No activity recorded';
    const details=[row.status];
    if(row.start!==null)details.push('started '+trialTime(row.start));
    if(row.elapsed!==null)details.push(milestoneTime(Math.round(row.elapsed/60000))+' recorded');
    if(kind==='estimate'&&row.estimate)details.push(row.estimate+' min estimated');
    if(kind==='time'&&row.start!==null&&plan?.start!=null){
      const delta=Math.round((row.start-plan.start)/60000);
      details.push(delta?Math.abs(delta)+' min '+(delta>0?'late':'early'):'On time');
    }
    return escape(details.join(' · '));
  }

  function trialResultsMarkup(trial){
    const {rows,ready}=weeklyTrialResults(state(),trial);
    const active=trial.status==='active';
    const keep=active&&ready?keepWeeklyTrialPreview(state(),trial):null;
    if(active)weeklyTrialKeepKeys.set(trial.id,keepTrialKey(keep));
    const conflicts=keep?.rows?.flatMap(row=>row.conflicts.map(name=>plainDate(row.day)+' · '+name))||[];
    return `<article class="weekly-trial-result">
      <header><h4>${escape(trial.title)}</h4><span>${active?(ready?'Ready to review':'In progress'):trial.status==='kept'?'Change kept':'Usual schedule kept'}</span></header>
      <p>${trial.kind==='estimate'?'Trial estimate':'Trial start'} · ${escape(trialValue(trial.kind,trial.value))}</p>
      <div class="weekly-trial-comparison">
        <section><h5>Earlier activity <span>· ${trial.baseline.length} / 2</span></h5>
          ${trial.baseline.length?`<ul>${trial.baseline.map(result=>`<li><div><strong>${plainDate(result.day)}</strong>
            <small>${trialSampleMarkup(result,trial.kind)}</small></div></li>`).join('')}</ul>`:'<p>No comparable activity was recorded before the trial.</p>'}</section>
        <section><h5>Trial occurrences <span>· ${rows.filter(row=>row.result).length} / 2 recorded</span></h5>
          <ul>${rows.map(row=>`<li><div><strong>${plainDate(row.day)} · ${trialTime(row.start)}</strong>
            <small>${row.result?trialSampleMarkup(row.result,trial.kind,row):row.ended?'No activity recorded':'Waiting for this occurrence'}</small></div></li>`).join('')}</ul></section>
      </div>
      ${active&&ready?`<form data-finish-weekly-trial="${escape(trial.id)}">
        ${keep?`<p>${keep.already?'The series already uses this change':'Keep applies from '+plainDate(keep.suggestion.from)}. The two trial dates stay in your history.</p>`:
          '<p>There’s no upcoming occurrence where this change can be kept.</p>'}
        ${keep?.rows?.some(row=>row.changed)?`<details><summary>See upcoming bookings</summary>
          <ul>${keep.rows.filter(row=>row.changed).map(row=>`<li><div><strong>${plainDate(row.day)}</strong>
            <small>${trialTime(+row.before.start)} · ${row.before.minutes} min → ${trialTime(+row.after.start)} · ${row.after.minutes} min</small>
          </div></li>`).join('')}</ul></details>`:''}
        ${conflicts.length?`<p>${escape(conflicts.join(' · '))}</p><label><input type="checkbox" name="allowOverlap"> Keep despite these conflicts</label>`:''}
        <p role="alert" data-trial-error hidden></p>
        <div class="planner-filter-actions"><button type="submit" value="usual">Return to usual schedule</button>
          ${keep?'<button type="submit" value="kept" class="planner-primary">Keep change</button>':''}</div>
      </form>`:''}
    </article>`;
  }

  function weeklyTrialsMarkup(){
    weeklyTrialKeepKeys.clear();
    const trials=state().weeklyTrials;
    const active=trials.filter(trial=>trial.status==='active');
    const resolved=trials.filter(trial=>trial.status!=='active').slice(-5).reverse();
    const options=weeklyTrialTargets(state());
    const open=Boolean($('#weekly-trial-create[open]')),past=Boolean($('#weekly-trial-past[open]'));
    weeklyTrialSeen='';
    return `<section class="weekly-time weekly-next-edits weekly-trials" aria-labelledby="weekly-trials-title">
      <h3 id="weekly-trials-title" tabindex="-1">Two-occurrence trials</h3>
      <p>Try an estimate or start time twice. Later bookings keep their usual schedule until you choose to keep the change.</p>
      ${active.map(trialResultsMarkup).join('')}
      ${options.length?`<details id="weekly-trial-create" ${open?'open':''}><summary>Start a trial</summary>
        <form id="weekly-trial-form">
          <div class="weekly-trial-fields">
            <label>Repeating item <select name="target" required><option value="">Choose an item</option>
              ${options.map(item=>`<option value="${escape(item.key)}">${escape(item.title)} · ${item.type==='task'?'Task':'Event'}</option>`).join('')}</select></label>
            <label>Change <select name="kind"><option value="estimate">Focus estimate</option><option value="time">Start time</option></select></label>
            <label><span data-trial-value-label>Focus estimate (min)</span><input name="value" type="number" min="1" max="1440" required></label>
          </div>
          <div data-trial-preview aria-live="polite"></div>
          <p data-trial-error role="alert" hidden></p>
          <button class="planner-primary" type="submit" disabled>Book two occurrences</button>
        </form>
      </details>`:'<p>No other repeating tasks or editable timed events are available for a trial.</p>'}
      ${resolved.length?`<details id="weekly-trial-past" ${past?'open':''}><summary>Recent past trials</summary>${resolved.map(trialResultsMarkup).join('')}</details>`:''}
    </section>`;
  }

  function currentTrial(form){
    const {target,kind,value}=form.elements;
    const choice=weeklyTrialTargets(state()).find(item=>item.key===target.value);
    return previewWeeklyTrial(state(),choice,kind.value,kind.value==='time'?value.value:value.valueAsNumber);
  }

  function updateTrialDraft(form,field){
    const {target,kind,value}=form.elements;
    const isEvent=weeklyTrialTargets(state()).find(item=>item.key===target.value)?.type==='event';
    kind.options[0].disabled=isEvent;
    if(isEvent)kind.value='time';
    const time=kind.value==='time';
    if(field==='kind'||value.type!==(time?'time':'number'))value.value='';
    value.type=time?'time':'number';
    form.querySelector('[data-trial-value-label]').textContent=time?'Start time':'Focus estimate (min)';
    const preview=currentTrial(form);
    weeklyTrialSeen=trialPreviewKey(preview);
    form.querySelector('[data-trial-preview]').innerHTML=preview?`<ul>${preview.rows.map(row=>`<li><div><strong>${plainDate(row.day)}</strong>
      <small>${preview.kind==='estimate'?`${row.estimate?row.estimate+' min':'No saved estimate'} → ${preview.value} min focus
        ${row.start===null?'':` · booked until ${trialTime(row.beforeEnd)} → ${trialTime(row.end)}`}`:
        `${trialTime(row.before)} → ${trialTime(row.start)}`}</small>
      ${row.conflicts.length?`<small>${escape(row.conflicts.join(', '))}</small>`:''}</div></li>`).join('')}</ul>
      ${preview.rows.some(row=>row.conflicts.length)?'<label><input type="checkbox" name="allowOverlap"> Book despite these conflicts</label>':''}`:
      target.value&&value.value?'<p>Choose a different value and an item with two upcoming occurrences available. Saved exceptions and pinned bookings are left in place.</p>':'';
    form.querySelector('[type=submit]').disabled=!preview;
    form.querySelector('[data-trial-error]').hidden=true;
  }

  function finishTrialForm(form,outcome){
    const fail=message=>{const error=form.querySelector('[data-trial-error]');error.hidden=false;error.textContent=message;};
    const current=state(),previous=current.weeklyTrials;
    const trial=previous.find(item=>item.id===form.dataset.finishWeeklyTrial&&item.status==='active');
    if(!trial||!weeklyTrialResults(current,trial).ready)return fail('Review both trial dates before deciding.');
    let undo;
    if(outcome==='kept'){
      const preview=keepWeeklyTrialPreview(current,trial);
      if(!preview||keepTrialKey(preview)!==weeklyTrialKeepKeys.get(trial.id)){
        renderContent();
        $('#weekly-trials-title')?.focus();
        return notify('The schedule changed. Review the current trial before keeping it.');
      }
      if(preview.rows?.some(row=>row.conflicts.length)&&!form.elements.allowOverlap?.checked)
        return fail('Confirm the listed conflicts to keep this change.');
      if(!preview.already)undo=applyWeeklyEdit(current,preview);
    }
    current.weeklyTrials=previous.map(item=>item===trial?{...trial,status:outcome}:item);
    if(!commit()){undo?.(current);current.weeklyTrials=previous;renderContent();return;}
    renderContent();$('#weekly-trials-title')?.focus();
    notify(outcome==='kept'?'Change kept for future occurrences.':'Upcoming bookings are back on their usual schedule.');
  }

  function weeklyNextEditsMarkup(choices){
    weeklyEditChoices=new Map(choices.map(item=>[item.key,item]));
    const selected=weeklyEditChoices.get(weeklyEditSelection),seen=selected&&previewWeeklyEdit(state(),selected,selected.proposed);
    weeklyEditBaseline=seen?weeklyEditSignature(seen):null;
    return `<section class="weekly-time weekly-next-edits" aria-labelledby="weekly-next-edits-title">
      <h3 id="weekly-next-edits-title" tabindex="-1">Next week’s edits</h3>
      ${choices.length?`<ul>${choices.map(item=>`<li><div><strong>${escape(item.title)}</strong><small>
        ${item.samples} ${item.kind==='estimate'?'measured overruns':'moved occurrences'} ·
        ${item.kind==='estimate'?`${item.before} → ${item.proposed} min estimated`:`${timeLabel(timeMinutes(item.before))} → ${timeLabel(timeMinutes(item.proposed))}`}
      </small></div><button type="button" data-week-edit="${escape(item.key)}" aria-expanded="${item.key===weeklyEditSelection}">Preview ${item.kind==='estimate'?'estimate':'time'}</button></li>`).join('')}</ul>`:
      '<p>No recurring task or editable event has enough repeated overruns or moves to suggest a change.</p>'}
      ${selected?`<form id="weekly-next-edit-form">
        <h4>${escape(selected.title)}</h4>
        <label>${selected.kind==='estimate'?'<span>Focus estimate (min)</span>':'<span>Start time</span>'}
          <input name="value" ${selected.kind==='estimate'?`type="number" min="1" max="${seen?.plan.fields.includes('estimate')?1440:1200}"`:'type="time"'} value="${selected.proposed}" required>
        </label>
        <div data-week-edit-preview aria-live="polite">${weeklyEditPreviewMarkup(seen)}</div>
        <p data-week-edit-error role="alert" hidden></p>
        <div class="planner-filter-actions"><button type="button" data-cancel-week-edit>Cancel</button>
          <button type="submit" class="planner-primary" ${seen?'':'disabled'}>Apply to future occurrences</button>
          <button type="submit" value="later">${state().weeklyDecision?'Replace saved decision':'Save for later'}</button></div>
      </form>`:''}
    </section>`;
  }
  function weeklyEditPreviewMarkup(preview){
    if(!preview)return '<p>Enter a different valid estimate or start time.</p>';
    const {suggestion,rows,plan}=preview;
    const label=slot=>slot?`${timeLabel(new Date(slot.start).getHours()*60+new Date(slot.start).getMinutes())} · ${slot.minutes} min`:'Untimed';
    const conflicts=rows.some(row=>row.conflicts.length);
    return `<p>Starts ${plainDate(suggestion.from)}${plan.until?` and runs until the saved schedule change on ${plainDate(plan.until)}`:''}.
      Past occurrences and saved exceptions keep their times.</p>
      ${plan.fields?.includes('estimate')?`<p>Future estimate · ${suggestion.before} → ${preview.value} min</p>`:
        `<ul>${rows.map(row=>`<li><div><strong>${plainDate(row.day)}</strong>
          <small>${escape(label(row.before))} → ${escape(label(row.after))}${row.changed?'':' · Kept in place'}</small>
          ${row.conflicts.length?`<small>Conflicts · ${escape(row.conflicts.join(', '))}</small>`:''}</div></li>`).join('')}</ul>`}
      ${conflicts?'<label><input type="checkbox" name="allowOverlap"> Apply despite the listed conflicts</label>':''}`;
  }
  function weeklyEditSignature(preview){
    return JSON.stringify([preview.suggestion.from,preview.value,preview.source,preview.rows]);
  }
  function currentWeeklyEdit(form,choice=weeklyEditChoices.get(weeklyEditSelection)){
    const field=form.elements.value;
    return field.validity.valid&&previewWeeklyEdit(state(),choice,choice?.kind==='estimate'?field.valueAsNumber:field.value);
  }
  function updateWeeklyEditPreview(form,preview=currentWeeklyEdit(form)){
    weeklyEditBaseline=preview?weeklyEditSignature(preview):null;
    form.querySelector('[data-week-edit-preview]').innerHTML=weeklyEditPreviewMarkup(preview);
    form.querySelector('[type=submit]').disabled=!preview;
    form.querySelector('[data-week-edit-error]').hidden=true;
  }

  function deferredPosition(slot){
    const start=new Date(slot.start);
    return `${shortDay(start)}${slot.allDay?' · All day':` · ${timeLabel(start.getHours()*60+start.getMinutes())}`}`;
  }

  function moveHistoryDetail(move){
    const when=new Date(move.at);
    return `<small>${shortDay(when)}${move.dateOnly?'':` · ${when.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}`}</small>
      ${move.legs.map(({before,after})=>`<span>${escape(deferredPosition(before))} → ${escape(deferredPosition(after))}</span>`).join('')}
      ${move.reason?`<span class="weekly-move-reason">Reason · ${escape(move.reason)}</span>`:''}`;
  }

  function weeklyMoveHistoryMarkup(moves){
    const expanded=Boolean(content.querySelector('#weekly-more-moves[open]'));
    const rows=items=>`<ol>${items.map(move=>`<li><strong>${escape(move.title)}</strong>${moveHistoryDetail(move)}</li>`).join('')}</ol>`;
    return `<section class="weekly-time weekly-move-history" aria-labelledby="weekly-move-history-title">
      <h3 id="weekly-move-history-title">Calendar move history</h3>
      ${moves.length?rows(moves.slice(0,5)):'<p>No Calendar moves recorded this week.</p>'}
      ${moves.length>5?`<details id="weekly-more-moves" ${expanded?'open':''}><summary>${moves.length-5} earlier moves</summary>${rows(moves.slice(5))}</details>`:''}
    </section>`;
  }

  function weeklyMissedDeadlineMarkup(rows){
    const expanded=new Set([...content.querySelectorAll('[data-missed-deadline][open]')].map(item=>item.dataset.missedDeadline));
    return `<section class="weekly-time weekly-missed-deadlines" aria-labelledby="weekly-missed-deadlines-title">
      <h3 id="weekly-missed-deadlines-title">Missed deadlines</h3>
      ${rows.length?rows.map(({task,estimate,booked,focus,moves,bookings,cutoff,recorded,completedDay,completedAt})=>{
        const id=escape(task.id),pushed=moves.filter(move=>move.legs.some(({before,after})=>(before.end??before.start)<=cutoff&&(after.end??after.start)>cutoff)).length;
        const evidence=[
          pushed?`${pushed} ${pushed===1?'move pushed work':'moves pushed work'} past the deadline.`:'',
          !booked?'No timed work was booked before the deadline.':estimate&&booked<estimate?'Booked time fell short of the estimate.':'',
          estimate&&focus>=estimate?'Logged focus reached the estimate.':''
        ].filter(Boolean).join(' ');
        return `<details data-missed-deadline="${id}" ${expanded.has(task.id)?'open':''}>
          <summary><strong>${escape(task.text)}</strong><small>Due ${plainDate(task.deadline)}${taskDeadlineTime(task)?` at ${timeLabel(timeMinutes(task.deadlineTime))}`:''} · ${completedDay?`Completed ${plainDate(completedDay)}${taskDeadlineTime(task)&&completedAt?` at ${new Date(completedAt).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}`:''}`:'Still open'}</small></summary>
          <dl class="weekly-deadline-totals">
            <div><dt>Estimate</dt><dd>${estimate===null?'None saved':reviewDuration(estimate)}</dd></div>
            <div><dt>Booked before deadline</dt><dd>${reviewDuration(booked)}</dd></div>
            <div><dt>Focus before deadline</dt><dd>${reviewDuration(focus)}</dd></div>
          </dl>
          ${evidence?`<p>${evidence}</p>`:''}
          ${recorded?'':'<p>Booked time uses the current Calendar.</p>'}
          ${bookings.length?`<h4>Bookings at the deadline</h4><ul>${bookings.map(slot=>
            `<li>${escape(deferredPosition(slot))} · ${reviewDuration(Math.max(0,Math.min(+slot.end,cutoff)-slot.start))} before deadline${+slot.end>cutoff?' · Ends after deadline':''}</li>`).join('')}</ul>`:''}
          <h4>Moves before the deadline</h4>
          ${moves.length?`<ol>${moves.map(move=>`<li>${moveHistoryDetail(move)}</li>`).join('')}</ol>`:'<p>No moves recorded before the deadline.</p>'}
          <button type="button" class="planner-primary" data-week-task="${id}" aria-haspopup="dialog">Open task</button>
        </details>`;
      }).join(''):'<p>No missed deadlines in the selected week.</p>'}
    </section>`;
  }

  function weeklyDeferredMarkup(tasks,moves){
    const model=state(),now=new Date(),byId=new Map(tasks.map(task=>[task.id,task]));
    const rows=taskMovesInReviewWeek(model,reviewWeek,now,moves).filter(({id})=>byId.has(id));
    const expanded=new Set([...content.querySelectorAll('[data-deferred-trail][open]')].map(item=>item.dataset.deferredTrail));
    return `<section class="weekly-time weekly-deferred" aria-labelledby="weekly-deferred-title">
      <h3 id="weekly-deferred-title" tabindex="-1">Repeatedly moved tasks</h3>
      ${rows.length?`<ul>${rows.map(({id,moves})=>{
        const task=byId.get(id),latest=moves.at(-1).legs,upcoming=nextDeferredBooking(model,task,now);
        const key=escape(id),action=(name,label)=>`<button type="button" data-week-deferred-action="${name}">${label}</button>`;
        return `<li data-week-deferred-id="${key}">
          <header><button type="button" data-week-task="${key}">${escape(task.text)}</button><small>${moves.length} moves${task.optional?' · Optional':''}</small></header>
          <p>Last moved to <strong>${escape(deferredPosition(latest[0].after))}</strong>${latest.length>1?` and ${latest.length-1} more ${latest.length===2?'slot':'slots'}`:''}</p>
          ${upcoming?`<p>Next booking · ${escape(deferredPosition(upcoming.slot))}${upcoming.slot.pinned?' · Fixed':''}</p>`:''}
          <details data-deferred-trail="${key}" ${expanded.has(id)?'open':''}><summary>Move history</summary>
            <ol>${[...moves].reverse().map(move=>`<li>${moveHistoryDetail(move)}</li>`).join('')}</ol></details>
          ${task.done?'':`<div class="weekly-deferred-actions">${action('split','Split first step')}${action('fix','Give it a fixed slot')}${task.optional?'':action('optional','Mark optional')}</div>`}
          ${!task.done&&deferredEdit?.id===id?deferredEditMarkup(task,model,now):''}
        </li>`;
      }).join('')}</ul>`:'<p>No task moved more than once this week.</p>'}
    </section>`;
  }

  function deferredEditMarkup(task,model,now){
    const split=deferredEdit.kind==='split';
    const draft=split?null:fixedDeferredDraft(model,task,now);
    const preview=draft&&previewFixedDeferredSlot(model,task,draft,now);
    deferredSlotSignature=preview?JSON.stringify(preview):null;
    return `<form id="weekly-deferred-form">
      ${split?`<p>The original task will wait for this new first step.</p>
        <label>First step<input name="title" maxlength="160" placeholder="Open the rubric and list the requirements" required></label>
        <label>Estimate (min)<input name="minutes" type="number" min="1" max="${deferredStepLimit(task)}" value="${Math.min(10,deferredStepLimit(task))}" required></label>`:
        `<label>Date<input name="day" type="date" min="${dayKey(now)}" value="${draft.day}" required></label>
        <label>Start<input name="time" type="time" value="${draft.time}" required></label>
        <label>Duration (min)<input name="minutes" type="number" min="1" max="1440" value="${draft.minutes}" required></label>
        <div data-deferred-slot-preview aria-live="polite">${deferredSlotMarkup(preview)}</div>`}
      <p data-deferred-error role="alert" hidden></p>
      <div class="weekly-deferred-actions"><button type="button" data-week-deferred-action="cancel">Cancel</button>
        <button type="submit" class="planner-primary" ${split||preview?'':'disabled'}>${split?'Create first step':'Save fixed slot'}</button>
        <button type="submit" value="later">${state().weeklyDecision?'Replace saved decision':'Save for later'}</button></div>
    </form>`;
  }

  function deferredSlotMarkup(preview){
    if(!preview)return '<p>Choose a valid future slot.</p>';
    const {day,time,minutes,source,conflicts}=preview;
    return `<p>${source?'Update the next booking':'Book a new block'} · ${plainDate(day)} · ${scheduledTime(time)} · ${milestoneTime(minutes)}. The block will be pinned.</p>
      ${conflicts.length?`<p>Overlaps ${escape(conflicts.join(', '))}.</p><label><input type="checkbox" name="allowOverlap"> Keep these overlaps</label>`:''}`;
  }

  function selectedDeferredSlot(form,task){
    const {day,time,minutes}=form.elements;
    return day.validity.valid&&time.validity.valid&&minutes.validity.valid?
      previewFixedDeferredSlot(state(),task,{day:day.value,time:time.value,minutes:minutes.valueAsNumber}):null;
  }

  function updateDeferredSlot(form,preview=selectedDeferredSlot(form,state().tasks.find(item=>item.id===deferredEdit?.id))){
    deferredSlotSignature=preview?JSON.stringify(preview):null;
    form.querySelector('[data-deferred-slot-preview]').innerHTML=deferredSlotMarkup(preview);
    form.querySelector('[type="submit"]').disabled=!preview;
    form.querySelector('[data-deferred-error]').hidden=true;
  }

  function renderDeferredEdit(id,top,focus){
    renderContent();content.scrollTop=top;
    const row=content.querySelector(`[data-week-deferred-id="${CSS.escape(id)}"]`);
    (row?.querySelector(focus)||$('#weekly-deferred-title'))?.focus({preventScroll:true});
  }

  function weeklyTaskTypeMarkup(groups){
    const max=Math.max(1,...groups.map(group=>Math.max(group.planned,group.actual)));
    const shown=new Set([...content.querySelectorAll('[data-week-task-type][open]')].map(item=>item.dataset.weekTaskType));
    const compare=({planned,actual})=>`<span>${reviewDuration(planned)} booked</span><span>${reviewDuration(actual)} focused</span>`;
    return `<section class="weekly-time weekly-task-types" aria-labelledby="weekly-task-types-title">
      <header><h3 id="weekly-task-types-title">Time by task type</h3></header>
      ${groups.map(group=>`<details class="weekly-type-group" data-week-task-type="${escape(group.type.id)}" ${shown.has(group.type.id)?'open':''}>
        <summary><span>${taskTypeBadge({type:group.type.id},state().taskTypeCatalog)||'No type'}</span><span class="weekly-type-values">${compare(group)}</span></summary>
        <div class="weekly-type-bars" aria-hidden="true"><i style="--ratio:${group.planned/max}"></i><i style="--ratio:${group.actual/max}"></i></div>
        <ul>${group.tasks.map(task=>`<li>${task.available?`<button type="button" data-week-task="${escape(task.id)}">${escape(task.title)}</button>`:`<span>${escape(task.title)}</span>`}
          <span class="weekly-type-values">${compare(task)}</span></li>`).join('')}</ul>
      </details>`).join('')||'<p>Book a task or log a focus session to see time by type.</p>'}
      ${groups.length?'<p>Planned bookings count separately. Shared Actual focus is divided between the tasks that overlap.</p>':''}
    </section>`;
  }

  function weeklyRhythmResults(tasks){
    const rows=weeklyRhythmFinishRates(state(),tasks,reviewWeek,Date.now(),rhythmFilters);
    const labels={uninterrupted:['Uninterrupted focus','No scheduled breaks'],standard:['5:1 split','50 min focus · 10 min break'],
      frequent:['Short, frequent breaks','25 min focus · 5 min break'],longer:['Longer breaks','45 min focus · 15 min break']};
    return `<ul>${rows.map(({rhythm,samples,finished})=>{
        const [label,detail]=labels[rhythm],rate=samples?Math.round(100*finished/samples):null;
        return `<li data-week-rhythm="${rhythm}">
          <div><strong>${label}</strong><small>${detail}</small></div>
          <div class="weekly-rhythm-result">
            ${rate===null?'<small>0 blocks sampled</small>':`<strong>${rate}%</strong><small>${finished} of ${samples} blocks finished</small>`}
          </div>
          ${rate===null?'':`<span class="weekly-rhythm-bar" aria-hidden="true"><i style="--finish-rate:${rate}%"></i></span>`}
        </li>`;
      }).join('')}</ul>`;
  }

  function weeklyRhythmMarkup(tasks){
    const types=taskTypeOptions(state().taskTypeCatalog);
    if(rhythmFilters.type&&!types.some(type=>type.id===rhythmFilters.type))rhythmFilters.type=null;
    const typeOptions=[{id:null,label:'All task types'},...types,{id:'',label:'No type'}];
    return `<section class="weekly-time weekly-rhythms" aria-labelledby="weekly-rhythms-title">
      <h3 id="weekly-rhythms-title">Finish rate by focus rhythm</h3>
      <p>Timed task blocks that started this week and have ended. A block counts as finished when you log its full focus time or check it off.</p>
      <div class="weekly-rhythm-filters">
        <label>Task type<select data-rhythm-filter="type">${typeOptions.map(({id,label})=>
          `<option value="${escape(id??'all')}" ${rhythmFilters.type===id?'selected':''}>${escape(label)}</option>`).join('')}</select></label>
        <label>Booking length<select data-rhythm-filter="length">${Object.entries(weeklyRhythmLengths).map(([id,{label}])=>
          `<option value="${id}" ${rhythmFilters.length===id?'selected':''}>${label}</option>`).join('')}</select></label>
      </div>
      <div data-rhythm-results aria-live="polite">${weeklyRhythmResults(tasks)}</div>
    </section>`;
  }

  function weekMarkup(){
    const tasks=activeTasks();
    const week=summarizeWeek(state(),tasks,reviewWeek);
    const hours=minutes=>`${Math.round(minutes/6)/10} h`;
    const header=`<div class="week-tools"><strong>${plainDate(week.first)} – ${plainDate(week.last)}</strong><nav aria-label="Review week">
      <button type="button" data-review-step="-7" aria-label="Previous review week">‹</button><button type="button" data-review-step="0">This week</button><button type="button" data-review-step="7" aria-label="Next review week">›</button></nav>
      ${view==='review'?'<button type="button" class="planner-primary" data-print-week aria-haspopup="dialog">Print summary</button>':''}</div>`;
    if(view==='workload'){
      const capacity=state().studyCapacity;
      const now=new Date(),today=dayKey(now),review=reviewDayCapacity(state(),activeTasks(),now);
      return dayCapacityMarkup(review)+header+`<form id="study-capacity-form" class="week-capacity"><label>Normal daily capacity (minutes) <input name="minutes" type="number" min="15" max="1440" value="${capacity}" required></label><button class="planner-primary">Save capacity</button></form>
        <p class="planner-empty">Planned work includes timed tasks and estimates for dated tasks with no blocks. Overlapping study blocks count separately. Imported commitments are shown beside study time.</p>
        <div class="week-workload">${week.timeline.map(item=>{
          const limit=dayKey(item.day)===today?review.capacity:capacity;
          return `<article><div><strong>${item.day.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'})}</strong><span>${hours(item.planned)} planned${item.planned>limit?` · <b>${hours(item.planned-limit)} over</b>`:''}</span></div>
            <progress max="${limit}" value="${Math.min(item.planned,limit)}" aria-label="Planned study minutes against capacity"></progress><small>${hours(item.busy)} calendar commitments${item.allDay?` · ${item.allDay} all-day`:''}</small></article>`;
        }).join('')}</div>`;
    }
    const completions=reportEvents(state(),{type:'task'}).filter(event=>event.day>=week.first&&event.day<=week.last).length;
    const crochet=loadCrochet(storage,{includeTimer:false});
    const actual=weeklyActualTime(state(),reviewWeek,Date.now(),day=>crochetSessionBlocks(crochet,day));
    const overruns=weeklyOverruns(state(),reviewWeek);
    const moves=calendarMovesInReviewWeek(state(),reviewWeek);
    const rows=(items,canCarry=false)=>items.map(({task,key})=>`<div class="week-task"><div>${card(task,key)}</div>${canCarry?`<button type="button" data-review-carry="${escape(task.id)}">Move to today</button>`:''}</div>`).join('')||'<p class="planner-empty workspace-empty">Nothing here.</p>';
    return header+pendingDecisionMarkup(new Date())+weeklyTrialsMarkup()+`<dl class="planner-report-stats"><div><dt>Tasks completed</dt><dd>${completions}</dd></div><div><dt>Focus sessions</dt><dd>${actual.focusCount}</dd></div><div><dt>Focus time</dt><dd>${hours(actual.focusMs/60000)}</dd></div><div><dt>Actual time</dt><dd>${hours(actual.actualMs/60000)}</dd></div></dl>
      ${weeklyMissedDeadlineMarkup(weeklyMissedDeadlines(state(),tasks,reviewWeek))}
      ${weeklyVisualMarkup(weeklyVisualTimeline(state(),tasks,reviewWeek))}
      ${weeklyTimeMarkup(weeklyPlannedTime(state(),tasks,reviewWeek))}
      ${weeklyTaskTypeMarkup(weeklyTaskTypeTime(state(),tasks,reviewWeek))}
      ${weeklyRhythmMarkup(tasks)}
      ${weeklyMoveHistoryMarkup(moves)}
      ${weeklyDeferredMarkup(tasks,moves)}
      ${weeklyNextEditsMarkup(weeklyEditSuggestions(state(),reviewWeek,new Date(),overruns))}
      ${weeklyOverrunMarkup(overruns)}
      ${weeklyGoalsMarkup(week)}
      ${listGroup('review-carried','Still open from earlier weeks',rows(week.carried.map(task=>({task,key:task.date||task.deadline})),true),{count:week.carried.length})}
      ${listGroup('review-unfinished','Open this week',rows(week.unfinished),{count:week.unfinished.length})}
      ${listGroup('review-next','Next week',rows(week.next),{count:week.next.length})}`;
  }
  function healthMarkup(){
    const rows=projectHealth(state()).sort((a,b)=>Number(Boolean(b.risks.length))-Number(Boolean(a.risks.length))||
      Number(Boolean(b.stalled.length))-Number(Boolean(a.stalled.length))||a.project.name.localeCompare(b.project.name));
    const link=task=>`<button type="button" data-report-task="${escape(task.id)}">${escape(task.text)}</button>`;
    const minutes=value=>value>=60?`${Math.floor(value/60)} h ${value%60?value%60+' min':''}`:`${value} min`;
    return `<div class="project-health"><p>Deadline estimates share available time across projects, starting with the earliest deadline.</p>
      ${rows.map(({project,open,next,stalled,risks,required,available,unestimated})=>`<section>
        <header><button type="button" data-planner-view="project" data-value="${escape(project.id)}">${escape(project.name)}</button>
          <span>${open} open</span></header>
        <p>${next?`Next action · ${link(next)}`:open?'No next action ready today':'No open tasks'}</p>
        ${stalled.length?`<details><summary>${stalled.length} waiting on prerequisites</summary><ul>${stalled.map(({task,waiting})=>`<li>${link(task)} waits for ${waiting.map(link).join(', ')}</li>`).join('')}</ul></details>`:''}
        ${risks.length?`<details open><summary>Deadline risk · ${minutes(required-available)} short</summary>
          <p>${minutes(required)} to schedule · ${minutes(available)} fits before the deadlines</p>
          <ul>${risks.map(({task,minutes:left})=>`<li>${link(task)} · ${plainDate(task.deadline)} · ${minutes(left)} short</li>`).join('')}</ul></details>`:
          required?`<p>${minutes(required)} of estimated work fits before its deadlines.</p>`:''}
        ${unestimated?`<p>${unestimated} dated ${unestimated===1?'task needs an estimate':'tasks need estimates'}.</p>`:''}
      </section>`).join('')||'<p>Add a project to see its health here.</p>'}</div>`;
  }

  function bundlesMarkup(){
    const bundles=state().taskBundles;
    return `<div class="planner-bundles"><p>Work through saved tasks in order. Checking off a task advances the bundle.</p>
      ${bundles.length?bundles.map(bundle=>{
        const {steps,next,done,run,restart}=bundleStatus(bundle);
        const status=!next?'Complete':run?.paused||!run&&bundle.startedOn?'Paused':run?'Active':'Ready to start';
        return `<section class="planner-bundle"><header><h3>${escape(bundle.name)}</h3><span>${status} · ${done}/${steps.length}</span></header>
          <ol>${steps.map(step=>`<li><span>${step.task?`<button type="button" data-report-task="${escape(step.id)}">${escape(step.task.text)}</button>`:'Unavailable task'}</span>
            <small>${step.done?'Complete':step===next?(step.ready?'Next':'Waiting'):'Queued'}</small></li>`).join('')}</ol>
          ${bundle.checkpoint?`<p class="bundle-checkpoint">Checkpoint · ${escape(steps.find(step=>step.id===bundle.checkpoint.taskId)?.task?.text||'Bundle complete or step unavailable')} · ${shortDay(new Date(bundle.checkpoint.at))}</p>`:''}
          <footer><button type="button" class="planner-primary" data-bundle-start="${escape(bundle.id)}" ${next||restart?'':'disabled'}>${restart?'Start again in Garden':run||bundle.startedOn?'Resume in Garden':'Start in Garden'}</button>
          ${run&&next&&!run.paused?'<button type="button" data-bundle-stop>Checkpoint &amp; pause</button>':''}
          <button type="button" data-bundle-edit="${escape(bundle.id)}" aria-haspopup="dialog">Edit order</button></footer></section>`;
      }).join(''):'<p>Create a bundle to group tasks from any project.</p>'}</div>`;
  }
  function waitingMarkup(){
    const today=dayKey();
    const tasks=activeTasks().filter(task=>task.waitingFor&&!task.done).sort((a,b)=>
      Number(waitingDecisionDue(b.waitingFor,today))-Number(waitingDecisionDue(a.waitingFor,today))||
      (a.waitingFor.decisionOn||a.waitingFor.followUp||'9999').localeCompare(b.waitingFor.decisionOn||b.waitingFor.followUp||'9999')||a.text.localeCompare(b.text));
    return `<div class="project-health">${tasks.map(task=>{
      const {subject,followUp,decisionOn,fallback}=task.waitingFor;
      const due=followUp&&followUp<=today;
      return `<section><header><button type="button" data-report-task="${escape(task.id)}">${escape(task.text)}</button>
        <button type="button" class="planner-primary" data-waiting-ready="${escape(task.id)}">Mark ready</button></header>
        <p>Waiting for ${escape(subject)}</p>${followUp?`<p>${due?'Follow-up due':'Follow up'} · ${plainDate(followUp)}</p>`:''}
        <button type="button" class="text-button" data-record-waiting-reply="${escape(task.id)}" aria-haspopup="dialog">Record reply</button>
        ${decisionOn?`<div class="waiting-decision"><strong>${waitingDecisionDue(task.waitingFor,today)?'Decision due':'Decide on'} · ${plainDate(decisionOn)}</strong>
        <p>${escape(fallback)}</p>${waitingDecisionDue(task.waitingFor,today)?`<button type="button" class="planner-primary" data-use-fallback="${escape(task.id)}">Use fallback</button>`:''}</div>`:''}</section>`;
    }).join('')||'<p>Nothing is waiting. Add a Waiting for detail in any task editor.</p>'}</div>`;
  }
  function renderContent() {
    blockedTaskForecast=createPrerequisiteForecast(state());
    const left=content.scrollLeft, top=content.scrollTop;
    const columns=[...content.querySelectorAll('.planner-column-body')].map(column=>column.scrollTop);
    const tasks=matchingTasks();
    const month=layout==='month'&&!['filters','reporting','search'].includes(view);
    content.className=month?'planner-month':layout==='board'&&view!=='search'&&!['filters','reporting'].includes(view)?'planner-board':'planner-list';
    if (view==='filters') content.innerHTML=filtersMarkup();
    else if (view==='reporting') content.innerHTML=reportingMarkup();
    else if (view==='review'||view==='workload') content.innerHTML=weekMarkup();
    else if (view==='health') content.innerHTML=healthMarkup();
    else if (view==='waiting') content.innerHTML=waitingMarkup();
    else if (view==='bundles') content.innerHTML=bundlesMarkup();
    else if (month) content.innerHTML=monthMarkup(calendarTasks());
    else if (layout==='list'&&view==='inbox') content.innerHTML=inboxMarkup(tasks);
    else if (layout==='list'&&view==='today') content.innerHTML=todayMarkup(tasks);
    else content.innerHTML=boardMarkup(tasks);
    updateTaskCaptureMatches(content.querySelector('[data-quick-form]'));
    restoreQuickCursor();
    content.scrollLeft=left;
    content.scrollTop=top;
    content.querySelectorAll('.planner-column-body').forEach((column,index)=>{column.scrollTop=columns[index]||0;});
    $('#planner-search-count').textContent=view==='search'&&query?`${tasks.length} results`:'';
  }

  function upcomingProjectBlocks(projectId, now){
    const tasks=state().tasks.filter(task=>task.projectId===projectId);
    const blocks=[];
    for(let offset=0;offset<14&&blocks.length<5;offset++){
      for(const block of calendarBlocks(tasks,shiftDay(now,offset))){
        if(!openFocusBlock(block)||offset&&block.continues)continue;
        const schedule=calendarTaskBlock(block.task,block.blockId,block.occurrence);
        if(schedule?.end>now)blocks.push({...block,...schedule});
      }
    }
    return blocks.sort((a,b)=>a.start-b.start).slice(0,5);
  }

  function projectTimelineMarkup(groups){
    const stamp=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'});
    const spent=ms=>{
      const seconds=Math.floor(ms/1000);
      if(seconds<60)return seconds?`${seconds} sec`:'<1 sec';
      const minutes=Math.floor(seconds/60), rest=seconds%60;
      return `${minutes} min${rest?` ${rest} sec`:''}`;
    };
    function handoff(label,item){
      if(!item)return '';
      const resource=handoffLink(item.resumeResource);
      return `<p><b>${label}</b> ${[item.resumeLocation,item.resumeNote].filter(Boolean).map(escape).join(' · ')}
        ${resource?`<a href="${escape(resource)}" target="_blank" rel="noopener noreferrer">Open resource</a>`:''}</p>`;
    }
    return `<section class="project-session-timeline"><h3>Session timeline</h3>${groups.length?
      `<div class="project-session-groups" role="region" aria-label="Focus sessions by task" tabindex="0">
        ${groups.map(group=>`<section><h4>${escape(group.title)}</h4><ol>${group.entries.map(session=>`<li>
          <div class="project-session-summary"><time datetime="${new Date(session.at).toISOString()}">${stamp.format(session.at)}</time>
            <strong>${escape(spent(session.ms))} · ${session.completed?'Completed':'Skipped'}</strong></div>
          ${session.goal?`<p><b>Outcome</b> ${escape(session.goal)}${session.review?` · ${session.review.result==='reached'?'Reached':'Partial'}`:session.completed?' · Awaiting review':''}</p>`:''}
          ${session.retry?`<p><b>Mistake retry</b> ${escape(session.retry)}</p>`:''}
          ${handoff('Started from',session.startHandoff)}${handoff('Handoff',session.nextHandoff)}
          ${session.review?.next?`<p><b>Next step</b> ${escape(session.review.next)}</p>`:''}
        </li>`).join('')}</ol></section>`).join('')}
      </div>`:'<p>No recorded focus sessions.</p>'}</section>`;
  }
  function renderProjectChanges(project,reviewed=false){
    const panel=$('#planner-project-changes');
    panel.hidden=!project;
    if(!project){projectVisitId='';return;}
    if(!isPlannerVisible())return;
    if(projectVisitId===project.id&&!reviewed)return;
    const current=!reviewed&&projectVisitSnapshot(state(),project);
    const previous=!reviewed&&readProjectVisit(storage,project.id);
    const saved=reviewed||saveProjectVisit(storage,project.id,current);
    projectVisitId=project.id;
    const groups=projectVisitChanges(previous,current,state());
    const count=groups.tasks.length+groups.deadlines.length+groups.notes.length;
    const stamp=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'});
    const due=date=>date&&Number.isFinite(+parseDay(date))?parseDay(date).toLocaleDateString(undefined,{dateStyle:'medium'}):'No deadline';
    const title=item=>{
      const label=escape(item.title);
      if(!item.open)return `<strong>${label}</strong>`;
      const id=escape(item.id);
      const link={task:`data-project-change-task="${id}"`,sticky:`data-open-sticky="${id}"`,
        thought:`data-manage="project-thoughts" data-value="${id}"`,resource:`data-project-change-resource="${id}"`}[item.kind];
      return `<button type="button" ${link}>${label}</button>`;
    };
    const section=(heading,rows)=>rows.length?`<section><h3>${heading} <span>${rows.length}</span></h3><ul>${rows.map(item=>
      `<li>${title(item)}<small>${Object.hasOwn(item,'before')?`${due(item.before)} → ${due(item.deadline)}`:escape(item.action)+(item.action==='Added to project'&&item.deadline?` · Due ${due(item.deadline)}`:'')}</small></li>`).join('')}</ul></section>`:'';
    panel.innerHTML=`<summary><span>Since your last visit</span>${count?`<span class="project-change-count">${count} ${count===1?'change':'changes'}</span>`:''}</summary>
      <div class="project-change-body">
        <div class="project-change-header">
          <p tabindex="-1" data-project-changes-status>${reviewed?'Marked as checked.':previous?`Compared with ${escape(stamp.format(previous.at))}.`:
            saved?'Your next visit will show changes from today.':'Could not save this visit on this device.'}</p>
          ${count?`<button type="button" data-project-changes-review>Mark checked</button>`:''}
        </div>
        ${count?`<div class="project-change-groups" role="region" aria-label="Project changes" tabindex="0">
          ${section('Tasks',groups.tasks)}${section('Deadlines',groups.deadlines)}${section('Notes',groups.notes)}</div>`:
          previous&&!reviewed?'<p>No task, deadline, or note changes.</p>':''}
        ${!saved&&previous?'<p>This visit could not be saved on this device.</p>':''}
      </div>`;
    panel.open=reviewed||Boolean(count);
    if(reviewed)panel.querySelector('[data-project-changes-status]').focus({preventScroll:true});
  }

  function projectMapMarkup(project,now){
    const {tasks,projects,history}=state();
    const stops=projectMilestoneMap(project,tasks,projects,history,now);
    const next=stops.find(stop=>!stop.progress.complete);
    const complete=stops.filter(stop=>stop.progress.complete).length;
    return `<section class="project-map" aria-labelledby="project-map-title">
      <header><div><h3 id="project-map-title">Milestone map</h3>
      ${stops.length?`<p>${complete} of ${stops.length} complete · By target date</p>`:''}</div>
      ${next&&stops.length>1?'<button type="button" data-map-jump>Show next milestone</button>':''}</header>
      ${stops.length?`<div class="project-map-scroll"><ol class="project-map-path" role="list">${stops.map(stop=>{
        const {progress,status,blocked,minutes,unestimated,rows}=stop;
        const {milestone,done,tasks}=progress;
        const overdue=!progress.complete&&milestone.date<dayKey(now);
        const branch=status==='blocked'||status==='snoozed';
        const effort=rows.length&&unestimated!==rows.length?`${milestoneTime(minutes)} estimated left`:'';
        return `<li data-map-state="${status}" ${branch?'data-map-branch':''}>
          <span class="project-map-marker" aria-hidden="true">${status==='complete'?icon('check'):''}</span>
          <button type="button" class="project-map-stop" data-map-milestone data-manage="milestone-detail"
            data-value="${escape(milestone.id)}" ${stop===next?'data-map-next':''} aria-haspopup="dialog">
            <span class="project-map-caption"><b>${milestoneMapLabels[status]}</b><time datetime="${milestone.date}">${plainDate(milestone.date)}</time></span>
            <strong>${escape(milestone.name)}</strong>
            ${tasks.length?`<small>${done}/${tasks.length} linked tasks${overdue?' · Overdue':''}</small>`:overdue?'<small>Overdue</small>':''}
            ${effort?`<small>${effort}</small>`:''}
          </button>
          ${blocked&&status==='ready'?`<span class="project-map-offshoot">${blocked} blocked ${blocked===1?'task':'tasks'}</span>`:''}
        </li>`;
      }).join('')}</ol></div>`:
        '<p>Link tasks to a milestone to start the path.</p><button type="button" data-manage="milestone">Add milestone</button>'}
    </section>`;
  }

  function renderProjectOverview(project){
    renderProjectChanges(project);
    const overview=$('#planner-project-overview');
    overview.hidden=!project;
    if(!project){delete overview.dataset.projectId;return;}
    const sameProject=overview.dataset.projectId===project.id;
    if(!sameProject){
      overview.open=true;
      overview.dataset.projectId=project.id;
    }
    const now=new Date();
    const task=nextProjectTask(project.id);
    const locked=projectTimerLocked();
    const blocks=upcomingProjectBlocks(project.id,now);
    const sessions=projectSessionTimeline(state().history,project.id,state().tasks);
    const notes=linkedNotes(project.id);
    const reward=projectReward(project.id);
    const timestamp=date=>date.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
    const markup=`${projectMapMarkup(project,now)}<section class="project-overview-next" aria-label="Resume project">
      <div><strong>${task?escape(task.text):'No task ready in Garden'}</strong>
      ${task?.resumeNote?`<p>Next step · ${escape(task.resumeNote)}</p>`:''}
      ${locked&&task?'<p>Finish or reset the current focus timer to switch projects.</p>':''}</div>
      <div class="project-overview-actions"><button type="button" class="planner-primary" data-resume-project="${escape(project.id)}" ${!task||locked?'disabled':''}>Resume project</button>
      <button type="button" data-office-course="${escape(project.id)}">Office-hours sheet</button>
      ${reward?'<span class="garden-growth-status" id="project-growth-status" tabindex="-1">Finished · Tree planted</span>':!project.archived?
        '<button type="button" class="garden-growth-action" data-finish-project>Mark project finished</button>':''}</div></section>
      <div class="project-overview-sections">
        <section><h3>Upcoming blocks</h3>${blocks.length?`<ul>${blocks.map(block=>`<li><button type="button" class="project-context-item" data-open-time
          data-task="${escape(block.task.id)}" data-block="${escape(block.blockId)}" data-occurrence="${block.occurrence}" data-task-day="${escape(block.taskDay)}" aria-haspopup="dialog">
          <strong>${escape(block.task.text)}</strong><span>${shortDay(block.start)} · ${timestamp(block.start)}–${timestamp(block.end)}</span></button></li>`).join('')}</ul>`:
          '<p>No upcoming blocks in the next 14 days.</p>'}</section>
        <section><h3>Resource shelf</h3><button type="button" class="project-context-item" data-project-resources="${escape(project.id)}" aria-haspopup="dialog">
          <strong>${project.resources?.length?`${project.resources.length} saved${project.resources.length===1?' resource':' resources'}`:'Add a resource'}</strong>
          <span>${escape(project.resources?.find(resource=>resource.id===project.pinnedResourceId)?.title||'Links, notes, and file paths')}</span></button></section>
        <section><h3>Linked notes</h3>${notes||'<p>No linked notes.</p>'}</section>
        <section><h3>Exam prep</h3><button type="button" class="project-context-item" data-project-exams="${escape(project.id)}" aria-haspopup="dialog">
          <strong>${project.exams?.length?`${project.exams.length} ${project.exams.length===1?'exam plan':'exam plans'}`:'Add an exam plan'}</strong>
          <span>${project.exams?.filter(exam=>!exam.result).length||0} open</span></button></section>
      </div>`;
    const overviewMarkup=markup+projectTimelineMarkup(sessions);
    if(projectOverviewMarkup!==overviewMarkup){
      const context=$('#planner-project-context');
      const scroll=sameProject?context.querySelector('.project-map-scroll')?.scrollLeft||0:0;
      const focused=context.contains(document.activeElement)?document.activeElement:null;
      context.innerHTML=overviewMarkup;
      projectOverviewMarkup=overviewMarkup;
      const trail=context.querySelector('.project-map-scroll');
      if(trail)trail.scrollLeft=scroll;
      if(focused?.hasAttribute('data-map-milestone')){
        (context.querySelector(`[data-map-milestone][data-value="${CSS.escape(focused.dataset.value)}"]`)||overview.querySelector('summary')).focus({preventScroll:true});
      }
    }
  }

  function render() {
    syncSidebar();
    const refocus=document.activeElement===$('#planner-quick-name');
    const project=view==='project'?state().projects.find(item=>item.id===selection):null;
    const filter=view==='filter'?state().plannerFilters.find(item=>item.id===selection):null;
    if (view==='project'&&!project||view==='filter'&&!filter) { view='upcoming'; selection=''; selectLayout(defaultLayout(),false); }
    const standalone=view==='calendar';
    const layer=standalone?calendarActivityMode():'planned';
    const actual=layer==='actual',overlay=layer==='overlay';
    sidebar.hidden=standalone;
    $('#calendar-sidebar').hidden=!standalone;
    $('#calendar-toggle-sidebar').hidden=!standalone;
    if (!standalone) renderSidebar();
    const sectionView=['filters','reporting','search','review','workload','health','bundles','waiting'].includes(view);
    const calendar=timeLayout()&&!sectionView;
    root.dataset.plannerView=view;
    $('#calendar-timeline-legend').hidden=!standalone||!calendar||layer!=='planned';
    $('#calendar-overlay-key').hidden=!overlay;
    root.dataset.plannerLayout=layout;
    $('#planner-heading').textContent=standalone?'Calendar':project?.name||filter?.name||(view==='label'?`%${selection}`:views[view]);
    const detail=$('#planner-heading-detail');
    detail.hidden=view!=='today'&&view!=='inbox';
    if (!detail.hidden) {
      const count=matchingTasks().filter(task=>taskStatus(task)!=='done').length;
      detail.innerHTML=`${icon(view==='inbox'?'inbox':'check')} ${count} open ${count===1?'task':'tasks'}`;
    }
    renderProjectOverview(project);
    $('#planner-breadcrumb').textContent=standalone?'Calendar':project?.archived?'Archived project':'Task workspace';
    const addTask=`<button class="planner-heading-add${standalone?'':' planner-mobile-add'}" type="button" ${standalone?'data-calendar-new':'data-planner-add'}>${icon('plus')} New task</button>`;
    const settings=project?`<button type="button" data-manage="section">+ Section</button><button type="button" data-manage="project" data-value="${escape(project.id)}">Project settings</button>`:filter?`<button type="button" data-manage="filter" data-value="${escape(filter.id)}">Edit filter</button>`:view==='reporting'?`<button type="button" data-report-export>${icon('download')} Export CSV</button>`:'';
    const replan=standalone||view==='today'?'<button type="button" data-replan-today aria-haspopup="dialog">Replan today</button>':'';
    const actions=$('#planner-heading-actions');
    if(standalone){
      const renewals=renewingSoon();
      const subscriptionButton=`<button type="button" data-subscriptions aria-haspopup="dialog">Subscriptions${renewals?` <span class="subscription-badge" aria-label="${renewals} renewing soon">${renewals}</span>`:''}</button>`;
      actions.innerHTML='<button type="button" data-calendar-quick-add aria-haspopup="dialog">Quick add</button>'+
        subscriptionButton+(layer!=='planned'?'<button type="button" data-draft-actual-tomorrow aria-haspopup="dialog">Draft tomorrow</button>':'')+
        (actual?`<button type="button" class="planner-primary" data-log-actual-activity>${icon('plus')} Log activity</button>`:`<button type="button" class="planner-primary" data-calendar-add-event>${icon('plus')} Create</button>
        <button type="button" data-calendar-rituals aria-haspopup="dialog">Rituals</button>
        <details class="calendar-tools"><summary>More</summary><div class="planner-popover">
          ${addTask}${replan}<button type="button" data-open-availability>Availability</button>
          <button type="button" data-calendar-reflow aria-haspopup="dialog">Reflow the afternoon</button>
          <button type="button" data-open-tradeoffs>Fit a task today</button>
          <button type="button" data-calendar-day-templates>Day templates</button>
          <button type="button" data-manage="calendar-import">Import .ics</button>
          <button type="button" data-manage="calendar-export">Export .ics</button>
        </div></details>`);
    }else actions.innerHTML=addTask+settings+replan+'<button type="button" data-plan-tomorrow aria-haspopup="dialog">Plan tomorrow</button><button type="button" data-plan-deadline aria-haspopup="dialog">Plan to deadline</button>';
    if(!standalone&&(!sectionView||view==='search'))actions.insertAdjacentHTML('afterbegin',
      `<button type="button" data-planner-toggle-completed aria-pressed="${completed.checked}" aria-controls="${calendar?'planner-calendar-view':'planner-content'}">${completed.checked?'Hide':'Show'} completed</button>`);
    if(!standalone)$('#planner-heading-actions').insertAdjacentHTML('beforeend','<button type="button" data-build-week aria-haspopup="dialog">Build my week</button>');
    if(view==='today')$('#planner-heading-actions').insertAdjacentHTML('beforeend','<button type="button" data-catch-up aria-haspopup="dialog">Catch-up plan</button><button type="button" data-day-recap aria-haspopup="dialog">End-of-day recap</button>');
    if(!standalone)$('#planner-heading-actions').insertAdjacentHTML('beforeend','<button type="button" data-open-availability aria-haspopup="dialog">Availability</button>');
    if(!standalone&&view==='today')$('#planner-heading-actions').insertAdjacentHTML('beforeend','<button type="button" data-open-tradeoffs aria-haspopup="dialog">Fit a task today</button>');
    if(!standalone)$('#planner-heading-actions').insertAdjacentHTML('beforeend','<button type="button" data-open-mistakes aria-haspopup="dialog">Mistake notebook</button>');
    if(view==='bundles')$('#planner-heading-actions').innerHTML='<button type="button" class="planner-heading-add" data-bundle-new aria-haspopup="dialog">+ New bundle</button>';
    if(!standalone)actions.insertAdjacentHTML('afterbegin','<button class="planner-mobile-add" type="button" data-open-task-reminders aria-haspopup="dialog">Reminders</button><button class="planner-mobile-add" type="button" data-manage-task-types aria-haspopup="dialog">Task types</button>');
    if(project)$('#planner-heading-actions').insertAdjacentHTML('beforeend',
      `<button type="button" data-manage="calendar-export" data-value="${escape(project?.id)}">Export .ics</button>`);
    if(project)$('#planner-heading-actions').insertAdjacentHTML('beforeend','<button type="button" data-manage="milestones" aria-haspopup="dialog">Milestones</button>');
    if(project)$('#planner-heading-actions').insertAdjacentHTML('beforeend','<button type="button" data-manage="decisions" aria-haspopup="dialog">Decision log</button>');
    if(project?.thoughts?.length)$('#planner-heading-actions').insertAdjacentHTML('beforeend',`<button type="button" data-manage="project-thoughts">Thoughts (${project.thoughts.length})</button>`);
    $('#planner-layout-label').hidden=sectionView||standalone;
    $('#planner-toggle-sidebar').hidden=standalone;
    $('#calendar-layout-controls').hidden=!standalone;
    $('#calendar-theme-control').hidden=!standalone;
    $('#planner-appearance').hidden=standalone;
    root.querySelectorAll('[data-calendar-layout]').forEach(button=>{
      button.setAttribute('aria-pressed',String(button.dataset.calendarLayout===layout));
      button.disabled=layer!=='planned'&&button.dataset.calendarLayout==='month';
    });
    $('#planner-sort-label').hidden=standalone;
    $('#calendar-project-label').hidden=!standalone;
    if (standalone) {
      const projectSelect=$('#calendar-project');
      const options=[['all','All projects'],['inbox','Inbox'],...state().projects.filter(item=>!item.archived).map(item=>[item.id,item.name])];
      if (!options.some(([value])=>value===calendarProject)) calendarProject='all';
      projectSelect.innerHTML=options.map(([value,name])=>`<option value="${escape(value)}">${escape(name)}</option>`).join('');
      projectSelect.value=calendarProject;
    }
    $('#planner-board-tools').hidden=sectionView||standalone||calendar||(view!=='upcoming'&&layout!=='month');
    $('#calendar-toolbar').hidden=!standalone&&!calendar;
    $('#calendar-activity-mode').hidden=!standalone;
    $('#calendar-zoom-controls').hidden=!standalone||!calendar;
    $('#calendar-next-work').hidden=!standalone||actual;
    $('#actual-calendar-message').hidden=layer==='planned';
    $('#planner-display').hidden=actual||sectionView&&view!=='search';
    $('#planner-completed-option').hidden=standalone;
    $('#calendar-queue-toggle').hidden=!calendar||actual;
    if (standalone&&layout==='month') {
      $('#calendar-range').textContent=date.toLocaleDateString([],{month:'long',year:'numeric'});
      $('#calendar-jump-date').value=dayKey(date);
      root.querySelector('[data-calendar-step="previous"]').setAttribute('aria-label','Previous month');
      root.querySelector('[data-calendar-step="next"]').setAttribute('aria-label','Next month');
    }
    $('#planner-month').textContent=date.toLocaleDateString([],{month:'long',year:'numeric'});
    $('#planner-jump-date').value=dayKey(date);
    $('#planner-search-row').hidden=view!=='search';
    if ($('#planner-search').value!==query) $('#planner-search').value=query;
    const enteringTimeline=calendar&&$('#planner-calendar-view').hidden;
    $('#planner-calendar-view').hidden=!calendar;
    content.hidden=calendar;
    $('#planner-quick-strip').hidden=quick?.key!=='top';
    $('#planner-quick-strip').innerHTML=quick?.key==='top'?quickForm('top',quick.defaults):'';
    updateTaskCaptureMatches($('#planner-quick-strip [data-quick-form]'));
    if (calendar) calendarChanged(date,calendarLayouts[layout],enteringTimeline);
    else renderContent();
    if(standalone)calendarRail(calendar?calendarDate():date);
    restoreQuickCursor();
    if(refocus)$('#planner-quick-name')?.focus({preventScroll:true});
  }

  function open(destination,anchorDate,timeFocus=false) {
    if (destination==='calendar') {
      if (view!=='calendar') {
        parkedPlanner={view,selection,query,date:timeLayout()?calendarDate():date,layout,quick,left:content.scrollLeft,top:content.scrollTop};
      }
      view='calendar'; selection=''; query=''; quick=null; date=anchorDate;
      selectLayout((timeFocus||calendarActivityMode()!=='planned')&&calendarLayout==='month'?'day':calendarLayout,false);
    } else if (parkedPlanner) {
      ({view,selection,query,date,quick}=parkedPlanner);
      selectLayout(parkedPlanner.layout,false);
    } else {
      selectLayout(layout,false);
    }
    root.classList.remove('planner-sidebar-open');
    syncSidebar();
    render();
    if (destination==='planner'&&parkedPlanner) {
      content.scrollLeft=parkedPlanner.left; content.scrollTop=parkedPlanner.top;
      parkedPlanner=null;
    }
  }

  function setCalendarLayout(next,target=timeLayout()?calendarDate():date) {
    date=target; quick=null;
    selectLayout(next);
    render();
  }

  function jumpMonth(target,step=0) {
    date=step?new Date(date.getFullYear(),date.getMonth()+step,1):target;
    render();
  }

  function add(button) {
    const key=timeLayout()||layout==='month'?'top':button?.dataset.key||'top';
    const defaults={date:button?.dataset.date||(view==='today'?dayKey():''),projectId:view==='project'?selection:'',sectionId:button?.dataset.section||''};
    if(quick?.draft&&quick.key===key){focusQuickDraft();return;}
    quick={key,defaults,draft:''};
    render();
    $('#planner-quick-name')?.focus();
  }
  function restoreQuickCursor(){
    const input=$('#planner-quick-name');
    if(quick?.cursor&&input)input.setSelectionRange(...quick.cursor);
  }
  function rememberQuickCursor(input=$('#planner-quick-name')){
    if(!quick||!input)return;
    const {selectionStart,selectionEnd,selectionDirection}=input;
    quick.cursor=[selectionStart,selectionEnd,selectionDirection];
  }
  function focusQuickDraft(){
    const input=quick?.draft?$('#planner-quick-name'):null;
    if(!input?.getClientRects().length)return false;
    input.focus({preventScroll:true});restoreQuickCursor();return true;
  }

  function milestonesFor(project) {
    const tasksById=new Map(state().tasks.map(task=>[task.id,task]));
    return (project.milestones||[]).map(item=>milestoneProgress(item,tasksById))
      .sort((a,b)=>a.milestone.date.localeCompare(b.milestone.date));
  }

  function milestoneList(project) {
    const milestones=milestonesFor(project);
    const next=milestones.find(item=>!item.complete);
    const tasksById=new Map(state().tasks.map(task=>[task.id,task]));
    return `<header><h3 id="planner-dialog-title">Milestones</h3><button type="button" data-dialog-close aria-label="Close dialog">×</button></header>
      <div class="milestone-list">${milestones.map(item=>{
        const {milestone,tasks,done,complete}=item;
        const remaining=tasks.filter(link=>!link.done);
        const status=complete?'Complete':milestone.date<dayKey()?'Overdue':item===next?'Up next':'Upcoming';
        return `<section><div class="milestone-row"><h4><button type="button" data-manage="milestone-detail" data-value="${escape(milestone.id)}">${escape(milestone.name)}</button></h4>
          <button type="button" data-manage="milestone" data-value="${escape(milestone.id)}" aria-label="Edit ${escape(milestone.name)}">Edit</button></div>
          <p>${plainDate(milestone.date)} · ${status} · ${done}/${tasks.length} tasks complete</p>
          ${remaining.length?`<ul>${remaining.map(({task})=>{
            if(!task)return '<li>Removed task</li>';
            const waiting=unfinishedPrerequisites(task,tasksById);
            return `<li><button type="button" data-milestone-task="${escape(task.id)}">${escape(task.text)}</button>${waiting.length?`<small>Waiting on ${escape(waiting.map(link=>link.text).join(', '))}</small>`:''}</li>`;
          }).join('')}</ul>`:complete?'':'<p>Link tasks to track progress.</p>'}</section>`;
      }).join('')||'<p>Add a target date and link the tasks needed to reach it.</p>'}</div>
      <footer><button class="planner-primary" type="button" data-manage="milestone">Add milestone</button></footer>`;
  }

  function milestoneDetail(milestone,projectId){
    const {tasks,projects,history}=state();
    const {progress,missing,rows,minutes,unestimated,next,chain,chainMinutes}=milestoneDependencies(milestone,tasks,projects,history);
    const projectNames=new Map(projects.map(project=>[project.id,project.name]));
    const taskButton=task=>`<button type="button" data-milestone-task="${escape(task.id)}">${escape(task.text)}</button>`;
    const labels=tasks=>escape(tasks.map(task=>task.text).join(', '));
    const chainUnknown=chain.filter(node=>node.minutes===null).length;
    const completed=progress.tasks.filter(item=>item.done).map(item=>item.task);
    const nextStep=next&&(next.task.resumeNote||next.task.resumeLocation||nextFocusSubtask(next.task)?.text);
    return `<header><div><p>Milestone</p><h3 id="planner-dialog-title" tabindex="-1">${escape(milestone.name)}</h3></div>
      <button type="button" data-dialog-close aria-label="Close milestone">×</button></header>
      <p>Target ${plainDate(milestone.date)} · ${progress.done}/${progress.tasks.length} linked tasks complete</p>
      ${missing?`<p class="milestone-dependency-warning">${missing} linked ${missing===1?'task is':'tasks are'} missing. Edit the milestone to review its links.</p>`:''}
      ${rows.some(node=>node.unresolved)?'<p class="milestone-dependency-warning">Some tasks are blocked by a dependency loop. Open those tasks to review their prerequisites.</p>':''}
      ${rows.length?`<div class="milestone-dependency-summary"><section>
        <h4>Next task</h4>
        ${next?`${taskButton(next.task)}<p>${next.unlocks.length?`Clears the last prerequisite for ${labels(next.unlocks)}.`:'Ready to advance this milestone.'}</p>`:'<p>No task is ready today. Check the blockers below.</p>'}
        ${nextStep?`<p><strong>Pick up here</strong> · ${escape(nextStep)}</p>`:''}
      </section><section><h4>Estimated work left</h4><strong>${unestimated===rows.length?'No estimates':milestoneTime(minutes)}</strong>
        <p>${rows.length} unfinished ${rows.length===1?'task':'tasks'}${unestimated?` · ${unestimated} without estimates`:''}</p>
      </section></div>
      ${chain.length>1?`<section class="milestone-dependency-chain"><h4>Longest estimated chain</h4>
        <p>${chain.map(node=>escape(node.task.text)).join(' → ')} · ${chainUnknown===chain.length?'No estimates':milestoneTime(chainMinutes)}${chainUnknown&&chainUnknown<chain.length?` + ${chainUnknown} unestimated`:''}</p></section>`:''}
      <h4>Work in dependency order</h4><ol class="milestone-dependency-list">${rows.map(node=>{
        const {task,linked,ready,hold,archived,unresolved,prerequisites,minutes}=node;
        const status=unresolved?'Blocked by dependency loop':archived?'Archived project':hold?.kind==='waiting'?`Waiting for ${hold.subject||'a response'}`:
          hold?.kind==='start-after'?`Available from ${plainDate(hold.day)}`:
          hold?.kind==='snoozed'?`Snoozed until ${plainDate(hold.day)}`:prerequisites.length?'Blocked':ready?'Ready':'Scheduled for later';
        const source=task.projectId!==projectId?projectNames.get(task.projectId):'';
        const detail=[status,linked?'Linked task':'Prerequisite',source].filter(Boolean).join(' · ');
        return `<li><div>${taskButton(task)}<small>${escape(detail)}</small></div>
          <span>${minutes===null?'No estimate':minutes===0?'Estimate used':milestoneTime(Math.ceil(minutes))}</span>
          ${prerequisites.length?`<p>Waiting on ${labels(prerequisites)}</p>`:''}</li>`;
      }).join('')}</ol>`:`<p>${progress.complete?'All linked tasks are complete.':missing?'No unfinished linked tasks are available.':'Link tasks to see what needs to happen first.'}</p>`}
      ${completed.length?`<h4>Completed linked tasks</h4><ul class="milestone-completed-list">${completed.map(task=>`<li>${taskButton(task)}</li>`).join('')}</ul>`:''}
      <footer><button type="button" data-manage="milestones">All milestones</button>
        <button type="button" class="planner-primary" data-manage="milestone" data-value="${escape(milestone.id)}">Edit milestone</button></footer>`;
  }

  function showDialog(type,id,anchor) {
    dialogAnchor=anchor;
    dialog.dataset.view=type;
    const project=state().projects.find(item=>item.id===id), filter=state().plannerFilters.find(item=>item.id===id);
    const currentProject=state().projects.find(item=>item.id===selection);
    let title, fields, extra='';
    if(type==='decisions'){
      if(!currentProject)return;
      const records=[...(currentProject.decisions||[])].sort((a,b)=>b.date.localeCompare(a.date));
      dialog.innerHTML=`<header><h3 id="planner-dialog-title">Decision log</h3><button type="button" data-dialog-close aria-label="Close dialog">×</button></header>
        <p>${escape(currentProject.name)}</p><div class="project-thoughts decision-list">${records.map(item=>{
          const tasks=item.taskIds.map(taskId=>state().tasks.find(task=>task.id===taskId)).filter(Boolean);
          const milestone=currentProject.milestones?.find(record=>record.id===item.milestoneId);
          return `<article><time datetime="${item.date}">${plainDate(item.date)}, ${item.date.slice(0,4)}</time><h4>${escape(item.name)}</h4><p>${escape(item.reason)}</p>
            <div class="decision-links">${tasks.map(task=>`<button type="button" data-milestone-task="${escape(task.id)}">${escape(task.text)}</button>`).join('')}
            ${milestone?`<button type="button" data-manage="milestone" data-value="${escape(milestone.id)}">${escape(milestone.name)}</button>`:''}</div>
            <button type="button" data-manage="decision" data-value="${escape(item.id)}">Edit decision</button></article>`;
        }).join('')||'<p>No decisions recorded yet.</p>'}</div><footer><button type="button" class="planner-primary" data-manage="decision">Add decision</button></footer>`;
      dialog.setAttribute('aria-labelledby','planner-dialog-title');
      if(!dialog.open)dialog.showModal();
      dialog.querySelector('[data-manage="decision"]')?.focus();return;
    }
    if(type==='decision'){
      if(!currentProject)return;
      const item=currentProject.decisions?.find(decision=>decision.id===id);
      title=item?'Edit decision':'Add decision';
      const links=state().tasks.filter(task=>task.projectId===selection||item?.taskIds.includes(task.id));
      fields=`<label>Decision<input name="name" maxlength="120" required value="${escape(item?.name)}"></label>
        <label>Date<input name="date" type="date" required value="${item?.date||dayKey()}"></label>
        <label>Why did you decide this?<textarea name="reason" rows="4" required maxlength="3000">${escape(item?.reason)}</textarea></label>
        <label>Milestone<select name="milestoneId"><option value="">None</option>${(currentProject.milestones||[]).map(milestone=>
          `<option value="${escape(milestone.id)}" ${item?.milestoneId===milestone.id?'selected':''}>${escape(milestone.name)}</option>`).join('')}</select></label>
        <fieldset class="milestone-links"><legend>Affected tasks</legend>${links.map(task=>
          `<label class="planner-check-label"><input type="checkbox" name="task" value="${escape(task.id)}" ${item?.taskIds.includes(task.id)?'checked':''}> ${escape(task.text)}</label>`).join('')||'<p>No tasks in this project yet.</p>'}</fieldset>
        <p role="alert" id="decision-error" hidden></p>`;
      extra='<button type="button" data-manage="decisions">Back to decision log</button>';
    } else if(type==='milestone-detail'){
      const milestone=currentProject?.milestones?.find(item=>item.id===id);
      if(!milestone)return;
      dialog.innerHTML=milestoneDetail(milestone,currentProject.id);
      dialog.setAttribute('aria-labelledby','planner-dialog-title');
      if(!dialog.open)dialog.showModal();
      dialog.querySelector('h3').focus();
      return;
    } else if(type==='milestones'){
      if(!currentProject)return;
      dialog.innerHTML=milestoneList(currentProject);
      dialog.setAttribute('aria-labelledby','planner-dialog-title');
      if(!dialog.open)dialog.showModal();
      dialog.querySelector('[data-manage="milestone"]')?.focus();
      return;
    } else if(type==='milestone'){
      if(!currentProject)return;
      const milestone=currentProject.milestones?.find(item=>item.id===id);
      const selected=new Set(milestone?.taskIds||[]);
      const tasks=state().tasks.filter(task=>task.projectId===currentProject.id||selected.has(task.id));
      const links=tasks.map(task=>`<label class="planner-check-label"><input type="checkbox" name="task" value="${escape(task.id)}" ${selected.has(task.id)?'checked':''}> ${escape(task.text)}</label>`);
      for(const missing of selected){
        if(!tasks.some(task=>task.id===missing))links.push(`<label class="planner-check-label"><input type="checkbox" name="task" value="${escape(missing)}" checked> Removed task</label>`);
      }
      title=milestone?'Edit milestone':'Add milestone';
      fields=`<label>Milestone name<input name="name" maxlength="100" required value="${escape(milestone?.name)}"></label>
        <label>Target date<input type="date" name="date" required value="${escape(milestone?.date||dayKey())}"></label>
        <fieldset class="milestone-links"><legend>Linked tasks</legend>${links.join('')||'<p>Add tasks to this project to link them here.</p>'}</fieldset>`;
      extra='<button type="button" data-manage="milestones">Back</button>';
      if(milestone)extra+='<button type="submit" value="remove" formnovalidate>Remove milestone</button>';
    } else if(type==='weekly-goals'){
      if(!project)return;
      title='Weekly project goals';
      fields=`<p>${escape(project.name)}</p>
        <label>Focus minutes per week<input type="number" name="focusMinutes" min="1" max="10080" step="1" value="${project.weeklyGoals?.focusMinutes||''}"></label>
        <label>Chapters per week<input type="number" name="chapters" min="1" max="1000" step="1" value="${project.weeklyGoals?.chapters||''}"></label>
        <p>Leave a target blank to remove it. For reading progress, select this project when saving an Annotate log.</p>`;
    } else if (type==='project') {
      title=project?'Project settings':'Add project';
      fields=`<label>Project name<input name="name" maxlength="80" required value="${escape(project?.name)}"></label><label>Color<input name="color" type="color" value="${escape(project?.color||'#8dbfab')}"></label><label class="planner-check-label"><input type="checkbox" name="favorite" ${project?.favorite?'checked':''}> Add to favorites</label>`;
      if (project) extra=`<button type="submit" value="archive">${project.archived?'Restore project':'Archive project'}</button>`;
    } else if (type==='section') {
      if (!currentProject) return;
      const section=currentProject.sections.find(item=>item.id===id);
      title=section?'Edit section':'Add section';
      fields=`<label>Section name<input name="name" maxlength="80" required value="${escape(section?.name)}"></label>`;
      if (section) extra='<button type="submit" value="remove" formnovalidate>Remove section</button>';
    } else if (type==='filter') {
      title=filter?'Edit filter':'Add filter';
      fields=`<label>Filter name<input name="name" maxlength="80" required value="${escape(filter?.name)}"></label><label>Query<input name="query" maxlength="180" required value="${escape(filter?.query)}" placeholder="today &amp; p1 | %reading"></label><p>Use dates, #projects, %labels, p1–p4, overdue, undated, recurring, estimate&lt;=30, or due-this-week. Use | for alternatives and ! to exclude.</p>
        <label class="planner-check-label"><input type="checkbox" name="pinned" ${filter?.pinned?'checked':''}> Pin in Planner</label>`;
      if (filter) extra='<button type="submit" value="remove" formnovalidate>Remove filter</button>';
    } else if (type==='import') {
      title='Import Todoist project';
      fields='<label>Todoist project CSV<input type="file" name="csv" accept=".csv,text/csv" required></label><label>Project name (optional)<input name="name" maxlength="80" placeholder="Use the filename"></label><p>Imports a new project. Unsupported schedule text is kept in the task description.</p><p role="alert" id="planner-import-error" hidden></p>';
    } else if(type==='calendar-export'){
      const start=timeLayout()?calendarDate():date;
      const defaultScope=project?'project':layout==='day'?'day':'week';
      title='Export calendar';
      fields=`<label>Scope<select name="scope">${['day','week','project'].map(scope=>`<option value="${scope}" ${scope===defaultScope?'selected':''}>${scope[0].toUpperCase()+scope.slice(1)}</option>`).join('')}</select></label>
        <label>Date<input type="date" name="date" required value="${dayKey(start)}"></label>
        <label data-export-project ${project?'':'hidden'}>Project<select name="projectId" required ${project?'':'disabled'}><option value="">Choose a project</option>
          ${state().projects.map(item=>`<option value="${escape(item.id)}" ${item.id===project?.id?'selected':''}>${escape(item.name)}</option>`).join('')}</select></label>
        <label data-export-project ${project?'':'hidden'}>Through<input type="date" name="endDate" required ${project?'':'disabled'} value="${dayKey(shiftDay(start,29))}"></label>
        <label class="planner-check-label" data-export-events ${project?'hidden':''}><input type="checkbox" name="includeEvents" checked> Include calendar events</label>
        <p>Week exports use Monday through Sunday. Project exports include its timed task blocks in the selected date range.</p>
        <p id="calendar-export-error" role="alert" hidden></p>`;
    } else if (type==='calendar-import') {
      title='Import calendar';
      calendarImportDraft=null;
      const sources=calendarCatalog([],state().calendarEvents,state().calendarImports);
      fields=`<label>iCalendar file<input type="file" name="calendar" accept=".ics,text/calendar" required></label>
        ${sources.length?`<label>Import into<select name="source"><option value="">Match the filename</option>${sources.map(item=>`<option value="${escape(item.source)}">${escape(item.name)}</option>`).join('')}</select></label>`:''}
        <p>Choose a fresh .ics file from your calendar provider. For Canvas, download it from Calendar → Calendar Feed.</p>
        <p><a href="https://community.instructure.com/en/kb/articles/662804-how-do-i-view-the-calendar-ical-feed-to-subscribe-to-an-external-calendar" target="_blank" rel="noopener noreferrer">Canvas calendar instructions ↗</a></p>
        <p role="alert" id="planner-import-error" hidden></p><div id="calendar-import-preview" hidden></div>
        ${sources.map(item=>`<div class="import-source"><div><strong>${escape(item.name)}</strong><small>${escape(importFreshness(item.importedAt).label)}</small></div>
          <button type="button" data-remove-calendar="${escape(item.source)}">Remove</button></div>`).join('')}`;
    } else if (type==='project-thoughts') {
      if(!currentProject)return;
      dialog.innerHTML=`<header><h3 id="planner-dialog-title">${escape(currentProject.name)} · Thoughts</h3><button type="button" data-dialog-close aria-label="Close dialog">×</button></header><div class="project-thoughts">${(currentProject.thoughts||[]).map(note=>{
        const context=cleanCaptureContext(note.context);
        const captured=context?.block?`${context.title} · ${plainDate(context.block.occurrence)} at ${scheduledTime(context.block.time)}`:context?.title;
        return `<article ${note.key===id?'data-thought-target tabindex="-1"':''}><time>${escape(new Date(note.createdAt).toLocaleDateString())}</time><p>${escape(note.text)}</p>${captured?`<small>Captured during ${escape(captured)}</small>`:''}</article>`;
      }).join('')}</div>`;
      dialog.setAttribute('aria-labelledby','planner-dialog-title');
      dialog.showModal();
      dialog.querySelector('[data-thought-target]')?.focus();
      return;
    } else if (type==='label') {
      title=id?'Edit label':'Add label'; fields=`<label>Label name<input name="name" maxlength="40" required value="${escape(id)}"></label>`;
      if (id) extra='<button type="submit" value="remove" formnovalidate>Remove label</button>';
    } else {
      title='Reschedule overdue tasks'; fields=`<label>New date<input name="date" type="date" required min="${dayKey()}" value="${dayKey()}"></label><p>Pinned study blocks stay in place.</p>
        <button type="button" class="schedule-tomorrow" data-planner-tomorrow>Tomorrow</button>`;
    }
    dialog.innerHTML=`<form data-manage-form="${type}" data-value="${escape(id)}"><header><h3 id="planner-dialog-title">${title}</h3><button type="button" data-dialog-close aria-label="Close dialog">×</button></header>${fields}<footer>${extra}<button class="planner-primary" type="submit" value="save">${type==='reschedule'?'Reschedule':type==='calendar-export'?'Download .ics':type==='calendar-import'?'Preview import':type.endsWith('import')?'Import':'Save'}</button></footer></form>`;
    dialog.setAttribute('aria-labelledby','planner-dialog-title');
    if(!dialog.open)dialog.showModal();
    if(type==='milestone')dialog.querySelector('[name="name"]').focus();
  }

  async function importCalendar(form,fields){
    const file=fields.get('calendar'),button=form.querySelector('[type="submit"]');
    const error=form.querySelector('#planner-import-error');
    const request=++calendarImportRequest;
    error.hidden=true;button.disabled=true;
    try{
      if(!file?.size||file.size>2_000_000)throw new Error('Choose a nonempty .ics file smaller than 2 MB.');
      const data=parseCalendarImport(await file.text());
      if(!dialog.open||!form.isConnected||request!==calendarImportRequest)return;
      const source=fields.get('source')||file.name.slice(0,150);
      const known=calendarCatalog([],state().calendarEvents,state().calendarImports).some(item=>item.source===source);
      if(!known&&!data.events.length)throw new Error(data.skipped?'No supported events were found in this file.':'No calendar events were found.');
      calendarImportDraft={form,data,source,keepMissing:false,expanded:new Set()};
      renderImportPreview();
      form.querySelector('#import-preview-heading').focus();
    }catch(cause){error.textContent=cause.message;error.hidden=false;}
    finally{button.disabled=false;}
  }

  const sourceEvents=(events,source)=>events.filter(event=>!event.manual&&(event.source||'Imported calendar')===source);
  function importEventLabel(event){
    if(event.day)return `${plainDate(event.day)} · All day`;
    const start=new Date(event.start),end=new Date(event.end);
    return `${shortDay(start)} · ${reviewClock(start)}–${dayKey(start)!==dayKey(end)?reviewStamp(end):reviewClock(end)}`;
  }
  function renderImportPreview(message=''){
    const draft=calendarImportDraft,container=draft.form.querySelector('#calendar-import-preview');
    const {data,source,keepMissing,expanded}=draft;
    const result=previewCalendarImport(state().calendarEvents,data,source,new Date(),keepMissing);
    draft.snapshot=JSON.stringify(sourceEvents(state().calendarEvents,source));
    draft.reviewed=JSON.stringify([result.added,result.changed,result.canceled]);
    const details=(key,label,items,describe)=>`<details ${expanded.has(key)||items.length&&items.length<=5?'open':''}><summary>${label} <strong>${items.length}</strong></summary>
      ${items.length?`<ul>${items.slice(0,expanded.has(key)?items.length:25).map(describe).join('')}</ul>`:'<p>None</p>'}
      ${items.length>25&&!expanded.has(key)?`<button type="button" data-import-expand="${key}">Show all ${items.length}</button>`:''}</details>`;
    container.hidden=false;
    container.innerHTML=`<h4 id="import-preview-heading" tabindex="-1">Review changes for ${escape(source)}</h4>
      ${message?`<p role="status">${escape(message)}</p>`:''}
      ${details('added','New',result.added,event=>`<li><strong>${escape(event.title)}</strong><small>${escape(importEventLabel(event))}</small></li>`)}
      ${details('changed','Changed',result.changed,({before,after})=>`<li><strong>${escape(before.title===after.title?after.title:`${before.title} → ${after.title}`)}</strong>
        <small>Before · ${escape(importEventLabel(before))}</small><small>After · ${escape(importEventLabel(after))}</small>
        ${before.description!==after.description?'<small>Notes changed</small>':''}</li>`)}
      ${details('canceled','Canceled or removed',result.canceled,({event,explicit})=>`<li><strong>${escape(event.title)}</strong>
        <small>${escape(importEventLabel(event))} · ${explicit?'Marked canceled':'Missing from this file'}</small></li>`)}
      <label class="planner-check-label"><input type="checkbox" name="keepMissing" ${keepMissing?'checked':''}> Keep events missing from this file</label>
      <p>Use this option for a partial export. Events marked canceled still come off the calendar.</p>
      ${data.skipped?`<p>Skipped ${data.skipped} unsupported entries. Their known events are kept.</p>`:''}
      <button class="planner-primary" type="button" data-apply-calendar-import>Apply import</button>`;
  }
  function applyCalendarImport(){
    const draft=calendarImportDraft;
    if(!draft?.form.isConnected)return;
    const {data,source,keepMissing,form}=draft;
    const result=previewCalendarImport(state().calendarEvents,data,source,new Date(),keepMissing);
    if(draft.snapshot!==JSON.stringify(sourceEvents(state().calendarEvents,source))||
      draft.reviewed!==JSON.stringify([result.added,result.changed,result.canceled])){
      renderImportPreview('The calendar changed. Review these changes before applying.');
      form.querySelector('#import-preview-heading').focus();return;
    }
    const error=form.querySelector('#planner-import-error');
    if(result.events.length>10000){
      error.textContent='Remove an existing calendar before exceeding 10,000 calendar events.';error.hidden=false;return;
    }
    const current=state(),previous={calendarEvents:current.calendarEvents,calendarImports:current.calendarImports};
    current.calendarEvents=result.events;
    current.calendarImports=[...current.calendarImports.filter(item=>item.id!==source),{id:source,importedAt:Date.now()}];
    if(!commit()){
      Object.assign(current,previous);render();
      error.textContent='Calendar could not be saved. Try again.';error.hidden=false;return;
    }
    dialog.close();$('#planner-heading').focus({preventScroll:true});
    notify(`Calendar imported. ${result.added.length} new · ${result.changed.length} changed · ${result.canceled.length} removed.`);
  }

  async function importProject(form,fields) {
    const file=fields.get('csv'), button=form.querySelector('[type="submit"]');
    const error=form.querySelector('#planner-import-error');
    button.disabled=true;
    try {
      if (!file?.size||file.size>1_000_000) throw new Error('Choose a nonempty CSV smaller than 1 MB.');
      const csv=await file.text();
      if (!dialog.open||!form.isConnected) return;
      const name=(String(fields.get('name')||'').trim()||file.name.replace(/\.csv$/i,'')).slice(0,80);
      const result=importTodoistProject(csv,name);
      state().projects.push(result.project);
      state().tasks.push(...result.tasks);
      view='project'; selection=result.project.id; selectLayout(defaultLayout(),false); quick=null;
      dialog.close(); commit();
      $('#planner-heading').focus({preventScroll:true});
      notify(`Imported ${result.tasks.length} tasks.${result.unmappedDates?` ${result.unmappedDates} schedules were saved as text.`:''}`);
    } catch (cause) {
      error.textContent=cause.message; error.hidden=false;
    } finally { button.disabled=false; }
  }

  function saveDialog(form,action) {
    const type=form.dataset.manageForm,id=form.dataset.value, fields=new FormData(form);
    if(type==='decision'){
      const project=state().projects.find(item=>item.id===selection);
      if(!project)return;
      const item=projectDecision({id:id||blankId(),name:fields.get('name'),date:fields.get('date'),reason:fields.get('reason'),
        milestoneId:fields.get('milestoneId'),taskIds:fields.getAll('task')});
      const error=form.querySelector('#decision-error');
      if(!item){error.hidden=false;error.textContent='Enter a decision, date, and reason.';return;}
      const before=project.decisions||[];
      if(id&&!before.some(record=>record.id===id)){error.hidden=false;error.textContent='This decision was removed.';return;}
      project.decisions=[...before.filter(record=>record.id!==item.id),item];
      if(!commit()){project.decisions=before;return;}
      showDialog('decisions','',$('[data-manage="decisions"]'));notify('Decision saved.');return;
    }
    if (type==='import') return importProject(form,fields);
    if (type==='calendar-import') return importCalendar(form,fields);
    if(type==='calendar-export'){
      const options={...Object.fromEntries(fields),includeEvents:fields.has('includeEvents')};
      try{
        const {content,count,first}=exportCalendar(options.scope==='project'?state().tasks:activeTasks(),state().calendarEvents,options);
        const url=URL.createObjectURL(new Blob([content],{type:'text/calendar;charset=utf-8'}));
        const download=document.createElement('a');
        download.href=url;download.download=`yin-yang-${options.scope}-${first}.ics`;
        dialog.append(download);download.click();download.remove();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
        dialog.close();notify(`Exported ${count} calendar ${count===1?'item':'items'}.`);
      }catch(error){
        const message=form.querySelector('#calendar-export-error');message.hidden=false;message.textContent=error.message;
      }
      return;
    }
    const name=String(fields.get('name')||'').trim();
    const projects=state().projects, filters=state().plannerFilters;
    if (action==='save'&&!['reschedule','weekly-goals'].includes(type)&&!name) {
      const input=form.elements.name;
      input.setCustomValidity('Enter a name.'); input.reportValidity(); return;
    }
    const rescheduleUndos=[];
    if(type==='weekly-goals'){
      const project=projects.find(item=>item.id===id);
      if(!project)return;
      const previous=project.weeklyGoals;
      project.weeklyGoals=Object.fromEntries(['focusMinutes','chapters'].filter(key=>fields.get(key))
        .map(key=>[key,Number(fields.get(key))]));
      if(!commit()){project.weeklyGoals=previous;render();return;}
      dialog.close();
      ($(`[data-manage="weekly-goals"][data-value="${CSS.escape(id)}"]`)||$('#planner-heading')).focus({preventScroll:true});
      notify('Weekly goals saved.');
      return;
    }
    if(type==='milestone'){
      const project=projects.find(item=>item.id===selection);
      if(!project)return;
      const previous=project.milestones||[];
      if(id&&!previous.some(item=>item.id===id))return;
      if(action==='remove'){
        project.milestones=previous.filter(item=>item.id!==id);
      }else{
        const item=projectMilestone({id:id||blankId(),name,date:fields.get('date'),taskIds:fields.getAll('task')});
        if(!item){
          form.elements.date.setCustomValidity('Choose a valid target date.');
          form.elements.date.reportValidity();
          return;
        }
        project.milestones=id?previous.map(old=>old.id===id?item:old):[...previous,item];
      }
      if(!commit()){project.milestones=previous;render();return;}
      showDialog('milestones','',$('[data-manage="milestones"]'));
      return;
    } else if (type==='project') {
      const project=projects.find(item=>item.id===id);
      if (action==='archive'&&project) {
        project.archived=!project.archived;
        if (project.archived&&state().tasks.some(task=>task.projectId===project.id&&task.id===state().activeTask)) state().activeTask=null;
      }
      else {
        const values={name,color:fields.get('color'),favorite:fields.has('favorite')};
        if (project) Object.assign(project,values);
        else {
          const created={id:blankId(),sections:[],...values};
          projects.push(created); view='project'; selection=created.id; selectLayout(defaultLayout(),false);
        }
      }
    } else if (type==='section') {
      const project=projects.find(item=>item.id===selection);
      if (project) {
        const section=project.sections.find(item=>item.id===id);
        if (section&&action==='remove') {
          project.sections=project.sections.filter(item=>item.id!==id);
          for (const task of state().tasks.filter(item=>item.projectId===project.id&&item.sectionId===id)) task.sectionId='';
        } else if (section) section.name=name;
        else project.sections.push({id:blankId(),name});
      }
    } else if (type==='filter') {
      const existing=filters.find(item=>item.id===id);
      if (action==='remove') state().plannerFilters=filters.filter(item=>item.id!==id);
      else{
        const values={name,query:String(fields.get('query')).trim(),pinned:fields.has('pinned')};
        if(existing)Object.assign(existing,values);
        else filters.push({id:blankId(),...values});
      }
    } else if (type==='label') {
      const labels=state().plannerLabels.filter(label=>label!==id);
      if (action!=='remove') labels.push(name);
      state().plannerLabels=[...new Set(labels)];
      for (const task of state().tasks.filter(item=>item.labels?.includes(id))) task.labels=[...new Set(task.labels.flatMap(label=>label===id?(action==='remove'?[]:[name]):[label]))];
      if (view==='label') { view='filters'; selection=''; selectLayout(defaultLayout(),false); }
    } else {
      const now=new Date(), target=fields.get('date');
      for (const task of activeTasks()) {
        if (!overdueDate(task,now)||changesPinnedSchedule(task,{...task,date:target})) continue;
        const finishUndo=captureTaskChange(task,['date']);
        task.date=target;
        const undo=finishUndo();
        if (undo) rescheduleUndos.push(undo);
      }
    }
    dialog.close();
    const saved=commit();
    $('#planner-heading').focus({preventScroll:true});
    if(rescheduleUndos.length){
      const undo=groupScheduleUndos(rescheduleUndos);
      if(saved)notify('Overdue tasks rescheduled.',undo);
      else{undo(state());render();}
    }
  }

  root.addEventListener('click',event=>{
    const button=event.target.closest('button');
    const preset=button&&workViewPresets[button.dataset.pinWorkView];
    if(preset){
      const prior=state().plannerFilters;
      const existing=prior.find(item=>item.query===preset.query);
      const filter={id:existing?.id||blankId(),...preset,...existing,pinned:true};
      state().plannerFilters=existing?prior.map(item=>item===existing?filter:item):[...prior,filter];
      if(!commit()){state().plannerFilters=prior;render();return;}
      setView('filter',filter.id);return;
    }
    if (!button) return;
    if(handleTaskCaptureClick(button))return;
    const data=button.dataset;
    if('plannerToggleCompleted' in data){
      completed.checked=!completed.checked;
      render();
      $('[data-planner-toggle-completed]')?.focus({preventScroll:true});
      return;
    }
    if(data.workloadCapacity){
      if(setDayCapacity(data.workloadCapacity)){
        renderContent();
        $(`[data-workload-capacity="${data.workloadCapacity}"]`)?.focus({preventScroll:true});
      }
      return;
    }
    if(data.capacityTask)return editTask(data.capacityTask,button);
    if('plannerTomorrow' in data){button.form.elements.date.value=dayKey(shiftDay(new Date(),1));return;}
    if(data.useFallback){
      const task=state().tasks.find(item=>item.id===data.useFallback);
      if(!task||!waitingDecisionDue(task.waitingFor,dayKey()))return;
      const previous={waitingFor:task.waitingFor,resumeNote:task.resumeNote};
      const capture=captureTaskChange(task,['waitingFor','resumeNote']);
      Object.assign(task,{waitingFor:null,resumeNote:previous.waitingFor.fallback});
      if(!commit()){Object.assign(task,previous);render();return;}
      $('#planner-heading').focus({preventScroll:true});
      notify('Fallback saved as the next step. Task marked ready.',capture());return;
    }
    if(data.waitingReady){
      const task=state().tasks.find(item=>item.id===data.waitingReady);
      if(!task?.waitingFor)return;
      const undo=markWaitingTaskReady(task,commit);
      if(!undo){render();return;}
      $('#planner-heading').focus({preventScroll:true});
      notify('Task marked ready.',undo);return;
    }
    if('bundleNew' in data||data.bundleEdit)return editBundle(data.bundleEdit);
    if(data.bundleStart)return startBundle(data.bundleStart);
    if('bundleStop' in data)return stopBundle(button);
    if(data.projectExams)return openExamPlans(data.projectExams,button);
    if('finishProject' in data){
      const project=state().projects.find(item=>item.id===selection&&!item.archived);
      if(view==='project'&&project&&finishProject(project)){
        renderProjectOverview(project);
        $('#project-growth-status')?.focus({preventScroll:true});
      }
      return;
    }
    if(data.projectResources)return openResources(data.projectResources,button);
    if(data.resumeProject)return resumeProject(data.resumeProject);
    if(data.importExpand&&calendarImportDraft?.form.isConnected){
      calendarImportDraft.expanded.add(data.importExpand);renderImportPreview();
      $('#import-preview-heading')?.focus();return;
    }
    if('applyCalendarImport' in data)return applyCalendarImport();
    if(data.removeCalendar){
      const source=data.removeCalendar;
      const current=state(), previous={calendarEvents:current.calendarEvents,calendarImports:current.calendarImports};
      const removed=sourceEvents(previous.calendarEvents,source),record=previous.calendarImports.find(item=>item.id===source);
      current.calendarEvents=previous.calendarEvents.filter(event=>!removed.includes(event));
      current.calendarImports=previous.calendarImports.filter(item=>item!==record);
      if(!commit()){Object.assign(current,previous);render();return;}
      dialog.close();$('#planner-heading').focus({preventScroll:true});
      const details=removed.map(event=>({title:event.title,before:undoEventTime(event),after:'Event removed'}));
      return notify('Imported calendar removed.',withUndoDetails(latest=>{
        if(latest.calendarImports.some(item=>item.id===source)||sourceEvents(latest.calendarEvents,source).length)return false;
        const ids=new Set(latest.calendarEvents.map(event=>event.id));
        if(removed.some(event=>ids.has(event.id)))return false;
        latest.calendarEvents.push(...removed);
        if(record)latest.calendarImports.push(record);
        return Boolean(removed.length||record);
      },details.length?details:[{title:source,before:'Calendar imported',after:'Import removed'}]));
    }
    if(Object.hasOwn(data,'useWeekRepair')&&view==='review'){
      const form=button.form,draft=readPendingDecision(form),now=new Date();
      if(!draft)return;
      const result=reviewWeeklyDecision(state(),draft,now);
      const repaired=repairWeeklyDecision(state(),draft,result,now);
      if(!repaired){updatePendingPreview(form,draft);return;}
      const fields=form.elements;
      if(repaired.kind==='fix'){
        fields.day.value=repaired.day;
        fields.time.value=repaired.time;
      }else{
        fields.from.value=repaired.from;
        form.dataset.eventId=repaired.eventId||'';
        if(repaired.change==='time')fields.value.value=repaired.value;
        else if(fields.startTime)fields.startTime.value=repaired.startTime||'';
      }
      updatePendingPreview(form,readPendingDecision(form));
      form.querySelector('[value="apply"]').focus();
      return;
    }
    if(Object.hasOwn(data,'discardWeekDecision')&&view==='review'){
      const saved=state().weeklyDecision;
      state().weeklyDecision=null;
      if(!commit()){state().weeklyDecision=saved;renderContent();return;}
      renderContent();$('#planner-heading').focus({preventScroll:true});notify('Saved decision discarded.');return;
    }
    if(data.reviewStep){
      reviewVisualSelection='';
      weeklyEditSelection='';
      deferredEdit=null;
      reviewWeek=data.reviewStep==='0'?new Date():shiftDay(reviewWeek,Number(data.reviewStep));
      renderContent();content.querySelector(`[data-review-step="${data.reviewStep}"]`)?.focus();return;
    }
    if(data.weekEdit||Object.hasOwn(data,'cancelWeekEdit')){
      const selected=data.weekEdit;
      weeklyEditSelection=weeklyEditSelection===selected?'':selected||'';
      const top=content.scrollTop;
      renderContent();content.scrollTop=top;
      ($('#weekly-next-edit-form input[name="value"]')||$('#weekly-next-edits-title'))?.focus({preventScroll:true});return;
    }
    if(data.weekPoint&&reviewVisualPoints.has(data.weekPoint)){
      reviewVisualSelection=data.weekPoint;
      for(const point of content.querySelectorAll('[data-week-point]'))point.setAttribute('aria-pressed',String(point===button));
      const detail=$('#weekly-visual-detail');
      detail.innerHTML=weeklyVisualDetail();detail.focus();
      return;
    }
    if(data.weekTask)return editTask(data.weekTask,button);
    if(data.weekDeferredAction&&view==='review'){
      const id=button.closest('[data-week-deferred-id]').dataset.weekDeferredId,top=content.scrollTop;
      const task=state().tasks.find(item=>item.id===id),kind=data.weekDeferredAction;
      if(!task||task.done||task.skipped)return;
      if(kind==='optional'&&!task.optional){
        const capture=captureTaskChange(task,['optional']);
        task.optional=true;
        const undo=capture();
        if(!commit()){undo?.(state());renderDeferredEdit(id,top,'[data-week-deferred-action="optional"]');return;}
        deferredEdit=null;renderDeferredEdit(id,top,'[data-week-task]');
        notify(`Marked ${task.text} optional.`,undo);return;
      }
      deferredEdit=kind==='cancel'?null:{id,kind};
      renderDeferredEdit(id,top,kind==='cancel'?'[data-week-deferred-action="split"]':
        kind==='split'?'[name="title"]':'[name="day"]');return;
    }
    if(view==='review'&&Object.hasOwn(weeklyTimeKinds,data.reviewTimeKind)){
      reviewTimeKind=reviewTimeKind===data.reviewTimeKind?'':data.reviewTimeKind;
      renderContent();
      $(`[data-review-time-kind="${data.reviewTimeKind}"]`)?.focus({preventScroll:true});return;
    }
    if(Object.hasOwn(data,'printWeek')&&view==='review'){openWeeklyPrint(reviewWeek,button);return;}
    if(data.reviewCarry){
      const task=state().tasks.find(item=>item.id===data.reviewCarry);
      if(!task)return;
      if(changesPinnedSchedule(task,{...task,date:dayKey()}))return notify('Use Edit block in Calendar to move a pinned block.');
      const finish=captureTaskChange(task,['date']);
      task.date=dayKey();commit();$('#planner-heading').focus({preventScroll:true});return notify('Task moved to today.',finish());
    }
    if (data.calendarLayout&&data.calendarLayout!==layout) return setCalendarLayout(data.calendarLayout);
    if (data.plannerView) return setView(data.plannerView,data.value);
    if (data.fold) {
      const folded=state().settings.sidebarLayout.plannerFolded;
      const open=folded.includes(data.fold);
      if(!saveSidebarLayout({plannerFolded:open?folded.filter(key=>key!==data.fold):[...folded,data.fold]}))return;
      button.setAttribute('aria-expanded',String(open));
      $(`#planner-group-${data.fold}`).hidden=!open;
      return;
    }
    if ('reportExport' in data) return exportReport();
    if (data.reportTask) return editTask(data.reportTask,button);
    if(data.projectChangeTask){
      if(state().tasks.some(task=>task.id===data.projectChangeTask))return editTask(data.projectChangeTask,button);
      return notify('This task has since been removed.');
    }
    if(data.projectChangeResource){
      const project=state().projects.find(item=>item.id===selection);
      if(project?.resources?.some(note=>note.id===data.projectChangeResource))return openResources(project.id,button,data.projectChangeResource);
      return notify('This note has since been removed.');
    }
    if('projectChangesReview' in data){
      const project=state().projects.find(item=>item.id===selection);
      if(project)return renderProjectChanges(project,true);
    }
    if (data.plannerStep) {
      if (data.plannerStep==='0') date=new Date();
      else if (layout==='month') date=new Date(date.getFullYear(),date.getMonth()+Math.sign(Number(data.plannerStep)),1);
      else date=shiftDay(date,Number(data.plannerStep));
      quick=null; content.scrollLeft=0; return render();
    }
    if (button.id==='planner-toggle-sidebar') {
      if(smallScreen.matches)root.classList.toggle('planner-sidebar-open');
      else if(!saveSidebarLayout({plannerCompact:!state().settings.sidebarLayout.plannerCompact}))return;
      syncSidebar(); return;
    }
    if ('plannerAdd' in data) return add(button);
    if ('quickCancel' in data) {
      const key=quick?.key;
      quick=null;quickDrafts.delete(layoutKey());render();
      (key&&root.querySelector(`[data-planner-add][data-key="${CSS.escape(key)}"]`)||$('#planner-heading')).focus({preventScroll:true});
      return;
    }
    if ('quickDetails' in data) {
      const defaults=quickTask(quick.draft,quick.defaults,state().projects)||{...quick.defaults,text:quick.draft};
      quick=null;quickDrafts.delete(layoutKey());render();return editTask(null,$('#planner-heading'),defaults);
    }
    if(data.milestoneTask){
      const anchor=dialogAnchor?.isConnected?dialogAnchor:$('#planner-heading');
      dialogAnchor=null;dialog.close();
      return editTask(data.milestoneTask,anchor);
    }
    if('mapJump' in data){
      const next=$('[data-map-next]');
      next?.scrollIntoView({inline:'nearest',block:'nearest'});
      next?.focus({preventScroll:true});
      return;
    }
    if (data.manage) return showDialog(data.manage,data.value||'',dialog.contains(button)?dialogAnchor:button);
    if ('dialogClose' in data) return dialog.close();
    if (data.monthDay) {
      setCalendarLayout(view==='calendar'?'day':'calendar',parseDay(data.monthDay));
      $('#calendar-scroll').focus({preventScroll:true});
      return;
    }
    if (data.calendarEvent && button.classList.contains('planner-month-event')) return openBlock(button);
    if ('monthTask' in data) return editTask(data.task,button);
    const card=button.closest('.planner-task');
    if ('openTime' in data) return openBlock(button);
    if (!card) return;
    const task=state().tasks.find(item=>item.id===card.dataset.task);
    if (!task) return;
    if ('editTask' in data) return editTask(task.id,button);
    if ('taskMenu' in data) return taskMenu(task.id,button);
    if ('completeTask' in data) {
      if(task.skipped)return;
      const restoreFocus=preserveTaskCheckFocus(button,()=>content.querySelectorAll('.planner-task [data-complete-task]'),()=>$('#planner-heading'));
      const day=parseDay(card.dataset.occurrence), done=taskStatus(task,day)!=='done';
      const undo=completeTask(task,done,day,button);
      const saved=commit();
      if(!saved){undo?.(state());render();}
      restoreFocus();
      if(saved)notify(done?'Task completed.':'Task reopened.',undo,`${done?'Completed':'Reopened'} ${task.text}`);
    }
  });


  root.addEventListener('input',event=>{
    const form=event.target.form;
    if(form?.id==='weekly-trial-form'&&event.target.name!=='allowOverlap')updateTrialDraft(form,event.target.name);
  });

  root.addEventListener('submit',event=>{
    const form=event.target;
    if(form.id==='weekly-trial-form'){
      event.preventDefault();
      const fail=message=>{const error=form.querySelector('[data-trial-error]');error.hidden=false;error.textContent=message;};
      const preview=currentTrial(form);
      if(!preview||trialPreviewKey(preview)!==weeklyTrialSeen){
        updateTrialDraft(form);
        return fail('The schedule changed. Review both dates again before booking.');
      }
      if(preview.rows.some(row=>row.conflicts.length)&&!form.elements.allowOverlap?.checked)
        return fail('Adjust the trial or confirm the listed conflicts.');
      const current=state(),prior={tasks:current.tasks,calendarEvents:current.calendarEvents,weeklyTrials:current.weeklyTrials};
      const {trial,tasks,calendarEvents}=startWeeklyTrial(current,preview);
      Object.assign(current,{tasks,calendarEvents,weeklyTrials:[...prior.weeklyTrials,trial]});
      if(!commit()){Object.assign(current,prior);renderContent();return;}
      renderContent();$('#weekly-trials-title')?.focus();
      notify('Trial booked for two occurrences.');
      return;
    }
    if(form.hasAttribute('data-finish-weekly-trial')){
      event.preventDefault();
      return finishTrialForm(form,event.submitter?.value==='kept'?'kept':'usual');
    }
    if(form.id==='weekly-pending-form'){
      event.preventDefault();
      const decision=readPendingDecision(form);
      const fail=message=>{const error=form.querySelector('[data-pending-week-error]');error.hidden=false;error.textContent=message;};
      if(!decision)return fail('Complete the draft fields before continuing.');
      if(event.submitter?.value==='save')return savePendingDecision(decision,fail);
      const result=reviewWeeklyDecision(state(),decision);
      if(result.error||result.signature!==weeklyDecisionSignature){
        updatePendingPreview(form,decision);
        return fail(result.error||'The Calendar changed. Review the updated preview before applying.');
      }
      if(decision.kind!=='split'&&result.warnings.length&&!form.elements.allowOverlap?.checked)
        return fail('Adjust the proposal or confirm the listed conflicts.');
      const undo=decision.kind==='series'?applyWeeklyEdit(state(),result.preview):
        decision.kind==='fix'?pinDeferredSlot(result.task,result.preview).undo:
          splitDeferredStep(state(),result.task,decision.step,decision.minutes)?.undo;
      if(!undo)return fail('This decision can no longer be applied.');
      const previous=state().weeklyDecision;
      state().weeklyDecision=null;
      if(!commit()){undo(state());state().weeklyDecision=previous;renderContent();return;}
      renderContent();$('#planner-heading').focus({preventScroll:true});notify('Saved decision applied.',undo);return;
    }
    if(form.id==='weekly-deferred-form'){
      event.preventDefault();
      const id=deferredEdit?.id,kind=deferredEdit?.kind,task=state().tasks.find(item=>item.id===id);
      const top=content.scrollTop;
      const fail=message=>{const error=form.querySelector('[data-deferred-error]');error.textContent=message;error.hidden=false;};
      if(!task||task.done||task.skipped)return fail('This task is no longer open.');
      if(event.submitter?.value==='later'){
        const fields=form.elements;
        return savePendingDecision({id,kind,title:task.text,minutes:fields.minutes.valueAsNumber,
          ...(kind==='split'?{step:fields.title.value.trim()}:{day:fields.day.value,time:fields.time.value})},fail);
      }
      if(kind==='split'){
        const timer=state().timer;
        if(timer.id&&(timer.block?.taskId||timer.taskSnapshot?.id)===id)return fail('Finish the current focus session before splitting this task.');
        const result=splitDeferredStep(state(),task,form.elements.title.value,form.elements.minutes.valueAsNumber);
        if(!result)return fail('Name the first step and enter a valid estimate.');
        if(!commit()){result.undo(state());renderDeferredEdit(id,top,'[name="title"]');return;}
        deferredEdit=null;renderDeferredEdit(id,top,'[data-week-task]');
        notify(`Created ${result.step.text} as the first step.`,result.undo);return;
      }
      const preview=selectedDeferredSlot(form,task);
      if(!preview||JSON.stringify(preview)!==deferredSlotSignature){
        updateDeferredSlot(form,preview);return fail('The booking changed. Review the updated slot.');
      }
      if(preview.conflicts.length&&!form.elements.allowOverlap?.checked)return fail('Choose another time or confirm the listed overlaps.');
      const {undo,blockId}=pinDeferredSlot(task,preview);
      if(!commit()){undo?.(state());renderDeferredEdit(id,top,'[name="day"]');return;}
      deferredEdit=null;renderDeferredEdit(id,top,'[data-week-task]');
      notify(`Fixed ${task.text} at ${scheduledTime(preview.time)} on ${plainDate(preview.day)}.`,undo,`Fixed a slot for ${task.text}`,{taskId:id,blockId,date:preview.day});
      return;
    }
    if(form.id==='weekly-next-edit-form'){
      event.preventDefault();
      const choice=weeklyEditSuggestions(state(),reviewWeek).find(item=>item.key===weeklyEditSelection);
      const preview=choice&&currentWeeklyEdit(form,choice);
      const fail=message=>{const error=form.querySelector('[data-week-edit-error]');error.hidden=false;error.textContent=message;};
      if(event.submitter?.value==='later'&&choice){
        const {id,title,type,eventId,from,kind}=choice;
        return savePendingDecision({id,title,type,eventId,from,kind:'series',change:kind,
          value:kind==='estimate'?form.elements.value.valueAsNumber:form.elements.value.value},fail);
      }
      if(!preview||weeklyEditSignature(preview)!==weeklyEditBaseline){
        updateWeeklyEditPreview(form,preview||null);
        fail('The schedule changed. Review the updated preview before applying.');return;
      }
      if(preview.rows.some(row=>row.conflicts.length)&&!form.elements.allowOverlap?.checked){
        fail('Adjust the proposal or confirm the listed conflicts.');return;
      }
      const undo=applyWeeklyEdit(state(),preview);
      if(!commit()){undo?.(state());renderContent();return;}
      weeklyEditSelection='';renderContent();$('#weekly-next-edits-title')?.focus({preventScroll:true});
      notify('Future occurrences updated.',undo,`Updated future occurrences of ${choice.title}`);
      return;
    }
    if(form.id==='study-capacity-form'){
      event.preventDefault();
      state().studyCapacity=Number(form.elements.minutes.value);
      commit();$('#study-capacity-form input')?.focus();return notify('Study capacity saved.');
    }
    if (form.matches('[data-manage-form]')) { event.preventDefault(); return saveDialog(form,event.submitter?.value||'save'); }
    if (!form.matches('[data-quick-form]')) return;
    event.preventDefault();
    const task=quickTask(form.elements.name.value,quick.defaults,state().projects);
    if (!task) { form.elements.name.setCustomValidity('Enter a task name.'); form.elements.name.reportValidity(); return; }
    if(!reviewTaskCapture(form,event.submitter))return;
    state().tasks.push(task);
    if (!state().activeTask&&taskStatus(task)==='todo') state().activeTask=task.id;
    quick.draft='';quick.cursor=null;quickDrafts.delete(layoutKey());commit();$('#planner-quick-name')?.focus({preventScroll:true});notify('Task added.');
  });

  root.addEventListener('input',event=>{
    const form=event.target.form;
    if(form?.id==='weekly-pending-form'&&event.target.name!=='allowOverlap'){
      updatePendingPreview(form,readPendingDecision(form));return;
    }
    if(form?.id==='weekly-deferred-form'&&form.elements.day&&['day','time','minutes'].includes(event.target.name)){
      updateDeferredSlot(form);return;
    }
    if(event.target.name==='value'&&event.target.form?.id==='weekly-next-edit-form'){
      updateWeeklyEditPreview(event.target.form);return;
    }
    const input=event.target;
    if (input.id==='planner-search') { query=input.value.trim(); renderContent(); }
    if (input.id==='planner-quick-name'&&quick) {
      quick.draft=input.value; input.setCustomValidity('');
      rememberQuickCursor(input);
      const {preview,hint}=quickScheduling(), region=input.form.querySelector('.schedule-preview');
      region.hidden=!preview;
      const markup=preview?.markup||'';
      if(region.innerHTML!==markup)region.innerHTML=markup;
      const estimate=input.form.querySelector('.estimate-suggestion');
      estimate.hidden=!hint;estimate.textContent=hint||'';
      input.form.querySelector('button[type="submit"]').textContent=preview?.overlaps.length?'Add with overlap':'Add task';
      updateTaskCaptureMatches(input.form);
    }
    if (input.closest('[data-manage-form]')) input.setCustomValidity?.('');
  });
  for(const type of ['select','keyup','focusout'])root.addEventListener(type,event=>{
    if(event.target.id==='planner-quick-name')rememberQuickCursor(event.target);
  });
  root.addEventListener('change',event=>{
    const target=event.target;
    if(Object.hasOwn(target.dataset,'overrunCompletion')){
      const {overrunCompletion:id,completedAt}=target.dataset;
      const previous=state().taskActivity;
      const completion=previous.find(item=>item.id===id&&item.at===Number(completedAt));
      const value=target.value;
      if(!completion||value&&!Object.hasOwn(overrunReasons,value)){
        renderContent();return;
      }
      const updated={...completion};
      if(value)updated.overrunReason=value;else delete updated.overrunReason;
      state().taskActivity=previous.map(item=>item===completion?updated:item);
      if(!commit()){
        state().taskActivity=previous;
        renderContent();
      }else notify(value?'Overrun reason saved.':'Overrun reason cleared.');
      const select=content.querySelector(`[data-overrun-completion="${CSS.escape(id)}"]`);
      if(select){
        select.closest('details').open=true;
        select.focus({preventScroll:true});
        select.scrollIntoView({block:'nearest'});
      }
      return;
    }
    if(target.dataset.rhythmFilter){
      const key=target.dataset.rhythmFilter;
      rhythmFilters[key]=key==='type'&&target.value==='all'?null:target.value;
      content.querySelector('[data-rhythm-results]').innerHTML=weeklyRhythmResults(activeTasks());
      return;
    }
    if(target.form?.dataset.manageForm==='calendar-import'){
      if(target.name==='keepMissing'&&calendarImportDraft?.form===target.form){
        calendarImportDraft.keepMissing=target.checked;renderImportPreview();$('[name="keepMissing"]')?.focus();
      }else if(target.name==='source'||target.name==='calendar'){
        calendarImportRequest++;calendarImportDraft=null;
        $('#calendar-import-preview').hidden=true;$('#planner-import-error').hidden=true;
      }
      return;
    }
    const input=event.target;
    if(input.name==='scope'&&input.form?.dataset.manageForm==='calendar-export'){
      const project=input.value==='project';
      for(const field of input.form.querySelectorAll('[data-export-project]')){
        field.hidden=!project;field.querySelector('input,select').disabled=!project;
      }
      input.form.querySelector('[data-export-events]').hidden=project;
    }
    if (input===layoutSelect) { selectLayout(input.value); quick=null; content.scrollLeft=0; return render(); }
    if (input.dataset.reportControl) {
      report[input.dataset.reportControl]=input.value;
      renderContent(); $(`#${input.id}`)?.focus({preventScroll:true}); return;
    }
    if (input===completed||input===sort) return render();
    if (input.id==='calendar-project') return setCalendarProject(input.value);
    if (input.id==='planner-jump-date'&&input.value) { date=parseDay(input.value); quick=null; content.scrollLeft=0; return render(); }
    if (!input.dataset.plannerSubtask) return;
    const card=input.closest('.planner-task');
    const task=state().tasks.find(item=>item.id===card.dataset.task);
    const sub=task?.subtasks.find(item=>item.id===input.dataset.plannerSubtask);
    if (sub) {
      sub.done=input.checked; expanded.add(task.id); commit();
      root.querySelector(`[data-planner-subtask="${CSS.escape(sub.id)}"]`)?.focus({preventScroll:true});
    }
  });
  root.addEventListener('toggle',event=>{
    const details=event.target;
    if (!details.matches('.planner-subtasks')||!details.isConnected) return;
    const id=details.closest('.planner-task').dataset.task;
    if (details.open) expanded.add(id); else expanded.delete(id);
  },true);
  dialog.addEventListener('close',()=>{if (dialogAnchor?.isConnected) dialogAnchor.focus({preventScroll:true});});

  const dropColumn=event=>event.target.closest('[data-board-day], [data-board-section]');
  root.addEventListener('dragover',event=>{
    const column=dropColumn(event);
    if (!column||!event.dataTransfer.types.includes(calendarDragType)) return;
    event.preventDefault(); column.classList.add('planner-drop');
  });
  root.addEventListener('dragleave',event=>{
    const column=dropColumn(event);
    if (column&&!column.contains(event.relatedTarget)) column.classList.remove('planner-drop');
  });
  root.addEventListener('drop',event=>{
    const column=dropColumn(event);
    if (!column||!event.dataTransfer.types.includes(calendarDragType)) return;
    event.preventDefault(); column.classList.remove('planner-drop');
    let id;
    try { id=JSON.parse(event.dataTransfer.getData(calendarDragType)).task; } catch { return; }
    const task=state().tasks.find(item=>item.id===id);
    if (!task) return;
    const finishUndo=captureTaskChange(task,['date','projectId','sectionId']);
    if (column.dataset.boardDay) {
      const target=parseDay(column.dataset.boardDay);
      if (task.repeat==='weekdays'&&[0,6].includes(target.getDay())) { notify('Choose a weekday for this repeating task.'); return; }
      if(changesPinnedSchedule(task,{...task,date:column.dataset.boardDay}))return notify('Use Edit block in Calendar to move a pinned block.');
      task.date=column.dataset.boardDay;
    } else {
      task.projectId=selection; task.sectionId=column.dataset.boardSection;
    }
    const undo=finishUndo();
    if (undo) {
      if(commit())notify('Task moved.',undo,`Moved ${task.text}`);
      else{undo(state());render();}
    }
  });

  document.addEventListener('keydown',event=>{
    if (root.hidden||root.inert||dialog.open||hasPanel()||event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.target.closest('input,textarea,select,[contenteditable]')) return;
    if (event.key.toLowerCase()==='q') {
      if(view==='calendar'&&calendarActivityMode()==='actual')return;
      event.preventDefault();
      if(view==='bundles'){editBundle();return;}
      if (view==='calendar') $('#planner-heading-actions [data-calendar-new]').click(); else add();
    }
    if (view==='calendar') return;
    if (event.key==='/'&&view!=='search') { event.preventDefault(); setView('search'); }
    if (event.shiftKey&&event.key.toLowerCase()==='v'&&!['filters','reporting','search','bundles'].includes(view)) {
      event.preventDefault(); selectLayout({board:'list',list:'calendar',calendar:'3days','3days':'month',month:'board'}[layout]); render();
    }
  });

  function checkReminders(now=new Date()) {
    if (document.hidden) return false;
    const minute=Math.floor(now.getTime()/60000);
    if (minute===reminderMinute) return false;
    reminderMinute=minute;
    const tasks=activeTasks(),today=dayKey(now);
    const followUps=tasks.filter(task=>!task.done&&task.waitingFor?.followUp&&task.waitingFor.followUp<=today&&!task.waitingFor.notified);
    const decisions=tasks.filter(task=>!task.done&&waitingDecisionDue(task.waitingFor,today)&&!task.waitingFor.decisionNotified);
    if (!followUps.length&&!decisions.length) return false;
    followUps.forEach(task=>{task.waitingFor.notified=true;});
    decisions.forEach(task=>{task.waitingFor.decisionNotified=true;});
    const messages=[];
    if(followUps.length)messages.push(followUps.length===1?`Follow up with ${followUps[0].waitingFor.subject} · ${followUps[0].text}`:`${followUps.length} waiting tasks are due for follow-up.`);
    if(decisions.length){
      messages.push(decisions.length===1?`Decision due for ${decisions[0].text}. Review the fallback in Planner → Waiting for.`:`${decisions.length} decisions are due in Planner → Waiting for.`);
      if(view==='waiting'&&!root.hidden)renderContent();
    }
    notify(messages.join(' · '));
    return true;
  }

  function setCalendarProject(value){
    calendarProject=value;
    render();
  }
  return {open,render,calendarTasks,checkReminders,setCalendarLayout,setCalendarProject,jumpMonth,focusQuickDraft,rememberQuickCursor,openProject:id=>setView('project',id),calendarAnchor:()=>date,
    retainProjectVisitForNote:()=>{keepProjectVisit=true;},
    leaveProjectVisit:()=>{if(!keepProjectVisit)projectVisitId='';keepProjectVisit=false;},
    refreshReporting:()=>{if (!root.hidden&&view==='reporting') renderContent();},calendarVisible:()=>!$('#planner-calendar-view').hidden};
}
