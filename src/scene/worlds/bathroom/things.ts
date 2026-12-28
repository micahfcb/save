/** Everything that stands on the tiles, and the giant room around them. One mesh for the arena, one for the room. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { BOWL, DRAINS } from "../../../worlds/bathroom.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { ROOM, WINDOW } from "./light.ts";
import { BASIN, CHINA, CISTERN, DUCK, BRASS, CHAIN, CLOTH, FOAM, GLAZE, HANDLE, KNOT, LEVEL, PANE, PAPER, RUBBER, SOAP, WALL, WATER } from "./wet.ts";

const GOLD = [0.98, 0.60, 0.30], WHITE = dye("#f4efe6"), CREAM = dye("#efe3cd"), TEAL = dye("#1fa79f"), YELLOW = dye("#f7c21c"), BEAK = dye("#f07a1c"), INK = dye("#1b1a24"), PINK = dye("#ef7fa8"), LILAC = dye("#a78be0"), MINT = dye("#a9dcc9"), AQUA = dye("#6cc4cf"), SKY = dye("#6fb1ea"), LIME = dye("#a5d162"), ROSE = dye("#e8568c");
export const bouncyOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
/** Where a chain hangs from. */
export const ANCHOR = 4.75;
const HANG = 2.95;
const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
/** Heading 0 looks along -z, and the front of a model along +z. */
const put = (x: number, y: number, z: number, heading = 0, lean = 0, size = 1) => new Matrix4().makeRotationY(Math.PI - heading).multiply(new Matrix4().makeRotationX(lean)).scale({ x: size, y: size, z: size } as never).setPosition(x, y, z);
const TURN = Math.PI * 2, bend = (v: number, k: number) => Math.sign(v) * Math.abs(v) ** k;

/** Below 1 on the low tier: small round things get fewer corners. */
let rough = 1;
const corners = (n: number, least: number) => (rough === 1 ? n : Math.max(least, Math.round(n * rough)));
/** An egg, or with `box` below 1 a pillow or a bar of soap. */
export function egg(on: Sewing, at: V3, size: V3, style: Style, nu = 14, nv = 9, box = 1, warp?: (p: V3) => V3): void {
  on.surface(corners(nu, 6), corners(nv, 4), (u, v) => { const a = u * TURN, b = (v - 0.5) * Math.PI, c = bend(Math.cos(b), box); let p: V3 = [bend(Math.sin(a), box) * c, bend(Math.sin(b), box), bend(Math.cos(a), box) * c]; if (warp) p = warp(p); return { p: [at[0] + p[0] * size[0], at[1] + p[1] * size[1], at[2] + p[2] * size[2]], m: [u * size[0] * 4, v * size[1] * 3] }; }, style, at);
}
export function torus(on: Sewing, at: V3, r: number, thick: number, style: Style | ((u: number) => Style), nu = 24, nv = 8, flat = 1): void {
  const st = typeof style === "function" ? style(0) : style; on.surface(corners(nu, 6), corners(nv, 4), (u, v) => { const a = u * TURN, b = v * TURN, q = r + Math.cos(b) * thick; return { p: [at[0] + Math.sin(a) * q, at[1] + Math.sin(b) * thick * flat, at[2] + Math.cos(a) * q], m: [a * r, b * thick], ...(typeof style === "function" && { style: style(u) }) }; }, st, at, true);
}
const roller = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** A heap of foam: large bubbles below and small ones on top. */
export function foam(on: Sewing, at: V3, wide: number, high: number, many: number, roll: () => number, fine = 1): void {
  for (let i = 0; i < many; i++) { const a = roll() * TURN, d = Math.sqrt(roll()), up = (1 - d) * (0.4 + 0.6 * roll()), r = (0.34 + 0.3 * roll()) * Math.min(wide, high * 1.4) * (1 - up * 0.4); egg(on, [at[0] + Math.sin(a) * d * (wide - r * 0.6), at[1] + up * high * 0.85 + r * 0.2, at[2] + Math.cos(a) * d * (wide - r * 0.6)], [r, r * 0.86, r], of(FOAM, [1, 1, 1]), Math.round(10 * fine), Math.round(6 * fine)); }
}

