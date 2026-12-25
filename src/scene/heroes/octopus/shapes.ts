/**
 * The octopus as a hero, made by code with the tools of the boss: one round head of glass with a happy face, a cap, a cape, and one arm that is drawn eight times.
 * Units: SIZE meters each. The gloves hang down to y = 0, he looks along +z. The materials are numbers of STUFF; CLOTH and CAPE are its own.
 */
import { Matrix4, Vector3 } from "three";
import { Shape, STUFF as S } from "../../bosses/octopus/shapes.ts";

export const SIZE = 0.36;
export const BONE = { head: 0, eye: 1, upper: 2, lower: 3, brow: 4, cap: 5, cape: 6, mouth: 7 } as const;
/** Where the head begins, and the middle of the eye above it. */
export const NECK = 1.15, EYE = { y: 1.42, z: 0.62, r: 0.78 };
/** Cloth without a shine, and the cape with its light hem. */
const CLOTH = 12, CAPE = 13, CAP = "#12b886", GREEN = "#0fae7c", CREAM = "#fff3d6", /** The sign of the team. */ GOLD = "#ffc21f", DARK = "#1b1433";
const turned = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => new Matrix4().makeRotationX(rx).premultiply(new Matrix4().makeRotationY(ry)).premultiply(new Matrix4().makeRotationZ(rz)).setPosition(x, y, z);

/** The outline of the head from below: radius, height. */
const HEAD: [number, number][] = [[1.02, -0.12], [0.98, 0.16], [0.92, 0.42], [1.06, 0.80], [1.26, 1.22], [1.32, 1.66], [1.18, 2.10], [0.84, 2.42], [0.42, 2.58], [0.02, 2.62]];
function outline(b: number): [number, number] {
  const n = HEAD.length - 1, i = Math.min(n - 1, Math.max(0, Math.floor(b * n))), f = b * n - i, c = (z: number) => HEAD[Math.max(0, Math.min(n, i + z))];
  const soft = (d: 0 | 1) => { const [p0, p1, p2, p3] = [c(-1)[d], c(0)[d], c(1)[d], c(2)[d]]; return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f); };
  return [Math.max(0.001, soft(0)), soft(1)];
}
/** The cape: `a` from his left to his right, `b` from the neck down. It lies around the neck and stays narrow, or he would look like the biggest of the team from behind. */
const cape = (a: number, b: number, off = 0) => { const t = Math.PI + (a - 0.5) * (2.3 - 0.6 * b), r = 1.02 + 0.26 * b ** 0.8 + 0.08 * Math.cos(a * Math.PI * 6) * b + off; return new Vector3(Math.sin(t) * r * (1 + 0.06 * b), 0.42 - 1.62 * b, Math.cos(t) * r); };
/** A star with a raised middle on a surface that `f` gives for a place [x, y] of the star. */
function star(s: Shape, r: number, f: (x: number, y: number, up: number) => Vector3): void {
  const n = f(0, 0, 1).sub(f(0, 0, 0)).normalize(), mid = s.point(f(0, 0, 0.07), n, 0, 0), ring = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, q = i % 2 ? r * 0.5 : r; return s.point(f(Math.sin(a) * q, Math.cos(a) * q, 0.02), n, 0, 0); });
  // Seen from outside the corners must run counterclockwise, or the shader takes it for a back side.
  const at = (i: number) => new Vector3(s.p[i * 3], s.p[i * 3 + 1], s.p[i * 3 + 2]), m = at(mid), out = new Vector3(s.n[mid * 3], s.n[mid * 3 + 1], s.n[mid * 3 + 2]), turn = at(ring[0]).sub(m).cross(at(ring[1]).sub(m)).dot(out) > 0;
  ring.forEach((p, i) => { const next = ring[(i + 1) % 10]; s.index.push(mid, turn ? p : next, turn ? next : p); });
}

