/** Mister Mask as a hero: the figure of the boss, smaller, with a cape and a gold star. His power: sim/powers/thousandfaces.ts. */
import { Group, Matrix4, Mesh, type BufferGeometry, Vector3 } from "three";
import { disguise, draw, face, J, JOINT, JOINTS } from "../bosses/thousandfaces/model.ts";
import { bend, pose, type Pose } from "../bosses/thousandfaces/poses.ts";
import { jointed, matte } from "../bricks/pieces.ts";
import type { MoodName } from "../bricks/face.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.454;
/** His face in each act. In all others he is glad. */
const MOOD: Record<string, MoodName> = { kick: "proud", spin: "shout", toss: "shout", swapIn: "shout", squashed: "dizzy", carried: "scared", flying: "dizzy", turned: "smug", sorry: "sad" };

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]), m4 = new Matrix4(), one = new Vector3(); root.name = "thousandfaces hero";
  let normal: BufferGeometry | null = null, turned: BufferGeometry | null = null;
  let body: Mesh | null = null, mask: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, way = 0;
  return {
    root,
    async prepare(tier) {
      if (body && mask) { mask.visible = true; return; }
      joints = jointed(JOINTS, { rim: 0.8, gloss: 0.3 }); looks = face(tier === "high");
      normal = draw(tier === "high", true);
      turned = draw(tier === "high", true, true);
      body = new Mesh(normal, joints.material); mask = new Mesh(disguise(), matte({ gloss: 0.5 }));
      body.name = "thousandfaces hero"; mask.name = "thousandfaces power"; for (const m of [body, mask]) { m.frustumCulled = false; m.matrixAutoUpdate = false; root.add(m); } mask.matrix.makeScale(1e-3, 1e-3, 1e-3);
    },
    frame(m, shots, _state, dt, time) {
      if (!body || !mask || !joints || !looks) return; body.visible = m !== null; const s = shots[0]; mask.visible = !!s;
      if (s) {
        const t = Math.min(1, s.t / Math.max(.01, s.dur)), caught = s.units?.length ?? 0;
        const arc = s.act === "cast" ? Math.sin(t * Math.PI) : 0;
        const dance = s.act === "lure" ? Math.sin(time * 8) : 0;
        const size = s.act === "fade" ? Math.max(.001, 1 - t) : 1 + .04 * caught + dance * .05;
        mask.matrix.makeRotationY(-s.heading + arc * .7 + dance * .32)
          .multiply(m4.makeRotationZ(dance * .19)).scale(one.setScalar(size))
          .setPosition(s.pos[0], s.pos[1] + .82 * arc + (s.act === "lure" ? .38 + .13 * dance : .38 * (s.act === "cast" ? t : 1)), s.pos[2]);
        mask.matrixWorldNeedsUpdate = true;
      }
      if (!m || !normal || !turned) return; body.geometry = m.masked || m.act==="turned" ? turned : normal; way += (m.speed / SIZE) * dt; heroAt(body.matrix, m, SIZE); body.matrixWorldNeedsUpdate = true; if (!m.fresh) return;
      bend(joints.bones, now, pose(m.act === "swapIn" ? "cheer" : m.act, m.t, m.k, way, Math.min(1, m.speed / 6), time), 0.6);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[m.act] ?? "glad", m.tick);
    },
    clear() { for (const m of [body, mask]) { if(m===mask)m?.geometry.dispose(); (m?.material as { dispose(): void } | undefined)?.dispose(); } normal?.dispose(); turned?.dispose(); normal = turned = null; root.clear(); body = mask = null; joints = null; looks = null; },
  };
}
/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#027e8d", second: "#fff0d8", third: "#201635", trim: "#ffc04b", cape: "#d9477f", white: "#ffffff" };
export const hero: HeroFile = {
  id: "thousandfaces", body: { tall: 1.5, top: 1.55, thick: 0.4, wide: 0.5, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.45 : 0.45, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.75, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.55, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.4, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
