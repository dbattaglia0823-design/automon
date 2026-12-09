import {mkdir,copyFile,readFile,writeFile} from "node:fs/promises";
const files=["index.html","style.css","engine.mjs","art.mjs","game.mjs","manifest.webmanifest","icon.svg","sw.js","icon-192.png","icon-512.png","apple-touch-icon.png"];
await mkdir("dist",{recursive:true});for(const f of files)await copyFile(f,"dist/"+f);
const sw=await readFile("sw.js","utf8");for(const f of files.filter(f=>f!=="sw.js"))if(!sw.includes('"./'+f+'"'))throw Error("Missing cache asset: "+f);
await writeFile("dist/.nojekyll","");
console.log("Built "+files.length+" local runtime assets");