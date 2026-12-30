import test from "node:test";
import assert from "node:assert/strict";
import {E} from "../engine.mjs";
import {art,emblem,portrait,regionArt,bossArt,illustratedIds,illustratedTrainerIds,illustratedEquipmentIds,illustratedItemIds} from "../art.mjs";
test("content integrity and artwork",()=>{assert.equal(E.catalog.length,678);assert.equal(new Set(E.catalog.map(x=>x.id)).size,678);for(let c of E.catalog){assert.ok(E.ability[c.ability]);assert.ok(c.hp>0&&c.cd>0);assert.match(art(c),/<svg/)}for(let i=0;i<E.equipment.length;i++)assert.match(emblem(i),/<svg/);for(let i=0;i<20;i++)assert.match(portrait(i),/<svg/)});
test("shop atomicity, movement, gear and merges",()=>{let s=E.start("test");assert.ok(E.valid(s));let gold=s.gold;assert.ok(E.buy(s,0));assert.ok(s.gold<gold);assert.equal(E.buy(s,0),false);assert.ok(E.move(s,0,6));assert.ok(E.move(s,6,0));s.team[1]=E.unit(s,s.team[0].id);s.team[2]=E.unit(s,s.team[0].id);s.team[1].attack=5;assert.ok(E.merge(s,0));assert.equal(s.team[0].attack,5);s.inventory.push({kind:"equip",id:0});assert.ok(E.use(s,0,0));assert.equal(s.team[0].equip,0);s.inventory.push({kind:"item",id:3});assert.ok(E.use(s,0,0));assert.equal(E.creatures[s.team[0].id].stage,3);assert.ok(E.sell(s,0));assert.ok(s.inventory.some(x=>x.kind==="equip"))});
test("locks, rerolls and upgrades",()=>{let s=E.start("locks");s.shop[0].locked=true;let old=JSON.stringify(s.shop[0]);assert.ok(E.reroll(s));assert.equal(JSON.stringify(s.shop[0]),old);let before=JSON.stringify(s);assert.equal(E.upgrade(s),false);assert.equal(JSON.stringify(s),before);s.gold=0;assert.equal(E.reroll(s),false);assert.equal(E.buy(s,0),false)});
test("one-time settlement and recovery",()=>{let s=E.start("save");E.buy(s,0);assert.ok(E.fight(s));s=JSON.parse(JSON.stringify(s));assert.ok(E.valid(s));assert.ok(E.settle(s));assert.equal(E.settle(s),false);assert.equal(s.history.length,1)});
test("loss schedule, second chance, victory and endless",()=>{let s=E.start("outcome");s.day=5;s.lives=2;s.phase="result";s.pending={enemy:{focus:"heal"},result:{win:false,hp:[0,1],duration:1}};assert.ok(E.settle(s));assert.equal(s.phase,"chance");assert.ok(E.chance(s,true));assert.equal(s.lives,3);assert.ok(s.second);s.phase="result";s.wins=9;s.pending={enemy:{focus:"heal"},result:{win:true,hp:[1,0],duration:1}};assert.ok(E.settle(s));assert.equal(s.phase,"victory");assert.ok(E.endless(s));assert.equal(s.mode,"Endless")});
test("every run mode starts with valid state",()=>{for(let m of E.modes)assert.ok(E.valid(E.start("mode",0,0,m)))});
test("1000 bounded battles and repeatability",()=>{let playerWins=0,maxDuration=0;for(let i=0;i<1000;i++){let p=E.ai("p"+i,1+i%20,i%6),q=E.ai("q"+i,1+i%20,i%6),b=E.battle(p,q,i);assert.ok(Number.isFinite(b.hp[0]+b.hp[1]));assert.ok(b.duration<=60&&b.log.length<=2500);if(i<25)assert.deepEqual(b,E.battle(p,q,i));playerWins+=Number(b.win);maxDuration=Math.max(maxDuration,b.duration)}console.log(JSON.stringify({battles:1000,playerWins,maxDuration}))});

test("append-only creature IDs and branching awakenings",()=>{assert.equal(E.catalog.length,678);assert.equal(E.creatures[119].name,"Starwhale");assert.equal(E.catalog.filter(x=>x.stage===4).length,12);assert.equal(new Set(E.catalog.map(x=>x.element)).size,15);for(const c of E.catalog.filter(c=>c.stage===4)){let s=E.start("branch");s.team[0]=E.unit(s,c.family*3+2);s.inventory=[{kind:"item",id:c.branch==="sun"?10:11}];let prev=JSON.stringify(s);assert.equal(E.use(s,0,0),false);assert.equal(JSON.stringify(s),prev);s.day=6;s.team[0].attack=10;assert.ok(E.use(s,0,0));assert.equal(s.team[0].id,c.id);assert.equal(s.team[0].attack,10);assert.ok(E.valid(s));assert.equal(E.merge(s,0),false)}assert.ok([132,133,134,681,719].every(id=>!E.creatures[id]))});
test("all consumables and equipment have usable effects and valid results",()=>{assert.equal(E.items.length,30);assert.equal(E.equipment.length,57);for(let i=0;i<E.items.length;i++){let s=E.start("item"+i);s.day=6;s.lives=5;s.team[0]=E.unit(s,i===10||i===11?2:0);s.team[0].attack=10;s.inventory=[{kind:"item",id:i}];assert.ok(E.describeItem("item",i));assert.ok(E.use(s,0,0),"item "+i);assert.ok(E.valid(s));assert.ok(s.inventory.every(x=>x.kind!=="item"||x.id!==i))}for(let i=0;i<E.equipment.length;i++){let s=E.start("gear");s.team[0]=E.unit(s,0);s.inventory=[{kind:"equip",id:i}];assert.ok(E.describeItem("equip",i));assert.ok(E.use(s,0,0));assert.ok(E.valid(s));let b=E.battle(s,{team:[{id:3,attack:0,defense:0,hp:0,equip:-1}],trainer:0},i);assert.ok(Number.isFinite(b.hp[0]+b.hp[1]))}});
test("every encounter choice, repeatability and atomic rejection",()=>{let covered=new Set;for(let i=0;i<2000;i++){let s=E.start("enc"+i,0,i%6);s.phase="encounter";s.day=6;s.lives=5;s.gold=30;s.team[0]=E.unit(s,0);let e=E.encounterInfo(s);assert.equal(E.encounterInfo(JSON.parse(JSON.stringify(s)))[0],e[0]);for(let j=0;j<3;j++){let q=JSON.parse(JSON.stringify(s));assert.ok(E.canEncounter(q,j));assert.ok(E.encounter(q,j));assert.ok(E.valid(q));assert.equal(E.encounter(q,j),false);covered.add(e[0]+j)}if(covered.size===66)break}assert.equal(covered.size,66);for(let i=0;i<200;i++){let s=E.start("blocked"+i);s.phase="encounter";s.gold=0;s.lives=1;for(let j=0;j<3;j++)if(!E.canEncounter(s,j)){let before=JSON.stringify(s);assert.equal(E.encounter(s,j),false);assert.equal(JSON.stringify(s),before)}}});
test("status metadata, ward, doom and no infinite reflection",()=>{let run=(a,b,seed)=>E.battle({team:[{id:0,attack:0,defense:0,hp:200,equip:a}],trainer:0},{team:[{id:3,attack:0,defense:0,hp:200,equip:b}],trainer:0},seed);assert.equal(Object.keys(E.statusInfo).length,28);assert.ok(run(16,-1,"bleed").log.some(x=>x.type==="bleed"&&x.statusUntil>x.t));assert.ok(run(16,30,"ward").log.some(x=>x.clear==="ward"));assert.ok(run(28,-1,"doom").log.some(x=>x.type==="doom expired"));assert.ok(run(33,33,"reflect").log.length<2500)});

const makeUnit=(id,equip=-1,hp=0,attack=0)=>({id,equip,hp,attack,defense:0});
test("all regional boss pulses, schedule, deterministic replay and one-time rewards",()=>{assert.equal(E.bosses.length,6);assert.equal(E.bossFor(1,0,"Classic"),null);assert.equal(E.bossFor(5,0,"Classic").id,"root");assert.equal(E.bossFor(1,0,"Boss Rush").id,"root");assert.equal(E.bossFor(6,0,"Boss Rush").id,"star");assert.equal(E.bossFor(5,0,"Sandbox"),null);for(let i=0;i<6;i++){let e=E.bossTeam("boss",10,i,"Classic");e.team[1].hp+=1000;let p={team:[makeUnit(6,-1,2500),makeUnit(21,-1,2500),makeUnit(24,-1,2500)],trainer:8};let b=E.battle(p,e,"boss"+i);assert.equal(b.boss,E.bosses[i].id);assert.ok(b.log.some(x=>x.type==="boss: "+E.bosses[i].mechanic));assert.deepEqual(b,E.battle(p,e,"boss"+i));assert.ok(b.initial["1:1"].hp>1000)}let s=E.start("boss reward");s.day=5;s.team[0]=E.unit(s,2);s.team[0].attack=2000;s.team[0].hp=5000;let p=E.fight(s);assert.ok(p.result.win);assert.equal(p.result.boss,"root");let n=E.auraEntries(s).length;assert.ok(E.settle(s));assert.equal(s.phase,"guardianReward");assert.equal(E.auraEntries(s).length,n);assert.ok(E.chooseGuardianReward(s,E.guardianRewardChoices(s)[0]));assert.equal(E.auraEntries(s).length,n+1);assert.equal(s.inventory.length,0);assert.equal(E.settle(s),false);assert.equal(s.history[0].boss,"root")});
test("each synergy rule qualifies and activates in a real deterministic battle",()=>{let u=makeUnit;const cases={wildfire:[0,[0,15]],toxichex:[0,[27,90]],bloodhunt:[0,[0,93]],bulwark:[0,[18,12]],thornwall:[0,[3,18]],renewal:[0,[24,12]],stormnet:[0,[15,21]],quickcast:[0,[42,117]],gravepact:[0,[33,96]],afterlife:[2,[96,0]],ironline:[0,[3,18]],rearward:[0,[18,null,12]],flank:[0,[18,null,null,null,0,36]],furnace:[0,[u(0,4)]],venom:[0,[u(27,5)]],sundering:[0,[u(36,16)]],shockwave:[0,[u(15,17)]],purity:[0,[60,12]],rime:[0,[54,81]],mirror:[0,[u(18,7)]],colossus:[0,[u(108,2)]],laststand:[9,[18,0]],dragon:[0,[108,42]],astral:[0,[117,15]],machina:[5,[u(72,12)]],warden:[8,[12]],hunter:[0,[90,0]],dusk:[0,[u(0,8)]],common:[0,[0,3,6]],apex:[0,[120,121]],sanctuary:[0,[60,18]],growthguard:[0,[108,18]],rapidrelay:[0,[42,15]],escort:[0,[3,null,12]]};assert.equal(E.synergies.length,34);assert.equal(Object.keys(cases).length,34);assert.equal(E.synergyIds({team:[],trainer:0}).length,0);for(let [id,[trainer,ids]] of Object.entries(cases)){let team=ids.map(x=>x==null?null:typeof x==="number"?u(x,-1,80):{...x,hp:80}),p={team,trainer},q={team:[u(3,-1,150),u(0,-1,150),null,null,u(12,-1,150),u(36,-1,150)],trainer:0};if(id==="bloodhunt"){p.team[0].hp=1000;p.team[1].hp=1000;p.team[0].equip=9;q.team[0].attack=25;q.team[1].attack=25;}if(id==="afterlife"){p.team[0].hp=400;p.team[1].hp=0;q.team=[u(3,-1,150),u(0,-1,150,50)]}if(id==="dusk"){q.team=[u(0)];p.team[0].attack=80}if(id==="toxichex"){q.team=[u(3,-1,600)];p.team.forEach(x=>x.hp=100)}assert.ok(E.synergyIds(p).includes(id),id+" eligibility");let b=E.battle(p,q,id+"0");assert.ok(b.synergies[0].includes(id),id+" activation");assert.deepEqual(b,E.battle(p,q,id+"0"))}});
test("all artwork outputs distinct; regional and boss assets available",()=>{assert.equal(new Set(E.catalog.map(x=>art(x))).size,E.catalog.length);assert.equal(new Set(E.bosses.map(x=>bossArt(x.id))).size,6);assert.equal(new Set(E.regions.map((_,i)=>regionArt(i))).size,6);for(let i=0;i<6;i++)assert.match(regionArt(i),/<svg/);for(let b of E.bosses)assert.ok(bossArt(b.id).includes('data-illustrated-boss="'+b.id+'"'))});
test("mixed opponents and synergy combat remain bounded",()=>{for(let i=0;i<1000;i++){let p=E.ai("p"+i,1+i%20,i%6),q=i%5===0?E.bossTeam("q"+i,5+i%20,i%6,"Boss Rush"):E.ai("q"+i,1+i%20,i%6),b=E.battle(p,q,i);assert.ok(Number.isFinite(b.hp[0]+b.hp[1])&&b.duration<=60&&b.log.length<=2500);if(i<50)assert.deepEqual(b,E.battle(p,q,i));for(let side of [0,1])assert.ok(b.synergies[side].every(id=>b.qualified[side].includes(id)))}});

test("automatic purchase previews, full-board evolution, chain evolution and Evolutionist",()=>{let s=E.start("auto");s.gold=100;s.team[0]=E.unit(s,0);s.team[6]=E.unit(s,0);s.team[1]=E.unit(s,1);for(let i=2;i<12;i++)if(!s.team[i])s.team[i]=E.unit(s,3+i*3);s.team[6].attack=5;s.shop[0]={kind:"unit",id:0,price:3};assert.equal(E.purchasePreview(s,0).stage,3);assert.ok(E.canBuy(s,0));assert.ok(E.buy(s,0));assert.equal(s.team[0].id,2);assert.equal(s.team[0].attack,5);assert.equal(s.team[6],null);assert.equal(s.team[1],null);assert.equal(s.inventory.length,0);let q=E.start("evo",7);q.team[7]=E.unit(q,0);q.team[8]=E.unit(q,0);q.shop[0]={kind:"unit",id:0,price:3};assert.equal(E.purchasePreview(q,0).stage,2);assert.ok(E.buy(q,0));assert.equal(q.team[7].id,1)});
test("automatic scoped and global bonuses apply to new recruits and battle stats",()=>{let s=E.start("auras",0);s.gold=100;s.shop[0]={kind:"item",id:0,price:3};s.shop[1]={kind:"equip",id:4,price:5};assert.ok(E.buy(s,0));assert.ok(E.buy(s,1));assert.equal(s.inventory.length,0);let fire=E.unit(s,0),water=E.unit(s,E.catalog.find(c=>c.element==="Water"&&c.stage===1).id);assert.equal(E.effectValue(s,fire,"attack"),3);assert.equal(E.effectValue(s,water,"attack"),3);assert.equal(E.effectValue(s,fire,"burn"),10);assert.equal(E.effectValue(s,water,"burn"),0);s.team[0]=fire;s.team[1]=water;let b=E.battle(s,{team:[makeUnit(3,-1,100)],trainer:0},"auto");assert.equal(b.initial["0:0"].attack,E.creatures[0].attack+3+(b.qualified[0].includes("common")?3:0));assert.ok(E.valid(s));let q=JSON.parse(JSON.stringify(s));assert.deepEqual(b,E.battle(q,{team:[makeUnit(3,-1,100)],trainer:0},"auto"))});
test("every automatic purchase applies or rejects without mutation; old pack migration is idempotent",()=>{for(let kind of ["item","equip"]){let arr=kind==="item"?E.items:E.equipment;for(let i=0;i<arr.length;i++){let s=E.start("auto"+i);s.day=6;s.lives=5;s.gold=100;s.team[0]=E.unit(s,i===10||i===11?2:0);s.team[0].attack=10;s.shop[0]={kind,id:i,price:3};if(kind==="item"&&[10,11].includes(i)){const before=JSON.stringify(s);assert.equal(E.buy(s,0),false);assert.equal(JSON.stringify(s),before);s.day=7;assert.ok(E.buySpecial(s,i-10,0));assert.ok(E.valid(s));continue}assert.ok(E.canBuy(s,0),kind+i);assert.ok(E.buy(s,0));assert.equal(s.inventory.length,0);assert.ok(E.valid(s));assert.ok(E.describeItem(kind,i));let before=JSON.stringify(s);assert.equal(E.buy(s,0),false);assert.equal(JSON.stringify(s),before)}}let s=E.start("migration");delete s.blessings;s.inventory=[{kind:"equip",id:0},{kind:"item",id:0},{kind:"item",id:15}];assert.ok(E.valid(s));assert.ok(E.migrate(s));assert.equal(s.inventory.length,0);assert.equal(E.auraEntries(s).length,2);let before=JSON.stringify(s);assert.equal(E.migrate(s),false);assert.equal(JSON.stringify(s),before);s.shop[0]={kind:"item",id:15,price:3};before=JSON.stringify(s);assert.equal(E.buy(s,0),false);assert.equal(JSON.stringify(s),before)});

// Construct an archived Draft fixture without exposing Draft as a new-run choice.
// Construct an archived save without exposing a new Sandbox entry point.
function legacySandbox(seed,trainer=0,region=0){const s=E.start(seed,trainer,region);s.mode="Sandbox";s.gold=199998;s.trainerLevel=1;return s}
function legacyDraft(seed,trainer=0,region=0,packIds){const s=E.start(seed,trainer,region,"Classic",packIds);s.mode="Draft";s.free=0;s.draft=0;E.refresh(s,true);return s}
test("automatic shop tiers, rarity pricing, weighted stock and frozen offers",()=>{let s=E.start("economy");assert.equal(E.shopTier(s),0);assert.equal(E.nextTierDay(s),3);let ranks=new Set;for(let [day,tier] of [[1,0],[2,0],[3,1],[5,2],[7,3],[9,4],[11,5],[13,6],[15,7]]){s.day=day;for(let i=0;i<60;i++){E.refresh(s,true);assert.equal(s.shopLevel,tier);for(let o of s.shop.filter(o=>o.kind==="unit")){let rank=E.rarity.indexOf(E.creatures[o.id].rarity);assert.ok(rank<=tier+1);assert.equal(o.price,E.creaturePrice(o.id));ranks.add(rank)}}}assert.equal(ranks.size,5);let prices=E.rarity.slice(0,5).map(r=>E.creaturePrice(E.catalog.find(c=>c.stage===1&&c.rarity===r).id));assert.deepEqual(prices,[6,8,12,16,20]);let d=legacyDraft("draft");d.day=10;E.refresh(d);assert.ok(d.shop.every(o=>o.price===0));s=E.start("frozen",2);s.day=2;s.frozen=true;let offers=JSON.stringify(s.shop);s.phase="result";s.pending={enemy:{focus:"test"},result:{win:true,hp:[1,0],duration:1}};assert.ok(E.settle(s));assert.equal(s.day,3);assert.equal(s.shopLevel,1);assert.equal(JSON.stringify(s.shop),offers);assert.equal(E.nextTierDay(s),5)});
test("increasing income, bonuses, one-time settlement and legacy economy migration",()=>{assert.deepEqual([1,2,4,7,10,17,20].map(E.baseIncome),[16,20,28,40,52,80,80]);let s=E.start("income",0);s.gold=20;s.team[0]=E.unit(s,0);assert.ok(E.grant(s,"item",23));assert.ok(E.grant(s,"item",23));assert.ok(E.grant(s,"item",23));assert.equal(E.grant(s,"item",23),false);let n=E.incomeBreakdown(s,true);assert.deepEqual(n,{base:16,interest:4,victory:6,trainer:3,relics:0,fortune:12,total:41});s.phase="result";s.pending={enemy:{focus:"test"},result:{win:true,hp:[1,0],duration:1}};assert.ok(E.settle(s));assert.equal(s.gold,61);assert.equal(E.settle(s),false);let old=E.start("old",2);old.day=7;old.shopLevel=0;delete old.economyVersion;old.shop[0].price=1;old.shop[0].locked=true;assert.ok(E.migrate(old));assert.equal(old.shopLevel,3);assert.equal(old.shop[0].price,E.creaturePrice(old.shop[0].id));assert.ok(old.shop[0].locked);assert.equal(E.migrate(old),false);assert.ok(E.valid(old));let paid=E.start("paid");paid.shopLevel=3;delete paid.economyVersion;E.migrate(paid);assert.equal(paid.shopLevel,3)});

test("completed families disappear immediately, including locked offers, and return after selling",()=>{let s=E.start("completed",7);s.gold=100;s.team[0]=E.unit(s,1);s.team[6]=E.unit(s,0);s.team[7]=E.unit(s,0);s.shop[0]={kind:"unit",id:0,price:3,locked:false};s.shop[1]={kind:"unit",id:0,price:3,locked:true};let unrelated={kind:"unit",id:3,price:3,locked:true};s.shop[2]=unrelated;assert.ok(E.buy(s,0));assert.equal(s.team[0].id,2);assert.equal(s.team[6],null);assert.equal(E.recruitEligible(s,0),false);assert.ok(s.shop.every(o=>o?.kind!=="unit"||E.creatures[o.id].family!==0));assert.equal(s.shop[2],unrelated);let q=JSON.parse(JSON.stringify(s));q.shop[0]={kind:"unit",id:0,price:3,locked:true};let before=JSON.stringify(q);assert.equal(E.buy(q,0),false);assert.equal(JSON.stringify(q),before);assert.ok(E.migrate(q));assert.ok(q.shop.every(o=>o?.kind!=="unit"||E.creatures[o.id].family!==0));for(let i=0;i<60;i++){E.refresh(s);assert.ok(s.shop.every(o=>o?.kind!=="unit"||E.creatures[o.id].family!==0))}s.team[6]=E.unit(s,120);assert.ok(E.sell(s,0));assert.equal(E.recruitEligible(s,0),false);assert.ok(E.sell(s,6));assert.equal(E.recruitEligible(s,0),true);let seen=false;for(let i=0;i<1000&&!seen;i++){E.refresh(s,true);seen||=s.shop.some(o=>o?.kind==="unit"&&o.id===0)}assert.ok(seen,"sold family must return to the expanded shop pool")});
test("five recruits and one rotating item, legacy layout, and empty eligible pool",()=>{let s=E.start("five");let kinds=new Set;for(let i=0;i<100;i++){E.refresh(s,true);assert.equal(s.shop.filter(o=>o?.kind==="unit").length,5);assert.ok(["item","equip"].includes(s.shop[5].kind));kinds.add(s.shop[5].kind)}assert.equal(kinds.size,2);let d=legacyDraft("draft");assert.equal(d.shop.filter(o=>o?.kind==="unit"&&o.price===0).length,6);let old=E.start("old-layout");delete old.shopLayout;old.shop[4]={kind:"item",id:0,price:3,locked:true};old.shop[5]={kind:"equip",id:0,price:5,locked:false};assert.ok(E.migrate(old));assert.equal(old.shop[4].kind,"unit");assert.deepEqual(old.shop[5],{kind:"item",id:0,price:3,locked:true});assert.equal(E.migrate(old),false);let tiny=E.start("empty");let eligible=E.activeCreatures.filter(c=>c.stage===1&&E.rarity.indexOf(c.rarity)<=1);tiny.team=eligible.map(c=>({id:c.id+2}));E.refresh(tiny,true);assert.ok(tiny.shop.slice(0,5).every(o=>o===null));assert.ok(tiny.shop[5]);});

