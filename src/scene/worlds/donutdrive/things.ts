/** What stands in the bakery: soft sugar buns that throw everybody back, jars full of sprinkles, mugs, bowls with a whisk. Around it the counter with its trays, and behind them milk, flour and racks. */
import type { BufferGeometry, Matrix4 } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { dice } from "../painting/plan.ts";
import { Forge, donut, spot, type Style } from "./forge.ts";
import { BLUE, BUTTER, CHOCO, CREAM, GOLDEN, LILAC, MINT, PINK, SKY, STEEL } from "./light.ts";
import { CHROME, CLOTH, DOUGH, ENAMEL, GLASS, GLAZE, JAR, PLAIN, POWDER } from "./stuff.ts";

const TAU = Math.PI * 2, steel: Style = { c: STEEL, k: CHROME }, ICING = [PINK, CHOCO, CREAM, LILAC, MINT, BUTTER, SKY];
type P2 = [number, number];
const make: Record<string, (f: Forge, s: Solid, at: Matrix4, low: boolean) => void> = {
  /** A bun as soft as a cushion, with powdered sugar and a drop of jam. The ball bounces off it. */
  bun(f, s, at, low) {
    const r = (s.shape as { r: number }).r * 1.04, h = s.h, n = low ? 16 : 30, i = Number(s.id.slice(-1)), jam = ["#a8336b", "#6a3fb0", "#6a3fb0", "#a8336b"][i - 1], line = Array.from({ length: low ? 9 : 14 }, (_, k): P2 => { const a = -Math.PI / 2 + (k / (low ? 8 : 13)) * Math.PI; return [Math.max(0, Math.cos(a)) ** 0.62 * r, h * 0.52 + Math.sin(a) * h * 0.5 - (k > (low ? 6 : 10) ? 0.05 : 0)]; });
    f.place(at).lathe(line, n, { c: "#ffffff", k: POWDER }).lathe([[r * 1.012, h * 0.44], [r * 1.02, h * 0.52], [r * 1.012, h * 0.60]], n, { c: "#f3d49a", k: PLAIN }).egg([0.1, h * 1.0, 0.1], [0.42, 0.17, 0.38], { c: jam, k: GLAZE }, 12, 7).egg([0.38, h * 0.95, 0.42], [0.2, 0.10, 0.24], { c: jam, k: GLAZE }, 9, 5);
  },
  /** A jar as tall as a house. */
  jar(f, s, at, low) {
    const r = (s.shape as { r: number }).r * 0.94, h = s.h, n = low ? 18 : 34, c = s.id === "jar-1" ? PINK : SKY; f.place(at).lathe([[r * 0.9, 0], [r, 0.16], [r, h * 0.62]], n, { c: "#ffffff", k: JAR }).lathe([[r, h * 0.62], [r, h * 0.72], [r * 0.82, h * 0.80]], n, { c: "#dfeff2", k: GLASS }).lathe([[r * 0.9, h * 0.79], [r * 0.94, h * 0.81], [r * 0.94, h * 0.91], [r * 0.86, h * 0.94], [0.34, h * 0.96], [0.36, h * 1.02], [0.24, h * 1.06], [0, h * 1.07]], n, { c, k: ENAMEL });
    f.place(at.clone().multiply(spot(0, h * 0.38, r * 0.99))).press(Array.from({ length: 20 }, (_, k): P2 => { const a = (k / 20) * TAU, q = 0.68 + (k % 2 ? 0.05 : 0); return [Math.cos(a) * q, Math.sin(a) * q]; }), 0.06, { c: CREAM, k: PLAIN }, { c, k: ENAMEL }); donut(f, at.clone().multiply(spot(0, h * 0.38, r * 0.99 + 0.12, 0, [0.48, 0.48, 0.3])), 4, c === PINK ? CHOCO : PINK, low, { sprinkles: 8 });
  },
  /** A mug of milk with a swirl of cream. */
  cup(f, s, at, low) {
    const r = (s.shape as { r: number }).r * 0.92, h = s.h, n = low ? 18 : 32, c = s.id === "cup-1" ? "#58b7a4" : "#8b6fd6", st: Style = { c, k: ENAMEL }; f.place(at).lathe([[r * 0.78, 0], [r * 0.92, 0.08], [r, 0.4], [r, h - 0.08], [r * 0.96, h], [r * 0.88, h - 0.06], [r * 0.87, h - 0.34]], n, st).lathe([[r * 0.88, h - 0.32], [r * 0.5, h - 0.30], [0, h - 0.29]], n, { c: "#f2d3a6", k: ENAMEL }).lathe([[r * 1.004, h * 0.36], [r * 1.012, h * 0.4], [r * 1.012, h * 0.58], [r * 1.004, h * 0.62]], n, { c: CREAM, k: ENAMEL });
    for (let k = 0; k < 3; k++) f.egg([0.06 * k, h - 0.18 + k * 0.23, 0.04 * k], [0.72 - k * 0.2, 0.2, 0.72 - k * 0.2], { c: "#fffaf0", k: CLOTH }, low ? 10 : 18, 6); f.place(at.clone().multiply(spot(0, h * 0.48, 0, s.id === "cup-1" ? -0.7 : 0.7 + Math.PI))).tube(Array.from({ length: low ? 8 : 14 }, (_, k): V3 => { const a = -1.5 + (k / (low ? 7 : 13)) * 3; return [r * 0.9 + Math.cos(a) * 0.62, Math.sin(a) * 0.66, 0]; }), 0.15, low ? 6 : 9, st);
  },
  /** Batter in a steel bowl, and the whisk still stands in it. */
  bowl(f, s, at, low) {
    const r = (s.shape as { r: number }).r, h = s.h, n = low ? 18 : 32; f.place(at).lathe([[r * 0.45, 0], [r * 0.5, 0.1], [r * 0.82, h * 0.4], [r * 0.98, h * 0.88], [r * 1.05, h * 0.9], [r * 1.04, h * 0.96], [r * 0.93, h * 0.9]], n, steel).lathe([[r * 0.95, h * 0.84], [r * 0.6, h * 0.88], [0, h * 0.92]], n, { c: "#f7dfae", k: GLAZE });
    const w = at.clone().multiply(spot(0.35, h * 0.9, -0.1, s.id === "bowl-1" ? 0.4 : 2.5, 1, -0.42)); f.place(w).tube([[0, 1.0, 0], [0, 2.5, 0]], 0.13, low ? 6 : 9, { c: PINK, k: ENAMEL }).egg([0, 2.55, 0], [0.16, 0.12, 0.16], { c: PINK, k: ENAMEL }, 8, 5); for (let k = 0; k < (low ? 4 : 6); k++) { const a = (k / (low ? 4 : 6)) * Math.PI, m: V3[] = Array.from({ length: low ? 8 : 12 }, (_, i) => { const q = (i / (low ? 7 : 11)) * TAU - Math.PI, x = Math.sin(q) * 0.5; return [Math.cos(a) * x, 0.5 + 0.62 * Math.cos(q + Math.PI) * -1, Math.sin(a) * x]; }); f.tube(m, 0.03, 4, steel); }
  },
};
export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry { const f = new Forge(0.9, low); for (const s of spec.solids) make[s.look]?.(f, s, spot(s.pos[0], 0, s.pos[2], -s.turn), low); return f.done(); }

