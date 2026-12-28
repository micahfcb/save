/** The present: folded paper, a satin ribbon and a bow as large as a head of hair. The same shape is the boss, the boxes that look like him, and the hero. He has legs, arms and a face besides. */
import { DoubleSide, ShaderMaterial, Matrix4, Vector4, type BufferGeometry, type Texture } from "three";
import { SHADE, look } from "../../kit.ts";
import { Sewing, dye, type P2, type Style } from "../../worlds/felt/shape.ts";
import { ROOM } from "../../worlds/snowglobe/room.ts";
import { WRAP } from "../../worlds/snowglobe/stuff.ts";
import type { V3 } from "../../../contract.ts";

/** Meters at size 1: width, height without the lid, the lid, and how much wider it is. */
export const BOX = { w: 1.76, h: 1.36, lid: 0.36, over: 0.13 };
/** What a surface is made of. PAPER and RIBBON take their color from the look. */
export const PAPER = 0, RIBBON = 1, STOCKING = 2, BOOT = 3, MITTEN = 4, EYE = 5, BROW = 6, INSIDE = 7, METAL = 8, SNOWBALL = 9, GOLD = 10, CAPE = 11, GLOW = 12;
/** Parts that move by themselves. The place of a point is told from the joint. Legs, arms and the spring are 1 long, along -y or +y. */
export const BONE = { box: 0, lid: 1, legL: 2, legR: 3, footL: 4, footR: 5, armL: 6, armR: 7, handL: 8, handR: 9, eyeL: 10, eyeR: 11, browL: 12, browR: 13, spring: 14, ball: 15, /** Heroes only: ribbons around up to four crooks. */ tie: 16 } as const;
export const BONES = 20;
/** Three layers of paper, and the plain card below them: color, pattern (see WRAP), ribbon. */
export const LOOKS = [
  { paper: dye("#d01f3a"), pattern: 1, ribbon: dye("#f4bd3c") },
  { paper: dye("#2450c4"), pattern: 3, ribbon: dye("#f3e7cc") },
  { paper: dye("#7b35b0"), pattern: 2, ribbon: dye("#9fdc4a") },
  { paper: dye("#bd8850"), pattern: 0, ribbon: dye("#dcc190") },
];
const WHITE = [1, 1, 1], of = (is: number, bone: number, color: readonly number[] = WHITE): Style => ({ is, dye: color, extra: bone });
const shift = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z);

