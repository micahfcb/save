/** The figure of Cammy, and the playfield. Acts and `x`: sim/bosses/cammy.ts. */
import { Color, Group, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads, INKS } from "../worlds/nightzoo/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./cammy/model.ts";
import { bend, pose, type Pose } from "./cammy/poses.ts";

bossSize.cammy = { shade: 0.9, high: TALL, wide: 0.9 };
/** His face in each act. In all others he is smug. */
const white=new Color(0xffffff);
const MOOD: Record<string, MoodName> = { seek:"smug",reveal:"scared",pin:"sad",hide:"glad", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createCammy(): ScenePart {
  const root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "cammy";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = jointed(JOINTS, { rim: 0.6, gloss: 0.3 }); looks = face(tier !== "low"); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "cammy"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(tier === "low"); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !joints || !pads || !looks) return; pads.show(state,time); body.visible = stand.frame(state, "cammy", dt, alpha, time); if (!b || !body.visible) return;
      const hidden=["hide","seek","reveal"].includes(b.act);
      joints.material.color.set(hidden?INKS[b.x.pigment]??"#ffffff":"#ffffff");
      if(hidden)joints.material.color.lerp(white,Math.max(.06,Math.min(1,b.x.vis??0)));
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
    return {turn:0,back:upright?37:26,climb:.62,at:[upright?0:3.5,-1.4],lean:1,most:19};
  } };
