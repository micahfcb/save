/** Wobbly Vase as a hero: the figure of the boss, smaller, with a cape and a gold star. His power: sim/powers/vase.ts. */
import { Group, Mesh, Vector3 } from "three";
import { draw, face, pot, J, JOINT, JOINTS } from "../bosses/vase/model.ts";
import { bend, pose, type Pose } from "../bosses/vase/poses.ts";
import { jointed, matte } from "../bricks/pieces.ts";
import type { MoodName } from "../bricks/face.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.64;
/** His face in each act. In all others he is glad. */
const MOOD: Record<string, MoodName> = { kick: "proud", spin: "shout", toss: "shout", swapIn: "shout", squashed: "dizzy", carried: "scared", flying: "dizzy", turned: "smug", sorry: "sad" };

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]), one = new Vector3(); root.name = "vase hero";
  let body: Mesh | null = null, jug: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, way = 0;
  return {
    root,
    async prepare(tier) {
      if (body && jug) { jug.visible = true; return; }
      joints = jointed(JOINTS, { rim: 0.8, gloss: 0.3 }); looks = face(); body = new Mesh(draw(tier === "high", true), joints.material); jug = new Mesh(pot(tier === "high"), matte({ gloss: 0.5 }));
      body.name = "vase hero"; jug.name = "vase power"; for (const m of [body, jug]) { m.frustumCulled = false; m.matrixAutoUpdate = false; root.add(m); } jug.matrix.makeScale(1e-3, 1e-3, 1e-3);
    },
    frame(m, shots, _state, dt, time) {
      if (!body || !jug || !joints || !looks) return; body.visible = m !== null; const s = shots[0]; jug.visible = !!s;
      if (s) {
        const k = s.act === "vanish" ? Math.max(.001,1-s.t/s.dur) : 1;
        jug.matrix.makeRotationY(-s.heading + .08*Math.sin(s.t*17)).scale(one.setScalar(k)).setPosition(...s.pos);
        jug.matrixWorldNeedsUpdate = true;
      }
      if (!m) return; way += (m.speed / SIZE) * dt; heroAt(body.matrix, m, SIZE); body.matrixWorldNeedsUpdate = true; if (!m.fresh) return;
      bend(joints.bones, now, pose(m.act === "swapIn" ? "cheer" : m.act, m.t, m.k, way, Math.min(1, m.speed / 6), time), 0.6);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[m.act] ?? "glad", m.tick);
    },
    clear() { for (const m of [body, jug]) { m?.geometry.dispose(); (m?.material as { dispose(): void } | undefined)?.dispose(); } root.clear(); body = jug = null; joints = null; looks = null; },
  };
}
/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#b8643d", second: "#fff0d8", third: "#226c76", trim: "#54b9b4", cape: "#812e3c", white: "#ffffff" };
export const hero: HeroFile = {
  id: "vase", body: { tall: 1.5, top: 1.55, thick: 0.4, wide: 0.5, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.45 : 0.45, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.75, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.55, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.4, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
