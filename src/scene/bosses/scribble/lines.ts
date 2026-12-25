/**
 * The Scribble as geometry: crayon lines in space. A line is a flat band that the shader turns toward the eye, so it looks drawn from every side.
 * Eyes, mouth and crayon are small solid pieces in the same mesh. Everything is worked out while the level loads, nothing is downloaded.
 */
import { BufferAttribute, BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";

/** What a piece hangs on. */
export const BONE = { body: 0, handL: 1, handR: 2, footL: 3, footR: 4, browL: 5, browR: 6, crayon: 7, box: 8, top: 9, stump: 10 } as const, BONES = 11, /** From this bone on, places are in the world and not in his own space. */ FREE = 9;
/** Limbs are drawn from joint to joint along a curve with four points: arm left, arm right, leg left, leg right. */
export const LIMBS = 4;
/** Kinds of surface. */
export const KIND = { line: 0, eye: 1, mouth: 2, crayon: 3, limb: 4, box: 5, /** Only the hero: cape, star, mask, crack, and the loop of his power. */ cape: 6, star: 7, mask: 8, crack: 9, loop: 10 } as const;
/** How the wax of a line is colored. */
export const TONE = { deep: 0, violet: 1, light: 2, ink: 3, blush: 4, bind: 5, belt: 6 } as const;
/** Middle and half sizes of the tangle. */
export const HEART: V3 = [0, 2.02, 0], HALF: V3 = [1.16, 1.14, 0.98];
/** The crayon is held in its middle. */
export const CRAYON = { half: 1.78, r: 0.2 };

const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** A place on the tangle: right and up as angles, and how far out. */
export const onBody = (right: number, up: number, out = 1): V3 => [HEART[0] + Math.sin(right) * Math.cos(up) * HALF[0] * out, HEART[1] + Math.sin(up) * HALF[1] * out, HEART[2] + Math.cos(right) * Math.cos(up) * HALF[2] * out];

type Info = { bone?: number; kind?: number; tone?: number; limb?: number; /** When it is drawn as he enters: from, to. 0 is first. For the loops that bind him: how far he is tangled. */ when?: readonly [number, number] };
export class Lines {
  private pos: number[] = []; private dir: number[] = []; private info: number[] = []; private how: number[] = []; private index: number[] = [];
  constructor(readonly fine: boolean) {}
  private point(p: V3, d: V3, info: readonly number[], how: readonly number[]): number { this.pos.push(...p); this.dir.push(...d); this.info.push(...info); this.how.push(...how); return this.pos.length / 3 - 1; }
  /** One line. `wide`: half its width, or one for each point. */
  line(points: readonly V3[], wide: number, o: Info = {}): this {
    const long = [0]; for (let i = 1; i < points.length; i++) long.push(long[i - 1] + Math.hypot(...add(points[i], points[i - 1], -1))); const all = long.at(-1)!, shift = (this.pos.length * 0.37) % 7;
    points.forEach((p, i) => { const d = unit(add(points[Math.min(points.length - 1, i + 1)], points[Math.max(0, i - 1)], -1)); for (const side of [-1, 1]) { const n = this.point(p, d, [side * wide, long[i] + shift, Math.min(long[i], all - long[i]), 0], [o.bone ?? 0, o.kind ?? KIND.line, o.tone ?? TONE.violet, o.when ? o.when[0] + (o.when[1] - o.when[0]) * long[i] / all : o.limb ?? 0]); if (i && side > 0) this.index.push(n - 3, n - 2, n - 1, n - 1, n - 2, n); } }); return this;
  }
  /** A soft curve through points. `cut`: pieces between two of them. */
  static smooth(points: readonly V3[], cut: number, closed = false): V3[] {
    const out: V3[] = [], n = points.length, at = (i: number) => closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < cut; k++) { const t = k / cut, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; out.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)) as V3); }
    out.push(at(closed ? 0 : n - 1)); return out;
  }
  /** An arm or a leg: the shader lays it along its curve. */
  limb(which: number, wide: number, tone: number, off: number): this { const n = this.fine ? 16 : 10; return this.line(Array.from({ length: n + 1 }, (_, i): V3 => [i / n, off, 0]), wide, { kind: KIND.limb, limb: which, tone }); }
  /** A round, slightly domed eye that looks along `n`. */
  eye(c: V3, n: V3, r: number, which: number): this {
    const right = unit(cross([0, 1, 0], n)), up = cross(n, right), round = this.fine ? 28 : 18, rings = [0.55, 1], how = [BONE.body, KIND.eye, which, 0], mid = this.point(add(c, n, r * 0.24), n, [0, 0, 0, 0], how); let last = -1;
    rings.forEach((k, j) => { const start = this.pos.length / 3; for (let i = 0; i <= round; i++) { const a = i / round * Math.PI * 2, u = Math.cos(a) * k * 1.06, v = Math.sin(a) * k * 1.06; this.point(add(add(add(c, right, u * r), up, v * r), n, r * 0.24 * (1 - k * k)), unit(add(add(n, right, u * 0.5), up, v * 0.5)), [u, v, 0, 0], how); if (i) { const b = start + i; if (j) this.index.push(last + i - 1, b - 1, last + i, last + i, b - 1, b); else this.index.push(mid, b - 1, b); } } last = start; }); return this;
  }
  /** The patch on which the mouth is drawn. It lies around the tangle. */
  mouth(up: number, wide: number, high: number, out: number): this {
    const nx = this.fine ? 14 : 9, ny = 5, start = this.pos.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx * 2 - 1, v = j / ny * 2 - 1, p = onBody(u * wide, up + v * high, out), n = unit([(p[0] - HEART[0]) / HALF[0], (p[1] - HEART[1]) / HALF[1], (p[2] - HEART[2]) / HALF[2]]); this.point(p, n, [u, v, 0, 0], [BONE.body, KIND.mouth, 0, 0]); if (i && j) { const a = start + j * (nx + 1) + i; this.index.push(a - nx - 2, a - nx - 1, a - 1, a - 1, a - nx - 1, a); } } return this;
  }
  /** A crayon along y, its tip up. part: 0 whole, 1 the half with the tip, 2 the other half, both with a torn end. slot: 1 to 4 for those in the box, only their upper end. */
  crayon(bone: number, part: 0 | 1 | 2 = 0, slot = 0, at: V3 = [0, 0, 0], size = 1): this {
    const { half: h, r } = CRAYON, side = slot ? (this.fine ? 10 : 6) : this.fine ? 18 : part ? 8 : 10, all: [number, number][] = [[-h, 0], [-h, r * 0.80], [-h + 0.04, r * 0.88], [-h + 0.13, r * 0.88], [-h + 0.13, r], [h - 0.62, r], [h - 0.62, r * 0.88], [h - 0.47, r * 0.88], [h - 0.05, r * 0.42], [h - 0.01, r * 0.3], [h, 0]], rows: [number, number][] = slot ? [[0.7, r], ...all.slice(5)] : part === 1 ? [[0.02, 0], [0, r * 0.86], [0, r], ...all.slice(5)] : part === 2 ? [...all.slice(0, 5), [0, r], [0, r * 0.86], [0.02, 0]] : all, start = this.pos.length / 3;
    rows.forEach(([y0, w], j) => { const a = rows[Math.max(0, j - 1)], b = rows[Math.min(rows.length - 1, j + 1)], slope = Math.atan2(a[1] - b[1], b[0] - a[0] || 1e-3), torn = part && Math.abs(y0) < 0.03 && w; for (let i = 0; i <= side; i++) { const t = i / side * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), y = torn ? y0 + 0.09 * (i % side % 2 ? 1 : -1) + 0.07 * Math.sin(t) : y0; this.point([at[0] + c * w * size, at[1] + y * size, at[2] + s * w * size], [c * Math.cos(slope), Math.sin(slope), s * Math.cos(slope)], [i / side, torn && w < r ? 9 : y, 0, 0], [bone, KIND.crayon, slot, 0]); if (i && j) { const k = start + j * (side + 1) + i; this.index.push(k - side - 2, k - 1, k - side - 1, k - side - 1, k - 1, k); } } }); return this;
  }
  /** The box with four places. Six faces, a bit wider at the top. info: place on the face from -1 to 1, which face (0 front, 1 back, 2 sides, 3 top, 4 bottom). */
  box(w: number, h: number, d: number): this {
    const face = (p: readonly V3[], n: V3, id: number) => { const uv = [[-1, -1], [1, -1], [1, 1], [-1, 1]], a = p.map((x, i) => this.point(x, n, [uv[i][0], uv[i][1], id, 0], [BONE.box, KIND.box, 0, 0])); this.index.push(a[0], a[1], a[2], a[0], a[2], a[3]); }, x = w / 2, z = d / 2, W = x * 1.05, Z = z * 1.08;
    face([[-x, 0, z], [x, 0, z], [W, h, Z], [-W, h, Z]], [0, 0, 1], 0); face([[x, 0, -z], [-x, 0, -z], [-W, h, -Z], [W, h, -Z]], [0, 0, -1], 1); face([[x, 0, z], [x, 0, -z], [W, h, -Z], [W, h, Z]], [1, 0, 0], 2); face([[-x, 0, -z], [-x, 0, z], [-W, h, Z], [-W, h, -Z]], [-1, 0, 0], 2); face([[-W, h * 0.94, Z], [W, h * 0.94, Z], [W, h * 0.94, -Z], [-W, h * 0.94, -Z]], [0, 1, 0], 3); face([[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z]], [0, -1, 0], 4); return this;
  }
  /** A grid of points. info: place on it, 0 to 1. */
  sheet(nx: number, ny: number, f: (u: number, v: number) => V3, bone: number, kind: number, tone = 0): this { const start = this.pos.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, p = f(u, v), n = unit(cross(add(f(Math.min(1, u + 0.02), v), f(Math.max(0, u - 0.02), v), -1), add(f(u, Math.min(1, v + 0.02)), f(u, Math.max(0, v - 0.02)), -1))); this.point(p, n, [u, v, 0, 0], [bone, kind, tone, 0]); if (i && j) { const a = start + j * (nx + 1) + i; this.index.push(a - nx - 2, a - nx - 1, a, a - nx - 2, a, a - 1); } } return this; }
  /** The star of the team with a raised middle. on: lays a place of the plane, and a height above it, on him. */
  star(r: number, on: (x: number, y: number, up: number) => V3, bone: number): this { const n = unit(add(on(0, 0, 1), on(0, 0, 0), -1)), how = [bone, KIND.star, 0, 0], mid = this.point(on(0, 0, r * 0.28), n, [0, 0, 0, 0], how), p = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2, d = (i % 2 ? 0.5 : 1) * r; return this.point(on(Math.sin(a) * d, Math.cos(a) * d, 0.02), unit(add(n, unit(add(on(Math.sin(a), Math.cos(a), 0), on(0, 0, 0), -1)), 0.8)), [1, i, 0, 0], how); }); p.forEach((k, i) => this.index.push(mid, k, p[(i + 1) % 10])); return this; }
  /** The crack: a pale zigzag with a dark edge. way: from the top down. */
  crack(way: readonly (readonly [number, number])[], on: (x: number, y: number, up: number) => V3, wide: number, edge: number): this { const last = way.length - 1; for (const [more, up, dark] of [[edge, 0, 1], [0, 0.03, 0]]) { const base = this.pos.length / 3; way.forEach(([x, y], i) => { const inside = i > 0 && i < last, k = (inside ? wide * [1, 0.62, 0.85][i % 3] : 0) + more * (inside ? 1 : 0.2), Y = y + (i === 0 ? more * 1.6 : i === last ? -more * 1.6 : 0); for (const s of [-1, 1]) this.point(on(x + s * k, Y, up), [0, 0, -1], [s, dark, 0, 0], [BONE.body, KIND.crack, 0, 0]); if (i) this.index.push(base + i * 2 - 2, base + i * 2 - 1, base + i * 2, base + i * 2, base + i * 2 - 1, base + i * 2 + 1); }); } return this; }
  /** The line that he draws around the crooks. position: how far along it, and which side. The shader lays it out. */
  loop(n: number): this { const base = this.pos.length / 3; for (let i = 0; i <= n; i++) { for (const s of [-1, 1]) this.point([i / n, 0, 0], [1, 0, 0], [s, 0, 9, 0], [0, KIND.loop, 0, 0]); if (i) { const k = base + i * 2; this.index.push(k - 2, k - 1, k, k, k - 1, k + 1); } } return this; }
  build(): BufferGeometry { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(this.pos), 3)); g.setAttribute("aDir", new BufferAttribute(new Float32Array(this.dir), 3)); g.setAttribute("aInfo", new BufferAttribute(new Float32Array(this.info), 4)); g.setAttribute("aHow", new BufferAttribute(new Float32Array(this.how), 4)); g.setIndex(this.index); return g; }
}