/** The box and its lid: all that the others have too. */
export function wrap(on: Sewing, fine: boolean): void {
  const { w, h, lid, over } = BOX, W = w + over, band = 0.30;
  on.place(shift(0, h / 2, 0)).block(w, h, w, 0.05, of(PAPER, 0));
  // Without this one sees plain paper when the lid is up.
  on.place(shift(0, h + 0.004, 0), false).surface(1, 1, (u, v) => ({ p: [(u - 0.5) * (w - 0.12), 0, (v - 0.5) * (w - 0.12)], m: [u, v] }), of(INSIDE, 0), [0, -1, 0]);
  for (const [bw, bd] of [[band, w + 0.03], [w + 0.03, band]]) on.place(shift(0, h / 2, 0)).block(bw, h * 0.998, bd, 0.012, of(RIBBON, 0));
  on.place(shift(0, lid / 2 - 0.04, 0), false).block(W, lid, W, 0.055, of(PAPER, 1)); for (const [bw, bd] of [[band, W + 0.03], [W + 0.03, band]]) on.block(bw, lid + 0.03, bd, 0.014, of(RIBBON, 1));
  // The bow: two large loops, two small ones, a knot, and two tails.
  const top = lid - 0.03, loop = (turn: number, long: number, high: number, wide: number, roll: number) => on.place(shift(0, top, 0, turn, 0, roll), false).surface(fine ? 14 : 9, fine ? 4 : 2, (u, v) => { const a = u * 6.283, x = long / 2 * (1 - Math.cos(a)), k = Math.sin(a / 2), z = (v - 0.5) * 2; return { p: [x, high * Math.sin(a) * (0.75 + 0.25 * k) + 0.10 + 0.05 * z * z * k, z * wide * (0.32 + 0.68 * k)], m: [u * long * 2, z] }; }, of(RIBBON, 1), [long * 0.5, 0.1, 0]);
  loop(0.5, 0.98, 0.36, 0.26, 0.38); loop(0.5 + Math.PI, 0.98, 0.36, 0.26, 0.38); loop(-0.9, 0.62, 0.26, 0.2, 0.75); loop(-0.9 + Math.PI, 0.62, 0.26, 0.2, 0.75);
  on.place(shift(0, top + 0.15, 0), false).lathe([[0, -0.16], [0.17, -0.12], [0.21, 0.02], [0.15, 0.15], [0, 0.18]], fine ? 12 : 8, of(RIBBON, 1));
  for (const f of [1, -1]) on.place(shift(0, top, 0, 1.9 + (f > 0 ? 0 : 2.6)), false).surface(2, fine ? 6 : 4, (u, v) => ({ p: [(u - 0.5) * 0.24, 0.07 + 0.09 * Math.sin(v * 7) * (1 - v * 0.4), 0.08 + v * 0.78 - (Math.abs(u - 0.5) < 0.1 && v > 0.95 ? 0.13 : 0)], m: [v, (u - 0.5) * 2] }), of(RIBBON, 1), [0, -1, 0]);
}
const round = (on: Sewing, r: number, sides: number, style: Style, sx = 1, sy = 1, sz = 1) => { const n = Math.ceil(sides * 0.6); return on.surface(sides, n, (u, v) => { const a = u * 6.283, b = (v - 0.5) * Math.PI; return { p: [Math.cos(a) * Math.cos(b) * r * sx, Math.sin(b) * r * sy, Math.sin(a) * Math.cos(b) * r * sz], m: [u, v] }; }, style); };

