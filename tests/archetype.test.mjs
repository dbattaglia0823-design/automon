import test from "node:test";
import assert from "node:assert/strict";
import {E} from "../engine.mjs";
test("individual and multi-caster shields skip a full shield without changing application amount or cap",()=>{
 const id=E.activeCreatures.find(c=>c.family===15&&c.stage===1).id,u=(id,equip=-1)=>({id,equip,hp:0,attack:0,defense:1000});
 const p={trainer:4,team:[u(id,44),u(id)],blessings:{"equip:44":2}},q={trainer:4,team:[null,{id:0,equip:-1,hp:5000,attack:0,defense:1000}]};
 const r=E.battle(p,q,"shield-cap");
 const shields=r.log.filter(x=>x.type==="shield"&&x.from?.startsWith("0:"));
 const cast=E.whole(E.abilityValues(E.creatures[id],r.initial["0:0"].attack,4).amount),remaining=r.initial["0:0"].maxHealth-r.initial["0:0"].shield-cast;
 assert.ok(remaining>0&&remaining<cast);
 const tickCast=Math.ceil(r.initial["0:0"].cooldown/250)*.25;
 assert.deepEqual(shields.slice(0,2).map(x=>[x.t,x.to,x.n]),[[tickCast,"0:0",cast],[tickCast,"0:0",remaining]]);
 assert.deepEqual(shields.slice(2,4).map(x=>[x.t,x.to,x.n]),[[tickCast*2,"0:1",cast],[tickCast*2,"0:1",cast]]);
 assert.ok(shields.every(x=>x.n>0));assert.ok(Object.values(r.final).every(u=>u.stats.shield<=u.stats.maxHealth));
 assert.match(E.describeAbility(id),/without a full shield/);assert.deepEqual(E.battle(p,q,"shield-cap"),r);
});
