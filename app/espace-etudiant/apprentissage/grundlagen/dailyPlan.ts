// DE_ADAPTIVE_V38
export type PlanProgress = Record<string,{best:number;attempts:number;history:{score:number;date:string;mistakes?:number[]}[]}>
export type PlanModule = {id:string;series:{id:string;extra:boolean;questions:{i:number}[]}[];items:unknown[]}
export type PlanCard = {module_id:string;item_id:number;due_at:string|null;interval_days:number;favorite:boolean}
export type WeakItem = {key:string;moduleId:string;itemId:number;frequency:number;affectedSeries:number;priority:number}
function recentHistory(record:PlanProgress[string]|undefined){
 return (record?.history||[]).filter(h=>Number.isFinite(h.score)&&Number.isFinite(Date.parse(h.date))).slice().sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
}
function mistakesFor(m:PlanModule,h:{mistakes?:number[]}|undefined){
 // Matching questions may contain several items. The server records valid item indices;
 // do not assume a mistake is necessarily the primary index of a question.
 return new Set((h?.mistakes||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<m.items.length));
}
export function rankWeakItems(modules:PlanModule[], progress:PlanProgress):WeakItem[]{
 const result=new Map<string,WeakItem>();
 for(const m of modules){if(m.id==='alphabet')continue;for(const s of m.series){if(s.extra)continue;
  const history=recentHistory(progress[m.id+':'+s.id]);
  const last=history[0];if(!last||last.score===100)continue;
  for(const i of mistakesFor(m,last)){
   const key=m.id+':'+i;
   const frequency=history.slice(0,5).filter(h=>mistakesFor(m,h).has(i)).length;
   const previous=result.get(key)||{key,moduleId:m.id,itemId:i,frequency:0,affectedSeries:0,priority:0};
   previous.frequency+=frequency;previous.affectedSeries++;previous.priority+=3+2*(frequency-1)+(100-last.score)/100;
   result.set(key,previous);
  }
 }}
 return [...result.values()].sort((a,b)=>b.priority-a.priority||b.frequency-a.frequency||a.key.localeCompare(b.key));
}
export function buildDailyPlan(modules:PlanModule[], progress:PlanProgress, cards:PlanCard[], now:number, goal=3){
 const today=new Date(now).toDateString();const done=new Set<string>();const weakItems=rankWeakItems(modules,progress);
 const candidates:{moduleId:string;seriesId:string;reason:'retry'|'next';best:number;lastScore:number|null;order:number;questions:number;priority:number;errors:number}[]=[];
 const known=new Map(modules.map(m=>[m.id,m]));let order=0,allMastered=true;
 for(const m of modules){for(const s of m.series){if(s.extra)continue;
  const k=m.id+':'+s.id,r=progress[k],history=recentHistory(r),last=history[0],lastScore=last?.score??(r?.attempts?r.best:null);
  const practiced=!!r?.attempts||history.length>0;
  const mastered=lastScore===100;
  if(!mastered)allMastered=false;
  if(history.some(h=>new Date(h.date).toDateString()===today))done.add(k);
  if(!mastered&&!done.has(k)){
   const errors=mistakesFor(m,last);let repeat=0;for(const h of history.slice(1,5)){for(const i of mistakesFor(m,h))if(errors.has(i))repeat++;}
   const deficit=100-(lastScore??0);
   candidates.push({moduleId:m.id,seriesId:s.id,reason:practiced?'retry':'next',best:r?.best??0,lastScore,order,questions:s.questions.length,priority:practiced?deficit+8*Math.min(repeat,12)+Math.min(errors.size,20):0,errors:errors.size});
  }order++;
 }}
 const due=new Set<string>();for(const c of cards){const m=known.get(c.module_id);if(m&&m.id!=='alphabet'&&Number.isInteger(c.item_id)&&c.item_id>=0&&c.item_id<m.items.length&&c.due_at&&Date.parse(c.due_at)<=now)due.add(c.module_id+':'+c.item_id)}
 const limit=Math.max(0,goal-done.size);candidates.sort((a,b)=>Number(b.reason==='retry')-Number(a.reason==='retry')||b.priority-a.priority||a.order-b.order);
 const tasks=candidates.slice(0,limit);return {goal,done:done.size,due:due.size,mistakes:weakItems.length,weakItems,tasks,remaining:candidates.length,allMastered};
}