/** Legs in striped stockings, boots with a bell on the curled toe, mittens and a face. */
function limbs(on: Sewing, fine: boolean): void {
  const n = fine ? 12 : 8, id = new Matrix4(), steps = fine ? 9 : 6, line = (r: number): P2[] => Array.from({ length: steps + 1 }, (_, i) => [r, -i / steps]);
  for (const f of [0, 1]) {
    on.place(id, false).lathe(line(0.13), n, of(STOCKING, BONE.legL + f), (t, run) => [t, run]).lathe(line(0.105), n, of(STOCKING, BONE.armL + f), (t, run) => [t, run]);
    // The boot. Its joint is the ankle, 0.16 over the ground.
    const boot = of(BOOT, BONE.footL + f), toe: V3[] = [[0, 0.04, -0.20], [0, 0.0, -0.05], [0, -0.01, 0.16], [0, 0.0, 0.36], [0, 0.07, 0.53], [0, 0.22, 0.61], [0, 0.35, 0.55], [0, 0.38, 0.46]], thick = [0.09, 0.17, 0.175, 0.16, 0.12, 0.085, 0.055, 0.03];
    on.tube(toe, (k) => thick[Math.round(k * 7)], n, boot).place(id, false).lathe([[0.15, 0.05], [0.165, 0.26]], n, boot).lathe([[0.20, 0.20], [0.225, 0.26], [0.21, 0.35], [0.12, 0.36]], n, of(MITTEN, BONE.footL + f, [0.92, 0.90, 0.84])); on.place(shift(0, 0.40, 0.42), false); round(on, 0.075, fine ? 9 : 6, of(GOLD, BONE.footL + f));
    const hand = of(MITTEN, BONE.handL + f, dye("#2e8a4e")), s = f ? -1 : 1; on.place(shift(0, -0.16, 0.02), false); round(on, 0.19, fine ? 12 : 8, hand, 1, 1.12, 0.78); on.place(shift(-s * 0.16, -0.10, 0.05, 0, 0, s * 0.7), false); round(on, 0.085, fine ? 8 : 6, hand, 1, 1.4, 1); on.place(id, false).lathe([[0.12, -0.05], [0.155, -0.03], [0.155, 0.08], [0.09, 0.1]], n, of(MITTEN, BONE.handL + f, [0.92, 0.90, 0.84]));
    on.place(id, false); round(on, 0.31, fine ? 20 : 13, of(EYE, BONE.eyeL + f), 1, 1.08, 0.62); on.place(id, false).block(0.50, 0.13, 0.14, 0.045, of(BROW, BONE.browL + f, dye("#3a1a14")));
  }
}
export function drawBoss(fine: boolean): BufferGeometry {
  const on = new Sewing(); wrap(on, fine); limbs(on, fine);
  // The jack in the wrong box.
  const turns = 5, n = turns * (fine ? 12 : 8); on.place(new Matrix4(), false).tube(Array.from({ length: n + 1 }, (_, i): V3 => { const a = i / n * turns * 6.283; return [Math.cos(a) * 0.3, i / n, Math.sin(a) * 0.3]; }), 0.05, fine ? 6 : 4, of(METAL, BONE.spring)); on.place(new Matrix4(), false); round(on, 0.46, fine ? 18 : 12, of(SNOWBALL, BONE.ball));
  return on.done();
}
export function drawBoxes(fine: boolean): BufferGeometry { const on = new Sewing(); wrap(on, fine); return on.done(); }
/** The hero has a cape and a star besides, and no jack: `BONE.spring` is his cape, `BONE.ball` the small present that he throws, `BONE.tie` and the three after it are ribbons around crooks. The present is 1 wide, the ribbons fit around somebody 1 wide. */
export function drawHero(fine: boolean): BufferGeometry {
  const on = new Sewing(); wrap(on, fine); limbs(on, fine); const { w, lid, over } = BOX, green = dye("#1f8a4c"), id = new Matrix4();
  // The cape hangs from the upper edge at his back, behind the ribbon.
  on.place(id, false).surface(fine ? 10 : 6, fine ? 8 : 5, (u, v) => { const x = (u - 0.5) * 2, wide = 0.80 + 0.42 * v; return { p: [x * wide, -v * 1.40 - 0.10 * x * x * v, -0.06 - 0.20 * v - 0.09 * Math.sin(x * 7) * v + 0.16 * x * x * (1 - v)], m: [x, v] }; }, of(CAPE, BONE.spring, green), [0, -0.8, 4]);
  star(on, new Matrix4().makeRotationY(Math.PI).setPosition(0, -0.86, -0.36), 0.36, of(GOLD, BONE.spring)); star(on, new Matrix4().setPosition(0, lid * 0.42, (w + over) / 2 + 0.05), 0.33, of(GOLD, BONE.lid));
  on.place(id, false).block(1, 0.86, 1, 0.05, of(PAPER, BONE.ball)).block(0.2, 0.88, 1.03, 0.01, of(RIBBON, BONE.ball)).block(1.03, 0.88, 0.2, 0.01, of(RIBBON, BONE.ball));
  for (const f of [0, Math.PI]) on.place(shift(0, 0.43, 0, f + 0.5, 0, 0.4), false).surface(8, 1, (u, v) => { const a = u * 6.283; return { p: [0.32 * (1 - Math.cos(a)), 0.22 * Math.sin(a), (v - 0.5) * 0.26], m: [u, (v - 0.5) * 2] }; }, of(RIBBON, BONE.ball), [0.3, 0, 0]);
  for (let i = 0; i < 4; i++) { on.place(id, false).surface(fine ? 40 : 26, 1, (u, v) => { const a = u * 6.283 * 2.5; return { p: [Math.cos(a) * 0.56, 0.35 + u * 0.75 + (v - 0.5) * 0.15, Math.sin(a) * 0.56], m: [u * 6, (v - 0.5) * 2] }; }, of(RIBBON, BONE.tie + i), [0, 0.7, 0]); for (const f of [0.25, Math.PI - 0.25]) on.place(shift(0, 0.95, 0.60, 0, 0, f), false).surface(6, 2, (u, v) => ({ p: [0.04 + 0.42 * u, (v - 0.5) * (0.08 + 0.36 * Math.pow(Math.max(0, u), 0.8) - 0.10 * u * u * u), 0.16 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (0.35 + 0.65 * Math.abs(v * 2 - 1))], m: [u, (v - 0.5) * 2] }), of(RIBBON, BONE.tie + i), [0.2, 0, -1]); on.place(shift(0, 0.95, 0.66, 0, 0, 0), false).surface(2, 2, (u, v) => ({ p: [(u - 0.5) * 0.16, (v - 0.5) * 0.22, 0.09 * Math.sin(Math.PI * u)], m: [u, (v - 0.5) * 2] }), of(RIBBON, BONE.tie + i), [0, 0, -1]); }
  return on.done();
}
function star(on: Sewing, at: Matrix4, r: number, style: Style): void { on.place(at, false).surface(10, 1, (u, v) => { const a = u * Math.PI * 2 + Math.PI / 2, q = Math.round(u * 10) % 2 ? 0.48 : 1; return { p: [Math.cos(a) * r * q * v, Math.sin(a) * r * q * v, (1 - v) * r * 0.3], m: [u, v] }; }, style, [0, 0, -r]); }

