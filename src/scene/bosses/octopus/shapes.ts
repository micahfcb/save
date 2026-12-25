/**
 * The shapes of the octopus, made by code. All of it is measured from the middle of the goal line on the ground, front +z, x to the right as seen from before the goal.
 * Body: one mesh, its parts hang on bones. Arms: one arm with its glove, drawn eight times and bent in the shader.
 */
import { BufferAttribute, BufferGeometry, Color, Matrix4, Vector3 } from "three";

/** Height of the bar he sits on, half the width of the goal. */
export const BAR = 3.2, HALF = 3.5;
export const BONE = { goal: 0, head: 1, eye: 2, upper: 3, lower: 4, brow: 5, cap: 6, gong: 7, whistle: 8, fish: 9, float: 10, goo: 11, pull: 12 } as const;
export const BONES = 13;
/** What a surface is made of. The shader knows them by these numbers. */
export const STUFF = { glass: 0, eye: 1, enamel: 2, gold: 3, tiles: 4, lead: 5, glove: 6, badge: 7, net: 8, metal: 9, clear: 10, goo: 11 } as const;
export const EYE = { y: 1.62, z: 0.98, r: 1.08 };

export class Shape {
  p: number[] = []; n: number[] = []; u: number[] = []; c: number[] = []; k: number[] = []; index: number[] = []; private m = new Matrix4();
  bone = 0; stuff = 0; color = new Color(1, 1, 1);
  use(bone: number, stuff: number, color: string): this { this.bone = bone; this.stuff = stuff; this.color = new Color(color); return this; }
  at(m: Matrix4 = new Matrix4()): this { this.m = m; return this; }
  point(v: Vector3, n: Vector3, u: number, w: number): number { const a = v.clone().applyMatrix4(this.m), b = n.clone().transformDirection(this.m); this.p.push(a.x, a.y, a.z); this.n.push(b.x, b.y, b.z); this.u.push(u, w); this.c.push(this.color.r, this.color.g, this.color.b); this.k.push(this.bone, this.stuff); return this.p.length / 3 - 1; }
  /** A net of points. f gives the place for two shares from 0 to 1, and the normals come from it. */
  sheet(cols: number, rows: number, f: (a: number, b: number) => Vector3, uv: [number, number] = [1, 1], flip = false): this {
    const first = this.p.length / 3, e = 1e-3; for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const a = i / cols, b = j / rows, v = f(a, b), da = f(a + e, b).sub(f(a - e, b)), bb = Math.min(1 - 2 * e, Math.max(2 * e, b)), db = f(a, bb + e).sub(f(a, bb - e)); if (da.lengthSq() < 1e-12) da.copy(f(a + e, bb).sub(f(a - e, bb))); const n = da.cross(db).normalize(); if (flip) n.negate(); this.point(v, n, a * uv[0], b * uv[1]);
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = first + j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1; if (flip) this.index.push(a, d, b, a, c, d); else this.index.push(a, b, d, a, d, c); }
    return this;
  }
  /** Turned around the y axis. The line goes from below to above. */
  lathe(cols: number, line: [number, number][], uv: [number, number] = [1, 1], squash = 1): this { const n = line.length - 1, at = (b: number): [number, number] => { const q = Math.min(n - 1, Math.max(0, Math.floor(b * n))), k = b * n - q; return [line[q][0] + (line[q + 1][0] - line[q][0]) * k, line[q][1] + (line[q + 1][1] - line[q][1]) * k]; }; return this.sheet(cols, n, (a, b) => { const [r, y] = at(b), t = a * Math.PI * 2; return new Vector3(Math.sin(t) * r, y, Math.cos(t) * r * squash); }, uv); }
  /** A round body with three radii. power below 1 makes it boxy. */
  blob(cols: number, rows: number, x: number, y: number, z: number, rx: number, ry: number, rz: number, power = 1, uv: [number, number] = [1, 1]): this { const s = (v: number) => Math.sign(v) * Math.abs(v) ** power; return this.sheet(cols, rows, (a, b) => { const t = a * Math.PI * 2, w = (b - 0.5) * Math.PI, c = s(Math.cos(w)); return new Vector3(x + s(Math.sin(t)) * c * rx, y + s(Math.sin(w)) * ry, z + s(Math.cos(t)) * c * rz); }, uv); }
  geometry(): BufferGeometry { const g = new BufferGeometry(), a = (name: string, list: number[], n: number) => g.setAttribute(name, new BufferAttribute(new Float32Array(list), n)); a("position", this.p, 3); a("normal", this.n, 3); a("uv", this.u, 2); a("color", this.c, 3); a("aPart", this.k, 2); g.setIndex(this.index); return g; }
  get triangles(): number { return this.index.length / 3; }
}
const turned = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => new Matrix4().makeRotationX(rx).premultiply(new Matrix4().makeRotationY(ry)).premultiply(new Matrix4().makeRotationZ(rz)).setPosition(x, y, z);

