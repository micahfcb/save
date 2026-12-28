/** Don Pepperoni as a hero: the figure of the boss, smaller, with a tomato-red cape. His power: sim/powers/pepperoni.ts. */
import { Group, Matrix4, Mesh, type BufferGeometry, Vector3 } from "three";
import { draw, slice, face, J, JOINT, JOINTS } from "../bosses/pepperoni/model.ts";
import { bend, pose, type Pose } from "../bosses/pepperoni/poses.ts";
import { jointed, matte } from "../bricks/pieces.ts";
import type { MoodName } from "../bricks/face.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.46;
/** His face in each act. In all others he is glad. */
const MOOD: Record<string, MoodName> = { kick: "proud", spin: "shout", toss: "shout", swapIn: "shout", squashed: "dizzy", carried: "scared", flying: "dizzy", turned: "smug", sorry: "sad" };

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]), m4 = new Matrix4(), one = new Vector3(); root.name = "pepperoni hero";
  let normal:BufferGeometry|undefined,turned:BufferGeometry|undefined;
  let body: Mesh | null = null, ball: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, way = 0;
  return {
    root,
    async prepare(tier) {
      if (body && ball) { ball.visible = true; return; }
      joints = jointed(JOINTS, { rim: 0.8, gloss: 0.3 }); looks = face(); normal=draw(tier==="high",true); turned=draw(tier==="high",true,true); body = new Mesh(normal, joints.material); ball = new Mesh(slice(), matte({ gloss: 0.5 }));
      body.name = "pepperoni hero"; ball.name = "pepperoni power"; for (const m of [body, ball]) { m.frustumCulled = false; m.matrixAutoUpdate = false; root.add(m); } ball.matrix.makeScale(1e-3, 1e-3, 1e-3);
    },
    frame(m, shots, _state, dt, time) {
      if (!body || !ball || !joints || !looks) return; body.visible = m !== null; const s = shots[0]; ball.visible = !!s;
      if (s) { const k = s.r*.8*(s.act==="fade"?Math.max(.001,1-s.t/s.dur):1); ball.matrix.makeRotationY(-s.heading).multiply(m4.makeRotationZ(time * 11)).scale(one.setScalar(k)).setPosition(s.pos[0], s.pos[1]+.51, s.pos[2]); ball.matrixWorldNeedsUpdate = true; }
      if (!m || !normal || !turned) return; body.geometry=m.masked||m.act==="turned"?turned:normal; way += (m.speed / SIZE) * dt; heroAt(body.matrix, m, SIZE); body.matrixWorldNeedsUpdate = true; if (!m.fresh) return;
      bend(joints.bones, now, pose(m.act === "swapIn" ? "cheer" : m.act, m.t, m.k, way, Math.min(1, m.speed / 6), time), 0.6);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[m.act] ?? "glad", m.tick);
    },
    clear() { for (const m of [body, ball]) { if(m===ball)m?.geometry.dispose(); (m?.material as { dispose(): void } | undefined)?.dispose(); } normal?.dispose();turned?.dispose();root.clear(); body = ball = null; joints = null; looks = null; },
  };
}
/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#ffcf43", second: "#fff0d8", third: "#30182a", trim: "#137455", cape: "#ce2021", white: "#ffffff" };
export const hero: HeroFile = {
  id: "pepperoni", body: { tall: 1.5, top: 1.55, thick: 0.4, wide: 0.5, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.45 : 0.45, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.75, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.55, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.4, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
