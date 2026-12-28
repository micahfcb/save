/**
 * The one material of Noodle Street: lacquer that is worn at the edges, wood with grain, paper with a lamp in it, cloth, porcelain, soup and noodles. The boss, his pot and the food
 * are made of it too. Everything also gets the warm light of the lanterns that are near it, worked out for each point and not for each pixel, so it costs little.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, ShaderMaterial, type Texture, type Vector4 } from "three";
import { SHADE, look } from "../../kit.ts";
import { LAMPS } from "./light.ts";

/** What the shader does with a piece (`kind` of a glaze in the kiln). lacquer: shiny. food: soft and matt. paper: a lamp shines through it, `free` says how bright. cloth: with the pattern `over`. china: `over` is painted on it. */
export const MADE = { lacquer: 0, wood: 1, gold: 2, paper: 3, cloth: 4, china: 5, noodle: 6, soup: 7, food: 8, eye: 9, mouth: 10, tile: 11, white: 12 } as const;

const SIDE = 256;
/** One tile. r: long grain, g: fine scratches along it, b: specks of gold, a: soft clouds. */
export function woodSurface(smooth: number): DataTexture {
  const data = new Uint8Array(SIDE * SIDE * 4); let seed = 91; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const G = 32, noise = Array.from({ length: G * G }, roll), at = (x: number, y: number) => noise[(((y % G) + G) % G) * G + (((x % G) + G) % G)];
  const cloud = (x: number, y: number, mx: number, my: number) => { const u = x * mx, v = y * my, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, s = f * f * (3 - 2 * f), t = g * g * (3 - 2 * g), q = (a: number, b: number) => at(((a % mx) + mx) % mx, ((b % my) + my) % my + mx); return (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t; };
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
    const u = x / SIDE, v = y / SIDE, k = (y * SIDE + x) * 4, bend = cloud(u, v, 2, 4) * 1.6 + cloud(u, v, 4, 8) * 0.5;
    data[k] = 255 * (0.5 + 0.5 * Math.sin((v * 9 + bend) * Math.PI * 2)); data[k + 1] = 255 * cloud(u, v, 4, 30) ** 2; data[k + 2] = roll() > 0.9965 ? 255 : 0; data[k + 3] = 255 * (0.6 * cloud(u, v, 3, 3) + 0.4 * cloud(u, v, 9, 9));
  }
  const t = new DataTexture(data, SIDE, SIDE, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = smooth; t.needsUpdate = true; return t;
}

const VERTEX = /* glsl */ `
#include <common>
${SHADE}
attribute vec4 aGlaze, aOver, aHow; uniform vec4 uLantern[${LAMPS}]; varying vec3 vW, vN, vR, vM, vOver, vHow, vWarm; varying vec4 vGlaze; HEAD
void main() {
  vec3 p = position, n = normalize(normal); vR = position; vM = n; vGlaze = aGlaze; vOver = aOver.rgb; vHow = aHow.xyz; mat4 at = modelMatrix;
  #ifdef BONES
    at = at * uBone[int(aHow.x + .5)];
  #endif
  MAIN
  vec4 w = at * vec4(p, 1.); vW = w.xyz; vN = mat3(at) * n; AFTER
  vWarm = vec3(0.); vec3 q = normalize(vN);
  for (int i = 0; i < ${LAMPS}; i++) { vec3 to = uLantern[i].xyz - vW; float d2 = dot(to, to); vWarm += (.35 + .65 * max(dot(q, to) / sqrt(d2 + .01), 0.)) * uLantern[i].w / (1. + d2 * .16); }
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uSurface; varying vec3 vW, vN, vR, vM, vOver, vHow, vWarm; varying vec4 vGlaze; HEAD
void main() {
  #ifdef SEE
    shadeSee(vW);
    // Roofs and lanterns close to the camera give way too, wherever the hero is, and what the camera looks down on from high above: that hides the ground behind it.
    vec3 off = cameraPosition - vW; float away2 = length(off);
    if (vW.y > 2. && min(smoothstep(8., 14., away2), 1. - smoothstep(.36, .46, off.y / away2)) < shadeGrain(gl_FragCoord.xy) * .98 + .01) discard;
  #endif
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), one = vGlaze.rgb * vGlaze.rgb, two = vOver * vOver, m = abs(vM), glow = vec3(0.);
  vec2 at = m.y > max(m.x, m.z) ? vR.xz : m.x > m.z ? vR.zy : vR.xy; float thin = vGlaze.a, wet = 1., metal = 0., soft = 0.; int kind = int(vHow.y + .5); vec3 col = one;
  vec4 s = texture2D(uSurface, at / TILE);
  if (kind == ${MADE.lacquer}) { col *= .88 + .2 * s.a; col = mix(col, col * 1.5 + vec3(.10, .035, .01), thin * thin * .8); wet = 1.35; }
  else if (kind == ${MADE.wood}) { float grain = s.r * .6 + s.g * .4; col = mix(one * .62, one * 1.14, grain); col = mix(col, one * 1.4 + .03, thin * .5); wet = .45; }
  else if (kind == ${MADE.gold}) metal = 1.;
  else if (kind == ${MADE.paper}) {
    // Ribs of bamboo behind the paper, and the lamp is in the middle.
    float ribs = abs(fract(vR.y * 5.) - .5) * 2., facing = max(dot(n, v), 0.); glow = one * (vHow.z / 100.) * (.42 + .95 * facing * facing) * (.86 + .14 * smoothstep(.1, .45, ribs)) * (.9 + .2 * s.a); col *= .5; wet = .25;
  }
  else if (kind == ${MADE.cloth}) { col *= .84 + .24 * s.a; if (vHow.z > .5) { vec2 q = at * 2.2, c = fract(q) - .5; float w = fwidth(q.x) + .01, wave = abs(length(vec2(c.x, fract(q.y) - 0.)) - .36); col = mix(col, two, (1. - smoothstep(.05 - w, .05 + w, wave)) * .85); } wet = .15; soft = .5; }
  else if (kind == ${MADE.china}) { col *= .95 + .08 * s.a; wet = 1.7; }
  else if (kind == ${MADE.noodle}) { float strand = fract(vHow.z > .5 ? atan(vM.x, vM.z) * 2.6 : vR.y * 9.); col = mix(one * .66, one * .96, smoothstep(.0, .45, abs(strand - .5) * 2.)); wet = .8; soft = .4; }
  else if (kind == ${MADE.soup}) { col *= .9 + .25 * s.a; float eye = length(fract(at * 1.7) - .5); col = mix(col, col * 1.5 + .05, (1. - smoothstep(.10, .14, abs(eye - .22))) * .5); wet = 2.2; }
  else if (kind == ${MADE.food}) { col *= .93 + .14 * s.a; wet = .5; soft = .6; }
  else if (kind == ${MADE.tile}) { float row = abs(fract(vR.x * 1.7) - .5) * 2.; col *= .55 + .6 * row; wet = 1.; }
  else if (kind == ${MADE.white}) { wet = .3; soft = .5; }
  SURFACE
  vec3 light = shadeLight(vW, n), r = reflect(-v, n); float away = 1. - max(dot(n, v), 0.), edgeOn = away * away * away, shine = max(dot(r, uKey), 0.);
  light += vWarm * vec3(1.6, .80, .33) + soft * (uFillUp + uKeyColor * .08);
  vec3 mirror = skyMirror(r, .3) + vWarm * vec3(1.1, .55, .2) * .6, out3 = col * light + mirror * (.04 + .36 * edgeOn) * wet + uKeyColor * (smoothstep(.95, .98, shine) * .4 + pow(shine, 12.) * .09) * wet * (1. - metal);
  out3 = mix(out3, col * (mirror * 1.5 + light * .45) + uKeyColor * pow(shine, 40.) * .5, metal); out3 += glow; LIT
  gl_FragColor = vec4(shadeFinish(out3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type LacquerHow = { name: string; lamps: Vector4[]; bones?: number; see?: boolean; uniforms?: Record<string, { value: unknown }>; head?: string; /** In the vertex shader: `p` and `n` before the bone, `vW` and `vN` after it. */ main?: string; after?: string; headF?: string; /** In the fragment shader: `col`, `n`, `glow`, `kind`, `wet` can be changed. */ surface?: string; lit?: string; tile?: number };
export function lacquer(surface: Texture, how: LacquerHow): ShaderMaterial {
  const head = `${how.bones ? `uniform mat4 uBone[${how.bones}];` : ""} ${how.head ?? ""}`;
  return new ShaderMaterial({
    name: `lacquer ${how.name}`, defines: { ...(how.bones && { BONES: how.bones }), ...(how.see && { SEE: 1 }), TILE: (how.tile ?? 2).toFixed(2) }, uniforms: { ...look, uSurface: { value: surface }, uLantern: { value: how.lamps }, ...how.uniforms },
    vertexShader: VERTEX.replace("HEAD", head).replace("MAIN", how.main ?? "").replace("AFTER", how.after ?? ""), fragmentShader: FRAGMENT.replace("HEAD", how.headF ?? "").replace("SURFACE", how.surface ?? "").replace("LIT", how.lit ?? ""),
  });
}
