/** What stands on the floor and around it: things of the arena as one mesh, and the land behind it as another. */
import { Matrix4, Vector3, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { CREASE, CUT, Folder, INNER, UNDER, dye, type Paper } from "./fold.ts";
import { crane, hill, spring, tree } from "./models.ts";

const paper = (hex: string, more: Partial<Paper> = {}): Paper => ({ dye: dye(hex), ...more });
const WHITE = paper("#eeeaf0"), ROSE = paper("#f0a9bd"), BLUSH = paper("#f6cbd3"), PLUM = paper("#8f6fae"), LILAC = paper("#bda9de"), BARK = paper("#6d5a86", { layers: 4 }), TEAL = "#1fa79f", AQUA = "#58c4bb";
/** Where the two sitting cranes are: the angle from the way to the jail. */
const CRANES = 0.5;
/** The rim: its middle, in meters from the middle of the floor. */
export const RIM = 22.9;
export const put = (x: number, y: number, z: number, turn = 0, size = 1, lean = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).scale(new Vector3(size, size, size)).setPosition(x, y, z);
export const springsOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);

export function buildThings(spec: WorldSpec): BufferGeometry {
  const on = new Folder(), springs = springsOf(spec); let k = 0;
  for (const s of spec.solids) {
    const [x, , z] = s.pos; k++; on.place(put(x, 0, z, s.shape.kind === "round" ? k * 1.3 : -s.turn));
    if (s.look === "tree" && s.shape.kind === "round") tree(on, s.h, s.shape.r * 1.25, k % 3 === 0 ? [WHITE, BLUSH] : k % 3 === 1 ? [ROSE, BLUSH] : [LILAC, WHITE], BARK);
    else if (s.look === "hill" && s.shape.kind === "box") hill(on, s.shape.w, s.shape.d, s.h, { ...(k % 2 ? LILAC : ROSE), layers: 1.7 }, { ...WHITE, layers: 2 });
    else if (s.shape.kind === "box") { const n = springs.indexOf(s) + 1; spring(on, s.shape.w, s.shape.d, s.h, paper(TEAL, { spring: n, layers: 1.5 }), paper(AQUA, { spring: n, layers: 1.5 })); }
  }
  return on.done();
}

