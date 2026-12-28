/** What stands on the square: four noodle stalls, bamboo steamers, paper parasols that everybody bounces off, a lucky cat and crates. Behind it a street of narrow houses inside of a great lacquered box. */
import type { BufferGeometry } from "three";
import type { Solid, WorldSpec } from "../../../contract.ts";
import { type Glaze, put, round, scaled } from "../songland/kiln.ts";
import { Bench } from "./bench.ts";
import { FOOD } from "./foods.ts";
import { MADE } from "./lacquer.ts";

const RED = "#c4322b", DARK = "#33191f", GOLD = "#e8b13e", GREEN = "#1f7f62", CREAM = "#f6e6c6", PINE = "#b57a45", INK = "#262a52", BAMBOO = "#d9ab62", LAMP = "#ff8a3c", LEAF = "#7fd08a";
type N = (k: number) => number;
export const springsOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
/** A paper lantern with two black rings, `low` is its lower end. */
export function lantern(on: Bench, x: number, y: number, z: number, r: number, color: string, n: N, bright = 100): void {
  on.wheel([x, y, z], [[r * 0.45, -r * 1.05], [r * 0.86, -r * 0.7], [r, 0], [r * 0.86, r * 0.7], [r * 0.45, r * 1.05]], { color, kind: MADE.paper, free: bright }, n(14)); for (const s of [1, -1]) on.wheel([x, y + s * r * 1.08, z], [[r * 0.5, -r * 0.09], [r * 0.52, r * 0.09], [0.001, r * 0.1]], { color: DARK }, n(10));
}
/** Cloth strips over a door, each a little apart. */
function curtain(on: Bench, x: number, y: number, z: number, w: number, h: number, many: number, color: string): void { for (let i = 0; i < many; i++) on.board(x + ((i + 0.5) / many - 0.5) * w, y - h / 2, z + 0.03 * (i % 2), (w / many) * 0.93, h, 0.05, { color, over: CREAM, kind: MADE.cloth, free: 1 }, 0.02); }

