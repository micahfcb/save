/** What stands on the napkin, and the lunch around it: a braided loaf as the edge, buns as hills, cut fruit as large as houses, the steel walls of the box, its open lid, and the trees of the park. */
import type { BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Kiln, put, round, type Glaze } from "../songland/kiln.ts";
import { STUFF } from "./food.ts";

const WHITE = "#fbf3df", CREAM = "#f3e2b8", BROWN = "#8a4513", GOLD = "#d98a35", LEAF = "#5aa838", LIME = "#a5cf4a", TEAL = "#17b3a6", CARROT = "#f08020", STEEL = "#dfe3e8";
export const springsOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
const crust: Glaze = { color: GOLD, over: BROWN, kind: STUFF.crust }, crumb: Glaze = { color: WHITE, over: CREAM, kind: STUFF.bread }, wet = (color: string, over = color): Glaze => ({ color, over, kind: STUFF.wet }), steel: Glaze = { color: STEEL, kind: STUFF.steel };
type Fine = (k: number) => number;

/** Half a sandwich that stands on its long side: bread, salad, cheese, bread. */
function sandwich(on: Kiln, at: (z: number, more?: number, y?: number) => Kiln, w: number, d: number, h: number, n: Fine): void {
  const tri = (k: number): [number, number][] => { const p: [number, number][] = [], c: [number, number][] = [[-w / 2 * k, 0], [w / 2 * k, 0], [0, h * k]], m = n(4); c.forEach(([x, y], i) => { const [ax, ay] = c[(i + 2) % 3], [bx, by] = c[(i + 1) % 3], la = Math.hypot(ax - x, ay - y), lb = Math.hypot(bx - x, by - y), r = i === 2 ? 0.55 : 0.4; for (let j = 0; j <= m; j++) { const u = j / m, q = (1 - u) * (1 - u), s = 2 * u * (1 - u), t = u * u; p.push([(x + (ax - x) / la * r) * q + x * s + (x + (bx - x) / lb * r) * t, (y + (ay - y) / la * r) * q + y * s + (y + (by - y) / lb * r) * t]); } }); return p; };
  const slab = d * 0.27; for (const s of [1, -1]) { at(s * (d / 2 - slab / 2)).cut(tri(1), slab, crust, 0.12); at(s * (d / 2 - slab / 2), s > 0 ? 0 : Math.PI, 0.26).cut(tri(0.86), slab + 0.05, crumb, 0.05, false); }
  at(0.26, 0, 0.05).cut(tri(0.97), 0.2, wet("#ffc93a"), 0.05); at(-0.02, 0, 0.02).cut(tri(0.95), 0.18, wet("#f7a8a0", "#fbd3c8"), 0.05);
  // The salad hangs out in waves.
  at(-0.3); const edge: V3[] = Array.from({ length: 19 }, (_, i) => { const k = i / 18, s = Math.abs(k - 0.5) * 2, side = k < 0.5 ? -1 : 1; return [side * s * w * 0.53, h * 1.03 * (1 - s) + 0.05, 0.16 * Math.sin(i * 2.3)]; }); on.roll(edge, (k) => 0.15 + 0.05 * Math.sin(k * 60), wet(LEAF, LIME), n(40), n(7));
}
function broccoli(on: Kiln, h: number, wide: number, n: Fine): void {
  const stem = wet("#b9d67a"), head: Glaze = { color: "#4f9c34", over: "#a9d65a", kind: STUFF.knobs }; on.roll([[0, -0.1, 0], [0.05, h * 0.3, 0], [0, h * 0.6, 0]], (k) => 0.48 * wide * (1 - 0.35 * k + 0.25 * k * k), stem, n(5), n(9));
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3, x = Math.sin(a) * wide, z = Math.cos(a) * wide; on.roll([[x * 0.1, h * 0.34, z * 0.1], [x * 0.5, h * 0.5, z * 0.5], [x * 0.75, h * 0.66, z * 0.75]], () => 0.2 * wide, stem, n(3), n(6)); on.ball([x * 0.78, h * 0.70, z * 0.78], [0.62 * wide, 0.54 * wide, 0.62 * wide], head, n(11), n(7), 2.3); }
  on.ball([0, h * 0.84, 0], [0.86 * wide, h * 0.17, 0.86 * wide], head, n(14), n(8), 2.2);
}
function egg(on: Kiln, r: number, n: Fine): void {
  on.wheel([0, 0, 0], [[0.001, -r * 0.72], [r * 0.5, -r * 0.62], [r * 0.86, -r * 0.3], [r, 0.02], [r * 0.97, 0.1], [r * 0.9, 0.13], [r * 0.58, 0.12], [0.001, 0.1]], wet("#fffaf0"), n(26)); on.ball([0, 0.1, r * 0.08], [r * 0.56, r * 0.24, r * 0.56], wet("#ffb81f", "#ffd75a"), n(20), n(8));
}
function tomato(on: Kiln, r: number, h: number, n: Fine): void {
  on.ball([0, h * 0.48, 0], [r, h * 0.48, r], wet("#ee5b2e"), n(22), n(12), 2.2, (v) => { const a = Math.atan2(v.x, v.z), k = 1 + 0.035 * Math.cos(a * 6); v.x *= k; v.z *= k; if (v.y > h * 0.3) v.y -= 0.3 * Math.max(0, 1 - Math.hypot(v.x, v.z) / (r * 0.6)); });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; on.roll([[0, h * 0.86, 0], [Math.sin(a) * r * 0.4, h * 0.95, Math.cos(a) * r * 0.4], [Math.sin(a) * r * 0.75, h * 0.84, Math.cos(a) * r * 0.75]], (k) => 0.13 * (1 - 0.85 * k), wet(LEAF), n(4), n(5)); } on.roll([[0, h * 0.85, 0], [0.05, h * 1.0, 0], [0.16, h * 1.1, 0]], () => 0.08, wet(LEAF), n(3), n(6));
}
const turnOf = (s: Solid) => s.shape.kind === "round" ? Math.atan2(-s.pos[0], 4 - s.pos[2]) : -s.turn;
export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry {
  const on = new Kiln(), springs = springsOf(spec), n: Fine = (k) => (low ? Math.max(3, Math.round(k * 0.48)) : k);
  for (const s of spec.solids) {
    const [x, , z] = s.pos, yaw = turnOf(s); on.place(put(x, 0, z, yaw));
    if (s.look === "sandwich" && s.shape.kind === "box") { const { w, d } = s.shape, sy = Math.sin(yaw), cy = Math.cos(yaw); sandwich(on, (dz, more = 0, y = 0) => on.place(put(x + sy * dz, y, z + cy * dz, yaw + more)), w, d, s.h, n); }
    else if (s.look === "broccoli") broccoli(on, s.h, 1.35, n); else if (s.look === "tomato" && s.shape.kind === "round") tomato(on, s.shape.r, s.h, n);
    else if (s.look === "egg" && s.shape.kind === "round") { on.place(put(x, 0.98, z, yaw, 1, 0.42)); egg(on, s.shape.r, n); }
    else if (s.look === "carrots") for (const [a, y, b, t] of [[0, 0.26, -0.55, 0.05], [0.1, 0.26, 0.02, -0.04], [-0.1, 0.26, 0.56, 0.03], [0.05, 0.74, -0.26, -0.12], [0, 0.74, 0.3, 0.1]]) { const c = Math.cos(yaw), q = Math.sin(yaw); on.place(put(x + a * c + b * q, y, z - a * q + b * c, yaw + t)); on.ball([0, 0, 0], [1.88, 0.25, 0.25], wet(CARROT, "#ffb055"), n(16), n(8), 5); }
    else if (s.look === "jelly" && s.shape.kind === "box") { const no = springs.indexOf(s) + 1; on.ball([0, s.h / 2, 0], [s.shape.w / 2, s.h / 2, s.shape.d / 2], { color: TEAL, over: "#b8fff0", kind: STUFF.jelly, free: no }, n(26), n(16), 5); for (const [a, b, c] of [[0.5, 0.62, 0.4], [-0.55, 0.5, -0.2], [0.1, 0.4, -0.6]]) on.ball([a, s.h + 0.02, b * 0.7 + c * 0.4], [0.17, 0.05, 0.17], { color: "#d8fff6", kind: STUFF.jelly, free: no }, n(8), n(4)); }
  }
  return on.done();
}

