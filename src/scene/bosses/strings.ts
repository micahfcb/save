/** A puppet and the movable stage, including a smaller model showing the target pose. */
import { Group, Matrix4, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/marionettes/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./strings/model.ts";
import { bend, liftHat, pose, tug, type Pose } from "./strings/poses.ts";

bossSize.strings = { shade: 0.9, high: 3.15, wide: 0.9 };
/** His face in each act. In all others he is smug. */
const MOOD: Record<string, MoodName> = { wait:"proud", sit:"scared", bow:"sad", hat:"glad", bows:"glad", curtain:"shout", hurt: "shout", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createStrings(): ScenePart {
  const root = new Group(), big=new Matrix4().makeScale(1.38,1.38,1.38), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "strings";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = jointed(JOINTS, { rim: 0.6, gloss: 0.3 }); looks = face(); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "strings"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      if(!body||!joints||!pads||!looks)return;
      const b=state.boss;
      const tension=(j:number)=>{
        if(!b?.parts?.length||["dizzy","carried","flying","jailed"].includes(b.act))return 0;
        for(let i=0;i<3;i++) if(b.x["joint"+i]===j)return b.x["p"+i]??0;
        return 0;
      };
      stand.turn=-.93*tension(1)+.27*tension(0);
      body.visible=stand.frame(state,"strings",dt,alpha,time);
      if(!b||!body.visible){pads.show(state,time,body.matrix,joints.bones);return;}
      const sit=tension(0),bow=b.act==="bows"?Math.sin(Math.min(1,b.t/Math.max(.01,b.dur))*Math.PI):tension(1),tip=tension(2);
      body.matrix.copy(stand.matrix);
      if(b.parts?.length && !["flying","dizzy","carried","jailed"].includes(b.act))body.matrix.multiply(big);
      body.matrix.elements[13]-=.633*sit*stand.size;
      body.matrixWorldNeedsUpdate=true;
      if(stand.beat){
        const o=pose(b.act,b.t,Math.min(1,b.t/Math.max(.01,b.dur)),stand.way,Math.min(1,stand.speed/3),time);
        if(b.parts?.length && !["flying","dizzy","carried","jailed"].includes(b.act))tug(o,sit,bow,tip);
        bend(joints.bones,now,o,stand.first?1:.62);
        liftHat(joints.bones,tip);
        looks.frame(joints.bones,joints.bones[J.head],MOOD[b.act]??"smug",stand.tick,[.39*Math.sin(time*.8),0],stand.first?1:.6);
      }
      pads.show(state,time,body.matrix,joints.bones);
    },
    clear() { body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose(); root.clear(); body = null; joints = null; looks = null; pads = null; },
  };
}
export const view: BossView = {
  tall:true, sheet(b,h,upright) {
    const entry=Math.min(1,Math.max(0,(h.z-7)/8));
    return ["flying","dizzy","carried","jailed"].includes(b.act)?null:{
      turn:0,back:(upright?27:14.4)+entry*5,climb:.35,at:[0,2.1+entry*2.5],lean:upright?.88:.79,most:9,
    };
  }
};
