// Presentation clock only; the deterministic engine owns combat outcomes.
export const battleSpeeds=Object.freeze([1,2,4]);
export function normalizeBattleSpeed(value){return battleSpeeds.includes(value)?value:Number.isFinite(value)?value<=1?1:value>=4?4:2:2}
export function resetPlaybackClock(b,now=null){b.last=now}
export function advancePlaybackClock(b,now,suspended=false){
  if(!Number.isFinite(now)||b.complete)return 0;
  const elapsed=b.last==null?0:Math.max(0,now-b.last);
  b.last=now;
  if(!b.paused&&!suspended)b.time=Math.min(b.p.result.duration,b.time+elapsed/1000*b.speed);
  return elapsed;
}
export function changePlaybackControl(b,action,now,suspended=false){
  if(!b||b.complete||action!=="pause"&&!battleSpeeds.includes(action))return false;
  advancePlaybackClock(b,now,suspended);
  if(action==="pause")b.paused=!b.paused;
  else {b.speed=action;b.paused=false}
  resetPlaybackClock(b,now);
  return true;
}
export function finishPlayback(b,apply){
  if(!b||b.complete)return false;
  for(;b.index<b.p.result.log.length;b.index++)apply(b,b.p.result.log[b.index]);
  b.time=b.p.result.duration;b.complete=true;b.paused=false;
  resetPlaybackClock(b);return true;
}
