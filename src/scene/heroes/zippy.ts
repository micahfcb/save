/** Zippy with his hero cape, and the bag that zips up crooks. */
import { Group, Matrix4, Mesh, Vector3 } from "three";
import type { PowerShot } from "../../contract.ts";
import { makeBag } from "../bosses/zippy/bag.ts";
import { draw, drawMask, FABRIC, face, J, JOINT, plushMaterial } from "../bosses/zippy/model.ts";
import { bend, moods, pose, type Pose } from "../bosses/zippy/poses.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { shadeUnder } from "../kit.ts";
import type { HeroFile, HeroPart } from "./types.ts";

const SIZE = 0.52;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => n * n * (3 - 2 * n);

export function bagPose(shot: PowerShot): { open: number; zip: number; scale: number; pulse: number } {
  const p = clamp(shot.t / Math.max(0.001, shot.dur));
  if (shot.act === "fade") return { open: 0, zip: 1, scale: 1 - 0.91 * ease(p), pulse: 0 };
  if (shot.act === "zip") {
    const zip = ease(clamp(p * 1.75));
    return { open: 1 - zip, zip, scale: 1, pulse: Math.sin(zip * Math.PI) * 0.86 };
  }
  return { open: 0.55 + 0.45 * ease(clamp(p * 4)), zip: 0, scale: 1, pulse: 0.14 * Math.sin(shot.t * 30) };
}

function createPart(): HeroPart {
  const root = new Group(), angles: Pose = JOINT.map(() => [0, 0, 0]);
  const turn = new Matrix4(), scale = new Vector3();
  root.name = "Zippy hero";
  let body: Mesh | null = null, mask: Mesh | null = null, bag: ReturnType<typeof makeBag> | null = null;
  let joint: ReturnType<typeof plushMaterial> | null = null, look: ReturnType<typeof face> | null = null, way = 0;
  return {
    root,
    async prepare(tier) {
      if (body) return;
      const fine = tier !== "low";
      joint = plushMaterial();
      look = face(fine);
      body = new Mesh(draw(fine, true), joint.material);
      body.name = "Zippy's plush figure";
      body.frustumCulled = false;
      body.matrixAutoUpdate = false;
      mask = new Mesh(drawMask(fine), joint.material);
      mask.name = "Zippy bandit mask";
      mask.frustumCulled = false;
      mask.matrixAutoUpdate = false;
      bag = makeBag(fine);
      bag.mesh.matrix.makeScale(1e-3, 1e-3, 1e-3);
      root.add(body, mask, bag.mesh);
    },
    frame(m, shots, _state, dt, time) {
      if (!body || !mask || !bag || !joint || !look) return;
      body.visible = m !== null;
      mask.visible = !!m && (m.masked || m.act === "turned");
      joint.turned.value = mask.visible ? 1 : 0;
      const shot = shots[0];
      bag.mesh.visible = !!shot;
      if (shot) {
        const p = bagPose(shot), wide = shot.r / 0.756 * p.scale;
        const sway = p.open * 0.11 * Math.sin(shot.t * 24);
        bag.frame(p.open, p.zip, p.pulse);
        bag.mesh.matrix.makeRotationY(Math.PI - shot.heading).multiply(turn.makeRotationZ(sway))
          .scale(scale.set(wide, wide, wide))
          .setPosition(shot.pos[0], shot.pos[1] + p.open * 0.07 * (1 + Math.sin(shot.t * 29)), shot.pos[2]);
        bag.mesh.matrixWorldNeedsUpdate = true;
        shadeUnder(shot.pos, shot.r * p.scale, p.scale * 0.8);
      }
      if (!m) return;
      way += m.speed * dt / SIZE;
      heroAt(body.matrix, m, SIZE);
      body.matrixWorldNeedsUpdate = true;
      if (mask.visible) { mask.matrix.copy(body.matrix); mask.matrixWorldNeedsUpdate = true; }
      if (!m.fresh) return;
      const act = m.act === "swapIn" ? "cheer" : m.act;
      bend(joint.bones, angles, pose(act, m.t, m.k, way, Math.min(1, m.speed / 6), time), 0.66);
      look.frame(joint.bones, joint.bones[J.head], moods[act] ?? "glad", m.tick);
    },
    clear() {
      body?.geometry.dispose();
      mask?.geometry.dispose();
      joint?.material.dispose();
      bag?.dispose();
      root.clear();
      body = mask = bag = joint = look = null;
    },
  };
}

const CLAY = { main: FABRIC.teal, second: FABRIC.belly, third: FABRIC.sea, trim: FABRIC.gold, cape: FABRIC.coral, white: "#fff8eb" };
export const hero: HeroFile = {
  id: "zippy",
  body: { tall: 1.56, top: 1.61, thick: 0.52, wide: 0.58, stride: 0.76, swing: 0, bob: 0.025, moves: PAL },
  colors: paint(CLAY),
  turned: paint(CLAY, { color: "#57518c", amount: 0.61 }),
  load: async () => ({
    model: { bones: [
      { name: "body", pos: [0, 0, 0], parent: -1 },
      { name: "head", pos: [0, 0.95, 0.04], parent: 0 },
      ...(["L", "R"] as const).flatMap((side, n) => {
        const x = n ? -0.39 : 0.39, at = 2 + n * 3;
        return [
          { name: `arm${side}`, pos: [x, 0.8, 0.04], parent: 0 },
          { name: `fore${side}`, pos: [x, 0.64, 0.06], parent: at },
          { name: `hand${side}`, pos: [x, 0.52, 0.11], parent: at + 1 },
        ] as { name: string; pos: [number, number, number]; parent: number }[];
      }),
    ] },
    part: createPart(),
  }),
};
