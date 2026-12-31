import {verifyRandomSelection} from "./setup-random.mjs";
import {chromium,webkit} from "playwright";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname} from "node:path";
const root=resolve("dist"), port=Number(process.env.LANDSCAPE_PORT||8767), origin="http://127.0.0.1:"+port;
const mime={".webp":"image/webp",".html":"text/html",".css":"text/css",".mjs":"text/javascript",".js":"text/javascript",".svg":"image/svg+xml",".png":"image/png",".webmanifest":"application/manifest+json"};
const server=createServer(async(req,res)=>{try{const p=resolve(root,"."+new URL(req.url,origin).pathname.replace(/\/$/,"/index.html"));if(!p.startsWith(root+"/"))return res.writeHead(404).end();res.writeHead(200,{"Content-Type":mime[extname(p)]||"application/octet-stream"});res.end(await readFile(p))}catch{res.end()}});
await new Promise(ok=>server.listen(port,"127.0.0.1",ok));
const engines=process.env.LANDSCAPE_LOCAL_CHROMIUM?[["chromium",chromium,{executablePath:process.env.LANDSCAPE_LOCAL_CHROMIUM}]]:[["chromium",chromium,{}],["webkit",webkit,{}]];
await mkdir("reports",{recursive:true});
try{
for(const [name,launcher,options] of engines){
 const browser=await launcher.launch({headless:true,...options});try{
 for(const viewport of [{width:874,height:402},{width:874,height:360},{width:667,height:320},{width:874,height:320}].filter(v=>!process.env.LANDSCAPE_SIZE||process.env.LANDSCAPE_SIZE===v.width+"x"+v.height)) {
  const context=await browser.newContext({viewport,hasTouch:true}); const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
  const click=act=>page.locator('[data-act="'+act+'"]').first().click();
  const safe=viewport.width===874?{left:62,right:62,bottom:21,top:0}:{left:0,right:0,bottom:0,top:0};
  async function fit(label,{finite=false,controls=[],modal=false}={}){
    await page.evaluate(safe=>{for(const [e,n] of Object.entries(safe)){document.documentElement.style.setProperty("--landscape-"+e,n+"px");document.querySelector(".shell")?.style.setProperty("--battle-safe-"+e,n+"px")}},safe);
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const g=await page.evaluate(({controls,modal})=>{
      const doc=document.documentElement,main=document.querySelector("#app>main"),m=document.querySelector("dialog[open]");
      const rect=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,right:b.right,bottom:b.bottom,w:b.width,h:b.height}};
      return {screen:doc.dataset.screen,w:doc.scrollWidth,h:doc.scrollHeight,iw:innerWidth,ih:innerHeight,scrollY,main:rect(main),mainScroll:main.scrollHeight-main.clientHeight,
       controls:controls.map(s=>[s,[...document.querySelectorAll(s)].map(rect)]),dialog:m?rect(m):null,dialogScroll:m?.querySelector(".dialog-body")?.scrollHeight};
    },{controls,modal});
    const msg=name+" "+viewport.width+"x"+viewport.height+" "+label+" "+JSON.stringify(g);
    assert.ok(g.w<=g.iw+1&&g.h<=g.ih+2&&g.scrollY===0,msg);
    if(finite)assert.ok(g.mainScroll<=3,msg);
    const within=b=>b.x>=safe.left-1&&b.right<=g.iw-safe.right+1&&b.y>=safe.top-1&&b.bottom<=g.ih-safe.bottom+1&&b.w>0&&b.h>0;
    for(const [sel,boxes] of g.controls){assert.ok(boxes.length,msg+" missing "+sel);for(const b of boxes)assert.ok(within(b),msg+" clipped "+sel)}
    if(modal)assert.ok(g.dialog&&within(g.dialog),msg);
    if(await page.locator(".unified-board").count()){
      const badCards=await page.locator(".unified-board .creature-card").evaluateAll(cards=>cards.flatMap(card=>{
        const marker=card.querySelector(".support-target"),badges=card.querySelector(".creature-badges"),stats=card.querySelector(".battle-statline");
        const r=card.getBoundingClientRect(),m=marker?.getBoundingClientRect(),b=badges?.getBoundingClientRect(),level=card.querySelector(".stage-badge");
        const overlaps=q=>m&&q&&m.left<q.right-.5&&m.right>q.left+.5&&m.top<q.bottom-.5&&m.bottom>q.top+.5;
        const overlap=overlaps(b)||overlaps(card.querySelector(".name")?.getBoundingClientRect())||overlaps(stats?.getBoundingClientRect());
        const out=m&&(m.left<r.left-1||m.right>r.right+1||m.top<r.top-1||m.bottom>r.bottom+1);
        const badgesOut=!b||b.left<r.left-1||b.right>r.right+1||b.top<r.top-1;
        return !stats||stats.children.length!==2||!level||!/^Lv\. [1-4]$/.test(level.textContent)||badgesOut||card.querySelector(".rarity-mark,.ability-stat")||overlap||out?[{id:card.dataset.creature,overlap,out,marker:m?.toJSON(),badges:b?.toJSON()}]:[];
      }));
      assert.deepEqual(badCards,[],msg+" compact card target overlap");

      const names=await page.locator("#shop .recruit-offer .creature-card, .team-panel .arena .prep-figure.creature-card").evaluateAll(cards=>cards.map(card=>{
        const name=card.querySelector(".name"),stats=card.querySelector(".battle-statline"),art=card.querySelector(".prep-sprite, :scope > svg");
        const n=name.getBoundingClientRect(),s=stats.getBoundingClientRect(),c=card.getBoundingClientRect(),a=art.getBoundingClientRect();
        const line=parseFloat(getComputedStyle(name).lineHeight);
        const badge=card.closest(".offer")?.querySelector(".owned-preview,.merge-preview")?.getBoundingClientRect();
        const badgeCoversName=badge&&badge.left<n.right&&badge.right>n.left&&badge.top<n.bottom&&badge.bottom>n.top;
        return {name:name.textContent,nameHeight:n.height,line,nameTop:n.top,nameBottom:n.bottom,statsTop:s.top,statsBottom:s.bottom,cardTop:c.top,cardBottom:c.bottom,artHeight:a.height,badgeCoversName};
      }));
      assert.ok(names.length>0&&names.every(n=>n.nameHeight>=n.line-.75&&n.nameBottom<=n.statsTop+.5&&n.nameTop>=n.cardTop&&n.statsBottom<=n.cardBottom+.5&&n.artHeight>=10&&!n.badgeCoversName),msg+" creature name clipped or overlapped "+JSON.stringify(names));
    }

    if(["home","trainer","team","full warband","battle","guardian reward","milestone","codex","settings"].includes(label)){
      if(label==="full warband")await page.evaluate(async()=>{const urls=[...document.querySelectorAll(".team-panel svg image,#shop svg image")].map(e=>e.getAttribute("href")).filter(Boolean);await Promise.all([...new Set(urls)].map(src=>{const i=new Image();i.src=src;return i.decode()}));});
      await page.screenshot({path:"reports/landscape-"+name+"-"+viewport.width+"x"+viewport.height+"-"+label+".png"});
    }
  }
  try{
   await page.goto(origin);await page.locator(".home-actions").waitFor();await fit("home",{finite:true,controls:[".home-actions button"]});
   for(const act of ["help","settings","install","records","progression","codex","custom"]){
     // install is reached from settings rather than home.
     if(act==="install"){await click("settings");await click("install");}else await click(act);
     await fit(act,{finite:["help","settings","install","custom"].includes(act),controls:[".page-heading"]});
     if(act==="progression")for(const tab of ["trainers","regions","elements","challenges","cosmetics","collection","discoveries","overview"]){await click("progresstab:"+tab);await fit("progression "+tab,{controls:[".progress-tabs button"]})}
     if(act==="codex"){
       assert.equal(await page.locator("#catalog .codex-family").count(),94);
       assert.equal(await page.locator("#catalog [data-family='0'] .creature-card").count(),5);
       assert.ok(await page.locator("#catalog [data-family='0'] .codex-family-heading").isVisible());
       await page.locator("#query").fill("dragon");await fit("codex filtered",{controls:[".archive-filters"]});
       const creature=page.locator("#catalog .creature-card").first();if(await creature.count()){await creature.click();await fit("codex inspection",{modal:true,controls:["dialog .dialog-heading"]});await click("close")}
       for(const sub of ["db:trainers","db:equipment","db:items","db:status","synergies","bosses"]){await click(sub);await fit(sub,{controls:[".page-heading"]});await page.locator("main [data-act='codex']").first().click()}
     }
     await click("home")
   }
   await click("new");assert.equal(await page.locator("#seed,.mode-tile,#guardian-challenge").count(),0);assert.deepEqual(await page.locator(".setup-steps li b").allTextContents(),["Packs","Trainer","Region"]);await fit("packs",{finite:true,controls:[".pack-tile",".setup-actions button","[data-act='packs:reroll']"]});
   const packs=()=>page.locator("[data-pack-id]").evaluateAll(els=>els.map(el=>el.dataset.packId).sort());
   const firstPacks=await packs();await click("packs:reroll");const rerolled=await packs();assert.equal(new Set(rerolled).size,4);assert.notDeepEqual(rerolled,firstPacks);
   await fit("rerolled packs",{finite:true,controls:[".pack-tile",".setup-actions button","[data-act='packs:reroll']"]});
   await click("setupnext");await click("setupback");assert.deepEqual(await packs(),rerolled);
   await click("setupnext");await fit("trainer",{finite:true,controls:[".trainer-tile",".trainer-perk",".setup-actions button"]});
   assert.equal(await page.locator(".trainer-perk:visible").count(),10);
   assert.ok(await page.locator(".trainer-perk").evaluateAll(els=>els.every(e=>{const a=e.getBoundingClientRect(),b=e.closest(".trainer-tile").getBoundingClientRect();return e.textContent.trim().length>=8&&a.top>=b.top-1&&a.bottom<=b.bottom+1&&e.scrollWidth<=e.clientWidth+1})));
   await verifyRandomSelection(page,"trainer",{touch:true});await fit("random trainer",{finite:true,controls:[".trainer-tile",".setup-actions button"]});await click("trainer:0");await click("setupnext");await fit("region",{finite:true,controls:[".region-tile",".guardian-option",".setup-actions button"]});
   await page.locator("#guardian-challenge").check();await verifyRandomSelection(page,"region",{touch:true});await fit("random region",{finite:true,controls:[".region-tile",".guardian-option",".setup-actions button"]});for(let id=0;id<6;id++){await click("region:"+id);await fit("selected region "+id,{finite:true,controls:[".region-tile",".guardian-option",".setup-actions button"]});assert.ok(await page.locator(".region-tile").evaluateAll(els=>els.every(el=>el.getBoundingClientRect().bottom<=document.querySelector(".setup-footer").getBoundingClientRect().top+1)),"Region options must not be hidden behind navigation")}await click("region:0");await click("setupback");await click("setupnext");assert.ok(await page.locator("#guardian-challenge").isChecked());await page.locator("#guardian-challenge").uncheck();await click("setupnext");await page.locator(".unified-board").waitFor();
   assert.ok(await page.evaluate(async ids=>{const {E}=await import("./engine.mjs");return [...document.querySelectorAll("#shop .recruit-offer [data-creature]")].every(el=>E.packCreature({packIds:ids},Number(el.dataset.creature)))},rerolled));
   await fit("team",{finite:true,controls:[".hud",".team-panel .prep-figure","#shop .offer",".round-actions button"]});
   await click("buy:0");await fit("team populated",{finite:true,controls:[".team-panel .prep-figure","#shop .offer",".round-actions button"]});
   const artBoxes=await page.locator("#shop .recruit-offer .slot > svg").evaluateAll(els=>els.map(el=>{const b=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();return {w:b.width,h:b.height,x:b.x,y:b.y,right:b.right,bottom:b.bottom,parent:{x:p.x,y:p.y,right:p.right,bottom:p.bottom}}}));assert.ok(artBoxes.length>0&&artBoxes.every(b=>b.w>=12&&b.h>=12&&b.x>=b.parent.x-1&&b.right<=b.parent.right+1&&b.y>=b.parent.y-1&&b.bottom<=b.parent.bottom+1), "merchant art visible "+JSON.stringify(artBoxes));
   await click("bonuses");await fit("bonuses",{modal:true,controls:["dialog .dialog-heading"]});await click("close");
   await click("specialshop");await fit("merchant",{modal:true,controls:["dialog .dialog-heading"]});await click("close");
   await page.locator(".team-panel [data-creature]").first().tap();await fit("creature inspector",{modal:true,controls:["dialog .dialog-heading"]});await click("close");
   const day=await page.locator(".hud-day b").textContent();await page.setViewportSize({width:390,height:844});await page.setViewportSize(viewport);await fit("rotation",{finite:true,controls:[".round-actions button"]});assert.equal(await page.locator(".hud-day b").textContent(),day);
   await click("fight");await fit("battle",{controls:["#battlefield","#battle-controls button"]});await click("skip");await fit("battle results",{controls:["#battle-controls button"]});await click("settle");
   async function fixture(kind){
    await page.evaluate(async kind=>{
      const {E}=await import("./engine.mjs");
      const db=await new Promise((ok,fail)=>{const r=indexedDB.open("mythbound-arena",1);r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
      const data=await new Promise((ok,fail)=>{const r=db.transaction("state").objectStore("state").get("active");r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
      const s=kind==="ending"?E.start("landscape-ending",0,0,"Classic"):E.startExpedition("landscape-fixture",0,0);
      if(kind==="full"){for(let i=0;i<12;i++)s.team[i]=E.unit(s,E.activeCreatures.filter(c=>c.stage===1)[i].id);s.day=10;s.gold=100;}
      else if(kind==="ending"){s.team[0]=E.unit(s,0);s.wins=9;s.day=10;s.phase="result";s.pending={enemy:{focus:"test"},result:{win:true,hp:[1,0],duration:1}};E.settle(s);}
      else {s.day=5;s.wins=4;s.team[0]=E.unit(s,0);s.history=Array.from({length:4},()=>({win:true,elements:["Fire"]}));s.phase="result";s.pending={enemy:{focus:"test",team:[]},result:{win:true,...(kind==="guardian"?{boss:"root"}:{}),hp:[1,0],duration:1,log:[]}};if(!E.settle(s))throw Error("fixture settlement failed");}
      if(!E.valid(s))throw Error("invalid "+kind+" fixture");
      data.run=s;await new Promise((ok,fail)=>{const tx=db.transaction("state","readwrite");tx.objectStore("state").put(data,"active");tx.oncomplete=ok;tx.onerror=()=>fail(tx.error)});db.close();
    },kind);
    await page.goto(origin+"/?fixture="+kind);await page.locator(".home-actions").waitFor();await fit("home with saved run",{finite:true,controls:[".home-actions button"]});await click("continue");
   }
   await fixture("full");await fit("full warband",{finite:true,controls:[".team-panel .prep-figure","#shop .offer",".round-actions button"]});
   assert.ok(await page.locator(".team-panel .prep-sprite svg").evaluateAll(els=>els.length===12&&els.every(e=>{const b=e.getBoundingClientRect(),p=e.closest(".prep-figure").getBoundingClientRect();return b.height>=10&&b.width>=10&&b.y>=p.y-1&&b.bottom<=p.bottom+1})), "all twelve warband sprites are visible");
   await fixture("guardian");await fit("guardian reward",{finite:true,controls:[".guardian-reward-card","[data-act=home]"]});
   await page.locator(".guardian-reward-card").first().click();await fit("milestone",{finite:true,controls:[".milestone-card","[data-act=home]"]});
   await fixture("ending");await fit("ending",{finite:true,controls:["[data-act=endless]","[data-act=finish]"]});
   assert.deepEqual(errors,[]);console.log("PASS",name,viewport);
  }finally{await context.close()}
 }
 }finally{await browser.close()}
}
}finally{server.close()}
