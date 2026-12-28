/**
 * Princess Glitz, in meters: a small ball of pink sequins with big eyes, a bun and curls of lilac sugar, a tiara, a tutu and ballet shoes. Her cape is of fine tulle, with the gold star of the team.
 */
import type { Model } from "../../cast/pack.ts";
import { type How, type Maker, model, type P3, skeleton, smooth } from "../shared/maker.ts";

/** Kinds for the lines in heroes/glitz.ts. */
export const STUFF = { plain: 0, sequin: 1, tulle: 2, sugar: 3 };
const ARM = [0.42, 0.78, 0.20, 0.20] as const, MID = 0.80, R: P3 = [0.44, 0.44, 0.41];
const bones = skeleton({ belly: 0.44, head: [0, 0.82, 0], arm: ARM, leg: [0.15, 0.36], cape: [1.0, -0.36, 0.64], more: [["jaw", [0, 0.70, 0.36], "head"], ["bun", [0, 1.26, -0.04], "head"], ["curls", [0, 1.12, 0.05], "head"], ["tutu", [0, 0.56, 0], "body"]] });
const cape = (u: number, v: number, up = 0): P3 => { const a = u * (1.0 - 0.02 * v), w = Math.cos(u * Math.PI * 6) * 0.04 * v * v + Math.cos(u * Math.PI * 3) * 0.02 * v; return [Math.sin(a) * (0.42 + 0.20 * v + w + up), 1.02 - 0.72 * v + 0.05 * u * u * v, -Math.cos(a) * (0.42 + 0.20 * v + w + up)]; };
const behind = (x: number, y: number, up: number): P3 => { const s = Math.max(0.02, 1 - ((y - MID) / R[1]) ** 2 - (x / R[0]) ** 2); return [x, y, -(Math.sqrt(s) * R[2] + up)]; };