test("quantified abilities cover every form and share combat cast values",()=>{let keys=new Set;for(let c of E.catalog){let desc=E.describeAbility(c.id);assert.ok(desc.length>=12&&desc.length<=120,c.name);assert.ok(!/NaN|undefined|Infinity/.test(desc),c.name);keys.add(c.ability);if(c.ability!=="cleanse")assert.match(desc,/\d/)}assert.equal(keys.size,Object.keys(E.ability).length);assert.match(E.describeAbility(0),/8\/s/);assert.match(E.describeAbility(1),new RegExp(E.abilityValues(E.creatures[1],E.creatures[1].attack,4).amount+"/s"));assert.match(E.describeAbility(2),new RegExp(E.abilityValues(E.creatures[2],E.creatures[2].attack,4).amount+"/s"));let p=E.start("ability",13),c=E.catalog.find(c=>c.ability==="poison"&&c.stage===1);p.team[0]=E.unit(p,c.id);p.team[0].hp=500;let v=E.abilityValues(c,c.attack,13);assert.equal(v.amount,Math.round((6+4*E.rarity.indexOf(c.rarity))*1.5));assert.match(E.describeAbility(c.id,p.team[0],p),new RegExp(v.amount+"/s"));let q={team:[makeUnit(3,-1,1000)],trainer:0};let b=E.battle(p,q,"ability");assert.ok(b.log.some(x=>x.from==="0:0"&&x.type==="poison"&&x.n===v.amount&&x.statusUntil===E.battleStatusEnd));let burst=E.catalog.find(c=>c.ability==="burst");let unit=makeUnit(burst.id,-1,0,10);let value=E.abilityValues(burst,burst.attack+10,10).amount;assert.match(E.describeAbility(burst.id,unit,{trainer:10}),new RegExp(String(Math.round(value)).replace(".","\\.")+" damage"))});

test("whole-number shared stats and battle snapshots",()=>{for(let i=0;i<100;i++){let p=E.ai("stats"+i,1+i%20,i%6),q=E.ai("q"+i,1+i%20,i%6),b=E.battle(p,q,i);for(let [side,o] of [p,q].entries())for(let [slot,u] of o.team.entries()){if(!u)continue;let st=E.creatureStats(o,u,slot),init=b.initial[side+":"+slot];assert.deepEqual(st,{attack:init.attack,armor:init.armor,health:init.health,maxHealth:init.maxHealth,shield:init.shield,attackInterval:init.attackInterval,cooldown:init.cooldown});assert.ok(Object.values(st).every(Number.isInteger))}for(let ev of b.log){assert.ok(ev.hp===null||Number.isInteger(ev.hp));if(ev.stats)assert.ok(Object.values(ev.stats).every(Number.isInteger));if(ev.changes)assert.ok(ev.changes.every(c=>Number.isInteger(c.delta)&&c.delta!==0))}}let p=E.start("buff",17);p.team[0]=E.unit(p,0);let old=E.creatureStats(p,p.team[0],0);assert.ok(E.grant(p,"equip",1));let now=E.creatureStats(p,p.team[0],0);assert.ok(E.statChanges(old,now).some(x=>x.key==="attack"&&x.delta>0));assert.equal(E.formatDuration(1.5),"1.5s");assert.equal(E.formatDuration(5),"5s");});
test("growth generates actual attack change events; whole-number descriptions",()=>{let c=E.catalog.find(c=>c.ability==="grow"),p={team:[makeUnit(c.id,-1,1000)],trainer:0},q={team:[makeUnit(3,-1,4000)],trainer:0};let b=E.battle(p,q,"growth");assert.ok(b.log.some(x=>x.type==="stat"&&x.to==="0:0"&&x.changes.some(c=>c.key==="attack"&&c.delta>0)));for(let c of E.catalog)assert.ok(!/\d+\.\d+/.test(E.describeAbility(c.id).replace(/\b\d+(?:\.\d+)?s\b/g,"")),c.name);});

test("all item descriptions use whole-number stat units",()=>{for(let kind of ["item","equip"]){let list=kind==="equip"?E.equipment:E.items;for(let i=0;i<list.length;i++)assert.ok(!/\d+\.\d+/.test(E.describeItem(kind,i).replace(/\b\d+(?:\.\d+)?s\b/g,"")),list[i][0])}let p=E.start("scope");p.team[0]=E.unit(p,0);let water=E.catalog.find(c=>c.element==="Water"&&c.stage===1);p.team[1]=E.unit(p,water.id);let a=E.preparationStats(p,p.team[0],0),w=E.preparationStats(p,p.team[1],1);assert.ok(E.grant(p,"equip",4));assert.equal(E.preparationStats(p,p.team[0],0).burn-a.burn,10);assert.equal(E.preparationStats(p,p.team[1],1).burn,w.burn)});

test("all regions have equal stat scaling, regional opponents and independent player packs",()=>{let q=E.ai("same",5,0),before=JSON.stringify(q),base=E.scaleOpponent(q,0),seed="same-player-shop",packs=E.drawPacks(seed),shop=E.start(seed,0,0,"Classic",packs).shop;for(let region=0;region<6;region++){assert.deepEqual(E.scaleOpponent(q,region),base);assert.deepEqual(E.scaleOpponent(q,region,180),E.scaleOpponent(q,0,180));const run=E.start(seed,0,region,"Classic",packs);assert.deepEqual(run.shop,shop);run.team[0]=E.unit(run,0);const opponent=E.fight(run).enemy;assert.equal(opponent.difficulty,undefined);assert.deepEqual(opponent.packIds,E.regionalEnemyPacks(region));assert.ok(opponent.team.filter(Boolean).every(u=>E.regions[region][1].includes(E.creatures[u.id].element)));let boss=E.start("boss"+region,0,region);boss.day=5;boss.team[0]=E.unit(boss,0);const guardian=E.fight(boss).enemy;assert.equal(guardian.difficulty,undefined);assert.ok(guardian.team.filter(Boolean).every(u=>E.regions[region][1].includes(E.creatures[u.id].element)))}assert.equal(JSON.stringify(q),before);assert.deepEqual(base.team,q.team)});
test("ability charge timelines reset at casts and track actual accelerated deadlines",()=>{let haste=E.catalog.find(c=>c.ability==="haste"&&c.stage===1),slow=E.catalog.find(c=>c.ability==="freeze"&&c.stage===1),p={team:[makeUnit(haste.id,-1,2000),makeUnit(0,-1,2000)],trainer:0},q={team:[makeUnit(slow.id,-1,3000)],trainer:0},b=E.battle(p,q,"charge");assert.ok(b.log.some(e=>e.type==="cast"));for(let [key,list] of Object.entries(b.charges)){assert.ok(list.length>0&&list.every((x,i)=>Number.isFinite(x.ready)&&x.ready>=x.start&&(!i||x.t>=list[i-1].t)));for(let cast of b.log.filter(e=>e.type==="cast"&&e.from===key))assert.ok(list.some(x=>x.t===cast.t&&x.start===cast.t),key)}assert.ok(Object.values(b.charges).some(list=>list.some((x,i)=>i>0&&x.start===list[i-1].start&&x.ready<list[i-1].ready)));assert.deepEqual(b,E.battle(p,q,"charge"))});
test("owned family counts are distinct from purchase evolution previews",()=>{let s=E.start("owned");s.team[6]=E.unit(s,0);assert.deepEqual(E.ownedFamily(s,0),{copies:1,needed:3,owned:1});assert.equal(E.purchasePreview(s,0).merges,0);s.team[0]=E.unit(s,0);assert.equal(E.purchasePreview(s,0).stage,2);s.team[0]=E.unit(s,1);s.team[6]=null;assert.deepEqual(E.ownedFamily(s,0),{copies:0,needed:3,owned:1});assert.ok(E.sell(s,0));assert.equal(E.ownedFamily(s,0).owned,0)});

test("one selectable mode; legacy saves remain valid; Endless is a Classic victory continuation only",()=>{assert.deepEqual(E.modes,["Classic"]);for(let mode of ["Sandbox","Draft","Boss Rush","Endless","Ranked Offline","Daily Challenge","Seeded Runs"]){let rejected=false;try{E.start("retired",0,0,mode)}catch{rejected=true}assert.ok(rejected);let legacy=E.start("legacy");legacy.mode=mode;assert.ok(E.valid(legacy));assert.equal(E.canEndless(legacy),false)}for(let mode of ["Draft","Boss Rush","Sandbox","Ranked Offline","Daily Challenge","Seeded Runs"]){let s=E.start("noendless");s.mode=mode;s.phase="victory";s.wins=10;let before=JSON.stringify(s);assert.equal(E.endless(s),false);assert.equal(JSON.stringify(s),before)}let s=E.start("classic",3,2);s.team[0]=E.unit(s,0);s.team[6]=E.unit(s,3);s.gold=50;s.day=12;s.lives=4;s.wins=9;assert.ok(E.grant(s,"equip",1));assert.equal(E.endless(s),false);s.phase="result";s.pending={enemy:{focus:"test"},result:{win:true,hp:[1,0],duration:1}};assert.ok(E.settle(s));assert.equal(s.phase,"victory");let team=JSON.stringify(s.team),blessings=JSON.stringify(s.blessings),history=JSON.stringify(s.history),gold=s.gold,income=E.incomeBreakdown(s,true).total;assert.ok(E.canEndless(s));assert.ok(E.endless(s));assert.equal(s.mode,"Endless");assert.equal(s.originMode,"Classic");assert.deepEqual(s.endlessBaseline,{wins:10,battles:1});assert.equal(s.day,13);assert.equal(s.lives,4);assert.equal(s.wins,10);assert.equal(s.gold,gold+income);assert.equal(JSON.stringify(s.team),team);assert.equal(JSON.stringify(s.blessings),blessings);assert.equal(JSON.stringify(s.history),history);assert.ok(E.valid(s));assert.equal(E.endless(s),false);s.phase="result";s.pending={enemy:{focus:"test"},result:{win:true,hp:[1,0],duration:1}};assert.ok(E.settle(s));assert.equal(s.wins,11);assert.ok(s.phase==="prep"||s.phase==="encounter");assert.ok(E.valid(s))});

test("ten selectable trainers, stable legacy IDs, and meaningful trainer mechanics",()=>{assert.deepEqual(E.trainerIds,[0,7,17,8,9,2,3,11,10,16]);assert.equal(new Set(E.trainerIds).size,10);for(let i=0;i<20;i++){assert.ok(E.valid(E.start("legacy",i)));assert.equal(E.selectableTrainer(i),E.trainerIds.includes(i))}for(let i=0;i<60;i++)assert.ok(E.selectableTrainer(E.ai("trainer"+i,4,i%6).trainer));let merchant=E.start("merchant",0),gold=merchant.gold;assert.equal(merchant.free,1);assert.ok(E.reroll(merchant));assert.equal(merchant.gold,gold);assert.equal(merchant.free,0);assert.equal(E.incomeBreakdown(merchant).trainer,3);assert.equal(legacyDraft("draft").free,0);merchant.phase="result";merchant.pending={enemy:{focus:"test"},result:{win:true,hp:[1,0],duration:1}};assert.ok(E.settle(merchant));assert.equal(merchant.free,1);
let evo=E.start("evo",7);evo.team[0]=E.unit(evo,0);assert.equal(E.purchasePreview(evo,0).stage,1);evo.team[6]=E.unit(evo,0);assert.equal(E.purchasePreview(evo,0).stage,2);
let base=E.start("stats",4),u=E.unit(base,0);base.team[0]=u;let normal=E.creatureStats(base,u,0);let guardian=E.creatureStats({...base,trainer:8},u,0);assert.equal(guardian.armor,normal.armor+5);assert.equal(guardian.shield,24);let druid=E.creatureStats({...base,trainer:11},u,0);assert.equal(druid.maxHealth,Math.round(normal.maxHealth*1.1));let time=E.creatureStats({...base,trainer:16},u,0);assert.equal(time.cooldown,Math.round(normal.cooldown*.88));let smith=E.start("smith",17);smith.team[0]=E.unit(smith,0);E.grant(smith,"equip",1);let ordinary={...smith,trainer:4};assert.ok(E.creatureStats(smith,smith.team[0],0).attack>E.creatureStats(ordinary,smith.team[0],0).attack);
let summoner=E.catalog.find(c=>c.ability==="rally"),v=E.abilityValues(summoner,summoner.attack,3),plain=E.abilityValues(summoner,summoner.attack,4);assert.equal(v.amount,plain.amount+6);let beast={trainer:3,team:[makeUnit(summoner.id)]},neutral={...beast,trainer:4};assert.ok(E.creatureStats(beast,beast.team[0],0).cooldown<E.creatureStats(neutral,neutral.team[0],0).cooldown);
assert.equal(E.abilityValues(E.creatures[0],10,10).amount,9);assert.equal(E.abilityValues(E.creatures[0],10,4).amount,8);
let nec={trainer:2,team:[makeUnit(0),makeUnit(3,-1,2000)]},enemy={trainer:4,team:[makeUnit(6,-1,4000,100)]};let battle=E.battle(nec,enemy,"sacrifice");assert.ok(battle.log.some(x=>x.type==="stat"&&x.to==="0:1"&&x.changes.some(c=>c.key==="attack"&&c.delta===7)));
let rage={trainer:9,team:[makeUnit(0,-1,1000)]};let rageBattle=E.battle(rage,enemy,"rage");assert.ok(rageBattle.log.some(x=>x.type==="stat"&&x.to==="0:0"&&x.changes.some(c=>c.key==="attack"&&c.delta>0)));});

test("seconds everywhere in player-facing duration descriptions; integer points unchanged",()=>{for(let [seconds,expected] of [[0,"0s"],[.075,"0.075s"],[.25,"0.25s"],[.4,"0.4s"],[.75,"0.75s"],[1.5,"1.5s"],[5,"5s"],[6.125,"6.125s"]])assert.equal(E.formatDuration(seconds),expected);for(let c of E.catalog)assert.ok(!/\d\s*ms\b/.test(E.describeAbility(c.id)),c.name);for(let kind of ["item","equip"])for(let i=0;i<(kind==="item"?E.items:E.equipment).length;i++)assert.ok(!/\d\s*ms\b/.test(E.describeItem(kind,i)));let c=E.catalog.find(c=>c.ability==="freeze");assert.ok(E.describeAbility(c.id).includes(E.formatDuration(E.abilityValues(c,c.attack,4).duration)));let haste=E.catalog.find(c=>c.ability==="haste");assert.ok(E.describeAbility(haste.id).includes(E.formatDuration(E.abilityValues(haste,haste.attack,4).advance)));assert.match(E.describeItem("equip",3),/0\.25s/)});

test("evolution cascades retain the active creature and its exact slot",()=>{for(let trainer of [0,7])for(let active of [0,2,5])for(let reserve of [6,9,11]){let s=E.start("active-anchor",trainer);s.gold=100;let incumbent=E.unit(s,1);incumbent.attack=7;incumbent.equip=0;s.team[active]=incumbent;let bench=E.unit(s,0);bench.hp=13;bench.shiny=true;s.team[reserve]=bench;{let other=E.unit(s,0);other.defense=4;s.team[reserve===6?7:6]=other}s.shop[0]={kind:"unit",id:0,price:3,locked:false};assert.equal(E.purchasePreview(s,0).stage,3);assert.ok(E.buy(s,0));assert.equal(s.team[active],incumbent);assert.equal(incumbent.id,2);assert.equal(incumbent.attack,7);assert.equal(incumbent.hp,13);assert.equal(incumbent.defense,4);assert.equal(incumbent.equip,0);assert.ok(incumbent.shiny);assert.equal(s.team[reserve],null);assert.equal(s.team.filter(Boolean).length,1);assert.ok(E.valid(s));assert.equal(E.autoMerge(s),false)}});
test("active merges sacrifice reserve copies first; bench-only merges stay on reserve",()=>{let s=E.start("reserve-priority");for(let i of [1,3,6,8])s.team[i]=E.unit(s,0);let a=s.team[1],b=s.team[3];assert.ok(E.merge(s,1));assert.equal(s.team[1],a);assert.equal(a.id,1);assert.equal(s.team[3],b);assert.equal(s.team[6],null);assert.equal(s.team[8],null);let p=E.start("bench-anchor",7);p.team[4]=E.unit(p,1);p.team[9]=E.unit(p,1);let u=p.team[4];assert.ok(E.merge(p,9));assert.equal(p.team[4],u);assert.equal(u.id,2);assert.equal(p.team[9],null);let q=E.start("bench-only",7);q.team[6]=E.unit(q,0);q.team[8]=E.unit(q,0);q.team[10]=E.unit(q,0);q.team[9]=E.unit(q,1);assert.ok(E.autoMerge(q));assert.equal(q.team[6].id,2);assert.ok(q.team.slice(0,6).every(x=>x===null));assert.equal(q.team[8],null);assert.equal(q.team[9],null)});
test("purchased evolution stone and migration preserve active slot through cascades",()=>{let s=E.start("stone");s.team[4]=E.unit(s,1);let a=s.team[4];s.team[8]=E.unit(s,0);s.team[8].attack=5; // An explicit legacy stone on the bench then automatic merging.
s.inventory.push({kind:"item",id:3});assert.ok(E.use(s,0,8));assert.ok(E.autoMerge(s));assert.equal(s.team[4],a);assert.equal(a.id,2);assert.equal(a.attack,5);assert.equal(s.team[8],null);let q=E.start("legacy-cascade",7);q.team[5]=E.unit(q,1);q.team[6]=E.unit(q,0);q.team[11]=E.unit(q,0);q.team[10]=E.unit(q,0);let u=q.team[5];assert.ok(E.migrate(q));assert.equal(q.team[5],u);assert.equal(u.id,2);assert.equal(q.team[6],null);assert.equal(q.team[11],null);assert.ok(E.valid(q));assert.equal(E.migrate(q),false)});

test("resale is floor 50% of actual purchase costs including all merged copies",()=>{for(let trainer of [0,7]){let s=E.start("resale",trainer);s.gold=200;let buy=(id,price,kind="unit")=>{s.shop[0]={kind,id,price,locked:false};assert.ok(E.buy(s,0))};let count=6,paid=0;for(let i=0;i<count;i++){let price=i%2?4:3;buy(0,price);paid+=price}let slot=s.team.findIndex(Boolean);assert.equal(s.team[slot].id,2);assert.equal(E.investedGold(s,s.team[slot]),paid);assert.equal(s.team.filter(Boolean).length,1);let before=s.gold,refund=Math.floor(paid*.5);assert.equal(E.sellValue(s,s.team[slot]),refund);assert.ok(E.sell(s,slot));assert.equal(s.gold,before+refund);assert.equal(E.sell(s,slot),false);assert.ok(E.valid(s))}let s=E.start("cheap");s.gold=100;s.shop[0]={kind:"unit",id:3,price:1};assert.ok(E.buy(s,0));assert.equal(E.sellValue(s,s.team[0]),0);});
test("paid individual evolutions and eggs add investment; team relics and free rewards do not",()=>{let s=E.start("stone-sale");s.gold=100;s.shop[0]={kind:"unit",id:0,price:3};assert.ok(E.buy(s,0));let u=s.team[0];s.shop[0]={kind:"item",id:3,price:5};assert.ok(E.buy(s,0));assert.equal(u.id,1);assert.equal(u.spent,8);assert.ok(E.grant(s,"item",3));assert.equal(u.id,2);assert.equal(u.spent,8);s.day=7;u.attack=10;s.shop[0]={kind:"item",id:10,price:5};assert.equal(E.buy(s,0),false);assert.ok(E.buySpecial(s,0,0));assert.equal(u.id,120);assert.equal(u.spent,18);s.shop[0]={kind:"equip",id:1,price:5};assert.ok(E.buy(s,0));assert.equal(u.spent,18);assert.equal(E.sellValue(s,u),9);let q=E.start("egg-sale");q.gold=100;q.shop[0]={kind:"item",id:19,price:5};assert.ok(E.buy(q,0));assert.equal(q.team[0].spent,5);assert.equal(E.sellValue(q,q.team[0]),2);assert.ok(E.grant(q,"item",18));assert.equal(q.team.filter(Boolean).reduce((n,u)=>n+u.spent,0),5);let d=legacyDraft("free-draft");assert.ok(E.buy(d,0));assert.equal(E.sellValue(d,d.team[0]),0);let sandbox=legacySandbox("free-spawn");sandbox.team[0]=E.unit(sandbox,2);assert.equal(E.sellValue(sandbox,sandbox.team[0]),0);});
test("legacy resale estimates migrate once and active-slot cascades conserve investment",()=>{let s=E.start("legacy-spent",7);s.team[3]=E.unit(s,1);delete s.team[3].spent;s.team[8]=E.unit(s,0,4);s.team[9]=E.unit(s,0,0);assert.equal(E.investedGold(s,s.team[3]),2*E.creaturePrice(0,s.mode));assert.ok(E.migrate(s));let u=s.team[3];assert.equal(u.spent,2*E.creaturePrice(0,s.mode));s.shop[0]={kind:"unit",id:0,price:3};assert.ok(E.buy(s,0));assert.equal(s.team[3],u);assert.equal(u.id,2);assert.equal(u.spent,2*E.creaturePrice(0,s.mode)+7);assert.equal(s.team[8],null);let q=JSON.parse(JSON.stringify(s));assert.ok(E.valid(q));assert.equal(E.migrate(q),false);assert.equal(E.sellValue(q,q.team[3]),Math.floor(u.spent*.5));q.team[3].spent=-1;assert.equal(E.valid(q),false);q.team[3].spent=1.5;assert.equal(E.valid(q),false);delete q.team[3].spent;assert.ok(E.valid(q));});
test("paid encounter recruit records actual eight gold cost",()=>{let found=false;for(let i=0;i<1000;i++){let s=E.start("paid-encounter-"+i);s.day=3;s.phase="encounter";if(E.encounterInfo(s)[0]!=="Lost quartermaster")continue;let before=s.gold;assert.ok(E.encounter(s,0));assert.equal(s.gold,before-8);assert.equal(s.team[0].spent,8);assert.equal(E.sellValue(s,s.team[0]),4);found=true;break}assert.ok(found)});

test("capped relics and fortune seals never return to stock, even when locked or frozen",()=>{let s=E.start("caps");s.gold=10000;s.team[0]=E.unit(s,0);let capped=E.equipment.map((_,id)=>id).filter(id=>E.auraLimit("equip",id)===3);for(let id of capped){for(let i=0;i<3;i++)assert.ok(E.grant(s,"equip",id));assert.equal(E.canGrant(s,"equip",id),false);assert.equal(E.grant(s,"equip",id),false)}for(let i=0;i<3;i++)assert.ok(E.grant(s,"item",23));s.shop[5]={kind:"equip",id:capped[0],price:5,locked:true};assert.ok(E.reconcileShop(s));assert.ok(E.stockEligible(s,s.shop[5].kind,s.shop[5].id));s.shop[5]={kind:"equip",id:capped[0],price:5,locked:true};E.refresh(s);assert.ok(E.stockEligible(s,s.shop[5].kind,s.shop[5].id));let seen=0;for(let i=0;i<500;i++){E.refresh(s,true);let o=s.shop[5];assert.ok(o&&E.stockEligible(s,o.kind,o.id));if(o.kind==="equip"){assert.ok(!capped.includes(o.id));seen++}}assert.ok(seen>0);assert.ok(E.valid(s));});
test("basic attack defense and health bonuses stack past old limits and survive saves",()=>{let s=E.start("stack");s.team[0]=E.unit(s,0);for(let id of [0,1,2,13,14,15,22,47]){assert.match(E.describeItem("equip",id),/no copy limit/);let before=E.auraCount(s,"equip",id);for(let i=0;i<25;i++)assert.ok(E.grant(s,"equip",id));assert.equal(E.auraCount(s,"equip",id),before+25);assert.ok(E.canGrant(s,"equip",id))}for(let i=0;i<25;i++)assert.ok(E.grant(s,"item",0));assert.equal(E.auraCount(s,"item",0),25);assert.ok(E.creatureStats(s,s.team[0],0).attack>E.creatures[0].attack);assert.ok(E.valid(JSON.parse(JSON.stringify(s))));let old=E.start("stale");old.blessings["equip:9"]=3;old.shop[5]={kind:"equip",id:9,price:5,locked:true};assert.ok(E.migrate(old));assert.ok(E.stockEligible(old,old.shop[5].kind,old.shop[5].id));assert.equal(E.migrate(old),false)});

