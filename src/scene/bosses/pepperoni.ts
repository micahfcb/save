/** The figure of Don Pepperoni, and the counter he spins. Acts and `x`: sim/bosses/pepperoni.ts. Two draw calls. */
import { Group, Matrix4, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/pizzakitchen/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./pepperoni/model.ts";
import { bend, pose, type Pose } from "./pepperoni/poses.ts";

bossSize.pepperoni = { shade: 0.9, high: 3.26, wide: 1.41 };
/** His face in each act. In all others he is smug. */
const MOOD: Record<string, MoodName> = { turn: "proud", cut: "angry", serve: "scared", strike: "angry", stuck: "scared", free: "angry", hurt: "shout", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createPepperoni(): ScenePart {
  const swivel = new Matrix4(), root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "pepperoni";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = jointed(JOINTS, { rim: 0.26, gloss: 0.08 }); looks = face(); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "pepperoni"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !joints || !pads || !looks) return; pads.show(state,time); body.visible = stand.frame(state, "pepperoni", dt, alpha, time); if (!b || !body.visible) return;
      body.matrix.copy(stand.matrix);
      // The board revolves underneath him. Keep the poster facing the reader.
      if(b.parts?.length && (b.act==="turn"||b.act==="cut"||b.act==="serve")){
        body.matrix.multiply(swivel.makeRotationY(-stand.yaw-.3*Math.sin(b.heading)));
        body.matrix.multiply(swivel.makeRotationX(-.51));
      }
      body.matrixWorldNeedsUpdate = true; if (!stand.beat) return;
      bend(joints.bones, now, pose(b.act, b.t, Math.min(1, b.t / Math.max(0.01, b.dur)), stand.way, Math.min(1, stand.speed / 3), time), stand.first ? 1 : 0.55);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[b.act] ?? "smug", stand.tick, [0.5 * Math.sin(time * 0.7), 0], stand.first ? 1 : 0.6);
    },
    clear() { body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose(); root.clear(); body = null; joints = null; looks = null; pads = null; },
  };
}
export const view: BossView = { tall:true, sheet(b) { return ["flying","dizzy","carried","jailed"].includes(b.act)?null:{turn:0,back:13,climb:.665,at:[0,2.81],lean:.92,most:12}; } };
