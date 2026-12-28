/** Bun Bao as geometry: a round bun of soft dough with pleats that turn to the top, a small steamer basket as his hat, short arms and feet. His face is drawn by the material (skin.ts). One mesh; each vertex hangs on one bone. */
import { Matrix4, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Sewing, dye, type Style } from "../../worlds/felt/shape.ts";
import { basket, dome, dumpling, egg, torus } from "../../worlds/dimsum/things.ts";

/** What a surface is made of. The first numbers are those of worlds/dimsum/stuff.ts. SKIN is his body with the face, LIMB the same dough without one. */
export const SKIN = 30, LIMB = 31, SILK = 32, STAR = 33, DARK = 34;
export const BONE = { body: 0, armL: 1, armR: 2, footL: 3, footR: 4, hat: 5, ring: 6, cape: 7, crack: 8, mask: 9 };
export const BONES = 10;
/** Where each of them hangs on the body. His left is +x, his face looks along +z. */
export const REST: Record<number, V3> = { [BONE.armL]: [1.04, 0.92, 0.42], [BONE.armR]: [-1.04, 0.92, 0.42], [BONE.footL]: [0.46, 0.02, 0.36], [BONE.footR]: [-0.46, 0.02, 0.36], [BONE.hat]: [0, 1.92, 0], [BONE.ring]: [0, 2.3, 0], [BONE.cape]: [0, 1.36, 0], [BONE.mask]: [0, 1.12, 0] };
/** Half his width, and the middle of his height. The shader uses them too. */
export const WIDE = 1.3, MID = 0.98;
const DOUGH = dye("#fbeedd"), RED = dye("#cf2738"), GOLD = [1, 0.7, 0.24], SKY = dye("#1f8fe0"), WHITE = dye("#f7f2ea"), NIGHT = dye("#241a38");

