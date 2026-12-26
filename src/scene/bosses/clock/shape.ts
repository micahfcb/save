/** The shapes of Tick Tock, made by code. Everything of the body is measured from the middle of his drum, the front is +z. The boss, the hero and the two little alarm clocks of the waves share it. */
import { type BufferGeometry, Matrix4, Vector3 } from "three";
import { Shape } from "../octopus/shapes.ts";

export const BONE = { body: 0, eyeL: 1, eyeR: 2, browL: 3, browR: 4, armL: 5, armR: 6, handL: 7, handR: 8, footL: 9, footR: 10, tacheL: 11, tacheR: 12, mouth: 13, bellL: 14, bellR: 15, hammer: 16, key: 17, bubble: 18, cap: 19, cog: 20, legL: 21, legR: 22, cape: 23 } as const, BONES = 24;
export const STUFF = { coat: 0, face: 1, eye: 2, brass: 3, clay: 4, hand: 5, limb: 6, bubble: 7, mouth: 8, cap: 9, cape: 10 } as const;
/** Radius of the drum, and where its face is. */
export const DRUM = { r: 1.14, front: 0.56, back: -0.72 };
const turned = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, k = 1) => new Matrix4().makeRotationX(rx).premultiply(new Matrix4().makeRotationY(ry)).premultiply(new Matrix4().makeRotationZ(rz)).scale(new Vector3(k, k, k)).setPosition(x, y, z);
const hoop = (s: Shape, r: number, thick: number, cols: number, rows: number, flat = 1) => s.sheet(cols, rows, (a, b) => { const t = a * Math.PI * 2, w = b * Math.PI * 2; return new Vector3(Math.sin(t) * (r + thick * Math.cos(w)), Math.cos(t) * (r + thick * Math.cos(w)), Math.sin(w) * thick * flat); }, [1, 1], true);
/** A soft pillow in the form of a star. */
function star(s: Shape, m: Matrix4, r: number, thick: number, sides: number): void { s.at(m).sheet(sides, 4, (a, b) => { const t = a * Math.PI * 2, w = (b - 0.5) * Math.PI, k = r * (0.74 + 0.26 * Math.cos(t * 5)) * Math.cos(w); return new Vector3(Math.sin(t) * k, Math.cos(t) * k, Math.sin(w) * thick); }); }