function stall(on: Bench, i: number, n: N): void {
  const roof = [RED, GREEN, INK, RED][i % 4], wood: Glaze = { color: PINE, kind: MADE.wood }, dark: Glaze = { color: DARK };
  // The counter, two wheels, and a board to eat on.
  on.board(0, 0.78, 0, 4.7, 1.1, 2.3, wood); on.board(0, 0.72, 1.17, 4.3, 0.62, 0.08, { color: roof }); on.board(0, 1.4, 0.22, 5, 0.14, 2.8, { color: "#7a2b22" }, 0.05); on.board(0, 0.2, 0, 4.5, 0.14, 2, dark);
  for (const s of [1, -1]) { on.roll(Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return [s * 2.46, 0.52 + Math.cos(a) * 0.46, Math.sin(a) * 0.46] as [number, number, number]; }), () => 0.07, dark, n(20), 5, true); for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI; on.roll([[s * 2.46, 0.52 + Math.cos(a) * 0.44, Math.sin(a) * 0.44], [s * 2.46, 0.52 - Math.cos(a) * 0.44, -Math.sin(a) * 0.44]], () => 0.04, wood, 1, 5); }
    for (const z of [0.95, -0.95]) on.roll([[s * 2.2, 1.3, z], [s * 2.2, 3.5, z]], () => 0.075, dark, 1, 6); }
  // A roof of cloth over bent slats, with a scalloped edge.
  for (let k = 0; k < 8; k++) { const x = ((k + 0.5) / 8 - 0.5) * 5.6, g = { color: k % 2 ? CREAM : roof, kind: MADE.cloth }; on.roll([[x, 3.35, 1.75], [x, 3.95, 0.9], [x, 4.2, 0], [x, 3.95, -0.9], [x, 3.35, -1.75]], () => 0.36, g, n(9), 6); on.ball([x, 3.22, 1.82], [0.34, 0.24, 0.07], g, n(8), n(8) > 5 ? 5 : 3); }
  curtain(on, 0, 3.24, 1.32, 4.2, 0.72, 4, roof); for (const [x, c] of [[-2.35, LAMP], [2.35, LAMP]] as const) lantern(on, x, 2.62, 1.65, 0.36, c, n, 130);
  // Behind the counter it is warm: a glowing wall with bowls on a shelf.
  on.board(0, 2.3, -0.92, 4.2, 1.7, 0.08, { color: "#ffb765", kind: MADE.paper, free: 62 }, 0.02); on.board(0, 2.16, -0.7, 4.1, 0.08, 0.5, dark, 0.02); for (let k = 0; k < 5; k++) on.wheel([-1.6 + k * 0.8, 2.2, -0.66], [[0.12, 0], [0.26, 0.2], [0.28, 0.26], [0.2, 0.24]], { color: k % 2 ? CREAM : "#5f8fd0", kind: MADE.china }, n(12));
  // A pot that steams, two bowls, and what this stall sells, large on its roof.
  on.wheel([-1.35, 1.47, 0.2], [[0.5, 0], [0.56, 0.1], [0.56, 0.62], [0.6, 0.66], [0.5, 0.66]], { color: "#7d8596", kind: MADE.gold }, n(18)); on.wheel([-1.35, 2.08, 0.2], [[0.5, 0], [0.001, 0.02]], { color: "#e09a3c", kind: MADE.soup }, n(12));
  for (const x of [0.4, 1.4]) { on.wheel([x, 1.47, 0.75], [[0.16, 0], [0.18, 0.06], [0.38, 0.32], [0.4, 0.4], [0.34, 0.38]], { color: CREAM, over: RED, kind: MADE.china }, n(16)); on.ball([x, 1.82, 0.75], [0.31, 0.08, 0.31], { color: "#ffdd84", kind: MADE.noodle }, n(12), n(5)); }
}
/** Three baskets of bamboo, and a bun looks out. */
function steamer(on: Bench, r: number, n: N): void {
  const bam: Glaze = { color: BAMBOO, kind: MADE.wood }, edge: Glaze = { color: "#a5713a", kind: MADE.wood }; for (let k = 0; k < 3; k++) { const y = k * 0.62; on.wheel([k * 0.05, y, 0], [[r * 0.94, 0], [r * 0.96, 0.02], [r * 0.96, 0.5], [r * 0.86, 0.52]], bam, n(24)); for (const h of [0.08, 0.44]) on.wheel([k * 0.05, y + h, 0], [[r * 0.97, 0], [r, 0.03], [r, 0.09], [r * 0.97, 0.12]], edge, n(24)); }
  on.wheel([0.1, 1.84, 0], [[r * 0.9, 0], [r * 0.4, 0.05], [0.001, 0.05]], edge, n(18)); for (const [x, z] of [[-0.35, 0.3], [0.45, 0.2], [0.05, -0.4]]) { on.ball([x, 2.08, z], [0.42, 0.36, 0.42], { color: "#fff6e6", kind: MADE.food }, n(14), n(8)); on.ball([x, 2.42, z], [0.09, 0.07, 0.09], { color: "#fff6e6", kind: MADE.food }, 6, 4); }
}
/** The bone tells the shader which one it is, so that it shakes. */
function parasol(on: Bench, r: number, no: number, n: N): void {
  // It lies on its rim, leaned back, so that its colors look at the street.
  on.within(put(0, 0.95, 0.1, 0, 1, 1.0), () => {
    on.cone(r, 0.62, 10, ["#2fb39a", CREAM].map((color) => ({ color, kind: MADE.cloth, bone: no })), { color: "#7a2b22", bone: no }); on.roll([[0, 0.75, 0], [0, -1.1, 0]], () => 0.055, { color: "#7a2b22", bone: no }, 1, 6); on.ball([0, 0.68, 0], [0.13, 0.13, 0.13], { color: GOLD, kind: MADE.gold, bone: no }, n(8), n(5));
  });
}
/** A round lucky cat with one paw up. */
function cat(on: Bench, n: N): void {
  const white: Glaze = { color: "#fdf6e8", kind: MADE.china }, red: Glaze = { color: RED }; on.wheel([0, 0, 0], [[1.12, 0], [1.15, 0.12], [1.15, 0.12], [1.0, 0.26]], { color: DARK }, n(22)); on.ball([0, 1.0, 0], [0.92, 0.85, 0.8], white, n(20), n(12)); on.ball([0, 2.1, 0.06], [0.82, 0.66, 0.68], white, n(20), n(12), 2.2);
  for (const s of [1, -1]) { on.ball([s * 0.55, 2.68, 0.02], [0.24, 0.34, 0.14], white, n(8), n(6), 2, (v) => { v.x *= 1 - 0.9 * Math.max(0, v.y + 0.05); }); on.ball([s * 0.55, 2.66, 0.1], [0.13, 0.2, 0.09], { color: "#f19aa2" }, n(7), n(5), 2, (v) => { v.x *= 1 - 1.2 * Math.max(0, v.y + 0.05); }); on.roll([[s * 0.42, 2.2, 0.68], [s * 0.3, 2.3, 0.72], [s * 0.17, 2.2, 0.72]], () => 0.04, { color: DARK }, n(6), 5); on.ball([s * 0.42, 0.34, 0.66], [0.32, 0.2, 0.3], white, n(10), n(6)); }
  on.ball([0, 2.04, 0.74], [0.08, 0.06, 0.05], { color: "#e4606b" }, n(7), n(5)); on.roll([[-0.72, 1.62, 0.3], [0, 1.52, 0.72], [0.72, 1.62, 0.3], [0, 1.66, -0.6]], () => 0.09, red, n(20), n(6), true); on.ball([0, 1.36, 0.8], [0.17, 0.17, 0.12], { color: GOLD, kind: MADE.gold }, n(10), n(7));
  on.roll([[0.74, 1.3, 0.2], [1.02, 1.7, 0.34], [0.98, 2.3, 0.42]], () => 0.22, white, n(8), n(8)); on.ball([0.98, 2.42, 0.44], [0.27, 0.27, 0.22], white, n(10), n(7)); on.ball([-0.36, 0.95, 0.76], [0.42, 0.56, 0.09], { color: GOLD, kind: MADE.gold }, n(14), n(8)); on.roll([[-0.8, 1.35, 0.3], [-0.75, 1.1, 0.7], [-0.45, 1.02, 0.86]], () => 0.18, white, n(7), n(7));
}
function crate(on: Bench, w: number, d: number, h: number, n: N): void {
  const wood: Glaze = { color: "#a86f3c", kind: MADE.wood }; for (let k = 0; k < 3; k++) for (const s of [1, -1]) { on.board(0, 0.18 + k * 0.36, s * d * 0.47, w, 0.27, 0.09, wood, 0.02); on.ball([s * w * 0.47, 0.18 + k * 0.36, 0], [0.05, 0.135, d * 0.47], wood, 4, 2, 8); } on.board(0, 0.5, 0, w * 0.92, 0.9, d * 0.86, { color: DARK, kind: MADE.wood }, 0.02);
  for (const [x, z, c] of [[-0.6, 0.1, "#e2413c"], [0.05, -0.2, "#7cc653"], [0.6, 0.15, "#ffa51f"], [0, 0.34, "#e2413c"]] as const) on.ball([x, h - 0.12, z], [0.32, 0.29, 0.32], { color: c, kind: MADE.food }, n(10), n(6));
}
export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry {
  const on = new Bench(); on.plain = low; const n: N = (k) => Math.max(5, Math.round(k * (low ? 0.5 : 1))), springs = springsOf(spec); let stalls = 0;
  for (const s of spec.solids) {
    on.place(put(s.pos[0], 0, s.pos[2], -s.turn)); const r = s.shape.kind === "round" ? s.shape.r : 1;
    if (s.look === "stall") {
      stall(on, stalls, n); const v = -s.turn; on.place(put(s.pos[0] + Math.sin(v) * 0.6, 4.35, s.pos[2] + Math.cos(v) * 0.6, v, 1.15)); FOOD[["fish", "corn", "onion", "egg"][stalls++ % 4]](on, { bone: 0 }, (k) => Math.max(5, Math.round(k * (low ? 0.4 : 0.8))));
    } else if (s.look === "steamer") steamer(on, r, n); else if (s.look === "parasol") parasol(on, r, springs.indexOf(s) + 1, n); else if (s.look === "cat") cat(on, n); else if (s.shape.kind === "box") crate(on, s.shape.w, s.shape.d, s.h, n);
  }
  // Strings of lanterns from roof to roof, high over the square. They are here and not with the houses, because what is made here gives way when it hangs before the camera.
  for (let s = 0; s < 5; s++) { const a = 0.35 + s * 1.257, b = a + 1.2 + 0.15 * (s % 2), y0 = 9.6 + (s % 3) * 0.8; on.place(); const p = [Math.sin(a) * 24.5, -Math.cos(a) * 24.5], q = [Math.sin(b) * 24.5, -Math.cos(b) * 24.5], way = (k: number): [number, number, number] => [p[0] + (q[0] - p[0]) * k, y0 - Math.sin(k * Math.PI) * 1.9, p[1] + (q[1] - p[1]) * k]; on.roll([0, 0.25, 0.5, 0.75, 1].map(way), () => 0.035, { color: DARK }, n(16), 4); for (let k = 1; k < 9; k++) { const [x, y, z] = way(k / 9); lantern(on, x, y - 0.55, z, 0.42, (k + s) % 4 === 0 ? LEAF : (k + s) % 4 === 2 ? "#ffd27a" : LAMP, n, 125); } }
  return on.done();
}

