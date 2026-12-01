export function remainingSeconds(expires:string,now:number):number {const delta=Date.parse(expires)-now;return Number.isFinite(delta)?Math.max(0,Math.ceil(delta/1000)):0}
export function formatRemaining(seconds:number):string {const n=Math.max(0,Math.floor(seconds));return `${Math.floor(n/60).toString().padStart(2,'0')}:${(n%60).toString().padStart(2,'0')}`}
