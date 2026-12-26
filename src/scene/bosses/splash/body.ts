/**
 * The body of Captain Splash: a duck of yellow vinyl with the fin, the tail and the teeth of a shark, a white sailor hat, and a plug in his belly that never holds.
 * Everything that moves has its own number and is built around the place where it is fixed. Number 0 is the belly: it is an egg that the shader blows up to a ball. The front is +z, his feet stand on y 0.
 */
import { Matrix4, Vector3, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Forge, spot, type Style } from "../../worlds/racetrack/forge.ts";
import { skin, pipe } from "../../worlds/pool/blow.ts";
import { CLEAR, EYE, GOLD, JET, RUBBER, VINYL } from "../../worlds/pool/vinyl.ts";

export const BELLY = 0, HEAD = 1, JAW = 2, HAT = 3, PUPIL = 4, SHUT = 6, BROW = 8, WING = 10, FOOT = 12, TAIL = 14, FIN = 15, PLUG = 16, TAPE = 17, SPOUT = 20, BALLOON = 21, TONGUE = 24, PARTS = 25;
export const EGG: V3 = [1.34, 1.12, 1.46], MID: V3 = [0, 1.08, 0], BALL_R = 1.78;
export const DUCK = "#ffc414", DEEP = "#f6a609", CREAM = "#fff8e6", SHARK = "#3676b8", DARK = "#1b3570", BEAK = "#ff7d1f", RED = "#ff5347";
/** Where the parts are fixed, seen from the middle of the head or on the skin of the belly (a direction). */
export const NECK: V3 = [0, 2.02, 0.34], HEAD_R = 0.86, EYES: readonly V3[] = [[0.35, 0.26, 0.62], [-0.35, 0.26, 0.62]], EYE_R = 0.32, HINGE: V3 = [0, -0.2, 0.5], CAP: V3 = [0, 0.66, -0.1];
export const SPOUT_LONG = 17;
const T = Math.PI * 2;
/** A place on the belly. u: around, v: up, k: 1 is the skin. */
export const skinAt = (u: number, v: number, k = 1): V3 => [MID[0] + Math.sin(u) * Math.cos(v) * EGG[0] * k, MID[1] + Math.sin(v) * EGG[1] * k, MID[2] + Math.cos(u) * Math.cos(v) * EGG[2] * k];
const v = new Vector3();
/** The same place when he is full of air. */
export function blown([x, y, z]: Readonly<V3>, air: number): V3 { v.set(x - MID[0], y - MID[1], z - MID[2]); const l = v.length(), k = Math.hypot(v.x / EGG[0], v.y / EGG[1], v.z / EGG[2]); v.multiplyScalar((l + (BALL_R * k - l) * air) / l); return [MID[0] + v.x, MID[1] + v.y + 0.62 * air, MID[2] + v.z]; }

