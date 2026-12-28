/** Everything that stands on the roof, the wall around it, and the towers of the town. Two meshes: the roof, and the ring of towers. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { CYAN, LEMON, MINT, PINK, ROOF, VIOLET, WHITE } from "./light.ts";
import { accents, backing, surround } from "./marquee.ts";
import { BOLT, DRAWN, type Line, type Sign } from "./signs.ts";
import { BRICK, GUM, HOUSE, LAMP, METAL, PAINT, WOOD } from "./stuff.ts";

const SLATE = dye("#4a5a86"), STEEL = dye("#8f9ec4"), DARK = dye("#262a44"), TEAL = dye("#1fb0a4"), PLANK = dye("#9a6f8c"), TILE = dye("#7a5a9c"), CREAM = dye("#d8d2e8"), MOSS = dye("#3f8f7a"), WARM = dye("#ffc670"), CLAYPOT = dye("#a8688c"), BRASS = dye("#d9b25a");
const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z), then = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);
/** A solid's turn is a heading. Its front looks along +z here. */
const placeOf = (s: Solid) => put(s.pos[0], 0, s.pos[2], -s.turn);
/** On a weak device all round things have fewer sides. From the camera of the game nobody sees it. */
class Rough extends Sewing {
  override lathe(...[line, sides, style, meter]: Parameters<Sewing["lathe"]>): this { return super.lathe(line, Math.max(6, Math.round(sides * 0.55)), style, meter); }
  override tube(...[line, r, sides, style, closed]: Parameters<Sewing["tube"]>): this { return super.tube(line.length > 12 ? line.filter((_, i) => i % 2 === 0 || i === line.length - 1) : line, r, Math.max(3, sides - 2), style, closed); }
  /** The round edges of a small block are below one pixel, so it gets six plain faces. */
  override block(...[w, h, d, edge, style]: Parameters<Sewing["block"]>): this {
    if (edge > 0.05) return super.block(w, h, d, edge, style);
    const half = [w / 2, h / 2, d / 2];
    for (const a of [0, 1, 2]) for (const side of [-1, 1]) super.surface(1, 1, (u, v) => { const p: V3 = [0, 0, 0]; p[a] = side * half[a]; p[(a + 1) % 3] = (2 * u - 1) * half[(a + 1) % 3]; p[(a + 2) % 3] = (2 * v - 1) * half[(a + 2) % 3]; return { p, m: a === 0 ? [p[2], p[1]] : [p[0], a === 1 ? p[2] : p[1]] }; }, style);
    return this;
  }
}

