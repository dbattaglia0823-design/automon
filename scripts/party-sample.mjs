// Matched-seed synthetic diagnostic, intentionally not a matchmaking or balance guarantee.
import {simulateRun} from "./balance.mjs";
const n=Math.min(120,Math.max(1,Number(process.argv[2])||12));
for(const policy of ["mono","open","carry"]){
 const runs=Array.from({length:n},(_,i)=>simulateRun("party-study:"+i,0,i%6,policy,30));
 const avg=k=>+(runs.reduce((s,r)=>s+r[k],0)/n).toFixed(2);
 console.log(JSON.stringify({policy,seeds:n,champions:runs.filter(r=>r.champion).length,meanWins:avg("wins"),firstMergeDay:runs.filter(r=>r.firstUpgrade!==null).map(r=>r.firstUpgrade),meanFieldedElements:avg("activeElements"),battles:runs.reduce((s,r)=>s+r.battles,0),timeouts:runs.reduce((s,r)=>s+r.timeLimitBattles,0)}));
}
