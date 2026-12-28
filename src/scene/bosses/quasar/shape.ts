/** The shapes of Quasar, made by code: a pierced brass star, sunglasses, a small lighthouse as a hat, and sneakers. Everything of the body is measured from the middle of the star, the front is +z. The boss and the hero share it. */
import { type BufferGeometry, Matrix4, Vector3 } from "three";
import { Shape } from "../octopus/shapes.ts";

export const BONE = { body: 0, eyeL: 1, eyeR: 2, browL: 3, browR: 4, glasses: 5, mouth: 6, hat: 7, lamp: 8, hoop: 9, footL: 10, footR: 11, legL: 12, legR: 13, cape: 14 } as const, BONES = 15;
export const STUFF = { star: 0, eye: 1, lens: 2, frame: 3, mouth: 4, clay: 5, stripe: 6, glass: 7, hoop: 8, sock: 9, cape: 10, gold: 11, bore: 12 } as const;
/** How far a point of the star reaches, how far the dents between them, and where the face is. */
export const STAR = { tip: 1.74, dent: 0.80, front: 0.58 };
export const PIERCE = { center: 1.28, lower: 0.13, radius: 0.133 };
const turned = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => new Matrix4().makeRotationX(rx).premultiply(new Matrix4().makeRotationY(ry)).premultiply(new Matrix4().makeRotationZ(rz)).setPosition(x, y, z);
/** The outline of the star: t is 0 at the top. Fat, with round tips. */
export const outline = (t: number): number => { const c = Math.cos(t * 5); return (STAR.dent + (STAR.tip - STAR.dent) * ((c + 1) / 2) ** 1.15) * (Math.cos(t) < -0.3 ? 1 - 0.13 * ((c + 1) / 2) : 1); };
const half = (t: number, w: number): Vector3 => { const r = outline(t), c = Math.max(0, Math.cos(w)) ** 0.72, s = Math.sin(w), k = r * c, belly = 1 - 0.34 * Math.max(0, k - 0.62) ** 1.1; return new Vector3(Math.sin(t) * k, Math.cos(t) * k, Math.sign(s) * Math.abs(s) ** 0.9 * (s > 0 ? 0.60 : 0.52) * belly); };
const ring = (s: Shape, r: number, thick: number, cols: number, rows: number, flat = 1) => s.sheet(cols, rows, (a, b) => { const t = a * Math.PI * 2, w = b * Math.PI * 2; return new Vector3(Math.sin(t) * (r + thick * Math.cos(w)), Math.sin(w) * thick * flat, Math.cos(t) * (r + thick * Math.cos(w))); }, [1, 1], true);