const drum = (on: Sewing, at: Matrix4, r: number, h: number, style: Style, sides = 16, y = 0): void => { on.place(at).lathe([[r, y], [r, y + h - 0.05], [r - 0.05, y + h], [0.001, y + h]], sides, style); };
function tank(on: Sewing, at: Matrix4, s: number): void {
  for (const [x, z] of [[-1.25, -1.25], [1.25, -1.25], [1.25, 1.25], [-1.25, 1.25]]) { on.place(then(at, put(x * s, 1.3 * s, z * s))).block(0.24 * s, 2.6 * s, 0.24 * s, 0.03, of(METAL, SLATE)); on.place(at).tube([[x * s, 0.3 * s, z * s], [-z * s, 2.3 * s, x * s]], 0.05 * s, 5, of(METAL, SLATE)); }
  on.place(then(at, put(0, 2.65 * s, 0))).block(3.5 * s, 0.22 * s, 3.5 * s, 0.05, of(WOOD, PLANK));
  on.place(at).lathe([[1.85 * s, 2.76 * s], [1.95 * s, 4 * s], [1.85 * s, 5.5 * s]], 26, of(WOOD, PLANK), (t, run) => [t * 12, run]); on.lathe([[2.15 * s, 5.42 * s], [1.5 * s, 6.1 * s], [0.14 * s, 7 * s], [0.001, 7.1 * s]], 26, of(METAL, TILE)); for (const y of [3.05, 3.9, 4.8]) on.lathe([[1.97 * s, y * s - 0.05], [2.01 * s, y * s], [1.97 * s, y * s + 0.05]], 26, of(METAL, STEEL));
}
function vent(on: Sewing, at: Matrix4): void { on.place(at).lathe([[0.72, 0], [0.62, 0.14], [0.42, 0.22], [0.42, 0.62], [0.9, 0.72], [0.95, 0.86], [0.7, 1.14], [0.3, 1.27], [0.001, 1.3]], 20, of(METAL, STEEL)); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; on.place(then(at, put(Math.cos(a) * 0.44, 0.45, Math.sin(a) * 0.44, -a))).block(0.05, 0.36, 0.13, 0.01, of(METAL, SLATE)); } }
function cooler(on: Sewing, at: Matrix4): void {
  for (const x of [-1.2, 1.2]) on.place(then(at, put(x, 0.12, 0))).block(0.3, 0.24, 1.7, 0.03, of(METAL, DARK)); on.place(then(at, put(0, 0.95, 0))).block(3.1, 1.42, 1.9, 0.09, of(METAL, dye("#7f8fbe")));
  for (const x of [-0.75, 0.75]) { const fan = then(at, put(x, 1.67, 0)); on.place(fan).lathe([[0.62, 0], [0.62, 0.07], [0.54, 0.07], [0.54, 0.01], [0.001, 0.01]], 20, (i) => of(METAL, i > 2 ? DARK : STEEL)); for (let k = 0; k < 4; k++) on.place(then(fan, put(0, 0.045, 0, k * Math.PI / 4 + 0.2))).block(1.06, 0.022, 0.03, 0.005, of(METAL, STEEL)); }
  for (let i = 0; i < 6; i++) on.place(then(at, put(-0.1, 0.52 + i * 0.16, 0.96))).block(2.3, 0.05, 0.05, 0.01, of(METAL, SLATE)); on.place(then(at, put(1.32, 1.2, 0.97))).block(0.16, 0.16, 0.05, 0.01, of(LAMP, MINT));
}
/** A billboard on two fat springs: what is teal is bouncy. */
function billboard(on: Sewing, at: Matrix4, n: number): void {
  for (const x of [-1.6, 1.6]) { on.place(then(at, put(x, 0.08, 0))).block(0.9, 0.16, 0.9, 0.04, of(METAL, DARK, n)); const coil: V3[] = Array.from({ length: 34 }, (_, i) => { const a = i / 33 * Math.PI * 7; return [x + Math.cos(a) * 0.3, 0.16 + i / 33 * 0.72, Math.sin(a) * 0.3]; }); on.place(at).tube(coil, 0.07, 6, of(GUM, TEAL, n)); }
  on.place(then(at, put(0, 1.75, 0))).block(5.1, 1.75, 0.34, 0.1, of(GUM, TEAL, n)); for (const z of [0.2, -0.2]) on.place(then(at, put(0, 1.75, z))).block(4.7, 1.38, 0.08, 0.03, of(PAINT, DARK, n));
}
function hut(on: Sewing, at: Matrix4): void {
  on.place(then(at, put(0, 1.9, 0))).block(4.4, 3.8, 3.6, 0.05, of(BRICK, TILE)); on.place(then(at, put(0, 3.95, 0))).block(4.8, 0.3, 4, 0.08, of(PAINT, CREAM)); on.place(then(at, put(-0.9, 1.25, 1.83))).block(1.5, 2.5, 0.12, 0.04, of(PAINT, CREAM)); on.place(then(at, put(-0.9, 1.2, 1.88))).block(1.2, 2.25, 0.1, 0.03, of(METAL, TEAL)); on.place(then(at, put(-0.5, 1.15, 1.97))).block(0.09, 0.3, 0.08, 0.02, of(METAL, BRASS));
  on.place(then(at, put(1.2, 1.7, 1.83))).block(1.2, 1.2, 0.12, 0.03, of(PAINT, CREAM)); for (const x of [-0.26, 0.26]) for (const y of [-0.26, 0.26]) on.place(then(at, put(1.2 + x, 1.7 + y, 1.88)), false).block(0.45, 0.45, 0.08, 0.01, of(LAMP, WARM)); on.place(then(at, put(-0.9, 2.85, 2.1, 0, 0.5))).block(1.9, 0.08, 0.8, 0.02, of(METAL, PINK)); on.place(then(at, put(1.5, 4.5, -0.9))).block(0.5, 0.9, 0.5, 0.05, of(METAL, STEEL)); drum(on, then(at, put(1.5, 4.95, -0.9)), 0.42, 0.14, of(METAL, SLATE), 12);
}
function mast(on: Sewing, at: Matrix4): void {
  on.place(at).lathe([[0.8, 0], [0.8, 0.3], [0.6, 0.38], [0.001, 0.38]], 14, of(PAINT, CREAM)); for (const [x, z] of [[-0.42, -0.24], [0.42, -0.24], [0, 0.48]]) on.tube([[x, 0.3, z], [x * 0.14, 8.6, z * 0.14]], 0.055, 5, of(METAL, STEEL)); for (let i = 0; i < 9; i++) { const y = 0.9 + i * 0.86, k = 1 - y / 10; on.tube([[-0.42 * k, y, -0.24 * k], [0.42 * k, y + 0.42, -0.24 * k], [0, y + 0.84, 0.48 * k], [-0.42 * k, y + 0.86, -0.24 * k]], 0.03, 4, of(METAL, SLATE)); }
  on.place(then(at, put(0, 8.75, 0)), false).lathe([[0.001, -0.2], [0.17, -0.12], [0.2, 0], [0.12, 0.16], [0.001, 0.22]], 10, of(LAMP, CYAN)); const dish = then(at, put(0.42, 4.7, 0.3, 0.7, -0.9)); on.place(dish).lathe([[0.001, 0], [0.5, 0.1], [0.9, 0.36], [0.94, 0.36], [0.5, 0.03], [0.001, -0.05]], 18, of(METAL, CREAM)); on.tube([[0, 0, 0], [0, 0.75, 0]], 0.03, 5, of(METAL, SLATE));
}
function chimney(on: Sewing, at: Matrix4): void { on.place(then(at, put(0, 1.6, 0))).block(2.4, 3.2, 2.4, 0.05, of(BRICK, dye("#8a5f94"))); on.place(then(at, put(0, 3.3, 0))).block(2.75, 0.26, 2.75, 0.06, of(PAINT, CREAM)); for (const x of [-0.55, 0.55]) on.place(then(at, put(x, 3.42, 0.1))).lathe([[0.36, 0], [0.3, 0.7], [0.36, 0.75], [0.36, 0.85], [0.25, 0.85], [0.25, 0.4], [0.001, 0.4]], 14, of(PAINT, CLAYPOT)); }
/** The foot of a big bulb: stone, a ring of brass, and a black neck. The glass is in bulbs.ts. */
function foot(on: Sewing, at: Matrix4): void { on.place(at).lathe([[1.02, 0], [1.02, 0.2], [0.86, 0.32], [0.7, 0.36], [0.62, 0.74], [0.72, 0.82], [0.72, 0.94], [0.58, 1.02], [0.001, 1.02]], 22, (i) => of(i > 3 && i < 7 ? METAL : PAINT, i > 3 && i < 7 ? BRASS : dye("#55628f"))); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; on.place(then(at, put(Math.cos(a) * 0.88, 0.32, Math.sin(a) * 0.88))).lathe([[0.07, 0], [0.07, 0.06], [0.001, 0.08]], 6, of(METAL, BRASS)); } }
function plant(on: Sewing, at: Matrix4, s: number, seed: number): void { on.place(at).lathe([[0.34 * s, 0], [0.48 * s, 0.6 * s], [0.52 * s, 0.6 * s], [0.52 * s, 0.7 * s], [0.42 * s, 0.7 * s], [0.4 * s, 0.6 * s], [0.001, 0.6 * s]], 14, of(PAINT, CLAYPOT)); for (let i = 0; i < 9; i++) { const a = i * 2.4 + seed, l = (0.9 + 0.5 * ((i * 7) % 5) / 5) * s, out = 0.35 + 0.5 * ((i * 3) % 4) / 4; on.place(at).surface(2, 5, (u, v) => { const w = Math.sin(Math.min(1, v * 1.15) * Math.PI) * 0.13 * s * (u - 0.5) * 2, r = v * v * out * l; return { p: [Math.cos(a) * r - Math.sin(a) * w, 0.6 * s + v * l * (1 - 0.25 * v * out), Math.sin(a) * r + Math.cos(a) * w], m: [u, v] }; }, of(PAINT, MOSS), [0, 0.4 * s, 0], true); } }

