const zoomSteps=[.4,.55,.7,.85,1,1.15,1.3,1.5,1.75,2];
const originLimit=6000;
const tones={jade:'Jade',sand:'Sand',rose:'Rose',lake:'Lake'};
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const esc=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

export function loadNoteAreas(value){
  const areas=new Map();
  for(const item of Array.isArray(value)?value:[]){
    if(typeof item?.id!=='string'||!item.id||typeof item.name!=='string'||!item.name.trim())continue;
    const number=(key,fallback,min,max)=>Number.isFinite(item[key])?clamp(Math.round(item[key]),min,max):fallback;
    areas.set(item.id,{id:item.id,name:item.name.trim().slice(0,80),tone:Object.hasOwn(tones,item.tone)?item.tone:'jade',
      x:number('x',24,0,originLimit),y:number('y',24,0,originLimit),
      width:number('width',600,160,2800),height:number('height',380,120,2400)});
  }
  return [...areas.values()];
}

export function boardMapProjection(width,height,mapWidth,mapHeight){
  const ratio=Math.min(mapWidth/width,mapHeight/height);
  return {ratio,x:(mapWidth-width*ratio)/2,y:(mapHeight-height*ratio)/2};
}

export const notesBoardMarkup=`<div class="sticky-view-tools" role="group" aria-label="Board view">
  <button type="button" id="sticky-pan" aria-pressed="false">Pan</button>
  <div class="sticky-zoom" role="group" aria-label="Board zoom">
    <button type="button" data-board-zoom="-1" aria-label="Zoom out">−</button>
    <button type="button" data-board-zoom="0" aria-label="Reset zoom to 100 percent">100%</button>
    <button type="button" data-board-zoom="1" aria-label="Zoom in">+</button>
  </div>
  <button type="button" id="sticky-map-toggle" aria-controls="sticky-map" aria-expanded="false">Map</button>
  <label class="sr-only" for="sticky-area-picker">Jump to area</label><select id="sticky-area-picker"><option value="">Jump to area</option></select>
  <button type="button" id="sticky-edit-area" aria-haspopup="dialog" hidden>Edit area</button>
  <button type="button" id="sticky-add-area" aria-haspopup="dialog">+ Add area</button>
</div>
<div class="sticky-board-shell">
  <div class="sticky-viewport" role="region" aria-label="Sticky note board" tabindex="0">
    <div class="sticky-stage"><div class="sticky-world"><div class="sticky-area-layer"></div><div class="sticky-board"></div></div></div>
  </div>
  <aside id="sticky-map" aria-label="Board minimap" hidden>
    <h3>Board map</h3>
    <div class="sticky-map-surface" role="region" aria-label="Jump on board map. Use arrow keys to pan." tabindex="0">
      <div class="sticky-map-marks" aria-hidden="true"></div><span class="sticky-map-view" aria-hidden="true"></span>
    </div>
  </aside>
</div>
<dialog id="sticky-area-dialog" class="workspace-dialog" aria-labelledby="sticky-area-title">
  <form><header><h2 id="sticky-area-title"></h2><button type="button" data-close-area aria-label="Close area editor">×</button></header>
    <label>Name<input name="name" maxlength="80" required></label>
    <label>Color<select name="tone">${Object.entries(tones).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></label>
    <div class="sticky-area-fields">
      ${[['x','Left',0,6000],['y','Top',0,6000],['width','Width',160,2800],['height','Height',120,2400]].map(([key,label,min,max])=>
        `<label>${label}<input name="${key}" type="number" min="${min}" max="${max}" required></label>`).join('')}
    </div>
    <footer><button type="button" data-delete-area>Remove area</button><button class="workspace-primary" type="submit">Save area</button></footer>
  </form>
</dialog>`;

