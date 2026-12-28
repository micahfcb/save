/** Dough Don keeps his shop cap and sunglasses. The team's purple cape and two gold stars identify him from either side. */
import { Group, Matrix4, Mesh, ShaderMaterial, Vector3 } from "three";
import type { PowerShot } from "../../contract.ts";
import {
  ARM, BODY, BROW, CAP, CAPE, CRACK, EYES, FORE, FORE_ARM, HAND, HERO_PARTS,
  HIP, LEG, LIPS, MASK, MID, MOUTH, PUPIL, SHADES, SHOULDER, SHUT, TEETH,
  TONGUE, TOP, UPPER_ARM, buildDon,
} from "../bosses/dough/body.ts";
import { PAL } from "../cast/moves/index.ts";
import type { Bone } from "../cast/pack.ts";
import { paint } from "../cast/rig.ts";
import { Forge, donut, spot } from "../worlds/donutdrive/forge.ts";
import { CREAM, GOLD, GOLDEN, PINK } from "../worlds/donutdrive/light.ts";
import { stuff } from "../worlds/donutdrive/stuff.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

const SIZE = 0.44;
const FULL_POSE = new Set(["squashed", "carried", "flying"]);
const CLAY = { main: GOLDEN, second: PINK, third: CREAM, trim: GOLD, cape: "#6535a3", white: "#ffffff" };
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const hide = (matrix: Matrix4) => matrix.makeScale(0, 0, 0);
const readMatrix = (matrix: Matrix4, rows: Float32Array) => matrix.set(
  rows[0], rows[1], rows[2], rows[3],
  rows[4], rows[5], rows[6], rows[7],
  rows[8], rows[9], rows[10], rows[11],
  0, 0, 0, 1,
);

function buildBones(): Bone[] {
  const bones: Bone[] = [
    { name: "body", pos: [0, 0, 0], parent: -1 },
    { name: "head", pos: [0, 1.2, 0], parent: 0 },
  ];
  for (const [n, x] of [["L", 0.55], ["R", -0.55]] as const) {
    const arm = bones.length;
    bones.push(
      { name: `arm${n}`, pos: [x, 0.66, 0], parent: 0 },
      { name: `fore${n}`, pos: [x, 0.45, 0], parent: arm },
      { name: `hand${n}`, pos: [x, 0.24, 0], parent: arm + 1 },
    );
  }
  return bones;
}

/** The signs read the same roll and burst that the simulation uses. The ring spins around its hole while standing on its edge. */
function showShot(mesh: Mesh, shot: PowerShot, roll: number): void {
  const burst = shot.act === "burst", k = burst ? clamp(shot.t / shot.dur) : 0;
  const radius = shot.r * (1 - 0.87 * k);
  mesh.position.set(shot.pos[0], radius + 0.24 * Math.sin(Math.PI * k), shot.pos[2]);
  mesh.rotation.set(0, Math.PI / 2 - shot.heading, roll, "YXZ");
  mesh.scale.set(radius, radius, radius * (1 + 0.28 * k));
}

function animate(parts: Matrix4[], m: Moment, body: Matrix4, limb: Matrix4, joint: Matrix4, stride: number, time: number): void {
  const action = m.act, run = clamp(m.speed / 5), swing = Math.sin(stride);
  const throwIt = action === "toss" || action === "catchAndSlam", grab = action === "grab";
  const attack = action === "kick", cheer = action === "cheer" || action === "swapIn";
  const sad = action === "sorry" || FULL_POSE.has(action);
  const armsUp = m.carries || cheer || throwIt;
  const launch = attack ? Math.sin(clamp(m.k) * Math.PI) : 0;
  const lean = 0.12 * run + 0.19 * launch;
  const pitch = sad ? 0.16 : lean;
  const lift = cheer ? 0.19 * Math.abs(Math.sin(time * 12)) : 0.06 * run * Math.abs(swing);
  body.copy(spot(0, MID + lift, 0, 0, 1, pitch, 0.058 * swing * run));
  parts[BODY].copy(body);
  const put = (part: number, transform: Matrix4) => parts[part].copy(transform).premultiply(body);

  const open = sad ? 0.38 : cheer || attack ? 0.75 : 0.40 + 0.12 * run;
  put(MOUTH, spot(...LIPS, 0, [1.03, open, 1]));
  put(TEETH, spot(LIPS[0], LIPS[1] + 0.13 * open, LIPS[2] + 0.017, 0, [0.85, 0.62, 1]));
  if (cheer || sad) put(TONGUE, spot(LIPS[0], LIPS[1] - 0.08 * open, LIPS[2] + 0.035, 0, [0.7, 0.58, 0.9]));
  else hide(parts[TONGUE]);

  const blink = time % 4.3 > 4.16;
  for (const [i, side] of [[0, 1], [1, -1]] as const) {
    const [ex, ey, ez] = EYES[i];
    put(PUPIL + i, spot(ex, ey, ez, -side * 0.07, 1, sad ? -0.2 : 0));
    put(SHUT + i, spot(ex, ey, ez, 0, 1, blink ? 1.18 : -1.2));
    put(BROW + i, spot(ex, ey + 0.39, ez + 0.1, 0, 1, 0, side * (sad ? -0.26 : 0.23)));

    const [sx, sy, sz] = SHOULDER[i];
    const stroke = side * swing * run;
    const raise = armsUp ? -1.3 : grab ? -0.7 : -0.12 - 0.38 * stroke - 0.4 * launch;
    limb.copy(spot(sx, sy, sz, 0, 1, 0, side * (armsUp ? 0.67 : 0.34)));
    limb.multiply(joint.makeRotationX(raise));
    put(ARM + i, limb);
    limb.multiply(joint.makeTranslation(0, -UPPER_ARM, 0));
    limb.multiply(joint.makeRotationX(grab || armsUp ? -0.72 : -0.26));
    put(FORE + i, limb);
    limb.multiply(joint.makeTranslation(0, -FORE_ARM, 0));
    put(HAND + i, limb);
    const [hx, hy, hz] = HIP[i];
    put(LEG + i, spot(hx, hy + Math.max(0, stroke) * 0.16, hz, 0, 1, stroke * 0.58, side * 0.04));
  }

  put(CAP, spot(TOP[0] + 0.1, TOP[1] + 0.02, TOP[2] - 0.17, 0, 1, 0, -0.1));
  if (sad && !m.masked) put(SHADES, spot(0, 1.1, 0.50, 0, 1, -0.58));
  else put(SHADES, spot(0, 0.82, 0.67));
  if (m.masked) put(MASK, spot(0, 0, 0));
  else hide(parts[MASK]);

  put(CAPE, spot(0, 0.75, -0.36, 0, 1, 0.15 + 0.52 * run + 0.12 * swing));
  if (m.cracked) parts[CRACK].copy(parts[CAPE]);
  else hide(parts[CRACK]);
  if (m.carries) {
    m.hand[0] = 0;
    m.hand[1] = m.act === "spin" ? 0.88 : 1.37;
    m.hand[2] = m.act === "spin" ? 0.66 : 0.25;
  }
}

