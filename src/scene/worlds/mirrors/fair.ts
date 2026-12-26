/** The fair as it is seen in anything shiny: the floor, the mirrors, the cat. And the night sky with the fair far away. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";
import { HALL, ROOF } from "./light.ts";

const f = (n: number) => n.toFixed(4);
/** `fairAt(p, d, blur)`: what a ray from p in the direction d meets. It hits the ring of mirrors, or the roof of light strings, or the night. blur: 0 sharp, 1 soft. */
export const FAIR = /* glsl */ `
float fairDot(float d, float r, float blur) { float s = r * (.35 + 2.4 * blur); return (1. - smoothstep(r - s * .5, r + s, d)) / (1. + 2.2 * blur); }
vec3 nightAt(vec3 d, float blur) {
  float h = max(d.y, 0.), a = atan(d.x, -d.z); vec3 c = mix(vec3(.125, .034, .115), vec3(.010, .008, .046), smoothstep(0., .5, h)); c += vec3(.34, .115, .040) * exp(-h * 9.) * (.75 + .25 * cos(a * 3.)); return c;
}
vec3 fairAt(vec3 p, vec3 d, float blur) {
  vec3 c = nightAt(d, blur); float A = max(dot(d.xz, d.xz), 1e-4), B = dot(p.xz, d.xz), C = dot(p.xz, p.xz) - ${f(HALL.r * HALL.r)}, q = max(B * B - A * C, 0.), t = (-B + sqrt(q)) / A; vec3 w = p + d * t; float soft_ = .06 + blur * .7;
  if (d.y > .05) {
    // The strings of the roof meet in the middle, as the bones of an umbrella.
    vec2 o = p.xz + d.xz * ((11.5 - p.y) / d.y); float r = length(o), s = fract(atan(o.x, -o.y) * ${f(ROOF.many / 6.28319)}) - .5, off = s * r * ${f(6.28319 / ROOF.many)}, k = fract(r / 1.55) - .5; c += vec3(1.7, .85, .27) * max(fairDot(length(vec2(off, k * 1.55)), .20, blur), .10 * (1. - smoothstep(.02, .16, abs(off)))) * smoothstep(1.5, 4., r) * (1. - smoothstep(23., 25., r));
  }
  if (w.y > -.5 && w.y < 9.) {
    float s = atan(w.x, -w.z) * ${f(HALL.many / 6.28319)} + ${f(HALL.half)}, i = floor(s), x = (s - i - .5) * ${f(6.28319 * HALL.r / HALL.many)}, y = w.y, e = y < ${f(HALL.high)} ? abs(x) : length(vec2(x, y - ${f(HALL.high)}));
    // A tall mirror with a round top in a frame of gold, and lamps on the frame.
    float in_ = 1. - smoothstep(${f(HALL.wide)} - soft_, ${f(HALL.wide)} + soft_, e), frame = (1. - smoothstep(${f(HALL.wide + 0.42)} - soft_, ${f(HALL.wide + 0.42)} + soft_, e)) * (1. - in_); vec3 glass = mix(vec3(.075, .040, .130), vec3(.20, .145, .30), smoothstep(-1.2, 1.4, x * .5 + (y - 2.4) * .45 + .5 * sin(i * 2.4))); glass += vec3(.9, .5, .2) * .35 * exp(-pow((y - 1.) * .8, 2.));
    c = mix(c, glass, in_ * .92); c = mix(c, vec3(.78, .42, .10), frame); float along = y < ${f(HALL.high)} ? y : ${f(HALL.high)} + atan(y - ${f(HALL.high)}, abs(x)) * ${f(HALL.wide + 0.2)}; c += vec3(2.6, 1.4, .5) * fairDot(length(vec2(e - ${f(HALL.wide + 0.21)}, (fract(along / .8) - .5) * .8)), .13, blur);
    // Between two mirrors: a curtain of lamps.
    float g = (abs(x) - ${f(Math.PI * HALL.r / HALL.many)}) / ${f(Math.PI * HALL.r / HALL.many)}, line = 5.4 - 1.5 * (1. - g * g); c += vec3(2.4, 1.0, .40) * fairDot(length(vec2((fract(x / .9) - .5) * .9, y - line)), .14, blur) * (1. - in_);
  }
  if (d.y < 0.) { float down = -p.y / d.y; if (p.y > .02 && down < t) { vec2 o = p.xz + d.xz * down; float r = length(o); c = mix(vec3(.030, .012, .044), vec3(.115, .048, .115), smoothstep(-.35 - blur, .35 + blur, sin(atan(o.x, -o.y) * 18.) * sin(log(max(r, .4) / 3.) * 18.))) + vec3(.07, .032, .016); } }
  return c;
}`;
/** The sky itself, with stars, a moon, and more of the fair along its edge. */
const SKY = /* glsl */ `
float cell(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 skyAt(vec3 d) {
  vec3 c = nightAt(d, 0.); float a = atan(d.x, -d.z), h = d.y;
  // Stars: a few large ones, and dust.
  vec2 g = vec2(a * 14., h * 17.), i = floor(g); float s = cell(i), r = length(fract(g) - .5 - (vec2(s, fract(s * 13.)) - .5) * .7); c += vec3(.85, .82, 1.2) * step(.55, s) * (1. - smoothstep(.01, .10 * s, r)) * smoothstep(.12, .4, h) * (.6 + .4 * sin(uTime * (1. + s) + s * 60.));
  // The moon.
  vec3 m = normalize(vec3(.62, .40, -.80)); float q = distance(d, m); c += vec3(.75, .62, .85) * .22 * exp(-q * 7.); c = mix(c, vec3(1.35, 1.18, .92) * (.86 + .14 * sin(d.x * 60.) * sin(d.y * 47.)), (1. - smoothstep(.070, .074, q)) * smoothstep(.070, .076, distance(d, normalize(m + vec3(.045, .025, 0.)))));
  // Tents far away, with lamps along their ridges, and the hills behind them.
  float hill = .05 + .025 * sin(a * 3. + 1.) + .012 * sin(a * 9.); c = mix(c, vec3(.022, .010, .040), 1. - smoothstep(hill - .004, hill + .004, h));
  float u = a * 5.4, k = floor(u), x = fract(u) - .5, n = cell(vec2(k, 3.)), top = .075 + .075 * n, w = .40, roof = top - abs(x) / w * (top - .035) * (1. - .25 * (1. - abs(x) / w)); if (abs(x) < w && n > .22) { float in_ = 1. - smoothstep(roof - .003, roof + .003, h), band = step(.5, fract((x / max(.12, (top + .02 - h) / top)) * 5.)); vec3 cloth = mix(vec3(.15, .080, .10), n > .6 ? vec3(.12, .024, .08) : vec3(.040, .030, .11), band) * (.55 + 1.3 * exp(-h * 26.)); c = mix(c, cloth, in_); c += vec3(2., 1., .35) * (1. - smoothstep(.003, .010, length(vec2((fract(x * 15.) - .5) / 15. * 1.1, h - roof)))); }
  return c;
}`;
export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 32, 16), m = new ShaderMaterial({ name: "night fair", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${FAIR}
    ${SKY}
    varying vec3 vP;
    void main() { gl_FragColor = vec4(shadeGrade(skyAt(normalize(vP))), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
