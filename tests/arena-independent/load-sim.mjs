import assert from 'node:assert/strict'

// Synthetic in-memory architecture check only. No Supabase, Gemini, Vercel, or network calls.
const cohorts=[10,50,100,250,500,1000]
const rounds=5
const rows=[]
for (const players of cohorts) {
  const sessions=Array.from({length:players},(_,i)=>({id:`u${i}`,polls:0,answers:0}))
  const matches=new Map()
  const receipts=new Set()
  for(let round=0;round<rounds;round++){
    for(const session of sessions){session.polls+=2;session.answers+=1}
    for(let i=0;i<sessions.length;i+=2){
      const game=`r${round}-m${i/2}`
      matches.set(game,{players:[sessions[i].id,sessions[i+1]?.id].filter(Boolean),version:round})
      for(const user of matches.get(game).players){const key=`duel:${game}:${user}`;receipts.add(key);receipts.add(key)}
    }
  }
  const expectedGames=rounds*Math.ceil(players/2)
  const expectedReceipts=rounds*players
  assert.equal(matches.size,expectedGames)
  assert.equal(receipts.size,expectedReceipts,'idempotency key must collapse repeat delivery')
  assert.equal(sessions.reduce((n,s)=>n+s.polls,0),players*rounds*2)
  rows.push({players,games:matches.size,syntheticArenaPolls:players*rounds*2,repeatRewardAttempts:expectedReceipts*2,uniqueRewardReceipts:receipts.size,duplicateRewards:0})
}
console.log(JSON.stringify({type:'synthetic-model-only',rounds,results:rows,realSupabaseLoadTest:false,capacityClaimed:false},null,2))
