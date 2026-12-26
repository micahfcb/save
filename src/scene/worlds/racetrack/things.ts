/** What stands on the board, and the great track with its loops that runs around it on posts. One mesh for the arena, one for the ring, one for the flags. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { FORKS, LAP, ROAD, nearest, onLoop, onRoad } from "../../../sim/bosses/turbo-track.ts";
import { dice } from "../painting/plan.ts";
import { CHECK, CHROME, FLAKE, FOAM, Forge, LAMP, PLASTIC, RUBBER, STRIPE, spot, type Style } from "./forge.ts";
import { KINDS, toyWheel, vehicle } from "./vehicles.ts";

const CREAM = "#f6e8c8", TEAL = "#159c9a", GOLD = "#ffc93c", BERRY = "#c92c62", VIOLET = "#6a4bc4", MINT = "#7fd6a2", NIGHT = "#2a2036", BLUE = "#2f7fe0", ROSE = "#f283b0", LIME = "#a5cf3c";
export const PAINTS = [TEAL, GOLD, BLUE, "#e8604c", LIME, VIOLET, ROSE, "#f0efe6"];
type P2 = readonly [number, number];
/** Outline of a lying tire. A weak tablet does without its lower face. */
const flat = (r: number, h: number, low = false): P2[] => (low ? [[r * 0.86, 0], [r, h * 0.22], [r, h * 0.78], [r * 0.86, h], [r * 0.5, h]] : [[r * 0.5, 0], [r * 0.86, 0], [r, h * 0.22], [r, h * 0.78], [r * 0.86, h], [r * 0.5, h]]);

