import test from "node:test";
import assert from "node:assert/strict";
import {E} from "../engine.mjs";
test("four-pack shelves favor missing eligible elements without altering rarity or locking the whole board",()=>{
 let repeats=0;
 for(let i=0;i<96;i++){const seed="pack-row:"+i,s=E.startExpedition(seed),t=E.startExpedition(seed);
   assert.deepEqual(s.shop,t.shop);assert.equal(s.packIds.length,4);
   for(const day of [1,3,5,7,15]){
     s.day=day;const odds=E.shopOdds(s);E.refresh(s,true);assert.deepEqual(E.shopOdds(s),odds);
     const cards=s.shop.slice(0,5).map(o=>E.creatures[o.id]),seen=new Set();
     cards.slice(0,3).forEach(c=>{const eligible=E.runCreatures(s).filter(k=>k.stage===1&&k.rarity===c.rarity);
       if(eligible.some(k=>!seen.has(k.element)))assert.ok(!seen.has(c.element));seen.add(c.element)});
     assert.ok(cards.every(c=>s.packIds.includes("element-"+c.element.toLowerCase())));
     if(cards.slice(3).some(c=>seen.has(c.element)))repeats++;
   }
   const locked=s.shop[4];locked.locked=true;E.refresh(s);assert.deepEqual(s.shop[4],locked);
   assert.ok(E.valid(JSON.parse(JSON.stringify(s))));
 }
 assert.ok(repeats>0,"unrestricted slots can offer previously seen colors");
});
