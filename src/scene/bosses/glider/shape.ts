/**
 * What Captain Crease wears: a leather cap with goggles, large eyes, a curled moustache, a long scarf, and two legs of folded paper strips with boots. One mesh, shared by boss and hero.
 * `aKind.x` is what a surface is made of, `aKind.y` which bone it hangs on. The origin of the head lies between his eyes, a little lower.
 */
import { Matrix4, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Sewing, dye, type Style } from "../../worlds/felt/shape.ts";

export const LEATHER = 0, METAL = 1, GLASS = 2, EYE = 3, HAIR = 4, SCARF = 5, STRIP = 6, BOOT = 7, MOUTH = 8, STAR = 9, CLOTH = 10;
export const BONE = { head: 0, cap: 1, eyeL: 2, eyeR: 3, browL: 4, browR: 5, tache: 6, mouth: 7, scarf: 8, legL: 9, legR: 10, footL: 11, footR: 12, star: 13, mask: 14, cape: 15 } as const, BONES = 16;
export const EYES = { x: 0.40, y: 0.30, z: 0.10, r: 0.40 }, HIP: V3 = [0.24, -0.42, -0.55], LEG = 0.62;
const BROWN = dye("#8a4b22"), DARK = dye("#5e3115"), FUR = dye("#f3e3c0"), BRASS = dye("#e9a92c"), BLUE = dye("#7cc8ee"), WHITE = dye("#fbf7ec"), BLACK = dye("#3a2415"), RED = dye("#e2322e"), CREAM = dye("#f8efd8"), INK = dye("#7a1f2c"), TAU = Math.PI * 2;
const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => new Matrix4().makeRotationY(ry).multiply(new Matrix4().makeRotationX(rx)).multiply(new Matrix4().makeRotationZ(rz)).setPosition(x, y, z);

