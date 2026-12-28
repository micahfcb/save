/** The figure of Patchwork Pat, and the playfield. Acts and `x`: sim/bosses/patch.ts. */
import { Group, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/quiltland/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./patch/model.ts";
import { bend, pose, type Pose } from "./patch/poses.ts";

bossSize.patch = { shade: 0.9, high: 2.7, wide: 0.9 };
/** His face in each act. In all others he is smug. */
const MOOD: Record<string, MoodName> = { pin:"proud",tuck:"glad",sleep:"asleep",swap:"scared", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createPatch(): ScenePart {
  const root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "patch";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = jointed(JOINTS, { rim: 0.6, gloss: 0.3 }); looks = face(); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "patch"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(tier === "low"); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !joints || !pads || !looks) return; pads.show(state,time); body.visible = stand.frame(state, "patch", dt, alpha, time); if (!b || !body.visible) return;
      body.matrix.copy(stand.matrix); body.matrixWorldNeedsUpdate = true; if (!stand.beat) return;
      bend(joints.bones, now, pose(b.act==="sleep"?"asleep":b.act, b.t, Math.min(1, b.t / Math.max(0.01, b.dur)), stand.way, Math.min(1, stand.speed / 3), time), stand.first ? 1 : 0.55);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[b.act] ?? "smug", stand.tick, [0.5 * Math.sin(time * 0.7), 0], stand.first ? 1 : 0.6, b.x.closed ?? 0);
    },
    clear() { body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose(); root.clear(); body = null; joints = null; looks = null; pads = null; },
  };
}
export const view: BossView = { tall:true,wide:1,
  sheet(b,hero,upright){
    if(["dizzy","carried","flying","jailed"].includes(b.act))return null;
    const close=["pin","smooth","button","sleep"].includes(b.act);
    const hole=b.parts?.find(p=>p.id.startsWith("hole"));
    const room=Math.max(0,Math.min(9,Math.abs(hero.z)-7));
    return {turn:0,back:upright?26+room:close?7.8:15.2+room,climb:.55,at:close&&hole?[hole.pos[0],hole.pos[2]]:[0,1.65],lean:.83,most:7};
  } };
