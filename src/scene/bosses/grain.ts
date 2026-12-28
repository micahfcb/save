/** The figure of Sticky Rice, and the pad of his trick. Acts and `x`: sim/bosses/grain.ts. Two draw calls. */
import { Group, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/ricepaddy/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./grain/model.ts";
import { bend, pose, type Pose } from "./grain/poses.ts";

bossSize.grain = { shade: 0.9, high: 2.7, wide: 0.9 };
/** His face in each act. In all others he is smug. */
const MOOD: Record<string, MoodName> = { gather:"proud",fold:"angry",tuck:"scared",ready:"glad",lead:"proud",rolled:"shout",miss:"sad", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createGrain(): ScenePart {
  const root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "grain";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  let front=0;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = jointed(JOINTS, { rim: 0.6, gloss: 0.3 }); looks = face(); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "grain"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(tier==="low"); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !joints || !pads || !looks) return; pads.show(state,time);
      const folding=b&&["ready","fold","miss","tuck","rolled"].includes(b.act);
      const offset=folding?Math.atan2(Math.sin(b.heading-Math.PI),Math.cos(b.heading-Math.PI)):0;
      front+=Math.atan2(Math.sin(offset-front),Math.cos(offset-front))*(1-Math.exp(-dt*7));
      stand.turn=front;
      body.visible = stand.frame(state, "grain", dt, alpha, time); if (!b || !body.visible) return;
      body.matrix.copy(stand.matrix); body.matrixWorldNeedsUpdate = true; if (!stand.beat) return;
      bend(joints.bones, now, pose(b.act, b.t, Math.min(1, b.t / Math.max(0.01, b.dur)), stand.way, Math.min(1, stand.speed / 3), time), stand.first ? 1 : 0.55);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[b.act] ?? "smug", stand.tick, [0.5 * Math.sin(time * 0.7), 0], stand.first ? 1 : 0.6);
    },
    clear() { body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose(); root.clear(); body = null; joints = null; looks = null; pads = null; },
  };
}
export const view: BossView = {tall:true,wide:1,
  sheet(b,_hero,upright){
    if(["dizzy","carried","flying","jailed"].includes(b.act))return null;
    const table=["ready","fold","tuck","miss","rolled"].includes(b.act);
    const spot=b.parts?.[0]?.pos;
    return {turn:0,back:upright?(table?21:32):(table?8.8:17),
      at:table&&spot?[spot[0],spot[2]+.48]:[0,2.06],climb:table?.39:.54,lean:.76,most:7.7};
  }
};
