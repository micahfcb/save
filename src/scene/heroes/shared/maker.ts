/**
 * Bodies that are written in code instead of loaded: chalk and folded paper need no picture, only forms. Gives the same `Model` as cast/pack.ts, so the cast poses them like all others.
 * Slots, groups and bones have the names of cast/rig.ts. Figures look along +z, feet at y 0, their left is +x.
 */
import { BufferAttribute, BufferGeometry, DataTexture } from "three";
import type { Bone, Model } from "../../cast/pack.ts";
import { PART, SLOTS, type Slot } from "../../cast/rig.ts";

export type P3 = readonly [number, number, number];
export type How = { slot: Slot; bone: string; /** Second bone, and how much of it, by the point. */ to?: string; weight?: (p: P3) => number; group?: keyof typeof PART; gloss?: number; /** A number for the shader, 0 to 255. */ kind?: number };
export const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a: P3) => Math.hypot(a[0], a[1], a[2]);

export class Maker {
  private pos: number[] = []; private nor: number[] = []; private uv: number[] = []; private part: number[] = []; private skin: number[] = []; private far: number[] = []; private index: number[] = [];
  readonly bones: Bone[]; constructor(bones: Bone[]) { this.bones = bones; }
  private id(name: string): number { const i = this.bones.findIndex((b) => b.name === name); if (i < 0) throw new Error(`no bone ${name}`); return i; }
  private put(p: P3, n: P3, u: number, v: number, h: How, far: P3): number {
    const w = h.to ? Math.round(255 * Math.min(1, Math.max(0, h.weight?.(p) ?? 0))) : 0, g = 126 / (len(n) || 1); this.pos.push(...p); this.nor.push(n[0] * g, n[1] * g, n[2] * g, 0); this.uv.push(u, v); this.far.push(...far);
    this.part.push(SLOTS.indexOf(h.slot), h.group ? PART[h.group] : 0, h.kind ?? 0, 0); this.skin.push(this.id(h.bone), h.to ? this.id(h.to) : 0, w, Math.round(255 * (h.gloss ?? 0.3))); return this.pos.length / 3 - 1;
  }
  /** A soft form: points and faces, corners at the same place share their light. `out`: turned so that it looks away from this point. */
  soft(points: P3[], faces: number[][], h: How, o: { out?: P3; uv?: (p: P3, i: number) => readonly [number, number]; flip?: boolean } = {}): void {
    let tris = faces.flatMap((f) => (f.length === 4 ? [[f[0], f[1], f[2]], [f[0], f[2], f[3]]] : [f])).filter(([a, b, c]) => len(cross(sub(points[b], points[a]), sub(points[c], points[a]))) > 1e-9); const sums = new Map<string, number[]>(), key = (i: number) => points[i].map((x) => Math.round(x * 5000)).join();
    if (o.out) { let s = 0; for (const [a, b, c] of tris) { const n = cross(sub(points[b], points[a]), sub(points[c], points[a])), m = sub(points[a], o.out); s += n[0] * m[0] + n[1] * m[1] + n[2] * m[2]; } if (s < 0) tris = tris.map(([a, b, c]) => [a, c, b]); } if (o.flip) tris = tris.map(([a, b, c]) => [a, c, b]);
    for (const t of tris) { const n = cross(sub(points[t[1]], points[t[0]]), sub(points[t[2]], points[t[0]])); for (const i of t) { const s = sums.get(key(i)) ?? [0, 0, 0]; s[0] += n[0]; s[1] += n[1]; s[2] += n[2]; sums.set(key(i), s); } }
    const at = points.map((p, i) => { const s = sums.get(key(i)) ?? [0, 1, 0], u = o.uv?.(p, i) ?? [p[0] * 0.4 + p[2] * 0.23, p[1] * 0.4 + p[2] * 0.17]; return this.put(p, [s[0], s[1], s[2]], u[0], u[1], h, [9, 9, 9]); }); for (const t of tris) this.index.push(at[t[0]], at[t[1]], at[t[2]]);
  }
  /** Rows of points that belong together. */
  sheet(rows: P3[][], h: How, o: { out?: P3; round?: boolean; flip?: boolean } = {}): void { const n = rows[0].length, f: number[][] = []; for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < (o.round ? n : n - 1); i++) { const k = (i + 1) % n; f.push([j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i]); } this.soft(rows.flat(), f, h, o); }
  /** An egg, or with `square` above 2 a rounded box. */
  egg(c: P3, r: P3, h: How, around: number, high: number, square = 2, shape?: (p: P3) => P3): void {
    const e = 2 / square, w = (x: number) => Math.sign(x) * Math.abs(x) ** e; this.sheet(Array.from({ length: high + 1 }, (_, j) => { const a = (j / high) * Math.PI - Math.PI / 2; return Array.from({ length: around }, (_, i) => { const b = (i / around) * Math.PI * 2, p: P3 = [c[0] + r[0] * w(Math.cos(a)) * w(Math.sin(b)), c[1] + r[1] * w(Math.sin(a)), c[2] + r[2] * w(Math.cos(a)) * w(Math.cos(b))]; return shape ? shape(p) : p; }); }), h, { out: c, round: true });
  }
  /** A roll along a way. closed: its end meets its start. */
  tube(way: P3[], r: (k: number) => number, h: How, sides: number, closed = false): void {
    const n = way.length, up: P3 = [0.13, 0.21, 0.97]; const rows = way.map((p, i) => { const a = way[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = way[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], t = sub(b, a), x = cross(t, up), lx = len(x), y = cross(x, t), ly = len(y), q = r(i / (n - 1)); return Array.from({ length: sides }, (_, j): P3 => { const g = (j / sides) * Math.PI * 2, c = (Math.cos(g) * q) / lx, s = (Math.sin(g) * q) / ly; return [p[0] + x[0] * c + y[0] * s, p[1] + x[1] * c + y[1] * s, p[2] + x[2] * c + y[2] * s]; }); });
    if (closed) rows.push(rows[0]); const mid = way.reduce<P3>((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n, s[2] + p[2] / n], [0, 0, 0]); void mid; const a = rows[0][0], b = rows[0][1], c = rows[1][0], nn = cross(sub(b, a), sub(c, a)), o = sub(a, way[0]); this.sheet(rows, h, { round: true, flip: nn[0] * o[0] + nn[1] * o[1] + nn[2] * o[2] < 0 });
  }
  /** An eye: a dome whose texture place runs from 0 to 1, there the game draws pupil and lid. */
  eye(c: P3, r: P3, bone: string, yaw: number, around: number): void {
    const s = Math.sin(yaw), k = Math.cos(yaw), rows = [1, 0.8, 0.45].map((q) => Array.from({ length: around }, (_, i): P3 => { const a = (i / around) * Math.PI * 2; return [Math.cos(a) * q, Math.sin(a) * q, Math.sqrt(1 - q * q * 0.98)]; })), flat = [...rows.flat(), [0, 0, 1] as P3], n = around, f: number[][] = [];
    for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) f.push([j * n + i, j * n + ((i + 1) % n), (j + 1) * n + ((i + 1) % n), (j + 1) * n + i]); for (let i = 0; i < n; i++) f.push([2 * n + i, 2 * n + ((i + 1) % n), 3 * n]);
    this.soft(flat.map(([x, y, z]): P3 => { const X = x * r[0], Z = z * r[2]; return [c[0] + X * k + Z * s, c[1] + y * r[1], c[2] - X * s + Z * k]; }), f, { slot: "eye", bone, gloss: 1 }, { out: [c[0] - s, c[1], c[2] - k], uv: (_, i) => [flat[i][0] * 0.5 + 0.5, flat[i][1] * 0.5 + 0.5] });
  }
  /** One flat facet of folded paper. lines: is there a fold or an edge from a to b, from b to c, from c to a? */
  facet(a: P3, b: P3, c: P3, h: How, lines: readonly [boolean, boolean, boolean] = [true, true, true], out?: P3): void {
    let q: P3[] = [a, b, c], l: readonly boolean[] = lines, n = cross(sub(b, a), sub(c, a)); if (out) { const m = sub([(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3], out); if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) { q = [a, c, b]; l = [lines[2], lines[1], lines[0]]; n = [-n[0], -n[1], -n[2]]; } }
    // How far each corner is from the edge on its other side. In between it becomes the distance to all three edges, in metres.
    const area = len(n), tall = (i: number) => area / Math.max(1e-6, len(sub(q[(i + 2) % 3], q[(i + 1) % 3]))); if (area < 1e-9) return; const at = q.map((p, i) => this.put(p, n, p[0] * 0.4 + p[2] * 0.23, p[1] * 0.4 + p[2] * 0.17, h, [0, 1, 2].map((j) => (l[(j + 1) % 3] ? (i === j ? tall(j) : 0) : 9)) as unknown as P3)); this.index.push(at[0], at[1], at[2]);
  }
  quad(a: P3, b: P3, c: P3, d: P3, h: How, out?: P3, lines: readonly [boolean, boolean, boolean, boolean] = [true, true, true, true], mid = false): void { this.facet(a, b, c, h, [lines[0], lines[1], mid], out); this.facet(a, c, d, h, [mid, lines[2], lines[3]], out); }
  /** The team's star with a ridge on each ray. on: lays a place of the plane, and a height above it, on the body. */
  star(r: number, h: How, on: (x: number, y: number, up: number) => P3, up = 0.02): void {
    const p: P3[] = [], f: number[][] = []; for (const [q, z] of [[1, 0], [0.93, 0.6]]) for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, d = (i % 2 ? 0.5 : 1) * r * q; p.push(on(Math.sin(a) * d, Math.cos(a) * d, z * up)); } p.push(on(0, 0, up * 1.3)); for (let i = 0; i < 10; i++) { const j = (i + 1) % 10; f.push([i, j, 10 + j, 10 + i], [10 + i, 10 + j, 20]); } this.soft(p, f, h, { out: on(0, 0, -0.5) });
  }
  /** The crack after the first hit: a pale zigzag with a dark edge. way: places on the plane, from the top down. */
  crack(way: readonly (readonly [number, number])[], bone: string, on: (x: number, y: number, up: number) => P3, w = 0.032, edge = 0.02): void {
    const last = way.length - 1; for (const [more, up, slot] of [[edge, 0.008, "mouth"], [0, 0.013, "hair"]] as const) { const l: P3[] = [], r: P3[] = []; way.forEach(([x, y], i) => { const k = (i && i < last ? w * [1, 0.62, 0.85][i % 3] : 0) + more * (i && i < last ? 1 : 0.2), Y = y + (i === 0 ? more * 1.6 : i === last ? -more * 1.6 : 0); l.push(on(x - k, Y, up)); r.push(on(x + k, Y, up)); }); this.sheet([l, r], { slot, bone, group: "crack" }, { out: on(way[1][0], way[1][1], -0.5) }); }
  }
  /** done: the shape for the graphics card. */
  fire(): BufferGeometry {
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(this.pos), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(this.uv), 2)); g.setAttribute("normal", new BufferAttribute(new Int8Array(this.nor.map(Math.round)), 4, true)); g.setAttribute("aPart", new BufferAttribute(new Uint8Array(this.part), 4)); g.setAttribute("aBones", new BufferAttribute(new Uint8Array(this.skin), 4)); if (this.far.some((x) => x !== 9)) g.setAttribute("aFar", new BufferAttribute(new Float32Array(this.far), 3)); g.setIndex(new BufferAttribute(new Uint16Array(this.index), 1)); return g;
  }
}
/** The bones that all share, by the names of the pals. arm: x, y, length of the upper and of the lower half. leg: x, y. cape: y, z, length. */
export function skeleton(o: { belly: number; head: P3; arm: readonly [number, number, number, number]; leg: readonly [number, number]; cape: readonly [number, number, number]; /** Height of the ankles. */ foot?: number; more?: readonly (readonly [string, P3, string])[] }): Bone[] {
  const out: Bone[] = [], add = (name: string, pos: P3, over?: string) => out.push({ name, pos: [...pos], parent: over ? out.findIndex((b) => b.name === over) : -1 }), [ax, ay, up, down] = o.arm; add("body", [0, o.belly, 0]); add("head", o.head, "body");
  for (const [s, n] of [[1, "L"], [-1, "R"]] as const) { add(`arm${n}`, [s * ax, ay, 0], "body"); add(`fore${n}`, [s * (ax + 0.012), ay - up, 0], `arm${n}`); add(`hand${n}`, [s * (ax + 0.018), ay - up - down, 0], `fore${n}`); add(`leg${n}`, [s * o.leg[0], o.leg[1], 0], "body"); add(`foot${n}`, [s * o.leg[0], o.foot ?? 0.055, 0], `leg${n}`); }
  add("cape1", [0, o.cape[0], o.cape[1]], "body"); add("cape2", [0, o.cape[0] - o.cape[2] * 0.45, o.cape[1] - 0.03], "cape1"); for (const [n, p, over] of o.more ?? []) add(n, p, over); return out;
}
let plain: DataTexture | undefined, grain: DataTexture | undefined;
/** No relief, no shade in the corners. */
export const noRelief = () => { if (!plain) { plain = new DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); plain.needsUpdate = true; } return plain; };
/** The fingers' grain of the clay is not for chalk and paper. */
export const noGrain = () => { if (!grain) { grain = new DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); grain.needsUpdate = true; } return grain; };
export const model = (name: string, bones: Bone[], build: (m: Maker, fine: boolean) => void): Model => { const one = (fine: boolean) => { const m = new Maker(bones); build(m, fine); return m.fire(); }; return { name, bones, near: one(true), far: one(false) }; };