const make: Record<string, (f: Forge, s: Solid, at: Matrix4, low: boolean) => void> = {
  /** Three rows of soft toy tires, tied together. Painted ones between them, so that it looks like fun and not like a wall. */
  tires(f, s, at, low) {
    const w = (s.shape as { w: number }).w, n = Math.round(w / 1.12), r = w / n / 2 + 0.05, h = s.h / 3; for (let row = 0; row < 3; row++) for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * (w / n) + (row === 1 ? 0.08 : -0.04), loud = (i + row) % 2 === 0; f.place(at.clone().multiply(spot(x, row * h, (row - 1) * 0.05 * (i % 2 ? 1 : -1)))).lathe(flat(r, h * 0.98, low), low ? 10 : 14, (k) => ({ c: k === (low ? 1 : 2) && loud ? (row === 1 ? GOLD : CREAM) : "#35303f", k: RUBBER, o: k === 0 || k === (low ? 3 : 4) ? 0.8 : 1 })); }
    f.place(at); for (let i = 0; i < n - 1; i++) f.egg([-w / 2 + (i + 1) * (w / n), s.h - 0.02, 0], [0.17, 0.08, 0.17], { c: BERRY }, 7, 4);
  },
  /** A tool chest of a toy workshop: three drawers with chrome handles, on top a wrench and a screwdriver. */
  toolbox(f, s, at, low) {
    const { w, d } = s.shape as { w: number; d: number }, paint: Style = { c: s.id === "tool-1" ? TEAL : VIOLET, k: FLAKE }; f.place(at).brick([0, s.h * 0.46, 0], [w, s.h * 0.92, d], 0.14, paint).brick([0, s.h * 0.95, 0], [w * 0.94, 0.12, d * 0.88], 0.05, { c: NIGHT, k: RUBBER });
    for (let i = 0; i < 3; i++) for (const q of [1, -1]) { f.brick([0, 0.33 + i * 0.44, (q * d) / 2], [w * 0.88, 0.36, 0.1], 0.05, { c: CREAM }); f.tube([[-0.6, 0.35 + i * 0.44, q * (d / 2 + 0.05)], [-0.55, 0.35 + i * 0.44, q * (d / 2 + 0.16)], [0.55, 0.35 + i * 0.44, q * (d / 2 + 0.16)], [0.6, 0.35 + i * 0.44, q * (d / 2 + 0.05)]], 0.045, 5, { c: "#eeeaf2", k: CHROME }); }
    f.place(at.clone().multiply(spot(-0.45, s.h * 0.95 + 0.06, 0.1, 0.35))).brick([0, 0.09, 0], [1.5, 0.12, 0.2], 0.05, { c: "#eeeaf2", k: CHROME }); f.lathe([[0.16, 0.02], [0.32, 0.02], [0.34, 0.1], [0.32, 0.18], [0.16, 0.18]], low ? 6 : 10, { c: "#eeeaf2", k: CHROME });
    f.place(at.clone().multiply(spot(0.75, s.h + 0.1, -0.2, -0.5))).tube([[-0.5, 0, 0], [0.05, 0, 0]], 0.15, 7, { c: GOLD }).tube([[0.05, 0, 0], [0.65, 0, 0]], 0.05, 5, { c: "#eeeaf2", k: CHROME }).egg([-0.5, 0, 0], [0.12, 0.15, 0.15], { c: GOLD }, 7, 5);
  },
  /** A barrier of the pit: a soft plastic block with checks, two cones and a small wheel on it. */
  blocks(f, s, at, low) {
    const { w, d } = s.shape as { w: number; d: number }, color = s.id === "tool-2" ? BLUE : LIME; for (const q of [-1, 1]) { f.place(at).brick([(q * w) / 4, 0.32, 0], [w / 2 - 0.04, 0.64, d], 0.12, { c: color }).brick([(q * w) / 4, 0.92, 0], [w / 2 - 0.1, 0.6, d * 0.72], 0.1, { c: CREAM, k: CHECK, m: 0.3 }); f.brick([(q * w) / 4, 1.27, 0], [w / 2 - 0.14, 0.14, d * 0.62], 0.05, { c: color }); }
    for (const [x, z] of [[-1, 0.05], [0.95, -0.1]]) f.place(at.clone().multiply(spot(x, 1.33, z))).lathe([[0.3, 0], [0.3, 0.05], [0.19, 0.06], [0.13, 0.22], [0.11, 0.3], [0.06, 0.46], [0, 0.48]], low ? 7 : 10, (i) => ({ c: i === 3 ? CREAM : "#ff8a3c" })); f.place(at.clone().multiply(spot(0.05, 1.32, 0, 0.9))); toyWheel(f, 0, 0, 0.3, 0.24, low ? 8 : 11);
  },
  /** Five fat wheels, one on the other, and a flag on top. */
  wheels(f, s, at, low) { const r = (s.shape as { r: number }).r, h = s.h / 5; for (let i = 0; i < 5; i++) { const q = r * (1.02 - i * 0.05), n = low ? 10 : 18; f.place(at.clone().multiply(spot(((i * 37) % 5 - 2) * 0.05, i * h, ((i * 23) % 5 - 2) * 0.05))).lathe([[q * 0.6, h * 0.55], [q * 0.2, h * 0.5], [q * 0.12, h * 0.72], [0, h * 0.7]], n, { c: [GOLD, "#eeeaf2", ROSE][i % 3], k: CHROME }).lathe(flat(q, h * 0.98, low), n, (k) => ({ c: k === (low ? 1 : 2) && i % 2 ? CREAM : "#35303f", k: RUBBER })); } f.place(at.clone().multiply(spot(0, s.h * 0.92, 0))).lathe([[r * 0.5, 0], [r * 0.45, 0.14], [0, 0.2]], 10, { c: GOLD, k: CHROME }); },
  /** A drum of race fuel: ribs, a checked belt, a drop on the front, a cap. */
  can(f, s, at, low) {
    const r = (s.shape as { r: number }).r, h = s.h, c = s.id === "tower-2" ? VIOLET : TEAL, n = low ? 14 : 22; f.place(at).lathe([[r * 0.93, 0], [r * 1.02, 0.1], [r * 1.02, 0.24], [r * 0.95, 0.34], [r * 0.95, h * 0.33], [r * 1.02, h * 0.36], [r * 0.95, h * 0.39], [r * 0.95, h * 0.62], [r * 1.02, h * 0.65], [r * 0.95, h * 0.68], [r * 0.95, h - 0.34], [r * 1.02, h - 0.24], [r * 1.02, h - 0.1], [r * 0.9, h - 0.04], [r * 0.86, h - 0.16], [0, h - 0.16]], n, (i) => (i === 6 ? { c: CREAM } : i === 3 || i === 9 ? { c, k: FLAKE } : i > 12 ? { c, k: FLAKE } : { c: GOLD, k: PLASTIC }));
    f.lathe([[0.3, h - 0.16], [0.3, h + 0.12], [0.24, h + 0.18], [0, h + 0.18]], 9, { c: "#eeeaf2", k: CHROME }); const drop = (x: number, y: number, q: number): P2[] => Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2, k = Math.sin(a) > 0 ? Math.abs(Math.cos(a)) ** 1.6 * Math.sign(Math.cos(a)) : Math.cos(a); return [x + k * q * 0.8, y + Math.sin(a) * q * (Math.sin(a) > 0 ? 1.5 : 0.85)]; }); for (let i = 0; i < 3; i++) f.place(at.clone().multiply(spot(0, 0, 0, (i / 3) * Math.PI * 2 + 0.5)).multiply(spot(0, 0, r * 0.93))).press(drop(0, h * 0.49, 0.36), 0.07, { c: BERRY });
  },
  /** The car wash. Its mouth looks along +z here, and he drives through it. The brushes turn in moving.ts. */
  wash(f, s, at, low) {
    const { w, d } = s.shape as { w: number; d: number }, h = s.h, wall: Style = { c: "#4fb8e8" }, white: Style = { c: "#f4f1ea" }; f.place(at);
    for (const q of [1, -1]) { f.brick([q * (w / 2 - 0.3), h * 0.37, 0], [0.6, h * 0.74, d], 0.14, wall); f.brick([q * (w / 2 - 0.3), 0.4, 0], [0.72, 0.5, d + 0.12], 0.1, white); f.tube([[q * (w / 2 - 0.3), 0.6, d / 2 + 0.05], [q * (w / 2 - 0.3), h * 0.7, d / 2 + 0.05]], 0.13, 7, { c: ROSE }); }
    f.brick([0, h * 0.8, 0], [w + 0.3, h * 0.2, d + 0.2], 0.16, wall).brick([0, h * 0.92, 0], [w * 0.8, 0.2, d * 0.7], 0.08, white); f.brick([0, h * 0.35, -d / 2 + 0.06], [w - 0.9, h * 0.7, 0.1], 0.03, { c: "#23325c", o: 0.35 });
    // The awning, and the sign: a drop with bubbles.
    const n = 8; for (let i = 0; i < n; i++) { const x = (i / (n - 1) - 0.5) * (w - 0.1); f.place(at.clone().multiply(spot(x, h * 0.74, d / 2 + 0.36, 0, 1, 0.55))).brick([0, 0, 0], [(w + 0.4) / n, 0.1, 0.95], 0.04, { c: i % 2 ? ROSE : "#f4f1ea" }); f.egg([0, -0.02, 0.46], [(w + 0.4) / n / 2, 0.16, 0.08], { c: i % 2 ? ROSE : "#f4f1ea" }, 8, 5); }
    f.place(at.clone().multiply(spot(0, h * 0.93, d / 2 - 0.5))).brick([0, 0.75, 0], [2.5, 1.35, 0.24], 0.12, { c: "#f4f1ea" }).brick([0, 0.75, 0.05], [2.24, 1.1, 0.22], 0.1, { c: VIOLET }); f.press([[0, 1.24], [0.16, 0.94], [0.32, 0.68], [0.3, 0.45], [0.16, 0.31], [0, 0.27], [-0.16, 0.31], [-0.3, 0.45], [-0.32, 0.68], [-0.16, 0.94]], 0.24, { c: "#7fe0ff", k: LAMP }); for (const [x, y, r] of [[0.72, 0.92, 0.18], [0.62, 0.5, 0.12], [-0.72, 0.62, 0.2], [-0.62, 1.04, 0.1]]) f.egg([x, y, 0.16], [r, r, r * 0.7], { c: "#ffffff", k: LAMP }, 9, 6);
    // Foam lies in front of it and on its roof.
    const r = dice(7); f.place(at); for (let i = 0; i < (low ? 14 : 24); i++) { const q = i % 2 ? 1 : -1, top = i % 5 === 0, s2 = 0.16 + r() * 0.24; f.egg(top ? [(r() - 0.5) * w * 0.7, h * 0.95, -r() * 1.2] : [q * (w / 2 - 0.1 + r() * 0.35), s2 * 0.5, d / 2 - 0.5 + r() * 1.1], [s2, s2 * 0.85, s2], { c: "#eef4ff", k: FOAM }, 8, 5); }
  },
};
/** Rails on both sides of the road, open where a side road leaves and where he comes back. */
function rails(f: Forge, low: boolean): void {
  const many = low ? 100 : 150, at = { x: 0, z: 0, heading: 0 }, p: P2[] = low ? [[-0.11, 0], [-0.08, 0.19], [0.08, 0.19], [0.11, 0]] : [[-0.11, 0], [-0.1, 0.15], [-0.05, 0.2], [0.05, 0.2], [0.1, 0.15], [0.11, 0]], strip = (points: { x: number; z: number; heading: number }[], off: number, c: string) => { if (points.length > 1) f.place().net(p.map(([u, y]) => points.map((q): V3 => [q.x + Math.cos(q.heading) * (off + u), y, q.z + Math.sin(q.heading) * (off + u)])), { c }, false, true); };
  const roads = FORKS.map((r) => Array.from({ length: 21 }, (_, i) => { onRoad(r, i / 20, at); return { ...at }; })), near = (x: number, z: number, all: { x: number; z: number }[], d: number) => all.some((q) => Math.hypot(q.x - x, q.z - z) < d);
  for (const off of [ROAD + 0.16, -ROAD - 0.16]) { let run: { x: number; z: number; heading: number }[] = []; for (let i = 0; i <= many; i++) { onLoop((i / many) * LAP, at); const x = at.x + Math.cos(at.heading) * off, z = at.z + Math.sin(at.heading) * off; if (near(x, z, roads[0], ROAD + 0.12) || near(x, z, roads[1], ROAD + 0.12)) { strip(run, off, CREAM); run = []; } else run.push({ ...at }); } strip(run, off, CREAM); }
  for (const road of roads) for (const off of [ROAD + 0.16, -ROAD - 0.16]) { let run: typeof road = []; for (const q of road) { const x = q.x + Math.cos(q.heading) * off, z = q.z + Math.sin(q.heading) * off; onLoop(nearest(x, z), at); if (Math.hypot(at.x - x, at.z - z) > ROAD + 0.12) run.push(q); } strip(run, off, GOLD); }
  // Clips hold the pieces together.
  for (let i = 0; i < 14; i++) { onLoop((i * LAP) / 14, at); for (const q of [1, -1]) { const x = at.x + Math.cos(at.heading) * q * (ROAD + 0.17), z = at.z + Math.sin(at.heading) * q * (ROAD + 0.17); if (near(x, z, roads[0], ROAD + 0.4) || near(x, z, roads[1], ROAD + 0.4)) continue; f.place(spot(x, 0, z, Math.PI - at.heading)).brick([0, 0.12, 0], [0.42, 0.26, 0.62], 0.07, { c: VIOLET }); } }
}
/** The gate over the left side of the road, with three lamps. */
function gate(f: Forge): void {
  const x = -14.5, z = 1.2; for (const q of [1, -1]) f.place(spot(x + q * 2.35, 0, z)).lathe([[0.42, 0], [0.42, 0.16], [0.2, 0.26], [0.17, 3.7], [0.24, 3.8], [0.24, 3.95], [0, 4.05]], 10, (i) => ({ c: i < 2 ? VIOLET : GOLD, k: i < 2 ? PLASTIC : CHROME }));
  f.place(spot(x, 3.35, z)).brick([0, 0, 0], [5, 0.85, 0.34], 0.1, { c: CREAM, k: CHECK, m: 0.425 }); f.brick([0, 0.52, 0], [5.1, 0.2, 0.5], 0.08, { c: BERRY }).brick([0, -0.52, 0], [5.1, 0.2, 0.5], 0.08, { c: BERRY }); for (const q of [-0.9, 0, 0.9]) f.egg([q, -0.86, 0], [0.24, 0.24, 0.24], { c: "#8cf0c0", k: LAMP }, 10, 7);
}
export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry {
  const f = new Forge(0.9, low); rails(f, low); gate(f); for (const s of spec.solids) make[s.look](f, s, spot(s.pos[0], 0, s.pos[2], -s.turn + (s.look === "wash" ? Math.PI : 0)), low); return f.done();
}

