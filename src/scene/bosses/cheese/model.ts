/** Big Cheese: a wedge of cheese that stands on its tip, so he is all chest. The brown rind on top is his flat haircut, with a helmet on it that is far too small. Shoulders as wide as a door, shorts, a gum shield, and under the shorts underpants with hearts. The boss and the hero are made of the same shapes. */
import { DoubleSide, Matrix4, ShaderMaterial, Vector4, type BufferGeometry, type Texture } from "three";
import type { V3 } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { Sewing, dye, type P2, type Style } from "../../worlds/felt/shape.ts";
import { WOOL } from "../../worlds/snowbowl/wool.ts";

/** What a surface is made of. */
export const CHEESE = 0, SHELL = 1, EYE = 2, PAD = 3, CLOTH = 4, SOCK = 5, SHOE = 6, GLOVE = 7, HAIR = 8, METAL = 9, CAPE = 10, GUM = 11, STAR = 12, POM = 13;
/** Parts that move by themselves. The place of a point is told from the joint. Legs and arms are 1 long, along -y. */
export const BONE = { body: 0, legL: 1, legR: 2, footL: 3, footR: 4, armL: 5, armR: 6, handL: 7, handR: 8, eyeL: 9, eyeR: 10, browL: 11, browR: 12, helmet: 13, padL: 14, padR: 15, shorts: 16, gum: 17, cape: 18 } as const;
export const BONES = 19;
/** Height of the wedge at size 1. */
export const TALL = 2.15;
const CREAM = dye("#f1e6d0"), PLUM = dye("#6a2f8f"), DEEP = dye("#3d1a58"), INK = dye("#3a1c10"), GOLD = [1, 0.66, 0.16], WHITE = [1, 1, 1];
const of = (is: number, bone: number, color: readonly number[] = WHITE): Style => ({ is, dye: color, extra: bone }), id = () => new Matrix4();
const shift = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z), clamp = (x: number) => Math.max(0, Math.min(1, x));
const pow = (v: number, p: number) => Math.sign(v) * Math.abs(v) ** p;
const ball = (on: Sewing, n: number, style: Style, sx: number, sy = sx, sz = sx, p = 1) => on.surface(n, Math.ceil(n * 0.6), (u, v) => { const a = u * 6.28319, b = (v - 0.5) * Math.PI; return { p: [pow(Math.cos(a), p) * pow(Math.cos(b), p) * sx, pow(Math.sin(b), p) * sy, pow(Math.sin(a), p) * pow(Math.cos(b), p) * sz], m: [u, v] }; }, style);
/** Half the width and half the depth of the wedge at a height from 0 to 1. Its corners are round. */
export function wedge(k: number): [number, number] { const v = clamp(k), end = Math.sqrt(clamp(1 - (1 - clamp(v / 0.10)) ** 2)) * Math.sqrt(clamp(1 - clamp((v - 0.93) / 0.07) ** 2)), lip = v > 0.86 ? 0.045 : 0; return [(0.27 + 1.10 * v ** 0.92 + lip) * Math.max(0.02, end ** 0.55), (0.32 + 0.32 * v + lip) * Math.max(0.02, end ** 0.55)]; }
/** A point on its skin, `out` meters outside of it. */
function skin(u: number, k: number, out = 0): V3 { const a = u * 6.28319, [w, d] = wedge(k), c = Math.cos(a), s = Math.sin(a); return [pow(c, 0.42) * (w + out), k * TALL, pow(s, 0.42) * (d + out)]; }
const smoothLine = (line: V3[], n = 3): V3[] => Array.from({ length: (line.length - 1) * n + 1 }, (_, i): V3 => { const k = Math.min(line.length - 2, Math.floor(i / n)), t = i / n - k, a = line[Math.max(0, k - 1)], b = line[k], c = line[k + 1], d = line[Math.min(line.length - 1, k + 2)]; return [0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)) as V3; });

