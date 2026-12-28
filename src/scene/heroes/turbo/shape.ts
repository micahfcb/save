/** Turbo as a hero, in meters: a small racer who stands up on his back wheels. His bonnet with the wide mouth is his head, his front wheels are his fists, and the helmet still does not fit. */
import { shell } from "../../bosses/turbo/panels.ts";
import type { Model } from "../../cast/pack.ts";
import { type How, type Maker, model, type P3, skeleton, smooth } from "../shared/maker.ts";

/** Kinds for look.ts. */
export const STUFF = { plain: 0, flake: 1, chrome: 2, rubber: 3, check: 4, cloth: 5 };
const ARM = [0.42, 0.62, 0.2, 0.2] as const, FOOT = 0.2;
const bones = skeleton({ belly: 0.36, head: [0, 0.72, 0], arm: ARM, leg: [0.22, 0.34], foot: FOOT, cape: [0.7, -0.24, 0.46], more: [["jaw", [0, 0.84, 0.06], "head"], ["hat", [0, 1.33, -0.08], "head"], ["finL", [0.429, 1.172, 0.05], "head"], ["finR", [-0.429, 1.172, 0.05], "head"]] });
const bow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;
const cape = (u: number, v: number, up = 0): P3 => { const a = u * (1.25 - 0.25 * v), w = Math.cos(u * Math.PI * 3) * 0.03 * v; return [bow(Math.sin(a), 0.85) * (0.36 + 0.13 * v + w + up), 0.7 - 0.5 * v + 0.03 * u * u * v, -bow(Math.cos(a), 0.85) * (0.25 + 0.14 * v + w + up)]; };

/** Fin cut from two sheets and folded over an orange spine. */
function fin(m: Maker, s: number, x: number, span: number, shape: [number, number][], face: How) {
  const row = (d: number): P3[] => shape.map(([z, y]) => [s * d, y, z]);
  const a = row(x), b = row(x + span);
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    m.quad(a[i], b[i], b[j], a[j], { ...face, slot: "third" }, [s * x, a[0][1] + 0.02, a[0][2] - 0.061]);
  }
  for (let i = 2; i < a.length; i++) {
    m.facet(a[0], a[i - 1], a[i], face, undefined, b[0]);
    m.facet(b[0], b[i - 1], b[i], face, undefined, a[0]);
  }
}

