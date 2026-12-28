/** The figure of Cool Carl, and his crystal slide. Acts and `x`: sim/bosses/yeti.ts. */
import { Group, Matrix4, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/icerink/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./yeti/model.ts";
import { bend, pose, type Pose } from "./yeti/poses.ts";

bossSize.yeti = { shade: 0.9, high: 3.64, wide: 1.96 };
/** His face in each act. In all others he is smug. */
const MOOD: Record<string, MoodName> = { wait:"proud",skate:"shout",crash:"scared",walk: "proud", strike: "angry", stuck: "scared", free: "angry", hurt: "shout", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createYeti(): ScenePart {
  const glance=new Matrix4(), root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "yeti";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = jointed(JOINTS, { rim: .78, gloss: .48 }); looks = face(); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "yeti"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !joints || !pads || !looks) return; pads.show(state,time); body.visible = stand.frame(state, "yeti", dt, alpha, time); if (!b || !body.visible) return;
      body.matrix.copy(stand.matrix);
      if (b.parts?.length && (b.act==="wait" || b.act==="windup"))
        body.matrix.multiply(glance.makeRotationY(-.95*(b.act==="wait"?1:Math.max(0,1-b.t/.52))));
      body.matrixWorldNeedsUpdate = true; if (!stand.beat) return;
      bend(joints.bones, now, pose(b.act, b.t, Math.min(1, b.t / Math.max(0.01, b.dur)), stand.way, Math.min(1, stand.speed / 3), time), stand.first ? 1 : 0.55);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[b.act] ?? "smug", stand.tick, [0.5 * Math.sin(time * 0.7), 0], stand.first ? 1 : 0.6);
    },
    clear() { body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose(); root.clear(); body = null; joints = null; looks = null; pads = null; },
  };
}
export const view: BossView = {
  tall:true,
  sheet(b,hero,upright){
    if (["flying","dizzy","carried","jailed"].includes(b.act)) return null;
    // The team starts fifteen metres away. Keep their feet visible, then
    // settle over the puzzle as they arrive.
    const entry=Math.max(0,Math.min(1,(hero.z-7)/8));
    return {turn:0,back:(upright?18:14)+entry*8,climb:.61,
      at:[0,2.62+entry*3.5],lean:upright?.45:.82,most:8};
  }
};
