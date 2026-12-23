import test from "node:test";
import assert from "node:assert/strict";
import {E} from "../engine.mjs";

test("standard Expedition guardian schedule and same-day regional escort roster",()=>{
 for(let region=0;region<6;region++){
  for(let day=1;day<=20;day++){
   assert.equal(E.bossFor(day,region,"Classic")?.id??null,day%5===0?E.bosses[region].id:null);
   assert.equal(E.bossFor(day,region,"Endless")?.id??null,day%5===0?E.bosses[region].id:null);
   assert.equal(E.bossFor(day,region,"Boss Rush").id,E.bosses[(region+day-1)%6].id);
   assert.equal(E.bossFor(day,region,"Sandbox"),null);
  }
  for(let day of [5,10,15,20]){
   const seed="guardian-reference:"+region+":"+day,normal=E.ai(seed,day,region,"Classic"),boss=E.bossTeam(seed,day,region,"Classic");
   assert.equal(boss.bossCurveVersion,"guardian-curve-v2");assert.equal(boss.boss,E.bosses[region].id);
   assert.equal(boss.team.filter(Boolean).length,normal.team.filter(Boolean).length);
   assert.ok(boss.team[1]);assert.equal(E.creatures[boss.team[1].id].family,E.creatures[E.bosses[region].creature].family);
   assert.ok(boss.team.every(u=>!u||E.activeCreature(u.id)&&["attack","defense","hp"].every(k=>Number.isFinite(u[k])&&u[k]>=0&&u[k]<=100000)));
   assert.deepEqual(E.bossTeam(seed,day,region,"Classic"),boss);
   assert.equal(E.bossTeam(seed,day,region,"Boss Rush").bossCurveVersion,undefined);
   assert.equal(E.bossTeam(seed,day,region,"Endless").bossCurveVersion,undefined);
  }
 }
});

test("standard guardian actual fight uses a bounded stronger same-day opening budget, not extra board scaling",()=>{
 for(let region=0;region<6;region++)for(let day of [5,10,15,20]){
  const s=E.startExpedition("guardian-pace:"+day,0,region);
  s.day=day;s.team[0]=E.unit(s,0);
  const sameDay=E.expeditionOpponent(E.ai(s.seed+":enemy:"+day,day,region,"Classic"),s);
  const pending=E.fight(s);
  assert.ok(pending);assert.ok(E.valid(s));
  const raw=E.openingBudgetIndex(sameDay),measured=E.openingBudgetIndex(pending.enemy);
  assert.ok(measured/raw>=1.08&&measured/raw<=1.23,`${region} day ${day}: ${measured/raw}`);
  assert.equal(pending.enemy.enemyPace.guardian,true);
  assert.equal(pending.result.boss,E.bosses[region].id);
 }
});

const tank=(id,hp=13000,attack=0)=>({id,hp,attack,defense:50,equip:-1});
test("standard signature warnings are deterministic, precede impacts and cancel on defeated boss",()=>{
 for(let region=0;region<6;region++){
  const enemy=E.bossTeam("signature",10,region,"Classic");
  enemy.team[1].hp+=10000;
  const player={trainer:4,team:[tank(6),tank(21),tank(24),tank(60)]};
  const r=E.battle(player,enemy,"guardian-"+region),pulse=E.bosses[region].mechanic;
  assert.ok(r.duration<=60);assert.deepEqual(r,E.battle(player,enemy,"guardian-"+region));
  const warnings=r.bossTelegraphs;
  assert.ok(warnings.length>0&&warnings.length<=17);
  const first=warnings.find(x=>x.mechanic===pulse);
  assert.equal(first.start,3.5);assert.equal(first.impact,5);assert.ok(first.resolved);
  assert.ok(r.log.some(x=>x.type==="boss: "+pulse&&x.t===first.impact));
  for(const v of warnings){assert.equal(v.impact-v.start,1.5);assert.ok(v.start>=0&&v.start<=r.duration);if(!v.resolved)assert.ok(v.cancelledAt>=v.start&&v.cancelledAt<=v.impact)}
  if(region===4)assert.deepEqual(warnings.filter(x=>x.mechanic===pulse).slice(0,4).map(x=>x.impact),[5,10,14,18]);
  if(region===2)assert.ok(r.final["1:1"].stats.armor-r.initial["1:1"].armor<=12);
  const old=E.bossTeam("signature",10,region,"Boss Rush");old.team[1].hp+=10000;
  const legacy=E.battle(player,old,"legacy-"+region);assert.equal(legacy.bossTelegraphs,undefined);
 }
});