function duck(on: Sewing, s: Solid | null, at: Matrix4, extra: number, fine: number): void {
  const y = of(RUBBER, YELLOW, extra), n = Math.round(18 * fine), m = Math.round(11 * fine); on.place(at);
  // Teal means bouncy, as in every world: he sits in a swim ring.
  torus(on, [0, 0.5, 0], 1.12, 0.46, (u) => of(RUBBER, Math.floor(u * 8) % 2 ? TEAL : WHITE, extra), 24, 9);
  egg(on, [0, 0.92, -0.05], [0.98, 0.72, 1.12], y, n, m, 0.94, ([x, py, z]) => [x, py + (z < 0 ? 0.42 * z * z : 0.05 * z), z * (z < 0 ? 1.12 : 1)]);
  egg(on, [0, 1.92, 0.42], [0.64, 0.6, 0.62], y, n, m);
  egg(on, [0, 1.8, 1.04], [0.34, 0.1, 0.32], of(RUBBER, BEAK, extra), 10, 6); egg(on, [0, 1.68, 0.98], [0.25, 0.07, 0.24], of(RUBBER, BEAK, extra), 8, 5);
  for (const k of [-1, 1]) { egg(on, [k * 0.3, 2.06, 0.92], [0.13, 0.17, 0.08], of(GLAZE, INK), 8, 6); egg(on, [k * 0.27, 2.12, 0.985], [0.045, 0.055, 0.03], of(GLAZE, [1.6, 1.6, 1.6]), 6, 4); egg(on, [k * 0.93, 1.06, -0.18], [0.16, 0.36, 0.58], y, 10, 7, 1, ([x, py, z]) => [x, py + (z < 0 ? 0.5 * z * z : 0), z]); }
  // King Duck in the big bathtub matches the duck stamped on the bottles.
  if (!s) {
    const gilt = of(BRASS, GOLD);
    torus(on,[0,2.43,.42],.365,.047,gilt,18,5);
    on.surface(30,2,(u,v) => {
      const a=u*TURN, h=(.16+.31*Math.abs(2*(u*5%1)-1))*v, r=.352+h*.32;
      return { p:[Math.sin(a)*r,2.43+h,.42+Math.cos(a)*r],m:[u,v] };
    },gilt,[0,2.45,.42]);
    for (let i=0;i<5;i++) {
      const a=i*TURN/5;
      egg(on,[Math.sin(a)*.5,2.91,.42+Math.cos(a)*.5],[.066,.066,.066],gilt,7,4);
      egg(on,[Math.sin(a)*.413,2.61,.42+Math.cos(a)*.413],[.072,.1,.072],of(GLAZE,i?AQUA:ROSE),7,4);
    }
  } else egg(on, [0, 2.55, 0.32], [0.1, 0.2, 0.16], y, 7, 5);
}
function soap(on: Sewing, s: Solid, extra: number, fine: number, roll: () => number): void {
  const w = s.shape.kind === "box" ? s.shape.w : 3, d = s.shape.kind === "box" ? s.shape.d : 2; on.place(put(s.pos[0], 0, s.pos[2], s.turn));
  egg(on, [0, s.h * 0.5, 0], [w / 2, s.h * 0.5, d / 2], of(SOAP, TEAL, extra), Math.round(28 * fine), Math.round(14 * fine), 0.42);
  // A pressed ring and a star on top.
  on.surface(corners(28, 18), 4, (u, v) => { const a = u * TURN, b = v * TURN; return { p: [Math.sin(a) * (w * 0.36 + Math.cos(b) * 0.07), s.h * 0.995 + Math.sin(b) * 0.05, Math.cos(a) * (d * 0.34 + Math.cos(b) * 0.07)], m: [a, b] }; }, of(SOAP, MINT, extra), [0, s.h, 0], true);
  on.surface(20, 1, (u, v) => { const a = u * TURN, r = (Math.round(u * 20) % 4 < 2 ? 0.42 : 0.24) * v; return { p: [Math.sin(a) * r * 1.2, s.h * 1.02 + (1 - v) * 0.05, Math.cos(a) * r], m: [a, v] }; }, of(SOAP, MINT, extra), [0, 0, 0]);
  foam(on, [-w * 0.44, 0.05, d * 0.3], 0.85, 0.7, 6, roll, 0.4 + 0.5 * fine); foam(on, [w * 0.42, 0.05, -d * 0.34], 0.6, 0.5, 4, roll, 0.4 + 0.5 * fine);
}
const DRESS = [{ main: PINK, cap: WHITE, sign: WHITE }, { main: LILAC, cap: GOLD, sign: CREAM }, { main: LIME, cap: WHITE, sign: WHITE }];
function bottle(on: Sewing, at: Matrix4, r: number, h: number, i: number, sides: number): void {
  const { main, cap, sign } = DRESS[i % 3], pump = i % 2 === 0; on.place(at); const q = (a: number, b: number): P2 => [a * r, b * h];
  on.lathe([q(0.8, 0), q(0.95, 0.02), q(1, 0.06), q(1, 0.58), q(0.93, 0.68), q(0.68, 0.755), q(0.34, 0.785), q(0.32, 0.8)], sides, of(CHINA, WHITE), (u,run) => [u*5,run/(h*.76)]); on.lathe([q(1.012, 0.16), q(1.02, 0.17), q(1.02, 0.19), q(1.012, 0.2)], sides, of(BRASS,GOLD)); on.lathe([q(1.012, 0.52), q(1.02, 0.53), q(1.02, 0.55), q(1.012, 0.56)], sides, of(BRASS,GOLD));
  // A gilded, domed seal follows the curve of the bottle.
  for (const [size, up, kind, color] of [[.76,1.025,BRASS,GOLD],[.686,1.05,GLAZE,main],[.638,1.076,DUCK,sign]] as const) {
    on.surface(corners(24,14),4,(u,v) => {
      const a = u * TURN, x = Math.sin(a) * size * v, y = Math.cos(a) * size * v;
      const radius = r * (up + .044*(1-v*v));
      return { p:[Math.sin(x)*radius, h*.36 + y*r, Math.cos(x)*radius], m:[.5+x*.755,.5+y*.727] };
    },of(kind,color),[0,h*.36,0]);
  }
  if (pump) { on.lathe([q(0.4, 0.79), q(0.42, 0.8), q(0.42, 0.855), q(0.36, 0.87), q(0.13, 0.875), q(0.13, 0.95), q(0.3, 0.955), q(0.32, 0.99), q(0, 1)], corners(14, 8), of(cap === GOLD ? BRASS : GLAZE, cap)); on.tube([[0, h * 0.97, 0], [0, h * 0.975, r * 0.4], [0, h * 0.965, r * 0.72], [0, h * 0.93, r * 0.8]], r * 0.11, corners(8, 5), of(cap === GOLD ? BRASS : GLAZE, cap)); }
  else on.lathe([q(0.44, 0.785), q(0.46, 0.79), q(0.44, 0.95), q(0.36, 0.985), q(0, 1)], corners(16, 9), of(cap === GOLD ? BRASS : GLAZE, cap));
}
function roll(on: Sewing, at: Matrix4, r: number, h: number, sides: number): void {
  on.place(at); on.lathe([[r * 0.98, 0], [r, 0.04], [r, h - 0.04], [r * 0.96, h], [r * 0.4, h], [r * 0.36, h * 0.9], [r * 0.36, 0.1]], sides, (i) => (i >= 5 ? of(PAPER, dye("#c49a6a")) : of(PAPER, WHITE)));
  // Its end hangs down and lies on the floor.
  on.surface(3, 9, (u, v) => { const y = Math.max(0.03, h * 0.94 - v * (h + 1.3)), out = v * (h + 1.3) > h * 0.9 ? v * (h + 1.3) - h * 0.9 : 0; return { p: [r * 1.02 + out + 0.05 * Math.sin(v * 9), y, (u - 0.5) * r * 0.1 + (u - 0.5) * 1.1 * (0.5 + v * 0.5)], m: [u, v * 3] }; }, of(PAPER, WHITE), [0, h / 2, 0]);
}
function cup(on: Sewing, at: Matrix4, r: number, h: number, sides: number): void {
  on.place(at); on.lathe([[r * 0.8, 0], [r * 0.86, 0.06], [r * 0.96, h * 0.7], [r, h * 0.74], [r * 0.93, h * 0.75], [r * 0.8, 0.3]], sides, of(CHINA,WHITE,3), (u,run) => [u*5,run/(h*.76)]); on.lathe([[r * 0.905, h * 0.2], [r * 0.93, h * 0.21], [r * 0.955, h * 0.33], [r * 0.93, h * 0.34]], sides, of(BRASS,GOLD));
  // Two brushes and a tube lean in it.
  for (const [x, z, lean, color] of [[-0.4, 0.2, 0.18, PINK], [0.5, -0.1, -0.16, LIME]] as const) { on.place(at.clone().multiply(new Matrix4().makeRotationZ(lean)).multiply(new Matrix4().makeTranslation(x * r, 0.4, z * r)), false); on.tube([[0, 0, 0], [0, h * 0.8, 0], [0, h * 1.15, 0.02], [0, h * 1.5, 0]], (k) => r * (0.12 + 0.05 * Math.sin(k * 6)), 8, of(RUBBER, color)); egg(on, [0, h * 1.58, 0], [r * 0.17, h * 0.2, r * 0.13], of(RUBBER, color), 8, 6, 0.6); on.block(r * 0.26, h * 0.32, r * 0.3, 0.05, of(PAPER, WHITE)); const more = at.clone().multiply(new Matrix4().makeRotationZ(lean)).multiply(new Matrix4().makeTranslation(x * r, 0.4 + h * 1.58, z * r + r * 0.24)); on.place(more, false).block(r * 0.28, h * 0.3, r * 0.3, 0.05, of(PAPER, color === PINK ? WHITE : AQUA)); }
}
/** A cistern on its brass pipe. Its arm holds the chain over the place where the hero pulls it. */
function cistern(on: Sewing, s: Solid, i: number, arm: number, fine: number): void {
  const at = put(s.pos[0], 0, s.pos[2], s.turn), pipe = of(BRASS, GOLD), white = of(GLAZE, WHITE), n = Math.round(18 * fine); on.place(at);
  on.lathe([[0.62, 0], [0.62, 0.12], [0.5, 0.2], [0.3, 0.26], [0.24, 0.34], [0.24, 2.4], [0.33, 2.44], [0.33, 2.62], [0.24, 2.66], [0.24, 4.5], [0.4, 4.56]], n, pipe);
  egg(on, [0, 5.35, 0], [1.42, 0.92, 0.78], of(CISTERN,WHITE), Math.round(26 * fine), Math.round(14 * fine), 0.4); on.place(at); torus(on, [0, 0, 0], 0.01, 0.01, pipe, 3, 3);
  // The lid with a gold line, and a knob.
  on.surface(Math.round(28 * fine), 5, (u, v) => { const a = u * TURN, b = v * Math.PI, c = 1.06 + Math.sin(b) * 0.03; return { p: [bend(Math.sin(a), 0.4) * 1.42 * c, 6.12 + Math.cos(b) * -0.09 + 0.04, bend(Math.cos(a), 0.4) * 0.78 * c], m: [a, b] }; }, pipe, [0, 6.12, 0]); egg(on, [0, 6.2, 0], [1.44, 0.24, 0.8], white, Math.round(24 * fine), 8, 0.5); egg(on, [0, 6.48, 0], [0.17, 0.15, 0.17], pipe, 10, 7);
  // A round window shows how much water is in there.
  for (const z of [1, -1]) { on.surface(18, 2, (u, v) => { const a = u * TURN; return { p: [Math.sin(a) * 0.52 * v, 5.35 + Math.cos(a) * 0.52 * v, z * 0.815], m: [Math.sin(a) * 0.5 * v + 0.5, Math.cos(a) * 0.5 * v + 0.5] }; }, of(LEVEL, WHITE, i + 1), [0, 5.35, 0]); on.surface(corners(22, 14), corners(6, 4), (u, v) => { const a = u * TURN, b = v * TURN, q = 0.56 + Math.cos(b) * 0.08; return { p: [Math.sin(a) * q, 5.35 + Math.cos(a) * q, z * 0.81 + Math.sin(b) * 0.08], m: [a, b] }; }, pipe, [0, 5.35, 0], true); }
  // The arm, and the chain with its handle.
  on.tube([[0, 4.95, 0.6], [0, 5.02, 0.95], [0, 4.98, arm - 0.12], [0, ANCHOR, arm]], 0.1, 8, pipe); egg(on, [0, ANCHOR + 0.05, arm], [0.16, 0.16, 0.16], pipe, 8, 6);
  const links = 11, gold = of(CHAIN, [1, 0.72, 0.28], i + 1); for (let k = 0; k < links; k++) { const y = ANCHOR - 0.14 - (k + 0.5) * ((HANG - 0.45) / links), flat = k % 2; on.surface(corners(9, 6), corners(5, 4), (u, v) => { const a = u * TURN, b = v * TURN, q = 0.1 + Math.cos(b) * 0.042, x = Math.sin(a) * q, d = Math.sin(b) * 0.042; return { p: [flat ? x : d, y + Math.cos(a) * (q + 0.045), arm + (flat ? d : x)], m: [a, b] }; }, gold, [0, y, arm], true); }
  const low = ANCHOR - HANG, grip = of(HANDLE, ROSE, i + 1); egg(on, [0, low + 0.36, arm], [0.17, 0.13, 0.17], gold, 10, 6); egg(on, [0, low, arm], [0.34, 0.36, 0.34], grip, 16, 10, 0.9, ([x, y, z]) => [x * (1 - 0.18 * y), y, z * (1 - 0.18 * y)]); torus(on, [0, low - 0.02, arm], 0.36, 0.05, gold, 16, 5);
  // The knot shows only when he has tied it.
  const knot = of(KNOT, [1, 0.72, 0.28], i + 1); for (let k = 0; k < 3; k++) on.surface(corners(12, 7), corners(5, 4), (u, v) => { const a = u * TURN, b = v * TURN, q = 0.2 + Math.cos(b) * 0.075, x = Math.sin(a) * q, y = Math.cos(a) * q, d = Math.sin(b) * 0.075, t = k * 1.05; return { p: [x * Math.cos(t) - d * Math.sin(t), ANCHOR - 1.0 + y * 0.9, arm + x * Math.sin(t) + d * Math.cos(t)], m: [a, b] }; }, knot, [0, ANCHOR - 1, arm], true);
}