export const glitzModel = (): Model => model("hero-glitz", bones, (m: Maker, fine: boolean) => {
  const n = (low: number, high: number) => (fine ? high : low), h = (slot: How["slot"], bone: string, kind = STUFF.plain, more: Partial<How> = {}): How => ({ slot, bone, kind, gloss: 0.5, ...more }), up: Partial<How> = { to: "head", weight: (p) => smooth(0.55, 0.85, p[1]) };
  m.egg([0, MID, 0], R, h("main", "body", STUFF.sequin, { ...up, gloss: 0.8 }), n(18, 34), n(12, 22));
  // Her face (its powder is painted by the shader): big eyes with lashes, a small nose and a smile.
  for (const s of [1, -1]) {
    m.eye([s * 0.152, 0.90, 0.325], [0.135, 0.16, 0.14], "head", s * 0.26, n(12, 20)); for (const [a, l] of [[0.5, 0.07], [0.95, 0.075], [1.4, 0.06]]) { const x = Math.sin(a), y = Math.cos(a), at: P3 = [s * (0.162 + x * 0.125), 0.90 + y * 0.15, 0.40 - 0.09 * x]; m.tube([at, [at[0] + s * x * l * 0.7, at[1] + y * l * 0.6 + 0.012, at[2] + 0.02], [at[0] + s * x * l * 1.2, at[1] + y * l + 0.035, at[2] + 0.012]], (k) => 0.014 * (1 - 0.7 * k), h("dark", "head"), 4); }
    m.egg([s * 0.262, 0.735, 0.300], [0.06, 0.042, 0.03], h("third", "head"), n(8, 12), n(4, 6)); m.egg([s * 0.43, 0.80, 0.02], [0.035, 0.045, 0.035], h("skin", "head", STUFF.plain, { gloss: 1 }), n(6, 10), n(4, 6));
  }
  m.egg([0, 0.775, 0.435], [0.034, 0.028, 0.034], h("third", "head"), n(7, 10), n(4, 6)); m.egg([0, 0.672, 0.385], [0.115, 0.058, 0.055], h("mouth", "head"), n(8, 14), n(4, 6)); m.egg([0, 0.645, 0.405], [0.065, 0.026, 0.038], h("tongue", "jaw"), n(7, 10), n(3, 5)); m.tube([[-0.135, 0.725, 0.375], [-0.07, 0.705, 0.425], [0, 0.695, 0.44], [0.07, 0.705, 0.425], [0.135, 0.725, 0.375]], () => 0.013, h("third", "head"), n(4, 6));
  // Sugar: a cap, one round bun high in the middle, and curls that hang down to her shoulders.
  const sugar = (bone: string): How => h("hair", bone, STUFF.sugar, { gloss: 0.2 }); m.egg([0, 0.98, -0.055], [0.455, 0.325, 0.44], sugar("head"), n(18, 30), n(8, 14), 2, (p) => { const a = Math.atan2(p[0], p[2]), k = 1 + 0.03 * Math.cos(a * 12), low = Math.max(0, 1.02 - p[1]), front = Math.max(0, Math.cos(a)); return [p[0] * k, p[1] + front * low * 0.9, p[2] * k]; });
  m.egg([0, 1.40, -0.05], [0.205, 0.19, 0.205], sugar("bun"), n(12, 20), n(7, 12)); m.tube(Array.from({ length: n(18, 30) }, (_, i): P3 => { const k = i / (n(18, 30) - 1), a = k * Math.PI * 5; return [Math.sin(a) * (0.21 - 0.13 * k), 1.30 + 0.28 * k, -0.05 + Math.cos(a) * (0.21 - 0.13 * k)]; }), (k) => 0.055 - 0.02 * k, sugar("bun"), n(5, 8));
  for (const [x, z, long] of [[0.41, 0.13, 0.46], [0.455, -0.03, 0.54], [0.40, -0.20, 0.50]] as const) for (const s of [1, -1]) m.tube(Array.from({ length: n(10, 18) }, (_, i): P3 => { const k = i / (n(10, 18) - 1), a = k * Math.PI * 4 + z * 9; return [s * (x + 0.03 * Math.sin(Math.PI * k) + 0.032 * Math.cos(a)), 1.06 - long * k, z + 0.032 * Math.sin(a)]; }), (k) => 0.062 * (1 - 0.55 * k), sugar("curls"), n(5, 7));
  // The tiara.
  const T = (a: number, y: number, r = 0.425): P3 => [Math.sin(a) * r, y, -0.02 + Math.cos(a) * r * 0.80]; m.tube(Array.from({ length: n(9, 15) }, (_, i) => T((i / (n(9, 15) - 1) - 0.5) * 2.1, 1.17)), () => 0.022, h("skin", "head", STUFF.plain, { gloss: 1 }), n(4, 6)); for (let i = -2; i <= 2; i++) { const a = i * 0.33, [x, y, z] = T(a, 1.18), tall = 0.15 - 0.035 * Math.abs(i); m.tube([[x, y, z], [x, y + tall, z - 0.01]], (k) => 0.022 * (1 - 0.5 * k), h("skin", "head", STUFF.plain, { gloss: 1 }), n(4, 6)); m.egg([x, y + tall + 0.01, z - 0.01], [0.026, 0.026, 0.026], h(i ? "white" : "third", "head", STUFF.plain, { gloss: 1 }), n(6, 9), n(4, 6)); }
  // The tutu, three layers with a wavy edge.
  for (const [r, y, slot, w] of [[0.66, 0.50, "third", 9], [0.60, 0.545, "main", 8], [0.52, 0.585, "second", 7]] as const) { const rows = [0.36, 0.5, 0.75, 1].map((q, j) => Array.from({ length: w * n(4, 7) }, (_, i): P3 => { const a = i / (w * n(4, 7)) * Math.PI * 2, out = Math.max(0, q - 0.36) / 0.64; return [Math.sin(a) * r * q, y + 0.045 * Math.sin(a * w + j) * out - 0.02 * out, Math.cos(a) * r * q]; })); m.sheet(rows, h(slot, "tutu", STUFF.tulle, { gloss: 0.1 }), { round: true, out: [0, -1, 0] }); m.sheet(rows.map((l) => l.map(([x, y2, z]): P3 => [x, y2 - 0.012, z])), h(slot, "tutu", STUFF.tulle, { gloss: 0.1 }), { round: true, out: [0, 3, 0] }); }
  m.tube(Array.from({ length: n(16, 28) }, (_, i): P3 => { const a = i / n(16, 28) * Math.PI * 2; return [Math.sin(a) * 0.375, 0.605, Math.cos(a) * 0.355]; }), () => 0.024, h("skin", "body", STUFF.plain, { gloss: 1 }), n(4, 6), true);
  for (const s of [1, -1]) {
    const N = s > 0 ? "L" : "R", [ax, ay, a1, a2] = ARM, steps = n(6, 10); m.egg([s * 0.42, 0.79, 0], [0.085, 0.075, 0.085], h("second", `arm${N}`, STUFF.tulle), n(8, 14), n(5, 8));
    m.tube(Array.from({ length: steps + 1 }, (_, i): P3 => { const k = i / steps; return [s * (ax - 0.05 * (1 - smooth(0, 0.14, k)) + 0.018 * k), ay - (a1 + a2) * k, 0]; }), () => 0.045, h("accent", `arm${N}`, STUFF.plain, { to: `fore${N}`, weight: (p) => smooth(ay - a1 + 0.05, ay - a1 - 0.05, p[1]) }), n(6, 9)); m.egg([s * (ax + 0.018), ay - a1 - a2 - 0.03, 0], [0.076, 0.08, 0.072], h("white", `hand${N}`), n(8, 14), n(5, 8), 2.3); m.tube([[s * (ax + 0.016), ay - a1 - a2 + 0.05, 0], [s * (ax + 0.016), ay - a1 - a2 + 0.08, 0]], () => 0.062, h("skin", `hand${N}`, STUFF.plain, { gloss: 1 }), n(6, 10));
    m.tube([[s * 0.15, 0.46, 0], [s * 0.15, 0.24, 0], [s * 0.15, 0.08, 0]], () => 0.052, h("white", `leg${N}`, STUFF.plain, { to: `foot${N}`, weight: (p) => smooth(0.16, 0.08, p[1]) }), n(6, 9)); m.egg([s * 0.15, 0.062, 0.05], [0.08, 0.066, 0.145], h("shoe", `foot${N}`, STUFF.plain, { gloss: 0.8 }), n(8, 14), n(4, 7), 2.4); m.tube([[s * 0.15, 0.13, 0], [s * 0.15, 0.165, 0]], () => 0.062, h("shoe", `foot${N}`), n(6, 10));
  }
  // Her cape with the star of the team.
  const cloth: Partial<How> = { to: "cape2", weight: (p) => smooth(0.85, 0.45, p[1]), group: "cape", gloss: 0.3 }, cols = n(14, 28), rows = (o: number) => Array.from({ length: n(5, 8) }, (_, j) => Array.from({ length: cols + 1 }, (_, i) => cape((i / cols) * 2 - 1, j / n(4, 7), o)));
  m.sheet(rows(0.006), h("cape", "cape1", STUFF.tulle, cloth), { out: [0, 0.7, 0] }); m.sheet(rows(-0.006), h("lining", "cape1", STUFF.plain, cloth), { out: [0, 0.7, 0], flip: true }); m.tube(Array.from({ length: cols + 1 }, (_, i) => cape((i / cols) * 2 - 1, 1, 0.004)), () => 0.018, h("skin", "cape2", STUFF.plain, { group: "cape", gloss: 0.9 }), 4);
  m.egg([...cape(0, 0.42, 0.012)] as unknown as P3, [0.18, 0.18, 0.014], h("lining", "cape2", STUFF.plain, { group: "cape" }), n(14, 24), n(3, 4)); m.star(0.15, h("skin", "cape2", STUFF.plain, { group: "cape", gloss: 0.9 }), (x, y, o) => { const c = cape(0, 0.42, 0.034 + o); return [c[0] + x, c[1] + y, c[2]]; });
  // Bad days: a mask around her eyes, and a crack in her back.
  const many = n(16, 28); m.sheet([[0.80, 0.99], [0.81, 1.02], [0.91, 1.035], [1.01, 1.02], [1.02, 0.99]].map(([y, out]) => Array.from({ length: many }, (_, i): P3 => { const a = (i / many) * Math.PI * 2, q = Math.sqrt(1 - ((y - MID) / R[1]) ** 2) * out; return [Math.sin(a) * R[0] * q, y, Math.cos(a) * (R[2] + 0.01) * q]; })), h("dark", "head", STUFF.plain, { group: "mask" }), { round: true, out: [0, 0.91, 0] });
  m.crack([[0.05, 1.10], [-0.1, 1.0], [0.08, 0.94], [-0.09, 0.82], [0.08, 0.76], [-0.02, 0.64]], "body", (x, y, o) => { const p = behind(x, y, o); return [p[0], p[1], p[2] - 0.10]; }, 0.046, 0.04);
});
