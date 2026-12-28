/** Books in ascending order make a staircase to the reading lamp. */
import { Group, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/bookshelf/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./bookworm/model.ts";
import { bend, pose, type Pose } from "./bookworm/poses.ts";

bossSize.bookworm = { shade: 0.9, high: 2.7, wide: 0.9 };
/** His face in each act. In all others he is smug. */
const MOOD: Record<string, MoodName> = { enter: "glad", build: "smug", climb: "proud", rise: "shout", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createBookworm(): ScenePart {
  const root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "bookworm";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = jointed(JOINTS, { rim: 0.6, gloss: 0.3 }); looks = face(); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "bookworm"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !joints || !pads || !looks) return; pads.show(state,time); body.visible = stand.frame(state, "bookworm", dt, alpha, time); if (!b || !body.visible) return;
      body.matrix.copy(stand.matrix);
      // He peeks out from behind the reading desk. Slide back before the page springs open.
      if(b.act==="build"||b.act==="climb"){
        const hide=b.act==="climb"?Math.min(1,b.x.climb/b.x.need):0;
        const side=b.stage===2?-1:1;
        body.matrix.elements[12]+=side*(3.58+.139*Math.sin(time*2.4))*(1-hide);
        for(const i of [0,1,2,4,5,6,8,9,10])body.matrix.elements[i]*=1+.32*(1-hide);
        body.matrix.elements[13]+=.1*Math.abs(Math.sin(time*3.1));
      }
      body.matrixWorldNeedsUpdate = true; if (!stand.beat) return;
      bend(joints.bones, now, pose(b.act, b.t, Math.min(1, b.t / Math.max(0.01, b.dur)), stand.way, Math.min(1, stand.speed / 3), time), stand.first ? 1 : 0.55);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[b.act] ?? "smug", stand.tick, [0.5 * Math.sin(time * 0.7), 0], stand.first ? 1 : 0.6);
    },
    clear() { body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose(); root.clear(); body = null; joints = null; looks = null; pads = null; },
  };
}
export const view: BossView = { tall:true, sheet(b,_h,upright){ return ["dizzy","carried","flying","jailed"].includes(b.act)?null:{turn:0,back:upright?33:20,climb:.438,at:[0,4.95],lean:upright?.94:.81,most:12}; } };
