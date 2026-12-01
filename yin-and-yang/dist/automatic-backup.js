import {createBackup} from './backup.js';

export const BACKUP_INTERVAL=5*60*1000;
export function rotateAutomaticPoints(points,snapshot){
  return [{id:crypto.randomUUID(),snapshot},...points].slice(0,3);
}
function openDatabase(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('yin-and-yang.automatic-backups',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('snapshots');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>reject(new Error('Backup database is busy'));
  });
}
async function readPoints(){
  const db=await openDatabase();
  try{return await new Promise((resolve,reject)=>{
    const transaction=db.transaction('snapshots','readonly'),request=transaction.objectStore('snapshots').get('recent');
    transaction.oncomplete=()=>resolve(Array.isArray(request.result)?request.result:[]);
    transaction.onabort=()=>reject(transaction.error);
  });}finally{db.close();}
}
async function writePoint(snapshot){
  const db=await openDatabase();
  try{return await new Promise((resolve,reject)=>{
    const transaction=db.transaction('snapshots','readwrite'),store=transaction.objectStore('snapshots');
    const request=store.get('recent');let next;
    request.onsuccess=()=>{next=rotateAutomaticPoints(Array.isArray(request.result)?request.result:[],snapshot);store.put(next,'recent');};
    transaction.oncomplete=()=>resolve(next);
    transaction.onabort=()=>reject(transaction.error);
  });}finally{db.close();}
}
export function installAutomaticBackup({storage,getState,getCaptures}){
  const desktop=location.hostname==='yin-and-yang.local' ? window.chrome?.webview : undefined;
  let lastAttempt=0,lastData='',lastDiskData='',pendingDisk,writing=false,points=[],diskPoint;
  let localError='',diskWriteError='',diskStatusError='';
  let status={local:'Waiting for first automatic backup',disk:desktop?'Waiting for disk backup':'Disk backups are available in the Windows app'};
  const backupStatus=()=>({...status,localError,diskError:diskWriteError||diskStatusError,localPending:writing,diskPending:Boolean(pendingDisk)});
  function publish(){window.dispatchEvent(new CustomEvent('garden-backup-status',{detail:backupStatus()}));}
  const backupTime=at=>new Date(at).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
  const snapshot=native=>createBackup(getState(),storage,getCaptures(native));
  function refreshLocalPoints(initial=false){
    if(writing)return;
    const previous=points;
    readPoints().then(value=>{
      if(writing||points!==previous)return;
      if(!initial&&points[0]?.id===value[0]?.id&&points.length===value.length)return;
      points=value;
      lastData=points[0]?JSON.stringify(points[0].snapshot.data):'';
      status.local=points[0]?'Local backup · '+backupTime(points[0].snapshot.exportedAt):'No automatic backup saved yet';
      publish();
    }).catch(()=>{
      if(writing||points!==previous)return;
      localError||='Could not read the profile’s automatic backups.';
      publish();
    });
  }
  refreshLocalPoints(true);
  // The desktop also uses this on a normal window close, before disposing WebView2.
  window.gardenDesktopSnapshot=native=>JSON.stringify(snapshot(native));
  desktop?.addEventListener('message',event=>{
    const result=event.data;
    if(result?.type!=='backup-result')return;
    if(typeof result.profilePath==='string'&&result.profilePath)status.profilePath=result.profilePath;
    if(result.requestId){
      if(pendingDisk?.id!==result.requestId)return;
      clearTimeout(pendingDisk.timeout);
      if(!result.error&&Number.isFinite(Date.parse(result.at)))lastDiskData=pendingDisk.data;
      pendingDisk=undefined;
    }else if(pendingDisk)return;
    const saved=Number.isFinite(Date.parse(result.at));
    const problem=result.error||(!saved&&result.requestId?'The Windows app did not report a saved backup.':'');
    if(result.requestId)diskWriteError=problem;
    diskStatusError=!result.requestId?problem:'';
    if(saved){
      diskPoint={at:result.at,path:result.path};
      status.disk='Disk backup · '+backupTime(result.at);
    }else if(!problem){
      diskPoint=undefined;
      status.disk='No disk backup saved yet';
    }
    if(problem)status.disk=problem;
    publish();
  });
  function refreshDiskStatus(){
    if(!desktop||pendingDisk)return;
    try{desktop.postMessage({type:'backup-status'});}
    catch{diskStatusError='Could not check the Windows backup folder.';publish();}
  }
  refreshDiskStatus();
  function saveDisk(snapshot,data){
    const id=crypto.randomUUID();
    const timeout=setTimeout(()=>{
      if(pendingDisk?.id!==id)return;
      pendingDisk=undefined;
      diskWriteError='The Windows app did not confirm the backup.';publish();
    },20000);
    pendingDisk={id,data,timeout};
    try{desktop.postMessage({type:'backup',requestId:id,snapshot});}
    catch{
      clearTimeout(timeout);pendingDisk=undefined;
      diskWriteError='Could not send the backup to the Windows app.';
    }
  }
  async function run(force=false,copy){
    const local=copy!=='disk'&&!writing,disk=copy!=='local'&&desktop&&!pendingDisk;
    if(!local&&!disk||!force&&Date.now()-lastAttempt<BACKUP_INTERVAL)return;
    if(!copy)lastAttempt=Date.now();
    try {
      const value=structuredClone(snapshot()),data=JSON.stringify(value.data);
      // Native disk protection is independent of the browser backup quota.
      if(disk&&(force||diskWriteError||data!==lastDiskData))saveDisk(value,data);
      if(local&&(force||localError||data!==lastData)){
        writing=true;publish();
        try{
          points=await writePoint(value);lastData=data;localError='';
          status.local='Local backup · '+backupTime(value.exportedAt);
        }catch(error){
          localError=error?.name==='QuotaExceededError'?'The profile’s backup storage is full.':'Could not write the automatic backup in this profile.';
        }finally{writing=false;}
      }
    }catch{
      if(local)localError='Could not prepare the profile backup.';
      if(disk)diskWriteError='Could not prepare the Windows disk backup.';
    }finally{publish();}
  }
  setTimeout(()=>run(),10000);
  setInterval(()=>run(),60000);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)run();});
  return {points:()=>points,latestLocalPoint:()=>readPoints().then(([latest])=>latest).catch(()=>undefined),
    refresh:()=>{refreshLocalPoints();refreshDiskStatus();},
    diskPoint:()=>diskPoint,run:()=>run(true),retry:copy=>run(true,copy),status:backupStatus,
    openFolder:()=>desktop?.postMessage({type:'open-backups'}),desktop:Boolean(desktop)};
}