export function installNotesBoard({root,getAreas,saveAreas,getVisibleNotes,notify}){
  const $=selector=>root.querySelector(selector);
  const viewport=$('.sticky-viewport'),stage=$('.sticky-stage'),world=$('.sticky-world'),layer=$('.sticky-area-layer');
  const picker=$('#sticky-area-picker'),editArea=$('#sticky-edit-area'),dialog=$('#sticky-area-dialog'),form=dialog.querySelector('form');
  const map=$('#sticky-map'),mapSurface=$('.sticky-map-surface'),marks=$('.sticky-map-marks'),outline=$('.sticky-map-view');
  const mapToggle=$('#sticky-map-toggle'),panButton=$('#sticky-pan');
  let zoom=1,size={width:1440,height:920},projection=null,frame=0,pan=null,areaDrag=null,areaId='',areaAnchor=null,areaKey;
  const zoomButtons=[...root.querySelectorAll('[data-board-zoom]')];
  const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  const viewportPoint=()=>[viewport.scrollLeft/zoom,viewport.scrollTop/zoom];
  function setRect(element,{x,y,width,height}){
    Object.assign(element.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'});
  }
  function jump(x,y){
    viewport.scrollTo(x*zoom-viewport.clientWidth/2,y*zoom-viewport.clientHeight/2);
  }
  function paintView(){
    frame=0;
    if(!projection||map.hidden)return;
    const {ratio,x,y}=projection,[left,top]=viewportPoint();
    setRect(outline,{x:x+left*ratio,y:y+top*ratio,width:Math.min(size.width,viewport.clientWidth/zoom)*ratio,
      height:Math.min(size.height,viewport.clientHeight/zoom)*ratio});
  }
  function paintMap(items){
    if(map.hidden||!mapSurface.clientWidth||!mapSurface.clientHeight)return;
    projection=boardMapProjection(size.width,size.height,mapSurface.clientWidth,mapSurface.clientHeight);
    const {ratio,x,y}=projection;
    marks.replaceChildren(...items.map(item=>{
      const marker=document.createElement('i');
      marker.className=item.name?'sticky-map-area':item.stackId?'sticky-map-stack':'sticky-map-note';
      marker.dataset.tone=item.tone||item.color;
      setRect(marker,{x:x+item.x*ratio,y:y+item.y*ratio,width:item.width*ratio,height:item.height*ratio});
      return marker;
    }));
    paintView();
  }
  function update(){
    if(areaDrag)return;
    const areas=getAreas(),items=[...areas,...getVisibleNotes()];
    let width=Math.max(1440,viewport.clientWidth/zoom),height=Math.max(920,viewport.clientHeight/zoom);
    for(const item of items){width=Math.max(width,item.x+item.width+28);height=Math.max(height,item.y+item.height+28);}
    size={width,height};
    Object.assign(stage.style,{width:Math.ceil(width*zoom)+'px',height:Math.ceil(height*zoom)+'px'});
    Object.assign(world.style,{width:width+'px',height:height+'px',transform:`scale(${zoom})`});
    const key=JSON.stringify(areas);
    if(key!==areaKey){
      const selected=picker.value,focused=layer.contains(document.activeElement)?document.activeElement:null;
      picker.innerHTML='<option value="">Jump to area</option>'+areas.map(area=>`<option value="${esc(area.id)}">${esc(area.name)}</option>`).join('');
      picker.value=areas.some(area=>area.id===selected)?selected:'';
      picker.disabled=!areas.length;
      editArea.hidden=!picker.value;
      layer.innerHTML=areas.map(area=>`<div class="sticky-area" data-area="${esc(area.id)}" data-tone="${area.tone}"
        style="left:${area.x}px;top:${area.y}px;width:${area.width}px;height:${area.height}px">
        <div class="sticky-area-tag"><button type="button" data-area-move aria-label="Move ${esc(area.name)} area" title="Drag to move or use arrow keys">⠿</button>
          <button type="button" data-area-edit aria-haspopup="dialog" title="Edit area">${esc(area.name)}</button></div>
        <button type="button" data-area-resize aria-label="Resize ${esc(area.name)} area" title="Drag to resize or use arrow keys">↘</button></div>`).join('');
      areaKey=key;
      if(focused){
        const selector=focused.hasAttribute('data-area-move')?'[data-area-move]':focused.hasAttribute('data-area-resize')?'[data-area-resize]':'[data-area-edit]';
        (layer.querySelector(`[data-area="${CSS.escape(focused.closest('[data-area]').dataset.area)}"] ${selector}`)||$('#sticky-add-area')).focus({preventScroll:true});
      }
    }
    paintMap(items);
  }
  function setZoom(step,point){
    if(areaDrag||pan)return;
    const next=step?zoomSteps[clamp(zoomSteps.indexOf(zoom)+step,0,zoomSteps.length-1)]:1;
    if(next===zoom)return;
    const [dx,dy]=point||[viewport.clientWidth/2,viewport.clientHeight/2];
    const x=(viewport.scrollLeft+dx)/zoom,y=(viewport.scrollTop+dy)/zoom;
    zoom=next;
    zoomButtons[0].disabled=zoom===zoomSteps[0];
    zoomButtons[1].textContent=Math.round(zoom*100)+'%';
    zoomButtons[2].disabled=zoom===zoomSteps.at(-1);
    update();
    viewport.scrollTo(x*zoom-dx,y*zoom-dy);paintView();
  }
  for(const button of zoomButtons)button.onclick=()=>setZoom(Number(button.dataset.boardZoom));
  function setMap(open){map.hidden=!open;mapToggle.setAttribute('aria-expanded',String(open));update();}
  mapToggle.onclick=()=>setMap(map.hidden);
  mapSurface.addEventListener('click',event=>{
    if(!projection)return;
    const rect=mapSurface.getBoundingClientRect(),{ratio,x,y}=projection;
    jump((event.clientX-rect.left-mapSurface.clientLeft-x)/ratio,(event.clientY-rect.top-mapSurface.clientTop-y)/ratio);
  });
  viewport.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(paintView);},{passive:true});
  viewport.addEventListener('wheel',event=>{
    if(!event.ctrlKey||!event.deltaY)return;
    event.preventDefault();
    const rect=viewport.getBoundingClientRect();
    setZoom(event.deltaY<0?1:-1,[event.clientX-rect.left-viewport.clientLeft,event.clientY-rect.top-viewport.clientTop]);
  },{passive:false});
  function keyboardView(event){
    if(event.target!==viewport&&event.target!==mapSurface)return;
    const direction=arrows[event.key];
    if(direction){event.preventDefault();viewport.scrollBy(direction[0]*90,direction[1]*90);}
    else if(['+','=','-','0'].includes(event.key)){event.preventDefault();setZoom(event.key==='0'?0:event.key==='-'?-1:1);}
  }
  viewport.addEventListener('keydown',keyboardView);
  mapSurface.addEventListener('keydown',keyboardView);
  panButton.onclick=()=>{
    const enabled=panButton.getAttribute('aria-pressed')!=='true';
    panButton.setAttribute('aria-pressed',String(enabled));viewport.classList.toggle('sticky-hand',enabled);
  };
  viewport.addEventListener('pointerdown',event=>{
    if(areaDrag||!event.isPrimary||event.button!==0||event.pointerType==='touch'&&!viewport.classList.contains('sticky-hand'))return;
    if(!viewport.classList.contains('sticky-hand')&&event.target.closest('.sticky-note,button'))return;
    event.preventDefault();event.stopPropagation();
    viewport.setPointerCapture(event.pointerId);
    pan={pointer:event.pointerId,x:event.clientX,y:event.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};
    viewport.classList.add('sticky-panning');
  },true);
  viewport.addEventListener('click',event=>{
    if(viewport.classList.contains('sticky-hand')&&event.detail){event.preventDefault();event.stopPropagation();}
  },true);
  viewport.addEventListener('pointermove',event=>{
    if(event.pointerId===pan?.pointer)viewport.scrollTo(pan.left+pan.x-event.clientX,pan.top+pan.y-event.clientY);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(type,event=>{
    if(event.pointerId!==pan?.pointer)return;
    pan=null;viewport.classList.remove('sticky-panning');
  });
  picker.onchange=()=>{
    const area=getAreas().find(item=>item.id===picker.value);
    if(area)jump(area.x+area.width/2,area.y+area.height/2);
    editArea.hidden=!area;
  };
  function openArea(area,anchor){
    const [x,y]=viewportPoint(),existing=Boolean(area);
    areaId=area?.id||'';areaAnchor=anchor;
    const defaults={name:'',tone:'jade',x:clamp(Math.round(x+22),0,originLimit),y:clamp(Math.round(y+22),0,originLimit),
      width:clamp(Math.round(viewport.clientWidth/zoom-50),200,660),height:clamp(Math.round(viewport.clientHeight/zoom-50),160,420)};
    const values=area||defaults;
    for(const key of Object.keys(defaults))form.elements.namedItem(key).value=values[key];
    $('#sticky-area-title').textContent=existing?'Edit area':'Add a board area';
    form.querySelector('[data-delete-area]').hidden=!existing;
    dialog.showModal();
    form.elements.namedItem('name').focus();
  }
  $('#sticky-add-area').onclick=event=>openArea(null,event.currentTarget);
  editArea.onclick=()=>{
    const area=getAreas().find(item=>item.id===picker.value);
    if(area)openArea(area,editArea);
  };
  dialog.querySelector('[data-close-area]').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{
    if(!root.hidden)(areaAnchor?.isConnected?areaAnchor:$('#sticky-add-area')).focus({preventScroll:true});
  });
  form.onsubmit=event=>{
    event.preventDefault();
    const fields=new FormData(form);
    const [area]=loadNoteAreas([{id:areaId||crypto.randomUUID(),name:fields.get('name'),tone:fields.get('tone'),
      ...Object.fromEntries(['x','y','width','height'].map(key=>[key,Number(fields.get(key))]))}]);
    const current=getAreas();
    if(!area){notify('Enter an area name.');return;}
    if(areaId&&!current.some(item=>item.id===areaId)){notify('This area was removed.');dialog.close();return;}
    if(!saveAreas(areaId?current.map(item=>item.id===areaId?area:item):[...current,area]))return;
    update();dialog.close();notify('Board area saved.');
  };
  form.querySelector('[data-delete-area]').onclick=()=>{
    if(!saveAreas(getAreas().filter(area=>area.id!==areaId)))return;
    update();dialog.close();notify('Area removed.');
  };
  layer.addEventListener('click',event=>{
    const button=event.target.closest('[data-area-edit]');
    if(!button)return;
    const area=getAreas().find(item=>item.id===button.closest('[data-area]').dataset.area);
    if(area)openArea(area,button);
  });
  function adjusted(area,resize,x,y){
    return resize?{...area,width:clamp(Math.round(area.width+x),160,2800),height:clamp(Math.round(area.height+y),120,2400)}:
      {...area,x:clamp(Math.round(area.x+x),0,originLimit),y:clamp(Math.round(area.y+y),0,originLimit)};
  }
  function saveRect(rect){
    if(!getAreas().some(area=>area.id===rect.id))return;
    saveAreas(getAreas().map(area=>area.id===rect.id?{...area,x:rect.x,y:rect.y,width:rect.width,height:rect.height}:area));
    update();
    const area=getAreas().find(item=>item.id===rect.id);
    if(area)setRect(layer.querySelector(`[data-area="${CSS.escape(rect.id)}"]`),area);
  }
  layer.addEventListener('pointerdown',event=>{
    const handle=event.target.closest('[data-area-move],[data-area-resize]');
    if(!handle||!event.isPrimary||event.button!==0)return;
    const element=handle.closest('[data-area]'),area=getAreas().find(item=>item.id===element.dataset.area);
    if(!area)return;
    event.preventDefault();handle.setPointerCapture(event.pointerId);
    areaDrag={pointer:event.pointerId,element,area,rect:area,resize:handle.hasAttribute('data-area-resize'),
      x:event.clientX+viewport.scrollLeft,y:event.clientY+viewport.scrollTop};
  });
  layer.addEventListener('pointermove',event=>{
    if(event.pointerId!==areaDrag?.pointer)return;
    const {area,resize,x,y,element}=areaDrag;
    areaDrag.rect=adjusted(area,resize,(event.clientX+viewport.scrollLeft-x)/zoom,(event.clientY+viewport.scrollTop-y)/zoom);
    setRect(element,areaDrag.rect);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])layer.addEventListener(type,event=>{
    if(event.pointerId!==areaDrag?.pointer)return;
    const {area,rect,element}=areaDrag;areaDrag=null;
    if(type==='pointerup'&&rect!==area)saveRect(rect);
    else{setRect(element,area);update();}
  });
  layer.addEventListener('keydown',event=>{
    const direction=arrows[event.key],handle=event.target.closest('[data-area-move],[data-area-resize]');
    if(!direction||!handle)return;
    const area=getAreas().find(item=>item.id===handle.closest('[data-area]').dataset.area);
    if(!area)return;
    event.preventDefault();
    const step=event.shiftKey?32:12;
    saveRect(adjusted(area,handle.hasAttribute('data-area-resize'),direction[0]*step,direction[1]*step));
  });
  new ResizeObserver(update).observe(viewport);
  setMap(matchMedia('(min-width: 701px)').matches);
  return {update,zoom:()=>zoom};
}
