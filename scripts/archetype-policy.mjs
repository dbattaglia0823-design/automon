import {E} from "../engine.mjs";
// Deterministic full-expedition policies; synthetic behavior, not player telemetry.
const traits={poison:{poison:15,curse:9,shield:5,heal:4,regen:4},thorns:{reflect:15,shield:6,heal:7,regen:7},defense:{shield:13,heal:11,regen:11,cleanse:7,reflect:5},fast:{haste:11,crit:13,burst:6,chain:5,shield:4,regen:4}};
const relics={poison:[5,41,52,39,18],thorns:[7,33,44,13,0,36],defense:[0,13,44,11,36,45,6,54],fast:[3,42,55,37,9,10,14],carry:[14,15,53,49,1,2]};
const hybrid=process.argv.includes("--hybrid");
const trait=(policy,c)=>{const g=E.growthInfo(c);let base=traits[policy]?.[c.ability]||0;if(hybrid&&g&&g.target!=="self"&&traits[policy]){const preferred=["thorns","defense"].includes(policy)?["defense","hp"]:["attack","hp"];if(preferred.includes(g.stat))base+=13;}return base};
const isBuild=(policy,c)=>(traits[policy]?.[c.ability]||0)>=9;
const gearPref=(policy,id)=>(relics[policy]||[]).includes(id)?18:0;
export function simulateRun(seed,trainer,region,policy="balanced",maxBattles=30,options={}){
  const s=E.startExpedition(seed,trainer,region,"Classic",false,options);let purchases=0,rerolls=0,firstUpgrade=null,champion=false,endlessWins=0,relicPurchases=0,awakenings=0;
  // Test policies, not live rules: mono commits to the first opening offer; open
  // keeps all four packs eligible and favors roles it has not yet fielded.
  const openingElement=E.creatures[s.shop.find(o=>o?.kind==="unit").id].element,color=u=>E.creatures[u.id].element;
  const audit=[];
  const creaturesTraining=u=>E.creatures[u.id].ability==="train"&&E.growthInfo(E.creatures[u.id]).target!=="self";
  const organize=()=>{let owned=s.team.filter(Boolean).sort((a,b)=>(E.strategicUnitValue(b)+trait(policy,E.creatures[b.id])*3)-(E.strategicUnitValue(a)+trait(policy,E.creatures[a.id])*3));const field=owned.filter(u=>policy!=="mono"||color(u)===openingElement).slice(0,6);s.team=[...E.strategicFormation(field,trainer,2),...owned.filter(u=>!field.includes(u)),...Array(6).fill(null)].slice(0,12)};
  for(let guard=0;guard<maxBattles*4+20&&s.history.length<maxBattles;guard++){
    if(s.phase==="victory"){champion=true;if(!E.endless(s))break;continue}
    if(s.phase==="chance"){E.chance(s,true);continue}
    if(s.phase==="defeat")break;
    if(s.phase==="guardianReward"){const ids=E.guardianRewardChoices(s).sort((a,b)=>gearPref(policy,b)-gearPref(policy,a));if(!E.chooseGuardianReward(s,ids[0]))break;continue}
    if(s.phase==="milestone"){const choices=E.milestoneChoices(s);const choice=choices.find(b=>b.key===(["carry","poison","thorns","defense"].includes(policy)?"hp":policy==="relic"?"income":"attack"))||choices[0];if(!choice||!E.chooseMilestone(s,choice.id))break;continue}
    if(s.phase==="encounter"){let eligible=[0,1,2].filter(i=>E.canEncounter(s,i));if(!eligible.length)break;E.encounter(s,eligible[0]);continue}
    if(s.phase!=="prep")break;
    let rolls=0;
    for(let n=0;n<25;n++){
      let owned=s.team.filter(Boolean).length,options=s.shop.flatMap((o,i)=>o&&E.canBuy(s,i)?[{o,i,p:o.kind==="unit"?E.purchasePreview(s,o.id):null}]:[]);
      if(policy==="mono")options=options.filter(x=>x.o.kind==="unit"?E.creatures[x.o.id].element===openingElement:!(x.o.kind==="item"&&E.items[x.o.id][1]==="egg"));
      const newRole=c=>!s.team.some(u=>u&&E.creatures[u.id].role===c.role);
      const score=({o,p})=>o.kind==="unit"?(owned<6?18:0)+(policy==="open"&&owned<6&&newRole(E.creatures[o.id])?6:0)+(p?.merges?35:0)+(E.ownedFamily(s,o.id).owned?12:0)+(policy==="evolution"?8*(p?.merges||0):0)+E.rarity.indexOf(E.creatures[o.id].rarity)*2+(policy==="carry"&&E.growthInfo(E.creatures[o.id])&&E.growthInfo(E.creatures[o.id]).target!=="self"?18:0)+trait(policy,E.creatures[o.id]):owned>=2?(policy==="relic"?22:8)+(o.kind==="equip"?gearPref(policy,o.id):0):0;
      const oBuild=o=>o.kind==="unit"&&isBuild(policy,E.creatures[o.id]);
      options=options.filter(x=>score(x)>0&&(owned<6||x.p?.merges||x.o.kind!=="unit"||E.ownedFamily(s,x.o.id).owned||policy==="carry"&&E.growthInfo(E.creatures[x.o.id])&&s.team.filter(u=>u&&creaturesTraining(u)).length<2||owned<12&&(oBuild(x.o)&&s.team.filter(u=>u&&isBuild(policy,E.creatures[u.id])).length<3||hybrid&&x.o.kind==="unit"&&trait(policy,E.creatures[x.o.id])>=13&&E.growthInfo(E.creatures[x.o.id])&&s.team.filter(u=>u&&creaturesTraining(u)).length<2)));
      options.sort((a,b)=>score(b)-score(a)||a.o.price-b.o.price||a.i-b.i);
      if(options.length){let x=options[0];if(!E.buy(s,x.i))break;purchases++;if(x.o.kind==="equip")relicPurchases++;if(x.p?.merges&&firstUpgrade===null)firstUpgrade=s.day;organize()}
      else if(rolls<3&&s.gold>=2*E.rerollCost&&E.reroll(s)){rolls++;rerolls++}else break;
    }
    organize();if(!s.team.slice(0,6).some(Boolean))break;
    // Spend only after maintaining the active team. Targeted awakening and build relics are part of the real game economy.
    if(policy==="evolution"||policy==="relic"){const stock=E.specialMerchantStock(s);for(let i=0;i<stock.length;i++){const o=stock[i];if(s.gold<o.price+6||!E.canBuySpecial(s,i))continue;if(policy==="evolution"&&o.kind==="item"&&["sun","moon"].includes(E.items[o.id][1])){const eligible=E.specialStoneTargets(s,i).filter(t=>t.slot<6).sort((a,b)=>E.strategicUnitValue(s.team[b.slot])-E.strategicUnitValue(s.team[a.slot]));if(eligible.length&&E.buySpecial(s,i,eligible[0].slot)){awakenings++;purchases++;break}}else if(policy==="relic"&&o.kind==="equip"&&E.buySpecial(s,i)){relicPurchases++;purchases++;break}}}
    const pending=E.fight(s);if(!pending)break;
    if(options.audit){const {enemy,result}=pending;let matchedNormalWin=null;
      if(enemy.boss&&s.mode==="Classic"&&!s.challenge){const raw=E.ai(s.seed+":enemy:"+s.day,s.day,s.region,s.mode);
       const normal=E.expeditionOpponent?E.expeditionOpponent(raw,s):E.scaleOpponent(raw,s.region,E.expeditionPressure(s));
       matchedNormalWin=E.battle(s,normal,s.seed+":battle:"+s.day).win;
      }
      audit.push({day:s.day,mode:s.mode,win:result.win,boss:!!enemy.boss,matchedNormalWin});
    }
    if(!E.settle(s))break;
    if(s.phase==="victory"||s.mode==="Endless")champion=true;
    if(s.mode==="Endless")endlessWins=s.wins-E.winTarget(s);
    if(!E.valid(s))throw Error("Invalid simulated run "+seed);
  }
  const growth={attack:0,defense:0,hp:0,power:0,tempo:0};for(const b of s.history)for(const g of b.growth||[])growth[g.stat]+=g.amount;
  return {seed,growth,...(options.audit?{audit}:{}),buildUnits:s.team.slice(0,6).filter(u=>u&&isBuild(policy,E.creatures[u.id])).length,activeElements:new Set(s.team.slice(0,6).filter(Boolean).map(color)).size,timeLimitBattles:s.history.filter(b=>b.duration>=60).length,meanBattleSeconds:s.history.reduce((sum,b)=>sum+b.duration,0)/Math.max(1,s.history.length),packIds:[...s.packIds],trainer:E.trainers[trainer][0],region:E.regions[region][0],policy,trainerLevel:s.trainerLevel??1,champion,battles:s.history.length,wins:s.wins,endlessWins,firstUpgrade,purchases,relicPurchases,awakenings,rerolls,gold:s.gold,lives:s.lives};
}
export function summarize(rows){const groups={};for(const x of rows){for(const k of ["trainer: "+x.trainer,"trainer: "+x.trainer+" / "+x.policy,"trainer level: "+x.trainerLevel,"policy: "+x.policy,"region: "+x.region,...x.packIds.map(id=>"pack: "+id)]){const g=groups[k]??={runs:0,champions:0,battles:0,wins:0,endlessWins:0,timeLimitBattles:0,totalBattleSeconds:0,growth:{attack:0,defense:0,hp:0,power:0,tempo:0},purchases:0,relicPurchases:0,awakenings:0,rerolls:0};g.runs++;g.champions+=Number(x.champion);g.battles+=x.battles;g.wins+=x.wins;g.endlessWins+=x.endlessWins;g.timeLimitBattles+=x.timeLimitBattles;g.totalBattleSeconds+=x.meanBattleSeconds*x.battles;g.purchases+=x.purchases;g.relicPurchases+=x.relicPurchases;g.awakenings+=x.awakenings;g.rerolls+=x.rerolls;for(const stat of Object.keys(g.growth))g.growth[stat]+=x.growth[stat]}}return groups}
const chosen=[];for(let i=0;chosen.length<8&&i<1000;i++){let seed="archetype-policy:"+i,packs=E.drawPacks(seed),forms=E.runCreatures({packIds:packs}),abilities=new Set(forms.map(c=>c.ability));if(["poison","reflect","haste","heal","shield"].every(a=>abilities.has(a)))chosen.push(seed)}
let rows=[];for(const seed of chosen)for(let region=0;region<6;region++)for(const policy of ["carry","poison","thorns","defense","fast"]){rows.push(simulateRun(seed,0,region,policy,30));}
let result={};for(const x of rows){let g=result[x.policy]??={runs:0,battles:0,wins:0,champions:0,buildUnits:0,timeLimitBattles:0,gold:0,rerolls:0};g.runs++;g.battles+=x.battles;g.wins+=x.wins;g.champions+=Number(x.champion);g.buildUnits+=x.buildUnits;g.timeLimitBattles+=x.timeLimitBattles;g.gold+=x.gold;g.rerolls+=x.rerolls}console.log(JSON.stringify({hybrid,chosen,result},null,2));