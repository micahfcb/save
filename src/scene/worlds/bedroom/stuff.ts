import { DRAFT } from "./drafting.ts";
/** One material for everything in the bedroom: painted wood, plush, shiny plastic, knitted wool, paper, a quilt, steel, and what glows in the dark. */
import { DoubleSide, ShaderMaterial, Vector4, type Texture } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { BED, n1 } from "./light.ts";
import { ROOM } from "./room.ts";

/** What a surface is made of. Its place on the cloth is in meters; for KNIT in ribs around and stitches along. PLUSH with `extra` n is number n of the bouncy things, and swings when somebody bounces. GLOW shines by itself, `extra` says how much. */
export const WOOD = 0, PLUSH = 1, PLASTIC = 2, KNIT = 3, PAPER = 4, QUILT = 5, STEEL = 6, GLOW = 7;

/** Color and light of every surface here, also of the moving things. Needs vW, n, v, kind, more, at (place on the cloth) and tint. */
export const SURFACE = /* glsl */ `
uniform sampler2D uGrain;
vec3 surfaceAt(vec3 p, vec3 n, vec3 v, float kind, float more, vec2 at, vec4 tint) {
  vec3 albedo = tint.rgb, extra = vec3(0.); float gloss = 0., tight = 20., edge = 1. - max(dot(n, v), 0.), wrap_ = 1.;
  if (kind > 6.5) return albedo * (more + .0) * (.75 + .25 * max(dot(n, v), 0.));
  vec2 m = kind < .5 ? at * vec2(.10, .30) : kind < 1.5 ? at / 1.1 : at / 2.6; vec4 g = texture2D(uGrain, m); float far = smoothstep(.25, 1.1, length(fwidth(m)) * 120.); g = mix(g, vec4(.5), far * .85);
  if (kind < .5) {
    // Paint on wood: the grain shows a little, and the edges are worn by many small hands.
    albedo *= .84 + .26 * g.b; albedo = mix(albedo, vec3(.42, .27, .15), .55 * smoothstep(.93, .99, g.g) * (1. - far)); gloss = .42; tight = 26.; extra = roomAt(reflect(-v, n), .9) * (.02 + .30 * edge * edge * edge);
  } else if (kind < 1.5) {
    // Plush: dark in the folds of the pile, and a bright rim where the hairs stand against the light.
    albedo *= .62 + .62 * g.a; n = normalize(n + (vec3(g.r, g.a, g.g) - .5) * .5 * (1. - far)); extra = tint.rgb * (uFillUp * 1.0 + uKeyColor * .34 * max(dot(n, uKey) + .3, 0.)) * edge * edge * 1.1;
  } else if (kind < 2.5) {
    gloss = 1.; tight = 80.; extra = roomAt(reflect(-v, n), .35) * (.07 + .85 * edge * edge * edge) + tint.rgb * uKeyColor * .04;
  } else if (kind < 3.5) {
    // Ribs, and the V of each stitch between them.
    vec2 k = vec2(fract(at.x) - .5, fract(at.y + abs(fract(at.x) - .5) * .9) - .5); float rib = cos(k.x * 6.283), loop_ = smoothstep(.5, .2, abs(k.y)), stay = 1. - smoothstep(.15, .6, max(fwidth(at.x), fwidth(at.y)));
    albedo *= mix(.82, .52 + .42 * (rib * .5 + .5) + .18 * loop_, stay); extra = tint.rgb * uFillUp * edge * edge * .8;
  } else if (kind < 4.5) { albedo *= .90 + .14 * g.g; }
  else if (kind < 5.5) {
    // A quilt: soft squares with a seam between them.
    vec2 q = fract(at / 1.7) - .5, id = floor(at / 1.7); float seam = max(abs(q.x), abs(q.y)), k = roomHash(id + 3.), puff = 1. - smoothstep(.30, .5, seam);
    vec3 other = k > .75 ? vec3(.62, .54, .40) : k > .5 ? vec3(.12, .17, .42) : k > .25 ? vec3(.42, .20, .30) : vec3(.16, .30, .34); albedo = mix(tint.rgb, other, step(.18, fract(k * 7.3))) * (.55 + .45 * puff) * (.88 + .24 * g.g);
    vec3 t = normalize(cross(vec3(0., 1., .001), n)), u = cross(n, t); n = normalize(n + (t * q.x + u * q.y) * smoothstep(.16, .5, seam) * 1.1); extra = albedo * uFillUp * edge * edge * .6;
  } else { albedo = vec3(.06); vec3 d = reflect(-v, normalize(n + (g.b - .5) * .10)); float band = .5 + .5 * cos(atan(d.x, -d.z) * 2. - 1.); extra = (roomAt(d, .5) * 1.3 + vec3(.50, .52, .60) * band * band * .55) * tint.rgb; gloss = 1.6; tight = 40.; }
  // Below the bed the light of the room is gone, and what the torch and the lamp of the jail give stays.
  float under = smoothstep(${n1(BED.front)}, ${n1(BED.front - 6)}, p.z) * (1. - smoothstep(${n1(BED.half)}, ${n1(BED.half + 2)}, abs(p.x))) * (1. - smoothstep(${n1(BED.top - 0.6)}, ${n1(BED.top)}, p.y)), key = mix(1., .42, under);
  float up = n.y * .5 + .5; vec3 front = normalize(vec3(.5, .55, .7) * mat3(viewMatrix));
  vec3 light = uKeyColor * key * max((dot(n, uKey) + .18) / 1.18, 0.) + mix(uFillDown, uFillUp, up * up * (3. - 2. * up)) * mix(1., .62, under) + uFront * max(dot(n, front) * .75 + .25, 0.) + spotLight(p, n);
  // The moon comes in from the left.
  light += vec3(.16, .28, .62) * max(dot(n, normalize(vec3(-.85, .45, .1))), 0.) * (1. - under);
  return (albedo * light + extra * mix(1., .55, under) + gloss * uKeyColor * key * pow(max(dot(n, normalize(uKey + v)), 0.), tight) * .5) * tint.a;
}`;