/** An anchor from thick lines, each mapped onto a face by `on`. */
export function anchor(f: Forge, on: (x: number, y: number) => V3, r: number, st: Style, low: boolean): void {
  const line = (points: [number, number][], n: number, closed = false) => { const all: V3[] = []; const m = closed ? points.length : points.length - 1; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const [a, b] = points[i], [c, d] = points[(i + 1) % points.length], k = j / n; all.push(on(a + (c - a) * k, b + (d - b) * k)); } if (!closed) all.push(on(...points[points.length - 1])); pipe(f, all, r, low ? 5 : 7, st, closed); };
  line([[0, 0.62], [0, -0.72]], 6); line([[-0.36, 0.36], [0.36, 0.36]], 4); line(Array.from({ length: 11 }, (_, i): [number, number] => { const a = (i / 10 - 0.5) * 2.5; return [Math.sin(a) * 0.68, -0.05 - Math.cos(a) * 0.68]; }), 1); line(Array.from({ length: 9 }, (_, i): [number, number] => { const a = (i / 9) * T; return [Math.sin(a) * 0.16, 0.78 + Math.cos(a) * 0.16]; }), 1, true);
  for (const q of [1, -1]) line([[q * 0.42, -0.28], [q * 0.68, -0.14], [q * 0.74, -0.46]], 2);
}
/** The sailor hat, its rim on y 0. */
export function sailor(f: Forge, b: number, low: boolean): void {
  const n = low ? 14 : 24, white: Style = { c: CREAM, k: VINYL, b, m: 0.3 }; f.lathe([[0.5, 0.02], [0.66, 0.0], [0.72, 0.1], [0.7, 0.26], [0.62, 0.28], [0.56, 0.12]], n, (i) => (i === 2 ? { c: DARK, k: RUBBER, b } : white)); f.lathe([[0.58, 0.1], [0.62, 0.3], [0.56, 0.44], [0.32, 0.54], [0, 0.56]], n, white); f.egg([0, 0.57, 0], [0.12, 0.08, 0.12], { c: RED, k: VINYL, b }, 9, 5);
  f.place(new Matrix4()); anchor(f, (x, y) => { const a = x * 0.26; return [Math.sin(a) * 0.735, 0.19 + y * 0.115, Math.cos(a) * 0.735]; }, 0.024, { c: "#ffd23c", k: GOLD, b }, true);
  for (const q of [0.12, -0.12]) skin(f, [[q * 0.6, 0.16, -0.68], [q * 1.4, 0.02, -0.84], [q * 2.2, -0.24, -0.86], [q * 2.8, -0.46, -0.96]], (k) => 0.085 + 0.03 * k, () => 0.016, 6, { c: DARK, k: RUBBER, b }, [0, 0.4, -1]);
}
/** A bill with a row of teeth. `s`: 1 the upper, -1 the lower half. */
export function bill(f: Forge, s: 1 | -1, b: number, low: boolean, at = new Matrix4()): void {
  f.place(at);
  const st: Style = { c: s > 0 ? BEAK : "#f06a12", k: VINYL, b, m: 0.3 }, long = s > 0 ? 1.12 : 0.92, line = Array.from({ length: low ? 6 : 10 }, (_, i): V3 => { const k = i / (low ? 5 : 9); return [0, s * (0.09 - 0.05 * k) + (s > 0 ? 0.30 * k * k * k : 0.03 * k), k * long]; });
  skin(f, line, (k) => 0.40 * (1 + 0.42 * Math.sin(k * 2.5) ** 2) * Math.sqrt(Math.max(0.004, 1 - Math.max(0, k - 0.62) ** 2 / 0.146)), (k) => 0.13 * Math.sqrt(Math.max(0.01, 1 - Math.max(0, k - 0.62) ** 2 / 0.146)) * (1 - 0.3 * k), low ? 9 : 16, st);
  const many = s > 0 ? 9 : 7; for (let i = 0; i < many; i++) { const a = ((i + 0.5) / many - 0.5) * Math.PI * 0.94, x = Math.sin(a) * 0.47, z = 0.22 + Math.max(0, Math.cos(a)) ** 0.7 * (long - 0.33), y = s > 0 ? 0.02 + 0.28 * (z / long) ** 3 : 0.03; f.place(at.clone().multiply(spot(x, y, z, a))).lathe(s > 0 ? [[0, -0.2], [0.095, 0.03]] : [[0.075, -0.02], [0, 0.14]], low ? 4 : 6, { c: "#fffdf2", k: VINYL, b, m: 0 }); } f.place();
}
export const flipper = (f: Forge, b: number, side: number, long: number, wide: number, low: boolean): Forge => skin(f, [0, 0.2, 0.45, 0.7, 0.88, 1].map((k): V3 => [side * (Math.sin(k * 1.25) * long * 0.62), -k * long * 0.72, -0.34 * k * k * long]), (k) => wide * Math.sin(Math.PI * (0.22 + 0.76 * k)), (k) => 0.15 * Math.sin(Math.PI * (0.2 + 0.78 * k)), low ? 7 : 11, (k) => ({ c: k > 0.85 ? CREAM : SHARK, k: VINYL, b, m: 0.6 }), [side, 0.5, 0.25]);
/** Eyes: a ball in the head, pupils, a lid that is half a ball, and brows. All around the middle of the eye. */
export function eyes(f: Forge, low: boolean, at: readonly V3[], r: number, head: number, pupil: number, shut: number, brow: number, paint: Style): void {
  const m = low ? 14 : 20; for (const i of [0, 1]) {
    const [x, y, z] = at[i], s = i ? -1 : 1; f.place().egg([x, y, z], [r, r * 1.12, r], { c: "#fffef8", k: EYE, b: head }, low ? 14 : 24, low ? 10 : 15);
    const cap = (to: number, q: number, rows: number, st: Style, up = 1) => f.net(Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: m }, (_, k): V3 => { const w = 0.001 + (to * j) / rows, a = (k / m) * T; return [Math.sin(a) * Math.sin(w) * q, Math.cos(a) * Math.sin(w) * q * up, Math.cos(w) * q]; })), st, true, false);
    cap(0.62, r + 0.02, 3, { c: "#17a6d6", k: EYE, b: pupil + i }, 1.12); cap(0.42, r + 0.03, 3, { c: "#101a33", k: EYE, b: pupil + i }, 1.12); f.egg([r * 0.24, r * 0.38, r - 0.004], [r * 0.16, r * 0.18, 0.035], { c: "#ffffff", k: EYE, b: pupil + i }, 7, 5);
    f.net(Array.from({ length: 6 }, (_, j) => Array.from({ length: m }, (_, k): V3 => { const q = (j / 5) * Math.PI * 0.497, a = (k / m) * T, w = r + 0.045; return [Math.sin(a) * Math.cos(q) * w, Math.sin(q) * w * 1.1, Math.cos(a) * Math.cos(q) * w]; })), { ...paint, b: shut + i }, true);
    skin(f, [[-0.3, -0.02, 0], [-0.14, 0.06, 0.05], [0.06, 0.08, 0.06], [0.3, 0, 0]].map(([p, q, w]): V3 => [p * s, q, w]), (k) => 0.075 - 0.02 * k, (k) => 0.07 - 0.02 * k, low ? 6 : 8, { c: DARK, k: RUBBER, b: brow + i });
  }
}
export function buildSplash(low: boolean): BufferGeometry {
  const f = new Forge(0, low), cols = low ? 4 : 7, rows = low ? 12 : 20, duck: Style = { c: DUCK, k: VINYL, m: 0.35 };
  // Belly: eight gores that bulge between their welds, a pale patch in front, and a big anchor on it.
  const gores = 8, bulge = (c: number) => 1 + 0.018 * Math.sin(c * Math.PI); for (let i = 0; i < gores; i++) f.net(Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, c): V3 => skinAt(((i + c / cols) / gores) * T, (j / rows - 0.5) * 3.1, bulge(c / cols)))), duck);
  const pn = low ? 14 : 24, pm = low ? 4 : 7; f.net(Array.from({ length: pm + 1 }, (_, j) => Array.from({ length: pn }, (_, i): V3 => { const a = (i / pn) * T, q = 1 - j / pm; return skinAt(Math.sin(a) * q * 0.86, -0.16 + Math.cos(a) * q * 0.72, 1.012 + 0.022 * Math.sqrt(1 - q * q)); })), { c: CREAM, k: VINYL, m: 0.25 }, true, true);
  f.place(); anchor(f, (x, y) => skinAt(x * 0.55, -0.12 + y * 0.52, 1.05), 0.062, { c: DARK, k: RUBBER }, low);
  // Head: cheeks and a tuft of vinyl behind.
  f.egg([0, 0, 0], [HEAD_R, HEAD_R * 0.96, HEAD_R * 0.98], { ...duck, b: HEAD, m: 0.15 }, low ? 16 : 28, low ? 11 : 18); for (const q of [1, -1]) f.egg([q * 0.55, -0.16, 0.5], [0.27, 0.22, 0.2], { c: "#ff9a3d", k: VINYL, b: HEAD, m: 0 }, 10, 7); pipe(f, Array.from({ length: low ? 14 : 24 }, (_, i): V3 => { const a = (i / (low ? 14 : 24)) * T; return [Math.sin(a) * HEAD_R * 0.62, -HEAD_R * 0.72, Math.cos(a) * HEAD_R * 0.62]; }), 0.13, low ? 5 : 8, { c: RED, k: VINYL, b: HEAD, m: 0.4 }, true);
  // Half of the bill belongs to the head, half to the jaw. Between them it is dark.
  bill(f, 1, HEAD, low, spot(...HINGE)); bill(f, -1, JAW, low); f.egg([0, 0.02, 0.32], [0.3, 0.05, 0.4], { c: "#8f1d2c", k: RUBBER, b: JAW }, 10, 5); skin(f, [[0, 0, 0], [0, 0.03, 0.25], [0, 0, 0.5], [0, -0.05, 0.66]], (k) => 0.2 * Math.sin(Math.PI * (0.25 + 0.7 * k)), () => 0.05, 8, { c: "#ff7f9f", k: VINYL, b: TONGUE, m: 0 });
  eyes(f, low, EYES, EYE_R, HEAD, PUPIL, SHUT, BROW, { c: DUCK, k: VINYL, m: 0 }); f.place(); sailor(f, HAT, low); f.place();
  for (const i of [0, 1]) { const s = i ? -1 : 1; flipper(f, WING + i, s, 1.75, 0.62, low); for (const q of [-1, 0, 1]) skin(f, [[0, 0.1, 0], [q * 0.18, 0.13, 0.4], [q * 0.32, 0.08, 0.78]], (k) => 0.16 + 0.08 * Math.sin(k * 3), (k) => 0.11 - 0.05 * k, low ? 6 : 9, { c: BEAK, k: VINYL, b: FOOT + i, m: 0.3 }); }
  // The tail of a shark, and the fin on his back.
  for (const q of [1, -1]) skin(f, [[0, 0, 0.1], [0, q * 0.2, -0.36], [0, q * (q > 0 ? 0.72 : 0.5), -0.74], [0, q * (q > 0 ? 1.2 : 0.8), -0.98]], (k) => 0.36 * Math.sin(Math.PI * (0.24 + 0.74 * k)), (k) => 0.17 * Math.sin(Math.PI * (0.28 + 0.7 * k)), low ? 7 : 11, { c: SHARK, k: VINYL, b: TAIL, m: 0.6 }, [1, 0, 0]);
  skin(f, [[0, -0.2, 0.1], [0, 0.3, 0.02], [0, 0.85, -0.16], [0, 1.35, -0.46], [0, 1.6, -0.74]], (k) => 0.72 * Math.sin(Math.PI * (0.36 + 0.62 * k)), (k) => 0.24 * Math.sin(Math.PI * (0.32 + 0.66 * k)), low ? 8 : 12, { c: SHARK, k: VINYL, b: FIN, m: 0.6 }, [1, 0, 0]);
  // The plug points along +z. Plasters lie on +z too.
  f.place(new Matrix4().makeRotationX(Math.PI / 2)).lathe([[0.25, -0.02], [0.25, 0.05], [0.13, 0.08], [0.12, 0.26], [0.17, 0.28], [0.17, 0.38], [0, 0.4]], low ? 9 : 14, (i) => ({ c: i > 2 ? RED : CREAM, k: i > 2 ? RUBBER : CLEAR, b: PLUG }));
  for (let i = 0; i < 3; i++) for (const q of [0.75, -0.75]) { f.place(spot(0, 0, 0, 0, 1, 0, q)).brick([0, 0, 0.02 + (q > 0 ? 0.03 : 0)], [0.74, 0.24, 0.07], 0.03, { c: "#ffb08a", k: RUBBER, b: TAPE + i }).brick([0, 0, 0.045 + (q > 0 ? 0.03 : 0)], [0.24, 0.2, 0.06], 0.02, { c: "#fff1e0", k: RUBBER, b: TAPE + i }); }
  // His jet along +z, and three balloons of water.
  f.place(); skin(f, Array.from({ length: 22 }, (_, i): V3 => [0, 0, (i / 21) * SPOUT_LONG]), (k) => 0.32 + 0.6 * k + 0.05 * Math.sin(k * 60), (k) => 0.3 + 0.4 * k + 0.05 * Math.sin(k * 60 + 2), low ? 7 : 10, { c: "#4fcdf0", k: JET, b: SPOUT }); for (let i = 0; i < 3; i++) balloon(f, BALLOON + i, [RED, "#2f86ea", "#8be04a"][i], low);
  return f.done();
}
/** A water balloon, about one meter high around its middle. */
export function balloon(f: Forge, b: number, c: string, low: boolean): void { const st: Style = { c, k: CLEAR, b, m: 0.2 }; f.lathe([[0, -0.46], [0.24, -0.42], [0.4, -0.26], [0.46, -0.04], [0.42, 0.16], [0.28, 0.36], [0.12, 0.48], [0.06, 0.52], [0.13, 0.62], [0, 0.6]], low ? 11 : 28, st); }