/** One narrow house of the street: windows with light in them, a small roof between two floors, a sign that hangs out and a lantern at the door. */
function house(on: Bench, w: number, h: number, i: number, n: N, plain: boolean): void {
  const wall = ["#5a2a2c", "#2d3560", "#264f48", "#6b3a2a", "#43264a"][i % 5], frame: Glaze = { color: DARK }, tile: Glaze = { color: ["#28406b", "#1f5a50", "#5b2230"][i % 3], kind: MADE.tile }, light = (free: number): Glaze => ({ color: i % 4 === 1 ? "#ffd79a" : "#ffb45e", kind: MADE.paper, free });
  on.board(0, h / 2, -1.5, w, h, 3, { color: wall, kind: MADE.wood }, 0.05); const eave = (y: number, out: number) => { on.within(put(0, y, 0.1, 0, 1, -0.95), () => on.board(0, 0, 0, w + 0.5, out, 0.22, tile, 0.05)); on.board(0, y - 0.3, 0.42, w + 0.5, 0.12, 0.1, { color: GOLD, kind: MADE.gold }, 0.02); };
  eave(3.5, 1.7); eave(h - 0.1, 1.9);
  // Below: a shop with light, posts and cloth.
  on.board(0, 1.5, 0.03, w * 0.8, 2.6, 0.06, light(58), 0.02); for (const x of [-0.42, -0.14, 0.14, 0.42]) on.board(x * w, 1.5, 0.08, 0.12, 2.7, 0.1, frame, 0.02); if (!plain) { curtain(on, 0, 2.86, 0.2, w * 0.82, 0.85, 3, [RED, INK, GREEN][i % 3]); lantern(on, w * 0.42, 2.45, 0.62, 0.38, i % 3 === 2 ? LEAF : LAMP, n, 120); }
  // Above: round and square windows.
  for (let f = 0; 4.9 + f * 2.1 < h - 0.9; f++) for (const x of w > 4.4 ? [-0.27, 0.27] : [0]) { const y = 5 + f * 2.1, on1 = (i * 7 + f * 3 + (x > 0 ? 1 : 0)) % 4 > 0; if ((i + f) % 3 === 0) { on.cut(round(0.62, n(18)).map(([p, q]) => [p + x * w, q + y] as [number, number]), 0.14, light(on1 ? 66 : 8), 0.03, false); on.board(x * w, y, 0.1, 0.07, 1.2, 0.06, frame, 0.01); on.board(x * w, y, 0.1, 1.2, 0.07, 0.06, frame, 0.01); } else { on.board(x * w, y, 0.03, 1.35, 1.15, 0.1, light(on1 ? 62 : 8), 0.02); for (const q of [-0.34, 0, 0.34]) on.board(x * w + q, y, 0.09, 0.06, 1.15, 0.06, frame, 0.01); } }
}
export const BOX = { side: 33, high: 21 };
export function buildLand(low: boolean): BufferGeometry {
  const on = new Bench(); on.plain = low; const n: N = (k) => Math.max(4, Math.round(k * (low ? 0.5 : 1))); let seed = 41; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // The rim of the square: a low wall of black lacquer with a gold line.
  on.wheel([0, 0, 0], [[22.4, 0], [22.45, 0.5], [22.45, 0.5], [23, 0.56], [23.3, 0.5], [23.3, 0.5], [23.4, -0.1]], { color: DARK }, low ? 48 : 90, (k) => (k > 0.2 && k < 0.5 ? 0.7 : 0)); on.wheel([0, 0, 0], [[22.62, 0.55], [22.72, 0.64], [22.9, 0.64], [23, 0.56]], { color: GOLD, kind: MADE.gold }, low ? 48 : 90);
  // The street all round. In front of the jail there is a gap.
  const many = 24; for (let i = 0; i < many; i++) { const a = ((i + 0.5) / many) * Math.PI * 2, x = Math.sin(a) * 27.4, z = -Math.cos(a) * 27.4; on.place(put(x, 0, z, Math.atan2(-x, -z))); house(on, 5.6 + 0.9 * roll(), 7.4 + ((i * 5) % 4) * 1.5 + roll(), i, n, low && i % 2 === 1); }
  // Signs that hang out over the square: a fish, a bowl, a cob of corn.
  ["fish", "egg", "corn", "onion", "fish", "corn"].forEach((id, k) => { const a = 0.42 + k * 1.05, x = Math.sin(a) * 24.4, z = -Math.cos(a) * 24.4; on.place(put(x, 5.3, z, Math.atan2(-x, -z), 1.7)); FOOD[id](on, { bone: 0 }, (q) => Math.max(5, Math.round(q * (low ? 0.4 : 0.7)))); on.roll([[-0.8, 1.75, 0], [0.8, 1.75, 0]], () => 0.06, { color: DARK }, 1, 5); });
  // The box: four walls of red lacquer with a gold edge and clouds of gold on them, and the paper moon on its string.
  const B = BOX; for (let k = 0; k < 4; k++) {
    on.place(put(Math.sin(k * Math.PI / 2) * B.side, 0, -Math.cos(k * Math.PI / 2) * B.side, -k * Math.PI / 2)); on.board(0, B.high / 2 - 1, -0.6, B.side * 2 + 1.2, B.high, 1.2, { color: "#2a1c3d" }, 0.2); on.board(0, B.high - 0.7, -0.3, B.side * 2 + 1.6, 1.1, 1.9, { color: "#8e2524" }, 0.25); on.board(0, B.high - 0.7, 0.72, B.side * 2, 0.22, 0.16, { color: GOLD, kind: MADE.gold }, 0.04);
    for (let c = 0; c < 4; c++) { const x = -22 + c * 14 + 5 * roll(), y = 13.4 + 3.4 * roll(), s = 1.5 + 0.7 * roll(), g: Glaze = { color: "#c99a45", kind: MADE.gold }; for (const [q, w, r] of [[0, 4, 0.5], [-1.2, 2.6, 0.5], [1.4, 2.4, -0.4]]) on.ball([x + q * s, y + r * s * 0.9, 0.2], [w * s * 0.55, 0.42 * s, 0.14], g, n(12), 4, 3.4); }
  }
  on.place(put(9.5, 16.6, -30.5, 0)); on.cut(scaled(round(1, low ? 28 : 44), 3.5), 0.5, { color: "#ffe9b8", kind: MADE.paper, free: 108 }, 0.12, false); on.roll([[0, 3.4, 0], [0, 6, 0]], () => 0.05, { color: DARK }, 1, 4); on.roll(Array.from({ length: 12 }, (_, i) => { const a = Math.PI * (0.62 + i * 0.075); return [Math.sin(a) * 2.2, Math.cos(a) * 2.2, 0.28] as [number, number, number]; }), (k) => 0.5 * Math.sin(k * Math.PI) + 0.02, { color: "#ffd48a", kind: MADE.paper, free: 92 }, n(14), 5);
  return on.done();
}
