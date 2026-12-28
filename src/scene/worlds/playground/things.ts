/** What stands on the playground: the giant swing over everything, tires, seesaw, spring animals, slide, dome. And the park around it: fence, benches, lamps, trees. One mesh for the arena, one for the park. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { BAR, HOOKS } from "../../../sim/bosses/swinger-swing.ts";
import { dice } from "../painting/plan.ts";
import { Forge, spot, type Style } from "../racetrack/forge.ts";
import { maple, conker, OCTOBER, NUT } from "./maple.ts";
import { GLOW, LEAF, PAINT, ROPE, RUBBER, STEEL, WOOD } from "./yard.ts";

export const YELLOW = "#efa928", SKY = "#006c71", CREAM = "#ffd984", GRASS = "#778343", NAVY = "#263448", PLUM = "#a82d2a", BLACK = "#20212c", GRAY = "#9aa3a8", OAK = "#743a25", TWINE = "#e3ae5c";
type P2 = readonly [number, number];
const paint = (c: string): Style => ({ c, k: PAINT }), steel: Style = { c: "#c9d0d2", k: STEEL }, plank = (c = OAK): Style => ({ c, k: WOOD });
const ring = (n: number, r: number, y = 0): V3[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
/** A tire that stands, its axis along x, with grooves. `bright`: paint on its flanks. */
export function tireOf(f: Forge, at: V3, r: number, wide: number, low: boolean, bright?: string, b = 0, sides = low ? 12 : 22): void {
  const deep: P2[] = low ? [[0.56, 0.36], [0.84, 0.5], [1, 0.3], [1, -0.3], [0.84, -0.5], [0.56, -0.36]] : [[0.54, 0.30], [0.60, 0.42], [0.72, 0.50], [0.88, 0.48], [0.98, 0.36], [1, 0.12], [1, -0.12], [0.98, -0.36], [0.88, -0.48], [0.72, -0.50], [0.60, -0.42], [0.54, -0.30]];
  f.net(deep.map(([q, x]) => Array.from({ length: sides }, (_, i): V3 => { const a = (i / sides) * Math.PI * 2, k = q * r * (q > 0.95 && i % 2 ? 0.965 : 1); return [at[0] + x * wide, at[1] + Math.cos(a) * k, at[2] + Math.sin(a) * k]; })), (row) => ({ c: bright && (low ? row === 1 || row === 4 : row === 2 || row === 3 || row === 8 || row === 9) ? bright : BLACK, k: bright && (low ? row === 1 || row === 4 : row === 2 || row === 3 || row === 8 || row === 9) ? PAINT : RUBBER, b }), true, true);
  // The inside of it.
  f.net([-0.3, 0.3].map((x) => Array.from({ length: sides }, (_, i): V3 => { const a = (i / sides) * Math.PI * 2; return [at[0] + x * wide, at[1] + Math.cos(a) * r * 0.55, at[2] + Math.sin(a) * r * 0.55]; })), { c: "#1d1e23", k: RUBBER, b, o: 0.6 }, true, true);
}