/** A bun with a cut in its crust, and seeds. */
function bun(on: Kiln, r: number, h: number, n: Fine, seeds: boolean, roll: () => number): void {
  on.ball([0, h * 0.42, 0], [r, h * 0.58, r * 0.92], crust, n(24), n(12), 2.5); on.roll([[-r * 0.6, h * 0.9, r * 0.2], [0, h * 1.0, 0.05 * r], [r * 0.6, h * 0.9, -r * 0.2]], (k) => 0.16 * r * Math.sin(Math.PI * (0.08 + 0.84 * k)), crumb, n(9), n(6));
  if (seeds) for (let i = 0; i < n(16); i++) { const a = roll() * 6.28, q = 0.25 + 0.5 * roll(), y = h * (0.42 + 0.58 * Math.sqrt(1 - q * q)); on.ball([Math.sin(a) * r * q, y + 0.03, Math.cos(a) * r * q], [0.11, 0.07, 0.17], { color: "#fff0c0" }, 5, 3); }
}
/** A round slice that stands on its rim: a peel, white inside, and wedges or a middle with seeds. */
function slice(on: Kiln, r: number, peel: string, flesh: string, what: "wedges" | "seeds" | "pale", n: Fine): void {
  on.cut(round(r, n(34)), r * 0.34, wet(peel), 0.06 * r); on.cut(round(r * 0.92, n(30)), r * 0.36, wet(what === "seeds" ? "#dff0a0" : "#fff3d8"), 0.02, false);
  if (what === "wedges") for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, w = 0.33, p = (q: number, b: number): [number, number] => [Math.sin(a + b) * q * r, Math.cos(a + b) * q * r]; on.cut([p(0.12, 0), p(0.7, -w), p(0.82, -w * 0.72), p(0.86, 0), p(0.82, w * 0.72), p(0.7, w)], r * 0.42, wet(flesh, "#ffd080"), 0.05 * r, false); }
  else { on.cut(round(r * (what === "seeds" ? 0.86 : 0.8), n(28)), r * 0.39, wet(flesh), 0.03, false); if (what === "seeds") on.cut(round(r * 0.26, n(14)), r * 0.42, wet("#f2f5c4"), 0.04, false); const many = what === "seeds" ? n(18) : n(12); for (let i = 0; i < many; i++) { const a = i / many * Math.PI * 2, q = (what === "seeds" ? 0.40 : 0.5) * r; on.ball([Math.sin(a) * q, Math.cos(a) * q, r * 0.2], [0.05 * r, 0.05 * r, 0.025 * r], wet(what === "seeds" ? "#241a10" : "#eef6c8"), 5, 3); } }
}
/** A wedge of melon: green peel below, pink flesh with dark seeds. */
function melon(on: Kiln, r: number, n: Fine): void {
  const half = (k: number): [number, number][] => Array.from({ length: n(20) + 1 }, (_, i) => { const a = Math.PI + i / n(20) * Math.PI; return [Math.cos(a) * r * k, Math.sin(a) * r * k + r]; });
  on.cut(half(1), r * 0.5, wet("#2f8a3c"), 0.06); on.cut(half(0.93), r * 0.52, wet("#eaf5c0"), 0.03, false); on.cut(half(0.86), r * 0.55, wet("#ff7a86", "#ffb0b0"), 0.05, false); for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) / 9 * Math.PI, q = r * (i % 2 ? 0.45 : 0.66); on.ball([Math.cos(a) * q, Math.sin(a) * q + r - 0.1, r * 0.28], [0.12, 0.2, 0.05], wet("#2a1712"), 5, 4); }
}
function grapes(on: Kiln, r: number, color: string, roll: () => number, n: Fine): void { for (const [x, y, z] of [[0, 0, 0], [1.5, 0, 0.3], [-1.5, 0, 0.2], [0.75, 0, 1.3], [-0.75, 0, 1.3], [0.7, 1.3, 0.5], [-0.7, 1.3, 0.5], [0, 2.4, 0.4]]) on.ball([x * r, (y + 0.9) * r, z * r], [r * (0.92 + 0.12 * roll()), r, r], wet(color, "#e8d0ff"), n(12), n(8)); on.roll([[0, 3 * r, 0.3 * r], [0.2 * r, 4 * r, 0], [0.9 * r, 4.6 * r, 0]], () => 0.12 * r, wet("#7a8f3a"), n(4), 5); }
function cheese(on: Kiln, r: number, n: Fine): void { on.cut([[-r, 0], [r, 0], [r, r * 0.9], [-r, r * 0.55]], r * 0.9, wet("#ffcf45", "#ffe58a"), 0.08); for (const [x, y, q] of [[-0.5, 0.3, 0.13], [0.1, 0.5, 0.18], [0.55, 0.25, 0.12], [0.62, 0.66, 0.1]]) on.ball([x * r, y * r, r * 0.45], [q * r, q * r, 0.05], wet("#d99a20"), n(10), n(5)); }

