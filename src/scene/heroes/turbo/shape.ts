/** Turbo as a hero, in meters: a small racer who stands up on his back wheels. His bonnet with the wide mouth is his head, his front wheels are his fists, and the helmet still does not fit. */
import type { Model } from "../../cast/pack.ts";
import { type How, type Maker, model, type P3, skeleton, smooth } from "../shared/maker.ts";

/** Kinds for look.ts. */
export const STUFF = { plain: 0, flake: 1, chrome: 2, rubber: 3, check: 4, cloth: 5 };
const ARM = [0.42, 0.62, 0.2, 0.2] as const, FOOT = 0.2;
const bones = skeleton({ belly: 0.36, head: [0, 0.72, 0], arm: ARM, leg: [0.22, 0.34], foot: FOOT, cape: [0.7, -0.24, 0.46], more: [["jaw", [0, 0.84, 0.06], "head"], ["hat", [0, 1.36, -0.08], "head"]] });
const bow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;
const cape = (u: number, v: number, up = 0): P3 => { const a = u * (1.25 - 0.25 * v), w = Math.cos(u * Math.PI * 3) * 0.03 * v; return [bow(Math.sin(a), 0.85) * (0.36 + 0.13 * v + w + up), 0.7 - 0.5 * v + 0.03 * u * u * v, -bow(Math.cos(a), 0.85) * (0.25 + 0.14 * v + w + up)]; };
const HEAD: P3 = [0, 1.03, 0.02], HALF: P3 = [0.44, 0.29, 0.4];
/** The back of his head, for the crack. */
const behind = (x: number, y: number, up: number): P3 => { const s = Math.max(0.02, 1 - Math.abs((y - HEAD[1]) / HALF[1]) ** 3 - Math.abs(x / HALF[0]) ** 3); return [x, y, HEAD[2] - (s ** (1 / 3) * HALF[2] + up)]; };

