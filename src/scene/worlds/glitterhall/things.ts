/** What stands on the dance floor, as large as houses: vanity mirrors, perfume bottles, lipsticks, jewel boxes and velvet stools. And the hall around it: gold arches, curtains of sequins, a sun of gold behind the jail, and chandeliers. */
import type { BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Kiln, put, round, type Glaze } from "../songland/kiln.ts";
import { STUFF } from "./glam.ts";
import { BLUSH, CHAMPAGNE, CREAM, GOLD, PLUM, ROSE, SILVER, WINE } from "./light.ts";
import { starLine } from "./spot.ts";

export const springsOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
type Fine = (k: number) => number; type P = [number, number];
const gold: Glaze = { color: GOLD, kind: STUFF.gold }, glass = (color: string, over = CREAM): Glaze => ({ color, over, kind: STUFF.glass }), velvet = (color: string, over = ROSE): Glaze => ({ color, over, kind: STUFF.velvet }), sequin = (color: string, over = BLUSH): Glaze => ({ color, over, kind: STUFF.sequin }), satin = (color: string, over = BLUSH): Glaze => ({ color, over, kind: STUFF.satin }), pearl: Glaze = { color: "#fff3ea", kind: STUFF.pearl };
let lamps = 0; const bulb = (): Glaze => ({ color: "#fff0c8", kind: STUFF.bulb, free: (lamps = (lamps * 7 + 3) % 251) });
/** Straight sides and a round top, `w` wide, up to `h`. */
const arched = (w: number, h: number, n: number, y0 = 0): P[] => [[-w / 2, y0], [w / 2, y0], ...Array.from({ length: n + 1 }, (_, i): P => { const a = i / n * Math.PI; return [Math.cos(a) * w / 2, h - w / 2 + Math.sin(a) * w / 2]; })];
/** A bow of satin that looks to +z, about `k` wide on each side. */
export function bow(on: Kiln, at: V3, k: number, g: Glaze, n: Fine): void {
  const [x, y, z] = at; for (const s of [1, -1]) { on.roll([[x, y, z], [x + s * 0.55 * k, y + 0.42 * k, z + 0.10 * k], [x + s * 1.0 * k, y + 0.12 * k, z], [x + s * 0.55 * k, y - 0.28 * k, z + 0.10 * k], [x, y, z]], (q) => k * (0.10 + 0.13 * Math.sin(Math.PI * q)), g, n(16), n(7)); on.roll([[x, y, z], [x + s * 0.3 * k, y - 0.45 * k, z + 0.05], [x + s * 0.42 * k, y - 1.0 * k, z]], (q) => k * (0.07 + 0.12 * q), g, n(7), n(6)); }
  on.ball([x, y, z + 0.06 * k], [0.2 * k, 0.22 * k, 0.2 * k], g, n(10), n(7), 2.6);
}
function vanity(on: Kiln, w: number, h: number, n: Fine): void {
  const tall = h - 0.55, line = arched(w, tall, n(14), 0.5); on.cut(line, 0.5, gold, 0.12); on.cut(arched(w - 0.62, tall - 0.31, n(14), 0.81), 0.56, { color: "#ffe9f2", kind: STUFF.mirror }, 0.04, false); on.roll(arched(w - 0.62, tall - 0.31, n(12), 0.81).map(([x, y]): V3 => [x, y, 0.28]), () => 0.05, gold, n(44), n(5), true);
  // Bulbs around it, as in the room of a star.
  const many = 13; for (let i = 0; i < many; i++) { const k = i / (many - 1), side = tall - w / 2 - 0.9, arc = Math.PI * (w / 2 - 0.155), all = side * 2 + arc, d = k * all; const [x, y] = d < side ? [w / 2 - 0.155, 0.95 + d] : d < side + arc ? [Math.cos((d - side) / (w / 2 - 0.155)) * (w / 2 - 0.155), tall - w / 2 + Math.sin((d - side) / (w / 2 - 0.155)) * (w / 2 - 0.155)] : [-(w / 2 - 0.155), 0.95 + all - d]; on.ball([x, y, 0.32], [0.13, 0.13, 0.13], bulb(), n(9), n(6)); }
  on.cut(starLine(0.46).map(([x, y]): P => [x, y + tall + 0.24]), 0.22, gold, 0.07); for (const s of [1, -1]) on.roll([[s * w * 0.12, 0.62, 0], [s * w * 0.36, 0.34, 0.1], [s * w * 0.46, 0.08, 0.12]], (k) => 0.2 - 0.06 * k, gold, n(6), n(7)); on.ball([0, 0.36, 0], [w * 0.40, 0.2, 0.34], gold, n(14), n(6), 2.6);
}
function bottle(on: Kiln, r: number, h: number, color: string, n: Fine): void {
  on.wheel([0, 0, 0], [[0.001, 0.02], [r * 0.72, 0.02], [r * 0.80, 0.12], [r * 0.80, 0.12], [r, h * 0.20], [r * 1.0, h * 0.34], [r * 0.80, h * 0.50], [r * 0.34, h * 0.62], [r * 0.26, h * 0.66]], glass(color), n(10)); on.wheel([0, 0, 0], [[r * 0.82, 0], [r * 0.90, 0.02], [r * 0.90, 0.14], [r * 0.80, 0.18]], gold, n(24));
  on.wheel([0, 0, 0], [[r * 0.26, h * 0.62], [r * 0.40, h * 0.635], [r * 0.40, h * 0.70], [r * 0.24, h * 0.72], [r * 0.24, h * 0.76], [r * 0.32, h * 0.77], [0.001, h * 0.785]], gold, n(18)); on.ball([0, h * 0.88, 0], [r * 0.34, h * 0.125, r * 0.34], glass(BLUSH), n(8), n(5)); on.ball([0, h * 0.995, 0], [0.09, 0.09, 0.09], gold, n(8), n(5));
  // The pump: a ball of tulle with a tassel.
  on.roll([[r * 0.3, h * 0.67, 0], [r * 0.8, h * 0.74, 0.1], [r * 1.05, h * 0.60, 0.2]], () => 0.055, gold, n(9), n(5)); on.ball([r * 1.02, h * 0.50, 0.24], [0.36, 0.42, 0.36], { color: ROSE, over: BLUSH, kind: STUFF.sequin }, n(14), n(9)); on.wheel([r * 1.02, h * 0.5 - 0.95, 0.24], [[0.17, 0], [0.12, 0.3], [0.06, 0.5], [0.09, 0.56]].reverse() as P[], satin(CHAMPAGNE), n(9)); on.cut(starLine(r * 0.36).map(([x, y]): P => [x, y + h * 0.30]), r * 2.04, gold, 0.05);
}
function lipstick(on: Kiln, r: number, h: number, color: string, n: Fine): void {
  on.wheel([0, 0, 0], [[0.001, 0], [r * 0.98, 0], [r, 0.06], [r, h * 0.34], [r, h * 0.34], [r * 0.95, h * 0.355], [r * 0.95, h * 0.355], [r * 0.80, h * 0.355]], { color: WINE, over: ROSE, kind: STUFF.velvet }, n(26)); for (const y of [0.09, h * 0.30]) on.wheel([0, 0, 0], [[r * 1.0, y - 0.05], [r * 1.05, y - 0.03], [r * 1.05, y + 0.07], [r * 1.0, y + 0.09]], gold, n(26)); on.wheel([0, 0, 0], [[r * 0.82, h * 0.34], [r * 0.82, h * 0.60], [r * 0.82, h * 0.60], [r * 0.76, h * 0.615], [r * 0.62, h * 0.615]], gold, n(24));
  on.ball([0, h * 0.72, 0], [r * 0.64, h * 0.28, r * 0.64], satin(color, "#ffe0ea"), n(20), n(12), 3.2, (v) => { if (v.y > 0) v.y *= 1 - 0.34 * (v.z / (r * 0.64) + 1) * 0.5; }); on.cut(starLine(r * 0.34).map(([x, y]): P => [x, y + h * 0.185]), r * 2.06, gold, 0.04);
}
function casket(on: Kiln, at: (x: number, y: number, z: number, pitch: number) => Kiln, w: number, d: number, h: number, n: Fine, roll: () => number): void {
  const y = h * 0.42; at(0, 0, 0, 0); on.ball([0, y * 0.56 + 0.1, 0], [w / 2 - 0.04, y * 0.6, d / 2 - 0.04], sequin("#d13b86"), n(20), n(9), 6); for (const [yy, k] of [[0.14, 1], [y * 1.12, 1]]) on.roll([[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1]].flatMap(([a, , b], i, all): V3[] => { const [p, , q] = all[(i + 1) % 4]; return [[a * (w / 2 - 0.16) * k, yy, b * (d / 2 - 0.16) * k], [(a + p) / 2 * (w / 2) * k, yy, (b + q) / 2 * (d / 2) * k]]; }), () => 0.09, gold, n(40), n(6), true);
  for (const a of [1, -1]) for (const b of [1, -1]) on.ball([a * (w / 2 - 0.2), 0.1, b * (d / 2 - 0.2)], [0.18, 0.14, 0.18], gold, n(9), n(6)); on.cut(starLine(0.24).map(([x, q]): P => [x, q + y * 0.62]), d + 0.02, gold, 0.05);
  // Pearls and stones, more than fit in.
  for (let i = 0; i < n(26); i++) { const a = roll() * 6.28, q = Math.sqrt(roll()); on.ball([Math.sin(a) * q * (w / 2 - 0.35), y * 1.14 + 0.28 * (1 - q * q) + 0.06, Math.cos(a) * q * (d / 2 - 0.35)], [0.14, 0.14, 0.14], i % 3 === 0 ? glass(["#ff5fa6", "#a884ff", "#ffb14d"][i % 9 / 3 | 0]) : pearl, n(9), n(6)); }
  for (const s of [1, -1]) on.roll([[s * 0.4, y * 1.2, 0.5], [s * 0.7, y * 1.2, d / 2 + 0.02], [s * 0.8, y * 0.6, d / 2 + 0.10], [s * 0.5, y * 0.4, d / 2 + 0.10]], (k) => 0.055 + 0.03 * Math.abs(Math.sin(k * 40)), pearl, n(40), n(5));
  at(0, y * 1.16, -d / 2 + 0.05, -0.42); on.ball([0, h * 0.40, -0.05], [w / 2 - 0.04, h * 0.40, 0.16], sequin("#d13b86"), n(18), n(8), 6); on.ball([0, h * 0.40, 0.06], [w / 2 - 0.24, h * 0.31, 0.10], { color: "#ffe9f2", kind: STUFF.mirror }, n(16), n(6), 7); at(0, 0, 0, 0);
}
/** A round velvet stool with buttons and gold fringe. The ball bounces off it. */
function stool(on: Kiln, r: number, h: number, color: string, no: number, n: Fine): void {
  const v = { ...velvet(color, "#ffb0d2"), free: 0 }, by = (g: Glaze): Glaze => ({ ...g, free: no }); void v; on.ball([0, h * 0.66, 0], [r, h * 0.36, r], by(velvet(color, "#ffb0d2")), n(28), n(12), 2.6, (p) => { const a = Math.atan2(p.x, p.z), q = Math.hypot(p.x, p.z) / r; if (p.y > 0) p.y -= 0.05 * Math.cos(a * 8) ** 8 * q * (1 - q) * 4; const k = 1 + 0.025 * Math.cos(a * 16) * q; p.x *= k; p.z *= k; }); on.ball([0, h * 1.0, 0], [0.13, 0.07, 0.13], by(gold), n(9), n(5));
  on.wheel([0, 0, 0], [[r * 0.80, h * 0.05], [r * 0.93, h * 0.08], [r * 0.96, h * 0.42], [r * 1.0, h * 0.46], [r * 0.95, h * 0.52]], by(satin(CHAMPAGNE)), n(32)); for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * Math.PI * 2; on.ball([Math.sin(a) * r * 0.75, 0.1, Math.cos(a) * r * 0.75], [0.15, 0.13, 0.15], by(gold), n(8), n(5)); } on.roll(Array.from({ length: 16 }, (_, i): V3 => { const a = i / 16 * Math.PI * 2; return [Math.sin(a) * r * 0.99, h * 0.47, Math.cos(a) * r * 0.99]; }), () => 0.06, by(gold), n(48), n(5), true);
}
const turnOf = (s: Solid) => s.shape.kind === "round" ? Math.atan2(-s.pos[0], 4 - s.pos[2]) : -s.turn;
export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry {
  const on = new Kiln(), springs = springsOf(spec), n: Fine = (k) => (low ? Math.max(3, Math.round(k * 0.5)) : k); let seed = 17; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; let k = 0;
  for (const s of spec.solids) {
    const [x, , z] = s.pos, yaw = turnOf(s); on.place(put(x, 0, z, yaw)); k++;
    if (s.look === "mirror" && s.shape.kind === "box") vanity(on, s.shape.w, s.h, n); else if (s.look === "bottle" && s.shape.kind === "round") bottle(on, s.shape.r, s.h, k % 2 ? "#ff78b4" : "#c79bff", n); else if (s.look === "lipstick" && s.shape.kind === "round") lipstick(on, s.shape.r, s.h, k % 2 ? "#ff4f93" : "#e8327e", n);
    else if (s.look === "box" && s.shape.kind === "box") { const c = Math.cos(yaw), q = Math.sin(yaw); casket(on, (a, y, b, pitch) => on.place(put(x + a * c + b * q, y, z - a * q + b * c, yaw, 1, pitch)), s.shape.w, s.shape.d, s.h, n, roll); }
    else if (s.look === "pouf" && s.shape.kind === "round") stool(on, s.shape.r, s.h, ["#e0408c", "#8f4fc8"][springs.indexOf(s) % 2], springs.indexOf(s) + 1, n);
  }
  return on.done();
}