/** `fine`: how round things are, 1 is full. */
export function buildThings(spec: WorldSpec, fine: number, withDrains = true): BufferGeometry {
  rough = fine < 0.5 ? 0.7 : 1;
  const on = new Sewing(), bouncy = bouncyOf(spec), roll_ = roller(77), sides = Math.round(26 * fine); let bottles = 0, tanks = 0;
  for (const s of spec.solids) {
    const extra = bouncy.indexOf(s) + 1, r = s.shape.kind === "round" ? s.shape.r : 1, at = put(s.pos[0], 0, s.pos[2], s.turn);
    if (s.look === "duck") duck(on, s, at, extra, fine); else if (s.look === "soap") soap(on, s, extra, fine, roll_); else if (s.look === "bottle") bottle(on, at, r, s.h, bottles++, sides); else if (s.look === "roll") roll(on, at, r, s.h, sides); else if (s.look === "cup") cup(on, at, r, s.h, sides);
    else if (s.look === "cistern") { const { chain } = DRAINS[tanks]; cistern(on, s, tanks, Math.hypot(chain[0] - s.pos[0], chain[2] - s.pos[2]), fine); tanks++; }
  }
  // The drains: a brass rim, the funnel of water, and a wall below the tiles.
  if (withDrains) DRAINS.forEach(({ pos: d }, i) => { on.place(new Matrix4().makeTranslation(d[0], 0, d[2]), false); on.lathe([[BOWL + 0.42, 0.01], [BOWL + 0.36, 0.09], [BOWL + 0.2, 0.13], [BOWL + 0.04, 0.08], [BOWL - 0.04, -0.06], [BOWL - 0.06, -0.3]], 40, of(BRASS, GOLD)); on.surface(Math.round(44 * fine), 11, (u, v) => { const a = u * TURN, r = 0.12 + (BOWL - 0.1) * v ** 1.25; return { p: [Math.sin(a) * r, 0, Math.cos(a) * r], m: [u, v] }; }, of(WATER, WHITE, i + 1), [0, -50, 0]); for (let k = 0; k < 8; k++) { const a = k / 8 * TURN; egg(on, [Math.sin(a) * (BOWL + 0.22), 0.13, Math.cos(a) * (BOWL + 0.22)], [0.09, 0.05, 0.09], of(BRASS, GOLD), 6, 4); } });
  rough = 1;
  return on.done();
}

