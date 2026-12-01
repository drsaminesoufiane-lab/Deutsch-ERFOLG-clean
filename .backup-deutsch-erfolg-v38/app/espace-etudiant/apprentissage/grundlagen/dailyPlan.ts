export type PlanProgress = Record<string,{best:number;attempts:number;history:{score:number;date:string;mistakes?:number[]}[]}>
export type PlanModule = {id:string;series:{id:string;extra:boolean;questions:{i:number}[]}[];items:unknown[]}
export type PlanCard = {module_id:string;item_id:number;due_at:string|null;interval_days:number;favorite:boolean}
export function buildDailyPlan(modules:PlanModule[], progress:PlanProgress, cards:PlanCard[], now:number, goal=3){
 const today=new Date(now).toDateString(); const done=new Set<string>();const errors=new Set<string>();
 const candidates:{moduleId:string;seriesId:string;reason:'retry'|'next';best:number;order:number;questions:number}[]=[];
 const known=new Map(modules.map(m=>[m.id,m]));let order=0;
 for(const m of modules){for(const s of m.series){const k=m.id+':'+s.id;const r=progress[k];const history=r?.history||[];
  if(!s.extra&&history.some(h=>new Date(h.date).toDateString()===today))done.add(k);
  if(!s.extra&&r&&r.best<100)for(const i of history[0]?.mistakes||[])if(Number.isInteger(i)&&i>=0&&i<m.items.length)errors.add(m.id+':'+i);
  if(!s.extra&&(r?.best??0)<100&&!done.has(k))candidates.push({moduleId:m.id,seriesId:s.id,reason:r?.attempts?'retry':'next',best:r?.best??0,order,questions:s.questions.length});order++;
 }}
 const due=new Set<string>();for(const c of cards){const m=known.get(c.module_id);if(m&&Number.isInteger(c.item_id)&&c.item_id>=0&&c.item_id<m.items.length&&c.due_at&&Date.parse(c.due_at)<=now)due.add(c.module_id+':'+c.item_id)}
 const limit=Math.max(0,goal-done.size);candidates.sort((a,b)=>Number(b.reason==='retry')-Number(a.reason==='retry')||(a.reason==='retry'&&b.reason==='retry'?a.best-b.best:0)||a.order-b.order);
 const tasks=candidates.slice(0,limit);return {goal,done:done.size,due:due.size,mistakes:errors.size,tasks,remaining:candidates.length,allMastered:modules.every(m=>m.series.filter(s=>!s.extra).every(s=>progress[m.id+':'+s.id]?.best===100))};
}
