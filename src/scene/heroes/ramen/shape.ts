/**
 * Slurp as a hero, in meters: a small porcelain bowl on two chopsticks, full of noodles, with a sheet of seaweed as a comb and a cape. From behind he is a bowl with a blue band, a mop of noodles above it
 * and the dark comb with an egg beside it.
 */
import type { Model } from "../../cast/pack.ts";
import { type How, type Maker, model, type P3, skeleton, smooth } from "../shared/maker.ts";

/** Kinds for heroes/ramen.ts: a noodle has fine lines along it. */
export const STUFF = { plain: 0, noodle: 1 };
const ARM = [0.44, 0.84, 0.21, 0.21] as const, HIP = 0.44, RIM = 1.02;
const bones = skeleton({ belly: 0.38, head: [0, HIP, 0], arm: ARM, leg: [0.17, 0.42], foot: 0.1, cape: [0.92, -0.4, 0.52], more: [["jaw", [0, 0.68, 0.44], "head"], ["mop", [0, RIM, 0], "head"], ["comb", [0, 1.12, -0.1], "mop"]] });
/** The outside of the bowl: how wide it is at height y. */
const wide = (y: number) => 0.2 + 0.3 * Math.sqrt(Math.max(0, 1 - (Math.max(0, RIM - y) / (RIM - HIP)) ** 2.4));
const cape = (u: number, v: number, up = 0): P3 => { const a = u * (1.05 - 0.1 * v), w = Math.cos(u * Math.PI * 3) * 0.03 * v, r = 0.53 - 0.03 * v + 0.12 * v * v + w + up; return [Math.sin(a) * r, 0.93 - 0.6 * v + 0.04 * u * u * v, -Math.cos(a) * r]; };

