import {chromium,webkit} from "playwright";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
const origin="http://127.0.0.1:8766",url=origin+"/automon/";
const files=new Set(["index.html","style.css","engine.mjs","art.mjs","game.mjs","manifest.webmanifest","icon.svg","icon-192.png","icon-512.png","apple-touch-icon.png","sw.js"]);
const mime={html:"text/html; charset=utf-8",css:"text/css",mjs:"text/javascript",js:"text/javascript",webmanifest:"application/manifest+json",svg:"image/svg+xml",png:"image/png"};
async function online(){let server=createServer(async(req,res)=>{let path=new URL(req.url,origin).pathname;if(path==="/automon/")path+="index.html";let f=path.slice("/automon/".length);if(!path.startsWith("/automon/")||!files.has(f)){res.writeHead(404).end();return}try{res.writeHead(200,{"Content-Type":mime[f.split(".").at(-1)],"Cache-Control":"no-store"});res.end(await readFile("dist/"+f))}catch{res.writeHead(500).end()}});await new Promise((ok,fail)=>{server.on("error",fail);server.listen(8766,"127.0.0.1",ok)});return server}
async function disconnect(server){await new Promise(ok=>{server.close(ok);server.closeAllConnections()})}
async function selectSetup(page,mode="Classic",trainer=0,region=0,check=false,tag=""){
const next=page.locator("[data-act='setupnext']");
await page.getByRole("heading",{name:"Choose your mode"}).waitFor();
assert.equal(await page.locator(".mode-tile").count(),8);
assert.equal(await page.locator(".trainer-tile").count(),0);
assert.ok(await next.isDisabled());
if(check){await page.locator("[data-act='mode:Daily Challenge']").click();assert.ok(await page.locator("#seed").isDisabled());await page.locator("[data-act='mode:Seeded Runs']").click();await page.locator("#seed").fill("wizard-regression");await page.screenshot({path:"reports/"+tag+"-setup-mode.png",fullPage:true})}
await page.locator("[data-act='mode:"+mode+"']").click();assert.equal(await page.locator("[data-act='mode:"+mode+"']").getAttribute("aria-pressed"),"true");await next.click();
await page.getByRole("heading",{name:"Choose your trainer"}).waitFor();
assert.equal(await page.locator(".trainer-tile").count(),20);assert.equal(await page.locator(".mode-tile").count(),0);assert.ok(await next.isDisabled());
await page.locator("[data-act='trainer:"+trainer+"']").click();assert.equal(await page.locator("[data-act='trainer:"+trainer+"']").getAttribute("aria-pressed"),"true");
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"trainer horizontal overflow");
if(check){await page.screenshot({path:"reports/"+tag+"-setup-trainer.png",fullPage:true});await page.locator("[data-act='setupback']").click();assert.equal(await page.locator("[data-act='mode:"+mode+"']").getAttribute("aria-pressed"),"true");assert.equal(await page.locator("#seed").inputValue(),"wizard-regression");await next.click();assert.equal(await page.locator("[data-act='trainer:"+trainer+"']").getAttribute("aria-pressed"),"true")}
await next.click();await page.getByRole("heading",{name:"Choose your region"}).waitFor();assert.equal(await page.locator(".region-tile").count(),6);assert.equal(await page.locator(".trainer-tile").count(),0);assert.ok(await next.isDisabled());await page.locator("[data-act='region:"+region+"']").click();assert.equal(await page.locator("[data-act='region:"+region+"']").getAttribute("aria-pressed"),"true");
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"region horizontal overflow");
if(check){await page.screenshot({path:"reports/"+tag+"-setup-region.png",fullPage:true});await page.locator("[data-act='setupback']").click();assert.equal(await page.locator("[data-act='trainer:"+trainer+"']").getAttribute("aria-pressed"),"true");await next.click();assert.equal(await page.locator("[data-act='region:"+region+"']").getAttribute("aria-pressed"),"true")}
await next.click();await page.locator(".hud").waitFor();assert.ok(await page.locator(".region-arena").count());}

