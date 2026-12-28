/** The figure of Assembly Bella, and the playfield. Acts and `x`: sim/bosses/bella.ts. */
import { Group, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/robotworks/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./bella/model.ts";
import { bend, pose, type Pose } from "./bella/poses.ts";

bossSize.bella = { shade: 0.9, high: 2.3, wide: 0.95 };
/** His face in each act. In all others he is smug. */
const MOOD: Record<string, MoodName> = { test:"proud",ride:"scared",ribbon:"angry",bow:"glad", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createBella(): ScenePart {
  const root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "bella";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = jointed(JOINTS, { rim: 0.6, gloss: 0.3 }); looks = face(); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "bella"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(tier === "low"); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !joints || !pads || !looks) return; pads.show(state,time); body.visible = stand.frame(state, "bella", dt, alpha, time); if (!b || !body.visible) return;
      body.matrix.copy(stand.matrix); body.matrixWorldNeedsUpdate = true; if (!stand.beat) return;
      bend(joints.bones, now, pose(b.act, b.t, Math.min(1, b.t / Math.max(0.01, b.dur)), stand.way, Math.min(1, stand.speed / 3), time, b.x.bow), stand.first ? 1 : 0.55);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[b.act] ?? "smug", stand.tick, [0.5 * Math.sin(time * 0.7), 0], stand.first ? 1 : 0.6);
    },
    clear() { body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose(); root.clear(); body = null; joints = null; looks = null; pads = null; },
  };
}
export const view: BossView = { tall:true,wide:1,
  sheet(b,_hero,upright){
    if(["dizzy","carried","flying","jailed"].includes(b.act))return null;
    // Once the switches lock, follow the box until the ribbon has tied itself.
    if(b.act==="pack"||b.act==="bow"){
      return {turn:0,back:upright?10:1.6,climb:.24,at:[b.pos[0],b.pos[2]-.52],lean:1,most:24,high:1.26};
    }
    const last=b.stage===3;
    return {turn:0,back:upright?35:last?25:20,climb:.59,at:[0,last?-1.5:.55],lean:.96,most:13};
  } };