test("eight merchant tiers increase high rarity odds and preserve stock restrictions",()=>{let s=E.start("tiers");let expected=[[1,0],[3,1],[5,2],[7,3],[9,4],[11,5],[13,6],[15,7],[90,7]],last=0;for(let [day,tier] of expected){s.day=day;E.refresh(s,true);assert.equal(E.shopTier(s),tier);let odds=E.shopOdds(s);assert.equal(odds.reduce((n,x)=>n+x.percent,0),100);let high=odds.filter(x=>x.rank>=3).reduce((n,x)=>n+x.percent,0);assert.ok(high>=last);last=high;assert.equal(E.nextTierDay(s),[3,5,7,9,11,13,15,null][tier])}assert.equal(E.shopOdds(s).find(x=>x.rarity==="Legendary").percent,34);s.team[0]=E.unit(s,2);for(let i=0;i<100;i++){E.refresh(s,true);assert.ok(s.shop.every(o=>o.kind!=="unit"||E.creatures[o.id].family!==0))}assert.ok(E.valid(s))});
test("owned family weighting includes active and bench, without affecting rarity or completed exclusion",()=>{let s=E.start("bias",0,0);let first=E.creatures[0],other=E.catalog.find(c=>c.stage===1&&c.rarity===first.rarity&&c.family!==first.family);s.team[6]=E.unit(s,first.id);assert.equal(E.recruitWeight(s,first),1.4);assert.equal(E.recruitWeight(s,other),1);let odds=E.shopOdds(s);s.team[0]=s.team[6];s.team[6]=null;assert.equal(E.recruitWeight(s,first),1.4);assert.deepEqual(E.shopOdds(s),odds);let a=E.start("bias-sample",0,0),b=E.start("bias-sample",0,0);b.team[6]=E.unit(b,first.id);b.counter=a.counter;let base=0,biased=0;for(let i=0;i<1800;i++){E.refresh(a,true);E.refresh(b,true);base+=a.shop.filter(o=>o?.kind==="unit"&&o.id===first.id).length;biased+=b.shop.filter(o=>o?.kind==="unit"&&o.id===first.id).length}assert.ok(biased>base,"owned recruit count must increase");b.team[6].id=2;E.refresh(b,true);assert.ok(b.shop.every(o=>o?.kind!=="unit"||E.creatures[o.id].family!==first.family))});
test("Endless pressure is shared across regions and advances on every completed battle, not only wins",()=>{let p=E.start("pressure",0,1),q=E.ai("fixed",15,1);p.team[0]=E.unit(p,0);p.day=15;assert.equal(E.endlessDifficulty(p),100);let base=E.scaleOpponent(q,1);p.mode="Endless";p.endlessBaseline={wins:10,battles:12};p.history=Array(12).fill({win:true});assert.equal(E.endlessRound(p),1);assert.equal(E.endlessDifficulty(p),140);let first=E.scaleOpponent(q,1,E.endlessDifficulty(p));assert.ok(first.team[0].hp>base.team[0].hp);let prior=first.team[0].hp;for(let i=0;i<20;i++){p.history.push({win:false});let x=E.scaleOpponent(q,1,E.endlessDifficulty(p));assert.ok(x.team[0].hp>prior);prior=x.team[0].hp}assert.equal(E.endlessDifficulty(p),640);let fight=E.fight(p);assert.equal(fight.enemy.endlessDifficulty,640);assert.equal(fight.enemy.difficulty,undefined);let legacy=E.start("legacy-endless");legacy.mode="Endless";legacy.day=20;assert.equal(E.endlessRound(legacy),10);assert.ok(E.endlessDifficulty(legacy)>140);});

test("all 222 families retain their base ability through every evolution and both awakenings",()=>{let families=new Map;for(let c of E.catalog){let l=families.get(c.family)||[];l.push(c);families.set(c.family,l)}assert.equal(families.size,222);let improved=new Set;for(let l of families.values()){let base=l.find(c=>c.stage===1);for(let c of l){assert.equal(c.ability,base.ability,c.name);assert.ok(c.cd>0);if(c.stage===1)continue;let previous=l.find(x=>x.stage===c.stage-1),old=E.abilityValues(previous,previous.attack+20,4),now=E.abilityValues(c,c.attack+20,4);assert.ok(Object.keys(old).every(k=>now[k]>=old[k]),c.name);assert.ok(Object.keys(old).some(k=>now[k]>old[k])||c.cd<previous.cd,c.name);assert.ok(c.attack>previous.attack&&c.defense>previous.defense&&c.hp>previous.hp&&(c.rarity===previous.rarity?c.cd<=previous.cd:c.cd<previous.cd),c.name);improved.add(c.ability)}}assert.equal(improved.size,Object.keys(E.ability).length);for(let id of [2,26,56,77,110,119]){let c=E.creatures[id],forms=E.apexOptions(id);assert.equal(forms.length,2);for(let a of forms){assert.equal(a.ability,c.ability);assert.equal(a.stage,4);assert.ok(a.cd<=c.cd)}}});
test("evolution retains a single status or cleanse effect",()=>{
 const c=E.creatures[120],v=E.abilityValues(c,c.attack,4),p={team:[makeUnit(c.id,-1,4000)],trainer:4},q={team:[makeUnit(3,-1,4000)],trainer:4},b=E.battle(p,q,"apex-burn");
 assert.ok(b.log.some(x=>x.from==="0:0"&&x.type==="burn"&&x.statusUntil&&x.n===v.amount&&x.statusUntil===E.battleStatusEnd));
 assert.match(E.describeAbility(120),new RegExp(v.amount+"/s"));assert.ok(E.describeAbility(121).includes("this battle"));
 const clean=E.catalog.find(c=>c.ability==="cleanse"&&c.stage===3);
 assert.ok(E.describeAbility(clean.id).includes("up to "+E.abilityValues(clean,clean.attack,4).targets));assert.ok(!E.describeAbility(clean.id).includes("Ward"));
 const fight=E.battle({team:[makeUnit(clean.id,-1,4000),makeUnit(3,-1,4000)],trainer:4},{team:[makeUnit(0,-1,4000)],trainer:4},"cleanse");
 assert.ok(fight.log.some(e=>e.type==="cleanse"&&e.from==="0:0"));assert.ok(!fight.log.some(e=>e.type==="ward"&&e.from==="0:0"));
});

test("damage and minion description follow the same resolver",()=>{for(let ability of ["chain","crit","burst"]){let c=E.catalog.find(c=>c.ability===ability&&c.stage===3),v=E.abilityValues(c,c.attack,4);assert.match(E.describeAbility(c.id),new RegExp("Deal "+E.whole(v.amount)+" (?:critical )?damage"))}let c=E.catalog.find(c=>c.ability==="rally"&&c.stage===3),v=E.abilityValues({...c,ability:"burst"},20,4);assert.match(E.describeAbility(c.id,{id:c.id,equip:-1,displayAttack:20,displayAbility:"burst"},{trainer:4}),new RegExp(Math.round(v.amount)+" damage"));});

test("three formation columns mirror consistently, protect front and target nearest column",()=>{assert.deepEqual(E.formationOrder(0),[4,2,0,5,3,1]);assert.deepEqual(E.formationOrder(1),[0,2,4,1,3,5]);assert.deepEqual([0,1,2,3,4,5].map(E.positionName),["Front","Front","Middle","Middle","Rear","Rear"]);assert.equal(E.distance(0,1),1);assert.equal(E.distance(0,2),1);assert.equal(E.distance(0,3),2);let p={team:[makeUnit(3)],trainer:8};assert.equal(E.creatureStats(p,p.team[0],0).armor-E.creatureStats(p,p.team[0],2).armor,7);let q={team:[makeUnit(3,-1,500),null,makeUnit(6,-1,500),null,makeUnit(9,-1,500)],trainer:4};let a={team:[makeUnit(9,-1,500)],trainer:4},b=E.battle(a,q,"columns");assert.equal(b.log.find(x=>x.from==="0:0"&&["hit","crit"].includes(x.type)).to,"1:0");a.team[0]=makeUnit(0,-1,500);b=E.battle(a,q,"columns");assert.equal(b.log.find(x=>x.from==="0:0"&&["hit","crit"].includes(x.type)).to,"1:4");let arranged=E.arrangeTeam([makeUnit(12),makeUnit(0),makeUnit(3),makeUnit(9),makeUnit(18),makeUnit(21)]);assert.ok(arranged.slice(0,2).every(u=>E.creatures[u.id].role==="tank"));});
test("relic rarity prices, set activation and legendary effects",()=>{let s=E.start("relic-tiers");for(let day of [1,4,7,10,30]){s.day=day;for(let i=0;i<200;i++){E.refresh(s,true);let o=s.shop[5];if(o.kind==="equip"){assert.ok(E.relicRarity(o.id)<=Math.min(4,E.shopTier(s)+1));assert.equal(o.price,E.relicPrice(o.id))}}}let u=E.unit(s,3);s.team[0]=u;let before=E.effectValue(s,u,"armor");for(let id of [0,13])assert.ok(E.grant(s,"equip",id));let partial=E.effectValue(s,u,"armor");assert.ok(partial>before);assert.equal(E.activeRelicSets(s).length,0);assert.ok(E.grant(s,"equip",11));assert.equal(E.effectValue(s,u,"armor"),partial+5);assert.equal(E.activeRelicSets(s)[0].name,"Iron Covenant");let c=E.creatureStats(s,u,0);assert.ok(E.grant(s,"equip",50));assert.equal(E.creatureStats(s,u,0).maxHealth,Math.round(c.maxHealth*.9));assert.equal(E.grant(s,"equip",50),false);assert.ok(E.grant(s,"equip",49));assert.equal(E.effectValue(s,u,"abilityAmp"),.15);assert.ok(E.valid(s));});
test("Endless modifiers progress independently from raw stat scaling",()=>{let s=E.start("endless-mods");s.mode="Endless";s.endlessBaseline={wins:10,battles:0};for(let [n,count] of [[1,0],[5,1],[10,2],[15,3],[20,4],[30,5],[40,6]]){s.history=Array(n-1).fill({win:true});assert.equal(E.endlessModifiers(s).length,count)}let q={team:[makeUnit(2),makeUnit(0)],trainer:4};let x=E.enhanceEndless(q,s);assert.equal(x.team[0].id,120);assert.equal(x.team[1].id,1);assert.equal(q.team[0].id,2);assert.ok(E.creatureStats(x,x.team[0],0).shield>0);assert.ok(E.creatureStats(x,x.team[0],0).cooldown<E.creatureStats({team:x.team,trainer:4},x.team[0],0).cooldown);});

test("reviewed illustrated creature assets use stable IDs, SVG-compatible markup and shiny variants",()=>{assert.deepEqual(illustratedIds,[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,135,136,137,141,142,143,150,151,152,156,157,158,162,163,164,168,169,170,171,172,173,177,178,179,183,184,185,189,190,191,198,199,200,204,205,206,210,211,212,216,217,218,222,223,224,228,229,230,234,235,236,240,241,242,246,247,248,252,253,254,258,259,260,261,262,263,270,271,272,276,277,278,279,280,281,288,289,290,297,298,299,303,304,305,309,310,311,315,316,317,321,322,323,324,325,326,330,331,332,336,337,338,345,346,347,351,352,353,357,358,359,360,361,362,366,367,368,375,376,377,381,382,383,387,388,389,393,394,395,399,400,401,402,403,404,411,412,413,417,418,419,420,421,422,429,430,431,435,436,437,441,442,443,447,448,449,453,454,455,456,457,458,462,463,464,471,472,473,480,481,482,486,487,488,489,490,491,498,499,500,504,505,506,507,508,509,513,514,515,522,523,524,528,529,530,534,535,536,540,541,542,543,544,545,552,553,554,558,559,560,567,568,569,573,574,575,579,580,581,585,586,587,594,595,596,600,601,602,606,607,608,612,613,614,618,619,620,621,622,623,633,634,635,636,637,638,645,646,647,651,652,653,657,658,659,660,661,662,672,673,674,678,679,680]);for(let c of E.catalog){let markup=art(c),shiny=art(c,true);assert.match(markup,/<svg/);assert.ok(markup!==shiny);if(illustratedIds.includes(c.id)){assert.ok(markup.includes('data-illustrated-creature="'+c.id+'"'));assert.ok(markup.includes("./assets/creatures/"+String(c.id).padStart(3,"0")+".webp"));assert.match(shiny,/hue-rotate/)}else assert.ok(!markup.includes("assets/creatures/"))}});


test("every element has at least one active recruitable family per rarity",()=>{for(const element of E.types)for(const rarity of E.rarity.slice(0,5)){let base=E.activeCreatures.filter(c=>c.stage===1&&c.element===element&&c.rarity===rarity);assert.ok(new Set(base.map(c=>c.family)).size>=1,element+" "+rarity);for(const c of base){assert.equal(E.creatures[c.id+1].family,c.family);assert.equal(E.creatures[c.id+1].ability,c.ability);assert.equal(E.creatures[c.id+2].stage,3)}}let s=E.start("catalog");for(const [day,max] of [[1,1],[3,2],[5,3],[7,4],[9,4],[11,4],[13,4],[15,4]]){s.day=day;assert.equal(E.shopOdds(s).at(-1).rank,max);for(let i=0;i<100;i++){E.refresh(s,true);assert.ok(s.shop.slice(0,5).every(o=>E.activeCreature(o.id)&&E.rarity.indexOf(E.creatures[o.id].rarity)<=max))}}});

test("curated roster has 294 active forms, keeps every original known form and all ability hooks",()=>{
  assert.equal(E.activeCreatures.length,294);assert.equal(E.activeFamilyIds.length,94);
  assert.equal(new Set(E.activeCreatures.map(c=>c.ability)).size,Object.keys(E.ability).length);
  for(let id=0;id<132;id++)assert.ok(E.creatures[id]);
  for(let id of illustratedIds)assert.ok(E.creatures[id]);
  assert.equal(E.activeCollectionCount(E.catalog.map(c=>c.id)),294);
  assert.equal(E.activeCollectionCount([0,0,1]),2);
  for(const c of E.activeCreatures.filter(x=>x.stage===1)){assert.ok(E.activeCreature(c.id+1));assert.ok(E.activeCreature(c.id+2))}
});
test("retired creatures remain valid, retain investment and may finish merging only in an existing run",()=>{
  const c=E.catalog.find(c=>c.stage===1&&!E.activeCreature(c.id)&&E.rarity.indexOf(c.rarity)<=1);
  let s=E.start("retired",7);s.gold=1000;
  s.shop[0]={kind:"unit",id:c.id,price:3,locked:true};assert.equal(E.canBuy(s,0),false);assert.ok(E.migrate(s));
  assert.ok(s.shop.every(o=>o?.kind!=="unit"||E.activeCreature(o.id)));
  s.team[0]=E.unit(s,c.id,9);s.team[7]=E.unit(s,c.id,0);s.team[0].attack=7;s.team[0].shiny=true;s.discovered=[c.id];
  s=JSON.parse(JSON.stringify(s));assert.ok(E.valid(s));assert.ok(E.recruitEligible(s,c.id));
  s.shop[0]={kind:"unit",id:c.id,price:3,locked:true};assert.ok(E.buy(s,0));assert.equal(s.team[0].id,c.id+1);assert.equal(s.team[0].attack,7);assert.equal(s.team[0].spent,12);assert.ok(s.team[0].shiny);
  s.team[6]=E.unit(s,c.id+1,10);assert.ok(E.merge(s,0));assert.equal(s.team[0].id,c.id+2);assert.equal(s.team[0].spent,22);assert.equal(E.recruitEligible(s,c.id),false);
  assert.ok(E.sell(s,0));assert.equal(E.recruitEligible(s,c.id),false);
  for(let i=0;i<40;i++){E.refresh(s,true);assert.ok(s.shop.every(o=>o?.kind!=="unit"||E.activeCreature(o.id)))}
  assert.ok(E.valid(s));
});
test("new runs and AI recruit only curated families across all rarity bands; eggs exclude retired families",()=>{
  for(let region=0;region<E.regions.length;region++)for(let day of [1,4,7,10,18,23,30]){
    const s=E.start("curation-"+region+"-"+day,0,region);s.day=day;E.refresh(s,true);
    for(let i=0;i<25;i++){E.refresh(s,true);assert.ok(s.shop.every(o=>o?.kind!=="unit"||E.activeCreature(o.id)))}
    for(let egg of [18,19,28]){assert.ok(E.grant(s,"item",egg));assert.ok(s.team.every(u=>!u||E.activeCreature(u.id)))}
    const ai=E.ai("curated-ai-"+region+"-"+day,day,region,"Classic");assert.ok(ai.team.every(u=>!u||E.activeCreature(u.id)));
  }
});

test("fifteen elemental packs partition every active form exactly once",()=>{
 assert.equal(E.creaturePacks.length,15);
 const seen=[];
 for(const p of E.creaturePacks){
   const pool=E.runCreatures({packIds:[p.id]}),expected=E.activeCreatures.filter(c=>c.element===p.element);
   assert.deepEqual(pool.map(c=>c.id),expected.map(c=>c.id));
   assert.deepEqual(p.creatureIds,expected.map(c=>c.id));
   assert.ok(pool.every(c=>c.element===p.element));
   for(const rank of E.rarity.slice(0,5))assert.ok(pool.some(c=>c.stage===1&&c.rarity===rank),p.id+" "+rank);
   seen.push(...pool.map(c=>c.id));
 }
 assert.equal(new Set(seen).size,seen.length);
 assert.deepEqual(seen.sort((a,b)=>a-b),E.activeCreatures.map(c=>c.id).sort((a,b)=>a-b));
 assert.ok(E.packCreature({packIds:["element-shadow"]},121));
 assert.equal(E.packCreature({packIds:["element-fire"]},121),false);
});
test("legacy mixed pack membership keeps the historical mapping intersected with active recruits",()=>{
 for(const [key,ids] of [["wildfire",[0,1,2,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,39,40,41,105,106,107,120,121,141,142,143,150,151,152,162,163,164,168,169,170,246,247,248,252,253,254,276,277,278]],["storm",[12,13,14,18,19,20,21,22,23,42,43,44,54,55,56,69,70,71,81,82,83,124,125,171,172,173,183,184,185,204,205,206,246,247,248,324,325,326,330,331,332,345,346,347,357,358,359,360,361,362,375,376,377,381,382,383,420,421,422,579,580,581,600,601,602]],["venom",[12,13,14,18,19,20,27,28,29,36,37,38,63,64,65,90,91,92,93,94,95,111,112,113,210,211,212,228,229,230,258,259,260,456,457,458,462,463,464,567,568,569,573,574,575,585,586,587,594,595,596,600,601,602]],["bulwark",[3,4,5,12,13,14,18,19,20,45,46,47,57,58,59,60,61,62,75,76,77,87,88,89,99,100,101,126,127,135,136,137,156,157,158,177,178,179,198,199,200,279,280,281,288,289,290,309,310,311,315,316,317,336,337,338,387,388,389,399,400,401,417,418,419,429,430,431,447,448,449,504,505,506,507,508,509,522,523,524,534,535,536,558,559,560]],["renewal",[12,13,14,18,19,20,24,25,26,30,31,32,60,61,62,99,100,101,102,103,104,122,123,189,190,191,222,223,224,234,235,236,321,322,323,489,490,491,504,505,506,513,514,515,606,607,608,618,619,620,621,622,623,678,679,680]],["grave",[12,13,14,33,34,35,51,52,53,78,79,80,96,97,98,114,115,116,216,217,218,240,241,242,303,304,305,387,388,389,393,394,395,411,412,413,471,472,473,480,481,482,486,487,488,606,607,608,612,613,614,633,634,635,636,637,638]],["astral",[12,13,14,18,19,20,42,43,44,66,67,68,84,85,86,108,109,110,117,118,119,128,129,130,131,270,271,272,351,352,353,420,421,422,435,436,437,441,442,443,453,454,455,528,529,530,552,553,554,645,646,647,651,652,653,657,658,659,660,661,662,672,673,674,678,679,680]],["hunt",[12,13,14,18,19,20,36,37,38,48,49,50,63,64,65,72,73,74,90,91,92,93,94,95,105,106,107,168,169,170,258,259,260,261,262,263,276,277,278,297,298,299,366,367,368,402,403,404,498,499,500,528,529,530,540,541,542,543,544,545,552,553,554]]])assert.deepEqual(E.runCreatures({packIds:[key]}).map(c=>c.id),ids.filter(E.activeCreature),key);
 assert.equal(E.validPackIds(["venom","element-venom"]),false);
 assert.equal(E.validPackIds(["wildfire","storm","grave"]),false);
 const old=E.start("legacy",0,0,"Classic",["venom","wildfire"]);
 assert.ok(E.valid(JSON.parse(JSON.stringify(old))));
 assert.ok(old.shop.filter(o=>o?.kind==="unit").every(o=>E.packCreature(old,o.id)));
});
test("pack selection constrains shops, eggs, AI and purchases, with deterministic legacy compatibility",()=>{
 const keys=E.creaturePacks.map(p=>p.id);
 for(const bad of [[],["x"],[keys[0],keys[0]],keys.slice(0,5),null,"wildfire"]){assert.equal(E.validPackIds(bad),false);let rejected=false;try{E.start("bad",0,0,"Classic",bad)}catch{rejected=true}assert.ok(rejected)}
 for(const [i,key] of keys.entries()){
   for(const ids of [[key],[key,keys[(i+1)%keys.length],keys[(i+2)%keys.length],keys[(i+3)%keys.length]]]){
     const s=E.start("pack"+i,0,i%6,"Classic",ids);assert.ok(E.valid(s));assert.ok(E.runCreatures(s).length< E.activeCreatures.length);
     assert.deepEqual(s,E.start("pack"+i,0,i%6,"Classic",[...ids].reverse()));
     for(const day of [1,4,7,10,18,23,30]){s.day=day;for(let n=0;n<15;n++){E.refresh(s,true);assert.ok(s.shop.slice(0,5).every(o=>o&&E.packCreature(s,o.id)));assert.equal(E.shopOdds(s).reduce((v,x)=>v+x.percent,0),100)}}
     const foreign=E.activeCreatures.find(c=>c.stage===1&&!E.packCreature(s,c.id));s.shop[0]={kind:"unit",id:foreign.id,price:0,locked:true};const before=JSON.stringify(s);assert.equal(E.buy(s,0),false);assert.equal(JSON.stringify(s),before);assert.ok(E.reconcileShop(s));assert.ok(E.packCreature(s,s.shop[0].id));
     s.gold=9999;for(const id of [23,24,28]){if(E.canGrant(s,"item",id))assert.ok(E.grant(s,"item",id));assert.ok(s.team.filter(Boolean).every(u=>E.packCreature(s,u.id)))}
     let enemy=E.ai("pack-ai"+i,10,i%6,"Classic",ids);assert.ok(enemy.team.some(Boolean));assert.ok(enemy.team.filter(Boolean).every(u=>E.packCreature(s,u.id)));
     const reload=JSON.parse(JSON.stringify(s));assert.ok(E.valid(reload));assert.deepEqual(reload.packIds,s.packIds);reload.packIds=["bogus"];assert.equal(E.valid(reload),false);
   }
 }
 const legacy=E.start("legacy-pack");assert.equal(legacy.packIds,undefined);assert.equal(E.runCreatures(legacy).length,294);assert.ok(E.valid(legacy));
 const draft=legacyDraft("draft-pack",0,0,["grave"]);assert.ok(draft.shop.every(o=>o.price===0&&E.packCreature(draft,o.id)));
 const endless=E.start("endless-pack",0,0,"Classic",["wildfire"]);endless.phase="victory";endless.wins=10;assert.ok(E.endless(endless));assert.deepEqual(endless.packIds,["wildfire"]);assert.ok(endless.shop.filter(o=>o?.kind==="unit").every(o=>E.packCreature(endless,o.id)));
 const real=E.start("pack-real-fight",0,0,"Classic",["storm"]);assert.ok(E.buy(real,0));let pending=E.fight(real);assert.ok(pending.enemy.team.filter(Boolean).every(u=>E.regions[0][1].includes(E.creatures[u.id].element)));assert.deepEqual(real.packIds,["storm"]);
 const boss=E.start("pack-boss",0,0,"Classic",["grave"]);boss.mode="Boss Rush";assert.ok(E.buy(boss,0));assert.ok(E.fight(boss).enemy.boss!==undefined);
});

