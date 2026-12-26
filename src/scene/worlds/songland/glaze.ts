/** The one material of Laca Land: thick shiny glaze over cream clay, with fine cracks in it, brush marks, and light edges where it has run off. The boss and his drums are made of it too. */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, ShaderMaterial, type Texture } from "three";
import { SHADE, look } from "../../kit.ts";
import { KIND } from "./kiln.ts";

const SIDE = 256;
/** One tile of 2 m. r: strokes of a wide brush, g: cracks, b: specks, a: soft clouds of thick and thin. */
export function fireSurface(smooth: number): DataTexture {
  const data = new Uint8Array(SIDE * SIDE * 4); let seed = 77; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const CELLS = 9, at = Array.from({ length: CELLS * CELLS }, () => [0.12 + 0.76 * roll(), 0.12 + 0.76 * roll()]), grid = 32, noise = Array.from({ length: grid * grid }, roll);
  const cloud = (x: number, y: number, many: number) => { const u = x * many, v = y * many, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, s = f * f * (3 - 2 * f), t = g * g * (3 - 2 * g), q = (a: number, b: number) => noise[((b % many) * 7 % grid) * grid + ((a % many) * 5 % grid)]; return (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t; };
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
    const u = x / SIDE * CELLS, v = y / SIDE * CELLS, i = Math.floor(u), j = Math.floor(v); let one = 9, two = 9;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const p = at[((j + b + CELLS) % CELLS) * CELLS + ((i + a + CELLS) % CELLS)], d = Math.hypot(i + a + p[0] - u, j + b + p[1] - v); if (d < one) { two = one; one = d; } else if (d < two) two = d; }
    const k = (y * SIDE + x) * 4, fx = x / SIDE, fy = y / SIDE; data[k] = 255 * (0.55 * cloud(fx, fy, 4) + 0.45 * (cloud(fx, fy, 2) * 0.5 + 0.5 * (0.5 + 0.5 * Math.sin((fy * 14 + cloud(fx, fy, 4) * 1.4) * Math.PI * 2)))); data[k + 1] = 255 * Math.max(0, 1 - (two - one) / 0.055); data[k + 2] = 0; data[k + 3] = 255 * (0.6 * cloud(fx, fy, 2) + 0.4 * cloud(fx, fy, 8));
  }
  for (let s = 0; s < 46; s++) { const x = Math.floor(roll() * SIDE), y = Math.floor(roll() * SIDE), r = 0.8 + 1.5 * roll(); for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const k = (((y + b + SIDE) % SIDE) * SIDE + ((x + a + SIDE) % SIDE)) * 4 + 2; data[k] = Math.max(data[k], 255 * Math.max(0, Math.min(1, r - Math.hypot(a, b) + 0.5))); } }
  const t = new DataTexture(data, SIDE, SIDE, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = smooth; t.needsUpdate = true; return t;
}

