/** Everything that stands on the carpet, and the castle around it: towers of striped cloth, walls of woven stones, flags, tapestries, spools as tall as a house. One mesh for the court, one for the castle. */
import { Matrix4, type BufferGeometry } from "three";
import type { V3, WorldSpec } from "../../../contract.ts";
import { HANGS } from "../../../worlds/tapestry.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { CLOTH, FLAG, POUF, STEEL, THREAD, WALL, WOOD, poufsOf } from "./stuff.ts";
import { CLOTH as BANNER } from "./weave.ts";

export const ROYAL = dye("#2448b8"), NAVY = dye("#1c2f7c"), IVORY = dye("#f4ead0"), GOLD = dye("#e5a93a"), SKY = dye("#8fb2e6"), LEAF = dye("#3f8a55"), MOSS = dye("#2f6d49"), STONE = dye("#d6b27a"), OAK = dye("#b9803f"), ROSE = dye("#e0a0a4");
export const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
export const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z);
export const on2 = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);
const CREAM = dye("#efe0bd"), BLUSH = dye("#e3bd9c"), TAU = Math.PI * 2;

export function egg(on: Sewing, [x, y, z]: V3, [a, b, c]: V3, style: Style | ((u: number, v: number) => Style), nu = 14, nv = 9): void {
  const st = (u: number, v: number) => (typeof style === "function" ? style(u, v) : style);
  on.surface(nu, nv, (u, v) => { const q = u * TAU, h = (v - 0.5) * Math.PI, r = Math.cos(h); return { p: [x + Math.cos(q) * r * a, y + Math.sin(h) * b, z + Math.sin(q) * r * c], m: [u * a * 6.3, v * b * 3.1], style: st(u, v) }; }, st(0, 0), [x, y, z]);
}
/** A tassel that hangs down from the origin. */
export function tassel(on: Sewing, at: Matrix4, k: number, color: readonly number[], sides: number, head: readonly number[] = color): void {
  const lines = (n: number) => (t: number, run: number): P2 => [run, t * n]; on.place(at, false);
  if (sides < 6) { on.lathe([[0.04 * k, 0], [0.16 * k, -0.14 * k], [0.10 * k, -0.30 * k], [0.21 * k, -0.95 * k]], sides, of(THREAD, color), lines(16)); return; }
  egg(on, [0, -0.12 * k, 0], [0.15 * k, 0.15 * k, 0.15 * k], of(THREAD, head), sides, 6);
  on.lathe([[0.09 * k, -0.24 * k], [0.13 * k, -0.27 * k], [0.13 * k, -0.33 * k], [0.10 * k, -0.36 * k]], sides, of(THREAD, NAVY), (t, run) => [t, run * 14]);
  on.lathe([[0.10 * k, -0.35 * k], [0.19 * k, -0.52 * k], [0.21 * k, -0.95 * k], [0, -0.92 * k]], sides, of(THREAD, color), lines(16));
}
const cushionLine = (a: number, w: number, d: number) => { const c = Math.cos(a), s = Math.sin(a), l = (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** -0.2; return [c * l * w / 2, s * l * d / 2] as const; };
function pouf(on: Sewing, at: Matrix4, w: number, h: number, d: number, n: number, round: (n: number) => number): void {
  on.place(at).surface(round(30), round(30) < 24 ? 6 : 8, (u, v) => { const [x, z] = cushionLine(u * TAU, w, d), k = (v - 0.5) * Math.PI, r = Math.cos(k) ** 0.42; return { p: [x * r, h / 2 + Math.sin(k) * h / 2, z * r], m: [u * (w + d) * 2, v * h * 1.6] }; }, of(POUF, ROYAL, n), [0, h / 2, 0]);
  // Two gold cords around it, and a button in the middle.
  for (const y of [0.22, 0.78]) on.tube(Array.from({ length: round(26) }, (_, i): V3 => { const [x, z] = cushionLine(i / round(26) * TAU, w, d); return [x * 0.985, h * y, z * 0.985]; }), 0.10, round(30) < 24 ? 3 : 5, of(POUF, GOLD, n), true); egg(on, [0, h * 0.99, 0], [0.3, 0.1, 0.3], of(POUF, GOLD, n), 10, 5);
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) tassel(on, on2(at, put(x * w * 0.455, h * 0.86, z * d * 0.44, 0, z * 0.5, -x * 0.5)), 0.8, GOLD, round(30) < 24 ? 5 : 7);
}
export function spool(on: Sewing, at: Matrix4, r: number, h: number, color: readonly number[], sides: number): void {
  const wood = of(WOOD, OAK), e = h * 0.13;
  if (sides < 16) { on.place(at).lathe([[r, 0], [r, e * 0.85], [r * 0.6, e * 1.25]], sides, wood).lathe([[r * 0.6, h - e * 1.25], [r, h - e * 0.85], [r, h], [0, h]], sides, wood).lathe([[r * 0.66, e * 1.1], [r * 0.86, h / 2], [r * 0.66, h - e * 1.1]], sides, of(THREAD, color), (t, run) => [t, run * 5.5 + t]); return; }
  on.place(at).lathe([[0, 0], [r, 0], [r * 1.02, e * 0.4], [r, e * 0.85], [r * 0.6, e * 1.25]], sides, wood).lathe([[r * 0.6, h - e * 1.25], [r, h - e * 0.85], [r * 1.02, h - e * 0.4], [r, h], [r * 0.25, h], [r * 0.22, h - 0.2], [0, h - 0.2]], sides, wood);
  const n = 7, line: P2[] = Array.from({ length: n }, (_, i) => { const k = i / (n - 1); return [r * (0.66 + 0.20 * Math.sin(k * Math.PI) ** 0.5), e * 1.1 + (h - e * 2.2) * k]; }); on.lathe(line, sides, of(THREAD, color), (t, run) => [t, run * 5.5 + t]);
}
export function flag(on: Sewing, at: Matrix4, long: number, high: number, color: readonly number[], striped = 0, tails = true, n = 7): void {
  // It hangs at the pole along y and blows along x.
  on.place(at, false).surface(n, 4, (u, v) => { const x = u * long, k = tails ? 1 - 0.30 * u : 1 - u, y = (v - 0.5) * high * k; return { p: [x - (tails ? Math.max(0, 1 - Math.abs(v - 0.5) * 4) * long * 0.28 * u : 0), y, 0], m: [x, striped ? v * high : v * high] }; }, of(FLAG, color, striped), [0, 0, -9], true);
}
/** One tooth of a wall. With few sides it is a plain box without round edges and without a bottom. */
function tooth(on: Sewing, at: Matrix4, w: number, h: number, d: number, fine: boolean): void {
  if (fine) { on.place(at).block(w, h, d, 0.06, of(WALL, IVORY)); return; }
  const s = Math.SQRT1_2; on.place(on2(at, new Matrix4().makeScale(w, h, d).multiply(new Matrix4().makeRotationY(Math.PI / 4)))).lathe([[s, -0.5], [s, 0.5], [0, 0.5]], 4, of(WALL, IVORY), (t, run) => [t * 1.6, run * h]);
}
export function tower(on: Sewing, at: Matrix4, r: number, h: number, sides: number, roof = ROYAL, body: readonly number[] = STONE): void {
  const n = Math.max(1, Math.round(r * TAU / 1.5)) * 1.5, wide = (t: number, run: number): P2 => [t * n, run]; const fine = sides > 15; on.place(at).lathe([...(fine ? [[r * 1.12, 0], [r * 1.14, 0.35], [r, 0.7], [r * 0.96, h * 0.45]] : [[r * 1.12, 0], [r * 0.98, 0.7]]) as P2[], [r, h - 0.6], [r * 1.22, h - 0.15], [r * 1.22, h + 0.55]], sides, of(WALL, body), wide);
  on.lathe([[r * 1.24, h + 0.12], [r * 1.30, h + 0.2], [r * 1.24, h + 0.28]], sides, of(THREAD, GOLD), (t, run) => [t, t * 24 + run * 8]);
  if (fine) on.lathe([[r * 1.16, 0.28], [r * 1.24, 0.38], [r * 1.16, 0.5]], sides, of(THREAD, GOLD), (t, run) => [t, t * 24 + run * 8]);
  // Teeth around the top, a pointed roof with a scalloped hem, a gold ball and a flag.
  const teeth = Math.round(r * (fine ? 5 : 3.2)); for (let i = 0; i < teeth; i++) { const a = i / teeth * TAU; tooth(on, on2(at, put(Math.cos(a) * r * 1.17, h + 0.85, Math.sin(a) * r * 1.17, -a)), 0.28, 0.62, r * 0.62, sides > 15); }
  const up = h + 0.6, tall = r * 2.1; on.place(at).surface(sides, sides > 15 ? 6 : 4, (u, v) => { const a = u * TAU, k = 1 - v, q = r * 1.08 * (k * 0.86 + 0.14 * k * k) + 0.03, hem = v < 0.01 ? 0.22 * Math.abs(Math.sin(a * 5)) : 0; return { p: [Math.cos(a) * q, up + tall * v + hem, Math.sin(a) * q], m: [u * r * 5, v * tall] }; }, of(CLOTH, roof), [0, up, 0]);
  egg(on, [0, up + tall + 0.12, 0], [0.26, 0.26, 0.26], of(THREAD, GOLD), sides > 15 ? 9 : 6, sides > 15 ? 6 : 4); on.tube([[0, up + tall, 0], [0, up + tall + 1.7, 0]], 0.06, 5, of(WOOD, OAK)); flag(on, on2(at, put(0.05, up + tall + 1.25, 0, -0.35)), 1.7, 0.85, GOLD, 0, true, sides > 15 ? 7 : 4);
}
/** A chess horse, stuffed. */
function horse(on: Sewing, at: Matrix4, k: number, coat: readonly number[], mane: readonly number[], sides: number): void {
  const S = (p: V3): V3 => [p[0] * k, p[1] * k, p[2] * k], E = (p: V3, r: V3, s: Style, n = sides) => egg(on, S(p), S(r), s, n, Math.max(sides < 14 ? 5 : 6, Math.round(n * 0.6))), skin = of(CLOTH, coat); on.place(at).lathe([[0, 0], [1.1 * k, 0], [1.14 * k, 0.12 * k], [1.0 * k, 0.4 * k], [0.72 * k, 0.55 * k], [0.62 * k, 0.8 * k]], sides, (i) => (i < 3 ? of(THREAD, GOLD) : skin), (t, run) => [t * 6, run * 6]);
  E([0, 1.35, -0.1], [0.66, 0.95, 0.62], skin); E([0, 2.15, 0.02], [0.52, 0.72, 0.58], skin); on.place(on2(at, put(0, 2.5 * k, 0.42 * k, 0, 0.62))); egg(on, [0, 0, 0.12 * k], [0.42 * k, 0.42 * k, 0.86 * k], skin, sides, 9); egg(on, [0, -0.04 * k, 0.66 * k], [0.36 * k, 0.34 * k, 0.40 * k], of(CLOTH, IVORY), sides, 8);
  on.place(at); for (const s of [-1, 1]) { E([s * 0.30, 2.62, 0.50], [0.09, 0.12, 0.09], of(WOOD, NAVY), 8); on.place(on2(at, put(s * 0.24 * k, 2.95 * k, 0.0, 0, -0.2, -s * 0.2))).lathe([[0.16 * k, 0], [0.13 * k, 0.24 * k], [0, 0.5 * k]], 7, skin); on.place(at); } for (let i = 0; i < 7; i++) { const a = 0.15 + i * 0.27; E([0, 1.55 + 1.55 * Math.cos(a * 0.9) * 0.9, -0.2 - 0.62 * Math.sin(a)], [0.15, 0.24, 0.20], of(THREAD, mane), 8); }
  on.tube(Array.from({ length: 16 }, (_, i): V3 => { const a = i / 16 * TAU; return [Math.cos(a) * 0.44 * k, 2.32 * k + Math.sin(a) * 0.10 * k, 0.66 * k + Math.sin(a) * 0.36 * k]; }), 0.055 * k, 5, of(THREAD, GOLD), true);
}
export function stand(on: Sewing, h: (typeof HANGS)[number], sides: number): void {
  const w = BANNER.half + 0.2, top = BANNER.top + 0.12, at = put(h.pos[0], 0, h.pos[2], Math.PI - h.heading), wood = of(WOOD, OAK), gold = of(WOOD, GOLD);
  for (const s of [-1, 1]) { on.place(on2(at, put(s * w, 0, 0))); if (sides > 9) on.lathe([[0, 0], [0.42, 0], [0.44, 0.1], [0.30, 0.24], [0.13, 0.34], [0.10, 0.5], [0.10, top - 0.3], [0.15, top - 0.24], [0.15, top + 0.16], [0.09, top + 0.24]], sides, (i) => (i < 4 || i > 6 ? gold : wood)); else on.lathe([[0.44, 0], [0.42, 0.14], [0.12, 0.34]], sides, gold).lathe([[0.11, 0.3], [0.11, top + 0.24]], sides, wood); egg(on, [0, top + 0.42, 0], [0.24, 0.24, 0.24], gold, sides, sides > 9 ? 7 : 4); }
  on.place(on2(at, put(0, top, 0, 0, 0, Math.PI / 2)), false).lathe([[0.10, -w], [0.10, w]], sides, wood); for (let i = -3; i <= 3; i++) on.place(on2(at, put(i * 0.52, top, 0, 0, 0, Math.PI / 2)), false).lathe([[0.12, -0.09], [0.15, -0.06], [0.15, 0.06], [0.12, 0.09]], sides > 9 ? 9 : 6, of(CLOTH, i % 2 ? IVORY : ROYAL));
}

