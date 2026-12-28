/**
 * The workshop of the race track: it casts, turns, bends and presses toys out of points. World, boss and hero use it.
 * Every corner knows its color, what it is made of, how much light reaches it, and the part that carries it, so one mesh can hold many moving things.
 */
import { BufferAttribute, BufferGeometry, Matrix3, Matrix4, ShapeUtils, Vector2, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";

/** What a face is made of. The numbers are read in toy.ts. */
export const PLASTIC = 0, FLAKE = 1, CHROME = 2, RUBBER = 3, LAMP = 4, CHECK = 5, FOAM = 6, GLASS = 7, STRIPE = 8, EYE = 9, BRUSH = 10;
export type Style = { c: string; k?: number; /** The part that carries it. */ b?: number; /** How much light reaches it, 1 is open. */ o?: number; /** Size of a printed square or stripe, in meters. */ m?: number };
type P2 = readonly [number, number];
const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), known = new Map<string, number[]>();
export const ink = (hex: string): number[] => {
  const cached = known.get(hex);
  if (cached) return cached;
  if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) throw new Error("Invalid toy color " + hex);
  const full = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, "$&$&") : hex;
  const color = [1, 3, 5].map(i => linear(parseInt(full.slice(i, i + 2), 16) / 255));
  known.set(hex, color);
  return color;
};
const bow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;