export function bodyShape(low: boolean): Shape {
  const s = new Shape(), k = low ? 1 : 1.7, q = (n: number) => Math.round(n * k), B = BONE, S = STUFF;
  // The goal: three bars of sea glass with lead sleeves, and a net of lead.
  s.use(B.goal, S.enamel, "#bff2ea"); for (const side of [-1, 1]) s.at(turned(side * HALF, 0, 0)).lathe(q(8), [[0.17, 0], [0.17, BAR]]); s.at(turned(-HALF - 0.17, BAR, 0, 0, 0, -Math.PI / 2)).lathe(q(8), [[0.17, 0], [0.17, HALF * 2 + 0.34]]);
  s.use(B.goal, S.lead, "#20233a"); for (const side of [-1, 1]) for (const y of [0.05, 1.55, BAR - 0.2]) s.at(turned(side * HALF, y, 0)).lathe(q(8), [[0.2, 0], [0.23, 0.1], [0.2, 0.2]]);
  s.use(B.goal, S.net, "#cfeef0").at(); const D = 2.0, flat = (a: Vector3, b: Vector3, d: Vector3, uv: [number, number]) => s.sheet(1, 1, (i, j) => a.clone().addScaledVector(b, i).addScaledVector(d, j), uv); flat(new Vector3(-HALF, 0, -D), new Vector3(HALF * 2, 0, 0), new Vector3(0, BAR, 0), [14, 6.4]); for (const side of [-1, 1]) flat(new Vector3(side * HALF, 0, -D), new Vector3(0, 0, D), new Vector3(0, BAR, 0), [4, 6.4]);
  // Mantle and skirt, from the bar up.
  const line: [number, number][] = [[1.52, -0.16], [1.38, 0.12], [1.18, 0.40], [1.28, 0.78], [1.62, 1.20], [1.86, 1.70], [1.84, 2.20], [1.58, 2.68], [1.12, 3.02], [0.55, 3.20], [0.02, 3.25]];
  s.use(B.head, S.glass, "#ffffff").at().sheet(q(20), low ? 10 : 20, (a, b) => { const n = line.length - 1, i = Math.min(n - 1, Math.max(0, Math.floor(b * n))), f = b * n - i, c = (z: number) => line[Math.max(0, Math.min(n, i + z))], cr = (d: 0 | 1) => { const [p0, p1, p2, p3] = [c(-1)[d], c(0)[d], c(1)[d], c(2)[d]]; return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f); }, r = Math.max(0.001, cr(0)), y = cr(1), t = a * Math.PI * 2, lean = -0.10 * Math.max(0, y - 1) ** 1.6; return new Vector3(Math.sin(t) * r, y, Math.cos(t) * r * 0.94 + lean); }, [13, 7]);
  // Lips around the whistle.
  s.use(B.head, S.enamel, "#e65fb4"); s.at(turned(0, 0.36, 1.10, 1.35)).lathe(q(9), [[0.14, -0.05], [0.26, 0.0], [0.27, 0.12], [0.16, 0.18]]);
  // A dark socket of lead, then the eye.
  s.use(B.head, S.lead, "#1b1433").at(turned(0, EYE.y, EYE.z, Math.PI / 2)).lathe(q(22), [[EYE.r * 1.17, 0.02], [EYE.r * 1.22, 0.16], [EYE.r * 1.08, 0.30]]);
  s.use(B.eye, S.eye, "#ffffff").at().blob(q(20), q(12), 0, 0, 0, EYE.r, EYE.r, EYE.r);
  // Lids: two shells. Their edge lies level at turn 0.
  const lid = (up: number, r: number) => s.sheet(q(18), q(5), (a, b) => { const t = a * Math.PI * 2, w = b * Math.PI / 2, c = Math.cos(w); return new Vector3(Math.sin(t) * c * r, up * Math.sin(w) * r, Math.cos(t) * c * r); }, [10, 3], up < 0);
  s.use(B.upper, S.glass, "#8f7cff").at(); lid(1, EYE.r * 1.075); s.use(B.upper, S.lead, "#1b1433").at(turned(0, -0.03, 0)).lathe(q(18), [[EYE.r * 1.075, 0], [EYE.r * 1.13, 0.04], [EYE.r * 1.075, 0.09]]); s.use(B.lower, S.glass, "#8f7cff").at(); lid(-1, EYE.r * 1.06);
  s.use(B.brow, S.lead, "#2a1650").at().sheet(q(10), 6, (a, b) => { const x = (a - 0.5) * 2, t = b * Math.PI * 2, r = 0.19 * (1 - x * x * 0.55); return new Vector3(x * 0.92, -0.26 * x * x + Math.cos(t) * r, -0.30 * x * x - Math.sin(t) * r * 0.8); }, [1, 1], false);
  // The cap of a goalie, with his number.
  s.use(B.cap, S.enamel, "#12b886").at().lathe(q(14), [[1.20, -0.02], [1.25, 0.20], [1.12, 0.48], [0.76, 0.72], [0.02, 0.82]]);
  s.use(B.cap, S.enamel, "#0a7f62").sheet(q(10), 6, (a, b) => { const t = (a - 0.5) * 2.0, u = b * Math.PI * 2, out = 0.36 + 0.36 * Math.cos(u), r = 1.12 + out * (0.25 + 0.75 * Math.cos(t * 1.25)); return new Vector3(Math.sin(t) * r, 0.05 - out * 0.12 + 0.05 * Math.sin(u), Math.cos(t) * r); }, [1, 1], true);
  s.use(B.cap, S.enamel, "#f4fbff").blob(6, 4, 0, 0.84, 0, 0.15, 0.11, 0.15); s.use(B.cap, S.badge, "#f4fbff").at(turned(0, 0.36, 1.25, -0.32)).sheet(low ? 10 : 18, 1, (a, b) => new Vector3(Math.sin(a * Math.PI * 2) * 0.40 * Math.max(b, 0.02), Math.cos(a * Math.PI * 2) * 0.40 * Math.max(b, 0.02), 0.03), [1, 1], true);
  // The gong on two chains, turning around the bar. The middle of its plate is 1.7 m below.
  s.use(B.gong, S.gold, "#ffb21a").at(turned(0, -1.7, 0, Math.PI / 2)).lathe(q(22), [[1.24, -0.10], [1.30, 0.02], [1.22, 0.12], [1.02, 0.07], [0.42, 0.10], [0.34, 0.22], [0.02, 0.27]]);
  s.use(B.gong, S.lead, "#20233a"); for (const side of [-1, 1]) s.at(turned(side * 0.72, -0.72, 0, 0, 0, side * 0.12)).lathe(4, [[0.05, -0.05], [0.05, 0.75]]);
  // The whistle of a referee: a drum with a slot, a flat mouthpiece, and a ring with a cord that hangs around his neck.
  s.use(B.whistle, S.metal, "#e8f0fa"); s.at(turned(-0.19, -0.10, 0.56, 0, 0, -Math.PI / 2)).lathe(q(12), [[0.02, 0], [0.29, 0.0], [0.33, 0.05], [0.33, 0.33], [0.29, 0.38], [0.02, 0.38]]); s.at(turned(0, 0.10, 0.20)).blob(8, 4, 0, 0, 0, 0.17, 0.12, 0.36, 0.55); s.use(B.whistle, S.lead, "#1b1433").at(turned(0, 0.225, 0.46)).blob(6, 3, 0, 0, 0, 0.13, 0.03, 0.07, 0.5);
  s.use(B.head, S.enamel, "#f4fbff").at(); for (const side of [-1, 1]) s.sheet(4, low ? 8 : 14, (a, b) => { const t = a * Math.PI * 2, w = b * 1.75, x = side * Math.sin(w) * 1.34 * (0.25 + 0.75 * b), z = 0.10 + Math.cos(w) * 1.42 + 0.14 * (1 - b), y = 0.16 + 0.42 * b * b - 0.14 * Math.sin(b * Math.PI); return new Vector3(x + side * Math.cos(t) * 0.045 * Math.sin(w), y + Math.sin(t) * 0.055, z + Math.cos(t) * 0.05); }, [1, 8]);
  // The glass fish and the pebble of the entrance. The pebble is the glass ball that he throws, too.
  s.use(B.fish, S.clear, "#ff6a14").at().blob(q(8), q(6), 0, 0, 0, 0.18, 0.34, 0.52, 1, [6, 4]); s.use(B.fish, S.clear, "#ff3d6e").sheet(2, 2, (a, b) => new Vector3((a - 0.5) * 0.06, (b - 0.5) * 0.75 * (0.3 + 0.7 * a) , -0.42 - a * 0.36), [2, 2]); s.use(B.fish, S.lead, "#10102a"); for (const side of [-1, 1]) s.blob(5, 3, side * 0.15, 0.08, 0.28, 0.06, 0.07, 0.06);
  s.use(B.float, S.clear, "#8df0ff").at().blob(q(12), q(8), 0, 0, 0, 0.42, 0.42, 0.42);
  // Sprinkles of round 2 and later: pink goo on the bar above the gloves, with thick drops, and strings from it down to the gloves. `pull` stretches the strings.
  s.use(B.goo, S.goo, "#ffffff").at().sheet(q(16), 6, (a, b) => { const x = (a - 0.5) * 4.2, t = b * Math.PI * 2, thin = Math.max(0.05, 1 - Math.abs(a * 2 - 1) ** 5), hang = 0.16 + 0.26 * Math.max(0, Math.sin(a * 21 + 0.6)) ** 2; return new Vector3(x, -0.02 + Math.cos(t) * 0.25 * thin - (Math.cos(t) < 0 ? hang * -Math.cos(t) * thin : 0), Math.sin(t) * 0.29 * thin); }, [4.7, 1.6]);
  s.use(B.pull, S.goo, "#ffffff"); for (const [i, x] of [-1.62, -0.98, -0.30, 0.42, 1.08, 1.68].entries()) s.at(turned(x, 0, 0.10)).sheet(6, low ? 6 : 10, (a, b) => { const t = a * Math.PI * 2, r = 0.07 + 0.17 * Math.abs(b * 2 - 1) ** 2.4; return new Vector3(Math.sin(t) * r * 1.25, -b, Math.cos(t) * r + 0.34 * b); }, [0.9, 1.6 + i * 0.01]);
  return s;
}