export type Kind = "boss" | "hero" | "small";
/** k: how many sides round things get, 1.7 near and 1 on weak devices. */
export function bodyShape(k: number, kind: Kind = "boss"): BufferGeometry {
  const s = new Shape(), q = (n: number) => Math.max(4, Math.round(n * k)), B = BONE, S = STUFF, { r, front, back } = DRUM, forward = Math.PI / 2;
  // The drum: enamel with a round back, a step of brass before and behind, and the bezel around the dial.
  s.use(B.body, S.coat, "#ffffff").at(turned(0, 0, 0, forward)).lathe(q(30), [[0.02, back - 0.16], [0.55, back - 0.12], [0.92, back], [r + 0.02, back + 0.24], [r + 0.07, back + 0.55], [r + 0.05, front - 0.16], [r, front - 0.04]]);
  s.lathe(q(30), [[r - 0.02, front - 0.10], [r + 0.10, front - 0.06], [r + 0.13, front + 0.04], [r + 0.04, front + 0.14], [r - 0.02, front + 0.14]]);
  s.use(B.body, S.brass, "#eda83c").lathe(q(30), [[r - 0.01, front + 0.13], [r - 0.05, front + 0.17], [r - 0.11, front + 0.13], [r - 0.15, front - 0.02]]).lathe(q(26), [[0.99, back - 0.04], [1.08, back + 0.08], [1.12, back + 0.15], [1.10, back + 0.20]]);
  s.use(B.body, S.face, "#fff3d8").at().sheet(q(28), 3, (a, b) => { const t = a * Math.PI * 2, d = b * (r - 0.12); return new Vector3(Math.sin(t) * d, Math.cos(t) * d, front + 0.07 - 0.07 * b * b); }, [1, 1], true);
  // The nose is the axle of the hands.
  s.use(B.body, S.brass, "#f2a63a").at().blob(q(11), q(7), 0, -0.05, front + 0.19, 0.17, 0.155, 0.17);
  for (const b of [B.eyeL, B.eyeR]) s.use(b, S.eye, "#ffffff").at().blob(q(14), q(10), 0, 0, 0, 1, 1, 1);
  for (const b of [B.browL, B.browR]) s.use(b, S.hand, "#1b2350").at().sheet(q(8), q(5), (a, c) => { const t = a * Math.PI * 2, x = c * 2 - 1, w = 0.075 * Math.sqrt(Math.max(0, 1 - Math.abs(x) ** 4)); return new Vector3(x * 0.27, 0.07 * (1 - x * x) + Math.cos(t) * w, Math.sin(t) * w); }, [1, 1], true);
  // The moustache: two hands of a clock with fat bellies, and a tip that curls up. They go along x from the nose.
  for (const [b, side, long] of [[B.tacheL, -1, 0.86], [B.tacheR, 1, 0.98]] as const) s.use(b, S.hand, "#1b2350").at().sheet(q(8), q(13), (a, c) => { const t = a * Math.PI * 2, w = (0.055 + 0.125 * Math.exp(-(((c - 0.42) / 0.2) ** 2)) + 0.03 * Math.exp(-(((c - 0.86) / 0.06) ** 2))) * Math.min(1, c * 14 + 0.25) * Math.sqrt(Math.max(0, 1 - c ** 9)), y = -0.17 * Math.sin(c * Math.PI * 0.95) + 0.34 * c ** 4; return new Vector3(side * c * long, y + Math.cos(t) * w, 0.02 + Math.sin(t) * 0.075 * Math.min(1, w * 14)); }, [1, 1], side > 0);
  s.use(B.mouth, S.mouth, "#5a1030").at().sheet(q(16), 4, (a, b) => { const t = a * Math.PI * 2; return new Vector3(Math.sin(t) * b, Math.cos(t) * b, 0.05 * (1 - b * b)); }, [1, 1], true);
  // Bells on short posts, and the hammer between them.
  for (const b of [B.bellL, B.bellR]) { s.use(b, S.brass, "#eda83c").at().lathe(q(20), [[0.40, 0.0], [0.50, -0.01], [0.52, 0.04], [0.47, 0.18], [0.36, 0.33], [0.20, 0.42], [0.02, 0.45]]).lathe(q(16), [[0.02, 0.10], [0.30, 0.08], [0.44, 0.0]]); s.use(b, S.brass, "#b86a24").at().blob(q(8), q(5), 0, 0.48, 0, 0.10, 0.09, 0.10).lathe(q(7), [[0.07, -0.36], [0.07, 0.1]]); }
  s.use(B.hammer, S.brass, "#b86a24").at().lathe(q(6), [[0.045, 0], [0.04, 0.42]]); s.use(B.hammer, S.brass, "#e8edf5").at(turned(0, 0.46, 0, 0, 0, forward)).lathe(q(10), [[0.02, -0.18], [0.11, -0.17], [0.12, 0], [0.11, 0.17], [0.02, 0.18]]);
  // The key along -z, with two wings like a butterfly.
  s.use(B.key, S.brass, "#f5bb48").at(turned(0, 0, 0, -forward)).lathe(q(9), [[0.10, -0.3], [0.10, 0.44], [0.17, 0.47], [0.17, 0.60], [0.09, 0.64]]); for (const side of [-1, 1]) hoop(s.at(turned(side * 0.50, 0, -0.80, 0, 0, 0).multiply(new Matrix4().makeScale(1, 0.90, 1))), 0.38, 0.135, q(18), q(6), 0.8); s.at().blob(q(8), q(5), 0, 0, -0.76, 0.20, 0.20, 0.15);
  // Arms go along +y from 0 to 1. The gloves have a thumb and three fingers.
  for (const [arm, hand, side] of [[B.armL, B.handL, -1], [B.armR, B.handR, 1]] as const) {
    s.use(arm, S.limb, "#1b2350").at().lathe(q(8), [[0.12, 0], [0.095, 0.3], [0.09, 0.7], [0.11, 1]]); s.use(hand, S.clay, "#fffaf0").at().lathe(q(9), [[0.10, -0.06], [0.18, -0.05], [0.19, 0.05], [0.14, 0.08]]).blob(q(9), q(6), 0, 0.25, 0, 0.23, 0.21, 0.16, 0.85);
    for (const [x, y, lean, long] of [[-0.14, 0.38, 0.2, 0.16], [0, 0.43, 0, 0.19], [0.14, 0.38, -0.2, 0.16]]) s.at(turned(x, y, 0, 0.12, 0, lean)).blob(q(6), q(5), 0, long * 0.4, 0, 0.08, long, 0.082); s.at(turned(-side * 0.2, 0.19, 0.03, 0, 0, side * 0.95)).blob(q(6), q(5), 0, 0.1, 0, 0.078, 0.16, 0.082);
  }
  // Short legs, and round blue shoes with a dark sole.
  for (const [leg, foot] of [[B.legL, B.footL], [B.legR, B.footR]] as const) { s.use(leg, S.limb, "#1b2350").at().lathe(q(8), [[0.13, 0], [0.11, 0.5], [0.13, 1]]); s.use(foot, S.clay, "#1b2350").at().blob(q(12), 5, 0, 0.055, 0.13, 0.30, 0.075, 0.44, 0.8); s.use(foot, S.clay, "#3f7fe0").at().blob(q(12), q(7), 0, 0.19, 0.12, 0.27, 0.18, 0.40, 0.85); }
  if (kind === "hero") {
    s.use(B.body, S.brass, "#ffcf3a"); star(s, turned(0, -0.98, front + 0.17, 0.1), 0.24, 0.07, q(12));
    // The cape hangs from his back, around the key. uv: x across, y down.
    s.use(B.cape, S.cape, "#6b3fd6").at().sheet(q(10), q(8), (a, b) => { const x = (a - 0.5) * 2, y = 0.92 - b * 2.1, w = x * (0.62 + 0.70 * Math.sqrt(b)), fold = 0.10 * Math.sin(x * 9.5) * b; return new Vector3(w, y - 0.92, -0.12 - 0.28 * Math.sqrt(Math.max(0, 1 - x * x * 0.8)) - 0.30 * b + fold); }, [1, 1]);
    return s.geometry();
  }
  // Around his snoring: a bubble at his nose. A striped cap for the night, with a woolen ball at its tip.
  s.use(B.bubble, S.bubble, "#bff5e6").at().blob(q(14), q(9), 0, 0, 0, 1, 1, 1);
  if (kind === "boss") {
    const line = (b: number) => new Vector3(0.12 + 0.95 * b * b, 0.10 + 1.02 * Math.sin(b * 2.1) * 0.72, -0.10 * b); s.use(B.cap, S.cap, "#fffaf0").at().sheet(q(16), q(12), (a, b) => { const t = a * Math.PI * 2, c = line(b), d = line(b + 0.02).sub(line(b - 0.02)).normalize(), w = 0.44 * (1 - b) ** 0.75 + 0.05, side = new Vector3(d.y, -d.x, 0); return c.addScaledVector(side, Math.cos(t) * w).add(new Vector3(0, 0, Math.sin(t) * w)); }, [1, 1], true);
    s.use(B.cap, S.clay, "#fffaf0").at(turned(0.12, 0.10, 0, 0, 0, 0).multiply(new Matrix4().makeRotationZ(-0.02))).sheet(q(16), q(5), (a, b) => { const t = a * Math.PI * 2, w = b * Math.PI * 2, d = 0.47 + 0.10 * Math.cos(w); return new Vector3(Math.sin(t) * d, 0.09 * Math.sin(w), Math.cos(t) * d); }, [1, 1], true); const tip = line(1); s.at().blob(q(9), q(6), tip.x + 0.06, tip.y - 0.10, tip.z, 0.17, 0.17, 0.17);
    // The cog that he snores out, standing on its edge: its axle is x.
    const teeth = 11, on = turned(0, 0, 0, 0, Math.PI / 2), rim = (a: number) => { const f = (a * teeth) % 1, up = f < 0.12 ? f / 0.12 : f < 0.45 ? 1 : f < 0.57 ? (0.57 - f) / 0.12 : 0; return 0.70 + 0.24 * up; }; s.use(B.cog, S.brass, "#ffb02e").at(on).sheet(teeth * 8, 1, (a, b) => { const t = a * Math.PI * 2, d = rim(a); return new Vector3(Math.sin(t) * d, Math.cos(t) * d, 0.22 - 0.44 * b); }, [1, 1], true);
    for (const z of [-1, 1]) s.sheet(teeth * 8, 2, (a, b) => { const t = a * Math.PI * 2, d = b < 0.6 ? 0.30 + b * 0.35 : 0.51 + (rim(a) - 0.51) * (b - 0.6) / 0.4; return new Vector3(Math.sin(t) * d, Math.cos(t) * d, z * (b < 0.4 ? 0.12 : 0.22)); }, [1, 1], z > 0); s.use(B.cog, S.clay, "#c4532a").blob(q(9), q(6), 0, 0, 0, 0.32, 0.32, 0.34, 0.8);
  }
  return s.geometry();
}