/** Beyond this distance from the middle lie the walls of the box: they are bent into a box with round corners at the end. */
const WALL = 45;
export function buildLand(low: boolean): BufferGeometry {
  const on = new Kiln(), fine = low ? 0.42 : 0.88, n: Fine = (k) => Math.max(3, Math.round(k * fine)); let seed = 91; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const at = (a: number, r: number, y = 0, size = 1, more = 0, pitch = 0) => on.place(put(Math.sin(a) * r, y, -Math.cos(a) * r, Math.PI * 2 - a + more, size, pitch));
  // The edge: two strands of a braided loaf.
  on.place(); for (const s of [0, 1]) { const many = low ? 60 : 108; on.roll(Array.from({ length: many }, (_, i): V3 => { const a = i / many * Math.PI * 2, w = a * 36 / 2 + s * Math.PI; return [Math.sin(a) * (23.2 + 0.36 * Math.cos(w)), 0.42 + 0.30 * Math.sin(w), Math.cos(a) * (23.2 + 0.36 * Math.cos(w))]; }), () => 0.52, crust, low ? 216 : 360, low ? 5 : 8, true); }
  // Salad under the hills, and the steel bottom.
  on.wheel([0, 0, 0], [[23.6, 0.05], [25, 0.25], [30, 0.1], [WALL - 0.6, -0.1]].reverse() as [number, number][], { color: "#6fb445", over: LIME, kind: STUFF.knobs }, 48);
  const row = (many: number, r: number, wide: number, what: (i: number) => void) => { for (let i = 0; i < many; i++) { const a = (i + 0.35 + 0.3 * roll()) / many * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.12 && r < 30) continue; at(a, r + roll() * wide, -0.1, 0.85 + 0.35 * roll(), 0.4 * (roll() - 0.5)); what(i); } };
  row(20, 26.2, 1.4, (i) => { if (i % 4 === 0) bun(on, 2.2, 2.3, n, i % 8 === 0, roll); else if (i % 4 === 1) broccoli(on, 4.2, 1.5, (k) => Math.max(3, Math.round(k * fine * 0.7))); else if (i % 4 === 2) grapes(on, 0.72, i % 8 === 2 ? "#7d4bc0" : "#9ccb4a", roll, (k) => n(k * 0.75)); else tomato(on, 1.5, 2.6, n); });
  row(15, 31, 1.6, (i) => { const k = i % 5; if (k === 0) { bun(on, 3.9, 4.6, n, true, roll); } else if (k === 1) { on.ball([0, 0, 0], [0.01, 0.01, 0.01], wet(LEAF), 3, 2); } else if (k === 2) melon(on, 4, n); else if (k === 3) bun(on, 3.6, 3.8, n, false, roll); else cheese(on, 2.8, n); });
  // Fruit in slices, each as large as a house, that leans on the hills.
  const cuts: [string, string, "wedges" | "seeds" | "pale"][] = [["#f28a1c", "#ffa63a", "wedges"], ["#8a6a3a", "#8fc63f", "seeds"], ["#3f9040", "#cfe8a0", "pale"], ["#f5c822", "#ffe070", "wedges"]];
  for (let i = 0; i < 11; i++) { const a = -2.9 + i * 0.571 + 0.1 * roll(), k = cuts[i % 4], r = 3.5 + 1.2 * roll(); at(a, 34.5, r * 0.86, 1, 0.3 * (roll() - 0.5), -0.16); slice(on, r, ...k, n); }
  // The walls: bright steel with a rolled lip and a step below it.
  const w = WALL; on.place(); on.wheel([0, 0, 0], ([[w - 1.4, -0.2], [w - 0.4, 0.5], [w, 1.8], [w, 9.6], [w, 9.6], [w + 0.5, 10], [w + 0.5, 12.4], [w + 0.2, 12.9], [w + 0.7, 13.4], [w + 1.4, 13.2], [w + 1.5, 12.6]] as [number, number][]).reverse(), steel, low ? 64 : 112);
  // The lid stands open behind the jail, with a round window pressed into it.
  on.place(put(0, 13, -w - 1.6, 0, 1, -0.24)); on.ball([0, 15.5, 0], [34, 15, 0.8], steel, n(40), n(14), 7); on.ball([0, 15.5, 0.7], [29, 11.5, 0.5], steel, n(40), n(12), 6); for (const s of [1, -1]) on.ball([s * 15, 0.3, 0.6], [2.6, 0.9, 1], steel, n(14), n(8), 4);
  // The park.
  const trees = low ? 11 : 17; for (let i = 0; i < trees; i++) { const a = 0.75 + i / (trees - 1) * (Math.PI * 2 - 1.5), h = 17 + 7 * roll(), r = 66 + 8 * roll(), leaf: Glaze = { color: ["#4f9a3c", "#6fb04a", "#3f8a44"][i % 3], over: "#b5dc6a", kind: STUFF.knobs }; at(a, r); on.ball([0, h, 0], [8.5, 7, 5], leaf, n(12), n(7), 2.2); on.ball([6, h - 3, 0], [6, 5, 4], leaf, n(10), n(6)); on.ball([-6, h - 2.4, 0], [6, 5, 4], leaf, n(10), n(6)); }
  const g = on.done(), p = g.getAttribute("position"), m = g.getAttribute("normal"), E = 5;
  // The round wall becomes a box with round corners.
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), y = p.getY(i); if (r < WALL - 1.5 || r > WALL + 1.6 || y > 13.5) continue; const c = Math.abs(x / r), s = Math.abs(z / r), k = 1 / (c ** E + s ** E) ** (1 / E); p.setXYZ(i, x * k, y, z * k); const flat = Math.hypot(m.getX(i), m.getZ(i)), nx = -Math.sign(x) * c ** (E - 1), nz = -Math.sign(z) * s ** (E - 1), l = Math.hypot(nx, nz) || 1, side = m.getX(i) * x + m.getZ(i) * z > 0 ? -1 : 1; m.setXYZ(i, nx / l * flat * side, m.getY(i), nz / l * flat * side); }
  return g;
}
