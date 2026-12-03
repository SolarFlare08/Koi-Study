const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const discussionKinds={quote:'Quotes',question:'Questions',insight:'Insights'};
const chapters=new Intl.Collator(undefined,{numeric:true,sensitivity:'base'});

const chapterLabel=chapter=>/^[0-9]+$/.test(chapter.trim())?`Chapter ${chapter}`:chapter;

function discussionSheet(book,notes){
  return `<header class="reading-sheet-heading"><p>Reading discussion</p><h2>${escape(book.title)}</h2>
    ${book.author?`<p>${escape(book.author)}</p>`:''}</header>
    ${Object.entries(discussionKinds).map(([kind,label])=>{
      const entries=notes.filter(note=>note.kind===kind);
      return entries.length?`<section class="reading-sheet-section"><h3>${label}</h3><ol>
        ${entries.map(note=>`<li><p class="reading-sheet-reference">${escape(chapterLabel(note.chapter))}</p>
          <${kind==='quote'?'blockquote':'p'} class="reading-sheet-text">${escape(note.text)}</${kind==='quote'?'blockquote':'p'}></li>`).join('')}
      </ol></section>`:'';
    }).join('')}`;
}

export function installReadingComparison(root,noteKinds,getComparison){
  const dialog=document.createElement('dialog');
  dialog.id='reading-compare-dialog';
  dialog.setAttribute('aria-labelledby','reading-compare-title');
  dialog.innerHTML=`<header class="reading-discussion-header"><div><h2 id="reading-compare-title">Compare notes</h2>
      <p>Read chapter notes from two books by theme.</p></div><button type="button" data-compare-close aria-label="Close note comparison">×</button></header>
    <div class="reading-compare-filter">
      <label for="reading-theme-query">Theme or keyword</label>
      <input id="reading-theme-query" type="search" list="reading-compare-themes" maxlength="120" placeholder="Try identity or loyalty">
      <datalist id="reading-compare-themes"></datalist>
      <button type="button" data-compare-auto hidden>Find matching books</button>
    </div>
    <p id="reading-compare-status" role="status"></p>
    <div class="reading-compare-grid">
      ${['First book','Second book'].map((label,index)=>`<section class="reading-compare-book" aria-labelledby="reading-compare-label-${index}">
        <label id="reading-compare-label-${index}" for="reading-compare-book-${index}">${label}</label>
        <select id="reading-compare-book-${index}" data-compare-book="${index}"></select>
        <div class="reading-compare-passages" role="region" aria-label="${label} passages" tabindex="0"></div>
      </section>`).join('')}
    </div>`;
  root.append(dialog);
  const field=dialog.querySelector('#reading-theme-query');
  const themeList=dialog.querySelector('#reading-compare-themes');
  const status=dialog.querySelector('#reading-compare-status');
  const auto=dialog.querySelector('[data-compare-auto]');
  const selectors=[...dialog.querySelectorAll('[data-compare-book]')];
  const passages=[...dialog.querySelectorAll('.reading-compare-passages')];
  const cachedPassages=['',''],cachedChoices=['',''];
  let anchor,chosen=null,cachedThemes='';

  function render(){
    const {columns,themes}=getComparison(field.value);
    const matching=columns.filter(book=>book.matches.length);
    const order=[...matching,...columns.filter(book=>!book.matches.length&&book.visible),...columns.filter(book=>!book.visible)];
    const byId=new Map(columns.map(book=>[book.id,book]));
    const left=byId.get(chosen?.[0])||order.find(book=>book.id!==chosen?.[1]);
    const right=byId.get(chosen?.[1])||order.find(book=>book.id!==left?.id);
    const displayed=[left,right];
    auto.hidden=!chosen;

    const choices=themes.map(theme=>`<option value="${escape(theme)}"></option>`).join('');
    if(choices!==cachedThemes){themeList.innerHTML=choices;cachedThemes=choices;}
    const matches=displayed.reduce((count,book)=>count+(book?.matches.length||0),0);
    const summary=columns.length<2?'Add a second book to compare its notes.':
      matching.length===0?'No visible chapter notes match.':`${matches} ${matches===1?'match':'matches'} in the selected books`;
    if(status.textContent!==summary)status.textContent=summary;

    selectors.forEach((select,index)=>{
      const book=displayed[index],other=displayed[1-index];
      const options=`<option value="" disabled>Choose a book</option>${columns.map(item=>`<option value="${escape(item.id)}"
        ${item.id===other?.id?'disabled':''}>${escape([item.title,item.author].filter(Boolean).join(' · '))}</option>`).join('')}`;
      if(options!==cachedChoices[index]){select.innerHTML=options;cachedChoices[index]=options;}
      select.value=book?.id||'';
      select.disabled=!columns.length;
      const cards=book?.matches.length?`<ol>${book.matches.map(note=>`<li>
        <p class="reading-note-meta">${escape(chapterLabel(note.chapter))} · ${escape(noteKinds[note.kind])}</p>
        <${note.kind==='quote'?'blockquote':'p'} class="reading-compare-text">${escape(note.text)}</${note.kind==='quote'?'blockquote':'p'}>
        ${note.themes?.length?`<ul class="reading-theme-tags" aria-label="Themes">${note.themes.map(label=>`<li>${escape(label)}</li>`).join('')}</ul>`:''}
      </li>`).join('')}</ol>`:book?`<p>${book.visible?'No matches for this theme.':'No chapter notes are visible for this book.'}</p>`:
        '<p>Select a different book for this column.</p>';
      const cutoff=book?`<p class="reading-compare-cutoff">${book.cutoff?`Through chapter ${escape(book.cutoff)}`:'Spoiler cutoff off'}</p>`:'';
      const markup=cutoff+cards;
      if(markup!==cachedPassages[index]){passages[index].innerHTML=markup;passages[index].scrollTop=0;cachedPassages[index]=markup;}
    });
  }

  field.addEventListener('input',render);
  dialog.addEventListener('change',event=>{
    if(!event.target.matches('[data-compare-book]'))return;
    chosen=selectors.map(select=>select.value);
    render();
  });
  dialog.addEventListener('click',event=>{
    if(event.target===dialog||event.target.closest('[data-compare-close]'))dialog.close();
    if(event.target.closest('[data-compare-auto]')){chosen=null;render();field.focus();}
  });
  dialog.addEventListener('close',()=>anchor?.focus({preventScroll:true}));
  return {
    open(button){
      anchor=button;render();dialog.showModal();field.focus();
    },
    refresh(){if(dialog.open)render();}
  };
}

