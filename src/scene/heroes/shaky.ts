/** Shaky as a hero: the figure of the boss, smaller, with a cape and a gold star. His power: sim/powers/shaky.ts. */
import { Group, Matrix4, Mesh, Vector3 } from "three";
import { draw, sundae, face, J, JOINT, JOINTS } from "../bosses/shaky/model.ts";
import { bend, pose, type Pose } from "../bosses/shaky/poses.ts";
import { jointed, matte } from "../bricks/pieces.ts";
import type { MoodName } from "../bricks/face.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = .466;
/** His face in each act. In all others he is glad. */
const MOOD: Record<string, MoodName> = { kick: "proud", spin: "shout", toss: "shout", swapIn: "shout", squashed: "dizzy", carried: "scared", flying: "dizzy", turned: "smug", sorry: "sad" };

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]), m4 = new Matrix4(), one = new Vector3(); root.name = "shaky hero";
  let body: Mesh | null = null, ball: Mesh | null = null, joints: ReturnType<typeof jointed> | null = null, looks: ReturnType<typeof face> | null = null, way = 0;
  return {
    root,
    async prepare(tier) {
      if (body && ball) { ball.visible = true; return; }
      joints = jointed(JOINTS, { rim: 0.8, gloss: 0.3 }); looks = face(); body = new Mesh(draw(tier === "high", true), joints.material); ball = new Mesh(sundae(),matte({gloss:.23}));
      body.name = "shaky hero"; ball.name = "shaky power"; for (const m of [body, ball]) { m.frustumCulled = false; m.matrixAutoUpdate = false; root.add(m); } ball.matrix.makeScale(1e-3, 1e-3, 1e-3);
    },
    frame(m, shots, _state, dt, time) {
      if (!body || !ball || !joints || !looks) return; body.visible = m !== null; const s = shots[0]; ball.visible = !!s;
      if(s){
        const drip=s.act==="drip",k=drip?Math.min(1,s.t/.32):0;
        const size=(s.r+.1)*(1-.42*k);
        ball.matrix.makeRotationY(-s.heading)
          .multiply(m4.makeRotationX(drip?0:Math.PI/2))
          .scale(one.set(size,drip?size*(1-k)*.51:size*1.57,size))
          .setPosition(s.pos[0],drip?Math.max(.055,(1-k)*.46):s.pos[1],s.pos[2]);
        ball.matrixWorldNeedsUpdate=true;
      }
      if (!m) return; way += (m.speed / SIZE) * dt; heroAt(body.matrix, m, SIZE); body.matrixWorldNeedsUpdate = true; if (!m.fresh) return;
      bend(joints.bones, now, pose(m.act === "swapIn" ? "cheer" : m.act, m.t, m.k, way, Math.min(1, m.speed / 6), time), 0.6);
      looks.frame(joints.bones, joints.bones[J.head], MOOD[m.act] ?? "glad", m.tick);
    },
    clear() { for (const m of [body, ball]) { m?.geometry.dispose(); (m?.material as { dispose(): void } | undefined)?.dispose(); } root.clear(); body = ball = null; joints = null; looks = null; },
  };
}
/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#ff668e", second: "#fff3ce", third: "#9ee7dd", trim: "#ec1839", cape: "#138c95", white: "#ffffff" };
export const hero: HeroFile = {
  id: "shaky", body: { tall: 1.5, top: 1.55, thick: 0.4, wide: 0.5, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.45 : 0.45, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.75, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.55, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.4, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