export function buildCaptain(fine: boolean, hero = false): BufferGeometry {
  const on = new Sewing(), n = (a: number) => Math.max(5, Math.round(a * (fine ? 1 : 0.62))), B = BONE, of = (is: number, color: readonly number[], bone: number): Style => ({ is, dye: color, extra: bone }), scarf = hero ? dye("#12a59b") : RED;
  const egg = (c: V3, r: V3, style: Style, nu = 18, nv = 11) => on.surface(n(nu), n(nv), (u, v) => { const a = u * TAU, h = (v - 0.5) * Math.PI, k = Math.cos(h); return { p: [c[0] + Math.sin(a) * k * r[0], c[1] + Math.sin(h) * r[1], c[2] + Math.cos(a) * k * r[2]], m: [u * 4, v * 2] }; }, style, c);
  on.place(at(), false);
  // The cap: a dome that sits behind and over the eyes, a rim of lamb's wool, two flaps with a buckle.
  on.surface(n(28), n(12), (u, v) => { const a = u * TAU, h = v * 1.5708, k = Math.cos(h), front = Math.max(0, Math.cos(a)); return { p: [Math.sin(a) * k * 0.80, 0.40 + Math.sin(h) * 0.62 + front * 0.16 * (1 - v), -0.16 + Math.cos(a) * k * 0.70], m: [u * 6, v * 2] }; }, of(LEATHER, BROWN, B.cap), [0, 0.3, -0.16]);
  on.tube(Array.from({ length: n(26) }, (_, i): V3 => { const a = i / n(26) * TAU, f = Math.max(0, Math.cos(a)); return [Math.sin(a) * 0.80, 0.41 + f * 0.17, -0.16 + Math.cos(a) * 0.71]; }), 0.085, n(8), of(HAIR, FUR, B.cap), true);
  for (const s of [-1, 1]) { on.place(at(s * 0.80, 0.42, -0.16, 0, 0, s * 0.14), false).surface(n(12), n(9), (u, v) => { const a = u * TAU, k = Math.sin(v * Math.PI) ** 0.6; return { p: [Math.cos(a) * k * 0.09, 0.08 - v * 0.80, Math.sin(a) * k * 0.27 * (1 - 0.3 * v)], m: [u * 2, v] }; }, of(LEATHER, DARK, B.cap), [0, -0.3, 0]); on.place(at(), false); egg([s * 0.90, -0.05, -0.10], [0.06, 0.07, 0.07], of(METAL, BRASS, B.cap), 9, 6); }
  // A seam over the cap, and the goggles pushed up.
  on.tube(Array.from({ length: n(14) }, (_, i): V3 => { const a = 0.25 + i / (n(14) - 1) * 2.6; return [0, 0.40 + Math.sin(a) * 0.64, -0.16 + Math.cos(a) * 0.72]; }), 0.035, 5, of(LEATHER, DARK, B.cap));
  on.tube(Array.from({ length: n(26) }, (_, i): V3 => { const a = i / n(26) * TAU; return [Math.sin(a) * 0.71, 0.78 + 0.12 * Math.cos(a), -0.16 + Math.cos(a) * 0.61]; }), 0.055, 5, of(LEATHER, DARK, B.cap), true);
  for (const s of [-1, 1]) { on.place(at(s * 0.29, 0.95, 0.36, -0.85, s * 0.30), false); on.tube(Array.from({ length: n(18) }, (_, i): V3 => { const a = i / n(18) * TAU; return [Math.cos(a) * 0.235, Math.sin(a) * 0.20, 0.03]; }), 0.06, n(7), of(METAL, BRASS, B.cap), true); egg([0, 0, 0.0], [0.22, 0.185, 0.10], of(GLASS, BLUE, B.cap), 14, 8); on.place(at(), false); }
  egg([0, 0.96, 0.45], [0.09, 0.05, 0.06], of(METAL, BRASS, B.cap), 9, 6);
  for (const bone of [B.eyeL, B.eyeR]) egg([0, 0, 0], [1, 1, 1], of(EYE, WHITE, bone), 24, 16);
  for (const [bone, s] of [[B.browL, 1], [B.browR, -1]] as const) on.surface(n(12), 6, (u, v) => { const x = (u - 0.45) * 0.54, a = v * TAU, r = 0.068 * Math.sin(Math.min(1, u * 1.05 + 0.08) * Math.PI) ** 0.6 + 0.006; return { p: [s * x, 0.07 * Math.sin(u * 3) + Math.sin(a) * r, Math.cos(a) * r * 0.8], m: [u * 3, v] }; }, of(HAIR, BLACK, bone), [0, 0.03, 0]);
  // A proud moustache: thick beside the nose, and it ends in a curl.
  for (const s of [-1, 1]) { const line = Array.from({ length: n(20) }, (_, i): V3 => { const k = i / (n(20) - 1), c = Math.max(0, k - 0.55) / 0.45, a = c * 4.4; return k < 0.55 ? [s * (0.02 + k * 1.32), -0.02 - 0.17 * Math.sin(k * 3.6), 0.04 - k * k * 0.55] : [s * (0.746 + 0.17 * Math.sin(a) * (1 - c * 0.45)), -0.176 + 0.02 + 0.17 * (1 - Math.cos(a) * (1 - c * 0.45)) * 0.98 - 0.0, 0.04 - k * k * 0.55]; }); on.tube(line, (k) => 0.155 * Math.sin(Math.min(1, k * 1.35 + 0.34) * Math.PI * 0.62) ** 1.1 * (1 - k * 0.80) + 0.022, n(9), of(HAIR, BLACK, B.tache)); }
  egg([0, 0.06, 0.10], [0.17, 0.14, 0.15], of(LEATHER, dye("#f0936a"), B.tache), 14, 9);
  // The mouth below it: a dark half moon with a tongue.
  on.surface(n(14), n(7), (u, v) => { const a = Math.PI + u * Math.PI, r = v; return { p: [Math.cos(a) * r * 0.30, Math.sin(a) * r * 0.30, 0.06 * (1 - r * r)], m: [Math.cos(a) * r, Math.sin(a) * r] }; }, of(MOUTH, INK, B.mouth), [0, 0, -9]);
  // The scarf: a ring around his neck and a long end that flies behind him. \`aMeter.x\` = how far from the knot.
  if (!hero) for (const s of [0, 1]) on.surface(n(26), 2, (u, v) => { const l = u * (s ? 2.1 : 2.8), q = (v - 0.5) * (0.42 + 0.10 * u); return { p: [q + (s ? 0.30 : -0.22) + (s ? 0.25 : -0.15) * u, 0, -l], m: [l, v] }; }, of(SCARF, scarf, B.scarf), [0, -9, 0], true);
  on.tube(Array.from({ length: n(22) }, (_, i): V3 => { const a = i / n(22) * TAU; return [Math.sin(a) * 0.72, 0.03 * Math.sin(a * 3), 0.62 + Math.cos(a) * 0.52]; }), 0.12, n(7), of(CLOTH, scarf, B.scarf), true);
  // Legs: two strips of paper folded over each other, like a jumping jack. They get longer and shorter (unit length along -y).
  for (const [leg, foot, s] of [[B.legL, B.footL, 1], [B.legR, B.footR, -1]] as const) {
    const m = 7; for (let i = 0; i < m; i++) for (const e of [0, 1]) { const y0 = -(i + e * 0.5) / m, y1 = y0 - 0.5 / m, w = 0.13, z = e ? -1 : 1; on.surface(1, 1, (u, v) => ({ p: [(u - 0.5) * w * 2, y0 + (y1 - y0) * v, z * (v - 0.5) * 0.20], m: [u, v] }), of(STRIP, e ? RED : CREAM, leg), [0, -9, 0], true); }
    // Boots with a wool edge and a sole.
    on.place(at(0, 0, 0, 0, s * 0.18), false); on.lathe([[0, 0.10], [0.17, 0.10], [0.17, -0.16], [0.19, -0.20]], n(12), of(LEATHER, BROWN, foot)); on.tube(Array.from({ length: n(14) }, (_, i): V3 => { const a = i / n(14) * TAU; return [Math.cos(a) * 0.18, 0.08, Math.sin(a) * 0.18]; }), 0.055, 5, of(HAIR, FUR, foot), true); egg([0, -0.22, 0.12], [0.19, 0.14, 0.33], of(LEATHER, BROWN, foot), 16, 9); egg([0, -0.32, 0.12], [0.21, 0.05, 0.36], of(LEATHER, DARK, foot), 14, 6); on.place(at(), false);
  }
  if (hero) {
    // The cape of the team with its star, and the mask of a turned hero.
    on.surface(n(12), n(12), (u, v) => { const x = (u - 0.5) * 2, w = 0.62 + 0.50 * v, l = v * 1.9; return { p: [x * w, 0.16 * (1 - x * x), -l], m: [l, u] }; }, of(SCARF, scarf, B.scarf), [0, -9, 0]); on.surface(n(20), 1, (u, v) => { const a = u * TAU, r = v * 0.42 * (0.74 + 0.26 * Math.cos(a * 5)); return { p: [Math.sin(a) * r, 0.235, -1.0 - Math.cos(a) * r], m: [1.0 + Math.cos(a) * r, 0.5] }; }, of(SCARF, dye("#ffc531"), B.scarf), [0, -9, -1]);
    on.surface(n(24), 3, (u, v) => { const a = (u - 0.5) * 4.2, y = 0.30 + (v - 0.5) * 0.46; return { p: [Math.sin(a) * 0.86, y, 0.02 + Math.cos(a) * 0.40], m: [u, v] }; }, of(CLOTH, dye("#4b2a78"), B.mask), [0, 0.3, 0]);
  }
  return on.done();
}
