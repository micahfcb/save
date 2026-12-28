/**
 * Tricky Tops: a plush triceratops of thick blue fleece who sits up like a toy, with a collar like a sun, three stuffed horns and star buttons. The boss and the hero are made of the same shapes.
 * The fleece has real depth: the same mesh is drawn some times, each a little further out, and only where a curl is that high.
 */
import { BufferAttribute, DoubleSide, InstancedBufferGeometry, Matrix4, ShaderMaterial, Vector4, type BufferGeometry, type Texture } from "three";
import type { V3 } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { CLOTH, ball, button, of as cloth, pillow, put } from "../../worlds/blanketvalley/fleece.ts";
import { Sewing, dye, type Style } from "../../worlds/felt/shape.ts";

/** What a surface is made of. */
export const FUR = 0, EYE = 1, HORN = 2, CORDUROY = 3, FELT = 4, STAR = 5, COTTON = 6, CAPE = 7;
/** Parts that move by themselves. The place of a point is told from the joint. Legs and arms point along -y, the tail along -z. */
export const BONE = { body: 0, head: 1, frill: 2, hornL: 3, hornR: 4, hornN: 5, armL: 6, armR: 7, legL: 8, legR: 9, tail: 10, eyeL: 11, eyeR: 12, browL: 13, browR: 14, capL: 15, capR: 16, capN: 17, cape: 18 } as const;
export const BONES = 19;
const BLUE = "#2a68dc", PALE = "#a9cdf6", CREAM = "#f3e6c8", BUTTER = "#f4cf78", DEEP = "#153a8c", GOLD = "#ffc13a";
const of = (is: number, bone: number, color: string): Style => ({ is, dye: dye(color), extra: bone }), id = () => new Matrix4();

/** A stub of an arm or a leg with three felt toes. */
function limb(on: Sewing, n: number, bone: number, r: number, long: number, foot: number, fine: boolean): void {
  on.place(id(), false); ball(on, n, of(FUR, bone, BLUE), [r, long * 0.62, r], [0, -long * 0.42, 0]); ball(on, n, of(FUR, bone, BLUE), [foot, foot * 0.72, foot * 1.12], [0, -long + foot * 0.55, 0.06]);
  for (const x of fine ? [-1, 0, 1] : [-0.6, 0.6]) ball(on, fine ? 4 : 3, of(FELT, bone, CREAM), [foot * 0.30, foot * 0.30, foot * 0.22], [x * foot * 0.52, -long + foot * 0.36, 0.06 + foot * (1.10 - 0.16 * Math.abs(x))]);
}
/** A stuffed horn with seams all around, a little bent. */
function horn(on: Sewing, bone: number, r: number, long: number, bend: number, fine: boolean): void {
  on.place(id(), false).surface(fine ? 16 : 9, fine ? 10 : 6, (u, v) => { const a = u * 6.2832, q = r * Math.max(0.0, 1 - v ** 1.6) ** 0.62 * (1 + 0.05 * Math.sin(v * 25)); return { p: [Math.cos(a) * q, v * long - 0.05, Math.sin(a) * q + bend * v * v], m: [u, v] }; }, of(HORN, bone, CREAM), [0, long * 0.4, bend * 0.3]);
}
const SCALLOPS = 7;
/** The collar: a round stuffed disc with seven bumps. In front corduroy like the rays of the sun. */
function frill(on: Sewing, fine: boolean): void {
  const edge = (a: number) => { const k = Math.cos(a) * -1, bump = Math.abs(Math.cos(a * SCALLOPS / 2)) ** 0.7; return (0.95 + 0.17 * bump) * (1 - 0.30 * Math.max(0, k) ** 1.5); }, n = fine ? 56 : 28;
  for (const f of [1, -1]) for (const [from, to, style] of f > 0 ? [[0.1, 0.80, of(CORDUROY, BONE.frill, BUTTER)], [0.80, 1, of(FUR, BONE.frill, BLUE)]] as const : [[0.1, 1, of(FUR, BONE.frill, BLUE)]] as const) on.place(id(), false).surface(n, to === 1 && f > 0 ? 3 : fine ? 5 : 3, (u, v) => { const a = u * 6.2832, q = from + (to - from) * v, e = edge(a) * q; return { p: [Math.sin(a) * e * 1.16, Math.cos(a) * e, 0.30 * q * q - 0.1 + f * 0.13 * Math.sqrt(Math.max(0, 1 - q ** 5))], m: [a * 1.3, q * 1.2] }; }, style, [0, 0, -f * 4]);
  for (let i = 0; i < SCALLOPS; i++) { const a = (i / SCALLOPS) * 6.2832; if (Math.cos(a) < -0.75) continue; const e = edge(a) * 0.90; button(on, put(Math.sin(a) * e * 1.16, Math.cos(a) * e, 0.22, 0, Math.PI / 2, 0), 0.135, of(STAR, BONE.frill, i % 2 ? "#f7a8c0" : CREAM), false); }
}
/** The small pillows that stay on his horns. */
function cap(on: Sewing, bone: number, color: string, kind: number, fine: boolean): void { on.place(put(0, 0, 0, 0.4), false); pillow(on, fine ? 7 : 4, { ...cloth(kind, color), is: COTTON + kind * 0.1, extra: bone }, 0.36, 0.31, 0.19); }

