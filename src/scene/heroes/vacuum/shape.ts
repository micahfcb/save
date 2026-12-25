/** The vacuum as a hero, in metres: a striped bag with eyes, a wide mouth with a brush, a handle, two wheels. His left arm is the cord with its plug, his right one the hose with its nozzle. */
import type { Model } from "../../cast/pack.ts";
import { type How, type Maker, model, type P3, skeleton, smooth } from "../shared/maker.ts";

/** Kinds for the chalk of look.ts. */
export const STUFF = { plain: 0, bag: 1, jaw: 2, wheel: 3, hose: 4, cord: 5, solid: 6, cloth: 7, eye: 8 };
const ARM = [0.47, 0.6, 0.31, 0.28] as const, BAG = { y: 1.0, r: [0.35, 0.4, 0.32] as P3 };
const bones = skeleton({ belly: 0.42, head: [0, 0.62, 0], arm: ARM, leg: [0.27, 0.3], foot: 0.135, cape: [0.6, -0.33, 0.42], more: [["jaw", [0, 0.36, -0.1], "body"], ["handle", [0, 1.36, -0.06], "head"]] });
/** The bag is a pear: narrow on top. */
const pear = (p: P3): P3 => { const k = (p[1] - BAG.y) / BAG.r[1], q = 1 - 0.16 * k; return [p[0] * q, p[1], p[2] * q]; };
/** The back of the bag, for what lies on it. */
const behind = (x: number, y: number, up: number): P3 => { const k = (y - BAG.y) / BAG.r[1], q = 1 - 0.16 * k, s = Math.max(0.02, 1 - Math.abs(k) ** 2.2 - Math.abs(x / BAG.r[0] / q) ** 2.2); return [x * (1 + up), y, -(s ** (1 / 2.2) * BAG.r[2] * q + up)]; };
/** Round like the wide part that it hangs over: nearly a box. */
const BOX = 0.72, bow = (v: number, e = BOX) => Math.sign(v) * Math.abs(v) ** e;
const cape = (u: number, v: number, up = 0): P3 => { const a = u * (1.2 - 0.2 * v), w = Math.cos(u * Math.PI * 3) * 0.034 * v; return [bow(Math.sin(a)) * (0.53 + 0.05 * v + w + up), 0.62 - 0.42 * v + 0.035 * u * u * v, -bow(Math.cos(a)) * (0.395 + 0.075 * v + w + up)]; };