export function bodyShape(low: boolean): Shape {
  const s = new Shape(), k = low ? 1 : 1.5, q = (n: number) => Math.round(n * k), B = BONE;
  s.use(B.head, S.glass, "#ffffff").at().sheet(q(15), low ? 8 : 16, (a, b) => { const [r, y] = outline(b), t = a * Math.PI * 2; return new Vector3(Math.sin(t) * r, y, Math.cos(t) * r * 0.94 - 0.08 * Math.max(0, y - 0.9) ** 1.6); }, [10, 6]);
  s.use(B.head, S.lead, DARK).at(turned(0, EYE.y, EYE.z, Math.PI / 2)).lathe(q(14), [[EYE.r * 1.18, 0.0], [EYE.r * 1.22, 0.14], [EYE.r * 1.06, 0.26]]);
  s.use(B.eye, S.eye, "#ffffff").at().blob(q(12), q(7), 0, 0, 0, EYE.r, EYE.r, EYE.r);
  // Lids: two shells. The edge of each lies level at turn 0.
  const lid = (up: number, r: number) => s.sheet(q(12), q(3), (a, b) => { const t = a * Math.PI * 2, w = b * Math.PI / 2, c = Math.cos(w); return new Vector3(Math.sin(t) * c * r, up * Math.sin(w) * r, Math.cos(t) * c * r); }, [7, 2], up < 0);
  s.use(B.upper, S.glass, "#8f7cff").at(); lid(1, EYE.r * 1.08); s.use(B.lower, S.glass, "#8f7cff").at(); lid(-1, EYE.r * 1.065);
  s.use(B.brow, S.lead, "#2a1650").at().sheet(q(6), 4, (a, b) => { const x = (a - 0.5) * 2, t = b * Math.PI * 2, r = 0.11 * (1 - x * x * 0.55); return new Vector3(x * 0.66, -0.20 * x * x + Math.cos(t) * r, -0.22 * x * x - Math.sin(t) * r * 0.8); });
  // A wide open smile with a tongue, on the front of the neck, and two round cheeks.
  const smile = (wide: number, high: number, out: number, top: number) => (a: number, b: number) => { const x = (a - 0.5) * 2, y = top - 0.10 * (1 - x * x) - high * Math.sqrt(Math.max(0, 1 - x * x)) * b, t = x * wide; return new Vector3(Math.sin(t) * (1.02 + out), y, Math.cos(t) * (0.98 + out)); };
  s.use(B.mouth, CLOTH, "#2a0a2e").at().sheet(low ? 8 : 14, 2, smile(0.74, 0.46, 0.06, 0)); s.use(B.mouth, S.enamel, "#ff6fae").sheet(low ? 6 : 10, 1, (a, b) => smile(0.42, 0.19, 0.10, -0.27)(a, b));
  s.use(B.head, S.enamel, "#ff8fc4"); for (const side of [-1, 1]) s.at(turned(Math.sin(side * 1.0) * 1.0, 0.62, Math.cos(1.0) * 0.96)).blob(6, 4, 0, 0, 0, 0.17, 0.14, 0.15);
  // The cap of a goalie, now with a star.
  s.use(B.cap, S.enamel, CAP).at().lathe(q(12), [[1.08, -0.08], [1.10, 0.10], [0.95, 0.36], [0.60, 0.55], [0.02, 0.62]]);
  s.use(B.cap, S.enamel, "#0a7f62").sheet(q(7), 4, (a, b) => { const t = (a - 0.5) * 2.0, u = b * Math.PI * 2, out = 0.28 + 0.28 * Math.cos(u), r = 1.00 + out * (0.25 + 0.75 * Math.cos(t * 1.25)); return new Vector3(Math.sin(t) * r, 0.05 - out * 0.12 + 0.05 * Math.sin(u), Math.cos(t) * r); }, [1, 1], true);
  s.use(B.cap, S.enamel, GOLD).at(turned(0, 0.27, 1.04, -0.62)); star(s, 0.27, (x, y, up) => new Vector3(x, y, up));
  s.use(B.cape, CAPE, GREEN).at().sheet(low ? 9 : 16, low ? 5 : 10, (a, b) => cape(a, b)); s.use(B.cape, S.enamel, GOLD); star(s, 0.38, (x, y, up) => cape(0.5 - x / 2.35, 0.52 - y / 1.62, up)); s.use(B.cape, S.enamel, CREAM).at().sheet(low ? 9 : 16, 3, (a, b) => { const t = Math.PI + (a - 0.5) * 2.7, u = b * Math.PI * 2, r = 1.03 + 0.09 * Math.cos(u); return new Vector3(Math.sin(t) * r, 0.42 + 0.09 * Math.sin(u), Math.cos(t) * r); });
  return s;
}

/** One arm along +y from 0 to 1, which the shader bends, then the glove with the fingers up and the palm to +z. `aPart.x`: 0 arm, 1 glove. The places on the glove are those of the boss, because the shader paints its seams by them. */
export function armShape(low: boolean): Shape {
  const s = new Shape(), q = (n: number) => Math.round(n * (low ? 1 : 1.25));
  s.use(0, S.tiles, "#ffffff").at().sheet(low ? 4 : 7, low ? 6 : 12, (a, b) => new Vector3(Math.sin(a * Math.PI * 2), b, Math.cos(a * Math.PI * 2)), [6, 18]);
  s.use(1, S.glove, "#ffffff").lathe(low ? 6 : 8, low ? [[0.36, -0.06], [0.36, 0.42]] : [[0.24, -0.08], [0.36, -0.02], [0.33, 0.24], [0.39, 0.34], [0.36, 0.42]], [1, 1], 0.72); s.blob(low ? 6 : 10, low ? 4 : 6, 0, 0.62, 0, 0.50, 0.40, 0.29, 0.75);
  const finger = (x: number, y: number, long: number, r: number, lean: number) => { s.at(turned(x, y, 0.02, 0.10, 0, -lean)).lathe(q(4), low ? [[r, 0], [r, long * 0.8], [0.01, long + r * 0.5]] : [[r * 0.96, 0], [r, long * 0.75], [r * 0.72, long], [0.01, long + r * 0.45]]); };
  if (low) { finger(-0.29, 0.80, 0.40, 0.19, -0.12); finger(0.02, 0.86, 0.45, 0.19, 0); finger(0.32, 0.79, 0.38, 0.18, 0.14); finger(-0.42, 0.44, 0.38, 0.18, -0.95); }
  else { finger(-0.375, 0.80, 0.36, 0.145, -0.16); finger(-0.13, 0.86, 0.46, 0.15, -0.05); finger(0.13, 0.86, 0.45, 0.15, 0.06); finger(0.375, 0.79, 0.34, 0.14, 0.17); finger(-0.42, 0.44, 0.38, 0.155, -0.95); }
  return s;
}
