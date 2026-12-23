import test from "node:test";
import assert from "node:assert/strict";
import {E} from "../engine.mjs";

const doctrineNames=["Toxic Growth","Ember Bastion","Frozen Sanctuary","Arcane Tide","Relay Engine","Astral Guard"];
const pairedEffects=[["toxichex","rapidrelay"],["thornwall","growthguard"],["bulwark","purity","thornwall"],["bulwark","quickcast","rapidrelay"],["rapidrelay","ironline"],["bulwark","quickcast"]];
const direct=new Set(["burst","crit","chain","multicast","burn","spread","poison","drain","summon","grow"]);
test("regional enemies fill all 6 slots at day 10+, retain curated elements and meaningful role pairings",()=>{
 let count=0;
 for(let region=0;region<6;region++)for(let day of [10,15,20,30])for(let i=0;i<12;i++){
  const a=E.ai("phase-"+i,day,region,"Classic"),units=a.team.filter(Boolean),forms=units.map(u=>E.creatures[u.id]);
  assert.equal(a.team.length,6);assert.equal(units.length,6);
  assert.equal(a.doctrine,doctrineNames[region]);
  assert.ok(forms.every(c=>E.regions[region][1].includes(c.element)&&E.activeCreature(c.id)));
  assert.ok(forms.filter(c=>direct.has(c.ability)&&c.ability!=="summon").length>=(region===2?1:2),region+" offensive coverage");
  assert.ok(forms.filter(c=>c.ability==="train").length<=1,region+" no all-trainer squad");
  assert.equal(new Set(units.map(u=>u.uid)).size,6);
  assert.ok(E.creatures[a.team[0].id].role==="tank");
  assert.ok(pairedEffects[region].some(id=>E.synergyIds(a).includes(id)),region+" "+E.synergyIds(a));
  if(region===1||region===4||region===5)assert.equal(E.creatures[a.team[1].id].role,"tank");
  if(region===2||region===3||region===5)assert.ok(a.team.slice(2).some(u=>E.creatures[u.id].ability==="heal"));
  for(const u of units)if(u.equip>=0){const c=E.creatures[u.id],scope=E.itemScope("equip",u.equip);
   assert.ok(scope==="All creatures"||scope===c.role||scope===c.element)}
  assert.deepEqual(a,E.ai("phase-"+i,day,region,"Classic"));count++;
 }
 assert.equal(count,288);
});
test("early stages ramp formation size and single-pack legacy restriction holds",()=>{
 for(let region=0;region<6;region++)for(let day of [1,2,3,4,6,8,10]){
  const a=E.ai("early-fill",day,region,"Classic");
  assert.equal(a.team.filter(Boolean).length,Math.min(6,2+Math.floor(day/2)));
  assert.ok(a.team[0]);
 }
 for(const p of E.creaturePacks){
  const a=E.ai("restricted",10,0,"Classic",[p.id]);
  assert.equal(a.team.filter(Boolean).length,6);
  assert.ok(a.team.filter(Boolean).every(u=>E.packCreature(a,u.id)));
 }
});
test("fight uses same independent doctrine regardless of player elements or investments",()=>{
 const a=E.startExpedition("enemy-independent",4,3),b=E.startExpedition("enemy-independent",4,3);
 a.day=b.day=11;
 a.team[0]=E.unit(a,E.runCreatures(a)[0].id);a.team[0].attack=100;
 b.team[0]=E.unit(b,E.runCreatures(b).at(-1).id);b.team[0].hp=100;
 const resultA=E.fight(a),resultB=E.fight(b);
 assert.deepEqual(resultA.enemy,resultB.enemy);
 assert.equal(resultA.enemy.team.filter(Boolean).length,6);
 assert.equal(resultA.enemy.doctrine,"Arcane Tide");
 assert.ok(E.valid(JSON.parse(JSON.stringify(a))));
 assert.ok(E.valid(JSON.parse(JSON.stringify(b))));
});

test("seed-selected flex slots vary tactical family and ability sets in each biome",()=>{
 for(let region=0;region<6;region++)for(let day of [10,20]){
  const families=new Set(),abilities=new Set();
  for(let i=0;i<7;i++){
   const e=E.ai("variety:"+i,day,region,"Classic"),forms=e.team.filter(Boolean).map(u=>E.creatures[u.id]);
   families.add(forms.map(c=>c.family).sort((a,b)=>a-b).join(","));
   abilities.add(forms.map(c=>c.ability).sort().join(","));
  }
  assert.ok(families.size>=2,region+" family variation");
  assert.ok(abilities.size>=2,region+" tactical variation");
 }
});

test("enemy drafting avoids triple tempo links while player synergy qualification stays unchanged",()=>{
 const tempo=new Set(["quickcast","dragon","astral","rapidrelay"]);
 for(let region=0;region<6;region++)for(let day of [10,20])for(let n=0;n<7;n++){
  const e=E.ai("variety:"+n,day,region,"Classic");
  assert.ok(E.synergyIds(e).filter(id=>tempo.has(id)).length<=2);
 }
 const by=(element,ability)=>E.activeCreatures.find(c=>c.stage===1&&c.element===element&&c.ability===ability).id;
 const s=E.start("player-tempo");s.team[0]=E.unit(s,by("Dragon","reflect"));s.team[2]=E.unit(s,by("Cosmic","haste"));s.team[4]=E.unit(s,by("Cosmic","multicast"));
 assert.ok(["quickcast","dragon","astral"].every(id=>E.synergyIds(s).includes(id)));
});