export type Kind = "boss" | "hero";
/** k: how many sides round things get, 1.7 near and 1 on weak devices. */
export function bodyShape(k: number, kind: Kind = "boss"): BufferGeometry {
  const s = new Shape(), q = (n: number) => Math.max(4, Math.round(n * k)), B = BONE, S = STUFF, F = STAR.front;
  // The number of columns is a multiple of ten so every tip and dent gets its own points.
  const cols = Math.max(30, Math.round(4 * k) * 10); s.use(B.body, S.star, "#ffffff").at().sheet(cols, q(11), (a, b) => half(a * Math.PI * 2, (b - 0.5) * Math.PI));
  // The face shader cuts the holes. These inner brass walls end at both faces of the shell.
  const depth = (x: number, y: number, front: number) => {
    const t = Math.atan2(x, y), r = Math.hypot(x, y);
    return half(t, front * Math.acos(Math.min(1, (r / outline(t)) ** (1 / 0.72)))).z;
  };
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    const r = PIERCE.center - (Math.cos(a) < -0.3 ? PIERCE.lower : 0);
    const x = Math.sin(a) * r, y = Math.cos(a) * r;
    s.use(B.body, S.bore, "#835021").at().sheet(q(12), 2, (u, v) => {
      const t = u * Math.PI * 2;
      const px = x + Math.sin(t) * PIERCE.radius, py = y + Math.cos(t) * PIERCE.radius;
      return new Vector3(px, py, depth(px, py, -1) * (1 - v) + depth(px, py, 1) * v);
    }, [1, 1], true);
  }
  // Eyes: they are behind the glasses, and come out when these slip down.
  for (const b of [B.eyeL, B.eyeR]) s.use(b, S.eye, "#ffffff").at().blob(q(13), q(9), 0, 0, 0, 1, 1, 1);
  for (const b of [B.browL, B.browR]) s.use(b, S.clay, "#b04a12").at().sheet(q(7), q(5), (a, c) => { const t = a * Math.PI * 2, x = c * 2 - 1, w = 0.085 * Math.sqrt(Math.max(0, 1 - Math.abs(x) ** 4)); return new Vector3(x * 0.27, 0.06 * (1 - x * x) + Math.cos(t) * w, Math.sin(t) * w); }, [1, 1], true);
  // Sunglasses: two large round mirrors in brass frames, a bridge, and the arms along his head.
  for (const side of [-1, 1]) { const at = turned(side * 0.40, 0, 0.02, 0, side * 0.16); s.use(B.glasses, S.lens, "#ff4fa0").at(at).sheet(q(18), 4, (a, b) => { const t = a * Math.PI * 2, d = b * 0.375; return new Vector3(Math.sin(t) * d * 1.08, Math.cos(t) * d, 0.10 * (1 - b * b)); }, [1, 1], true); s.use(B.glasses, S.frame, "#d6a268").at(at.clone().multiply(new Matrix4().makeRotationX(Math.PI / 2)).multiply(new Matrix4().makeScale(1.08, 1, 1))); ring(s, 0.385, 0.062, q(20), q(6)); s.at(turned(side * 0.83, 0.05, -0.16, Math.PI / 2, side * 0.10)).lathe(q(5), [[0.045, -0.16], [0.045, 0.22]]); }
  s.use(B.glasses, S.frame, "#d6a268").at(turned(0, 0.06, 0.07, 0, 0, Math.PI / 2)).lathe(q(6), [[0.05, -0.09], [0.04, 0], [0.05, 0.09]]);
  // The mouth is a disc that the pose bends to a grin. The shader draws teeth with a gap and the tongue.
  s.use(B.mouth, S.mouth, "#6a1030").at().sheet(q(18), 5, (a, b) => { const t = a * Math.PI * 2; return new Vector3(Math.sin(t) * b, Math.cos(t) * b, 0.05 * (1 - b * b)); }, [1, 1], true);
  // The hat: a lighthouse on a dark enamel footing, striped, with a gallery, a room of glass and a dome.
  s.use(B.hat, S.clay, "#264f71").at().lathe(q(16), [[0.52, -0.16], [0.60, -0.06], [0.56, 0.05], [0.42, 0.10], [0.30, 0.10]]);
  s.use(B.hat, S.stripe, "#fff0d6").at().lathe(q(16), [[0.42, 0.06], [0.375, 0.30], [0.335, 0.55], [0.305, 0.80]]).lathe(q(16), [[0.30, 0.76], [0.42, 0.80], [0.43, 0.87], [0.28, 0.88]]);
  s.use(B.hat, S.glass, "#fff0b0").at().lathe(q(13), [[0.235, 0.87], [0.245, 1.02], [0.235, 1.18]]);
  s.use(B.hat, S.clay, "#ac3a4e").at().lathe(q(14), [[0.33, 1.15], [0.32, 1.21], [0.24, 1.33], [0.10, 1.41], [0.02, 1.43]]).blob(q(7), q(5), 0, 1.47, 0, 0.075, 0.075, 0.075);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; s.use(B.hat, S.gold, "#f5bb48").at(turned(Math.sin(a) * 0.40, 0.86, Math.cos(a) * 0.40)).lathe(4, [[0.018, 0], [0.018, 0.17]]); } s.at(turned(0, 1.03, 0)); ring(s, 0.40, 0.02, q(16), 4);
  // The lamp in it: a drum with two mirrors that look to both sides.
  s.use(B.lamp, S.gold, "#f5bb48").at(turned(0, 0, 0, Math.PI / 2)).lathe(q(9), [[0.09, -0.21], [0.16, -0.20], [0.10, -0.05], [0.10, 0.05], [0.16, 0.20], [0.09, 0.21]]);
  // Short legs in striped socks, and white sneakers with a ruby sole and a star.
  for (const [leg, foot, side] of [[B.legL, B.footL, -1], [B.legR, B.footR, 1]] as const) {
    s.use(leg, S.sock, "#fff8ee").at().lathe(q(9), [[0.17, 0], [0.15, 0.35], [0.16, 0.7], [0.19, 1]]);
    s.use(foot, S.clay, "#bf5076").at().blob(q(12), 5, 0, 0.06, 0.13, 0.30, 0.08, 0.45, 0.8); s.use(foot, S.clay, "#fffaf2").at().blob(q(12), q(7), 0, 0.21, 0.11, 0.27, 0.19, 0.40, 0.85).blob(q(8), q(5), 0, 0.33, -0.05, 0.20, 0.15, 0.20);
    s.use(foot, S.clay, "#336477").at(turned(0, 0.24, 0.40, 0.2)).blob(q(8), q(4), 0, 0, 0, 0.20, 0.10, 0.12, 0.8); for (const z of [0.12, 0.22]) s.at(turned(0, 0.40 - z * 0.42, z + 0.06, 0.35, 0, Math.PI / 2)).lathe(4, [[0.026, -0.13], [0.026, 0.13]]); s.use(foot, S.gold, "#ffc93c").at(turned(side * 0.27, 0.22, 0.04, 0, side * Math.PI / 2)).sheet(10, 1, (a, b) => { const t = a * Math.PI * 2, d = b * (0.085 + 0.035 * Math.cos(t * 5)); return new Vector3(Math.sin(t) * d, Math.cos(t) * d, 0.02); }, [1, 1], true);
  }
  if (kind === "hero") {
    // The cape hangs from his back, and he wears the star of the team on his belly. uv: x across, y down.
    s.use(B.body, S.gold, "#fff2c0").at(turned(0, -0.80, F - 0.10, 0.45)).sheet(20, 3, (a, b) => { const t = a * Math.PI * 2, d = b * (0.17 + 0.07 * Math.cos(t * 5)); return new Vector3(Math.sin(t) * d, Math.cos(t) * d, 0.07 * (1 - b * b)); }, [1, 1], true);
    s.use(B.cape, S.cape, "#40508e").at().sheet(q(10), q(8), (a, b) => { const x = (a - 0.5) * 2, w = x * (0.62 + 0.72 * Math.sqrt(b)), fold = 0.10 * Math.sin(x * 9.5) * b; return new Vector3(w, -b * 1.95, -0.10 - 0.24 * Math.sqrt(Math.max(0, 1 - x * x * 0.8)) - 0.30 * b + fold); }, [1, 1]);
    return s.geometry();
  }
  // His hoop of light.
  s.use(B.hoop, S.hoop, "#ffffff").at(); ring(s, 1.22, 0.07, q(36), 6);
  return s.geometry();
}