/** One arm along +y from 0 to 1 (the shader bends it: x, z are the ring, y the share), then the glove in metres with the fingers up and the palm to +z. `aPart.x`: 0 arm, 1 glove. */
export function armShape(low: boolean): Shape {
  const s = new Shape(), k = low ? 1 : 1.7, q = (n: number) => Math.round(n * k), S = STUFF;
  s.use(0, S.tiles, "#ffffff").at().sheet(low ? 7 : 11, low ? 13 : 24, (a, b) => new Vector3(Math.sin(a * Math.PI * 2), b, Math.cos(a * Math.PI * 2)), [8, 26]);
  s.use(1, S.glove, "#ffffff"); s.lathe(q(9), [[0.24, -0.08], [0.36, -0.02], [0.37, 0.16], [0.33, 0.24], [0.39, 0.34], [0.36, 0.42]], [1, 1], 0.72);
  s.blob(q(10), q(6), 0, 0.62, 0, 0.50, 0.40, 0.27, 0.72); const finger = (x: number, y: number, long: number, r: number, lean: number) => { s.at(turned(x, y, 0.02, 0.10, 0, -lean)).lathe(q(6), [[r * 0.96, 0], [r, long * 0.75], [r * 0.72, long], [0.01, long + r * 0.45]], [1, 1], 0.95); };
  finger(-0.375, 0.80, 0.36, 0.145, -0.16); finger(-0.13, 0.86, 0.46, 0.15, -0.05); finger(0.13, 0.86, 0.45, 0.15, 0.06); finger(0.375, 0.79, 0.34, 0.14, 0.17); finger(-0.42, 0.44, 0.38, 0.155, -0.95);
  return s;
}