await mkdir("reports",{recursive:true});
for(const [name,launcher] of [["chromium",chromium],["webkit",webkit]]){
const browser=await launcher.launch({headless:true});
try{for(const size of [{width:390,height:844},{width:320,height:667},{width:1024,height:768}]){
let server=await online();let context=await browser.newContext({viewport:size,hasTouch:size.width<500});let page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
try{await page.goto(url);await page.getByRole("button",{name:"New run"}).click();await selectSetup(page,"Classic",19,2,true,name+"-"+size.width);assert.ok(await page.getByText("Wanderer",{exact:true}).count());assert.ok(await page.getByText("Frozen Expanse",{exact:true}).count());await page.locator("[data-act='buy:0']").click();await page.locator("[data-act='fight']").click();await page.locator("[data-act='skip']").click();await page.getByRole("button",{name:"Collect result"}).click();
await page.screenshot({path:"reports/"+name+"-"+size.width+".png",fullPage:true});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"horizontal overflow");
await page.locator("[data-act='settings']").click();await page.getByRole("button",{name:"Install and offline status"}).click();await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await page.getByRole("button",{name:"Check offline readiness"}).click();await page.getByText("Offline ready — all required assets cached").waitFor({timeout:20000});
await disconnect(server);server=null;
await assert.rejects(fetch(origin+"/network-probe-"+Date.now(),{cache:"no-store"}), "origin is unreachable");
await page.goto(url+"?offline=1",{waitUntil:"domcontentloaded"});await page.getByRole("button",{name:/Continue/}).click();assert.ok(await page.locator(".hud").count());
await page.locator("[data-act='settings']").click();await page.getByRole("button",{name:"Home"}).click();await page.getByRole("button",{name:"New run"}).click();await page.getByRole("button",{name:"Start new run"}).click();await page.locator("[data-act='mode:Endless']").click();await page.locator("[data-act='setupnext']").click();await page.locator("[data-act='trainer:19']").click();await page.locator("[data-act='setupcancel']").click();await page.getByRole("button",{name:/Continue · Day 2/}).waitFor();await page.getByRole("button",{name:"New run"}).click();await page.getByRole("button",{name:"Start new run"}).click();await selectSetup(page);await page.locator("[data-act='buy:0']").click();await page.locator("[data-act='fight']").click();await page.locator("[data-act='skip']").click();await page.getByRole("button",{name:"Collect result"}).click();await page.waitForTimeout(300);
await page.goto(url+"?offline=2",{waitUntil:"domcontentloaded"});await page.getByRole("button",{name:/Continue · Day 2/}).waitFor();if(size.width===390){await page.getByRole("button",{name:"Creature codex"}).click();await page.locator("[data-act='synergies']").click();await page.getByRole("heading",{name:"Synergy grimoire"}).waitFor();assert.equal(await page.locator(".synergy-row").count(),30);await page.locator("[data-act='synergyinfo:wildfire']").click();await page.getByText("Burn spreads a smaller burn to another foe.").waitFor();await page.getByRole("button",{name:"Close"}).click();await page.getByRole("button",{name:"Home"}).click();await page.getByRole("button",{name:"New run"}).click();await page.getByRole("button",{name:"Start new run"}).click();await selectSetup(page,"Boss Rush",0,0);await page.locator(".boss-preview").waitFor();await page.locator("[data-act='buy:0']").click();await page.locator("[data-act='fight']").click();await page.locator("#combatfx").waitFor();await page.locator(".boss-banner").waitFor();await page.screenshot({path:"reports/"+name+"-boss.png",fullPage:true});await page.locator("[data-act='skip']").click();await page.getByRole("button",{name:"Collect result"}).click();}assert.equal(errors.length,0,errors.join("\n"));console.log(name,size,"online, disconnected origin, offline run and recovery passed");
}finally{await context.close();if(server)await disconnect(server)}
}}finally{await browser.close()}}
