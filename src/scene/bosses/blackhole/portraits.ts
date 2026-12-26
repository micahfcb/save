import { Group, Mesh, PlaneGeometry, ShaderMaterial, Vector4 } from "three";
import type { Portraits } from "../../cast/dev/faces.ts";
import { PLANETS } from "../../worlds/space/stuff.ts";
import { look, SHADE } from "../../kit.ts";

/** One little planet as a round picture: 0 to 5 a planet, 7 a hot sun, 8 a moon that hides something. */
const planet = (which: number) => () => {
  const m = new ShaderMaterial({ transparent: true, uniforms: { ...look, uKind: { value: new Vector4(which, 0, 0, 0) } }, vertexShader: "varying vec2 vQ; void main() { vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `
#define SHADE_FRAGMENT
${SHADE}
${PLANETS}
uniform vec4 uKind; varying vec2 vQ;
void main() { vec2 q = mat2(.94, .34, -.34, .94) * vQ; float r = length(q), kind = uKind.x; vec4 c = vec4(0.); vec3 n = vec3(q, sqrt(max(0., 1. - r * r)));
  if (kind > 6.5 && kind < 7.5) { float a = atan(q.x, q.y), spike = 1.02 + .42 * pow(abs(cos(a * 5.)), 1.6); c = vec4(mix(vec3(1., .45, .05), vec3(.95, .16, .02), smoothstep(1., 1.4, r)), 1. - smoothstep(spike - .02, spike + .02, r)); if (r < 1.) { float b = n3(n * 3.2) * .6 + n3(n * 7.) * .4; c = vec4(mix(vec3(1., .42, .04), vec3(1., .82, .22), smoothstep(.3, .7, b)), 1.); } }
  else { if (r < 1.) { vec3 p = planetAt(kind > 7.5 ? n : n, kind > 7.5 ? 6. : kind); c = vec4(p * (.55 + .65 * max(dot(n, normalize(vec3(-.5, .7, .6))), 0.)) + pow(max(dot(n, normalize(vec3(-.35, .5, .9))), 0.), 60.) * .7, 1.); }
    if (kind < 6.5 && abs(kind - 1.) < .5) { vec2 o = q * vec2(1., 3.4); float d = length(o), ring = smoothstep(1.32, 1.35, d) * (1. - smoothstep(1.88, 1.92, d)); if (ring > 0. && (r > 1. || q.y < 0.)) c = mix(c, vec4(mix(vec3(1., .74, .36), vec3(.85, .46, .62), step(1.6, d)), 1.), ring); } }
  if (c.a < .01) discard; gl_FragColor = vec4(c.rgb, c.a);
  #include <colorspace_fragment>
}` }); const g = new Group(); g.add(new Mesh(new PlaneGeometry(4, 4), m)); return g;
};
/** The small hole of his power, seen from the front. */
const whirl = () => { const m = new ShaderMaterial({ transparent: true, vertexShader: "varying vec2 vQ; void main() { vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec2 vQ; void main() { float r = length(vQ), w = atan(vQ.y, vQ.x) + 2.3 * log(r + .06), s = sin(w * 3.) * .5 + .5; vec3 c = mix(mix(vec3(1., .76, .20), vec3(1., .22, .55), smoothstep(.34, .6, r)), vec3(.30, .34, 1.), smoothstep(.6, .95, r)); float arm = .82 + .16 * cos(w * 3.); c = mix(c * .62, c * 1.25 + .1, smoothstep(.35, .75, s)); c = mix(vec3(.02, .01, .06), c, smoothstep(.29, .31, r)); c = mix(c, vec3(1., .95, .75), exp(-pow((r - .33) * 22., 2.))); float a = 1. - smoothstep(arm - .02, arm + .02, r); if (a < .01) discard; gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}` }); const g = new Group(); g.add(new Mesh(new PlaneGeometry(2, 2), m)); return g; };

const from: [number, number, number] = [2.2, 2.7, 16], to: [number, number, number] = [0, 2.12, 0], at = { from: [0, 0, 10] as [number, number, number], to: [0, 0, 0] as [number, number, number] };
export const portraits: Portraits = {
  faces: {
    1: { act: "hungry", t: 0.6, from, to, fov: 16.4, x: { belts: 3, pull: 0, fed: 0 } },
    2: { act: "aim", t: 0.7, dur: 1.6, stage: 2, from, to, fov: 16.4, x: { belts: 2, pull: 0, fed: 0 } },
    3: { act: "hot", t: 0.8, dur: 1.7, stage: 3, from, to, fov: 16.4, x: { belts: 1, pull: 0, fed: 0 } },
    dizzy: { act: "woozy", t: 1.2, dur: 6, stage: 3, from, to: [0, 2.0, 0], fov: 16.4, x: { belts: 0, pull: 0, fed: 0 } },
  },
  hero: { mid: 0.58, high: 1.52, turn: 0.42 }, turned: { mid: 0.58, high: 1.52, turn: 0.42 },
  things: { "planet-ring": { ...at, fov: 22.6, make: planet(1) }, "planet-blue": { ...at, fov: 12.4, make: planet(2) }, "planet-stripe": { ...at, fov: 12.4, make: planet(0) }, "planet-sun": { ...at, fov: 16.8, make: planet(7) }, "planet-moon": { ...at, fov: 12.4, make: planet(8) }, "blackhole-power": { ...at, fov: 11.6, make: whirl } },
};
