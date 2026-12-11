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
["Mossbuck",2,"tank","regen","stag"],["Briarling",2,"damage","poison","plant"],["Fernwhisp",2,"healer","heal","spirit"],["Sporecap",2,"summoner","summon","mushroom"],
["Voltwing",3,"assassin","crit","bird"],["Sparkram",3,"damage","chain","ram"],["Coilwyrm",3,"support","haste","serpent"],
["Dunetusk",4,"tank","shield","boar"],["Quartzclaw",4,"damage","burst","crab"],["Burrowimp",4,"summoner","summon","imp"],
["Rimefox",5,"controller","freeze","fox"],["Glacierback",5,"tank","reflect","turtle"],["Snowmoth",5,"support","cleanse","moth"],
["Galeswift",6,"assassin","crit","bird"],["Cloudray",6,"support","haste","ray"],["Stormheron",6,"damage","chain","bird"],
["Gearhound",7,"damage","burst","hound"],["Rivetbeetle",7,"tank","shield","beetle"],["Cogspider",7,"summoner","summon","spider"],
["Dreamowl",8,"controller","silence","owl"],["Mindhare",8,"support","haste","hare"],["Mirrormask",8,"tank","reflect","mask"],
["Gloomcat",9,"assassin","curse","cat"],["Gravebat",9,"healer","drain","bat"],["Duskshade",9,"summoner","revive","spirit"],
["Dawnstag",10,"healer","heal","stag"],["Halocherub",10,"support","cleanse","owl"],["Sunlion",10,"damage","burst","lion"],
["Scalelet",11,"damage","grow","dragon"],["Viperbud",12,"controller","poison","serpent"],["Lanternwisp",13,"healer","revive","lantern"],["Starwhale",14,"damage","multicast","whale"]];
const rarity=["Common","Uncommon","Rare","Epic","Legendary","Mythical","Celestial"];
const ability={burn:"Stack burn on a foe for 6s.",reflect:"Gain retaliatory thorns for 6s.",spread:"Burn two enemies.",burst:"Deal 2.4× attack to a foe.",heal:"Restore the weakest ally.",chain:"Hit up to three foes.",shield:"Shield the weakest ally.",slow:"Delay a foe's attacks.",regen:"Restore health over time.",poison:"Stack poison for 7s.",summon:"Call a minion into an empty slot.",crit:"Deal a powerful critical strike.",haste:"Accelerate nearby allies.",freeze:"Disable a foe briefly.",cleanse:"Remove harmful statuses from allies.",silence:"Disable enemy abilities.",curse:"Amplify damage taken.",drain:"Deal damage and heal self.",revive:"Restore a fallen ally once.",grow:"Increase own attack and strike.",multicast:"Cast two bolts."};
// Explicit legacy base rarity preserves existing saves, prices and creature identities.
const legacyBaseRanks=[0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3,4,4,4,4,4,4,4,4];
const creatures=raw.flatMap(([name,e,role,a,shape],family)=>[1,2,3].map(stage=>({id:family*3+stage-1,family,stage,name:name+[""," Ascendant"," Sovereign"][stage-1],element:types[e],shape,role,ability:a,rarity:rarity[Math.min(6,legacyBaseRanks[family]+stage-1)],attack:(role==="damage"||role==="assassin"?14:10)+family%4*2+(stage-1)*9,defense:(role==="tank"?7:2)+stage*2,hp:(role==="tank"?78:52)+family%5*5+(stage-1)*39,cd:5-family%3*.5-(stage-1)*.5,lore:`A ${types[e].toLowerCase()} creature from the ${["old wilds","forgotten sanctuaries","outer rift"][family%3]}. Its ${a} ability grows stronger with every evolution.`})));
// Append-only IDs keep all v0.1 saves compatible. Branches are explicit, not ID arithmetic.
const apexSpecs=[
[0,"Solflare Kitsune","Fire","sun"],[0,"Eclipsed Kitsune","Shadow","moon"],
[8,"Verdant Monarch","Nature","sun"],[8,"Hollow Antler","Spirit","moon"],
[18,"Aurora Vulpin","Light","sun"],[18,"Whiteout Vulpin","Ice","moon"],
[25,"Aegis Colossus","Metal","sun"],[25,"Null Carapace","Psychic","moon"],
[36,"Worldscale","Dragon","sun"],[36,"Voidscale","Cosmic","moon"],
[39,"Astral Leviathan","Cosmic","sun"],[39,"Nightsea Leviathan","Shadow","moon"]];
for(const [family,name,element,branch] of apexSpecs){let c=creatures[family*3+2];creatures.push({...c,id:creatures.length,stage:4,name,element,branch,rarity:"Celestial",attack:c.attack+11,defense:c.defense+4,hp:c.hp+55,cd:Math.max(1.5,c.cd-.5),lore:"An awakened form of "+c.name+", retaining and strengthening its ancestral "+c.ability+" ability."})}
// IDs 132–134 are permanently reserved for deleted content; never reuse them.
creatures.length=135;
const familyPassives=[
["Ember Hunt","statusDamage","burn",15,5],["Bramble Guard","castArmor",null,3,2],["Cinder Veil","castShield","adjacent",5,3],["Flare Finish","lowDamage",null,15,5],
["Tidal Mercy","castHeal","weak",5,3],["Undertow","statusDamage","slow",15,5],["Shell Link","castShield","adjacent",8,4],["Mist Refuge","castWard","self",2,1],
["Living Bark","castArmor",null,4,2],["Briar Venom","statusDamage","poison",15,5],["Verdant Gift","castHeal","weak",6,3],["Spore Shelter","castShield","self",6,3],
["Storm Talon","lowDamage",null,20,5],["Static Pursuit","statusDamage","shock",20,5],["Coiled Tempo","castWard","self",2,1],
["Dune Rampart","castShield","self",10,4],["Crystal Edge","lowDamage",null,12,6],["Tunnel Shelter","castShield","adjacent",6,3],
["Frostbite","statusDamage","freeze",20,5],["Glacial Hide","castArmor",null,5,2],["Snow Blessing","castHeal","weak",5,4],
["Wind Hunt","lowDamage",null,15,6],["Cloud Cover","castShield","adjacent",5,4],["Tempest Echo","thirdBolt",null,35,10],
["Gear Finish","lowDamage",null,18,5],["Rivet Link","castShield","adjacent",9,4],["Clockwork Guard","castArmor",null,3,2],
["Dream Breaker","statusDamage","silence",18,5],["Mindful Ward","castWard","weak",2,1],["Mirror Mantle","castShield","self",8,4],
["Gloom Stalker","statusDamage","curse",18,5],["Grave Feast","castHeal","self",8,4],["Dusk Kin","koAttack",null,2,1],
["Dawn Gift","castWard","weak",3,1],["Halo Shelter","castShield","adjacent",5,3],["Solar Finish","lowDamage",null,20,6],
["Dragon's Rise","koAttack",null,3,2],["Viper's Bite","statusDamage","poison",20,5],["Lantern Blessing","castHeal","weak",7,3],["Astral Encore","thirdBolt",null,50,10],null
];

// Append-only catalog: every element has at least two base families at every rarity.
// The order of elements and creature IDs has no effect on recruitment rank.
const catalogThemes=[
  ["Fire","Coal Soot Ember Flint Cinder Blaze Scorch Pyre Magma Inferno Furnace Solar Phoenix Hellfire","fox beetle ram moth hound bird boar lion serpent dragon crab stag owl spirit","burn reflect spread burst"],
  ["Water","Brook Foam Ripple Pool Tide Coral Brine Geyser Surge Abyss Maelstrom Ocean Deluge Nereid","fish crab ray turtle serpent bird moth hound whale lion dragon stag owl spirit","heal chain shield slow"],
  ["Nature","Sprout Moss Clover Bark Thicket Fern Ivy Canopy Bramble Grove Wildroot Evergreen Ancient Worldtree","hare plant beetle mushroom stag moth boar owl cat ram dragon bird lion spirit","regen poison heal summon"],
  ["Electric","Static Spark Flicker Charge Volt Current Pulse Arc Thunder Lightning Tempest Storm Bolt Skyfire","hare beetle bird ram fox serpent spider ray hound lion dragon stag owl spirit","crit chain haste burst"],
  ["Earth","Pebble Dust Sand Clay Shale Stone Quartz Granite Crag Boulder Obsidian Mountain Titan Bedrock","crab imp boar beetle ram turtle spider hound stag lion serpent dragon mask spirit","shield burst summon reflect"],
  ["Ice","Flurry Sleet Frost Snow Rime Hail Glaze Icefall Glacier Blizzard Tundra Polar Whitewind Permafrost","hare fox moth owl turtle ray stag hound serpent lion dragon whale bird spirit","freeze reflect cleanse slow"],
  ["Wind","Breeze Gust Drift Zephyr Gale Cloud Kite Squall Cyclone Vortex Sky Hurricane Jetstream Highwind","bird moth hare bat ray owl fox serpent stag lion dragon whale hound spirit","crit haste chain slow"],
  ["Metal","Tin Copper Rivet Cog Iron Steel Brass Alloy Chrome Forge Titanium Adamant Mercury Platinum","beetle spider hound crab ram turtle bird boar serpent lion dragon stag mask spirit","burst shield summon reflect"],
  ["Psychic","Hush Thought Dream Echo Mind Vision Trance Mirror Oracle Psyche Illusion Prophecy Insight Reverie","hare owl mask moth cat ray fox spider stag lion dragon whale bird spirit","silence haste reflect multicast"],
  ["Shadow","Dusk Shade Sable Gloom Night Umber Grave Ebon Wraith Void Umbra Eclipse Oblivion Nocturne","cat bat imp moth hound spider fox mask serpent lion dragon stag owl spirit","curse drain revive summon"],
  ["Light","Glimmer Glow Dawn Ray Halo Beacon Lumen Prism Radiant Sun Auric Zenith Seraph Daystar","hare bird owl moth stag fox lantern ray hound lion dragon whale mask spirit","heal cleanse burst shield"],
  ["Dragon","Scale Claw Fang Wyrm Horn Drake Ridge Wyvern Ancient Crown Elder Emperor World Primeval","serpent dragon ram bird crab dragon boar dragon lion dragon serpent dragon mask spirit","grow burst reflect crit"],
  ["Venom","Sap Spine Sting Fume Viper Toxin Thorn Bile Miasma Acid Plague Basilisk Virulent Nightshade","beetle spider serpent mushroom plant moth crab fox boar lion dragon bat mask spirit","poison curse drain slow"],
  ["Spirit","Wisp Mote Veil Mist Soul Lantern Rune Ghost Haunt Spectral Ethereal Ancestral Astral Beyond","lantern spirit mask owl cat bat hare fox stag lion dragon whale bird moth","revive heal summon cleanse"],
  ["Cosmic","Dust Comet Meteor Nova Orbit Nebula Quasar Pulsar Galaxy Gravity Singularity Supernova Cosmos Infinity","ray beetle fish moth owl serpent fox mask whale lion dragon stag bird spirit","multicast chain grow haste"]
];
const roleByAbility={burn:"damage",reflect:"tank",spread:"damage",burst:"damage",heal:"healer",chain:"damage",shield:"tank",slow:"controller",regen:"healer",poison:"controller",summon:"summoner",crit:"assassin",haste:"support",freeze:"controller",cleanse:"support",silence:"controller",curse:"controller",drain:"healer",revive:"healer",grow:"damage",multicast:"damage"};
const newNames=new Set(creatures.filter(c=>c.stage===1).map(c=>c.name));
for(const [element,prefixList,shapeList,abilityList] of catalogThemes){
  const prefixes=prefixList.split(" "),shapes=shapeList.split(" "),abilities=abilityList.split(" ");
  for(let rank=0;rank<rarity.length;rank++){
    const existing=creatures.filter(c=>c.stage===1&&c.element===element&&c.rarity===rarity[rank]).length;
    for(let k=existing;k<2;k++){
      const index=rank*2+k,shape=shapes[index],a=abilities[(rank+k)%abilities.length],role=roleByAbility[a],family=familyPassives.length;
      let name=prefixes[index]+shape[0].toUpperCase()+shape.slice(1);
      if(newNames.has(name))name=element+" "+name;
      if(newNames.has(name))throw new Error("Duplicate creature name "+name);
      newNames.add(name);
      const passive=role==="tank"?["castShield","self",6+rank,3]:role==="healer"?["castHeal","weak",5+rank,3]:role==="support"?["castWard","weak",2,1]:role==="summoner"?["castArmor",null,3+Math.floor(rank/2),2]:["lowDamage",null,12+rank*2,5];
      familyPassives.push([name+"'s Bond",...passive]);
      for(let stage=1;stage<=3;stage++)creatures.push({
        id:creatures.length,family,stage,name:name+[""," Ascendant"," Sovereign"][stage-1],element,shape,role,ability:a,
        rarity:rarity[Math.min(6,rank+stage-1)],attack:(role==="damage"||role==="assassin"?14:10)+rank+index%3+(stage-1)*9,
        defense:(role==="tank"?7:2)+stage*2+Math.floor(rank/2),hp:(role==="tank"?78:52)+rank*3+index%4*3+(stage-1)*39,
        cd:5-index%3*.5-(stage-1)*.5,lore:"A "+element.toLowerCase()+" creature of the "+prefixes[index].toLowerCase()+" lineage. Its "+a+" ability strengthens through evolution."
      });
    }
  }
}
// The active roster is explicitly curated, not inferred from ID order or rarity.
// Keep the full historical ID table for saves, old battles, and unfinished legacy teams.
// Flat health adjustment applied once to every catalog form, not per copy merged.
const flatHealthBonus=40;
// Preserve all deleted ID reservations before appending future content.
creatures.length=Math.max(creatures.length,720);
const catalog=Object.freeze(creatures.filter(Boolean));

