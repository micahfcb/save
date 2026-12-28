/** King Plop as geometry: one long roll that is laid down in a swirl, with a face, a gilt china crown, a towel as cape, slippers and his plunger. Also the plugs and the paper of his tricks. One mesh; each vertex hangs on one bone. */
import { Matrix4, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Sewing, dye, type Style } from "../../worlds/felt/shape.ts";
import { egg, foam, torus } from "../../worlds/bathroom/things.ts";

/** What a surface is made of. ROLL is his body, SNOUT the same with his mouth on it, EYE with a pupil and lids. */
export const ROLL = 0, SNOUT = 1, EYE = 2, GOLD = 3, RUBBER = 4, TOWEL = 5, FOAM = 6, PAPER = 7, WOOD = 8, GEM = 9, CHINA = 10;
export const BONE = { body: 0, eyeL: 1, eyeR: 2, tache: 3, browL: 4, browR: 5, crown: 6, armL: 7, armR: 8, wand: 9, footL: 10, footR: 11, cape: 12, bath: 13, beard: 14, ducks: 15, plug1: 16, plug2: 17, paper: 18 };
export const BONES = 19;
/** Where each of them hangs on the body. His left is +x, his face looks along +z. */
export const REST: Record<number, V3> = { [BONE.eyeL]: [0.285, 1.74, 0.56], [BONE.eyeR]: [-0.285, 1.74, 0.56], [BONE.tache]: [0, 1.36, 1.06], [BONE.browL]: [0.31, 2.09, 0.68], [BONE.browR]: [-0.31, 2.09, 0.68], [BONE.crown]: [0.02, 2.1, 0], [BONE.armL]: [0.86, 1.2, 0.2], [BONE.armR]: [-0.86, 1.2, 0.2], [BONE.footL]: [0.42, 0, 0.57], [BONE.footR]: [-0.42, 0, 0.57], [BONE.cape]: [0, 1.5, -0.1], [BONE.beard]: [0, 0.98, 1.0], [BONE.ducks]: [0, 2.6, 0], [BONE.bath]: [0, 0, 0] };
export const ARM = 0.72;
/** Middle and half size of the mouth on his snout. */
export const MOUTH = { x: 0, y: 1.14, w: 0.44, h: 0.27 };
const BROWN = dye("#8a4a22"), DARK = dye("#4a2210"), PURPLE = dye("#7440c4"), WHITE = dye("#f6f1ea"), YELLOW = dye("#f7c21c"), RED = dye("#e0394f"), CRUST = [1, 0.66, 0.28], AQUA = dye("#36c6d6"), ROSE = dye("#f0508c"), WOODEN = dye("#e2b071"), PLUG = dye("#3f5fd0"), SKY = dye("#1f8fe0"), NIGHT = dye("#241a38"), SHEET = dye("#efe9df");

/** The roll: where its middle runs, and how thick it is there. */
const TURNS = 3.45;
type Ring = { a: number; R: number; y: number; r: number };
const rings: Ring[] = (() => { const list: Ring[] = [], n = 240; let y = 0.4; for (let i = 0; i <= n; i++) { const s = i / n, r = 0.49 * (1 - s) ** 0.72 + 0.035, a = s * TURNS * Math.PI * 2; list.push({ a, R: 0.74 * (1 - s) ** 0.85, y, r }); y += (r * 1.62 * TURNS) / n; } return list; })();
function along(s: number): Ring { const k = Math.min(rings.length - 1.001, s * (rings.length - 1)), i = Math.floor(k), f = k - i, p = rings[i], q = rings[i + 1], m = (a: number, b: number) => a + (b - a) * f; return { a: m(p.a, q.a), R: m(p.R, q.R), y: m(p.y, q.y), r: m(p.r, q.r) }; }
const STARTS = Math.PI * 0.9;

