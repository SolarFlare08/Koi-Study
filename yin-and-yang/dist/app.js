import {STORAGE_KEY,freshState,loadState,remaining,startPause,startBlockFocus,skipPhase,reset,record,recoverTimer,consumeTimerWarning,dayCapacityModes,todayProgress,duration,formatDuration,formatTypedDuration,parseDuration,dayKey,taskOccursOn,taskStatus,taskCompletionId,recordTaskCompletion,taskEnergyLevels,taskFrequencies,taskCalendarColors,taskCalendarColor,taskColorAttributes,taskDisplayColor as resolveTaskColor,taskType,taskTypeOptions,taskTypeDefinition,loadTaskTypeCatalog,repeatSettings,taskPriority,createsDependencyCycle,dependentsWaitingOnlyOn,unfinishedPrerequisites,breakIdeaMinutes,breakIdeasThatFit,loadSoundtracks,startTaskTiming,resetTaskTiming,taskFinishBreak,overtimeElapsed,finishOvertime} from './state.js';
import {renderLandscape,blossomMarkup,animateLandscape,createShootingStars,eveningCamera,gardenFieldSketch,gardenGrowthMarkup,gardenLandmarkPositions,applySceneryAppearance,mountGardenPreview,applyGardenDesign,constellationLitPoints,mountainRidges,mountainCovers} from './scenery.js';
import {earnGardenDetail,gardenComparison,gardenCourses,gardenRange,gardenReward,gardenZones,landmarkInscription,landmarkPlacement,landmarkTypes} from './garden-growth.js';
import {gardenStarProgress,starConstellations} from './garden-growth.js';
import {gardenConstellationSketch} from './scenery.js';
import {addTaskBlock, allDayEvents, applyCalendarReplan, applyReplanAlternative, blockFocusTiming, calendarAllDayTasks, calendarBlockIsVisible, calendarBlockProgress, calendarBlocks, calendarDragType, calendarEventFromFields, calendarFocusBooking, calendarFocusKey, calendarFocusRecords, calendarTimingComparison, calendarPlanningBuffers, calendarProgressLabel, calendarTaskBlock, taskCheckoffBooking, changesPinnedSchedule, releaseTentativeTaskBooking, setTentativeTaskBooking, setStudyBlockPin, weekDays, focusCalendarBlock, focusTaskHolds, focusTaskQueue, layoutBlocks, nextCalendarWorkDay, openFocusBlock, replanToday, reserveTomorrowFocus, scheduledTaskTime, scheduleTask, shiftDay, timeLabel, timeMinutes, timeValue} from './calendar.js';
import {calendarCatalog,calendarColors,calendarColor,calendarColorName,customCalendarColor,eventColorAttributes,calendarTheme,calendarSlotMinute,eventCalendarColor,eventCalendarId,importFreshness,loadCalendars,personalCalendarId,visibleCalendarEvents} from './calendar-layers.js';
import {actualScheduleSessions,checkedOffSessions,checkoffCreditLabels,editCheckedOffTime,setCheckedOffCredit,addReplayEvent,finishPairedFocusTask,stuckSwitchTaskId,replayTaskSwitch,replaySessions,replayBlocks} from './focus-replay.js';
import {activityKinds,activityRecord,actualActivityBlocks,actualActivityGap} from './actual-activities.js';
import {actualDayEntries,actualOverlapPairs,distinctActualTime} from './actual-overlaps.js';
import {captureActualDay,loadActualDayDraft,previewActualDay} from './actual-day-draft.js';
import {attendanceBlocks,attendanceId,attendanceRecord,attendanceStatuses} from './event-attendance.js';
import {currentFocusPause,editFocusPause,loadReplay,previewFocusCorrection,setPairedFocusTask} from './focus-replay.js';
import {loadSessionOutputs,sessionOutput,sessionOutputFile,sessionOutputTargets} from './session-output.js';
import {handoffLink,journalPassage,sessionHandoff,nextFocusSubtask,saveSessionHandoff,sessionTaskHandoffs} from './session-handoff.js';
import {carryoverTaskHandoff,focusFollowUpBudget,openFollowUpTask,scheduleFocusFollowUp} from './focus-follow-up.js';
import {courseSessionTaskId,courseTaskContext,pauseCourseSession} from './course-sessions.js';
import {countdownFinishTime,createTaskBatch,focusCompletionTaskId,isTaskBatchMember,moveTaskBatchItem,pendingTaskCompletion,setTaskBatchItem,timedTaskBatch} from './state.js';
import {installExamPlans} from './exam-plans.js';
import {installMistakeNotebook,mistakeSource,needsRetry} from './mistake-notebook.js';
import {bundleProgress,installBundleEditor,taskBatchLimit} from './task-bundles.js';
import {guardWindowClose,saveStatus} from './save-status.js';
import {CAPTURE_PREFIX, bindCaptureDraft, cleanCaptureContext, readCaptures, saveCapture, storeCapture} from './capture.js';
import {recordScheduleMoves,snapshotSchedule,summarizeDay,firstTaskBlock,firstTaskMorning,recapMoveTarget,unfinishedRecapItems} from './day-recap.js';
import {dayPlanRows,moveReasonLimit,recordPlanChanges,snapshotPlan} from './plan-history.js';
import {installPlanner} from './planner.js';
import {preserveTaskCheckFocus} from './task-list-focus.js';
import {gardenPalettes,lightingOptions,seasonOptions,sceneryMotionOptions,weatherBySeason,gardenWeather,loadAppearance,loadGardenLooks,loadGardenSchedule,scheduledAppearance} from './garden-appearance.js';
import {createGardenStudio} from './garden-studio.js';
import {gardenViewport,gardenActivityLayout,loadGardenActivityLayouts} from './garden-layout.js';
import {comparisonPostcardPng,postcardPng,weeklyPostcardPng} from './garden-postcard.js';
import {crochetCountChangeLabel,crochetResumeDetails,installCrochet,loadCrochet} from './crochet.js';
import {installJournal,loadJournal} from './journal.js';
import {journalWorkSessions} from './journal-work.js';
import {installTodayDashboard} from './today-dashboard.js';
import {todayOverview,todayReflection} from './today-overview.js';
import {changeTodayPriorities} from './today-priorities.js';
import {rememberFirstTaskPlans} from './first-task-plans.js';
import {installFocusNotes,installStickyNotes,noteRelatedItems,noteTaskIds,scratchNoteId,stickyPinIds} from './sticky-notes.js';
import {loadNoteAreas} from './notes-board.js';
import {currentPageBookmark,ratingTier,radiantRatingLabels} from './reading-progress.js';
import {annotationContext,bookPageCount,chapterReviewQueue,clearLibraryPageGoal,editFinishedBook,finishedBook,installReadingShelf,manageShelfBook,mergeShelfBooks,readingPagePosition,readingShelf,saveLibraryBook} from './reading-shelf.js';
import {bindReadingDraft} from './reading-draft.js';
import {installBackup,loadRestorePoints,restoreBackup} from './backup.js';
import {adminSandboxStorage,adminSandboxUrl,isAdminSandbox,workspaceStorageEvent} from './admin-sandbox.js';
import {installAutomaticBackup} from './automatic-backup.js';
import {installFocusCompass,focusCompass,focusWeek} from './focus-compass.js';
import {timerProgress,extendTimer,canExtendTimer,canExtendCalendarTimer,extendCalendarTimer,focusWrapUp,focusWrapUpDuration,stopTimerAtCommitment,wrapUpMinutes} from './state.js';
import {calendarBlockDurationChange,lateBlockStartOptions,moveTimedTaskBlock,planRunningBlockExtension,splitAcrossTwoSlots,timerCommitmentOverrun,timerExtensionConflicts} from './calendar.js';
import {cleanTaskCopy,focusPlanWork,likelyTaskMatches,quickTask,taskCompletionDate,taskTitleShorthand,taskTypeBadge} from './planner-data.js';
import {incompleteFocusSessions,loadFocusSetups,loadPromptAliases,loadNamedPromptHistory} from './state.js';
import {installMiniTimer} from './mini-timer.js';
import {installReferenceEditor} from './focus-reference.js';
import {installCheckedOffDrag} from './checked-off-drag.js';
import {calendarFocusBudget,calendarRhythm,calendarRhythms,durationWords,finishBreakEarly} from './state.js';
import {applyDisplacedFocus,breakReturnWindow,carryoverTaskBudget,displacedFocusPlan,focusPlanGaps,morningFallbackPlan} from './scheduling.js';
import {optionalCutoffPassed,taskDroppedOn,taskStartsLater} from './state.js';
import {installCalendarResize,showCalendarDragTip} from './calendar-resize.js';
import {continuousTaskDay,dayCanvasGap,dayCanvasScale} from './calendar-day-canvas.js';
import {installBatchMove} from './calendar-batch.js';
import {installBrush} from './calendar-brush.js';
import {installOfficeHours,meetingItems,officeHoursQuestion,officeRetryOutcome,recordOfficeRetry} from './office-hours.js';
import {stuckFocusAvailable,switchStuckFocus} from './state.js';
import {openSemesterReplay} from './semester-replay.js';
import {installPostcardViewpoints} from './postcard-viewpoints.js';
import {dailyRitualMarkup,loadRitualSchedules,ritualComplete,rituals,scheduledRituals} from './daily-rituals.js';
import {createGardenAudio,soundChannels} from './garden-audio.js';
import {createSpotifyEmbed,spotifyPath} from './spotify-embed.js';
import {createYouTubeEmbed,youtubeContent,youtubeLinks} from './youtube-embed.js';
import {blockingScheduleUndo,captureAddedTask,captureTaskChange,captureCalendarChange,groupScheduleUndos,restoreDeletedTask,restoreActiveTask,undoDate,undoEventTime,undoSlot,withUndoDetails} from './task-undo.js';
import {installCommandPalette,matchCommands} from './command-palette.js';
import {installCommandPrompt} from './command-prompt.js';
import {summarizeWeek,weeklyStudySummary} from './weekly-planning.js';
import {installHelp} from './help.js';
import {appVersion,installVersionHistory} from './version-history.js';
import {createPrerequisiteForecast,prerequisiteForecastTime,prerequisiteRiskText} from './prerequisite-forecast.js';
import {deadlinePassed,finishesAfterDeadline,taskDeadlineTime} from './task-deadline.js';
import {calendarMoveComparison,displacedDeadlineWork,afternoonReflow,agendaConflicts,agendaGaps,canPlanDeadline,catchUpWork,compareStudyWeeks,draftCatchUp,draftStudyWeek,examStudyBlocks,focusSpentOnTask,forecastDeadline,nextGapForBlock,openingChoices,planDeadline,remainingDeadlineEstimate,reminderBookingWindows,scheduleImpact,taskTimeBudget,todayTradeoffs} from './scheduling.js';
import {capacityTaskFit,reviewDayCapacity} from './day-capacity.js';
import {nextTaskDate,overdueTaskDate} from './planner-data.js';
import {loadAvailability,protectedGap,protectedGapsOn,unavailableRanges} from './availability.js';
import {calendarRelatedTasks,calendarTaskLinks,taskTemplate,projectResource,validCautiousEstimate} from './project-planning.js';
import {validTemplateDay,loadDayTemplates,captureCalendarDay,previewCalendarDay,copyCalendarDay} from './calendar-day-templates.js';
import {deadlinePace,estimateSamples,estimateSummary,suggestTaskEstimate,taskSplitSuggestion} from './planner-report.js';
import {blockSplitPreview,loadRoutinePhase,routinePhases} from './state.js';
import {taskReminderHeld,tasksWithinTime,taskTimeFit} from './calendar.js';
import {calendarFocusWindow,focusWindowTasks,nextCalendarEntry} from './calendar.js';
import {eventSeriesRule,followingTaskSchedule,nextSeriesDates,splitFollowingEvent} from './calendar.js';
import {taskScheduleOn} from './state.js';
import {calendarAgendaWindow,calendarBlockTimeLabel,calendarBookingDragLabel,calendarBufferBands,calendarDragRange,calendarEarlyFinishes,calendarEntryOnDay,calendarFocusFillMinutes,eventOccurrenceDay,calendarEventOccurrences,focusPlanAgendaRange} from './calendar.js';
import {calendarRestBands,overlappingBlockGroups,setCalendarBookingRhythm} from './calendar.js';
import {parseRubric,rubricPoints,rubricSummary} from './rubric.js';
import {blockFlexibility,markWaitingTaskReady,recordWaitingReply,waitingForRecord} from './task-readiness.js';
import {contextBlockEnd,contextReminderKinds,contextReminderLabel,contextReminderLimit,contextReminderRecord,dueContextReminders,dueReminders,reminderKinds,taskReminderDue} from './reminders.js';
import {loadSubscriptions,nextSubscriptionRenewal,subscriptionAlert,subscriptionCycles,subscriptionLink,subscriptionRows} from './subscriptions.js';

const $=s=>document.querySelector(s);
const icons={
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .5-1.5 1-1.5 2.5"/><circle cx="12" cy="17" r="1.1" fill="currentColor" stroke="none"/>',
  search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  left:'<path d="m14 6-6 6 6 6"/>',right:'<path d="m10 6 6 6-6 6"/>',
  calendar:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4m8-4v4m-8 7h2m4 0h2"/>',
  list:'<path d="m4 7 1 1 2-2m-3 6 1 1 2-2m-3 6 1 1 2-2M10 7h10m-10 5h10m-10 5h10"/>',
  pin:'<path d="m9 3 12 12m-2-2-5 2-2 4-7-7 4-2 2-5m-2 10-5 5"/>',
  sidebar:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9 5v14m-3-9h.1m-.1 4h.1"/>',
  journal:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M8 3v18m3-12h6m-6 4h6"/>',
  terminal:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m7 9 3 3-3 3m6 0h4"/>',
  note:'<path d="M7 4h10a2 2 0 0 1 2 2v8l-5 6H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M14 20v-4a2 2 0 0 1 2-2h3M8 8h8m-8 3h6"/>',
  book:'<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v14M6 9h3m-3 4h3m6-4h3m-3 4h3"/>',
  sprout:'<path d="M12 20v-8m0 2c-5 0-8-3-8-7 5 0 8 3 8 7Zm0-2c0-5 3-8 8-8 0 5-3 8-8 8Z"/>',
  sliders:'<path d="M4 7h5m4 0h7M4 17h10m4 0h2"/><circle cx="11" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
  appearance:'<path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/><circle cx="12" cy="12" r="4"/>',
  mountain:'<path d="M3 18 9 8l3 5 3-8 6 13H3Zm4-6 2 2 2-2m2-2 2 2 2-2"/>',
  yarn:'<circle cx="11" cy="10" r="6.5"/><path d="m5 9 7 7m-5-11 9 9m-4-10 5 5m-3 7c0 2 2 3 4 3h3"/>',
  play:'<path d="m8 5 11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',reset:'<path d="M4 10a8 8 0 1 1 1 8M4 4v6h6"/>',skip:'<path d="m5 5 10 7-10 7zM19 5v14"/>',expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',collapse:'<path d="M3 8h5V3m8 0v5h5M8 21v-5H3m13 5v-5h5"/>',focus:'<path d="M9 3H5a2 2 0 0 0-2 2v4m12-6h4a2 2 0 0 1 2 2v4M3 15v4a2 2 0 0 0 2 2h4m6 0h4a2 2 0 0 0 2-2v-4"/><circle cx="12" cy="12" r="3"/>',music:'<path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="3"/><ellipse cx="18" cy="16" rx="3" ry="3"/>',spark:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',external:'<path d="M14 3h7v7m0-7L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/>'
};
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||''}</svg>`;
function applyIcons(root=document){root.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));}
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let liveStorage;
try{liveStorage=localStorage;}catch{liveStorage={getItem:()=>null,setItem:()=>{throw new Error('Storage unavailable');}};}
const adminSandbox=isAdminSandbox(),storage=adminSandbox?adminSandboxStorage(liveStorage):liveStorage;
let state=loadState(storage),activePanel=null,lastAnchor=null,idleTimeout,toastTimeout,lastBlossoms=-1;
const pendingPrerequisiteUnlocks=[],prerequisiteUnlocks=new Map();
let renderedUnlocks='';
const app=$('#app');
$('[data-open-admin]').hidden=!adminSandbox;
app.classList.toggle('admin-sandbox',adminSandbox);
$('[data-open-admin]').onclick=event=>openPanel('admin-sandbox',event.currentTarget);
const focusModeButton=$('#focus-mode');
const timerButton=$('#toggle-timer');
const timerSaveStatus=saveStatus($('#timer-save-status'));
let savedTimer=JSON.stringify(state.timer);
const reopenedTimer={id:state.timer.id,status:state.timer.status,noticeUntil:performance.now()+4000};
function timerNeedsSave(){return JSON.stringify(state.timer)!==savedTimer;}
function updateTimerSaveStatus(){
  const {status}=state.timer;
  if(timerNeedsSave()){
    timerSaveStatus.set('Timer changes could not be saved',{tone:'warning',retrySave:()=>{persist();updateTimerSaveStatus();}});
  }else{
    const restored=reopenedTimer.id&&status!=='idle'&&state.timer.id===reopenedTimer.id&&status===reopenedTimer.status&&performance.now()<reopenedTimer.noticeUntil;
    timerSaveStatus.set(restored?(status==='paused'?'Timer paused · Saved':'Timer running · Saved'):'');
  }
}
const currentTaskButton=$('#current-task');
const currentTaskName=$('#current-task-name');
const finishTaskButton=$('#finish-current-task');
const finishPairButton=$('#finish-focus-pair');
const currentPairHandoff=$('#handoff-current-pair'),secondPairHandoff=$('#handoff-focus-pair');
const root=$('#panel-root');
const compactQuickAdd=$('#compact-quick-add'),compactQuickForm=$('#compact-quick-add-form');
let compactQuickContext=null;
const taskSidebar=$('#task-sidebar'),taskBoard=$('#task-board'),taskBoardToggle=$('#task-board-toggle');
const calendarPanel=$('#calendar-panel');
const calendarScroll=$('#calendar-scroll');
const calendarRail=$('#calendar-sidebar');
const calendarRailToggle=$('#calendar-toggle-sidebar');
const compactCalendarRail=matchMedia('(max-width: 860px)');
const calendarGrid=$('#calendar-grid');
const calendarOverlapInspector=$('#calendar-overlap-inspector');
let calendarOverlapSelection=null;
const calendarTray=$('#calendar-task-tray');
const calendarShelf=$('#calendar-queue');
const calendarShelfToggle=$('#calendar-queue-toggle');
const calendarShelfSearch=$('#calendar-queue-search');
const miniCalendar=$('#mini-calendar'),agendaList=$('#agenda-list'),agendaRange=$('#agenda-range');
const taskMenu=$('#task-menu');
const builtinRoutines=[{id:'classic',name:'Classic',focus:25*60000,rest:5*60000},{id:'deep',name:'Deep work',focus:50*60000,rest:10*60000}];
const desktopTasks=matchMedia('(min-width: 981px)');
let editingTaskId=null,editingBlockId=null,renderedTaskDay='',agendaMinute=-1,agendaOffset=0,agendaMarkup='';
const taskEditorUnsaved=$('#task-editor-unsaved'),taskEditorConflict=$('#task-editor-conflict');
let taskEditorBaseline,taskEditorLeave,taskEditorOriginal,reviewedTaskEdit,resubmitTaskEdit;
let eventEditorBaseline,internalWorkspaceVisit=false;
const workspaceDrafts=new Map();
let editorScroll=null;
let taskDraft=null,blockDraft=null,calendarLayoutDay='',calendarOpenMinute,eventDraft=null,focusSwitch=null;
let railDate='',railMonth=null,railMarkup='';
let calendarOpenFrame=0;
let calendarAnchor=null,calendarExit=null,menuTaskId=null,menuAnchor=null,taskColorMenuId=null,duplicateTaskId=null;
const plannerDateCount=43;
let plannerDays=[],plannerColumnWidth=0,plannerOffset=0,plannerVisibleRange='',plannerScrollEnd;
let dragOffset=0,workspace='focus';
let capturePointer=null,nativeNotes=[],captureApiAvailable=true,syncingCaptures=false;
let activeCaptureContext;
let captureDraft;
window.addEventListener('pagehide',()=>captureDraft?.save());
let reopenTasksAfterCalendar=false;
let effectiveAppearance=state.appearance, resumeTaskId=null, captureActionKey=null;
let renderedGardenGrowth, renderedGardenProjects, selectedLandmark=null, gardenHistoryFilter='all', recapOrigin=null, recapMove=null, recapReturn=null;
let todayCalendarReturn=null;
let gardenFrom='',gardenThrough='',snapshotThrough='',selectedCourse='',gardenDuskPreview=false;
let seasonPreview='',comparisonDates=null,snapshotLayoutId='',paintedGardenDesign;
let renderedGardenDesign;
const studio=createGardenStudio({getState:()=>state,getAppearance:()=>effectiveAppearance,getDesign:sceneGardenDesign,commit:saveStudioLayouts,
  rememberPropCategory:category=>{
    const previous=state.settings.studioPropCategory;
    if(previous===category)return;
    state.settings.studioPropCategory=category;
    if(!persist())state.settings.studioPropCategory=previous;
  },
  today:()=>dayKey(),download:async(scene,caption)=>{
    const blob=await postcardPng(scene,caption);
    savePostcard(blob,'garden-studio-'+dayKey()+'.png');
  }});
let handoffMarkup='', scheduleLayer='planned', replayRenderKey='', returnToCalendarMonth=false;
const blockExtensionMinutes=10;
let extensionPreview=null;
let renderedBundle='';
let savedSchedule=snapshotSchedule(state), captureInboxTab='inbox', returnToCaptureInbox=false, captureInboxIndex=0;
let savedPlan=snapshotPlan(state);
const gardenAudio=createGardenAudio();
let ringingTimerId=null;
let mediaPlayback='idle';
function updateMediaPlayback(playback){mediaPlayback=playback;syncSound();}
const spotifyEmbed=createSpotifyEmbed(updateMediaPlayback);
const youtubeEmbed=createYouTubeEmbed(updateMediaPlayback,setMediaStatus);
const undoToast=$('#undo-toast'),undoButton=$('#undo-action');
const dismissBrushButton=$('#dismiss-brush-action');
const showScheduledButton=$('#show-scheduled-block');
const recentUndoDialog=$('#recent-undo'),recentUndoList=$('#recent-undo-list'),recentUndoButton=$('#open-recent-undo');
const recentUndoBlocker=$('#recent-undo-blocker');
const recentUndo=[];
let selectedUndoId=null;
let nextUndoId=0;
let pendingUndo,undoTimeout,undoReturn,pendingBrush,scheduledDestination;
const promptUndo=[],promptRedo=[];
let commitmentPreview,morningFallbackCache;
let lastTimerCheckAt=null;
const missedTimerDelay=5000;
const clockFormat=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',hour12:true});
const secondsClockFormat=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true});
const weekdayFormat=new Intl.DateTimeFormat('en-US',{weekday:'short'});
function persist(moveReason){
  commitmentPreview=null;
  morningFallbackCache=null;
  const previous=state.scheduleMoves, schedule=snapshotSchedule(state);
  const previousPlanHistory=state.planHistory,plan=snapshotPlan(state);
  const previousFirstTaskPlans=state.firstTaskPlans;
  state.firstTaskPlans=rememberFirstTaskPlans(state,dayKey());
  const replay=state.timer.replay;
  if(state.timer.mode==='focus'&&state.timer.replay?.length)replayTaskSwitch(state.timer,focusedTask(),Date.now());
  state.scheduleMoves=recordScheduleMoves(previous,savedSchedule,schedule);
  state.planHistory=recordPlanChanges(previousPlanHistory,savedPlan,plan,Date.now(),moveReason);
  try{
    storage.setItem(STORAGE_KEY,JSON.stringify(state));savedSchedule=schedule;savedPlan=plan;savedTimer=JSON.stringify(state.timer);
    $('#saved-status').innerHTML='<span class="tiny-dot"></span>'+(adminSandbox?'Saved in sandbox':'Saved on this device');
  }catch{
    state.scheduleMoves=previous;
    state.planHistory=previousPlanHistory;
    state.firstTaskPlans=previousFirstTaskPlans;
    if(replay)state.timer.replay=replay;
    $('#saved-status').textContent='Storage unavailable — keep this tab open';
    pendingPrerequisiteUnlocks.length=0;
    toast('Your browser could not save changes. Keep this tab open.');return false;
  }
  for(const {activity,taskIds} of pendingPrerequisiteUnlocks.splice(0)){
    if(!state.taskActivity.includes(activity))continue;
    for(const id of taskIds)prerequisiteUnlocks.set(id,activity);
  }
  return true;
}
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('#toast').classList.remove('visible'),4200);}
function announce(text){$('#announcer').textContent=text;}
function constellationUnlockMessage(previous){
  const old=new Set(gardenStarProgress(previous).unlocked.map(item=>item.id));
  return gardenStarProgress(state.gardenGrowth).unlocked.filter(item=>!old.has(item.id)).map(item=>item.name).join(' and ');
}
function recordGardenGrowth(kind,id,title,day=dayKey(),metadata){
  const previous=state.gardenGrowth;
  const next=earnGardenDetail(previous,kind,id,title,day,metadata);
  if(next===previous)return false;
  state.gardenGrowth=next;
  if(!persist()){state.gardenGrowth=previous;return false;}
  renderGardenGrowth();
  const type=landmarkTypes[kind];
  const unlocked=kind==='test'&&constellationUnlockMessage(previous);
  confirmChange(unlocked?`Constellation unlocked · ${unlocked}`:`${type.event}. A ${type.name.toLowerCase()} has joined the Garden.`);
  return true;
}
function saveExamPlan(projectId,exam){
  const project=state.projects.find(item=>item.id===projectId);
  if(!project)return false;
  const exams=project.exams||[], growth=state.gardenGrowth;
  const prior=exams.find(item=>item.id===exam.id);
  const star=gardenReward(growth,'test',exam.id);
  project.exams=prior?exams.map(item=>item===prior?exam:item):[...exams,exam];
  if(exam.result){
    const {takenOn,score,reflection}=exam.result;
    const updated=earnGardenDetail([],'test',exam.id,exam.title,takenOn,{result:score,detail:reflection,courseId:project.id,courseName:project.name})[0];
    state.gardenGrowth=star?growth.map(item=>item===star?updated:item):[...growth,updated];
  }
  if(!persist()){project.exams=exams;state.gardenGrowth=growth;return false;}
  renderGardenGrowth();planner.render();
  const unlocked=exam.result&&!star&&constellationUnlockMessage(growth);
  confirmChange(unlocked?`Constellation unlocked · ${unlocked}`:exam.result&&!star?'Exam result saved. A star has joined the Garden.':'Exam plan saved.');
  return true;
}
function viewedGardenLayout(){return state.gardenLayouts.find(item=>item.id===snapshotLayoutId);}
function activityGardenLayout(){
  const setup=state.gardenLayouts.find(item=>item.id===state.timer.sequence?.setupLayoutId);
  if(setup)return setup;
  return gardenActivityLayout(state.gardenLayouts,state.gardenActivityLayouts,{mode:state.timer.mode,shutdown:activePanel==='evening-lights'});
}
function sceneGardenDesign(){return (viewedGardenLayout()||activityGardenLayout())?.design||state.gardenDesign;}
let previousActivityAppearance,activityWeatherSince=0;
function renderGardenGrowth(){
  const design=sceneGardenDesign();
  if(renderedGardenGrowth===state.gardenGrowth&&renderedGardenProjects===state.projects&&renderedGardenDesign===design)return;
  const courses=gardenCourses(state.gardenGrowth,state.projects);
  const {assigned,unlocked}=gardenStarProgress(state.gardenGrowth,{through:snapshotThrough});
  const art=gardenGrowthMarkup(state.gardenGrowth,{courses,through:snapshotThrough,design});
  for(const [part,markup] of Object.entries(art))$(`#garden-growth-${part}`).innerHTML=markup;
  const courseAnchors=new Map(courses.flatMap(course=>{
    const star=course.stars.find(({item,index})=>!assigned.has(index)&&(!snapshotThrough||item.day<=snapshotThrough));
    return star?[[star.index,course]]:[];
  }));
  $('#garden-landmarks').innerHTML=gardenLandmarkPositions(state.gardenGrowth,courses,design.placements,design.landmarkSizes).map(({item,index,position})=>{
    if(snapshotThrough&&item.day>snapshotThrough)return '';
    if(assigned.has(index))return '';
    const type=landmarkTypes[item.kind], [x,y,scale]=position;
    const center=y-({project:93,book:5,milestone:10,test:0}[item.kind]*scale);
    const course=courseAnchors.get(index);
    const label=escape(course?`Constellation · ${course.name}`:`${type.name} · ${item.title}`);
    return `<button type="button" data-garden-landmark="${index}" ${item.kind==='test'?'data-sky-star':''} ${course?`data-sky-course="${escape(course.id)}"`:''} data-x="${x}" data-y="${center}"
      aria-label="${label}" title="${label}" aria-haspopup="dialog" aria-expanded="false"></button>`;
  }).join('')+unlocked.map(item=>
    `<button type="button" data-sky-constellation="${item.id}" data-member-stars="${item.starIndices.join(' ')}" data-x="${item.x}" data-y="${item.y}"
      data-sky-points="${constellationLitPoints(item).map(([x,y])=>`${item.x+x},${item.y+y}`).join(' ')}"
      aria-label="${item.name} constellation" title="${item.name}" aria-haspopup="dialog" aria-expanded="false"></button>`).join('');
  positionGardenLandmarks();
  renderedGardenGrowth=state.gardenGrowth;
  renderedGardenProjects=state.projects;
  renderedGardenDesign=design;
}
function positionGardenLandmarks(){
  const {clientWidth:width,clientHeight:height}=app;
  const viewport=gardenViewport(sceneGardenDesign().camera,width,height);
  const ridges=mountainRidges($('#landscape .world'));
  const screenPoint=(x,y)=>[viewport.x+x*viewport.scale,viewport.y+y*viewport.scale];
  const inView=(x,y)=>x>=14&&x<=width-14&&y>=14&&y<=height-14;
  const skyVisible=(x,y)=>inView(...screenPoint(x,y))&&!mountainCovers(ridges,x,y);
  for(const button of $('#garden-landmarks').children){
    let position=[Number(button.dataset.x),Number(button.dataset.y)];
    if(button.dataset.skyPoints){
      const visiblePoint=button.dataset.skyPoints.split(' ').map(point=>point.split(',').map(Number)).find(point=>skyVisible(...point));
      if(!visiblePoint){button.hidden=true;continue;}
      if(!skyVisible(...position))position=visiblePoint;
    }
    const [x,y]=screenPoint(...position);
    button.hidden=button.hasAttribute('data-sky-star')?!skyVisible(...position):!inView(x,y);
    button.style.left=`${x}px`;button.style.top=`${y}px`;
  }
}
function positionEveningCamera(){
  const {x,y,zoom,width,height}=eveningCamera(app.clientWidth,app.clientHeight);
  app.style.setProperty('--evening-x',`${x}px`);
  app.style.setProperty('--evening-y',`${y}px`);
  app.style.setProperty('--evening-zoom',zoom);
  app.style.setProperty('--evening-width',`${width}px`);
  app.style.setProperty('--evening-height',`${height}px`);
}
function finishReadingBook(book){
  const record=finishedBook({id:crypto.randomUUID(),title:book.title,author:book.author,finishedOn:dayKey(),
    totalPages:book.library?.totalPages||book.entries.find(entry=>entry.totalPages)?.totalPages});
  if(!record||book.finished)return false;
  const previous=state.finishedBooks;
  state.finishedBooks=[...previous,record];
  if(recordGardenGrowth('book',record.id,[record.title,record.author].filter(Boolean).join(' · ')))return true;
  state.finishedBooks=previous;
  return false;
}
function saveReadingChanges(edit){
  if(edit.error)return edit;
  const previous=Object.fromEntries(Object.keys(edit.changes).map(key=>[key,state[key]]));
  Object.assign(state,edit.changes);
  if(!persist()){
    Object.assign(state,previous);
    return {error:'Could not save the book. Try again.',writeFailed:true};
  }
  renderGardenGrowth();
  return {bookId:edit.bookId};
}
function syncSound(unlock=false){
  gardenAudio.sync(state.sounds,mediaPlayback!=='idle');
  if(unlock)gardenAudio.unlock();
  const status=$('#garden-sound-status');
  if(status)status.textContent=state.sounds.muted?'App sounds muted.':state.sounds.musicMode?'App sounds paused for outside music.':
    mediaPlayback==='unknown'?'App sounds paused while player status is unconfirmed.':mediaPlayback==='playing'?'App sounds paused while the player is active.':'Set any slider to zero to turn that sound off.';
}
function dismissUndo(){
  pendingUndo=null;pendingBrush=null;scheduledDestination=null;clearTimeout(undoTimeout);undoToast.hidden=true;
}
function queueUndoExpiry(){
  clearTimeout(undoTimeout);
  if((pendingUndo||scheduledDestination)&&!pendingBrush&&!undoToast.matches(':hover, :focus-within'))undoTimeout=setTimeout(dismissUndo,12000);
}
function renderRecentUndo(){
  recentUndoButton.hidden=!recentUndo.length;
  if(!recentUndoDialog.open)return;
  if(!recentUndo.some(entry=>String(entry.id)===recentUndoBlocker.dataset.undoTarget))recentUndoBlocker.hidden=true;
  const focused=document.activeElement.dataset.undoId||document.activeElement.dataset.previewUndo;
  const value=placement=>{
    if(typeof placement==='string')return escape(placement);
    const project=state.projects.find(item=>item.id===placement.projectId);
    const section=project?.sections?.find(item=>item.id===placement.sectionId);
    const calendar=Object.hasOwn(placement,'calendarId')?state.calendars.find(item=>item.id===(placement.calendarId||personalCalendarId))?.name||'Unavailable calendar':'';
    return escape([placement.text,project?.name||(placement.projectId?'Unavailable project':Object.hasOwn(placement,'projectId')?'Inbox':''),section?.name,calendar].filter(Boolean).join(' · '));
  };
  const preview=({id,label,undo})=>{
    const details=undo.details;
    return `<div id="undo-preview-${id}" class="recent-undo-preview">
    <h3 tabindex="-1">Undo preview</h3>
    ${details?.length?`<p>Undo restores the state shown under Before edit.</p><ul class="recent-undo-details">${details.map(item=>`<li>
      <strong>${escape(item.title)}</strong><dl><div><dt>Before edit</dt><dd>${value(item.before)}</dd></div><div><dt>After edit</dt><dd>${value(item.after)}</dd></div></dl></li>`).join('')}</ul>`:'<p>Confirm to reverse the selected change.</p>'}
    <button type="button" class="workspace-primary" data-undo-id="${id}" aria-label="Undo ${escape(label)}">Undo this change</button></div>`;
  };
  recentUndoList.innerHTML=recentUndo.map(entry=>`<li><div class="recent-undo-summary"><span>${escape(entry.label)}</span>
    <button type="button" data-preview-undo="${entry.id}" aria-expanded="${selectedUndoId===entry.id}" aria-controls="undo-preview-${entry.id}" aria-label="Preview ${escape(entry.label)}">${selectedUndoId===entry.id?'Hide preview':'Preview'}</button></div>
    ${selectedUndoId===entry.id?preview(entry):`<div id="undo-preview-${entry.id}" hidden></div>`}</li>`).join('');
  $('#recent-undo-empty').hidden=Boolean(recentUndo.length);
  if(focused)(recentUndoList.querySelector(`[data-preview-undo="${focused}"]`)||recentUndoList.querySelector('button')||$('#close-recent-undo')).focus({preventScroll:true});
}
function rememberUndo(label,undo){
  const entry={id:++nextUndoId,label,undo};
  recentUndo.unshift(entry);
  if(recentUndo.length>5)recentUndo.pop();
  renderRecentUndo();
  return entry;
}
function forgetUndo(undo){
  const index=recentUndo.findIndex(entry=>entry.undo===undo);
  if(index>=0){recentUndo.splice(index,1);renderRecentUndo();}
  if(pendingUndo?.undo===undo)dismissUndo();
}
function confirmChange(message,undo,label=message,destination){
  destination??=undo?.checkoffId?{checkoffId:undo.checkoffId}:undefined;
  if(!undo&&!destination){toast(message);announce(message);return;}
  undoReturn=document.activeElement;
  pendingBrush=null;undoButton.textContent='Undo';undoButton.hidden=!undo;
  scheduledDestination=destination||null;showScheduledButton.hidden=!destination;
  showScheduledButton.textContent=destination?.checkoffId?'Review actual time':'Show on Calendar';
  dismissBrushButton.hidden=true;
  pendingUndo=undo?rememberUndo(label,undo):null;
  undoToast.hidden=false;
  $('#undo-message').textContent=message;
  announce([message,destination?`${showScheduledButton.textContent} available.`:'',undo?'Undo available.':''].filter(Boolean).join(' '));
  queueUndoExpiry();
}
function rememberPromptEdit(message,description,undo,destination){
  if(undo?.redo){
    promptUndo.push({description,undo});
    if(promptUndo.length>50)promptUndo.shift();
    promptRedo.length=0;
  }
  confirmChange(message,undo,description,destination);
}
function applyPromptEdit(direction,chosen){
  const undoing=direction==='undo';
  const [from,to]=undoing?[promptUndo,promptRedo]:[promptRedo,promptUndo];
  const edit=chosen||from.at(-1);
  if(!edit)return `No Prompt edit to ${direction}.`;
  const apply=undoing?edit.undo:edit.undo.redo,reverse=undoing?edit.undo.redo:edit.undo;
  if(!apply(state))return `Could not ${direction} ${edit.description}. The item changed after the edit.`;
  if(!persist()){
    reverse(state);
    return `Could not save the ${direction}.`;
  }
  from.splice(from.indexOf(edit),1);to.push(edit);
  if(undoing)forgetUndo(edit.undo);
  else rememberUndo(edit.description,edit.undo);
  refreshTasks();
  const message=`${undoing?'Undid':'Redid'} ${edit.description}.`;
  toast(message);announce(message);
  return message;
}
function applyConfirmedUndo(entry){
  const edit=promptUndo.find(item=>item.undo===entry.undo);
  if(edit)return applyPromptEdit('undo',edit);
  const previous=structuredClone(state);
  if(!entry.undo(state)){
    if(pendingUndo===entry)dismissUndo();
    return 'This item changed before it could be undone.';
  }
  if(!persist()){
    state=previous;
    return 'Could not save the undo. Try again.';
  }
  refreshTasks();
  stickyBoard.render();
  renderCaptures();
  if(activePanel==='task-editor'||activePanel==='calendar-block')updateTaskCompletionButton();
  if(activePanel==='focus-task'||activePanel==='actual-overlaps')refreshPanel();
  if(activePanel==='plan-tomorrow')syncTomorrowFallback($('#plan-tomorrow-form'),true);
  forgetUndo(entry.undo);
  entry.undo.afterApply?.();
  return 'Change undone.';
}
function openRecentUndo(){
  selectedUndoId=null;
  $('#recent-undo-status').textContent='';
  recentUndoBlocker.hidden=true;
  recentUndoDialog.showModal();
  renderRecentUndo();
}
recentUndoButton.onclick=openRecentUndo;
$('#close-recent-undo').onclick=()=>recentUndoDialog.close();
recentUndoDialog.addEventListener('close',()=>{
  if(document.activeElement===document.body)$('#open-help').focus({preventScroll:true});
});
recentUndoBlocker.onclick=()=>{
  openUndoPreview(Number(recentUndoBlocker.dataset.undoTarget));
};
function showUndoBlocker(blocker){
  recentUndoBlocker.hidden=!blocker;
  recentUndoBlocker.dataset.undoTarget=blocker?.id??'';
}
function openUndoPreview(id,toggle=false){
  const entry=recentUndo.find(item=>item.id===id);
  if(!entry)return;
  selectedUndoId=toggle&&selectedUndoId===id?null:id;
  renderRecentUndo();
  const blocker=selectedUndoId&&blockingScheduleUndo(state,entry,recentUndo);
  showUndoBlocker(blocker);
  $('#recent-undo-status').textContent=blocker?`Undo this newer edit first: ${blocker.label}`:'';
  recentUndoList.querySelector(selectedUndoId?`#undo-preview-${id} h3`:`[data-preview-undo="${id}"]`)?.focus();
}
recentUndoList.addEventListener('click',event=>{
  const preview=event.target.closest('[data-preview-undo]');
  if(preview){openUndoPreview(Number(preview.dataset.previewUndo),true);return;}
  const id=Number(event.target.closest('[data-undo-id]')?.dataset.undoId);
  const entry=recentUndo.find(item=>item.id===id);
  if(!entry)return;
  const message=applyConfirmedUndo(entry);
  const blocker=blockingScheduleUndo(state,entry,recentUndo);
  $('#recent-undo-status').textContent=blocker?`Undo this newer edit first: ${blocker.label}`:message;
  showUndoBlocker(blocker);
  if(activePanel==='day-recap')refreshDayRecap();
});
undoToast.addEventListener('pointerenter',()=>clearTimeout(undoTimeout));
undoToast.addEventListener('pointerleave',queueUndoExpiry);
undoToast.addEventListener('focusin',()=>clearTimeout(undoTimeout));
undoToast.addEventListener('focusout',()=>setTimeout(queueUndoExpiry,0));
showScheduledButton.onclick=()=>{
  if(!scheduledDestination)return;
  const {checkoffId}=scheduledDestination;
  if(checkoffId?openCheckedOffReview(checkoffId):showScheduledBlock(scheduledDestination))dismissUndo();
};
dismissBrushButton.onclick=()=>{
  dismissUndo();
  (inSchedule()?$('#planner-heading'):currentTaskButton).focus({preventScroll:true});
};
undoButton.onclick=()=>{
  if(pendingBrush){
    const {stroke,redo}=pendingBrush,step=stroke.update(state,redo);
    if(!step){dismissUndo();toast('The painted copies changed and this action is no longer available.');return;}
    if(!commitCalendarCopies(step.changes))return;
    step.applied();
    if(redo)rememberBrushUndo(stroke);
    else forgetUndo(stroke.undo);
    showBrushAction(stroke,!redo,redo?'Painted copies restored.':'Painted copies removed.');
    return;
  }
  const entry=pendingUndo,anchor=undoReturn;
  if(!entry)return;
  const message=applyConfirmedUndo(entry);
  if(activePanel==='day-recap')refreshDayRecap(anchor?.closest('[data-recap-key]')?.dataset.recapKey,anchor?.dataset.recapAction);
  else{
    const target=anchor?.isConnected&&anchor.getClientRects().length?anchor:inSchedule()?$('#planner-heading'):currentTaskButton;
    target.focus({preventScroll:true});
  }
  toast(message);announce(message);
};
const mistakeNotebook=installMistakeNotebook({dialog:$('#mistake-dialog'),getState:()=>state,notify:confirmChange,startFocus:startMistakeFocus,save:entries=>{
  const prior=state.mistakes;
  state.mistakes=entries;
  if(!persist()){state.mistakes=prior;return false;}
  if(activePanel==='task-editor'){
    const count=entries.filter(item=>item.taskId===editingTaskId&&needsRetry(item)).length;
    const button=$('[data-task-mistakes]');
    if(button)button.textContent=count?`Mistake notebook · ${count} to retry`:'Mistake notebook';
  }
  return true;
}});
const examPlans=installExamPlans({dialog:$('#exam-dialog'),projects:()=>state.projects,today:dayKey,save:saveExamPlan,
  openMistakes:(context,anchor)=>mistakeNotebook.open(context,anchor),openStudyBlocks:openExamStudy});
const examStudyDialog=$('#exam-study-dialog');
let examStudyContext,examStudyPreview=[];
function openExamStudy(projectId,examId,anchor){
  examStudyContext={projectId,examId,anchor};examStudyPreview=[];
  const exam=state.projects.find(item=>item.id===projectId)?.exams?.find(item=>item.id===examId);
  if(!exam)return;
  examStudyDialog.innerHTML=`<header><div><small>${escape(exam.title)}</small><h2 id="exam-study-title">Plan study blocks</h2></div>
    <button type="button" data-close-exam-study aria-label="Close study blocks">×</button></header>
    <form><label>Study minutes available <input name="budget" type="number" min="15" max="600" step="1" value="90" required></label>
    <small>Looks up to two weeks ahead, before the exam date.</small>
    <button class="workspace-primary" value="preview">Preview study blocks</button>
    <div id="exam-study-results"></div><p id="exam-study-status" role="status"></p></form>`;
  examStudyDialog.showModal();
}
function currentExamStudy(budget){
  const {projectId,examId}=examStudyContext;
  const project=state.projects.find(item=>item.id===projectId);
  const exam=!project?.archived&&project?.exams?.find(item=>item.id===examId);
  if(!exam)return [];
  return examStudyBlocks({exam,mistakes:state.mistakes,tasks:gardenTasks(),events:state.calendarEvents,availability:state.availability,
    cutoff:schedulingCutoff(),capacity:state.studyCapacity,cooldown:state.planningCooldown,budget});
}
function showExamStudy(slots,message){
  examStudyPreview=slots;
  examStudyDialog.querySelector('#exam-study-results').innerHTML=slots.length?`<ul class="tradeoff-options">${slots.map((slot,index)=>
    `<li><label><input type="checkbox" name="slot" value="${index}" checked> <strong>${escape(slot.title)}</strong></label>
    <span>${shortScheduleDate(slot.date)} · ${timeLabel(slot.start)} · ${slot.minutes} min · ${slot.retries?`${slot.retries} to retry`:'Topic practice'}</span></li>`).join('')}</ul>
    <button class="workspace-primary" value="approve">Approve selected blocks</button>`:'';
  examStudyDialog.querySelector('#exam-study-status').textContent=message||'';
}
examStudyDialog.addEventListener('click',event=>{if(event.target.closest('[data-close-exam-study]'))examStudyDialog.close();});
examStudyDialog.addEventListener('close',()=>examStudyContext?.anchor.focus({preventScroll:true}));
examStudyDialog.addEventListener('input',event=>{if(event.target.name==='budget')showExamStudy([]);});
examStudyDialog.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(event.target),slots=currentExamStudy(Number(data.get('budget')));
  if(event.submitter?.value!=='approve'){
    const remaining=Number(data.get('budget'))-slots.reduce((sum,slot)=>sum+slot.minutes,0);
    showExamStudy(slots,slots.length?`${minutesLabel(remaining)} of your budget left unallocated.`:'No eligible topic and free slot fit this plan.');return;
  }
  const selected=data.getAll('slot').map(index=>examStudyPreview[Number(index)]).filter(Boolean);
  if(!selected.length){examStudyDialog.querySelector('#exam-study-status').textContent='Select at least one block.';return;}
  if(JSON.stringify(slots)!==JSON.stringify(examStudyPreview)){showExamStudy(slots,'The schedule changed. Review the new suggestions.');return;}
  const {projectId,examId}=examStudyContext;
  const exam=state.projects.find(item=>item.id===projectId).exams.find(item=>item.id===examId);
  const previous=state.tasks;
  const added=selected.map(slot=>{
    const task={id:crypto.randomUUID(),done:false,text:`Study ${slot.title}`,description:`Exam prep for ${exam.title}${slot.retries?' · Review mistakes before the exam.':''}`,
      projectId,estimate:slot.minutes,repeat:'none',date:slot.date,blocks:[]};
    addTaskBlock(task,slot.date,timeValue(slot.start),slot.minutes);return task;
  });
  state.tasks=[...previous,...added];
  const saved=new Map(added.map(task=>[task.id,JSON.stringify(task)]));
  if(!persist()){state.tasks=previous;return;}
  examStudyDialog.close();refreshTasks();
  confirmChange(`Scheduled ${added.length} exam study ${added.length===1?'block':'blocks'}.`,withUndoDetails(latest=>{
    if(added.some(task=>JSON.stringify(latest.tasks.find(item=>item.id===task.id))!==saved.get(task.id)))return false;
    latest.tasks=latest.tasks.filter(task=>!saved.has(task.id));return true;
  },added.flatMap(task=>task.blocks.map(block=>({title:task.text,before:'No block',after:undoSlot(block.date,timeMinutes(block.time),block.minutes)})))));
});
function closeHasUnsavedChanges(){
  return studio.hasUnsavedChanges()||hasUnsavedTaskEdits()||hasUnsavedEventEdits()||workspaceDrafts.size>0||
    timerNeedsSave()||stickyBoard.hasUnsavedText()||captureDraft?.hasFailure()||annotationDraft?.hasFailure()||journal.hasUnsavedDraft()||reading.hasUnsavedDraft();
}
window.gardenStudioHasUnsavedChanges=studio.hasUnsavedChanges;
window.yinYangHasUnsavedChanges=()=>Boolean(closeHasUnsavedChanges());
guardWindowClose(closeHasUnsavedChanges);
const bundleEditor=installBundleEditor({dialog:$('#bundle-dialog'),tasks:gardenTasks,save:item=>saveBundle(item),remove:id=>saveBundle(null,id)});
const planner=installPlanner({
  root:calendarPanel,storage,getState:()=>state,commit:()=>{const saved=persist();refreshTasks();return saved;},
  setDayCapacity,
  reviewTaskCapture,updateTaskCaptureMatches,handleTaskCaptureClick,
  editTask:openTaskEditor,openBlock:openCalendarBlock,taskMenu:openTaskMenu,
  linkedNotes:id=>linkedStickyNotes('project',id),
  nextProjectTask, resumeProject, openResources:openProjectResources, projectTimerLocked,
  openExamPlans:(project,anchor)=>examPlans.open(project,null,anchor),
  bundleStatus:taskBundleStatus, startBundle, stopBundle, editBundle,
  calendarActivityMode:()=>scheduleLayer,isPlannerVisible:()=>workspace==='planner',
  projectReward:id=>gardenReward(state.gardenGrowth,'project',id),
  finishProject:project=>recordGardenGrowth('project',project.id,project.name),
  previewSchedule:previewTaskSchedule,
  calendarChanged:showPlannerCalendar,calendarDate:leadingPlannerDay,calendarRail:renderCalendarRail,shownEvents:shownCalendarEvents,eventAppearance:calendarEventAppearance,dailyRituals:renderDailyRituals,monthRituals,renewalMarkup:subscriptionRenewalsMarkup,
  renewingSoon:()=>subscriptionRows(state.subscriptions).filter(row=>row.soon).length,blockProgress:progressForBlock,notify:confirmChange,completeTask:markTask,hasPanel:()=>Boolean(activePanel)||!taskMenu.hidden||Boolean(document.querySelector('dialog[open]'))
});
const penguinThoughts=[
  'Small steps still carry you forward.',
  'Start with the next line.',
  'You can take your time and still get there.',
  'A rough first try gives you something to work with.',
  'One quiet stretch of focus is enough for now.',
  'It’s okay to stop and catch your breath.',
  'Look how far all those small steps got you.'
];
let penguinThoughtIndex=0;
function nextPenguinThought(){
  penguinThoughtIndex=(penguinThoughtIndex+1)%penguinThoughts.length;
  const thought=penguinThoughts[penguinThoughtIndex];
  $('#penguin-thought').textContent=thought;
  return thought;
}
$('#penguin-next').onclick=()=>announce(nextPenguinThought());
$('#landscape').innerHTML=renderLandscape();
const shootingStars=createShootingStars($('#landscape .world'));
new ResizeObserver(()=>{
  positionGardenLandmarks();
  positionEveningCamera();
  if(activePanel==='garden-landmark')positionPanel(visiblePanel(),landmarkAnchor(selectedLandmark));
}).observe(app);
$('#garden-landmarks').addEventListener('click',event=>{
  const constellation=event.target.closest('[data-sky-constellation]');
  if(constellation){openUnlockedConstellation(constellation.dataset.skyConstellation,constellation,snapshotThrough);return;}
  const button=event.target.closest('[data-garden-landmark]');
  if(button?.dataset.skyCourse)openGardenCourse(button.dataset.skyCourse,button);
  else if(button)openGardenLandmark(Number(button.dataset.gardenLandmark));
});
$('#garden-snapshot-close').onclick=()=>{
  if(!gardenDuskPreview){setGardenSnapshot('');return;}
  gardenDuskPreview=false;
  render();
  if(!updateGardenSnapshotLabel())workspaceButton('focus').focus({preventScroll:true});
  announce('Dusk preview ended.');
};
$('#garden-snapshot [data-open-postcard]').onclick=event=>openGardenPostcard(undefined,event.currentTarget);
const crochet=installCrochet({root:$('#crochet-workspace'),storage,storageEvent:key=>workspaceStorageEvent(key,adminSandbox),notify:message=>{toast(message);announce(message);}});
const journal=installJournal({root:$('#journal-workspace'),storage,storageEvent:key=>workspaceStorageEvent(key,adminSandbox),projects:()=>loadCrochet(storage).projects,notify:confirmChange,
  getWorkSessions:day=>journalWorkSessions(state.history,day),
  getTemplates:()=>state.journalTemplates,saveTemplates:templates=>{
    const previous=state.journalTemplates;state.journalTemplates=templates;
    if(persist())return true;
    state.journalTemplates=previous;return false;
  },
  getReflections:()=>state.weeklyReflections,saveReflection:record=>{
    const previous=state.weeklyReflections;
    state.weeklyReflections=[...previous.filter(item=>item.week!==record.week),record];
    if(persist())return true;
    state.weeklyReflections=previous;return false;
  },
  linkedNotes:id=>linkedStickyNotes('journal',id),
  fileSelection:fileJournalSelection,
  getPassageTargets:journalPassageTargets,savePassageAction:saveJournalPassageAction,
  onChange:()=>{if(inSchedule())renderCalendar();}
});
const todayDashboard=installTodayDashboard({dialog:$('#today-dashboard'),getPlan:todayPlan,runAction:runTodayAction,openQuickAdd:openCompactQuickAdd,
  savePriority:saveTodayPriority,saveFirstTaskNoRoom,saveOriginalPlan,getOverview:todayOverviewFor});
function todayOverviewFor(date,view){
  return todayOverview(state,{date,now:new Date(),tasks:gardenTasks(),includePlanChanges:view==='review',
    events:visibleCalendarEvents(state.calendarEvents,state.calendars,state.hiddenCalendars),crochet:crochet.sessionBlocks(date)});
}
function saveOriginalPlan(day){
  if(day!==dayKey())return {error:'Open Today to save the current day’s plan.'};
  const previous=state.dayPlanSnapshots;
  if(previous.some(item=>item.day===day))return {message:'The original plan is already saved.'};
  const at=Date.now();
  state.dayPlanSnapshots=[...previous,{day,at,rows:dayPlanRows(state,new Date(at))}];
  if(!persist()){state.dayPlanSnapshots=previous;return {error:'Could not save the original plan.'};}
  return {message:'Original plan saved. Open Day review to compare.'};
}
function saveFirstTaskNoRoom(day){
  const previous=state.firstTaskPlans,today=dayKey();
  if(day>today)return {error:'Choose today or an earlier date.'};
  const result=todayOverviewFor(new Date(day+'T12:00:00'),'review').firstTask;
  if(!result||!['none','no-room'].includes(result.status))return {error:'The first-task outcome has changed.'};
  const plans=rememberFirstTaskPlans(state,today);
  const plan=plans.find(item=>item.day===day);
  const noRoom=!plan.noRoom;
  const updated={...plan};
  if(noRoom)updated.noRoom=true;else delete updated.noRoom;
  state.firstTaskPlans=plans.map(item=>item===plan?updated:item);
  if(!persist()){state.firstTaskPlans=previous;return {error:'Could not save the first-task outcome.'};}
  return {message:noRoom?'Marked as ran out of room.':'Cleared the ran-out-of-room status.'};
}
const stickyBoard=installStickyNotes({root:$('#notes-workspace'),getNotes:()=>state.stickyNotes,getTasks:gardenTasks,getRelated:relatedNoteTargets,saveNotes:saveStickyNotes,
  getAreas:()=>state.noteAreas,saveAreas:saveStickyAreas,
  getPins:()=>state.notePins,savePins:saveStickyPins,
  createTask:(noteId,text,anchor,noteSelection)=>openTaskEditor(null,anchor,{noteId,noteSelection,text:text.split(/\r?\n/)[0].trim().slice(0,160),description:text.slice(0,2000)}),
  notify:confirmChange});
const focusNotes=installFocusNotes({
  button:$('#focus-linked-notes'),stackButton:$('#focus-note-stacks'),panel:$('#focus-notes-panel'),getNotes:()=>state.stickyNotes,
  saveNotes:saveStickyNotes,onEdit:()=>stickyBoard.render()
});
let annotationDraft;
const reading=installReadingShelf({root:$('#reading-workspace'),storage,notify:confirmChange,getRituals:()=>state.dailyRituals,getNotes:()=>state.readingNotes,
  saveNotes:notes=>{
    const previous=state.readingNotes;
    state.readingNotes=notes;
    if(persist())return true;
    state.readingNotes=previous;
    return false;
  },openCalendar:()=>calendarToggle.click(),linkedNotes:id=>linkedStickyNotes('book',id),
  getShelfRows:()=>state.readingShelfRows,getBookends:()=>state.readingBookends,
  getLibrary:()=>state.libraryBooks,saveLibrary:(id,values,room)=>saveReadingChanges(saveLibraryBook(state,id,values,room)),
  manageBook:(id,action,target)=>saveReadingChanges(manageShelfBook(state,id,action,target)),
  getFinished:()=>state.finishedBooks,bookReward:id=>gardenReward(state.gardenGrowth,'book',id),
  getCollections:()=>state.readingCollections,saveCollections:collections=>{
    const previous=state.readingCollections;state.readingCollections=collections;
    if(persist())return true;
    state.readingCollections=previous;return false;
  },
  finishBook:finishReadingBook,saveBook:(id,values)=>saveReadingChanges(editFinishedBook(state,id,values)),
  mergeBooks:(source,target)=>saveReadingChanges(mergeShelfBooks(state,source,target))});
const automaticBackup=adminSandbox?null:installAutomaticBackup({storage,getState:()=>state,getCaptures:availableCaptures});
const backup=installBackup({dialog:$('#backup-dialog'),storage,getState:()=>state,getCaptures:availableCaptures,notify:toast,automaticBackup,sandbox:adminSandbox});
const compass=installFocusCompass({getState:()=>state,save:()=>{const ok=persist();if(ok)syncSound();return ok;},notify:toast,
  onGoalChanged:()=>{if(activePanel==='progress')refreshPanel();},
  beforeTimerChange:checkCompletion,afterTimerChange:()=>{render();wake();if(activePanel==='pagoda')refreshPanel();$('#toggle-timer').focus({preventScroll:true});}});
const commandPalette=installCommandPalette({dialog:$('#command-palette'),getEntries:commandEntries});
const openPostcardViewpoints=installPostcardViewpoints({
  getViews:()=>state.postcardViewpoints,
  save:views=>{const previous=state.postcardViewpoints;state.postcardViewpoints=views;if(persist())return true;state.postcardViewpoints=previous;return false;},
  getScene:()=>({design:sceneGardenDesign(),appearance:effectiveAppearance,through:snapshotThrough}),
  paint:(container,view,through)=>mountGardenPreview(container,view.appearance,{design:view.design,through,history:state.gardenGrowth,courses:gardenCourses(state.gardenGrowth,state.projects)}),
  download:savePostcard,dayKey
});
const officeHours=installOfficeHours({getState:()=>state,focusedTask,notify:toast,switchTask:()=>currentTaskButton.click(),
  switchPlan:stuckFocusPlan,applySwitch:applyStuckFocusSwitch,
  startRetry:startOfficeRetry,
  save:saveOfficeQuestions});
$('#stuck-now').onclick=$('#focus-stuck').onclick=officeHours.captureFocused;
const pickupButton=$('#pick-up-here'),pickupPanel=$('#focus-pick-up');
const coursesButton=$('#focus-course-sessions');
const renderReference=installReferenceEditor({button:$('#pin-focus-reference'),card:$('#focus-reference'),
  getTask:()=>courseTaskContext(state.tasks.find(task=>task.id===pickupPanel.dataset.taskId),state.timer),
  notify:message=>{toast(message);announce(message);},
  save:(id,reference)=>{
    const task=state.tasks.find(item=>item.id===id);if(!task)return false;
    const previous=task.reference,timer=state.timer;task.reference=reference;
    if(timer.courseContext?.taskId===id)state.timer={...timer,courseContext:{...timer.courseContext,reference}};
    if(!persist()){task.reference=previous;state.timer=timer;return false;}
    render();return true;
  }});
installMiniTimer({launch:$('#open-mini-timer'),getState:()=>state,taskTitle:()=>focusedTask()?.text,reference:()=>courseTaskContext(focusedTask(),state.timer)?.reference,
  savePauseNote,
  toggle:()=>timerButton.click(),extend:()=>action(()=>extendTimer(state,300000)),
  capture:text=>{saveCapture(storage,text,currentCaptureContext());renderCaptures();},notify:toast});
const helpGuide=installHelp({dialog:$('#help-guide'),onAction:runHelpAction,canNavigate:()=>!activePanel&&!document.querySelector('dialog[open]:not(#help-guide)')});
const openVersionHistory=installVersionHistory($('#version-history'));
const commandPrompt=installCommandPrompt({root:$('#prompt-workspace'),getEntries:commandEntries,version:appVersion,
  getNoteEntries:noteSearchEntries,
  openHelp:()=>helpGuide.open('command-prompt'),
  editHistory:applyPromptEdit,
  getAliases:()=>state.settings.promptAliases||[],
  saveAliases:items=>savePromptSettings('promptAliases',loadPromptAliases(items)),
  getNamedHistory:()=>state.settings.namedPromptHistory||[],
  saveNamedHistory:items=>savePromptSettings('namedPromptHistory',loadNamedPromptHistory(items)),
  getCurrentTask:()=>focusedTask()?.id,
  getSetups:()=>state.focusSetups.map(({id,name})=>({id,title:name})),
  startSetup:startFocusSetup,
  openWorkspace:name=>{visitWorkspace(name);return workspace===name;},
  runTimer:runPromptTimer,
  getFocusTasks:()=>promptTaskChoices(gardenFocusQueue()),
  getTasks:()=>promptTaskChoices(promptPlanningTasks()),
  getTaskDetails:()=>promptTaskChoices(gardenTasks()),
  getProjects:()=>state.projects.filter(project=>!project.archived).map(project=>({id:project.id,title:project.name})),
  projectResume:resumeProject,
  inboxNext:promptInboxNext,
  officeList:promptOfficeQuestions,
  taskDetails:promptTaskDetails,
  previewTask:previewPromptTask,
  subtasks:promptSubtasks,
  check:completePromptSubtask,
  today:promptToday,
  agenda:promptTomorrowAgenda,
  freeTomorrow:promptFreeTomorrow,
  conflictsTomorrow:promptConflictsTomorrow,
  actualAgenda:promptActualAgenda,
  blockSplit:promptBlockSplit,
  getSkips:promptSkipChoices,
  skipBlock:previewPromptSkip,
  blockNext:promptBlockNext,
  resumeTask:promptResumeTask,
  setWrap:promptWrap,
  switchTask:previewPromptSwitch,
  openReference:promptOpenReference,
  timeLeft:promptTaskTimeLeft,
  estimate:promptEstimateComparison,
  gap:promptGaps,
  due:promptDue,
  setDeadline:previewPromptSetDeadline,
  plan:previewPromptDeadline,
  wait:promptWaitingDetails,
  getWaitingTasks:()=>promptTaskChoices(promptPlanningTasks().filter(task=>task.waitingFor)),
  getWaitingTask:promptWaitingTaskId,
  unblock:previewPromptUnblock,
  getMistakes:promptMistakeChoices,
  retry:id=>{
    const result=startMistakeFocus(id);
    return result===true?'Mistake retry started in Garden.':result;
  },
  resumeJournal:promptResumeJournal,
  pin:pinPromptTask,
  pause:reason=>runPromptTimer('pause',0,undefined,reason),
  next:promptNext,
  fit:promptFit,
  handoff:savePromptHandoff,
  stuck:savePromptQuestion,
  schedule:previewPromptSchedule,
  getBlocks:promptMoveChoices,
  move:previewPromptMove,
  extend:previewPromptExtension,
  finish:promptFinishTask,
  snooze:snoozePromptTask,
  getBooks:()=>promptBooks().map(book=>({id:book.id,title:book.title,context:book.author})),
  getCounters:()=>loadCrochet(storage).projects.flatMap(project=>[
    {projectId:project.id,counterId:null,title:'Rows',context:project.name},
    ...project.counters.map(counter=>({projectId:project.id,counterId:counter.id,title:counter.name,context:project.name}))
  ]),
  read:savePromptReadingPosition,
  bookResume:promptBookResume,
  bookReviewsDue:promptBookReviewsDue,
  bookGoal:savePromptBookGoal,
  rowStatus:promptRowStatus,
  shutdown:promptShutdown,
  recapToday:promptRecapToday,
  getStitchProjects:()=>loadCrochet(storage).projects.map(({id,name,hook})=>({id,title:name,context:hook})),
  stitchResume:promptStitchResume,
  backupStatus:promptBackupStatus,
  getViewpoints:()=>state.postcardViewpoints.map(({id,name})=>({id,title:name})),
  postcard:promptPostcard,
  checkpoint:({projectId,counterId},note)=>{
    const result=crochet.checkpointCounter(projectId,counterId,note);
    if(result.error)return result.error;
    return `Checkpoint saved · ${result.project} · ${result.name} · Row ${result.count.toLocaleString()}\n${note}`;
  },
  dusk:previewPromptDusk,
  reviewWeek:promptReviewWeek,
  getSoundtracks:()=>state.soundtracks.map(({id,name,source})=>({id,title:name,context:source==='youtube'?'YouTube':'Spotify'})),
  play:openPromptSoundtrack,
  row:({projectId,counterId},step)=>{
    const result=crochet.adjustCounter(projectId,counterId,step);
    if(result.error)return result.error;
    const {name,project,count,checkpoint}=result;
    return `${name} · ${project} · ${count.toLocaleString()} ${count===1?'row':'rows'}\n`+
      (checkpoint?`Last checkpoint: Row ${checkpoint.row.toLocaleString()} · ${checkpoint.note}`:'No checkpoint saved for this counter.');
  },
  addTask:title=>{
    if(title.length>300)return 'Use a task title of 300 characters or fewer.';
    openTaskEditor(null,$('#prompt-input'),{text:title});
    return 'Task editor opened. Save the task when it’s ready.';
  },
  capture:text=>{
    if(text.length>1000)return 'Use a thought of 1,000 characters or fewer.';
    try{saveCapture(storage,text);}catch{return 'Could not save this thought on this device.';}
    renderCaptures();
    return 'Saved to the Note inbox.';
  }});
$('#open-help').onclick=()=>helpGuide.open();
document.querySelectorAll('[data-command-launch]').forEach(button=>button.onclick=()=>commandPalette.open());
applyIcons();

function savePromptSettings(key,value){
  const previous=state.settings;
  state.settings={...previous,[key]:value};
  if(persist())return true;
  state.settings=previous;return false;
}

function saveStickyPins(ids){
  const previous=state.notePins;
  state.notePins=stickyPinIds(ids,state.stickyNotes);
  if(persist())return true;
  state.notePins=previous;
  return false;
}

function saveStickyAreas(areas){
  const previous=state.noteAreas;
  state.noteAreas=loadNoteAreas(areas);
  if(persist())return true;
  state.noteAreas=previous;return false;
}

function saveStickyNotes(notes){
  const previous=state.stickyNotes, scratch=state.notes,previousPins=state.notePins;
  const oldById=new Map(previous.map(note=>[note.id,note])),now=Date.now();
  state.stickyNotes=notes.map(note=>{
    const old=oldById.get(note.id);
    return !old||old.title!==note.title||old.body!==note.body?{...note,editedAt:now}:note;
  });
  state.notePins=stickyPinIds(previousPins,state.stickyNotes);
  state.notes=notes.find(note=>note.id===scratchNoteId)?.body||'';
  if(persist())return true;
  state.stickyNotes=previous;
  state.notes=scratch;
  state.notePins=previousPins;
  return false;
}
function saveScratchpad(body){
  const notes=state.stickyNotes;
  const scratch=notes.find(note=>note.id===scratchNoteId);
  if(!scratch&&!body)return true;
  const next=scratch?notes.map(note=>note===scratch?{...note,body}:note):[...notes,{...stickyBoard.newNote(body,'Quick Notes'),id:scratchNoteId}];
  if(!saveStickyNotes(next))return false;
  stickyBoard.render();
  return true;
}

function setTaskSidebar(open){
  open=open&&!state.focusMode;
  if(open&&!desktopTasks.matches&&!pickupPanel.hidden)closePickup();
  taskSidebar.hidden=!open;
  const toggle=$('[data-panel="tasks"]');
  toggle.setAttribute('aria-expanded',String(open));
}
const taskToggle=$('[data-panel="tasks"]');
taskToggle.removeAttribute('aria-haspopup');
taskToggle.setAttribute('aria-controls','task-sidebar');
const calendarToggle=$('#workspace-tabs [data-workspace="calendar"]');
const workspaceNav=$('#workspace-tabs'),workspaceMore=$('#workspace-more'),workspaceLibrary=$('#workspace-library');
const compactNavigation=matchMedia('(max-width:640px)');
function setWorkspaceMenu(open,restore=false){
  workspaceMore.setAttribute('aria-expanded',String(open));
  if(restore)workspaceMore.focus({preventScroll:true});
  if(open)(workspaceLibrary.querySelector('[aria-pressed="true"]')||workspaceLibrary.querySelector('button')).focus({preventScroll:true});
}
function workspaceMenuOpen(){return workspaceMore.getAttribute('aria-expanded')==='true';}
workspaceMore.onclick=()=>{
  const open=workspaceMenuOpen();
  setWorkspaceMenu(!open,open);
};
workspaceNav.addEventListener('focusout',event=>{
  if(workspaceMenuOpen()&&event.relatedTarget&&!workspaceNav.contains(event.relatedTarget))setWorkspaceMenu(false);
});
compactNavigation.addEventListener('change',()=>{
  const focused=document.activeElement;
  setWorkspaceMenu(false);
  if(compactNavigation.matches&&workspaceLibrary.contains(focused))workspaceMore.focus({preventScroll:true});
  if(!compactNavigation.matches&&focused===workspaceMore)workspaceButton(workspace).focus({preventScroll:true});
});
function gardenToolAnchor(id){return $('#objects [data-panel="'+id+'"]')||(id==='pagoda'?$('#garden-settings'):$('#garden-tools'));}
const gardenSettingsSections=[['pagoda','Timer'],['appearance','Appearance'],['music','Music & video'],['backup','Backups']];
const gardenToolGroups=[
  ['Settings',[
    ['pagoda','focus','Timer settings','Durations, routines, warnings','pomodoro breaks chimes notifications'],
    ['appearance','appearance','Appearance','Lighting, seasons, weather','theme night day motion palette'],
    ['music','music','Music & video','Spotify, YouTube, ambient sound','audio mute volume playlists'],
    ['backup','external','Backup & restore','Protect or transfer your data','export import snapshot recovery']
  ]],
  ['Garden',[
    ['garden-studio','sliders','Edit landscape','Arrange scenery and save layouts','studio props mountains'],
    ['garden-history','sprout','Garden Field Guide','Landmarks, constellations, postcards','stars trees lanterns history']
  ]],
  ['Notes & support',[
    ['notes','note','Quick notes','Capture a thought or open the inbox','sticky distraction scratchpad'],
    ['task-reminders','calendar','Task reminders','Save something to revisit later','future deferred remind me notification'],
    ['context-reminders','calendar','Garden reminders','Remind me at a break, task start, or block end','break focus task calendar end notification'],
    ['help','help','Help guide','How-to guides and shortcuts','instructions documentation version history']
  ]]
];
let gardenToolQuery='',lastGardenTool='';

function gardenToolsMarkup(){
  return header('GARDEN','Tools')+`<label class="garden-tools-search">${icon('search')}
    <span class="sr-only">Find a Garden tool</span><input id="garden-tool-search" type="search" placeholder="Find a tool" autocomplete="off" value="${escape(gardenToolQuery)}"></label>
    <div class="garden-tool-groups">${gardenToolGroups.map(([title,tools])=>`<section class="garden-tool-group">
      <h3>${title}</h3><div class="garden-tools-list">${tools.map(([id,symbol,label,description,keywords])=>`
        <button type="button" data-home-tool="${id}" data-tool-keywords="${keywords}" aria-haspopup="dialog">
          <span class="garden-tool-icon">${icon(symbol)}</span><span><strong>${label}</strong><small>${description}</small></span>
        </button>`).join('')}</div></section>`).join('')}</div>
    <p class="garden-tools-empty" role="status" hidden>No tools match that search.</p>`;
}
function filterGardenTools(panel){
  const terms=gardenToolQuery.trim().toLowerCase().split(/\s+/);
  let matches=false;
  for(const group of panel.querySelectorAll('.garden-tool-group')){
    for(const button of group.querySelectorAll('[data-home-tool]')){
      const text=(group.querySelector('h3').textContent+' '+button.textContent+' '+button.dataset.toolKeywords).toLowerCase();
      button.hidden=!terms.every(term=>text.includes(term));
    }
    group.hidden=!group.querySelector('[data-home-tool]:not([hidden])');
    matches||=!group.hidden;
  }
  panel.querySelector('.garden-tools-empty').hidden=matches;
}
function addGardenToolsReturn(panel,id,anchor){
  panel.querySelector('[data-return-garden-tools]')?.remove();
  if(anchor?.id!=='garden-tools'||id==='garden-tools')return;
  panel.querySelector('.panel-header>div')?.insertAdjacentHTML('afterbegin',
    `<button type="button" class="garden-tools-return" data-return-garden-tools>${icon('left')}<span>All tools</span></button>`);
}
function syncSettingsNavigation(panel,id){
  panel.querySelector('.garden-settings-nav')?.remove();
  const isSettings=gardenSettingsSections.some(([section])=>section===id);
  panel.classList.toggle('garden-settings-panel',isSettings);
  if(!isSettings)return;
  panel.querySelector('.panel-header').insertAdjacentHTML('afterend',`<nav class="garden-settings-nav" aria-label="Garden settings">
    ${gardenSettingsSections.map(([section,label])=>`<button type="button" id="garden-setting-${id}-${section}" data-garden-setting="${section}" ${section===id?'aria-current="page"':''} ${section==='backup'?'aria-haspopup="dialog"':''}>${label}</button>`).join('')}</nav>`);
}
function inSchedule(){return workspace==='planner'||workspace==='calendar';}
let sidebarBeforeFocus=desktopTasks.matches;
setTaskSidebar(sidebarBeforeFocus);
desktopTasks.addEventListener('change',()=>setTaskSidebar(workspace==='focus'&&desktopTasks.matches));

function showWorkspace(next){
  if(next!=='reading'&&reading.close()===false)return;
  if(next!=='calendar')todayCalendarReturn=null;
  if(next!=='calendar'&&calendarOverlapSelection)clearCalendarOverlap();
  if(workspace==='planner'&&next!=='planner')planner.leaveProjectVisit();
  if(workspace==='notes'&&next!=='notes')stickyBoard.flushText();
  if(next!=='focus'&&gardenDuskPreview){
    gardenDuskPreview=false;
    updateGardenSnapshotLabel();
  }
  workspace=next;
  app.dataset.workspace=next;
  $('.sky').hidden=next!=='focus';
  if(next!=='focus'){closePickup();$('#focus-retry').hidden=true;}
  $('#crochet-workspace').hidden=next!=='crochet';
  $('#journal-workspace').hidden=next!=='journal';
  $('#notes-workspace').hidden=next!=='notes';
  $('#prompt-workspace').hidden=next!=='prompt';
  $('#reading-workspace').hidden=next!=='reading';
  if(next==='notes')stickyBoard.render();
  if(next==='reading')reading.render();
  focusNotes.update(next==='focus'?focusedTask():null,next==='focus');
  $('#objects').hidden=next!=='focus';
  $('#workspace-today').hidden=next==='focus';
  $('#garden-tools').hidden=next!=='focus';
  $('#garden-settings').hidden=next!=='focus';
  taskToggle.hidden=next!=='focus';
  $('#penguin').hidden=next!=='focus';
  workspaceNav.querySelectorAll('button[data-workspace]').forEach(button=>{
    button.setAttribute('aria-pressed',String(button.dataset.workspace===next));
  });
  const current=workspaceLibrary.querySelector('[aria-pressed="true"] .workspace-label');
  workspaceMore.classList.toggle('workspace-more-current',Boolean(current));
  workspaceMore.setAttribute('aria-label',current?'More workspaces · Current: '+current.textContent:'More workspaces');
  setWorkspaceMenu(false);
  if(next==='focus')renderNextCommitment(new Date());
  renderGardenTaskReminder();
}
$('#workspace-tabs').addEventListener('click',event=>{
  const button=event.target.closest('button[data-workspace]');
  if(!button)return;
  const inMore=compactNavigation.matches&&workspaceLibrary.contains(button);
  if(button.dataset.workspace===workspace){
    if(workspace==='calendar'&&closePanel()!==false)goToCalendarToday();
    if(inMore)setWorkspaceMenu(false,true);
    return;
  }
  if(workspace==='planner')planner.rememberQuickCursor();
  const restoreDraft=!internalWorkspaceVisit;
  if(restoreDraft)parkWorkspaceEditor();
  if(confirmTaskEditorLeave(false,()=>button.click())||closePanel(false)===false)return;
  closeTaskMenu(false);
  const next=button.dataset.workspace;
  if(next==='planner'||next==='calendar'){
    const draft=restoreDraft&&workspaceDrafts.get(next);
    if(!openSchedule(next,button,draft?.day,draft?.minute))return;
    if(restoreDraft&&!resumeWorkspaceEditor()&&next==='planner')planner.focusQuickDraft();
    return;
  }
  if(inSchedule()){
    closeCalendar();
    if(next==='focus'){if(!restoreDraft||!resumeWorkspaceEditor())button.focus({preventScroll:true});return;}
  }
  showWorkspace(next);
  setTaskSidebar(next==='focus'&&desktopTasks.matches);
  if(restoreDraft&&resumeWorkspaceEditor())return;
  if(restoreDraft&&next==='notes'&&stickyBoard.focusLastEdit())return;
  if(next==='prompt'&&!inMore){commandPrompt.focus();return;}
  (inMore?workspaceMore:button).focus({preventScroll:true});
});

function workspaceButton(name){return $(`#workspace-tabs [data-workspace="${name}"]`);}
function visitWorkspace(name){
  if(state.focusMode&&name!=='focus')toggleFocusMode();
  const button=workspaceButton(name);
  const previous=internalWorkspaceVisit;
  internalWorkspaceVisit=true;
  try{button.click();}finally{internalWorkspaceVisit=previous;}
  return button;
}
function todayPlan(){
  const now=new Date(),timer=state.timer;
  const tasks=gardenTasks(),current=focusedTask(now),next=nextGardenCommitment(now,tasks);
  const ready=gardenFocusQueue(now,tasks);
  return {current,timerTitle:timer.mode==='break'?'Rest timer':'',...todayTimerStatus(),
    next:next?`${next.title} · ${commitmentTime(new Date(next.start),now)}`:'',
    tomorrow:todayTomorrow(now,tasks),
    queue:ready.filter(task=>task.id!==current?.id).slice(0,4).map(task=>({task,minutes:task.estimate})),
    priorityChoices:todayPriorityChoices(now,tasks,ready),
    attention:dueReminders(tasks,state.subscriptions,now).map(reminder=>({...reminder,detail:reminderDetail(reminder)})),
    inboxCount:availableCaptures().length};
}
function todayPriorityChoices(now,tasks=gardenTasks(),ready=gardenFocusQueue(now,tasks)){
  const day=dayKey(now),booked=new Map();
  for(const block of calendarBlocks(tasks,now)){
    if(openFocusBlock(block)&&!booked.has(block.task.id))booked.set(block.task.id,block.taskDay||block.occurrence);
  }
  const projects=new Map(state.projects.map(project=>[project.id,project.name]));
  const ordered=new Map([...ready,...tasks.slice().sort((a,b)=>a.text.localeCompare(b.text))]
    .map(task=>[task.id,task]));
  return [...ordered.values()].flatMap(task=>{
    const status=taskStatus(task,now);
    if(status==='skipped'||task.done)return [];
    const occurrence=repeats(task)?status==='todo'?day:booked.get(task.id):null;
    if(repeats(task)&&!occurrence)return [];
    return [{taskId:task.id,title:task.text,project:projects.get(task.projectId),...(occurrence?{occurrence}:{})}];
  });
}
function saveTodayPriority(day,id,remove){
  const now=new Date();
  if(day!==dayKey(now))return {error:'The date changed. Open Today again to choose priorities for the new day.'};
  const choice=remove?{taskId:id}:todayPriorityChoices(now).find(item=>item.taskId===id);
  if(!choice)return {error:'That task is no longer available to pin.'};
  const entry={taskId:id,title:choice.title,...(choice.occurrence?{occurrence:choice.occurrence}:{})};
  const previous=state.todayPriorities,next=changeTodayPriorities(previous,day,entry,remove);
  if(!next)return {error:remove?'This task is already unpinned.':'Pin up to three tasks. Unpin one to make room.'};
  state.todayPriorities=next;
  if(!persist()){state.todayPriorities=previous;return {error:'Could not save today’s priorities.'};}
  return {message:remove?'Task unpinned.':'Task pinned for today.'};
}
function todayTomorrow(now,tasks){
  const date=shiftDay(now,1),day=dayKey(date),pin=tomorrowPinFor(day);
  const task=pin&&tomorrowChoices(date,tasks).choices.find(item=>item.id===pin.taskId);
  if(!task)return {date};
  const {booked,following}=firstTaskMorning(task,date,tasks,state.calendarEvents,state.tomorrowPlan);
  const fallback=tomorrowFallback(task,date,pin.fallbackTaskId,now);
  return {date,task,handoff:sessionHandoff(task),journalAction:pin.journalAction,booked:booked&&calendarBlockTimeLabel({},booked),following,
    fallbackRows:fallbackPreviewRows(fallback)};
}
function todayTimerStatus(){
  const {status}=state.timer;
  return {timerStatus:status==='overtime'?'Overtime':status==='running'?'Timer running':status==='paused'?'Timer paused':'Timer ready',
    timerLabel:['overtime','running'].includes(status)?'Open timer':status==='paused'?'Continue timer':'Start timer',
    notice:state.timerFinishNotice};
}
function todayButton(){
  return $(workspace==='focus'?'#garden-today':'#workspace-today');
}
function openToday(anchor=todayButton(),view){
  if(closePanel(false)===false)return;
  closeTaskMenu(false);
  checkCompletion();
  todayDashboard.open(anchor,view);
  todayDashboard.updateTimer(todayTimerStatus());
}
function runTodayAction(action,fields,model,origin,restore){
  const resume=()=>{
    restore(todayButton());
    todayDashboard.updateTimer(todayTimerStatus());
  };
  if(action==='timer-ack'){$('#dismiss-timer-finish-notice').click();return;}
  if(action==='timer-details'){$('#open-timer-finish-session').click();return;}
  if(action==='journal'){
    visitWorkspace('journal');
    if(workspace==='journal')journal.openDigest(model.day,todayReflection(model),resume);
    return;
  }
  if(['planned','actual','recorded-block'].includes(action)){
    if(openSchedule('calendar',origin,model.date)){
      const layer=action==='planned'?'planned':'actual';
      if(scheduleLayer!==layer)$('[data-calendar-activity="'+layer+'"]').click();
      else if(!planner.calendarVisible())planner.setCalendarLayout('day',model.date);
      if(action!=='planned')todayCalendarReturn={resume};
      if(action==='recorded-block')openTodayRecordedBlock(fields,model);
    }
    return;
  }
  if(action==='block'){
    const block=JSON.parse(fields.destination);
    if(block.eventId||block.start!==undefined){
      showScheduledBlock(block,true,target=>{
        target?.click();
        todayCalendarReturn={resume,panel:target&&activePanel};
      });
      return;
    }
    action='task';
    fields={taskId:block.taskId};
  }
  if(action==='attention'){
    const reminder=dueReminders(gardenTasks(),state.subscriptions,new Date()).find(item=>item.key===fields.reminderKey);
    if(!reminder){resume();return;}
    if(reminder.kind==='follow-up'||reminder.kind==='renewal'){
      openReminderDetails(reminder,origin);
      return;
    }
    action='task';
    fields={taskId:reminder.id};
  }
  if(action==='task'||action==='priority-task'){
    if(!state.tasks.some(task=>task.id===fields.taskId)){
      toast('This task is no longer in Planner.');
      if(action==='priority-task')resume();else origin.focus({preventScroll:true});
      return;
    }
    visitWorkspace('planner');
    if(workspace==='planner')openTaskEditor(fields.taskId,$('#planner-heading'),action==='priority-task'?{returnToToday:resume}:null);
    return;
  }
  if(action==='timer'||action==='queue'){
    visitWorkspace('focus');
    if(workspace!=='focus')return;
    if(action==='queue'){openPanel('focus-task',currentTaskButton);return;}
    checkCompletion();
    if(!['running','overtime'].includes(state.timer.status))timerButton.click();
    timerButton.focus({preventScroll:true});
    return;
  }
  const routes={planner:'planner',replan:'replan',tomorrow:'tomorrow',inbox:'capture-inbox',recap:'day-recap','focus-history':'progress'};
  if(routes[action])runHelpAction(routes[action]);
}
function openTodayRecordedBlock({recordKind,recordId},model){
  const item=model.strip.find(item=>item.kind===recordKind&&item.id===recordId);
  if(!item)return;
  const attribute={Focus:'data-replay-session','Checked off':'data-replay-session',Logged:'data-actual-activity',Attended:'data-event-attendance',Crochet:'data-crochet-session'}[recordKind];
  const moment=new Date(item.at);
  const minute=item.minute??moment.getHours()*60+moment.getMinutes();
  const findBlock=()=>calendarGrid.querySelector(`[data-date="${model.day}"] button[${attribute}="${CSS.escape(recordId)}"]`);
  scrollCalendarTo(model.date,Math.max(0,minute-30));
  let target=findBlock();
  if(!target&&$('#calendar-project').value!=='all'){
    planner.setCalendarProject('all');
    scrollCalendarTo(model.date,Math.max(0,minute-30));
    target=findBlock();
  }
  if(target){
    target.click();
  }else{
    const attendance=recordKind==='Attended'&&state.eventAttendance.find(item=>item.id===recordId);
    if(attendance)openEventAttendance(todayButton(),attendance.eventId,attendance.day);
    else toast('This record is hidden in the current Calendar view.');
  }
  todayCalendarReturn.panel=activePanel;
}
function takeTodayBlockReturn(){
  if(!activePanel||todayCalendarReturn?.panel!==activePanel)return;
  const {resume}=todayCalendarReturn;
  todayCalendarReturn=null;
  return resume;
}
function relatedNoteTargets(){
  return [
    action('Today dashboard','Open the plan and day review','agenda today review journal recap work log',()=>openToday()),
    ...readingShelf(state.dailyRituals,state.readingNotes,state.finishedBooks,state.libraryBooks).map(book=>({kind:'book',id:book.id,title:book.author?`${book.title} · ${book.author}`:book.title})),
    ...state.projects.map(project=>({kind:'project',id:project.id,title:project.name})),
    ...loadJournal(storage).map(entry=>({kind:'journal',id:entry.id,title:`${entry.title} · ${entry.date}`}))
  ];
}
function linkedStickyNotes(kind,id){
  const notes=state.stickyNotes.filter(note=>noteRelatedItems(note).some(item=>item.kind===kind&&item.id===id));
  if(!notes.length)return '';
  return `<div class="related-sticky-notes" role="group" aria-label="Linked sticky notes">
    <strong>Sticky notes</strong>${notes.map(note=>`<button type="button" data-open-sticky="${escape(note.id)}">${escape(note.title||note.body.trim().slice(0,60)||'Untitled note')}</button>`).join('')}</div>`;
}
function fileJournalSelection(action,{id,quote},leaveEditor){
  if(!loadJournal(storage).some(entry=>entry.id===id&&!entry.draft&&entry.body.includes(quote)))return 'The source passage changed. Reopen the entry and select it again.';
  const title=quote.split(/\r?\n/,1)[0].trim();
  if(action==='task'){
    leaveEditor();visitWorkspace('planner');
    openTaskEditor(null,$('#planner-heading'),{text:title.slice(0,160),description:quote.slice(0,2000),journalEntryIds:[id]});
    return;
  }
  const note={...stickyBoard.newNote(quote,title.slice(0,100)),related:[{kind:'journal',id}]};
  if(!saveStickyNotes([...state.stickyNotes,note]))return 'Could not save the sticky note. Try again.';
  leaveEditor();visitWorkspace('notes');stickyBoard.render();stickyBoard.focusNote(note.id);
  confirmChange('Sticky note created and linked to its journal entry.');
}
function journalPassageTasks(action){
  return action==='pin'?tomorrowChoices(shiftDay(new Date(),1)).choices:gardenTasks().filter(task=>!task.done);
}
function journalPassageTargets(action){
  return journalPassageTasks(action).map(task=>{
    const project=state.projects.find(item=>item.id===task.projectId)?.name;
    return {id:task.id,label:project?`${task.text} · ${project}`:task.text,note:task.resumeNote};
  }).sort((a,b)=>a.label.localeCompare(b.label));
}
function saveJournalPassageAction(action,value,{taskId,create}){
  if(!['handoff','pin'].includes(action))return {error:'Choose a passage action.'};
  const source=journalPassage(value);
  if(!source)return {error:'Select a passage of up to 500 characters.'};
  if(!loadJournal(storage).some(entry=>entry.id===source.entryId&&(!entry.draft||entry.digestDay)&&entry.body.includes(source.quote))){
    return {error:'The source passage changed. Save the entry or select the passage again.'};
  }
  const task=journalPassageTasks(action).find(item=>item.id===taskId);
  if(!task&&!(action==='pin'&&create))return {error:'This task is no longer available. Choose another task.'};
  function finish(message,undo,label){
    refreshTasks();confirmChange(message,undo,label);
    return {message};
  }
  if(action==='handoff'){
    const fields=['resumeNote','resumeJournal','journalEntryIds'];
    const before=Object.fromEntries(fields.map(key=>[key,task[key]]));
    const capture=captureTaskChange(task,fields);
    Object.assign(task,{resumeNote:source.quote,resumeJournal:source,
      journalEntryIds:[...new Set([...(task.journalEntryIds||[]),source.entryId])]});
    const undo=capture();
    if(!undo)return {message:'That passage is already saved as the task handoff.'};
    if(!persist()){Object.assign(task,before);return {error:'Could not save the handoff.'};}
    return finish('Journal passage saved as the task handoff.',withUndoDetails(undo,[{
      title:task.text,before:before.resumeNote||'No next step',after:source.quote
    }]),`Saved a Journal handoff for ${task.text}`);
  }
  const date=shiftDay(new Date(),1),day=dayKey(date),priorTasks=state.tasks;
  const first=create?{id:crypto.randomUUID(),text:source.quote.split(/\r?\n/,1)[0].slice(0,160),done:false,
    repeat:'none',date:'',time:'',description:source.quote,journalEntryIds:[source.entryId]}:task;
  if(create)state.tasks=[...priorTasks,first];
  const pinUndo=saveTomorrowPin(first.id,day,source);
  if(!pinUndo){
    state.tasks=priorTasks;
    return JSON.stringify(state.tomorrowPin?.journalAction)===JSON.stringify(source)&&state.tomorrowPin?.taskId===first.id&&state.tomorrowPin?.day===day?
      {message:'That passage is already pinned for tomorrow.'}:{error:'Could not pin tomorrow’s first action.'};
  }
  const removeAdded=create?captureAddedTask(first,priorTasks.length):null;
  const undo=removeAdded?latest=>{
    const draft={...latest,tasks:[...latest.tasks]};
    if(!pinUndo(draft)||!removeAdded(draft))return false;
    Object.assign(latest,{tasks:draft.tasks,tomorrowPin:draft.tomorrowPin});
    return true;
  }:pinUndo;
  return finish(`Pinned for ${shortScheduleDate(day)}.`,undo,`Pinned a Journal passage for ${first.text}`);
}
function journalPassageLink(source,label='Open Journal passage'){
  return `<button type="button" class="text-button journal-passage-link" data-open-journal-source="${escape(source.entryId)}"
    data-journal-passage="${escape(JSON.stringify(source))}">${escape(label)}</button>`;
}
function openJournalSource(id,trigger){
  if(!loadJournal(storage).some(entry=>entry.id===id)){
    trigger.textContent='Journal entry unavailable';trigger.setAttribute('aria-disabled','true');return;
  }
  if(confirmTaskEditorLeave(false,()=>openJournalSource(id,trigger)))return;
  const passage=trigger.dataset.journalPassage?journalPassage(JSON.parse(trigger.dataset.journalPassage)):null;
  trigger.closest('dialog[open]')?.close();
  visitWorkspace('journal');journal.openEntry(id,passage);
}
document.addEventListener('click',event=>{
  const source=event.target.closest('[data-open-journal-source]');
  if(source){openJournalSource(source.dataset.openJournalSource,source);return;}
  const button=event.target.closest('[data-open-sticky]');
  if(!button)return;
  const id=button.dataset.openSticky;
  if(!state.stickyNotes.some(note=>note.id===id))return;
  if(button.closest('#planner-project-changes'))planner.retainProjectVisitForNote();
  button.closest('dialog[open]')?.close();
  visitWorkspace('notes');stickyBoard.focusNote(id);
});
function noteSearchEntries(includeArchived=false){
  const notes=state.stickyNotes.map(note=>({
    kind:'Note',searchKey:'note:'+note.id,title:note.title||note.body.trim().split(/\r?\n/)[0]?.slice(0,85)||'Untitled note',
    detail:note.body.trim().replace(/\s+/g,' ').slice(0,100),search:note.body,
    run:returnToSearch=>{visitWorkspace('notes');stickyBoard.focusNote(note.id,returnToSearch);}
  }));
  const captures=[...availableCaptures(),...(includeArchived?state.captureArchive:[])].map(note=>({
    kind:note.archivedAt?'Archived note':'Captured note',searchKey:'capture:'+note.key,
    title:note.text.trim().split(/\r?\n/)[0].slice(0,85)||'Untitled note',
    detail:note.archivedAt?'Note inbox · Archive':'Note inbox · Unsorted',search:note.text,
    run:returnToSearch=>{openCapturedThought(note.key);stickyBoard.offerSearchReturn(returnToSearch);}
  }));
  return [...notes,...captures];
}
function commandEntries(includeArchived=false){
  const action=(title,detail,search,run)=>({kind:'Action',title,detail,search,run});
  const tasks=state.tasks.map(task=>({
    kind:'Task',searchKey:'task:'+task.id,title:task.text,detail:state.projects.find(project=>project.id===task.projectId)?.name||'Inbox',
    search:[task.description,...(task.labels||[])].join(' '),
    run:returnToSearch=>openTaskEditor(task.id,visitWorkspace('planner'),{returnToSearch})
  }));
  const books=readingShelf(state.dailyRituals,state.readingNotes,state.finishedBooks,state.libraryBooks).map(book=>({
    kind:'Book',searchKey:'book:'+book.id,title:book.title,detail:book.author,search:book.chapters.join(' '),
    run:returnToSearch=>{visitWorkspace('reading');reading.openBook(book.id,returnToSearch);}
  }));
  const entries=loadJournal(storage).map(entry=>({
    kind:'Journal',title:entry.title,detail:[entry.date,entry.mood].filter(Boolean).join(' · '),search:entry.body,
    run:()=>{visitWorkspace('journal');journal.openEntry(entry.id);}
  }));
  return [
    action('Command Prompt','Open the workspace for typed app commands','terminal console command line prompt',()=>visitWorkspace('prompt')),
    action('Help','Browse searchable instructions and keyboard shortcuts','guide how to tutorial features',()=>helpGuide.open()),
    action('Admin sandbox','Open an isolated test workspace','admin sandbox test demo sample data',()=>runHelpAction('admin-sandbox')),
    action('Version history','See what changed in each release','versions updates changelog release notes',()=>runHelpAction('versions')),
    action('Garden Studio','Edit the scene, move landmarks, and save a Garden layout','camera scenery layout personalize postcard',()=>runHelpAction('garden-studio')),
    action('Garden Field Guide','Browse landmarks, historical views, and course constellations','garden history semester stars trees lanterns cairns',()=>runHelpAction('garden-history')),
    action('Evening lights','Open the shutdown checklist by the lake','night sunset tomorrow shutdown',()=>runHelpAction('evening-lights')),
    action('Export Garden postcard','Download a PNG of your Garden','image caption semester',()=>runHelpAction('garden-postcard')),
    action('End-of-day recap','Review today’s work and tomorrow’s plans','daily recap finished moved tomorrow',()=>runHelpAction('day-recap')),
    action('Actual time','See logged focus and breaks in Calendar','actual timeline pause switch session replay',()=>runHelpAction('focus-replay')),
    action('Fit a task today','Compare which calendar blocks could move','tradeoffs trade-offs schedule today',()=>runHelpAction('tradeoffs')),
    action('Waiting for','Review tasks on hold and due follow-ups','waiting blocked response follow-up',()=>runHelpAction('waiting')),
    action('Project health','Find missing next actions, prerequisites, and deadline risks','blocked stalled capacity',()=>runHelpAction('health')),
    action('Mistake notebook','Review corrected reasoning and retry mistakes','practice errors exam topics',()=>runHelpAction('mistakes')),
    action('Task bundles','Arrange tasks and work through them in order','ordered batch routine sequence',()=>runHelpAction('bundles')),
    action('Journal patterns','Browse journal moods, tags, themes, and weekly reflections','weekly journal reflection patterns',()=>runHelpAction('journal-patterns')),
    action('Note inbox','File, link, or archive captured thoughts','capture ideas notes archive',()=>runHelpAction('capture-inbox')),
    action('Plan to deadline','Suggest focus blocks before a task is due','backward schedule estimate capacity',()=>{
      visitWorkspace('planner');$('[data-plan-deadline]')?.click();
    }),
    action('Build my week','Draft seven days of work around existing commitments','weekly plan deadlines available hours',()=>{
      visitWorkspace('planner');$('[data-build-week]')?.click();
    }),
    action('Start timer','Start or resume the current countdown','focus rest pomodoro',()=>{
      visitWorkspace('focus');closePanel(false);closeTaskMenu(false);
      if(!durationForm.hidden)finishEdit(timerButton);
      if(state.timer.status!=='running')timerButton.click();
      timerButton.focus({preventScroll:true});
    }),
    action('Replan today','Find new times for missed calendar blocks','schedule calendar',()=>{
      runHelpAction('replan');
    }),
    action('Plan tomorrow','Choose your first task and reserve time','next day schedule',()=>{
      visitWorkspace('planner');$('[data-plan-tomorrow]')?.click();
    }),
    action('Add task','Create a task in Planner','new create inbox',()=>openTaskEditor(null,visitWorkspace('planner'))),
    action('Task reminders','Add or review unscheduled tasks with a reminder','future remind later defer notification',()=>openPanel('task-reminders',visitWorkspace('planner'))),
    action('Garden reminders','Set reminders for breaks, task starts, and Calendar endings','focus context notification',()=>runHelpAction('context-reminders')),
    ...tasks,...noteSearchEntries(includeArchived),...books,...entries
  ];
}

function runHelpAction(action){
  if(action==='context-reminders'){visitWorkspace('focus');openPanel('context-reminders',gardenToolAnchor('context-reminders'));return;}
  if(action==='today-dashboard'){openToday();return;}
  if(action==='admin-sandbox'){
    openPanel('admin-sandbox',adminSandbox?$('[data-open-admin]'):$('#open-help'));return;
  }
  if(action==='garden-studio'){openGardenStudio();return;}
  if(action==='garden-postcard'){openGardenPostcard();return;}
  if(action==='evening-lights'){openEveningLights();return;}
  if(closePanel(false)===false)return;
  closeTaskMenu(false);
  const workspaces=['focus','planner','calendar','crochet','journal','notes','reading','prompt'];
  if(workspaces.includes(action)){visitWorkspace(action);return;}
  if(action==='search'){commandPalette.open();return;}
  if(action==='backup'){backup.open();return;}
  if(action==='recent-undo'){openRecentUndo();return;}
  if(action==='focus-replay'){
    visitWorkspace('calendar');$('[data-calendar-activity="actual"]').click();return;
  }
  if(action==='versions'){openVersionHistory();return;}
  if(action==='capture-inbox'){
    visitWorkspace('notes');openCaptureInbox();return;
  }
  const views={filters:'filters',review:'review',workload:'workload',reporting:'reporting',health:'health',bundles:'bundles',waiting:'waiting'};
  if(views[action]){
    visitWorkspace('planner');
    calendarPanel.querySelector(`[data-planner-view="${views[action]}"]`)?.click();
    return;
  }
  if(action==='replan'){
    visitWorkspace('calendar');$('[data-calendar-activity="planned"]').click();$('[data-replan-today]')?.click();return;
  }
  if(action==='tradeoffs'){
    visitWorkspace('calendar');$('[data-calendar-activity="planned"]').click();$('[data-open-tradeoffs]')?.click();return;
  }
  if(action==='mistakes'){
    visitWorkspace('planner');$('[data-open-mistakes]')?.click();return;
  }
  if(action==='journal-anniversaries'){visitWorkspace('journal');journal.openAnniversaries();return;}
  if(action==='journal-patterns'){visitWorkspace('journal');journal.openPatterns();return;}
  if(action==='tomorrow'){
    visitWorkspace('planner');$('[data-plan-tomorrow]')?.click();return;
  }
  if(action==='deadline'){
    visitWorkspace('planner');$('[data-plan-deadline]')?.click();return;
  }
  if(action==='build-week'){
    visitWorkspace('planner');$('[data-build-week]')?.click();return;
  }
  if(action==='calendar-import'){
    visitWorkspace('calendar');$('[data-calendar-activity="planned"]').click();$('[data-manage="calendar-import"]')?.click();return;
  }
  if(action==='csv-import'){
    visitWorkspace('planner');$('[data-manage="import"]')?.click();return;
  }
  const panels={settings:'pagoda',appearance:'appearance',music:'music',capture:'capture',progress:'progress','garden-history':'garden-history','day-recap':'day-recap'};
  if(panels[action]){
    if(state.focusMode)toggleFocusMode();
    visitWorkspace('focus');
    const panel=panels[action];
    const anchor=panel==='capture'?'notes':['garden-history','day-recap'].includes(panel)?'progress':panel;
    openPanel(panel,gardenToolAnchor(anchor));
  }
}

function focusOrderPins(date){
  const day=dayKey(date);
  const planned=state.tomorrowPin?.day===day?state.tomorrowPin:state.tomorrowPlan?.day===day?state.tomorrowPlan:null;
  const pins=state.focusPins?.day===day?state.focusPins.ids:[];
  return planned?[...new Set([...pins,planned.taskId])]:pins;
}
function gardenFocusQueue(date=new Date(),tasks=gardenTasks(),tasksById=taskIndex()){
  const parked=new Set(state.courseSessions.map(item=>item.timer.courseContext.taskId));
  const reserved=reservedBatchTasks(state.tasks,date);
  return focusTaskQueue(tasks.filter(task=>!parked.has(task.id)&&!reserved.has(task.id)),date,focusOrderPins(date),tasksById);
}
function pinnedFirstTask(date=new Date()){
  const day=dayKey(date),pin=state.tomorrowPin?.day===day?state.tomorrowPin:state.tomorrowPlan?.day===day?state.tomorrowPlan:null;
  const first=pin&&gardenFocusQueue(date)[0];
  return first?.id===pin?.taskId?first:undefined;
}
function taskBundleStatus(bundle,date=new Date(),queue=gardenFocusQueue(date)){
  const run=state.activeBundle?.id===bundle.id?state.activeBundle:null;
  const tasks=new Map(gardenTasks().map(task=>[task.id,task]));
  return bundleStatusFor(bundle,date,tasks,queue,run);
}
function bundleStatusFor(bundle,date,tasks,queue,run){
  const ready=new Set(queue.map(task=>task.id));
  const startedOn=run?.startedOn||bundle.startedOn||dayKey(date);
  const progress=bundleProgress(bundle,tasks,ready,startedOn);
  const fresh=progress.next?null:bundleProgress(bundle,tasks,ready,dayKey(date));
  return {...progress,bundle,run,restart:Boolean(fresh?.next?.ready)};
}
function activeBundleStatus(date,queue){
  const bundle=state.activeBundle&&state.taskBundles.find(item=>item.id===state.activeBundle.id);
  return bundle?taskBundleStatus(bundle,date,queue):null;
}
function editBundle(id){
  const bundle=state.taskBundles.find(item=>item.id===id);
  bundleEditor.open(bundle,()=>bundle&&$(`[data-bundle-edit="${CSS.escape(bundle.id)}"]`)||$('[data-bundle-new]'));
}
function saveBundle(item,id=item?.id){
  if(item?.checkpoint?.taskId&&!item.taskIds.includes(item.checkpoint.taskId))delete item.checkpoint;
  const {taskBundles,activeBundle}=state;
  const exists=taskBundles.some(bundle=>bundle.id===id);
  state.taskBundles=item?(exists?taskBundles.map(bundle=>bundle.id===id?item:bundle):[...taskBundles,item]):taskBundles.filter(bundle=>bundle.id!==id);
  if(!item&&activeBundle?.id===id)state.activeBundle=null;
  if(!persist()){Object.assign(state,{taskBundles,activeBundle});return false;}
  refreshTasks();confirmChange(item?'Task bundle saved.':'Task bundle deleted.');return true;
}
function startBundle(id){
  checkCompletion();
  const bundle=state.taskBundles.find(item=>item.id===id);
  if(!bundle)return;
  if(projectTimerLocked()){confirmChange('Finish or reset the current focus timer before starting a bundle.');return;}
  const status=taskBundleStatus(bundle);
  if(!status.next&&!status.restart){confirmChange('Every task in this bundle is complete.');return;}
  const {taskBundles,activeBundle,activeTask,activeTaskDay}=state;
  const startedOn=status.restart?dayKey():status.run?.startedOn||bundle.startedOn||dayKey();
  const leaving=activeBundleStatus();
  state.taskBundles=taskBundles.map(item=>item===bundle?{...item,startedOn,...(status.restart?{checkpoint:null}:{})}:
    item.id===leaving?.bundle.id?{...item,checkpoint:{taskId:leaving.next?.id||null,at:Date.now()}}:item);
  state.activeBundle={id,startedOn,paused:false};
  state.activeTask=null;state.activeTaskDay=null;
  if(!persist()){Object.assign(state,{taskBundles,activeBundle,activeTask,activeTaskDay});return;}
  closePanel(false);visitWorkspace('focus');refreshTasks();
  const next=activeBundleStatus()?.next;
  if(next?.ready){timerButton.focus({preventScroll:true});announce(`Bundle ready. Next: ${next.task.text}.`);}
  else openPanel('focus-bundle',$('#focus-bundle'));
}
function stopBundle(anchor){
  const previous=state.activeBundle;
  if(!previous||previous.paused)return;
  checkCompletion();
  const {activeTask,activeTaskDay,taskBundles,timer}=state,historyLength=state.history.length;
  const status=activeBundleStatus();
  const current=focusedTask();
  state.taskBundles=taskBundles.map(item=>item.id===previous.id?{...item,checkpoint:{taskId:status?.next?.id||null,at:Date.now()}}:item);
  if(timer.id&&timer.mode==='focus'&&current&&current.id===status?.next?.id){
    record(state,'completed',Date.now(),{early:true});reset(state,'focus');
  }
  state.activeBundle={...previous,paused:true};
  if(current){state.activeTask=current.id;state.activeTaskDay=dayKey();}
  if(!persist()){Object.assign(state,{activeBundle:previous,activeTask,activeTaskDay,taskBundles,timer});state.history.length=historyLength;return;}
  const fromGarden=anchor.closest('#panel-root');
  if(fromGarden)closePanel(false);
  refreshTasks();
  (fromGarden?$('#focus-bundle'):$(`[data-bundle-start="${CSS.escape(previous.id)}"]`))?.focus({preventScroll:true});
  confirmChange('Bundle checkpoint saved. Resume it to continue in order.');
}
function pauseBundleForTask(taskId){
  const status=activeBundleStatus();
  if(status?.next&&!status.run.paused&&status.next.id!==taskId)state.activeBundle={...status.run,paused:true};
}
const taskDisplayColor=task=>resolveTaskColor(task,state.taskTypeCatalog);
function taskIndex(){return new Map(state.tasks.map(task=>[task.id,task]));}
function waitingOn(task){return task?.prerequisiteIds?.length?unfinishedPrerequisites(task,taskIndex()):[];}
function focusedTask(date=new Date()){
  const switchedId=state.timer.mode==='focus'&&stuckSwitchTaskId(state.timer);
  const switched=switchedId&&state.tasks.find(task=>task.id===switchedId);
  if(switched)return switched;
  const last=state.timer.replay?.at(-1);
  const solo=last?.booking&&state.tasks.find(task=>task.id===last.taskId&&!task.waitingFor&&
    taskStatus(task,new Date((last.booking.taskDay||last.booking.occurrence)+'T12:00:00'))!=='done');
  if(solo)return solo;
  if(state.timer.courseContext)return state.tasks.find(task=>task.id===state.timer.courseContext.taskId);
  if(state.timer.mistakeId)return state.tasks.find(task=>task.id===state.timer.taskSnapshot?.id);
  if(state.timer.block)return state.tasks.find(task=>task.id===state.timer.block.taskId&&!task.waitingFor);
  const timedBatch=state.timer.id&&state.timer.mode==='focus'&&state.tasks.find(task=>task.id===state.timer.taskSnapshot?.id&&task.batchTaskIds?.length);
  if(timedBatch)return timedBatch;
  const plan=state.timer.taskPlan;
  const planned=plan&&plan.stage!=='final'&&state.tasks.find(task=>task.id===plan.taskId&&!task.skipped&&!task.waitingFor&&
    !taskStartsLater(task,dayKey(date))&&!taskReminderHeld(task,+date)&&!taskDroppedOn(task,dayKey(date))&&taskStatus(task,date)!=='done');
  if(planned)return planned;
  const queue=gardenFocusQueue(date);
  const sessionId=state.timer.mode==='focus'?state.timer.replay?.at(-1)?.taskId||state.timer.taskSnapshot?.id:null;
  const day=dayKey(date);
  const bundle=activeBundleStatus(date,queue);
  if(bundle?.next&&!bundle.run.paused)return bundle.next.ready||bundle.next.id===sessionId&&!bundle.next.task?.waitingFor?bundle.next.task:undefined;
  const snoozedSession=state.tasks.find(task=>task.id===sessionId&&!task.waitingFor&&!taskStartsLater(task,day)&&task.snoozedUntil>day);
  if(snoozedSession)return snoozedSession;
  const pinToday=state.tomorrowPin?.day===day||state.tomorrowPlan?.day===day;
  const selectedId=(pinToday&&state.activeTaskDay!==day?null:state.activeTask)||sessionId;
  return queue.find(task=>task.id===selectedId)||queue[0];
}
function taskFocusMinutes(task,now=Date.now()){
  const schedules=calendarBlocks([task],new Date(now)).filter(openFocusBlock)
    .map(block=>calendarTaskBlock(task,block.blockId,block.occurrence)).filter(Boolean);
  const upcoming=schedules.find(slot=>slot.start<=now&&slot.end>now)||schedules.find(slot=>slot.start>now)||schedules.at(-1);
  return upcoming?.minutes||task.estimate||[...(task.blocks||[])].sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time))[0]?.minutes;
}
function selectTaskForTimer(task,minutes){
  const prior=state.timer,previous=focusedTask();
  state.activeTask=task.id;state.activeTaskDay=dayKey();
  pauseBundleForTask(task.id);
  if(prior.block||prior.sequence||prior.mistakeId||
    minutes===undefined&&prior.taskPlan?.taskId===task.id&&prior.taskPlan.stage!=='final'||
    prior.id&&prior.mode==='focus'&&previous?.id===task.id)return;
  const wasRunning=prior.status==='running'&&prior.mode==='focus';
  if(prior.id)record(state,'skipped');
  if(!startTaskTiming(state,task.id,minutes??taskFocusMinutes(task))&&(prior.id||prior.mode!=='focus'||prior.taskPlan))reset(state,'focus');
  if(wasRunning)toggleFocusTimer(task);
}
function saveTaskSelection(task,minutes,{settleFirst=true,handoff}={}){
  if(settleFirst)checkCompletion();
  if(taskStartsLater(task,dayKey()))return false;
  const {activeTask,activeTaskDay,activeBundle,timer}=state,length=state.history.length;
  const restoreHandoff=stageStoppingPoint(handoff);
  selectTaskForTimer(task,minutes);
  if(persist())return true;
  Object.assign(state,{activeTask,activeTaskDay,activeBundle,timer});state.history.length=length;
  restoreHandoff?.();
  return false;
}
function requestTaskSelection(task,anchor){
  checkCompletion();
  if(taskStartsLater(task,dayKey())){
    toast(`Available from ${shortScheduleDate(task.startAfter)}.`);return false;
  }
  if(state.courseSessions.some(item=>item.timer.courseContext.taskId===task.id)){
    if(workspace==='focus')openPanel('course-sessions',anchor);
    else toast('Resume this paused session from Courses in Garden.');
    return false;
  }
  const current=focusedTask(),sessionId=current&&currentHandoffSession(current.id);
  if(state.timer.block&&current?.id!==task.id){
    if(!reviewFocusDisplacement(task,anchor,handoff=>{
      if(saveUnbookedReplacement(task,handoff))finishDisplacedFocusStart('Started focus. The booked plan is in place.');
    }))toast('Finish or reset the current Calendar timer before switching.');
    return false;
  }
  if(sessionId&&current.id!==task.id&&!state.timer.block&&!state.timer.mistakeId){
    focusSwitch={fromId:current.id,taskId:task.id,sessionId};
    openPanel('switch-focus-task',anchor);
    return false;
  }
  return saveTaskSelection(task,undefined,{settleFirst:false});
}
function gardenTasks(tasks=state.tasks){return tasks.filter(task=>!task.skipped&&!state.projects.some(project=>project.id===task.projectId&&project.archived));}

function projectTimerLocked(){return Boolean(state.timer.block||state.timer.mode==='focus'&&state.timer.id);}
function nextProjectTask(projectId){return gardenFocusQueue().find(task=>task.projectId===projectId);}
function resumeProject(projectId){
  checkCompletion();
  const blocked=projectTimerLocked()?'Finish or reset the current focus timer before switching projects.':'';
  const task=nextProjectTask(projectId);
  const message=blocked||(!task?'This project has no task ready in the focus queue.':'');
  if(message){confirmChange(message);return message;}
  if(!saveTaskSelection(task))return 'Could not save the project’s focus task.';
  visitWorkspace('focus');
  refreshTasks();
  const context=$('#focus-project-context');
  openPanel('project-context',context);
  announce(`Current task: ${task.text}`);
  return `Opened ${task.text} in Garden.`;
}

function nextGardenCommitment(clock,tasks=state.tasks){
  const events=visibleCalendarEvents(state.calendarEvents,state.calendars,state.hiddenCalendars);
  return nextCalendarEntry(tasks,events,clock,state.timer.block);
}
function commitmentTime(start,clock){
  const time=clockFormat.format(start);
  return dayKey(start)===dayKey(clock)?time:`${weekdayFormat.format(start)} ${time}`;
}
function blockLeadTime(ms){
  if(ms<3600000)return durationWords(ms);
  const minutes=Math.ceil(ms/60000),days=Math.floor(minutes/1440),hours=Math.floor(minutes%1440/60);
  return [days&&`${days} ${days===1?'day':'days'}`,hours&&`${hours} hr`,minutes%60&&`${minutes%60} min`].filter(Boolean).join(' ');
}
function promptOpenReference(){
  const task=focusedTask();
  if(!task)return 'There’s no current Garden task. Select a task in Garden first.';
  if(!task.reference)return `${task.text} has no pinned reference. In Garden, open Deskscape → Pin reference to add one.`;
  visitWorkspace('focus');
  if(workspace!=='focus')return 'Could not open Garden. Close the current panel and try again.';
  openPickup(task,$('#focus-reference-title'));
  return `Opened the pinned reference for ${task.text}.`;
}
function promptTaskTimeLeft(){
  const now=new Date(),task=focusedTask(now);
  if(!task)return 'There’s no current Garden task. Select a task in Garden first.';
  const timer=state.timer,timerTask=timer.block?.taskId||timer.taskSnapshot?.id;
  const occurrence=task.repeat&&task.repeat!=='none'?dayKey(finishTaskOccurrence(task,now,timerTask===task.id?timer:{})):null;
  const {estimateMs,loggedMs,bookedMs,remainingMs}=taskTimeBudget(task,state.history,now,occurrence);
  const time=ms=>ms?durationWords(ms):'0 min';
  return [
    `Time left · ${task.text}${occurrence?` · ${shortScheduleDate(occurrence)} occurrence`:''}`,
    `Estimate: ${estimateMs===null?'No estimate saved':time(estimateMs)}`,
    `Logged focus: ${time(loggedMs)}`,
    `Calendar time still booked: ${time(bookedMs)}`,
    ...(remainingMs===null?[]:[`Estimate remaining: ${time(remainingMs)}`])
  ].join('\n');
}

let estimateFocusCache,estimateDraft;
function focusEstimateReview(task,occurrence,now){
  if(!task?.estimate||task.done||task.skipped||task.batchClosedChecklist||
    (occurrence?taskStatus(task,new Date(occurrence+'T12:00:00'))!=='todo':taskDroppedOn(task,dayKey(new Date(now)))))return null;
  const {history,timer}=state;
  if(estimateFocusCache?.history!==history||estimateFocusCache.length!==history.length||
    estimateFocusCache.task!==task||estimateFocusCache.occurrence!==occurrence){
    estimateFocusCache={history,length:history.length,task,occurrence,logged:focusSpentOnTask(task,history,now,occurrence)};
  }
  const live=timer.mode==='focus'&&timer.id&&history.at(-1)?.id!==timer.id?
    focusSpentOnTask(task,[],now,occurrence,timer):0;
  const spent=Math.floor((estimateFocusCache.logged+live)/60000);
  if(spent<task.estimate)return null;
  return {spent,minimum:Math.max(spent+1,task.minimumUsefulMinutes||0)};
}

function renderFocusEstimate(task,clock){
  const box=$('#focus-estimate-used'),button=$('#revise-focus-estimate');
  const occurrence=task&&repeats(task)?dayKey(finishTaskOccurrence(task,clock)):'';
  const review=workspace==='focus'&&focusEstimateReview(task,occurrence,+clock);
  box.hidden=!review;
  if(!review)return;
  button.hidden=review.minimum>1440;
  const label=`${minutesLabel(review.spent)} focused · ${minutesLabel(task.estimate)} estimated`;
  const detail=$('#focus-estimate-spent');
  if(detail.textContent!==label)detail.textContent=label;
  button.dataset.taskId=task.id;
  button.dataset.occurrence=occurrence;
}

$('#revise-focus-estimate').onclick=event=>{
  const button=event.currentTarget,{taskId,occurrence}=button.dataset;
  const task=state.tasks.find(item=>item.id===taskId);
  const review=focusEstimateReview(task,occurrence,Date.now());
  if(!review||review.minimum>1440){render();return;}
  estimateDraft={taskId,occurrence,estimate:task.estimate};
  openPanel('focus-estimate',button);
};

function focusEstimateMarkup(){
  const {taskId,occurrence}=estimateDraft,task=state.tasks.find(item=>item.id===taskId);
  const review=focusEstimateReview(task,occurrence,Date.now());
  const heading=header('GARDEN','Revise estimate');
  if(!review||review.minimum>1440)return `${heading}<p>This estimate is unavailable to revise here.</p>`;
  const suggested=Math.min(1440,Math.ceil(review.minimum/5)*5);
  return `${heading}<p><strong>${escape(task.text)}</strong> · ${minutesLabel(review.spent)} focused · ${minutesLabel(task.estimate)} estimated</p>
    <form id="focus-estimate-form">
      <label class="event-field">New total estimate (min)<input type="number" name="estimate" min="${review.minimum}" max="1440" value="${suggested}" required></label>
      ${occurrence?'<p class="panel-subtle">The new estimate applies to the repeating task.</p>':''}
      <p class="event-error" role="alert" hidden></p>
      <div class="panel-actions"><button type="button" class="text-button close-panel">Cancel</button><button type="submit" class="panel-primary">Save estimate</button></div>
    </form>`;
}

function saveFocusEstimate(form){
  const {taskId,occurrence,estimate}=estimateDraft,task=state.tasks.find(item=>item.id===taskId);
  const review=focusEstimateReview(task,occurrence,Date.now());
  const fail=message=>{const error=form.querySelector('[role="alert"]');error.textContent=message;error.hidden=false;};
  if(!review||task.estimate!==estimate)return fail('The task or estimate changed. Reopen the estimate to review it.');
  const revised=form.elements.estimate.valueAsNumber;
  if(review.minimum>1440)return fail('Focus time has reached the maximum task estimate.');
  if(revised<review.minimum)return fail(`Enter at least ${review.minimum} minutes to cover the time already spent.`);
  if(!Number.isInteger(revised)||revised>1440)return fail('Enter a whole number of minutes up to 1,440.');
  const capture=captureTaskChange(task,['estimate','cautiousEstimate','occurrenceMinutes']);
  for(const day of new Set([occurrence||task.date,...(task.pinnedOccurrences||[])].filter(Boolean))){
    const slot=calendarTaskBlock(task,null,day);
    if(slot&&!task.occurrenceMinutes?.[day])task.occurrenceMinutes={...task.occurrenceMinutes,[day]:slot.minutes};
  }
  task.estimate=revised;
  if(task.cautiousEstimate)task.cautiousEstimate=Math.max(task.cautiousEstimate,revised);
  const undo=capture();
  if(!persist()){undo(state);return fail('Could not save the estimate.');}
  closePanel(false);refreshTasks();timerButton.focus({preventScroll:true});
  confirmChange(`Estimate updated to ${minutesLabel(revised)}.`,undo);
}
function promptTaskContext(task){
  const project=state.projects.find(item=>item.id===task.projectId);
  const projectPin=project?.resources?.find(item=>item.id===project.pinnedResourceId);
  const subtask=nextFocusSubtask(task),reference=task.reference;
  return [
    `Last handoff: ${task.resumeNote||'No handoff saved.'}`,
    ...(task.resumeLocation?[`Where you stopped: ${task.resumeLocation}`]:[]),
    ...(task.resumeResource?[`Handoff resource: ${task.resumeResource}`]:[]),
    `First unfinished subtask: ${subtask?.text||'None.'}`,
    `Pinned reference: ${reference?.text||(reference?.image?'See the pinned diagram.':
      projectPin?[projectPin.title,projectPin.value].filter(Boolean).join(' · '):'None pinned.')}`
  ];
}
function promptResumeTask(){
  checkCompletion();
  const task=focusedTask();
  if(!task)return {text:'There’s no current Garden task. Select a task in Garden first.'};
  const reference=task.reference,lines=[`Resume · ${task.text}`,...promptTaskContext(task)];
  const result=(message,options={})=>({text:[...lines,message].join('\n'),
    image:reference?.image,imageAlt:`Pinned diagram for ${task.text}`,...options});
  if(!gardenFocusQueue().some(item=>item.id===task.id))return result('The current task is not ready for a new session.');
  const timer=state.timer;
  if(timer.status!=='idle'||timer.id||timer.block||timer.sequence||timer.taskBreak||timer.mistakeId||timer.mode==='break'&&timer.taskPlan){
    return result('The current timer is unchanged. Use start to continue a paused timer, or finish it before loading another session.');
  }
  if(timer.taskPlan?.taskId!==task.id){
    const minutes=taskFocusMinutes(task)??duration(state,'focus')/60000;
    if(!saveTaskSelection(task,minutes))return result('Could not load the focus timer.');
    refreshTasks();
  }
  const prepared=state.timer,loaded=remaining(state),formatted=formatDuration(loaded);
  return result(`Timer ready · ${formatted}${prepared.taskPlan?.stage==='first'&&prepared.taskPlan.totalMs>loaded?
    ` first phase of ${formatDuration(prepared.taskPlan.totalMs)} planned work`:''}.`,{
    label:'Start focus',
    confirm:()=>{
      if(state.timer!==prepared||state.timer.status!=='idle'||state.timer.remaining!==loaded||focusedTask()?.id!==task.id||
        !gardenFocusQueue().some(item=>item.id===task.id))return {text:'The current task or timer changed. Run resume . again.'};
      return {text:runPromptTimer('start')};
    }
  });
}
function promptWrap(minutes){
  checkCompletion();
  const previous=state.timer;
  if(previous.mode!=='focus'||previous.status==='overtime')return 'Choose a focus countdown before setting its wrap-up.';
  const {wrapMinutes,...timer}=previous;
  if(minutes!==null)timer.wrapMinutes=minutes;
  state.timer=timer;
  if(!persist()){state.timer=previous;return 'Could not save the session wrap-up.';}
  const reserve=focusWrapUpDuration(state);
  render();wake();checkCompletion();
  const detail=reserve?`Wrap-up begins with ${durationWords(reserve)} left on this focus countdown.`:
    'Wrap-up is off for this focus countdown.';
  return minutes===null?`Restored the default. ${detail}`:
    minutes>0&&reserve<minutes*60000?`${detail} The countdown keeps its first minute for focus.`:detail;
}
function previewPromptSwitch(id,reviewed,location){
  checkCompletion();
  const now=new Date(),task=gardenFocusQueue(now).find(item=>item.id===id),timer=state.timer;
  if(!task)return {text:'That task is no longer ready. Run switch again to choose another task.'};
  if(timer.block&&focusedTask(now)?.id!==id&&reviewFocusDisplacement(task,document.activeElement,handoff=>{
    if(saveUnbookedReplacement(task,handoff))finishDisplacedFocusStart('Started focus. The booked plan is in place.');
  }))return {text:'Review how to handle the booked focus block.'};
  if(timer.block||timer.sequence||timer.mistakeId||timer.status==='overtime'){
    const session=timer.block?'calendar block':timer.sequence?'routine':timer.mistakeId?'mistake retry':'overtime session';
    return {text:`Finish or reset the current ${session} before switching to ${task.text}.`};
  }
  const current=focusedTask(now);
  if(current?.id===id)return {text:`${task.text} is already the current Garden task. Use resume . to review its handoff.`};
  const minutes=taskFocusMinutes(task,+now)??duration(state,'focus')/60000;
  const proposed={settings:state.settings};
  startTaskTiming(proposed,id,minutes);
  const next=proposed.timer,total=next.taskPlan.totalMs;
  const automatic=timer.status==='running'&&timer.mode==='focus';
  const focusTime=`${formatDuration(next.total)}${next.total<total?` for the first half of ${formatDuration(total)} planned focus`:''}`;
  const currentClock=`${timer.status==='idle'?'Ready':timer.status==='paused'?'Paused':'Running'} ${timer.mode==='focus'?'focus':'rest'} · ${formatDuration(remaining(state,+now))}${timer.status==='idle'?'':' left'}`;
  const effect=!timer.id?'The current countdown is replaced.':timer.mode==='focus'?
    'The current focus session is logged as skipped, with its elapsed focus time.':'The current break ends early.';
  const context=promptTaskContext(task),bundle=activeBundleStatus(now);
  const pausesBundle=Boolean(bundle?.next&&!bundle.run.paused&&bundle.next.id!==id);
  const signature=JSON.stringify([current?.id,current?.text,task.text,timer.id,timer.status,timer.mode,timer.total,timer.endAt,
    timer.remaining,minutes,context,pausesBundle]);
  const sameSource=reviewed?.fromId===current?.id;
  const sessionId=(current&&currentHandoffSession(current.id))||(sameSource?reviewed?.sessionId:'');
  if(reviewed?.signature!==signature)return {
    text:[...(reviewed?['The task or timer changed. Review the updated switch.','']:[]),
      `Switch to ${task.text}`,
      ...(current?[`Current task: ${current.text}`]:[]),
      `Current timer: ${currentClock}`,effect,
      `New timer: ${focusTime} · ${automatic?'starts immediately':'ready to start'}`,
      ...(pausesBundle?['The current task bundle will pause.']:[]),
      ...context].join('\n'),
    label:'Switch task',
    stoppingPoint:current?{title:current.text,value:sameSource?location:''}:null,
    confirm:value=>previewPromptSwitch(id,{signature,fromId:current?.id,sessionId},value)
  };
  if(!saveTaskSelection(task,minutes,{settleFirst:false,handoff:{task:current,location,sessionId}})){
    return {text:'Could not save the task switch.'};
  }
  refreshTasks();wake();
  return {text:`Switched to ${task.text} · ${formatDuration(state.timer.total)} ${state.timer.status==='running'?'running':'ready'}.`};
}
function promptBlockNext(){
  const now=new Date(),entry=nextGardenCommitment(now,gardenTasks());
  if(!entry)return {text:'No upcoming timed calendar blocks in the next week.'};
  if(entry.taskId)return promptTaskBlockStart(entry);
  return {text:[
    `Next block · ${entry.title}`,
    `Scheduled: ${commitmentTime(new Date(entry.start),now)}–${commitmentTime(new Date(entry.end),now)}`,
    `Starts in ${blockLeadTime(entry.start-now)}.`
  ].join('\n')};
}
function promptTaskBlockStart({taskId,blockId,occurrence},reviewed){
  checkCompletion();
  const now=Date.now(),clock=new Date(now),task=gardenTasks().find(item=>item.id===taskId);
  const slot=task&&calendarTaskBlock(task,blockId,occurrence);
  const timing=slot&&blockFocusTiming(task,blockId,occurrence,now);
  if(!timing?.available||!openFocusBlock({task,occurrence,taskDay:slot.taskDay}))return {text:'That task block has ended or is no longer available.'};
  const lines=[
    `Next block · ${task.text}`,
    `Scheduled: ${shortScheduleDate(occurrence)} · ${calendarBlockTimeLabel({task,blockId,occurrence},slot)}`,
    timing.early?`Starts in ${blockLeadTime(+slot.start-now)}.`:'This block is now in progress.',
`If started now: ${calendarBlockRhythm(timing.available,slot.rhythm)}.`
  ];
  if(task.waitingFor||waitingOn(task).length)return {text:[...lines,'This task is waiting on a prerequisite or follow-up.'].join('\n')};
  if(taskStartsLater(task,dayKey(clock)))return {text:[...lines,`Available from ${shortScheduleDate(task.startAfter)}.`].join('\n')};
  if(state.timer.id||state.timer.block||state.timer.sequence||state.timer.status!=='idle')return {text:[...lines,'Finish or reset the current timer before starting the block.'].join('\n')};
  const signature=JSON.stringify([task.text,+slot.start,+slot.end,slot.taskDay,slot.rhythm,timing.early]);
  if(reviewed!==signature)return {
    text:[...(reviewed?['The block changed. Review the updated timing.','']:[]),...lines].join('\n'),
    label:'Start block focus',
    confirm:()=>promptTaskBlockStart({taskId,blockId,occurrence},signature)
  };
  if(!saveCalendarBlockFocus(task,blockId,occurrence,slot.taskDay,timing,now))return {text:'Could not start block focus.'};
  visitWorkspace('focus');
  refreshTasks();wake();timerButton.focus({preventScroll:true});
  return {text:`Block focus started · ${task.text} · ${formatDuration(state.timer.total)}.`};
}
function promptToday(){
  const now=new Date(),tasks=gardenTasks();
  const commitment=nextGardenCommitment(now,tasks),pins=focusOrderPins(now);
  const pinned=gardenFocusQueue(now,tasks).filter(task=>pins.includes(task.id));
  const overdue=tasks.map(task=>({task,due:overdueTaskDate(task,now)})).filter(item=>item.due)
    .sort((a,b)=>a.due.localeCompare(b.due));
  return [
    commitment?`Next commitment: ${commitment.title} · ${commitmentTime(new Date(commitment.start),now)}`:'No upcoming timed commitments in the next week.',
    pinned.length?`Pinned focus tasks:\n${pinned.map(task=>`  - ${task.text}`).join('\n')}`:'No ready focus tasks pinned for today.',
    overdue.length?`Overdue work:\n${overdue.map(({task,due})=>`  - ${task.text} · ${shortScheduleDate(due)}`).join('\n')}`:'No overdue tasks.'
  ].join('\n\n');
}
function promptTomorrowAgenda(){
  const date=shiftDay(new Date(),1),day=dayKey(date),tasks=gardenTasks();
  const events=visibleCalendarEvents(state.calendarEvents,state.calendars,state.hiddenCalendars);
  const commitments=[
    ...allDayEvents(events,date).map(event=>`  - All day · ${event.title}`),
    ...calendarBlocks(tasks,date,events).filter(block=>block.event||openFocusBlock(block))
      .map(block=>`  - ${timeLabel(block.start)}–${timeLabel(block.end)} · ${block.event?.title||block.task.text}`)
  ];
  const [first]=gardenFocusQueue(date,tasks);
  const pinned=first&&focusOrderPins(date).includes(first.id);
  const cutoff=schedulingCutoff();
  const gaps=agendaGaps(tasks,state.calendarEvents,state.availability,date,cutoff,state.planningCooldown);
  const open=gaps.map(({start,end})=>`  - ${timeLabel(start)}–${timeLabel(end)} · ${minutesLabel(end-start)}`);
  return [
    `Tomorrow’s agenda · ${shortScheduleDate(day)}`,
    first?`First task: ${first.text}${pinned?' (pinned)':''}`:'No first task ready.',
    '', 'Commitments:',...(commitments.length?commitments:['  No visible calendar commitments.']),
    '', `Open gaps (9 AM–${timeLabel(cutoff)}):`,...(open.length?open:['  No open planning gaps.'])
  ].join('\n');
}
function promptFreeTomorrow(){
  const date=shiftDay(new Date(),1);
  const windows=agendaGaps(gardenTasks(),state.calendarEvents,state.availability,date,1440,state.planningCooldown,0);
  const total=windows.reduce((sum,{start,end})=>sum+end-start,0);
  return [
    `Free tomorrow · ${shortScheduleDate(dayKey(date))}`,
    ...(windows.length?[`${minutesLabel(total)} available across ${windows.length} ${windows.length===1?'window':'windows'}.`,
      ...windows.map(({start,end})=>`  - ${timeLabel(start)}–${end===1440?'midnight':timeLabel(end)} · ${minutesLabel(end-start)}`)]:
      ['No free windows.']),
    'Accounts for availability, calendar buffers, and cooldowns.'
  ].join('\n');
}
function promptConflictsTomorrow(){
  const date=shiftDay(new Date(),1),midnight=+shiftDay(date,1);
  const overlaps=agendaConflicts(gardenTasks(),state.calendarEvents,date);
  const label=span=>span.title+(span.allDay?' (all day)':'');
  return [
    `Conflicts tomorrow · ${shortScheduleDate(dayKey(date))}`,
    ...(overlaps.length?overlaps.map(({first,second,start,end})=>{
      const ms=end-start,duration=ms%60000===0?minutesLabel(ms/60000):durationWords(ms);
      return `  - ${label(first)} ↔ ${label(second)} · ${duration} overlap · ${clockFormat.format(start)}–${end===midnight?'midnight':clockFormat.format(end)}`;
    }):['No overlapping commitments.'])
  ].join('\n');
}
function promptActualAgenda(){
  const now=new Date(),date=shiftDay(now,0),start=+date,end=+shiftDay(date,1);
  const sessions=replaySessions(state.history,state.timer,+now);
  const blocks=replayBlocks(sessions,date);
  const timeline=sessions.flatMap(session=>session.events.filter(item=>item.at>=start&&item.at<end).map(item=>({
    at:item.at,text:`${replayLabels[item.action]} · ${item.title||(item.taskId?session.taskTitle:'')||'Unassigned focus'}${item.note?` · ${item.note}`:''}`
  })));
  let focused=0;
  for(const {session,segment} of blocks){
    const from=Math.max(start,segment.at),to=Math.min(end,segment.end);
    focused+=Math.max(0,to-from);
    const title=segment.title||session.taskTitle||'Unassigned focus';
    if(session.estimated)timeline.push({at:from,text:`Estimated focus until ${replayClock(to)} · ${title}`});
    else if(segment.at<start&&segment.end>start)timeline.push({at:from,text:`Continued from yesterday · ${title}`});
  }
  if(!timeline.length)return 'No focus activity recorded today.';
  timeline.sort((a,b)=>a.at-b.at);
  return [`Today’s actual agenda · ${shortScheduleDate(dayKey(date))}`,
    `Focus today: ${focused?durationWords(focused):'0 min'}`,
    ...timeline.map(item=>`  ${replayClock(item.at)} · ${item.text}`)
  ].join('\n');
}
function promptEstimateComparison(query){
  const tasks=taskIndex();
  const samples=estimateSamples(state).map(sample=>({
    ...sample,title:sample.event.text,
    search:(sample.event.labels??tasks.get(sample.event.taskId)?.labels??[]).join(' ')
  }));
  const recent=matchCommands(samples,query).sort((a,b)=>b.event.at-a.event.at).slice(0,5);
  if(!recent.length)return `No completed tasks match “${query}” with both an estimate and logged focus.`;
  const totals=recent.reduce((sum,item)=>({estimate:sum.estimate+item.estimated,actual:sum.actual+item.actual}),{estimate:0,actual:0});
  const count=recent.length;
  return [
    `Estimate comparison · ${query} · ${count} ${count===1?'sample':'samples'}`,
    `Average: ${durationWords(totals.estimate/count)} estimated → ${durationWords(totals.actual/count)} actual`,
    ...recent.map(({event,estimated,actual})=>`  - ${shortScheduleDate(dayKey(new Date(event.at)))} · ${event.text} · ${durationWords(estimated)} estimated → ${durationWords(actual)} actual`)
  ].join('\n');
}
function promptWeek(next,now){
  return weekDays(next?shiftDay(now,7):now);
}
function promptGaps(minutes,next){
  const now=new Date(),today=dayKey(now),tasks=gardenTasks();
  const days=promptWeek(next,now),cutoff=schedulingCutoff();
  const currentMinute=now.getHours()*60+now.getMinutes()+Number(Boolean(now.getSeconds()||now.getMilliseconds()));
  const windows=days.filter(date=>dayKey(date)>=today).flatMap(date=>{
    const from=dayKey(date)===today?Math.max(9*60,currentMinute):undefined;
    return agendaGaps(tasks,state.calendarEvents,state.availability,date,cutoff,state.planningCooldown,from)
      .filter(gap=>gap.end-gap.start>=minutes).map(({start,end})=>
        `  - ${shortScheduleDate(dayKey(date))} · ${timeLabel(start)}–${timeLabel(end)} · ${minutesLabel(end-start)} open`);
  });
  return windows.length?[`Gaps for ${minutesLabel(minutes)} ${next?'next':'this'} week:`,...windows].join('\n'):
    `No open windows fit ${minutesLabel(minutes)} ${next?'next':'this'} week.`;
}
function promptDue(next){
  const now=new Date(),days=promptWeek(next,now);
  const first=dayKey(days[0]),last=dayKey(days.at(-1));
  const tasks=promptPlanningTasks().filter(task=>task.deadline&&task.deadline>=first&&task.deadline<=last)
    .sort((a,b)=>a.deadline.localeCompare(b.deadline)||a.text.localeCompare(b.text));
  if(!tasks.length)return `No open hard deadlines ${next?'next':'this'} week.`;
  return [`Hard deadlines · ${shortScheduleDate(first)}–${shortScheduleDate(last)}`,...tasks.map(task=>{
    const remaining=remainingDeadlineEstimate(task,state.history,now);
    const estimate=remaining===null?'No estimate set':`${minutesLabel(remaining)} estimated work left`;
    return `  - ${taskDeadlineLabel(task)} · ${task.text} · ${estimate}`;
  })].join('\n');
}
function pinPromptTask(id){
  const queue=gardenFocusQueue(),task=queue.find(item=>item.id===id);
  if(!task)return 'That task is no longer in today’s ready queue.';
  const ids=[id,...queue.filter(item=>item!==task).map(item=>item.id)];
  if(!persistFocusOrder(ids))return 'Could not save the focus order on this device.';
  refreshTasks();
  return `Pinned ${task.text} first in today’s focus queue.`;
}
function promptNext(){
  const [task]=gardenFocusQueue();
  if(!task)return 'No ready tasks in the focus queue.';
  const resource=handoffLink(task.resumeResource);
  const handoff=[
    task.resumeLocation&&`  Where you stopped: ${task.resumeLocation}`,
    task.resumeNote&&`  Next step: ${task.resumeNote}`,
    resource&&`  Resource: ${resource}`
  ].filter(Boolean);
  return [
    `Next ready task: ${task.text}`,
    task.estimate?`Estimate: ${minutesLabel(task.estimate)}`:'No estimate set.',
    handoff.length?`Last handoff:\n${handoff.join('\n')}`:'No handoff saved.'
  ].join('\n');
}
function promptTaskChoices(tasks){
  const now=new Date();
  return tasks.map(task=>{
    const day=nextTaskDate(task,now);
    return {id:task.id,title:task.text,context:[
      state.projects.find(project=>project.id===task.projectId)?.name||'Inbox',
      day&&shortScheduleDate(day),
      task.estimate&&minutesLabel(task.estimate)
    ].filter(Boolean).join(' · ')};
  });
}
function promptPlanningTasks(){
  return gardenTasks().filter(task=>!task.done);
}
function previewPromptTask(line){
  if(line.length>300)return {text:'Use a quick-add line of 300 characters or fewer.'};
  const task=quickTask(line,{},state.projects);
  if(!task)return {text:'Enter a task title to preview.'};
  const project=state.projects.find(item=>item.id===task.projectId);
  const matches=likelyTaskMatches(state.tasks,task);
  const signature=JSON.stringify(matches.map(item=>item.id));
  function save(){
    if(task.projectId&&!state.projects.some(item=>item.id===task.projectId&&!item.archived)){
      return {text:'The project is no longer available. Run task add again to review the destination.'};
    }
    if(signature!==JSON.stringify(likelyTaskMatches(state.tasks,task).map(item=>item.id)))return previewPromptTask(line);
    if(!saveQuickTask(task))return {text:'Could not save the task on this device.'};
    refreshTasks();
    const message=`Added ${task.text}.`;
    rememberPromptEdit(message,`adding ${task.text}`,captureAddedTask(task,state.tasks.length-1));
    return {text:message};
  }
  return {
    text:[`Add task · ${task.text}`,
      `Date: ${task.date?shortScheduleDate(task.date):'No date set'}${task.time?` at ${timeLabel(timeMinutes(task.time))}`:''}`,
      `Estimate: ${task.estimate?minutesLabel(task.estimate):'No estimate set'}`,
      `Project: ${project?.name||'Inbox'}`,
      ...(task.deadline?[`Deadline: ${taskDeadlineLabel(task)}`]:[]),
      ...(task.repeat!=='none'?[`Repeats: ${task.repeat==='interval'?`Every ${task.repeatEvery} days`:taskFrequencies[task.repeat]}`]:[]),
      ...(task.priority?[`Priority: P${task.priorityLevel}`]:[]),
      ...(task.description?[`Notes: ${task.description}`]:[]),
      ...(task.labels.length?[`Labels: ${task.labels.join(', ')}`]:[]),
      ...matches.map(item=>`Possible match · ${item.text}`)
    ].join('\n'),
    label:'Add task',
    ...(matches.length?{choices:[...matches.flatMap(item=>
      [['resumeNote','Use as next step on'],['comments','Add comment to']].filter(([field])=>field!=='resumeNote'||captureNextStep(item,taskCaptureThought(task)).length<=500)
        .map(([field,label])=>({label:`${label} ${item.text}`,run:()=>{
          const current=likelyTaskMatches(state.tasks,task).find(candidate=>candidate.id===item.id);
          if(!current)return previewPromptTask(line);
          const result=attachTaskCapture(current,task,field);
          if(result.undo){refreshTasks();rememberPromptEdit(result.text,result.text,result.undo);}
          return {text:result.text};
        }}))),{label:'Create separate task',run:save}]}:{confirm:save})
  };
}
function promptChecklistLines(items){
  return items.length?items.map((item,index)=>`  ${index+1}. [${item.done?'x':' '}] ${item.text}`):['  No subtasks saved.'];
}
function promptTaskDetails(id){
  const task=gardenTasks().find(item=>item.id===id);
  if(!task)return 'That task is no longer available.';
  const next=task.resumeNote||nextFocusSubtask(task)?.text;
  return [task.text,
    `Deadline: ${task.deadline?taskDeadlineLabel(task):'No hard deadline'}`,
    `Estimate: ${task.estimate?minutesLabel(task.estimate):'No estimate set'}`,
    `Next step: ${next||'No next step saved'}`,
    '', 'Checklist:',...promptChecklistLines(task.subtasks||[])
  ].join('\n');
}
let listedPromptChecklist;
function promptSubtasks(){
  const task=focusedTask(),items=task?.subtasks||[];
  listedPromptChecklist=items.length?{taskId:task.id,items:items.map(({id,text})=>({id,text}))}:null;
  if(!task)return 'There’s no current focus task.';
  return [`Checklist · ${task.text} (${items.filter(item=>item.done).length}/${items.length} complete)`,
    ...promptChecklistLines(items)].join('\n');
}
function completePromptSubtask(number){
  if(!listedPromptChecklist)return 'Run subtasks first to see the numbered checklist.';
  const expected=listedPromptChecklist.items[number-1];
  if(!expected)return 'That number is outside the checklist. Run subtasks to see the available items.';
  const task=focusedTask(),sub=task?.subtasks?.[number-1];
  if(task?.id!==listedPromptChecklist.taskId||sub?.id!==expected.id||sub.text!==expected.text){
    listedPromptChecklist=null;
    return 'The current task or checklist changed. Run subtasks again.';
  }
  if(sub.done)return `Already complete: ${sub.text}.`;
  const finishUndo=captureTaskChange(task,['subtasks']);
  if(!saveSubtaskDone(sub,true))return 'Could not save the subtask on this device.';
  refreshTasks();
  const message=`Completed ${number}. ${sub.text}`;
  rememberPromptEdit(message,`checking off ${sub.text} in ${task.text}`,finishUndo());
  return message;
}
function waitingDetailLines(task){
  const waiting=task.waitingFor,prerequisites=waitingOn(task);
  const blockers=[waiting?.subject,...prerequisites.map(item=>item.text)].filter(Boolean);
  return [
    `Waiting for: ${blockers.join(' · ')||'No blocker saved'}`,
    `Follow-up: ${waiting?.followUp?shortScheduleDate(waiting.followUp):'No date set'}`,
    waiting?.fallback?`Fallback (${shortScheduleDate(waiting.decisionOn)}): ${waiting.fallback}`:'No fallback decision saved.'
  ];
}
function promptWaitingDetails(id){
  const task=promptPlanningTasks().find(item=>item.id===id);
  return task?[task.text,...waitingDetailLines(task)].join('\n'):'That task is no longer open.';
}
function promptWaitingTaskId(){
  const bundle=activeBundleStatus();
  const candidates=[focusedTask()?.id,state.activeTask,bundle?.run&&!bundle.run.paused?bundle.next?.id:null];
  const waiting=new Set(promptPlanningTasks().filter(task=>task.waitingFor).map(task=>task.id));
  return candidates.find(id=>waiting.has(id));
}
function previewPromptUnblock(id,reviewed){
  const task=promptPlanningTasks().find(item=>item.id===id);
  if(!task?.waitingFor)return {text:'This task is no longer on hold.'};
  const details=waitingDetailLines(task),prerequisites=waitingOn(task);
  const remaining=[
    ...(prerequisites.length?[`Still waiting on: ${prerequisites.map(item=>item.text).join(' · ')}.`]:[]),
    ...(task.snoozedUntil>dayKey()?[`Snoozed until ${shortScheduleDate(task.snoozedUntil)}.`]:[])
  ];
  const signature=JSON.stringify([task.text,details,remaining]);
  if(reviewed!==signature)return {
    text:[...(reviewed?['The waiting details changed. Review them again.','']:[]),
      `Clear waiting hold · ${task.text}`,...details,'Clears the waiting hold and any follow-up reminder.',...remaining].join('\n'),
    label:'Clear waiting hold',confirm:()=>previewPromptUnblock(id,signature)
  };
  const undo=markWaitingTaskReady(task,persist);
  if(!undo)return {text:'Could not save the task’s readiness.'};
  refreshTasks();
  const message=remaining.length?`Cleared the waiting hold for ${task.text}.`:`Marked ${task.text} ready.`;
  rememberPromptEdit(message,`clearing the waiting hold for ${task.text}`,undo);
  return {text:[message,...remaining,'Previous waiting details:',...details].join('\n')};
}
function previewPromptSetDeadline(id,date,reviewed){
  const task=promptPlanningTasks().find(item=>item.id===id);
  if(!task)return {text:'That task is no longer open.'};
  const when=taskDeadlineLabel({...task,deadline:date});
  if(task.deadline===date)return {text:`${task.text} is already due ${when}.`};
  const signature=JSON.stringify([task.text,task.deadline,taskDeadlineTime(task)]);
  if(reviewed!==signature)return {
    text:[...(reviewed?['The task or deadline changed. Review the updated deadline.','']:[]),
      `Change deadline · ${task.text}`,`Current deadline: ${task.deadline?taskDeadlineLabel(task):'None'}`,
      `New deadline: ${when}`,'Scheduled calendar blocks stay in place.'].join('\n'),
    label:'Set deadline',confirm:()=>previewPromptSetDeadline(id,date,signature)
  };
  const capture=captureTaskChange(task,['deadline']);
  task.deadline=date;
  const undo=capture();
  if(!persist()){
    undo?.(state);
    return {text:'Could not save the new deadline.'};
  }
  refreshTasks();
  const message=`Set ${task.text}’s deadline to ${when}.`;
  rememberPromptEdit(message,`changing the deadline for ${task.text} to ${when}`,undo);
  return {text:message};
}
function promptMistakeChoices(){
  return state.mistakes.map(item=>{
    const context=mistakeSource(state,item);
    const title=item.mistake.length>160?item.mistake.slice(0,159)+'…':item.mistake;
    return {id:item.id,title,context,search:[item.mistake,item.source,context].join(' ')};
  });
}
function promptResumeJournal(){
  const drafts=loadJournal(storage).filter(entry=>entry.draft)
    .sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0)||b.date.localeCompare(a.date));
  if(!drafts.length)return 'No journal drafts to resume.';
  visitWorkspace('journal');
  return workspace==='journal'&&journal.openEntry(drafts[0].id)?
    'Opened the most recent journal draft.':'Could not open the journal draft.';
}
function previewPromptDeadline(id,requested,reviewed){
  const task=promptPlanningTasks().find(item=>item.id===id);
  if(!task)return {text:'That task is no longer open.'};
  const deadline=task.deadline&&task.deadline<requested?task.deadline:requested;
  const planned={...task,deadline,deadlineTime:deadline===task.deadline?taskDeadlineTime(task):''};
  if(!canPlanDeadline(planned))return {text:'Set a time estimate on this task before drafting study blocks.'};
  if(task.waitingFor)return {text:'This task is marked waiting. Mark it ready in Planner to draft a plan.'};
  if(deadlinePassed(planned,new Date()))return {text:`The deadline (${taskDeadlineLabel(planned)}) has passed. No future blocks can fit.`};
  const plan=deadlineSuggestion(planned);
  if(!plan)return {text:'That planning date is unavailable.'};
  const {slots,unplaced,booked,recorded,occurrence,noOccurrence}=plan;
  const summary=[
    `Study plan · ${task.text} · by ${taskDeadlineLabel(planned)}`,
    ...(deadline!==requested?['Using the task’s earlier hard deadline.']:[]),
    ...(occurrence?[`For the ${shortScheduleDate(occurrence)} occurrence.`]:[]),
    `${minutesLabel(task.estimate)} estimated · ${minutesLabel(recorded)} completed focus · ${minutesLabel(booked)} already booked`,
    ...slots.map(slot=>`  - ${promptBlockTime(slot)} · ${minutesLabel(slot.minutes)}`),
    unplaced?`${minutesLabel(unplaced)} couldn’t fit before the deadline.`:
      slots.length?'The draft covers the remaining estimate.':'Booked or completed focus already covers the estimate.',
    ...(noOccurrence?['No unfinished occurrence falls before the deadline.']:[])
  ].join('\n');
  if(!slots.length)return {text:summary};
  const signature=JSON.stringify([task.text,deadline,planned.deadlineTime,task.estimate,slots,unplaced,booked,recorded,occurrence]);
  if(reviewed!==signature)return {
    text:(reviewed?'The schedule changed. Review the updated draft.\n\n':'')+summary,
    label:'Add study blocks',
    confirm:()=>previewPromptDeadline(id,requested,signature)
  };
  const undo=saveDeadlineBlocks(task,slots,occurrence);
  if(!undo)return {text:'Could not save the study blocks on this device.'};
  refreshTasks();
  const message=deadlineBlocksMessage(slots.length,unplaced);
  rememberPromptEdit(message,`adding ${slots.length} study ${slots.length===1?'block':'blocks'} for ${task.text}`,undo);
  return {text:message};
}
function promptReviewWeek(){
  const tasks=gardenTasks(),week=summarizeWeek(state,tasks,new Date());
  const open=new Set(tasks.filter(task=>!task.done).map(task=>task.id));
  const {focusMs,completed,nextSteps,upcoming}=weeklyStudySummary(state,week,{openTaskIds:open});
  const projects=new Map(state.projects.map(project=>[project.id,project.name]));
  const done=completed.map(item=>`  - ${item.text} · ${projects.get(item.projectId)||'Inbox'} · ${shortScheduleDate(item.day)}`);
  const steps=nextSteps.map(item=>`  - ${item.title} · ${projects.get(item.projectId)||'Inbox'}${item.location?` · ${item.location}`:''}${item.next?`\n    ${item.next}`:''}`);
  const queued=upcoming.map(item=>`  - ${item.title} · ${shortScheduleDate(item.day)}`);
  const time=focusMs?durationWords(focusMs):'0 min';
  return [`Weekly review · ${shortScheduleDate(week.first)}–${shortScheduleDate(week.last)}`,
    `Focus time: ${time} across ${week.focus.length} completed ${week.focus.length===1?'session':'sessions'}.`,
    '',`Completed tasks (${done.length}):`,...(done.length?done:['  No tasks completed this week.']),
    '', 'Open next steps:',...(steps.length?steps:['  No next steps saved for this week’s open work.']),
    ...(queued.length?['','Open work to carry forward:',...queued]:[])
  ].join('\n');
}
function promptBooks(){
  return readingShelf(state.dailyRituals,state.readingNotes,state.finishedBooks,state.libraryBooks);
}
function promptBookReviewsDue(){
  const day=dayKey(),{due}=chapterReviewQueue(state.readingNotes,state.libraryBooks,day);
  if(!due.length)return 'No chapter reviews due today within your spoiler cutoffs.';
  return [
    `Chapter reviews due · ${due.length}`,
    ...due.map(note=>[
      [note.bookTitle,note.bookAuthor,note.chapter].filter(Boolean).join(' · '),
      note.reviewDue&&note.reviewDue<day?`Overdue since ${shortScheduleDate(note.reviewDue)}`:'Due now',
      note.text
    ].join('\n'))
  ].join('\n\n');
}
function promptBookResume(id){
  const book=promptBooks().find(item=>item.id===id);
  if(!book)return 'This book is no longer on the shelf.';
  const {current,total,remaining}=readingPagePosition(book);
  const {last,goal,goalType}=annotationContext(state.dailyRituals,dayKey(),book);
  return [
    [book.title,book.author].filter(Boolean).join(' · '),
    current!==undefined?`Resume at page ${current.toLocaleString()}${total?` of ${total.toLocaleString()}`:''}.`:
      last?`Last saved position: ${last}`:'No reading position saved.',
    remaining===undefined?(total?'Pages left will appear after you save a page.':'No total page count saved.'):
      `${remaining.toLocaleString()} ${remaining===1?'page':'pages'} left.`,
    goal?`Next reading goal · ${goalType==='page'?'Page':'Chapter'} ${goal}`:'No next reading goal saved.'
  ].join('\n');
}
function savePromptBookGoal(id,page){
  const book=promptBooks().find(item=>item.id===id);
  if(!book)return 'This book is no longer on the shelf.';
  const {current:loggedPage,total}=readingPagePosition(book);
  const current=currentPageBookmark(book.library?.bookmark)?.page??loggedPage;
  if(total&&page>total)return `${book.title} has ${total.toLocaleString()} pages. Enter a page within the book.`;
  const result=saveReadingChanges(manageShelfBook(state,id,'goal',{page,day:dayKey()}));
  if(result.error)return result.error;
  const distance=page-current;
  const progress=current===undefined?'Save a reading position to see how far away the target is.':
    distance<=0?`Goal already reached · 0 pages to go (saved page ${current.toLocaleString()}).`:
      `${distance.toLocaleString()} ${distance===1?'page':'pages'} from your saved page (${current.toLocaleString()}).`;
  return `Reading goal saved · ${book.title} · Page ${page.toLocaleString()}\n${progress}`;
}
function promptRowStatus({projectId,counterId}){
  const result=crochet.counterStatus(projectId,counterId);
  if(result.error)return result.error;
  const {name,project,count,instruction,checkpoint,lastCountChange}=result;
  return [
    `${name} · ${project}`,
    `Count: ${count.toLocaleString()} ${count===1?'row':'rows'}`,
    ...(lastCountChange?[`${lastCountChange.undone?'Undo applied':'Last change'}: ${crochetCountChangeLabel(lastCountChange)}`]:[]),
    instruction?`${instruction.row>count?'Next instruction':'Saved instruction'}: Row ${instruction.row.toLocaleString()} · ${instruction.text}`:'No row instruction saved.',
    checkpoint?`Last checkpoint: Row ${checkpoint.row.toLocaleString()}${checkpoint.note?` · ${checkpoint.note}`:''}`:'No checkpoint saved for this counter.'
  ].join('\n');
}
function promptStitchResume(id){
  const project=loadCrochet(storage).projects.find(item=>item.id===id);
  if(!project)return {text:'That project is no longer in Stitchbook.'};
  const {checkpoint,counts,instructions}=crochetResumeDetails(project);
  return {
    text:[
      `Resume Stitchbook project · ${project.name}`,
      ...(checkpoint?[`Latest checkpoint · ${extensionTime(checkpoint.at)}${counts?` · ${counts}`:''}`,checkpoint.note]:
        ['No checkpoint saved yet.']),
      '', 'Next row instructions:',
      ...(instructions.length?instructions.map(({name,row,text})=>`  - ${name} · Row ${row.toLocaleString()} · ${text}`):
        ['  No upcoming row instructions saved.'])
    ].join('\n'),
    label:'Open in Stitchbook',
    confirm:()=>{
      if(!loadCrochet(storage).projects.some(item=>item.id===id))return {text:'That project is no longer in Stitchbook.'};
      visitWorkspace('crochet');
      if(workspace!=='crochet')return {text:'Could not open Stitchbook.'};
      crochet.focusProject(id);
      return {text:`Opened ${project.name} in Stitchbook.`};
    }
  };
}
function tomorrowFirstTask(date,tasks){
  const queue=gardenFocusQueue(date,tasks),day=dayKey(date);
  const pin=tomorrowPinFor(day);
  return queue.find(task=>task.id===pin?.taskId)||queue[0];
}
function completedRecapRituals(today,entries){
  return ['journal','annotate','crochet'].filter(kind=>
    ritualComplete(kind,entries[kind],kind==='journal'?journal.completedAt(today):0));
}
function recapPosition(place){
  return [place.date?shortScheduleDate(place.date):'',place.time?timeLabel(timeMinutes(place.time)):'',place.place].filter(Boolean).join(' · ')||'Unscheduled';
}
function promptRecapToday(){
  const now=new Date(),tasks=gardenTasks(),{today,finished,moves,rituals:entries}=summarizeDay(state,tasks,now);
  const first=tomorrowFirstTask(shiftDay(now,1),tasks);
  const completed=[...finished].sort((a,b)=>b.at-a.at).map(item=>item.text);
  completed.push(...completedRecapRituals(today,entries).map(kind=>rituals[kind].label));
  return [
    `Today’s recap · ${shortScheduleDate(today)}`,
    ['Finished today:',...(completed.length?completed.map(title=>`  - ${title}`):['  No completed items today.'])].join('\n'),
    ['Moved today:',...(moves.length?moves.map(item=>`  - ${item.title} · ${recapPosition(item.from)} → ${recapPosition(item.to)}`):
      ['  No schedule changes recorded today.'])].join('\n'),
    `Tomorrow’s first task: ${first?.text||'None lined up.'}`
  ].join('\n\n');
}
function promptShutdown(){
  const now=new Date(),today=dayKey(now),tomorrow=shiftDay(now,1);
  const checked=shutdownChecked(today),tasks=gardenTasks();
  const first=tomorrowFirstTask(tomorrow,tasks);
  const openTasks=new Map(gardenFocusQueue(now,tasks).map(task=>[task.id,task]));
  for(const {task} of calendarBlocks(tasks,now).filter(openFocusBlock))openTasks.set(task.id,task);
  for(const task of tasks){
    const openOccurrence=taskOccursOn(task,now)&&taskStatus(task,now)!=='done';
    const due=task.repeat==='none'&&!task.done&&[task.date,task.deadline].some(date=>date&&date<=today);
    if(openOccurrence||due)openTasks.set(task.id,task);
  }
  const openRituals=[...scheduledRituals(state.ritualSchedules,now,'allDay'),...scheduledRituals(state.ritualSchedules,now,'timed')]
    .filter(kind=>!ritualComplete(kind,state.dailyRituals[today]?.[kind],journal.completedAt(today)));
  const open=[...Array.from(openTasks.values(),task=>task.text),...openRituals.map(kind=>rituals[kind].label)];
  return [
    `Shutdown · ${shortScheduleDate(today)}`,
    ['Evening checklist:',...(state.shutdownSteps.length?
      state.shutdownSteps.map(step=>`  [${checked.has(step.id)?'x':' '}] ${step.text}`):['  No recurring steps saved.'])].join('\n'),
    `Tomorrow’s first task: ${first?.text||'None lined up.'}`,
    ['Still open today:',...(open.length?open.map(title=>`  - ${title}`):['  Nothing left open.'])].join('\n')
  ].join('\n\n');
}
async function promptBackupStatus(){
  const dateClocks={dateStyle:'medium',timeStyle:'short'};
  const automatic=(await automaticBackup?.latestLocalPoint())?.snapshot.exportedAt;
  const manual=loadRestorePoints(storage)[0]?.snapshot.exportedAt;
  const disk=automaticBackup?.diskPoint();
  const location=automaticBackup?.desktop?'this Windows app profile':'this browser profile';
  const backups=[
    {at:automatic,where:`Automatic restore point in ${location}`},
    {at:manual,where:`Manual restore point in ${location}`},
    {at:disk?.at,where:disk?.path||'Windows backups folder (%LOCALAPPDATA%\\Yin and Yang\\Backups)'}
  ].filter(backup=>Number.isFinite(Date.parse(backup.at))).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
  if(!backups.length)return adminSandbox?'No restore point saved in this sandbox. Automatic backups are off here.':'No successful backup found yet. Open Backups in Settings to back up now.';
  return backups.map(({at,where},index)=>`${index===0?'Last successful backup':'Also saved'}: ${new Date(at).toLocaleString([],dateClocks)}\n  ${where}`).join('\n');
}
function promptPostcard(id){
  const viewpoint=state.postcardViewpoints.find(view=>view.id===id);
  return viewpoint&&openPostcardViewpoints(undefined,id)?`Opened postcard preview · ${viewpoint.name}`:'That postcard viewpoint is no longer available.';
}
function previewPromptDusk(){
  visitWorkspace('focus');
  if(workspace!=='focus')return 'Could not open Garden.';
  gardenDuskPreview=true;
  render();updateGardenSnapshotLabel();
  $('#garden-snapshot-close').focus({preventScroll:true});
  announce('Dusk preview. Choose End dusk preview to restore your lighting.');
  return 'Opened Garden’s dusk preview.';
}
function savePromptReadingPosition(id,page){
  const book=promptBooks().find(item=>item.id===id);
  if(!book)return 'This book is no longer on the shelf.';
  const total=bookPageCount(book);
  if(total&&page>total)return `${book.title} has ${total.toLocaleString()} pages. Enter a page within the book.`;
  const result=saveReadingChanges(manageShelfBook(state,id,'bookmark',{action:'position',page}));
  if(result.error)return result.error;
  const left=total?total-page:null;
  const remaining=left===null?'Add a page count in Reading to see pages left.':`${left.toLocaleString()} ${left===1?'page':'pages'} left.`;
  return `Saved ${book.title} at page ${page.toLocaleString()}. ${remaining}`;
}
function promptBlockTime({date,start,minutes}){
  const end=start+minutes,endDate=end>=1440?dayKey(shiftDay(new Date(date+'T00:00:00'),1)):date;
  return `${shortScheduleDate(date)} · ${timeLabel(start)}–${timeLabel(end%1440)}${endDate===date?'':` ${shortScheduleDate(endDate)}`}`;
}
function promptOverlapLines(overlaps,date){
  const lines=overlaps.map(item=>`  - ${item.title} · ${minutesLabel(item.end-item.start)} overlap${item.date===date?'':` · ${shortScheduleDate(item.date)}`}`);
  return lines.length?['Overlaps:',...lines]:['No timed overlaps.'];
}
function previewPromptSchedule(id,placement,reviewed){
  const {date,start,minutes}=placement;
  const tasks=promptPlanningTasks(),task=tasks.find(item=>item.id===id);
  if(!task||!openFocusBlock({task,occurrence:date}))return {text:'That task is unavailable or already complete for this date.'};
  const impact=scheduleImpact(tasks,state.calendarEvents,placement,new Date(),schedulingCutoff());
  if(!impact)return {text:'That date, time, or duration is unavailable.'};
  const {overlaps}=impact,time=promptBlockTime(placement);
  const preview=[`Schedule ${task.text}`,`${time} · ${minutesLabel(minutes)}`,...promptOverlapLines(overlaps,date)].join('\n');
  const signature=JSON.stringify([task.text,overlaps]);
  if(reviewed!==signature)return {
    text:(reviewed?'The schedule changed. Review the updated block.\n\n':'')+preview,
    label:overlaps.length?'Schedule with overlap':'Schedule block',
    confirm:()=>previewPromptSchedule(id,placement,signature)
  };
  const finishUndo=captureTaskChange(task,['blocks']);
  const block=addTaskBlock(task,date,timeValue(start),minutes);
  const undo=finishUndo();
  if(!persist()){
    undo?.(state);
    return {text:'Could not schedule the block on this device.'};
  }
  refreshTasks();
  const message=`Scheduled ${task.text} · ${time}.`;
  rememberPromptEdit(message,`scheduling ${task.text} at ${timeLabel(start)} on ${shortScheduleDate(date)}`,undo,{taskId:task.id,blockId:block.id,date});
  return {text:message};
}
function promptMoveChoices(){
  const today=new Date(),days=Array.from({length:8},(_,i)=>dayKey(shiftDay(today,i)));
  return promptPlanningTasks().flatMap(task=>{
    const recurring=task.repeat&&task.repeat!=='none';
    const blocks=[...(task.blocks||[]).map(block=>({blockId:block.id,occurrence:block.date})),
      ...(task.time?(recurring?days:[task.date]).map(occurrence=>({blockId:null,occurrence})):[])];
    return blocks.flatMap(({blockId,occurrence})=>{
      const block=task.blocks?.find(item=>item.id===blockId);
      const slot=calendarTaskBlock(task,blockId,occurrence);
      if(!slot||!openFocusBlock({task,occurrence,taskDay:block?.taskDay||occurrence}))return [];
      return [{taskId:task.id,blockId,occurrence,title:task.text,
        context:`${extensionTime(+slot.start)} · ${minutesLabel(slot.minutes)}`,at:+slot.start}];
    });
  }).sort((a,b)=>a.at-b.at);
}
function promptSkipChoices(day){
  const date=new Date(day+'T00:00:00');
  const tasks=gardenTasks().flatMap(task=>repeats(task)&&taskStatus(task,date)==='todo'?
    [{kind:'task',id:task.id,title:task.text,context:'Recurring task'}]:[]);
  const series=state.calendarEvents.filter(event=>event.manual?event.repeat&&event.repeat!=='none':event.source);
  const events=calendarEventOccurrences(series,date).filter(item=>eventOccurrenceDay(item)===day).map(event=>({
    kind:'event',id:event.id,title:event.title,context:event.day?'All-day event':extensionTime(event.start)
  }));
  return [...tasks,...events];
}
function previewPromptSkip({kind,id},day,reviewed){
  const candidate=promptSkipChoices(day).find(item=>item.kind===kind&&item.id===id);
  if(!candidate)return {text:'That occurrence has already been skipped or is no longer scheduled.'};
  const when=shortScheduleDate(day),date=new Date(day+'T00:00:00');
  const record=(kind==='event'?state.calendarEvents:state.tasks).find(item=>item.id===id);
  const active=state.timer.block||state.timer.calendarBlock;
  if(kind==='task'&&state.timer.id&&(active?.taskDay||active?.occurrence)===day&&
    (active.taskId||state.timer.taskSnapshot?.id)===id)return {text:'Finish the active session before skipping its occurrence.'};
  const slots=kind==='event'?
    calendarEventOccurrences([record],date).filter(event=>eventOccurrenceDay(event)===day)
      .map(event=>event.day?'All day':calendarBlockTimeLabel({event})):
    [calendarTaskBlock(record,null,day),...(record.blocks||[]).filter(block=>block.taskDay===day)
      .map(block=>calendarTaskBlock(record,block.id,block.date))].filter(Boolean).map(slot=>
      [shortScheduleDate(dayKey(slot.start)),calendarBlockTimeLabel({},slot)].join(' · '));
  const signature=JSON.stringify([candidate.title,slots]);
  if(reviewed!==signature)return {
    text:[...(reviewed?['The occurrence changed. Review it again.','']:[]),
      `Skip ${candidate.title} · ${when}`,
      ...slots.map(slot=>`  - ${slot}`),'The other occurrences stay scheduled.'].join('\n'),
    label:'Skip this date',confirm:()=>previewPromptSkip({kind,id},day,signature)
  };
  const undo=saveCalendarSkip(record,kind==='event'?'calendarEvents':'tasks',day);
  if(!undo)return {text:'Could not skip this occurrence.'};
  const message=`Skipped ${candidate.title} on ${when}.`;
  rememberPromptEdit(message,`skipping ${candidate.title} on ${when}`,undo);
  return {text:message};
}
function promptBlockSplit({taskId,blockId,occurrence},chunk){
  const task=promptPlanningTasks().find(item=>item.id===taskId);
  const slot=task&&calendarTaskBlock(task,blockId,occurrence);
  if(!slot||!openFocusBlock({task,occurrence,taskDay:slot.taskDay}))return 'That block is no longer open or scheduled.';
  const time=slot.start.getHours()*60+slot.start.getMinutes(),day=new Date(occurrence+'T00:00:00');
  const phases=blockSplitPreview(slot.minutes,chunk);
  const focus=phases.filter(phase=>phase.mode==='focus').reduce((sum,phase)=>sum+phase.minutes,0);
  return [
    `Split preview · ${task.text} · ${minutesLabel(slot.minutes)} block`,
    `${minutesLabel(focus)} focus · ${minutesLabel(slot.minutes-focus)} break`,
    ...phases.map(phase=>{
      const from=time+phase.offset,date=dayKey(shiftDay(day,Math.floor(from/1440)));
      const range=promptBlockTime({date,start:from%1440,minutes:phase.minutes});
      return `  - ${range} · ${phase.mode==='focus'?'Focus':'Break'} · ${minutesLabel(phase.minutes)}`;
    })
  ].join('\n');
}
function previewPromptMove(source,destination,reviewed){
  const {taskId,blockId,occurrence}=source;
  const tasks=promptPlanningTasks(),task=tasks.find(item=>item.id===taskId);
  const slot=task&&calendarTaskBlock(task,blockId,occurrence);
  if(!slot||!openFocusBlock({task,occurrence,taskDay:slot.taskDay}))return {text:'That block is no longer open or scheduled.'};
  if(slot.pinned)return {text:'This block is pinned. Open it in Calendar and choose Edit block to move it.'};
  const active=state.timer.block||state.timer.calendarBlock;
  if(state.timer.id&&active?.occurrence===occurrence&&(active.blockId||null)===blockId&&
    (active.taskId||state.timer.taskSnapshot?.id)===taskId)return {text:'Finish the active session before moving its block.'};
  const now=new Date(),cutoff=schedulingCutoff(),minutes=slot.minutes;
  const nextGap=destination==='next gap';
  const placementTime=nextGap?nextGapForBlock(tasks,state.calendarEvents,state.availability,source,minutes,now,cutoff,state.planningCooldown,{task}):destination;
  if(!placementTime)return {text:`No opening fits the full ${minutesLabel(minutes)} block in the next seven days.`};
  const {date,start}=placementTime;
  const fromStart=slot.start.getHours()*60+slot.start.getMinutes();
  if(date===occurrence&&start===fromStart)return {text:nextGap?'That block is already in the earliest available gap.':'That block is already at the requested time.'};
  const target=new Date(date+'T'+timeValue(start));
  if(target.getHours()*60+target.getMinutes()!==start)return {text:'That start time is unavailable on this date.'};
  const placement={date,start,minutes};
  const impact=scheduleImpact(tasks,state.calendarEvents,{...placement,replacing:source},now,cutoff);
  if(!impact)return {text:'That date or time is unavailable.'};
  const {overlaps}=impact,time=promptBlockTime(placement);
  const warning=deadlineBookingWarning(task,date,start,minutes);
  const signature=JSON.stringify([task.text,+slot.start,minutes,date,start,overlaps,warning]);
  if(reviewed!==signature)return {
    text:[...(reviewed?['The schedule changed. Review the updated move.','']:[]),`Move ${task.text} · ${minutesLabel(minutes)}`,
      `From: ${promptBlockTime({date:occurrence,start:fromStart,minutes})}`,`To:   ${time}`,
      ...(nextGap?['Earliest opening within planning hours, with availability and buffers applied.']:[]),...promptOverlapLines(overlaps,date),...(warning?[warning]:[])].join('\n'),
    label:overlaps.length?'Move with overlap':'Move block',
    confirm:()=>previewPromptMove(source,destination,signature)
  };
  const finishUndo=captureTaskChange(task,['date','time','blocks','occurrenceTimes','occurrenceMinutes']);
  moveTimedTaskBlock(task,occurrence,blockId,date,[{to:start,minutes}]);
  const undo=finishUndo();
  if(!persist()){undo?.(state);return {text:'Could not save the move on this device.'};}
  refreshTasks();
  const message=`Moved ${task.text} · ${time}.`;
  rememberPromptEdit(message,`moving ${task.text} to ${timeLabel(start)} on ${shortScheduleDate(date)}`,undo);
  return {text:message};
}
function snoozePromptTask(id,date){
  if(date<=dayKey())return 'Choose a future date to snooze the task.';
  const task=promptPlanningTasks().find(item=>item.id===id);
  if(!task)return 'That task is no longer open.';
  const message=`Snoozed ${task.text} until ${shortScheduleDate(date)}.`;
  if(task.snoozedUntil===date)return message;
  const finishUndo=captureTaskChange(task,['snoozedUntil']);
  task.snoozedUntil=date;
  const undo=finishUndo();
  if(!persist()){
    undo?.(state);
    return 'Could not snooze the task on this device.';
  }
  refreshTasks();
  rememberPromptEdit(message,`snoozing ${task.text} until ${shortScheduleDate(date)}`,undo);
  return message;
}
function promptFit(available){
  const fits=tasksWithinTime(gardenFocusQueue(),available,'',true);
  if(!fits.length)return `No ready tasks fit ${minutesLabel(available)}.`;
  const lines=fits.map(task=>{
    const {minutes,partial,restMs,spareMs}=taskTimeFit(task,available,true);
    const work=partial?`${minutesLabel(minutes)} first step`:`${minutesLabel(minutes)} of work`;
    const total=partial&&task.estimate?` · ${minutesLabel(task.estimate)} total`:'';
    const rest=restMs?` · ${durationWords(restMs)} of planned rest`:'';
    return `  - ${task.text} · ${work}${total}${rest} · ${spareMs?durationWords(spareMs):'0 min'} spare`;
  });
  return [`Ready work that fits ${minutesLabel(available)}:`,...lines].join('\n');
}
function savePromptHandoff(note){
  if(note.length>500)return 'Use a next step of 500 characters or fewer.';
  checkCompletion();
  const task=focusedTask();
  if(!task)return 'Choose a current task in Garden or start one with focus "task name" 25m.';
  if(!saveTaskHandoff(task,{resumeNote:note},currentHandoffSession(task.id)))return 'Could not save the handoff on this device.';
  render();planner.refreshReporting();
  return `Next step saved for ${task.text}.`;
}
function savePromptQuestion(question){
  if(question.length>2000)return 'Use a question of 2,000 characters or fewer.';
  checkCompletion();
  const task=focusedTask();
  if(!task)return 'Choose a current task in Garden or start one with focus "task name" 25m.';
  const project=state.projects.find(item=>item.id===task.projectId);
  const entry=officeHoursQuestion(question,{projectId:project?.id,task});
  if(!saveOfficeQuestions([...state.studyQuestions,entry]))return 'Could not save the question on this device.';
  return `Question saved for ${task.text} on the ${project?.name||'General'} office-hours sheet.`;
}
function stuckFocusPlan(taskId,now=Date.now()){
  const timer=state.timer,left=stuckFocusAvailable(state,now),task=focusedTask(new Date(now));
  if(!left||!taskId||task?.id!==taskId)return null;
  const date=new Date(now),day=dayKey(date),minutes=Math.floor(left/60000);
  const choices=gardenFocusQueue(date).filter(item=>item.id!==taskId&&!item.batchTaskIds?.length).flatMap(item=>{
    const estimate=taskScheduleOn(item,day).workEstimate||item.estimate;
    const logged=focusSpentOnTask(item,state.history,now,item.repeat&&item.repeat!=='none'?day:null,timer);
    const effort=estimate?Math.max(0,estimate-Math.floor(logged/60000)):null;
    if(effort===0)return [];
    const fit=taskTimeFit({...item,estimate:effort},minutes);
    if(!fit)return [];
    return [{task:item,minutes:fit.minutes,partial:fit.partial,step:fit.partial?nextFocusSubtask(item)?.text:''}];
  }).slice(0,6);
  return {sessionId:timer.id,minutes,paused:timer.status==='paused',choices};
}

function applyStuckFocusSwitch({sourceId,sessionId,targetId,question,location,note,course}){
  checkCompletion();
  const now=Date.now(),plan=stuckFocusPlan(sourceId,now);
  const target=plan?.choices.find(({task})=>task.id===targetId)?.task;
  const source=state.tasks.find(task=>task.id===sourceId);
  if(!source||plan?.sessionId!==sessionId||!target)return 'The focus timer or available tasks changed. Review the time left and choose again.';
  const {timer,activeTask,activeTaskDay,activeBundle,studyQuestions}=state;
  state.timer={...timer,taskHandoffs:sessionTaskHandoffs(timer)};
  const handoff={resumeLocation:(location||source.resumeLocation||'').slice(0,240),
    resumeNote:(note||question||source.resumeNote||'').slice(0,500)};
  const restoreHandoff=stageTaskHandoff(source,handoff,sessionId);
  const rollback=()=>{
    restoreHandoff();
    Object.assign(state,{timer,activeTask,activeTaskDay,activeBundle,studyQuestions});
  };
  if(!switchStuckFocus(state,target,now)){rollback();return 'This session can no longer switch tasks.';}
  state.activeTask=target.id;state.activeTaskDay=dayKey(new Date(now));
  pauseBundleForTask(target.id);
  if(question)state.studyQuestions=[...studyQuestions,officeHoursQuestion(question,{projectId:course,task:source,ref:location})];
  if(!persist()){rollback();return 'Could not save the switch on this device.';}
  refreshTasks();wake();
  toast(`Switched to ${target.text}. Stopping point saved.`);
  announce(`Switched to ${target.text}. ${plan.paused?'The timer is paused.':'The timer and break stay on schedule.'}`);
  return '';
}

function saveOfficeQuestions(questions){
  const previous=state.studyQuestions;
  state.studyQuestions=questions;
  if(persist())return true;
  state.studyQuestions=previous;return false;
}
function renderNextCommitment(clock){
  const label=$('#next-calendar-commitment');
  if(workspace!=='focus'){label.hidden=true;renderTimerCommitmentWarning(clock);return;}
  const minute=Math.floor(+clock/60000),block=state.timer.block;
  if(commitmentPreview?.state!==state||commitmentPreview.minute!==minute||
    commitmentPreview.block!==block||commitmentPreview.next?.start<=clock){
    const next=nextGardenCommitment(clock,gardenTasks());
    const window=briefFocusWindow(next,clock),review=reviewDayCapacity(state,gardenTasks(),clock);
    commitmentPreview={state,minute,block,next,window,review,fit:briefBestFit(window,review,clock)};
  }
  const {next,window,review,fit}=commitmentPreview;
  renderTimerCommitmentWarning(clock,next);
  renderBriefFit(window,review,fit,clock);
  label.hidden=!next;
  if(!next)return;
  const start=new Date(next.start),minutes=Math.ceil((start-clock)/60000);
  const when=commitmentTime(start,clock);
  const title=label.querySelector('[data-commitment-title]'),time=label.querySelector('[data-commitment-time]');
  const relative=minutes<=60?`in ${minutes} min`:when;
  if(title.textContent!==next.title){title.textContent=next.title;title.title=next.title;}
  if(time.textContent!==relative)time.textContent=relative;
  time.title=when;
  $('#brief-open-calendar').setAttribute('aria-label',`Open ${next.title} on Calendar`);
}
function renderTimerCommitmentWarning(clock,next){
  const box=$('#timer-commitment-warning');
  const preview=timerCommitmentOverrun(state.timer,next,state.settings.classBuffer??5);
  const visible=preview&&preview.key!==state.timer.keptCommitment;
  box.hidden=!visible;
  if(!visible)return;
  box.dataset.previewKey=preview.key;
  const cutoff=commitmentTime(new Date(preview.cutoff),clock),end=commitmentTime(new Date(preview.end),clock);
  const nextTime=preview.bufferMinutes?`Buffer for ${preview.title} starts at ${cutoff}.`:`${preview.title} starts at ${cutoff}.`;
  const text=`Timer ends at ${end}. ${nextTime}`;
  const message=$('#timer-commitment-message'),stop=$('#stop-timer-at-commitment');
  if(message.textContent!==text)message.textContent=text;
  const label=preview.cutoff<=+clock?'Stop now':preview.bufferMinutes?'Stop at buffer':'Stop at start';
  if(stop.textContent!==label)stop.textContent=label;
}

function respondToTimerCommitment(keep){
  checkCompletion();
  const clock=new Date(),timer=state.timer;
  const next=nextGardenCommitment(clock,gardenTasks());
  const preview=timerCommitmentOverrun(timer,next,state.settings.classBuffer??5);
  if(!preview||preview.key!==$('#timer-commitment-warning').dataset.previewKey){render();return;}
  if(keep)state.timer={...timer,keptCommitment:preview.key};
  else if(!stopTimerAtCommitment(state,preview.cutoff,+clock))return;
  if(!persist()){state.timer=timer;return;}
  checkCompletion();render();wake();
  timerButton.focus({preventScroll:true});
  announce(keep?'Timer end time kept.':preview.cutoff<=+clock?'Timer stopped for the next commitment.':
    `Timer will stop at ${commitmentTime(new Date(preview.cutoff),clock)}.`);
}
$('#stop-timer-at-commitment').onclick=()=>respondToTimerCommitment(false);
$('#keep-timer-end').onclick=()=>respondToTimerCommitment(true);

function briefFocusWindow(next,now){
  const events=visibleCalendarEvents(state.calendarEvents,state.calendars,state.hiddenCalendars);
  const eventWindow=calendarFocusWindow(events,0,now);
  if(eventWindow?.ongoing)return {ongoing:true};
  if(!next||dayKey(new Date(next.start))!==dayKey(now))return {until:null};
  const buffer=Math.max(state.settings.classBuffer??5,next.event?.bufferBefore||0);
  return {until:next.start,buffer,nextTaskId:next.taskId};
}
function briefAvailableMinutes(window,now){
  return window.until?Math.max(0,Math.floor((window.until-now)/60000)-window.buffer):null;
}
function briefBestFit(window,review,now){
  if(window.ongoing||!review.remaining)return null;
  const minutes=briefAvailableMinutes(window,now)??Math.floor((shiftDay(now,1)-now)/60000);
  return capacityTaskFit(gardenFocusQueue(now),review,minutes,window.nextTaskId);
}
function renderBriefFit(window,review,fit,clock){
  const minutes=briefAvailableMinutes(window,clock);
  const button=$('#brief-start-fit');
  const title=fit?.task.text||(window.ongoing?'Calendar event in progress':minutes===0?'Preparation time has started':
    !review.remaining?'Today’s focus budget is used':'No ready task fits');
  const detail=fit?`${minutesLabel(fit.minutes)} ${fit.partial?'to get started':'of work'}${minutes===null?'':` · ${minutesLabel(minutes)} before next`}`:
    minutes>0?`${minutesLabel(minutes)} before next`:'';
  const copy=$('.brief-fit-copy');
  const values=[['[data-brief-fit-label]',minutes===null?'Fits today':'Fits before next'],['[data-brief-fit-title]',title],['[data-brief-fit-detail]',detail]];
  for(const [selector,text] of values){
    const element=copy.querySelector(selector);
    if(element.textContent!==text)element.textContent=text;
    element.hidden=!text;
  }
  if(button.dataset.task!==String(fit?.task.id||''))button.dataset.task=fit?.task.id||'';
  const action=fit?'Start':'Find by time';
  if(button.textContent!==action)button.textContent=action;
  button.disabled=Boolean(fit&&classFitLocked());
  button.title=button.disabled?'Finish or reset the current timer to start another task':fit?`Start focus on ${fit.task.text}`:'Choose your own focus window';
  button.setAttribute('aria-label',fit?`Start focus on ${fit.task.text}`:'Find a task by time');
  const status=$('#brief-capacity-status'),left=`${minutesLabel(review.remaining)} left today`;
  if(status.textContent!==left)status.textContent=left;
  document.querySelectorAll('[data-brief-capacity]').forEach(control=>{
    const pressed=String(control.dataset.briefCapacity===review.mode);
    if(control.getAttribute('aria-pressed')!==pressed)control.setAttribute('aria-pressed',pressed);
  });
}
function setDayCapacity(mode){
  if(!Object.hasOwn(dayCapacityModes,mode))return false;
  const previous=state.dayCapacity;
  state.dayCapacity={day:dayKey(),mode};
  if(!persist()){
    state.dayCapacity=previous;
    return false;
  }
  render();
  announce(`Today’s capacity set to ${dayCapacityModes[mode].label}.`);
  return true;
}
function renderBriefCurrentAction(task){
  const button=$('#brief-current-action'),t=state.timer;
  button.hidden=!task||Boolean(t.mistakeId)||t.status!=='idle'||t.mode==='break'&&Boolean(t.id||t.block||t.sequence);
  if(task)button.setAttribute('aria-label',`Start focus on ${task.text}`);
}
function pickupTask(task=focusedTask()){
  if(task)return task;
  if(state.timer.mode!=='break')return null;
  const recent=state.history.findLast(item=>item.mode==='focus'&&item.outcome==='completed');
  const previous=resumeTaskId||recent?.replay?.at(-1)?.taskId||recent?.taskId;
  return state.tasks.find(item=>item.id===previous);
}

function taskBatchEntries(batch){
  const tasks=taskIndex(),date=new Date();
  return batch.batchTaskIds.map(id=>{
    const item=tasks.get(id);
    const task=isTaskBatchMember(item,date)?item:null;
    return {id,task};
  });
}

function batchBookingSummary(batch){
  const archived=batch.batchClosedChecklist;
  const entries=archived||taskBatchEntries(batch).map(({task})=>({title:task?.text,done:task?.done}));
  return `<details class="calendar-resume-context" ${archived?'open':''}><summary>${archived?'Original checklist':'Batch checklist'} · ${entries.filter(item=>item.done).length}/${entries.length} done</summary>
    <ul>${entries.map(({title,done,carried})=>`<li>${escape(title||'Task unavailable')}${done?' · Done':carried?' · Rebooked':archived?' · Left open':''}</li>`).join('')}</ul></details>`;
}

let batchChecklistKey='';
function renderTaskBatchChecklist(batch){
  const details=$('#focus-task-batch');
  details.hidden=!batch?.batchTaskIds?.length||Boolean(batch.batchClosedChecklist);
  if(details.hidden){delete details.dataset.batchId;return;}
  if(details.dataset.batchId!==batch.id){details.dataset.batchId=batch.id;details.open=true;}
  const entries=taskBatchEntries(batch),available=entries.filter(({task})=>task);
  const active=timedTaskBatch(state)===batch;
  const deferred=new Set(active?state.timer.batchDeferredIds:[]);
  const aside=available.filter(({id,task})=>!task.done&&deferred.has(id)).length;
  const done=available.filter(({task})=>task.done).length;
  const next=available.find(({id,task})=>!task.done&&!deferred.has(id))?.id;
  const progress=details.querySelector('[data-batch-progress]'),list=details.querySelector('ul');
  const label=`${done} of ${available.length} done${aside?` · ${aside} set aside`:''}`;
  if(progress.textContent!==label)progress.textContent=label;
  const key=JSON.stringify([batch.id,active,entries.map(({id,task})=>[id,task?.text])]);
  if(key!==batchChecklistKey){
    const focused=list.contains(document.activeElement)?document.activeElement:null;
    const rowId=focused?.closest('[data-batch-row]')?.dataset.batchRow;
    const action=focused?.dataset.batchAction;
    const scroll=list.scrollTop;
    list.innerHTML=entries.map(({id,task},index)=>`<li data-batch-row="${escape(id)}"><label>
      <input type="checkbox" data-batch-item="${escape(id)}" aria-label="${escape(task?.text||'Task unavailable')}" ${task?'':'disabled'}>
      <span>${escape(task?.text||'Task unavailable')}</span><small data-batch-status hidden></small></label>
      ${active&&task?`<div class="batch-checklist-actions">
        <button type="button" data-batch-action="up" aria-label="Move ${escape(task.text)} up" title="Move up" ${index===0?'disabled':''}>↑</button>
        <button type="button" data-batch-action="down" aria-label="Move ${escape(task.text)} down" title="Move down" ${index===entries.length-1?'disabled':''}>↓</button>
        <button type="button" data-batch-action="aside"></button>
      </div>`:''}</li>`).join('');
    batchChecklistKey=key;
    list.scrollTop=scroll;
    if(rowId){
      const row=list.querySelector(`[data-batch-row="${CSS.escape(rowId)}"]`);
      const control=action&&row?.querySelector(`[data-batch-action="${CSS.escape(action)}"]:not(:disabled)`);
      (control||row?.querySelector('input:not(:disabled)')||details.querySelector('summary')).focus();
    }
  }
  list.querySelectorAll('input').forEach((input,index)=>{
    const {id,task}=entries[index],row=input.closest('li'),isAside=!task?.done&&deferred.has(id);
    input.checked=Boolean(task?.done);
    row.toggleAttribute('data-batch-next',id===next);
    row.toggleAttribute('data-batch-aside',isAside);
    const badge=row.querySelector('[data-batch-status]'),label=id===next?'Next':isAside?'Set aside':'';
    if(badge.textContent!==label)badge.textContent=label;
    badge.hidden=!label;
    const asideButton=row.querySelector('[data-batch-action="aside"]');
    if(asideButton){
      asideButton.disabled=Boolean(task.done);
      const text=isAside?'Bring back':'Set aside';
      if(asideButton.textContent!==text){
        asideButton.textContent=text;
        asideButton.setAttribute('aria-label',`${text} ${task.text}`);
      }
    }
  });
}

$('#focus-task-batch').addEventListener('click',event=>{
  const button=event.target.closest('[data-batch-action]');
  if(!button)return;
  const timer=state.timer,batch=timedTaskBatch(state),id=button.closest('[data-batch-row]').dataset.batchRow;
  if(!batch||batch.id!==event.currentTarget.dataset.batchId||!batch.batchTaskIds.includes(id))return;
  const task=taskIndex().get(id),action=button.dataset.batchAction;
  if(!isTaskBatchMember(task))return;
  if(action==='aside'){
    if(task.done)return;
    const previous=timer.batchDeferredIds,deferred=new Set(previous);
    const wasAside=deferred.delete(id);
    if(!wasAside)deferred.add(id);
    if(deferred.size)timer.batchDeferredIds=[...deferred];else delete timer.batchDeferredIds;
    if(!persist()){
      if(previous)timer.batchDeferredIds=previous;else delete timer.batchDeferredIds;
      return;
    }
    renderTaskBatchChecklist(batch);
    announce(wasAside?`${task.text} is back in this session.`:`${task.text} set aside for this session.`);
    return;
  }
  const undo=moveTaskBatchItem(state,batch,id,action==='up'?-1:1);
  if(!undo)return;
  if(!persist()){undo(state);return;}
  renderTaskBatchChecklist(batch);
  confirmChange(`Moved ${task.text} ${action} in the batch.`,undo);
});

$('#focus-task-batch').addEventListener('change',event=>{
  const input=event.target,batch=focusedTask();
  if(!input.dataset.batchItem||batch?.id!==event.currentTarget.dataset.batchId)return;
  const task=state.tasks.find(item=>item.id===input.dataset.batchItem);
  const undo=trackPrerequisiteCompletion(task,input.checked,()=>setTaskBatchItem(state,batch.id,input.dataset.batchItem,input.checked));
  if(!undo){renderTaskBatchChecklist(batch);return;}
  if(!persist()){undo(state);renderTaskBatchChecklist(batch);return;}
  if(input.checked)animateTaskCompletion(input);
  refreshTasks();
  confirmChange(`${task.text} ${task.done?'completed':'reopened'}.`,undo);
});
function closePickup(restoreFocus=false){
  pickupPanel.hidden=true;
  delete pickupPanel.dataset.taskId;
  pickupButton.setAttribute('aria-expanded','false');
  if(restoreFocus&&!pickupButton.hidden)pickupButton.focus({preventScroll:true});
}
let deskscapeChecklistKey='';
function focusChecklist(task){
  const items=task?.subtasks||[];
  return items.length?`<ul class="focus-subtask-list">${items.map(item=>`<li><label>
    <input type="checkbox" data-focus-subtask="${escape(item.id)}" data-subtask-parent="${escape(task.id)}" ${item.done?'checked':''}>
    <span>${escape(item.text)}</span></label></li>`).join('')}</ul>`:'<p class="pick-up-empty">No subtasks yet.</p>';
}
function renderDeskscapeChecklist(task,items,completed){
  const checklist=$('#deskscape-checklist'),bar=$('#deskscape-progress'),label=$('#deskscape-progress-label');
  const key=JSON.stringify([task.id,items.map(({id,text})=>[id,text])]);
  if(key!==deskscapeChecklistKey){
    const focused=document.activeElement;
    const restore=checklist.contains(focused);
    checklist.innerHTML=focusChecklist(task);
    deskscapeChecklistKey=key;
    if(restore){
      const replacement=[...checklist.querySelectorAll('input')].find(input=>
        input.dataset.subtaskParent===focused.dataset.subtaskParent&&input.dataset.focusSubtask===focused.dataset.focusSubtask);
      (replacement||$('#focus-pick-up-title')).focus({preventScroll:true});
    }
  }
  checklist.querySelectorAll('input').forEach((input,index)=>{input.checked=items[index].done;});
  const count=items.length?`${completed} of ${items.length} done`:'';
  if(label.textContent!==count)label.textContent=count;
  bar.hidden=!items.length;
  if(items.length){bar.max=items.length;bar.value=completed;}
}
function renderPickup(task){
  pickupButton.hidden=workspace!=='focus'||!task;
  const items=task?.subtasks||[],completed=items.filter(item=>item.done).length;
  const summary=$('#deskscape-summary');
  const caption=items.length?`${completed}/${items.length} subtasks`:task?.reference?'Reference pinned':'';
  if(summary.textContent!==caption)summary.textContent=caption;
  if(pickupPanel.hidden)return;
  if(pickupButton.hidden){
    const restore=pickupPanel.contains(document.activeElement);
    closePickup();
    if(restore)currentTaskButton.focus({preventScroll:true});
    return;
  }
  if(pickupPanel.dataset.taskId!==task.id){
    pickupPanel.dataset.taskId=task.id;
    pickupPanel.scrollTop=0;
  }
  task=courseTaskContext(task,state.timer);
  const name=$('#focus-pick-up-task'),handoff=$('#focus-handoff'),resume=$('#resume-task');
  if(name.textContent!==task.text)name.textContent=task.text;
  const saved=hasHandoff(task);
  const action=saved?'Edit handoff':'Leave a handoff';
  if(resume.textContent!==action)resume.textContent=action;
  resume.dataset.resumeId=task.id;
  const html=saved?handoffDetails(task,true):'<p class="pick-up-empty">No handoff saved yet.</p>';
  if(handoffMarkup!==html){handoff.innerHTML=html;handoffMarkup=html;}
  renderReference(task,true);
  $('#focus-reference-empty').hidden=Boolean(task.reference);
  renderDeskscapeChecklist(task,items,completed);
}
function openPickup(task,target=$('#focus-pick-up-title')){
  if(!task||workspace!=='focus')return;
  if(!desktopTasks.matches)setTaskSidebar(false);
  pickupPanel.dataset.taskId=task.id;
  pickupPanel.hidden=false;
  pickupButton.setAttribute('aria-expanded','true');
  pickupPanel.scrollTop=0;
  renderPickup(task);
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest'});
}
function render(){
  syncFocusMode();
  if(app.dataset.calendarTheme!==state.calendarTheme){app.dataset.calendarTheme=state.calendarTheme;$('#calendar-theme').value=state.calendarTheme;}
  const clock=new Date();
  if(activePanel==='focus-task')updateFocusPlanNow(clock);
  if(snapshotLayoutId&&!viewedGardenLayout()){
    snapshotLayoutId='';snapshotThrough='';updateGardenSnapshotLabel();renderedGardenGrowth=null;
  }
  const viewed=viewedGardenLayout(),activity=activityGardenLayout(),design=(viewed||activity)?.design||state.gardenDesign;
  if(previousActivityAppearance!==activity?.appearance){
    previousActivityAppearance=activity?.appearance;activityWeatherSince=clock.getTime();
  }
  app.classList.toggle('evening-layout',activePanel==='evening-lights'&&Boolean(activity)&&!viewed);
  effectiveAppearance=viewed?loadAppearance({...viewed.appearance,lighting:viewed.appearance.lighting==='session'?'day':viewed.appearance.lighting,weatherSince:clock.getTime()}):
    activity?loadAppearance({...activity.appearance,weatherSince:activityWeatherSince}):
    scheduledAppearance(state.appearance,state.gardenSchedule,clock);
  if(!viewed&&!activity&&!state.gardenSchedule.enabled&&state.appearance.lighting==='day')effectiveAppearance={...effectiveAppearance,lighting:'day'};
  if(gardenDuskPreview)effectiveAppearance={...effectiveAppearance,lighting:'dusk'};
  if(paintedGardenDesign!==design){
    applyGardenDesign($('#landscape .world'),design);
    paintedGardenDesign=design;
  }
  app.dataset.lighting=effectiveAppearance.lighting;
  if(app.dataset.palette!==effectiveAppearance.palette){
    app.dataset.palette=effectiveAppearance.palette;
    $('#landscape').dataset.palette=effectiveAppearance.palette;
  }
  const {season,motion}=effectiveAppearance,weather=gardenWeather(effectiveAppearance,clock.getTime());
  if(app.dataset.motion!==motion)app.dataset.motion=motion;
  if(app.dataset.weather!==weather||app.dataset.season!==season){
    app.dataset.season=season;app.dataset.weather=weather;
    applySceneryAppearance($('#landscape'),effectiveAppearance,weather);
  }
  const weatherCurrent=$('#garden-weather-current');
  if(weatherCurrent){
    const label=weatherBySeason[effectiveAppearance.season][weather];
    if(weatherCurrent.textContent!==label)weatherCurrent.textContent=label;
  }
  const activePreset=$('#garden-active-preset');
  if(activePreset){
    const label=!viewed&&activity?`Activity layout · ${activity.name}`:effectiveAppearance.time?`Active since ${timeLabel(timeMinutes(effectiveAppearance.time))} · ${seasonOptions[effectiveAppearance.season].name} · ${lightingOptions[effectiveAppearance.lighting]}`:'Manual appearance';
    if(activePreset.textContent!==label)activePreset.textContent=label;
  }
  const t=state.timer, overtime=t.status==='overtime';
  updateTimerSaveStatus();
  renderTimerFinishNotice();
  const ms=remaining(state),seconds=overtime?Math.floor(overtimeElapsed(t,clock.getTime())/1000):Math.ceil(ms/1000);
  const mins=Math.floor(seconds/60),secs=seconds%60;
  $('#countdown').innerHTML=`${overtime?'+':''}${String(mins).padStart(2,'0')}<span>:</span>${String(secs).padStart(2,'0')}`;
  $('#countdown').setAttribute('aria-label',overtime?`${mins} minutes ${secs} seconds of overtime`:`${mins} minutes ${secs} seconds of ${t.mode==='focus'?'focus':'rest'} remaining`);
  const [hour,period]=clock.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',hour12:true}).split(/\s+/);
  $('#wall-clock').innerHTML=hour+'<small>'+period+'</small>';

  $('#wall-clock').dateTime=clock.toISOString();
  renderNextCommitment(clock);
  renderOpeningReview(clock);
  if(!$('#duration-form').hidden)renderDurationFinish(clock);
  if(planner.checkReminders(clock))persist();
  checkTaskReminders(clock);
  checkGardenContextReminders(clock);
  renderGardenTaskReminder(clock);
  const task=focusedTask(clock);
  renderFocusEstimate(task,clock);
  const bundle=activeBundleStatus(clock),bundleButton=$('#focus-bundle');
  bundleButton.hidden=!bundle;
  const bundleText=bundle?`${bundle.bundle.name} · ${bundle.done}/${bundle.steps.length}${bundle.run.paused?' · Paused':!bundle.next?' · Complete':!bundle.next.ready?' · Waiting':''}`:'';
  if(renderedBundle!==bundleText){bundleButton.textContent=bundleText;renderedBundle=bundleText;}
  focusNotes.update(task,workspace==='focus');
  const wrapPreview=$('#focus-wrap-preview');
  const reserve=workspace==='focus'&&t.status==='idle'?focusWrapUpDuration(state):0;
  const wrapPreviewText=reserve?`Last ${reserve%60000===0?`${reserve/60000} min`:formatDuration(reserve)} for wrap-up`:'';
  wrapPreview.hidden=!reserve;
  if(wrapPreview.textContent!==wrapPreviewText)wrapPreview.textContent=wrapPreviewText;
  const wrap=workspace==='focus'&&focusWrapUp(state,clock.getTime());
  $('#focus-wrap-up').hidden=!wrap;
  $('#wrap-save-next').hidden=!task;
  $('#wrap-save-next').dataset.resumeId=task?.id||'';
  const first=workspace==='focus'&&pinnedFirstTask(clock);
  const firstPin=$('#first-task-pin');
  firstPin.hidden=!first;
  if(first){
    const name=firstPin.querySelector('strong');
    if(name.textContent!==first.text)name.textContent=first.text;
    const source=tomorrowPinFor(dayKey(clock))?.journalAction;
    const action=firstPin.querySelector('[data-first-task-action]'),link=firstPin.querySelector('[data-first-task-source]');
    action.hidden=link.hidden=!source;
    if(source){
      if(action.textContent!==source.quote)action.textContent=source.quote;
      link.dataset.openJournalSource=source.entryId;
      link.dataset.journalPassage=JSON.stringify(source);
    }
    const choose=$('#choose-first-task-pin');
    choose.disabled=Boolean(t.id||t.block||t.sequence||task?.id===first.id);
    const label=task?.id===first.id?'Current task':'Choose';
    if(choose.textContent!==label)choose.textContent=label;
    const fallback=pinnedMorningFallback(first,clock);
    const backup=firstPin.querySelector('[data-first-task-fallback]'),alternate=$('#choose-first-task-fallback');
    backup.hidden=!(fallback?.short);
    if(fallback?.short){
      const fit=fallback.fallbackFits?' · Fits the first opening':fallback.first?' · Needs a longer opening':'';
      const line=`Fallback · ${fallback.task.text} (${minutesLabel(fallback.minutes)})${fit}`;
      const detail=fallback.next?`Main task · ${fallbackSlotLabel(fallback.next,fallback.day)}`:'No full slot for the main task in the next week.';
      const content=`${line}\n${detail}`;
      if(backup.textContent!==content)backup.textContent=content;
    }
    alternate.hidden=!fallback?.fallbackFits;
    alternate.disabled=Boolean(t.id||t.block||t.sequence||task?.id===fallback?.task.id);
  }
  const pause=currentFocusPause(t);
  $('#focus-pause-note').hidden=workspace!=='focus'||!pause;
  const pauseLabel=pause?.event.note?'Edit pause note':'Add pause note';
  if($('#focus-pause-note').textContent!==pauseLabel)$('#focus-pause-note').textContent=pauseLabel;
  if(activePanel==='fit-before-class')updateClassFitResults();
  const bundleWaiting=bundle?.next&&!bundle.run.paused&&!bundle.next.ready;
  const taskName=task?.text||(t.mistakeId?'Mistake retry':'')||(bundleWaiting?'Bundle waiting':'Choose a task');
  if(currentTaskName.textContent!==taskName)currentTaskName.textContent=taskName;
  currentTaskButton.title=task?task.text:'Choose a task';
  const paired=t.replay?.at(-1)?.pairedTask,pairRow=$('#focus-pair');
  pairRow.hidden=!paired;
  currentPairHandoff.hidden=!paired||!task;
  if(paired){
    currentPairHandoff.dataset.resumeId=t.replay.at(-1).taskId;
    currentPairHandoff.setAttribute('aria-label',`Handoff for ${taskName}`);
    secondPairHandoff.dataset.resumeId=paired.id;
    secondPairHandoff.setAttribute('aria-label',`Handoff for ${paired.title}`);
  }
  if(paired&&pairRow.querySelector('strong').textContent!==paired.title)pairRow.querySelector('strong').textContent=paired.title;
  if(paired)finishPairButton.setAttribute('aria-label',`Finish ${paired.title} and keep focusing on ${taskName}`);
  const runningBatch=t.id&&task?.batchTaskIds?.length;
  const finishLabel=paired?`Finish ${taskName} and keep focusing on ${paired.title}`:runningBatch?'End the batch early':'Finish current task early';
  const finishText=runningBatch&&!paired?'End batch':'Finish';
  if(finishTaskButton.textContent!==finishText)finishTaskButton.textContent=finishText;
  finishTaskButton.setAttribute('aria-label',finishLabel);
  finishTaskButton.title=finishLabel;
  if(paired)finishTaskButton.removeAttribute('aria-haspopup');
  else finishTaskButton.setAttribute('aria-haspopup','dialog');
  finishTaskButton.hidden=!task||t.mode!=='focus'||Boolean(t.mistakeId);
  currentTaskButton.disabled=Boolean(t.mistakeId);
  renderBriefCurrentAction(task);
  renderSessionExtras(t);
  $('#focus-stuck').hidden=t.mode!=='focus';
  $('#stuck-now').hidden=t.mode!=='focus'||!t.id;
  compass.render(clock.getTime());
  const list=$('#focus-subtasks'),subtasks=task?.subtasks||[];
  list.hidden=!subtasks.length||Boolean(t.mistakeId);
  const checklist=`Subtasks · ${subtasks.filter(item=>item.done).length}/${subtasks.length}`;
  if(list.textContent!==checklist)list.textContent=checklist;
  renderTaskBatchChecklist(task);
  renderFirstStep(task);
  const extra=$('#focus-overtime');
  extra.hidden=t.mode!=='focus'||Boolean(t.block||t.sequence||t.mistakeId||t.taskPlan?.setupStepId)||overtime;
  extra.setAttribute('aria-pressed',String(state.focusOvertime));
  renderPickup(pickupTask(task));
  const parkedCount=state.courseSessions.length;
  coursesButton.hidden=workspace!=='focus'||!task?.projectId&&!parkedCount;
  const coursesLabel=parkedCount?`Courses · ${parkedCount} paused`:'Courses';
  if(coursesButton.textContent!==coursesLabel)coursesButton.textContent=coursesLabel;
  const projectButton=$('#focus-project-context');
  const project=task?.projectId&&state.projects.find(item=>item.id===task.projectId);
  projectButton.hidden=!project;
  if(project&&projectButton.textContent!==project.name)projectButton.textContent=project.name;
  if(renderedTaskDay!==dayKey(clock)){
    const wasShowingToday=inSchedule()&&planner.calendarVisible()&&dayKey(leadingPlannerDay())===renderedTaskDay;
    renderTasks(clock);
    if(activePanel==='focus-task')refreshPanel();
    if(inSchedule()){
      renderCalendar();
      if(wasShowingToday&&workspace==='calendar')goToCalendarToday();
      else if(wasShowingToday)scrollCalendarTo(clock);
    }
  }
  if(agendaMinute!==Math.floor(clock.getTime()/60000)){
    renderAgenda(clock);
    calendarGrid.querySelector('.calendar-now')?.style.setProperty('--now-minute',clock.getHours()*60+clock.getMinutes());
    syncCalendarProgress(clock.getTime());
  }
  if(calendarHistory!==state.history||calendarHistoryLength!==state.history.length)syncCalendarProgress(clock.getTime());
  if(workspace==='calendar'&&scheduleLayer!=='planned')updateActualCalendar(clock);
  if(activePanel==='calendar-block')updateBlockPreview(clock.getTime());
  $('#extend-running-block').hidden=workspace!=='focus'||!canExtendCalendarTimer(state,blockExtensionMinutes*60000,clock.getTime());
  const running=t.status==='running';
  const waitingForBundle=t.mode==='focus'&&!t.id&&bundleWaiting;
  timerButton.disabled=Boolean(waitingForBundle);
  timerButton.title=waitingForBundle?'The next bundle task is unavailable':'Start or pause (Space)';
  const sequence=t.sequence;
  const phase=sequence?.phases[sequence.index];
  const routineCaption=$('#routine-phase');
  const phaseText=phase?`${sequence.name} · ${sequence.index+1}/${sequence.phases.length} · ${phase.name}`:
    overtime?'Overtime':t.taskPlan?.totalMs>3600000?({first:'Task focus · Half 1 of 2',interval:'Rest before half 2',second:'Task focus · Half 2 of 2',final:'Task break'})[t.taskPlan.stage]:'';
  routineCaption.hidden=!phaseText;
  $('#end-routine').hidden=!phase;
  if(routineCaption.textContent!==phaseText)routineCaption.textContent=phaseText;
  const nextPhase=sequence?.phases[sequence.index+1];
  const nextCaption=$('#routine-next-phase');
  const nextText=nextPhase?`Next · ${durationWords(nextPhase.ms)} ${/^(Focus|Rest)$/.test(nextPhase.name)?nextPhase.name.toLowerCase():nextPhase.name}`:'';
  nextCaption.hidden=!nextPhase;
  if(nextCaption.textContent!==nextText)nextCaption.textContent=nextText;
  if(activePanel==='resume')updateHandoffEditor();
  const outcomeButton=$('#focus-goal'), outcomeText=t.id?(t.goal||'Set outcome'):'Warm up';
  outcomeButton.hidden=t.mode!=='focus'||Boolean(t.mistakeId);
  if(outcomeButton.textContent!==outcomeText)outcomeButton.textContent=outcomeText;
  outcomeButton.title=!t.id?'Review your handoff, note, and outcome':t.goal?`Edit outcome: ${t.goal}`:'Set an outcome for this focus session';
  $('#review-focus').hidden=!pendingFocusReview();
  const recentOutputSession=state.history.findLast(item=>item.mode==='focus'&&item.focusMs>0);
  const logOutput=$('#log-last-focus-output');
  logOutput.hidden=!recentOutputSession;
  if(recentOutputSession)logOutput.dataset.sessionOutput=recentOutputSession.id;
  renderFocusCompletionCheck();
  timerButton.innerHTML=icon(running?'pause':'play')+`<span>${overtime?'Finish overtime':running?'Pause':t.status==='paused'?'Continue':t.mode==='focus'?'Begin focus':'Begin rest'}</span>`;
  $('[data-mode="focus"]').setAttribute('aria-pressed',t.mode==='focus');
  $('[data-mode="break"]').setAttribute('aria-pressed',t.mode==='break');
  const endBreak=t.mode==='break'&&Boolean(t.id)&&remaining(state,+clock)>0;
  const skip=$('#skip-timer'),skipLabel=endBreak?'End break early':'Skip session';
  skip.toggleAttribute('data-end-break',endBreak);
  $('#end-break-label').hidden=!endBreak;
  if(skip.title!==skipLabel){skip.title=skipLabel;skip.setAttribute('aria-label',skipLabel);}
  app.classList.toggle('focus-running',running||overtime);
  const progress=todayProgress(state);
  if(progress.completed!==lastBlossoms){$('#blossoms').innerHTML=blossomMarkup(progress.completed);lastBlossoms=progress.completed;}
  renderGardenGrowth();
  document.title=(adminSandbox?'[Sandbox] ':'')+(t.status==='idle'?'Yin and Yang — A quiet place to focus':`${overtime?'+':''}${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')} · ${t.mode==='focus'?'Focus':'Rest'} — Yin and Yang`);
}
function checkCompletion(){
  const batchId=runningBatchId();
  const now=Date.now(),wasOvertime=state.timer.status==='overtime',wasBlock=Boolean(state.timer.block),wasRoutine=Boolean(state.timer.sequence);
  const delayed=lastTimerCheckAt!==null&&now-lastTimerCheckAt>=missedTimerDelay;
  lastTimerCheckAt=now;
  const {sessions,changed}=recoverTimer(state,now),completed=sessions.at(-1);
  const focused=sessions.findLast(phase=>phase.mode==='focus');
  if(focused)resumeTaskId=focused.replay?.at(-1)?.taskId??focused.taskId??null;
  if(!wasOvertime&&state.timer.status==='overtime'){
    const text='Focus time is up. Overtime is counting until you finish.';
    state.timerFinishNotice={id:state.timer.id,title:'Focus time is up',message:'Your planned focus time ended. Open the session to see the time recorded.'};
    persist();render();wake();
    notifyBrowser('Focus overtime',text,state.timer.id+'-overtime',true);
    playTimerFinish(state.timer.id,'focus',delayed);
    return;
  }
  const wrapping=!completed&&state.timer.status==='running'&&focusWrapUp(state,now);
  const warning=completed?null:consumeTimerWarning(state,now);
  if(wrapping&&!state.timer.wrapSent){
    state.timer.wrapSent=true;
    const message='Wrap-up time. Save your work and leave a next step.';
    persist();toast(message);announce(message);
    notifyBrowser('Wrap up',message,state.timer.id+'-wrap');
    return;
  }
  if(wrapping&&warning){persist();return;}
  if(!completed&&!warning){if(changed)persist();return;}
  if(!completed){
    const label=warning.mode==='focus'?'Focus':'Break';
    const message=`${formatDuration(warning.left)} left in your ${warning.mode==='focus'?'focus session':'break'}.`;
    persist();toast(message);announce(message);
    notifyBrowser(`${label} ending soon`,message,`${warning.id}-warning`);
    gardenAudio.cue(warning.mode,true);
    return;
  }
  if(focused)nextPenguinThought();
  let message=wasRoutine
    ?state.timer.sequence?`${state.timer.sequence.phases[state.timer.sequence.index].name} is ready.`:'Routine complete.'
    :wasBlock
    ? state.timer.block ? (state.timer.mode==='break'?'Focus complete. A short rest has started.':'Rest complete. Focus has resumed.') : 'Calendar block finished.'
    : completed.mode==='focus'?'Focus session complete. Your break is ready.':'Break complete. Your focus timer is ready.';
  if(completed.mistakeId)message+=' Review your retry when you’re ready.';
  else if(completed.goal)message+=' Review your outcome when you’re ready.';
  if(focused?.completionDay)message+=' Confirm whether the task is finished.';
  const missed=delayed||now-completed.finishedAt>=missedTimerDelay;
  const title=completed.mode==='focus'?'Focus timer finished':'Break timer finished';
  if(missed){
    const finished=new Date(completed.finishedAt);
    const time=clockFormat.format(finished);
    const when=dayKey(finished)===dayKey(new Date(now))?time:`${shortScheduleDate(dayKey(finished))}, ${time}`;
    message=`Ended at ${when}. ${message}`;
  }
  const batchEnded=batchId&&runningBatchId()!==batchId;
  state.timerFinishNotice={id:completed.id,title,message,...(batchEnded?{batchId}:{})};
  persist();render();planner.refreshReporting();
  notifyBrowser(title,message,`${completed.id}-complete`,true);
  playTimerFinish(completed.id,completed.mode,missed);
  if(activePanel==='progress'||activePanel==='focus-task')refreshPanel();
  if(focused&&workspace==='planner'&&!activePanel)planner.render();
  wake();
}
function renderFocusCompletionCheck(){
  const pending=pendingTaskCompletion(state);
  const panel=$('#focus-completion-check');
  panel.hidden=!pending;
  if(!pending)return;
  const {task,day}=pending, label=$('#focus-completion-task');
  const text=task.text+(repeats(task)?` · ${shortScheduleDate(dayKey(day))}`:'');
  if(label.textContent!==text)label.textContent=text;
}
function answerFocusCompletion(done,button){
  const pending=pendingTaskCompletion(state);
  if(!pending)return;
  const {task,day}=pending,key=dayKey(day),history=state.history;
  const undo=done?markTask(task,true,day,button,false):null;
  state.history=history.map(session=>{
    if(session.completionDay!==key||focusCompletionTaskId(session)!==task.id)return session;
    const updated={...session};delete updated.completionDay;
    if(!done&&session.id===pending.session.id)updated.incomplete=true;
    return updated;
  });
  if(!persist()){state.history=history;undo?.(state);return;}
  refreshTasks();
  if($('#focus-completion-check').hidden){
    (inSchedule()?$('#planner-heading'):workspace==='focus'?timerButton:$('#workspace-tabs [aria-pressed="true"]'))?.focus({preventScroll:true});
  }
  confirmChange(done?'Task completed.':'Task kept open.',undo,`Completed ${task.text}`);
}
$('#focus-completion-done').onclick=event=>answerFocusCompletion(true,event.currentTarget);
$('#focus-completion-open').onclick=event=>answerFocusCompletion(false,event.currentTarget);
$('#focus-completion-follow-up').onclick=event=>{
  const pending=pendingTaskCompletion(state);
  if(pending)openFocusFollowUp(pending.session,pending.task,event.currentTarget);
};
function playTimerFinish(id,mode,missed){
  ringingTimerId=id;
  gardenAudio.finish(mode,missed);
}
function stopTimerFinish(){
  ringingTimerId=null;
  gardenAudio.stopFinish();
}
function renderTimerFinishNotice(){
  const notice=state.timerFinishNotice,panel=$('#timer-finish-notice');
  if(ringingTimerId&&(notice?.id!==ringingTimerId||notice.acknowledged))stopTimerFinish();
  todayDashboard.updateTimer(todayTimerStatus());
  panel.hidden=!notice;
  if(!notice)return;
  const title=$('#timer-finish-title'),message=$('#timer-finish-message');
  if(title.textContent!==notice.title)title.textContent=notice.title;
  if(message.textContent!==notice.message)message.textContent=notice.message;
  const rebook=$('#rebook-finished-batch');
  rebook.hidden=!batchCanRebook(state.tasks.find(task=>task.id===notice.batchId));
  $('#open-timer-finish-session').dataset.replaySession=notice.id;
  const logOutput=$('#log-finished-focus-output');
  logOutput.hidden=!state.history.some(item=>item.id===notice.id&&item.mode==='focus');
  logOutput.dataset.sessionOutput=notice.id;
  const dismiss=$('#dismiss-timer-finish-notice');
  const label=state.sounds.finishAlert==='repeat'&&!notice.acknowledged?'Acknowledge':'Dismiss';
  if(dismiss.textContent!==label)dismiss.textContent=label;
}
for(const selector of ['#log-finished-focus-output','#log-last-focus-output']){
  $(selector).onclick=event=>openSessionOutput(event.currentTarget);
}
$('#rebook-finished-batch').onclick=event=>{
  const notice=state.timerFinishNotice;
  if(!openBatchRebook(notice?.batchId,event.currentTarget))return;
  notice.acknowledged=true;
  stopTimerFinish();
  persist();renderTimerFinishNotice();
};
$('#open-timer-finish-session').onclick=event=>{
  openPanel('focus-replay',event.currentTarget);
  const notice=state.timerFinishNotice;
  if(activePanel==='focus-replay'&&notice&&!notice.acknowledged){
    notice.acknowledged=true;
    stopTimerFinish();
    persist();renderTimerFinishNotice();
  }
};
$('#dismiss-timer-finish-notice').onclick=()=>{
  const notice=state.timerFinishNotice;
  stopTimerFinish();
  state.timerFinishNotice=null;
  if(!persist()){state.timerFinishNotice=notice;return;}
  renderTimerFinishNotice();
  (workspace==='focus'?timerButton:workspaceButton(workspace))?.focus({preventScroll:true});
};
const notificationsSupported=()=>!adminSandbox&&globalThis.isSecureContext&&typeof Notification!=='undefined';
function notificationStatus(){
  if(!notificationsSupported())return 'Browser notifications are unavailable here. In-app warnings are active.';
  if(Notification.permission==='denied')return 'Allow notifications in this site’s browser settings to enable them.';
  return state.notifications&&Notification.permission==='granted'?'Browser notifications are on.':'In-app warnings are active. Enable browser notifications for background alerts.';
}
function notifyBrowser(title,body,tag,requireInteraction=false){
  if(!state.notifications||!notificationsSupported()||Notification.permission!=='granted')return;
  try{new Notification(`Yin and Yang · ${title}`,{body,tag,silent:true,requireInteraction});}
  catch{ /* Some browsers only support notifications from an installed app. */ }
}
async function toggleNotifications(){
  if(!notificationsSupported())return;
  if(state.notifications&&Notification.permission==='granted')state.notifications=false;
  else{
    try{state.notifications=await Notification.requestPermission()==='granted';}
    catch{state.notifications=false;}
  }
  persist();
  if(activePanel==='task-reminders'){
    const button=$('#task-reminder-notifications');
    button.textContent=taskReminderNotificationLabel();
    button.disabled=Notification.permission==='denied';
  }else if(activePanel==='pagoda'||activePanel==='subscriptions')refreshPanel();
}
const taskReminderNotificationLabel=()=>state.notifications&&notificationsSupported()&&Notification.permission==='granted'?
  'Turn off browser notifications':'Enable browser notifications';
const taskReminderTime=at=>new Date(at).toLocaleString([],{dateStyle:'medium',timeStyle:'short'});
const reminderTasks=(now=new Date())=>gardenTasks().filter(task=>task.reminderAt&&taskStatus(task,now)!=='done')
  .sort((a,b)=>a.reminderAt-b.reminderAt);
const reminderDue=taskReminderDue;
let taskReminderMinute=-1;
function checkTaskReminders(now){
  if(document.hidden&&(!state.notifications||!notificationsSupported()||Notification.permission!=='granted'))return;
  const minute=Math.floor(+now/60000);
  if(minute===taskReminderMinute)return;
  taskReminderMinute=minute;
  const due=reminderTasks(now).filter(task=>!task.reminderShown&&reminderDue(task,now));
  if(!due.length)return;
  due.forEach(task=>{task.reminderShown=true;});
  if(!persist()){
    due.forEach(task=>{task.reminderShown=false;});
    return;
  }
  const message=due.length===1?`Task reminder · ${due[0].text}`:`${due.length} tasks to revisit. Open Reminders in Planner.`;
  if(workspace!=='focus'){toast(message);announce(message);}
  for(const task of due)notifyBrowser('Task reminder',task.text,`task:${task.id}:${task.reminderAt}`);
  renderTasks(now);
  if(activePanel==='task-reminders'&&!$('#task-reminder-list').contains(document.activeElement)){
    $('#task-reminder-list').innerHTML=taskReminderList(now);
  }
}
function reminderDetail(item){
  if(item.kind==='context'){
    const {record}=item;
    const target=record.kind==='task-start'?state.tasks.find(task=>task.id===record.taskId)?.text:
      record.kind==='block-end'?contextBlockEnd(state,record.booking)?.title:'';
    return [target,taskReminderTime(record.firedAt)].filter(Boolean).join(' · ');
  }
  if(item.kind==='optional-cutoff')return `Only if done by ${shortScheduleDate(item.day)}`;
  if(item.kind==='task')return taskReminderTime(item.at);
  if(item.kind==='follow-up')return `Waiting for ${item.subject} · ${shortScheduleDate(item.day)}`;
  if(item.kind==='renewal')return item.days?`Renews ${shortScheduleDate(item.day)}`:'Renews today';
  return item.overdue?`Overdue · ${shortScheduleDate(item.day)}`:'Due today';
}
function openReminderDetails(item,anchor){
  if(item.kind==='renewal')reviewSubscription(anchor,item.id);
  else if(item.kind==='follow-up')openWaitingReply(item.id,anchor);
  else openTaskEditor(item.id,anchor);
}
let gardenReminderKey;
function visibleGardenReminders(now){
  const dismissed=new Set(state.gardenReminderDismissals);
  const due=dueReminders(gardenTasks(),state.subscriptions,now);
  const context=state.contextReminders.filter(record=>record.firedAt).sort((a,b)=>a.firedAt-b.firedAt)
    .map(record=>({kind:'context',id:record.id,key:`context:${record.id}`,title:record.text,record}));
  return [...context,...due.filter(item=>item.kind==='task'&&!item.acknowledged),
    ...due.filter(item=>item.kind!=='task'&&!dismissed.has(item.key))];
}
function unlockedTaskRows(now=new Date()){
  if(!prerequisiteUnlocks.size)return [];
  const tasks=gardenTasks(),indexed=taskIndex(),live=new Map(state.taskActivity.map(item=>[item.id,item.at]));
  const ready=new Set(gardenFocusQueue(now,tasks,indexed).map(task=>task.id));
  const timer=state.timer,locked=Boolean(timer.block||timer.sequence||timer.mode==='focus'&&timer.id);
  const rows=[];
  for(const [id,activity] of prerequisiteUnlocks){
    const task=tasks.find(item=>item.id===id);
    if(!task||task.done||task.batchClosedChecklist||live.get(activity.id)!==activity.at||
      !task.prerequisiteIds?.includes(activity.taskId)||unfinishedPrerequisites(task,indexed).length){
      prerequisiteUnlocks.delete(id);continue;
    }
    const available=ready.has(id);
    const current=focusTimerUsesTask(id);
    const detail=current?'In focus now':!available?'Dependency cleared · Check the task’s schedule or holds':
      locked?'Ready · Finish the current session to start':task.estimate?`${minutesLabel(task.estimate)} estimated`:'Ready for focus';
    rows.push({task,activity,canStart:available&&!locked,detail});
  }
  return rows;
}

function renderPrerequisiteUnlocks(now=new Date()){
  const notice=$('#prerequisite-unlocks'),list=$('#prerequisite-unlock-list');
  const rows=workspace==='focus'&&!activePanel?unlockedTaskRows(now):[];
  notice.hidden=!rows.length;
  if(!rows.length)return;
  const key=JSON.stringify(rows.map(({task,activity,canStart,detail})=>[task.id,task.text,activity.text,canStart,detail]));
  if(key===renderedUnlocks)return;
  const focused=list.contains(document.activeElement)?document.activeElement.dataset:null;
  renderedUnlocks=key;
  $('#prerequisite-unlocks-title').textContent=rows.length===1?'1 task unlocked':`${rows.length} tasks unlocked`;
  list.innerHTML=rows.map(({task,activity,detail,canStart})=>{
    const id=escape(task.id),label=escape(task.text);
    const button=(action,text)=>`<button type="button" data-unlock-action="${action}" data-unlock-task="${id}" aria-label="${text} · ${label}" ${action==='start'&&!canStart?'disabled':''}>${text}</button>`;
    return `<li><strong>${label}</strong><small>After ${escape(activity.text)} · ${escape(detail)}</small>
      <div class="focus-completion-actions">${button('start','Start focus')}${button('book','Book')}${button('leave','Leave in Planner')}</div></li>`;
  }).join('');
  if(focused){
    const match=list.querySelector(`[data-unlock-task="${CSS.escape(focused.unlockTask)}"][data-unlock-action="${CSS.escape(focused.unlockAction)}"]:enabled`);
    (match||list.querySelector('button:enabled'))?.focus({preventScroll:true});
  }
}

$('#prerequisite-unlocks').addEventListener('click',event=>{
  const button=event.target.closest('[data-unlock-action]');
  if(!button)return;
  checkCompletion();
  const now=new Date();
  const row=unlockedTaskRows(now).find(item=>item.task.id===button.dataset.unlockTask);
  if(!row){renderPrerequisiteUnlocks(now);return;}
  const {task}=row;
  const action=button.dataset.unlockAction;
  if(action==='leave'){
    prerequisiteUnlocks.delete(task.id);
    renderPrerequisiteUnlocks(now);
    if($('#prerequisite-unlocks').hidden)timerButton.focus({preventScroll:true});
    announce(`${task.text} is still open in Planner.`);
    return;
  }
  if(action==='book'){
    const minutes=task.estimate||taskFocusMinutes(task,+now)||Math.max(1,Math.round(state.settings.focus));
    const today=dayKey(now);
    const earliest=[today,task.date,task.startAfter,task.snoozedUntil].filter(Boolean).sort().at(-1);
    const from=earliest===today?now:new Date(earliest+'T09:00');
    const slot=nextGapForBlock(gardenTasks(),state.calendarEvents,state.availability,null,minutes,from,schedulingCutoff(),state.planningCooldown,{task});
    const start=Math.ceil((now.getHours()*60+now.getMinutes())/15)*15;
    const fallbackDay=earliest===today&&start>=1440?dayKey(shiftDay(now,1)):earliest;
    const time=slot?timeValue(slot.start):timeValue(fallbackDay===today?start:9*60);
    openBlockEditor(task.id,button,null,{date:slot?.date||fallbackDay,time,minutes,unlockedTask:true});
    return;
  }
  if(!row.canStart){renderPrerequisiteUnlocks(now);return;}
  const launch=handoff=>{
    if(!unlockedTaskRows().find(item=>item.task.id===task.id)?.canStart){
      toast('This task is no longer ready to start.');return;
    }
    if(!saveUnbookedReplacement(task,handoff))return;
    prerequisiteUnlocks.delete(task.id);
    finishDisplacedFocusStart(`Focus started for ${task.text}.`);
  };
  if(!reviewFocusDisplacement(task,button,launch))launch();
});

function renderGardenTaskReminder(now=new Date()){
  renderPrerequisiteUnlocks(now);
  const popup=$('#garden-task-reminder');
  const due=workspace==='focus'&&!activePanel?visibleGardenReminders(now):[];
  const item=due.find(reminder=>reminder.key===gardenReminderKey)||due[0];
  popup.hidden=!item;
  if(!item)return;
  gardenReminderKey=item.key;
  popup.dataset.taskId=item.id;
  popup.dataset.reminderKind=item.kind;
  const context=item.kind==='context'&&item.record;
  const {action}=context?contextReminderKinds[context.kind]:reminderKinds[item.kind];
  const label=context?contextReminderLabel(context):reminderKinds[item.kind].label;
  const canOpen=!context||context.kind==='task-start'&&state.tasks.some(task=>task.id===context.taskId)||
    context.kind==='block-end'&&contextBlockEnd(state,context.booking);
  const set=(selector,value)=>{const node=$(selector);if(node.textContent!==value)node.textContent=value;};
  set('#garden-task-reminder-heading',label);
  set('#garden-task-reminder-title',item.title);
  set('#garden-task-reminder-detail',reminderDetail(item));
  set('#open-garden-task-reminder',action||'');
  $('#open-garden-task-reminder').hidden=!canOpen;
  set('#garden-task-reminder-count',due.length>1?`${due.indexOf(item)+1} of ${due.length}`:'');
  popup.querySelector('.garden-reminder-quick-actions').hidden=item.kind!=='task';
  $('#next-garden-reminder').hidden=due.length<2;
}
function currentGardenTaskReminder(now=new Date()){
  const popup=$('#garden-task-reminder');
  if(popup.hidden||popup.dataset.reminderKind!=='task')return null;
  return reminderTasks(now).find(item=>item.id===popup.dataset.taskId&&reminderDue(item,now)&&item.reminderPopupAt!==item.reminderAt);
}
function focusReminderControls(){
  ($('#garden-task-reminder').hidden?timerButton:$('#dismiss-garden-task-reminder')).focus({preventScroll:true});
}
function acknowledgeGardenTaskReminder(open){
  const popup=$('#garden-task-reminder');
  const item=!popup.hidden&&visibleGardenReminders(new Date()).find(reminder=>reminder.key===gardenReminderKey);
  if(!item)return;
  if(item.kind==='context'){
    const {record}=item;
    if(!removeContextReminder(record.id))return;
    if(open&&record.kind==='task-start')openTaskEditor(record.taskId,timerButton);
    if(open&&record.kind==='block-end'){
      const block=contextBlockEnd(state,record.booking);
      if(block)showScheduledBlock(block.destination);
    }
    renderGardenTaskReminder();
    if(!open)focusReminderControls();
    return;
  }
  if(item.kind==='task'){
    const task=currentGardenTaskReminder(),previous=task?.reminderPopupAt;
    if(!task)return;
    task.reminderPopupAt=task.reminderAt;
    if(!persist()){task.reminderPopupAt=previous;return;}
  }else if(!open){
    const before=state.gardenReminderDismissals;
    state.gardenReminderDismissals=[...before,item.key].slice(-200);
    if(!persist()){state.gardenReminderDismissals=before;return;}
  }
  if(open)openReminderDetails(item,timerButton);
  renderGardenTaskReminder();
  if(!open)focusReminderControls();
}
$('#open-garden-task-reminder').onclick=()=>acknowledgeGardenTaskReminder(true);
$('#dismiss-garden-task-reminder').onclick=()=>acknowledgeGardenTaskReminder(false);
$('#next-garden-reminder').onclick=()=>{
  const due=visibleGardenReminders(new Date());
  const next=due[(due.findIndex(item=>item.key===gardenReminderKey)+1)%due.length];
  if(!next)return;
  gardenReminderKey=next.key;
  renderGardenTaskReminder();
};
function focusTimerUsesTask(id,timer=state.timer){
  const last=timer.replay?.at(-1);
  return timer.mode==='focus'&&timer.id&&[timer.block?.taskId||last?.taskId||timer.taskSnapshot?.id,last?.pairedTask?.id].includes(id);
}
function snoozeGardenTaskReminder(tomorrow=false){
  const now=new Date(),task=currentGardenTaskReminder(now);
  if(!task)return;
  const next=tomorrow?shiftDay(now,1):new Date(+now+15*60000);
  if(tomorrow){
    const prior=new Date(task.reminderAt);
    next.setHours(prior.getHours(),prior.getMinutes(),0,0);
  }
  const finishUndo=captureTaskChange(task,['reminderAt','reminderShown','reminderPopupAt','reminderHold']);
  Object.assign(task,{reminderAt:+next,reminderShown:false,reminderPopupAt:null,reminderHold:task.reminderHold&&!focusTimerUsesTask(task.id)});
  const undo=finishUndo();
  if(!persist()){undo?.(state);return;}
  refreshTasks();focusReminderControls();
  confirmChange(tomorrow?`Reminder set for tomorrow at ${clockFormat.format(next)}.`:'Reminder snoozed for 15 minutes.',undo,`Snoozed reminder for ${task.text}`);
}
$('#snooze-garden-task-reminder').onclick=()=>snoozeGardenTaskReminder();
$('#tomorrow-garden-task-reminder').onclick=()=>snoozeGardenTaskReminder(true);
let reminderSlotRequest=null;
function reminderSlotTask(){
  const now=new Date();
  return reminderTasks(now).find(task=>task.id===reminderSlotRequest?.id&&
    task.reminderAt===reminderSlotRequest.at&&reminderDue(task,now)&&task.reminderPopupAt!==task.reminderAt);
}
$('#find-garden-reminder-slot').onclick=()=>{
  const task=currentGardenTaskReminder();
  if(!task)return;
  reminderSlotRequest={id:task.id,at:task.reminderAt};
  openPanel('reminder-slot',timerButton);
};
function reminderSlotChoices(task,minutes,now=new Date()){
  if(!task||!Number.isInteger(minutes)||minutes<1||minutes>1440)return '<p>Enter a duration between 1 and 1440 minutes.</p>';
  const choices=[],tasks=gardenTasks();
  for(let offset=0;offset<7&&choices.length<4;offset++){
    const date=shiftDay(now,offset),day=dayKey(date);
    const ranges=reminderBookingWindows(state,tasks,task,date,now);
    for(const range of ranges.filter(range=>range.end-range.start>=minutes).slice(0,2)){
      if(choices.length===4)break;
      const rounded=Math.ceil(range.start/5)*5;
      const start=rounded+minutes<=range.end?rounded:range.start;
      choices.push(`<li><button type="submit" value="${day}|${start}" aria-label="Book ${escape(shortScheduleDate(day))} at ${timeLabel(start)}">
        <span><strong>${escape(shortScheduleDate(day))}</strong><small>${timeLabel(start)} – ${timeLabel(start+minutes)}</small></span><span>Book</span></button></li>`);
    }
  }
  return choices.length?`<ul class="reminder-slot-choices">${choices.join('')}</ul>`:'<p>No openings fit this duration in the next seven days.</p>';
}
function reminderSlotMarkup(){
  const task=reminderSlotTask();
  if(!task)return header('TASK REMINDER','Reminder unavailable');
  const minutes=task.estimate||25;
  return `${header('FIND A SLOT',escape(task.text))}
    <form id="reminder-slot-form" class="workspace-editor-form">
      <label class="field-label">Block length (min)<input name="minutes" type="number" min="1" max="1440" step="1" value="${minutes}" required></label>
      <div id="reminder-slot-results" aria-live="polite">${reminderSlotChoices(task,minutes)}</div>
      <p class="event-error" role="alert" hidden></p>
    </form>`;
}
function saveReminderSlot(form,button){
  const task=reminderSlotTask(),parts=button?.value.split('|'),minutes=form.elements.minutes.valueAsNumber;
  if(!parts)return;
  const [day,minute]=parts,start=Number(minute),now=new Date();
  const fail=message=>{
    const error=form.querySelector('[role="alert"]');error.hidden=false;error.textContent=message;
    $('#reminder-slot-results').innerHTML=reminderSlotChoices(task,minutes,now);
  };
  if(!task)return fail('This reminder changed. Close and reopen it to review the task.');
  if(!validTemplateDay(day)||day<dayKey(now)||day>dayKey(shiftDay(now,6))||!Number.isInteger(start)||!Number.isInteger(minutes)||minutes<1||
      !reminderBookingWindows(state,gardenTasks(),task,new Date(day+'T12:00:00'),now).some(range=>range.start<=start&&start+minutes<=range.end)){
    return fail('That slot is no longer free. Choose another opening.');
  }
  const finishUndo=captureTaskChange(task,['date','time','occurrenceMinutes','blocks','reminderAt','reminderShown','reminderPopupAt','reminderHold']);
  let blockId=null;
  if(!repeats(task)&&!task.date&&!task.time&&!task.blocks?.length&&!focusTimerUsesTask(task.id)){
    scheduleTask(task,day,start);
    task.occurrenceMinutes={...task.occurrenceMinutes,[day]:minutes};
  }else{
    const block=addTaskBlock(task,day,timeValue(start),minutes);
    if(repeats(task))block.taskDay=day;
    blockId=block.id;
  }
  Object.assign(task,{reminderAt:null,reminderShown:false,reminderPopupAt:null,reminderHold:false});
  const undo=finishUndo();
  if(!persist()){undo?.(state);return fail('The block could not be saved.');}
  closePanel(false);refreshTasks();focusReminderControls();
  confirmChange(`Booked ${shortScheduleDate(day)} at ${timeLabel(start)}.`,undo,`Booked ${task.text}`,{taskId:task.id,blockId,date:day});
}
let contextReminderRetryAt=0;
function checkGardenContextReminders(now){
  if(+now<contextReminderRetryAt||!state.contextReminders.length)return;
  const ready=dueContextReminders(state,+now);
  if(!ready.length)return;
  const previous=state.contextReminders,byId=new Map(ready.map(item=>[item.id,item]));
  state.contextReminders=previous.map(item=>byId.get(item.id)||item);
  if(!persist()){state.contextReminders=previous;contextReminderRetryAt=+now+5000;return;}
  updateContextReminderList();
  for(const item of ready)notifyBrowser(contextReminderLabel(item),item.text,`garden-reminder:${item.id}`);
  if(workspace!=='focus'||activePanel){
    const message=ready.length===1?`${contextReminderLabel(ready[0])} · ${ready[0].text}`:`${ready.length} Garden reminders are ready.`;
    toast(message);announce(message);
  }
}

function contextReminderTarget(item){
  if(item.kind==='task-start')return state.tasks.find(task=>task.id===item.taskId)?.text||'Task unavailable';
  if(item.kind==='block-end'){
    const block=contextBlockEnd(state,item.booking);
    return block?`${block.title} · ${taskReminderTime(block.at)}`:'Calendar block unavailable';
  }
  return '';
}

function contextReminderList(){
  const rows=state.contextReminders;
  return rows.length?`<ul>${rows.map(item=>{
    const detail=item.firedAt?`${contextReminderLabel(item)} · Delivered ${taskReminderTime(item.firedAt)}`:
      [contextReminderKinds[item.kind].option,contextReminderTarget(item),
        item.backupAt?`Backup · ${taskReminderTime(item.backupAt)}`:''].filter(Boolean).join(' · ');
    return `<li><div><strong>${escape(item.text)}</strong><small>${escape(detail)}</small></div>
      <button type="button" class="text-button" data-remove-context-reminder="${escape(item.id)}" aria-label="${item.firedAt?'Dismiss':'Cancel'} reminder ${escape(item.text)}">${item.firedAt?'Dismiss':'Cancel'}</button></li>`;
  }).join('')}</ul>`:'<p class="workspace-empty">No Garden reminders set.</p>';
}

function updateContextReminderList(){
  const list=$('#context-reminder-list');
  if(!list)return;
  const focused=list.contains(document.activeElement)&&document.activeElement.dataset.removeContextReminder;
  list.innerHTML=contextReminderList();
  if(focused)list.querySelector(`[data-remove-context-reminder="${CSS.escape(focused)}"]`)?.focus({preventScroll:true});
}

function removeContextReminder(id){
  const previous=state.contextReminders;
  if(!previous.some(item=>item.id===id))return false;
  state.contextReminders=previous.filter(item=>item.id!==id);
  if(persist())return true;
  state.contextReminders=previous;return false;
}

function contextReminderBlocks(day,now){
  if(!validTemplateDay(day))return [];
  const events=visibleCalendarEvents(state.calendarEvents,state.calendars,state.hiddenCalendars);
  const blocks=calendarBlocks(gardenTasks(),new Date(day+'T12:00'),events),choices=new Map();
  for(const {task,event,blockId,occurrence} of blocks){
    const booking=task?{type:'task',id:task.id,occurrence,blockId:blockId||undefined}:
      {type:'event',id:event.id,occurrence:event.planOccurrenceDay||eventOccurrenceDay(event),
        seriesId:event.planSeriesId||(repeats(event)?event.id:undefined)};
    const target=contextBlockEnd(state,booking);
    if(target?.at>+now)choices.set(JSON.stringify(booking),target);
  }
  return [...choices].sort((a,b)=>a[1].at-b[1].at);
}

function contextReminderMarkup(){
  const today=dayKey(),tasks=gardenTasks().filter(task=>!task.done).sort((a,b)=>a.text.localeCompare(b.text));
  return `${header('GARDEN','Garden reminders')}
    <form id="context-reminder-form" class="context-reminder-form">
      <label class="event-field">Remind me to<input name="text" maxlength="240" required placeholder="Send the lab notes"></label>
      <label class="event-field">When<select name="kind">${Object.entries(contextReminderKinds).map(([kind,{option}])=>`<option value="${kind}">${option}</option>`).join('')}</select></label>
      <label class="event-field" data-context-task hidden>Task<select name="task" disabled><option value="">Choose a task</option>
        ${tasks.map(item=>`<option value="${escape(item.id)}">${escape(item.text)}</option>`).join('')}</select></label>
      <div data-context-block hidden>
        <label class="event-field">Calendar date<input name="day" type="date" min="${today}" value="${today}" disabled></label>
        <label class="event-field">Timed block<select name="booking" disabled></select></label>
      </div>
      <label class="context-backup-option"><input name="useBackup" type="checkbox" aria-controls="context-backup-fields"> Add a backup time</label>
      <div id="context-backup-fields" class="task-editor-grid" hidden>
        <label class="event-field">Backup date<input name="backupDay" type="date" min="${today}" value="${today}" disabled></label>
        <label class="event-field">Backup time<input name="backupTime" type="time" disabled></label>
        <p class="panel-subtle">Garden reminds you once, at whichever trigger comes first.</p>
      </div>
      <p class="event-error" role="alert" hidden></p>
      <div class="panel-actions"><button class="panel-primary" type="submit">Set reminder</button></div>
    </form><section class="context-reminder-list" aria-labelledby="context-reminder-heading">
      <h3 id="context-reminder-heading">Saved reminders</h3><div id="context-reminder-list">${contextReminderList()}</div></section>`;
}

function updateContextReminderFields(form){
  const {kind,task,day,booking,useBackup,backupDay,backupTime}=form.elements;
  const isTask=kind.value==='task-start',isBlock=kind.value==='block-end';
  form.querySelector('[data-context-task]').hidden=!isTask;
  form.querySelector('[data-context-block]').hidden=!isBlock;
  task.disabled=!isTask;task.required=isTask;
  day.disabled=!isBlock;day.required=isBlock;
  booking.disabled=!isBlock;booking.required=isBlock;
  form.querySelector('#context-backup-fields').hidden=!useBackup.checked;
  for(const field of [backupDay,backupTime]){
    field.disabled=!useBackup.checked;
    field.required=useBackup.checked;
  }
  backupDay.min=dayKey();
  if(isBlock){
    const selected=booking.value,choices=contextReminderBlocks(day.value,new Date());
    booking.innerHTML=`<option value="">${choices.length?'Choose a block':'No upcoming timed blocks on this date'}</option>`+
      choices.map(([key,item])=>`<option value="${escape(key)}">${escape(item.title)} · ends ${escape(taskReminderTime(item.at))}</option>`).join('');
    if(choices.some(([key])=>key===selected))booking.value=selected;
  }
  form.querySelector('[role="alert"]').hidden=true;
}

function saveContextReminder(form){
  const {kind,text,task,booking,day,useBackup,backupDay,backupTime}=form.elements,now=new Date();
  const fail=message=>{const error=form.querySelector('[role="alert"]');error.textContent=message;error.hidden=false;};
  if(state.contextReminders.length>=contextReminderLimit)return fail('Cancel or dismiss an existing reminder to make room.');
  if(kind.value==='task-start'&&!gardenTasks().some(item=>item.id===task.value&&!item.done))return fail('Choose a task that’s still open.');
  let block;
  if(kind.value==='block-end'){
    const choice=contextReminderBlocks(day.value,now).find(([key])=>key===booking.value);
    if(!choice)return fail('Choose a timed block that’s still on the calendar.');
    block=JSON.parse(choice[0]);
  }
  let backupAt;
  if(useBackup.checked){
    const date=new Date(`${backupDay.value}T${backupTime.value}`);
    if(!Number.isFinite(+date)||date<=now||dayKey(date)!==backupDay.value||
      timeValue(date.getHours()*60+date.getMinutes())!==backupTime.value)return fail('Choose a valid backup date and time in the future.');
    backupAt=+date;
  }
  const reminder=contextReminderRecord({id:crypto.randomUUID(),kind:kind.value,text:text.value,createdAt:+now,taskId:task.value,booking:block,backupAt});
  if(!reminder)return fail('Enter what you’d like Garden to remind you about.');
  const previous=state.contextReminders;
  state.contextReminders=[...previous,reminder];
  if(!persist()){state.contextReminders=previous;return fail('Could not save the reminder.');}
  form.reset();day.value=backupDay.value=dayKey(now);updateContextReminderFields(form);updateContextReminderList();
  text.focus({preventScroll:true});toast('Garden reminder set.');announce('Garden reminder set.');
}

function taskReminderList(now){
  const reminders=reminderTasks(now);
  const expired=gardenTasks().filter(task=>optionalCutoffPassed(task,dayKey(now)));
  const review=expired.length?`<section><h3>Optional cutoffs passed</h3><ul>${expired.map(task=>
    `<li><button type="button" data-edit-reminded-task="${escape(task.id)}"><strong>${escape(task.text)}</strong><small>Only if done by ${shortScheduleDate(task.optionalCutoff)}</small></button></li>`).join('')}</ul></section>`:'';
  const group=(heading,tasks)=>tasks.length?`<section><h3>${heading}</h3><ul>${tasks.map(task=>
    `<li><button type="button" data-edit-reminded-task="${escape(task.id)}"><strong>${escape(task.text)}</strong><small>${escape(taskReminderTime(task.reminderAt))}</small></button>
      <button type="button" class="text-button" data-clear-task-reminder="${escape(task.id)}" aria-label="Clear reminder for ${escape(task.text)}">Clear</button></li>`).join('')}</ul></section>`:'';
  return review+group('Ready to revisit',reminders.filter(task=>task.reminderAt<=+now))+
    group('Upcoming',reminders.filter(task=>task.reminderAt>+now))||
    '<p class="workspace-empty">No task reminders yet.</p>';
}
function taskRemindersMarkup(){
  const now=new Date();
  return `${header('PLANNER','Task reminders')}
    <p class="panel-subtle">Save a task in Inbox and choose when it should return to your focus queue.</p>
    <form id="task-reminder-form">
      <label>Task name<input name="title" maxlength="300" required></label>
      <div class="task-editor-grid">
        <label>Remind on<input name="date" type="date" min="${dayKey(now)}" value="${dayKey(shiftDay(now,1))}" required></label>
        <label>At<input name="time" type="time" value="09:00" required></label>
      </div>
      <p data-reminder-error class="event-error" role="alert" hidden></p>
      <button class="panel-primary" type="submit">Add reminder</button>
    </form>
    <div id="task-reminder-list">${taskReminderList(now)}</div>
    <footer class="task-reminder-footer">
      <button type="button" class="text-button" id="task-reminder-notifications" ${!notificationsSupported()||Notification.permission==='denied'?'disabled':''}>${taskReminderNotificationLabel()}</button>
      <small>Alerts run while Yin and Yang is open. Reminders missed while it’s closed appear when you reopen it.</small>
    </footer>`;
}
function saveTaskReminder(form){
  const {text,important,description}=taskTitleShorthand(form.elements.title.value);
  const reminderAt=+new Date(`${form.elements.date.value}T${form.elements.time.value}`);
  const fail=message=>{
    const error=form.querySelector('[data-reminder-error]');
    error.hidden=false;error.textContent=message;
  };
  if(!text)return fail('Enter a task name.');
  if(!Number.isFinite(reminderAt)||reminderAt<=Date.now())return fail('Choose a reminder time in the future.');
  if(!saveQuickTask({id:crypto.randomUUID(),text,description,priority:important,date:'',time:'',repeat:'none',
    done:false,reminderAt,reminderHold:true,reminderShown:false}))return fail('The reminder could not be saved.');
  refreshTasks();refreshPanel();
  $('#task-reminder-form [name="title"]')?.focus();
  toast(`Reminder set for ${taskReminderTime(reminderAt)}.`);
}
let subscriptionAlertMinute=null,subscriptionEditorId=null,subscriptionReviewId=null;
function checkSubscriptionAlerts(now=new Date()){
  const minute=Math.floor(+now/60000);
  if(subscriptionAlertMinute===minute)return;
  subscriptionAlertMinute=minute;
  const alerts=state.subscriptions.flatMap(item=>{
    const alert=subscriptionAlert(item,now);
    return alert?[{item,...alert}]:[];
  });
  if(!alerts.length)return;
  const previous=state.subscriptions,keys=new Map(alerts.map(({item,key})=>[item.id,key]));
  state.subscriptions=previous.map(item=>keys.has(item.id)?{...item,lastAlert:keys.get(item.id)}:item);
  if(!persist()){state.subscriptions=previous;return;}
  const message=({item,day,days})=>days?`${item.name} renews ${shortScheduleDate(day)}. Review cancellation in Calendar → Subscriptions.`:
    `${item.name} renews today. Open Calendar → Subscriptions to review it.`;
  const text=alerts.length===1?message(alerts[0]):`${alerts.length} subscription renewals need a look. Open Calendar → Subscriptions.`;
  toast(text);announce(text);
  for(const alert of alerts)notifyBrowser('Subscription reminder',message(alert),'subscription:'+alert.item.id+':'+alert.key);
}

function subscriptionRenewalsMarkup(date){
  const day=dayKey(date);
  const rows=state.subscriptions.filter(item=>nextSubscriptionRenewal(item,day)===day);
  if(!rows.length)return '';
  return `<div class="calendar-renewals" aria-label="Subscription renewals">${rows.map(item=>
    `<button type="button" data-open-subscription="${escape(item.id)}" aria-haspopup="dialog" title="Renewal · ${escape(item.name)}"><span aria-hidden="true">↻</span> ${escape(item.name)}<span class="sr-only"> renewal</span></button>`).join('')}</div>`;
}

function openSubscriptions(anchor,id=null){
  subscriptionReviewId=null;
  subscriptionEditorId=id;
  openPanel('subscriptions',anchor);
}
function reviewSubscription(anchor,id){
  if(!state.subscriptions.some(item=>item.id===id))return;
  subscriptionReviewId=id;subscriptionEditorId=null;
  openPanel('subscriptions',anchor);
}
function subscriptionCancelLink(item){
  return item?.link?`<a class="subscription-cancel-link" href="${escape(item.link)}" target="_blank" rel="noopener noreferrer">Open cancellation page ${icon('external')}</a>`:'';
}
function subscriptionsMarkup(){
  if(subscriptionReviewId!==null){
    const item=state.subscriptions.find(entry=>entry.id===subscriptionReviewId);
    if(!item)return header('SUBSCRIPTION RENEWAL','Subscription unavailable');
    const day=nextSubscriptionRenewal(item,dayKey());
    const when=item.canceledOn?`Canceled ${shortScheduleDate(item.canceledOn)}`:day?
      day===dayKey()?'Renews today':`Renews ${shortScheduleDate(day)}`:'Renewal date passed';
    return `${header('SUBSCRIPTION RENEWAL',escape(item.name))}
      <p><strong>${escape(when)}</strong> · ${subscriptionCycles[item.cycle]}</p>
      ${item.notes?`<p>${escape(item.notes)}</p>`:''}
      ${subscriptionCancelLink(item)}
      <div class="panel-actions"><button type="button" data-subscription-back>All subscriptions</button>
        <button type="button" data-edit-subscription="${escape(item.id)}">Edit subscription</button>
        ${item.canceledOn?'':`<button class="panel-primary" type="button" data-mark-subscription-canceled="${escape(item.id)}">Mark canceled</button>`}</div>`;
  }
  if(subscriptionEditorId!==null){
    const item=state.subscriptions.find(entry=>entry.id===subscriptionEditorId);
    const renewal=item?.renewal||dayKey(shiftDay(new Date(),7));
    return `${header('SUBSCRIPTIONS',item?'Edit subscription':'Track a subscription')}
      <form id="subscription-form" data-subscription-id="${escape(item?.id)}">
        <label class="event-field">Name<input name="name" maxlength="100" value="${escape(item?.name)}" required></label>
        <div class="event-date-grid">
          <label class="event-field">First or next renewal<input name="renewal" type="date" value="${renewal}" required></label>
          <label class="event-field">Repeats<select name="cycle">${Object.entries(subscriptionCycles).map(([key,label])=>
            `<option value="${key}" ${(item?.cycle||'monthly')===key?'selected':''}>${label}</option>`).join('')}</select></label>
          <label class="event-field">Days of notice<input name="alertDays" type="number" min="0" max="30" value="${item?.alertDays??7}" required></label>
          <label class="event-field">Alert time<input name="alertTime" type="time" value="${item?.alertTime||'09:00'}" required></label>
        </div>
        <p>Get a reminder before renewal and on renewal day. Set notice to 0 for the day-of alert only.</p>
        <label class="event-field">Cancellation link<input name="link" type="url" maxlength="2048" value="${escape(item?.link)}" placeholder="https://…"></label>
        ${subscriptionCancelLink(item)}
        <label class="event-field">Notes<textarea name="notes" rows="2" maxlength="1000" placeholder="e.g. Cancel before midnight the day before">${escape(item?.notes)}</textarea></label>
        <p class="event-error" data-subscription-error role="alert" hidden></p>
        <div class="panel-actions"><button type="button" data-subscription-back>Back to subscriptions</button><button class="panel-primary" type="submit">Save subscription</button></div>
      </form>`;
  }
  const rows=subscriptionRows(state.subscriptions);
  const enabled=state.notifications&&notificationsSupported()&&Notification.permission==='granted';
  const ago=days=>days===0?'Renews today':days===1?'Renews tomorrow':`Renews in ${days} days`;
  return `${header('CALENDAR','Subscriptions')}
    <div class="subscription-tools">
      <button type="button" class="panel-primary" data-edit-subscription="">Track subscription</button>
      <button type="button" class="text-button" id="subscription-notifications" ${!notificationsSupported()||Notification.permission==='denied'?'disabled':''}>${enabled?'Turn off browser notifications':'Enable browser notifications'}</button>
    </div>
    <p class="subscription-notification-status">${notificationStatus()} Alerts need the app to be open.</p>
    ${rows.length?`<ul class="subscription-list">${rows.map(({item,day,days,soon})=>`<li data-renewing-soon="${soon}">
      <div><button type="button" class="subscription-name" data-edit-subscription="${escape(item.id)}">${escape(item.name)}</button>
      <small>${item.canceledOn?`Canceled ${escape(shortScheduleDate(item.canceledOn))}`:day?`${escape(ago(days))} · ${escape(shortScheduleDate(day))} · ${subscriptionCycles[item.cycle]}`:
        `Renewal date passed · ${escape(shortScheduleDate(item.renewal))}`}</small></div>
      ${item.notes?`<p>${escape(item.notes)}</p>`:''}
      <div class="subscription-row-actions">${subscriptionCancelLink(item)}
      ${item.canceledOn?'':`<button class="text-button" type="button" data-mark-subscription-canceled="${escape(item.id)}">Mark canceled</button>`}</div>
    </li>`).join('')}</ul>`:'<p class="workspace-empty">Add a subscription to see its renewal date and set a reminder to cancel.</p>'}`;
}

function refreshSubscriptions(focusSelector){
  if(inSchedule())renderCalendar();
  if(activePanel==='subscriptions'){
    refreshPanel();
    visiblePanel()?.querySelector(focusSelector)?.focus({preventScroll:true});
  }
}
function saveSubscription(form){
  const values=Object.fromEntries(new FormData(form)),id=form.dataset.subscriptionId;
  const previous=state.subscriptions,original=previous.find(item=>item.id===id);
  const report=message=>{const error=form.querySelector('[data-subscription-error]');error.textContent=message;error.hidden=false;};
  if(id&&!original){report('This subscription is no longer available.');return;}
  if(values.link.trim()&&!subscriptionLink(values.link)){report('Enter an HTTPS cancellation link.');return;}
  const [item]=loadSubscriptions([{...original,...values,id:id||crypto.randomUUID(),alertDays:Number(values.alertDays)}]);
  if(!item){report('Enter a name and a valid renewal date.');return;}
  if(original&&['renewal','cycle','alertDays','alertTime'].some(key=>item[key]!==original[key]))item.lastAlert='';
  state.subscriptions=original?previous.map(entry=>entry===original?item:entry):[...previous,item];
  if(!persist()){state.subscriptions=previous;report('Could not save the subscription.');return;}
  subscriptionEditorId=null;
  refreshSubscriptions(`[data-edit-subscription="${CSS.escape(item.id)}"]`);
  announce('Subscription saved.');
  subscriptionAlertMinute=null;
  checkSubscriptionAlerts();
}
function markSubscriptionCanceled(id){
  const previous=state.subscriptions,original=previous.find(item=>item.id===id&&!item.canceledOn);
  if(!original)return;
  const canceledOn=dayKey();
  state.subscriptions=previous.map(item=>item===original?{...item,canceledOn}:item);
  if(!persist()){state.subscriptions=previous;return;}
  refreshSubscriptions(`[data-edit-subscription="${CSS.escape(id)}"]`);
  confirmChange('Marked canceled. Future renewal alerts stopped.',latest=>{
    const item=latest.subscriptions.find(entry=>entry.id===id);
    if(item?.canceledOn!==canceledOn)return false;
    item.canceledOn='';return true;
  },`Marked ${original.name} canceled`);
}

let waitingReplyTaskId=null;
function openWaitingReply(id,anchor){
  if(!gardenTasks().some(task=>task.id===id&&!task.done&&task.waitingFor))return;
  waitingReplyTaskId=id;
  openPanel('waiting-reply',anchor);
}
const waitingReplySignature=({subject,followUp})=>JSON.stringify([subject,followUp]);
function waitingReplyMarkup(){
  const task=gardenTasks().find(item=>item.id===waitingReplyTaskId&&item.waitingFor&&!item.done);
  if(!task)return header('FOLLOW-UP','Task unavailable');
  const waiting=task.waitingFor;
  return `${header('FOLLOW-UP',`Record reply · ${escape(task.text)}`)}
    <p>Waiting for ${escape(waiting.subject)}${waiting.followUp?` · ${escape(shortScheduleDate(waiting.followUp))}`:''}</p>
    <form id="waiting-reply-form" class="workspace-editor-form" data-waiting-signature="${escape(waitingReplySignature(waiting))}">
      <label class="event-field">Reply<textarea name="reply" maxlength="1000" required rows="3"></textarea></label>
      <label><input name="clear" type="checkbox" checked> Clear the waiting hold</label>
      <label class="event-field" data-reply-follow-up hidden>Next follow-up <input name="followUp" type="date" min="${dayKey(shiftDay(new Date(),1))}" disabled></label>
      <p class="event-error" role="alert" hidden></p>
      <div class="panel-actions"><button type="submit" class="panel-primary">Save reply</button></div>
    </form>`;
}
function saveWaitingReply(form){
  const fail=message=>{const error=form.querySelector('[role="alert"]');error.textContent=message;error.hidden=false;};
  const task=gardenTasks().find(item=>item.id===waitingReplyTaskId&&item.waitingFor&&!item.done);
  if(!task||waitingReplySignature(task.waitingFor)!==form.dataset.waitingSignature)
    return fail('This follow-up changed. Reopen it to review the latest details.');
  const {reply,clear,followUp}=form.elements;
  if(!reply.value.trim())return fail('Enter the reply you want to record.');
  const next=clear.checked?'':followUp.value,today=dayKey();
  if(next&&next<=today)return fail('Choose a future follow-up date.');
  const undo=recordWaitingReply(task,reply.value,{clear:clear.checked,followUp:next,today,at:Date.now(),id:crypto.randomUUID()},persist);
  if(!undo)return fail('Could not save the reply.');
  const message=clear.checked?'Reply saved. Waiting hold cleared.':next?`Reply saved. Follow up ${shortScheduleDate(next)}.`:'Reply saved. Task stays on hold.';
  closePanel();refreshTasks();confirmChange(message,undo,`Recorded a reply for ${task.text}`);
}
function action(fn){checkCompletion();fn();persist();render();wake();if(activePanel==='pagoda')refreshPanel();}
function runPromptTimer(command,ms=0,taskId,pauseReason='',reviewed=false){
  const timed=ms>0;
  checkCompletion();
  const timer=state.timer;
  const now=new Date(),task=taskId&&gardenFocusQueue(now).find(item=>item.id===taskId);
  if(pauseReason){
    if(pauseReason.length>240)return 'Use a pause reason of 240 characters or fewer.';
    if(timer.mode!=='focus')return 'Pause reasons are saved on focus sessions.';
    if(timer.status==='paused'){
      const pause=currentFocusPause(timer);
      if(!pause)return 'There’s no recorded pause to annotate.';
      return savePauseNote(pause,pauseReason)?'Pause reason saved to the session replay.':'Could not save the pause reason on this device.';
    }
  }
  if(taskId&&!task)return 'That task is no longer ready. Run focus again to see the available matches.';
  const kind=mode=>mode==='focus'?'Focus':'Rest';
  if(command==='status'){
    if(timer.status==='overtime')return `Focus overtime · +${formatDuration(overtimeElapsed(timer))}`;
    return `${kind(timer.mode)} · ${timer.status==='idle'?'ready':timer.status} · ${formatDuration(remaining(state))}`;
  }
  const hasTaskPlan=timer.taskPlan&&(!task||timer.taskPlan.stage!=='first');
  if(timed&&(timer.status!=='idle'||timer.id||timer.block||timer.sequence||hasTaskPlan||timer.taskBreak||timer.mistakeId)){
    return 'Finish the current session or plan in Garden before starting a different countdown.';
  }
  if(command==='pause'&&timer.status!=='running')return 'There’s no running countdown to pause.';
  if(command==='start'&&timer.status==='running')return 'The countdown is already running.';
  if(timer.status==='overtime')return 'Finish overtime in Garden before starting another countdown.';
  const focusTarget=task||focusedTask(now);
  if(!reviewed&&focusTarget&&!timer.id&&(command==='focus'||command==='start'&&timer.mode==='focus')&&
      reviewFocusDisplacement(focusTarget,document.activeElement,()=>toast(runPromptTimer(command,ms,taskId,pauseReason,true)))){
    return 'Review how to handle the booked focus block.';
  }
  const {activeTask,activeTaskDay,activeBundle}=state;
  const previous={activeTask,activeTaskDay,activeBundle,timer:structuredClone(timer)};
  if(timed){
    const mode=command==='focus'?'focus':'break';
    const goal=timer.goal&&mode===timer.mode&&(!task||focusedTask(now)?.id===task.id)?timer.goal:'';
    if(task){
      state.activeTask=task.id;state.activeTaskDay=dayKey(now);
      pauseBundleForTask(task.id);
    }
    if(task&&ms>=60000)startTaskTiming(state,task.id,ms/60000);
    else{
      reset(state,mode);
      state.timer.total=state.timer.remaining=ms;
    }
    if(goal)state.timer.goal=goal;
  }
  if(pauseReason&&!timer.replay?.length)addReplayEvent(timer,'start',timer.startedAt);
  toggleFocusTimer(task||focusedTask(now),+now);
  if(state.timer.status!==(command==='pause'?'paused':'running')){
    Object.assign(state,previous);
    return 'Choose a ready task for the current bundle in Garden before starting.';
  }
  if(pauseReason){
    const replay=editFocusPause(state.timer,currentFocusPause(state.timer),pauseReason);
    if(!replay){
      Object.assign(state,previous);
      return 'Could not record the pause reason.';
    }
    state.timer.replay=replay;
  }
  if(!persist()){
    Object.assign(state,previous);
    return 'Could not save the timer change.';
  }
  render();wake();
  if(task){
    const split=ms>3600000?` · first focus phase of ${formatDuration(ms)} planned work`:'';
    return `Focus started for ${task.text} · ${formatDuration(state.timer.total)}${split}`;
  }
  return `${kind(state.timer.mode)} ${command==='pause'?'paused':'started'} · ${formatDuration(remaining(state))}${pauseReason?'\nPause reason saved to the session replay.':''}`;
}
function toggleFocusTimer(task,now=Date.now()){
  const batchId=runningBatchId(),overtime=finishOvertime(state,now);
  if(overtime){
    if(!offerBatchRebooking(overtime,batchId))offerSessionOutput(overtime);
    nextPenguinThought();
    resumeTaskId=task?.id||null;
    planner.refreshReporting();
    toast('Overtime recorded. Your break is ready.');
    return;
  }
  const freshFocus=!state.timer.id&&state.timer.mode==='focus';
  const bundle=freshFocus&&!task?activeBundleStatus(new Date(now)):null;
  if(bundle?.next&&!bundle.run.paused)return;
  replayTaskSwitch(state.timer,task,now);
  startPause(state,now,task?.id||null);
  if(!freshFocus||!task)return;
  const latest=state.history.findLast(session=>session.mode==='focus'&&session.focusMs>0);
  const previous=latest?.replay?.some(event=>event.action==='switch')?null:latest;
  const booking=calendarFocusBooking(task,now,previous);
  if(booking){
    const {occurrence,blockId,taskDay}=booking;
    state.timer.calendarBlock={occurrence,blockId,taskDay};
  }
}
function runGardenTimer(){action(()=>{
  const overtime=state.timer.status==='overtime';
  toggleFocusTimer(focusedTask());
  announce(overtime?'Overtime recorded.':state.timer.status==='running'?`${state.timer.mode} timer started.`:'Timer paused.');
});}
timerButton.onclick=()=>{
  checkCompletion();
  const task=focusedTask(),timer=state.timer;
  if(task&&!timer.id&&!timer.block&&!timer.sequence&&timer.mode==='focus'&&
      reviewFocusDisplacement(task,timerButton,runGardenTimer))return;
  runGardenTimer();
};
$('#focus-subtasks').onclick=()=>openPanel('focus-subtasks',$('#focus-subtasks'));
$('#focus-first-step').onclick=()=>{
  const button=$('#focus-first-step'),task=focusedTask();
  if(currentSetupStep(task))openPanel('focus-subtasks',button);
  else if(canStartSetup(task))openPanel('focus-first-step',button);
};
$('#focus-overtime').onclick=()=>action(()=>{
  state.focusOvertime=!state.focusOvertime;
  announce(state.focusOvertime?'Overtime enabled.':'Overtime off.');
});
$('#reset-timer').onclick=()=>action(()=>{
  if(state.timer.id){
    const session=record(state,'skipped');
    toast(session?.outcome==='completed'?'Overtime saved. Timer reset.':'Timer reset. The unfinished session was marked skipped.');
  }
  const {sequence,goal,taskPlan,taskBreak,total,baseTotal}=state.timer;
  if(sequence)loadRoutinePhase(state,sequence,sequence.index);
  else if(taskPlan)resetTaskTiming(state,taskPlan);
  else if(taskBreak)taskFinishBreak(state,(baseTotal||total)/12000);
  else reset(state);
  if(goal)state.timer.goal=goal;
});
$('#skip-timer').onclick=()=>{
  if(state.timer.mode==='break'&&state.timer.id){endEarlyBreak();return;}
  action(()=>{
    const batchId=runningBatchId(),skipped=skipPhase(state);
    offerBatchRebooking(skipped,batchId);
    toast(skipped?.outcome==='completed'?'Overtime recorded.':skipped?'Session skipped. It won’t count as completed.':`${state.timer.mode==='focus'?'Focus':'Rest'} timer ready.`);
  });
};
document.querySelectorAll('[data-mode]').forEach(el=>el.onclick=()=>{if(el.dataset.mode===state.timer.mode)return;action(()=>{if(state.timer.id){const session=record(state,'skipped');toast(session?.outcome==='completed'?'Overtime recorded.':'Unfinished session marked skipped.');}reset(state,el.dataset.mode);});});
currentTaskButton.onclick=()=>{
  if(activePanel==='focus-task'){closePanel();return;}
  openPanel('focus-task',currentTaskButton);
};
$('#remove-focus-pair').onclick=()=>{
  if(saveFocusPair(null))currentTaskButton.focus({preventScroll:true});
};
finishTaskButton.onclick=()=>{
  const current=state.timer.replay?.at(-1);
  if(current?.pairedTask)finishOnePairedTask(current.taskId,finishTaskButton);
  else openPanel('finish-task',finishTaskButton);
};
finishPairButton.onclick=()=>finishOnePairedTask(state.timer.replay?.at(-1)?.pairedTask?.id,finishPairButton);
for(const button of [currentPairHandoff,secondPairHandoff]){
  button.onclick=()=>openPanel('resume',button);
}
$('#focus-goal').onclick=()=>openPanel('focus-goal',$('#focus-goal'));
$('#quick-task-capture').onclick=event=>openPanel('quick-task',event.currentTarget);
$('#open-focus-setups').onclick=event=>openPanel('focus-setups',event.currentTarget);
$('#open-incomplete-focus').onclick=event=>openPanel('incomplete-focus',event.currentTarget);
$('#wrap-save-next').onclick=event=>{
  if(focusedTask())openPanel('resume',event.currentTarget);
};
$('#choose-first-task-pin').onclick=()=>{
  const task=pinnedFirstTask();
  if(!task||state.timer.id||state.timer.block||state.timer.sequence||!saveTaskSelection(task))return;
  refreshTasks();timerButton.focus({preventScroll:true});
};
$('#choose-first-task-fallback').onclick=()=>{
  const now=new Date(),main=pinnedFirstTask(now),fallback=main&&pinnedMorningFallback(main,now);
  if(!fallback?.fallbackFits||state.timer.id||state.timer.block||state.timer.sequence||!saveTaskSelection(fallback.task,fallback.minutes))return;
  refreshTasks();timerButton.focus({preventScroll:true});
};
$('#extend-running-block').onclick=event=>{
  checkCompletion();
  extensionPreview=planRunningBlockExtension(state,blockExtensionMinutes);
  openPanel('calendar-extension',event.currentTarget);
};
$('#finish-retry').onclick=finishMistakeFocus;
$('#review-retry').onclick=()=>openPanel('mistake-retry',$('#review-retry'));
$('#break-ideas').onclick=()=>{
  breakIdeaIndex=0;
  openPanel('break-ideas',$('#break-ideas'));
};
$('#review-focus').onclick=()=>openPanel('focus-review',$('#review-focus'));
$('#fit-task').onclick=()=>openPanel('fit-task',$('#fit-task'));
$('#fit-before-class').onclick=()=>openPanel('fit-before-class',$('#fit-before-class'));
$('#brief-current-action').onclick=()=>{
  checkCompletion();
  const clock=new Date(),task=focusedTask(clock);
  if(!task||state.timer.mistakeId||state.timer.status==='overtime')return;
  const moveFocus=document.activeElement===$('#brief-current-action');
  if(state.timer.mode==='focus')timerButton.click();
  else if(!classFitLocked())startFittedFocus(task,taskFocusMinutes(task,+clock),clock);
  if(moveFocus&&$('#brief-current-action').hidden)timerButton.focus({preventScroll:true});
};
$('#brief-open-calendar').onclick=()=>{
  const next=commitmentPreview?.next;
  if(!next)return;
  showScheduledBlock(next.event?{eventId:next.event.id,date:eventOccurrenceDay(next.event)}:
    {taskId:next.taskId,blockId:next.blockId,date:next.occurrence});
};
$('#brief-start-fit').onclick=()=>{
  const button=$('#brief-start-fit'),id=button.dataset.task;
  if(!id){openPanel('fit-task',button);return;}
  checkCompletion();
  if(classFitLocked())return;
  const clock=new Date(),next=nextGardenCommitment(clock,gardenTasks());
  const fit=briefBestFit(briefFocusWindow(next,clock),reviewDayCapacity(state,gardenTasks(),clock),clock);
  if(fit?.task.id!==id){
    commitmentPreview=null;render();toast('The available time changed. Review the Garden brief again.');return;
  }
  startFittedFocus(fit.task,fit.minutes,clock);
};
document.querySelectorAll('[data-brief-capacity]').forEach(button=>{
  button.onclick=()=>setDayCapacity(button.dataset.briefCapacity);
});
$('#brief-capacity-review').onclick=()=>{
  visitWorkspace('planner');
  $('[data-planner-view="workload"]')?.click();
};
let editingPause;
$('#focus-pause-note').onclick=()=>{
  editingPause=currentFocusPause(state.timer);
  if(editingPause)openPanel('focus-pause-note',$('#focus-pause-note'));
};
function savePauseNote(pause,text){
  const timer=state.timer,replay=editFocusPause(timer,pause,text);
  if(!replay)return false;
  const previous=timer.replay;
  timer.replay=replay;
  if(!persist()){timer.replay=previous;return false;}
  render();return true;
}
$('#end-routine').onclick=()=>action(()=>{
  if(!state.timer.sequence)return;
  record(state,'skipped');
  reset(state,'focus');
  timerButton.focus({preventScroll:true});announce('Routine ended.');
});
$('#sidebar-add-task').onclick=()=>openTaskEditor(null,$('#sidebar-add-task'));
$('#sidebar-calendar').onclick=()=>toggleCalendar($('#sidebar-calendar'));
$('#sidebar-capture').onclick=()=>openPanel('capture',$('#sidebar-capture'));
miniCalendar.addEventListener('click',event=>{
  const shift=event.target.closest('[data-agenda-shift]');
  if(shift){const delta=Number(shift.dataset.agendaShift);agendaOffset=delta?agendaOffset+delta:0;renderAgenda();return;}
  const block=event.target.closest('.calendar-block');
  if(block)openCalendarBlock(block);
});
$('#close-calendar').onclick=()=>closeCalendar(true);
$('#calendar-theme').onchange=event=>{
  const previous=state.calendarTheme;
  state.calendarTheme=calendarTheme(event.target.value);
  if(!persist()){state.calendarTheme=previous;event.target.value=previous;}
  render();
};
$('#planner-appearance').onclick=()=>openPanel('appearance',$('#planner-appearance'));
$('#resume-task').onclick=()=>openPanel('resume',$('#resume-task'));
pickupButton.onclick=()=>pickupPanel.hidden?openPickup(pickupTask()):closePickup(true);
coursesButton.onclick=()=>{checkCompletion();openPanel('course-sessions',coursesButton);};
$('#close-focus-pick-up').onclick=()=>closePickup(true);
$('#deskscape-edit-task').onclick=event=>{
  const id=pickupPanel.dataset.taskId;
  if(id)openTaskEditor(id,event.currentTarget);
};
$('#deskscape-checklist').addEventListener('change',event=>updateFocusSubtask(event.target));
$('#focus-bundle').onclick=()=>openPanel('focus-bundle',$('#focus-bundle'));
$('#focus-project-context').onclick=()=>openPanel('project-context',$('#focus-project-context'));
taskBoardToggle.onclick=()=>{
  const previous=state.settings.taskBoardCollapsed;
  state.settings.taskBoardCollapsed=!previous;
  if(!persist()){state.settings.taskBoardCollapsed=previous;return;}
  syncTaskBoard();
  taskSidebar.scrollTop=0;
};
$('#close-task-sidebar').onclick=()=>{setTaskSidebar(false);taskToggle.focus();};
document.querySelectorAll('[data-panel]').forEach(el=>el.onclick=()=>{
  if(el.id==='garden-today'){openToday(el);return;}
  if(el===taskToggle){
    if(!desktopTasks.matches&&inSchedule()){closeCalendar();setTaskSidebar(true);taskToggle.focus();}
    else setTaskSidebar(taskSidebar.hidden);
    return;
  }
  if(el.id==='garden-tools'){gardenToolQuery='';lastGardenTool='';}
  if(activePanel===el.dataset.panel&&lastAnchor===el)closePanel();else openPanel(el.dataset.panel,el);
});
$('#workspace-today').onclick=event=>openToday(event.currentTarget);
function syncFocusMode(){
  const enabled=state.focusMode;
  if(app.classList.contains('focus-view')===enabled)return;
  if(enabled){
    if(hasUnsavedTaskEdits())return;
    if(renderedTaskDay){
      sidebarBeforeFocus=inSchedule()?reopenTasksAfterCalendar:workspace==='crochet'?desktopTasks.matches:!taskSidebar.hidden;
    }
    closePanel(false);
    closeTaskMenu(false);
    if(inSchedule())closeCalendar();
    showWorkspace('focus');
    setTaskSidebar(false);
  }
  app.classList.toggle('focus-view',enabled);
  if(!enabled)setTaskSidebar(sidebarBeforeFocus);
  focusModeButton.setAttribute('aria-pressed',String(enabled));
  $('#focus-mode-label').textContent=enabled?'Exit focus':'Focus mode';
  focusModeButton.title=enabled?'Exit focus mode (Esc)':'Hide tasks, the planner, and garden tools';
  if(!document.activeElement.getClientRects().length)focusModeButton.focus({preventScroll:true});
}
function toggleFocusMode(){
  if(confirmTaskEditorLeave(false,toggleFocusMode))return;
  if(activePanel==='garden-studio'&&closePanel(false)===false)return;
  state.focusMode=!state.focusMode;
  persist();render();wake();
  announce(state.focusMode?'Focus mode on. Press Escape to return to the garden.':'Focus mode off.');
}
focusModeButton.onclick=toggleFocusMode;
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else toast('Use your browser’s fullscreen option to fill the screen.');}catch{toast('Fullscreen is unavailable here. Open in your browser and use F11.');}}
$('#fullscreen').onclick=fullscreen;
document.addEventListener('fullscreenchange',()=>{const full=!!document.fullscreenElement;$('#fullscreen').innerHTML=icon(full?'collapse':'expand');$('#fullscreen').setAttribute('aria-label',full?'Exit fullscreen':'Enter fullscreen');$('#fullscreen').title=full?'Exit fullscreen':'Enter fullscreen';});

function wake(){
  clearTimeout(idleTimeout);
  app.classList.remove('is-idle');
  if(state.focusMode&&['running','overtime'].includes(state.timer.status)&&!activePanel)idleTimeout=setTimeout(()=>app.classList.add('is-idle'),4000);
}
for(const event of ['pointermove','pointerdown','keydown','focusin'])document.addEventListener(event,wake,{passive:true});
document.addEventListener('pointermove',event=>{
  capturePointer={x:event.clientX,y:event.clientY,screenX:event.screenX,screenY:event.screenY};
},{passive:true});
function header(eyebrow,title,actions=''){return `<div class="panel-header"><div><span class="eyebrow">${eyebrow}</span><h2 id="panel-title">${title}</h2></div>${actions}<button class="icon-button close-panel" aria-label="Close panel">${icon('close')}</button></div>`;}
function landmarkAnchor(index){
  return $(`[data-garden-landmark="${index}"]:not([hidden]),[data-member-stars~="${index}"]:not([hidden])`)||$('[data-panel="progress"]');
}
function openGardenLandmark(index){
  const item=state.gardenGrowth[index];
  if(!item)return;
  if(snapshotThrough&&item.day>snapshotThrough)setGardenSnapshot('');
  openPanel('garden-landmark',landmarkAnchor(index),index);
}
const landmarkDate=day=>new Date(`${day}T12:00:00`).toLocaleDateString([],{dateStyle:'medium'});
function updateGardenSnapshotLabel(){
  const layout=viewedGardenLayout(),visible=Boolean(snapshotThrough||layout||gardenDuskPreview);
  $('#garden-snapshot').hidden=!visible;
  const label=layout
    ?layout.name+(snapshotThrough?` · Through ${landmarkDate(snapshotThrough)}`:'')
    :snapshotThrough?`Garden on ${landmarkDate(snapshotThrough)}`:'';
  $('#garden-snapshot-date').textContent=[label,gardenDuskPreview?'Dusk preview':''].filter(Boolean).join(' · ');
  $('#garden-snapshot-close').textContent=gardenDuskPreview?'End dusk preview':'Return to today';
  return visible;
}
function setGardenSnapshot(through,layoutId=''){
  snapshotThrough=through;snapshotLayoutId=layoutId;
  renderedGardenGrowth=null;
  render();
  const visible=updateGardenSnapshotLabel();
  closePanel(false);
  (visible?$('#garden-snapshot-close'):$('[data-panel="progress"]')).focus({preventScroll:true});
  announce(visible?$('#garden-snapshot-date').textContent:'Showing today’s Garden.');
}
function openGardenStudio(){
  if(state.focusMode)toggleFocusMode();
  visitWorkspace('focus');
  openPanel('garden-studio',$('#edit-current-landscape'));
}
function saveStudioLayouts(layouts,applied,assignments=state.gardenActivityLayouts,arrangements=state.gardenArrangements){
  const {gardenLayouts,gardenDesign,appearance,gardenSchedule,gardenActivityLayouts,gardenArrangements}=state;
  state.gardenLayouts=layouts;
  state.gardenArrangements=arrangements;
  state.gardenActivityLayouts=loadGardenActivityLayouts(assignments,layouts);
  if(applied){
    state.gardenDesign=applied.design;
    state.appearance=loadAppearance(applied.appearance);
    state.gardenSchedule={...gardenSchedule,enabled:false};
  }
  if(!persist()){Object.assign(state,{gardenLayouts,gardenDesign,appearance,gardenSchedule,gardenActivityLayouts,gardenArrangements});return false;}
  if(applied){
    snapshotThrough='';snapshotLayoutId='';
    renderedGardenGrowth=null;
    updateGardenSnapshotLabel();
  }
  render();
  return true;
}
function openGardenCourse(id,anchor){
  selectedCourse=id;
  openPanel('garden-course',anchor?.isConnected?anchor:$('[data-panel="progress"]'));
}
function gardenCourseMarkup(){
  const course=gardenCourses(state.gardenGrowth,state.projects).find(item=>item.id===selectedCourse);
  if(!course)return header('CONSTELLATION','Course unavailable');
  const stars=course.stars.filter(({item})=>!snapshotThrough||item.day<=snapshotThrough);
  return `${header('COURSE CONSTELLATION',escape(course.name))}
    <ol class="garden-growth-history">${stars.map(({item,index})=>`<li><button type="button" data-history-landmark="${index}" aria-haspopup="dialog">
      <span class="field-sketch">${gardenFieldSketch('test')}</span><span><strong>${escape(item.title)}</strong>
      ${item.result?`<small>${escape(item.result)}</small>`:''}</span><time datetime="${item.day}">${landmarkDate(item.day)}</time></button></li>`).join('')}</ol>
    <button type="button" class="text-button" data-garden-history-open>Garden Field Guide</button>`;
}
function hasHandoff(task){return Boolean(task?.resumeNote||task?.resumeLocation||task?.resumeResource||nextFocusSubtask(task));}
function handoffDetails(task,showLabels=false){
  const resource=handoffLink(task.resumeResource),next=nextFocusSubtask(task);
  const source=sessionHandoff(task)?.resumeJournal;
  return `${task.resumeLocation?`<p>${showLabels?'<span class="handoff-field-label">Where you stopped</span>':''}<strong>${escape(task.resumeLocation)}</strong></p>`:''}
    ${task.resumeNote?`<p class="handoff-note">${showLabels?'<span class="handoff-field-label">Next step</span>':''}${escape(task.resumeNote)}</p>`:''}
    ${next?`<p class="handoff-note">Next unfinished subtask · ${escape(next.text)}</p>`:''}
    ${resource?`<a class="handoff-resource" href="${escape(resource)}" target="_blank" rel="noopener noreferrer">Open resource ${icon('external')}</a>`:''}
    ${source?journalPassageLink(source):''}`;
}
function handoffFields(task){
  return `<label class="field-label" for="handoff-location">Where you stopped</label>
    <input id="handoff-location" name="resumeLocation" maxlength="240" value="${escape(task.resumeLocation)}" placeholder="Problem 8, page 42, or chapter3.md">
    <label class="field-label" for="handoff-resource">Resource link <span>(optional)</span></label>
    <input id="handoff-resource" name="resumeResource" type="url" maxlength="2000" value="${escape(task.resumeResource)}" placeholder="https://…">`;
}
function stoppingPointField(task,{named=false}={}){
  return `<label class="session-stop-field"><span>Where you stopped${named?` on ${escape(task.text)}`:''} <small>Optional</small></span>
    <input name="stopLocation" maxlength="240" placeholder="Page 42, problem 8, or chapter3.md"></label>`;
}
function stageStoppingPoint({task,location,sessionId}={}){
  const next=String(location??'').trim().slice(0,240);
  if(task&&next)return stageTaskHandoff(task,{resumeLocation:next},sessionId);
}
function readHandoff(form){
  const fields=form.elements;
  const resource=handoffLink(fields.resumeResource.value);
  fields.resumeResource.setCustomValidity(fields.resumeResource.value.trim()&&!resource?'Enter an http or https link.':'');
  if(!fields.resumeResource.reportValidity())return null;
  return {resumeNote:fields.resumeNote.value.trim(),resumeLocation:fields.resumeLocation.value.trim(),resumeResource:resource};
}
function currentHandoffSession(taskId){
  const timer=state.timer;
  return timer.mode==='focus'&&timer.id&&focusedTask()?.id===taskId?timer.id:'';
}
function handoffEditorSession(taskId){
  const timer=state.timer;
  return currentHandoffSession(taskId)||(timer.mode==='focus'&&timer.replay?.at(-1)?.pairedTask?.id===taskId?timer.id:'');
}
function stageTaskHandoff(task,handoff,sessionId){
  const previous=Object.fromEntries(Object.keys(handoff).map(key=>[key,task[key]]));
  const {timer,history}=state;
  Object.assign(task,handoff);
  const nextHandoff=sessionHandoff(task);
  if(sessionId&&timer.mode==='focus'&&sessionId===timer.id&&(handoffEditorSession(task.id)||
    timer.replay?.some(event=>event.taskId===task.id||event.pairedTask?.id===task.id))){
    const context=timer.courseContext;
    const usesContext=context?.taskId===task.id;
    const sessionPoint=usesContext?sessionHandoff({...context.handoff,...handoff}):nextHandoff;
    state.timer={...timer,...saveSessionHandoff(timer,task,sessionPoint)};
    if(usesContext)state.timer.courseContext={...context,handoff:sessionPoint};
  }
  else if(sessionId&&history.some(item=>item.id===sessionId&&item.mode==='focus')){
    state.history=history.map(item=>item.id===sessionId?{...item,...saveSessionHandoff(item,task,nextHandoff)}:item);
  }
  return ()=>{Object.assign(task,previous);Object.assign(state,{timer,history});};
}
function saveTaskHandoff(task,handoff,sessionId,end=false){
  const historyLength=state.history.length,restore=stageTaskHandoff(task,handoff,sessionId);
  const previousOpenings=state.calendarOpenings,previousNotice=state.timerFinishNotice;
  let release;
  if(end){
    const now=Date.now();
    release=shortenEarlyStudyBlock(task,state.timer,now);
    if(release)noteCalendarOpening(task.text,release.start,release.end,task.id);
    offerSessionOutput(record(state,'completed',now,{early:true}));reset(state,'break');
  }
  if(persist()){
    if(end)resumeTaskId=task.id;
    return true;
  }
  Object.assign(task,release?.before);
  state.calendarOpenings=previousOpenings;
  state.timerFinishNotice=previousNotice;
  state.history.length=historyLength;restore();
  return false;
}
function updateHandoffEditor(){
  const form=$('#resume-form');
  if(!form)return;
  const {sessionId,taskId}=form.dataset;
  const canEnd=sessionId&&sessionId===currentHandoffSession(taskId);
  const end=form.querySelector('[value=end]');
  if(!canEnd&&document.activeElement===end)form.querySelector('.panel-primary').focus({preventScroll:true});
  end.hidden=!canEnd;
  form.querySelector('[data-handoff-ended]').hidden=!sessionId||!state.history.some(item=>item.id===sessionId);
}
function gardenLandmarkMarkup(){
  const item=state.gardenGrowth[selectedLandmark];
  if(!item)return header('GARDEN','Landmark unavailable');
  const type=landmarkTypes[item.kind];
  const book=item.kind==='book'?readingShelf(state.dailyRituals,state.readingNotes,state.finishedBooks,state.libraryBooks)
    .find(book=>book.finished?.id===item.sourceId):null;
  const project=item.kind==='project'&&state.projects.find(project=>project.id===item.sourceId);
  const examProject=item.kind==='test'&&state.projects.find(project=>project.exams?.some(exam=>exam.id===item.sourceId));
  const exam=examProject?.exams?.find(exam=>exam.id===item.sourceId);
  const courseId=examProject?.id||item.courseId;
  const finished=book?.finished;
  const firstLog=book?.entries.filter(entry=>entry.date<=finished.finishedOn).at(-1)?.date;
  const finish=finished?.finishedOn||exam?.result?.takenOn||item.day;
  const date=(label,day)=>`<div><dt>${label}</dt><dd><time datetime="${day}">${landmarkDate(day)}</time></dd></div>`;
  const outcome=exam?.result?.score??item.result;
  const note=(exam?.result?.reflection??item.detail)||finished?.takeaway;
  const tier=ratingTier(finished?.rating),tierLabel=radiantRatingLabels[tier];
  return `${header(type.event,escape(book?.title||project?.name||exam?.title||item.title))}
    <div class="landmark-panel-body" role="region" aria-label="Landmark details" tabindex="0">
      <p id="landmark-save-status" hidden></p>
      <div class="landmark-memento" ${finished?.rating?`data-book-tier="${tier}"`:''}>
        <div class="landmark-summary"><div class="landmark-emblem" aria-hidden="true">${icon(type.mark)}</div>
          ${book?.author?`<p class="landmark-byline">${escape(book.author)}</p>`:`<p class="landmark-byline">${type.name}</p>`}
          ${finished?`<strong class="landmark-result" aria-label="${finished.rating?`Rating ${finished.rating} out of 5${tierLabel?', '+tierLabel:''}`:'Unrated'}">${finished.rating?`<span aria-hidden="true">${tier==='aurora'?'✦':'★'} ${finished.rating} / 5</span>${tierLabel?`<small aria-hidden="true">${tierLabel}</small>`:''}`:'Unrated'}</strong>`:
            outcome?`<strong class="landmark-result">${escape(outcome)}</strong>`:''}</div>
        <dl class="landmark-dates">${firstLog?date('First logged',firstLog):''}
          ${date(item.kind==='test'?'Completed':item.kind==='milestone'?'Reached':'Finished',finish)}</dl>
      </div>
      ${note?`<p class="landmark-detail">${escape(note)}</p>`:''}
      ${item.inscription?`<div class="landmark-dedication"><blockquote class="landmark-inscription">${escape(item.inscription)}</blockquote>
        <button type="button" class="text-button" data-inscription-postcard>Use as postcard caption</button></div>`:''}
      <div class="landmark-links">${book?`<button type="button" class="panel-primary" data-landmark-book="${escape(book.id)}">Open in Reading</button>`:''}
        ${examProject?`<button type="button" class="panel-primary" data-landmark-exam="${escape(item.sourceId)}" data-exam-project="${escape(examProject.id)}">Open exam plan</button>`:''}
        ${project?`<button type="button" class="panel-primary" data-view-project="${escape(project.id)}">Open project</button>`:''}
        ${courseId?`<button type="button" class="text-button" data-guide-course="${escape(courseId)}">View constellation</button>`:''}
        <button type="button" class="text-button" data-garden-history-open>Garden Field Guide</button></div>
      ${item.kind!=='test'?`<div class="landmark-editors">
        <details class="landmark-record" name="landmark-editor"><summary>${item.inscription?'Edit inscription':'Add inscription'}</summary>
          <form id="landmark-inscription-form" data-kind="${escape(item.kind)}" data-source="${escape(item.sourceId)}">
            <label>Dedication<input name="inscription" maxlength="90" value="${escape(item.inscription)}" placeholder="For the work we did together"></label>
            <button class="panel-primary">Save inscription</button>
          </form></details>
        <details class="landmark-record" name="landmark-editor">
          <summary>Place landmark <small>${item.zone?gardenZones[item.zone]:'Automatic'}</small></summary>
          <form id="landmark-place">${placementFields(item)}<button class="panel-primary">Save placement</button></form>
        </details></div>`:''}
    </div>`;
}
function saveLandmarkInscription(form){
  const previous=state.gardenGrowth;
  const index=previous.findIndex(item=>item.kind===form.dataset.kind&&item.sourceId===form.dataset.source);
  if(index<0)return;
  const {inscription:old,...record}=previous[index];
  const inscription=landmarkInscription(record.kind,form.elements.inscription.value);
  if(inscription===(old||'')){form.closest('details').open=false;return;}
  state.gardenGrowth=previous.map((item,i)=>i===index?{...record,...(inscription&&{inscription})}:item);
  if(!persist()){state.gardenGrowth=previous;return;}
  renderGardenGrowth();openGardenLandmark(index);
  confirmLandmarkEdit(inscription?'Landmark inscription saved.':'Landmark inscription cleared.');
}
function confirmLandmarkEdit(message){
  const status=$('#landmark-save-status');
  status.textContent=message;status.hidden=false;announce(message);
}
function placementFields(item={}){
  const groups=new Map(state.gardenGrowth.filter(entry=>entry.group&&entry.zone).map(entry=>[entry.group.toLowerCase(),entry]));
  return `<label>Area<select name="zone"><option value="">Automatic</option>${Object.entries(gardenZones).map(([id,name])=>
    `<option value="${id}" ${item.zone===id?'selected':''}>${name}</option>`).join('')}</select></label>
    <label><span>Group <small>(optional)</small></span><input name="group" maxlength="80" list="landmark-groups" value="${escape(item.group)}" placeholder="Project or semester"></label>
    <datalist id="landmark-groups">${[...groups.values()].map(entry=>`<option value="${escape(entry.group)}">${gardenZones[entry.zone]}</option>`).join('')}</datalist>`;
}
function selectedPlacement(kind,zone,group){
  const name=group?.trim();
  const prior=state.gardenGrowth.find(item=>item.group?.toLowerCase()===name?.toLowerCase()&&item.zone);
  return landmarkPlacement(kind,zone||prior?.zone||(name?'island':''),name);
}
function gardenHistoryMarkup(){
  const history=gardenRange(state.gardenGrowth,gardenFrom,gardenThrough);
  const matching=new Set(history.map(({index})=>index));
  const courses=gardenCourses(state.gardenGrowth,state.projects).filter(course=>course.stars.some(({index})=>matching.has(index)));
  const types=Object.entries(landmarkTypes);
  const counts=Object.fromEntries(types.map(([kind])=>[kind,history.filter(({item})=>item.kind===kind).length]));
  const entries=history.sort((a,b)=>b.item.day.localeCompare(a.item.day)||b.index-a.index)
    .filter(({item})=>gardenHistoryFilter==='all'||gardenHistoryFilter===item.kind)
    .map(({item,index})=>{
      const type=landmarkTypes[item.kind];
      return `<li><button type="button" data-history-landmark="${index}" aria-haspopup="dialog">
        <span class="field-sketch">${gardenFieldSketch(item.kind)}</span>
        <span><strong>${escape(item.title)}</strong><small>${type.event}${item.zone?` · ${gardenZones[item.zone]}`:''}${item.group?` · ${escape(item.group)}`:''}</small></span>
        <time datetime="${item.day}">${landmarkDate(item.day)}</time></button></li>`;
    }).join('');
  return `${header('GARDEN','Garden Field Guide')}
    <form id="garden-range"><label>From<input type="date" name="from" max="${dayKey()}" value="${gardenFrom}"></label>
      <label>Through<input type="date" name="through" max="${dayKey()}" value="${gardenThrough}"></label>
      <div class="panel-actions"><button class="text-button" type="submit">Filter dates</button>
      <button class="panel-primary" type="submit" value="snapshot">View Garden at end date</button>
      <button type="button" data-semester-replay>Play time-lapse</button>
      ${gardenFrom||gardenThrough?'<button class="text-button" type="button" data-garden-clear-range>Clear dates</button>':''}</div>
      <p id="garden-range-error" role="alert" hidden></p></form>
    ${starConstellationGuide(gardenThrough||snapshotThrough)}
    ${courses.length?`<div class="field-courses"><h3>Course constellations</h3><ul>${courses.map(course=>
      `<li><button type="button" data-guide-course="${escape(course.id)}">${icon('spark')} ${escape(course.name)}</button></li>`).join('')}</ul></div>`:''}
    ${state.gardenGrowth.length?`<div class="garden-history-filters" role="group" aria-label="Landmark type">
      ${[['all',{name:'All'}],...types].map(([kind,type])=>`<button type="button" data-history-filter="${kind}" aria-pressed="${kind===gardenHistoryFilter}">${type.name} · ${kind==='all'?history.length:counts[kind]}</button>`).join('')}
    </div>${entries?`<ol class="garden-growth-history">${entries}</ol>`:'<p>No landmarks match these filters.</p>'}`:
    '<p>Finish a project to plant a tree, finish a book to light a lantern, or record a test or milestone below.</p>'}
    ${state.gardenLayouts.length?`<section class="field-layouts"><h3>Saved Studio layouts</h3>
      <ul class="garden-growth-history">${[...state.gardenLayouts].reverse().map(layout=>`<li><button type="button" data-view-garden-layout="${escape(layout.id)}">
        <span><strong>${escape(layout.name)}</strong><small>${layout.through?`Landmarks through ${landmarkDate(layout.through)}`:'Shows current landmarks'} · ${seasonOptions[layout.appearance.season].name}</small></span>
        <span class="field-layout-action">View</span></button></li>`).join('')}</ul></section>`:''}
    <details class="landmark-record"><summary>Record a test or milestone</summary>
      <form id="landmark-form"><div class="landmark-form-fields">
        <label>Type<select name="kind"><option value="test">Test · Star</option><option value="milestone">Milestone · Cairn</option></select></label>
        <label>Date<input type="date" name="day" value="${dayKey()}" max="${dayKey()}" required></label></div>
        <label>Title<input name="title" maxlength="120" required></label>
        ${state.projects.some(project=>!project.archived)?`<label>Course <span>(optional for tests)</span><select name="course"><option value="">Unassigned</option>${state.projects.filter(project=>!project.archived).map(project=>`<option value="${escape(project.id)}">${escape(project.name)}</option>`).join('')}</select></label>`:''}
        <label>Result <span>(optional)</span><input name="result" maxlength="100" placeholder="e.g. 92%"></label>
        <label>Note <span>(optional)</span><textarea name="detail" maxlength="1000" rows="2"></textarea></label>
        <fieldset class="landmark-placement-fields"><legend>Cairn placement</legend>${placementFields()}</fieldset>
        <button class="panel-primary">Add to Garden</button></form></details>
    <div class="panel-actions"><button type="button" class="text-button" id="garden-history-today">Back to today’s progress</button>
    <button type="button" class="text-button" data-open-garden-comparison>Compare two dates</button>
    <button type="button" class="text-button" data-open-postcard>Export postcard</button></div>`;
}

let selectedConstellation='',constellationThrough='';
function starConstellationGuide(through){
  const {count,free,next,unlocked}=gardenStarProgress(state.gardenGrowth,{through});
  const unlockedById=new Map(unlocked.map(item=>[item.id,item]));
  const progress=next?`${next.threshold-count} more ${next.threshold-count===1?'star':'stars'} to unlock ${next.name}.`:'All five constellations unlocked.';
  return `<section class="star-constellation-guide"><h3>Star constellations</h3>
    <p>${count} earned · ${free} outside Garden constellations. ${progress}</p>
    <ul>${starConstellations.map(item=>`<li>${unlockedById.has(item.id)?
      `<button type="button" data-guide-constellation="${item.id}" aria-haspopup="dialog"><strong>${item.name}</strong><small>${unlockedById.get(item.id).starIndices.length} of ${item.points.length} points lit</small></button>`:
      `<span><strong>${item.name}</strong><small>${item.threshold} stars to unlock</small></span>`}</li>`).join('')}</ul></section>`;
}
function openUnlockedConstellation(id,anchor,through=''){
  selectedConstellation=id;constellationThrough=through;
  openPanel('star-constellation',anchor);
}
function starConstellationMarkup(){
  const item=gardenStarProgress(state.gardenGrowth,{through:constellationThrough}).unlocked.find(entry=>entry.id===selectedConstellation);
  if(!item)return header('STAR CONSTELLATIONS','Constellation unavailable');
  return `${header('STAR CONSTELLATIONS',item.name)}<div class="star-constellation-sketch">${gardenConstellationSketch(item)}</div>
    <p>${item.description}</p><p>${item.starIndices.length} of ${item.points.length} points lit · Unlocked ${landmarkDate(item.day)}</p>
    <details><summary>Tests in this constellation</summary><ul class="garden-growth-history">${item.starIndices.map(index=>{
      const star=state.gardenGrowth[index];
      return `<li><button type="button" data-history-landmark="${index}" aria-haspopup="dialog"><strong>${escape(star.title)}</strong><time datetime="${star.day}">${landmarkDate(star.day)}</time></button></li>`;
    }).join('')}</ul></details>
    <button class="text-button" type="button" data-garden-history-open>Garden Field Guide</button>`;
}
function openGardenPostcard(caption=viewedGardenLayout()?.name||'',anchor=$('[data-panel="progress"]')){
  if(state.focusMode)toggleFocusMode();
  visitWorkspace('focus');openPanel('garden-postcard',anchor);
  $('#postcard-caption').value=caption;
}
function openGardenComparison(){
  const today=dayKey(),end=gardenThrough||snapshotThrough||today;
  const start=gardenFrom||dayKey(shiftDay(new Date(end+'T12:00:00'),-30));
  const dates=gardenComparison(state.gardenGrowth,start,end,today);
  comparisonDates=dates||gardenComparison(state.gardenGrowth,dayKey(shiftDay(new Date(),-30)),today,today);
  openPanel('garden-comparison',$('[data-panel="progress"]'));
}
function gardenComparisonMarkup(){
  const {before,after}=comparisonDates,today=dayKey();
  return `${header('GARDEN FIELD GUIDE','Garden before and after')}
    <form id="garden-comparison-form">
      <div class="garden-compare-controls"><label>Before<input type="date" name="before" value="${before}" max="${today}" required></label>
        <label>After<input type="date" name="after" value="${after}" max="${today}" required></label>
        <button class="panel-primary" type="submit" value="compare">Compare dates</button></div>
      <p id="comparison-status" role="status" aria-live="polite">Both views use the same season and dusk light.</p>
      <div class="garden-compare-scenes">
        <figure><div id="garden-before-scene" class="garden-scene-preview" aria-hidden="true"></div><figcaption id="garden-before-label"></figcaption></figure>
        <figure><div id="garden-after-scene" class="garden-scene-preview" aria-hidden="true"></div><figcaption id="garden-after-label"></figcaption></figure>
      </div>
      <p id="garden-compare-summary"></p>
      <div class="garden-compare-export"><label>Postcard caption <span>(optional)</span><input name="caption" maxlength="90" placeholder="Fall semester"></label>
        <button class="text-button" type="button" data-garden-history-open>Back to Field Guide</button>
        <button class="panel-primary" type="submit" value="download">Download comparison PNG</button></div>
    </form>`;
}
function renderGardenComparison(dates){
  const appearance={...effectiveAppearance,lighting:'dusk'};
  const history=state.gardenGrowth,courses=gardenCourses(history,state.projects),design=sceneGardenDesign();
  const label=(side,date,count)=>`${side} · ${landmarkDate(date)} · ${count} ${count===1?'landmark':'landmarks'}`;
  const before=mountGardenPreview($('#garden-before-scene'),appearance,{history,courses,through:dates.before,design});
  const after=mountGardenPreview($('#garden-after-scene'),appearance,{history,courses,through:dates.after,design});
  $('#garden-before-label').textContent=label('Before',dates.before,dates.earlier);
  $('#garden-after-label').textContent=label('After',dates.after,dates.later);
  $('#garden-compare-summary').textContent=dates.added?`${dates.added} ${dates.added===1?'landmark':'landmarks'} added between these views.`:'The same landmarks appear on both dates.';
  return [before,after];
}
async function submitGardenComparison(form,submitter){
  const {before,after,caption}=form.elements,status=$('#comparison-status');
  const dates=gardenComparison(state.gardenGrowth,before.value,after.value,dayKey());
  if(!dates){status.textContent='Choose two dates with Before earlier than After.';return;}
  comparisonDates=dates;
  const scenes=renderGardenComparison(dates);
  status.textContent='Both views use the same season and dusk light.';
  if(submitter?.value!=='download')return;
  submitter.disabled=true;status.textContent='Preparing comparison postcard…';
  try{
    const labels=[$('#garden-before-label').textContent,$('#garden-after-label').textContent];
    const blob=await comparisonPostcardPng(...scenes,labels,caption.value);
    savePostcard(blob,`garden-comparison-${dates.before}-${dates.after}.png`);
    status.textContent='Comparison postcard downloaded.';
  }catch{status.textContent='Could not export the comparison. Try again.';}
  finally{submitter.disabled=false;}
}
function seasonWheelMarkup(){
  return `<fieldset class="appearance-options"><legend>Season wheel</legend>
    <div class="season-wheel">${Object.entries(seasonOptions).map(([value,item])=>`<label>
      <input class="sr-only" type="radio" name="garden-season-preview" value="${value}" ${seasonPreview===value?'checked':''}>
      <span style="--season-a:${item.colors[0]};--season-b:${item.colors[1]}"><i aria-hidden="true"></i>${item.name}</span></label>`).join('')}</div>
    <div id="garden-season-scene" class="garden-scene-preview" aria-hidden="true"></div>
    <div class="season-preview-actions"><p id="garden-season-preview-label" aria-live="polite"></p>
      <button type="button" id="apply-preview-season" class="panel-primary">Apply season</button></div></fieldset>`;
}
function previewSeasonAppearance(){
  const current=effectiveAppearance;
  return seasonPreview===current.season?current:loadAppearance({...current,season:seasonPreview,weather:'auto',weatherSince:Date.now()});
}
function renderSeasonPreview(){
  const container=$('#garden-season-scene');
  if(!container)return;
  const appearance=previewSeasonAppearance();
  if(!container.firstElementChild||container.dataset.sampleLighting!==appearance.lighting){
    const history=state.gardenGrowth,courses=gardenCourses(history,state.projects);
    mountGardenPreview(container,appearance,{history,courses,through:snapshotThrough,design:sceneGardenDesign(),daylightSample:true});
    container.dataset.sampleLighting=appearance.lighting;
  }else applySceneryAppearance(container,appearance,gardenWeather(appearance,appearance.weatherSince));
  $('#garden-season-preview-label').textContent=`${seasonOptions[appearance.season].name} · ${seasonOptions[appearance.season].detail}`;
  $('#apply-preview-season').disabled=appearance.season===effectiveAppearance.season;
}
function applyPreviewSeason(){
  const {appearance,gardenSchedule}=state;
  const selected=previewSeasonAppearance();
  state.appearance=loadAppearance({...selected,weatherSince:Date.now()});
  state.gardenSchedule={...gardenSchedule,enabled:false};
  if(!persist()){Object.assign(state,{appearance,gardenSchedule});return;}
  $('#garden-schedule-enabled').checked=false;
  $('#garden-weather').innerHTML=gardenWeatherOptions();
  const lighting=$('input[name="garden-lighting"][value="'+state.appearance.lighting+'"]');
  if(lighting)lighting.checked=true;
  $('select[name="garden-palette"]').value=state.appearance.palette;
  render();renderSeasonPreview();
  ($('input[name="garden-season-preview"]:checked')||$('#garden-look-name')).focus({preventScroll:true});
  confirmChange(`Applied ${seasonOptions[selected.season].name}.`);
}
function gardenLooksMarkup(){
  return `<section class="garden-schedule named-garden-looks"><h3>Saved Garden looks</h3>
    <p>New looks use the season selected in the wheel.</p>
    <form id="garden-look-form"><label for="garden-look-name">Look name</label>
      <input id="garden-look-name" name="name" maxlength="80" placeholder="Late Autumn Dusk" required>
      <label><input type="checkbox" name="ambient"> Include my current rain, water, and wind levels</label>
      <button class="panel-primary">Save look</button></form>
    <ul>${state.gardenLooks.map(look=>`<li><button type="button" class="text-button" data-apply-garden-look="${escape(look.id)}">${escape(look.name)}</button>
      <button type="button" data-remove-garden-look="${escape(look.id)}" aria-label="Remove ${escape(look.name)}">×</button></li>`).join('')}</ul>
    <button type="button" class="text-button" data-open-postcard>Export postcard</button></section>`;
}
function applyGardenLook(id){
  const look=state.gardenLooks.find(item=>item.id===id);
  if(!look)return;
  const {appearance,sounds,gardenSchedule}=state;
  state.appearance=loadAppearance(look.appearance);
  state.sounds={...sounds,...look.ambient};
  state.gardenSchedule={...gardenSchedule,enabled:false};
  if(!persist()){Object.assign(state,{appearance,sounds,gardenSchedule});return;}
  syncSound(true);render();seasonPreview=effectiveAppearance.season;refreshPanel();$(`[data-apply-garden-look="${CSS.escape(id)}"]`)?.focus();
  confirmChange(`Applied ${look.name}.`);
}
function savePostcard(blob,filename){
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=filename;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function downloadGardenPostcard(form){
  const button=form.querySelector('[type="submit"]'),status=form.querySelector('#postcard-status');
  const caption=form.elements.caption.value;
  const day=snapshotThrough||dayKey();
  button.disabled=true;status.hidden=false;status.textContent='Preparing postcard…';
  try{
    const weekly=form.elements.weekly.checked;
    const week=focusWeek(state,+new Date(day+'T12:00:00'));
    const range=[week.days[0],week.days.at(-1)].map(d=>d.date.toLocaleDateString([],{month:'short',day:'numeric',year:'numeric'})).join(' – ');
    const blob=weekly?await weeklyPostcardPng($('#landscape .world'),{range,total:week.total,sessions:week.days.reduce((n,d)=>n+d.completed,0)},caption):await postcardPng($('#landscape .world'),caption);
    savePostcard(blob,`garden-${weekly?'week':'postcard'}-${day}.png`);
    status.textContent='Postcard downloaded.';
  }catch{status.textContent='Could not export the postcard. Try again.';}
  finally{button.disabled=false;}
}
function dayRecapMarkup(){
  const {today,tomorrow,finished,moves,focus,blocks,due,firstTask,allDay,rituals:todayRituals}=summarizeDay(state,gardenTasks());
  const tasks=taskIndex();
  const list=(rows,empty)=>rows.length?`<ul>${rows.join('')}</ul>`:`<p>${empty}</p>`;
  const entry=(title,detail,target,key)=>{
    const content=`<strong>${escape(title)}</strong>${detail?`<small>${escape(detail)}</small>`:''}`;
    return target?`<button class="recap-entry" type="button" aria-haspopup="dialog" ${target}
      ${key?`data-recap-entry-key="${escape(JSON.stringify(key))}"`:''}>${content}${icon('right')}</button>`:content;
  };
  const taskTarget=(id,date)=>tasks.has(id)?`data-recap-task="${escape(id)}"${date?` data-occurrence="${escape(date)}"`:''}`:'';
  const blockTarget=({task,block,occurrence,taskDay,event})=>event?
    `data-recap-block data-calendar-event="${escape(event)}"`:
    `data-recap-block data-task="${escape(task)}" data-block="${escape(block)}" data-occurrence="${escape(occurrence)}" data-task-day="${escape(taskDay)}"`;
  const completed=[...finished].sort((a,b)=>b.at-a.at).map(item=>{
    const occurrence=item.id.slice(item.taskId.length+1);
    return `<li>${entry(item.text,'',taskTarget(item.taskId,/^\d{4}-\d{2}-\d{2}$/.test(occurrence)?occurrence:today),['finished',item.id])}</li>`;
  });
  for(const kind of completedRecapRituals(today,todayRituals)){
    completed.push(`<li>${entry(rituals[kind].label,'',`data-recap-ritual="${kind}" data-date="${today}"`)}</li>`);
  }
  const moved=moves.map(item=>{
    const target=recapMoveTarget(item,tasks,state.calendarEvents);
    const link=target?.event||target?.occurrence?blockTarget(target):taskTarget(target?.task);
    return `<li>${entry(item.title,`${recapPosition(item.from)} → ${recapPosition(item.to)}`,link,target?.task?['moved',item.id]:null)}</li>`;
  });
  const upcoming=[...allDay.map(event=>`<li>${entry(event.title,'All day',blockTarget({event:event.id}))}</li>`),
    ...blocks.map(block=>`<li>${entry(block.event?.title||block.task.text,calendarBlockTimeLabel(block),
      blockTarget({event:block.event?.id,task:block.task?.id,block:block.blockId,occurrence:block.occurrence,taskDay:block.taskDay}),
      block.task?['block',block.task.id,block.blockId||null,block.occurrence]:null)}</li>`),
    ...due.map(task=>`<li>${entry(task.text,task.deadline===tomorrow?'Deadline':'Dated task',taskTarget(task.id,tomorrow),['due',task.id])}</li>`)];
  const thoughts=[...availableCaptures(),...state.captureArchive]
    .filter(note=>dayKey(new Date(note.createdAt))===today)
    .sort((a,b)=>b.createdAt-a.createdAt).map(note=>`<li>${entry(note.text.trim().split(/\r?\n/)[0].slice(0,90),
      note.archivedAt?'Archived':'Unsorted',`data-recap-capture="${escape(note.key)}"`)}</li>`);
  const focused=minutesLabel(Math.floor(focus.reduce((sum,item)=>sum+item.focusMs,0)/60000));
  return `${header(shortScheduleDate(today),'End-of-day recap')}
    <dl class="recap-totals"><div><dt>Focused</dt><dd>${focused}</dd></div>
      <div><dt>Completed</dt><dd>${completed.length}</dd></div><div><dt>Moved</dt><dd>${moves.length}</dd></div></dl>
    <div class="day-recap-sections">
      <section data-recap-section="finished"><h3>Finished today</h3>${list(completed,'No completed items today.')}</section>
      ${recapUnfinishedMarkup(today,tomorrow,firstTask,entry,taskTarget)}
      <section data-recap-section="moved"><h3>Moved today</h3>${list(moved,'No schedule changes recorded today.')}</section>
      <section data-recap-section="tomorrow"><h3>Tomorrow · ${shortScheduleDate(tomorrow)}</h3>
      ${firstTask?entry(firstTask.text,'First focus task',taskTarget(firstTask.id,tomorrow),['first',firstTask.id])+
        morningPreview(firstTask,new Date(tomorrow+'T12:00:00'),'recap-morning-preview'):''}
      ${list(upcoming,'Nothing lined up yet.')}
      <button type="button" class="text-button" id="recap-open-tomorrow">Plan tomorrow</button></section>
      ${thoughts.length?`<section><h3>Captured today</h3>${list(thoughts,'')}</section>`:''}
      <button type="button" class="text-button" data-evening-lights>Evening lights</button>${shutdownMarkup(today)}
    </div>`;
}
function recapUnfinishedMarkup(today,tomorrow,firstTask,entry,taskTarget){
  const items=unfinishedRecapItems(gardenTasks(),new Date(today+'T12:00:00'));
  const reviewed=new Set(state.recapOpen?.day===today?state.recapOpen.keys:[]);
  const pinOptions=new Set(tomorrowChoices(new Date(tomorrow+'T12:00:00')).choices.map(task=>task.id));
  const pending=[],leftOpen=[];
  const action=(item,kind,label,attrs='')=>`<button type="button" data-recap-action="${kind}" ${attrs}
    aria-label="${escape(label+' · '+item.task.text)}">${label}</button>`;
  for(const item of items){
    const {task,slot,occurrence,key}=item;
    const detail=slot?[occurrence===today?'':shortScheduleDate(occurrence),calendarBlockTimeLabel({},slot)].filter(Boolean).join(' · '):
      task.date?recapPosition({date:task.date}):'Unscheduled';
    const title=entry(task.text,detail,taskTarget(task.id,slot?.taskDay||today),['unfinished',key]);
    const attrs=`class="recap-unfinished-row" data-recap-key="${escape(key)}" data-recap-day="${today}"`;
    if(reviewed.has(key)){
      leftOpen.push(`<li ${attrs}>${title}<div class="recap-actions">${action(item,'review','Review again')}</div></li>`);
      continue;
    }
    const repeatingUntimed=!slot&&task.repeat&&task.repeat!=='none';
    const preview=recapMove?.day===today&&recapMove.key===key?recapMove.plan:null;
    const isPinned=firstTask?.id===task.id,split=preview?.parts?.length===2;
    pending.push(`<li ${attrs}>${title}<div class="recap-actions">
      ${repeatingUntimed?'':action(item,'preview','Move to tomorrow',`aria-expanded="${Boolean(preview)}"`)}
      ${isPinned?'<span class="recap-pinned">Pinned first</span>':pinOptions.has(task.id)?action(item,'pin','Pin first tomorrow'):''}
      ${action(item,'leave','Leave open')}</div>
      ${repeatingUntimed?'<small>Change the date of this untimed recurring task in Planner.</small>':''}
      ${preview?`<div class="recap-move-preview" aria-live="polite">
        ${preview.budget?carryoverBudgetMarkup(preview.budget):''}
        <p>${escape(preview.error||preview.label)}</p>
        ${preview.parts&&preview.budget.estimateMs===null?'<p>No estimate set. Using the original block duration.</p>':''}
        ${preview.parts&&preview.handoff?`<div class="recap-carryover-handoff"><strong>Handoff for the new block</strong>${handoffDetails({...task,...preview.handoff},true)}</div>`:''}
        ${split?`<ol>${preview.parts.map(({to,minutes})=>`<li>${escape(promptBlockTime({date:preview.day,start:to,minutes}))} · ${minutesLabel(minutes)}</li>`).join('')}</ol>`:''}
        ${!preview.error&&task.deadline&&task.deadline<tomorrow?`<p>Deadline stays ${escape(taskDeadlineLabel(task))}.</p>`:''}
        <div class="recap-actions">${action(item,'cancel','Cancel')}${preview.error?'':action(item,'move',split?'Confirm split':'Confirm move')}</div>
      </div>`:''}</li>`);
  }
  return `<section class="recap-unfinished" data-recap-section="unfinished" aria-labelledby="recap-unfinished-title"><h3 id="recap-unfinished-title" tabindex="-1">Unfinished today <small>${pending.length}</small></h3>
    ${pending.length?`<ul>${pending.join('')}</ul>`:'<p>No unfinished items to review.</p>'}
    ${leftOpen.length?`<details class="recap-left-open"><summary>Left open · ${leftOpen.length}</summary><ul>${leftOpen.join('')}</ul></details>`:''}
  </section>`;
}
function rememberRecapPlace(entry){
  const section=entry.closest('[data-recap-section]'),panel=visiblePanel();
  const entries=[...section.querySelectorAll('[data-recap-entry-key]')];
  const index=entries.indexOf(entry);
  return {workspace,day:dayKey(),anchor:lastAnchor,top:panel.scrollTop,section:section.dataset.recapSection,
    keys:[entry,entries[index+1],entries[index-1]].filter(Boolean).map(button=>button.dataset.recapEntryKey),
    leftOpen:panel.querySelector('.recap-left-open')?.open,move:recapMove};
}
function returnToRecap(place){
  if(!place||place.workspace!==workspace)return false;
  const anchor=place.anchor?.isConnected?place.anchor:
    workspace==='planner'?($('[data-day-recap]')||$('#planner-heading')):$('[data-panel="progress"]');
  openPanel('day-recap',anchor);
  const panel=visiblePanel();
  if(place.day!==dayKey())return true;
  if(place.move){recapMove=place.move;refreshPanel();}
  const reviewed=panel.querySelector('.recap-left-open');
  if(reviewed)reviewed.open=Boolean(place.leftOpen);
  panel.scrollTop=place.top;
  const candidate=place.keys.map(key=>panel.querySelector(`[data-recap-entry-key="${CSS.escape(key)}"]`))
    .find(button=>button?.getClientRects().length);
  const fallback=panel.querySelector(`[data-recap-section="${place.section}"] h3`)||panel.querySelector('#panel-title');
  if(!candidate)fallback.tabIndex=-1;
  const target=candidate||fallback;
  target.focus({preventScroll:true});
  const rect=target.getBoundingClientRect(),bounds=panel.getBoundingClientRect();
  if(rect.top<bounds.top||rect.bottom>bounds.bottom)target.scrollIntoView({block:'nearest'});
  return true;
}
function carryoverBudgetMarkup({estimateMs,loggedMs,bookedMs}){
  const time=ms=>ms===null?'No estimate':ms?durationWords(ms):'0 min';
  return `<dl class="carryover-budget">
    <div><dt>Original estimate</dt><dd>${time(estimateMs)}</dd></div>
    <div><dt>Logged focus</dt><dd>${time(loggedMs)}</dd></div>
    <div><dt>Already booked</dt><dd>${time(bookedMs)}</dd></div></dl>`;
}

function recapTomorrowMove(item,now){
  const {task,slot,blockId,occurrence}=item;
  const today=dayKey(now);
  if(slot?.pinned)return {error:'This block is pinned. Open it in Calendar and choose Edit block to move it.'};
  const date=shiftDay(new Date(today+'T12:00:00'),1),day=dayKey(date);
  const active=state.timer.block||state.timer.calendarBlock;
  const activeTask=active?.taskId||state.timer.taskSnapshot?.id||focusedTask()?.id;
  if(state.timer.id&&activeTask===task.id&&(active?
    active.occurrence===occurrence&&(active.blockId||null)===blockId:state.timer.mode==='focus')){
    return {error:'Finish the active focus session before moving this item.'};
  }
  if(!slot&&repeats(task))return {error:'Change this recurring date in Planner.'};
  const source=slot?{taskId:task.id,blockId,occurrence}:null;
  const taskDay=repeats(task)?slot?.taskDay||occurrence:null;
  const {minutes:suggested,estimateMs,loggedMs,bookedMs}=carryoverTaskBudget(task,state.history,now,taskDay,source);
  const budget={estimateMs,loggedMs,bookedMs};
  const handoff=carryoverTaskHandoff(task,state.history,now,taskDay);
  const context={day,budget,handoff};
  const minutes=suggested??slot?.minutes;
  if(minutes===0)return {...context,error:'Logged focus and existing bookings cover the estimate. Leave the task open if there’s still more to do.'};
  if(!minutes)return {...context,label:`Move to ${shortScheduleDate(day)} without a start time.`};
  const flexibility=slot?.flexibility||task.flexibility;
  const original=slot?slot.start.getHours()*60+slot.start.getMinutes():null;
  const tasks=gardenTasks();
  const gaps=(day,from,to)=>agendaGaps(tasks,state.calendarEvents,state.availability,day,to,state.planningCooldown,from,source);
  const tomorrow=gaps(date,0,1440);
  const valid=start=>{
    const stamp=new Date(day+'T'+timeValue(start));
    return stamp.getHours()*60+stamp.getMinutes()===start;
  };
  const windowContains=(ranges,start,end)=>ranges.some(gap=>gap.start<=start&&end<=gap.end);
  const end=original+minutes;
  let parts=null;
  if(original!==null&&valid(original)&&windowContains(tomorrow,original,Math.min(end,1440))&&
    (end<=1440||windowContains(gaps(shiftDay(date,1),0,1440),0,end-1440))){
    parts=[{to:original,minutes}];
  }else if(flexibility?.mode!=='fixed'){
    const from=flexibility?.earliest?timeMinutes(flexibility.earliest):9*60;
    const to=flexibility?.latest?timeMinutes(flexibility.latest):schedulingCutoff();
    const slots=tomorrow.map(gap=>({start:Math.ceil(Math.max(from,gap.start)),end:Math.floor(Math.min(to,gap.end))}))
      .filter(gap=>gap.start<gap.end&&valid(gap.start));
    const whole=slots.find(gap=>gap.end-gap.start>=minutes);
    parts=whole?[{to:whole.start,minutes}]:splitAcrossTwoSlots(slots,minutes,1);
  }
  if(!parts)return {...context,error:'No open time fits tomorrow. Use the task editor to choose a different date or time.'};
  const label=parts.length===2?`Split ${minutesLabel(minutes)} across two openings tomorrow.`:
    `Move to ${promptBlockTime({date:day,start:parts[0].to,minutes})} · ${minutesLabel(minutes)}.`;
  return {...context,parts,label};
}
function refreshDayRecap(key,action,showMorning=false){
  if(activePanel!=='day-recap')return;
  const panel=visiblePanel(),top=panel.scrollTop,showLeftOpen=panel.querySelector('.recap-left-open')?.open;
  if(lastAnchor?.hasAttribute('data-day-recap')&&!lastAnchor.isConnected){
    lastAnchor=$('[data-day-recap]')||$('#planner-heading');
    lastAnchor.setAttribute('aria-expanded','true');
  }
  refreshPanel();
  const reviewed=panel.querySelector('.recap-left-open');
  if(reviewed)reviewed.open=Boolean(showLeftOpen);
  panel.scrollTop=top;
  const row=key&&panel.querySelector(`[data-recap-key="${CSS.escape(key)}"]`);
  const morning=showMorning?$('#recap-morning-preview'):null;
  const target=morning?.querySelector('h4')||(action&&row?.querySelector(`[data-recap-action="${action}"]`))||
    row?.querySelector('.recap-actions button')||$('#recap-unfinished-title');
  target.focus({preventScroll:true});
  const bounds=panel.getBoundingClientRect();
  const visible=morning&&morning.offsetHeight<=panel.clientHeight?morning:target;
  const position=visible.getBoundingClientRect();
  if(position.top<bounds.top||position.bottom>bounds.bottom)visible.scrollIntoView({block:'nearest'});
}
function changeRecapReview(day,key,leaveOpen){
  const previous=state.recapOpen;
  const keys=new Set(previous?.day===day?previous.keys:[]);
  if(leaveOpen===keys.has(key))return null;
  if(leaveOpen)keys.add(key);else keys.delete(key);
  state.recapOpen=keys.size?{day,keys:[...keys]}:null;
  if(!persist()){state.recapOpen=previous;return null;}
  const after=state.recapOpen;
  return latest=>{
    if(JSON.stringify(latest.recapOpen)!==JSON.stringify(after))return false;
    latest.recapOpen=previous;return true;
  };
}
function actOnRecapItem(button){
  const row=button.closest('[data-recap-key]');
  const {recapKey:key,recapDay:day}=row.dataset;
  const action=button.dataset.recapAction,now=new Date();
  if(day!==dayKey(now)){
    recapMove=null;refreshDayRecap();confirmChange('The date changed. Review the new recap.');return;
  }
  const item=unfinishedRecapItems(gardenTasks(),now).find(item=>item.key===key);
  if(!item){recapMove=null;refreshDayRecap();confirmChange('That item is no longer unfinished.');return;}
  const {task,blockId,occurrence,slot}=item;
  const nextKey=row.nextElementSibling?.dataset.recapKey||row.previousElementSibling?.dataset.recapKey;
  if(action==='cancel'||action==='preview'&&recapMove?.key===key){
    recapMove=null;refreshDayRecap(key,'preview');return;
  }
  if(action==='pin'){
    const tomorrow=shiftDay(now,1);
    if(!tomorrowChoices(tomorrow).choices.some(candidate=>candidate.id===task.id)){
      refreshDayRecap(key);confirmChange('This task won’t be ready tomorrow.');return;
    }
    const undo=saveTomorrowPin(task.id,dayKey(tomorrow));
    if(!undo)return;
    refreshTasks();refreshDayRecap(key,undefined,true);confirmChange('First task pinned for tomorrow.',undo);return;
  }
  if(action==='leave'||action==='review'){
    const leaveOpen=action==='leave',undo=changeRecapReview(day,key,leaveOpen);
    if(!undo)return;
    if(recapMove?.key===key)recapMove=null;
    refreshDayRecap(leaveOpen?nextKey:key);
    confirmChange(leaveOpen?'Left open for later.':'Returned to today’s review.',undo);return;
  }
  if(!['preview','move'].includes(action))return;
  checkCompletion();
  const plan=recapTomorrowMove(item,now);
  const signature=({budget,...proposal})=>JSON.stringify(proposal);
  const reviewed=recapMove?.day===day&&recapMove.key===key&&signature(recapMove.plan)===signature(plan);
  if(action==='preview'||!reviewed||plan.error){
    recapMove={day,key,plan};refreshDayRecap(key,plan.error?'cancel':'move');
    if(action==='move'&&!reviewed)announce('Tomorrow’s schedule changed. Review the updated move.');
    return;
  }
  const capture=captureTaskChange(task,['date','time','blocks','occurrenceTimes','occurrenceMinutes',
    'resumeNote','resumeLocation','resumeResource','resumeJournal']);
  const previousActive=state.activeTask;
  if(slot)moveTimedTaskBlock(task,occurrence,blockId,plan.day,plan.parts);
  else if(plan.parts){
    const [first,...extra]=plan.parts;
    scheduleTask(task,plan.day,first.to);
    task.occurrenceMinutes={...task.occurrenceMinutes,[plan.day]:first.minutes};
    for(const part of extra)addTaskBlock(task,plan.day,timeValue(part.to),part.minutes);
  }else task.date=plan.day;
  if(plan.handoff){
    const {resumeNote,resumeLocation,resumeResource,resumeJournal}=plan.handoff;
    Object.assign(task,{resumeNote,resumeLocation,resumeResource});
    if(resumeJournal)task.resumeJournal=resumeJournal;
  }
  if(state.activeTask===task.id&&!gardenFocusQueue().includes(task))state.activeTask=null;
  const undo=restoreActiveTask(capture(),previousActive,state.activeTask);
  if(!persist()){undo?.(state);return;}
  recapMove=null;refreshTasks();refreshDayRecap(nextKey);
  const when=plan.parts?.length===2?' in two blocks':plan.parts?` at ${timeLabel(plan.parts[0].to)}`:'';
  confirmChange(`Moved ${task.text} to tomorrow${when}.`,undo);
}
function shutdownChecked(today){
  return new Set(state.shutdownProgress?.day===today?state.shutdownProgress.ids:[]);
}
function shutdownMarkup(today){
  const checked=shutdownChecked(today);
  return `<section id="shutdown-checklist"><h3>Shutdown checklist</h3>
    ${state.shutdownSteps.length?`<ul>${state.shutdownSteps.map(step=>`<li><label><input type="checkbox" data-shutdown-step="${escape(step.id)}" ${checked.has(step.id)?'checked':''}> ${escape(step.text)}</label></li>`).join('')}</ul>`:'<p>No recurring steps yet.</p>'}
    <details id="shutdown-edit"><summary>Edit recurring steps</summary>
      <form id="shutdown-form"><label>One step per line<textarea name="steps" rows="4" maxlength="2100">${escape(state.shutdownSteps.map(step=>step.text).join('\n'))}</textarea></label>
      <button type="submit" class="text-button">Save steps</button><p role="alert" id="shutdown-error" hidden></p></form></details></section>`;
}
function eveningLightsMarkup(){
  const {today,tomorrow,firstTask}=summarizeDay(state,gardenTasks());
  return `${header(shortScheduleDate(today),'Evening lights')}
    <div class="evening-next"><h3>Tomorrow’s first task</h3><p>${firstTask?escape(firstTask.text):'No first task reserved.'}</p>
    ${firstTask?morningPreview(firstTask,new Date(tomorrow+'T12:00:00')):''}
    <button type="button" class="text-button" id="recap-open-tomorrow">${firstTask?'Edit tomorrow’s plan':'Plan tomorrow'}</button></div>
    ${shutdownMarkup(today)}`;
}
function openEveningLights(){
  if(state.focusMode)toggleFocusMode();
  visitWorkspace('focus');
  positionEveningCamera();
  openPanel('evening-lights',$('[data-panel="progress"]'));
  app.classList.add('evening-view');
  render();
  const heading=$('#panel-title');heading.tabIndex=-1;heading.focus({preventScroll:true});
}
function saveShutdownSteps(form){
  const text=[...new Set(form.elements.steps.value.split(/\r?\n/).map(step=>step.trim()).filter(Boolean))];
  if(text.length>20||text.some(step=>step.length>100)){
    const error=$('#shutdown-error');error.hidden=false;error.textContent='Use up to 20 steps, with 100 characters per step.';return;
  }
  const old=state.shutdownSteps, progress=state.shutdownProgress;
  const ids=new Map(old.map(step=>[step.text,step.id]));
  state.shutdownSteps=text.map(step=>({id:ids.get(step)||crypto.randomUUID(),text:step}));
  const valid=new Set(state.shutdownSteps.map(step=>step.id));
  if(progress)state.shutdownProgress={...progress,ids:progress.ids.filter(id=>valid.has(id))};
  if(!persist()){state.shutdownSteps=old;state.shutdownProgress=progress;return;}
  refreshPanel();$('#shutdown-edit summary')?.focus();confirmChange('Shutdown steps saved.');
}
function taskCard(task,status,date,currentId,prerequisites){
  const details=[];
  const held=taskStartsLater(task,dayKey(date));
  if(task.date && (task.date>dayKey(date) || task.repeat==='none')){
    const day=new Date(`${task.date}T00:00:00`);
    if(!Number.isNaN(day.valueOf()))details.push(day.toLocaleDateString([],{month:'short',day:'numeric'}));
  }
  const scheduledTime=scheduledTaskTime(task,task.repeat==='none'?task.date:dayKey(date));
  if(scheduledTime){
    const [hours,minutes]=scheduledTime.split(':').map(Number);
    details.push(new Date(2000,0,1,hours,minutes).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',hour12:true}));
  }
  if(task.estimate)details.push(`${task.estimate} min`);
  if(task.deadline)details.push(`Due ${taskDeadlineLabel(task)}`);
  if(task.repeat!=='none'){
    const start=new Date(`${task.date}T00:00:00`);
    details.push(task.repeat==='weekly'&&!Number.isNaN(start.valueOf())?start.toLocaleDateString([],{weekday:'long'})+'s':taskFrequencies[task.repeat]);
  }
  const selected=status==='todo'&&currentId===task.id;
  const name=escape(task.text);
  return `<li class="task-card${selected?' task-selected':''}" data-task="${escape(task.id)}" data-important="${taskPriority(task)===1}" ${taskColorAttributes(taskDisplayColor(task))} draggable="true">
    <div class="task-card-title">
      ${status==='upcoming'?'':`<input type="checkbox" class="task-check" aria-label="${status==='done'?'Reopen':'Complete'} ${name}" ${status==='done'?'checked':''}>`}
      <button type="button" class="task-open" aria-label="Edit ${name}" aria-haspopup="dialog">${name}</button>
      <button type="button" class="task-more" aria-label="Actions for ${name}" aria-haspopup="menu" aria-expanded="false">⋯</button>
    </div>
    ${taskPriority(task)===1?'<span class="task-importance-badge">★ Important</span>':taskPriority(task)<4?'<span class="task-priority">Priority</span>':''}
    ${task.optional?'<span class="task-optional-badge">Optional</span>':''}
    ${taskTypeBadge(task,state.taskTypeCatalog)}
    ${task.description?`<p class="task-description">${escape(task.description)}</p>`:''}
    ${details.length?`<p class="task-meta">${escape(details.join(' · '))}</p>`:''}
    ${prerequisites.length?`<p class="task-waiting">Waiting on ${escape(prerequisites.map(item=>item.text).join(', '))}</p>`:''}
    ${status!=='done'&&taskReminderHeld(task,+date)?`<p class="task-waiting">Reminder · ${escape(taskReminderTime(task.reminderAt))}</p>`:''}
    ${status!=='done'&&task.snoozedUntil>dayKey(date)?`<p class="task-waiting">Snoozed until ${escape(shortScheduleDate(task.snoozedUntil))}</p>`:''}
    ${status!=='done'&&held?`<p class="task-waiting">Available from ${escape(shortScheduleDate(task.startAfter))}</p>`:''}
    ${status==='todo'&&!held&&!prerequisites.length&&!(task.snoozedUntil>dayKey(date))?`<button type="button" class="task-active" aria-label="Focus on ${name}" aria-pressed="${selected}">${icon('target')} ${selected?'In focus':'Focus on this'}</button>`:''}
  </li>`;
}
function syncTaskBoard(){
  const collapsed=state.settings.taskBoardCollapsed;
  taskBoard.hidden=collapsed;
  $('#task-board-count').hidden=!collapsed;
  taskBoardToggle.setAttribute('aria-expanded',String(!collapsed));
}
function renderTasks(date=new Date()){
  const upcomingOpen=$('.task-upcoming')?.open;
  const groups={todo:[],done:[],upcoming:[]};
  const tasks=gardenTasks().filter(task=>!task.waitingFor&&!task.batchClosedChecklist);
  const queue=gardenFocusQueue(date,tasks);
  const queued=new Set(queue);
  const currentId=focusedTask(date)?.id;
  const ordered=[...queue,...tasks.filter(task=>!queued.has(task)).sort((a,b)=>taskPriority(a)-taskPriority(b))];
  const activity=new Map(state.taskActivity.map(event=>[event.id,event.at]));
  const tasksById=taskIndex();
  const visibleDone=[];
  let hasClearedDone=false;
  for(const task of ordered){
    const status=queued.has(task)?'todo':taskReminderHeld(task,+date)&&!task.done?'upcoming':taskStatus(task,date);
    if(status==='done'){
      const id=taskCompletionId(task,date);
      const key=JSON.stringify([id,activity.get(id)??task.completedOn??'']);
      if(state.gardenClearedDone[task.id]===key){hasClearedDone=true;continue;}
      visibleDone.push([task.id,key]);
    }
    groups[status].push(taskCard(task,status,date,currentId,status==='done'?[]:unfinishedPrerequisites(task,tasksById)));
  }
  const list=group=>group.length?`<ul>${group.join('')}</ul>`:'';
  taskBoard.innerHTML=`<div class="task-columns">
    <section class="task-column" data-task-column="todo"><h3>To do <span>${groups.todo.length}</span></h3>${list(groups.todo)||'<p class="task-empty">Nothing due.</p>'}</section>
    <section class="task-column" data-task-column="done"><div class="task-done-heading"><h3 id="garden-done-heading" tabindex="-1">Done <span>${groups.done.length}</span></h3>${visibleDone.length?'<button type="button" id="garden-clear-done">Clear done</button>':''}</div>
      ${list(groups.done)||`<p class="task-empty">${hasClearedDone?'Cleared tasks are in Planner.':'No completed tasks.'}</p>`}</section>
  </div>${groups.upcoming.length?`<details class="task-upcoming" ${upcomingOpen?'open':''}><summary>Upcoming <span>${groups.upcoming.length}</span></summary>${list(groups.upcoming)}</details>`:''}`;
  $('#task-board-count').textContent=`${groups.todo.length} to do`;
  syncTaskBoard();
  renderedTaskDay=dayKey(date);
  const clear=$('#garden-clear-done');
  if(clear)clear.onclick=()=>clearGardenDone(visibleDone);
}
function clearGardenDone(entries){
  const previous=state.gardenClearedDone;
  state.gardenClearedDone={...previous,...Object.fromEntries(entries)};
  if(!persist()){state.gardenClearedDone=previous;return;}
  renderTasks();
  $('#garden-done-heading').focus({preventScroll:true});
  const label=entries.length===1?'1 completed task':`${entries.length} completed tasks`;
  confirmChange(`Cleared ${label} from the Garden.`,latest=>{
    const cleared=new Map(Object.entries(latest.gardenClearedDone));
    let changed=false;
    for(const [id,key] of entries){
      if(cleared.get(id)!==key)continue;
      if(Object.hasOwn(previous,id))cleared.set(id,previous[id]);
      else cleared.delete(id);
      changed=true;
    }
    if(changed)latest.gardenClearedDone=Object.fromEntries(cleared);
    return changed;
  });
}
function openTaskEditor(id,anchor,defaults=null){
  if(confirmTaskEditorLeave(false))return;
  editingTaskId=id??null;
  taskDraft=defaults;
  if(workspace==='focus'&&!recapReturn)setTaskSidebar(true);
  openPanel('task-editor',anchor);
}
function openBlockEditor(id,anchor,blockId=null,defaults=null){
  if(confirmTaskEditorLeave(false))return;
  editingTaskId=id;
  editingBlockId=blockId;
  blockDraft=defaults;
  openPanel('block-editor',anchor);
}

function flexibilityFields(value){
  return `<details class="schedule-flexibility" ${value?'open':''}><summary>Scheduling flexibility</summary>
    <label>Move policy<select name="flexMode">${[['automatic','Automatic'],['fixed','Keep fixed'],['flexible','Use limits below']].map(([id,label])=>
    `<option value="${id}" ${(value?.mode||'automatic')===id?'selected':''}>${label}</option>`).join('')}</select></label>
    <div class="task-editor-grid"><label>Earliest start<input type="time" name="flexEarliest" value="${escape(value?.earliest)}"></label>
    <label>Latest finish<input type="time" name="flexLatest" value="${escape(value?.latest)}"></label></div>
    <label class="flex-tomorrow"><input type="checkbox" name="flexTomorrow" ${value?.tomorrow?'checked':''}> Can move to tomorrow</label>
    <p>Fit a task today uses these limits for suggested moves. Automatic uses the existing scheduling rules.</p>
    <p data-flex-error role="alert" hidden></p></details>`;
}
function readFlexibility(form,fields){
  const mode=fields.get('flexMode'),earliest=fields.get('flexEarliest'),latest=fields.get('flexLatest');
  if(mode==='flexible'&&earliest&&latest&&earliest>=latest){
    const error=form.querySelector('[data-flex-error]');error.hidden=false;error.textContent='Latest finish must be after earliest start.';
    error.closest('details').open=true;form.elements.flexLatest.focus();return undefined;
  }
  return blockFlexibility({mode,earliest,latest,tomorrow:fields.has('flexTomorrow')});
}
function blockEditor(){
  const task=state.tasks.find(item=>item.id===editingTaskId);
  if(!task)return header('PLANNER','Task unavailable');
  const block=task.blocks?.find(item=>item.id===editingBlockId);
  const occurrence=blockDraft?.scopeDay;
  const followUp=blockDraft?.followUp;
  const minutes=followUp?blockDraft.minutes??'':block?.minutes||blockDraft?.minutes||task.estimate||60;
  return `${header('PLANNER',followUp?'Plan follow-up':occurrence?'Edit occurrence':block?'Edit block':'Add a block')}
    ${occurrence?seriesEditLabel(occurrence,'occurrence'):''}
    <form id="block-editor-form" class="workspace-editor-form">
      <div class="workspace-editor-body">
      <p class="workspace-editor-context">${escape(task.text)}</p>
      ${followUp?`<section class="calendar-resume-context">
        ${carryoverBudgetMarkup(followUp.budget)}
        <label class="event-field">Where you stopped<input name="followUpLocation" maxlength="240" value="${escape(followUp.handoff.resumeLocation)}" placeholder="Page 42, problem 8, or chapter3.md"></label>
        <label class="event-field">Next step <span>(optional)</span><textarea name="followUpNote" rows="2" maxlength="500">${escape(followUp.handoff.resumeNote)}</textarea></label>
      </section>`:''}
      <div class="task-editor-grid">
        <div><label class="field-label" for="block-date">Date</label><input id="block-date" name="date" type="date" value="${escape(block?.date||blockDraft?.date||task.date||dayKey())}" ${blockDraft?.unlockedTask&&task.startAfter?`min="${escape(task.startAfter)}"`:''} required></div>
        <div><label class="field-label" for="block-time">Time</label><input id="block-time" name="time" type="time" value="${escape(block?.time||blockDraft?.time||task.time||'09:00')}" required></div>
      </div>
      ${tomorrowScheduleButton()}
      <label class="field-label" for="block-minutes">${followUp?'Time still needed (min)':'Duration (min)'}</label>
      <input id="block-minutes" name="minutes" type="number" min="1" max="1440" value="${minutes}" required>
      ${followUp?`<p class="panel-subtle">${escape(followUp.detail)}</p>
        <button type="button" class="text-button" data-find-follow-up-opening>Find next opening</button>
        <p class="event-error" data-follow-up-error role="alert" hidden></p>`:''}
      <div class="estimate-suggestion" data-estimate-suggestion hidden></div>
      ${schedulePreviewRegion()}
      ${!followUp?tentativeBookingField(block?.tentative||Boolean(blockDraft?.originalOccurrence&&calendarTaskBlock(task,null,blockDraft.originalOccurrence)?.tentative)):''}
      ${block||blockDraft?.originalOccurrence?moveReasonField():''}
      <label class="block-pin-override" hidden><input type="checkbox" name="overridePin" disabled> Move this pinned block and keep it pinned</label>
      <p class="event-error" id="block-pin-error" role="alert" hidden></p>
      ${blockDraft?.originalOccurrence?'':flexibilityFields(block?.flexibility)}
      </div>
      <footer class="panel-actions workspace-editor-footer">${block?'<button type="button" class="text-button workspace-editor-danger" id="delete-block">Remove block</button>':''}<button class="panel-primary" type="submit">${followUp?'Save handoff & book':'Save block'}</button></footer>
    </form>`;
}
function timerRoutines(){
  const routines=[...builtinRoutines,...state.routines];
  return `<section class="routine-section"><h3>Timer routines</h3>
    <div class="routine-list">${routines.map(routine=>`<div class="routine-row"><button type="button" data-routine="${escape(routine.id)}"><strong>${escape(routine.name)}</strong><span>${routine.phases?`${routine.phases.length} phases`:`${formatDuration(routine.focus)} / ${formatDuration(routine.rest)}`}</span></button>${routine.phases?`<button type="button" class="routine-remove" data-edit-routine="${escape(routine.id)}" aria-label="Edit ${escape(routine.name)} routine">Edit</button>`:''}${state.routines.includes(routine)?`<button type="button" class="routine-remove" data-delete-routine="${escape(routine.id)}" aria-label="Delete ${escape(routine.name)} routine">×</button>`:''}</div>`).join('')}</div>
    <form id="save-routine" class="routine-save"><label class="sr-only" for="routine-name">Routine name</label><input id="routine-name" name="name" placeholder="Name these durations" maxlength="40" required><button class="panel-primary" type="submit">Save routine</button></form>
    <button type="button" class="text-button" id="add-routine-sequence">Create a multi-phase routine</button>
  </section>`;
}

let editingRoutineId=null, goalTimer=null;
function phaseFields(phase={name:'',mode:'focus',ms:5*60000}){
  return `<li class="routine-phase-fields">
    <label>Phase name<input name="phase-name" maxlength="40" required value="${escape(phase.name)}"></label>
    <label>Type<select name="phase-mode"><option value="focus">Focus</option><option value="break" ${phase.mode==='break'?'selected':''}>Break</option></select></label>
    <label>Minutes<input name="phase-minutes" type="number" min="1" max="180" required value="${phase.ms/60000}"></label>
    <div class="phase-actions"><button type="button" data-phase-action="up" aria-label="Move phase earlier">↑</button><button type="button" data-phase-action="down" aria-label="Move phase later">↓</button><button type="button" data-phase-action="remove">Remove</button></div>
  </li>`;
}
function routineEditor(){
  const routine=state.routines.find(item=>item.id===editingRoutineId&&item.phases);
  const phases=routine?.phases||[{name:'Focus',mode:'focus',ms:25*60000},{name:'Break',mode:'break',ms:5*60000}];
  return `${header('TIMER ROUTINES',routine?'Edit routine':'Create a routine')}
    <form id="routine-editor-form">
      <label class="field-label" for="sequence-name">Routine name</label><input id="sequence-name" name="name" maxlength="40" required value="${escape(routine?.name)}">
      <ol id="routine-phases">${phases.map(phaseFields).join('')}</ol>
      <p class="panel-subtle">Each phase is ready to start when the previous one ends.</p>
      <p id="routine-editor-error" class="event-error" role="alert" hidden></p>
      <div class="panel-actions"><button type="button" class="text-button" data-phase-action="add">Add phase</button><button class="panel-primary" type="submit">Save sequence</button></div>
    </form>`;
}
function changePhaseRows(button){
  const list=$('#routine-phases'),row=button.closest('li'),action=button.dataset.phaseAction;
  if(action==='add'&&list.children.length<12){
    list.insertAdjacentHTML('beforeend',phaseFields());
    list.lastElementChild.querySelector('input').focus();
  }else if(action==='remove'&&list.children.length>2){
    const next=row.nextElementSibling||row.previousElementSibling;
    row.remove();next.querySelector('input').focus();
  }else if(action==='up'&&row?.previousElementSibling){
    list.insertBefore(row,row.previousElementSibling);button.focus();
  }else if(action==='down'&&row?.nextElementSibling){
    list.insertBefore(row.nextElementSibling,row);button.focus();
  }
  updatePhaseButtons();
}
function updatePhaseButtons(){
  const list=$('#routine-phases'),rows=[...list.children];
  rows.forEach((row,index)=>{
    row.querySelector('[data-phase-action="up"]').disabled=index===0;
    row.querySelector('[data-phase-action="down"]').disabled=index===rows.length-1;
    row.querySelector('[data-phase-action="remove"]').disabled=rows.length<=2;
  });
  $('[data-phase-action="add"]').disabled=rows.length>=12;
}
function pendingMistakeRetry(){
  return state.history.findLast(session=>session.mode==='focus'&&session.outcome==='completed'&&
    session.mistakeId&&typeof session.mistakeResult!=='boolean'&&
    state.mistakes.some(item=>item.id===session.mistakeId&&!item.retries.some(retry=>retry.sessionId===session.id)));
}
let officeRetryId='',officeRetryResult=null;
function startOfficeRetry(id){
  if(closePanel(false)===false)return;
  officeRetryId=id;officeRetryResult=null;
  visitWorkspace('focus');
  openPanel('office-retry',currentTaskButton);
}
function officeRetryMarkup(){
  const question=state.studyQuestions.find(item=>item.id===officeRetryId);
  if(!question)return header('OFFICE HOURS','Question unavailable');
  return `${header('OFFICE HOURS','Try it myself')}
    <p class="session-context-text">${escape(question.question)}</p>
    ${question.ref?`<p class="panel-subtle">${escape(question.ref)}</p>`:''}
    ${officeRetryResult===null?`<form id="office-retry-form"><label class="field-label" for="office-retry-note">What could you solve on your own? (optional)</label>
      <textarea id="office-retry-note" name="retryNote" rows="4" maxlength="2000" placeholder="What worked, or where did you stall?"></textarea><div class="panel-actions">
      <button type="submit" value="stuck" class="text-button">Still stuck</button>
      <button type="submit" value="solved" class="panel-primary">Solved independently</button></div></form>`:
      `<p role="status">Retry saved · ${officeRetryOutcome(officeRetryResult)}</p>
      <details class="session-context"><summary>Reveal office-hours answer</summary><p class="session-context-text">${escape(question.answer)}</p></details>
      <div class="panel-actions"><button type="button" class="panel-primary" data-office-question="${escape(question.id)}">View resolution</button></div>`}`;
}
function startMistakeFocus(id){
  checkCompletion();
  if(state.timer.id||state.timer.block||state.timer.sequence)return 'Finish or reset the current timer before starting a retry.';
  const item=state.mistakes.find(entry=>entry.id===id);
  if(!item)return 'This mistake is no longer available.';
  const task=state.tasks.find(entry=>entry.id===item.taskId);
  if(task?.waitingFor||waitingOn(task).length)return 'This task is waiting on something. Mark it ready before starting a retry.';
  const before=state.timer, bundle=state.activeBundle;
  pauseBundleForTask(task?.id);
  if(before.mode==='break')reset(state,'focus');
  state.timer={...state.timer,mistakeId:id,goal:''};
  startPause(state,Date.now(),task?.id??null);
  if(!persist()){
    state.timer=before;state.activeBundle=bundle;
    return 'Could not save the retry. Try again when storage is available.';
  }
  $('#exam-dialog').close();
  closePanel(false);
  visitWorkspace('focus');
  render();
  setTimeout(()=>timerButton.focus({preventScroll:true}),0);
  announce('Mistake retry started. The corrected reasoning is hidden until you finish.');
  return true;
}
function finishMistakeFocus(){
  checkCompletion();
  if(state.timer.mistakeId&&state.timer.id){
    const before=state.timer,length=state.history.length;
    record(state,'completed',Date.now(),{early:true});
    reset(state,'break');
    if(!persist()){state.timer=before;state.history.length=length;return;}
    resumeTaskId=before.taskSnapshot?.id||null;
    render();
  }
  if(pendingMistakeRetry())openPanel('mistake-retry',$('#review-retry'));
}
function renderSessionExtras(timer){
  const item=state.mistakes.find(entry=>entry.id===timer.mistakeId);
  const card=$('#focus-retry');
  card.hidden=workspace!=='focus'||!item;
  if(item&&card.dataset.mistake!==item.mistake){
    card.dataset.mistake=item.mistake;
    card.innerHTML=`<strong>Mistake retry</strong><p>${escape(item.mistake)}</p>`;
  }
  $('#finish-retry').hidden=!item;
  $('#review-retry').hidden=Boolean(timer.mistakeId)||!pendingMistakeRetry();
  $('#break-ideas').hidden=timer.mode!=='break';
  renderBreakSuggestion();
}
function mistakeRetryMarkup(){
  const session=pendingMistakeRetry();
  const item=state.mistakes.find(entry=>entry.id===session?.mistakeId);
  if(!item)return header('MISTAKE NOTEBOOK','No completed retry to review');
  return `${header('MISTAKE NOTEBOOK','How did the retry go?')}
    <p class="session-context-text">${escape(item.mistake)}</p>
    <details class="session-context"><summary>Reveal corrected reasoning</summary><p class="session-context-text">${escape(item.correction)}</p></details>
    <form id="mistake-retry-form" data-session="${escape(session.id)}">
      <div class="panel-actions"><button class="text-button" type="submit" value="stuck">Still stuck</button>
        <button class="panel-primary" type="submit" value="solved">Solved it</button></div>
    </form>`;
}
function warmupContext(){
  const task=focusedTask();
  const linked=task&&state.stickyNotes.find(note=>noteTaskIds(note).includes(task.id));
  const note=linked||(task?.projectId&&state.stickyNotes.find(note=>noteRelatedItems(note)
    .some(target=>target.kind==='project'&&target.id===task.projectId)));
  return `<div class="session-context warmup-context"><h3>Last handoff</h3>${hasHandoff(task)?handoffDetails(task):'<p>No handoff for this task yet.</p>'}
    <h3>Sticky note</h3>${note?`<p><strong>${escape(note.title||'Linked note')}</strong></p>
      ${note.body?`<p class="session-context-text">${escape(note.body)}</p>`:''}`:'<p>No linked note for this task yet.</p>'}</div>`;
}
let breakIdeaIndex=0;
function renderBreakSuggestion(){
  const suggestion=$('#break-suggestion');
  if(!suggestion)return;
  const ideas=state.timer.mode==='break'?breakIdeasThatFit(state.breakIdeas,Math.ceil(remaining(state)/1000)*1000):[];
  const idea=ideas[breakIdeaIndex%ideas.length];
  const copy=idea?`${idea.text} · ${idea.minutes} min`:state.timer.mode==='break'?'No saved idea fits the time left.':'Suggestions appear during rest.';
  if(suggestion.textContent!==copy)suggestion.textContent=copy;
  $('#next-break-idea').hidden=ideas.length<2;
}
function breakIdeasMarkup(){
  return `${header('REST','Break ideas')}
    <div class="session-context"><p id="break-suggestion" aria-live="polite"></p>
      <button type="button" id="next-break-idea" class="text-button" hidden>Another idea</button></div>
    <ul class="break-idea-list">${[...state.breakIdeas].sort((a,b)=>a.minutes-b.minutes).map(idea=>`<li>
      <span>${escape(idea.text)} · ${idea.minutes} min</span><button type="button" class="text-button" data-remove-break-idea="${escape(idea.id)}" aria-label="Remove ${escape(idea.text)}">Remove</button>
    </li>`).join('')}</ul>
    <form id="break-idea-form">
      <label class="field-label" for="break-idea-text">New idea</label><input id="break-idea-text" name="text" maxlength="160" required placeholder="Walk around the room">
      <label class="field-label" for="break-idea-length">Time needed</label>
      <select id="break-idea-length" name="minutes">${breakIdeaMinutes.map(minutes=>`<option value="${minutes}">${minutes} minutes</option>`).join('')}</select>
      <div class="panel-actions"><button class="panel-primary">Add idea</button></div>
    </form>`;
}
function saveBreakIdeas(ideas){
  const previous=state.breakIdeas;
  state.breakIdeas=ideas;
  if(!persist()){state.breakIdeas=previous;return false;}
  refreshPanel();renderBreakSuggestion();$('#break-idea-text')?.focus({preventScroll:true});
  return true;
}
function pendingFocusReview(){
  return state.history.findLast(item=>item.mode==='focus'&&item.outcome==='completed'&&item.goal&&!item.review);
}
function quickTaskCapture(){
  return `${header('PLANNER','Capture a task')}
    <form id="quick-task-capture-form"><label class="field-label" for="quick-task-line">Task in one line</label>
      <input id="quick-task-line" name="line" maxlength="300" placeholder="Review chapter 4 tomorrow for 30m" required>
      ${taskShorthandHint()}
      <div id="quick-task-details" class="calendar-resume-context" aria-live="polite" hidden></div>
      ${taskCaptureMatchRegion()}
      <div class="panel-actions"><button class="panel-primary" disabled>Add task</button></div>
    </form>`;
}
function updateQuickTask(form){
  const task=quickTask(form.elements.line.value,{},state.projects),preview=form.querySelector('#quick-task-details');
  preview.hidden=!task;
  form.querySelector('.panel-actions .panel-primary').disabled=!task;
  preview.innerHTML=task?`<h3>${escape(task.text)}</h3><p>${[
    task.date&&shortScheduleDate(task.date),task.time&&timeLabel(timeMinutes(task.time)),
    task.estimate&&minutesLabel(task.estimate),task.repeat!=='none'&&taskFrequencies[task.repeat],
    task.deadline&&'Due '+taskDeadlineLabel(task),
    state.projects.find(item=>item.id===task.projectId)?.name,taskPriority(task)===1?'Important':task.priority&&'P'+task.priorityLevel,...task.labels
  ].filter(Boolean).map(escape).join(' · ')||'Inbox · No date or duration'}</p>${task.description?`<p class="task-shorthand-note">${escape(task.description)}</p>`:''}`:'';
}
function taskShorthandHint(extra=''){
  return `<p class="task-shorthand-hint" ${extra}><code>**Task**</code> marks it important. <code>***note***</code> adds a note.</p>`;
}
function saveQuickTask(task){
  if(state.tasks.some(item=>item.id===task.id))return false;
  const previous=state.tasks;
  state.tasks=[...previous,task];
  if(persist())return true;
  state.tasks=previous;return false;
}

function openCompactQuickAdd(anchor,day,onSaved){
  if(compactQuickAdd.open)return;
  if(confirmTaskEditorLeave(false,()=>openCompactQuickAdd(anchor,day,onSaved))||closePanel(false)===false)return;
  closeTaskMenu(false);
  const filter=onSaved?'':$('#calendar-project').value;
  const project=state.projects.find(item=>item.id===filter&&!item.archived);
  const projectId=project?.id||'';
  compactQuickContext={anchor,day,projectId,onSaved,restoreScroll:keepEditorScroll()};
  compactQuickForm.reset();
  compactQuickForm.querySelector('[data-quick-add-destination]').textContent=
    `Saving to ${project?.name||'Inbox'}. Date, estimate, and reminder are optional.`;
  compactQuickForm.querySelector('[data-quick-add-viewed-date]').textContent=`Use ${shortScheduleDate(day)}`;
  compactQuickForm.querySelector('[role="alert"]').hidden=true;
  taskCaptureDecision.delete(compactQuickForm);
  updateTaskCaptureMatches(compactQuickForm);
  compactQuickAdd.showModal();
  compactQuickForm.elements.title.focus({preventScroll:true});
}
function compactQuickError(message){
  const error=compactQuickForm.querySelector('[role="alert"]');
  error.textContent=message;error.hidden=false;
}
function finishCompactQuickAdd(message,undo){
  compactQuickContext.saved={message,undo};
  compactQuickAdd.close();
}
compactQuickAdd.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(button.hasAttribute('data-close-quick-add')){compactQuickAdd.close();return;}
  if(button.hasAttribute('data-quick-add-viewed-date')){
    compactQuickForm.elements.date.value=compactQuickContext.day;
    compactQuickForm.elements.date.focus({preventScroll:true});
    return;
  }
  handleTaskCaptureClick(button);
});
compactQuickForm.addEventListener('input',event=>{
  compactQuickForm.querySelector('[role="alert"]').hidden=true;
  if(event.target.name==='title')updateTaskCaptureMatches(compactQuickForm);
});
compactQuickForm.addEventListener('submit',event=>{
  event.preventDefault();
  const draft=taskCaptureDraft(compactQuickForm);
  if(!draft){compactQuickError('Enter a task title.');compactQuickForm.elements.title.focus();return;}
  if(draft.projectId&&!state.projects.some(project=>project.id===draft.projectId&&!project.archived)){
    compactQuickError('This project is no longer available. Reopen Quick add to choose the current destination.');return;
  }
  const {date,estimate,reminder}=Object.fromEntries(new FormData(compactQuickForm));
  if(date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||dayKey(new Date(date+'T12:00:00'))!==date)){
    compactQuickError('Choose a valid task date.');return;
  }
  const reminderAt=reminder?+new Date(reminder):null;
  if(reminder&&!Number.isFinite(reminderAt)){compactQuickError('Choose a valid reminder time.');return;}
  if(!reviewTaskCapture(compactQuickForm,event.submitter))return;
  const task={...draft,id:crypto.randomUUID(),done:false,repeat:'none',date,time:'',
    estimate:estimate?Number(estimate):null,reminderAt,reminderShown:false};
  if(!saveQuickTask(task)){compactQuickError('Could not save the task on this device.');return;}
  finishCompactQuickAdd(`Added ${task.text}.`,captureAddedTask(task,state.tasks.length-1));
});
compactQuickAdd.addEventListener('close',()=>{
  const context=compactQuickContext;
  compactQuickContext=null;
  if(!context)return;
  const {saved,anchor,onSaved,restoreScroll}=context;
  if(saved)refreshTasks();
  restoreScroll();
  if(saved&&onSaved)onSaved(saved.message);
  else (anchor.isConnected?anchor:$('[data-calendar-quick-add]'))?.focus({preventScroll:true});
  if(saved)confirmChange(saved.message,saved.undo);
});

const taskCaptureMatchRegion=()=>'<section class="task-capture-matches" data-task-capture-matches aria-live="polite" hidden></section>';
const taskCaptureDecision=new WeakMap();

function taskCaptureDraft(form){
  const {elements}=form;
  if(form===compactQuickForm){
    const {text,description,important}=taskTitleShorthand(elements.title.value);
    return text?{text,description,projectId:compactQuickContext.projectId,priority:important,priorityLevel:important?1:4}:null;
  }
  if(form.matches('[data-quick-form]')){
    return quickTask(elements.name.value,{projectId:form.dataset.captureProject||''},state.projects);
  }
  if(form.id==='quick-task-capture-form')return quickTask(elements.line.value,{},state.projects);
  const editor=form.id==='task-editor-form'&&!editingTaskId;
  const calendar=form.id==='calendar-event-form'&&!form.dataset.eventId&&!form.dataset.sourceTask&&elements.entryType.value==='task';
  if(!editor&&!calendar)return null;
  const {text,description}=taskTitleShorthand(elements.title.value.replace(/\s*\n\s*/g,' '),elements.description.value);
  const firstLine=description.split(/\r?\n/,1)[0].trim();
  const thought=description&&(firstLine===text?description:`${text}\n\n${description}`);
  return text?{text,projectId:elements.projectId.value,thought:thought||text,
    contextTaskId:editor&&taskDraft?.contextTaskId,captureKey:editor&&taskDraft?.captureKey,noteId:editor&&taskDraft?.noteId,
    journalEntryIds:editor&&taskDraft?.journalEntryIds}:null;
}

function captureNextStep(task,thought){
  return [task.resumeNote?.trim(),thought].filter(Boolean).join('\n\n');
}
function taskCaptureThought(draft){
  return draft.thought||[draft.text,draft.description].filter(Boolean).join('\n\n');
}
function updateTaskCaptureMatches(form){
  const region=form?.querySelector('[data-task-capture-matches]');
  if(!region)return [];
  const draft=taskCaptureDraft(form);
  const matches=draft?likelyTaskMatches(state.tasks,draft):[];
  const data=matches.length?JSON.stringify([draft.text,draft.projectId,matches.map(task=>task.id)]):'';
  region.dataset.matchSignature=data;
  region.hidden=!matches.length;
  const message=matches.length?`<h3 tabindex="-1">Possible matches in ${escape(state.projects.find(item=>item.id===draft.projectId)?.name||'Inbox')}</h3>
    <ul>${matches.map(task=>{
      const next=captureNextStep(task,taskCaptureThought(draft));
      return `<li><strong>${escape(task.text)}</strong>${task.id===draft.contextTaskId?'<small>Captured during this task</small>':''}<div>
        <button type="button" data-attach-capture="resumeNote" data-existing-task="${escape(task.id)}"
          ${next.length>500?'disabled title="The combined next step is too long. Use Add comment."':''}>${task.resumeNote?.trim()?'Append to next step':'Use as next step'}</button>
        <button type="button" data-attach-capture="comments" data-existing-task="${escape(task.id)}">Add comment</button>
      </div></li>`;
    }).join('')}</ul><button type="button" class="text-button" data-create-separate-task>Create separate task</button>`:'';
  if(region.innerHTML!==message)region.innerHTML=message;
  return matches;
}

function reviewTaskCapture(form,submitter){
  const matches=updateTaskCaptureMatches(form);
  const reviewed=taskCaptureDecision.get(form);
  taskCaptureDecision.delete(form);
  if(!matches.length)return true;
  const region=form.querySelector('[data-task-capture-matches]');
  if(reviewed?.approved===region.dataset.matchSignature)return true;
  taskCaptureDecision.set(form,{submitter});
  region.querySelector('h3').focus();
  return false;
}

function attachTaskCapture(task,draft,field){
  const thought=taskCaptureThought(draft);
  const {captureKey,noteId}=draft;
  const note=noteId&&state.stickyNotes.find(item=>item.id===noteId);
  if(noteId&&!note||captureKey&&state.processedCaptures.includes(captureKey))return {text:'This thought is no longer available.'};
  const next=captureNextStep(task,thought);
  if(field==='resumeNote'&&next.length>500)return {text:'The combined next step is too long. Use Add comment.'};
  const journalEntries=draft.journalEntryIds;
  const capture=captureTaskChange(task,journalEntries?.length?[field,'journalEntryIds']:[field]);
  if(journalEntries?.length)task.journalEntryIds=[...new Set([...(task.journalEntryIds||[]),...journalEntries])];
  if(field==='resumeNote')task.resumeNote=next;
  else task.comments=[...(task.comments||[]),{id:crypto.randomUUID(),text:thought,at:Date.now()}];
  const undo=capture(),previousCaptures=state.processedCaptures,previousNotes=state.stickyNotes;
  if(captureKey)state.processedCaptures=[...previousCaptures,captureKey];
  const ids=note?[...new Set([...noteTaskIds(note),task.id])]:[];
  if(note)state.stickyNotes=previousNotes.map(item=>item===note?{...note,taskId:ids[0],taskIds:ids.slice(1)}:item);
  if(!persist()){
    undo(state);state.processedCaptures=previousCaptures;state.stickyNotes=previousNotes;
    return {text:'Could not save this thought on this device.'};
  }
  const restore=captureKey||note?latest=>{
    const linked=note&&latest.stickyNotes.find(item=>item.id===note.id);
    if(note&&(!linked||JSON.stringify(noteTaskIds(linked))!==JSON.stringify(ids)))return false;
    if(!undo(latest))return false;
    if(captureKey)latest.processedCaptures=latest.processedCaptures.filter(key=>key!==captureKey);
    if(linked)Object.assign(linked,{taskId:note.taskId,taskIds:note.taskIds});
    return true;
  }:undo;
  return {text:`${field==='resumeNote'?'Next step saved on':'Comment added to'} ${task.text}.`,undo:restore};
}

function useTaskCaptureMatch(button){
  const form=button.form,draft=taskCaptureDraft(form);
  const task=draft&&likelyTaskMatches(state.tasks,draft).find(item=>item.id===button.dataset.existingTask);
  if(!task){updateTaskCaptureMatches(form);announce('The matches changed. Review the updated list.');return;}
  const result=attachTaskCapture(task,draft,button.dataset.attachCapture);
  if(form===compactQuickForm){
    if(result.undo)finishCompactQuickAdd(result.text,result.undo);
    else compactQuickError(result.text);
    return;
  }
  if(!result.undo){confirmChange(result.text);return;}
  const plannerQuick=form.matches('[data-quick-form]');
  const restoreSelection=draft.noteId&&taskDraft?.noteSelection;
  if(plannerQuick){
    form.elements.name.value='';form.elements.name.dispatchEvent(new Event('input',{bubbles:true}));
  }else closePanel(!returnToCaptureInbox,true);
  refreshTasks();renderCaptures();
  if(plannerQuick)$('#planner-quick-name')?.focus({preventScroll:true});
  if(draft.noteId){stickyBoard.render();stickyBoard.restoreSelection(draft.noteId,restoreSelection);}
  if(draft.captureKey&&returnToCaptureInbox)finishCaptureFiling(result.text,result.undo);
  else confirmChange(result.text,result.undo);
}

function handleTaskCaptureClick(button){
  if(['resumeNote','comments'].includes(button.dataset.attachCapture)){
    useTaskCaptureMatch(button);return true;
  }
  if(!button.hasAttribute('data-create-separate-task'))return false;
  const form=button.form,submitter=taskCaptureDecision.get(form)?.submitter;
  taskCaptureDecision.set(form,{approved:button.closest('[data-task-capture-matches]').dataset.matchSignature});
  form.requestSubmit(submitter?.isConnected?submitter:form.querySelector('button[type="submit"],.panel-actions button.panel-primary'));
  taskCaptureDecision.delete(form);
  return true;
}
function saveSubtaskDone(subtask,done){
  const before=subtask.done;
  subtask.done=done;
  if(persist())return true;
  subtask.done=before;return false;
}
function updateFocusSubtask(input){
  const task=state.tasks.find(item=>item.id===input.dataset.subtaskParent);
  const subtask=task?.subtasks?.find(item=>item.id===input.dataset.focusSubtask);
  if(!subtask)return;
  if(!saveSubtaskDone(subtask,input.checked)){input.checked=subtask.done;return;}
  refreshTasks();
  announce(subtask.done?'Subtask completed.':'Subtask reopened.');
}
function focusSetupsMarkup(){
  const routine=[...builtinRoutines,...state.routines];
  const recent=state.focusSetups.find(item=>item.id===state.lastFocusSetupId);
  const setups=recent?[recent,...state.focusSetups.filter(item=>item!==recent)]:state.focusSetups;
  const options=items=>items.map(item=>`<option value="${escape(item.id)}">${escape(item.name)}</option>`).join('');
  return `${header('FOCUS','Focus setups')}
    ${setups.length?`<div class="routine-list">${setups.map(item=>{
      const parts=[item===recent?'Last used':'',routine.find(entry=>entry.id===item.routineId)?.name||'Unavailable routine',
        state.gardenLayouts.find(entry=>entry.id===item.layoutId)?.name||'Current Garden',
        state.soundtracks.find(entry=>entry.id===item.soundtrackId)?.name].filter(Boolean);
      return `<div class="routine-row"><button type="button" data-start-focus-setup="${escape(item.id)}"><strong>${escape(item.name)}</strong><span>${parts.map(escape).join(' · ')}</span></button></div>`;
    }).join('')}</div>`:''}
    <form id="focus-setup-form">
      <label class="field-label" for="focus-setup-name">Setup name</label><input name="name" id="focus-setup-name" maxlength="70" required>
      <label class="field-label" for="focus-setup-routine">Timer routine</label><select name="routineId" id="focus-setup-routine">${options(routine)}</select>
      <label class="field-label" for="focus-setup-layout">Garden layout</label><select name="layoutId" id="focus-setup-layout"><option value="">Current Garden</option>${options(state.gardenLayouts)}</select>
      <label class="field-label" for="focus-setup-soundtrack">Soundtrack</label><select name="soundtrackId" id="focus-setup-soundtrack"><option value="">Keep current audio</option>${options(state.soundtracks)}</select>
      <div class="panel-actions"><button class="panel-primary">Save setup</button></div>
    </form>`;
}
function startFocusSetup(id){
  checkCompletion();
  const fail=message=>{toast(message);return message;};
  if(state.timer.id)return fail('Finish or reset the current timer before starting a setup.');
  const setup=state.focusSetups.find(item=>item.id===id);
  const routine=setup&&[...builtinRoutines,...state.routines].find(item=>item.id===setup.routineId);
  const layout=setup&&state.gardenLayouts.find(item=>item.id===setup.layoutId);
  const soundtrack=setup&&state.soundtracks.find(item=>item.id===setup.soundtrackId);
  if(!routine||setup.layoutId&&!layout||setup.soundtrackId&&!soundtrack){
    return fail('A routine, layout, or soundtrack used by this setup is unavailable.');
  }
  const {timer,mediaSource,spotify,youtube,lastFocusSetupId}=state;
  const phases=routine.phases||[{name:'Focus',mode:'focus',ms:routine.focus},{name:'Rest',mode:'break',ms:routine.rest}];
  loadRoutinePhase(state,{name:routine.name,phases,...(layout?{setupLayoutId:layout.id}:{})});
  startPause(state,Date.now(),focusedTask()?.id);
  if(soundtrack){
    state.mediaSource=soundtrack.source;
    state[soundtrack.source]=soundtrack.link;
  }
  state.lastFocusSetupId=setup.id;
  if(!persist()){Object.assign(state,{timer,mediaSource,spotify,youtube,lastFocusSetupId});return 'Could not save the focus setup.';}
  snapshotLayoutId='';snapshotThrough='';renderedGardenGrowth=null;updateGardenSnapshotLabel();
  closePanel(false);render();wake();
  if(soundtrack){
    if($('#music-panel')&&(mediaSource!==soundtrack.source||({spotify,youtube})[soundtrack.source]!==soundtrack.link))mountMedia();
    openPanel('music',mediaPanelAnchor());
  }else timerButton.focus({preventScroll:true});
  toast(`${setup.name} started.`);
  return `Started focus setup · ${setup.name}.`;
}
function courseForeground(){
  const timer=state.timer;
  if(!timer.id)return {};
  const task=state.tasks.find(task=>task.id===courseSessionTaskId(timer));
  const project=state.projects.find(project=>project.id===task?.projectId&&!project.archived);
  if(timer.mode!=='focus'||!['running','paused'].includes(timer.status)||!task||!project)
    return {message:'Finish the current timer before resuming another course.'};
  if(state.courseSessions.some(item=>item.id===project.id))
    return {message:`${project.name} already has a paused session. Finish your current timer to switch.`};
  return {task,project};
}

function availableCourseTask(entry,now=new Date()){
  const context=entry.timer.courseContext;
  const task=state.tasks.find(task=>task.id===context.taskId&&task.projectId===entry.id);
  const bookable=task&&openFocusBlock({task,occurrence:context.taskDay})&&!task.excludedDays?.includes(context.taskDay);
  return bookable&&!task.waitingFor&&!taskStartsLater(task,dayKey(now))&&!(task.snoozedUntil>dayKey(now))&&!waitingOn(task).length&&
    state.projects.some(project=>project.id===entry.id&&!project.archived)?task:null;
}

function courseSessionsMarkup(){
  const {task,project,message}=courseForeground(),timer=state.timer;
  const point=courseTaskContext(task,timer)?.resumeLocation||'';
  const rows=[...state.courseSessions].sort((a,b)=>b.parkedAt-a.parkedAt).map(entry=>{
    const course=state.projects.find(project=>project.id===entry.id);
    const available=availableCourseTask(entry);
    const {handoff,reference}=entry.timer.courseContext;
    const title=course?.name||entry.projectTitle;
    return `<article class="paused-course">
      <header><div><h3>${escape(title)}</h3><p>${escape(available?.text||entry.taskTitle)}</p></div>
        <strong>${formatDuration(entry.timer.remaining)} left</strong></header>
      ${handoff?handoffDetails(handoff,true):'<p>No stopping point saved.</p>'}
      ${reference?`<p class="paused-course-reference"><span class="handoff-field-label">Pinned reference</span>${escape(reference.text.slice(0,160)||'Saved diagram')}${reference.text.length>160?'…':''}</p>`:''}
      ${available?'':'<p>This task is unavailable. You can close the paused session to keep its recorded focus.</p>'}
      <div class="panel-actions">
        <button type="submit" class="panel-primary" data-course-action="resume" data-course-id="${escape(entry.id)}" data-paused-id="${escape(entry.timer.id)}"
          ${message||!available?'disabled':''}>${task?'Park current and resume':'Resume'}</button>
        <details class="paused-course-close"><summary>Close out</summary>
          <p>Keep the focus you already logged and close this paused timer.</p>
          <button type="submit" class="text-button" data-course-action="close" data-course-id="${escape(entry.id)}" data-paused-id="${escape(entry.timer.id)}">Confirm close</button>
        </details>
      </div></article>`;
  }).join('');
  return `${header('GARDEN','Course sessions')}
    <form id="course-session-form" data-active-id="${escape(timer.id||'')}">
      ${task?`<section class="course-current"><h3>Current · ${escape(project.name)}</h3><p>${escape(task.text)}</p>
        <label class="field-label" for="course-stop-location">Where you stopped <span>(optional)</span></label>
        <input id="course-stop-location" name="location" maxlength="240" placeholder="Page 42 or problem 8" value="${escape(point)}">
        <button type="submit" data-course-action="park" class="panel-primary">Park this session</button></section>`:
        message?`<p>${escape(message)}</p>`:'<p>Start a focus timer on a task in a Planner project to park it here.</p>'}
      <p id="course-session-error" role="alert" hidden></p>
      ${rows?`<div class="paused-course-list">${rows}</div>`:'<p class="panel-subtle">No paused courses.</p>'}
    </form>`;
}

function manageCourseSession(form,button){
  if(!button)return;
  const {courseAction:action,courseId:id,pausedId}=button.dataset;
  const fail=message=>{
    const error=form.querySelector('#course-session-error');
    if(error?.isConnected){error.hidden=false;error.textContent=message;}
    else toast(message);
  };
  checkCompletion();
  const now=new Date(),timer=state.timer;
  const entry=state.courseSessions.find(item=>item.id===id&&item.timer.id===pausedId);
  const {task,project,message}=courseForeground();
  if(action!=='close'&&(timer.id||'')!==form.dataset.activeId)return fail('The current timer changed. Reopen Courses to review it.');
  if(action!=='park'&&!entry)return fail('That paused session is no longer available.');
  if(action!=='close'&&message)return fail(message);
  const target=action==='resume'&&availableCourseTask(entry,now);
  if(action==='resume'&&!target)return fail('That task is no longer ready to resume.');
  const location=form.elements.location?.value.trim()||'';
  const parked=action!=='close'&&task&&pauseCourseSession(timer,task,project,location,dayKey(new Date(timer.startedAt??+now)),+now);
  if((action==='park'||action==='resume'&&timer.id)&&!parked)return fail('The timer cannot be parked right now.');
  const {courseSessions,activeTask,activeTaskDay,activeBundle,tasks}=state, historyLength=state.history.length;
  const restore=()=>{Object.assign(state,{courseSessions,activeTask,activeTaskDay,activeBundle,timer,tasks});state.history.length=historyLength;};
  state.courseSessions=courseSessions.filter(item=>item!==entry);
  if(parked){
    state.courseSessions.unshift(parked);
    if(location)state.tasks=tasks.map(item=>item===task?{...item,resumeLocation:parked.timer.courseContext.handoff.resumeLocation}:item);
  }
  if(action==='resume'){
    state.activeTask=target.id;state.activeTaskDay=dayKey(now);
    pauseBundleForTask(target.id);
    state.timer=structuredClone(entry.timer);
    startPause(state,+now,target.id);
  }else if(action==='park'){
    pauseBundleForTask('');
    state.activeTask=null;state.activeTaskDay=null;
    reset(state,'focus');
  }else if(action==='close'){
    state.timer=structuredClone(entry.timer);
    const logged=record(state,'skipped',+now,{early:true});
    if(logged)logged.followUp='closed';
    state.timer=timer;
  }
  if(!persist()){restore();return fail('Could not save the course session.');}
  refreshTasks();wake();
  if(action==='resume'){
    closePanel(false);
    const context=state.timer.courseContext;
    if(context.handoff||context.reference)openPickup(target);
    else timerButton.focus({preventScroll:true});
    announce(`Resumed ${target.text} with ${formatDuration(state.timer.remaining)} remaining.`);
  }else{
    refreshPanel();
    const heading=$('#panel-title');
    heading.tabIndex=-1;heading.focus({preventScroll:true});
    toast(action==='park'?`Paused ${project.name}.`:'Paused session closed.');
  }
}

function unfinishedFocus(){
  const tasks=new Map(gardenTasks().map(task=>[task.id,task]));
  return incompleteFocusSessions(state.history).flatMap(session=>{
    const task=tasks.get(focusCompletionTaskId(session));
    if(!task||task.done||taskStatus(task,new Date(session.finishedAt))==='done')return [];
    return [{session,task}];
  });
}
function findFollowUpOpening(minutes,now=new Date()){
  return nextGapForBlock(gardenTasks(),state.calendarEvents,state.availability,null,minutes,now,schedulingCutoff(),state.planningCooldown);
}
function openFocusFollowUp(session,task,anchor){
  const now=new Date();
  if(!openFollowUpTask(task,session,now)){toast('This task no longer has an open session to follow up.');return;}
  const budget=focusFollowUpBudget(task,state.history,session,now);
  const opened=findFollowUpOpening(budget.minutes||15,now);
  const handoff=sessionTaskHandoffs(session).find(item=>item.taskId===task.id)?.handoff;
  const detail=budget.estimateMs?
    (budget.minutes?'Adjust the remaining time if needed.':'The estimate is covered. Enter any additional time you still need.'):
    budget.minutes?'Suggested from the time left on the previous timer. Adjust it if needed.':'Enter the time you still expect to need.';
  openBlockEditor(task.id,anchor,null,{
    date:opened?.date||dayKey(shiftDay(now,1)),time:timeValue(opened?.start??540),minutes:budget.minutes,
    followUp:{sessionId:session.id,handoff:{resumeLocation:task.resumeLocation||handoff?.resumeLocation,
      resumeNote:task.resumeNote||handoff?.resumeNote||nextFocusSubtask(task)?.text},budget,detail}
  });
}
function updateFollowUpOpening(form){
  const {minutes,date,time}=form.elements,error=form.querySelector('[data-follow-up-error]');
  if(!minutes.reportValidity())return;
  const opening=findFollowUpOpening(minutes.valueAsNumber);
  error.hidden=Boolean(opening);
  if(!opening){error.textContent='No opening fits in the next seven days. Choose a time or adjust the duration.';return;}
  date.value=opening.date;time.value=timeValue(opening.start);
  updateScheduleEditor(form);
  announce('Next opening loaded. Save to book it.');
}
function saveFollowUpEditor(form,task){
  const session=state.history.find(item=>item.id===blockDraft.followUp.sessionId);
  const {date,time,minutes,followUpLocation,followUpNote}=form.elements;
  const fail=message=>{const error=form.querySelector('[data-follow-up-error]');error.textContent=message;error.hidden=false;};
  if(!openFollowUpTask(task,session,new Date()))return fail('This session changed. Reopen it to plan a follow-up.');
  const result=scheduleFocusFollowUp(state,task,session,{date:date.value,time:time.value,minutes:minutes.valueAsNumber,
    location:followUpLocation.value,note:followUpNote.value});
  if(!result)return fail('Choose a future start and a valid duration.');
  if(!persist()){result.undo(state);return fail('Could not save the handoff and booking.');}
  const destination={taskId:task.id,blockId:result.block.id,date:result.block.date};
  closePanel(false);refreshTasks();
  if(workspace==='focus')timerButton.focus({preventScroll:true});
  confirmChange(`Follow-up booked for ${minutesLabel(result.block.minutes)}.`,result.undo,`Booked follow-up for ${task.text}`,destination);
}
function incompleteFocusMarkup(){
  const entries=unfinishedFocus();
  const ready=new Set(gardenFocusQueue().map(task=>task.id));
  return `${header('FOCUS','Incomplete sessions')}
    ${entries.length?`<div class="incomplete-session-list">${entries.map(({session,task})=>{
      const handoff=sessionTaskHandoffs(session).find(item=>item.taskId===task.id)?.handoff||sessionHandoff(task)||session.startHandoff;
      return `<section class="calendar-resume-context">
        <h3>${escape(task.text)}</h3><p>${escape(extensionTime(session.finishedAt))} · ${formatDuration(session.focusMs)} focused</p>
        ${handoff?handoffDetails(handoff):'<p>No stopping point was saved.</p>'}
        ${session.review?.next?`<p>${escape(session.review.next)}</p>`:''}
        <div class="panel-actions"><button type="button" data-incomplete-action="resume" data-session-id="${escape(session.id)}" ${state.timer.id||!ready.has(task.id)?'disabled':''}>Resume</button>
          <button type="button" data-incomplete-action="schedule" data-session-id="${escape(session.id)}">Plan follow-up</button>
          <button type="button" data-incomplete-action="close" data-session-id="${escape(session.id)}">Close out</button></div>
      </section>`;
    }).join('')}</div>`:'<p>No incomplete focus sessions to review.</p>'}`;
}
function actOnIncomplete(id,action,anchor){
  checkCompletion();
  const entry=unfinishedFocus().find(item=>item.session.id===id);
  if(!entry){refreshPanel();return;}
  const {session,task}=entry;
  const minutes=Math.min(1440,Math.max(1,Math.ceil((session.remainingMs||0)/60000)||
    Math.max(0,(task.estimate||0)-Math.floor(session.focusMs/60000))||Math.round(state.settings.focus)));
  if(action==='schedule'){
    openFocusFollowUp(session,task,lastAnchor||anchor);
    return;
  }
  const previous=state.history,originalTimer=state.timer;
  const {activeTask,activeTaskDay,activeBundle,tasks}=state;
  if(action==='resume'){
    if(state.timer.id||!gardenFocusQueue().some(item=>item.id===task.id))return;
    if(state.timer.sequence)reset(state,'focus');
    const savedHandoff=sessionTaskHandoffs(session).find(item=>item.taskId===task.id)?.handoff||sessionHandoff(session.startHandoff);
    const resume=!sessionHandoff(task)&&savedHandoff?{...task,...savedHandoff}:task;
    if(resume!==task)state.tasks=tasks.map(item=>item===task?resume:item);
    selectTaskForTimer(resume,minutes);
    toggleFocusTimer(resume);
  }
  state.history=previous.map(item=>item.id===id?{...item,followUp:action==='resume'?'resumed':'closed'}:item);
  if(!persist()){Object.assign(state,{history:previous,timer:originalTimer,activeTask,activeTaskDay,activeBundle,tasks});return;}
  if(action==='resume'){closePanel(false);refreshTasks();timerButton.focus({preventScroll:true});}
  else{
    refreshPanel();
    confirmChange('Session closed out. The task remains open.',latest=>{
      const current=latest.history.find(item=>item.id===id);
      if(current?.followUp!=='closed')return false;
      delete current.followUp;return true;
    });
  }
}
function offerSessionOutput(session){
  if(session?.mode==='focus'&&session.focusMs>0){
    state.timerFinishNotice={id:session.id,title:'Focus session ended',message:'Record what you produced during this session.'};
  }
}

function focusOutputFields(output){
  const notes=state.stickyNotes;
  const missing=output?.noteId&&!notes.some(note=>note.id===output.noteId);
  return `<label class="event-field">What did you produce?
    <textarea name="outputText" rows="3" maxlength="1000" placeholder="First draft saved, problems 1–4 solved…">${escape(output?.text)}</textarea>
    </label>
    <label class="event-field">File link or local path <span>(optional)</span>
    <input name="outputFile" maxlength="2000" value="${escape(output?.file?.value)}" placeholder="Paste a file URL or full path">
    </label>
    <label class="event-field">Sticky note <span>(optional)</span>
    <select name="outputNote"><option value="">No note linked</option>
      ${missing?`<option value="${escape(output.noteId)}" selected>Note unavailable</option>`:''}
      ${notes.map(note=>`<option value="${escape(note.id)}" ${note.id===output?.noteId?'selected':''}>${escape(note.title||note.body.trim().split(/\r?\n/)[0]?.slice(0,80)||'Untitled note')}</option>`).join('')}
    </select></label>
    <p class="event-error" data-output-error role="alert" hidden></p>`;
}

function readFocusOutput(form,allowEmpty){
  const {outputText,outputFile,outputNote}=form.elements;
  const error=form.querySelector('[data-output-error]');
  const file=sessionOutputFile(outputFile.value);
  const output=sessionOutput({text:outputText.value,file,noteId:outputNote.value});
  const message=outputFile.value.trim()&&!file?'Enter an http or https file link, or a full local path.':
    !output&&!allowEmpty?'Describe your output or link a file or note.':'';
  error.hidden=!message;
  error.textContent=message;
  if(message){
    const details=error.closest('details');
    if(details)details.open=true;
    (outputFile.value.trim()&&!file?outputFile:outputText).focus();
    return undefined;
  }
  return output;
}

function sessionOutputsWith(session,taskId,output){
  const outputs=loadSessionOutputs(session).filter(item=>item.taskId!==taskId);
  if(output)outputs.push({taskId,...output});
  return outputs;
}

const sessionOutputDate=stamp=>new Date(stamp).toLocaleString([],{dateStyle:'medium',timeStyle:'short'});
function sessionOutputContent(output){
  const note=state.stickyNotes.find(item=>item.id===output.noteId);
  const file=output.file?.kind==='path'?resourceContent(output.file)+
    '<button type="button" class="text-button" data-copy-output-path>Copy path</button>':
    output.file?`<a href="${escape(output.file.value)}" target="_blank" rel="noopener noreferrer">Open file link</a>`:'';
  return `${output.text?`<p class="session-output-text">${escape(output.text)}</p>`:''}
    ${file?`<div class="session-output-link">${file}</div>`:''}
    ${note?`<button type="button" class="text-button" data-open-sticky="${escape(note.id)}">Open note · ${escape(note.title||'Untitled note')}</button>`:
      output.noteId?'<p class="panel-subtle">Linked note unavailable.</p>':''}`;
}

function taskSessionOutputs(task){
  const records=state.history.flatMap(session=>loadSessionOutputs(session)
    .filter(output=>output.taskId===task.id).map(output=>({session,output}))).sort((a,b)=>b.session.finishedAt-a.session.finishedAt);
  if(!records.length)return '';
  return `<section class="task-detail-section" aria-labelledby="task-session-outputs"><h3 id="task-session-outputs">Session outputs</h3>
    <ul class="session-output-list">${records.map(({session,output})=>`<li>
      <time datetime="${new Date(session.finishedAt).toISOString()}">${escape(sessionOutputDate(session.finishedAt))}</time>
      ${sessionOutputContent(output)}
      <button type="button" class="text-button" data-session-output="${escape(session.id)}" data-output-task="${escape(task.id)}">Edit output</button>
    </li>`).join('')}</ul></section>`;
}

let outputEditor;
function openSessionOutput(anchor,sessionId=anchor.dataset.sessionOutput,taskId=anchor.dataset.outputTask){
  const session=state.history.find(item=>item.id===sessionId&&item.mode==='focus');
  if(!session)return;
  if(confirmTaskEditorLeave(false,()=>openSessionOutput(anchor,sessionId,taskId)))return;
  const returnTask=activePanel==='task-editor'?editingTaskId:null;
  const origin=returnTask?lastAnchor:anchor;
  outputEditor={sessionId,taskId,returnTask,origin};
  openPanel('session-output',anchor);
  if(activePanel!=='session-output')return;
  const notice=state.timerFinishNotice;
  if(notice?.id===sessionId&&!notice.acknowledged){
    notice.acknowledged=true;
    stopTimerFinish();
    if(!persist())delete notice.acknowledged;
    renderTimerFinishNotice();
  }
  visiblePanel()?.querySelector('details[open] textarea')?.focus({preventScroll:true});
}

function sessionOutputMarkup(){
  const session=state.history.find(item=>item.id===outputEditor?.sessionId&&item.mode==='focus');
  if(!session)return header('FOCUS SESSION','Session unavailable');
  const targets=sessionOutputTargets(session),saved=loadSessionOutputs(session);
  const preferred=[outputEditor.taskId,focusCompletionTaskId(session)].find(id=>targets.some(task=>task.id===id))??targets[0].id;
  return `${header('FOCUS SESSION','Log session output')}
    <p class="panel-subtle">${escape(sessionOutputDate(session.finishedAt))}</p>
    ${targets.map(({id,title})=>{
      const output=saved.find(item=>item.taskId===id);
      return `<details class="session-output-entry" ${id===preferred?'open':''}>
      <summary>${escape(state.tasks.find(task=>task.id===id)?.text||title||'Focus task')}<span data-output-saved>${output?' · Output saved':''}</span></summary>
      <form data-session-output-form data-session-id="${escape(session.id)}" data-task-id="${escape(id)}">
      ${focusOutputFields(output)}
      <div class="panel-actions">
        <button type="submit" value="remove" class="text-button" ${output?'':'hidden'}>Remove output</button>
        <button type="submit" class="panel-primary">Save output</button>
      </div></form></details>`;
    }).join('')}`;
}

function saveFocusOutput(form,remove){
  const {sessionId,taskId}=form.dataset;
  const session=state.history.find(item=>item.id===sessionId&&item.mode==='focus');
  if(!session||!sessionOutputTargets(session).some(task=>task.id===taskId)){
    toast('This session changed. Open the session again.');return;
  }
  const output=remove?null:readFocusOutput(form,false);
  if(output===undefined)return;
  const history=state.history;
  state.history=history.map(item=>item===session?{...item,outputs:sessionOutputsWith(item,taskId,output)}:item);
  if(!persist()){state.history=history;return;}
  const {returnTask,origin}=outputEditor;
  if(!returnTask&&sessionOutputTargets(session).length>1){
    form.closest('details').querySelector('[data-output-saved]').textContent=output?' · Output saved':'';
    form.querySelector('[value="remove"]').hidden=!output;
    if(remove){
      for(const name of ['outputText','outputFile','outputNote'])form.elements[name].value='';
      form.elements.outputText.focus();
    }
    confirmChange(remove?'Session output removed.':'Session output saved.');
    return;
  }
  closePanel(false);render();
  if(returnTask&&state.tasks.some(task=>task.id===returnTask))openTaskEditor(returnTask,origin);
  else (origin?.isConnected?origin:workspaceButton(workspace))?.focus({preventScroll:true});
  confirmChange(remove?'Session output removed.':'Session output saved.');
}

function focusReviewMarkup(){
  const session=pendingFocusReview();
  if(!session)return header('FOCUS','No outcomes to review');
  const taskId=focusCompletionTaskId(session)||sessionOutputTargets(session)[0].id;
  const output=loadSessionOutputs(session).find(item=>item.taskId===taskId);
  return `${header('FOCUS COMPLETE','Review your outcome')}
    <p>${escape(session.goal)}</p>
    ${session.taskTitle?`<p class="panel-subtle">${escape(session.taskTitle)}</p>`:''}
    <form id="focus-review-form" data-session="${escape(session.id)}" data-task-id="${escape(taskId)}">
      <fieldset class="focus-review-choices"><legend>How far did you get?</legend>
        <label><input type="radio" name="result" value="reached" required> Reached</label>
        <label><input type="radio" name="result" value="partial" required> Partial</label>
      </fieldset>
      <label class="field-label" for="focus-review-next">Next step</label><textarea id="focus-review-next" name="next" rows="3" maxlength="500"></textarea>
      <details class="session-output-entry"><summary>Log what you produced <span>(optional)</span></summary>${focusOutputFields(output)}</details>
      <div class="panel-actions"><button type="button" class="text-button close-panel">Later</button><button class="panel-primary" type="submit">Save review</button></div>
    </form>`;
}
function focusReviewDetails(session){
  if(!session.goal)return '';
  if(session.outcome==='skipped')return '<small class="session-review-detail">'+escape(session.goal)+'</small>';
  const result=session.review?.result==='reached'?'Reached':session.review?.result==='partial'?'Partial':'Ready to review';
  return `<small class="session-review-detail">${escape(session.goal)} · ${result}${session.review?.next?`<br>Next: ${escape(session.review.next)}`:''}</small>`;
}
let fitEnergy='';
function energyOptions(value,emptyLabel){
  return `<option value="">${emptyLabel}</option>${Object.entries(taskEnergyLevels).map(([key,label])=>
    `<option value="${key}" ${key===value?'selected':''}>${label}</option>`).join('')}`;
}
function fitTaskResults(minutes){
  if(!Number.isInteger(minutes)||minutes<1||minutes>1440)return '<p>Enter the minutes you have available.</p>';
  const tasks=tasksWithinTime(gardenFocusQueue(),minutes,fitEnergy,true);
  const locked=state.timer.block||state.timer.sequence||state.timer.mistakeId||state.timer.mode==='focus'&&state.timer.id;
  if(!tasks.length)return `<p>No ready tasks fit this window${fitEnergy?' and energy level':''}.</p>`;
  return `${locked?'<p>Finish or reset the current focus timer to choose a different task.</p>':''}
    <ul class="fit-task-results">${tasks.map(task=>`<li><button type="button" data-fit-task="${escape(task.id)}" ${locked?'disabled':''}>
      <span class="fit-task-heading"><strong>${escape(task.text)}</strong><small>P${taskPriority(task)}${task.energy?` · ${taskEnergyLevels[task.energy]}`:''}</small></span>
      ${fitTimeDetails(task,minutes)}</button></li>`).join('')}</ul>`;
}
function fitTimeDetails(task,available){
  const {minutes,restMs,spareMs}=taskTimeFit(task,available,true);
  const spare=spareMs?durationWords(spareMs):'0 min';
  const minimum=task.minimumUsefulMinutes,estimate=task.estimate;
  return `<span class="fit-time-window">${minutes} min of work · ${spare} spare</span>
    ${minimum?`<small>${minimum} min to get started${estimate?` · ${estimate} min total`:''}</small>`:''}
    ${restMs?`<small>${durationWords(restMs)} of planned rest</small>`:''}`;
}

function classFitLocked(){
  const {id,block,sequence,mistakeId}=state.timer;
  return Boolean(id||block||sequence||mistakeId);
}
const setupLengths=[5,10,15];

function canStartSetup(task){
  const timer=state.timer;
  return Boolean(task&&workspace==='focus'&&timer.mode==='focus'&&timer.status==='idle'&&
    timer.taskPlan?.stage!=='second'&&!classFitLocked());
}

function currentSetupStep(task){
  const plan=state.timer.taskPlan;
  return plan?.setupStepId&&plan.taskId===task?.id?task.subtasks?.find(item=>item.id===plan.setupStepId):null;
}

function renderFirstStep(task){
  const button=$('#focus-first-step'), step=currentSetupStep(task);
  button.hidden=!step&&(!canStartSetup(task)||hasHandoff(task));
  const label=button.querySelector('[data-first-step-label]'), text=button.querySelector('[data-first-step-text]');
  const title=step?(step.done?'Step complete':'Setup step'):'Define first step';
  if(label.textContent!==title)label.textContent=title;
  if(text.textContent!==(step?.text||''))text.textContent=step?.text||'';
  text.hidden=!step;
}

function saveFirstStep(form){
  checkCompletion();
  const now=new Date(),task=focusedTask(now),field=form.elements.step;
  const text=field.value.trim(),minutes=Number(form.elements.minutes.value);
  const error=form.querySelector('[role="alert"]');
  const fail=message=>{error.textContent=message;error.hidden=false;};
  if(task?.id!==form.dataset.taskId||!canStartSetup(task))return fail('Return to an idle focus timer on this task to start a setup session.');
  if(!text||text.length>160){field.focus();return fail('Enter a first step of up to 160 characters.');}
  if(!setupLengths.includes(minutes))return fail('Choose 5, 10, or 15 minutes.');
  const existing=task.subtasks?.find(item=>!item.done&&item.text.toLowerCase()===text.toLowerCase());
  const step=existing||{id:crypto.randomUUID(),text,done:false};
  if(!startFittedFocus(task,minutes,now,{step}))fail('The step could not be saved. Your draft is still here.');
}

function classFitResults(buffer,now=new Date()){
  if(!Number.isInteger(buffer)||buffer<0||buffer>180)return '<p>Enter a preparation buffer from 0 to 180 minutes.</p>';
  const window=calendarFocusWindow(state.calendarEvents,buffer,now);
  if(!window)return '<p>No timed commitment in the next seven days. Use Find a task by time to set your own window.</p>';
  const {event,ongoing,minutes}=window;
  const date=new Date(event.start);
  const time=date.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
  const when=dayKey(date)===dayKey(now)?time:`${shortScheduleDate(dayKey(date))} · ${time}`;
  if(ongoing)return `<p><strong>${escape(event.title)}</strong> is on your calendar now.</p>`;
  const tasks=focusWindowTasks(gardenFocusQueue(now),minutes),locked=classFitLocked();
  return `<p><strong>${escape(event.title)}</strong> starts ${escape(when)}.</p><p>${minutesLabel(minutes)} available after your preparation buffer.</p>
    ${locked?'<p>Finish or reset the current timer to start another task.</p>':''}
    ${tasks.length?`<ul class="fit-task-results">${tasks.map(task=>`<li><button type="button" data-class-fit-task="${escape(task.id)}" ${locked?'disabled':''}>
      <span class="fit-task-heading"><strong>${escape(task.text)}</strong><small>Start focus</small></span>
      ${fitTimeDetails(task,minutes)}</button></li>`).join('')}</ul>`:'<p>No ready tasks fit this window.</p>'}`;
}
function updateClassFitResults(){
  const field=$('#class-buffer'),results=$('#class-fit-results');
  if(!field||!results)return;
  const content=classFitResults(field.valueAsNumber);
  if(results.dataset.markup!==content){results.innerHTML=content;results.dataset.markup=content;}
}
function startClassFitTask(id,buffer){
  checkCompletion();
  const now=new Date();
  if(classFitLocked()||!Number.isInteger(buffer)||buffer<0||buffer>180)return;
  const slot=calendarFocusWindow(state.calendarEvents,buffer,now);
  const task=slot&&!slot.ongoing&&focusWindowTasks(gardenFocusQueue(now),slot.minutes).find(item=>item.id===id);
  if(!task){updateClassFitResults();toast('The available time changed. Pick a task that still fits.');return;}
  startFittedFocus(task,taskTimeFit(task,slot.minutes,true).minutes,now,{buffer});
}
function startFittedFocus(task,minutes,now,{buffer,step,stepId,reviewed=false}={}){
  if(taskStartsLater(task,dayKey(now)))return false;
  if(!reviewed&&!step&&!stepId&&reviewFocusDisplacement(task,timerButton,()=>startFittedFocus(task,minutes,new Date(),{buffer,reviewed:true})))return true;
  const {activeTask,activeTaskDay,activeBundle,timer}=state,oldBuffer=state.settings.classBuffer;
  const subtasks=task.subtasks;
  state.activeTask=task.id;state.activeTaskDay=dayKey(now);pauseBundleForTask(task.id);
  if(buffer!==undefined)state.settings.classBuffer=buffer;
  if(step)task.subtasks=[step,...(subtasks||[]).filter(item=>item.id!==step.id)];
  if(!startTaskTiming(state,task.id,minutes,step?.id||stepId))reset(state,'focus');
  toggleFocusTimer(task,+now);
  if(!persist()){
    Object.assign(state,{activeTask,activeTaskDay,activeBundle,timer});state.settings.classBuffer=oldBuffer;
    if(step)task.subtasks=subtasks;
    return false;
  }
  closePanel(false);refreshTasks();timerButton.focus({preventScroll:true});
  announce(step?`First step saved. ${minutes}-minute setup started.`:`Focus started for ${task.text}.`);
  return true;
}

let earlyBreakReview;
function endEarlyBreak(){
  const previous=state.timer;
  checkCompletion();
  if(state.timer!==previous)return;
  const now=Date.now(),historyLength=state.history.length,result=finishBreakEarly(state,now);
  if(!result)return;
  if(!persist()){state.timer=previous;state.history.length=historyLength;toast('Could not save the shortened break.');return;}
  if(offerBatchRebooking(result.session,previous.block?.taskId))persist();
  earlyBreakReview={savedMs:result.savedMs,until:now+result.savedMs,replacing:previous.block};
  refreshTasks();wake();
  announce(`Break ended early. ${durationWords(result.savedMs)} freed.`);
  openPanel('early-break',$('#skip-timer'));
}
function earlyBreakSuggestion(now){
  const tasks=gardenTasks(),events=visibleCalendarEvents(state.calendarEvents,state.calendars,state.hiddenCalendars);
  const {minutes,next}=breakReturnWindow(tasks,events,state.availability,now,earlyBreakReview.until,{
    buffer:state.settings.classBuffer??5,cooldown:state.planningCooldown,replacing:earlyBreakReview.replacing
  });
  const task=focusWindowTasks(gardenFocusQueue(now).filter(item=>item.id!==next?.taskId),minutes)[0];
  const fit=task&&taskTimeFit(task,minutes,true);
  return {minutes,next,task,fit,step:fit?.partial?nextFocusSubtask(task):null};
}
function earlyBreakMarkup(){
  const timer=state.timer;
  const headerMarkup=header('GARDEN','Break ended early');
  const saved=`<p><strong>${durationWords(earlyBreakReview.savedMs)} freed</strong></p>`;
  if(timer.block&&timer.id){
    const task=state.tasks.find(item=>item.id===timer.block.taskId),step=nextFocusSubtask(task);
    return `${headerMarkup}${saved}<p>${task?`Focus resumed on <strong>${escape(task.text)}</strong>.`:'The next phase of your booking has started.'}</p>
      ${step?`<p>Next step · ${escape(step.text)}</p>`:''}`;
  }
  if(timer.sequence||timer.taskPlan?.stage==='second'){
    const phase=timer.sequence?.phases[timer.sequence.index];
    return `${headerMarkup}${saved}<p>${phase?`<strong>${escape(phase.name)}</strong> is ready.`:'Your next focus phase is ready.'}</p>
      <div class="panel-actions"><button class="panel-primary" type="button" id="early-break-next-phase">Continue ${phase?'routine':'focus'}</button></div>`;
  }
  const now=new Date(),{minutes,next,task,fit,step}=earlyBreakSuggestion(now);
  const boundary=next?` before ${escape(next.title)} at ${clockFormat.format(next.start)}`:' in the time you got back';
  return `${headerMarkup}${saved}
    <p>${minutes?`${minutesLabel(minutes)} available${boundary}.`:`There’s no open time right now${next?boundary:''}.`}</p>
    ${fit?`<section class="early-break-suggestion" aria-label="Suggested focus">
      <strong>${escape(task.text)}</strong><p>${step?`${minutesLabel(fit.minutes)} on ${escape(step.text)}`:
        `${minutesLabel(fit.minutes)} ${fit.partial?'to get started':'of focus'}`}${fit.restMs?` · ${durationWords(fit.restMs)} of planned rest`:''}</p>
      <div class="panel-actions"><button class="panel-primary" type="button" id="early-break-start" data-task-id="${escape(task.id)}" data-step-id="${escape(step?.id)}" data-minutes="${fit.minutes}">Start focus</button></div>
    </section>`:minutes?'<p>No ready task with an estimate or a minimum useful time fits this opening.</p>':''}`;
}
function startEarlyBreakSuggestion(button){
  checkCompletion();
  if(classFitLocked()||state.timer.mode!=='focus'){refreshPanel();return;}
  const now=new Date(),{task,fit,step}=earlyBreakSuggestion(now);
  if(!fit||task.id!==button.dataset.taskId||(step?.id||'')!==button.dataset.stepId||fit.minutes!==Number(button.dataset.minutes)){
    refreshPanel();toast('The available time changed. Review the updated suggestion.');return;
  }
  if(!startFittedFocus(task,fit.minutes,now,{stepId:step?.id}))toast('Could not save the focus session.');
}

function availableCaptures(freshNative){
  let notes=[];
  try{notes=readCaptures(storage);}catch{ /* Storage may be unavailable. */ }
  const processed=new Set(state.processedCaptures);
  const incoming=Array.isArray(freshNative)?normalizeNativeCaptures(freshNative):nativeNotes;
  return [...notes,...incoming].filter(note=>!processed.has(note.key)).sort((a,b)=>b.createdAt-a.createdAt);
}
function currentCaptureContext(){
  const now=new Date(),task=focusedTask(now);
  if(!task)return;
  const timer=state.timer;
  let block=timer.mode==='focus'&&(timer.block||timer.calendarBlock);
  if(!block){
    const active=calendarBlocks([task],now).filter(item=>{
      const slot=calendarTaskBlock(task,item.blockId,item.occurrence);
      return openFocusBlock(item)&&slot?.start<=now&&slot.end>now;
    });
    if(active.length===1)block=active[0];
  }
  const slot=block&&calendarTaskBlock(task,block.blockId,block.occurrence);
  return cleanCaptureContext({taskId:task.id,title:task.text,block:slot&&{occurrence:block.occurrence,blockId:block.blockId,
    time:timeValue(slot.start.getHours()*60+slot.start.getMinutes())}});
}
window.yinYangCaptureContext=()=>activePanel==='capture'?activeCaptureContext:currentCaptureContext();

function captureContextText(context){
  const cleaned=cleanCaptureContext(context);
  if(!cleaned)return '';
  const {title,block}=cleaned;
  return block?`${title} · ${shortScheduleDate(block.occurrence)} at ${timeLabel(timeMinutes(block.time))}`:title;
}
function captureContextMarkup(context){
  const label=captureContextText(context);
  return label?`<small class="captured-context">Captured during ${escape(label)}</small>`:'';
}
function captureCards(inbox=false){
  return availableCaptures().map(note=>`<article class="capture-card" data-capture-key="${escape(note.key)}"><p>${escape(note.text)}</p>
    ${captureContextMarkup(note.context)}
    ${inbox?`<time>${new Date(note.createdAt).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})}</time>`:''}
    <div class="capture-actions"><button type="button" data-capture-action="task">Make a task</button>
    <button type="button" data-capture-action="project">Attach to project</button>${inbox?'<button type="button" data-capture-action="link">Link to a task</button>':''}
    <button type="button" data-capture-action="notes">${inbox?'File as sticky note':'Quick Notes'}</button>
    <button type="button" data-capture-action="archive">Archive</button></div></article>`).join('');
}
function saveCaptureDestination(key,change,revert){
  change();
  state.processedCaptures.push(key);
  if(!persist()){state.processedCaptures.pop();revert();return false;}
  renderCaptures();
  return true;
}
function renderCaptures(){
  const cards=captureCards();
  $('#captured-notes').hidden=!cards;
  $('#captured-list').innerHTML=cards;
  const notesPanel=$('#notes-captures');
  if(notesPanel)notesPanel.innerHTML=cards;
  const inbox=$('#capture-inbox-list');
  if(inbox)inbox.innerHTML=captureInboxList();
  const button=$('#open-capture-inbox');
  if(button){const count=availableCaptures().length;button.textContent=count?`Note inbox (${count})`:'Note inbox';}
}

function openCaptureInbox(resetTab=true){
  if(resetTab){captureInboxTab='inbox';captureInboxIndex=0;}
  openPanel('capture-inbox',$('#open-capture-inbox'));
}
function openCapturedThought(key){
  visitWorkspace('notes');
  captureInboxTab=state.captureArchive.some(note=>note.key===key)?'archive':'inbox';
  openCaptureInbox(false);
  captureInboxIndex=[...root.querySelectorAll('#capture-inbox-list .capture-card')].findIndex(card=>card.dataset.captureKey===key);
  captureInboxFocus();
}
function promptInboxNext(){
  const note=availableCaptures().at(-1);
  if(!note)return {text:'Your note inbox is clear.'};
  const context=captureContextText(note.context);
  return {
    text:[`Oldest unsorted thought · ${extensionTime(note.createdAt)}`,note.text,
      ...(context?[`Captured during ${context}`]:[])].join('\n'),
    choices:[
      ['notes','File as sticky note'],['link','Link to a task'],['archive','Archive']
    ].map(([action,label])=>({label,run:()=>{
      const current=availableCaptures().find(item=>item.key===note.key);
      return current?actOnCapturedThought(current,action,$('#prompt-input')):'This thought is no longer unsorted. Run inbox next again.';
    }}))
  };
}
function promptOfficeQuestions(id){
  const project=id&&state.projects.find(item=>item.id===id&&!item.archived);
  if(id&&!project)return 'That project is no longer available.';
  const questions=meetingItems(state,id).filter(item=>!item.answered);
  const name=project?.name||'General',tasks=taskIndex();
  return [`Office hours · ${name} · ${questions.length} unanswered`,
    ...(questions.length?questions.map((item,index)=>
      `  ${index+1}. ${item.question}\n     Task: ${tasks.get(item.taskId)?.text||item.taskTitle||'No task linked'}${item.ref?` · Reference: ${item.ref}`:''}`):
      ['  No unanswered questions.'])
  ].join('\n');
}
function captureInboxList(){
  if(captureInboxTab==='inbox')return captureCards(true)||'<p>Your note inbox is clear.</p>';
  return [...state.captureArchive].sort((a,b)=>b.archivedAt-a.archivedAt).map(note=>
    `<article class="capture-card" data-capture-key="${escape(note.key)}"><p>${escape(note.text)}</p>${captureContextMarkup(note.context)}<div class="capture-actions">
    <button type="button" data-restore-capture="${escape(note.key)}">Return to inbox</button></div></article>`).join('')||'<p>No archived thoughts.</p>';
}
function archiveCapture(note){
  const previous=state.captureArchive;
  if(saveCaptureDestination(note.key,()=>{state.captureArchive=[...previous,{...note,archivedAt:Date.now()}];},()=>{state.captureArchive=previous;})){
    confirmChange('Thought archived.');return true;
  }
  return false;
}
function actOnCapturedThought(note,action,anchor,fromInbox=false){
  const {key}=note;
  if(action==='archive'){
    if(!archiveCapture(note))return 'Could not archive the thought on this device.';
    if(fromInbox)captureInboxFocus();
    return 'Thought archived.';
  }
  if(action==='task'){
    returnToCaptureInbox=fromInbox;
    const context=captureContextText(note.context);
    const source=state.tasks.find(task=>task.id===note.context?.taskId);
    const projectId=state.projects.some(project=>project.id===source?.projectId&&!project.archived)?source.projectId:'';
    openTaskEditor(null,anchor,{text:note.text.split(/\r?\n/)[0].slice(0,160),description:context?`${note.text}\n\nCaptured during ${context}`:note.text,captureKey:key,projectId,contextTaskId:source?.id});
    return 'Opened the task editor.';
  }
  if(action==='project'||action==='link'){
    returnToCaptureInbox=fromInbox;
    captureActionKey=key;openPanel(action==='project'?'capture-project':'capture-link',anchor);
    return action==='project'?'Choose a project to attach the thought.':'Choose a task to link the thought.';
  }
  const previous=state.stickyNotes,context=captureContextText(note.context);
  const sticky=stickyBoard.newNote(context?`${note.text}\n\nCaptured during ${context}`:note.text,'Quick capture');
  if(state.tasks.some(task=>task.id===note.context?.taskId))sticky.taskId=note.context.taskId;
  if(!saveCaptureDestination(key,()=>{state.stickyNotes=[...previous,sticky];},()=>{state.stickyNotes=previous;})){
    return 'Could not file the thought on this device.';
  }
  stickyBoard.render();
  toast('Thought saved as a sticky note.');
  if(fromInbox)captureInboxFocus();
  else (workspace==='prompt'?anchor:$('#notes-input')||gardenToolAnchor('notes')).focus({preventScroll:true});
  return 'Thought saved as a sticky note.';
}
function restoreCapture(key){
  const note=state.captureArchive.find(item=>item.key===key);
  if(!note)return;
  let newKey;
  try{newKey=storeCapture(storage,note);}catch{confirmChange('Could not return the thought to the inbox.');return;}
  const previous=state.captureArchive;
  state.captureArchive=previous.filter(item=>item!==note);
  if(!persist()){state.captureArchive=previous;storage.removeItem(newKey);return;}
  renderCaptures();confirmChange('Thought returned to the inbox.');
}
function captureInboxFocus(){
  const cards=[...root.querySelectorAll('#capture-inbox-list .capture-card')];
  captureInboxIndex=Math.max(0,Math.min(captureInboxIndex,cards.length-1));
  const target=cards[captureInboxIndex]?.querySelector('button')||$('[data-capture-inbox-tab][aria-pressed="true"]');
  target?.focus({preventScroll:true});
  cards[captureInboxIndex]?.scrollIntoView({block:'nearest'});
}
function captureInboxShortcut(event){
  if(activePanel!=='capture-inbox'||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||
    event.target.closest('input,textarea,select,[contenteditable]'))return false;
  const key=event.key.toLowerCase(), action={f:'notes',l:'link',a:'archive'}[key];
  if(!action&&!['n','p'].includes(key))return false;
  const cards=[...root.querySelectorAll('#capture-inbox-list .capture-card')];
  const focused=cards.indexOf(event.target.closest('.capture-card'));
  if(key==='n'||key==='p'){
    captureInboxIndex=focused===-1?(key==='p'?cards.length-1:0):focused+(key==='n'?1:-1);
    captureInboxFocus();
  }else if(captureInboxTab==='inbox'&&focused!==-1&&!event.repeat){
    cards[focused].querySelector(`[data-capture-action="${action}"]`)?.click();
  }
  event.preventDefault();return true;
}
function finishCaptureFiling(message,undo){
  const reopen=returnToCaptureInbox;
  returnToCaptureInbox=false;
  if(reopen){openCaptureInbox(false);captureInboxFocus();}
  else closePanel();
  confirmChange(message,undo);
}
function normalizeNativeCaptures(notes){
  return notes.filter(note=>note&&typeof note.text==='string'&&Number.isFinite(note.createdAt)&&/^[a-f0-9]{32}$/.test(note.id))
    .map(note=>({text:note.text,createdAt:note.createdAt,key:`native:${note.id}`}));
}
async function syncNativeCaptures(){
  if(adminSandbox||!captureApiAvailable||syncingCaptures||!['localhost','127.0.0.1','yin-and-yang.local'].includes(location.hostname))return;
  syncingCaptures=true;
  try{
    const response=await fetch('./api/capture-inbox',{cache:'no-store'});
    if(response.status===404){captureApiAvailable=false;return;}
    if(!response.ok)return;
    const notes=await response.json();
    if(!Array.isArray(notes))return;
    const next=normalizeNativeCaptures(notes);
    if(JSON.stringify(next)!==JSON.stringify(nativeNotes)){nativeNotes=next;renderCaptures();}
  }catch{ /* The app keeps working while the local server reconnects. */ }
  finally{syncingCaptures=false;}
}
function prerequisiteForecastMarkup(task){
  if(!task?.prerequisiteIds?.length)return '';
  const forecast=createPrerequisiteForecast(state)(task);
  if(!forecast)return '';
  const {readyAt,hold,overlap,rows,tentative,unestimated}=forecast;
  const risk=prerequisiteRiskText(forecast);
  return `<section class="prerequisite-forecast" aria-label="Prerequisite forecast">
    <h3>${readyAt?`Could start ${escape(prerequisiteForecastTime(readyAt))}`:'Start time uncertain'}</h3>
    <p>${readyAt?'Based on when the unfinished prerequisites are booked to finish.':
      overlap?'Prerequisite bookings overlap. Review those blocks to estimate a start.':
        hold?escape(hold)+'.':'Some prerequisites need more booked time or have a separate hold.'}</p>
    ${risk?`<p class="prerequisite-deadline-risk"><strong>Deadline at risk</strong> · ${escape(risk)}</p>`:''}
    ${!risk&&forecast.deadline&&forecast.need===null?'<p>Add an estimate to check how much time is needed before the deadline.</p>':''}
    ${tentative||unestimated?`<p>${tentative?'Includes tentative time. ':''}${unestimated?'For work without an estimate, the forecast assumes the booked time is enough.':''}</p>`:''}
    <ul>${rows.map(row=>`<li><strong>${escape(row.task.text)}</strong> · ${row.finish?`Booked through ${escape(prerequisiteForecastTime(row.finish))}`:
      escape(row.reason+(row.missing?` · ${minutesLabel(row.missing)} still needs a booking`:''))}</li>`).join('')}</ul>
  </section>`;
}
function taskDependencies(values){
  const selected=new Set(values.prerequisiteIds || []);
  const tasks=state.tasks.filter(task=>task.id!==values.id);
  tasks.sort((a,b)=>Number(selected.has(b.id))-Number(selected.has(a.id)) ||
    Number(a.done)-Number(b.done) || a.text.localeCompare(b.text));
  return `<details class="task-detail-property task-dependencies" ${selected.size?'open':''}>
    <summary>Waiting on${selected.size?` <small>· ${selected.size}</small>`:''}</summary>
    <div data-prerequisite-forecast></div>
    ${tasks.length?`<label class="sr-only" for="prerequisite-search">Find prerequisite tasks</label>
      <input type="search" id="prerequisite-search" placeholder="Find a task…">
      <div class="prerequisite-options">${tasks.map(task=>`<label data-prerequisite-name="${escape(task.text.toLowerCase())}">
        <input type="checkbox" name="prerequisite" value="${escape(task.id)}" ${selected.has(task.id)?'checked':''}>
        <span>${escape(task.text)}</span></label>`).join('')}</div>
      <p id="prerequisite-no-results" hidden>No matching tasks.</p>`:'<p>Add another task to set a prerequisite.</p>'}
    <p>Garden queues this task after its prerequisites are completed.</p>
    <p class="event-error" id="prerequisite-error" role="alert" hidden></p>
  </details>`;
}
function templateOptions(){
  return '<option value="">Choose a template</option>'+state.taskTemplates.map(template=>
    `<option value="${escape(template.id)}">${escape(template.name)}</option>`).join('');
}
function taskTemplateFields(isNew){
  return `<details class="task-detail-section task-templates"><summary>Task templates</summary>
    ${isNew?`<label class="field-label" for="task-template">Saved templates</label><select id="task-template">${templateOptions()}</select>
      <div class="panel-actions"><button type="button" data-template-action="apply" disabled>Use template</button>
        <button type="button" data-template-action="remove" disabled>Remove template</button></div>`:''}
    <label class="field-label" for="task-template-name">Template name</label>
    <input id="task-template-name" maxlength="100" placeholder="Use the task name">
    <button type="button" class="text-button" data-template-action="save">Save as template</button>
    <p class="event-error" id="task-template-error" role="alert" hidden></p>
    <p id="task-template-status" role="status"></p>
  </details>`;
}
function taskLabels(text){
  return [...new Set(text.split(',').map(label=>label.trim().replace(/^[@%]/,'').slice(0,40)).filter(Boolean))];
}
const appliedTypeDefaults=new WeakMap();
function applyTaskTypeDefaults(form){
  if(form?.id!=='task-editor-form'||editingTaskId)return;
  const fields=form.elements,type=taskTypeDefinition(fields.taskType.value,state.taskTypeCatalog);
  const previous=appliedTypeDefaults.get(form)||{};
  const values={estimate:type?.estimate?String(type.estimate):'',subtasks:type?.subtasks?.join('\n')||''};
  const applied=[];
  for(const [name,value] of Object.entries(values)){
    const field=fields[name];
    if(field.value!==(previous[name]??''))continue;
    if(name==='subtasks'&&field.maxLength<value.length)field.maxLength=value.length;
    field.value=previous[name]=value;
    if(value)applied.push(name==='estimate'?`${value} min estimate`:`${type.subtasks.length} ${type.subtasks.length===1?'subtask':'subtasks'}`);
  }
  appliedTypeDefaults.set(form,previous);
  form.querySelector('[data-task-type-default-status]').textContent=applied.length?`${applied.join(' · ')} from this task type.`:'';
}
function editTaskTemplate(button){
  const form=button.form, fields=form.elements;
  const picker=$('#task-template'), status=$('#task-template-status'), error=$('#task-template-error');
  const selected=state.taskTemplates.find(template=>template.id===picker?.value);
  error.hidden=true;status.textContent='';
  const action=button.dataset.templateAction;
  if(action==='apply'&&selected){
    if(!fields.title.value.trim())fields.title.value=selected.name;
    if(!fields.description.value.trim())fields.description.value=selected.description;
    if(!fields.estimate.value&&selected.estimate)fields.estimate.value=selected.estimate;
    if(!fields.cautiousEstimate.value&&validCautiousEstimate(fields.estimate.valueAsNumber,selected.cautiousEstimate)){
      fields.cautiousEstimate.value=selected.cautiousEstimate;
    }
    const labels=[...new Set([...taskLabels(fields.labels.value),...selected.labels])].join(', ');
    fields.labels.maxLength=Math.max(240,labels.length);
    fields.labels.value=labels;
    const subtasks=[...new Set([...fields.subtasks.value.split('\n').map(line=>line.trim()).filter(Boolean),...selected.subtasks])].join('\n');
    fields.subtasks.maxLength=Math.max(2000,subtasks.length);
    fields.subtasks.value=subtasks;
    fields.title.setCustomValidity('');
    updateScheduleEditor(form);
    status.textContent='Template added to this draft.';
    return;
  }
  const prior=state.taskTemplates;
  let template;
  if(action==='save'){
    if(!fields.cautiousEstimate.reportValidity())return;
    const name=$('#task-template-name').value.trim()||fields.title.value.replace(/\s+/g,' ').trim().slice(0,100);
    template=taskTemplate({
      id:crypto.randomUUID(),name,description:fields.description.value,
      labels:taskLabels(fields.labels.value),estimate:fields.estimate.valueAsNumber,cautiousEstimate:fields.cautiousEstimate.valueAsNumber,
      subtasks:[...[...form.querySelectorAll('input[name^="sub:"]')].map(input=>input.value),...fields.subtasks.value.split('\n')]
    });
    if(!template||prior.some(item=>item.name.toLowerCase()===template.name.toLowerCase())){
      error.textContent=template?'A template already uses that name.':'Enter a name for the template.';
      error.hidden=false;$('#task-template-name').focus();return;
    }
    state.taskTemplates=[...prior,template];
  }else if(action==='remove'&&selected){
    state.taskTemplates=prior.filter(item=>item!==selected);
  }else return;
  if(!persist()){state.taskTemplates=prior;return;}
  if(picker){
    picker.innerHTML=templateOptions();
    picker.value=template?.id||'';
    updateTemplateButtons(picker);
    if(action==='remove')picker.focus();
  }
  status.textContent=template?'Template saved.':'Template removed.';
}
function updateTemplateButtons(picker){
  for(const button of picker.form.querySelectorAll('[data-template-action="apply"],[data-template-action="remove"]')){
    button.disabled=!picker.value;
  }
}
function gardenTaskReadiness(task,archivedProject,now=new Date()){
  const holds=focusTaskHolds(task,dayKey(now),taskIndex(),+now);
  const reasons=holds.map(hold=>{
    if(hold.kind==='start-after')return `Available from ${shortScheduleDate(hold.day)}.`;
    if(hold.kind==='reminder')return `Returns to the queue at ${taskReminderTime(hold.at)}.`;
    if(hold.kind==='snoozed')return `Snoozed until ${shortScheduleDate(hold.day)}.`;
    if(hold.kind==='waiting')return `Waiting for ${hold.subject}.`;
    if(hold.kind==='optional-cutoff')return 'Review the optional cutoff before starting from Garden.';
    return `Blocked by ${hold.prerequisites.map(item=>item.text).join(', ')}.`;
  });
  if(archivedProject)reasons.push('This task belongs to an archived project.');
  const status=taskStatus(task,now);
  if(status!=='todo'&&!focusCalendarBlock(task,now)){
    if(status==='skipped')reasons.push('Dropped or skipped.');
    else if(status==='done')reasons.push('Already completed.');
    else if(!task.repeat||task.repeat==='none')reasons.push(`Scheduled for ${shortScheduleDate(task.date)}.`);
    else reasons.push('This repeating task has no occurrence scheduled today.');
  }
  return `<section class="task-garden-readiness" aria-labelledby="task-garden-readiness-title">
    <h3 id="task-garden-readiness-title">Garden focus queue</h3>
    ${reasons.length?`<ul>${reasons.map(reason=>`<li>${escape(reason)}</li>`).join('')}</ul>`:'<p>Available in today’s queue.</p>'}
  </section>`;
}
function taskOfficeQuestions(id){
  const questions=state.studyQuestions.filter(item=>item.taskId===id);
  if(!questions.length)return '';
  return `<details class="task-detail-section office-recent"><summary>Office-hours questions (${questions.length})</summary>
    ${questions.slice().reverse().map(q=>`<button type="button" class="text-button" data-office-question="${escape(q.id)}">${escape(q.question)}</button>`).join('')}
  </details>`;
}
function taskJournalSources(ids,source){
  if(!ids?.length)return '';
  const entries=new Map(loadJournal(storage).filter(entry=>!entry.draft||entry.digestDay).map(entry=>[entry.id,entry]));
  return `<div class="related-sticky-notes task-journal-sources"><strong>Journal source</strong>${ids.map(id=>{
    const entry=entries.get(id);
    const label=entry?`${entry.title} · ${shortScheduleDate(entry.date)}`:'';
    if(source?.entryId===id&&entry)return journalPassageLink(source,label);
    return entry?`<button type="button" data-open-journal-source="${escape(id)}">${escape(label)}</button>`:'<small>Journal entry unavailable</small>';
  }).join('')}</div>`;
}
function optionalCutoffField(task){
  return `<label class="event-field" data-optional-cutoff ${task.optional?'':'hidden'}>Only if done by
    <input type="date" name="optionalCutoff" value="${escape(task.optionalCutoff)}" ${task.optional?'':'disabled'}>
  </label>`;
}
function syncOptionalCutoff(form,taskMode=true){
  const field=form.querySelector('[data-optional-cutoff]');
  const enabled=taskMode&&form.elements.optional.checked;
  field.hidden=!enabled;
  form.elements.optionalCutoff.disabled=!enabled;
}
function optionalCutoffReview(task){
  if(!task||!optionalCutoffPassed(task,dayKey()))return '';
  return `<section class="optional-cutoff-review" aria-labelledby="optional-review-title">
    <h3 id="optional-review-title">Optional cutoff passed</h3>
    <p>Only if done by ${shortScheduleDate(task.optionalCutoff)}. Choose what to do with this task.</p>
    <div class="panel-actions">
      <button type="button" class="text-button" data-optional-decision="drop">Drop task</button>
      <button type="button" class="text-button" data-optional-decision="keep">Keep optional</button>
      <button type="button" class="panel-primary" data-optional-decision="regular">Make regular</button>
    </div>
  </section>`;
}
function resolveOptionalCutoff(decision){
  const task=state.tasks.find(item=>item.id===editingTaskId),day=dayKey();
  if(!task||!optionalCutoffPassed(task,day))return;
  if(decision==='drop'&&(focusTimerUsesTask(task.id)||state.courseSessions.some(item=>item.timer.courseContext.taskId===task.id))){
    toast('End this task’s focus session before dropping it.');return;
  }
  if(confirmTaskEditorLeave(false,()=>resolveOptionalCutoff(decision)))return;
  const capture=captureTaskChange(task,['optional','optionalCutoff','optionalDroppedFrom']);
  task.optionalCutoff='';
  if(decision==='regular')task.optional=false;
  if(decision==='drop')task.optionalDroppedFrom=day;
  const undo=capture();
  if(!persist()){undo(state);return;}
  closePanel();refreshTasks();
  confirmChange({drop:'Optional task dropped.',keep:'Kept optional without a cutoff.',regular:'Changed to a regular task.'}[decision],undo);
}
function taskEditor(){
  const task=state.tasks.find(item=>item.id===editingTaskId);
  const values=task||taskDraft||{};
  const options=Object.entries(taskFrequencies).map(([value,label])=>`<option value="${value}" ${values.repeat===value?'selected':''}>${label}</option>`).join('');
  const projects=state.projects.filter(project=>!project.archived||project.id===values.projectId);
  const project=projects.find(item=>item.id===values.projectId);
  const projectName=project?.name||'Inbox';
  const projectOptions=projects.map(project=>`<option value="${escape(project.id)}" ${project.id===values.projectId?'selected':''}>${escape(project.name)}</option>`).join('');
  const subtasks=task?.subtasks||[];
  const split=taskSplitSuggestion(state,task);
  const retryCount=task?state.mistakes.filter(item=>item.taskId===task.id&&needsRetry(item)).length:0;
  const reminder=task?.reminderAt?`${dayKey(new Date(task.reminderAt))}T${new Date(task.reminderAt).toTimeString().slice(0,5)}`:'';
  const completion=task?taskCompletionButton(task,taskOccurrence(lastAnchor),'task-detail-complete'):'';
  const labels=[...new Set([...state.plannerLabels,...state.tasks.flatMap(item=>item.labels||[])])];
  return `${header(escape(projectName),task?'Edit task':'Add task')}
    ${optionalCutoffReview(task)}
    ${task&&taskDroppedOn(task,dayKey())?'<p class="panel-subtle">Dropped after its optional cutoff.</p>':''}
    ${task?.skipped?'<p class="panel-subtle">Skipped · restore this task to put it back on your schedule.</p>':''}
    ${taskDraft?.seriesOccurrence?seriesEditLabel(taskDraft.seriesOccurrence,'series'):''}
    ${taskDraft?.seriesOccurrence&&task?.seriesSchedules?.length?'<p class="calendar-series-note">Changing the series schedule replaces earlier This and following settings. Skipped dates and booked blocks keep their dates.</p>':''}
    <form id="task-editor-form" class="workspace-editor-form">
      <div class="task-detail-grid workspace-editor-body">
        <div class="task-detail-main">
          <div class="task-name-heading">
            <label class="field-label" for="task-title">Task name</label>
            <button type="button" class="text-button" data-editor-schedule>Jump to schedule</button>
          </div>
          <textarea id="task-title" name="title" rows="2" maxlength="${Math.max(300,values.text?.length||0)}" placeholder="Task name" required>${escape(values.text)}</textarea>
          ${taskShorthandHint()}
          ${task?gardenTaskReadiness(task,project?.archived):taskCaptureMatchRegion()}
          <div class="task-calendar-options">
            <label class="task-important"><input type="checkbox" id="task-important" name="important" ${taskPriority(values)===1?'checked':''}> Important</label>
            <label class="task-optional"><input type="checkbox" name="optional" ${values.optional?'checked':''}> Optional</label>
            <label class="task-calendar-color" for="task-type">Task type
              <select id="task-type" name="taskType"><option value="">No type</option>${taskTypeOptions(state.taskTypeCatalog).map(({id:key,label})=>
                `<option value="${key}" ${values.type===key?'selected':''}>${escape(label)}</option>`).join('')}</select>
            </label>
            <label class="task-calendar-color" for="task-calendar-color">Task color
              <span class="task-color-swatch" ${taskColorAttributes(taskDisplayColor(values))} aria-hidden="true"></span>
              <select id="task-calendar-color" name="calendarColor"><option value="">Automatic</option>${Object.entries(taskCalendarColors).map(([key,label])=>
                `<option value="${key}" ${values.calendarColor===key?'selected':''}>${label}</option>`).join('')}<option value="custom" ${customCalendarColor(values.calendarColor)?'selected':''}>Custom</option></select>
            </label></div>
          ${optionalCutoffField(values)}
          ${customColorFields(values.calendarColor,!customCalendarColor(values.calendarColor))}
          ${task?'':'<p class="task-type-default-status" data-task-type-default-status role="status"></p>'}
          ${taskTemplateFields(!task)}
          <label class="field-label" for="task-description">Description</label>
          <textarea id="task-description" name="description" rows="3" maxlength="2000" placeholder="Add a description…">${escape(values.description)}</textarea>
          ${taskJournalSources(values.journalEntryIds,sessionHandoff(values)?.resumeJournal)}
          <label class="field-label" for="task-resume">Next step</label><textarea id="task-resume" name="resumeNote" rows="2" maxlength="500" placeholder="Pick up here next time…">${escape(values.resumeNote)}</textarea>
          ${handoffFields(values)}
          ${task?taskSessionOutputs(task):''}
          ${task?`<button class="text-button task-mistake-link" type="button" data-task-mistakes aria-haspopup="dialog">${retryCount?`Mistake notebook · ${retryCount} to retry`:'Mistake notebook'}</button>`:''}
          <section class="task-detail-section" aria-labelledby="task-subtask-heading">
            <h3 id="task-subtask-heading">Subtasks ${subtasks.length?`<small>${subtasks.filter(sub=>sub.done).length}/${subtasks.length}</small>`:''}</h3>
            ${subtasks.map(sub=>`<div class="task-editor-subtask"><input type="checkbox" name="done:${escape(sub.id)}" aria-label="Complete ${escape(sub.text)}" ${sub.done?'checked':''}><input name="sub:${escape(sub.id)}" aria-label="Edit subtask ${escape(sub.text)}" maxlength="160" value="${escape(sub.text)}">
              ${rubricPoints(sub.points)!==null?`<span class="rubric-points">${rubricPoints(sub.points)} pts</span>`:''}</div>`).join('')}
            <p data-rubric-progress>${rubricSummary(subtasks)}</p>
            <details class="task-rubric"><summary>Import rubric</summary><label>Rubric items<textarea name="rubricText" rows="4" maxlength="12000" placeholder="Analysis | 25&#10;Citations (10 pts)"></textarea></label>
              <button type="button" data-preview-rubric>Preview items</button><div data-rubric-preview></div></details>
            <label class="sr-only" for="task-subtasks">Add subtasks, one per line</label>
            ${split?`<aside class="split-hint"><strong>Try smaller sessions</strong><p>${split.reason} Try ${split.count} parts of about ${split.minutes} minutes.</p><button type="button" class="text-button" data-draft-parts="${split.count}" data-part-minutes="${split.minutes}">Draft subtasks</button></aside>`:''}
            <textarea id="task-subtasks" name="subtasks" rows="2" maxlength="2000" placeholder="+ Add subtasks, one per line"></textarea>
          </section>
          <section class="task-detail-section" aria-labelledby="task-comment-heading">
            <h3 id="task-comment-heading">Comments</h3>
            ${(task?.comments||[]).map(comment=>`<div class="task-editor-comment"><time>${escape(new Date(comment.at).toLocaleString())}</time><p>${escape(comment.text)}</p></div>`).join('')}
            <label class="sr-only" for="task-comment">Add a comment</label>
            <textarea id="task-comment" name="comment" rows="2" maxlength="2000" placeholder="Leave a comment…"></textarea>
          </section>
          ${task?taskOfficeQuestions(task.id):''}
        </div>
        <div class="task-detail-properties" aria-label="Task properties">
          <div class="task-detail-property task-editor-grid">
            <div><label class="field-label" for="task-project">Project</label><select id="task-project" name="projectId"><option value="">Inbox</option>${projectOptions}</select></div>
            <div><label class="field-label" for="task-section">Section</label><select id="task-section" name="sectionId">${taskSectionOptions(values.projectId,values.sectionId)}</select></div>
          </div>
          <fieldset class="task-detail-property task-detail-schedule">
            <legend>Schedule</legend>
            <div class="task-editor-grid">
              <div><label class="field-label" for="task-date">Date</label><input id="task-date" name="date" type="date" value="${escape(values.date)}"></div>
              <div><label class="field-label" for="task-time">Time</label><input id="task-time" name="time" type="time" value="${escape(values.time)}"></div>
            </div>
            ${tomorrowScheduleButton()}
            <div class="task-editor-grid">
              <div><label class="field-label" for="task-repeat">Repeat</label><select id="task-repeat" name="repeat" aria-describedby="task-repeat-hint">${options}</select></div>
              <div><label class="field-label" for="task-energy">Energy</label><select id="task-energy" name="energy">${energyOptions(values.energy,'Not set')}</select></div>
              <div><label class="field-label" for="task-estimate">Likely estimate (min)</label><input id="task-estimate" name="estimate" type="number" min="1" max="1440" step="1" value="${values.estimate??''}" placeholder="60" aria-describedby="minimum-useful-warning"></div>
              <div><label class="field-label" for="task-cautious-estimate">Cautious estimate (min)</label><input id="task-cautious-estimate" name="cautiousEstimate" type="number" min="1" max="1440" step="1" value="${values.cautiousEstimate??''}" placeholder="Optional" aria-describedby="cautious-estimate-hint cautious-estimate-error"></div>
            </div>
            <p id="cautious-estimate-hint">Use a higher estimate to see how much extra time a weekly draft would need.</p>
            <p id="cautious-estimate-error" class="event-error" role="status" hidden></p>
            <div class="task-editor-grid">
              <div><label class="field-label" for="task-minimum-useful">Minimum useful (min)</label><input id="task-minimum-useful" name="minimumUsefulMinutes" type="number" min="1" max="1440" step="1" value="${values.minimumUsefulMinutes??''}" placeholder="Optional" aria-describedby="minimum-useful-warning"></div>
            </div>
            <p id="minimum-useful-warning" role="status" hidden></p>
            <div class="estimate-suggestion" data-estimate-suggestion hidden></div>
            <p id="task-repeat-hint" ${values.repeat&&values.repeat!=='none'?'':'hidden'}>The date sets the first occurrence. Leave it blank to start today.</p>
            <div id="task-interval-field" ${values.repeat==='interval'?'':'hidden'}><label class="field-label" for="task-interval">Days between occurrences</label><input id="task-interval" name="repeatEvery" type="number" min="2" max="365" value="${values.repeatEvery||2}" ${values.repeat==='interval'?'':'disabled'}></div>
            ${tentativeBookingField(values.tentativeOccurrences?.includes(values.date))}
            ${schedulePreviewRegion()}
            ${task?.date?moveReasonField():''}
            ${flexibilityFields(values.flexibility)}
          </fieldset>
          <div class="task-detail-property">
            <div class="task-editor-grid">
              <div><label class="field-label" for="task-deadline">Deadline</label><input id="task-deadline" name="deadline" type="date" value="${escape(values.deadline)}"></div>
              <div><label class="field-label" for="task-deadline-time">Deadline time (optional)</label><input id="task-deadline-time" name="deadlineTime" type="time" value="${escape(values.deadlineTime)}" aria-describedby="task-deadline-hint"></div>
            </div>
            <p id="task-deadline-hint">A date on its own is due at the end of that day.</p>
            <label class="field-label" for="task-start-after">Start after</label>
            <input id="task-start-after" name="startAfter" type="date" value="${escape(values.startAfter)}" aria-describedby="task-start-after-hint task-start-after-warning">
            <p id="task-start-after-hint">Available starting on this date.</p>
            <p id="task-start-after-warning" class="event-error" role="status" hidden>The deadline falls before this task becomes available.</p>
            <button type="submit" value="plan-deadline" id="task-plan-deadline" class="text-button" hidden>Save and plan to deadline</button>
          </div>
          ${taskDependencies(values)}
          <div class="task-detail-property"><label class="field-label" for="task-waiting-for">Waiting for</label>
            <input id="task-waiting-for" name="waitingFor" maxlength="200" value="${escape(values.waitingFor?.subject)}" placeholder="Person, reply, or material">
            <label class="field-label" for="task-follow-up">Follow up on</label>
            <input id="task-follow-up" name="followUp" type="date" value="${escape(values.waitingFor?.followUp)}">
            <label class="field-label" for="task-decision-date">Decide on</label>
            <input id="task-decision-date" name="decisionOn" type="date" value="${escape(values.waitingFor?.decisionOn)}">
            <label class="field-label" for="task-fallback">Fallback if still waiting</label>
            <textarea id="task-fallback" name="fallback" rows="2" maxlength="500" placeholder="Use dataset B">${escape(values.waitingFor?.fallback)}</textarea>
            <p>Planner will surface your fallback on the decision date.</p></div>
          <div class="task-detail-property"><label class="field-label" for="task-snooze">Snooze until</label>
            <input id="task-snooze" name="snoozedUntil" type="date" value="${escape(values.snoozedUntil)}">
            <p>Leave blank to keep this task in the focus queue when it’s ready.</p></div>
          <div class="task-detail-property">
            <label class="field-label" for="task-priority">Priority</label><select id="task-priority" name="priorityLevel">${[1,2,3,4].map(level=>`<option value="${level}" ${level===taskPriority(values)?'selected':''}>${level===1?'P1 · Important':level===4?'P4 · Normal':`P${level}`}</option>`).join('')}</select>
          </div>
          <div class="task-detail-property">
            <label class="field-label" for="task-labels">Labels</label><input id="task-labels" name="labels" list="task-label-options" maxlength="240" value="${escape(values.labels?.join(', '))}" placeholder="reading, homework">
            <datalist id="task-label-options">${labels.map(label=>`<option value="${escape(label)}"></option>`).join('')}</datalist>
          </div>
          <div class="task-detail-property">
            <label class="field-label" for="task-reminder">Reminder</label><input id="task-reminder" name="reminder" type="datetime-local" aria-describedby="task-reminder-hint" value="${escape(reminder)}">
            <label class="task-reminder-hold"><input type="checkbox" name="reminderHold" ${values.reminderHold?'checked':''}> Hold out of the focus queue until then</label>
            <p id="task-reminder-hint">A reminder can be saved without a Calendar date or time.</p>
          </div>
        </div>
      </div>
      <footer class="panel-actions workspace-editor-footer">${task?'<button type="button" class="text-button workspace-editor-danger" id="delete-task">Delete task</button>':''}${task&&workspace==='calendar'&&!task.skipped?'<button type="button" class="text-button" data-convert-calendar-task>Change entry type</button>':''}
        ${task?taskSkipButton(task,taskOccurrence(lastAnchor)):''}${completion}<button class="panel-primary" type="submit">Save task</button></footer>
    </form>`;
}
function taskOccurrence(anchor){
  const data=anchor?.closest('[data-occurrence]')?.dataset;
  const key=data?.taskDay||data?.occurrence;
  return key?new Date(`${key}T00:00:00`):new Date();
}
const finishLabel=done=>done?'Reopen task':'Finish task';
function taskSkipButton(task,preferred){
  const day=task.skipped?preferred:taskCompletionDate(task,preferred);
  if(!day||taskStatus(task,day)==='done')return '';
  const key=dayKey(day);
  const label=task.skipped?'Restore skipped task':repeats(task)?`Skip this date · ${shortScheduleDate(key)}`:'Skip task';
  return `<button type="button" class="text-button" data-skip-task="${escape(task.id)}" data-skip-day="${key}">${escape(label)}</button>`;
}
function taskCompletionButton(task,preferred,id='',compact=false){
  const day=taskCompletionDate(task,preferred);
  if(!day)return '';
  const key=dayKey(day),done=taskStatus(task,day)==='done';
  const date=repeats(task)?shortScheduleDate(key):'';
  const shortLabel=done?'Reopen':'Finish';
  return `<button type="button" ${id?`id="${id}"`:''} class="finish-task-action" data-finish-task="${escape(task.id)}"
    data-completion-day="${key}" data-done="${done}" ${compact?`aria-label="${shortLabel} ${escape(task.text)}${date?` · ${escape(date)}`:''}"`:''}>
    <span class="finish-task-icon" aria-hidden="true">${done?'↶':'✓'}</span>
    <span data-finish-label>${compact?shortLabel:finishLabel(done)}</span>${date&&!compact?`<small>${escape(date)}</small>`:''}</button>`;
}
function updateTaskCompletionButton(){
  const button=visiblePanel()?.querySelector('#task-detail-complete,#finish-calendar-task');
  const task=button&&state.tasks.find(item=>item.id===button.dataset.finishTask);
  if(!button||!task)return;
  const done=taskStatus(task,new Date(button.dataset.completionDay+'T12:00:00'))==='done';
  button.dataset.done=String(done);
  button.querySelector('.finish-task-icon').textContent=done?'↶':'✓';
  button.querySelector('[data-finish-label]').textContent=finishLabel(done);
}

function taskSectionOptions(projectId,current){
  const sections=state.projects.find(project=>project.id===projectId)?.sections||[];
  return '<option value="">No section</option>'+sections.map(section=>`<option value="${escape(section.id)}" ${section.id===current?'selected':''}>${escape(section.name)}</option>`).join('');
}
const taskTypeSwatches={jade:'#79ab92',lake:'#72a5cc',plum:'#a28bc2',rose:'#ca8baa',amber:'#d2af65',clay:'#d1927b'};
let taskTypeEditorBaseline='';
function taskTypeEditorRow(type,newType=false){
  const color=taskTypeSwatches[type.color]||type.color;
  const title=escape(type.label||'new type');
  return `<div class="task-type-editor-row" data-type-id="${escape(type.id)}" data-original-color="${escape(type.color)}">
    <label><span class="sr-only">Type name</span><input name="label" maxlength="40" placeholder="e.g. Problem set" value="${escape(type.label)}" required></label>
    <label class="type-editor-color"><span class="sr-only">Color for ${title}</span><input type="color" name="color" value="${color}" title="Color for ${title}"></label>
    <div class="type-editor-order">
      <button type="button" data-task-type-step="-1" aria-label="Move ${title} up">↑</button>
      <button type="button" data-task-type-step="1" aria-label="Move ${title} down">↓</button>
      ${newType?'<button type="button" data-remove-new-type aria-label="Remove new type">×</button>':''}
    </div>
    <details class="task-type-default-fields"><summary>New-task defaults</summary>
      <label>Estimate (min)<input name="estimate" type="number" min="1" max="1440" step="1" value="${type.estimate??''}" placeholder="None"></label>
      <label>Default subtasks<textarea name="subtasks" rows="3" maxlength="2000" placeholder="One subtask per line">${escape(type.subtasks?.join('\n'))}</textarea></label>
    </details></div>`;
}
function taskTypesMarkup(){
  return `${header('PLANNER','Task types')}
    <form id="task-types-form" class="workspace-editor-form">
      <p class="panel-subtle">Set the group order, colors, and starting details for each task type.</p>
      <div id="task-type-editor-list">${taskTypeOptions(state.taskTypeCatalog).map(type=>taskTypeEditorRow(type)).join('')}</div>
      <p class="event-error" role="alert" hidden></p>
      <div class="panel-actions"><button type="button" class="text-button" id="add-custom-task-type">+ Add type</button>
        <button type="submit" class="panel-primary">Save task types</button></div>
    </form>`;
}
function updateTaskTypeOrderControls(){
  const list=$('#task-type-editor-list');
  for(const row of list.children){
    row.querySelector('[data-task-type-step="-1"]').disabled=row===list.firstElementChild;
    row.querySelector('[data-task-type-step="1"]').disabled=row===list.lastElementChild;
  }
}
function saveTaskTypeCatalog(form){
  const rows=[...form.querySelectorAll('[data-type-id]')].map(row=>{
    const color=row.querySelector('[name="color"]').value;
    const original=row.dataset.originalColor;
    const estimate=row.querySelector('[name="estimate"]').valueAsNumber;
    return {id:row.dataset.typeId,label:row.querySelector('[name="label"]').value.trim(),
      color:color===(taskTypeSwatches[original]||original)?original:color,
      estimate:Number.isFinite(estimate)?estimate:null,
      subtasks:row.querySelector('[name="subtasks"]').value.split('\n').map(line=>line.trim()).filter(Boolean)};
  });
  const fail=message=>{
    const error=form.querySelector('[role="alert"]');error.hidden=false;error.textContent=message;
  };
  const names=rows.map(row=>row.label.toLocaleLowerCase());
  if(names.includes(''))return fail('Enter a name for each task type.');
  if(new Set(names).size!==names.length)return fail('Give each task type a different name.');
  const long=rows.find(row=>row.subtasks.length>20||row.subtasks.some(line=>line.length>160));
  if(long)return fail(`${long.label} can have up to 20 default subtasks, each up to 160 characters.`);
  const previous=state.taskTypeCatalog;
  if(JSON.stringify(previous)!==taskTypeEditorBaseline)return fail('Task types changed in another window. Reopen this editor to review the latest list.');
  state.taskTypeCatalog=loadTaskTypeCatalog(rows);
  if(!persist()){state.taskTypeCatalog=previous;return fail('Could not save task types.');}
  closePanel(false);refreshTasks();
  ([...calendarPanel.querySelectorAll('[data-manage-task-types]')].find(button=>button.getClientRects().length)||$('#planner-heading')).focus({preventScroll:true});
  toast('Task types saved.');
}
function taskColorPicker(task){
  const color=taskCalendarColor(task.calendarColor);
  return `<fieldset class="task-color-picker" data-color-task="${escape(task.id)}">
    <legend>Task color</legend><div class="task-color-choices">
      ${Object.entries({'':'Automatic',...taskCalendarColors}).map(([value,label])=>`<button type="button" data-task-color-choice="${value}" ${taskColorAttributes(value||taskDisplayColor({...task,calendarColor:''}))} aria-pressed="${color===value}">
        <span class="task-color-swatch" aria-hidden="true"></span>${label}
      </button>`).join('')}
    </div>${customColorFields(color)}
    <button type="button" class="text-button" data-task-color-choice="custom">Apply custom color</button></fieldset>`;
}

function saveQuickTaskColor(button){
  const task=state.tasks.find(item=>item.id===button.closest('[data-color-task]').dataset.colorTask);
  if(!task)return;
  const choice=button.dataset.taskColorChoice;
  const color=choice==='custom'?customCalendarColor(button.closest('[data-color-task]').querySelector('[data-color-hex]').value):taskCalendarColor(choice);
  if(choice==='custom'&&!color){toast('Enter a hex color like #548F7D.');return;}
  const previous=task.calendarColor||'';
  if(color===previous)return;
  task.calendarColor=color;
  if(!persist()){task.calendarColor=previous;return;}

  const anchor=lastAnchor,scope=anchor?.closest('#mini-calendar,#calendar-panel,#task-sidebar');
  const {block,occurrence}=anchor?.dataset||{};
  refreshTasks();
  if(anchor&&!anchor.isConnected){
    const matches=[...(scope?.querySelectorAll('[data-task="'+CSS.escape(task.id)+'"]')||[])];
    const sameBlock=matches.find(el=>el.matches('.calendar-block,.planner-event,.calendar-all-day-task,.planner-month-task')&&
      el.dataset.block===block&&el.dataset.occurrence===occurrence);
    const taskMenuButton=matches.map(el=>el.querySelector('.task-more,.planner-task-more')).find(Boolean);
    lastAnchor=sameBlock||(activePanel==='calendar-block'?anchor:taskMenuButton||(inSchedule()?$('#planner-heading'):taskToggle));
    lastAnchor?.setAttribute('aria-expanded','true');
  }
  refreshPanel();
  visiblePanel()?.querySelector('[data-task-color-choice][aria-pressed="true"]')?.focus({preventScroll:true});
  announce(color?`Task color set to ${taskCalendarColors[color]||color.toUpperCase()}.`:'Default task color restored.');
}

function linkedBookingMarkup(task,blockId,occurrence){
  const anchorDate=new Date(occurrence+'T00:00:00');
  const items=[task,...calendarRelatedTasks(task,state.tasks,state.projects)];
  const bookings=items.flatMap(item=>{
    if(item.skipped||state.projects.some(project=>project.id===item.projectId&&project.archived))return [];
    const firstDay=nextTaskDate(item,anchorDate,true);
    const primary=firstDay&&item.date&&taskOccursOn(item,new Date(firstDay+'T00:00:00'))?
      [{date:firstDay}]:[];
    return [...primary,...(item.blocks||[])].flatMap(({id,date})=>{
      if(item===task&&(id||'')===(blockId||'')&&date===occurrence)return [];
      const slot=calendarTaskBlock(item,id,date);
      if(!slot&&(id||scheduledTaskTime(item,date)))return [];
      return [{item,id,date,slot}];
    });
  }).sort((a,b)=>a.date.localeCompare(b.date)||(+a.slot?.start||0)-(+b.slot?.start||0));
  if(!bookings.length)return '';
  return `<details class="calendar-linked-bookings" open><summary>Linked bookings · ${bookings.length}</summary>
    <ul>${bookings.map(({item,id,date,slot})=>`<li><button type="button" data-linked-booking="${escape(item.id)}"
      data-booking-id="${escape(id)}" data-booking-date="${date}"><strong>${escape(item.text)}</strong>
      <small>${escape(shortScheduleDate(date))} · ${slot?escape(calendarBlockTimeLabel({},slot)):'All day'}</small></button></li>`).join('')}</ul></details>`;
}
function calendarBlockPreview(){
  const task=state.tasks.find(item=>item.id===lastAnchor.dataset.task);
  const links=task?calendarTaskLinks(state.tasks,state.projects).get(task.id):null;
  const {block:blockId,occurrence}=lastAnchor.dataset;
  const slot=task&&calendarTaskBlock(task,blockId,occurrence);
  const hasReference=Boolean(task?.reference),resume=hasHandoff(task)||hasReference;
  const source=focusedTask(),sessionId=source&&currentHandoffSession(source.id);
  const grip='<button type="button" id="move-calendar-popup" class="icon-button" aria-label="Move popup with the arrow keys" title="Drag to move · Arrow keys when focused"><span aria-hidden="true">⠿</span></button>';
  return `${header('CALENDAR BLOCK',escape(task?.text||'Task unavailable'),grip)}
    <div class="calendar-block-popup-body" role="region" aria-label="Calendar block details" tabindex="0">
    ${slot?`<p class="block-scheduled-time">${calendarBlockTimeLabel({task,blockId,occurrence},slot)}</p>`:''}
    ${task?.deadline?`<p class="${slot&&finishesAfterDeadline(task,slot.end)?'deadline-block-warning':'panel-subtle'}">${slot&&finishesAfterDeadline(task,slot.end)?'Ends after deadline · ':''}Due ${escape(taskDeadlineLabel(task))}</p>`:''}
    ${slot?.tentative?'<p class="calendar-tentative-status">Tentative booking</p>':''}
    ${slot?.pinned?`<p class="study-block-pin-status">${icon('pin')} <strong>Pinned</strong> · Kept in place by planning tools</p>`:''}
    <p id="block-focus-time"></p>
    <p id="block-actual-focus"></p>
    ${task?.batchTaskIds?.length?batchBookingSummary(task):''}
    ${slot?`<label class="event-field" for="calendar-booking-rhythm">Block rhythm
      <select id="calendar-booking-rhythm">${Object.entries(calendarRhythms).map(([key,{label}])=>
        `<option value="${key}" ${calendarRhythm(slot.rhythm)===key?'selected':''}>${label}</option>`).join('')}</select>
    </label>`:''}
    <section id="calendar-timing-detail" aria-label="Planned versus recorded time" hidden></section>
    ${links?.size?`<ul class="calendar-task-links" aria-label="Linked work">${[...links].map(link=>`<li>${escape(link)}</li>`).join('')}</ul>`:''}
    ${task&&slot?linkedBookingMarkup(task,blockId,occurrence):''}
    <p class="task-waiting" id="block-prerequisites" hidden></p>
    ${resume?`<section class="calendar-resume-context calendar-handoff" aria-labelledby="block-handoff-title">
      <h3 id="block-handoff-title">${hasHandoff(task)?'Last handoff':'Pinned reference'}</h3>
      ${hasHandoff(task)?handoffDetails(task,true):''}
      ${hasReference?'<p class="block-reference-hint">Open Deskscape in Garden to see the pinned reference.</p>':''}
    </section>`:''}
    ${task&&sessionId&&source.id!==task.id?`<div id="block-stopping-point" data-task-id="${escape(source.id)}" data-session-id="${escape(sessionId)}">
      ${stoppingPointField(source,{named:true})}<p class="event-error" role="alert" hidden></p></div>`:''}
    ${lateBlockStartMarkup()}
    <div class="panel-actions calendar-block-actions">
      <button class="panel-primary" type="button" id="start-block-focus">${icon('play')} ${resume?'Resume focus':'Start focus'}</button>
      <button type="button" class="text-button" id="pair-calendar-task" hidden>Pair with current task</button>
      ${task?.batchTaskIds?.length?`<button type="button" data-rebook-batch="${escape(task.id)}" aria-haspopup="dialog" hidden>Rebook unchecked tasks</button>`:''}
      ${task&&!task.batchClosedChecklist?taskCompletionButton(task,taskOccurrence(lastAnchor),'finish-calendar-task'):''}
      ${task&&!task.batchClosedChecklist?taskSkipButton(task,taskOccurrence(lastAnchor)):''}
      <button type="button" class="text-button" id="edit-calendar-block">${blockId||slot?.pinned?'Edit block':'Edit task'}</button>
      ${slot?`<button type="button" class="text-button" id="toggle-task-tentative">${slot.tentative?'Confirm booking':'Mark tentative'}</button>`:''}
      ${slot?`<button type="button" class="text-button" id="toggle-study-block-pin">${slot.pinned?'Unpin block':'Pin block'}</button>`:''}
      ${lastAnchor.dataset.block?'<button type="button" class="text-button" id="edit-calendar-task">Edit task</button>':''}
    </div>
    ${task?taskColorPicker(task):''}</div>`;
}
function saveBookingRhythm(select){
  const {task:id,block,occurrence}=lastAnchor.dataset;
  const task=state.tasks.find(item=>item.id===id);
  const slot=task&&calendarTaskBlock(task,block,occurrence);
  if(!slot)return;
  const previous=calendarRhythm(slot.rhythm),next=calendarRhythm(select.value);
  if(previous===next)return;
  const capture=captureTaskChange(task,block?['blocks']:['bookingRhythm','occurrenceRhythms']);
  setCalendarBookingRhythm(task,block,occurrence,next);
  const undo=capture();
  if(!persist()){undo?.(state);select.value=previous;return;}
  refreshTasks();
  confirmChange('Block rhythm saved for your next start.',undo);
}
function toggleTaskTentative(){
  const {task:id,block,occurrence}=lastAnchor.dataset;
  const task=state.tasks.find(item=>item.id===id),slot=task&&calendarTaskBlock(task,block,occurrence);
  if(!slot)return;
  const capture=captureTaskChange(task,block?['blocks']:['tentativeOccurrences']);
  setTentativeTaskBooking(task,block,occurrence,!slot.tentative);
  const undo=capture();
  if(!persist()){undo?.(state);return;}
  finishCalendarEdit();
  confirmChange(slot.tentative?'Booking confirmed.':'Booking marked tentative.',undo);
}
function toggleStudyBlockPin(){
  const {task:id,block,occurrence}=lastAnchor.dataset;
  const task=state.tasks.find(item=>item.id===id),slot=task&&calendarTaskBlock(task,block,occurrence);
  if(!slot)return;
  const capture=captureTaskChange(task,block?['blocks']:['pinnedOccurrences']);
  const pinned=!slot.pinned;
  setStudyBlockPin(task,block,occurrence,pinned);
  const undo=capture();
  if(!persist()){undo?.(state);return;}
  finishCalendarEdit();
  confirmChange(pinned?'Study block pinned.':'Study block unpinned.',undo);
}
function extensionTime(timestamp){
  return new Date(timestamp).toLocaleString([],{
    weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',hour12:true
  });
}
function calendarExtensionPreview(){
  const plan=extensionPreview;
  if(!plan)return `${header('CALENDAR BLOCK','Extend block')}<p>This running block is no longer available to extend.</p>`;
  const task=state.tasks.find(item=>item.id===plan.taskId);
  return `${header('CALENDAR BLOCK','Add 10 minutes')}
    <p>${escape(task?.text||'Focus block')}</p>
    <dl class="calendar-extension-times">
      <div><dt>Calendar ends</dt><dd>${extensionTime(plan.plannedEnd)} → <strong>${extensionTime(plan.newPlannedEnd)}</strong></dd></div>
      ${plan.newFocusEnd!==plan.newPlannedEnd?`<div><dt>Timer ends</dt><dd>${extensionTime(plan.focusEnd)} → <strong>${extensionTime(plan.newFocusEnd)}</strong></dd></div>`:''}
    </dl>
    ${plan.conflicts.length?`<section class="calendar-resume-context"><h3>Overlaps in the extra time</h3><ul>${plan.conflicts.map(item=>
      `<li><strong>${escape(item.title)} overlaps by ${durationWords(item.overlapMs)}</strong><small>${item.type} · ${extensionTime(item.start)} – ${extensionTime(item.end)}</small></li>`).join('')}</ul></section>`:'<p>No timed commitments overlap the extra ten minutes.</p>'}
    <div class="panel-actions"><button type="button" class="text-button close-panel">Cancel</button><button type="button" class="panel-primary" id="confirm-block-extension">Extend 10 minutes</button></div>`;
}
function saveTimerExtension(minutes,now,plan){
  const {tasks,timer}=state;
  const extend=plan?extendCalendarTimer:extendTimer;
  if(!extend(state,minutes*60000,now))return false;
  if(plan)state.tasks=tasks.map(task=>task.id===plan.taskId?
    {...task,...calendarBlockDurationChange(task,plan.blockId,plan.occurrence,plan.minutes)}:task);
  if(persist())return true;
  Object.assign(state,{tasks,timer});
  return false;
}
function previewPromptExtension(minutes,reviewed){
  checkCompletion();
  const now=Date.now(),timer=state.timer,ms=minutes*60000;
  const unavailable={text:'There’s no eligible running session to extend by that amount.'};
  if(timer.status!=='running')return unavailable;
  const block=timer.block?planRunningBlockExtension(state,minutes,now):null;
  if(timer.block?!block:!canExtendTimer(state,ms,now))return unavailable;
  const focusEnd=block?.focusEnd??timer.endAt,newFocusEnd=focusEnd+ms;
  const active=timer.calendarBlock&&{...timer.calendarBlock,taskId:timer.taskSnapshot?.id};
  const conflicts=block?.conflicts??timerExtensionConflicts(state,[[focusEnd,newFocusEnd]],active);
  const title=timer.taskSnapshot?.text||(timer.mode==='focus'?focusedTask()?.text||'the focus session':'the break');
  const signature=JSON.stringify([timer.id,title,focusEnd,block,conflicts]);
  if(reviewed!==signature)return {
    text:[...(reviewed?['The schedule changed. Review the updated extension.','']:[]),
      `Extend ${title} by ${minutesLabel(minutes)}`,
      ...(block?[`Calendar ends: ${extensionTime(block.plannedEnd)} → ${extensionTime(block.newPlannedEnd)}`]:[]),
      `Session ends: ${extensionTime(focusEnd)} → ${extensionTime(newFocusEnd)}`,
      ...(conflicts.length?['Overlaps in the extra time:',...conflicts.map(item=>
        `  - ${item.title}${item.type==='Event buffer'?' (buffer)':''} · ${durationWords(item.overlapMs)} overlap`)]:['No timed overlaps in the extra time.'])].join('\n'),
    label:conflicts.length?'Extend with overlap':'Extend session',
    confirm:()=>previewPromptExtension(minutes,signature)
  };
  if(!saveTimerExtension(minutes,now,block))return {text:'Could not save the extension on this device.'};
  refreshTasks();wake();
  return {text:`${block?'Calendar block and session':'Session'} extended by ${minutesLabel(minutes)}.`};
}

function selectedBlockTiming(now){
  const {task,block,occurrence}=lastAnchor.dataset;
  const selected=state.tasks.find(item=>item.id===task);
  const slot=selected&&calendarTaskBlock(selected,block,occurrence);
  if(!slot||!openFocusBlock({task:selected,occurrence,taskDay:slot.taskDay}))return null;
  return blockFocusTiming(selected,block,occurrence,now);
}
function saveFocusPair(pair){
  checkCompletion();
  const timer=state.timer,previous=timer.replay;
  if(!setPairedFocusTask(timer,pair,Date.now()))return false;
  if(!persist()){timer.replay=previous;return false;}
  render();wake();
  toast(pair?`Also focusing on ${pair.title}.`:'Second task removed from this session.');
  return true;
}
function saveCalendarBlockFocus(task,blockId,occurrence,taskDay,timing,now,handoff){
  const slot=calendarTaskBlock(task,blockId,occurrence);
  return saveReplacementFocus(task,now,handoff,()=>startBlockFocus(state,task.id,timing.available,'ratio',now,occurrence,blockId||null,taskDay||occurrence,slot?.rhythm));
}

function saveUnbookedReplacement(task,handoff){
  const now=Date.now();
  return saveReplacementFocus(task,now,handoff,()=>{
    state.activeTask=task.id;state.activeTaskDay=dayKey(new Date(now));
    if(!startTaskTiming(state,task.id,taskFocusMinutes(task,now)))reset(state,'focus');
    toggleFocusTimer(task,now);
  });
}

function saveReplacementFocus(task,now,handoff,launch){
  if(taskStartsLater(task,dayKey(new Date(now))))return false;
  const {activeTask,activeTaskDay,activeBundle,timer}=state,historyLength=state.history.length;
  const restoreHandoff=stageStoppingPoint(handoff);
  const skipped=record(state,'skipped',now);
  pauseBundleForTask(task.id);
  launch();
  if(persist())return {skipped};
  Object.assign(state,{activeTask,activeTaskDay,activeBundle,timer});
  state.history.length=historyLength;
  restoreHandoff?.();
  return null;
}

function calendarBlockRhythm(available,rhythm){
  const focus=calendarFocusBudget(available,rhythm),rest=available-focus;
  return `${durationWords(focus)} focus${rest?` + ${durationWords(rest)} rest`:''}`;
}

let pendingFocusDisplacement=null;
function reviewFocusDisplacement(task,anchor,keep,handoff){
  const plan=displacedFocusPlan(state,gardenTasks(),task);
  if(!plan)return false;
  const {id,status,mode}=state.timer;
  pendingFocusDisplacement={taskId:task.id,plan,keep,handoff,timer:{id,status,mode}};
  openPanel('focus-displacement',anchor);
  return activePanel==='focus-displacement';
}

function displacementTime({date,start},minutes){
  return promptBlockTime({date,start,minutes});
}

function focusDisplacementMarkup(){
  const {plan,handoff}=pendingFocusDisplacement;
  const {source,target,swap,opening,minutes}=plan;
  const current=focusedTask(),sessionId=current&&currentHandoffSession(current.id);
  const incoming=minutes?displacementTime({date:plan.day,start:plan.start},minutes):'';
  return `${header('CALENDAR FOCUS','Change of plan?')}
    <p><strong>${escape(source.task.text)}</strong> is booked until ${clockFormat.format(source.slot.end)}. You’re starting <strong>${escape(target.text)}</strong>.</p>
    ${sessionId&&current.id!==target.id&&!handoff?stoppingPointField(current,{named:true}):''}
    <div class="focus-displacement-options">
      <div><button type="button" class="panel-primary" data-displaced-focus="keep">Keep the plan</button>
        <p>Start ${escape(target.text)} and record it in Actual time.</p></div>
      <div><button type="button" class="text-button" data-displaced-focus="swap" ${swap?'':'disabled'}>Swap tasks</button>
        <p>${swap?.other?`${escape(target.text)} takes ${escape(incoming)}. ${escape(source.task.text)} gets ${escape(displacementTime(swap,minutes))}.`:
          swap?`${escape(target.text)} takes ${escape(incoming)}. ${escape(source.task.text)} stays open without a replacement booking.`:
          escape(plan.reason||'The other booking is protected or too short for the displaced time.')}</p></div>
      <div><button type="button" class="text-button" data-displaced-focus="move" ${opening?'':'disabled'}>Find another slot</button>
        <p>${opening?`${escape(target.text)} takes ${escape(incoming)}. ${escape(source.task.text)} moves to ${escape(displacementTime(opening,minutes))}.`:
          escape(plan.reason||'No available slot fits the displaced time in the next seven days.')}</p></div>
    </div><p class="event-error" data-displacement-error role="alert" hidden></p>`;
}

function focusDisplacementSignature(plan,choice){
  const {source,day,start,minutes}=plan;
  const placement=choice==='swap'?plan.swap:plan.opening;
  return JSON.stringify([source.task.id,source.task.text,source.blockId,source.occurrence,+source.slot.start,+source.slot.end,day,start,minutes,
    placement?.date,placement?.start,placement?.other?.blockId,placement?.other?.occurrence,Boolean(placement)]);
}

function finishDisplacedFocusStart(message,undo){
  closePanel(false);
  if(inSchedule())closeCalendar();
  if(!durationForm.hidden)finishEdit();
  refreshTasks();wake();timerButton.focus({preventScroll:true});
  confirmChange(message,undo);
}

function applyFocusDisplacementChoice(choice){
  const pending=pendingFocusDisplacement;
  if(!pending)return;
  checkCompletion();
  const now=new Date(),target=gardenTasks().find(task=>task.id===pending.taskId),timer=state.timer;
  const fail=message=>{const error=$('[data-displacement-error]');error.textContent=message;error.hidden=false;};
  if(!target||target.done||taskDroppedOn(target,dayKey(now))||focusTaskHolds(target,dayKey(now),taskIndex(),+now).length){
    return fail('That task is no longer available for focus.');
  }
  if(Object.entries(pending.timer).some(([key,value])=>timer[key]!==value))return fail('The timer changed. Close this panel and choose the task again.');
  const input=visiblePanel().querySelector('[name="stopLocation"]'),location=input?.value;
  const current=focusedTask(),sessionId=current&&currentHandoffSession(current.id);
  const handoff=pending.handoff||(location?.trim()?{task:current,location,sessionId}:undefined);
  if(choice==='keep'){closePanel(false);pending.keep(handoff);return;}
  const plan=displacedFocusPlan(state,gardenTasks(),target,now);
  if(!plan)return fail('This booking ended or changed. You can still keep the plan and start focus.');
  if(focusDisplacementSignature(plan,choice)!==focusDisplacementSignature(pending.plan,choice)){
    pending.plan=plan;refreshPanel();
    if(input){const field=visiblePanel().querySelector('[name="stopLocation"]');if(field)field.value=location;}
    fail('The available time changed. Review the updated choices.');return;
  }
  const fields=['blocks','occurrenceTimes','occurrenceMinutes'];
  const captures=[plan.source.task,target].map(task=>captureTaskChange(task,fields));
  const booking=applyDisplacedFocus(plan,choice);
  if(!booking)return fail('That option is no longer available.');
  const undo=groupScheduleUndos(captures.map(capture=>capture()).filter(Boolean));
  if(!saveCalendarBlockFocus(target,booking.id,booking.date,booking.taskDay,{available:plan.end-now},+now,handoff)){
    undo(state);return fail('The plan and timer could not be saved. Try again.');
  }
  finishDisplacedFocusStart(choice==='swap'?'Tasks swapped. Focus started.':'Displaced work rebooked. Focus started.',undo);
}

const lateBlockChoices={end:'Keep end time',full:'Keep full duration'};

function lateBlockStartMarkup(){
  return `<section id="late-block-start" class="late-block-start" aria-labelledby="late-block-title" hidden>
    <h3 id="late-block-title">Starting late</h3>
    <div class="late-block-options">${Object.entries(lateBlockChoices).map(([choice,label])=>`
      <div class="late-block-option">
        <div id="late-block-${choice}-details"></div>
        <button type="button" class="${choice==='end'?'panel-primary':'text-button'}" id="start-late-block-${choice}"
          data-start-late-block="${choice}" aria-describedby="late-block-${choice}-details">${label}</button>
      </div>`).join('')}</div>
  </section>`;
}

function lateBlockReviewKey(plan,choice){
  const commitments=plan[choice].conflicts.map(({title,type,start,end})=>[title,type,start,end]);
  return JSON.stringify([plan.originalEnd,plan.minutes,plan.rhythm,commitments]);
}

function updateLateBlockStart(section,plan,blocked){
  section.hidden=!plan;
  if(!plan)return;
  for(const choice of Object.keys(lateBlockChoices)){
    const option=plan[choice],button=$(`#start-late-block-${choice}`),details=$(`#late-block-${choice}-details`);
    button.disabled=!option.available||blocked;
    button.dataset.lateReview=lateBlockReviewKey(plan,choice);
    const timing=option.available?`<p>Ends <strong>${extensionTime(option.endAt)}</strong></p>
      <p>${option.focusMs?durationWords(option.focusMs):'0 min'} focus · ${option.breakMs?durationWords(option.breakMs):'0 min'} break</p>`:
      '<p>The scheduled end has passed.</p>';
    const overlaps=option.conflicts.length?`<ul>${option.conflicts.map(item=>`<li><strong>${escape(item.title)}</strong>
      <small>${item.type} · ${durationWords(item.overlapMs)} overlap</small></li>`).join('')}</ul>`:
      option.available?'<p class="late-block-clear">No overlaps with timed commitments.</p>':'';
    const markup=timing+overlaps;
    if(details.dataset.markup!==markup){details.innerHTML=markup;details.dataset.markup=markup;}
  }
}

function updateBlockPreview(now){
  const timing=selectedBlockTiming(now);
  const start=$('#start-block-focus');
  const {task:id,block,occurrence}=lastAnchor.dataset;
  const task=state.tasks.find(item=>item.id===id);
  const prerequisites=waitingOn(task);
  const held=taskStartsLater(task,dayKey(new Date(now)));
  const blocked=Boolean(held||task?.waitingFor||prerequisites.length);
  start.disabled=!timing?.available||blocked;
  const slot=task&&calendarTaskBlock(task,block,occurrence);
  const rebook=$('[data-rebook-batch]');
  if(rebook)rebook.hidden=!(batchCanRebook(task)&&(slot?.end<=now||state.history.some(session=>
    session.mode==='focus'&&session.taskId===id&&session.calendarBlock?.occurrence===occurrence&&
    (session.calendarBlock?.blockId||'')===(block||''))));
  const rhythm=$('#calendar-booking-rhythm');
  if(rhythm&&rhythm!==document.activeElement)rhythm.value=calendarRhythm(slot?.rhythm);
  const late=Boolean(timing&&now>+slot.start);
  const previewKey=late?JSON.stringify([Math.floor(now/1000),slot.minutes,+slot.end,slot.rhythm,blocked]):'';
  const latePanel=$('#late-block-start');
  if(latePanel.dataset.previewKey!==previewKey){
    updateLateBlockStart(latePanel,late?lateBlockStartOptions(state,task,block,occurrence,now):null,blocked);
    latePanel.dataset.previewKey=previewKey;
  }
  start.hidden=late;
  const startText=hasHandoff(task)||task?.reference?'Resume focus':'Start focus';
  if(start.textContent.trim()!==startText)start.innerHTML=icon('play')+' '+startText;
  const timer=state.timer,last=timer.replay?.at(-1),pair=$('#pair-calendar-task');
  const isPaired=last?.pairedTask?.id===id;
  pair.hidden=!isPaired&&(!timing||blocked||!last?.taskId||last.taskId===id||
    timer.mode!=='focus'||timer.mistakeId||timer.sequence||!['running','paused','overtime'].includes(timer.status));
  const pairLabel=isPaired?'Remove from this session':last?.pairedTask?'Replace second task':'Pair with current task';
  if(pair.textContent!==pairLabel)pair.textContent=pairLabel;
  const waiting=$('#block-prerequisites');
  const waitingText=held?`Available from ${shortScheduleDate(task.startAfter)}`:task?.waitingFor?`Waiting for ${task.waitingFor.subject}`:
    prerequisites.length?`Waiting on ${prerequisites.map(item=>item.text).join(', ')}`:'';
  waiting.hidden=!waitingText;
  if(waiting.textContent!==waitingText)waiting.textContent=waitingText;
  const message=late?'':!timing?'This booking is unavailable for focus.':
    `${calendarBlockRhythm(timing.available,slot?.rhythm)} ${timing.early?'if you start now':'within the remaining block'}.`;
  const label=$('#block-focus-time');
  label.hidden=late;
  if(label.textContent!==message)label.textContent=message;
  const actual=$('#block-actual-focus');
  if(!task){actual.hidden=true;return;}
  const progress=calendarTaskProgress(task,block,occurrence,now);
  const labelText=calendarProgressLabel(progress);
  const planned=calendarTaskBlock(task,block,occurrence)?.minutes;
  const actualText=[labelText,planned&&`${minutesLabel(planned)} planned`,
    `${progress.focusMs?durationWords(progress.focusMs):'0 min'} ${progress.checkedOff?'credited at checkoff':'recorded focus'}`].filter(Boolean).join(' · ');
  if(actual.textContent!==actualText)actual.textContent=actualText;
  const timingDetail=$('#calendar-timing-detail');
  const comparison=workspace==='calendar'&&scheduleLayer==='overlay'&&blockTimingComparison(task,block,occurrence,slot,overlayFocusRecords(now));
  timingDetail.hidden=!comparison;
  if(comparison){
    const localTime=at=>dayKey(new Date(at))===occurrence?clockFormat.format(at):`${shortScheduleDate(dayKey(new Date(at)))}, ${clockFormat.format(at)}`;
    const markup=[comparison.start,comparison.end].filter(Boolean).map(({label,direction,actual,planned})=>
      `<div><strong data-direction="${direction}">${label}</strong>
        <span>${escape(localTime(planned))} planned · ${escape(localTime(actual))} recorded</span></div>`).join('');
    if(timingDetail.innerHTML!==markup)timingDetail.innerHTML=markup;
  }
}

const focusPlanViews={
  order:{title:'Focus order',empty:'No tasks are ready to focus on today.'},
  unscheduled:{title:'Unscheduled',empty:'Every unfinished task has a time booked.'},
  overdue:{title:'Overdue',empty:'No overdue tasks or deadlines.'},
  other:{title:'Later & on hold',empty:'No later or held tasks to review.'}
};
let focusPlanView='order';
let focusPlanEarlier=false;

function focusPlanTime(date,minute){
  const offset=Math.floor(minute/1440),day=shiftDay(date,offset);
  day.setMinutes(minute-offset*1440);
  return day;
}

function focusPlanGapMarkup(date,gap){
  const from=focusPlanTime(date,gap.start),to=focusPlanTime(date,gap.end);
  const day=dayKey(from),time=timeValue(from.getHours()*60+from.getMinutes());
  const endDay=dayKey(to)===day?'':` ${weekdayFormat.format(to)}`;
  const range=`${clockFormat.format(from)}–${clockFormat.format(to)}${endDay}`;
  return `<li class="focus-plan-gap"><time datetime="${day}T${time}">${day!==dayKey(date)?`<small>${weekdayFormat.format(from)}</small>`:''}</time>
    <details name="focus-plan-gaps" data-focus-gap-from="${+from}" data-focus-gap-to="${+to}">
      <summary><span><strong>${minutesLabel(gap.end-gap.start)} open</strong><small>${escape(range)}</small></span>${icon('right')}</summary>
      <div class="focus-plan-gap-results"></div>
    </details></li>`;
}

function updateFocusPlanGap(details,now){
  const from=Math.max(+details.dataset.focusGapFrom,+now),to=Number(details.dataset.focusGapTo);
  const minutes=Math.floor((to-from)/60000),results=details.querySelector('.focus-plan-gap-results');
  if(minutes<1){results.innerHTML='<p>This gap has passed.</p>';return;}
  const fits=tasksWithinTime(gardenFocusQueue(new Date(from)),minutes,'',true);
  results.innerHTML=`<p>${minutesLabel(minutes)} available after buffers.</p>
    ${fits.length?`<ul>${fits.map(task=>{
      const fit=taskTimeFit(task,minutes,true),step=fit.partial?nextFocusSubtask(task):null;
      return `<li>${step?`<strong>${escape(step.text)}</strong><small>${escape(task.text)} · ${minutesLabel(task.minimumUsefulMinutes)} to get started</small>`:
        `<strong>${escape(task.text)}</strong>${fitTimeDetails(task,minutes)}`}</li>`;
    }).join('')}</ul>`:'<p>No ready tasks with an estimate or minimum useful time fit here.</p>'}`;
}

root.addEventListener('toggle',event=>{
  if(event.target.open&&event.target.matches('[data-focus-gap-from]'))updateFocusPlanGap(event.target,new Date());
},true);

function focusPlanCalendar(date,tasks,events){
  const today=dayKey(date);
  const showTasks=!state.hiddenCalendars.includes('tasks');
  const range=focusPlanAgendaRange(date,focusPlanEarlier);
  const days=calendarAgendaWindow(showTasks?tasks:[],events,date,range.start,range.end);
  const ritualEvents=[];
  const timed=days.flatMap(({date,offset,from,to,entries})=>{
    const key=dayKey(date),items=entries.map(({block,end})=>({block,date,at:offset+block.start,end}));
    for(const ritual of scheduledRituals(state.ritualSchedules,date,'timed')){
      const {time,minutes}=state.ritualSchedules[ritual],start=timeMinutes(time);
      const end=Math.min(1440,start+minutes);
      ritualEvents.push({id:`ritual:${ritual}:${key}`,title:ritual,start:+focusPlanTime(date,start),end:+focusPlanTime(date,end)});
      if(showTasks&&end>from&&start<to)items.push({block:{ritual,start,end},date,at:offset+start,end:offset+end});
    }
    return items.map(item=>({...item,key}));
  }).sort((a,b)=>a.at-b.at||a.block.end-b.block.end);
  const gaps=focusPlanGaps(timed,days,{tasks,events:[...state.calendarEvents,...ritualEvents],
    availability:state.availability,cooldown:state.planningCooldown});
  const firstUsable=range.now+Number(date.getSeconds()>0||date.getMilliseconds()>0);
  const timeline=[...timed,...gaps.filter(gap=>gap.end>firstUsable).map(gap=>({at:Math.max(gap.start,firstUsable),gap}))]
    .sort((a,b)=>a.at-b.at);
  const calendarItem=(title,label,attrs,tone,done=false)=>
    `<button type="button" class="focus-plan-entry" ${attrs} ${tone} data-done="${done}" aria-haspopup="dialog">
      <span><strong>${escape(title)}</strong><small>${escape(label)}${done?' · Done':''}</small></span>${icon('right')}</button>`;
  const eventItem=(event,label)=>calendarItem(event.title,label,`data-focus-plan-block data-calendar-event="${escape(event.id)}" data-event-day="${escape(eventOccurrenceDay(event))}"`,calendarEventAppearance(event));
  const dayItems=allDayEvents(events,date).map(event=>eventItem(event,'All day'));
  if(showTasks){
    for(const task of unbatchedAllDayTasks(tasks,date,true)){
      dayItems.push(calendarItem(task.text,'All day',`data-edit-focus-plan-task="${escape(task.id)}"`,taskColorAttributes(taskDisplayColor(task)),taskStatus(task,date)==='done'));
    }
    const ritualsToday=renderDailyRituals(today,scheduledRituals(state.ritualSchedules,date,'allDay'),false);
    if(ritualsToday)dayItems.push(ritualsToday);
  }
  const now=`<li class="focus-plan-now"><time datetime="${today}T${timeValue(range.now)}">${timeLabel(range.now)}</time><strong>Now</strong></li>`;
  const nowIndex=timeline.findIndex(item=>item.gap?item.at>=range.now:item.at>range.now);
  return `${dayItems.length?`<section class="focus-plan-all-day" aria-label="All-day items"><h4>All day</h4>${dayItems.join('')}</section>`:''}
    <ol class="focus-plan-timeline">${timeline.map(({block,date:day,key,at,gap},index)=>{
      const marker=index===nowIndex?now:'';
      if(gap)return marker+focusPlanGapMarkup(date,{...gap,start:at});
      const {event,task,ritual,blockId,occurrence}=block;
      const label=calendarBlockTimeLabel(block);
      const item=ritual?renderDailyRituals(key,[ritual],false):event?eventItem(event,label):
        calendarItem(task.text,label,`data-focus-plan-block data-task="${escape(task.id)}" data-block="${escape(blockId)}" data-occurrence="${escape(occurrence)}" data-task-day="${escape(block.taskDay)}"`,
          taskColorAttributes(taskDisplayColor(task)),!openFocusBlock(block));
      const weekday=key===today?'':`<small>${escape(weekdayFormat.format(day))}</small>`;
      return `${marker}<li><time datetime="${key}T${timeValue(block.start)}">${weekday}${timeLabel(block.start)}</time>${item}</li>`;
    }).join('')}${nowIndex<0?now:''}</ol>
    ${timed.length?'':'<p class="workspace-empty">No timed blocks in this window.</p>'}`;
}
function scrollFocusPlanAgenda(panel,jumpToNow=false){
  const agenda=panel?.querySelector('.focus-plan-agenda');
  const target=agenda?.querySelector(jumpToNow?'.focus-plan-now':'.focus-plan-timeline');
  if(target)agenda.scrollTop+=target.getBoundingClientRect().top-agenda.getBoundingClientRect().top-5;
}

function updateFocusPlanNow(clock){
  const agenda=root.querySelector('.focus-plan-agenda'),marker=agenda?.querySelector('.focus-plan-now');
  if(!marker)return;
  const time=marker.firstElementChild,minute=clock.getHours()*60+clock.getMinutes();
  const stamp=`${dayKey(clock)}T${timeValue(minute)}`;
  if(time.dateTime===stamp)return;
  time.dateTime=stamp;
  time.textContent=timeLabel(minute);

  const timeline=marker.parentElement;
  const rows=[...timeline.children].filter(row=>row!==marker);
  const next=rows.find(row=>{
    const start=row.firstElementChild.dateTime;
    return start>stamp||start===stamp&&row.classList.contains('focus-plan-gap');
  })||null;
  if(next===marker.nextElementSibling)return;

  const {top,bottom}=agenda.getBoundingClientRect();
  const previous=marker.getBoundingClientRect();
  const following=previous.top>=top&&previous.bottom<=bottom;
  const anchor=following?null:rows.find(row=>row.getBoundingClientRect().bottom>top);
  const anchorTop=anchor?.getBoundingClientRect().top;
  timeline.insertBefore(marker,next);
  if(anchor)agenda.scrollTop+=anchor.getBoundingClientRect().top-anchorTop;
  if(following){
    const position=marker.getBoundingClientRect();
    if(position.bottom>bottom)agenda.scrollTop+=position.bottom-bottom+5;
    else if(position.top<top)agenda.scrollTop+=position.top-top-5;
  }
}

function focusTaskPicker(){
  const date=new Date(),today=dayKey(date),current=focusedTask(),tasks=gardenTasks().filter(task=>!task.batchClosedChecklist);
  const tasksById=taskIndex(),queue=gardenFocusQueue(date,tasks,tasksById);
  const events=visibleCalendarEvents(state.calendarEvents,state.calendars,state.hiddenCalendars);
  const blocks=calendarBlocks(tasks,date,events),work=focusPlanWork(tasks,queue,blocks,date);
  const pinned=state.focusPins?.day===today&&state.focusPins.ids.length>0;
  const ordering=focusPlanView==='order',rows=work[focusPlanView],view=focusPlanViews[focusPlanView];
  const choices=rows.map(({task,due,booked,next,todayStart,ready},index)=>{
    const selected=task.id===current?.id,id=escape(task.id),title=escape(task.text);
    const [hold]=ready?[]:focusTaskHolds(task,today,tasksById,+date);
    const holdLabel=hold?.kind==='start-after'?`Available from ${shortScheduleDate(hold.day)}`:
      hold?.kind==='reminder'?`Reminder · ${taskReminderTime(hold.at)}`:hold?.kind==='snoozed'?`Snoozed until ${shortScheduleDate(hold.day)}`:
      hold?.kind==='waiting'?(hold.subject?`Waiting for ${hold.subject}`:'Waiting for a reply or material'):hold?.kind==='blocked'?'Blocked by prerequisites':
      hold?.kind==='optional-cutoff'?'Review optional cutoff':
      !ready&&state.courseSessions.some(item=>item.timer.courseContext.taskId===task.id)?'Paused session':'';
    const dateLabel=todayStart!==undefined?timeLabel(todayStart):booked?`Booked ${shortScheduleDate(booked)}`:
      next===today?'Due today':next>today?shortScheduleDate(next):'No time set';
    const details=[dateLabel,holdLabel,task.deadline?`Due ${taskDeadlineLabel(task)}`:'',task.estimate?minutesLabel(task.estimate):''].filter(Boolean).join(' · ');
    const canSelect=ready&&(!state.timer.block||task.id!==current?.id);
    const completionDay=repeats(task)&&next&&todayStart===undefined?new Date(next+'T12:00:00'):date;
    return `<li class="focus-queue-row" data-queue-id="${id}" data-important="${taskPriority(task)===1}">
      ${ordering?'<span class="focus-queue-grip" aria-hidden="true" title="Drag to reorder">⠿</span>':''}
      <button type="button" ${canSelect?`data-focus-task="${id}" aria-pressed="${selected}"`:`data-edit-focus-plan-task="${id}" aria-haspopup="dialog"`}>
        <span><strong>${taskPriority(task)===1?'<span class="focus-plan-important">★ <span class="sr-only">Important </span></span>':''}${title}</strong><small>${escape(details)}</small></span>
        ${due?`<span class="focus-plan-late">Overdue · ${escape(shortScheduleDate(due))}</span>`:selected?'<span class="task-current-indicator" aria-hidden="true">Current</span>':''}
      </button>
      <div class="focus-plan-row-actions">${taskCompletionButton(task,completionDay,'',true)}
      ${ordering?`<div class="focus-queue-arrows">
        <button type="button" data-queue-step="-1" aria-label="Move ${title} up" title="Move up" ${index===0?'disabled':''}>↑</button>
        <button type="button" data-queue-step="1" aria-label="Move ${title} down" title="Move down" ${index===rows.length-1?'disabled':''}>↓</button>
      </div>`:canSelect?`<button type="button" class="focus-plan-edit" aria-label="Edit ${title}" data-edit-focus-plan-task="${id}" aria-haspopup="dialog">Edit</button>`:''}</div>
    </li>`;
  }).join('');
  return `${header(escape(date.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'})), 'Today’s plan')}
    <div class="focus-plan-layout">
      <section class="focus-plan-calendar" aria-labelledby="focus-plan-calendar-heading">
        <header><h3 id="focus-plan-calendar-heading">Calendar</h3><button type="button" class="text-button" id="focus-plan-open-calendar">Open Calendar ${icon('external')}</button></header>
        <div class="focus-plan-window">
          <span>${focusPlanEarlier?5:2}h back · 7h ahead</span>
          <button type="button" class="text-button" id="focus-plan-earlier" aria-pressed="${focusPlanEarlier}" aria-label="Show up to 5 hours back">5h back</button>
          <button type="button" class="text-button" id="focus-plan-now">Jump to now</button>
        </div>
        <div class="focus-plan-agenda" tabindex="0" aria-label="Calendar around the current time">${focusPlanCalendar(date,tasks,events)}</div>
      </section>
      <section class="focus-plan-work" aria-labelledby="focus-plan-work-heading">
        <header><h3 id="focus-plan-work-heading">Unfinished work</h3><button type="button" class="panel-primary" id="focus-task-add">Add task</button></header>
        <div class="focus-plan-filters" role="group" aria-label="Filter unfinished work">
          ${Object.entries(focusPlanViews).map(([key,filter])=>`<button type="button" data-focus-plan-view="${key}" aria-pressed="${focusPlanView===key}" aria-controls="focus-plan-results">${filter.title} <span>${work[key].length}</span></button>`).join('')}
        </div>
        <div id="focus-plan-results">
          ${state.timer.block?`<p class="block-task-name">Current calendar session · ${escape(current?.text)}</p>`:''}
          ${ordering&&choices?`<div class="focus-plan-order-tools"><p>${pinned?'Pinned for today.':'Following calendar order.'} Drag or use the arrows to reorder.</p>
            ${pinned?'<button type="button" class="text-button" id="reset-focus-order">Use calendar order</button>':''}</div>`:''}
          ${choices?`<ol class="focus-task-list ${ordering?'':'focus-plan-filtered'}" aria-label="${view.title}">${choices}</ol>`:`<p class="workspace-empty">${view.empty}</p>`}
        </div>
        ${current?'<button type="button" class="text-button" id="focus-task-edit">Edit current task</button>':''}
      </section>
    </div>`;
}

function focusBundleMarkup(){
  const status=activeBundleStatus();
  if(!status)return header('TASK BUNDLE','No active bundle');
  const {bundle,steps,next,run,restart}=status;
  return `${header('TASK BUNDLE',escape(bundle.name))}
    <ol class="focus-bundle-steps">${steps.map(step=>`<li><strong>${escape(step.task?.text||'Unavailable task')}</strong>
      <small>${step.done?'Complete':step===next?(step.ready?'Next':'Next · waiting'):'Queued'}</small></li>`).join('')}</ol>
    ${next&&!next.ready?`<p>${!next.task?'Edit the bundle to remove the unavailable task.':waitingOn(next.task).length?'Finish the prerequisites to continue.':'The next task is scheduled for later or snoozed.'}</p>`:''}
    <div class="panel-actions"><button type="button" class="text-button" data-bundle-planner>Manage bundles</button>
      ${run.paused&&next||restart?`<button type="button" class="panel-primary" data-resume-bundle="${escape(bundle.id)}">${restart?'Start again':'Resume bundle'}</button>`:
        next?'<button type="button" class="text-button" data-pause-bundle>Checkpoint &amp; pause</button>':''}</div>`;
}

function finishTaskOccurrence(task,date,timer=state.timer){
  const last=timer.replay?.at(-1);
  const original=stuckSwitchTaskId(timer)&&timer.taskSnapshot?.id!==task.id?null:timer.block||timer.calendarBlock;
  const block=(last?.taskId===task.id&&last.booking)||original;
  const resumed=timer.courseContext?.taskId===task.id?timer.courseContext.taskDay:null;
  const scheduled=focusCalendarBlock(task,date);
  const started=Number.isFinite(timer.startedAt)&&new Date(timer.startedAt);
  const startedOccurrence=state.activeBundle&&!state.activeBundle.paused&&started&&
    taskStatus(task,date)==='upcoming'&&taskStatus(task,started)==='todo'?dayKey(started):null;
  const day=block?.taskDay||block?.occurrence||resumed||scheduled?.taskDay||scheduled?.occurrence||startedOccurrence;
  return /^\d{4}-\d{2}-\d{2}$/.test(day)?new Date(day+'T12:00:00'):date;
}

function persistFocusOrder(ids){
  const previous=state.focusPins, activeTask=state.activeTask;
  state.focusPins=ids.length?{day:dayKey(),ids}:null;
  if(!state.timer.block&&(state.timer.status==='idle'||state.timer.mode==='break'))state.activeTask=null;
  if(persist())return true;
  state.focusPins=previous;state.activeTask=activeTask;return false;
}
function saveFocusOrder(ids,focusId,step){
  if(!persistFocusOrder(ids))return;
  refreshTasks();
  refreshPanel();
  const row=focusId&&root.querySelector(`[data-queue-id="${CSS.escape(focusId)}"]`);
  const arrow=row?.querySelector(`[data-queue-step="${step}"]:not(:disabled)`)||row?.querySelector('[data-queue-step]:not(:disabled)');
  (arrow||root.querySelector('[data-focus-task]:not(:disabled), #focus-task-add'))?.focus({preventScroll:true});
  announce(ids.length?'Focus order pinned for today.':'Calendar order restored.');
}

function moveFocusQueueTask(id,target,step){
  const ids=gardenFocusQueue().map(task=>task.id);
  const from=ids.indexOf(id), to=target?ids.indexOf(target):from+step;
  if(from<0||to<0||to>=ids.length||from===to)return;
  ids.splice(from,1);
  ids.splice(to,0,id);
  saveFocusOrder(ids,id,step);
}

function gardenWeatherOptions(){
  const {season,weather}=state.appearance;
  return [['auto','Rotate every 8 minutes'],...Object.entries(weatherBySeason[season])]
    .map(([value,label])=>`<option value="${value}" ${value===weather?'selected':''}>${label}</option>`).join('');
}
function soundControls(){
  if(!gardenAudio.supported)return '<p class="panel-subtle">Audio is unavailable in this browser. Text warnings remain available.</p>';
  const slider=key=>`<label class="garden-sound-row" for="sound-${key}"><span>${soundChannels[key]}</span><input type="range" id="sound-${key}" data-sound-level="${key}" min="0" max="100" value="${state.sounds[key]}"><output for="sound-${key}">${state.sounds[key]}%</output></label>`;
  return `<section class="garden-sound-controls" aria-labelledby="garden-sound-heading"><h3 id="garden-sound-heading">Garden sounds</h3>
    <div class="garden-sound-switches"><label><input type="checkbox" id="mute-garden" ${state.sounds.muted?'checked':''}> Mute all app sounds</label>
    <label><input type="checkbox" id="outside-music" ${state.sounds.musicMode?'checked':''}> Music playing elsewhere</label></div>
    <div class="garden-sound-mix"><h4>Ambience mix</h4><button type="button" class="text-button" id="silence-ambience">Silence</button></div>
    ${['rain','water','wind'].map(slider).join('')}
    <div class="garden-timer-sounds">
      <h4>Timer sounds</h4>
      <label class="garden-finish-alert" for="timer-finish-alert"><span>When the timer ends</span>
        <select id="timer-finish-alert">
          <option value="chime" ${state.sounds.finishAlert==='chime'?'selected':''}>Short chime</option>
          <option value="repeat" ${state.sounds.finishAlert==='repeat'?'selected':''}>Repeat until acknowledged</option>
        </select>
      </label>
      ${['focus','break'].map(key=>`<div class="garden-sound-test-row">${slider(key)}
        <button class="sound-test-button" type="button" data-test-timer-ring="${key}" aria-label="Test ring for ${key==='focus'?'focus':'breaks'}">Test ring</button></div>`).join('')}
    </div>
    <p id="garden-sound-status" class="panel-subtle"></p>
  </section>`;
}
function timerNotificationControls(){
  const enabled=state.notifications&&notificationsSupported()&&Notification.permission==='granted';
  return `<div class="panel-rule"></div><section class="timer-notification-controls"><h3>Timer warnings</h3>
    <p>Focus warns at 5:00 left. Breaks warn at 2:30 left.</p>
    <button type="button" class="panel-primary" id="timer-notifications" ${!notificationsSupported()||Notification.permission==='denied'?'disabled':''}>${enabled?'Turn off browser notifications':'Enable browser notifications'}</button>
    <p class="panel-subtle">${notificationStatus()}</p>
    <button type="button" class="text-button" id="timer-open-sounds">Adjust chimes and ambience</button></section>`;
}
let dayTemplateSource='',dayTemplateTarget='',dayTemplateId='';
let resourceProjectId='',resourceEditId='';

function openDayTemplates(anchor){
  const date=planner.calendarVisible()?leadingPlannerDay():planner.calendarAnchor();
  dayTemplateSource=dayKey(date);
  dayTemplateTarget=dayKey(shiftDay(date,1));
  dayTemplateId=state.calendarDayTemplates.find(item=>item.id===dayTemplateId)?.id||state.calendarDayTemplates[0]?.id||'';
  openPanel('calendar-day-templates',anchor);
}

function dayTemplateRows(template,selected){
  const rows=previewCalendarDay(template,dayTemplateTarget,gardenTasks(),state.calendarEvents);
  if(!rows.length)return '<p>Choose a valid destination date to preview the blocks.</p>';
  return rows.map(({row,index,conflicts,overlaps,unavailable})=>{
    const time=row.allDay?(row.kind==='task'?'Untimed task':row.days>1?`All day · ${row.days} days`:'All day'):`${timeLabel(row.start)} · ${row.minutes} min`;
    return `<label class="day-template-row">
      <input type="checkbox" name="row" value="${index}" ${unavailable?'disabled':!selected||selected.has(index)?'checked':''}>
      <span><strong>${escape(row.title)}</strong><small>${time} · ${row.kind==='event'?'Event':'Task'}</small>
      ${unavailable?'<small>This time is unavailable on the selected date.</small>':''}
      ${conflicts.length?`<small class="template-conflict">Overlaps ${escape(conflicts.join(', '))}</small>`:''}
      ${overlaps?.length?'<small>Overlaps another block in this template</small>':''}</span></label>`;
  }).join('');
}

function dayTemplatesMarkup(){
  const template=state.calendarDayTemplates.find(item=>item.id===dayTemplateId);
  return `${header('CALENDAR','Day templates')}
    <form id="save-day-template" class="template-form">
      <h3>Save a day</h3>
      <div class="template-fields">
        <label>Source date<input id="day-template-source" type="date" name="date" required value="${dayTemplateSource}"></label>
        <label>Template name<input name="name" placeholder="Lab Tuesday" maxlength="80" required></label>
      </div>
      <div class="panel-actions"><button class="panel-primary" type="submit">Save template</button></div>
      <p class="template-error" role="alert" hidden></p>
    </form>
    ${template?`<form id="apply-day-template" class="template-form">
      <h3>Copy to a date</h3>
      <div class="template-fields">
        <label>Template<select id="day-template-picker">${state.calendarDayTemplates.map(item=>`<option value="${escape(item.id)}" ${item===template?'selected':''}>${escape(item.name)}</option>`).join('')}</select></label>
        <label>Destination date<input type="date" id="day-template-target" name="date" required value="${dayTemplateTarget}"></label>
      </div>
      <fieldset class="day-template-rows"><legend>Blocks to copy</legend><div id="day-template-preview">${dayTemplateRows(template)}</div></fieldset>
      <p class="template-error" role="alert" hidden></p>
      <div class="panel-actions"><button type="submit" class="panel-primary">Copy selected</button>
        <button type="button" class="text-button" id="delete-day-template">Delete template</button></div>
    </form>`:'<p>Save a day to preview how its schedule would fit on another date.</p>'}`;
}

function templateFormError(form,message){
  const error=form.querySelector('.template-error');
  error.textContent=message;error.hidden=false;
}

function updateDayTemplates(templates,id){
  const previous=state.calendarDayTemplates;
  state.calendarDayTemplates=templates;
  if(!persist()){state.calendarDayTemplates=previous;return false;}
  dayTemplateId=id;refreshPanel();
  ($('#day-template-picker')||$('#day-template-source')).focus({preventScroll:true});
  return true;
}

function saveDayTemplate(form){
  const fields=new FormData(form),date=fields.get('date');
  const name=String(fields.get('name')).trim();
  if(!name)return templateFormError(form,'Enter a name for this template.');
  const rows=captureCalendarDay(gardenTasks(),state.calendarEvents,date);
  const [item]=loadDayTemplates([{id:crypto.randomUUID(),name,rows}]);
  if(!item)return templateFormError(form,'Choose a date with calendar blocks or dated tasks.');
  dayTemplateSource=date;
  if(updateDayTemplates([...state.calendarDayTemplates,item],item.id))toast('Day template saved.');
}

function applyDayTemplate(form){
  const fields=new FormData(form),date=fields.get('date');
  const item=state.calendarDayTemplates.find(entry=>entry.id===dayTemplateId);
  if(!item||!validTemplateDay(date))return templateFormError(form,'Choose a template and a destination date.');
  let copy;
  try{copy=copyCalendarDay(item,date,fields.getAll('row').map(Number),state);}
  catch(error){return templateFormError(form,error.message);}
  if(!copy.count)return templateFormError(form,'Select at least one available block.');
  const {tasks,calendarEvents}=state;
  state.tasks=[...tasks,...copy.tasks];
  state.calendarEvents=[...calendarEvents,...copy.events];
  if(!persist()){state.tasks=tasks;state.calendarEvents=calendarEvents;return;}
  openSchedule('calendar',lastAnchor,new Date(date+'T12:00:00'));
  refreshTasks();
  toast(`Copied ${copy.count} ${copy.count===1?'block':'blocks'}.`);
}

let actualDayDraft=null,actualDayDraftPreview=[];
function tomorrowActualPreview(draft){
  const date=new Date(draft.target+'T12:00:00');
  const rituals=scheduledRituals(state.ritualSchedules,date,'timed').map(kind=>{
    const {time,minutes}=state.ritualSchedules[kind],start=timeMinutes(time);
    return {title:rituals[kind].label,start,end:Math.min(1440,start+minutes)};
  });
  return previewActualDay(draft,state,rituals);
}
function openActualDayDraft(anchor){
  const date=new Date(),source=dayKey(date),target=dayKey(shiftDay(date,1));
  const saved=state.actualTomorrowDraft?.target>=source?state.actualTomorrowDraft:null;
  actualDayDraft=saved?structuredClone(saved):
    loadActualDayDraft({source,target,rows:captureActualDay(state,date,crochet.sessionBlocks(date)),selected:[]});
  if(actualDayDraft&&!saved){
    for(const item of tomorrowActualPreview(actualDayDraft)){
      if(!item.unavailable&&!item.conflicts.length&&!item.overlaps.some(index=>actualDayDraft.selected.includes(index))){
        actualDayDraft.selected.push(item.index);
      }
    }
  }
  openPanel('actual-day-draft',anchor);
}
function actualDraftConflicts(preview,selected){
  return preview.filter(item=>selected.includes(item.index)).map(({index,conflicts,overlaps,unavailable})=>
    [index,conflicts,overlaps.filter(other=>selected.includes(other)),unavailable]).filter(([,conflicts,overlaps,unavailable])=>
    conflicts.length||overlaps.length||unavailable);
}
function actualDayDraftMarkup(){
  const heading=header('ACTUAL TIME','Draft tomorrow');
  const draft=actualDayDraft;
  if(!draft)return `${heading}<p>No completed recordings or logged activities today. Record time in Garden or log an activity in Actual time to get started.</p>`;
  actualDayDraftPreview=tomorrowActualPreview(draft);
  draft.selected=draft.selected.filter(index=>!actualDayDraftPreview[index].unavailable);
  const needsApproval=actualDraftConflicts(actualDayDraftPreview,draft.selected).length>0;
  return `${heading}<form id="actual-day-draft-form" class="template-form">
    <p class="actual-draft-dates"><strong>${shortScheduleDate(draft.source)}</strong> → <strong>${shortScheduleDate(draft.target)}</strong></p>
    <p class="panel-subtle">Choose what to reuse at the same times. Focus blocks become fresh tasks. Breaks and logged activities become events.</p>
    <fieldset class="day-template-rows"><legend>Blocks to reuse</legend><div id="actual-draft-rows">
      ${actualDayDraftPreview.map(({row,index,conflicts,overlaps,unavailable})=>`<label class="day-template-row">
        <input type="checkbox" name="row" value="${index}" ${draft.selected.includes(index)&&!unavailable?'checked':''} ${unavailable?'disabled':''}>
        <span><strong>${escape(row.title)}</strong><small>${timeLabel(row.start)} – ${timeLabel(row.start+row.minutes)} · ${row.kind==='task'?'Task':'Event'}</small>
          ${unavailable?'<small class="template-conflict">This clock time is unavailable on the destination date.</small>':''}
          ${conflicts.length?`<small class="template-conflict">Overlaps ${escape(conflicts.join(', '))}</small>`:''}
          ${overlaps.length?'<small>Shares time with another row in this draft</small>':''}</span></label>`).join('')}
    </div></fieldset>
    <p id="actual-draft-count" role="status">${draft.selected.length} selected</p>
    <label class="actual-draft-override" ${needsApproval?'':'hidden'}><input type="checkbox" name="allowOverlap"> Schedule selected blocks despite overlaps</label>
    <p class="template-error" role="alert" hidden></p>
    <div class="panel-actions"><button type="submit" name="action" value="draft">Save draft</button>
      <button class="panel-primary" type="submit" name="action" value="schedule" ${!draft.selected.length||needsApproval?'disabled':''}>Schedule selected</button></div>
  </form>`;
}
function updateActualDayChoice(form){
  actualDayDraft.selected=new FormData(form).getAll('row').map(Number);
  const count=actualDayDraft.selected.length;
  const conflicts=actualDraftConflicts(actualDayDraftPreview,actualDayDraft.selected);
  const checkbox=form.elements.allowOverlap;
  checkbox.closest('label').hidden=!conflicts.length;
  if(!conflicts.length)checkbox.checked=false;
  $('#actual-draft-count').textContent=`${count} selected${conflicts.length?` · ${conflicts.length} with overlaps`:''}`;
  form.querySelector('[value="schedule"]').disabled=!count||conflicts.length>0&&!checkbox.checked;
}
function saveActualDayDraft(form,submitter){
  if(!actualDayDraft)return;
  const draft=actualDayDraft;
  if(draft.target<dayKey())return templateFormError(form,'This draft’s date has passed. Reopen Draft tomorrow to start a new one.');
  if(submitter?.value!=='schedule'){
    const previous=state.actualTomorrowDraft;
    state.actualTomorrowDraft=structuredClone(draft);
    if(!persist()){state.actualTomorrowDraft=previous;return templateFormError(form,'Could not save the draft.');}
    closePanel();toast('Tomorrow’s draft saved.');return;
  }
  const preview=tomorrowActualPreview(draft);
  const conflicts=actualDraftConflicts(preview,draft.selected);
  if(JSON.stringify(conflicts)!==JSON.stringify(actualDraftConflicts(actualDayDraftPreview,draft.selected))){
    refreshPanel();templateFormError($('#actual-day-draft-form'),'The destination schedule changed. Review the updated overlaps.');return;
  }
  if(conflicts.some(item=>item[3])||conflicts.length&&!form.elements.allowOverlap.checked){
    return templateFormError(form,'Review the selected blocks before scheduling them.');
  }
  const copy=copyCalendarDay(draft,draft.target,draft.selected,state);
  if(!copy.count)return templateFormError(form,'Select at least one available block.');
  const {tasks,calendarEvents,actualTomorrowDraft}=state;
  state.tasks=[...tasks,...copy.tasks];state.calendarEvents=[...calendarEvents,...copy.events];
  if(actualTomorrowDraft?.target===draft.target)state.actualTomorrowDraft=null;
  if(!persist()){Object.assign(state,{tasks,calendarEvents,actualTomorrowDraft});return templateFormError(form,'Could not schedule the blocks.');}
  const minute=Math.min(...draft.selected.map(index=>draft.rows[index].start));
  setCalendarActivity('planned');returnToCalendarMonth=false;
  openSchedule('calendar',lastAnchor,new Date(draft.target+'T12:00:00'),Math.max(0,minute-20));
  refreshTasks();toast(`Scheduled ${copy.count} ${copy.count===1?'block':'blocks'}.`);
}

const resourceKinds={link:'Web link',note:'Reference note',path:'File path'};
function resourceContent(resource){
  if(resource.kind==='link')return `<a href="${escape(resource.value)}" target="_blank" rel="noopener noreferrer">Open link</a>`;
  if(resource.kind==='path')return `<code>${escape(resource.value)}</code>`;
  return `<p class="imported-description">${escape(resource.value)}</p>`;
}

function openProjectResources(id,anchor,noteId=''){
  resourceProjectId=id;resourceEditId=noteId;
  openPanel('project-resources',anchor);
}

function projectResourcesMarkup(){
  const project=state.projects.find(item=>item.id===resourceProjectId);
  if(!project)return header('RESOURCE SHELF','Project unavailable');
  const editing=project.resources?.find(resource=>resource.id===resourceEditId);
  return `${header(escape(project.name),'Resource shelf')}
    <ul class="resource-shelf-list">${(project.resources||[]).map(resource=>{
      const id=escape(resource.id),pinned=resource.id===project.pinnedResourceId;
      return `<li>
        <div><small>${resourceKinds[resource.kind]}${pinned?' · Pinned for focus':''}</small><strong>${escape(resource.title)}</strong></div>
        ${resourceContent(resource)}
        <div class="panel-actions">
          <button type="button" class="text-button" data-resource-pin="${id}">${pinned?'Unpin':'Pin for focus'}</button>
          <button type="button" class="text-button" data-resource-edit="${id}">Edit</button>
          <button type="button" class="text-button" data-resource-remove="${id}">Remove</button>
        </div></li>`;
    }).join('')}</ul>
    <form id="project-resource-form" class="template-form">
      <h3>${editing?'Edit resource':'Add a resource'}</h3>
      <div class="template-fields">
        <label>Name<input id="resource-title" name="title" required maxlength="80" value="${escape(editing?.title||'')}"></label>
        <label>Type<select name="kind">${Object.entries(resourceKinds).map(([kind,label])=>`<option value="${kind}" ${kind===editing?.kind?'selected':''}>${label}</option>`).join('')}</select></label>
      </div>
      <label>Link, note, or path<textarea name="value" rows="3" maxlength="2000" required>${escape(editing?.value||'')}</textarea></label>
      <p class="template-error" role="alert" hidden></p>
      <div class="panel-actions"><button type="submit" class="panel-primary">Save resource</button>
        ${editing?'<button type="button" class="text-button" id="cancel-resource-edit">Cancel edit</button>':''}</div>
    </form>`;
}

function saveProjectResources(project,resources,pinnedResourceId,undo){
  const previous=state.projects;
  state.projects=previous.map(item=>item===project?{...item,resources,pinnedResourceId}:item);
  if(!persist()){state.projects=previous;return false;}
  resourceEditId='';planner.render();
  lastAnchor=$('[data-project-resources="'+CSS.escape(project.id)+'"]')||lastAnchor;
  lastAnchor?.setAttribute('aria-expanded','true');
  refreshPanel();
  if(undo)confirmChange('Resource removed.',undo);
  return true;
}

function submitProjectResource(form){
  const project=state.projects.find(item=>item.id===resourceProjectId);
  if(!project)return;
  const fields=Object.fromEntries(new FormData(form));
  const resource=projectResource({...fields,id:resourceEditId||crypto.randomUUID()});
  if(!resource)return templateFormError(form,fields.kind==='link'?'Enter a name and a valid http:// or https:// link.':'Enter a name and some content.');
  const resources=project.resources||[];
  const next=resourceEditId?resources.map(item=>item.id===resource.id?resource:item):[...resources,resource];
  if(saveProjectResources(project,next,project.pinnedResourceId||'')){
    $('#resource-title')?.focus({preventScroll:true});
    toast('Resource saved.');
  }
}

function resourceAction(button){
  const project=state.projects.find(item=>item.id===resourceProjectId);
  const {resourceEdit,resourcePin,resourceRemove}=button.dataset;
  const resource=project?.resources?.find(item=>item.id===(resourceEdit||resourcePin||resourceRemove));
  if(!resource)return;
  if(resourceEdit){
    resourceEditId=resource.id;refreshPanel();$('#resource-title').focus();return;
  }
  const pinned=resource.id===project.pinnedResourceId;
  if(resourcePin){
    if(saveProjectResources(project,project.resources,pinned?'':resource.id))
      $('[data-resource-pin="'+CSS.escape(resource.id)+'"]')?.focus({preventScroll:true});
    return;
  }
  if(saveProjectResources(project,project.resources.filter(item=>item!==resource),pinned?'':project.pinnedResourceId,withUndoDetails(latest=>{
    const target=latest.projects.find(item=>item.id===project.id);
    if(!target||target.resources.some(item=>item.id===resource.id))return false;
    target.resources.push(resource);
    if(pinned&&!target.pinnedResourceId)target.pinnedResourceId=resource.id;
    return true;
  },[{title:resource.title,before:`Resource in ${project.name}${pinned?' · Pinned for focus':''}`,after:'Resource removed'}])))$('#resource-title')?.focus({preventScroll:true});
}

function adminSandboxMarkup(){
  if(!adminSandbox)return `${header('TEST WORKSPACE','Admin sandbox')}
    <p>Try features with separate local data. You can start with sample data or copy your regular workspace after entering.</p>
    <div class="panel-actions"><button type="button" class="panel-primary" data-admin-action="enter">Enter sandbox</button></div>`;
  const {count,free,next,unlocked}=gardenStarProgress(state.gardenGrowth);
  const milestone=unlocked.at(-1)?.threshold??0;
  const toUnlock=next?next.threshold-count:0;
  const tile=(action,symbol,title,description)=>`<button type="button" id="sandbox-${action}" data-admin-action="${action}">
    <span class="sandbox-tile-icon" aria-hidden="true">${icon(symbol)}</span><span><strong>${title}</strong><small>${description}</small></span></button>`;
  return `${header('ISOLATED WORKSPACE','Admin sandbox')}
    <section class="sandbox-sky"><h3>Garden sky</h3>
      <dl class="sandbox-sky-stats"><div><dt>Earned</dt><dd>${count}</dd></div><div><dt>Unassigned</dt><dd>${free}</dd></div>
      <div><dt>Constellations</dt><dd>${unlocked.length}<span> / ${starConstellations.length}</span></dd></div></dl>
      ${next?`<div class="sandbox-progress"><label for="sandbox-unlock-progress"><strong>${next.name}</strong><span>${toUnlock} to unlock</span></label>
        <progress id="sandbox-unlock-progress" value="${count-milestone}" max="${next.threshold-milestone}"></progress></div>`:
        '<p class="sandbox-all-unlocked">All constellations unlocked</p>'}
      <div class="sandbox-star-actions">
        <button id="sandbox-star" type="button" data-admin-action="star">Add one star</button>
        ${next?`<button id="sandbox-next-unlock" type="button" data-admin-action="next-unlock">Add ${toUnlock} to unlock</button>`:''}
      </div>
      ${tile('meteor','spark','Simulate a shooting star','Watch a new path in Garden')}
    </section>
    <section class="sandbox-tests"><h3>Test workflows</h3><div class="sandbox-test-grid">
        ${tile('timer','focus','Start a 10-second focus','Check the timer and replay')}
        ${tile('seed','list','Load sample data','Tasks, a class, a note, and two stars')}
      </div>
    </section>
    <details class="sandbox-data"><summary>Sandbox data</summary>
      ${tile('copy','note','Copy my saved workspace','Replace the sandbox with your regular data')}
      ${tile('backup','external','Backup and restore','Export or import sandbox files')}
      <button type="button" data-admin-action="reset">Reset sandbox</button>
    </details>
    <div class="sandbox-footer"><span>Changes stay in this sandbox.</span><button type="button" class="panel-primary" data-admin-action="exit">Exit sandbox</button></div>`;
}

function seedAdminSandbox(){
  const now=Date.now(),today=dayKey(new Date(now)),projectId='sandbox-course';
  const previous={projects:state.projects,tasks:state.tasks,calendarEvents:state.calendarEvents,stickyNotes:state.stickyNotes,gardenGrowth:state.gardenGrowth};
  const add=(items,...examples)=>[...items,...examples.filter(example=>!items.some(item=>item.id===example.id))];
  const task=(id,text,estimate)=>({id,text,estimate,projectId,done:false,repeat:'none',date:today,time:'',subtasks:[],blocks:[],labels:[],comments:[],prerequisiteIds:[]});
  state.projects=add(state.projects,{id:projectId,name:'Sandbox course',color:'#568579',sections:[],milestones:[],exams:[],decisions:[]});
  state.tasks=add(state.tasks,task('sandbox-practice','Practice three problems',25),task('sandbox-reading','Review lecture notes',10));
  state.calendarEvents=add(state.calendarEvents,{id:'sandbox-class',manual:true,title:'Sample class',start:now+36*60000,end:now+86*60000});
  state.stickyNotes=add(state.stickyNotes,{...stickyBoard.newNote('Try linking this note to a task.','Sandbox note'),id:'sandbox-note'});
  for(let i=1;i<=2;i++)state.gardenGrowth=earnGardenDetail(state.gardenGrowth,'test','sandbox-star-'+i,'Sample test '+i,today,{courseId:projectId,courseName:'Sandbox course'});
  if(!persist()){Object.assign(state,previous);return;}
  refreshTasks();stickyBoard.render();refreshPanel();confirmChange('Sample data loaded in the sandbox.');
}

function replaceAdminSandbox(copy){
  const label=copy?'Replace the sandbox with a copy of your saved workspace?':'Clear the current sandbox workspace?';
  if(!window.confirm(label))return;
  const source=copy?liveStorage:{getItem:()=>null};
  try{
    const next=copy?loadState(source):freshState();
    reset(next,'focus');next.notifications=false;
    restoreBackup(storage,{state:next,journal:loadJournal(source),crochet:loadCrochet(source),
      captures:new Map(readCaptures(source).map(({key,...note})=>[key,note]))});
    location.reload();
  }catch(error){toast(error.message||'Could not replace the sandbox.');}
}

function runAdminSandbox(action){
  if(action==='enter'){location.assign(adminSandboxUrl(true));return;}
  if(!adminSandbox)return;
  if(action==='exit'){location.assign(adminSandboxUrl(false));return;}
  if(action==='meteor'){
    if(!sceneryMotionEnabled()){toast('Choose Gentle or Lively scenery and turn off reduced motion to preview a shooting star.');return;}
    closePanel();visitWorkspace('focus');shootingStars.preview(performance.now());return;
  }
  if(action==='seed'){seedAdminSandbox();return;}
  if(action==='star'||action==='next-unlock'){
    const previous=state.gardenGrowth,{count,next}=gardenStarProgress(previous);
    if(action==='next-unlock'&&!next)return;
    const amount=action==='star'?1:next.threshold-count,today=dayKey();
    for(let i=1;i<=amount;i++)state.gardenGrowth=earnGardenDetail(state.gardenGrowth,'test',crypto.randomUUID(),`Sandbox test ${count+i}`,today);
    if(!persist()){state.gardenGrowth=previous;return;}
    renderGardenGrowth();
    const unlocked=constellationUnlockMessage(previous);
    confirmChange(unlocked?`Constellation unlocked · ${unlocked}`:'Test star added.');
    refreshPanel();
    return;
  }
  if(action==='copy'||action==='reset'){replaceAdminSandbox(action==='copy');return;}
  if(action==='backup'){closePanel(false);backup.open();return;}
  if(action==='timer'){
    checkCompletion();
    if(state.timer.id){toast('Finish or reset the current sandbox timer first.');return;}
    const before=state.timer;reset(state,'focus');state.timer.total=state.timer.remaining=10000;
    startPause(state,Date.now(),focusedTask()?.id??null);
    if(!persist()){state.timer=before;return;}
    closePanel(false);visitWorkspace('focus');render();timerButton.focus({preventScroll:true});
  }
}

function panelContent(id){
  if(id==='focus-estimate')return focusEstimateMarkup();
  if(id==='actual-overlaps')return actualOverlapMarkup();
  if(id==='early-break')return earlyBreakMarkup();
  if(id==='subscriptions')return subscriptionsMarkup();
  if(id==='waiting-reply')return waitingReplyMarkup();
  if(id==='task-reminders')return taskRemindersMarkup();
  if(id==='context-reminders')return contextReminderMarkup();
  if(id==='reminder-slot')return reminderSlotMarkup();
  if(id==='task-types')return taskTypesMarkup();
  if(id==='actual-activity')return actualActivityMarkup();
  if(id==='crochet-session')return crochetSessionMarkup();
  if(id==='event-attendance')return eventAttendanceMarkup();
  if(id==='duplicate-task')return duplicateTaskMarkup();
  if(id==='course-sessions')return courseSessionsMarkup();
  if(id==='catch-up')return catchUpMarkup();
  if(id==='calendar-reflow')return calendarReflowMarkup();
  if(id==='admin-sandbox')return adminSandboxMarkup();
  if(id==='star-constellation')return starConstellationMarkup();
  if(id==='fit-before-class')return `${header('GARDEN','What fits before class?')}
    <label class="field-label" for="class-buffer">Minutes to get ready</label>
    <input id="class-buffer" type="number" min="0" max="180" value="${state.settings.classBuffer??5}">
    <div id="class-fit-results">${classFitResults(state.settings.classBuffer??5)}</div>`;
  if(id==='focus-pause-note')return `${header('FOCUS','Pause note')}
    <form id="focus-pause-form"><label class="field-label" for="pause-reason">Why did you pause?</label>
      <textarea id="pause-reason" name="reason" rows="3" maxlength="240" placeholder="Looked up a formula…">${escape(editingPause?.event.note)}</textarea>
      <div class="panel-actions"><button type="button" class="text-button close-panel">Cancel</button><button class="panel-primary">Save note</button></div></form>`;
  if(id==='office-retry')return officeRetryMarkup();
  if(id==='calendar-day-templates')return dayTemplatesMarkup();
  if(id==='actual-day-draft')return actualDayDraftMarkup();
  if(id==='project-resources')return projectResourcesMarkup();
  if(id==='evening-lights')return eveningLightsMarkup();
  if(id==='focus-bundle')return focusBundleMarkup();
  if(id==='availability')return availabilityMarkup();
  if(id==='routine-editor')return routineEditor();
  if(id==='focus-review')return focusReviewMarkup();
  if(id==='session-output')return sessionOutputMarkup();
  if(id==='quick-task')return quickTaskCapture();
  if(id==='focus-setups')return focusSetupsMarkup();
  if(id==='incomplete-focus')return incompleteFocusMarkup();
  if(id==='mistake-retry')return mistakeRetryMarkup();
  if(id==='break-ideas')return breakIdeasMarkup();
  if(id==='focus-goal')return `${header('FOCUS',state.timer.id?'Set an outcome':'Warm up')}
    ${!state.timer.id?warmupContext():''}
    <form id="focus-goal-form">
      <label class="field-label" for="session-goal">What will you finish?</label>
      <input id="session-goal" name="goal" maxlength="160" placeholder="Solve problems 1–4" value="${escape(state.timer.goal)}">
      <div class="panel-actions">
        ${state.timer.mode==='focus'&&state.timer.status==='idle'?'<button class="panel-primary" type="submit" value="begin">Save and begin</button>':''}
        <button class="text-button" type="submit" value="save">Save outcome</button>
      </div>
    </form>`;
  if(id==='focus-subtasks'){
    const task=focusedTask();
    return header('CURRENT TASK',escape(task?.text||'Subtasks'))+focusChecklist(task)+
      (canStartSetup(task)?'<div class="panel-actions"><button class="panel-primary" type="button" data-define-first-step>Add a setup step</button></div>':'');
  }
  if(id==='focus-first-step'){
    const task=focusedTask();
    if(!canStartSetup(task))return header('SETUP SESSION','Define first step')+'<p>Choose a task with an idle focus timer.</p>';
    return `${header('SETUP SESSION','Define first step')}
      <p class="setup-task-name">${escape(task.text)}</p>
      <form id="focus-first-step-form" data-task-id="${escape(task.id)}">
        <label class="field-label" for="setup-step">What will you do first?</label>
        <input id="setup-step" name="step" type="text" maxlength="160" placeholder="Open the rubric and list the sections" required aria-describedby="setup-step-hint">
        <p id="setup-step-hint" class="setup-step-hint">Choose one action you can start right away. It goes at the top of the task’s checklist.</p>
        <label class="field-label" for="setup-minutes">Setup time</label>
        <select id="setup-minutes" name="minutes">${setupLengths.map(minutes=>`<option value="${minutes}" ${minutes===10?'selected':''}>${minutes} minutes</option>`).join('')}</select>
        <p class="setup-step-error" role="alert" hidden></p>
        <div class="panel-actions"><button class="panel-primary" type="submit">Save and start setup</button></div>
      </form>`;
  }
  if(id==='fit-task')return `${header('CURRENT TASK','Find a task by time')}
    <label class="field-label" for="fit-minutes">Minutes available</label>
    <input id="fit-minutes" type="number" min="1" max="1440" value="${state.settings.fitMinutes}">
    <label class="field-label" for="fit-energy">Energy level</label><select id="fit-energy">${energyOptions(fitEnergy,'Any energy level')}</select>
    <div id="fit-results" aria-live="polite">${fitTaskResults(state.settings.fitMinutes)}</div>`;
  if(id==='capture-project'){
    const projects=state.projects.filter(project=>!project.archived);
    return `${header('CAPTURED THOUGHT','Attach to a project')}${projects.length?`<form id="capture-project-form"><label class="field-label" for="capture-project-id">Project</label><select id="capture-project-id" required>${projects.map(project=>`<option value="${escape(project.id)}">${escape(project.name)}</option>`).join('')}</select><div class="panel-actions"><button class="panel-primary">Attach thought</button></div></form>`:'<p>Create a project in Planner to attach a thought.</p>'}`;
  }
  if(id==='capture-link'){
    const tasks=gardenTasks().filter(task=>!task.done).sort((a,b)=>a.text.localeCompare(b.text));
    return `${header('NOTE INBOX','Link to a task')}${tasks.length?`<form id="capture-link-form">
      <label class="field-label" for="capture-link-task">Task</label><select id="capture-link-task" required>${tasks.map(task=>
      `<option value="${escape(task.id)}">${escape(task.text)}</option>`).join('')}</select>
      <div class="panel-actions"><button class="panel-primary">File and link note</button></div></form>`:'<p>Add an open task to link this thought.</p>'}
      ${returnToCaptureInbox?'<button type="button" class="text-button" data-open-capture-inbox>Back to inbox</button>':''}`;
  }
  if(id==='capture-inbox')return `${header('NOTES','Note inbox')}
    <div class="capture-inbox-tabs" role="group" aria-label="Captured thoughts">${['inbox','archive'].map(tab=>
      `<button type="button" data-capture-inbox-tab="${tab}" aria-pressed="${tab===captureInboxTab}">${tab==='inbox'?'Unsorted':'Archive'}</button>`).join('')}</div>
    <p class="capture-shortcuts"><kbd>N</kbd> Next <kbd>P</kbd> Previous${captureInboxTab==='inbox'?' <kbd>F</kbd> File <kbd>L</kbd> Link <kbd>A</kbd> Archive':''}</p>
    <div id="capture-inbox-list">${captureInboxList()}</div>`;
  if(id==='garden-studio')return studio.markup();
  if(id==='garden-tools')return gardenToolsMarkup();
  if(id==='appearance'){
    const {lighting,season,motion,palette}=state.appearance;
    return `${header('SETTINGS','Appearance')}
      <div class="studio-launch"><button type="button" class="panel-primary" data-open-garden-studio>Open Garden Studio</button></div>
      <fieldset class="appearance-options"><legend>Lighting</legend><div class="lighting-options">
        ${Object.entries(lightingOptions).map(([value,label])=>`<label><input class="sr-only" type="radio" name="garden-lighting" value="${value}" ${lighting===value?'checked':''}><span>${label}</span></label>`).join('')}
      </div><p>Follow timer brings stars back after sunset. Day only keeps daylight and swaps stars for swallows.</p></fieldset>
      ${seasonWheelMarkup()}
      <fieldset class="appearance-options weather-options"><legend>Weather</legend>
        <select id="garden-weather" name="garden-weather" aria-label="Weather">${gardenWeatherOptions()}</select>
        <p>Now in the Garden <strong id="garden-weather-current">${weatherBySeason[season][gardenWeather(state.appearance)]}</strong></p>
      </fieldset>
      <fieldset class="appearance-options"><legend>Scenery motion</legend><div class="lighting-options">
        ${Object.entries(sceneryMotionOptions).map(([value,label])=>`<label><input class="sr-only" type="radio" name="garden-motion" value="${value}" ${motion===value?'checked':''}><span>${label}</span></label>`).join('')}
      </div><p>Still keeps the full scene in view. Gentle drifts slowly. Lively moves faster.</p></fieldset>
      <fieldset class="appearance-options weather-options"><legend>Palette</legend>
        <select name="garden-palette" aria-label="Palette">${Object.entries(gardenPalettes).map(([value,label])=>`<option value="${value}" ${value===palette?'selected':''}>${label}</option>`).join('')}</select></fieldset>
      ${gardenLooksMarkup()}
      <section class="garden-schedule"><h3>Daily Garden presets</h3><label><input type="checkbox" id="garden-schedule-enabled" ${state.gardenSchedule.enabled?'checked':''}> Switch looks by time of day</label>
      <p id="garden-active-preset"></p><p>Choose a look above, then save its start time. Changing the look pauses the schedule until you save or turn it back on.</p>
      <form id="garden-preset-form"><label for="garden-preset-time">Start time</label><input id="garden-preset-time" name="time" type="time" required><button class="panel-primary">Save preset</button></form>
      <ul>${state.gardenSchedule.presets.map(item=>`<li><span>${timeLabel(timeMinutes(item.time))} · ${seasonOptions[item.season].name} · ${lightingOptions[item.lighting]}</span><button type="button" data-remove-garden-preset="${item.time}" aria-label="Remove preset at ${timeLabel(timeMinutes(item.time))}">×</button></li>`).join('')}</ul></section>`;
  }
  if(id==='garden-comparison')return gardenComparisonMarkup();
  if(id==='garden-postcard')return `${header('GARDEN','Export postcard')}
    <p>Save the current landscape as a PNG.</p>
    <form id="garden-postcard-form"><label for="postcard-caption">Caption (optional)</label>
      <input id="postcard-caption" name="caption" maxlength="90" placeholder="November · Fall semester">
      <label><input type="checkbox" name="weekly" id="postcard-weekly"> Include the last seven days of focus</label>
      <label id="postcard-highlight-label" hidden>Weekly highlight<select id="postcard-highlight"><option value="">Write your own caption</option></select></label>
      <div class="panel-actions"><button type="button" class="text-button" id="postcard-month">Use month</button>
      <button type="button" class="text-button" data-postcard-viewpoints>Postcard viewpoints</button>
      <button type="submit" class="panel-primary">Download PNG</button></div>
      <p id="postcard-status" role="status" hidden></p></form>`;
  if(id==='focus-task')return focusTaskPicker();
  if(id==='task-batch')return taskBatchMarkup();
  if(id==='focus-displacement')return focusDisplacementMarkup();
  if(id==='switch-focus-task'){
    const source=state.tasks.find(task=>task.id===focusSwitch?.fromId);
    const target=state.tasks.find(task=>task.id===focusSwitch?.taskId);
    if(!source||!target)return header('CURRENT TASK','Task unavailable');
    return `${header('CURRENT TASK','Switch tasks?')}
      <p>Switch from <strong>${escape(source.text)}</strong> to <strong>${escape(target.text)}</strong>.</p>
      <form id="switch-focus-form">${stoppingPointField(source)}
        <p class="event-error" role="alert" hidden></p>
        <div class="panel-actions"><button type="button" class="text-button close-panel">Cancel</button>
        <button type="submit" class="panel-primary">Switch task</button></div>
      </form>`;
  }
  if(id==='finish-task'){
    const task=focusedTask();
    if(!task)return header('CURRENT TASK','Nothing to finish');
    if(runningBatchId()===task.id){
      return `${header('CURRENT TASK','End batch early?')}
        <p>Save the time spent on <strong>${escape(task.text)}</strong>. You’ll be able to choose which unchecked tasks to rebook.</p>
        <div class="panel-actions"><button type="button" class="text-button close-panel">Keep working</button>
          <button type="button" class="panel-primary" data-end-task-batch="${escape(task.id)}">End batch</button></div>`;
    }
    const date=new Date(),afterCompletion=taskIndex(),copy={...task,done:true};
    afterCompletion.set(task.id,copy);
    const tasks=gardenTasks().map(item=>item===task?copy:item);
    const queue=gardenFocusQueue(date,tasks,afterCompletion);
    const active=activeBundleStatus(date);
    const nextStep=active?.next?.id===task.id&&!active.run.paused?
      bundleStatusFor(active.bundle,date,new Map(tasks.map(item=>[item.id,item])),queue,active.run).next:null;
    const inBundle=active?.next?.id===task.id&&!active.run.paused;
    const next=inBundle?nextStep?.task:queue[0];
    const message=next?`Up next · <strong>${escape(next.text)}</strong>${nextStep&&!nextStep.ready?' · Waiting':''}`:
      nextStep?'The next bundle task is unavailable.':inBundle?'This finishes the bundle.':'Your task queue is clear after this.';
    const sessionId=currentHandoffSession(task.id);
    return `${header('CURRENT TASK','Finish task early')}<p>Mark <strong>${escape(task.text)}</strong> done and choose what to do next.</p>
      ${state.timer.sequence?'<p>This also ends the current routine.</p>':''}
      <p>${message}</p>
      <form id="finish-focus-form" data-task-id="${escape(task.id)}" data-day="${dayKey(finishTaskOccurrence(task,date))}" data-session-id="${escape(sessionId)}">
        ${stoppingPointField(task)}<p class="event-error" role="alert" hidden></p>
        <div class="panel-actions"><button type="submit" class="text-button" value="break">Finish &amp; take a break</button><button type="submit" class="panel-primary" value="focus">${inBundle&&(!nextStep||!nextStep.ready)?'Finish task':'Finish &amp; keep going'}</button></div>
        ${sessionId?`<button type="submit" class="text-button end-session-only" value="end">Log time only · keep task open</button>`:''}
        ${sessionId?`<button type="submit" class="text-button" value="follow-up">End session &amp; plan follow-up</button>`:''}
        ${sessionId&&shortenEarlyStudyBlock(task,state.timer,+date,false)?'<p class="panel-subtle">Ending this session releases the remaining time in its Calendar block.</p>':''}
      </form>`;
  }
  if(id==='event-editor')return calendarEventEditor();
  if(id==='calendar-list-editor')return calendarListEditor();
  if(id==='replan-today')return replanMarkup();
  if(id==='day-canvas-gap')return dayCanvasGapMarkup();
  if(id==='schedule-opening')return scheduleOpeningMarkup();
  if(id==='plan-tomorrow')return planTomorrowMarkup();
  if(id==='plan-deadline')return deadlinePlannerMarkup();
  if(id==='build-week')return buildWeekMarkup();
  if(id==='schedule-drop')return scheduleDropMarkup();
  if(id==='daily-ritual')return ritualEditor();
  if(id==='ritual-schedules')return ritualScheduleEditor();
  if(id==='imported-event'){
    const event=state.calendarEvents.find(item=>item.id===lastAnchor?.dataset.calendarEvent);
    return event?`${header('IMPORTED CALENDAR',escape(event.title))}<p>${event.day?`All day · ${escape(event.day)}`:escape(new Date(event.start).toLocaleString())}${event.source?` · ${escape(event.source)}`:''}</p><p class="imported-description">${escape(event.description)}</p>
      <button type="button" class="text-button" data-cancel-calendar-date>Skip this date</button>
      ${event.day?'':`<form id="event-buffer-form" data-event-id="${escape(event.id)}">${eventBufferFields(event)}
        <p class="event-error" role="alert" hidden></p><button class="panel-primary">Save buffers</button></form>`}`:header('CALENDAR','Event unavailable');
  }
  if(id==='resume'){
    const task=courseTaskContext(state.tasks.find(item=>item.id===lastAnchor?.dataset.resumeId),state.timer);
    const sessionId=task&&handoffEditorSession(task.id);
    return task?`${header('SESSION HANDOFF',escape(task.text))}<form id="resume-form" data-task-id="${escape(task.id)}" data-session-id="${escape(sessionId)}">
      ${handoffFields(task)}
      <label class="field-label" for="resume-text">Next step</label><textarea id="resume-text" name="resumeNote" maxlength="500" rows="3" placeholder="What should you do first next time?">${escape(task.resumeNote)}</textarea>
      <p class="panel-subtle" data-handoff-ended role="status" hidden>Focus ended. You can finish writing and save this handoff.</p>
      <div class="panel-actions"><button class="panel-primary" aria-keyshortcuts="Control+Enter Meta+Enter" title="Save handoff (Ctrl+Enter)">Save handoff</button>
      <button class="text-button" type="submit" value="end" ${currentHandoffSession(task.id)?'':'hidden'}>Save and end focus</button></div></form>`:header('SESSION HANDOFF','Task unavailable');
  }
  if(id==='project-context'){
    const task=focusedTask();
    const project=task&&state.projects.find(item=>item.id===task.projectId);
    if(!project)return header('PROJECT','Project unavailable');
    const pinned=project.resources?.find(resource=>resource.id===project.pinnedResourceId);
    return `${header(escape(project.name),escape(task.text))}
      ${pinned?`<section class="pinned-project-resource">
        <small>Pinned resource</small><h3>${escape(pinned.title)}</h3>${resourceContent(pinned)}</section>`:''}
      ${hasHandoff(task)?handoffDetails(task):''}
      ${task.description?`<p class="imported-description">${escape(task.description)}</p>`:''}
      ${linkedStickyNotes('project',project.id)}
      <div class="panel-actions"><button type="button" class="panel-primary" id="project-context-ready">Back to timer</button>
      <button type="button" class="text-button" data-view-project="${escape(project.id)}">Open project</button></div>`;
  }
  if(id==='calendar-block')return calendarBlockPreview();
  if(id==='calendar-extension')return calendarExtensionPreview();
  if(id==='task-color'){
    const task=state.tasks.find(item=>item.id===taskColorMenuId);
    return header('TASK COLOR',escape(task?.text||'Task unavailable'))+(task?taskColorPicker(task):'');
  }
  if(id==='task-tradeoffs')return tradeoffsMarkup();
  if(id==='focus-replay')return focusReplayMarkup();
  if(id==='pagoda')return `${header('SETTINGS','Timer')}<form id="timer-settings"><div class="duration-fields"><div><label class="field-label" for="focus-minutes">Focus</label><div class="minute-field"><input id="focus-minutes" name="focus" inputmode="numeric" maxlength="6" value="${formatDuration(duration(state,'focus'))}" required></div></div><div><label class="field-label" for="break-minutes">Rest</label><div class="minute-field"><input id="break-minutes" name="break" inputmode="numeric" maxlength="6" value="${formatDuration(duration(state,'break'))}" required></div></div></div><label class="field-label" for="wrap-minutes">Wrap-up minutes</label><input id="wrap-minutes" name="wrapMinutes" type="number" min="0" max="15" step="1" value="${wrapUpMinutes(state.settings.wrapMinutes)}" required><p class="panel-subtle">Use the last few minutes to save your work. Set 0 to turn this off.</p><label class="field-label" for="intention">What are you making space for?</label><input id="intention" name="intention" value="${escape(state.intention)}" placeholder="e.g. Understand a little more" maxlength="160"><p class="panel-subtle">${state.timer.id?'New durations apply to your next session.':'Choose a pace that works for you.'}</p><div class="panel-actions"><button class="panel-primary" type="submit">Save rhythm</button><button type="button" class="text-button" id="panel-timer-toggle">${state.timer.status==='running'?'Pause timer':state.timer.status==='paused'?'Continue timer':'Start timer'}</button></div></form>${timerNotificationControls()}<button type="button" class="text-button" id="open-break-ideas">Manage break ideas</button>${timerRoutines()}`;
  if(id==='task-editor')return taskEditor();
  if(id==='block-editor')return blockEditor();
  if(id==='following-task')return followingTaskMarkup();
  if(id==='capture')return `${header('QUICK CAPTURE','Leave a thought here.')}
    <form id="capture-form">
      <label class="sr-only" for="capture-text">Quick note</label>
      <textarea class="note-field" id="capture-text" name="thought" rows="4" maxlength="1000" placeholder="What’s on your mind?" required></textarea>
      ${activeCaptureContext?`<label class="capture-context-choice"><input type="checkbox" name="context"> Remember ${escape(captureContextText(activeCaptureContext))}</label>`:''}
      <div class="note-actions"><button class="note-primary" type="submit">Save note</button><button type="button" class="note-secondary" id="capture-window">Open mini window</button></div>
      <p class="note-caption"><kbd>Ctrl+Enter</kbd> to save</p>
    </form>`;
  if(id==='notes')return `${header('GARDEN NOTES','Leave it here.')}
    <div class="note-label"><label for="notes-input">Notes</label><button class="text-button" type="button" id="open-notes-board">Open Notes board</button></div>
    <textarea class="note-field" id="notes-input" placeholder="What’s on your mind?" rows="5" maxlength="20000">${escape(state.notes)}</textarea>
    <div class="note-actions">
      <button type="button" class="note-primary" id="quick-capture">Quick capture</button>
      <button type="button" class="note-secondary" id="capture-window">Open mini window</button>
      <button type="button" class="note-secondary" id="clear-notes">Clear notes</button>
    </div>
    <p class="note-caption"><kbd>Ctrl+Alt+N</kbd> for quick capture</p>
    <div id="notes-captures">${captureCards()}</div>`;
  if(id==='progress'){
    const now=new Date(),{today:p,goal}=focusCompass(state,now.getTime());
    const date=now.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'});
    const sessions=[...p.items].reverse().map(session=>`<li>
      <div class="focus-session-copy"><strong>${escape(session.intention||'Focus session')}</strong><time>${new Date(session.finishedAt).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})} · ${Math.floor(session.focusMs/60000)} min</time>${focusReviewDetails(session)}</div>
      <span class="outcome ${session.outcome==='skipped'?'skipped':''}">${session.outcome==='completed'?'Completed':'Skipped'}</span></li>`).join('');
    return `${header(date,'Today’s focus')}
      <section class="focus-today-overview" aria-label="Focus summary">
        <div class="focus-today-time"><span>Focus time</span><strong>${p.minutes} <small>min</small></strong></div>
        <progress aria-label="Daily focus goal" value="${Math.min(p.minutes,goal)}" max="${goal}"></progress>
        <div class="focus-today-goal"><span>${p.minutes>=goal?'Goal reached':`${goal-p.minutes} min to go`}</span><button type="button" id="focus-today-goal" aria-haspopup="dialog">${goal} min goal</button></div>
        <dl class="focus-today-totals"><div><dt>Completed</dt><dd>${p.completed}</dd></div><div><dt>Skipped</dt><dd>${p.skipped}</dd></div></dl>
      </section>
      <section class="focus-today-sessions"><h3>Session history</h3>${sessions?`<ul class="history-list">${sessions}</ul>`:'<p class="focus-today-empty">No focus sessions recorded today.</p>'}</section>
      <div class="focus-today-links">
        <button type="button" id="open-day-recap">${icon('calendar')}<span><strong>End-of-day recap</strong><small>Review today and see tomorrow’s plans</small></span><span class="focus-today-arrow">${icon('down')}</span></button>
        <button type="button" id="open-garden-history">${icon('sprout')}<span>Garden Field Guide</span></button>
        <button type="button" data-evening-lights>${icon('spark')}<span>Evening lights</span></button>
      </div>`;
  }
  if(id==='garden-history')return gardenHistoryMarkup();
  if(id==='garden-course')return gardenCourseMarkup();
  if(id==='garden-landmark')return gardenLandmarkMarkup();
  if(id==='day-recap')return dayRecapMarkup();
  return `${header('SETTINGS','Music & video')}
    <div class="media-sources" role="group" aria-label="Media source">
      <button type="button" data-media-source="spotify">Spotify</button><button type="button" data-media-source="youtube">YouTube</button>
    </div>
    <div class="soundtrack-controls">
      <label for="soundtrack-picker">Saved soundtracks</label><div class="music-link">
        <select id="soundtrack-picker"></select><button type="button" class="text-button" id="remove-soundtrack" disabled>Remove saved</button>
      </div>
      <details><summary>Save a soundtrack</summary>
        <form id="soundtrack-form"><label for="soundtrack-name">Name</label>
          <input id="soundtrack-name" name="name" maxlength="80" placeholder="Deep work" required>
          <p>Uses the link in the player field below.</p>
          <button class="panel-primary">Save soundtrack</button>
        </form></details>
    </div>
    <label class="field-label" for="media-link" id="media-link-label">Media link</label>
    <form id="media-form" class="music-link"><input id="media-link" type="url" required><button class="panel-primary" type="submit">Load</button></form>
    <div class="music-mini-bar" hidden><strong>YouTube</strong><button type="button" id="restore-media-panel">Expand</button><button type="button" id="hide-media-mini" title="Hide video and keep playing" aria-label="Hide video and keep playing">×</button></div>
    <div id="music-player-wrap"></div>
    <p id="media-status" role="status" class="panel-subtle"></p>
    <div class="panel-actions media-actions"><a class="panel-primary" id="open-media-external" target="_blank" rel="noopener noreferrer"></a>
      <button type="button" class="text-button" id="pop-out-youtube" hidden>Pop out video</button><button type="button" class="text-button" id="remove-player" hidden>Remove player</button></div>
    ${soundControls()}`;
}
function positionLandmarkPanel(panel,anchor){
  const viewport=window.visualViewport;
  const x=viewport?.offsetLeft||0,y=viewport?.offsetTop||0;
  const right=x+(viewport?.width||innerWidth),bottom=y+(viewport?.height||innerHeight);
  const appBounds=app.getBoundingClientRect(),dock=workspaceNav.getBoundingClientRect();
  const header=$('.topbar').getBoundingClientRect();
  const floor=Math.min(bottom,appBounds.bottom)-12;
  const navCeiling=dock.height&&dock.top>y+130?dock.top-10:floor;
  const lower=Math.min(floor,navCeiling);
  const upper=Math.max(y+12,header.bottom+9);
  const top=upper+130<=lower?upper:y+12;
  const left=x+12;
  const rail=taskSidebar.getBoundingClientRect();
  const railEdge=rail.width&&rail.left-left>=370?rail.left-12:right-12;
  const edge=Math.min(right-12,railEdge);
  panel.style.setProperty('--landmark-max-height',Math.max(0,lower-top)+'px');
  panel.style.setProperty('--landmark-max-width',Math.max(0,edge-left)+'px');

  const r=anchor.getBoundingClientRect(),width=panel.offsetWidth,height=panel.offsetHeight,gap=12;
  const besideRight=r.right+gap,besideLeft=r.left-gap-width;
  let px=r.left+(r.width-width)/2,py=r.top+(r.height-height)/2;
  if(besideRight+width<=edge)px=besideRight;
  else if(besideLeft>=left)px=besideLeft;
  else if(r.bottom+gap+height<=lower)py=r.bottom+gap;
  else if(r.top-gap-height>=top)py=r.top-gap-height;

  panel.style.left=Math.max(left,Math.min(px,edge-width))+'px';
  panel.style.top=Math.max(top,Math.min(py,lower-height))+'px';
}
function repositionLandmark(){
  if(activePanel==='garden-landmark')positionPanel(visiblePanel(),landmarkAnchor(selectedLandmark));
}
const landmarkPanelSize=new ResizeObserver(repositionLandmark);
window.visualViewport?.addEventListener('resize',repositionLandmark);
window.visualViewport?.addEventListener('scroll',repositionLandmark);

function positionCalendarPopup(panel,anchor,point){
  const viewport=window.visualViewport,appBounds=app.getBoundingClientRect(),gap=12;
  const left=Math.max(appBounds.left,viewport?.offsetLeft||0)+gap;
  const top=Math.max(appBounds.top,viewport?.offsetTop||0)+gap;
  const right=Math.min(appBounds.right,(viewport?.offsetLeft||0)+(viewport?.width||innerWidth))-gap;
  const bottom=Math.min(appBounds.bottom,(viewport?.offsetTop||0)+(viewport?.height||innerHeight))-gap;
  panel.style.setProperty('--calendar-popup-width',`${Math.max(0,right-left)}px`);
  panel.style.setProperty('--calendar-popup-height',`${Math.max(0,bottom-top)}px`);
  const {offsetWidth:width,offsetHeight:height}=panel;
  let x=point?.x??(parseFloat(panel.style.left)||left),y=point?.y??(parseFloat(panel.style.top)||top);
  if(!point&&!panel.hasAttribute('data-popup-moved')&&anchor?.isConnected){
    const rect=anchor.getBoundingClientRect();
    x=rect.left+(rect.width-width)/2;
    y=rect.top-height-8>=top?rect.top-height-8:rect.bottom+8;
  }
  panel.style.left=`${Math.max(left,Math.min(x,right-width))}px`;
  panel.style.top=`${Math.max(top,Math.min(y,bottom-height))}px`;
  if(point)panel.setAttribute('data-popup-moved','');
}
function clampOpenCalendarPopup(){
  if(activePanel==='calendar-block')positionCalendarPopup(visiblePanel());
}
const calendarPopupSize=new ResizeObserver(clampOpenCalendarPopup);
window.visualViewport?.addEventListener('resize',clampOpenCalendarPopup);
window.visualViewport?.addEventListener('scroll',clampOpenCalendarPopup);

let calendarPopupDrag;
root.addEventListener('pointerdown',event=>{
  const panel=event.target.closest('.calendar-block-popup');
  if(!panel||!event.isPrimary||event.button!==0||!event.target.closest('.panel-header')||
    event.target.closest('button:not(#move-calendar-popup)'))return;
  const {left,top}=panel.getBoundingClientRect();
  calendarPopupDrag={panel,id:event.pointerId,dx:event.clientX-left,dy:event.clientY-top};
  panel.setPointerCapture(event.pointerId);
  event.preventDefault();
  panel.querySelector('#move-calendar-popup').focus({preventScroll:true});
});
document.addEventListener('pointermove',event=>{
  if(calendarPopupDrag?.id!==event.pointerId)return;
  const {panel,dx,dy}=calendarPopupDrag;
  positionCalendarPopup(panel,null,{x:event.clientX-dx,y:event.clientY-dy});
});
for(const type of ['pointerup','pointercancel']){
  document.addEventListener(type,event=>{
    if(calendarPopupDrag?.id===event.pointerId)calendarPopupDrag=undefined;
  });
}
root.addEventListener('keydown',event=>{
  if(event.target.id!=='move-calendar-popup')return;
  const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
  if(!direction)return;
  event.preventDefault();
  const panel=event.target.closest('.calendar-block-popup'),rect=panel.getBoundingClientRect();
  positionCalendarPopup(panel,null,{x:rect.left+direction[0]*24,y:rect.top+direction[1]*24});
});

function positionPanel(panel,anchor){
  if(panel?.classList.contains('calendar-block-popup')){positionCalendarPopup(panel,anchor);return;}
  if(!anchor||!panel)return;
  if(panel.classList.contains('landmark-panel')){positionLandmarkPanel(panel,landmarkAnchor(selectedLandmark));return;}
  if(panel.classList.contains('capture-panel')){
    if(capturePointer){
      const {x,y}=capturePointer;
      const width=panel.offsetWidth,height=panel.offsetHeight;
      const left=x+width+12<innerWidth?x+12:x-width-12;
      const top=y+height+12<innerHeight?y+12:y-height-12;
      panel.style.left=`${Math.max(8,Math.min(left,innerWidth-width-8))}px`;
      panel.style.top=`${Math.max(8,Math.min(top,innerHeight-height-8))}px`;
      panel.style.transform='none';
    }
    return;
  }
  if(panel.matches('.task-editor,.garden-comparison-panel,.garden-studio-panel,.focus-plan-panel'))return;
  if(!anchor.isConnected&&anchor.hasAttribute('data-focus-plan-block'))anchor=currentTaskButton;
  const placement=anchor.isConnected?anchor:anchor.classList.contains('recap-entry')&&recapOrigin?.isConnected?recapOrigin:anchor;
  const r=placement.getBoundingClientRect(),w=panel.offsetWidth,h=panel.offsetHeight,W=window.innerWidth,H=window.innerHeight;
  let x=r.left+r.width/2-w/2,y=r.top-h+15;
  if(panel.classList.contains('focus-checklist-panel')){
    const timer=$('.sky').getBoundingClientRect();
    if(timer.left-12-w>=14)x=timer.left-12-w;
    else if(timer.right+12+w<=W-14)x=timer.right+12;
    else if(r.bottom+12+h<=H-66)y=r.bottom+12;
  }
  if(anchor.classList.contains('garden-action')) y=r.bottom+9;
  if(y<16)y=r.bottom-15;
  panel.style.left=`${Math.max(14,Math.min(x,W-w-14))}px`;
  panel.style.top=`${Math.max(16,Math.min(y,H-h-16))}px`;
}
function visiblePanel(){return root.querySelector('.panel:not(.music-hidden,.music-mini)');}
function taskEditorFields(form){
  return JSON.stringify([...new FormData(form)]);
}
const workspaceEditorFocus=new WeakMap();
root.addEventListener('focusin',event=>{
  const panel=event.target.closest('.panel');
  if(panel)workspaceEditorFocus.set(panel,event.target);
});
const editorStatus=new WeakMap();
function installEditorSaveStatus(form){
  const host=document.createElement('div');
  form.prepend(host);
  const status=saveStatus(host);
  const isDirty=()=>form.id==='task-editor-form'?hasUnsavedTaskEdits():hasUnsavedEventEdits();
  const paint=()=>status.set(isDirty()?'Unsaved edits · Save before closing':'No unsaved edits');
  form.addEventListener('input',paint);
  form.addEventListener('change',paint);
  editorStatus.set(form,status);
  paint();
}
function editorSaveFailed(form,submitter){
  editorStatus.get(form)?.set('Save failed · Your edits are still here',{
    tone:'warning',retrySave:()=>form.requestSubmit(submitter||undefined),
    copyDraft:()=>[...new FormData(form)].filter(([,value])=>value).map(([name,value])=>name+': '+value).join('\n')
  });
}
function hasUnsavedEventEdits(){
  const form=activePanel==='event-editor'&&$('#calendar-event-form');
  return Boolean(form&&taskEditorFields(form)!==eventEditorBaseline);
}
function parkWorkspaceEditor(){
  const id=activePanel,panel=visiblePanel();
  if(!panel||!(hasUnsavedTaskEdits()||hasUnsavedEventEdits()))return;
  const focus=workspaceEditorFocus.get(panel);
  const slot=workspace==='calendar'&&planner.calendarVisible()?calendarGrid.querySelector('.calendar-day'):null;
  workspaceDrafts.set(workspace,{id,panel,focus,anchor:lastAnchor,editorScroll,recapReturn,editingTaskId,taskDraft,eventDraft,
    taskEditorBaseline,taskEditorOriginal,reviewedTaskEdit,eventEditorBaseline,returnToCaptureInbox,
    day:slot?leadingPlannerDay():undefined,minute:slot?.offsetHeight?Math.round(timelineMinuteAt(calendarScroll.scrollTop,slot.offsetHeight)):undefined});
  closePanel(false,true);
  returnToCaptureInbox=false;
}
function resumeWorkspaceEditor(){
  const draft=workspaceDrafts.get(workspace);
  if(!draft)return false;
  workspaceDrafts.delete(workspace);
  ({anchor:lastAnchor,editorScroll,recapReturn,editingTaskId,taskDraft,eventDraft,
    taskEditorBaseline,taskEditorOriginal,reviewedTaskEdit,eventEditorBaseline,returnToCaptureInbox}=draft);
  activePanel=draft.id;
  root.append(draft.panel);
  lastAnchor?.setAttribute('aria-expanded','true');
  positionPanel(draft.panel,lastAnchor?.isConnected?lastAnchor:inSchedule()?$('#planner-heading'):currentTaskButton);
  (draft.focus||draft.panel.querySelector('[name=title],button')).focus({preventScroll:true});
  return true;
}
function taskEditValues(task,tasks){
  const project=state.projects.find(item=>item.id===task.projectId);
  const waiting=task.waitingFor,flex=task.flexibility;
  return {
    Title:task.text, Description:task.description||'', 'Next step':task.resumeNote||'',
    'Resume location':task.resumeLocation||'', 'Resume link':task.resumeResource||'',
    Project:project?.name||task.projectId||'Inbox',
    Section:project?.sections?.find(item=>item.id===task.sectionId)?.name||task.sectionId||'',
    Date:task.date||'', Time:task.time||'', Repeat:task.repeat==='interval'?`Every ${task.repeatEvery} days`:taskFrequencies[task.repeat||'none'],
    'Likely estimate':task.estimate??'', 'Cautious estimate':task.cautiousEstimate??'', 'Minimum useful time':task.minimumUsefulMinutes??'', Energy:task.energy||'',
    Deadline:task.deadline||'', 'Deadline time':taskDeadlineTime(task), 'Start after':task.startAfter||'', Snooze:task.snoozedUntil||'', Priority:`P${taskPriority(task)}`,
    'Task type':taskTypeDefinition(task.type,state.taskTypeCatalog)?.label||'', Color:task.calendarColor||'',
    Labels:(task.labels||[]).join(', '), Reminder:task.reminderAt?new Date(task.reminderAt).toLocaleString():'',
    Prerequisites:(task.prerequisiteIds||[]).map(id=>tasks.find(item=>item.id===id)?.text||id).join(', '),
    'Waiting for':[waiting?.subject,waiting?.followUp,waiting?.decisionOn,waiting?.fallback].filter(Boolean).join('\n'),
    'Scheduling flexibility':[flex?.mode,flex?.earliest,flex?.latest,flex?.tomorrow?'Can move to tomorrow':''].filter(Boolean).join(' · '),
    Subtasks:(task.subtasks||[]).map(item=>`${item.done?'✓':'○'} ${item.text}${item.points==null?'':` (${item.points} pts)`}`).join('\n'),
    Comments:(task.comments||[]).map(item=>item.text).join('\n')
  };
}
function rememberTaskEditor(form){
  taskEditorBaseline=taskEditorFields(form);
  const task=state.tasks.find(item=>item.id===editingTaskId);
  taskEditorOriginal=task?structuredClone(task):null;
  reviewedTaskEdit=null;
}
function reviewTaskEditorSave(form,submitter){
  if(!taskEditorOriginal)return true;
  const latest=loadState(storage),task=latest.tasks.find(item=>item.id===editingTaskId);
  if(!task){toast('This task was removed in another tab.');return false;}
  const original=taskEditValues(taskEditorOriginal,latest.tasks);
  const incoming=taskEditValues(task,latest.tasks),signature=JSON.stringify(incoming);
  const differences=Object.keys(incoming).filter(key=>incoming[key]!==original[key]);
  if(differences.length&&signature!==reviewedTaskEdit){
    taskEditorConflict.querySelector('tbody').innerHTML=differences.map(key=>
      `<tr><th scope="row">${escape(key)}</th><td>${escape(original[key]||'—')}</td><td>${escape(incoming[key]||'—')}</td></tr>`).join('');
    resubmitTaskEdit=()=>{
      reviewedTaskEdit=signature;
      if(form.isConnected)form.requestSubmit(submitter||undefined);
    };
    if(!taskEditorConflict.open)taskEditorConflict.showModal();
    return false;
  }
  const current=state.tasks.find(item=>item.id===editingTaskId);
  if(current&&JSON.stringify(current)!==JSON.stringify(task))state.tasks[state.tasks.indexOf(current)]=task;
  return true;
}
taskEditorConflict.addEventListener('click',event=>{
  const action=event.target.closest('button')?.value;
  if(!action)return;
  const submit=resubmitTaskEdit;
  resubmitTaskEdit=null;
  taskEditorConflict.close();
  if(action==='save')submit?.();
});
taskEditorConflict.addEventListener('cancel',()=>{resubmitTaskEdit=null;});
function hasUnsavedTaskEdits(){
  const form=activePanel==='task-editor'&&$('#task-editor-form');
  return Boolean(form&&taskEditorFields(form)!==taskEditorBaseline);
}
function confirmTaskEditorLeave(restore,retry){
  if(taskEditorUnsaved.open)return true;
  if(!hasUnsavedTaskEdits())return false;
  taskEditorLeave={restore,retry};
  taskEditorUnsaved.showModal();
  return true;
}
function keepEditingTask(){
  taskEditorLeave=null;
  taskEditorUnsaved.close();
  const form=$('#task-editor-form');
  if(form&&!form.closest('.panel').contains(document.activeElement))$('#task-title').focus({preventScroll:true});
}
taskEditorUnsaved.addEventListener('cancel',event=>{
  event.preventDefault();keepEditingTask();
});
taskEditorUnsaved.addEventListener('click',event=>{
  const action=event.target.closest('button')?.value;
  if(!action)return;
  if(action==='keep'){keepEditingTask();return;}
  const leave=taskEditorLeave,form=$('#task-editor-form');
  keepEditingTask();
  if(!leave||!form)return;
  if(action==='save'){
    form.requestSubmit();
    if(!form.isConnected)leave.retry?.();
  }else if(action==='discard'){
    closePanel(leave.restore,true);
    leave.retry?.();
  }
});
function keepEditorScroll(){
  const origin=workspace;
  const scrollers=[document.scrollingElement,...document.querySelectorAll(
    '#task-sidebar, #task-board, #planner-content, #calendar-scroll, #calendar-task-tray, #notes-workspace .sticky-viewport'
  )].filter(element=>element?.getClientRects().length);
  const offsets=scrollers.map(element=>({element,left:element.scrollLeft,top:element.scrollTop}));
  const columnSelector='#planner-content [data-board-key] > .planner-column-body';
  const columnOffsets=new Map([...document.querySelectorAll(columnSelector)].map(element=>[element.parentElement.dataset.boardKey,element.scrollTop]));
  return ()=>{
    if(workspace!==origin)return;
    for(const {element,left,top} of offsets)element.scrollTo({left,top,behavior:'instant'});
    for(const element of document.querySelectorAll(columnSelector)){
      const top=columnOffsets.get(element.parentElement.dataset.boardKey);
      if(top!==undefined)element.scrollTop=top;
    }
  };
}
function openPanel(id,anchor,landmarkIndex=null){
  const nextRecap=anchor?.hasAttribute('data-recap-entry-key')?recapReturn:null;
  if(closePanel(false)===false)return;
  recapReturn=nextRecap;
  if(id==='task-editor'||id==='block-editor'&&workspace==='calendar')editorScroll=keepEditorScroll();
  if(id==='day-recap')recapMove=null;
  if(id==='capture')activeCaptureContext=currentCaptureContext();
  if(id==='focus-goal')goalTimer=state.timer;
  if(id==='focus-task'){focusPlanView='order';focusPlanEarlier=false;}
  if(id==='appearance')seasonPreview=effectiveAppearance.season;
  if(id==='garden-studio')studio.open();
  if(id==='task-types')taskTypeEditorBaseline=JSON.stringify(state.taskTypeCatalog);
  selectedLandmark=landmarkIndex;
  if(selectedLandmark!==null)$(`[data-garden-landmark="${selectedLandmark}"]`)?.classList.add('landmark-selected');
  activePanel=id;lastAnchor=anchor;anchor?.setAttribute('aria-expanded','true');
  renderGardenTaskReminder();
  let panel=root.querySelector('#music-panel');
  if(id==='music'&&panel){panel.classList.remove('music-hidden','music-mini');panel.querySelector('.music-mini-bar').hidden=true;panel.setAttribute('aria-hidden','false');panel.setAttribute('aria-modal','true');panel.querySelector('h2').id='panel-title';panel.setAttribute('aria-labelledby','panel-title');panel.removeAttribute('aria-label');panel.inert=false;}
  else{panel=document.createElement('section');panel.className=id==='capture'?'panel capture-panel lake-note':id==='notes'?'panel lake-note':id==='task-editor'?'panel task-editor task-detail-panel':['event-editor','calendar-list-editor','ritual-schedules','replan-today','plan-tomorrow','plan-deadline','build-week','catch-up','schedule-drop','routine-editor','availability','task-tradeoffs','calendar-day-templates','project-resources'].includes(id)?'panel task-editor event-editor':id==='block-editor'?'panel task-editor':id==='appearance'?'panel appearance-panel':id==='garden-comparison'?'panel garden-comparison-panel':id==='garden-studio'?'panel garden-studio-panel':id==='garden-landmark'?'panel landmark-panel':['focus-subtasks','project-context'].includes(id)?'panel focus-checklist-panel':'panel';if(id==='music')panel.id='music-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','panel-title');panel.innerHTML=panelContent(id);root.appendChild(panel);if(id==='music')mountMedia();}
  if(['task-editor','block-editor','event-editor'].includes(id))panel.classList.add('workspace-editor');
  if(id==='subscriptions')panel.classList.add('task-editor','event-editor','subscriptions-panel');
  if(id==='task-reminders')panel.classList.add('task-editor','event-editor','task-reminders-panel');
  if(id==='context-reminders')panel.classList.add('task-editor','event-editor','context-reminders-panel');
  if(id==='waiting-reply')panel.classList.add('task-editor','event-editor','waiting-reply-panel');
  if(id==='reminder-slot')panel.classList.add('task-editor','event-editor','reminder-slot-panel');
  if(id==='schedule-drop')panel.classList.add('calendar-move-panel');
  if(id==='actual-activity')panel.classList.add('task-editor','event-editor','actual-activity-panel');
  if(id==='actual-day-draft')panel.classList.add('task-editor','event-editor','actual-day-draft-panel');
  if(id==='event-attendance')panel.classList.add('task-editor','event-editor','attendance-panel');
  if(id==='task-types'){panel.classList.add('task-editor','event-editor','task-types-panel');updateTaskTypeOrderControls();}
  if(id==='focus-task')panel.classList.add('focus-plan-panel');
  if(id==='admin-sandbox')panel.classList.add('admin-sandbox-panel');
  if(id==='following-task')panel.classList.add('task-editor','event-editor');
  if(id==='calendar-block')panel.classList.add('calendar-block-popup');
  if(id==='schedule-opening'||id==='day-canvas-gap')panel.classList.add('task-editor','event-editor');
  if(id==='session-output')panel.classList.add('task-editor','event-editor','session-output-editor');
  if(id==='progress')panel.classList.add('focus-today-panel');
  if(id==='day-recap')panel.classList.add('day-recap-panel');
  if(id==='garden-tools'){panel.classList.add('garden-tools-panel');filterGardenTools(panel);}
  addGardenToolsReturn(panel,id,anchor);
  syncSettingsNavigation(panel,id);
  if(id==='routine-editor')updatePhaseButtons();
  if(id==='break-ideas')renderBreakSuggestion();
  if(id==='appearance')renderSeasonPreview();
  if(id==='garden-comparison')renderGardenComparison(comparisonDates);
  if(id==='garden-studio')studio.mount(panel.querySelector('#garden-studio-form'));
  if(id==='capture')captureDraft=bindCaptureDraft(panel.querySelector('#capture-text'),storage);
  const annotationForm=panel.querySelector('#daily-ritual-form[data-kind="annotate"]');
  if(annotationForm)annotationDraft=bindReadingDraft(annotationForm,storage,'annotation',annotationForm.dataset.date);
  const scheduleForm=panel.querySelector('#task-editor-form,#block-editor-form');
  const batchForm=panel.querySelector('#task-batch-form');
  if(batchForm)updateTaskBatchForm(batchForm);
  applyTaskTypeDefaults(scheduleForm);
  if(scheduleForm)updateScheduleEditor(scheduleForm);
  updateTaskCaptureMatches(panel.querySelector('#task-editor-form,#calendar-event-form'));
  const followingForm=panel.querySelector('#following-task-form');
  if(followingForm)refreshFollowingTask(followingForm);
  const eventForm=panel.querySelector('#calendar-event-form');
  if(eventForm){syncCalendarEntry(eventForm);eventEditorBaseline=taskEditorFields(eventForm);}
  if(id==='task-editor')rememberTaskEditor(scheduleForm);
  for(const form of [id==='task-editor'?scheduleForm:null,eventForm].filter(Boolean))installEditorSaveStatus(form);
  if(id==='music')syncSound();
  positionPanel(panel,anchor);wake();
  if(id==='garden-landmark')landmarkPanelSize.observe(panel);
  if(id==='calendar-block')calendarPopupSize.observe(panel);
  const firstControl=panel.querySelector(id==='appearance'?'input:checked':id==='task-editor'||id==='event-editor'?'[name=title]':'input,textarea,select')||panel.querySelector('button');
  const initialFocus=panel.classList.contains('garden-settings-panel')||['replan-today','plan-tomorrow','plan-deadline','build-week','catch-up','project-context','schedule-drop','garden-landmark','garden-comparison','garden-studio','garden-tools','focus-task'].includes(id)||id==='task-editor'&&editingTaskId?panel.querySelector('#panel-title'):firstControl;
  if(initialFocus.id==='panel-title')initialFocus.tabIndex=-1;
  if(!annotationForm||!annotationDraft.focus())initialFocus.focus({preventScroll:true});
  if(id==='focus-task')scrollFocusPlanAgenda(panel);
}
function closePanel(restore=true,taskEditsResolved=false){
  if(activePanel==='garden-studio'&&!studio.canLeave())return false;
  if((activePanel==='capture'&&captureDraft?.save()===false)||(activePanel==='daily-ritual'&&annotationDraft?.save()===false))return false;
  if(!taskEditsResolved&&hasUnsavedEventEdits()&&!window.confirm('Discard unsaved Calendar edits?'))return false;
  if(!taskEditsResolved&&confirmTaskEditorLeave(restore))return false;
  if(taskEditsResolved&&activePanel==='task-editor')taskEditorBaseline=taskEditorFields($('#task-editor-form'));
  if(restore&&returnToCaptureInbox&&(['capture-project','capture-link'].includes(activePanel)||activePanel==='task-editor'&&taskDraft?.captureKey)){
    returnToCaptureInbox=false;openCaptureInbox(false);return;
  }
  const closed=activePanel,wasEvening=closed==='evening-lights';
  if(closed==='focus-displacement')pendingFocusDisplacement=null;
  const discardFocusPreview=closed==='focus-replay'&&focusCorrectionPreview;
  if(discardFocusPreview)focusCorrectionPreview=null;
  const resumeToday=restore&&takeTodayBlockReturn();
  if(!restore&&closed&&todayCalendarReturn?.panel===closed)todayCalendarReturn.panel=null;
  const returnToEditorOrigin=closed==='task-editor'&&(taskDraft?.returnToToday||taskDraft?.returnToSearch);
  if(closed==='task-editor'){taskEditorBaseline=undefined;taskEditorOriginal=null;reviewedTaskEdit=null;}
  if(closed==='event-editor')eventEditorBaseline=undefined;
  if(closed==='capture')captureDraft=null;
  if(closed==='daily-ritual')annotationDraft=null;
  const restoreScroll=editorScroll,place=recapReturn;
  const returnSlot=closed==='event-editor'&&eventDraft?.keyboardSlot;
  editorScroll=null;recapReturn=null;
  app.classList.remove('evening-view','evening-layout');
  if(activePanel==='garden-landmark')landmarkPanelSize.disconnect();
  if(closed==='calendar-block'){calendarPopupSize.disconnect();calendarPopupDrag=undefined;}
  const p=visiblePanel();if(p){if(p.id==='music-panel'){p.classList.add('music-hidden');p.setAttribute('aria-hidden','true');p.inert=true;p.querySelector('h2').id='music-hidden-title';p.setAttribute('aria-labelledby','music-hidden-title');}else p.remove();}
  lastAnchor?.setAttribute('aria-expanded','false');
  if(selectedLandmark!==null)$(`[data-garden-landmark="${selectedLandmark}"]`)?.classList.remove('landmark-selected');
  selectedLandmark=null;
  activePanel=null;
  if(discardFocusPreview)redrawActualCorrection();
  renderGardenTaskReminder();
  if(wasEvening)render();
  restoreScroll?.();
  if(resumeToday)resumeToday();
  else if(restore&&returnToEditorOrigin)returnToEditorOrigin();
  else if(restore&&lastAnchor&&!returnToRecap(place)){
    if(returnSlot&&canUseCalendarCursor()){
      returnToCalendarSlot(returnSlot);
    }else if(workspace==='calendar'&&['task-editor','block-editor','following-task','calendar-block','focus-replay'].includes(closed)){
      restoreCalendarEditorFocus(lastAnchor);
    }else{
      const anchor=lastAnchor.isConnected?lastAnchor:lastAnchor.classList.contains('recap-entry')&&recapOrigin?.isConnected?recapOrigin:
        inSchedule()?$('#planner-heading'):lastAnchor.closest('.focus-plan-panel')?currentTaskButton:$('#sidebar-calendar');
      anchor.focus({preventScroll:true});
    }
  }
  wake();
}
function refreshPanel(){
  if(activePanel==='focus-estimate')return;
  if(activePanel==='task-batch')return;
  if(activePanel==='garden-studio'||activePanel==='capture'||taskEditorConflict.open||hasUnsavedTaskEdits()||hasUnsavedEventEdits())return;
  if(!activePanel||activePanel==='music'||activePanel==='waiting-reply'||activePanel==='focus-replay'&&$('#focus-correction')?.open)return;
  const p=visiblePanel();
  if(!p)return;
  if(activePanel==='resume'){updateHandoffEditor();return;}
  if(activePanel==='daily-ritual'&&annotationDraft)return;
  const focusId=p.contains(document.activeElement)?document.activeElement.id:null;
  const planScroll=activePanel==='focus-task'?['.focus-plan-layout','.focus-plan-agenda','.focus-plan-work'].map(selector=>
    [selector,p.querySelector(selector).scrollTop]):[];
  const sandboxDataOpen=p.querySelector('.sandbox-data')?.open;
  const calendarPopupScroll=p.querySelector('.calendar-block-popup-body')?.scrollTop;
  p.innerHTML=panelContent(activePanel);
  for(const [selector,top] of planScroll)p.querySelector(selector).scrollTop=top;
  if(activePanel==='garden-tools')filterGardenTools(p);
  addGardenToolsReturn(p,activePanel,lastAnchor);
  syncSettingsNavigation(p,activePanel);
  if(sandboxDataOpen)p.querySelector('.sandbox-data').open=true;
  if(activePanel==='routine-editor')updatePhaseButtons();
  const scheduleForm=p.querySelector('#task-editor-form,#block-editor-form');
  applyTaskTypeDefaults(scheduleForm);
  if(scheduleForm)updateScheduleEditor(scheduleForm);
  if(activePanel==='task-editor'){rememberTaskEditor(scheduleForm);installEditorSaveStatus(scheduleForm);}
  if(activePanel==='event-editor'){
    const form=p.querySelector('#calendar-event-form');
    syncCalendarEntry(form);
    eventEditorBaseline=taskEditorFields(form);installEditorSaveStatus(form);
  }
  if(activePanel==='calendar-block')updateBlockPreview(Date.now());
  if(calendarPopupScroll)p.querySelector('.calendar-block-popup-body').scrollTop=calendarPopupScroll;
  if(activePanel==='break-ideas')renderBreakSuggestion();
  if(activePanel==='appearance')renderSeasonPreview();
  if(activePanel==='garden-comparison')renderGardenComparison(comparisonDates);
  positionPanel(p,lastAnchor);
  if(focusId)(document.getElementById(focusId)||(focusId==='sandbox-next-unlock'?$('#sandbox-star'):null))?.focus({preventScroll:true});
  else if(activePanel==='focus-task')p.querySelector('button')?.focus({preventScroll:true});
}
function refreshTasks(){calendarHistory=undefined;renderTasks();renderAgenda();if(inSchedule())renderCalendar();render();}

function agendaStart(now){return (now.getHours()-1)*60+agendaOffset;}

function renderAgenda(now=new Date()){
  const minute=now.getHours()*60+now.getMinutes();
  const start=agendaStart(now);
  const end=start+300;
  const firstDay=Math.floor(start/1440);
  const startDate=shiftDay(now,firstDay);
  const endDate=shiftDay(now,Math.floor(end/1440));
  const dateLabel=date=>date.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'});
  const endLabel=dayKey(startDate)===dayKey(endDate)?'':`${dateLabel(endDate)}, `;
  const range=`${dateLabel(startDate)} · ${timeLabel(start-firstDay*1440)} – ${endLabel}${timeLabel(end-Math.floor(end/1440)*1440)}`;
  if(agendaRange.textContent!==range)agendaRange.textContent=range;
  const ticks=Array.from({length:5},(_,index)=>`<div>${timeLabel(((start+index*60)%1440+1440)%1440)}</div>`).join('');
  const tasks=gardenTasks().filter(task=>!task.waitingFor);
  const columns=calendarAgendaWindow(tasks,state.calendarEvents,now,start,end).map(({date,from,to,offset,entries})=>{
    const blocks=entries.map(({block,start,end,lane,lanes,clipOffset})=>
      calendarBlockMarkup({...block,lane,lanes},date,start-offset-from,end-offset-from,true,clipOffset)).join('');
    return `<div class="calendar-day mini-calendar-day" data-date="${dayKey(date)}" data-from="${from}" data-span="${to-from}" style="--slice-offset:${offset+from-start};--slice-span:${to-from}">${blocks}</div>`;
  }).join('');
  const grid=`<div class="mini-hours calendar-hours" aria-hidden="true">${ticks}</div><div class="mini-track">${columns}<div class="mini-now" aria-hidden="true"></div></div>`;
  if(grid!==agendaMarkup){
    agendaList.innerHTML=grid;
    agendaMarkup=grid;
  }
  const nowLine=agendaList.querySelector('.mini-now');
  nowLine.hidden=minute<start||minute>=end;
  if(!nowLine.hidden)nowLine.style.setProperty('--now-minute',minute-start);
  calendarPanel.querySelector('.calendar-now')?.style.setProperty('--now-minute',minute);
  agendaMinute=Math.floor(now.getTime()/60000);
}

let calendarHistory,calendarHistoryLength=-1,calendarActivity,focusBookingTasks,calendarTotals=new Map(),earlyCalendarFinishes=new Map();
let calendarTimingRecords=new Map(),calendarCheckoffTotals=new Map(),overlayTimingCache=null;
function focusTotals(){
  if(calendarHistory!==state.history||calendarHistoryLength!==state.history.length||calendarActivity!==state.taskActivity||focusBookingTasks!==state.tasks){
    calendarHistory=state.history;
    calendarHistoryLength=calendarHistory.length;
    calendarActivity=state.taskActivity;
    focusBookingTasks=state.tasks;
    calendarTimingRecords=calendarFocusRecords(calendarHistory,focusBookingTasks);
    calendarTotals=new Map([...calendarTimingRecords].map(([key,record])=>[key,record.focusMs]));
    calendarCheckoffTotals=new Map(checkedOffSessions(calendarActivity).map(session=>[
      calendarFocusKey(session.taskId,session.calendarBlock.occurrence,session.calendarBlock.blockId),session.focusMs
    ]));
    earlyCalendarFinishes=calendarEarlyFinishes(calendarHistory,calendarActivity);
  }
  return calendarTotals;
}
function overlayFocusRecords(now,sessions){
  focusTotals();
  const timer=state.timer;
  if(timer.mode!=='focus'||!timer.id)return calendarTimingRecords;
  const minute=Math.floor(now/60000);
  const cache=overlayTimingCache;
  if(cache?.records===calendarTimingRecords&&cache.timer===timer&&cache.status===timer.status&&cache.replay===timer.replay&&cache.minute===minute){
    return cache.result;
  }
  const live=(sessions||replaySessions([],timer,now)).find(session=>session.mode==='focus'&&session.live);
  const result=live?calendarFocusRecords(state.history,state.tasks,live):calendarTimingRecords;
  overlayTimingCache={records:calendarTimingRecords,timer,status:timer.status,replay:timer.replay,minute,result};
  return result;
}
function blockTimingComparison(task,block,occurrence,slot,records){
  const record=records.get(calendarFocusKey(task.id,occurrence,block));
  return calendarTimingComparison(slot,record,slot&&!openFocusBlock({task,occurrence,taskDay:slot.taskDay}));
}
function calendarTaskProgress(task,block,occurrence,now){
  const progress=calendarBlockProgress(task,block,occurrence,focusTotals(),now,earlyCalendarFinishes);
  const credit=calendarCheckoffTotals.get(calendarFocusKey(task.id,occurrence,block));
  if(progress.status!=='done'||progress.focusMs||!credit)return progress;
  const booked=calendarTaskBlock(task,block,occurrence)?.minutes*60000;
  return {...progress,focusMs:credit,checkedOff:true,...(credit>booked?{overrunMs:credit-booked}:{})};
}
function progressForBlock(block,now=Date.now()){
  return calendarTaskProgress(block.task,block.blockId,block.occurrence,now);
}
function syncCalendarProgress(now){
  const tasks=new Map(state.tasks.map(task=>[task.id,task]));
  for(const button of app.querySelectorAll('.calendar-block[data-task],.planner-event[data-open-time]')){
    const {task,block,occurrence}=button.dataset;
    const item=tasks.get(task);
    if(!item)continue;
    const progress=calendarTaskProgress(item,block,occurrence,now);
    const {status,focusMs,finishedEarly,overrunMs}=progress;
    const labelText=calendarProgressLabel(progress);
    if(button.hasAttribute('data-focus-span')){
      const span=Number(button.dataset.focusSpan),offset=Number(button.dataset.focusOffset);
      const fill=calendarFocusFillMinutes(focusMs,offset,span);
      button.style.setProperty('--focus-fill-minutes',fill);
      button.style.setProperty('--focus-fill',`${100*fill/span}%`);
    }
    button.dataset.blockStatus=status;
    button.toggleAttribute('data-finished-early',Boolean(finishedEarly));
    button.toggleAttribute('data-focus-overrun',Boolean(overrunMs));
    const label=button.querySelector('.calendar-block-state');
    if(label&&label.textContent!==labelText){label.hidden=!labelText;label.textContent=labelText;}
    const focusText=button.hasAttribute('data-focus-span')&&focusMs?`${durationWords(focusMs)} ${progress.checkedOff?'credited at checkoff':'focus'}`:'';
    const accessible=[button.dataset.blockLabel,labelText,focusText,button.dataset.blockTiming].filter(Boolean).join(', ');
    if(button.getAttribute('aria-label')!==accessible)button.setAttribute('aria-label',accessible);
    if(button.dataset.blockHover){
      const hover=[button.dataset.blockHover,focusText,finishedEarly||overrunMs?labelText:'',button.dataset.blockTiming].filter(Boolean).join(' · ');
      if(button.title!==hover)button.title=hover;
      if(button.hasAttribute('data-timeline-label')&&button.dataset.timelineLabel!==hover)button.dataset.timelineLabel=hover;
    }
  }
}
function shownCalendarEvents(){
  return workspace==='calendar'?visibleCalendarEvents(state.calendarEvents,state.calendars,state.hiddenCalendars):state.calendarEvents;
}
function calendarEventAppearance(event,style){
  return eventColorAttributes(eventCalendarColor(event,state.calendars),style);
}

function renderCalendarRail(selectedDate,monthOverride){
  if(workspace!=='calendar')return;
  const key=dayKey(selectedDate);
  if(key!==railDate){railDate=key;railMonth=selectedDate;}
  if(monthOverride)railMonth=monthOverride;
  const first=new Date(railMonth.getFullYear(),railMonth.getMonth(),1),start=weekDays(first)[0];
  const today=dayKey();
  const calendars=calendarCatalog(state.calendars,state.calendarEvents,state.calendarImports);
  const row=calendar=>{
    const freshness=calendar.imported&&importFreshness(calendar.importedAt);
    return `<div class="calendar-list-entry"><label>
    <input type="checkbox" data-calendar-visibility="${escape(calendar.id)}" ${state.hiddenCalendars.includes(calendar.id)?'':'checked'}>
    <span class="calendar-color-dot" ${eventColorAttributes(calendar.color)}></span><span>${escape(calendar.name)}
    ${freshness?`<small class="calendar-import-status" ${freshness.stale?'data-stale':''}>${escape(freshness.label)}</small>`:''}</span></label>
    ${!calendar.imported&&calendar.id!=='tasks'?`<button type="button" class="calendar-list-edit" data-calendar-list-edit="${escape(calendar.id)}" aria-label="Edit ${escape(calendar.name)} calendar">${icon('sliders')}</button>`:''}</div>`;
  };
  const monthLabel=railMonth.toLocaleDateString([],{month:'long',year:'numeric'});
  const markup=`<div class="calendar-mini-month">
    <div class="calendar-mini-heading"><strong>${monthLabel}</strong>
      <button type="button" data-calendar-mini-step="-1" aria-label="Previous mini-calendar month">${icon('left')}</button>
      <button type="button" data-calendar-mini-step="1" aria-label="Next mini-calendar month">${icon('right')}</button></div>
    <div class="calendar-mini-dates">
      ${weekDays(first).map(day=>`<span aria-hidden="true">${day.toLocaleDateString([],{weekday:'narrow'})}</span>`).join('')}
      ${Array.from({length:42},(_,index)=>{
        const date=shiftDay(start,index),id=dayKey(date);
        return `<button type="button" data-calendar-mini-day="${id}" aria-label="${escape(date.toLocaleDateString([],{dateStyle:'full'}))}" aria-pressed="${id===key}"
          ${id===today?'aria-current="date"':''} ${date.getMonth()!==first.getMonth()?'class="other-month"':''}>${date.getDate()}</button>`;
      }).join('')}
    </div></div>
    <section class="calendar-list"><header><h3>My calendars</h3>
      <button type="button" data-calendar-list-new aria-label="Add calendar" title="Add calendar">${icon('plus')}</button></header>
      ${calendars.filter(item=>!item.imported).map(row).join('')}
      ${row({id:'tasks',name:'Tasks & rituals',color:'slate'})}
    </section>
    ${calendars.some(item=>item.imported)?`<section class="calendar-list"><header><h3>Imported calendars</h3></header>${calendars.filter(item=>item.imported).map(row).join('')}</section>`:''}`;
  if(markup===railMarkup)return;
  const focused=calendarRail.contains(document.activeElement)?{...document.activeElement.dataset}:null;
  calendarRail.innerHTML=markup;railMarkup=markup;
  if(focused){
    for(const [data,value] of Object.entries(focused)){
      const target=[...calendarRail.querySelectorAll('button,input')].find(el=>el.dataset[data]===value);
      if(target){target.focus({preventScroll:true});break;}
    }
  }
}

function syncCalendarRail(){
  const open=compactCalendarRail.matches?calendarPanel.classList.contains('calendar-rail-open'):
    !calendarPanel.classList.contains('calendar-rail-collapsed');
  calendarRailToggle.setAttribute('aria-expanded',String(open));
}
compactCalendarRail.addEventListener('change',syncCalendarRail);
syncCalendarRail();

function timelineBlockAttributes(length,title,time,overlapping=false){
  const density=length<10?'marker':length<24?'compact':'full';
  return ` data-timeline-density="${density}"${density==='full'?'':` data-timeline-label="${escape(title+' · '+time+(overlapping?' · Overlap':''))}"`}${overlapping?' data-overlap':''}`;
}
function tentativeBadge(){return '<span class="calendar-tentative-badge" aria-hidden="true">Tentative</span>';}
function calendarBlockMarkup(block,date,visibleStart=block.start,visibleEnd=block.end,mini=false,clipOffset=0,taskLinks,timingRecords){
  const {task,blockId,lane,lanes,continues,occurrence}=block;
  if(block.nextDay)date=shiftDay(date,1);
  const length=visibleEnd-visibleStart;
  const timeline=!mini&&workspace==='calendar';
  const placement=`--start:${visibleStart};--length:${visibleEnd-visibleStart};--lane:${lane};--lanes:${lanes};`;
  if(block.ritual)return `<div class="calendar-block calendar-ritual-block" ${block.overlapping?'data-overlap':''} style="${placement}">${renderDailyRituals(dayKey(date),[block.ritual],false)}</div>`;
  const slot=block.event||calendarTaskBlock(task,blockId,occurrence);
  const time=calendarBlockTimeLabel(block,slot);
  const name=block.event?block.event.title:task.text;
  const endsTomorrow=task&&slot&&slot.end>shiftDay(date,1);
  const midnight=task&&timeline&&(continues?'from':endsTomorrow&&visibleEnd===1440?'into':'');
  const midnightHint=midnight==='from'?'Continued from yesterday':midnight==='into'?'Continues tomorrow':'';
  const overnightAttrs=midnight?` data-midnight="${midnight}"`:'';
  const continuation=midnight?`<span class="calendar-overnight" aria-hidden="true">${continues?'↳':'↓'}</span>`:'';
  const nextDayAttrs=block.nextDay?' data-next-day-block':'';
  const wholeEnd=!block.nextDay&&visibleEnd>1440;
  const group=calendarOverlapAttributes(block.overlapGroup,name);
  const overlap=timeline&&block.overlapping?', overlaps another block':'';
  const progress=task?progressForBlock(block):null;
  const progressLabel=progress?calendarProgressLabel(progress):'';
  const focusText=progress?.focusMs?`${durationWords(progress.focusMs)} ${progress.checkedOff?'credited at checkoff':'focus'}`:'';
  const links=taskLinks?.get(task?.id);
  const comparison=task&&timingRecords&&blockTimingComparison(task,blockId,occurrence,slot,timingRecords);
  const deltas=comparison?[comparison.start,comparison.end].filter(Boolean):[];
  const timingText=deltas.map(item=>item.label).join(' · ');
  const timingBadge=timingText?`<span class="calendar-block-timing">${deltas.map(({direction,label})=>`<span data-direction="${direction}">${label}</span>`).join('')}</span>`:'';
  const rhythm=task&&slot?`Planned ${calendarBlockRhythm(slot.minutes*60000,slot.rhythm)}`:'';
  const late=Boolean(task&&slot&&finishesAfterDeadline(task,slot.end));
  const tentative=slot?.tentative===true;
  const tentativeLabel=tentative?'Tentative':'';
  const deadlineStatus=late?`Ends after deadline · Due ${taskDeadlineLabel(task)}`:'';
  const displayTime=[time,tentativeLabel,deadlineStatus,rhythm,timingText,focusText,progress?.finishedEarly||progress?.overrunMs?progressLabel:'',...(links||[])].filter(Boolean).join(' · ');
  const density=mini?` data-agenda-density="${length<14?'marker':length<28?'compact':'full'}"`:
    timeline?timelineBlockAttributes(length,slot?.pinned&&!block.event?`${name} · Pinned`:name,displayTime,block.overlapping):'';
  let handles='';
  if(slot&&!slot.pinned&&!mini&&!block.nextDay&&workspace==='calendar'&&(!block.event||block.event.manual)){
    const finish=new Date(slot.end);
    const endsHere=wholeEnd||dayKey(finish)===dayKey(date)||visibleEnd===1440&&+finish===+shiftDay(date,1);
    handles=`${continues?'':'<span data-resize-edge="start" aria-hidden="true"></span>'}
      ${endsHere?'<span data-resize-edge="end" aria-hidden="true"></span>':''}`;
  }
  if(block.event){
    const day=eventOccurrenceDay(block.event);
    const status=state.eventAttendance.find(item=>item.id===attendanceId(block.event.id,day))?.status;
    const detail=[time,tentativeLabel,status&&attendanceStatuses[status]].filter(Boolean).join(' · ');
    const eventDensity=timeline?timelineBlockAttributes(length,name,detail,block.overlapping):density;
    return `<button type="button" class="calendar-block ${block.event.manual?'manual-event':'imported-block'}" ${calendarEventAppearance(block.event,placement)} data-calendar-event="${escape(block.event.id)}" data-event-day="${day}"${nextDayAttrs}${eventDensity}${group}${tentative?' data-tentative':''}${status?` data-attendance-status="${status}"`:''} aria-haspopup="dialog" title="${escape(name)} · ${escape(detail)}${overlap}" aria-label="${escape(name)}, ${escape(detail)}, ${block.event.manual?'event':'imported event'}${overlap}"><strong>${tentative?tentativeBadge():''}${escape(name)}</strong><span class="calendar-block-time">${escape(detail)}</span>${handles}</button>`;
  }
  const title=[task.text,tentativeLabel,task.optional?'Optional':'',date.toLocaleDateString([],{weekday:'long'}),time,midnightHint].filter(Boolean).join(', ');
  const done=!openFocusBlock(block);
  const important=taskPriority(task)===1;
  const pinned=slot?.pinned?', pinned':'';
  const label=`Open ${escape(title)}${important?', important':''}${pinned}${overlap}${late?`, ${escape(deadlineStatus)}`:''}${links?.size?', linked work':''}${rhythm?`, ${escape(rhythm)}`:''}`;
  const offset=clipOffset+(continues&&slot?1440-slot.start.getHours()*60-slot.start.getMinutes():0);
  const restBands=calendarRestBands(slot?.minutes,offset,length,slot?.rhythm).map(({start,length:restLength})=>
    `<i class="calendar-rest-band" aria-hidden="true" style="--rest-start:${start};--rest-length:${restLength}"></i>`).join('');
  const fill=calendarFocusFillMinutes(progress.focusMs,offset,length);
  const shade=`--focus-fill-minutes:${fill};--focus-fill:${100*fill/length}%;`;
  const hover=[name,tentativeLabel,task.optional?'Optional':'',time,deadlineStatus,rhythm,midnightHint,slot?.pinned?'Pinned':'',overlap?'Overlap':'',...(links||[])].filter(Boolean).join(' · ');
  const hoverText=[hover,focusText,progress.finishedEarly||progress.overrunMs?progressLabel:'',timingText].filter(Boolean).join(' · ');
  return `<button type="button" draggable="${!pinned&&!block.nextDay}"${overnightAttrs}${nextDayAttrs} class="calendar-block${task.priority?' calendar-priority':''}${done?' calendar-done':''}" data-priority="${taskPriority(task)}" ${taskColorAttributes(taskDisplayColor(task),placement+shade)}${density}${group} ${tentative?'data-tentative':''} ${late?'data-deadline-late':''} ${pinned?'data-study-pinned':''} ${task.optional?'data-optional':''} data-important="${important}" data-task="${escape(task.id)}" data-block="${escape(blockId)}" data-occurrence="${occurrence}" data-task-day="${escape(block.taskDay)}" data-block-status="${progress.status}" data-block-label="${label}" data-block-hover="${escape(hover)}" ${timingText?`data-block-timing="${timingText}"`:''} data-focus-span="${length}" data-focus-offset="${offset}" ${progress.finishedEarly?'data-finished-early':''} ${progress.overrunMs?'data-focus-overrun':''} aria-label="${[label,progressLabel,escape(focusText),timingText].filter(Boolean).join(', ')}" aria-haspopup="dialog" title="${escape(hoverText)}">
    <i class="calendar-focus-fill" aria-hidden="true"></i>${restBands}${late?'<i class="calendar-deadline-edge" aria-hidden="true"></i>':''}<strong>${pinned?`<span class="study-block-pin-icon" aria-hidden="true">${icon('pin')}</span>`:''}${links?.size?'<span class="calendar-linked-indicator" aria-hidden="true">↳</span>':''}${late?'<span class="calendar-deadline-flag" aria-hidden="true">!</span>':''}${tentative?tentativeBadge():''}${continuation}${escape(task.text)}</strong><span class="calendar-block-time">${escape(time)}</span>${timingBadge}<span class="calendar-block-state" ${progressLabel?'':'hidden'}>${progressLabel}</span>${handles}</button>`;
}

function renderCalendar(){
  planner.render();
}
installBatchMove({button:$('#calendar-batch'),getState:()=>state,visibleTasks:()=>planner.calendarTasks(),visibleEvents:shownCalendarEvents,startDay:leadingPlannerDay,notify:confirmChange,
  reasonField:moveReasonField(),compare:compareCalendarMove,comparisonMarkup:moveDayMarkup,
  save:(changes,reason)=>confirmBookingDisplacement(changes)&&commitCalendarCopies(changes,reason)});
function commitCalendarCopies(changes,moveReason){
    const previous={tasks:state.tasks,calendarEvents:state.calendarEvents};
    Object.assign(state,changes);
    if(!persist(moveReason)){Object.assign(state,previous);return false;}
    refreshTasks();return true;
}
installCalendarResize(calendarGrid,{canResize:()=>workspace==='calendar'&&scheduleLayer!=='actual'&&!$('.brush-active'),getState:()=>state,
  minuteAt:rawCalendarPointerMinute,previewExtra:timedCalendarRituals,notify:toast,save:(result,message)=>{
    if(confirmBookingDisplacement(result.changes)&&commitCalendarCopies(result.changes))confirmChange(message,result.undo);
  }});
installCheckedOffDrag(calendarGrid,{
  enabled:()=>workspace==='calendar'&&scheduleLayer==='actual'&&!activePanel,
  minuteAt:rawCalendarPointerMinute,
  getSession:id=>checkedOffSessions(state.taskActivity).find(session=>session.id===id),
  save(session,span,resized){
    const previous=state.taskActivity;
    const undo=editCheckedOffTime(state,session.completionId,session.segments[0],span);
    if(!undo){toast('Choose a past time and keep the block within 25 hours.');return;}
    if(!persist()){state.taskActivity=previous;toast('Could not save the actual time.');return;}
    finishCheckedOffEdit(session,span,undo,resized?'Actual time resized.':'Actual time moved.');
  }
});
function showBrushAction(stroke,redo,message){
  clearTimeout(undoTimeout);
  pendingUndo=null;
  scheduledDestination=null;showScheduledButton.hidden=true;undoButton.hidden=false;
  pendingBrush={stroke,redo};
  undoButton.textContent=redo?'Redo':'Undo';
  dismissBrushButton.hidden=false;
  $('#undo-message').textContent=message;
  undoToast.hidden=false;
  announce(message+(redo?' Redo available.':' Undo available.'));
}
function placeStroke(stroke){
  if(!confirmBookingDisplacement(stroke.changes)||!commitCalendarCopies(stroke.changes))return false;
  rememberBrushUndo(stroke);
  showBrushAction(stroke,false,`${stroke.count} calendar ${stroke.count===1?'copy':'copies'} placed.`);
  return true;
}
function rememberBrushUndo(stroke){
  let applied;
  const undo=latest=>{
    const step=stroke.update(latest,false);
    if(!step)return false;
    Object.assign(latest,step.changes);applied=step.applied;return true;
  };
  undo.afterApply=()=>{applied?.();showBrushAction(stroke,true,'Painted copies removed.');};
  Object.defineProperty(undo,'details',{get:()=>stroke.preview(state)});
  stroke.undo=undo;
  rememberUndo(`Painted ${stroke.count} calendar ${stroke.count===1?'copy':'copies'}`,undo);
}
const closeBrush=installBrush({button:$('#calendar-brush'),grid:calendarGrid,scroller:calendarScroll,getState:()=>state,placeStroke,
  canPaint:()=>workspace==='calendar'&&scheduleLayer!=='actual'&&planner.calendarVisible(),initialDay:()=>dayKey(leadingPlannerDay()),
  minuteAt:(event,column)=>rawCalendarPointerMinute(event,column)<1440?calendarPointerMinute(event,column):null,notify:toast,
  sources:()=>[...planner.calendarTasks().filter(t=>!t.done).map(t=>({id:t.id,type:'task',title:t.text,minutes:t.estimate||60})),
    ...shownCalendarEvents().filter(e=>!e.day).map(e=>({id:e.id,type:'event',title:e.title,minutes:Math.min(1440,Math.max(1,Math.round((e.end-e.start)/60000)))}))]});

function currentCalendarMinute(){
  const now=new Date();
  return Math.max(0,now.getHours()*60+now.getMinutes()-30);
}
function calendarStartMinute(date,visibleDays){
  const tasks=planner.calendarTasks();
  const layer=workspace==='calendar'?scheduleLayer:'planned';
  const sessions=layer!=='planned'?actualScheduleSessions(state.history,state.timer,Date.now(),state.taskActivity):null;
  let minute=sessions?Infinity:8*60;
  const events=shownCalendarEvents();
  for(let offset=0;offset<visibleDays;offset++){
    const day=shiftDay(date,offset);
    const blocks=layer==='actual'?[]:calendarBlocks(tasks,day,events);
    if(sessions){
      blocks.push(...replayBlocks(sessions,day,$('#calendar-project').value));
      if($('#calendar-project').value==='all')blocks.push(...actualActivityBlocks(state.actualActivities,dayKey(day)),...attendanceBlocks(visibleAttendance(),day),...crochet.sessionBlocks(day));
    }
    for(const block of blocks){
      minute=Math.min(minute,Math.max(0,block.start-30));
    }
  }
  return Number.isFinite(minute)?minute:8*60;
}

function showPlannerCalendar(date,visibleDays,enteringTimeline){
  const focused=calendarGrid.contains(document.activeElement)&&document.activeElement.closest('button');
  const focusDate=focused&&focused.closest('[data-date]')?.dataset.date;
  const focusKeys=['eventAttendance','actualActivity','crochetSession','replaySession','replaySegment','task','block','occurrence','calendarEvent','eventDay','calendarDay','calendarAllDayCreate','ritualOpen','ritualCheck'];
  const switchingTimedView=workspace==='calendar'&&!enteringTimeline&&calendarLayoutDay&&
    Number(calendarPanel.dataset.visibleDays)!==visibleDays;
  // Use minutes so the same time stays under the sticky date header in the new view.
  const previousHeight=switchingTimedView?calendarGrid.querySelector('.calendar-day')?.offsetHeight:0;
  const visibleMinute=previousHeight?timelineMinuteAt(calendarScroll.scrollTop,previousHeight):undefined;
  calendarGrid.style.setProperty('--planner-visible-days',visibleDays);
  calendarPanel.dataset.visibleDays=visibleDays;
  const period={1:'day',3:'three days',7:'week'}[visibleDays];
  $('[data-calendar-step="previous"]').setAttribute('aria-label',`Previous ${period}`);
  $('[data-calendar-step="next"]').setAttribute('aria-label',`Next ${period}`);
  renderPlannerDays();
  if(enteringTimeline||calendarLayoutDay!==dayKey(date)||visibleMinute!==undefined){
    calendarLayoutDay=dayKey(date);
    scrollCalendarTo(date,calendarOpenMinute??visibleMinute??(workspace==='calendar'&&dayKey(date)===dayKey()?currentCalendarMinute():calendarStartMinute(date,visibleDays)));
    calendarOpenMinute=undefined;
  }
  updatePlannerViewport();
  renderCalendarShelf();
  if(focusDate){
    const replacement=[...calendarGrid.querySelectorAll(`[data-date="${CSS.escape(focusDate)}"]:not([aria-hidden]) button`)].find(button=>
      focusKeys.some(key=>focused.dataset[key]!==undefined)&&focusKeys.every(key=>button.dataset[key]===focused.dataset[key]));
    (replacement||calendarScroll).focus({preventScroll:true});
  }
}

function renderCalendarShelf(){
  const scroll=calendarTray.scrollTop;
  const query=calendarShelfSearch.value.trim().toLowerCase();
  const projects=new Map(state.projects.map(project=>[project.id,project.name]));
  const tasks=planner.calendarTasks({includeHidden:true}).filter(task=>taskStatus(task)!=='done');
  $('#calendar-queue-count').textContent=tasks.length||'';
  const rows=tasks.filter(task=>`${task.text} ${projects.get(task.projectId)||'Inbox'}`.toLowerCase().includes(query))
    .sort((a,b)=>taskPriority(a)-taskPriority(b)||a.text.localeCompare(b.text)).map(task=>{
      const project=projects.get(task.projectId)||'Inbox';
      const duration=task.estimate||60;
      return `<li><button type="button" draggable="true" class="calendar-tray-task" data-task="${escape(task.id)}" data-priority="${taskPriority(task)}" aria-label="Schedule ${escape(task.text)}" aria-haspopup="dialog">
        <span class="calendar-shelf-grip" aria-hidden="true">⠿</span><span class="calendar-shelf-copy"><strong>${escape(task.text)}</strong><small>${escape(project)} · ${duration} min</small></span><span class="calendar-shelf-add" aria-hidden="true">+</span>
      </button></li>`;
    });
  calendarTray.innerHTML=rows.join('')||`<li class="calendar-shelf-empty">${tasks.length?'No matching tasks.':'No open tasks in this view.'}</li>`;
  calendarTray.scrollTop=scroll;
}

function setCalendarShelf(open){
  calendarShelf.hidden=!open;
  calendarShelfToggle.setAttribute('aria-expanded',String(open));
  (open?calendarShelfSearch:calendarShelfToggle).focus({preventScroll:true});
}
calendarShelfToggle.onclick=()=>setCalendarShelf(calendarShelf.hidden);
$('#calendar-queue-close').onclick=()=>setCalendarShelf(false);
calendarShelfSearch.oninput=renderCalendarShelf;

function renderDailyRituals(date,kinds,showDetails=true){
  if(!kinds&&workspace==='calendar'){
    kinds=scheduledRituals(state.ritualSchedules,new Date(date+'T12:00:00'),'allDay');
  }
  const now=new Date(),day=state.dailyRituals[date];
  const showReading=day?.annotate?.title||date===dayKey(now)||date===dayKey(shiftDay(now,1));
  return dailyRitualMarkup(date,day,journal.completedAt(date),showDetails&&showReading?annotationContext(state.dailyRituals,date,undefined,state.libraryBooks):null,kinds);
}
const replayLabels={start:'Started',pause:'Paused',park:'Parked for another course',resume:'Resumed',switch:'Switched to',pair:'Added second task',unpair:'Removed second task','pair-finish':'Continued solo',overtime:'Overtime began',finish:'Timer finished',early:'Finished early',skip:'Skipped'};
const replayClock=at=>new Date(at).toLocaleTimeString([],{hour:'numeric',minute:'2-digit',second:'2-digit'});
let focusCorrectionPreview=null;
let checkedOffReviewId;
const selectedFocusRecording=()=>actualScheduleSessions(state.history,state.timer,Date.now(),state.taskActivity)
  .find(item=>item.id===(lastAnchor?.dataset.replaySession||(lastAnchor?.dataset.calendarActivity==='actual'?checkedOffReviewId:undefined)));
function openCheckedOffReview(id){
  const session=checkedOffSessions(state.taskActivity).find(item=>item.completionId===id);
  if(!session){toast('This checkoff is no longer available.');return true;}
  const date=new Date(session.segments[0].at),minute=date.getHours()*60+date.getMinutes();
  if(!openSchedule('calendar',calendarToggle,date))return false;
  const activity=$('[data-calendar-activity="actual"]');
  activity.click();
  scrollCalendarTo(date,Math.max(0,minute-30));
  const anchor=calendarGrid.querySelector(`[data-date="${dayKey(date)}"] [data-replay-session="${CSS.escape(session.id)}"]`);
  checkedOffReviewId=session.id;
  openPanel('focus-replay',anchor||activity);
  return true;
}
const spanTitle=span=>[span.title||'Unassigned focus',span.pairedTask?.title].filter(Boolean).join(' + ');
const replayDateTime=at=>`${shortScheduleDate(dayKey(new Date(at)))} · ${replayClock(at)}`;
const spanTime=({at,end})=>`${replayDateTime(at)}–${dayKey(new Date(at))===dayKey(new Date(end))?replayClock(end):replayDateTime(end)}`;
const localFocusTime=at=>new Date(at-new Date(at).getTimezoneOffset()*60000).toISOString().slice(0,23);
const correctionState=session=>({focusMs:session.focusMs,recordedFocusMs:session.recordedFocusMs,focusCorrections:session.focusCorrections});
const recordingFingerprint=session=>session&&JSON.stringify([session.finishedAt,loadReplay(session.replay),session.calendarBlock,correctionState(session)]);
const correctionDuration=ms=>ms?durationWords(ms):'0 min';

function focusCorrectionMarkup(session){
  if(session.mode!=='focus'||session.live||workspace!=='calendar'||scheduleLayer!=='actual')return '';
  const usable=session.segments.map((span,index)=>({span,index})).filter(({span})=>span.end>span.at);
  const selected=usable.find(({index})=>String(index)===lastAnchor?.dataset.replaySegment)||usable[0];
  if(!selected)return '';
  const tasks=gardenTasks().sort((a,b)=>a.text.localeCompare(b.text));
  return `<details id="focus-correction"><summary>Correct recorded focus</summary>
    <form id="focus-correction-form">
      <label>Recorded segment<select name="segment">${usable.map(({span,index})=>
        `<option value="${index}" ${index===selected.index?'selected':''}>${escape(spanTitle(span)+' · '+spanTime(span))}</option>`).join('')}</select></label>
      <label>Correction<select name="kind"><option value="trim">Remove time</option><option value="assign" ${tasks.length?'':'disabled'}>Assign to another task</option></select></label>
      <div class="task-editor-grid">
        <label>From <input type="datetime-local" name="from" step=".001" value="${localFocusTime(selected.span.at)}" required></label>
        <label>To <input type="datetime-local" name="to" step=".001" value="${localFocusTime(selected.span.end)}" required></label>
      </div>
      <label data-focus-destination hidden>Assign to <select name="taskId" disabled required><option value="">Choose a task</option>${tasks.map(task=>{
        const project=state.projects.find(project=>project.id===task.projectId)?.name;
        return `<option value="${escape(task.id)}">${escape(project?`${task.text} · ${project}`:task.text)}</option>`;
      }).join('')}</select></label>
      <p class="panel-subtle">Choose the range to remove or reassign. Your planned blocks stay in place.</p>
      <p class="event-error" role="alert" hidden></p>
      <div data-focus-correction-preview aria-live="polite"></div>
      <div class="panel-actions"><button type="submit" class="text-button" value="preview">Preview in Actual time</button>
        <button type="submit" class="panel-primary" value="save" disabled>Save correction</button></div>
    </form>
  </details>`;
}

function redrawActualCorrection(){
  if(workspace!=='calendar'||scheduleLayer!=='actual'||!planner.calendarVisible())return;
  const minute=canvasScale?.minute(calendarScroll.scrollTop);
  renderPlannerDays();updatePlannerViewport();
  if(minute!==undefined&&canvasScale)calendarScroll.scrollTop=canvasScale.offset(minute);
}

function invalidateFocusCorrection(form,input){
  if(input?.name==='segment'){
    const span=selectedFocusRecording()?.segments[Number(input.value)];
    if(span){
      form.elements.from.value=localFocusTime(span.at);
      form.elements.to.value=localFocusTime(span.end);
    }
  }
  const assign=form.elements.kind.value==='assign';
  form.querySelector('[data-focus-destination]').hidden=!assign;
  form.elements.taskId.disabled=!assign;
  form.querySelector('[role="alert"]').hidden=true;
  form.querySelector('[data-focus-correction-preview]').replaceChildren();
  form.querySelector('[value="save"]').disabled=true;
  if(focusCorrectionPreview){
    focusCorrectionPreview=null;
    redrawActualCorrection();
  }
}

function applyFocusCorrectionForm(form,submitter){
  const save=submitter?.value==='save',reviewed=focusCorrectionPreview;
  const session=selectedFocusRecording();
  const raw=session&&state.history.find(item=>item.id===session.id);
  const fields=Object.fromEntries(new FormData(form)),signature=JSON.stringify(fields);
  const fail=message=>{
    invalidateFocusCorrection(form);
    const error=form.querySelector('[role="alert"]');
    error.textContent=message;error.hidden=false;
  };
  if(!raw||session.live)return fail('This session is no longer available to edit.');
  if(save&&(!reviewed||reviewed.signature!==signature||reviewed.baseline!==recordingFingerprint(raw)||
    reviewed.baseline!==recordingFingerprint(loadState(storage).history.find(item=>item.id===session.id)))){
    return fail('The recording or range changed. Preview the correction again.');
  }
  const task=fields.kind==='assign'?gardenTasks().find(item=>item.id===fields.taskId):null;
  if(fields.kind==='assign'&&!task)return fail('Choose an available task.');
  const index=Number(fields.segment);
  const edit=previewFocusCorrection(session,index,{from:+new Date(fields.from),to:+new Date(fields.to),
    task:task?{id:task.id,title:task.text,projectId:task.projectId}:null});
  if(!edit)return fail('Choose a range inside the selected segment. To assign time, choose a different task.');
  const next={...raw,focusMs:edit.focusMs,recordedFocusMs:raw.recordedFocusMs??raw.focusMs,
    focusCorrections:[...(raw.focusCorrections||[]),edit.correction]};
  if(!save){
    const spanLine=span=>`<li>${escape(spanTitle(span))} · ${escape(spanTime(span))}</li>`;
    focusCorrectionPreview={session:next,signature,baseline:recordingFingerprint(raw)};
    form.querySelector('[role="alert"]').hidden=true;
    form.querySelector('[data-focus-correction-preview]').innerHTML=`<div class="focus-correction-preview">
      <h3>Actual time preview</h3><p>Session focus · ${correctionDuration(raw.focusMs)} → ${correctionDuration(edit.focusMs)}</p>
      <div class="task-editor-grid"><div><strong>Before</strong><ul>${spanLine(session.segments[index])}</ul></div>
      <div><strong>After</strong>${edit.parts.length?`<ul>${edit.parts.map(spanLine).join('')}</ul>`:'<p>Segment removed</p>'}</div></div>
      <button type="button" class="text-button" data-discard-focus-preview>Discard preview</button></div>`;
    form.querySelector('[value="save"]').disabled=false;
    redrawActualCorrection();
    return;
  }
  if(JSON.stringify(edit.correction)!==JSON.stringify(reviewed.session.focusCorrections.at(-1))){
    return fail('The destination task changed. Preview the correction again.');
  }
  const previous=state.history,finalFingerprint=recordingFingerprint(next);
  state.history=previous.map(item=>item.id===raw.id?next:item);
  if(!persist()){state.history=previous;return fail('Could not save the correction.');}
  const resume=takeTodayBlockReturn();
  const anchor=lastAnchor;
  focusCorrectionPreview=null;
  closePanel(false);refreshTasks();
  restoreCalendarEditorFocus(anchor);
  const title=raw.taskTitle||spanTitle(session.segments[index]);
  confirmChange('Recorded focus corrected.',withUndoDetails(latest=>{
    const current=latest.history.find(item=>item.id===raw.id);
    if(recordingFingerprint(current)!==finalFingerprint)return false;
    latest.history=latest.history.map(item=>{
      if(item!==current)return item;
      const restored={...item,focusMs:raw.focusMs};
      for(const key of ['recordedFocusMs','focusCorrections']){
        if(Object.hasOwn(raw,key))restored[key]=raw[key];
        else delete restored[key];
      }
      return restored;
    });
    return true;
  },[{title,before:`${correctionDuration(raw.focusMs)} · ${spanTitle(session.segments[index])}`,
    after:`${correctionDuration(next.focusMs)} · ${task?`Range assigned to ${task.text}`:'Range removed'}`}]),`Corrected focus for ${title}`);
  resume?.();
}

function checkedOffCreditMarkup(session){
  const span=session.segments[0];
  const {bookedDuration,bookedFocus,creditMode}=session,manual=creditMode==='actual';
  return `<p class="panel-subtle">${escape(spanTime(span))}</p>
      <form id="checked-off-credit-form" data-start="${span.at}" data-end="${span.end}" data-mode="${creditMode}"
        data-booked="${bookedDuration}" data-focus="${bookedFocus}">
        <fieldset class="checkoff-credit-options"><legend>What does this checkoff represent?</legend>
          ${Object.entries(checkoffCreditLabels).map(([mode,label])=>`<label>
            <input type="radio" name="credit" value="${mode}" ${creditMode===mode?'checked':''}>
            <span><strong>${label}</strong><small>${mode==='actual'?'Set the time you worked':mode==='focus'?`${durationWords(bookedFocus)} of planned focus`:`${durationWords(bookedDuration)} booked, including breaks`}</small></span>
          </label>`).join('')}
        </fieldset>
        <div class="task-editor-grid" data-checkoff-times ${manual?'':'hidden'}>
          <label>Actual start <input type="datetime-local" name="start" step=".001" value="${localFocusTime(span.at)}" required ${manual?'':'disabled'}></label>
          <label>Actual end <input type="datetime-local" name="end" step=".001" value="${localFocusTime(span.end)}" required ${manual?'':'disabled'}></label>
        </div>
        <output data-checked-off-preview>${durationWords(session.focusMs)} to credit</output>
        <p class="event-error" role="alert" hidden></p>
        <div class="panel-actions"><button type="submit" class="panel-primary" disabled>Save credit</button></div>
      </form>`;
}

function readCheckedOffDate(input){
  const value=input.value;
  if(!/^\d{4}-\d{2}-\d{2}T/.test(value))return null;
  const start=+new Date(value);
  return value&&Number.isFinite(start)&&localFocusTime(start).startsWith(value)?start:null;
}
function previewCheckedOffCredit(form){
  const {credit,start,end}=form.elements,mode=credit.value,manual=mode==='actual';
  form.querySelector('[data-checkoff-times]').hidden=!manual;
  start.disabled=end.disabled=!manual;
  const at=readCheckedOffDate(start),until=readCheckedOffDate(end);
  const duration=manual?(at!==null&&until!==null?until-at:0):Number(form.dataset[mode==='focus'?'focus':'booked']);
  form.querySelector('output').textContent=duration>0?`${durationWords(duration)} to credit`:'Choose an actual end after the start.';
  form.querySelector('button').disabled=duration<=0||
    (mode===form.dataset.mode&&(!manual||at===Number(form.dataset.start)&&until===Number(form.dataset.end)));
  form.querySelector('[role="alert"]').hidden=true;
}
function saveCheckedOffCredit(form){
  const fail=message=>{
    const error=form.querySelector('[role="alert"]');
    error.textContent=message;
    error.hidden=false;
  };
  const session=selectedFocusRecording(),{credit,start,end}=form.elements,mode=credit.value;
  const expected={at:Number(form.dataset.start),end:Number(form.dataset.end),creditMode:form.dataset.mode};
  if(!session?.checkedOff||session.segments[0].at!==expected.at||session.segments[0].end!==expected.end||
      session.creditMode!==expected.creditMode)return fail('This checkoff changed. Reopen it to see its current credit.');
  const at=readCheckedOffDate(start),until=readCheckedOffDate(end);
  const previous=state.taskActivity;
  const undo=setCheckedOffCredit(state,session.completionId,expected,mode,{at:at??NaN,end:until??NaN});
  if(!undo)return fail(mode==='actual'?'Choose a valid past range of up to 25 hours.':'That credit would end in the future at the current start. Choose Enter actual time to adjust the range.');
  if(!persist()){state.taskActivity=previous;return fail('Could not save the actual time.');}
  const resume=takeTodayBlockReturn();
  closePanel(false);
  const updated=checkedOffSessions(state.taskActivity).find(item=>item.id===session.id);
  finishCheckedOffEdit(session,updated.segments[0],undo,'Checkoff credit updated.',updated);
  resume?.();
}
function finishCheckedOffEdit(session,span,undo,message,updated){
  const date=new Date(span.at),day=dayKey(date);
  const minute=date.getHours()*60+date.getMinutes();
  renderCalendar();
  scrollCalendarTo(date,Math.max(0,minute-30));
  const target=calendarGrid.querySelector(`[data-date="${day}"] [data-replay-session="${CSS.escape(session.id)}"]`);
  (target||calendarScroll).focus({preventScroll:true});
  confirmChange(message,withUndoDetails(undo,[{title:session.taskTitle,
    before:`${checkoffCreditLabels[session.creditMode]} · ${spanTime(session.segments[0])}`,
    after:`${updated?checkoffCreditLabels[updated.creditMode]+' · ':''}${spanTime(span)}`}]),`Updated actual time for ${session.taskTitle}`);
}

function focusReplayMarkup(){
  const session=selectedFocusRecording();
  if(!session)return header('CALENDAR','Session unavailable');
  if(session.checkedOff)return `${header('ACTUAL TIME',escape(session.taskTitle))}
    <p class="replay-summary"><strong>${durationWords(session.focusMs)} credited</strong><span>Checked off</span></p>
    ${checkedOffCreditMarkup(session)}`;
  const rest=session.mode==='break';
  const durationMs=rest?session.breakMs:session.focusMs;
  const activity=rest?'rest':'focus';
  const status=session.live==='overtime'?'In overtime':session.live==='running'?'In progress':session.live==='paused'?'Paused':session.events.at(-1)?.action==='early'?'Finished early':
    session.outcome==='skipped'?'Skipped':'Completed';
  if(rest&&!durationMs&&!session.events.length)return `${header('SESSION HISTORY','Break session')}<p>Break ended at ${escape(replayClock(session.finishedAt))}.</p>`;
  return `${header('ACTUAL TIME',rest?'Break session':escape(session.events[0]?.title||session.taskTitle||'Focus session'))}
    <p class="replay-summary"><strong>${formatDuration(durationMs)} ${activity}</strong><span>${status}</span></p>
    ${session.focusCorrections?.length?'<p class="panel-subtle">Actual time includes saved corrections. The replay below shows the original timer events.</p>':''}
    ${focusCorrectionMarkup(session)}
    ${session.setup===true?'<p>Setup session</p>':''}
    ${session.overtimeMs?`<p>Overtime · ${formatDuration(session.overtimeMs)}</p>`:''}
    ${session.estimated?`<p>Estimated original range ${replayClock(session.finishedAt-(session.recordedFocusMs??durationMs))}–${replayClock(session.finishedAt)}. This session only saved its duration and finish time.</p>`:
      `<ol class="replay-events">${session.events.map(item=>`<li><time datetime="${new Date(item.at).toISOString()}">${escape(replayClock(item.at))}</time>
        <span>${item.reason==='stuck'?'Switched after getting stuck':replayLabels[item.action]}${item.action==='pair-finish'?` · ${escape(item.title)} (finished ${escape(item.finishedTask||'one task')})`:item.action==='pair'&&item.pairedTask?` · ${escape(item.pairedTask.title)}`:!rest&&(item.action==='switch'||item.action==='start'&&item.title)?` · ${escape(item.title||'Unassigned focus')}`:''}${item.note?`<small class="replay-pause-note">${escape(item.note)}</small>`:''}</span></li>`).join('')}</ol>`}
    ${session.taskHandoffs?.length?`<section class="replay-handoffs"><h3>Task handoffs</h3>${sessionTaskHandoffs(session).map(({title,handoff})=>
      `<div><h4>${escape(title||'Focus task')}</h4>${handoffDetails(handoff,true)}</div>`).join('')}</section>`:''}
    ${session.goal?`<p>Outcome · ${escape(session.goal)}</p>`:''}
    ${!rest&&!session.live?`<section class="task-detail-section"><h3>Session outputs</h3>
      ${loadSessionOutputs(session).map(output=>`<div class="session-output-entry">
        <strong>${escape(sessionOutputTargets(session).find(task=>task.id===output.taskId)?.title||'Focus session')}</strong>
        ${sessionOutputContent(output)}</div>`).join('')}
      <button type="button" class="text-button" data-session-output="${escape(session.id)}">Log or edit output</button>
    </section>`:''}`;
}
function actualBlockMarkup(block,columnDay){
  if(block.crochetSession){
    const {crochetSession:session,start,end,lane,lanes,elapsed}=block;
    const detail=`${replayClock(block.actualEntry?.from??session.from)}–${replayClock(block.actualEntry?.to??session.to)} · ${durationWords(elapsed)} crochet`;
    return `<button type="button" class="calendar-block replay-block crochet-session-block" data-crochet-session="${escape(session.id)}"
      ${calendarOverlapAttributes(block.overlapGroup,session.title)}
      ${timelineBlockAttributes(end-start,session.title,detail)} aria-haspopup="dialog" aria-label="${escape(session.title+', '+detail)}"
      title="${escape(session.title+' · '+detail)}" style="--start:${start};--length:${end-start};--lane:${lane};--lanes:${lanes}">
      <strong>${escape(session.title)}</strong><span class="calendar-block-time">${escape(detail)}</span></button>`;
  }
  if(block.activity||block.attendance){
    const {activity,attendance,start,end,lane,lanes}=block,entry=attendance||activity;
    const time=`${timeLabel(start)} – ${timeLabel(end)}`,kind=attendance?attendanceStatuses[entry.status]:activityKinds[entry.kind];
    const label=`${entry.title}, ${time}, ${kind}`;
    const kindClass=attendance?'event-attendance-block':'actual-activity-block';
    const idAttribute=attendance?'data-event-attendance':'data-actual-activity';
    return `<button type="button" class="calendar-block replay-block ${kindClass}" ${idAttribute}="${escape(entry.id)}"
      ${calendarOverlapAttributes(block.overlapGroup,entry.title)}
      ${timelineBlockAttributes(end-start,entry.title,`${time} · ${kind}`)} aria-haspopup="dialog" aria-label="${escape(label)}" title="${escape(label)}"
      style="--start:${start};--length:${end-start};--lane:${lane};--lanes:${lanes}"><strong>${escape(entry.title)}</strong>
      <span class="calendar-block-time">${time} · ${kind}</span></button>`;
  }
  const {session,segment,start,end,lane,lanes}=block;
  const rest=session.mode==='break';
  const title=rest?'Break':spanTitle(segment);
  const adjusted=block.actualEntry&&(block.actualEntry.from!==block.actualEntry.originalFrom||block.actualEntry.to!==block.actualEntry.originalTo);
  const editable=session.checkedOff&&scheduleLayer==='actual'&&!adjusted;
  const handles=editable?`${start===0&&dayKey(new Date(segment.at))!==columnDay?'':'<span data-checkoff-edge="start" aria-hidden="true"></span>'}
    ${end===1440&&dayKey(new Date(segment.end-1))!==columnDay?'':'<span data-checkoff-edge="end" aria-hidden="true"></span>'}`:'';
  const note=session.checkedOff?'Checked off':session.previewCorrection?'Preview':segment.reason==='stuck'?'Switched focus':segment.action==='overtime'?'Overtime':session.estimated?'Estimated':session.live==='running'?'In progress':session.live==='paused'?'Paused':session.outcome==='skipped'?(rest?'Ended early':'Skipped'):rest?'Rest':'Focus';
  const from=block.actualEntry?.from??segment.at,to=block.actualEntry?.to??segment.end;
  const label=`${title}, ${replayClock(from)} to ${replayClock(to)}, ${note}`;
  return `<button type="button" class="calendar-block replay-block" data-replay-session="${escape(session.id)}"
    ${calendarOverlapAttributes(block.overlapGroup,title)}
    ${session.previewCorrection?'data-replay-preview':''}
    ${editable?'data-checkoff-edit':''}
    data-replay-segment="${block.index}" data-replay-kind="${rest?'rest':'focus'}" data-replay-status="${note.toLowerCase()}"${timelineBlockAttributes(end-start,title,`${replayClock(from)}–${replayClock(to)} · ${note}`)} aria-haspopup="dialog" title="${escape(label)}" aria-label="${escape(label)}"
    style="--start:${start};--length:${end-start};--lane:${lane};--lanes:${lanes}"><strong>${escape(title)}</strong>
    <span class="calendar-block-time">${timeLabel(start)} – ${timeLabel(end)} · ${note}</span>${handles}</button>`;
}
function actualReplayKey(now){
  const t=state.timer;
  return JSON.stringify([state.history.length,state.history.at(-1)?.id,t.id,t.status,t.replay?.length,t.replay?.at(-1)?.at,
    state.taskActivity.length,state.taskActivity.at(-1)?.id,state.taskActivity.at(-1)?.at,
    crochet.sessionRevision(),['running','overtime'].includes(t.status)?Math.floor(+now/60000):null]);
}
function actualTimelineDay(date,sessions,project='all',attendance){
  const replays=replayBlocks(sessions,date,project);
  const raw=[...replays,...attendanceBlocks(attendance??(project==='all'?visibleAttendance():[]),date)];
  if(project==='all')raw.push(...actualActivityBlocks(state.actualActivities,dayKey(date)),...crochet.sessionBlocks(date));
  return [...actualDayEntries(raw,date,state.actualTimeTrims),...replays.filter(block=>block.segment.at===block.segment.end)];
}
let overlapReviewDay,overlapTrimId;
function reviewOverlapEntries(){
  const date=new Date(overlapReviewDay+'T12:00:00');
  const sessions=actualScheduleSessions(state.history,state.timer,Date.now(),state.taskActivity);
  return actualTimelineDay(date,sessions,$('#calendar-project').value).flatMap(block=>block.actualEntry?[block.actualEntry]:[]);
}
function actualOverlapMarkup(){
  const entries=reviewOverlapEntries(),pairs=actualOverlapPairs(entries,state.intentionalActualOverlaps);
  const entry=entries.find(item=>item.id===overlapTrimId);
  const head=header(escape(shortScheduleDate(overlapReviewDay)),'Actual overlaps');
  if(entry&&!entry.live){
    const trimmed=entry.from!==entry.originalFrom||entry.to!==entry.originalTo;
    return `${head}<h3>${escape(entry.title)}</h3>
      <p>Trim this date’s Actual block within ${escape(spanTime({at:entry.originalFrom,end:entry.originalTo}))}.</p>
      <form id="actual-overlap-trim" class="actual-overlap-trim" data-from="${entry.from}" data-to="${entry.to}">
        <div class="task-editor-grid">
          <label>Actual start<input type="datetime-local" name="start" step=".001" value="${localFocusTime(entry.from)}" required></label>
          <label>Actual end<input type="datetime-local" name="end" step=".001" value="${localFocusTime(entry.to)}" required></label>
        </div><p class="event-error" role="alert" hidden></p>
        <div class="panel-actions"><button type="button" class="text-button" data-overlap-back>Back to overlaps</button>
          ${trimmed?'<button type="submit" class="text-button" value="reset">Restore original range</button>':''}
          <button type="submit" class="panel-primary">Save range</button></div>
      </form>`;
  }
  const time=distinctActualTime(entries,2);
  const adjust=entry=>`<button type="button" class="text-button" data-adjust-overlap="${escape(entry.id)}" ${entry.live?'disabled':''}>Adjust ${escape(entry.title)}</button>`;
  return `${head}${pairs.length?`<p><strong>${durationWords(time)} shared</strong> on this date. Weekly totals count the shared minutes once.</p>
    <ul class="actual-overlap-list">${pairs.map(pair=>`<li>
      <strong>${escape(pair.first.title)} and ${escape(pair.second.title)}</strong>
      <p>${durationWords(pair.to-pair.from)} shared · ${escape(spanTime({at:pair.from,end:pair.to}))}${pair.intentional?' · Intentional':''}</p>
      <div class="panel-actions">${adjust(pair.first)}${adjust(pair.second)}
      <button type="button" class="text-button" data-mark-overlap="${escape(pair.id)}" ${pair.first.live||pair.second.live?'disabled':''}>${pair.intentional?'Remove intentional mark':'Mark intentional'}</button></div>
      ${pair.first.live||pair.second.live?'<small>Finish the running session to review its final range.</small>':''}
    </li>`).join('')}</ul>`:'<p>No overlapping Actual blocks on this date.</p>'}`;
}
function refreshActualOverlapReview(){
  renderCalendar();refreshPanel();
  const panel=visiblePanel();
  if(!panel)return;
  const button=calendarPanel.querySelector(`[data-review-actual-overlaps="${overlapReviewDay}"]`);
  lastAnchor=button||calendarScroll;
  const focus=panel.querySelector('#actual-overlap-trim input')||panel.querySelector('#panel-title');
  focus?.setAttribute('tabindex',focus.matches('input')?'0':'-1');
  focus?.focus({preventScroll:true});
}
function saveActualOverlapChange(field,id,value,message){
  const key=field==='actualTimeTrims'?item=>item.id:item=>item;
  const previous=state[field],before=previous.find(item=>key(item)===id);
  const apply=(profile,expected,next)=>{
    if(JSON.stringify(profile[field].find(item=>key(item)===id))!==JSON.stringify(expected))return false;
    profile[field]=profile[field].filter(item=>key(item)!==id);
    if(next!==undefined)profile[field].push(next);
    return true;
  };
  if(!apply(state,before,value))return false;
  if(!persist()){state[field]=previous;return false;}
  const undo=latest=>apply(latest,value,before);
  undo.redo=latest=>apply(latest,before,value);
  overlapTrimId=null;refreshActualOverlapReview();
  confirmChange(message,undo);
  return true;
}
function saveActualOverlapTrim(form,restore){
  const entry=reviewOverlapEntries().find(item=>item.id===overlapTrimId);
  const fail=message=>{const error=form.querySelector('[role="alert"]');error.hidden=false;error.textContent=message;};
  if(!entry||entry.live||entry.from!==Number(form.dataset.from)||entry.to!==Number(form.dataset.to))return fail('This range changed. Go back and reopen it.');
  const from=readCheckedOffDate(form.elements.start),to=readCheckedOffDate(form.elements.end);
  if(!restore&&(from===null||to===null||to<=from||from<entry.originalFrom||to>entry.originalTo))
    return fail('Choose a positive range inside this date’s original block.');
  const value=restore||from===entry.originalFrom&&to===entry.originalTo?undefined:{id:entry.id,from,to};
  if(!saveActualOverlapChange('actualTimeTrims',entry.id,value,restore?'Original Actual range restored.':'Actual range updated.'))
    fail('Could not save the Actual range.');
}
function selectedCrochetSession(){
  const day=lastAnchor?.closest('[data-date]')?.dataset.date;
  if(!day)return null;
  return crochet.sessionBlocks(new Date(day+'T12:00:00')).find(block=>block.crochetSession.id===lastAnchor.dataset.crochetSession);
}
function crochetSessionMarkup(){
  const block=selectedCrochetSession();
  if(!block)return header('STITCHBOOK','Session unavailable');
  const {crochetSession:session,elapsed}=block;
  return `${header('STITCHBOOK',escape(session.title))}
    <p class="replay-summary"><strong>${durationWords(elapsed)} crocheting</strong><span>${escape(replayClock(session.from))}–${escape(replayClock(session.to))}</span></p>
    <button type="button" class="panel-primary" id="open-crochet-session-project">Open project</button>`;
}
let attendanceTarget=null;
function eventAtOccurrence(event,day){
  if(!event||!validTemplateDay(day))return null;
  return calendarEventOccurrences([event],new Date(day+'T12:00:00')).find(item=>eventOccurrenceDay(item)===day)||null;
}
function visibleAttendance(){
  return state.eventAttendance.filter(item=>!state.hiddenCalendars.includes(item.calendarId));
}
function openEventAttendance(anchor,eventId,day){
  attendanceTarget={eventId,day,id:attendanceId(eventId,day)};
  openPanel('event-attendance',anchor);
  $('#event-attendance-form input:checked')?.focus({preventScroll:true});
}
function attendanceContext(){
  const {id,eventId,day}=attendanceTarget;
  const event=eventAtOccurrence(state.calendarEvents.find(item=>item.id===eventId),day);
  const saved=state.eventAttendance.find(item=>item.id===id);
  return {event,saved};
}
function eventAttendanceMarkup(){
  const {event,saved}=attendanceContext();
  if(!event&&!saved)return header('CALENDAR','Event unavailable');
  const plannedStart=saved?.plannedStart??event.start,plannedEnd=saved?.plannedEnd??event.end;
  const start=new Date(saved?.start??plannedStart);
  const plannedFinish=dayKey(new Date(plannedEnd))===dayKey(new Date(plannedStart))?clockFormat.format(plannedEnd):taskReminderTime(plannedEnd);
  const duration=Math.max(1,Math.min(10080,Math.floor(((saved?.end??Math.min(plannedEnd,Date.now()))-+start)/60000)));
  const missed=saved?.status==='missed';
  return `${header('EVENT ATTENDANCE',escape(event?.title||saved.title))}
    <p class="attendance-planned">${escape(taskReminderTime(plannedStart))} – ${escape(plannedFinish)} planned</p>
    <form id="event-attendance-form" class="workspace-editor-form">
      <fieldset class="attendance-choices"><legend>What happened?</legend>
        ${Object.entries(attendanceStatuses).map(([value,label])=>`<label>
          <input type="radio" class="sr-only" name="status" value="${value}" ${saved?.status===value?'checked':''} required><span>${label}</span></label>`).join('')}
      </fieldset>
      <div class="attendance-time-fields" ${missed?'hidden':''}>
        <div class="task-editor-grid"><label>Actual start date<input name="day" type="date" value="${dayKey(start)}" ${missed?'disabled':''} required></label>
          <label>Actual start time<input name="time" type="time" value="${start.toTimeString().slice(0,5)}" ${missed?'disabled':''} required></label></div>
        <label>Minutes attended<input name="minutes" type="number" min="1" max="10080" step="1" value="${duration}" ${missed?'disabled':''} required></label>
      </div>
      <p class="event-error" role="alert" hidden></p>
      <div class="panel-actions">
        ${event&&lastAnchor?.dataset.calendarEvent?`<button type="button" class="text-button" id="open-attendance-event-edit">${event.manual?'Edit scheduled event':'Calendar details'}</button>`:''}
        ${event?`<button type="button" class="text-button" data-cancel-calendar-date>${event.manual&&!repeats(event)?'Skip event':'Skip this date'}</button>`:''}
        ${saved?'<button type="button" class="text-button" id="clear-event-attendance">Clear attendance</button>':''}
        <button type="submit" class="panel-primary">Save attendance</button>
      </div>
    </form>`;
}
function saveEventAttendance(form){
  const fields=new FormData(form),status=fields.get('status'),{event,saved}=attendanceContext();
  const previous=state.eventAttendance;
  const fail=message=>{
    const error=form.querySelector('[role="alert"]');
    error.hidden=false;error.textContent=message;
  };
  if(!event&&!saved)return fail('This event is no longer available.');
  const plannedStart=saved?.plannedStart??event.start,plannedEnd=saved?.plannedEnd??event.end;
  const start=+new Date(`${fields.get('day')}T${fields.get('time')}`),end=start+Number(fields.get('minutes'))*60000;
  if(status!=='missed'&&end>Date.now())return fail('Enter an end time that has already passed.');
  if(status==='early'&&end>=plannedEnd)return fail('For Ended early, the recorded end must be before the scheduled end.');
  const item=attendanceRecord({...attendanceTarget,title:event?.title||saved.title,status,plannedStart,plannedEnd,start,end,
    calendarId:event?eventCalendarId(event,state.calendars):saved.calendarId});
  if(!item)return fail('Choose a status and enter a valid start and duration.');
  state.eventAttendance=[...previous.filter(record=>record.id!==item.id),item];
  if(!persist()){state.eventAttendance=previous;return fail('Could not save attendance.');}
  finishAttendanceEdit(status==='missed'?'Marked missed for this date.':'Attendance saved to Actual time.');
}
function finishAttendanceEdit(message){
  const resumeToday=takeTodayBlockReturn();
  closePanel(false);
  if(inSchedule())renderCalendar();else renderAgenda();
  (inSchedule()?$('#planner-heading'):currentTaskButton)?.focus({preventScroll:true});
  toast(message);
  resumeToday?.();
}
function clearEventAttendance(){
  const previous=state.eventAttendance;
  state.eventAttendance=previous.filter(item=>item.id!==attendanceTarget.id);
  if(!persist()){state.eventAttendance=previous;return;}
  finishAttendanceEdit('Attendance cleared.');
}
let actualActivityDraft=null;
function occupiedActualTime(day,except,now){
  const date=new Date(day+'T12:00:00');
  const sessions=actualScheduleSessions(state.history,state.timer,now,state.taskActivity);
  return actualTimelineDay(date,sessions,'all',state.eventAttendance)
    .filter(block=>block.actualEntry&&(!block.activity||block.activity.id!==except));
}
function openActualActivity(anchor,draft){
  actualActivityDraft=draft;
  openPanel('actual-activity',anchor);
  $('#actual-activity-form [name="title"]')?.focus();
}
function actualActivityMarkup(){
  const draft=actualActivityDraft;
  const options=Object.entries(activityKinds).map(([id,label])=>
    `<option value="${id}" ${(draft.kind||'other')===id?'selected':''}>${label}</option>`).join('');
  return `${header('ACTUAL TIME',draft.id?'Edit activity':'Log an activity')}
    <form id="actual-activity-form" class="workspace-editor-form">
      <label>Activity<input name="title" maxlength="160" required placeholder="e.g. Walk to class" value="${escape(draft.title)}"></label>
      <div class="task-editor-grid"><label>Date<input type="date" name="day" value="${draft.day}" required></label>
      <label>Type<select name="kind">${options}</select></label></div>
      <div class="task-editor-grid">
        <label>Start<input type="time" name="start" value="${timeValue(draft.start)}" required></label>
        <label>End<input type="time" name="end" value="${timeValue(draft.end%1440)}" required></label>
      </div><small>12:00 AM as an end time means midnight at the end of the selected date.</small>
      <label>Notes<textarea name="notes" rows="3" maxlength="1000">${escape(draft.notes)}</textarea></label>
      <p class="event-error" role="alert" hidden></p>
      <div class="panel-actions">${draft.id?'<button type="button" class="text-button" id="delete-actual-activity">Delete activity</button>':''}
      <button class="panel-primary" type="submit">Save activity</button></div>
    </form>`;
}
function saveActualActivity(form){
  const {title,day,kind,start,end,notes}=Object.fromEntries(new FormData(form));
  const id=actualActivityDraft.id||crypto.randomUUID(),now=Date.now();
  const activity=activityRecord({id,title,day,kind,start:timeMinutes(start),end:end==='00:00'?1440:timeMinutes(end),notes});
  const fail=message=>{
    const error=form.querySelector('[role="alert"]');
    error.hidden=false;error.textContent=message;
  };
  if(!activity)return fail('Enter an activity and an end time after its start.');
  const finish=new Date(activity.day+'T00:00:00');finish.setMinutes(activity.end);
  if(+finish>now)return fail('Choose time that has already passed.');
  if(occupiedActualTime(day,id,now).some(block=>activity.start<block.end&&block.start<activity.end)){
    return fail('This overlaps recorded time. Choose a free range.');
  }
  const previous=state.actualActivities;
  if(actualActivityDraft.id&&!previous.some(item=>item.id===id))return fail('This activity was removed in another window.');
  state.actualActivities=actualActivityDraft.id?previous.map(item=>item.id===id?activity:item):[...previous,activity];
  if(!persist()){state.actualActivities=previous;return fail('The activity could not be saved.');}
  const resumeToday=takeTodayBlockReturn();
  closePanel(false);
  if($('#calendar-project').value!=='all')planner.setCalendarProject('all');
  else renderCalendar();
  scrollCalendarTo(new Date(day+'T12:00:00'),Math.max(0,activity.start-20));
  (calendarGrid.querySelector(`[data-actual-activity="${CSS.escape(id)}"]`)||calendarScroll).focus({preventScroll:true});
  toast('Activity saved to Actual time.');
  resumeToday?.();
}
function deleteActualActivity(){
  const previous=state.actualActivities,activity=previous.find(item=>item.id===actualActivityDraft.id);
  if(!activity)return;
  state.actualActivities=previous.filter(item=>item!==activity);
  if(!persist()){state.actualActivities=previous;return;}
  const resumeToday=takeTodayBlockReturn();
  closePanel(false);renderCalendar();calendarScroll.focus({preventScroll:true});
  confirmChange('Activity deleted.',latest=>{
    if(latest.actualActivities.some(item=>item.id===activity.id))return false;
    latest.actualActivities=[...latest.actualActivities,activity];return true;
  },`Deleted ${activity.title}`);
  resumeToday?.();
}
function updateActualCalendar(now){
  if(!planner.calendarVisible()||!plannerDays.length||actualReplayKey(now)===replayRenderKey||activePanel||
    calendarCreateDrag||calendarGrid.querySelector('.calendar-resizing,.task-dragging')||calendarGrid.classList.contains('brush-active'))return;
  const focused=document.activeElement.closest('button.calendar-block,button.calendar-day-heading');
  const date=focused&&calendarGrid.contains(focused)?focused.closest('[data-date]')?.dataset.date:null;
  const keys=['eventAttendance','actualActivity','crochetSession','replaySession','replaySegment','task','block','occurrence','calendarEvent','eventDay','calendarDay'];
  const minute=canvasScale?.minute(calendarScroll.scrollTop);
  renderPlannerDays(now);
  updatePlannerViewport();
  if(minute!==undefined&&canvasScale)calendarScroll.scrollTop=canvasScale.offset(minute);
  if(date){
    const replacement=[...calendarGrid.querySelectorAll(`[data-date="${date}"] :is(button.calendar-block,button.calendar-day-heading)`)].find(button=>
      keys.every(key=>button.dataset[key]===focused.dataset[key]));
    (replacement||calendarScroll).focus({preventScroll:true});
  }
}
function setCalendarActivity(layer){
  scheduleLayer=layer;
  if(layer==='actual')closeBrush();
  $('#calendar-brush').hidden=layer==='actual';
  $('#calendar-batch').hidden=layer==='actual';
  for(const button of $('#calendar-activity-mode').children){
    button.setAttribute('aria-pressed',String(button.dataset.calendarActivity===layer));
  }
}
function timedCalendarRituals(date){
  if(workspace!=='calendar'||state.hiddenCalendars.includes('tasks'))return [];
  return scheduledRituals(state.ritualSchedules,date,'timed').map(ritual=>{
    const {time,minutes}=state.ritualSchedules[ritual],start=timeMinutes(time);
    return {ritual,start,end:Math.min(1440,start+minutes)};
  });
}
function monthRituals(date){
  const key=dayKey(date);
  return renderDailyRituals(key)+timedCalendarRituals(date).map(booking=>`<div class="calendar-month-ritual"><small>${timeLabel(booking.start)}</small>${renderDailyRituals(key,[booking.ritual],false)}</div>`).join('');
}
let timelineDates=[],timelineColumns=[],timelineHydrated=new Set(),buildTimelineDay,plannerScrollFrame=0;
let timelineScales=[],canvasScale=null;
function isDayCanvas(){
  return workspace==='calendar'&&calendarPanel.dataset.visibleDays==='1';
}
function timelineMinuteAt(offset,height){
  return canvasScale?canvasScale.minute(offset):offset*1440/height;
}
function calendarHourLabels(end,canvas){
  return Array.from({length:end/60},(_,hour)=>`<div${canvas?` style="--start:${hour*60};--length:60"`:''}>${timeLabel(hour*60)}</div>`).join('');
}
function timelineTop(minute){
  return canvasScale?`${canvasScale.offset(minute)}px`:`${minute/14.4}%`;
}
function protectedCalendarMarkup(day,dayEnd){
  const holds=protectedGapsOn(state.availability,day).map(rule=>({rule,start:rule.from,end:rule.to}));
  if(dayEnd>1440){
    const tomorrow=dayKey(shiftDay(new Date(day+'T12:00:00'),1));
    for(const rule of protectedGapsOn(state.availability,tomorrow)){
      if(rule.from+1440<dayEnd)holds.push({rule,start:rule.from+1440,end:Math.min(rule.to+1440,dayEnd)});
    }
  }
  return {ranges:holds,markup:holds.map(({rule,start,end})=>`<button type="button" class="calendar-protected-gap"
    data-protected-gap="${escape(rule.id)}" aria-haspopup="dialog" style="--start:${start};--length:${end-start}"
    aria-label="Protected time, ${escape(undoSlot(rule.day,rule.from,rule.to-rule.from))}. Open to release." title="Protected time · Click to release">
    <span>Protected time</span></button>`).join('')};
}
function renderPlannerDays(now=new Date()){
  const today=dayKey(now),minute=now.getHours()*60+now.getMinutes();
  const tasks=planner.calendarTasks(),showCompleted=workspace==='calendar'||$('#planner-completed').checked,events=shownCalendarEvents();
  const layer=workspace==='calendar'?scheduleLayer:'planned';
  const actual=layer==='actual',overlay=layer==='overlay';
  const taskLinks=workspace==='calendar'&&!actual?calendarTaskLinks(state.tasks,state.projects):null;
  const eventRanges=actual?[]:events.map(event=>({event,
    start:event.day?+new Date(event.day+'T00:00:00'):event.start,
    end:event.day?+new Date(event.endDay+'T00:00:00'):event.end,
    recurring:event.manual&&repeats(event)}));
  const preview=actual&&activePanel==='focus-replay'?focusCorrectionPreview:null;
  const history=preview?state.history.map(item=>item.id===preview.session.id&&recordingFingerprint(item)===preview.baseline?
    {...preview.session,previewCorrection:true}:item):state.history;
  const sessions=actual||overlay?actualScheduleSessions(history,state.timer,+now,state.taskActivity):null;
  const attendance=sessions&&$('#calendar-project').value==='all'?visibleAttendance():[];
  const timingRecords=overlay?overlayFocusRecords(+now,sessions):null;
  replayRenderKey=sessions?actualReplayKey(now):'';
  const canvas=isDayCanvas();
  calendarGrid.toggleAttribute('data-day-canvas',canvas);
  calendarGrid.toggleAttribute('data-schedule-overlay',overlay);
  if(!canvas)canvasScale=null;
  const plannedOn=(date,visibleEvents)=>calendarBlocks(tasks,date,visibleEvents)
    .filter(block=>calendarBlockIsVisible(block,showCompleted,item=>progressForBlock(item).focusMs));
  buildTimelineDay=date=>{
    const key=dayKey(date),current=key===today;
    const from=+shiftDay(date,0)-180*60000,to=+shiftDay(date,1)+180*60000;
    const nearbyEvents=eventRanges.filter(({start,end,recurring})=>start<to&&(recurring||end>from)).map(({event})=>event);
    const allDay=actual?[]:unbatchedAllDayTasks(tasks,date,showCompleted);
    const imports=actual?[]:allDayEvents(nearbyEvents,date);
    const create=workspace==='calendar'&&!actual;
    const stamp=`<span>${current?'Today':date.toLocaleDateString([],{weekday:'short'})}</span><strong>${date.getDate()}</strong>`;
    const dayLabel=escape(date.toLocaleDateString([],{dateStyle:'full'}));
    const heading=workspace==='calendar'?`<button class="calendar-day-heading" type="button" data-calendar-day="${key}" aria-label="Open day view for ${dayLabel}">${stamp}</button>`:`<div class="calendar-day-heading">${stamp}</div>`;
    const project=$('#calendar-project').value;
    const actualBlocks=sessions?actualTimelineDay(date,sessions,project,attendance):[];
    const actualEntries=actualBlocks.flatMap(block=>block.actualEntry?[block.actualEntry]:[]);
    const kinds={focus:'focus',break:'rest',activity:'logged',attendance:'attended',crochet:'crochet'};
    const totals=Object.entries(kinds).map(([kind,label])=>{
      const ms=distinctActualTime(actualEntries.filter(entry=>entry.kind===kind));
      return ms?`<span data-kind="${kind==='break'?'rest':kind}">${durationWords(ms)} ${label}</span>`:'';
    }).join('');
    const shared=actual?distinctActualTime(actualEntries,2):0;
    const overlapButton=shared?`<button type="button" class="actual-overlap-button" data-review-actual-overlaps="${key}" aria-haspopup="dialog">${durationWords(shared)} shared · Review overlaps</button>`:'';
    const dailyTotals=sessions?`<div class="actual-day-totals">${totals||'<span>No time recorded</span>'}</div>`:'';
    const header=`${heading}${dailyTotals}${overlapButton}${actual||create&&state.hiddenCalendars.includes('tasks')?'':renderDailyRituals(key)}${create?subscriptionRenewalsMarkup(date):''}${create||allDay.length||imports.length?`<div class="calendar-all-day" ${create?`data-calendar-all-day-create="${key}"`:''}>
      ${create?`<button type="button" class="calendar-all-day-new" data-calendar-all-day-create="${key}" aria-label="Add an all-day event on ${dayLabel}">+</button>`:''}${allDay.map(task=>{
        const links=taskLinks?.get(task.id);
        return `<button type="button" class="calendar-all-day-task${taskStatus(task,date)==='done'?' all-day-done':''}" ${taskColorAttributes(taskDisplayColor(task))} ${task.optional?'data-optional':''} data-important="${taskPriority(task)===1}" aria-label="${escape(task.text)}${task.optional?', optional':''}${taskPriority(task)===1?', important':''}${links?.size?', linked work':''}" data-task="${escape(task.id)}" data-occurrence="${key}" title="${escape([task.text,task.optional?'Optional':'',...(links||[])].filter(Boolean).join(' · '))}">${links?.size?'<span class="calendar-linked-indicator" aria-hidden="true">↳</span>':''}${escape(task.text)}</button>`;
      }).join('')}${imports.map(event=>`<button type="button" class="calendar-all-day-task ${event.manual?'manual-event':'imported-block'}" ${calendarEventAppearance(event)} data-calendar-event="${escape(event.id)}" data-event-day="${eventOccurrenceDay(event)}" title="${escape(event.title)}">${escape(event.title)}</button>`).join('')}</div>`:''}`;
    let planned=actual?[]:plannedOn(date,nearbyEvents),dayEnd=1440;
    if(canvas&&planned.some(block=>block.task&&!block.continues&&block.end===1440)){
      const nextDate=shiftDay(date,1);
      const continuous=continuousTaskDay(planned,plannedOn(nextDate,events));
      planned=continuous.blocks;dayEnd=continuous.end;
      if(overlay&&dayEnd>1440){
        for(const block of actualTimelineDay(nextDate,sessions,project,[]).filter(item=>item.segment)){
          if(block.start<dayEnd-1440)actualBlocks.push({...block,start:block.start+1440,end:Math.min(dayEnd,block.end+1440)});
        }
      }
    }
    const plannedLayout=actual?[]:layoutBlocks([...planned,...timedCalendarRituals(date)]);
    const actualLayout=layoutBlocks(actualBlocks);
    if(workspace==='calendar'){
      const groups=overlappingBlockGroups([...planned,...actualLayout]);
      for(const [block,group] of groups)block.overlapGroup=group;
    }
    const blocks=plannedLayout.map(block=>calendarBlockMarkup(block,date,undefined,undefined,false,0,taskLinks,timingRecords)).join('')+
      actualLayout.map(block=>actualBlockMarkup(block,key)).join('');
    const bufferedEvents=create?nearbyEvents.filter(event=>event.bufferBefore||event.bufferAfter):[];
    const bands=calendarBufferBands(bufferedEvents,date);
    const buffers=bands.map(({edge,start,end})=>
      `<span class="calendar-buffer-band" data-buffer-edge="${edge}" style="--start:${start};--length:${end-start}" aria-hidden="true"></span>`).join('');
    const holds=create?protectedCalendarMarkup(key,dayEnd):{markup:'',ranges:[]};
    const nowLine=current?`<div class="mini-now calendar-now" style="--now-minute:${minute}" title="Current time"></div>`:'';
    const rules=canvas?Array.from({length:dayEnd/60},(_,hour)=>`<span class="day-canvas-rule" style="--start:${hour*60};--length:60" aria-hidden="true"></span>`).join(''):'';
    const nextDay=dayEnd>1440?`<div class="day-canvas-rule calendar-midnight" style="--start:1440;--length:0"><button type="button" data-calendar-day="${dayKey(shiftDay(date,1))}">${escape(shiftDay(date,1).toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'}))}</button></div>`:'';
    const createStrip=create?'<span class="calendar-create-strip" aria-hidden="true" title="Add a task or event at this time"></span>':'';
    return {header,blocks:rules+buffers+holds.markup+blocks+nowLine+createStrip+nextDay,dayEnd,
      scale:canvas?dayCanvasScale([...plannedLayout,...actualLayout,...bands,...holds.ranges],dayEnd):null};
  };
  const hours=calendarHourLabels(1440,canvas);
  const headers=plannerDays.map(date=>{
    const key=dayKey(date),current=key===today;
    return `<div class="calendar-date${current?' calendar-today':''}" data-date="${key}" aria-hidden="true"${current?' aria-current="date"':''}></div>`;
  }).join('');
  const columns=plannerDays.map(date=>{
    const key=dayKey(date);
    return `<div class="calendar-day${key===today?' calendar-day-current':''}" data-date="${key}" aria-hidden="true" aria-label="${date.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'})}"></div>`;
  }).join('');
  calendarGrid.style.setProperty('--planner-date-count',plannerDays.length);
  calendarGrid.innerHTML=`<div class="calendar-days"><div class="calendar-corner">${canvas&&!actual?'<span>All day</span>':''}</div>${headers}</div><div class="calendar-week"><div class="calendar-hours" aria-hidden="true">${hours}</div>${columns}</div>`;
  timelineDates=[...calendarGrid.querySelectorAll('.calendar-date')];
  timelineColumns=[...calendarGrid.querySelectorAll('.calendar-day')];
  timelineHydrated=new Set();
  timelineScales=[];
  plannerVisibleRange='';
}

function fillTimelineViewport(first,last){
  const start=Math.max(0,first-2),end=Math.min(plannerDays.length-1,last+2);
  for(const index of timelineHydrated){
    if(index>=start&&index<=end)continue;
    const column=timelineColumns[index],header=timelineDates[index];
    if(column.contains(document.activeElement)||header.contains(document.activeElement))calendarScroll.focus({preventScroll:true});
    column.replaceChildren();header.replaceChildren();
    for(const cell of [column,header]){cell.setAttribute('aria-hidden','true');cell.removeAttribute('data-last-visible');}
    timelineHydrated.delete(index);
  }
  for(let index=start;index<=end;index++){
    const column=timelineColumns[index],heading=timelineDates[index];
    if(!timelineHydrated.has(index)){
      const markup=buildTimelineDay(plannerDays[index]);
      timelineScales[index]=markup.scale;
      if(markup.scale)column.style.setProperty('--day-end',markup.dayEnd);
      column.innerHTML=markup.blocks;heading.innerHTML=markup.header;timelineHydrated.add(index);
    }
    const visible=index>=first&&index<=last;
    for(const cell of [column,heading]){
      if(visible)cell.removeAttribute('aria-hidden');else cell.setAttribute('aria-hidden','true');
      cell.toggleAttribute('data-last-visible',index===last);
      for(const button of cell.querySelectorAll('button'))button.tabIndex=visible?0:-1;
    }
  }
  const scale=timelineScales[first];
  if(scale){
    const hours=calendarGrid.querySelector('.calendar-hours'),end=timelineColumns[first].style.getPropertyValue('--day-end');
    if(hours.dataset.end!==end){hours.innerHTML=calendarHourLabels(Number(end),true);hours.dataset.end=end;}
  }
  if(scale&&(canvasScale?.start!==scale.start||canvasScale?.span!==scale.span)){
    const minute=canvasScale?canvasScale.minute(calendarScroll.scrollTop):0;
    canvasScale=scale;
    for(const key of ['start','span','base','extra']){
      calendarGrid.style.setProperty(`--canvas-${key}`,scale[key]+(['base','extra'].includes(key)?'px':''));
    }
    calendarScroll.scrollTop=canvasScale.offset(minute);
  }
  renderCalendarCursor();
  syncCalendarOverlap();
}

function calendarOverlapAttributes(group,title){
  return group===undefined?'':` data-overlap-group="${group}" data-overlap-name="${escape(title)}" aria-pressed="false" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"`;
}

function calendarOverlapKey(button){
  const data=button.dataset;
  return JSON.stringify([data.task,data.block,data.occurrence,data.calendarEvent,data.eventDay,data.replaySession,
    data.replaySegment,data.actualActivity,data.eventAttendance,data.crochetSession]);
}

function calendarOverlapPeers(button){
  const column=button?.closest('.calendar-day:not([aria-hidden])');
  return column?[...column.querySelectorAll(`button[data-overlap-group="${button.dataset.overlapGroup}"]`)]
    .sort((a,b)=>Number(a.style.getPropertyValue('--start'))-Number(b.style.getPropertyValue('--start'))||
      Number(b.style.getPropertyValue('--length'))-Number(a.style.getPropertyValue('--length'))):[];
}

function selectedCalendarOverlap(){
  if(!calendarOverlapSelection)return null;
  const {day,key}=calendarOverlapSelection;
  const column=calendarGrid.querySelector(`.calendar-day[data-date="${day}"]:not([aria-hidden])`);
  return column&&[...column.querySelectorAll('button[data-overlap-group]')].find(button=>calendarOverlapKey(button)===key);
}

function syncCalendarOverlap(){
  const selected=selectedCalendarOverlap();
  for(const button of calendarGrid.querySelectorAll('button[data-overlap-group][aria-pressed="true"]')){
    if(button!==selected)button.setAttribute('aria-pressed','false');
  }
  calendarOverlapInspector.hidden=!selected;
  if(!selected)return;
  const peers=calendarOverlapPeers(selected);
  selected.setAttribute('aria-pressed','true');
  $('#calendar-overlap-count').textContent=`${peers.indexOf(selected)+1} of ${peers.length} · Overlapping blocks`;
  $('#calendar-overlap-title').textContent=selected.dataset.overlapName;
  $('#calendar-overlap-detail').textContent=selected.querySelector('.calendar-block-time')?.textContent||'';
}

function clearCalendarOverlap(restoreFocus=false){
  const block=restoreFocus&&calendarOverlapInspector.contains(document.activeElement)?selectedCalendarOverlap():null;
  calendarOverlapSelection=null;
  syncCalendarOverlap();
  block?.focus({preventScroll:true});
}

function selectCalendarOverlap(button,focus){
  calendarOverlapSelection={day:button.closest('.calendar-day').dataset.date,key:calendarOverlapKey(button)};
  syncCalendarOverlap();
  if(focus)button.focus({preventScroll:true});
  const {top,bottom}=calendarCursorViewport(),rect=button.getBoundingClientRect();
  if(rect.bottom<=top)calendarScroll.scrollTop-=top-rect.top;
  else if(rect.top>=bottom)calendarScroll.scrollTop+=rect.bottom-bottom;
}

function cycleCalendarOverlap(button,direction,focus){
  const peers=calendarOverlapPeers(button),index=peers.indexOf(button);
  if(peers.length<2||index<0)return false;
  selectCalendarOverlap(peers[(index+direction+peers.length)%peers.length],focus);
  return true;
}

function leadingPlannerIndex(){
  return Math.floor((calendarScroll.scrollLeft+1)/plannerColumnWidth);
}

function leadingPlannerDay(){
  return plannerDays[leadingPlannerIndex()]??new Date();
}

function plannerDayWidth(){
  return calendarGrid.querySelector('.calendar-date')?.getBoundingClientRect().width||0;
}

function setPlannerDates(date,anchorIndex){
  plannerDays=Array.from({length:plannerDateCount},(_,index)=>shiftDay(date,index-anchorIndex));
}
function centerPlannerDates(date){
  const middle=Math.floor(plannerDateCount/2);
  setPlannerDates(date,middle);
  renderPlannerDays();
  return middle;
}
function anchorPlannerToday(date){
  clearTimeout(plannerScrollEnd);
  setPlannerDates(date,0);
  plannerOffset=0;
  calendarScroll.scrollLeft=0;
}

function positionPlanner(index){
  plannerColumnWidth=plannerDayWidth();
  calendarScroll.scrollLeft=index*plannerColumnWidth;
  updatePlannerViewport();
}

function updatePlannerViewport(){
  if(!inSchedule()||!planner.calendarVisible()||!plannerDays.length)return;
  const width=plannerDayWidth();
  if(!width)return;
  // A responsive column width should not move the date under the hour labels.
  if(plannerColumnWidth&&plannerColumnWidth!==width)calendarScroll.scrollLeft=plannerOffset*width;
  plannerColumnWidth=width;
  plannerOffset=calendarScroll.scrollLeft/width;
  const first=leadingPlannerIndex();
  const gutter=calendarGrid.querySelector('.calendar-corner').offsetWidth;
  const last=Math.min(plannerDays.length-1,Math.max(first,Math.ceil((calendarScroll.scrollLeft+calendarScroll.clientWidth-gutter)/width-.02)-1));
  const rangeKey=`${first}:${last}`;
  if(plannerVisibleRange===rangeKey)return;
  plannerVisibleRange=rangeKey;
  fillTimelineViewport(first,last);
  const dateLabel=date=>date.toLocaleDateString([],{month:'short',day:'numeric',...(date.getFullYear()!==plannerDays[last].getFullYear()?{year:'numeric'}:{})});
  const start=dateLabel(plannerDays[first]),end=dateLabel(plannerDays[last]);
  $('#calendar-range').textContent=first===last?plannerDays[first].toLocaleDateString([],{dateStyle:'full'}):`${start} – ${end}, ${plannerDays[last].getFullYear()}`;
  $('#calendar-jump-date').value=dayKey(plannerDays[first]);
  renderCalendarRail(plannerDays[first]);
  if(workspace==='calendar'&&scheduleLayer!=='planned'){
    const hasVisible=timelineColumns.slice(first,last+1).some(column=>column.querySelector('.replay-block'));
    const message=$('#actual-calendar-message');
    message.classList.toggle('workspace-empty',!hasVisible&&scheduleLayer==='actual');
    const messageText=scheduleLayer==='overlay'?(hasVisible?'Bookings behind recorded time. Open either layer for details.':'No recorded time on these dates. Your planned blocks are shown.') :
      hasVisible?'Drag an empty slot to log an activity, or select a block for details.':'No time recorded for these dates. Drag a time range or choose Log activity.';
    if(message.textContent!==messageText)message.textContent=messageText;
  }
}

function extendPlannerDates(){
  if(!inSchedule()||!planner.calendarVisible()||!plannerColumnWidth||activePanel||!taskMenu.hidden||$('.task-dragging'))return;
  const first=leadingPlannerIndex();
  const nearEnd=calendarScroll.scrollWidth-calendarScroll.clientWidth-calendarScroll.scrollLeft<3*plannerColumnWidth;
  if(first>=3&&!nearEnd)return;
  const fraction=plannerOffset-first;
  positionPlanner(centerPlannerDates(plannerDays[first])+fraction);
}

function scrollCalendarTo(date=new Date(),minute){
  const target=dayKey(date);
  let index=plannerDays.findIndex(day=>dayKey(day)===target);
  if(index<0||index>=plannerDays.length-9)index=centerPlannerDates(date);
  positionPlanner(index);
  if(minute!==undefined)calendarScroll.scrollTop=calendarScrollOffset(minute);
}
function calendarScrollOffset(minute){
  const day=timelineColumns[leadingPlannerIndex()];
  const offset=canvasScale?canvasScale.offset(minute):(day?.offsetHeight||0)*minute/1440;
  return Math.max(0,Math.min(offset,calendarScroll.scrollHeight-calendarScroll.clientHeight));
}
function goToCalendarToday(){
  cancelAnimationFrame(calendarOpenFrame);
  const today=new Date();
  if(planner.calendarVisible()){
    anchorPlannerToday(today);
    renderPlannerDays();
    scrollCalendarTo(today,currentCalendarMinute());
  }else{
    planner.jumpMonth(today);
    calendarPanel.querySelector('.calendar-month-selected')?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
}

function jumpToCalendarWork(){
  if(workspace!=='calendar'||scheduleLayer==='actual')return;
  const timeline=planner.calendarVisible();
  const start=timeline?leadingPlannerDay():planner.calendarAnchor();
  const showRituals=!state.hiddenCalendars.includes('tasks');
  const result=nextCalendarWorkDay(start,{tasks:planner.calendarTasks(),events:shownCalendarEvents(),
    showCompleted:true,
    rituals:date=>({allDay:showRituals&&scheduledRituals(state.ritualSchedules,date,'allDay').length>0,timed:timedCalendarRituals(date)})});
  if(!result){
    const message='No later visible tasks or events.';
    toast(message);announce(message);return;
  }
  if(timeline)scrollCalendarTo(result.date,result.minute);
  else{
    planner.jumpMonth(result.date);
    $(`[data-board-day="${dayKey(result.date)}"]`)?.scrollIntoView({block:'nearest'});
  }
  announce(`Jumped to ${result.date.toLocaleDateString([],{dateStyle:'full'})}.`);
}

const calendarReveal=$('#calendar-reveal');
let hiddenBlockDestination;
$('#calendar-reveal-cancel').onclick=()=>calendarReveal.close();
$('#calendar-reveal-confirm').onclick=()=>{
  const destination=hiddenBlockDestination;
  calendarReveal.close();
  if(destination)showScheduledBlock(destination,true);
};

function setCalendarVisibility(id,visible){
  const previous=state.hiddenCalendars;
  state.hiddenCalendars=visible?previous.filter(item=>item!==id):[...new Set([...previous,id])];
  if(persist())return true;
  state.hiddenCalendars=previous;
  return false;
}
function calendarBlockFilters(event,task,project){
  const reasons=[];
  const calendarId=event?eventCalendarId(event,state.calendars):'tasks';
  const hiddenCalendar=state.hiddenCalendars.includes(calendarId);
  if(hiddenCalendar){
    const calendarName=event?calendarCatalog(state.calendars,state.calendarEvents).find(item=>item.id===calendarId)?.name:'Tasks & rituals';
    reasons.push(`Calendar “${calendarName||'Personal'}” is turned off. Turn it on.`);
  }
  const select=$('#calendar-project'),projectId=project?.id||'inbox';
  const switchProject=Boolean(task&&select.value!=='all'&&select.value!==projectId);
  if(switchProject)reasons.push(`The project filter is set to “${select.selectedOptions[0].textContent}”. Switch it to “${project?.name||'Inbox'}”.`);
  return {reasons,calendarId,hiddenCalendar,switchProject,projectId};
}
function explainHiddenCalendarBlock(destination,name,filters,error=''){
  hiddenBlockDestination=destination;
  $('#calendar-reveal-name').textContent=name;
  $('#calendar-reveal-reasons').replaceChildren(...filters.reasons.map(reason=>{
    const item=document.createElement('li');
    item.textContent=reason;
    return item;
  }));
  const status=$('#calendar-reveal-error');
  status.textContent=error;status.hidden=!error;
  calendarReveal.showModal();
}

function showScheduledBlock(destination,reveal=false,onOpen){
  const {eventId,taskId,blockId,date}=destination;
  const record=eventId&&state.calendarEvents.find(item=>item.id===eventId);
  const event=record&&date&&eventOccurrenceDay(record)!==date?
    calendarEventOccurrences([record],new Date(date+'T12:00:00')).find(item=>eventOccurrenceDay(item)===date):record;
  const task=taskId&&state.tasks.find(item=>item.id===taskId);
  const block=blockId&&task?.blocks?.find(item=>item.id===blockId);
  const day=event?eventOccurrenceDay(event):block?.date||(!blockId&&task?(task.repeat==='none'?task.date:date):'');
  if(!day||!event&&!block&&(!taskOccursOn(task,new Date(day+'T12:00:00'))||taskScheduleOn(task,day).time&&!scheduledTaskTime(task,day))){
    toast('That calendar block is no longer scheduled.');announce('That calendar block is no longer scheduled.');
    return true;
  }
  const eventStart=event&&!event.day?new Date(event.start):null;
  const minute=eventStart?eventStart.getHours()*60+eventStart.getMinutes():
    event?0:timeMinutes(block?.time||scheduledTaskTime(task,day)||'00:00');
  if(!openSchedule('calendar',calendarToggle,new Date(day+'T12:00:00'),Math.max(0,minute-30)))return false;
  const selector=event
    ?`button[data-calendar-event="${CSS.escape(eventId)}"][data-event-day="${day}"]`
    :`button[data-task="${CSS.escape(taskId)}"][data-occurrence="${day}"]`;
  const findTarget=()=>[...calendarPanel.querySelectorAll(`[data-date="${day}"] ${selector},[data-board-day="${day}"] ${selector}`)]
    .find(item=>event||(item.dataset.block||'')===(blockId||''));
  let target=findTarget();
  if(!target){
    const project=task&&state.projects.find(item=>item.id===task.projectId);
    if(project?.archived){
      const message=`“${project.name}” is archived. Restore the project in Planner to see its blocks in Calendar.`;
      toast(message);announce(message);
      return true;
    }
    const filters=calendarBlockFilters(event,task,project);
    if(filters.reasons.length){
      const name=event?.title||task?.text||'Calendar block';
      if(!reveal){explainHiddenCalendarBlock(destination,name,filters);return true;}
      if(filters.hiddenCalendar&&!setCalendarVisibility(filters.calendarId,true)){
        explainHiddenCalendarBlock(destination,name,filters,'Could not save the calendar visibility setting. Try again.');
        return false;
      }
      if(filters.switchProject)planner.setCalendarProject(filters.projectId);
      else renderCalendar();
      scrollCalendarTo(new Date(day+'T12:00:00'),Math.max(0,minute-30));
      target=findTarget();
    }
  }
  if(target){
    target.classList.add('calendar-placed-target');
    target.addEventListener('blur',()=>target.classList.remove('calendar-placed-target'),{once:true});
    target.focus({preventScroll:true});
  }else{
    const message='This block is hidden in the current Calendar view.';
    toast(message);announce(message);
  }
  onOpen?.(target);
  return true;
}

const calendarSlotPreview=document.createElement('span');
calendarSlotPreview.className='calendar-slot-preview';
calendarSlotPreview.setAttribute('aria-hidden','true');
const calendarCursor=document.createElement('span');
calendarCursor.className='calendar-slot-preview calendar-keyboard-cursor';
calendarCursor.setAttribute('aria-hidden','true');
let calendarKeyboardSlot=null;

function canUseCalendarCursor(){
  return workspace==='calendar'&&scheduleLayer!=='actual'&&planner.calendarVisible()&&!calendarGrid.classList.contains('brush-active');
}
function renderCalendarCursor(){
  const column=canUseCalendarCursor()&&calendarKeyboardSlot&&calendarGrid.querySelector(`.calendar-day[data-date="${calendarKeyboardSlot.day}"]`);
  if(!column){calendarCursor.remove();return;}
  const {minute}=calendarKeyboardSlot;
  calendarCursor.style.setProperty('--start',minute);
  calendarCursor.style.top=timelineTop(minute);
  calendarCursor.textContent=`+ ${timeLabel(minute)}`;
  if(calendarCursor.parentElement!==column)column.append(calendarCursor);
}
function calendarCursorViewport(){
  const bounds=calendarScroll.getBoundingClientRect();
  return {top:calendarGrid.querySelector('.calendar-days').getBoundingClientRect().bottom,
    bottom:bounds.top+calendarScroll.clientTop+calendarScroll.clientHeight,
    left:calendarGrid.querySelector('.calendar-corner').getBoundingClientRect().right,
    right:bounds.left+calendarScroll.clientLeft+calendarScroll.clientWidth};
}
function syncCalendarCursor(){
  const viewport=calendarCursorViewport(),marker=calendarCursor.getBoundingClientRect();
  if(calendarCursor.isConnected&&marker.bottom>viewport.top&&marker.top<viewport.bottom&&
    marker.right>viewport.left&&marker.left<viewport.right)return;
  const day=dayKey(leadingPlannerDay()),column=calendarGrid.querySelector(`.calendar-day[data-date="${day}"]`);
  if(!column)return;
  const bounds=column.getBoundingClientRect();
  calendarKeyboardSlot={day,minute:calendarPointerMinute({clientY:viewport.top},column)};
  renderCalendarCursor();
}
function selectCalendarSlot(slot){
  calendarSlotPreview.remove();
  calendarKeyboardSlot=slot;
  renderCalendarCursor();
  const date=new Date(`${slot.day}T12:00:00`);
  const viewport=calendarCursorViewport(),marker=calendarCursor.getBoundingClientRect();
  if(!calendarCursor.isConnected||marker.left<viewport.left||marker.right>viewport.right)scrollCalendarTo(date);
  const {top,bottom}=calendarCursorViewport(),bounds=calendarCursor.getBoundingClientRect();
  if(bounds.top<top)calendarScroll.scrollTop+=Math.floor(bounds.top-top);
  else if(bounds.bottom>bottom)calendarScroll.scrollTop+=Math.ceil(bounds.bottom-bottom);
  announce(`${date.toLocaleDateString([],{weekday:'long',month:'short',day:'numeric'})}, ${timeLabel(slot.minute)}`);
}
function returnToCalendarSlot(slot){
  selectCalendarSlot(slot);
  calendarScroll.focus({preventScroll:true});
}

calendarScroll.addEventListener('focus',()=>{
  if(!canUseCalendarCursor())return;
  syncCalendarCursor();
  if(calendarKeyboardSlot)selectCalendarSlot(calendarKeyboardSlot);
});
function rawCalendarPointerMinute(event,column){
  const bounds=column.getBoundingClientRect();
  return timelineMinuteAt(event.clientY-bounds.top,bounds.height);
}
function calendarPointerMinute(event,column){
  return calendarSlotMinute(rawCalendarPointerMinute(event,column),1440);
}
const calendarCreatePreview=document.createElement('span');
calendarCreatePreview.className='calendar-slot-preview calendar-create-preview';
calendarCreatePreview.setAttribute('aria-hidden','true');
const calendarCreateTip=document.createElement('div');
calendarCreateTip.className='calendar-create-tip';
calendarCreateTip.setAttribute('role','status');
let calendarCreateDrag=null,calendarCreateScrollFrame=0,suppressCalendarCreateClick=false;
function clearCalendarCreateDrag(){
  calendarCreateDrag=null;
  cancelAnimationFrame(calendarCreateScrollFrame);
  calendarCreateScrollFrame=0;
  calendarCreatePreview.remove();
  calendarCreateTip.remove();
}
function drawCalendarCreateDrag(){
  const drag=calendarCreateDrag;
  if(!drag?.column.isConnected||activePanel||
      (drag.actual?workspace!=='calendar'||scheduleLayer!=='actual':!canUseCalendarCursor())){clearCalendarCreateDrag();return;}
  const {column,anchor,y,originMinute}=drag;
  const minute=rawCalendarPointerMinute({clientY:y},column);
  const range=calendarDragRange(anchor,minute,minute<originMinute);
  if(drag.actual){
    range.start=Math.max(range.start,drag.gap.start);
    range.end=Math.min(range.end,drag.gap.end);
  }
  drag.range=range;
  if(range.end<=range.start){calendarCreatePreview.remove();calendarCreateTip.remove();return;}
  calendarCreatePreview.style.top=timelineTop(range.start);
  calendarCreatePreview.style.setProperty('--start',range.start);
  calendarCreatePreview.style.setProperty('--length',range.end-range.start);
  calendarCreatePreview.toggleAttribute('data-log-activity',drag.actual);
  calendarCreatePreview.textContent=drag.actual?`${timeLabel(range.start)} – ${timeLabel(range.end)} · ${minutesLabel(range.end-range.start)}`:'';
  if(calendarCreatePreview.parentElement!==column)column.append(calendarCreatePreview);
  if(!drag.actual){
    const label=calendarBookingDragLabel(new Date(column.dataset.date+'T00:00:00'),range,'create');
    if(calendarCreateTip.textContent!==label)calendarCreateTip.textContent=label;
    showCalendarDragTip(calendarCreateTip,drag.x,y);
  }
}
function scrollCalendarCreateDrag(){
  calendarCreateScrollFrame=0;
  if(!calendarCreateDrag?.range)return;
  const {top,bottom}=calendarCursorViewport(),{y}=calendarCreateDrag;
  const edge=32;
  const speed=y<top+edge?-Math.min(18,(top+edge-y)/3):y>bottom-edge?Math.min(18,(y-bottom+edge)/3):0;
  if(!speed)return;
  const before=calendarScroll.scrollTop;
  calendarScroll.scrollTop+=speed;
  if(before===calendarScroll.scrollTop)return;
  drawCalendarCreateDrag();
  if(calendarCreateDrag)calendarCreateScrollFrame=requestAnimationFrame(scrollCalendarCreateDrag);
}
calendarScroll.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0)return;
  suppressCalendarCreateClick=false;
  const actual=workspace==='calendar'&&scheduleLayer==='actual'&&planner.calendarVisible();
  if(event.pointerType==='touch'||!actual&&!canUseCalendarCursor()||activePanel||event.target.closest('button,.calendar-block'))return;
  const column=event.target.closest('.calendar-day[data-date]');
  if(!column||rawCalendarPointerMinute(event,column)>=1440)return;
  // Keep focus from shifting the visible time before the click or drag.
  event.preventDefault();
  const originMinute=rawCalendarPointerMinute(event,column);
  const gap=actual?actualActivityGap(occupiedActualTime(column.dataset.date,null,Date.now()),originMinute):null;
  if(actual&&!gap)return;
  calendarCreateDrag={column,anchor:calendarSlotMinute(originMinute,1440),originMinute,originY:event.clientY,pointer:event.pointerId,actual,gap};
});
calendarScroll.addEventListener('pointermove',event=>{
  const drag=calendarCreateDrag;
  if(drag?.pointer===event.pointerId&&(drag.range||Math.abs(event.clientY-drag.originY)>=5)){
    if(!drag.range){
      calendarScroll.setPointerCapture(event.pointerId);
      calendarSlotPreview.remove();
      suppressCalendarCreateClick=true;
    }
    drag.x=event.clientX;drag.y=event.clientY;
    drawCalendarCreateDrag();
    if(calendarCreateDrag&&!calendarCreateScrollFrame)calendarCreateScrollFrame=requestAnimationFrame(scrollCalendarCreateDrag);
    return;
  }
  const column=workspace==='calendar'&&scheduleLayer!=='actual'&&!activePanel&&event.pointerType==='mouse'&&
    !event.target.closest('button')&&event.target.closest('.calendar-day');
  if(!column||rawCalendarPointerMinute(event,column)>=1440){calendarSlotPreview.remove();return;}
  const minute=calendarPointerMinute(event,column);
  const onCreateStrip=Boolean(event.target.closest('.calendar-create-strip'));
  calendarSlotPreview.toggleAttribute('data-create-strip',onCreateStrip);
  calendarSlotPreview.style.setProperty('--start',minute);
  calendarSlotPreview.style.top=timelineTop(minute);
  calendarSlotPreview.textContent=onCreateStrip?'+':`${isDayCanvas()?'Find a fit ·': '+'} ${timeLabel(minute)}`;
  if(calendarSlotPreview.parentElement!==column)column.append(calendarSlotPreview);
});
calendarScroll.addEventListener('pointerleave',()=>{
  calendarSlotPreview.remove();
  if(!calendarCreateDrag?.range)clearCalendarCreateDrag();
});
calendarScroll.addEventListener('pointerup',event=>{
  const drag=calendarCreateDrag;
  if(drag?.pointer!==event.pointerId)return;
  const {range,column,actual}=drag;
  clearCalendarCreateDrag();
  if(!range||range.end<=range.start||!column.isConnected||activePanel)return;
  if(actual)openActualActivity(calendarScroll,{day:column.dataset.date,...range});
  else if(canUseCalendarCursor())openCalendarEvent(calendarScroll,{date:column.dataset.date,time:timeValue(range.start),endMinute:range.end});
});
for(const type of ['pointercancel','lostpointercapture']){
  calendarScroll.addEventListener(type,event=>{if(calendarCreateDrag?.pointer===event.pointerId)clearCalendarCreateDrag();});
}
calendarScroll.addEventListener('click',event=>{
  if(!suppressCalendarCreateClick||event.detail===0)return;
  suppressCalendarCreateClick=false;
  event.stopPropagation();
},true);
window.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&calendarCreateDrag){
    clearCalendarCreateDrag();
    event.preventDefault();
    event.stopPropagation();
  }
},true);
calendarScroll.addEventListener('scroll',()=>{
  calendarSlotPreview.remove();
  if(calendarCreateDrag?.range)drawCalendarCreateDrag();
  if(!plannerScrollFrame)plannerScrollFrame=requestAnimationFrame(()=>{plannerScrollFrame=0;updatePlannerViewport();});
  if(Math.abs(calendarScroll.scrollLeft-plannerOffset*plannerColumnWidth)>1){
    clearTimeout(plannerScrollEnd);
    plannerScrollEnd=setTimeout(extendPlannerDates,160);
  }
},{passive:true});
function expandEarlierCalendarDates(){
  if(workspace!=='calendar'||!planner.calendarVisible()||calendarScroll.scrollLeft>1||activePanel)return;
  const first=plannerDays[0];
  if(first)positionPlanner(centerPlannerDates(first));
}
calendarScroll.addEventListener('wheel',event=>{
  if(event.deltaX<0||(event.shiftKey&&event.deltaY<0))expandEarlierCalendarDates();
},{passive:true});
let calendarTouchOrigin;
calendarScroll.addEventListener('touchstart',event=>{
  const touch=event.touches.length===1&&event.touches[0];
  calendarTouchOrigin=touch&&{x:touch.clientX,y:touch.clientY};
},{passive:true});
calendarScroll.addEventListener('touchmove',event=>{
  if(!calendarTouchOrigin||event.touches.length!==1)return;
  const touch=event.touches[0],x=touch.clientX-calendarTouchOrigin.x,y=touch.clientY-calendarTouchOrigin.y;
  if(Math.max(Math.abs(x),Math.abs(y))<8)return;
  calendarTouchOrigin=null;
  if(x>Math.abs(y))expandEarlierCalendarDates();
},{passive:true});
calendarScroll.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.ctrlKey||event.altKey||event.metaKey)return;
  const key=event.key;
  const overlapping=event.target.closest('button[data-overlap-group]');
  const direction={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[key];
  if(overlapping&&direction&&cycleCalendarOverlap(overlapping,direction,true)){
    event.preventDefault();
    return;
  }
  if(event.target!==calendarScroll)return;
  if(canUseCalendarCursor()&&['Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key)){
    event.preventDefault();
    syncCalendarCursor();
    if(!calendarKeyboardSlot)return;
    const {day,minute}=calendarKeyboardSlot;
    if(key==='Enter'){
      if(!event.repeat){
        calendarSlotPreview.remove();
        if(event.shiftKey)openDayCanvasGap(day,minute);
        else openCalendarEvent(calendarScroll,{date:day,time:timeValue(minute),keyboardSlot:calendarKeyboardSlot});
      }
    }else if(key==='ArrowUp'||key==='ArrowDown'){
      selectCalendarSlot({day,minute:Math.max(0,Math.min(1425,minute+(key==='ArrowDown'?15:-15)))});
    }else{
      selectCalendarSlot({day:dayKey(shiftDay(new Date(`${day}T12:00:00`),key==='ArrowRight'?1:-1)),minute});
    }
    return;
  }
  if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
  event.preventDefault();
  scrollCalendarTo(shiftDay(leadingPlannerDay(),event.key==='ArrowRight'?1:-1));
});
calendarOverlapInspector.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.ctrlKey||event.altKey||event.metaKey)return;
  const direction={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[event.key];
  if(direction&&cycleCalendarOverlap(selectedCalendarOverlap(),direction,false))event.preventDefault();
});
new ResizeObserver(updatePlannerViewport).observe(calendarScroll);

function openSchedule(destination,anchor,date,minute){
  const startOnToday=destination==='calendar'&&!date;
  date??=new Date();
  if(closePanel(false)===false)return false;
  todayCalendarReturn=null;
  closeTaskMenu(false);
  if(!inSchedule()){
    reopenTasksAfterCalendar=workspace==='focus'?!taskSidebar.hidden:desktopTasks.matches;
    calendarAnchor=anchor;
  }
  calendarExit?.cancel();
  calendarExit=null;
  setTaskSidebar(false);
  calendarPanel.inert=false;
  calendarPanel.hidden=false;
  showWorkspace(destination);
  if(destination==='calendar'&&minute!==undefined&&scheduleLayer==='actual'){
    setCalendarActivity('planned');returnToCalendarMonth=false;
  }
  $('#sidebar-calendar').setAttribute('aria-expanded',String(destination==='calendar'));
  calendarLayoutDay='';
  calendarPanel.classList.remove('calendar-rail-open');syncCalendarRail();
  calendarOpenMinute=minute??(destination==='calendar'&&dayKey(date)===dayKey()?currentCalendarMinute():undefined);
  const requestedMinute=calendarOpenMinute;
  if(startOnToday)anchorPlannerToday(date);
  planner.open(destination,date,minute!==undefined);
  cancelAnimationFrame(calendarOpenFrame);
  if(destination==='calendar'){
    const targetDay=dayKey(date),timeline=planner.calendarVisible();
    // The workspace switch can change the grid width when the viewport settles.
    calendarOpenFrame=requestAnimationFrame(()=>{
      if(workspace!=='calendar'||timeline!==planner.calendarVisible())return;
      if(!timeline){
        $('#planner-content').querySelector(`[data-board-day="${targetDay}"].calendar-month-selected`)?.scrollIntoView({block:'nearest',inline:'nearest'});
        return;
      }
      updatePlannerViewport();
      const ready=timelineColumns[leadingPlannerIndex()];
      if(ready?.dataset.date!==targetDay||ready.hasAttribute('aria-hidden')){
        scrollCalendarTo(date,requestedMinute??calendarStartMinute(date,Number(calendarPanel.dataset.visibleDays)));
      }else if(requestedMinute!==undefined){
        calendarScroll.scrollTop=calendarScrollOffset(requestedMinute);
      }
    });
  }
  $('#planner-heading').focus({preventScroll:true});
  wake();
  return true;
}

function closeCalendar(restoreToday=false){
  if(confirmTaskEditorLeave(false,()=>closeCalendar(restoreToday)))return;
  if(activePanel==='task-editor'&&closePanel(false)===false)return;
  const resumeToday=restoreToday&&todayCalendarReturn?.resume;
  closeTaskMenu(false);
  showWorkspace('focus');
  setTaskSidebar(reopenTasksAfterCalendar);
  $('#sidebar-calendar').setAttribute('aria-expanded','false');
  const anchor=calendarAnchor?.getClientRects().length?calendarAnchor:calendarToggle;
  anchor.focus({preventScroll:true});
  calendarPanel.inert=true;
  if(motionPreference.matches)calendarPanel.hidden=true;
  else{
    const exit=calendarPanel.animate({opacity:[1,0],translate:['0 0','0 9px']},{duration:220,easing:'ease-in',fill:'forwards'});
    calendarExit=exit;
    exit.onfinish=()=>{
      if(calendarExit!==exit)return;
      calendarPanel.hidden=true;
      exit.cancel();
      calendarExit=null;
    };
  }
  wake();
  if(resumeToday)resumeToday();
}

function toggleCalendar(anchor){
  if(workspace!=='calendar')openSchedule('calendar',anchor);else closeCalendar();
}

function taskButton(id){
  return taskSidebar.querySelector(`[data-task="${CSS.escape(id)}"] .task-more`);
}

function duplicateTaskMarkup(){
  const task=state.tasks.find(item=>item.id===duplicateTaskId);
  if(!task)return header('PLANNER','Task unavailable');
  const name=`${task.text} (copy)`;
  const project=state.projects.find(project=>project.id===task.projectId);
  const section=project?.sections?.find(item=>item.id===task.sectionId);
  const references=[
    task.reference?'Pinned reference':'',
    task.resumeResource?'Resource link':'',
    task.journalEntryIds?.length?'Journal sources':'',
    state.stickyNotes.some(note=>noteTaskIds(note).includes(task.id))?'Linked sticky notes':''
  ].filter(Boolean);
  const options=[
    ['subtasks','Subtasks',task.subtasks?.length?`${task.subtasks.length} unchecked ${task.subtasks.length===1?'item':'items'}`:'No subtasks',Boolean(task.subtasks?.length),true],
    ['labels','Labels',task.labels?.join(', ')||'No labels',Boolean(task.labels?.length),true],
    ['references','References',references.join(' · ')||'No task references',Boolean(references.length),false]
  ];
  return `${header(escape([project?.name||'Inbox',section?.name].filter(Boolean).join(' · ')),'Duplicate task')}
    <p>The copy starts unscheduled with fresh completion and focus history.</p>
    <form id="duplicate-task-form" data-source="${escape(task.id)}">
      <label class="field-label" for="duplicate-task-title">Copy name</label>
      <input id="duplicate-task-title" name="title" maxlength="${Math.max(300,name.length)}" required value="${escape(name)}">
      <fieldset class="duplicate-task-options"><legend>Carry over</legend>
        ${options.map(([key,label,detail,available,checked])=>`<label><input type="checkbox" name="${key}"
          ${available&&checked?'checked':''} ${available?'':'disabled'}><span><strong>${label}</strong><small>${escape(detail)}</small></span></label>`).join('')}
      </fieldset>
      <p class="event-error" role="alert" hidden></p>
      <div class="panel-actions"><button type="button" class="text-button close-panel">Cancel</button>
        <button type="submit" class="panel-primary">Create copy</button></div>
    </form>`;
}

function saveDuplicateTask(form){
  const fields=new FormData(form),title=fields.get('title').trim();
  const task=state.tasks.find(item=>item.id===form.dataset.source&&item.id===duplicateTaskId);
  const fail=message=>{
    const error=form.querySelector('[role="alert"]');
    error.hidden=false;error.textContent=message;
  };
  if(!task)return fail('The original task was removed.');
  if(!title){form.elements.title.focus();return fail('Enter a name for the copy.');}
  const references=fields.has('references');
  const copy=cleanTaskCopy(task,{title,subtasks:fields.has('subtasks'),labels:fields.has('labels'),references});
  const {tasks,stickyNotes}=state;
  const linked=new Set(references?stickyNotes.filter(note=>noteTaskIds(note).includes(task.id)).map(note=>note.id):[]);
  state.tasks=[...tasks,copy];
  if(linked.size)state.stickyNotes=stickyNotes.map(note=>linked.has(note.id)?
    {...note,taskIds:[...(note.taskIds||[]),copy.id]}:note);
  if(!persist()){
    Object.assign(state,{tasks,stickyNotes});
    return fail('Could not save the copy on this device.');
  }
  const remove=captureAddedTask(copy,tasks.length);
  const undo=withUndoDetails(latest=>{
    if(latest.stickyNotes.some(note=>!linked.has(note.id)&&noteTaskIds(note).includes(copy.id))||
      latest.history.some(session=>session.taskId===copy.id||session.replay?.some(event=>event.taskId===copy.id))||
      latest.courseSessions.some(entry=>entry.timer.courseContext.taskId===copy.id)||
      latest.timer?.replay?.some(event=>event.taskId===copy.id)||!remove(latest))return false;
    if(linked.size)latest.stickyNotes=latest.stickyNotes.map(note=>linked.has(note.id)&&note.taskIds?.includes(copy.id)?
      {...note,taskIds:note.taskIds.filter(id=>id!==copy.id)}:note);
    return true;
  },remove.details);
  closePanel(false);refreshTasks();
  const visibleCopy=inSchedule()?calendarPanel.querySelector(`.planner-task[data-task="${CSS.escape(copy.id)}"] [data-edit-task]`):taskButton(copy.id);
  (visibleCopy||(inSchedule()?$('#planner-heading'):taskButton(task.id)||currentTaskButton))?.focus({preventScroll:true});
  const project=state.projects.find(project=>project.id===copy.projectId);
  confirmChange(`Copy added to ${project?.name||'Inbox'}.`,undo,`Duplicated ${task.text}`);
}

function openTaskMenu(id,anchor,x,y){
  const task=state.tasks.find(item=>item.id===id);
  if(!task)return;
  closeTaskMenu(false);
  menuTaskId=id;
  menuAnchor=anchor;
  if(task.skipped){
    showTaskMenu([['edit','Edit task'],['restore-skipped','Restore skipped task'],['delete','Delete task']],anchor,x,y);
    return;
  }
  const status=taskStatus(task,taskOccurrence(anchor));
  const actions=[['edit','Edit task'],['copy-title','Copy task title'],['color','Change color…'],['priority',task.priority?'Remove priority':'Prioritize'],['schedule','Add a block…']];
  actions.push(['duplicate','Duplicate task…']);
  if(anchor.classList.contains('calendar-block'))actions.unshift(['block-focus','Start focus…']);
  if(anchor.dataset.block)actions.push(['edit-block','Edit block'],['remove-block','Remove block']);
  const skipDay=recurringTaskDate(task,anchor);
  if(skipDay&&taskStatus(task,new Date(skipDay+'T12:00:00'))!=='done')actions.push(['skip-date','Skip this date']);
  if(!repeats(task)&&!task.done)actions.push(['skip-task','Skip task']);
  if(taskCalendarDestination(task,anchor))actions.push(['show-calendar','Show on Calendar']);
  if(taskStatus(task)==='todo'&&!taskStartsLater(task,dayKey())&&!taskReminderHeld(task)&&!task.waitingFor&&!waitingOn(task).length&&
    !(task.snoozedUntil>dayKey()))actions.push(['focus',state.activeTask===id?'Clear focus':'Focus on this']);
  if(!task.waitingFor&&canPlanDeadline(task))actions.push(['plan-deadline','Plan to deadline…']);
  if(status!=='upcoming'||!task.repeat||task.repeat==='none')actions.unshift(['complete',status==='done'?'Reopen task':'Finish task']);
  if(task.date&&task.time&&!anchor.dataset.block)actions.push(['unschedule','Remove scheduled time']);
  actions.push(['delete','Delete task']);
  showTaskMenu(actions,anchor,x,y);
}

function recurringTaskDate(task,anchor){
  if(!task?.repeat||task.repeat==='none')return '';
  const data=anchor.closest('[data-occurrence]')?.dataset;
  const day=data?.block?data.taskDay:data?.occurrence;
  return day&&taskOccursOn(task,new Date(day+'T12:00:00'))?day:'';
}

function taskCalendarDestination(task,anchor){
  const data=anchor?.closest('[data-occurrence]')?.dataset;
  const destination=(date,blockId=null)=>({taskId:task.id,blockId,date});
  if(data?.block)return destination(data.occurrence,data.block);
  const anchored=data?.occurrence;
  if(anchored&&taskOccursOn(task,new Date(anchored+'T12:00:00'))&&(!taskScheduleOn(task,anchored).time||scheduledTaskTime(task,anchored)))return destination(anchored);
  const today=dayKey();
  const blocks=(task.blocks||[]).filter(item=>!item.taskDay||!task.excludedDays?.includes(item.taskDay))
    .map(item=>({date:item.date,time:item.time,blockId:item.id}));
  const date=task.date&&nextTaskDate(task,new Date(),true);
  if(date&&(!taskScheduleOn(task,date).time||scheduledTaskTime(task,date)))blocks.push({date,time:scheduledTaskTime(task,date)});
  blocks.sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time));
  const block=blocks.find(item=>item.date>=today)||blocks.at(-1);
  return block?destination(block.date,block.blockId):null;
}

function showTaskMenu(actions,anchor,x,y){
  taskMenu.innerHTML=actions.map(([key,label])=>`<button type="button" role="menuitem" data-task-action="${key}">${label}</button>`).join('');
  taskMenu.hidden=false;
  const box=anchor.getBoundingClientRect();
  taskMenu.style.left=`${Math.max(8,Math.min(x??box.right-taskMenu.offsetWidth,innerWidth-taskMenu.offsetWidth-8))}px`;
  taskMenu.style.top=`${Math.max(8,Math.min(y??box.bottom+5,innerHeight-taskMenu.offsetHeight-8))}px`;
  if(anchor.classList.contains('task-more'))anchor.setAttribute('aria-expanded','true');
  taskMenu.querySelector('button').focus();
  wake();
}

function skipCalendarDate(task,anchor){
  const event=state.calendarEvents.find(item=>item.id===anchor.dataset.calendarEvent);
  const day=event?anchor.dataset.eventDay:recurringTaskDate(task,anchor);
  if(!day)return;
  if(!event){setTaskSkipped(task.id,day);return;}
  if(!calendarEventOccurrences([event],new Date(day+'T00:00:00')).some(item=>eventOccurrenceDay(item)===day))return;
  const previousOpenings=state.calendarOpenings;
  const undo=saveCalendarSkip(event,'calendarEvents',day);
  if(!undo)return;
  const message=event.manual&&!repeats(event)?'Event skipped.':`Skipped ${shortScheduleDate(day)}.`;
  const resume=takeTodayBlockReturn();
  if(['imported-event','event-editor','event-attendance'].includes(activePanel))finishCalendarEdit();
  confirmChange(message+(previousOpenings!==state.calendarOpenings?' Review opening is available.':''),undo,`Skipped ${event.title}`);
  if(resume)resume();
  else $('#planner-heading').focus({preventScroll:true});
}

function setTaskSkipped(id,day,skip=true){
  const task=state.tasks.find(item=>item.id===id);
  const date=new Date(day+'T12:00:00');
  if(!task||taskStatus(task,date)==='done'||repeats(task)&&(!skip||!taskOccursOn(task,date)))return;
  if(skip&&(focusTimerUsesTask(id)||state.courseSessions.some(item=>item.timer.courseContext.taskId===id))){
    toast('End the focus session for this task before skipping it.');
    return;
  }
  if(confirmTaskEditorLeave(false,()=>setTaskSkipped(id,day,skip)))return;
  const undo=saveCalendarSkip(task,'tasks',day,skip);
  if(!undo)return;
  if(['task-editor','calendar-block'].includes(activePanel))closePanel();
  else (inSchedule()?$('#planner-heading'):currentTaskButton).focus({preventScroll:true});
  const message=skip?(repeats(task)?`Skipped ${shortScheduleDate(day)}.`:'Task skipped.'):'Task restored.';
  confirmChange(message,undo,`${skip?'Skipped':'Restored'} ${task.text}`);
}

function upcomingCalendarOpenings(now=Date.now()){
  return state.calendarOpenings.filter(item=>item.end>+now).sort((a,b)=>a.start-b.start);
}
function noteCalendarOpening(title,start,end,taskId){
  const now=Date.now();
  if(!Number.isFinite(start)||!Number.isFinite(end)||end<=Math.max(start,now))return null;
  const opening={id:crypto.randomUUID(),title,start:Math.max(start,now),end,...(taskId?{taskId}:{})};
  state.calendarOpenings=[...upcomingCalendarOpenings(now),opening];
  return opening;
}
function canceledEventOpening(record,day){
  const occurrence=day&&calendarEventOccurrences([record],new Date(day+'T12:00:00'))
    .find(item=>eventOccurrenceDay(item)===day);
  return occurrence&&!occurrence.day?noteCalendarOpening(occurrence.title,occurrence.start,occurrence.end):null;
}
function openingUndo(undo,opening){
  if(!undo||!opening)return undo;
  const wrapped=latest=>{
    if(!undo(latest))return false;
    latest.calendarOpenings=latest.calendarOpenings.filter(item=>item.id!==opening.id);
    return true;
  };
  if(undo.redo)wrapped.redo=latest=>{
    if(!undo.redo(latest))return false;
    if(opening.end>Date.now())latest.calendarOpenings=[...latest.calendarOpenings,opening];
    return true;
  };
  if(undo.previewSchedule)wrapped.previewSchedule=undo.previewSchedule;
  return withUndoDetails(wrapped,undo.details);
}
function earlyStudySlot(task,timer,now){
  const block=timer.block||timer.calendarBlock;
  const taskId=block?.taskId||timer.taskSnapshot?.id;
  if(!timer.id||timer.mode!=='focus'||!block||taskId!==task.id)return null;
  const slot=calendarTaskBlock(task,block.blockId,block.occurrence);
  return slot&&+slot.end>now?{...slot,block}:null;
}
function shortenEarlyStudyBlock(task,timer,now,apply=true){
  const slot=earlyStudySlot(task,timer,now);
  if(!slot||slot.pinned||now<=+slot.start)return null;
  const {block}=slot;
  const minutes=Math.ceil((now-slot.start)/60000);
  if(minutes>=slot.minutes)return null;
  const changes=calendarBlockDurationChange(task,block.blockId,block.occurrence,minutes);
  const adjusted=calendarTaskBlock({...task,...changes},block.blockId,block.occurrence);
  if(!adjusted||+adjusted.end<now||+adjusted.end>=+slot.end)return null;
  const before=Object.fromEntries(Object.keys(changes).map(key=>[key,task[key]]));
  if(apply)Object.assign(task,changes);
  return {before,start:+adjusted.end,end:+slot.end};
}

let selectedOpening='',openingReview;
function renderOpeningReview(clock){
  const openings=upcomingCalendarOpenings(clock),count=openings.length;
  const label=count>1?`Review openings (${count})`:'Review opening';
  for(const selector of ['#garden-opening-review','#calendar-opening-review']){
    const button=$(selector);
    button.hidden=!count;
    if(button.textContent!==label)button.textContent=label;
  }
}
function scheduleOpeningMarkup(){
  const openings=upcomingCalendarOpenings();
  const opening=openings.find(item=>item.id===selectedOpening)||openings[0];
  selectedOpening=opening?.id||'';
  if(!opening)return header('CALENDAR','No current openings')+'<p>The released time has passed.</p>';
  openingReview=openingChoices(state,gardenTasks(),opening);
  const range=`${extensionTime(opening.start)} to ${extensionTime(opening.end)}`;
  const choice=(kind,title,missing)=>{
    const plan=openingReview[kind];
    if(!plan)return `<section><h3>${title}</h3><p>${missing}</p></section>`;
    const from=plan.source&&new Date(plan.source.start);
    const detail=from?`Tomorrow at ${timeLabel(from.getHours()*60+from.getMinutes())} · ${minutesLabel(plan.source.minutes)} booked`:
      plan.partial?'A useful first session':'Fits the remaining estimate';
    return `<section><h3>${title}</h3><p><strong>${escape(plan.title)}</strong> · ${escape(detail)}</p>
      <p>${shortScheduleDate(plan.date)} · ${timeLabel(plan.start)}–${timeLabel(plan.start+plan.minutes)}${plan.source?` · ${minutesLabel(plan.minutes)} less tomorrow`:''}</p>
      <button class="panel-primary" type="button" data-opening-choice="${kind}">${kind==='ready'?'Schedule this task':'Pull this work forward'}</button></section>`;
  };
  return `${header('CALENDAR','Use an opening')}
    ${openings.length>1?`<label class="field-label" for="opening-picker">Released time</label><select id="opening-picker">
      ${openings.map(item=>`<option value="${escape(item.id)}" ${item===opening?'selected':''}>${escape(item.title)} · ${escape(extensionTime(item.start))}</option>`).join('')}</select>`:''}
    <p><strong>${escape(opening.title)}</strong> · ${escape(range)}</p>
    <div class="opening-options">${choice('ready','Pull a ready task forward','No unbooked ready task fits the available time.')}
      ${choice('tomorrow','Lighten tomorrow','No movable study block from tomorrow fits this opening.')}</div>
    <div class="panel-actions"><button type="button" class="text-button" data-opening-choice="free">Keep time free</button></div>`;
}
function applyOpeningChoice(choice){
  const opening=upcomingCalendarOpenings().find(item=>item.id===selectedOpening);
  if(!opening){refreshPanel();return;}
  const previousOpenings=state.calendarOpenings;
  const withoutOpening=previousOpenings.filter(item=>item.id!==opening.id);
  if(choice==='free'){
    state.calendarOpenings=withoutOpening;
    if(!persist()){state.calendarOpenings=previousOpenings;return;}
    finishCalendarEdit();confirmChange('Time kept free.');return;
  }
  const plan=openingChoices(state,gardenTasks(),opening)[choice];
  if(!plan||JSON.stringify(plan)!==JSON.stringify(openingReview?.[choice])){
    refreshPanel();announce('The calendar changed. Review the updated opening.');return;
  }
  const task=state.tasks.find(item=>item.id===plan.taskId);
  if(!task)return;
  const {source,date,start,minutes}=plan;
  const capture=captureTaskChange(task,['date','time','blocks','occurrenceTimes','occurrenceMinutes']);
  let blockId;
  if(source&&minutes===source.minutes){
    moveTimedTaskBlock(task,source.occurrence,source.blockId,date,[{to:start,minutes}]);
    blockId=source.blockId||(repeats(task)?task.blocks.at(-1).id:null);
  }else{
    if(source)Object.assign(task,calendarBlockDurationChange(task,source.blockId,source.occurrence,source.minutes-minutes));
    const block=addTaskBlock(task,date,timeValue(start),minutes);
    if(repeats(task))block.taskDay=source?.taskDay||plan.taskDay;
    blockId=block.id;
  }
  const undo=capture();
  state.calendarOpenings=withoutOpening;
  if(!persist()){undo?.(state);state.calendarOpenings=previousOpenings;return;}
  finishCalendarEdit();
  const restore=latest=>{
    if(!undo?.(latest))return false;
    if(opening.end>Date.now()&&!latest.calendarOpenings.some(item=>item.id===opening.id))latest.calendarOpenings.push(opening);
    return true;
  };
  restore.previewSchedule=undo?.previewSchedule;
  withUndoDetails(restore,undo?.details);
  confirmChange(source?`Moved ${minutesLabel(minutes)} of ${task.text} from tomorrow.`:`Scheduled ${task.text} in the opening.`,
    restore,`Used opening for ${task.text}`,{taskId:task.id,blockId,date});
}
for(const selector of ['#garden-opening-review','#calendar-opening-review']){
  const button=$(selector);
  button.onclick=()=>openPanel('schedule-opening',button);
}

function saveCalendarSkip(record,collection,day,skip=true){
  const event=collection==='calendarEvents';
  const single=(event&&!record.manual)||!repeats(record);
  const field=single?(event?'skippedOccurrence':'skipped'):'excludedDays';
  const previous=record[field],previousOpenings=state.calendarOpenings;
  const opening=event?canceledEventOpening(record,day):null;
  const mark=(latest,skip)=>{
    const current=latest[collection].find(item=>item.id===record.id);
    if(!current||!event&&single&&(current.done||repeats(current)))return false;
    if(!event&&skip&&(focusTimerUsesTask(current.id,latest.timer)||
      latest.courseSessions.some(item=>item.timer.courseContext.taskId===current.id)))return false;
    const excluded=single?current[field]===true:Boolean(current.excludedDays?.includes(day));
    if(excluded===skip)return false;
    if(single){
      if(skip)current[field]=true;
      else delete current[field];
    }else current.excludedDays=skip?[...(current.excludedDays||[]),day]:current.excludedDays.filter(date=>date!==day);
    return true;
  };
  const occurrence=event&&calendarEventOccurrences([record],new Date(day+'T12:00:00')).find(item=>eventOccurrenceDay(item)===day);
  const slot=!event&&calendarTaskBlock(record,null,day);
  const scheduled=occurrence?undoEventTime(occurrence):slot?calendarBlockTimeLabel({},slot):single&&!event?'Open task':undoDate(day);
  const skipped=single?(event?'Event skipped':'Task skipped'):'Occurrence skipped';
  const undo=withUndoDetails(latest=>mark(latest,!skip),[{title:event?record.title:record.text,
    before:skip?scheduled:skipped,after:skip?skipped:scheduled}]);
  undo.redo=latest=>mark(latest,skip);
  if(!undo.redo(state)){state.calendarOpenings=previousOpenings;return null;}
  if(!persist()){
    if(previous===undefined)delete record[field];
    else record[field]=previous;
    state.calendarOpenings=previousOpenings;
    return null;
  }
  refreshTasks();
  return openingUndo(undo,opening);
}
function closeTaskMenu(restore=true){
  if(taskMenu.hidden)return;
  taskMenu.hidden=true;
  if(menuAnchor?.classList.contains('task-more'))menuAnchor.setAttribute('aria-expanded','false');
  if(restore&&menuAnchor?.isConnected)menuAnchor.focus({preventScroll:true});
  menuTaskId=null;
  menuAnchor=null;
  wake();
}

function deleteTask(id,restoreFocus){
  const index=state.tasks.findIndex(task=>task.id===id);
  if(index<0)return;
  const task=state.tasks[index],undo=restoreDeletedTask(task,index),before=state.activeTask,previous=state.tasks;
  state.tasks=state.tasks.filter(task=>task.id!==id);
  if(state.activeTask===id)state.activeTask=null;
  if(!persist()){state.tasks=previous;state.activeTask=before;return;}
  refreshTasks();
  if(!restoreFocus?.()){
    const focus=state.focusMode?currentTaskButton:inSchedule()?$('#planner-heading'):taskSidebar.hidden?taskToggle:$('#sidebar-add-task');
    focus.focus({preventScroll:true});
  }
  confirmChange('Task deleted.',restoreActiveTask(undo,before,state.activeTask),`Deleted ${task.text}`);
}
let nextCompletionRipple=false;
function animateTaskCompletion(anchor){
  if(motionPreference.matches||!anchor?.getClientRects().length)return;
  const row=anchor.closest('.planner-task,.task-card,.focus-queue-row,.daily-ritual');
  const ripple=nextCompletionRipple;
  nextCompletionRipple=!nextCompletionRipple;
  const target=ripple
    ?row?.querySelector('.planner-check,.task-check,.finish-task-icon,.ritual-check')
    :row?.querySelector('.planner-task-title,.task-open,[data-focus-task],.ritual-open');
  const rect=(target||anchor).getBoundingClientRect();
  const width=Math.min(rect.width,innerWidth-rect.left,190);
  if(width<=0||rect.bottom<0||rect.bottom>innerHeight)return;
  const effect=document.createElement('span');
  effect.className=ripple?'task-completion-ripple':'task-completion-ink';
  effect.setAttribute('aria-hidden','true');
  effect.style.left=`${ripple?rect.left+rect.width/2:rect.left}px`;
  effect.style.top=`${ripple?rect.top+rect.height/2:rect.bottom}px`;
  if(!ripple)effect.style.width=`${width}px`;
  app.append(effect);
  effect.addEventListener('animationend',()=>effect.remove(),{once:true});
  setTimeout(()=>effect.remove(),760);
}
function trackPrerequisiteCompletion(task,done,complete){
  const waiting=task&&done?dependentsWaitingOnlyOn(state.tasks,task.id):[];
  const undo=complete();
  if(undo&&waiting.length){
    const activity=state.taskActivity.findLast(item=>item.taskId===task.id);
    if(activity)pendingPrerequisiteUnlocks.push({activity,taskIds:waiting.map(item=>item.id)});
  }
  return undo;
}
function recordGardenTaskCompletion(task,done,day,now,bookedTime){
  return trackPrerequisiteCompletion(task,done,()=>recordTaskCompletion(state,task,done,day,now,bookedTime));
}
function markTask(task,done,day=new Date(),anchor,creditTime=true){
  const before=state.activeTask,now=Date.now();
  let bookedTime;
  if(done&&creditTime&&!focusTimerUsesTask(task.id)&&
      !state.courseSessions.some(item=>focusTimerUsesTask(task.id,item.timer))){
    const source=anchor?.closest('.calendar-block,[data-open-time]')||
      (activePanel==='calendar-block'&&lastAnchor?.dataset.task===task.id?lastAnchor:null);
    const selected=source&&{occurrence:source.dataset.occurrence,blockId:source.dataset.block};
    const booking=taskCheckoffBooking(task,dayKey(day),now,selected);
    if(booking&&!focusTotals().get(calendarFocusKey(task.id,booking.occurrence,booking.blockId))){
      const startOfToday=+shiftDay(new Date(now),0);
      const timedBeforeBooking=booking.from>now&&replaySessions(state.history.filter(item=>item.finishedAt>=startOfToday))
        .some(session=>!session.calendarBlock&&session.segments.some(segment=>!segment.booking&&segment.end>startOfToday&&
          segment.end>segment.at&&(segment.taskId===task.id||segment.pairedTask?.id===task.id)));
      if(!timedBeforeBooking){
        const slot=calendarTaskBlock(task,booking.blockId,booking.occurrence);
        bookedTime={...booking,focusDuration:Math.min(booking.to-booking.from,calendarFocusBudget(slot.minutes*60000,slot.rhythm))};
      }
    }
  }
  const undo=recordGardenTaskCompletion(task,done,day,now,bookedTime);
  withUndoDetails(undo,[{title:`${task.text} · ${undoDate(dayKey(day))}`,before:done?'Incomplete':'Complete',after:done?'Complete':'Incomplete'}]);
  if(done&&undo)animateTaskCompletion(anchor);
  if(done&&state.activeTask===task.id&&taskStatus(task)==='done')state.activeTask=null;
  const restore=restoreActiveTask(undo,before,state.activeTask);
  if(bookedTime&&restore)restore.checkoffId=taskCompletionId(task,day);
  return restore;
}

function finishOnePairedTask(id,button){
  checkCompletion();
  const now=Date.now(),prior=state.timer,last=prior.replay?.at(-1),pair=last?.pairedTask;
  const task=state.tasks.find(item=>item.id===id);
  if(!pair||!task)return;
  const timer={...prior};
  if(!finishPairedFocusTask(timer,task,now))return;
  const pairedDay=pair.id===id&&(pair.taskDay||calendarTaskBlock(task,pair.blockId,pair.occurrence)?.taskDay||pair.occurrence);
  const day=pairedDay?new Date(pairedDay+'T12:00:00'):finishTaskOccurrence(task,new Date(now),prior);
  if((repeats(task)&&!taskOccursOn(task,day))||taskStatus(task,day)==='done'){
    confirmChange('This task occurrence is no longer open.');
    return;
  }
  const {activeTask,activeTaskDay}=state;
  const solo=timer.replay.at(-1);
  const undo=recordGardenTaskCompletion(task,true,day,now);
  withUndoDetails(undo,[{title:`${task.text} · ${undoDate(dayKey(day))}`,before:'Incomplete',after:'Complete'}]);
  Object.assign(state,{timer,activeTask:solo.taskId,activeTaskDay:dayKey(new Date(now))});
  if(!persist()){
    Object.assign(state,{timer:prior,activeTask,activeTaskDay});
    undo(state);
    return;
  }
  animateTaskCompletion(button);
  refreshTasks();wake();
  currentTaskButton.focus({preventScroll:true});
  const timing=timer.status==='paused'?`Timer stays paused for ${solo.title}.`:`Timer continues for ${solo.title}.`;
  confirmChange(`Finished ${task.text}. ${timing}`,undo,`Completed ${task.text}`);
}

function finishTaskFromDetails(button){
  const task=state.tasks.find(item=>item.id===button.dataset.finishTask);
  const day=new Date(button.dataset.completionDay+'T12:00:00');
  if(!task||task.skipped||taskDroppedOn(task,dayKey(day))||repeats(task)&&!taskOccursOn(task,day))return;
  const done=button.dataset.done!=='true';
  if((taskStatus(task,day)==='done')===done){
    if(activePanel==='focus-task')refreshPanel();
    else updateTaskCompletionButton();
    return;
  }
  const row=button.closest('[data-queue-id]');
  const nextIds=[row?.nextElementSibling?.dataset.queueId,row?.previousElementSibling?.dataset.queueId].filter(Boolean);
  const undo=markTask(task,done,day,button);
  const replay=state.timer.replay;
  const paired=replay?.at(-1)?.pairedTask;
  if(done&&paired?.id===task.id&&(!repeats(task)||
      (calendarTaskBlock(task,paired.blockId,paired.occurrence)?.taskDay||paired.occurrence)===dayKey(day))){
    setPairedFocusTask(state.timer,null,Date.now());
  }
  if(!persist()){state.timer.replay=replay;undo?.(state);refreshTasks();return;}
  refreshTasks();
  if(activePanel==='focus-task'){
    refreshPanel();
    const next=nextIds.map(id=>root.querySelector(`[data-queue-id="${CSS.escape(id)}"] [data-finish-task]`)).find(Boolean);
    (next||root.querySelector('[data-focus-plan-view][aria-pressed="true"]'))?.focus();
  }else updateTaskCompletionButton();
  confirmChange(done?'Task completed.':'Task reopened.',undo,`${done?'Completed':'Reopened'} ${task.text}`);
}

function promptFinishTask(){
  checkCompletion();
  const task=focusedTask();
  const occurrence=task&&finishTaskOccurrence(task,new Date());
  if(!task||taskStatus(task,occurrence)==='done')return {text:'There’s no current task to complete.'};
  const options={startWithoutTask:false,day:dayKey(occurrence),fromPrompt:true,sessionId:currentHandoffSession(task.id)};
  return {
    text:`Complete ${task.text}?${state.timer.sequence?' This also ends the current routine.':''}`,
    stoppingPoint:{title:task.text},
    choices:[
      {label:'Take a break',run:(_output,location)=>completeCurrentTask(task.id,'break',{...options,location})},
      {label:'Start next task',run:(_output,location)=>completeCurrentTask(task.id,'focus',{...options,location})}
    ]
  };
}
function completeCurrentTask(taskId,mode,{startWithoutTask=true,day,fromPrompt=false,location,sessionId}={}){
  checkCompletion();
  const task=focusedTask();
  if(!task||task.id!==taskId)return 'The current task changed.';
  const now=Date.now();
  const priorTimer=state.timer, priorSelection=state.activeTask, priorHistoryLength=state.history.length,priorNotice=state.timerFinishNotice;
  const today=new Date(now);
  const wasBundle=activeBundleStatus(today);
  const minutes=priorTimer.taskPlan?.taskId===task.id?priorTimer.taskPlan.totalMs/60000:taskFocusMinutes(task,now);
  const occurrence=finishTaskOccurrence(task,today,priorTimer);
  if(day&&day!==dayKey(occurrence))return 'The task occurrence changed. Open the completion prompt again.';
  if(priorTimer.mode==='focus'&&priorTimer.id&&sessionId!==priorTimer.id){
    return 'The focus session changed. Open the completion prompt again.';
  }
  const restoreHandoff=stageStoppingPoint({task,location,sessionId});
  const undo=taskStatus(task,occurrence)!=='done'?recordGardenTaskCompletion(task,true,occurrence,now):null;
  const previousOpenings=state.calendarOpenings, released=undo&&earlyStudySlot(task,priorTimer,now);
  const opening=released&&noteCalendarOpening(task.text,+released.start,+released.end,task.id);
  if(priorTimer.mode==='focus'){
    const session=record(state,'completed',now,{early:true});
    if(session&&released)session.finishedTaskEarly=true;
    offerSessionOutput(session);
  }
  state.activeTask=null;
  if(mode==='break')taskFinishBreak(state,minutes);else reset(state,'focus');
  const active=activeBundleStatus(today);
  const finishedBundle=wasBundle?.next?.id===task.id&&!wasBundle.run.paused&&!active?.next;
  const next=finishedBundle?undefined:focusedTask();
  if(next&&state.timer.mode==='focus')startTaskTiming(state,next.id,taskFocusMinutes(next,now));
  const unlockedNow=new Set(pendingPrerequisiteUnlocks.flatMap(item=>item.taskIds));
  const chooseUnlocked=!fromPrompt&&mode==='focus'&&unlockedNow.size&&gardenFocusQueue(today).some(item=>unlockedNow.has(item.id));
  if(!chooseUnlocked&&(next||state.timer.mode==='break'||startWithoutTask&&!finishedBundle&&(!active?.next||active.run.paused)))toggleFocusTimer(next,now);
  if(!persist()){
    undo?.(state);
    state.timer=priorTimer;state.activeTask=priorSelection;state.history.length=priorHistoryLength;state.timerFinishNotice=priorNotice;
    state.calendarOpenings=previousOpenings;
    restoreHandoff?.();
    return 'Could not save the task completion on this device.';
  }
  if(undo)animateTaskCompletion(finishTaskButton);
  resumeTaskId=null;
  if(activePanel==='finish-task')closePanel(false);
  refreshTasks();wake();
  if(workspace==='focus')timerButton.focus({preventScroll:true});
  const activity=chooseUnlocked?'Choose what to start next.':state.timer.mode==='break'?'Break started.':state.timer.status==='running'?'Focus started.':
    activeBundleStatus()?.next?'Bundle is waiting on the next task.':finishedBundle?'Bundle complete.':'No ready tasks left.';
  const message=`Task finished. ${activity}${next&&!chooseUnlocked?` Up next: ${next.text}.`:''}${opening?' Review opening is available.':''}`;
  const restore=openingUndo(undo,opening);
  if(fromPrompt)rememberPromptEdit(message,`completing ${task.text}`,restore);
  else confirmChange(message,restore,`Completed ${task.text}`);
  return message;
}

taskMenu.addEventListener('click',async event=>{
  const action=event.target.closest('[data-task-action]')?.dataset.taskAction;
  const task=state.tasks.find(item=>item.id===menuTaskId);
  if(action==='skip-date'&&menuAnchor){const anchor=menuAnchor;closeTaskMenu(false);skipCalendarDate(task,anchor);return;}
  if(!action||!task)return;
  if(action==='skip-task'||action==='restore-skipped'){
    closeTaskMenu(false);
    setTaskSkipped(task.id,task.date||dayKey(),action==='skip-task');
    return;
  }
  if(action==='copy-title'){
    closeTaskMenu();
    let message;
    try{await navigator.clipboard.writeText(task.text);message='Task title copied.';}
    catch{message='Could not copy the task title.';}
    toast(message);announce(message);
    return;
  }
  const anchor=menuAnchor;
  const blockSurface=anchor.closest('#mini-calendar')||calendarPanel;
  closeTaskMenu(false);
  if(action==='block-focus'){openCalendarBlock(anchor);return;}
  if(action==='show-calendar'){
    const destination=taskCalendarDestination(task,anchor);
    if(destination)showScheduledBlock(destination);
    return;
  }
  if(action==='edit'){openTaskEditor(task.id,anchor);return;}
  if(action==='color'){taskColorMenuId=task.id;openPanel('task-color',anchor);return;}
  if(action==='plan-deadline'){openDeadlinePlanner(task.id,anchor);return;}
  if(action==='schedule'||action==='edit-block'){openBlockEditor(task.id,anchor,action==='edit-block'?anchor.dataset.block:null);return;}
  if(action==='delete'){deleteTask(task.id);return;}
  if(action==='duplicate'){
    duplicateTaskId=task.id;openPanel('duplicate-task',anchor);$('#duplicate-task-title')?.select();return;
  }
  if(action==='priority'){
    task.priorityLevel=taskPriority(task)===4?1:4;
    task.priority=task.priorityLevel!==4;
  }
  if(action==='focus'){
    if(waitingOn(task).length){announce('Finish the prerequisites before focusing on this task.');return;}
    if(state.activeTask===task.id){
      state.activeTask=null;
      if(state.timer.taskPlan&&!state.timer.id)reset(state,'focus');
    }else if(!requestTaskSelection(task,anchor))return;
  }
  let undo,message;
  if(action==='complete'){
    const day=taskOccurrence(anchor);
    const done=taskStatus(task,day)!=='done';
    undo=markTask(task,done,day,anchor);
    message=done?'Task completed.':'Task reopened.';
  }
  if(action==='unschedule'||action==='remove-block'){
    if(action==='unschedule'&&changesPinnedSchedule(task,{...task,time:''})){
      toast('Unpin the block in Calendar before removing its scheduled time.');return;
    }
    const scheduleUndo=captureTaskChange(task,['time','blocks','occurrenceTimes']);
    if(action==='unschedule'){task.time='';task.occurrenceTimes={};}
    else task.blocks=task.blocks.filter(block=>block.id!==anchor.dataset.block);
    undo=scheduleUndo();message=action==='unschedule'?'Task unscheduled.':'Block deleted.';
  }
  if(!persist()&&undo){undo(state);refreshTasks();return;}
  refreshTasks();
  const block=blockSurface.querySelector(`[data-task="${CSS.escape(task.id)}"]`);
  const next=anchor.classList.contains('calendar-block')?block||$(blockSurface===miniCalendar?'#sidebar-calendar':'#close-calendar'):taskButton(task.id);
  (next||(inSchedule()?$('#planner-heading'):taskToggle)).focus({preventScroll:true});
  if(message)confirmChange(message,undo,`${message} ${task.text}`);
});

taskMenu.addEventListener('keydown',event=>{
  const items=[...taskMenu.querySelectorAll('button')];
  const index=items.indexOf(document.activeElement);
  if(event.key==='Tab'){event.preventDefault();closeTaskMenu();return;}
  const next={ArrowDown:(index+1)%items.length,ArrowUp:(index+items.length-1)%items.length,Home:0,End:items.length-1}[event.key];
  if(next===undefined)return;
  event.preventDefault();items[next].focus();
});

for(const surface of [taskSidebar,calendarPanel]){
  surface.addEventListener('contextmenu',event=>{
    const calendarItem=event.target.closest('[data-calendar-event][data-event-day]');
    if(calendarItem){
      const item=state.calendarEvents.find(e=>e.id===calendarItem.dataset.calendarEvent);
      if(item&&(item.manual||item.source)){
        event.preventDefault();closeTaskMenu(false);menuAnchor=calendarItem;
        const keyboard=event.clientX===0&&event.clientY===0;
        showTaskMenu([['skip-date',item.manual&&!repeats(item)?'Skip event':'Skip this date']],calendarItem,keyboard?undefined:event.clientX,keyboard?undefined:event.clientY);
      }
      return;
    }
    const card=event.target.closest('[data-task]');
    if(!card){
      const column=surface===calendarPanel&&canUseCalendarCursor()&&!event.target.closest('button')&&
        event.target.closest('#calendar-scroll .calendar-day[data-date]');
      if(column&&rawCalendarPointerMinute(event,column)<1440){
        event.preventDefault();
        openDayCanvasGap(column.dataset.date,calendarPointerMinute(event,column));
      }
      return;
    }
    event.preventDefault();
    const anchor=card.querySelector('.task-more')||card;
    const keyboard=event.clientX===0&&event.clientY===0;
    openTaskMenu(card.dataset.task,anchor,keyboard?undefined:event.clientX,keyboard?undefined:event.clientY);
  });
  surface.addEventListener('dragstart',event=>{
    const card=event.target.closest('[data-task][draggable]');
    if(!card||!event.dataTransfer)return;
    if(card.hasAttribute('data-study-pinned')||card.hasAttribute('data-next-day-block')){event.preventDefault();return;}
    closeTaskMenu(false);
    event.dataTransfer.setData(calendarDragType,JSON.stringify({task:card.dataset.task,move:card.classList.contains('calendar-block'),block:card.dataset.block||null,occurrence:card.dataset.occurrence}));
    event.dataTransfer.effectAllowed='move';
    const day=card.closest('.calendar-day');
    dragOffset=day?day.dataset.span?(event.clientY-card.getBoundingClientRect().top)*Number(day.dataset.span)/day.offsetHeight:
      rawCalendarPointerMinute(event,day)-Number(card.style.getPropertyValue('--start')):0;
    card.classList.add('task-dragging');
  });
}

function clearDropTarget(){
  $('.calendar-drop-target')?.classList.remove('calendar-drop-target');
}

function dropMinute(event,column){
  const bounds=column.getBoundingClientRect();
  const span=Number(column.dataset.span||1440);
  const offset=(column.dataset.span?(event.clientY-bounds.top)/bounds.height*span:rawCalendarPointerMinute(event,column))-dragOffset;
  return Math.min(span-15,Math.max(0,Math.floor(offset/15)*15));
}

function calendarDropColumn(event){
  const column=event.target.closest('.calendar-day');
  if(!column?.classList.contains('mini-calendar-day'))return column;
  return [...column.parentElement.querySelectorAll('.mini-calendar-day')].find(day=>{
    const {top,bottom}=day.getBoundingClientRect();
    return event.clientY>=top&&event.clientY<bottom;
  });
}
function onCalendarDragOver(event){
  if(workspace==='calendar'&&scheduleLayer==='actual')return;
  const column=calendarDropColumn(event);
  if(!column||!event.dataTransfer?.types.includes(calendarDragType)||isDayCanvas()&&rawCalendarPointerMinute(event,column)>=1440){clearDropTarget();return;}
  event.preventDefault();
  event.dataTransfer.dropEffect='move';
  if(!column.classList.contains('calendar-drop-target'))clearDropTarget();
  column.classList.add('calendar-drop-target');
  column.style.setProperty('--drop-minute',dropMinute(event,column));
}
function onCalendarDragLeave(event){
  const column=event.target.closest('.calendar-day');
  if(column&&!column.contains(event.relatedTarget))clearDropTarget();
}
document.addEventListener('dragend',()=>{dragOffset=0;clearDropTarget();$('.task-dragging')?.classList.remove('task-dragging');});
let pendingDrop;
function moveReasonField(value=''){
  return `<label class="event-field calendar-move-reason">Move reason (optional)
    <input type="text" name="moveReason" list="calendar-move-reasons" maxlength="${moveReasonLimit}" value="${escape(value)}"
      placeholder="Choose or type a reason" autocomplete="off"></label>`;
}
function dropPlacement(task,drag,date,start,scope){
  const slot=drag.move||drag.block?calendarTaskBlock(task,drag.block,drag.occurrence):null;
  if((drag.block||drag.move)&&(!slot||slot.pinned))return null;
  const replacing=drag.move||drag.block?{taskId:task.id,blockId:drag.block||null,occurrence:drag.occurrence}:null;
  return {date,start,minutes:slot?.minutes||task.estimate||60,replacing,seriesMove:scope==='series'};
}
function scheduleDropMarkup(){
  const {drag,date,start,scope}=pendingDrop;
  const task=state.tasks.find(item=>item.id===drag.task);
  const placement=task&&dropPlacement(task,drag,date,start,scope);
  const preview=placement&&schedulePreview(placement,task);
  const heading=header('CALENDAR',scope==='series'?'Review series move':placement?.replacing?'Review this move':'Review this block');
  if(!preview)return `${heading}<p>This task or block is unavailable.</p>`;
  pendingDrop.overlaps=preview.overlaps;
  pendingDrop.displacement=displacementKey(preview.displaced);
  pendingDrop.comparison=JSON.stringify(preview.comparison);
  pendingDrop.minutes=placement.minutes;
  return `${heading}<p><strong>${escape(task.text)}</strong><br>${shortScheduleDate(date)} · ${timeLabel(start)} · ${minutesLabel(placement.minutes)}</p>
    ${moveDayMarkup(preview.comparison)}
    <div class="schedule-preview">${preview.markup}</div>
    <form id="schedule-drop-form">${placement.replacing?moveReasonField(pendingDrop.reason):''}
      <div class="panel-actions"><button type="button" class="text-button close-panel">Cancel</button>
      <button type="submit" class="panel-primary">${scope==='series'?'Move series':preview.overlaps.length?'Save with overlap':placement.replacing?'Move block':'Schedule block'}</button></div></form>`;
}
function saveScheduleDrop(form){
  const {drag,date,start,minutes,overlaps,displacement,comparison,scope}=pendingDrop;
  const reason=form.elements.moveReason?.value;
  pendingDrop.reason=reason;
  const task=state.tasks.find(item=>item.id===drag.task);
  const placement=task&&dropPlacement(task,drag,date,start,scope);
  const preview=placement&&schedulePreview(placement,task);
  if(!preview||placement.minutes!==minutes||JSON.stringify(preview.overlaps)!==JSON.stringify(overlaps)||
    displacementKey(preview.displaced)!==displacement||JSON.stringify(preview.comparison)!==comparison){
    refreshPanel();announce('The schedule changed. Review the updated placement.');return;
  }
  commitCalendarDrop(task,drag,date,start,scope,reason);
}
function onCalendarDrop(event){
  if(workspace==='calendar'&&scheduleLayer==='actual')return;
  const column=calendarDropColumn(event);
  if(!column||!event.dataTransfer?.types.includes(calendarDragType))return;
  event.preventDefault();clearDropTarget();
  if(isDayCanvas()&&rawCalendarPointerMinute(event,column)>=1440)return;
  $('.task-dragging')?.classList.remove('task-dragging');
  let drag;
  try{drag=JSON.parse(event.dataTransfer.getData(calendarDragType));}catch{return;}
  if(!drag)return;
  const task=state.tasks.find(item=>item.id===drag.task);
  if(!task)return;
  const weekday=new Date(`${column.dataset.date}T00:00:00`).getDay();
  if(drag.move&&!drag.block&&taskScheduleOn(task,drag.occurrence).repeat==='weekdays'&&(weekday===0||weekday===6)){
    toast('This task repeats on weekdays. Choose a weekday.');return;
  }
  const minute=Number(column.dataset.from||0)+dropMinute(event,column);
  const date=column.dataset.date;
  dragOffset=0;
  const placement=dropPlacement(task,drag,date,minute);
  const preview=placement&&schedulePreview(placement,task);
  if(!preview)return;
  if(placement.replacing||date===dayKey()||preview.overlaps.length||preview.displaced.length||deadlineBookingWarning(task,date,minute,placement.minutes)){
    pendingDrop={drag,date,start:minute};
    openPanel('schedule-drop',column.closest('#mini-calendar')?$('#sidebar-calendar'):calendarScroll);
    return;
  }
  commitCalendarDrop(task,drag,date,minute);
}
function rescheduleTaskOccurrence(task,original,date,minute,minutes){
  moveTimedTaskBlock(task,original,null,date,[{to:minute,minutes}]);
  if(date===original||!repeats(task)){
    task.occurrenceMinutes={...task.occurrenceMinutes,[original]:minutes};
    return null;
  }
  return task.blocks.at(-1).id;
}
function commitCalendarDrop(task,drag,date,minute,scope,reason){
  if(drag.move&&(calendarTaskBlock(task,drag.block,drag.occurrence)?.pinned||
    scope==='series'&&changesPinnedSchedule(task,{...task,date,time:timeValue(minute),seriesSchedules:[]}))){
    toast('Use Edit block in Calendar to move a pinned block.');return;
  }
  const recurringSlot=drag.move&&!drag.block&&repeats(task)&&calendarTaskBlock(task,null,drag.occurrence);
  if(recurringSlot&&!scope){
    chooseCalendarEditScope(drag.occurrence,choice=>{
      const current=state.tasks.find(item=>item.id===task.id);
      if(!current)return;
      if(choice==='following')openFollowingTask(current,calendarScroll,drag.occurrence,{date,time:timeValue(minute),reason});
      else if(choice==='series'&&activePanel==='schedule-drop'){
        pendingDrop.scope='series';
        refreshPanel();
        $('#panel-title')?.focus({preventScroll:true});
      }else commitCalendarDrop(current,drag,date,minute,choice,reason);
    },task);
    return;
  }
  if(scope&&!recurringSlot){toast('This occurrence changed. Reopen it before moving.');return;}
  const finishUndo=captureTaskChange(task,scope==='occurrence'?['blocks','occurrenceTimes','occurrenceMinutes']:
    drag.block||!drag.move?['blocks']:['date','time','occurrenceTimes','occurrenceMinutes','seriesSchedules']);
  const before=state.activeTask;
  const wasTentative=drag.move&&!drag.block&&task.tentativeOccurrences?.includes(drag.occurrence);
  let blockId=drag.block;
  if(scope==='occurrence'){
    blockId=rescheduleTaskOccurrence(task,drag.occurrence,date,minute,recurringSlot.minutes);
  }else if(drag.block){
    const block=task.blocks?.find(item=>item.id===drag.block);
    if(!block)return;
    block.date=date;
    block.time=timeValue(minute);
  }else if(drag.move){
    if(scope!=='series'&&drag.occurrence===date&&task.occurrenceTimes?.[date]){
      task.occurrenceTimes={...task.occurrenceTimes,[date]:timeValue(minute)};
    }else{
      if(wasTentative)setTentativeTaskBooking(task,null,drag.occurrence,false);
      scheduleTask(task,date,minute);
      if(wasTentative)setTentativeTaskBooking(task,null,date,true);
      if(!repeats(task)&&date!==drag.occurrence&&task.occurrenceMinutes?.[drag.occurrence]){
        task.occurrenceMinutes={...task.occurrenceMinutes,[date]:task.occurrenceMinutes[drag.occurrence]};
        delete task.occurrenceMinutes[drag.occurrence];
      }
      if(scope==='series'&&task.seriesSchedules?.length)task.seriesSchedules=[];
      if(scope!=='series')task.occurrenceTimes={};
    }
  }
  else blockId=addTaskBlock(task,date,timeValue(minute)).id;
  if(state.activeTask===task.id&&taskStatus(task)!=='todo')state.activeTask=null;
  const undo=restoreActiveTask(finishUndo(),before,state.activeTask);
  if(!persist(reason)){undo?.(state);return;}
  if(activePanel==='schedule-drop')closePanel();
  refreshTasks();
  confirmChange(`Task scheduled for ${timeLabel(minute)}.`,undo,
    `${drag.move||drag.block?'Moved':'Scheduled'} ${task.text} for ${shortScheduleDate(date)} at ${timeLabel(minute)}`,{taskId:task.id,blockId,date});
}
for(const calendar of [calendarPanel,miniCalendar]){
  calendar.addEventListener('dragover',onCalendarDragOver);
  calendar.addEventListener('dragleave',onCalendarDragLeave);
  calendar.addEventListener('drop',onCalendarDrop);
}
function openCalendarBlock(block){
  if(block.dataset.calendarEvent){
    const event=state.calendarEvents.find(item=>item.id===block.dataset.calendarEvent);
    const day=block.dataset.eventDay||(event&&eventOccurrenceDay(event));
    const occurrence=eventAtOccurrence(event,day);
    if(occurrence&&!occurrence.day&&occurrence.start<=Date.now()){
      openEventAttendance(block,event.id,day);return;
    }
    if(event?.manual)openCalendarEvent(block);else openPanel('imported-event',block);
    return;
  }
  openPanel('calendar-block',block);
  updateBlockPreview(Date.now());
  visiblePanel()?.querySelector('#start-block-focus:not([hidden],:disabled), #late-block-start:not([hidden]) [data-start-late-block]:not(:disabled)')?.focus({preventScroll:true});
}
function calendarDraft(){
  const date=planner.calendarVisible()?leadingPlannerDay():planner.calendarAnchor();
  const now=new Date(), key=dayKey(date);
  const minute=key===dayKey(now)?Math.min(23*60+45,Math.ceil((now.getHours()*60+now.getMinutes())/15)*15):9*60;
  return {date:key,time:timeValue(minute)};
}

function taskHasFutureBooking(task,now){
  const primary=task.date&&calendarTaskBlock(task,null,task.date);
  return primary&&primary.end>now||task.blocks?.some(block=>calendarTaskBlock(task,block.id,block.date)?.end>now);
}

function unbatchedAllDayTasks(tasks,date,showCompleted){
  const parents=tasks.filter(task=>task.batchTaskIds?.length);
  const members=new Set(calendarBlocks(parents,date).flatMap(({task})=>task.batchTaskIds));
  return calendarAllDayTasks(tasks,date,showCompleted).filter(task=>!members.has(task.id));
}

function reservedBatchTasks(tasks,now){
  const active=state.timer.block?.taskId||state.timer.taskSnapshot?.id;
  return new Set(tasks.flatMap(task=>task.batchTaskIds?.length&&!task.done&&!task.skipped&&!task.batchClosedChecklist&&
    !state.projects.some(project=>project.id===task.projectId&&project.archived)&&
    (state.timer.id&&active===task.id||taskHasFutureBooking(task,now))?task.batchTaskIds:[]));
}

function runningBatchId(){
  return timedTaskBatch(state)?.id;
}

function endRunningBatch(id){
  checkCompletion();
  if(runningBatchId()!==id){closePanel();return;}
  const {timer,timerFinishNotice}=state,historyLength=state.history.length;
  const session=record(state,'completed',Date.now(),{early:true});
  reset(state,'focus');
  offerBatchRebooking(session,id);
  if(!persist()){
    Object.assign(state,{timer,timerFinishNotice});
    state.history.length=historyLength;
    return;
  }
  closePanel(false);refreshTasks();wake();
  const rebook=$('#rebook-finished-batch');
  if(rebook.hidden){timerButton.focus({preventScroll:true});toast('Batch ended.');}
  else rebook.focus({preventScroll:true});
}

function offerBatchRebooking(session,batchId){
  if(!session||!batchId||!batchCanRebook(state.tasks.find(task=>task.id===batchId)))return false;
  state.timerFinishNotice={id:session.id,batchId,title:'Batch ended',message:'Choose which unchecked tasks to book again.'};
  return true;
}

function batchCanRebook(batch){
  return Boolean(batch?.batchTaskIds?.length&&!batch.batchClosedChecklist&&!batch.skipped&&runningBatchId()!==batch.id&&
    taskBatchEntries(batch).some(({task})=>task&&!task.done));
}

function taskBatchCandidates(now=new Date(),source){
  const tasks=gardenTasks(),reserved=reservedBatchTasks(tasks.filter(task=>task!==source),now),byId=taskIndex();
  const available=task=>!task.done&&isTaskBatchMember(task,now)&&!reserved.has(task.id)&&
    !taskHasFutureBooking(task,now)&&!focusTaskHolds(task,dayKey(now),byId,+now).length;
  if(source){
    const visible=new Set(tasks.map(task=>task.id));
    return source.batchTaskIds.map(id=>byId.get(id)).filter(task=>task&&visible.has(task.id)&&available(task));
  }
  return tasks.filter(available).sort((a,b)=>(a.estimate||10)-(b.estimate||10)||a.text.localeCompare(b.text));
}

function openBatchRebook(id,anchor){
  const batch=state.tasks.find(task=>task.id===id);
  if(!batchCanRebook(batch))return false;
  openPanel('task-batch',anchor);
  return activePanel==='task-batch';
}

function taskBatchMarkup(){
  const sourceId=lastAnchor?.dataset.rebookBatch||(lastAnchor?.id==='rebook-finished-batch'?state.timerFinishNotice?.batchId:null);
  const source=sourceId&&state.tasks.find(task=>task.id===sourceId);
  const {date,time}=calendarDraft(),tasks=taskBatchCandidates(new Date(),source),minimum=source?1:2;
  return `${header('CALENDAR',source?'Rebook unchecked tasks':'Batch tasks')}
    ${source?`<p>Choose what to carry forward from <strong>${escape(source.text)}</strong>. The original block keeps its checklist. Tasks you leave unchecked stay open.</p>`:''}
    ${tasks.length<minimum?(source?'<p>No unchecked tasks are ready and unbooked.</p>':'<p>Add at least two open, unbooked tasks to create a batch.</p>'):`
    <form id="task-batch-form" class="task-batch-form" data-source-batch="${escape(source?.id||'')}">
      <label class="event-field">Block name<input name="title" maxlength="100" value="${escape(source?source.text:'Quick tasks')}"></label>
      <fieldset><legend>${source?'Choose tasks to carry forward':`Choose 2–${taskBatchLimit} tasks`}</legend>
        <label class="event-field">Find a task<input name="filter" type="search"></label>
        <div class="task-batch-options">${tasks.map(task=>`<label data-batch-option>
          <input type="checkbox" name="taskIds" value="${escape(task.id)}" data-minutes="${task.estimate||10}" ${source?'checked':''}>
          <span>${escape(task.text)}</span><small>${task.estimate?minutesLabel(task.estimate):'10 min suggested'}</small></label>`).join('')}</div>
        <p data-batch-total role="status">Choose tasks to estimate the block.</p>
      </fieldset>
      <div class="task-editor-grid">
        <label class="event-field">Date<input name="date" type="date" value="${date}" required></label>
        <label class="event-field">Start<input name="time" type="time" value="${time}" required></label>
      </div>
      <label class="event-field">Duration (min)<input name="minutes" type="number" min="1" max="1440" required></label>
      ${source?'<p class="panel-subtle" data-batch-slot role="status" hidden>No opening in the next seven days. Choose a date and start time.</p>':''}
      ${schedulePreviewRegion()}
      <p class="event-error" role="alert" hidden></p>
      <div class="panel-actions"><button class="panel-primary" type="submit" disabled>${source?'Rebook selected tasks':'Book batch'}</button></div>
    </form>`}`;
}

function updateTaskBatchForm(form,field){
  const {filter,date,time,minutes}=form.elements,query=filter.value.trim().toLowerCase();
  const options=[...form.querySelectorAll('[data-batch-option]')];
  const checked=options.map(row=>row.querySelector('input')).filter(box=>box.checked);
  if(field==='minutes')minutes.dataset.manual='true';
  const estimate=checked.reduce((sum,box)=>sum+Number(box.dataset.minutes),0);
  if(!minutes.dataset.manual)minutes.value=estimate?Math.min(1440,estimate):'';
  if(field==='date'||field==='time'){
    form.dataset.manualSlot='true';
    const slotStatus=form.querySelector('[data-batch-slot]');
    if(slotStatus)slotStatus.hidden=true;
  }
  if(form.dataset.sourceBatch&&minutes.valueAsNumber>0&&!form.dataset.manualSlot&&
    (!field||field==='taskIds'||field==='minutes')&&minutes.validity.valid){
    const now=new Date(),opening=findFollowUpOpening(minutes.valueAsNumber,now);
    date.value=opening?.date||'';
    time.value=opening?timeValue(opening.start):'';
    form.querySelector('[data-batch-slot]').hidden=Boolean(opening);
  }
  for(const row of options){
    const box=row.querySelector('input');
    box.disabled=!box.checked&&checked.length>=taskBatchLimit;
    row.hidden=!box.checked&&!row.textContent.toLowerCase().includes(query);
  }
  form.querySelector('[data-batch-total]').textContent=checked.length?
    `${checked.length} selected · ${minutesLabel(estimate)} estimated`:'Choose tasks to estimate the block.';
  const preview=checked.length>=(form.dataset.sourceBatch?1:2)&&date.value&&time.value&&minutes.value&&minutes.validity.valid?
    schedulePreview({date:date.value,start:timeMinutes(time.value),minutes:minutes.valueAsNumber,taskIds:checked.map(box=>box.value)}):null;
  const region=form.querySelector('[data-schedule-preview]');
  region.hidden=!preview;region.innerHTML=preview?.markup||'';
  form.querySelector('[type="submit"]').disabled=!preview;
  form.querySelector('[role="alert"]').hidden=true;
}

function saveTaskBatch(form){
  const fields=new FormData(form),date=fields.get('date'),time=fields.get('time'),minutes=Number(fields.get('minutes'));
  const ids=fields.getAll('taskIds'),now=new Date(),sourceId=form.dataset.sourceBatch;
  const source=sourceId&&state.tasks.find(task=>task.id===sourceId);
  const fail=message=>{const error=form.querySelector('[role="alert"]');error.textContent=message;error.hidden=false;};
  if(sourceId&&!batchCanRebook(source))return fail('This batch has changed. Reopen the original block to review its checklist.');
  const ready=new Set(taskBatchCandidates(now,source).map(task=>task.id));
  if(ids.length<(source?1:2)||ids.length>taskBatchLimit||ids.some(id=>!ready.has(id)))return fail('Choose tasks that are still open and unbooked.');
  const start=new Date(`${date}T${time}`);
  if(!Number.isFinite(+start)||dayKey(start)!==date||timeValue(start.getHours()*60+start.getMinutes())!==time||
    +start<Math.floor(+now/60000)*60000)return fail('Choose a valid start time from now onward.');
  const task=createTaskBatch({title:fields.get('title'),date,time,minutes,taskIds:ids,sourceBatch:source});
  if(!task)return fail('Choose a valid date, time, and duration.');
  const index=state.tasks.length;
  const closeSource=source&&captureTaskChange(source,['batchClosedChecklist']);
  if(source)source.batchClosedChecklist=taskBatchEntries(source).map(({id,task:item})=>({
    id,title:(item?.text||'Task unavailable').slice(0,500),done:item?.done===true,carried:ids.includes(id)
  }));
  state.tasks.push(task);
  const undoClose=closeSource&&closeSource(),undoAdd=captureAddedTask(task,index);
  if(!persist()){state.tasks.pop();undoClose?.(state);return fail('The batch could not be saved. Try again.');}
  closePanel();refreshTasks();
  let undo=undoAdd;
  if(undoClose){
    undo=withUndoDetails(latest=>{
      if(!undoClose(latest))return false;
      if(undoAdd(latest))return true;
      undoClose.redo(latest);return false;
    },undoAdd.details);
    undo.redo=latest=>{
      if(!undoClose.redo(latest))return false;
      if(undoAdd.redo(latest))return true;
      undoClose(latest);return false;
    };
    undo.previewSchedule=undo;
  }
  const count=`${ids.length} ${ids.length===1?'task':'tasks'}`;
  confirmChange(`${source?'Rebooked':'Booked'} ${count} in one Calendar block.`,undo,source?'Rebooked unchecked tasks':'Booked a task batch',{taskId:task.id,date});
}

function schedulingCutoff(){return timeMinutes(state.replanCutoff)||24*60;}
let selectedCanvasGap;
function openDayCanvasGap(day,minute,anchor=calendarScroll,protectedId=''){
  selectedCanvasGap={day,minute,protectedId};
  openPanel('day-canvas-gap',anchor);
}
function canvasGapOptions({day,minute}){
  const date=new Date(day+'T00:00:00'),now=new Date();
  const past=day<dayKey(now)||day===dayKey(now)&&minute<now.getHours()*60+now.getMinutes();
  const available=past?[]:agendaGaps(gardenTasks(),state.calendarEvents,state.availability,date,schedulingCutoff(),state.planningCooldown,minute);
  const gap=dayCanvasGap(available,timedCalendarRituals(date),minute);
  if(!gap)return {gap,past,fits:[]};
  const minutes=gap.end-gap.start;
  const queue=gardenFocusQueue(date,planner.calendarTasks());
  const fits=tasksWithinTime(queue,minutes).map(task=>({task,...taskTimeFit(task,minutes)}));
  return {gap,past,fits};
}
function dayCanvasGapMarkup(){
  const {day,minute,protectedId}=selectedCanvasGap;
  if(protectedId){
    const hold=state.availability.find(rule=>rule.id===protectedId&&rule.day);
    return hold?`${header('CALENDAR','Protected time')}
      <p class="day-canvas-gap-range">${escape(undoSlot(hold.day,hold.from,hold.to-hold.from))}</p>
      <p>Replan and booking suggestions leave this time free.</p>
      <div class="panel-actions"><button type="button" class="panel-primary" data-release-protected-gap>Release this gap</button></div>`:
      `${header('CALENDAR','Gap already released')}<p>This time is available again.</p>`;
  }
  const {gap,past,fits}=canvasGapOptions(selectedCanvasGap);
  return `${header('CALENDAR',gap?`${minutesLabel(gap.end-gap.start)} open`:'Selected time')}
    <p class="day-canvas-gap-range"><time>${shortScheduleDate(day)} · ${timeLabel(minute)}${gap?`–${timeLabel(gap.end)}`:''}</time></p>
    ${fits.length?`<h3>Tasks that fit</h3><ul class="day-canvas-fit-list">${fits.map(({task,minutes,partial})=>
      `<li><button type="button" data-canvas-fit="${escape(task.id)}"><strong>${escape(task.text)}</strong>
      <span>${minutesLabel(minutes)}${partial?' · Useful first step':''} · Schedule</span></button></li>`).join('')}</ul>`:
      `<p>${past?'This time has passed.':gap?'No ready tasks fit this opening.':'This time is outside your planning hours or reserved by a commitment, buffer, or availability rule.'}</p>`}
    ${gap?`<form id="protect-gap-form" class="protect-gap-form">
      <div><label for="protect-gap-start">Start</label><input id="protect-gap-start" name="start" type="time" value="${timeValue(gap.start)}" required></div>
      <div><label for="protect-gap-end">End</label><input id="protect-gap-end" name="end" type="time" value="${timeValue(gap.end%1440)}" required></div>
      <button type="submit" class="panel-primary">Protect this gap</button>
      <p role="alert" class="event-error" hidden></p></form>`:''}
    <div class="panel-actions"><button type="button" class="text-button" data-canvas-create="event">New event</button>
    <button type="button" class="text-button" data-canvas-create="task">New task</button></div>`;
}
function changeProtectedGap(rule,protect){
  const previous=state.availability;
  const add=latest=>{
    if(latest.availability.some(item=>item.id===rule.id||item.day===rule.day&&item.from<rule.to&&item.to>rule.from))return false;
    latest.availability=[...latest.availability,rule];return true;
  };
  const remove=latest=>{
    if(!latest.availability.some(item=>item.id===rule.id&&item.day===rule.day&&item.from===rule.from&&item.to===rule.to))return false;
    latest.availability=latest.availability.filter(item=>item.id!==rule.id);return true;
  };
  if(!(protect?add:remove)(state))return false;
  if(!persist()){state.availability=previous;return false;}
  const undo=protect?remove:add;
  undo.redo=protect?add:remove;
  const slot=undoSlot(rule.day,rule.from,rule.to-rule.from);
  withUndoDetails(undo,[{title:'Protected time',before:protect?'Open':slot,after:protect?slot:'Open'}]);
  closePanel(false);refreshTasks();
  const anchor=protect?calendarGrid.querySelector(`[data-protected-gap="${CSS.escape(rule.id)}"]`):null;
  (anchor||calendarScroll).focus({preventScroll:true});
  confirmChange(protect?'Gap protected.':'Gap released.',undo);
  return true;
}

function saveProtectedGap(form){
  const {day}=selectedCanvasGap;
  const start=form.elements.start.value,end=form.elements.end.value;
  const from=timeMinutes(start),to=end==='00:00'?1440:timeMinutes(end);
  const rule=start&&end&&protectedGap({id:crypto.randomUUID(),day,from,to});
  const {gap}=rule?canvasGapOptions({day,minute:from}):{};
  if(rule&&gap&&to<=gap.end&&changeProtectedGap(rule,true))return;
  const error=form.querySelector('[role="alert"]');
  error.textContent='Choose a start and end within an open gap that is still ahead.';
  error.hidden=false;
}
function useDayCanvasGap(button){
  const {day,minute}=selectedCanvasGap;
  const {gap,fits}=canvasGapOptions(selectedCanvasGap);
  const defaults={date:day,time:timeValue(minute)};
  if(button.dataset.canvasCreate){
    openCalendarEvent(calendarScroll,{...defaults,type:button.dataset.canvasCreate,minutes:gap?Math.min(60,gap.end-minute):60});
    return;
  }
  const fit=fits.find(({task})=>task.id===button.dataset.canvasFit);
  if(fit)openBlockEditor(fit.task.id,calendarScroll,null,{...defaults,minutes:fit.minutes});
  else refreshPanel();
}
function minutesLabel(minutes){
  const hours=Math.floor(minutes/60),rest=minutes%60;
  if(!hours)return `${rest} min`;
  return `${hours} h${rest?` ${rest} min`:''}`;
}
function shortScheduleDate(date){
  return new Date(date+'T12:00:00').toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'});
}
function taskDeadlineLabel(task){
  const time=taskDeadlineTime(task);
  return `${shortScheduleDate(task.deadline)}${time?` at ${timeLabel(timeMinutes(time))}`:''}`;
}
function deadlineBookingWarning(task,date,start,minutes){
  if(!task.deadline)return '';
  const end=+new Date(`${date}T${timeValue(start)}`)+minutes*60000;
  return finishesAfterDeadline(task,end)?`Block ends after the deadline (${taskDeadlineLabel(task)}).`:'';
}
function schedulePreviewRegion(){
  return '<div data-move-day-comparison></div><div class="schedule-preview" data-schedule-preview aria-live="polite" hidden></div>';
}
function compareCalendarMove(changes){
  const tasks=gardenTasks();
  return calendarMoveComparison({tasks,events:state.calendarEvents},
    {tasks:changes.tasks?gardenTasks(changes.tasks):tasks,events:changes.calendarEvents||state.calendarEvents},
    new Date(),{availability:state.availability,ritualSchedules:state.ritualSchedules,cutoff:schedulingCutoff(),cooldown:state.planningCooldown});
}
function moveDayMarkup(days){
  if(!days?.length)return '';
  const rows=days.map(({day,bookedBefore,bookedAfter,allDay,deadlines,gaps},index)=>`<article>
    <header><h4>${index?'Tomorrow':'Today'}</h4><span>${shortScheduleDate(day)}</span></header>
    <p class="move-booked"><strong>${minutesLabel(bookedAfter)}</strong> booked${bookedBefore!==bookedAfter?` <small>was ${minutesLabel(bookedBefore)}</small>`:''}</p>
    ${allDay?`<p>${allDay} all-day ${allDay===1?'event':'events'}</p>`:''}
    <h5>Open gaps</h5>
    ${gaps.length?`<ul>${gaps.map(({start,end})=>`<li><strong>${timeLabel(start)}–${timeLabel(end)}</strong> <span>${minutesLabel(end-start)}</span></li>`).join('')}</ul>`:'<p>No open time in planning hours.</p>'}
    <h5>Deadlines</h5>
    ${deadlines.length?`<ul>${deadlines.map(({text,deadlineTime})=>`<li><strong>${escape(text)}</strong> <span>${deadlineTime===1440?'End of day':timeLabel(deadlineTime)}</span></li>`).join('')}</ul>`:'<p>No open deadlines.</p>'}
  </article>`).join('');
  return `<section class="move-day-comparison" aria-label="Today and Tomorrow after the move">
    <h3>After the move</h3><div class="move-day-columns">${rows}</div>
    <p>Booked time counts overlapping blocks once. Open gaps respect your planning cutoff, availability, and buffers.</p>
  </section>`;
}
function updateMoveDayPreview(form,days){
  const region=form.querySelector('[data-move-day-comparison]');
  if(!region)return;
  const markup=moveDayMarkup(days);
  if(region.innerHTML!==markup)region.innerHTML=markup;
}
function compareScheduledTaskMove({date,start,minutes,replacing,seriesDraft,seriesMove}){
  if(!replacing)return null;
  const current=state.tasks.find(item=>item.id===replacing.taskId);
  const occurrence=replacing.occurrence||(replacing.blockId?current?.blocks?.find(item=>item.id===replacing.blockId)?.date:current?.date);
  if(!current||!occurrence||!calendarTaskBlock(current,replacing.blockId,occurrence))return null;
  const updated=structuredClone(current);
  if(seriesMove){
    scheduleTask(updated,date,start);
    updated.seriesSchedules=[];
  }else if(seriesDraft){
    Object.assign(updated,seriesDraft);
    const occurrenceEdit=Boolean(taskDraft?.seriesOccurrence);
    if((occurrenceEdit?['date','repeat','repeatEvery']:['date','time','repeat','repeatEvery'])
      .some(key=>updated[key]!==current[key]))updated.occurrenceTimes={};
    if(current.seriesSchedules?.length&&(updated.repeat==='none'||occurrenceEdit&&
      ['date','time','repeat','repeatEvery','estimate'].some(key=>updated[key]!==current[key])))updated.seriesSchedules=[];
  }else moveTimedTaskBlock(updated,occurrence,replacing.blockId,date,[{to:start,minutes}]);
  return compareCalendarMove({tasks:state.tasks.map(task=>task===current?updated:task)});
}
function bookingDisplacement(changes,{before,ignoreTaskIds,replacing}={}){
  const archived=new Set(state.projects.filter(project=>project.archived).map(project=>project.id));
  const eligible=tasks=>tasks.filter(task=>!task.skipped&&!archived.has(task.projectId));
  const current={tasks:eligible(before?.tasks||state.tasks),events:before?.calendarEvents||state.calendarEvents};
  const proposed={tasks:changes.tasks?eligible(changes.tasks):current.tasks,
    events:changes.calendarEvents||current.events,replacing};
  return displacedDeadlineWork(state,current,proposed,new Date(),ignoreTaskIds);
}
function displacementKey(warnings){
  return JSON.stringify(warnings.map(({task,minutes,lost})=>[task.id,task.text,task.deadline,taskDeadlineTime(task),minutes,lost]));
}
function displacementMarkup(warnings){
  if(!warnings.length)return '';
  return `<div class="booking-displacement"><strong>This booking takes the last slot that fits</strong>
    <ul>${warnings.map(({task,minutes,lost})=>`<li><strong>${escape(task.text)}</strong>
      <span>${minutesLabel(minutes)} still to book · Due ${escape(taskDeadlineLabel(task))}</span>
      <small>Last opening · ${shortScheduleDate(lost.date)} · ${timeLabel(lost.start)}–${timeLabel(lost.end)}</small></li>`).join('')}</ul>
    <p>Choose another time or save anyway.</p></div>`;
}
function updateBookingDisplacement(region,warnings){
  const markup=displacementMarkup(warnings);
  if(region.innerHTML!==markup)region.innerHTML=markup;
  region.dataset.warnings=displacementKey(warnings);
}
function confirmBookingDisplacement(changes){
  const warnings=bookingDisplacement(changes);
  return !warnings.length||window.confirm('This booking uses the last slot for:\n'+
    warnings.map(({task,minutes})=>`${task.text} (${minutesLabel(minutes)}, due ${taskDeadlineLabel(task)})`).join('\n')+'\n\nSave anyway?');
}
function schedulePreview(placement,task){
  const cutoff=schedulingCutoff();
  const impact=scheduleImpact(gardenTasks(),state.calendarEvents,placement,new Date(),cutoff);
  if(!impact)return null;
  const {isToday,freeAfter,usesFreeMinutes,overlaps}=impact;
  const when=isToday?'today':`on ${shortScheduleDate(placement.date)}`;
  const list=overlaps.map(item=>{
    const date=item.date===placement.date?'':`${shortScheduleDate(item.date)} · `;
    return `<li><span>${escape(item.title)}</span><small>${date}${timeLabel(item.start)}–${timeLabel(item.end)}</small></li>`;
  }).join('');
  const warning=task&&deadlineBookingWarning(task,placement.date,placement.start,placement.minutes);
  const start=+new Date(placement.date+'T'+timeValue(placement.start));
  const event={id:'booking-preview',title:'Proposed block',start,end:start+placement.minutes*60000};
  const displaced=bookingDisplacement({calendarEvents:[...state.calendarEvents,event]},
    {replacing:placement.replacing,ignoreTaskIds:placement.taskIds||[task?.id||placement.replacing?.taskId]});
  const markup=`${displacementMarkup(displaced)}${warning?`<p class="deadline-block-warning">${escape(warning)}</p>`:''}<p><strong>${minutesLabel(freeAfter)} free</strong> ${when} until ${timeLabel(cutoff)}.</p>
    <p>${usesFreeMinutes?`Uses ${minutesLabel(usesFreeMinutes)} of open time.`:'Uses none of the remaining open time.'}</p>
    ${list?`<p class="schedule-overlap-heading">Overlaps ${overlaps.length} ${overlaps.length===1?'commitment':'commitments'}</p><ul>${list}</ul><p>Saving keeps the overlap.</p>`:'<p>No timed overlaps.</p>'}`;
  const comparison=compareScheduledTaskMove(placement);
  return {markup,overlaps,displaced,comparison};
}
function previewTaskSchedule(task,replacing){
  if(!task.date||!task.time)return null;
  const date=nextTaskDate(task,new Date(task.date+'T00:00:00'),true);
  return date?schedulePreview({date,start:timeMinutes(task.time),minutes:task.estimate||60,replacing,seriesDraft:task},task):null;
}
function tomorrowScheduleButton(){
  return '<button type="button" class="schedule-tomorrow" data-schedule-tomorrow>Tomorrow</button>';
}
function setScheduleTomorrow(form){
  const fields=form.elements,tomorrow=dayKey(shiftDay(new Date(),1));
  if(form.id==='calendar-event-form'){
    const values={startDay:fields.startDay.value,endDay:fields.endDay.value,
      startTime:fields.startTime.value,endTime:fields.endTime.value,allDay:fields.allDay.checked};
    for(const [key,value] of Object.entries(calendarEntryOnDay(values,tomorrow)))fields[key].value=value;
    syncCalendarEntry(form);
  }else{
    fields.date.value=tomorrow;
    updateScheduleEditor(form);
  }
  announce('Date set to tomorrow. Save to confirm.');
}
function updatePrerequisiteForecast(form,task=state.tasks.find(item=>item.id===editingTaskId)){
  const output=form.querySelector('[data-prerequisite-forecast]');
  if(!output)return;
  const fields=form.elements;
  const prerequisites=[...form.querySelectorAll('[name="prerequisite"]:checked')].map(item=>item.value);
  const markup=prerequisites.length?prerequisiteForecastMarkup({...task,id:task?.id||'',prerequisiteIds:prerequisites,
    estimate:fields.estimate.valueAsNumber,deadline:fields.deadline.value,deadlineTime:fields.deadlineTime.value,
    startAfter:fields.startAfter.value,snoozedUntil:fields.snoozedUntil.value,repeat:fields.repeat.value}):'';
  if(output.innerHTML!==markup)output.innerHTML=markup;
}
function updateScheduleEditor(form){
  const fields=form.elements;
  const isTask=form.id==='task-editor-form';
  const task=state.tasks.find(item=>item.id===editingTaskId);
  const minutes=isTask?(fields.estimate.value?Number(fields.estimate.value):60):Number(fields.minutes.value);
  const date=fields.date.value||(isTask?dayKey():'');
  const comparable=isTask?{text:fields.title.value,labels:taskLabels(fields.labels.value)}:task;
  const suggestion=comparable&&suggestTaskEstimate(state,comparable);
  const estimateRegion=form.querySelector('[data-estimate-suggestion]');
  estimateRegion.hidden=!suggestion;
  if(suggestion){
    const hint=`<p>${estimateSummary(suggestion)}</p><button type="button" class="text-button" data-use-estimate="${suggestion.estimate}">Use ${suggestion.estimate} min</button>`;
    if(estimateRegion.innerHTML!==hint)estimateRegion.innerHTML=hint;
  }
  let preview=null;
  if(fields.time.value&&date){
    const occurrence=isTask?task?.date:blockDraft?.originalOccurrence||task?.blocks?.find(item=>item.id===editingBlockId)?.date;
    const replacing=task&&occurrence?{taskId:task.id,blockId:isTask?null:editingBlockId||null,occurrence}:null;
    preview=isTask
      ?previewTaskSchedule({id:task?.id,date,time:fields.time.value,estimate:minutes,deadline:fields.deadline.value,deadlineTime:fields.deadlineTime.value,repeat:fields.repeat.value,repeatEvery:Number(fields.repeatEvery.value)},replacing)
      :schedulePreview({date,start:timeMinutes(fields.time.value),minutes,replacing},task);
  }
  const region=form.querySelector('[data-schedule-preview]');
  region.hidden=!preview;
  const markup=preview?.markup||'';
  if(region.innerHTML!==markup)region.innerHTML=markup;
  updateMoveDayPreview(form,preview?.comparison);
  if(isTask){
    fields.tentative.disabled=!fields.time.value;
    fields.deadlineTime.disabled=!fields.deadline.value;
    if(fields.deadlineTime.disabled)fields.deadlineTime.value='';
    const warning=form.querySelector('#minimum-useful-warning');
    const {estimate,cautiousEstimate,minimumUsefulMinutes}=fields;
    const estimateError=form.querySelector('#cautious-estimate-error');
    const rangeError=cautiousEstimate.value&&!validCautiousEstimate(estimate.valueAsNumber,cautiousEstimate.valueAsNumber)
      ?estimate.value?'Enter a cautious estimate at least as long as your likely estimate, up to 1,440 minutes.':'Enter a likely estimate first.':'';
    cautiousEstimate.setCustomValidity(rangeError);
    estimateError.hidden=!rangeError;
    if(estimateError.textContent!==rangeError)estimateError.textContent=rangeError;
    updatePrerequisiteForecast(form,task);
    const exceeds=estimate.validity.valid&&minimumUsefulMinutes.validity.valid&&minimumUsefulMinutes.valueAsNumber>estimate.valueAsNumber;
    const warningText=exceeds?`${minimumUsefulMinutes.value} min to get started exceeds the ${estimate.value} min estimate.`:'';
    warning.hidden=!exceeds;
    if(warning.textContent!==warningText)warning.textContent=warningText;
    form.querySelector('#task-start-after-warning').hidden=!fields.deadline.value||fields.startAfter.value<=fields.deadline.value;
    $('#task-plan-deadline').hidden=Boolean(fields.waitingFor.value.trim())||!canPlanDeadline({done:task?.done,estimate:Number(fields.estimate.value),deadline:fields.deadline.value,repeat:fields.repeat.value});
  }else{
    const moving=timingOverridesStudyPin(task,date,fields.time.value,minutes);
    const override=fields.overridePin;
    override.disabled=!moving;override.closest('label').hidden=!moving;
    const signature=moving?JSON.stringify([date,fields.time.value,minutes,preview?.overlaps]):'';
    if(!moving||override.dataset.placement!==signature)override.checked=false;
    override.dataset.placement=signature;
    form.querySelector('#block-pin-error').hidden=true;
    form.querySelector('button[type="submit"]').textContent=preview?.overlaps.length?'Save with overlap':'Save block';
  }
}

function timingOverridesStudyPin(task,date,time,minutes){
  const original=blockDraft?.originalOccurrence||task?.blocks?.find(block=>block.id===editingBlockId)?.date;
  const slot=task&&original&&calendarTaskBlock(task,editingBlockId,original);
  return Boolean(slot?.pinned&&(original!==date||timeValue(slot.start.getHours()*60+slot.start.getMinutes())!==time||slot.minutes!==minutes));
}

let deadlineTaskId=null,deadlinePreview=null;
function openDeadlinePlanner(taskId,anchor){
  deadlineTaskId=taskId;
  openPanel('plan-deadline',anchor);
}
function deadlineSuggestion(task){
  return planDeadline(task,gardenTasks(),state.calendarEvents,state.history,new Date(),schedulingCutoff(),state.studyCapacity,
    {availability:state.availability,cooldown:state.planningCooldown});
}
function slotExplanation(context,task,cooldown,edited=false){
  if(!context)return '';
  const commitments=context.commitments.map(block=>{
    const buffers=[block.before?`${block.before} min before`:'',block.after?`${block.after} min after`:''].filter(Boolean);
    return `<li>${escape(block.title)} · ${block.allDay?'All day':`${timeLabel(block.start)}–${timeLabel(block.end)}`}${buffers.length?` reserved (event buffers: ${buffers.join(' · ')})`:''}</li>`;
  }).join('');
  return `<details class="slot-explanation"><summary>${edited?'Schedule details':'Why this time?'}</summary>
    <p>Due ${taskDeadlineLabel(task)} · ${minutesLabel(context.free)} free between ${timeLabel(context.from)} and ${timeLabel(context.end)} around existing commitments.
    ${cooldown?`Free time allows for ${cooldown} min between calendar blocks.`:''}</p>
    ${commitments?`<ul>${commitments}</ul>`:'<p>No commitments in this window.</p>'}</details>`;
}
function deadlineForecastMarkup(task,plan){
  const now=new Date(),pace=deadlinePace(state,task,now);
  const forecast=forecastDeadline(task,gardenTasks(),state.calendarEvents,state.history,now,schedulingCutoff(),state.studyCapacity,{
    availability:state.availability,cooldown:state.planningCooldown,pace:pace.factor,occurrence:plan.occurrence
  });
  const {adjusted,logged,remaining,booked,standard,split,move}=forecast;
  const shortfall=remaining-booked.beforeDeadline;
  const splittingGain=Math.max(0,split.beforeDeadline-standard.beforeDeadline);
  const when=slot=>slot?`${shortScheduleDate(slot.minute===1440?dayKey(shiftDay(new Date(slot.day+'T12:00:00'),1)):slot.day)} · ${timeLabel(slot.minute)}`:
    'No finish date within the forecast window';
  const evidence=pace.count?
    `Based on ${pace.count} recent completed tasks ${pace.scope==='project'?task.projectId?'in this project':'from Inbox':'across projects'} over the last 30 days.`:
    'Using the saved estimate until there are two recent completed tasks with estimates and logged focus.';
  const summary=remaining===0?'Logged time meets the adjusted estimate':
    deadlinePassed(task,now)?'Deadline passed':shortfall?`${minutesLabel(shortfall)} short before the deadline`:'On track with current bookings';
  return `<section class="deadline-forecast" aria-labelledby="deadline-forecast-title">
    <h3 id="deadline-forecast-title">Deadline forecast</h3>
    <strong ${shortfall?'data-deadline-risk':''}>${summary}</strong>
    <p>${minutesLabel(adjusted)} ${pace.count?'at your recent pace':'estimated'} · ${minutesLabel(logged)} logged · ${minutesLabel(remaining)} left.</p>
    <p>${evidence}</p>
    ${remaining?`<dl>
      <div><dt>Current bookings</dt><dd>${when(booked.finish)} · ${minutesLabel(booked.beforeDeadline)} usable before the deadline</dd></div>
      <div><dt>Use available gaps</dt><dd>${when(split.finish)}${shortfall&&split.beforeDeadline<remaining?` · Still ${minutesLabel(remaining-split.beforeDeadline)} short at the deadline`:''}</dd></div>
    </dl>
    <p>${splittingGain?`Splitting work into shorter gaps fits ${minutesLabel(splittingGain)} more before the deadline than full study blocks.`:
      'Shorter gaps add no extra time before this deadline under the current schedule.'}</p>
    ${move?`<p>Move the booking from ${when(move.from)} to ${when(move.to)} to bring ${minutesLabel(move.gained)} of work before the deadline.</p>`:''}`:''}
  </section>`;
}
function deadlinePlannerMarkup(){
  const tasks=gardenTasks().filter(canPlanDeadline).sort((a,b)=>a.deadline.localeCompare(b.deadline)||a.text.localeCompare(b.text));
  const selected=tasks.find(task=>task.id===deadlineTaskId)||tasks[0];
  const heading=header('PLANNER','Plan to deadline');
  deadlineTaskId=selected?.id||null;
  deadlinePreview=selected?deadlineSuggestion(selected):null;
  if(!selected)return `${heading}<p>Give an unfinished task a deadline and an estimate to get suggested blocks.</p>`;
  const plan=deadlinePreview;
  const options=tasks.map(task=>`<option value="${escape(task.id)}" ${task===selected?'selected':''}>${escape(task.text)} · ${taskDeadlineLabel(task)}</option>`).join('');
  const selection=`<label class="field-label" for="deadline-plan-task">Task</label><select id="deadline-plan-task">${options}</select>`;
  if(!plan)return `${heading}${selection}<p>${selected.waitingFor?`Waiting for ${escape(selected.waitingFor.subject)}. Mark the task ready to forecast its deadline.`:'Enter a valid deadline in the task editor.'}</p>`;
  if(plan.noOccurrence)return `${heading}${selection}<p>${minutesLabel(plan.unplaced)} couldn’t be scheduled. There’s no unfinished occurrence between today and the deadline.</p>`;
  const waiting=waitingOn(selected);
  const suggestions=plan.slots.map((slot,index)=>`<li><label><input type="checkbox" name="slot" value="${index}" checked>
    <span><strong>${shortScheduleDate(slot.date)}</strong><small>${timeLabel(slot.start)}–${timeLabel(slot.start+slot.minutes)} · ${slot.minutes} min</small></span></label>
    ${slotExplanation(plan.contexts[slot.date],selected,state.planningCooldown)}</li>`).join('');
  return `${heading}${selection}${deadlineForecastMarkup(selected,plan)}
    <p class="deadline-plan-details">Due ${taskDeadlineLabel(selected)} · ${minutesLabel(selected.estimate)} estimated.
      Suggestions use 9 AM to ${timeLabel(schedulingCutoff())} and your ${minutesLabel(state.studyCapacity)} daily study capacity.${plan.lastYearOnly?' Showing availability for up to one year before the deadline.':''}</p>
    ${plan.occurrence?`<p>Planning the ${shortScheduleDate(plan.occurrence)} occurrence.</p>`:''}
    ${plan.booked||plan.recorded?`<p>${minutesLabel(plan.booked)} already booked · ${minutesLabel(plan.recorded)} completed focus.</p>`:''}
    ${waiting.length?`<p class="task-waiting">Waiting on ${escape(waiting.map(item=>item.text).join(', '))}. You can reserve time in advance.</p>`:''}
    <form id="deadline-plan-form">
      <p id="deadline-plan-status" aria-live="polite" ${plan.unplaced?'data-shortfall':''}>${plan.unplaced?`${minutesLabel(plan.unplaced)} couldn’t fit before the deadline.`:
        plan.slots.length?'The suggestions cover the remaining saved estimate.':'Booked or completed focus already covers the saved estimate.'}</p>
      ${suggestions?`<ul class="replan-moves deadline-plan-slots">${suggestions}</ul><div class="panel-actions"><button class="panel-primary" type="submit">Add selected blocks</button></div>`:''}
    </form>`;
}
function selectedDeadlineSlots(form,plan){
  return new FormData(form).getAll('slot').map(index=>plan.slots[Number(index)]).filter(Boolean);
}
function saveDeadlineBlocks(task,slots,occurrence){
  const previous=task.blocks,finishUndo=captureTaskChange(task,['blocks']);
  task.blocks=[...(previous||[])];
  for(const slot of slots){
    const block=addTaskBlock(task,slot.date,timeValue(slot.start),slot.minutes);
    if(occurrence)block.taskDay=occurrence;
  }
  if(persist())return finishUndo();
  task.blocks=previous;return null;
}
function deadlineBlocksMessage(count,missing){
  return `${count} focus ${count===1?'block':'blocks'} added.${missing?` ${minutesLabel(missing)} still unscheduled.`:''}`;
}
function saveDeadlinePlan(form){
  const task=gardenTasks().find(item=>item.id===deadlineTaskId);
  if(!task)return;
  const current=deadlineSuggestion(task);
  if(!current||JSON.stringify(current)!==JSON.stringify(deadlinePreview)){
    refreshPanel();announce('The schedule changed. Review the updated suggestions.');return;
  }
  const slots=selectedDeadlineSlots(form,current);
  if(!slots.length)return;
  const undo=saveDeadlineBlocks(task,slots,current.occurrence);
  if(!undo)return;
  const first=slots[0];
  openSchedule('calendar',calendarToggle,new Date(first.date+'T00:00:00'),Math.max(0,first.start-30));
  refreshTasks();
  const missing=current.unplaced+current.slots.filter(slot=>!slots.includes(slot)).reduce((total,slot)=>total+slot.minutes,0);
  confirmChange(deadlineBlocksMessage(slots.length,missing),undo);
}

let weekSettings, weekDraft, weekComparison=[], weekSlots=[], skippedWeekSlots=[], weekEditId=null;
const approvedWeekDays=new Map();
let weekPlanningSession=0;

function openWeekBuilder(anchor){
  weekPlanningSession++;
  const end=Math.min(1439,schedulingCutoff());
  weekSettings={date:dayKey(),start:Math.min(9*60,end-1),end,capacity:state.studyCapacity,cooldown:state.planningCooldown};
  weekDraft=null;
  weekComparison=[];
  weekSlots=[];skippedWeekSlots=[];weekEditId=null;
  approvedWeekDays.clear();
  openPanel('build-week',anchor);
}

function weekData(){
  return {tasks:gardenTasks(),projects:state.projects,events:state.calendarEvents,history:state.history,availability:state.availability,tasksById:taskIndex()};
}
function currentWeekDraft(proposed){
  return draftStudyWeek(weekData(),{...weekSettings,proposed});
}
function weekCautiousSpare(cautious){
  return cautious.days.reduce(({before,after},day)=>({before:before+day.before,after:after+day.after}),{before:0,after:0});
}

function weekComparisonMarkup(){
  if(!weekComparison.length)return '';
  return `<div class="week-comparison" aria-label="Weekly draft comparison">${weekComparison.map(({id,name,settings,draft})=>{
    const used=draft.days.filter(day=>day.slots.length);
    const planned=used.flatMap(day=>day.slots).reduce((sum,slot)=>sum+slot.minutes,0);
    const flex=draft.days.reduce((sum,day)=>sum+day.flexibility,0);
    const covered=draft.deadlines-draft.risks.length;
    const cautious=draft.cautious;
    const shortfall=cautious?.risks.reduce((sum,risk)=>sum+risk.unplaced,0)||0;
    return `<section><h3>${name}</h3><p>${settings.capacity} min/day limit · ${minutesLabel(planned)} proposed</p>
      <p>${covered} of ${draft.deadlines} deadlines covered · ${minutesLabel(flex)} spare study capacity</p>
      ${cautious?`<p>Cautious estimates · ${minutesLabel(weekCautiousSpare(cautious).after)} spare${shortfall?` · ${minutesLabel(shortfall)} extra won’t fit`:''}</p>`:''}
      <p>${used.length?`Last new block · ${shortScheduleDate(used.at(-1).date)}`:'No new blocks'}</p>
      ${draft.risks.length?`<ul>${draft.risks.map(risk=>`<li>${escape(risk.task.text)} · ${weekRiskText(risk)}</li>`).join('')}</ul>`:''}
      <button type="button" class="panel-primary" data-use-week-draft="${id}">Use ${name.toLowerCase()}</button></section>`;
  }).join('')}</div>`;
}

function weekRiskText({reason,unplaced}){
  if(reason==='estimate')return 'Add a time estimate';
  if(reason==='overdue')return `${minutesLabel(unplaced)} unplanned · deadline passed`;
  if(reason==='occurrence')return 'No open occurrence before the deadline';
  if(reason==='prerequisite')return `${minutesLabel(unplaced)} unplanned · waiting on a prerequisite`;
  if(reason==='waiting')return `${minutesLabel(unplaced)} unplanned · waiting for a follow-up`;
  if(reason==='unplanned')return `${minutesLabel(unplaced)} still unplanned before the deadline`;
  return `${minutesLabel(unplaced)} couldn’t fit before the deadline`;
}

function weekCautiousMarkup(cautious){
  if(!cautious)return '';
  const {before,after}=weekCautiousSpare(cautious);
  const shortfall=cautious.risks.reduce((sum,risk)=>sum+risk.unplaced,0);
  return `<section class="week-cautious" aria-labelledby="week-cautious-heading">
    <h4 id="week-cautious-heading">If work takes longer</h4>
    <p><strong>${minutesLabel(cautious.minutes)} more focus</strong> at your cautious estimates · Spare this week ${minutesLabel(before)} → ${minutesLabel(after)}</p>
    ${shortfall?`<div class="week-cautious-risk"><strong>${minutesLabel(shortfall)} of extra work won’t fit</strong>
      <ul>${cautious.risks.map(risk=>`<li>${escape(risk.task.text)} · ${risk.task.estimate}–${risk.task.cautiousEstimate} min · ${weekRiskText(risk)}</li>`).join('')}</ul></div>`:''}
    <p>This preview places extra time around your current draft and commitments. Approving a day adds only the displayed blocks.</p>
  </section>`;
}

function buildWeekMarkup(){
  const heading=header('PLANNER','Build my week');
  const {date,start,end,capacity,cooldown}=weekSettings;
  const tasks=taskIndex();
  const results=weekDraft?.days.map((day,index)=>{
    const approved=approvedWeekDays.get(day.date)||0;
    const impact=weekDraft.cautious?.days[index];
    const label=new Date(`${day.date}T12:00:00`).toLocaleDateString([],{weekday:'long',month:'short',day:'numeric'});
    return `<section class="week-draft-day"><h3>${label}</h3>
      ${approved?`<p>${approved} ${approved===1?'block':'blocks'} approved</p>`:''}
      ${impact?.minutes?`<p class="week-cautious-day"><strong>+${minutesLabel(impact.minutes)} cautious</strong> · ${minutesLabel(impact.before)} → ${minutesLabel(impact.after)} spare</p>`:''}
      ${day.slots.length?`<ul>${day.slots.map(slot=>{
        const task=tasks.get(slot.taskId);
        const invalid=weekDraft.invalid.includes(slot);
        return `<li><strong>${escape(task?.text||'Task unavailable')}</strong>
          <span>${timeLabel(slot.start)}–${timeLabel(slot.start+slot.minutes)}${invalid?' · Needs a new time':''}</span>
          ${task?.deadline?slotExplanation(day.context,task,cooldown,slot.edited):''}
          ${slot.draftId===weekEditId?`<form id="week-slot-form">
            <label>Day<select name="date">${weekDraft.days.map(option=>`<option value="${option.date}" ${option.date===slot.date?'selected':''}>${shortScheduleDate(option.date)}</option>`).join('')}</select></label>
            <label>Start time<input type="time" name="start" required value="${timeValue(slot.start)}"></label>
            <label>Minutes<input type="number" name="minutes" min="1" max="50" required value="${slot.minutes}"></label>
            <p id="week-slot-error" role="alert" hidden></p>
            <div class="week-slot-actions"><button class="panel-primary" type="submit">Save block</button><button class="text-button" type="button" data-cancel-week-slot>Cancel</button></div>
          </form>`:`<div class="week-slot-actions"><button class="text-button" type="button" data-edit-week-slot="${slot.draftId}">Edit block</button>
            <button class="text-button" type="button" data-skip-week-slot="${slot.draftId}">Skip block</button></div>`}</li>`;
      }).join('')}</ul>
        <button type="button" class="text-button" data-approve-week-day="${day.date}" aria-label="Approve ${label}">Approve day</button>`:
        approved?'':'<p>No new blocks suggested.</p>'}</section>`;
  }).join('');
  return `${heading}<p>Draft seven days for tasks due by the end of the period. The draft uses your recurring availability and keeps existing commitments in place.</p>
    <form id="build-week-form" class="week-draft-settings">
      <label>First day<input name="date" type="date" min="${dayKey()}" value="${escape(date)}" required></label>
      <label>Available from<input name="start" type="time" value="${timeValue(start)}" required></label>
      <label>Available until<input name="end" type="time" value="${timeValue(end)}" required></label>
      <label>Study minutes per day<input name="capacity" type="number" min="1" max="1440" value="${capacity}" required></label>
      <label>Cooldown between blocks (min)<input name="cooldown" type="number" min="0" max="30" value="${cooldown}" required></label>
      <p id="week-draft-error" class="event-error" role="alert" hidden></p>
      <div class="panel-actions"><button class="panel-primary" id="draft-week-button">${weekDraft?'Refresh draft':'Draft week'}</button>
      <button class="text-button" type="submit" value="compare">Compare drafts</button></div>
    </form>
    ${weekComparisonMarkup()}
    ${weekDraft?`<div id="week-draft-results">
      <div class="week-draft-summary"><h3 id="week-draft-heading" tabindex="-1">Draft schedule</h3>
        <span>${weekSlots.length} pending · ${minutesLabel(weekSlots.reduce((sum,slot)=>sum+slot.minutes,0))} planned</span></div>
      ${weekDraft.risks.length?`<section class="week-draft-risks"><h4>Deadlines at risk</h4><ul>${weekDraft.risks.map(risk=>
        `<li><strong>${escape(risk.task.text)}</strong><span>Due ${taskDeadlineLabel(risk.task)} · ${weekRiskText(risk)}</span></li>`).join('')}</ul></section>`:
        `<p>${weekDraft.deadlines?'The draft and existing work cover the estimated time for these deadlines.':'No open tasks have deadlines in this range or earlier.'}</p>`}
      ${weekCautiousMarkup(weekDraft.cautious)}
      <div class="week-draft-days">${results}</div>
      ${skippedWeekSlots.length?`<details open class="week-draft-skipped"><summary>Skipped blocks (${skippedWeekSlots.length})</summary>
        <ul>${skippedWeekSlots.map(slot=>`<li><span><strong>${escape(tasks.get(slot.taskId)?.text||'Task unavailable')}</strong>
          <small>${shortScheduleDate(slot.date)} · ${timeLabel(slot.start)} · ${minutesLabel(slot.minutes)}</small></span>
          <button type="button" class="text-button" data-restore-week-slot="${slot.draftId}">Restore block</button></li>`).join('')}</ul></details>`:''}</div>`:''}`;
}

function draftWeek(form,compare=false){
  const {date,start,end,capacity,cooldown}=form.elements;
  const previous=weekSettings;
  weekSettings={date:date.value,start:timeMinutes(start.value),end:timeMinutes(end.value),capacity:Number(capacity.value),cooldown:Number(cooldown.value)};
  const draft=currentWeekDraft();
  if(!draft){
    weekSettings=previous;
    const error=$('#week-draft-error');error.hidden=false;
    error.textContent='Choose today or a future date and an end time after the start time.';
    return;
  }
  if(compare){
    weekComparison=compareStudyWeeks(weekData(),weekSettings);
    weekSettings=previous;
    $('#week-draft-error').hidden=true;
    const existing=$('.week-comparison');
    existing?.remove();
    form.insertAdjacentHTML('afterend',weekComparisonMarkup());
    $('[data-use-week-draft]')?.focus();return;
  }
  weekComparison=[];
  if(state.planningCooldown!==weekSettings.cooldown){
    const old=state.planningCooldown;state.planningCooldown=weekSettings.cooldown;
    if(!persist())state.planningCooldown=old;
  }
  showWeekDraft(draft);
}
function showWeekDraft(draft){
  weekSlots=draft.days.flatMap(day=>day.slots);
  weekSlots.forEach((slot,index)=>{slot.draftId=index;});
  weekEditId=null;weekDraft=draft;skippedWeekSlots=[];
  refreshPanel();
  $('#week-draft-heading').focus({preventScroll:true});
}

function updateWeekSlot(form){
  const old=weekSlots.find(slot=>slot.draftId===weekEditId);
  if(!old)return;
  const fields=new FormData(form);
  const edited={...old,date:fields.get('date'),start:timeMinutes(fields.get('start')),minutes:Number(fields.get('minutes')),edited:true};
  const slots=weekSlots.map(slot=>slot===old?edited:slot);
  const draft=currentWeekDraft(slots);
  if(!draft||draft.invalid.some(slot=>slot.date===edited.date)){
    const error=$('#week-slot-error');error.hidden=false;
    error.textContent='Choose an open time before the deadline that fits the daily limit and leaves the cooldown.';return;
  }
  weekSlots=slots;weekDraft=draft;weekEditId=null;refreshPanel();
  $(`[data-edit-week-slot="${edited.draftId}"]`)?.focus({preventScroll:true});
}

function approveWeekDay(date){
  const draft=currentWeekDraft(weekSlots);
  const slots=draft?.days.find(day=>day.date===date)?.slots;
  if(!slots?.length||draft.invalid.some(slot=>slot.date===date)){
    if(draft)weekDraft=draft;
    refreshPanel();
    ($('#week-draft-heading')||$('#draft-week-button')).focus({preventScroll:true});
    confirmChange('Some blocks no longer fit. Edit or skip them before approving.');
    return;
  }
  const tasks=taskIndex(), previous=new Map();
  let destination;
  for(const slot of slots){
    const task=tasks.get(slot.taskId);
    if(!previous.has(task)){
      previous.set(task,{blocks:task.blocks,finish:captureTaskChange(task,['blocks'])});
      task.blocks=[...(task.blocks||[])];
    }
    const block=addTaskBlock(task,date,timeValue(slot.start),slot.minutes);
    destination??={taskId:task.id,blockId:block.id,date};
    if(slot.occurrence)block.taskDay=slot.occurrence;
  }
  if(!persist()){
    for(const [task,{blocks}] of previous)task.blocks=blocks;
    return;
  }
  approvedWeekDays.set(date,(approvedWeekDays.get(date)||0)+slots.length);
  weekSlots=weekSlots.filter(slot=>slot.date!==date);
  weekDraft=currentWeekDraft(weekSlots);weekEditId=null;
  refreshTasks();refreshPanel();
  $('#week-draft-heading').focus({preventScroll:true});
  const undo=groupScheduleUndos([...previous.values()].map(({finish})=>finish()).filter(Boolean));
  const planningSession=weekPlanningSession;
  undo.afterApply=()=>{
    if(weekPlanningSession!==planningSession)return;
    const count=(approvedWeekDays.get(date)||0)-slots.length;
    if(count>0)approvedWeekDays.set(date,count);else approvedWeekDays.delete(date);
    const currentIds=new Set(weekSlots.map(slot=>slot.draftId));
    weekSlots=[...weekSlots,...slots.filter(slot=>!currentIds.has(slot.draftId))];
    weekDraft=currentWeekDraft(weekSlots);
    if(activePanel==='build-week')refreshPanel();
  };
  confirmChange(`${slots.length} focus ${slots.length===1?'block':'blocks'} added for ${shortScheduleDate(date)}.`,undo,undefined,destination);
}

let catchUpSettings,catchUpPreview;
function openCatchUp(anchor){
  catchUpSettings={days:3,limit:Math.min(90,state.studyCapacity),tomorrow:false,selected:new Map()};
  catchUpPreview=null;
  openPanel('catch-up',anchor);
}

function currentCatchUpWork(now){
  const locked=state.timer.mode==='focus'&&state.timer.status!=='idle'?(tradeoffLockedTask()||state.activeTask):null;
  return catchUpWork(gardenTasks(),state.history,taskIndex(),now,locked);
}

function currentCatchUpDraft(){
  const now=new Date(),timer=state.timer;
  const review=reviewDayCapacity(state,gardenTasks(),now);
  const timerEnd=timer.status==='running'?new Date(timer.endAt):null;
  const todayFrom=timerEnd&&+timerEnd>+now
    ?dayKey(timerEnd)===dayKey(now)?timerEnd.getHours()*60+timerEnd.getMinutes()+1:1440
    :0;
  return draftCatchUp({tasks:state.tasks,events:state.calendarEvents,availability:state.availability,
    ritualsForDate:date=>scheduledRituals(state.ritualSchedules,date,'timed').map(ritual=>{
      const {time,minutes}=state.ritualSchedules[ritual],start=timeMinutes(time);
      return {start,end:Math.min(1440,start+minutes)};
    }),
    todayCapacity:review.capacity,todayUsed:review.used,todayFrom,capacity:state.studyCapacity,
    cutoff:schedulingCutoff(),cooldown:state.planningCooldown},currentCatchUpWork(now),catchUpSettings.selected,catchUpSettings,now);
}

function catchUpMarkup(){
  const title=header('PLANNER','Catch-up plan');
  if(catchUpPreview){
    const {days,leftovers,skipped}=catchUpPreview,slots=days.flatMap(day=>day.slots);
    return `${title}<div class="catch-up">
      <div class="week-draft-summary"><h3 id="catch-up-heading" tabindex="-1">Restart draft</h3>
        <span>${slots.length} ${slots.length===1?'block':'blocks'} · ${minutesLabel(slots.reduce((sum,slot)=>sum+slot.minutes,0))}</span></div>
      ${skipped?`<p role="status">${skipped} ${skipped===1?'selection is':'selections are'} no longer overdue. Review your choices if needed.</p>`:''}
      <div class="week-draft-days">${days.map(({date,slots})=>`<section class="week-draft-day"><h3>${shortScheduleDate(date)}</h3>
        ${slots.length?`<ul>${slots.map(slot=>`<li><strong>${escape(slot.title)}</strong>
          <span>${timeLabel(slot.start)}–${slot.start+slot.minutes===1440?'midnight':timeLabel(slot.start+slot.minutes)} · ${minutesLabel(slot.minutes)}</span></li>`).join('')}</ul>`
          :'<p>No catch-up blocks.</p>'}</section>`).join('')}</div>
      ${leftovers.length?`<section class="week-draft-risks"><h4>Still to plan</h4><ul>${leftovers.map(item=>
        `<li><strong>${escape(item.title)}</strong><span>${minutesLabel(item.minutes)} · ${escape(item.reason)}</span></li>`).join('')}</ul></section>`:''}
      <div class="panel-actions"><button type="button" class="text-button" data-catch-up-review>Back to review</button>
        ${slots.length?`<button type="button" class="panel-primary" data-catch-up-apply>Add ${slots.length} ${slots.length===1?'block':'blocks'}</button>`:''}</div>
    </div>`;
  }
  const {days,limit,tomorrow,selected}=catchUpSettings;
  const work=currentCatchUpWork(new Date());
  const rows=work.map(({task,occurrence,overdue,source,minutes,booked,estimated,hold},index)=>{
    const prior=selected.get(task.id),checked=!hold&&prior?.occurrence===occurrence;
    const project=state.projects.find(project=>project.id===task.projectId);
    return `<li data-catch-up-task="${escape(task.id)}" data-occurrence="${occurrence||''}">
      <input type="checkbox" id="catch-up-task-${index}" ${checked?'checked':''} ${hold?'disabled':''} aria-describedby="catch-up-meta-${index}">
      <div><label for="catch-up-task-${index}">${escape(task.text)}</label><small id="catch-up-meta-${index}">
        ${source} · ${shortScheduleDate(overdue)}${project?` · ${escape(project.name)}`:''}${booked?` · ${minutesLabel(booked)} already booked`:''}
        ${hold?` · ${escape(hold)}`:task.snoozedUntil>dayKey()?` · Snoozed until ${shortScheduleDate(task.snoozedUntil)}`:''}
        ${hold?'':!minutes?' · No unbooked estimated time':!estimated?' · Suggested time without an estimate':''}
      </small></div>
      ${hold?'':`<label class="catch-up-minutes"><span>Min</span><input type="number" aria-label="Additional minutes for ${escape(task.text)}"
        min="1" max="1440" value="${checked?prior.minutes:minutes||15}" ${checked?'':'disabled'} required></label>`}
    </li>`;
  }).join('');
  return `${title}<div class="catch-up">
    ${rows?`<p>Choose what still matters and how much time to give it. Anything you leave unchecked stays on your task list.</p>
      <form id="catch-up-form">
        <div class="week-draft-settings">
          <label>Start<select name="start"><option value="today">Today</option><option value="tomorrow" ${tomorrow?'selected':''}>Tomorrow</option></select></label>
          <label>Days to plan<input type="number" name="days" min="1" max="7" value="${days}" required></label>
          <label>Extra minutes a day<input type="number" name="limit" min="15" max="1440" value="${limit}" required></label>
        </div>
        <ul class="catch-up-list">${rows}</ul>
        <p id="catch-up-error" role="alert" hidden></p>
        <div class="panel-actions"><button type="submit" class="panel-primary">Preview restart</button></div>
      </form>`:'<p>No overdue work or missed blocks to review.</p>'}
  </div>`;
}

function showCatchUpStage(){
  refreshPanel();
  const heading=$('#catch-up-heading')||$('#panel-title');
  heading.tabIndex=-1;
  heading.focus();
}

function previewCatchUp(form){
  const fields=new FormData(form);
  const selected=new Map([...form.querySelectorAll('[data-catch-up-task]')].flatMap(row=>
    row.querySelector('input:checked')?[[row.dataset.catchUpTask,{occurrence:row.dataset.occurrence||null,minutes:row.querySelector('input[type=number]').valueAsNumber}]]:[]));
  if(!selected.size){
    const error=$('#catch-up-error');
    error.hidden=false;error.textContent='Choose at least one task to include.';
    return;
  }
  catchUpSettings={days:Number(fields.get('days')),limit:Number(fields.get('limit')),tomorrow:fields.get('start')==='tomorrow',selected};
  catchUpPreview=currentCatchUpDraft();
  showCatchUpStage();
}

function saveCatchUp(){
  const draft=currentCatchUpDraft();
  if(JSON.stringify(draft)!==JSON.stringify(catchUpPreview)){
    catchUpPreview=draft;
    showCatchUpStage();
    toast('The schedule changed. Review the updated draft before adding blocks.');
    return;
  }
  const updated=new Map();
  const tasksById=taskIndex();
  const details=[];
  let destination;
  for(const {date,slots} of draft.days)for(const slot of slots){
    if(!updated.has(slot.taskId))updated.set(slot.taskId,structuredClone(tasksById.get(slot.taskId)));
    const block=addTaskBlock(updated.get(slot.taskId),date,timeValue(slot.start),slot.minutes);
    if(slot.occurrence)block.taskDay=slot.occurrence;
    destination??={taskId:slot.taskId,blockId:block.id,date};
    details.push({title:slot.title,before:'No catch-up block',after:undoSlot(date,slot.start,slot.minutes)});
  }
  if(!details.length)return;
  const changes={tasks:state.tasks.map(task=>updated.get(task.id)||task),calendarEvents:state.calendarEvents};
  const undo=withUndoDetails(captureCalendarChange(state,changes),details);
  if(!commitCalendarCopies(changes))return;
  closePanel(false);
  ($('[data-catch-up]')||$('#planner-heading')).focus({preventScroll:true});
  const label=`Added ${details.length} catch-up ${details.length===1?'block':'blocks'}.`;
  confirmChange(label,undo,label,destination);
}

let replanPreview,replanHeld,replanReleased,replanReleaseTentative=false,replanLostMinutes=0;
let reflowFields,reflowPreview;
function openCalendarReflow(button){
  const now=new Date(), today=dayKey(now);
  const day=dayKey(planner.calendarVisible()?leadingPlannerDay():planner.calendarAnchor());
  reflowFields={day:day<today?today:day,time:'12:00',delay:'25'};
  reflowPreview=null;
  openPanel('calendar-reflow',button);
}
function calendarReflowMarkup(){
  const {day,time,delay}=reflowFields,plan=reflowPreview;
  const range=(start,end)=>`${timeLabel(start)}–${end===1440?'midnight':timeLabel(end)}`;
  const rows=(items,next)=>items.map(item=>`<li><strong>${escape(item.title)}</strong>
    ${next?`<small>${range(item.start,item.end)} → ${range(item.to,item.to+item.minutes)}</small>
      <small>${item.minutes<item.end-item.start?`Shortened by ${item.end-item.start-item.minutes} min`:'Moved'}</small>`
      :`<small>${range(item.start,item.end)}</small>`}</li>`).join('');
  return `${header('CALENDAR','Reflow the afternoon')}
    <p>Enter when the commitment was supposed to end and how late it ran. Review the impact on the rest of the day before saving.</p>
    <form id="calendar-reflow-form">
      <label class="field-label" for="reflow-day">Date</label>
      <input id="reflow-day" name="day" type="date" min="${dayKey()}" value="${escape(day)}" required>
      <div class="ritual-goal-fields">
        <label class="field-label">Original end <input id="reflow-time" name="time" type="time" value="${escape(time)}" required></label>
        <label class="field-label">Minutes late <input id="reflow-delay" name="delay" type="number" min="1" max="180" value="${escape(delay)}" required></label>
      </div>
      <div id="calendar-reflow-result" tabindex="-1" aria-live="polite">
        ${!plan?'':plan.error?`<p role="alert">${escape(plan.error)}</p>`:`
          <p><strong>Delayed until ${plan.delayedEnd===1440?'midnight':timeLabel(plan.delayedEnd)}</strong></p>
          ${plan.conflicts.length?`<h3>Fixed overlaps</h3><p>These commitments stay in place.</p><ul class="availability-rules">${rows(plan.conflicts)}</ul>`:''}
          ${plan.moves.length?`<h3>Proposed changes</h3><ul class="availability-rules">${rows(plan.moves,true)}</ul>`:`<p>${plan.unplaced.length?'No changes fit before the cutoff.':'No blocks to move.'}</p>`}
          ${plan.unplaced.length?`<h3>Couldn’t fit</h3><p>These blocks keep their original times.</p><ul class="availability-rules">${rows(plan.unplaced)}</ul>`:''}`}
      </div>
      <div class="panel-actions">
        ${plan?.moves?.length?`<button type="submit" class="text-button" value="preview">Update preview</button>
          <button type="submit" id="calendar-reflow-apply" class="panel-primary" value="apply">Apply ${plan.moves.length} ${plan.moves.length===1?'change':'changes'}</button>`
          :'<button type="submit" class="panel-primary" value="preview">Preview changes</button>'}
      </div>
    </form>`;
}
function submitCalendarReflow(form,apply){
  const fields=Object.fromEntries(new FormData(form));
  const date=new Date(fields.day+'T00:00:00'),timer=state.timer;
  const plan=afternoonReflow({day:fields.day,from:timeMinutes(fields.time),delay:Number(fields.delay),
    tasks:state.tasks,events:state.calendarEvents,availability:state.availability,
    rituals:scheduledRituals(state.ritualSchedules,date,'timed').map(ritual=>{
      const {time,minutes}=state.ritualSchedules[ritual],start=timeMinutes(time);
      return {title:rituals[ritual].label,start,end:Math.min(1440,start+minutes)};
    }),
    focus:focusTotals(),locked:timer.mode==='focus'&&timer.status!=='idle'?(tradeoffLockedTask()||state.activeTask):null,
    protectedBlock:state.tomorrowPlan,cutoff:schedulingCutoff(),cooldown:state.planningCooldown});
  const matches=JSON.stringify(fields)===JSON.stringify(reflowFields)&&JSON.stringify(plan)===JSON.stringify(reflowPreview);
  reflowFields=fields;reflowPreview=plan;
  if(!apply||!matches||!plan.moves?.length){
    refreshPanel();
    $('#calendar-reflow-result').focus();
    if(apply&&!matches)toast('The draft changed. Review it again before applying.');
    return;
  }
  const tasks=[...state.tasks],calendarEvents=[...state.calendarEvents];
  for(const move of plan.moves){
    const {eventId,taskId,occurrence,blockId,to,minutes}=move;
    if(eventId){
      const index=calendarEvents.findIndex(item=>item.id===eventId);
      const start=+new Date(`${fields.day}T${timeValue(to)}`);
      calendarEvents[index]={...calendarEvents[index],start,end:start+minutes*60000};
    }else{
      const index=tasks.findIndex(item=>item.id===taskId),task=structuredClone(tasks[index]);
      moveTimedTaskBlock(task,occurrence,blockId,fields.day,[{to,minutes}]);
      if(!blockId)task.occurrenceMinutes={...task.occurrenceMinutes,[occurrence]:minutes};
      tasks[index]=task;
    }
  }
  const changes={tasks,calendarEvents};
  const undo=captureCalendarChange(state,changes);
  if(!commitCalendarCopies(changes))return;
  closePanel(false);
  $('#planner-heading').focus({preventScroll:true});
  confirmChange(`Reflowed ${plan.moves.length} calendar ${plan.moves.length===1?'block':'blocks'}.`,undo);
}
const availabilityDays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
let editingAvailabilityId='';
function availabilityMarkup(){
  const recurring=state.availability.filter(item=>!item.day);
  const rule=recurring.find(item=>item.id===editingAvailabilityId);
  const rows=recurring.map(item=>`<li><span><strong>${escape(item.name)}</strong><small>${item.days.map(day=>availabilityDays[day]).join(', ')} ·
    ${item.allDay?'All day':`${timeLabel(timeMinutes(item.start))}–${timeLabel(timeMinutes(item.end))}${item.end<item.start?' next day':''}`}</small></span>
    <button type="button" class="text-button" data-edit-availability="${escape(item.id)}" aria-label="Edit ${escape(item.name)}">Edit</button></li>`).join('');
  return `${header('CALENDAR','Recurring availability')}
    <p>Build my week, Plan tomorrow, and Replan today leave these times free.</p>
    ${rows?`<ul class="availability-rules">${rows}</ul>`:''}
    <form id="availability-form">
      <label class="field-label" for="availability-name">Block name</label><input id="availability-name" name="name" maxlength="60" required placeholder="Work hours" value="${escape(rule?.name)}">
      <fieldset class="availability-days"><legend>Repeat on</legend>${availabilityDays.map((name,index)=>
        `<label><input type="checkbox" name="day" value="${index}" ${rule?.days.includes(index)?'checked':''}> ${name}</label>`).join('')}</fieldset>
      <label class="availability-all-day"><input type="checkbox" name="allDay" ${rule?.allDay?'checked':''}> All day</label>
      <div class="ritual-goal-fields" id="availability-times" ${rule?.allDay?'hidden':''}>
        <label class="field-label">Starts<input type="time" name="start" value="${rule?.start||'18:00'}" ${rule?.allDay?'disabled':''} required></label>
        <label class="field-label">Ends<input type="time" name="end" value="${rule?.end||'23:00'}" ${rule?.allDay?'disabled':''} required></label>
      </div>
      <p class="panel-subtle">An earlier end time continues into the next day.</p>
      <p class="event-error" role="alert" hidden></p>
      <div class="panel-actions">${rule?'<button type="button" class="text-button" id="new-availability">New block</button><button type="submit" value="remove" class="text-button" formnovalidate>Remove block</button>':''}
        <button type="submit" class="panel-primary">${rule?'Save changes':'Add unavailable time'}</button></div>
    </form>`;
}
function saveAvailability(form,remove){
  const fields=new FormData(form),previous=state.availability,id=editingAvailabilityId;
  if(id&&!previous.some(rule=>rule.id===id))return;
  if(remove&&id)state.availability=previous.filter(rule=>rule.id!==id);
  else{
    const [rule]=loadAvailability([{id:id||crypto.randomUUID(),name:fields.get('name'),days:fields.getAll('day').map(Number),
      allDay:fields.has('allDay'),start:fields.get('start'),end:fields.get('end')}]);
    if(!rule){
      const error=form.querySelector('[role="alert"]');error.hidden=false;
      error.textContent='Enter a name, choose at least one day, and use distinct start and end times for a timed block.';return;
    }
    state.availability=id?previous.map(item=>item.id===id?rule:item):[...previous,rule];
  }
  if(!persist()){state.availability=previous;return;}
  editingAvailabilityId='';refreshPanel();$('#availability-name').focus();
  confirmChange(remove?'Unavailable time removed.':'Unavailable time saved.');
}
function currentReplan(releaseTentative=replanReleaseTentative,now=new Date()){
  const locked=tradeoffLockedTask();
  const cutoff=timeMinutes(state.replanCutoff)||24*60;
  return replanToday(gardenTasks(),state.calendarEvents,now,locked,{
    releaseTentative,cutoff,focus:focusTotals(),availability:state.availability,cooldown:state.planningCooldown,lostMinutes:replanLostMinutes
  });
}
function rebuildReplan(){
  const now=new Date();
  replanHeld=currentReplan(false,now);
  replanReleased=replanHeld.tentative?.length?currentReplan(true,now):replanHeld;
  replanPreview=replanReleaseTentative?replanReleased:replanHeld;
}
let tradeoffTaskId='', tradeoffPreview=[];
function tradeoffLockedTask(){
  const timer=state.timer;
  return timer.block?.taskId||(timer.mode==='focus'&&timer.id?(timer.replay?.at(-1)?.taskId||timer.taskSnapshot?.id):null);
}
function tradeoffChoices(now){
  const today=dayKey(now);
  const tasks=gardenTasks(), locked=tradeoffLockedTask();
  const occupied=new Set(calendarBlocks(tasks,now).filter(block=>openFocusBlock(block)&&
    block.end>now.getHours()*60+now.getMinutes()).map(block=>block.task.id));
  const byId=taskIndex();
  return tasks.filter(task=>!task.done&&!task.waitingFor&&task.id!==locked&&!occupied.has(task.id)&&!unfinishedPrerequisites(task,byId).length&&
    !taskStartsLater(task,today)&&!(task.snoozedUntil>today)&&!(task.deadline&&task.deadline<today)&&
    (!task.repeat||task.repeat==='none'||taskStatus(task,now)==='todo'));
}
function findTradeoffs(now=new Date()){
  const task=tradeoffChoices(now).find(item=>item.id===tradeoffTaskId);
  if(!task)return [];
  return todayTradeoffs({task,tasks:gardenTasks(),events:state.calendarEvents,availability:state.availability,focus:focusTotals(),
    locked:tradeoffLockedTask(),
    cutoff:schedulingCutoff(),capacity:state.studyCapacity,cooldown:state.planningCooldown,
    protectedBlock:state.tomorrowPlan},now);
}
function tradeoffsMarkup(){
  const now=new Date(), choices=tradeoffChoices(now), today=dayKey(now);
  const options=tradeoffPreview.map(({parts,move},index)=>{
    const moved=move?.parts[0];
    return `<li><strong>${move?'Move '+escape(move.title):parts.length>1?'Split into two sessions':'Use an open slot'}</strong>
      <span>New focus · ${parts.map(part=>`${timeLabel(part.start)}–${timeLabel(part.start+part.minutes)}`).join(' + ')}</span>
      ${move?`<span>${escape(move.title)} · ${timeLabel(move.from)}–${timeLabel(move.from+moved.minutes)} → ${move.day===today?'today':'tomorrow'} ${timeLabel(moved.to)}–${timeLabel(moved.to+moved.minutes)}</span>`:''}
      <button type="button" class="panel-primary" data-apply-tradeoff="${index}">Apply option ${index+1}</button></li>`;
  }).join('');
  return `${header('CALENDAR','Fit a task today')}
    <p>Compare ways to make room before ${timeLabel(schedulingCutoff())}. Options respect availability and your daily study limit.</p>
    ${choices.length?`<form id="tradeoff-form"><label for="tradeoff-task">Task to fit</label><select name="task" id="tradeoff-task" required>
      <option value="">Choose a task</option>${choices.map(task=>`<option value="${escape(task.id)}" ${task.id===tradeoffTaskId?'selected':''}>${escape(task.text)} · ${minutesLabel(task.estimate||60)}</option>`).join('')}</select>
      <button class="panel-primary">Compare options</button></form>`:'<p>No ready, unscheduled tasks to fit today.</p>'}
    ${options?`<ol class="tradeoff-options">${options}</ol>`:tradeoffTaskId?'<p id="tradeoff-empty">No option fits today within your current limits.</p>':''}`;
}
function applyTradeoff(index){
  checkCompletion();
  const option=tradeoffPreview[index], now=new Date(), today=dayKey(now), current=findTradeoffs(now);
  if(!option||!current.some(item=>JSON.stringify(item)===JSON.stringify(option))){
    tradeoffPreview=current;refreshPanel();$('#tradeoff-task')?.focus();
    confirmChange('The schedule changed. Review the updated options.');return;
  }
  const task=state.tasks.find(item=>item.id===tradeoffTaskId), displaced=option.move&&state.tasks.find(item=>item.id===option.move.taskId);
  const previousEvents=state.calendarEvents;
  const event=previousEvents.find(item=>item.id===option.move?.eventId);
  let movedEvent;
  if(event){
    const start=+new Date(`${option.move.day}T${timeValue(option.move.parts[0].to)}`);
    movedEvent={...event,start,end:start+event.end-event.start};
    state.calendarEvents=previousEvents.map(item=>item===event?movedEvent:item);
  }
  const finishAdd=captureTaskChange(task,['blocks']);
  const finishMove=displaced&&captureTaskChange(displaced,['date','time','blocks','occurrenceTimes']);
  if(displaced)applyCalendarReplan(displaced,today,option.move);
  for(const part of option.parts){
    const block=addTaskBlock(task,today,timeValue(part.start),part.minutes);
    if(task.repeat&&task.repeat!=='none')block.taskDay=today;
  }
  const undoAdd=finishAdd(),undoMove=finishMove&&finishMove();
  const undo=latest=>{
    // Check both records before changing either one.
    const copy={tasks:structuredClone(latest.tasks.filter(item=>item.id===task.id||item.id===displaced?.id))};
    if(!undoAdd(copy)||undoMove&&!undoMove(copy))return false;
    if(movedEvent&&JSON.stringify(latest.calendarEvents.find(item=>item.id===event.id))!==JSON.stringify(movedEvent))return false;
    if(movedEvent)latest.calendarEvents=latest.calendarEvents.map(item=>item.id===event.id?structuredClone(event):item);
    undoAdd(latest);undoMove?.(latest);return true;
  };
  undo.previewSchedule=undo;
  withUndoDetails(undo,[...undoAdd.details,...(undoMove?.details||[]),...(movedEvent?[{title:event.title,before:undoEventTime(event),after:undoEventTime(movedEvent)}]:[])]);
  if(!persist()){undo(state);return;}
  closePanel(false);refreshTasks();
  if(workspace==='calendar'){
    if(!planner.calendarVisible())planner.setCalendarLayout('day',now);
    scrollCalendarTo(now,Math.max(0,option.parts[0].start-30));
  }
  $('[data-open-tradeoffs]')?.focus({preventScroll:true});
  confirmChange(option.move?`Scheduled ${task.text} and moved ${option.move.title}.`:`Scheduled ${task.text}.`,undo);
}
function replanAlternativesMarkup(plan){
  if(!plan.alternatives?.length)return '';
  const labels={first:'Shorten to a first step',split:'Split the block',optional:'Move an optional block'};
  const times=move=>`${move.day===plan.day?'Today':'Tomorrow'} · ${move.parts.map(({to,minutes})=>
    `${timeLabel(to)}–${timeLabel(to+minutes)}`).join(' + ')}`;
  return `<section class="replan-alternatives" aria-labelledby="replan-alternatives-title">
    <h3 id="replan-alternatives-title">Make room today</h3>
    <p>Each option applies on its own. Your other suggested moves stay pending.</p>
    ${plan.alternatives.map((block,index)=>`<details>
      <summary><strong>${escape(block.title)}</strong> <small>${timeLabel(block.from)}–${timeLabel(block.from+block.minutes)} originally · ${block.choices.length} ${block.choices.length===1?'option':'options'}</small></summary>
      <div class="replan-alternative-options">${block.choices.map((choice,option)=>{
        const {kind,move,displaced,remaining,step}=choice;
        const releases=replanReleases([move,move.continuation,displaced].filter(Boolean));
        return `<article><h4>${labels[kind]}</h4><p>${times(move)}${move.continuation?`<br>${times(move.continuation)}`:''}</p>
          ${remaining?`<p>${step?`First step · ${escape(step)}. `:''}${minutesLabel(remaining)} of this booking stays unscheduled. The task stays open and keeps its estimate.</p>`:''}
          ${displaced?`<p>Moves <strong>${escape(displaced.title)}</strong> from today at ${timeLabel(displaced.from)} to ${times(displaced).replace(' · ',' at ')}.</p>`:''}
          ${releases.length?`<p>Releases ${releases.map(item=>`${escape(item.title)} · ${escape(undoEventTime(item))}`).join(', ')}.</p>`:''}
          <button type="button" data-replan-alternative="${index}:${option}" aria-label="Apply ${labels[kind].toLowerCase()} for ${escape(block.title)}">Apply this option</button></article>`;
      }).join('')}</div></details>`).join('')}
  </section>`;
}
function replanMarkup(){
  const {day,moves,unplaced,pinned=[],lostFrom,lostUntil}=replanPreview;
  const tentativeControls=replanHeld.tentative?.length?`<section class="replan-tentative">
    <h3>Tentative bookings</h3>
    <div class="replan-tentative-options" role="group" aria-label="Tentative time">
      ${[[false,'Hold time',replanHeld],[true,'Release time',replanReleased]].map(([release,label,plan])=>
        `<button type="button" data-replan-tentative="${release?'release':'hold'}" aria-pressed="${release===replanReleaseTentative}"><strong>${label}</strong><small>${plan.moves.filter(move=>move.day===day).length} today · ${plan.moves.filter(move=>move.day!==day).length} tomorrow${plan.unplaced.length?` · ${plan.unplaced.length} don’t fit`:''}</small></button>`).join('')}
    </div>
    <p>${replanReleaseTentative?'Applying a move clears only the tentative bookings that move needs. Released tasks stay open.':'Tentative bookings keep their time in these suggestions.'}</p>
  </section>`:'';
  const releaseLabel=release=>`${escape(release.title)} · ${escape(undoEventTime(release))}`;
  const date=new Date(day+'T12:00:00').toLocaleDateString([],{dateStyle:'long'});
  const optionalByKey=new Map(moves.filter(move=>move.releasedMinutes).map(move=>[calendarFocusKey(move.taskId,day,move.blockId),move.title]));
  const selectedStatus=replanSelectionSummary(moves,moves);
  const timingNote=move=>[
    move.startAfter?`Available from ${shortScheduleDate(move.startAfter)}`:'',
    move.deadline?`Due ${shortScheduleDate(move.deadline)}`:''
  ].filter(Boolean).join(' · ');
  const proposed=moves.map((move,index)=>`<li><label>
    <input type="checkbox" name="move" value="${index}" checked>
    <span><strong>${escape(move.title)}${move.optional?' <span class="task-optional-badge">Optional</span>':''}</strong><small>Originally ${timeLabel(move.from)} · ${move.minutes} min</small>
      <small>${move.day===day?'Today':'Tomorrow'} · ${move.parts.map(part=>`${timeLabel(part.to)}–${timeLabel(part.to+part.minutes)}`).join(' + ')}</small>
      ${move.startAfter?`<small>${escape(timingNote(move))}</small>`:''}
      ${move.releases?.length?`<small class="replan-release-list">Releases ${move.releases.map(releaseLabel).join(' · ')}</small>`:''}
      ${move.releasedMinutes?`<small>${minutesLabel(move.releasedMinutes)} of today’s schedule moves out of the way.</small>`:''}
      ${move.requires?`<small>Requires moving ${escape(move.requires.map(key=>optionalByKey.get(key)).join(', '))}.</small>`:''}</span>
  </label></li>`).join('');
  const noRoom=unplaced.map(move=>`<li>${escape(move.title)} · ${move.minutes} min${move.startAfter?` · ${escape(timingNote(move))}`:''}</li>`).join('');
  const durationFor=target=>moves.filter(move=>move.day===target).reduce((sum,move)=>sum+move.minutes,0);
  const rest=lostFrom!==undefined?`<div class="replan-recovery-summary">
    <strong>Review recovery · ${timeLabel(lostFrom)}–${timeLabel(lostUntil)}</strong>
    <p>${minutesLabel(durationFor(day))} fit today · ${minutesLabel(durationFor(dayKey(shiftDay(new Date(day+'T12:00:00'),1))))} fit tomorrow</p>
  </div>`:'';
  return `${header(escape(date),'Replan today')}
    <form id="replan-cutoff-form">
      <div><label for="replan-lost-minutes">Minutes lost</label><input type="number" id="replan-lost-minutes" name="lostMinutes" min="0" max="1440" step="1" value="${replanLostMinutes||''}" placeholder="All missed work"></div>
      <div><label for="replan-cutoff">Stop scheduling at</label><input type="time" id="replan-cutoff" name="cutoff" value="${state.replanCutoff}" required></div>
      <button type="submit" class="text-button">Update suggestions</button>
    </form>
    ${tentativeControls}
    ${rest}
    ${replanAlternativesMarkup(replanPreview)}
    ${moves.length?'<p>Choose which blocks to move. Each keeps its original duration.</p>':''}
    ${moves.length?`<form id="replan-form"><ul class="replan-moves">${proposed}</ul>${selectedStatus?`<p data-replan-selection role="status">${escape(selectedStatus)}</p>`:''}<div class="panel-actions"><button type="submit" class="panel-primary">Apply selected moves</button></div></form>`:''}
    ${unplaced.length?`<div class="replan-unplaced"><h3>Couldn’t fit these blocks</h3><ul>${noRoom}</ul></div>`:''}
    ${pinned.length?`<div class="replan-pinned"><h3>Pinned in place</h3><ul>${pinned.map(block=>`<li>${escape(block.title)} · ${timeLabel(block.from)}</li>`).join('')}</ul></div>`:''}
    ${!moves.length&&!unplaced.length?`<p>${pinned.length?'No other missed blocks to move.':lostFrom===undefined?'No missed blocks for unfinished tasks today.':'No unfinished blocks to move in this window.'}</p>`:''}`;
}
function replanSelectionSummary(moves,selected){
  const count=replanReleases(selected).length;
  const tentative=count?`${count} tentative ${count===1?'booking will':'bookings will'} be released.`:'';
  if(!moves.some(move=>move.releasedMinutes))return tentative;
  const released=selected.reduce((sum,move)=>sum+(move.releasedMinutes||0),0);
  const optional=released?`${minutesLabel(released)} of optional bookings shift out of today’s planning window with these selections.`:'No optional bookings will shift out of today’s planning window.';
  return [tentative,optional].filter(Boolean).join(' ');
}
function replanSettingsMatch(){
  const fields=$('#replan-cutoff-form').elements;
  return fields.lostMinutes.validity.valid&&Number(fields.lostMinutes.value)===replanLostMinutes&&fields.cutoff.value===state.replanCutoff;
}
function updateReplanApply(){
  const form=$('#replan-form');
  const ready=replanSettingsMatch();
  for(const button of visiblePanel().querySelectorAll('[data-replan-alternative]'))button.disabled=!ready;
  if(!form)return;
  const {day,moves}=replanPreview;
  const selected=new FormData(form).getAll('move').map(index=>moves[Number(index)]).filter(Boolean);
  const keys=new Set(selected.map(move=>calendarFocusKey(move.taskId,day,move.blockId)));
  const blocked=selected.find(move=>move.requires?.some(key=>!keys.has(key)));
  const status=form.querySelector('[data-replan-selection]');
  if(status)status.textContent=blocked?`Select the optional moves required for “${blocked.title}”, or uncheck that move.`:replanSelectionSummary(moves,selected);
  form.querySelector('[type="submit"]').disabled=!selected.length||Boolean(blocked)||!ready;
}
function replanReleases(moves){
  const identity=release=>JSON.stringify([release.eventId,release.taskId,release.blockId,release.occurrence]);
  return [...new Map(moves.flatMap(move=>(move.releases||[]).map(release=>[identity(release),release]))).values()];
}
function refreshChangedReplan(){
  rebuildReplan();
  refreshPanel();
  const title=$('#panel-title');
  title.tabIndex=-1;
  title.focus({preventScroll:true});
  confirmChange('Today’s schedule changed. Review the updated suggestions.');
}
function chooseReplanAlternative(index){
  if(!replanSettingsMatch())return;
  const [row,option]=index.split(':').map(Number);
  const choice=replanPreview.alternatives?.[row]?.choices[option];
  if(!choice)return;
  const current=currentReplan();
  if(current.day!==replanPreview.day||!current.alternatives?.some(item=>
    item.choices.some(value=>JSON.stringify(value)===JSON.stringify(choice)))){
    refreshChangedReplan();return;
  }
  const selected=choice.displaced?[choice.displaced,choice.move]:[choice.move];
  commitReplanMoves(current.day,selected,choice);
}
function applyReplan(form){
  updateReplanApply();
  if(form.querySelector('[type="submit"]').disabled)return;
  const selected=new FormData(form).getAll('move').map(index=>replanPreview.moves[Number(index)]).filter(Boolean);
  if(!selected.length)return;
  const current=currentReplan();
  const currentMoves=new Set(current.moves.map(move=>JSON.stringify(move)));
  if(current.day!==replanPreview.day||selected.some(move=>!currentMoves.has(JSON.stringify(move)))){
    refreshChangedReplan();return;
  }
  commitReplanMoves(current.day,selected);
}
function commitReplanMoves(day,selected,alternative){
  const scheduled=selected.flatMap(move=>[move,...(move.continuation?[move.continuation]:[])]);
  const releases=replanReleases(scheduled);
  const taskIds=new Set([...selected.map(move=>move.taskId),...releases.map(release=>release.taskId)]);
  const eventIds=new Set(releases.map(release=>release.eventId));
  const changes={tasks:state.tasks.map(task=>taskIds.has(task.id)?structuredClone(task):task),
    calendarEvents:state.calendarEvents.map(event=>eventIds.has(event.id)?structuredClone(event):event)};
  for(const release of releases){
    if(release.eventId){
      const event=changes.calendarEvents.find(item=>item.id===release.eventId);
      if(repeats(event))event.excludedDays=[...(event.excludedDays||[]),release.occurrence];
      else event.skippedOccurrence=true;
    }else{
      const task=changes.tasks.find(item=>item.id===release.taskId);
      if(!releaseTentativeTaskBooking(task,release.blockId,release.occurrence))return;
    }
  }
  for(const move of selected){
    const task=changes.tasks.find(item=>item.id===move.taskId);
    if(alternative?.move===move)applyReplanAlternative(task,day,move);
    else moveTimedTaskBlock(task,day,move.blockId,move.day,move.parts);
  }
  const details=[...selected.map(move=>({title:move.title,before:undoSlot(day,move.from,move.minutes),
    after:[move,move.continuation].filter(Boolean).flatMap(item=>
      item.parts.map(part=>undoSlot(item.day,part.to,part.minutes))).join('\n')})),
    ...releases.map(item=>({title:item.title,before:undoEventTime(item),after:'Tentative time released'}))];
  const undo=withUndoDetails(captureCalendarChange(state,changes),details);
  if(!undo||!commitCalendarCopies(changes))return;
  closePanel(false);
  if(workspace==='calendar'){
    const first=selected.slice().sort((a,b)=>a.day.localeCompare(b.day)||a.to-b.to)[0];
    const date=new Date(first.day+'T12:00:00');
    if(planner.calendarVisible())scrollCalendarTo(date,Math.max(0,first.to-30));
    else planner.jumpMonth(date);
  }
  ($('[data-replan-today]')||$('#planner-heading')).focus({preventScroll:true});
  const message=alternative?.kind==='first'?'Booked a shorter first step.':alternative?.kind==='split'?'Split the missed block.':
    alternative?.kind==='optional'?'Moved the optional block and booked the missed work.':
      `Moved ${selected.length} ${selected.length===1?'block':'blocks'}.`;
  confirmChange(`${message}${releases.length?` Released ${releases.length} tentative ${releases.length===1?'booking':'bookings'}.`:''}`,undo);
}
function tomorrowPinFor(day){
  return [state.tomorrowPin,state.tomorrowPlan].find(item=>item?.day===day);
}
function tomorrowChoices(date,tasks=gardenTasks()){
  const tasksById=taskIndex();
  const unfinished=focusTaskQueue(tasks,new Date(),[],tasksById);
  const next=focusTaskQueue(tasks,date,[],tasksById);
  const available=new Set(next.map(task=>task.id));
  const day=dayKey(date);
  const carry=unfinished.filter(task=>!taskStartsLater(task,day)&&(!task.repeat||task.repeat==='none'||available.has(task.id)));
  return {unfinished,choices:[...new Set([...carry,...next])]};
}

function tomorrowTaskMinutes(task,date){
  const block=firstTaskBlock(task,date,state.tomorrowPlan);
  return task.estimate||(block&&calendarTaskBlock(task,block.blockId,block.occurrence)?.minutes)||0;
}

function tomorrowFallbackChoices(task,date,choices){
  if(!task)return [];
  const mainMinutes=tomorrowTaskMinutes(task,date)||Math.max(1,Math.round(state.settings.focus));
  return choices.filter(item=>item.id!==task.id).map(item=>({task:item,minutes:tomorrowTaskMinutes(item,date)}))
    .filter(item=>item.minutes>0&&item.minutes<mainMinutes);
}

function tomorrowFallback(task,date,id,now=new Date()){
  if(!task||!id)return null;
  const tasks=gardenTasks(),fallback=tomorrowFallbackChoices(task,date,tomorrowChoices(date,tasks).choices).find(item=>item.task.id===id);
  if(!fallback)return null;
  const minutes=tomorrowTaskMinutes(task,date)||Math.max(1,Math.round(state.settings.focus));
  return {...fallback,...morningFallbackPlan(state,tasks,date,task,minutes,fallback.minutes,now)};
}

function pinnedMorningFallback(main,now){
  const day=dayKey(now),pin=tomorrowPinFor(day),id=pin?.taskId===main.id?pin.fallbackTaskId:null;
  if(!id)return null;
  const key=JSON.stringify([main.id,id,Math.ceil(+now/60000)]);
  if(morningFallbackCache?.state!==state||morningFallbackCache.key!==key){
    morningFallbackCache={state,key,preview:tomorrowFallback(main,now,id,now)};
  }
  return morningFallbackCache.preview;
}

function fallbackSlotLabel(slot,day){
  return `${slot.day===day?'':`${shortScheduleDate(slot.day)} · `}${timeLabel(slot.start)}–${slot.end===1440?'midnight':timeLabel(slot.end)}`;
}

function fallbackPreviewRows(fallback){
  if(!fallback)return [];
  const {task,minutes,short,day,first,next,fallbackFits}=fallback;
  const rows=[];
  if(short)rows.push({label:'First opening',text:first?`${fallbackSlotLabel(first,day)} · ${minutesLabel(first.end-first.start)} available, too short for the main task`:'No open time that day.'});
  rows.push({label:'Shorter fallback',text:`${task.text} · ${minutesLabel(minutes)}${short&&first?(fallbackFits?' · Fits the first opening':' · Needs a longer opening'):''}`});
  if(short)rows.push({label:next?.booked?'Main task booked':'Next slot for main task',
    text:next?fallbackSlotLabel(next,day):'No full slot found in the next week.'});
  return rows;
}

function tomorrowFallbackOptions(task,date,choices,selected){
  return '<option value="">No fallback</option>'+tomorrowFallbackChoices(task,date,choices).map(({task,minutes})=>
    `<option value="${escape(task.id)}" ${selected===task.id?'selected':''}>${escape(task.text)} · ${minutesLabel(minutes)}</option>`).join('');
}
function morningPreview(task,date,id='',fallbackId){
  if(!task)return '';
  const {booked,following,nextStep}=firstTaskMorning(task,date,gardenTasks(),state.calendarEvents,state.tomorrowPlan);
  const pin=tomorrowPinFor(dayKey(date)),source=pin?.taskId===task.id?pin.journalAction:null;
  const backup=tomorrowFallback(task,date,fallbackId??(pin?.taskId===task.id?pin.fallbackTaskId:null));
  return `<div class="morning-preview"${id?` id="${id}"`:''}>
    <h4 tabindex="-1">Morning preview</h4>
    <dl>
      ${source?`<div><dt>First action</dt><dd>${escape(source.quote)} ${journalPassageLink(source)}</dd></div>`:''}
      <div><dt>Next step</dt><dd class="morning-next-step">${escape(nextStep||'No next step saved.')}</dd></div>
      <div><dt>Booked time</dt><dd>${booked?escape(calendarBlockTimeLabel({},booked)):'No time booked.'}</dd></div>
      <div><dt>${booked?'Following commitment':'First timed commitment'}</dt><dd>${following?`<strong>${escape(clockFormat.format(following.start))}</strong> · ${escape(following.title)}`:
        booked?'No later timed commitment tomorrow.':'No timed commitments tomorrow.'}</dd></div>
      ${fallbackPreviewRows(backup).map(row=>`<div><dt>${row.label}</dt><dd>${escape(row.text)}</dd></div>`).join('')}
    </dl>
  </div>`;
}
function tomorrowBlockDefaults(task,date){
  const previous=state.tomorrowPlan?.day===dayKey(date)?state.tomorrowPlan:null;
  const existing=firstTaskBlock(task,date,previous);
  if(existing&&(!taskDeadlineTime(task)||!deadlineBookingWarning(task,dayKey(date),existing.start,existing.end-existing.start))&&!unavailableRanges(state.availability,date).some(range=>range.start<existing.end&&range.end>existing.start)){
    return {start:existing.start,minutes:existing.end-existing.start};
  }
  const minutes=task?.estimate||Math.max(1,Math.round(state.settings.focus));
  return {start:tomorrowSuggestedStart(task,date,minutes),minutes};
}
function tomorrowSuggestedStart(task,date,minutes){
  if(!task||!Number.isInteger(minutes)||minutes<1)return null;
  return morningFallbackPlan(state,gardenTasks(),date,task,minutes,0,new Date(),0).next?.start??null;
}
function planTomorrowMarkup(){
  const date=shiftDay(new Date(),1),day=dayKey(date),{unfinished,choices}=tomorrowChoices(date);
  const pin=tomorrowPinFor(day);
  const selected=choices.find(task=>task.id===pin?.taskId)||choices[0];
  const {start,minutes}=tomorrowBlockDefaults(selected,date);
  return `${header(escape(date.toLocaleDateString([],{dateStyle:'full'})),'Plan tomorrow')}
    <div class="tomorrow-review"><h3>Unfinished today <span>${unfinished.length}</span></h3>
      ${unfinished.length?`<ul>${unfinished.map(task=>`<li>${escape(task.text)}</li>`).join('')}</ul>`:'<p>You have no unfinished tasks for today.</p>'}
    </div>
    ${choices.length?`<form id="plan-tomorrow-form" data-day="${day}">
      <label class="field-label" for="tomorrow-task">Tomorrow’s first task</label>
      <select name="taskId" id="tomorrow-task" required>${choices.map(task=>`<option value="${escape(task.id)}" ${task===selected?'selected':''}>${escape(task.text)}</option>`).join('')}</select>
      <label class="field-label" for="tomorrow-fallback">Shorter fallback <span>(optional)</span></label>
      <select name="fallbackTaskId" id="tomorrow-fallback">${tomorrowFallbackOptions(selected,date,choices,pin?.fallbackTaskId)}</select>
      <div id="tomorrow-morning-preview" aria-live="polite">${morningPreview(selected,date)}</div>
      <div class="ritual-goal-fields">
        <label class="field-label" for="tomorrow-start">Start time<input name="start" id="tomorrow-start" type="time" required value="${start===null?'':timeValue(start)}"></label>
        <label class="field-label" for="tomorrow-minutes">Focus minutes<input name="minutes" id="tomorrow-minutes" type="number" min="1" max="1440" required value="${minutes}"></label>
      </div>
      <button type="button" class="text-button" id="tomorrow-find-slot">Find open time</button>
      <p class="event-error" role="alert" ${start===null?'':'hidden'}>${start===null?'No open time fits that duration. Try a shorter block.':''}</p>
      <div class="panel-actions"><button type="button" class="text-button" id="pin-tomorrow-task">Pin first task</button><button class="panel-primary">Reserve focus block</button></div>
      <p id="tomorrow-pin-status" ${pin&&selected?.id===pin.taskId?'':'hidden'}>First task pinned for ${escape(shortScheduleDate(day))}.</p>
      <p id="tomorrow-pin-status" ${pin&&selected?.id===pin.taskId?'':'hidden'}>${pin?.fallbackTaskId?'First task and fallback pinned':'First task pinned'} for ${escape(shortScheduleDate(day))}.</p>
    </form>`:'<p>Add a task in Planner to choose what to focus on tomorrow.</p>'}`;
}
function pinTomorrowTask(form){
  const date=shiftDay(new Date(),1),day=dayKey(date);
  const taskId=form.elements.taskId.value,fallbackTaskId=form.elements.fallbackTaskId.value;
  const choices=tomorrowChoices(date).choices,task=choices.find(item=>item.id===taskId);
  if(day!==form.dataset.day||!task){
    toast('Reopen Plan tomorrow to choose an available task.');return;
  }
  if(fallbackTaskId&&!tomorrowFallbackChoices(task,date,choices).some(item=>item.task.id===fallbackTaskId)){
    toast('Choose a fallback that’s shorter than the first task.');return;
  }
  const undo=saveTomorrowPin(taskId,day,undefined,fallbackTaskId);
  if(!undo)return;
  syncTomorrowFallback(form);confirmChange(fallbackTaskId?'First task and fallback pinned for tomorrow.':'First task pinned for tomorrow.',undo);
}
function tomorrowPinRecord(taskId,day,journalAction,fallbackTaskId){
  const previous=state.tomorrowPin;
  const keep=previous?.day===day&&previous.taskId===taskId?previous:null;
  const source=journalAction||keep?.journalAction, fallback=fallbackTaskId??keep?.fallbackTaskId;
  return {day,taskId,...(source?{journalAction:source}:{}),...(fallback&&fallback!==taskId?{fallbackTaskId:fallback}:{})};
}
function saveTomorrowPin(taskId,day,journalAction,fallbackTaskId){
  const previous=state.tomorrowPin,next=tomorrowPinRecord(taskId,day,journalAction,fallbackTaskId);
  if(JSON.stringify(previous)===JSON.stringify(next))return null;
  state.tomorrowPin=next;
  if(!persist()){state.tomorrowPin=previous;return null;}
  return latest=>{
    if(JSON.stringify(latest.tomorrowPin)!==JSON.stringify(next))return false;
    latest.tomorrowPin=previous;return true;
  };
}
function updateTomorrowSlot(form,useDefaults){
  const date=new Date(form.dataset.day+'T00:00:00');
  const task=gardenTasks().find(item=>item.id===form.elements.taskId.value);
  const suggestion=useDefaults?tomorrowBlockDefaults(task,date):{
    start:form.elements.minutes.checkValidity()?tomorrowSuggestedStart(task,date,form.elements.minutes.valueAsNumber):null
  };
  if(useDefaults){
    form.elements.minutes.value=suggestion.minutes;
    syncTomorrowFallback(form);
  }
  form.elements.start.value=suggestion.start===null?'':timeValue(suggestion.start);
  const error=form.querySelector('.event-error');
  error.hidden=suggestion.start!==null;
  error.textContent='No open time fits that duration. Try a shorter block.';
}
function syncTomorrowFallback(form,restore=false){
  if(!form)return;
  const date=new Date(form.dataset.day+'T00:00:00'),choices=tomorrowChoices(date).choices;
  const task=choices.find(item=>item.id===form.elements.taskId.value);
  const pin=tomorrowPinFor(form.dataset.day),field=form.elements.fallbackTaskId;
  const selected=restore?(pin?.taskId===task?.id?pin?.fallbackTaskId:''):field.value;
  field.innerHTML=tomorrowFallbackOptions(task,date,choices,selected);
  $('#tomorrow-morning-preview').innerHTML=morningPreview(task,date,'',field.value);
  const status=$('#tomorrow-pin-status');
  status.hidden=!task||pin?.taskId!==task.id||(pin?.fallbackTaskId||'')!==field.value;
  status.textContent=`${field.value?'First task and fallback pinned':'First task pinned'} for ${shortScheduleDate(form.dataset.day)}.`;
}
function saveTomorrowPlan(form){
  const date=shiftDay(new Date(),1),previous=state.tomorrowPlan,error=form.querySelector('.event-error');
  const previousPin=state.tomorrowPin;
  const fields=new FormData(form);
  const taskId=fields.get('taskId'),start=timeMinutes(fields.get('start')),minutes=Number(fields.get('minutes'));
  const day=dayKey(date),fallback=fields.get('fallbackTaskId');
  const samePin=previousPin?.day===day&&previousPin.taskId===taskId;
  const nextPin=fallback||samePin?tomorrowPinRecord(taskId,day,undefined,fallback):previousPin?.day===day?null:previousPin;
  let result;
  try{
    if(dayKey(date)!==form.dataset.day)throw new Error('The date changed. Reopen Plan tomorrow to see the new schedule.');
    const choices=tomorrowChoices(date).choices,task=choices.find(item=>item.id===taskId);
    if(!task)throw new Error('That task is no longer available.');
    if(fallback&&!tomorrowFallbackChoices(task,date,choices).some(item=>item.task.id===fallback))throw new Error('Choose a shorter fallback.');
    result=reserveTomorrowFocus(gardenTasks(),state.calendarEvents,date,{taskId,start,minutes},previous,state.availability);
  }catch(err){error.textContent=err.message;error.hidden=false;return;}
  const updates=state.tasks.filter(task=>result.changes.has(task.id)).map(task=>[task,task.blocks,result.changes.get(task.id)]);
  for(const [task,,blocks] of updates)task.blocks=blocks;
  state.tomorrowPlan=result.plan;
  state.tomorrowPin=nextPin;
  if(!persist()){
    state.tomorrowPlan=previous;
    state.tomorrowPin=previousPin;
    for(const [task,blocks] of updates)task.blocks=blocks;
    return;
  }
  openSchedule('calendar',calendarToggle,date,Math.max(0,start-30));refreshTasks();
  confirmChange(`Tomorrow’s focus reserved for ${timeLabel(start)}.`,withUndoDetails(latest=>{
    if(JSON.stringify(latest.tomorrowPlan)!==JSON.stringify(result.plan))return false;
    const tasks=updates.map(([task,before,after])=>[latest.tasks.find(item=>item.id===task.id),before,after]);
    if(tasks.some(([task,,after])=>!task||JSON.stringify(task.blocks)!==JSON.stringify(after)))return false;
    for(const [task,before] of tasks)task.blocks=before;
    latest.tomorrowPlan=previous;
    if(JSON.stringify(latest.tomorrowPin)===JSON.stringify(nextPin))latest.tomorrowPin=previousPin;
    return true;
  },updates.flatMap(([task,before,after])=>{
    const copy={...task,blocks:before},finish=captureTaskChange(copy,['blocks']);copy.blocks=after;
    return finish()?.details||[];
  })));
}
function handleRitualAction(ritualButton){
  const {ritual:kind,ritualDate:date}=ritualButton.closest('.daily-ritual').dataset;
  const previous=state.dailyRituals[date]?.[kind];
  const stamp=kind==='journal'?journal.completedAt(date):0;
  const wasComplete=ritualComplete(kind,previous,stamp);
  if('ritualOpen' in ritualButton.dataset){
    if(kind==='journal'){
      journal.openDate(date,()=>{
        const anchor=focusRitual(date,kind,'open');
        if(!wasComplete&&anchor.matches('[data-ritual-open]')&&ritualComplete(kind,state.dailyRituals[date]?.[kind],journal.completedAt(date)))animateTaskCompletion(anchor);
      });
    }else openPanel('daily-ritual',ritualButton);
    return;
  }
  const done=!wasComplete;
  const next={...previous,done,...(kind==='journal'?{stamp}:{})};
  if(!saveRitual(date,kind,next))return;
  if(done)animateTaskCompletion(ritualButton);
  renderCalendar();
  if(activePanel==='focus-task')refreshPanel();
  focusRitual(date,kind,'check');
  confirmChange(`${rituals[kind].label} marked ${done?'complete':'incomplete'}.`,latest=>{
    const day=latest.dailyRituals[date];
    if(day?.[kind]!==next)return false;
    if(previous)day[kind]=previous;
    else delete day[kind];
    if(!Object.keys(day).length)delete latest.dailyRituals[date];
    return true;
  });
  return;
}
const ritualWeek=[1,2,3,4,5,6,0];
const weekdayNames=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function ritualScheduleEditor(){
  const date=dayKey(planner.calendarVisible()?leadingPlannerDay():planner.calendarAnchor());
  return `${header('CALENDAR','Ritual schedules')}
    <form id="ritual-schedules-form">
      <p class="panel-subtle">Choose when each ritual appears. Your past logs stay available.</p>
      ${Object.entries(rituals).map(([kind,{label}])=>{
        const schedule=state.ritualSchedules[kind],off=schedule.placement==='off',timed=schedule.placement==='timed';
        return `<fieldset class="ritual-schedule" data-ritual-settings="${kind}">
          <legend>${label}</legend>
          <label class="event-field">Placement<select name="${kind}-placement" data-ritual-placement>
            ${[['off','Off calendar'],['allDay','All day'],['timed','At a time']].map(([value,name])=>`<option value="${value}" ${value===schedule.placement?'selected':''}>${name}</option>`).join('')}
          </select></label>
          <div class="ritual-weekdays" role="group" aria-label="Repeat ${label} on" ${off?'hidden':''}>
            ${ritualWeek.map(index=>`<label title="${weekdayNames[index]}"><input type="checkbox" class="sr-only" name="${kind}-day" value="${index}" aria-label="${weekdayNames[index]}" ${schedule.days.includes(index)?'checked':''}><span>${weekdayNames[index].slice(0,3)}</span></label>`).join('')}
          </div>
          <div class="event-date-grid" data-ritual-times ${timed?'':'hidden'}>
            <label class="event-field">Start time<input type="time" name="${kind}-time" value="${schedule.time}" required ${timed?'':'disabled'}></label>
            <label class="event-field">Minutes<input type="number" name="${kind}-minutes" value="${schedule.minutes}" min="15" max="180" required ${timed?'':'disabled'}></label>
          </div>
          <button type="button" class="text-button" data-open-ritual-now="${kind}" data-date="${date}">Open ${label} · ${shortScheduleDate(date)}</button>
        </fieldset>`;
      }).join('')}
      <p class="event-error" role="alert" hidden></p>
      <div class="panel-actions"><button type="submit" class="panel-primary">Save schedules</button></div>
    </form>`;
}
function saveRitualSchedules(form){
  const fields=new FormData(form),previous=state.ritualSchedules;
  const next={};
  const error=form.querySelector('.event-error');
  for(const [kind,{label}] of Object.entries(rituals)){
    const placement=fields.get(kind+'-placement'),days=fields.getAll(kind+'-day').map(Number);
    if(placement!=='off'&&!days.length){
      error.textContent=`Choose at least one weekday for ${label}.`;error.hidden=false;return;
    }
    const time=fields.get(kind+'-time')||previous[kind].time,minutes=Number(fields.get(kind+'-minutes'))||previous[kind].minutes;
    if(placement==='timed'&&timeMinutes(time)+minutes>1440){
      error.textContent=`Choose an earlier start time or a shorter duration for ${label}.`;error.hidden=false;return;
    }
    next[kind]={placement,days,time,minutes};
  }
  state.ritualSchedules=loadRitualSchedules(next);
  if(!persist()){state.ritualSchedules=previous;return;}
  closePanel();renderCalendar();
  $('[data-calendar-rituals]')?.focus({preventScroll:true});
  confirmChange('Ritual schedules saved.');
}
function ritualEditor(){
  const {ritual:kind,ritualDate:date}=lastAnchor.closest('[data-ritual][data-ritual-date]').dataset;
  const item=state.dailyRituals[date]?.[kind]||{};
  const when=new Date(date+'T12:00:00').toLocaleDateString([],{dateStyle:'full'});
  const heading=header(escape(when),rituals[kind].label);
  if(kind==='crochet'){
    const projects=loadCrochet(storage).projects;
    return `${heading}<form id="daily-ritual-form" data-kind="${kind}" data-date="${date}">
      <label class="field-label" for="ritual-project">Stitchbook project</label>
      <select id="ritual-project" name="projectId"><option value="">No linked project</option>${projects.map(project=>`<option value="${escape(project.id)}" ${item.projectId===project.id?'selected':''}>${escape(project.name)}</option>`).join('')}</select>
      <div class="panel-actions"><button type="submit" value="open" class="text-button">Open Stitchbook</button><button class="panel-primary">Save link</button></div></form>`;
  }
  const context=annotationContext(state.dailyRituals,date,undefined,state.libraryBooks);
  const book=context.book||{};
  return `${heading}<form id="daily-ritual-form" data-kind="${kind}" data-date="${date}">
    <label class="field-label" for="ritual-book">Book title</label><input id="ritual-book" name="title" maxlength="250" value="${escape(book.title)}" placeholder="Type a title or search Open Library">
    <label class="field-label" for="ritual-author">Author</label><input id="ritual-author" name="author" maxlength="200" value="${escape(book.author)}" placeholder="Optional">
    <button type="button" class="text-button ritual-lookup" id="ritual-book-search">Search Open Library</button>
    <p class="ritual-search-status" role="status" hidden></p><div class="ritual-book-results" hidden></div>
    ${context.last?`<p class="ritual-resume">Last annotated: <strong>${escape(context.last)}</strong></p>`:''}
    <div class="ritual-goal-fields">
      <label class="field-label" for="ritual-goal-type">Goal type<select id="ritual-goal-type" name="goalType"><option value="chapter">Chapter</option><option value="page" ${context.goalType==='page'?'selected':''}>Page</option></select></label>
      <label class="field-label" for="ritual-goal">Next session target<input id="ritual-goal" name="goal" maxlength="100" value="${escape(context.goal)}" placeholder="e.g. 12 or 45–60"></label>
    </div>
    <label class="field-label" for="ritual-chapters">Chapters annotated</label><textarea id="ritual-chapters" name="chapters" maxlength="3000" rows="4" placeholder="One per line or a range, e.g. Chapters 3–5">${escape(item.chapters)}</textarea>
    <label class="field-label" for="ritual-position">Where you stopped (optional)</label><input id="ritual-position" name="position" maxlength="100" value="${escape(item.position)}" placeholder="e.g. Page 52">
    <label class="field-label" for="ritual-total-pages">Total pages (optional)</label><input id="ritual-total-pages" name="totalPages" type="number" min="1" max="100000" value="${item.totalPages||book.totalPages||''}">
    <p class="panel-subtle">Enter a stopping point like Page 52 and total pages to see a forecast in Reading.</p>
    <label class="field-label" for="ritual-reading-project">Project for weekly goal</label><select id="ritual-reading-project" name="projectId">
      <option value="">No project</option>${state.projects.filter(project=>!project.archived||project.id===item.projectId).map(project=>
        `<option value="${escape(project.id)}" ${project.id===(item.projectId??book.projectId)?'selected':''}>${escape(project.name)}</option>`).join('')}</select>
    <p class="ritual-error" role="alert" hidden></p><div class="panel-actions"><button type="button" class="text-button" id="open-reading-shelf">Reading shelf</button><button class="panel-primary">Save annotation log</button></div></form>`;
}
function saveRitual(date,kind,item,{editGoal=false}={}){
  const previous=state.dailyRituals[date];
  const library=state.libraryBooks;
  if(kind==='annotate'&&editGoal)state.libraryBooks=clearLibraryPageGoal(library,item,date);
  state.dailyRituals[date]={...previous,[kind]:item};
  if(persist())return true;
  state.libraryBooks=library;
  if(previous)state.dailyRituals[date]=previous;
  else delete state.dailyRituals[date];
  return false;
}
function focusRitual(date,kind,action){
  const selector=`[data-ritual="${kind}"][data-ritual-date="${date}"] [data-ritual-${action}]`;
  const scope=activePanel==='focus-task'?visiblePanel():calendarPanel;
  const buttons=[...scope.querySelectorAll(selector)];
  const target=buttons.find(button=>button.getClientRects().length&&button.tabIndex>=0)||(workspace==='focus'?currentTaskButton:$('#planner-heading'));
  target.focus({preventScroll:true});
  return target;
}
async function searchRitualBooks(button){
  const form=button.form;
  const title=form.elements.title.value.trim(),author=form.elements.author.value.trim();
  const status=form.querySelector('.ritual-search-status'),results=form.querySelector('.ritual-book-results');
  results.hidden=true;results.replaceChildren();
  status.hidden=false;
  if(!title&&!author){status.textContent='Enter a title or author to search.';form.elements.title.focus();return;}
  button.disabled=true;status.textContent='Searching Open Library…';
  const params=new URLSearchParams({q:[title,author].filter(Boolean).join(' '),fields:'title,author_name',limit:'6'});
  try{
    const response=await fetch(`https://openlibrary.org/search.json?${params}`,{signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw new Error('Search unavailable');
    const {docs}=await response.json();
    if(!form.isConnected)return;
    const seen=new Set();
    for(const book of docs){
      if(typeof book.title!=='string')continue;
      const name=book.title.slice(0,250);
      const writer=Array.isArray(book.author_name)?book.author_name.join(', ').slice(0,200):'';
      const label=writer?`${name} · ${writer}`:name;
      if(seen.has(label.toLowerCase()))continue;
      seen.add(label.toLowerCase());
      const choice=document.createElement('button');
      choice.type='button';
      choice.textContent=label;
      choice.onclick=()=>{
        form.elements.title.value=name;form.elements.author.value=writer;
        annotationDraft?.save();
        results.hidden=true;status.hidden=true;form.elements.chapters.focus();
        positionPanel(visiblePanel(),lastAnchor);
      };
      results.append(choice);
    }
    results.hidden=!results.childElementCount;
    status.textContent=results.hidden?'No matches. You can still enter the book yourself.':'Choose a book';
  }catch{
    if(form.isConnected)status.textContent='Book search is unavailable. You can still enter the book yourself.';
  }finally{
    button.disabled=false;
    if(form.isConnected)positionPanel(visiblePanel(),lastAnchor);
  }
}
function eventBufferFields(event,allDay=false){
  const value=key=>Number.isInteger(event?.[key])?event[key]:'';
  return `<fieldset class="event-buffer-fields" data-event-buffer ${allDay?'hidden disabled':''}><legend>Planning buffers</legend>
    <div class="event-date-grid"><label class="event-field">Minutes before<input name="bufferBefore" type="number" min="0" max="180" placeholder="0" value="${value('bufferBefore')}"></label>
    <label class="event-field">Minutes after<input name="bufferAfter" type="number" min="0" max="180" placeholder="0" value="${value('bufferAfter')}"></label></div>
    <p>Reserve travel, setup, or recovery time in week drafts and deadline plans.</p></fieldset>`;
}
function defaultEventCalendar(){
  return state.calendars.find(item=>!state.hiddenCalendars.includes(item.id))?.id||personalCalendarId;
}
const calendarEditScope=$('#calendar-edit-scope');
let applyCalendarEditScope;
const repeats=item=>Boolean(item?.repeat&&item.repeat!=='none');
function chooseCalendarEditScope(day,apply,rule,canSkip=false){
  $('#calendar-edit-scope-date').textContent=`Editing the occurrence on ${shortScheduleDate(day)}. Which dates should change?`;
  const following=calendarEditScope.querySelector('[data-scope="following"]');
  following.hidden=!rule;
  calendarEditScope.querySelector('[data-scope="skip"]').hidden=!canSkip;
  $('#calendar-edit-scope-dates').textContent=rule?`Current dates · ${nextSeriesDates(rule,day).map(shortScheduleDate).join(', ')}`:'';
  applyCalendarEditScope=apply;
  calendarEditScope.showModal();
}
calendarEditScope.addEventListener('click',event=>{
  const scope=event.target.closest('[data-scope]')?.dataset.scope;
  if(!scope)return;
  const apply=applyCalendarEditScope;
  applyCalendarEditScope=null;
  calendarEditScope.close();
  if(scope!=='cancel')apply?.(scope);
});
function seriesEditLabel(day,scope){
  const label={occurrence:'This occurrence',series:'Entire series',following:'This and following'}[scope];
  return `<p class="calendar-series-note">${label} · ${escape(shortScheduleDate(day))}</p>`;
}

function seriesPreviewMarkup(from,before,after,exceptions,exceptionDays,formatBefore,formatAfter){
  const list=(title,dates,format)=>`<section><h4>${title}</h4>${dates.length?`<ul>${dates.map(day=>
    `<li>${escape(shortScheduleDate(day))}${format?` <small>${escape(format(day))}</small>`:''}</li>`).join('')}</ul>`:'<p>No dates in this part of the series.</p>'}</section>`;
  const saved=[...new Set(exceptionDays)].filter(day=>day>=from).sort();
  const dates=saved.slice(0,4).map(shortScheduleDate).join(', ');
  return `<h3>Review recurring changes</h3><div class="series-preview-dates">
    ${list('Current dates',before,formatBefore)}${list('After saving',after,formatAfter)}</div>
    <p>Dates before <strong>${escape(shortScheduleDate(from))}</strong> stay as saved.</p>
    <p>${escape(exceptions)}</p>
    ${dates?`<p><strong>Saved exceptions</strong> · ${escape(dates)}${saved.length>4?` and ${saved.length-4} more`:''}</p>`:''}`;
}

let followingTaskDraft;
function openFollowingTask(task,anchor,from,adjustment={}){
  const rule=taskScheduleOn(task,from);
  followingTaskDraft={taskId:task.id,from,date:from,time:rule.time||'09:00',minutes:rule.minutes||task.estimate||60,
    ...repeatSettings(rule.repeat,rule.repeatEvery),...adjustment};
  openPanel('following-task',anchor);
}
function followingTaskMarkup(){
  const {taskId,from,date,time,minutes,repeat,repeatEvery,reason}=followingTaskDraft;
  const task=state.tasks.find(item=>item.id===taskId);
  return `${header('CALENDAR','Edit this and following')}${seriesEditLabel(from,'following')}
    <p>${escape(task?.text||'Task unavailable')}</p>
    <form id="following-task-form">
      <div class="task-editor-grid">
        <label class="event-field">First day<input name="date" type="date" min="${from}" value="${date}" required></label>
        <label class="event-field">Start time<input name="time" type="time" value="${time}" required></label>
        <label class="event-field">Duration (min)<input name="minutes" type="number" min="1" max="1440" value="${minutes}" required></label>
        <label class="event-field">Repeat<select name="repeat">${Object.entries(taskFrequencies).map(([key,label])=>
          `<option value="${key}" ${key===repeat?'selected':''}>${label}</option>`).join('')}</select></label>
        <label class="event-field" data-following-interval ${repeat==='interval'?'':'hidden'}>Days between<input name="repeatEvery" type="number" min="2" max="365" value="${repeatEvery}" required ${repeat==='interval'?'':'disabled'}></label>
      </div>
      <div class="series-preview" data-series-preview aria-live="polite"></div>
      ${moveReasonField(reason)}
      <p class="event-error" role="alert" hidden></p>
      <div class="panel-actions"><button type="submit" class="panel-primary">Save this and following</button></div>
    </form>`;
}
function followingTaskPlan(form,makeId){
  const {taskId,from}=followingTaskDraft;
  const task=state.tasks.find(item=>item.id===taskId);
  const {date,time,minutes,repeat,repeatEvery}=form.elements;
  const updated=task&&followingTaskSchedule(task,{from,date:date.value,time:time.value,minutes:minutes.valueAsNumber,
    repeat:repeat.value,repeatEvery:repeatEvery.valueAsNumber},makeId);
  return updated?{task,updated,from}:null;
}
function refreshFollowingTask(form){
  const interval=form.elements.repeat.value==='interval';
  form.elements.repeatEvery.disabled=!interval;
  form.querySelector('[data-following-interval]').hidden=!interval;
  const plan=followingTaskPlan(form,day=>`preview:${day}`);
  const preview=form.querySelector('[data-series-preview]');
  if(!plan){preview.textContent='Choose a valid start date on or after the selected occurrence.';return;}
  const {task,updated,from}=plan;
  const timing=(item,day)=>{
    const slot=calendarTaskBlock(item,null,day);
    return slot?`${timeLabel(slot.start.getHours()*60+slot.start.getMinutes())} · ${minutesLabel(slot.minutes)}${slot.pinned?' · pinned':''}`:'';
  };
  const changes=seriesPreviewMarkup(from,nextSeriesDates(task,from),nextSeriesDates(updated,from),
    'Skipped dates, one-off edits, pins, and separately booked blocks keep their dates. Focus and completions stay on this task.',
    [...(task.excludedDays||[]),...(task.pinnedOccurrences||[]),...Object.keys(task.occurrenceTimes||{}),
      ...Object.keys(task.occurrenceMinutes||{}),...(task.blocks||[]).map(block=>block.taskDay||block.date)],
    day=>timing(task,day),day=>timing(updated,day));
  const markup=moveDayMarkup(compareCalendarMove({tasks:state.tasks.map(item=>item===task?updated:item)}))+changes;
  if(preview.innerHTML!==markup)preview.innerHTML=markup;
}
function saveFollowingTask(form){
  const plan=followingTaskPlan(form);
  if(!plan){
    const error=form.querySelector('[role="alert"]');
    error.hidden=false;error.textContent='The starting occurrence or proposed schedule is unavailable.';return;
  }
  const {task,updated}=plan;
  const fields=['seriesSchedules','blocks','pinnedOccurrences','occurrenceTimes','occurrenceMinutes'];
  const capture=captureTaskChange(task,fields);
  for(const key of fields)task[key]=updated[key];
  const undo=capture();
  if(!persist(form.elements.moveReason.value)){undo?.(state);return;}
  finishCalendarEdit();
  confirmChange('Task schedule updated for this and following dates.',undo);
}

function openCalendarEvent(anchor,draft=null){
  const day=anchor?.dataset.eventDay,series=state.calendarEvents.find(item=>item.id===anchor?.dataset.calendarEvent);
  if(!draft&&day&&series?.manual&&repeats(series)){
    chooseCalendarEditScope(day,scope=>{
      if(scope==='skip')skipCalendarDate(null,anchor);
      else openCalendarEvent(anchor,{scope,occurrenceDay:day});
    },eventSeriesRule(series),true);
    return;
  }
  eventDraft=draft;
  openPanel('event-editor',anchor);
}
function customColorFields(color,hidden=false){
  const hex=customCalendarColor(color)||'#548f7d';
  return `<div class="custom-color-fields" ${hidden?'hidden':''}>
    <label class="event-field">Color picker<input type="color" data-color-wheel value="${hex}"></label>
    <label class="event-field">Hex color<input type="text" name="customColor" data-color-hex value="${hex.toUpperCase()}" maxlength="7" placeholder="#548F7D" spellcheck="false" autocomplete="off"></label>
  </div>`;
}
function syncCustomColor(input){
  const fields=input.closest('.custom-color-fields'),wheel=fields.querySelector('[data-color-wheel]'),hex=fields.querySelector('[data-color-hex]');
  if(input===wheel)hex.value=wheel.value.toUpperCase();
  else if(customCalendarColor(hex.value))wheel.value=customCalendarColor(hex.value);
  hex.removeAttribute('aria-invalid');
}
function calendarColorPicker(label,selected,inherited){
  const options=inherited===undefined?calendarColors:{'':'Calendar default',...calendarColors};
  const custom=customCalendarColor(selected);
  return `<fieldset class="calendar-color-picker"><legend>${label}</legend><div class="calendar-color-choices">
    ${Object.entries({...options,custom:'Custom'}).map(([color,name])=>`<label class="calendar-color-choice">
      <input type="radio" class="sr-only" name="color" value="${color}" ${(custom?'custom':selected)===color?'checked':''}>
      <span class="calendar-color-dot" ${eventColorAttributes(color==='custom'?custom||'#548f7d':color||inherited)}></span><span ${color===''?'data-inherited-color-label':''}>${name}</span>
    </label>`).join('')}
    </div>${customColorFields(custom,!custom)}</fieldset>`;
}
function updateTaskColorFields(form){
  const custom=form.elements.calendarColor.value==='custom';
  form.querySelector('.custom-color-fields').hidden=!custom;
  const swatch=form.querySelector('.task-color-swatch');
  const calendarColor=custom?customCalendarColor(form.elements.customColor.value):taskCalendarColor(form.elements.calendarColor.value);
  const color=taskDisplayColor({calendarColor,type:form.elements.taskType.value});
  swatch.dataset.taskColor=color;
  if(customCalendarColor(color))swatch.style.setProperty('--task-color',color);
  else swatch.style.removeProperty('--task-color');
}
function calendarColorPreview(title,detail,color){
  return `<div class="calendar-color-preview" ${eventColorAttributes(color)}>
    <span class="calendar-preview-label">Preview</span><strong data-color-preview-title>${escape(title)}</strong><small data-color-preview-detail>${escape(detail)}</small>
  </div>`;
}
function displayEventColor(element,color){
  element.dataset.eventTone=color;
  if(customCalendarColor(color))element.style.setProperty('--event-color',color);
  else element.style.removeProperty('--event-color');
}
function pickedCalendarColor(form){
  return calendarColor(form.elements.color.value==='custom'?form.elements.customColor.value:form.elements.color.value);
}
function checkedCustomColor(form,choice){
  if(choice!=='custom'||customCalendarColor(form.elements.customColor.value))return true;
  const field=form.elements.customColor;
  field.setAttribute('aria-invalid','true');field.focus();
  const error=form.querySelector('.event-error');
  if(error){error.textContent='Enter a hex color like #548F7D.';error.hidden=false;}
  else toast('Enter a hex color like #548F7D.');
  return false;
}
function updateCalendarColorPreview(form){
  const {elements}=form,preview=form.querySelector('.calendar-color-preview');
  const selected=elements.color.value,custom=customCalendarColor(elements.customColor.value);
  form.querySelector('.custom-color-fields').hidden=selected!=='custom';
  displayEventColor(form.querySelector('input[name="color"][value="custom"] + .calendar-color-dot'),custom||elements.customColor.closest('.custom-color-fields').querySelector('[data-color-wheel]').value);
  const picked=pickedCalendarColor(form);
  const entry=form.id==='calendar-event-form',task=entry&&elements.entryType.value==='task';
  const shorthand=task?taskTitleShorthand(elements.title.value):null;
  const calendar=entry&&!task&&state.calendars.find(item=>item.id===elements.calendarId.value);
  const fallback=task?'slate':calendar?.color||'jade';
  const color=picked||fallback;
  displayEventColor(preview,color);
  preview.dataset.important=String(Boolean(shorthand&&(shorthand.important||elements.important.checked)));
  preview.querySelector('[data-color-preview-title]').textContent=entry?
    (shorthand?.text??elements.title.value.trim())||(task?'Untitled task':'Untitled event'):elements.name.value.trim()||'Your calendar';
  const when=entry?(elements.allDay.checked?'All day':elements.startTime.value?timeLabel(timeMinutes(elements.startTime.value)):''):'';
  const colorLabel=picked?calendarColorName(picked):task?'Task default':'Calendar default';
  preview.querySelector('[data-color-preview-detail]').textContent=entry?
    [when,task?'Tasks & rituals':calendar?.name,colorLabel,preview.dataset.important==='true'?'Important':'',shorthand?.description?'Note added':''].filter(Boolean).join(' · '):
    calendarColorName(color)+' · default for events';
  const inherited=form.querySelector('input[name="color"][value=""] + .calendar-color-dot');
  if(inherited){
    displayEventColor(inherited,fallback);
    form.querySelector('[data-inherited-color-label]').textContent=task?'Task default':'Calendar default';
  }
}
function calendarListEditor(){
  const calendar=state.calendars.find(item=>item.id===lastAnchor?.dataset.calendarListEdit);
  const removable=calendar&&calendar.id!==personalCalendarId,color=calendar?.color||'jade';
  return `${header('MY CALENDARS',calendar?'Edit calendar':'New calendar')}
    <form id="calendar-list-form" data-calendar-id="${escape(calendar?.id)}">
      <label class="event-field">Name<input name="name" value="${escape(calendar?.name)}" maxlength="60" placeholder="School, work, or personal" required></label>
      ${calendarColorPicker('Calendar color',color)}
      ${calendarColorPreview(calendar?.name||'Your calendar',calendarColorName(color)+' · default for events',color)}
      <p class="event-error" role="alert" hidden></p>
      <div class="panel-actions">${removable?'<button type="button" class="text-button event-delete" data-calendar-list-delete>Remove calendar</button>':''}
        <button class="panel-primary">Save calendar</button></div>
    </form>`;
}
function saveCalendarList(form){
  const fields=new FormData(form),name=String(fields.get('name')).trim(),id=form.dataset.calendarId||crypto.randomUUID();
  const error=form.querySelector('.event-error'),previous=state.calendars;
  if(!name||previous.some(item=>item.id!==id&&item.name.toLowerCase()===name.toLowerCase())){
    error.textContent=name?'A calendar with that name already exists.':'Enter a name for this calendar.';
    error.hidden=false;return;
  }
  if(!checkedCustomColor(form,fields.get('color')))return;
  const existing=previous.some(item=>item.id===id);
  if(form.dataset.calendarId&&!existing)return;
  state.calendars=loadCalendars([...previous.filter(item=>item.id!==id),{id,name,color:pickedCalendarColor(form)}]);
  if(!persist()){state.calendars=previous;return;}
  closePanel(false);renderCalendar();
  calendarRail.querySelector('[data-calendar-list-edit="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});
  confirmChange(existing?'Calendar updated.':'Calendar created.');
}
function removeCalendar(button){
  const id=button.form.dataset.calendarId;
  const calendar=state.calendars.find(item=>item.id===id&&item.id!==personalCalendarId);
  if(!calendar)return;
  if(!button.dataset.confirm){
    button.dataset.confirm='true';button.textContent='Confirm removal';
    const error=button.form.querySelector('.event-error');
    error.hidden=false;error.textContent='Its events will move to the default calendar.';return;
  }
  const previous=state.calendars,events=state.calendarEvents,hidden=state.hiddenCalendars;
  const moved=new Map();
  state.calendars=previous.filter(item=>item.id!==id);
  state.hiddenCalendars=hidden.filter(value=>value!==id);
  state.calendarEvents=events.map(event=>{
    if(!event.manual||event.calendarId!==id)return event;
    const updated={...event,calendarId:personalCalendarId};
    moved.set(event.id,updated);return updated;
  });
  if(!persist()){Object.assign(state,{calendars:previous,calendarEvents:events,hiddenCalendars:hidden});return;}
  closePanel(false);renderCalendar();calendarRail.querySelector('[data-calendar-list-new]')?.focus();
  const defaultName=previous.find(item=>item.id===personalCalendarId)?.name||'Personal';
  const movedDetails=events.filter(event=>moved.has(event.id)).map(event=>({title:event.title,
    before:`${undoEventTime(event)} · ${calendar.name}`,after:`${undoEventTime(event)} · ${defaultName}`}));
  confirmChange('Calendar removed. Its events were moved.',withUndoDetails(latest=>{
    if(latest.calendars.some(item=>item.id===id))return false;
    latest.calendars.push(calendar);
    if(hidden.includes(id))latest.hiddenCalendars.push(id);
    latest.calendarEvents=latest.calendarEvents.map(event=>moved.get(event.id)===event?{...event,calendarId:id}:event);
    return true;
  },[{title:calendar.name,before:'Calendar available',after:'Calendar removed'},...movedDetails]));
}
const eventColorForTask=color=>calendarColor(color)||({lake:'blue',clay:'#d1927b'})[color]||'';
const taskColorForEvent=color=>taskCalendarColor(color)||({blue:'lake',slate:'#91acbd'})[color]||'';

function tentativeBookingField(checked){
  return `<label class="event-all-day" data-tentative-field><input type="checkbox" name="tentative" ${checked?'checked':''}> Tentative booking</label>`;
}
function calendarEventEditor(){
  const series=state.calendarEvents.find(item=>item.manual&&item.id===lastAnchor?.dataset.calendarEvent);
  const occurrenceOnly=eventDraft?.scope==='occurrence';
  const following=eventDraft?.scope==='following';
  const event=(occurrenceOnly||following)&&series?calendarEventOccurrences([series],new Date(eventDraft.occurrenceDay+'T12:00:00'))
    .find(item=>eventOccurrenceDay(item)===eventDraft.occurrenceDay)||series:series;
  const draft=eventDraft||calendarDraft(),source=draft.task;
  const type=source||draft.type==='task'?'task':'event';
  const activeProject=$('#calendar-project').value,projectId=source?.projectId??activeProject;
  const start=event?.start!==undefined?new Date(event.start):new Date(`${event?.day||source?.date||draft.date}T${source?.time||draft.time||'09:00'}:00`);
  const end=event?.end!==undefined?new Date(event.end):new Date(+start+(source?.estimate||draft.minutes||60)*60000);
  const title=event?.title??source?.text??'';
  const allDay=event?Boolean(event.day):source?!source.time:Boolean(draft.allDay);
  const drawnEnd=draft.endMinute;
  const endDay=drawnEnd!==undefined?dayKey(shiftDay(new Date(draft.date+'T12:00:00'),Math.floor(drawnEnd/1440))):
    event?.day?dayKey(shiftDay(new Date(event.endDay+'T00:00:00'),-1)):allDay?dayKey(start):dayKey(end);
  const selectedCalendar=event?eventCalendarId(event,state.calendars):defaultEventCalendar();
  const color=event?calendarColor(event.color):eventColorForTask(source?.calendarColor);
  const inherited=type==='task'?'slate':state.calendars.find(item=>item.id===selectedCalendar)?.color||'jade';
  const {repeat,repeatEvery}=repeatSettings(event?.repeat??source?.repeat,event?.repeatEvery??source?.repeatEvery);
  const time=date=>timeValue(date.getHours()*60+date.getMinutes());
  const timeField=(name,value,label)=>`<label class="event-field" data-event-time ${allDay?'hidden':''}>${label}<input name="${name}" type="time" value="${value}" required ${allDay?'disabled':''}></label>`;
  const heading=`${event||source?'Edit':'New'} ${type}`;
  return `${header('CALENDAR',heading)}
    ${eventDraft?.scope?seriesEditLabel(eventDraft.occurrenceDay,eventDraft.scope):''}
    <form id="calendar-event-form" class="workspace-editor-form" data-event-id="${escape(event?.id)}" data-source-task="${escape(source?.id)}">
      <div class="workspace-editor-body">
      <fieldset class="calendar-entry-type" ${occurrenceOnly||following?'hidden':''}><legend class="sr-only">Entry type</legend>
        ${['event','task'].map(kind=>`<label><input class="sr-only" type="radio" name="entryType" value="${kind}" ${type===kind?'checked':''}><span>${kind==='event'?'Event':'Task'}</span></label>`).join('')}
      </fieldset>
      <label class="event-field">Title<input name="title" value="${escape(title)}" maxlength="${Math.max(160,title.length)}" placeholder="Class, study session, or appointment" required></label>
      ${taskShorthandHint(`data-task-shorthand ${type==='task'?'':'hidden'}`)}
      <label class="event-all-day"><input type="checkbox" name="allDay" ${allDay?'checked':''}> All day</label>
      ${tentativeBookingField(event?.tentative||source?.tentativeOccurrences?.includes(source.date))}
      <div class="event-date-grid">
        <label class="event-field"><span data-event-start-label>${allDay?(type==='task'?'Date':'First day'):'Start date'}</span><input name="startDay" type="date" value="${event?.day||dayKey(start)}" ${following?`min="${eventDraft.occurrenceDay}"`:''} required></label>
        ${timeField('startTime',time(start),'Start time')}
        <label class="event-field" data-event-end-date ${allDay&&type==='task'?'hidden':''}><span data-event-end-label>${allDay?'Last day':'End date'}</span><input name="endDay" type="date" value="${endDay}" required ${allDay&&type==='task'?'disabled':''}></label>
        ${timeField('endTime',drawnEnd!==undefined?timeValue(drawnEnd%1440):time(end),'End time')}
      </div>
      ${tomorrowScheduleButton()}
      ${!event&&!source&&!allDay?'<button type="button" class="text-button" data-open-protect-gap>Protect an open gap instead</button>':''}
      <div class="event-date-grid" ${occurrenceOnly?'hidden':''}>
        <label class="event-field">Repeat<select name="repeat">${Object.entries(taskFrequencies).map(([value,label])=>`<option value="${value}" ${value===repeat?'selected':''}>${label}</option>`).join('')}</select></label>
        <label class="event-field" data-event-interval ${repeat==='interval'?'':'hidden'}>Days between<input name="repeatEvery" type="number" min="2" max="365" value="${repeatEvery}" ${repeat==='interval'?'':'disabled'}></label>
      </div>
      <label class="event-field" data-event-calendar ${type==='task'?'hidden':''}>Calendar<select name="calendarId">${state.calendars.map(item=>`<option value="${escape(item.id)}" ${item.id===selectedCalendar?'selected':''}>${escape(item.name)}${state.hiddenCalendars.includes(item.id)?' (hidden)':''}</option>`).join('')}</select></label>
      <div class="event-date-grid" data-entry-task ${type==='task'?'':'hidden'}>
        <label class="event-field">Project<select name="projectId"><option value="">Inbox</option>${state.projects.filter(project=>!project.archived||project.id===projectId).map(project=>`<option value="${escape(project.id)}" ${project.id===projectId?'selected':''}>${escape(project.name)}</option>`).join('')}</select></label>
        <label class="event-all-day"><input type="checkbox" name="important" ${source&&taskPriority(source)===1?'checked':''}> Important</label>
        <label class="event-all-day"><input type="checkbox" name="optional" ${source?.optional?'checked':''}> Optional</label>
        ${optionalCutoffField(source||{})}
      </div>
      <div data-calendar-task-deadline ${type==='task'?'':'hidden'}>
        <div class="event-date-grid">
          <label class="event-field">Deadline<input name="deadline" type="date" value="${escape(source?.deadline)}"></label>
          <label class="event-field">Deadline time (optional)<input name="deadlineTime" type="time" value="${escape(source?.deadlineTime)}"></label>
        </div>
        <p class="deadline-block-warning" role="status" hidden></p>
      </div>
      ${calendarColorPicker('Color',color,inherited)}
      ${calendarColorPreview(title||`Untitled ${type}`,[allDay?'All day':timeLabel(timeMinutes(time(start))),type==='task'?'Tasks & rituals':state.calendars.find(item=>item.id===selectedCalendar)?.name,color?calendarColorName(color):type==='task'?'Task default':'Calendar default'].filter(Boolean).join(' · '),color||inherited)}
      <label class="event-field">Notes <textarea name="description" rows="2" maxlength="3000" placeholder="Optional">${escape(event?.description??source?.description)}</textarea></label>
      ${event||source?.date?moveReasonField():''}
      <details class="event-advanced" data-event-planning ${type==='task'?'hidden':''}><summary>Planning options</summary>${eventBufferFields(event,allDay)}${flexibilityFields(event?.flexibility)}</details>
      <p class="event-error" role="alert" hidden></p>
      <div data-move-day-comparison></div>
      <div data-booking-displacement role="status" tabindex="-1"></div>
      ${!event&&!source?taskCaptureMatchRegion():''}
      ${following?'<div class="series-preview" data-series-preview aria-live="polite"></div>':''}
      </div>
      <footer class="panel-actions workspace-editor-footer">
        ${event&&!following&&lastAnchor?.dataset.eventDay?`<button type="button" class="text-button" data-cancel-calendar-date>${repeats(event)?'Skip this date':'Skip event'}</button>`:''}
        ${event&&!occurrenceOnly&&!following?`<button type="button" class="text-button workspace-editor-danger" id="delete-calendar-event">${repeats(event)?'Delete series':'Delete event'}</button>`:''}
        <button class="panel-primary" data-save-calendar-entry>${following?'Save this and following':`Save ${type}`}</button></footer>
    </form>`;
}
function syncCalendarEntry(form){
  const {elements}=form,task=elements.entryType.value==='task',allDay=elements.allDay.checked;
  const type=task?'task':'event';
  elements.tentative.disabled=allDay;
  elements.tentative.closest('label').hidden=allDay;
  $('#panel-title').textContent=`${form.dataset.eventId||form.dataset.sourceTask?'Edit':'New'} ${type}`;
  form.querySelector('[data-save-calendar-entry]').textContent=eventDraft?.scope==='following'?'Save this and following':`Save ${type}`;
  for(const selector of ['[data-event-calendar]','[data-event-planning]'])form.querySelector(selector).hidden=task;
  form.querySelector('[data-entry-task]').hidden=!task;
  syncOptionalCutoff(form,task);
  const deadlineRegion=form.querySelector('[data-calendar-task-deadline]');
  deadlineRegion.hidden=!task;
  elements.deadline.disabled=!task;
  elements.deadlineTime.disabled=!task||!elements.deadline.value;
  if(task&&!elements.deadline.value)elements.deadlineTime.value='';
  const due={deadline:elements.deadline.value,deadlineTime:elements.deadlineTime.value};
  const end=elements.endDay.value&&elements.endTime.value?new Date(elements.endDay.value+'T'+elements.endTime.value):null;
  const warning=deadlineRegion.querySelector('.deadline-block-warning');
  const after=task&&!allDay&&end&&finishesAfterDeadline(due,end);
  warning.hidden=!after;
  warning.textContent=after?`Block ends after the deadline (${taskDeadlineLabel(due)}).`:'';
  form.querySelector('[data-task-shorthand]').hidden=!task;
  form.querySelector('[data-event-end-date]').hidden=task&&allDay;
  elements.endDay.disabled=task&&allDay;
  form.querySelectorAll('[data-event-time]').forEach(label=>{label.hidden=allDay;label.querySelector('input').disabled=allDay;});
  const buffers=form.querySelector('[data-event-buffer]');buffers.hidden=allDay;buffers.disabled=allDay||task;
  form.querySelector('[data-event-start-label]').textContent=allDay?(task?'Date':'First day'):'Start date';
  form.querySelector('[data-event-end-label]').textContent=allDay?'Last day':'End date';
  elements.repeatEvery.disabled=elements.repeat.value!=='interval';
  form.querySelector('[data-event-interval]').hidden=elements.repeatEvery.disabled;
  form.querySelector('.event-error').hidden=true;
  updateCalendarColorPreview(form);
  refreshFollowingEvent(form);
  previewCalendarDisplacement(form);
}
function previewCalendarDisplacement(form){
  const region=form.querySelector('[data-booking-displacement]');
  const fields=Object.fromEntries(new FormData(form));
  const task=fields.entryType==='task',allDay=Object.hasOwn(fields,'allDay');
  const source=state.tasks.find(item=>item.id===form.dataset.sourceTask);
  const original=state.calendarEvents.find(item=>item.id===form.dataset.eventId);
  const scope=eventDraft?.scope,day=eventDraft?.occurrenceDay;
  let draft;
  if(!task||!allDay)try{
    draft=calendarEventFromFields({...fields,title:fields.title||'Proposed block',allDay,
      ...(task?{bufferBefore:0,bufferAfter:0}:{})},'booking-preview');
  }catch{/* A partially filled date or time has no preview yet. */}
  if(!draft){updateBookingDisplacement(region,[]);updateMoveDayPreview(form,null);return;}
  const events=state.calendarEvents.filter(item=>item!==original);
  if(original&&scope==='following'){
    const split=splitFollowingEvent(original,draft,day);
    if(!split){updateBookingDisplacement(region,[]);updateMoveDayPreview(form,null);return;}
    events.push(split.earlier,split.following);
  }else if(original&&scope==='occurrence'){
    events.push({...original,excludedDays:[...(original.excludedDays||[]),day]});
    delete draft.repeat;
    events.push(draft);
  }else{
    if(original&&draft.repeat){
      draft.excludedDays=original.excludedDays;
      draft.repeatBefore=original.repeatBefore;
    }
    events.push(draft);
  }
  updateBookingDisplacement(region,bookingDisplacement({calendarEvents:events},{
    replacing:source?{taskId:source.id,blockId:null}:null,ignoreTaskIds:[source?.id]
  }));
  const proposedTasks=source?state.tasks.map(item=>item===source?
    {...item,date:fields.startDay,time:'',deadline:fields.deadline||item.deadline,deadlineTime:fields.deadlineTime||''}:item):undefined;
  updateMoveDayPreview(form,original||source?.time?compareCalendarMove({calendarEvents:events,tasks:proposedTasks}):null);
}
function refreshFollowingEvent(form){
  const preview=form.querySelector('[data-series-preview]');
  if(!preview)return;
  const series=state.calendarEvents.find(item=>item.id===form.dataset.eventId),from=eventDraft.occurrenceDay;
  const fields=Object.fromEntries(new FormData(form));
  let split;
  try{
    const event=calendarEventFromFields({...fields,allDay:Object.hasOwn(fields,'allDay')},'preview');
    if(series)split=splitFollowingEvent(series,event,from);
  }catch{/* The editor validates incomplete fields before saving. */}
  if(!split){preview.textContent='Choose valid dates and times within this part of the series.';return;}
  const time=event=>event.day?'All day':calendarBlockTimeLabel({event});
  const changes=seriesPreviewMarkup(from,nextSeriesDates(eventSeriesRule(series),from),
    nextSeriesDates(eventSeriesRule(split.following),from),
    'Skipped and separately edited occurrences keep their dates. Skips still apply wherever the new pattern reaches those dates.',
    series.excludedDays||[],
    ()=>time(series),()=>time(split.following));
  if(preview.innerHTML!==changes)preview.innerHTML=changes;
}
function canConvertCalendarTask(task){
  const id=task.id;
  return !(task.blocks?.length||task.seriesSchedules?.length||Object.keys(task.occurrenceTimes||{}).length||task.subtasks?.length||
    task.comments?.length||task.reference||task.resumeNote||task.resumeResource||task.resumeLocation||task.labels?.length||task.projectId||
    task.deadline||task.startAfter||task.reminderAt||task.waitingFor||task.snoozedUntil||task.energy||taskPriority(task)!==4||
    task.done||task.completedOn||task.completions?.length||task.prerequisiteIds?.length||
    state.tasks.some(other=>other.prerequisiteIds?.includes(id))||
    state.stickyNotes.some(note=>noteTaskIds(note).includes(id))||state.focusPins?.ids.includes(id)||
    state.history.some(session=>session.taskId===id)||state.mistakes.some(mistake=>mistake.taskId===id)||
    state.taskBundles.some(bundle=>bundle.taskIds?.includes(id))||
    state.projects.some(project=>project.milestones?.some(item=>item.taskIds?.includes(id))||
      project.decisions?.some(item=>item.taskIds?.includes(id)))||
    state.tomorrowPlan?.taskId===id||
    state.timer.calendarBlock?.taskId===id||state.activeTask===id&&state.timer.status!=='idle');
}
function saveCalendarEntry(form,submitter){
  const fields=Object.fromEntries(new FormData(form)),{eventId,sourceTask}=form.dataset;
  const previousEvents=state.calendarEvents,previousTasks=state.tasks,previousActive=state.activeTask;
  const existingEvent=previousEvents.find(item=>item.manual&&item.id===eventId);
  const existingTask=previousTasks.find(item=>item.id===sourceTask);
  if(eventId&&!existingEvent||sourceTask&&!existingTask)return;
  const followingDay=eventDraft?.scope==='following'?eventDraft.occurrenceDay:null;
  const taskMode=!followingDay&&fields.entryType==='task',allDay=Object.hasOwn(fields,'allDay');
  if(taskMode&&!existingTask&&!existingEvent&&!reviewTaskCapture(form,submitter))return;
  const error=form.querySelector('.event-error');
  const reject=message=>{error.textContent=message;error.hidden=false;};
  const occurrenceDay=eventDraft?.scope==='occurrence'?eventDraft.occurrenceDay:null;
  if(occurrenceDay&&(!repeats(existingEvent)||!calendarEventOccurrences([existingEvent],new Date(occurrenceDay+'T12:00:00'))
    .some(item=>eventOccurrenceDay(item)===occurrenceDay))){
    reject('This occurrence changed. Reopen the event to edit it.');return;
  }
  if(!checkedCustomColor(form,fields.color))return;
  if(!taskMode&&existingTask&&!canConvertCalendarTask(existingTask)){
    reject('This task has task details, links, or focus history. Keep the task to preserve them.');return;
  }
  let event;
  const shorthand=taskMode?taskTitleShorthand(fields.title,fields.description):null;
  try{
    event=calendarEventFromFields({...fields,allDay,endDay:allDay&&taskMode?fields.startDay:fields.endDay,
      ...(shorthand?{title:shorthand.text,description:shorthand.description,bufferBefore:0,bufferAfter:0}:{})},eventId||`manual:${crypto.randomUUID()}`);
  }catch(err){reject(err.message.replace('the event',taskMode?'the task':'the event'));return;}
  const color=pickedCalendarColor(form);
  let task,revisedSeries;
  if(taskMode){
    const nextDay=new Date(fields.endDay+'T00:00:00'),startDay=new Date(fields.startDay+'T00:00:00');
    const startMinute=allDay?0:timeMinutes(fields.startTime),endMinute=allDay?0:timeMinutes(fields.endTime);
    const dateNumber=day=>Date.UTC(day.getFullYear(),day.getMonth(),day.getDate())/86400000;
    const minutes=allDay?existingTask?.estimate??null:(dateNumber(nextDay)-dateNumber(startDay))*1440+endMinute-startMinute;
    if(!allDay&&(minutes<1||minutes>1440)){reject('Time a task for up to 24 hours.');return;}
    const recurrence=repeatSettings(fields.repeat,fields.repeatEvery);
    const keepCompletion=existingTask&&(existingTask.repeat==='none')===(recurrence.repeat==='none');
    const projectId=state.projects.some(project=>project.id===fields.projectId)?fields.projectId:'';
    const priorityLevel=fields.important||shorthand.important?1:existingTask&&taskPriority(existingTask)!==1?taskPriority(existingTask):4;
    task={prerequisiteIds:[],subtasks:[],comments:[],labels:[],...existingTask,
      projectId,sectionId:existingTask?.projectId===projectId?existingTask.sectionId||'':'',
      priorityLevel,priority:priorityLevel!==4,optional:Object.hasOwn(fields,'optional'),optionalCutoff:fields.optional?fields.optionalCutoff||'':'',
      id:existingTask?.id||crypto.randomUUID(),text:event.title,description:event.description,
      date:fields.startDay,time:allDay?'':fields.startTime,estimate:minutes,
      deadline:fields.deadline||'',deadlineTime:fields.deadline?fields.deadlineTime||'':'',
      calendarColor:taskColorForEvent(color),...recurrence,
      done:recurrence.repeat==='none'&&existingTask?.done===true,
      completedOn:keepCompletion?existingTask.completedOn||'':'',completions:keepCompletion?existingTask.completions||[]:[]};
    if(existingTask&&['date','time','repeat','repeatEvery'].some(key=>task[key]!==existingTask[key]))task.occurrenceTimes={};
    if(existingTask?.date&&existingTask.date!==task.date)task.tentativeOccurrences=(task.tentativeOccurrences||[]).filter(day=>day!==existingTask.date);
    if(task.time)setTentativeTaskBooking(task,null,task.date,Object.hasOwn(fields,'tentative'));
    if(existingTask&&changesPinnedSchedule(existingTask,task)){
      reject('Use Edit block in Calendar to move a pinned block.');return;
    }
    state.tasks=existingTask?previousTasks.map(item=>item===existingTask?task:item):[...previousTasks,task];
    if(existingEvent)state.calendarEvents=previousEvents.filter(item=>item!==existingEvent);
  }else{
    const flexibility=allDay?null:readFlexibility(form,new FormData(form));
    if(flexibility===undefined)return;
    if(flexibility)event.flexibility=flexibility;
    if(color)event.color=color;
    event.calendarId=state.calendars.some(item=>item.id===fields.calendarId)?fields.calendarId:personalCalendarId;
    if(existingEvent?.planSeriesId)event.planSeriesId=existingEvent.planSeriesId;
    if(existingEvent?.planOccurrenceDay)event.planOccurrenceDay=existingEvent.planOccurrenceDay;
    if(followingDay){
      const split=existingEvent&&splitFollowingEvent(existingEvent,{...event,id:'manual:'+crypto.randomUUID(),
        planSeriesId:existingEvent.planSeriesId||existingEvent.id,...(!repeats(event)?{planOccurrenceDay:followingDay}:{})},followingDay);
      if(!split){reject('Choose a start on or after the selected occurrence, within this repeating section and outside saved skips for a one-time event.');return;}
      revisedSeries=split.earlier;event=split.following;
      state.calendarEvents=[...previousEvents.map(item=>item===existingEvent?revisedSeries:item),event];
    }else if(occurrenceDay){
      delete event.repeat;delete event.repeatEvery;
      event.id='manual:'+crypto.randomUUID();
      event.planSeriesId=existingEvent.planSeriesId||existingEvent.id;
      event.planOccurrenceDay=occurrenceDay;
      revisedSeries={...existingEvent,excludedDays:[...(existingEvent.excludedDays||[]),occurrenceDay]};
      state.calendarEvents=[...previousEvents.map(item=>item===existingEvent?revisedSeries:item),event];
    }else{
      if(existingEvent?.excludedDays&&event.repeat)event.excludedDays=existingEvent.excludedDays;
      if(existingEvent?.repeatBefore&&event.repeat)event.repeatBefore=existingEvent.repeatBefore;
      state.calendarEvents=existingEvent?previousEvents.map(item=>item===existingEvent?event:item):[...previousEvents,event];
    }
    if(existingTask)state.tasks=previousTasks.filter(item=>item!==existingTask);
  }
  const region=form.querySelector('[data-booking-displacement]');
  const warnings=bookingDisplacement({tasks:state.tasks,calendarEvents:state.calendarEvents},
    {before:{tasks:previousTasks,calendarEvents:previousEvents},ignoreTaskIds:[task?.id||existingTask?.id]});
  if(warnings.length&&region.dataset.warnings!==displacementKey(warnings)){
    Object.assign(state,{tasks:previousTasks,calendarEvents:previousEvents});
    updateBookingDisplacement(region,warnings);
    region.focus();
    return;
  }
  if(state.activeTask===existingTask?.id&&(!task||taskStatus(task)!=='todo'))state.activeTask=null;
  if(!persist(existingEvent&&!taskMode||existingTask&&taskMode?fields.moveReason:undefined)){
    Object.assign(state,{tasks:previousTasks,calendarEvents:previousEvents,activeTask:previousActive});
    editorSaveFailed(form,submitter);return;
  }
  const converted=taskMode?existingEvent:existingTask;
  const savedEntry=converted&&JSON.stringify(taskMode?task:event);
  let undo=revisedSeries?latest=>{
    const matches=item=>JSON.stringify(latest.calendarEvents.find(current=>current.id===item.id))===JSON.stringify(item);
    if(!matches(revisedSeries)||!matches(event))return false;
    latest.calendarEvents=latest.calendarEvents.filter(item=>item.id!==event.id).map(item=>item.id===existingEvent.id?existingEvent:item);
    return true;
  }:converted?latest=>{
    if(taskMode){
      if(!latest.tasks.includes(task)||JSON.stringify(task)!==savedEntry||latest.calendarEvents.some(item=>item.id===existingEvent.id)||
        latest.activeTask===task.id&&latest.timer.status!=='idle')return false;
      latest.tasks=latest.tasks.filter(item=>item!==task);
      latest.calendarEvents.push(existingEvent);
      if(latest.activeTask===task.id)latest.activeTask=null;
    }else{
      if(!latest.calendarEvents.includes(event)||JSON.stringify(event)!==savedEntry||latest.tasks.some(item=>item.id===existingTask.id))return false;
      latest.calendarEvents=latest.calendarEvents.filter(item=>item!==event);
      latest.tasks.splice(previousTasks.indexOf(existingTask),0,existingTask);
      if(!latest.activeTask&&previousActive===existingTask.id)latest.activeTask=previousActive;
    }
    return true;
  }:undefined;
  if(undo){
    const previousEntry=revisedSeries?calendarEventOccurrences([existingEvent],new Date((followingDay||occurrenceDay)+'T12:00:00'))
      .find(item=>eventOccurrenceDay(item)===(followingDay||occurrenceDay))||existingEvent:converted;
    const taskTime=item=>item.date?undoSlot(item.date,item.time?timeMinutes(item.time):NaN,item.estimate):'Unscheduled';
    withUndoDetails(undo,[{title:taskMode?task.text:event.title,
      before:!revisedSeries&&!taskMode?`Task · ${taskTime(previousEntry)}`:undoEventTime(previousEntry),
      after:taskMode?`Task · ${taskTime(task)}`:`${undoEventTime(event)}${followingDay?' · This and following dates':''}`}]);
  }else if(existingEvent&&!taskMode&&(undoEventTime(existingEvent)!==undoEventTime(event)||existingEvent.calendarId!==event.calendarId)){
    undo=captureCalendarChange({tasks:previousTasks,calendarEvents:previousEvents},{tasks:state.tasks,calendarEvents:state.calendarEvents});
  }
  eventEditorBaseline=taskEditorFields(form);
  finishCalendarEdit();
  const hidden=state.hiddenCalendars.includes(taskMode?'tasks':event.calendarId);
  const kind=taskMode?'Task':'Event',message=followingDay?'Event updated for this and following dates.':revisedSeries?'Event occurrence updated.':converted?`Converted to ${kind.toLowerCase()}.`:`${kind} ${eventId||sourceTask?'updated':'added'}.`;
  confirmChange(hidden?`${message} Its calendar is hidden.`:message,undo,undefined,
    taskMode?{taskId:task.id,date:task.date}:{eventId:event.id});
}
function focusCalendarEditOrigin(anchor){
  if(workspace!=='calendar'){
    (anchor?.isConnected?anchor:inSchedule()?$('#planner-heading'):anchor?.closest('.focus-plan-panel')?currentTaskButton:$('#sidebar-calendar')).focus({preventScroll:true});
    return;
  }
  const timeline=planner.calendarVisible();
  const scroller=timeline?calendarScroll:$('#planner-content');
  const onScreen=button=>{
    if(!button?.getClientRects().length)return false;
    if(!scroller.contains(button))return true;
    const rect=button.getBoundingClientRect(),viewport=scroller.getBoundingClientRect();
    const headerHeight=timeline&&button.closest('.calendar-day')?calendarGrid.querySelector('.calendar-days').offsetHeight:0;
    return rect.right>viewport.left&&rect.left<viewport.right&&rect.bottom>viewport.top+headerHeight&&rect.top<viewport.bottom&&
      !button.closest('[aria-hidden=true]');
  };
  let target=anchor?.isConnected?anchor:null;
  if(!target&&anchor){
    const key=anchor.dataset.replaySession?'replaySession':anchor.dataset.calendarEvent?'calendarEvent':anchor.dataset.task?'task':null;
    const idAttribute=key==='replaySession'?'data-replay-session':key==='calendarEvent'?'data-calendar-event':'data-task';
    const scope=anchor.closest('.calendar-day,.calendar-date,.planner-month-cell');
    const day=scope?.dataset.date||scope?.dataset.boardDay||anchor.dataset.occurrence;
    if(key){
      const options=[...scroller.querySelectorAll(`button[${idAttribute}="${CSS.escape(anchor.dataset[key])}"]`)].filter(onScreen);
      const sameDay=options.filter(button=>{
        const column=button.closest('.calendar-day,.calendar-date,.planner-month-cell');
        return (!day||day===(column?.dataset.date||column?.dataset.boardDay||button.dataset.occurrence))&&
          ['eventDay','occurrence','block'].every(name=>(anchor.dataset[name]||'')===(button.dataset[name]||''));
      });
      target=key==='replaySession'?sameDay.find(button=>button.dataset.replaySegment===anchor.dataset.replaySegment)||sameDay[0]:sameDay[0];
      if(!target&&key==='task'){
        const task=state.tasks.find(task=>task.id===anchor.dataset.task);
        if(anchor.dataset.block||task?.repeat==='none'){
          target=options.find(button=>(button.dataset.block||'')===(anchor.dataset.block||''));
        }
      }
    }
  }
  (onScreen(target)?target:timeline?scroller:$('#planner-heading')).focus({preventScroll:true});
}
function restoreCalendarEditorFocus(anchor){
  if(planner.calendarVisible())updatePlannerViewport();
  focusCalendarEditOrigin(anchor);
}
function finishCalendarEdit(){
  const anchor=lastAnchor,place=recapReturn;
  const returnSlot=activePanel==='event-editor'&&eventDraft?.keyboardSlot;
  const restore=editorScroll||(workspace==='calendar'?keepEditorScroll():null);
  closePanel(false);
  refreshTasks();
  restore?.();
  if(!returnToRecap(place)){
    if(returnSlot&&canUseCalendarCursor())returnToCalendarSlot(returnSlot);
    else restoreCalendarEditorFocus(anchor);
  }
}
$('#calendar-jump-date').addEventListener('change',event=>{
  if(!event.target.value)return;
  const date=new Date(`${event.target.value}T00:00:00`);
  if(!Number.isFinite(date.getTime()))return;
  if(planner.calendarVisible())scrollCalendarTo(date);
  else planner.jumpMonth(date);
});
calendarPanel.addEventListener('change',event=>{
  const id=event.target.dataset.calendarVisibility;
  if(!id)return;
  if(!setCalendarVisibility(id,event.target.checked)){event.target.checked=!event.target.checked;return;}
  renderCalendar();
});
calendarPanel.addEventListener('click',event=>{
  const quickAdd=event.target.closest('[data-calendar-quick-add]');
  if(quickAdd){
    openCompactQuickAdd(quickAdd,dayKey(planner.calendarVisible()?leadingPlannerDay():planner.calendarAnchor()));
    return;
  }
  const overlapStep=event.target.closest('[data-overlap-step]');
  if(overlapStep){cycleCalendarOverlap(selectedCalendarOverlap(),Number(overlapStep.dataset.overlapStep),false);return;}
  if(event.target.closest('#calendar-overlap-open')){selectedCalendarOverlap()?.click();return;}
  if(workspace==='calendar'&&event.detail>0&&calendarGrid.contains(event.target)){
    const overlap=event.target.closest('button[data-overlap-group]');
    if(overlap&&overlap!==selectedCalendarOverlap()&&!activePanel){
      selectCalendarOverlap(overlap,true);
      return;
    }
    if(!overlap&&calendarOverlapSelection)clearCalendarOverlap();
  }
  const manageTaskTypes=event.target.closest('[data-manage-task-types]');
  if(manageTaskTypes){openPanel('task-types',manageTaskTypes);return;}
  const reminderButton=event.target.closest('[data-open-task-reminders]');
  if(reminderButton){openPanel('task-reminders',reminderButton);return;}
  const renewal=event.target.closest('[data-open-subscription]');
  if(renewal){reviewSubscription(renewal,renewal.dataset.openSubscription);return;}
  const subscription=event.target.closest('[data-subscriptions]');
  if(subscription){openSubscriptions(subscription);return;}
  const reply=event.target.closest('[data-record-waiting-reply]');
  if(reply){openWaitingReply(reply.dataset.recordWaitingReply,reply);return;}
  if(event.target.closest('#calendar-toggle-sidebar')){
    calendarPanel.classList.toggle(compactCalendarRail.matches?'calendar-rail-open':'calendar-rail-collapsed');
    syncCalendarRail();return;
  }
  const miniStep=event.target.closest('[data-calendar-mini-step]');
  if(miniStep){
    const step=Number(miniStep.dataset.calendarMiniStep);
    renderCalendarRail(new Date(railDate+'T12:00:00'),new Date(railMonth.getFullYear(),railMonth.getMonth()+step,1));return;
  }
  const miniDay=event.target.closest('[data-calendar-mini-day]');
  if(miniDay){
    const date=new Date(miniDay.dataset.calendarMiniDay+'T12:00:00');
    if(planner.calendarVisible())scrollCalendarTo(date,calendarStartMinute(date,Number(calendarPanel.dataset.visibleDays)));
    else planner.jumpMonth(date);
    if(compactCalendarRail.matches){calendarPanel.classList.remove('calendar-rail-open');syncCalendarRail();calendarRailToggle.focus();}
    return;
  }
  const listEditor=event.target.closest('[data-calendar-list-new],[data-calendar-list-edit]');
  if(listEditor){openPanel('calendar-list-editor',listEditor);return;}
  const templates=event.target.closest('[data-calendar-day-templates]');
  if(templates){openDayTemplates(templates);return;}
  const actualDraft=event.target.closest('[data-draft-actual-tomorrow]');
  if(actualDraft){openActualDayDraft(actualDraft);return;}
  const tradeoffs=event.target.closest('[data-open-tradeoffs]');
  if(tradeoffs){tradeoffTaskId='';tradeoffPreview=[];openPanel('task-tradeoffs',tradeoffs);return;}
  const mistakes=event.target.closest('[data-open-mistakes]');
  if(mistakes){mistakeNotebook.open({},mistakes);return;}
  const activity=event.target.closest('button[data-calendar-activity]');
  if(activity){
    const layer=activity.dataset.calendarActivity;
    if(scheduleLayer===layer)return;
    const wasTimeline=planner.calendarVisible();
    const date=wasTimeline?leadingPlannerDay():planner.calendarAnchor();
    const height=wasTimeline&&calendarGrid.querySelector('.calendar-day')?.offsetHeight;
    const minute=height?timelineMinuteAt(calendarScroll.scrollTop,height):undefined;
    setCalendarActivity(layer);
    if(layer==='actual'&&!calendarShelf.hidden){setCalendarShelf(false);activity.focus();}
    if(layer!=='planned'&&!wasTimeline){
      returnToCalendarMonth=true;planner.setCalendarLayout('day',date);
    }else if(layer==='planned'&&returnToCalendarMonth){
      returnToCalendarMonth=false;planner.setCalendarLayout('month',date);
    }else if(wasTimeline){
      renderCalendar();scrollCalendarTo(date,minute??calendarStartMinute(date,Number(calendarPanel.dataset.visibleDays)));
    }
    return;
  }
  if(scheduleLayer!=='planned'&&event.target.closest('[data-calendar-layout]'))returnToCalendarMonth=false;
  const overlapReview=event.target.closest('[data-review-actual-overlaps]');
  if(overlapReview){overlapReviewDay=overlapReview.dataset.reviewActualOverlaps;overlapTrimId=null;openPanel('actual-overlaps',overlapReview);return;}
  const activityBlock=event.target.closest('[data-actual-activity]');
  const crochetBlock=event.target.closest('[data-crochet-session]');
  if(crochetBlock){openPanel('crochet-session',crochetBlock);return;}
  if(activityBlock){
    const activity=state.actualActivities.find(item=>item.id===activityBlock.dataset.actualActivity);
    if(activity)openActualActivity(activityBlock,activity);
    return;
  }
  const attendanceBlock=event.target.closest('[data-event-attendance]');
  if(attendanceBlock){
    const item=state.eventAttendance.find(record=>record.id===attendanceBlock.dataset.eventAttendance);
    if(item)openEventAttendance(attendanceBlock,item.eventId,item.day);
    return;
  }
  const logActivity=event.target.closest('[data-log-actual-activity]');
  if(logActivity){
    const day=dayKey(leadingPlannerDay()),now=new Date();
    const end=day===dayKey(now)?Math.max(1,now.getHours()*60+now.getMinutes()):570;
    openActualActivity(logActivity,{day,start:Math.max(0,end-30),end});return;
  }
  const replay=event.target.closest('[data-replay-session]');
  if(replay){openPanel('focus-replay',replay);return;}
  const recap=event.target.closest('[data-day-recap]');
  if(recap){openPanel('day-recap',recap);return;}
  const buildWeek=event.target.closest('[data-build-week]');
  if(buildWeek){openWeekBuilder(buildWeek);return;}
  const catchUp=event.target.closest('[data-catch-up]');
  if(catchUp){openCatchUp(catchUp);return;}
  const availability=event.target.closest('[data-open-availability]');
  if(availability){editingAvailabilityId='';openPanel('availability',availability);return;}
  const deadline=event.target.closest('[data-plan-deadline]');
  if(deadline){openDeadlinePlanner(null,deadline);return;}
  const plan=event.target.closest('[data-plan-tomorrow]');
  if(plan){openPanel('plan-tomorrow',plan);return;}
  const replan=event.target.closest('[data-replan-today]');
  if(replan){
    replanLostMinutes=0;
    replanReleaseTentative=false;
    rebuildReplan();
    openPanel('replan-today',replan);
    return;
  }
  const reflow=event.target.closest('[data-calendar-reflow]');
  if(reflow){openCalendarReflow(reflow);return;}
  const ritualSchedule=event.target.closest('[data-calendar-rituals]');
  if(ritualSchedule){openPanel('ritual-schedules',ritualSchedule);return;}
  const ritualButton=event.target.closest('[data-ritual-open],[data-ritual-check]');
  if(ritualButton){handleRitualAction(ritualButton);return;}
  const dayHeading=event.target.closest('[data-calendar-day]');
  if(dayHeading){
    const date=new Date(`${dayHeading.dataset.calendarDay}T00:00:00`);
    if(dayHeading.closest('.calendar-midnight'))scrollCalendarTo(date,0);
    else planner.setCalendarLayout('day',date);
    calendarScroll.focus({preventScroll:true});
    return;
  }
  const addEvent=event.target.closest('[data-calendar-add-event]');
  const batch=event.target.closest('#book-task-batch');
  if(batch){openPanel('task-batch',batch);return;}
  if(addEvent){openCalendarEvent(addEvent);return;}
  const add=event.target.closest('[data-calendar-new]');
  if(add){
    const project=$('#calendar-project').value;
    if(workspace==='calendar')openCalendarEvent(add,{...calendarDraft(),type:'task'});
    else openTaskEditor(null,add,{...calendarDraft(),projectId:project==='all'||project==='inbox'?'':project});
    return;
  }
  const step=event.target.closest('[data-calendar-step]')?.dataset.calendarStep;
  if(event.target.closest('#calendar-next-work')){jumpToCalendarWork();return;}
  if(step){
    if(step==='today')goToCalendarToday();
    else if(!planner.calendarVisible())planner.jumpMonth(planner.calendarAnchor(),step==='next'?1:-1);
    else scrollCalendarTo(shiftDay(leadingPlannerDay(),Number(calendarPanel.dataset.visibleDays)*(step==='next'?1:-1)));
    return;
  }
  const protectedButton=event.target.closest('[data-protected-gap]');
  if(protectedButton){
    const rule=state.availability.find(item=>item.id===protectedButton.dataset.protectedGap&&item.day);
    if(rule)openDayCanvasGap(rule.day,rule.from,protectedButton,rule.id);
    return;
  }
  const block=event.target.closest('.calendar-block');
  if(block){
    if(!block.classList.contains('calendar-ritual-block'))openCalendarBlock(block);
    return;
  }
  const allDay=event.target.closest('.calendar-all-day-task');
  if(allDay){if(allDay.dataset.calendarEvent)openCalendarBlock(allDay);else openTaskEditor(allDay.dataset.task,allDay);return;}
  if(workspace==='calendar'&&scheduleLayer==='actual'){
    const column=event.target.closest('#calendar-scroll .calendar-day[data-date]');
    if(column&&!event.target.closest('button')){
      const day=column.dataset.date,minute=rawCalendarPointerMinute(event,column);
      const gap=actualActivityGap(occupiedActualTime(day,null,Date.now()),minute);
      if(gap){
        const start=Math.max(gap.start,calendarPointerMinute(event,column));
        const end=Math.min(gap.end,start+15);
        if(end>start)openActualActivity(calendarScroll,{day,start,end});
      }
      return;
    }
  }
  if(workspace==='calendar'&&scheduleLayer!=='actual'){
    const button=event.target.closest('button');
    const allDayTarget=event.target.closest('[data-calendar-all-day-create]');
    const monthCell=event.target.closest('.planner-month-cell[data-board-day]');
    if((allDayTarget&&(!button||button===allDayTarget))||(monthCell&&!button)){
      const date=allDayTarget?.dataset.calendarAllDayCreate||monthCell.dataset.boardDay;
      openCalendarEvent(button||$('#planner-heading'),{date,time:'09:00',allDay:true});return;
    }
    const column=!button&&event.target.closest('#calendar-scroll .calendar-day[data-date]');
    if(column){
      if(rawCalendarPointerMinute(event,column)>=1440)return;
      const minute=calendarPointerMinute(event,column),day=column.dataset.date;
      calendarSlotPreview.remove();
      if(event.shiftKey||isDayCanvas()&&!event.target.closest('.calendar-create-strip'))openDayCanvasGap(day,minute);
      else openCalendarEvent(calendarScroll,{date:day,time:timeValue(minute)});
      return;
    }
  }
  const trayTask=event.target.closest('.calendar-tray-task');
  if(trayTask)openBlockEditor(trayTask.dataset.task,trayTask,null,workspace==='calendar'?calendarDraft():null);
});
calendarScroll.addEventListener('dblclick',event=>{
  if(workspace==='calendar')return;
  const day=event.target.closest('.calendar-day');
  if(!day||event.target.closest('button'))return;
  openTaskEditor(null,calendarScroll,{date:day.dataset.date,time:timeValue(dropMinute(event,day))});
});

taskSidebar.addEventListener('click',event=>{
  const button=event.target.closest('button');
  const card=button?.closest('[data-task]');
  if(!card)return;
  if(button.classList.contains('task-more')){openTaskMenu(card.dataset.task,button);return;}
  if(button.classList.contains('task-open'))openTaskEditor(card.dataset.task,button);
  if(button.classList.contains('task-active')){
    const task=state.tasks.find(item=>item.id===card.dataset.task);
    if(!task||waitingOn(task).length)return;
    if(!requestTaskSelection(task,button))return;
    refreshTasks();
    taskSidebar.querySelector(`[data-task="${CSS.escape(state.activeTask)}"] .task-active`)?.focus();
  }
});
taskSidebar.addEventListener('change',event=>{
  const checkbox=event.target;
  if(!checkbox.classList.contains('task-check'))return;
  const task=state.tasks.find(item=>item.id===checkbox.closest('[data-task]').dataset.task);
  if(!task || taskStatus(task)==='upcoming')return;
  const column=checkbox.closest('[data-task-column]').dataset.taskColumn;
  const restoreFocus=preserveTaskCheckFocus(checkbox,
    ()=>taskBoard.querySelectorAll(`[data-task-column="${column}"] .task-check`),()=>$('#sidebar-add-task'));
  const undo=markTask(task,checkbox.checked,undefined,checkbox);
  const saved=persist();
  if(!saved)undo?.(state);
  refreshTasks();
  restoreFocus();
  if(saved)confirmChange(checkbox.checked?'Task completed.':'Task reopened.',undo,`${checkbox.checked?'Completed':'Reopened'} ${task.text}`);
});
function setMediaStatus(message){
  const status=$('#media-status');
  if(status)status.textContent=message;
}
function renderSoundtracks(selected){
  const picker=$('#soundtrack-picker');
  const current=selected??state.soundtracks.find(item=>item.source===state.mediaSource&&item.link===state[state.mediaSource])?.id??'';
  picker.innerHTML='<option value="">Choose a saved soundtrack</option>'+state.soundtracks.map(item=>
    `<option value="${escape(item.id)}">${escape(item.name)} · ${item.source==='youtube'?'YouTube':'Spotify'}</option>`).join('');
  picker.value=current;
  $('#remove-soundtrack').disabled=!picker.value;
}
function applySoundtrack(id){
  const item=state.soundtracks.find(track=>track.id===id);
  $('#remove-soundtrack').disabled=!item;
  if(!item)return;
  const changed=selectSoundtrack(item);
  if(changed===null){renderSoundtracks();return;}
  if(changed){mountMedia();renderSoundtracks(id);positionPanel(visiblePanel(),lastAnchor);}
}
function selectSoundtrack(item){
  const previous=state[item.source],source=state.mediaSource;
  if(previous===item.link&&source===item.source)return false;
  state[item.source]=item.link;state.mediaSource=item.source;
  if(!persist()){
    state[item.source]=previous;state.mediaSource=source;
    return null;
  }
  return true;
}
function openPromptSoundtrack(id){
  const item=state.soundtracks.find(track=>track.id===id);
  if(!item)return 'This soundtrack is no longer saved.';
  const changed=selectSoundtrack(item);
  if(changed===null)return 'Could not load the soundtrack on this device.';
  if(changed&&$('#music-panel'))mountMedia();
  openPanel('music',$('#prompt-input'));
  renderSoundtracks(id);
  const source=item.source==='youtube'?'YouTube':'Spotify';
  return `Loaded ${item.name} · ${source}. Press Play in the player.`;
}
function saveSoundtrack(form){
  const field=form.elements.name,name=field.value.trim(),source=state.mediaSource,link=$('#media-link').value.trim();
  if(!name){field.focus();return;}
  const match=state.soundtracks.find(item=>item.source===source&&item.name.toLowerCase()===name.toLowerCase());
  const [item]=loadSoundtracks([{id:match?.id||crypto.randomUUID(),name,source,link}]);
  if(!item){
    setMediaStatus('Paste a valid link for the current service before saving.');
    $('#media-link').focus();return;
  }
  const previous=state.soundtracks;
  state.soundtracks=match?previous.map(track=>track===match?item:track):[...previous,item];
  if(!persist()){state.soundtracks=previous;return;}
  renderSoundtracks();
  field.value='';form.closest('details').open=false;
  $('#soundtrack-picker').focus();
  setMediaStatus('Soundtrack saved.');
}
function mountMedia(){
  const wrap=$('#music-player-wrap'),source=state.mediaSource;
  const youtube=source==='youtube';
  const track=youtube?youtubeContent(state.youtube):spotifyPath(state.spotify);
  youtubeEmbed.clear();
  spotifyEmbed.clear(wrap);
  for(const button of root.querySelectorAll('[data-media-source]'))button.setAttribute('aria-pressed',String(button.dataset.mediaSource===source));
  const label=youtube?'YouTube':'Spotify',field=$('#media-link');
  $('#media-link-label').textContent=youtube?'YouTube video or playlist link':'Spotify playlist, album, or track link';
  field.placeholder=youtube?'https://www.youtube.com/watch?v=…':'https://open.spotify.com/playlist/…';
  field.value=state[source];
  const external=$('#open-media-external');
  external.href=youtube?(track?youtubeLinks(track).watch:'https://www.youtube.com/'):(track?'https://open.spotify.com/'+track:'https://open.spotify.com/');
  external.textContent='Open '+(youtube?'on ':'in ')+label;
  $('#remove-player').hidden=!state[source];
  $('#pop-out-youtube').hidden=!youtube||!track;
  renderSoundtracks();
  setMediaStatus(track?'Press play in the '+label+' player.':'Paste a link to start '+label+'.');
  if(!track)return;
  if(youtube)youtubeEmbed.mount(wrap,track);else spotifyEmbed.mount(wrap,track);
}
function popOutYouTube(){
  const panel=visiblePanel();
  if(panel?.id!=='music-panel'||state.mediaSource!=='youtube'||!youtubeContent(state.youtube))return;
  closePanel(false);
  panel.classList.remove('music-hidden');panel.classList.add('music-mini');
  panel.inert=false;panel.setAttribute('aria-hidden','false');panel.setAttribute('aria-modal','false');
  panel.removeAttribute('aria-labelledby');panel.setAttribute('aria-label','YouTube mini player');
  panel.querySelector('.music-mini-bar').hidden=false;
  $('#restore-media-panel').focus({preventScroll:true});
}
function mediaPanelAnchor(){
  const tools=gardenToolAnchor('music'),selected=workspaceButton(workspace);
  return tools.getClientRects().length?tools:selected?.getClientRects().length?selected:workspaceMore;
}
function changeSound(key,value){
  state.sounds[key]=value;
  const field=$(`[data-sound-level="${key}"]`);
  if(field){field.value=value;field.nextElementSibling.value=`${value}%`;}
  syncSound(true);
}

root.addEventListener('click',e=>{
  const logOutput=e.target.closest('[data-session-output]');
  if(logOutput){openSessionOutput(logOutput);return;}
  const copyPath=e.target.closest('[data-copy-output-path]');
  if(copyPath){
    const path=copyPath.parentElement.querySelector('code').textContent;
    if(navigator.clipboard)navigator.clipboard.writeText(path).then(()=>toast('File path copied.'),()=>toast('Select the displayed path to copy it.'));
    else toast('Select the displayed path to copy it.');
    return;
  }
  const replanOption=e.target.closest('[data-replan-alternative]');
  if(replanOption&&activePanel==='replan-today'){
    chooseReplanAlternative(replanOption.dataset.replanAlternative);return;
  }
  const tentativeOption=e.target.closest('[data-replan-tentative]');
  if(tentativeOption&&activePanel==='replan-today'){
    const {lostMinutes,cutoff}=$('#replan-cutoff-form').elements;
    const pending={lostMinutes:lostMinutes.value,cutoff:cutoff.value};
    replanReleaseTentative=tentativeOption.dataset.replanTentative==='release';
    rebuildReplan();
    refreshPanel();
    const settings=$('#replan-cutoff-form').elements;
    for(const [name,value] of Object.entries(pending))settings[name].value=value;
    updateReplanApply();
    ($('[data-replan-tentative][aria-pressed="true"]')||$('#replan-cutoff')).focus({preventScroll:true});
    return;
  }
  const booking=e.target.closest('[data-linked-booking]');
  if(booking){
    showScheduledBlock({taskId:booking.dataset.linkedBooking,blockId:booking.dataset.bookingId,date:booking.dataset.bookingDate});
    return;
  }
  if(activePanel==='task-types'){
    const list=$('#task-type-editor-list');
    const step=e.target.closest('[data-task-type-step]');
    if(step){
      const row=step.closest('[data-type-id]');
      if(step.dataset.taskTypeStep==='-1'&&row.previousElementSibling)list.insertBefore(row,row.previousElementSibling);
      if(step.dataset.taskTypeStep==='1'&&row.nextElementSibling)list.insertBefore(row.nextElementSibling,row);
      updateTaskTypeOrderControls();
      (step.disabled?row.querySelector('[data-task-type-step]:enabled'):step)?.focus();
      return;
    }
    if(e.target.closest('#add-custom-task-type')){
      list.insertAdjacentHTML('beforeend',taskTypeEditorRow({id:`type:${crypto.randomUUID()}`,label:'',color:'#548e8d'},true));
      updateTaskTypeOrderControls();list.lastElementChild.querySelector('[name="label"]').focus();return;
    }
    const remove=e.target.closest('[data-remove-new-type]');
    if(remove){
      remove.closest('[data-type-id]').remove();updateTaskTypeOrderControls();$('#add-custom-task-type').focus();return;
    }
  }
  if(e.target.closest('#clear-event-attendance')){clearEventAttendance();return;}
  if(e.target.closest('#open-attendance-event-edit')){
    const event=state.calendarEvents.find(item=>item.id===attendanceTarget.eventId);
    if(event?.manual)openCalendarEvent(lastAnchor);
    else if(event)openPanel('imported-event',lastAnchor);
    return;
  }
  if(e.target.closest('#delete-actual-activity')){deleteActualActivity();return;}
  if(e.target.closest('#open-crochet-session-project')){
    const block=selectedCrochetSession();
    if(block){
      visitWorkspace('crochet');
      if(workspace==='crochet')crochet.focusProject(block.crochetSession.projectId);
    }
    return;
  }
  if(activePanel==='actual-overlaps'){
    const adjust=e.target.closest('[data-adjust-overlap]'),mark=e.target.closest('[data-mark-overlap]');
    if(adjust){overlapTrimId=adjust.dataset.adjustOverlap;refreshActualOverlapReview();return;}
    if(e.target.closest('[data-overlap-back]')){overlapTrimId=null;refreshActualOverlapReview();return;}
    if(mark){
      const pair=actualOverlapPairs(reviewOverlapEntries(),state.intentionalActualOverlaps).find(item=>item.id===mark.dataset.markOverlap);
      if(!pair||pair.first.live||pair.second.live){refreshActualOverlapReview();return;}
      if(!saveActualOverlapChange('intentionalActualOverlaps',pair.id,pair.intentional?undefined:pair.id,
        pair.intentional?'Intentional mark removed.':'Overlap marked intentional.'))toast('Could not save the overlap.');
      return;
    }
  }
  if(activePanel==='task-editor'&&e.target.closest('[data-optional-decision]')){
    resolveOptionalCutoff(e.target.closest('[data-optional-decision]').dataset.optionalDecision);return;
  }
  if(activePanel==='context-reminders'){
    const remove=e.target.closest('[data-remove-context-reminder]');
    if(remove){
      if(removeContextReminder(remove.dataset.removeContextReminder)){
        updateContextReminderList();$('#context-reminder-form [name="text"]').focus({preventScroll:true});
      }
      return;
    }
  }
  if(activePanel==='task-reminders'){
    const edit=e.target.closest('[data-edit-reminded-task]');
    if(edit){openTaskEditor(edit.dataset.editRemindedTask,lastAnchor);return;}
    const clear=e.target.closest('[data-clear-task-reminder]');
    if(clear){
      const previous=state.tasks;
      state.tasks=previous.map(task=>task.id===clear.dataset.clearTaskReminder?
        {...task,reminderAt:null,reminderShown:false,reminderPopupAt:null,reminderHold:false}:task);
      if(!persist()){state.tasks=previous;return;}
      refreshTasks();refreshPanel();$('#task-reminder-form [name="title"]')?.focus();
      toast('Reminder cleared. The task is still in Planner.');
      return;
    }
    if(e.target.closest('#task-reminder-notifications')){toggleNotifications();return;}
  }
  if(e.target.closest('[data-editor-schedule]')){$('#task-date')?.focus();return;}
  if(e.target.closest('[data-catch-up-review]')){catchUpPreview=null;showCatchUpStage();return;}
  if(e.target.closest('[data-catch-up-apply]')){saveCatchUp();return;}
  const officeQuestion=e.target.closest('[data-office-question]');
  if(officeQuestion){
    if(activePanel==='office-retry')closePanel();
    officeHours.openQuestion(officeQuestion.dataset.officeQuestion);return;
  }
  const tomorrow=e.target.closest('[data-schedule-tomorrow]');
  if(tomorrow){setScheduleTomorrow(tomorrow.form);return;}
  const followUpOpening=e.target.closest('[data-find-follow-up-opening]');
  if(followUpOpening){updateFollowUpOpening(followUpOpening.form);return;}
  const setup=e.target.closest('[data-start-focus-setup]');
  if(setup){startFocusSetup(setup.dataset.startFocusSetup);return;}
  const incomplete=e.target.closest('[data-incomplete-action]');
  if(incomplete){actOnIncomplete(incomplete.dataset.sessionId,incomplete.dataset.incompleteAction,incomplete);return;}
  const adminAction=e.target.closest('[data-admin-action]');
  if(adminAction){runAdminSandbox(adminAction.dataset.adminAction);return;}
  const constellation=e.target.closest('[data-guide-constellation]');
  if(constellation){openUnlockedConstellation(constellation.dataset.guideConstellation,constellation,gardenThrough||snapshotThrough);return;}
  const classFit=e.target.closest('[data-class-fit-task]');
  if(classFit){startClassFitTask(classFit.dataset.classFitTask,$('#class-buffer').valueAsNumber);return;}
  if(e.target.closest('[data-preview-rubric]')){
    const form=$('#task-editor-form'),items=parseRubric(form.elements.rubricText.value);
    const preview=form.querySelector('[data-rubric-preview]');
    preview.innerHTML=items.length?`<fieldset><legend>Choose subtasks to add when you save</legend>${items.map((item,index)=>
      `<div class="rubric-row"><label><input type="checkbox" name="rubricItem" value="${index}" checked> ${escape(item.text)}</label>
        <label>Points<input name="rubricPoints:${index}" type="number" min="0" max="10000" step=".01" value="${item.points??''}"></label></div>`).join('')}</fieldset>`:
      '<p>Paste at least one rubric item to preview.</p>';
    return;
  }
  const color=e.target.closest('[data-task-color-choice]');
  if(color){saveQuickTaskColor(color);return;}
  const deleteCalendar=e.target.closest('[data-calendar-list-delete]');
  if(deleteCalendar){removeCalendar(deleteCalendar);return;}
  const resource=e.target.closest('[data-resource-edit],[data-resource-pin],[data-resource-remove]');
  if(resource){resourceAction(resource);return;}
  if(e.target.closest('#cancel-resource-edit')){
    resourceEditId='';refreshPanel();$('#resource-title').focus();return;
  }
  if(e.target.closest('#delete-day-template')){
    const removed=state.calendarDayTemplates.find(item=>item.id===dayTemplateId);
    if(!removed)return;
    const remaining=state.calendarDayTemplates.filter(item=>item!==removed);
    if(updateDayTemplates(remaining,remaining[0]?.id||''))confirmChange('Day template deleted.',withUndoDetails(latest=>{
      if(latest.calendarDayTemplates.some(item=>item.id===removed.id))return false;
      latest.calendarDayTemplates.push(removed);
      return true;
    },[{title:removed.name,before:'Saved Calendar day template',after:'Template deleted'}]));
    return;
  }
  if(e.target.closest('[data-return-garden-tools]')){
    openPanel('garden-tools',$('#garden-tools'));
    ($(`[data-home-tool="${lastGardenTool}"]:not([hidden])`)||$('#garden-tool-search')).focus({preventScroll:true});
    return;
  }
  const settings=e.target.closest('[data-garden-setting]');
  if(settings){
    const destination=settings.dataset.gardenSetting;
    if(destination==='backup'){backup.open();return;}
    if(destination!==activePanel){
      const anchor=lastAnchor;
      if(anchor?.id==='garden-tools')lastGardenTool=destination;
      openPanel(destination,anchor);
      $(`#garden-setting-${destination}-${destination}`).focus({preventScroll:true});
    }
    return;
  }
  const homeTool=e.target.closest('[data-home-tool]');
  if(homeTool){
    const id=homeTool.dataset.homeTool;
    lastGardenTool=id;
    if(id==='help'){closePanel();helpGuide.open();return;}
    if(id==='backup'){closePanel();backup.open();return;}
    if(id==='garden-studio'){openGardenStudio();return;}
    openPanel(id,gardenSettingsSections.some(([section])=>section===id)?$('#garden-tools'):gardenToolAnchor(id));return;
  }
  if(e.target.closest('#open-break-ideas')){openPanel('break-ideas',gardenToolAnchor('pagoda'));return;}
  const breakStart=e.target.closest('#early-break-start');
  if(breakStart){startEarlyBreakSuggestion(breakStart);return;}
  if(e.target.closest('#early-break-next-phase')){
    if(state.timer.status==='idle'&&(state.timer.sequence||state.timer.taskPlan?.stage==='second')){
      closePanel(false);timerButton.click();timerButton.focus({preventScroll:true});
    }
    return;
  }
  if(e.target.closest('#next-break-idea')){breakIdeaIndex++;renderBreakSuggestion();return;}
  const removeIdea=e.target.closest('[data-remove-break-idea]');
  if(removeIdea){
    if(saveBreakIdeas(state.breakIdeas.filter(idea=>idea.id!==removeIdea.dataset.removeBreakIdea)))confirmChange('Break idea removed.');
    return;
  }
  const useDraft=e.target.closest('[data-use-week-draft]');
  if(useDraft){
    const option=weekComparison.find(item=>item.id===useDraft.dataset.useWeekDraft);
    if(!option)return;
    const draft=draftStudyWeek(weekData(),option.settings);
    if(!draft){weekComparison=[];refreshPanel();confirmChange('The calendar changed. Compare drafts again.');return;}
    weekSettings=option.settings;weekComparison=[];showWeekDraft(draft);return;
  }
  if(e.target.closest('[data-open-garden-studio]')){openGardenStudio();return;}
  const layoutButton=e.target.closest('[data-view-garden-layout]');
  if(layoutButton){
    const layout=state.gardenLayouts.find(item=>item.id===layoutButton.dataset.viewGardenLayout);
    if(layout)setGardenSnapshot(layout.through,layout.id);
    return;
  }
  if(e.target.closest('[data-open-postcard]')){openGardenPostcard();return;}
  if(e.target.closest('[data-postcard-viewpoints]')){openPostcardViewpoints(activePanel==='garden-studio'?studio.postcardScene():undefined);return;}
  if(e.target.closest('[data-open-garden-comparison]')){openGardenComparison();return;}
  if(e.target.closest('[data-semester-replay]')){
    const range=$('#garden-range'),from=range.elements.from.value,through=range.elements.through.value;
    if(!range.reportValidity())return;
    if(from&&through&&from>through){toast('Choose an end date after the start.');return;}
    const history=state.gardenGrowth,courses=gardenCourses(history,state.projects),design=sceneGardenDesign();
    openSemesterReplay({history,from,through,label:item=>landmarkDate(item.day)+' · '+landmarkTypes[item.kind].event+' · '+item.title,
      paint:(container,visible)=>mountGardenPreview(container,{...effectiveAppearance,lighting:'dusk',motion:'still'},{history,courses,design,visible})});return;
  }
  if(e.target.closest('#apply-preview-season')){applyPreviewSeason();return;}
  if(e.target.closest('[data-inscription-postcard]')){
    const caption=state.gardenGrowth[selectedLandmark]?.inscription;
    if(caption)openGardenPostcard(caption);
    return;
  }
  if(e.target.closest('#postcard-month')){
    $('#postcard-caption').value=new Date(`${snapshotThrough||dayKey()}T12:00:00`).toLocaleDateString([],{month:'long',year:'numeric'});
    $('#postcard-caption').focus();return;
  }
  const look=e.target.closest('[data-apply-garden-look],[data-remove-garden-look]');
  if(look){
    if(look.dataset.applyGardenLook)applyGardenLook(look.dataset.applyGardenLook);
    else{
      const previous=state.gardenLooks;
      state.gardenLooks=previous.filter(item=>item.id!==look.dataset.removeGardenLook);
      if(!persist()){state.gardenLooks=previous;return;}
      refreshPanel();$('#garden-look-name')?.focus();confirmChange('Garden look removed.');
    }
    return;
  }
  if(e.target.closest('[data-evening-lights]')){openEveningLights();return;}
  const resumeBundle=e.target.closest('[data-resume-bundle]');
  if(resumeBundle){startBundle(resumeBundle.dataset.resumeBundle);return;}
  const pauseBundle=e.target.closest('[data-pause-bundle]');
  if(pauseBundle){stopBundle(pauseBundle);return;}
  if(e.target.closest('[data-bundle-planner]')){runHelpAction('bundles');return;}
  const tradeoff=e.target.closest('[data-apply-tradeoff]');
  if(tradeoff){applyTradeoff(Number(tradeoff.dataset.applyTradeoff));return;}
  const mistake=e.target.closest('[data-task-mistakes]');
  if(mistake){
    const task=state.tasks.find(item=>item.id===editingTaskId);
    if(task)mistakeNotebook.open({taskId:task.id,title:task.text},mistake);
    return;
  }
  const inboxTab=e.target.closest('[data-capture-inbox-tab]');
  if(inboxTab){
    captureInboxTab=inboxTab.dataset.captureInboxTab;
    captureInboxIndex=0;refreshPanel();
    $(`[data-capture-inbox-tab="${captureInboxTab}"]`)?.focus();return;
  }
  const restore=e.target.closest('[data-restore-capture]');
  if(restore){restoreCapture(restore.dataset.restoreCapture);captureInboxFocus();return;}
  if(e.target.closest('#focus-today-goal')){compass.openGoal();return;}
  if(e.target.closest('#open-day-recap')){openPanel('day-recap',$('[data-panel="progress"]'));return;}
  if(e.target.closest('#recap-open-tomorrow')){runHelpAction('tomorrow');return;}
  const recapAction=e.target.closest('[data-recap-action]');
  if(recapAction){actOnRecapItem(recapAction);return;}
  const recap=e.target.closest('.recap-entry');
  if(recap){
    const {recapTask,recapCapture,recapRitual,date}=recap.dataset;
    recapOrigin=lastAnchor;
    if(recap.hasAttribute('data-recap-entry-key'))recapReturn=rememberRecapPlace(recap);
    if(recapTask)openTaskEditor(recapTask,recap);
    else if(recap.hasAttribute('data-recap-block'))openCalendarBlock(recap);
    else if(recapCapture)openCapturedThought(recapCapture);
    else if(recapRitual==='journal'){visitWorkspace('journal');journal.openDate(date);}
    else if(recapRitual)visitWorkspace(recapRitual==='crochet'?'crochet':'reading');
    return;
  }
  const history=e.target.closest('#open-garden-history,#garden-history-today,[data-garden-history-open]');
  if(history){openPanel(history.id==='garden-history-today'?'progress':'garden-history',$('[data-panel="progress"]'));return;}
  if(e.target.closest('[data-garden-clear-range]')){
    gardenFrom='';gardenThrough='';refreshPanel();$('#garden-range input')?.focus();return;
  }
  const course=e.target.closest('[data-guide-course]');
  if(course){openGardenCourse(course.dataset.guideCourse,$('[data-panel="progress"]'));return;}
  const historyFilter=e.target.closest('[data-history-filter]');
  if(historyFilter){
    gardenHistoryFilter=historyFilter.dataset.historyFilter;refreshPanel();
    $(`[data-history-filter="${gardenHistoryFilter}"]`)?.focus({preventScroll:true});return;
  }
  const landmark=e.target.closest('[data-history-landmark]');
  if(landmark){openGardenLandmark(Number(landmark.dataset.historyLandmark));return;}
  const book=e.target.closest('[data-landmark-book]');
  if(book){visitWorkspace('reading');reading.openBook(book.dataset.landmarkBook);return;}
  const exam=e.target.closest('[data-landmark-exam]');
  if(exam){
    visitWorkspace('planner');planner.openProject(exam.dataset.examProject);
    examPlans.open(exam.dataset.examProject,exam.dataset.landmarkExam,$('[data-project-exams]'));return;
  }
  const approval=e.target.closest('[data-approve-week-day]');
  if(approval){approveWeekDay(approval.dataset.approveWeekDay);return;}
  const restoreWeek=e.target.closest('[data-restore-week-slot]');
  if(restoreWeek){
    const slot=skippedWeekSlots.find(item=>item.draftId===Number(restoreWeek.dataset.restoreWeekSlot));
    if(!slot)return;
    const slots=[...weekSlots,slot],draft=currentWeekDraft(slots);
    if(!draft){announce('Refresh the draft to update its date range.');return;}
    skippedWeekSlots=skippedWeekSlots.filter(item=>item!==slot);
    weekSlots=slots;weekDraft=draft;refreshPanel();
    $(`[data-edit-week-slot="${slot.draftId}"]`)?.focus({preventScroll:true});return;
  }
  const editWeekSlot=e.target.closest('[data-edit-week-slot],[data-cancel-week-slot],[data-skip-week-slot]');
  if(editWeekSlot){
    const {editWeekSlot:edit,skipWeekSlot:skip}=editWeekSlot.dataset;
    const returnId=weekEditId;
    weekEditId=edit===undefined?null:Number(edit);
    if(skip!==undefined){
      const slot=weekSlots.find(slot=>slot.draftId===Number(skip));
      if(!slot)return;
      const slots=weekSlots.filter(slot=>slot.draftId!==Number(skip));
      const draft=currentWeekDraft(slots);
      if(!draft){announce('Refresh the draft to update its date range.');return;}
      skippedWeekSlots=[...skippedWeekSlots,slot];weekSlots=slots;weekDraft=draft;
    }
    refreshPanel();
    const target=edit!==undefined?$('#week-slot-form select'):skip!==undefined?$('#week-draft-heading'):$(`[data-edit-week-slot="${returnId}"]`);
    target?.focus({preventScroll:true});return;
  }
  const viewProject=e.target.closest('[data-view-project]');
  if(viewProject){visitWorkspace('planner');planner.openProject(viewProject.dataset.viewProject);return;}
  if(e.target.closest('#project-context-ready')){closePanel(false);timerButton.focus({preventScroll:true});return;}
  const availability=e.target.closest('[data-edit-availability],#new-availability');
  if(availability){editingAvailabilityId=availability.dataset.editAvailability||'';refreshPanel();$('#availability-name').focus();return;}
  const phase=e.target.closest('[data-phase-action]');
  if(phase){changePhaseRows(phase);return;}
  const routineEditorButton=e.target.closest('#add-routine-sequence,[data-edit-routine]');
  if(routineEditorButton){
    editingRoutineId=routineEditorButton.dataset.editRoutine||null;
    openPanel('routine-editor',gardenToolAnchor('pagoda'));return;
  }
  const fit=e.target.closest('[data-fit-task]');
  if(fit){
    const minutes=Number($('#fit-minutes').value);
    const task=tasksWithinTime(gardenFocusQueue(),minutes,fitEnergy,true).find(item=>item.id===fit.dataset.fitTask);
    if(!task||state.timer.block||state.timer.sequence||state.timer.mistakeId||state.timer.mode==='focus'&&state.timer.id)return;
    const timing=taskTimeFit(task,minutes,true);
    if(!saveTaskSelection(task,timing.minutes))return;
    closePanel(false);refreshTasks();timerButton.focus({preventScroll:true});
    announce(`Current task: ${task.text}`);return;
  }
  const template=e.target.closest('[data-template-action]');
  if(template){editTaskTemplate(template);return;}
  const estimate=e.target.closest('[data-use-estimate]');
  const parts=e.target.closest('[data-draft-parts]');
  if(parts){
    const field=$('#task-subtasks');
    const draft=Array.from({length:Number(parts.dataset.draftParts)},(_,i)=>`Part ${i+1} · ${parts.dataset.partMinutes} min`).join('\n');
    field.value=[field.value.trimEnd(),draft].filter(Boolean).join('\n');
    field.focus();parts.disabled=true;return;
  }
  if(estimate){
    const field=estimate.form.elements.estimate||estimate.form.elements.minutes;
    field.value=estimate.dataset.useEstimate;updateScheduleEditor(estimate.form);field.focus();return;
  }
  const findTomorrow=e.target.closest('#tomorrow-find-slot');
  if(findTomorrow){updateTomorrowSlot(findTomorrow.form,false);return;}
  if(e.target.closest('#open-media-external')){
    changeSound('musicMode',true);
    const field=$('#outside-music');
    if(field)field.checked=true;
    persist();
  }
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.dataset.endTaskBatch){endRunningBatch(btn.dataset.endTaskBatch);return;}
  if(btn.dataset.rebookBatch){openBatchRebook(btn.dataset.rebookBatch,btn);return;}
  if(activePanel==='subscriptions'){
    if(btn.hasAttribute('data-edit-subscription')){
      subscriptionReviewId=null;
      subscriptionEditorId=btn.dataset.editSubscription;
      refreshPanel();
      $('#subscription-form [name="name"]')?.focus();
      return;
    }
    if(btn.hasAttribute('data-subscription-back')){
      const previous=subscriptionEditorId||subscriptionReviewId;
      subscriptionReviewId=null;
      subscriptionEditorId=null;
      refreshSubscriptions(`[data-edit-subscription="${CSS.escape(previous||'')}"]`);
      return;
    }
    if(btn.dataset.markSubscriptionCanceled){markSubscriptionCanceled(btn.dataset.markSubscriptionCanceled);return;}
    if(btn.id==='subscription-notifications'){toggleNotifications();return;}
  }
  if(btn.hasAttribute('data-discard-focus-preview')){
    const form=btn.form;
    invalidateFocusCorrection(form);
    form.querySelector('[value="preview"]').focus({preventScroll:true});
    return;
  }
  if(btn.hasAttribute('data-finish-task')){finishTaskFromDetails(btn);return;}
  if(btn.dataset.skipTask){
    const task=state.tasks.find(item=>item.id===btn.dataset.skipTask);
    if(task)setTaskSkipped(task.id,btn.dataset.skipDay,!task.skipped);
    return;
  }
  if(activePanel==='focus-task'){
    if(btn.id==='focus-plan-earlier'||btn.id==='focus-plan-now'){
      focusPlanEarlier=btn.id==='focus-plan-earlier'&&!focusPlanEarlier;
      refreshPanel();
      scrollFocusPlanAgenda(visiblePanel(),btn.id==='focus-plan-now');
      $(`#${btn.id}`)?.focus({preventScroll:true});
      return;
    }
    if(Object.hasOwn(focusPlanViews,btn.dataset.focusPlanView)){
      if(focusPlanView===btn.dataset.focusPlanView)return;
      focusPlanView=btn.dataset.focusPlanView;
      refreshPanel();
      root.querySelector(`[data-focus-plan-view="${focusPlanView}"]`)?.focus();
      return;
    }
    if(btn.dataset.editFocusPlanTask){openTaskEditor(btn.dataset.editFocusPlanTask,currentTaskButton);return;}
    if(btn.hasAttribute('data-focus-plan-block')){openCalendarBlock(btn);return;}
    if(btn.matches('[data-ritual-open],[data-ritual-check]')){handleRitualAction(btn);return;}
    if(btn.id==='focus-plan-open-calendar'){openSchedule('calendar',currentTaskButton);return;}
  }
  if(handleTaskCaptureClick(btn))return;
  if(btn.dataset.openingChoice&&activePanel==='schedule-opening'){applyOpeningChoice(btn.dataset.openingChoice);return;}
  if(activePanel==='event-editor'&&btn.hasAttribute('data-open-protect-gap')){
    const {startDay,startTime}=btn.form.elements;
    if(startDay.reportValidity()&&startTime.reportValidity())openDayCanvasGap(startDay.value,timeMinutes(startTime.value));
    return;
  }
  if(activePanel==='day-canvas-gap'&&btn.hasAttribute('data-release-protected-gap')){
    const rule=state.availability.find(item=>item.id===selectedCanvasGap.protectedId&&item.day);
    if(rule)changeProtectedGap(rule,false);else refreshPanel();
    return;
  }
  if(activePanel==='day-canvas-gap'&&(btn.dataset.canvasFit||btn.dataset.canvasCreate)){useDayCanvasGap(btn);return;}
  if(btn.hasAttribute('data-cancel-calendar-date')){
    const anchor=activePanel==='event-attendance'?{dataset:{calendarEvent:attendanceTarget.eventId,eventDay:attendanceTarget.day}}:lastAnchor;
    if(anchor?.dataset.calendarEvent)skipCalendarDate(null,anchor);
    return;
  }
  if(btn.id==='open-reading-shelf'){
    $('#workspace-tabs [data-workspace="reading"]').click();
    return;
  }
  if(btn.dataset.openRitualNow){
    const kind=btn.dataset.openRitualNow,date=btn.dataset.date;
    if(kind==='journal'){closePanel(false);journal.openDate(date);}
    else{
      btn.dataset.ritual=kind;btn.dataset.ritualDate=date;
      openPanel('daily-ritual',btn);
    }
    return;
  }
  if(btn.hasAttribute('data-convert-calendar-task')){
    const task=state.tasks.find(item=>item.id===editingTaskId);
    if(task)openCalendarEvent(lastAnchor,{...calendarDraft(),task});return;
  }
  if(btn.id==='ritual-book-search'){searchRitualBooks(btn);return;}
  if(btn.hasAttribute('data-define-first-step')){
    if(canStartSetup(focusedTask()))openPanel('focus-first-step',$('#focus-subtasks'));
    return;
  }
  if(btn.classList.contains('close-panel'))closePanel();
  if(btn.id==='delete-calendar-event'){
    const id=btn.form.dataset.eventId, prior=state.calendarEvents;
    const event=prior.find(item=>item.id===id&&item.manual);
    if(!event)return;
    const previousOpenings=state.calendarOpenings;
    const opening=canceledEventOpening(event,lastAnchor?.dataset.eventDay||eventOccurrenceDay(event));
    state.calendarEvents=prior.filter(item=>item!==event);
    if(!persist()){state.calendarEvents=prior;state.calendarOpenings=previousOpenings;return;}
    finishCalendarEdit();
    confirmChange(opening?'Event deleted. Review opening is available.':'Event deleted.',openingUndo(withUndoDetails(latest=>{
      if(latest.calendarEvents.some(item=>item.id===id))return false;
      latest.calendarEvents.push(event);return true;
    },[{title:event.title,before:undoEventTime(event),after:'Event deleted'}]),opening),`Deleted event ${event.title}`);
    return;
  }
  if(btn.id==='focus-task-add'||btn.id==='focus-task-edit'){
    openTaskEditor(btn.id==='focus-task-edit'?focusedTask()?.id:null,currentTaskButton);
    return;
  }
  if(btn.dataset.queueStep){
    moveFocusQueueTask(btn.closest('[data-queue-id]').dataset.queueId,null,Number(btn.dataset.queueStep));
    return;
  }
  if(btn.id==='reset-focus-order'){saveFocusOrder([]);return;}
  if(btn.dataset.displacedFocus){applyFocusDisplacementChoice(btn.dataset.displacedFocus);return;}
  if(btn.dataset.focusTask){
    const task=gardenFocusQueue().find(item=>item.id===btn.dataset.focusTask);
    if(!task)return;
    if(!requestTaskSelection(task,currentTaskButton))return;
    closePanel(false);refreshTasks();
    timerButton.focus({preventScroll:true});
    announce(`Current task: ${task.text}`);
    return;
  }
  if(btn.id==='edit-calendar-task'){openTaskEditor(lastAnchor.dataset.task,lastAnchor);return;}
  if(btn.id==='toggle-task-tentative'&&activePanel==='calendar-block'){toggleTaskTentative();return;}
  if(btn.id==='toggle-study-block-pin'&&activePanel==='calendar-block'){toggleStudyBlockPin();return;}
  if(btn.id==='confirm-block-extension'&&activePanel==='calendar-extension'){
    checkCompletion();
    const now=Date.now(),plan=planRunningBlockExtension(state,blockExtensionMinutes,now);
    if(JSON.stringify(plan)!==JSON.stringify(extensionPreview)){
      extensionPreview=plan;refreshPanel();
      $('#confirm-block-extension')?.focus({preventScroll:true});
      announce(plan?'The calendar changed. Review the updated extension.':'This block is no longer available to extend.');
      return;
    }
    if(!plan)return;
    if(!saveTimerExtension(blockExtensionMinutes,now,plan))return;
    closePanel();refreshTasks();wake();
    toast('Calendar block extended by 10 minutes.');announce('Calendar block extended by 10 minutes.');
    return;
  }
  if(btn.id==='edit-calendar-block'){
    const anchor=lastAnchor,{task:id,block,occurrence,taskDay}=anchor.dataset;
    const task=state.tasks.find(item=>item.id===id);
    const slot=task&&calendarTaskBlock(task,block,occurrence);
    if(slot&&repeats(task)&&(!block||taskDay)){
      const from=taskDay||occurrence;
      chooseCalendarEditScope(from,scope=>{
        if(scope==='following')openFollowingTask(task,anchor,from);
        else if(scope==='series')openTaskEditor(id,anchor,{seriesOccurrence:from});
        else openBlockEditor(id,anchor,block||null,{
          scopeDay:occurrence,...(!block?{originalOccurrence:occurrence,date:occurrence,time:scheduledTaskTime(task,occurrence),minutes:slot.minutes}:{})
        });
      },taskOccursOn(task,new Date(from+'T12:00:00'))?task:null);
    }else if(slot?.pinned&&!block){
      openBlockEditor(id,anchor,null,{originalOccurrence:occurrence,date:occurrence,time:scheduledTaskTime(task,occurrence),minutes:slot.minutes});
    }else if(block)openBlockEditor(id,anchor,block);
    else openTaskEditor(id,anchor);
  }
  if(btn.id==='pair-calendar-task'){
    const {task:id,block,occurrence,taskDay}=lastAnchor.dataset;
    const task=state.tasks.find(item=>item.id===id);
    const paired=state.timer.replay?.at(-1)?.pairedTask?.id===id;
    if(!paired&&(!selectedBlockTiming(Date.now())||!task||taskStartsLater(task,dayKey())||task.waitingFor||waitingOn(task).length))return;
    if(saveFocusPair(paired?null:{id,title:task.text,projectId:task.projectId||'',occurrence,taskDay,blockId:block||null}))updateBlockPreview(Date.now());
    return;
  }
  if(btn.id==='start-block-focus'||btn.dataset.startLateBlock){
    const reviewed=btn.dataset.lateReview;
    checkCompletion();
    const now=Date.now(),{task:id,occurrence,block,taskDay}=lastAnchor.dataset;
    const task=state.tasks.find(item=>item.id===id),choice=btn.dataset.startLateBlock;
    const plan=task&&lateBlockStartOptions(state,task,block,occurrence,now);
    if(plan&&(!choice||reviewed!==lateBlockReviewKey(plan,choice))){
      $('#late-block-start').removeAttribute('data-preview-key');
      updateBlockPreview(now);
      $('#late-block-start [data-start-late-block]:not(:disabled)')?.focus({preventScroll:true});
      announce('Review the late-start timing and overlaps before starting.');return;
    }
    if(choice&&!plan){updateBlockPreview(now);return;}
    const timing=plan?plan[choice]:selectedBlockTiming(now);
    if(!timing?.available||!task||taskStartsLater(task,dayKey(new Date(now)))||task.waitingFor||waitingOn(task).length){updateBlockPreview(now);return;}
    const stop=$('#block-stopping-point'),where=stop?.querySelector('input').value;
    const source=where?.trim()?focusedTask():null;
    if(where?.trim()&&(source?.id!==stop.dataset.taskId||
      state.timer.mode==='focus'&&state.timer.id&&state.timer.id!==stop.dataset.sessionId)){
      const warning=stop.querySelector('[role="alert"]');
      warning.textContent='The focus session changed. Reopen the block to review the switch.';warning.hidden=false;return;
    }
    const anchor=lastAnchor,handoff=source?{task:source,location:where,sessionId:stop.dataset.sessionId}:undefined;
    const launch=stopPoint=>{
      const startedAt=Date.now(),late=lateBlockStartOptions(state,task,block,occurrence,startedAt);
      if(late?(!choice||reviewed!==lateBlockReviewKey(late,choice)):choice){
        openCalendarBlock(anchor);announce('Review the updated start timing and overlaps.');return;
      }
      const fresh=late?late[choice]:blockFocusTiming(task,block,occurrence,startedAt);
      if(!fresh?.available){toast('This booking is no longer available to start.');return;}
      const result=saveCalendarBlockFocus(task,block,occurrence,taskDay,fresh,startedAt,stopPoint);
      if(result)finishDisplacedFocusStart(result.skipped?'Block focus started. The previous session was skipped.':'Block focus started.');
    };
    if(!reviewFocusDisplacement(task,anchor,launch,handoff))launch(handoff);
    return;
  }
  if(btn.id==='panel-timer-toggle')$('#toggle-timer').click();
  if(btn.id==='timer-notifications')toggleNotifications();
  if(btn.id==='pin-tomorrow-task'){pinTomorrowTask(btn.form);return;}
  if(btn.id==='timer-open-sounds')openPanel('music',gardenToolAnchor('music'));
  if(btn.dataset.testTimerRing){
    const mode=btn.dataset.testTimerRing;
    if(!state.sounds[mode])toast('Raise the volume to test this ring.');
    else gardenAudio.testRing(mode).then(played=>{if(!played)toast('Timer audio is paused or unavailable. Check the sound settings.');});
    return;
  }
  if(btn.dataset.removeGardenPreset){
    state.gardenSchedule.presets=state.gardenSchedule.presets.filter(item=>item.time!==btn.dataset.removeGardenPreset);
    persist();render();refreshPanel();$('#garden-preset-time')?.focus();
  }
  if(btn.id==='silence-ambience'){
    for(const kind of ['rain','water','wind'])changeSound(kind,0);
    persist();
  }
  if(btn.id==='quick-capture')openPanel('capture',gardenToolAnchor('notes'));
  if(btn.id==='capture-window'){
    if(adminSandbox){toast('Use in-app capture to keep this note in the sandbox.');return;}
    if(captureDraft?.save()===false)return;
    const left=Math.round(capturePointer?.screenX??window.screenX);
    const top=Math.round(capturePointer?.screenY??window.screenY);
    const windowRef=window.open('./capture.html','yin-yang-capture',`popup,width=380,height=285,left=${left},top=${top}`);
    if(windowRef){windowRef.focus();closePanel();}else toast('Open the quick note page in another tab to capture a thought.');
  }
  if(btn.dataset.routine){
    const routine=[...builtinRoutines,...state.routines].find(item=>item.id===btn.dataset.routine);
    if(!routine)return;
    if(routine.phases){
      checkCompletion();
      if(state.timer.id){toast('Finish or reset the current timer before switching routines.');return;}
      const prior=state.timer;
      loadRoutinePhase(state,routine);
      if(!persist()){state.timer=prior;return;}
      closePanel(false);render();timerButton.focus({preventScroll:true});
      confirmChange(`${routine.name} is ready.`);return;
    }
    action(()=>{
      state.settings.focus=routine.focus/60000;
      state.settings.break=routine.rest/60000;
      if(!state.timer.id)reset(state);
    });
    $('#focus-minutes')?.focus({preventScroll:true});
    toast(state.timer.id?'Routine ready for the next session.':'Routine applied.');
  }
  if(btn.dataset.deleteRoutine){
    state.routines=state.routines.filter(routine=>routine.id!==btn.dataset.deleteRoutine);
    persist();refreshPanel();$('#routine-name')?.focus();
  }
  if(btn.id==='open-notes-board'){
    closePanel(false);
    $('#workspace-tabs [data-workspace="notes"]').click();
    $('#sticky-add').focus({preventScroll:true});
    return;
  }
  if(btn.id==='clear-notes'){if(!state.notes||!saveScratchpad(''))return;$('#notes-input').value='';toast('Notes cleared.');$('#notes-input').focus();}
  if(btn.dataset.mediaSource&&state.mediaSource!==btn.dataset.mediaSource){
    state.mediaSource=btn.dataset.mediaSource;persist();mountMedia();positionPanel(visiblePanel(),lastAnchor);return;
  }
  if(btn.id==='pop-out-youtube'){popOutYouTube();return;}
  if(btn.id==='restore-media-panel'){openPanel('music',mediaPanelAnchor());return;}
  if(btn.id==='hide-media-mini'){
    const panel=btn.closest('#music-panel');
    panel.classList.remove('music-mini');panel.classList.add('music-hidden');panel.inert=true;
    panel.setAttribute('aria-hidden','true');panel.querySelector('.music-mini-bar').hidden=true;
    mediaPanelAnchor().focus({preventScroll:true});return;
  }
  if(btn.id==='remove-soundtrack'){
    const id=$('#soundtrack-picker').value;
    if(!id)return;
    const previous=state.soundtracks;
    state.soundtracks=previous.filter(item=>item.id!==id);
    if(!persist()){state.soundtracks=previous;return;}
    renderSoundtracks('');$('#soundtrack-picker').focus();
    setMediaStatus('Saved soundtrack removed.');return;
  }
  if(btn.id==='remove-player'){
    state[state.mediaSource]='';persist();mountMedia();$('#media-link').focus();
    positionPanel(visiblePanel(),lastAnchor);return;
  }
  if(btn.id==='delete-task'){
    const anchor=lastAnchor,place=recapReturn,restore=editorScroll;
    if(closePanel(false)===false)return;
    deleteTask(editingTaskId,()=>{
      restore?.();
      if(returnToRecap(place))return true;
      if(workspace!=='calendar')return false;
      restoreCalendarEditorFocus(anchor);return true;
    });
    return;
  }
  if(btn.id==='delete-block'){
    const task=state.tasks.find(item=>item.id===editingTaskId);
    if(!task)return;
    const finishUndo=captureTaskChange(task,['blocks']);
    task.blocks=task.blocks.filter(block=>block.id!==editingBlockId);
    const undo=finishUndo();
    if(!persist()){undo?.(state);return;}
    finishCalendarEdit();
    confirmChange('Block deleted.',undo,`Deleted a block for ${task.text}`);
  }
});
root.addEventListener('keydown',event=>{
  if(event.target.id!=='garden-tool-search'||event.key!=='Enter'||event.isComposing)return;
  event.preventDefault();
  visiblePanel()?.querySelector('[data-home-tool]:not([hidden])')?.click();
});
root.addEventListener('input',e=>{
  if(e.target.form?.id==='task-batch-form'){updateTaskBatchForm(e.target.form,e.target.name);return;}
  if(e.target.form?.id==='checked-off-credit-form'){previewCheckedOffCredit(e.target.form);return;}
  if(e.target.form?.id==='focus-correction-form'){invalidateFocusCorrection(e.target.form,e.target);return;}
  if(e.target.form?.id==='reminder-slot-form'){
    e.target.form.querySelector('[role="alert"]').hidden=true;
    $('#reminder-slot-results').innerHTML=reminderSlotChoices(reminderSlotTask(),e.target.valueAsNumber);
    return;
  }
  if(e.target.form?.id==='catch-up-form'&&e.target.type==='checkbox'){
    const row=e.target.closest('[data-catch-up-task]');
    row.querySelector('input[type=number]').disabled=!e.target.checked;
    $('#catch-up-error').hidden=true;
  }
  if(e.target.form?.id==='replan-cutoff-form')updateReplanApply();
  if(e.target.form?.id==='calendar-reflow-form'){
    const apply=$('#calendar-reflow-apply');
    if(apply)apply.disabled=true;
  }
  if(e.target.id==='garden-tool-search'){
    gardenToolQuery=e.target.value;
    filterGardenTools(visiblePanel());
    return;
  }
  if(e.target.id==='class-buffer')updateClassFitResults();
  if(e.target.name==='rubricText')e.target.form.querySelector('[data-rubric-preview]').replaceChildren();
  if(e.target.name?.startsWith('done:')){
    const form=e.target.form,task=state.tasks.find(item=>item.id===editingTaskId);
    const summary=form?.querySelector('[data-rubric-progress]');
    if(summary&&task)summary.textContent=rubricSummary(task.subtasks.map(sub=>({...sub,done:form.elements.namedItem('done:'+sub.id)?.checked})));
  }
  if(e.target.matches('[data-color-wheel],[data-color-hex]')){
    syncCustomColor(e.target);
    if(e.target.form?.id==='task-editor-form')updateTaskColorFields(e.target.form);
  }
  if(e.target.form?.matches('#calendar-event-form,#calendar-list-form'))updateCalendarColorPreview(e.target.form);
  if(e.target.form?.id==='calendar-event-form'){
    if(['deadline','deadlineTime','startDay','startTime','endTime','endDay','bufferBefore','bufferAfter','repeatEvery'].includes(e.target.name))syncCalendarEntry(e.target.form);
    else refreshFollowingEvent(e.target.form);
  }
  if(e.target.form?.id==='following-task-form')refreshFollowingTask(e.target.form);
  if(e.target.name==='resumeResource')e.target.setCustomValidity('');
  if(['outputText','outputFile','outputNote'].includes(e.target.name))e.target.form.querySelector('[data-output-error]').hidden=true;
  if(e.target.form?.id==='build-week-form'){
    const results=$('#week-draft-results');
    if(results)results.hidden=true;
  }
  if(e.target.id==='fit-minutes'){
    const minutes=e.target.valueAsNumber;
    const previous=state.settings.fitMinutes;
    if(e.target.validity.valid&&Number.isInteger(minutes)&&minutes!==previous){
      state.settings.fitMinutes=minutes;
      if(!persist())state.settings.fitMinutes=previous;
    }
    $('#fit-results').innerHTML=fitTaskResults(minutes);
  }
  if(e.target.id==='quick-task-line')updateQuickTask(e.target.form);
  if(e.target.form&&['title','line','description','name'].includes(e.target.name))updateTaskCaptureMatches(e.target.form);
  if(e.target.id==='prerequisite-search'){
    const query=e.target.value.trim().toLowerCase();
    let matches=0;
    for(const label of e.target.form.querySelectorAll('[data-prerequisite-name]')){
      label.hidden=!label.dataset.prerequisiteName.includes(query);
      if(!label.hidden)matches++;
    }
    $('#prerequisite-no-results').hidden=matches>0;
  }
  if(e.target.form?.matches('#task-editor-form,#block-editor-form')&&
    ['date','time','estimate','cautiousEstimate','minimumUsefulMinutes','minutes','deadline','deadlineTime','startAfter','repeat','title','labels'].includes(e.target.name))updateScheduleEditor(e.target.form);
  if(e.target.id==='focus-minutes'||e.target.id==='break-minutes')formatDurationInput(e);
  if(e.target.dataset.soundLevel)changeSound(e.target.dataset.soundLevel,Number(e.target.value));
  if(e.target.id==='notes-input')saveScratchpad(e.target.value);
  if(e.target.id==='intention'){state.intention=e.target.value;persist();render();}
  if(e.target.id==='task-title')e.target.setCustomValidity('');
  if(e.target.id==='task-date'||e.target.id==='task-repeat')$('#task-date').setCustomValidity('');
});
let focusQueueDrag;
root.addEventListener('pointerdown',event=>{
  const grip=event.target.closest('.focus-queue-grip');
  if(!grip||!event.isPrimary||event.button!==0||focusQueueDrag?.grip.isConnected)return;
  const source=grip.closest('.focus-queue-row');
  focusQueueDrag={grip,source,pointerId:event.pointerId,target:null};
  grip.setPointerCapture(event.pointerId);
  source.classList.add('focus-queue-source');
});
root.addEventListener('pointermove',event=>{
  if(focusQueueDrag?.pointerId!==event.pointerId)return;
  const list=focusQueueDrag.source.closest('.focus-task-list');
  const row=document.elementFromPoint(event.clientX,event.clientY)?.closest('.focus-queue-row');
  const target=row!==focusQueueDrag.source&&list?.contains(row)?row:null;
  if(target===focusQueueDrag.target)return;
  focusQueueDrag.target?.classList.remove('focus-queue-drop');
  focusQueueDrag.target=target;
  target?.classList.add('focus-queue-drop');
});
function endFocusQueueDrag(event,apply){
  if(focusQueueDrag?.pointerId!==event.pointerId)return;
  const {source,target}=focusQueueDrag;
  focusQueueDrag=null;
  source.classList.remove('focus-queue-source');
  target?.classList.remove('focus-queue-drop');
  if(apply&&target)moveFocusQueueTask(source.dataset.queueId,target.dataset.queueId);
}
root.addEventListener('pointerup',event=>endFocusQueueDrag(event,true));
root.addEventListener('pointercancel',event=>endFocusQueueDrag(event,false));
root.addEventListener('lostpointercapture',event=>endFocusQueueDrag(event,false));
root.addEventListener('change',event=>{
  if(event.target.form?.id==='context-reminder-form'&&['kind','day','useBackup','backupDay','backupTime'].includes(event.target.name)){
    updateContextReminderFields(event.target.form);return;
  }
  if(event.target.form?.id==='waiting-reply-form'&&event.target.name==='clear'){
    const field=event.target.form.elements.followUp;
    field.disabled=field.closest('[data-reply-follow-up]').hidden=event.target.checked;
    return;
  }
  if(event.target.form?.id==='event-attendance-form'&&event.target.name==='status'){
    const fields=event.target.form.querySelector('.attendance-time-fields'),missed=event.target.value==='missed';
    fields.hidden=missed;
    for(const input of fields.querySelectorAll('input'))input.disabled=missed;
    return;
  }
  if(event.target.form?.id==='actual-day-draft-form'){
    if(event.target.name==='row')event.target.form.elements.allowOverlap.checked=false;
    updateActualDayChoice(event.target.form);return;
  }
  if(event.target.form&&['projectId','entryType'].includes(event.target.name))updateTaskCaptureMatches(event.target.form);
  if(event.target.id==='opening-picker'){
    selectedOpening=event.target.value;
    refreshPanel();$('#opening-picker')?.focus();return;
  }
  if(event.target.id==='postcard-weekly'){
    $('#postcard-highlight-label').hidden=!event.target.checked;
    if(event.target.checked){
      const end=snapshotThrough||dayKey(),start=dayKey(shiftDay(new Date(end+'T12:00:00'),-6));
      const select=$('#postcard-highlight');select.length=1;
      const highlights=state.gardenGrowth.filter(item=>item.day>=start&&item.day<=end)
        .map(item=>[landmarkTypes[item.kind].event,item.title]);
      for(const entry of loadJournal(storage).filter(e=>!e.draft&&e.date>=start&&e.date<=end)){
        for(const line of entry.body.split(/\r?\n/).map(s=>s.trim()).filter(Boolean))highlights.push([entry.title||entry.date,line]);
      }
      for(const [title,caption] of highlights){const text=caption.slice(0,90);select.add(new Option(title+' · '+text,text));}
    }
    return;
  }
  if(event.target.id==='postcard-highlight'){
    $('#postcard-caption').value=event.target.value;$('#postcard-caption').focus();return;
  }
  if(event.target.id==='day-template-source'){dayTemplateSource=event.target.value;return;}
  if(event.target.id==='day-template-target'||event.target.id==='day-template-picker'){
    const form=event.target.form;
    const choices=[...form.querySelectorAll('input[name=row]:not(:disabled)')];
    const selected=event.target.id==='day-template-target'&&choices.length
      ?new Set([...form.querySelectorAll('input[name=row]:is(:checked,:disabled)')].map(input=>Number(input.value))):null;
    if(event.target.id==='day-template-picker')dayTemplateId=event.target.value;
    dayTemplateTarget=form.elements.date.value;
    const template=state.calendarDayTemplates.find(item=>item.id===dayTemplateId);
    $('#day-template-preview').innerHTML=dayTemplateRows(template,selected);
    form.querySelector('.template-error').hidden=true;
    return;
  }
  if(event.target.id==='soundtrack-picker'){applySoundtrack(event.target.value);return;}
  if(event.target.hasAttribute('data-focus-subtask')){updateFocusSubtask(event.target);return;}
  if(event.target.id==='task-important'){
    if(event.target.checked){event.target.dataset.previous=$('#task-priority').value;$('#task-priority').value='1';}
    else $('#task-priority').value=['2','3'].includes(event.target.dataset.previous)?event.target.dataset.previous:'4';
  }
  if(event.target.id==='task-priority')$('#task-important').checked=event.target.value==='1';
  if(event.target.id==='calendar-booking-rhythm'){saveBookingRhythm(event.target);return;}
  if(event.target.name==='optional'&&event.target.form?.id==='task-editor-form')syncOptionalCutoff(event.target.form);
  if(['task-calendar-color','task-type'].includes(event.target.id))updateTaskColorFields(event.target.form);
  if(event.target.id==='task-type'){
    applyTaskTypeDefaults(event.target.form);
    updateScheduleEditor(event.target.form);
  }
  if(event.target.id==='tradeoff-task'){
    tradeoffTaskId='';tradeoffPreview=[];
    $('.tradeoff-options')?.remove();
    $('#tradeoff-empty')?.remove();
    return;
  }
  if(event.target.id==='fit-energy'){
    fitEnergy=event.target.value;
    $('#fit-results').innerHTML=fitTaskResults(Number($('#fit-minutes').value));return;
  }
  const id=event.target.dataset.shutdownStep;
  if(id){
    const day=dayKey(),previous=state.shutdownProgress;
    const checked=new Set(previous?.day===day?previous.ids:[]);
    if(event.target.checked)checked.add(id);else checked.delete(id);
    state.shutdownProgress={day,ids:[...checked]};
    if(!persist()){state.shutdownProgress=previous;event.target.checked=!event.target.checked;}
    return;
  }
  if(event.target.form?.id==='availability-form'&&event.target.name==='allDay'){
    const times=$('#availability-times');times.hidden=event.target.checked;
    times.querySelectorAll('input').forEach(input=>input.disabled=event.target.checked);
  }
  if(event.target.id==='task-template'){updateTemplateButtons(event.target);return;}
  if(event.target.id==='deadline-plan-task'){
    deadlineTaskId=event.target.value;refreshPanel();return;
  }
  if(event.target.id==='tomorrow-task'){updateTomorrowSlot(event.target.form,true);return;}
  if(event.target.id==='tomorrow-fallback'){syncTomorrowFallback(event.target.form);return;}
  const form=event.target.form;
  if(form?.id==='deadline-plan-form'){
    const slots=selectedDeadlineSlots(form,deadlinePreview);
    const unchecked=deadlinePreview.slots.filter(slot=>!slots.includes(slot)).reduce((total,slot)=>total+slot.minutes,0);
    const missing=deadlinePreview.unplaced+unchecked,status=$('#deadline-plan-status');
    status.toggleAttribute('data-shortfall',missing>0);
    status.textContent=missing?`${minutesLabel(missing)} will still be unscheduled.`:'The selected blocks cover the remaining estimate.';
    form.querySelector('[type="submit"]').disabled=!slots.length;
  }
  if(form?.matches('#task-editor-form,#block-editor-form')&&
    ['date','time','estimate','cautiousEstimate','minimumUsefulMinutes','minutes','deadline','deadlineTime','startAfter','repeat'].includes(event.target.name))updateScheduleEditor(form);
  if(event.target.name==='prerequisite'){
    $('#prerequisite-error').hidden=true;updatePrerequisiteForecast(form);
  }
  if(form?.id==='replan-form'||form?.id==='replan-cutoff-form')updateReplanApply();
  if(form?.id==='ritual-schedules-form'&&event.target.matches('[data-ritual-placement]')){
    const row=event.target.closest('[data-ritual-settings]'),timed=event.target.value==='timed';
    row.querySelector('.ritual-weekdays').hidden=event.target.value==='off';
    row.querySelector('[data-ritual-times]').hidden=!timed;
    row.querySelectorAll('[data-ritual-times] input').forEach(input=>input.disabled=!timed);
  }
  if(form?.id==='calendar-list-form')updateCalendarColorPreview(form);
  if(form?.id==='following-task-form')refreshFollowingTask(form);
  if(form?.id==='calendar-event-form'){
    const {elements}=form;
    if(event.target===elements.startDay&&elements.endDay.value<elements.startDay.value)elements.endDay.value=elements.startDay.value;
    syncCalendarEntry(form);
  }
  if(event.target.id==='garden-schedule-enabled'){
    state.gardenSchedule.enabled=event.target.checked;
    persist();render();renderSeasonPreview();
  }
  if(event.target.name==='garden-motion'){
    const previous=state.appearance;
    state.appearance=loadAppearance({...previous,motion:event.target.value});
    if(!persist()){state.appearance=previous;refreshPanel();}
    render();return;
  }
  if(event.target.dataset.soundLevel)persist();
  if(event.target.id==='timer-finish-alert'){
    const previous=state.sounds.finishAlert;
    changeSound('finishAlert',event.target.value);
    if(!persist()){changeSound('finishAlert',previous);event.target.value=previous;}
    renderTimerFinishNotice();
  }
  if(event.target.id==='mute-garden'||event.target.id==='outside-music'){
    changeSound(event.target.id==='mute-garden'?'muted':'musicMode',event.target.checked);
    persist();
  }
  if(event.target.name==='garden-season-preview'){
    seasonPreview=event.target.value;renderSeasonPreview();return;
  }
  const appearanceField={'garden-lighting':'lighting','garden-weather':'weather','garden-palette':'palette'}[event.target.name];
  if(appearanceField){
    const value=event.target.value;
    const appearance={...state.appearance,[appearanceField]:value};
    if(appearanceField==='weather'&&value==='auto')appearance.weatherSince=Date.now();
    state.appearance=loadAppearance(appearance);
    state.gardenSchedule.enabled=false;
    $('#garden-schedule-enabled').checked=false;
    persist();render();renderSeasonPreview();
  }
  if(event.target.id==='task-project')$('#task-section').innerHTML=taskSectionOptions(event.target.value);
  if(event.target.id==='task-repeat'){
    const hidden=event.target.value!=='interval';
    $('#task-interval-field').hidden=hidden;
    $('#task-interval').disabled=hidden;
    $('#task-repeat-hint').hidden=event.target.value==='none';
  }
});
root.addEventListener('invalid',event=>{
  const details=event.target.form?.id==='task-types-form'&&event.target.closest('.task-type-default-fields');
  if(details)details.open=true;
},true);
root.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='context-reminder-form')return saveContextReminder(e.target);
  if(e.target.id==='task-batch-form')return saveTaskBatch(e.target);
  if(e.target.id==='waiting-reply-form')return saveWaitingReply(e.target);
  if(e.target.id==='checked-off-credit-form')return saveCheckedOffCredit(e.target);
  if(e.target.id==='actual-overlap-trim')return saveActualOverlapTrim(e.target,e.submitter?.value==='reset');
  if(e.target.id==='focus-correction-form')return applyFocusCorrectionForm(e.target,e.submitter);
  if(e.target.id==='focus-estimate-form')return saveFocusEstimate(e.target);
  if(e.target.id==='reminder-slot-form')return saveReminderSlot(e.target,e.submitter);
  if(e.target.id==='task-types-form')return saveTaskTypeCatalog(e.target);
  if(e.target.id==='event-attendance-form')return saveEventAttendance(e.target);
  if(e.target.id==='actual-activity-form')return saveActualActivity(e.target);
  if(e.target.id==='task-reminder-form')return saveTaskReminder(e.target);
  if(e.target.id==='duplicate-task-form')return saveDuplicateTask(e.target);
  if(e.target.id==='course-session-form')return manageCourseSession(e.target,e.submitter);
  if(e.target.id==='focus-first-step-form')return saveFirstStep(e.target);
  if(e.target.id==='switch-focus-form'||e.target.id==='finish-focus-form'){
    const form=e.target,location=form.elements.stopLocation.value;
    const fail=message=>{
      const error=form.querySelector('[role="alert"]');
      error.textContent=message;error.hidden=false;
    };
    if(form.id==='finish-focus-form'){
      if(!e.submitter)return;
      const {taskId,day,sessionId}=form.dataset;
      if(['end','follow-up'].includes(e.submitter.value)){
        checkCompletion();
        const task=state.tasks.find(item=>item.id===taskId);
        const running=sessionId&&currentHandoffSession(taskId)===sessionId;
        const logged=sessionId&&state.history.some(item=>item.id===sessionId&&item.mode==='focus');
        if(!task||!running&&!logged){
          fail('The focus session changed. Reopen the completion prompt to continue.');return;
        }
        const handoff=location.trim()?{resumeLocation:location.trim().slice(0,240)}:{};
        if(!saveTaskHandoff(task,handoff,sessionId,Boolean(running))){fail('Could not save the session.');return;}
        if(e.submitter.value==='follow-up'){
          refreshTasks();
          openFocusFollowUp(state.history.find(item=>item.id===sessionId),task,finishTaskButton);
          return;
        }
        closePanel(false);refreshTasks();timerButton.focus({preventScroll:true});
        confirmChange(running?'Focus ended early. Your task is still open.':
          handoff.resumeLocation?'Stopping point saved for the previous session.':'That focus session already ended.');
        return;
      }
      const message=completeCurrentTask(taskId,e.submitter.value,{day,sessionId,location});
      if(form.isConnected)fail(message);
      return;
    }
    checkCompletion();
    const {fromId,taskId,sessionId}=focusSwitch;
    const source=focusedTask(),timer=state.timer;
    if(source?.id!==fromId||timer.block||timer.mistakeId||timer.mode==='focus'&&timer.id&&timer.id!==sessionId){
      fail('The focus session changed. Choose the task again to review the switch.');return;
    }
    const task=state.tasks.find(item=>item.id===taskId);
    if(!task||task.waitingFor||waitingOn(task).length||taskStatus(task)==='done'){
      fail('That task is no longer available.');return;
    }
    if(timer.mode==='focus'&&timer.status==='running'&&reviewFocusDisplacement(task,currentTaskButton,()=>{
      if(saveTaskSelection(task,undefined,{settleFirst:false,handoff:{task:source,location,sessionId}}))finishDisplacedFocusStart('Switched focus. The booked plan is in place.');
    },{task:source,location,sessionId}))return;
    if(!saveTaskSelection(task,undefined,{settleFirst:false,handoff:{task:source,location,sessionId}})){
      fail('Could not save the task switch.');return;
    }
    closePanel(false);refreshTasks();wake();
    if(workspace==='focus')timerButton.focus({preventScroll:true});
    else focusCalendarEditOrigin(lastAnchor);
    announce(`Current task: ${task.text}`);
    return;
  }
  if(e.target.id==='focus-pause-form'){
    if(savePauseNote(editingPause,e.target.elements.reason.value)){closePanel();toast('Pause note saved to session replay.');}
    else toast('This pause is no longer available to edit.');
    return;
  }
  if(e.target.id==='office-retry-form'){
    const question=state.studyQuestions.find(item=>item.id===officeRetryId);
    if(!question||officeRetryResult!==null||!['stuck','solved'].includes(e.submitter?.value))return;
    const solved=e.submitter.value==='solved',attempt=recordOfficeRetry(question,solved,e.target.elements.retryNote.value);
    if(!saveOfficeQuestions(state.studyQuestions.map(item=>item===question?attempt:item)))return;
    officeRetryResult=solved;refreshPanel();
    visiblePanel()?.querySelector('summary')?.focus({preventScroll:true});return;
  }
  if(e.target.id==='save-day-template'){saveDayTemplate(e.target);return;}
  if(e.target.id==='apply-day-template'){applyDayTemplate(e.target);return;}
  if(e.target.id==='actual-day-draft-form'){saveActualDayDraft(e.target,e.submitter);return;}
  if(e.target.id==='project-resource-form'){submitProjectResource(e.target);return;}
  if(e.target.id==='garden-postcard-form'){downloadGardenPostcard(e.target);return;}
  if(e.target.id==='garden-comparison-form'){submitGardenComparison(e.target,e.submitter);return;}
  if(e.target.id==='landmark-inscription-form'){saveLandmarkInscription(e.target);return;}
  if(e.target.id==='garden-look-form'){
    const data=new FormData(e.target),name=String(data.get('name')).trim();
    if(!name){e.target.elements.name.focus();return;}
    const previous=state.gardenLooks;
    const match=previous.find(item=>item.name.toLowerCase()===name.toLowerCase());
    const [look]=loadGardenLooks([{id:match?.id||crypto.randomUUID(),name,appearance:previewSeasonAppearance(),ambient:data.has('ambient')?state.sounds:null}]);
    state.gardenLooks=match?previous.map(item=>item===match?look:item):[...previous,look];
    if(!persist()){state.gardenLooks=previous;return;}
    refreshPanel();$(`[data-apply-garden-look="${CSS.escape(look.id)}"]`)?.focus();confirmChange('Garden look saved.');return;
  }
  if(e.target.id==='landmark-place'){
    const index=selectedLandmark,item=state.gardenGrowth[index];
    if(!item)return;
    const {zone,group}=Object.fromEntries(new FormData(e.target));
    const {zone:oldZone,group:oldGroup,...record}=item;
    const previous=state.gardenGrowth;
    state.gardenGrowth=previous.map((entry,i)=>i===index?{...record,...selectedPlacement(item.kind,zone,group)}:entry);
    if(!persist()){state.gardenGrowth=previous;return;}
    renderGardenGrowth();openGardenLandmark(index);confirmLandmarkEdit('Landmark placement saved.');return;
  }
  if(e.target.id==='garden-range'){
    const {from,through}=Object.fromEntries(new FormData(e.target));
    const snapshot=e.submitter?.value==='snapshot';
    if((from&&through&&from>through)||(snapshot&&!through)){
      const error=$('#garden-range-error');
      error.hidden=false;error.textContent=snapshot&&!through?'Choose an end date for the Garden view.':'Choose an end date on or after the start date.';return;
    }
    gardenFrom=from;gardenThrough=through;
    if(snapshot)setGardenSnapshot(through);
    else{refreshPanel();$('#garden-range input')?.focus();}
    return;
  }
  if(e.target.id==='tradeoff-form'){
    tradeoffTaskId=e.target.elements.task.value;tradeoffPreview=findTradeoffs();refreshPanel();
    ($('[data-apply-tradeoff]')||$('#tradeoff-task'))?.focus({preventScroll:true});return;
  }
  if(e.target.id==='landmark-form'){
    const {kind,day,title,result,detail,course,zone,group}=Object.fromEntries(new FormData(e.target));
    if(!['test','milestone'].includes(kind)||day>dayKey())return;
    if(!title.trim()){e.target.elements.title.focus();return;}
    const project=kind==='test'&&state.projects.find(item=>item.id===course);
    if(recordGardenGrowth(kind,crypto.randomUUID(),title,day,{result,detail,courseId:project?.id,courseName:project?.name,...selectedPlacement(kind,zone,group)}))openGardenLandmark(state.gardenGrowth.length-1);
    return;
  }
  if(e.target.id==='availability-form'){saveAvailability(e.target,e.submitter?.value==='remove');return;}
  if(e.target.id==='break-idea-form'){
    const fields=new FormData(e.target),text=String(fields.get('text')).trim(),minutes=Number(fields.get('minutes'));
    if(!text||!breakIdeaMinutes.includes(minutes))return;
    if(saveBreakIdeas([...state.breakIdeas,{id:crypto.randomUUID(),text,minutes}]))confirmChange('Break idea saved.');
    return;
  }
  if(e.target.id==='mistake-retry-form'){
    const session=pendingMistakeRetry(),value=e.submitter?.value;
    if(session?.id!==e.target.dataset.session||!['solved','stuck'].includes(value))return;
    const previous=state.mistakes,passed=value==='solved';
    state.mistakes=previous.map(item=>item.id===session.mistakeId
      ?{...item,retries:[...item.retries,{at:Date.now(),passed,sessionId:session.id}]}:item);
    session.mistakeResult=passed;
    if(!persist()){state.mistakes=previous;delete session.mistakeResult;return;}
    closePanel(false);render();planner.render();timerButton.focus({preventScroll:true});
    confirmChange(passed?'Retry recorded as solved.':'Retry recorded. The mistake stays in To retry.');
    return;
  }
  if(e.target.id==='focus-goal-form'){
    const fields=new FormData(e.target),goal=String(fields.get('goal')).trim();
    const previous=state.timer.goal;
    if(state.timer!==goalTimer||state.timer.mode!=='focus'){toast('The focus session changed. Reopen the outcome editor.');return;}
    state.timer.goal=goal;
    if(!persist()){state.timer.goal=previous;return;}
    closePanel(false);render();
    if(e.submitter?.value==='begin'&&state.timer.status==='idle')timerButton.click();
    timerButton.focus({preventScroll:true});return;
  }
  if(e.target.hasAttribute('data-session-output-form')){saveFocusOutput(e.target,e.submitter?.value==='remove');return;}
  if(e.target.id==='focus-review-form'){
    const fields=new FormData(e.target),result=fields.get('result'),next=String(fields.get('next')).trim();
    const session=state.history.find(item=>item.id===e.target.dataset.session&&item.goal&&!item.review);
    if(!session||!['reached','partial'].includes(result))return;
    const output=readFocusOutput(e.target,true);
    if(output===undefined)return;
    const {taskId}=e.target.dataset;
    const task=state.tasks.find(item=>item.id===session.taskId),previous=task?.resumeNote;
    const history=state.history;
    const outputs=output?sessionOutputsWith(session,taskId,output):session.outputs;
    state.history=history.map(item=>item===session?{...item,review:{result,next},...(outputs?{outputs}:{})}:item);
    if(task&&next)task.resumeNote=next;
    if(!persist()){state.history=history;if(task&&next)task.resumeNote=previous;return;}
    closePanel(false);render();timerButton.focus({preventScroll:true});confirmChange('Focus review saved.');return;
  }
  if(e.target.id==='routine-editor-form'){
    const fields=new FormData(e.target),names=fields.getAll('phase-name'),modes=fields.getAll('phase-mode'),minutes=fields.getAll('phase-minutes');
    const name=String(fields.get('name')).trim();
    const phases=routinePhases(names.map((name,index)=>({name,mode:modes[index],ms:Number(minutes[index])*60000})));
    if(!name||!phases){
      const error=$('#routine-editor-error');error.hidden=false;error.textContent='Enter a routine name and a name and duration for each phase.';return;
    }
    const prior=state.routines;
    if(editingRoutineId&&!prior.some(item=>item.id===editingRoutineId)){toast('This routine was removed in another tab.');return;}
    const routine={id:editingRoutineId||crypto.randomUUID(),name,phases};
    state.routines=editingRoutineId?prior.map(item=>item.id===editingRoutineId?routine:item):[...prior,routine];
    if(!persist()){state.routines=prior;return;}
    openPanel('pagoda',gardenToolAnchor('pagoda'));
    root.querySelector(`[data-routine="${CSS.escape(routine.id)}"]`)?.focus({preventScroll:true});
    confirmChange('Routine saved.');return;
  }
  if(e.target.id==='deadline-plan-form'){saveDeadlinePlan(e.target);return;}
  if(e.target.id==='build-week-form'){draftWeek(e.target,e.submitter?.value==='compare');return;}
  if(e.target.id==='catch-up-form'){previewCatchUp(e.target);return;}
  if(e.target.id==='shutdown-form'){saveShutdownSteps(e.target);return;}
  if(e.target.id==='week-slot-form'){updateWeekSlot(e.target);return;}
  if(e.target.id==='schedule-drop-form'){saveScheduleDrop(e.target);return;}
  if(e.target.id==='plan-tomorrow-form'){saveTomorrowPlan(e.target);return;}
  if(e.target.id==='quick-task-capture-form'){
    const task=quickTask(e.target.elements.line.value,{},state.projects);
    if(!task||!reviewTaskCapture(e.target,e.submitter)||!saveQuickTask(task))return;
    closePanel();refreshTasks();confirmChange(`Added ${task.text}.`);return;
  }
  if(e.target.id==='focus-setup-form'){
    const {name,routineId,layoutId,soundtrackId}=Object.fromEntries(new FormData(e.target));
    const previous=state.focusSetups,label=name.trim();
    if(!label)return;
    const existing=previous.find(item=>item.name.toLowerCase()===label.toLowerCase());
    const item={id:existing?.id||crypto.randomUUID(),name:label,routineId,layoutId,soundtrackId};
    state.focusSetups=loadFocusSetups([...previous,item]);
    if(!persist()){state.focusSetups=previous;return;}
    refreshPanel();confirmChange('Focus setup saved.');return;
  }
  if(e.target.id==='replan-cutoff-form'){
    const {cutoff,lostMinutes}=e.target.elements,previous=state.replanCutoff;
    if(cutoff.value!==previous){
      state.replanCutoff=cutoff.value;
      if(!persist()){state.replanCutoff=previous;return;}
    }
    replanLostMinutes=Number(lostMinutes.value);
    rebuildReplan();
    refreshPanel();
    $('#replan-cutoff').focus({preventScroll:true});
    announce('Suggestions updated.');
    return;
  }
  if(e.target.id==='protect-gap-form'){saveProtectedGap(e.target);return;}
  if(e.target.id==='replan-form'){applyReplan(e.target);return;}
  if(e.target.id==='calendar-reflow-form'){submitCalendarReflow(e.target,e.submitter?.value==='apply');return;}
  if(e.target.id==='daily-ritual-form'){
    const form=e.target,{kind,date}=form.dataset,fields=new FormData(form);
    const prior=state.dailyRituals[date]?.[kind],item={...prior};
    if(kind==='annotate'){
      for(const key of ['title','author','chapters','position','goal'])item[key]=String(fields.get(key)).trim();
      if(!item.position)delete item.positionSavedAt;
      else if(['title','author','position'].some(key=>(prior?.[key]||'')!==item[key]))item.positionSavedAt=Date.now();
      item.goalType=fields.get('goalType')==='page'?'page':'chapter';
      item.projectId=String(fields.get('projectId')||'');
      const totalPages=Number(fields.get('totalPages'));
      if(totalPages)item.totalPages=totalPages;
      else delete item.totalPages;
      if(!item.title&&(item.chapters||item.position||item.goal)){
        const error=form.querySelector('.ritual-error');
        error.textContent='Enter the book title for this reading log.';error.hidden=false;
        form.elements.title.focus();return;
      }
    }else item.projectId=String(fields.get('projectId'));
    if(!saveRitual(date,kind,item,{editGoal:true})){
      if(kind==='annotate')annotationDraft?.submitFailed(()=>form.requestSubmit(e.submitter||undefined));
      return;
    }
    if(kind==='annotate')annotationDraft?.clear();
    closePanel(false);
    if(e.submitter?.value==='open'){
      $('[data-workspace="crochet"]').click();
      crochet.focusProject(item.projectId);
      return;
    }
    renderCalendar();focusRitual(date,kind,'open');
    confirmChange(kind==='annotate'?'Annotation log saved.':'Crochet link saved.');
    return;
  }
  if(e.target.id==='ritual-schedules-form'){saveRitualSchedules(e.target);return;}
  if(e.target.id==='calendar-list-form'){saveCalendarList(e.target);return;}
  if(e.target.id==='calendar-event-form'){saveCalendarEntry(e.target,e.submitter);return;}
  if(e.target.id==='subscription-form'){saveSubscription(e.target);return;}
  if(e.target.id==='following-task-form'){saveFollowingTask(e.target);return;}
  if(e.target.id==='event-buffer-form'){
    const form=e.target,prior=state.calendarEvents;
    const existing=prior.find(event=>event.id===form.dataset.eventId&&!event.day);
    if(!existing)return;
    const {bufferBefore,bufferAfter,...event}=existing;
    try{Object.assign(event,calendarPlanningBuffers(Object.fromEntries(new FormData(form))));}
    catch(error){const alert=form.querySelector('[role="alert"]');alert.hidden=false;alert.textContent=error.message;return;}
    state.calendarEvents=prior.map(item=>item===existing?event:item);
    if(!persist()){state.calendarEvents=prior;return;}
    finishCalendarEdit();confirmChange('Planning buffers saved.');return;
  }
  if(e.target.id==='garden-preset-form'){
    const time=new FormData(e.target).get('time');
    state.gardenSchedule=loadGardenSchedule({enabled:true,presets:[...state.gardenSchedule.presets,{...state.appearance,time}]});
    if(persist()){render();refreshPanel();$('#garden-preset-time')?.focus();toast('Daily Garden preset saved.');}
    return;
  }
  if(e.target.id==='capture-project-form'){
    const note=availableCaptures().find(item=>item.key===captureActionKey);
    const project=state.projects.find(item=>item.id===$('#capture-project-id').value&&!item.archived);
    if(!note||!project)return;
    const prior=project.thoughts||[];
    if(saveCaptureDestination(note.key,()=>{project.thoughts=[...prior,note];},()=>{project.thoughts=prior;})){
      finishCaptureFiling('Thought attached. Open the project’s Thoughts button to read it.');refreshTasks();
    }
    return;
  }
  if(e.target.id==='capture-link-form'){
    const note=availableCaptures().find(item=>item.key===captureActionKey);
    const task=gardenTasks().find(item=>item.id===$('#capture-link-task').value&&!item.done);
    if(!note||!task)return;
    const context=captureContextText(note.context);
    const body=context?`${note.text}\n\nCaptured during ${context}`:note.text;
    const previous=state.stickyNotes, sticky={...stickyBoard.newNote(body,'Quick capture'),taskId:task.id};
    if(saveCaptureDestination(note.key,()=>{state.stickyNotes=[...previous,sticky];},()=>{state.stickyNotes=previous;})){
      stickyBoard.render();finishCaptureFiling('Thought filed as a sticky note and linked to the task.');
    }
    return;
  }
  if(e.target.id==='resume-form'){
    checkCompletion();
    const {taskId,sessionId}=e.target.dataset;
    const task=state.tasks.find(item=>item.id===taskId);
    if(!task)return;
    const handoff=readHandoff(e.target);
    if(!handoff)return;
    const end=e.submitter?.value==='end'&&sessionId&&sessionId===currentHandoffSession(taskId);
    if(!saveTaskHandoff(task,handoff,sessionId,end))return;
    const anchor=lastAnchor;
    closePanel();render();planner.refreshReporting();
    if(end||!anchor?.getClientRects().length)timerButton.focus({preventScroll:true});
    confirmChange(end?'Focus ended early. Your task is still open.':hasHandoff(task)?'Session handoff saved.':'Session handoff cleared.');
    return;
  }
  if(e.target.id==='save-routine'){
    const name=$('#routine-name').value.trim();
    if(!name)return;
    const focus=readDuration($('#focus-minutes'));
    if(focus===null)return;
    const rest=readDuration($('#break-minutes'));
    if(rest===null)return;
    state.routines.push({id:crypto.randomUUID(),name,focus,rest});
    persist();refreshPanel();$('#routine-name')?.focus();toast('Routine saved.');
  }
  if(e.target.id==='capture-form'){
    try{
      if(!saveCapture(storage,$('#capture-text').value,e.target.elements.context?.checked?activeCaptureContext:undefined))return;
      captureDraft?.clear();
      renderCaptures();closePanel();toast('Note captured.');
    }catch{captureDraft?.submitFailed(()=>e.target.requestSubmit());}
  }
  if(e.target.id==='timer-settings'){
    const focus=readDuration($('#focus-minutes'));
    if(focus===null)return;
    const rest=readDuration($('#break-minutes'));
    if(rest===null)return;
    state.settings.focus=focus/60000;
    state.settings.break=rest/60000;
    state.settings.wrapMinutes=wrapUpMinutes(Number(e.target.elements.wrapMinutes.value));
    state.intention=$('#intention').value.trim();
    if(!state.timer.id&&!state.timer.sequence){
      const goal=state.timer.goal;
      reset(state);
      if(goal)state.timer.goal=goal;
    }
    persist();render();toast('Your rhythm is saved.');closePanel();
  }
  if(e.target.id==='task-editor-form'){
    if(!editingTaskId&&!reviewTaskCapture(e.target,e.submitter))return;
    const {estimate,cautiousEstimate}=e.target.elements;
    if(cautiousEstimate.value&&!validCautiousEstimate(estimate.valueAsNumber,cautiousEstimate.valueAsNumber)){
      updateScheduleEditor(e.target);cautiousEstimate.reportValidity();return;
    }
    if(!reviewTaskEditorSave(e.target,e.submitter))return;
    const handoff=readHandoff(e.target);
    if(!handoff)return;
    const fields=new FormData(e.target);
    const {text,important,description}=taskTitleShorthand(fields.get('title').replace(/\s*\n\s*/g,' '),fields.get('description'));
    if(!text){const title=$('#task-title');title.setCustomValidity('Enter a task name.');title.reportValidity();return;}
    const existing=state.tasks.find(task=>task.id===editingTaskId);
    if(editingTaskId&&!existing){toast('This task was removed in another tab.');return;}
    const flexibility=readFlexibility(e.target,fields);
    if(flexibility===undefined)return;
    const subject=fields.get('waitingFor').trim(),decisionOn=fields.get('decisionOn'),fallback=fields.get('fallback').trim();
    const waitingFor=waitingForRecord({subject,followUp:fields.get('followUp'),decisionOn,fallback});
    if(subject&&(decisionOn||fallback)&&!waitingFor?.decisionOn){
      toast('Enter both a decision date and a fallback to save a waiting decision.');
      (decisionOn?e.target.elements.fallback:e.target.elements.decisionOn).focus();return;
    }
    if(waitingFor&&waitingFor.subject===existing?.waitingFor?.subject&&waitingFor.followUp===existing.waitingFor.followUp)
      waitingFor.notified=existing.waitingFor.notified;
    if(waitingFor?.decisionOn&&waitingFor.subject===existing?.waitingFor?.subject&&
        waitingFor.decisionOn===existing.waitingFor.decisionOn&&waitingFor.fallback===existing.waitingFor.fallback)
      waitingFor.decisionNotified=existing.waitingFor.decisionNotified;
    const timer=state.timer;
    const timerTaskId=timer.block?.taskId||timer.replay?.at(-1)?.taskId||timer.taskSnapshot?.id;
    if(waitingFor&&existing&&timer.id&&timerTaskId===existing.id){
      toast('Finish or reset this task’s timer before putting it on hold.');return;
    }
    const id=existing?.id??crypto.randomUUID();
    const tasksById=taskIndex();
    const prerequisiteIds=[...new Set(fields.getAll('prerequisite').filter(id=>tasksById.has(id)))];
    if(createsDependencyCycle(id,prerequisiteIds,tasksById)){
      const error=$('#prerequisite-error');
      error.hidden=false;
      error.textContent='These tasks would wait on each other. Choose a different prerequisite.';
      error.closest('details').open=true;
      $('#prerequisite-search')?.focus();
      return;
    }
    const finishMove=existing&&captureTaskChange(existing,['date','time','occurrenceTimes','projectId','sectionId']);
    const before=state.activeTask;
    const repeat=fields.get('repeat');
    const sameRepeatType=existing&&(existing.repeat==='none')===(repeat==='none');
    if(!checkedCustomColor(e.target,fields.get('calendarColor')))return;
    const priorityLevel=important||fields.has('important')?1:Number(fields.get('priorityLevel'));
    const reminderAt=fields.get('reminder')?new Date(fields.get('reminder')).getTime():null;
    const subtasks=(existing?.subtasks||[]).flatMap(sub=>{
      const text=String(fields.get(`sub:${sub.id}`)||'').trim();
      return text?[{...sub,text,done:fields.has(`done:${sub.id}`)}]:[];
    });
    for(const line of fields.get('subtasks').split('\n')){
      const text=line.trim().slice(0,160);
      if(text)subtasks.push({id:crypto.randomUUID(),text,done:false});
    }
    const rubric=parseRubric(fields.get('rubricText')||'');
    for(const index of fields.getAll('rubricItem')){
      const item=rubric[Number(index)];
      if(!item)continue;
      const points=rubricPoints(fields.get('rubricPoints:'+index));
      subtasks.push({id:crypto.randomUUID(),text:item.text,done:false,...(points===null?{}:{points})});
    }
    const comments=[...(existing?.comments||[])];
    const comment=fields.get('comment').trim();
    if(comment)comments.push({id:crypto.randomUUID(),text:comment,at:Date.now()});
    const task={
      id, text, prerequisiteIds,snoozedUntil:fields.get('snoozedUntil'),waitingFor,flexibility,
      ...(!existing&&taskDraft?.journalEntryIds?.length?{journalEntryIds:taskDraft.journalEntryIds}:{}),
      description,
      ...handoff,
      date:fields.get('date')||(repeat!=='none'||fields.get('time')?dayKey():''),
      time:fields.get('time'), estimate:estimate.valueAsNumber||null,cautiousEstimate:validCautiousEstimate(estimate.valueAsNumber,cautiousEstimate.valueAsNumber),
      minimumUsefulMinutes:Number(fields.get('minimumUsefulMinutes'))||null,
      energy:Object.hasOwn(taskEnergyLevels,fields.get('energy'))?fields.get('energy'):'',repeat,
      repeatEvery:Number(fields.get('repeatEvery'))||2,
      priority:priorityLevel!==4, priorityLevel,calendarColor:taskCalendarColor(fields.get('calendarColor')==='custom'?fields.get('customColor'):fields.get('calendarColor')),
      type:taskType(fields.get('taskType')),optional:fields.has('optional'),
      optionalCutoff:fields.has('optional')?fields.get('optionalCutoff')||'':'',
      projectId:fields.get('projectId'), sectionId:fields.get('sectionId'), deadline:fields.get('deadline'),deadlineTime:fields.get('deadline')?fields.get('deadlineTime')||'':'',startAfter:fields.get('startAfter'),
      labels:taskLabels(fields.get('labels')),
      reminderAt:Number.isFinite(reminderAt)?reminderAt:null, reminderShown:existing?.reminderAt===reminderAt&&existing?.reminderShown===true,
      reminderPopupAt:existing?.reminderAt===reminderAt?existing.reminderPopupAt:null,
      reminderHold:Number.isFinite(reminderAt)&&fields.has('reminderHold'),
      subtasks,comments,done:repeat==='none'&&existing?.done===true,
      ...(existing?.skipped?{skipped:repeat==='none'}:{}),
      completedOn:sameRepeatType?existing.completedOn||'':'',completions:sameRepeatType?existing.completions||[]:[]
    };
    if(existing&&(taskDraft?.seriesOccurrence?['date','repeat','repeatEvery']:['date','time','repeat','repeatEvery'])
      .some(key=>task[key]!==existing[key]))task.occurrenceTimes={};
    if(existing?.seriesSchedules?.length&&(repeat==='none'||taskDraft?.seriesOccurrence&&
      ['date','time','repeat','repeatEvery','estimate'].some(key=>task[key]!==existing[key])))task.seriesSchedules=[];
    if(existing&&changesPinnedSchedule(existing,{...existing,...task})){
      toast('Use Edit block in Calendar to move a pinned block.');announce('Use Edit block in Calendar to move a pinned block.');return;
    }
    if(task.time||existing?.tentativeOccurrences?.length){
      const tentative=new Set(existing?.tentativeOccurrences||[]);
      if(existing?.date)tentative.delete(existing.date);
      if(task.time&&fields.has('tentative'))tentative.add(task.date);
      task.tentativeOccurrences=[...tentative];
    }
    const captureKey=!existing&&taskDraft?.captureKey;
    const noteId=!existing&&taskDraft?.noteId;
    const noteSelection=taskDraft?.noteSelection;
    const linkedNote=noteId&&state.stickyNotes.find(note=>note.id===noteId);
    if(noteId&&!linkedNote){toast('The original note is unavailable.');return;}
    if(captureKey&&state.processedCaptures.includes(captureKey)){toast('This thought was already filed.');return;}
    const prior=existing&&{...existing};
    if(existing)Object.assign(existing,task);else state.tasks.push(task);
    const status=taskStatus(task);
    if(state.activeTask===task.id && (status!=='todo'||waitingFor))state.activeTask=null;
    const fromCurrentTask=lastAnchor===currentTaskButton;
    if(captureKey){
      if(!saveCaptureDestination(captureKey,()=>{},()=>{
        state.tasks=state.tasks.filter(item=>item.id!==task.id);state.activeTask=before;
      })){editorSaveFailed(e.target,e.submitter);return;}
    }else if(linkedNote){
      const ids=[...noteTaskIds(linkedNote),task.id];
      const notes=state.stickyNotes.map(note=>note===linkedNote?{...note,taskId:ids[0],taskIds:ids.slice(1)}:note);
      if(!saveStickyNotes(notes)){
        state.tasks=state.tasks.filter(item=>item!==task);
        state.activeTask=before;
        editorSaveFailed(e.target,e.submitter);return;
      }
    }else if(!persist(fields.get('moveReason'))){
      state.tasks=existing?state.tasks.map(item=>item===existing?prior:item):state.tasks.filter(item=>item!==task);
      state.activeTask=before;
      editorSaveFailed(e.target,e.submitter);return;
    }
    const restoreScroll=editorScroll,editOrigin=lastAnchor,place=recapReturn,returnToEditorOrigin=taskDraft?.returnToToday||taskDraft?.returnToSearch;
    closePanel(false,true);refreshTasks();
    if(captureKey&&returnToCaptureInbox){restoreScroll?.();finishCaptureFiling('Thought filed as a task.');return;}
    let noteField;
    if(linkedNote){
      stickyBoard.render();
      noteField=stickyBoard.restoreSelection(noteId,noteSelection);
    }
    if(e.submitter?.value==='plan-deadline'&&!waitingFor&&canPlanDeadline(task)){
      const anchor=noteField||(inSchedule()?$('#planner-heading'):taskButton(task.id)||$('#sidebar-add-task'));
      restoreScroll?.();openDeadlinePlanner(task.id,anchor);return;
    }
    if(status==='upcoming'&&workspace==='focus')$('.task-upcoming')?.setAttribute('open','');
    restoreScroll?.();
    if(!returnToRecap(place)){
      if(fromCurrentTask)currentTaskButton.focus({preventScroll:true});
      else if(workspace==='calendar')restoreCalendarEditorFocus(editOrigin);
      else if(workspace==='planner'){
        const result=calendarPanel.dataset.plannerView==='search'&&editOrigin?.closest('.planner-task')&&
          $('#planner-content').querySelector(`.planner-task[data-task="${CSS.escape(task.id)}"] [data-edit-task]`);
        (result||$('#planner-heading')).focus({preventScroll:true});
      }
      else if(!linkedNote)taskSidebar.querySelector(`[data-task="${CSS.escape(task.id)}"] .task-open`)?.focus({preventScroll:true});
    }
    const move=finishMove?.();
    const scheduled=task.date&&(!prior||prior.date!==task.date||prior.time!==task.time)?{taskId:task.id,date:task.date}:undefined;
    const when=scheduled?` to ${shortScheduleDate(task.date)}${task.time?` at ${timeLabel(timeMinutes(task.time))}`:''}`:'';
    if(move)confirmChange('Task moved.',restoreActiveTask(move,before,state.activeTask),`Moved ${task.text}${when}`,scheduled);
    else if(linkedNote)confirmChange('Task created and linked to its note.',undefined,undefined,scheduled);
    else if(!existing&&task.journalEntryIds?.length)confirmChange('Task created and linked to its journal entry.',undefined,undefined,scheduled);
    else if(scheduled)confirmChange('Task scheduled.',undefined,undefined,scheduled);
    else announce(existing?'Task updated.':'Task added.');
    returnToEditorOrigin?.();
  }
  if(e.target.id==='block-editor-form'){
    const task=state.tasks.find(item=>item.id===editingTaskId);
    if(!task)return;
    if(blockDraft?.followUp){saveFollowUpEditor(e.target,task);return;}
    const {date:dayField,time:timeField,minutes:durationField,overridePin}=e.target.elements;
    const date=dayField.value,time=timeField.value,minutes=durationField.valueAsNumber;
    if(blockDraft?.unlockedTask&&(!unlockedTaskRows().some(row=>row.task.id===task.id)||taskStartsLater(task,date))){
      toast('This task is blocked or unavailable on the selected date.');return;
    }
    if(timingOverridesStudyPin(task,date,time,minutes)){
      updateScheduleEditor(e.target);
      if(!overridePin.checked){
        const error=e.target.querySelector('#block-pin-error');
        error.textContent='Review the overlaps and confirm you want to move this pinned block.';error.hidden=false;
        overridePin.focus();return;
      }
    }
    const fields=new FormData(e.target);
    const original=blockDraft?.originalOccurrence;
    if(original){
      const slot=calendarTaskBlock(task,null,original);
      if(!slot){
        toast('This occurrence changed. Reopen the block to edit it.');return;
      }
      const capture=captureTaskChange(task,['date','time','occurrenceTimes','occurrenceMinutes','blocks','pinnedOccurrences','tentativeOccurrences']);
      if(slot.pinned&&date!==original)setStudyBlockPin(task,null,original,false);
      const blockId=rescheduleTaskOccurrence(task,original,date,timeMinutes(time),minutes);
      if(slot.pinned&&date!==original)setStudyBlockPin(task,blockId,date,true);
      if(blockId)task.tentativeOccurrences=task.tentativeOccurrences?.filter(day=>day!==original);
      setTentativeTaskBooking(task,blockId,date,fields.has('tentative'));
      const undo=capture();
      if(!persist(fields.get('moveReason'))){undo?.(state);return;}
      finishCalendarEdit();
      confirmChange('Task occurrence updated.',undo,`Moved ${task.text} to ${shortScheduleDate(date)} at ${timeLabel(timeMinutes(time))}`,{taskId:task.id,blockId,date});
      return;
    }
    const flexibility=readFlexibility(e.target,fields);
    if(flexibility===undefined)return;
    const existing=task.blocks?.find(item=>item.id===editingBlockId);
    if(editingBlockId&&!existing){toast('This block was removed in another tab.');return;}
    const finishUndo=captureTaskChange(task,['blocks']);
    const block=existing||addTaskBlock(task,date,time,minutes);
    Object.assign(block,{date,time,minutes,tentative:fields.has('tentative')});
    if(flexibility)block.flexibility=flexibility;else delete block.flexibility;
    const undo=finishUndo();
    if(!persist(fields.get('moveReason'))){undo?.(state);return;}
    if(blockDraft?.unlockedTask)prerequisiteUnlocks.delete(task.id);
    if(workspace==='calendar'||recapReturn)finishCalendarEdit();
    else{
      closePanel(false);refreshTasks();
      openSchedule('calendar',calendarToggle,new Date(`${date}T00:00:00`),Math.max(0,timeMinutes(time)-60));
    }
    confirmChange(existing?'Block updated.':'Block scheduled.',undo,`${existing?'Updated':'Scheduled'} ${task.text} for ${shortScheduleDate(date)} at ${timeLabel(timeMinutes(time))}`,{taskId:task.id,blockId:block.id,date});
  }
  if(e.target.id==='soundtrack-form'){saveSoundtrack(e.target);return;}
  if(e.target.id==='media-form'){
    const source=state.mediaSource,link=$('#media-link').value.trim();
    const valid=source==='youtube'?youtubeContent(link):spotifyPath(link);
    if(!valid){
      setMediaStatus(source==='youtube'?'Use a YouTube video or playlist link.':'Use a Spotify playlist, album, or track link from open.spotify.com.');
      return;
    }
    const previous=state[source];state[source]=link;
    if(!persist()){state[source]=previous;return;}
    mountMedia();positionPanel(visiblePanel(),lastAnchor);
  }
});
document.addEventListener('click',()=>syncSound(true),{capture:true});
document.addEventListener('pointerdown',e=>{
  if(workspaceMenuOpen()&&!workspaceNav.contains(e.target))setWorkspaceMenu(false);
  if(!taskMenu.hidden&&!e.target.closest('#task-menu'))closeTaskMenu(false);
  if(activePanel==='daily-ritual'&&$('#daily-ritual-form')?.dataset.kind==='annotate')return;
  if(activePanel==='task-editor'&&e.target.closest('#workspace-tabs button[data-workspace], #close-calendar'))return;
  if(activePanel&&!e.target.closest('.panel, dialog[open], #undo-toast, [data-garden-landmark]')&&!e.target.closest('[data-panel]')&&!e.target.closest('#music-shortcut')&&!e.target.closest('#current-task, #resume-task, #finish-current-task')){
    if(!confirmTaskEditorLeave(true))closePanel(false);
  }
});
document.addEventListener('click',event=>{
  if(event.target.closest('#open-capture-inbox,[data-open-capture-inbox]')){openCaptureInbox();return;}
  const action=event.target.closest('[data-capture-action]');
  if(action){
    const key=action.closest('[data-capture-key]').dataset.captureKey;
    const note=availableCaptures().find(item=>item.key===key);
    if(!note)return;
    const fromInbox=Boolean(action.closest('#capture-inbox-list'));
    if(fromInbox)captureInboxIndex=[...root.querySelectorAll('#capture-inbox-list .capture-card')].indexOf(action.closest('.capture-card'));
    actOnCapturedThought(note,action.dataset.captureAction,action,fromInbox);
    return;
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='F1'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat){
    e.preventDefault();helpGuide.open();return;
  }
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.code==='KeyK'&&!e.repeat&&
    (!e.target.closest('dialog')||e.target.closest('#command-palette'))){
    e.preventDefault();commandPalette.open();return;
  }
  if(e.target.closest('dialog'))return;
  if(e.ctrlKey&&e.altKey&&e.code==='KeyN'&&!e.repeat){
    e.preventDefault();
    if(activePanel!=='capture'){
      const activeWorkspace=workspaceButton(workspace);
      const fallback=state.focusMode?focusModeButton:activeWorkspace?.getClientRects().length?activeWorkspace:workspaceMore;
      openPanel('capture',document.activeElement===document.body?fallback:document.activeElement);
    }
    return;
  }
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){
    const form=activePanel==='capture'?$('#capture-form'):activePanel==='resume'?$('#resume-form'):null;
    if(form){e.preventDefault();form.requestSubmit();return;}
  }
  if(e.key==='Escape'){
    if(e.defaultPrevented)return;
    if(e.repeat){e.preventDefault();return;}
    if(!taskMenu.hidden)closeTaskMenu();
    else if(workspaceMenuOpen())setWorkspaceMenu(false,true);
    else if(activePanel)closePanel();
    else if(workspace==='calendar'&&planner.calendarVisible()&&!calendarOverlapInspector.hidden)clearCalendarOverlap(true);
    else if(!pickupPanel.hidden)closePickup(true);
    else if(inSchedule()&&planner.calendarVisible()&&!calendarShelf.hidden)setCalendarShelf(false);
    else if(inSchedule()&&compactCalendarRail.matches&&calendarPanel.classList.contains('calendar-rail-open')){
      calendarPanel.classList.remove('calendar-rail-open');
      syncCalendarRail();
      calendarRailToggle.focus({preventScroll:true});
    }
    else if(inSchedule())closeCalendar(true);
    else if(state.focusMode)toggleFocusMode();
    else return;
    e.preventDefault();
    return;
  }
  if(captureInboxShortcut(e))return;
  const p=visiblePanel();
  if(e.key==='Tab'&&p){
    const controls=[...p.querySelectorAll('button,input,textarea,select,a[href],iframe,summary,[tabindex="0"]')].filter(el=>!el.disabled&&el.offsetParent!==null&&(el.type!=='radio'||el.checked));
    const focused=document.activeElement, first=controls[0], last=controls.at(-1);
    const actions=(pendingUndo||scheduledDestination)?[showScheduledButton,undoButton].filter(button=>!button.hidden):[];
    const actionIndex=actions.indexOf(focused);
    if(actions.length&&(actionIndex>=0||!e.shiftKey&&focused===last||e.shiftKey&&focused===first)){
      e.preventDefault();
      (actionIndex<0?(e.shiftKey?actions.at(-1):actions[0]):
        (actions[actionIndex+(e.shiftKey?-1:1)]||(e.shiftKey?last:first)))?.focus();
      return;
    }
    if(e.shiftKey&&(focused===first||focused.id==='panel-title')){e.preventDefault();last?.focus();}
    else if(!e.shiftKey&&focused===last){e.preventDefault();first?.focus();}
  }
  if(e.code==='Space'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&workspace==='focus'&&!activePanel&&taskMenu.hidden&&!e.target.closest('button,a,input,textarea,select,summary,[contenteditable]')){
    e.preventDefault();timerButton.click();
  }
});
window.addEventListener('resize',()=>{const p=visiblePanel();if(p)positionPanel(p,lastAnchor);});
function resumeGarden(){
  checkCompletion();checkSubscriptionAlerts();render();wake();syncNativeCaptures();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)shootingStars.clear();else resumeGarden();});
window.addEventListener('focus',resumeGarden);
window.addEventListener('pageshow',resumeGarden);
if(location.hostname==='yin-and-yang.local')window.chrome?.webview?.addEventListener('message',event=>{
  if(event.data?.type==='system-resume')resumeGarden();
});
window.addEventListener('storage',e=>{
  const key=workspaceStorageEvent(e.key,adminSandbox);
  if(key===undefined)return;
  if(key===STORAGE_KEY){
    state=loadState(storage);savedTimer=JSON.stringify(state.timer);savedSchedule=snapshotSchedule(state);savedPlan=snapshotPlan(state);syncSound();checkCompletion();refreshTasks();stickyBoard.render();renderCaptures();
    if(workspace==='reading')reading.refreshFromStorage();
    if(workspace==='journal')journal.refresh();
    if(activePanel&&!['daily-ritual','task-types'].includes(activePanel)&&!visiblePanel()?.contains(document.activeElement))refreshPanel();
  }
  if(key===null||key?.startsWith(CAPTURE_PREFIX))renderCaptures();
});
renderCaptures();
syncNativeCaptures();
setInterval(()=>{if(!document.hidden)syncNativeCaptures();},4000);
checkCompletion();checkSubscriptionAlerts();render();wake();
setInterval(()=>{checkCompletion();checkSubscriptionAlerts();render();},500);

const editDuration=$('#edit-duration'),durationForm=$('#duration-form'),typed=$('#typed-duration');
const finishTimeInput=$('#typed-finish-time'),switchDurationMode=$('#switch-duration-mode');
const maxCountdownMs=180*60000;
function renderDurationFinish(now=new Date()){
  const output=$('#duration-finish-preview');
  const byTime=!finishTimeInput.disabled;
  const durationMs=byTime?null:parseDuration(typed.value);
  const finish=byTime?countdownFinishTime(finishTimeInput.value,now):durationMs&&new Date(+now+durationMs);
  const ms=finish?finish-now:0;
  const time=finish&&(!byTime&&ms%60000?secondsClockFormat:clockFormat).format(finish);
  const label=finish?`${time}${dayKey(finish)!==dayKey(now)?` ${weekdayFormat.format(finish)}`:''}`:'';
  const text=byTime
    ?finish?(ms>=1000&&ms<=maxCountdownMs?`${formatDuration(ms)} countdown · ends at ${label}`:'Choose a time between 1 second and 3 hours from now.')
      :'Enter a clock time like 4:25 PM or 16:25.'
    :finish?`Ends at ${label} if started now`:'';
  output.hidden=!text;
  if(output.textContent!==text)output.textContent=text;
}
function readDuration(input){
  const ms=parseDuration(input.value);
  if(ms===null){
    input.setCustomValidity('Enter a duration from 0:01 to 180:00. For example, type 2500 for 25:00.');
    input.reportValidity();
  }
  return ms;
}
function formatDurationInput(event){
  const input=event.target;
  const raw=input.value;
  const trailing=raw.slice(input.selectionEnd??raw.length).replace(/\D/g,'').length;
  const pasted=event.inputType==='insertFromPaste'&&raw.includes(':')?parseDuration(raw):null;
  const formatted=pasted?formatDuration(pasted):formatTypedDuration(raw);
  input.value=formatted;
  input.setCustomValidity('');
  let caret=formatted.length;
  for(let count=0;count<trailing&&caret>0;){
    if(/\d/.test(formatted[--caret]))count++;
  }
  input.setSelectionRange(caret,caret);
}
function finishEdit(focusTarget=editDuration){durationForm.hidden=true;editDuration.hidden=false;focusTarget.focus({preventScroll:true});}
function setDurationEditorMode(byTime){
  typed.hidden=typed.disabled=byTime;
  $('#finish-time-field').hidden=finishTimeInput.disabled=!byTime;
  finishTimeInput.setCustomValidity('');
  switchDurationMode.textContent=byTime?'Use duration':'Finish at…';
  $('#set-duration').textContent=byTime?'Set & start':'Set';
  const field=byTime?finishTimeInput:typed;
  field.focus({preventScroll:true});
  field.select();
  renderDurationFinish();
}
editDuration.onclick=()=>{
  typed.value=formatDuration(remaining(state)||state.timer.total);
  typed.setCustomValidity('');
  finishTimeInput.value='';
  editDuration.hidden=true;
  durationForm.hidden=false;
  setDurationEditorMode(false);
};
$('#cancel-duration').onclick=()=>finishEdit();
switchDurationMode.onclick=()=>setDurationEditorMode(finishTimeInput.disabled);
typed.oninput=event=>{formatDurationInput(event);renderDurationFinish();};
finishTimeInput.oninput=()=>renderDurationFinish();
durationForm.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();finishEdit();}};
durationForm.onsubmit=e=>{
  e.preventDefault();
  const byTime=!finishTimeInput.disabled;
  const now=new Date();
  const finish=byTime?countdownFinishTime(finishTimeInput.value,now):null;
  const ms=byTime?finish-now:readDuration(typed);
  if(ms===null)return;
  if(byTime&&(!finish||ms<1000||ms>maxCountdownMs)){
    renderDurationFinish(now);
    announce($('#duration-finish-preview').textContent);
    finishTimeInput.focus({preventScroll:true});
    return;
  }
  const mode=state.timer.mode;
  const task=byTime?focusedTask(now):null;
  const bundle=byTime&&mode==='focus'&&!task?activeBundleStatus(now):null;
  if(bundle?.next&&!bundle.run.paused){
    announce('Choose a ready task for the current bundle before starting.');
    return;
  }
  action(()=>{
    if(state.timer.id)record(state,'skipped');
    const {sequence,goal}=state.timer;
    if(sequence){
      const phases=sequence.phases.map((phase,index)=>index===sequence.index?{...phase,ms}:phase);
      loadRoutinePhase(state,{...sequence,phases},sequence.index);
    }else{
      if(!byTime)state.settings[mode]=ms/60000;
      reset(state,mode);
      if(byTime)state.timer.total=state.timer.remaining=ms;
    }
    if(goal)state.timer.goal=goal;
    if(byTime)toggleFocusTimer(task,+now);
  });
  finishEdit(timerButton);
  announce(byTime?`Timer started. Ends at ${clockFormat.format(finish)}.`:`Timer set to ${formatDuration(ms)}.`);
};


const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
function sceneryMotionEnabled(){return !motionPreference.matches&&effectiveAppearance.motion!=='still';}
function environmentFrame(now){
  const progress=state.timer.mode==='break'?1:timerProgress(state);
  const evening=activePanel==='evening-lights'&&effectiveAppearance.lighting!=='day'&&(!activityGardenLayout()||effectiveAppearance.lighting==='session');
  const darkSky=animateLandscape(now,progress,motionPreference.matches,evening?'night':effectiveAppearance.lighting,effectiveAppearance.motion);
  const gardenVisible=workspace==='focus'&&!document.hidden&&!activePanel&&!$('#help-guide').open;
  shootingStars.frame(now,{allowed:gardenVisible&&sceneryMotionEnabled(),dark:darkSky&&!snapshotThrough});
  requestAnimationFrame(environmentFrame);
}
$('.sky').removeAttribute('aria-busy');
requestAnimationFrame(environmentFrame);