const RIM = 23.6;
/** The counter: wood with a steel edge, and donuts of every kind that lean on each other. `fans`: they hop when something funny happens. */
export function buildRing(low: boolean): BufferGeometry {
  const f = new Forge(1.2, low), n = low ? 40 : 60; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU, w = (TAU * RIM) / n + 0.12, at = spot(Math.sin(a) * RIM, 0, -Math.cos(a) * RIM, Math.PI * 2 - a); f.place(at).brick([0, 0.44, 0.2], [w, 0.88, 2.2], 0.03, { c: i % 2 ? "#e9a7bd" : "#fbe9cf", k: ENAMEL }).brick([0, 0.94, 0.2], [w, 0.16, 2.5], 0.05, { c: "#b8763a", k: ENAMEL }).brick([0, 0.94, 1.46], [w, 0.12, 0.06], 0.02, steel); } return f.done();
}
export function buildFans(low: boolean): BufferGeometry {
  const f = new Forge(0, low), d = dice(21), n = low ? 30 : 54, away = (a: number) => Math.cos(a) > 0.90; let k = 0;
  for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU + (d() - 0.5) * 0.03; if (away(a)) { d(); d(); continue; } const s = 1.0 + d() * 0.32, lying = d() < 0.28, c = ICING[Math.floor(d() * ICING.length)], y = 1.02 + (lying ? 0.32 * s : 0.94 * s), at = spot(Math.sin(a) * RIM, y, -Math.cos(a) * RIM, -a + (d() - 0.5) * 0.4, s, lying ? -Math.PI / 2 : -0.24); donut(f, at, 1 + (i % 9), c, true, { bone: 1 + (k++ % 7), sprinkles: i % 3 === 0 && !low ? 16 : i % 3 === 0 ? 6 : 0, stripes: i % 3 === 1 ? (c === CREAM || c === BUTTER ? CHOCO : "#fff6e4") : undefined }); }
  return f.done();
}
/** Behind the counter: bottles of milk, sacks of flour, a rolling pin as long as a bus. */
export function buildFar(low: boolean): BufferGeometry {
  const f = new Forge(1.4, low), n = low ? 14 : 24; for (const [a, kind] of [[-0.62, 0], [-0.86, 1], [0.60, 1], [0.86, 0], [1.35, 2], [-1.35, 1], [2.2, 0], [-2.2, 2], [2.9, 1]] as const) {
    const at = spot(Math.sin(a) * 28.5, 0, -Math.cos(a) * 28.5, -a); f.place(at);
    if (kind === 0) f.lathe([[1.7, 0], [1.9, 0.3], [1.9, 5.6], [1.0, 7.4], [0.92, 8.6], [1.06, 8.7], [1.06, 9.1]], n, { c: "#fbfaf2", k: ENAMEL }).lathe([[1.0, 9.1], [1.12, 9.15], [1.12, 9.7], [0, 9.9]], n, { c: BLUE, k: ENAMEL }).lathe([[1.92, 2.0], [1.94, 2.1], [1.94, 4.2], [1.92, 4.3]], n, { c: "#9fd3f0", k: ENAMEL });
    if (kind === 1) { f.egg([0, 2.5, 0], [2.5, 2.9, 1.8], { c: "#ead8b4", k: CLOTH }, n, 9, 0.6).egg([0, 5.6, 0], [1.6, 0.8, 1.1], { c: "#ead8b4", k: CLOTH }, n, 7, 0.8).tube([[-1.4, 5.0, 0.9], [0, 4.9, 1.35], [1.4, 5.0, 0.9]], 0.12, 5, { c: PINK, k: CLOTH }); f.place(at.clone().multiply(spot(0, 2.5, 1.78, 0, 1.5))); f.ring({ A: 0.6, B: 0.24, seed: 2 }, 16, 6, 0, GOLDEN, DOUGH); }
    if (kind === 2) f.place(at.clone().multiply(spot(0, 1.6, 0, 0.3, 1, 0, Math.PI / 2))).lathe([[0, -5.4], [0.5, -5.3], [0.55, -4.2], [0.32, -3.9], [1.4, -3.7], [1.45, 3.7], [0.32, 3.9], [0.55, 4.2], [0.5, 5.3], [0, 5.4]], n, { c: "#c98a4a", k: ENAMEL });
  }
  return f.done();
}