function swirl(on: Sewing, fine: number, color: readonly number[]): void {
  on.surface(Math.max(9, Math.round(18 * fine)), Math.max(72, Math.round(136 * fine)), (u, v) => {
    const c = along(v), a = c.a + STARTS, b = u * Math.PI * 2, begin = Math.min(1, v / 0.05), r = c.r * Math.sqrt(begin) * (v > 0.985 ? Math.sqrt(Math.max(0, (1 - v) / 0.015)) : 1), tip = Math.max(0, (v - 0.86) / 0.14), out = c.R + Math.cos(b) * r, y = Math.max(0.015, c.y - (1 - begin) * 0.12 + Math.sin(b) * r * 0.96);
    // The tip bends over to one side, like the top of an ice cream.
    return { p: [Math.sin(a) * out + 0.16 * tip * tip, y + tip * 0.12, Math.cos(a) * out + 0.05 * tip], m: [v * 40, Math.sin(b)] };
  }, { is: ROLL, dye: color, extra: BONE.body }, [0, 0, 0], true);
  on.lathe(rings.filter((_, i) => i % 20 === 0).map((c): [number, number] => [Math.max(0.01, c.R + c.r * 0.35), c.y]), 14, { is: ROLL, dye: color, extra: BONE.body });
}

/** `hero`: his small version with a blue cape and the stars of the team, without the things of the fight. */
export function buildPlop(fine: number, hero = false): BufferGeometry {
  const on = new Sewing(), one = new Matrix4(), is = (kind: number, color: readonly number[], bone: number): Style => ({ is: kind, dye: color, extra: bone }), n = (k: number) => Math.max(6, Math.round(k * fine)); on.place(one, false);
  swirl(on, fine, BROWN);
  // The royal chamber pot. The outer wall carries a continuous wave painting.
  const gilt = is(GOLD, CRUST, BONE.body), bowl = is(CHINA, WHITE, BONE.body);
  const sides = Math.max(20, n(40));
  on.lathe([[.82,.068],[1.04,.088],[1.2,.19],[1.283,.38],[1.303,.596],[1.326,.64],[1.29,.699],[1.18,.688],[.93,.44],[.76,.27],[0,.23]],
    sides, i => i < 2 || i === 5 || i === 6 ? gilt : bowl, (turn,run) => [turn * 7 + .54, (run - .34) / .55]);
  torus(on, [0,.623,0], 1.31, .055, gilt, sides, 5);
  // Little curled handles peek out under his arms.
  for (const k of [-1, 1]) on.tube([[1.20*k,.57,.366],[1.41*k,.68,.38],[1.556*k,.62,.406],[1.544*k,.47,.406],[1.42*k,.34,.38],[1.156*k,.28,.34]],
    v => .056 + .025 * Math.cos(v * Math.PI * 2), 6, gilt);
  // The snout carries the mouth. aMeter is the place on it as seen from the front.
  on.surface(n(24), n(14), (u, v) => { const a = u * Math.PI * 2, b = (v - 0.5) * Math.PI, p: V3 = [Math.sin(a) * Math.cos(b) * 0.66, 1.17 + Math.sin(b) * 0.42, 0.52 + Math.cos(a) * Math.cos(b) * 0.56]; return { p, m: [p[0], p[1]] }; }, is(SNOUT, BROWN, BONE.body), [0, 1.17, 0.52]);
  // Everything from here on is made around its own bone.
  for (const k of [BONE.eyeL, BONE.eyeR]) on.surface(n(18), n(12), (u, v) => { const a = u * Math.PI * 2, b = (v - 0.5) * Math.PI, d: V3 = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; return { p: [d[0] * 0.3, d[1] * 0.35, d[2] * 0.3], m: [Math.cos(a) > 0 ? d[0] : Math.sign(d[0] || 1) * 2, d[1]] }; }, is(EYE, WHITE, k), [0, 0, 0]);
  // A proud moustache with turned-up ends.
  for (const k of [-1, 1]) on.tube([[0, 0, 0], [k * 0.13, -0.035, 0.02], [k * 0.3, -0.03, -0.02], [k * 0.49, 0.0, -0.13], [k * 0.694, 0.05, -0.2], [k * 0.769, 0.194, -0.196], [k * 0.696, 0.274, -0.165], [k * 0.621, 0.257, -0.129], [k * 0.605, 0.194, -0.11]], (v) => 0.023 + .064*(1-v) + 0.065 * Math.sin(Math.min(1, v * 1.15 + 0.24) * Math.PI) ** 0.8 * (1 - v * 0.4), n(8), is(ROLL, DARK, BONE.tache));
  for (const [bone, k] of [[BONE.browL, 1], [BONE.browR, -1]] as const) on.tube([[k * -0.2, -0.03, 0.03], [k * -0.05, 0.04, 0.03], [k * 0.12, 0.04, 0], [k * 0.24, -0.04, -0.07]], (v) => 0.03 + 0.045 * Math.sin(v * Math.PI), n(8), is(ROLL, DARK, bone));
  crown(on, n, BONE.crown);
  // Arms and hands.
  for (const [bone, k] of [[BONE.armL, 1], [BONE.armR, -1]] as const) { on.tube([[0, 0.02, 0], [k * 0.07, -0.2, 0], [k * 0.06, -0.44, 0.02], [0, -ARM + 0.08, 0.02]], (v) => 0.125 - 0.03 * v, n(9), is(ROLL, BROWN, bone)); egg(on, [0, -ARM, 0.02], [0.165, 0.175, 0.165], is(ROLL, BROWN, bone), n(10), n(7)); egg(on, [k * -0.1, -ARM + 0.03, 0.13], [0.07, 0.1, 0.07], is(ROLL, BROWN, bone), 7, 5); torus(on, [0, -ARM + 0.2, 0.015], 0.1, 0.045, is(TOWEL, WHITE, bone), 10, 5); }
  // His sceptre is a plunger.
  on.tube([[0, -0.62, 0], [0, 0.4, 0], [0, 1.14, 0]], 0.067, n(8), is(WOOD, WOODEN, BONE.wand)); egg(on, [0, -0.64, 0], [0.09, 0.09, 0.09], is(GOLD, CRUST, BONE.wand), 8, 6); torus(on, [0, 1.06, 0], 0.075, 0.035, is(GOLD, CRUST, BONE.wand), 10, 5);
  on.lathe([[0.07, 1.1], [0.13, 1.13], [0.17, 1.2], [0.33, 1.27], [0.4, 1.38], [0.41, 1.5], [0.37, 1.53], [0.33, 1.44], [0.2, 1.33], [0, 1.3]], n(18), is(RUBBER, RED, BONE.wand)); torus(on, [0, 1.51, 0], 0.385, 0.035, is(RUBBER, RED, BONE.wand), n(18), 6);
  torus(on, [0, 1.37, 0], .401, .026, is(GOLD, CRUST, BONE.wand), Math.max(10, n(18)), 5);
  // Slippers with a ball of wool.
  for (const [bone, k] of [[BONE.footL, 1], [BONE.footR, -1]] as const) { egg(on, [k * 0.04, 0.13, 0.16], [0.24, 0.17, 0.36], is(TOWEL, hero ? SKY : PURPLE, bone), n(12), n(8)); egg(on, [k * 0.04, 0.035, 0.17], [0.25, 0.045, 0.38], is(TOWEL, WHITE, bone), n(12), 5); egg(on, [k * 0.04, 0.3, 0.33], [0.11, 0.11, 0.11], is(FOAM, WHITE, bone), 8, 6); }
  // The cape is a towel: open in front, white at the hem, with a fluffy collar.
  const cape = (from: number, to: number, color: readonly number[], lift: number) => on.surface(n(34), Math.max(3, Math.round(9 * (to - from))), (u, v) => { const w = from + (to - from) * v, a = Math.PI + (u - 0.5) * 2.87, fold = Math.sin(u * 34) * 0.055 * w, r = 0.923 + 0.672 * Math.sin(Math.min(1, w * 1.1) * 1.5) + fold + lift + 0.1 * w * w; return { p: [Math.sin(a) * r, -w * (1.42 + 0.06 * Math.cos(u * 34)), 0.1 + Math.cos(a) * r * 0.98], m: [u * 8, lift ? (w - from) / (to - from) : w] }; }, is(lift ? CHINA : TOWEL, color, BONE.cape), [0, -0.7, 0]);
  cape(0, 1, hero ? SKY : PURPLE, 0); cape(0.825, 1.02, WHITE, 0.038); for (let i = 0; i < Math.round(13 * Math.max(0.8, fine)); i++) { const a = Math.PI + (i / (Math.round(13 * Math.max(0.8, fine)) - 1) - 0.5) * 3.7; egg(on, [Math.sin(a) * 0.86, 0.02 + 0.03 * (i % 2), 0.1 + Math.cos(a) * 0.84], [0.17, 0.15, 0.17], is(FOAM, WHITE, BONE.cape), 7, 5); }
  // Foam: the ring in which he sits, and the beard that he keeps from his baths.
  let seed = 99; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  if (!hero) for (let i = 0; i < 17; i++) { const a = (i / 17) * Math.PI * 2, r = 0.34 + 0.13 * roll(), d = 1.32 + 0.2 * roll(); egg(on, [Math.sin(a) * d, 0.1 + 0.12 * roll(), Math.cos(a) * d], [r, r * 0.82, r], is(FOAM, WHITE, BONE.bath), Math.max(9, n(10)), Math.max(6, n(7))); if (i % 2) egg(on, [Math.sin(a + 0.2) * (d - 0.2), 0.36 + 0.1 * roll(), Math.cos(a + 0.2) * (d - 0.2)], [r * 0.62, r * 0.55, r * 0.62], is(FOAM, WHITE, BONE.bath), 8, 5); }
  for (const [x, y, z, r] of [[0, -0.12, 0.02, 0.2], [0.2, -0.05, -0.02, 0.17], [-0.2, -0.05, -0.02, 0.17], [0.36, 0.06, -0.12, 0.14], [-0.36, 0.06, -0.12, 0.14], [0.1, -0.3, 0, 0.15], [-0.1, -0.28, 0, 0.14], [0.02, -0.45, 0.01, 0.1]]) egg(on, [x, y, z], [r, r * 0.92, r * 0.8], is(FOAM, WHITE, BONE.beard), n(9), n(6));
  if (hero) { marks(on, n); return on.done(); }
  // Three little ducks swim around the head of somebody dizzy.
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2, at = new Matrix4().makeRotationY(a + Math.PI / 2).setPosition(Math.sin(a) * 1.02, 0, Math.cos(a) * 1.02), y = is(RUBBER, YELLOW, BONE.ducks); on.place(at, false); egg(on, [0, 0, 0], [0.17, 0.12, 0.23], y, 10, 7, 1, ([x, py, z]) => [x, py + (z < 0 ? 0.5 * z * z : 0), z]); egg(on, [0, 0.19, 0.12], [0.13, 0.125, 0.13], y, 9, 6); egg(on, [0, 0.17, 0.26], [0.07, 0.03, 0.07], is(RUBBER, dye("#f07a1c"), BONE.ducks), 7, 4); for (const k of [-1, 1]) egg(on, [k * 0.07, 0.23, 0.21], [0.025, 0.035, 0.02], is(RUBBER, dye("#15141c"), BONE.ducks), 5, 4); }
  on.place(one, false);
  // The plugs fill a whole drain. Kick them.
  for (const bone of [BONE.plug1, BONE.plug2]) { on.lathe([[2.5, -0.5], [2.86, -0.1], [3.08, 0.05], [3.12, 0.24], [2.95, 0.36], [2.3, 0.46], [2.1, 0.62], [1.9, 0.66], [0.6, 0.7], [0, 0.7]], n(34), is(RUBBER, PLUG, bone)); torus(on, [0, 0.38, 0], 2.62, 0.07, is(RUBBER, WHITE, bone), n(34), 5); on.lathe([[0.42, 0.68], [0.42, 0.82], [0.3, 0.9], [0, 0.92]], 14, is(GOLD, CRUST, bone)); on.surface(n(20), 7, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI * 2, q = 0.52 + Math.cos(b) * 0.09; return { p: [Math.sin(a) * q, 1.4 + Math.cos(a) * q, Math.sin(b) * 0.09], m: [a, b] }; }, is(GOLD, CRUST, bone), [0, 1.4, 0], true); }
  // The paper: a heap in the bowl, a strip over the rim, and the roll at its end lies ready to be pulled. It runs along +z.
  const sheet = is(PAPER, SHEET, BONE.paper); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.3 * roll(), r = 0.42 + 0.2 * roll(), k = roll() * 9; egg(on, [Math.sin(a) * 1.5, -0.42 + 0.2 * roll(), Math.cos(a) * 1.5], [r * 1.3, r * 0.72, r * 1.1], sheet, 12, 8, 1, ([x, y, z]) => { const w = 1 + 0.16 * Math.sin(x * 7 + k) * Math.sin(z * 6 - k) + 0.1 * Math.sin(y * 11 + x * 5); return [x * w, y * w, z * w]; }); }
  // Loops of it stand up around him.
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.4, up = 0.34 + 0.2 * roll(), lean = roll() - 0.5; on.surface(2, 14, (u, v) => { const t = v * Math.PI * 1.7 - 0.4, r = 1.25 + 0.45 * Math.cos(t) * 0.8, y = -0.3 + up * (1 - Math.cos(t * 1.05)) * 0.75, w = (u - 0.5) * 0.5; return { p: [Math.sin(a + lean * 0.3 * v) * r + Math.cos(a) * w, y, Math.cos(a + lean * 0.3 * v) * r - Math.sin(a) * w], m: [u, v] }; }, sheet, [0, 0, 0]); }
  on.surface(3, 22, (u, v) => { const z = 1.2 + v * 3.5, y = z < 2.9 ? -0.32 + 0.62 * ((z - 1.2) / 1.7) ** 1.5 : 0.3 - 0.26 * Math.min(1, (z - 2.9) / 0.6), x = (u - 0.5) * 0.95; return { p: [x + 0.1 * Math.sin(v * 5), y + 0.035 * Math.sin(v * 30), z], m: [x, z] }; }, sheet, [0, -2, 2]);
  on.place(new Matrix4().makeRotationZ(Math.PI / 2).setPosition(0.55, 0.52, 4.85), false); on.lathe([[0.2, 0.05], [0.2, 0], [0.5, 0], [0.52, 0.04], [0.52, 1.06], [0.5, 1.1], [0.2, 1.1], [0.2, 1.05]], n(20), sheet); on.lathe([[0.19, 0], [0.19, 1.1]], 12, is(PAPER, dye("#c49a6a"), BONE.paper));
  return on.done();
}

