/**
 * Sir Nugget as a hero, in meters: a small crispy nugget with his helmet, his moustache and boots of steel. His cape is a leaf of salad, with the gold star of the team.
 */
import type { Model } from "../../cast/pack.ts";
import { type How, type Maker, model, type P3, skeleton, smooth } from "../shared/maker.ts";

/** Kinds for the lines in heroes/nugget.ts. */
export const STUFF = { plain: 0, crispy: 1, leaf: 2 };
const ARM = [0.40, 0.74, 0.22, 0.21] as const, MID = 0.76, R: P3 = [0.42, 0.50, 0.33], E = 2.5;
const bones = skeleton({ belly: 0.40, head: [0, 0.82, 0], arm: ARM, leg: [0.17, 0.32], cape: [0.98, -0.31, 0.62], more: [["jaw", [0, 0.72, 0.28], "head"], ["beard", [0, 0.80, 0.33], "head"], ["plume", [0, 1.44, -0.02], "head"]] });
const bow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;
const lumps = (p: P3): P3 => { const y = p[1] - MID, k = 1 + 0.045 * Math.sin(p[0] * 8 + y * 5 + 1) + 0.04 * Math.sin(y * 9.5 - p[0] * 5); return [p[0] * k * (1 + 0.10 * Math.sin(y * 3 + 0.5)), p[1], p[2] * k]; };
/** The surface of the nugget at a place seen from behind. */
const behind = (x: number, y: number, up: number): P3 => { const s = Math.max(0.02, 1 - Math.abs((y - MID) / R[1]) ** E - Math.abs(x / R[0]) ** E); return [x, y, -(s ** (1 / E) * R[2] * 1.05 + up)]; };
const cape = (u: number, v: number, up = 0): P3 => { const a = u * (1.05 - 0.05 * v), w = Math.cos(u * Math.PI * 7) * 0.045 * v * v * v + Math.cos(u * Math.PI * 3) * 0.02 * v; return [Math.sin(a) * (0.40 + 0.14 * v + w + up), 1.0 - 0.64 * v + 0.05 * u * u * v, -Math.cos(a) * (0.365 + 0.13 * v + w + up)]; };

