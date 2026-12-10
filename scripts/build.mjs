import {mkdir,copyFile,readFile,writeFile} from "node:fs/promises";
const files=["index.html","style.css","engine.mjs","art.mjs","game.mjs","playback.mjs","manifest.webmanifest","icon.svg","sw.js","icon-192.png","icon-512.png","apple-touch-icon.png"];
await mkdir("dist",{recursive:true});
for(const f of files)await copyFile(f,"dist/"+f);
const sw=await readFile("sw.js","utf8");
for(const f of files.filter(f=>f!=="sw.js"))if(!sw.includes('"./'+f+'"'))throw Error("Missing cache asset: "+f);
for(const [f,size] of [["icon-192.png",192],["icon-512.png",512],["apple-touch-icon.png",180]]){let b=await readFile(f);if(b.readUInt32BE(0)!==0x89504e47||b.readUInt32BE(16)!==size||b.readUInt32BE(20)!==size)throw Error("Invalid PNG icon: "+f)}
await writeFile("dist/.nojekyll","");
console.log("Built "+files.length+" local runtime assets");