function figure(on: Sewing, fine: boolean): void {
  const n = fine ? 9 : 5; on.place(id(), false);
  ball(on, n + 1, of(FUR, BONE.body, BLUE), [0.80, 0.82, 0.72], [0, 0.52, 0.02], (p) => [p[0] * (1 - 0.14 * p[1]), p[1], p[2] * (1 - 0.10 * p[1])]);
  ball(on, n + 1, of(FUR, BONE.head, BLUE), [0.82, 0.68, 0.74], [0, 0.42, 0.20]); ball(on, n, of(FUR, BONE.head, PALE), [0.52, 0.37, 0.46], [0, 0.17, 0.78]);
  for (const f of [0, 1]) {
    limb(on, fine ? 6 : 4, BONE.armL + f, 0.20, 0.64, 0.22, fine); limb(on, fine ? 6 : 4, BONE.legL + f, 0.27, 0.62, 0.29, fine); horn(on, BONE.hornL + f, 0.185, 0.92, 0.22, fine);
    on.place(id(), false); ball(on, fine ? 6 : 4, of(EYE, BONE.eyeL + f, "#ffffff"), [0.215, 0.25, 0.14]);
    // The brows are thick strands of wool.
    on.place(id(), false).tube([[-0.24, -0.02, 0], [-0.10, 0.04, 0.03], [0.10, 0.04, 0.03], [0.24, -0.03, 0]], (k) => 0.045 + 0.045 * Math.sin(k * Math.PI), fine ? 7 : 5, of(FELT, BONE.browL + f, DEEP));
  }
  horn(on, BONE.hornN, 0.17, 0.50, 0.10, fine); frill(on, fine);
  on.place(id(), false).surface(fine ? 12 : 8, fine ? 8 : 5, (u, v) => { const a = u * 6.2832, q = 0.34 * Math.max(0, 1 - v ** 1.3) ** 0.7; return { p: [Math.cos(a) * q, Math.sin(a) * q + 0.38 * v * v, 0.12 - v * 0.95], m: [a * 0.3, v * 0.95] }; }, of(FUR, BONE.tail, BLUE), [0, 0.1, -0.3]);
}
/** `layers`: how many times the fleece is drawn. */
const shaggy = (g: BufferGeometry, layers: number): InstancedBufferGeometry => { const o = new InstancedBufferGeometry(); for (const name of ["position", "normal", "aMeter", "aTint", "aKind"]) o.setAttribute(name, g.getAttribute(name) as BufferAttribute); o.setIndex(g.index); o.instanceCount = layers; return o; };
export function drawBoss(fine: boolean, layers: number): InstancedBufferGeometry {
  const on = new Sewing(); figure(on, fine); cap(on, BONE.capL, "#f3a9c0", 0, fine); cap(on, BONE.capR, "#8fd3b4", 2, fine); cap(on, BONE.capN, "#f6d272", 1, fine); return shaggy(on.done(), layers);
}
/** The hero: a yellow cape with a white star, and a gold star button on his chest. */
export function drawHero(fine: boolean, layers: number): InstancedBufferGeometry {
  const on = new Sewing(); figure(on, fine); on.place(id(), false).surface(fine ? 14 : 8, fine ? 10 : 7, (u, v) => { const x = (u - 0.5) * 2, w = 0.50 + 0.42 * v; return { p: [x * w, -v * 1.35 - 0.05 * x * x * v, -0.05 * Math.cos(x * 9) * v * v + 0.22 * x * x * (1 - 0.5 * v)], m: [x, v] }; }, of(CAPE, BONE.cape, "#ffd02e"), [0, -0.6, 6]);
  button(on, put(0, 0.62, 0.70, 0, Math.PI / 2 - 0.22), 0.27, of(STAR, BONE.body, GOLD), fine); return shaggy(on.done(), layers);
}
export const trickyUniforms = () => ({
  uBone: { value: Array.from({ length: BONES }, () => new Matrix4()) },
  /** x: how dizzy, y: step of time, z: one part of 1 for each layer of fleece, w: how long the curls are, in meters. */
  uLook: { value: new Vector4(0, 0, 0, 0.085) },
  /** Mouth: half its width, how much it smiles, how far it is open, how crooked. */
  uMouth: { value: new Vector4(0.3, 0.8, 0, 0) },
  /** Where the eyes look: x, y. z: how large the pupils are. */
  uGaze: { value: new Vector4(0, 0, 0.46, 0) },
  /** How far the lids are down, left and right, and how they slant. */
  uLids: { value: new Vector4(0.1, 0.1, 0.2, 0) },
  /** Heroes only: x he plays for the bad guys, y he is in danger. */
  uBad: { value: new Vector4() },
  uCurls: { value: null as Texture | null },
});
export type TrickyUniforms = ReturnType<typeof trickyUniforms>;
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; varying vec3 vW, vN, vL; varying vec2 vM; varying vec4 vTint; varying vec3 vKind; uniform mat4 uBone[${BONES}]; uniform vec4 uLook;
void main() {
  float layer = float(gl_InstanceID) * uLook.z; int bone = int(aKind.y + .5); vL = position; vM = aMeter; vTint = aTint; vKind = vec3(aKind, layer); mat4 m = uBone[bone];
  // Only fleece has more than one layer. The curls hang down a little.
  if (gl_InstanceID > 0 && aKind.x > .5) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec3 p = position + normal * layer * uLook.w * (bone == ${BONE.frill} ? .7 : 1.); p = (m * vec4(p, 1.)).xyz; vec4 w = modelMatrix * vec4(p, 1.); w.y -= layer * layer * uLook.w * .25;
  vW = w.xyz; vN = mat3(modelMatrix) * mat3(m) * normal; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAGMENT = (hero: boolean) => /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uCurls; varying vec3 vW, vN, vL; varying vec2 vM; varying vec4 vTint; varying vec3 vKind; uniform vec4 uLook, uMouth, uGaze, uLids, uBad;
${CLOTH}
void main() {
  ${hero ? "" : "shadeNear(vW);"}
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), extra = vec3(0.), albedo = vTint.rgb; if (dot(n, v) < 0.) n = -n; float is = vKind.x, layer = vKind.z, open = vTint.a, gloss = 0., tight = 20., soft = 1.; int bone = int(vKind.y + .5);
  if (is < .5) {
    vec4 c = curls(vM * 1.5); float bare = 0., cut = 0.; vec3 line = vec3(.13, .02, .045);
    if (bone == ${BONE.body}) {
      // A pale tummy with a seam around it, and one down his back.
      float d = length((vL.xy - vec2(0., .44)) / vec2(.54, .60)), px = fwidth(vL.x) + fwidth(vL.y), front = step(.1, vL.z); albedo = mix(albedo, vec3(.40, .62, .92), (1. - smoothstep(.97, 1.0, d)) * front);
      float seam = front > .5 ? abs(d - 1.) * .55 : abs(vL.x), run = front > .5 ? atan(vL.x, vL.y - .44) * 4.4 : vL.y * 7.; bare = 1. - smoothstep(.028, .045, seam); float stitch = (1. - smoothstep(.016, .016 + px, seam)) * smoothstep(.16, .22, abs(fract(run) - .5)); line = mix(albedo * .35, vec3(.90, .82, .62), stitch); cut = bare;
    }
    if (bone == ${BONE.head}) {
      // Cheeks. The hair is short around the mouth and the nose.
      float cheek = length((vec2(abs(vL.x), vL.y) - vec2(.63, .20)) / vec2(.17, .13)); albedo = mix(albedo, vec3(.92, .36, .46), (1. - smoothstep(.6, 1.1, cheek)) * step(.3, vL.z) * .85);
      if (vL.z > .72 && vL.y < .5) {
        float nose = length((vec2(abs(vL.x), vL.y) - vec2(.17, .36)) / vec2(.062, .040)); vec2 q = vL.xy - vec2(0., .10); float wide = uMouth.x, x = q.x / wide, in_ = 1. - x * x, px = fwidth(q.y) + .004; line = vec3(.10, .03, .10); cut = 1. - smoothstep(.9, 1.1, nose); bare = max(cut, 1. - smoothstep(1.3, 1.9, nose));
        if (in_ > 0.) { float mid = uMouth.y * .16 * (x * x - .35) + uMouth.w * x * .10, lift = sqrt(in_), up = mid + (.030 + uMouth.z * .07) * lift, down = mid - (.030 + uMouth.z * .23) * lift, k = smoothstep(down - px, down + px, q.y) * (1. - smoothstep(up - px, up + px, q.y)); bare = max(bare, smoothstep(down - .05, down - .02, q.y) * (1. - smoothstep(up + .02, up + .05, q.y)));
          if (k > .01) { vec3 dark = vec3(.15, .02, .05); if (uMouth.z > .08) { dark = mix(dark, vec3(.90, .32, .40), smoothstep(0., px * 2., (down + uMouth.z * .11 * lift) - q.y - .02 * x * x)); float low = up - .075, tooth = smoothstep(low - px, low + px, q.y) * (1. - smoothstep(.06 - px, .06 + px, abs(abs(q.x) - .075))); dark = mix(dark, vec3(.97, .94, .84), tooth); } line = mix(line, dark, k); cut = max(cut, k); } }
      }
    }
    if (layer > 0. && (c.z < layer * .92 + .04 || bare > .5)) discard;
    albedo = fleece(albedo, c, n, .5) * mix(.62, 1.12, layer); albedo = mix(albedo, line, cut); extra = albedo * .10; soft = 1. - cut;
  }
  else if (is < 1.5) {
    vec3 q = vL / vec3(.215, .25, .14); bool left = bone == ${BONE.eyeL}; float lid = left ? uLids.x : uLids.y, slant = (left ? 1. : -1.) * uLids.z, cut = 1. - 2. * lid + slant * q.x, px = fwidth(q.y) + .01, shut = smoothstep(cut - px, cut + px, q.y);
    vec2 c = q.xy - uGaze.xy * .40; float d = length(c * vec2(.88, 1.)); albedo = vec3(.95, .94, .90);
    if (uLook.x > .5) { float a = atan(c.y, c.x), s = fract(d * 2.1 - a / 6.283 - uLook.y * (left ? 1.3 : -1.3)); albedo = mix(albedo, vec3(.16, .14, .46), smoothstep(.42 - px, .42 + px, abs(s - .5) * 2.) * step(d, .92)); }
    else { albedo = mix(albedo, vec3(.30, .14, .05), 1. - smoothstep(uGaze.z + .12 - px, uGaze.z + .12 + px, d)); albedo = mix(albedo, vec3(.012, .008, .02), 1. - smoothstep(uGaze.z - px, uGaze.z + px, d)); extra += vec3(1.3) * (1. - shut) * max(1. - smoothstep(.15, .15 + px, length(c - vec2(-.16, .20))), 1. - smoothstep(.07, .07 + px, length(c - vec2(.15, -.17)))); }
    albedo = mix(albedo, vec3(.035, .13, .50), shut); albedo *= 1. - .5 * (1. - smoothstep(0., .18, abs(q.y - cut))) * (1. - shut) * step(q.y, cut) * step(.02, lid); gloss = mix(2.2, .1, shut); tight = 140.; soft = shut; }
  else if (is < 2.5) { float s = fract(vM.y * 5. + .12 * sin(vM.x * 6.28)), dip = 1. - smoothstep(.0, .13, min(s, 1. - s)); vec4 c = curls(vM * vec2(1.6, 1.8)); albedo *= (.90 + .16 * c.w) * (1. - .42 * dip) * mix(vec3(1.), vec3(1.05, .86, .66), smoothstep(.55, 1., vM.y)); float st = smoothstep(.22, .26, abs(fract(vM.x * 9.) - .5)) * (1. - smoothstep(.10, .14, abs(s - .5))) * .0; albedo *= 1. - st; extra = albedo * .08; gloss = .12; tight = 10.; }
  else if (is < 3.5) { float r = abs(sin(vM.x / 1.3 * 21.)), d = 1. - vM.y / 1.2; albedo *= mix(.60, 1.10, smoothstep(.0, .7, r)) * mix(.62, 1., smoothstep(.25, .62, vM.y)); extra = albedo * .08; }
  else if (is < 4.5) { vec4 c = curls(vL.xy * 2. + vL.z); albedo *= .86 + .22 * c.w; extra = albedo * .05; }
  else if (is < 5.5) { vec2 q = vec2(abs(vM.x), vM.y); float px = fwidth(vM.x) + fwidth(vM.y), hole = length(q - vec2(.17, 0.)) - .085; albedo = mix(albedo, vec3(.10, .06, .09), 1. - smoothstep(-px, px, hole)); extra = albedo * .22; gloss = 1.2; tight = 40.; soft = .3; }
  else if (is < 6.5) { albedo = cotton(albedo, vM * 1.6, (is - 6.) * 10., curls(vM)); extra = albedo * .08; soft = .6; }
  else { vec4 c = curls(vM * vec2(.8, 1.2)); albedo = fleece(albedo, c, n, .3); extra = albedo * .12; float d = starAt((vM - vec2(0., .56)) * vec2(1., -1.45), .40), px = fwidth(d); if (gl_FrontFacing == false || true) albedo = mix(albedo, vec3(.97, .95, .90), 1. - smoothstep(-px, px, d));
    ${hero ? "// One more hit, and he is turned: a tear right through the cape.\n    if (uBad.y > .5) { float y = vM.y * 5.5, k = abs(fract(y) - .5) * 2., off = abs(vM.x - .10 - .34 * (k - .5) - .10 * step(1., mod(y, 2.))), wide = .10 * smoothstep(.02, .3, vM.y) * (1. - smoothstep(.80, .97, vM.y)); albedo = mix(albedo, vec3(.95, .92, .82), 1. - smoothstep(wide * .9, wide, off)); albedo = mix(albedo, vec3(.05, .02, .05), 1. - smoothstep(wide * .45, wide * .55, off)); }" : ""} }
  ${hero ? "{ float g = dot(albedo, vec3(.3, .5, .2)); vec3 bad = (g + .05) * vec3(.62, .34, .95); albedo = mix(albedo, bad, uBad.x * .85); extra = mix(extra, vec3(dot(extra, vec3(.3, .5, .2))) * vec3(.55, .30, .85), uBad.x * .85); if (bone == " + BONE.head + " && is < .5) { float band = smoothstep(.40, .43, vL.y) * (1. - smoothstep(.84, .87, vL.y)) * step(.2, vL.z); albedo = mix(albedo, vec3(.02, .014, .045), uBad.x * band); extra *= 1. - .9 * uBad.x * band; } }" : ""}
  vec3 col = (albedo * shadeLight(vW, n) + extra + gloss * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), tight) * .34) * open + soft * sheen(albedo, n, v, vW) * 1.2;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const trickyMaterial = (own: TrickyUniforms, kind: "boss" | "hero") => new ShaderMaterial({ name: `tricky ${kind}`, side: DoubleSide, uniforms: { ...look, ...own }, vertexShader: VERTEX, fragmentShader: FRAGMENT(kind === "hero") });
export type P3 = V3;
