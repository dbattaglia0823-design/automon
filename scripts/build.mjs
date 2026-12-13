import {mkdir,copyFile,readFile,writeFile} from "node:fs/promises";
import {illustratedIds,illustratedTrainerIds,illustratedEquipmentIds,illustratedItemIds,illustratedBossIds} from "../art.mjs";
const files=["index.html","style.css","engine.mjs","art.mjs","game.mjs","playback.mjs","manifest.webmanifest","icon.svg","sw.js","icon-192.png","icon-512.png","apple-touch-icon.png"];
files.push(...illustratedIds.map(id=>"assets/creatures/"+String(id).padStart(3,"0")+".webp"));
files.push(...illustratedTrainerIds.map(id=>"assets/trainers/"+String(id).padStart(3,"0")+".webp"));
await mkdir("dist/assets/creatures",{recursive:true});
await mkdir("dist/assets/bosses",{recursive:true});
files.push(...illustratedBossIds.map(id=>"assets/bosses/"+id+".webp"));
await mkdir("dist/assets/trainers",{recursive:true});
for(const [folder,ids] of [["equipment",illustratedEquipmentIds],["items",illustratedItemIds]]){await mkdir("dist/assets/"+folder,{recursive:true});files.push(...ids.map(id=>"assets/"+folder+"/"+String(id).padStart(3,"0")+".webp"));}
for(const f of files)await copyFile(f,"dist/"+f);
const sw=await readFile("sw.js","utf8");
for(const f of files.filter(f=>f!=="sw.js"))if(!sw.includes('"./'+f+'"'))throw Error("Missing cache asset: "+f);
for(const [f,size] of [["icon-192.png",192],["icon-512.png",512],["apple-touch-icon.png",180]]){let b=await readFile(f);if(b.readUInt32BE(0)!==0x89504e47||b.readUInt32BE(16)!==size||b.readUInt32BE(20)!==size)throw Error("Invalid PNG icon: "+f)}
// Both extended WebP (VP8X) and simple lossless WebP (VP8L) may carry alpha.
function validSprite(b,dimension=192){if(b.length<25||b.toString("ascii",0,4)!=="RIFF"||b.toString("ascii",8,12)!=="WEBP"||b.readUInt32LE(4)+8!==b.length)return false;const chunk=b.toString("ascii",12,16),size=b.readUInt32LE(16);if(size+20>b.length)return false;if(chunk==="VP8X")return size===10&&b.length>=30&&!!(b[20]&16)&&b.readUIntLE(24,3)+1===dimension&&b.readUIntLE(27,3)+1===dimension;if(chunk==="VP8L"){if(size<5||b[20]!==0x2f)return false;const bits=b.readUInt32LE(21);return (bits>>>29)===0&&!!(bits&(1<<28))&&(bits&0x3fff)+1===dimension&&((bits>>>14)&0x3fff)+1===dimension}return false}
for(const id of illustratedIds){let p="assets/creatures/"+String(id).padStart(3,"0")+".webp",b=await readFile(p);if(!validSprite(b))throw Error("Invalid transparent 192px sprite: "+p)}
for(const id of illustratedTrainerIds){const p="assets/trainers/"+String(id).padStart(3,"0")+".webp";if(!validSprite(await readFile(p)))throw Error("Invalid transparent 192px trainer sprite: "+p)}
for(const [folder,ids] of [["equipment",illustratedEquipmentIds],["items",illustratedItemIds]])for(const id of ids){const p="assets/"+folder+"/"+String(id).padStart(3,"0")+".webp";if(!validSprite(await readFile(p)))throw Error("Invalid transparent 192px icon: "+p)}
for(const id of illustratedBossIds){const p="assets/bosses/"+id+".webp";if(!validSprite(await readFile(p),384))throw Error("Invalid transparent 384px guardian sprite: "+p)}
await writeFile("dist/.nojekyll","");
console.log("Built "+files.length+" local runtime assets");
