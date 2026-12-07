export type VisiblePollingOptions={intervalMs:number;maxBackoffMs?:number}

export function nextArenaPollDelay(intervalMs:number,failures:number,maxBackoffMs=30000){
 const safeInterval=Math.max(250,Math.floor(intervalMs))
 const safeFailures=Math.max(0,Math.floor(failures))
 return Math.min(Math.max(safeInterval,maxBackoffMs),safeInterval*2**Math.min(safeFailures,10))
}

export function startVisiblePolling(run:()=>Promise<boolean>|boolean,{intervalMs,maxBackoffMs=30000}:VisiblePollingOptions){
 let active=true,running=false,failures=0,timer:number|undefined
 const schedule=(delay:number)=>{if(active)timer=window.setTimeout(()=>void tick(),delay)}
 const tick=async()=>{
  if(!active)return
  if(document.visibilityState==='hidden'){schedule(intervalMs);return}
  if(running){schedule(intervalMs);return}
  running=true;let ok=false
  try{ok=(await run())===true}catch{ok=false}
  running=false;if(!active)return
  failures=ok?0:Math.min(failures+1,10)
  schedule(ok?intervalMs:nextArenaPollDelay(intervalMs,failures,maxBackoffMs))
 }
 const visible=()=>{if(document.visibilityState!=='visible'||!active||running)return;if(timer!==undefined)window.clearTimeout(timer);schedule(0)}
 schedule(0);document.addEventListener('visibilitychange',visible);window.addEventListener('focus',visible)
 return()=>{active=false;if(timer!==undefined)window.clearTimeout(timer);document.removeEventListener('visibilitychange',visible);window.removeEventListener('focus',visible)}
}
