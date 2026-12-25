/**
 * Cuts, folds and rolls the town. A `Bench` collects sheets of card, tin and tape as points, with everything the material needs:
 * where the print lies on it, its size in meters, its paint, and what it is made of. Nothing of this is downloaded.
 */
import { BufferAttribute, BufferGeometry, Matrix3, Matrix4, ShapeUtils, Vector2, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { PRINTS, type PrintName } from "./prints.ts";

/** What a face is made of. The numbers are read in toy.ts. */
export const CARD = 0, CUT = 1, TIN = 2, TAPE = 3, FLUTE = 4, WOOL = 5, ASH = 6;
export type Style = {
  is: number;
  /** Paint on card or tin, linear light. */
  tint?: readonly number[];
  /** Card: how much of it is painted, 0 to 1. The brush ran a little dry. Tin: 1 is bare metal without a print. */
  paint?: number;
  /** The part of the printed sheet that lies on it. */
  print?: PrintName;
  /** Shade of the place, 1 is open. */
  open?: number;
};
export type P2 = readonly [number, number];
const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const ink = (hex: string) => [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255));
const WHITE = [1, 1, 1];

export class Bench {
  private p: number[] = []; private n: number[] = []; private uv: number[] = []; private m: number[] = []; private t: number[] = []; private k: number[] = []; private index: number[] = [];
  private at = new Matrix4(); private turn = new Matrix3(); private v = new Vector3();
  /** How many corners it has so far. */
  get size(): number { return this.p.length / 3; }
  /** Everything after this is placed there. */
  place(at: Matrix4): this { this.at.copy(at); this.turn.getNormalMatrix(at); return this; }

