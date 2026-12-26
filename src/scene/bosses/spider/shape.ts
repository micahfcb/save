/**
 * The spider as one mesh. Boss and hero share it. `aKind.x` is what a surface is made of, `aKind.y` which part it belongs to:
 * 0 to 19 a stiff part (BONE), 20 to 27 the tube of a leg, 40 to 47 its boot, 50 to 57 its knee, 30 to 33 a spring. Tubes and springs lie along their own line: y is the way along it, 0 to 1.
 */
import { Matrix4, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Sewing, dye, type P2, type Style } from "../../worlds/felt/shape.ts";

export const SHELL = 0, RUBBER = 1, STEEL = 2, EYE = 3, GLOW = 4, PAINT = 5, HEAD = 6, CLOTH = 7;
export const BONE = { body: 0, head: 1, key: 2, eyeL: 3, eyeR: 4, antenna: 5, thread: 6, lid: 7, cape: 11, stalkL: 12, stalkR: 13, mask: 14 } as const, BONES = 15;
export const LEGS = 8, SPRINGS = 4;
/** Middle of his body over the ground, half sizes of the body and of the head, and where the head sits on the body. */
export const HIGH = 1.18, BODY: V3 = [1.16, 0.92, 1.22], HEAD_R = 0.84, NECK: V3 = [0, 0.10, 1.16], EYES = { x: 0.43, y: 0.62, z: 0.36, r: 0.47 };
const INK = dye("#22232f"), DEEP = dye("#191a24"), BLUE = dye("#3f7fe6"), LIME = dye("#a8f25a"), MILK = dye("#f6f1e4"), GRAY = dye("#c9ced8"), TOOTH = dye("#fffaf0");

const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => new Matrix4().makeRotationY(ry).multiply(new Matrix4().makeRotationX(rx)).multiply(new Matrix4().makeRotationZ(rz)).setPosition(x, y, z);
/** Where the four lids are on his belly, seen from the middle of the body. */
export const PORTS: V3[] = [[0.44, -0.80, 0.36], [-0.44, -0.80, 0.36], [0.44, -0.80, -0.42], [-0.44, -0.80, -0.42]];
/** Angle of each leg from his front, and how far out its foot stands. Even ones left, odd ones right. */
export const ROUND = [0.52, 1.12, 1.78, 2.46].flatMap((a) => [a, -a]);
export const FEET: V3[] = ROUND.map((a, i) => { const r = [2.08, 2.2, 2.2, 2.15][i >> 1]; return [Math.sin(a) * r, 0, Math.cos(a) * r * 0.98 - 0.12]; });
export const HIPS: V3[] = ROUND.map((a) => [Math.sin(a) * 0.86, -0.18, Math.cos(a) * 0.80 + 0.18]);

