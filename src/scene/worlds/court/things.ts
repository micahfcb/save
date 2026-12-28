/** Everything that stands on the court, and the street around it. One mesh for the court, one for the street. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { BANNER, BRICK, BULB, GRID, LEAF, MURAL, PAINT, PANE, RUBBER, SHEET, SPEAKER, STEEL, STONE, WIRE, WOOD } from "./stuff.ts";

const TEAL = dye("#17c9bf"), CREAM = dye("#f3e7cf"), WHITE = dye("#f7f2e8"), INK = dye("#221c30"), PLUM = dye("#5b3a86"), YELLOW = dye("#f6bd27"), PINK = dye("#fa235c"), SKY = dye("#4f9fe0"), TIRE = dye("#2a2733"), PLANK = dye("#c98a4e"), GREY = dye("#8d8794"), IRON = dye("#4a4458"), CHROME = [0.86, 0.82, 0.84], GREEN = dye("#4d8a4a"), GLOW = [1.5, 0.95, 0.45];
const BRICKS = [dye("#713445"), dye("#412247"), dye("#874449"), dye("#392853"), dye("#5a3043")];
export const bouncyOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
/** Heading 0 looks along -z, and the front of a model along +z. */
const put = (x: number, y: number, z: number, heading = 0) => new Matrix4().makeRotationY(Math.PI - heading).setPosition(x, y, z);
const TURN = Math.PI * 2;
let rough = 1;
const corners = (n: number, least: number) => (rough === 1 ? n : Math.max(least, Math.round(n * rough)));

export function egg(on: Sewing, at: V3, size: V3, style: Style, nu = 12, nv = 8): void {
  on.surface(corners(nu, 6), corners(nv, 4), (u, v) => { const a = u * TURN, b = (v - 0.5) * Math.PI, c = Math.cos(b); return { p: [at[0] + Math.sin(a) * c * size[0], at[1] + Math.sin(b) * size[1], at[2] + Math.cos(a) * c * size[2]], m: [u * size[0] * 4, v * size[1] * 3] }; }, style, at);
}
export function torus(on: Sewing, at: V3, r: number, thick: number, style: Style, nu = 22, nv = 8, flat = 1): void {
  on.surface(corners(nu, 8), corners(nv, 5), (u, v) => { const a = u * TURN, b = v * TURN, q = r + Math.cos(b) * thick; return { p: [at[0] + Math.sin(a) * q, at[1] + Math.sin(b) * thick * flat, at[2] + Math.cos(a) * q], m: [a * r * 3, b * thick] }; }, style, at, true);
}
const roller = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** A flat picture in the plane of z, `m` from 0 to 1 or in meters. */
const sheet = (on: Sewing, x: number, y: number, z: number, w: number, h: number, style: Style, meters = false, nu = 1, nv = 1) => on.surface(nu, nv, (u, v) => ({ p: [x + (u - 0.5) * w, y + v * h, z], m: meters ? [x + (u - 0.5) * w, y + v * h] : [u, v] }), style, [x, y + h / 2, z - 9]);

