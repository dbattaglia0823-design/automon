// Mythbound Arena: deterministic, DOM-independent rules. Original content.
export const E = (function makeEngine(){
const formationOrder=side=>side?[0,2,4,1,3,5]:[4,2,0,5,3,1];
const depth=slot=>Math.floor(slot/2),lane=slot=>slot%2,frontSlot=slot=>slot>=0&&slot<2,rearSlot=slot=>slot>=4&&slot<6;
const distance=(a,b)=>Math.abs(depth(a)-depth(b))+Math.abs(lane(a)-lane(b));
const positionName=slot=>slot<0||slot>=6?"Reserve":["Front","Middle","Rear"][depth(slot)];
const types=["Fire","Water","Nature","Electric","Earth","Ice","Wind","Metal","Psychic","Shadow","Light","Dragon","Venom","Spirit","Cosmic"];
const raw=[
["Emberkit",0,"assassin","burn","fox"],["Cinderhorn",0,"tank","reflect","ram"],["Ashmoth",0,"support","spread","moth"],["Pyrebeak",0,"damage","burst","bird"],
["Reefling",1,"healer","heal","fish"],["Tidejaw",1,"damage","chain","serpent"],["Shellwarden",1,"tank","shield","turtle"],["Mistfin",1,"controller","slow","ray"],
["Mossbuck",2,"tank","regen","stag"],["Briarling",2,"damage","poison","plant"],["Fernwhisp",2,"healer","heal","spirit"],["Sporecap",2,"support","rally","mushroom"],
["Voltwing",3,"assassin","crit","bird"],["Sparkram",3,"damage","chain","ram"],["Coilwyrm",3,"support","haste","serpent"],
["Dunetusk",4,"tank","shield","boar"],["Quartzclaw",4,"damage","burst","crab"],["Burrowimp",4,"support","rally","imp"],
["Rimefox",5,"controller","freeze","fox"],["Glacierback",5,"tank","reflect","turtle"],["Snowmoth",5,"support","cleanse","moth"],
["Galeswift",6,"assassin","crit","bird"],["Cloudray",6,"support","haste","ray"],["Stormheron",6,"damage","chain","bird"],
["Gearhound",7,"damage","burst","hound"],["Rivetbeetle",7,"tank","shield","beetle"],["Cogspider",7,"support","rally","spider"],
["Dreamowl",8,"controller","silence","owl"],["Mindhare",8,"support","haste","hare"],["Mirrormask",8,"tank","reflect","mask"],
["Gloomcat",9,"assassin","curse","cat"],["Gravebat",9,"healer","drain","bat"],["Duskshade",9,"support","revive","spirit"],
["Dawnstag",10,"healer","heal","stag"],["Halocherub",10,"support","cleanse","owl"],["Sunlion",10,"damage","burst","lion"],
["Scalelet",11,"damage","grow","dragon"],["Viperbud",12,"controller","poison","serpent"],["Lanternwisp",13,"healer","revive","lantern"],["Starwhale",14,"damage","multicast","whale"]];
const rarity=["Common","Uncommon","Rare","Epic","Legendary","Mythical","Celestial"];
const ability={burn:"Stack burn on a foe this battle.",reflect:"Gain retaliatory thorns this battle.",spread:"Burn two enemies.",burst:"Deal 2.4× attack to a foe.",heal:"Restore the weakest ally.",chain:"Hit up to three foes.",shield:"Shield the weakest ally without a full shield.",slow:"Delay a foe's attacks.",regen:"Restore health over time.",poison:"Stack poison this battle.",rally:"Boost the strongest living allies’ ATK for this battle.",crit:"Deal a powerful critical strike.",haste:"Advance nearby allies’ ability timers.",freeze:"Disable a foe briefly.",cleanse:"Remove harmful statuses from allies.",silence:"Disable enemy abilities.",curse:"Amplify damage taken.",drain:"Deal damage and heal self.",revive:"Restore a fallen ally once.",grow:"Increase own attack for this battle.",multicast:"Cast two bolts.",train:"Grant permanent stats after battle or victory.",shock:"Apply shock to enemies."};
// Explicit legacy base rarity preserves existing saves, prices and creature identities.
const legacyBaseRanks=[0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3,4,4,4,4,4,4,4,4];
const creatures=raw.flatMap(([name,e,role,a,shape],family)=>[1,2,3].map(stage=>({id:family*3+stage-1,family,stage,name:name+[""," Ascendant"," Sovereign"][stage-1],element:types[e],shape,role,ability:a,rarity:rarity[legacyBaseRanks[family]],attack:(role==="damage"||role==="assassin"?14:10)+family%4*2+(stage-1)*9,defense:(role==="tank"?7:2)+stage*2,hp:(role==="tank"?78:52)+family%5*5+(stage-1)*39,cd:5-family%3*.5-(stage-1)*.5,lore:`A ${types[e].toLowerCase()} creature from the ${["old wilds","forgotten sanctuaries","outer rift"][family%3]}. Its ${a} ability grows stronger with every evolution.`})));
// Append-only IDs keep all v0.1 saves compatible. Branches are explicit, not ID arithmetic.
const apexSpecs=[
[0,"Solflare Kitsune","Fire","sun"],[0,"Eclipsed Kitsune","Shadow","moon"],
[8,"Verdant Monarch","Nature","sun"],[8,"Hollow Antler","Spirit","moon"],
[18,"Aurora Vulpin","Light","sun"],[18,"Whiteout Vulpin","Ice","moon"],
[25,"Aegis Colossus","Metal","sun"],[25,"Null Carapace","Psychic","moon"],
[36,"Worldscale","Dragon","sun"],[36,"Voidscale","Cosmic","moon"],
[39,"Astral Leviathan","Cosmic","sun"],[39,"Nightsea Leviathan","Shadow","moon"]];
for(const [family,name,element,branch] of apexSpecs){let c=creatures[family*3+2];creatures.push({...c,id:creatures.length,stage:4,name,element,branch,attack:c.attack+11,defense:c.defense+4,hp:c.hp+55,cd:Math.max(1.5,c.cd-.5),lore:"An awakened form of "+c.name+", retaining and strengthening its ancestral "+c.ability+" ability."})}
// IDs 132–134 are permanently reserved for deleted content; never reuse them.
creatures.length=135;
let nextFamily=41;

// Append-only catalog: every element has at least two base families at every rarity.
// The order of elements and creature IDs has no effect on recruitment rank.
const catalogThemes=[
  ["Fire","Coal Soot Ember Flint Cinder Blaze Scorch Pyre Magma Inferno Furnace Solar Phoenix Hellfire","fox beetle ram moth hound bird boar lion serpent dragon crab stag owl spirit","burn reflect spread burst"],
  ["Water","Brook Foam Ripple Pool Tide Coral Brine Geyser Surge Abyss Maelstrom Ocean Deluge Nereid","fish crab ray turtle serpent bird moth hound whale lion dragon stag owl spirit","heal chain shield slow"],
  ["Nature","Sprout Moss Clover Bark Thicket Fern Ivy Canopy Bramble Grove Wildroot Evergreen Ancient Worldtree","hare plant beetle mushroom stag moth boar owl cat ram dragon bird lion spirit","regen poison heal rally"],
  ["Electric","Static Spark Flicker Charge Volt Current Pulse Arc Thunder Lightning Tempest Storm Bolt Skyfire","hare beetle bird ram fox serpent spider ray hound lion dragon stag owl spirit","crit chain haste burst"],
  ["Earth","Pebble Dust Sand Clay Shale Stone Quartz Granite Crag Boulder Obsidian Mountain Titan Bedrock","crab imp boar beetle ram turtle spider hound stag lion serpent dragon mask spirit","shield burst rally reflect"],
  ["Ice","Flurry Sleet Frost Snow Rime Hail Glaze Icefall Glacier Blizzard Tundra Polar Whitewind Permafrost","hare fox moth owl turtle ray stag hound serpent lion dragon whale bird spirit","freeze reflect cleanse slow"],
  ["Wind","Breeze Gust Drift Zephyr Gale Cloud Kite Squall Cyclone Vortex Sky Hurricane Jetstream Highwind","bird moth hare bat ray owl fox serpent stag lion dragon whale hound spirit","crit haste chain slow"],
  ["Metal","Tin Copper Rivet Cog Iron Steel Brass Alloy Chrome Forge Titanium Adamant Mercury Platinum","beetle spider hound crab ram turtle bird boar serpent lion dragon stag mask spirit","burst shield rally reflect"],
  ["Psychic","Hush Thought Dream Echo Mind Vision Trance Mirror Oracle Psyche Illusion Prophecy Insight Reverie","hare owl mask moth cat ray fox spider stag lion dragon whale bird spirit","silence haste reflect multicast"],
  ["Shadow","Dusk Shade Sable Gloom Night Umber Grave Ebon Wraith Void Umbra Eclipse Oblivion Nocturne","cat bat imp moth hound spider fox mask serpent lion dragon stag owl spirit","curse drain revive rally"],
  ["Light","Glimmer Glow Dawn Ray Halo Beacon Lumen Prism Radiant Sun Auric Zenith Seraph Daystar","hare bird owl moth stag fox lantern ray hound lion dragon whale mask spirit","heal cleanse burst shield"],
  ["Dragon","Scale Claw Fang Wyrm Horn Drake Ridge Wyvern Ancient Crown Elder Emperor World Primeval","serpent dragon ram bird crab dragon boar dragon lion dragon serpent dragon mask spirit","grow burst reflect crit"],
  ["Venom","Sap Spine Sting Fume Viper Toxin Thorn Bile Miasma Acid Plague Basilisk Virulent Nightshade","beetle spider serpent mushroom plant moth crab fox boar lion dragon bat mask spirit","poison curse drain slow"],
  ["Spirit","Wisp Mote Veil Mist Soul Lantern Rune Ghost Haunt Spectral Ethereal Ancestral Astral Beyond","lantern spirit mask owl cat bat hare fox stag lion dragon whale bird moth","revive heal rally cleanse"],
  ["Cosmic","Dust Comet Meteor Nova Orbit Nebula Quasar Pulsar Galaxy Gravity Singularity Supernova Cosmos Infinity","ray beetle fish moth owl serpent fox mask whale lion dragon stag bird spirit","multicast chain grow haste"]
];
const roleByAbility={burn:"damage",reflect:"tank",spread:"damage",burst:"damage",heal:"healer",chain:"damage",shield:"tank",slow:"controller",regen:"healer",poison:"controller",rally:"support",crit:"assassin",haste:"support",freeze:"controller",cleanse:"support",silence:"controller",curse:"controller",drain:"healer",revive:"healer",grow:"damage",multicast:"damage"};
const newNames=new Set(creatures.filter(c=>c.stage===1).map(c=>c.name));
for(const [element,prefixList,shapeList,abilityList] of catalogThemes){
  const prefixes=prefixList.split(" "),shapes=shapeList.split(" "),abilities=abilityList.split(" ");
  for(let rank=0;rank<rarity.length;rank++){
    const existing=creatures.filter(c=>c.stage===1&&c.element===element&&c.rarity===rarity[rank]).length;
    for(let k=existing;k<2;k++){
      const index=rank*2+k,shape=shapes[index],a=abilities[(rank+k)%abilities.length],role=roleByAbility[a],family=nextFamily++;
      let name=prefixes[index]+shape[0].toUpperCase()+shape.slice(1);
      if(newNames.has(name))name=element+" "+name;
      if(newNames.has(name))throw new Error("Duplicate creature name "+name);
      newNames.add(name);
      for(let stage=1;stage<=3;stage++)creatures.push({
        id:creatures.length,family,stage,name:name+[""," Ascendant"," Sovereign"][stage-1],element,shape,role,ability:a,
        rarity:rarity[rank],attack:(role==="damage"||role==="assassin"?14:10)+rank+index%3+(stage-1)*9,
        defense:(role==="tank"?7:2)+stage*2+Math.floor(rank/2),hp:(role==="tank"?78:52)+rank*3+index%4*3+(stage-1)*39,
        cd:5-index%3*.5-(stage-1)*.5,lore:"A "+element.toLowerCase()+" creature of the "+prefixes[index].toLowerCase()+" lineage. Its "+a+" ability strengthens through evolution."
      });
    }
  }
}
// The active roster is explicitly curated, not inferred from ID order or rarity.
// Keep the full historical ID table for saves, old battles, and unfinished legacy teams.
// Flat health adjustment applied once to every catalog form, not per copy merged.
const flatHealthBonus=140;
const legacyFlatHealthBonus=40;
// Preserve all deleted ID reservations before appending future content.
creatures.length=Math.max(creatures.length,720);
const catalog=Object.freeze(creatures.filter(Boolean));
// One stable species name across all stages, including both awakening branches.
// Keep original labels as search aliases for old screenshots, records and tooling.
const familyNames=new Map(catalog.filter(c=>c.stage===1).map(c=>[c.family,c.name]));
for(const c of catalog){c.legacyName=c.name;c.name=familyNames.get(c.family)??c.name}

// Rarity identifies the family, not the creature’s level. Preserve the existing recruitable base ranks and IDs.
const legacyRecruitRanks=new Map(catalog.filter(c=>c.stage===1).map(c=>[c.family,rarity.indexOf(c.rarity)]));
const baseRanks=new Map([...legacyRecruitRanks].map(([family,rank])=>[family,Math.min(4,rank)]));
for(const c of catalog)c.rarity=rarity[baseRanks.get(c.family)];

// Explicit round-end training replaces a monster's combat cast, not adds
// a hidden passive. Fixed bonuses never scale with accumulated attack.
const growthSpecs=Object.freeze({"10":["hp","ahead","battle",5],"22":["attack","ahead","battle",1],"28":["power","element","victory",12],"33":["hp","strong","battle",8],"41":["power","element","battle",10],"46":["attack","self","victory",2],"53":["power","element","battle",8],"70":["hp","near","battle",4],"74":["hp","ahead","victory",14],"86":["power","element","victory",16],"113":["attack","ahead","battle",1],"129":["defense","self","battle",1],"143":["attack","strong","battle",2],"150":["hp","self","victory",7],"167":["power","element","victory",10],"172":["attack","self","victory",1],"198":["power","element","battle",8],"203":["defense","ahead","battle",1],"213":["attack","self","battle",1],"216":["power","element","victory",16],"189":["power","element","battle",12],"220":["attack","self","victory",4],"222":["attack","ahead","victory",5],"66":["hp","near","battle",5],"89":["defense","self","battle",1],"103":["hp","stronghp","battle",9],"165":["defense","stronghp","victory",2],"68":["power","element","battle",8],"92":["power","element","battle",8],"101":["power","element","victory",10],"116":["tempo","element","battle",3],"125":["power","element","battle",10],"148":["power","element","victory",12],"177":["power","element","victory",12]});
const combatVariants=Object.freeze({"50":["spread",4],"52":["spread",6],"59":["heal",2],"62":["shield",2],"64":["slow",3],"88":["shock",3],"99":["shield",2],"111":["freeze",2],"121":["chain",4],"123":["slow",3],"135":["reflect",2],"147":["silence",2],"170":["shield",6],"182":["reflect",2],"196":["poison",3]});
const growthLabels={attack:"ATK",defense:"DEF",hp:"HP",power:"ability power",tempo:"cooldown reduction"};
// Small elemental accents differentiate otherwise identical ability lines.
// Keep combat rarity bands and integer point caps authoritative.
const elementalAbilityAccent=Object.freeze({Fire:0,Water:1,Nature:0,Electric:0,Earth:1,Ice:0,Wind:2,Metal:1,Psychic:1,Shadow:0,Light:2,Dragon:1,Venom:2,Spirit:2,Cosmic:2});
// Awakenings inherit their original lineage accent, so no numeric stat falls on evolution.
const baseElementByFamily=new Map(catalog.filter(c=>c.stage===1).map(c=>[c.family,c.element]));
const abilityAccent=c=>elementalAbilityAccent[baseElementByFamily.get(c.family)??c.element]??0;

const maxPower=300,maxTempo=30;
const scalableAbilities=new Set(["haste","revive","burn","spread","poison","curse","shield","heal","regen","reflect","slow","freeze","silence","shock","chain","crit","drain","multicast","rally","burst"]);
const mentorCasts={41:["burn","spread"],189:["poison"],53:["heal","shield","regen"],68:["regen","poison","rally"],92:["shield","reflect","burst"],101:["freeze","slow"],125:["shield","reflect","rally"],148:["curse","drain","revive"],167:["heal","shield","revive"],198:["rally","revive"],86:["chain","shock","crit","burst"],177:["burst","crit","reflect"]};
function elementTrainingTarget(source,target,from=-1,to=-1){return !!target&&(source.element===target.element||(from>=0&&to>=0&&from!==to&&distance(from,to)===1))}
const growthTargets={self:"itself",ahead:"the ally immediately in front (same lane)",strong:"the ally with highest base + permanent ATK",stronghp:"the ally with highest base + permanent HP",near:"each adjacent ally"};
const growthCaps=Object.freeze({attack:30,defense:15,hp:100,power:40,tempo:8});
const growthLimit=k=>k==="power"?maxPower:k==="tempo"?maxTempo:100000;
for(const c of catalog){
  const training=growthSpecs[c.family],identity={57:["regen","healer"],97:["shield","tank"],115:["haste","support"],133:["reflect","tank"],139:["haste","support"],162:["cleanse","support"]}[c.family],variant=combatVariants[c.family];
  if(training){c.ability="train";if(training[1]!=="self")c.role="support";else if([89,150].includes(c.family))c.role="tank";}
  else if(identity){[c.ability,c.role]=identity;delete c.castCount;}
  else if(variant){c.ability=variant[0];c.castCount=variant[1];if(["shield","reflect"].includes(c.ability))c.role="tank";if(["freeze","slow","silence","poison"].includes(c.ability))c.role="controller";}
  c.lore=c.name+" is a "+c.element.toLowerCase()+" "+c.role+" whose ability strengthens through evolution.";
}
function growthInfo(c){
  if(c?.ability!=="train"||!growthSpecs[c.family])return null;
  const [originalStat,target,trigger]=growthSpecs[c.family],stat=originalStat==="power"?"attack":originalStat==="tempo"?"defense":originalStat;
  const rank=levelPowerRank(c),step=c.stage-1;
  const accent=abilityAccent(c),amount=({attack:4+2*rank+Math.min(step,1)+Number(accent===2),defense:3+2*rank+Math.min(step,1)+Number(accent===2),hp:16+7*rank+2*Math.min(step,1)+accent})[stat];
  return {stat,target,trigger,amount};
}
function growthDescription(c){
  const v=growthInfo(c),trigger=v.trigger==="victory"?"On victory":"After battle",amount="+"+v.amount+(["power","tempo"].includes(v.stat)?"%":"")+" permanent "+growthLabels[v.stat],target={element:"adjacent allies",ahead:"ally ahead",strong:"highest-ATK ally",stronghp:"highest-HP ally",near:"adjacent allies"}[v.target];return trigger+", "+(v.target==="self"?"gain "+amount:"give "+target+" "+amount)+(v.target==="element"?"; distant "+c.element+" allies gain half.":".");
}
function abilityName(c){
  if(!c)return "";
  const v=growthInfo(c);if(v)return v.target==="element"?"Mentorship":v.stat==="attack"?"Power Training":v.stat==="defense"?"Armor Training":"Vitality Training";
  return c.ability==="grow"?"Battle Growth":c.ability;
}
// Use the same positional eligibility for the battle settlement and the
// formation preview. Empty positions are preview-only, never grants.
function growthTargetSlots(units,source,c,v,includeEmpty=false){
  if(!v||source<0||source>=6||!units[source])return [];
  const slots=Array.from({length:6},(_,i)=>i);
  if(v.target==="self")return [source];
  if(v.target==="ahead")return depth(source)>0&&(units[source-2]||includeEmpty)?[source-2]:[];
  if(v.target==="element"||v.target==="near")return slots.filter(i=>i!==source&&(
    units[i]?(v.target==="element"?elementTrainingTarget(c,creatures[units[i].id],source,i):distance(i,source)===1)
      :includeEmpty&&distance(i,source)===1));
  if(v.target==="strong"||v.target==="stronghp"){
    const k=v.target==="strong"?"attack":"hp";
    return slots.filter(i=>units[i]&&i!==source).sort((a,b)=>creatures[units[b].id][k]+(units[b][k]||0)-creatures[units[a].id][k]-(units[a][k]||0)||a-b).slice(0,1);
  }
  return [];
}
function hasStatTargetPreview(c){return !!c&&["train","rally","grow","reflect","shield","heal","regen","haste","drain"].includes(c.ability)}
function statTargetPreview(owner,source){
  if(!owner?.team||!Number.isInteger(source)||source<0||source>=owner.team.length)return null;
  const unit=owner.team[source],c=creatures[unit?.id];
  if(!hasStatTargetPreview(c))return null;
  const info=growthInfo(c),stat=info?.stat||({rally:"attack",grow:"attack",reflect:"thorns",shield:"shield",heal:"heal",regen:"regen",haste:"haste",drain:"heal"}[c.ability]),trigger=info?.trigger||"cast";
  const result={source,stat,trigger,kind:info?.target||supportTargetInfo(c)?.kind,active:source<6,targets:[]};
  if(!result.active)return result;
  const units=owner.team.slice(0,6);
  if(info){
    const actual=new Map(growthPlan(owner,true).filter(x=>x.source===source).map(x=>[x.target,x.amount]));
    result.targets=growthTargetSlots(units,source,c,info,true).map(slot=>({slot,state:!units[slot]?"empty":actual.has(slot)?"ready":"capped",amount:actual.get(slot)||0}));
  }else if(["grow","drain"].includes(c.ability))result.targets=[{slot:source,state:"ready",amount:null}];
  else if(c.ability==="reflect"){
    const v=abilityValues(c,c.attack);result.targets=v.targets>1?units.flatMap((u,slot)=>u&&frontSlot(slot)?[{slot,state:"conditional",amount:null}]:[]):[{slot:source,state:"ready",amount:null}];
  }else if(c.ability==="haste"){
    const radius=abilityValues(c,c.attack).radius;result.targets=units.flatMap((u,slot)=>u&&creatures[u.id].ability!=="train"&&distance(slot,source)<=radius?[{slot,state:"ready",amount:null}]:[]);
  }else if(["heal","regen","shield"].includes(c.ability)){
    // Health/active shield can change before the cast. Highlight candidates,
    // never pretend current opening health predicts future weakest recipients.
    result.targets=units.flatMap((u,slot)=>u?[{slot,state:"conditional",amount:null}]:[]);
  }else{
    // Rally chooses living allies at cast time. Show opening-ATK ordering,
    // not a promise about later combat state, and include self only if alone.
    const count=abilityValues(c,c.attack).targets;
    const others=units.flatMap((u,i)=>u&&i!==source?[i]:[]).sort((a,b)=>openingStats(owner,units[b],b).attack-openingStats(owner,units[a],a).attack||a-b);
    result.targets=(others.length?others:[source]).slice(0,count).map(slot=>({slot,state:"conditional",amount:null}));
  }
  return result;
}
function growthPlan(owner,won){
  const units=owner.team.slice(0,6),used=new Map,out=[];
  for(let source=0;source<units.length;source++){
    const u=units[source],c=creatures[u?.id],v=growthInfo(c);
    if(!v||v.trigger==="victory"&&!won)continue;
    const targets=growthTargetSlots(units,source,c,v);
    for(const target of targets){
      const z=units[target],key=target+":"+v.stat,already=used.get(key)||0;
      const amount=Math.max(0,Math.min(Math.round(v.amount*(v.target==="element"&&distance(source,target)>1?.5:1)*(championTraining(owner,target)?1.25:1)*(auraCount(owner,"equip",53)?1.15:1)),growthCaps[v.stat]-already,growthLimit(v.stat)-(z[v.stat]||0)-already));
      if(!amount)continue;used.set(key,already+amount);
      out.push({source,target,sourceId:u.id,targetId:z.id,stat:v.stat,amount,sourceName:c.name,targetName:creatures[z.id].name});
    }
  }
  return out;
}
function championTraining(owner,target){if(!auraCount(owner,"equip",14))return false;const strongest=owner.team.slice(0,6).flatMap((u,i)=>u?[i]:[]).sort((a,b)=>creatures[owner.team[b].id].attack+(owner.team[b].attack||0)-creatures[owner.team[a].id].attack-(owner.team[a].attack||0)||a-b)[0];return target===strongest}
function applyGrowth(owner,plan){for(const v of plan){const u=owner.team[v.target];if(u&&u.id===v.targetId)u[v.stat]=Math.min(growthLimit(v.stat),(u[v.stat]||0)+v.amount);}}
function enemyCountText(v){return v.targets>1?"each of up to "+v.targets+" enemies":"one enemy"}
function allyCountText(v,fallback){return v.targets>1?"each of up to "+v.targets+" weakest allies":fallback}

// Rarity supplies the base strength; level supplies growth independently.
// Preserve the established per-level ATK/DEF/HP, cast potency and awakening
// boosts, without changing the family rarity or color.
const roleStats={tank:[12,6,123],damage:[15,4,103],assassin:[15,4,101],controller:[13,4,103],healer:[12,4,105],support:[12,4,103]};
function rarityRank(c){return Math.max(0,rarity.indexOf(c.rarity))}
// Internal level-adjusted power coefficient, never a rarity, shop tier or UI label.
function levelPowerRank(c){return c.stage===4?6:Math.min(6,rarityRank(c)+c.stage-1)}
// Floor once after all cooldown modifiers; epsilon only guards exact tenths
// represented slightly below their mathematical value in binary floats.
function floorCooldown(seconds){return Math.floor(seconds*10+1e-8)/10}
function rawCooldown(c){return Math.round((5-.24*levelPowerRank(c)-.04*(c.stage-1)+(["cleanse","slow","rally"].includes(c.ability)?abilityAccent(c)*.035:0))*1000)/1000}
function effectiveCooldown(seconds,overcharge=0){return floorCooldown(Math.max(.5,seconds*(1-overcharge/100)))}
function formatCooldown(seconds){return String(floorCooldown(seconds))+"s"}
for(const c of catalog){
  const rank=levelPowerRank(c),[atk,def,hp]=roleStats[c.role],step=c.stage-1;
  c.baseRank=baseRanks.get(c.family);
  c.attack=atk+8*rank+step;
  c.defense=def+6*rank+step;
  c.hp=hp+flatHealthBonus-legacyFlatHealthBonus+44*rank+5*step;
  c.cd=floorCooldown(rawCooldown(c));
}
const removedCreatureId=id=>Number.isInteger(id)&&(id>=132&&id<=134||id>=681&&id<=719);
// Curated recruitment roster: six families per element, seven for Water, Ice, Wind and Light.
// Preserve every rarity, elemental mentor and awakening; remove redundant base families
// from random acquisition only. Definitions, sprites and saved creature IDs remain intact.
const activeFamilyIds=Object.freeze([0,1,4,5,8,11,14,15,16,17,18,19,20,21,23,24,25,28,29,30,31,32,35,36,38,39,41,43,46,52,53,55,57,59,64,66,68,70,72,78,80,82,86,88,89,92,99,101,103,104,111,113,115,116,121,123,125,127,129,135,136,139,141,147,148,150,153,159,162,164,165,167,170,172,174,176,177,180,185,187,189,191,194,196,198,200,202,203,208,211,213,215,216,220]);
const activeFamilySet=new Set(activeFamilyIds);
const activeCreatures=Object.freeze(catalog.filter(c=>activeFamilySet.has(c.family)));
// Codex only: group by base element, then family in base recruitment rarity
// order. Awakening branches stay with their family even when their element changes.
const codexOrder=(a,b)=>
  types.indexOf(baseElementByFamily.get(a.family))-types.indexOf(baseElementByFamily.get(b.family))||
  a.baseRank-b.baseRank||a.family-b.family||
  a.stage-b.stage||rarity.indexOf(a.rarity)-rarity.indexOf(b.rarity)||a.id-b.id;
const codexCreatures=Object.freeze([...activeCreatures].sort(codexOrder));
// Only explicitly discovered retired forms appear in the optional legacy archive.
function legacyCodexCreatures(ids=[]){const known=new Set(ids);return catalog.filter(c=>known.has(c.id)&&!activeFamilySet.has(c.family)).sort(codexOrder)}
function activeCreature(id){return !!creatures[id]&&activeFamilySet.has(creatures[id].family)}
// Historical mixed packs remain readable for existing expeditions and records.
const legacyCreaturePacks=Object.freeze([
  ["wildfire","Wildfire Legion","Burn · spread · chain",["wildfire","furnace","shockwave"],[0,2,3,5,13,43,46,50,52,78,80,88,6,4,35]],
  ["storm","Stormweavers","Chain · slow · freeze · silence",["stormnet","rime","rapidrelay"],[7,18,23,53,57,64,104,106,111,115,116,121,123,189,196,78,14,6,4,27,136]],
  ["venom","Venom Covenant","Poison · curse · drain",["toxichex","venom","bloodhunt","hunter"],[9,30,31,37,66,72,148,150,185,187,191,194,196,12,21,82,6,4]],
  ["bulwark","Iron Bastion","Shield · reflect · armor",["bulwark","thornwall","ironline","mirror","rearward"],[1,6,15,19,25,29,41,48,55,62,89,92,99,101,108,125,129,135,139,145,164,165,170,174,182,4,33,20]],
  ["renewal","Verdant Sanctuary","Heal · regeneration · cleanse",["renewal","purity","sanctuary","warden"],[4,8,10,20,33,34,59,70,74,103,159,167,198,202,203,6,164,222]],
  ["grave","Spirit Host","Rally · revive · heal",["gravepact","afterlife","bulwark"],[11,17,26,32,38,68,76,97,127,133,153,156,158,200,207,208,198,125,4]],
  ["astral","Astral Conclave","Haste · multicast · grow",["quickcast","astral","dragon","growthguard","colossus","rapidrelay"],[14,22,28,36,39,86,113,136,141,143,147,211,213,215,216,220,222,172,180,6,4]],
  ["hunt","Crimson Hunt","Crit · burst · assassin · drain",["bloodhunt","flank","sundering","hunter"],[12,16,21,24,35,82,83,95,118,130,162,172,176,177,180,30,31,52,88,6,4]]
].map(([id,name,theme,synergyKeys,families])=>Object.freeze({id,name,theme,synergyKeys:Object.freeze(synergyKeys),families:Object.freeze(families)})));
// New packs are disjoint by actual element, including alternate awakening forms.
const elementThemes=Object.freeze({Fire:"Stacking burn · spread",Water:"Healing · sustain",Nature:"Permanent training · vitality",Electric:"Chain damage · shock",Earth:"Defense · shields",Ice:"Freeze · slow",Wind:"Speed · cast acceleration",Metal:"Armor · thorns · rally",Psychic:"Ability control · multicast",Shadow:"Curse · sacrifice · revival",Light:"Protection · cleansing",Dragon:"Direct damage · growth",Venom:"Stacking poison · drain",Spirit:"Rally · revival",Cosmic:"Late-game power · training"});
const creaturePacks=Object.freeze(types.map(element=>{
  const forms=activeCreatures.filter(c=>c.element===element);
  return Object.freeze({id:"element-"+element.toLowerCase(),name:element,element,theme:elementThemes[element],families:Object.freeze([...new Set(forms.map(c=>c.family))]),creatureIds:Object.freeze(forms.map(c=>c.id)),synergyKeys:Object.freeze([])});
}));
const packById=new Map([...legacyCreaturePacks,...creaturePacks].map(p=>[p.id,p]));
const legacyPackIds=new Set(legacyCreaturePacks.map(p=>p.id));
const packCreatureSets=new Map([...legacyCreaturePacks.map(p=>[p.id,new Set(activeCreatures.filter(c=>p.families.includes(c.family)).map(c=>c.id))]),...creaturePacks.map(p=>[p.id,new Set(p.creatureIds)])]);
// Uniform selection from all unordered four-element combinations; isolated RNG.
const packGroups=Object.freeze(creaturePacks.flatMap((a,i)=>creaturePacks.slice(i+1).flatMap((b,j)=>creaturePacks.slice(i+j+2).flatMap((c,k)=>creaturePacks.slice(i+j+k+3).map(d=>Object.freeze([a.id,b.id,c.id,d.id].sort()))))));
function drawPacks(seed){const random=rng("creature-packs:v2:"+String(seed));return [...packGroups[Math.floor(random()*packGroups.length)]]}
function rerollPacks(seed,previous){
 const key=Array.isArray(previous)?[...previous].sort().join("+"):"",index=packGroups.findIndex(group=>group.join("+")===key);
 if(index<0)return drawPacks(seed);
 const n=Math.floor(rng("creature-packs:reroll:v1:"+String(seed))()*(packGroups.length-1));
 return [...packGroups[n>=index?n+1:n]];
}

// New expeditions have their own victory contract; missing target denotes a legacy ten-win run.
const milestoneTiers=Object.freeze([
 Object.freeze([{id:"warbanner",name:"Banner of Might",key:"attack",amount:4,description:"All creatures gain +4 ATK."},{id:"stonepact",name:"Stone Covenant",key:"armor",amount:3,description:"All creatures gain +3 DEF."},{id:"lifebloom",name:"Life Bloom",key:"hp",amount:35,description:"All creatures gain +35 HP."}].map(Object.freeze)),
 Object.freeze([{id:"dawnbarrier",name:"Dawn Barrier",key:"shield",amount:30,description:"All creatures start each battle with +30 shield."},{id:"merchantpact",name:"Merchant's Pact",key:"income",amount:5,description:"Gain +5 gold at the end of each round."},{id:"stormbanner",name:"Storm Banner",key:"attack",amount:6,description:"All creatures gain +6 ATK."}].map(Object.freeze)),
 Object.freeze([{id:"titanheart",name:"Titan Heart",key:"hp",amount:75,description:"All creatures gain +75 HP."},{id:"ironresolve",name:"Iron Resolve",key:"armor",amount:8,description:"All creatures gain +8 DEF."},{id:"conqueror",name:"Conqueror's Flame",key:"attack",amount:10,description:"All creatures gain +10 ATK."}].map(Object.freeze))
]);
const winTarget=s=>s?.winTarget===20?20:10;
function isChampionship(r){return !!r&&r.mode!=="Endless"&&r.mode!=="Sandbox"&&r.wins>=winTarget(r)}
function milestoneEntries(s){return (Array.isArray(s?.milestoneBlessings)?s.milestoneBlessings:[]).flatMap((id,i)=>milestoneTiers[i]?.filter(x=>x.id===id)||[])}
function milestoneValue(s,key){return milestoneEntries(s).reduce((n,b)=>n+(b.key===key?b.amount:0),0)}
function milestoneChoices(s){if(s?.mode!=="Classic"||s.winTarget!==20||s.phase!=="milestone"||!Array.isArray(s.milestoneBlessings))return [];const i=s.milestoneBlessings.length;return s.wins===(i+1)*5?milestoneTiers[i]||[]:[]}
function chooseMilestone(s,id){if(!milestoneChoices(s).some(b=>b.id===id))return false;s.milestoneBlessings.push(id);next(s);return true}
function validMilestones(s){if(s.winTarget===undefined)return s.milestoneBlessings===undefined&&s.phase!=="milestone";if(s.winTarget!==20||!["Classic","Endless"].includes(s.mode)||!Array.isArray(s.milestoneBlessings)||s.milestoneBlessings.length>3||!s.milestoneBlessings.every((id,i)=>milestoneTiers[i].some(b=>b.id===id)))return false;const earned=Math.min(3,Math.floor(s.wins/5));return s.phase==="milestone"?milestoneChoices(s).length===3&&s.milestoneBlessings.length===earned-1:s.phase==="guardianReward"&&[5,10,15].includes(s.wins)&&s.mode==="Classic"?s.milestoneBlessings.length===earned-1:s.milestoneBlessings.length===earned}
function startExpedition(seed,trainer=0,region=0,mode="Classic",fullRoster=false,options={}){
  if(mode==="Expedition")mode="Classic";
  if(!modes.includes(mode))throw new RangeError("Mode is not available for new expeditions");
  if(fullRoster)throw new RangeError("Expedition requires four elemental packs");
  if(options.challenge!==undefined&&options.challenge!=="guardian"&&options.challenge!=="standard")throw new RangeError("Unknown challenge");
  if(options.packIds!==undefined&&(fullRoster||!validPackIds(options.packIds)||options.packIds.length!==4||!options.packIds.every(id=>id.startsWith("element-"))))throw new RangeError("Choose four distinct elemental packs");
  let s=start(seed,trainer,region,mode,options.packIds??drawPacks(seed));s.encounterRevision=2;s.trainerLevel=trainerProgress(options.profile,trainer).level;
  if(mode==="Classic"){s.winTarget=20;s.milestoneBlessings=[];s.xpCursor=0;s.recruitRanks=[];s.gearDiscoveries=[];s.itemDiscoveries=[];if(options.challenge==="guardian")s.challenge="guardian";if(options.masteryEncounter===true)s.masteryEncounter=true}
  return s
}
function validPackIds(ids){return Array.isArray(ids)&&ids.length>=1&&ids.length<=4&&new Set(ids).size===ids.length&&ids.every(id=>packById.has(id))&&(ids.every(id=>legacyPackIds.has(id))?ids.length<=2:ids.every(id=>!legacyPackIds.has(id)))}
function packCreature(s,id){return activeCreature(id)&&(s.packIds===undefined||s.packIds.some(key=>packCreatureSets.get(key)?.has(id)))}
function runCreatures(s){return s.packIds===undefined?activeCreatures:activeCreatures.filter(c=>packCreature(s,c.id))}
function packNames(s){return s.packIds===undefined?["Full roster"]:s.packIds.map(id=>packById.get(id)?.name).filter(Boolean)}
function activeCollectionCount(ids){return new Set(ids.filter(activeCreature)).size}
function apexOptions(id){let c=creatures[id];return c?.stage===3?catalog.filter(x=>x.family===c.family&&x.stage===4):[]}
const trainers=[["Merchant","Gain 3 extra gold and one free reroll each round."],["Alchemist","Double potion stat gains"],["Necromancer","Whenever an ally is knocked out, each surviving ally gains 7 ATK for the rest of the battle."],["Beastmaster","Rally grants 6 extra percentage points of ATK and recharges 15% faster."],["Gambler","Daily random 0–12 bonus gold"],["Engineer","Metal abilities recharge 30% faster"],["Collector","Rare offers more often"],["Evolutionist","Earn 6 gold on your first merge evolution each day. Normal copy requirements apply."],["Guardian","Each ally begins with 24 shield. Frontline creatures gain 5 DEF."],["Berserker","Creatures gain 40% attack power while below half their maximum HP."],["Scholar","Ability power and scaling status magnitudes +15%."],["Druid","All creatures gain 10% maximum HP. Healing performed by allies is 25% stronger."],["Trickster","One free reroll every round"],["Shadowmaster","Poison and curse stronger"],["Dragonkeeper","Dragon attacks +30%"],["Summoner","Rally grants 4 extra percentage points of ATK"],["Timekeeper","All creatures have 12% shorter ability cooldowns, including their first cast."],["Blacksmith","Permanent relic and legacy equipment effects are 25% stronger, subject to existing effect caps."],["Astronomer","Cosmic attacks +30%"],["Wanderer","Start with extra gold"]];
const trainerIds=[0,7,17,8,9,2,3,11,10,16];
const maxTrainerLevel=5,trainerXPPerLevel=50;
function trainerProgress(profile,id){
 const records=profileRecords(profile||{}).filter(r=>r.trainer===trainers[id]?.[0]&&["Classic","Endless"].includes(r.mode));
 const count=n=>Number.isFinite(n)?Math.max(0,Math.floor(n)):0;
 const xp=records.reduce((n,r)=>n+count(r.battles)+2*Math.min(count(r.battles),count(r.wins))+(r.mode==="Classic"&&isChampionship(r)?20:0),0);
 const level=Math.min(maxTrainerLevel,1+Math.floor(xp/trainerXPPerLevel));
 return {xp,level,nextXP:level===maxTrainerLevel?null:level*trainerXPPerLevel,progress:level===maxTrainerLevel?100:Math.floor(xp%trainerXPPerLevel/trainerXPPerLevel*100)}
}
function trainerLevel(o){return Number.isInteger(o?.trainerLevel)?Math.max(1,Math.min(maxTrainerLevel,o.trainerLevel)):1}
function trainerPerks(id,level=1){const n=trainerLevel({trainerLevel:level})-1;return {
 income:id===0?3+n:0,free:id===0||id===12?1:0,evolutionGold:id===7?6+n:0,relic:id===17?1.25+.05*n:1,
 openingShield:id===8?24+6*n:0,frontDefense:id===8?5+n:0,lowHPAttack:id===9?1.4+.05*n:1,
 knockoutAttack:id===2?7+2*n:0,rallyBonus:id===3?6+n:id===15?4:0,rallyCooldown:id===3?(85-2*n)/100:1,
 health:id===11?(110+2*n)/100:1,healing:id===11?(125+5*n)/100:1,ability:id===10?(115+4*n)/100:1,cooldown:id===16?(88-2*n)/100:1
 }}
function trainerDescription(id,level=1){const p=trainerPerks(id,level),pct=n=>Math.round(n*100);switch(id){
 case 0:return "+"+p.income+" gold and 1 free refresh each round.";
 case 7:return "+"+p.evolutionGold+" gold on the first merge each day.";
 case 17:return "Relics are "+pct(p.relic-1)+"% stronger.";
 case 8:return "+"+p.openingShield+" starting shield to all allies; +"+p.frontDefense+" frontline DEF.";
 case 9:return "+"+pct(p.lowHPAttack-1)+"% ATK below half HP.";
 case 2:return "Surviving allies gain "+p.knockoutAttack+" ATK when an ally is knocked out.";
 case 3:return "Rally grants +"+p.rallyBonus+" percentage points of ATK; "+pct(1-p.rallyCooldown)+"% shorter Rally cooldowns.";
 case 11:return "+"+pct(p.health-1)+"% max HP and "+pct(p.healing-1)+"% stronger healing.";
 case 10:return "+"+pct(p.ability-1)+"% ability power.";
 case 16:return pct(1-p.cooldown)+"% shorter ability cooldowns.";
 default:return trainers[id]?.[1]||"";
 }}
function effectiveTrainer(o){return o?.trainer??-1}
function migrateTrainer(s,profile){if(!s)return false;let changed=false;if(s.trainerLevel===undefined){s.trainerLevel=s.mode==="Sandbox"?1:trainerProgress(profile,s.trainer).level;changed=true}if(s.trainerMastery!==undefined){delete s.trainerMastery;changed=true}return changed}
const selectableTrainer=id=>Number.isInteger(id)&&trainerIds.includes(id);
// Regions select enemy elements and strategies, never difficulty.
function endlessRound(s){return s.mode==="Endless"?Math.max(0,s.endlessBaseline? s.history.length-s.endlessBaseline.battles:s.day-winTarget(s)-1)+1:0}
function endlessDifficulty(s){let n=endlessRound(s);if(!n)return 100;let elapsed=n-1;return Math.min(2500,140+15*elapsed+Math.floor(elapsed*elapsed/2))}
function endlessModifiers(s){let n=endlessRound(s),out=[];if(n>=5)out.push("Vanguard");if(n>=10)out.push("Elite");if(n>=15)out.push("Ascended");if(n>=20)out.push("Empowered");if(n>=30)out.push("Relentless");if(n>=40)out.push(["Fortified","Frenzied","Warded"][Math.floor((n-40)/5)%3]);return out}
function enhanceEndless(enemy,s){let modifiers=endlessModifiers(s);return {...enemy,modifiers,team:enemy.team.map(u=>{if(!u||!modifiers.includes("Ascended"))return u;let c=creatures[u.id],a=apexOptions(u.id);const allowed=enemy.packIds?new Set(packNames(enemy)):Number.isInteger(enemy.region)?new Set(regions[enemy.region][1]):null;return {...u,id:c.stage<3?u.id+1:a.find(z=>!allowed||allowed.has(z.element))?.id??u.id}})}}
function scaleOpponent(enemy,region,endlessPercent=100){let combined=endlessPercent;return {...enemy,endlessDifficulty:endlessPercent,team:enemy.team.map(u=>{if(!u)return u;let c=creatures[u.id],boost=(base,extra)=>Math.max(0,Math.round((base+extra)*(combined-100)/100));return {...u,attack:Math.min(100000,u.attack+boost(c.attack,u.attack)),defense:Math.min(100000,u.defense+boost(c.defense,u.defense)),hp:Math.min(100000,u.hp+boost(c.hp,u.hp))}})}}
const regions=[["Emerald Wilds",["Nature","Wind","Venom"],"#234d3b"],["Ashen Peaks",["Fire","Earth","Dragon"],"#743b32"],["Frozen Expanse",["Ice","Light","Spirit"],"#34566d"],["Abyssal Depths",["Water","Shadow","Psychic"],"#194a60"],["Clockwork Dominion",["Metal","Electric","Earth"],"#5c5041"],["Celestial Rift",["Cosmic","Dragon","Light"],"#503a73"]];
const regionFocus=Object.freeze([["train","poison","haste"],["burn","burst","crit"],["freeze","shield","revive"],["heal","curse","silence"],["shield","chain","shock"],["multicast","burst","shield"]]);
function regionalEnemyPacks(region){return (regions[region]||regions[0])[1].map(element=>"element-"+element.toLowerCase()).sort()}
// Standard expeditions use a shared battle-opening budget, not region tiers and not
// rubber-banding against the player. Special modes retain their own pressure rules.
const isStandardExpedition=s=>s.mode==="Classic"&&s.challenge!=="guardian";
function expeditionBudget(day){const t=Math.max(0,Math.min(29,day-1));return 108+51*t+1.95*t*t+8*Math.max(0,t-6)**1.6}
function expeditionPressure(s){const d=Math.min(30,Math.max(1,s.day));return isStandardExpedition(s)?Math.round(100*expeditionBudget(d)/expeditionBudget(1)):s.mode==="Sandbox"?100:Math.round(100+Math.max(0,d-3)*3+Math.max(0,d-8)**2*.62)}
function openingBudgetIndex(enemy){
 const q=synergyIds(enemy);return enemy.team.slice(0,6).reduce((sum,u,i)=>{if(!u)return sum;const z=openingStats(enemy,u,i,q);
 return sum+z.attack*1.5+z.armor*.65+(z.health+z.shield*.5)*.12},0);
}
function expeditionOpponent(raw,s){
 if(!isStandardExpedition(s))return scaleOpponent(enhanceGauntlet(raw,s),s.region,expeditionPressure(s));
 const budget=expeditionBudget(s.day),step=expeditionBudget(s.day)-expeditionBudget(Math.max(1,s.day-1));
 // Preserve a little composition variance. Adjacent ordinary bands never overlap.
 const band=Math.min(budget*.035,Math.max(5,step*.3));
 const measured=openingBudgetIndex(raw);if(!(measured>0))return raw;
 const goal=budget+(Math.tanh((measured-budget)/budget))*band;
 const guardian=!!raw.boss,desired=goal*(guardian?1.15:1);
 // New opponents only. Don't scale proc chances, control durations, cooldowns, or player investments.
 return {...raw,enemyPace:{v:1,scale:Math.min(8,Math.max(.12,desired/measured)),target:Math.round(desired),guardian}};
}
function opponentBudget(day){return {gold:24+day*12+Math.max(0,day-5)*9,upgrades:day>=3?Math.min(420,day*8+Math.max(0,day-5)*12):0,attempts:day>=3?Math.min(30,Math.floor((day-1)/2)+4+Math.floor(Math.max(0,day-6)*.8)):0,formationEffort:day>=12?3:2}}
const equipment=[["Iron Aegis","armor",5],["Moon Fang","attack",7],["Heartstone","hp",30],["Quickglass","speed",.5],["Ember Sigil","burn",3],["Viper Fang","poison",3],["Saint's Bell","heal",8],["Mirror Shard","reflect",4],["Lucky Coin","gold",1],["Star Lens","crit",.18],["Blood Chalice","drain",.25],["Dawn Ward","shield",20],["Hourglass","cd",.18],["Titan Plate","armor",9],["Comet Spear","attack",12],["Vital Orb","hp",45]];
const items=[["Might draught","attack",3],["Bark tonic","defense",2],["Heart fruit","hp",15],["Evolution stone","evolve",1],["Gold pouch","gold",5],["Refresh ticket","reroll",1],["Titan elixir","hp",30],["War scroll","attack",6],["Steel fruit","defense",4],["Royal purse","gold",8]];
// Effects are distinct hooks, or deliberate strength tiers of existing mechanics.
equipment.push(
["Razor Quill","bleed",4],["Storm Coil","shock",22],["Basilisk Eye","stun",1],["Veil of Ash","blind",35],
["Withering Thorn","weakness",25],["War Banner","strength",25],["Granite Seal","fortify",8],["Bait Totem","taunt",1],
["Phantom Cloak","stealth",1],["Sanctuary Prism","invulnerability",1],["Twin Crown","multicast",1],["Charged Core","overcharge",20],
["Doom Brand","doom",8],["Evasion Feather","dodge",.22],["Purity Locket","ward",1],["Sanguine Rune","lifesteal",25],
["Exposed Blade","vulnerability",30],["Spiked Mantle","thorns",6],["Frost Chain","freeze",1],["Quiet Bell","silence",2],
["Mender's Seed","regen",6],["Gale Chime","haste",3],["Time Snare","slow",4],["Hex Pendant","curse",25],
["Cinder Crown","burn",6],["Venom Crown","poison",6],["Dusk Compass","speed",.65],["Merchant's Crest","gold",2],
["Pearl Bastion","shield",35],["Radiant Harp","heal",14],["Astral Clock","cd",.28],["Heart of Winter","hp",60]);
items.push(
["Sun awakening stone","sun",1],["Moon awakening stone","moon",1],["Camp ration","teamhp",6],["War feast","teamattack",2],["Iron banquet","teamdefense",2],
["Life ember","life",1],["Golden chest","gold",12],["Merchant writ","reroll",2],["Recruitment egg","egg",1],["Rare egg","egg",2],
["Armor draught","defense",6],["Giant heart","hp",45],["Dragon tonic","attack",9],["Fortune seal","income",2],["Smith's crate","gear",1],
["Purifying nectar","teamhp",12],["Battle standard","teamattack",4],["Guard oath","teamdefense",3],["Prismatic egg","egg",3],["Treasury bond","gold",18]);
equipment.push(["Ember Legacy","emberDeath",2],["Sage Sigil","abilityAmp",.3],["Blood Covenant","bloodPact",2]);
equipment.push(["Everlasting Ember","emberPower",1],["Venom Catalyst","venomPower",1],["Mentor's Crest","mentorPower",1],["Second Wind","secondWind",1],["War Drum","warDrum",1],["Soul Collector","soulCollector",1]);
const buildRelicRequirements={51:["burn","spread"],52:["poison"],53:["train"],56:["rally"]};
// Gold rewards remain encounter/loot rewards, never positive-profit merchant purchases.
for(const item of items)if(item[1]==="gold"||item[1]==="income")item[2]*=2;
// Targeted relic rebalance; preserve identifiers, scopes, and copy limits.
const relicBuffs={4:5,5:5,7:8,8:2,10:.35,11:32,16:6,22:12,27:35,28:24,33:10,36:10,37:5,38:5,40:9,41:9,43:4,44:55,45:18};
for(const [id,value] of Object.entries(relicBuffs))equipment[id][2]=value;
const statRelics=new Set(["attack","armor","hp","shield","heal","reflect","thorns","burn","poison","bleed","shock","doom","regen","fortify"]);
for(const relic of equipment)if(statRelics.has(relic[1]))relic[2]*=2;
for(const item of items)if(["attack","defense","hp","teamattack","teamdefense","teamhp"].includes(item[1]))item[2]*=3;
const openingDurations={strength:18,fortify:18,taunt:16,stealth:10,invulnerability:4,multicast:18,overcharge:18,ward:18,lifesteal:18,regen:15,haste:15};
const relicSets=[{name:"Ember Covenant",ids:[4,40],key:"burn",amount:3,description:"Burn relic effects +3 for qualifying Fire creatures."},{name:"Iron Covenant",ids:[0,13,11],key:"armor",amount:5,description:"Tanks gain +5 DEF."},{name:"Clockwork Covenant",ids:[3,42,12],key:"cd",amount:.08,description:"Support ability cooldowns reduced by another 8%."}];
function relicRarity(id){return id>=48||[25,26,46].includes(id)?4:[13,14,15,27,28,39,40,41,42,43,44,45,47].includes(id)?3:[9,10,11,12,17,18,19,20,21,24,29,30,31,32,34,35,36,37,38].includes(id)?2:[3,4,5,6,7,8,16,22,23,33].includes(id)?1:0}
function relicPrice(id){return [8,10,14,18,24][relicRarity(id)]}
const secretRelicSets=Object.freeze([
 {name:"Eternal Flame",ids:[4,51],key:"burn",amount:3,description:"Fire creatures gain +3 Burn on normal attacks.",secret:true},
 {name:"Venom Eclipse",ids:[41,52],key:"poison",amount:3,description:"Venom creatures gain +3 Poison on normal attacks.",secret:true},
 {name:"Mentor's Legacy",ids:[14,53],key:"attack",amount:3,description:"All creatures gain +3 ATK.",secret:true},
 {name:"Last Stand",ids:[54,55],key:"hp",amount:20,description:"All creatures gain +20 HP.",secret:true}
].map(Object.freeze));
function activeRelicSets(s){return [...relicSets,...secretRelicSets].filter(set=>set.ids.every(id=>auraCount(s,"equip",id)>0))}
const modes=["Classic"];
// Retired modes remain valid in saved runs, but are not new-run choices.
const savedModes=[...modes,"Sandbox","Draft","Boss Rush","Endless","Ranked Offline","Daily Challenge","Seeded Runs"];
const statusInfo={burn:"Stacking damage each second; battle-long ticks capped at 12% of target max HP.",poison:"Stacking damage each second; battle-long ticks capped at 12% of target max HP.",curse:"Increases damage taken",freeze:"Prevents attacks and abilities",slow:"Delays attacks",silence:"Prevents abilities",haste:"Speeds attacks",regen:"Restores health each second; battle-long base healing capped at 8% of max HP.",reflect:"Returns damage to attacker; persistent reflection capped at 15% of attacker max HP before damage modifiers.",shield:"Absorbs damage"};
Object.assign(statusInfo,{
bleed:"Stacking damage every second; ignores armor",shock:"Adds electrical damage to the next direct hit",stun:"Cannot act for the duration",blind:"Chance to miss a normal attack (%)",weakness:"Reduces attack power (%)",strength:"Increases attack power (%)",armor:"Additional flat armor",taunt:"Draws enemy attacks, including assassins",stealth:"Cannot be targeted while another ally is visible",invulnerability:"Prevents direct damage and damage over time; not sudden death",multicast:"Adds a bonus ability bolt when casting",overcharge:"Reduces ability recharge time (%)",doom:"Delayed true damage when the curse expires",dodge:"Chance to evade direct attacks (%)",ward:"Blocks the next hostile status",lifesteal:"Restores a portion of direct damage dealt (%)",vulnerability:"Amplifies incoming damage (%)",thorns:"Reflects a flat amount of damage"
});
function rng(seed){let a=2166136261;for(const c of String(seed))a=Math.imul(a^c.charCodeAt(0),16777619);a>>>=0;if(!a)a=1;return ()=>{a^=a<<13;a^=a>>>17;a^=a<<5;return(a>>>0)/4294967296}}
function rand(s){return rng(s.seed+":"+s.counter++)()}
function unit(s,id,spent=0){if(!creatures[id])throw new RangeError("Unknown creature ID");let roll=rand(s);return{id,uid:++s.uid,attack:0,defense:0,hp:0,equip:-1,shiny:roll<.015,...(roll<.003?{prismatic:true}:{}),spent}}
// Economy schedule is shared by the shop, income preview and AI.
const tierDays=[1,3,5,7,9,11,13,15],rarityPrices=[6,8,12,16,20,26,32];
const rerollCost=6, victoryBonus=6, resaleRate=.5;
const relicTierWeights=[[50,32],[50,32,19],[50,32,19,11],[50,32,19,11,6],[30,25,22,15,8],[22,24,24,18,12],[14,20,25,23,18],[8,14,23,25,30]];
const tierWeights=[...relicTierWeights.slice(0,5),[20,22,24,20,14],[12,17,24,26,21],[6,10,18,32,34]];
function automaticTier(day){return Math.max(0,tierDays.findLastIndex(d=>day>=d))}
function shopTier(s){return Math.max(automaticTier(s.day),Math.min(tierDays.length-1,Math.max(0,s.shopLevel||0)))}
function nextTierDay(s){return tierDays[shopTier(s)+1]??null}
function creaturePrice(id,mode){return mode==="Draft"?0:rarityPrices[rarity.indexOf(creatures[id]?.rarity)]??6}
// Older saves lack a purchase ledger: estimate base-copy investment, never invent paid stones.
function investedGold(s,u){if(!u)return 0;if(Number.isSafeInteger(u.spent)&&u.spent>=0)return u.spent;let c=creatures[u.id],base=catalog.find(x=>x.family===c.family&&x.stage===1),copies=(c.stage>=2?(effectiveTrainer(s)===7?2:3):1)*(c.stage>=3?2:1);return (s.mode==="Draft"?0:rarityPrices[legacyRecruitRanks.get(base.family)])*copies}
function addInvestment(s,u,amount){u.spent=Math.min(Number.MAX_SAFE_INTEGER,investedGold(s,u)+amount)}
function sellValue(s,u){return Math.floor(investedGold(s,u)*resaleRate)}
function baseIncome(day){return Math.min(80,16+4*Math.max(0,day-1))}
function incomeBreakdown(s,win=false,gambler=0){let base=baseIncome(s.day),interest=Math.min(6,2*Math.floor(s.gold/10)),victory=win?victoryBonus:0,trainer=effectiveTrainer(s)===0?trainerPerks(0,trainerLevel(s)).income:s.trainer===4?gambler:0,relics=Math.floor(s.team.slice(0,6).reduce((n,u)=>n+(u?effectValue(s,u,"gold"):0),0)),fortune=4*auraCount(s,"item",23),milestone=milestoneValue(s,"income");return {base,interest,victory,trainer,relics,fortune,...(milestone?{milestone}:{}),total:base+interest+victory+trainer+relics+fortune+milestone}}
function itemPrice(id){let d=items[id];return d?.[1]==="gold"?d[2]:d?.[1]==="reroll"?3:["sun","moon","gear","egg","life","income"].includes(d?.[1])?10:6}
function merchantEligible(s,kind,id){return stockEligible(s,kind,id)&&!(kind==="item"&&["gold","sun","moon"].includes(items[id]?.[1]))}
function syncEconomy(s){let changed=false,tier=shopTier(s);if(s.shopLevel!==tier){s.shopLevel=tier;changed=true}for(const o of s.shop||[])if(o?.kind==="unit"&&s.mode!=="Draft"&&creatures[o.id]&&legacyRecruitRanks.get(creatures[o.id].family)>4&&o.price===rarityPrices[legacyRecruitRanks.get(creatures[o.id].family)]){o.price=creaturePrice(o.id,s.mode);changed=true}for(const o of s.shop||[])if(o?.kind==="item"&&items[o.id]?.[1]==="reroll"&&o.price!==3&&s.mode!=="Draft"){o.price=3;changed=true}if(s.economyVersion!==2){s.gold=Math.min(999999,s.gold*2);for(const u of s.team||[])if(u&&Number.isSafeInteger(u.spent)&&u.spent>=0)u.spent=Math.min(Number.MAX_SAFE_INTEGER,u.spent*2);for(let o of s.shop||[])if(o)o.price=o.kind==="unit"?creaturePrice(o.id,s.mode):o.kind==="equip"?relicPrice(o.id):itemPrice(o.id);s.economyVersion=2;changed=true}return changed}
// Stage 3 is the final copy-merge stage; Stage 4 is a stone awakening.
function completedFamilies(s){return new Set(s.team.filter(u=>u&&creatures[u.id]?.stage>=3).map(u=>creatures[u.id].family))}
// A retired family may finish an existing evolution line, even in a legacy
// pack-assigned run. Never unlock an unrelated active family outside its pack.
function recruitEligible(s,id,blocked=completedFamilies(s)){let c=creatures[id];return !!c&&!blocked.has(c.family)&&(packCreature(s,id)||!activeCreature(id)&&s.team.some(u=>u&&creatures[u.id]?.family===c.family))}
function recruitPool(s,blocked=completedFamilies(s)){let max=tierWeights[shopTier(s)].length-1;return catalog.filter(c=>c.stage===1&&rarity.indexOf(c.rarity)<=max&&recruitEligible(s,c.id,blocked))}
function recruitBands(s,pool=recruitPool(s)){return tierWeights[shopTier(s)].map((w,rank)=>({rank,w:effectiveTrainer(s)===6&&rank>=2?w*1.5:w})).filter(x=>pool.some(c=>rarity.indexOf(c.rarity)===x.rank))}
function shopOdds(s){let bands=recruitBands(s),total=bands.reduce((n,x)=>n+x.w,0);if(!total)return [];let rows=bands.map(x=>({rank:x.rank,rarity:rarity[x.rank],exact:x.w/total*100,percent:Math.floor(x.w/total*100)})),left=100-rows.reduce((n,x)=>n+x.percent,0);for(let x of [...rows].sort((a,b)=>(b.exact-b.percent)-(a.exact-a.percent)).slice(0,left))x.percent++;return rows.map(({rank,rarity,percent})=>({rank,rarity,percent}))}
const ownedRecruitWeight=1.4;
function recruitWeight(s,c,owned=new Set(s.team.filter(Boolean).map(u=>creatures[u.id].family))){return owned.has(c.family)?ownedRecruitWeight:1}
function rollRecruit(s,blocked=completedFamilies(s),shown=null){let pool=recruitPool(s,blocked);if(!pool.length)return null;let bands=recruitBands(s,pool),roll=rand(s)*bands.reduce((n,x)=>n+x.w,0),rank=bands.at(-1).rank;for(let band of bands){if(roll<band.w){rank=band.rank;break}roll-=band.w}pool=pool.filter(c=>rarity.indexOf(c.rarity)===rank);rand(s); // Keep the historical three draws per recruit. Rarity always rolls first.
if(shown){const lowest=Math.min(...pool.map(c=>shown.get(c.element)||0));pool=pool.filter(c=>(shown.get(c.element)||0)===lowest)}
let owned=new Set(s.team.filter(Boolean).map(u=>creatures[u.id].family)),weights=pool.map(c=>recruitWeight(s,c,owned)),pick=pool.at(-1);roll=rand(s)*weights.reduce((n,w)=>n+w,0);for(let i=0;i<pool.length;i++){if(roll<weights[i]){pick=pool[i];break}roll-=weights[i]}return {kind:"unit",id:pick.id,price:creaturePrice(pick.id,s.mode),locked:false}}
function rollItem(s){let relics=equipment.map((_,id)=>id).filter(id=>stockEligible(s,"equip",id)&&relicRarity(id)<=Math.min(4,shopTier(s)+1)),pool=items.map((x,id)=>({x,id})).filter(({id})=>merchantEligible(s,"item",id));if((rand(s)<.5||!pool.length)&&relics.length){let weights=[50,32,19,11,6],bands=weights.map((w,rank)=>({w:shopTier(s)>=4?relicTierWeights[shopTier(s)][rank]:w,ids:relics.filter(id=>relicRarity(id)===rank)})).filter(x=>x.ids.length);let roll=rand(s)*bands.reduce((n,b)=>n+b.w,0),band=bands.at(-1);for(let b of bands){if(roll<b.w){band=b;break}roll-=b.w}let id=band.ids[Math.floor(rand(s)*band.ids.length)];return {kind:"equip",id,price:relicPrice(id),locked:false}}if(!pool.length)return null;let {x,id}=pool[Math.floor(rand(s)*pool.length)];return {kind:"item",id,price:itemPrice(id),locked:false}}
function migrateShopLayout(s){if(s.shopLayout===2)return false;let blocked=completedFamilies(s);if(s.mode!=="Draft"){let old=s.shop[4],last=s.shop[5];if(old&&old.kind!=="unit"&&(!last||old.locked&&!last.locked))s.shop[5]=old;if(old&&old.kind!=="unit")s.shop[4]=rollRecruit(s,blocked);if(s.shop[5]?.kind==="unit")s.shop[5]=rollItem(s)}s.shopLayout=2;return true}
function reconcileShop(s){if(!["prep","encounter"].includes(s.phase))return false;let changed=migrateShopLayout(s),blocked=completedFamilies(s);for(let i=0;i<s.shop.length;i++){let o=s.shop[i];if(o?.kind==="unit"&&!recruitEligible(s,o.id,blocked)){s.shop[i]=rollRecruit(s,blocked);changed=true}else if(o&&o.kind!=="unit"&&!merchantEligible(s,o.kind,o.id)){s.shop[i]=rollItem(s);changed=true}}return changed}
// The first three unlocked creature offers in a four-pack shop favor elements not yet
// shown at the rolled rarity. Two unrestricted offers retain duplicate/mono build space.
function refresh(s,force=false){
  syncEconomy(s);if(s.shop.length===6)migrateShopLayout(s);
  const blocked=completedFamilies(s),shelf=s.shop,locked=(o,item)=>!force&&o?.locked&&(item?o.kind!=="unit"&&merchantEligible(s,o.kind,o.id):o.kind==="unit"&&recruitEligible(s,o.id,blocked));
  const spread=s.packIds?.length===4&&s.mode!=="Draft",shown=new Map();
  const count=o=>{if(o?.kind==="unit"){const element=creatures[o.id].element;shown.set(element,1+(shown.get(element)||0))}};
  if(spread)for(let i=0;i<5;i++){if(locked(shelf[i],false))count(shelf[i])}
  let fresh=0;
  s.shop=Array.from({length:6},(_,i)=>{
    const item=i===5&&s.mode!=="Draft";
    if(locked(shelf[i],item))return shelf[i];
    if(item)return rollItem(s);
    const offer=rollRecruit(s,blocked,spread&&fresh<3?shown:null);
    fresh++;if(spread)count(offer);return offer;
  });s.shopLayout=2;
}

function start(seed,trainer=0,region=0,mode="Classic",packIds){if(!modes.includes(mode))throw new RangeError("Mode is not available for new expeditions");if(packIds!==undefined&&!validPackIds(packIds))throw new RangeError("Choose up to four distinct elemental packs (or one or two legacy packs)");let s={v:1,...(packIds===undefined?{}:{packIds:[...packIds].sort()}),seed:String(seed),counter:0,uid:0,trainer,region,mode,day:1,lives:10,wins:0,economyVersion:2,gold:trainer===19?36:24,team:Array(12).fill(null),shop:[],shopLevel:0,free:trainer===12||trainer===0&&mode!=="Draft"?1:0,second:false,phase:"prep",history:[],inventory:[],blessings:{},discovered:[],frozen:false,draft:0};refresh(s);return s}
// Automatic recruitment and expedition-wide purchases. Legacy inventory APIs remain for old saves.
const mergeNeed=(s,id)=>creatures[id].stage===1?3:2;
function evolutionReward(s){if(effectiveTrainer(s)===7&&s.evolutionRewardDay!==s.day){s.evolutionRewardDay=s.day;s.gold=Math.min(999999,s.gold+trainerPerks(7,trainerLevel(s)).evolutionGold)}}
function ownedFamily(s,id){let c=creatures[id];if(!c)return {copies:0,needed:0,owned:0};let members=s.team.filter(u=>u&&creatures[u.id].family===c.family);return {copies:members.filter(u=>u.id===id).length,needed:mergeNeed(s,id),owned:members.length}}
function purchasePreview(s,id){let c=creatures[id];if(!c||!recruitEligible(s,id))return null;let n=id,merges=0;while(creatures[n].stage<3&&s.team.filter(u=>u?.id===n).length>=mergeNeed(s,n)-1){n++;merges++}return {id:n,stage:creatures[n].stage,merges,space:s.team.includes(null)||merges>0}}
function combineIncoming(s,id,spent=0){let p=purchasePreview(s,id);if(!p?.space)return false;let incoming=unit(s,id,spent);if(Array.isArray(s.recruitRanks)){const rank=rarity.indexOf(creatures[id].rarity);if(!s.recruitRanks.includes(rank))s.recruitRanks.push(rank)}s.discovered.push(id);if(p.merges){let group=mergeSlots(s,id,-1,mergeNeed(s,id)-1),anchor=group.anchor,u=s.team[anchor];for(let j of group.consume)absorbCopy(s,u,j,true);addInvestment(s,u,incoming.spent);u.shiny||=incoming.shiny;if(incoming.prismatic)u.prismatic=true;u.id++;s.discovered.push(u.id);evolutionReward(s);while(merge(s,anchor)){}}
else s.team[s.team.indexOf(null)]=incoming;return true}
function autoMerge(s){if(s.phase!=="prep")return false;let changed=false,pass;do{pass=false;for(let i=0;i<12;i++)while(merge(s,i)){pass=true;changed=true}}while(pass);return changed}
const scoped={burn:"Fire",poison:"Venom",shock:"Electric",freeze:"Ice",curse:"Shadow",reflect:"tank",thorns:"tank",armor:"tank",fortify:"tank",taunt:"tank",heal:"healer",regen:"healer",cd:"support",haste:"support",ward:"support",stealth:"assassin",crit:"assassin",dodge:"assassin",bleed:"damage",multicast:"controller",slow:"controller",silence:"controller",stun:"controller",blind:"controller",weakness:"controller",doom:"Shadow",overcharge:"Metal",vulnerability:"damage",lifesteal:"assassin",drain:"assassin",invulnerability:"tank"};
const statKeys=["attack","defense","hp","teamattack","teamdefense","teamhp"];
function itemScope(kind,id){let d=(kind==="equip"?equipment:items)[id];if(!d)return "All creatures";if(kind==="equip")return scoped[d[1]]||"All creatures";return id===22?"Dragon":id===20||id===21?"tank":"All creatures"}
function applies(c,scope){return scope==="All creatures"||scope===c.element||scope===c.role}
const packRelicScopes=new Map();
function packRelicEligible(s,id){if(!equipment[id])return false;const scope=itemScope("equip",id),requirements=buildRelicRequirements[id];if(scope==="All creatures"&&!requirements)return true;const key=s.packIds===undefined?"*":[...s.packIds].sort().join("+");let scopes=packRelicScopes.get(key);if(!scopes){scopes=new Set(runCreatures(s).flatMap(c=>[c.element,c.role,"ability:"+c.ability]));packRelicScopes.set(key,scopes)}if(requirements?requirements.some(a=>scopes.has("ability:"+a)):scopes.has(scope))return true;
// A retired creature still on the team may use compatible newly offered relics.
// Ownership-specific scopes must never leak into the shared pack cache.
return (s.team||[]).some(u=>{const c=creatures[u?.id];return !!c&&!activeCreature(c.id)&&(requirements?requirements.includes(c.ability):applies(c,scope))})}
function eligibleRelicPool(s){return equipment.flatMap((_,id)=>packRelicEligible(s,id)&&canGrant(s,"equip",id)?[id]:[])}
const auraLimit=(kind,id)=>{let k=(kind==="equip"?equipment:items)[id]?.[1];return kind==="equip"?(id>=48?1:["attack","armor","hp","fortify"].includes(k)?Number.MAX_SAFE_INTEGER:3):statKeys.includes(k)?Number.MAX_SAFE_INTEGER:k==="income"?3:20};
function stockEligible(s,kind,id){let d=(kind==="equip"?equipment:items)[id];if(!d)return false;let k=d[1];return (kind!=="equip"||packRelicEligible(s,id))&&!(kind==="item"&&["sun","moon"].includes(k)&&s.day<6)&&(!(kind==="equip"||statKeys.includes(k)||k==="income")||auraCount(s,kind,id)<auraLimit(kind,id))}
function auraCount(s,kind,id){return s.blessings?.[kind+":"+id]||0}
function auraEntries(s){return Object.entries(s.blessings||{}).map(([key,count])=>{let [kind,id]=key.split(":");return {kind,id:Number(id),count}}).filter(x=>x.count>0&&!!(x.kind==="equip"?equipment:items)[x.id])}
function effectValue(s,u,k){let c=creatures[u.id],eq=equipment[u.equip],v=eq?.[1]===k?eq[2]*(trainerPerks(effectiveTrainer(s),trainerLevel(s)).relic):0;if(!c)return v;v+=milestoneValue(s,k);for(let {kind,id,count} of auraEntries(s)){let [_,key,amount]=(kind==="equip"?equipment:items)[id];if(!applies(c,itemScope(kind,id)))continue;if(kind==="item"){key=key.startsWith("team")?key.slice(4):key;if(key==="defense")key="armor";if(key===k)v+=Math.round(Math.max(1,Math.round(amount/3))*(effectiveTrainer(s)===1?1.5:1))*count}else if(key===k){let reduced=itemScope(kind,id)==="All creatures"?amount*.5:amount;v+=reduced*count*(trainerPerks(effectiveTrainer(s),trainerLevel(s)).relic)}}for(let set of activeRelicSets(s))if(set.key===k&&applies(c,scoped[k]||"All creatures"))v+=set.amount;let caps={abilityAmp:.3,emberDeath:1,bloodPact:1,cd:.65,crit:.65,dodge:.65,speed:.8,drain:.8,invulnerability:1,multicast:1,taunt:1,stealth:1,ward:1,stun:2,freeze:2,blind:65,weakness:65,lifesteal:65,overcharge:65,slow:10,haste:10};return Math.min(caps[k]??100000,v)}
function stoneForm(s,slot,branch){if(!["sun","moon"].includes(branch)||!Number.isInteger(slot)||slot<0||slot>=12||s.day<6)return null;const u=s.team[slot];if(!u||!creatures[u.id])return null;const points=(u.attack||0)+(u.defense||0)+(u.hp||0)+(u.power||0)+effectValue(s,u,"attack")+effectValue(s,u,"armor")+effectValue(s,u,"hp");return points>=10?apexOptions(u.id).find(x=>x.branch===branch)||null:null}
function evolutionTarget(s,k){return s.team.findIndex((u,i)=>u&&(k==="evolve"?creatures[u.id].stage<3:!!stoneForm(s,i,k)))}
const specialMerchantDays=Object.freeze([1,7,13]);
function specialMerchantAvailable(s){return !!s&&s.phase==="prep"}
function specialMerchantDay(s){return specialMerchantDays.findLast(day=>s.day>=day)||1}
function specialMerchantStock(s){if(!specialMerchantAvailable(s))return [];const stockDay=specialMerchantDay(s),draw=rng(s.seed+":special-merchant:"+stockDay),take=(pool)=>{const i=Math.floor(draw()*pool.length);return pool.splice(i,1)[0]},itemPool=items.map((_,id)=>id).filter(id=>!["sun","moon","gold"].includes(items[id][1])),relicPool=equipment.map((_,id)=>id).filter(id=>packRelicEligible(s,id)&&relicRarity(id)<=Math.min(4,automaticTier(stockDay)+1)),ids=[["item",10],["item",11],["item",take(itemPool)],["item",take(itemPool)],["equip",take(relicPool)],["equip",take(relicPool)]],sold=s.specialMerchant?.day===stockDay?s.specialMerchant.sold:[];return ids.map(([kind,id],i)=>({kind,id,price:kind==="item"?itemPrice(id):relicPrice(id),sold:sold.includes(i)}))}
function specialStoneTargets(s,i){const o=specialMerchantStock(s)[i],branch=o?.kind==="item"?items[o.id]?.[1]:null;if(!o||o.sold||!["sun","moon"].includes(branch))return [];return s.team.flatMap((u,slot)=>{const form=stoneForm(s,slot,branch);return form?[{slot,id:u.id,resultId:form.id}]:[]})}
function canBuySpecial(s,i){if(!Number.isInteger(i))return false;const o=specialMerchantStock(s)[i];return !!o&&!o.sold&&s.gold>=o.price&&(["sun","moon"].includes(o.kind==="item"?items[o.id][1]:"")?specialStoneTargets(s,i).length>0:canGrant(s,o.kind,o.id))}
function merchantVisit(s){const day=specialMerchantDay(s);if(s.specialMerchant?.day!==day)s.specialMerchant={day,sold:[],seen:false};return s.specialMerchant}
function markSpecialSeen(s){if(!specialMerchantAvailable(s)||s.specialMerchant?.day===specialMerchantDay(s)&&s.specialMerchant.seen)return false;merchantVisit(s).seen=true;return true}
function buySpecial(s,i,slot){if(!canBuySpecial(s,i))return false;const o=specialMerchantStock(s)[i],branch=o.kind==="item"?items[o.id][1]:null;if(["sun","moon"].includes(branch)){const target=specialStoneTargets(s,i).find(t=>t.slot===slot);if(!target)return false;const u=s.team[slot];addInvestment(s,u,o.price);u.id=target.resultId;s.discovered.push(u.id);if(Array.isArray(s.itemDiscoveries)&&!s.itemDiscoveries.includes(o.id))s.itemDiscoveries.push(o.id);s.gold-=o.price;merchantVisit(s).sold.push(i);reconcileShop(s);return true}
if(!grant(s,o.kind,o.id,false,o.price))return false;s.gold-=o.price;merchantVisit(s).sold.push(i);migrate(s);return true}
function validSpecialMerchant(s){const v=s.specialMerchant;if(v===undefined)return true;return !!v&&specialMerchantDays.includes(v.day)&&v.day<=s.day&&typeof v.seen==="boolean"&&Array.isArray(v.sold)&&v.sold.length<=6&&new Set(v.sold).size===v.sold.length&&v.sold.every(i=>Number.isInteger(i)&&i>=0&&i<6)}
function dismissEncounter(s){if(s.phase!=="encounter")return false;s.phase="prep";migrate(s);return true}
function eggEligible(s,c,min){return c.stage===1&&packCreature(s,c.id)&&rarity.indexOf(c.rarity)>=min&&rarity.indexOf(c.rarity)<=Math.max(4,tierWeights[shopTier(s)].length-1)}
function canGrant(s,kind,id){let d=(kind==="equip"?equipment:items)[id];if(!d)return false;let k=d[1];if(kind==="equip"||statKeys.includes(k))return auraCount(s,kind,id)<auraLimit(kind,id);if(["evolve","sun","moon"].includes(k))return evolutionTarget(s,k)>=0;if(k==="life")return s.lives<10;if(k==="income")return auraCount(s,"item",id)<3;if(k==="egg")return catalog.some(c=>eggEligible(s,c,d[2]-1)&&purchasePreview(s,c.id)?.space);return true}
function grant(s,kind,id,fallback=false,spent=0){let d=(kind==="equip"?equipment:items)[id];if(!d)return false;if(!canGrant(s,kind,id)){if(fallback){s.gold=Math.min(999999,s.gold+6);return true}return false}let [_,k,v]=d;const discoveries=kind==="equip"?s.gearDiscoveries:s.itemDiscoveries;if(Array.isArray(discoveries)&&!discoveries.includes(id))discoveries.push(id);if(kind==="equip"||statKeys.includes(k)){s.blessings??={};let key=kind+":"+id;s.blessings[key]=auraCount(s,kind,id)+1;if(!stockEligible(s,kind,id))reconcileShop(s);return true}if(k==="gold")s.gold=Math.min(999999,s.gold+v);else if(k==="reroll")s.free=Math.min(999,s.free+v);else if(k==="life")s.lives=Math.min(10,s.lives+v);else if(k==="income"){s.blessings??={};s.blessings["item:"+id]=auraCount(s,"item",id)+1;if(!stockEligible(s,"item",id))reconcileShop(s)}else if(k==="gear"){let pool=eligibleRelicPool(s);if(pool.length)grant(s,"equip",pool[Math.floor(rand(s)*pool.length)]);else s.gold=Math.min(999999,s.gold+6)}else if(k==="egg"){let pool=catalog.filter(c=>eggEligible(s,c,v-1)&&purchasePreview(s,c.id)?.space);combineIncoming(s,pool[Math.floor(rand(s)*pool.length)].id,spent)}else if(k==="evolve"){let u=s.team[evolutionTarget(s,k)];addInvestment(s,u,spent);u.id++;s.discovered.push(u.id);autoMerge(s)}else if(k==="sun"||k==="moon"){let u=s.team[evolutionTarget(s,k)];addInvestment(s,u,spent);u.id=apexOptions(u.id).find(x=>x.branch===k).id;s.discovered.push(u.id)}if(["egg","evolve","sun","moon"].includes(k))reconcileShop(s);return true}
// Deleted IDs are accepted only at the import boundary.
function migrateRemoved(s){
  const gone=u=>u&&removedCreatureId(u.id);
  const slots=s.shop.flatMap((o,i)=>o?.kind==="unit"&&removedCreatureId(o.id)?[i]:[]);
  const owned=s.team.some(gone),pending=s.phase==="result"&&(owned||s.pending?.enemy?.team?.some(gone)||s.pending?.result?.log?.some(x=>removedCreatureId(x.id)));
  const discoveries=s.discovered.filter(id=>!removedCreatureId(id));
  if(!owned&&!pending&&!slots.length&&discoveries.length===s.discovered.length)return false;
  s.discovered=discoveries;
  for(const i of slots)s.shop[i]=null;
  if(owned||pending||slots.length)syncEconomy(s);
  for(let i=0;i<s.team.length;i++){let u=s.team[i];if(!gone(u))continue;
    const stage=u.id<135?u.id-131:(u.id-681)%3+1;
    const rank=u.id<135?0:Math.floor((Math.floor((u.id-681)/3)+1)/2);
    const copies=(stage>=2?(effectiveTrainer(s)===7?2:3):1)*(stage>=3?2:1);
    const cost=Number.isSafeInteger(u.spent)&&u.spent>=0?u.spent:s.mode==="Draft"?0:rarityPrices[rank]*copies;
    s.gold=Math.min(999999,s.gold+Math.floor(cost*resaleRate));if(u.equip>=0)s.inventory.push({kind:"equip",id:u.equip});s.team[i]=null;
  }
  // Keep the already computed result; do not replay deleted creatures.
  if(pending)settle(s);
  if(["prep","encounter"].includes(s.phase))for(const i of slots)if(!s.shop[i])s.shop[i]=i===5&&s.mode!=="Draft"?rollItem(s):rollRecruit(s);
  return true;
}
function migrate(s){let removed=migrateRemoved(s);if(s.phase==="encounter"){let changed=syncEconomy(s);return reconcileShop(s)||changed||removed}if(s.phase!=="prep")return removed;let changed=syncEconomy(s)||removed||!s.blessings||s.inventory.length>0;s.blessings??={};for(let u of s.team)if(u&&u.spent===undefined){u.spent=investedGold(s,u);changed=true}changed=autoMerge(s)||changed;while(s.inventory.length){let it=s.inventory.shift();grant(s,it.kind,it.id,true)}return reconcileShop(s)||changed}
function canBuy(s,i){let o=s.shop[i];return s.phase==="prep"&&!!o&&!(o.kind==="item"&&["sun","moon"].includes(items[o.id]?.[1]))&&s.gold>=o.price&&!(s.mode==="Draft"&&s.draft>=2)&&(o.kind==="unit"?!!purchasePreview(s,o.id)?.space:(o.kind!=="equip"||packRelicEligible(s,o.id))&&canGrant(s,o.kind,o.id))}
function buy(s,i){if(!canBuy(s,i))return false;let o=s.shop[i];s.gold-=o.price;s.shop[i]=null;s.draft++;if(o.kind==="unit")combineIncoming(s,o.id,o.price);else grant(s,o.kind,o.id,false,o.price);migrate(s);return true}

function sell(s,i){let u=s.team[i];if(s.phase!=="prep"||!u)return false;s.gold=Math.min(999999,s.gold+sellValue(s,u));if(u.equip>=0)s.inventory.push({kind:"equip",id:u.equip});s.team[i]=null;reconcileShop(s);return true}
function move(s,a,b){if(s.phase!=="prep"||!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=12||b>=12||!s.team[a])return false;[s.team[a],s.team[b]]=[s.team[b],s.team[a]];return true}
// Retain a participating active slot; prefer consuming reserve copies before active ones.
function mergeSlots(s,id,preferred=-1,count=mergeNeed(s,id)){let slots=s.team.flatMap((u,i)=>u?.id===id?[i]:[]);if(slots.length<count)return null;let active=slots.filter(i=>i<6),anchor=active.includes(preferred)?preferred:active[0]??(slots.includes(preferred)?preferred:slots[0]);let rest=slots.filter(i=>i!==anchor).sort((a,b)=>Number(a<6)-Number(b<6)||Number(b===preferred)-Number(a===preferred)||a-b);return {anchor,consume:rest.slice(0,count-1)}}
function absorbCopy(s,u,j,immediate=false){let x=s.team[j];addInvestment(s,u,investedGold(s,x));for(let k of ["attack","defense","hp"])u[k]=Math.min(100000,u[k]+x[k]);if(x.power)u.power=Math.min(maxPower,(u.power||0)+x.power);if(x.tempo)u.tempo=Math.min(maxTempo,(u.tempo||0)+x.tempo);u.shiny||=x.shiny;if(x.prismatic)u.prismatic=true;if(x.equip>=0){if(immediate)grant(s,"equip",x.equip,true);else s.inventory.push({kind:"equip",id:x.equip})}s.team[j]=null}
function merge(s,i){let u=s.team[i];if(!u||s.phase!=="prep"||creatures[u.id].stage>=3)return false;let group=mergeSlots(s,u.id,i);if(!group)return false;u=s.team[group.anchor];for(let j of group.consume)absorbCopy(s,u,j);u.id++;s.discovered.push(u.id);evolutionReward(s);reconcileShop(s);return true}
function useOld(s,i,slot){let it=s.inventory[i],u=s.team[slot];if(!it||s.phase!=="prep")return false;if(it.kind==="equip"){if(!u)return false;if(u.equip>=0)s.inventory.push({kind:"equip",id:u.equip});u.equip=it.id}else{let[_,k,v]=items[it.id];if(k==="gold")s.gold=Math.min(999999,s.gold+v);else if(k==="reroll")s.free+=v;else{if(!u)return false;if(k==="evolve"){if(creatures[u.id].stage===3)return false;addInvestment(s,u,0);u.id++;s.discovered.push(u.id)}else u[k]=Math.min(100000,u[k]+v*(effectiveTrainer(s)===1?1.5:1))}}s.inventory.splice(i,1);return true}
const buildRelicText={14:" Your highest-ATK active creature gains 25% more round-end training, within caps.",27:" Metal Rally grants 4 additional percentage points of ATK.",41:" Poison ticks deal 25% more damage at 30 or more stacks.",44:" Frontline tanks spend their shield to absorb up to 25% of damage to a rear ally in the same lane.",47:" Direct hits deal 25% more damage to frozen enemies."};
function describeItem(kind,id){let d=(kind==="equip"?equipment:items)[id];if(!d)return "";let [_,k,v]=d,scope=itemScope(kind,id),label=scope==="All creatures"?"All current and future creatures":scope.charAt(0).toUpperCase()+scope.slice(1)+" creatures";if(kind==="equip"){let special={48:"When an enemy with Burn is defeated by a qualifying creature, spread 75% of its Burn to the nearest living enemy, inheriting persistent Burn.",49:"All creatures gain 15% ability damage, healing and scaling status power (Blacksmith and legacy equipment may raise this).",50:"All creatures deal 20% more direct damage but lose 10% maximum HP.",51:"Burn and spread skill applications are 20% stronger.",52:"Poison ticks deal 20% more damage at 20 or more stacks.",53:"Round-end training grants 15% more permanent stats, within existing caps.",54:"Each creature heals 25% max HP once per battle when it survives a hit below 20% HP.",55:"Surviving creatures attack 0.1s faster per allied knockout, up to 0.5s.",56:"Rally gains 3 extra percentage points of ATK per allied knockout, up to 9."}[id];if(special)return rarity[relicRarity(id)]+" relic · "+special+" One copy maximum.";let amount=scope==="All creatures"?v*.5:v,point=whole(amount),labelValue=k==="speed"?formatDuration(amount):["crit","dodge","cd","drain"].includes(k)?whole(amount*100)+"%":String(point),desc={attack:"Attack +"+point,hp:"Health +"+point,armor:"Defense +"+point,speed:"Attack interval −"+labelValue,gold:amount===.5?"1 extra gold per 2 qualifying active creatures":"Daily income +"+point+" per qualifying active creature",shield:"Opening shield +"+point,heal:"Healing +"+point,crit:"Critical chance +"+labelValue,dodge:"Dodge chance +"+labelValue,cd:"Ability cooldown −"+labelValue,drain:"Heal "+labelValue+" of attack power after normal attacks",reflect:"Reflect "+point+" damage on direct hits",thorns:"Reflect "+point+" damage on direct hits"}[k];if(!desc){let key=k==="fortify"?"armor":k;desc=(["bleed","shock","blind","weakness","doom","freeze","silence","slow","curse","vulnerability","burn","poison","stun"].includes(k)?"Normal attacks inflict ":"Opening ")+key+" ("+labelValue+"); "+(statusInfo[key]||"")}return rarity[relicRarity(id)]+" relic · "+label+": "+desc+(openingDurations[k]?" for "+formatDuration(openingDurations[k])+" at battle start":"")+". Permanent relic; "+(auraLimit(kind,id)===Number.MAX_SAFE_INTEGER?"no copy limit":"up to 3 copies")+". Point bonuses shown rounded; stacked effects and Blacksmith may change the final total."+(buildRelicText[id]||"")}if(statKeys.includes(k)){let key=k.startsWith("team")?k.slice(4):k;return label+" gain +"+Math.max(1,Math.round(v/3))+" "+(key==="hp"?"HP":key)+" permanently; no copy limit (Alchemist doubles)."}if(k==="evolve")return "Immediately evolves the first eligible creature (active before reserve).";if(k==="sun"||k==="moon")return "Choose an eligible stage-three creature to awaken to its "+k+" form. Requires 10 bonus stat points. Special shop refreshes on Days 7 and 13.";if(k==="gear")return "Immediately unlock a random permanent relic.";return legacyDescription(kind,id)+". Applies immediately."}
const secretRecipes=Object.freeze([
 {family:0,branch:"sun",relics:[4,51],name:"Ember Oath",hint:"An awakened flame answers two related relics."},
 {family:8,branch:"sun",relics:[6,36],name:"Verdant Oath",hint:"An old guardian listens to the song of restoration."},
 {family:18,branch:"moon",relics:[34,47],name:"Winter Oath",hint:"Unite the cold with its ancient heart."},
 {family:25,branch:"sun",relics:[0,44],name:"Iron Oath",hint:"A shield bearer seeks two artifacts of protection."},
 {family:36,branch:"sun",relics:[14,53],name:"Dragon Oath",hint:"A mature dragon responds to weapons and mentorship."},
 {family:39,branch:"moon",relics:[49,50],name:"Astral Oath",hint:"The whale's hidden path lies between wisdom and blood."}
].map(Object.freeze));
function secretAwakening(s,slot){if(s.phase!=="prep"||s.wins<5||!Number.isInteger(slot))return null;const u=s.team[slot],c=creatures[u?.id],recipe=secretRecipes.find(r=>r.family===c?.family);if(!recipe||s.secretAwakenings?.includes(recipe.family)||!recipe.relics.every(id=>auraCount(s,"equip",id)>0))return null;const form=stoneForm(s,slot,recipe.branch);return form?{...recipe,resultId:form.id}:null}
function unlockSecretAwakening(s,slot){const recipe=secretAwakening(s,slot);if(!recipe||!awaken(s,slot,recipe.branch))return false;s.secretAwakenings??=[];s.secretAwakenings.push(recipe.family);s.team[slot].shiny=true;s.team[slot].prismatic=true;return true}
function awaken(s,slot,branch){let u=s.team[slot];if(!u||s.phase!=="prep")return false;let form=stoneForm(s,slot,branch);if(!form)return false;addInvestment(s,u,0);u.id=form.id;s.discovered.push(u.id);reconcileShop(s);return true}
function use(s,i,slot){let it=s.inventory[i],u=s.team[slot];if(!it||s.phase!=="prep")return false;if(it.kind==="equip")return useOld(s,i,slot);let [_,k,v]=items[it.id]||[];if(!k)return false;
if(k==="sun"||k==="moon"){if(!awaken(s,slot,k))return false}
else if(k==="life"){if(s.lives>=10)return false;s.lives=Math.min(10,s.lives+v)}
else if(k==="income"){if(!grant(s,"item",it.id))return false}
else if(k==="egg"){let n=s.team.indexOf(null);if(n<0)return false;let pool=catalog.filter(c=>eggEligible(s,c,v-1)&&recruitEligible(s,c.id));if(!pool.length)return false;let c=pool[Math.floor(rand(s)*pool.length)];s.team[n]=unit(s,c.id);s.discovered.push(c.id)}
else if(k==="gear"){const pool=eligibleRelicPool(s);if(pool.length)s.inventory.push({kind:"equip",id:pool[Math.floor(rand(s)*pool.length)]});else s.gold=Math.min(999999,s.gold+6)}
else if(k.startsWith("team")){let targets=s.team.slice(0,6).filter(Boolean);if(!targets.length)return false;let stat=k.slice(4);for(let t of targets)t[stat]=Math.min(100000,t[stat]+v*(effectiveTrainer(s)===1?1.5:1))}
else {if(k==="evolve"&&(!u||creatures[u.id].stage>=3))return false;if(k==="gold"&&s.gold>999999-v)return false;return useOld(s,i,slot)}
s.inventory.splice(i,1);return true}
function legacyDescription(kind,id){let d=(kind==="item"?items:equipment)[id];if(!d)return "";let [_,k,v]=d;let desc={sun:"Awaken eligible stage-three creature to Sun form; day 6+, at least 10 permanent stat points",moon:"Awaken eligible stage-three creature to Moon form; day 6+, at least 10 permanent stat points",life:"Restore "+v+" life (max 10)",income:"Gain +4 gold after every round (max 3 seals)",egg:"Hatch a random stage-one creature (minimum rarity "+rarity[v-1]+")",gear:"Add a random equipment item",teamhp:"All active creatures gain "+v+" permanent HP",teamattack:"All active creatures gain "+v+" permanent attack",teamdefense:"All active creatures gain "+v+" permanent defense",evolve:"Advance a stage-one or stage-two creature",attack:"Permanent attack +"+v,defense:"Permanent defense +"+v,hp:"Health +"+v, gold:kind==="item"?"Gain "+v+" gold":"Daily income +"+v,reroll:"Gain "+v+" free rerolls",armor:"Armor +"+v,speed:"Attack interval −"+v+" seconds",crit:"Critical chance +"+Math.round(v*100)+"%",drain:"Heal "+Math.round(v*100)+"% of attack power after normal attacks",cd:"Ability cooldown −"+Math.round(v*100)+"%",heal:"Healing amount +"+v,shield:"Opening shield +"+v};
if(kind==="equip"){if(["bleed","shock","blind","weakness","doom","freeze","silence","slow","curse","vulnerability","burn","poison","stun"].includes(k))return "Normal attacks inflict "+k+" ("+v+"); "+statusInfo[k];if(["strength","fortify","taunt","stealth","invulnerability","multicast","overcharge","ward","lifesteal","regen","haste"].includes(k))return "Opening "+(k==="fortify"?"armor":k)+" ("+v+"); "+statusInfo[k==="fortify"?"armor":k];if(k==="dodge")return "Dodge chance "+Math.round(v*100)+"%";if(k==="thorns"||k==="reflect")return "Reflect "+v+" damage on direct hits"}
return desc[k]||k+" "+v}
function reroll(s){if(s.phase!=="prep"||s.mode==="Draft"||(!s.free&&s.gold<rerollCost))return false;if(s.free)s.free--;else s.gold-=rerollCost;refresh(s);return true}
function upgrade(s){return false}
function arrangeTeam(units){let pool=units.filter(Boolean),out=Array(6).fill(null);const take=(slot,roles)=>{let i=pool.findIndex(u=>roles.includes(creatures[u.id].role));if(i>=0)out[slot]=pool.splice(i,1)[0]};for(let i of [0,1])take(i,["tank"]);for(let i of [4,5])take(i,["healer","support","assassin"]);for(let i of [2,3])take(i,["controller","damage"]);for(let i=0;i<6&&pool.length;i++)if(!out[i])out[i]=pool.shift();if(!out[0]&&!out[1]){let i=out.findIndex(Boolean);if(i>=0){out[0]=out[i];out[i]=null}}return out}
// Formation scoring uses real training targets, never changes simulation rules.
function strategicFormation(units,trainer=0,effort=2){
  const out=arrangeTeam(units);
  const score=team=>{
    const owner={team,trainer};let value=0;
    for(let i=0;i<6;i++){
      const u=team[i];if(!u)continue;const c=creatures[u.id],d=depth(i);
      value+=c.role==="tank"?(2-d)*8:["healer","support"].includes(c.role)?d*3:c.role==="assassin"?d*2:d===1?3:0;
    }
    for(const g of growthPlan(owner,true))value+=g.amount*(g.stat==="hp"?.16:g.stat==="defense"?1.6:g.stat==="power"?.8:g.stat==="tempo"?3:2)*(growthInfo(creatures[g.sourceId]).trigger==="victory"?.65:1);
    return value+synergyIds(owner).length*2;
  };
  let best=score(out);
  for(let pass=0;pass<Math.max(0,Math.min(3,effort));pass++){
    let pair=null,next=best;
    for(let a=0;a<6;a++)for(let b=a+1;b<6;b++){
      if(!out[a]&&!out[b])continue;
      [out[a],out[b]]=[out[b],out[a]];
      if(out[0]||out[1]){let n=score(out);if(n>next+1e-8){next=n;pair=[a,b]}}
      [out[a],out[b]]=[out[b],out[a]];
    }
    if(!pair)break;const [a,b]=pair;[out[a],out[b]]=[out[b],out[a]];best=next;
  }
  // Preserve the historical primary front slot; mirror complete lanes, not individuals.
  if(!out[0]&&out[1])for(let i=0;i<6;i+=2)[out[i],out[i+1]]=[out[i+1],out[i]];
  return out;
}
function recruitmentAdvice(s,id){const c=creatures[id],p=purchasePreview(s,id);if(!c||!p)return null;const mentors=[],targets=[],adjacentMentors=[],adjacentTargets=[];for(const u of s.team.slice(0,6)){if(!u)continue;const a=creatures[u.id];if(growthInfo(a)?.target==="element"){adjacentMentors.push(a.name);if(elementTrainingTarget(a,c))mentors.push(a.name)}if(growthInfo(c)?.target==="element"){adjacentTargets.push(a.name);if(elementTrainingTarget(c,a))targets.push(a.name)}}const next=creatures[p.id];return {mentors,targets,adjacentMentors,adjacentTargets,merges:p.merges,stage:p.stage,delta:{attack:next.attack-c.attack,defense:next.defense-c.defense,hp:next.hp-c.hp}}}
function strategicRoster(units,limit,trainer,focus,day){const pool=units.filter(Boolean),chosen=[];while(pool.length&&chosen.length<limit){let best=-1,value=-Infinity;for(let i=0;i<pool.length;i++){const u=pool[i],c=creatures[u.id],g=growthInfo(c),roles=chosen.map(x=>creatures[x.id].role),mentorTargets=g?.target==="element"?Math.min(3,chosen.length)+Math.max(0,chosen.filter(z=>elementTrainingTarget(c,creatures[z.id])).length-3)*.5:chosen.filter(z=>g?.target!=="self").length;const score=strategicUnitValue(u)+(roles.filter(r=>r==="tank").length<2&&c.role==="tank"?24:0)+(!roles.includes("healer")&&c.role==="healer"?20:0)+(c.ability===focus?18:0)+(day>=5&&g&&g.target!=="self"&&chosen.filter(z=>growthInfo(creatures[z.id])?.target!=="self"&&growthInfo(creatures[z.id])).length<2?15+mentorTargets*4:0)+(chosen.some(z=>growthInfo(creatures[z.id])?.target==="element")?12:0)+(chosen.some(z=>growthInfo(creatures[z.id])?.target==="element"&&elementTrainingTarget(creatures[z.id],c))?3:0);if(score>value){best=i;value=score}}chosen.push(pool.splice(best,1)[0])}return strategicFormation(chosen,trainer,day>=12?3:2)}
function strategicUnitValue(u){const c=creatures[u.id],g=growthInfo(c);return levelPowerRank(c)*8+c.stage*4+c.attack+(u.attack||0)*1.5+(u.defense||0)*2+(u.hp||0)*.13+(u.power||0)*.5+(u.tempo||0)*2+(g&&g.target!=="self"?7:0)}
// Regional doctrine is complementary effects, not six copies of a single skill.
// Each slot is a preference list; small early pools can fall back to useful roles.
const enemyDoctrines=Object.freeze([
 {name:"Toxic Growth",slots:[["regen"],["drain","regen"],["curse"],["poison","train"],["haste"],["chain","crit","poison"]]},
 {name:"Ember Bastion",slots:[["shield"],["reflect"],["burn","spread"],["spread","burn"],["burst","crit"],["rally","grow","train"]]},
 {name:"Frozen Sanctuary",slots:[["shield","reflect"],["burst","reflect"],["heal"],["freeze","slow"],["cleanse"],["revive","burst","freeze"]]},
 {name:"Arcane Tide",slots:[["shield","reflect"],["heal","regen","drain"],["haste"],["multicast","chain"],["curse","silence"],["revive","rally","drain"]]},
 {name:"Relay Engine",slots:[["shield"],["reflect","shield","train"],["chain"],["haste"],["shock","crit","burst"],["rally","burst"]]},
 {name:"Astral Guard",slots:[["shield"],["reflect"],["heal","cleanse"],["haste"],["chain","multicast"],["multicast","burst","crit"]]}
]);
const enemyDirectAbility=new Set(["burst","crit","chain","multicast","burn","spread","poison","drain","grow"]);
// Roster construction reserves affordable bodies before evolving any of them.
function enemyRecruits(s,limit,doctrine,random){
 const max=tierWeights[shopTier(s)].length-1,base=runCreatures(s).filter(c=>c.stage===1&&rarityRank(c)<=max);
 if(!base.length)return [];
 const chosen=[],weight=new Map(base.map(c=>[c.id,random()]));
 const flexible=doctrine.slots.map((p,i)=>[p,i]).filter(([p,i])=>i>=2&&p.length>1&&p.filter(ability=>base.some(c=>c.ability===ability)).length>1);
 const flex=flexible.length?flexible[Math.floor(random()*flexible.length)][1]:-1;
 const shift=1+Math.floor(random()*2);
 const cheap=Math.min(...base.map(c=>creaturePrice(c.id,s.mode)));
 for(let slot=0;slot<limit;slot++){
  const remaining=limit-1-slot;let eligible=base.filter(c=>creaturePrice(c.id,s.mode)+remaining*cheap<=s.gold);
  if(!eligible.length)break;
  const original=doctrine.slots[slot]||[],offset=slot===flex?shift%original.length:0;
  const prefs=offset?[...original.slice(offset),...original.slice(0,offset)]:original,current=chosen.map(u=>creatures[u.id]),families=new Set(current.map(c=>c.family));
  const tanks=current.filter(c=>c.role==="tank").length,direct=current.filter(c=>enemyDirectAbility.has(c.ability)).length;
  const supports=current.filter(c=>c.ability==="train").length;const priorSynergies=synergyIds({trainer:s.trainer,team:chosen}).length;
  if(original[0]==="heal"&&!current.some(c=>c.ability==="heal")){const healers=eligible.filter(c=>c.ability==="heal");if(healers.length)eligible=healers;}
  const offenseFloor=limit===6?(doctrine.name==="Frozen Sanctuary"?1:2):1;
  if(remaining<offenseFloor-direct){const offense=eligible.filter(c=>enemyDirectAbility.has(c.ability));if(offense.length)eligible=offense;}
  // Preserve each actual synergy, but do not deliberately assemble three
  // simultaneous tempo/echo enablers if another suitable regional recruit fits.
  // This is an enemy drafting rule only, not a combat modifier or region scalar.
  const tempoLinks=new Set(["quickcast","dragon","astral","rapidrelay"]);
  const wouldStack=c=>synergyIds({trainer:s.trainer,team:[...chosen,{id:c.id,equip:-1}]}).filter(id=>tempoLinks.has(id)).length>=3;
  if(limit>=4&&eligible.some(wouldStack)){
   const alternative=eligible.filter(c=>!wouldStack(c)&&!families.has(c.family)&&
     (original[0]!=="heal"||current.some(x=>x.ability==="heal")||c.ability==="heal")&&
     (remaining>=offenseFloor-direct||enemyDirectAbility.has(c.ability)));
   if(alternative.length)eligible=alternative;
  }
  const select=c=>{
   const role=c.role,ability=c.ability,priority=prefs.indexOf(ability);
   let n=priority<0?0:25-priority*(slot===flex?9:slot===0?9:4);
   if(slot===0&&role==="tank")n+=45;if(limit===2&&slot===1&&!direct&&enemyDirectAbility.has(ability))n+=30;
   if(slot===1&&limit>=4&&role==="tank"&&tanks<2&&prefs.some(x=>["shield","reflect","regen"].includes(x)))n+=24;
   if(slot>=2&&tanks>=2&&role==="tank")n-=24;
   if(slot>=limit-2&&direct<Math.min(2,limit-1)&&enemyDirectAbility.has(ability))n+=limit<=3?35:direct===0?55:8;
   if(slot>=2&&role==="healer"&&!current.some(x=>x.role==="healer"))n+=10;
   if(ability==="train")n-=supports>=1?42:slot<2?22:5;if(ability==="rally"&&current.some(c=>c.ability==="rally"))n-=30;
   if(current.some(x=>x.ability===ability))n-=9;
   if(families.has(c.family))n-=40;
   if(current.length&&!current.some(x=>x.element===c.element))n+=3;
   // Price/rarity preference is intentionally modest next to role coverage.
   n+=rarityRank(c)*3+c.attack*.09+c.hp*.01+weight.get(c.id)*10;
   const trial={trainer:s.trainer,team:[...chosen,{id:c.id,equip:-1}]};
   n+=2*Math.max(0,synergyIds(trial).length-priorSynergies);
   return n;
  };
  const ranked=eligible.map(c=>({c,score:select(c)})).sort((a,b)=>b.score-a.score||a.c.id-b.c.id);
  const c=ranked[0].c,price=creaturePrice(c.id,s.mode);s.gold-=price;chosen.push(unit(s,c.id,price));
 }
 return chosen;
}
function enemyFormation(units,trainer,effort=2){
 const pool=units.filter(Boolean),out=Array(6).fill(null);
 if(!pool.length)return out;
 const bulk=u=>{const c=creatures[u.id];return (c.role==="tank"?300:0)+(["heal","cleanse","haste","revive","train"].includes(c.ability)&&c.role!=="tank"?-180:0)+(c.hp+(u.hp||0))*.17+(c.defense+(u.defense||0))*2+(c.ability==="reflect"||c.ability==="shield"?20:0)};
 pool.sort((a,b)=>bulk(b)-bulk(a)||a.uid-b.uid);
 out[0]=pool.shift();if(pool.length>=2)out[1]=pool.shift();
 const roleOrder={controller:4,support:5,healer:5,damage:1,assassin:0,tank:3};
 pool.sort((a,b)=>(roleOrder[creatures[b.id].role]??0)-(roleOrder[creatures[a.id].role]??0)||a.uid-b.uid);
 for(let i=2;i<6&&pool.length;i++)out[i]=pool.shift();
 const score=team=>{
  let v=0;const owner={team,trainer};
  for(let i=2;i<6;i++){const u=team[i];if(!u)continue;const c=creatures[u.id],d=depth(i);
   if(c.role==="assassin")v+=d*8;
   if(c.role==="damage")v+=d*4;
   if(["healer","controller","support"].includes(c.role)&&creatures[team[i-2]?.id]?.role==="tank")v+=12;
   if(c.role==="healer")v+=d*2;
  }
  for(const g of growthPlan(owner,true))v+=g.amount*(g.stat==="hp"?.05:g.stat==="defense"?.5:.7);
  return v+synergyIds(owner).length*3;
 };
 let best=score(out);
 for(let pass=0;pass<Math.min(effort,3);pass++){
  let move=null,value=best;for(let a=2;a<6;a++)for(let b=a+1;b<6;b++){if(!out[a]&&!out[b])continue;
   [out[a],out[b]]=[out[b],out[a]];const n=score(out);if(n>value+1e-8){move=[a,b];value=n};[out[a],out[b]]=[out[b],out[a]]}
  if(!move)break;const [a,b]=move;[out[a],out[b]]=[out[b],out[a]];best=value;
 }
 return out;
}
function ai(seed,day,region,mode,packIds){
 let r=rng(seed),budget=opponentBudget(day),s=start(seed,trainerIds[Math.floor(r()*trainerIds.length)],region,"Classic",packIds??regionalEnemyPacks(region));
 s.day=day;s.trainerLevel=day>=24?3:day>=12?2:1;s.gold=budget.gold+(mode==="Boss Rush"?16:0);refresh(s,true);
 const doctrine=enemyDoctrines[region]||enemyDoctrines[0],choice=regionFocus[region]||regionFocus[0];let focus=choice[Math.floor(r()*choice.length)];
 if(s.trainer===3)focus="rally";if(s.trainer===11)focus="heal";
 const limit=Math.min(6,2+Math.floor(day/2)),chosen=enemyRecruits(s,limit,doctrine,r);
 // Buy only earned evolutions with remaining recruitment budget. Every active
 // slot survives the purchase; no survivor is removed to make a stronger carry.
 const carryOrder=chosen.slice().sort((a,b)=>{
  const score=u=>{const c=creatures[u.id];return (enemyDirectAbility.has(c.ability)?20:0)+(c.role==="tank"?15:0)+(c.ability===focus?8:0)+c.attack*.5};
  return score(b)-score(a)||a.uid-b.uid;
 });
 if(day>=4)for(let pass=0;pass<(day>=16?2:1);pass++)for(const u of carryOrder){
  const c=creatures[u.id],base=catalog.find(k=>k.family===c.family&&k.stage===1);
  if(!base||c.stage!==pass+1||c.stage>=3)continue;
  const need=mergeNeed(s,u.id)-1,cost=creaturePrice(base.id,s.mode)*need*(pass===0?1:mergeNeed(s,base.id));
  if(s.gold<cost)continue;s.gold-=cost;u.id++;u.spent+=cost;
 }
 s.team=[...chosen,...Array(Math.max(0,12-chosen.length)).fill(null)];refresh(s,true);
 // Same separate round-based upgrade budget as ordinary enemy teams.
 if(budget.attempts){s.gold+=budget.upgrades;for(let j=0;j<budget.attempts;j++){
  let options=s.shop.flatMap((o,i)=>o&&canBuy(s,i)&&(o.kind==="equip"||o.kind==="item"&&statKeys.includes(items[o.id][1]))?[{o,i}]:[]);
  let rank=({o})=>{const d=(o.kind==="equip"?equipment:items)[o.id],scope=itemScope(o.kind,o.id),matches=s.team.filter(u=>u&&applies(creatures[u.id],scope)).length;return matches===0?0:matches*(o.kind==="equip"?2:1)+(["attack","armor","defense","hp","teamattack","teamdefense","teamhp","burn","poison","heal","shield"].includes(d[1])?4:0)};
  options.sort((a,b)=>rank(b)-rank(a)||a.o.price-b.o.price||a.i-b.i);if(options.length&&rank(options[0])>0){const {o,i}=options[0];if(!grant(s,o.kind,o.id))break;s.gold-=o.price;s.shop[i]=null}else if(!reroll(s))break;
 }}
 let formation=enemyFormation(s.team,s.trainer,budget.formationEffort);
 for(let u of formation.filter(Boolean)){u.attack+=Math.min(300,Math.floor(day*.5));u.hp+=Math.min(800,day*2);
  if(day>4&&s.gold>=10&&r()<.65){let role=creatures[u.id].role,keys=role==="tank"?["armor","hp","shield","reflect","taunt","fortify"]:role==="healer"||role==="support"?["heal","cd","haste","ward","overcharge"]:["attack","crit","speed","burn","bleed","poison","multicast"];
   let pool=equipment.map((x,id)=>({x,id})).filter(({x,id})=>keys.includes(x[1])&&applies(creatures[u.id],itemScope("equip",id)));
   if(pool.length){u.equip=pool[Math.floor(r()*pool.length)].id;s.gold-=10;}
  }
 }
 const trained={team:formation,trainer:s.trainer,blessings:s.blessings};for(let round=0;round<Math.min(16,Math.floor((day-1)*.65));round++)applyGrowth(trained,growthPlan(trained,round%3!==0));
 return {team:formation,trainer:s.trainer,trainerLevel:s.trainerLevel,blessings:s.blessings,region,packIds:[...s.packIds],focus,
  name:["Ash","Rune","Vale","Nyx","Sol","Mire","Kite","Thorn","Echo","Onyx"][Math.floor(r()*10)]+" • "+doctrine.name+" AI",doctrine:doctrine.name}
}
// Qualification is separate from activation: only fired hooks become discoveries.
const synergies=[
["wildfire","Wildfire Circuit","Burn or spread + chain","Burn spreads a smaller burn to another foe."],
["toxichex","Toxic Hex","Poison + curse","Poison damage +35% against cursed targets."],
["bloodhunt","Blood Hunt","Assassin + drain","Critical hits heal for 22% of damage."],
["bulwark","Living Bulwark","Shield + heal","Healing grants a shield equal to 25% of healing."],
["thornwall","Thorn Wall","Reflect + tank","Front-column reflection +30%."],
["renewal","Evergreen Pact","Regeneration + heal","Regeneration +30%."],
["stormnet","Storm Net","Chain + slow or freeze","Chain attacks briefly slow targets."],
["quickcast","Quickcast Circuit","Haste + multicast","Ability cooldowns −12%."],
["gravepact","Grave Pact","Rally + revive","Rally grants 5 extra percentage points of ATK."],
["afterlife","Afterlife Choir","Revive + Necromancer","Revived allies return at 60% health."],
["ironline","Iron Line","Two front-column tanks","Front tanks gain 4 armor."],
["rearward","Rearward Sanctuary","Middle or rear healer behind a front tank","Protected healers gain 16 opening shield."],
["flank","Flanking Talons","Two rear-column assassins","Assassins deal +20% damage to rear-column targets."],
["furnace","Furnace Heart","Burn ability + burn gear","Burn stacks +30%."],
["venom","Venom Reservoir","Poison ability + poison gear","Poison stacks +30%."],
["sundering","Sundering Edge","Bleed gear + crit ability","Critical hits inflict bleed."],
["shockwave","Shockwave Relay","Shock gear + chain","Chain attacks apply 6 shock."],
["purity","Purity Covenant","Cleanse + heal","Healers heal 20% more."],
["rime","Rime Lock","Freeze + silence","Silence lasts one second longer."],
["mirror","Mirror Bastion","Shield + reflect or thorns gear","Reflecting allies gain 20 opening shield."],
["colossus","Colossus","Grow creature with HP gear","Equipped grow creature gains 8 opening attack."],
["laststand","Last Stand","Berserker + shield","Allies below half health gain 18% attack power."],
["dragon","Dragon's Rhythm","Dragon + haste","Dragon cooldowns −15%."],
["astral","Astral Echo","Cosmic + multicast or chain","Cosmic casts add an echo bolt."],
["machina","Machina","Timekeeper or Engineer + Metal with cooldown gear","Equipped Metal cooldowns −20%."],
["warden","Wardens' Oath","Guardian + regeneration or heal","All allies gain 10 extra opening shield."],
["hunter","Hunter's Mark","Curse + assassin","Assassins deal +20% damage to cursed foes."],
["dusk","Dusk Economy","Merchant + gold gear","Win for 4 extra gold."],
["common","Common Cause","Three active Common creatures","Common creatures gain 3 attack."],
["apex","Apex Convergence","Two stage-four creatures","Stage-four creatures gain 25 health."],
["sanctuary","Sanctuary Circle","Cleanse + shield","Shield users gain 12 opening shield."],
["growthguard","Growth Guard","Grow + shield","Grow creatures start with 20 shield."],
["rapidrelay","Rapid Relay","Haste + chain","Chain abilities recharge 10% faster."],
["escort","Escort Formation","Tank immediately ahead of a controller, healer or support","Protected ally gains 12 opening shield. Any element."]
].map(([id,name,requirement,description])=>({id,name,requirement,description}));
function synergyIds(o){let units=o.team.slice(0,6).map((u,slot)=>u&&creatures[u.id]?{...creatures[u.id],slot,equip:u.equip}:null),l=units.filter(Boolean),ab=(...a)=>l.some(c=>a.includes(c.ability)),role=x=>l.some(c=>c.role===x),gear=(...k)=>l.some(c=>k.some(key=>effectValue(o,c,key)>0)),el=x=>l.some(c=>c.element===x),t=effectiveTrainer(o);let c={
wildfire:ab("burn","spread")&&ab("chain"),toxichex:ab("poison")&&ab("curse"),bloodhunt:role("assassin")&&ab("drain"),bulwark:ab("shield")&&ab("heal"),thornwall:ab("reflect")&&role("tank"),renewal:ab("regen")&&ab("heal"),stormnet:ab("chain")&&ab("slow","freeze"),quickcast:ab("haste")&&ab("multicast"),gravepact:ab("rally")&&ab("revive"),afterlife:ab("revive")&&t===2,ironline:l.filter(c=>frontSlot(c.slot)&&c.role==="tank").length>=2,rearward:l.some(c=>depth(c.slot)>0&&c.role==="healer"&&units[lane(c.slot)]?.role==="tank"),flank:l.filter(c=>rearSlot(c.slot)&&c.role==="assassin").length>=2,furnace:ab("burn","spread")&&gear("burn"),venom:ab("poison")&&gear("poison"),sundering:ab("crit")&&gear("bleed"),shockwave:ab("chain")&&gear("shock"),purity:ab("cleanse")&&ab("heal"),rime:ab("freeze")&&ab("silence"),mirror:ab("shield")&&gear("thorns","reflect"),colossus:l.some(c=>c.ability==="grow"&&effectValue(o,c,"hp")>0),laststand:t===9&&ab("shield"),dragon:el("Dragon")&&ab("haste"),astral:el("Cosmic")&&ab("multicast","chain"),machina:(t===5||t===16)&&l.some(c=>c.element==="Metal"&&effectValue(o,c,"cd")>0),warden:t===8&&ab("regen","heal"),hunter:ab("curse")&&role("assassin"),dusk:t===0&&gear("gold"),common:l.filter(c=>c.rarity==="Common").length>=3,apex:l.filter(c=>c.stage===4).length>=2,sanctuary:ab("cleanse")&&ab("shield"),growthguard:ab("grow")&&ab("shield"),rapidrelay:ab("haste")&&ab("chain"),escort:l.some(c=>depth(c.slot)>0&&["controller","healer","support"].includes(c.role)&&units[c.slot-2]?.role==="tank")};return synergies.filter(x=>c[x.id]).map(x=>x.id)}
const bosses=[
["root","Thorncrown, the Ancient Root",26,11,"Rootbound Court","Root surge","Heals its weakest ally, grows thorns, and revives a fallen add once.",[27,33,30]],
["pyre","Vorrak, the Ash Tyrant",110,14,"Caldera Throne","Inferno","Ignites all opponents and resurrects once at 35% HP with 25% more ATK.",[0,3,9]],
["frost","Iskar, the Winter Maw",59,8,"Glacial Citadel","Whiteout","Freezes one enemy, shields itself and gains armor each pulse.",[54,60,57]],
["abyss","Nhal, the Drowned Oracle",17,13,"Sunken Sanctum","Abyssal curse","Poisons and curses two weak enemies; silences the highest-ATK foe.",[12,21,90]],
["clock","Arcturion, the Iron Engine",77,5,"Foundry Core","Overclock","Accelerates allies, fires a chain strike and accelerates its pulses.",[72,75,78]],
["star","Oryxis, the Star Devourer",119,18,"Astral Gate","Starfall","Damages all enemies; suppresses casting at half health, briefly becoming invulnerable.",[117,108,489]]
].map(([id,name,creature,trainer,title,mechanic,description,adds],region)=>({id,name,creature,trainer,title,mechanic,description,adds,region}));
function expeditionBossMode(s){return s.mode==="Classic"&&s.challenge==="guardian"?"Boss Rush":s.mode}
function bossFor(day,region,mode){return mode==="Boss Rush"?bosses[(region+Math.max(0,day-1))%6]:day%5===0&&mode!=="Sandbox"?bosses[region]:null}
const guardianCurveVersion="guardian-curve-v2";
function standardGuardian(seed,day,b){
  // The matching ordinary regional roster supplies identical day investments and
  // formation depth. Replace an existing front combatant rather than spawning an
  // unrelated weak fixed escort squad. Aggregate budget normalization is owned
  // by expeditionOpponent; this helper only adds a modest guardian HP bias.
  const ordinary=ai(seed,day,b.region,"Classic"),team=Array.from({length:6},(_,i)=>ordinary.team[i]?{...ordinary.team[i]}:null);
  const occupied=team.flatMap((u,i)=>u?[i]:[]),front=occupied.filter(frontSlot);
  const pool=front.length?front:occupied;
  const strength=i=>{const z=creatureStats(ordinary,team[i],i);return z.attack*4+z.maxHealth+z.armor*2};
  const slot=pool.sort((a,b)=>strength(b)-strength(a)||a-b)[0];
  const previous=team[slot],old=creatures[previous.id],family=creatures[b.creature].family;
  const stage=catalog.filter(c=>c.family===family&&c.stage<=3).sort((a,z)=>Math.abs(levelPowerRank(a)-levelPowerRank(old))-Math.abs(levelPowerRank(z)-levelPowerRank(old))||a.stage-z.stage)[0];
  const main={...previous,id:stage.id,attack:Math.max(0,Math.min(100000,previous.attack+old.attack-stage.attack)),
    defense:Math.max(0,Math.min(100000,previous.defense+old.defense-stage.defense)),
    hp:Math.max(0,Math.min(100000,Math.round((old.hp+previous.hp)*1.12)-stage.hp))};
  if(main.equip>=0&&!applies(stage,itemScope("equip",main.equip)))main.equip=-1;
  team[slot]=team[1];team[1]=main;
  return {...ordinary,team,focus:b.mechanic,name:b.name+" · Guardian",boss:b.id,region:b.region,bossCurveVersion:guardianCurveVersion};
}
function bossTeam(seed,day,region,mode){let b=bossFor(day,region,mode);if(!b)return null;if(mode==="Classic"||mode==="Expedition")return standardGuardian(seed,day,b);let s=start(seed,b.trainer,b.region),early=mode==="Boss Rush"&&day<4,c=creatures[b.creature],id=early?catalog.find(x=>x.family===c.family&&x.stage===1).id:b.creature;let main=unit(s,id);main.hp=Math.min(900,Math.round((early?15:55)+day*5));main.attack=Math.min(180,Math.floor(day*.6));main.defense=Math.min(65,Math.floor(day/5));let team=[null,main,null,null,null,null];for(let i=0;i<Math.min(3,Math.floor(day/3));i++){let a=unit(s,b.adds[i]);a.hp=Math.min(250,day*2);a.attack=Math.min(80,Math.floor(day/2));team[[0,2,4][i]]=a}return{team,trainer:b.trainer,focus:b.mechanic,name:b.name+" · Boss AI",boss:b.id,region:b.region}}
// Shared numeric ability rules, consumed by combat and the creature inspector.
// Core combat stats have one resolver and integer point values. Timing remains exact.
const whole=n=>Math.round(Number.isFinite(n)?n:0);
const statLabels={attack:"ATK",armor:"DEF",health:"HP",maxHealth:"HP",shield:"SHD",attackInterval:"ATK time",cooldown:"CD",strength:"STR",weakness:"WEAK",haste:"HASTE",slow:"SLOW",crit:"CRIT",dodge:"DODGE",speed:"SPD",heal:"HEAL",drain:"DRAIN",burn:"BURN",poison:"PSN",bleed:"BLD",regen:"REGEN",reflect:"REFL",thorns:"THORN",gold:"GOLD",fortify:"DEF"};
function openingStats(o,u,slot=-1,qualified=null,activate=null){let c=creatures[u.id],q=qualified||((slot>=0&&slot<6&&o.team)?synergyIds(o):[]),syn=id=>{if(!q.includes(id))return false;activate?.(id);return true},effect=k=>effectValue(o,u,k),active=slot>=0&&slot<6,front=active&&frontSlot(slot),attack=c.attack+(u.attack||0)+effect("attack"),armor=c.defense+(u.defense||0)+effect("armor")+(front?2:0),hp=c.hp+(u.hp||0)+effect("hp"),perks=trainerPerks(effectiveTrainer(o),trainerLevel(o)),shield=effect("shield")+perks.openingShield,cd=Math.max(.8,rawCooldown(c)*perks.cooldown*(effectiveTrainer(o)===5&&c.element==="Metal"?.7:1)*(c.ability==="rally"?perks.rallyCooldown:1)*(1-effect("cd"))*(1-Math.min(maxTempo,u.tempo||0)/100));
hp*=perks.health;if(effect("bloodPact"))hp*=.9;if(front)armor+=perks.frontDefense;
if(active){let mods=o.modifiers||[];if(front&&mods.includes("Vanguard"))shield+=hp*.2;if(mods.includes("Elite"))cd*=.85;if(mods.includes("Fortified"))armor+=10;if(mods.includes("Frenzied"))cd*=.85;if(front&&c.role==="tank"&&syn("ironline"))armor+=4;if(depth(slot)>0&&c.role==="healer"&&creatures[o.team[lane(slot)]?.id]?.role==="tank"&&syn("rearward"))shield+=16;if(effect("reflect")+effect("thorns")>0&&syn("mirror"))shield+=20;if(c.ability==="grow"&&effect("hp")>0&&syn("colossus"))attack+=8;if(syn("quickcast"))cd*=.88;if(c.element==="Dragon"&&syn("dragon"))cd*=.85;if(c.element==="Metal"&&effect("cd")&&syn("machina"))cd*=.8;if(syn("warden"))shield+=10;if(c.rarity==="Common"&&syn("common"))attack+=3;if(c.stage===4&&syn("apex"))hp+=25;if(c.ability==="shield"&&syn("sanctuary"))shield+=12;if(c.ability==="grow"&&syn("growthguard"))shield+=20;if(c.ability==="chain"&&syn("rapidrelay"))cd*=.9;if(depth(slot)>0&&["controller","healer","support"].includes(c.role)&&creatures[o.team[slot-2]?.id]?.role==="tank"&&syn("escort"))shield+=12}
const pace=!o.v&&o.enemyPace?.v===1?o.enemyPace.scale:1;
return {attack:whole(attack*pace),armor:whole(armor*pace),health:whole(hp*pace),shield:Math.min(whole(hp*pace),whole(shield*pace)),cd}}
function attackPower(x,t,has,laststand=false){let power=Math.min(100000,x.atk)*(1+(has(x,"strength",t)-has(x,"weakness",t))/100)*(x.health<x.max/2?trainerPerks(x.trainer,trainerLevel(x)).lowHPAttack:1)*((x.trainer===14&&x.element==="Dragon")||(x.trainer===18&&x.element==="Cosmic")?1.3:1);if(laststand&&x.health<x.max*.5)power*=1.18;return Math.max(0,whole(power))}
function normalAttackInterval(x,t,has){return Math.max(.4,1.6-(x.effect?.("speed")||0)-(x.drumSpeed||0)+has(x,"slow",t)*.1-has(x,"haste",t)*.1)}
function statSnapshot(x,t,has,laststand=false){return {attack:attackPower(x,t,has,laststand),armor:whole(x.armor+has(x,"armor",t)),health:whole(x.health),maxHealth:whole(x.max),shield:whole(x.shield),attackInterval:whole(normalAttackInterval(x,t,has)*1000),cooldown:whole(effectiveCooldown(x.cd,has(x,"overcharge",t))*1000)}}
function creatureStats(o,u,slot=-1){let c=creatures[u.id],b=openingStats(o,u,slot),effect=k=>effectValue(o,u,k),x={...c,trainer:effectiveTrainer(o),trainerLevel:trainerLevel(o),atk:b.attack,armor:b.armor,health:b.health,max:b.health,shield:b.shield,cd:b.cd,effect},has=(_,k)=>whole(effect(k==="armor"?"fortify":k==="strength"?"strength":k==="overcharge"?"overcharge":k==="haste"?"haste":"__none"));return statSnapshot(x,0,has)}
function preparationStats(o,u,slot){let s=creatureStats(o,u,slot);for(let k of ["crit","dodge","drain","heal","burn","poison","bleed","regen","reflect","thorns","gold","haste","slow","speed"])s[k]=whole(effectValue(o,u,k)*(k==="speed"?1000:["crit","dodge","drain"].includes(k)?100:1));return s}
function statChanges(before,after,keys=["attack","armor","maxHealth","shield","attackInterval","cooldown"]){return keys.map(k=>({key:k,delta:whole((after[k]??0)-(before[k]??0)),label:statLabels[k]||k})).filter(x=>x.delta!==0)}
// Player-facing time is expressed in seconds; retain millisecond precision internally.
function formatDuration(seconds){return String(whole(seconds*1000)/1000)+"s"}
// Every ability scales intrinsically with stage, even at the same attack power.
// Stage 1 behavior is retained; the shared resolver drives combat and descriptions.
// Same-ability potency grows with base rarity and level.
// Target count variants remain distinct but never penalize per-target magnitude.
// Finite sentinel beyond the 60-second battle horizon, safe in JSON replays.
const battleStatusEnd=61;
function statusRemaining(until,time=0){return until===battleStatusEnd?"Until battle ends":formatDuration(Math.max(0,until-time))}
// Rally is battle-only Strength: strongest base/invested ATK allies, non-stacking, never introduces a combatant.
function coreValues(c,power,trainer=-1,boost=0,level=1){
 const perks=trainerPerks(trainer,level),q=power*perks.ability*(1+boost),shadow=trainer===13?1.5:1,spell=perks.ability*(1+boost),rank=levelPowerRank(c),step=c.stage-1,accent=abilityAccent(c),point=Number(accent===2);
 const duration=(base,per=.3)=>Math.round((base+rank*per+step*.05+accent*.025)*100)/100,percent=(base,per=12)=>base+rank*per+step*2+accent*2;
 // Higher rarities inherit the minimum coverage of the preceding band, while
 // specialized area variants retain larger coverage within each band.
 const area=(base)=>{const bounds={spread:[rank>=6?5:rank>=5?4:base,rank>=6?6:rank>=5?5:rank>=4?4:base],shield:[rank>=6?3:rank>=5?2:base,rank>=6?6:rank>=5?3:rank>=4?2:base],slow:[rank>=6?3:rank>=5?2:base,rank>=5?3:rank>=4?2:base],poison:[rank>=6?3:rank>=5?2:base,rank>=5?3:rank>=4?2:base],reflect:[rank>=5?2:base,rank>=4?2:base],freeze:[rank>=5?2:base,rank>=4?2:base],silence:[rank>=5?2:base,rank>=4?2:base]}[c.ability];return bounds?Math.min(bounds[1],Math.max(bounds[0],base,c.castCount||0)):Math.max(base,c.castCount||0)};
 switch(c.ability){
 case"burn":return {amount:whole((8+4*rank+step+point)*spell),duration:battleStatusEnd,targets:1};
 case"spread":return {amount:whole((7+4*rank+step+point)*spell),duration:battleStatusEnd,targets:area(rank>=5?4:rank>=2?3:2)};
 case"poison":return {amount:whole((6+4*rank+step+point)*shadow*spell),duration:battleStatusEnd,targets:area(rank>=6?3:1)};
 case"curse":return {amount:whole((25+6*rank+step+accent)*shadow*spell),duration:battleStatusEnd};
 case"shield":return {amount:q*percent(150)/100+accent,targets:area(rank>=6?2:rank>=5?2:1)};
 case"heal":return {amount:q*percent(170)/100+accent,targets:area(rank>=5?2:1)};
 case"regen":return {amount:whole((7+4*rank+step+point)*spell),duration:battleStatusEnd};
 case"reflect":return {amount:whole((7+4*rank+step+point)*spell),duration:battleStatusEnd,targets:area(1)};
 case"haste":return {advance:Math.round((.7+.2*rank+.05*step+accent*.025)*100)/100,radius:rank>=3?2:1};
 case"freeze":return {amount:1,duration:duration(1.25,.2),targets:area(1)};
 case"slow":return {amount:Math.min(12,5+rank+Math.floor(step/2)),duration:battleStatusEnd,targets:area(1)};
 case"silence":return {amount:1,duration:duration(2.5,.3),targets:area(1)};
 case"cleanse":return {targets:Math.min(6,2+Math.floor((rank+1)/2))};
 case"chain":{const p=percent(85,9);return {amount:q*p/100+accent,targets:area(rank>=5?4:3),percent:p}}
 case"crit":{const p=percent(200,12);return {amount:q*p/100+accent,percent:p}}
 case"drain":return {amount:q*percent(140)/100+accent,fraction:(55+rank*5+step+accent*.5)/100};
 case"grow":return {amount:3+4*rank+step+point};
 case"revive":return {fraction:(40+rank*5+step+accent*.5)/100,synergyFraction:(55+rank*5+step+accent*.5)/100};
 case"rally":return {amount:Math.min(45,whole((12+3*rank+step+point)*spell)+perks.rallyBonus),targets:rank>=3?2:1};
 case"multicast":return {amount:q*percent(100)/100+accent,targets:2};
 case"train":return {amount:growthInfo(c).amount};
 case"shock":return {amount:whole((14+5*rank+step+accent)*spell),duration:battleStatusEnd,targets:area(3)};
 default:{const p=percent(240,12);return {amount:q*p/100+accent,percent:p}}
 }
}
function awakeningSpecialty(c){if(!c?.branch)return "";const descriptions={burn:["Concentrated Burn","Dual-target Burn"],regen:["Stronger Regen","Regen to two allies"],freeze:["Longer Freeze","Freeze more enemies"],shield:["Stronger shields","Shield more allies"],grow:["Greater battle ATK","Battle ATK and shield"],multicast:["Stronger bolts","Three bolts"]};return descriptions[c.ability]?.[c.branch==="sun"?0:1]||"Awakened ability"}
function abilityValues(c,power,trainer=-1,boost=0,permanentPower=0,level=1){
 const bonus=Math.min(maxPower,Math.max(0,permanentPower||0))/100;
 const v=coreValues(c,power,trainer,boost+bonus,level);
 // Intrinsic attack is already accounted for in base rarity and level; only actual investment amplifies statuses again.
 const invested=1+Math.min(3,Math.max(0,power-c.attack)*.025);
 if(["burn","spread","poison","regen","reflect","shock","curse"].includes(c.ability))v.amount=whole(Math.min(c.ability==="curse"?90:1000,v.amount*invested));
 if(c.ability==="slow")v.amount=Math.min(12,whole(v.amount*(1+Math.min(.75,(invested-1)+bonus))));
 if(["freeze","silence"].includes(c.ability))v.duration=Math.round(v.duration*(1+Math.min(.5,(invested-1)*.2+bonus*.25))*100)/100;
 if(c.ability==="haste")v.advance=Math.round(v.advance*(1+Math.min(.5,bonus*.25))*100)/100;
 if(c.ability==="revive"){v.fraction=Math.min(.95,v.fraction*(1+bonus*.2));v.synergyFraction=Math.min(.95,v.synergyFraction*(1+bonus*.2))}
 if(c.branch==="sun"){if(["burn","regen","shield","grow","multicast"].includes(c.ability))v.amount=["burn","regen"].includes(c.ability)?Math.min(1000,whole(v.amount*1.2)):v.amount*1.2;if(c.ability==="freeze")v.duration=Math.round(v.duration*1.2*100)/100}else if(c.branch==="moon"){if(c.ability==="burn")v.targets=2;if(c.ability==="regen")v.targets=2;if(c.ability==="freeze")v.targets=Math.min(6,v.targets+1);if(c.ability==="shield")v.targets=Math.min(6,v.targets+1);if(c.ability==="grow")v.shield=whole(power*.6);if(c.ability==="multicast")v.targets=3}
 return v;
}
// Read-only card targeting metadata, based on the actual growth and cast rules.
function supportTargetInfo(c,displayAbility=null){
  if(!c||displayAbility==="burst")return null;
  const growth=growthInfo(c);
  if(growth){
    const labels={self:"Self",ahead:"Ally directly in front (same lane)",near:"Orthogonally adjacent allies",element:"Adjacent allies; distant "+c.element+" allies receive half",strong:"Other ally with highest ATK",stronghp:"Other ally with highest HP"};
    return {kind:growth.target,label:labels[growth.target]};
  }
  switch(c.ability){
    case "grow":return {kind:"self",label:"Self — battle ATK"};
    case "drain":return {kind:"self",label:"Self — healing from damage"};
    case "reflect":return abilityValues(c,c.attack).targets>1?{kind:"frontline",label:"Frontline allies — thorns"}:{kind:"self",label:"Self — thorns"};
    case "haste":return {kind:"nearby",label:"Self and nearby allies (within "+abilityValues(c,c.attack).radius+" slots) — haste"};
    case "rally":return {kind:"strong",label:"Strongest other allies by ATK; self if alone"};
    case "heal":case "regen":return {kind:"weak",label:"Weakest allies by health percentage"};
    case "shield":return {kind:"weak",label:"Weakest eligible allies without a full shield"};
    case "cleanse":return {kind:"affected",label:"Allies with harmful statuses"};
    case "revive":return {kind:"fallen",label:"Fallen ally"};
    default:return null;
  }
}
// Compact ability readout: intrinsic cast output before target-specific and
// conditional synergy modifiers. Uses current effective attack, not base attack.
function skillTiming(c,stats){const growth=growthInfo(c);return growth?growth.trigger==="victory"?"On victory":"After battle":"Every "+formatCooldown(stats.cooldown/1000)}
function abilityPreview(o,u,power,slot=-1){
  let c=creatures[u.id];if(!c)return null;
  const summoned=u.displayAbility==="burst";
  if(summoned)c={...c,ability:"burst",castCount:undefined};
  o=o||{trainer:-1};const trainer=effectiveTrainer(o);
  const atk=power??u.displayAttack??creatureStats(o,u,slot).attack;
  const effect=k=>summoned?0:effectValue(o,u,k);
  const v=abilityValues(c,atk,trainer,effect("abilityAmp"),summoned?0:u.power,trainerLevel(o)),n=x=>String(whole(x));
  const heal=x=>n(x*trainerPerks(trainer,trainerLevel(o)).healing+effect("heal"));
  const a=n(v.amount??0),duration=formatDuration(v.duration??0);
  let short,value,detail,kind;
  switch(c.ability){
    case "burn":short="BRN";value=a;detail=a+" burn damage per second for "+duration;kind="dot";break;
    case "spread":short="SPR";value=a;detail=a+" burn damage per second per target, up to "+v.targets+" enemies for "+duration;kind="dot";break;
    case "poison":short="PSN";value=a;detail=a+" poison damage per second for "+duration;kind="poison";break;
    case "curse":short="CRS";value=a+"%";detail=a+"% increased damage taken for "+duration;kind="control";break;
    case "shield":short="SHD";value=a;detail="Up to "+a+" shield";kind="guard";break;
    case "heal":short="HEAL";value=heal(v.amount);detail="Up to "+value+" HP restored per cast";kind="heal";break;
    case "regen":short="REG";value=heal(v.amount);detail="Up to "+value+" HP restored per second for "+duration;kind="heal";break;
    case "reflect":short="RFL";value=a;detail=a+" retaliatory damage per incoming direct hit for "+duration;kind="guard";break;
    case "haste":short="HST";value=formatDuration(v.advance);kind="control";break;
    case "slow":short="SLW";value=formatDuration(v.amount*.1);detail="Attack interval increased by "+value+" for "+duration;kind="control";break;
    case "freeze":short="FRZ";value=duration;detail="Disables attacks and casts for "+duration;kind="control";break;
    case "silence":short="SIL";value=duration;detail="Disables casting for "+duration;kind="control";break;
    case "cleanse":short="CLN";value=String(v.targets);kind="heal";break;
    case "revive":short="REV";value=n(v.fraction*100)+"%";kind="heal";break;
    case "rally":short="RLY";value=a+"%";kind="guard";break;
    case "chain":short="CHN";value=a;detail=a+" raw damage per target, up to "+v.targets+" enemies";kind="damage";break;
    case "crit":short="CRT";value=a;detail=a+" raw critical damage";kind="damage";break;
    case "drain":short="DRN";value=a;kind="damage";break;
    case "grow":short="GRW";value=a;kind="damage";break;
    case "train":short=growthInfo(c).stat==="hp"?"VIT":growthInfo(c).stat==="tempo"?"CDR":growthInfo(c).stat==="power"?"PWR":growthLabels[growthInfo(c).stat];value="+"+a+(["power","tempo"].includes(growthInfo(c).stat)?"%":"");kind="guard";break;
    case "shock":short="SHK";value=a;kind="control";break;
    case "multicast":short="MUL";value=a;detail=a+" raw damage per bolt, "+v.targets+" bolts";kind="damage";break;
    default:short="BST";value=a;detail=a+" raw damage";kind="damage";break;
  }
  const timing=skillTiming(c,u.liveStats||creatureStats(o,u,slot));return {ability:c.ability,short,value,kind,timing,detail:describeCoreAbility(u.id,{...u,displayAttack:atk},o)};
}
function describeCoreAbility(id,u=null,owner=null){let c=creatures[id];if(!c)return "";if(u?.displayAbility==="burst")c={...c,ability:"burst",castCount:undefined};let o=owner||{trainer:-1},unit=u||{id,equip:-1},trainer=effectiveTrainer(o),power=u?.displayAttack??creatureStats(o,unit,o.team?.indexOf(unit)??-1).attack;let v=abilityValues(c,power,trainer,u?.displayAbility==="burst"?0:effectValue(o,unit,"abilityAmp"),u?.displayAbility==="burst"?0:unit.power,trainerLevel(o)),n=x=>String(whole(x)),amount=n(v.amount??0),duration=formatDuration(v.duration??0),heal=x=>n(x*trainerPerks(trainer,trainerLevel(o)).healing+effectValue(o,unit,"heal"));const enemies=(count=v.targets||1)=>count>1?"up to "+count+" enemies":"an enemy",weakest=(count=v.targets||1)=>count>1?"up to "+count+" weakest allies":"weakest ally";switch(c.ability){
case"burn":case"spread":return "Burn "+enemies()+" for "+amount+"/s this battle.";
case"poison":return "Poison "+enemies()+" for "+amount+"/s this battle.";
case"curse":return "Enemy takes "+amount+"% more damage this battle.";
case"shield":return "Give "+amount+" shield to "+weakest()+" without a full shield.";
case"heal":return "Heal "+weakest()+" for "+heal(v.amount)+" HP.";
case"regen":return "Give "+weakest()+" "+amount+" Regen this battle.";
case"reflect":return (v.targets>1?"Give "+amount+" thorns to up to "+v.targets+" frontline allies":"Gain "+amount+" thorns")+" this battle.";
case"haste":return "Advance own and nearby allies' casts by up to "+formatDuration(v.advance)+" (within "+v.radius+" slot"+(v.radius===1?"":"s")+").";
case"freeze":return "Freeze "+enemies()+" for "+duration+".";
case"slow":return "Slow "+enemies()+" by "+formatDuration(v.amount*.1)+"/attack this battle.";
case"silence":return "Silence "+enemies()+" for "+duration+".";
case"cleanse":return "Cleanse up to "+v.targets+" affected allies.";
case"chain":return "Deal "+amount+" damage each to "+enemies()+".";
case"crit":return "Deal "+amount+" critical damage to an enemy.";
case"drain":return "Deal "+amount+" damage and heal self for "+n(v.fraction*100)+"% dealt.";
case"grow":return "Gain +"+amount+" ATK"+(v.shield?" and "+v.shield+" shield":"")+" this battle.";
case"revive":return "Revive an ally once at "+n(v.fraction*100)+"% HP"+(effectiveTrainer(o)===2?" ("+n(v.synergyFraction*100)+"% with Afterlife)":"")+".";
case"rally":return "Give "+amount+"% ATK to "+(v.targets===1?"the strongest other ally":"up to "+v.targets+" strongest other allies")+" this battle (self if alone; no stacking).";
case"multicast":return "Fire "+v.targets+" bolts dealing "+amount+" damage each.";
case"train":return growthDescription(c);
case"shock":return "Apply "+amount+" Shock to "+enemies()+" until the next direct hit.";
default:return "Deal "+amount+" damage to an enemy.";}}

function describeAbility(id,u=null,owner=null){return describeCoreAbility(id,u,owner)}
const contributionKeys=Object.freeze(["damage","statusDamage","healing","hpLost","shieldAbsorbed","shieldGranted","revivals","reviveHP","buffs","controls","cleanses","castAdvanceMs","battleATK","trainAttack","trainDefense","trainHP","trainPower","trainTempo"]);
const blankContribution=()=>Object.fromEntries(contributionKeys.map(k=>[k,0]));
const stackedDamage=new Set(["burn","poison","bleed"]);
function battle(p,e,seed){let r=rng(seed),log=[],stats={},contributions={},largestHit=0,relicActivity={},relicProc=id=>{relicActivity[id]=(relicActivity[id]||0)+1},qualified=[synergyIds(p),synergyIds(e)],triggered=[new Set(),new Set()],boss=bosses.find(b=>b.id===e.boss),team=[p,e].map((o,side)=>Array.from({length:6},(_,slot)=>{let u=o.team[slot];if(!u)return null;let c=creatures[u.id],effect=k=>effectValue(o,u,k),base=openingStats(o,u,slot,qualified[side],id=>triggered[side].add(id)),max=base.health;let x={...c,trainingPower:u.power||0,buildRelic:id=>auraCount(o,"equip",id)>0,key:side+":"+slot,slot,side,trainer:effectiveTrainer(o),trainerLevel:trainerLevel(o),health:max,max,atk:base.attack,armor:base.armor,shield:base.shield,next:1+slot*.06,at:base.cd,cd:base.cd,effect,st:{},revived:false};for(let k of ["strength","fortify","taunt","stealth","invulnerability","multicast","overcharge","ward","lifesteal","regen","haste"]){let v=whole(effect(k));if(v)x.st[k==="fortify"?"armor":k]={v,end:openingDurations[k],source:x.key}}if(o.modifiers?.includes("Warded"))x.st.ward={v:1,end:8,source:x.key};x.at=effectiveCooldown(x.cd,x.st.overcharge?.v||0);x.chargeStart=0;stats[x.key]={name:c.name,damage:0,dotDamage:0,directDamage:0,heal:0,shield:0,casts:0,kills:0,crit:0,summons:0};contributions[x.key]=blankContribution();return x}));
const useSyn=(side,id)=>{if(!qualified[side].includes(id))return false;triggered[side].add(id);return true};
const metric=(key,k,n)=>{if(contributions[key]&&Number.isFinite(n)&&n>0)contributions[key][k]+=n};
let alive=side=>team[side].filter(x=>x&&x.health>0),has=(x,k,t)=>x.st[k]?.end>t?x.st[k].v:0;
// Apportion resolved, capped ticks by the contributing stack magnitudes. Preserve
// integral damage and do not assign an unknown source to the most recent caster.
function damageCredit(x,y,n,type,t){
 metric(y?.key,"hpLost",n);
 const status=stackedDamage.has(type)?y?.st[type]:null,shares=status?.shares,amount=whole(n);
 const add=(key,hit)=>{metric(key,"damage",hit);if(stackedDamage.has(type)||type==="doom")metric(key,"statusDamage",hit)};
 if(!shares){if(type!=="sudden")add(x?.key,amount);return}
 const values=Object.entries(shares).filter(([,weight])=>weight>0),total=values.reduce((sum,[,weight])=>sum+weight,0);
 if(total<=0)return;
 const parts=values.map(([key,weight])=>{const raw=amount*weight/total;return {key,base:Math.floor(raw),fraction:raw-Math.floor(raw)}});
 let remainder=amount-parts.reduce((sum,part)=>sum+part.base,0);parts.sort((a,b)=>b.fraction-a.fraction||a.key.localeCompare(b.key));
 for(const part of parts)add(part.key,part.base+(remainder-->0?1:0));
}
const rec=(t,x,y,n,type,extra={},creditKey=x?.key)=>{
 if(type==="heal")metric(creditKey,"healing",n);
 if(type==="shield")metric(creditKey,"shieldGranted",n);
 if(type==="guard bond")metric(x?.key,"shieldAbsorbed",n);
 if(type==="revive"){metric(creditKey,"revivals",1);metric(creditKey,"reviveHP",n)}
 if(type==="cleanse")metric(creditKey,"cleanses",1);
 if(type==="cast advance")metric(creditKey,"castAdvanceMs",whole((extra.seconds||0)*1000));
 if(log.length<2500)log.push({t,from:x?.key||null,to:y?.key||null,n:Math.round(n),type,hp:y?Math.round(y.health):null,...extra});
};
const hostile=new Set(["burn","poison","curse","freeze","slow","silence","bleed","shock","stun","blind","weakness","doom","vulnerability"]);
function status(x,y,k,v,d,t,spread=true,preserve=false,details={}){if(!y||y.health<=0)return;if(hostile.has(k)&&x?.side!==y.side&&has(y,"ward",t)){delete y.st.ward;rec(t,y,y,0,"ward",{clear:"ward"});return}if(x&&k==="burn"&&useSyn(x.side,"furnace"))v*=1.3;if(x&&k==="burn"&&spread&&d===battleStatusEnd&&x.buildRelic?.(51)&&["burn","spread"].includes(x.ability)){v*=1.2;if(x.side===0)relicProc(51)}if(x&&k==="poison"&&useSyn(x.side,"venom"))v*=1.3;if(x&&k==="silence"&&useSyn(x.side,"rime"))d+=1;let old=has(y,k,t),previous=y.st[k];if(k==="doom"&&old)return;let stacking=["burn","poison","bleed"].includes(k),permanent=d===battleStatusEnd||old>0&&y.st[k].end===battleStatusEnd,keep=preserve||permanent,end=permanent?battleStatusEnd:keep&&old?Math.max(t+d,y.st[k].end):t+d,amount=stacking?old+v:keep?Math.max(old,v):v,source=keep&&!stacking&&old>v?y.st[k].source:x?.key;y.st[k]={v:whole(Math.min(["burn","poison","bleed","regen","reflect","shock","doom","armor"].includes(k)?1000:90,amount)),end,source};
 if(stacking){const shares=old>0?{...(previous?.shares||{[previous?.source||"unattributed"]:old})}:{},key=x?.key||"unattributed",increase=Math.max(0,y.st[k].v-old);if(increase)shares[key]=(shares[key]||0)+increase;y.st[k].shares=shares}
 if(y.st[k].v>0&&(y.st[k].v>old||!old||end>(previous?.end??0))){
  if(x?.side===y.side&&!hostile.has(k))metric(x.key,"buffs",1);
  else if(x&&x.side!==y.side&&hostile.has(k)&&!stackedDamage.has(k)&&k!=="doom")metric(x.key,"controls",1);
 }
 rec(t,x,y,v,k,{statusUntil:end,stacks:y.st[k].v,...details});if(spread&&x&&k==="burn"&&qualified[x.side].includes("wildfire")){let z=alive(y.side).find(a=>a!==y);if(z&&useSyn(x.side,"wildfire"))status(x,z,k,v*.45,permanent?battleStatusEnd:Math.min(3,d),t,false)}}
function hit(x,y,n,t,type="hit",reflect=true){if(!y||y.health<=0)return false;let dot=["poison","burn","bleed","doom","sudden"].includes(type);if(type!=="sudden"&&has(y,"invulnerability",t)){rec(t,x,y,0,"immune");return false}if(!dot&&type!=="reflect"&&r()<Math.min(.7,y.effect("dodge")+has(y,"dodge",t)/100)){rec(t,x,y,0,"dodge");return false}if(x&&!dot&&type!=="reflect"&&x.effect("bloodPact"))n*=1.2;if(x&&type==="poison"&&x.buildRelic?.(41)&&has(y,"poison",t)>=30)n*=1.25;if(x&&type==="poison"&&x.buildRelic?.(52)&&has(y,"poison",t)>=20){n*=1.2;if(x.side===0)relicProc(52)}if(x&&!dot&&type!=="reflect"&&x.buildRelic?.(47)&&has(y,"freeze",t))n*=1.25;let extra=!dot?has(y,"shock",t):0;if(extra){delete y.st.shock;rec(t,x,y,0,"shock consumed",{clear:"shock"})}if(x&&type==="poison"&&has(y,"curse",t)&&useSyn(x.side,"toxichex"))n*=1.35;if(x&&!dot&&x.role==="assassin"&&has(y,"curse",t)&&useSyn(x.side,"hunter"))n*=1.2;if(x&&!dot&&x.role==="assassin"&&rearSlot(y.slot)&&useSyn(x.side,"flank"))n*=1.2;let d=Math.max(1,whole((n+extra)*(1+(has(y,"curse",t)+has(y,"vulnerability",t))/100)-(dot?0:(y.armor+has(y,"armor",t))*.5)));if(["burn","poison","bleed"].includes(type)&&y.st[type]?.end===battleStatusEnd)d=Math.min(d,Math.max(1,whole(y.max*.12)));let absorb=Math.min(y.shield,d);metric(y.key,"shieldAbsorbed",absorb);y.shield-=absorb;d=Math.min(y.health,d-absorb);if(!dot&&type!=="reflect"&&rearSlot(y.slot)&&y.buildRelic?.(44)){const guard=team[y.side][lane(y.slot)];if(guard?.health>0&&guard.role==="tank"&&guard.shield>0){const saved=Math.min(guard.shield,Math.floor(d*.25));guard.shield-=saved;d-=saved;if(saved)rec(t,guard,y,saved,"guard bond")}}y.health-=d;damageCredit(x,y,d,type,t);if(x?.side===0&&!dot)largestHit=Math.max(largestHit,d);if(x&&stats[x.key]){stats[x.key].damage+=d;if(dot)stats[x.key].dotDamage+=d;else stats[x.key].directDamage+=d;if(type==="crit")stats[x.key].crit++}rec(t,x,y,d,type);if(y.health>0&&y.health<=y.max*.2&&!y.secondWindUsed&&y.buildRelic?.(54)){y.secondWindUsed=true;if(y.side===0)relicProc(54);let restored=Math.min(y.max-y.health,whole(y.max*.25));y.health+=restored;stats[y.key].heal+=restored;rec(t,y,y,restored,"heal",{relic:54})}if(x&&type==="crit"&&d>0){if(x.health>0&&x.health<x.max&&useSyn(x.side,"bloodhunt"))heal(x,x,d*.22,t);if(y.health>0&&useSyn(x.side,"sundering"))status(x,y,"bleed",4,4,t)}if(x&&type==="chain"&&y.health>0){if(useSyn(x.side,"stormnet"))status(x,y,"slow",2,3,t);if(useSyn(x.side,"shockwave"))status(x,y,"shock",6,4,t)}if(y.health<=0&&boss?.id==="pyre"&&y.side===1&&y.slot===1&&!y.bossReborn){y.bossReborn=true;y.health=Math.max(1,whole(y.max*.35));y.atk=whole(y.atk*1.25);y.st={};rec(t,y,y,y.health,"revive",{clearAll:true});rec(t,y,y,0,"boss: Phoenix rebirth");return true}if(y.health<=0){if(x&&stats[x.key]){stats[x.key].kills++;}if(x&&x.effect("emberDeath")&&has(y,"burn",t)){let z=alive(y.side).sort((a,b)=>distance(a.slot,y.slot)-distance(b.slot,y.slot))[0];if(z)status(x,z,"burn",whole(has(y,"burn",t)*.75),y.st.burn?.end===battleStatusEnd?battleStatusEnd:5,t,false)}if(y.trainer===2)alive(y.side).forEach(a=>a.atk+=trainerPerks(2,trainerLevel(y)).knockoutAttack);for(const a of alive(y.side)){if(a.buildRelic?.(55)&&(a.drumSpeed||0)<.5){a.drumSpeed=Math.min(.5,(a.drumSpeed||0)+.1);if(a.side===0)relicProc(55)}if(a.ability==="rally"&&a.buildRelic?.(56))a.soulStacks=Math.min(3,(a.soulStacks||0)+1)}rec(t,x,y,0,"KO")}if(!dot&&x&&x.health>0&&has(x,"lifesteal",t))heal(x,x,d*has(x,"lifesteal",t)/100,t);let thorns=y.effect("reflect")+y.effect("thorns")+has(y,"reflect",t)+has(y,"thorns",t);if(reflect&&!dot&&x&&x.health>0&&thorns>0){if(frontSlot(y.slot)&&useSyn(y.side,"thornwall"))thorns*=1.3;if(y.st.reflect?.end===battleStatusEnd)thorns=Math.min(thorns,Math.max(1,whole(x.max*.15)));hit(y,x,thorns,t,"reflect",false)}return true}
function heal(x,y,n,t,creditKey=x?.key){if(!y||y.health<=0)return;let factor=trainerPerks(x.trainer,trainerLevel(x)).healing;if(x.role==="healer"&&y.health<y.max&&useSyn(x.side,"purity"))factor*=1.2;let v=Math.max(0,Math.min(y.max-y.health,whole(n*factor+x.effect("heal"))));y.health+=v;stats[x.key].heal+=v;rec(t,x,y,v,"heal",{},creditKey);if(v>0&&y.shield<y.max&&useSyn(x.side,"bulwark")){let n=Math.min(y.max-y.shield,whole(v*.25));y.shield+=n;stats[x.key].shield+=n;rec(t,x,y,n,"shield",{},creditKey)}}
function target(x,t=0){let l=alive(1-x.side),visible=l.filter(z=>!has(z,"stealth",t));if(visible.length)l=visible;let taunter=l.find(z=>has(z,"taunt",t));if(taunter)return taunter;return l.sort((a,b)=>(x.role==="assassin"?depth(b.slot)-depth(a.slot):depth(a.slot)-depth(b.slot))||Number(lane(a.slot)!==lane(x.slot))-Number(lane(b.slot)!==lane(x.slot))||a.health-b.health||a.slot-b.slot)[0]}
if(boss&&team[1][1])stats["1:1"].name=boss.name;
const snapshot=(x,t)=>statSnapshot(x,t,has,qualified[x.side].includes("laststand"));const initial=Object.fromEntries(team.flat().filter(Boolean).map(x=>{let v=snapshot(x,0);return [x.key,{...v,hp:v.maxHealth}]})),lastStats=Object.fromEntries(team.flat().filter(Boolean).map(x=>[x.key,snapshot(x,0)])),peakAttack=Object.fromEntries(Object.entries(initial).map(([key,st])=>[key,st.attack]));
for(let x of team.flat().filter(Boolean))for(let [k,v] of Object.entries(x.st))rec(0,x,x,v.v,k,{statusUntil:v.end,stacks:v.v});
// Cooldown schedules are independent of the capped combat log; exact engine deadlines, not inferred animations.
let charges={};function recordCharge(x,t){if(x.ability==="train")return;let list=charges[x.key]??=[],last=list.at(-1),entry={t,start:x.chargeStart,ready:x.at};if(!last||last.start!==entry.start||last.ready!==entry.ready)list.push(entry)}for(let x of team.flat().filter(Boolean))recordCharge(x,0);
let phase2=false,bossRevival=false,bossPulse=0;
const enhancedBoss=!!boss&&e.bossCurveVersion===guardianCurveVersion,bossTelegraphs=[];
let nextBossPulse=5,pulseWarning=null,eclipseWarning=null,bossArmorGained=0;
const guardianTargets=(mechanic,x)=>{
  const foes=alive(0).sort((a,b)=>a.health/a.max-b.health/b.max||a.slot-b.slot);
  const weak=alive(1).sort((a,b)=>a.health/a.max-b.health/b.max||a.slot-b.slot)[0];
  const carry=[...foes].sort((a,b)=>b.atk-a.atk||a.slot-b.slot)[0];
  const fallen=team[1].find(z=>z&&z!==x&&z.health<=0&&!z.revived);
  const plan=(targets,counter,description,extra={})=>({targets:targets.filter(Boolean).map(z=>z.key),counter,description,...extra});
  if(mechanic==="Eclipse")return plan(foes,"Ward or cleanse","All allies · Silence");
  switch(boss.id){
    case"root":return plan([weak,fallen],"Finish the marked ally","Marked ally · Heal / revive",{reviveTarget:fallen?.key||null});
    case"pyre":return plan(foes,"Shield or cleanse","All allies · Burn");
    case"frost":return plan([foes[0],x],"Break the guardian shield","Marked foe · Freeze / armor");
    case"abyss":return plan([...new Set([...foes.slice(0,2),carry])],"Ward or cleanse","Weak allies / carry",{poisonTargets:foes.slice(0,2).map(z=>z.key),silenceTarget:carry?.key||null});
    case"clock":return plan(foes.slice(0,3),"Slow the enemy","Marked foes · Chain");
    case"star":return plan(foes,"Shield or sustain","All allies · Starfall");
    default:return plan([],"Prepare defenses","Signature attack");
  }
};
const warn=(mechanic,start,impact,x)=>{const event={mechanic,start,impact,...guardianTargets(mechanic,x)};bossTelegraphs.push(event);return event};
const marked=key=>team.flat().find(z=>z?.key===key);
const locked=warning=>(warning?.targets||[]).map(marked).filter(z=>z&&z.health>0);
const guardianControlled=(x,t)=>!!(has(x,"freeze",t)||has(x,"stun",t)||has(x,"silence",t));
const cancelWarning=(warning,t)=>{if(warning&&!warning.resolved&&warning.cancelledAt===undefined)warning.cancelledAt=t};
let duration=0;for(let tick=1;tick<=240;tick++){let t=tick/4;duration=t;const hasteQueue=[];if(!alive(0).length||!alive(1).length)break;for(const x of team.flat().filter(z=>z&&z.health>0)){if(x.st.doom&&x.st.doom.end<=t){let d=x.st.doom,src=team.flat().find(z=>z?.key===d.source);delete x.st.doom;rec(t,src,x,0,"doom expired",{clear:"doom"});hit(src,x,d.v,t,"doom",false)}}if(boss){
  const x=team[1][1];
  if(x?.health>0){
    if(boss.id==="star"&&!phase2&&(x.health<=x.max*.5||enhancedBoss&&eclipseWarning)){
      if(enhancedBoss){
        eclipseWarning??=warn("Eclipse",t,t+1.5,x);
        if(t>=eclipseWarning.impact){phase2=true;eclipseWarning.resolved=true;const countered=guardianControlled(x,t),length=countered?1.5:2;if(countered)eclipseWarning.countered=true;status(x,x,"invulnerability",1,length,t);locked(eclipseWarning).forEach(y=>status(x,y,"silence",1,length,t));rec(t,x,x,0,"boss: Eclipse",{countered})}
      }else{phase2=true;status(x,x,"invulnerability",1,2,t);alive(0).forEach(y=>status(x,y,"silence",1,2,t));rec(t,x,x,0,"boss: Eclipse")}
    }
    if(enhancedBoss&&t>=nextBossPulse-1.5&&!pulseWarning)pulseWarning=warn(boss.mechanic,t,nextBossPulse,x);
    const pulseDue=enhancedBoss?t>=nextBossPulse:tick%(boss.id==="clock"&&bossPulse>=2?12:e.modifiers?.includes("Empowered")?12:20)===0;
    if(pulseDue){
      bossPulse++;
      const warning=pulseWarning,countered=enhancedBoss&&guardianControlled(x,t),strength=countered?.75:1;
      if(enhancedBoss){if(warning){warning.resolved=true;if(countered)warning.countered=true}pulseWarning=null;nextBossPulse=t+(boss.id==="clock"&&bossPulse>=2?4:5)}
      const foes=enhancedBoss?locked(warning).filter(y=>y.side===0):alive(0).sort((a,b)=>a.health/a.max-b.health/b.max),weak=enhancedBoss?marked(warning?.targets[0]):alive(1).sort((a,b)=>a.health/a.max-b.health/b.max)[0];
      const boundedDot=(y,limit)=>Math.min(limit,Math.max(1,whole(y.max*.02)),Math.max(4,whole(x.atk*.10)));
      rec(t,x,x,0,"boss: "+boss.mechanic,enhancedBoss?{countered,targets:warning?.targets||[]}:{});
      switch(boss.id){
      case"root":if(weak?.health>0)heal(x,weak,enhancedBoss?Math.min(weak.max*.10,x.atk*.6)*strength:x.atk*.6,t);status(x,x,"reflect",enhancedBoss?Math.min(10,Math.max(5,whole(x.atk*.06)))*strength:5,4,t);if(!bossRevival){const fallen=enhancedBoss?marked(warning?.reviveTarget):team[1].find(z=>z&&z!==x&&z.health<=0&&!z.revived);if(fallen&&fallen.health<=0&&!fallen.revived){bossRevival=true;fallen.revived=true;fallen.health=whole(fallen.max*(enhancedBoss?.30:.4));fallen.st={};rec(t,x,fallen,fallen.health,"revive",{clearAll:true})}}break;
      case"pyre":foes.forEach(y=>status(x,y,"burn",enhancedBoss?Math.max(1,whole(boundedDot(y,18)*strength*(y.shield>0?.75:1))):4,4,t));break;
      case"frost":status(x,foes[0],"freeze",1,1.5*strength,t);{let before=x.shield;x.shield=Math.min(x.max,x.shield+(enhancedBoss?Math.max(1,whole(Math.min(x.max*.08,x.atk*.3)*strength)):14));rec(t,x,x,x.shield-before,"shield");const armor=enhancedBoss?((bossPulse===1||before>0)?Math.min(3,12-bossArmorGained):0):3;x.armor+=armor;bossArmorGained+=armor}break;
      case"abyss":(enhancedBoss?(warning?.poisonTargets||[]).map(marked).filter(y=>y?.health>0):foes.slice(0,2)).forEach(y=>{status(x,y,"poison",enhancedBoss?Math.max(1,whole(boundedDot(y,14)*strength)):4,5,t);status(x,y,"curse",15*strength,4,t)});status(x,enhancedBoss?marked(warning?.silenceTarget):[...foes].sort((a,b)=>b.atk-a.atk)[0],"silence",1,1.5*strength,t);break;
      case"clock":alive(1).forEach(y=>{if(enhancedBoss&&(has(y,"slow",t)||has(y,"freeze",t)||has(y,"stun",t)))return;status(x,y,"haste",3,4,t);if(enhancedBoss){if(y.at>t)y.at=Math.max(t,y.at-.5*strength);recordCharge(y,t)}else y.at=Math.max(t+.25,y.at-.5)});foes.slice(0,3).forEach(y=>hit(x,y,enhancedBoss?Math.min(x.atk*.4,y.max*.08)*strength:x.atk*.4,t,"chain"));break;
      case"star":foes.forEach(y=>hit(x,y,enhancedBoss?Math.min(x.atk*.4,y.max*.07)*strength:x.atk*.4,t,"starfall"));break
      }
    }
  }else if(enhancedBoss){cancelWarning(pulseWarning,t);cancelWarning(eclipseWarning,t)}
}
if(e.modifiers?.includes("Relentless")&&tick%40===0)for(let x of alive(1))status(x,x,"strength",20,5,t);let order=tick%2?[0,1]:[1,0];for(let side of order)for(let x of [...alive(side)]){if(x.health<=0)continue;if(tick%4===0){for(let k of ["burn","poison","bleed"])if(has(x,k,t)){let src=team.flat().find(z=>z?.key===x.st[k].source);hit(src,x,has(x,k,t),t,k,false)}if(has(x,"regen",t))heal(x,x,x.st.regen.end===battleStatusEnd?Math.min(has(x,"regen",t),Math.max(1,whole(x.max*.08)))*(x.health<x.max&&useSyn(x.side,"renewal")?1.3:1):has(x,"regen",t)*(x.health<x.max&&useSyn(x.side,"renewal")?1.3:1),t,x.st.regen.source||x.key);if(t>35)hit(null,x,(t-35)*2,t,"sudden",false)}if(x.health<=0||has(x,"freeze",t)||has(x,"stun",t))continue;let y=target(x,t);if(!y)continue;let power=attackPower(x,t,has,x.health<x.max*.5&&useSyn(side,"laststand"));if(t>=x.next){let crit=r()<(.08+x.effect("crit"));if(r()<has(x,"blind",t)/100)rec(t,x,y,0,"miss");else if(hit(x,y,power*(crit?1.75:1),t,crit?"crit":"hit")){for(let [k,d] of Object.entries({burn:4,poison:5,bleed:5,shock:4,stun:1,blind:4,weakness:4,doom:4,freeze:1,silence:2,slow:4,curse:4,vulnerability:4})){let v=x.effect(k);if(v)status(x,y,k,v,d,t)}if(x.effect("drain"))heal(x,x,power*x.effect("drain"),t);}x.next=t+normalAttackInterval(x,t,has)}if(x.ability==="train"||x.health<=0||t<x.at||has(x,"silence",t))continue;x.chargeStart=t;x.at=t+effectiveCooldown(x.cd,has(x,"overcharge",t));recordCharge(x,t);stats[x.key].casts++;let allies=alive(side),weak=allies.sort((a,b)=>a.health/a.max-b.health/b.max)[0],foes=alive(1-side),q=power*trainerPerks(x.trainer,trainerLevel(x)).ability;y=target(x,t);rec(t,x,y,0,"cast");if(has(x,"multicast",t))hit(x,y,q*.65,t,"echo");if(x.element==="Cosmic"&&y?.health>0&&useSyn(side,"astral"))hit(x,y,q*.45,t,"echo");let v=abilityValues(x,power,x.trainer,x.effect("abilityAmp"),x.trainingPower,trainerLevel(x)),multiple=[y,...foes.filter(z=>z!==y)].filter(Boolean).slice(0,v.targets||1),weakest=allies.slice(0,v.targets||1);switch(x.ability){
case"burn":multiple.forEach(z=>status(x,z,"burn",v.amount,v.duration,t));break;case"spread":foes.slice(0,v.targets).forEach(z=>status(x,z,"burn",v.amount,v.duration,t));break;case"poison":multiple.forEach(z=>status(x,z,"poison",v.amount,v.duration,t));break;case"curse":status(x,y,"curse",v.amount,v.duration,t);break;case"shield":for(const z of allies.filter(z=>z.shield<z.max).slice(0,v.targets||1)){let n=Math.min(z.max-z.shield,whole(v.amount));z.shield+=n;stats[x.key].shield+=n;rec(t,x,z,n,"shield")}break;case"heal":weakest.forEach(z=>heal(x,z,v.amount,t));break;case"regen":(v.targets>1?weakest:[weak]).forEach(z=>status(x,z,"regen",v.amount,v.duration,t));break;case"reflect":(v.targets>1?allies.filter(z=>frontSlot(z.slot)).slice(0,v.targets):[x]).forEach(z=>status(x,z,"reflect",v.amount,v.duration,t));break;case"haste":for(const z of allies)if(z.ability!=="train"&&distance(z.slot,x.slot)<=v.radius)hasteQueue.push({source:x,target:z,amount:v.advance});break;case"freeze":multiple.forEach(z=>status(x,z,"freeze",v.amount,v.duration,t));break;case"slow":multiple.forEach(z=>status(x,z,"slow",v.amount,v.duration,t));break;case"silence":multiple.forEach(z=>status(x,z,"silence",v.amount,v.duration,t));break;case"shock":multiple.forEach(z=>status(x,z,"shock",v.amount,v.duration,t));break;case"cleanse":allies.filter(z=>[...hostile].some(k=>has(z,k,t))).slice(0,v.targets).forEach(z=>{for(let k of hostile)if(z.st[k]){const active=has(z,k,t)>0;delete z.st[k];rec(t,x,z,0,"cleanse",{clear:k},active?x.key:null)}});break;case"chain":foes.slice(0,v.targets).forEach(z=>hit(x,z,v.amount,t,"chain"));break;case"crit":hit(x,y,v.amount,t,"crit");break;case"drain":{if(y){let before=y.health;hit(x,y,v.amount,t);if(x.health>0&&before>y.health)heal(x,x,(before-y.health)*v.fraction,t)}break}case"grow":x.atk+=v.amount;metric(x.key,"battleATK",v.amount);if(v.shield){const n=Math.min(x.max-x.shield,v.shield);x.shield+=n;stats[x.key].shield+=n;rec(t,x,x,n,"shield")}break;case"revive":{let z=team[side].find(z=>z&&z.health<=0&&!z.revived);if(z){z.revived=true;z.health=whole(z.max*(useSyn(side,"afterlife")?v.synergyFraction:v.fraction));z.st={};rec(t,x,z,z.health,"revive",{clearAll:true})}break}case"rally":{const other=alive(side).filter(z=>z!==x).sort((a,b)=>b.atk-a.atk||a.slot-b.slot),targets=(other.length?other:[x]).slice(0,v.targets),souls=3*(x.soulStacks||0),bonus=(x.element==="Metal"&&x.buildRelic?.(27)?4:0)+(useSyn(side,"gravepact")?5:0),amount=Math.min(55,v.amount+bonus+souls);for(const z of targets){const old=has(z,"strength",t);if(old>=amount)continue;status(x,z,"strength",amount,battleStatusEnd,t,false,false,{ability:"rally"});if(souls>0&&x.side===0&&x.buildRelic?.(56))relicProc(56)}break}case"multicast":for(let bolt=0;bolt<v.targets;bolt++)hit(x,target(x,t),v.amount,t,"bolt");break;default:hit(x,y,v.amount,t,"burst")}

}
// Resolve haste after every unit has had its turn this tick. Never postpone an overdue cast.
for(const {source,target:z,amount} of hasteQueue){if(z.health<=0||z.at<=t)continue;const before=z.at;z.at=Math.max(t,before-amount);const seconds=Math.round((before-z.at)*1000)/1000;if(seconds>0)rec(t,source,z,seconds,"cast advance",{seconds,requested:amount,readyBefore:before,readyAfter:z.at})}
for(let x of team.flat().filter(Boolean)){recordCharge(x,t);let now=snapshot(x,t),old=lastStats[x.key];if(old){let changes=statChanges(old,now);if(changes.length)rec(t,x,x,0,"stat",{stats:now,changes})}lastStats[x.key]=now;peakAttack[x.key]=Math.max(peakAttack[x.key]||0,now.attack)}
}
let hp=team.map((_,i)=>Math.round(alive(i).reduce((n,x)=>n+x.health,0)));let win=hp[0]>hp[1];if(win&&useSyn(0,"dusk"))rec(duration,null,null,4,"synergy: Dusk Economy");const final=Object.fromEntries(team.flat().filter(Boolean).map(x=>[x.key,{stats:snapshot(x,duration),statuses:Object.fromEntries(Object.entries(x.st).filter(([,v])=>v.end>duration).map(([key,v])=>[key,{until:v.end,stacks:v.v}]))}]));if(enhancedBoss)for(const warning of bossTelegraphs)cancelWarning(warning,duration);return{win,hp,duration,log,stats,contributionVersion:1,contributions,largestHit,peakAttack,relicActivity,initial,final,charges,growth:growthPlan(p,win),synergies:triggered.map(x=>[...x]),qualified,boss:boss?.id||null,...(enhancedBoss?{bossTelegraphs}:{})}}
// Opt-in Gauntlet only: guardian escorts arrive sooner, evolve, and scale by day, never region.
function enhanceGauntlet(enemy,s){if(s.mode!=="Classic"||s.challenge!=="guardian"||!enemy.boss)return enemy;const boss=bosses.find(b=>b.id===enemy.boss),team=enemy.team.map(u=>u?{...u}:null),day=s.day,percent=Math.min(280,100+Math.max(0,day-1)*3);for(let i=0;i<Math.min(3,Math.floor((day+1)/2));i++){const slot=[0,2,4][i];if(!team[slot])team[slot]={id:boss.adds[i],attack:Math.floor(day/2),defense:0,hp:day*2,equip:-1,spent:0};if(day>=5&&creatures[team[slot].id].stage<2)team[slot].id++;if(day>=9&&creatures[team[slot].id].stage<3)team[slot].id++}const scaled=scaleOpponent({...enemy,team},s.region,percent);return {...scaled,gauntletScale:percent}}
function fight(s){if(s.phase!=="prep"||!s.team.slice(0,6).some(Boolean))return null;const raw=bossTeam(s.seed+":enemy:"+s.day,s.day,s.region,expeditionBossMode(s))||ai(s.seed+":enemy:"+s.day,s.day,s.region,s.mode);let base=expeditionOpponent(raw,s);let enemy=scaleOpponent(enhanceEndless(base,s),s.region,endlessDifficulty(s));enemy.expeditionPressure=expeditionPressure(s);let result=battle(s,enemy,s.seed+":battle:"+s.day);s.pending={enemy,result};s.phase="result";return s.pending}
// Apply the recorded, bounded awards without retroactive catalog changes.
function recordedGrowth(s,result){
  const used=new Map(),out=[];
  if(!Array.isArray(result.growth))return out;
  for(const g of result.growth){
    if(!g||!Object.hasOwn(growthCaps,g.stat)||!Number.isInteger(g.source)||g.source<0||g.source>=6||!Number.isInteger(g.target)||g.target<0||g.target>=6||!Number.isSafeInteger(g.amount)||g.amount<=0)continue;
    const source=s.team[g.source],target=s.team[g.target];if(!source||!target||source.id!==g.sourceId||target.id!==g.targetId)continue;
    const key=g.target+":"+g.stat,already=used.get(key)||0,amount=Math.max(0,Math.min(g.amount,growthCaps[g.stat]-already,growthLimit(g.stat)-(target[g.stat]||0)-already));
    if(!amount)continue;used.set(key,already+amount);out.push({source:g.source,target:g.target,sourceId:source.id,targetId:target.id,stat:g.stat,amount,sourceName:creatures[source.id].name,targetName:creatures[target.id].name});
  }
  return out;
}
function guardianRewardChoices(s){if(s.phase!=="guardianReward"||!s.history.at(-1)?.win||!bosses.some(b=>b.id===s.history.at(-1).boss))return [];const draw=rng(s.seed+":guardian-reward:"+s.day+":"+s.history.at(-1).boss),pool=eligibleRelicPool(s),result=[];while(pool.length&&result.length<3)result.push(pool.splice(Math.floor(draw()*pool.length),1)[0]);return result}
function validGuardianReward(s){return s.phase!=="guardianReward"||s.history?.at(-1)?.day===s.day&&s.lives>0&&s.history.at(-1).win===true&&bosses.some(b=>b.id===s.history.at(-1).boss)}
function resolveEmptyGuardianReward(s){if(s.phase!=="guardianReward"||guardianRewardChoices(s).length||!validGuardianReward(s))return false;s.gold=Math.min(999999,s.gold+6);return advanceAfterBattle(s)}
function chooseGuardianReward(s,id){if(!Number.isInteger(id)||!guardianRewardChoices(s).includes(id)||!grant(s,"equip",id))return false;s.history.at(-1).guardianRelic=id;advanceAfterBattle(s);return true}
function advanceAfterBattle(s){if(!s.lives){s.phase=s.second?"defeat":"chance";return true}if(s.wins>=winTarget(s)&&!["Endless","Sandbox"].includes(s.mode)){s.phase="victory";return true}if(s.history.at(-1)?.win&&s.mode==="Classic"&&s.winTarget===20&&[5,10,15].includes(s.wins)&&s.milestoneBlessings.length===s.wins/5-1){s.phase="milestone";return true}next(s);return true}
function guardianSigil(s,boss){if(!bosses.some(b=>b.id===boss)||s.mode==="Sandbox")return null;const wins=s.history.filter(h=>h.win&&h.boss===boss).length;return (wins+1)%4===0||rng(s.seed+":guardian-sigil:"+s.day+":"+boss)()<.25?boss:null}
function battleUnitContributions(s,b,growth=b.growth||[]){const units=s.team.slice(0,6).flatMap((u,i)=>{const st=b.stats?.["0:"+i];if(!u||!st)return [];const contributors=[st,...Object.values(b.stats).filter(m=>m.summonerKey==="0:"+i)],total=k=>contributors.reduce((n,m)=>n+(Number.isFinite(m[k])?m[k]:0),0);return [{uid:u.uid??null,slot:i,id:u.id,damage:total("damage"),heal:total("heal"),shield:total("shield"),kills:total("kills"),peakAttack:b.peakAttack?.["0:"+i]??b.initial?.["0:"+i]?.attack??0,...(b.contributionVersion===1&&b.contributions?.["0:"+i]?{contribution:{...b.contributions["0:"+i]}}:{})}]});
 for(const g of growth){const source=units.find(u=>u.slot===g.source&&u.id===g.sourceId);const key=({attack:"trainAttack",defense:"trainDefense",hp:"trainHP",power:"trainPower",tempo:"trainTempo"})[g.stat];if(source?.contribution&&key&&Number.isFinite(g.amount)&&g.amount>0)source.contribution[key]+=g.amount}
 return units}
function battleDiscoverySummary(s,b,growth){const units=battleUnitContributions(s,b,growth);return {units,largestHit:b.largestHit??Math.max(0,...(b.log||[]).filter(e=>e.from?.startsWith("0:")&&["hit","crit","burst","bolt","chain","echo","starfall","reflect"].includes(e.type)&&!e.statusUntil).map(e=>e.n||0)),relicActivity:{...(b.relicActivity||{}),...(auraCount(s,"equip",53)&&Array.isArray(b.growth)&&b.growth.length?{53:b.growth.length}:{})}}}
function settle(s){if(s.phase!=="result"||!s.pending)return false;syncEconomy(s);let b=s.pending.result;const growth=recordedGrowth(s,b);applyGrowth(s,growth);if(b.win){s.wins++;if(b.boss)s.gold=Math.min(999999,s.gold+10);if(b.synergies?.[0]?.includes("dusk"))s.gold=Math.min(999999,s.gold+4)}else s.lives=Math.max(0,s.lives-(s.day<3?1:s.day<5?2:3));const sigil=b.win&&b.boss?guardianSigil(s,b.boss):null;s.history.push({day:s.day,win:b.win,...(sigil?{guardianSigil:sigil}:{}),...(b.stats?{battleSummary:battleDiscoverySummary(s,b,growth)}:{}),hp:b.hp,duration:b.duration,focus:s.pending.enemy.focus,boss:b.boss||null,synergies:b.synergies?.[0]||[],growth,...(s.xpCursor!==undefined?{elements:[...new Set(s.team.slice(0,6).filter(Boolean).map(u=>creatures[u.id].element))],summon:(b.log||[]).some(x=>x.type==="summon"&&x.from?.startsWith("0:")),rally:(b.log||[]).some(x=>x.ability==="rally"&&x.from?.startsWith("0:")),revive:(b.log||[]).some(x=>x.type==="revive"&&x.from?.startsWith("0:")),maxAttack:Math.max(0,...s.team.filter(Boolean).map(u=>u.attack||0))}:{})});delete s.pending;if(b.win&&bosses.some(x=>x.id===b.boss)){s.phase="guardianReward";if(guardianRewardChoices(s).length)return true;s.gold=Math.min(999999,s.gold+6)}return advanceAfterBattle(s)}
function next(s){syncEconomy(s);let income=incomeBreakdown(s,!!s.history.at(-1)?.win,s.trainer===4?2*Math.floor(rand(s)*7):0);s.gold=Math.min(999999,s.gold+income.total);s.day++;syncEconomy(s);s.free=effectiveTrainer(s)===12||effectiveTrainer(s)===0&&s.mode!=="Draft"?1:0;s.draft=0;s.phase="prep";if(!s.frozen)refresh(s);else reconcileShop(s);s.frozen=false}
const encounters=[
["Traveling merchant","A caravan opens its velvet-lined cases.",[["Take a purse (+7 gold)","gold",7],["Buy a random relic (4 gold)","buygear",4],["Trade vitality for a relic (1 life)","riskgear",1]]],
["Rootbound oracle","Ancient roots whisper a blessing.",[["Strengthen active allies (+2 attack)","teamattack",2],["Fortify active allies (+3 defense)","teamdefense",3],["Hatch a rare recruit","item",19]]],
["Frost shrine","A frozen shrine holds a single warm ember.",[["Restore one life","life",1],["Give the team +12 HP","teamhp",12],["Take a refresh ticket","item",5]]],
["Rift bargain","The rift asks for a tribute.",[["Take +5 gold","gold",5],["Gamble 3 gold for 0–12","gamble",3],["Accept a relic for 1 life","riskgear",1]]],
["Blacksmith's forge","A traveling smith offers one service.",[["Grant +4 attack to the strongest ally","strongattack",4],["Receive a steel fruit","item",8],["Buy a random relic (3 gold)","buygear",3]]],
["Moonlit observatory","A constellation reveals forgotten paths.",[["Awaken Moon form (or +3 gold)","item",11],["Awaken Sun form (or +3 gold)","item",10],["Take +8 gold","gold",8]]],
["Abandoned nest","Something moves inside the nest.",[["Hatch a recruit","item",18],["Hatch rare recruit for 1 life","riskitem",19],["Leave with +5 gold","gold",5]]],
["Whispering market","A shadow merchant bargains in secrets.",[["Trade 5 gold for +2 income per round","shop",5],["Gain two free rerolls","free",2],["Take a random relic","gear",1]]],
["Trial of valor","The shrine tests the resolve of your warband.",[["Gain +4 team attack for 1 life","riskattack",4],["Gain +8 team HP","teamhp",8],["Leave with +6 gold","gold",6]]],
["Clockwork vault","Gears reveal an encrypted cache.",[["Unlock a random relic","item",24],["Gamble 4 gold for 0–16","gamble",4],["Take a War scroll","item",7]]],
["Abyssal spring","An underwater spring restores vitality.",[["Restore one life","life",1],["Give active allies +3 defense","teamdefense",3],["Take a Gold pouch","item",4]]],
["Astral crossing","A comet leaves a glittering trail.",[["Hatch a prismatic recruit","item",28],["Give active allies +3 attack","teamattack",3],["Trade 1 life for 12 gold","riskgold",12]]],
["Lost quartermaster","An old soldier needs supplies.",[["Hatch a rare recruit (4 gold)","buyitem",19],["Accept +5 gold","gold",5],["Take a camp ration","item",12]]],
["Ember tribunal","The flames weigh strength against sacrifice.",[["Give strongest ally +8 attack for 1 life","riskstrong",8],["Grant +8 team HP","teamhp",8],["Take +5 gold","gold",5]]],
["The living library","A book unfolds into an ethereal map.",[["Gain three free rerolls","free",3],["Take a Fortune seal","item",23],["Take a Heart fruit","item",2]]],
["Wandering spirit","A spectral guide offers a final favor.",[["Take a Life ember","item",15],["Grant +2 team defense","teamdefense",2],["Take a random relic","gear",1]]]];
const regionalEncounters=[
["Emerald grove","Living roots offer a blessing.",[["Cultivate a warband (+8 HP)","teamhp",8],["Take a heart fruit","item",2],["Gather 6 gold","gold",6]]],
["Ashen forge","A smith works beneath glowing embers.",[["Temper the strongest ally (+5 ATK)","strongattack",5],["Take a war scroll","item",7],["Buy a relic (4 gold)","buygear",4]]],
["Frozen sanctuary","A sheltered spring gleams beneath the ice.",[["Restore one life","life",1],["Fortify active allies (+3 DEF)","teamdefense",3],["Take a camp ration","item",12]]],
["Abyssal wreck","A sunken treasure chest drifts into reach.",[["Recover 9 gold","gold",9],["Hatch a rare recruit","item",19],["Trade one life for a relic","riskgear",1]]],
["Clockwork workshop","A traveling engineer offers three inventions.",[["Gain two free rerolls","free",2],["Take a steel fruit","item",8],["Buy a random relic (3 gold)","buygear",3]]],
["Celestial crossing","An ancient constellation opens a portal.",[["Take a Sun stone","item",10],["Take a Moon stone","item",11],["Collect 10 gold","gold",10]]]
];
for(const event of [...encounters,...regionalEncounters])for(const choice of event[2]){let [label,k,v]=choice;if(["gold","riskgold","buygear","shop","gamble"].includes(k)){choice[2]=v*2;label=label.replace(/(\d+) gold/g,(_,n)=>Number(n)*2+" gold");if(k==="gamble")label=label.replace(/0–(\d+)/,(_,n)=>"0–"+Number(n)*2);if(k==="shop")label=label.replace(/\+2 income/,"+4 income");choice[0]=label}else if(k==="buyitem")choice[0]=label.replace("4 gold","8 gold");else if(k==="item"&&/or \+3 gold/.test(label))choice[0]=label.replace("+3 gold","+6 gold")}
// New expeditions only; do not change pending legacy choices.
const tacticalEncounters=[
 ["Training grounds","A veteran offers focused training instead of a new recruit.",[["Train highest-ATK ally (+8 ATK, 12 gold)","buystrongattack",8],["Train highest-HP ally (+28 HP, 12 gold)","buystronghp",28],["Fortify highest-HP ally (+2 DEF)","strongdefense",2]]],
 ["Ancient altar","Transfer part of a reserve creature's training to your strongest active ally.",[["Sacrifice a reserve creature","sacrifice",0],["Give highest-ATK ally +7 ATK for 1 life","riskstrong",7],["Leave with +10 gold","gold",10]]],
 ["Wandering apothecary","Rare medicines can prepare one creature for the next challenge.",[["Give highest-HP ally +5 DEF (10 gold)","buystrongdefense",5],["Give highest-HP ally +35 HP for 1 life","riskstronghp",35],["Take two free rerolls","free",2]]]
];
function encounterCarry(s,stat="attack"){return s.team.slice(0,6).filter(Boolean).sort((a,b)=>creatures[b.id][stat]+(b[stat]||0)-creatures[a.id][stat]-(a[stat]||0))[0]}
function altarDonor(s){return s.team.slice(6).map((u,i)=>({u,slot:i+6})).filter(x=>x.u).sort((a,b)=>strategicUnitValue(a.u)-strategicUnitValue(b.u)||a.slot-b.slot)[0]}
const masteryEncounters=regions.map(([name],i)=>["Mastery shrine · "+name,"A familiar guardian recognizes your mastery. Choose a blessing.",[["Train the strongest ally (+12 ATK)","strongattack",12],["Fortify active allies (+4 DEF)","teamdefense",4],["Collect 20 gold","gold",20]]]);
function encounterInfo(s){
  let r=rng(s.seed+":encounter:"+s.day+":"+s.region),roll=r();
  if(s.masteryEncounter===true&&s.day%3===0&&rng(s.seed+":mastery-encounter:"+s.day+":"+s.region)()<.15)return masteryEncounters[s.region];
  if(roll<.25)return regionalEncounters[s.region];
  if(s.encounterRevision===2){const draw=rng(s.seed+":tactical-encounter:"+s.day+":"+s.region);if(draw()<.30){
    const e=tacticalEncounters[Math.floor(draw()*tacticalEncounters.length)];
    if(e[0]!=="Ancient altar")return e;
    const donor=altarDonor(s),carry=encounterCarry(s);
    let choices=e[2].map(x=>[...x]);if(donor&&carry){const u=donor.u;choices[0][0]="Sacrifice "+creatures[u.id].name+" (reserve "+(donor.slot-5)+") → "+creatures[carry.id].name+": +"+Math.min(100000-carry.attack,3+Math.floor(u.attack/2))+" ATK, +"+Math.min(100000-carry.defense,Math.floor(u.defense/2))+" DEF, +"+Math.min(100000-carry.hp,12+Math.floor(u.hp/2))+" HP (no refund)"}
    else choices[0][0]="Sacrifice reserve (requires an active and reserve creature)";
    return [e[0],e[1],choices];
  }}
  return encounters[Math.min(encounters.length-1,Math.floor((roll-.25)/.75*encounters.length))];
}
function canEncounter(s,choice){let opt=encounterInfo(s)[2][choice];if(s.phase!=="encounter"||!opt)return false;let [_,k,v]=opt;if(k==="sacrifice")return !!encounterCarry(s)&&!!altarDonor(s);if(k==="buystrongattack"||k==="buystronghp"||k==="buystrongdefense")return !!encounterCarry(s)&&s.gold>=(k==="buystrongdefense"?10:12);if(k==="strongdefense")return !!encounterCarry(s,"hp");if(k==="riskstronghp")return s.lives>1&&!!encounterCarry(s,"hp");if(k==="life")return s.lives<10;if(k.startsWith("risk"))return s.lives>1&&(!["riskattack","riskstrong"].includes(k)||s.team.slice(0,6).some(Boolean));if(k==="shop")return s.gold>=v&&canGrant(s,"item",23);if(k==="buyitem")return s.gold>=8;if(k==="buygear"||k==="gamble")return s.gold>=v;if(k.startsWith("team")||k==="strongattack")return s.team.slice(0,6).some(Boolean);return true}
function encounter(s,choice){if(!canEncounter(s,choice))return false;let [_,k,v]=encounterInfo(s)[2][choice],targets=s.team.slice(0,6).filter(Boolean),strong=()=>targets.slice().sort((a,b)=>creatures[b.id].attack+b.attack-creatures[a.id].attack-a.attack)[0],gain=n=>s.gold=Math.min(999999,s.gold+n),give=(kind,id,spent=0)=>grant(s,kind,id,true,spent),gear=()=>{const pool=eligibleRelicPool(s);if(pool.length)give("equip",pool[Math.floor(rand(s)*pool.length)]);else gain(6)},boost=(a,key,n)=>{a[key]=Math.min(100000,a[key]+n)};
if(k==="sacrifice"){const donor=altarDonor(s),carry=encounterCarry(s),u=donor.u;boost(carry,"attack",3+Math.floor(u.attack/2));boost(carry,"defense",Math.floor(u.defense/2));boost(carry,"hp",12+Math.floor(u.hp/2));if(u.equip>=0)s.inventory.push({kind:"equip",id:u.equip});s.team[donor.slot]=null}else if(k==="buystrongattack"||k==="buystronghp"||k==="buystrongdefense"){s.gold-=k==="buystrongdefense"?10:12;boost(encounterCarry(s,k==="buystrongattack"?"attack":"hp"),k==="buystrongattack"?"attack":k==="buystronghp"?"hp":"defense",v)}else if(k==="strongdefense")boost(encounterCarry(s,"hp"),"defense",v);else if(k==="riskstronghp"){s.lives--;boost(encounterCarry(s,"hp"),"hp",v)}else if(k==="gold")gain(v);else if(k==="life")s.lives++;else if(k==="free")s.free+=v;else if(k==="item")give("item",v);else if(k==="gear")gear();else if(k==="buygear"){s.gold-=v;gear()}else if(k==="buyitem"){s.gold-=8;give("item",v,8)}else if(k==="gamble"){s.gold-=v;gain(Math.floor(rand(s)*(v*4+1)))}else if(k==="shop"){s.gold-=v;grant(s,"item",23)}else if(k==="strongattack")boost(strong(),"attack",v);else if(k.startsWith("team"))targets.forEach(u=>boost(u,k.slice(4),v));else if(k.startsWith("risk")){s.lives--;if(k==="riskgear")gear();if(k==="riskitem")give("item",v);if(k==="riskgold")gain(v);if(k==="riskattack")targets.forEach(u=>boost(u,"attack",v));if(k==="riskstrong")boost(strong(),"attack",v)}
s.phase="prep";migrate(s);return true}
function chance(s,accept){if(s.phase!=="chance")return false;if(accept){s.second=true;s.lives=3;next(s)}else s.phase="defeat";return true}
function canEndless(s){return !!s&&s.mode==="Classic"&&s.phase==="victory"&&s.wins>=winTarget(s)&&s.lives>0}
function endless(s){if(!canEndless(s))return false;s.originMode="Classic";s.endlessBaseline={wins:s.wins,battles:s.history.length};s.mode="Endless";s.recorded=false;next(s);return true}
function validDiscoveryList(list,max){return Array.isArray(list)&&list.length<=max&&new Set(list).size===list.length&&list.every(n=>Number.isInteger(n)&&n>=0&&n<max)}
function valid(s,legacy=false){const known=id=>!!creatures[id]||legacy&&removedCreatureId(id);return s&&s.v===1&&(s.secretAwakenings===undefined||Array.isArray(s.secretAwakenings)&&new Set(s.secretAwakenings).size===s.secretAwakenings.length&&s.secretAwakenings.every(id=>secretRecipes.some(r=>r.family===id)))&&(s.evolutionRewardDay===undefined||Number.isInteger(s.evolutionRewardDay)&&s.evolutionRewardDay>=1&&s.evolutionRewardDay<=s.day)&&validMilestones(s)&&validSpecialMerchant(s)&&validGuardianReward(s)&&(s.trainerLevel===undefined||Number.isInteger(s.trainerLevel)&&s.trainerLevel>=1&&s.trainerLevel<=maxTrainerLevel)&&(s.trainerMastery===undefined||s.trainerMastery===true&&selectableTrainer(s.trainer))&&(s.challenge===undefined||s.challenge==="guardian"&&["Classic","Endless"].includes(s.mode))&&(s.masteryEncounter===undefined||s.masteryEncounter===true&&["Classic","Endless"].includes(s.mode))&&(s.xpCursor===undefined||Number.isSafeInteger(s.xpCursor)&&s.xpCursor>=0&&Array.isArray(s.history)&&s.xpCursor<=s.history.length)&&(s.recruitRanks===undefined||validDiscoveryList(s.recruitRanks,rarity.length))&&(s.gearDiscoveries===undefined||validDiscoveryList(s.gearDiscoveries,equipment.length))&&(s.itemDiscoveries===undefined||validDiscoveryList(s.itemDiscoveries,items.length))&&(s.encounterRevision===undefined||s.encounterRevision===2)&&(s.packIds===undefined||validPackIds(s.packIds))&&typeof s.seed==="string"&&Number.isSafeInteger(s.counter)&&s.counter>=0&&Number.isSafeInteger(s.gold)&&s.gold>=0&&s.gold<=999999&&Number.isInteger(s.day)&&s.day>0&&Number.isInteger(s.trainer)&&!!trainers[s.trainer]&&Number.isInteger(s.region)&&!!regions[s.region]&&savedModes.includes(s.mode)&&Array.isArray(s.team)&&s.team.length===12&&s.team.every(u=>u===null||(Number.isInteger(u.id)&&known(u.id)&&["attack","defense","hp"].every(k=>Number.isFinite(u[k])&&u[k]>=0&&u[k]<=100000)&&(u.power===undefined||Number.isSafeInteger(u.power)&&u.power>=0&&u.power<=maxPower)&&(u.tempo===undefined||Number.isSafeInteger(u.tempo)&&u.tempo>=0&&u.tempo<=maxTempo)&&(u.spent===undefined||Number.isSafeInteger(u.spent)&&u.spent>=0)&&(u.prismatic===undefined||u.prismatic===true&&u.shiny===true)&&Number.isInteger(u.equip)&&u.equip>=-1&&u.equip<equipment.length))&&Array.isArray(s.shop)&&s.shop.length===6&&s.shop.every(o=>!o||Number.isInteger(o.price)&&o.price>=0&&Number.isInteger(o.id)&&(o.kind==="unit"?known(o.id):!!({item:items,equip:equipment}[o.kind]?.[o.id])))&&Array.isArray(s.inventory)&&s.inventory.every(o=>!!({item:items,equip:equipment}[o.kind]?.[o.id]))&&(s.blessings===undefined||(s.blessings&&typeof s.blessings==="object"&&!Array.isArray(s.blessings)&&Object.entries(s.blessings).every(([key,v])=>/^(item|equip):\d+$/.test(key)&&Number.isSafeInteger(v)&&v>0&&v<=auraLimit(key.split(":")[0],Number(key.split(":")[1]))&&!!(key.startsWith("item:")?items:equipment)[Number(key.split(":")[1])])))&&Array.isArray(s.history)&&Array.isArray(s.discovered)&&["prep","result","chance","defeat","victory","encounter","milestone","guardianReward"].includes(s.phase)&&Number.isInteger(s.lives)&&s.lives>=0&&s.lives<=10&&Number.isInteger(s.wins)&&s.wins>=0&&(s.phase!=="result"||s.pending?.result?.log&&s.pending?.enemy?.team)}

// Profile progress is derived from durable, non-Sandbox records. No stat modifiers.
const trainerUnlockLevels=Object.freeze({0:1,7:1,17:1,8:1,3:1,9:3,2:5,11:7,10:9,16:12});
function profileLevel(profile){const xp=Math.max(0,Number.isFinite(profile.xp)?Math.floor(profile.xp):0);return 1+Math.floor(xp/100)}
function profileRecords(profile){return (Array.isArray(profile.records)?profile.records:[]).filter(r=>r&&r.mode!=="Sandbox")}
function trainerUnlocked(profile,id){if(!selectableTrainer(id))return false;return profileLevel(profile)>=trainerUnlockLevels[id]||profileRecords(profile).some(r=>r.trainer===trainers[id][0])||profile.run?.mode!=="Sandbox"&&profile.run?.trainer===id}
function discoveryProgress(profile){const groups=[["awakening","Hidden awakenings",secretRecipes.map(r=>({id:r.family,name:r.name,hint:r.hint,found:(profile.secretAwakeningCollection||[]).includes(r.family)}))],["sets","Rare relic combinations",secretRelicSets.map(r=>({id:r.name,name:r.name,hint:"Combine complementary relics in one expedition.",found:(profile.secretSetCollection||[]).includes(r.name)}))],["sigils","Guardian trophies",bosses.map(b=>({id:b.id,name:b.name+" Sigil",hint:"A rare trophy from a defeated guardian.",found:(profile.guardianSigils||[]).includes(b.id)}))]];groups.push(["badges","Secret achievement badges",[{id:"oath",name:"Oathkeeper",hint:"Follow one hidden path.",found:(profile.secretAwakeningCollection||[]).length>=1},{id:"artisan",name:"Relic Artisan",hint:"Uncover two rare relic combinations.",found:(profile.secretSetCollection||[]).length>=2},{id:"guardian",name:"Guardian Relic Hunter",hint:"Collect three distinct guardian trophies.",found:(profile.guardianSigils||[]).length>=3},{id:"prism",name:"Prism Collector",hint:"Discover five prismatic forms.",found:(profile.prismaticCollection||[]).length>=5},{id:"secrets",name:"All Secrets Revealed",hint:"Discover every hidden awakening.",found:secretRecipes.every(r=>(profile.secretAwakeningCollection||[]).includes(r.family))}]]);return groups.map(([id,name,entries])=>({id,name,entries}))}
function profileProgress(profile){
 const records=profileRecords(profile),champions=records.filter(r=>r.mode==="Classic"&&isChampionship(r)&&!r.challenge),classic=records.filter(r=>r.mode==="Classic"&&isChampionship(r)),level=profileLevel(profile);
 const regional=regions.map(([name],id)=>({id,name,wins:champions.filter(r=>r.region===name).length}));
 const elemental=types.map(element=>({element,wins:classic.filter(r=>Array.isArray(r.battleElements)&&r.battleElements.includes(element)).length}));
 const trainer=trainerIds.map(id=>({id,level:trainerUnlockLevels[id],unlocked:trainerUnlocked(profile,id),wins:classic.filter(r=>r.trainer===trainers[id][0]).length,...trainerProgress(profile,id),unlockLevel:trainerUnlockLevels[id]}));
 const gauntlet=records.filter(r=>r.challenge==="guardian"&&r.mode==="Classic"&&Array.isArray(r.guardians)).reduce((n,r)=>Math.max(n,new Set(r.guardians.filter(id=>bosses.some(b=>b.id===id))).size),0);
 const bestEndless=Math.max(0,...records.filter(r=>r.mode==="Endless").map(r=>Number.isFinite(r.wins)?r.wins:0));
 const maxAttack=Math.max(0,...records.map(r=>Number.isFinite(r.maxAttack)?r.maxAttack:0));
 const purist=classic.filter(r=>Array.isArray(r.battleElements)&&r.battleElements.length===1&&r.tracked===true).length;
 const common=classic.filter(r=>r.commonOnly===true).length,undying=classic.filter(r=>(r.summon||r.rally)&&r.revive).length;
 const relicSetsFound=Math.max(0,...records.map(r=>Number.isFinite(r.relicSetCount)?r.relicSetCount:0));
 const challenges=[
 ["guardian","Guardian Gauntlet",gauntlet,6,"Defeat all six guardians in one Gauntlet expedition."],
 ["common","Common Ascension",common,1,"Win an expedition recruiting only Common creatures."],
 ["purist","Elemental Purist",purist,1,"Win using the same single element in every battle."],
 ["carry","Master Trainer",maxAttack,200,"Develop a creature with 200 permanent ATK."],
 ["undying","Undying Army",undying,1,"Win an expedition using both Rally and revival."],
 ...[25,50,100].map(n=>["endless-"+n,"Endless Conqueror "+n,bestEndless,n,"Earn "+n+" additional Endless victories."]),
 ["relic","Relic Collector",relicSetsFound,3,"Complete all three relic sets in one expedition."]];
 const discoveries=discoveryProgress(profile),prisms=(profile.prismaticCollection||[]).length,sigils=(profile.guardianSigils||[]).length,secrets=(profile.secretAwakeningCollection||[]).length,sets=(profile.secretSetCollection||[]).length;
 const rewards=[{id:"default",kind:"emblem",name:"Arena crest",color:"#bd985e",unlocked:true},{id:"default-title",kind:"title",name:"Wanderer",color:"#bd985e",unlocked:true},{id:"default-palette",kind:"palette",name:"Original colors",color:"#bd985e",unlocked:true},{id:"default-arena",kind:"arena",name:"Original arena",color:"#bd985e",unlocked:true}];
 for(const r of regional){const color=regions[r.id][2];for(const [kind,goal,name] of [["emblem",1,r.name+" crest"],["palette",3,r.name+" tint"],["arena",10,r.name+" aura"],["title",20,r.name+" master"]])rewards.push({id:kind+"-"+r.id,kind,name,color,goal,unlocked:r.wins>=goal,source:r.name});}
 for(const [id,name,n,goal] of challenges)rewards.push({id:"challenge-"+id,kind:"title",name,color:"#d5b5f0",unlocked:n>=goal,goal,source:"Challenge"});
 for(const row of trainer){rewards.push({id:"trainer-"+row.id,kind:"title",name:trainers[row.id][0]+" master",color:"#e1c28e",unlocked:row.wins>=3,goal:3,source:trainers[row.id][0]});rewards.push({id:"trainer-level-"+row.id,kind:"title",name:trainers[row.id][0]+" Paragon",color:"#d5b5f0",unlocked:row.level===maxTrainerLevel,goal:maxTrainerLevel,source:"Trainer Level"})}
 rewards.push({id:"default-trainer",kind:"trainer",name:"Original trainer frame",color:"#bd985e",unlocked:true},{id:"default-background",kind:"background",name:"Current region",color:"#bd985e",unlocked:true});for(const r of regional)rewards.push({id:"scenery-"+r.id,kind:"background",name:r.name+" backdrop",color:regions[r.id][2],region:r.id,unlocked:r.wins>=2,goal:2,source:r.name});for(const [id,kind,name,color,n,goal,source] of [["prism-title","title","Prism Seeker","#e3a4ee",prisms,1,"Discover a prismatic monster"],["prism-palette","palette","Prismatic aura","#e3a4ee",prisms,5,"Discover five prismatic forms"],["secret-title","title","Keeper of Secrets","#d5b5f0",secrets,3,"Discover three hidden awakenings"],["secret-trainer","trainer","Oathkeeper frame","#d5b5f0",secrets,1,"Discover a hidden awakening"],["sigil-emblem","emblem","Guardian hunter","#e4bd72",sigils,1,"Find a guardian sigil"],["sigil-arena","arena","Guardian sanctuary","#986acf",sigils,3,"Find three guardian sigils"],["sigil-title","title","Relic of the Ancients","#f0dd9b",sigils,6,"Find all guardian sigils"],["sets-trainer","trainer","Relic artisan frame","#85d9bd",sets,2,"Discover two rare sets"],["champion-trainer","trainer","Champion laurels","#e6c377",classic.length,5,"Win five championships"]])rewards.push({id,kind,name,color,unlocked:n>=goal,goal,source,discoveryReward:true});
 for(const row of elemental)rewards.push({id:"element-"+row.element.toLowerCase(),kind:"title",name:row.element+" adept",color:"#d5b5f0",unlocked:row.wins>=3,goal:3,source:row.element});
 return {level,regional,elemental,trainer,challenges,rewards,discoveries,prisms,bestEndless,championships:classic.length,gear:(profile.relicCollection||[]).length,items:(profile.itemCollection||[]).length};
}
function cosmeticFor(profile,kind){const rewards=profileProgress(profile).rewards;return rewards.find(r=>r.kind===kind&&r.unlocked&&r.id===profile.cosmetics?.[kind])||rewards.find(r=>r.kind===kind&&r.unlocked)}
function selectCosmetic(profile,kind,id){if(!profileProgress(profile).rewards.some(r=>r.kind===kind&&r.id===id&&r.unlocked))return false;profile.cosmetics={...(profile.cosmetics||{}),[kind]:id};return true}
function validProfileProgress(profile){const known=(k,values)=>profile[k]===undefined||Array.isArray(profile[k])&&new Set(profile[k]).size===profile[k].length&&profile[k].every(v=>values.includes(v));return known("prismaticCollection",catalog.map(c=>c.id))&&known("secretAwakeningCollection",secretRecipes.map(r=>r.family))&&known("secretSetCollection",secretRelicSets.map(r=>r.name))&&known("guardianSigils",bosses.map(b=>b.id))&&(profile.relicCollection===undefined||validDiscoveryList(profile.relicCollection,equipment.length))&&(profile.itemCollection===undefined||validDiscoveryList(profile.itemCollection,items.length))&&(profile.cosmetics===undefined||profile.cosmetics&&typeof profile.cosmetics==="object"&&!Array.isArray(profile.cosmetics)&&Object.entries(profile.cosmetics).every(([k,v])=>["title","palette","arena","emblem","trainer","background"].includes(k)&&typeof v==="string"&&v.length<=80))}
function syncProfile(profile,s){
 if(!s||s.mode==="Sandbox")return false;
 const add=(key,values)=>{profile[key]=[...new Set([...(profile[key]||[]),...values])]};
 add("collection",s.discovered||[]);add("shinyCollection",s.team.filter(u=>u?.shiny).map(u=>u.id));add("synergyDiscoveries",s.history.flatMap(h=>h.synergies||[]));add("bossDiscoveries",s.history.filter(h=>h.win&&h.boss).map(h=>h.boss));
 add("relicCollection",[...(s.gearDiscoveries||[]),...equipment.map((_,id)=>id).filter(id=>auraCount(s,"equip",id)>0||s.team.some(u=>u?.equip===id))]);
 add("itemCollection",[...(s.itemDiscoveries||[]),...items.map((_,id)=>id).filter(id=>auraCount(s,"item",id)>0)]);add("prismaticCollection",s.team.filter(u=>u?.prismatic).map(u=>u.id));add("secretAwakeningCollection",s.secretAwakenings||[]);add("secretSetCollection",activeRelicSets(s).filter(set=>set.secret).map(set=>set.name));add("guardianSigils",s.history.flatMap(h=>h.guardianSigil?[h.guardianSigil]:[]));
 if(s.xpCursor!==undefined){const rows=s.history.slice(s.xpCursor);profile.xp=(Number.isFinite(profile.xp)?profile.xp:0)+rows.reduce((n,h)=>n+10+(h.win?15:0),0);s.xpCursor=s.history.length}
 return true
}
function expeditionSummary(rows){const byUnit=new Map(),byElements=new Map(),relics=new Map(),growth={attack:0,defense:0,hp:0,power:0,tempo:0};let largestHit=0,trackedBattles=0,contributionBattles=0,strongest=null;for(const h of rows){for(const g of h.growth||[])if(Object.hasOwn(growth,g.stat)&&Number.isFinite(g.amount))growth[g.stat]+=g.amount;const d=h.battleSummary;if(d){trackedBattles++;if(d.units?.some(u=>u.contribution))contributionBattles++;largestHit=Math.max(largestHit,d.largestHit||0);for(const u of d.units||[]){if(!creatures[u.id])continue;const key=u.uid==null?"id:"+u.id:"uid:"+u.uid,v=byUnit.get(key)||{id:u.id,uid:u.uid??null,damage:0,heal:0,shield:0,kills:0,battles:0,contributionBattles:0};v.id=u.id;v.battles++;if(u.contribution){v.contribution??=blankContribution();v.contributionBattles++;for(const metric of contributionKeys)v.contribution[metric]+=Number.isFinite(u.contribution[metric])?u.contribution[metric]:0;}if(Number.isFinite(u.peakAttack)&&(!strongest||u.peakAttack>strongest.attack))strongest={id:u.id,attack:u.peakAttack};for(const k of ["damage","heal","shield","kills"])v[k]+=Number.isFinite(u[k])?u[k]:0;byUnit.set(key,v)}for(const [id,n] of Object.entries(d.relicActivity||{}))if(equipment[id]&&Number.isFinite(n))relics.set(Number(id),(relics.get(Number(id))||0)+n)}if(h.elements?.length){const key=[...h.elements].sort().join(" + "),v=byElements.get(key)||{elements:key,battles:0,wins:0};v.battles++;v.wins+=Number(h.win);byElements.set(key,v)}}const mvp=[...byUnit.values()].sort((a,b)=>(b.damage+b.heal+b.shield)-(a.damage+a.heal+a.shield)||a.id-b.id)[0]||null;const mostActiveRelic=[...relics].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0]||null;const bestElements=[...byElements.values()].sort((a,b)=>b.wins-a.wins||b.wins/b.battles-a.wins/a.battles||a.elements.localeCompare(b.elements))[0]||null;return {trackedBattles,contributionBattles,growth,largestHit,mvp,strongest,mostActiveRelic,bestElements,units:[...byUnit.values()]}}
function hallOfFame(profile){return profileRecords(profile).filter(r=>isChampionship(r)&&Array.isArray(r.teamSnapshot)&&r.teamSnapshot.some(u=>u&&creatures[u.id])).slice().reverse()}
function recordExpedition(profile,s,abandoned=false){
 if(!s||s.mode==="Sandbox"||s.recorded)return false;
 const rows=s.history.slice(s.mode==="Endless"?s.endlessBaseline?.battles||0:0);if(abandoned&&!rows.length)return false;
 syncProfile(profile,s);s.recorded=true;const wins=s.wins-(s.endlessBaseline?.wins||0),tracked=s.xpCursor!==undefined&&rows.length>0&&rows.every(h=>Array.isArray(h.elements));
 const teamSnapshot=s.team.slice(0,6).map((u,i)=>{if(!u)return null;const st=creatureStats(s,u,i);return {id:u.id,shiny:!!u.shiny,...(u.prismatic?{prismatic:true}:{}),attack:st.attack,defense:st.armor,hp:st.maxHealth,power:u.power||0,tempo:u.tempo||0}});
 profile.records.push({seed:s.seed,mode:s.mode,originMode:s.originMode||s.mode,...(s.winTarget===20?{winTarget:20,milestoneBlessings:[...s.milestoneBlessings]}:{}),...(s.packIds?{packIds:[...s.packIds]}:{}),region:regions[s.region][0],wins,battles:rows.length,trainer:trainers[s.trainer][0],trainerLevel:trainerLevel(s),teamSnapshot,summary:expeditionSummary(rows),abandoned,...(s.challenge?{challenge:s.challenge}:{}),tracked,battleElements:[...new Set(rows.flatMap(h=>h.elements||[]))],guardians:[...new Set(rows.filter(h=>h.win&&h.boss).map(h=>h.boss))],commonOnly:tracked&&s.recruitRanks?.length===1&&s.recruitRanks[0]===0,summon:rows.some(h=>h.summon),rally:rows.some(h=>h.rally),revive:rows.some(h=>h.revive),maxAttack:Math.max(0,...rows.map(h=>h.maxAttack||0),...s.team.filter(Boolean).map(u=>u.attack||0)),relicSetCount:relicSets.filter(set=>activeRelicSets(s).includes(set)).length});
 if(s.xpCursor===undefined)profile.xp=(Number.isFinite(profile.xp)?profile.xp:0)+rows.length*10+wins*15;
 if((s.originMode||s.mode)==="Ranked Offline")profile.rating=Math.max(100,profile.rating+s.wins*20-(s.history.length-s.wins)*12);
 return true
}

return{secretRecipes,secretRelicSets,secretAwakening,unlockSecretAwakening,guardianSigil,discoveryProgress,expeditionSummary,battleUnitContributions,hallOfFame,awakeningSpecialty,strategicRoster,battleStatusEnd,statusRemaining,skillTiming,normalAttackInterval,packRelicEligible,resolveEmptyGuardianReward,expeditionPressure,expeditionBudget,expeditionOpponent,openingBudgetIndex,guardianRewardChoices,chooseGuardianReward,maxTrainerLevel,trainerXPPerLevel,trainerProgress,trainerLevel,trainerPerks,trainerDescription,migrateTrainer,effectiveTrainer,specialMerchantAvailable,specialMerchantDay,specialMerchantStock,specialStoneTargets,canBuySpecial,buySpecial,markSpecialSeen,dismissEncounter,winTarget,isChampionship,milestoneEntries,milestoneChoices,chooseMilestone,profileLevel,profileProgress,trainerUnlocked,trainerUnlockLevels,cosmeticFor,selectCosmetic,validProfileProgress,syncProfile,recordExpedition,expeditionBossMode,growthInfo,growthPlan,growthTargetSlots,hasStatTargetPreview,statTargetPreview,growthCaps,maxPower,maxTempo,recruitmentAdvice,elementTrainingTarget,supportTargetInfo,strategicFormation,strategicUnitValue,elementThemes,abilityName,flatHealthBonus,rerollCost,victoryBonus,resaleRate,itemPrice,creaturePacks,drawPacks,rerollPacks,startExpedition,validPackIds,packCreature,runCreatures,packNames,endlessModifiers,enhanceEndless,relicRarity,relicPrice,relicSets,activeRelicSets,arrangeTeam,formationOrder,depth,lane,distance,positionName,trainerIds,selectableTrainer,regionalEnemyPacks,opponentBudget,scaleOpponent,ownedFamily,whole,statLabels,openingStats,creatureStats,preparationStats,statChanges,formatDuration,floorCooldown,effectiveCooldown,formatCooldown,abilityValues,abilityPreview,describeAbility,completedFamilies,recruitEligible,reconcileShop,automaticTier,shopTier,nextTierDay,shopOdds,recruitWeight,endlessRound,endlessDifficulty,creaturePrice,investedGold,sellValue,auraLimit,stockEligible,baseIncome,incomeBreakdown,syncEconomy,purchasePreview,canBuy,canGrant,grant,migrate,autoMerge,effectValue,itemScope,auraEntries,auraCount,synergies,synergyIds,bosses,bossFor,bossTeam,types,creatures,catalog,removedCreatureId,migrateRemoved,activeFamilyIds,activeCreatures,codexCreatures,legacyCodexCreatures,activeCreature,activeCollectionCount,rarity,levelPowerRank,ability,trainers,regions,equipment,items,modes,statusInfo,apexOptions,awaken,describeItem,encounters,regionalEncounters,encounterInfo,canEncounter,rng,start,unit,refresh,buy,sell,move,merge,use,reroll,upgrade,ai,battle,fight,settle,encounter,chance,canEndless,endless,valid};
})();
