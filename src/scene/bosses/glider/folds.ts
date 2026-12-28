/**
 * Real folding. A sheet of paper, 4.4 m wide and 5.6 m long, and three ways to fold a plane out of it. Each fold is a straight line on the sheet as it lies there at that moment, and all that lies on one side of it turns around this line.
 * The sheet is cut along every line, so a fold is always sharp. A corner of the mesh remembers up to four folds that it takes part in, in their order, and the shader turns it around one after the other (sheet.ts).
 * x is to his left, z toward his nose. Every fold is there twice, on the left and mirrored on the right, with the same number.
 */
import { BufferAttribute, BufferGeometry } from "three";

export const HALF = { x: 2.2, z: 2.8 };
type P = readonly [number, number];
/** `at` and `to`: two points of the line on the left side (x > 0). What lies on the side of `take` turns. `both`: the line goes straight across the sheet. `up`: how far it turns at the end, radians. `step`: 0 to 3, when. */
type Fold = { at: P; to: P; take: P; both?: true; up: number; step: number };
/** How the finished plane is held together: half the depth of the keel at the nose and at the tail. */
export type Form = { folds: Fold[]; keel: [number, number]; /** Where he sits, and how low his nose hangs. */ seat: number };
const OVER = 3.02;
export const FORMS: Form[] = [
  // 1: a glider, broad and slow. Its front edge is folded over twice, then the corners, and the tips stand up.
  { folds: [{ at: [0, 2.05], to: [2.2, 2.05], take: [0, 2.8], both: true, up: OVER, step: 0 }, { at: [0.62, 2.05], to: [2.2, 0.55], take: [2.2, 2.05], up: OVER, step: 1 }, { at: [1.86, 0], to: [1.86, 1], take: [2.2, 0], up: 1.25, step: 3 }], keel: [0.30, 0.50], seat: 0.55 },
  // 2: a stunt plane. Both corners to the middle, then the point back, and small tips.
  { folds: [{ at: [0, 2.8], to: [2.2, 0.6], take: [2.2, 2.8], up: OVER, step: 0 }, { at: [0, 2.06], to: [2.2, 2.06], take: [0, 2.8], both: true, up: OVER, step: 1 }, { at: [1.80, 0], to: [1.80, 1], take: [2.2, 0], up: 1.35, step: 3 }], keel: [0.26, 0.56], seat: 0.35 },
  // 3: a dart. Both corners to the middle, and the new edges to the middle once more.
  { folds: [{ at: [0, 2.8], to: [2.2, 0.6], take: [2.2, 2.8], up: OVER, step: 0 }, { at: [0, 2.8], to: [2.32, -2.8], take: [2.2, 0.6], up: OVER, step: 1 }], keel: [0.12, 0.62], seat: -0.25 },
];
type Line = { x: number; z: number; dx: number; dz: number; up: number; step: number; side: number };
/** All lines of a form, each with its mirror. The turn around (dx, dz) lifts what lies on its left. */
export function linesOf(form: Form): Line[] {
  const out: Line[] = []; for (const f of form.folds) for (const s of f.both ? [1] : [1, -1]) {
    const ax = f.at[0] * s, bx = f.to[0] * s, l = Math.hypot(bx - ax, f.to[1] - f.at[1]); let dx = (bx - ax) / l, dz = (f.to[1] - f.at[1]) / l; const side = dx * (f.take[1] - f.at[1]) - dz * (f.take[0] * s - ax); if (side < 0) { dx = -dx; dz = -dz; }
    out.push({ x: ax, z: f.at[1], dx, dz, up: f.up, step: f.step, side: s });
  }
  return out;
}
type Corner = { /** Place on the sheet, for good. */ u: P; /** Place now, as it lies flat after the folds so far. */ p: P };
type Piece = { c: Corner[]; folds: number[]; flips: number };
const mix = (a: Corner, b: Corner, k: number): Corner => ({ u: [a.u[0] + (b.u[0] - a.u[0]) * k, a.u[1] + (b.u[1] - a.u[1]) * k], p: [a.p[0] + (b.p[0] - a.p[0]) * k, a.p[1] + (b.p[1] - a.p[1]) * k] });

