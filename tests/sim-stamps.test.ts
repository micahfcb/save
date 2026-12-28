import assert from "node:assert/strict";
import { test } from "node:test";
import type { V3 } from "../src/contract.ts";
import { POST_RACK, postDock } from "../src/sim/bosses/stamps.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { active, flatDist, partnerOf, setAct, type World } from "../src/sim/world.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const boss=(w:World)=>w.state.boss!;
const part=(w:World,id:string)=>boss(w).parts!.find(p=>p.id===id)!;
function start(bossStage:1|2|3=1,seed=7,losses=0){
  const w=createWorld(setup({world:"postoffice",seed,losses,from:{wave:3,bossStage}}));
  run(w,11,{},()=>w.state.phase==="boss");
  assert.equal(w.state.phase,"boss");
  return w;
}
function at(w:World,p:V3){put(active(w),p[0],p[2]);}
function pick(w:World,i:number):void {
  const pos=part(w,"parcel"+i).pos;
  at(w,[pos[0],0,pos[2]+.56]);
  run(w,.14);
  run(w,.45,{grab:true},()=>boss(w).x.carry===i);
  assert.equal(boss(w).x.carry,i);
  assert.equal(part(w,"parcel"+i).act,"held");
}
function send(w:World,i:number):void {
  run(w,.14);
  at(w,postDock(part(w,"door"+i)));
  run(w,.45,{grab:true},()=>["stamp","return"].includes(boss(w).act));
  assert.ok(["stamp","return"].includes(boss(w).act));
}

test("the partner carries and delivers a parcel in the intro without spending a match",()=>{
  const w=createWorld(setup({world:"postoffice",from:{wave:3,bossStage:1}}));
  const demo=run(w,11,{},()=>w.state.phase==="boss");
  const cues=demo.all.flatMap(({e})=>e.type==="boss"?[e.what]:[]);
  assert.ok(cues.includes("pick")&&cues.includes("route")&&cues.includes("deliver"));
  assert.equal(boss(w).x.done,0);
  assert.equal(boss(w).x.carry,-1);
  assert.equal(part(w,"parcel0").act,"loose");
  assert.equal(part(w,"parcel1").act,"loose");
});

test("the wrong door returns the parcel and keeps a previous delivery",()=>{
  const w=start(2),b=boss(w);
  pick(w,0);send(w,0);
  run(w,1.81,{},()=>b.act==="delivery");
  assert.equal(b.x.done,1);
  assert.equal(part(w,"parcel0").act,"off");
  const old=[...part(w,"parcel1").pos] as V3;
  pick(w,1);send(w,2);
  assert.equal(b.act,"return");
  assert.equal(part(w,"door2").act,"wrong");
  assert.equal(b.x.done,1);
  run(w,.46);
  assert.ok(flatDist(part(w,"parcel1").pos,old)>1);
  const returns=run(w,1.15,{},()=>b.act==="delivery");
  assert.equal(b.x.done,1);
  assert.ok(flatDist(part(w,"parcel1").pos,old)<.02);
  assert.ok(returns.all.some(({e})=>e.type==="boss"&&e.what==="return"));
  pick(w,1);send(w,1);
  run(w,1.89,{},()=>b.act==="delivery");
  assert.equal(b.x.done,3);
});

test("the rack turns the physical holes and their route after a match",()=>{
  const w=start(2),b=boss(w),d=part(w,"door1"),before=[...d.pos] as V3,initial=d.heading;
  const line=part(w,"string1"),old=[...line.pos] as V3;
  pick(w,0);send(w,0);
  run(w,.81,{},()=>b.act==="turn");
  assert.equal(b.act,"turn");
  assert.equal(part(w,"rack").act,"turn");
  run(w,.39);
  assert.ok(flatDist(d.pos,before)>.6);
  assert.notEqual(d.heading,initial);
  assert.ok(Math.abs(flatDist(d.pos,POST_RACK)-3.4)<1e-8);
  run(w,.83,{},()=>b.act==="delivery");
  assert.ok(flatDist(line.pos,old)>.26);
  assert.equal(d.act,"ready");
  assert.equal(b.x.done,1);
  assert.equal(part(w,"parcel0").act,"off");
});