/** Loops of many sizes that wander over the tangle without lifting the crayon. */
function wander(seed: number, loops: number, big: readonly [number, number], out: readonly [number, number], fine: boolean, keep = 0, heart = HEART, half = HALF): V3[] {
  const points: V3[] = [], cut = keep < 0 ? (fine ? 14 : 9) : fine ? 24 : 15, all = Math.round(loops * cut), wave = (t: number, k: number) => 0.5 + 0.5 * Math.sin(t * (1.13 + k * 0.71) + seed * (2.3 + k)) * Math.cos(t * (0.47 + k * 0.29) + seed * k);
  for (let i = 0; i <= all; i++) {
    const t = i / cut, a = t * Math.PI * 2, y = 0.94 * Math.sin(t * 2.399 * 0.5 + seed), turn = t * 2.399 * 0.62 + seed * 1.7, c: V3 = [Math.sin(turn) * Math.sqrt(1 - y * y), y, Math.cos(turn) * Math.sqrt(1 - y * y)], e = unit(cross(Math.abs(c[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], c)), f = cross(c, e), r = big[0] + (big[1] - big[0]) * wave(t, 1), cr = Math.cos(r), sr = Math.sin(r);
    const d = unit([0, 1, 2].map((j) => c[j] * cr + (e[j] * Math.cos(a) * 1.15 + f[j] * Math.sin(a) * 0.85) * sr) as V3); let o = out[0] + (out[1] - out[0]) * wave(t, 2);
    // Before the face he is tidy, so that no line runs over eyes and mouth.
    if (keep > 0) { const face = Math.max(0, d[2] - 0.35) / 0.65; o = Math.min(o, 1.12 - keep * Math.min(1, face * 2)); }
    points.push([heart[0] + d[0] * half[0] * o, heart[1] + d[1] * half[1] * o, heart[2] + d[2] * half[2] * o]);
  } return points;
}
/** A flat coil, for hands and shoes. */
const coil = (c: V3, rx: number, ry: number, rz: number, turns: number, cut: number, from = 0.25, phase = 0): V3[] => Array.from({ length: Math.round(turns * cut) + 1 }, (_, i) => { const t = i / cut, a = t * Math.PI * 2 + phase, k = from + (1 - from) * Math.min(1, t / Math.max(1, turns - 1)); return [c[0] + Math.cos(a) * rx * k, c[1] + Math.sin(a + 0.4) * ry * k, c[2] + Math.sin(a) * rz * k]; });

/** The box on his belt: wide, high, deep. */
export const BOX = { w: 0.98, h: 0.62, d: 0.32 };
/** The way of the crayon while he draws himself. */
export const birth = (k: number): V3 => { const p = wander(4.1, 13, [0.5, 1.25], [0.86, 1.06], false, 0.12); return p[Math.round(Math.max(0, Math.min(1, k)) * (p.length - 1))]; };
/** Where eyes and arms begin. His left side is +x. */
export const EYES = [{ right: 0.40, up: 0.36, r: 0.45 }, { right: -0.40, up: 0.42, r: 0.52 }] as const;
export const SHOULDER: readonly V3[] = [onBody(1.45, -0.05, 0.9), onBody(-1.45, -0.05, 0.9)], HIP: readonly V3[] = [[0.42, 1.02, 0], [-0.42, 1.02, 0]];

/** Behind him: right and up in meters from the middle of his back. */
const onBack = (x: number, y: number, up: number): V3 => onBody(Math.PI - x / HALF[0], Math.asin(Math.max(-0.98, Math.min(0.98, y / HALF[1]))), 1.14 + up);
/** hero: with cape, stars, mask, crack and the loop of his power, but without box, broken crayons and the loops that bind him. */
export function drawScribble(fine: boolean, hero = false): BufferGeometry {
  const s = new Lines(fine), cut = fine ? 14 : 9, soft = (p: readonly V3[], n = fine ? 5 : 3) => Lines.smooth(p, n);
  // Three layers: dark and quiet inside, the violet tangle, and a few light loops that jump out of it.
  s.line(wander(1.3, hero ? 6 : 9, [0.7, 1.25], [0.66, 0.82], fine), 0.13, { tone: TONE.deep, when: [0, 0.35] });
  s.line(wander(4.1, hero && !fine ? 11 : 13, [0.5, 1.25], [0.86, 1.06], fine, 0.12), 0.098, { tone: TONE.violet, when: [0, 0.6] });
  s.line(wander(7.7, hero && !fine ? 4 : 6, [0.35, 0.9], [0.98, 1.2], fine, 0.12), 0.075, { tone: TONE.light, when: [0.35, 0.62] });
  // Loops that got away, and the loose end of the line, which drags behind him.
  s.line(soft([onBody(1.2, 0.5, 0.9), onBody(1.45, 0.75, 1.28), onBody(1.75, 0.45, 1.42), onBody(1.6, 0.12, 1.2), onBody(1.25, 0.28, 1.04), onBody(1.5, -0.45, 1.1), onBody(1.25, -0.8, 1.22), onBody(0.8, -0.95, 1.14), onBody(0.5, -0.8, 0.98)]), 0.08, { tone: TONE.violet, when: [0.55, 0.66] });
  s.line(soft([onBody(-1.1, 0.3, 0.95), onBody(-1.5, 0.62, 1.3), onBody(-1.9, 0.4, 1.36), onBody(-1.7, 0.08, 1.18), onBody(-1.3, -0.5, 1.06), onBody(-1.5, -0.85, 1.25), onBody(-1.0, -1.05, 1.2), onBody(-0.6, -0.9, 1.0)]), 0.075, { tone: TONE.light, when: [0.55, 0.66] });
  if (!hero) s.line(soft([onBody(2.7, -0.3, 0.95), onBody(3.1, -0.6, 1.2), [-0.3, 0.7, -1.35], [0.25, 0.35, -1.55], [0.05, 0.75, -1.75], [-0.35, 0.4, -1.9], [-0.1, 0.09, -2.25]]), 0.08, { tone: TONE.violet, when: [0.92, 0.97] });
  // Hair: sharp strokes to and fro, higher in the middle, and a proud curl that falls forward.
  const top = (x: number, y: number, z: number): V3 => [x, HEART[1] + HALF[1] * 0.86 + y, z];
  s.line(soft([top(-0.72, -0.22, 0), top(-1.02, 0.42, 0.05), top(-0.42, 0.02, 0.05), top(-0.52, 0.84, 0), top(-0.08, 0.1, 0), top(0.12, 1.12, -0.05), top(0.26, 0.08, 0), top(0.7, 0.72, 0), top(0.5, -0.04, 0.05), top(1.08, 0.3, 0.05), top(0.74, -0.24, 0)], fine ? 4 : 2), 0.095, { tone: TONE.violet, when: [0.66, 0.78] });
  s.line(soft([top(-0.3, -0.1, -0.12), top(-0.3, 0.62, -0.15), top(0.02, 0.05, -0.12), top(0.4, 0.82, -0.18), top(0.42, 0, -0.12)], fine ? 4 : 2), 0.085, { tone: TONE.light, when: [0.7, 0.8] });
  s.line(soft([top(0.02, -0.12, 0.25), top(-0.16, 0.42, 0.5), top(0.12, 0.66, 0.72), top(0.38, 0.4, 0.8), top(0.22, 0.18, 0.84), top(0.06, 0.34, 0.86), top(0.18, 0.46, 0.86)]), 0.08, { tone: TONE.light, when: [0.8, 0.86] });
  for (const [i, eye] of EYES.entries()) { const p = onBody(eye.right, eye.up, 1.02), n = unit([Math.sin(eye.right) * 0.55, 0.10, 1]); s.eye(p, n, eye.r, i); }
  // A light line that runs over his forehead and under his chin, and cheeks that are scribbled pink.
  s.line(soft([onBody(-1.25, 0.1, 1.06), onBody(-0.95, 0.62, 1.08), onBody(-0.45, 0.98, 1.08), onBody(0.1, 0.72, 1.08), onBody(0.62, 0.95, 1.1), onBody(1.05, 0.5, 1.1), onBody(1.2, -0.1, 1.08), onBody(1.0, -0.66, 1.08), onBody(0.45, -1.02, 1.08), onBody(-0.2, -1.12, 1.1), onBody(-0.75, -0.8, 1.08), onBody(-1.1, -0.35, 1.08)]), 0.07, { tone: TONE.light, when: [0.6, 0.7] });
  for (const side of [1, -1]) s.line(soft([[0.98, -0.02], [0.74, -0.16], [1.06, -0.10], [0.78, -0.27], [1.1, -0.2], [0.84, -0.37], [1.06, -0.33]].map(([a, u]) => onBody(a * side, u, 1.10)), fine ? 3 : 2), 0.05, { tone: TONE.blush, when: [0.95, 0.99] });
  s.mouth(-0.40, 0.72, 0.42, 1.05);
  // Brows: short and thick. Their middle is where the bone is.
  for (const side of [1, -1]) s.line(soft([[-0.36, -0.05, 0], [-0.1, 0.05, 0.04], [0.14, 0.05, 0.04], [0.38, -0.05, 0]]), 0.105, { bone: side > 0 ? BONE.browL : BONE.browR, tone: TONE.ink, when: [0.94, 0.98] });
  for (let i = 0; i < LIMBS; i++) { s.limb(i, i < 2 ? 0.115 : 0.13, TONE.violet, 0); s.limb(i, 0.06, TONE.deep, i % 2 ? 0.09 : -0.09); }
  // Hands: a coil and three fingers in one line. The fingers of the hand that holds the crayon lie around it.
  for (const side of [1, -1]) { const bone = side > 0 ? BONE.handL : BONE.handR; s.line(wander(2 + side, 4, [0.5, 1.3], [0.85, 1.05], fine, -1, [0, 0, 0], [0.24, 0.23, 0.2]), 0.068, { bone, tone: TONE.violet, when: [0.8, 0.9] }); s.line(soft([[0.1 * side, 0.12, 0.06], [0.16 * side, 0.36, 0.2], [0.02, 0.36, 0.27], [0, 0.12, 0.2], [-0.02, 0.16, 0.3], [-0.12 * side, 0.3, 0.36], [-0.2 * side, 0.08, 0.3], [-0.05 * side, -0.02, 0.24], [-0.16 * side, -0.02, 0.36], [-0.24 * side, -0.16, 0.26], [-0.04, -0.12, 0.16]]), 0.075, { bone, tone: side > 0 ? TONE.light : TONE.violet, when: [0.88, 0.92] }); }
  // Shoes: long coils that lie on the floor.
  for (const side of [1, -1]) { const bone = side > 0 ? BONE.footL : BONE.footR; s.line(wander(3 + side, 5, [0.6, 1.35], [0.85, 1.05], fine, -1, [0.03 * side, 0.25, 0.2], [0.27, 0.2, 0.44]), 0.08, { bone, tone: TONE.violet, when: [0.8, 0.9] }); s.line(coil([0.03 * side, 0.09, 0.2], 0.31, 0.02, 0.5, 1.2, cut, 1, side), 0.055, { bone, tone: TONE.deep, when: [0.88, 0.92] }); }
  if (hero) {
    // The cape: a sheet with folds, from his neck to his ankles. It swings on the bone of the box.
    s.sheet(fine ? 14 : 8, fine ? 8 : 5, (u, v) => { const a = Math.PI + (0.5 - u) * (2.5 - 0.5 * v), r = 1.16 + 0.30 * v + 0.06 * Math.cos(u * Math.PI * 6) * v; return [Math.sin(a) * r * 1.1, 0.10 - 1.72 * v, Math.cos(a) * r + 0.02]; }, BONE.box, KIND.cape);
    const at = 0.50; s.star(0.40, (x, y, up) => { const v = at - y / 1.72; return [-x, 0.10 - 1.72 * v, -(1.22 + 0.30 * v) - 0.05 + x * x * 0.32 - up]; }, BONE.box);
    s.line(Array.from({ length: fine ? 25 : 13 }, (_, i) => onBody(i / (fine ? 24 : 12) * Math.PI * 2 + 1, -0.74, 1.13)), 0.075, { tone: TONE.belt }); s.star(0.20, (x, y, up) => { const p = onBody(x * 0.9, -0.76, 1.2); return [p[0], p[1] + y, p[2] + up]; }, BONE.body);
    s.sheet(fine ? 30 : 16, 2, (u, v) => { const a = u * Math.PI * 2 + Math.PI, front = Math.max(0, Math.cos(a)); return onBody(a, 0.40 + (v - 0.5) * (0.52 + 0.35 * front), 1.12 - 0.02 * front); }, BONE.body, KIND.mask); for (const k of [-1, 1]) s.sheet(1, 1, (u, v) => [k * (0.06 + 0.16 * u + 0.24 * v), HEART[1] + 0.45 - 0.5 * v, -HALF[2] * 1.18 - 0.05 - 0.10 * v], BONE.body, KIND.mask);
    s.crack([[0.10, 0.92], [-0.26, 0.66], [0.24, 0.52], [-0.24, 0.26], [0.20, 0.14], [-0.02, -0.14]], onBack, 0.11, 0.075); return s.loop(fine ? 80 : 44).crayon(BONE.crayon).build();
  }
  // The loops of his own line that bind him. They leave the eyes free.
  const round = (up: number, tilt: number, out: number, from: number): V3[] => Array.from({ length: fine ? 21 : 13 }, (_, i) => { const a = from + i / (fine ? 20 : 12) * Math.PI * 2.1; return onBody(a, up + tilt * Math.cos(a - from * 1.3), out); });
  ([[-0.86, 0.10, 1.2, 0.4], [-0.60, -0.16, 1.24, 2.2], [-0.30, 0.20, 1.27, 3.3], [-0.12, -0.32, 1.25, 1.2], [0.92, 0.12, 1.16, 2.6]] as const).forEach(([u, k, out, a], i) => s.line(round(u, k, out, a), 0.125, { tone: TONE.bind, when: [i * 0.2, i * 0.2 + 0.2] }));
  // The belt and the box with his crayons.
  s.line(Array.from({ length: fine ? 25 : 15 }, (_, i) => onBody(i / (fine ? 24 : 14) * Math.PI * 2 + 1, -0.80, 1.12)), 0.06, { tone: TONE.belt, when: [0.97, 0.99] });
  s.box(BOX.w, BOX.h, BOX.d); for (let i = 0; i < 4; i++) s.crayon(BONE.box, 0, i + 1, [(i - 1.5) * BOX.w * 0.235, BOX.h - 0.40, 0], 0.52);
  return s.crayon(BONE.crayon).crayon(BONE.top, 1).crayon(BONE.stump, 2).build();
}