const make: Record<string, (f: Forge, s: Solid, at: Matrix4, low: boolean) => void> = {
  /** Two legs meet high up at the end of the bar. Bands of paint, and a foot of concrete. */
  leg(f, s, _at, low) {
    const [x, , z] = s.pos, top: V3 = [x, BAR.high, BAR.z], on = (k: number): V3 => [x + (top[0] - x) * k, BAR.high * k, z + (top[2] - z) * k], n = low ? 8 : 12; f.place(spot(x, 0, z)).lathe([[0.8, 0], [0.74, 0.24], [0.6, 0.34], [0, 0.36]], n, { c: "#b9b2a4", k: RUBBER }).place();
    const cuts = [0, 0.16, 0.2, 0.44, 0.48, 1]; for (let i = 0; i < 5; i++) f.tube([on(cuts[i]), on(cuts[i + 1])], i % 2 ? 0.33 : 0.27, n, i%2 ? {c:TWINE,k:ROPE,m:.17} : plank("#8f4426"));
    for (const k of [.2,.47]) {
      const [px,py,pz] = on(k);
      for(const side of [-1,1]) maple(f,spot(px+side*.43,py+.43,pz+.24,side*.26,1.45,.15,-side*.85),side>0?PLUM:YELLOW,.16);
      conker(f,spot(px,py,pz+.28,0,.37,.45),0,low);
    }
    // One rung holds both legs together.
    if (z > 0) { const a = on(0.42), b: V3 = [x, a[1], 2 * BAR.z - a[2]]; f.tube([a, b], 0.15, low ? 6 : 9, paint(SKY)); }
  },
  /** Three truck tires, dug half into the ground, with painted flanks. */
  tires(f, s, at, low) {
    const w = (s.shape as { w: number }).w; [YELLOW, SKY, CREAM].forEach((c, i) => { f.place(at.clone().multiply(spot((i - 1) * (w / 3), [0.12, 0.34, 0.12][i], 0, 0.12 * (i - 1)))); tireOf(f, [0, 0.18, 0], 1.02, 0.86, low, c); });
    for (const k of [-1,1]) maple(f,at.clone().multiply(spot(k*1.04,.61,.9,.2,1.24,.04,-k*.58)),k>0?PLUM:YELLOW,.18);
    f.place(at); for (let i = 0; i < 3; i++) f.egg([(i - 1) * (w / 3), 0.02, 0], [0.72, 0.2, 0.9], { c: "#6b5136", k: RUBBER }, 10, 5);
  },
  /** One end is up. Where it comes down lies half a tire. */
  seesaw(f, s, at, low) {
    const w = (s.shape as { w: number }).w / 2; f.place(at); for (const q of [1, -1]) f.tube([[q * 0.34, 0, 0.5], [0, 0.72, 0], [q * 0.34, 0, -0.5]].map((p) => [p[0], p[1], p[2]] as V3), 0.09, 7, paint(SKY)); f.tube([[0, 0.7, -0.42], [0, 0.7, 0.42]], 0.13, 8, steel);
    const lean = at.clone().multiply(spot(0, 0.78, 0, 0, 1, 0, 0.21)); f.place(lean).brick([0, 0, 0], [w * 2, 0.15, 0.56], 0.05, plank("#c98f4e")); for (const q of [1, -1]) { f.brick([q * (w - 0.42), 0.12, 0], [0.7, 0.1, 0.6], 0.04, paint(q > 0 ? YELLOW : PLUM)); f.tube([[q * (w - 1.05), 0.05, 0.24], [q * (w - 1.05), 0.55, 0.2], [q * (w - 1.05), 0.55, -0.2], [q * (w - 1.05), 0.05, -0.24]], 0.05, 6, steel); }
    f.place(at); for (const q of [1, -1]) tireOf(f, [q * (w - 0.3), 0, 0], 0.42, 0.34, true, undefined, 0, 10);
  },
  /** A flat wooden duck on a fat spring. */
  duck(f, s, at, low) { spring(f, at, low); const body: P2[] = [[-0.95, 0.35], [-0.72, 0.02], [0.35, -0.02], [0.68, 0.3], [0.66, 0.62], [0.98, 0.78], [0.94, 0.94], [0.66, 1.0], [0.5, 1.28], [0.18, 1.26], [0.02, 1.0], [0.08, 0.72], [-0.3, 0.62], [-0.7, 0.72]]; rider(f, at, body, YELLOW, low);
    for(const z of [-1,1]) maple(f,at.clone().multiply(spot(-.28,1.14,z*.174,0,.84,0,1.08)),PLUM);
     f.place(at.clone().multiply(spot(0.36, 1.62, 0))); for (const z of [0.16, -0.16]) f.egg([0, 0.04, z], [0.09, 0.1, 0.03], { c: "#ffffff", k: PAINT }, 8, 5).egg([0.03, 0.04, z * 1.16], [0.045, 0.05, 0.03], { c: "#1b1c22" }, 6, 4); },
  snail(f, s, at, low) { spring(f, at, low); const body: P2[] = [[-0.98, 0.0], [0.8, -0.04], [0.98, 0.3], [0.92, 0.86], [0.7, 0.94], [0.6, 0.5], [0.4, 0.34]]; rider(f, at, body, GRASS, low); f.place(at.clone().multiply(spot(-0.16, 1.26, 0, 0, 1, Math.PI / 2))); f.lathe([[0, -0.2], [0.5, -0.17], [0.62, 0], [0.5, 0.17], [0.36, 0.2], [0.33, 0.14], [0.2, 0.14], [0.17, 0.22], [0, 0.23]], low ? 12 : 20, (i) => paint(i > 3 && i < 6 ? CREAM : PLUM)); for(const z of [-1,1]) conker(f,at.clone().multiply(spot(-.16,1.26,z*.20,0,.37,.6)),0,low);
    f.place(at.clone().multiply(spot(0.82, 1.62, 0))); for (const z of [0.12, -0.12]) f.tube([[0, 0, z * 0.6], [0.1, 0.26, z * 1.6]], 0.035, 5, paint(GRASS)).egg([0.1, 0.28, z * 1.6], [0.07, 0.07, 0.07], { c: "#ffffff" }, 7, 5); },
  /** A round floor to spin on. It turns in moving.ts, and only its foot is here. */
  spinner(f, s, at) { f.place(at).lathe([[2, 0], [1.96, 0.06], [0, 0.07]], 20, { c: "#50606a", k: RUBBER }); },
  /** Ladder, platform with a roof, and a steel chute that is polished by many trousers. Its foot looks along +z. */
  slide(f, s, at, low) {
    const { w, d } = s.shape as { w: number; d: number }, h = 2.7, back = -d / 2 + 0.55; f.place(at); for (const x of [1, -1]) for (const z of [back - 0.35, back + 0.75]) f.tube([[x * (w / 2 - 0.18), 0, z], [x * (w / 2 - 0.18), s.h - 0.4, z]], 0.1, low ? 6 : 8, paint(SKY));
    f.brick([0, h, back + 0.2], [w - 0.1, 0.14, 1.3], 0.04, plank()); for (let i = 0; i < 5; i++) f.tube([[-w / 2 + 0.2, 0.5 + i * 0.46, back - 0.37], [w / 2 - 0.2, 0.5 + i * 0.46, back - 0.37]], 0.055, 5, steel);
    // The chute.
    const n = low ? 8 : 14, line = Array.from({ length: n }, (_, i) => { const k = i / (n - 1), z = back + 0.85 + k * (d - 1.35), y = h * (1 - k) ** 1 * (1 - 0.25 * Math.sin(k * Math.PI)) + 0.32 * k; return [z, Math.max(0.32, y)] as const; }), cut: P2[] = [[-0.62, 0.32], [-0.52, 0.02], [0.52, 0.02], [0.62, 0.32]]; f.net(cut.map(([x, y]) => line.map(([z, q]): V3 => [x, q + y, z])), (row) => (row === 0 || row === 3 ? paint(YELLOW) : { c: "#dfe5e6", k: STEEL }), false, true).net(cut.map(([x, y]) => line.map(([z, q]): V3 => [x * 1.04, q + y - 0.05, z])), paint(YELLOW)); for (const q of [1, -1]) f.tube(line.map(([z, y]): V3 => [q * 0.62, y + 0.34, z]), 0.055, 5, paint(YELLOW));
    for(let k=-1;k<=1;k++) maple(f,at.clone().multiply(spot(k*.82,s.h+.17,back+1.11,0,1.57,0,-k*.81)),OCTOBER[k+1],.28);
    // A small roof like a tent.
    for (const q of [1, -1]) f.place(at.clone().multiply(spot(q * 0.6, s.h - 0.12, back + 0.2, 0, 1, 0, -q * 0.62))).brick([0, 0, 0], [1.5, 0.1, 1.7], 0.04, paint(q > 0 ? PLUM : CREAM));
  },
  /** A dome of bars to climb on. */
  dome(f, s, at, low) {
    const r = (s.shape as { r: number }).r, rows = [[r, 0, 0], [r * 0.93, s.h * 0.42, 0.5], [r * 0.62, s.h * 0.8, 0], [0.01, s.h, 0]] as const, n = 8, p = (j: number, i: number): V3 => { const [q, y, o] = rows[j], a = ((i + o) / n) * Math.PI * 2; return [Math.cos(a) * q, y, Math.sin(a) * q]; }, bar = (a: V3, b: V3, c: string) => f.tube([a, b], 0.075, low ? 4 : 6, paint(c)); f.place(at);
    for (let i = 0; i < n; i++) { bar(p(1, i), p(1, i + 1), YELLOW); bar(p(2, i), p(2, i + 1), SKY); bar(p(0, i), p(1, i), PLUM); bar(p(0, i + 1), p(1, i), PLUM); bar(p(1, i), p(2, i), SKY); bar(p(1, i), p(2, i + 1), SKY); if (i % 2 === 0) bar(p(2, i), p(3, i), YELLOW); f.egg(p(1, i), [.26,.25,.25],{c:"#9f3d1a",k:NUT},6,4); }
  },
  tree(f, s, at, low) { tree(f, at, s.h, 1.1, "#d98a2b", low, 3); },
  bin(f, s, at, low) { const r = (s.shape as { r: number }).r; f.place(at).lathe([[r * 0.72, 0.1], [r * 0.9, s.h - 0.24], [r, s.h - 0.2], [r, s.h - 0.06], [r * 0.8, s.h - 0.06], [r * 0.7, 0.7], [0, 0.7]], low ? 10 : 16, (i) => (i === 0 ? { c: GRASS, k: PAINT } : i < 4 ? paint(CREAM) : { c: "#23282c", k: RUBBER, o: 0.6 })); f.egg([0.1, 0.98, 0], [0.4, 0.3, 0.38], { c: "#c9832c", k: LEAF, b: 0.02 }, 8, 5); },
};
function spring(f: Forge, at: Matrix4, low: boolean): void { const n = low ? 26 : 46; f.place(at).lathe([[0.62, 0], [0.58, 0.1], [0, 0.12]], 12, { c: "#50606a", k: RUBBER }); f.tube(Array.from({ length: n }, (_, i): V3 => { const a = (i / (n - 1)) * Math.PI * 2 * 4; return [Math.cos(a) * 0.27, 0.1 + (i / (n - 1)) * 0.68, Math.sin(a) * 0.27]; }), 0.06, low ? 4 : 6, { c: "#3a4148", k: STEEL }); }
/** The flat animal, a seat and the handles. It looks along +x. */
function rider(f: Forge, at: Matrix4, line: P2[], c: string, low: boolean): void { f.place(at.clone().multiply(spot(0, 0.78, -0.12))).press(line, 0.24, paint(c), plank("#d6b58a"), true); f.place(at.clone().multiply(spot(0, 0.78, 0))); f.brick([-0.3, 0.72, 0], [0.6, 0.1, 0.62], 0.05, plank()); f.tube([[0.22, 0.86, -0.42], [0.22, 0.86, 0.42]], 0.05, low ? 5 : 7, steel); }
/** A trunk with a few branches, and clouds of leaves that the wind moves. */
export function tree(f: Forge, at: Matrix4, h: number, r: number, c: string, low: boolean, seed: number): void {
  const d = dice(seed), bark: Style = { c: "#6b4f3b", k: WOOD }, top = h * 0.52; f.place(at).tube([[0, -0.1, 0], [0.08, h * 0.25, 0.04], [0.02, top, 0], [0.1, h * 0.7, 0.05]], (k) => 0.42 * r * (1 - k * 0.6) + (k < 0.05 ? 0.2 : 0), low ? 6 : 9, bark); for (let i = 0; i < 3; i++) { const a = i * 2.1 + seed; f.tube([[0.03, h * 0.42, 0], [Math.cos(a) * h * 0.2, h * 0.62, Math.sin(a) * h * 0.2]], 0.13 * r, 5, bark); }
  // The trees are bouquets of flat, slightly misregistered specimen leaves.
  // Each fan faces the playground so the veins read from the centre.
  const face = Math.atan2(-at.elements[12],-at.elements[14]);
  const fan = at.clone().multiply(spot(0,h*.69,0,face));
  const shades = [c, OCTOBER[(seed+3)%6], OCTOBER[(seed+1)%6]];
  for (const s of [-1,1]) {
    f.place(fan).tube([[0,-h*.28,0],[s*h*.18,-h*.09,0],[s*h*.25,h*.03,0]],t=>(.168-.11*t)*r,5,bark);
    maple(f,fan.clone().multiply(spot(s*h*.26,-h*.08,-.28,s*.16,h*.56,.12,-s*1.25)),shades[1],.42);
    maple(f,fan.clone().multiply(spot(s*h*.21,h*.11,.05,s*.46,h*.68,.05,-s*.72)),shades[0],.55);
    if(!low) maple(f,fan.clone().multiply(spot(s*h*.21,-h*.06,.65,s*.13,h*.32,.07,-s*1.52)),shades[2],.31);
  }
  maple(f,fan.clone().multiply(spot(0,h*.225,.22,.2-d()*.4,h*.78,.15,.17-d()*.35)),shades[2],.58);
  maple(f,fan.clone().multiply(spot(.05,-h*.065,.55,.18,h*.47,.2,.27)),shades[0],.35);
  if (!low || seed%3===0) {
    f.place(fan).tube([[0,-h*.13,.75],[.08,-h*.28,.8]],.046,5,{c:TWINE,k:ROPE,m:.05});
    conker(f,fan.clone().multiply(spot(.08,-h*.28,.8,.08,.48,.42)),0,low);
  }
}
/** The side strings sag under the weight of the chestnuts, leaving all hooks free. */
function garland(f: Forge, centre: Matrix4, wide: number, drop: number, count: number, low: boolean) {
  const point = (k:number):V3=>[(k-.5)*wide,-4*k*(1-k)*drop,0];
  f.place(centre).tube(Array.from({length:count+1},(_,i)=>point(i/count)),.074,5,{c:TWINE,k:ROPE,m:.086});
  for (let i=1;i<count;i++) {
    const [x,y] = point(i/count);
    const d = Math.min(1.54,wide/count*1.28);
    maple(f,centre.clone().multiply(spot(x,y-.4*d,.11,.25*Math.sin(i),d,.07,Math.PI+.26*Math.sin(i*3.8))),OCTOBER[(i*3+1)%5],.18);
    if (i%3===1 || !low) conker(f,centre.clone().multiply(spot(x,y,.16,0,.16,.32)),0,low);
  }
}
/** The bar above everything, its hooks, and a ball at each end. */
function bar(f: Forge, low: boolean): void {
  const n = low ? 9 : 14, y = BAR.high, z = BAR.z, end = BAR.half + 0.7; f.place(); for (let i = 0; i < 9; i++) { const a = -end + (i / 9) * end * 2, b = -end + ((i + 1) / 9) * end * 2; f.tube([[a, y, z], [b, y, z]], i % 2 ? 0.33 : 0.3, n, i%2 ? {c:TWINE,k:ROPE,m:.18} : plank("#763b23")); }
  for (const q of [1, -1]) { f.egg([q * end, y, z], [0.56, 0.56, 0.56], paint(YELLOW), low ? 10 : 16, low ? 7 : 10); f.tube([[q * (BAR.half - 2.6), y, z], [q * BAR.half, y - 2.4, z - 1.3]], 0.13, 6, paint(YELLOW)); f.tube([[q * (BAR.half - 2.6), y, z], [q * BAR.half, y - 2.4, z + 1.3]], 0.13, 6, paint(YELLOW)); }
  for (const q of [-1,1]) {
    garland(f,spot(q*11.6,y-.24,z+.31),9.8,2.3,10,low);
    conker(f,spot(q*end,y,z,0,.78,.14),0,low);
  }
  for(const x of HOOKS) { f.place(spot(x, y, z, 0, 1, 0, Math.PI / 2)).lathe([[0.42, -0.34], [0.48, -0.28], [0.48, 0.28], [0.42, 0.34], [0.3, 0.34]], n, steel); f.place().tube(ring(low ? 8 : 12, 0.24).map(([a, , b]): V3 => [x + a, y - 0.55 + b, z]), 0.075, 5, steel, true); }
}
export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry {
  const f = new Forge(0.9, low); bar(f, low); for (const s of spec.solids) make[s.look](f, s, spot(s.pos[0], 0, s.pos[2], -s.turn), low); return f.done();
}

