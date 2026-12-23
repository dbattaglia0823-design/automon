// Six biomes play the same packs, trainer and policy for each seed. Report regular
// vs guardian outcomes on the SAME player's board and day, not consecutive days.
import {simulateRun} from "./balance.mjs";
const n=Math.max(1,Math.min(48,Number(process.argv[2])||6)),league=process.argv[3]||"expedition-study";
const sum=(a,f)=>a.reduce((t,x)=>t+Number(f(x)||0),0);
for(let r=0;r<6;r++){if(process.argv[4]!==undefined&&r!==Number(process.argv[4]))continue;const rows=[];
 for(let i=0;i<n;i++)for(const trainer of [0,11])for(const policy of ["balanced","carry","evolution"]){
   rows.push(simulateRun(league+":"+i,trainer,r,policy,30,{audit:true}));
 }
 const per=rows.flatMap(x=>x.audit.filter(b=>b.mode==="Classic")),boss=per.filter(x=>x.boss),late=per.filter(x=>x.day>=10&&!x.boss);
 const rate=(a,f)=>+(100*sum(a,f)/Math.max(1,a.length)).toFixed(1);
 console.log(JSON.stringify({region:rows[0].region,runs:rows.length,champions:sum(rows,x=>x.champion),championByPolicy:Object.fromEntries(["balanced","carry","evolution"].map(p=>[p,sum(rows.filter(x=>x.policy===p),x=>x.champion)])),battles:per.length,latePlayerWinPct:rate(late,x=>x.win),bossSample:boss.length,bossPlayerWins:sum(boss,x=>x.win),sameBoardNormalWins:sum(boss,x=>x.matchedNormalWin),timeouts:sum(rows,x=>x.timeLimitBattles)}));
}