export function buildRoom(fine: number): BufferGeometry {
  rough = fine < 0.6 ? 0.76 : 1;
  const on = new Sewing(), roll_ = roller(4242), { back, side, front, high } = ROOM, one = new Matrix4();
  // Glazed wall tile, a cobalt and gilt border and white field tiles above.
  const wall = (from: P2, to: P2, inside: V3) => { const long = Math.hypot(to[0] - from[0], to[1] - from[1]); for (const [y0, y1, color] of [[0, 12, MINT], [12, 13.2, ROSE], [13.2, 14.4, WHITE], [14.4, high, CREAM]] as const) on.surface(4, 2, (u, v) => { const y = y0 + (y1 - y0) * v; return { p: [from[0] + (to[0] - from[0]) * u, y, from[1] + (to[1] - from[1]) * u], m: [u * long, y] }; }, of(WALL, color), inside.map((q, i) => (i === 1 ? q : -q * 9)) as unknown as V3); };
  on.place(one, false); wall([-side, back], [side, back], [0, 10, 0]); wall([-side, back], [-side, front], [0, 10, 0]); wall([side, back], [side, front], [0, 10, 0]); wall([-side, front], [side, front], [0, 10, 0]);
  // The window.
  const W = WINDOW; on.surface(1, 1, (u, v) => ({ p: [W.x + (u * 2 - 1) * W.w, W.y + (v * 2 - 1) * W.h, W.z + 0.3], m: [u, v] }), of(PANE, WHITE), [0, 0, -90]);
  const bar = (x: number, y: number, w: number, h: number, d = 0.9) => on.place(new Matrix4().makeTranslation(x, y, W.z + 0.5), false).block(w, h, d, 0.18, of(GLAZE, WHITE)); for (const k of [-1, 1]) { bar(W.x + k * W.w, W.y, 1.3, W.h * 2 + 1.3); bar(W.x, W.y + k * W.h, W.w * 2 + 1.3, 1.3); } bar(W.x, W.y, 0.6, W.h * 2, 0.7); bar(W.x, W.y, W.w * 2, 0.6, 0.7); on.place(new Matrix4().makeTranslation(W.x, W.y - W.h - 0.9, W.z + 1.3), false).block(W.w * 2 + 4, 0.7, 3, 0.2, of(GLAZE, WHITE));
  // The tub behind the jail, full of foam, on brass feet. A large duck looks out of it.
  const tub = new Matrix4().makeTranslation(3, 0, -30.5), oval = (x: number, z: number) => new Matrix4().makeScale(x, 1, z); on.place(tub.clone().multiply(oval(1, 0.42)), false).lathe([[11.4, 1.4], [13.4, 2.2], [15, 4.6], [15.8, 8.2], [16.3, 9], [16.9, 9.25], [17.1, 9.7], [16.6, 10.05], [15.9, 9.9], [15.4, 9.2], [14.8, 7.6]], Math.round(48 * fine), of(BASIN,WHITE)); on.lathe([[15.52, 5.9], [15.62, 6], [15.7, 6.35], [15.72, 6.5]], Math.round(48 * fine), of(BRASS, GOLD));
  for (const [x, z] of [[-10, 3.4], [10, 3.4], [-10, -3], [10, -3]]) { on.place(tub.clone().multiply(new Matrix4().makeTranslation(x, 0, z)), false); on.lathe([[0.9, 0], [1.15, 0.35], [0.95, 0.85], [0.55, 1.4], [0.75, 2.4], [1.3, 3.2]], 14, of(BRASS, GOLD)); }
  on.place(tub, false); for (let i = 0; i < Math.round(34 * fine); i++) { const a = roll_() * TURN, d = Math.sqrt(roll_()), r = 1.9 + roll_() * 1.7; egg(on, [Math.sin(a) * d * 13.6, 9.2 + (1 - d) * 3.4 * roll_() + r * 0.2, Math.cos(a) * d * 4.9], [r, r * 0.85, r], of(FOAM, [1, 1, 1]), 12, 7); } for (const [x, y] of [[-9, 9.2], [-6.5, 8.4], [6, 9], [9.4, 8]]) egg(on, [x, y, 6.6 - Math.abs(x) * 0.08], [1.5, 1.5, 0.9], of(FOAM, [1, 1, 1]), 12, 7);
  duck(on, null, put(9.6, 10.4, -29.6, Math.PI + 0.35, 0, 2.5), 0, fine);
  // A pair of gilt stripes follow the broad, hand-painted basin.
  on.place(tub.clone().multiply(oval(1,.42)),false);
  on.lathe([[14.34,3.32],[14.47,3.38],[14.48,3.54]], Math.round(48*fine), of(BRASS,GOLD));
  on.lathe([[16.88,9.24],[17.08,9.34],[17.09,9.49]], Math.round(48*fine), of(BRASS,GOLD));
  // Taps on the left end of the tub.
  on.place(new Matrix4().makeTranslation(-15.5, 0, -31.5), false).tube([[0, 0, 0], [0, 8, 0], [0, 12.4, 0], [0.7, 13.6, 0], [2.2, 13.8, 0], [3.4, 13.3, 0], [3.7, 12.2, 0]], 0.62, 12, of(BRASS, GOLD)); for (const k of [-1, 1]) { on.tube([[0, 10.4, 0], [0, 10.4, k * 1.7]], 0.4, 8, of(BRASS, GOLD)); egg(on, [0, 10.4, k * 2.2], [0.95, 0.95, 0.42], of(GLAZE, k > 0 ? ROSE : SKY), 14, 8, 0.7); }
  // A striped curtain on its rail, on the right.
  on.place(one, false).tube([[18, 27, -33], [30, 27, -30], [40, 27, -22], [44, 27, -8]], 0.34, 8, of(BRASS, GOLD)); on.surface(Math.round(120 * fine), 5, (u, v) => { const a = u * 1.25, fold = Math.sin(u * 64) * (0.75 - 0.3 * v), r = 27 + fold; return { p: [18.5 + Math.sin(a) * r * 0.98 - 0.5, 1.2 + v * 25.6, -34 + (1 - Math.cos(a)) * r * 1.32 - fold * 0.8], m: [u * 40, v * 25] }; }, of(CLOTH, dye("#2c57ac")), [-60, 10, 40]);
  // On the left a washbasin with a towel, and a shelf.
  on.place(new Matrix4().makeTranslation(-37, 0, -21).multiply(new Matrix4().makeRotationY(0.75)), false).lathe([[3.8, 0], [4, 0.6], [2.6, 1.6], [2, 4], [2.1, 9], [3.2, 11.4], [7.6, 13], [8.6, 15.4], [8.9, 15.8], [8.6, 16.1], [7.8, 15.7]], Math.round(36 * fine), of(GLAZE, WHITE)); on.tube([[0, 15.6, -6.6], [0, 19, -6.6], [0, 20, -5.4], [0, 19.6, -3.6], [0, 18.6, -3.2]], 0.6, 10, of(BRASS, GOLD));
  on.surface(Math.round(24 * fine), 6, (u, v) => ({ p: [(u - 0.5) * 7 + 0.25 * Math.sin(v * 5), 15.9 - (1 - v) * 9.6, 8.9 + 0.35 * Math.sin(u * 16) + (1 - v) * 0.5], m: [v * 10, u * 6] }), of(CLOTH, SKY), [0, 10, -20]);
  // More giants around the arena: bottles, ducks and rolls, between heaps of foam.
  const giants: [number, number, number, number, number][] = [[0, -28.5, -25, 0.6, 9.5], [1, -24.4, -27.5, 0.4, 7.6], [2, 29.5, -17, -0.8, 8.6], [1, 33, -7, -1.1, 11], [0, 33, 8, -1.6, 8.6], [2, -33, 6, 1.4, 9.4], [1, -31, 16, 1.7, 7.2], [2, -12, 34, 3, 9], [0, 14, 35, 3.3, 10]]; for (const [kind, x, z, heading, h] of giants) bottle(on, put(x, 0, z, Math.atan2(-x, z) + 0 * heading), h * 0.27, h, kind, Math.round(24 * fine));
  duck(on, null, put(-30.5, 0.2, -6, 1.9, 0, 2.3), 0, fine); duck(on, null, put(27.6, 0.2, 19, -2.2, 0, 1.9), 0, fine); duck(on, null, put(-20, 0.2, 27, 2.6, 0, 2), 0, fine); roll(on, put(26.5, 0, -24, 0), 2.7, 4.4, 22); roll(on, put(30.2, 0, -25.5, 1), 2.7, 4.4, 22); roll(on, put(28.2, 4.4, -24.6, 2), 2.7, 4.4, 22);
  // Foam all around the arena is its edge.
  const heaps = fine < 0.52 ? 50 : 58; for (let i = 0; i < heaps; i++) { const a = (i + 0.4 * roll_()) / heaps * TURN, gate = Math.abs(Math.atan2(Math.sin(a), -Math.cos(a))), r = 23.9 + roll_() * 0.9; if (gate < 0.2) continue; on.place(new Matrix4().makeTranslation(Math.sin(a) * r, 0, Math.cos(a) * r), false); foam(on, [0, 0, 0], 1.35 + roll_() * 0.7, 1.0 + roll_() * 1.1, fine < 0.52 ? 4 : 5, roll_, fine < 0.7 ? 0.62 : 0.8); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * TURN + 0.2, r = 28 + roll_() * 5; if (Math.cos(a) < -0.8) continue; on.place(new Matrix4().makeTranslation(Math.sin(a) * r, 0, Math.cos(a) * r), false); foam(on, [0, 0, 0], 3 + roll_() * 1.6, 2.2 + roll_() * 1.8, fine < 0.52 ? 4 : 6, roll_, fine < 0.7 ? 0.72 : 0.9); }
  rough = 1;
  return on.done();
}
