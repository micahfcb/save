/** The living room outside of the globe, far out of focus, as it looks through thick curved glass: the fire, the window with the night, a string of lights, and the shine on the glass itself. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";

/** What the room looks like in the direction d. blur: 0 as seen, 1 in a dull mirror. */
export const ROOM = /* glsl */ `
float softBox(vec2 p, vec2 size, float soft) { vec2 d = 1. - smoothstep(size - soft, size + soft, abs(p)); return d.x * d.y; }
float turnTo_(float a, float b) { float d = a - b; return atan(sin(d), cos(d)); }
vec3 roomAt(vec3 d, float blur) {
  float flat_ = max(length(d.xz), .16), h = d.y / flat_, a = atan(d.x, -d.z), s = .05 + blur * .18;
  // Dark green walls below, a warm ceiling, and light that falls off away from the fire.
  vec3 c = mix(vec3(.105, .135, .085), vec3(.20, .13, .075), smoothstep(.1, 1.3, h)); c *= .62 + 1.05 * exp((cos(a + 2.0) - 1.) * 1.5) + .35 * exp((cos(a - 1.1) - 1.) * 2.);
  // Panels of the wall, and the golden rail.
  float panel = softBox(vec2(fract(a * 2.546) - .5, h - .34), vec2(.36, .2), s * .8); c *= 1. + .28 * panel; c = mix(c, vec3(.62, .40, .14), softBox(vec2(0., h - .60), vec2(9., .014), s * .35) * .55);
  // The fire, in its white frame.
  vec2 f = vec2(turnTo_(a, -2.0), h - .10); c = mix(c, vec3(.80, .70, .56), softBox(f, vec2(.42, .34), s) * .8); c = mix(c, vec3(.16, .05, .02), softBox(f + vec2(0., .06), vec2(.27, .23), s)); c += vec3(2.6, 1.05, .26) * exp(-dot(f * vec2(5., 6.) + vec2(0., .75), f * vec2(5., 6.) + vec2(0., .75)));
  // Two windows with the blue night, and snow on the sill.
  for (int i = 0; i < 2; i++) { vec2 w = vec2(turnTo_(a, i == 0 ? 1.45 : -.86), h - .42); float glass = softBox(w, vec2(.25, .30), s * .8) * smoothstep(s * .08, .02 + s * .8, abs(w.x)) * smoothstep(s * .08, .02 + s * .8, abs(w.y - .04)); c = mix(c, vec3(.60, .50, .36), softBox(w, vec2(.32, .37), s * .7) * .7); c = mix(c, mix(vec3(.34, .50, .86), vec3(.08, .17, .46), smoothstep(-.28, .3, w.y)), glass); }
  // An armchair and a shelf as soft masses, and the table that the globe stands on.
  c = mix(c, vec3(.36, .10, .075), softBox(vec2(turnTo_(a, 2.35), h - .06), vec2(.34, .22), s * 1.2) * .8); c = mix(c, vec3(.17, .09, .045), softBox(vec2(turnTo_(a, .72), h - .22), vec2(.16, .34), s) * .8);
  c = mix(c, vec3(.27, .145, .07), 1. - smoothstep(-.02 - s, .05 + s, h));
  // Lights on a string along the wall, large and round because they are far out of focus.
  float t = a * 5.093, y = .80 - .13 * abs(sin(a * 2.546)), k = floor(t), dot_ = length(vec2((fract(t) - .5) / 5.093, (h - y) * .8)), on = .65 + .35 * sin(uTime * 1.3 + k * 2.4); vec3 tint = mod(k, 3.) < .5 ? vec3(1.9, 1.15, .38) : mod(k, 3.) < 1.5 ? vec3(1.5, .42, .30) : vec3(.55, 1.25, .55);
  c += tint * on * (1. - smoothstep(.040, .056 + blur * .12, dot_)) * (.55 + .5 * smoothstep(.022, .046, dot_)) * (1. - blur * .6);
  return c;
}`;
/** The shine on the glass: long bent bands, brighter to the edge, as on a ball that we look out of. */
const SHINE = /* glsl */ `
vec3 glassAt(vec3 d) {
  float a = atan(d.x, -d.z), up = asin(clamp(d.y, -1., 1.)); vec3 c = vec3(0.);
  for (int i = 0; i < 3; i++) { float at = i == 0 ? -.62 : i == 1 ? .78 : 2.7, wide = i == 1 ? .055 : .10, x = turnTo_(a, at) * cos(up) + .42 * up * up - .10 * up; float band = (1. - smoothstep(wide * .75, wide, abs(x))) * smoothstep(.10, .30, up) * (1. - smoothstep(.75, 1.05, up)); c += vec3(.34, .40, .46) * band * (.35 + .65 * smoothstep(-wide, wide, x)); }
  float ring = exp(-pow((up - .115 - .02 * sin(a * 3.)) / .012, 2.)) * .22 + exp(-pow(up / .10, 2.)) * .16; return c * .55 + vec3(.62, .60, .50) * ring;
}`;
export function createRoom(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 32, 16), m = new ShaderMaterial({ name: "living room", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${ROOM}
    ${SHINE}
    varying vec3 vP;
    void main() { vec3 d = normalize(vP); gl_FragColor = vec4(shadeGrade(roomAt(d, 0.) + glassAt(d)), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
