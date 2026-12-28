/** The figure of Long Sally, and the playfield. Acts and `x`: sim/bosses/sally.ts. */
import { Group, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/junglevine/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./sally/model.ts";
import { bend, pose, type Pose } from "./sally/poses.ts";

bossSize.sally = { shade: 0.9, high: 2.7, wide: 0.9 };
/** His face in each act. In all others he is smug. */
const MOOD: Record<string, MoodName> = { follow:"proud",snag:"scared",bite:"shout", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createSally(): ScenePart {
  const root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "sally";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = jointed(JOINTS, { rim: 0.6, gloss: 0.3 }); looks = face(); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "sally"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(tier === "low"); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !joints || !pads || !looks) return; pads.show(state,time); body.visible = stand.frame(state, "sally", dt, alpha, time); if (!b || !body.visible) return;
      body.matrix.copy(stand.matrix); body.matrixWorldNeedsUpdate = true; if (!stand.beat) return;
      bend(joints.bones, now, pose(b.act, b.t, Math.min(1, b.t / Math.max(0.01, b.dur)), stand.way, Math.min(1, stand.speed / 3), time), stand.first ? 1 : 0.55);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[b.act] ?? "smug", stand.tick, [0.5 * Math.sin(time * 0.7), 0], stand.first ? 1 : 0.6);
    },
    clear() { body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose(); root.clear(); body = null; joints = null; looks = null; pads = null; },
  };
}
export const view: BossView = { tall:true,wide:1,
  sheet(b,_hero,upright){
    if(["dizzy","carried","flying","jailed"].includes(b.act))return null;
    return {turn:0,back:upright?35:(b.x.armed?17:22),climb:.61,at:[b.x.armed&&b.stage<3?(b.x.tree?3.02:-3.02):0,b.x.armed?-.83:3.24],lean:.77,most:upright?11:7.1};
  } };
