/** The figure of Mount Grumble, and the silk cushions. Acts and `x`: sim/bosses/grumble.ts. */
import { Group, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/volcano/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./grumble/model.ts";
import { bend, pose, type Pose } from "./grumble/poses.ts";

bossSize.grumble = { shade: 0.9, high: 3.66, wide: 2.11 };
/** His face in each act. In all others he is smug. */
const MOOD: Record<string, MoodName> = { breathe:"scared",sneeze:"shout",plug:"dizzy",walk:"proud", strike: "angry", stuck: "scared", free: "angry", hurt: "shout", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createGrumble(): ScenePart {
  const root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "grumble";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = jointed(JOINTS, { rim: .44, gloss: .11 }); looks = face(); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "grumble"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(tier === "low"); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !joints || !pads || !looks) return; pads.show(state,time); body.visible = stand.frame(state, "grumble", dt, alpha, time); if (!b || !body.visible) return;
      body.matrix.copy(stand.matrix); body.matrixWorldNeedsUpdate = true; if (!stand.beat) return;
      bend(joints.bones, now, pose(b.act, b.t, Math.min(1, b.t / Math.max(0.01, b.dur)), stand.way, Math.min(1, stand.speed / 3), time), stand.first ? 1 : 0.55);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[b.act] ?? "smug", stand.tick, [0.5 * Math.sin(time * 0.7), 0], stand.first ? 1 : 0.6);
    },
    clear() { body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose(); root.clear(); body = null; joints = null; looks = null; pads = null; },
  };
}
export const view: BossView = { tall:true, sheet(b,h,upright) { return ["flying","dizzy","carried","jailed"].includes(b.act)?null:{turn:0,back:upright?17:16,climb:.611,at:[0,4.6],lean:.61,most:6.7}; } };
