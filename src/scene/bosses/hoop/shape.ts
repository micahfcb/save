/** Hoopzilla as geometry: a basketball board with a face, an orange ring as mouth, a net as beard, a padded pole as belly, long arms with gloves, sneakers, and the plates of a dinosaur. One mesh; each vertex hangs on one bone. */
import { Matrix4, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { egg, torus } from "../../worlds/court/things.ts";
import { Sewing, dye, type Style } from "../../worlds/felt/shape.ts";

/** What a surface is made of. BOARD is his face: its places are meters on the board. NET: u around, v down. */
export const BOARD = 0, EYE = 1, PAD = 2, PIPE = 3, RINGS = 4, NET = 5, GLOVE = 6, SHOE = 7, SPIKE = 8, TONGUE = 9, BROW = 10, SMALL_BALL = 11, STAR = 12, CAPE = 13;
export const BONE = { body: 0, head: 1, eyeL: 2, eyeR: 3, browL: 4, browR: 5, ring: 6, net: 7, tongue: 8, armL: 9, foreL: 10, armR: 11, foreR: 12, thighL: 13, shinL: 14, thighR: 15, shinR: 16, footL: 17, footR: 18, neck: 19, balls: 20, tail: 21, crack: 22, mask: 23, cape: 24 };
export const BONES = 25;
/** Lengths of the limbs, from joint to joint. */
export const ARM = 0.92, FORE = 0.86, THIGH = 0.62, SHIN = 0.62;
/** On the head, from the middle of its lower edge. His face looks along +z, his left is +x. */
export const EYES = { x: 0.56, y: 1.42, z: 0.3 }, MOUTH = { y: 0.5, w: 0.74 }, HOOP = { y: 0.34, z: 0.22, r: 0.86, out: 1.12 };
export const BOARD_W = 1.68, BOARD_H = 1.22;
const CREAM = dye("#fff6e2"), CORAL = dye("#ee4f3a"), ORANGE = dye("#ff6a1a"), VIOLET = dye("#6a3fb5"), DEEP = dye("#3f2478"), WHITE = dye("#fbf7ee"), STEEL = [0.62, 0.6, 0.68], TEAL = dye("#17b3a6"), INK = dye("#1d1628"), PINK = dye("#f2607e"), YELLOW = dye("#ffc629"), SKY = dye("#1f8fe0"), NIGHT = dye("#241a38"), BLUE = dye("#2f7df0");
const TURN = Math.PI * 2, bend = (v: number, k: number) => Math.sign(v) * Math.abs(v) ** k;

/** `hero`: his small version with a blue cape and the stars of the team. */
export function buildHoop(fine: number, hero = false): BufferGeometry {
  const on = new Sewing(), one = new Matrix4(), is = (kind: number, color: readonly number[], bone: number): Style => ({ is: kind, dye: color, extra: bone }), n = (k: number, least = 6) => Math.max(least, Math.round(k * fine)); on.place(one, false);
  // The board. A little fat, like a pillow, with a thick bumper around it.
  const round = (u: number, k = 1, z = 0): V3 => [bend(Math.sin(u * TURN), 0.36) * BOARD_W * k, BOARD_H + bend(Math.cos(u * TURN), 0.36) * BOARD_H * k, z];
  for (const side of [1, -1]) on.surface(n(48, 24), n(8, 4), (u, v) => { const p = round(u, v, side * (0.13 + 0.12 * (1 - v ** 4))); return { p, m: [p[0], p[1] + (side < 0 ? 20 : 0)] }; }, is(BOARD, CREAM, BONE.head), [0, BOARD_H, 0]);
  on.surface(n(56, 28), n(8, 5), (u, v) => { const a = v * TURN, c = round(u, 1 + 0.075 * Math.cos(a)); return { p: [c[0], c[1], Math.sin(a) * 0.23], m: [u * 12, a] }; }, is(RINGS, CORAL, BONE.head), [0, BOARD_H, 0], true);
  // Plates over his head and down his back.
  const plate = (at: V3, size: number, lean: number, back: number, bone: number, color = TEAL) => { on.place(new Matrix4().makeRotationZ(lean).premultiply(new Matrix4().makeRotationX(back)).setPosition(...at), false); on.surface(n(12, 8), n(6, 4), (u, v) => { const a = u * TURN, w = (1 - v) ** 0.75; return { p: [Math.sin(a) * 0.36 * size * w, v * 0.72 * size, Math.cos(a) * 0.13 * size * w], m: [u, v] }; }, is(SPIKE, color, bone), [0, 0.2 * size, 0]); on.place(one, false); };
  [[-1.02, 0.85, 0.3], [-0.38, 1.15, 0.1], [0.38, 1.15, -0.1], [1.02, 0.85, -0.3]].forEach(([x, s, l]) => plate([x, BOARD_H * 2 - 0.02, 0], s * 0.95, l, 0, BONE.head)); for (const [y, s] of [[1.75, 0.9], [1.1, 1], [0.45, 0.85]]) plate([0, y, -0.2], s, 0, -1.35, BONE.head);
  for (const [y, s] of [[1.0, 0.8], [0.5, 0.75]]) plate([0, y, -0.62], s, 0, -1.3, BONE.body);
  // Eyes and brows.
  for (const k of [BONE.eyeL, BONE.eyeR]) on.surface(n(18), n(12), (u, v) => { const a = u * TURN, b = (v - 0.5) * Math.PI, d: V3 = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; return { p: [d[0] * 0.42, d[1] * 0.49, d[2] * 0.3], m: [Math.cos(a) > 0 ? d[0] : Math.sign(d[0] || 1) * 2, d[1]] }; }, is(EYE, WHITE, k), [0, 0, 0]);
  for (const [bone, k] of [[BONE.browL, 1], [BONE.browR, -1]] as const) on.tube([[k * -0.36, -0.06, 0.04], [k * -0.12, 0.05, 0.08], [k * 0.18, 0.05, 0.05], [k * 0.4, -0.05, -0.04]], (v) => 0.085 + 0.06 * Math.sin(v * Math.PI), n(8), is(BROW, INK, bone));
  // The mouth: the ring on its bracket. Its hinge is the origin of the bone, at the board.
  on.surface(n(34, 18), n(9, 6), (u, v) => { const a = u * TURN, b = v * TURN, q = HOOP.r + Math.cos(b) * 0.125; return { p: [Math.sin(a) * q, Math.sin(b) * 0.125, HOOP.out + Math.cos(a) * q], m: [a, b] }; }, is(RINGS, ORANGE, BONE.ring), [0, 0, HOOP.out], true);
  on.place(new Matrix4().makeTranslation(0, -0.05, 0.12), false).block(0.95, 0.3, 0.42, 0.07, is(RINGS, ORANGE, BONE.ring)); on.place(one, false);
  // The beard: a net of thick rope, wide at the ring and narrow below. Its place is worked out in the shader.
  on.surface(n(32, 20), n(12, 8), (u, v) => { const a = u * TURN, r = (HOOP.r - 0.03) * (1 - 0.42 * v ** 0.8 + 0.1 * v ** 5); return { p: [Math.sin(a) * r, -v * 1.32, Math.cos(a) * r], m: [u, v] }; }, is(NET, WHITE, BONE.net), [0, -0.6, 0]);
  // The tongue comes out of the mouth, over the edge of the ring and hangs down before it.
  on.surface(n(18, 12), n(16, 10), (u, v) => { const a = u * TURN, w = 0.36 * Math.sqrt(Math.max(0, 1 - Math.max(0, (v - 0.72) / 0.28) ** 2)) * (0.8 + 0.2 * v), over = Math.max(0, v - 0.62) / 0.38, z = 2.0 * Math.min(v, 0.62) / 0.62 + 0.24 * Math.sin(Math.min(1, over * 1.3) * 1.57), y = 0.1 * Math.sin(Math.min(1, v / 0.62) * 3.14) - 0.62 * over ** 1.5, thick = 0.075 * (1 - 0.35 * Math.abs(Math.sin(a)) ** 4), turn = Math.min(1, over * 1.6) * 1.4, c = Math.cos(a) * thick * (w / 0.36); return { p: [Math.sin(a) * w, y + c * Math.cos(turn), z + c * Math.sin(turn)], m: [u, v] }; }, is(TONGUE, PINK, BONE.tongue), [0, -0.3, 1]);
  // The belly: a pole in its thick pad, with a yellow badge, and a belt of rope.
  on.lathe([[0.0, -0.3], [0.5, -0.28], [0.72, -0.12], [0.8, 0.12], [0.78, 0.5], [0.7, 0.86], [0.56, 1.1], [0.34, 1.22], [0, 1.24]], n(26, 14), is(PAD, VIOLET, BONE.body)); torus(on, [0, 0.05, 0], 0.8, 0.075, is(PAD, YELLOW, BONE.body), n(26, 14), n(7, 5)); torus(on, [0, 1.06, 0], 0.55, 0.07, is(PAD, DEEP, BONE.body), n(22, 12), n(7, 5));
  star(on, 0.33, (x, y, up) => { const a = x / 0.78, r = 0.775 + up; return [Math.sin(a) * r, 0.58 + y, Math.cos(a) * r]; }, is(STAR, hero ? [1, 0.72, 0.1] : YELLOW, BONE.body));
  // The neck is the pole itself. It goes from the belly to the board: length 1, stretched by its bone.
  on.lathe([[0.2, 0], [0.2, 1]], n(14, 8), is(PIPE, STEEL, BONE.neck)); for (const y of [0.25, 0.55, 0.85]) on.lathe([[0.2, y - 0.09], [0.26, y - 0.05], [0.26, y + 0.05], [0.2, y + 0.09]], n(14, 8), is(PIPE, STEEL, BONE.neck));
  // Limbs hang along -y from their joint. Pipes with a ring at each joint, striped socks, gloves with four fat fingers.
  for (const [arm, fore, k] of [[BONE.armL, BONE.foreL, 1], [BONE.armR, BONE.foreR, -1]] as const) {
    on.lathe([[0.15, 0.02], [0.17, -0.1], [0.13, -0.2], [0.13, -ARM]], n(11, 7), is(PIPE, STEEL, arm)); egg(on, [0, 0, 0], [0.25, 0.25, 0.25], is(PAD, VIOLET, arm), n(12), n(8)); egg(on, [0, 0, 0], [0.18, 0.18, 0.18], is(RINGS, CORAL, fore), n(10), n(7)); on.lathe([[0.13, 0], [0.135, -FORE + 0.28]], n(11, 7), is(PIPE, STEEL, fore)); torus(on, [0, -FORE + 0.2, 0], 0.18, 0.085, is(GLOVE, CORAL, fore), n(16, 9), n(7, 5));
    egg(on, [0, -FORE - 0.06, 0], [0.33, 0.33, 0.2], is(GLOVE, WHITE, fore), n(13, 8), n(9, 6)); for (let i = 0; i < 3; i++) egg(on, [(i - 1) * 0.215, -FORE - 0.4 + 0.045 * Math.abs(i - 1), 0.02], [0.115, 0.235, 0.12], is(GLOVE, WHITE, fore), n(9, 6), n(7, 5)); on.place(new Matrix4().makeRotationZ(k * 0.95).setPosition(-k * 0.31, -FORE - 0.04, 0.08), false); egg(on, [0, 0, 0], [0.105, 0.21, 0.11], is(GLOVE, WHITE, fore), n(9, 6), n(7, 5)); on.place(one, false);
  }
  for (const [thigh, shin, foot, k] of [[BONE.thighL, BONE.shinL, BONE.footL, 1], [BONE.thighR, BONE.shinR, BONE.footR, -1]] as const) {
    on.lathe([[0.27, 0.1], [0.29, -0.1], [0.24, -THIGH]], n(13, 8), is(PAD, DEEP, thigh)); egg(on, [0, 0, 0], [0.25, 0.22, 0.25], is(PAD, DEEP, shin), n(11), n(7)); for (let i = 0; i < 4; i++) on.lathe([[0.2, -0.12 - i * 0.13], [0.215, -0.13 - i * 0.13], [0.215, -0.24 - i * 0.13], [0.2, -0.25 - i * 0.13]], n(13, 8), is(GLOVE, i % 2 ? CORAL : WHITE, shin));
    // A high sneaker. Its origin is the ankle, the sole lies 0.42 below.
    egg(on, [0, -0.1, 0], [0.34, 0.34, 0.4], is(SHOE, hero ? SKY : TEAL, foot), n(14), n(9)); egg(on, [k * 0.03, -0.2, 0.42], [0.37, 0.2, 0.46], is(SHOE, hero ? SKY : TEAL, foot), n(14), n(8)); egg(on, [k * 0.03, -0.22, 0.7], [0.32, 0.155, 0.24], is(SHOE, WHITE, foot), n(12), n(7)); on.surface(n(22, 14), 4, (u, v) => { const a = u * TURN, b = v * Math.PI, c = 1 + 0.05 * Math.sin(b); return { p: [k * 0.03 + bend(Math.sin(a), 0.8) * 0.42 * c, -0.42 + 0.15 * v, 0.24 + bend(Math.cos(a), 0.8) * 0.74 * c], m: [a, v] }; }, is(SHOE, WHITE, foot), [0, -0.35, 0.24]);
    torus(on, [0, 0.12, -0.02], 0.27, 0.08, is(SHOE, WHITE, foot), n(16, 9), n(6, 5)); for (let i = 0; i < 3; i++) on.tube([[-0.17, -0.02 - i * 0.05, 0.36 + i * 0.12], [0, 0.03 - i * 0.05, 0.4 + i * 0.12], [0.17, -0.02 - i * 0.05, 0.36 + i * 0.12]], 0.035, 5, is(SHOE, WHITE, foot)); star(on, 0.12, (x, y, up) => [k * (0.33 + up), -0.08 + y, x], is(STAR, YELLOW, foot));
  }
  // A stubby tail with two plates.
  on.tube([[0, 0.05, 0], [0, -0.12, -0.34], [0, -0.12, -0.72], [0, 0.06, -1.05]], (v) => 0.36 * (1 - v) ** 0.7 + 0.05, n(11, 7), is(PAD, VIOLET, BONE.tail)); plate([0, 0.16, -0.3], 0.55, 0, -0.25, BONE.tail); plate([0, 0.08, -0.68], 0.45, 0, -0.1, BONE.tail);
  if (hero) { marks(on, n); return on.done(); }
  // Small balls circle around the head of somebody dizzy.
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TURN; egg(on, [Math.sin(a) * 1.75, 0.12 * Math.sin(i * 2.2), Math.cos(a) * 1.0], [0.21, 0.21, 0.21], is(SMALL_BALL, i % 2 ? ORANGE : BLUE, BONE.balls), n(11, 8), n(8, 6)); }
  return on.done();
}
function star(on: Sewing, size: number, lay: (x: number, y: number, up: number) => V3, style: Style): void {
  on.surface(20, 2, (u, v) => { const a = u * TURN, t = (u * 5) % 1, d = size * (0.46 + 0.54 * Math.abs(t - 0.5) * 2) * v; return { p: lay(Math.sin(a) * d, Math.cos(a) * d, 0.02 + (1 - v) * 0.045), m: [u, v] }; }, style, [0, 0, 0], true);
}
/** What the team wears: a blue cape with a star, the crack after a hit (it lies on the board), and the mask of the turned ones around his eyes. */
function marks(on: Sewing, n: (k: number, least?: number) => number): void {
  const cape: Style = { is: CAPE, dye: SKY, extra: BONE.cape }, lay = (x: number, y: number, up: number): V3 => { const w = Math.max(0, -y / 1.5), wide = 0.55 + 0.5 * w; return [x * wide, y, -0.6 - 0.42 * w - 0.12 * Math.cos(x * 1.4) - up]; };
  on.surface(n(18, 12), n(8, 6), (u, v) => ({ p: lay((u - 0.5) * 2.2, -1.5 * v, 0.03 * Math.sin(u * 30) * v), m: [u, v] }), cape, [0, -0.6, 2]); star(on, 0.4, (x, y, up) => lay(x * 1.1, -0.78 + y, up + 0.05), { is: STAR, dye: [1, 0.72, 0.1], extra: BONE.cape });
  const way = [[0.62, 2.42], [0.5, 2.12], [0.86, 1.96], [0.7, 1.7], [1.05, 1.52], [0.98, 1.2]]; for (const [wide, up, color] of [[0.085, 0.27, NIGHT], [0.04, 0.285, WHITE]] as const) on.surface(2, 10, (u, v) => { const k = Math.min(4.999, v * 5), i = Math.floor(k), f = k - i; return { p: [way[i][0] + (way[i + 1][0] - way[i][0]) * f + (u - 0.5) * 2 * wide * Math.sin(Math.min(1, v * 0.9 + 0.1) * Math.PI) ** 0.5, way[i][1] + (way[i + 1][1] - way[i][1]) * f, up], m: [u, v] }; }, { is: STAR, dye: color, extra: BONE.crack }, [0, 1, -9], true);
  on.surface(n(40, 24), 3, (u, v) => { const a = u * TURN, c: V3 = [bend(Math.sin(a), 0.4) * (BOARD_W + 0.16), EYES.y + (v - 0.5) * 0.86, bend(Math.cos(a), 0.4) * 0.42]; return { p: c, m: [u, v] }; }, { is: GLOVE, dye: NIGHT, extra: BONE.mask }, [0, EYES.y, 0]); for (const k of [-1, 1]) on.tube([[0, EYES.y, -0.42], [k * 0.4, EYES.y - 0.2, -0.62], [k * 0.6, EYES.y - 0.75, -0.66]], (v) => 0.12 + 0.08 * v, 6, { is: GLOVE, dye: NIGHT, extra: BONE.mask });
}
