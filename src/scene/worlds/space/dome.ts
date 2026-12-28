/** The dome of the star theater: a sky that is thrown on it with light. Milky Way, stars, constellations as thin lines, and a small dark city all around its foot with lit windows. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import type { Tier } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";

/** Pictures of the sky: places as [turn around the hall in radians, height as a slope], and which of them are joined. A bear, a whale, a kite, a boat. */
const FIGURES: { at: [number, number][]; lines: [number, number][] }[] = [
  { at: [[-0.62, 0.26], [-0.50, 0.33], [-0.34, 0.34], [-0.24, 0.27], [-0.14, 0.29], [-0.10, 0.22], [-0.22, 0.19], [-0.30, 0.10], [-0.46, 0.18], [-0.56, 0.10]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3], [6, 7], [6, 8], [8, 9], [8, 0]] },
  { at: [[0.42, 0.18], [0.54, 0.27], [0.72, 0.28], [0.86, 0.20], [0.98, 0.29], [1.04, 0.20], [0.70, 0.12], [0.52, 0.12]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [3, 6], [6, 7], [7, 0]] },
  { at: [[2.0, 0.20], [2.12, 0.34], [2.26, 0.22], [2.12, 0.10], [2.2, 0.04], [2.1, 0.0]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [3, 4], [4, 5]] },
  { at: [[-2.4, 0.12], [-2.3, 0.05], [-2.0, 0.05], [-1.9, 0.12], [-2.16, 0.12], [-2.16, 0.34], [-1.96, 0.15]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 4]] },
];
const f = (x: number) => x.toFixed(3);
const LINES = FIGURES.flatMap(({ at, lines }) => lines.map(([a, b]) => `l = min(l, seg(q, vec2(${f(at[a][0])}, ${f(at[a][1])}), vec2(${f(at[b][0])}, ${f(at[b][1])})));`)).join("\n  ");
const KNOTS = FIGURES.flatMap(({ at }) => at.map(([x, y], i) => `k = max(k, knot(q - vec2(${f(x)}, ${f(y)}), ${f(0.0075 + (i % 3) * 0.002)}));`)).join("\n  ");

