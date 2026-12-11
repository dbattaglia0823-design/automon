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
// Finish is independent of animation frames, sound, and the capped event log.
// Modern results carry authoritative final state; legacy results drain their
// remaining events. Mark terminal before callbacks to prevent reentrant skips.
export function finishPlayback(b,apply,restore=null,onError=null){
  if(!b||b.complete)return false;
  const result=b.p.result;
  b.complete=true;b.paused=false;b.time=result.duration;
  resetPlaybackClock(b);
  let restored=false;
  if(result.final&&restore){try{restore(b,result.final);restored=true}catch(e){onError?.(e)}}
  if(!restored){
    for(;b.index<result.log.length;b.index++){
      try{apply(b,result.log[b.index])}catch(e){onError?.(e)}
    }
  }
  b.index=result.log.length;
  return true;
}
