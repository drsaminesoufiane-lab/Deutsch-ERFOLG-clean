import type {PlanModule,PlanProgress} from './dailyPlan'
export function buildPracticeRewards(modules:PlanModule[],progress:PlanProgress){
 const seen=new Set<string>(), mastery=new Set<string>();
 let successful=0,perfect=0,mastered=0,bonus=0;
 for(const m of modules){
  if(mastery.has(m.id))continue;mastery.add(m.id);
  let mainCount=0,mainPerfect=0;
  for(const s of m.series){
   const k=m.id+':'+s.id;if(seen.has(k))continue;seen.add(k);
   const best=progress[k]?.best;
   if(!s.extra)mainCount++;
   if(typeof best!=='number'||!Number.isFinite(best)||best<0||best>100)continue;
   if(best>=80){successful++;if(s.extra)bonus++;}
   if(best===100){perfect++;if(!s.extra)mainPerfect++;}
  }
  if(mainCount>0&&mainCount===mainPerfect)mastered++;
 }
 const xp=(successful-bonus)*3+bonus*5;
 const badges=[{id:'first',value:successful,target:1},{id:'ten',value:successful,target:10},{id:'fifty',value:successful,target:50},{id:'hundred',value:successful,target:100},{id:'perfect',value:perfect,target:10},{id:'chapter',value:mastered,target:1},{id:'fiveChapters',value:mastered,target:5},{id:'bonus',value:bonus,target:1}] as const;
 return {xp,successful,perfect,mastered,bonus,badges:badges.map(b=>({...b,unlocked:b.value>=b.target}))};
}