// Recruitment rarity, not evolved display rarity, determines the base-stat
// premium. Role and evolution stage remain independent axes of strength.
const baseRanks=new Map(catalog.filter(c=>c.stage===1).map(c=>[c.family,rarity.indexOf(c.rarity)]));
const roleStats={tank:[12,9,128],damage:[16,4,103],assassin:[16,4,101],controller:[13,4,103],healer:[12,4,105],support:[12,4,103],summoner:[12,4,103]};
for(const c of catalog){
  const rank=baseRanks.get(c.family),[atk,def,hp]=roleStats[c.role],step=Math.min(2,c.stage-1),apex=c.stage===4;
  c.baseRank=rank;
  c.attack=Math.round((atk+9*step+(apex?11:0))*(1+rank*.03));
  c.defense=def+2*step+(apex?4:0)+Math.floor((rank+1)/2);
  c.hp=Math.round((hp+39*step+(apex?55:0))*(1+rank*.025));
}
// HP budgets include the original flat health bonus. Signature recipes
// retain the core ability tag for trainers, AI, synergy and legacy IDs.
const signatureRecipes=Object.freeze({
  0:"strike:rear",
  1:"armor:self",
  2:"burn:near",
  3:"burn:target",
  4:"regen:weak",
  5:"slow:target",
  6:"shield:self",
  7:"slow:near",
  8:"armor:weak",
  9:"bleed:target",
  10:"ward:weak",
  11:"regen:self",
  12:"shock:target",
  13:"shock:near",
  14:"shield:near",
  15:"armor:front",
  16:"vulnerability:target",
  17:"shield:front",
  18:"weakness:target",
  19:"shield:weak",
  20:"heal:weak",
  21:"strike:rear",
  22:"heal:near",
  23:"strike:strong",
  24:"bleed:target",
  25:"reflect:front",
  26:"armor:near",
  27:"delay:strong",
  28:"advance:strong",
  29:"ward:self",
  30:"strike:rear",
  31:"poison:near",
  32:"shield:weak,ward:weak",
  33:"regen:near,cleanse:weak",
  34:"shield:all,regen:weak",
  35:"burn:column,strike:weak",
  36:"armor:self,strike:strong",
  37:"curse:strong,weakness:near",
  38:"heal:near,cleanse:weak",
  39:"shock:all,strike:rear",
  41:"burn:target",
  43:"strike:target",
  46:"burn:column",
  48:"burn:near,taunt:self",
  50:"burn:all,regen:self",
  52:"burn:all,weakness:strong",
  53:"strike:weak",
  55:"regen:weak",
  57:"poison:near",
  59:"shield:front,heal:near",
  62:"armor:all,ward:front",
  64:"slow:all,delay:strong",
  66:"slow:target",
  68:"heal:weak",
  70:"regen:near",
  72:"poison:column,regen:self",
  74:"regen:all,ward:weak",
  76:"regen:all,shield:front",
  78:"shock:target",
  80:"shock:target",
  82:"shock:near",
  83:"shock:strong,strike:weak",
  86:"haste:all,shock:near",
  88:"shock:all,strike:strong",
  89:"armor:self",
  92:"taunt:self",
  95:"strike:column,armor:self",
  97:"armor:all,taunt:self",
  99:"shield:all,armor:front",
  101:"slow:target",
  103:"ward:weak",
  104:"freeze:near",
  106:"freeze:near,slow:column",
  108:"freeze:target,armor:front",
  111:"freeze:strong,slow:all",
  113:"advance:weak",
  115:"slow:rear",
  116:"blind:near",
  118:"strike:column,blind:target",
  121:"slow:all,strike:rear",
  123:"blind:all,advance:all",
  125:"reflect:self",
  127:"armor:self",
  129:"armor:near",
  130:"bleed:column,shock:target",
  133:"shield:all,reflect:front",
  135:"reflect:all,ward:front",
  136:"slow:target",
  139:"shield:near",
  141:"silence:target",
  143:"ward:all,advance:weak",
  145:"ward:all,delay:strong",
  147:"silence:strong,delay:rear",
  148:"blind:target",
  150:"curse:target",
  153:"curse:target",
  156:"ward:all,heal:weak",
  158:"curse:all,shield:near",
  159:"shield:weak",
  162:"blind:target",
  164:"ward:weak",
  165:"heal:weak",
  167:"heal:all,ward:front",
  170:"shield:all,cleanse:front",
  172:"strike:near",
  174:"reflect:near",
  176:"bleed:target",
  177:"vulnerability:strong",
  180:"strike:strong,bleed:column",
  182:"armor:all,reflect:near",
  185:"poison:target",
  187:"poison:target",
  189:"poison:target",
  191:"curse:target",
  194:"poison:all,heal:weak",
  196:"poison:all,weakness:strong",
  198:"cleanse:weak",
  200:"ward:weak",
  202:"shield:weak",
  203:"advance:weak",
  207:"heal:all,advance:near",
  208:"ward:all,haste:near",
  211:"strike:near",
  213:"haste:self",
  215:"shield:weak",
  216:"shock:target",
  220:"strength:near,strike:column",
  222:"advance:all,ward:all"
});
const signatureLabels={strike:"Extra strike",burn:"Burn",poison:"Poison",bleed:"Bleed",shock:"Shock",slow:"Slow",freeze:"Freeze",silence:"Silence",blind:"Blind",weakness:"Weakness",curse:"Curse",vulnerability:"Vulnerability",armor:"Armor",shield:"Shield",regen:"Regeneration",heal:"Heal",ward:"Ward",reflect:"Reflect",taunt:"Taunt",haste:"Haste",strength:"Strength",advance:"Accelerate",delay:"Delay",cleanse:"Cleanse"};
const friendlySignature=new Set(["armor","shield","regen","heal","ward","reflect","taunt","haste","strength","advance","cleanse"]);
const signatureTargets={self:"self",weak:"weakest living ally",strong:"highest-ATK living ally",near:"self and adjacent living allies",front:"living frontline allies",all:"all living allies"};
const enemySignatureTargets={target:"primary enemy (or next valid enemy)",near:"nearest other living enemy (or primary if alone)",strong:"highest-ATK living enemy",weak:"lowest-health-percentage living enemy",rear:"rearmost living enemy",column:"living enemies in the primary enemy's column",all:"all living enemies"};
function signatureInfo(c,power=0,trainer=-1,boost=0){
  const recipe=c&&!c.passiveDisabled&&signatureRecipes[c.family];if(!recipe)return [];
  const rank=c.baseRank??baseRanks.get(c.family),scale=(.65+rank*.13)*(1+(c.stage-1)*.24),q=power*(trainer===10?1.25:1)*(1+boost);
  return recipe.split(",").map(token=>{
    const [kind,target]=token.split(":"),friendly=friendlySignature.has(kind),duration=4+(c.stage-1)*.5;
    const factor=["all","front","near","column"].includes(target)?.72:1;
    let amount=0,d=duration;
    switch(kind){
      case"strike":amount=Math.max(1,whole(q*.36*scale*factor));break;
      case"shield":amount=Math.max(1,whole(q*.55*scale*factor));break;
      case"heal":amount=Math.max(1,whole(q*.42*scale*factor));break;
      case"burn":case"poison":case"bleed":case"regen":amount=Math.max(1,whole(4*scale*factor));break;
      case"armor":case"reflect":case"shock":amount=Math.max(1,whole(5*scale*factor));break;
      case"slow":case"haste":amount=Math.max(1,whole(3*scale*factor));break;
      case"weakness":case"blind":case"curse":case"vulnerability":case"strength":amount=Math.max(1,whole(15*scale*factor));break;
      case"freeze":case"silence":case"ward":case"taunt":amount=1;d=Math.min(kind==="freeze"?1.5:4,Math.max(.5,Math.round((kind==="freeze"?.65:1.7)*scale*factor*4)/4));break;
      case"advance":case"delay":amount=Math.min(1.5,Math.max(.25,Math.round(.65*scale*factor*4)/4));break;
      case"cleanse":amount=1;break;
    }
    return {kind,target,friendly,amount,duration:d};
  });
}
function abilityName(c){if(!c)return "";let list=signatureInfo(c);return list.length?catalog.find(z=>z.family===c.family&&z.stage===1).name+"'s "+signatureLabels[list[0].kind]:c.ability}
function signatureDescription(c,power,trainer,boost){
  return signatureInfo(c,power,trainer,boost).map(({kind,target,friendly,amount,duration})=>{
    const who=(friendly?signatureTargets:enemySignatureTargets)[target],label=signatureLabels[kind],d=formatDuration(duration);
    if(kind==="strike")return "Deal "+amount+" extra raw damage to "+who;
    if(kind==="shield")return "Grant "+amount+" shield to "+who;
    if(kind==="heal")return "Heal "+who+" for "+amount+" base HP";
    if(kind==="cleanse")return "Remove one harmful status from "+who;
    if(kind==="advance"||kind==="delay")return (kind==="advance"?"Advance":"Delay")+" the next cast of "+who+" by "+formatDuration(amount);
    if(["freeze","silence","ward","taunt"].includes(kind))return "Apply "+label+" to "+who+" for "+d;
    return "Apply "+amount+" "+label+" to "+who+" for "+d;
  }).join("; ");
}

