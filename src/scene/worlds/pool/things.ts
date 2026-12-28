/** The toys that float in the pool and its rim, all blown up, and the summer garden round it with slides, a castle, umbrellas and an ice cream as high as a house. One mesh for the pool, one for the garden. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { dice } from "../painting/plan.ts";
import { Forge, type Style, spot } from "../racetrack/forge.ts";
import { BLUE, CORAL, GREEN, LIME, NAVY, ORANGE, PINK, TURQ, VIOLET, WHITE, YELLOW, bush, donut, gores, palm, panels, skin, valve, pipe } from "./blow.ts";
import { SEAL, CLEAR, CLOUD, DOTS, EYE, GOLD, JET, LEAF, RUBBER, STRIPE, VINYL } from "./vinyl.ts";

const T = Math.PI * 2, at2 = (m: Matrix4, ...a: Parameters<typeof spot>) => m.clone().multiply(spot(...a));
const make: Record<string, (f: Forge, s: Solid, at: Matrix4, low: boolean) => void> = {
  ring(f, s, at, low) {
    const [a, b] = ({ "ring-1": [PINK, WHITE], "ring-2": [LIME, WHITE], "ring-3": [CORAL, WHITE] } as Record<string, string[]>)[s.id]; f.place(at); donut(f, 0.5, 1.16, 0.6, 8, low ? 2 : 5, low ? 7 : 16, (i) => ({ c: i % 2 ? b : a, k: SEAL }), 0.98); valve(f.place(at2(at, 0, 1.0, 1.0, 0, 1.2, 0.5)), low);
  },
  ball(f, s, at, low) { const l = s.id === "ball-1"; f.place(at2(at, 0, 0, 0, 0.4, 1, 0.35, 0.2)); gores(f, [0, 1.36, 0], 1.45, 6, low ? 2 : 6, low ? 7 : 16, l ? [CORAL, WHITE, YELLOW, WHITE, BLUE, WHITE] : [TURQ, WHITE, PINK, WHITE, ORANGE, WHITE], l ? WHITE : YELLOW); },
  palm(f, s, _at, low) { palm(f, s.pos[0], s.pos[2], s.id === "palm-1" ? 0.6 : 2.6, s.h, low, s.id === "palm-1" ? [ORANGE, YELLOW] : [YELLOW, WHITE]); },
  /** A flamingo with a ring for a body. */
  bird(f, _s, at, low) {
    const pink: Style = { c: PINK, k: VINYL }; f.place(at); donut(f, 0.62, 1.28, 0.66, 7, low ? 2 : 4, low ? 7 : 14, () => pink); valve(f.place(at2(at, 0.9, 1.15, -0.9)), low); f.place(at);
    panels(f, (k) => { const q = k * 3.35; return [0, 0.7 + 2.3 * Math.min(1, k * 1.25) + 0.42 * Math.sin(Math.max(0, q - 2.2) * 2.2), 1.45 - 0.62 * Math.sin(k * 3.1) + Math.max(0, k - 0.72) * 2.6]; }, (k) => 0.40 - 0.12 * k, 4, low ? 3 : 6, low ? 7 : 11, () => pink, 1, 0.16);
    f.egg([0, 3.32, 2.2], [0.42, 0.42, 0.5], pink, low ? 9 : 14, low ? 6 : 10); skin(f, [[0, 3.28, 2.6], [0, 3.22, 2.85], [0, 3.0, 3.05], [0, 2.78, 3.08]], (k) => 0.24 * (1 - k * 0.85), (k) => 0.2 * (1 - k * 0.8), 8, (k) => ({ c: k > 0.5 ? NAVY : WHITE, k: VINYL, m: 0 })); for (const q of [1, -1]) { f.egg([q * 0.36, 3.44, 2.36], [0.09, 0.13, 0.11], { c: "#131a30", k: EYE }, 8, 6); skin(f, [[q * 1.6, 0.95, 0.7], [q * 1.95, 1.35, 0], [q * 1.85, 1.65, -0.9], [q * 1.6, 1.7, -1.6]], (k) => 0.5 * Math.sin(Math.PI * (0.15 + 0.82 * k)), (k) => 0.16 * Math.sin(Math.PI * (0.15 + 0.82 * k)), low ? 6 : 9, { c: "#ff5f9e", k: VINYL, m: 0.7 }, [q, 0.4, 0]); }
    for (const q of [-0.5, 0, 0.5]) skin(f, [[q * 0.6, 0.9, -1.6], [q, 1.55, -1.95], [q * 1.4, 2.1, -1.9]], (k) => 0.32 * Math.sin(Math.PI * (0.2 + 0.77 * k)), (k) => 0.18 * Math.sin(Math.PI * (0.2 + 0.77 * k)), low ? 5 : 8, { c: q ? PINK : "#ff5f9e", k: VINYL, m: 0.7 });
  },
  /** An air mattress: long tubes side by side, and a pillow. */
  lilo(f, s, at, low) {
    const { w, d } = s.shape as { w: number; d: number }, n = 5, r = w / n / 2, [a, b] = s.id === "lilo-1" ? [YELLOW, CORAL] : [BLUE, WHITE]; f.place(at); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * r * 2; skin(f, Array.from({ length: low ? 6 : 12 }, (_, j): V3 => [x, 0.32, d / 2 - (j / (low ? 5 : 11)) * (d - 0.7)]), (k) => (r + 0.02) * Math.min(1, 0.25 + 5 * Math.min(k, 1 - k)) ** 0.5, (k) => 0.3 * Math.min(1, 0.12 + 5 * Math.min(k, 1 - k)) ** 0.5, low ? 6 : 10, { c: i % 2 ? b : a, k: SEAL, m: 0.8 }); }
    skin(f, Array.from({ length: 7 }, (_, j): V3 => [(j / 6 - 0.5) * w, 0.46, -d / 2 + 0.42]), (k) => 0.44 * Math.min(1, 0.2 + 6 * Math.min(k, 1 - k)) ** 0.5, (k) => 0.38 * Math.min(1, 0.2 + 6 * Math.min(k, 1 - k)) ** 0.5, low ? 7 : 11, { c: b, k: VINYL, m: 0.7 }); valve(f.place(at2(at, 0.7, 0.78, -d / 2 + 0.42)), low);
  },
  /** A slice of melon stands in the water. */
  melon(f, _s, at, low) {
    const n = low ? 9 : 17, arc = (r: number): V3[] => Array.from({ length: n }, (_, i) => { const a = (i / (n - 1)) * Math.PI; return [Math.cos(a) * r, Math.sin(a) * r + 0.12, 0]; }), side: V3 = [0, 0, 1]; f.place(at2(at, 0, 0, 0, 0, 1, 0, 0.08));
    skin(f, arc(1.72), () => 0.34, () => 0.62, low ? 7 : 11, { c: GREEN, k: VINYL, m: 0.5 }, side); skin(f, arc(1.42), () => 0.2, () => 0.6, low ? 6 : 9, { c: "#eafbd0", k: VINYL }, side); f.egg([0, 0.15, 0], [1.36, 1.36, 0.58], { c: "#ff4a57", k: VINYL, m: 0.4 }, low ? 12 : 20, low ? 8 : 12);
    for (const q of [1, -1]) for (const [x, y] of [[-0.7, 0.55], [-0.25, 0.9], [0.25, 0.5], [0.62, 0.8], [0.05, 1.24]]) f.egg([x, y, q * 0.55 * Math.sqrt(Math.max(0.05, 1 - (x * x + (y - 0.15) ** 2) / 1.85))], [0.075, 0.12, 0.05], { c: "#26201f", k: VINYL, m: 0 }, 7, 4);
  },
};
/** The rim: two fat rings, one on the other, welded from many panels. The jail stands before a gap in the upper one. */
function rim(f: Forge, low: boolean): void {
  const cols = low ? 1 : 3, sides = low ? 6 : 12, panels = low ? 28 : 44; f.place(); donut(f, 0.62, 23.5, 0.82, panels, cols + 1, sides, (i) => ({ c: i % 2 ? WHITE : CORAL, k: SEAL, m: 1.25 }));
  donut(f, 1.78, 23.62, 0.62, panels, cols + 1, sides, (i) => ({ c: i % 4 === 1 ? YELLOW : i % 4 === 3 ? TURQ : WHITE, k: SEAL, m: 1.8 }), 1, T / (2*panels)); if (!low) for (let i = 0; i < 6; i++) valve(f.place(spot(Math.sin(i + 0.5) * 22.85, 1.0, -Math.cos(i + 0.5) * 22.85, -(i + 0.5), 1.8, 1.0)), low);
}
export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry { const f = new Forge(0.5, low); rim(f, low); for (const s of spec.solids) make[s.look](f, s, spot(s.pos[0], 0, s.pos[2], -s.turn), low); return f.done(); }

