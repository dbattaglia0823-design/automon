import test from "node:test";
import assert from "node:assert/strict";
import {battleSpeeds,normalizeBattleSpeed,resetPlaybackClock,advancePlaybackClock,changePlaybackControl,finishPlayback} from "../playback.mjs";
const fixture=()=>({p:{result:{duration:30,log:[{t:1,n:4},{t:5,n:6},{t:30,n:10}]}},time:0,last:null,paused:false,speed:1,index:0,complete:false});
test("only 1x, 2x and 4x; retired speeds normalize",()=>{assert.deepEqual(battleSpeeds,[1,2,4]);assert.equal(normalizeBattleSpeed(.5),1);assert.equal(normalizeBattleSpeed(8),4);assert.equal(normalizeBattleSpeed(NaN),2)});
test("elapsed playback time honors 1x, 2x, 4x including slow frames",()=>{let b=fixture();advancePlaybackClock(b,100);advancePlaybackClock(b,1100);assert.equal(b.time,1);assert.ok(changePlaybackControl(b,2,1100));advancePlaybackClock(b,2100);assert.equal(b.time,3);assert.ok(changePlaybackControl(b,4,2100));advancePlaybackClock(b,3100);assert.equal(b.time,7);assert.equal(changePlaybackControl(b,8,3100),false);assert.equal(b.speed,4)});
test("pause, resume, speed selection, modal and visibility suspension do not catch up hidden time",()=>{let b=fixture();advancePlaybackClock(b,0);changePlaybackControl(b,"pause",1000);assert.equal(b.time,1);advancePlaybackClock(b,6000);assert.equal(b.time,1);changePlaybackControl(b,4,6000);advancePlaybackClock(b,6500);assert.equal(b.time,3);changePlaybackControl(b,"pause",6500);changePlaybackControl(b,"pause",10000);advancePlaybackClock(b,10500);assert.equal(b.time,5);resetPlaybackClock(b);advancePlaybackClock(b,20000,true);advancePlaybackClock(b,30000,true);assert.equal(b.time,5);resetPlaybackClock(b);advancePlaybackClock(b,40000);advancePlaybackClock(b,40500);assert.equal(b.time,7)});
test("skip while paused applies remaining events exactly once and reaches identical final state",()=>{let b=fixture(),seen=[4];b.index=1;b.time=2;b.paused=true;assert.ok(finishPlayback(b,(_,e)=>seen.push(e.n)));assert.deepEqual(seen,[4,6,10]);assert.equal(b.time,30);assert.equal(b.complete,true);assert.equal(b.paused,false);assert.equal(finishPlayback(b,()=>{throw Error("duplicate")}),false);assert.equal(changePlaybackControl(b,4,500),false);advancePlaybackClock(b,100000);assert.equal(b.time,30);let c=fixture(),all=[];assert.ok(finishPlayback(c,(_,e)=>all.push(e.n)));assert.deepEqual(all,seen)});

test("instant skip uses final state without replaying the capped event log",()=>{
 const b=fixture();b.p.result.final={"0:0":{stats:{health:123}}};b.p.result.log=Array.from({length:2500},()=>({t:10}));b.paused=true;
 let restores=0;
 assert.ok(finishPlayback(b,()=>{throw Error("must not replay")},(state,final)=>{restores++;state.hp=final["0:0"].stats.health;assert.equal(finishPlayback(state,()=>{}),false)}));
 assert.equal(restores,1);assert.equal(b.hp,123);assert.equal(b.index,2500);assert.equal(b.time,30);assert.ok(b.complete);
});
test("legacy skip completes despite a malformed animation event or restore failure",()=>{
 const b=fixture(),seen=[],errors=[];b.p.result.final={};
 assert.ok(finishPlayback(b,(_,e)=>{if(e.n===5)throw Error("bad animation");seen.push(e.n)},()=>{throw Error("bad snapshot")},e=>errors.push(e.message)));
 assert.deepEqual(seen,[4,6,10]);assert.deepEqual(errors,["bad snapshot"]);assert.equal(b.index,3);
 const c=fixture();assert.ok(finishPlayback(c,(_,e)=>{if(e.n===6)throw Error("bad event");seen.push(e.n)},null,e=>errors.push(e.message)));assert.ok(c.complete);assert.equal(errors.at(-1),"bad event");
});