export const giftUniforms = () => ({
  uBone: { value: Array.from({ length: BONES }, () => new Matrix4()) },
  /** How much legs and arms bend: out to the side and forward, for legL, legR, armL, armR. */
  uBend: { value: Array.from({ length: 4 }, () => new Vector4()) },
  uPaper: { value: LOOKS.map((l) => new Vector4(l.paper[0], l.paper[1], l.paper[2], l.pattern)) }, uRibbon: { value: LOOKS.map((l) => new Vector4(l.ribbon[0], l.ribbon[1], l.ribbon[2], 1)) },
  /** x: which look, y: 0 to 1 how much of the face shows, z: how dizzy, w: step of time. */
  uLook: { value: new Vector4() },
  /** Mouth: half its width, how much it smiles, how far it is open, how crooked. */
  uMouth: { value: new Vector4(0.3, -0.5, 0, 0) },
  /** Where the eyes look: x, y. z: size of the pupils. */
  uGaze: { value: new Vector4(0, 0, 0.45, 0) },
  /** How far the lids are down, left and right, and how they slant. w: how much the light in him shines out. */
  uLids: { value: new Vector4(0.2, 0.2, 0.3, 0) },
  /** Heroes only: x he plays for the bad guys, y he is in danger. */
  uBad: { value: new Vector4() },
  uGrain: { value: null as Texture | null },
});
export type GiftUniforms = ReturnType<typeof giftUniforms>;