test("seeded four-pack assignment is distinct, reproducible and covers all 1365 unordered combinations",()=>{
 const counts=new Map;for(let i=0;i<30000;i++){const seed="pack-draw:"+i,ids=E.drawPacks(seed);assert.equal(ids.length,4);assert.ok(E.validPackIds(ids));assert.deepEqual(ids,E.drawPacks(seed));assert.deepEqual(ids,[...ids].sort());const key=ids.join("+");counts.set(key,(counts.get(key)||0)+1)}
 assert.equal(counts.size,1365);assert.ok([...counts.values()].every(n=>n>0&&n<55));
 const changed=E.drawPacks("mutable");changed.pop();assert.equal(E.drawPacks("mutable").length,4);
 for(const mode of E.modes){for(let i=0;i<20;i++){let seed="expedition:"+i,s=E.startExpedition(seed,0,i%6,mode);assert.deepEqual(s.packIds,E.drawPacks(seed));assert.deepEqual(s,{...E.start(seed,0,i%6,mode,E.drawPacks(seed)),encounterRevision:2,trainerLevel:1,...(mode==="Classic"?{winTarget:20,milestoneBlessings:[],xpCursor:0,recruitRanks:[],gearDiscoveries:[],itemDiscoveries:[]}:{})});assert.deepEqual(s.packIds,E.startExpedition(seed,7,(i+1)%6,mode).packIds);assert.ok(s.shop.filter(o=>o?.kind==="unit").every(o=>E.packCreature(s,o.id)));assert.ok(E.valid(JSON.parse(JSON.stringify(s))))}}
 assert.throws(()=>E.startExpedition("sandbox",0,0,"Sandbox"),RangeError);assert.throws(()=>E.startExpedition("sandbox",0,0,"Sandbox",true),RangeError);let sandbox=legacySandbox("sandbox");assert.ok(E.valid(sandbox));assert.equal(sandbox.packIds,undefined);assert.equal(E.runCreatures(sandbox).length,294);
 let rejected=false;try{E.startExpedition("invalid",0,0,"Classic",true)}catch{rejected=true}assert.ok(rejected);
 let old=E.start("legacy",0,0,"Classic",["wildfire"]);assert.ok(E.valid(old));assert.deepEqual(old.packIds,["wildfire"]);
 let s=E.startExpedition("continuation",0,0,"Classic");const ids=[...s.packIds];s.phase="victory";s.wins=20;s.milestoneBlessings=["warbanner","dawnbarrier","titanheart"];assert.ok(E.endless(s));assert.deepEqual(s.packIds,ids);
});

test("compact ability preview covers every ability and displays its real baseline cast output",()=>{
 const seen=new Set;
 for(const c of E.catalog){let u={id:c.id,equip:-1},o={trainer:4},p=E.abilityPreview(o,u,c.attack),v=E.abilityValues(c,c.attack,4);
  seen.add(p.ability);assert.equal(p.ability,c.ability);assert.ok(p.short.length>=3&&p.short.length<=4);assert.ok(!/NaN|undefined|Infinity/.test(p.value+" "+p.detail));assert.ok(p.detail.length>=12&&p.detail.length<=120);
  if(["burn","spread","poison","shield","reflect","chain","crit","drain","grow","multicast","burst"].includes(c.ability))assert.equal(p.value,String(E.whole(v.amount)));
  if(c.ability==="rally")assert.equal(p.value,String(v.amount)+"%");
  if(c.ability==="revive")assert.equal(p.value,String(E.whole(v.fraction*100))+"%");
  if(["freeze","silence"].includes(c.ability))assert.equal(p.value,E.formatDuration(v.duration));
  if(["heal","regen"].includes(c.ability))assert.equal(p.value,String(E.whole(v.amount)));
 }
 assert.equal(seen.size,Object.keys(E.ability).length);
 const poison=E.catalog.find(c=>c.ability==="poison"&&c.stage===1),u={id:poison.id,equip:-1};
 assert.equal(E.abilityPreview({trainer:4},u,poison.attack).value,String(6+4*E.rarity.indexOf(poison.rarity)));
 assert.equal(E.abilityPreview({trainer:13},u,poison.attack).value,String(Math.round((6+4*E.rarity.indexOf(poison.rarity))*1.5)));
 assert.equal(E.abilityPreview({trainer:4},{...u,id:poison.id+1},poison.attack).value,String(E.abilityValues(E.creatures[poison.id+1],poison.attack,4).amount));
 const burst=E.catalog.find(c=>c.ability==="burst"&&c.stage===1),s=E.start("ability-chip",10);s.team[0]=E.unit(s,burst.id);s.team[0].attack=12;
 let p=E.abilityPreview(s,s.team[0],undefined,0),power=E.creatureStats(s,s.team[0],0).attack;
 assert.equal(p.value,String(E.whole(E.abilityValues(burst,power,10,E.effectValue(s,s.team[0],"abilityAmp")).amount)));
 assert.ok(Number(E.abilityPreview(s,s.team[0],power+5).value)>Number(p.value));
 const summon=E.catalog.find(c=>c.ability==="rally"&&c.stage===1),minion={id:summon.id,equip:-1,displayAbility:"burst",displayAttack:20};
 assert.equal(E.abilityPreview(s,minion,20).ability,"burst");
 assert.equal(E.abilityPreview(s,minion,20).value,String(E.whole(E.abilityValues({...summon,ability:"burst"},20,10,0).amount)));
 const healer=E.catalog.find(c=>c.ability==="heal"&&c.stage===1),h={id:healer.id,equip:-1},owner={trainer:11};
 assert.equal(E.abilityPreview(owner,h,20).value,String(E.whole(E.abilityValues(healer,20,11).amount*1.25)));
});

test("economy v2 preserves old purchasing power and exact combined investment once",()=>{
 const s=E.start("legacy-denomination",7);s.economyVersion=1;s.gold=11;s.team[0]=E.unit(s,1,7);s.team[6]=E.unit(s,0,3);s.team[7]=E.unit(s,0,0);s.shop[0]={kind:"unit",id:0,price:3,locked:true};s.shop[5]={kind:"equip",id:1,price:4,locked:true};assert.ok(E.migrate(s));assert.equal(s.gold,22);assert.equal(s.team[0].spent,14);assert.equal(s.team[6].spent,6);assert.equal(s.shop[0].price,6);assert.equal(s.shop[5].price,8);assert.ok(s.shop[0].locked&&s.shop[5].locked);assert.equal(E.migrate(s),false);assert.ok(E.buy(s,0));assert.equal(s.team[0].id,2);assert.equal(E.investedGold(s,s.team[0]),26);assert.equal(E.sellValue(s,s.team[0]),13);
 for(let i=0;i<150;i++){E.refresh(s,true);const o=s.shop[5];if(o?.kind==="item"){assert.equal(o.price,E.itemPrice(o.id));assert.ok(E.items[o.id][1]!=="gold")}}
 assert.equal(E.rerollCost,6);assert.equal(E.start("fresh",2).gold,24);assert.equal(E.start("fresh",0).economyVersion,2);
});
test("flat health and relic opening durations and Doom are observable in battle",()=>{
 assert.equal(E.flatHealthBonus,140);
 let c=E.catalog.find(c=>c.ability==="rally"&&c.stage===1),v=E.abilityValues(c,c.attack,4);assert.equal(v.amount,12+3*E.rarity.indexOf(c.rarity));
 const tank=E.catalog.find(c=>c.role==="tank"&&c.stage===1),shadow=E.catalog.find(c=>c.element==="Shadow"&&c.stage===1);
 const p=E.start("relic-proof",4);p.team[0]=E.unit(p,tank.id);p.team[0].hp=5000;p.team[1]=E.unit(p,shadow.id);p.team[1].hp=5000;for(const id of [25,28,22])assert.ok(E.grant(p,"equip",id));
 const q={team:[makeUnit(3,-1,5000)],trainer:4},result=E.battle(p,q,"relic-proof");
 assert.ok(result.log.some(x=>x.type==="invulnerability"&&x.t===0&&x.statusUntil===4));
 assert.ok(result.log.some(x=>x.type==="armor"&&x.t===0&&x.statusUntil===18));
 assert.ok(result.log.some(x=>x.type==="doom"&&x.statusUntil&&x.n===48));
 assert.ok(result.log.some(x=>x.type==="doom expired"));
 assert.ok(result.log.some(x=>x.type==="doom"&&!x.statusUntil&&x.n>0));
});

test("old encounter saves reprice and convert before presenting choices, once",()=>{let s=E.start("old-encounter",4);s.phase="encounter";s.day=3;s.economyVersion=1;s.gold=8;s.team[0]=E.unit(s,0,3);assert.ok(E.migrate(s));assert.equal(s.gold,16);assert.equal(s.team[0].spent,6);assert.equal(s.economyVersion,2);assert.equal(s.phase,"encounter");assert.equal(E.migrate(s),false);assert.ok(E.valid(s))});

test("deleted element IDs cannot spawn, recruit, or remain in legacy saves",()=>{assert.equal(E.types.length,15);assert.ok(!E.types.includes("Neutral"));assert.equal(E.catalog.length,678);for(const id of [132,133,134,...Array.from({length:39},(_,i)=>681+i)]){assert.ok(E.removedCreatureId(id));assert.equal(E.creatures[id],undefined);assert.equal(E.activeCreature(id),false);let s=E.start("removed-"+id);assert.equal(E.recruitEligible(s,id),false);assert.equal(E.purchasePreview(s,id),null);let rejected=false;try{E.unit(s,id)}catch{rejected=true}assert.ok(rejected)}
let s=E.start("old-neutral");s.gold=10;s.team[0]={id:133,attack:5,defense:0,hp:0,equip:1,spent:30};s.team[1]=E.unit(s,0,6);s.team[6]={id:719,attack:0,defense:0,hp:0,equip:-1,spent:0};s.shop[0]={kind:"unit",id:132,price:6,locked:true};s.discovered=[132,0,719];assert.ok(E.valid(s,true));assert.equal(E.valid(s),false);assert.ok(E.migrateRemoved(s));assert.equal(s.gold,25);assert.equal(s.team[0],null);assert.equal(s.team[6],null);assert.equal(s.team[1].id,0);assert.deepEqual(s.discovered,[0]);assert.ok(!E.removedCreatureId(s.shop[0]?.id));assert.deepEqual(s.inventory,[{kind:"equip",id:1}]);assert.ok(E.valid(s));assert.equal(E.migrateRemoved(s),false);
let b=E.start("pending-neutral");b.team[0]={id:132,attack:0,defense:0,hp:0,equip:-1,spent:6};b.phase="result";b.pending={enemy:{focus:"legacy",team:[{id:681}]},result:{win:true,hp:[1,0],duration:1,log:[]}};assert.ok(E.migrateRemoved(b));assert.equal(b.wins,1);assert.equal(b.day,2);assert.equal(b.pending,undefined);assert.equal(E.migrateRemoved(b),false);assert.ok(E.valid(b));});

test("all active Fire creatures have illustrated sprites",()=>{const fire=E.activeCreatures.filter(c=>c.element==="Fire");assert.ok(fire.length>0);for(const c of fire)assert.ok(illustratedIds.includes(c.id),c.name)});

test("all active Cosmic forms have reviewed illustrations",()=>{const cosmic=E.activeCreatures.filter(c=>c.element==="Cosmic");assert.equal(cosmic.length,20);for(const c of cosmic)assert.ok(illustratedIds.includes(c.id))});

test("all active Earth forms have reviewed illustrations",()=>{const earth=E.activeCreatures.filter(c=>c.element==="Earth");assert.equal(earth.length,18);for(const c of earth)assert.ok(illustratedIds.includes(c.id))});

test("all active Water creatures have illustrated sprites",()=>{const water=E.activeCreatures.filter(c=>c.element==="Water");assert.ok(water.length>0);for(const c of water)assert.ok(illustratedIds.includes(c.id),c.name)});

test("all active Nature forms have reviewed illustrations",()=>{const nature=E.activeCreatures.filter(c=>c.element==="Nature");assert.equal(nature.length,19);for(const c of nature)assert.ok(illustratedIds.includes(c.id))});

test("all active Electric forms have reviewed illustrations",()=>{const electric=E.activeCreatures.filter(c=>c.element==="Electric");assert.equal(electric.length,18);for(const c of electric)assert.ok(illustratedIds.includes(c.id))});

test("all active Ice forms have reviewed illustrations",()=>{const ice=E.activeCreatures.filter(c=>c.element==="Ice");assert.equal(ice.length,22);for(const c of ice)assert.ok(illustratedIds.includes(c.id))});

test("all active Wind forms have reviewed illustrations",()=>{const wind=E.activeCreatures.filter(c=>c.element==="Wind");assert.equal(wind.length,21);for(const c of wind)assert.ok(illustratedIds.includes(c.id))});

test("all active Metal forms have reviewed illustrations",()=>{const metal=E.activeCreatures.filter(c=>c.element==="Metal");assert.equal(metal.length,19);for(const c of metal)assert.ok(illustratedIds.includes(c.id))});

test("EchoMoth and ReverieSpirit evolution families have reviewed illustrations",()=>{for(const id of [429,430,431,453,454,455]){assert.ok(E.activeCreatures.some(c=>c.id===id&&c.element==="Psychic"));assert.ok(illustratedIds.includes(id))}});

test("all active Psychic forms have reviewed illustrations",()=>{const psychic=E.activeCreatures.filter(c=>c.element==="Psychic");assert.equal(psychic.length,19);for(const c of psychic)assert.ok(illustratedIds.includes(c.id))});

test("all active Shadow forms have reviewed illustrations",()=>{const shadow=E.activeCreatures.filter(c=>c.element==="Shadow");assert.equal(shadow.length,20);for(const c of shadow)assert.ok(illustratedIds.includes(c.id))});

test("all active Light forms have reviewed illustrations",()=>{const light=E.activeCreatures.filter(c=>c.element==="Light");assert.equal(light.length,22);for(const c of light)assert.ok(illustratedIds.includes(c.id))});

test("all active Dragon forms have reviewed illustrations",()=>{const dragon=E.activeCreatures.filter(c=>c.element==="Dragon");assert.equal(dragon.length,19);for(const c of dragon)assert.ok(illustratedIds.includes(c.id))});


test("all active creature forms have reviewed illustrations",()=>{const active=E.activeCreatures.map(c=>c.id).sort((a,b)=>a-b);assert.ok(active.every(id=>illustratedIds.includes(id)));assert.equal(illustratedIds.length,396);assert.equal(E.activeCreatures.filter(c=>c.element==="Venom").length,18);for(const c of E.activeCreatures)assert.match(art(c),new RegExp("data-illustrated-creature=\\\""+c.id+"\\\""))});

test("single abilities and permanent training across the full roster",()=>{
 const families=E.activeCreatures.filter(c=>c.stage===1);
 assert.equal(families.filter(c=>E.growthInfo(c)).length,28);
 assert.equal(E.passiveInfo,undefined);assert.equal(E.signatureInfo,undefined);
 for(const c of E.catalog){
   const text=E.describeAbility(c.id);assert.ok(!/Signature|Family passive|undefined|NaN/.test(text),c.name);
   const next=E.catalog.find(z=>z.family===c.family&&z.stage===c.stage+1);if(next&&E.growthInfo(c))assert.ok(E.growthInfo(next).amount>=E.growthInfo(c).amount);
 }
 for(const a of E.catalog)for(const b of E.catalog)if(E.levelPowerRank(a)<E.levelPowerRank(b))assert.ok(a.attack<b.attack&&a.defense<b.defense&&a.hp<b.hp&&a.cd>b.cd);
});
test("training is positional, capped, permanent and only settles once",()=>{
 const c=f=>E.catalog.find(c=>c.family===f&&c.stage===1);
 let s=E.start("train",4);s.team=Array(12).fill(null);s.team[0]=E.unit(s,c(3).id);s.team[2]=E.unit(s,c(113).id);s.team[4]=E.unit(s,c(10).id);s.team[6]=E.unit(s,c(222).id);
 const expectedTraining=E.growthInfo(c(113)).amount;let p=E.growthPlan(s,false);assert.ok(p.some(x=>x.source===2&&x.target===0&&x.stat==="attack"&&x.amount===expectedTraining));assert.ok(p.some(x=>x.source===4&&x.target===2&&x.stat==="hp"));assert.ok(!p.some(x=>x.source>=6||x.target>=6));
 const enemy={team:[makeUnit(3,-1,4000)],trainer:4},b=E.battle(s,enemy,"train");assert.ok(!b.log.some(e=>e.type==="cast"&&["0:2","0:4"].includes(e.from)));assert.deepEqual(b,E.battle(s,enemy,"train"));
 s.pending={enemy,result:b};s.phase="result";s=JSON.parse(JSON.stringify(s));let before=s.team[0].attack;assert.ok(E.valid(s));assert.ok(E.settle(s));assert.equal(s.team[0].attack,before+expectedTraining);assert.equal(E.settle(s),false);assert.equal(s.team[0].attack,before+expectedTraining);
 let q=E.start("cap",4);q.team=Array(12).fill(null);q.team[0]=E.unit(q,c(3).id);for(let i=1;i<6;i++)q.team[i]=E.unit(q,c(143).id+2);
 let plan=E.growthPlan(q,true);assert.equal(Math.max(...q.team.slice(0,6).map((_,i)=>plan.filter(x=>x.target===i).reduce((n,x)=>n+x.amount,0))),30);
 let v=E.start("victory-growth",4);v.team[0]=E.unit(v,c(172).id);assert.equal(E.growthPlan(v,false).length,0);assert.equal(E.growthPlan(v,true)[0].amount,E.growthInfo(c(172)).amount);
 v.phase="result";v.pending={enemy,result:{win:true,hp:[1,0],duration:1,log:[]}};assert.ok(E.settle(v));assert.equal(v.team[0].attack,0,"old saved result grants no retroactive training");
});
test("trained stats remain when evolving or moving a carry",()=>{
 let s=E.start("trained-merge",7);s.team=Array(12).fill(null);s.team[0]=E.unit(s,3);s.team[0].attack=8;s.team[6]=E.unit(s,3);s.team[6].hp=12;s.team[7]=E.unit(s,3);
 E.autoMerge(s);assert.equal(s.team[0].id,4);assert.equal(s.team[0].attack,8);assert.equal(s.team[0].hp,12);assert.ok(E.move(s,0,2));assert.equal(s.team[2].attack,8);
});

test("every four-element expedition offers a growth option and high-tier area effects resolve on real targets",()=>{
 const noGrowth=E.creaturePacks.filter(p=>!E.runCreatures({packIds:[p.id]}).some(c=>c.stage===1&&E.growthInfo(c)));assert.ok(noGrowth.length<4);
 const c=f=>E.catalog.find(c=>c.family===f&&c.stage===1);
 const enemy={team:Array.from({length:6},()=>makeUnit(3,-1,4000)),trainer:4};
 for(const [f,kind,count] of [[52,"burn",6],[88,"shock",3],[111,"freeze",2],[196,"poison",3]]){
   const p={team:[makeUnit(c(f).id+2,-1,4000)],trainer:4},b=E.battle(p,enemy,"area"+f),cast=b.log.find(e=>e.type==="cast"&&e.from==="0:0");
   assert.ok(cast);assert.equal(new Set(b.log.filter(e=>e.from==="0:0"&&e.t===cast.t&&e.type===kind&&e.statusUntil).map(e=>e.to)).size,count);
   assert.ok(!b.log.some(e=>e.type==="signature"||e.type==="passive"));
 }
});

test("large flat health is intrinsic at every stage and does not multiply stored upgrades",()=>{
 const base={tank:123,damage:103,assassin:101,controller:103,healer:105,support:103,summoner:103};
 for(const c of E.catalog){
   const previous=base[c.role]+44*E.levelPowerRank(c)+5*(c.stage-1);
   assert.equal(c.hp,previous+100,c.name);
   const owner={trainer:4,team:[makeUnit(c.id,-1,17)]};
   assert.equal(E.creatureStats(owner,owner.team[0],0).maxHealth,c.hp+17);
 }
 const summoner=E.catalog.find(c=>c.ability==="rally"&&c.stage===1),owner={trainer:4,team:[makeUnit(summoner.id,-1,2000)]};
 const result=E.battle(owner,{trainer:4,team:[makeUnit(3,-1,2000)]},"flat-hp-summon");
 const rally=result.log.find(x=>x.ability==="rally");
 assert.ok(rally);assert.equal(rally.to,"0:0");assert.equal(rally.stacks,E.abilityValues(summoner,summoner.attack,4).amount);assert.deepEqual(Object.keys(result.final).sort(),["0:0","1:0"]);
});
test("authoritative final snapshots match health totals without extra combatants",()=>{
 for(let i=0;i<80;i++){
   const p=E.ai("snapshot-p"+i,1+i%20,i%6),q=E.ai("snapshot-q"+i,1+i%20,i%6),r=E.battle(p,q,i);
   for(let side=0;side<2;side++)assert.equal(Object.entries(r.final).filter(([key])=>key.startsWith(side+":")).reduce((n,[,v])=>n+v.stats.health,0),r.hp[side]);
   for(const [key,v] of Object.entries(r.final)){assert.ok(v.stats.health>=0);assert.equal(v.summon,undefined)}
   assert.deepEqual(r.final,E.battle(p,q,i).final);
 }
});

test("all creature ability descriptions are short, quantified and consistent with their chips",()=>{
 const wyrm=E.activeCreatures.find(c=>c.name==="WyrmBird");assert.ok(wyrm);assert.equal(E.describeAbility(wyrm.id),"Gain "+(7+4*E.rarity.indexOf(wyrm.rarity))+" thorns this battle.");
 const o={trainer:4};for(const c of E.catalog){
   const u={id:c.id,equip:-1},desc=E.describeAbility(c.id,u,o),preview=E.abilityPreview(o,u);
   assert.equal(preview.detail,desc,c.name);
   assert.ok(desc.length<=120&&desc.length>=12,c.name+": "+desc);
   assert.ok(!/raw damage|before target|conditional synergy|ability attack power|undefined|NaN/.test(desc),c.name);
   if(c.ability==="train"){let v=E.growthInfo(c);assert.ok(desc.includes("+"+v.amount+(["power","tempo"].includes(v.stat)?"%":"")+" permanent "));assert.ok(desc.startsWith(v.trigger==="victory"?"On victory":"After battle"))}
 }
 const reflect=E.activeCreatures.find(c=>c.ability==="reflect"&&c.castCount>1);
 assert.match(E.describeAbility(reflect.id),/^Give \d+ thorns to up to \d+ frontline allies/);
});

test("every trainer definition has its own stable illustrated portrait",()=>{assert.deepEqual([...illustratedTrainerIds],E.trainers.map((_,i)=>i));for(const id of illustratedTrainerIds){const svg=portrait(id);assert.ok(svg.includes('data-illustrated-trainer="'+id+'"'));assert.ok(svg.includes('href="./assets/trainers/'+String(id).padStart(3,"0")+'.webp"'));}for(const id of E.trainerIds)assert.ok(illustratedTrainerIds.includes(id));assert.match(portrait(-1),/<svg/)});

 test("new tank training targets highest permanent HP, ignores trainers and respects caps",()=>{
 const c=f=>E.catalog.find(c=>c.family===f&&c.stage===1);
 const s=E.start("tank-growth",0);s.team=Array(12).fill(null);
 s.team[0]=E.unit(s,c(3).id);s.team[1]=E.unit(s,c(4).id);s.team[1].hp=100;
 s.team[2]=E.unit(s,c(103).id);s.team[3]=E.unit(s,c(165).id);s.team[3].hp=999;
 s.team[4]=E.unit(s,c(89).id);s.team[6]=E.unit(s,c(15).id);s.team[6].hp=9999;
 const loss=E.growthPlan(s,false),win=E.growthPlan(s,true);
 assert.ok(loss.some(x=>x.source===2&&x.target===3&&x.stat==="hp"&&x.amount===23));
 assert.ok(loss.some(x=>x.source===4&&x.target===4&&x.stat==="defense"));
 assert.ok(!loss.some(x=>x.source===3));assert.ok(win.some(x=>x.source===3&&x.target===1&&x.stat==="defense"));
 assert.match(E.describeAbility(c(103).id),/highest-HP/);
 });
 test("strategic formations preserve units, determinism, and improve reachable training",()=>{
 const c=f=>E.catalog.find(c=>c.family===f&&c.stage===1);
 const s=E.start("strategic",0);const units=[3,10,113,22,15,103].map(f=>E.unit(s,c(f).id));
 const arranged=E.strategicFormation(units,0,3);assert.equal(arranged.length,6);assert.ok(arranged[0]);
 assert.deepEqual(arranged.filter(Boolean).map(x=>x.id).sort((a,b)=>a-b),units.map(x=>x.id).sort((a,b)=>a-b));
 assert.deepEqual(arranged,E.strategicFormation(units,0,3));assert.ok(E.growthPlan({team:arranged},true).some(g=>g.source!==g.target));
 assert.ok(E.strategicUnitValue({...units[0],attack:40})>E.strategicUnitValue(units[0]));
 for(const p of E.creaturePacks)assert.ok(p.theme.includes(" · "));
 });

test("new tactical encounters preserve old selection and apply choices atomically",()=>{
 const found=new Map();for(let i=0;i<2000&&found.size<3;i++){const s=E.startExpedition("tactical-"+i,0,0);s.day=6;s.phase="encounter";s.gold=30;s.lives=5;s.team[0]=E.unit(s,3);s.team[1]=E.unit(s,18);s.team[1].hp=100;s.team[6]=E.unit(s,0,6);s.team[6].attack=10;s.team[6].defense=4;s.team[6].hp=20;const e=E.encounterInfo(s);if(["Training grounds","Ancient altar","Wandering apothecary"].includes(e[0]))found.set(e[0],s)}assert.equal(found.size,3);
 for(const [name,s] of found){assert.ok(E.valid(s));const saved=JSON.parse(JSON.stringify(s));assert.deepEqual(E.encounterInfo(saved),E.encounterInfo(s));delete saved.encounterRevision;assert.ok(!["Training grounds","Ancient altar","Wandering apothecary"].includes(E.encounterInfo(saved)[0]));for(let i=0;i<3;i++){const q=JSON.parse(JSON.stringify(s));assert.ok(E.canEncounter(q,i));assert.ok(E.encounter(q,i));assert.equal(E.encounter(q,i),false);assert.ok(E.valid(q));if(name==="Training grounds"&&i===1){assert.equal(q.gold,18);assert.equal(q.team[1].hp,128)}if(name==="Ancient altar"&&i===0){assert.equal(q.team[6],null);assert.equal(q.gold,30);assert.equal(q.team[0].attack+q.team[1].attack,8);assert.equal(q.team[0].hp+q.team[1].hp,122)}}}
 const blocked=JSON.parse(JSON.stringify(found.get("Training grounds")));blocked.gold=0;const snapshot=JSON.stringify(blocked);assert.equal(E.encounter(blocked,0),false);assert.equal(JSON.stringify(blocked),snapshot);
 const noReserve=JSON.parse(JSON.stringify(found.get("Ancient altar")));noReserve.team[6]=null;const before=JSON.stringify(noReserve);assert.equal(E.encounter(noReserve,0),false);assert.equal(JSON.stringify(noReserve),before);
});
test("settlement uses recorded growth not retroactive catalog training",()=>{
 const s=E.start("old-result-growth");s.team[0]=E.unit(s,3);const c=E.catalog.find(x=>x.family===89&&x.stage===1);s.team[1]=E.unit(s,c.id);s.phase="result";s.pending={enemy:{focus:"test"},result:{win:true,hp:[1,0],duration:1,growth:[]}};assert.ok(E.growthPlan(s,true).length);assert.ok(E.settle(s));assert.equal(s.team[1].defense,0);
 const q=E.start("bounded-recorded-growth");q.team[0]=E.unit(q,3);q.team[1]=E.unit(q,c.id);q.phase="result";q.pending={enemy:{focus:"test"},result:{win:true,hp:[1,0],duration:1,growth:[{source:1,target:0,sourceId:c.id,targetId:3,stat:"hp",amount:9999},{source:1,target:0,sourceId:c.id,targetId:3,stat:"hp",amount:9},{source:1,target:0,sourceId:c.id,targetId:3,stat:"__proto__",amount:100}]}};assert.ok(E.settle(q));assert.equal(q.team[0].hp,E.growthCaps.hp);assert.equal(E.settle(q),false);
});

test("codex groups complete families by base element, stable rarity and stage",()=>{
 const sorted=E.codexCreatures,original=E.activeCreatures,bases=new Map(E.catalog.filter(c=>c.stage===1).map(c=>[c.family,c])),baseElement=c=>bases.get(c.family).element;
 assert.equal(sorted.length,294);assert.equal(new Set(sorted.map(c=>c.id)).size,294);
 assert.deepEqual([...sorted].map(c=>c.id).sort((a,b)=>a-b),original.map(c=>c.id).sort((a,b)=>a-b));
 assert.deepEqual([...new Set(sorted.map(baseElement))],E.types);
 assert.deepEqual(sorted.slice(0,5).map(c=>c.id),[0,1,2,120,121]);
 assert.ok(sorted.every((c,i)=>i===0||E.types.indexOf(baseElement(c))>=E.types.indexOf(baseElement(sorted[i-1]))));
 const seen=new Set();let family=-1,priorRank=-1,priorStage=0,element=null;
 for(const c of sorted){if(baseElement(c)!==element){element=baseElement(c);priorRank=-1}if(c.family!==family){assert.ok(!seen.has(c.family));seen.add(c.family);assert.ok(c.baseRank>=priorRank);priorRank=c.baseRank;family=c.family;priorStage=0}assert.ok(c.stage>=priorStage);priorStage=c.stage}
 assert.equal(sorted.find(c=>c.id===121).element,"Shadow");
 assert.ok(original.every((c,i)=>i===0||original[i-1].id<c.id));
 for(const c of E.catalog){assert.equal(c.name,bases.get(c.family).name);assert.ok(c.legacyName);assert.ok(!/ (Ascendant|Sovereign)$/.test(c.name));}
 assert.equal(new Set([...bases.values()].map(c=>c.name)).size,bases.size);
 assert.notEqual(E.creatures[120].branch,E.creatures[121].branch);
});

test("equipment and item artwork has stable IDs and shared emblem aliases",()=>{
 assert.deepEqual([...illustratedEquipmentIds],Array.from({length:51},(_,i)=>i));for(let id=51;id<57;id++)assert.match(emblem(id),new RegExp('data-vector-relic="'+id+'"'));
 assert.deepEqual([...illustratedItemIds],Array.from({length:E.items.length},(_,i)=>i));
 for(const [kind,folder,defs,ids] of [["equip","equipment",E.equipment,illustratedEquipmentIds],["item","items",E.items,illustratedItemIds]])for(let i=0;i<defs.length;i++){const svg=emblem(i,kind);assert.equal(svg,emblem(i,folder));assert.match(svg,/<svg/);assert.equal(svg.includes('data-illustrated-'+folder+'="'+i+'"'),ids.includes(i));if(ids.includes(i))assert.ok(svg.includes('href="./assets/'+folder+'/'+String(i).padStart(3,"0")+'.webp"'))}
});

test("reduced flat health applies once to all forms and boss base stats",()=>{
 assert.equal(E.creatures[0].hp,201);assert.equal(E.creatures[1].hp,250);assert.equal(E.creatures[2].hp,299);
 for(const c of E.catalog){assert.ok(c.hp>=201);}
 const s=E.start("health-upgrade",4);s.team[0]=E.unit(s,0);s.team[0].hp=150;assert.equal(E.openingStats(s,s.team[0],0).health,351);
 const reloaded=JSON.parse(JSON.stringify(s));assert.ok(E.valid(reloaded));assert.equal(reloaded.team[0].hp,150);assert.equal(E.openingStats(reloaded,reloaded.team[0],0).health,351);
 for(let region=0;region<6;region++){const b=E.bossTeam("hp-boss-"+region,5,region,"Classic");assert.ok(b);for(const u of b.team.filter(Boolean)){const owner={...b,trainer:4};assert.equal(E.openingStats(owner,u).health,E.whole(E.creatures[u.id].hp+u.hp+E.effectValue(owner,u,"hp")));}}
});

test("mentorship gives permanent flat attack to adjacent allies and survives merge",()=>{
 const base=f=>E.catalog.find(c=>c.family===f&&c.stage===1);
 const s=E.start("mentor",7);s.team=Array(12).fill(null);
 s.team[0]=E.unit(s,base(0).id);s.team[1]=E.unit(s,base(37).id);s.team[2]=E.unit(s,base(41).id);s.team[3]=E.unit(s,base(189).id);s.team[4]=E.unit(s,base(3).id);s.team[6]=E.unit(s,base(0).id);
 const first=E.growthInfo(base(41)).amount,second=E.growthInfo(base(189)).amount;const plan=E.growthPlan(s,false);assert.deepEqual(plan.map(x=>[x.source,x.target,x.stat,x.amount]),[[2,0,"attack",first],[2,3,"attack",first],[2,4,"attack",first],[3,1,"attack",second],[3,2,"attack",second]]);
 const enemy={team:[makeUnit(3,-1,8000)],trainer:4};const before=E.describeAbility(s.team[0].id,s.team[0],s);
 const result=E.battle(s,enemy,"mentor");s.phase="result";s.pending={enemy,result};const saved=JSON.parse(JSON.stringify(s));assert.ok(E.valid(saved));assert.ok(E.settle(saved));assert.equal(saved.team[0].attack,first);assert.equal(saved.team[1].attack,second);assert.equal(saved.team[4].attack,first);assert.equal(saved.team[6].attack,0);
 assert.ok(E.describeAbility(saved.team[0].id,saved.team[0],saved)!==before);assert.equal(E.settle(saved),false);
 saved.phase="prep";saved.team[6].power=20;saved.team[7]=E.unit(saved,saved.team[0].id);assert.ok(E.merge(saved,0));assert.equal(saved.team[0].attack,first);assert.equal(saved.team[0].power,20);assert.ok(E.valid(saved));saved.team[0].power=301;assert.equal(E.valid(saved),false);
});
test("ability power and invested attack strengthen real damage and status casts",()=>{
 const burn=E.creatures[0],owner={trainer:4,team:[makeUnit(0,-1,5000)]},enemy={trainer:4,team:[makeUnit(3,-1,5000)]};
 const a=E.abilityValues(burn,burn.attack,4),b=E.abilityValues(burn,burn.attack+30,4,0,50);assert.ok(b.amount>a.amount*2);
 const boosted={...owner,team:[{...owner.team[0],attack:30,power:50}]};const r=E.battle(boosted,enemy,"power");
 assert.ok(r.log.some(x=>x.from==="0:0"&&x.type==="burn"&&x.n===b.amount));assert.match(E.describeAbility(0,boosted.team[0],boosted),new RegExp(b.amount+"/s"));
 const damage=E.creatures[9];assert.ok(E.abilityValues(damage,damage.attack,4,0,50).amount>E.abilityValues(damage,damage.attack,4).amount);
 for(const c of E.activeCreatures.filter(c=>c.stage===1)){const next=E.catalog.find(x=>x.family===c.family&&x.stage===2);assert.ok(next.attack-c.attack>=2);assert.ok(next.hp-c.hp>=9);assert.ok(next.defense-c.defense>=1);if(c.rarity!==next.rarity){assert.ok(next.attack-c.attack>=9);assert.ok(next.hp-c.hp>=49);assert.ok(next.defense-c.defense>=7)}}
});

test("elemental training is capped per round and across the expedition, old saves remain valid",()=>{
 const s=E.start("mentor-cap",4);s.team=Array(12).fill(null);const mentor=E.catalog.find(c=>c.family===41&&c.stage===3);
 s.team[0]=E.unit(s,0);for(let i=1;i<6;i++)s.team[i]=E.unit(s,mentor.id);
 assert.equal(E.growthPlan(s,true).filter(x=>x.target===0).reduce((n,x)=>n+x.amount,0),30);assert.ok(E.valid(s));
 s.team[0].attack=99995;const awards=E.growthPlan(s,true);assert.equal(awards.filter(x=>x.target===0).reduce((n,x)=>n+x.amount,0),5);
 s.phase="result";s.pending={enemy:{focus:"cap",team:[]},result:{win:true,hp:[1,0],duration:1,growth:awards,log:[]}};
 assert.ok(E.settle(s));assert.equal(s.team[0].attack,100000);assert.equal(E.growthPlan(s,true).filter(x=>x.target===0).length,0);
});
test("regional AI buys scoped permanent investments deterministically",()=>{
 let invested=0;for(let i=0;i<30;i++){let a=E.ai("ai-invest-"+i,12,5);let b=E.ai("ai-invest-"+i,12,5);assert.deepEqual(a,b);invested+=Object.values(a.blessings||{}).reduce((n,x)=>n+x,0);}
 assert.ok(invested>0);
});

test("every element has a specialized mentor with available compatible recruits",()=>{
 const mentors=E.activeCreatures.filter(c=>c.stage===1&&E.growthInfo(c)?.target==="element");
 assert.equal(mentors.length,15);assert.deepEqual([...new Set(mentors.map(c=>c.element))].sort(),[...E.types].sort());
 for(const mentor of mentors){const target=E.activeCreatures.find(c=>c.stage===1&&E.elementTrainingTarget(mentor,c));assert.ok(target,mentor.name);
 const wrong=E.activeCreatures.find(c=>c.stage===1&&c.element!==mentor.element&&c.ability!=="train"),s=E.start("mentor-all:"+mentor.id,4);
 s.team[0]=E.unit(s,target.id);s.team[1]=E.unit(s,wrong.id);s.team[2]=E.unit(s,mentor.id);s.team[6]=E.unit(s,target.id);
 const plan=E.growthPlan(s,true);assert.ok(plan.some(x=>x.source===2&&x.target===0));assert.ok(!plan.some(x=>x.source===2&&[1,6].includes(x.target)));
 const advice=E.recruitmentAdvice(s,mentor.id);assert.ok(advice.targets.includes(target.name));assert.ok(!advice.targets.includes(wrong.name));
 }
});
test("wind mentorship grants flat defense and retains legacy cooldown investments",()=>{
 const mentor=E.activeCreatures.find(c=>c.family===116&&c.stage===1),target=E.activeCreatures.find(c=>c.stage===1&&E.elementTrainingTarget(mentor,c));
 let s=E.start("tempo",7);s.team[0]=E.unit(s,target.id);s.team[2]=E.unit(s,mentor.id);const before=E.creatureStats(s,s.team[0],0).cooldown;
 const amount=E.growthInfo(mentor).amount;const growth=E.growthPlan(s,false);assert.ok(growth.some(x=>x.stat==="defense"&&x.target===0&&x.amount===amount));
 s.phase="result";s.pending={enemy:{team:[],focus:"tempo"},result:{win:false,hp:[0,1],duration:1,log:[],growth}};assert.ok(E.settle(s));assert.equal(s.team[0].defense,amount);
 assert.equal(E.creatureStats(s,s.team[0],0).cooldown,before);s.phase="prep";s.team[6]=E.unit(s,target.id);s.team[6].tempo=28;s.team[7]=E.unit(s,target.id);s.team[7].tempo=4;assert.ok(E.merge(s,0));assert.equal(s.team[0].tempo,30);assert.equal(s.team[0].defense,amount);assert.ok(E.valid(JSON.parse(JSON.stringify(s))));s.team[0].tempo=31;assert.equal(E.valid(s),false);
});
test("build relics reward a carry, improve Rally and protect rear allies",()=>{
 const c=f=>E.activeCreatures.find(c=>c.family===f&&c.stage===1);
 let s=E.start("comet-training",4);s.team[0]=E.unit(s,c(0).id);s.team[2]=E.unit(s,c(41).id);s.team[0].attack=20;
 const a=E.growthPlan(s,true).find(x=>x.stat==="attack");assert.equal(a.amount,6);assert.ok(E.grant(s,"equip",14));assert.equal(E.growthPlan(s,true).find(x=>x.stat==="attack").amount,8);
 const summoner=c(127),p={trainer:4,team:[{...makeUnit(summoner.id,-1,1000,100)}]},q={trainer:4,team:[makeUnit(3,-1,10000)]},base=E.battle(p,q,"inherit").log.find(x=>x.ability==="rally"),enhanced=E.battle({...p,blessings:{"equip:27":1}},q,"inherit").log.find(x=>x.ability==="rally");assert.ok(base&&enhanced);assert.equal(enhanced.stacks-base.stacks,4);
 const attacker={trainer:4,team:[makeUnit(0,-1,1000,50)]},defender={trainer:4,team:[makeUnit(3,-1,1000),null,null,null,makeUnit(12,-1,1000)],blessings:{"equip:44":1}};
 const guard=E.battle(attacker,defender,"guard").log.find(x=>x.type==="guard bond");assert.ok(guard&&guard.from==="1:0"&&guard.to==="1:4");
});
test("phoenix boss rebirth happens exactly once and recorded final snapshots remain authoritative",()=>{
 const enemy=E.bossTeam("rebirth",5,1,"Classic"),p={trainer:4,team:[makeUnit(3,-1,5000,2000)]};
 const r=E.battle(p,enemy,"rebirth");assert.equal(r.log.filter(x=>x.type==="boss: Phoenix rebirth").length,1);assert.ok(r.log.some(x=>x.type==="revive"&&x.to==="1:1"));
 assert.deepEqual(r,E.battle(p,enemy,"rebirth"));
 for(let side=0;side<2;side++)assert.equal(Object.entries(r.final).filter(([k])=>k.startsWith(side+":")).reduce((n,[,v])=>n+v.stats.health,0),r.hp[side]);
});

test("regional enemy themes remain valid at every day and through Endless awakenings",()=>{
 for(let region=0;region<E.regions.length;region++)for(let day of [1,5,10,20,40]){
   const s=E.startExpedition("regions:"+day,0,region),q=E.ai("regional-ai:"+day,day,region);
   const ids=E.regionalEnemyPacks(region);
   assert.deepEqual(q.packIds,ids);assert.ok(q.team.some(Boolean));assert.ok(q.team.filter(Boolean).every(u=>E.packCreature({packIds:ids},u.id)));
   assert.deepEqual(q,E.ai("regional-ai:"+day,day,region));
   s.mode="Endless";s.endlessBaseline={wins:10,battles:0};s.history=Array(15).fill({win:true});const a=E.enhanceEndless(q,s);
   assert.ok(a.team.filter(Boolean).every(u=>E.packCreature({packIds:ids},u.id)));
   assert.deepEqual(E.scaleOpponent(q,region,250),E.scaleOpponent(q,0,250));
 }
});
test("existing pending battles and player investment survive the regional theme update",()=>{
 const s=E.startExpedition("legacy-region",0,5);s.team[0]=E.unit(s,0);s.team[0].attack=123;s.team[0].power=30;
 const p=E.fight(s);p.enemy.difficulty=205;const before=JSON.stringify(s);const restored=JSON.parse(before);assert.ok(E.valid(restored));assert.equal(JSON.stringify(restored),before);assert.ok(E.settle(restored));assert.equal(restored.team[0].attack,123);assert.equal(restored.team[0].power,30);
});

test("retired Draft cannot start but archived runs retain purchases and settle normally",()=>{
 const s=legacyDraft("archived-draft",0,2,["element-fire","element-water","element-ice","element-light"]);
 assert.ok(E.buy(s,0));assert.ok(E.buy(s,1));assert.equal(s.draft,2);assert.equal(E.canBuy(s,2),false);assert.equal(E.reroll(s),false);
 const archived=JSON.parse(JSON.stringify(s));assert.ok(E.valid(archived));E.migrate(archived);assert.equal(archived.mode,"Draft");assert.equal(archived.draft,2);
 assert.ok(E.fight(archived));const pending=JSON.parse(JSON.stringify(archived));assert.ok(E.valid(pending));assert.ok(E.settle(pending));assert.equal(pending.mode,"Draft");assert.equal(pending.day,2);assert.equal(pending.draft,0);assert.ok(pending.shop.every(o=>!o||o.kind==="unit"&&o.price===0));
 assert.ok(E.valid(pending));assert.equal(E.canEndless(pending),false);
 const fresh=E.startExpedition("classic-new",0,2);assert.equal(fresh.mode,"Classic");assert.equal(fresh.packIds.length,4);assert.equal(fresh.free,1);
});

