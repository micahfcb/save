/** The sky over the park: turquoise, fat white clouds with flat bellies, soft hills with round trees, and a pale moon by day. In the eclipse it is deep blue, the moon stands black before the sun, and all the stars are out. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";
import { DISC, dark } from "./light.ts";

const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform float uDark; varying vec3 vP;
const vec3 DISC = vec3(${DISC.map((k) => k.toFixed(4)).join(", ")});
float one(float v) { return fract(sin(v * 91.7) * 4375.5); }
/** Clouds in a row: each is a heap of balls on a flat line. x 1 inside, y how high in it. */
vec2 heap(float a, float h, float many, float low, float tall, float seed) {
  vec2 r = vec2(0.); float wide = 6.28318 / many, c = floor(a / wide);
  for (int k = -1; k <= 1; k++) { float i = c + float(k), q = mod(i, many), n = one(q + seed); if (n < .34) continue; float x = (a - (i + .5 + (one(q + seed + 3.) - .5) * .5) * wide) / (tall * 2.1 * (.6 + .6 * n)), y = (h - low - one(q + seed + 5.) * tall * .6) / (tall * (.6 + .6 * n)); if (y < -.02 || abs(x) > 1.25) continue;
    float d = 9.; d = min(d, length(vec2(x + .62, y - .10)) / .40); d = min(d, length(vec2(x + .16, y - .34)) / .50); d = min(d, length(vec2(x - .34, y - .22)) / .46); d = min(d, length(vec2(x - .80, y - .06)) / .30); float in1 = 1. - smoothstep(.97, 1., d); if (in1 > r.x) r = vec2(in1, clamp(y + .25 * (1. - d), 0., 1.)); }
  return r;
}
void main() {
  vec3 d = normalize(vP); float a = atan(d.x, -d.z), h = d.y, px = fwidth(h); vec3 day = mix(vec3(.74, 1.02, .98), vec3(.16, .62, .86), smoothstep(-.01, .15, h)); day = mix(day, vec3(.05, .32, .66), smoothstep(.12, .7, h));
  vec3 night = mix(vec3(.13, .10, .34), vec3(.018, .026, .11), smoothstep(0., .26, h)), col = mix(day, night, uDark);
  // The moon by day is as pale as a cloud. Then it is black with a crown of light.
  float m = distance(d, DISC) / .058, disc = 1. - smoothstep(.985, 1.015, m); vec2 q = (d - DISC).xy / .058; float crater = max(max(1. - smoothstep(.20, .24, length(q - vec2(-.35, .30))), 1. - smoothstep(.13, .17, length(q - vec2(.38, .12)))), 1. - smoothstep(.24, .28, length(q - vec2(.02, -.42))));
  if (uDark > .01) { vec2 s = vec2(a * 46., h * 46.), id = floor(s); float n = fract(sin(dot(id, vec2(12.99, 78.23))) * 43758.5), st = 1. - smoothstep(.03, .09 + .12 * fract(n * 7.), length(fract(s) - .5 - .5 * (vec2(fract(n * 13.), fract(n * 29.)) - .5))); col += vec3(1.3, 1.25, 1.6) * st * step(.62, n) * (.65 + .35 * sin(uTime * 2. + n * 40.)) * uDark; }
  float ray = .5 + .5 * sin(atan(q.y, q.x) * 9. + sin(uTime * .4) * .6), crown = exp(-max(m - 1., 0.) * (3.4 - 1.5 * ray)); col += (vec3(1.5, 1.35, 1.25) * crown + vec3(2.4, 2.2, 1.7) * exp(-max(m - 1., 0.) * 22.)) * uDark * (1. - disc);
  col = mix(col, mix(day * .80 + vec3(.20, .22, .20) - .09 * crater, vec3(.006, .008, .03), uDark), disc * mix(.8, 1., uDark));
  // Clouds in three rows.
  for (int i = 0; i < 3; i++) { float f = float(i); vec2 c = heap(a + uTime * (.0012 + .0006 * f) + f * 3.3, h, 12. + 5. * f, .150 - .062 * f, .105 - .036 * f, f * 11.); vec3 w = mix(vec3(.62, .84, .96), vec3(1.55, 1.50, 1.42), smoothstep(.02, .55, c.y)); w = mix(w, mix(vec3(.06, .06, .20), vec3(.20, .20, .44), c.y), uDark); col = mix(col, w, c.x * .96); }
  // Three rows of hills. On the nearest stand round trees.
  float far = .030 + .014 * sin(a * 3. + 1.) + .008 * sin(a * 7.), mid = .012 + .013 * sin(a * 4. + 3.) + .005 * sin(a * 11.), near = -.012 + .008 * sin(a * 5. + .6); float t = a / .0523599, ti = mod(floor(t), 120.), tr = .004 + .010 * one(ti + 7.), tree = length(vec2((fract(t) - .5) * .0523599, h - near - tr * .9)) - tr;
  col = mix(col, mix(vec3(.26, .66, .64), vec3(.035, .05, .17), uDark), 1. - smoothstep(far - px, far + px, h)); col = mix(col, mix(vec3(.18, .56, .34), vec3(.025, .04, .13), uDark), 1. - smoothstep(mid - px, mid + px, h));
  col = mix(col, mix(vec3(.060, .32, .17), vec3(.016, .03, .09), uDark) * (1. + 9. * clamp(h - near, 0., .03)), 1. - smoothstep(-px, px, min(tree, h - near)));
  // Seen from high above: meadows between rows of trees, paler toward the park.
  if (h < near) { for (int i = 0; i < 3; i++) { float f = float(i), low = near - .035 - .042 * f + .007 * sin(a * (4. + f) + f * 2.), k = a / .0698132 + f * .4, ki = mod(floor(k), 90.), kr = .006 + .010 * one(ki + 17. * f), kt = length(vec2((fract(k) - .5) * .0698132, h - low - kr * .7)) - kr; vec3 lawn = mix(mix(vec3(.10, .42, .20), vec3(.34, .72, .50), (f + 1.) / 3.), mix(vec3(.018, .034, .10), vec3(.040, .055, .17), (f + 1.) / 3.), uDark); col = mix(col, lawn * .56, 1. - smoothstep(-px, px, kt)); col = mix(col, lawn, 1. - smoothstep(-px, px, h - low)); } }
  gl_FragColor = vec4(shadeGrade(col), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "park sky", side: BackSide, depthWrite: false, uniforms: { ...look, uDark: dark }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