export function installReadingDiscussion(root,noteKinds){
  const dialog=document.createElement('dialog'), printout=document.createElement('article');
  dialog.id='reading-discussion-dialog';
  dialog.setAttribute('aria-labelledby','reading-discussion-title');
  printout.id='reading-discussion-print';
  printout.hidden=true;
  root.append(dialog);
  document.body.append(printout);
  let book,notes=[],trigger;
  function update(){
    const checked=[...dialog.querySelectorAll('[data-discussion-note]:checked')];
    const chosen=checked.map(input=>notes[Number(input.value)]);
    const all=dialog.querySelector('#reading-discussion-all');
    all.checked=chosen.length===notes.length&&notes.length>0;
    all.indeterminate=chosen.length>0&&chosen.length<notes.length;
    dialog.querySelector('#reading-discussion-count').textContent=`${chosen.length} of ${notes.length} selected`;
    dialog.querySelector('[data-discussion-print]').disabled=!chosen.length;
    const preview=dialog.querySelector('.reading-discussion-preview');
    preview.innerHTML=chosen.length?discussionSheet(book,chosen):'<p>Choose notes to preview your sheet.</p>';
  }
  dialog.addEventListener('change',event=>{
    if(event.target.id==='reading-discussion-all'){
      for(const input of dialog.querySelectorAll('[data-discussion-note]'))input.checked=event.target.checked;
    }
    update();
  });
  dialog.addEventListener('click',event=>{
    if(event.target.closest('[data-discussion-close]'))dialog.close();
    if(event.target.closest('[data-discussion-print]:not(:disabled)')){
      printout.innerHTML=dialog.querySelector('.reading-discussion-preview').innerHTML;
      printout.hidden=false;
      window.print();
    }
  });
  function clearPrintout(){printout.hidden=true;printout.replaceChildren();}
  window.addEventListener('afterprint',clearPrintout);
  dialog.addEventListener('close',()=>{
    clearPrintout();
    const anchor=trigger?.isConnected?trigger:root.querySelector('[data-reading-discussion]');
    anchor?.focus({preventScroll:true});
  });
  return {open(current,chapterNotes,anchor){
    book=current;
    notes=[...chapterNotes].sort((a,b)=>chapters.compare(a.chapter,b.chapter));
    trigger=anchor;
    dialog.innerHTML=`<header class="reading-discussion-header"><div><h2 id="reading-discussion-title">Discussion sheet</h2>
      <p>${escape(book.title)}</p></div><button type="button" data-discussion-close aria-label="Close discussion sheet">×</button></header>
      <div class="reading-discussion-content">
        <section aria-label="Choose chapter notes"><label class="reading-discussion-toggle"><input type="checkbox" id="reading-discussion-all" ${notes.length?'':'disabled'}> Select all</label>
        ${notes.length?`<ul>${notes.map((note,index)=>`<li><label><input type="checkbox" value="${index}" data-discussion-note>
          <span><strong>${noteKinds[note.kind]} · ${escape(chapterLabel(note.chapter))}</strong><span class="reading-discussion-note">${escape(note.text)}</span></span></label></li>`).join('')}</ul>`:
          '<p>Add a quote, question, or insight under Chapter notes to build a sheet.</p>'}</section>
        <section class="reading-discussion-preview" aria-label="Print preview"></section>
      </div>
      <footer class="reading-discussion-footer"><span id="reading-discussion-count" role="status"></span>
        <button type="button" data-discussion-print disabled>Print / Save PDF</button></footer>`;
    update();
    dialog.showModal();
  }};
}
