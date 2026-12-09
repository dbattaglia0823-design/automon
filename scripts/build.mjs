import {mkdir,copyFile,readFile,writeFile} from "node:fs/promises";
import {deflateSync} from "node:zlib";
const files=["index.html","style.css","engine.mjs","art.mjs","game.mjs","manifest.webmanifest","icon.svg","sw.js"];
await mkdir("dist",{recursive:true});for(const f of files)await copyFile(f,"dist/"+f);
function crc(b){let c=0xffffffff;for(let x of b){c^=x;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^0xffffffff)>>>0}
function chunk(name,b){let n=Buffer.from(name),len=Buffer.alloc(4),sum=Buffer.alloc(4);len.writeUInt32BE(b.length);sum.writeUInt32BE(crc(Buffer.concat([n,b])));return Buffer.concat([len,n,b,sum])}
function polygon(x,y,p){let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside}return inside}
function icon(size){let rows=Buffer.alloc(size*(1+size*3)),star=Array.from({length:10},(_,i)=>{let a=-Math.PI/2+i*Math.PI/5,r=i%2?.155:.34;return[.5+r*Math.cos(a),.5+r*Math.sin(a)]}),shield=[[.5,.08],[.85,.29],[.78,.73],[.5,.93],[.22,.73],[.15,.29]];for(let y=0;y<size;y++)for(let x=0;x<size;x++){let u=x/size,v=y/size,rr=Math.hypot(u-.5,v-.5),pix=[Math.round(38-rr*24),Math.round(48-rr*30),Math.round(67-rr*38)];if(polygon(u,v,shield))pix=[26,34,49];if(polygon(u,v,star))pix=[230,190,113];if(Math.abs(u-.5)*1.6+Math.abs(v-.5)<.155)pix=[56,81,109];let i=y*(1+size*3)+1+x*3;rows.set(pix,i)}let h=Buffer.alloc(13);h.writeUInt32BE(size);h.writeUInt32BE(size,4);h[8]=8;h[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",h),chunk("IDAT",deflateSync(rows)),chunk("IEND",Buffer.alloc(0))])}
for(const [name,n] of [["icon-192.png",192],["icon-512.png",512],["apple-touch-icon.png",180]]){await writeFile("dist/"+name,icon(n));files.push(name)}
const sw=await readFile("sw.js","utf8");for(const f of files.filter(f=>f!=="sw.js"))if(!sw.includes('"./'+f+'"'))throw Error("Missing cache asset: "+f);
await writeFile("dist/.nojekyll","");
console.log("Built "+files.length+" local runtime assets");