function profileFixture(run=null){return {xp:0,records:[],collection:[],rating:1000,run}}
test("Expedition gives exactly-once XP and collects acquisitions including consumed items",()=>{
 const s=E.startExpedition("profile-xp",0,0,"Expedition");const p=profileFixture(s);
 assert.equal(E.profileLevel(p),1);assert.equal(E.profileProgress(p).trainer.filter(t=>t.unlocked).length,5);
 const offer=s.shop.findIndex(o=>o?.kind==="unit"&&E.canBuy(s,s.shop.indexOf(o)));assert.ok(E.buy(s,offer));
 assert.ok(E.grant(s,"equip",0));assert.ok(E.grant(s,"item",4));
 assert.ok(E.syncProfile(p,s));assert.deepEqual(p.relicCollection,[0]);assert.deepEqual(p.itemCollection,[4]);assert.equal(p.xp,0);
 s.team[0].attack=10000;s.team[0].hp=10000;assert.ok(E.fight(s));assert.ok(E.syncProfile(p,s));assert.equal(p.xp,0);assert.ok(E.settle(s));
 assert.ok(s.history[0].win);assert.ok(E.syncProfile(p,s));assert.equal(p.xp,25);assert.equal(s.xpCursor,1);
 assert.ok(E.syncProfile(p,s));assert.equal(p.xp,25);
 const restored=JSON.parse(JSON.stringify(p));assert.ok(E.valid(restored.run));assert.ok(E.validProfileProgress(restored));E.syncProfile(restored,restored.run);assert.equal(restored.xp,25);
 assert.ok(E.recordExpedition(restored,restored.run,true));assert.equal(restored.xp,25);assert.equal(restored.records.length,1);assert.equal(E.recordExpedition(restored,restored.run,true),false);assert.equal(restored.records.length,1);
 const losing=E.startExpedition("lose-xp");losing.team[0]=E.unit(losing,0);losing.phase="result";losing.pending={enemy:{focus:"fixture",team:[]},result:{win:false,hp:[0,1],duration:1,log:[]}};assert.ok(E.settle(losing));const lossProfile=profileFixture(losing);E.syncProfile(lossProfile,losing);assert.equal(lossProfile.xp,10);
 const old=E.start("legacy-expedition");old.team[0]=E.unit(old,0);old.phase="victory";old.wins=10;old.history=Array.from({length:10},()=>({win:true}));const oldProfile=profileFixture(old);oldProfile.xp=300;assert.ok(E.recordExpedition(oldProfile,old));assert.equal(oldProfile.xp,550);assert.equal(E.recordExpedition(oldProfile,old),false);assert.equal(oldProfile.xp,550);
});
test("Sandbox and retired modes cannot unlock new-run challenges or profile rewards",()=>{
 const sandbox=legacySandbox("sandbox-profile",16,5),p=profileFixture(sandbox),before=JSON.stringify(p);
 sandbox.team[0]=E.unit(sandbox,0);sandbox.discovered.push(0);assert.ok(E.grant(sandbox,"equip",0));sandbox.history.push({win:true,boss:"root",synergies:["wildfire"]});
 const prior=JSON.stringify(p);assert.equal(E.syncProfile(p,sandbox),false);assert.equal(E.recordExpedition(p,sandbox),false);assert.equal(JSON.stringify(p),prior);
 assert.equal(E.trainerUnlocked(p,16),false);assert.equal(E.selectCosmetic(p,"title","challenge-guardian"),false);
 for(const opts of [{challenge:"guardian"},{masteryEncounter:true}]){let rejected=false;try{E.startExpedition("illegal",0,0,"Sandbox",false,opts)}catch{rejected=true}assert.ok(rejected)}
 const archived=E.start("old-gauntlet");archived.mode="Boss Rush";assert.ok(E.valid(archived));assert.equal(E.expeditionBossMode(archived),"Boss Rush");
});
test("Guardian Gauntlet is a real rotating challenge inside Expedition and records all six wins",()=>{
 const s=E.startExpedition("guardian-challenge",0,2,"Expedition",false,{challenge:"guardian"}),p=profileFixture(s);
 assert.equal(s.mode,"Classic");assert.equal(E.expeditionBossMode(s),"Boss Rush");
 s.team[0]=E.unit(s,0);s.team[0].attack=30000;s.team[0].hp=30000;let ids=[];
 for(let day=1;day<=20;day++){assert.equal(s.day,day);if(s.phase==="encounter"){const choice=[0,1,2].find(i=>E.canEncounter(s,i));assert.ok(E.encounter(s,choice))}
 const result=E.fight(s);assert.ok(result.result.win);assert.equal(result.enemy.boss,E.bosses[(2+day-1)%6].id);ids.push(result.enemy.boss);assert.ok(E.settle(s));assert.ok(E.chooseGuardianReward(s,E.guardianRewardChoices(s)[0]));if(s.phase==="milestone")assert.ok(E.chooseMilestone(s,E.milestoneChoices(s)[0].id));E.syncProfile(p,s)}
 assert.equal(s.phase,"victory");assert.equal(new Set(ids).size,6);assert.equal(p.xp,500);assert.ok(E.recordExpedition(p,s));assert.equal(p.xp,500);assert.equal(p.records[0].guardians.length,6);assert.equal(E.profileProgress(p).regional[2].wins,0);assert.equal(E.profileProgress(p).challenges.find(x=>x[0]==="guardian")[2],6);assert.ok(E.selectCosmetic(p,"title","challenge-guardian"));
 assert.ok(E.endless(s));assert.equal(s.mode,"Endless");assert.equal(E.expeditionBossMode(s),"Endless");assert.equal(s.xpCursor,20);
 if(s.phase==="encounter")assert.ok(E.encounter(s,[0,1,2].find(i=>E.canEncounter(s,i))));assert.ok(E.fight(s));assert.ok(E.settle(s));if(s.phase==="guardianReward")assert.ok(E.chooseGuardianReward(s,E.guardianRewardChoices(s)[0]));E.syncProfile(p,s);assert.equal(p.xp,525);assert.ok(E.recordExpedition(p,s,true));assert.equal(p.records.length,2);assert.equal(p.records[1].wins,1);assert.equal(p.records[1].battles,1);assert.equal(p.xp,525);
});
test("regional, elemental, trainer and challenge rewards derive from verified records",()=>{
 const p=profileFixture();assert.equal(E.trainerUnlocked(p,9),false);p.xp=200;assert.equal(E.trainerUnlocked(p,9),true);assert.equal(E.trainerUnlocked(p,16),false);
 p.records.push({mode:"Classic",wins:10,trainer:"Timekeeper",region:"Emerald Wilds",tracked:true,battleElements:["Fire"],commonOnly:true,summon:true,revive:true,maxAttack:201,relicSetCount:3});
 assert.ok(E.trainerUnlocked(p,16));assert.equal(E.profileProgress(p).regional[0].wins,1);assert.ok(E.selectCosmetic(p,"emblem","emblem-0"));assert.equal(E.selectCosmetic(p,"palette","palette-0"),false);
 for(let i=0;i<19;i++)p.records.push({...p.records[0]});
 const q=E.profileProgress(p);assert.equal(q.regional[0].wins,20);assert.equal(q.elemental.find(x=>x.element==="Fire").wins,20);for(const id of ["common","purist","carry","undying","relic"]){let x=q.challenges.find(x=>x[0]===id);assert.ok(x[2]>=x[3],id)}
 for(const [kind,id] of [["palette","palette-0"],["arena","arena-0"],["title","title-0"],["title","element-fire"]])assert.ok(E.selectCosmetic(p,kind,id));
 assert.ok(E.validProfileProgress(p));assert.equal(E.cosmeticFor(p,"title").id,"element-fire");
 const fake={...p,records:[{mode:"Sandbox",wins:100,region:"Emerald Wilds",battleElements:["Fire"],commonOnly:true,tracked:true}]};assert.equal(E.profileProgress(fake).regional[0].wins,0);assert.equal(E.cosmeticFor(fake,"title").id,"default-title");
 let found=false;for(let i=0;i<200&&!found;i++){let s=E.startExpedition("shrine"+i,0,0,"Expedition",false,{masteryEncounter:true});s.day=3;s.phase="encounter";if(E.encounterInfo(s)[0].startsWith("Mastery shrine")){found=true;const old=E.startExpedition("shrine"+i,0,0);old.day=3;old.phase="encounter";assert.ok(!E.encounterInfo(old)[0].startsWith("Mastery shrine"));assert.ok(E.encounter(s,2));assert.ok(E.valid(s))}}assert.ok(found);
});

test("Gauntlet escort evolution and day pressure are optional and never leak to standard runs",()=>{
 for(let region=0;region<6;region++){
  const s=E.startExpedition("gauntlet-scaling",0,region,"Expedition",false,{challenge:"guardian"});s.day=9;s.team[0]=E.unit(s,0);
  const q=E.fight(s).enemy;assert.equal(q.gauntletScale,124);assert.equal(q.endlessDifficulty,100);assert.equal(q.team.filter(Boolean).length,4);assert.ok(q.team.filter(Boolean).every(u=>E.creatures[u.id].stage>=3));
  const standard=E.startExpedition("gauntlet-scaling",0,region);standard.day=9;standard.team[0]=E.unit(standard,0);const normal=E.fight(standard).enemy;assert.equal(normal.gauntletScale,undefined);assert.equal(normal.boss,undefined);
 }
});

test("shop advances every odd day, preserves existing tiers and catches up without spending",()=>{
 const s=E.startExpedition("quick-tier",0,0);
 assert.deepEqual(Array.from({length:16},(_,i)=>E.automaticTier(i+1)),[0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7]);
 for(let day=1;day<=16;day++){s.day=day;E.refresh(s,true);assert.equal(E.shopTier(s),Math.min(7,Math.floor((day-1)/2)));assert.equal(E.nextTierDay(s),day>=15?null:3+2*Math.floor((day-1)/2))}
 const old=E.startExpedition("legacy-quick-tier",0,0);old.day=9;old.shopLevel=2;old.frozen=true;const offers=JSON.stringify(old.shop),gold=old.gold;assert.ok(E.syncEconomy(old));assert.equal(old.shopLevel,4);assert.equal(old.gold,gold);assert.equal(JSON.stringify(old.shop),offers);assert.equal(E.syncEconomy(old),false);assert.ok(E.valid(old));
 const unrestricted=E.start("early-high-rarity");unrestricted.day=7;E.refresh(unrestricted,true);const odds=E.shopOdds(unrestricted);assert.ok(odds.find(x=>x.rarity==="Legendary").percent>0);assert.equal(E.nextTierDay(unrestricted),9);
});

test("Coilwyrm advances the same amount for eligible allies after simultaneous casts, never postpones ready casts",()=>{
 const coil=E.creatures[44],v=E.abilityValues(coil,coil.attack,4);
 assert.equal(v.advance,1.4);assert.equal(v.radius,2);assert.match(E.describeAbility(coil.id),/up to 1\.4s/);
 const unit=id=>makeUnit(id,-1,10000);
 const p={trainer:4,team:[unit(0),unit(0),unit(44),unit(0),unit(0),unit(0)]},q={trainer:4,team:[unit(3)]};
 const b=E.battle(p,q,"coilwyrm-stage3");
 const first=b.log.find(x=>x.type==="cast"&&x.from==="0:2");assert.ok(first);
 const advances=b.log.filter(x=>x.type==="cast advance"&&x.from==="0:2"&&x.t===first.t);
 assert.deepEqual(advances.map(x=>x.to).sort(),["0:0","0:1","0:2","0:3","0:4","0:5"]);
 for(const a of advances){assert.equal(a.requested,v.advance);assert.equal(a.seconds,Math.min(v.advance,a.readyBefore-a.t));assert.ok(a.readyAfter>=a.t&&a.readyAfter<a.readyBefore);assert.equal(a.readyAfter,a.readyBefore-a.seconds);}
 for(const a of b.log.filter(x=>x.type==="cast advance")){assert.ok(a.seconds>0&&a.seconds<=a.requested+1e-9);assert.ok(a.readyAfter<=a.readyBefore);assert.ok(a.readyAfter>=a.t)}
 // The rear slot is two columns away from a front Coilwyrm; opposite rear lane is out of range.
 const front=E.battle({...p,team:[unit(44),unit(0),unit(0),unit(0),unit(0),unit(0)]},q,"coilwyrm-front");
 const event=front.log.find(x=>x.type==="cast"&&x.from==="0:0");const targets=front.log.filter(x=>x.type==="cast advance"&&x.from==="0:0"&&x.t===event.t).map(x=>x.to).sort();
 assert.deepEqual(targets,["0:0","0:1","0:2","0:3","0:4"]);
 assert.deepEqual(b,E.battle(p,q,"coilwyrm-stage3"));
});
test("haste clips to remaining charge without pushing a ready ally back",()=>{
 const p={trainer:4,team:[makeUnit(44,-1,10000),makeUnit(15,-1,10000)]},q={trainer:4,team:[makeUnit(3,-1,10000)]};
 const b=E.battle(p,q,"coil-clamp");const clipped=b.log.find(x=>x.type==="cast advance"&&x.seconds<x.requested);
 assert.ok(clipped);assert.equal(clipped.readyAfter,clipped.t);
 for(const a of b.log.filter(x=>x.type==="cast advance"))assert.ok(a.readyBefore>a.t&&a.readyAfter<=a.readyBefore);
});

test("level-adjusted power bands retain the established intrinsic strength and cooldown ordering",()=>{
 for(let rank=0;rank<6;rank++){
  const lower=E.catalog.filter(c=>E.levelPowerRank(c)===rank),higher=E.catalog.filter(c=>E.levelPowerRank(c)===rank+1);
  for(const key of ["attack","defense","hp"])assert.ok(Math.max(...lower.map(c=>c[key]))<Math.min(...higher.map(c=>c[key])),E.rarity[rank]+" "+key);
  assert.ok(Math.min(...lower.map(c=>c.cd))>Math.max(...higher.map(c=>c.cd)));
 }
});
test("same-ability potency and training retain level-adjusted power ordering with equal investments",()=>{
 for(const extra of [0,20,100])for(const power of [0,50,300]){
  const groups=new Map();
  for(const c of E.catalog){const key=c.ability==="train"?"train:"+E.growthInfo(c).stat:c.ability,rows=groups.get(key)||[];rows.push({c,rank:E.levelPowerRank(c),values:E.abilityValues(c,c.attack+extra,4,0,power)});groups.set(key,rows)}
  for(const rows of groups.values())for(const a of rows)for(const b of rows)if(a.rank<b.rank)for(const k of Object.keys(a.values))assert.ok(a.values[k]<=b.values[k]+1e-8,a.c.name+" > "+b.c.name+" "+k);
 }
});
test("rarity rebalance leaves invested stats additive and recorded battle settlement authoritative",()=>{
 const s=E.startExpedition("rarity-save",0,0);s.team[0]=E.unit(s,0);s.team[0].attack=80;s.team[0].hp=300;s.team[0].defense=12;s.team[0].power=50;
 const unit=JSON.parse(JSON.stringify(s.team[0]));const old=E.creatureStats(s,s.team[0],0);assert.equal(old.attack,E.creatures[0].attack+80);
 assert.ok(E.fight(s));const pending=JSON.stringify(s.pending);const restored=JSON.parse(JSON.stringify(s));assert.ok(E.valid(restored));assert.equal(JSON.stringify(restored.pending),pending);assert.ok(E.settle(restored));assert.deepEqual(restored.team[0],unit);
});

test("twenty-win expeditions award one persistent milestone choice after each fifth victory",()=>{
 const s=E.startExpedition("milestone-fixture",0,0);s.team[0]=E.unit(s,0);const p=profileFixture(s);
 assert.equal(E.winTarget(s),20);assert.equal(E.winTarget(E.start("legacy")),10);
 const choices=["warbanner","merchantpact","titanheart"];
 for(let n=1;n<=20;n++){
   if(s.phase==="encounter")assert.ok(E.encounter(s,[0,1,2].find(i=>E.canEncounter(s,i))));
   assert.equal(s.phase,"prep");s.phase="result";s.pending={enemy:{focus:"fixture",team:[]},result:{win:true,hp:[1,0],duration:1,log:[]}};
   assert.ok(E.settle(s));assert.equal(s.wins,n);assert.ok(E.valid(s));
   if(n%5===0&&n<20){
     assert.equal(s.phase,"milestone");assert.equal(E.milestoneChoices(s).length,3);assert.equal(E.canEndless(s),false);
     const copy=JSON.parse(JSON.stringify(s));assert.ok(E.valid(copy));assert.deepEqual(E.milestoneChoices(copy),E.milestoneChoices(s));
     const snapshot=JSON.stringify(s);assert.equal(E.chooseMilestone(s,"invalid"),false);assert.equal(JSON.stringify(s),snapshot);
     const before=E.creatureStats(s,s.team[0],0),income=E.incomeBreakdown(s,true).total,day=s.day,gold=s.gold;
     assert.ok(E.chooseMilestone(s,choices[n/5-1]));assert.equal(s.day,day+1);assert.ok(E.valid(s));assert.equal(E.chooseMilestone(s,choices[n/5-1]),false);
     const after=E.creatureStats(s,s.team[0],0);if(n===5)assert.equal(after.attack-before.attack,4);
     if(n===10)assert.equal(s.gold-gold,income+5);
     if(n===15)assert.equal(after.maxHealth-before.maxHealth,75);
   }else if(n<20)assert.notEqual(s.phase,"victory");
 }
 assert.equal(s.phase,"victory");assert.ok(E.canEndless(s));assert.ok(E.recordExpedition(p,s));assert.equal(p.records[0].winTarget,20);assert.equal(E.profileProgress(p).championships,1);
 assert.equal(E.isChampionship({mode:"Classic",wins:10,winTarget:20}),false);assert.equal(E.isChampionship({mode:"Classic",wins:10}),true);
 assert.ok(E.endless(s));assert.deepEqual(s.endlessBaseline,{wins:20,battles:20});assert.equal(E.milestoneEntries(s).length,3);assert.ok(E.valid(s));
 const recruit=E.unit(s,0),plain=E.start("plain",0);assert.equal(E.creatureStats(s,recruit).attack-E.creatureStats(plain,recruit).attack,4);
 const tampered=JSON.parse(JSON.stringify(s));tampered.milestoneBlessings[0]="titanheart";assert.equal(E.valid(tampered),false);
 const sandbox=legacySandbox("sandbox-milestone");assert.deepEqual(E.milestoneChoices(sandbox),[]);assert.equal(E.chooseMilestone(sandbox,"warbanner"),false);
});
test("flatter growth bands preserve all permanent training caps",()=>{
 for(const c of E.catalog){const v=E.growthInfo(c);if(!v)continue;const rank=E.levelPowerRank(c),step=c.stage-1;
 const expected={attack:4+2*rank+Math.min(step,1),defense:3+2*rank+Math.min(step,1),hp:16+7*rank+2*Math.min(step,1)};assert.ok(v.amount>=expected[v.stat]&&v.amount<=expected[v.stat]+(v.stat==="hp"?2:1),c.name+" elemental training accent");}
 assert.deepEqual(E.growthCaps,{attack:30,defense:15,hp:100,power:40,tempo:8});
});

test("special merchant replaces recurring encounters and refreshes on days seven and thirteen",()=>{
 const s=E.startExpedition("merchant-days",0,0);s.team[0]=E.unit(s,0);
 for(let day=1;day<=20;day++){
  assert.equal(s.day,day);assert.equal(s.phase,"prep");assert.equal(E.specialMerchantAvailable(s),true);assert.equal(E.specialMerchantDay(s),day>=13?13:day>=7?7:1);
  if([1,7,13].includes(day)){const stock=E.specialMerchantStock(s);assert.equal(stock.length,6);assert.deepEqual(stock.slice(0,2).map(o=>o.id),[10,11]);assert.deepEqual(stock.slice(2).map(o=>o.kind),["item","item","equip","equip"]);assert.equal(new Set(stock.map(o=>o.kind+":"+o.id)).size,6);assert.ok(E.markSpecialSeen(s));assert.equal(E.markSpecialSeen(s),false);assert.deepEqual(E.specialMerchantStock(JSON.parse(JSON.stringify(s))),stock);assert.ok(E.valid(s));}
  else assert.equal(E.specialMerchantStock(s).length,6);
  s.phase="result";s.pending={enemy:{focus:"test",team:[]},result:{win:true,hp:[1,0],duration:1,log:[]}};assert.ok(E.settle(s));
  if(s.phase==="milestone")assert.ok(E.chooseMilestone(s,E.milestoneChoices(s)[0].id));
  assert.ok(E.valid(s));
 }
 assert.equal(s.phase,"victory");assert.equal(s.wins,20);
 const old=E.start("pending-encounter");old.day=6;old.phase="encounter";let gold=old.gold;assert.ok(E.dismissEncounter(old));assert.equal(old.phase,"prep");assert.equal(old.day,6);assert.equal(old.gold,gold);assert.equal(E.dismissEncounter(old),false);
});
test("special stones require an eligible explicitly selected monster and are purchased atomically",()=>{
 const s=E.start("stone-targets");s.day=7;s.gold=100;s.team[0]=E.unit(s,2);s.team[1]=E.unit(s,0);s.team[2]=E.unit(s,2);s.team[2].attack=10;s.team[8]=E.unit(s,26);s.team[8].hp=10;
 assert.deepEqual(E.specialStoneTargets(s,0).map(t=>t.slot),[2,8]);assert.equal(E.specialStoneTargets(s,1).length,2);
 const initial=JSON.stringify(s);for(const slot of [undefined,-1,0,1,12]){assert.equal(E.buySpecial(s,0,slot),false);assert.equal(JSON.stringify(s),initial)}
 const price=E.specialMerchantStock(s)[0].price,investment=s.team[8].spent;assert.ok(E.buySpecial(s,0,8));assert.equal(s.gold,100-price);assert.equal(s.team[8].id,122);assert.equal(s.team[8].spent,investment+price);assert.equal(s.team[8].hp,10);assert.equal(s.team[2].id,2);assert.ok(E.specialMerchantStock(s)[0].sold);assert.equal(E.buySpecial(s,0,2),false);
 assert.ok(E.buySpecial(s,1,2));assert.equal(s.team[2].id,121);assert.ok(E.valid(s));let restored=JSON.parse(JSON.stringify(s));assert.deepEqual(E.specialMerchantStock(restored),E.specialMerchantStock(s));assert.equal(E.buySpecial(restored,1,2),false);
 restored.day=13;assert.ok(E.specialMerchantStock(restored).every(o=>!o.sold));assert.equal(E.canBuySpecial(restored,0),false);restored.team[0].attack=10;assert.ok(E.canBuySpecial(restored,0));restored.gold=0;assert.equal(E.canBuySpecial(restored,0),false);
 for(let i=0;i<100;i++){E.refresh(s,true);assert.ok(!["sun","moon"].includes(s.shop[5]?.kind==="item"?E.items[s.shop[5].id][1]:""))}
 let bad=JSON.parse(JSON.stringify(s));bad.specialMerchant.sold=[0,0];assert.equal(E.valid(bad),false);
});
test("special merchant random offers remain fixed and apply ordinary item/relic prices and rules",()=>{
 const s=E.start("fixed-special");s.day=7;s.gold=1000;s.team[0]=E.unit(s,0);let stock=E.specialMerchantStock(s),counter=s.counter;assert.deepEqual(stock,E.specialMerchantStock(s));assert.equal(s.counter,counter);
 const i=4,o=stock[i],gold=s.gold,count=E.auraCount(s,o.kind,o.id);assert.ok(E.buySpecial(s,i));assert.equal(s.gold,gold-o.price);assert.equal(E.auraCount(s,o.kind,o.id),count+1);assert.equal(E.buySpecial(s,i),false);assert.ok(E.valid(s));assert.deepEqual(E.specialMerchantStock(s).map(({kind,id,price})=>({kind,id,price})),stock.map(({kind,id,price})=>({kind,id,price})));
 s.day=8;assert.ok(E.specialMerchantStock(s)[4].sold);assert.equal(E.buySpecial(s,4),false);s.phase="result";assert.equal(E.buySpecial(s,5),false);
});

test("item shop stays open between refreshes, including Endless, and stones unlock only when eligible",()=>{
 const s=E.start("persistent-shop");s.gold=100;s.team[0]=E.unit(s,2);s.team[0].attack=10;
 assert.equal(E.canBuySpecial(s,0),false);assert.ok(E.buySpecial(s,4));const stock=E.specialMerchantStock(s);s.day=2;assert.deepEqual(E.specialMerchantStock(s),stock);assert.equal(E.buySpecial(s,4),false);
 s.day=6;assert.ok(E.canBuySpecial(s,0));assert.ok(E.buySpecial(s,0,0));s.day=7;assert.ok(E.specialMerchantStock(s).every(o=>!o.sold));s.day=12;assert.equal(E.specialMerchantDay(s),7);s.day=13;assert.equal(E.specialMerchantDay(s),13);s.mode="Endless";s.day=35;assert.ok(E.specialMerchantAvailable(s));assert.equal(E.specialMerchantDay(s),13);
});

