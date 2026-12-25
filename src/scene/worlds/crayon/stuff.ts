/** One material for everything in the kitchen: drawn sheets, wax crayons, plastic magnets, rubber, card, and the enamel and steel of the fridge. */
import { DoubleSide, ShaderMaterial, Vector4, type Texture } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { KITCHEN } from "./kitchen.ts";
import { SHADOWS } from "./light.ts";
import { WAX as WAX_ON } from "./wax.ts";

/** What a surface is made of. SHEET: its place on the cloth is a place on the canvas of the drawings. All others: meters. RUBBER with `extra` n is number n of the bouncy things, and swings when somebody bounces. */
export const WAX = 0, SHEET = 1, CARD = 2, RUBBER = 3, PLASTIC = 4, ENAMEL = 5, STEEL = 6;

const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; uniform vec4 uSwing[SWINGS]; attribute vec4 aTint; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position;
  // uSwing: see createSwing in ../mosaic/stuff.ts. An eraser gets flat and wide, and swings back.
  if (abs(aKind.x - 3.) < .5 && aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; vW.y *= 1. - .26 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .18 * s.z * smoothstep(0., s.w, position.y)); }
  vN = normal; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${WAX_ON}
${KITCHEN}
${SHADOWS}
uniform sampler2D uDrawn, uGrain; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo, extra = vec3(0.); bool sheet = abs(vKind.x - 1.) < .5; bool behind = dot(n, v) < 0.; if (sheet && behind) n = -n;
  vec3 a = abs(n); vec2 m = sheet ? (a.x > a.z ? vW.zy : vW.xy) / TOOTH : vKind.x > 5.5 ? vM * vec2(.05, 1.4) : vM / 1.7;
  vec4 g = texture2D(uGrain, m); float far = smoothstep(.25, 1.1, length(fwidth(m)) * 130.), gloss = 0., tight = 30.;
  float edge = 1. - max(dot(n, v), 0.); edge *= edge; edge *= edge;
  if (sheet) {
    // Light shines a little through the paper from behind.
    vec4 wax = waxOn(texture2D(uDrawn, vM).rgb, g.r, far); albedo = mix(vec3(.80, .765, .69) * (.96 + .06 * g.g), wax.rgb * .92, behind ? 0. : wax.a); gloss = behind ? 0. : wax.a * .12; tight = 14.;
  } else if (vKind.x < .5) {
    // Wax: scraped, with a white bloom on the edges and a milky depth.
    albedo = vTint.rgb * (.84 + .22 * g.g); albedo = mix(albedo, vec3(.72, .70, .72), .10 * smoothstep(.55, 1., g.r) * (1. - far)); extra = vTint.rgb * uKeyColor * .10; n = normalize(n + (g.rgb - .5) * .12 * (1. - far)); gloss = .30; tight = 18.;
  } else if (vKind.x < 2.5) { albedo = vTint.rgb * (.92 + .10 * g.g + .06 * g.r); }
  else if (vKind.x < 3.5) { albedo = vTint.rgb * (.86 + .20 * g.g); albedo = mix(albedo, vec3(.20, .22, .26), .22 * smoothstep(.72, .98, g.g)); gloss = .06; tight = 8.; }
  else if (vKind.x < 4.5) { albedo = vTint.rgb; gloss = 1.; tight = 90.; extra = vTint.rgb * uKeyColor * .05; }
  else if (vKind.x < 5.5) {
    // Enamel: deep color under a clear coat that is not quite even. The kitchen lies in it, soft.
    albedo = vTint.rgb; n = normalize(n + vec3((g.g - .5) * .016, (g.b - .5) * .010, 0.)); gloss = .8; tight = 34.; extra = kitchenAt(reflect(-v, n), .55) * (.10 + .60 * edge);
  } else {
    // Brushed steel: the room is drawn out along the strokes.
    vec3 d = reflect(-v, normalize(n + (mix(g.b, .5, far) - .5) * .10)); albedo = vec3(.05); float brush = mix(g.b, .5, far), band = .5 + .5 * cos(atan(d.x, -d.z) * 2.6 - 1.1); extra = (kitchenAt(d, 1.) * .35 + vec3(.60, .63, .70) * (.05 + .95 * band * band * band)) * vTint.rgb * (.84 + .32 * brush); gloss = 1.6; tight = 22.;
  }
  float open = vKind.x > 4.5 && vKind.x < 5.5 && n.z > .8 ? doorLight(vW.xy) : 1.; vec3 halfway = normalize(uKey + v);
  vec3 col = (albedo * shadeLight(vW, n) * open + extra * mix(1., open, .5) + gloss * uKeyColor * pow(max(dot(n, halfway), 0.), tight) * .34 * open) * vTint.a;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const stuff = (drawn: Texture, grain: Texture, erasers: readonly Solid[]) => new ShaderMaterial({ defines: { SWINGS: Math.max(1, erasers.length) }, name: "paper, wax and steel", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uDrawn: { value: drawn }, uGrain: { value: grain }, uSwing: { value: erasers.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } } });
