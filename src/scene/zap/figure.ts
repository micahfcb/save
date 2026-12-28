/**
 * The shape of Zap: a fork of lightning with a faceted shield, a grin, thin crackling arms and legs, white gloves and far too big sneakers.
 * One draw call. The boss and the hero share it; the hero has a cape too. How it shines: spark.ts here, how it moves: rig.ts here.
 * aKind.x says to which bone a point belongs, 10 to 13 are the limbs (position: way along, then the ring around). aKind.y: what it is made of.
 */
import { type BufferGeometry, Matrix4 } from "three";
import type { V3 } from "../../contract.ts";
import { bendGlass, glass } from "./glass.ts";
import { Sewing, dye, type P2 } from "../worlds/felt/shape.ts";

/** Height of the shield centre and the unit for face coordinates. */
export const MIDDLE = 1.26, FACE = 0.74;
export const BONE = { body: 0, browL: 1, browR: 2, handL: 3, handR: 4, footL: 5, footR: 6, cape: 7, tongue: 8, count: 9 };
export const LIMB = 10;
/** GLOW: he himself. CLAY: gloves and shoes. EYE: 2 left, 3 right. BOLT: limbs. CAPE: with a gold star. FORK: the crown and lateral strokes. */
export const STUFF = { glow: 0, clay: 1, eyeL: 2, eyeR: 3, bolt: 4, cape: 5, fork: 6, tube: 7, trim: 8 };
/** Seen from the middle of the shield. */
export const EYE: { at: V3; r: V3 } = { at: [0.239, 0.123, 0.577], r: [0.213, 0.263, 0.147] };
const WHITE = dye("#f6f8ff"), SHOE = dye("#ff306e"), SOLE = dye("#fff6e6"), LACE = dye("#ffbf23"), CUFF = dye("#323ec5"), BROW = dye("#ffbe14"), TONGUE = dye("#ff6fae"), NONE = [1, 1, 1];

/** A bolt from above, half its outline mirrored to the other side: [aside, up]. */
const PATCH: P2[] = [[-0.17, 0], [-0.21, 0.30], [-0.07, 0.27], [-0.13, 0.62], [0.17, 0.17], [0.035, 0.20], [0.15, -0.02]];

// A lightning fork is a sequence of cuts. Each one connects two edges
// through a bright raised spine. Separate faces give it crisp reflections.
type Cut = [left: number, bottom: number, right: number, top: number, depth: number, ridge: number];
export function fork(on: Sewing, cuts: Cut[], warm = false, small = false) {
  const section = ([x, y, X, Y, z, ridge]: Cut): V3[] =>
    [[x, y, z], [(x + X) / 2, (y + Y) / 2, z + ridge], [X, Y, z], [(x + X) / 2, (y + Y) / 2, z - ridge]];
  const rows = cuts.map(section);
  for (let j = 1; j < rows.length; j++) for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4, a = rows[j - 1], b = rows[j];
    on.surface(1, 1, (u, v) => {
      function coord(d: number) {
        const l = a[i][d] + u * (a[next][d] - a[i][d]), r = b[i][d] + u * (b[next][d] - b[i][d]);
        return l + v * (r - l);
      }
      return { p: [coord(0), coord(1), coord(2)], m: [i % 2 ? 1 - u : u, (j - 1 + v) / (rows.length - 1)] };
    }, { is: BONE.body, dye: warm ? LACE : CUFF, extra: STUFF.fork });
  }
  // A porcelain channel is folded over each tooth. Keep the same zigzag
  // when the power is gone, but leave the tube and its ferrules visible.
  const tube = (back: boolean) => {
    const spine = rows.map(row => [...row[back ? 3 : 1]] as V3);
    const radius = warm ? .066 : .049;
    for (const p of spine) p[2] += (back ? -1 : 1) * radius * .57;
    const path = bendGlass(spine, radius, false, small);
    glass(on, path, radius, small ? 4 : 6, { is:BONE.body, dye:warm ? LACE : CUFF, extra:STUFF.tube });
  };
  tube(false);
  if (!small || warm) tube(true);
}

/** A storm kite, built around a dark shield. Each ring cuts a new bevel,
 * with a groove of electric blue running between the cheek and the rim.
 * The folded forks reach out sideways so the face stays clear from above. */