const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; uniform vec4 uSwing[SWINGS]; attribute vec4 aTint; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position;
  // uSwing: see createSwing in ../mosaic/stuff.ts. A pillow gets flat and wide, and swings back.
  if (abs(aKind.x - 1.) < .5 && aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; vW.y *= 1. - .34 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .20 * s.z * smoothstep(0., s.w, position.y)); }
  vN = normal; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${DRAFT}
${SHADE}
${ROOM}
${SURFACE}
varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n;
  vec3 col = surfaceAt(vW, n, v, vKind.x, vKind.y, vM, vTint);
  if(vKind.x<5.5 && vW.y>.35) {
    vec2 sheet=vec2(vW.x+.51*vW.z,vW.y+.36*vW.z);
    col=mix(col,blueprint(col,sheet*.33,abs(dot(n,v))),.63);
  }
  gl_FragColor = vec4(vKind.x > 6.5 ? shadeGrade(col) : shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const stuff = (grain: Texture, pillows: readonly Solid[]) => new ShaderMaterial({ defines: { SWINGS: Math.max(1, pillows.length) }, name: "things of the bedroom", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uGrain: { value: grain }, uSwing: { value: pillows.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } } });
/** The same surfaces for things that move: one shape, many places. */
export const moving = (grain: Texture) => new ShaderMaterial({ name: "moving things of the bedroom", side: DoubleSide, uniforms: { ...look, uGrain: { value: grain } }, fragmentShader: FRAGMENT, vertexShader: /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; attribute vec2 aMove; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() { mat4 m = modelMatrix * instanceMatrix; vW = (m * vec4(position, 1.)).xyz; vN = normalize(mat3(m) * normal); vM = aMeter; vKind = aKind; vTint = aTint;
  // aMove.x: how much what glows is lit, y: a tint of light over all.
  if (aKind.x > 6.5) vKind.y = aKind.y * aMove.x; else vTint.rgb = mix(aTint.rgb, vec3(.55, 1., .35), aMove.y * .5); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }` });