/** `round`: how many sides round things get, 1 is all of them. */
export function buildThings(spec: WorldSpec, round: number): BufferGeometry {
  const sides = (n: number) => Math.max(6, Math.round(n * round)), on = new Sewing(), poufs = poufsOf(spec.solids);
  for (const s of spec.solids) {
    const [x, , z] = s.pos, at = put(x, 0, z, -s.turn), size = s.shape.kind === "box" ? s.shape : { w: s.shape.r * 2, d: s.shape.r * 2 }, r = size.w / 2, inward = Math.atan2(-x, 2 - z), front = put(x, 0, z, inward);
    if (s.look === "tower") tower(on, at, r * 0.86, s.h - 2, sides(26));
    else if (s.look === "pouf") pouf(on, at, size.w, s.h, size.d, poufs.indexOf(s) + 1, sides);
    else if (s.look === "spool") { const blue = x < 0; spool(on, at, r, s.h, blue ? ROYAL : GOLD, sides(26)); const e = blue ? 1 : -1; on.place(at).tube(Array.from({ length: sides(16) }, (_, i): V3 => { const k = i / (sides(16) - 1); return [e * (r * 0.8 + k * 3.4), Math.max(0.06, s.h * 0.4 * (1 - k * 2.6)), 0.9 * Math.sin(k * 7) + 0.6]; }), 0.06, 5, of(THREAD, blue ? ROYAL : GOLD)); }
    else if (s.look === "yarn") { on.place(at); egg(on, [0, r, 0], [r, r, r], (u, v) => of(THREAD, SKY, Math.floor(u * 4 + v * 3) % 2), sides(24), sides(16)); for (const [a, b, q] of [[0.3, 0.2, 1.02], [1.2, 0.9, 1.03], [2.2, -0.6, 1.02], [0.8, 1.4, 1.04]]) on.place(on2(at, put(0, r, 0, a, b))).tube(Array.from({ length: sides(20) }, (_, i): V3 => { const t = i / sides(20) * TAU; return [Math.cos(t) * r * q, 0.1 * Math.sin(t * 2), Math.sin(t) * r * q]; }), 0.10, 5, of(THREAD, a > 1 ? IVORY : SKY), true); }
    else if (s.look === "pins") { on.place(at).surface(sides(32), 9, (u, v) => { const a = u * TAU, k = (v - 0.5) * Math.PI, q = r * (Math.cos(k) ** 0.7) * (0.90 + 0.10 * Math.abs(Math.sin(a * 4))); return { p: [Math.cos(a) * q, 0.8 + Math.sin(k) * 0.8, Math.sin(a) * q], m: [u * 8, v * 2], style: of(CLOTH, Math.floor(u * 8) % 2 ? IVORY : ROYAL) }; }, of(CLOTH, ROYAL), [0, 0.8, 0]); for (let i = 0; i < 8; i++) { const a = i * 2.4, q = 0.2 + (i % 4) * 0.22, lean = put(Math.cos(a) * q * r, 1.35, Math.sin(a) * q * r, -a, 0, -0.15 - q * 0.8); on.place(on2(at, lean)).tube([[0, 0, 0], [0, 0.95, 0]], 0.03, 4, of(STEEL, [0.8, 0.85, 0.95])); egg(on, [0, 1.02, 0], [0.15, 0.15, 0.15], of(WOOD, [GOLD, SKY, IVORY, ROSE][i % 4]), 9, 6); } }
    else if (s.look === "chess") horse(on, front, r, x < 0 ? IVORY : SKY, x < 0 ? GOLD : NAVY, sides(18));
  }
  return on.done();
}
/** The six stands of the banners. */
export function buildStands(round: number): BufferGeometry {
  const on = new Sewing(); for (const h of HANGS) stand(on, h, Math.max(6, Math.round(10 * round))); return on.done();
}

