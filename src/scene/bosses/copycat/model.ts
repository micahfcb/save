/** The cat: a silver tuxedo cat with a cut-glass ruff, in a top hat, a monocle, a bow tie, and a moustache that is only stuck on. The boss and the hero are made of the same shapes. */
import { DoubleSide, ShaderMaterial, Matrix4, Vector4, type BufferGeometry, type Texture } from "three";
import type { V3 } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { Sewing, dye, type P2, type Style } from "../../worlds/felt/shape.ts";
import { facet, fan } from "../../worlds/mirrors/cut.ts";
import { FAIR } from "../../worlds/mirrors/fair.ts";

/** What a surface is made of. */
export const GLASS = 0, PAW = 1, EYE = 2, FELT = 3, GOLD = 4, SILK = 5, HAIR = 6, CREAM = 7, NOSE = 8, LENS = 9, LAMP = 10, CAPE = 11;
/** Parts that move by themselves. The place of a point is told from the joint. Legs and arms are 1 long, along -y. */
export const BONE = { body: 0, head: 1, legL: 2, legR: 3, footL: 4, footR: 5, armL: 6, armR: 7, handL: 8, handR: 9, eyeL: 10, eyeR: 11, browL: 12, browR: 13, hat: 14, lens: 15, bow: 16, lip: 17, tail: 18, cream: 19, mirror: 20, /** Boss: the two posts of the pane. Hero: the first is his cape. */ postL: 21, postR: 22 } as const;
export const BONES = 23;
/** Meters at size 1: the middle of the head over the bottom of the body, and its three radii. */
export const HEAD = { y: 1.50, x: 0.90, h: 0.74, z: 0.74 };
export const POST = 4.3;
const WHITE = [1, 1, 1], PLUM = dye("#130f29"), INK = dye("#150b20"), RUBY = dye("#c70943"), PINK = dye("#ff6592"), GILT = [1, 0.58, 0.10], CURL = dye("#1b0d16");
const of = (is: number, bone: number, color: readonly number[] = WHITE): Style => ({ is, dye: color, extra: bone }), id = () => new Matrix4();
const shift = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z);
/** A ball that may be a little square: `p` 1 is round, less is fuller. */
const ball = (on: Sewing, n: number, style: Style, sx: number, sy = sx, sz = sx, p = 1) => { const f = (v: number) => Math.sign(v) * Math.abs(v) ** p, m = Math.ceil(n * 0.6); return on.surface(n, m, (u, v) => { const a = u * 6.28319, b = (v - 0.5) * Math.PI; return { p: [f(Math.cos(a)) * f(Math.cos(b)) * sx, f(Math.sin(b)) * sy, f(Math.sin(a)) * f(Math.cos(b)) * sz], m: [u, v] }; }, style); };

/** A ring that stands upright and looks along +z. */
const ring = (on: Sewing, rx: number, ry: number, thick: number, n: number, style: Style) => on.surface(n, n > 14 ? 7 : 5, (u, v) => { const a = u * 6.28319, b = v * 6.28319, q = Math.cos(b) * thick; return { p: [Math.cos(a) * (rx + q), Math.sin(a) * (ry + q), Math.sin(b) * thick], m: [Math.cos(b), a] }; }, style, [0, 0, 0], true);