/** A place on his body: turn a (0 in front), height v from 0 below to 1 at the top. */
export function onBody(a: number, v: number, out = 0): V3 {
  const b = (v - 0.5) * Math.PI, top = Math.max(0, Math.min(1, (v - 0.555) / 0.255)), swirl = a * 9 + v * 7, fold = Math.pow(0.5 + 0.5 * Math.cos(swirl), 1.6), r = WIDE * Math.cos(b) ** 0.74 * (1 - 0.245 * top * fold) + out, y = MID + 0.97 * Math.sin(b) + out * Math.sin(b);
  return [Math.sin(a) * r, Math.max(0.01, y - 0.115 * top * fold), Math.cos(a) * r];
}
export function buildBao(fine: number, hero = false): BufferGeometry {
  const on = new Sewing(), one = new Matrix4(), is = (kind: number, color: readonly number[], bone: number): Style => ({ is: kind, dye: color, extra: bone }), n = (k: number, least = 6) => Math.max(least, Math.round(k * fine)); on.place(one, false);
  // The meter is the place as seen from the front, and far away on his back.
  on.surface(n(100, 44), n(38, 18), (u, v) => { const a = u * Math.PI * 2, p = onBody(a, v); return { p, m: [Math.cos(a) > 0 ? p[0] : Math.sign(p[0] || 1) * 9, p[1]] }; }, is(SKIN, DOUGH, BONE.body), [0, MID, 0]);
  // Arms and feet, each made around its own bone.
  for (const [bone, k] of [[BONE.armL, 1], [BONE.armR, -1]] as const) { on.tube([[0, 0.05, 0], [k * 0.03, -0.14, 0.02], [k * 0.02, -0.34, 0.04]], (v) => 0.25 - 0.05 * v, n(12), is(LIMB, DOUGH, bone)); egg(on, [0, -0.42, 0.05], [0.235, 0.24, 0.225], is(LIMB, DOUGH, bone), n(14), n(9)); egg(on, [k * -0.17, -0.36, 0.14], [0.10, 0.13, 0.10], is(LIMB, DOUGH, bone), n(9), 6); }
  for (const bone of [BONE.footL, BONE.footR]) egg(on, [0, 0.15, 0.16], [0.33, 0.2, 0.42], is(LIMB, DOUGH, bone), n(16), n(9));
  // The hat: a small basket with its lid, a red ribbon with a gold bead, and two loose ends.
  const start = on.mark(); hat(on, fine, is(SILK, RED, BONE.hat), is(STAR, GOLD, BONE.hat)); void start;
  if (hero) team(on, n, is); else for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; dumpling(on, new Matrix4().makeRotationY(a).setPosition(Math.sin(a) * 1.35, 0, Math.cos(a) * 1.35), 0.27, 0, true, n(12, 9), n(7)); }
  const g = on.done(), kind = g.getAttribute("aKind"), at = g.getAttribute("position");
  // What comes from the kitchen has no bone of its own: a basket is the hat, a dumpling belongs to the ring around his head.
  for (let i = 0; i < kind.count; i++) if (kind.getX(i) < 20) { const c = kind.getX(i) === 0; kind.setXY(i, kind.getX(i) + (c && kind.getY(i) > 0.5 ? 0.25 : 0), c ? BONE.hat : BONE.ring); } void at;
  return g;
}
function hat(on: Sewing, fine: number, silk: Style, gold: Style): void {
  const sides = Math.max(14, Math.round(26 * fine)); basket(on, 0.66, -0.05, 0.34, sides, false); on.place(new Matrix4().makeTranslation(0, 0.27, 0), false); dome(on, 0.62, 0, 0.36, sides); on.place(new Matrix4(), false);
  torus(on, [0, 0.12, 0], 0.68, 0.055, silk, sides, 6, 1.3); egg(on, [0.44, 0.12, 0.56], [0.11, 0.11, 0.11], gold, 9, 6);
  // Two folded scallion blades and a tiny red knot on the steamer.
  // Keep the centre clear for the big lid that lands on the basket.
  for (const i of [0, 1]) {
    const tip = i ? 1.12 : 0.76;
    const leaf = (u: number, v: number): V3 => {
      const w = (u - .5) * Math.sin(v * Math.PI) ** .72;
      return [-.47 - (tip - .47) * v + w * .26, .12 + (i ? .24 : .61) * v + .08 * Math.sin(v * Math.PI) + w * (i ? .37 : .15), .39 + .16 * v - .15 * Math.abs(w)];
    };
    const style = { ...silk, dye: dye(i ? "#118e72" : "#72bb34") };
    on.surface(4, 9, (u,v) => ({ p: leaf(u,v), m: [u,v] }), style, [0,0,-2]);
    on.tube([leaf(.5,.06),leaf(.5,.34),leaf(.5,.7),leaf(.5,.98)], v => .019 * (1 - .85 * v), 5, { ...silk, dye: dye("#d7ed72") });
  }
  egg(on, [-.5,.15,.53], [.15,.13,.12], silk, 10, 7);
  egg(on, [-.5,.16,.64], [.068,.064,.035], gold, 8, 6);
  for (const [x, l] of [[0, 0.42], [0.13, 0.34]] as const) on.surface(2, 5, (u, v) => ({ p: [0.46 + x * 0.6 + (u - 0.5) * 0.13 + v * 0.10, 0.08 - v * l, 0.60 + 0.10 * Math.sin(v * 2.4) - x * 0.5], m: [u, v] }), silk, [0, 0, 0]);
}
/** What the team wears: a blue cape with a gold star, the crack after a hit (it lies on the cape), and the mask of the turned ones around his eyes. */
function team(on: Sewing, n: (k: number, least?: number) => number, is: (kind: number, color: readonly number[], bone: number) => Style): void {
  const onCape = (x: number, y: number, up: number): V3 => { const w = Math.max(0, -y / 1.24), r = 1.0 + 0.42 * Math.sin(Math.min(1, w * 1.15) * 1.5) + 0.12 * w * w + up, a = Math.PI - x / r; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
  on.surface(n(34), n(8, 4), (u, v) => { const a = Math.PI + (u - 0.5) * 3.2, fold = Math.sin(u * 34) * 0.05 * v, r = 1.0 + 0.42 * Math.sin(Math.min(1, v * 1.15) * 1.5) + 0.12 * v * v + fold; return { p: [Math.sin(a) * r, -v * (1.24 + 0.05 * Math.cos(u * 34)), Math.cos(a) * r], m: [u * 8, v] }; }, is(SILK, SKY, BONE.cape), [0, -0.6, 0]);
  on.tube(Array.from({ length: 13 }, (_, i): V3 => { const a = Math.PI + (i / 12 - 0.5) * 3.4; return [Math.sin(a) * 1.02, 0.01, Math.cos(a) * 1.02]; }), 0.085, 7, is(SILK, WHITE, BONE.cape));
  on.surface(20, 2, (u, v) => { const a = u * Math.PI * 2, t = (u * 5) % 1, d = 0.36 * (0.46 + 0.54 * Math.abs(t - 0.5) * 2) * v; return { p: onCape(Math.sin(a) * d, -0.62 + Math.cos(a) * d, 0.05 + (1 - v) * 0.045), m: [u, v] }; }, is(STAR, GOLD, BONE.cape), [0, 0, 0], true);
  const way = [[0.06, -0.2], [-0.12, -0.4], [0.14, -0.56], [-0.08, -0.74], [0.12, -0.92], [0.02, -1.1]];
  for (const [wide, up, color] of [[0.085, 0.1, NIGHT], [0.045, 0.115, [1, 1, 1]]] as const) on.surface(2, 10, (u, v) => { const k = Math.min(4.999, v * 5), i = Math.floor(k), f = k - i, x = way[i][0] + (way[i + 1][0] - way[i][0]) * f, y = way[i][1] + (way[i + 1][1] - way[i][1]) * f; return { p: onCape(x + (u - 0.5) * 2 * wide * Math.sin(Math.min(1, v * 0.9 + 0.1) * Math.PI) ** 0.5, y, up), m: [u, v] }; }, is(DARK, color, BONE.crack), [0, 0, 0], true);
  on.surface(n(34), 4, (u, v) => { const a = u * Math.PI * 2, r = WIDE * 1.03 + 0.03 * Math.sin(v * Math.PI); return { p: [Math.sin(a) * r, (v - 0.5) * 0.5, Math.cos(a) * r], m: [Math.cos(a) > 0 ? Math.sin(a) * r : 9, (v - 0.5) * 0.5] }; }, is(DARK, NIGHT, BONE.mask), [0, 0, 0]); for (const k of [-1, 1]) on.tube([[0, 0, -1.33], [k * 0.22, -0.06, -1.46], [k * 0.36, -0.3, -1.48]], (v) => 0.08 + 0.06 * v, 6, is(DARK, NIGHT, BONE.mask));
}