/** A tapestry on a wall: a border, and one large picture sewn on. */
function picture(on: Sewing, at: Matrix4, w: number, h: number, ground: readonly number[], what: "moon" | "flower" | "fish" | "tree", fringe: number): void {
  const flat = (z: number, n: number, line: (t: number) => P2, style: Style, x = 0, y = 0) => on.place(on2(at, put(x, y, z)), false).surface(n, 1, (u, v) => { const [a, b] = line(u); return { p: [a * v, b * v, 0], m: [a * v, b * v] }; }, style, [0, 0, -9], true), box = (a: number, b: number) => (t: number): P2 => { const q = t * TAU, c = Math.cos(q), s = Math.sin(q), l = Math.max(Math.abs(c), Math.abs(s)); return [c / l * a, s / l * b]; };
  flat(0, 8, box(w / 2, h / 2), of(CLOTH, GOLD)); flat(0.05, 8, box(w / 2 - 0.22, h / 2 - 0.22), of(CLOTH, ground)); for (let i = 0; i < 7; i++) tassel(on, on2(at, put((i - 3) / 7 * w, -h / 2, 0.03)), 0.85, GOLD, fringe);
  if (what === "flower") { for (let i = 0; i < 6; i++) flat(0.1 + i * 0.002, 12, (t) => [Math.cos(t * TAU) * w * 0.15, Math.sin(t * TAU) * w * 0.15], of(CLOTH, IVORY), Math.cos(i * 1.047) * w * 0.19, h * 0.12 + Math.sin(i * 1.047) * w * 0.19); flat(0.14, 14, (t) => [Math.cos(t * TAU) * w * 0.12, Math.sin(t * TAU) * w * 0.12], of(CLOTH, GOLD), 0, h * 0.12); on.place(on2(at, put(0, 0, 0.09)), false).tube([[0, -h * 0.05, 0], [w * 0.05, -h * 0.2, 0], [0, -h * 0.4, 0]], 0.09, 5, of(THREAD, LEAF)); }
  if (what === "moon") { on.place(on2(at, put(-w * 0.04, h * 0.08, 0.1)), false).surface(20, 1, (u, v) => { const a = -1.9 + u * 3.8 + Math.PI, r = w * 0.32, q = v ? 1 : 0.60, off = v ? 0 : r * 0.42; return { p: [Math.cos(a) * r * q + off, Math.sin(a) * r * (v ? 1 : 0.86), 0], m: [u * 4, v] }; }, of(CLOTH, GOLD), [0, 0, -9], true); for (const [x, y, r] of [[0.2, 0.26, 0.09], [0.12, -0.02, 0.06], [-0.2, -0.3, 0.07], [0.22, -0.28, 0.08]]) flat(0.1, 20, (t) => { const q = r * w * (0.7 + 0.3 * Math.cos(t * TAU * 5)); return [Math.sin(t * TAU) * q, Math.cos(t * TAU) * q]; }, of(CLOTH, IVORY), x * w, y * h); }
  if (what === "tree") { on.place(on2(at, put(0, -h * 0.36, 0.09)), false).tube([[0, 0, 0], [0, h * 0.3, 0]], 0.12, 5, of(THREAD, OAK)); for (const [y, r] of [[0.0, 0.34], [0.14, 0.28], [0.27, 0.2]]) flat(0.1 + y * 0.1, 18, (t) => [Math.cos(t * TAU) * w * r * (1 + 0.08 * Math.cos(t * TAU * 8)), Math.sin(t * TAU) * w * r * 0.72], of(CLOTH, y ? LEAF : MOSS), 0, y * h); for (let i = 0; i < 6; i++) flat(0.16, 8, (t) => [Math.cos(t * TAU) * w * 0.045, Math.sin(t * TAU) * w * 0.045], of(CLOTH, GOLD), Math.sin(i * 2.1) * w * 0.2, h * (0.02 + 0.05 * i)); }
  if (what === "fish") { flat(0.1, 24, (t) => [Math.cos(t * TAU) * w * 0.27, Math.sin(t * TAU) * w * 0.17], of(CLOTH, IVORY), -w * 0.03, h * 0.05); flat(0.09, 12, (t) => { const q = t * TAU; return [Math.cos(q) * w * 0.12 * (1 + 0.5 * Math.cos(q * 3)), Math.sin(q) * w * 0.18]; }, of(CLOTH, SKY), w * 0.28, h * 0.05); flat(0.12, 10, (t) => [Math.cos(t * TAU) * w * 0.035, Math.sin(t * TAU) * w * 0.035], of(CLOTH, NAVY), -w * 0.17, h * 0.08); for (let i = 0; i < 3; i++) on.place(on2(at, put(0, -h * (0.2 + i * 0.09), 0.09)), false).tube(Array.from({ length: 13 }, (_, k): V3 => [(k / 12 - 0.5) * w * 0.7, 0.09 * Math.sin(k * 1.6 + i), 0]), 0.045, 4, of(THREAD, SKY)); }
}
const bush = (on: Sewing, at: Matrix4, k: number, sides: number, color = LEAF) => { on.place(at).lathe([[0.55 * k, 0], [0.7 * k, 0.8 * k], [0.62 * k, 0.9 * k]], 9, of(WALL, IVORY)).tube([[0, 0.8 * k, 0], [0, 1.6 * k, 0]], 0.12 * k, 5, of(THREAD, GOLD)); [[2.2, 1.0], [3.5, 0.76], [4.5, 0.5]].forEach(([y, r]) => egg(on, [0, y * k, 0], [r * k, r * k * 0.92, r * k], of(CLOTH, color), sides, sides < 10 ? 4 : 8)); egg(on, [0, 5.12 * k, 0], [0.16 * k, 0.16 * k, 0.16 * k], of(THREAD, GOLD), 7, 5); };