function kite(on: Sewing, small: boolean) {
  const shield: P2[] = [
    [.10, .61], [.52, .54], [.73, .47], [.68, .16], [.63, -.15],
    [.39, -.46], [.05, -.56], [-.20, -.56], [-.47, -.48],
    [-.73, -.34], [-.69, .14], [-.59, .44], [-.35, .55],
  ];
  // Radius, depth from the centre, energy channel. The rear is cut to a keel.
  const rings: V3[] = [
    [0, .622, 0], [.58, .592, 0], [.83, .522, 0], [.865, .49, .25],
    [.905, .46, 1], [.97, .35, .75], [1, .26, .38],
    [1.02, -.1, .1], [.91, -.30, .66], [.55, -.50, .30], [0, -.62, .98],
  ];
  for (let j = 1; j < rings.length; j++) {
    const a = rings[j - 1], b = rings[j];
    for (let i = 0; i < shield.length; i++) {
      const l = shield[i], r = shield[(i + 1) % shield.length];
      on.surface(1, 1, (u, v) => {
        const k = a[0] + (b[0] - a[0]) * v;
        return {
          p: [k * (l[0] + (r[0] - l[0]) * u), k * (l[1] + (r[1] - l[1]) * u), a[1] + (b[1] - a[1]) * v],
          m: [k, a[2] + (b[2] - a[2]) * v],
        };
      }, { is: BONE.body, dye: NONE, extra: STUFF.glow });
    }
  }

  // Two bent tubes sit proud of the shield. A gap at each temple
  // leaves an exposed pair of sockets. They never cross an eye.
  const outline = shield.map(([x,y]):V3 => [x*.943, y*.943, .454]);
  for (const path of [outline.slice(0,7), [...outline.slice(7),outline[0]]]) {
    glass(on, bendGlass(path,.036,false,small), .038, small ? 4 : 6, { is:BONE.body, dye:CUFF, extra:STUFF.trim });
  }
  // The broad main stroke is asymmetric, with its return stroke below the chin.
  fork(on, [[-.61, .24, .13, .16, .21, .23], [.09, .92, .78, .72, .18, .18],
    [-.33, .975, .355, .78, .11, .15], [1.07, 1.56, 1.07, 1.56, -.15, 0]], true, small);
  fork(on, [[.66, -.10, -.14, -.11, .17, .21], [-.04, -.72, -.76, -.59, .14, .15],
    [.32, -.76, -.38, -.64, .10, .115], [-1.18, -1.06, -1.18, -1.06, -.04, 0]], true, small);
  for (const s of [-1, 1]) {
    const side = (cuts: Cut[]) => fork(on, cuts.map(([x, y, X, Y, z, d]) => [s * x, y, s * X, Y, z, d]), false, small);
    side([[.22, .32, .47, -.11, -.03, .21], [.99, .63, .92, .20, -.10, .16],
      [.91, .35, .82, -.06, -.17, .13], [1.39, .53, 1.39, .53, -.31, 0]]);
    if (s < 0) side([[.21, .52, .58, .15, -.10, .14], [.84, .67, .48, .86, -.16, .1],
      [.69, .60, .36, .78, -.2, .072], [1.03, 1.19, 1.03, 1.19, -.35, 0]]);
    side([[.43, .14, .33, -.42, -.05, .22], [1.09, .18, .83, -.44, -.17, .12],
      [.99, -.11, .75, -.57, -.20, .12], [1.27, -.23, 1.27, -.23, -.31, 0]]);
  }
}