test("the heavy parcel appears last and a nearby partner joins its carry",()=>{
  const w=start(3),b=boss(w);
  assert.equal(part(w,"parcel2").act,"off");
  pick(w,0);send(w,0);run(w,1.8,{},()=>b.act==="delivery");
  assert.equal(part(w,"parcel2").act,"off");
  pick(w,1);send(w,1);run(w,1.8,{},()=>b.act==="delivery");
  assert.equal(b.x.done,3);
  assert.equal(part(w,"parcel2").act,"heavy");
  pick(w,2);
  assert.equal(b.x.boxed,1);
  assert.equal(b.act,"box");
  const mate=partnerOf(w)!;
  put(mate,active(w).pos[0]+2.1,active(w).pos[2]);
  const lift=run(w,.12);
  assert.equal(b.x.assist,1);
  assert.ok(lift.all.some(({e})=>e.type==="boss"&&e.what==="heavy"));
  send(w,2);
  run(w,.9,{},()=>b.act==="unpack");
  assert.equal(b.act,"unpack");
  assert.equal(b.x.boxed,0);
  assert.equal(b.x.rounds,3);
  const end=run(w,1.25,{},()=>b.act==="dizzy");
  assert.ok(end.all.some(({e})=>e.type==="boss"&&e.what==="full"));
  assert.equal(b.act,"dizzy");
  assert.ok(flatDist(b.pos,part(w,"door2").pos)>1.60);
});

test("an envelope launched by walking over it flattens a crook in the warm-up",()=>{
  const w=stage(0,9,{world:"postoffice"}),note=w.state.idea!.parts![0];
  const c=crook(w,"shield",note.pos[0],note.pos[2]-3.2);
  setAct(c,"rest",99);
  run(w,1.34);
  assert.equal(note.act,"ready");
  at(w,[note.pos[0],0,note.pos[2]+.15]);
  const hit=run(w,1,()=>({move:[0,1]}),()=>c.act==="flat");
  assert.equal(c.act,"flat");
  assert.ok(hit.all.some(({e})=>e.type==="boss"&&e.what==="mail"));
  assert.ok(hit.all.some(({e})=>e.type==="boss"&&e.what==="caught"));
  assert.equal(note.act,"off");
});

test("Stan sends three drifting envelopes that each settle after flattening a crook",()=>{
  const w=stage(0,5,{world:"postoffice",team:["stamps","lamine","sprinkle"],joined:["stamps"]});
  const cs=[0,-1.55,1.55].map((x,i)=>crook(w,"shield",x,-.60-i*.07));
  for(const c of cs)setAct(c,"rest",99);
  active(w).heading=0;
  run(w,.07);
  assert.equal(w.state.button,"power");
  step(w,input({action:true,move:[0,1]}));
  const shots=[...w.state.powers!];
  assert.equal(shots.length,3);
  assert.ok(shots.every(s=>s.act==="letter"));
  const hit=run(w,.87,{},()=>cs.every(c=>c.act==="flat"));
  assert.ok(cs.every(c=>c.act==="flat"));
  assert.equal(hit.all.filter(({e})=>e.type==="power"&&e.what==="hit").length,3);
  run(w,.42);
  assert.ok(cs.every(c=>c.act==="dizzy"));
  assert.equal(w.state.powers!.length,0);
});

test("twelve beginners follow the visible envelopes and rack without hint words",()=>{
  for(let seed=1;seed<=12;seed++){
    const w=start(1,seed),bot=PLAYERS.beginner(seed),camera=createCamera();
    run(w,130,()=>bot({...w.state,hint:null,hintAt:null},camera(w.state)),()=>w.state.phase==="won");
    assert.equal(w.state.phase,"won",`seed ${seed}, stage ${boss(w).stage}, ${boss(w).act}`);
  }
});

test("blind input cannot win a full level or checkpoint",()=>{
  for(const who of ["none","masher","holder","tapper","circler"]){
    for(let seed=1;seed<=12;seed++){
      const cfg=setup({world:"postoffice",seed,losses:seed%2?0:3});
      assert.notEqual(play(cfg,who,200).end,"won",`${who} full seed ${seed}`);
      assert.notEqual(play({...cfg,from:{wave:3,bossStage:1}},who,200).end,"won",`${who} checkpoint seed ${seed}`);
    }
  }
});