test("guardian choice is deterministic, saveable, exactly once and precedes milestone or victory",()=>{
 const s=E.startExpedition("guardian-choice");s.team[0]=E.unit(s,0);s.wins=4;s.day=5;s.phase="result";s.pending={enemy:{focus:"fixture",team:[]},result:{win:true,boss:"root",hp:[1,0],duration:1,log:[]}};
 let gold=s.gold;assert.ok(E.settle(s));assert.equal(s.gold,gold+10);assert.equal(s.phase,"guardianReward");assert.ok(E.valid(s));let ids=E.guardianRewardChoices(s);assert.equal(ids.length,3);assert.equal(new Set(ids).size,3);const copy=JSON.parse(JSON.stringify(s));assert.ok(E.valid(copy));assert.deepEqual(E.guardianRewardChoices(copy),ids);const before=JSON.stringify(s);assert.equal(E.chooseGuardianReward(s,-1),false);assert.equal(JSON.stringify(s),before);
 assert.ok(E.chooseGuardianReward(s,ids[1]));assert.equal(s.phase,"milestone");assert.equal(s.day,5);assert.equal(E.auraCount(s,"equip",ids[1]),1);assert.equal(E.chooseGuardianReward(s,ids[0]),false);assert.ok(E.chooseMilestone(s,E.milestoneChoices(s)[0].id));assert.equal(s.day,6);assert.ok(E.valid(s));
 s.wins=19;s.day=20;s.milestoneBlessings=["warbanner","dawnbarrier","titanheart"];s.phase="result";s.pending={enemy:{focus:"fixture",team:[]},result:{win:true,boss:"root",hp:[1,0],duration:1,log:[]}};assert.ok(E.settle(s));assert.equal(E.canEndless(s),false);assert.ok(E.chooseGuardianReward(s,E.guardianRewardChoices(s)[0]));assert.equal(s.phase,"victory");assert.ok(E.canEndless(s));assert.ok(E.valid(s));
});
test("trainer experience derives from recorded battles and levels are fixed for each expedition",()=>{
 const p=profileFixture();for(const id of E.trainerIds){assert.equal(E.trainerProgress(p,id).level,1);p.records.push({mode:"Classic",wins:20,battles:20,winTarget:20,trainer:E.trainers[id][0]});assert.equal(E.trainerProgress(p,id).xp,80);assert.equal(E.trainerProgress(p,id).level,2);const s=E.startExpedition("level",id,0,"Classic",false,{profile:p});assert.equal(s.trainer,id);assert.equal(s.trainerLevel,2);assert.equal(s.trainerMastery,undefined);assert.ok(E.valid(JSON.parse(JSON.stringify(s))));assert.equal(E.effectiveTrainer(s),id);assert.notEqual(E.trainerDescription(id,1),E.trainerDescription(id,5));}
 const s=E.startExpedition("trade",0,0,"Classic",false,{profile:p});assert.equal(s.free,1);assert.equal(E.incomeBreakdown(s).trainer,4);p.records.push({mode:"Classic",wins:20,battles:20,trainer:"Merchant"},{mode:"Endless",wins:15,battles:15,trainer:"Merchant"});assert.equal(E.trainerProgress(p,0).level,5);assert.equal(s.trainerLevel,2);assert.equal(E.startExpedition("trade2",0,0,"Classic",false,{profile:p}).trainerLevel,5);
 const practice=legacySandbox("practice");assert.equal(practice.trainerLevel,1);
 const fake=profileFixture();fake.records.push({mode:"Classic",wins:10,battles:15,winTarget:20,trainer:"Merchant",abandoned:true},{mode:"Sandbox",wins:100,battles:100,trainer:"Merchant"});assert.equal(E.trainerProgress(fake,0).xp,35);assert.equal(E.trainerProgress(fake,7).xp,0);
 const legacy=E.start("legacy-master",8);legacy.trainerMastery=true;assert.ok(E.valid(legacy));assert.ok(E.migrateTrainer(legacy,p));assert.equal(legacy.trainerMastery,undefined);assert.equal(legacy.trainerLevel,2);assert.equal(E.migrateTrainer(legacy,p),false);legacy.trainerLevel=6;assert.equal(E.valid(legacy),false);
});
test("every trainer's single ability improves at level five and matches engine previews",()=>{
 const o=E.start("perks",8);o.team[0]=E.unit(o,0);const u=o.team[0],base=E.creatureStats(o,u,0),max=E.creatureStats({...o,trainerLevel:5},u,0);assert.equal(max.shield-base.shield,24);assert.equal(max.armor-base.armor,4);
 const druid={...o,trainer:11,trainerLevel:5};assert.equal(E.creatureStats(druid,u,0).maxHealth,Math.round(E.creatures[0].hp*1.18));
 const smith={...o,trainer:17,trainerLevel:5,blessings:{"equip:1":1}};assert.ok(E.effectValue(smith,u,"attack")>E.effectValue({...smith,trainerLevel:1},u,"attack"));
 const time={...o,trainer:16,trainerLevel:5};assert.ok(E.openingStats(time,u,0).cd<E.openingStats({...time,trainerLevel:1},u,0).cd);
 const summon=E.catalog.find(c=>c.ability==="rally"),a=E.abilityValues(summon,summon.attack,3,0,0,1),b=E.abilityValues(summon,summon.attack,3,0,0,5);assert.equal(b.amount-a.amount,4);
 const scholar={trainer:10,trainerLevel:5},c=E.creatures[0];const v=E.abilityValues(c,c.attack,10,0,0,5);assert.ok(v.amount>E.abilityValues(c,c.attack,10).amount);assert.equal(E.abilityPreview(scholar,{id:c.id,equip:-1},c.attack).value,String(v.amount));
 const evo=E.start("level-evo",7);evo.trainerLevel=5;for(let i=0;i<3;i++)evo.team[i]=E.unit(evo,0);let gold=evo.gold;assert.ok(E.merge(evo,0));assert.equal(evo.gold,gold+10);
 for(const id of E.trainerIds)assert.notEqual(E.trainerDescription(id,1),E.trainerDescription(id,5));
});

test("trainers receive and give flat growth, normal evolution copies and one daily reward",()=>{
 const s=E.start("mutual",7),mentor=E.activeCreatures.find(c=>c.family===41&&c.stage===1);
 s.team[0]=E.unit(s,mentor.id);s.team[2]=E.unit(s,mentor.id);
 const plan=E.growthPlan(s,true);assert.ok(plan.some(x=>x.source===0&&x.target===2&&x.stat==="attack"));assert.ok(plan.some(x=>x.source===2&&x.target===0&&x.stat==="attack"));
 for(const c of E.catalog){if(!E.growthInfo(c))continue;assert.ok(["attack","defense","hp"].includes(E.growthInfo(c).stat));assert.ok(!/non-training|%/.test(E.describeAbility(c.id)))}
 s.team[4]=E.unit(s,mentor.id);let gold=s.gold;assert.ok(E.merge(s,0));assert.equal(s.gold,gold+6);s.team[6]=E.unit(s,mentor.id);s.team[7]=E.unit(s,mentor.id);s.team[8]=E.unit(s,mentor.id);assert.ok(E.merge(s,6));assert.equal(s.gold,gold+6);
 assert.equal(E.itemPrice(E.items.findIndex(x=>x[1]==="reroll")),3);
});
test("expedition enemy pressure and resources increase across the twenty-win run",()=>{
 let prev=0;for(let day=1;day<=30;day++){const v=E.expeditionPressure({day,mode:"Classic"});assert.ok(v>=prev);prev=v}
 assert.equal(E.expeditionPressure({day:1,mode:"Classic"}),100);assert.ok(E.expeditionPressure({day:20,mode:"Classic"})>200);
});

test("all families keep their recruitment rarity across levels and awakenings while leveling still increases strength",()=>{
 const bases=new Map(E.catalog.filter(c=>c.stage===1).map(c=>[c.family,c]));
 for(const c of E.catalog){
   const base=bases.get(c.family),rank=E.rarity.indexOf(base.rarity);
   assert.equal(c.rarity,base.rarity,c.id+" family rarity");assert.ok(rank<=4);
   assert.equal(E.levelPowerRank(c),c.stage===4?6:rank+c.stage-1);
   if(c.stage<3){const next=E.creatures[c.id+1];assert.equal(next.rarity,c.rarity);assert.ok(next.attack-c.attack>=9);assert.ok(next.defense-c.defense>=7);assert.ok(next.hp-c.hp>=49);assert.ok(next.cd<c.cd);}
 }
 const s0=E.start("common-lineup",4);s0.team=Array(12).fill(null);
 s0.team[0]=E.unit(s0,0);s0.team[1]=E.unit(s0,1);s0.team[2]=E.unit(s0,2);
 assert.ok(E.synergyIds(s0).includes("common"),"Common synergies persist after evolution");
 s0.team[2]=E.unit(s0,120);assert.ok(E.synergyIds(s0).includes("common"),"Awakened family remains Common");

 for(let day of [1,7,13,15,30]){let s=E.start("recruit-cap");s.day=day;for(let i=0;i<40;i++){E.refresh(s,true);assert.ok(s.shop.filter(o=>o?.kind==="unit").every(o=>E.rarity.indexOf(E.creatures[o.id].rarity)<=4));assert.ok(E.shopOdds(s).every(o=>o.rank<=4))}}
 const s=E.start("legacy-price");const c=E.activeCreatures.find(c=>c.stage===1&&c.name==="SupernovaStag");s.day=15;s.shop[0]={kind:"unit",id:c.id,price:26,locked:true};s.team[0]=E.unit(s,c.id,26);assert.ok(E.migrate(s));assert.equal(s.shop[0].price,20);assert.ok(s.shop[0].locked);assert.equal(s.team[0].spent,26);assert.ok(E.valid(s));assert.equal(E.migrate(s),false);
});

test("pack-matched relics cover available elements and roles, not just owned units",()=>{
 for(const p of E.creaturePacks){const s=E.start("scope-"+p.id,0,0,"Classic",[p.id]),forms=E.runCreatures(s);assert.ok(s.team.every(u=>!u));for(let id=0;id<E.equipment.length;id++){const scope=E.itemScope("equip",id);const required={51:["burn","spread"],52:["poison"],53:["train"],56:["rally"]}[id];assert.equal(E.packRelicEligible(s,id),required?forms.some(c=>required.includes(c.ability)):scope==="All creatures"||forms.some(c=>c.element===scope||c.role===scope));}
 for(const day of [1,7,13,20]){s.day=day;for(let i=0;i<30;i++){E.refresh(s,true);assert.ok(s.shop.filter(o=>o?.kind==="equip").every(o=>E.packRelicEligible(s,o.id)))}assert.ok(E.specialMerchantStock(s).filter(o=>o.kind==="equip").every(o=>E.packRelicEligible(s,o.id)))}
 }
 const s=E.start("water-only",0,0,"Classic",["element-water"]);assert.equal(E.packRelicEligible(s,4),false);assert.equal(E.packRelicEligible(s,5),false);assert.equal(E.packRelicEligible(s,9),false);assert.ok(E.packRelicEligible(s,1));assert.ok(E.packRelicEligible(s,6));s.gold=100;s.shop[5]={kind:"equip",id:4,price:5,locked:true};assert.equal(E.canBuy(s,5),false);assert.ok(E.reconcileShop(s));assert.ok(s.shop[5].kind!=="equip"||E.packRelicEligible(s,s.shop[5].id));
 assert.ok(E.grant(s,"equip",4));assert.equal(E.auraCount(s,"equip",4),1);assert.ok(E.valid(s));assert.ok(E.packRelicEligible(E.start("all"),4));
 for(let i=0;i<40;i++){E.grant(s,"item",24);assert.ok(E.auraEntries(s).filter(x=>x.kind==="equip"&&x.id!==4).every(x=>E.packRelicEligible(s,x.id)))}
});
test("guardian relics are pack-matched, distinct and stable",()=>{
 for(let i=0;i<24;i++){const s=E.startExpedition("guardian-pack"+i);s.day=5;s.team[0]=E.unit(s,E.runCreatures(s)[0].id);s.phase="result";s.pending={enemy:{focus:"fixture",team:[]},result:{win:true,boss:"root",hp:[1,0],duration:1,log:[]}};assert.ok(E.settle(s));const ids=E.guardianRewardChoices(s);assert.equal(ids.length,3);assert.ok(ids.every(id=>E.packRelicEligible(s,id)));assert.deepEqual(E.guardianRewardChoices(JSON.parse(JSON.stringify(s))),ids);assert.ok(E.chooseGuardianReward(s,ids[0]));assert.equal(E.auraCount(s,"equip",ids[0]),1)}
});

test("normal attack interval is distinct from skill timing, including trainer and relic effects",()=>{
 const s=E.start("timing",16);s.team[0]=E.unit(s,0);const u=s.team[0],a=E.creatureStats(s,u,0);assert.equal(a.attackInterval,1600);assert.equal(a.cooldown,4400);assert.equal(E.skillTiming(E.creatures[u.id],a),"Every 4.4s");assert.ok(E.grant(s,"equip",3));const b=E.creatureStats(s,u,0);assert.equal(b.attackInterval,1350);assert.equal(b.cooldown,a.cooldown);assert.equal(E.abilityPreview(s,u).timing,"Every 4.4s");const c=E.activeCreatures.find(c=>E.growthInfo(c));s.team[1]=E.unit(s,c.id);assert.equal(E.abilityPreview(s,s.team[1]).timing,E.growthInfo(c).trigger==="victory"?"On victory":"After battle");assert.ok(E.creatureStats(s,s.team[1],1).attackInterval>0);
 const result=E.battle(s,{trainer:4,team:[{id:3,equip:-1,hp:4000,attack:0,defense:0}]},"normal-vs-skill");assert.equal(result.initial["0:0"].attackInterval,b.attackInterval);assert.equal(result.initial["0:0"].cooldown,b.cooldown);assert.equal(E.normalAttackInterval({effect:()=>0},0,(_,k)=>k==="slow"?4:k==="haste"?2:0),1.8);
});

test("skill-applied ongoing statuses persist for the battle with JSON-safe expiry",()=>{
 for(const key of ["burn","spread","poison","curse","regen","reflect","slow","shock"]){
  const c=E.catalog.find(c=>c.ability===key),v=E.abilityValues(c,c.attack,4);assert.equal(v.duration,E.battleStatusEnd);assert.ok(/this battle|next direct hit/.test(E.describeAbility(c.id))); 
  const p={trainer:4,team:[makeUnit(c.id,-1,10000)]},q={trainer:4,team:[makeUnit(3,-1,10000)]},r=E.battle(p,q,"persistent:"+key),status=key==="spread"?"burn":key;
  assert.ok(r.log.some(x=>x.type===status&&x.statusUntil===E.battleStatusEnd),key);
  assert.deepEqual(r,JSON.parse(JSON.stringify(r)));
  if(key==="shock")assert.ok(r.log.some(x=>x.clear==="shock"));
 }
 assert.equal(E.statusRemaining(E.battleStatusEnd,45),"Until battle ends");assert.equal(E.statusRemaining(10,8),"2s");
 for(const key of ["freeze","silence"]){const c=E.catalog.find(c=>c.ability===key);assert.ok(E.abilityValues(c,c.attack,4).duration<10)}
 const c=E.catalog.find(c=>c.ability==="burn"&&c.stage===1),p={trainer:4,team:[makeUnit(c.id,4,10000)]},q={trainer:4,team:[makeUnit(3,-1,10000)]},r=E.battle(p,q,"persistent-stacks");
 const applied=r.log.filter(x=>x.type==="burn"&&x.statusUntil===E.battleStatusEnd);assert.ok(applied.length>=2);assert.ok(applied.at(-1).stacks>=applied[0].stacks);
});

test("six build-defining relics have distinct, bounded mechanics and preserve pack eligibility",()=>{
 const u=(id,hp=1000,attack=0)=>makeUnit(id,-1,hp,attack);
 const burn=E.catalog.find(c=>c.ability==="burn"&&c.stage===1),base={trainer:4,team:[u(burn.id)]},foe={trainer:4,team:[u(3)]};
 const before=E.battle(base,foe,"relic-burn"),after=E.battle({...base,blessings:{"equip:51":1}},foe,"relic-burn");
 const first=r=>r.log.find(x=>x.type==="burn"&&x.statusUntil===E.battleStatusEnd);assert.equal(first(after).n,Math.round(first(before).n*1.2));
 const poison=E.catalog.find(c=>c.ability==="poison"&&c.stage===1),p={trainer:4,team:[u(poison.id,5000,80)]};
 const old=E.battle(p,foe,"relic-poison"),next=E.battle({...p,blessings:{"equip:52":1}},foe,"relic-poison");assert.ok(next.stats["0:0"].damage>=old.stats["0:0"].damage);
 const mentor=E.catalog.find(c=>c.stage===1&&E.growthInfo(c)?.target==="self"),s=E.start("mentor");s.team[0]=E.unit(s,mentor.id);const g=E.growthPlan(s,true)[0];assert.ok(g);assert.ok(E.grant(s,"equip",53));assert.equal(E.growthPlan(s,true)[0].amount,Math.min(E.growthCaps[g.stat],Math.round(g.amount*1.15)));
 const wind=E.battle({trainer:4,team:[u(0,500)],blessings:{"equip:54":1}},{trainer:4,team:[u(3,5000,15)]},"second-wind");assert.equal(wind.log.filter(x=>x.relic===54).length,1);
 const drum=E.battle({trainer:4,team:[u(0,0),u(3,8000)],blessings:{"equip:55":1}},{trainer:4,team:[u(3,8000,120)]},"war-drum");assert.ok(drum.log.some(x=>x.to==="0:1"&&x.stats?.attackInterval<1600));
 const summoner=E.catalog.find(c=>c.ability==="rally"&&c.stage===1),summonTeam={trainer:4,team:[u(0,0),null,u(summoner.id,8000)]},strongFoe={trainer:4,team:[u(3,8000,120)]};const plain=E.battle(summonTeam,strongFoe,"soul-collector"),souls=E.battle({...summonTeam,blessings:{"equip:56":1}},strongFoe,"soul-collector");assert.equal(souls.log.find(x=>x.ability==="rally").stacks,plain.log.find(x=>x.ability==="rally").stacks+3);assert.ok(souls.relicActivity[56]>0);
 for(let id=51;id<=56;id++){assert.ok(E.describeItem("equip",id).length>25);assert.equal(E.auraLimit("equip",id),1)}
});
test("Sun and Moon awakenings retain identity and specialize their actual effects",()=>{
 for(const sun of E.catalog.filter(c=>c.branch==="sun")){const moon=E.catalog.find(c=>c.family===sun.family&&c.branch==="moon");assert.equal(sun.ability,moon.ability);assert.notEqual(E.awakeningSpecialty(sun),E.awakeningSpecialty(moon));assert.notEqual(E.describeAbility(sun.id),E.describeAbility(moon.id));}
 const p={trainer:4,team:[makeUnit(121,-1,3000)]},q={trainer:4,team:[makeUnit(3,-1,3000),makeUnit(3,-1,3000)]},r=E.battle(p,q,"moon-dual");const cast=r.log.find(x=>x.type==="cast"&&x.from==="0:0");assert.equal(new Set(r.log.filter(x=>x.t===cast.t&&x.from==="0:0"&&x.type==="burn"&&x.statusUntil).map(x=>x.to)).size,2);
});
test("late opponent strategy has improved trainer progression and only applicable personal equipment",()=>{
 for(let region=0;region<6;region++){let early=E.ai("strategy",1,region),late=E.ai("strategy",20,region);assert.equal(early.trainerLevel,1);assert.equal(late.trainerLevel,2);assert.ok(late.team.filter(Boolean).length>=early.team.filter(Boolean).length);for(const u of late.team.filter(Boolean)){assert.ok(E.packCreature(late,u.id));if(u.equip>=0){const c=E.creatures[u.id],scope=E.itemScope("equip",u.equip);assert.ok(scope==="All creatures"||scope===c.role||scope===c.element)}}}
});

test("persistent damage ticks and recovery stay bounded without removing accumulated statuses",()=>{const burn=E.catalog.find(c=>c.ability==="burn"&&c.stage===1),p={trainer:4,team:[makeUnit(burn.id,-1,5000,120)]},q={trainer:4,team:[makeUnit(3,-1,5000)]},r=E.battle(p,q,"persistent-cap");const max=r.initial["1:0"].maxHealth;assert.ok(r.log.some(x=>x.type==="burn"&&x.statusUntil===E.battleStatusEnd));assert.ok(r.log.filter(x=>x.type==="burn"&&!x.statusUntil&&x.to==="1:0").every(x=>x.n<=Math.round(max*.12)));});
test("level five trainer earns a cosmetic Paragon title without changing the level cap",()=>{const p={xp:0,records:[{trainer:"Merchant",mode:"Classic",wins:20,battles:20,winTarget:20},{trainer:"Merchant",mode:"Classic",wins:20,battles:20,winTarget:20},{trainer:"Merchant",mode:"Classic",wins:20,battles:20,winTarget:20}]};assert.equal(E.trainerProgress(p,0).level,5);assert.ok(E.profileProgress(p).rewards.find(r=>r.id==="trainer-level-0").unlocked);assert.equal(E.profileProgress(p).rewards.find(r=>r.id==="trainer-level-7").unlocked,false);});
test("battle report tracks actual direct versus damage-over-time contributions",()=>{let p={trainer:4,team:[makeUnit(0,-1,3000)]},q={trainer:4,team:[makeUnit(3,-1,3000)]},b=E.battle(p,q,"damage-breakdown");for(const st of Object.values(b.stats))assert.equal(st.damage,st.directDamage+st.dotDamage);assert.ok(b.stats["0:0"].dotDamage>0);assert.ok(b.stats["0:0"].directDamage>0);});
test("six hidden awakening recipes preserve investment, grant prismatic variant and are one-time per run",()=>{
 for(const r of E.secretRecipes){const s=E.start("secret-"+r.family),base=E.catalog.find(c=>c.family===r.family&&c.stage===3);s.day=6;s.wins=5;s.team[0]=E.unit(s,base.id,40);s.team[0].attack=20;const uid=s.team[0].uid;assert.equal(E.secretAwakening(s,0),null);for(const id of r.relics)assert.ok(E.grant(s,"equip",id));const target=E.secretAwakening(s,0);assert.ok(target);const gold=s.gold;assert.ok(E.unlockSecretAwakening(s,0));assert.equal(s.team[0].id,target.resultId);assert.equal(s.team[0].uid,uid);assert.equal(s.team[0].attack,20);assert.equal(s.team[0].spent,40);assert.equal(s.gold,gold);assert.ok(s.team[0].prismatic&&s.team[0].shiny);assert.equal(E.unlockSecretAwakening(s,0),false);assert.ok(E.valid(JSON.parse(JSON.stringify(s))));const p=profileFixture(s);E.syncProfile(p,s);assert.ok(p.prismaticCollection.includes(target.resultId));assert.ok(p.secretAwakeningCollection.includes(r.family));assert.ok(E.validProfileProgress(p));s.team[0]=E.unit(s,base.id);s.team[0].attack=20;assert.equal(E.secretAwakening(s,0),null)}
});
test("prismatic rolls use one deterministic recruitment draw, survive merges, and add no stats",()=>{
 const s=E.start("prismatic-rolls");let count=0,shiny=0;for(let i=0;i<3000;i++){let u=E.unit(s,0);if(u.shiny)shiny++;if(u.prismatic){assert.ok(u.shiny);count++}}assert.ok(count>0&&count<shiny);assert.equal(s.counter-E.start("prismatic-rolls").counter,3000);s.team[0]=E.unit(s,0);s.team[6]=E.unit(s,0);s.team[7]=E.unit(s,0);s.team[6].prismatic=s.team[6].shiny=true;assert.ok(E.merge(s,0));assert.ok(s.team[0].prismatic&&s.team[0].shiny);const plain={...s.team[0],prismatic:undefined,shiny:false};assert.deepEqual(E.creatureStats(s,s.team[0],0),E.creatureStats(s,plain,0));
});
test("rare relic sets and deterministic guardian trophies unlock profile discoveries without Sandbox rewards",()=>{
 const s=E.start("trophy");s.team[0]=E.unit(s,0);let before=E.effectValue(s,s.team[0],"burn");assert.ok(E.grant(s,"equip",4));const single=E.effectValue(s,s.team[0],"burn");assert.ok(single>before);assert.ok(E.grant(s,"equip",51));assert.equal(E.effectValue(s,s.team[0],"burn"),single+3);assert.ok(E.activeRelicSets(s).some(x=>x.name==="Eternal Flame"));
 s.history=[{win:true,boss:"root"},{win:true,boss:"root"},{win:true,boss:"root"}];s.day=20;s.phase="result";s.pending={enemy:{focus:"test",team:[]},result:{win:true,boss:"root",hp:[1,0],duration:1,log:[]}};assert.ok(E.settle(s));assert.equal(s.history.at(-1).guardianSigil,"root");const p=profileFixture(s);assert.ok(E.syncProfile(p,s));assert.ok(p.guardianSigils.includes("root"));assert.ok(p.secretSetCollection.includes("Eternal Flame"));assert.ok(E.selectCosmetic(p,"emblem","sigil-emblem"));assert.equal(E.selectCosmetic(p,"trainer","secret-trainer"),false);assert.ok(E.discoveryProgress(p).find(x=>x.id==="sigils").entries.find(x=>x.id==="root").found);const copy=JSON.stringify(p);const sandbox=legacySandbox("sandbox");assert.equal(E.guardianSigil(sandbox,"root"),null);assert.equal(E.syncProfile(p,sandbox),false);assert.equal(JSON.stringify(p),copy);assert.equal(E.validProfileProgress({...p,guardianSigils:["bad"]}),false);
});
test("expedition reports aggregate stable unit IDs, peak attacks, true hit and relic counts, and preserve legacy records",()=>{
 const rows=[{win:true,elements:["Fire","Water"],growth:[{stat:"attack",amount:5}],battleSummary:{largestHit:35,units:[{uid:7,id:0,damage:40,heal:3,shield:5,kills:1,peakAttack:20}],relicActivity:{51:2}}},{win:true,elements:["Water","Fire"],growth:[{stat:"hp",amount:12}],battleSummary:{largestHit:80,units:[{uid:7,id:1,damage:90,heal:2,shield:5,kills:2,peakAttack:55}],relicActivity:{51:4,54:1}}},{win:false,elements:["Nature"]}];
 const report=E.expeditionSummary(rows);assert.equal(report.trackedBattles,2);assert.equal(report.largestHit,80);assert.equal(report.mvp.id,1);assert.equal(report.mvp.damage,130);assert.deepEqual(report.strongest,{id:1,attack:55});assert.deepEqual(report.mostActiveRelic,[51,6]);assert.equal(report.growth.hp,12);assert.deepEqual(report.bestElements,{elements:"Fire + Water",battles:2,wins:2});
 const s=E.start("record-analytics");s.team[0]=E.unit(s,0);s.team[0].hp=3000;s.team[0].attack=40;E.grant(s,"equip",51);const enemy={trainer:4,team:[makeUnit(3,-1,3000)],focus:"fixture"};const result=E.battle(s,enemy,"report");assert.ok(result.largestHit>0&&result.peakAttack["0:0"]>=result.initial["0:0"].attack);assert.ok(result.relicActivity[51]>0);s.phase="result";s.pending={enemy,result};assert.ok(E.settle(s));assert.equal(s.history.at(-1).battleSummary.largestHit,result.largestHit);assert.equal(E.expeditionSummary(s.history).trackedBattles,1);
 const p=profileFixture(s);s.wins=10;s.phase="victory";assert.ok(E.recordExpedition(p,s));assert.equal(p.records[0].summary.trackedBattles,1);assert.equal(E.hallOfFame(p).length,1);p.records.push({mode:"Classic",wins:10,battles:10});assert.equal(E.hallOfFame(p).length,1);assert.equal(E.expeditionSummary([{win:true}]).trackedBattles,0);
});
test("discovery cosmetics, regional backdrops and secret badges are earned, selectable and cosmetic-only",()=>{
 const p=profileFixture();p.secretAwakeningCollection=[0];p.prismaticCollection=[0,1,2,3,4];p.guardianSigils=["root","pyre","frost"];p.secretSetCollection=["Eternal Flame","Last Stand"];assert.ok(E.validProfileProgress(p));assert.ok(E.selectCosmetic(p,"trainer","secret-trainer"));assert.ok(E.selectCosmetic(p,"palette","prism-palette"));assert.ok(E.selectCosmetic(p,"arena","sigil-arena"));assert.equal(E.selectCosmetic(p,"background","scenery-0"),false);p.records=[0,1].map(()=>({mode:"Classic",wins:20,winTarget:20,region:E.regions[0][0],trainer:"Merchant"}));assert.ok(E.selectCosmetic(p,"background","scenery-0"));assert.equal(E.cosmeticFor(p,"background").region,0);assert.equal(E.discoveryProgress(p).find(g=>g.id==="badges").entries.filter(x=>x.found).length,4);assert.ok(E.validProfileProgress(p));
});


