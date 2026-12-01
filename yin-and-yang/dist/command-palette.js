const normalize=text=>String(text??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();

export function matchCommands(entries,query){
  const phrase=normalize(query).trim(),words=phrase.split(/\s+/).filter(Boolean);
  if(!words.length)return entries.filter(entry=>entry.kind==='Action');
  return entries.flatMap(entry=>{
    const title=normalize(entry.title),full=normalize([entry.kind,entry.title,entry.detail,entry.search].join(' '));
    if(!words.every(word=>full.includes(word)))return [];
    const score=title===phrase?4:title.startsWith(phrase)?3:title.includes(phrase)?2:words.every(word=>title.includes(word))?1:0;
    return [{entry,score}];
  }).sort((a,b)=>b.score-a.score).map(({entry})=>entry);
}

export function installCommandPalette({dialog,getEntries}){
  dialog.innerHTML=`<header><h2 id="command-title">Find or do anything</h2><button type="button" aria-label="Close command palette">×</button></header>
    <label class="sr-only" for="command-query">Search tasks, notes, books, journal entries, and actions</label>
    <input id="command-query" type="search" role="combobox" aria-autocomplete="list" aria-controls="command-results" aria-expanded="false" autocomplete="off" placeholder="Search or type an action…" autofocus>
    <label class="command-archive-filter"><input id="command-include-archived" type="checkbox"> Include archived</label>
    <p id="command-status" role="status"></p><ul id="command-results" role="listbox" aria-label="Search results"></ul>
    <footer><kbd>↑</kbd> <kbd>↓</kbd> to move <span>·</span> <kbd>Enter</kbd> to open <span>·</span> <kbd>Esc</kbd> to close</footer>`;
  const input=dialog.querySelector('#command-query'),list=dialog.querySelector('#command-results'),status=dialog.querySelector('#command-status');
  const includeArchived=dialog.querySelector('#command-include-archived');
  let all=[],results=[],selected=0,savedSearch=null;
  function select(index,reveal=true){
    selected=index;
    const options=list.querySelectorAll('[role="option"]');
    options.forEach((option,i)=>option.setAttribute('aria-selected',String(i===selected)));
    if(options[selected]){
      input.setAttribute('aria-activedescendant',options[selected].id);
      if(reveal)options[selected].scrollIntoView({block:'nearest'});
    }else input.removeAttribute('aria-activedescendant');
  }
  function render(restore){
    const matches=matchCommands(all,input.value);
    results=matches.slice(0,20);
    list.replaceChildren(...results.map((entry,index)=>{
      const row=document.createElement('li'),copy=document.createElement('span'),title=document.createElement('strong'),kind=document.createElement('span');
      row.id=`command-result-${index}`;
      row.dataset.result=index;
      row.setAttribute('role','option');
      title.textContent=entry.title;kind.textContent=entry.kind;kind.className='command-kind';
      copy.append(title);
      if(entry.detail){
        const detail=document.createElement('small');detail.textContent=entry.detail;copy.append(detail);
      }
      row.append(copy,kind);
      return row;
    }));
    status.textContent=matches.length===0?'No results.':matches.length>results.length?`Showing the first ${results.length} of ${matches.length} matches.`:'';
    input.setAttribute('aria-expanded',String(Boolean(results.length)));
    const match=restore?.key===undefined?-1:results.findIndex(entry=>entry.searchKey===restore.key);
    const index=match>=0?match:Math.min(restore?.index??0,Math.max(0,results.length-1));
    select(index,false);
    list.scrollTop=restore?.top??0;
    if(restore?.key!==undefined&&match!==restore.index){
      list.children[index]?.scrollIntoView({block:'nearest'});
    }
  }
  function remember(index=selected){
    savedSearch={query:input.value,archived:includeArchived.checked,top:list.scrollTop,index,key:results[index]?.searchKey};
    return savedSearch;
  }
  function reopen(restore=savedSearch){
    savedSearch=restore;
    includeArchived.checked=restore?.archived??false;
    all=getEntries(includeArchived.checked);
    input.value=restore?.query??'';
    if(!dialog.open)dialog.showModal();
    render(restore);
    input.focus({preventScroll:true});
  }
  function run(index){
    const entry=results[index];
    if(!entry)return;
    const origin=remember(index);
    dialog.close();
    entry.run(entry.searchKey===undefined?undefined:()=>reopen(origin));
  }
  input.addEventListener('input',()=>render());
  includeArchived.addEventListener('change',()=>{all=getEntries(includeArchived.checked);render();});
  input.addEventListener('keydown',event=>{
    if(event.isComposing||!results.length)return;
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){
      event.preventDefault();
      select((selected+results.length+(event.key==='ArrowDown'?1:-1))%results.length);
    }else if(event.key==='Enter'){
      event.preventDefault();run(selected);
    }
  });
  list.addEventListener('click',event=>{
    const row=event.target.closest('[data-result]');
    if(row)run(Number(row.dataset.result));
  });
  function close(){remember();dialog.close();}
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  dialog.querySelector('header button').onclick=close;
  return {
    open(){
      if(dialog.open)close();
      else reopen();
    }
  };
}
