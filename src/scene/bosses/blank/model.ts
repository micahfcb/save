/**
 * The figure of Mister Blank, for the boss, the hero and the portraits. Meters. He stands on y 0 and looks toward +z, his left is +x.
 * A tall gentleman of white paper with thick black lines: a cloud of curls, a moustache, a long coat with tails, wide trousers, and shoes that curl up at the tip. Each of these four parts wears one shape as a sample:
 * heart on the coat (zone 1), star on the curls and the moustache (2), drop on the trousers (3), leaf on the shoes (4). The colour rises in a zone by `uFill`.
 */
import { CapsuleGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3, Vector2, Vector3, type BufferGeometry } from "three";
import { ALWAYS, BLACK, drawn, WHITE, type Drawn } from "../../worlds/coloringbook/ink.ts";
import { emblem, PAINT, sample } from "../../worlds/coloringbook/shapes.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, face: 7, cross: 8, smile: 9, eyes: 10, sponge: 11, bottle: 12, dizzy: 13 } as const;
/** Where each joint sits. `cross`, `smile` and `dizzy` are three faces, and only one of them shows. */
export const JOINT = [[0, 1.0, 0], [0, 2.02, 0], [0.5, 1.86, 0], [-0.5, 1.86, 0], [0.24, 0.98, 0], [-0.24, 0.98, 0], [0, 1.9, -0.36], [0, 2.4, 0.4], [0, 2.4, 0.4], [0, 2.4, 0.4], [0, 2.52, 0.42], [-0.98, 1.0, 0.3], [0.98, 1.0, 0.3], [0, 2.4, 0.4]] as const;
/** On whom each joint hangs: 0 the body, 1 the head, and the things in the hands on their arms. */
export const HANGS = [-1, 0, 0, 0, -1, -1, 0, 1, 1, 1, 1, 3, 2, 1] as const;
export const TALL = 3.1;
/** Lowest and highest point of the colour in each zone. */
export const FROM = [[0.2, 2.1], [2.2, 3.4], [0.28, 1.12], [0, 0.55]] as const;
const HAIR = "#ffc71c", COAT = "#ff3d52", TROUSERS = "#2f8dff", SHOES = "#35c24f";

type N3 = [number, number, number];
const way = (points: N3[], r: number, n = 10, round = 6) => new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), n, r, round);
/** `hero`: with a cape and a gold star, and he smiles. */
export function draw(fine: boolean, hero = false): BufferGeometry {
  const a = fine ? 22 : 11, ball = (n = a) => new SphereGeometry(1, n, Math.round(n * 0.65)), lathe = (p: [number, number][]) => new LatheGeometry(p.map(([r, y]) => new Vector2(r, y)), a), p: Drawn[] = [], add = (bone: number, zone: number, color: string, shape: BufferGeometry, at: N3 = [0, 0, 0], more: Partial<Drawn> = {}) => p.push({ shape, at, bone, zone, color, ...more });
  // Coat: narrow shoulders, a round belly, and it swings out below.
  add(J.body, 1, COAT, lathe([[0.02, 1.1], [0.3, 1.04], [0.68, 0.98], [0.72, 1.03], [0.6, 1.16], [0.59, 1.3], [0.6, 1.42], [0.55, 1.58], [0.47, 1.82], [0.4, 1.98], [0.24, 2.09], [0.02, 2.1]]));
  for (const s of [1, -1]) add(J.body, 1, COAT, way([[s * 0.17, 1.14, -0.42], [s * 0.21, 0.9, -0.62], [s * 0.25, 0.66, -0.68], [s * 0.3, 0.5, -0.84]], 0.19, 8, fine ? 8 : 5));
  // A ruffled collar and two buttons.
  for (let i = 0; i < 9; i++) { const t = (i / 9) * Math.PI * 2; add(J.body, WHITE, "#fff", ball(fine ? 9 : 6), [Math.sin(t) * 0.27, 2.06, Math.cos(t) * 0.26], { size: [0.13, 0.11, 0.13], line: 0.7 }); }
  for (const y of [1.13, 1.8]) add(J.body, BLACK, "", ball(8), [0, y, y > 1.5 ? 0.47 : 0.62], { size: [0.05, 0.05, 0.03] });
  // Trousers like two balloons, and the shoes.
  for (const s of [1, -1]) {
    const leg = s > 0 ? J.legL : J.legR; add(leg, 3, TROUSERS, ball(), [s * 0.29, 0.7, 0.02], { size: [0.36, 0.4, 0.37] }); add(leg, WHITE, "#fff", new CylinderGeometry(0.1, 0.1, 0.3, 8), [s * 0.27, 0.3, 0.02], { line: 0.8 });
    add(leg, 4, SHOES, ball(), [s * 0.29, 0.16, 0.12], { size: [0.2, 0.16, 0.34] }); add(leg, 4, SHOES, way([[s * 0.29, 0.14, 0.3], [s * 0.31, 0.12, 0.56], [s * 0.32, 0.26, 0.74], [s * 0.32, 0.4, 0.66], [s * 0.32, 0.36, 0.56]], 0.085, 10, fine ? 8 : 5));
    p.push(sample(4, [s * 0.29, 0.34, 0.16], 0.3, { bone: leg, turn: [-1.1, 0, 0], line: 0.7 }, fine));
  }
  p.push(sample(3, [0.29, 0.7, 0.4], 0.44, { bone: J.legL, line: 0.7 }, fine), sample(3, [-0.29, 0.7, 0.4], 0.44, { bone: J.legR, line: 0.7 }, fine), sample(1, [0, 1.46, 0.6], 0.56, { bone: J.body, turn: [-0.1, 0, 0], line: 0.8 }, fine));
  // Arms with wide sleeves, and white gloves.
  for (const s of [1, -1]) {
    const arm = s > 0 ? J.armL : J.armR; add(arm, 1, COAT, way([[s * 0.46, 1.86, 0], [s * 0.7, 1.66, 0.04], [s * 0.86, 1.36, 0.14]], 0.13, 8, fine ? 9 : 6)); add(arm, 1, COAT, new CylinderGeometry(0.2, 0.15, 0.22, a), [s * 0.89, 1.28, 0.16], { turn: [-0.3, 0, s * 0.35], line: 0.8 });
    add(arm, WHITE, "#fff", ball(fine ? 14 : 8), [s * 0.95, 1.06, 0.22], { size: [0.17, 0.19, 0.16] }); for (const k of [-1, 0, 1]) add(arm, WHITE, "#fff", new CapsuleGeometry(0.058, 0.13, 2, 6), [s * 0.96 + k * 0.09, 0.87, 0.25], { turn: [0, 0, k * 0.2], line: 0.7 }); add(arm, WHITE, "#fff", new CapsuleGeometry(0.055, 0.1, 2, 6), [s * 0.8, 1.04, 0.32], { turn: [0.5, 0, s * 0.9], line: 0.7 });
  }
  // Head: long, with a big nose, cheeks, and a cloud of curls.
  add(J.head, WHITE, "#fff", ball(), [0, 2.45, 0.02], { size: [0.4, 0.46, 0.38] });
  const curls: [number, number, number, number][] = [[0, 3.08, 0, 0.32], [0.28, 2.98, 0.06, 0.26], [-0.28, 2.98, 0.06, 0.26], [0.13, 3.0, 0.24, 0.23], [-0.14, 3.01, 0.24, 0.23], [0.46, 2.76, -0.02, 0.23], [-0.46, 2.76, -0.02, 0.23], [0.5, 2.5, -0.08, 0.2], [-0.5, 2.5, -0.08, 0.2], [0, 2.9, -0.28, 0.32], [0.26, 2.62, -0.32, 0.26], [-0.26, 2.62, -0.32, 0.26], [0, 2.4, -0.36, 0.24]];
  for (const [x, y, z, r] of curls) add(J.head, 2, HAIR, ball(fine ? 13 : 7), [x, y, z], { size: r });
  p.push(sample(2, [0, 3.04, 0.47], 0.52, { bone: J.head, line: 0.8 }, fine));
  add(J.head, WHITE, "#fff", ball(fine ? 14 : 8), [0, 2.4, 0.46], { size: [0.1, 0.11, 0.14], line: 0.8 });
  // The moustache of a gentleman, with its tips curled up.
  for (const s of [1, -1]) add(J.head, 2, HAIR, way([[s * 0.02, 2.3, 0.42], [s * 0.14, 2.27, 0.43], [s * 0.28, 2.26, 0.38], [s * 0.38, 2.33, 0.33], [s * 0.37, 2.41, 0.33]], 0.05, 9, fine ? 7 : 5), [0, 0, 0], { line: 0.75 });
  // Eyes with heavy lids. The pupils move.
  for (const s of [1, -1]) { add(J.head, WHITE, "#fff", ball(fine ? 14 : 8), [s * 0.16, 2.56, 0.33], { size: [0.13, 0.17, 0.08], line: 0.75 }); add(J.eyes, BLACK, "", ball(8), [s * 0.155, 2.55, 0.405], { size: [0.055, 0.085, 0.025] }); add(J.eyes, WHITE, "#fff", ball(6), [s * 0.155 + 0.02, 2.585, 0.428], { size: 0.02, line: 0 }); }
  const mouth = (bone: number, points: N3[], r = 0.03) => add(bone, BLACK, "", way(points, r, 8, 5));
  // Cross: brows down, the mouth a pout.
  if (!hero) for (const s of [1, -1]) add(J.cross, BLACK, "", new CapsuleGeometry(0.035, 0.2, 2, 5), [s * 0.17, 2.75, 0.39], { turn: [0, 0, Math.PI / 2 + s * 0.42] }); if (!hero) mouth(J.cross, [[-0.13, 2.1, 0.34], [-0.06, 2.15, 0.37], [0.06, 2.15, 0.37], [0.13, 2.1, 0.34]]);
  // Happy: brows up, a wide open mouth with a tongue, and red cheeks.
  for (const s of [1, -1]) { add(J.smile, BLACK, "", way([[s * 0.07, 2.76, 0.39], [s * 0.17, 2.82, 0.38], [s * 0.27, 2.77, 0.35]], 0.03, 6, 5)); add(J.smile, ALWAYS, "#ff8fa3", ball(8), [s * 0.29, 2.36, 0.29], { size: [0.075, 0.05, 0.03], line: 0 }); }
  add(J.smile, BLACK, "", ball(fine ? 16 : 9), [0, 2.14, 0.325], { size: [0.15, 0.1, 0.06] }); add(J.smile, ALWAYS, "#ff5a78", ball(8), [0, 2.1, 0.36], { size: [0.08, 0.045, 0.035], line: 0 });
  // Dizzy: rings for eyes, and a wavy mouth.
  for (const s of [1, -1]) { add(J.dizzy, WHITE, "#fff", ball(10), [s * 0.16, 2.56, 0.36], { size: [0.135, 0.175, 0.08], line: 0 }); add(J.dizzy, BLACK, "", way(Array.from({ length: 12 }, (_, i): N3 => [s * 0.16 + Math.cos(i * 0.95) * (0.015 + i * 0.009), 2.56 + Math.sin(i * 0.95) * (0.015 + i * 0.011), 0.445 - i * 0.002]), 0.014, fine ? 30 : 18, 4)); }
  mouth(J.dizzy, [[-0.15, 2.12, 0.33], [-0.08, 2.16, 0.365], [0, 2.1, 0.375], [0.08, 2.16, 0.365], [0.15, 2.11, 0.33]]); add(J.dizzy, ALWAYS, "#ff5a78", ball(8), [0.07, 2.05, 0.365], { size: [0.055, 0.08, 0.03], line: 0.6 });
  if (hero) {
    // The cape: a wide cloth with folds, and the star.
    const cloth = new CylinderGeometry(0.42, 0.95, 1.35, a, 3, true, Math.PI * 0.66, Math.PI * 0.68), at = cloth.getAttribute("position"); for (let i = 0; i < at.count; i++) { const k = (0.675 - at.getY(i)) / 1.35, t = Math.atan2(at.getX(i), at.getZ(i)); const f = 1 + 0.07 * k * Math.sin(t * 13); at.setX(i, at.getX(i) * f); at.setZ(i, at.getZ(i) * f * 0.8); } cloth.computeVertexNormals();
    const back = cloth.clone(); { const ix = back.index!; for (let i = 0; i < ix.count; i += 3) { const q = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, q); } back.computeVertexNormals(); }
    add(J.cape, ALWAYS, "#8b3dff", cloth, [0, 1.38, -0.05]); add(J.cape, ALWAYS, "#6a22d8", back, [0, 1.38, -0.05], { line: 0 }); p.push({ shape: emblem(2, 0.1, fine), at: [0, 1.38, -0.74], turn: [0.3, Math.PI, 0], size: 0.62, color: "#ffd21f", zone: ALWAYS, bone: J.cape, line: 0.8 });
  } else {
    // A sponge in his right hand, and the bottle of white-out in the left one.
    add(J.sponge, ALWAYS, "#ffb35c", new CapsuleGeometry(0.17, 0.2, 2, fine ? 10 : 6), [-0.96, 0.92, 0.36], { turn: [0, 0, Math.PI / 2], size: [1, 1, 0.8] }); for (const [x, y] of [[-1.08, 0.97], [-0.92, 0.88], [-0.82, 0.98]]) add(J.sponge, ALWAYS, "#e08a30", ball(6), [x, y, 0.49], { size: [0.035, 0.035, 0.015], line: 0 });
    add(J.bottle, WHITE, "#fff", new CylinderGeometry(0.17, 0.19, 0.42, a), [0.97, 0.98, 0.42]); add(J.bottle, ALWAYS, "#ff3b4e", new CylinderGeometry(0.1, 0.12, 0.2, a), [0.97, 1.28, 0.42], { line: 0.8 }); add(J.bottle, ALWAYS, "#ff3b4e", new TorusGeometry(0.09, 0.025, 4, 12), [0.97, 0.98, 0.61], { line: 0 });
  }
  void PAINT; return drawn(p);
}
