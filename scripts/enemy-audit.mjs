// Same seeds on every biome, same days. Team power is a descriptive index, not win probability.
import {E} from "../engine.mjs";
const n=Math.max(1,Math.min(60,Number(process.argv[2])||12));
const round=v=>+v.toFixed(1),avg=a=>round(a.reduce((t,x)=>t+x,0)/a.length);
const quant=(a,q)=>[...a].sort((a,b)=>a-b)[Math.round((a.length-1)*q)];
const rows=[];
for(let seed=0;seed<n;seed++)for(let day=1;day<=30;day++)for(let r=0;r<6;r++){
 const key="roster-study:"+seed+":enemy:"+day;
 for(const type of ["normal",...(day%5===0?["boss"]:[])]){
  let e=type==="normal"?E.ai(key,day,r,"Classic"):E.bossTeam(key,day,r,"Classic");
  const earned=e.team.slice(0,6).filter(Boolean).reduce((t,u)=>t+(u.attack||0)+(u.defense||0)+(u.hp||0)*.1,0);
  e=E.expeditionOpponent?E.expeditionOpponent(e,{day,region:r,mode:"Classic"}):E.scaleOpponent(e,r,E.expeditionPressure({day,mode:"Classic"}));
  const a=e.team.slice(0,6).flatMap((u,s)=>u?[{c:E.creatures[u.id],u,z:E.openingStats(e,u,s)}]:[]);
  const sum=f=>a.reduce((t,k)=>t+f(k),0),power=sum(({z})=>z.attack*1.5+z.armor*.65+(z.health+z.shield*.5)*.12);
  rows.push({seed,day,r,type,slots:a.length,rank:sum(k=>E.rarity.indexOf(k.c.rarity)+1)/a.length,
   investment:earned,roles:new Set(a.map(k=>k.c.role)).size,
   synergies:E.synergyIds(e).length,power:round(power)});
 }
}
for(const type of ["normal","boss"])for(let d=1;d<=30;d++){const s=rows.filter(x=>x.type===type&&x.day===d);if(!s.length)continue;
 console.log(JSON.stringify({type,day:d,n:s.length,slotsMin:Math.min(...s.map(x=>x.slots)),slots:avg(s.map(x=>x.slots)),rank:avg(s.map(x=>x.rank)),roles:avg(s.map(x=>x.roles)),investment:avg(s.map(x=>x.investment)),synergies:avg(s.map(x=>x.synergies)),powerP10:quant(s.map(x=>x.power),.1),powerP50:quant(s.map(x=>x.power),.5),powerP90:quant(s.map(x=>x.power),.9)}))}