/** What the team wears: a gold star on the cape and one on the belly, the crack after a hit (bone `plug1`, it lies on the cape), and the mask of the turned ones (bone `plug2`, around his eyes). */
function marks(on: Sewing, n: (k: number) => number): void {
  const onCape = (x: number, y: number, up: number): V3 => { const w = Math.max(0, -y / 1.42), r = 0.976 + 0.672 * Math.sin(Math.min(1, w * 1.1) * 1.5) + 0.1 * w * w + up, a = Math.PI - x / r; return [Math.sin(a) * r, y, 0.1 + Math.cos(a) * r * 0.98]; }, onBelly = (x: number, y: number, up: number): V3 => { const b = y / 0.49, r = 0.89 + Math.cos(b) * (0.48 + up), a = x / 1.2; return [Math.sin(a) * r, 0.44 + Math.sin(b) * (0.49 + up), Math.cos(a) * r]; };
  const star = (size: number, y0: number, lay: typeof onCape, bone: number, color: readonly number[], up: number) => on.surface(20, 2, (u, v) => { const a = u * Math.PI * 2, t = (u * 5) % 1, d = size * (0.46 + 0.54 * Math.abs(t - 0.5) * 2) * v; return { p: lay(Math.sin(a) * d, y0 + Math.cos(a) * d, up + (1 - v) * 0.045), m: [u, v] }; }, { is: GEM, dye: color, extra: bone }, [0, 0, 0], true);
  star(0.36, -0.72, onCape, BONE.cape, [1, 0.72, 0.1], 0.05); star(0.24, -0.02, onBelly, BONE.body, [1, 0.72, 0.1], 0.03);
  const way = [[0.06, -0.28], [-0.12, -0.5], [0.14, -0.66], [-0.08, -0.86], [0.12, -1.02], [0.02, -1.24]];
  for (const [wide, up, color] of [[0.085, 0.1, NIGHT], [0.045, 0.115, [1, 1, 1]]] as const) on.surface(2, 10, (u, v) => { const k = Math.min(4.999, v * 5), i = Math.floor(k), f = k - i, x = way[i][0] + (way[i + 1][0] - way[i][0]) * f, y = way[i][1] + (way[i + 1][1] - way[i][1]) * f; return { p: onCape(x + (u - 0.5) * 2 * wide * Math.sin(Math.min(1, v * 0.9 + 0.1) * Math.PI) ** 0.5, y, up), m: [u, v] }; }, { is: GEM, dye: color, extra: BONE.plug1 }, [0, 0, 0], true);
  on.surface(n(26), 3, (u, v) => { const a = u * Math.PI * 2, r = 0.66 + 0.03 * Math.sin(v * Math.PI); return { p: [Math.sin(a) * r, (v - 0.5) * 0.5, 0.02 + Math.cos(a) * r], m: [u, v] }; }, { is: TOWEL, dye: NIGHT, extra: BONE.plug2 }, [0, 0, 0]); for (const k of [-1, 1]) on.tube([[0, 0, -0.66], [k * 0.18, -0.06, -0.78], [k * 0.3, -0.26, -0.8]], (v) => 0.07 + 0.05 * v, 6, { is: TOWEL, dye: NIGHT, extra: BONE.plug2 });
}

