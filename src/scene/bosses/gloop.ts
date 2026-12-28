/** The figure of Gloop, and the playfield. Acts and `x`: sim/bosses/gloop.ts. */
import { Group, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/slimelab/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./gloop/model.ts";
import { bend, pose, type Pose } from "./gloop/poses.ts";

bossSize.gloop = { shade: 0.9, high: TALL, wide: 0.9 };
/** His face in each act. In all others he is smug. */
const MOOD: Record<string, MoodName> = { mix:"proud",pour:"scared",spill:"angry",blink:"shout",open:"glad",burst:"shout", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createGloop(): ScenePart {
  const root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "gloop";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = jointed(JOINTS, { rim: 0.6, gloss: 0.3 }); looks = face(tier !== "low"); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "gloop"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(tier === "low"); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !joints || !pads || !looks) return; pads.show(state,time); body.visible = stand.frame(state, "gloop", dt, alpha, time); if (!b || !body.visible) return;
      body.matrix.copy(stand.matrix); body.matrixWorldNeedsUpdate = true; if (!stand.beat) return;
      bend(joints.bones, now, pose(b.act, b.t, Math.min(1, b.t / Math.max(0.01, b.dur)), stand.way, Math.min(1, stand.speed / 3), time), stand.first ? 1 : 0.55);
      const target=state.units.find(u=>u.id===state.active)?.pos??b.pos;
      const side=(target[0]-b.pos[0])*Math.cos(Math.PI-b.heading)-(target[2]-b.pos[2])*Math.sin(Math.PI-b.heading);
      const eyes=b.x.eyes??7;
      looks.frame(joints.bones,joints.bones[J.head],MOOD[b.act]??"smug",stand.tick,
        [Math.max(-1,Math.min(1,side*.22)),.16],stand.first?1:.6,eyes);
    },
    clear() { body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose(); root.clear(); body = null; joints = null; looks = null; pads = null; },
  };
}
export const view: BossView = { tall:true,wide:1,
  sheet(b,_hero,upright){
    if(["dizzy","carried","flying","jailed"].includes(b.act))return null;
    if(b.act==="burst"||b.act==="open")return {turn:0,back:upright?18:7,climb:.32,at:[b.pos[0],b.pos[2]],lean:.93,most:12,high:1.66};
    if(b.act==="pour")return {turn:0,back:upright?14:6.6,climb:.33,at:[0,1.42],lean:.92,most:8,high:1.32};
    return {turn:0,back:upright?32:16,climb:.53,at:[0,-1.15],lean:.81,most:7.6};
  } };
