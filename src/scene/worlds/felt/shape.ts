/**
 * Cuts, stuffs and winds everything in the felt land. A `Sewing` collects surfaces with what the material needs:
 * a place on the cloth (see the kinds below), a dye, and how open the place is. Nothing of this is downloaded.
 */
import { BufferAttribute, BufferGeometry, Matrix3, Matrix4, ShapeUtils, Vector2, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";

/**
 * What a surface is made of, and what its place on the cloth means. The numbers are read in wool.ts.
 * FELT: meters. KNIT: stitches. YARN: x meters along the strand, y strands. HEM: x along the edge and y away from it, in stitches of the
 * blanket stitch. WOOD: meters, x along the grain. SHELL: buttons and glass heads of pins. FLOSS: like yarn, smooth and shiny.
 */
export const FELT = 0, KNIT = 1, YARN = 2, HEM = 3, WOOD = 4, SHELL = 5, FLOSS = 6;
export type P2 = readonly [number, number];
export type Style = {
  is: number; dye: readonly number[];
  /** Shade of the place, 1 is open. */
  open?: number;
  /** 1 with HEM: the thread is dark instead of cream. 1 with KNIT: cream stripes. 2 with anything: it shines by itself, like the sewn sun. 3: the skin of a pepper, green until it is ripe. */
  extra?: number;
};
const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const dye = (hex: string) => [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255));
type Spot = { p: V3; m: P2; style?: Style };

export class Sewing {
  private p: number[] = []; private n: number[] = []; private m: number[] = []; private t: number[] = []; private k: number[] = []; private index: number[] = [];
  private at = new Matrix4(); private turn = new Matrix3(); private v = new Vector3(); private grounded = true;
  /** Everything after this is placed there. `grounded`: the shade of the ground creeps up on it. */
  place(at: Matrix4, grounded = true): this { this.at.copy(at); this.turn.getNormalMatrix(at); this.grounded = grounded; return this; }

