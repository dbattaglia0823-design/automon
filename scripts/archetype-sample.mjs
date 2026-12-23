import {E} from "../engine.mjs";
const builds={
 carry:{families:[25,99,180,92,57,116],gear:[14,14,15,1]},
 poison:{families:[25,99,191,196,185,57],gear:[5,5,41,52]},
 thorns:{families:[135,19,180,57,59,215],gear:[7,7,33,44,11]},
 defense:{families:[25,170,180,57,59,162],gear:[0,13,44,44]},
 fast:{families:[25,99,82,176,215,57],gear:[3,3,42,55]},
};
function equivalentForm(f,rank=5){const forms=E.activeCreatures.filter(c=>c.family===f&&c.stage<4);return forms.sort((a,b)=>Math.abs(E.rarity.indexOf(a.rarity)-rank)-Math.abs(E.rarity.indexOf(b.rarity)-rank)||b.stage-a.stage)[0];}
function player(name,gear=true){let b=builds[name],ids=b.families.map(f=>equivalentForm(f,4).id),team=ids.map((id,i)=>({id,uid:i+1,attack:name==="carry"?(i===2?140:20):40,defense:20,hp:100,equip:-1,spent:0}));return {trainer:4,team,blessings:gear?Object.fromEntries(b.gear.map(id=>["equip:"+id,b.gear.filter(x=>x===id).length])):{}}}
function totals(result,type){let log=result.log.filter(e=>e.type===type&&e.from?.startsWith("0:")&&e.to?.startsWith("1:")&&!e.statusUntil);return log.reduce((n,e)=>n+e.n,0)}
const out={};
for(const gear of [false,true])for(const name of Object.keys(builds)){
 let wins=0,n=0,damage=0,hp=0,reflected=0,poison=0,heal=0,durations=0,capped=0;const p=player(name,gear);
 const opening=E.openingBudgetIndex(p);if(gear&&builds[name].gear.reduce((n,id)=>n+E.relicPrice(id),0)!==62)throw Error("Unequal relic cost");for(let region=0;region<6;region++)for(let seed=0;seed<10;seed++)for(let day of [13,14,15]){let s=E.startExpedition("archetype:"+seed,0,region);s.day=day;let enemy=E.expeditionOpponent(E.ai(s.seed+":enemy:"+day,day,region,"Classic"),s);const r=E.battle(p,enemy,s.seed+":battle:"+day+":"+region);wins+=Number(r.win);n++;damage+=Object.entries(r.stats).filter(([k])=>k.startsWith("0:")).reduce((n,[,s])=>n+s.damage,0);hp+=r.hp[0];reflected+=totals(r,"reflect");poison+=totals(r,"poison");heal+=Object.entries(r.stats).filter(([k])=>k.startsWith("0:")).reduce((n,[,s])=>n+s.heal,0);durations+=r.duration;capped+=+(r.duration>=60);}
 out[(gear?"geared":"bare")+":"+name]={wins,n,opening:Math.round(opening),damage:Math.round(damage/n),survivorsHp:Math.round(hp/n),reflected:Math.round(reflected/n),poison:Math.round(poison/n),heal:Math.round(heal/n),duration:+(durations/n).toFixed(1),capped,forms:p.team.map(u=>E.creatures[u.id].name)}
}
console.log(JSON.stringify(out,null,2));
