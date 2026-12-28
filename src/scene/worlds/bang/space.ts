/**
 * The space around the floor, and what everything shiny mirrors of it. Computed, no picture: white mother-of-pearl first, then clouds of hot gas, stars, and galaxies that turn.
 * `uBorn`: see light.ts. `uWave`: 0 to 1, how far the last bang has run up the sky and out over the floor, and `uWas` what was there before it. `uCheer`: the last moment, when everything is complete.
 */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";

export const space = { uBorn: { value: 1 }, uWas: { value: 1 }, uWave: { value: 1 }, uCheer: { value: 0 } };

export const SPACE = /* glsl */ `
uniform float uBorn, uWas, uWave, uCheer;
float hash12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float hash13(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float cloudy(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hash13(i), hash13(i + vec3(1., 0., 0.)), f.x), mix(hash13(i + vec3(0., 1., 0.)), hash13(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(hash13(i + vec3(0., 0., 1.)), hash13(i + vec3(1., 0., 1.)), f.x), mix(hash13(i + vec3(0., 1., 1.)), hash13(i + 1.), f.x), f.y), f.z); }
/** The colors of a soap bubble, soft. */
vec3 pearl(float t) { return .5 + .5 * cos(6.2832 * (t + vec3(.0, .33, .67))); }
/** Which of the five moods, as weights: how much of the clouds is rose and gold (x), violet (y), teal (z), and how dark it is between them (w). */
vec4 moodOf(float b) { return vec4(smoothstep(.02, .22, b) * (1. - .72 * smoothstep(.3, .6, b)), smoothstep(.22, .5, b), smoothstep(.5, .8, b), smoothstep(.0, .25, b) * (.42 + .58 * smoothstep(.2, .72, b))); }
/** A galaxy: \`c\` its middle in the sky, \`tilt\` how flat we see it. */
vec3 galaxy(vec3 d, vec3 c, float size, float lean, float tilt, float turn, vec3 arm, vec3 far) {
  float front = dot(d, c); if (front < .5) return vec3(0.); vec3 x = normalize(cross(vec3(0., 1., 0.), c)), y = cross(c, x); vec2 p = vec2(dot(d, x), dot(d, y)) / size; float s = sin(lean), k = cos(lean); p = vec2(p.x * k + p.y * s, (p.y * k - p.x * s) / tilt);
  float r = length(p); if (r > 1.5) return vec3(0.); float a = atan(p.y, p.x) + uTime * turn, w = .5 + .5 * cos(2. * a - 5.2 * log(r + .12)), fine = cloudy(vec3(p * 7., 3.)) * .6 + cloudy(vec3(p * 17., 5.)) * .4, body = exp(-r * 2.6), edge = 1. - smoothstep(.7, 1.35, r);
  float dust = pow(w, 1.8) * (.35 + 1.1 * fine) * edge; vec3 col = mix(arm, far, smoothstep(.15, .9, r)) * dust * (.35 + 1.5 * body) + vec3(1.5, 1.18, .82) * exp(-r * r * 26.) * 1.5 + vec3(1.0, .74, .62) * exp(-r * 5.5) * .55;
  float spark = hash12(floor(p * 58.)); col += vec3(1., .92, .86) * step(.965, spark) * edge * w * 1.1; return col;
}
/** Stars: each cell of a grid on the sky has one, or none. They breathe slowly and never flash. */
float starsAt(vec3 d, float n, float few) {
  vec2 q = vec2(atan(d.x, -d.z) * n * .5, d.y * n * .62), i = floor(q), f = fract(q) - .5; float h = hash12(i + 7.), k = hash12(i + 91.); if (h < few) return 0.;
  vec2 o = (vec2(k, fract(k * 17.3)) - .5) * .6; float r = length(f - o), size = .06 + .10 * pow(fract(h * 53.), 4.), w = fwidth(q.y) * .8; float s = 1. - smoothstep(size * .4, size + w, r);
  // The largest ones have four soft rays.
  vec2 e = abs(f - o); float ray = step(.9, fract(h * 53.)) * max(1. - smoothstep(.0, .03 + w, min(e.x, e.y)), 0.) * (1. - smoothstep(.05, .42, max(e.x, e.y))); return (s + ray * .8) * (.72 + .28 * sin(uTime * (.6 + k) + k * 40.));
}
/** detail 1: the sky itself. 0: what a shiny thing sees of it, without the small things. */
vec3 spaceAt(vec3 d, float b, float detail) {
  vec4 m = moodOf(b); float up = d.y, t = uTime * .012;
  // Nothing: white, with the faintest colors of a shell.
  vec3 q = d * 2.7 + vec3(t, 0., t * .6); float n0 = cloudy(q), n1 = cloudy(q * 2.3 + 4.), n2 = detail > .5 ? cloudy(q * 5.1 + 9.) : .5, soft = n0 * .55 + n1 * .3 + n2 * .15;
  vec3 none = mix(vec3(.80, .79, .85), vec3(.97, .96, .98), smoothstep(-.12, .5, up)); none = mix(none, none * (.86 + .26 * pearl(soft * 1.7 + up * .7)), .75);
  if (b < .005) return none;
  // Clouds of gas. They lie in a band that goes up from the left to the right, with dark lanes of dust in them.
  float n3 = detail > .5 ? cloudy(d * 4.3 + vec3(n1, n0, n2) * 1.5 + 20.) : n1, band = 1. - smoothstep(.0, .62, abs(up - .16 - .24 * d.x)), body = n0 * .42 + n1 * .30 + n3 * .28 + band * .15, thick = smoothstep(.50, .84, body), core = smoothstep(.68, .92, body), lane = mix(1., .30 + .70 * smoothstep(.30, .56, n3 * .6 + n2 * .4), detail);
  vec3 dark = mix(vec3(.21, .045, .11), vec3(.012, .012, .055), smoothstep(.40, 1., m.w)); dark = mix(dark, dark * 2.2 + vec3(.03, .012, .05), exp(-abs(up) * 5.));
  vec3 rose = mix(vec3(.55, .10, .17), vec3(1.15, .48, .16), core), violet = mix(vec3(.15, .035, .34), vec3(.62, .15, .46), core), teal = mix(vec3(.012, .12, .30), vec3(.12, .52, .66), core); float side = smoothstep(-.45, .5, d.x + .7 * (n0 - .5) + .3 * d.z);
  vec3 gas = rose * m.x * (1. - .6 * m.y); gas += violet * m.y * mix(1., .95 * (1. - side) + .12, m.z); gas += teal * m.z * (.10 + .95 * side);
  vec3 col = dark + gas * thick * lane * (.55 + .45 * core);
  // The glow of the beginning, low behind the jail.
  col += (vec3(1.05, .38, .13) * m.x * (1. - .75 * m.y) + vec3(.10, .035, .20) * m.y) * exp(-dot(d.xz - vec2(0., -1.), d.xz - vec2(0., -1.)) * 1.7 - max(up, 0.) * 4.2) * .62;
  if (detail > .5) {
    float lit = smoothstep(.1, .5, b); col += vec3(1., .95, .90) * (starsAt(d, 58., mix(.95, .66, lit)) * .75 + starsAt(d.zyx * vec3(1., 1., -1.) + vec3(.0, .3, 0.), 30., mix(.985, .90, lit)) * 1.1) * smoothstep(.05, .35, b) * (1. - .55 * thick * (1. - lit)) * smoothstep(-.02, .06, up);
  }
  float g1 = smoothstep(.30, .56, b), g2 = smoothstep(.55, .80, b), g3 = smoothstep(.80, 1., b);
  if (g1 > .01) col += galaxy(d, normalize(vec3(-.40, .205, -.89)), .205 * (.5 + .5 * g1) * (1. + .14 * uCheer), .42, .50, .05, vec3(.62, .52, 1.25), vec3(.18, .48, 1.2)) * g1 * (1.0 + .35 * uCheer);
  if (g2 > .01) col += galaxy(d, normalize(vec3(.36, .195, -.91)), .125 * (.4 + .6 * g2) * (1. + .2 * uCheer), -.5, .42, -.06, vec3(1.25, .52, .66), vec3(.85, .26, .72)) * g2 + galaxy(d, normalize(vec3(.96, .20, -.05)), .19 * g2, .5, .5, .05, vec3(1.2, .80, .42), vec3(1.0, .36, .30)) * g2;
  if (g3 > .01) col += galaxy(d, normalize(vec3(-.95, .20, -.10)), .20 * g3, .9, .6, .05, vec3(.42, 1.0, .86), vec3(.16, .56, .72)) * g3 + galaxy(d, normalize(vec3(-.05, .25, -.95)), .070 * g3, .2, .8, .08, vec3(1.3, .96, .5), vec3(1.1, .52, .32)) * g3 + galaxy(d, normalize(vec3(.15, .22, .95)), .24 * g3, -.3, .5, .05, vec3(.62, .52, 1.25), vec3(.2, .4, 1.2)) * g3;
  return mix(none, col, smoothstep(.0, .06, b));
}
/** With the wave of the last bang in it. \`k\`: how far away from the middle this place is, 0 to 1. */
float bornAt(float k) { return mix(uWas, uBorn, smoothstep(k - .16, k, uWave * 1.2)); }
float waveAt(float k) { float e = uWave * 1.2 - k; return smoothstep(-.02, .03, e) * (1. - smoothstep(.02, .20, e)) * (1. - smoothstep(.75, 1., uWave)); }`;

export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "bang sky", side: BackSide, depthWrite: false, uniforms: { ...look, ...space }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${SPACE}
    varying vec3 vP;
    void main() {
      vec3 d = normalize(vP); float k = .30 + .70 * smoothstep(-.05, .95, d.y); vec3 col = spaceAt(d, bornAt(k), 1.);
      col += vec3(1.2, .82, .50) * waveAt(k) * .8;
      gl_FragColor = vec4(shadeGrade(col), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