export const POLES: readonly V3[] = [[-14.4, 6.5, 4.4], [14.4, 6.5, 4.4]];
/** The height of the wire over the middle, where the third bulb glides. It hangs through a little. */
export const wireAt = (x: number): number => POLES[0][1] - 0.45 * (1 - (x / POLES[0][0]) ** 2);

export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry {
  const on = low ? new Rough() : new Sewing(); let bounce = 0;
  for (const s of spec.solids) { const at = placeOf(s); accents(on, at, s.look, low); if (s.look === "tank") tank(on, at, 1); else if (s.look === "vent") vent(on, at); else if (s.look === "cooler") cooler(on, at); else if (s.look === "sign") billboard(on, at, ++bounce); else if (s.look === "hut") hut(on, at); else if (s.look === "mast") mast(on, at); else if (s.look === "chimney") chimney(on, at); else if (s.look === "socket") foot(on, at); }
  // The wire of the cable car.
  for (const [x, y, z] of POLES) { on.place(put(x, 0, z)).lathe([[0.42, 0], [0.42, 0.16], [0.16, 0.26], [0.11, 0.4], [0.09, y - 0.1], [0.2, y], [0.2, y + 0.18], [0.001, y + 0.24]], 12, of(METAL, STEEL)); }
  on.place(put(0, 0, 0), false).tube(Array.from({ length: 25 }, (_, i): V3 => { const x = -14.4 + i * 1.2; return [x, wireAt(x), 4.4]; }), 0.045, 4, of(METAL, DARK));
  // The wall around the roof with a rail, and pipes, plants and boxes before it.
  const wall = 60; for (let i = 0; i < wall; i++) { const a = i / wall * 6.283, x = Math.sin(a) * ROOF, z = -Math.cos(a) * ROOF; on.place(put(x, 0.5, z, -a)).block(ROOF * 6.283 / wall + 0.05, 1, 0.5, 0.04, of(BRICK, dye("#6a5b9a"))); if (i % 2 === 0) on.place(put(x, 1.05, z, -a)).block(ROOF * 12.57 / wall + 0.1, 0.16, 0.72, 0.05, of(PAINT, CREAM)); }
  const rim = (a: number, r = ROOF - 1.3): [number, number] => [Math.sin(a) * r, -Math.cos(a) * r];
  for (const [a, s] of [[0.62, 1.3], [0.7, 0.9], [-0.95, 1.2], [1.75, 1.2], [1.82, 0.85], [-2.1, 1.2], [-2.19, 0.9], [2.7, 1.1], [-2.9, 1.2]] as const) { const [x, z] = rim(a); plant(on, put(x, 0, z), s, a * 9); }
  for (const [a, kind] of [[-0.5, 0], [0.98, 0], [-1.3, 1], [1.32, 1], [2.2, 0], [-2.5, 0], [2.95, 1]] as const) { const [x, z] = rim(a, ROOF - 2.2), at = put(x, 0, z, -a); if (kind) { tank(on, at, 0.62); } else cooler(on, at); }
  for (const [from, to] of [[0.35, 0.95], [-0.88, -0.42], [1.5, 2.1], [-2, -1.45]] as const) for (const [y, r] of [[0.3, 0.13], [0.62, 0.09]]) on.place(put(0, 0, 0)).tube(Array.from({ length: 9 }, (_, i): V3 => { const [x, z] = rim(from + (to - from) * i / 8, ROOF - 0.45); return [x, y, z]; }), r, 6, of(METAL, r > 0.1 ? STEEL : BRASS));
  if (!low) for (const a of [-0.28, 0.3, 1.1, -1.6, 2.4]) { const [x, z] = rim(a, ROOF - 1.6); vent(on, put(x, 0, z)); }
  return on.done();
}
/** The scaffolds of the large signs belong to the ring too. */
export function buildTown(signs: readonly Sign[], low: boolean): BufferGeometry {
  const on = low ? new Rough() : new Sewing(); let seed = 11; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, colors = [dye("#3a3f78"), dye("#4b3a80"), dye("#2f4a78"), dye("#56407e"), dye("#364a86")];
  let number = 1; for (const [far, many, low_, more] of [[39, 17, 5, 9], [53, 19, 12, 17]] as const) for (let i = 0; i < many; i++) {
    const a = (i + (far > 45 ? 0.5 : 0) + (roll() - 0.5) * 0.35) / many * 6.283, w = 6 + roll() * 4.5, d = 6 + roll() * 3, behind = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.33 && far < 45, h = behind ? 2.5 : low_ + roll() * more, r = far + roll() * 5, at = put(Math.sin(a) * r, 0, -Math.cos(a) * r, -a + (roll() - 0.5) * 0.3), color = colors[Math.floor(roll() * 5)], own = number++, DEEP = 20;
    const wall = (x: number, z: number, turn: number, wide: number) => on.place(then(at, put(x, 0, z, turn)), false).surface(1, 1, (u, v) => ({ p: [(u - 0.5) * wide, -DEEP + v * (h + DEEP), 0], m: [u * Math.round(wide / 1.55) * 1.55, v * Math.round((h + DEEP) / 2.1) * 2.1] }), of(HOUSE, color, own), [0, 0, -9]);
    wall(0, d / 2, 0, w); wall(w / 2, 0, Math.PI / 2, d); wall(-w / 2, 0, -Math.PI / 2, d); on.place(then(at, put(0, h, 0)), false).block(w + 0.5, 0.5, d + 0.5, 0.1, of(PAINT, color));
    const top = roll(); if (top < 0.35) tank(on, then(at, put((roll() - 0.5) * w * 0.4, h, 0)), 0.8); else if (top < 0.65) { on.place(then(at, put(0, h, 0)), false).block(w * 0.55, 3, d * 0.55, 0.1, of(PAINT, color)); on.tube([[0, 1.5, 0], [0, 6, 0]], 0.09, 4, of(METAL, STEEL)); on.place(then(at, put(0, h + 6, 0)), false).lathe([[0.001, -0.2], [0.22, 0], [0.001, 0.25]], 6, of(LAMP, roll() < 0.5 ? CYAN : PINK)); }
  }
  for (const sign of signs) backing(on,sign,low);
  // Scaffolds behind the signs on the edge of the roof.
  for (const s of signs) if (s.at[1] > 3 && Math.hypot(s.at[0], s.at[2]) < 34) { const w = s.size * 0.8, at = put(s.at[0], 0, s.at[2], s.turn); for (const x of [-w, 0, w]) on.place(at, false).tube([[x, -6, -0.3], [x, s.at[1] + s.size * 0.7, -0.3]], 0.09, 5, of(METAL, SLATE)); for (const y of [s.at[1] - s.size * 0.6, s.at[1], s.at[1] + s.size * 0.6]) on.place(at, false).tube([[-w * 1.15, y, -0.3], [w * 1.15, y, -0.3]], 0.07, 5, of(METAL, SLATE)); }
  return on.done();
}
/** Where all signs hang. The four quarters of the town get their light back with the four bulbs: left, right, middle, all around. */
export function signsOf(spec: WorldSpec): Sign[] {
  const list: Sign[] = [], hang = (what: string, a: number, r: number, y: number, size: number, group: number) => list.push({ at: [Math.sin(a) * r, y, -Math.cos(a) * r], turn: -a, size, group, lines: DRAWN[what] });
  hang("cloud", 0, 30.4, 14.38, 4.93, 2); hang("star", 0.42, 30.5, 8.6, 2.1, 1); hang("moon", -0.44, 30.5, 9.4, 2.2, 0); hang("fish", -0.8, 31, 7.2, 2.3, 0); hang("cone", 0.8, 31, 7.4, 2.2, 1); hang("umbrella", -1.2, 32, 8.8, 2.4, 0); hang("planet", 1.2, 32, 8.8, 2.4, 1); hang("shoe", 1.62, 31, 7, 2.4, 1); hang("cactus", -1.62, 31, 7.2, 2.3, 0); hang("cup", 2.05, 32, 7.4, 2.2, 1); hang("rocket", -2.05, 32, 8, 2.4, 0); hang("note", 2.6, 32, 7.6, 2.1, 3); hang("star", -2.6, 32, 8, 2, 3); hang("moon", 3.1, 33, 8.6, 2.2, 3);
  list.forEach((sign,i) => surround(sign, i === 0));
  // Arrows and a frame on the springy billboards. They show the way to the jail.
  for (const s of spec.solids) { if (s.look !== "sign") continue; const back = s.pos[0] < 0 ? 1 : -1; for (const side of [1, -1]) { const turn = -s.turn + (side < 0 ? Math.PI : 0), dir = back * side; list.push({ at: [s.pos[0] + Math.sin(turn) * 0.18, 1.75, s.pos[2] + Math.cos(turn) * 0.18], turn, size: 1, group: s.pos[0] < 0 ? 0 : 1, lines: [{ points: [[-2.2, -0.56], [2.2, -0.56], [2.2, 0.56], [-2.2, 0.56]], color: MINT, closed: true, thick: 1.03 }, ...[-1.2, 0, 1.2].map((x): Line => ({ points: [[x - 0.22 * dir, 0.32], [x + 0.22 * dir, 0], [x - 0.22 * dir, -0.32]], color: x ? CYAN : WHITE, chase: 2 + Math.sign(x) * dir, thick:1.44 }))] }); } }
  const h = spec.solids.find((s) => s.look === "hut"); if (h) list.push({ at: [h.pos[0] + Math.sin(-h.turn) * 1.4, 4.95, h.pos[2] + Math.cos(-h.turn) * 1.4], turn: -h.turn, size: 0.9, group: 1, lines: [{ points: BOLT, color: LEMON, closed: true }, { points: [[-1.5, -0.7], [-1.5, 0.7]], color: VIOLET }, { points: [[1.5, -0.7], [1.5, 0.7]], color: VIOLET }] });
  return list;
}
/** The frame of this picture: two glass tubes on the wall all around, cyan and violet. They lie flat, so they are drawn as a ring of short lines. */
export function railOf(): Sign[] {
  const n = 48, out: Sign[] = []; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 6.283, half = ROOF * Math.PI / n + 0.02; out.push({ at: [Math.sin(a) * (ROOF - 0.42), 0.86, -Math.cos(a) * (ROOF - 0.42)], turn: -a, size: 1, group: Math.cos(a) < -0.4 ? 3 : Math.abs(Math.sin(a)) < 0.35 ? 2 : Math.sin(a) < 0 ? 0 : 1, lines: [{ points: [[-half, 0], [half, 0]] as P2[], color: i % 8 < 4 ? CYAN : VIOLET, thick: 1.1 }, { points: [[-half, -0.34], [half, -0.34]] as P2[], color: PINK, thick: 0.7 }] }); } return out;
}