export function buildLand(): BufferGeometry {
  const on = new Folder(); let seed = 11; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, at = (a: number, r: number, y: number): V3 => [Math.sin(a) * r, y, -Math.cos(a) * r];
  // The rim: a pleated band, as around a paper plate.
  on.place(new Matrix4()); const many = 150; for (let i = 0; i < many; i++) { const a = i / many * Math.PI * 2, b = (i + 0.5) / many * Math.PI * 2, c = (i + 1) / many * Math.PI * 2, p = i % 2 ? WHITE : BLUSH; on.quad(at(a, RIM - 0.45, 0), at(b, RIM - 0.1, 0), at(b, RIM + 0.5, 0.72), at(a, RIM + 0.15, 0.95), [UNDER, CREASE, CUT, CREASE], p, [0.6, 0.45, 0.85, 1]).quad(at(b, RIM - 0.1, 0), at(c, RIM - 0.45, 0), at(c, RIM + 0.15, 0.95), at(b, RIM + 0.5, 0.72), [UNDER, CREASE, CUT, CREASE], p, [0.45, 0.6, 1, 0.85]); }
  /** One row of mountains from a single sheet: each has a fold down its middle and folds in the valleys, and some tips are turned over. */
  const range = (r: number, peaks: number, high: number, color: Paper, deep: number, shift: number, tips: number) => {
    const wide = Math.PI * 2 / peaks, tops = Array.from({ length: peaks }, () => 0.72 + roll() * 0.55), move = Array.from({ length: peaks }, () => (roll() - 0.5) * 0.3); const dip = (i: number) => { const j = ((i % peaks) + peaks) % peaks, l = (j + peaks - 1) % peaks; return high * Math.min(tops[j], tops[l]) * (0.34 + 0.16 * ((j * 7) % 5) / 5); };
    for (let i = 0; i < peaks; i++) {
      const a = (i + shift) * wide, c = a + wide, m = a + wide * (0.5 + move[i]), h = high * tops[i], top = at(m, r + deep * 0.25, h), foot = at(m + wide * 0.06, r - deep, -0.4), vl = at(a, r + deep * 0.4, dip(i)), vr = at(c, r + deep * 0.4, dip(i + 1)), fl = at(a, r + deep * 0.2, -0.4), fr = at(c, r + deep * 0.2, -0.4), kl = at(a + wide * 0.26, r - deep * 0.15, dip(i) * 0.75), kr = at(c - wide * 0.24, r - deep * 0.1, dip(i + 1) * 0.8);
      const fog = (p: V3): number => 0.26 + 0.74 * Math.min(1, Math.max(0, p[1]) / (high * 0.62)), t = (p: V3, q: V3, s: V3, e: [number, number, number], q2 = color) => on.tri(p, q, s, e, q2, undefined, [fog(p), fog(q), fog(s)]);
      t(vl, kl, top, [CREASE, CREASE, CUT]); t(kl, foot, top, [CREASE, CREASE, CREASE]); t(vl, fl, kl, [INNER, CREASE, CREASE]); t(fl, foot, kl, [CUT, CREASE, CREASE]);
      t(foot, kr, top, [CREASE, CREASE, CREASE]); t(kr, vr, top, [CREASE, CUT, CREASE]); t(foot, fr, kr, [CUT, CREASE, CREASE]); t(fr, vr, kr, [INNER, CREASE, CREASE]);
      if (roll() < tips) { const to = (p: V3, k: number): V3 => at(Math.atan2(top[0] + (p[0] - top[0]) * k, -(top[2] + (p[2] - top[2]) * k)), Math.hypot(top[0] + (p[0] - top[0]) * k, top[2] + (p[2] - top[2]) * k) - 0.16, top[1] + (p[1] - top[1]) * k), snow = { ...WHITE, layers: 2.2, line: color.line }; t(to(vl, 0.34), to(foot, 0.27), top, [CUT, CREASE, INNER], snow); t(to(foot, 0.27), to(vr, 0.36), top, [CUT, INNER, CREASE], snow); }
    }
  };
  range(30.5, 19, 6.2, paper("#7f66b8", { line: 2.4, layers: 1.25 }), 2.6, 0.15, 0.55); range(39, 17, 11.5, paper("#c2719f", { line: 3.4, layers: 1.1 }), 3.6, 0.55, 0.6); range(50, 15, 18.5, paper("#ec9f9c", { line: 4.4 }), 4.6, 0.3, 0.45);
  // A little wood between the rim and the first mountains.
  for (let i = 0; i < 30; i++) { const a = (i + roll() * 0.7) / 30 * Math.PI * 2, r = 25.6 + roll() * 2.6, h = 3.2 + roll() * 3.6; const aside = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (aside < 0.2 || Math.abs(aside - CRANES) < 0.24) continue; on.place(put(Math.sin(a) * r, 0, -Math.cos(a) * r, roll() * 6)); tree(on, h, h * 0.36, [[ROSE, BLUSH], [LILAC, WHITE], [PLUM, LILAC], [WHITE, BLUSH]][i % 4], BARK, 6, 3); }
  // Two great cranes sit beside the way to the jail and look at the arena. No tree stands near them, so they are white against the dark mountains.
  for (const s of [-1, 1]) on.place(put(s * Math.sin(CRANES) * 28, 2.5, -Math.cos(CRANES) * 28, s > 0 ? -2.35 : -0.8, 4.2)), crane(on, 0.42, { ...WHITE, line: 1.6 }, { ...WHITE, layers: 2.4, line: 1.6 });
  return on.done();
}
