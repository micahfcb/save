/**
 * What stands on the bed and around it: four posts, two torches with their beams, the cockpit out of a cardboard box, books, pillows, blocks, an alarm clock, the rail of the ship, the ladder to the upper bunk, the bunk itself with its slats,
 * and the round window. One mesh. The sheets that serve as sails are a second one, because they wave. The room behind it all: room.ts.
 */
import { AdditiveBlending, Color, DoubleSide, Matrix4, Mesh, ShaderMaterial, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { Forge, spot, type Style } from "./forge.ts";
import { CARD, COTTON, FLEECE, GLOW, KNIT, METAL, NIGHT, PLASTIC, WOOD } from "./stuff.ts";

export type P2 = readonly [number, number];
export const INK = { honey: "#c98744", honeyDark: "#9a5c2a", cream: "#f3e6c8", navy: "#2b3d86", coral: "#f07f62", teal: "#3fb7ac", amber: "#f5b545", pink: "#ea8fc4", sky: "#7fb8e8", card: "#c39a68", cardDark: "#95703f", brass: "#d9a040", ink: "#23264a", white: "#fbf5e6", mint: "#9be0b4", glow: "#c8f5a0" };
export const st = (c: string, k: number, m = 0, b = 0): Style => ({ c, k, b, m });
export const starLine = (r: number, inner: number, points: number, turn = 0): P2[] => Array.from({ length: points * 2 }, (_, i) => { const a = (i / (points * 2)) * Math.PI * 2 + turn, q = i % 2 ? inner : r; return [Math.sin(a) * q, Math.cos(a) * q]; });
export const roundLine = (r: number, n: number, x = 0, y = 0): P2[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
const on = (at: Matrix4, m: Matrix4) => at.clone().multiply(m);

const make: Record<string, (f: Forge, s: Solid, at: Matrix4, low: boolean) => void> = {
  /** A turned bed post with a knob on it. The two at the back are masts. */
  post(f, s, at, low) {
    const n = low ? 9 : 18, h = s.h, w = st(INK.honey, WOOD, 0.3); f.place(at).lathe([[1.15, 0], [1.15, 0.5], [0.95, 0.62], [0.72, 0.9], [0.92, 1.3], [0.92, 1.7], [0.64, 2.0], [0.60, h - 1.2], [0.84, h - 1.0], [0.84, h - 0.7], [0.5, h - 0.55], [0.5, h - 0.4]], n, (i) => (i === 1 || i === 8 ? st(INK.honeyDark, WOOD, 0.4) : w)).egg([0, h + 0.05, 0], [0.72, 0.72, 0.72], w, n, low ? 6 : 10);
    // A knitted scarf for the front ones, a string of paper stars for the masts.
    if (h < 8) { f.lathe([[0.72, 2.4], [0.84, 2.5], [0.84, 2.85], [0.72, 2.95]], n, st(INK.coral, KNIT)); f.place(on(at, spot(0.3, 2.45, 0.70, 0.3, 1, 0, 0.12))).brick([0, -0.6, 0], [0.42, 1.2, 0.12], 0.05, st(INK.coral, KNIT)); } else for (const [y, c, a] of [[4.6, INK.glow, 0.2], [6.6, INK.amber, -0.5], [8.6, INK.glow, 0.5]] as const) { f.place(on(at, spot(Math.sin(a) * 0.62, y, Math.cos(a) * 0.62, a))).press(starLine(0.42, 0.2, 5, a), 0.06, st(c, GLOW)); }
  },
  /** A toy torch as long as a car. It lies on its side, its lamp looks to the middle. */
  torch(f, _s, at, low) {
    const n = low ? 10 : 20, g = on(at, spot(0, 1.02, -0.3, 0, 1, Math.PI / 2 - 0.06)), body = st(INK.coral, PLASTIC), grip = st(INK.ink, PLASTIC); f.place(g).lathe([[0.001, -1.95], [0.5, -1.94], [0.62, -1.8], [0.62, -1.5], [0.56, -1.44], [0.56, 0.55], [0.62, 0.62], [0.98, 1.35], [1.02, 1.95], [0.92, 2.0], [0.88, 1.78]], n, (i) => (i < 3 ? grip : i === 7 || i === 8 || i === 9 ? st(INK.amber, PLASTIC) : body)).lathe([[0.001, 1.70], [0.5, 1.72], [0.9, 1.82]], n, st("#fff3c4", GLOW)); for (let i = 0; i < 4; i++) f.lathe([[0.56, -1.2 + i * 0.32], [0.62, -1.15 + i * 0.32], [0.62, -1.05 + i * 0.32], [0.56, -1.0 + i * 0.32]], n, grip);
    f.brick([0, 0.24, -0.6], [0.3, 0.5, 0.14], 0.06, st(INK.white, PLASTIC)); f.place(on(at, spot(0, 0, -1.2))); for (const q of [1, -1]) f.brick([q * 0.62, 0.16, 0], [0.5, 0.34, 0.8], 0.1, st(INK.teal, PLASTIC));
  },
  /** The cockpit: a cardboard box with bottle caps, a painted window, and a paper plate for a wheel. */
  panel(f, _s, at, low) {
    const c = st(INK.card, CARD), d = st(INK.cardDark, CARD), n = low ? 9 : 18; f.place(at).brick([0, 0.65, 0], [3.7, 1.3, 1.6], 0.05, c, d); f.place(on(at, spot(0, 1.3, -0.45, 0, 1, -0.22))).press([[-1.85, 0], [1.85, 0], [1.6, 2.0], [0.7, 2.35], [-0.7, 2.35], [-1.6, 2.0]], 0.12, c, d, true).press([[-1.25, 0.75], [1.25, 0.75], [1.05, 1.75], [-1.05, 1.75]], 0.15, st("#7cc6e8", CARD), st(INK.white, CARD)); f.place(on(at, spot(0.55, 2.62, -0.62, 0, 1, -0.22))).press(starLine(0.26, 0.12, 5), 0.17, st(INK.amber, GLOW));
    f.place(on(at, spot(0, 1.31, 0.18, 0, 1, -0.12))); ([[-1.4, INK.coral], [-0.85, INK.amber], [0.95, INK.teal], [1.45, INK.pink]] as const).forEach(([x, q], i) => f.lathe([[0.24, 0], [0.24, 0.16], [0.18, 0.2], [0.001, 0.2]], n, st(q, i % 2 ? GLOW : PLASTIC)).place(on(at, spot(0, 1.31, 0.18, 0, 1, -0.12))).egg([x, 0.1, 0], [0.24, 0.12, 0.24], st(q, i % 2 ? GLOW : PLASTIC), n, 5));
    f.place(on(at, spot(0, 1.62, 0.62, 0, 1, -0.75))).tube(roundLine(0.52, n).map(([x, y]): V3 => [x, y, 0]), 0.085, low ? 5 : 8, st(INK.white, CARD), true).brick([0, 0, 0], [0.95, 0.12, 0.06], 0.03, st(INK.white, CARD)).brick([0, 0, 0], [0.12, 0.95, 0.06], 0.03, st(INK.white, CARD)); f.place(at); for (const [x, y, r, q] of [[-1.2, 0.62, 0.2, INK.amber], [-0.5, 0.85, 0.15, INK.sky], [0.35, 0.5, 0.22, INK.coral], [1.25, 0.8, 0.17, INK.glow]] as const) f.place(on(at, spot(x, y, 0.80))).press(starLine(r, r * 0.5, 5, x), 0.03, st(q, GLOW));
  },
  /** Picture books, and one stands open like a tent. */
  books(f, _s, at, low) {
    const pile = [[INK.teal, 0.42, 0.1], [INK.coral, 0.36, -0.12], [INK.navy, 0.46, 0.2], [INK.amber, 0.34, -0.05]] as const; let y = 0; for (const [c, h, a] of pile) { f.place(on(at, spot(0, y + h / 2, 0, a))).brick([0, 0, 0], [3.1, h, 2.2], 0.06, st(c, CARD)).brick([0.06, 0, 0.07], [3.02, h * 0.68, 2.16], 0.02, st(INK.white, CARD)); y += h; }
    if (low) y += 0; f.place(on(at, spot(0.1, y, 0, 0.3))); const a = 0.62; for (const q of [1, -1]) f.place(on(at, spot(0.1, y + 1.12, 0, 0.3, 1, q * a))).brick([0, -0.62, q * 0.03], [1.9, 1.35, 0.09], 0.03, st(INK.pink, CARD)).brick([0, -0.62, -q * 0.06], [1.75, 1.25, 0.1], 0.02, st(INK.white, CARD));
  },
  /** A fat pillow that throws everybody back. */
  pillow(f, s, at, low) {
    const n = low ? 12 : 24, m = low ? 7 : 12, [c, print] = s.pos[2] < 0 ? [INK.cream, 0] : [INK.sky, 0.55], yaw = s.pos[0] * 0.4; f.place(on(at, spot(0, 0.52, 0, yaw))).egg([0, 0, 0], [1.72, 0.56, 1.5], st(c, COTTON, print), n, m, 0.62, 0.9); f.place(on(at, spot(0.12, 1.26, -0.05, yaw + 0.5, 1, 0.05, 0.05))).egg([0, 0, 0], [1.42, 0.42, 1.25], st(s.pos[2] < 0 ? INK.coral : INK.cream, COTTON, s.pos[2] < 0 ? 0.55 : 0), n, m, 0.62, 0.9); for (const q of [1, -1]) f.egg([q * 1.22, 0, 1.0], [0.16, 0.16, 0.16], st(INK.amber, KNIT), 7, 5);
  },
  /** Blocks: a small tower with a roof. */
  blocks(f, _s, at, low) {
    ([[-0.85, 0.5, 0, INK.coral, 0.05], [0.25, 0.5, 0.05, INK.teal, -0.08], [1.2, 0.42, -0.1, INK.amber, 0.2], [-0.3, 1.5, 0, INK.sky, 0.12]] as const).forEach(([x, y, z, c, a], i) => { const q = i === 2 ? 0.84 : 1; f.place(on(at, spot(x, y, z, a))).brick([0, 0, 0], [q, q, q], 0.09, st(c, WOOD, 0.2 + i)); f.place(on(at, spot(x, y, z, a)).multiply(spot(0, 0, q / 2))).press(i % 2 ? roundLine(0.26, low ? 8 : 14) : starLine(0.32, 0.15, 5), 0.03, st(INK.white, PLASTIC)); });
    f.place(on(at, spot(-0.3, 2.0, 0.5, 0.12))); f.press([[-0.6, 0], [0.6, 0], [0, 0.62]], 0.001, st(INK.pink, WOOD, 0.4)); f.place(on(at, spot(-0.3, 2.0, -0.42, 0.12))).press([[-0.6, 0], [0.6, 0], [0, 0.62]], 0.92, st(INK.pink, WOOD, 0.4), st(INK.pink, WOOD, 0.4), true);
  },
  /** An alarm clock with two bells, asleep. */
  clock(f, _s, at, low) {
    const n = low ? 14 : 28, g = on(at, spot(0, 1.12, -0.45, 0, 1, Math.PI / 2)); f.place(g).lathe([[0.001, 0], [0.8, 0.02], [0.94, 0.14], [0.94, 0.86], [1.0, 0.92], [1.0, 1.0], [0.86, 1.02]], n, (i) => (i > 3 ? st(INK.brass, METAL) : st(INK.teal, PLASTIC))).lathe([[0.88, 0.96], [0.4, 0.98], [0.001, 0.98]], n, st("#fdf3cf", GLOW)); f.place(on(at, spot(0, 1.12, 0.55))); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; f.egg([Math.sin(a) * 0.68, Math.cos(a) * 0.68, 0], [0.05, 0.05, 0.03], st(INK.ink, PLASTIC), 6, 4); } for (const [a, l] of [[0.5, 0.42], [-1.05, 0.58]]) f.tube([[0, 0, 0.03], [Math.sin(a) * l, Math.cos(a) * l, 0.03]], 0.045, 5, st(INK.coral, PLASTIC));
    f.place(at); for (const q of [1, -1]) f.place(on(at, spot(q * 0.5, 2.02, 0, 0, 1, 0, -q * 0.5))).lathe([[0.42, 0], [0.40, 0.14], [0.24, 0.30], [0.001, 0.36]], low ? 10 : 18, st(INK.brass, METAL)).place(at).tube([[q * 0.5, 0.35, 0.05], [q * 0.8, 0, 0.12]], 0.10, 6, st(INK.brass, METAL)); f.tube([[-0.42, 2.3, 0], [0, 2.75, 0], [0.42, 2.3, 0]], 0.06, 6, st(INK.brass, METAL));
  },
};
/** The ship: a rail around the sheet with portholes out of paper plates, the ladder, the upper bunk, and the window with the moon. */
function ship(f: Forge, low: boolean): void {
  const wood = st(INK.honey, WOOD, 0.6), dark = st(INK.honeyDark, WOOD, 0.8), n = low ? 28 : 64, R = 24.6; f.place(); const gap = (a: number) => Math.abs(a) < 0.27, ring = (r: number, y: number, h: number, w: number, s: Style) => { const from = 0.27, to = Math.PI * 2 - 0.27, at = (k: number, q: number, z: number): V3 => { const a = from + ((to - from) * k) / n; return [Math.sin(a) * q, z, -Math.cos(a) * q]; }; f.net([[r - w, y], [r - w, y + h], [r + w, y + h], [r + w, y]].map(([q, z]) => Array.from({ length: n + 1 }, (_, i) => at(n - i, q, z))), s); };
  ring(R, 2.25, 0.42, 0.42, wood); ring(R, 1.1, 0.30, 0.16, dark); const posts = low ? 22 : 30; for (let i = 0; i < posts; i++) { const a = (i / posts) * Math.PI * 2; if (gap(a > Math.PI ? a - Math.PI * 2 : a)) continue; f.place(spot(Math.sin(a) * R, 0, -Math.cos(a) * R, -a)).lathe([[0.24, 0], [0.30, 0.5], [0.17, 0.9], [0.17, 1.7], [0.28, 2.3]], low ? 5 : 9, wood); }
  for (const a of [-0.95, 0.95, -1.9, 1.9, -2.65, 2.65]) { const g = spot(Math.sin(a) * (R - 0.42), 1.55, -Math.cos(a) * (R - 0.42), -a); f.place(on(g, spot(0, 0, 0.05))).press(roundLine(0.98, low ? 12 : 24), 0.10, st(INK.white, CARD)); f.place(on(g, spot(0, 0, 0.16))).press(roundLine(0.66, low ? 12 : 24), 0.03, st("#6fbfe6", GLOW)); }
  // The upper bunk, its slats, a rail with cut-out stars, and a blanket that hangs over the edge.
  const Y = 12.6, Z = -27; f.place().brick([0, Y + 1.1, Z], [40, 2.2, 0.9], 0.12, wood); for (let i = -6; i <= 6; i++) f.brick([i * 3, Y - 0.1, Z - 4.4], [1.5, 0.3, 8.6], 0.06, dark); for (let i = -4; i <= 4; i++) { if (i === 2) continue; f.place(spot(i * 4.2, Y + 1.12, Z + 0.46)).press(i % 2 ? starLine(0.66, 0.32, 5, i) : roundLine(0.5, low ? 10 : 18), 0.05, st(i % 2 ? INK.glow : INK.amber, GLOW)); }
  f.place().egg([-3, Y + 2.7, Z - 3], [9, 1.2, 3.4], st(INK.navy, COTTON, 0.9), low ? 12 : 22, 7, 0.6).egg([-13, Y + 3.2, Z - 3], [4, 1.2, 2.6], st(INK.cream, COTTON), low ? 12 : 22, 7, 0.6); for (const q of [1, -1]) f.brick([q * 20.4, 9, Z], [1.6, 18, 1.6], 0.2, wood);
  // The ladder leans at the edge.
  for (const q of [1, -1]) f.place(spot(11.6 + q * 1.5, 0, -21.6, 0, 1, -0.30)).brick([0, 7.2, 0], [0.5, 15, 0.42], 0.1, wood); for (let i = 0; i < 7; i++) f.place(spot(11.6, 0, -21.6, 0, 1, -0.30)).brick([0, 1.4 + i * 1.95, 0.05], [2.9, 0.34, 0.5], 0.1, i % 2 ? st(INK.teal, WOOD, 0.3) : dark);
  // The window: a wide ring with brass bolts, and the real night in it.
  const W = 6.2, m = low ? 26 : 52; f.place(spot(0, 8.3, -33.2)); f.net([[W + 1.5, 0], [W + 1.45, 0.8], [W + 0.4, 1.2], [W, 0.7], [W, 0]].map(([r, z]) => Array.from({ length: m }, (_, i): V3 => { const a = (i / m) * Math.PI * 2; return [Math.sin(a) * r, Math.cos(a) * r, z]; })), wood, true, true); f.press(roundLine(W + 0.1, m), 0.01, st("#ffffff", NIGHT)); f.brick([0, 0, 0.3], [W * 2, 0.32, 0.3], 0.08, wood).brick([0, 0, 0.3], [0.32, W * 2, 0.3], 0.08, wood); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.39; f.egg([Math.sin(a) * (W + 0.92), Math.cos(a) * (W + 0.92), 1.0], [0.3, 0.3, 0.22], st(INK.brass, METAL), 8, 5); }
}
export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry { const f = new Forge(0.8, low); for (const s of spec.solids) make[s.look](f, s, spot(s.pos[0], 0, s.pos[2], -s.turn), low); ship(f, low); return f.done(); }

