/**
 * The sky: sheets of coloured paper with a hole in each, one behind the other, and the reading lamp shines through the innermost.
 * Below them stand three rows of paper hills. A small picture holds only soft distances (which sheet, how far above each hill), and
 * the shader cuts the edges out of them, so they are sharp at every size.
 */
import { BackSide, ClampToEdgeWrapping, DataTexture, DataUtils, HalfFloatType, LinearFilter, Mesh, RepeatWrapping, RGBAFormat, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";
import type { SkyMood } from "./mood.ts";
import type { Shared } from "./paper.ts";

const WIDE = 512, HIGH = 128, /** Lowest and highest angle in the picture, in degrees. */ LOW = -8, TOP = 72;
/** Where the lamp stands behind the sheets, in degrees: right of straight ahead, and up. Lower and more to the middle than the light that falls, so that it is in view. */
const LAMP = [-24, 12];
/** Radius of the hole in each sheet, in degrees. */
const HOLES = [2.6, 5, 8.2, 12.5, 18, 26, 38, 56, 82, 120];
/** Half floats are finest near 0, and the widest sheets need that most. */
const SHIFT = 9.5;
const wave = (a: number, seed: number) => Math.sin(a * 3 + seed) * 0.5 + Math.sin(a * 5 + seed * 2.3) * 0.32 + Math.sin(a * 8 - seed * 1.7) * 0.18;

function distances(): DataTexture {
  const data = new Uint16Array(WIDE * HIGH * 4), half = DataUtils.toHalfFloat;
  for (let j = 0; j < HIGH; j++) for (let i = 0; i < WIDE; i++) {
    const az = (i + 0.5) / WIDE * 360 - 180, up = LOW + (j + 0.5) / HIGH * (TOP - LOW), a = az * Math.PI / 180; let dx = az - LAMP[0]; dx -= Math.round(dx / 360) * 360; const dy = (up - LAMP[1]) * 1.25, r = Math.hypot(dx, dy), t = Math.atan2(dy, dx);
    let k = 0; while (k < HOLES.length && r * (1 + 0.075 * wave(t, k * 1.9)) > HOLES[k]) k++; const w = (n: number) => HOLES[n] / (1 + 0.075 * wave(t, n * 1.9)), from = k ? w(k - 1) : 0, to = k < HOLES.length ? w(k) : 190, at = (j * WIDE + i) * 4;
    data[at] = half(k + Math.min(0.999, (r - from) / (to - from)) - SHIFT);
    [[5.6, 1.5, 1], [3.4, 1.3, 4], [1.5, 0.9, 9]].forEach(([base, high, seed], n) => { data[at + 1 + n] = half(up - base - high * (Math.sin(a * 4 + seed) * 0.6 + Math.sin(a * 9 + seed * 2) * 0.35 + Math.sin(a * 17 + seed) * 0.14)); });
  }
  const t = new DataTexture(data, WIDE, HIGH, RGBAFormat, HalfFloatType); t.minFilter = t.magFilter = LinearFilter; t.wrapS = RepeatWrapping; t.wrapT = ClampToEdgeWrapping; t.needsUpdate = true; return t;
}
const VERTEX = /* glsl */ `varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uFar, uFibre; uniform float uWide[11]; uniform vec3 uSheets[11], uHills[3], uCut, uRidge; varying vec3 vP;
void main() {
  vec3 d = normalize(vP); float az = atan(d.x, -d.z) / 6.2832 + .5, up = asin(clamp(d.y, -1., 1.)) * 57.296; vec2 at = vec2(az, (up - ${LOW.toFixed(1)}) / ${(TOP - LOW).toFixed(1)});
  vec4 far = texture2D(uFar, at); vec2 grain = vec2(az * 26., up * .072); vec4 f = texture2D(uFibre, grain); float px = max(abs(dFdy(up)), abs(dFdx(up))) * 1.2;
  float level = far.x + ${SHIFT.toFixed(1)}, k = floor(level), s = level - k; int i = int(min(k, 10.)); vec3 ink = uSheets[i];
  // Each sheet lies in front of the one inside it: shade on the inner one along the cut, and a white edge that catches the lamp.
  float wide = uWide[i], out_ = (1. - s) * wide; float shade = 1. - (.34 * exp(-out_ * .9) + .12 * exp(-out_ * .25)) * step(k, 8.5);
  float cut = (1. - smoothstep(.10, .10 + px, s * wide)) * step(.5, k); vec3 col = ink * shade * (1. + (f.b - .5) * .22); col = mix(col, uCut, cut * .85);
  col *= 1. + 1.1 * step(k, .5);
  #ifdef STARS
  // Small holes in the sheets, one in every second field, and the light behind them on the cut.
  vec2 field = vec2(az * 72., up * .22), cell = floor(field); vec3 luck = fract(sin(vec3(dot(cell, vec2(12.7, 78.2)), dot(cell, vec2(39.3, 11.1)), dot(cell, vec2(73.2, 52.2)))) * 43758.5);
  vec2 away = (field - cell - .25 - .5 * luck.xy) * vec2(5. * cos(up * .01745), 4.55); float hole = .16 + .30 * luck.z * luck.z, d_ = length(away) - hole, on_ = step(.25, luck.z) * step(3.5, k);
  col += on_ * uSheets[1] * (.5 * exp(-max(d_, 0.) * 2.6) + 1.3 * (1. - smoothstep(-px, px * .5, d_)));
  #endif
  vec3 h = far.yzw;
  for (int j = 0; j < 3; j++) {
    float e = h[j], on = 1. - smoothstep(-px * .5, px * .5, e); vec3 hill = uHills[j] * (1. + (f.b - .5) * .3) * (1.02 - .10 * smoothstep(0., 4., -e)); hill = mix(hill, uRidge, 1. - smoothstep(.07, .07 + px, -e));
    col *= 1. - .30 * exp(-max(e, 0.) * 2.2) * (1. - on); col = mix(col, hill, on);
  }
  // The highest sheets lie in the dark of the room.
  col *= 1. - .25 * smoothstep(14., 60., up);
  gl_FragColor = vec4(shadeGrade(col), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createSky(shared: Shared, mood: SkyMood): { mesh: Mesh; dispose(): void } {
  const far = distances(), shape = new SphereGeometry(60, 24, 14), m = new ShaderMaterial({ name: "sheets of sky", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: BackSide, depthWrite: false, defines: mood.stars ? { STARS: 1 } : {}, uniforms: { ...look, uFar: { value: far }, uFibre: shared.uFibre, uSheets: { value: mood.sheets.flat() }, uWide: { value: mood.sheets.map((_, k) => (HOLES[k] ?? 190) - (HOLES[k - 1] ?? 0)) }, uHills: { value: mood.hills.flat() }, uCut: { value: mood.cut }, uRidge: { value: mood.ridge } } });
  const mesh = new Mesh(shape, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = 0.5; return { mesh, dispose() { far.dispose(); shape.dispose(); m.dispose(); } };
}