/** The park. Nothing of it can be reached. */
export function buildRing(low: boolean): BufferGeometry {
  const f = new Forge(1.2, low), r = dice(11), posts = low ? 36 : 56, R = 24.6, gap = (a: number) => Math.cos(a) > 0.95;
  // A low fence of bent tubes, painted in turns.
  for (let i = 0; i < posts; i++) { const a = (i / posts) * Math.PI * 2, b = ((i + 0.82) / posts) * Math.PI * 2; if (gap(a + 0.05)) continue; const p = (q: number, y: number): V3 => [Math.sin(q) * R, y, -Math.cos(q) * R], c = [SKY, YELLOW, CREAM][i % 3]; f.place().tube([p(a, 0), p(a, 0.95), p(a + (b - a) * 0.12, 1.15), p(b - (b - a) * 0.12, 1.15), p(b, 0.95), p(b, 0)], 0.075, low ? 4 : 6, paint(c)); if (!low) f.tube([p(a, 0.55), p(b, 0.55)], 0.05, 5, paint(c)); }
  // Benches and lamps.
  for (let i = 0; i < 6; i++) { const a = [0.62, -0.7, 1.75, -1.85, 2.6, -2.7][i], at = spot(Math.sin(a) * 27, 0, -Math.cos(a) * 27, -a); f.place(at); for (let k = 0; k < 3; k++) f.brick([0, 0.62, -0.28 + k * 0.28], [2.6, 0.09, 0.22], 0.03, plank()); for (let k = 0; k < 2; k++) f.brick([0, 0.95 + k * 0.28, -0.46], [2.6, 0.2, 0.08], 0.03, plank()); for (const x of [1, -1]) f.tube([[x, 0, 0.3], [x, 0.58, 0.28], [x, 0.58, -0.38], [x, 1.35, -0.52]], 0.07, 5, paint(NAVY)); }
  for (const a of [0.38, -0.42, 1.25, -1.3, 2.2, -2.25]) { f.place(spot(Math.sin(a) * 26, 0, -Math.cos(a) * 26)).lathe([[0.32, 0], [0.26, 0.3], [0.1, 0.5], [0.08, 4.4], [0.3, 4.5], [0.24, 4.6]], low ? 6 : 9, paint(NAVY)).egg([0, 5, 0], [0.42, 0.46, 0.42], { c: "#ffe7b0", k: GLOW }, low ? 8 : 12, low ? 6 : 8); f.lathe([[0.46, 5.3], [0.2, 5.55], [0, 5.62]], 8, paint(NAVY)); }
  // A cord hung between the four lamps beyond the jail.
  for(const s of [-1,1]) {
    const a = s>0 ? .38 : -.42, b = s>0?1.25:-1.3, mid=(a+b)*.5;
    const radius=26*Math.cos((a-b)*.5);
    garland(f,spot(Math.sin(mid)*radius,4.39,-Math.cos(mid)*radius,-mid),52*Math.abs(Math.sin((a-b)*.5)),1.33,14,low);
  }
  // Trees in two rows, in all colors of October. Behind the camera there are fewer.
  const colors = OCTOBER, n = low ? 21 : 30; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.12, q = 30 + (i % 2) * 6 + r() * 2.5; if (Math.cos(a) < -0.55 && i % 2) continue; const h = 7.5 + r() * 4 + (i % 2) * 1.6; tree(f, spot(Math.sin(a) * q, 0, -Math.cos(a) * q), h, 1.25, colors[(i * 5) % 6], low, i + 5); }
  // A second line of ferns closes the view below the canopy.
  for(let i=0;i<42;i++) {
    const a=i*Math.PI/21, x=Math.sin(a),z=-Math.cos(a);
    maple(f,spot(38*x,1.5,38*z,-a,[10.5,8+r()*4,1],.1,.34*Math.sin(i)),i%3?"#7b4829":"#a67921",.19);
  }
  // A heap of raked leaves with a broom in it.
  for (const [x, z, s] of [[24.8 * Math.sin(1.05), -24.8 * Math.cos(1.05), 1.5], [-27, 9, 1.8]] as const) f.place().egg([x, 0.1, z], [s, s * 0.6, s], { c: "#cf8e2f", k: LEAF, b: 0.05 }, 12, 6);
  return f.done();
}
export const TWIST: Style = { c: TWINE, k: ROPE, m: 0.09 };