export const nuggetModel = (): Model => model("hero-nugget", bones, (m: Maker, fine: boolean) => {
  const n = (low: number, high: number) => (fine ? high : low), h = (slot: How["slot"], bone: string, kind = STUFF.plain, more: Partial<How> = {}): How => ({ slot, bone, kind, gloss: 0.5, ...more }), up: Partial<How> = { to: "head", weight: (p) => smooth(0.55, 0.85, p[1]) };
  m.egg([0, MID, 0], R, h("main", "body", STUFF.crispy, up), n(18, 32), n(11, 20), E, lumps);
  // The helmet with its gold rim, and parsley.
  const ring = (y: number, r: number): P3[] => Array.from({ length: n(14, 26) }, (_, i) => { const a = (i / n(14, 26)) * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r * 0.86]; }); m.sheet([[1.165, 0.40], [1.17, 0.435], [1.21, 0.38], [1.32, 0.33], [1.40, 0.24], [1.44, 0.11], [1.445, 0.004]].map(([y, r]) => ring(y, r)), h("metal", "head", STUFF.plain, { gloss: 1 }), { round: true, out: [0, 1.1, 0] }); m.tube([...ring(1.17, 0.425)], () => 0.024, h("skin", "head", STUFF.plain, { gloss: 0.9 }), n(4, 6), true); m.egg([0, 1.455, 0], [0.055, 0.035, 0.055], h("skin", "head"), n(7, 12), n(3, 5));
  m.tube([[0, 1.45, 0], [0, 1.54, -0.02], [0, 1.60, -0.06]], () => 0.018, h("third", "plume"), n(4, 6)); for (const [x, y, z, r] of [[0, 1.66, -0.06, 0.095], [0.08, 1.60, -0.04, 0.07], [-0.08, 1.60, -0.04, 0.07], [0, 1.60, -0.14, 0.08]]) m.egg([x, y, z], [r, r * 0.8, r], h("third", "plume"), n(6, 10), n(4, 7), 2, (p) => { const k = 1 + 0.12 * Math.sin(p[0] * 60) * Math.sin(p[1] * 55); return [x + (p[0] - x) * k, y + (p[1] - y) * k, z + (p[2] - z) * k]; });
  // His face.
  for (const s of [1, -1]) { m.eye([s * 0.138, 0.985, 0.245], [0.125, 0.145, 0.10], "head", s * 0.14, n(12, 18)); m.tube([[s * 0.01, 0.815, 0.385], [s * 0.12, 0.775, 0.395], [s * 0.23, 0.80, 0.345], [s * 0.305, 0.885, 0.29], [s * 0.265, 0.935, 0.295]], (k) => 0.05 * (1 - k) ** 0.7 + 0.012, h("hair", "beard"), n(5, 8)); }
  m.egg([0, 0.87, 0.345], [0.07, 0.058, 0.07], h("accent", "head"), n(7, 12), n(4, 7)); m.egg([0, 0.715, 0.30], [0.11, 0.05, 0.06], h("mouth", "head"), n(8, 14), n(4, 6)); m.egg([0, 0.675, 0.30], [0.10, 0.03, 0.055], h("accent", "jaw"), n(8, 14), n(3, 5));
  for (const s of [1, -1]) {
    const N = s > 0 ? "L" : "R", [ax, ay, a1, a2] = ARM, steps = n(6, 10);
    m.tube(Array.from({ length: steps + 1 }, (_, i): P3 => { const k = i / steps; return [s * (ax - 0.07 * (1 - smooth(0, 0.14, k)) + 0.018 * k), ay - (a1 + a2) * k, 0]; }), () => 0.05, h("accent", `arm${N}`, STUFF.plain, { to: `fore${N}`, weight: (p) => smooth(ay - a1 + 0.05, ay - a1 - 0.05, p[1]) }), n(6, 9)); m.egg([s * (ax + 0.018), ay - a1 - a2 - 0.03, 0], [0.085, 0.085, 0.08], h("metal", `hand${N}`, STUFF.plain, { gloss: 1 }), n(8, 14), n(5, 8), 2.4); m.tube([[s * (ax + 0.016), ay - a1 - a2 + 0.06, 0], [s * (ax + 0.016), ay - a1 - a2 + 0.10, 0]], () => 0.08, h("skin", `hand${N}`), n(6, 10));
    m.tube([[s * 0.17, 0.38, 0], [s * 0.17, 0.2, 0], [s * 0.17, 0.08, 0]], () => 0.058, h("accent", `leg${N}`, STUFF.plain, { to: `foot${N}`, weight: (p) => smooth(0.16, 0.08, p[1]) }), n(6, 9)); m.egg([s * 0.17, 0.07, 0.05], [0.095, 0.075, 0.15], h("metal", `foot${N}`, STUFF.plain, { gloss: 1 }), n(8, 14), n(4, 7), 2.6); m.tube([[s * 0.17, 0.13, -0.01], [s * 0.17, 0.18, -0.01]], () => 0.082, h("skin", `foot${N}`), n(6, 10));
  }
  // The leaf on his back, with the star of the team, and a star on his chest.
  const cloth: Partial<How> = { to: "cape2", weight: (p) => smooth(0.85, 0.48, p[1]), group: "cape", gloss: 0.15 }, cols = n(14, 28), rows = (o: number) => Array.from({ length: n(5, 8) }, (_, j) => Array.from({ length: cols + 1 }, (_, i) => cape((i / cols) * 2 - 1, j / n(4, 7), o)));
  m.sheet(rows(0.006), h("cape", "cape1", STUFF.leaf, cloth), { out: [0, 0.7, 0] }); m.sheet(rows(-0.006), h("lining", "cape1", STUFF.plain, cloth), { out: [0, 0.7, 0], flip: true }); m.tube(Array.from({ length: cols + 1 }, (_, i) => cape((i / cols) * 2 - 1, 1, 0.004)), () => 0.016, h("second", "cape2", STUFF.plain, { group: "cape" }), 4); m.tube(Array.from({ length: cols + 1 }, (_, i) => cape((i / cols) * 2.2 - 1.1, 0, 0.012)), () => 0.026, h("skin", "body"), n(4, 6));
  m.egg([...cape(0, 0.42, 0.012)] as unknown as P3, [0.175, 0.175, 0.014], h("lining", "cape2", STUFF.plain, { group: "cape" }), n(14, 24), n(3, 4)); m.star(0.14, h("skin", "cape2", STUFF.plain, { group: "cape", gloss: 0.9 }), (x, y, o) => { const c = cape(0, 0.42, 0.034 + o); return [c[0] + x, c[1] + y, c[2]]; });
  m.star(0.07, h("skin", "body", STUFF.plain, { gloss: 0.9 }), (x, y, o) => [x, 0.53 + y, 0.305 + o]);
  // Bad days: a mask around his eyes, and the crack in the crust of his back.
  const many = n(16, 28); m.sheet([[0.86, 0.99], [0.87, 1.06], [0.98, 1.09], [1.09, 1.07], [1.10, 0.98]].map(([y, out]) => Array.from({ length: many }, (_, i): P3 => { const a = (i / many) * Math.PI * 2, q = (1 - Math.abs((y - MID) / R[1]) ** E) ** (1 / E) * out, p = lumps([bow(Math.sin(a), 0.8) * R[0] * q, y, bow(Math.cos(a), 0.8) * R[2] * q]); return p; })), h("dark", "head", STUFF.plain, { group: "mask" }), { round: true, out: [0, 0.98, 0] });
  m.crack([[0.05, 1.08], [-0.1, 0.96], [0.08, 0.90], [-0.09, 0.76], [0.08, 0.70], [-0.02, 0.56]], "body", (x, y, o) => { const p = behind(x, y, o); return [p[0], p[1], p[2] - 0.14]; }, 0.046, 0.04);
});
