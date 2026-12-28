import { Group, Mesh, PlaneGeometry, ShaderMaterial, type Object3D } from "three";
import type { Portraits } from "../../cast/dev/faces.ts";
import { BEAM_PICTURE } from "../../heroes/quasar.ts";
import { createPlanets } from "../../worlds/orbits/planets.ts";
import { pillow, uniformsOf } from "./paint.ts";
import { CALM, createRig, type Pose } from "./rig.ts";
import { bodyShape } from "./shape.ts";
import type { GameState } from "../../../contract.ts";
import { ORBITS } from "../../../sim/bosses/quasar-planets.ts";

/** The figure in one pose, turned by `yaw`, as a small picture for a sign. */
const figure = (pose: Partial<Pose>, yaw: number) => (): Object3D => { const own = uniformsOf(), mesh = new Mesh(bodyShape(1.7), pillow(own)), g = new Group(); createRig(own).build({ ...CALM, ...pose }, { dizzy: false, lampTurn: 0.5, hoopTurn: 0.6, step: 0, cape: 0, feet: true }, 0.4); mesh.frustumCulled = false; mesh.rotation.y = yaw; g.add(mesh); return g; };
/** One planet alone, as it is drawn in the park. */
const planet = (i: number) => (): Object3D => {
  const all = createPlanets(1.7), parts = ORBITS.map((_, n) => ({ id: "", pos: [0, 0, 0], heading: 0.9 + i, act: n === i ? "loose" : "away", t: 9, dur: 0 })), s = { time: 1, boss: { id: "quasar", parts, x: {} }, idea: null } as unknown as GameState;
  for (let k = 0; k < 60; k++) all.frame(0.05, s, 1, 0.3); const g = new Group(), low = new Group(); g.add(low); low.add(all.mesh); return g;
};
const beam = () => { const m = new ShaderMaterial({ transparent: true, vertexShader: "varying vec2 vQ; void main() { vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `${BEAM_PICTURE}\nvarying vec2 vQ; void main() { float r = length(vQ), a = atan(vQ.x, vQ.y); vec4 c = beamAt(r, mod(.75 - a, 6.28318), 4.6, fwidth(r) + .004); if (r > 1. || c.a < .01) discard; vec3 b = mix(vec3(.05, .16, .42), c.rgb, c.a); gl_FragColor = vec4(b, .97);\n  #include <colorspace_fragment>\n}` }), g = new Group(); g.add(new Mesh(new PlaneGeometry(2, 2), m)); return g; };
/** For the button: a lighthouse with its light on both sides, and an arrow that runs round it. */
const tower = () => { const m = new ShaderMaterial({ transparent: true, vertexShader: "varying vec2 vQ; void main() { vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec2 vQ;
  void main() { vec2 q = vQ; float r = length(q), px = fwidth(q.x) * 1.2; if (r > 1.) discard; vec3 c = mix(vec3(.10, .42, .85), vec3(.02, .07, .28), smoothstep(.1, 1., length(q - vec2(0., .36))));
    vec2 l = q - vec2(0., .36); float a = abs(l.y + l.x * .10) / max(.001, abs(l.x)), ray = 1. - smoothstep(.30, .34, a); c = mix(c, vec3(.80, 1., 1.), ray * (.95 - .45 * abs(l.x)));
    vec2 e = (q - vec2(0., -.42)) / vec2(.82, .27); float ring = abs(length(e) - 1.) * .30, arc = (1. - smoothstep(.055, .055 + px, ring)) * (e.y > 0. || e.x < .55 ? 1. : 0.); vec3 back = mix(c, vec3(1., .98, .9), arc); if (e.y > 0.) c = mix(c, back, .55);
    float y = (q.y + .74) / .92, wide = mix(.33, .21, y); if (y > 0. && y < 1.) c = mix(c, (mod(floor(y * 4.), 2.) < .5 ? vec3(.86, .03, .12) : vec3(1., .97, .92)) * (1.12 - .55 * smoothstep(-.3, .35, q.x)), 1. - smoothstep(wide - px, wide, abs(q.x)));
    if (abs(q.y - .36) < .16) c = mix(c, vec3(1.3, 1.15, .55), 1. - smoothstep(.17 - px, .17, abs(q.x))); if (abs(q.y - .19) < .045) c = mix(c, vec3(.16, .30, .78), 1. - smoothstep(.31 - px, .31, abs(q.x)));
    float roof = .26 * sqrt(max(0., 1. - pow((q.y - .50) / .26, 2.))); if (q.y > .50) c = mix(c, vec3(.92, .06, .16) * (1.1 - .8 * smoothstep(-.2, .3, q.x)), 1. - smoothstep(roof - px, roof, abs(q.x)));
    if (e.y <= 0.) { c = mix(c, vec3(.03, .06, .22), (1. - smoothstep(.095, .095 + px, ring)) * (e.x < .55 ? 1. : 0.)); c = mix(c, vec3(1., .98, .9), arc); }
    vec2 h = q - vec2(.60, -.555); h = mat2(.88, -.47, .47, .88) * h; float head = max(-h.x - .10, abs(h.y) + h.x * .85 - .16); c = mix(c, vec3(.03, .06, .22), 1. - smoothstep(.04, .04 + px, head)); c = mix(c, vec3(1., .98, .9), 1. - smoothstep(0., px, head));
    gl_FragColor = vec4(c, 1. - smoothstep(1. - px * 2., 1., r));\n  #include <colorspace_fragment>\n }` }), g = new Group(); g.add(new Mesh(new PlaneGeometry(2, 2), m)); return g; };

const from: [number, number, number] = [1.6, 2.6, 16], to: [number, number, number] = [0.05, 2.11, 0], fov = 16.95, ball = (i: number) => ({ from: [0, 3.2, 14 - ORBITS[i].r] as [number, number, number], to: [0, ORBITS[i].ball, -1 - ORBITS[i].r] as [number, number, number], fov: 12.4 * (ORBITS[i].ball / 1.4), make: planet(i) });
export const portraits: Portraits = {
  faces: {
    1: { act: "shine", t: 0.9, dur: 4.4, from, to, fov, x: { px: 0, pz: 10 } },
    2: { act: "aim", t: 1.2, dur: 1.6, stage: 2, from, to, fov, x: { px: 0, pz: 10 } },
    3: { act: "wake", t: 0.5, dur: 0.9, stage: 3, from, to: [0.05, 2.27, 0], fov: 18.25, x: { px: 0, pz: 10 } },
    dizzy: { act: "woozy", t: 1.3, dur: 8, stage: 3, from, to, fov },
  },
  hero: { mid: 0.62, high: 1.42, turn: 0.42 }, turned: { mid: 0.62, high: 1.42, turn: 0.42 },
  things: {
    "quasar-shine": { from, to, fov, make: figure({ armL: 0.65, armR: 0.5, smile: 0.9, open: 0.22, wide: 0.44, lamp: 0.8 }, 0.1) },
    "quasar-fear": { from, to, fov, make: figure({ armL: -0.3, armR: -0.3, fore: 1.35, slip: 1, tilt: 1.15, up: 1.2, pupil: 0.24, eye: 1.18, brow: 0.12, browTurn: -0.5, smile: -0.75, open: 0.14, wide: 0.25, fear: 1, lamp: 0, hoop: 0 }, 0.1) },
    "quasar-pink": ball(0), "quasar-blue": ball(1), "quasar-green": ball(2),
    "quasar-power": { from: [0, 0, 10], to: [0, 0, 0], fov: 11.6, make: tower }, "quasar-beam": { from: [0, 0, 10], to: [0, 0, 0], fov: 11.6, make: beam },
  },
};