/** attributes: position = place on the sheet (x, z) and how many layers lie below it. aFold: the numbers of its folds, -1 for none. */
export function buildSheet(form: Form, nx: number, nz: number): BufferGeometry {
  let all: Piece[] = [];
  // The middle line is always a border of cells, so nx is even.
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const at = (a: number, b: number): Corner => { const u: P = [(a / nx - 0.5) * 2 * HALF.x, (b / nz - 0.5) * 2 * HALF.z]; return { u, p: u }; }; all.push({ c: [at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k)], folds: [], flips: 0 }); }
  linesOf(form).forEach((l, n) => {
    const next: Piece[] = [];
    for (const q of all) {
      const d = q.c.map((c) => l.dx * (c.p[1] - l.z) - l.dz * (c.p[0] - l.x)), a: Corner[] = [], b: Corner[] = [];
      q.c.forEach((c, i) => { const j = (i + 1) % q.c.length, e = d[i], f = d[j]; if (e >= -1e-6) a.push(c); if (e <= 1e-6) b.push(c); if ((e > 1e-6 && f < -1e-6) || (e < -1e-6 && f > 1e-6)) { const m = mix(c, q.c[j], e / (e - f)); a.push(m); b.push(m); } });
      if (b.length > 2 && d.some((v) => v < -1e-6)) next.push({ ...q, c: b });
      // What turns over lies mirrored on the other side of the line.
      if (a.length > 2 && d.some((v) => v > 1e-6)) next.push({ c: a.map((c) => { const e = l.dx * (c.p[1] - l.z) - l.dz * (c.p[0] - l.x); return l.up < 2 ? c : { u: c.u, p: [c.p[0] + 2 * e * l.dz, c.p[1] - 2 * e * l.dx] as P }; }), folds: [...q.folds, n], flips: q.flips + (l.up < 2 ? 0 : 1) });
    }
    all = next;
  });
  // The strip that becomes the keel is cut out of the wings as well.
  const cut: Piece[] = []; for (const q of all) { let rest = q; for (const s of [1, -1]) { const d = rest.c.map((c) => c.p[0] * s - keelAt(form, c.p[1])), a: Corner[] = [], b: Corner[] = []; if (d.every((v) => v <= 1e-6) || d.every((v) => v >= -1e-6)) continue; rest.c.forEach((c, i) => { const j = (i + 1) % rest.c.length, e = d[i], f = d[j]; if (e >= -1e-6) a.push(c); if (e <= 1e-6) b.push(c); if ((e > 1e-6 && f < -1e-6) || (e < -1e-6 && f > 1e-6)) { const m = mix(c, rest.c[j], e / (e - f)); a.push(m); b.push(m); } }); if (a.length > 2) cut.push({ ...rest, c: a }); rest = { ...rest, c: b }; } if (rest.c.length > 2) cut.push(rest); }
  const p: number[] = [], f: number[] = [], index: number[] = [];
  for (const q of cut) { const first = p.length / 3; for (const c of q.c) { p.push(c.u[0], c.u[1], q.flips); for (let i = 0; i < 4; i++) f.push(q.folds[i] ?? -1); } for (let i = 2; i < q.c.length; i++) index.push(first, first + i - 1, first + i); }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("aFold", new BufferAttribute(new Float32Array(f), 4)); g.setIndex(index); return g;
}
/** Half the keel at a place on the plane. */
export const keelAt = (form: Form, z: number) => { const k = (HALF.z - z) / (2 * HALF.z); return form.keel[0] + (form.keel[1] - form.keel[0]) * k; };
/** The first creases that each form leaves on the sheet: they stay to be seen. In the shader: point and direction. */
export const MOST_LINES = Math.max(...FORMS.map((f) => linesOf(f).length));