test("Starfall's one-time Eclipse is telegraphed and cancelled pulses cannot fire",()=>{
 const generated=E.bossTeam("eclipse",10,5,"Classic"),enemy={...generated,trainer:4,blessings:{},team:[null,{id:E.bosses[5].creature,hp:2000,attack:40,defense:30,equip:-1},null,null,null,null]};
 const player={trainer:4,team:[{id:6,hp:3000,attack:120,defense:40,equip:-1},{id:3,hp:3000,attack:120,defense:40,equip:-1}]};
 const r=E.battle(player,enemy,"eclipse"),warning=r.bossTelegraphs.filter(x=>x.mechanic==="Eclipse");
 assert.equal(warning.length,1);assert.ok(warning[0].resolved);
 assert.equal(warning[0].impact-warning[0].start,1.5);
 assert.equal(r.log.filter(x=>x.type==="boss: Eclipse").length,1);
 assert.ok(r.log.some(x=>x.type==="boss: Eclipse"&&x.t===warning[0].impact));
 const cancelled=r.bossTelegraphs.find(x=>x.cancelledAt!==undefined&&x.cancelledAt<x.impact);
 assert.ok(cancelled);assert.equal(cancelled.resolved,undefined);
 assert.ok(!r.log.some(x=>x.type==="boss: "+cancelled.mechanic&&x.t===cancelled.impact));
});

test("enhanced guardians publish fixed readable target sets and their actual impact receipts",()=>{
 for(let region=0;region<6;region++){
  const enemy=E.bossTeam("targeted",10,region,"Classic");enemy.team[1].hp+=12000;
  const p={trainer:4,team:[tank(6),tank(21),tank(24),tank(60),tank(0,13000,20),tank(12,13000,5)]};
  const r=E.battle(p,enemy,"target-receipt-"+region),warnings=r.bossTelegraphs.filter(x=>x.resolved);
  assert.ok(warnings.length);
  for(const w of warnings){
   assert.ok(w.description&&w.counter&&Array.isArray(w.targets));assert.equal(new Set(w.targets).size,w.targets.length);
   assert.ok(w.targets.every(key=>/^[01]:[0-5]$/.test(key)));
   if(w.mechanic!=="Eclipse"){
    const impact=r.log.find(x=>x.t===w.impact&&x.type==="boss: "+w.mechanic);
    assert.deepEqual(impact.targets,w.targets);assert.equal(Boolean(impact.countered),Boolean(w.countered));
   }
   if(region===3&&w.mechanic!=="Eclipse"){assert.ok(w.poisonTargets.length<=2);assert.ok(w.targets.includes(w.silenceTarget));}
  }
 }
});

test("Inferno shield protection alters pulse burn, not normal or legacy targeting",()=>{
 const base=E.bossTeam("shield-pulse",10,1,"Classic"),enemy={...base,trainer:4,blessings:{},team:[null,{...tank(E.bosses[1].creature,10000,100),defense:100},null,null,null,null]};
 const p={trainer:4,team:[{...tank(6,3500,0),defense:2000}]};
 const shielded={...p,blessings:{"equip:11":1}};
 const pulse=(owner,foe)=>{const r=E.battle(owner,foe,"shield-pulse"),i=r.log.findIndex(e=>e.type==="boss: Inferno");assert.ok(i>=0);return r.log.slice(i+1).find(e=>e.t===r.log[i].t&&e.from==="1:1"&&e.to==="0:0"&&e.type==="burn")?.n};
 const unguarded=pulse(p,enemy),guarded=pulse(shielded,enemy);
 assert.ok(unguarded>0&&guarded>0&&guarded<unguarded,[unguarded,guarded].join("/"));
 const old={...enemy,bossCurveVersion:undefined};assert.equal(pulse(p,old),pulse(shielded,old));
});