export const turboModel = (): Model => model("hero-turbo", bones, (m: Maker, fine: boolean) => {
  const n = (low: number, high: number) => fine ? high : low;
  const h = (slot: How["slot"], bone: string, kind: number, more: Partial<How> = {}): How =>
    ({ slot, bone, kind, gloss: 0.42, ...more });
  const red = h("main", "head", STUFF.flake), black = h("dark", "head", STUFF.rubber),
    gold = h("skin", "head", STUFF.plain), enamel = h("white", "head", STUFF.plain);
  shell(m, [[-0.33, 0.314, 0.871, 1.3, 0.078], [-0.209, 0.425, 0.816, 1.344, 0.071],
    [0.094, 0.458, 0.914, 1.209, 0.071], [0.331, 0.432, 0.947, 1.082, 0.038],
    [0.47, 0.257, 0.924, 1.018, 0.024]], red, black);
  shell(m, [[-0.091, 0.294, 0.755, 0.864, 0.031], [0.31, 0.383, 0.733, 0.826, 0.024],
    [0.468, 0.253, 0.741, 0.808, 0.023]], { ...red, bone: "jaw" }, { ...black, bone: "jaw" });
  shell(m, [[0.15, 0.357, 0.72, 0.783, 0.012], [0.39, 0.434, 0.719, 0.766, 0.013],
    [0.492, 0.252, 0.709, 0.754, 0.012]], { ...black, bone: "jaw" });
  const smile = (t: number, height: number, d = 0): P3 => [0.333 * t,
    height + 0.037 * t * t - 0.014 * t, 0.468 + d - 0.092 * t * t];
  const strip = (y: number, d: number) => Array.from({ length: 9 }, (_, i) => smile(i / 4 - 1, y, d));
  m.sheet([strip(0.762, -0.076), strip(0.846, -0.035), strip(0.95, -0.039)],
    h("mouth", "head", STUFF.rubber));
  m.sheet([strip(0.799, -0.019), strip(0.804, -0.186)], h("tongue", "jaw", STUFF.rubber));
  for (let i = -2; i <= 2; i++) {
    const center = smile(i * 0.374, 0.892, -0.015);
    m.egg(center, [0.06, 0.048, 0.028], i === 1 ? gold : enamel, n(6, 9), n(3, 5), 5,
      p => [p[0], p[1] + (p[0] - center[0]) * 0.075 * i, p[2] - (p[0] - center[0]) * 0.22 * i]);
  }
  m.tube(strip(0.94, 0), () => 0.012, h("metal", "head", STUFF.chrome), n(4, 6));
  m.egg([0, 0.735, 0.493], [0.171, 0.009, 0.005], { ...gold, bone: "jaw" }, 8, 4, 8);
  // The pilot's cap sits behind the lamp eyes. It wobbles when he moves.
  const hat = h("lining", "hat", STUFF.flake);
  shell(m, [[-0.36, 0.19, 1.253, 1.428, 0.048], [-0.192, 0.31, 1.255, 1.519, 0.075],
    [0.078, 0.296, 1.3, 1.502, 0.079], [0.18, 0.247, 1.341, 1.405, 0.021]], hat,
    { ...black, bone: "hat" });
  fin(m, 1, -0.042, 0.084, [[0.181, 1.413], [0.036, 1.519], [-0.36, 1.663],
    [-0.404, 1.647], [-0.279, 1.5], [-0.228, 1.403]], { ...gold, bone: "hat" });
  for (const s of [-1, 1]) {
    const finBone = s > 0 ? "finL" : "finR";
    // Chevron and head lamp.
    m.quad([s * 0.064, 1.033, 0.451], [s * 0.137, 1.033, 0.451],
      [s * 0.233, 1.099, 0.319], [s * 0.161, 1.099, 0.319], gold, [0, 1, 0]);
    m.egg([s * 0.387, 1.008, 0.374], [0.083, 0.041, 0.033], black, 8, 4, 5);
    m.egg([s * 0.387, 1.008, 0.402], [0.062, 0.018, 0.01], { ...red, slot: "accent" }, 6, 4, 5);
    const eye: P3 = [s * 0.196, 1.271, 0.224];
    m.egg([eye[0], eye[1], eye[2] - 0.08], [0.212, 0.21, 0.142], red, n(9, 16), n(5, 9));
    m.egg([eye[0], eye[1], eye[2] - 0.018], [0.201, 0.205, 0.085], black, n(9, 16), n(4, 8));
    m.eye(eye, [0.181, 0.185, 0.156], "head", s * 0.046, n(11, 22));
    fin(m, s, 0.403, 0.055, [[0.103, 1.149], [0.143, 1.225], [-0.315, 1.469],
      [-0.399, 1.451], [-0.223, 1.263], [-0.311, 1.252], [0.01, 1.113]], { ...gold, bone: finBone });
    const pivot: P3 = [s * 0.462, 1.193, 0.068];
    m.egg(pivot, [0.055, 0.104, 0.105], { ...black, bone: finBone }, n(8, 12), n(4, 7), 3);
    m.egg([s * 0.51, 1.193, 0.068], [0.017, 0.069, 0.069],
      h("accent", finBone, STUFF.plain), 8, 4);
    m.facet([s * 0.46, 1.22, -0.042], [s * 0.46, 1.273, -0.034],
      [s * 0.46, 1.403, -0.302], { ...enamel, bone: finBone }, undefined, [0, 1, 0]);
  }
  // Keep the central lane clear for the crack. Two recessed cooling vents flank it
  // so the car is recognizable when the player sees only the back of Turbo's head.
  for (const s of [-1, 1]) {
    const point = (w: number, y: number, depth = 0): P3 => [s * w, y, -0.334 - depth];
    const panel = (a: number, b: number, y: number, t: number, d: number, style: How) =>
      m.quad(point(a, y, d), point(b, y, d), point(b, t, d), point(a, t, d), style, [0, 1, 0]);
    panel(0.182, 0.291, 0.964, 1.213, 0.001, black);
    for (let i = 0; i < 3; i++)
      panel(0.19, 0.285, 1.026 + 0.059 * i, 1.051 + 0.059 * i, 0.005, { ...red, slot: "accent" });
    m.quad(point(0.141, 0.9), point(0.282, 0.943), point(0.282, 0.959), point(0.141, 0.943), gold, [0, 1, 0]);
    m.quad(point(0.168, 1.224), point(0.263, 1.222), point(0.216, 1.285), point(0.073, 1.289), gold, [0, 1, 0]);
    // Two bright bolts on the shoulders tie the wheels to the engine.
    const bone = s > 0 ? "armL" : "armR";
    m.egg([s * 0.482, 0.636, 0], [0.031, 0.061, 0.058],
      { ...gold, bone }, n(6, 10), n(3, 5), 3);
  }
  // The torso is the engine block, with a shield cut into its chest.
  const chest = { ...red, bone: "body" };
  shell(m, [[-0.211, 0.233, 0.352, 0.675, 0.054], [0, 0.343, 0.314, 0.707, 0.078],
    [0.188, 0.231, 0.382, 0.68, 0.073]], chest, { ...black, bone: "body" });
  m.egg([0, 0.53, 0.194], [0.166, 0.164, 0.029], { ...black, bone: "body" }, 10, 4);
  m.star(0.138, h("skin", "body", STUFF.plain), (x, y, z) => [x, 0.53 + y, 0.222 + z]);
  for (const s of [1, -1]) {
    const N = s > 0 ? "L" : "R";
    const wheel = (c: P3, r: number, wide: number, bone: string) => {
      const count = n(10, 18);
      const round = (q: number, x: number) => Array.from({ length: count }, (_, i): P3 => {
        const a = i / count * Math.PI * 2;
        return [c[0] + s * x * wide, c[1] + Math.cos(a) * q * r, c[2] + Math.sin(a) * q * r];
      });
      const front = { round: true, out: [c[0] - s, c[1], c[2]] as P3 }, rubber = { ...black, bone };
      m.sheet([round(0.01, -0.36), round(0.83, -0.5), round(1, -0.33), round(1, 0.33),
        round(0.89, 0.48), round(0.63, 0.48), round(0.55, 0.36), round(0.01, 0.36)], rubber, { round: true, out: c });
      m.sheet([round(0.895, 0.49), round(0.781, 0.5)], h("accent", bone, STUFF.plain), front);
      if (fine) m.sheet([round(0.668, 0.49), round(0.608, 0.49)], h("metal", bone, STUFF.chrome), front);
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 0.4;
        const ray = (u: number, v: number): P3 => [c[0] + s * wide * 0.472,
          c[1] + r * (Math.cos(a) * u + Math.sin(a) * v), c[2] + r * (Math.sin(a) * u - Math.cos(a) * v)];
        m.quad(ray(0, -0.18), ray(0, 0.064), ray(0.52, 0.31), ray(0.63, 0.009), { ...gold, bone }, c);
      }
      m.sheet([round(0.242, 0.489), round(0.181, 0.541), round(0.005, 0.541)], { ...red, bone }, front);
    };
    m.tube([[s * 0.174, 0.371, 0], [s * 0.226, 0.288, 0.02], [s * 0.236, FOOT, 0]], () => 0.067,
      h("metal", "leg" + N, STUFF.chrome, { to: "foot" + N, weight: p => smooth(0.3, 0.22, p[1]) }), n(5, 8));
    wheel([s * 0.277, FOOT, 0], FOOT, 0.21, "foot" + N);
    const [ax, ay, up, down] = ARM, steps = n(5, 10);
    m.tube(Array.from({ length: steps + 1 }, (_, i): P3 => {
      const k = i / steps;
      return [s * (ax - 0.122 * (1 - smooth(0, 0.25, k)) + 0.018 * k), ay - (up + down) * k, 0];
    }), k => 0.058 + 0.009 * Math.sin(k * 40), h("metal", "arm" + N, STUFF.chrome,
      { to: "fore" + N, weight: p => smooth(ay - up + 0.04, ay - up - 0.04, p[1]) }), n(5, 8));
    m.egg([s * (ax - 0.027), ay + 0.012, 0], [0.114, 0.091, 0.12], { ...red, bone: "arm" + N }, n(7, 12), n(4, 7), 4);
    m.egg([s * (ax + 0.018), ay - up, 0], [0.083, 0.083, 0.083], { ...gold, bone: "fore" + N }, 7, 4);
    wheel([s * (ax + 0.041), ay - up - down, 0], 0.153, 0.158, "hand" + N);
  }
  // Cape with the star of the team, and a hem of checks.
  const cloth: Partial<How> = { to: "cape2", weight: (p) => smooth(0.62, 0.34, p[1]), group: "cape", gloss: 0.1 }, rows = (from: number, to: number, many: number, up: number) => Array.from({ length: many + 1 }, (_, j) => Array.from({ length: n(8, 17) }, (_, i) => cape((i / n(7, 16)) * 2 - 1, from + ((to - from) * j) / many, up)));
  m.sheet(rows(0, 0.8, n(3, 5), 0.006), h("cape", "cape1", STUFF.cloth, cloth), { out: [0, 0.45, 0] }); m.sheet(rows(0.8, 1, 1, 0.006), h("white", "cape1", STUFF.check, cloth), { out: [0, 0.45, 0] }); m.sheet(rows(0, 1, n(3, 5), -0.006), h("cape", "cape1", STUFF.cloth, cloth), { out: [0, 0.45, 0], flip: true });
  m.star(0.135, h("skin", "cape2", STUFF.plain, { group: "cape", gloss: 0.5 }), (x, y, up) => { const v = 0.42 - y / 0.5; return cape(Math.asin(Math.max(-1, Math.min(1, bow(x / (0.36 + 0.13 * v), 1 / 0.85)))) / (1.25 - 0.25 * v), v, 0.02 + up); });
  // Bad days: a mask over the eyes and around his head, and the crack on its back.
  const band = (y: number): P3[] => [
    [-0.31, y, -0.349], [0.31, y, -0.349], [0.446, y, -0.224], [0.476, y, 0.116],
    [0.442, y, 0.34], [0.281, y, 0.483], [-0.281, y, 0.483], [-0.442, y, 0.34],
    [-0.476, y, 0.116], [-0.446, y, -0.224],
  ];
  m.sheet([band(0.972), band(1.119)], h("dark", "head", STUFF.cloth, { group: "mask" }),
    { round: true, out: [0, 1, 0] });
  m.crack([[0.03, 1.236], [-0.1, 1.171], [0.09, 1.12], [-0.09, 1.016], [0.08, 0.951], [-0.02, 0.879]],
    "head", (x, y, d) => [x, y, -0.33 - d], 0.046, 0.046);
});