/** `small`: the hero on a weak tablet, where he is as large as a thumbnail. */
export function drawZap(fine: boolean, cape: boolean, small = false): BufferGeometry {
  const on = new Sewing(), at = (m: Matrix4) => on.place(m, false), /** For the small round things. */ few = (a: number) => (small ? Math.max(3, Math.round(a * 0.65)) : a);
  const ball = (r: V3, nu: number, nv: number, bone: number, stuff: number, color: readonly number[], c: V3 = [0, 0, 0]) => on.surface(nu, nv, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI; return { p: [c[0] + Math.sin(a) * Math.sin(b) * r[0], c[1] + Math.cos(b) * r[1], c[2] + Math.cos(a) * Math.sin(b) * r[2]], m: [0, 0] }; }, { is: bone, dye: color, extra: stuff }, c);
  at(new Matrix4()); kite(on, small);
  for (const s of [1, -1]) ball(EYE.r, fine ? 14 : 9, fine ? 10 : 7, BONE.body, s > 0 ? STUFF.eyeL : STUFF.eyeR, WHITE, [EYE.at[0] * s, EYE.at[1], EYE.at[2]]);
  // Raised golden brows taper like the tips of the forks.
  for (const i of [0, 1]) {
    at(new Matrix4().makeScale(i ? -1 : 1, 1, 1));
    glass(on, [[-.155,.003,.054], [.019,.023,.068], [.188,.061,.03]], .028, small ? 4 : 6,
      { is:i ? BONE.browR : BONE.browL, dye:LACE, extra:STUFF.trim });
    wedge(on, [[-.207, -.03], [-.18, .06], [.055, .085], [.255, .11], [.15, -.007], [-.15, -.063]], .13,
      { is: i ? BONE.browR : BONE.browL, dye: BROW, extra: STUFF.clay });
  }
  at(new Matrix4());
  ball([0.115, 0.05, 0.17], few(10), few(6), BONE.tongue, STUFF.clay, TONGUE);
  // Gloves with three fingers and a thumb, seen with the arm hanging down.
  for (const s of [1, -1]) {
    const bone = s > 0 ? BONE.handL : BONE.handR; ball([0.155, 0.16, 0.12], few(10), few(7), bone, STUFF.clay, WHITE, [0, -0.05, 0]);
    for (const [x, lean] of [[-0.09, -0.24], [0, 0], [0.09, 0.24]]) on.tube(line([x, -0.13, 0.01], [x + lean * 0.42, -0.31, 0.03]), (k) => (k > 0.9 ? 0.03 : 0.058), fine ? 7 : few(5), { is: bone, dye: WHITE, extra: STUFF.clay }); on.tube(line([-0.10 * s, -0.02, 0.05], [-0.23 * s, -0.10, 0.09]), (k) => (k > 0.9 ? 0.03 : 0.055), fine ? 7 : few(5), { is: bone, dye: WHITE, extra: STUFF.clay });
    // Insulated flared cuffs with a gold contact and a luminous charge ring.
    on.lathe([[.085, -.025], [.181, .005], [.185, .054], [.168, .078], [.16, .135], [.172, .165], [.158, .2], [.09, .21]], fine ? 14 : 9,
      (j) => ({ is: bone, dye: [1, 5].includes(j) ? LACE : CUFF, extra: j === 3 ? STUFF.bolt : STUFF.clay }));
  }
  // Sneakers: sole, upper, a white cap over the toes, laces, and a bolt on both sides.
  for (const s of [1, -1]) {
    const bone = s > 0 ? BONE.footL : BONE.footR, shoe = (y0: number, y1: number, grow: number, color: readonly number[], round: number) => on.surface(fine ? 15 : 10, round > 0 ? (fine ? 6 : 4) : 1, (u, v) => { const a = u * Math.PI * 2, r = round > 0 ? Math.sqrt(Math.max(0, 1 - (v * v) * round)) : 1, long = Math.cos(a), z = 0.13 + (long > 0 ? 0.33 : 0.27) * long * grow * r - (round > 0 ? v * 0.10 : 0), x = Math.sin(a) * (0.185 + 0.035 * long) * grow * r; return { p: [x, y0 + (y1 - y0) * v, z], m: [0, 0] }; }, { is: bone, dye: color, extra: color === LACE ? STUFF.bolt : STUFF.clay }, [0, (y0 + y1) / 2, 0.13]);
    // Close the outsole for the kick, when the heel faces the camera.
    on.surface(fine ? 15 : 10, 1, (u, v) => {
      const a = u * Math.PI * 2, long = Math.cos(a);
      return { p: [Math.sin(a) * (.185 + .035 * long) * 1.08 * v, 0, .13 + (long > 0 ? .33 : .27) * long * 1.08 * v], m: [0, 0] };
    }, { is: bone, dye: CUFF, extra: STUFF.clay }, [0, .1, .13]);
    shoe(0, 0.045, 1.08, CUFF, 0); shoe(0.045, 0.09, 1.06, LACE, 0); shoe(0.08, 0.38, 0.98, SHOE, 0.93); ball([0.165, 0.12, 0.16], few(10), few(7), bone, STUFF.clay, SOLE, [0, 0.10, 0.36]);
    for (const [y, z] of [[0.255, 0.30], [0.31, 0.21], [0.35, 0.12]]) on.tube([[-0.095, y - 0.03, z], [0, y + 0.02, z + 0.012], [0.095, y - 0.03, z]], 0.022, few(5), { is: bone, dye: LACE, extra: STUFF.clay });
    if (!small) on.tube(Array.from({ length: 12 }, (_, i): V3 => [Math.cos(i * 0.5236) * 0.115, 0.375, -0.015 + Math.sin(i * 0.5236) * 0.115]), 0.05, few(6), { is: bone, dye: SOLE, extra: STUFF.clay }, true);
    for (const side of (small ? [s] : [1, -1])) { at(new Matrix4().makeTranslation(side * 0.168, 0.20, 0.05).multiply(new Matrix4().makeRotationY(side * Math.PI / 2)).multiply(new Matrix4().makeScale(0.42 * side, 0.36, 0.42))); wedge(on, PATCH.map(([x, y]): P2 => [x * 1.2 + y * 0.45, y - 0.3]), 0.10, { is: bone, dye: LACE, extra: STUFF.clay }); at(new Matrix4()); }
  }
  // Limbs: corners along the way, bent into bolts by the shader.
  const corners = 9, sides = fine ? 6 : 4; for (let l = 0; l < 4; l++) on.surface(sides, corners, (u, v) => ({ p: [v, Math.cos(u * Math.PI * 2), Math.sin(u * Math.PI * 2)], m: [0, 0] }), { is: LIMB + l, dye: NONE, extra: STUFF.bolt }, [0.5, 0, 0]);
  if (cape) {
    // The cape passes around the convex back before it trails free.
    at(new Matrix4());
    on.surface(fine ? 20 : 11, fine ? 10 : 6, (u, v) => {
      const x = u - .5, wide = .70 + 1.16 * v;
      const shoulder = 1 - Math.exp(-11 * v), pleat = Math.cos(x * Math.PI * 6);
      const hem = .06 * Math.cos(x * Math.PI * 4) * v * v;
      return { p: [x * wide, -1.08 * v - hem, shoulder * (-.43 + .33 * x * x) + (.02 + .04 * v) * pleat], m: [x * wide, v] };
    }, { is: BONE.cape, dye: dye("#ffb81d"), extra: STUFF.cape }, [0, -.5, 2]);
    at(new Matrix4()); for (const s of [1, -1]) ball([0.085, 0.085, 0.07], few(8), few(6), BONE.body, STUFF.clay, LACE, [0.536 * s, 0.35, 0.46]);
  }
  return on.done();
}
const line = (...p: V3[]): V3[] => { const out: V3[] = []; for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < 3; k++) out.push([0, 1, 2].map((d) => p[i][d] + ((p[i + 1][d] - p[i][d]) * k) / 3) as V3); out.push(p[p.length - 1]); return out; };
/** A flat outline (against the clock or with it) that is thick in the middle and sharp at its edge, so it catches light like cut glass. */
function wedge(on: Sewing, outline: readonly P2[], thick: number, style: { is: number; dye: readonly number[]; extra: number }): void {
  const n = outline.length; let cx = 0, cy = 0; for (const [x, y] of outline) { cx += x / n; cy += y / n; }
  // Rings: front spine, edge, back spine. The spine follows the outline at a third of its width, so that the bolt keeps its zigzag.
  on.surface(n, 4, (u, v) => { const f = u * n, i = ((Math.floor(f) % n) + n) % n, k = f - Math.floor(f), a = outline[i], b = outline[(i + 1) % n], x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, w = Math.sin(v * Math.PI), z = Math.cos(v * Math.PI) * thick / 2, mx = cx + (y - cy) * 0.22; return { p: [mx + (x - mx) * w, cy + (y - cy) * (0.45 + 0.55 * w), z * (1 - 0.3 * w)], m: [0, Math.max(0, y)] }; }, { ...style }, [cx, cy, 0]);
}