function createPart(): HeroPart {
  const root = new Group();
  root.name = "dough hero";
  const place = new Matrix4(), trunk = new Matrix4(), local = new Matrix4(), limb = new Matrix4(), joint = new Matrix4();
  const scale = new Vector3(SIZE, SIZE, SIZE);
  let figure: Mesh | null = null, wheel: Mesh | null = null;
  let parts: Matrix4[] = [], stride = 0, roll = 0, shotId = -1;

  return {
    root,
    async prepare(tier) {
      if (figure) return;
      const low = tier === "low";
      const bake = stuff({ parts: HERO_PARTS, figure: true });
      parts = bake.uniforms.uPart.value as Matrix4[];
      figure = new Mesh(buildDon(low, true), bake);
      figure.name = "dough hero";
      figure.matrixAutoUpdate = false;
      figure.frustumCulled = false;
      const forge = new Forge(0, low);
      donut(forge, new Matrix4(), 3, PINK, low, { sprinkles: low ? 10 : 22 });
      wheel = new Mesh(forge.done(), stuff({ far: true }));
      wheel.name = "rolling donut";
      wheel.frustumCulled = false;
      wheel.scale.setScalar(1e-3);
      root.add(figure, wheel);
    },
    frame(m, shots, _state, dt, time) {
      if (!figure || !wheel) return;
      const shot = shots[0];
      wheel.visible = !!shot;
      if (shot) {
        if (shotId !== shot.id) { shotId = shot.id; roll = 0; }
        if (shot.act === "roll") roll -= Math.hypot(shot.vel[0], shot.vel[2]) * dt / shot.r;
        showShot(wheel, shot, roll);
      }
      figure.visible = !!m;
      if (!m) return;
      stride += m.speed * dt * 4.3;
      readMatrix(place, m.place);
      const cast = m.bone("body");
      if (FULL_POSE.has(m.act)) readMatrix(trunk, cast);
      else {
        trunk.makeScale(Math.hypot(cast[0], cast[4], cast[8]), Math.hypot(cast[1], cast[5], cast[9]), Math.hypot(cast[2], cast[6], cast[10]));
        trunk.setPosition(0, Math.max(0, cast[7]), 0);
      }
      figure.matrix.copy(place).multiply(trunk).scale(scale);
      figure.matrixWorldNeedsUpdate = true;
      animate(parts, m, local, limb, joint, stride, time);
    },
    clear() {
      for (const mesh of [figure, wheel]) {
        if (!mesh) continue;
        mesh.geometry.dispose();
        (mesh.material as ShaderMaterial).dispose();
      }
      root.clear();
      figure = wheel = null;
      parts = [];
      stride = roll = 0;
      shotId = -1;
    },
  };
}

export const hero: HeroFile = {
  id: "dough",
  body: { tall: 1.55, top: 1.5, thick: 0.35, wide: 0.59, stride: 0.72, swing: 0, bob: 0.02, moves: PAL },
  colors: paint(CLAY),
  turned: paint(CLAY, { color: "#513770", amount: 0.55 }),
  load: async () => ({ model: { bones: buildBones() }, part: createPart() }),
};
