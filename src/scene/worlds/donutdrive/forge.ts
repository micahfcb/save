/**
 * The bakery's workshop. On top of the forge of the race track (wires look outward here): donuts, glaze that runs over them, and sprinkles.
 * `aHide` (x, y, z, order): where a corner goes while it is not there yet, and when it comes, 0 first and 1 last. Glaze and sprinkles hide inside the dough and swell out of it.
 */
import { BufferAttribute, type BufferGeometry, Matrix4, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { dice } from "../painting/plan.ts";
import { Forge as Base, type Style } from "../racetrack/forge.ts";
import { GOLDEN, SPRINKLES } from "./light.ts";
import { DOUGH, GLAZE, SUGAR } from "./stuff.ts";

export { spot, type Style } from "../racetrack/forge.ts";
type Inside = { index: number[]; p: number[]; uv: number[]; n: number[]; at: Matrix4 };
const TAU = Math.PI * 2;
/** A donut stands upright and shows its glazed side to +z. A: middle of the hole to the middle of the dough. B: half as thick as the dough. */
export type Ring = { A: number; B: number; seed?: number };
/** How far the glaze hangs down over the rim at this angle: soft tongues of different length. */
const drip = (u: number, q: number) => 0.30 - 0.42 * Math.max(0, Math.sin(u * 5 + q) * 0.6 + Math.sin(u * 8 + q * 2.3) * 0.5) - 0.16 * Math.sin(u * 3 + q * 1.7);
const swell = (u: number, q: number) => 1 + 0.022 * Math.sin(u * 3 + q) + 0.016 * Math.sin(u * 7 + q * 3);

export class Forge extends Base {
  private hide: number[] = [];
  private get inside(): Inside { return this as unknown as Inside; }
  override tube(line: readonly V3[], r: number | ((k: number) => number), sides: number, st: Style, closed = false): this {
    const { index } = this.inside, from = index.length; super.tube(line, r, sides, st, closed); for (let i = from; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]]; return this;
  }
  /** Everything that was made since `from` corners hides there until its time comes. */
  private veil(from: number, to: (i: number) => [number, number, number, number]): void { for (let i = from; i < this.size; i++) this.hide.splice(i * 4, 4, ...to(i - from)); }
  private pad(): void { while (this.hide.length < this.size * 4) this.hide.push(0, 0, 0, -1); }
  /** A point on the dough. v: 0 the outer rim, a quarter turn the front, half a turn in the hole. */
  static on({ A, B, seed = 1 }: Ring, u: number, v: number, thick = 0): V3 { const s = swell(u, seed), r = A + (B * s + thick) * Math.cos(v), z = (B * s * 0.92 + thick) * Math.sin(v); return [Math.sin(u) * r, Math.cos(u) * r, z]; }
  /** The dough, golden from both sides, with the pale ring that never touched the oil. */
  ring(d: Ring, cols: number, rows: number, bone = 0, c = GOLDEN, k = DOUGH): this {
    const from = this.size, net = Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols }, (_, i) => Forge.on(d, (i / cols) * TAU, -(j / rows) * TAU + Math.PI))); this.net(net, { c, k, b: bone }, true, true);
    const { uv } = this.inside; for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const o = (from + j * (cols + 1) + i) * 2; uv[o] = (i / cols) * TAU; uv[o + 1] = -(j / rows) * TAU + Math.PI; } this.pad(); return this;
  }
  /** Thick glaze over the front. With `runs` it comes from the top when `uCoat` grows. */
  glaze(d: Ring, cols: number, rows: number, c: string, bone = 0, runs = false, thick = 0.075): this {
    const from = this.size, q = d.seed ?? 1, at = (u: number, s: number, t: number) => { const v = drip(u, q) * (1 - s) + (2.62 + 0.16 * Math.sin(u * 4 + q)) * s; return Forge.on(d, u, v, t); }, bulge = (s: number) => thick * (1 - Math.abs(2 * s - 1) ** 5) - 0.02 + (s < 0.2 ? 0.025 * Math.sin((s / 0.2) * Math.PI) : 0), net = Array.from({ length: rows + 1 }, (_, j) => { const s0 = j / rows, s = s0 < 0.5 ? 2 * s0 * s0 : 1 - 2 * (1 - s0) ** 2; return Array.from({ length: cols }, (_, i) => at((i / cols) * TAU, s * 0.6 + s0 * 0.4, bulge(s * 0.6 + s0 * 0.4))); });
    this.net(net, { c, k: GLAZE, b: bone }, true); this.pad(); if (!runs) return this; const high = d.A + d.B;
    this.veil(from, (n) => { const j = Math.floor(n / (cols + 1)), i = n % (cols + 1), u = (i / cols) * TAU, [x, y, z] = net[j][i % cols], l = Math.hypot(x, y) || 1, back = 0.16, cx = (x / l) * d.A, cy = (y / l) * d.A, r = Math.hypot(x - cx, y - cy, z) || 1; return [((cx - x) / r) * back, ((cy - y) / r) * back, (-z / r) * back, Math.min(1, (0.5 - y / high / 2) * 0.86 + 0.14 * (0.5 + 0.5 * Math.sin(u * 9 + q)))]; }); return this;
  }
  /** Sprinkles that stick in the glaze. */
  sprinkles(d: Ring, many: number, bone = 0, runs = false, size = 1, sides = 6): this {
    const r = dice((d.seed ?? 1) * 7 + 3), before = new Matrix4().copy(this.inside.at), one = new Matrix4(), x = new Vector3(), y = new Vector3(), z = new Vector3();
    for (let i = 0; i < many; i++) {
      const u = ((i * 0.618034) % 1) * TAU + r() * 0.2, v = 0.62 + 1.75 * r(), p = Forge.on(d, u, v, 0.085), o = Forge.on(d, u, v, 0.4), from = this.size; z.set(o[0] - p[0], o[1] - p[1], o[2] - p[2]).normalize(); x.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(z).normalize(); y.crossVectors(z, x);
      this.place(one.makeBasis(x, y, z).setPosition(...p).premultiply(before)).egg([0, 0, 0], [0.105 * size, 0.034 * size, 0.034 * size], { c: SPRINKLES[Math.floor(r() * SPRINKLES.length)], k: SUGAR, b: bone }, sides, 4, 0.75); this.pad(); if (runs) { const order = r(); this.veil(from, () => [-z.x * 0.26, -z.y * 0.26, -z.z * 0.26, order]); }
    }
    this.place(before); return this;
  }
  override done(): BufferGeometry { this.pad(); const g = super.done(); g.setAttribute("aHide", new BufferAttribute(new Float32Array(this.hide), 4)); return g; }
}
/** A donut of the shop, whole and finished. It lies flat when `at` tips it back. */
export function donut(f: Forge, at: Matrix4, seed: number, c: string, low: boolean, more: { sprinkles?: number; bone?: number; stripes?: string } = {}): void {
  const d: Ring = { A: 0.62, B: 0.36, seed }, n = low ? 14 : 26; f.place(at).ring(d, n, low ? 7 : 12, more.bone ?? 0).glaze(d, low ? 18 : 34, low ? 4 : 7, c, more.bone ?? 0, false, 0.06);
  if (more.sprinkles) f.sprinkles(d, more.sprinkles, more.bone ?? 0, false, 0.9, low ? 4 : 6);
  if (more.stripes) for (let i = -2; i <= 2; i++) { const y = i * 0.32, line: V3[] = []; for (let k = 0; k <= 12; k++) { const x = -1 + k / 6, yy = y + 0.10 * Math.sin(k * 1.1 + i), l = Math.hypot(x, yy), a = (l - d.A) / (d.B * 0.98); if (Math.abs(a) < 0.93) line.push([x, yy, d.B * 0.92 * Math.sqrt(1 - a * a) + 0.055]); else if (line.length > 2) { f.tube(line.splice(0), 0.032, 4, { c: more.stripes, k: GLAZE, b: more.bone ?? 0 }); } else line.length = 0; } if (line.length > 2) f.tube(line, 0.032, 4, { c: more.stripes, k: GLAZE, b: more.bone ?? 0 }); }
}
