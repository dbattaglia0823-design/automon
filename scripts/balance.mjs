import {E} from "../engine.mjs";
// Deterministic full-expedition policies; synthetic behavior, not player telemetry.
export function simulateRun(seed,trainer,region,policy="balanced",maxBattles=30){
  const s=E.startExpedition(seed,trainer,region);let purchases=0,rerolls=0,firstUpgrade=null,champion=false,endlessWins=0;
  const organize=()=>{let owned=s.team.filter(Boolean).sort((a,b)=>E.creatures[b.id].stage-E.creatures[a.id].stage||E.creatures[b.id].attack-E.creatures[a.id].attack);s.team=[...E.arrangeTeam(owned.slice(0,6)),...owned.slice(6),...Array(6).fill(null)].slice(0,12)};
  for(let guard=0;guard<maxBattles*4+20&&s.history.length<maxBattles;guard++){
    if(s.phase==="victory"){champion=true;if(!E.endless(s))break;continue}
    if(s.phase==="chance"){E.chance(s,true);continue}
    if(s.phase==="defeat")break;
    if(s.phase==="encounter"){let eligible=[0,1,2].filter(i=>E.canEncounter(s,i));if(!eligible.length)break;E.encounter(s,eligible[0]);continue}
    if(s.phase!=="prep")break;
    let rolls=0;
    for(let n=0;n<25;n++){
      let owned=s.team.filter(Boolean).length,options=s.shop.flatMap((o,i)=>o&&E.canBuy(s,i)?[{o,i,p:o.kind==="unit"?E.purchasePreview(s,o.id):null}]:[]);
      const score=({o,p})=>o.kind==="unit"?(owned<6?18:0)+(p?.merges?35:0)+(E.ownedFamily(s,o.id).owned?12:0)+(policy==="evolution"?8*(p?.merges||0):0)+E.rarity.indexOf(E.creatures[o.id].rarity)*2:owned>=2?(policy==="relic"?22:8):0;
      options=options.filter(x=>score(x)>0&&(owned<6||x.p?.merges||x.o.kind!=="unit"||E.ownedFamily(s,x.o.id).owned));
      options.sort((a,b)=>score(b)-score(a)||a.o.price-b.o.price||a.i-b.i);
      if(options.length){let x=options[0];if(!E.buy(s,x.i))break;purchases++;if(x.p?.merges&&firstUpgrade===null)firstUpgrade=s.day;organize()}
      else if(rolls<3&&s.gold>=2*E.rerollCost&&E.reroll(s)){rolls++;rerolls++}else break;
    }
    organize();if(!s.team.slice(0,6).some(Boolean))break;
    if(!E.fight(s)||!E.settle(s))break;
    if(s.wins>=10)champion=true;
    if(s.mode==="Endless")endlessWins=s.wins-10;
    if(!E.valid(s))throw Error("Invalid simulated run "+seed);
  }
  return {seed,meanBattleSeconds:s.history.reduce((sum,b)=>sum+b.duration,0)/Math.max(1,s.history.length),packIds:[...s.packIds],trainer:E.trainers[trainer][0],region:E.regions[region][0],policy,champion,battles:s.history.length,wins:s.wins,endlessWins,firstUpgrade,purchases,rerolls,gold:s.gold,lives:s.lives};
}
export function summarize(rows){const groups={};for(let x of rows){let k=x.trainer+" / "+x.policy,g=groups[k]??={runs:0,champions:0,battles:0,wins:0,endlessWins:0};g.runs++;g.champions+=Number(x.champion);g.battles+=x.battles;g.wins+=x.wins;g.endlessWins+=x.endlessWins}return groups}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("balance.mjs")){let reps=Math.min(10,Math.max(1,Number(process.argv[2])||1)),limit=Math.min(100,Math.max(10,Number(process.argv[3])||30)),rows=[];for(let i=0;i<reps;i++)for(let trainer of E.trainerIds)for(let region=0;region<6;region++)for(let policy of ["balanced","evolution","relic"])rows.push(simulateRun("balance:"+i+":"+trainer+":"+region+":"+policy,trainer,region,policy,limit));console.log(JSON.stringify({reps,limit,runs:rows.length,groups:summarize(rows),rows},null,2))}
