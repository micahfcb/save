/** The sky is a large sheet that was folded in many triangles and opened again. The sun is made of curled paper strips. Around the horizon lie torn clouds of tissue, one behind the other. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";
import { SUN, n1 } from "./light.ts";

const SKY = /* glsl */ `
const vec3 SUN = vec3(${SUN.map(n1).join(", ")});
float skyHash(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 437.55); }
/** The light on each triangle of the folded sheet. */
float folds(vec2 p) { vec2 q = vec2(p.x + p.y * .5, p.y * .866), i = floor(q), f = fract(q); float up = step(f.x, 1. - f.y); return skyHash(i + up * 17.3); }
/** A cloud of torn tissue: round pieces that overlap. x: how much, y: how many of them lie here. */
vec2 torn(vec2 p, float w, float seed) {
  float n = 0., top = 0.; for (int i = 0; i < 6; i++) { float f = float(i), a = skyHash(vec2(f, seed)), b = skyHash(vec2(f, seed + 4.)); vec2 c = vec2((f - 2.5) * w * .42 + (a - .5) * w * .2, w * (.16 - .035 * abs(f - 2.5) * abs(f - 2.5) + b * .16)); float r = w * (.40 - .045 * abs(f - 2.5) + b * .08); vec2 d = p - c; float e = length(d) + .006 * sin(atan(d.y, d.x) * 11. + f), k = 1. - smoothstep(r - .003, r + .003, e); n += k; top = max(top, k); }
  return vec2(top * smoothstep(-.03, .02, p.y), n);
}
vec3 skyAt(vec3 d) {
  float flat_ = max(length(d.xz), .12), h = d.y / flat_, a = atan(d.x, -d.z); vec2 p = vec2(a, h);
  vec3 c = mix(vec3(.46, .82, 1.), vec3(.13, .55, .96), smoothstep(.02, .34, h)); c = mix(c, vec3(.04, .27, .78), smoothstep(.25, 1.2, h));
  float f = folds(p * vec2(5.1, 6.)), g = folds(p * vec2(2.55, 3.) + 7.); c *= 1. + (f - .5) * .22 + (g - .5) * .16;
  // The sun: strips by turns long and short, each with its own shade on the one below.
  vec3 x = normalize(cross(SUN, vec3(0., 1., 0.))), y = cross(x, SUN); float near = dot(d, SUN); vec2 s = vec2(dot(d, x), dot(d, y)) / max(near, .05); float r = length(s), q = atan(s.y, s.x) / 6.2832;
  if (near > 0.) {
    c += vec3(.55, .42, .16) * exp(-r * 4.2);
    for (int i = 0; i < 3; i++) { float k = float(i), n = 14., t = q * n + k * .33, id = floor(t), far = (.40 - k * .075) * (.90 + .16 * mod(id, 2.)), w = abs(fract(t) - .5) / n * 6.2832 * r, wide = .022 + .010 * k, end = length(vec2(w, max(r - far + wide, 0.))); float in_ = 1. - smoothstep(wide - .003, wide + .001, end), shade = 1. - smoothstep(wide, wide + .016, end);
      vec3 paper = k < .5 ? vec3(1., .74, .16) : k < 1.5 ? vec3(1., .50, .10) : vec3(1., .90, .42); c = mix(c, c * .62, shade * step(.12, r) * .6); c = mix(c, paper * (1.05 - .25 * smoothstep(.0, wide, w)), in_ * step(.10, r)); }
    // Its middle: one long strip, rolled up.
    float roll_ = fract(r / .017 - q), disc = 1. - smoothstep(.158, .161, r); c = mix(c, c * .6, (1. - smoothstep(.158, .185, r)) * .7); c = mix(c, vec3(1.18, .86, .24) * (.72 + .42 * smoothstep(.0, .45, abs(roll_ - .5))), disc);
  }
  // Three rows of clouds, the far ones blue.
  for (int row = 0; row < 3; row++) { float k = float(row), n = 7. + 2. * k, cell = a / 6.2832 * n + k * .37, id = floor(cell), w = .19 - .02 * k; vec2 o = vec2((fract(cell) - .5 - (skyHash(vec2(id, k)) - .5) * .3) * 6.2832 / n, h - (.085 - .036 * k + .05 * skyHash(vec2(id, k + 9.)))); vec2 t = torn(o, w, id + k * 31.); vec3 tissue = mix(vec3(.40, .74, 1.), vec3(1.14, 1.16, 1.18), clamp(.16 + .22 * k + .13 * t.y, 0., 1.)) * (.93 + .035 * t.y); if (skyHash(vec2(id, k + 3.)) > .72) tissue *= vec3(1., .80, .84); c = mix(c, tissue, t.x * (  .74 + .10 * k)); }
  return mix(c, vec3(.60, .86, 1.), (1. - smoothstep(-.03, .07, h)) * .8);
}`;
export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "paper sky", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${SKY}
    varying vec3 vP;
    void main() { gl_FragColor = vec4(shadeGrade(skyAt(normalize(vP)) * .92), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
