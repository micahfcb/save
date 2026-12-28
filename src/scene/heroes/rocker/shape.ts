/** Larry as a hero, in meters: a small guitar on two short legs with a cape. The sound hole with the piano keys is his mouth, the bridge his moustache, and the wild blue wig is stuck on again. */
import type { Model } from "../../cast/pack.ts";
import { FLASH, flashFaces } from "../../worlds/stage/finish.ts";
import { type How, type Maker, model, type P3, skeleton, smooth } from "../shared/maker.ts";

/** Kinds for look.ts. */
export const STUFF = { plain: 0, burst: 1, chrome: 2, leather: 3, hair: 4, cloth: 5, enamel: 6, satin: 7 };
const ARM = [0.4, 0.86, 0.19, 0.19] as const;
const bones = skeleton({ belly: 0.36, head: [0, 0.78, 0], arm: ARM, leg: [0.16, 0.32], cape: [0.98, -0.2, 0.66], more: [["jaw", [0, 0.74, 0.17], "body"], ["wig", [0, 1.2, 0], "head"]] });
/** Half of the width of the guitar at a height: a round belly, a waist, shoulders. */
const LINE = [[0.30, 0.10], [0.36, 0.28], [0.46, 0.385], [0.58, 0.42], [0.72, 0.385], [0.86, 0.305], [0.94, 0.285], [1.04, 0.325], [1.13, 0.325], [1.20, 0.25], [1.245, 0.08]] as const, DEEP = 0.175;
const half = (y: number) => { let i = 0; while (i < LINE.length - 2 && y > LINE[i + 1][0]) i++; const [a, u] = LINE[i], [b, v] = LINE[i + 1]; return u + (v - u) * smooth(a, b, y); };
const bow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;
/** A place on the skin: around (0 in front) and height. */
const skin = (a: number, y: number, up = 0): P3 => { const w = half(y); return [bow(Math.sin(a), 0.62) * (w + up), y, bow(Math.cos(a), 0.5) * (Math.min(DEEP, w * 0.8) + up)]; };
/** Straight ahead on his front, or on his back. */
const face = (x: number, y: number, up: number, s = 1): P3 => [x, y, s * (Math.min(DEEP, half(y) * 0.8) * (1 - (Math.abs(x) / half(y)) ** 4 * 0.5) + up)];
const cape = (u: number, v: number, up = 0): P3 => { const a = u * (1.3 - 0.25 * v), w = Math.cos(u * Math.PI * 3) * 0.032 * v; return [bow(Math.sin(a), 0.85) * (0.33 + 0.2 * v + w + up), 0.99 - 0.66 * v + 0.03 * u * u * v, -bow(Math.cos(a), 0.85) * (0.225 + 0.15 * v + w + up)]; };