function drum(on: Sewing, at: Matrix4, r: number, h: number, extra: number, sides: number): void {
  on.place(at); const q = (a: number, b: number): P2 => [a * r, b * h];
  const tint = extra % 2 ? PINK : TEAL;
  on.lathe([q(0,0),q(.92,0),q(1,.03),q(1,.08),q(.95,.10),q(.95,.70),q(1,.71),q(1,.75),q(.95,.77),q(.74,.86),q(.41,.89),q(.35,.90),q(.35,.99),q(0,1)], sides,
    i => of(PAINT, i===2 || i===11 || i===12 ? tint : i===4 ? INK : i===8 || i===9 ? CHROME : TIRE,extra));
  // Sloping bars of lacquer, interrupted by a toothy grin. Everything bounces as one.
  for (let i=0;i<4;i++) on.surface(sides,1,(u,v)=>{
    const a = u*TURN, y = .185 + .12*i + .07 * Math.sin(a*2) + .069*v;
    return { p: [Math.sin(a)*r*.97, h*y, Math.cos(a)*r*.97], m:[u,v] };
  },of(PAINT,i===1 ? YELLOW : tint,extra),[0,h/2,0]);
  for (const k of [-1,1]) {
    egg(on,[0,h*.944,k*r*.35],[r*.12,.089,.036],of(PAINT,INK,extra),8,5);
    egg(on,[0,h*.41,k*r*.94],[r*.54,h*.19,r*.084],of(PAINT,YELLOW,extra),12,8);
    for (const side of [-1,1]) egg(on,[side*r*.14,h*.465,k*r*1.016],[r*.055,.091,r*.03],of(PAINT,INK,extra),7,5);
    on.tube([[-.295*r,h*.386,k*r*1.016],[0,h*.336,k*r*1.03],[.295*r,h*.386,k*r*1.016]],.045,5,of(PAINT,INK,extra));
  }
}
function tires(on: Sewing, at: Matrix4, r: number, h: number, extra: number, fine: number): void {
  on.place(at); const n = 3, high = h / n; for (let i = 0; i < n; i++) { const y = high * (i + 0.5), x = 0.09 * Math.sin(i * 2.6); torus(on, [x, y, 0], r * 0.7, r * 0.3, of(RUBBER, i === 1 ? TEAL : TIRE, extra), Math.round(26 * fine), Math.round(10 * fine), (high * 0.5) / (r * 0.3)); torus(on, [x, y, 0], r * 0.99, 0.045, of(PAINT, i === 1 ? CREAM : TEAL, extra), Math.round(26 * fine), 5, 2); }
}
function bench(on: Sewing, at: Matrix4, w: number, d: number): void {
  for (const k of [-1, 1]) on.place(at.clone().multiply(new Matrix4().makeTranslation(k * (w / 2 - 0.5), 0.5, 0))).block(0.5, 1, d * 0.9, 0.08, of(STONE, GREY));
  for (let i = 0; i < 3; i++) on.place(at.clone().multiply(new Matrix4().makeTranslation(0, 1.14, (i - 1) * d * 0.33))).block(w, 0.22, d * 0.29, 0.06, of(WOOD, PLANK));
  // A forgotten cap and a bottle.
  on.place(at.clone().multiply(new Matrix4().makeTranslation(w * 0.3, 1.25, 0.1))); on.lathe([[0.34, 0], [0.34, 0.12], [0.26, 0.26], [0.1, 0.33], [0, 0.34]], 12, of(PAINT, PINK)); egg(on, [0, 0.03, 0.36], [0.27, 0.035, 0.26], of(PAINT, PINK), 9, 4); on.place(at.clone().multiply(new Matrix4().makeTranslation(-w * 0.3, 1.25, -0.1))); on.lathe([[0.16, 0], [0.17, 0.42], [0.08, 0.54], [0.08, 0.62], [0, 0.63]], 10, of(PAINT, SKY));
}
function crate(on: Sewing, at: Matrix4, w: number, h: number, extra: number): void {
  on.place(at); const t = 0.16; for (const [x, z, a] of [[0, w / 2, 0], [0, -w / 2, Math.PI], [w / 2, 0, Math.PI / 2], [-w / 2, 0, -Math.PI / 2]]) { on.place(at.clone().multiply(new Matrix4().makeRotationY(a).setPosition(x, 0, z))); on.surface(1, 1, (u, v) => ({ p: [(u - 0.5) * w, v * h, 0], m: [u, v] }), of(GRID, TEAL, extra), [0, h / 2, -9]); }
  on.place(at.clone().multiply(new Matrix4().makeTranslation(0, h, 0))); for (const [x, z, a, b] of [[0, w / 2, w + t * 2, t * 2], [0, -w / 2, w + t * 2, t * 2], [w / 2, 0, t * 2, w], [-w / 2, 0, t * 2, w]]) { on.place(at.clone().multiply(new Matrix4().makeTranslation(x, h - 0.08, z))); on.block(a, 0.24, b, 0.05, of(PAINT, TEAL, extra)); }
  // Old balls lie in it.
  on.place(at); for (const [x, z, c] of [[-0.5, 0.45, PLUM], [0.5, 0.3, PINK], [0.05, -0.5, YELLOW]] as const) egg(on, [x, h * 0.86, z], [0.58, 0.58, 0.58], of(RUBBER, c, extra), 12, 8);
}
/** A radio as large as a car. Its two loudspeakers beat with the music. */
function boombox(on: Sewing, at: Matrix4, w: number, h: number, d: number, fine: number): void {
  on.place(at.clone().multiply(new Matrix4().makeTranslation(0, h * 0.44, 0))).block(w, h * 0.82, d, 0.14, of(PAINT, PLUM)); on.place(at.clone().multiply(new Matrix4().makeTranslation(0, h * 0.72, d / 2))).block(w * 0.94, h * 0.18, 0.1, 0.03, of(STEEL, CHROME)); on.place(at);
  const n = Math.round(26 * fine); for (const k of [-1, 1]) { on.surface(n, 5, (u, v) => { const a = u * TURN, r = 0.8 * v; return { p: [k * w * 0.3 + Math.sin(a) * r, h * 0.36 + Math.cos(a) * r, d / 2 + 0.06 - 0.26 * (1 - v) * v * 2], m: [v, u] }; }, of(SPEAKER, k > 0 ? PINK : YELLOW), [0, 0, -9]); on.surface(n, 6, (u, v) => { const a = u * TURN, b = v * TURN, q = 0.86 + Math.cos(b) * 0.09; return { p: [k * w * 0.3 + Math.sin(a) * q, h * 0.36 + Math.cos(a) * q, d / 2 + 0.03 + Math.sin(b) * 0.09], m: [a, b] }; }, of(STEEL, CHROME), [0, 0, 0], true); }
  // The deck, the buttons, the handle and the aerial.
  on.place(at.clone().multiply(new Matrix4().makeTranslation(0, h * 0.34, d / 2 + 0.02))).block(w * 0.2, h * 0.34, 0.1, 0.05, of(PAINT, INK)); on.place(at); for (const k of [-1, 1]) on.surface(12, 1, (u, v) => ({ p: [k * 0.2 + Math.sin(u * TURN) * 0.13 * v, h * 0.36 + Math.cos(u * TURN) * 0.13 * v, d / 2 + 0.09], m: [u, v] }), of(PAINT, WHITE), [0, 0, -9]);
  [PINK, YELLOW, TEAL, SKY, CREAM].forEach((c, i) => { on.place(at.clone().multiply(new Matrix4().makeTranslation((i - 2) * w * 0.13, h * 0.72, d / 2 + 0.09))); on.block(w * 0.085, h * 0.08, 0.12, 0.03, of(PAINT, c)); }); on.place(at); on.tube([[-w * 0.4, h * 0.84, 0], [-w * 0.4, h * 1.02, 0], [-w * 0.34, h * 1.08, 0], [w * 0.34, h * 1.08, 0], [w * 0.4, h * 1.02, 0], [w * 0.4, h * 0.84, 0]], 0.11, 8, of(STEEL, CHROME)); on.tube([[w * 0.36, h * 0.84, -0.3], [w * 0.62, h * 1.9, -0.6]], 0.035, 5, of(STEEL, CHROME)); egg(on, [w * 0.62, h * 1.9, -0.6], [0.09, 0.09, 0.09], of(PAINT, PINK), 7, 5);
}
function hydrant(on: Sewing, at: Matrix4, r: number, h: number, sides: number): void {
  on.place(at); const q = (a: number, b: number): P2 => [a * r, b * h], c = of(PAINT, YELLOW); on.lathe([q(0.95, 0), q(1, 0.03), q(1, 0.09), q(0.7, 0.11), q(0.62, 0.16), q(0.6, 0.62), q(0.78, 0.65), q(0.78, 0.7), q(0.64, 0.73), q(0.58, 0.84), q(0.34, 0.93), q(0.16, 0.95), q(0.16, 1), q(0, 1.01)], sides, c);
  for (const [x, z, a] of [[0.66, 0, Math.PI / 2], [-0.66, 0, -Math.PI / 2], [0, 0.72, 0]]) { on.place(at.clone().multiply(new Matrix4().makeRotationY(a).setPosition(x * r, h * 0.48, z * r)).multiply(new Matrix4().makeRotationX(Math.PI / 2))); on.lathe([[0.26, 0], [0.27, 0.24], [0.33, 0.26], [0.33, 0.38], [0.12, 0.42], [0, 0.42]], corners(12, 8), of(PAINT, x ? PINK : TEAL)); } on.place(at); for (const k of [-1, 1]) egg(on, [k * 0.2, h * 0.78, r * 0.56], [0.09, 0.12, 0.05], of(PAINT, INK), 7, 5);
}
/** `fine`: how round things are, 1 is full. */
export function buildThings(spec: WorldSpec, fine: number): BufferGeometry {
  rough = fine < 0.5 ? 0.7 : 1; const on = new Sewing(), bouncy = bouncyOf(spec), sides = Math.round(24 * fine);
  for (const s of spec.solids) { const extra = bouncy.indexOf(s) + 1, r = s.shape.kind === "round" ? s.shape.r : 1, w = s.shape.kind === "box" ? s.shape.w : 2, d = s.shape.kind === "box" ? s.shape.d : 2, at = put(s.pos[0], 0, s.pos[2], s.turn); if (s.look === "drum") drum(on, at, r, s.h, extra, sides); else if (s.look === "tires") tires(on, at, r, s.h, extra, fine); else if (s.look === "bench") bench(on, at, w, d); else if (s.look === "crate") crate(on, at, w, s.h, extra); else if (s.look === "boombox") boombox(on, at, w, s.h, d, fine); else hydrant(on, at, r, s.h, sides); }
  rough = 1; return on.done();
}