/** The crown, also for his hero version. */
export function crown(on: Sewing, n: (k: number) => number, bone: number, size = 1): void {
  const gold: Style = { is: GOLD, dye: CRUST, extra: bone };
  const china: Style = { is: CHINA, dye: WHITE, extra: bone };
  const sides = Math.max(20, n(32)), teeth = 5;
  on.lathe([[.31*size,-.04*size],[.455*size,0],[.51*size,.23*size],[.55*size,.29*size],[.49*size,.315*size],[.34*size,.14*size]],
    sides, i => i === 1 || i === 4 ? china : gold, (turn,run) => [turn*5,(run/size-.14)/.24]);
  torus(on, [0,0,0], .457*size, .044*size, gold, sides, 5);
  // Five gilt fleurons, each set with a cabochon.
  for (let i=0; i<teeth; i++) {
    const a = i * Math.PI * 2 / teeth;
    on.surface(6,3,(u,v) => {
      const t = 2*u-1, angle = a+t*Math.PI/teeth;
      const y = .265 + (.091+.278*(1-Math.abs(t))**2)*v, r = .54+.124*(y-.27)/.36;
      return { p: [Math.sin(angle)*r*size,y*size,Math.cos(angle)*r*size], m: [u,v] };
    },gold,[0,.16*size,0]);
    // A wire edge folds back over each tip.
    const hem: V3[] = Array.from({length:7},(_,j) => {
      const t=(j-3)/3, angle=a+t*Math.PI/teeth;
      const y=.356+.278*(1-Math.abs(t))**2, r=.54+.124*(y-.27)/.36;
      return [Math.sin(angle)*r*size,y*size,Math.cos(angle)*r*size];
    });
    on.tube(hem,.026*size,5,gold);
    egg(on,[Math.sin(a)*.665*size,.626*size,Math.cos(a)*.665*size],[.072*size,.078*size,.072*size],gold,7,5);
    egg(on,[Math.sin(a)*.584*size,.392*size,Math.cos(a)*.584*size],[.067*size,.096*size,.067*size], { is: GEM, dye: i === 0 ? ROSE : AQUA, extra: bone },8,5);
  }
}
