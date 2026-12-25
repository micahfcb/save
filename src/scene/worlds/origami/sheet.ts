/** The paper. One material for all: a colored front, a white back, fibers, creases, cut edges, and light that comes through from behind. */
import { DataTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping, ShaderMaterial, Vector4, type Texture } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { SUN_GLSL } from "./light.ts";

const SIDE = 512;
/** r: soft clouds in the pulp. g: long fibers. b: fine tooth. It is worked out while the world loads, and repeats. */
export function drawFibers(smooth: number): DataTexture {
  const all = SIDE * SIDE, cloud = new Float32Array(all), hair = new Float32Array(all); let s = 31; const roll = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (const [cells, much] of [[6, 0.5], [17, 0.3], [47, 0.2]] as const) { const grid = Float32Array.from({ length: cells * cells }, roll); for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) { const u = x / SIDE * cells, v = y / SIDE * cells, i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, k = p * p * (3 - 2 * p), l = q * q * (3 - 2 * q), at = (m: number, n: number) => grid[(n % cells) * cells + m % cells]; cloud[y * SIDE + x] += much * ((at(i, j) * (1 - k) + at(i + 1, j) * k) * (1 - l) + (at(i, j + 1) * (1 - k) + at(i + 1, j + 1) * k) * l); } }
  // Long thin fibers that curl a little, as in handmade paper.
  for (let f = 0; f < 420; f++) { let x = roll() * SIDE, y = roll() * SIDE, a = roll() * 6.28; const far = 30 + roll() * 130, bend = (roll() - 0.5) * 0.05, much = 0.25 + roll() * 0.6; for (let i = 0; i < far; i++) { a += bend + (roll() - 0.5) * 0.08; x += Math.cos(a); y += Math.sin(a); const at = (((Math.floor(y) % SIDE) + SIDE) % SIDE) * SIDE + ((Math.floor(x) % SIDE) + SIDE) % SIDE; hair[at] = Math.min(1, hair[at] + much * Math.sin(i / far * Math.PI)); } }
  const data = new Uint8Array(all * 4); for (let i = 0; i < all; i++) { data[i * 4] = cloud[i] * 255; data[i * 4 + 1] = hair[i] * 255; data[i * 4 + 2] = roll() * 255; data[i * 4 + 3] = 255; }
  const t = new DataTexture(data, SIDE, SIDE, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = smooth; t.needsUpdate = true; return t;
}

