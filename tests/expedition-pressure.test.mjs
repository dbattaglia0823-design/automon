import test from "node:test";
import assert from "node:assert/strict";
import {E} from "../engine.mjs";
test("standard expedition opening budgets are monotone, bounded, and independent of region and player power",()=>{
 for(let region=0;region<6;region++)for(let i=0;i<3;i++){
  let last=0;
  for(let day=1;day<=30;day++){const k="pace:"+i+":"+day,o={mode:"Classic",region,day};
   const raw=E.ai(k,day,region,"Classic"),enemy=E.expeditionOpponent(raw,o),power=E.openingBudgetIndex(enemy),target=E.expeditionBudget(day);
   assert.ok(Math.abs(power-target)<target*.05+7,[region,i,day,power,target].join("/"));assert.ok(power>last,[region,i,day,power,last].join("/"));last=power;
   assert.deepEqual(E.expeditionOpponent(raw,{...o,team:[{attack:100000}]}),enemy);
   if(day%5===0){const guardian=E.expeditionOpponent(E.bossTeam(k,day,region,"Classic"),o),bossPower=E.openingBudgetIndex(guardian);assert.ok(bossPower>power*1.07&&bossPower<power*1.25,[region,day,power,bossPower].join("/"))}
  }
 }
});
test("new forecasts do not recalculate a saved pending result or leak into player stats and special modes",()=>{
 const s=E.startExpedition("compatible");s.team[0]=E.unit(s,0);const z=E.openingStats(s,s.team[0],0);
 assert.deepEqual(E.openingStats({...s,enemyPace:{v:1,scale:7}},s.team[0],0),z);
 const before=E.fight(s),saved=JSON.parse(JSON.stringify(s)),log=JSON.stringify(saved.pending.result);assert.ok(E.valid(saved));E.migrate(saved);assert.equal(JSON.stringify(saved.pending.result),log);assert.equal(E.fight(saved),null);assert.ok(E.settle(saved));
 assert.ok(before.enemy.enemyPace);for(const other of [{mode:"Endless"},{mode:"Sandbox"},{mode:"Classic",challenge:"guardian"}]){const x={...s,...other,day:5};const foe=E.ai("alt",5,0,x.mode);assert.equal(E.expeditionOpponent(foe,x).enemyPace,undefined)}
});
