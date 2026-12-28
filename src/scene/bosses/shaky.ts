/** Shaky rides the counter until the final seat fills. */
import { Group, Matrix4, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/shakebar/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./shaky/model.ts";
import { bend, pose, type Pose } from "./shaky/poses.ts";

bossSize.shaky = { shade: 0.9, high: 3.51, wide: 1.36 };
/** His face in each act. In all others he is smug. */
const MOOD: Record<string, MoodName> = { queue:"proud", poised:"scared", launch:"shout", land:"dizzy", hurt: "shout", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createShaky(): ScenePart {
  const root = new Group(), center=new Matrix4().makeTranslation(0,1.45,0), base=new Matrix4().makeTranslation(0,-1.45,0), spin=new Matrix4(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "shaky";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = jointed(JOINTS, { rim: 0.6, gloss: 0.3 }); looks = face(); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "shaky"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !joints || !pads || !looks) return; pads.show(state,time); body.visible = stand.frame(state, "shaky", dt, alpha, time); if (!b || !body.visible) return;
      body.matrix.copy(stand.matrix);
      if(b.act==="launch")body.matrix.multiply(center).multiply(spin.makeRotationZ(Math.PI*2*Math.min(1,b.t/Math.max(.01,b.dur)))).multiply(base);
      body.matrixWorldNeedsUpdate = true; if (!stand.beat) return;
      bend(joints.bones, now, pose(b.act, b.t, Math.min(1, b.t / Math.max(0.01, b.dur)), stand.way, Math.min(1, stand.speed / 3), time), stand.first ? 1 : 0.55);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[b.act] ?? "smug", stand.tick, [0.5 * Math.sin(time * 0.7), 0], stand.first ? 1 : 0.6);
    },
    clear() { body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose(); root.clear(); body = null; joints = null; looks = null; pads = null; },
  };
}
export const view:BossView={
  tall:true, sheet(b,h,upright){
    if(["dizzy","carried","flying","jailed"].includes(b.act))return null;
    const entry=Math.max(0,Math.min(1,(h.z-10)/5)),flight=Math.max(0,b.pos[1]-1);
    return {turn:0,back:(upright?42:17)+entry*5+flight*.72,climb:.46,
      at:[upright?-.82:0,3.31+entry*1.77-flight*.31],lean:upright?.99:.76,most:15};
  }
};
