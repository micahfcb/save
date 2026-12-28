/** The figure of The Empty Frame, and the playfield. Acts and `x`: sim/bosses/emptyframe.ts. */
import { Group, Mesh, Matrix4 } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPads } from "../worlds/masterpiece/pads.ts";
import { draw, face, J, JOINT, JOINTS, TALL } from "./emptyframe/model.ts";
import { bend, pose, type Pose } from "./emptyframe/poses.ts";

bossSize.emptyframe = { shade: 0.9, high: TALL, wide: 0.9 };
/** His face in each act. In all others he is smug. */
const MOOD: Record<string, MoodName> = { lure:"smug",rewind:"scared",press:"shout",paint:"glad",cry:"glad", dizzy: "dizzy", carried: "scared", flying: "dizzy", jailed: "sad" };

export function createEmptyframe(): ScenePart {
  const printPose = new Matrix4().makeScale(.21,.21,1).setPosition(0,1.20,-.155);
  const root = new Group(), stand = createStand({ tall: TALL, jail: { side: -1.05 } }), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "emptyframe";
  let body: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, pads: ReturnType<typeof createPads> | null = null;
  return {
    root,
    async prepare(_setup, world, tier) {
      stand.open(world); if (body) return;
      joints = jointed(JOINTS, { rim: 0.6, gloss: 0.3 }); looks = face(tier !== "low"); body = new Mesh(draw(tier !== "low"), joints.material); body.name = "emptyframe"; body.frustumCulled = false; body.matrixAutoUpdate = false; pads = createPads(tier === "low"); body.add(pads.printInFrame); root.add(body, pads.mesh);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !joints || !pads || !looks) return; pads.show(state,time);
      // He turns toward the audience after admiring the mural.
      stand.turn = b?.act === "cry" ? .29*Math.sin(Math.PI*b.t/b.dur) : 0;
      body.visible = stand.frame(state, "emptyframe", dt, alpha, time); if (!b || !body.visible) return;
      body.matrix.copy(stand.matrix); body.matrixWorldNeedsUpdate = true; if (!stand.beat) return;
      bend(joints.bones, now, pose(b.act, b.t, Math.min(1, b.t / Math.max(0.01, b.dur)), stand.way, Math.min(1, stand.speed / 3), time), stand.first ? 1 : 0.55);
      const print = pads.printInFrame;
      print.visible = b.x.mural >= 1;
      if (print.visible) {
        print.matrix.multiplyMatrices(joints.bones[J.body], printPose);
        print.matrixWorldNeedsUpdate = true;
      }
      looks.frame(joints.bones, joints.bones[J.head], MOOD[b.act] ?? "smug", stand.tick, [0.5 * Math.sin(time * 0.7), 0], stand.first ? 1 : 0.6);
    },
    clear() { body?.geometry.dispose(); joints?.material.dispose(); pads?.dispose(); root.clear(); body = null; joints = null; looks = null; pads = null; },
  };
}
export const view: BossView = { tall:true,wide:1,
  sheet(b,_hero,upright){
    if(["dizzy","carried","flying","jailed"].includes(b.act))return null;
    if(b.act==="paint"||b.act==="cry")return {turn:0,back:upright?24:5,climb:0,at:[upright?1:3.25,-9.8],lean:1,most:25,high:3.05};
    return {turn:0,back:upright?31:18,climb:.55,at:[0,-.7],lean:.83,most:10};
  } };