export const SKY = /* glsl */ `
float hash2(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float soft2(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(hash2(i), hash2(i + vec2(1., 0.)), f.x), mix(hash2(i + vec2(0., 1.)), hash2(i + 1.), f.x), f.y); }
float cloud2(vec2 p) { return soft2(p) * .5 + soft2(p * 2.1 + 3.7) * .28 + soft2(p * 4.3 + 9.1) * .15 + soft2(p * 8.9 + 1.3) * .07; }
float seg(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; float t = clamp(dot(p - a, d) / dot(d, d), .06, .94); return length(p - a - d * t); }
float knot(vec2 d, float r) { float l = length(d), s = max(0., 1. - abs(d.x) / (r * 3.4)) * max(0., 1. - abs(d.y) / (r * .5)) + max(0., 1. - abs(d.y) / (r * 3.4)) * max(0., 1. - abs(d.x) / (r * .5)); return max(1. - smoothstep(r * .55, r, l), s * .8); }
/** Round stars, one in some cells. */
float stars(vec2 q, float many, float share, float size, float px) {
  vec2 g = q * many, id = floor(g), o = fract(g) - .5; float one = hash2(id + 7.); if (one > share) return 0.;
  o -= (vec2(hash2(id + 1.3), hash2(id + 4.9)) - .5) * .7; float r = size * (.5 + hash2(id + 2.2)), w = max(r, px * many * .8); return (1. - smoothstep(w * .35, w, length(o))) * (r / w) * (.55 + .45 * sin(uTime * (1. + 2. * one / share) + one * 90.));
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${SKY}
varying vec3 vP;
void main() {
  vec3 d = normalize(vP); float flat_ = max(length(d.xz), .05), h = d.y / flat_, a = atan(d.x, -d.z), up = clamp(h, 0., 2.); vec2 q = vec2(a, h); float px = fwidth(h) + 1e-4;
  // Night blue above, plum below, and the warm strip of light behind the city.
  vec3 c = mix(vec3(.016, .035, .119), vec3(.004, .014, .064), smoothstep(.02, .36, h)); c = mix(c, vec3(.012, .014, .075), smoothstep(.4, 1.5, h));
  c += vec3(.045, .29, .59) * exp(-max(h, 0.) * 17.) * .42 + vec3(.04, .22, .55) * exp(-max(h, 0.) * 7.) * .16;
  // The Milky Way leans across the hall. It turns with the projector, very slowly.
  vec2 m = vec2(a + uTime * .004, h); float slope = .20 + .16 * sin(a * 1. + .6), band = (h - slope) / .17; vec2 w = vec2(cos(m.x), sin(m.x)) * 3.4;
  #ifndef PLAIN
  float n = cloud2(w * 1.7 + vec2(h * 5., h * 3.)), dust = cloud2(w * 3.1 + vec2(4. - h * 9., h * 6.));
  #else
  float n = soft2(w * 1.7 + vec2(h * 5., h * 3.)) * .7 + .15, dust = soft2(w * 5.1 + vec2(4. - h * 9., h * 6.));
  #endif
  float milk = exp(-band * band) * smoothstep(.22, .72, n + .16); c += mix(vec3(.04, .13, .58), vec3(.50, .22, .70), smoothstep(.45, .8, n)) * milk * (.10 + .52 * smoothstep(.44, .78, n)) * mix(1., .35, smoothstep(.5, .68, dust) * exp(-band * band * 3.));
  vec2 s = vec2(m.x * 1., h * 1.06); float over = smoothstep(.02, .10, h); c += vec3(.92, .95, 1.15) * stars(s, 26., .42, .11, px) * 1.5 * over + vec3(1.2, 1.02, .72) * stars(s + 3.3, 11., .28, .08, px) * 2.4 * over;
  #ifndef PLAIN
  c += vec3(.62, .72, 1.1) * stars(s + 9.1, 58., .5, .16, px) * (.35 + milk * 1.6) * over;
  #endif
  // The constellations.
  float l = 9., k = 0.;
  ${LINES}
  ${KNOTS}
  c += vec3(.38, .86, .92) * (1. - smoothstep(.0012, .0030 + px, l)) * .62 + vec3(.24, .62, .80) * exp(-l * 90.) * .16 + vec3(1.15, 1.25, 1.1) * k * 1.7;
  // The city: small dark houses with lit windows.
  float u = a * 25.465, id = floor(u), x = fract(u), r1 = hash2(vec2(id, 3.)), r2 = hash2(vec2(id, 8.)), tall = .030 + .052 * r1 * r1 + .012 * sin(a * 3.), roof = r2 < .45 ? tall + .020 * (1. - abs(x - .5) * 2.) : r2 < .56 ? tall + .030 * sqrt(max(0., 1. - pow(abs(x - .5) * 2.2, 2.))) : r2 > .93 ? tall + .05 * step(abs(x - .5), .05) : tall;
  float city = 1. - smoothstep(roof - px, roof + px, h); vec2 win = vec2(x * 4., h * 118.), wi = floor(win), wf = abs(fract(win) - .5); float lit = step(.60, hash2(wi + id * 7.)) * step(wf.x, .24) * step(wf.y, .28) * step(h, tall - .006) * step(.0, h);
  c = mix(c, mix(vec3(.006, .009, .036), vec3(.039,.015,.104),1.-smoothstep(-.09,.04,h)) + vec3(.54, .22, .06) * lit * (.8 + .2 * sin(uTime * .7 + id)), city);
  // Ribs of the dome.
  float rib = abs(fract(a * 3.8197) - .5); c *= 1. - .38 * smoothstep(.47, .5, rib) * smoothstep(.1, .3, h);
  // The beveled meridians disappear into the very top of the dome.
  vec3 gap = abs(vec3(.456,.465,.473)-rib);
  c += vec3(.043,.09,.18)/(1.+gap*gap*18750.)*smoothstep(.03,.22,h)*(1.-smoothstep(.32,.79,h));
  gl_FragColor = vec4(shadeGrade(c), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createDome(tier: Tier): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 14), m = new ShaderMaterial({ name: "star dome", side: BackSide, depthWrite: false, defines: tier === "low" ? { PLAIN: 1 } : {}, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