export const rockerModel = (): Model => model("hero-rocker", bones, (m: Maker, fine: boolean) => {
  const n = (low: number, high: number) => (fine ? high : low), h = (slot: How["slot"], bone: string, kind: number, more: Partial<How> = {}): How => ({ slot, bone, kind, gloss: 0.4, ...more }), nod: Partial<How> = { to: "head", weight: (p) => smooth(0.8, 0.98, p[1]) };
  // The guitar. It bends at its waist, so the eyes nod and the mouth stays.
  const around = n(16, 28), ring = (y: number, up = 0) => Array.from({ length: around }, (_, i) => skin((i / around) * Math.PI * 2, y, up)), heights = fine ? [0.3, 0.33, 0.36, 0.41, 0.46, 0.52, 0.58, 0.65, 0.72, 0.79, 0.86, 0.94, 1.0, 1.04, 1.09, 1.13, 1.17, 1.2, 1.225, 1.245] : [0.3, 0.36, 0.46, 0.58, 0.72, 0.86, 0.94, 1.04, 1.13, 1.2, 1.245];
  m.sheet([...heights.map((y) => ring(y)), ring(1.245).map((): P3 => [0, 1.25, 0])], h("main", "body", STUFF.burst, nod), { round: true, out: [0, 0.7, 0] });
  // Trousers with a belt, and the star of the team as its buckle.
  m.sheet([ring(0.29, 0.0).map((): P3 => [0, 0.28, 0]), ...[0.3, 0.36, 0.42, 0.485].map((y) => ring(y, 0.018))], h("second", "body", STUFF.leather), { round: true, out: [0, 0.6, 0] }); m.tube(ring(0.49, 0.022), () => 0.02, h("shoe", "body", STUFF.leather), n(4, 6), true); m.star(0.115, h("skin", "body", STUFF.plain, { gloss: 0.6 }), (x, y, up) => face(x, 0.45 + y, 0.045 + up));
  // Mouth: a dark hole with a rosette as lips, upper keys, and a jaw with the lower ones.
  const hole = (r: number, up: number, y0 = 0.72): P3[] => Array.from({ length: n(14, 22) }, (_, i) => { const a = (i / n(14, 22)) * Math.PI * 2; return face(Math.sin(a) * r * 1.3, y0 + Math.cos(a) * r, up); }); m.sheet([hole(0.125, 0.012), hole(0.002, 0.014)], h("mouth", "body", STUFF.plain), { round: true, out: [0, 0.72, 0] }); m.tube(hole(0.135, 0.012), () => 0.026, h("accent", "body", STUFF.enamel), n(5, 8), true);
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.047, q = 0.036 - 0.004 * Math.abs(i - 2.5); m.egg(face(x, 0.815 - q, 0.026), [0.021, q, 0.018], h("white", "body", STUFF.plain, { gloss: 0.6 }), n(5, 8), n(3, 5), 4); if (i < 5 && i !== 2) m.egg(face(x + 0.0235, 0.822 - q * 0.6, 0.045), [0.012, q * 0.62, 0.012], h("dark", "body", STUFF.plain), n(4, 6), 3, 4); } for (let i = 0; i < 5; i++) m.egg(face((i - 2) * 0.047, 0.628, 0.026), [0.021, 0.024, 0.018], h(i === 1 ? "skin" : "white", "jaw", STUFF.plain, { gloss: 0.6 }), n(5, 8), n(3, 5), 4); m.egg(face(0, 0.665, 0.028), [0.07, 0.035, 0.03], h("tongue", "jaw", STUFF.plain, { gloss: 0.6 }), n(7, 12), n(4, 6));
  // Moustache with its pins, eyes, lids and brows come from the shared face.
  for (const s of [1, -1]) m.tube([[0, 0.905], [0.09, 0.925], [0.18, 0.905], [0.265, 0.925], [0.30, 0.985]].map(([x, y]) => face(s * x, y, 0.035)), (k) => 0.044 - 0.034 * k ** 2, h("dark", "body", STUFF.leather, nod), n(6, 9)); for (let i = 0; i < 4; i++) m.egg(face((i - 1.5) * 0.05, 0.93, 0.075), [0.014, 0.014, 0.012], h("metal", "body", STUFF.chrome, nod), 5, 4);
  for (const s of [1, -1]) { m.egg([s * 0.145, 1.09, 0.13], [0.15, 0.158, 0.085], h("main", "head", STUFF.plain), n(9, 16), n(6, 9)); m.eye([s * 0.145, 1.085, 0.15], [0.135, 0.145, 0.10], "head", s * 0.05, n(12, 20)); }
  // Strings, neck and head with its pegs, and the wig over it.
  for (let i = 0; i < 4; i++) m.tube([face((i - 1.5) * 0.045, 0.93, 0.075), face((i - 1.5) * 0.04, 1.1, 0.075), [(i - 1.5) * 0.028, 1.27, 0.07], [(i - 1.5) * 0.022, 1.4, 0.07]], () => 0.006, h("metal", "body", STUFF.chrome, nod), 3); m.egg([0, 1.33, 0.01], [0.075, 0.15, 0.05], h("third", "head", STUFF.plain), n(6, 10), n(4, 7), 4);
  m.egg([0, 1.41, -0.02], [0.2, 0.15, 0.17], h("lining", "wig", STUFF.hair), n(10, 18), n(6, 10)); const many = n(9, 13);
  for (let i = 0; i < many; i++) { const a = 0.95 + (i / (many - 1)) * (Math.PI * 2 - 1.9), s = Math.sin(a), c = Math.cos(a), long = 0.30 + 0.07 * ((i * 5) % 3); m.tube(Array.from({ length: n(5, 8) }, (_, j): P3 => { const k = j / n(4, 7); return [s * (0.12 + 0.24 * Math.sin(k * 1.6)), 1.47 + 0.05 * Math.sin(k * 3) - long * k ** 1.3, c * (0.10 + 0.17 * Math.sin(k * 1.6)) - 0.03]; }), (k) => 0.075 * (0.7 + 0.5 * Math.sin(k * 2.4)) * (1 - 0.93 * k ** 3), h("lining", "wig", STUFF.hair), n(5, 8)); }
  for (const [x, z, t, q] of [[-0.10, 0, 0.6, 0.19], [0.01, 0.02, 0.05, 0.25], [0.11, -0.02, -0.6, 0.19], [-0.05, -0.09, 0.3, 0.21], [0.07, 0.06, -0.3, 0.2]]) m.tube(Array.from({ length: 4 }, (_, j): P3 => { const k = j / 3; return [x - Math.sin(t) * q * k, 1.48 + Math.cos(t) * q * k, z + 0.03 * Math.sin(k * 3)]; }), (k) => 0.07 * (1 - 0.94 * k ** 1.6), h("lining", "wig", STUFF.hair), n(5, 7)); m.tube([[0.04, 1.5, 0.12], [0.11, 1.46, 0.19], [0.16, 1.36, 0.21], [0.15, 1.26, 0.2]], (k) => 0.045 * (1 - 0.85 * k ** 2), h("trim", "wig", STUFF.hair), n(5, 7));
  for (const s of [1, -1]) {
    const N = s > 0 ? "L" : "R", [ax, ay, up, down] = ARM, steps = n(5, 10); m.tube(Array.from({ length: steps + 1 }, (_, i): P3 => { const k = i / steps; return [s * (ax - 0.12 * (1 - smooth(0, 0.25, k)) + 0.018 * k), ay - (up + down) * k, 0]; }), (k) => 0.056 - 0.012 * k, h("dark", `arm${N}`, STUFF.leather, { to: `fore${N}`, weight: (p) => smooth(ay - up + 0.05, ay - up - 0.05, p[1]) }), n(6, 9)); m.egg([s * (ax + 0.018), ay - up - down - 0.055, 0.01], [0.075, 0.085, 0.07], h("white", `hand${N}`, STUFF.plain), n(7, 12), n(5, 8), 2.4); m.tube([[s * (ax - 0.03), ay - up - down - 0.03, 0.03], [s * (ax - 0.09), ay - up - down - 0.07, 0.06]], (k) => 0.03 - 0.008 * k, h("white", `hand${N}`, STUFF.plain), n(5, 7)); m.tube([-1, 1].map((q): P3 => [s * (ax + 0.016), ay - up - down + 0.015 + q * 0.018, 0]), () => 0.062, h("shoe", `fore${N}`, STUFF.leather), n(7, 10));
    m.tube([-1, 1].map((q): P3 => [s * (ax + 0.016), ay - up - down + 0.012 + q * 0.007, 0]), () => 0.064, h(s > 0 ? "accent" : "trim", `fore${N}`, STUFF.enamel), n(7, 10));
    m.tube([[s * 0.16, 0.35, 0], [s * 0.165, 0.2, 0.01], [s * 0.165, 0.09, 0]], (k) => 0.062 + 0.045 * k ** 2, h("second", `leg${N}`, STUFF.leather, { to: `foot${N}`, weight: (p) => smooth(0.2, 0.06, p[1]) }), n(7, 10)); m.egg([s * 0.168, 0.075, 0.05], [0.09, 0.075, 0.155], h("shoe", `foot${N}`, STUFF.leather), n(8, 14), n(5, 8), 2.4); m.egg([s * 0.168, 0.025, 0.05], [0.098, 0.027, 0.165], h("white", `foot${N}`, STUFF.plain), n(8, 14), n(3, 5), 3.5);
  }
  // Satin cape with the winged bolt and piano keys along its hem.
  const cloth: Partial<How> = { to: "cape2", weight: (p) => smooth(0.86, 0.5, p[1]), group: "cape", gloss: 0.1 }, rows = (from: number, to: number, many2: number, up: number) => Array.from({ length: many2 + 1 }, (_, j) => Array.from({ length: n(9, 17) }, (_, i) => cape((i / n(8, 16)) * 2 - 1, from + ((to - from) * j) / many2, up)));
  m.sheet(rows(0, 0.84, n(3, 6), 0.006), h("cape", "cape1", STUFF.satin, cloth), { out: [0, 0.6, 0] }); m.sheet(rows(0.84, 1, 1, 0.006), h("white", "cape1", STUFF.cloth, cloth), { out: [0, 0.6, 0] }); m.sheet(rows(0, 1, n(3, 5), -0.006), h("cape", "cape1", STUFF.satin, cloth), { out: [0, 0.6, 0], flip: true });
  const badgeSlots = ["accent", "trim", "white"] as const;
  const badgeOnCape = (x: number, y: number): P3 => cape(x * 0.78, 0.49 - y * 0.44, 0.023);
  FLASH.forEach((line, i) => {
    // Follow the cape curvature at points inside the decal as well as its corners.
    const points: P3[] = [], faces: number[][] = [], steps = 4;
    for (const [a, b, c] of flashFaces[i]) {
      const [ax, ay] = line[a], [bx, by] = line[b], [cx, cy] = line[c];
      const rows: number[][] = [];
      for (let row = 0; row <= steps; row++) {
        const v = row / steps;
        rows.push(Array.from({ length: steps - row + 1 }, (_, col) => {
          const u = col / steps;
          return points.push(badgeOnCape(ax + u * (bx - ax) + v * (cx - ax), ay + u * (by - ay) + v * (cy - ay))) - 1;
        }));
      }
      for (let row = 0; row < steps; row++) {
        const edge = rows[row], next = rows[row + 1];
        for (let col = 0; col < next.length; col++) {
          faces.push([edge[col], edge[col + 1], next[col]]);
          if (col + 1 < next.length) faces.push([edge[col + 1], next[col + 1], next[col]]);
        }
      }
    }
    m.soft(points, faces, h(badgeSlots[i], "cape1", STUFF.enamel, cloth), { out: [0, 0.65, 0] });
  });
  // Bad days: a mask over the eyes and around him, and the crack on the wood of his back.
  m.sheet([[0.985, 0.012], [0.985, 0.03], [1.08, 0.036], [1.175, 0.03], [1.175, 0.01]].map(([y, up]) => ring(y, up)), h("dark", "head", STUFF.plain, { group: "mask" }), { round: true, out: [0, 1.08, 0] });
  m.crack([[0.03, 1.2], [-0.09, 1.12], [0.08, 1.05], [-0.08, 0.95], [0.07, 0.88], [-0.02, 0.78]], "head", (x, y, up) => face(x, y, up + 0.01, -1), 0.04, 0.04);
});
