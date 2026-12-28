/** The figure of Queen Buzz, and the pad of his trick. Acts and `x`: sim/bosses/queenbee.ts. Two draw calls. */
import { Group, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/honeyhive/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./queenbee/model.ts";
import { bend, pose, type Pose } from "./queenbee/poses.ts";

bossSize.queenbee = { shade: 0.9, high: 3.2, wide: 1.38 };
/** Her face in each act. In all others she is smug. */
const MOOD: Record<string, MoodName> = { walk: "proud", strike: "angry", stuck: "scared", free: "angry", hurt: "shout", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createQueenbee(): ScenePart {
  const root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "queenbee";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = jointed(JOINTS, { rim: 0.6, gloss: 0.3 }); looks = face(); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "queenbee"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !joints || !pads || !looks) return; pads.show(state,time); body.visible = stand.frame(state, "queenbee", dt, alpha, time); if (!b || !body.visible) return;
      body.matrix.copy(stand.matrix); body.matrixWorldNeedsUpdate = true; if (!stand.beat) return;
      bend(joints.bones, now, pose(b.act, b.t, Math.min(1, b.t / Math.max(0.01, b.dur)), stand.way, Math.min(1, stand.speed / 3), time), stand.first ? 1 : 0.55);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[b.act] ?? "smug", stand.tick, [0.5 * Math.sin(time * 0.7), 0], stand.first ? 1 : 0.6);
    },
    clear() { body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose(); root.clear(); body = null; joints = null; looks = null; pads = null; },
  };
}
export const view: BossView = { tall: true, sheet(b,_hero,upright) { return ["flying","dizzy","carried","jailed"].includes(b.act) ? null : {turn:0,back:upright?14:15,climb:.67,at:[0,3.24],lean:.98,most:12}; } };
