/** Captain Splash as a hero, in meters: a small blown-up duck with the fin and the teeth of a shark, a sailor hat, and a cape. On good days he holds his air. */
import type { Model } from "../../cast/pack.ts";
import { type How, type Maker, model, type P3, skeleton, smooth } from "../shared/maker.ts";

/** Kinds for look.ts. */
export const STUFF = { plain: 0, vinyl: 1, rubber: 2, cloth: 3 };
const ARM = [0.36, 0.64, 0.19, 0.19] as const, T = Math.PI * 2;
const bones = skeleton({ belly: 0.36, head: [0, 0.74, 0], arm: ARM, leg: [0.17, 0.3], foot: 0.1, cape: [0.7, -0.27, 0.46], more: [["jaw", [0, 0.92, 0.26], "head"], ["hat", [0, 1.3, -0.04], "head"]] });
const bow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;
const cape = (u: number, v: number, up = 0): P3 => { const a = u * (1.25 - 0.25 * v), w = Math.cos(u * Math.PI * 3) * 0.03 * v; return [bow(Math.sin(a), 0.85) * (0.37 + 0.13 * v + w + up), 0.72 - 0.5 * v + 0.03 * u * u * v, -bow(Math.cos(a), 0.85) * (0.31 + 0.13 * v + w + up)]; };
const HEAD: P3 = [0, 1.03, 0], HALF: P3 = [0.37, 0.34, 0.35];
/** The back of his head, for the crack. */
const behind = (x: number, y: number, up: number): P3 => { const s = Math.max(0.02, 1 - ((y - HEAD[1]) / HALF[1]) ** 2 - (x / HALF[0]) ** 2); return [x, y, HEAD[2] - (Math.sqrt(s) * HALF[2] + up)]; };

