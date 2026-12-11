export function saveStatus(host){
  const row=document.createElement('div');
  row.className='save-status';
  row.innerHTML='<span role="status"></span><button type="button" hidden>Retry</button><button type="button" hidden>Copy draft</button>';
  host.prepend(row);
  const [retry,copy]=row.querySelectorAll('button');
  const status=row.querySelector('span');
  let currentText='';
  return {
    set(text='',{tone='',retrySave,copyDraft}={}){
      row.hidden=!text;
      row.dataset.tone=tone;
      currentText=text;
      if(status.textContent!==text)status.textContent=text;
      retry.hidden=!retrySave;retry.onclick=retrySave||null;
      copy.hidden=!copyDraft;
      copy.onclick=copyDraft?async()=>{
        const value=copyDraft(),message=currentText;
        try{
          await navigator.clipboard.writeText(value);
          if(currentText===message)status.textContent=message+' · Draft copied';
        }catch{
          if(currentText===message)status.textContent=message+' · Clipboard unavailable. Select and copy the text in the editor.';
        }
      }:null;
    }
  };
}

export function guardWindowClose(hasRisk){
  window.addEventListener('beforeunload',event=>{
    if(!hasRisk())return;
    event.preventDefault();
    event.returnValue='';
  });
}