export const vacuumModel = (): Model => model("hero-vacuum", bones, (m: Maker, fine: boolean) => {
  const n = (low: number, high: number) => (fine ? high : low), h = (slot: How["slot"], bone: string, kind: number, more: Partial<How> = {}): How => ({ slot, bone, kind, gloss: 0.1, ...more });
  m.egg([0, BAG.y, 0], BAG.r, h("main", "head", STUFF.bag), n(16, 28), n(8, 14), 2.2, pear);
  // His mouth: the wide part with the brush, and a jaw below it.
  m.egg([0, 0.51, 0.02], [0.5, 0.135, 0.37], h("second", "body", STUFF.jaw), n(16, 30), n(6, 9), 3.4);
  m.egg([0, 0.315, 0.03], [0.44, 0.075, 0.33], h("second", "jaw", STUFF.jaw), n(12, 24), n(4, 7), 3);
  m.egg([0, 0.4, 0.05], [0.41, 0.06, 0.27], h("mouth", "body", STUFF.solid), n(9, 16), n(2, 4), 3);
  for (let i = 0; i < n(9, 13); i++) { const k = i / n(8, 12) * 2 - 1, x = k * 0.39, z = 0.05 + 0.33 * Math.sqrt(1 - Math.abs(k) ** 3.4 * 0.6); m.tube([[x, 0.44, z], [x + k * 0.03, 0.32, z + 0.045]], () => 0.014, h(i % 4 === 2 ? "accent" : "white", "body", STUFF.solid), 3); }
  m.egg([0, 0.545, 0.4], [0.065, 0.06, 0.05], h("accent", "body", STUFF.solid), n(7, 14), n(4, 8));
  { const e = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / 3.4); m.sheet([0.50, 0.555].map((y) => Array.from({ length: n(16, 30) }, (_, i): P3 => { const a = (i / n(16, 30)) * Math.PI * 2; return [e(Math.sin(a)) * 0.51, y, 0.02 + e(Math.cos(a)) * 0.38]; })), h("lining", "body", STUFF.solid), { round: true, out: [0, 0.52, 0] }); }
  // Eyes that touch each other, cheeks, brows.
  for (const s of [1, -1]) {
    m.eye([s * 0.118, 1.1, 0.245], [0.125, 0.145, 0.075], "head", s * 0.2, n(12, 18)); m.egg([s * 0.255, 0.9, 0.225], [0.062, 0.045, 0.03], h("accent", "head", STUFF.solid), n(6, 12), n(3, 5));
    // Wheels: they turn when he flies fast.
    const N = s > 0 ? "L" : "R"; const wheel = (r: number, x0: number, x1: number, slot: How["slot"], kind: number) => m.sheet([[r * 0.02, x1], [r * 0.8, x1], [r, (x0 + x1) / 2], [r * 0.8, x0], [r * 0.02, x0]].map(([q, x]) => Array.from({ length: n(9, 16) }, (_, i): P3 => { const a = (i / n(9, 16)) * Math.PI * 2; return [s * x, 0.135 + Math.cos(a) * q, Math.sin(a) * q]; })), h(slot, `foot${N}`, kind), { round: true, out: [s * (x0 + x1) / 2, 0.135, 0] });
    m.tube([[s * 0.27, 0.34, 0], [s * 0.3, 0.14, 0]], () => 0.035, h("second", `leg${N}`, STUFF.plain, { to: `foot${N}`, weight: (p) => smooth(0.24, 0.16, p[1]) }), 5); wheel(0.135, 0.26, 0.36, "white", STUFF.wheel); m.egg([s * 0.355, 0.135, 0], [0.03, 0.052, 0.052], h("accent", `foot${N}`, STUFF.solid), n(4, 10), n(3, 6));
    // Arms hang straight down.
    const [ax, ay, up, down] = ARM, way = (k: number): P3 => [s * (ax - 0.06 * (1 - smooth(0, 0.12, k)) + 0.018 * k), ay - (up + down) * k, 0], steps = n(8, 16), arm = Array.from({ length: steps + 1 }, (_, i) => way(i / steps)), bend = { to: `fore${N}`, weight: (p: P3) => smooth(ay - up + 0.05, ay - up - 0.05, p[1]) };
    if (s > 0) m.tube(arm, () => 0.034, h("lining", "armL", STUFF.cord, bend), n(6, 7)); else m.tube(arm, () => 0.052, h("metal", "armR", STUFF.hose, bend), n(7, 9));
    const x = s * (ax + 0.018), y = ay - up - down;
    if (s > 0) { m.egg([x, y - 0.075, 0], [0.066, 0.085, 0.052], h("white", "handL", STUFF.plain), n(8, 14), n(4, 7), 2.8); for (const q of [-0.032, 0.032]) m.tube([[x, y - 0.14, q], [x, y - 0.225, q]], () => 0.013, h("white", "handL", STUFF.solid), 4); }
    else { const ring = (yy: number, wx: number, wz: number): P3[] => Array.from({ length: n(10, 20) }, (_, i) => { const a = (i / n(10, 20)) * Math.PI * 2, e = (v: number) => Math.sign(v) * Math.abs(v) ** 0.7; return [x + e(Math.sin(a)) * wx, yy, e(Math.cos(a)) * wz]; }); m.sheet([ring(y + 0.02, 0.055, 0.055), ring(y - 0.06, 0.06, 0.075), ring(y - 0.13, 0.07, 0.15), ring(y - 0.19, 0.074, 0.165)], h("accent", "handR", STUFF.plain), { round: true, out: [x, y - 0.08, 0] }); m.sheet([ring(y - 0.19, 0.074, 0.165), ring(y - 0.17, 0.03, 0.1), ring(y - 0.17, 0.001, 0.001)], h("mouth", "handR", STUFF.solid), { round: true, out: [x, y - 0.1, 0] }); }
  }
  // Handle: a pole and a loop, bent a little like a cowlick.
  m.tube([[0, 1.34, -0.05], [0.01, 1.46, -0.07]], () => 0.026, h("white", "handle", STUFF.solid), n(5, 10)); m.tube(Array.from({ length: n(10, 20) }, (_, i): P3 => { const a = (i / n(10, 20)) * Math.PI * 2; return [0.02 + Math.cos(a) * 0.125, 1.545 + Math.sin(a) * 0.085, -0.08]; }), () => 0.026, h("white", "handle", STUFF.solid), n(5, 7), true);
  // Cape with the star of the team.
  const cloth: Partial<How> = { to: "cape2", weight: (p) => smooth(0.56, 0.3, p[1]), group: "cape" }, rows = (up: number) => Array.from({ length: n(4, 6) }, (_, j) => Array.from({ length: n(9, 17) }, (_, i) => cape((i / n(8, 16)) * 2 - 1, j / n(3, 5), up)));
  m.sheet(rows(0.006), h("cape", "cape1", STUFF.cloth, cloth), { out: [0, 0.4, 0] }); m.sheet(rows(-0.006), h("cape", "cape1", STUFF.cloth, cloth), { out: [0, 0.4, 0], flip: true });
  for (const s of [1, -1]) m.tube(Array.from({ length: n(4, 8) }, (_, j) => cape(s, j / n(3, 7), 0.004)), () => 0.014, h("accent", "cape1", STUFF.solid, cloth), 4); m.tube(Array.from({ length: n(9, 17) }, (_, i) => cape((i / n(8, 16)) * 2 - 1, 1, 0.004)), () => 0.016, h("accent", "cape2", STUFF.solid, { group: "cape" }), 4);
  m.star(0.13, h("skin", "cape2", STUFF.solid, { group: "cape", gloss: 0.5 }), (x, y, up) => { const v = 0.52 - y / 0.42, a = Math.asin(bow(x / (0.53 + 0.05 * v), 1 / BOX)); return cape(a / (1.2 - 0.2 * v), v, 0.02 + up); }); m.star(0.066, h("skin", "body", STUFF.solid, { gloss: 0.5 }), (x, y, up) => [x + 0.27, 0.475 + y, 0.355 + up]);
  // Bad days: a mask around the bag, and the crack on its back.
  const band = Array.from({ length: n(16, 28) }, (_, i) => (i / n(16, 28)) * Math.PI * 2); m.sheet([[0.97, 0.98], [0.98, 1.075], [1.09, 1.085], [1.2, 1.075], [1.21, 0.98]].map(([y, out]) => band.map((a): P3 => { const k = (y - BAG.y) / BAG.r[1], q = (1 - 0.16 * k) * (1 - Math.abs(k) ** 2.2) ** (1 / 2.2) * out; return [bow(Math.sin(a), 0.91) * BAG.r[0] * q, y, bow(Math.cos(a), 0.91) * BAG.r[2] * q]; })), h("dark", "head", STUFF.solid, { group: "mask" }), { round: true, out: [0, 1.1, 0] });
  m.crack([[0.04, 1.31], [-0.11, 1.17], [0.09, 1.11], [-0.1, 0.96], [0.09, 0.92], [-0.02, 0.78]], "head", behind, 0.046, 0.046);
});
