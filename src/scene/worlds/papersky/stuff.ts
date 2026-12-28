/** What everything in Paper Sky is made of, and how it moves: one material. `aKind.x` = surface + 16 * motion, `aKind.y` belongs to the motion. */
import { DoubleSide, ShaderMaterial, Vector2, Vector4, type Texture } from "three";
import { BOARDS, FANS } from "../../../worlds/papersky.ts";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { PAPER } from "./paper.ts";

/** Surfaces. CARD: a folded sheet, each face flat. STRIPE: the same with slanted white stripes, DOTS with white dots, LINES: a sheet out of a school book, all in meters. TISSUE: a ball of honeycomb tissue, x counts its leaves. CORK. PAINT: smooth and shiny. RINGS: the target, x and y from its middle. STRING. */
export const CARD = 0, STRIPE = 1, DOTS = 2, LINES = 3, TISSUE = 4, CORK = 5, PAINT = 6, RINGS = 7, STRING = 8;
/** Motions. FLUTTER: in the wind, `aMeter.x` meters from where it is fixed. BOUNCE: springy, its number. BOB: it floats, a phase. SPIN: a pinwheel, its number. HEAD: turns with the fan, its number. BLADE: and spins in it. FOOT: only there with its fan. BOARD: hangs from a kite, its number. FLAP: wings, `aMeter.x` = how far out. */
export const FLUTTER = 16, BOUNCE = 32, BOB = 48, SPIN = 64, HEAD = 80, BLADE = 96, FOOT = 112, BOARD = 128, FLAP = 144;
/** The middle of the head of a fan over the ground. */
export const HUB = 2.25;

