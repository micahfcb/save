/** Queen Buzz as a hero: the figure of the boss, smaller, with a cape and a gold star. His power: sim/powers/queenbee.ts. */
import { Group, Mesh } from "three";
import { draw, puddle, face, J, JOINT, JOINTS } from "../bosses/queenbee/model.ts";
import { bend, pose, type Pose } from "../bosses/queenbee/poses.ts";
import { jointed, matte } from "../bricks/pieces.ts";
import type { MoodName } from "../bricks/face.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = .49;
/** His face in each act. In all others he is glad. */
const MOOD: Record<string, MoodName> = { kick: "proud", spin: "shout", toss: "shout", swapIn: "shout", squashed: "dizzy", carried: "scared", flying: "dizzy", turned: "smug", sorry: "sad" };

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]); root.name = "queenbee hero";
  let normal: ReturnType<typeof draw>|undefined, turned:ReturnType<typeof draw>|undefined;
  let body: Mesh | null = null, pool: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, way = 0;
  return {
    root,
    async prepare(tier) {
      if (body && pool) { pool.visible = true; return; }
      joints = jointed(JOINTS, { rim: 0.8, gloss: 0.3 }); looks = face(); normal=draw(tier==="high",true);turned=draw(tier==="high",true,true);
      body=new Mesh(normal,joints.material); pool=new Mesh(puddle(),matte({gloss:.48}));
      body.name = "queenbee hero"; pool.name = "queenbee power"; for (const m of [body, pool]) { m.frustumCulled = false; m.matrixAutoUpdate = false; root.add(m); } pool.matrix.makeScale(1e-3, 1e-3, 1e-3);
    },
    frame(m, shots, _state, dt, time) {
      if (!body || !pool || !joints || !looks) return; body.visible = m !== null; const s = shots[0]; pool.visible = !!s;
      if (s) {
        const k=Math.min(1,s.t/Math.max(.01,s.dur)),drop=s.act==="drip";
        const r=drop?.33:s.r*(s.act==="fade"?Math.max(.001,1-k):1);
        pool.matrix.makeScale(r,drop?3.35:1,r).setPosition(s.pos[0],drop?s.pos[1]+.26+.42*Math.sin(k*Math.PI):.068,s.pos[2]);
        pool.matrixWorldNeedsUpdate=true;
      }
      if(m && normal && turned)body.geometry=m.masked||m.act==="turned"?turned:normal;
      if (!m) return; way += (m.speed / SIZE) * dt; heroAt(body.matrix, m, SIZE); body.matrixWorldNeedsUpdate = true; if (!m.fresh) return;
      bend(joints.bones, now, pose(m.act === "swapIn" ? "cheer" : m.act, m.t, m.k, way, Math.min(1, m.speed / 6), time), 0.6);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[m.act] ?? "glad", m.tick);
    },
    clear() { for (const m of [body, pool]) { if(m===pool)m?.geometry.dispose(); (m?.material as { dispose(): void } | undefined)?.dispose(); } normal?.dispose();turned?.dispose();root.clear(); body = pool = null; joints = null; looks = null; },
  };
}
/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#ffbf21", second: "#fff0d8", third: "#311833", trim: "#8df4d9", cape: "#d9477f", white: "#ffffff" };
export const hero: HeroFile = {
  id: "queenbee", body: { tall: 1.5, top: 1.55, thick: 0.4, wide: 0.5, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.45 : 0.45, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.75, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.55, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.4, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