export const ramenModel = (): Model => model("hero-ramen", bones, (m: Maker, fine: boolean) => {
  const n = (low: number, high: number) => (fine ? high : low), h = (slot: How["slot"], bone: string, kind = STUFF.plain, more: Partial<How> = {}): How => ({ slot, bone, kind, gloss: 0.8, ...more }), ring = (y: number, r: number, many = n(14, 26)): P3[] => Array.from({ length: many }, (_, i) => { const a = (i / many) * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; }), turned = (way: [number, number][], how: How, at: P3) => m.sheet(way.map(([r, y]) => ring(y, r)), how, { round: true, out: at });
  // The bowl, its foot, and the blue band with a gold line.
  turned([[0.02, HIP], [0.2, HIP], ...(fine ? [0.5, 0.56, 0.64, 0.74, 0.86, 0.96] : [0.52, 0.64, 0.82]).map((y): [number, number] => [wide(y), y]), [0.505, RIM], [0.49, RIM + 0.02], [0.45, RIM - 0.02]], h("main", "head"), [0, 0.8, 0]); turned([[0.18, HIP - 0.06], [0.22, HIP - 0.05], [0.21, HIP + 0.02]], h("second", "body"), [0, HIP, 0]);
  turned([[wide(0.9) + 0.002, 0.9], [wide(0.93) + 0.014, 0.92], [0.516, 0.985], [0.503, 1.0]], h("second", "head"), [0, 0.95, 0]); m.tube(ring(0.89, wide(0.89) + 0.008), () => 0.012, h("skin", "head"), n(4, 5), true); for (let i = 0; i < n(8, 14); i++) { const a = ((i + 0.5) / n(8, 14)) * Math.PI * 2; m.egg([Math.sin(a) * 0.505, 0.945, Math.cos(a) * 0.505], [0.028, 0.022, 0.028], h("main", "head"), 5, 3); }
  // The mop: a heap, and noodles that hang over the rim. Short over his face.
  m.egg([0, RIM, 0], [0.46, 0.14, 0.46], h("metal", "mop", STUFF.noodle), n(14, 24), n(5, 8)); const strands = n(12, 24); for (let i = 0; i < strands; i++) {
    const a = ((i + 0.5) / strands) * Math.PI * 2, w = Math.atan2(Math.sin(a), Math.cos(a)), front = Math.abs(w) < 0.8, own = Math.abs(Math.sin(i * 12.9)), long = front ? 0.05 + 0.05 * own : 0.2 + 0.16 * own, x = Math.sin(a), z = Math.cos(a), r = fine ? 0.036 : 0.05;
    m.tube([[x * 0.25, 1.12, z * 0.25], [x * 0.44, 1.11, z * 0.44], [x * 0.55, RIM, z * 0.55], [x * 0.56, RIM - long * 0.6, z * 0.56], [x * 0.54, RIM - long, z * 0.54]], (k) => r * (1.05 - 0.25 * k), h("metal", "mop", STUFF.noodle), n(4, 6));
  }
  // Comb, egg and fish cake.
  for (const [x, tip, up] of [[0.05, 0.1, 0.42], [-0.15, -0.22, 0.33]]) m.egg([x + tip * 0.5 * up, 1.08 + up / 2, -0.13], [0.14, up / 2 + 0.03, 0.022], h("third", "comb"), n(8, 12), n(4, 7), 5, (p) => [p[0] + tip * (p[1] - 1.08) * 0.8, p[1], p[2]]);
  m.egg([0.27, 1.16, 0.06], [0.13, 0.15, 0.09], h("white", "mop"), n(8, 14), n(5, 8)); m.egg([0.27, 1.15, 0.13], [0.07, 0.07, 0.04], h("accent", "mop"), n(7, 12), n(3, 5)); m.egg([0.27, 1.15, -0.01], [0.07, 0.07, 0.04], h("accent", "mop"), n(7, 12), n(3, 5));
  // The face.
  for (const s of [1, -1]) { m.eye([s * 0.155, 0.84, 0.395], [0.125, 0.14, 0.085], "head", s * 0.28, n(12, 18)); m.egg([s * 0.32, 0.72, 0.335], [0.055, 0.035, 0.025], h("trim", "head"), n(6, 10), n(3, 5)); }
  m.egg([0, 0.68, 0.425], [0.14, 0.065, 0.06], h("mouth", "jaw"), n(10, 18), n(4, 7), 2.3); m.egg([0, 0.65, 0.465], [0.08, 0.027, 0.03], h("tongue", "jaw"), n(7, 12), n(3, 5)); for (const s of [1, -1]) m.egg([s * 0.035, 0.727, 0.475], [0.032, 0.022, 0.014], h("white", "jaw"), 5, 3, 3);
  for (const s of [1, -1]) {
    const N = s > 0 ? "L" : "R";
    // Chopsticks for legs, sandals with two teeth.
    m.tube([[s * 0.17, 0.5, 0], [s * 0.17, 0.3, 0], [s * 0.17, 0.08, 0]], (k) => 0.05 - 0.018 * k, h("shoe", `leg${N}`, STUFF.plain, { to: `foot${N}`, weight: (p) => smooth(0.16, 0.08, p[1]) }), n(6, 9)); m.tube(Array.from({ length: n(6, 9) }, (_, i): P3 => { const a = (i / n(6, 9)) * Math.PI * 2; return [s * 0.17 + Math.sin(a) * 0.042, 0.3, Math.cos(a) * 0.042]; }), () => 0.012, h("skin", `leg${N}`), 4, true);
    m.egg([s * 0.17, 0.085, 0.03], [0.1, 0.022, 0.16], h("lining", `foot${N}`), n(8, 14), n(3, 5), 4); for (const z of [0.1, -0.05]) m.egg([s * 0.17, 0.035, z], [0.09, 0.036, 0.022], h("lining", `foot${N}`), 5, 3, 4);
    // Noodle arms, straight down, with a knot as a hand.
    const [ax, ay, up, down] = ARM, steps = n(6, 10); m.tube(Array.from({ length: steps + 1 }, (_, i): P3 => { const k = i / steps; return [s * (ax - 0.05 * (1 - smooth(0, 0.14, k)) + 0.018 * k), ay - (up + down) * k, 0]; }), () => 0.052, h("metal", `arm${N}`, STUFF.noodle, { to: `fore${N}`, weight: (p) => smooth(ay - up + 0.05, ay - up - 0.05, p[1]) }), n(7, 10)); m.egg([s * (ax + 0.018), ay - up - down - 0.045, 0], [0.088, 0.085, 0.085], h("metal", `hand${N}`, STUFF.noodle), n(8, 14), n(5, 8));
  }
  // Cape with the star of the team.
  const cloth: Partial<How> = { to: "cape2", weight: (p) => smooth(0.74, 0.42, p[1]), group: "cape", gloss: 0.4 }, rows = (up: number) => Array.from({ length: n(4, 7) }, (_, j) => Array.from({ length: n(9, 17) }, (_, i) => cape((i / n(8, 16)) * 2 - 1, j / n(3, 6), up)));
  m.sheet(rows(0.006), h("cape", "cape1", STUFF.plain, cloth), { out: [0, 0.6, 0] }); m.sheet(rows(-0.006), h("cape", "cape1", STUFF.plain, cloth), { out: [0, 0.6, 0], flip: true }); m.tube(Array.from({ length: n(9, 17) }, (_, i) => cape((i / n(8, 16)) * 2 - 1, 1, 0.004)), () => 0.016, h("skin", "cape2", STUFF.plain, { group: "cape" }), 4); m.tube(Array.from({ length: n(9, 17) }, (_, i) => cape((i / n(8, 16)) * 2.1 - 1.05, 0, 0.012)), () => 0.026, h("skin", "head"), n(4, 6));
  m.star(0.14, h("skin", "cape2", STUFF.plain, { group: "cape" }), (x, y, up) => { const v = 0.52 - y / 0.6, r = 0.53 - 0.03 * v + 0.12 * v * v; return cape(Math.asin(x / r) / (1.05 - 0.1 * v), v, 0.035 + up); }); m.star(0.07, h("skin", "head"), (x, y, up) => { const q = 0.55 + y, r = wide(q) + 0.012 + up, a = x / r; return [Math.sin(a) * r, q, Math.cos(a) * r]; });
  // Bad days: a mask around his eyes, and the crack on the back of the bowl.
  m.sheet([[0.75, 0.99], [0.76, 1.06], [0.85, 1.07], [0.94, 1.06], [0.95, 0.99]].map(([y, out]) => ring(y, wide(y) * out, n(16, 28))), h("dark", "head", STUFF.plain, { group: "mask" }), { round: true, out: [0, 0.85, 0] });
  m.crack([[0.05, 0.96], [-0.1, 0.86], [0.08, 0.8], [-0.09, 0.69], [0.08, 0.64], [-0.02, 0.54]], "head", (x, y, up) => { const r = Math.max(0.53, wide(y)) + 0.07 + up, a = x / r; return [Math.sin(a) * r, y, -Math.cos(a) * r]; }, 0.044, 0.04);
});