const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform vec4 uSwing[SWINGS], uMill[MILLS], uFan[${FANS.length}], uBoard[${BOARDS.length}]; uniform vec2 uTurn[${FANS.length}]; uniform float uTime; varying vec3 vW; varying vec2 vM, vKind; varying vec4 vTint;
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
void main() {
  vec3 p = position; float move = floor(aKind.x / 16.), is = aKind.x - move * 16.; int i = int(aKind.y + .5); vKind = vec2(is, 0.); vTint = aTint; vM = aMeter;
  if (move == 1.) { float x = aMeter.x, a = uTime * 4.6 - x * 1.9 + p.x * .4 + p.z * .3, k = .15 * x / (1. + .2 * x); p += vec3(sin(a) * k * .6, cos(a * .8) * k * .5, cos(a) * k); }
  else if (move == 2.) { vec4 s = uSwing[i - 1]; p.y *= 1. - .34 * s.z; p.xz = s.xy + (p.xz - s.xy) * (1. + .20 * s.z * smoothstep(0., s.w, position.y)); }
  else if (move == 3.) { p.y += .22 * sin(uTime * .9 + aKind.y); p.x += .12 * sin(uTime * .63 + aKind.y * 2.); }
  // A pinwheel: x, y in its plane, turned by its phase, then to where it looks.
  else if (move == 4.) { vec4 s = uMill[i]; p.xy = rot(uTime * (1.7 + .5 * float(i))) * p.xy; p.xz = rot(s.w) * p.xz; p += s.xyz; }
  else if (move >= 5. && move <= 7.) {
    vec4 f = uFan[i]; vec2 t = uTurn[i]; float there = f.w * f.w * (3. - 2. * f.w), pop = there + .35 * sin(there * 3.1416);
    if (move == 6.) p.xy = rot(t.x) * p.xy; if (move <= 6.) { p.y += .03 * t.y * sin(uTime * 34.); p.y += ${HUB.toFixed(2)}; p.xz = rot(f.z) * p.xz; }
    p *= max(pop, .001); p.xz += f.xy;
  }
  // A board comes down on the strings of its kite. When somebody hits it, it swings.
  else if (move == 8.) { vec4 b = uBoard[i]; float s = b.z * .16 * sin(uTime * 13.) ; p.yz = rot(s) * vec2(p.y - 7., p.z) + vec2(7., 0.); p.x += .10 * sin(uTime * 1.1 + b.x); p.xz = rot(b.y) * p.xz; p.y += (1. - b.x) * (1. - b.x) * 16. + .08 * sin(uTime * 1.4); p *= step(.002, b.x); p.xz += vec2(uAt(i)); vKind.y = b.w; }
  else if (move == 9.) { float a = uTime * 3.1 + aKind.y; p.y += sin(a) * aMeter.x * .55 + .5 * sin(a * .5) - .2 * cos(a); p.x += .9 * sin(uTime * .21 + aKind.y); }
  vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`.replace("void main() {", `vec2 uAt(int i) { ${BOARDS.map((b, i) => `if (i == ${i}) return vec2(${b.pos[0].toFixed(3)}, ${b.pos[2].toFixed(3)});`).join(" ")} return vec2(0.); }\nvoid main() {`);
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${PAPER}
varying vec3 vW; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW);
  // Paper is folded, not round: every face is flat, so its light is worked out from the face itself.
  vec3 n = normalize(cross(dFdx(vW), dFdy(vW))), v = normalize(cameraPosition - vW), c = vTint.rgb, col; if (dot(n, v) < 0.) n = -n; float is = floor(vKind.x + .5), px = length(fwidth(vM)), edge = 1. - max(dot(n, v), 0.); vec3 h = normalize(uKey + v);
  #ifdef LOW
  float grain = .5;
  #else
  float grain = texture2D(uWrinkles, vM * .55).b;
  #endif
  if (is < .5) col = sheet(c, vW, n, grain);
  else if (is < 1.5) col = sheet(mix(c, vec3(.96, .95, .90), strips((vM.x + vM.y) * 1.1, .5)), vW, n, grain);
  else if (is < 2.5) { vec2 g = vM * 2.2; g.x += .5 * mod(floor(g.y), 2.); float d = length(fract(g) - .5), e = max(px * 2.2, .01); col = sheet(mix(c, vec3(.97, .96, .92), 1. - smoothstep(.24 - e, .24 + e, d)), vW, n, grain); }
  else if (is < 3.5) { float e = max(px, .004), l = abs(fract(vM.y * 3.4) - .5) / 3.4; vec3 k = mix(c, vec3(.36, .60, .90), (1. - smoothstep(.012, .012 + e, l)) * (1. - smoothstep(.05, .22, px)) * .8); k = mix(k, vec3(.95, .35, .38), (1. - smoothstep(.02, .02 + e, abs(vM.x))) * .8); col = sheet(k, vW, n, grain); }
  else if (is < 4.5) {
    // Honeycomb: thin leaves that stand out from the middle, darker between them. They glow against the light.
    float a = fract(vM.x) - .5, comb = abs(fract(vM.y * 5. + step(0., a) * .5) - .5), stay = 1. - smoothstep(.15, .6, fwidth(vM.x)), leaf = mix(.78, .52 + .62 * smoothstep(.0, .42, abs(a)) - .10 * comb, stay); vec3 r = normalize(vW - vec3(vKind.y, 0., 0.));
    col = c * leaf * (shadeLight(vW, n) + uKeyColor * (.10 + .30 * edge * edge)) * mix(.70, 1.15, smoothstep(0., 2.2, vW.y));
  }
  else if (is < 5.5) { float g = paperHash(floor(vM * 26.)), b = paperHash(floor(vM * 11. + .5)); col = c * (.80 + .30 * g * (1. - smoothstep(.03, .12, px)) + .16 * b) * shadeLight(vW, n); }
  else if (is < 6.5) col = c * shadeLight(vW, n) + uKeyColor * pow(max(dot(n, h), 0.), 40.) * .5 + skyMirror(reflect(-v, n), .7) * (.03 + .25 * edge * edge * edge);
  else if (is < 7.5) {
    // The target: rings of paper. When the wind blows there they shine one after the other, inward.
    float r = length(vM), k = floor(r / .29), e = max(px, .004), odd = mod(k, 2.); vec3 a = mix(vec3(.93, .20, .20), vec3(.98, .96, .92), odd); if (k < .5) a = vec3(1., .76, .12); float f = fract(r / .29); a *= .72 + .28 * smoothstep(0., .22, f); col = sheet(a, vW, n, grain); col += vec3(1., .80, .25) * vKind.y * (.30 + .55 * smoothstep(.55, 1., sin(r * 5. + uTime * 9.)));
  }
  else col = c * (shadeLight(vW, vec3(0., 1., 0.)) * .8 + .1);
  gl_FragColor = vec4(shadeFinish(col * vTint.a, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type Mill = { at: [number, number, number]; yaw: number };
export const puffsOf = (solids: readonly Solid[]) => solids.filter((s) => s.bouncy);
/** uFan: where it stands (x, z), its yaw, how much of it is there. uTurn: angle of its blades, how strong it blows. uBoard: there (0 to 1), yaw, how much it swings, 1 when the wind blows there. */
export const stuff = (wrinkles: Texture, puffs: readonly Solid[], mills: readonly Mill[], low: boolean) => new ShaderMaterial({
  name: "paper things", defines: { SWINGS: Math.max(1, puffs.length), MILLS: Math.max(1, mills.length), ...(low ? { LOW: 1 } : {}) }, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide,
  uniforms: { ...look, uWrinkles: { value: wrinkles }, uSwing: { value: (puffs.length ? puffs : [{ pos: [0, 0, 0], h: 1 }]).map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) }, uMill: { value: (mills.length ? mills : [{ at: [0, 0, 0], yaw: 0 }]).map((m) => new Vector4(m.at[0], m.at[1], m.at[2], m.yaw)) },
    uFan: { value: FANS.map((f) => new Vector4(f.pos[0], f.pos[2], 0, 0)) }, uTurn: { value: FANS.map(() => new Vector2()) }, uBoard: { value: BOARDS.map((b) => new Vector4(0, Math.PI - b.heading, 0, 0)) } },
});
