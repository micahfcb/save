import {test} from "node:test";
import assert from "node:assert/strict";
import type {BossId} from "../src/contract.ts";
import {brushMarks} from "../src/scene/worlds/masterpiece/mural.ts";

test("each rescued friend adds exactly one brush stroke, including when replaying the finale",()=>{
  const all=Array.from({length:99},(_,i)=>("guest"+i) as BossId);
  const marks=brushMarks(all);
  assert.equal(marks.length,99);
  assert.equal(new Set(marks.map(v=>v.pos.join())).size,99);
  assert.deepEqual(brushMarks([...all].reverse().concat([all[0],"emptyframe"])),marks);
  for(const mark of marks){
    const [x,y]=mark.pos;
    // The outermost bristles fit even if the mark turns in place.
    const r=Math.hypot(mark.length,mark.width)/2;
    assert.ok(Math.abs(x)+r<4 && Math.abs(y)+r<2.5);
    assert.equal(mark.color,brushMarks([mark.name])[0].color);
  }
  assert.deepEqual(brushMarks([]),[]);
  assert.deepEqual(brushMarks(["emptyframe"]),[]);
});