function cat(on: Sewing, fine: boolean): void {
  const n = fine ? 10 : 7;
  // Tapered waistcoat with a stiff V collar. The mirror lapels meet at its single button.
  const coat = of(GLASS, BONE.body);
  on.place(id(), false).lathe([[0, .02], [.56, .03], [.82, .13], [.89, .32], [.87, .64], [.914, .95], [.76, 1.12], [.41, 1.31], [0, 1.32]], fine ? 22 : 14, coat);
  on.place(shift(0, .28, .89), false); ball(on, 6, of(GOLD, BONE.body, GILT), .093, .093, .054);
  for (const f of [-1, 1]) {
    const at = (x: number, y: number, z: number): V3 => [x * f, y, z];
    on.place(id(), false);
    facet(on, at(.5, 1.16, .72), at(.82, 1.32, .51), at(.64, .67, .74), at(.06, .32, .92), of(GOLD, BONE.body, GILT));
    facet(on, at(.52, 1.12, .76), at(.77, 1.25, .58), at(.59, .72, .81), at(.10, .38, .95), of(FELT, BONE.body, PLUM));
  }
  // Squared-off cheeks. A high, swept ear and two knife-cut tufts on each side.
  const silver = of(GLASS, BONE.head), black = of(FELT, BONE.head, PLUM);
  on.place(id(), false); ball(on, fine ? 26 : 18, silver, HEAD.x, HEAD.h, HEAD.z, .82);
  for (const f of [1, -1]) {
    const pt = (x: number, y: number, z: number): V3 => [x * f, y, z];
    const rim = [pt(.24, .52, .18), pt(.98, 1.21, .02), pt(1.04, .98, .02), pt(.93, .13, .11)];
    const centre = pt(.71, .54, .355);
    for (let i = 0; i < 4; i++) {
      const a = rim[i], b = rim[(i + 1) % 4];
      facet(on, a, b, centre, centre, i === 2 ? silver : black);
      facet(on, a, b, pt(.66, .50, -.39), pt(.66, .50, -.39), silver);
    }
    facet(on, pt(.45, .54, .37), pt(.93, 1.04, .145), pt(.81, .28, .36), pt(.64, .31, .42), of(NOSE, BONE.head, PINK));
    for (const j of [0, 1]) {
      const tip = pt(1.21 - .075 * j, .20 - .36 * j, .135), a = pt(.53, .21 - .25 * j, .44), b = pt(.54, -.21 - .33 * j, .4);
      facet(on, a, tip, b, b, silver);
      facet(on, a, tip, pt(.64, .05 - .17 * j, -.38), a, silver);
      facet(on, b, tip, pt(.64, .05 - .17 * j, -.38), b, silver);
    }
    on.place(shift(f * 0.17, -0.15, 0.70), false); ball(on, fine ? 14 : 8, of(PAW, BONE.head), 0.23, 0.155, 0.15);
    for (const i of fine ? [-1, 0, 1] : [-0.6, 0.6]) on.place(id(), false).tube([[f * 0.30, -0.12 + i * 0.05, 0.77], [f * 0.75, -0.06 + i * 0.13, 0.84], [f * 1.22, -0.10 + i * 0.24, 0.72]], (k) => 0.026 - 0.017 * k, 4, of(GOLD, BONE.head, GILT));
  }
  on.place(shift(0, -0.03, 0.84), false); ball(on, fine ? 10 : 7, of(NOSE, BONE.head, PINK), 0.105, 0.075, 0.07);
  // Legs, arms, paws.
  const steps = fine ? 5 : 4, line = (a: number, b: number): P2[] => Array.from({ length: steps + 1 }, (_, i) => [a + (b - a) * i / steps, -i / steps]);
  for (const f of [0, 1]) {
    on.place(id(), false).lathe(line(0.24, 0.19), n, of(GLASS, BONE.legL + f)).lathe(line(0.17, 0.14), n, of(GLASS, BONE.armL + f)); on.place(shift(0, 0.0, 0.12), false); ball(on, fine ? 12 : 8, of(PAW, BONE.footL + f), 0.30, 0.17, 0.40); if (fine) for (const i of [-1, 0, 1]) { on.place(shift(i * 0.14, -0.01, 0.46), false); ball(on, 7, of(PAW, BONE.footL + f), 0.10, 0.10, 0.10); }
    on.place(shift(0, -0.10, 0), false); ball(on, fine ? 13 : 8, of(PAW, BONE.handL + f), 0.22, 0.23, 0.20); on.place(shift(0, -0.13, 0.17), false); ball(on, fine ? 8 : 6, of(NOSE, BONE.handL + f, PINK), 0.10, 0.09, 0.05);
    // A huge eye and a brow.
    on.place(id(), false); ball(on, fine ? 18 : 13, of(EYE, BONE.eyeL + f), 0.319, 0.355, 0.21); on.place(id(), false).tube(smoothLine([[-0.24, -0.03, 0], [-0.08, 0.05, 0.03], [0.10, 0.05, 0.03], [0.25, -0.05, 0]], fine ? 3 : 1), (k) => 0.020 + 0.064 * Math.sin(k * Math.PI), fine ? 7 : 5, of(HAIR, BONE.browL + f, INK));
  }
  // Sweep a continuous ribbon frame along the hook. The curl never twists as it reaches level.
  const curve = smoothLine([[0, 0, 0], [.20, .18, -.44], [.76, .31, -.53], [1.28, .52, -.48], [1.45, .96, -.37], [1.45, 1.36, -.31], [1.19, 1.45, -.30], [1.11, 1.25, -.29], [1.22, 1.18, -.29]], fine ? 4 : 2);
  on.place(id(), false).surface(curve.length - 1, fine ? 8 : 5, (u, v) => {
    const t = u * (curve.length - 1), i = Math.max(0, Math.min(curve.length - 2, Math.floor(t))), a = curve[i], b = curve[i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1], w = .159 - .072 * u, k = 6.283185 * v;
    const vec = (j: number) => {
      const from = curve[Math.max(0, j - 1)], to = curve[Math.min(j + 1, curve.length - 1)];
      return Math.atan2(to[1] - from[1], to[0] - from[0]);
    };
    const root = vec(i), gap = vec(i + 1) - root, ang = root + (t - i) * Math.atan2(Math.sin(gap), Math.cos(gap));
    return { p: [a[0] + dx * (t - i) + w * Math.cos(k) * Math.sin(ang), a[1] + dy * (t - i) - w * Math.cos(k) * Math.cos(ang), a[2] + (b[2] - a[2]) * (t - i) + w * Math.sin(k)], m: [u, v] };
  }, of(GLASS, BONE.tail), [0, 0, 0], true);
  on.place(shift(1.22, 1.18, -.29), false); ball(on, 6, of(GOLD, BONE.tail, GILT), .094);
}
/** A line through these points without corners. */
const smoothLine = (line: V3[], n = 3): V3[] => Array.from({ length: (line.length - 1) * n + 1 }, (_, i): V3 => { const k = Math.min(line.length - 2, Math.floor(i / n)), t = i / n - k, a = line[Math.max(0, k - 1)], b = line[k], c = line[k + 1], d = line[Math.min(line.length - 1, k + 2)]; return [0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)) as V3; });
const THICK = [0.05, 0.105, 0.095, 0.066, 0.050, 0.042, 0.034, 0.020], thick = (q: number) => { const i = Math.min(6, Math.floor(q)); return THICK[i] + (THICK[i + 1] - THICK[i]) * (q - i); };
/** His four fine things, and the cream on his face. */
function finery(on: Sewing, fine: boolean, hero = false): void {
  if (!hero) {
    const g = fine ? 18 : 12, h = BONE.hat, gilt = of(GOLD, h, GILT), black = of(FELT, h, PLUM);
    on.place(id(), false).lathe([[0, 0], [.80, 0], [.86, .047], [.84, .095], [.50, .10], [.48, .27], [.61, .85], [.63, .92], [.60, .96], [0, .96]], g,
      (i)=> i === 4 ? of(SILK, h, RUBY) : i === 1 || i === 6 ? gilt : black);
    on.place(shift(-.16, .14, .535, -.35, -.15, .13), false);
    fan(on, .53, gilt, black, of(SILK, h, RUBY), 5);
    // The lens has its place around the eye, with a chain down to the bow.
    const r = 0.34, k = fine ? 22 : 14; on.place(id(), false); ring(on, r, r * 1.08, 0.050, k, of(GOLD, BONE.lens, GILT)); on.surface(fine ? 16 : 10, 1, (u, v) => ({ p: [Math.cos(u * 6.2832) * r * v, Math.sin(u * 6.2832) * r * 1.08 * v, 0.05 * (1 - v)], m: [u, v] }), of(LENS, BONE.lens), [0, 0, -1]).tube([[r * 0.9, -0.12, 0], [r + 0.16, -0.38, -0.05], [r + 0.10, -0.72, -0.16]], 0.018, 4, of(GOLD, BONE.lens, GILT));
  }
  // Two folded ruby wings and a cut stone at the knot.
  for (const f of [1, -1]) {
    const pt = (x: number, y: number, z: number): V3 => [f * x, y, z], bow = of(SILK, BONE.bow, RUBY);
    on.place(id(), false);
    for (const q of [1, -1]) {
      facet(on, pt(.06, 0, .06), pt(.70, 0, .16), pt(.74, q * .35, .05), pt(.08, q * .11, 0), bow);
      facet(on, pt(.70, 0, .16), pt(.74, q * .35, .05), pt(.73, q * .32, -.14), pt(.69, 0, -.19), bow);
      facet(on, pt(.08, q * .11, 0), pt(.74, q * .35, .05), pt(.73, q * .32, -.14), pt(.06, q * .10, -.065), bow);
      facet(on, pt(.55, 0, .17), pt(.60, 0, .17), pt(.64, q * .30, .078), pt(.59, q * .28, .078), of(GOLD, BONE.bow, GILT));
    }
  }
  on.place(shift(0, 0, .1, 0, 0, .7854), false).block(.27, .27, .24, .055, of(GOLD, BONE.bow, GILT));
  if (hero) return;
  // A moustache with two curls.
  for (const f of [1, -1]) on.place(id(), false).tube(fine ? smoothLine([[0, 0.02, 0.03], [f * 0.13, -0.03, 0.05], [f * 0.30, -0.06, 0.0], [f * 0.48, -0.01, -0.08], [f * 0.60, 0.10, -0.14], [f * 0.58, 0.21, -0.14], [f * 0.49, 0.21, -0.11], [f * 0.49, 0.13, -0.09]]) : [[0, 0.02, 0.03], [f * 0.13, -0.03, 0.05], [f * 0.30, -0.06, 0.0], [f * 0.48, -0.01, -0.08], [f * 0.60, 0.10, -0.14], [f * 0.58, 0.21, -0.14], [f * 0.49, 0.21, -0.11], [f * 0.49, 0.13, -0.09]], (q) => thick(q * 7), fine ? 7 : 5, of(HAIR, BONE.lip, CURL));
}
function cream(on: Sewing, fine: boolean): void {
  // A mask of whipped cream: lumps over the face, two of them where the eyes are, and a peak.
  const s = of(CREAM, BONE.cream), n = fine ? 10 : 6, z = (x: number, y: number) => 0.72 * Math.sqrt(Math.max(0.05, 1 - (x / 1.0) ** 2 - (y / 0.9) ** 2)); for (const [x, y, r] of [[0, 0.12, 0.38], [0.36, 0.22, 0.30], [-0.36, 0.22, 0.30], [0.30, -0.10, 0.27], [-0.30, -0.10, 0.27], [0, -0.20, 0.28], [0.58, 0.05, 0.20], [-0.58, 0.05, 0.20], [0.16, 0.46, 0.22], [-0.20, 0.47, 0.20], [0.44, -0.30, 0.16], [-0.47, -0.32, 0.18]]) { on.place(shift(x, y, z(x, y)), false); ball(on, n, s, r, r * 0.9, r * 0.6); }
  on.place(shift(0.05, 0.46, 0.62, 0, 0.5), false).lathe([[0.42, -0.08], [0.36, 0.10], [0.20, 0.30], [0.12, 0.40], [0, 0.52]], fine ? 14 : 9, s); on.place(shift(0.10, 0.96, 0.92), false); ball(on, fine ? 10 : 7, of(NOSE, BONE.cream, dye("#c01f35")), 0.13);
}
/** The handle and silver crescent return the light through a gold fan. */
function handMirror(on: Sewing, fine: boolean): void {
  const b = BONE.mirror, gold = of(GOLD, b, GILT), r = .42, k = fine ? 16: 10;
  on.place(shift(0, .78, 0), false);
  ring(on, r, r * 1.12, .068, k, gold);
  on.surface(k, 1, (u, v) => ({ p: [Math.cos(u * 6.2832) * r * v, Math.sin(u * 6.2832) * r * 1.12 * v, .025], m: [u, v] }), of(LAMP, b, [.62, .88, 1]), [0, 0, -1]);
  on.place(id(), false).lathe([[.11, -.23], [.06, -.12], [.06, .23], [.14, .31]], 6, gold);
  on.place(shift(0, 1.20, 0), false); fan(on, .32, gold, of(FELT, b, PLUM), of(SILK, b, RUBY), 5);
}
export function drawBoss(fine: boolean): BufferGeometry {
  const on = new Sewing(), g = fine ? 10 : 6; cat(on, fine); finery(on, fine); cream(on, fine); handMirror(on, fine);
  for (const f of [0, 1]) { const b = BONE.postL + f; on.place(id(), false).lathe([[0.50, 0], [0.50, 0.18], [0.30, 0.34], [0.20, 0.5], [0.18, POST - 0.5], [0.34, POST - 0.3], [0.34, POST - 0.12], [0, POST]], g, (i) => of(i === 3 ? FELT : GOLD, b, i === 3 ? PLUM : GILT)); on.place(shift(0, POST + 0.26, 0), false); fan(on, .73, of(GOLD, b, GILT), of(FELT, b, PLUM), of(SILK, b, RUBY)); on.lathe([[0, -.31], [.27, 0], [0, .32]], 6, of(LAMP, b, [1, .72, .35])); }
  return on.done();
}
/** The hero has a cape and stars, the bow tie, and the hand mirror for his power. */
export function drawHero(fine: boolean): BufferGeometry {
  const on = new Sewing(); cat(on, fine); finery(on, fine, true); handMirror(on, fine); const b = BONE.postL, violet = dye("#900873");
  // It lies over his round back: the line of the back, a little outside of it.
  const back = (v: number) => 0.10 + 0.61 * Math.sin(Math.min(1, v * 2.3) * 1.5708); on.place(id(), false).surface(fine ? 14 : 8, fine ? 12 : 8, (u, v) => { const x = (u - 0.5) * 2, wide = 0.46 + 0.56 * v ** 0.7; return { p: [x * wide, -v * 1.12 - 0.11 * x * x * v + .09 * Math.cos(x * 9.42) * v * v, -back(v) - 0.05 * Math.cos(x * 9) * v * v + 0.50 * x * x * Math.min(1, v * 2.3) * (1 - 0.35 * v)], m: [x, v] }; }, of(CAPE, b, violet), [0, -0.8, 4]);
  star(on, new Matrix4().makeRotationY(Math.PI).multiply(new Matrix4().makeRotationX(-0.12)).setPosition(0, -0.62, -0.80), 0.30, of(GOLD, b, GILT)); star(on, shift(0, 0.40, .956, 0, 0.18), 0.27, of(GOLD, BONE.body, GILT)); return on.done();
}
function star(on: Sewing, at: Matrix4, r: number, style: Style): void { on.place(at, false).surface(10, 1, (u, v) => { const a = u * Math.PI * 2 + Math.PI / 2, q = Math.round(u * 10) % 2 ? 0.48 : 1; return { p: [Math.cos(a) * r * q * v, Math.sin(a) * r * q * v, (1 - v) * r * 0.3], m: [u, v] }; }, style, [0, 0, -r]); }