const VERTEX = /* glsl */ `
attribute vec3 aFar, aEdge, aSheet; attribute vec4 aTint; uniform vec4 uSwing[SPRINGS]; varying vec3 vW, vN, vFar, vEdge, vSheet; varying vec4 vTint; uniform float uTime;
#ifdef FLOCK
attribute vec4 aBird, aLook;
/** A crane that looks along +x. Its wings turn about the back, and their ends follow a little later. */
void beat(inout vec3 p, inout vec3 n) {
  float side = sign(p.z), out1 = max(abs(p.z) - .17, 0.), t = uTime * 3.1 + aLook.w, glide = .45 + .55 * smoothstep(-.3, .5, sin(uTime * .37 + aLook.w)), a = (.18 + .52 * glide * sin(t - out1 * .9)) * step(.001, out1) * side, c = cos(a), s = sin(a);
  if (out1 > 0.) { vec2 q = vec2(p.y - .2, p.z - side * .08); p.yz = vec2(q.x * c + q.y * s, q.y * c - q.x * s) + vec2(.2, side * .08); n.yz = vec2(n.y * c + n.z * s, n.z * c - n.y * s); }
  p.y -= .10 * glide * sin(t - .5);
}
#endif
void main() {
  vec3 p = position, n = normal; vTint = aTint;
#ifdef FLOCK
  beat(p, n); vTint.rgb *= aLook.rgb; float turn = atan(aBird.x, -aBird.z), c = cos(turn), s = sin(turn); p = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c) * aBird.w + aBird.xyz; n = vec3(n.x * c - n.z * s, n.y, n.x * s + n.z * c);
#endif
  vW = (modelMatrix * vec4(p, 1.)).xyz;
  // uSwing: see createSwing in ../mosaic/stuff.ts. A paper spring is pressed flat, and jumps back.
  if (aSheet.z > .5) { vec4 s = uSwing[int(aSheet.z + .5) - 1]; vW.y *= 1. - .34 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .10 * s.z); }
  vN = mat3(modelMatrix) * n; vFar = aFar; vEdge = aEdge; vSheet = aSheet; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
/** Creases, cut edges and the shadow of a sheet on top. x: crease, y: cut edge, z: shade beside them. */
export const EDGES = /* glsl */ `
vec3 edgesAt(vec3 far, vec3 edge, float wide) {
  vec3 px = fwidth(far) * .75, w1 = vec3(.007 * wide), w2 = vec3(.016 * wide), thin1 = min(vec3(1.), w1 * 1.6 / px), thin2 = min(vec3(1.), w2 * 1.6 / px);
  vec3 crease = (1. - smoothstep(w1, w1 + px * 1.3, far)) * thin1 * step(.5, edge) * step(edge, vec3(1.5)), cut = (1. - smoothstep(w2, w2 + px * 1.3, far)) * thin2 * step(1.5, edge) * step(edge, vec3(2.5));
  // Beside a fold the paper bends a little and gets darker, and below a sheet lies its soft shadow.
  vec3 fold = exp(-far / (.11 * wide)) * .13 * step(.5, edge) * step(edge, vec3(1.5)), under = exp(-far / (.20 * wide)) * .46 * step(2.5, edge);
  return vec3(max(crease.x, max(crease.y, crease.z)), max(cut.x, max(cut.y, cut.z)), max(max(fold.x, max(fold.y, fold.z)), max(under.x, max(under.y, under.z))));
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${SUN_GLSL}
${EDGES}
uniform sampler2D uFiber; varying vec3 vW, vN, vFar, vEdge, vSheet; varying vec4 vTint;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), a = abs(n); bool front = dot(n, v) > 0.; if (!front) n = -n;
  vec2 m = a.y > a.x && a.y > a.z ? vW.xz : a.x > a.z ? vW.zy : vW.xy; vec4 g = texture2D(uFiber, m / (2.3 * vSheet.y));
  vec3 lines = edgesAt(vFar, vEdge, vSheet.y), dye = front ? vTint.rgb : vec3(.80, .76, .70);
  vec3 albedo = dye * (.88 + .18 * g.r + .06 * g.b - .10 * g.g); albedo = mix(albedo, albedo * 1.12 + .055, lines.x * .8); albedo = mix(albedo, vec3(.93, .90, .84), lines.y * .92); albedo *= 1. - lines.z;
  // The cut edge is turned over once, as in most folded things. There the sheet is double: against the light it is a darker band.
  vec3 hem = vec3(.15 * vSheet.y), at = step(1.5, vEdge) * step(vEdge, vec3(2.5)), px = fwidth(vFar) + .001, band = at * (1. - smoothstep(hem - px, hem + px, vFar)); float twice = max(band.x, max(band.y, band.z)), brim = dot(at * exp(-abs(vFar - hem) / (.03 * vSheet.y)), vec3(1.)); albedo *= 1. - .10 * min(brim, 1.);
  // Light from behind goes through the sheet and takes its color. Each further layer keeps more of it back. Toward the sun it is brightest.
  float through = max(dot(-n, uKey), 0.) * .75 + .25, toSun = max(dot(-v, SUN), 0.), glow = through * (.34 + .85 * pow(toSun, 14.)) * exp(-(vSheet.x - 1. + twice * .55) * .95) * (.70 + .50 * g.r - .42 * g.g) * (1. - lines.z * 1.2) * (1. - .35 * lines.x);
  // Deep between two layers little light arrives, from the front and from behind.
  glow *= .3 + .7 * vTint.a;
  vec3 light = shadeLight(vW, n) * vTint.a, glass = pow(max(vTint.rgb, vec3(.02)), vec3(.80));
  vec3 col = albedo * light + glass * uKeyColor * glow * .80;
  // The sun itself, seen through the paper: a soft round glow, softer the more sheets lie before it.
  if (dot(n, uKey) < .2) col += glass * uKeyColor * (2.1 * smoothstep(.9952, .9972, toSun) + .28 * pow(toSun, 60.)) * exp(-(vSheet.x - 1. + twice * .55) * 1.3) * (.8 + .3 * g.r - .3 * g.g);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/** `flock`: for the cranes in the sky, see flock.ts. */
export const sheet = (fiber: Texture, springs: readonly Solid[], flock = false) => new ShaderMaterial({ name: "folded paper", defines: { SPRINGS: Math.max(1, springs.length), ...(flock && { FLOCK: 1 }) }, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uFiber: { value: fiber }, /* As many entries as SPRINGS says, also without a spring: an empty list stops the page. */ uSwing: { value: springs.length ? springs.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) : [new Vector4()] } } });