export const splashModel = (): Model => model("hero-splash", bones, (m: Maker, fine: boolean) => {
  const n = (low: number, high: number) => (fine ? high : low), h = (slot: How["slot"], bone: string, kind: number, more: Partial<How> = {}): How => ({ slot, bone, kind, gloss: 0.6, ...more });
  // Head with cheeks. The bill has two halves, and between them there are teeth.
  m.egg(HEAD, HALF, h("main", "head", STUFF.vinyl), n(13, 24), n(8, 14)); for (const s of [1, -1]) m.egg([s * 0.235, 0.96, 0.2], [0.11, 0.09, 0.08], h("shoe", "head", STUFF.vinyl), n(6, 10), n(4, 5));
  const half = (up: number, long: number, bone: string, slot: How["slot"]) => { const rows = Array.from({ length: n(5, 9) }, (_, i): P3[] => { const k = i / n(4, 8), end = Math.sqrt(Math.max(0.003, 1 - Math.max(0, k - 0.6) ** 2 / 0.161)), w = 0.17 * (1 + 0.45 * Math.sin(k * 2.5) ** 2) * end, t = 0.052 * end, y = 0.945 + up * 0.03 + (up > 0 ? 0.1 * k ** 3 : 0), z = 0.26 + k * long; return Array.from({ length: n(7, 11) }, (_, j) => { const a = (j / n(7, 11)) * T; return [Math.sin(a) * w, y + Math.cos(a) * t, z]; }); }); m.sheet(rows, h(slot, bone, STUFF.vinyl), { round: true, out: [0, 0.945, 0.26 + long * 0.45] }); };
  half(1, 0.4, "head", "accent"); half(-1, 0.33, "jaw", "accent"); m.egg([0, 0.935, 0.4], [0.13, 0.02, 0.15], h("mouth", "jaw", STUFF.plain), n(7, 11), 4);
  for (let i = 0; i < 7; i++) { const a = ((i + 0.5) / 7 - 0.5) * 2.75, x = Math.sin(a) * 0.185, z = 0.35 + Math.max(0, Math.cos(a)) ** 0.7 * 0.27, y = 0.945 + 0.1 * ((z - 0.26) / 0.4) ** 3; m.egg([x, y, z], [0.028, 0.05, 0.02], h("white", "head", STUFF.plain), n(4, 6), n(3, 5), 1.5); }
  for (const s of [1, -1]) m.eye([s * 0.15, 1.13, 0.245], [0.125, 0.145, 0.1], "head", s * 0.22, n(10, 18));
  // His goggles sit just inside the band of the turned costume.
  const blue = h("lining", "head", STUFF.rubber), vinyl = h("third", "head", STUFF.vinyl);
  const count = n(10, 15);
  for (const s of [1, -1]) {
    const rim = (z: number): P3[] => Array.from({ length: count }, (_, i) => {
      const a = T * i / count;
      return [s * .15 + .143 * Math.sin(a), 1.13 + .154 * Math.cos(a), z];
    });
    m.tube(rim(.253), () => .035, blue, n(4, 6), true);
    if (fine) m.tube(rim(.281), () => .015, vinyl, 5, true);
  }
  m.tube(Array.from({ length: count + 1 }, (_, i): P3 => {
    const a = (i / count - .5) * 4.7 + Math.PI;
    return [.374 * Math.sin(a), 1.09, .348 * Math.cos(a)];
  }), () => .037, blue, n(4, 6));
  m.tube([[.2,.93,.22],[.33,.91,.2],[.42,.95,.15],[.435,1.13,.1],[.48,1.34,.07]], () => .041, vinyl, n(5, 7));
  m.tube([[.48,1.34,.07],[.5,1.40,.07]], () => .05, h("white","head",STUFF.vinyl), n(5, 7));
  m.tube([[.5,1.4,.07],[.53,1.48,.07],[.54,1.5,.07],[.54,1.502,.07]], k => k < .99 ? .057 : .003, h("cape","head",STUFF.vinyl), n(5, 7));
  if (fine) m.egg([.435,1.09,.11],[.055,.06,.06],blue,7,4);
  // The hat: a rim that is turned up with a dark band, and a soft crown.
  const ring = (r: number, y: number): P3[] => Array.from({ length: n(11, 20) }, (_, i) => { const a = (i / n(11, 20)) * T; return [Math.sin(a) * r, y, -0.04 + Math.cos(a) * r]; }), rows = (line: readonly (readonly [number, number])[], slot: How["slot"], kind = STUFF.vinyl) => m.sheet(line.map(([r, y]) => ring(r, y)), h(slot, "hat", kind), { round: true, out: [0, 1.36, -0.04] });
  rows([[0.2, 1.3], [0.27, 1.295], [0.3, 1.33]], "white"); rows([[0.3, 1.33], [0.295, 1.4]], "lining", STUFF.rubber); rows([[0.295, 1.4], [0.365, 1.425], [0.386, 1.485], [0.335, 1.55], [0.18, 1.59], [0.004, 1.6]], "white"); m.egg([0, 1.606, -0.04], [0.05, 0.035, 0.05], h("cape", "hat", STUFF.vinyl), n(5, 8), n(4, 5)); m.egg([0,1.395,.293],[.105,.105,.042], h("lining","hat",STUFF.rubber), n(8,12), n(5,8)); m.star(0.082, h("skin", "hat", STUFF.plain, { gloss: 0.7 }), (x, y, up) => [x, 1.395 + y, 0.34 - 1.6 * x * x + up]);
  for (const s of [1, -1]) m.tube([[s * 0.03, 1.35, -0.33], [s * 0.07, 1.28, -0.4], [s * 0.12, 1.17, -0.42]], (k) => 0.022 + 0.012 * k, h("lining", "hat", STUFF.rubber), n(4, 5));
  // Belly with a pale patch and an anchor, a red collar, and the fin of a shark on his back, over the cape.
  m.egg([0, 0.46, 0], [0.32, 0.29, 0.28], h("main", "body", STUFF.vinyl), n(11, 20), n(7, 11)); m.egg([0, 0.44, 0.045], [0.255, 0.235, 0.25], h("second", "body", STUFF.vinyl), n(10, 17), n(5, 9)); const front = (x: number, y: number): P3 => [x, y, 0.045 + 0.25 * Math.sqrt(Math.max(0.02, 1 - (x / 0.255) ** 2 - ((y - 0.44) / 0.235) ** 2)) + 0.012];
  const line = (way: [number, number][], r = 0.018) => m.tube(way.map(([x, y]) => front(x, y)), () => r, h("lining", "body", STUFF.rubber), n(4, 5)); line([[0, 0.57], [0, 0.46], [0, 0.34]]); line([[-0.06, 0.53], [0, 0.535], [0.06, 0.53]]); line([[-0.11, 0.42], [-0.08, 0.365], [0, 0.34], [0.08, 0.365], [0.11, 0.42]]); m.tube(Array.from({ length: n(10, 18) }, (_, i): P3 => { const a = (i / n(10, 18)) * T; return [Math.sin(a) * 0.21, 0.735, Math.cos(a) * 0.19]; }), () => 0.045, h("cape", "body", STUFF.vinyl), n(4, 7), true);
  for (const s of [1, -1]) {
    const N = s > 0 ? "L" : "R"; m.tube([[s * 0.13, 0.26, 0], [s * 0.165, 0.18, 0.01], [s * 0.17, 0.09, 0]], () => 0.055, h("accent", `leg${N}`, STUFF.vinyl, { to: `foot${N}`, weight: (p) => smooth(0.24, 0.14, p[1]) }), n(4, 7)); for (const q of [-1, 0, 1]) m.egg([s * 0.17 + q * 0.07, 0.045, 0.09 + (q ? 0 : 0.03)], [0.055, 0.042, 0.15], h("accent", `foot${N}`, STUFF.vinyl), n(5, 8), n(4, 5));
    // Arms are fins. They get wide toward the hand.
    const [ax, ay, up, down] = ARM, steps = n(5, 8), all = Array.from({ length: steps + 1 }, (_, i): P3[] => { const k = i / steps, w = 0.10 * Math.sin(Math.PI * (0.25 + 0.68 * k)) + 0.012, t = 0.078 * Math.sin(Math.PI * (0.25 + 0.7 * k)) + 0.006, y = ay - (up + down + 0.13) * k, x = s * (ax - 0.12 * (1 - smooth(0, 0.3, k)) + 0.03 * k); return Array.from({ length: n(5, 8) }, (_, j) => { const a = (j / n(5, 8)) * T; return [x + Math.cos(a) * t, y, Math.sin(a) * w - 0.05 * k * k]; }); }); m.sheet(all, h("third", `arm${N}`, STUFF.vinyl, { to: `fore${N}`, weight: (p) => smooth(ay - up + 0.05, ay - up - 0.05, p[1]) }), { round: true, out: [s * ax, ay - 0.2, 0] }); m.egg([s * (ax + 0.02), ay - up - down - 0.03, -0.01], [0.055, 0.075, 0.085], h("second", `hand${N}`, STUFF.vinyl), n(6, 10), n(4, 7));
  }
  // His fin looks out over the cape, right below the hat, and his tail below it.
  const fin = (way: P3[], w: (k: number) => number, bone: string) => m.sheet(way.map((p, i) => { const k = i / (way.length - 1), a = way[Math.max(0, i - 1)], b = way[Math.min(way.length - 1, i + 1)], l = Math.hypot(b[1] - a[1], b[2] - a[2]) || 1, u = [(b[2] - a[2]) / l, -(b[1] - a[1]) / l]; return Array.from({ length: n(5, 8) }, (_, j): P3 => { const q = (j / n(5, 8)) * T; return [p[0] + Math.sin(q) * w(k) * 0.32, p[1] + u[0] * Math.cos(q) * w(k), p[2] + u[1] * Math.cos(q) * w(k)]; }); }), h("third", bone, STUFF.vinyl), { round: true, out: [0, (way[0][1] + way[way.length - 1][1]) / 2, (way[0][2] + way[way.length - 1][2]) / 2] });
  fin([[0, 0.66, -0.26], [0, 0.72, -0.4], [0, 0.8, -0.52], [0, 0.9, -0.6], [0, 0.96, -0.62]], (k) => 0.13 * Math.sin(Math.PI * (0.35 + 0.63 * k)) + 0.004, "body"); fin([[0, 0.3, -0.22], [0, 0.3, -0.36], [0, 0.38, -0.5], [0, 0.48, -0.58]], (k) => 0.08 * Math.sin(Math.PI * (0.3 + 0.66 * k)) + 0.004, "body");
  // Cape with the star of the team.
  const cloth: Partial<How> = { to: "cape2", weight: (p) => smooth(0.62, 0.34, p[1]), group: "cape", gloss: 0.1 }, sheet = (from: number, to: number, many: number, up: number) => Array.from({ length: many + 1 }, (_, j) => Array.from({ length: n(9, 17) }, (_, i) => cape((i / n(7, 12)) * 2 - 1, from + ((to - from) * j) / many, up)));
  m.sheet(sheet(0, 0.86, n(3, 5), 0.006), h("cape", "cape1", STUFF.cloth, cloth), { out: [0, 0.45, 0] }); m.sheet(sheet(0.86, 1, 1, 0.006), h("white", "cape1", STUFF.cloth, cloth), { out: [0, 0.45, 0] }); m.sheet(sheet(0, 1, n(3, 5), -0.006), h("cape", "cape1", STUFF.cloth, cloth), { out: [0, 0.45, 0], flip: true });
  m.star(0.135, h("skin", "cape2", STUFF.plain, { group: "cape", gloss: 0.5 }), (x, y, up) => { const v = 0.47 - y / 0.5; return cape(Math.asin(Math.max(-1, Math.min(1, bow(x / (0.37 + 0.13 * v), 1 / 0.85)))) / (1.25 - 0.25 * v), v, 0.02 + up); });
  // Bad days: a mask over the eyes and around his head, and the crack on its back.
  const band = Array.from({ length: n(13, 22) }, (_, i) => (i / n(13, 22)) * T); m.sheet([[1.03, 1], [1.03, 1.05], [1.12, 1.06], [1.2, 1.05], [1.2, 0.98]].map(([y, out]) => band.map((a): P3 => { const s = Math.sqrt(1 - ((y - HEAD[1]) / HALF[1]) ** 2); return [Math.sin(a) * HALF[0] * out * s, y, HEAD[2] + Math.cos(a) * HALF[2] * out * s]; })), h("dark", "head", STUFF.cloth, { group: "mask" }), { round: true, out: HEAD });
  m.crack([[0.03, 1.26], [-0.1, 1.17], [0.09, 1.1], [-0.09, 1.0], [0.08, 0.94], [-0.02, 0.82]], "head", behind, 0.046, 0.046);
});