const VERTEX = (boxes: boolean) => /* glsl */ `
${SHADE}
attribute vec2 aMeter, aKind; attribute vec4 aTint; varying vec3 vW, vN, vL; varying vec2 vM; varying vec4 vTint; varying vec3 vKind;
${boxes ? "attribute vec4 iAt, iPose, iLid;" : "uniform mat4 uBone[" + BONES + "]; uniform vec4 uBend[4]; uniform vec4 uLook;"}
void main() {
  vec3 p = position, n = normal; int bone = int(aKind.y + .5); vL = p; vM = aMeter; vTint = aTint;
  ${boxes ? `
  // iAt: place and turn. iPose: how high he is squashed, lean to the side and forward, size. iLid: up, tilt forward and to the side, the look.
  if (bone == 1) { float a = iLid.y, b = iLid.z; mat3 tip = mat3(1., 0., 0., 0., cos(a), sin(a), 0., -sin(a), cos(a)) * mat3(cos(b), sin(b), 0., -sin(b), cos(b), 0., 0., 0., 1.); p.z += ${(BOX.w / 2).toFixed(3)}; p = tip * p; p.z -= ${(BOX.w / 2).toFixed(3)}; n = tip * n; p.y += ${BOX.h.toFixed(3)} + iLid.x; }
  float wide = 1. / sqrt(max(iPose.x, .2)); p *= vec3(wide, iPose.x, wide); { float a = iPose.y, b = iPose.z; mat3 lean = mat3(cos(a), sin(a), 0., -sin(a), cos(a), 0., 0., 0., 1.) * mat3(1., 0., 0., 0., cos(b), sin(b), 0., -sin(b), cos(b)); p = lean * p; n = lean * n; }
  { float a = iAt.w; mat3 turn = mat3(cos(a), 0., -sin(a), 0., 1., 0., sin(a), 0., cos(a)); p = turn * p * iPose.w + iAt.xyz; n = turn * n; } vKind = vec3(aKind, iLid.w);
  ` : `
  vKind = vec3(aKind, uLook.x);
  if (bone == ${BONE.legL} || bone == ${BONE.legR} || bone == ${BONE.armL} || bone == ${BONE.armR}) { vec4 bend = uBend[bone < 4 ? bone - 2 : bone - 4]; float k = -p.y, s = sin(k * 3.1416); mat4 m = uBone[bone]; vec3 way = (m * vec4(p, 1.)).xyz + bend.xyz * s; p = way; n = mat3(m) * n; }
  else { mat4 m = uBone[bone]; p = (m * vec4(p, 1.)).xyz; vec3 l = vec3(dot(m[0].xyz, m[0].xyz), dot(m[1].xyz, m[1].xyz), dot(m[2].xyz, m[2].xyz)); n = mat3(m) * (n / max(l, vec3(1e-5))); }
  `}
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAGMENT = (boxes: boolean, hero: boolean) => /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${ROOM}
${WRAP}
uniform vec4 uPaper[4], uRibbon[4]; uniform sampler2D uGrain; varying vec3 vW, vN, vL; varying vec2 vM; varying vec4 vTint; varying vec3 vKind;
${boxes ? "" : "uniform vec4 uLook, uMouth, uGaze, uLids, uBad;"}
void main() {
  ${hero ? "" : "shadeNear(vW);"}
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), extra = vec3(0.); if (dot(n, v) < 0.) n = -n; float is = vKind.x, open = vTint.a, gloss = .5, tight = 26.; int which = int(vKind.z + .5); int bone = int(vKind.y + .5);
  vec4 g = texture2D(uGrain, vM * .42 + vKind.y * .17), fine = texture2D(uGrain, vM * 1.7); vec3 albedo = vTint.rgb; float edge = 1. - max(dot(n, v), 0.); edge *= edge; edge *= edge; bool shiny = true;
  if (is < .5) {
    // Paper: soft creases that catch the light, and a sharp fold along the edges.
    float w = clamp(length(fwidth(vM)) * 1.6, .004, .3); vec4 paper = uPaper[which]; albedo = mix(wrapAt(paper.rgb, vM * 1.15, paper.w, w), paper.rgb, smoothstep(.2, .3, w)); ${boxes ? "" : "if (bone == 0 && vL.z > .85) albedo = mix(albedo, paper.rgb, uLook.y * (1. - smoothstep(.70, .80, length((vL.xy - vec2(0., .74)) / vec2(1.12, .92)))));"} albedo *= (.90 + .16 * fine.g); if (which == 3) { albedo *= .84 + .3 * g.g; albedo *= 1. - .16 * step(.5, fract(vM.x * 16.)) * (1. - smoothstep(.02, .06, w)); shiny = false; gloss = .08; } n = normalize(n + (g.rgb - .5) * .34 + (fine.rgb - .5) * .10);
  } else if (is < 1.5) {
    // Satin: threads across the ribbon, the shine lies in bands.
    albedo = uRibbon[which].rgb * (.86 + .14 * fine.r); float side = abs(vM.y); if (bone == 1 && side <= 1.02) albedo *= 1. - .22 * smoothstep(.72, .80, side) * (1. - smoothstep(.86, .92, side)); n = normalize(n + (g.rgb - .5) * .22); extra = uRibbon[which].rgb * uKeyColor * .26 * pow(max(1. - abs(dot(normalize(uKey + v), n) - .72) * 2.2, 0.), 2.); gloss = .8; tight = 14.;
  }
  ${boxes ? "else { albedo = vec3(.05, .028, .03); gloss = 0.; edge = 0.; shiny = false; }" : `
  else if (is < 2.5) { float w = clamp(fwidth(vM.y) * 6.5, .01, .4), s = abs(fract(vM.y * ${hero ? "5." : "6.5"}) - .5) * 2.; albedo = mix(vec3(.80, .045, .075), vec3(.93, .90, .84), smoothstep(.5 - w, .5 + w, s)) * (.86 + .26 * fine.g); gloss = .06; shiny = false; }
  else if (is < 3.5) { albedo = vec3(.060, .30, .13) * (.8 + .4 * g.g); gloss = .65; tight = 34.; }
  else if (is < 4.5) { albedo *= .80 + .4 * fine.g; gloss = .05; shiny = false; }
  else if (is < 5.5) {
    // Glazed beads. The lid is of paper, too.
    vec3 q = vec3(vL.x / .31, vL.y / .335, vL.z / .192); bool left = bone == ${BONE.eyeL}; float lid = left ? uLids.x : uLids.y, slant = (left ? 1. : -1.) * uLids.z, cut = 1. - 2. * lid + slant * q.x, px = fwidth(q.y) + .01, shut = smoothstep(cut - px, cut + px, q.y) * step(-.2, q.z);
    vec2 c = q.xy - uGaze.xy * .46; float r = length(c), pupil = uGaze.z; albedo = vec3(.93, .91, .86);
    if (uLook.z > .5) { float a = atan(c.y, c.x), s = fract(r * 2.1 - a / 6.283 - uLook.w * (left ? 1.3 : -1.3)); albedo = mix(albedo, vec3(.10, .06, .10), smoothstep(.42 - px, .42 + px, abs(s - .5) * 2.) * step(r, .92)); }
    else { albedo = mix(albedo, vec3(.10, .22, .09), 1. - smoothstep(pupil + .16 - px, pupil + .16 + px, r)); albedo = mix(albedo, vec3(.018, .014, .02), 1. - smoothstep(pupil - px, pupil + px, r)); extra += vec3(1.1) * (1. - smoothstep(.10, .10 + px, length(c - vec2(-.14, .18)))) * (1. - shut); }
    vec4 paper = uPaper[which]; albedo = mix(albedo, paper.rgb * .78, shut); albedo *= 1. - .45 * (1. - smoothstep(0., .16, abs(q.y - cut))) * (1. - shut) * step(q.y, cut) * step(.02, lid); gloss = mix(2.4, .5, shut); tight = mix(150., 26., shut);
  }
  else if (is < 6.5) { albedo *= .8 + .5 * fine.g; gloss = .1; shiny = false; }
  else if (is < 7.5) { albedo = vec3(.05, .028, .03) + uLids.w * vec3(1.6, 1.0, .35); gloss = 0.; edge = 0.; shiny = false; }
  else if (is < 8.5) { vec3 r = reflect(-v, n); albedo = vec3(.12); extra = (roomAt(r, .4) * 1.4 + uFillUp * .3) * vec3(.9, .92, 1.); gloss = 2.; tight = 60.; }
  else if (is < 9.5) { albedo = vec3(.80, .86, .95) * (.86 + .24 * g.g); n = normalize(n + (g.rgb - .5) * .5); gloss = .1; shiny = false; }
  else if (is < 10.5) { albedo = vec3(.30, .19, .05); extra = vec3(1., .66, .2) * (roomAt(reflect(-v, n), .5) * 1.5 + uKeyColor * .2); gloss = 1.6; tight = 40.; }
  else if (is < 11.5) { albedo *= .84 + .3 * fine.g; gloss = .16; tight = 10.; shiny = false;
    ${hero ? "// One more hit, and he is turned: a tear right through the cape.\n    if (uBad.y > .5) { float y = vM.y * 5.5, k = abs(fract(y) - .5) * 2., off = abs(vM.x - .10 - .34 * (k - .5) - .10 * step(1., mod(y, 2.))), wide = .10 * smoothstep(.02, .3, vM.y) * (1. - smoothstep(.80, .97, vM.y)); albedo = mix(albedo, vec3(.95, .92, .82), 1. - smoothstep(wide * .9, wide, off)); albedo = mix(albedo, vec3(.02, .05, .03), 1. - smoothstep(wide * .45, wide * .55, off)); }" : ""} }
  else { extra = vTint.rgb * 2.2; shiny = false; }
  // The mouth is cut into the front of the box.
  if (is < 1.5 && bone == 0 && uLook.y > .01 && vL.z > ${(BOX.w * 0.485).toFixed(3)}) {
    vec2 q = vL.xy - vec2(0., .42); float wide = uMouth.x, x = q.x / wide, in_ = 1. - x * x, px = fwidth(q.y) + .004;
    if (in_ > 0.) {
      float mid = uMouth.y * .22 * (x * x - .4) + uMouth.w * x * .12, lift = sqrt(in_), up = mid + (.030 + uMouth.z * .13) * lift, down = mid - (.034 + uMouth.z * .30) * lift, hole = smoothstep(down - px, down + px, q.y) * (1. - smoothstep(up - px, up + px, q.y)) * uLook.y;
      vec3 dark = vec3(.10, .010, .018); if (uMouth.z > .12) { dark = mix(dark, vec3(.80, .20, .24), smoothstep(0., px * 2., (down + uMouth.z * .15 * lift) - q.y - .02 * x * x)); float teeth = 1. - smoothstep(-px, px, (up - .085 - .03 * uMouth.z) - q.y); dark = mix(vec3(.93, .90, .80), dark, 1. - smoothstep(-px, px, q.y - (up - .085 - .03 * uMouth.z))); dark *= 1. - .5 * smoothstep(.012, .004, abs(fract(q.x * 4.2 + .5) - .5) / 4.2) * step(up - .085 - .03 * uMouth.z, q.y); }
      albedo = mix(albedo, dark, hole); extra *= 1. - hole; gloss = mix(gloss, .3, hole); }
  }
  ${hero ? "if (uBad.y > .5 && is < 1.5 && bone < 2) { vec2 q = vM * 2.4; float a = abs(q.x * .8 + .34 * sin(q.y * 3.1) + .18 * sin(q.y * 7.7) - .3), b = abs(q.y * .7 - .5 * q.x + .2 * sin(q.x * 6.)); float tear = 1. - smoothstep(.03, .07, min(a, b + step(q.x, .3) * 9.)); albedo = mix(albedo, vec3(.55, .40, .24), tear); } albedo = mix(albedo, vec3(dot(albedo, vec3(.3, .5, .2))) * vec3(.52, .36, .92), uBad.x * .80); { float y = is > 10.5 && is < 11.5 ? vL.y + 1.30 : bone == 0 ? vL.y : -1.; albedo = mix(albedo, vec3(.020, .016, .045), uBad.x * smoothstep(.58, .60, y) * (1. - smoothstep(1.24, 1.26, y))); } extra *= 1. - .6 * uBad.x;" : ""}`}
  if (shiny) extra += roomAt(reflect(-v, n), .75) * (.04 + .5 * edge);
  vec3 halfway = normalize(uKey + v), col = (albedo * shadeLight(vW, n) + extra + gloss * uKeyColor * pow(max(dot(n, halfway), 0.), tight) * .34) * open + uRimColor * edge * ${hero ? ".55" : ".34"} * clamp(dot(n, uKey) * .75 + .5, 0., 1.);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const giftMaterial = (own: GiftUniforms, kind: "boss" | "boxes" | "hero") => new ShaderMaterial({ name: `present ${kind}`, side: DoubleSide, uniforms: { ...look, ...own }, vertexShader: VERTEX(kind === "boxes"), fragmentShader: FRAGMENT(kind === "boxes", kind === "hero") });