/** The great track in the air. k from 0 to 1 once around. The small cars of moving.ts use it too. */
export const FAR = 32;
export function sky(k: number, out: { p: V3; yaw: number; pitch: number }): typeof out { const at = (q: number): V3 => { const a = q * Math.PI * 2, r = FAR + 2.4 * Math.sin(a * 3 + 1); return [Math.sin(a) * r, 4.6 + 2.2 * Math.sin(a * 2 + 0.6) + 1.2 * Math.sin(a * 5), -Math.cos(a) * r]; }, a = at(k), b = at(k + 0.002); out.p = a; out.yaw = Math.atan2(b[0] - a[0], b[2] - a[2]); out.pitch = -Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2])); return out; }
const LOOPS: readonly [number, number, number, string][] = [[-19, -29, 5.2, GOLD], [20, -31, 6.2, ROSE], [35, 8, 5.4, LIME], [-36, 6, 6, BLUE], [4, 37, 5.4, GOLD]];
export function buildRing(low: boolean): BufferGeometry {
  const posts = low ? 20 : 26, f = new Forge(1.2, low), n = low ? 90 : 170, way = Array.from({ length: n }, (_, i) => sky(i / n, { p: [0, 0, 0], yaw: 0, pitch: 0 })), cut: P2[] = [[-1.5, 0.28], [-1.36, 0.3], [-1.3, 0], [1.3, 0], [1.36, 0.3], [1.5, 0.28], [1.44, -0.24], [-1.44, -0.24]], rows = [...way, way[0]];
  for (const [a, b, c] of [[0, 2, CREAM], [2, 3, TEAL], [3, 5, CREAM], [5, 7, "#0e6f7c"]] as const) { const line = cut.slice(a, b + 1); if (b === 7) line.push(cut[0]); f.net(line.map(([u, y]) => rows.map(({ p, yaw }): V3 => [p[0] + Math.cos(yaw) * u, p[1] + y, p[2] - Math.sin(yaw) * u])), { c }); }
  for (let i = 0; i < posts; i++) { const { p } = sky(i / posts, { p: [0, 0, 0], yaw: 0, pitch: 0 }), c = [VIOLET, GOLD, ROSE, BLUE][i % 4]; f.place(spot(p[0], 0, p[2])).lathe([[0.95, 0], [0.95, 0.3], [0.36, 0.55], [0.3, p[1] - 0.9], [0.75, p[1] - 0.3]], low ? 7 : 10, (k) => ({ c: k > 2 ? CREAM : c })); }
  // Loops: a wide band that turns once over itself.
  for (const [x, z, r, c] of LOOPS) { const m = low ? 20 : 34, line = Array.from({ length: m + 1 }, (_, i) => { const a = (i / m) * Math.PI * 2; return [Math.sin(a) * r, r * 1.02 - Math.cos(a) * r, (i / m - 0.5) * 2.7] as const; }), band = (u0: number, u1: number, q: number, st: Style, flip: boolean) => f.net([u0, u1].map((u) => line.map(([px, py, pz], i): V3 => { const a = (i / m) * Math.PI * 2; return [px - Math.sin(a) * q, py + Math.cos(a) * q, pz + u]; })), st, false, flip); f.place(spot(x, 0, z, Math.atan2(-x, -z))); band(-1.15, 1.15, 0.12, { c }, true); band(-1.15, 1.15, -0.12, { c: TEAL }, false); for (const u of [-1.2, 1.2]) f.tube(line.map(([px, py, pz], i): V3 => { const a = (i / m) * Math.PI * 2; return [px - Math.sin(a) * 0.12, py + Math.cos(a) * 0.12, pz + u]; }), 0.2, low ? 4 : 6, { c: CREAM }); for (const q of [1, -1]) f.brick([q * r * 1.06, r * 0.5, q * 0.7], [0.5, r, 0.5], 0.1, { c: VIOLET }); }
  // Parked toys: many colors, all look at the race.
  const d = dice(11), many = low ? 18 : 32; for (let i = 0; i < many; i++) { const a = ((i + 0.5) / many) * Math.PI * 2, r = 25.6 + (i % 2) * 2 + d(), x = Math.sin(a) * r, z = -Math.cos(a) * r; if (z < 0 && Math.abs(x) < 6.6) continue; vehicle(f, KINDS[(i * 3 + Math.floor(i / 8)) % KINDS.length], PAINTS[(i * 5 + 1) % PAINTS.length], spot(x, 0, z, Math.atan2(-x, -z) + (d() - 0.5) * 0.9, 1.05 + d() * 0.25), low ? 8 : 11); }
  // Stacks of blocks and balls between them.
  for (let i = 0; i < 18; i++) { const a = ((i + 0.2) / 18) * Math.PI * 2, r = 37 + d() * 7, x = Math.sin(a) * r, z = -Math.cos(a) * r, s = 1.6 + d() * 1.4, up = 1 + Math.floor(d() * 3); for (let k = 0; k < up; k++) f.place(spot(x + (d() - 0.5) * 0.5, s * (k + 0.5), z, a + d())).brick([0, 0, 0], [s, s, s], 0.14 * s, { c: PAINTS[(i * 3 + k * 2) % 8], k: k === 1 && i % 3 === 0 ? STRIPE : PLASTIC, m: s / 2 }); }
  return f.done();
}
/** Flags: checked ones at the corners, and strings of small ones. `b` of a corner tells the shader that it waves, and how. */
export function buildFlags(low: boolean): BufferGeometry {
  const f = new Forge(0, low); for (const [x, z, t] of [[-18.7, -6.4, 5.1], [14, 14.9, 5.1], [-7.4, -20.4, 0], [7.4, -20.4, 0], [-21.6, 1.4, 0], [22, -3.4, 0], [-18.4, 15.6, 0], [20.8, 11.4, 0]]) { const h = 5.2; f.place(spot(x, t, z)).tube([[0, 0, 0], [0, h, 0]], 0.08, 6, { c: CREAM }).egg([0, h + 0.1, 0], [0.18, 0.18, 0.18], { c: GOLD, k: CHROME }, 7, 5); const cols = low ? 7 : 11, rows = 3; f.net(Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, i): V3 => [0.06 + (i / cols) * 2.7, h - 1.9 + (j / rows) * 1.8, 0])), { c: CREAM, k: CHECK, b: 1 + (Math.abs(x * 7) % 3), m: 0.6 }); }
  return f.done();
}
