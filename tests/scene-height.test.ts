import assert from "node:assert/strict";
import { test } from "node:test";
import { createFollow } from "../src/scene/camera.ts";
import { VIEWS, type Sheet } from "../src/scene/views.ts";
import { createWorld } from "../src/sim/index.ts";
import { rovervalley } from "../src/worlds/rovervalley.ts";
import { run, setup } from "./help/sim.ts";

for (const hz of [30, 60, 120]) test("The camera follows a high cue, settles and clears on catch or cut at " + hz + " Hz", () => {
  // Two otherwise identical boards, one following a toy above the board.
  const w = createWorld(setup({ world:"rovervalley", from:{wave:3,bossStage:3} }));
  run(w,15,{},()=>w.state.phase==="boss");
  const s=w.state;
  assert.equal(s.phase,"boss");
  const saved=VIEWS.dusty, plain=createFollow(()=>rovervalley,32), high=createFollow(()=>rovervalley,32);
  const sheet:Sheet={turn:0,back:6,climb:.27,at:[0,3],lean:.7,most:12};
  const frame=(height?:number)=>{
    delete sheet.high;
    plain.frame(1/hz,s,[],1);
    if(height!==undefined)sheet.high=height;
    high.frame(1/hz,s,[],1);
    return high.camera.position.y-plain.camera.position.y;
  };
  try {
    VIEWS.dusty={sheet:()=>sheet};
    for(const f of [plain,high]){f.resize(667,320);f.cut(s);}
    assert.equal(frame(),0);
    const first=frame(18);
    assert.ok(first>0 && first<6);
    let delta=first;
    for(let i=1;i<hz;i++)delta=frame(18);
    assert.ok(delta>12 && delta<19);
    const falling=frame();
    assert.ok(falling>0 && falling<delta);
    for(let i=1;i<hz*2;i++)delta=frame();
    assert.ok(Math.abs(delta)<.001);
    frame(18);
    s.boss!.act="carried";
    assert.equal(frame(),0);
    s.boss!.act="ready";
    frame(18);
    for(const f of [plain,high])f.cut(s);
    assert.equal(frame(),0);
  } finally {
    if(saved)VIEWS.dusty=saved;
    else delete VIEWS.dusty;
  }
});