function figure(on: Sewing, fine: boolean, team: readonly number[]): void {
  const n = fine ? 12 : 7;
  on.place(id(), false).surface(fine ? 40 : 24, fine ? 22 : 12, (u, v) => ({ p: skin(u, v), m: [u, v] }), of(CHEESE, BONE.body), [0, 1, 0]);
  // His nose is a ball of cheese.
  on.place(shift(0, 1.17, 0.62), false); ball(on, fine ? 16 : 10, of(CHEESE, BONE.body), 0.21, 0.185, 0.21);
  const steps = fine ? 8 : 5, line = (a: number, b: number): P2[] => Array.from({ length: steps + 1 }, (_, i) => [a + (b - a) * i / steps, -i / steps]);
  for (const f of [0, 1]) {
    on.place(id(), false).lathe(line(0.20, 0.17), n, of(SOCK, BONE.legL + f, team)).lathe(line(0.135, 0.125), n, of(CHEESE, BONE.armL + f)); on.place(shift(0, 0.02, 0.14), false); ball(on, fine ? 14 : 9, of(SHOE, BONE.footL + f, DEEP), 0.27, 0.20, 0.45, 0.85); on.place(shift(0, -0.13, 0.14), false).block(0.50, 0.08, 0.84, 0.03, of(SHOE, BONE.footL + f, CREAM));
    // A fat glove: palm, three fingers and a thumb, with a cuff.
    on.place(shift(0, -0.12, 0), false); ball(on, fine ? 13 : 8, of(GLOVE, BONE.handL + f, CREAM), 0.25, 0.25, 0.21, 0.85); for (const [x, y, z, r] of fine ? [[-0.15, -0.33, 0.04, 0.105], [0, -0.37, 0.05, 0.11], [0.15, -0.33, 0.04, 0.105], [f ? 0.25 : -0.25, -0.10, 0.12, 0.10]] : [[0, -0.33, 0.04, 0.16], [f ? 0.24 : -0.24, -0.10, 0.12, 0.10]]) { on.place(shift(x, y, z), false); ball(on, fine ? 8 : 6, of(GLOVE, BONE.handL + f, CREAM), r, r * 1.2, r); } on.place(shift(0, 0.10, 0), false).lathe([[0.15, -0.09], [0.21, -0.05], [0.21, 0.08], [0.14, 0.10]], n, of(CLOTH, BONE.handL + f, team));
    on.place(id(), false); ball(on, fine ? 18 : 12, of(EYE, BONE.eyeL + f), 0.250, 0.290, 0.17); on.place(id(), false).tube(smoothLine([[-0.34, -0.02, 0], [-0.12, 0.05, 0.03], [0.12, 0.05, 0.03], [0.34, -0.04, 0]], fine ? 3 : 1), (k) => 0.055 + 0.055 * Math.sin(k * Math.PI), fine ? 7 : 5, of(HAIR, BONE.browL + f, INK));
  }
}
/** The shell on his flat top. Its joint is the middle of its opening. With `cage` it has bars before it. */
function helmet(on: Sewing, fine: boolean, main: readonly number[], bar: readonly number[], cage: boolean): void {
  const m = fine ? 28 : 16, low = (s: number) => -0.10 + 0.20 * clamp(s * 1.3) ** 1.5, wide = (s: number) => Math.cos(Math.asin(low(s) / 0.60)) ** 0.9;
  on.place(id(), false).surface(m, fine ? 11 : 6, (u, v) => { const a = u * 6.28319, s = Math.sin(a), b = Math.asin(low(s) / 0.60) * (1 - v) + (Math.PI / 2) * v, c = Math.max(0, Math.cos(b)) ** 0.9; return { p: [Math.cos(a) * c * 0.62, Math.sin(b) * 0.60, Math.sin(a) * c * 0.62], m: [u, v] }; }, of(SHELL, BONE.helmet, main));
  on.tube(Array.from({ length: m }, (_, i): V3 => { const a = i / m * 6.28319, s = Math.sin(a); return [Math.cos(a) * wide(s) * 0.625, low(s), s * wide(s) * 0.625]; }), 0.04, fine ? 6 : 4, of(METAL, BONE.helmet, bar), true);
  on.place(shift(0, 0.63, -0.02), false);
  ball(on, fine ? 13 : 8, of(POM, BONE.helmet, cage ? CREAM : GOLD), 0.155, 0.14, 0.155, 0.78);
  on.place(id(), false);
  if (!cage) return;
  for (const [y, z] of [[-0.10, 0.92], [0.10, 0.84]]) on.tube(smoothLine([[-0.60, 0.04, 0.10], [-0.52, y, 0.60], [-0.22, y, z], [0.22, y, z], [0.52, y, 0.60], [0.60, 0.04, 0.10]], fine ? 4 : 2), 0.042, fine ? 7 : 5, of(METAL, BONE.helmet, bar));
}
/** One shoulder, far too large: a cap over a second cap. */
function shoulder(on: Sewing, fine: boolean, f: number, main: readonly number[], trim: readonly number[], s: number): void {
  const b = f > 0 ? BONE.padL : BONE.padR, cap = (x: number, y: number, rx: number, ry: number, rz: number, color: readonly number[]) => on.place(shift(f * x, y, 0, 0, 0, -f * 0.16), false).surface(fine ? 24 : 14, fine ? 9 : 6, (u, v) => { const a = u * 6.28319, q = v * 1.5708; return { p: [Math.cos(a) * Math.max(0, Math.cos(q)) ** 0.75 * rx, Math.sin(q) * ry - 0.05 * Math.cos(a * 2) * (1 - v), Math.sin(a) * Math.max(0, Math.cos(q)) ** 0.75 * rz], m: [u, v] }; }, of(PAD, b, color));
  cap(0.26 * s, -0.10, 0.88 * s, 0.52 * s, 0.84 * s, main); cap(0.20 * s, 0.10 * s, 0.68 * s, 0.50 * s, 0.68 * s, trim); cap(0.16 * s, 0.24 * s, 0.50 * s, 0.46 * s, 0.52 * s, main);
}
function shorts(on: Sewing, fine: boolean): void {
  on.place(id(), false).surface(fine ? 40 : 24, fine ? 6 : 4, (u, v) => { const k = -0.02 + 0.24 * v, p = skin(u, Math.max(0.10, k), 0.055 + 0.07 * (1 - v)); p[1] = k * TALL; return { p, m: [u, v] }; }, of(CLOTH, BONE.shorts, PLUM), [0, 0.3, 0]); for (const f of [1, -1]) on.place(shift(f * 0.24, 0, 0), false).lathe([[0.27, -0.17], [0.29, -0.15], [0.28, 0.10]], fine ? 16 : 10, of(CLOTH, BONE.shorts, PLUM));
  on.place(id(), false).tube(Array.from({ length: fine ? 32 : 20 }, (_, i) => skin(i / (fine ? 32 : 20), 0.225, 0.05)), 0.055, fine ? 6 : 4, of(METAL, BONE.shorts, CREAM), true);
}
function star(on: Sewing, at: Matrix4, r: number, style: Style): void { on.place(at, false).surface(10, 1, (u, v) => { const a = u * Math.PI * 2 + Math.PI / 2, q = Math.round(u * 10) % 2 ? 0.48 : 1; return { p: [Math.cos(a) * r * q * v, Math.sin(a) * r * q * v, (1 - v) * r * 0.3], m: [u, v] }; }, style, [0, 0, -r]); }
export function drawBoss(fine: boolean): BufferGeometry {
  const on = new Sewing(); figure(on, fine, PLUM); helmet(on, fine, PLUM, CREAM, true); for (const f of [1, -1]) shoulder(on, fine, f, PLUM, CREAM, 1); shorts(on, fine);
  // The gum shield is only seen when it flies away. In his mouth it is painted.
  on.place(id(), false).surface(fine ? 16 : 9, 5, (u, v) => { const a = (u - 0.5) * 3.0, q = v * 6.28319, r = 0.34 + 0.08 * Math.cos(q); return { p: [Math.sin(a) * r, 0.13 * Math.sin(q), Math.cos(a) * r - 0.2], m: [u, v] }; }, of(GUM, BONE.gum, PLUM), [0, 0, 0], true); return on.done();
}
/** The hero: a blue cape and stars, a small helmet without bars, and small shoulders of gold. */
export function drawHero(fine: boolean): BufferGeometry {
  const on = new Sewing(), blue = dye("#2358c4"); figure(on, fine, blue); helmet(on, fine, CREAM, blue, false); for (const f of [1, -1]) shoulder(on, fine, f, blue, GOLD, 0.56);
  const b = BONE.cape, back = (v: number) => 0.66 - 0.02 * v; on.place(id(), false).surface(fine ? 14 : 8, fine ? 12 : 8, (u, v) => { const x = (u - 0.5) * 2, wide = 0.98 - 0.10 * v; return { p: [x * wide, -v * 1.62 - 0.05 * x * x * v, -back(v) - 0.06 * Math.cos(x * 9) * v * v + 0.30 * x * x * (1 - 0.6 * v)], m: [x, v] }; }, of(CAPE, b, blue), [0, -0.8, 4]);
  star(on, new Matrix4().makeRotationY(Math.PI).multiply(new Matrix4().makeRotationX(-0.12)).setPosition(0, -0.74, -0.74), 0.38, of(STAR, b, GOLD)); star(on, shift(0, 0.50, 0.555, 0, -0.10), 0.24, of(STAR, BONE.body, GOLD)); return on.done();
}
export const cheeseUniforms = () => ({
  uBone: { value: Array.from({ length: BONES }, () => new Matrix4()) },
  /** How much legs and arms bend, out to the side (x) and forward (z): legL, legR, armL, armR. */
  uBend: { value: Array.from({ length: 4 }, () => new Vector4()) },
  /** The wedge is soft: how far its tip leans to the side and forward, in meters. z: 1 the gum shield is in his mouth, w: 1 he has no shorts (boss). */
  uSway: { value: new Vector4(0, 0, 1, 0) },
  /** x: how dizzy, y: step of time. */
  uLook: { value: new Vector4() },
  /** Mouth: half its width, how much it smiles, how far it is open, how crooked. */
  uMouth: { value: new Vector4(0.34, 0.8, 0, 0) },
  /** Where the eyes look: x, y. z: how large the pupils are. */
  uGaze: { value: new Vector4(0, 0, 0.4, 0) },
  /** How far the lids are down, left and right, and how they slant. */
  uLids: { value: new Vector4(0.2, 0.2, 0.3, 0) },
  /** Heroes only: x he plays for the bad guys, y he is in danger. */
  uBad: { value: new Vector4() },
  uGrain: { value: null as Texture | null },
});
export type CheeseUniforms = ReturnType<typeof cheeseUniforms>;
const VERTEX = /* glsl */ `
${SHADE}
attribute vec2 aMeter, aKind; attribute vec4 aTint; varying vec3 vW, vN, vL, vX, vY; varying vec2 vM; varying vec4 vTint; varying vec2 vKind; uniform mat4 uBone[${BONES}]; uniform vec4 uBend[4], uSway;
void main() {
  vec3 p = position, n = normal; int bone = int(aKind.y + .5); vL = p; vM = aMeter; vTint = aTint; vKind = aKind; mat4 m = uBone[bone];
  if (bone >= ${BONE.legL} && bone <= ${BONE.armR} && bone != ${BONE.footL} && bone != ${BONE.footR}) { vec4 bend = uBend[bone < 3 ? bone - 1 : bone - 3]; p = (m * vec4(p, 1.)).xyz + bend.xyz * sin(-p.y * 3.1416); n = mat3(m) * n; }
  else { if (bone == ${BONE.body}) { float k = p.y / ${TALL.toFixed(2)}; p.xz += uSway.xy * k * k; } p = (m * vec4(p, 1.)).xyz; vec3 l = vec3(dot(m[0].xyz, m[0].xyz), dot(m[1].xyz, m[1].xyz), dot(m[2].xyz, m[2].xyz)); n = mat3(m) * (n / max(l, vec3(1e-5))); }
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix) * n; vX = mat3(modelMatrix) * m[0].xyz; vY = mat3(modelMatrix) * m[1].xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAGMENT = (hero: boolean) => /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${WOOL}
uniform sampler2D uGrain; varying vec3 vW, vN, vL, vX, vY; varying vec2 vM; varying vec4 vTint; varying vec2 vKind; uniform vec4 uLook, uMouth, uGaze, uLids, uBad, uSway;
float heart(vec2 p) { p.x = abs(p.x); p.y += .25; float a = length(p - vec2(.25, .55)) - .32, b = max(abs(p.x + p.y * .72 - .33) - .42, -p.y * .3 - .15); return p.y > .45 ? a : max(p.x * .80 - p.y * .75 - .03, p.x * .9 + p.y * .2 - .52); }
void main() {
  ${hero ? "" : "shadeNear(vW);"}
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), extra = vec3(0.), albedo = vTint.rgb; if (dot(n, v) < 0.) n = -n; float is = vKind.x, open = vTint.a, gloss = .4, tight = 24.; int bone = int(vKind.y + .5); float face = max(dot(n, v), 0.), edge = 1. - face; edge *= edge;
  if (is < .5) {
    vec4 g = texture2D(uGrain, vL.xy * 1.8 + vL.z * .75);
    albedo = mix(vec3(.79, .245, .026), vec3(.99, .49, .07), smoothstep(.12, 1.7, vL.y)) * (.85 + .26 * g.g);
    extra = albedo * (.07 + .10 * edge); gloss = .07; tight = 9.;
    if (bone == ${BONE.body}) {
      bool front = vL.z > 0.;
      bool nose = length((vL - vec3(0., 1.17, .62)) / vec3(.21, .185, .21)) < 1.06 && vL.z > .52;
      if (nose) albedo *= vec3(1.02, .83, .76);
      float rind = smoothstep(1.84, 1.86, vL.y + .013 * sin(vL.x * 8.));
      float lap = yarn(vL.y - 1.855 + .013 * sin(vL.x * 8.), .025, .012);
      float stitch = stitchDash(vec2((vL.y - 1.889) * 22., (vL.x + vL.z * .65) * 16.));
      albedo = mix(albedo, vec3(.28, .072, .024) * (.79 + .32 * g.g), rind);
      albedo *= 1. - .35 * lap;
      albedo = mix(albedo, vec3(.79, .33, .07), stitch * .76);
      vec3 hole[6]; hole[0] = vec3(-.80, .98, .20); hole[1] = vec3(.86, 1.18, .14); hole[2] = vec3(-1.10, 1.52, .13); hole[3] = vec3(.36, .50, .11); hole[4] = vec3(1.10, 1.66, .085); hole[5] = vec3(-.36, .60, .065);
      // The cut exposes the dark underlay and the thin edge of the orange felt.
      for (int i = 0; i < 6; i++) {
        vec2 q = (vL.xy * vec2(front ? 1. : -1., 1.) - hole[i].xy) / hole[i].z;
        q.x *= 1. + .15 * sin(float(i) * 3.);
        float d = length(q) + (g.g - .5) * .08, aa = clamp(fwidth(d), .025, .2);
        float lip = 1. - smoothstep(1.04 - aa, 1.04 + aa, d);
        float inset = 1. - smoothstep(.80 - aa, .80 + aa, length(q - vec2(.05, -.09)));
        albedo = mix(albedo, vec3(.58, .18, .025) * (1. - .45 * q.y), lip);
        albedo = mix(albedo, vec3(.18, .040, .014) * (.86 + .25 * g.g), inset);
        extra *= 1. - .85 * inset;
      }
      ${hero ? "" : `// Underpants with hearts, when the shorts are gone.
      if (uSway.w > .5 && vL.y < .52) { float px = fwidth(vL.y) * 1.2, line = .47 + .015 * sin(vL.x * 9.), on = 1. - smoothstep(line - px, line + px, vL.y); vec2 q = vec2(vL.x + (abs(vL.z) > .33 ? 0. : vL.z), vL.y) * 5.6; q.x += step(1., mod(q.y, 2.)) * .5; vec2 c = fract(q) - .5; vec3 pants = mix(vec3(.90, .90, .94), vec3(.93, .24, .42), 1. - smoothstep(-.06, .06, heart(c * 1.9))); pants = mix(pants, vec3(.93, .24, .42), smoothstep(line - .09 - px, line - .09 + px, vL.y)); albedo = mix(albedo, pants * (.85 + .2 * g.g), on); extra *= 1. - on; gloss = mix(gloss, .05, on); }`}
      // His mouth.
      if (front && !nose && abs(vL.y - .80) < .5) {
        vec2 q = vL.xy - vec2(0., .80); float wide = uMouth.x, x = q.x / wide, in_ = 1. - x * x, px = fwidth(q.y) + .004;
        if (in_ > 0.) {
          float mid = uMouth.y * .17 * (x * x - .35) + uMouth.w * x * .10, lift = sqrt(in_), up = mid + (.034 + uMouth.z * .10) * lift, down = mid - (.036 + uMouth.z * .25) * lift, cut = smoothstep(down - px, down + px, q.y) * (1. - smoothstep(up - px, up + px, q.y));
          vec3 dark = vec3(.13, .020, .035); if (uMouth.z > .08) { dark = mix(dark, vec3(.88, .26, .32), smoothstep(0., px * 2., (down + uMouth.z * .11 * lift) - q.y - .02 * x * x));
            if (uSway.z > .5) { float low = up - .085 - .05 * uMouth.z, guard = smoothstep(low - px, low + px, q.y); vec3 rubber = ${hero ? "vec3(.94, .93, .88)" : "vec3(.52, .22, .78)"}; rubber *= 1. - .5 * (1. - smoothstep(.004, .012, abs(fract(q.x * 7. + .5) - .5) / 7.)); dark = mix(dark, rubber, guard); }
            else { float low = up - .11, tooth = smoothstep(low - px, low + px, q.y) * (1. - smoothstep(.065 - px, .065 + px, abs(q.x - .06))); dark = mix(dark, vec3(.96, .94, .86), tooth); } }
          albedo = mix(albedo, dark, cut); extra *= 1. - cut; gloss = mix(gloss, .6, cut); }
      }
    }
  }
  else if (is < 1.5) {
    float stripe = yarn(vL.x, .087, .012), side = yarn(abs(vL.x) - .136, .018, .010);
    albedo = mix(albedo, ${hero ? "vec3(.045, .17, .47)" : "vec3(.90, .77, .56)"}, max(stripe, side * .9));
    vec2 panel = (vL.xy - vec2(0., .255)) * 3.65;
    float border = yarn(length(panel * vec2(.78, .89)) - .84, .095, .04) * step(vL.z, -.31);
    float number = 1. - smoothstep(.088, .14, felt25(panel * vec2(-1.35, 1.35)));
    albedo = mix(albedo, ${hero ? "vec3(.075, .26, .52)" : "vec3(.22, .055, .33)"}, (1. - smoothstep(.79, .89, length(panel * vec2(.78, .89)))) * step(vL.z, -.31));
    albedo = mix(albedo, vec3(.95, .74, .36), max(number * step(vL.z, -.31), border));
    albedo *= 1. + .53 * stockinette(vM * vec2(29., 11.));
    gloss = .09; tight = 9.; extra = albedo * edge * .19;
    if (!gl_FrontFacing) { albedo *= .25; gloss = 0.; extra *= 0.; }
  }
  else if (is < 2.5) {
    vec3 q = vec3(vL.x / .250, vL.y / .290, vL.z / .17); bool left = bone == ${BONE.eyeL}; float lid = left ? uLids.x : uLids.y, slant = (left ? 1. : -1.) * uLids.z, cut = 1. - 2. * lid + slant * q.x, px = fwidth(q.y) + .01, shut = smoothstep(cut - px, cut + px, q.y);
    vec2 c = q.xy - uGaze.xy * .42; float d = length(c * vec2(.88, 1.)); albedo = vec3(.94, .94, .90);
    if (uLook.x > .5) { float a = atan(c.y, c.x), s = fract(d * 2.1 - a / 6.283 - uLook.y * (left ? 1.3 : -1.3)); albedo = mix(albedo, vec3(.24, .10, .34), smoothstep(.42 - px, .42 + px, abs(s - .5) * 2.) * step(d, .92)); }
    else { albedo = mix(albedo, ${hero ? "vec3(.08, .20, .52)" : "vec3(.10, .34, .12)"}, 1. - smoothstep(uGaze.z + .13 - px, uGaze.z + .13 + px, d)); albedo = mix(albedo, vec3(.012, .008, .02), 1. - smoothstep(uGaze.z - px, uGaze.z + px, d)); extra += vec3(1.3) * (1. - smoothstep(.12, .12 + px, length(c - vec2(-.16, .20)))) * (1. - shut); }
    albedo = mix(albedo, vec3(.80, .38, .035), shut); albedo *= 1. - .5 * (1. - smoothstep(0., .18, abs(q.y - cut))) * (1. - shut) * step(q.y, cut) * step(.02, lid); gloss = mix(2.2, .5, shut); tight = 140.; }
  else if (is < 3.5) {
    float fold = yarn(vM.y - .095, .052, .016);
    float piping = cable(vec2((vM.y - .12) * 12., vM.x * 18.));
    float stripe = yarn(vM.y - .29, .028, .016);
    albedo = mix(albedo * (1. + .64 * stockinette(vM * vec2(24., 11.))), albedo * .47, fold);
    albedo = mix(albedo, vec3(.92, .73, .44) * (.55 + .61 * piping), piping * .9);
    albedo = mix(albedo, vec3(.85, .65, .34), stripe * .66);
    gloss = .10; tight = 8.; extra = albedo * edge * .16;
    if (!gl_FrontFacing) { albedo *= .30; gloss = 0.; extra = vec3(0.); }
  }
  else if (is < 4.5) {
    albedo *= 1. + .52 * stockinette(vM * vec2(28., 12.));
    if (bone == ${BONE.shorts}) {
      float band = yarn(abs(vL.z), .11, .016), stitch = stitchDash(vec2((abs(vL.z) - .115) * 42., vL.y * 20.));
      albedo = mix(albedo, vec3(.86, .78, .62), max(band * .9, stitch));
    }
    gloss = .09; tight = 8.; extra = albedo * edge * .24;
  }
  else if (is < 5.5) {
    float s = fract(-vL.y * 3.2 + .2);
    albedo = mix(albedo, vec3(.86, .80, .70), smoothstep(.48, .52, s));
    albedo = mix(albedo, vec3(.95, .60, .10), 1. - smoothstep(.14, .17, -vL.y));
    albedo *= 1. + .65 * stockinette(vM * vec2(12., 15.));
    gloss = .06; tight = 8.;
  }
  else if (is < 7.5) {
    albedo *= 1. + .43 * stockinette(vM * vec2(17., 11.));
    float sewn = stitchDash(vec2((vM.y - .53) * 16., vM.x * 19.));
    albedo = mix(albedo, albedo * .53, sewn * .83);
    gloss = .13; tight = 10.;
  }
  else if (is < 8.5) { albedo *= .79 + .35 * texture2D(uGrain, vL.xy * 2.3).g; gloss = .12; tight = 9.; }
  else if (is < 9.5) {
    float w = length(fwidth(vM));
    float twist = .5 + .5 * cos(vM.y * 6.2832 / 3. + vM.x * 18.);
    albedo *= mix(.56 + .77 * twist, .92, smoothstep(.12, .8, w));
    gloss = .20; tight = 13.;
  }
  else if (is < 10.5) {
    float stitch = stitchDash(vec2((abs(vM.x) - .92) * 18., vM.y * 22.));
    float band = yarn(vM.y - .88, .038, .018) + yarn(vM.y - .79, .024, .015);
    float cableEdge = cable(vec2((abs(vM.x) - .83) * 13., vM.y * 8.));
    albedo *= .92 + .68 * stockinette(vM * vec2(14., 16.));
    albedo = mix(albedo, vec3(.94, .75, .41), clamp(band * .8 + stitch * .7 + cableEdge * .73, 0., 1.));
    gloss = .12; tight = 9.; extra = albedo * .10;
    ${hero ? `if (uBad.y > .5) {
      float y = vM.y * 5.5, k = abs(fract(y) - .5) * 2.;
      float off = abs(vM.x - .10 - .34 * (k - .5) - .10 * step(1., mod(y, 2.)));
      float wide = .10 * smoothstep(.02, .3, vM.y) * (1. - smoothstep(.80, .97, vM.y));
      albedo = mix(albedo, vec3(.95, .92, .82), 1. - smoothstep(wide * .9, wide, off));
      albedo = mix(albedo, vec3(.05, .02, .05), 1. - smoothstep(wide * .45, wide * .55, off));
    }` : ""}
  }
  else if (is < 11.5) { gloss = 2.; tight = 60.; albedo *= 1. - .4 * (1. - smoothstep(.04, .10, abs(fract(vM.x * 9.) - .5))); }
  else if (is < 12.5) { albedo *= 1. + .58 * stockinette(vL.xy * 28.); extra = albedo * .20; gloss = .14; tight = 9.; }
  else { albedo *= .76 + .55 * texture2D(uGrain, vM * 1.4).g; extra = albedo * edge * .53; gloss = .07; tight = 9.; }
  ${hero ? `
  if (uBad.y > .5 && is < .5 && bone == ${BONE.body}) { vec2 q = vec2(vL.x, vL.y - 1.) * 1.5; float a = abs(q.x * .8 + .34 * sin(q.y * 3.1) + .18 * sin(q.y * 7.7)), b = abs(q.y * .7 - .5 * q.x - .4 + .2 * sin(q.x * 6.)); float tear = (1. - smoothstep(.02, .05, min(a, b))) * step(vL.z, 0.); albedo = mix(albedo, vec3(.25, .10, .02), tear); }
  { vec3 bad = vec3(dot(albedo, vec3(.3, .5, .2)) + .06) * vec3(.60, .34, .95); albedo = mix(albedo, bad, uBad.x * .85); extra = mix(extra, vec3(dot(extra, vec3(.3, .5, .2))) * vec3(.55, .30, .85), uBad.x * .85); if (bone == ${BONE.body} && is < .5) { float band = smoothstep(1.16, 1.19, vL.y) * (1. - smoothstep(1.72, 1.75, vL.y)); albedo = mix(albedo, vec3(.02, .014, .045), uBad.x * band); extra *= 1. - .9 * uBad.x * band; } }` : ""}
  vec3 halfway = normalize(uKey + v), col = (albedo * shadeLight(vW, n) + extra + gloss * uKeyColor * pow(max(dot(n, halfway), 0.), tight) * .34) * open + uRimColor * edge * edge * ${hero ? ".60" : ".55"} * clamp(dot(n, uKey) * .75 + .5, 0., 1.);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const cheeseMaterial = (own: CheeseUniforms, kind: "boss" | "hero") => new ShaderMaterial({ name: `cheese ${kind}`, side: DoubleSide, uniforms: { ...look, ...own }, vertexShader: VERTEX, fragmentShader: FRAGMENT(kind === "hero") });
