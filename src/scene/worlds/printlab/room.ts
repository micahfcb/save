/** The walls of the workshop, far away: shelves full of spools, neon signs of small things that one can print, and dark windows. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";
import { PLASTIC } from "./plastic.ts";

const ROOM = /* glsl */ `
vec3 roomAt(vec3 d) {
  float flat_ = max(length(d.xz), .12), h = d.y / flat_, a = atan(d.x, -d.z), turn = a / 6.2832 + .5;
  vec3 c = mix(vec3(.050, .030, .120), vec3(.012, .012, .055), smoothstep(-.02, .75, h)); c += vec3(.03, .20, .26) * exp(-abs(h - .02) * 9.) * smoothstep(-1., .4, -sin(a)) + vec3(.26, .05, .19) * exp(-abs(h - .02) * 9.) * smoothstep(-1., .4, sin(a));
  #ifndef PLAIN
  // Four shelves, and on each of them spools in all colors, seen from the side.
  float row = (h - .10) / .105, id = floor(row), y = fract(row); if (id >= 0. && id < 4.) {
    float n = 78., x = turn * n + id * .37, k = floor(x), s = labHash(vec2(k, id + 3.)); vec2 q = vec2(fract(x) - .5, (y - .50) * 1.15); float px = fwidth(x) * 1.3, r = length(q * vec2(1.02, 1.)), there = step(.18, s) * step(.12, labHash(vec2(floor(k / 7.), id + 9.)));
    vec3 paint = s < .36 ? vec3(.05, .24, .62) : s < .54 ? vec3(.60, .45, .07) : s < .70 ? vec3(.55, .10, .34) : s < .86 ? vec3(.08, .46, .38) : vec3(.36, .30, .60); paint *= .75 + .25 * sin(r * 90.) * (1. - smoothstep(.02, .08, px));
    vec3 spool = mix(paint, vec3(.40, .40, .52), smoothstep(.36 - px, .36, r)); spool = mix(vec3(.05, .04, .12), spool, smoothstep(.10, .10 + px, r)); c = mix(c, spool * .42, there * (1. - smoothstep(.43, .43 + px, r))); c = mix(c, vec3(.20, .17, .36), step(y, .055));
  }
  #endif
  // Neon signs above: a star, a gear, a drop, one beside the other.
  float n = 9., u = turn * n + .2, k = floor(u), kind = mod(k, 3.); vec2 q = vec2(fract(u) - .5, (h - .82) * 1.42) * 6.2; float line;
  if (kind < .5) { float b = atan(q.x, q.y), w = 1.2566, e = mod(b + w * .5, w) - w * .5; line = abs(length(q) * cos(e) - 1.05 * mix(.52, 1., 1. - smoothstep(0., .62, abs(e))) * cos(e)); }
  else if (kind < 1.5) { float b = atan(q.x, q.y); line = min(abs(length(q) - .85 - .16 * smoothstep(-.3, .3, sin(b * 8.))), abs(length(q) - .34)); }
  else { vec2 e = vec2(abs(q.x), q.y + .25); line = abs(max(length(e) - .72, 0.) + min(length(e) - .72, 0.)); if (q.y > -.02) line = abs(dot(e - vec2(0., 1.35), normalize(vec2(1.18, .72)))); }
  vec3 tube = kind < .5 ? vec3(1.3, .95, .25) : kind < 1.5 ? vec3(.15, 1.0, 1.35) : vec3(1.3, .30, .95); float flick = .92 + .08 * sin(uTime * 3. + k * 2.); c += tube * flick * ((1. - smoothstep(.045, .09, line)) * 1.1 + .035 / (line * line * 3. + .10) * .35) * step(abs(fract(u) - .5), .46);
  return mix(c, vec3(.030, .024, .08), 1. - smoothstep(-.3, -.01, h));
}`;
export function createRoom(low: boolean): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(140, 24, 14), m = new ShaderMaterial({ name: "workshop walls", side: BackSide, depthWrite: false, defines: { ...(low && { PLAIN: 1 }) }, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\n${PLASTIC}\n${ROOM}\nvarying vec3 vP;
    void main() { gl_FragColor = vec4(shadeGrade(roomAt(normalize(vP))), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
