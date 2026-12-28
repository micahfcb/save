/** The shapes of the Black Hole, made by code. The body is a ball of radius 1 around its own middle, the front is +z. The mouth has no fixed shape: its points are only an angle and a depth, and the shader puts them on the ball. */
import { type BufferGeometry, Matrix4, Vector3 } from "three";
import { Shape } from "../octopus/shapes.ts";

export const BONE = { body: 0, eyeL: 1, eyeR: 2, browL: 3, browR: 4, armL: 5, armR: 6, handL: 7, handR: 8, footL: 9, footR: 10, ring0: 11, ring1: 12, ring2: 13, tongue: 14, curl: 15, cape: 16 } as const, BONES = 17;
export const STUFF = { skin: 0, eye: 1, lip: 2, bowl: 3, tooth: 4, clay: 5, ring: 6, brass: 7, bib: 8, limb: 9, cape: 10, lens: 11 } as const;
/** Colors of the three belts, from the inside to the outside. */
export const BELTS = ["#ffc22e", "#2ff0d8", "#ff5fb0"];
const turned = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, k = 1) => new Matrix4().makeRotationX(rx).premultiply(new Matrix4().makeRotationY(ry)).premultiply(new Matrix4().makeRotationZ(rz)).scale(new Vector3(k, k, k)).setPosition(x, y, z);
/** A soft pillow in the form of a star. */
function star(s: Shape, m: Matrix4, r: number, thick: number, sides: number): void { s.at(m).sheet(sides, 4, (a, b) => { const t = a * Math.PI * 2, w = (b - 0.5) * Math.PI, k = r * (0.74 + 0.26 * Math.cos(t * 5)) * Math.cos(w); return new Vector3(Math.sin(t) * k, Math.cos(t) * k, Math.sin(w) * thick); }); }