// --- The garden

function umbrella(f: Forge, x: number, z: number, i: number, low: boolean): void {
  const [a, r, h] = [[CORAL, YELLOW, TURQ, PINK, BLUE][i % 5], 2.7, 4.1], n = low ? 8 : 20; f.place(spot(x, 0, z, i * 1.3, 1, 0.1 * Math.sin(i * 2.1), 0.1 * Math.cos(i * 1.7))); pipe(f, [[0, 0, 0], [0, h, 0]], 0.09, 6, { c: WHITE, k: RUBBER });
  const line: [number, number][] = [[r, h - 0.75], [r * 0.62, h - 0.22], [0.12, h + 0.16]]; f.lathe([[r * 0.98, h - 1.02], [r, h - 0.75]], n, { c: a, k: RUBBER }); for (let q = 0; q < 2; q++) f.lathe([line[q], line[q + 1]], n, { c: a, k: STRIPE, m: (line[q][0] * T) / 6 }); f.lathe([[0.12, h + 0.14], [0.14, h + 0.34], [0, h + 0.42]], 8, { c: YELLOW, k: RUBBER }); f.lathe([[0, h - 0.1], [r, h - 0.95]].map(([q, y]) => [q, y] as const), n, { c: a, k: RUBBER, o: 0.45 });
  if (low) return;
  f.place(spot(x + 1.1, 0, z + 0.4, Math.atan2(-x, -z) + 0.25)); const seat: Style = { c: [WHITE, YELLOW, PINK][i % 3], k: STRIPE, m: 0.42 }, leg: Style = { c: WHITE, k: RUBBER }; f.brick([0, 0.46, 0.4], [1.1, 0.16, 2.2], 0.06, leg, seat); f.place(spot(x + 1.1, 0, z + 0.4, Math.atan2(-x, -z) + 0.25).multiply(spot(0, 0.5, -0.7, 0, 1, 0.75))).brick([0, 0, -0.55], [1.1, 0.16, 1.3], 0.06, leg, seat); f.place(spot(x + 1.1, 0, z + 0.4, Math.atan2(-x, -z) + 0.25)); for (const p of [1, -1]) f.brick([p * 0.45, 0.2, 1.2], [0.1, 0.4, 0.1], 0.03, leg).brick([p * 0.45, 0.2, -0.5], [0.1, 0.4, 0.1], 0.03, leg);
}
/** A water slide: a high platform, and a wide gutter that winds down to the pool. */
function slide(f: Forge, line: readonly V3[], c: string, low: boolean): void {
  const n = low ? 15 : 48, way = Array.from({ length: n }, (_, i): V3 => { const u = (i / (n - 1)) * (line.length - 1), k = Math.min(line.length - 2, Math.floor(u)), t = u - k, p = [line[Math.max(0, k - 1)], line[k], line[k + 1], line[Math.min(line.length - 1, k + 2)]]; return [0, 1, 2].map((a) => 0.5 * (2 * p[1][a] + (p[2][a] - p[0][a]) * t + (2 * p[0][a] - 5 * p[1][a] + 4 * p[2][a] - p[3][a]) * t * t + (3 * p[1][a] - p[0][a] - 3 * p[2][a] + p[3][a]) * t ** 3)) as unknown as V3; });
  const cut = Array.from({ length: low ? 7 : 11 }, (_, i) => { const a = (i / (low ? 6 : 10) - 0.5) * 3.5; return [Math.sin(a) * 1.35, 1.25 - Math.cos(a) * 1.25] as const; }), to = way.map((p, i) => { const a = way[Math.max(0, i - 1)], b = way[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [(b[2] - a[2]) / l, -(b[0] - a[0]) / l]; }), band = (points: readonly (readonly [number, number])[], st: Style, flip: boolean) => f.net(points.map(([u, y]) => way.map((p, i): V3 => [p[0] + to[i][0] * u, p[1] + y, p[2] + to[i][1] * u])), st, false, flip);
  f.place(); band(cut, { c, k: VINYL, m: 0 }, true); band(cut.map(([u, y]) => [u * 1.1, y - 0.16] as const), { c, k: VINYL, m: 0 }, false); for (const q of [1, -1]) pipe(f, way.map((p, i): V3 => [p[0] + to[i][0] * q * 1.42, p[1] + 1.52, p[2] + to[i][1] * q * 1.42]), 0.2, low ? 5 : 8, { c: WHITE, k: VINYL }); band([[-0.75, 0.24], [0, 0.18], [0.75, 0.24]], { c: "#58d8ee", k: JET }, true);
  for (let i = 3; i < n - 4; i += low ? 5 : 8) { const [x, y, z] = way[i]; if (y > 1) pipe(f, [[x, 0, z], [x, y - 0.1, z]], 0.2, 7, { c: WHITE, k: VINYL }); }
  const [x, y, z] = way[0]; f.place(spot(x, 0, z, Math.atan2(way[1][0] - x, way[1][2] - z))); for (const p of [1, -1]) for (const q of [1, -1]) pipe(f, [[p * 1.6, 0, q * 1.6 - 1.4], [p * 1.6, y + 3.6, q * 1.6 - 1.4]], 0.24, 8, { c: YELLOW, k: VINYL }); f.brick([0, y, -1.4], [3.8, 0.4, 3.8], 0.16, { c: WHITE, k: VINYL }); f.lathe([[3, y + 3.5], [2, y + 4.3], [0.2, y + 5.6]], low ? 8 : 12, (i) => ({ c, k: STRIPE, m: ((i ? 2 : 3) * T) / 5 })).egg([0, y + 5.7, -0], [0.4, 0.4, 0.4], { c: YELLOW, k: VINYL }, 10, 7);
}
/** A castle to jump in. */
function castle(f: Forge, x: number, z: number, low: boolean): void {
  const at = spot(x, 0, z, Math.atan2(-x, -z)), n = low ? 8 : 13; const w = 5; f.place(at).brick([0, 0.6, 0], [12, 1.2, 10], 0.5, { c: BLUE, k: VINYL, m: 0.8 });
  for (const [px, pz] of [[-w, 4], [w, 4], [-w, -4], [w, -4]]) { if (low && pz < 0) continue; f.place(at2(at, px, 0, pz)); panels(f, (k) => [0, 0.5 + k * 6.6, 0], () => 1.35, 5, low ? 2 : 4, n, (i) => ({ c: i % 2 ? YELLOW : CORAL, k: VINYL }), 1, 0.18); f.lathe([[1.75, 6.9], [1.8, 7.2], [1.05, 8.6], [0.1, 10.1]], n, (i) => ({ c: i ? TURQ : WHITE, k: VINYL })); f.egg([0, 10.2, 0], [0.42, 0.42, 0.42], { c: YELLOW, k: VINYL }, 9, 7); }
  f.place(at); for (const q of [1, -1]) panels(f, (k) => [q * w, 1.2 + k * 3.6, 0], () => 0.62, 3, 2, 6, () => ({ c: WHITE, k: VINYL }), 6, 0.1); for (let i = 0; i < 4; i++) f.brick([0, 1.7 + i * 1.0, -4], [8.4, 1.05, 1.2], 0.45, { c: i % 2 ? PINK : WHITE, k: VINYL }); panels(f, (k) => { const a = (k - 0.5) * Math.PI; return [Math.sin(a) * 3.9, 1.1 + Math.cos(a) * 4.6, 4.2]; }, () => 0.72, 9, low ? 2 : 3, low ? 7 : 10, (i) => ({ c: [CORAL, YELLOW, WHITE][i % 3], k: VINYL }));
}
/** An ice cream as high as a house. */
function ice(f: Forge, x: number, z: number, low: boolean): void {
  const n = low ? 9 : 20; f.place(spot(x, 0, z, 0, 1.25, 0, 0.09)); f.lathe([[0.5, 0], [1.1, 1.6], [2.1, 5.2]], n, (i) => ({ c: i ? "#f0a94a" : "#e8983a", k: DOTS, m: 0.7 })); donut(f, 5.3, 1.75, 0.6, 10, 2, low ? 6 : 9, () => ({ c: "#f0a94a", k: VINYL })); f.egg([0, 6.4, 0], [2.2, 1.7, 2.2], { c: PINK, k: VINYL }, n, low ? 8 : 12).egg([0, 8.3, 0], [1.8, 1.5, 1.8], { c: WHITE, k: VINYL }, n, low ? 8 : 12).egg([0, 9.9, 0], [1.35, 1.2, 1.35], { c: "#8be0c0", k: VINYL }, n, low ? 7 : 10).egg([0.1, 11.3, 0], [0.55, 0.55, 0.55], { c: CORAL, k: VINYL }, 10, 8);
  const d = dice(5); for (let i = 0; i < (low ? 5 : 22); i++) { const a = d() * T, q = d() * 0.9; f.egg([Math.sin(a) * 2.2 * Math.cos(q), 6.4 + Math.sin(q) * 1.7, Math.cos(a) * 2.2 * Math.cos(q)], [0.1, 0.26, 0.1], { c: [YELLOW, BLUE, WHITE, LIME][i % 4], k: RUBBER }, 6, 4); }
}
/** A giant octopus float marks the end of the pool. Eight tubes curl around the jail,
 * all outside the playable area. His mouth is the opening of a big air valve. */
function octopus(f: Forge, low: boolean): void {
  const melon = "#fd517d", raspberry = "#ef2760", peach = "#ff8579";
  const n = low ? 10 : 18, pink = { c: melon, k: VINYL }, eye = { c: "#172756", k: EYE };
  const at = spot(0, 9.9, -33, -.09, 1, .09, -.092);
  f.place(at);
  gores(f, [0,0,0], 4.82, 8, low ? 3 : 6, low ? 10 : 16,
    [melon, raspberry, raspberry, melon, melon, raspberry, raspberry, melon], peach);
  for (const side of [-1, 1]) {
    f.egg([side*1.94,.55,4.33],[1.01,1.29,.5],{ c: WHITE, k: VINYL },n,8);
    f.egg([side*1.84,.38,4.75],[.61,.86,.3],eye,n,7);
    f.egg([side*1.84-.2,.72,5.016],[.21,.24,.07],{ c: WHITE, k: EYE },7,4);
    f.egg([side*3,-.66,3.74],[.59,.35,.22],{ c: peach, k: VINYL },8,5);
    pipe(f, [[side*1.4,2.12,4.37],[side*1.82,2.37,4.12],[side*2.33,2.26,3.93]],.148,6,eye);
  }
  f.egg([0,-.96,4.9],[.74,.66,.24],eye,n,6);
  f.place(at2(at,0,-.96,5.08,0,1,Math.PI/2));
  donut(f,0,.8,.34,5,low ? 3 : 5,low ? 7 : 10,() => ({ c: "#ffbc41", k: VINYL }));
  // The pinch valve and its collar.
  f.place(at2(at,0,4.56,0,0,4.75));
  f.lathe([[.225,0],[.22,.065],[.101,.084],[.094,.23],[.123,.25],[.127,.31],[0,.315]],10,
    i => ({ c: i > 2 ? TURQ : WHITE, k: VINYL }));
  f.place(spot(0,0,-33));
  for (const s of [-1,1]) {
    const arms: V3[][] = [
      [[2,8,0],[5,5,0],[8,5,0],[10,7,0],[10,10,0],[9,11.52,0],[7.6,11.68,0],[6.98,10.89,0],[7.23,10.2,0]],
      [[2,7,0],[5,4,2],[9,3,3],[12,4,3],[13,6,3],[13,7.5,3],[12.65,8,3]],
      [[1,7,1],[3,5,3],[4,4,5],[6,5,6],[7,7,6],[6.7,8,6],[6.4,8.4,6]],
      [[1,7,1],[1,5,4],[2,4,6],[4,3,7],[5,2,7],[6,1,7],[7,1,7]]
    ];
    for (const [j,line] of arms.entries()) {
      if (low && j === 3) continue; // Behind the jail.
      const r = (k: number) => (1.56 - .96 * k) * (k === 1 ? .16 : 1);
      const steps = low ? j ? 1 : 2 : 3;
      const smooth = Array.from({ length: steps * (line.length - 1) + 1 }, (_, i): V3 => {
        const u = i / steps, j = Math.min(line.length - 2, Math.floor(u)), t = u - j;
        const a = line[Math.max(j-1, 0)], b = line[j], c = line[j+1], d = line[Math.min(j+2, line.length-1)];
        const blend = (k: number) => b[k] + .5*t*(c[k]-a[k] + t*(2*a[k]-5*b[k]+4*c[k]-d[k] + t*(3*b[k]-a[k]-3*c[k]+d[k])));
        return [s*blend(0), blend(1), blend(2)];
      });
      skin(f, smooth, r, r, low ? 6 : 12,
        (_,a) => a < .105 || a > .895 ? { c: peach, k: VINYL } : j%2 ? pink : { c: raspberry, k: VINYL },
        [0,0,1]);
      for (let i = 2; i < line.length - 1; i += low ? 2 : 1) {
        const [x,y,z] = line[i], q = r(i / (line.length - 1));
        f.egg([s*x,y,z+q*.95],[.35*q,.35*q,.1], {c: WHITE, k: VINYL},low ? 5 : 8,low ? 3 : 4);
      }
    }
  }
}

export function buildRing(low: boolean): BufferGeometry {
  const f = new Forge(0.8, low), d = dice(23);
  octopus(f, low);
  slide(f, [[27, 9.5, -27], [21, 8.6, -30], [15.5, 7.2, -27.5], [18.5, 5.4, -23.6], [25, 3.9, -21.5], [25.6, 2.9, -15], [23.4, 2.3, -11.5]], ORANGE, low); slide(f, [[-31, 7.6, 10], [-34, 6.9, 4], [-30, 5.6, -1], [-26.6, 4.2, 2.4], [-27.6, 3.1, 8.6], [-22.8, 2.3, 11]], VIOLET, low);
  castle(f, -21, -30, low); ice(f, 33, -11, low); ice(f, -8, 38, low);
  for (let i = 0; i < 13; i++) { if (low && i%2) continue; const a = [-1.42, -0.98, 0.36, 1.32, 1.72, 2.1, 2.5, 2.86, 3.25, 3.62, 3.98, 4.3, -0.36][i], r = i === 2 || i === 12 ? 28.6 : 28 + (i % 2) * 1.6; umbrella(f, Math.sin(a) * r, -Math.cos(a) * r, i, low); }
  for (const [x, z, h] of [[-9, -33, 9], [10, -32, 8], [36, 4, 9], [30, 18, 8], [-36, -12, 9.5], [-29, 24, 8], [14, 34, 9], [-19, 33, 8.5]]) palm(f, x, z, x + z, h, true, x > 0 ? [ORANGE, YELLOW] : [YELLOW, CORAL]);
  // The chair of the life guard.
  f.place(spot(26.5, 0, 7.5, Math.atan2(-26.5, -7.5))); for (const p of [1, -1]) for (const q of [1, -1]) pipe(f, [[p * 1.2, 0, q * 1.1], [p * 0.8, 3.4, q * 0.7]], 0.13, 6, { c: WHITE, k: RUBBER }); for (let i = 1; i < 5; i++) f.brick([0, i * 0.66, 1.1 - i * 0.08], [2, 0.12, 0.2], 0.04, { c: WHITE, k: RUBBER }); f.brick([0, 3.45, 0], [2, 0.2, 1.7], 0.06, { c: CORAL, k: RUBBER }).brick([0, 4.4, -0.75], [2, 1.7, 0.2], 0.06, { c: CORAL, k: RUBBER }); f.lathe([[1.9, 5.8], [0.1, 6.9]], 12, { c: CORAL, k: STRIPE, m: (1.9 * T) / 6 }); pipe(f, [[0, 4, -0.7], [0, 6, 0]], 0.08, 5, { c: WHITE, k: RUBBER });
  // Small flags on lines round the pool.
  const posts = low ? 8 : 12, high = 5.4, R = 25.6; for (let i = 0; i < posts; i++) { const a = ((i + 0.5) / posts) * T, b = ((i + 1.5) / posts) * T, p = (k: number): V3 => { const q = a + (b - a) * k, s = 1 - 4 * k * (1 - k) * 0.03; return [Math.sin(q) * R * s, high - 1.5 * 4 * k * (1 - k), -Math.cos(q) * R * s]; }; f.place(); pipe(f, [[Math.sin(a) * R, 0, -Math.cos(a) * R], [Math.sin(a) * R, high + 0.2, -Math.cos(a) * R]], 0.11, 6, { c: WHITE, k: RUBBER }).egg([Math.sin(a) * R, high + 0.35, -Math.cos(a) * R], [0.26, 0.26, 0.26], { c: YELLOW, k: GOLD }, 8, 6); const flags = low ? 8 : 9; pipe(f, Array.from({ length: flags + 1 }, (_, j) => p(j / flags)), 0.035, 3, { c: WHITE, k: RUBBER }); for (let j = 0; j < flags; j++) { const [x, y, z] = p((j + 0.5) / flags), q = a + (b - a) * ((j + 0.5) / flags); f.place(spot(x, y, z, -q + Math.PI, 1, 0.12 * Math.sin(j * 2.3 + i))).press([[-0.42, 0], [0, -0.95], [0.42, 0]], 0.03, { c: [CORAL, YELLOW, TURQ, PINK, WHITE][(i + j) % 5], k: RUBBER }, undefined, true); } }
  // Hedges and trees at the end of the garden.
  const hedgeCount = low ? 33 : 46;
  for (let i = 0; i < hedgeCount; i++) { const a = ((i + d() * 0.5) / hedgeCount) * T, r = 44 + d() * 5, s = (low ? 4.3 : 3.2) + d() * 2.6; bush(f.place(), [Math.sin(a) * r, s * 0.55, -Math.cos(a) * r], s, ["#2f9a45", "#3fb04e", "#258a4a"][i % 3], low); } for (let i = 0; !low && i < 13; i++) { const a = ((i + d() * 0.6) / 13) * T, r = 52 + d() * 4, x = Math.sin(a) * r, z = -Math.cos(a) * r; for (const [p, y, s] of [[0, 8, 4], [2.6, 6.6, 3], [-2.6, 6.4, 3.1]]) bush(f, [x + p, y, z], s, i % 2 ? "#2c9450" : "#48b155", low); pipe(f, [[x, 0, z], [x, 6, z]], 0.6, 6, { c: "#a46a3c", k: LEAF }); }
  // Clouds, blown up too, on their strings.
  for (const [a, r, y, s] of [[-0.55, 62, 25, 1.25], [0.12, 70, 31, 1.5], [0.72, 60, 23, 1.15], [1.5, 64, 27, 1.3], [2.5, 66, 28, 1.4], [3.6, 62, 25, 1.2], [4.5, 66, 29, 1.4], [5.2, 72, 19, 1]]) { f.place(spot(Math.sin(a) * r, y, -Math.cos(a) * r, -a, s * 1.15)); for (const [x, h, q] of [[0, 0.6, 4.2], [-4.6, -0.6, 3.1], [4.6, -0.5, 3.3], [-8, -1.5, 2], [8, -1.4, 2.1], [1.8, -1.6, 3.2], [-2.2, -1.7, 3]]) f.egg([x, h, 0], [q, q * 0.84, q * 0.72], { c: "#ffffff", k: CLOUD }, low ? 6 : 12, low ? 4 : 8); }
  return f.done();
}