export const catUniforms = () => ({
  uBone: { value: Array.from({ length: BONES }, () => new Matrix4()) },
  /** How much legs and arms bend, out to the side (x) and forward (z): legL, legR, armL, armR. Then the tail: how far it swings to the side. */
  uBend: { value: Array.from({ length: 5 }, () => new Vector4()) },
  /** x: how dizzy, y: step of time, z: how brightly the hand mirror burns, w: how much light is in his glass. */
  uLook: { value: new Vector4(0, 0, 0.6, 0) },
  /** Mouth: half its width, how much it smiles, how far it is open, how crooked. */
  uMouth: { value: new Vector4(0.4, 0.8, 0, 0) },
  /** Where the eyes look: x, y. z: how wide the slits of the pupils are. */
  uGaze: { value: new Vector4(0, 0, 0.4, 0) },
  /** How far the lids are down, left and right, and how they slant. */
  uLids: { value: new Vector4(0.2, 0.2, 0.3, 0) },
  /** Heroes only: x he plays for the bad guys, y he is in danger. z: 1 he is the twin out of the mirror, all light. */
  uBad: { value: new Vector4() },
  uGrain: { value: null as Texture | null },
});
export type CatUniforms = ReturnType<typeof catUniforms>;

const VERTEX = /* glsl */ `
${SHADE}
attribute vec2 aMeter, aKind; attribute vec4 aTint; varying vec3 vW, vN, vL; varying vec2 vM; varying vec4 vTint; varying vec2 vKind; uniform mat4 uBone[${BONES}]; uniform vec4 uBend[5];
void main() {
  vec3 p = position, n = normal; int bone = int(aKind.y + .5); vL = p; vM = aMeter; vTint = aTint; vKind = aKind; mat4 m = uBone[bone];
  if (bone == ${BONE.legL} || bone == ${BONE.legR} || bone == ${BONE.armL} || bone == ${BONE.armR}) { vec4 bend = uBend[bone < 4 ? bone - 2 : bone - 4]; p = (m * vec4(p, 1.)).xyz + bend.xyz * sin(-p.y * 3.1416); n = mat3(m) * n; }
  else { if (bone == ${BONE.tail}) { float k = clamp(p.y / 1.3, 0., 1.); p.x += uBend[4].x * k * k; } p = (m * vec4(p, 1.)).xyz; vec3 l = vec3(dot(m[0].xyz, m[0].xyz), dot(m[1].xyz, m[1].xyz), dot(m[2].xyz, m[2].xyz)); n = mat3(m) * (n / max(l, vec3(1e-5))); }
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAGMENT = (hero: boolean) => /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${FAIR}
uniform sampler2D uGrain; varying vec3 vW, vN, vL; varying vec2 vM; varying vec4 vTint; varying vec2 vKind; uniform vec4 uLook, uMouth, uGaze, uLids, uBad;
void main() {
  ${hero ? "" : "shadeNear(vW);"}
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), extra = vec3(0.), albedo = vTint.rgb; if (dot(n, v) < 0.) n = -n; float is = vKind.x, open = vTint.a, gloss = .5, tight = 26.; int bone = int(vKind.y + .5); vec3 r = reflect(-v, n); float face = max(dot(n, v), 0.), edge = 1. - face; edge *= edge * (.5 + .5 * edge);
  if (is < 1.5) {
    // Silvered facets. Each one reflects a different slice of the fair. Broad
    // windows of light and their colored edges survive down to portrait size.
    vec3 q = mat3(viewMatrix) * n;
    float side = abs(vL.x), blade = floor((side + vL.y * .23) * 4. + .2);
    float seam = abs(fract((side + vL.y * .23) * 4. + .2) - .5);
    float strip = q.x * .54 + q.y * .29 + .085 * blade * sign(vL.x);
    vec3 silver = vec3(.29,.42,.61), blue = vec3(.012,.030,.092), gold = vec3(1.,.52,.08);
    float frost = 0., tux = 0., foil = .0;
    if (is > .5) frost = 1.;
    else if (bone == ${BONE.head}) {
      // A dark domino and silver widow's peak frame the grin.
      float blaze = .21 - vL.y * .44 + max(.0,-vL.y) * 1.15;
      frost = (1. - smoothstep(blaze, blaze+.055,side)) * step(.0,vL.z);
      tux = smoothstep(-.28,-.21,vL.y + side*.12) * (1. - smoothstep(.59,.72,vL.y)) * (1. - frost);
      float ray = abs(vL.y - .42 - abs(vL.x)*.60);
      foil = max((1.-smoothstep(.013,.040,ray))*step(.26,side),
         (1.-smoothstep(.085,.12,abs(vL.y-.53)+side*.86))*step(.2,vL.z));
    } else if (bone == ${BONE.body}) {
      frost = 1. - smoothstep(.00,.035,side - .76*(vL.y-.30));
      frost *= step(.0,vL.z); tux = 1. - frost;
    } else if (bone == ${BONE.tail}) {
      float ring = abs(fract(vM.x*6.2)-.5);
      tux = smoothstep(.08,.20,ring);
      foil = smoothstep(.39,.45,ring);
    } else {
      tux = .86; frost = 1.-smoothstep(-.83,-.76,vL.y);
      foil = 1.-smoothstep(.036,.062,abs(vL.y+.71));
    }
    vec3 prism = mix(vec3(.06,.77,1.),vec3(1.,.18,.52),smoothstep(-.18,.25,strip));
    vec3 reflection = fairAt(vW,normalize(r + vec3(.085*blade*sign(vL.x),.0,.0)),.30);
    float band = abs(fract(strip+.24)-.5);
    float glint = 1. - smoothstep(.035,.064,band);
    float split = 1. - smoothstep(.014,.043,abs(band-.098));
    float cut = smoothstep(.38,.485,seam) * smoothstep(.4,.84,side);
    float glossiness = (1.-.61*frost)*(1.-.79*tux);
    albedo = mix(mix(silver,blue,tux),vec3(.71,.84,.98),frost);
    extra = ((.52+edge)*reflection + glint*vec3(.69,.91,1.) + prism*(split*.46+cut*.50)) * glossiness;
    extra += edge * mix(vec3(.40,.80,1.4),prism,.52) * (.75+glossiness) + (.37+1.4*edge)*uLook.w;
    albedo = mix(albedo,gold,foil); extra += gold*.41*foil;
    gloss = .4 + glossiness; tight = 96.;
  }
  else if (is < 2.5) {
    vec3 q = vec3(vL.x / .319, vL.y / .355, vL.z / .21); bool left = bone == ${BONE.eyeL}; float lid = left ? uLids.x : uLids.y, slant = (left ? 1. : -1.) * uLids.z, cut = 1. - 2. * lid + slant * q.x, px = fwidth(q.y) + .01, shut = smoothstep(cut - px, cut + px, q.y);
    vec2 c = q.xy - uGaze.xy * .40; float d = length(c); albedo = vec3(.93, .93, .88);
    if (uLook.x > .5) { float a = atan(c.y, c.x), s = fract(d * 2.1 - a / 6.283 - uLook.y * (left ? 1.3 : -1.3)); albedo = mix(albedo, vec3(.12, .05, .20), smoothstep(.42 - px, .42 + px, abs(s - .5) * 2.) * step(d, .92)); }
    else { vec3 iris = mix(vec3(1.,.67,.025), vec3(.98,.25,.035), smoothstep(-.4, .5, c.y)); albedo = mix(albedo, iris, 1. - smoothstep(.68 - px, .68 + px, d)); albedo *= 1. - .5 * smoothstep(.56, .68, d) * (1. - smoothstep(.68, .72, d)); float slit = length(vec2(c.x / max(uGaze.z, .05), c.y / .60)); albedo = mix(albedo, vec3(.012, .008, .02), 1. - smoothstep(1. - px * 2., 1. + px * 2., slit)); extra += vec3(1.3) * (1. - smoothstep(.13, .13 + px, length(c - vec2(-.20, .26)))) * (1. - shut); }
    albedo = mix(albedo, vec3(.075,.095,.22), shut); albedo *= 1. - .5 * (1. - smoothstep(0., .18, abs(q.y - cut))) * (1. - shut) * step(q.y, cut) * step(.02, lid); gloss = mix(2.4, .8, shut); tight = 150.; extra += fairAt(vW, r, .2) * edge * .5; }
  else if (is < 3.5) { albedo *= .75 + .5 * texture2D(uGrain, vM * 1.4).g; gloss = .06; extra = albedo * edge * 1.6; }
  else if (is < 4.5) { albedo *= .30; extra = vTint.rgb * (fairAt(vW, r, .5) * 1.35 + uKeyColor * .22); gloss = 1.6; tight = 40.; }
  else if (is < 5.5) { n = normalize(n + (texture2D(uGrain, vM * .3).rgb - .5) * .25); albedo *= .85; extra = vTint.rgb * uKeyColor * .30 * pow(max(1. - abs(dot(normalize(uKey + v), n) - .72) * 2.2, 0.), 2.); gloss = .8; tight = 14.; }
  else if (is < 6.5) { albedo *= .8 + .5 * sin(vM.y * 60.) * .3; gloss = .7; tight = 18.; extra = albedo * edge; }
  else if (is < 7.5) { albedo = vec3(.96, .90, .80); extra = vec3(.16, .13, .11); gloss = .35; tight = 20.; }
  else if (is < 8.5) { gloss = 1.4; tight = 60.; extra = fairAt(vW, r, .4) * (.05 + .4 * edge); }
  else if (is < 9.5) { float s = vL.x * .8 + vL.y * .6, rim = length(vL.xy / vec2(.34, .367)); if (!(abs(s - .19) < .026 || abs(s - .25) < .012 || (rim > .80 && rim < .87 && vL.x < .05))) discard; albedo = vec3(.8, .85, 1.); extra = vec3(.8, .85, 1.); gloss = 3.; tight = 120.; }
  else if (is < 10.5) { extra = vTint.rgb * (bone == ${BONE.mirror} ? .35 + uLook.z * 3. : 2.6); if (bone == ${BONE.mirror}) {
    float pane = vL.x*.8 + vL.y*.6;
    float cut = smoothstep(.035,.06,abs(pane-.5)) * smoothstep(.02,.04,abs(pane-.39));
    float shine = clamp(uLook.z,0.,1.);
    albedo *= .3; extra = mix(vec3(1.5,1.8,2.2),vec3(.08,.39,.74) + .54 * fairAt(vW,r,.10),cut);
    extra += vec3(1.,.85,.61)*shine*shine*2.;
    } gloss = 2.; }
  else { albedo *= .84 + .3 * texture2D(uGrain, vM * .8).g; gloss = .16; tight = 10.; extra = albedo * .10;
    float ray = abs(vM.x) - vM.y*.57;
    float trim = max(1.-smoothstep(.023,.052,abs(ray-.17)),smoothstep(.89,.94,vM.y));
    albedo = mix(albedo,vec3(1.,.52,.07),trim); ${hero ? "// One more hit, and he is turned: a tear right through the cape.\n    if (uBad.y > .5) { float y = vM.y * 5.5, k = abs(fract(y) - .5) * 2., off = abs(vM.x - .10 - .34 * (k - .5) - .10 * step(1., mod(y, 2.))), wide = .10 * smoothstep(.02, .3, vM.y) * (1. - smoothstep(.80, .97, vM.y)); albedo = mix(albedo, vec3(.95, .92, .82), 1. - smoothstep(wide * .9, wide, off)); albedo = mix(albedo, vec3(.05, .02, .05), 1. - smoothstep(wide * .45, wide * .55, off)); }" : ""} }
  // The mouth is cut into the front of the head: a wide grin with small teeth, one of them of gold.
  if (is < .5 && bone == ${BONE.head} && vL.z > .20) {
    vec2 q = vL.xy - vec2(0., -.373); float wide = uMouth.x, x = q.x / wide, in_ = 1. - x * x, px = fwidth(q.y) + .004;
    if (in_ > 0.) {
      float mid = uMouth.y * .22 * (x * x - .35) + uMouth.w * x * .12, lift = sqrt(in_), up = mid + (.030 + uMouth.z * .10) * lift, down = mid - (.036 + uMouth.z * .27) * lift, hole = smoothstep(down - px, down + px, q.y) * (1. - smoothstep(up - px, up + px, q.y));
      vec3 dark = vec3(.10, .012, .040); if (uMouth.z > .10) { dark = mix(dark, vec3(.85, .24, .34), smoothstep(0., px * 2., (down + uMouth.z * .13 * lift) - q.y - .02 * x * x)); float edge_ = up - .075 - .03 * uMouth.z, teeth = smoothstep(edge_ - px, edge_ + px, q.y); vec3 tooth = floor(q.x * 7.) == 1. ? vec3(1.2, .72, .16) : vec3(.93, .91, .84); tooth *= 1. - .6 * (1. - smoothstep(.004, .012, abs(fract(q.x * 7. + .5) - .5) / 7.)); dark = mix(dark, tooth, teeth); }
      albedo = mix(albedo, dark, hole); extra *= 1. - hole * .9; gloss = mix(gloss, .4, hole); }
  }
  ${hero ? `
  // Glass has cracks. They are white, and run over his back.
  if (uBad.y > .5 && is < 1.5) { vec2 q = vec2(atan(vL.x, -vL.z), vL.y) * 1.5; float a = abs(q.x * .8 + .34 * sin(q.y * 3.1) + .18 * sin(q.y * 7.7)), b = abs(q.y * .7 - .5 * q.x - .5 + .2 * sin(q.x * 6.)), c = abs(q.y * .5 + .8 * q.x - .2 + .15 * sin(q.y * 9.)); float tear = 1. - smoothstep(.02, .05, min(a, min(b, c))); albedo = mix(albedo, vec3(.95), tear); extra += vec3(.5) * tear; }
  { vec3 bad = vec3(dot(albedo, vec3(.3, .5, .2)) + .06) * vec3(.60, .34, .95); albedo = mix(albedo, bad, uBad.x * .85); extra = mix(extra, vec3(dot(extra, vec3(.3, .5, .2))) * vec3(.55, .30, .85), uBad.x * .85); if (bone == ${BONE.head} && is < .5) { float band = smoothstep(.0, .02, vL.y - .02) * (1. - smoothstep(.34, .36, vL.y)); albedo = mix(albedo, vec3(.02, .014, .045), uBad.x * band); extra *= 1. - .9 * uBad.x * band; } }
  if (uBad.z > .01) { extra += (vec3(.45, .62, 1.3) * (.35 + 2.2 * edge)) * uBad.z; if (shadeGrain(gl_FragCoord.xy) > 1.15 - uLook.w) discard; }` : ""}
  vec3 halfway = normalize(uKey + v), col = (albedo * shadeLight(vW, n) + extra + gloss * uKeyColor * pow(max(dot(n, halfway), 0.), tight) * .34) * open + uRimColor * edge * ${hero ? ".45" : ".30"} * clamp(dot(n, uKey) * .75 + .5, 0., 1.);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const catMaterial = (own: CatUniforms, kind: "boss" | "hero") => new ShaderMaterial({ name: `glass cat ${kind}`, side: DoubleSide, uniforms: { ...look, ...own }, vertexShader: VERTEX, fragmentShader: FRAGMENT(kind === "hero") });
