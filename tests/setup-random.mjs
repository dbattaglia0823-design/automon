import assert from "node:assert/strict";

// Exercise the same action the player sees. Each roll is a choice, not a
// confirmation; eligible source IDs and the existing selection summary agree.
export async function verifyRandomSelection(page,kind,{touch=false}={}){
 const button=page.locator('[data-act="'+kind+':random"]'),next=page.locator('[data-act="setupnext"]');
 const step=kind==="trainer"?"1":"2",card=page.locator("."+kind+"-tile"),selected=page.locator("."+kind+"-tile.selected");
 assert.ok(await button.isVisible());
 const eligible=await card.evaluateAll(cards=>cards.filter(c=>!c.disabled).map(c=>c.dataset.act));
 assert.ok(eligible.length);
 const packNames=await page.locator(".setup-pack-chip").allTextContents();
 const challenge=kind==="region"?await page.locator("#guardian-challenge").isChecked():null;
 let previous=await selected.count()?await selected.getAttribute("data-act"):null;
 for(let roll=0;roll<6;roll++){
  if(touch)await button.tap();else await button.click();
  assert.equal(await page.locator(".dense-setup").getAttribute("data-setup-step"),step);
  assert.equal(await page.locator(".hud").count(),0);
  assert.equal(await selected.count(),1);
  assert.equal(await page.locator("."+kind+"-tile[aria-pressed='true']").count(),1);
  const choice=await selected.getAttribute("data-act");
  assert.ok(eligible.includes(choice),"Random must never select a locked or retired trainer");
  if(previous&&eligible.length>1)assert.notEqual(choice,previous,"A reroll should visibly choose a different available option");
  assert.equal(await selected.getAttribute("aria-pressed"),"true");
  assert.equal(await next.isDisabled(),false);
  const chosenName=await selected.locator(kind==="trainer"?":scope > b":".region-copy > b").textContent();
  assert.equal(await page.locator(".selection-detail > b").textContent(),chosenName);
  assert.deepEqual(await page.locator(".setup-pack-chip").allTextContents(),packNames);
  if(challenge!==null)assert.equal(await page.locator("#guardian-challenge").isChecked(),challenge);
  previous=choice;
 }
 return previous;
}

export async function readSetupProfile(page){
 return page.evaluate(async()=>{
  const db=await new Promise((resolve,reject)=>{const q=indexedDB.open("mythbound-arena",1);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
  try{
   const tx=db.transaction("state","readonly"),store=tx.objectStore("state"),get=key=>new Promise((resolve,reject)=>{const r=store.get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
   const [active,backup]=await Promise.all([get("active"),get("backup")]);return {active,backup,fallback:localStorage.getItem("mythbound-fallback")};
  }finally{db.close()}
 });
}