  private point(p: readonly number[], n: readonly number[], m: P2, style: Style): number {
    const v = this.v; v.set(p[0], p[1], p[2]).applyMatrix4(this.at); this.p.push(v.x, v.y, v.z); const high = v.y;
    v.set(n[0], n[1], n[2]).applyMatrix3(this.turn).normalize(); this.n.push(v.x, v.y, v.z); this.m.push(m[0], m[1]);
    const foot = this.grounded ? 0.55 + 0.45 * Math.min(1, Math.max(0, high) / 1.1) : 1, open = (style.open ?? 1) * (v.y > 0.7 ? 1 : foot) * (v.y < -0.4 ? 0.75 : 1);
    this.t.push(...style.dye, open); this.k.push(style.is, style.extra ?? 0); return this.p.length / 3 - 1;
  }
  /** Any soft surface: `at(u, v)` with both from 0 to 1. The normals come from its slopes, `out` is a point inside it. */
  surface(nu: number, nv: number, at: (u: number, v: number) => Spot, style: Style, inside: V3 = [0, 0, 0], sharp = false): this {
    const e = 1e-3, a = new Vector3(), b = new Vector3(), c = new Vector3(), o = new Vector3(...inside), first = this.p.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, s = at(u, v), vv = Math.min(1 - e * 2, Math.max(e * 2, v)), low = at(u, vv);
      a.set(...at(u + e, vv).p).sub(b.set(...at(u - e, vv).p)); b.set(...at(u, vv + e).p).sub(c.set(...at(u, vv - e).p)); a.cross(b).normalize();
      c.set(...low.p).sub(o); if (!sharp && a.dot(c) < 0) a.negate(); this.point(s.p, [a.x, a.y, a.z], s.m, s.style ?? style);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = first + j * (nu + 1) + i; this.index.push(q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1); }
    return this;
  }
  /** Turned around y: `line` is [radius, height]. `meter` gives the place on the cloth from the turn (0 to 1), the way along the line, and the radius. */
  lathe(line: readonly P2[], sides: number, style: Style | ((i: number) => Style), meter: (turn: number, run: number, r: number) => P2 = (t, run, r) => [t * r * 6.283, run]): this {
    let run = 0; const normal = (i: number) => { const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }, wide = Math.max(...line.map((q) => q[0]));
    for (let i = 0; i < line.length - 1; i++) {
      const [r0, h0] = line[i], [r1, h1] = line[i + 1], here = normal(i), soft = (j: number) => { const o = normal(j); return o[0] * here[0] + o[1] * here[1] > 0.45 ? [o[0] + here[0], o[1] + here[1]] : here; }, n0 = i ? soft(i - 1) : here, n1 = i < line.length - 2 ? soft(i + 1) : here, l = Math.hypot(r1 - r0, h1 - h0), st = typeof style === "function" ? style(i) : style;
      for (let k = 0; k <= sides; k++) {
        const a = k / sides * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); this.point([c * r0, h0, s * r0], [c * n0[0], n0[1], s * n0[0]], meter(k / sides, run, wide), st); const q = this.point([c * r1, h1, s * r1], [c * n1[0], n1[1], s * n1[0]], meter(k / sides, run + l, wide), st);
        if (k) this.index.push(q - 3, q - 1, q, q - 3, q, q - 2);
      }
      run += l;
    }
    return this;
  }
  /** A cord along `line`. Its strands are twisted around it. */
  tube(line: readonly V3[], r: number | ((k: number) => number), sides: number, style: Style, closed = false): this {
    const n = line.length, a = new Vector3(), side = new Vector3(), up = new Vector3(), v = new Vector3(); let run = 0, before = -1;
    for (let i = 0; i < n + (closed ? 1 : 0); i++) {
      const at = line[i % n], from = closed ? line[(i + n - 1) % n] : line[Math.max(0, i - 1)], to = closed ? line[(i + 1) % n] : line[Math.min(n - 1, i + 1)], w = typeof r === "number" ? r : r(i / (n - 1)); a.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize(); side.crossVectors(a, Math.abs(a.y) > 0.9 ? v.set(1, 0, 0) : v.set(0, 1, 0)).normalize(); up.crossVectors(side, a);
      if (i) run += Math.hypot(at[0] - line[i - 1][0], at[1] - line[i - 1][1], at[2] - line[i - 1][2]); let first = 0;
      for (let k = 0; k <= sides; k++) { const q = k / sides * Math.PI * 2; v.copy(side).multiplyScalar(Math.cos(q)).addScaledVector(up, Math.sin(q)); const p = this.point([at[0] + v.x * w, at[1] + v.y * w, at[2] + v.z * w], [v.x, v.y, v.z], style.is === FELT ? [run, k / sides * w * 6.3] : style.is === KNIT ? [k / sides * 4, run / 0.5] : [run, k / sides * 3 + run / (w * 7)], style); if (!k) first = p; }
      if (before >= 0) for (let k = 0; k < sides; k++) this.index.push(before + k, before + k + 1, first + k + 1, before + k, first + k + 1, first + k); before = first;
    }
    return this;
  }
  /** A stuffed piece of felt, cut along `outline` (x right, y up, against the clock) and closed with a blanket stitch. The front looks along +z. */
  pad(outline: readonly P2[], thick: number, style: Style, stitch = 0.3): this {
    const line = ShapeUtils.isClockWise(outline.map((q) => new Vector2(...q))) ? [...outline].reverse() : [...outline], n = line.length, out = line.map((_, i) => { const a = line[(i + n - 1) % n], b = line[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] as const; });
    const hem = { ...style, is: HEM }, rings = [[0, 0, 0.2, 0], [0.10, 0.62, 0.75, 0.45], [stitch * 1.25, 1, 1, 1.25]]; let last: number[] = [], run = 0; const long = line.map((q, i) => { const b = line[(i + 1) % n]; run += Math.hypot(b[0] - q[0], b[1] - q[1]); return run; }), whole = Math.round(run / stitch);
    for (const [inset, z, face, y] of rings) {
      const now: number[] = []; for (let i = 0; i <= n; i++) { const q = line[i % n], o = out[i % n]; now.push(this.point([q[0] - o[0] * inset, q[1] - o[1] * inset, z * thick / 2], [o[0] * (1 - face), o[1] * (1 - face), face], [(i ? long[i - 1] : 0) / run * whole, y], hem)); }
      if (last.length) for (let i = 0; i < n; i++) this.index.push(last[i], last[i + 1], now[i + 1], last[i], now[i + 1], now[i]); last = now;
    }
    const inner = line.map((q, i): P2 => [q[0] - out[i][0] * stitch * 1.25, q[1] - out[i][1] * stitch * 1.25]), first = inner.map((q) => this.point([q[0], q[1], thick / 2], [0, 0, 1], q, style))[0]; for (const [a, b, c] of ShapeUtils.triangulateShape(inner.map((q) => new Vector2(...q)), [])) this.index.push(first + a, first + b, first + c);
    return this;
  }
  /** A block with round edges, its middle at the origin. */
  block(w: number, h: number, d: number, edge: number, style: Style): this {
    const half = [w / 2, h / 2, d / 2], both = [-1, 1], id = new Map<string, number>(), get = (s: number[], a: number) => id.get(`${s} ${a}`)!;
    // Each corner has one point for each of its three faces. The strips between the faces make the round edge.
    for (const x of both) for (const y of both) for (const z of both) for (const a of [0, 1, 2]) { const s = [x, y, z], n = [0, 0, 0]; n[a] = s[a]; const p = s.map((v, i) => v * (half[i] - (i === a ? 0 : edge))); id.set(`${s} ${a}`, this.point(p, n, a === 0 ? [p[2], p[1]] : [p[0], a === 1 ? p[2] : p[1]], style)); }
    const sign = (a: number, x: number, b: number, y: number, z: number) => { const s = [0, 0, 0]; s[a] = x; s[b] = y; s[3 - a - b] = z; return s; }, quad = (a: number, b: number, c: number, e: number) => this.index.push(a, b, c, a, c, e);
    for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) for (const x of both) { quad(get(sign(a, x, b, -1, -1), a), get(sign(a, x, b, 1, -1), a), get(sign(a, x, b, 1, 1), a), get(sign(a, x, b, -1, 1), a)); for (const y of both) quad(get(sign(a, x, b, y, -1), a), get(sign(a, x, b, y, 1), a), get(sign(a, x, b, y, 1), b), get(sign(a, x, b, y, -1), b)); }
    for (const x of both) for (const y of both) for (const z of both) this.index.push(get([x, y, z], 0), get([x, y, z], 1), get([x, y, z], 2)); return this;
  }
  /** How much is sewn so far, for `fluff`. */
  mark(): number { return this.index.length; }
  /** Loose fibers that stand out from everything sewn since `from`: one thin triangle each, more on larger faces. They make the outline woolly. */
  fluff(from: number, many: number, long: number, roll: () => number, thick = 0.008): this {
    const size: number[] = [], a = new Vector3(), b = new Vector3(), c = new Vector3(), get = (v: Vector3, i: number) => v.set(this.p[i * 3], this.p[i * 3 + 1], this.p[i * 3 + 2]); let all = 0; const to = this.index.length;
    for (let i = from; i < to; i += 3) { get(a, this.index[i]); get(b, this.index[i + 1]).sub(a); get(c, this.index[i + 2]).sub(a); all += b.cross(c).length(); size.push(all); }
    let face = 0; const step = all / many;
    for (let k = 0; k < many; k++) {
      const goal = (k + roll()) * step; while (size[face] < goal && face < size.length - 1) face++; const i = from + face * 3, corners = [this.index[i], this.index[i + 1], this.index[i + 2]], first = corners[0]; if (this.k[first * 2] >= WOOD || this.t[first * 4 + 3] < 0.45) continue;
      let u = roll(), v = roll(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const p = [0, 1, 2].map((d) => this.p[first * 3 + d] * (1 - u - v) + this.p[corners[1] * 3 + d] * u + this.p[corners[2] * 3 + d] * v), n = [0, 1, 2].map((d) => this.n[first * 3 + d] * (1 - u - v) + this.n[corners[1] * 3 + d] * u + this.n[corners[2] * 3 + d] * v);
      if (n[1] < -0.5) continue; const l = long * (0.5 + roll()), lean = new Vector3(n[0] * 0.55 + roll() - 0.5, n[1] * 0.55 + (roll() - 0.5) * 0.8, n[2] * 0.55 + roll() - 0.5).normalize(), side = new Vector3(roll() - 0.5, roll() - 0.5, roll() - 0.5).cross(lean).setLength(thick * (0.7 + 0.6 * roll()));
      const dye = [0, 1, 2].map((d) => Math.min(1, this.t[first * 4 + d] * 1.1 + 0.16)), open = this.t[first * 4 + 3], tip = this.p.length / 3; this.p.push(p[0] - side.x, p[1] - side.y, p[2] - side.z, p[0] + side.x, p[1] + side.y, p[2] + side.z, p[0] + lean.x * l, p[1] + lean.y * l, p[2] + lean.z * l);
      for (let j = 0; j < 3; j++) { this.n.push(n[0], n[1] + 0.3, n[2]); this.m.push(0.5, 0.5); this.t.push(...dye, open); this.k.push(FELT, 0); } this.index.push(tip, tip + 1, tip + 2);
    }
    return this;
  }
  done(): BufferGeometry {
    const g = new BufferGeometry(), set = (name: string, data: number[], size: number) => g.setAttribute(name, new BufferAttribute(new Float32Array(data), size));
    set("position", this.p, 3); set("normal", this.n, 3); set("aMeter", this.m, 2); set("aTint", this.t, 4); set("aKind", this.k, 2); g.setIndex(this.index); g.computeBoundingSphere(); return g;
  }
}
/** A closed line made of round bumps, for clouds, bushes and scallops. */
export const bumps = (w: number, h: number, n: number, deep: number, points = 6): P2[] => Array.from({ length: n * points }, (_, i) => { const a = i / (n * points) * Math.PI * 2, k = 1 + deep * Math.abs(Math.sin(a * n / 2)); return [Math.cos(a) * w * k, Math.sin(a) * h * k]; });