  private point(x: number, y: number, z: number, nx: number, ny: number, nz: number, s: number, t: number, mx: number, my: number, style: Style): number {
    const [u0, v0, u1, v1] = PRINTS[style.print ?? "plain"], v = this.v; v.set(x, y, z).applyMatrix4(this.at); this.p.push(v.x, v.y, v.z); const high = v.y;
    v.set(nx, ny, nz).applyMatrix3(this.turn).normalize(); this.n.push(v.x, v.y, v.z); this.uv.push(u0 + (u1 - u0) * s, v0 + (v1 - v0) * t); this.m.push(mx, my);
    // The shade of the ground creeps up every wall, and lower sides are dark.
    const foot = 0.5 + 0.5 * Math.min(1, Math.max(0, high) / 1.5), open = (style.open ?? 1) * (v.y > 0.6 ? 0.6 + 0.4 * foot : foot) * (v.y < -0.4 ? 0.55 : 1);
    this.t.push(...(style.tint ?? WHITE), open); this.k.push(style.is, style.paint ?? 0); return this.p.length / 3 - 1;
  }
  /** A flat face from its corners: lower left, lower right, upper right, upper left, seen from the front. `bend`: normals of the lower and the upper edge when it is a piece of a round thing. */
  quad(a: readonly number[], b: readonly number[], c: readonly number[], d: readonly number[], style: Style, meters?: P2, bend?: readonly [readonly number[], readonly number[]]): this {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], w = meters?.[0] ?? Math.hypot(...e), h = meters?.[1] ?? Math.hypot(...f);
    const i = [[a, 0, 0], [b, 1, 0], [c, 1, 1], [d, 0, 1]].map(([q, s, t]) => { const [x, y, z] = q as number[], m = bend?.[t as number] ?? n; return this.point(x, y, z, m[0], m[1], m[2], s as number, t as number, (s as number) * w, (t as number) * h, style); });
    this.index.push(i[0], i[1], i[2], i[0], i[2], i[3]); return this;
  }
  /** A sheet of card cut along `outline` (x to the right, y up). The front looks along +z at z = thick / 2. The cut shows the waves inside. */
  sheet(outline: readonly P2[], thick: number, front: Style, back: Style = { is: CARD }): this {
    const line = ShapeUtils.isClockWise(outline.map((q) => new Vector2(...q))) ? [...outline].reverse() : [...outline], xs = line.map((q) => q[0]), ys = line.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, z = thick / 2;
    const tris = ShapeUtils.triangulateShape(line.map((q) => new Vector2(...q)), []);
    for (const [side, style] of thick > 0 ? [[1, front], [-1, back]] as const : [[1, front]] as const) {
      const first = line.map(([x, y]) => this.point(x, y, z * side, 0, 0, side, side > 0 ? (x - x0) / w : 1 - (x - x0) / w, (y - y0) / h, x, y, style))[0];
      for (const [a, b, c] of tris) this.index.push(first + a, first + (side > 0 ? b : c), first + (side > 0 ? c : b));
    }
    if (thick > 0) { let run = 0; line.forEach((a, i) => { const b = line[(i + 1) % line.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]); this.cut([a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], -z], [a[0], a[1], -z], run, long, front.open ?? 1); run += long; }); }
    return this;
  }
  /** The cut through the card: x runs along it in meters, y goes through it from 0 to 1. */
  private cut(a: number[], b: number[], c: number[], d: number[], from: number, long: number, open: number): void {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [f[1] * e[2] - f[2] * e[1], f[2] * e[0] - f[0] * e[2], f[0] * e[1] - f[1] * e[0]], style = { is: CUT, open };
    const i = [[a, 0, 0], [b, 1, 0], [c, 1, 1], [d, 0, 1]].map(([q, s, t]) => { const [x, y, z] = q as number[]; return this.point(x, y, z, -n[0], -n[1], -n[2], 0.5, 0.5, from + (s as number) * long, t as number, style); });
    this.index.push(i[0], i[1], i[2], i[0], i[2], i[3]);
  }
  /** A wall that goes around: `round` seen from above, closed, against the clock. The print runs once around it. */
  hoop(round: readonly P2[], from: number, to: number, side: Style, lid?: Style, soft = true): this {
    const n = round.length, long: number[] = [0]; for (let i = 0; i < n; i++) { const a = round[i], b = round[(i + 1) % n]; long.push(long[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const all = long[n], face = (i: number) => { const a = round[i % n], b = round[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] as const; };
    // A cut is measured in layers of card, everything else in meters.
    const [m0, m1] = side.is === CUT ? [0, side.paint ?? 1] : [from, to];
    for (let i = 0; i < n; i++) {
      const a = round[i], b = round[(i + 1) % n], here = face(i), blend = (x: readonly number[]) => (soft && x[0] * here[0] + x[1] * here[1] > 0.55 ? [x[0] + here[0], x[1] + here[1]] : here), na = blend(face(i + n - 1)), nb = blend(face(i + 1)), sa = long[i] / all, sb = long[i + 1] / all;
      const q = [this.point(a[0], from, a[1], na[0], 0, na[1], sa, 0, long[i], m0, side), this.point(b[0], from, b[1], nb[0], 0, nb[1], sb, 0, long[i + 1], m0, side), this.point(b[0], to, b[1], nb[0], 0, nb[1], sb, 1, long[i + 1], m1, side), this.point(a[0], to, a[1], na[0], 0, na[1], sa, 1, long[i], m1, side)];
      this.index.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
    if (lid) { const xs = round.map((q) => q[0]), zs = round.map((q) => q[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), w = Math.max(...xs) - x0, d = Math.max(...zs) - z0, first = round.map(([x, z]) => this.point(x, to, z, 0, 1, 0, (x - x0) / w, 1 - (z - z0) / d, x, z, lid))[0]; for (const [a, b, c] of ShapeUtils.triangulateShape(round.map((q) => new Vector2(...q)), [])) this.index.push(first + a, first + b, first + c); }
    return this;
  }
  /** Turned on a lathe around y: `line` is [radius, height] from the foot up. A corner of the line stays sharp. The print goes once around. */
  lathe(line: readonly P2[], sides: number, style: Style | ((i: number) => Style)): this {
    let run = 0; const y0 = line[0][1], tall = line[line.length - 1][1] - y0 || 1, normal = (i: number) => { const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] as const; };
    for (let i = 0; i < line.length - 1; i++) {
      const [r0, h0] = line[i], [r1, h1] = line[i + 1], here = normal(i), soft = (j: number) => { const o = normal(j); return o[0] * here[0] + o[1] * here[1] > 0.75 ? [o[0] + here[0], o[1] + here[1]] : here; }, n0 = i ? soft(i - 1) : here, n1 = i < line.length - 2 ? soft(i + 1) : here, l = Math.hypot(r1 - r0, h1 - h0), st = typeof style === "function" ? style(i) : style, flat = Math.abs(h1 - h0) < Math.abs(r1 - r0) * 0.3;
      for (let k = 0; k <= sides; k++) {
        const a = k / sides * Math.PI * 2, c = Math.cos(a), s = -Math.sin(a), big = Math.max(r0, r1);
        // Around the wall the print is a band. On a lid it is a round picture.
        const at = (r: number, h: number) => (flat ? [0.5 + c * r / big / 2, 0.5 - s * r / big / 2] : [k / sides, (h - y0) / tall]) as [number, number], m = a * Math.max(r0, r1);
        this.point(c * r0, h0, s * r0, c * n0[0], n0[1], s * n0[0], ...at(r0, h0), m, run, st); const q = this.point(c * r1, h1, s * r1, c * n1[0], n1[1], s * n1[0], ...at(r1, h1), m, run + l, st);
        if (k) this.index.push(q - 3, q - 1, q, q - 3, q, q - 2);
      }
      run += l;
    }
    return this;
  }
  /** A sheet with real waves, like the inside of the card: x along the waves, `at` gives the place of the middle line at 0 to 1. */
  waves(wide: number, count: number, deep: number, at: (k: number) => { y: number; z: number; ny: number; nz: number }, style: Style): this {
    const steps = count * 6; let before = -1;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps, m = at(k), a = k * count * Math.PI * 2, o = Math.sin(a) * deep, slope = -Math.cos(a) * 0.85, x = [-wide / 2, wide / 2], shade = 0.72 + 0.28 * Math.sin(a), st = { ...style, open: shade };
      const now = x.map((q, j) => this.point(q, m.y + m.ny * o, m.z + m.nz * o, 0, m.ny + m.nz * slope, m.nz - m.ny * slope, j, k, q, k * count * 0.4, st))[0]; if (before >= 0) this.index.push(before, before + 1, now + 1, before, now + 1, now); before = now;
    }
    return this;
  }
  /** A round wire or a rolled edge along `line`. With `closed` it is a ring. */
  tube(line: readonly V3[], r: number, sides: number, style: Style, closed = false): this {
    const n = line.length, a = new Vector3(), side = new Vector3(), up = new Vector3(), v = new Vector3(); let run = 0, before = -1;
    for (let i = 0; i < n + (closed ? 1 : 0); i++) {
      const at = line[i % n], from = closed ? line[(i + n - 1) % n] : line[Math.max(0, i - 1)], to = closed ? line[(i + 1) % n] : line[Math.min(n - 1, i + 1)]; a.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize(); side.crossVectors(a, Math.abs(a.y) > 0.9 ? v.set(1, 0, 0) : v.set(0, 1, 0)).normalize(); up.crossVectors(side, a);
      if (i) run += Math.hypot(at[0] - line[i - 1][0], at[1] - line[i - 1][1], at[2] - line[i - 1][2]); let first = 0;
      for (let k = 0; k <= sides; k++) { const q = k / sides * Math.PI * 2; v.copy(side).multiplyScalar(Math.cos(q)).addScaledVector(up, Math.sin(q)); const p = this.point(at[0] + v.x * r, at[1] + v.y * r, at[2] + v.z * r, v.x, v.y, v.z, 0.5, 0.5, run, k / sides * r * 6.3, style); if (!k) first = p; }
      if (before >= 0) for (let k = 0; k < sides; k++) this.index.push(before + k, before + k + 1, first + k + 1, before + k, first + k + 1, first + k); before = first;
    }
    return this;
  }
  done(): BufferGeometry {
    const g = new BufferGeometry(), set = (name: string, data: number[], size: number) => g.setAttribute(name, new BufferAttribute(new Float32Array(data), size));
    set("position", this.p, 3); set("normal", this.n, 3); set("uv", this.uv, 2); set("aMeter", this.m, 2); set("aTint", this.t, 4); set("aKind", this.k, 2); g.setIndex(this.index); g.computeBoundingSphere(); return g;
  }
}

/** A rectangle with round corners, seen from above, against the clock. */
export function rounded(w: number, d: number, r: number, steps = 4): P2[] {
  const out: P2[] = []; for (const [cx, cz, from] of [[w / 2 - r, d / 2 - r, 0], [-w / 2 + r, d / 2 - r, 1], [-w / 2 + r, -d / 2 + r, 2], [w / 2 - r, -d / 2 + r, 3]] as const) for (let i = 0; i <= steps; i++) { const a = (from + i / steps) * Math.PI / 2; out.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } return out.reverse();
}
export const box = (x: number, y: number, w: number, h: number): P2[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
/** An edge that was torn, not cut: from one point to the other in small uneven steps. */
export function torn(a: P2, b: P2, n: number, deep: number, seed: number): P2[] {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), out: P2[] = []; for (let i = 0; i < n; i++) { const k = i / n, o = (Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453 % 1) * deep; out.push([a[0] + dx * k - dy / l * o, a[1] + dy * k + dx / l * o]); } return out;
}
