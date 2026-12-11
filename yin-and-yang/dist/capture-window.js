import {bindCaptureDraft,saveCapture} from './capture.js';

import {guardWindowClose} from './save-status.js';

const form = document.querySelector('form');
const text = document.querySelector('#thought');
const draft = bindCaptureDraft(text,localStorage);
guardWindowClose(draft.hasFailure);
window.addEventListener('pagehide',draft.save);
const status = document.querySelector('#capture-status');
const contextChoice=document.querySelector('#mini-context');
let context;
if (window.opener) {
  try{context=window.opener.yinYangCaptureContext?.();}catch{ /* Opened outside the Garden. */ }
  if(context){
    const label=document.querySelector('#mini-context-label');
    label.hidden=false;label.querySelector('span').textContent=`Remember ${context.title}${context.block?' and its calendar block':''}`;
  }
  const close = document.querySelector('#capture-close');
  close.hidden = false;
  document.querySelector('#capture-esc').hidden = false;
  function closeWindow(){if(draft.save())window.close();}
  close.onclick = closeWindow;
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeWindow();
  });
}
form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    if (!saveCapture(localStorage, text.value, contextChoice.checked?context:undefined)) { text.focus(); return; }
    draft.clear();
    status.textContent = 'Saved. Your note is waiting in Yin and Yang.';
    if (window.opener) window.close();
  } catch { draft.submitFailed(()=>form.requestSubmit()); }
});
text.addEventListener('keydown', event => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    form.requestSubmit();
  }
});
