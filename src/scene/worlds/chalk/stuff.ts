/** One material for everything that stands in the classroom: drawn boards, sticks of chalk, wood, wet sponges and felt. */
import { DoubleSide, ShaderMaterial, Vector4, type Texture } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { CHALK, TOOTH } from "./grain.ts";
import { PANES } from "./light.ts";

/** What a surface is made of. BOARD: its place on the cloth is a place on the canvas of the drawings. All others: meters. A SPONGE with `extra` n is number n of the bouncy things, and swings when somebody bounces. A PEG with `extra` n is peg n. */
export const STONE = 0, BOARD = 1, WOOD = 2, SPONGE = 3, WOOL = 4, PEG = 5;

const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; uniform vec4 uSwing[SPONGES]; attribute vec4 aTint; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position;
  // uSwing: see createSwing in ../mosaic/stuff.ts. A sponge gets flat and wide, and swings back.
  if (abs(aKind.x - 3.) < .5 && aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; vW.y *= 1. - .26 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .18 * s.z * smoothstep(0., s.w, position.y)); }
  vN = normal; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${CHALK}
${PANES}
uniform sampler2D uDrawn, uGrain; uniform vec4 uPegs[PEGS]; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo; bool board = abs(vKind.x - 1.) < .5; if (board && dot(n, v) < 0.) n = -n;
  vec3 a = abs(n);
  // Chalk catches the tooth of the slate behind it, so on a board the grain lies in meters of the board, not of the picture.
  vec2 m = board ? (a.x > a.z ? vW.zy : vW.xy) / ${TOOTH.toFixed(2)} : vKind.x > 1.5 && vKind.x < 2.5 ? vM * vec2(.21, .55) : vM / 1.9;
  vec4 g = texture2D(uGrain, m); float far = smoothstep(.25, 1.1, length(fwidth(m)) * 130.), shine = 0.; bool peg = vKind.x > 4.5;
  // A peg is wiped away from the top down. The inside of what is left looks like a flat cut.
  if (peg) { float gone = uPegs[int(vKind.y + .5) - 1].z; if (gone > 0. && vW.y > uPegs[int(vKind.y + .5) - 1].w * (1. - gone) + (g.r - .5) * .16) discard; if (gone > 0. && dot(n, v) < 0.) n = vec3(0., 1., 0.); }
  if (board) {
    vec4 chalk = chalkOn(texture2D(uDrawn, vM).rgb, g.r, far); albedo = mix(vec3(.036, .058, .052) * (.76 + .5 * g.g), chalk.rgb * vec3(.86, .84, .80), chalk.a); shine = .5 * (1. - chalk.a);
  } else if (peg || vKind.x < .5) {
    // A stick of chalk: chipped and dusty, never smooth. The dust on it is paler than the chalk.
    float chip = smoothstep(.82, .95, g.a) * (1. - far); albedo = vTint.rgb * (.80 + .24 * g.g + .10 * g.r); albedo *= .90 + .16 * g.b; albedo = mix(albedo, albedo * .5, chip); albedo = mix(albedo, vec3(.86, .85, .82), .12 * smoothstep(.4, .95, g.r) + .25 * smoothstep(.6, 1., n.y)); n = normalize(n + (g.rgb - .5) * .28 * (1. - far));
  } else if (vKind.x < 2.5) {
    albedo = vTint.rgb * (.62 + .62 * g.b); shine = .35; n = normalize(n + (g.b - .5) * .12);
    // Chalk dust has settled on everything that looks up.
    albedo = mix(albedo, vec3(.74, .73, .70), smoothstep(.55, 1., n.y) * (.25 + .55 * smoothstep(.45, .9, g.g)));
  } else if (vKind.x < 3.5) {
    float pore = 1. - smoothstep(.08, .30, g.a); albedo = vTint.rgb * (.78 + .4 * g.g) * mix(1., .30, pore * (1. - far * .5)); n = normalize(n + (g.arb - .5) * .5 * (1. - far)); shine = .55 * (1. - pore);
  } else { albedo = vTint.rgb * (.7 + .5 * g.r); albedo = mix(albedo, vec3(.7), .3 * smoothstep(.5, .9, g.g)); }
  float sun = panesAt(vW), key = max((dot(n, uKey) + .18) / 1.18, 0.); vec3 light = shadeLight(vW, n) + uKeyColor * (board ? max(key, .95) * sun - key : key * (sun - 1.) * .78); vec3 halfway = normalize(uKey + v);
  float edge = 1. - max(dot(n, v), 0.); edge *= edge;
  vec3 col = albedo * light * vTint.a * (board ? 1.3 : 1.) + shine * (uKeyColor * sun * pow(max(dot(n, halfway), 0.), 22.) * .16 + uSkyLow * (.02 + .16 * edge * edge)) * vTint.a;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const stuff = (drawn: Texture, grain: Texture, sponges: readonly Solid[], pegs: Vector4[]) => new ShaderMaterial({ defines: { SPONGES: Math.max(1, sponges.length), PEGS: pegs.length }, name: "chalk and wood", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uDrawn: { value: drawn }, uGrain: { value: grain }, uPegs: { value: pegs }, uSwing: { value: sponges.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } } });
