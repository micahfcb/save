/** What stands on the stage: drums that throw everybody back, amplifiers, open cases, giant necks of guitars and horns. And around it: a wreath of piano keys, the audience of plectrums, towers of loudspeakers and the arch with its bulbs. */
import type { BufferGeometry, Matrix4 } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { dice } from "../painting/plan.ts";
import { FLASH, TINTS } from "./finish.ts";
import { Forge, spot, type Style } from "./forge.ts";
import { AMBER, AQUA, CHROME_INK, IVORY, NIGHT, ROSE } from "./light.ts";
import { CHROME, ENAMEL, EYE, GLITTER, GRILLE, IVORY_, LACQUER, LAMP, LEATHER, VELVET, WOOD } from "./stuff.ts";

const TAU = Math.PI * 2, chrome: Style = { c: CHROME_INK, k: CHROME }, PAINTS = ["#458397", "#ad7763", "#a86595", "#6f5ea0", "#558d8c", "#b9a1b5"];
type P2 = [number, number];
const starLine = (r: number, inner = 0.45): P2[] => Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU, q = i % 2 ? r * inner : r; return [Math.sin(a) * q, Math.cos(a) * q]; });
const flat = (at: Matrix4, y: number) => at.clone().multiply(spot(0, y, 0, 0, 1, -Math.PI / 2));

const make: Record<string, (f: Forge, s: Solid, at: Matrix4, low: boolean) => void> = {
  /** A fat drum with a glittering shell. Its skin with the star is the springy part. */
  drum(f, s, at, low) {
    const r = (s.shape as { r: number }).r, h = s.h, n = low ? 16 : 26, i = Number(s.id.slice(-1)), c = ["#b68161", "#478caa", "#6451a7", "#9c5488"][i - 1];
    f.place(at).lathe([[r * 0.92, 0.1], [r * 1.03, 0.14], [r * 1.03, 0.3], [r * 0.95, 0.34], [r * 0.95, h - 0.34], [r * 1.05, h - 0.3], [r * 1.05, h - 0.06], [r * 0.97, h], [r * 0.93, h - 0.03], [0, h + 0.02]], n, (k) => (k === 4 ? { c, k: GLITTER } : k > 7 ? { c: IVORY, k: IVORY_ } : k === 3 ? { c: NIGHT } : chrome));
    for (let k = 0; k < (low ? 6 : 8); k++) { const a = (k / (low ? 6 : 8)) * TAU; f.place(at.clone().multiply(spot(0, 0, 0, a))).brick([0, h * 0.5, r * 0.97], [0.12, 0.5, 0.14], 0.04, chrome).tube([[0, 0.24, r * 1.03], [0, h - 0.2, r * 1.03]], 0.028, 4, chrome); }
    f.place(flat(at, h + 0.01)).press(starLine(r * 0.62), 0.03, { c, k: ENAMEL });
  },
  /** An amplifier: dark leatherette with ivory piping, a panel of gold knobs, and a glass bulb on top. */
  amp(f, s, at, low) {
    const { w, d } = s.shape as { w: number; d: number }, h = s.h, c = s.id === "amp-1" ? "#493472" : "#705064"; f.place(at).brick([0, h * 0.5 + 0.05, 0], [w, h, d], 0.13, { c, k: LEATHER });
    for (const q of [1, -1]) { f.brick([0, h * 0.40, q * (d / 2)], [w * 0.88, h * 0.60, 0.08], 0.04, { c: "#e6d3a8", k: GRILLE }); f.tube([[-w * 0.45, h * 0.1, q * (d / 2 + 0.03)], [w * 0.45, h * 0.1, q * (d / 2 + 0.03)], [w * 0.45, h * 0.71, q * (d / 2 + 0.03)], [-w * 0.45, h * 0.71, q * (d / 2 + 0.03)]], 0.035, 4, { c: IVORY }, true); f.brick([0, h * 0.86, q * (d / 2)], [w * 0.88, h * 0.18, 0.08], 0.03, { c: NIGHT }); for (let i = 0; i < 6; i++) f.place(at.clone().multiply(spot((i - 2.5) * w * 0.12, h * 0.86, q * (d / 2 + 0.03), q > 0 ? 0 : Math.PI, 1, Math.PI / 2))).lathe([[0.085, 0], [0.075, 0.1], [0, 0.11]], 8, { c: AMBER, k: CHROME }); f.place(at); }
    for (const x of [1, -1]) for (const z of [1, -1]) for (const y of [0.1, h]) f.brick([x * (w / 2 - 0.09), y, z * (d / 2 - 0.09)], [0.26, 0.24, 0.26], 0.07, chrome);
    f.tube([[-0.5, h + 0.03, 0], [-0.44, h + 0.2, 0], [0.44, h + 0.2, 0], [0.5, h + 0.03, 0]], 0.055, low ? 5 : 7, { c: NIGHT, k: LEATHER }); f.egg([w * 0.36, h + 0.14, 0], [0.13, 0.17, 0.13], { c: AMBER, k: LAMP }, 9, 6);
  },
  /** A big case for instruments, standing on its side with chrome corners, two latches and stickers from everywhere. */
  case(f, s, at, low) {
    const { w, d } = s.shape as { w: number; d: number }, h = s.h, c = s.id === "case-1" ? "#2f5d85" : "#633772", r = dice(s.id === "case-1" ? 3 : 8); f.place(at).brick([0, h * 0.5, 0], [w, h, d], 0.1, { c, k: LEATHER }).brick([0, h * 0.62, 0], [w + 0.04, 0.1, d + 0.04], 0.03, chrome);
    for (const x of [1, -1]) for (const z of [1, -1]) { f.brick([x * (w / 2 - 0.06), h * 0.5, z * (d / 2 - 0.06)], [0.2, h + 0.06, 0.2], 0.05, chrome); }
    for (const q of [1, -1]) { for (const x of [-0.75, 0.75]) f.brick([x, h * 0.62, q * (d / 2 + 0.03)], [0.36, 0.32, 0.08], 0.03, { c: AMBER, k: CHROME }); for (let i = 0; i < 3; i++) { const u = (i - 1) * 0.86 + r() * 0.2, v = i === 1 ? 0.95 : 0.32; f.place(at.clone().multiply(spot(u, v * h * 0.9, q * (d / 2 + 0.01), q > 0 ? 0 : Math.PI, 1, 0, (r() - 0.5) * 0.7))); if (i === 1) f.press(starLine(0.27), 0.02, { c: IVORY }); else f.press(Array.from({ length: 12 }, (_, k): P2 => { const a = (k / 12) * TAU; return [Math.cos(a) * 0.25, Math.sin(a) * 0.2]; }), 0.02, { c: PAINTS[Math.floor(r() * 6)] }); } f.place(at); }
    // An enamel decal marks the lid as part of Larry's tour gear.
    f.place(at.clone().multiply(spot(0, h + 0.023, -0.09, 0, 0.62, -Math.PI / 2)));
    FLASH.forEach((line, i) => f.press(line, 0.009, { c: [TINTS.mint, TINTS.rose, TINTS.pearl][i], k: ENAMEL }));
    // A cymbal and a coil of cable lie on it.
    f.place(at.clone().multiply(spot(-0.7, h + 0.06, 0, 0, 1, 0.08))).lathe([[0.62, 0], [0.4, 0.05], [0.18, 0.08], [0.12, 0.17], [0, 0.19]], low ? 12 : 20, { c: "#f0c050", k: CHROME }); f.place(at.clone().multiply(spot(0.75, h + 0.05, 0))); for (let i = 0; i < 2; i++) f.tube(Array.from({ length: low ? 10 : 16 }, (_, k): V3 => { const a = (k / (low ? 10 : 16)) * TAU; return [Math.cos(a) * (0.42 - i * 0.05), 0.02 + i * 0.09, Math.sin(a) * (0.36 - i * 0.04)]; }), 0.05, 5, { c: i ? AQUA : NIGHT, k: LEATHER }, true);
  },
  /** The neck of a guitar as tall as a house: rosewood with ivory dots, frets, strings, and the head with its pegs. */
  neck(f, s, at, low) {
    const h = s.h, c = s.id === "neck-1" ? "#a35580" : "#3b8098", t = at.clone().multiply(spot(0, 0, 0, Math.atan2(-s.pos[0], -s.pos[2]))); f.place(t).lathe([[1.3, 0], [1.3, 0.18], [1.1, 0.34], [0.95, 0.5], [0, 0.52]], low ? 14 : 22, (k) => (k < 2 ? chrome : { c, k: LACQUER })).brick([0, h * 0.42, -0.04], [0.98, h * 0.76, 0.36], 0.14, { c: "#8a4a20", k: WOOD }).brick([0, h * 0.42, 0.15], [0.94, h * 0.76, 0.1], 0.03, { c: "#3a1c14", k: WOOD });
    for (let i = 0; i < 8; i++) { const y = 0.62 + i * h * 0.095 * (1 - i * 0.02); f.brick([0, y, 0.21], [0.96, 0.045, 0.04], 0.015, chrome); if (i % 2) f.place(t.clone().multiply(spot(0, y - 0.25, 0.2))).press(Array.from({ length: 10 }, (_, k): P2 => [Math.cos((k / 10) * TAU) * 0.13, Math.sin((k / 10) * TAU) * 0.13]), 0.03, { c: IVORY, k: IVORY_ }), f.place(t); }
    f.place(t.clone().multiply(spot(0, h * 0.79, -0.06, 0, 1, -0.16))).press([[-0.5, 0], [0.5, 0], [0.62, 0.35], [0.56, 1.1], [0.3, 1.42], [0.05, 1.28], [-0.22, 1.5], [-0.58, 1.2], [-0.64, 0.35]], 0.24, { c, k: LACQUER }, { c: IVORY }, true); for (const q of [1, -1]) for (let i = 0; i < 2; i++) { const y = 0.42 + i * 0.44; f.tube([[q * 0.5, y, 0.12], [q * 0.8, y, 0.12]], 0.05, 5, chrome).egg([q * 0.92, y, 0.12], [0.16, 0.13, 0.08], { c: IVORY, k: IVORY_ }, 9, 6).lathe([[0.1, 0]], 4, chrome); f.egg([q * 0.3, y, 0.27], [0.09, 0.09, 0.06], chrome, 7, 5); }
    f.place(t); for (let i = 0; i < 4; i++) f.tube([[(i - 1.5) * 0.2, 0.6, 0.27], [(i - 1.5) * 0.18, h * 0.8, 0.24]], 0.018, 4, chrome);
  },
  /** A brass horn that looks up like a flower, with its tube wound around the foot. */
  horn(f, s, at, low) {
    const h = s.h, gold: Style = { c: "#f0b840", k: CHROME }; f.place(at).lathe([[0.9, 0], [0.9, 0.14], [0.5, 0.26], [0.2, 0.34], [0.2, h * 0.5], [0.3, h * 0.68], [0.55, h * 0.84], [1.0, h * 0.95], [1.42, h], [1.4, h + 0.05], [0.9, h * 0.94], [0.4, h * 0.82], [0.12, h * 0.62], [0, h * 0.6]], low ? 16 : 26, (k) => (k < 3 ? { c: NIGHT } : k > 8 ? { c: "#b05a78", k: CHROME, o: 1 - (k - 9) * 0.18 } : gold));
    for (const q of [0, 1]) f.tube(Array.from({ length: low ? 12 : 20 }, (_, k): V3 => { const a = (k / (low ? 12 : 20)) * TAU; return [Math.cos(a) * 0.62, h * (0.34 + q * 0.1) + Math.sin(a) * 0.36, Math.sin(a) * 0.3 + q * 0.1]; }), 0.1, low ? 5 : 7, gold, true); for (let i = 0; i < 3; i++) f.tube([[-0.24 + i * 0.24, h * 0.3, 0.42], [-0.24 + i * 0.24, h * 0.52, 0.42]], 0.085, 6, chrome).egg([-0.24 + i * 0.24, h * 0.55, 0.42], [0.1, 0.05, 0.1], { c: IVORY, k: IVORY_ }, 8, 4);
  },
};
export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry { const f = new Forge(0.9, low); for (const s of spec.solids) make[s.look](f, s, spot(s.pos[0], 0, s.pos[2], -s.turn), low); return f.done(); }

/** A plectrum with rounded corners: that is how the fans look. */
const pick = (r: number): P2[] => Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU, q = r * (0.80 + 0.16 * Math.cos(3 * (a - Math.PI / 2 - Math.PI))); return [Math.cos(a) * q, Math.sin(a) * q]; });
/** One long keyboard bent into a ring is the edge of the stage. */
const KEYS = 84, RIM = 23.4;
export function buildRing(low: boolean): BufferGeometry {
  const f = new Forge(1.2, low), d = dice(11), gap = (x: number, z: number, w: number) => z < 0 && Math.abs(x) < w;
  for (let i = 0; i < KEYS; i++) {
    const a = ((i + 0.5) / KEYS) * TAU, w = (TAU * RIM) / KEYS, at = spot(Math.sin(a) * RIM, 0, -Math.cos(a) * RIM, Math.PI * 2 - a); f.place(at).brick([0, 0.32, -0.5], [w - 0.07, 0.64, 2.9], 0.07, { c: IVORY, k: IVORY_ }); if (![2, 6].includes(i % 7)) f.brick([w / 2, 0.76, -1.05], [w * 0.52, 0.42, 1.8], 0.08, { c: "#161422" });
  }
  // Behind the keys: a lacquered rail with gold.
  const ring = (r: number, y: number) => Array.from({ length: 72 }, (_, i): V3 => { const a = (i / 72) * TAU; return [Math.sin(a) * r, y, -Math.cos(a) * r]; }); f.place().net([ring(25.3, 0), ring(25.3, 1.15), ring(25.5, 1.32), ring(26.1, 1.32), ring(26.2, 1.1)], { c: "#1f1a30" }, true, true); f.tube(ring(25.32, 1.02), 0.07, 4, { c: AMBER, k: CHROME }, true);
  return f.done();
}
export function buildFans(low: boolean): BufferGeometry {
  const f = new Forge(0, low), d = dice(23); for (const [row, many] of [[0, low ? 34 : 46], [1, low ? 36 : 54], [2, low ? 0 : 60]]) for (let i = 0; i < many; i++) {
    const a = ((i + (row % 2) * 0.5 + (d() - 0.5) * 0.3) / many) * TAU, r = 28 + row * 2.9 + d(), x = Math.sin(a) * r, z = -Math.cos(a) * r, c = PAINTS[(i * 5 + row * 2) % 6], b = 1 + ((i * 7 + row * 3) % 13), s = 1.25 + d() * 0.45, at = spot(x, 0.75 + row * 1.0, z, Math.PI * 2 - a, s, 0, (d() - 0.5) * 0.3), st: Style = { c, k: LACQUER, b }; if (z < 0 && Math.abs(x) < 7) continue;
    f.place(at).press(pick(1.02), 0.2, st); for (const q of [1, -1]) { f.press(pick(0.17).map(([u, v]): P2 => [u * 1.1 + q * 0.27, v * 1.3 + 0.2]), 0.24, { c: "#ffffff", k: EYE, b }, { c: "#ffffff", b }); f.quad([q * 0.27 - 0.06, 0.12, 0.25], [q * 0.27 + 0.06, 0.12, 0.25], [q * 0.27 + 0.06, 0.28, 0.25], [q * 0.27 - 0.06, 0.28, 0.25], { c: "#171226", b }); }
    f.press([[-0.26, -0.12], [0.26, -0.12], [0.14, -0.34], [-0.14, -0.34]], 0.215, { c: "#4a1030", b });
    // Every third one swings a light stick.
    if (i % 3 === 0) f.tube([[0.75, 0.1, 0.1], [1.0, 0.9, 0.1]], 0.05, 4, { c: IVORY, b }).tube([[1.0, 0.9, 0.1], [1.16, 1.5, 0.1]], 0.1, 5, { c: [AQUA, AMBER, ROSE][(i / 3) % 3], k: LAMP, b });
  }
  return f.done();
}
/** Towers of loudspeakers, chrome trusses with lamps, and behind the jail the arch with its bulbs and two giant velvet curtains. */
export function buildFar(low: boolean): BufferGeometry {
  const f = new Forge(1.5, low), cone = (at: Matrix4, r: number, c: string) => f.place(at).lathe([[r * 1.12, 0], [r * 1.1, 0.12], [r * 0.98, 0.14], [r * 0.5, -0.16], [r * 0.36, -0.14], [r * 0.3, 0.02], [0, 0.1]], low ? 12 : 20, (k) => (k < 2 ? chrome : k < 4 ? { c: "#2a2740", o: 0.85 } : { c, k: CHROME }));
  for (const [x, z, n] of [[-29, -16, 3], [29, -16, 3], [-33, 9, 2], [33, 9, 2], [-17, -29, 3], [17, -29, 3], [0, 36, 2]] as const) for (let i = 0; i < n; i++) { const s = 5.2 - i * 0.7, y = [0, 5.2, 9.7][i] + 1.4, yaw = Math.atan2(-x, -z) + (i - 1) * 0.06, at = spot(x, y, z, yaw), c = ["#274f67", "#4a3670", "#743952"][(i + Math.abs(x)) % 3]; f.place(at).brick([0, s / 2, 0], [s, s, s * 0.7], 0.25, { c, k: LEATHER }).brick([0, s / 2, s * 0.35], [s * 0.88, s * 0.88, 0.16], 0.05, { c: "#625d7f", k: GRILLE }); cone(at.clone().multiply(spot(0, s * 0.44, s * 0.38, 0, 1, Math.PI / 2)), s * 0.27, AMBER); cone(at.clone().multiply(spot(s * 0.27, s * 0.8, s * 0.38, 0, 1, Math.PI / 2)), s * 0.09, AQUA); cone(at.clone().multiply(spot(-s * 0.27, s * 0.8, s * 0.38, 0, 1, Math.PI / 2)), s * 0.09, AQUA); f.place(at); }
  // The arch.
  const z = -24.6, w = 11.5, top = 12.5, line = (o: number): V3[] => [[-w - o, 0, 0], [-w - o, top - 4, 0], ...Array.from({ length: low ? 9 : 15 }, (_, i): V3 => { const a = Math.PI - (i / (low ? 8 : 14)) * Math.PI; return [Math.cos(a) * (w + o), top - 4 + Math.sin(a) * (4 + o), 0]; }), [w + o, top - 4, 0], [w + o, 0, 0]]; f.place(spot(0, 0, z)); f.tube(line(0), 0.75, low ? 6 : 9, { c: "#43316d", k: ENAMEL }).tube(line(0.85), 0.20, 5, { c: TINTS.rose, k: ENAMEL }).tube(line(-0.85), 0.16, 5, { c: TINTS.mint, k: LAMP });
  const bulbs = low ? 25 : 37; for (let i = 0; i < bulbs; i++) { const k = i / (bulbs - 1), a = Math.PI * (1 - k), side = Math.abs(k - 0.5) > 0.32, y = side ? (0.5 - Math.abs(k - 0.5)) / 0.18 * (top - 4) : 0, q = (k - 0.18) / 0.64, b = Math.PI * (1 - q); void a; f.egg(side ? [k < 0.5 ? -w : w, y + 0.4, 0.75] : [Math.cos(b) * w, top - 4 + Math.sin(b) * 4, 0.75], [0.3, 0.3, 0.3], { c: "#ecc2a6", k: LAMP, b: 1 }, 8, 5); }
  f.place(spot(0, top + 0.9, z + 0.6)).press(starLine(2.1), 0.5, { c: TINTS.gold, k: ENAMEL }, chrome).press(starLine(2.55), 0.2, chrome);
  for (const q of [1, -1]) { const n = low ? 13 : 27; f.place(spot(0, 0, z - 1.1)).net([0, 3.2, 6, 11.8].map((y, j) => Array.from({ length: n }, (_, i): V3 => { const u = i / (n - 1), out = [w + 1, w + 1, w + 0.6, 0.4][j] , inn = [w - 5.2, w - 4.4, w - 3.2, w][j]; const x = j === 3 ? w * (1 - u) + 0.2 : out + (inn - out) * u; return [q * x, y, Math.sin(u * 28) * (j === 3 ? 0.15 : 0.42)]; })), { c: "#593169", k: VELVET }, false, q > 0); }
  // Trusses: two rails with a zigzag, on posts, and lamps that look down. None in the south: on an upright phone the camera stands there.
  const posts = low ? 8 : 10, R = 31.5, up = 13.5; for (let i = 0; i < posts; i++) { const a0 = ((i + 0.5) / posts) * TAU, a1 = ((i + 1.5) / posts) * TAU, p = (a: number, y: number, r = R): V3 => [Math.sin(a) * r, y, -Math.cos(a) * r], n = low ? 6 : 8; if (-Math.cos((a0 + a1) / 2) > 0.6) continue; f.place().tube([p(a0, 0), p(a0, up + 1.2)], 0.24, 5, chrome).tube([p(a0, up), p(a1, up)], 0.13, 4, chrome).tube([p(a0, up + 1.2), p(a1, up + 1.2)], 0.13, 4, chrome); f.tube(Array.from({ length: n + 1 }, (_, k): V3 => { const q = k / n, A = p(a0, 0), B = p(a1, 0); return [A[0] + (B[0] - A[0]) * q, up + (k % 2) * 1.2, A[2] + (B[2] - A[2]) * q]; }), 0.07, 4, chrome);
    for (const q of [0.25, 0.5, 0.75]) { const A = p(a0, 0), B = p(a1, 0), x = A[0] + (B[0] - A[0]) * q, zz = A[2] + (B[2] - A[2]) * q; f.place(spot(x, up - 0.7, zz, Math.atan2(-x, -zz), 1, Math.PI / 2 + 0.5)).lathe([[0.3, -0.6], [0.42, -0.4], [0.58, 0.5]], low ? 7 : 11, { c: "#2a2740" }).lathe([[0.55, 0.42], [0, 0.46]], low ? 7 : 11, { c: [AMBER, AQUA, ROSE][(i + Math.round(q * 4)) % 3], k: LAMP, b: 1 }); } }
  return f.done();
}
