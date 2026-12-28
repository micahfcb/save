/** The figure of Stamp Stan, and the playfield. Acts and `x`: sim/bosses/stamps.ts. */
import { Group, Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/postoffice/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./stamps/model.ts";
import { bend, pose, type Pose } from "./stamps/poses.ts";

bossSize.stamps = { shade: 0.9, high: TALL, wide: 0.9 };
/** His face in each act. In all others he is smug. */
const MOOD: Record<string, MoodName> = { delivery:"glad",sort:"proud",turn:"smug",return:"angry",stamp:"shout",box:"scared",unpack:"glad", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createStamps(): ScenePart {
  const root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "stamps";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = jointed(JOINTS, { rim: 0.6, gloss: 0.3 }); looks = face(tier !== "low"); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "stamps"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(tier === "low"); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !joints || !pads || !looks) return; pads.show(state,time); body.visible = stand.frame(state, "stamps", dt, alpha, time); if (!b || !body.visible) return; if(b.x.boxed){ body.visible=false; return; }
      body.matrix.copy(stand.matrix); body.matrixWorldNeedsUpdate = true; if (!stand.beat) return;
      bend(joints.bones, now, pose(b.act, b.t, Math.min(1, b.t / Math.max(0.01, b.dur)), stand.way, Math.min(1, stand.speed / 3), time), stand.first ? 1 : 0.55);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[b.act] ?? "smug", stand.tick, [0.5 * Math.sin(time * 0.7), 0], stand.first ? 1 : 0.6);
    },
    clear() { body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose(); root.clear(); body = null; joints = null; looks = null; pads = null; },
  };
}
export const view: BossView = { tall:true,wide:1,
  sheet(b,hero,upright){
    if(["dizzy","carried","flying","jailed"].includes(b.act))return null;
    if(b.act==="unpack")return {turn:0,back:upright?18:7,climb:.26,at:[b.pos[0],b.pos[2]],lean:.87,most:9,high:2.1};
    const approach=Math.min(1,Math.max(0,(hero.z-1)/9));
    return {turn:0,back:(upright?31:19)+approach*8,climb:.66,at:[0,-1.28],lean:.82-.18*approach,most:10};
  } };