export const turboModel = (): Model => model("hero-turbo", bones, (m: Maker, fine: boolean) => {
  const n = (low: number, high: number) => (fine ? high : low), h = (slot: How["slot"], bone: string, kind: number, more: Partial<How> = {}): How => ({ slot, bone, kind, gloss: 0.5, ...more });
  // Head: the bonnet. The lower part of it is the jaw.
  const over = (p: P3): P3 => { const f = (p[2] - HEAD[2]) / HALF[2]; return [p[0] * (1 + 0.05 * f), p[1] < 0.9 && f > -0.1 ? 0.9 + (p[1] - 0.9) * 0.12 : p[1] - 0.05 * Math.max(0, f) ** 2, p[2]]; };
  m.egg(HEAD, HALF, h("main", "head", STUFF.flake), n(16, 30), n(9, 16), 3, over);
  const stripe = Array.from({ length: n(9, 15) }, (_, i) => { const a = -0.05 + (i / n(8, 14)) * Math.PI * 1.02; return [-1, 1].map((s): P3 => { const p = over([0, HEAD[1] + bow(Math.sin(a), 0.667) * HALF[1], HEAD[2] + bow(Math.cos(a), 0.667) * HALF[2]]), k = 1.02; return [s * 0.06, HEAD[1] + (p[1] - HEAD[1]) * k + 0.004, HEAD[2] + (p[2] - HEAD[2]) * k]; }); }); m.sheet(stripe, h("second", "head", STUFF.flake), { out: HEAD });
  m.egg([0, 0.79, 0.1], [0.4, 0.075, 0.34], h("main", "jaw", STUFF.flake), n(14, 26), n(5, 9), 3); m.egg([0, 0.865, 0.1], [0.36, 0.05, 0.3], h("mouth", "head", STUFF.plain), n(10, 18), n(3, 5), 3);
  for (const [y, many, bone] of [[0.872, 7, "head"], [0.858, 6, "jaw"]] as const) for (let i = 0; i < many; i++) { const a = ((i + 0.5) / many - 0.5) * 2.5, x = bow(Math.sin(a), 0.75) * 0.375, z = 0.1 + bow(Math.cos(a), 0.75) * 0.315; m.egg([x, bone === "head" ? y : y + 0.002, z], [0.047, bone === "head" ? 0.045 : 0.036, 0.03], h(i === 1 && bone === "jaw" ? "skin" : "white", bone, i === 1 && bone === "jaw" ? STUFF.chrome : STUFF.plain), n(5, 8), n(3, 5), 3.4); }
  const lip = Array.from({ length: n(9, 17) }, (_, i): P3 => { const a = (i / n(8, 16) - 0.5) * 2.9; return [bow(Math.sin(a), 0.7) * 0.42, 0.915, 0.08 + bow(Math.cos(a), 0.7) * 0.36]; }); m.tube(lip, () => 0.022, h("metal", "head", STUFF.chrome), n(4, 7));
  // Eyes like lamps that pop up.
  for (const s of [1, -1]) { m.eye([s * 0.19, 1.31, 0.15], [0.165, 0.175, 0.13], "head", s * 0.05, n(12, 20)); m.egg([s * 0.19, 1.31, 0.12], [0.18, 0.19, 0.13], h("main", "head", STUFF.flake), n(9, 16), n(6, 9)); m.tube([[s * 0.35, 0.99, -0.04], [s * 0.47, 1.0, -0.1], [s * 0.5, 1.12, -0.18], [s * 0.5, 1.24, -0.24]], (k) => 0.03 + 0.02 * k ** 4, h("metal", "head", STUFF.chrome), n(5, 8)); }
  // The helmet that does not fit.
  const dome: readonly [number, number][] = [[0.215, 1.3], [0.23, 1.33], [0.225, 1.41], [0.185, 1.5], [0.11, 1.555], [0.004, 1.575]], ring = (r: number, y: number): P3[] => Array.from({ length: n(12, 22) }, (_, i) => { const a = (i / n(12, 22)) * Math.PI * 2; return [Math.sin(a) * r, y, -0.1 + Math.cos(a) * r]; }); m.sheet(dome.map(([r, y]) => ring(r, y)), h("lining", "hat", STUFF.flake), { round: true, out: [0, 1.3, -0.1] }); m.tube(Array.from({ length: n(9, 15) }, (_, i): P3 => { const a = 0.16 + (i / n(8, 14)) * (Math.PI - 0.32); return [0, 1.34 + Math.sin(a) * 0.235, -0.1 + Math.cos(a) * 0.235]; }), () => 0.036, h("skin", "hat", STUFF.flake), n(5, 8)); m.tube(ring(0.226, 1.31), () => 0.02, h("second", "hat", STUFF.plain), n(4, 6), true);
  // Trunk: a short frame with a star.
  m.egg([0, 0.52, 0], [0.3, 0.24, 0.22], h("main", "body", STUFF.flake), n(14, 24), n(7, 12), 2.6); m.egg([0, 0.36, 0], [0.27, 0.1, 0.2], h("dark", "body", STUFF.rubber), n(10, 18), n(4, 7), 3); m.star(0.115, h("skin", "body", STUFF.plain, { gloss: 0.6 }), (x, y, up) => [x, 0.54 + y, 0.2 - 0.5 * (x * x + y * y) + up]);
  // Wheels for feet and for fists.
  for (const s of [1, -1]) {
    const N = s > 0 ? "L" : "R", wheel = (c: P3, r: number, wide: number, bone: string) => { const round = (q: number, x: number) => Array.from({ length: n(11, 18) }, (_, i): P3 => { const a = (i / n(11, 18)) * Math.PI * 2; return [c[0] + s * x, c[1] + Math.cos(a) * q, c[2] + Math.sin(a) * q]; }), o = { round: true, out: c }; m.sheet([round(r * 0.6, -wide * 0.5), round(r * 0.9, -wide * 0.5), round(r, -wide * 0.25), round(r, wide * 0.25), round(r * 0.9, wide * 0.5), round(r * 0.62, wide * 0.5)], h("dark", bone, STUFF.rubber), o); m.sheet([round(r * 0.88, wide * 0.52), round(r * 0.76, wide * 0.53)], h("second", bone, STUFF.plain), { round: true, out: [c[0] - s, c[1], c[2]] }); m.sheet([round(r * 0.64, wide * 0.45), round(r * 0.5, wide * 0.3), round(r * 0.2, wide * 0.5), round(0.002, wide * 0.52)], h("skin", bone, STUFF.chrome), { round: true, out: [c[0] - s, c[1], c[2]] }); m.sheet([round(r * 0.62, -wide * 0.42), round(0.002, -wide * 0.42)], h("metal", bone, STUFF.chrome), { round: true, out: [c[0] + s, c[1], c[2]] }); };
    m.tube([[s * 0.17, 0.36, 0], [s * 0.21, 0.28, 0.01], [s * 0.22, FOOT, 0]], () => 0.05, h("metal", `leg${N}`, STUFF.chrome, { to: `foot${N}`, weight: (p) => smooth(0.3, 0.22, p[1]) }), n(5, 8)); wheel([s * 0.29, FOOT, 0.02], FOOT, 0.19, `foot${N}`);
    const [ax, ay, up, down] = ARM, steps = n(5, 10); m.tube(Array.from({ length: steps + 1 }, (_, i): P3 => { const k = i / steps; return [s * (ax - 0.12 * (1 - smooth(0, 0.25, k)) + 0.018 * k), ay - (up + down) * k, 0]; }), (k) => 0.045 + 0.006 * Math.sin(k * 40), h("metal", `arm${N}`, STUFF.chrome, { to: `fore${N}`, weight: (p) => smooth(ay - up + 0.04, ay - up - 0.04, p[1]) }), n(5, 8)); m.egg([s * (ax - 0.03), ay + 0.01, 0], [0.085, 0.075, 0.09], h("main", `arm${N}`, STUFF.flake), n(7, 12), n(4, 7)); wheel([s * (ax + 0.03), ay - up - down - 0.06, 0], 0.135, 0.13, `hand${N}`);
  }
  // Cape with the star of the team, and a hem of checks.
  const cloth: Partial<How> = { to: "cape2", weight: (p) => smooth(0.62, 0.34, p[1]), group: "cape", gloss: 0.1 }, rows = (from: number, to: number, many: number, up: number) => Array.from({ length: many + 1 }, (_, j) => Array.from({ length: n(9, 17) }, (_, i) => cape((i / n(8, 16)) * 2 - 1, from + ((to - from) * j) / many, up)));
  m.sheet(rows(0, 0.8, n(3, 5), 0.006), h("cape", "cape1", STUFF.cloth, cloth), { out: [0, 0.45, 0] }); m.sheet(rows(0.8, 1, 1, 0.006), h("white", "cape1", STUFF.check, cloth), { out: [0, 0.45, 0] }); m.sheet(rows(0, 1, n(3, 5), -0.006), h("cape", "cape1", STUFF.cloth, cloth), { out: [0, 0.45, 0], flip: true });
  m.star(0.135, h("skin", "cape2", STUFF.plain, { group: "cape", gloss: 0.5 }), (x, y, up) => { const v = 0.42 - y / 0.5; return cape(Math.asin(Math.max(-1, Math.min(1, bow(x / (0.36 + 0.13 * v), 1 / 0.85)))) / (1.25 - 0.25 * v), v, 0.02 + up); });
  // Bad days: a mask over the eyes and around his head, and the crack on its back.
  const band = Array.from({ length: n(16, 28) }, (_, i) => (i / n(16, 28)) * Math.PI * 2); m.sheet([[1.0, 1], [1.0, 1.04], [1.1, 1.05], [1.19, 1.04], [1.19, 0.98]].map(([y, out]) => band.map((a): P3 => [bow(Math.sin(a), 0.667) * HALF[0] * out, y, HEAD[2] + bow(Math.cos(a), 0.667) * HALF[2] * out])), h("dark", "head", STUFF.cloth, { group: "mask" }), { round: true, out: HEAD });
  m.crack([[0.03, 1.27], [-0.1, 1.18], [0.09, 1.12], [-0.09, 1.0], [0.08, 0.95], [-0.02, 0.83]], "head", behind, 0.046, 0.046);
});