const BAYS = 16, WALL = 26;
export function buildHall(low: boolean): BufferGeometry {
  const on = new Kiln(), fine = low ? 0.5 : 1, n: Fine = (k) => Math.max(3, Math.round(k * fine)), wide = 2 * Math.PI * WALL / BAYS;
  const at = (a: number, r: number, y = 0, size = 1, pitch = 0) => on.place(put(Math.sin(a) * r, y, -Math.cos(a) * r, -a, size, pitch));
  // The edge of the floor: a string of pearls on a gold rail, with a gold star now and then.
  on.place(); on.wheel([0, 0, 0], [[22.75, 0], [22.75, 0.3], [22.75, 0.3], [22.95, 0.4], [23.6, 0.4], [23.8, 0.3], [23.8, 0]].reverse() as P[], gold, low ? 64 : 112); const pearls = 112; for (let i = 0; i < pearls; i++) { const a = i / pearls * Math.PI * 2; if (i % 14 === 7) { at(a, 23.25, 0.98); on.cut(starLine(0.62), 0.3, gold, 0.1); } else { at(a, 23.25, 0.72); on.ball([0, 0, 0], [0.42, 0.42, 0.42], pearl, low ? 8 : 14, low ? 5 : 9); } }
  on.place(); on.wheel([0, 0, 0], [[23.8, 0.05], [WALL + 2, 0.05]].reverse() as P[], velvet("#6a1c5a", "#c04a90"), 48);
  for (let b = 0; b < BAYS; b++) {
    const a = (b + 0.5) / BAYS * Math.PI * 2, mid = b / BAYS * Math.PI * 2;
    // A fluted column with a shell on top.
    at(a, WALL - 0.4); on.wheel([0, 0, 0], [[1.15, 0], [1.15, 0.7], [1.15, 0.7], [0.9, 0.8], [0.95, 1.05], [0.72, 1.25]], gold, n(16)); on.ball([0, 4.6, 0], [0.70, 3.6, 0.70], satin("#f4d3d6", "#fff0ea"), low ? 14 : 28, 3, 2, (v) => { const w = Math.atan2(v.x, v.z), q = 0.66 * (1 - 0.09 * (0.5 + 0.5 * Math.cos(w * 10))); v.x = Math.sin(w) * q; v.z = Math.cos(w) * q; }); on.wheel([0, 0, 0], [[0.66, 7.7], [0.86, 7.85], [0.74, 8.05], [1.05, 8.7], [1.2, 8.75], [1.2, 9.1]], gold, n(16)); on.ball([0, 9.35, 0.7], [0.34, 0.34, 0.34], bulb(), n(10), n(7));
    // The arch over the bay, with bulbs.
    at(mid, WALL - 0.4); const half = wide / 2 - 0.55, bend = (k: number, q = 1): V3 => { const u = Math.PI * k; return [Math.cos(u) * half * q, 9 + Math.sin(u) * 2.6 * q, 0]; }; on.roll(Array.from({ length: 9 }, (_, i) => bend(i / 8)), () => 0.34, gold, n(22), n(7)); for (let i = 1; i < 8; i++) { const [x, y] = bend(i / 8); on.ball([x, y, 0.36], [0.17, 0.17, 0.17], bulb(), low ? 5 : 9, low ? 4 : 6); }
    at(mid, WALL - 0.7, 11.9); on.cut(starLine(0.85), 0.4, gold, 0.13);
    // The curtain in it: folds of sequins, open in the middle and tied at the sides, and a swag above.
    at(mid, WALL + 0.5); const tone = b % 2 ? sequin("#d42a74", "#ff9cc4") : sequin("#a02478", "#f58ac4"), folds = 5;
    for (const s of [1, -1]) { for (let i = 0; i < folds; i++) { const k = (i + 0.5) / folds, x = s * half * (1.02 - k * 0.98), tie = s * half * (1.02 - k * 0.34); on.roll([[x, 11.6, 0.1 * (i % 2)], [x * 0.97 + tie * 0.03, 8, 0.2], [tie, 3.4, 0.3 + 0.08 * (i % 2)], [tie * 0.6 + x * 0.4, 0.1, 0.35]], (q) => 0.52 - 0.22 * Math.exp(-(((q - 0.66) / 0.13) ** 2)), tone, n(12), n(7)); } on.roll([[s * half * 1.05, 3.6, 0.2], [s * half * 0.84, 3.2, 0.85], [s * half * 0.6, 3.5, 0.6]], () => 0.12, gold, n(7), n(5)); }
    // Behind it: a tall window of rose glass in every second bay, a wall of velvet in the others.
    at(mid, WALL + 1.4); on.ball([0, 6, 0], [wide / 2 + 0.5, 6.4, 0.3], velvet(b % 2 ? "#5d1a63" : "#7a1d5c", "#d05a9c"), n(8), n(5), 8); if (Math.abs(Math.atan2(Math.sin(mid), Math.cos(mid))) > 0.2) { at(mid, WALL + 0.95); on.cut(arched(2.5, 7.4, n(12), 1.2), 0.24, gold, 0.08, false); on.cut(arched(2.0, 7.1, n(12), 1.5), 0.32, { color: "#ffe2ee", kind: STUFF.mirror }, 0.04, false); }
    at(mid, WALL - 0.1); for (const [w, y, d] of [[1, 11.2, 1.7], [0.62, 11.5, 1.0]]) on.roll([[-half * w, y, 0.2], [-half * w * 0.5, y - d * 0.75, 0.6], [0, y - d, 0.75], [half * w * 0.5, y - d * 0.75, 0.6], [half * w, y, 0.2]], (q) => 0.16 + 0.42 * Math.sin(Math.PI * q), satin(w === 1 ? "#e85a94" : "#ff9cc2"), n(14), n(7));
  }
  // The cornice, two rows of bulbs, and the wall above it up to the dome.
  on.place(); const W = WALL; on.wheel([0, 0, 0], [[W - 0.3, 12.2], [W - 1.1, 12.5], [W - 1.1, 13.0], [W - 1.1, 13.0], [W - 0.6, 13.2], [W - 1.5, 13.9], [W - 1.5, 14.3], [W + 0.4, 14.4], [W + 0.4, 14.4], [W + 0.4, 16.8], [W - 0.2, 17.2], [W - 0.2, 17.6], [W + 3, 17.8]].map(([r, y]): P => [r, y]).reverse(), gold, low ? 48 : 96);
  const row = low ? 48 : 96; for (let i = 0; i < row; i++) { const a = (i + 0.5) / row * Math.PI * 2; at(a, W - 1.15, 12.78); on.ball([0, 0, 0.12], [0.18, 0.18, 0.18], bulb(), low ? 4 : 7, low ? 3 : 5); } for (let i = 0; i < 32; i++) { at(i / 32 * Math.PI * 2, W + 0.35, 15.6); on.ball([0, 0, 0], [1.7, 0.95, 0.35], sequin(i % 2 ? "#e85a9f" : "#a03c9c"), n(12), n(6), 2.6); }
  // The great sun of gold behind the jail, with rays of sequins.
  const rays = 11; for (let i = 0; i < rays; i++) { const q = (i - (rays - 1) / 2) / rays * Math.PI * 1.02, long = i % 2 ? 8.2 : 10.4, y0 = 9.4, z = -WALL + 2.2, x = Math.sin(q), y = Math.cos(q), u = 0.62; on.place(put(0, y0, z)); const side = (k: number, l: number): P => [x * l + y * k, y * l - x * k]; on.cut([side(-u * 0.5, 2.4), side(u * 0.5, 2.4), side(u * 1.5, long - 0.8), side(0, long + 0.5), side(-u * 1.5, long - 0.8)], 0.3, i % 2 ? sequin("#ff5fa8") : gold, 0.09); on.ball([x * (long + 0.95), y * (long + 0.95), 0.1], [0.3, 0.3, 0.3], bulb(), n(10), n(7)); }
  on.place(put(0, 9.4, -WALL + 2.5)); on.cut(round(2.7, n(36)), 0.5, gold, 0.16); on.ball([0, 0, 0.2], [2.25, 2.25, 0.9], { color: "#ffd9ea", over: "#ff9cc8", kind: STUFF.tiles, free: 16 }, n(28), n(16));
  // Chandeliers: rings of bulbs with strings of pearls. The great one hangs in the middle.
  const lamp = (x: number, y: number, z: number, k: number, many: number) => { on.place(put(x, y, z, 0, k)); on.roll([[0, 9 / k, 0], [0, 2, 0]], () => 0.07, gold, 2, 5); for (const [r, h, m] of [[2.4, 0, many], [1.5, 0.9, Math.round(many * 0.6)]]) { on.roll(Array.from({ length: 12 }, (_, i): V3 => { const a = i / 12 * Math.PI * 2; return [Math.sin(a) * r, h, Math.cos(a) * r]; }), () => 0.1, gold, n(32), n(5), true); for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2; on.ball([Math.sin(a) * r, h + 0.3, Math.cos(a) * r], [0.15, 0.22, 0.15], bulb(), n(8), n(5)); on.ball([Math.sin(a) * r, h - 0.3, Math.cos(a) * r], [0.11, 0.18, 0.11], glass(BLUSH), n(6), n(4)); if (i % 2 === 0) on.roll([[Math.sin(a) * r, h, Math.cos(a) * r], [Math.sin(a) * r * 0.4, h + 0.35, Math.cos(a) * r * 0.4], [0, 1.9, 0]], () => 0.05, pearl, n(6), 4); } } on.ball([0, -0.35, 0], [0.62, 0.62, 0.62], { color: SILVER, over: BLUSH, kind: STUFF.tiles, free: 12 }, n(18), n(12)); on.ball([0, 1.9, 0], [0.4, 0.4, 0.4], gold, n(10), n(7)); };
  lamp(0, 15.5, 0, 1.9, 16); for (const a of [0.62, -0.62, 2.2, -2.2]) lamp(Math.sin(a) * 18, 11.4, -Math.cos(a) * 18, 0.85, 10);
  void PLUM; return on.done();
}
