import assert from "node:assert/strict";
import test from "node:test";
import { InstancedMesh, Matrix4, Vector3 } from "three";
import type { GameState } from "../src/contract.ts";
import { createPads } from "../src/scene/worlds/cloudworks/pads.ts";
import { drizzleArc } from "../src/sim/bosses/drizzle.ts";

test("The middle stripe reaches each drop on the slide and shrinks back on a fresh board",()=>{
  const board=createPads(true);
  const bands=Array.from({length:7},(_,i)=>({id:"band"+i,pos:drizzleArc(i/6),act:"linked"}));
  const state={boss:{id:"drizzle",act:"slide",parts:bands}} as GameState;
  const path=board.mesh.children.find(m=>m.name==="painted rainbow") as InstancedMesh;
  const matrix=new Matrix4();
  try {
    board.show(state,1);
    assert.equal(path.count,42);
    for(let i=0;i<6;i++){
      path.getMatrixAt(i*7+3,matrix);
      for(const end of [0,1]){
        const pos=new Vector3(0,end-.5,0).applyMatrix4(matrix);
        pos.y+=.1;
        assert.ok(pos.distanceTo(new Vector3(...bands[i+end].pos))<.03);
      }
    }
    for(const b of bands)b.act="drop";
    board.show(state,2);
    assert.equal(path.count,0);
  }finally{board.dispose();}
});