/** k: how many sides round things get, 1.7 near and 1 on weak devices. hero: with a cape and a star, and without cutlery and bib. */
export function bodyShape(k: number, hero = false): BufferGeometry {
  const s = new Shape(), q = (n: number) => Math.round(n * k), B = BONE, S = STUFF;
  s.use(B.body, S.skin, "#120a2a").blob(q(30), q(20), 0, 0, 0, 1, 1, 1);
  // Mouth: x is the angle around it, y the way around the lip, or how deep it is in the throat.
  s.use(B.body, S.lip, "#ff7a3d").at().sheet(q(26), q(6), (a, b) => new Vector3(a, b, 0)); s.use(B.body, S.bowl, "#000000").sheet(q(24), q(6), (a, b) => new Vector3(a, b, 0));
  s.use(B.body, S.tooth, "#fff6e2"); for (const x of [-0.24, 0.24]) s.at().blob(q(7), q(5), x, 0, 0, 0.17, 0.17, 0.07, 0.6);
  s.use(B.tongue, S.clay, "#ff5d86").at().blob(q(10), q(6), 0, 0, 0.5, 0.5, 0.16, 0.62, 0.9);
  for (const b of [B.eyeL, B.eyeR]) s.use(b, S.eye, "#ffffff").at().blob(q(14), q(10), 0, 0, 0, 1, 1, 1);
  for (const b of [B.browL, B.browR]) s.use(b, S.clay, "#ffc53d").at().sheet(q(8), q(6), (a, c) => { const t = a * Math.PI * 2, x = c * 2 - 1, r = 0.092 * Math.sqrt(Math.max(0, 1 - Math.abs(x) ** 4)); return new Vector3(x * 0.34, 0.09 * (1 - x * x) + Math.cos(t) * r, Math.sin(t) * r); }, [1, 1], true);
  // The far side of the disk bends up around him. Its two ends twist
  // toward the viewer. Leave the three food belts below completely clear.
  s.use(B.body, S.lens, "#fff1c2").at().sheet(q(56), 4, (u, v) => {
    const t = u * 2 - 1;
    const arc = Math.min(1, Math.abs(t) / .74);
    const end = Math.max(0, (Math.abs(t) - .74) / .26);
    const turn = arc * (1 + arc - arc * arc);
    const a = 1.30 * turn;
    const r = 1.035 + (0.30 + 0.065 * t) * v;
    const flare = (hero ? .33 : .50) * end * end;
    const x = Math.sign(t) * (Math.sin(a) * r + flare);
    const y = Math.cos(a) * r + 0.095 * x + flare * (0.14 - 0.34 * v) + 0.10 * v * arc ** 5;
    return new Vector3(x, y, -0.22 - 0.1 * v + 0.57 * end * end);
  });
  // A four-point spark races away from the disk on a curved trail.
  s.use(B.curl, S.lens, "#ffd65b").at().sheet(q(22), 2, (u, v) => {
    const x = -1.28 + u * 0.81;
    return new Vector3(x, 0.74 - 0.76 * x * x + 0.115 * v * Math.sin(Math.PI * u), -0.12);
  });
  s.use(B.curl, S.brass, "#ffdf6c").at(turned(-0.47, 0.57, -0.09, 0, 0, -0.31))
    .sheet(16, 4, (u, v) => {
      const a = u * Math.PI * 2, r = (0.22 - 0.16 * Math.abs(Math.sin(a * 2))) * Math.sin(Math.PI * v);
      return new Vector3(0.77 * Math.sin(a) * r, Math.cos(a) * r, 0.07 * Math.cos(Math.PI * v));
    });
  // Arms go along +y from 0 to 1. The gloves have a thumb and three fingers.
  for (const [arm, hand, side] of [[B.armL, B.handL, -1], [B.armR, B.handR, 1]] as const) {
    s.use(arm, S.limb, "#3a2280").at().lathe(q(8), [[0.15, 0], [0.13, 0.3], [0.125, 0.7], [0.15, 1]]);
    s.use(hand, S.clay, "#fffaf0").at().lathe(q(9), [[0.10, -0.06], [0.19, -0.05], [0.2, 0.05], [0.14, 0.08]]).blob(q(9), q(6), 0, 0.26, 0, 0.24, 0.22, 0.17, 0.85); for (const [x, y, lean, long] of [[-0.15, 0.40, 0.2, 0.17], [0.0, 0.45, 0, 0.2], [0.15, 0.40, -0.2, 0.17]]) s.at(turned(x, y, 0, 0.12, 0, lean)).blob(q(6), q(5), 0, long * 0.4, 0, 0.082, long, 0.085); s.at(turned(-side * 0.21, 0.2, 0.03, 0, 0, side * 0.95)).blob(q(6), q(5), 0, 0.1, 0, 0.08, 0.17, 0.085);
  }
  // A golden fork in his left hand and a spoon in the right one.
  if (!hero) {
  s.use(B.handL, S.brass, "#ffcf5a"); const flat = 0.05; s.at(turned(0, 0.24, 0.17)).lathe(q(6), [[0.02, -0.34], [0.06, -0.32], [0.035, -0.1], [0.035, 0.5], [0.05, 0.6]]); s.at(turned(0, 0.24, 0.17)).blob(q(8), q(4), 0, 0.68, 0, 0.18, 0.12, flat, 0.7); for (const x of [-0.13, 0, 0.13]) s.blob(5, q(4), x, 0.9, 0, 0.038, 0.18, flat * 0.8);
  s.use(B.handR, S.brass, "#ffcf5a").at(turned(0, 0.24, 0.17)).lathe(q(6), [[0.02, -0.34], [0.06, -0.32], [0.035, -0.1], [0.035, 0.5], [0.05, 0.6]]); s.blob(q(9), q(5), 0, 0.82, 0, 0.18, 0.24, 0.055);
  }
  // Slippers with a star on them. The legs hang from the body.
  for (const f of [B.footL, B.footR]) { s.use(f, S.limb, "#3a2280").at().lathe(q(8), [[0.15, 0.12], [0.13, 0.35], [0.14, 0.75]]); s.use(f, S.clay, "#ffb52e").at().blob(q(12), q(7), 0, 0.17, 0.13, 0.29, 0.2, 0.42, 0.85); s.use(f, S.clay, "#fff3c8").at().sheet(q(12), 5, (a, b) => { const t = a * Math.PI * 2, w = b * Math.PI * 2; return new Vector3(Math.sin(t) * (0.2 + 0.065 * Math.cos(w)), 0.33 + 0.075 * Math.sin(w), -0.04 + Math.cos(t) * (0.2 + 0.065 * Math.cos(w))); }); s.use(f, S.clay, "#ff5d86"); star(s, turned(0, 0.35, 0.40, -1.0), 0.16, 0.05, q(10)); }
  // The belts: flat rings around his belly. The shader lets the light run in them.
  BELTS.slice(0, hero ? 2 : 3).forEach((c, i) => { const r = 1.24 + i * 0.27, w = 0.105; s.use(B.ring0 + i, S.ring, c).at().sheet(q(44), 6, (a, b) => { const t = a * Math.PI * 2, o = b * Math.PI * 2; return new Vector3(Math.sin(t) * (r + Math.cos(o) * w), Math.sin(o) * 0.052, Math.cos(t) * (r + Math.cos(o) * w)); }, [1, 1], true); });
  if (hero) {
    s.use(B.body, S.brass, "#ffcf3a"); star(s, turned(0, -0.72, 0.74, 0.72), 0.21, 0.05, q(12));
    // The cape lies on the ball and hangs down behind it. uv is its place in meters of the boss, from the middle of its star.
    s.use(B.cape, S.cape, "#f2306e").at().sheet(20, q(8), (a, b) => { const x = (a - 0.5) * 2, y = 0.80 - b * (1.77 + .15 * Math.cos(a * Math.PI * 10)), w = x * (0.50 + 0.66 * Math.sqrt(b)), out = Math.max(1.50 + 0.25 * b, 0), side = y > 0 ? Math.sqrt(Math.max(0.2, out * out - y * y)) : out + 0.09 * Math.cos(x * 15.708) * b; return new Vector3(w * (0.8 + 0.2 * Math.min(1, b * 2)), y - 0.80, -Math.sqrt(Math.max(0.05, side * side - w * w)) + 1.05); }, [1, 1]);
  }
  // The bib of somebody who loves to eat, tied behind him.
  if (!hero) s.use(B.body, S.bib, "#fff8ea").at().sheet(q(16), q(9), (a, b) => { const x = (a - 0.5) * 2, w = 0.62 * Math.sqrt(Math.max(0, 1 - (b * 0.98) ** 3.2)), t = x * w, y = -0.50 - b * 0.44 - 0.06 * Math.abs(x) * b + 0.16 * x * x * (1 - b), z = Math.sqrt(Math.max(0.02, 1 - t * t - y * y)); return new Vector3(t, y, z).multiplyScalar(1.035 + 0.02 * Math.sin(x * 9) * b); }, [1, 1], true);
  return s.geometry();
}