/** Sheets for sails: two big ones at the masts, tied with rope, and bunting out of felt from mast to mast. uv.x: how freely a corner waves. */
export function buildSails(low: boolean): BufferGeometry {
  const f = new Forge(0, low), nu = low ? 8 : 16, nv = low ? 7 : 14;
  const sail = (a: V3, b: V3, c: V3, belly: number, c1: string, c2: string) => { // a: top at the mast, b: foot at the mast, c: outer corner
    const at = (u: number, v: number): V3 => { const free = Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v * 1.02)); return [a[0] + (b[0] - a[0]) * v + (c[0] - b[0]) * u * v, a[1] + (b[1] - a[1]) * v + (c[1] - b[1]) * u * v, a[2] + (b[2] - a[2]) * v + (c[2] - b[2]) * u * v + belly * free]; };
    f.place().net(Array.from({ length: nv + 1 }, (_, j) => Array.from({ length: nu + 1 }, (_, i) => at(i / nu, 1 - j / nv))), (j) => st(Math.floor((j / nv) * 5.99) % 2 ? c1 : c2, COTTON, 0, 1)); f.tube([a, c], 0.07, 4, st(INK.cream, KNIT)); };
  sail([-13.9, 13.2, -14.4], [-13.9, 3.2, -14.4], [-24.4, 3.6, -8.5], 1.7, INK.cream, INK.coral); sail([13.9, 13.2, -14.4], [13.9, 3.2, -14.4], [24.4, 3.6, -8.5], 1.7, INK.cream, INK.teal);
  // Bunting, high over the jail.
  const rope = (k: number): V3 => [-13.4 + 26.8 * k, 12.9 - 3.4 * Math.sin(Math.PI * k), -14.2]; f.tube(Array.from({ length: 15 }, (_, i) => rope(i / 14)), 0.06, 4, st(INK.cream, KNIT)); for (let i = 0; i < 13; i++) { const [x, y, z] = rope((i + 0.7) / 13.4); f.place(spot(x, y, z + 0.03, 0, 1, 0, (i - 6) * -0.03)).press([[-0.72, 0], [0.72, 0], [0, -1.5]], 0.03, st([INK.coral, INK.amber, INK.teal, INK.cream, INK.pink][i % 5], FLEECE, 0, 1), st(INK.cream, FLEECE, 0, 1), true); }
  return f.done();
}
/** Two cones of soft light with dust in them. */
export function createBeams(spec: WorldSpec): { mesh: Mesh; dispose(): void } {
  const f = new Forge(), n = 20, long = 15; for (const s of spec.solids) if (s.look === "torch") { f.place(on(spot(s.pos[0], 0, s.pos[2], -s.turn), spot(0, 1.05, 1.7, 0, 1, Math.PI / 2 - 0.02))); f.net([[0.85, 0], [2.6, long]].map(([r, y]) => Array.from({ length: n }, (_, i): V3 => { const a = (i / n) * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; })), st("#ffffff", 0), true); }
  const g = f.done(), m = new ShaderMaterial({ name: "bunkship beams", transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { ...look, uTint: { value: new Color(1, 0.82, 0.5) } }, vertexShader: "varying vec3 vW, vN; varying float vK; void main() { vK = uv.y; vec4 q = modelMatrix * vec4(position, 1.); vW = q.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * q; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    uniform vec3 uTint; varying vec3 vW, vN; varying float vK;
    void main() { float k = vK / ${long.toFixed(1)}, edge = pow(abs(dot(normalize(vN), normalize(cameraPosition - vW))), 1.6), near = smoothstep(2., 6., distance(vW, cameraPosition)); float a = (1. - k) * (1. - k) * edge * .17 * near * smoothstep(0., .5, vW.y); gl_FragColor = vec4(uTint * a, 1.);
      #include <colorspace_fragment>
    }` });
  const mesh = new Mesh(g, m); mesh.name = "beams"; mesh.renderOrder = 6; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