export function buildCastle(round: number): BufferGeometry {
  const sides = (n: number) => Math.max(6, Math.round(n * round)), on = new Sewing(), ring = (a: number, r: number): V3 => [Math.sin(a) * r, 0, -Math.cos(a) * r], facing = (a: number, r: number, y = 0) => { const p = ring(a, r); return put(p[0], y, p[2], -a); };
  // The wall: straight pieces between towers, with teeth, and a gold cord along its edge.
  const corners = [-2.62, -2.05, -1.5, -0.98, -0.44, 0.44, 0.98, 1.5, 2.05, 2.62], R = 31, tall = 5.2;
  corners.forEach((a, i) => {
    const big = i === 4 || i === 5, p = facing(a, R); tower(on, p, big ? 2.5 : 2, big ? 11 : 8 + (i % 2), sides(20), i % 2 ? ROYAL : GOLD, big ? CREAM : i % 3 === 0 ? BLUSH : STONE);
    if (i === corners.length - 1) return; const b = corners[i + 1], A = ring(a, R), B = ring(b, R), long = Math.hypot(B[0] - A[0], B[2] - A[2]), mid: V3 = [(A[0] + B[0]) / 2, 0, (A[2] + B[2]) / 2], turn = Math.atan2(-(B[2] - A[2]), B[0] - A[0]), at = put(mid[0], 0, mid[2], turn), h = i === 4 ? 7.2 : tall;
    on.place(at).surface(Math.max(2, sides(6)), 2, (u, v) => ({ p: [(u - 0.5) * long, v * h, 0], m: [u * long, v * h] }), of(WALL, STONE), [0, 0, -9]); on.place(on2(at, put(0, h + 0.05, -0.3))).block(long, 0.3, 1.4, 0.06, of(CLOTH, SKY)); on.place(on2(at, put(0, h - 0.35, 0.05, 0, 0, Math.PI / 2)), false).lathe([[0.13, -long / 2], [0.13, long / 2]], 6, of(THREAD, GOLD), (t, run) => [t, run * 3 + t]);
    const teeth = Math.floor(long / 1.9); for (let k = 0; k < teeth; k++) tooth(on, on2(at, put((k - (teeth - 1) / 2) * 1.9, h + 0.65, 0.05)), 1.1, 0.95, 0.6, round >= 1);
    // Tapestries on the walls, not behind the jail.
    if (i !== 4) picture(on, on2(at, put(0, 2.75, 0.18)), Math.min(5.2, long * 0.42), 3.9, i % 2 ? ROYAL : NAVY, (["flower", "moon", "tree", "fish"] as const)[(i * 3 + 1) % 4], round < 1 ? 4 : 6);
    // A string of small flags to the next tower, with a little sag.
    const y0 = h + 2.6, sag = 1.3, n = sides(13), at0 = (k: number): V3 => [A[0] + (B[0] - A[0]) * k, y0 - sag * 4 * k * (1 - k), A[2] + (B[2] - A[2]) * k]; on.place(put(0, 0, 0), false).tube(Array.from({ length: 9 }, (_, k) => at0(k / 8)), 0.05, 4, of(THREAD, GOLD));
    for (let k = 1; k < n; k++) { const q = at0(k / n); on.place(put(q[0], q[1], q[2], turn), false).surface(2, 1, (u, v) => ({ p: [(u - 0.5) * 0.95 * (1 - v), -v * 1.25, 0.02 * Math.sin(k)], m: [v * 0.7, u] }), of(FLAG, [ROYAL, IVORY, GOLD][k % 3], 0), [0, 0, 9], true); }
  });
  // The keep, high behind the jail: three towers, the middle one striped, and long pennants.
  for (const [x, z, r, h, roof] of [[0, -37, 3.6, 15, ROYAL], [-7.4, -39, 2.7, 12.4, GOLD], [7.4, -39, 2.7, 12.4, GOLD]] as const) { tower(on, put(x, 0, z), r, h, sides(24), roof, x ? STONE : CREAM); for (let k = 0; k < 3; k++) { const a = Math.PI / 2 + (k - 1) * 0.7; on.place(put(x + Math.cos(a) * r * 1.02, h * 0.72, z + Math.sin(a) * r * 1.02, Math.PI / 2 - a), false).surface(7, 3, (u, v) => { const q = (u - 0.5) * 1.1, top = Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2)); return { p: [q, v * (1.2 + 0.55 * top), 0.04], m: [q, v] }; }, of(CLOTH, NAVY), [0, 0, -9]); } }
  // Two long banners beside the jail, on the ground of the wall.
  for (const s of [-1, 1]) on.place(put(s * 7.2, 0, -30.4, 0), false).surface(6, 6, (u, v) => ({ p: [(u - 0.5) * 2.6, 6.8 - v * 5.4 - (v > 0.99 ? 0.7 * (1 - Math.abs(u * 2 - 1)) : 0), 0.12 * Math.sin(u * 7 + v * 2)], m: [(u - 0.5) * 2.6, 6 - v * 5.4] }), of(CLOTH, NAVY), [0, 0, -40], true);
  // The garden between carpet and wall.
  for (const [a, r, k] of [[-1.5, 27.2, 0.95], [-0.98, 27.4, 0.9], [0.98, 27.4, 0.9], [1.5, 27.2, 0.95], [-2.05, 27.2, 0.9], [2.05, 27.2, 0.9]]) { const p = ring(a, r); bush(on, put(p[0], 0, p[2]), k, sides(12), a * 10 % 2 > 0 ? LEAF : MOSS); }
  // What they weave with: spools as tall as a house, and a needle whose blue thread runs through the carpet.
  spool(on, put(-25.6, 0, 9.5, 0.4), 2.6, 6, GOLD, sides(26)); spool(on, put(-24, 0, 15.2), 1.9, 4.2, SKY, sides(22)); spool(on, put(25.6, 0, 11), 2.5, 5.8, ROYAL, sides(26)); spool(on, put(24.2, 0, 16.4), 1.8, 3.8, IVORY, sides(22));
  const needle = put(-22.8, -0.4, -13.6, 0.4, 0.22, 0.30); on.place(needle, false).lathe([[0, 0], [0.17, 2.4], [0.23, 7], [0.32, 9.6], [0.30, 11.6], [0, 12.2]], sides(12), of(STEEL, [0.82, 0.86, 0.95])); on.place(on2(needle, put(0, 10.6, 0, 0, Math.PI / 2)), false); egg(on, [0, 0, 0], [0.14, 0.36, 0.72], of(CLOTH, NAVY), 10, 6);
  const eye = new Matrix4().copy(needle).multiply(put(0, 10.6, 0)), e = eye.elements, from: V3 = [e[12], e[13], e[14]], curve = (k: number): V3 => [from[0] - 3.2 * Math.sin(k * 3.1) + k * 1.2, from[1] * (1 - k) ** 1.7 - 0.4 * k, from[2] + 17 * k + 1.6 * Math.sin(k * 9)]; on.place(put(0, 0, 0), false).tube(Array.from({ length: sides(34) }, (_, i) => curve(i / (sides(34) - 1))), 0.13, 6, of(THREAD, ROYAL));
  // Behind the start: a chair as high as a gate, with a cushion, for the king.
  const chair = put(0, 0, 27.5, Math.PI); on.place(on2(chair, put(0, 1.1, 0.4))).block(4.6, 1.4, 3.4, 0.2, of(CLOTH, GOLD)); on.place(on2(chair, put(0, 2.1, 0.5))).block(4, 0.8, 3, 0.35, of(CLOTH, ROYAL)); on.place(on2(chair, put(0, 4.6, -1.2))).block(4.6, 6.2, 0.7, 0.3, of(CLOTH, ROYAL)); for (const s of [-1, 1]) { on.place(on2(chair, put(s * 2.2, 0, -1.2))).lathe([[0.3, 0], [0.32, 8], [0.42, 8.2], [0.3, 8.5]], 10, of(WOOD, GOLD)); egg(on, [0, 8.9, 0], [0.5, 0.5, 0.5], of(WOOD, GOLD), 12, 8); on.place(on2(chair, put(s * 2.2, 2.9, 0.5))).block(0.6, 0.5, 3, 0.2, of(WOOD, GOLD)); }
  return on.done();
}
