/** The kitchen at evening, far out of focus: a warm wall, shelves with jars, the lamp over the table, and the last blue of the day in the window. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";

/** What the kitchen looks like in the direction d. blur: 0 as seen, 1 in dull metal and enamel. */
export const KITCHEN = /* glsl */ `
float softBox(vec2 p, vec2 size, float soft) { vec2 d = 1. - smoothstep(size - soft, size + soft, abs(p)); return d.x * d.y; }
vec3 kitchenAt(vec3 d, float blur) {
  float flat_ = max(length(d.xz), .2), h = d.y / flat_, a = atan(d.x, -d.z), s = .035 + blur * .16;
  vec3 c = mix(vec3(.46, .235, .115), vec3(.17, .085, .055), smoothstep(.05, 1.25, h)); c *= .55 + .75 * exp((cos(a - 2.1) - 1.) * 1.1) + .25 * exp((cos(a + .9) - 1.) * 1.8);
  // The window: four panes of evening blue.
  vec2 w = vec2(a + 1.72, h - .56); float glass = softBox(w, vec2(.40, .36), s) * smoothstep(s * .1, .03 + s, abs(w.x)) * smoothstep(s * .1, .03 + s, abs(w.y - .04)); c = mix(c, mix(vec3(.62, .42, .42), vec3(.13, .24, .55), smoothstep(-.3, .3, w.y)), glass);
  // Two shelves with jars and cups on each wall, and the counter below.
  for (int i = 0; i < 4; i++) { bool left = i > 1; float at = left ? -.86 : .82, x = a - at, y = h - (i == 1 || i == 3 ? .17 : .35), k = floor((x + .5) * 11.), jar = fract(sin(k * 12.7 + float(i) * 3.1) * 91.7); if (left && i == 2) y -= .03; c = mix(c, vec3(.10, .045, .026), softBox(vec2(x, y), vec2(.42, .010), s * .45) * .9);
    vec2 q = vec2(fract((x + .5) * 11.) - .5, y - .052 - jar * .026); vec3 tint = jar > .7 ? vec3(.10, .30, .40) : jar > .45 ? vec3(.80, .55, .26) : jar > .2 ? vec3(.55, .16, .12) : vec3(.62, .56, .46); c = mix(c, tint * (1.1 - q.x * .9), softBox(q, vec2(.27 + jar * .1, .040 + jar * .028), .06 + blur * .2) * step(abs(x), .41) * .9); }
  c = mix(c, vec3(.13, .062, .04), 1. - smoothstep(.10 - s, .10 + s, h)); c = mix(c, vec3(.62, .36, .18), softBox(vec2(0., h - .125), vec2(9., .02), s * .5) * .5);
  // The lamp, and small lights on a string, as round soft spots.
  vec2 l = vec2(acos(clamp(cos(a - 2.26), -1., 1.)) * .8, h - 1.02); float lamp = 1. - smoothstep(.14 - s * .5, .20 + s, length(l)); c += vec3(1.9, 1.15, .52) * lamp + vec3(.62, .30, .11) * exp(-dot(l, l) * 3.2);
  float t = a * 6.366, y = .30 - .07 * abs(sin(a * 2. + .5)); c += vec3(1.7, 1.02, .42) * (1. - smoothstep(.030, .044 + blur * .1, length(vec2((fract(t) - .5) / 6.366, h - y)))) * .7 * (1. - blur * .6);
  return c;
}`;
export function createKitchen(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "kitchen", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${KITCHEN}
    varying vec3 vP;
    void main() { gl_FragColor = vec4(shadeGrade(kitchenAt(normalize(vP), 0.)), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
