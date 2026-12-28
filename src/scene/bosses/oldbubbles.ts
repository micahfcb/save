/** The figure of Old Bubbles, and the pad of his trick. Acts and `x`: sim/bosses/oldbubbles.ts. Two draw calls. */
import { Group, Mesh, Vector3 } from "three";
import type { ScenePart } from "../../contract.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/fishpond/pads.ts";
import { draw, face, J, JOINT, fishMaterial, TALL } from "./oldbubbles/model.ts";
import { bend, pose, hookPoint, moodOf, type Pose } from "./oldbubbles/poses.ts";

bossSize.oldbubbles = { shade: 0.9, high: 2.7, wide: 0.9 };
export function createOldbubbles(): ScenePart {
  const root = new Group(), lip = new Vector3(), scale = new Vector3(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "oldbubbles";
  let body: Mesh | null = null, joints: ReturnType<typeof fishMaterial> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = fishMaterial(); looks = face(); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "oldbubbles"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !joints || !pads || !looks) return;
      body.visible = stand.frame(state,"oldbubbles",dt,alpha,time);
      if(b && body.visible){
        body.matrix.copy(stand.matrix);
        // Magnify the distant fish while reeling. Return to his carry size on the shore.
        if (b.act !== "jailed") {
          const zoom = 1 + .66 * Math.max(0, Math.min(1, (7 - b.pos[2]) / 11));
          scale.setScalar(zoom);
          body.matrix.scale(scale);
        }
        body.matrixWorldNeedsUpdate = true;
        if(stand.beat){
          const k=Math.min(1,b.t / Math.max(.01,b.dur));
          bend(joints.bones,now,pose(b.act,b.t,k,stand.way,Math.min(1,stand.speed/3),time,{ tension:b.x.tension }),stand.first?1:.61);
          looks.frame(joints.bones,joints.bones[J.head],moodOf(b.act,k),stand.tick,[.3*Math.sin(time),0],stand.first?1:.6);
        }
        hookPoint(joints.bones,lip).applyMatrix4(body.matrix);
      }
      pads.show(state,lip,time);
    },
    clear() { body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose(); root.clear(); body = null; joints = null; looks = null; pads = null; },
  };
}
export const view: BossView = {
  tall: true,
  sheet(b, hero, upright) {
    if (["dizzy","net","carried","flying","jailed"].includes(b.act)) return null;
    return {
      turn: -.14, back: upright ? 5.4 : .75, climb: .11,
      at: [b.pos[0],b.pos[2]], lean:.18, most:2.5,
    };
  },
};
