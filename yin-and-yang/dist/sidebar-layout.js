const sidebars={
  garden:{id:'task-sidebar',label:'Garden tasks',min:240,max:560,side:'right',viewport:981},
  planner:{id:'planner-sidebar',label:'Planner navigation',min:188,max:420,side:'left',viewport:681},
  calendars:{id:'calendar-sidebar',label:'Calendars',min:200,max:420,side:'left',viewport:861},
  shelf:{id:'calendar-queue',label:'Calendar task shelf',min:205,max:460,side:'right',viewport:681}
};

const clampWidth=(key,value)=>Math.max(sidebars[key].min,Math.min(sidebars[key].max,Math.round(value)));

export function loadSidebarLayout(value){
  const widths={};
  for(const key of Object.keys(sidebars)){
    if(Number.isFinite(value?.widths?.[key]))widths[key]=clampWidth(key,value.widths[key]);
  }
  return {widths,gardenOpen:typeof value?.gardenOpen==='boolean'?value.gardenOpen:null,
    gardenDone:value?.gardenDone===true,gardenUpcoming:value?.gardenUpcoming===true,
    plannerCompact:value?.plannerCompact===true,calendarCollapsed:value?.calendarCollapsed===true,
    shelfOpen:value?.shelfOpen===true,
    plannerFolded:Array.isArray(value?.plannerFolded)?[...new Set(value.plannerFolded.filter(key=>typeof key==='string'&&key.length<=80))].slice(0,100):[]};
}

export function installSidebarSizes(root,getLayout,saveLayout){
  const handles=[];
  let drag=null;
  function setWidth(key,width){
    const property=`--saved-${key}-sidebar-width`;
    if(width==null)root.style.removeProperty(property);else root.style.setProperty(property,`${width}px`);
  }
  function apply(){
    for(const key of Object.keys(sidebars))setWidth(key,getLayout().widths[key]);
  }
  function position(){
    const bounds=root.getBoundingClientRect();
    for(const {config,target,handle} of handles){
      const rect=target.getBoundingClientRect();
      const visible=innerWidth>=config.viewport&&rect.width>=config.min-1&&rect.height>0&&
        !target.closest('[hidden],[inert]')&&getComputedStyle(target).visibility!=='hidden';
      handle.hidden=!visible;
      if(!visible)continue;
      handle.style.left=`${(config.side==='left'?rect.right:rect.left)-bounds.left-6}px`;
      handle.style.top=`${rect.top-bounds.top+Math.min(42,Math.max(0,(rect.height-52)/2))}px`;
      handle.setAttribute('aria-valuenow',String(Math.round(rect.width)));
      handle.setAttribute('aria-valuetext',`${Math.round(rect.width)} pixels`);
    }
  }
  const observer=new ResizeObserver(position);
  observer.observe(root);
  function saveWidth(key,width){
    saveLayout({widths:{...getLayout().widths,[key]:clampWidth(key,width)}});
    apply();position();
  }
  for(const [key,config] of Object.entries(sidebars)){
    const target=root.querySelector('#'+config.id),handle=document.createElement('div');
    handle.className='sidebar-size-handle';handle.dataset.sidebarSize=key;handle.tabIndex=0;handle.hidden=true;
    handle.setAttribute('role','separator');handle.setAttribute('aria-orientation','vertical');
    handle.setAttribute('aria-label',`Resize ${config.label} sidebar`);handle.setAttribute('aria-controls',config.id);
    handle.setAttribute('aria-valuemin',String(config.min));handle.setAttribute('aria-valuemax',String(config.max));
    handle.title=`Resize ${config.label} (drag or use arrow keys)`;
    const direction=config.side==='left'?1:-1;
    handle.addEventListener('pointerdown',event=>{
      if(event.button!==0||drag)return;
      event.preventDefault();handle.focus({preventScroll:true});handle.setPointerCapture(event.pointerId);
      drag={key,pointer:event.pointerId,x:event.clientX,width:target.getBoundingClientRect().width};
      handle.dataset.resizing='';
    });
    window.addEventListener('pointermove',event=>{
      if(drag?.key!==key||drag.pointer!==event.pointerId)return;
      event.preventDefault();event.stopPropagation();
      setWidth(key,clampWidth(key,drag.width+direction*(event.clientX-drag.x)));position();
    },true);
    window.addEventListener('pointerup',event=>{
      if(drag?.key!==key||drag.pointer!==event.pointerId)return;
      event.preventDefault();event.stopPropagation();
      const width=drag.width+direction*(event.clientX-drag.x);
      const moved=Math.abs(event.clientX-drag.x)>=1;
      drag=null;delete handle.dataset.resizing;
      if(moved)saveWidth(key,width);else{apply();position();}
    },true);
    const cancel=()=>{
      if(drag?.key!==key)return;
      drag=null;delete handle.dataset.resizing;apply();position();
    };
    window.addEventListener('pointercancel',cancel,true);
    window.addEventListener('blur',cancel);
    handle.addEventListener('lostpointercapture',cancel);
    handle.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      event.preventDefault();event.stopPropagation();
      const width=target.getBoundingClientRect().width;
      saveWidth(key,event.key==='Home'?config.min:event.key==='End'?config.max:width+(event.key==='ArrowRight'?1:-1)*direction*16);
    });
    root.append(handle);handles.push({key,config,target,handle});observer.observe(target);
  }
  window.addEventListener('resize',position);
  root.addEventListener('animationend',event=>{
    if(event.target.id==='calendar-panel'||handles.some(item=>item.target===event.target))position();
  });
  apply();position();
  return {apply,position};
}