const VERTEX = /* glsl */ `
#include <common>
${SHADE}
attribute vec4 aGlaze, aOver, aHow; varying vec3 vW, vN, vR, vM; varying vec4 vGlaze; varying vec3 vOver; varying vec3 vHow; HEAD
void main() {
  vec3 p = position, n = normalize(normal); vR = position; vM = n; vGlaze = aGlaze; vOver = aOver.rgb; vHow = aHow.xyz; mat4 at = modelMatrix;
  #ifdef BONES
    at = at * uBone[int(aHow.x + .5)];
  #endif
  MAIN
  vec4 w = at * vec4(p, 1.); vW = w.xyz; vN = mat3(at) * n; AFTER
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uSurface; varying vec3 vW, vN, vR, vM; varying vec4 vGlaze; varying vec3 vOver; varying vec3 vHow; HEAD
float hash11(float x) { return fract(sin(x * 91.345) * 47453.545); }
/** Glaze that ran down from above: 1 where it is. line: height at which it would end, long: how far drops run. edge: near its thick lower lip. */
float dripAt(float y, float turn, float line, float far, out float edge) {
  float lane = floor(turn), f = (fract(turn) - .5) * 2., own = hash11(lane + 3.), side = f > 0. ? hash11(lane + 4.) : hash11(lane + 2.), low = line - far * mix(own, min(own, side), smoothstep(.55, 1., abs(f))) - far * .35 * (sqrt(max(0., 1. - f * f)) - 1.);
  float d = y - low, w = max(fwidth(y), .004); edge = exp(-max(d, 0.) / (far * .16)); return smoothstep(-w, w, d);
}
void main() {
  #ifdef SEE
    shadeSee(vW);
  #endif
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), one = vGlaze.rgb * vGlaze.rgb, two = vOver * vOver, m = abs(vM), glow = vec3(0.); vec2 at = m.y > max(m.x, m.z) ? vR.xz : m.x > m.z ? vR.zy : vR.xy;
  vec4 s = texture2D(uSurface, at / TILE); float far = distance(cameraPosition, vW), near = 1. - smoothstep(9., 22., far), thin = vGlaze.a, metal = 0., wet = 1.; int kind = int(vHow.y + .5); vec3 col = one;
  if (kind == ${KIND.drip}) { float edge, k = dripAt(vR.y, atan(vM.x, vM.z) * 3.2 + vHow.z, vHow.z * .02, .9, edge); col = mix(two * (1. - .22 * (1. - k) * smoothstep(.0, .5, edge)), one * (1. + .16 * edge), k); n = normalize(n - vec3(0., 1., 0.) * k * edge * .35); }
  else if (kind == ${KIND.cow}) { vec3 q = vR * 1.55 + vec3(1.7, .4, 2.2); float k = sin(q.x * 1.7 + sin(q.z * 1.3) * 1.4) + sin(q.y * 1.9 + sin(q.x * 1.1 + 2.) * 1.3) + sin(q.z * 1.6 + sin(q.y * 1.5) * 1.5), w = fwidth(k) + .02; col = mix(one, two, smoothstep(.62 - w, .62 + w, k + (s.r - .5) * .35)); }
  else if (kind == ${KIND.stripe}) { float k = abs(fract(vR.y * vHow.z * .05) - .5) * 2., w = fwidth(k) + .01; col = mix(one, two, smoothstep(.5 - w, .5 + w, k)); }
  else if (kind == ${KIND.gold}) { metal = 1.; } else if (kind == ${KIND.glass}) { wet = 2.4; }
  // Thick glaze is deep in color, thin glaze lets the clay through.
  col *= .86 + .2 * s.r + .10 * s.a; col = mix(col, col * 1.18 + vec3(.13, .115, .085), thin * thin * .85); col *= 1. - .30 * s.g * near * (1. - metal); col = mix(col, vec3(.20, .12, .07), s.b * .30 * near * (1. - metal));
  SURFACE
  vec3 light = shadeLight(vW, n), r = reflect(-v, n); float away = 1. - max(dot(n, v), 0.), edgeOn = away * away * away;
  vec3 mirror = skyMirror(r, .10 + .15 * s.a), out3 = col * light + mirror * (.055 + .42 * edgeOn) * wet + uKeyColor * (smoothstep(.955, .975, dot(r, uKey)) * .55 + pow(max(dot(r, uKey), 0.), 14.) * .10) * wet * (1. - metal); out3 = mix(out3, col * (skyMirror(r, .45) * 1.35 + light * .35) + uKeyColor * pow(max(dot(r, uKey), 0.), 60.) * .5, metal); out3 += glow; LIT
  gl_FragColor = vec4(shadeFinish(out3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type GlazeHow = { name: string; bones?: number; see?: boolean; uniforms?: Record<string, { value: unknown }>; head?: string; /** In the vertex shader: `p` and `n` before the bone, and `vW`, `vN` after it. */ main?: string; after?: string; /** In the fragment shader: `col`, `n`, `glow`, `kind`, `wet` can be changed. */ surface?: string; lit?: string; headF?: string; tile?: number };
export function glaze(surface: Texture, how: GlazeHow): ShaderMaterial {
  const head = `${how.bones ? `uniform mat4 uBone[${how.bones}];` : ""} ${how.head ?? ""}`;
  return new ShaderMaterial({
    name: `glaze ${how.name}`, defines: { ...(how.bones && { BONES: how.bones }), ...(how.see && { SEE: 1 }), TILE: (how.tile ?? 1.6).toFixed(2) }, uniforms: { ...look, uSurface: { value: surface }, ...how.uniforms },
    vertexShader: VERTEX.replace("HEAD", head).replace("MAIN", how.main ?? "").replace("AFTER", how.after ?? ""), fragmentShader: FRAGMENT.replace("HEAD", how.headF ?? "").replace("SURFACE", how.surface ?? "").replace("LIT", how.lit ?? ""),
  });
}