const removedCreatureId=id=>Number.isInteger(id)&&(id>=132&&id<=134||id>=681&&id<=719);
const activeFamilyIds=Object.freeze([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,41,43,46,48,50,52,53,55,57,59,62,64,66,68,70,72,74,76,78,80,82,83,86,88,89,92,95,97,99,101,103,104,106,108,111,113,115,116,118,121,123,125,127,129,130,133,135,136,139,141,143,145,147,148,150,153,156,158,159,162,164,165,167,170,172,174,176,177,180,182,185,187,189,191,194,196,198,200,202,203,207,208,211,213,215,216,220,222]);
const activeFamilySet=new Set(activeFamilyIds);
const activeCreatures=Object.freeze(catalog.filter(c=>activeFamilySet.has(c.family)));
function activeCreature(id){return !!creatures[id]&&activeFamilySet.has(creatures[id].family)}
// Stable whole-family IDs; deliberate overlap supports hybrid strategies.
const creaturePacks=Object.freeze([
  ["wildfire","Wildfire Legion","Burn · spread · chain",["wildfire","furnace","shockwave"],[0,2,3,5,13,43,46,50,52,78,80,88,6,4,35]],
  ["storm","Stormweavers","Chain · slow · freeze · silence",["stormnet","rime","rapidrelay"],[7,18,23,53,57,64,104,106,111,115,116,121,123,189,196,78,14,6,4,27,136]],
  ["venom","Venom Covenant","Poison · curse · drain",["toxichex","venom","bloodhunt","hunter"],[9,30,31,37,66,72,148,150,185,187,191,194,196,12,21,82,6,4]],
  ["bulwark","Iron Bastion","Shield · reflect · armor",["bulwark","thornwall","ironline","mirror","rearward"],[1,6,15,19,25,29,41,48,55,62,89,92,99,101,108,125,129,135,139,145,164,165,170,174,182,4,33,20]],
  ["renewal","Verdant Sanctuary","Heal · regeneration · cleanse",["renewal","purity","sanctuary","warden"],[4,8,10,20,33,34,59,70,74,103,159,167,198,202,203,6,164,222]],
  ["grave","Spirit Host","Summon · revive · heal",["gravepact","afterlife","bulwark"],[11,17,26,32,38,68,76,97,127,133,153,156,158,200,207,208,198,125,4]],
  ["astral","Astral Conclave","Haste · multicast · grow",["quickcast","astral","dragon","growthguard","colossus","rapidrelay"],[14,22,28,36,39,86,113,136,141,143,147,211,213,215,216,220,222,172,180,6,4]],
  ["hunt","Crimson Hunt","Crit · burst · assassin · drain",["bloodhunt","flank","sundering","hunter"],[12,16,21,24,35,82,83,95,118,130,162,172,176,177,180,30,31,52,88,6,4]]
].map(([id,name,theme,synergyKeys,families])=>Object.freeze({id,name,theme,synergyKeys:Object.freeze(synergyKeys),families:Object.freeze(families)})));
const packById=new Map(creaturePacks.map(p=>[p.id,p]));
const packFamilySets=new Map(creaturePacks.map(p=>[p.id,new Set(p.families)]));
// All unordered pairs are equally eligible. Separate RNG domain: drawing packs
// never consumes shop RNG or depends on trainer, region, or selection order.
const packPairs=Object.freeze(creaturePacks.flatMap((p,i)=>creaturePacks.slice(i+1).map(q=>Object.freeze([p.id,q.id].sort()))));
function drawPacks(seed){const random=rng("creature-packs:v1:"+String(seed));return [...packPairs[Math.floor(random()*packPairs.length)]]}
function startExpedition(seed,trainer=0,region=0,mode="Classic",fullRoster=false){if(fullRoster&&mode!=="Sandbox")throw new RangeError("Full roster is available only in Sandbox");return start(seed,trainer,region,mode,fullRoster?undefined:drawPacks(seed))}
function validPackIds(ids){return Array.isArray(ids)&&ids.length>=1&&ids.length<=2&&new Set(ids).size===ids.length&&ids.every(id=>packById.has(id))}
function packCreature(s,id){const c=creatures[id];return !!c&&activeCreature(id)&&(s.packIds===undefined||s.packIds.some(key=>packFamilySets.get(key)?.has(c.family)))}
function runCreatures(s){return s.packIds===undefined?activeCreatures:activeCreatures.filter(c=>packCreature(s,c.id))}
function packNames(s){return s.packIds===undefined?["Full roster"]:s.packIds.map(id=>packById.get(id)?.name).filter(Boolean)}
function activeCollectionCount(ids){return new Set(ids.filter(activeCreature)).size}
function passiveInfo(c){if(!c||c.passiveDisabled||!familyPassives[c.family])return null;let [name,kind,target,base,step]=familyPassives[c.family],amount=base+step*(c.stage-1);return {name,kind,target,amount}}
function describePassive(id){let p=passiveInfo(creatures[id]);if(!p)return "";let a=p.amount,where=p.target==="self"?"self":p.target==="weak"?"the weakest living ally":"self and adjacent living allies";return p.name+" — "+({statusDamage:"Direct attacks and abilities deal "+a+"% more raw damage to enemies affected by "+p.target+".",lowDamage:"Direct attacks and abilities deal "+a+"% more raw damage to enemies below half health.",castArmor:"After casting, gain "+a+" DEF for 4s.",castShield:"After casting, grant "+a+" shield to "+where+".",castHeal:"After casting, heal "+where+" for up to "+a+" base HP.",castWard:"After casting, grant a Ward to "+where+" for "+a+"s.",koAttack:"Gain "+a+" ATK for the battle whenever this creature defeats an enemy.",thirdBolt:"Every third cast fires an extra bolt for "+a+"% of attack power."}[p.kind])}
function apexOptions(id){let c=creatures[id];return c?.stage===3?catalog.filter(x=>x.family===c.family&&x.stage===4):[]}
const trainers=[["Merchant","Gain 6 extra gold and one free reroll each round (rerolls unavailable in Draft)."],["Alchemist","Double potion stat gains"],["Necromancer","Whenever an ally is knocked out, each surviving ally gains 5 ATK for the rest of the battle."],["Beastmaster","Summoned creatures gain 20 HP and 7 ATK. Summoning abilities recharge 15% faster."],["Gambler","Daily random 0–12 bonus gold"],["Engineer","Metal abilities recharge 30% faster"],["Collector","Rare offers more often"],["Evolutionist","Only two matching Stage 1 creatures are needed to evolve. Stage 2 still requires two copies."],["Guardian","Each ally begins with 16 shield. Frontline creatures gain 4 DEF."],["Berserker","Creatures gain 50% attack power while below half their maximum HP."],["Scholar","Ability power +25%; ability Burn, Poison, Curse, Regeneration and Reflect magnitudes +25%."],["Druid","All creatures gain 10% maximum HP. Healing performed by allies is 40% stronger."],["Trickster","One free reroll every round"],["Shadowmaster","Poison and curse stronger"],["Dragonkeeper","Dragon attacks +30%"],["Summoner","Summons gain extra attack"],["Timekeeper","All creatures have 20% shorter ability cooldowns, including their first cast."],["Blacksmith","Permanent relic and legacy equipment effects are 50% stronger, subject to existing effect caps."],["Astronomer","Cosmic attacks +30%"],["Wanderer","Start with extra gold"]];
const trainerIds=[0,7,17,8,9,2,3,11,10,16];
const selectableTrainer=id=>Number.isInteger(id)&&trainerIds.includes(id);
const regionDifficulties=[{name:"Easy",percent:100},{name:"Normal",percent:110},{name:"Hard",percent:120},{name:"Expert",percent:135},{name:"Master",percent:150},{name:"Legendary",percent:170}];
function regionDifficulty(region){return regionDifficulties[region]||regionDifficulties[0]}
function endlessRound(s){return s.mode==="Endless"?Math.max(0,s.endlessBaseline? s.history.length-s.endlessBaseline.battles:s.day-11)+1:0}
function endlessDifficulty(s){let n=endlessRound(s);if(!n)return 100;let elapsed=n-1;return Math.min(2500,140+15*elapsed+Math.floor(elapsed*elapsed/2))}
function endlessModifiers(s){let n=endlessRound(s),out=[];if(n>=5)out.push("Vanguard");if(n>=10)out.push("Elite");if(n>=15)out.push("Ascended");if(n>=20)out.push("Empowered");if(n>=30)out.push("Relentless");if(n>=40)out.push(["Fortified","Frenzied","Warded"][Math.floor((n-40)/5)%3]);return out}
function enhanceEndless(enemy,s){let modifiers=endlessModifiers(s);return {...enemy,modifiers,team:enemy.team.map(u=>{if(!u||!modifiers.includes("Ascended"))return u;let c=creatures[u.id],a=apexOptions(u.id);return {...u,id:c.stage<3?u.id+1:a[0]?.id??u.id}})}}
function scaleOpponent(enemy,region,endlessPercent=100){let difficulty=regionDifficulty(region),percent=difficulty.percent,combined=percent*endlessPercent/100;return {...enemy,difficulty:percent,endlessDifficulty:endlessPercent,team:enemy.team.map(u=>{if(!u)return u;let c=creatures[u.id],boost=(base,extra)=>Math.max(0,Math.round((base+extra)*(combined-100)/100));return {...u,attack:Math.min(100000,u.attack+boost(c.attack,u.attack)),defense:Math.min(100000,u.defense+boost(c.defense,u.defense)),hp:Math.min(100000,u.hp+boost(c.hp,u.hp))}})}}
const regions=[["Emerald Wilds",["Nature","Wind","Venom"],"#234d3b"],["Ashen Peaks",["Fire","Earth","Dragon"],"#743b32"],["Frozen Expanse",["Ice","Light","Spirit"],"#34566d"],["Abyssal Depths",["Water","Shadow","Psychic"],"#194a60"],["Clockwork Dominion",["Metal","Electric","Earth"],"#5c5041"],["Celestial Rift",["Cosmic","Dragon","Light"],"#503a73"]];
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
// Gold rewards remain encounter/loot rewards, never positive-profit merchant purchases.
for(const item of items)if(item[1]==="gold"||item[1]==="income")item[2]*=2;
// Targeted relic rebalance; preserve identifiers, scopes, and copy limits.
const relicBuffs={4:5,5:5,7:8,8:2,10:.35,11:32,16:6,22:12,27:35,28:24,33:10,36:10,37:5,38:5,40:9,41:9,43:4,44:55,45:18};
for(const [id,value] of Object.entries(relicBuffs))equipment[id][2]=value;
const openingDurations={strength:18,fortify:18,taunt:16,stealth:10,invulnerability:4,multicast:18,overcharge:18,ward:18,lifesteal:18,regen:15,haste:15};
const relicSets=[{name:"Ember Covenant",ids:[4,40],key:"burn",amount:3,description:"Burn relic effects +3 for qualifying Fire creatures."},{name:"Iron Covenant",ids:[0,13,11],key:"armor",amount:5,description:"Tanks gain +5 DEF."},{name:"Clockwork Covenant",ids:[3,42,12],key:"cd",amount:.08,description:"Support ability cooldowns reduced by another 8%."}];
function relicRarity(id){return id>=48||[25,26,46].includes(id)?4:[13,14,15,27,28,39,40,41,42,43,44,45,47].includes(id)?3:[9,10,11,12,17,18,19,20,21,24,29,30,31,32,34,35,36,37,38].includes(id)?2:[3,4,5,6,7,8,16,22,23,33].includes(id)?1:0}
function relicPrice(id){return [8,10,14,18,24][relicRarity(id)]}
function activeRelicSets(s){return relicSets.filter(set=>set.ids.every(id=>auraCount(s,"equip",id)>0))}
const modes=["Classic","Draft","Boss Rush","Sandbox"];
// Retired modes remain valid in saved runs, but are not new-run choices.
const savedModes=[...modes,"Endless","Ranked Offline","Daily Challenge","Seeded Runs"];
const statusInfo={burn:"Stacking damage each second",poison:"Stacking damage each second",curse:"Increases damage taken",freeze:"Prevents attacks and abilities",slow:"Delays attacks",silence:"Prevents abilities",haste:"Speeds attacks",regen:"Restores health every second",reflect:"Returns damage to attacker",shield:"Absorbs damage"};
Object.assign(statusInfo,{
bleed:"Stacking damage every second; ignores armor",shock:"Adds electrical damage to the next direct hit",stun:"Cannot act for the duration",blind:"Chance to miss a normal attack (%)",weakness:"Reduces attack power (%)",strength:"Increases attack power (%)",armor:"Additional flat armor",taunt:"Draws enemy attacks, including assassins",stealth:"Cannot be targeted while another ally is visible",invulnerability:"Prevents direct damage and damage over time; not sudden death",multicast:"Adds a bonus ability bolt when casting",overcharge:"Reduces ability recharge time (%)",doom:"Delayed true damage when the curse expires",dodge:"Chance to evade direct attacks (%)",ward:"Blocks the next hostile status",lifesteal:"Restores a portion of direct damage dealt (%)",vulnerability:"Amplifies incoming damage (%)",thorns:"Reflects a flat amount of damage"
});
function rng(seed){let a=2166136261;for(const c of String(seed))a=Math.imul(a^c.charCodeAt(0),16777619);a>>>=0;if(!a)a=1;return ()=>{a^=a<<13;a^=a>>>17;a^=a<<5;return(a>>>0)/4294967296}}
function rand(s){return rng(s.seed+":"+s.counter++)()}
function unit(s,id,spent=0){if(!creatures[id])throw new RangeError("Unknown creature ID");return{id,uid:++s.uid,attack:0,defense:0,hp:0,equip:-1,shiny:rand(s)<.015,spent}}
// Economy schedule is shared by the shop, income preview and AI.
const tierDays=[1,4,7,10,14,18,23,30],rarityPrices=[6,8,12,16,20,26,32];
const rerollCost=6, victoryBonus=6, resaleRate=.5;
const relicTierWeights=[[50,32],[50,32,19],[50,32,19,11],[50,32,19,11,6],[30,25,22,15,8],[22,24,24,18,12],[14,20,25,23,18],[8,14,23,25,30]];
const tierWeights=[...relicTierWeights.slice(0,5),[21,23,23,18,12,3],[12,18,23,22,16,7,2],[6,10,16,20,28,14,6]];
function automaticTier(day){return Math.max(0,tierDays.findLastIndex(d=>day>=d))}
function shopTier(s){return Math.max(automaticTier(s.day),Math.min(tierDays.length-1,Math.max(0,s.shopLevel||0)))}
function nextTierDay(s){return tierDays[shopTier(s)+1]??null}
function creaturePrice(id,mode){return mode==="Draft"?0:rarityPrices[rarity.indexOf(creatures[id]?.rarity)]??6}
// Older saves lack a purchase ledger: estimate base-copy investment, never invent paid stones.
function investedGold(s,u){if(!u)return 0;if(Number.isSafeInteger(u.spent)&&u.spent>=0)return u.spent;let c=creatures[u.id],base=catalog.find(x=>x.family===c.family&&x.stage===1),copies=(c.stage>=2?(s.trainer===7?2:3):1)*(c.stage>=3?2:1);return creaturePrice(base.id,s.mode)*copies}
function addInvestment(s,u,amount){u.spent=Math.min(Number.MAX_SAFE_INTEGER,investedGold(s,u)+amount)}
function sellValue(s,u){return Math.floor(investedGold(s,u)*resaleRate)}
function baseIncome(day){return Math.min(80,16+4*Math.max(0,day-1))}
function incomeBreakdown(s,win=false,gambler=0){let base=baseIncome(s.day),interest=Math.min(6,2*Math.floor(s.gold/10)),victory=win?victoryBonus:0,trainer=s.trainer===0?6:s.trainer===4?gambler:0,relics=Math.floor(s.team.slice(0,6).reduce((n,u)=>n+(u?effectValue(s,u,"gold"):0),0)),fortune=4*auraCount(s,"item",23);return {base,interest,victory,trainer,relics,fortune,total:base+interest+victory+trainer+relics+fortune}}
function itemPrice(id){let d=items[id];return d?.[1]==="gold"?d[2]:["sun","moon","gear","egg","life","income"].includes(d?.[1])?10:6}
function merchantEligible(s,kind,id){return stockEligible(s,kind,id)&&!(kind==="item"&&items[id]?.[1]==="gold")}
function syncEconomy(s){let changed=false,tier=shopTier(s);if(s.shopLevel!==tier){s.shopLevel=tier;changed=true}if(s.economyVersion!==2){s.gold=Math.min(999999,s.gold*2);for(const u of s.team||[])if(u&&Number.isSafeInteger(u.spent)&&u.spent>=0)u.spent=Math.min(Number.MAX_SAFE_INTEGER,u.spent*2);for(let o of s.shop||[])if(o)o.price=o.kind==="unit"?creaturePrice(o.id,s.mode):o.kind==="equip"?relicPrice(o.id):itemPrice(o.id);s.economyVersion=2;changed=true}return changed}
// Stage 3 is the final copy-merge stage; Stage 4 is a stone awakening.
function completedFamilies(s){return new Set(s.team.filter(u=>u&&creatures[u.id]?.stage>=3).map(u=>creatures[u.id].family))}
function recruitEligible(s,id,blocked=completedFamilies(s)){let c=creatures[id];return !!c&&!blocked.has(c.family)&&(packCreature(s,id)||s.packIds===undefined&&s.team.some(u=>u&&creatures[u.id]?.family===c.family))}
function recruitPool(s,blocked=completedFamilies(s)){let max=tierWeights[shopTier(s)].length-1;return catalog.filter(c=>c.stage===1&&rarity.indexOf(c.rarity)<=max&&recruitEligible(s,c.id,blocked))}
function recruitBands(s,pool=recruitPool(s)){return tierWeights[shopTier(s)].map((w,rank)=>({rank,w:s.trainer===6&&rank>=2?w*1.8:w})).filter(x=>pool.some(c=>rarity.indexOf(c.rarity)===x.rank))}
function shopOdds(s){let bands=recruitBands(s),total=bands.reduce((n,x)=>n+x.w,0);if(!total)return [];let rows=bands.map(x=>({rank:x.rank,rarity:rarity[x.rank],exact:x.w/total*100,percent:Math.floor(x.w/total*100)})),left=100-rows.reduce((n,x)=>n+x.percent,0);for(let x of [...rows].sort((a,b)=>(b.exact-b.percent)-(a.exact-a.percent)).slice(0,left))x.percent++;return rows.map(({rank,rarity,percent})=>({rank,rarity,percent}))}
const ownedRecruitWeight=1.4;
function recruitWeight(s,c,owned=new Set(s.team.filter(Boolean).map(u=>creatures[u.id].family))){return owned.has(c.family)?ownedRecruitWeight:1}
function rollRecruit(s,blocked=completedFamilies(s)){let pool=recruitPool(s,blocked);if(!pool.length)return null;let bands=recruitBands(s,pool),roll=rand(s)*bands.reduce((n,x)=>n+x.w,0),rank=bands.at(-1).rank;for(let band of bands){if(roll<band.w){rank=band.rank;break}roll-=band.w}pool=pool.filter(c=>rarity.indexOf(c.rarity)===rank);if(rand(s)<.6){let local=pool.filter(c=>regions[s.region][1].includes(c.element));if(local.length)pool=local}let owned=new Set(s.team.filter(Boolean).map(u=>creatures[u.id].family)),weights=pool.map(c=>recruitWeight(s,c,owned)),pick=pool.at(-1);roll=rand(s)*weights.reduce((n,w)=>n+w,0);for(let i=0;i<pool.length;i++){if(roll<weights[i]){pick=pool[i];break}roll-=weights[i]}return {kind:"unit",id:pick.id,price:creaturePrice(pick.id,s.mode),locked:false}}
function rollItem(s){let relics=equipment.map((_,id)=>id).filter(id=>stockEligible(s,"equip",id)&&relicRarity(id)<=Math.min(4,shopTier(s)+1)),pool=items.map((x,id)=>({x,id})).filter(({id})=>merchantEligible(s,"item",id));if((rand(s)<.5||!pool.length)&&relics.length){let weights=[50,32,19,11,6],bands=weights.map((w,rank)=>({w:shopTier(s)>=4?relicTierWeights[shopTier(s)][rank]:w,ids:relics.filter(id=>relicRarity(id)===rank)})).filter(x=>x.ids.length);let roll=rand(s)*bands.reduce((n,b)=>n+b.w,0),band=bands.at(-1);for(let b of bands){if(roll<b.w){band=b;break}roll-=b.w}let id=band.ids[Math.floor(rand(s)*band.ids.length)];return {kind:"equip",id,price:relicPrice(id),locked:false}}if(!pool.length)return null;let {x,id}=pool[Math.floor(rand(s)*pool.length)];return {kind:"item",id,price:itemPrice(id),locked:false}}
function migrateShopLayout(s){if(s.shopLayout===2)return false;let blocked=completedFamilies(s);if(s.mode!=="Draft"){let old=s.shop[4],last=s.shop[5];if(old&&old.kind!=="unit"&&(!last||old.locked&&!last.locked))s.shop[5]=old;if(old&&old.kind!=="unit")s.shop[4]=rollRecruit(s,blocked);if(s.shop[5]?.kind==="unit")s.shop[5]=rollItem(s)}s.shopLayout=2;return true}
function reconcileShop(s){if(!["prep","encounter"].includes(s.phase))return false;let changed=migrateShopLayout(s),blocked=completedFamilies(s);for(let i=0;i<s.shop.length;i++){let o=s.shop[i];if(o?.kind==="unit"&&!recruitEligible(s,o.id,blocked)){s.shop[i]=rollRecruit(s,blocked);changed=true}else if(o&&o.kind!=="unit"&&!merchantEligible(s,o.kind,o.id)){s.shop[i]=rollItem(s);changed=true}}return changed}
function refresh(s,force=false){syncEconomy(s);if(s.shop.length===6)migrateShopLayout(s);let blocked=completedFamilies(s);s.shop=Array.from({length:6},(_,i)=>{let old=s.shop[i],itemSlot=i===5&&s.mode!=="Draft";if(!force&&old?.locked&&(itemSlot?old.kind!=="unit"&&merchantEligible(s,old.kind,old.id):old.kind==="unit"&&recruitEligible(s,old.id,blocked)))return old;return itemSlot?rollItem(s):rollRecruit(s,blocked)});s.shopLayout=2}