/** `small`: the hero on a weak tablet, where he is as large as a thumbnail. What lies below him is left out there. */
export function buildSpider(fine: boolean, hero = false, small = false): BufferGeometry {
  const on = new Sewing(), n = (a: number) => Math.max(small ? 4 : 5, Math.round(a * (fine ? 1 : small ? 0.42 : 0.62))), of = (is: number, color: readonly number[], part: number): Style => ({ is, dye: color, extra: part });
  const egg = (c: V3, r: V3, style: Style | ((u: number, v: number) => Style), nu: number, nv: number) => { const st = (u: number, v: number) => (typeof style === "function" ? style(u, v) : style); on.surface(n(nu), n(nv), (u, v) => { const a = u * Math.PI * 2, h = (v - 0.5) * Math.PI, k = Math.cos(h); return { p: [c[0] + Math.sin(a) * k * r[0], c[1] + Math.sin(h) * r[1], c[2] + Math.cos(a) * k * r[2]], m: [u, v], style: st(u, v) }; }, st(0, 0), c); };
  const B = BONE, ring = (r: number, thick: number, high: number): P2[] => [[r - thick, high - thick * 0.6], [r, high - thick * 0.5], [r + thick * 0.4, high], [r, high + thick * 0.5], [r - thick, high + thick * 0.6]];
  // The body: a fat drop with two blue stripes, a seam around it where the two halves of the toy meet, and the plate of the key.
  on.place(at(), false); egg([0, 0, 0], BODY, of(SHELL, INK, B.body), 34, 22);
  on.surface(n(34), 5, (u, v) => { const a = u * Math.PI * 2, b = (v - 0.5) * Math.PI, k = 1 + 0.045 * Math.cos(b); return { p: [Math.sin(a) * BODY[0] * k, Math.sin(b) * 0.07 - 0.10, Math.cos(a) * BODY[2] * k], m: [0, 0] }; }, of(RUBBER, DEEP, B.body));
  for (const z of [-0.50, -0.88]) on.surface(n(20), 5, (u, v) => { const a = (u - 0.5) * 2.7, q = z + (v - 0.5) * 0.20, k = Math.sqrt(Math.max(0, 1 - (q / BODY[2]) ** 2)), up = 1.012 + 0.012 * Math.sin(v * Math.PI); return { p: [Math.sin(a) * BODY[0] * k * up, Math.cos(a) * BODY[1] * k * up, q * up], m: [0, 0] }; }, of(PAINT, BLUE, B.body));
  on.place(at(0, BODY[1] - 0.05, -0.12), false).lathe([[0, 0.09], [0.30, 0.09], [0.36, 0.05], [0.38, 0]], n(18), of(STEEL, GRAY, B.body));
  // The four lids on the belly, each with a rim.
  if (!small) PORTS.forEach((p, i) => { const tilt = at(p[0], p[1], p[2], p[2] * 0.42, 0, p[0] * 0.42 + Math.PI); on.place(tilt, false).lathe(ring(0.30, 0.10, 0.03), n(16), of(PAINT, BLUE, B.body)).lathe([[0.24, 0.02], [0, 0.015]], n(12), of(RUBBER, DEEP, B.body)); on.place(at(), false).lathe([[0.27, 0], [0.27, 0.05], [0.20, 0.10], [0, 0.12]], n(16), of(GLOW, LIME, B.lid + i)).lathe([[0.09, 0.115], [0.09, 0.17], [0, 0.18]], n(8), of(PAINT, BLUE, B.lid + i)); });
  // The key: a ring for each thumb.
  on.place(at(), false).lathe([[0.10, 0], [0.10, 0.42], [0.15, 0.46], [0.15, 0.56], [0, 0.58]], n(12), of(STEEL, GRAY, B.key)); for (const s of [-1, 1]) on.surface(n(22), n(9), (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI * 2, r = 0.30 + Math.cos(b) * 0.095, x = Math.cos(a) * r * 1.12; return { p: [s * 0.40 + x, 0.76 + Math.sin(a) * r, Math.sin(b) * 0.085], m: [0, 0] }; }, of(STEEL, GRAY, B.key), [0, 0, 0], true);
  // The head, with its shining mouth (plastic.ts), two teeth, four small eyes that only glow, and the antenna.
  on.place(at(), false); egg([0, 0, 0], [HEAD_R, HEAD_R * 0.90, HEAD_R * 0.92], of(HEAD, INK, B.head), 30, 20); for (const s of [-1, 1]) { egg([s * 0.70, 0.22, 0.38], [0.105, 0.105, 0.07], of(GLOW, LIME, B.head), 9, 6); egg([s * 0.80, -0.02, 0.24], [0.075, 0.075, 0.05], of(GLOW, LIME, B.head), 8, 5); }
  for (const s of [-1, 1]) { on.place(at(s * 0.235, -0.46, 0.62, 0.34, 0, s * 0.10), false).lathe([[0, -0.26], [0.045, -0.23], [0.085, -0.10], [0.10, 0.04], [0.06, 0.12]], n(11), of(PAINT, TOOTH, B.head)); }
  on.place(at(), false).tube(Array.from({ length: n(9) }, (_, i): V3 => { const k = i / (n(9) - 1); return [0, k * 0.86, -k * k * 0.26]; }), 0.032, 6, of(STEEL, GRAY, B.antenna)); egg([0, 0.93, -0.29], [0.13, 0.13, 0.13], of(GLOW, LIME, B.antenna), 12, 8);
  for (const [stalk, eye] of [[B.stalkL, B.eyeL], [B.stalkR, B.eyeR]]) { egg([0, 0, 0], [1, 1, 1], of(EYE, MILK, eye), 24, 18); on.lathe([[0.40, -0.06], [0.44, 0.05], [0.36, 0.12]], n(16), of(RUBBER, DEEP, stalk)); // What an eye jumps out on.
    helix(on, 4.2, 0.17, 0.035, fine ? 9 : small ? 4 : 6, fine ? 5 : small ? 3 : 4, of(STEEL, GRAY, stalk)); }
  if (!hero) on.tube([[0, 0, 0], [0, 0.5, 0], [0, 1, 0]], 0.03, 5, of(PAINT, MILK, B.thread));
  for (let i = 0; i < LEGS; i++) {
    const line = [0, 0.12, 0.3, 0.44, 0.5, 0.56, 0.72, 0.9, 1], thick = [0.20, 0.19, 0.155, 0.14, 0.14, 0.14, 0.13, 0.12, 0.12]; on.place(at(), false).lathe(line.map((y, k): P2 => [thick[k], y]), n(11), (k) => of(k === 1 || k === 6 ? PAINT : SHELL, k === 1 || k === 6 ? BLUE : INK, 20 + i));
    egg([0, 0, 0], [0.205, 0.205, 0.205], of(STEEL, GRAY, 50 + i), 12, 8);
    // A boot: a round toe outward, a cuff, and a lime sole.
    egg([0, 0.20, 0.16], [0.29, 0.235, 0.42], (_u, v) => of(v < 0.30 ? PAINT : RUBBER, v < 0.30 ? LIME : BLUE, 40 + i), 18, 11); on.lathe([[0.17, 0.26], [0.21, 0.34], [0.215, 0.46], [0.17, 0.52], [0.12, 0.50]], n(12), of(RUBBER, BLUE, 40 + i));
  }
  if (!hero) for (let i = 0; i < SPRINGS; i++) { helix(on, 7, 0.17, 0.042, fine ? 11 : 7, fine ? 6 : 4, of(STEEL, GRAY, 30 + i)); on.lathe([[0, 0.985], [0.10, 0.99], [0.19, 1.08], [0.19, 1.16], [0.10, 1.26], [0, 1.28]], n(12), of(GLOW, LIME, 30 + i)); }
  if (hero) {
    // The cape of the team, from his neck over the body, and the star on it.
    const teal = dye("#12a59b"), gold = dye("#ffc531"); on.surface(n(16), n(12), (u, v) => { const x = (u - 0.5) * 2, w = 0.62 + 0.95 * v; return { p: [x * w, 0.10 * (1 - x * x) * (1 + v) - 0.16 * Math.cos(x * 4.5) * v * 0.5, -v * 2.3], m: [u, v] }; }, of(CLOTH, teal, B.cape), [0, -4, -1]);
    on.surface(n(20), 1, (u, v) => { const a = u * Math.PI * 2, r = v * 0.46 * (0.74 + 0.26 * Math.cos(a * 5)); return { p: [Math.sin(a) * r, 0.20, -1.35 + Math.cos(a) * r], m: [0.5, 0.6] }; }, of(CLOTH, gold, B.cape), [0, -4, -1.35]);
    on.surface(n(26), 3, (u, v) => { const a = (u - 0.5) * 6.2, y = 0.18 + (v - 0.5) * 0.34, k = Math.sqrt(Math.max(0, 1 - (y / (HEAD_R * 0.9)) ** 2)) * 1.03; return { p: [Math.sin(a) * HEAD_R * k, y, Math.cos(a) * HEAD_R * 0.92 * k], m: [0, 0] }; }, of(CLOTH, dye("#4b2a78"), B.mask));
  }
  return on.done();
}
/** A coil around y from 0 to 1. The shader bends and stretches it. */
function helix(on: Sewing, turns: number, r: number, thick: number, steps: number, sides: number, style: Style): void {
  const all = Math.round(turns * steps); on.surface(all, sides, (u, v) => { const a = u * turns * Math.PI * 2, b = v * Math.PI * 2, q = r * (0.55 + 0.45 * Math.min(1, Math.min(u, 1 - u) * 9)) + Math.cos(b) * thick; return { p: [Math.cos(a) * q, u + Math.sin(b) * thick * 0.7, Math.sin(a) * q], m: [0, 0] }; }, style, [0, 0, 0], true);
}