test("adjacent mentors reward any element and distant matching elements still receive half",()=>{
 const m=E.catalog.find(c=>c.family===41&&c.stage===1),other=E.activeCreatures.find(c=>c.stage===1&&c.element!==m.element&&c.ability!=="train"),same=E.activeCreatures.find(c=>c.stage===1&&c.element===m.element&&c.ability!=="train");
 let s=E.start("cross-train",4);s.team=Array(12).fill(null);
 s.team[0]=E.unit(s,m.id);s.team[1]=E.unit(s,other.id);s.team[2]=E.unit(s,same.id);s.team[3]=E.unit(s,other.id);s.team[4]=E.unit(s,same.id);s.team[6]=E.unit(s,same.id);
 const amount=E.growthInfo(m).amount,rows=E.growthPlan(s,true);
 assert.deepEqual(rows.map(g=>[g.target,g.amount]),[[1,amount],[2,amount],[4,Math.round(amount/2)]]);
 assert.ok(E.recruitmentAdvice(s,m.id).adjacentTargets.includes(other.name));assert.match(E.describeAbility(m.id),/adjacent allies.*half/);
 const carry=E.creatureStats(s,s.team[1],1).attack;s.phase="result";s.pending={enemy:{team:[],focus:"fixture"},result:{win:true,hp:[1,0],duration:1,log:[],growth:rows}};assert.ok(E.settle(s));assert.equal(E.creatureStats(s,s.team[1],1).attack,carry+amount);
 assert.equal(s.team[6].attack,0);
});


test("retired pack-assigned owners may finish their line; archived discoveries are separate",()=>{
 const c=E.catalog.find(c=>c.stage===1&&c.family===3),s=E.start("legacy-retired-pack",7,0,"Classic",["element-fire"]);
 assert.ok(c&&!E.activeCreature(c.id));assert.equal(E.packCreature(s,c.id),false);assert.equal(E.recruitEligible(s,c.id),false);
 s.gold=1000;s.team[0]=E.unit(s,c.id,7);s.team[7]=E.unit(s,c.id,8);s.team[0].attack=12;s.team[0].shiny=true;s.discovered=[c.id];
 let resumed=JSON.parse(JSON.stringify(s));assert.ok(E.valid(resumed));assert.ok(E.recruitEligible(resumed,c.id));
 resumed.shop[0]={kind:"unit",id:c.id,price:5,locked:true};assert.ok(E.buy(resumed,0));assert.equal(resumed.team[0].id,c.id+1);
 assert.equal(resumed.team[0].attack,12);assert.equal(resumed.team[0].spent,20);assert.ok(resumed.team[0].shiny);
 assert.deepEqual(E.legacyCodexCreatures([c.id,c.id,c.id+1,0,99999]).map(x=>x.id),[c.id,c.id+1]);
 assert.equal(E.activeCollectionCount([c.id,0]),1);assert.ok(!E.codexCreatures.some(x=>x.id===c.id));assert.ok(E.sell(resumed,0));assert.equal(E.recruitEligible(resumed,c.id),false);
 for(let i=0;i<20;i++){E.refresh(resumed,true);assert.ok(resumed.shop.filter(o=>o?.kind==="unit").every(o=>E.activeCreature(o.id)))}
 const retired=E.catalog.find(x=>x.stage===1&&x.family===9),legacy=E.start("owned-retired-relic",0,0,"Classic",["element-nature"]);
 // Retired Briarling remains damage-role; its incompatible role relic is allowed only while that creature is owned.
 const relic=E.equipment.findIndex((_,id)=>E.itemScope("equip",id)==="damage");
 assert.equal(E.packRelicEligible(legacy,relic),false);legacy.team[0]=E.unit(legacy,retired.id);
 assert.ok(E.packRelicEligible(legacy,relic));legacy.team[0]=null;
 const plain=E.start("no-retired-scope",0,0,"Classic",["element-nature"]);
 assert.equal(E.packRelicEligible(legacy,relic),false);assert.equal(E.packRelicEligible(plain,relic),false);
});

test("permanent investment makes a low-rarity carry exceed an uninvested higher-rarity rival",()=>{
 const a=E.activeCreatures.find(c=>c.stage===1&&c.rarity==="Common"&&c.role==="damage"),b=E.activeCreatures.find(c=>c.stage===1&&c.rarity==="Rare"&&c.role==="damage");
 const s=E.start("invest-common",4);s.team=Array(12).fill(null);s.team[0]=E.unit(s,a.id);s.team[1]=E.unit(s,b.id);
 assert.ok(E.creatureStats(s,s.team[0],0).attack<E.creatureStats(s,s.team[1],1).attack);
 s.team[0].attack=24;s.team[0].defense=16;s.team[0].hp=120;
 for(const key of ["attack","armor","maxHealth"])assert.ok(E.creatureStats(s,s.team[0],0)[key]>E.creatureStats(s,s.team[1],1)[key],key);
 assert.ok(E.valid(s));
});

test("every former summoning form is a support with useful non-stacking Rally on full boards",()=>{
 const rallyForms=E.catalog.filter(c=>c.ability==="rally"),active=E.activeCreatures.filter(c=>c.ability==="rally");
 assert.equal(rallyForms.length,48);assert.equal(active.length,18);
 assert.ok(E.catalog.every(c=>c.role!=="summoner"&&c.ability!=="summon"));
 const u=(id,atk=0)=>makeUnit(id,-1,10000,atk);
 for(const c of rallyForms){
   const owner={trainer:4,team:[u(3,200),u(0,150),u(3,12),u(0,8),u(3,4),u(c.id)]};
   const enemy={trainer:4,team:[u(3),u(3),u(3),u(3),u(3),u(3)]};
   const frozen=JSON.stringify(owner),r=E.battle(owner,enemy,"rally-full-"+c.id),v=E.abilityValues(c,c.attack,4);
   const events=r.log.filter(x=>x.ability==="rally");
   assert.ok(events.length>=1,c.name);
   assert.deepEqual(events.map(x=>x.to).sort(),v.targets===1?["0:0"]:["0:0","0:1"]);
   assert.ok(events.every(x=>x.stacks===v.amount&&x.statusUntil===E.battleStatusEnd));
   assert.equal(Object.keys(r.final).length,12);assert.ok(r.log.every(x=>x.type!=="summon"));
   assert.ok(r.peakAttack["0:0"]>=Math.round(r.initial["0:0"].attack*(1+v.amount/100)));
   assert.equal(JSON.stringify(owner),frozen);
 }
});
test("Rally supports enemy squads and solo survivors without filling empty or defeated slots",()=>{
 const c=E.activeCreatures.find(c=>c.ability==="rally"&&E.rarity.indexOf(c.rarity)>=3);
 const u=(id,hp=8000,atk=0)=>makeUnit(id,-1,hp,atk);
 const p={trainer:4,team:[u(3,8000),u(3,8000)]},q={trainer:4,team:[u(0,8000,100),null,u(c.id)]};
 const r=E.battle(p,q,"enemy-rally"),casts=r.log.filter(x=>x.ability==="rally");
 assert.ok(casts.some(x=>x.from==="1:2"&&x.to==="1:0"));
 assert.deepEqual(Object.keys(r.final).sort(),["0:0","0:1","1:0","1:2"]);assert.ok(!r.log.some(e=>e.type==="summon"));
 const solo=E.battle({trainer:4,team:[u(c.id)]},p,"solo-rally");
 assert.ok(solo.log.some(e=>e.ability==="rally"&&e.from==="0:0"&&e.to==="0:0"));
});
test("Rally plus Revival retains the earned challenge and older summon records",()=>{
 const profile=profileFixture(),base={mode:"Classic",wins:20,winTarget:20,trainer:"Beastmaster",region:E.regions[0][0],tracked:true};
 for (const proof of [{summon:true,revive:true},{rally:true,revive:true}]){
  profile.records=[{...base,...proof}];
  assert.ok(E.profileProgress(profile).rewards.find(r=>r.id==="challenge-undying").unlocked);
 }
 profile.records=[{...base,rally:true}];assert.ok(!E.profileProgress(profile).rewards.find(r=>r.id==="challenge-undying").unlocked);
});

test("per-monster contribution accounting splits stacked status ticks and conserves actual damage",()=>{
 const unit=(id,hp=1000,attack=20)=>makeUnit(id,-1,hp,attack),owner={trainer:4,team:[unit(0),unit(0)]},enemy={trainer:4,team:[unit(3,4000)]},r=E.battle(owner,enemy,"two-burners"),c=r.contributions;
 assert.equal(r.contributionVersion,1);
 assert.ok(c["0:0"].statusDamage>0&&c["0:1"].statusDamage>0);
 assert.equal(c["0:0"].damage+c["0:1"].damage,r.stats["0:0"].damage+r.stats["0:1"].damage);
 assert.equal(c["0:0"].statusDamage+c["0:1"].statusDamage,r.stats["0:0"].dotDamage+r.stats["0:1"].dotDamage);
 assert.ok(Math.abs(c["0:0"].statusDamage-c["0:1"].statusDamage)<200);
 assert.equal(c["1:0"].hpLost,r.initial["1:0"].health+c["1:0"].healing+c["1:0"].reviveHP-r.final["1:0"].stats.health);
 for(const v of Object.values(c))assert.ok(Object.values(v).every(n=>Number.isFinite(n)&&n>=0));
});
test("healing source receives actual regeneration credit, and tanks account for real absorbed shields",()=>{
 const regen=E.catalog.find(c=>c.ability==="regen"&&c.stage===1),shield=E.catalog.find(c=>c.ability==="shield"&&c.stage===1),unit=(id,hp=2000,atk=0)=>makeUnit(id,-1,hp,atk);
 const owner={trainer:4,team:[unit(3),null,unit(regen.id),unit(shield.id)]},enemy={trainer:4,team:[unit(3,3000,55)]},r=E.battle(owner,enemy,"report-regen"),c=r.contributions;
 assert.ok(c["0:2"].healing>0);assert.equal(c["0:0"].healing,0);
 assert.ok(c["0:3"].shieldGranted>0);assert.ok(c["0:0"].shieldAbsorbed>0);
 assert.equal(Object.entries(c).filter(([key])=>key.startsWith("0:")).reduce((n,[,v])=>n+v.healing,0),r.log.filter(e=>e.type==="heal"&&e.to?.startsWith("0:")).reduce((n,e)=>n+e.n,0));
 assert.equal(c["0:0"].hpLost,r.initial["0:0"].health+r.log.filter(e=>["heal","revive"].includes(e.type)&&e.to==="0:0").reduce((n,e)=>n+e.n,0)-r.final["0:0"].stats.health);
});
test("contribution reports preserve stable unit identity, full-log independence and missing legacy measurements",()=>{
 const s=E.start("report-identities",4),mentor=E.catalog.find(c=>c.stage===1&&E.growthInfo(c)?.target==="self"),rally=E.activeCreatures.find(c=>c.ability==="rally");
 s.team[0]=E.unit(s,rally.id);s.team[0].hp=10000;s.team[1]=E.unit(s,mentor.id);s.team[1].hp=10000;
 const enemy={trainer:4,team:[makeUnit(3,-1,10000)],focus:"proof"},b=E.battle(s,enemy,"contribution");
 const before=E.battleUnitContributions(s,b),withoutLog=E.battleUnitContributions(s,{...b,log:[]});assert.deepEqual(before,withoutLog);
 assert.ok(before[0].contribution.buffs>0);
 if(b.growth.length)assert.equal(before[1].contribution.trainAttack+before[1].contribution.trainDefense+before[1].contribution.trainHP,b.growth.filter(g=>g.source===1).reduce((n,g)=>n+g.amount,0));
 s.phase="result";s.pending={enemy,result:b};assert.ok(E.settle(s));
 const tracked=s.history.at(-1),old={win:true,battleSummary:{units:[{uid:999,id:3,damage:77,heal:0,shield:0},{uid:before[0].uid,id:rally.id,damage:13,heal:0,shield:0}]}};
 const report=E.expeditionSummary([old,tracked,{win:false}]);
 assert.equal(report.trackedBattles,2);assert.equal(report.contributionBattles,1);
 const row=report.units.find(u=>u.uid===before[0].uid);
 assert.equal(row.battles,2);assert.equal(row.contributionBattles,1);assert.deepEqual(row.contribution,before[0].contribution);
 assert.equal(report.units.find(u=>u.uid===999).contribution,undefined);
 const newId=rally.id+1;const evolved=JSON.parse(JSON.stringify(tracked));evolved.battleSummary.units[0].id=newId;
 const multi=E.expeditionSummary([tracked,evolved]);assert.equal(multi.units.find(u=>u.uid===before[0].uid).id,newId);assert.equal(multi.units.find(u=>u.uid===before[0].uid).contribution.damage,before[0].contribution.damage*2);
});

test("pack rerolls are reproducible, always change the group and preserve world seed",()=>{
 for(let n=0;n<80;n++){
  const world="pack-variant-"+n,initial=E.drawPacks(world),rerolled=E.rerollPacks(world+":1",initial);
  assert.equal(new Set(rerolled).size,4);assert.notDeepEqual(rerolled,initial);
  assert.deepEqual(rerolled,E.rerollPacks(world+":1",[...initial].reverse()));
  const run=E.startExpedition(world,0,0,"Classic",false,{packIds:rerolled});
  assert.equal(run.seed,world);assert.deepEqual(run.packIds,rerolled);assert.ok(E.valid(run));
  for(const offer of run.shop.filter(o=>o?.kind==="unit"))assert.ok(E.packCreature(run,offer.id));
 }
 for(const ids of [["element-fire"],["element-fire","element-fire","element-water","element-earth"],["wildfire","storm","venom","renewal"]])assert.throws(()=>E.startExpedition("invalid",0,0,"Classic",false,{packIds:ids}),RangeError);
 assert.throws(()=>E.startExpedition("invalid",0,0,"Sandbox",true,{packIds:E.drawPacks("seed")}),RangeError);
});
test("cross-element ability accents differentiate comparable casts by visible amounts or timing",()=>{
 const groups=new Map();
 for(const c of E.activeCreatures){const key=[c.ability,E.levelPowerRank(c),c.stage,E.growthInfo(c)?.stat??""].join(":");const group=groups.get(key)||[];group.push(c);groups.set(key,group)}
 const get=c=>{const p=E.abilityPreview({trainer:4},{id:c.id,equip:-1},c.attack);return [p.value,p.timing,p.detail].join("|")};
 let total=0,distinct=0,roundedTies=[];
 for(const group of groups.values())for(let i=0;i<group.length;i++)for(const b of group.slice(i+1)){const a=group[i];if(a.element===b.element)continue;total++;if(get(a)!==get(b))distinct++;else roundedTies.push([a.id,b.id].sort((x,y)=>x-y).join(":"))}
 assert.ok(total>=170);assert.equal(distinct,total-7);assert.deepEqual(roundedTies.sort(),["33:393","35:395","51:471","52:472","53:473","60:618","206:383"].sort(),"Only equal effects created by tenths cooldown rounding may tie");
 const [water,light]=[12,489].map(i=>E.creatures[i]);assert.notEqual(get(water),get(light));
 const [electric,wind,psychic]=[42,357,429].map(i=>E.creatures[i]);assert.equal(new Set([electric,wind,psychic].map(get)).size,3);
});

test("card support indicators follow all actual growth and supportive cast target rules",()=>{
 const growthKinds=new Set(),combatKinds=new Set();
 for(const c of E.catalog){
   const g=E.growthInfo(c),s=E.supportTargetInfo(c);
   if(g){assert.equal(s.kind,g.target);growthKinds.add(s.kind);assert.ok(s.label.length>=4);}
   else {
     const expected={grow:"self",drain:"self",reflect:E.abilityValues(c,c.attack).targets>1?"frontline":"self",haste:"nearby",rally:"strong",heal:"weak",regen:"weak",shield:"weak",cleanse:"affected",revive:"fallen"}[c.ability];
     assert.equal(s?.kind,expected,c.name);if(s)combatKinds.add(s.kind);
   }
   assert.equal(E.supportTargetInfo(c,"burst"),null);
 }
 assert.deepEqual([...growthKinds].sort(),["ahead","element","near","self","strong","stronghp"]);
 assert.deepEqual([...combatKinds].sort(),["affected","fallen","frontline","nearby","self","strong","weak"]);
});
test("skill cooldowns floor exactly once to a tenth and retain timing in new battle charges",()=>{
 assert.equal(E.floorCooldown(4.96),4.9);assert.equal(E.floorCooldown(4.9),4.9);assert.equal(E.floorCooldown(5),5);
 assert.equal(E.effectiveCooldown(.3),.5);assert.equal(E.effectiveCooldown(4.96,10),4.4);assert.equal(E.formatCooldown(4.96),"4.9s");
 for(const c of E.catalog){
   assert.equal(c.cd*10,Math.round(c.cd*10),c.name);
   for(const trainer of [4,16,3]){
      const u={id:c.id,equip:-1,tempo:17},o={trainer,trainerLevel:3,team:[u]},raw=E.openingStats(o,u,0).cd,stats=E.creatureStats(o,u,0);
      assert.equal(stats.cooldown%100,0);
      assert.equal(stats.cooldown,Math.round(E.effectiveCooldown(raw)*1000));
   }
 }
 const u=makeUnit(3,-1,10000),p={trainer:16,team:[u]},q={trainer:4,team:[makeUnit(3,-1,10000)]};
 const result=E.battle(p,q,"tenths-charge");
 const initial=result.initial["0:0"].cooldown;
 assert.equal(initial%100,0);
 assert.equal(Math.round(result.charges["0:0"][0].ready*1000),initial);
 for(const event of result.charges["0:0"])if(event.start===event.t)assert.ok(Math.abs((event.ready-event.start)*10-Math.round((event.ready-event.start)*10))<1e-7);
});

test("stat target previews exactly reconcile every training form's next-battle grants without mutating the owner",()=>{
 const forms=E.catalog.filter(E.growthInfo);
 for(const c of forms)for(let source=0;source<6;source++){
  const s=E.start("target-"+c.id+"-"+source,4);s.team=Array(12).fill(null);
  for(let i=0;i<6;i++)if(i!==1)s.team[i]=E.unit(s,i===5?0:12);
  s.team[source]=E.unit(s,c.id);s.team[6]=E.unit(s,c.id);
  const original=JSON.stringify(s),preview=E.statTargetPreview(s,source),actual=E.growthPlan(s,true).filter(v=>v.source===source);
  assert.deepEqual(preview.targets.filter(t=>t.state==="ready").map(t=>({slot:t.slot,amount:t.amount})),actual.map(t=>({slot:t.target,amount:t.amount})),c.name);
  assert.ok(preview.targets.every(t=>t.slot<6&&t.slot>=0));
  assert.ok(preview.targets.filter(t=>t.state==="empty").every(t=>!s.team[t.slot]));
  assert.deepEqual(E.statTargetPreview(s,6),{source:6,stat:E.growthInfo(c).stat,trigger:E.growthInfo(c).trigger,kind:E.growthInfo(c).target,active:false,targets:[]});
  assert.equal(JSON.stringify(s),original);
 }
});
test("stat target preview follows ahead, adjacent, element and conditional cast rules",()=>{
 const find=(kind)=>E.catalog.find(c=>c.stage===1&&E.growthInfo(c)?.target===kind);
 const s=E.start("preview-targets",4);s.team=Array(12).fill(null);
 const ahead=find("ahead");s.team[2]=E.unit(s,ahead.id);
 assert.deepEqual(E.statTargetPreview(s,2).targets,[{slot:0,state:"empty",amount:0}]);
 s.team[0]=E.unit(s,0);assert.equal(E.statTargetPreview(s,2).targets[0].state,"ready");
 s.team[0].hp=s.team[0].attack=s.team[0].defense=100000;
 assert.equal(E.statTargetPreview(s,2).targets[0].state,"capped");
 const mentor=find("element");s.team[2]=E.unit(s,mentor.id);s.team[0]=E.unit(s,0);
 const same=E.catalog.find(c=>c.stage===1&&c.element===mentor.element&&c.id!==mentor.id);
 s.team[5]=E.unit(s,same.id);
 const m=E.statTargetPreview(s,2);assert.ok(m.targets.some(x=>x.slot===0&&x.state==="ready"));assert.ok(m.targets.some(x=>x.slot===5&&x.state==="ready"));assert.ok(m.targets.some(x=>x.slot===3&&x.state==="empty"));
 const healer=E.catalog.find(c=>c.stage===1&&c.ability==="heal");s.team[2]=E.unit(s,healer.id);
 assert.ok(E.statTargetPreview(s,2).targets.every(t=>t.state==="conditional"));
 const grow=E.catalog.find(c=>c.ability==="grow");s.team[2]=E.unit(s,grow.id);
 assert.deepEqual(E.statTargetPreview(s,2).targets,[{slot:2,state:"ready",amount:null}]);
 assert.equal(E.statTargetPreview(s,12),null);
});
