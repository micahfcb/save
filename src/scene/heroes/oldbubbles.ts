/** The old koi casts from his lips and hauls the catch with his whole body. */
import { Group, Mesh, Vector3 } from "three";
import { draw, face, fishMaterial, J, JOINT } from "../bosses/oldbubbles/model.ts";
import { bend, pose, hookPoint, type Pose } from "../bosses/oldbubbles/poses.ts";
import { createLasso } from "../bosses/oldbubbles/power.ts";
import type { MoodName } from "../bricks/face.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart } from "./types.ts";

const SIZE = .64;
const MOOD: Record<string, MoodName> = {
  kick: "proud", spin: "shout", toss: "shout", swapIn: "shout", squashed: "dizzy", carried: "scared",
  flying: "dizzy", turned: "smug", sorry: "sad", cast: "shout", pull: "angry", burst: "proud",
};

function createPart(): HeroPart {
  const root = new Group(), now: Pose = JOINT.map(() => [0, 0, 0]), lip = new Vector3();
  root.name = "oldbubbles hero";
  let body: Mesh | null = null, joints: ReturnType<typeof fishMaterial> | null = null;
  let lasso: ReturnType<typeof createLasso> | null = null, looks: ReturnType<typeof face> | null = null;
  let way = 0;
  return {
    root,
    async prepare(tier) {
      if (body && lasso) { body.visible = true; lasso.warm(); return; }
      joints = fishMaterial(); looks = face(); lasso = createLasso();
      body = new Mesh(draw(tier === "high", true), joints.material);
      body.name = "oldbubbles hero";
      body.frustumCulled = false;
      body.matrixAutoUpdate = false;
      root.add(body, lasso.mesh);
    },
    frame(m, shots, state, dt, time) {
      if (!body || !lasso || !joints || !looks) return;
      const s = shots[0];
      body.visible = !!m;
      if (m) {
        way += m.speed / SIZE * dt;
        heroAt(body.matrix, m, SIZE);
        body.matrixWorldNeedsUpdate = true;
        joints.turned.value = Number(m.masked || m.act === "turned");
        joints.cracked.value = Number(m.cracked);
        if (m.fresh) {
          const act = s?.act ?? m.act, k = s ? Math.min(1, s.t / Math.max(.01, s.dur)) : m.k;
          const target = pose(act, s?.t ?? m.t, k, way, Math.min(1, m.speed / 6), time, { tension: Number(act === "pull") });
          bend(joints.bones, now, target, .66);
          looks.frame(joints.bones, joints.bones[J.head], MOOD[act] ?? "glad", m.tick);
        }
        if (s) hookPoint(joints.bones, lip).applyMatrix4(body.matrix);
      }
      lasso.show(s, state, lip);
    },
    clear() {
      body?.geometry.dispose(); joints?.material.dispose(); lasso?.dispose();
      root.clear(); body = joints = looks = lasso = null; way = 0;
    },
  };
}

const CLAY = { main: "#ff7032", second: "#fff3ce", third: "#1bb9a0", trim: "#172440", cape: "#dd1551", white: "#ffffff" };
export const hero: HeroFile = {
  id: "oldbubbles", body: { tall: 1.6, top: 1.61, thick: 0.4, wide: 0.5, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.45 : 0.45, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.75, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.55, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.4, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