type House = { x: number; z: number; w: number; d: number; h: number; brick: number; mural?: number; tank?: boolean; stairs?: boolean; shop?: readonly number[]; bare?: boolean };
/** A brick house. Its front looks to the middle of the court. */
function house(on: Sewing, o: House, roll: () => number, fine: number): void {
  const at = new Matrix4().makeRotationY(Math.atan2(-o.x, -o.z)).setPosition(o.x, 0, o.z), wall = of(BRICK, BRICKS[o.brick]), { w, d, h } = o, z = d / 2; on.place(at, false);
  on.surface(2, 3, (u, v) => ({ p: [(u - 0.5) * w, v * h, z], m: [(u - 0.5) * w, v * h] }), wall, [0, h / 2, -99]); for (const k of [-1, 1]) on.surface(2, 3, (u, v) => ({ p: [k * w / 2, v * h, (u - 0.5) * d], m: [(u - 0.5) * d, v * h] }), wall, [0, h / 2, 0]); on.surface(1, 1, (u, v) => ({ p: [(u - 0.5) * w, h - 0.02, (v - 0.5) * d], m: [u * w, v * d] }), of(STONE, IRON), [0, -9, 0]);
  const part = (x: number, y: number, zz: number, a: number, b: number, c: number, st: Style, edge = 0.1) => { on.place(at.clone().multiply(new Matrix4().makeTranslation(x, y, zz)), false).block(a, b, c, edge, st); };
  part(0, h + 0.1, z + 0.12, w + 0.9, 0.55, 0.9, of(STONE, CREAM)); part(0, h - 0.75, z + 0.06, w + 0.3, 0.3, 0.45, of(STONE, CREAM)); for (const k of [-1, 1]) part(k * (w / 2 + 0.1), h + 0.1, 0, 0.5, 0.55, d, of(STONE, CREAM));
  const floors = Math.max(2, Math.round((h - 5) / 4.1)), columns = Math.max(2, Math.round(w / 3.5)), step = w / columns; on.place(at, false);
  if (o.mural) { sheet(on, 0, h * 0.2, z + 0.05, w * 0.86, h * 0.66, of(MURAL, BRICKS[o.brick], o.mural)); }
  else for (let f = 0; f < floors; f++) for (let c = 0; c < columns; c++) { if (f === 0 && o.shop) continue; const x = (c + 0.5) * step - w / 2, y = 3.4 + f * ((h - 4.6) / floors), hh = 2.35, ww = 1.6, lit = roll() > 0.68 ? 1 : 0; on.place(at, false); sheet(on, x, y, z + 0.06, ww, hh, of(PANE, CREAM, lit)); part(x, y - 0.1, z + 0.16, ww + 0.5, 0.24, 0.42, of(STONE, CREAM), 0.05); if (fine > 0.5) part(x, y + hh + 0.12, z + 0.1, ww + 0.4, 0.3, 0.24, of(STONE, CREAM), 0.05); if (roll() > 0.8) { part(x, y + 0.16, z + 0.34, ww * 0.9, 0.34, 0.42, of(PAINT, PLUM), 0.05); on.place(at, false); for (let i = 0; i < 3; i++) egg(on, [x + (i - 1) * 0.45, y + 0.5, z + 0.36], [0.32, 0.3, 0.26], of(LEAF, i % 2 ? GREEN : PINK), 7, 5); } }
  if (o.shop) { on.place(at, false); sheet(on, -w * 0.14, 0.7, z + 0.08, w * 0.56, 2.9, of(PANE, CREAM, 1)); sheet(on, w * 0.32, 0.2, z + 0.08, 1.9, 3.5, of(PANE, WHITE, 0)); on.surface(Math.round(w), 2, (u, v) => ({ p: [(u - 0.5) * w * 0.94, 5 - v * 1.15, z + 0.1 + v * 2.1], m: [u * w * 0.35, 1] }), of(SHEET, o.shop, 1), [0, 0, 0]); }
  // An iron stairway zigzags over the front.
  if (o.stairs) for (let f = 1; f < floors; f++) { const y = 3.1 + f * ((h - 4.6) / floors), k = f % 2 ? 1 : -1, x = w * 0.16; part(x, y, z + 0.95, 5.2, 0.12, 1.7, of(PAINT, IRON), 0.03); on.place(at, false); for (const zz of [z + 1.75]) { on.tube([[x - 2.6, y + 1.05, zz], [x + 2.6, y + 1.05, zz]], 0.06, 5, of(PAINT, IRON)); for (let i = 0; i <= 6; i++) on.tube([[x - 2.6 + i * 0.866, y, zz], [x - 2.6 + i * 0.866, y + 1.05, zz]], 0.035, 4, of(PAINT, IRON)); } if (f > 1) on.tube([[x + k * 1.9, y, z + 1.3], [x - k * 1.6, y - (h - 4.6) / floors, z + 1.3]], 0.16, 4, of(PAINT, IRON)); }
  if (o.tank) { const tx = w * 0.18, r = 2.1; for (const a of [0.8, 2.3, 3.9, 5.4]) on.tube([[tx + Math.sin(a) * r * 0.9, h, Math.cos(a) * r * 0.9], [tx + Math.sin(a) * r * 0.8, h + 3, Math.cos(a) * r * 0.8]], 0.14, 5, of(PAINT, IRON)); on.place(at.clone().multiply(new Matrix4().makeTranslation(tx, h + 2.8, 0)), false).lathe([[0, 0], [r, 0], [r * 1.02, 0.1], [r, 3.7], [r * 1.18, 3.72], [r * 0.5, 5.2], [0, 5.6]], Math.round(20 * fine), (i) => (i > 2 ? of(PAINT, IRON) : of(WOOD, PLANK))); for (const y of [0.7, 1.9, 3.1]) torus(on, [0, y, 0], r * 1.01, 0.06, of(STEEL, GREY), 20, 4); }
  if (!o.tank && !o.bare) { part(-w * 0.22, h + 1, -d * 0.1, 1.7, 1.9, 1.5, wall); on.place(at.clone().multiply(new Matrix4().makeTranslation(w * 0.24, h, 0)), false).tube([[0, 0, 0], [0, 3.6, 0]], 0.06, 4, of(PAINT, IRON)); for (let i = 0; i < 3; i++) on.tube([[-1 + i * 0.2, 2.4 + i * 0.5, 0], [1 - i * 0.2, 2.4 + i * 0.5, 0]], 0.045, 4, of(PAINT, IRON)); }
}
const HOUSES: House[] = [
  { x: -37, z: -21, w: 13, d: 9, h: 20, brick: 0, mural: 3 }, { x: -26.5, z: -36.5, w: 13, d: 9, h: 9.5, brick: 2, bare: true }, { x: -8, z: -41, w: 13.5, d: 9, h: 22.5, brick: 1, tank: true }, { x: 7.5, z: -40.5, w: 14, d: 9, h: 16.5, brick: 3, mural: 1 }, { x: 21.5, z: -36, w: 13, d: 9, h: 20.5, brick: 4, stairs: true, tank: true }, { x: 34, z: -24.5, w: 14, d: 9, h: 16, brick: 0, mural: 2 },
  { x: 41, z: -8.5, w: 13, d: 9, h: 22, brick: 2, tank: true }, { x: 42, z: 7, w: 14, d: 9, h: 15, brick: 1, shop: TEAL }, { x: 36.5, z: 22, w: 14, d: 9, h: 19, brick: 3, stairs: true }, { x: -41, z: -9, w: 13, d: 9, h: 15.5, brick: 3, shop: PINK }, { x: -42, z: 6.5, w: 14, d: 9, h: 20, brick: 4, stairs: true, tank: true }, { x: -36.5, z: 22, w: 14, d: 9, h: 16, brick: 2, mural: 2 },
  { x: 24, z: 36, w: 15, d: 9, h: 17, brick: 0 }, { x: 8, z: 42, w: 15, d: 9, h: 20, brick: 2, mural: 3 }, { x: -8.5, z: 42, w: 15, d: 9, h: 16, brick: 1, tank: true }, { x: -24, z: 36, w: 15, d: 9, h: 19, brick: 4, stairs: true },
];
/** From here on, on both sides, the wire fence stands. In front there is only a low wall, so that nothing hides the heroes. */
const OPEN = 0.95;
export function buildStreet(fine: number): BufferGeometry {
  rough = fine < 0.6 ? 0.76 : 1; const on = new Sewing(), roll = roller(4711), one = new Matrix4(), R = 24.2; for (const h of HOUSES) house(on, h, roll, fine);
  // The fence, its posts and rails, and a low wall below it. Angle 0 is in front (+z).
  on.place(one, false); const ring = (y0: number, y1: number, from: number, to: number, r: number, st: Style, n: number) => on.surface(n, 1, (u, v) => { const a = from + (to - from) * u; return { p: [Math.sin(a) * r, y0 + (y1 - y0) * v, Math.cos(a) * r], m: [a * r, y0 + (y1 - y0) * v] }; }, st, [0, 0, 0]);
  ring(0.7, 6.4, OPEN, TURN - OPEN, R, of(WIRE, GREY), 64); for (const y of [0.75, 3.5, 6.4]) on.tube(Array.from({ length: 49 }, (_, i): V3 => { const a = OPEN + (TURN - OPEN * 2) * (i / 48); return [Math.sin(a) * R, y, Math.cos(a) * R]; }), 0.07, corners(6, 4), of(STEEL, GREY)); for (let i = 0; i <= 24; i++) { const a = OPEN + (TURN - OPEN * 2) * (i / 24), x = Math.sin(a) * R, z = Math.cos(a) * R; on.tube([[x, 0, z], [x, 6.6, z]], 0.12, corners(8, 6), of(STEEL, GREY)); egg(on, [x, 6.7, z], [0.17, 0.17, 0.17], of(PAINT, YELLOW), 7, 5); }
  // Four curved fence pieces, made with the same lettering on both sides of the street.
  for (const [angle, which] of [[.691,0],[-.691,1],[1.66,2],[-1.66,2]]) {
    on.surface(16,1,(u,v) => {
      const a = Math.PI + angle - (u-.5)*.85;
      return { p: [Math.sin(a)*(R-.29), .76 + v*5.47, Math.cos(a)*(R-.29)], m:[u,v] };
    },of(BANNER,WHITE,which));
  }
  on.lathe([[R - 0.4, 0], [R - 0.36, 0.62], [R - 0.28, 0.72], [R + 0.3, 0.72], [R + 0.4, 0]], 72, of(STONE, dye("#332547")));
  // Painted stripes on the low wall in front.
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.19; on.surface(4, 1, (u, v) => { const b = a + (u - 0.5) * 0.1; return { p: [Math.sin(b) * (R - 0.4), 0.05 + v * 0.58, Math.cos(b) * (R - 0.4)], m: [u, v] }; }, of(PAINT, [PINK, YELLOW, TEAL][i % 3]), [0, 0, 0]); }
  // Lamps on two high posts, and a string of bulbs from one to the other over the back.
  const posts: V3[] = [[-23, 11, -10], [-13.5, 11, -21], [13.5, 11, -21], [23, 11, -10]]; for (const [x, y, z] of posts) { on.tube([[x, 0, z], [x, y, z]], 0.14, corners(8, 6), of(PAINT, IRON)); on.place(put(x, y, z, Math.atan2(-x, z)), false).block(1.7, 0.7, 0.5, 0.1, of(PAINT, IRON)); on.place(put(x, y, z, Math.atan2(-x, z)).multiply(new Matrix4().makeTranslation(0, 0, 0.28)), false).block(1.4, 0.5, 0.06, 0.02, of(BULB, GLOW)); on.place(one, false); }
  for (let k = 0; k < 3; k++) { const p = posts[k], q = posts[k + 1], n = 11, at = (t: number): V3 => [p[0] + (q[0] - p[0]) * t, 10.6 - 2.1 * Math.sin(t * Math.PI), p[2] + (q[2] - p[2]) * t]; on.tube(Array.from({ length: n + 1 }, (_, i) => at(i / n)), 0.035, 4, of(PAINT, IRON)); for (let i = 1; i < n; i++) { const b = at(i / n); egg(on, [b[0], b[1] - 0.22, b[2]], [0.17, 0.21, 0.17], of(BULB, [GLOW, [1.3, 0.55, 0.62], [0.5, 1.05, 1.05]][i % 3]), 7, 5); } }
  // Washing between two houses, and a pair of sneakers over the wire.
  const line = (p: V3, q: V3) => on.tube([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.8, (p[2] + q[2]) / 2], q], 0.03, 4, of(PAINT, IRON)); line([-31, 14, -20], [-14, 13, -34]); [SKY, PINK, WHITE, YELLOW, TEAL].forEach((c, i) => { const t = 0.16 + i * 0.165, x = -31 + 17 * t, y = 13.6 - 0.9 * Math.sin(t * Math.PI), z = -20 - 14 * t; on.surface(3, 4, (u, v) => ({ p: [x + (u - 0.5) * 1.3, y - (1 - v) * 1.9, z - (u - 0.5) * 1.2], m: [u, v] }), of(SHEET, c, i % 2), [0, 0, 0]); });
  for (const k of [-1, 1]) { const x = 4 + k * 0.32, y = 6.9; on.tube([[4, 8.6, -20.4], [x, y + 0.5, -20.4]], 0.03, 4, of(PAINT, WHITE)); on.place(new Matrix4().makeRotationZ(-1.25 * k).setPosition(x, y, -20.4), false); egg(on, [0, 0, 0], [0.5, 0.2, 0.2], of(PAINT, k > 0 ? PINK : SKY), 10, 6); egg(on, [-0.22, 0.2, 0], [0.2, 0.24, 0.17], of(PAINT, k > 0 ? PINK : SKY), 8, 6); on.block(1, 0.1, 0.38, 0.03, of(PAINT, WHITE)); on.place(one, false); }
  // Trees in boxes and bins behind the fence.
  for (const [x, z, h] of [[-27, -16, 6.4], [28, -15, 7], [-28.5, 13, 6.2], [29, 13.5, 6.6], [17, 29, 5.6], [-16, 29.5, 6]]) { on.tube([[x, 0, z], [x + 0.2, h * 0.4, z], [x, h * 0.72, z]], (v) => 0.36 - 0.14 * v, 7, of(WOOD, dye("#6a4a3c"))); for (let i = 0; i < (fine < 0.6 ? 5 : 8); i++) { const a = i * 2.4, r = 1.6 * Math.sqrt(i / 7); egg(on, [x + Math.sin(a) * r, h * 0.82 + 0.9 * Math.cos(i * 1.7), z + Math.cos(a) * r], [1.5, 1.25, 1.5], of(LEAF, i % 3 ? GREEN : dye("#7a9a3e")), 9, 6); } }
  rough = 1; return on.done();
}