export class Forge {
  private p: number[] = []; private n: number[] = []; private c: number[] = []; private s: number[] = []; private uv: number[] = []; private index: number[] = [];
  private at = new Matrix4(); private turn = new Matrix3(); private v = new Vector3();
  /** Everything of the world gets darker at its foot. A figure does not. */
  constructor(foot = 0, low = false) { this.foot = foot; this.low = low; }
  private foot: number;
  /** For a weak tablet: small blocks have sharp edges, and small balls have fewer sides. */
  private low: boolean;
  get size(): number { return this.p.length / 3; }
  get triangles(): number { return this.index.length / 3; }
  /** Everything after this is placed there. */
  place(at: Matrix4 = new Matrix4()): this { this.at.copy(at); this.turn.getNormalMatrix(at); return this; }
  private point(x: number, y: number, z: number, nx: number, ny: number, nz: number, st: Style, u = 0, w = 0): number {
    const v = this.v.set(x, y, z).applyMatrix4(this.at), high = v.y; this.p.push(v.x, v.y, v.z); v.set(nx, ny, nz).applyMatrix3(this.turn).normalize(); this.n.push(v.x, v.y, v.z);
    const open = (st.o ?? 1) * (this.foot ? 0.45 + 0.55 * Math.min(1, Math.max(0, high) / this.foot + Math.max(0, v.y) * 0.5) : 1); this.c.push(...ink(st.c)); this.s.push(st.k ?? 0, open, st.b ?? 0, st.m ?? 0.4); this.uv.push(u, w); return this.size - 1;
  }
  /** A net of points. Soft normals come from the neighbors. `round`: each row is closed. The front is where rows go up and columns go to the right. */
  net(rows: readonly (readonly V3[])[], st: Style | ((row: number, col: number) => Style), round = false, flip = false): this {
    const h = rows.length, w = rows[0].length, first = this.size, a = new Vector3(), b = new Vector3(), n = new Vector3(), get = (j: number, i: number) => rows[Math.max(0, Math.min(h - 1, j))][round ? (i + w) % w : Math.max(0, Math.min(w - 1, i))];
    const cols = round ? w + 1 : w; let far = 0; const runs: number[] = [0]; for (let j = 1; j < h; j++) runs.push((far += Math.hypot(rows[j][0][0] - rows[j - 1][0][0], rows[j][0][1] - rows[j - 1][0][1], rows[j][0][2] - rows[j - 1][0][2])));
    for (let j = 0; j < h; j++) { let wide = 0; for (let i = 0; i < cols; i++) {
      const [x, y, z] = get(j, i % w), l = get(j, i - 1), r = get(j, i + 1), d = get(j - 1, i % w), u = get(j + 1, i % w); a.set(r[0] - l[0], r[1] - l[1], r[2] - l[2]); b.set(u[0] - d[0], u[1] - d[1], u[2] - d[2]); n.crossVectors(a, b); if (n.lengthSq() < 1e-12) { const q = get(j === 0 ? 1 : j - 1, i + 1), o = get(j === 0 ? 1 : j - 1, i - 1); a.set(q[0] - o[0], q[1] - o[1], q[2] - o[2]); n.crossVectors(a, b); } if (flip) n.negate();
      if (i) { const o = get(j, i - 1); wide += Math.hypot(x - o[0], y - o[1], z - o[2]); } this.point(x, y, z, n.x, n.y, n.z, typeof st === "function" ? st(j, i) : st, wide, runs[j]);
    } }
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < cols - 1; i++) { const p = first + j * cols + i, q = p + 1, r = p + cols, s = r + 1; if (flip) this.index.push(p, s, q, p, r, s); else this.index.push(p, q, s, p, s, r); } return this;
  }
  /** A flat face from its corners, against the clock seen from the front. */
  quad(a: V3, b: V3, c: V3, d: V3, st: Style): this {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], w = Math.hypot(...e), h = Math.hypot(...f);
    const [i, j, k, l] = ([[a, 0, 0], [b, w, 0], [c, w, h], [d, 0, h]] as const).map(([q, u, v]) => this.point(...q, n[0], n[1], n[2], st, u, v)); this.index.push(i, j, k, i, k, l); return this;
  }
  /** Egg, ball, or with a small `e` a pillow or a soft box. */
  egg(at: V3, r: V3, st: Style, cols = 14, rows = 9, e = 1, e2 = e): this {
    if (this.low && Math.max(...r) < 0.36) { cols = Math.min(cols, 6); rows = Math.min(rows, 4); } const first = this.size; for (let j = 0; j <= rows; j++) { const q = (j / rows - 0.5) * Math.PI, y = Math.sin(q), k = Math.cos(q); for (let i = 0; i <= cols; i++) { const a = (i / cols) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); this.point(at[0] + bow(s, e) * bow(k, e2) * r[0], at[1] + bow(y, e2) * r[1], at[2] + bow(c, e) * bow(k, e2) * r[2], (bow(s, 2 - e) * bow(k, 2 - e2)) / r[0], bow(y, 2 - e2) / r[1], (bow(c, 2 - e) * bow(k, 2 - e2)) / r[2], st, (i / cols) * 6.28 * r[0], (j / rows) * 3.14 * r[1]); } }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const p = first + j * (cols + 1) + i; if (j) this.index.push(p, p + 1, p + cols + 2); if (j < rows - 1 || !j) this.index.push(p, p + cols + 2, p + cols + 1); } return this;
  }
  /** A block with round edges. `at` is the middle. */
  brick(at: V3, size: V3, r: number, st: Style, top: Style = st): this {
    if (this.low && Math.min(...size) < 0.26) {
      const [x, y, z] = at, [a, b, c] = size.map((v) => v / 2); this.quad([x - a, y + b, z + c], [x + a, y + b, z + c], [x + a, y + b, z - c], [x - a, y + b, z - c], top); if (y > 0.7) this.quad([x - a, y - b, z - c], [x + a, y - b, z - c], [x + a, y - b, z + c], [x - a, y - b, z + c], st);
      this.quad([x - a, y - b, z + c], [x + a, y - b, z + c], [x + a, y + b, z + c], [x - a, y + b, z + c], st).quad([x + a, y - b, z - c], [x - a, y - b, z - c], [x - a, y + b, z - c], [x + a, y + b, z - c], st); return this.quad([x + a, y - b, z + c], [x + a, y - b, z - c], [x + a, y + b, z - c], [x + a, y + b, z + c], st).quad([x - a, y - b, z - c], [x - a, y - b, z + c], [x - a, y + b, z + c], [x - a, y + b, z - c], st);
    }
    const h = size.map((s) => s / 2), q = Math.min(r, ...h.map((x) => x * 0.98)), corners: Record<string, number> = {}, axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const key = (s: number[], n: number) => { const k = `${s}${n}`; return (corners[k] ??= (() => { const x = [0, 1, 2].map((i) => at[i] + s[i] * (h[i] - (i === n ? 0 : q))), o = axes[n].map((v) => v * s[n]), l = o.map((v, i) => v + (i === n ? 0 : s[i] * 0.22)), g = n === 1 ? top : st; return this.point(x[0], x[1], x[2], l[0], l[1], l[2], g, n === 0 ? x[2] - at[2] : x[0] - at[0], n === 1 ? x[2] - at[2] : x[1] - at[1]); })()); };
    const tri = (a: number, b: number, c: number) => { const p = (i: number) => [this.p[i * 3], this.p[i * 3 + 1], this.p[i * 3 + 2]], A = p(a), B = p(b), C = p(c), e = B.map((v, i) => v - A[i]), f = C.map((v, i) => v - A[i]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], out = [0, 1, 2].reduce((k, i) => k + n[i] * (this.n[a * 3 + i] + this.n[b * 3 + i] + this.n[c * 3 + i]), 0); if (out >= 0) this.index.push(a, b, c); else this.index.push(a, c, b); }, four = (a: number, b: number, c: number, d: number) => { tri(a, b, c); tri(a, c, d); };
    for (let n = 0; n < 3; n++) { const u = (n + 1) % 3, v = (n + 2) % 3; for (const s of [1, -1]) { const c = ([[1, 1], [-1, 1], [-1, -1], [1, -1]] as const).map(([p, o]) => { const g = [0, 0, 0]; g[n] = s; g[u] = p; g[v] = o; return key(g, n); }); four(c[0], c[1], c[2], c[3]); } for (const s of [1, -1]) for (const t of [1, -1]) { const g = (w: number) => { const x = [0, 0, 0]; x[n] = w; x[u] = s; x[v] = t; return x; }; four(key(g(1), u), key(g(-1), u), key(g(-1), v), key(g(1), v)); } }
    for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) tri(key([x, y, z], 0), key([x, y, z], 1), key([x, y, z], 2)); return this;
  }
  /** Turned on a lathe around y: `line` is [radius, height] from the foot up. A clear corner of the line stays sharp. */
  lathe(line: readonly P2[], sides: number, st: Style | ((i: number) => Style)): this {
    const normal = (i: number) => { const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] as const; }; let run = 0;
    for (let i = 0; i < line.length - 1; i++) {
      const [r0, h0] = line[i], [r1, h1] = line[i + 1], me = normal(i), soft = (j: number) => { const o = normal(j); return o[0] * me[0] + o[1] * me[1] > 0.6 ? [o[0] + me[0], o[1] + me[1]] : me; }, n0 = i ? soft(i - 1) : me, n1 = i < line.length - 2 ? soft(i + 1) : me, l = Math.hypot(r1 - r0, h1 - h0), s = typeof st === "function" ? st(i) : st;
      for (let k = 0; k <= sides; k++) { const a = (k / sides) * Math.PI * 2, c = Math.cos(a), q = -Math.sin(a), m = a * Math.max(r0, r1); this.point(c * r0, h0, q * r0, c * n0[0], n0[1], q * n0[0], s, m, run); const e = this.point(c * r1, h1, q * r1, c * n1[0], n1[1], q * n1[0], s, m, run + l); if (k) this.index.push(e - 3, e - 1, e, e - 3, e, e - 2); } run += l;
    } return this;
  }
  /** A round wire along `line`. */
  tube(line: readonly V3[], r: number | ((k: number) => number), sides: number, st: Style, closed = false): this {
    const n = line.length, a = new Vector3(), side = new Vector3(), up = new Vector3(), v = new Vector3(), last = new Vector3(); let before = -1, run = 0;
    for (let i = 0; i < n + (closed ? 1 : 0); i++) {
      const at = line[i % n], from = closed ? line[(i + n - 1) % n] : line[Math.max(0, i - 1)], to = closed ? line[(i + 1) % n] : line[Math.min(n - 1, i + 1)], q = typeof r === "number" ? r : r(i / (n - 1)); a.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize(); if (i) { side.copy(last).addScaledVector(a, -last.dot(a)).normalize(); run += Math.hypot(at[0] - line[i - 1][0], at[1] - line[i - 1][1], at[2] - line[i - 1][2]); } else side.crossVectors(a, Math.abs(a.y) > 0.9 ? v.set(1, 0, 0) : v.set(0, 1, 0)).normalize(); last.copy(side); up.crossVectors(side, a); let first = 0;
      for (let k = 0; k <= sides; k++) { const g = (k / sides) * Math.PI * 2; v.copy(side).multiplyScalar(Math.cos(g)).addScaledVector(up, Math.sin(g)); const p = this.point(at[0] + v.x * q, at[1] + v.y * q, at[2] + v.z * q, v.x, v.y, v.z, st, run, g * q); if (!k) first = p; }
      if (before >= 0) for (let k = 0; k < sides; k++) this.index.push(before + k, before + k + 1, first + k + 1, before + k, first + k + 1, first + k); before = first;
    } return this;
  }
  /** A flat sheet with this outline (x, y), pressed out to z = deep. Front and rim. */
  press(outline: readonly P2[], deep: number, st: Style, rim: Style = st, back = false): this {
    const line = ShapeUtils.isClockWise(outline.map((q) => new Vector2(...q))) ? [...outline].reverse() : [...outline], tris = ShapeUtils.triangulateShape(line.map((q) => new Vector2(...q)), []);
    for (const s of back ? [1, -1] : [1]) { const first = line.map(([x, y]) => this.point(x, y, s > 0 ? deep : 0, 0, 0, s, st, x, y))[0]; for (const [a, b, c] of tris) this.index.push(first + a, first + (s > 0 ? b : c), first + (s > 0 ? c : b)); }
    if (deep > 0) line.forEach((a, i) => { const b = line[(i + 1) % line.length]; this.quad([a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], deep], [a[0], a[1], deep], rim); }); return this;
  }
  /** A fat ring around the x axis: a tire. `deep`: how far its notches go in. */
  tire(at: V3, r: number, wide: number, st: Style, sides = 14, notch = 0): this {
    const line: P2[] = sides < 9 ? [[0.6, 0.44], [0.9, 0.46], [1, 0.2], [1, -0.2], [0.9, -0.46]] : [[0.58, 0.40], [0.80, 0.5], [0.96, 0.40], [1, 0.16], [1, -0.16], [0.96, -0.40], [0.80, -0.5], [0.58, -0.40]];
    return this.net(line.map(([q, x]) => Array.from({ length: sides }, (_, i): V3 => { const a = (i / sides) * Math.PI * 2, k = q * r * (q > 0.9 && i % 2 ? 1 - notch : 1); return [at[0] + x * wide, at[1] + Math.cos(a) * k, at[2] + Math.sin(a) * k]; })), st, true, true);
  }
  done(): BufferGeometry {
    const g = new BufferGeometry(), set = (name: string, data: number[], size: number) => g.setAttribute(name, new BufferAttribute(new Float32Array(data), size)); set("position", this.p, 3); set("normal", this.n, 3); set("color", this.c, 3); set("aStuff", this.s, 4); set("uv", this.uv, 2); g.setIndex(this.index); g.computeBoundingSphere(); return g;
  }
}
/** Place, turn around y (against the clock from above, the front is +z) and size. */
export function spot(x: number, y: number, z: number, yaw = 0, size: number | V3 = 1, pitch = 0, roll = 0): Matrix4 {
  const m = new Matrix4().makeRotationY(yaw); if (pitch) m.multiply(new Matrix4().makeRotationX(pitch)); if (roll) m.multiply(new Matrix4().makeRotationZ(roll)); return m.scale(new Vector3(...(typeof size === "number" ? [size, size, size] as const : size))).setPosition(x, y, z);
}
