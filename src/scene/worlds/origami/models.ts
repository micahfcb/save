/** The things that are folded: tree, hill, paper spring, crane. Each is made at the origin and placed by the matrix of the folder. */
import type { V3 } from "../../../contract.ts";
import { CREASE, CUT, INNER, UNDER, type Folder, type Paper } from "./fold.ts";

const ring = (many: number, k: number, r: number, y: number, turn = 0): V3 => { const a = k / many * Math.PI * 2 + turn; return [Math.sin(a) * r, y, Math.cos(a) * r]; };

/** A tree of pleated cones, each a single sheet, so that the sun shines through it. */
export function tree(on: Folder, high: number, r: number, colors: readonly Paper[], trunk: Paper, pleats = 8, tiers = 4): void {
  const foot = high * 0.16; for (let k = 0; k < 4; k++) on.quad(ring(4, k, r * 0.16, 0), ring(4, k + 1, r * 0.16, 0), ring(4, k + 1, r * 0.11, foot + 0.4), ring(4, k, r * 0.11, foot + 0.4), [CUT, CREASE, INNER, CREASE], trunk);
  for (let t = 0; t < tiers; t++) {
    const k = t / tiers, low = foot + (high - foot) * k * 0.82, tall = (high - foot) * (0.36 + 0.10 * (1 - k)), wide = r * (1 - k * 0.72), top: V3 = [0, low + tall, 0], paper = colors[t % colors.length], turn = t * 0.39;
    for (let i = 0; i < pleats; i++) {
      // Out, in, out: a star seen from above. The inner corners hang a little higher.
      const p = ring(pleats, i, wide, low, turn), q = ring(pleats, i + 0.5, wide * 0.66, low + tall * 0.13, turn), s = ring(pleats, i + 1, wide, low, turn), dark: V3 = [1, 1, t < tiers - 1 ? 0.55 : 1];
      on.tri(p, q, top, [CUT, CREASE, CREASE], paper, undefined, dark).tri(q, s, top, [CUT, CREASE, CREASE], paper, undefined, dark);
    }
  }
}
/** A low hill with folded sides and a tip that is turned over, so that its white back shows. */
export function hill(on: Folder, w: number, d: number, h: number, paper: Paper, cap: Paper): void {
  const x = w / 2, z = d / 2, top: V3 = [-x * 0.12, h, 0], side: V3 = [x * 0.46, h * 0.62, -z * 0.1], base: V3[] = [[-x, 0, z * 0.7], [-x * 0.25, 0, z * 1.05], [x * 0.35, 0, z * 0.72], [x, 0, z * 0.9], [x * 0.95, 0, -z * 0.8], [x * 0.1, 0, -z], [-x * 0.9, 0, -z * 0.75]], all = [1, 1, 1] as V3;
  const foot: V3 = [0.72, 0.72, 1];
  on.tri(base[0], base[1], top, [CUT, CREASE, CREASE], paper, undefined, foot).tri(base[1], base[2], top, [CUT, CREASE, CREASE], paper, undefined, foot).tri(base[2], side, top, [CREASE, CREASE, CREASE], paper, undefined, [0.72, 1, 1]).tri(base[2], base[3], side, [CUT, CREASE, CREASE], paper, undefined, foot).tri(base[3], base[4], side, [CUT, CREASE, CREASE], paper, undefined, foot).tri(base[4], base[5], side, [CUT, CREASE, CREASE], paper, undefined, foot).tri(base[5], top, side, [CREASE, CREASE, CREASE], paper, undefined, [0.72, 1, 1]).tri(base[5], base[6], top, [CUT, CREASE, CREASE], paper, undefined, foot).tri(base[6], base[0], top, [CUT, CREASE, CREASE], paper, undefined, foot);
  const down = (p: V3, k: number, out = 0.03): V3 => [top[0] + (p[0] - top[0]) * k * (1 + out), top[1] + (p[1] - top[1]) * k, top[2] + (p[2] - top[2]) * k * (1 + out) + 0.02]; on.tri(down(base[0], 0.36), down(base[1], 0.46), top, [CUT, CREASE, CUT], cap, undefined, all).tri(down(base[1], 0.46), down(base[2], 0.34), top, [CUT, CUT, CREASE], cap, undefined, all);
}
/** Two strips of paper folded over each other in turn, as children make them: it jumps back. Teal means bouncy, as in every world. */
export function spring(on: Folder, w: number, d: number, h: number, one: Paper, two: Paper): void {
  const many = 6, step = h / many, x = w / 2, z = d / 2;
  for (let i = 0; i < many; i++) {
    const y = i * step, m = y + step / 2, t = y + step, k = 0.80, paper = i % 2 ? one : two;
    const low: V3[] = [[-x * k, y, z * k], [x * k, y, z * k], [x * k, y, -z * k], [-x * k, y, -z * k]], mid: V3[] = [[-x, m, z], [x, m, z], [x, m, -z], [-x, m, -z]], high = low.map(([a, , b]): V3 => [a, t, b]);
    for (let s = 0; s < 4; s++) { const r = (s + 1) % 4; on.quad(low[s], low[r], mid[r], mid[s], [UNDER, CREASE, CREASE, CREASE], paper, [0.5, 0.5, 1, 1]).quad(mid[s], mid[r], high[r], high[s], [CREASE, CREASE, UNDER, CREASE], paper, [1, 1, 0.75, 0.75]); }
  }
  const k = 0.96, c: V3[] = [[-x * k, h, z * k], [x * k, h, z * k], [x * k, h, -z * k], [-x * k, h, -z * k]], o: V3 = [0, h + 0.07, 0]; for (let s = 0; s < 4; s++) on.tri(c[s], c[(s + 1) % 4], o, [CUT, CREASE, CREASE], s % 2 ? one : two);
}
/** A crane that looks along +x. `lift`: how high its wings are, -1 to 1. */
export function crane(on: Folder, lift: number, paper: Paper, thick: Paper): void {
  const back: V3 = [0, 0.34, 0], belly: V3 = [0.02, -0.12, 0], front: V3 = [0.5, 0.06, 0], rear: V3 = [-0.5, 0.06, 0];
  for (const s of [1, -1]) {
    const flip = (p: V3, q: V3, r: V3, e: readonly [number, number, number], m: Paper) => (s > 0 ? on.tri(p, q, r, e, m) : on.tri(q, p, r, [e[0], e[2], e[1]], m)), hip: V3 = [0, 0.1, 0.17 * s];
    flip(front, back, hip, [CREASE, CREASE, CREASE], thick); flip(back, rear, hip, [CREASE, CREASE, CREASE], thick); flip(belly, front, hip, [CREASE, CREASE, CREASE], thick); flip(rear, belly, hip, [CREASE, CREASE, CREASE], thick);
    // The wing: two pieces with one fold along its length, and a tip that is bent.
    const y = Math.sin(lift * 0.9), far = Math.cos(lift * 0.9), at = (x: number, out: number, up = 0): V3 => [x, 0.2 + y * out + up, (0.08 + far * out) * s], a = at(0.42, 0), b = at(-0.42, 0), m = at(0.02, 0, 0.05), e = at(0.20, 0.95), f = at(-0.02, 0.95, 0.04), tip = at(-0.16, 1.42, -0.10 * lift);
    flip(a, m, e, [INNER, CREASE, CUT], paper); flip(m, f, e, [CREASE, CREASE, CREASE], paper); flip(m, b, f, [INNER, CUT, CREASE], paper); flip(e, f, tip, [CREASE, CREASE, CUT], paper); flip(f, b, tip, [INNER, CUT, CREASE], paper);
    // Neck and head, and the tail.
    const chin: V3 = [0.98, 0.70, 0], side: V3 = [0.42, 0.10, 0.07 * s]; flip(side, [0.36, 0.24, 0], chin, [CREASE, CREASE, CREASE], thick); flip([0.5, 0, 0], side, chin, [CREASE, CREASE, CREASE], thick); flip(chin, [0.90, 0.60, 0.035 * s], [1.24, 0.56, 0], [CREASE, CUT, CREASE], thick);
    const back2: V3 = [-0.42, 0.10, 0.07 * s]; flip([-0.36, 0.24, 0], back2, [-1.08, 0.78, 0], [CREASE, CREASE, CREASE], thick); flip(back2, [-0.5, 0, 0], [-1.08, 0.78, 0], [CREASE, CREASE, CREASE], thick);
  }
}