function start(seed,trainer=0,region=0,mode="Classic",packIds){if(!modes.includes(mode))throw new RangeError("Mode is not available for new expeditions");if(packIds!==undefined&&!validPackIds(packIds))throw new RangeError("Choose one or two distinct creature packs");let s={v:1,...(packIds===undefined?{}:{packIds:[...packIds].sort()}),seed:String(seed),counter:0,uid:0,trainer,region,mode,day:1,lives:10,wins:0,economyVersion:2,gold:mode==="Sandbox"?199998:trainer===19?36:24,team:Array(12).fill(null),shop:[],shopLevel:0,free:trainer===12||trainer===0&&mode!=="Draft"?1:0,second:false,phase:"prep",history:[],inventory:[],blessings:{},discovered:[],frozen:false,draft:0};refresh(s);return s}
// Automatic recruitment and expedition-wide purchases. Legacy inventory APIs remain for old saves.
const mergeNeed=(s,id)=>creatures[id].stage===1&&s.trainer!==7?3:2;
function ownedFamily(s,id){let c=creatures[id];if(!c)return {copies:0,needed:0,owned:0};let members=s.team.filter(u=>u&&creatures[u.id].family===c.family);return {copies:members.filter(u=>u.id===id).length,needed:mergeNeed(s,id),owned:members.length}}
function purchasePreview(s,id){let c=creatures[id];if(!c||!recruitEligible(s,id))return null;let n=id,merges=0;while(creatures[n].stage<3&&s.team.filter(u=>u?.id===n).length>=mergeNeed(s,n)-1){n++;merges++}return {id:n,stage:creatures[n].stage,merges,space:s.team.includes(null)||merges>0}}
function combineIncoming(s,id,spent=0){let p=purchasePreview(s,id);if(!p?.space)return false;let incoming=unit(s,id,spent);s.discovered.push(id);if(p.merges){let group=mergeSlots(s,id,-1,mergeNeed(s,id)-1),anchor=group.anchor,u=s.team[anchor];for(let j of group.consume)absorbCopy(s,u,j,true);addInvestment(s,u,incoming.spent);u.shiny||=incoming.shiny;u.id++;s.discovered.push(u.id);while(merge(s,anchor)){}}
else s.team[s.team.indexOf(null)]=incoming;return true}
function autoMerge(s){if(s.phase!=="prep")return false;let changed=false,pass;do{pass=false;for(let i=0;i<12;i++)while(merge(s,i)){pass=true;changed=true}}while(pass);return changed}
const scoped={burn:"Fire",poison:"Venom",shock:"Electric",freeze:"Ice",curse:"Shadow",reflect:"tank",thorns:"tank",armor:"tank",fortify:"tank",taunt:"tank",heal:"healer",regen:"healer",cd:"support",haste:"support",ward:"support",stealth:"assassin",crit:"assassin",dodge:"assassin",bleed:"damage",multicast:"controller",slow:"controller",silence:"controller",stun:"controller",blind:"controller",weakness:"controller",doom:"Shadow",overcharge:"Metal",vulnerability:"damage",lifesteal:"assassin",drain:"assassin",invulnerability:"tank"};
const statKeys=["attack","defense","hp","teamattack","teamdefense","teamhp"];
function itemScope(kind,id){let d=(kind==="equip"?equipment:items)[id];if(!d)return "All creatures";if(kind==="equip")return scoped[d[1]]||"All creatures";return id===22?"Dragon":id===20||id===21?"tank":"All creatures"}
function applies(c,scope){return scope==="All creatures"||scope===c.element||scope===c.role}
const auraLimit=(kind,id)=>{let k=(kind==="equip"?equipment:items)[id]?.[1];return kind==="equip"?(id>=48?1:["attack","armor","hp","fortify"].includes(k)?Number.MAX_SAFE_INTEGER:3):statKeys.includes(k)?Number.MAX_SAFE_INTEGER:k==="income"?3:20};
function stockEligible(s,kind,id){let d=(kind==="equip"?equipment:items)[id];if(!d)return false;let k=d[1];return !(kind==="item"&&["sun","moon"].includes(k)&&s.day<6)&&(!(kind==="equip"||statKeys.includes(k)||k==="income")||auraCount(s,kind,id)<auraLimit(kind,id))}
function auraCount(s,kind,id){return s.blessings?.[kind+":"+id]||0}
function auraEntries(s){return Object.entries(s.blessings||{}).map(([key,count])=>{let [kind,id]=key.split(":");return {kind,id:Number(id),count}}).filter(x=>x.count>0&&!!(x.kind==="equip"?equipment:items)[x.id])}
function effectValue(s,u,k){let c=creatures[u.id],eq=equipment[u.equip],v=eq?.[1]===k?eq[2]*(s.trainer===17?1.5:1):0;if(!c)return v;for(let {kind,id,count} of auraEntries(s)){let [_,key,amount]=(kind==="equip"?equipment:items)[id];if(!applies(c,itemScope(kind,id)))continue;if(kind==="item"){key=key.startsWith("team")?key.slice(4):key;if(key==="defense")key="armor";if(key===k)v+=Math.max(1,Math.round(amount/3))*count*(s.trainer===1?2:1)}else if(key===k){let reduced=itemScope(kind,id)==="All creatures"?amount*.5:amount;v+=reduced*count*(s.trainer===17?1.5:1)}}for(let set of activeRelicSets(s))if(set.key===k&&applies(c,scoped[k]||"All creatures"))v+=set.amount;let caps={abilityAmp:.3,emberDeath:1,bloodPact:1,cd:.65,crit:.65,dodge:.65,speed:.8,drain:.8,invulnerability:1,multicast:1,taunt:1,stealth:1,ward:1,stun:2,freeze:2,blind:65,weakness:65,lifesteal:65,overcharge:65,slow:10,haste:10};return Math.min(caps[k]??100000,v)}
function evolutionTarget(s,k){return s.team.findIndex(u=>u&&(k==="evolve"?creatures[u.id].stage<3:s.day>=6&&u.attack+u.defense+u.hp+effectValue(s,u,"attack")+effectValue(s,u,"armor")+effectValue(s,u,"hp")>=10&&apexOptions(u.id).some(x=>x.branch===k)))}
function eggEligible(s,c,min){return c.stage===1&&packCreature(s,c.id)&&rarity.indexOf(c.rarity)>=min&&rarity.indexOf(c.rarity)<=Math.max(4,tierWeights[shopTier(s)].length-1)}
function canGrant(s,kind,id){let d=(kind==="equip"?equipment:items)[id];if(!d)return false;let k=d[1];if(kind==="equip"||statKeys.includes(k))return auraCount(s,kind,id)<auraLimit(kind,id);if(["evolve","sun","moon"].includes(k))return evolutionTarget(s,k)>=0;if(k==="life")return s.lives<10;if(k==="income")return auraCount(s,"item",id)<3;if(k==="egg")return catalog.some(c=>eggEligible(s,c,d[2]-1)&&purchasePreview(s,c.id)?.space);return true}
function grant(s,kind,id,fallback=false,spent=0){let d=(kind==="equip"?equipment:items)[id];if(!d)return false;if(!canGrant(s,kind,id)){if(fallback){s.gold=Math.min(999999,s.gold+6);return true}return false}let [_,k,v]=d;if(kind==="equip"||statKeys.includes(k)){s.blessings??={};let key=kind+":"+id;s.blessings[key]=auraCount(s,kind,id)+1;if(!stockEligible(s,kind,id))reconcileShop(s);return true}if(k==="gold")s.gold=Math.min(999999,s.gold+v);else if(k==="reroll")s.free=Math.min(999,s.free+v);else if(k==="life")s.lives=Math.min(10,s.lives+v);else if(k==="income"){s.blessings??={};s.blessings["item:"+id]=auraCount(s,"item",id)+1;if(!stockEligible(s,"item",id))reconcileShop(s)}else if(k==="gear"){let pool=equipment.map((_,i)=>i).filter(i=>canGrant(s,"equip",i));if(pool.length)grant(s,"equip",pool[Math.floor(rand(s)*pool.length)]);else s.gold=Math.min(999999,s.gold+6)}else if(k==="egg"){let pool=catalog.filter(c=>eggEligible(s,c,v-1)&&purchasePreview(s,c.id)?.space);combineIncoming(s,pool[Math.floor(rand(s)*pool.length)].id,spent)}else if(k==="evolve"){let u=s.team[evolutionTarget(s,k)];addInvestment(s,u,spent);u.id++;s.discovered.push(u.id);autoMerge(s)}else if(k==="sun"||k==="moon"){let u=s.team[evolutionTarget(s,k)];addInvestment(s,u,spent);u.id=apexOptions(u.id).find(x=>x.branch===k).id;s.discovered.push(u.id)}if(["egg","evolve","sun","moon"].includes(k))reconcileShop(s);return true}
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
    const copies=(stage>=2?(s.trainer===7?2:3):1)*(stage>=3?2:1);
    const cost=Number.isSafeInteger(u.spent)&&u.spent>=0?u.spent:s.mode==="Draft"?0:rarityPrices[rank]*copies;
    s.gold=Math.min(999999,s.gold+Math.floor(cost*resaleRate));if(u.equip>=0)s.inventory.push({kind:"equip",id:u.equip});s.team[i]=null;
  }
  // Keep the already computed result; do not replay deleted creatures.
  if(pending)settle(s);
  if(["prep","encounter"].includes(s.phase))for(const i of slots)if(!s.shop[i])s.shop[i]=i===5&&s.mode!=="Draft"?rollItem(s):rollRecruit(s);
  return true;
}
function migrate(s){let removed=migrateRemoved(s);if(s.phase==="encounter"){let changed=syncEconomy(s);return reconcileShop(s)||changed||removed}if(s.phase!=="prep")return removed;let changed=syncEconomy(s)||removed||!s.blessings||s.inventory.length>0;s.blessings??={};for(let u of s.team)if(u&&u.spent===undefined){u.spent=investedGold(s,u);changed=true}changed=autoMerge(s)||changed;while(s.inventory.length){let it=s.inventory.shift();grant(s,it.kind,it.id,true)}return reconcileShop(s)||changed}
function canBuy(s,i){let o=s.shop[i];return s.phase==="prep"&&!!o&&s.gold>=o.price&&!(s.mode==="Draft"&&s.draft>=2)&&(o.kind==="unit"?!!purchasePreview(s,o.id)?.space:canGrant(s,o.kind,o.id))}
function buy(s,i){if(!canBuy(s,i))return false;let o=s.shop[i];s.gold-=o.price;s.shop[i]=null;s.draft++;if(o.kind==="unit")combineIncoming(s,o.id,o.price);else grant(s,o.kind,o.id,false,o.price);migrate(s);return true}

function sell(s,i){let u=s.team[i];if(s.phase!=="prep"||!u)return false;s.gold=Math.min(999999,s.gold+sellValue(s,u));if(u.equip>=0)s.inventory.push({kind:"equip",id:u.equip});s.team[i]=null;reconcileShop(s);return true}
function move(s,a,b){if(s.phase!=="prep"||!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=12||b>=12||!s.team[a])return false;[s.team[a],s.team[b]]=[s.team[b],s.team[a]];return true}
// Retain a participating active slot; prefer consuming reserve copies before active ones.
function mergeSlots(s,id,preferred=-1,count=mergeNeed(s,id)){let slots=s.team.flatMap((u,i)=>u?.id===id?[i]:[]);if(slots.length<count)return null;let active=slots.filter(i=>i<6),anchor=active.includes(preferred)?preferred:active[0]??(slots.includes(preferred)?preferred:slots[0]);let rest=slots.filter(i=>i!==anchor).sort((a,b)=>Number(a<6)-Number(b<6)||Number(b===preferred)-Number(a===preferred)||a-b);return {anchor,consume:rest.slice(0,count-1)}}
function absorbCopy(s,u,j,immediate=false){let x=s.team[j];addInvestment(s,u,investedGold(s,x));for(let k of ["attack","defense","hp"])u[k]=Math.min(100000,u[k]+x[k]);u.shiny||=x.shiny;if(x.equip>=0){if(immediate)grant(s,"equip",x.equip,true);else s.inventory.push({kind:"equip",id:x.equip})}s.team[j]=null}
function merge(s,i){let u=s.team[i];if(!u||s.phase!=="prep"||creatures[u.id].stage>=3)return false;let group=mergeSlots(s,u.id,i);if(!group)return false;u=s.team[group.anchor];for(let j of group.consume)absorbCopy(s,u,j);u.id++;s.discovered.push(u.id);reconcileShop(s);return true}
function useOld(s,i,slot){let it=s.inventory[i],u=s.team[slot];if(!it||s.phase!=="prep")return false;if(it.kind==="equip"){if(!u)return false;if(u.equip>=0)s.inventory.push({kind:"equip",id:u.equip});u.equip=it.id}else{let[_,k,v]=items[it.id];if(k==="gold")s.gold=Math.min(999999,s.gold+v);else if(k==="reroll")s.free+=v;else{if(!u)return false;if(k==="evolve"){if(creatures[u.id].stage===3)return false;addInvestment(s,u,0);u.id++;s.discovered.push(u.id)}else u[k]=Math.min(100000,u[k]+v*(s.trainer===1?2:1))}}s.inventory.splice(i,1);return true}
function describeItem(kind,id){let d=(kind==="equip"?equipment:items)[id];if(!d)return "";let [_,k,v]=d,scope=itemScope(kind,id),label=scope==="All creatures"?"All current and future creatures":scope.charAt(0).toUpperCase()+scope.slice(1)+" creatures";if(kind==="equip"){let special={48:"When an enemy with Burn is defeated by a qualifying creature, spread 75% of its Burn to the nearest living enemy for 5s.",49:"All creatures gain 15% ability damage, healing and scaling status power (Blacksmith and legacy equipment may raise this).",50:"All creatures deal 20% more direct damage but lose 10% maximum HP."}[id];if(special)return rarity[relicRarity(id)]+" relic · "+special+" One copy maximum.";let amount=scope==="All creatures"?v*.5:v,point=whole(amount),labelValue=k==="speed"?formatDuration(amount):["crit","dodge","cd","drain"].includes(k)?whole(amount*100)+"%":String(point),desc={attack:"Attack +"+point,hp:"Health +"+point,armor:"Defense +"+point,speed:"Attack interval −"+labelValue,gold:amount===.5?"1 extra gold per 2 qualifying active creatures":"Daily income +"+point+" per qualifying active creature",shield:"Opening shield +"+point,heal:"Healing +"+point,crit:"Critical chance +"+labelValue,dodge:"Dodge chance +"+labelValue,cd:"Ability cooldown −"+labelValue,drain:"Heal "+labelValue+" of attack power after normal attacks",reflect:"Reflect "+point+" damage on direct hits",thorns:"Reflect "+point+" damage on direct hits"}[k];if(!desc){let key=k==="fortify"?"armor":k;desc=(["bleed","shock","blind","weakness","doom","freeze","silence","slow","curse","vulnerability","burn","poison","stun"].includes(k)?"Normal attacks inflict ":"Opening ")+key+" ("+labelValue+"); "+(statusInfo[key]||"")}return rarity[relicRarity(id)]+" relic · "+label+": "+desc+(openingDurations[k]?" for "+formatDuration(openingDurations[k])+" at battle start":"")+". Permanent relic; "+(auraLimit(kind,id)===Number.MAX_SAFE_INTEGER?"no copy limit":"up to 3 copies")+". Point bonuses shown rounded; stacked effects and Blacksmith may change the final total."}if(statKeys.includes(k)){let key=k.startsWith("team")?k.slice(4):k;return label+" gain +"+Math.max(1,Math.round(v/3))+" "+(key==="hp"?"HP":key)+" permanently; no copy limit (Alchemist doubles)."}if(k==="evolve")return "Immediately evolves the first eligible creature (active before reserve).";if(k==="sun"||k==="moon")return "Automatically awakens the first eligible creature to its "+k+" form (day 6+, 10 bonus stat points).";if(k==="gear")return "Immediately unlock a random permanent relic.";return legacyDescription(kind,id)+". Applies immediately."}
function awaken(s,slot,branch){let u=s.team[slot];if(!u||s.phase!=="prep")return false;let form=apexOptions(u.id).find(x=>x.branch===branch);if(!form||s.day<6||u.attack+u.defense+u.hp<10)return false;addInvestment(s,u,0);u.id=form.id;s.discovered.push(u.id);reconcileShop(s);return true}
function use(s,i,slot){let it=s.inventory[i],u=s.team[slot];if(!it||s.phase!=="prep")return false;if(it.kind==="equip")return useOld(s,i,slot);let [_,k,v]=items[it.id]||[];if(!k)return false;
if(k==="sun"||k==="moon"){if(!awaken(s,slot,k))return false}
else if(k==="life"){if(s.lives>=10)return false;s.lives=Math.min(10,s.lives+v)}
else if(k==="income"){if(!grant(s,"item",it.id))return false}
else if(k==="egg"){let n=s.team.indexOf(null);if(n<0)return false;let pool=catalog.filter(c=>eggEligible(s,c,v-1)&&recruitEligible(s,c.id));if(!pool.length)return false;let c=pool[Math.floor(rand(s)*pool.length)];s.team[n]=unit(s,c.id);s.discovered.push(c.id)}
else if(k==="gear"){s.inventory.push({kind:"equip",id:Math.floor(rand(s)*equipment.length)})}
else if(k.startsWith("team")){let targets=s.team.slice(0,6).filter(Boolean);if(!targets.length)return false;let stat=k.slice(4);for(let t of targets)t[stat]=Math.min(100000,t[stat]+v*(s.trainer===1?2:1))}
else {if(k==="evolve"&&(!u||creatures[u.id].stage>=3))return false;if(k==="gold"&&s.gold>999999-v)return false;return useOld(s,i,slot)}
s.inventory.splice(i,1);return true}
function legacyDescription(kind,id){let d=(kind==="item"?items:equipment)[id];if(!d)return "";let [_,k,v]=d;let desc={sun:"Awaken eligible stage-three creature to Sun form; day 6+, at least 10 permanent stat points",moon:"Awaken eligible stage-three creature to Moon form; day 6+, at least 10 permanent stat points",life:"Restore "+v+" life (max 10)",income:"Gain +4 gold after every round (max 3 seals)",egg:"Hatch a random stage-one creature (minimum rarity "+rarity[v-1]+")",gear:"Add a random equipment item",teamhp:"All active creatures gain "+v+" permanent HP",teamattack:"All active creatures gain "+v+" permanent attack",teamdefense:"All active creatures gain "+v+" permanent defense",evolve:"Advance a stage-one or stage-two creature",attack:"Permanent attack +"+v,defense:"Permanent defense +"+v,hp:"Health +"+v, gold:kind==="item"?"Gain "+v+" gold":"Daily income +"+v,reroll:"Gain "+v+" free rerolls",armor:"Armor +"+v,speed:"Attack interval −"+v+" seconds",crit:"Critical chance +"+Math.round(v*100)+"%",drain:"Heal "+Math.round(v*100)+"% of attack power after normal attacks",cd:"Ability cooldown −"+Math.round(v*100)+"%",heal:"Healing amount +"+v,shield:"Opening shield +"+v};
if(kind==="equip"){if(["bleed","shock","blind","weakness","doom","freeze","silence","slow","curse","vulnerability","burn","poison","stun"].includes(k))return "Normal attacks inflict "+k+" ("+v+"); "+statusInfo[k];if(["strength","fortify","taunt","stealth","invulnerability","multicast","overcharge","ward","lifesteal","regen","haste"].includes(k))return "Opening "+(k==="fortify"?"armor":k)+" ("+v+"); "+statusInfo[k==="fortify"?"armor":k];if(k==="dodge")return "Dodge chance "+Math.round(v*100)+"%";if(k==="thorns"||k==="reflect")return "Reflect "+v+" damage on direct hits"}
return desc[k]||k+" "+v}
function reroll(s){if(s.phase!=="prep"||s.mode==="Draft"||(!s.free&&s.gold<rerollCost))return false;if(s.free)s.free--;else s.gold-=rerollCost;refresh(s);return true}
function upgrade(s){return false}
function arrangeTeam(units){let pool=units.filter(Boolean),out=Array(6).fill(null);const take=(slot,roles)=>{let i=pool.findIndex(u=>roles.includes(creatures[u.id].role));if(i>=0)out[slot]=pool.splice(i,1)[0]};for(let i of [0,1])take(i,["tank"]);for(let i of [4,5])take(i,["healer","support","assassin","summoner"]);for(let i of [2,3])take(i,["controller","damage"]);for(let i=0;i<6&&pool.length;i++)if(!out[i])out[i]=pool.shift();if(!out[0]&&!out[1]){let i=out.findIndex(Boolean);if(i>=0){out[0]=out[i];out[i]=null}}return out}
function ai(seed,day,region,mode,packIds){let r=rng(seed),s=start(seed,trainerIds[Math.floor(r()*trainerIds.length)],region,"Classic",packIds);s.day=day;s.gold=24+day*12+(mode==="Boss Rush"?16:0);refresh(s,true);let focus=["burn","poison","shield","heal","crit","summon","haste","burst","freeze","grow"][Math.floor(r()*10)];if(s.trainer===3)focus="summon";if(s.trainer===11)focus="heal";let limit=Math.min(6,2+Math.floor(day/2));for(let i=0;i<Math.min(50,8+day*3);i++){let offers=s.shop.map((o,i)=>({o,i})).filter(({o})=>o&&o.kind==="unit"&&canBuy(s,i));let score=({o})=>{let c=creatures[o.id],p=purchasePreview(s,o.id),roles=s.team.filter(Boolean).map(u=>creatures[u.id].role),copy=s.team.filter(u=>u?.id===c.id).length;return(c.ability===focus?8:0)+copy*5+(p?.merges||0)*12+(c.role==="tank"&&roles.filter(x=>x==="tank").length<2?7:0)+(["healer","support"].includes(c.role)&&!roles.some(x=>["healer","support"].includes(x))?5:0)+c.attack/10+3*synergyIds({trainer:s.trainer,team:arrangeTeam([...s.team.filter(Boolean),{id:c.id,equip:-1}].slice(0,6))}).length};offers.sort((a,b)=>score(b)-score(a));if(offers.length&&canBuy(s,offers[0].i)){buy(s,offers[0].i)}else if(!reroll(s))break;if(s.team.filter(Boolean).length>=limit&&i>=day)break}let chosen=s.team.filter(Boolean).sort((a,b)=>creatures[b.id].stage-creatures[a.id].stage).slice(0,limit);chosen=arrangeTeam(chosen);for(let u of chosen.filter(Boolean)){u.attack+=Math.min(300,Math.floor(day*.5));u.hp+=Math.min(800,day*2);if(day>4&&s.gold>=10&&r()<.65){let role=creatures[u.id].role,keys=role==="tank"?["armor","hp","shield","reflect","taunt","fortify"]:role==="healer"||role==="support"?["heal","cd","haste","ward","overcharge"]:["attack","crit","speed","burn","bleed","poison","multicast"];let pool=equipment.map((x,id)=>({x,id})).filter(({x})=>keys.includes(x[1]));u.equip=pool[Math.floor(r()*pool.length)].id;s.gold-=10}}return{team:chosen,trainer:s.trainer,blessings:s.blessings,focus,name:["Ash","Rune","Vale","Nyx","Sol","Mire","Kite","Thorn","Echo","Onyx"][Math.floor(r()*10)]+" • "+focus+" AI"}}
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
["gravepact","Grave Pact","Summon + revive","Summons gain 18 health."],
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
["rapidrelay","Rapid Relay","Haste + chain","Chain abilities recharge 10% faster."]
].map(([id,name,requirement,description])=>({id,name,requirement,description}));
function synergyIds(o){let units=o.team.slice(0,6).map((u,slot)=>u&&creatures[u.id]?{...creatures[u.id],slot,equip:u.equip}:null),l=units.filter(Boolean),ab=(...a)=>l.some(c=>a.includes(c.ability)),role=x=>l.some(c=>c.role===x),gear=(...k)=>l.some(c=>k.some(key=>effectValue(o,c,key)>0)),el=x=>l.some(c=>c.element===x),t=o.trainer;let c={
wildfire:ab("burn","spread")&&ab("chain"),toxichex:ab("poison")&&ab("curse"),bloodhunt:role("assassin")&&ab("drain"),bulwark:ab("shield")&&ab("heal"),thornwall:ab("reflect")&&role("tank"),renewal:ab("regen")&&ab("heal"),stormnet:ab("chain")&&ab("slow","freeze"),quickcast:ab("haste")&&ab("multicast"),gravepact:ab("summon")&&ab("revive"),afterlife:ab("revive")&&t===2,ironline:l.filter(c=>frontSlot(c.slot)&&c.role==="tank").length>=2,rearward:l.some(c=>depth(c.slot)>0&&c.role==="healer"&&units[lane(c.slot)]?.role==="tank"),flank:l.filter(c=>rearSlot(c.slot)&&c.role==="assassin").length>=2,furnace:ab("burn","spread")&&gear("burn"),venom:ab("poison")&&gear("poison"),sundering:ab("crit")&&gear("bleed"),shockwave:ab("chain")&&gear("shock"),purity:ab("cleanse")&&ab("heal"),rime:ab("freeze")&&ab("silence"),mirror:ab("shield")&&gear("thorns","reflect"),colossus:l.some(c=>c.ability==="grow"&&effectValue(o,c,"hp")>0),laststand:t===9&&ab("shield"),dragon:el("Dragon")&&ab("haste"),astral:el("Cosmic")&&ab("multicast","chain"),machina:(t===5||t===16)&&l.some(c=>c.element==="Metal"&&effectValue(o,c,"cd")>0),warden:t===8&&ab("regen","heal"),hunter:ab("curse")&&role("assassin"),dusk:t===0&&gear("gold"),common:l.filter(c=>c.rarity==="Common").length>=3,apex:l.filter(c=>c.stage===4).length>=2,sanctuary:ab("cleanse")&&ab("shield"),growthguard:ab("grow")&&ab("shield"),rapidrelay:ab("haste")&&ab("chain")};return synergies.filter(x=>c[x.id]).map(x=>x.id)}
const bosses=[
["root","Thorncrown, the Ancient Root",26,11,"Rootbound Court","Root surge","Heals its weakest ally and grows thorns.",[27,33,30]],
["pyre","Vorrak, the Ash Tyrant",110,14,"Caldera Throne","Inferno","Ignites all opposing creatures.",[0,3,9]],
["frost","Iskar, the Winter Maw",59,8,"Glacial Citadel","Whiteout","Freezes one enemy and shields itself.",[54,60,57]],
["abyss","Nhal, the Drowned Oracle",17,13,"Sunken Sanctum","Abyssal curse","Poisons and curses the two weakest enemies.",[12,21,90]],
["clock","Arcturion, the Iron Engine",77,5,"Foundry Core","Overclock","Accelerates allies and fires a chain strike.",[72,75,78]],
["star","Oryxis, the Star Devourer",119,18,"Astral Gate","Starfall","Damages all enemies; briefly invulnerable at half health.",[117,108,114]]
].map(([id,name,creature,trainer,title,mechanic,description,adds],region)=>({id,name,creature,trainer,title,mechanic,description,adds,region}));
function bossFor(day,region,mode){return mode==="Boss Rush"?bosses[(region+Math.max(0,day-1))%6]:day%5===0&&mode!=="Sandbox"?bosses[region]:null}
function bossTeam(seed,day,region,mode){let b=bossFor(day,region,mode);if(!b)return null;let s=start(seed,b.trainer,b.region),early=mode==="Boss Rush"&&day<4,c=creatures[b.creature],id=early?catalog.find(x=>x.family===c.family&&x.stage===1).id:b.creature;let main=unit(s,id);main.hp=Math.min(900,Math.round((early?15:55)+day*5));main.attack=Math.min(180,Math.floor(day*.6));main.defense=Math.min(65,Math.floor(day/5));let team=[null,main,null,null,null,null];for(let i=0;i<Math.min(3,Math.floor(day/3));i++){let a=unit(s,b.adds[i]);a.hp=Math.min(250,day*2);a.attack=Math.min(80,Math.floor(day/2));team[[0,2,4][i]]=a}return{team,trainer:b.trainer,focus:b.mechanic,name:b.name+" · Boss AI",boss:b.id,region:b.region}}
// Shared numeric ability rules, consumed by combat and the creature inspector.
// Core combat stats have one resolver and integer point values. Timing remains exact.
const whole=n=>Math.round(Number.isFinite(n)?n:0);
const statLabels={attack:"ATK",armor:"DEF",health:"HP",maxHealth:"HP",shield:"SHD",cooldown:"CD",strength:"STR",weakness:"WEAK",haste:"HASTE",slow:"SLOW",crit:"CRIT",dodge:"DODGE",speed:"SPD",heal:"HEAL",drain:"DRAIN",burn:"BURN",poison:"PSN",bleed:"BLD",regen:"REGEN",reflect:"REFL",thorns:"THORN",gold:"GOLD",fortify:"DEF"};
function openingStats(o,u,slot=-1,qualified=null,activate=null){let c=creatures[u.id],q=qualified||((slot>=0&&slot<6&&o.team)?synergyIds(o):[]),syn=id=>{if(!q.includes(id))return false;activate?.(id);return true},effect=k=>effectValue(o,u,k),active=slot>=0&&slot<6,front=active&&frontSlot(slot),attack=c.attack+(u.attack||0)+effect("attack"),armor=c.defense+(u.defense||0)+effect("armor")+(front?2:0),hp=c.hp+(u.hp||0)+effect("hp"),shield=effect("shield")+(o.trainer===8?16:0),cd=Math.max(.8,c.cd*(o.trainer===16?.8:1)*(o.trainer===5&&c.element==="Metal"?.7:1)*(o.trainer===3&&c.ability==="summon"?.85:1)*(1-effect("cd")));
if(o.trainer===11)hp*=1.1;if(effect("bloodPact"))hp*=.9;if(front&&o.trainer===8)armor+=4;
if(active){let mods=o.modifiers||[];if(front&&mods.includes("Vanguard"))shield+=hp*.2;if(mods.includes("Elite"))cd*=.85;if(mods.includes("Fortified"))armor+=10;if(mods.includes("Frenzied"))cd*=.85;if(front&&c.role==="tank"&&syn("ironline"))armor+=4;if(depth(slot)>0&&c.role==="healer"&&creatures[o.team[lane(slot)]?.id]?.role==="tank"&&syn("rearward"))shield+=16;if(effect("reflect")+effect("thorns")>0&&syn("mirror"))shield+=20;if(c.ability==="grow"&&effect("hp")>0&&syn("colossus"))attack+=8;if(syn("quickcast"))cd*=.88;if(c.element==="Dragon"&&syn("dragon"))cd*=.85;if(c.element==="Metal"&&effect("cd")&&syn("machina"))cd*=.8;if(syn("warden"))shield+=10;if(c.rarity==="Common"&&syn("common"))attack+=3;if(c.stage===4&&syn("apex"))hp+=25;if(c.ability==="shield"&&syn("sanctuary"))shield+=12;if(c.ability==="grow"&&syn("growthguard"))shield+=20;if(c.ability==="chain"&&syn("rapidrelay"))cd*=.9}
return {attack:whole(attack),armor:whole(armor),health:whole(hp),shield:Math.min(whole(hp),whole(shield)),cd}}
function attackPower(x,t,has,laststand=false){let power=Math.min(100000,x.atk)*(1+(has(x,"strength",t)-has(x,"weakness",t))/100)*(x.trainer===9&&x.health<x.max/2?1.5:1)*((x.trainer===14&&x.element==="Dragon")||(x.trainer===18&&x.element==="Cosmic")?1.3:1);if(laststand&&x.health<x.max*.5)power*=1.18;return Math.max(0,whole(power))}
function statSnapshot(x,t,has,laststand=false){return {attack:attackPower(x,t,has,laststand),armor:whole(x.armor+has(x,"armor",t)),health:whole(x.health),maxHealth:whole(x.max),shield:whole(x.shield),cooldown:whole(Math.max(.5,x.cd*(1-has(x,"overcharge",t)/100))*1000)}}
function creatureStats(o,u,slot=-1){let c=creatures[u.id],b=openingStats(o,u,slot),effect=k=>effectValue(o,u,k),x={...c,trainer:o.trainer,atk:b.attack,armor:b.armor,health:b.health,max:b.health,shield:b.shield,cd:b.cd},has=(_,k)=>whole(effect(k==="armor"?"fortify":k==="strength"?"strength":k==="overcharge"?"overcharge":"__none"));return statSnapshot(x,0,has)}
function preparationStats(o,u,slot){let s=creatureStats(o,u,slot);for(let k of ["crit","dodge","drain","heal","burn","poison","bleed","regen","reflect","thorns","gold","haste","slow","speed"])s[k]=whole(effectValue(o,u,k)*(k==="speed"?1000:["crit","dodge","drain"].includes(k)?100:1));return s}
function statChanges(before,after,keys=["attack","armor","maxHealth","shield","cooldown"]){return keys.map(k=>({key:k,delta:whole((after[k]??0)-(before[k]??0)),label:statLabels[k]||k})).filter(x=>x.delta!==0)}
// Player-facing time is expressed in seconds; retain millisecond precision internally.
function formatDuration(seconds){return String(whole(seconds*1000)/1000)+"s"}
// Every ability scales intrinsically with stage, even at the same attack power.
// Stage 1 behavior is retained; the shared resolver drives combat and descriptions.
function abilityValues(c,power,trainer=-1,boost=0){let q=power*(trainer===10?1.25:1)*(1+boost),shadow=trainer===13?1.5:1,spell=(trainer===10?1.25:1)*(1+boost),stage=c.stage,step=stage-1;switch(c.ability){
case"burn":return {amount:whole((5+stage*3)*spell),duration:6+step*.5,targets:1};
case"spread":return {amount:whole((5+stage*2)*spell),duration:6+step*.5,targets:stage>=3?3:2};
case"poison":return {amount:whole((4+stage*2)*shadow*spell),duration:7+step*.5,targets:1};
case"curse":return {amount:whole((25+stage*5)*shadow*spell),duration:6+step*.5};
case"shield":return {amount:q*(150+15*step)/100};
case"heal":return {amount:q*(170+15*step)/100};
case"regen":return {amount:whole((5+stage*2)*spell),duration:5+step*.5};
case"reflect":return {amount:whole((5+stage*2)*spell),duration:6+step*.5};
case"haste":return {amount:4+step,duration:5+step*.5,advance:.75+step*.25,radius:stage>=3?2:1};
case"freeze":return {amount:1,duration:1.5+step*.25};
case"slow":return {amount:5+step,duration:5+step*.5};
case"silence":return {amount:1,duration:3+step*.5};
case"cleanse":return {wardDuration:step*2};
case"chain":{let percent=85+10*step;return {amount:q*percent/100,targets:3,percent}}
case"crit":{let percent=200+20*step;return {amount:q*percent/100,percent}}
case"drain":return {amount:q*(140+15*step)/100,heal:q*(100+10*step)/100};
case"grow":return {amount:q*(100+10*step)/100,attack:3*stage};
case"revive":return {amount:q*(100+15*step)/100,fraction:(45+5*step)/100,synergyFraction:(60+5*step)/100};
case"summon":return {hp:24+stage*10+flatHealthBonus+(trainer===3?20:0),attack:8+stage*3+([3,15].includes(trainer)?7:0),armor:1+step,synergyHp:18};
case"multicast":return {amount:q*(100+15*step)/100,targets:2};
default:{let percent=240+20*step;return {amount:q*percent/100,percent}}}}
// Compact ability readout: intrinsic cast output before target-specific and
// conditional synergy modifiers. Uses current effective attack, not base attack.
function abilityPreview(o,u,power,slot=-1){
  let c=creatures[u.id];if(!c)return null;
  const summoned=u.displayAbility==="burst";
  if(summoned)c={...c,ability:"burst"};
  o=o||{trainer:-1};const trainer=o.trainer??-1;
  const atk=power??u.displayAttack??creatureStats(o,u,slot).attack;
  const effect=k=>summoned?0:effectValue(o,u,k);
  const v=abilityValues(c,atk,trainer,effect("abilityAmp")),n=x=>String(whole(x));
  const heal=x=>n(x*(trainer===11?1.4:1)+effect("heal"));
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
    case "haste":short="HST";value=formatDuration(v.amount*.1);detail="Attack interval shortened by "+value+" for "+duration+"; ability advanced by "+formatDuration(v.advance);kind="control";break;
    case "slow":short="SLW";value=formatDuration(v.amount*.1);detail="Attack interval increased by "+value+" for "+duration;kind="control";break;
    case "freeze":short="FRZ";value=duration;detail="Disables attacks and casts for "+duration;kind="control";break;
    case "silence":short="SIL";value=duration;detail="Disables casting for "+duration;kind="control";break;
    case "cleanse":short="CLN";value=v.wardDuration?formatDuration(v.wardDuration):"";detail="Removes harmful statuses from every living ally"+(value?"; grants Ward for "+value:"");kind="heal";break;
    case "revive":short="REV";value=n(v.fraction*100)+"%";detail="Revives with "+value+" max HP; otherwise heals up to "+heal(v.amount)+" HP";kind="heal";break;
    case "summon":short="SUM";value=n(v.hp);detail="Summons one minion with "+v.hp+" HP, "+v.attack+" attack and "+v.armor+" armor";kind="summon";break;
    case "chain":short="CHN";value=a;detail=a+" raw damage per target, up to "+v.targets+" enemies";kind="damage";break;
    case "crit":short="CRT";value=a;detail=a+" raw critical damage";kind="damage";break;
    case "drain":short="DRN";value=a;detail=a+" raw damage and up to "+heal(v.heal)+" self-healing";kind="damage";break;
    case "grow":short="GRW";value=a;detail=a+" raw damage and +"+v.attack+" attack for this battle";kind="damage";break;
    case "multicast":short="MUL";value=a;detail=a+" raw damage per bolt, "+v.targets+" bolts";kind="damage";break;
    default:short="BST";value=a;detail=a+" raw damage";kind="damage";break;
  }
  return {ability:c.ability,short,value,kind,detail:detail+(summoned?"":(signatureDescription(c,atk,trainer,effect("abilityAmp"))?"; Signature: "+signatureDescription(c,atk,trainer,effect("abilityAmp")):""))+" (before target-specific and conditional synergy modifiers)."};
}
function describeCoreAbility(id,u=null,owner=null){let c=creatures[id];if(!c)return "";if(u?.displayAbility==="burst")c={...c,ability:"burst"};let o=owner||{trainer:-1},unit=u||{id,equip:-1},trainer=o.trainer??-1,power=u?.displayAttack??creatureStats(o,unit,o.team?.indexOf(unit)??-1).attack;let v=abilityValues(c,power,trainer,effectValue(o,unit,"abilityAmp")),n=x=>String(whole(x)),amount=n(v.amount??0),duration=formatDuration(v.duration??0),heal=x=>n(x*(trainer===11?1.4:1)+effectValue(o,unit,"heal"));switch(c.ability){
case"burn":return "Apply "+amount+" Burn to one enemy for "+duration+". Burn deals "+amount+" damage per second before modifiers and stacks with existing Burn.";
case"spread":return "Apply "+amount+" Burn to each of up to "+v.targets+" enemies for "+duration+". Each takes "+amount+" damage per second before modifiers.";
case"poison":return "Apply "+amount+" Poison to one enemy for "+duration+", dealing "+amount+" damage per second before modifiers. Poison stacks.";
case"curse":return "Increase the target's damage taken by "+amount+"% for "+duration+".";
case"shield":return "Grant up to "+amount+" shield to the ally with the lowest health percentage.";
case"heal":return "Restore up to "+heal(v.amount)+" HP to the ally with the lowest health percentage.";
case"regen":return "Grant the weakest ally "+amount+" regeneration for "+duration+" (up to "+heal(v.amount)+" HP restored each second before synergy bonuses).";
case"reflect":return "Gain "+amount+" retaliatory damage on incoming direct hits for "+duration+", before armor and other modifiers.";
case"haste":return "For "+duration+", shorten basic attack intervals by "+formatDuration(v.amount*.1)+" for self and allies within "+v.radius+" adjacent slot"+(v.radius===1?"":"s")+", and advance their next ability by up to "+formatDuration(v.advance)+".";
case"freeze":return "Prevent one enemy from attacking or casting abilities for "+duration+".";
case"slow":return "Increase one enemy's basic attack interval by "+formatDuration(v.amount*.1)+" for "+duration+".";
case"silence":return "Prevent one enemy from casting abilities for "+duration+".";
case"cleanse":return "Remove all harmful statuses from every living ally, including Burn, Poison, Freeze and Curse."+(v.wardDuration?" Also grant every living ally a Ward that blocks the next hostile status for "+formatDuration(v.wardDuration)+".":"");
case"chain":return "Deal "+amount+" raw damage to each of up to "+v.targets+" enemies ("+v.percent+"% of ability attack power).";
case"crit":return "Deal "+amount+" raw critical damage to one enemy ("+v.percent+"% of ability attack power). This creature also has +22 percentage points of normal attack critical chance.";
case"drain":return "Deal "+amount+" raw damage to one enemy and restore up to "+heal(v.heal)+" of own HP.";
case"grow":return "Increase own attack by "+v.attack+" for the rest of this battle and deal "+amount+" raw damage to one enemy.";
case"revive":return "Revive one fallen ally that has not yet revived, with "+n(v.fraction*100)+"% maximum HP ("+n(v.synergyFraction*100)+"% with Afterlife). If no ally qualifies, heal the weakest ally for up to "+heal(v.amount)+" HP.";
case"summon":return "Summon one Wisp into an empty active slot with "+v.hp+" HP, "+v.attack+" attack and "+v.armor+" armor. Grave Pact adds "+v.synergyHp+" HP.";
case"multicast":return "Fire "+v.targets+" consecutive bolts, each dealing "+amount+" raw damage. Retarget after the first bolt.";
default:return "Deal "+amount+" raw damage to one enemy ("+v.percent+"% of ability attack power)."}}
function describeAbility(id,u=null,owner=null){
  let core=describeCoreAbility(id,u,owner),c=creatures[id];if(!c||u?.displayAbility==="burst")return core;
  let o=owner||{trainer:-1},unit=u||{id,equip:-1},power=u?.displayAttack??creatureStats(o,unit,o.team?.indexOf(unit)??-1).attack;
  let extra=signatureDescription(c,power,o.trainer??-1,effectValue(o,unit,"abilityAmp"));
  return core+(extra?" Signature — "+extra+".":"");
}
function battle(p,e,seed){let r=rng(seed),log=[],stats={},qualified=[synergyIds(p),synergyIds(e)],triggered=[new Set(),new Set()],boss=bosses.find(b=>b.id===e.boss),team=[p,e].map((o,side)=>Array.from({length:6},(_,slot)=>{let u=o.team[slot];if(!u)return null;let c=creatures[u.id],effect=k=>effectValue(o,u,k),base=openingStats(o,u,slot,qualified[side],id=>triggered[side].add(id)),max=base.health;let x={...c,key:side+":"+slot,slot,side,trainer:o.trainer,health:max,max,atk:base.attack,armor:base.armor,shield:base.shield,next:1+slot*.06,at:base.cd,cd:base.cd,effect,st:{},revived:false};for(let k of ["strength","fortify","taunt","stealth","invulnerability","multicast","overcharge","ward","lifesteal","regen","haste"]){let v=whole(effect(k));if(v)x.st[k==="fortify"?"armor":k]={v,end:openingDurations[k],source:x.key}}if(o.modifiers?.includes("Warded"))x.st.ward={v:1,end:8,source:x.key};x.at=Math.max(.5,x.cd*(1-(x.st.overcharge?.v||0)/100));x.chargeStart=0;stats[x.key]={name:c.name,damage:0,heal:0,shield:0,casts:0,kills:0,crit:0,summons:0};return x}));
const useSyn=(side,id)=>{if(!qualified[side].includes(id))return false;triggered[side].add(id);return true};
let alive=side=>team[side].filter(x=>x&&x.health>0),rec=(t,x,y,n,type,extra={})=>{if(log.length<2500)log.push({t,from:x?.key||null,to:y?.key||null,n:Math.round(n),type,hp:y?Math.round(y.health):null,...extra})},has=(x,k,t)=>x.st[k]?.end>t?x.st[k].v:0;
const hostile=new Set(["burn","poison","curse","freeze","slow","silence","bleed","shock","stun","blind","weakness","doom","vulnerability"]);
function status(x,y,k,v,d,t,spread=true,preserve=false){if(!y||y.health<=0)return;if(hostile.has(k)&&x?.side!==y.side&&has(y,"ward",t)){delete y.st.ward;rec(t,y,y,0,"ward",{clear:"ward"});return}if(x&&k==="burn"&&useSyn(x.side,"furnace"))v*=1.3;if(x&&k==="poison"&&useSyn(x.side,"venom"))v*=1.3;if(x&&k==="silence"&&useSyn(x.side,"rime"))d+=1;let old=has(y,k,t);if(k==="doom"&&old)return;let stacking=["burn","poison","bleed"].includes(k),end=preserve&&old?Math.max(t+d,y.st[k].end):t+d,amount=stacking?old+v:preserve?Math.max(old,v):v,source=preserve&&!stacking&&old>v?y.st[k].source:x?.key;y.st[k]={v:whole(Math.min(90,amount)),end,source};rec(t,x,y,v,k,{statusUntil:end,stacks:y.st[k].v});if(spread&&x&&k==="burn"&&qualified[x.side].includes("wildfire")){let z=alive(y.side).find(a=>a!==y);if(z&&useSyn(x.side,"wildfire"))status(x,z,k,v*.45,Math.min(3,d),t,false)}}
function hit(x,y,n,t,type="hit",reflect=true){if(!y||y.health<=0)return false;let dot=["poison","burn","bleed","doom","sudden"].includes(type);if(type!=="sudden"&&has(y,"invulnerability",t)){rec(t,x,y,0,"immune");return false}if(!dot&&type!=="reflect"&&r()<Math.min(.7,y.effect("dodge")+has(y,"dodge",t)/100)){rec(t,x,y,0,"dodge");return false}if(x&&!dot&&type!=="reflect"&&x.effect("bloodPact"))n*=1.2;let passive=passiveInfo(x);if(x&&!dot&&type!=="reflect"&&x.side!==y.side&&passive&&((passive.kind==="statusDamage"&&has(y,passive.target,t))||(passive.kind==="lowDamage"&&y.health<y.max/2))){n*=1+passive.amount/100;stats[x.key].passives=(stats[x.key].passives||0)+1}let extra=!dot?has(y,"shock",t):0;if(extra){delete y.st.shock;rec(t,x,y,0,"shock consumed",{clear:"shock"})}if(x&&type==="poison"&&has(y,"curse",t)&&useSyn(x.side,"toxichex"))n*=1.35;if(x&&!dot&&x.role==="assassin"&&has(y,"curse",t)&&useSyn(x.side,"hunter"))n*=1.2;if(x&&!dot&&x.role==="assassin"&&rearSlot(y.slot)&&useSyn(x.side,"flank"))n*=1.2;let d=Math.max(1,whole((n+extra)*(1+(has(y,"curse",t)+has(y,"vulnerability",t))/100)-(dot?0:(y.armor+has(y,"armor",t))*.5))),absorb=Math.min(y.shield,d);y.shield-=absorb;d=Math.min(y.health,d-absorb);y.health-=d;if(x&&stats[x.key]){stats[x.key].damage+=d;if(type==="crit")stats[x.key].crit++}rec(t,x,y,d,type);if(x&&type==="crit"&&d>0){if(x.health>0&&x.health<x.max&&useSyn(x.side,"bloodhunt"))heal(x,x,d*.22,t);if(y.health>0&&useSyn(x.side,"sundering"))status(x,y,"bleed",4,4,t)}if(x&&type==="chain"&&y.health>0){if(useSyn(x.side,"stormnet"))status(x,y,"slow",2,3,t);if(useSyn(x.side,"shockwave"))status(x,y,"shock",6,4,t)}if(y.health<=0){if(x&&stats[x.key]){stats[x.key].kills++;if(x.side!==y.side&&passive?.kind==="koAttack"){x.atk+=passive.amount;stats[x.key].passives=(stats[x.key].passives||0)+1;rec(t,x,x,0,"passive",{passive:passive.name})}}if(x&&x.effect("emberDeath")&&has(y,"burn",t)){let z=alive(y.side).sort((a,b)=>distance(a.slot,y.slot)-distance(b.slot,y.slot))[0];if(z)status(x,z,"burn",whole(has(y,"burn",t)*.75),5,t,false)}if(y.trainer===2)alive(y.side).forEach(a=>a.atk+=5);rec(t,x,y,0,"KO")}if(!dot&&x&&x.health>0&&has(x,"lifesteal",t))heal(x,x,d*has(x,"lifesteal",t)/100,t);let thorns=y.effect("reflect")+y.effect("thorns")+has(y,"reflect",t)+has(y,"thorns",t);if(reflect&&!dot&&x&&x.health>0&&thorns>0){if(frontSlot(y.slot)&&useSyn(y.side,"thornwall"))thorns*=1.3;hit(y,x,thorns,t,"reflect",false)}return true}
function heal(x,y,n,t){if(!y||y.health<=0)return;let factor=x.trainer===11?1.4:1;if(x.role==="healer"&&y.health<y.max&&useSyn(x.side,"purity"))factor*=1.2;let v=Math.max(0,Math.min(y.max-y.health,whole(n*factor+x.effect("heal"))));y.health+=v;stats[x.key].heal+=v;rec(t,x,y,v,"heal");if(v>0&&y.shield<y.max&&useSyn(x.side,"bulwark")){let n=Math.min(y.max-y.shield,whole(v*.25));y.shield+=n;stats[x.key].shield+=n;rec(t,x,y,n,"shield")}}
function target(x,t=0){let l=alive(1-x.side),visible=l.filter(z=>!has(z,"stealth",t));if(visible.length)l=visible;let taunter=l.find(z=>has(z,"taunt",t));if(taunter)return taunter;return l.sort((a,b)=>(x.role==="assassin"?depth(b.slot)-depth(a.slot):depth(a.slot)-depth(b.slot))||Number(lane(a.slot)!==lane(x.slot))-Number(lane(b.slot)!==lane(x.slot))||a.health-b.health||a.slot-b.slot)[0]}
if(boss&&team[1][1])stats["1:1"].name=boss.name;
const snapshot=(x,t)=>statSnapshot(x,t,has,qualified[x.side].includes("laststand"));const initial=Object.fromEntries(team.flat().filter(Boolean).map(x=>{let v=snapshot(x,0);return [x.key,{...v,hp:v.maxHealth}]})),lastStats=Object.fromEntries(team.flat().filter(Boolean).map(x=>[x.key,snapshot(x,0)]));
for(let x of team.flat().filter(Boolean))for(let [k,v] of Object.entries(x.st))rec(0,x,x,v.v,k,{statusUntil:v.end,stacks:v.v});
// Cooldown schedules are independent of the capped combat log; exact engine deadlines, not inferred animations.
let charges={};function recordCharge(x,t){let list=charges[x.key]??=[],last=list.at(-1),entry={t,start:x.chargeStart,ready:x.at};if(!last||last.start!==entry.start||last.ready!==entry.ready)list.push(entry)}for(let x of team.flat().filter(Boolean))recordCharge(x,0);
// Resolve signatures via the authoritative combat helpers.
function castSignature(x,original,power,t){
  const list=signatureInfo(x,power,x.trainer,x.effect("abilityAmp"));if(!list.length||x.health<=0)return;
  for(const a of list){
    const own=alive(x.side),foes=alive(1-x.side),primary=original?.health>0?original:target(x,t);
    const pool=a.friendly?own:foes;let targets=[];
    switch(a.target){
      case"self":targets=[x];break;
      case"all":targets=pool;break;
      case"front":targets=own.filter(z=>frontSlot(z.slot));break;
      case"near":targets=a.friendly?own.filter(z=>distance(z.slot,x.slot)<=1):primary?[foes.filter(z=>z!==primary).sort((b,c)=>distance(b.slot,primary.slot)-distance(c.slot,primary.slot)||b.slot-c.slot)[0]||primary]:[];break;
      case"column":targets=primary?foes.filter(z=>depth(z.slot)===depth(primary.slot)):[];break;
      case"rear":targets=foes.slice().sort((b,c)=>depth(c.slot)-depth(b.slot)||b.slot-c.slot).slice(0,1);break;
      case"weak":targets=pool.slice().sort((b,c)=>b.health/b.max-c.health/c.max||b.slot-c.slot).slice(0,1);break;
      case"strong":targets=pool.slice().sort((b,c)=>c.atk-b.atk||b.slot-c.slot).slice(0,1);break;
      default:targets=primary?[primary]:[];
    }
    for(const z of targets){
      if(x.health<=0)break;if(!z||z.health<=0)continue;
      const {kind,amount,duration}=a;
      switch(kind){
        case"strike":hit(x,z,amount,t,"bolt");break;
        case"shield":{const n=Math.max(0,Math.min(z.max-z.shield,amount));z.shield+=n;stats[x.key].shield+=n;rec(t,x,z,n,"shield");break}
        case"heal":heal(x,z,amount,t);break;
        case"advance":z.at=Math.max(t+.25,z.at-amount);recordCharge(z,t);break;
        case"delay":z.at=Math.max(t+.25,z.at)+amount;recordCharge(z,t);break;
        case"cleanse":{const k=[...hostile].find(k=>has(z,k,t));if(k){delete z.st[k];rec(t,x,z,0,"cleanse",{clear:k})}break}
        default:status(x,z,kind,amount,duration,t,true,true);
      }
      rec(t,x,z,0,"signature",{signature:kind,target:a.target});
    }
  }
}
let phase2=false;let duration=0;for(let tick=1;tick<=240;tick++){let t=tick/4;duration=t;if(!alive(0).length||!alive(1).length)break;for(const x of team.flat().filter(z=>z&&z.health>0)){if(x.st.doom&&x.st.doom.end<=t){let d=x.st.doom,src=team.flat().find(z=>z?.key===d.source);delete x.st.doom;rec(t,src,x,0,"doom expired",{clear:"doom"});hit(src,x,d.v,t,"doom",false)}}if(boss){let x=team[1][1];if(x?.health>0){if(boss.id==="star"&&!phase2&&x.health<=x.max*.5){phase2=true;status(x,x,"invulnerability",1,2,t);rec(t,x,x,0,"boss: Eclipse")}if(tick%(e.modifiers?.includes("Empowered")?12:20)===0){let foes=alive(0).sort((a,b)=>a.health/a.max-b.health/b.max);rec(t,x,x,0,"boss: "+boss.mechanic);switch(boss.id){case"root":heal(x,alive(1).sort((a,b)=>a.health/a.max-b.health/b.max)[0],x.atk*.6,t);status(x,x,"reflect",5,4,t);break;case"pyre":foes.forEach(y=>status(x,y,"burn",4,4,t));break;case"frost":status(x,foes[0],"freeze",1,1.5,t);let before=x.shield;x.shield=Math.min(x.max,x.shield+14);rec(t,x,x,x.shield-before,"shield");break;case"abyss":foes.slice(0,2).forEach(y=>{status(x,y,"poison",4,5,t);status(x,y,"curse",15,4,t)});break;case"clock":alive(1).forEach(y=>{status(x,y,"haste",3,4,t);y.at=Math.max(t+.25,y.at-.5)});foes.slice(0,3).forEach(y=>hit(x,y,x.atk*.4,t,"chain"));break;case"star":foes.forEach(y=>hit(x,y,x.atk*.4,t,"starfall"));break}}}}if(e.modifiers?.includes("Relentless")&&tick%40===0)for(let x of alive(1))status(x,x,"strength",20,5,t);let order=tick%2?[0,1]:[1,0];for(let side of order)for(let x of [...alive(side)]){if(x.health<=0)continue;if(tick%4===0){for(let k of ["burn","poison","bleed"])if(has(x,k,t)){let src=team.flat().find(z=>z?.key===x.st[k].source);hit(src,x,has(x,k,t),t,k,false)}if(has(x,"regen",t))heal(x,x,has(x,"regen",t)*(x.health<x.max&&useSyn(x.side,"renewal")?1.3:1),t);if(t>35)hit(null,x,(t-35)*2,t,"sudden",false)}if(x.health<=0||has(x,"freeze",t)||has(x,"stun",t))continue;let y=target(x,t);if(!y)continue;let power=attackPower(x,t,has,x.health<x.max*.5&&useSyn(side,"laststand"));if(t>=x.next){let crit=r()<(.08+x.effect("crit")+(x.ability==="crit"?.22:0));if(r()<has(x,"blind",t)/100)rec(t,x,y,0,"miss");else if(hit(x,y,power*(crit?1.75:1),t,crit?"crit":"hit")){for(let [k,d] of Object.entries({burn:4,poison:5,bleed:5,shock:4,stun:1,blind:4,weakness:4,doom:4,freeze:1,silence:2,slow:4,curse:4,vulnerability:4})){let v=x.effect(k);if(v)status(x,y,k,v,d,t)}if(x.effect("drain"))heal(x,x,power*x.effect("drain"),t);}x.next=t+Math.max(.4,1.6-x.effect("speed")+has(x,"slow",t)*.1-has(x,"haste",t)*.1)}if(x.health<=0||t<x.at||has(x,"silence",t))continue;x.chargeStart=t;x.at=t+Math.max(.5,x.cd*(1-has(x,"overcharge",t)/100));recordCharge(x,t);stats[x.key].casts++;let allies=alive(side),weak=allies.sort((a,b)=>a.health/a.max-b.health/b.max)[0],foes=alive(1-side),q=power*(x.trainer===10?1.25:1);y=target(x,t);rec(t,x,y,0,"cast");if(has(x,"multicast",t))hit(x,y,q*.65,t,"echo");if(x.element==="Cosmic"&&y?.health>0&&useSyn(side,"astral"))hit(x,y,q*.45,t,"echo");let v=abilityValues(x,power,x.trainer,x.effect("abilityAmp"));switch(x.ability){
case"burn":status(x,y,"burn",v.amount,v.duration,t);break;case"spread":foes.slice(0,v.targets).forEach(z=>status(x,z,"burn",v.amount,v.duration,t));break;case"poison":status(x,y,"poison",v.amount,v.duration,t);break;case"curse":status(x,y,"curse",v.amount,v.duration,t);break;case"shield":{let n=Math.min(weak.max-weak.shield,whole(v.amount));weak.shield+=n;stats[x.key].shield+=n;rec(t,x,weak,n,"shield");break}case"heal":heal(x,weak,v.amount,t);break;case"regen":status(x,weak,"regen",v.amount,v.duration,t);break;case"reflect":status(x,x,"reflect",v.amount,v.duration,t);break;case"haste":allies.filter(z=>distance(z.slot,x.slot)<=v.radius).forEach(z=>{status(x,z,"haste",v.amount,v.duration,t);z.at=Math.max(t+.25,z.at-v.advance)});break;case"freeze":status(x,y,"freeze",v.amount,v.duration,t);break;case"slow":status(x,y,"slow",v.amount,v.duration,t);break;case"silence":status(x,y,"silence",v.amount,v.duration,t);break;case"cleanse":allies.forEach(z=>{for(let k of hostile)if(z.st[k]){delete z.st[k];rec(t,x,z,0,"cleanse",{clear:k})}if(v.wardDuration>0)status(x,z,"ward",1,v.wardDuration,t)});break;case"chain":foes.slice(0,v.targets).forEach(z=>hit(x,z,v.amount,t,"chain"));break;case"crit":hit(x,y,v.amount,t,"crit");break;case"drain":hit(x,y,v.amount,t);heal(x,x,v.heal,t);break;case"grow":x.atk+=v.attack;hit(x,y,v.amount,t);break;case"revive":{let z=team[side].find(z=>z&&z.health<=0&&!z.revived);if(z){z.revived=true;z.health=whole(z.max*(useSyn(side,"afterlife")?v.synergyFraction:v.fraction));z.st={};rec(t,x,z,z.health,"revive",{clearAll:true})}else heal(x,weak,v.amount,t);break}case"summon":{let slot=team[side].findIndex(z=>!z);if(slot>=0){let max=v.hp+(useSyn(side,"gravepact")?v.synergyHp:0),z={...x,key:side+":"+slot,slot,name:"Wisp minion",ability:"burst",passiveDisabled:true,health:max,max,atk:v.attack,armor:v.armor,shield:0,next:t+.5,at:t+5,cd:6,chargeStart:t,st:{},effect:()=>0};team[side][slot]=z;recordCharge(z,t);stats[z.key]={name:z.name,damage:0,heal:0,shield:0,casts:0,kills:0,crit:0,summons:0};stats[x.key].summons++;rec(t,x,z,max,"summon",{id:x.id,max,name:"Wisp minion",stats:snapshot(z,t)})}break}case"multicast":hit(x,y,v.amount,t,"bolt");hit(x,target(x,t),v.amount,t,"bolt");break;default:hit(x,y,v.amount,t,"burst")}
castSignature(x,y,power,t);
if(x.health>0){let p=passiveInfo(x);if(p&&["castArmor","castShield","castHeal","castWard","thirdBolt"].includes(p.kind)&& (p.kind!=="thirdBolt"||stats[x.key].casts%3===0)){let recipients=p.target==="adjacent"?alive(side).filter(z=>distance(z.slot,x.slot)<=1):[p.target==="weak"?alive(side).sort((a,b)=>a.health/a.max-b.health/b.max)[0]:x];if(p.kind==="castArmor")status(x,x,"armor",p.amount,4,t);else if(p.kind==="thirdBolt"){let foe=target(x,t);if(foe)hit(x,foe,power*p.amount/100,t,"bolt")}else for(let z of recipients.filter(Boolean)){if(p.kind==="castShield"){let n=Math.min(z.max-z.shield,p.amount);z.shield+=n;stats[x.key].shield+=n;rec(t,x,z,n,"shield")}else if(p.kind==="castHeal")heal(x,z,p.amount,t);else status(x,z,"ward",1,p.amount,t)}stats[x.key].passives=(stats[x.key].passives||0)+1;rec(t,x,x,0,"passive",{passive:p.name})}}
}
for(let x of team.flat().filter(Boolean)){recordCharge(x,t);let now=snapshot(x,t),old=lastStats[x.key];if(old){let changes=statChanges(old,now);if(changes.length)rec(t,x,x,0,"stat",{stats:now,changes})}lastStats[x.key]=now}
}
let hp=team.map((_,i)=>Math.round(alive(i).reduce((n,x)=>n+x.health,0)));let win=hp[0]>hp[1];if(win&&useSyn(0,"dusk"))rec(duration,null,null,4,"synergy: Dusk Economy");return{win,hp,duration,log,stats,initial,charges,synergies:triggered.map(x=>[...x]),qualified,boss:boss?.id||null}}
function fight(s){if(s.phase!=="prep"||!s.team.slice(0,6).some(Boolean))return null;let enemy=scaleOpponent(enhanceEndless(bossTeam(s.seed+":enemy:"+s.day,s.day,s.region,s.mode)||ai(s.seed+":enemy:"+s.day,s.day,s.region,s.mode,s.packIds),s),s.region,endlessDifficulty(s)),result=battle(s,enemy,s.seed+":battle:"+s.day);s.pending={enemy,result};s.phase="result";return s.pending}
function settle(s){if(s.phase!=="result"||!s.pending)return false;syncEconomy(s);let b=s.pending.result;if(b.win){s.wins++;if(b.boss){s.gold=Math.min(999999,s.gold+10);grant(s,"equip",Math.floor(rand(s)*equipment.length),true)}if(b.synergies?.[0]?.includes("dusk"))s.gold=Math.min(999999,s.gold+4)}else s.lives=Math.max(0,s.lives-(s.day<3?1:s.day<5?2:3));s.history.push({day:s.day,win:b.win,hp:b.hp,duration:b.duration,focus:s.pending.enemy.focus,boss:b.boss||null,synergies:b.synergies?.[0]||[]});delete s.pending;if(!s.lives){s.phase=s.second?"defeat":"chance";return true}if(s.wins>=10&&!["Endless","Sandbox"].includes(s.mode)){s.phase="victory";return true}next(s);return true}
function next(s){syncEconomy(s);let income=incomeBreakdown(s,!!s.history.at(-1)?.win,s.trainer===4?2*Math.floor(rand(s)*7):0);s.gold=Math.min(999999,s.gold+income.total);s.day++;syncEconomy(s);s.free=s.trainer===12||s.trainer===0&&s.mode!=="Draft"?1:0;s.draft=0;s.phase=s.day%3===0?"encounter":"prep";if(!s.frozen)refresh(s);else reconcileShop(s);s.frozen=false}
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
function encounterInfo(s){let r=rng(s.seed+":encounter:"+s.day+":"+s.region),roll=r();return roll<.25?regionalEncounters[s.region]:encounters[Math.min(encounters.length-1,Math.floor((roll-.25)/.75*encounters.length))]}
function canEncounter(s,choice){let opt=encounterInfo(s)[2][choice];if(s.phase!=="encounter"||!opt)return false;let [_,k,v]=opt;if(k==="life")return s.lives<10;if(k.startsWith("risk"))return s.lives>1&&(!["riskattack","riskstrong"].includes(k)||s.team.slice(0,6).some(Boolean));if(k==="shop")return s.gold>=v&&canGrant(s,"item",23);if(k==="buyitem")return s.gold>=8;if(k==="buygear"||k==="gamble")return s.gold>=v;if(k.startsWith("team")||k==="strongattack")return s.team.slice(0,6).some(Boolean);return true}
function encounter(s,choice){if(!canEncounter(s,choice))return false;let [_,k,v]=encounterInfo(s)[2][choice],targets=s.team.slice(0,6).filter(Boolean),strong=()=>targets.slice().sort((a,b)=>creatures[b.id].attack+b.attack-creatures[a.id].attack-a.attack)[0],gain=n=>s.gold=Math.min(999999,s.gold+n),give=(kind,id,spent=0)=>grant(s,kind,id,true,spent),gear=()=>give("equip",Math.floor(rand(s)*equipment.length)),boost=(a,key,n)=>{a[key]=Math.min(100000,a[key]+n)};
if(k==="gold")gain(v);else if(k==="life")s.lives++;else if(k==="free")s.free+=v;else if(k==="item")give("item",v);else if(k==="gear")gear();else if(k==="buygear"){s.gold-=v;gear()}else if(k==="buyitem"){s.gold-=8;give("item",v,8)}else if(k==="gamble"){s.gold-=v;gain(Math.floor(rand(s)*(v*4+1)))}else if(k==="shop"){s.gold-=v;grant(s,"item",23)}else if(k==="strongattack")boost(strong(),"attack",v);else if(k.startsWith("team"))targets.forEach(u=>boost(u,k.slice(4),v));else if(k.startsWith("risk")){s.lives--;if(k==="riskgear")gear();if(k==="riskitem")give("item",v);if(k==="riskgold")gain(v);if(k==="riskattack")targets.forEach(u=>boost(u,"attack",v));if(k==="riskstrong")boost(strong(),"attack",v)}
s.phase="prep";migrate(s);return true}
function chance(s,accept){if(s.phase!=="chance")return false;if(accept){s.second=true;s.lives=3;next(s)}else s.phase="defeat";return true}
function canEndless(s){return !!s&&s.mode==="Classic"&&s.phase==="victory"&&s.wins>=10&&s.lives>0}
function endless(s){if(!canEndless(s))return false;s.originMode="Classic";s.endlessBaseline={wins:s.wins,battles:s.history.length};s.mode="Endless";s.recorded=false;next(s);return true}
function valid(s,legacy=false){const known=id=>!!creatures[id]||legacy&&removedCreatureId(id);return s&&s.v===1&&(s.packIds===undefined||validPackIds(s.packIds))&&typeof s.seed==="string"&&Number.isSafeInteger(s.counter)&&s.counter>=0&&Number.isSafeInteger(s.gold)&&s.gold>=0&&s.gold<=999999&&Number.isInteger(s.day)&&s.day>0&&Number.isInteger(s.trainer)&&!!trainers[s.trainer]&&Number.isInteger(s.region)&&!!regions[s.region]&&savedModes.includes(s.mode)&&Array.isArray(s.team)&&s.team.length===12&&s.team.every(u=>u===null||(Number.isInteger(u.id)&&known(u.id)&&["attack","defense","hp"].every(k=>Number.isFinite(u[k])&&u[k]>=0&&u[k]<=100000)&&(u.spent===undefined||Number.isSafeInteger(u.spent)&&u.spent>=0)&&Number.isInteger(u.equip)&&u.equip>=-1&&u.equip<equipment.length))&&Array.isArray(s.shop)&&s.shop.length===6&&s.shop.every(o=>!o||Number.isInteger(o.price)&&o.price>=0&&Number.isInteger(o.id)&&(o.kind==="unit"?known(o.id):!!({item:items,equip:equipment}[o.kind]?.[o.id])))&&Array.isArray(s.inventory)&&s.inventory.every(o=>!!({item:items,equip:equipment}[o.kind]?.[o.id]))&&(s.blessings===undefined||(s.blessings&&typeof s.blessings==="object"&&!Array.isArray(s.blessings)&&Object.entries(s.blessings).every(([key,v])=>/^(item|equip):\d+$/.test(key)&&Number.isSafeInteger(v)&&v>0&&v<=auraLimit(key.split(":")[0],Number(key.split(":")[1]))&&!!(key.startsWith("item:")?items:equipment)[Number(key.split(":")[1])])))&&Array.isArray(s.history)&&Array.isArray(s.discovered)&&["prep","result","chance","defeat","victory","encounter"].includes(s.phase)&&Number.isInteger(s.lives)&&s.lives>=0&&s.lives<=10&&Number.isInteger(s.wins)&&s.wins>=0&&(s.phase!=="result"||s.pending?.result?.log&&s.pending?.enemy?.team)}
return{signatureInfo,abilityName,flatHealthBonus,rerollCost,victoryBonus,resaleRate,itemPrice,creaturePacks,drawPacks,startExpedition,validPackIds,packCreature,runCreatures,packNames,endlessModifiers,enhanceEndless,relicRarity,relicPrice,relicSets,activeRelicSets,arrangeTeam,formationOrder,depth,lane,distance,positionName,passiveInfo,describePassive,trainerIds,selectableTrainer,regionDifficulties,regionDifficulty,scaleOpponent,ownedFamily,whole,statLabels,openingStats,creatureStats,preparationStats,statChanges,formatDuration,abilityValues,abilityPreview,describeAbility,completedFamilies,recruitEligible,reconcileShop,automaticTier,shopTier,nextTierDay,shopOdds,recruitWeight,endlessRound,endlessDifficulty,creaturePrice,investedGold,sellValue,auraLimit,stockEligible,baseIncome,incomeBreakdown,syncEconomy,purchasePreview,canBuy,canGrant,grant,migrate,autoMerge,effectValue,itemScope,auraEntries,auraCount,synergies,synergyIds,bosses,bossFor,bossTeam,types,creatures,catalog,removedCreatureId,migrateRemoved,activeFamilyIds,activeCreatures,activeCreature,activeCollectionCount,rarity,ability,trainers,regions,equipment,items,modes,statusInfo,apexOptions,awaken,describeItem,encounters,regionalEncounters,encounterInfo,canEncounter,rng,start,unit,refresh,buy,sell,move,merge,use,reroll,upgrade,ai,battle,fight,settle,encounter,chance,canEndless,endless,valid};
})();
