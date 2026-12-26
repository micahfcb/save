import { Group, Mesh, PlaneGeometry, ShaderMaterial, type Object3D } from "three";
import type { Portraits } from "../../cast/dev/faces.ts";
import { DIAL_PICTURE } from "../../heroes/clock.ts";
import { clay, COAT, uniformsOf } from "./paint.ts";
import { CALM, createRig, type Pose } from "./rig.ts";
import { BONE, bodyShape, type Kind } from "./shape.ts";

/** The figure in one pose, turned by `yaw`, as a small picture for a sign. */
const figure = (kind: Kind, pose: Partial<Pose>, yaw: number, keyTurn = 0) => (): Object3D => { const own = uniformsOf(kind === "small" ? COAT.small : COAT.boss), mesh = new Mesh(bodyShape(1.7, kind), clay(own)), g = new Group(); createRig(own)({ ...CALM, ...pose }, { dizzy: false, wheel: 0, tuck: 0, keyTurn, lying: null, step: 0, cape: 0, feet: true }, 0.4); mesh.frustumCulled = false; mesh.rotation.y = yaw; g.add(mesh); return g; };
/** The key alone, upright and slanted. */
const key = () => { const own = uniformsOf(COAT.boss), mesh = new Mesh(bodyShape(1.7, "small"), clay(own)), g = new Group(); createRig(own)({ ...CALM }, { dizzy: false, wheel: 0, tuck: 0, keyTurn: 0, lying: null, step: 0, cape: 0, feet: true }, 0); own.uBone.value.forEach((b, i) => { if (i !== BONE.key) b.makeScale(0, 0, 0); else b.makeRotationX(Math.PI / 2); }); mesh.frustumCulled = false; mesh.position.y = -0.1; const lean = new Group(); lean.add(mesh); lean.rotation.set(0.85, 0.2, 0.45); g.add(lean); return g; };
const dial = () => { const m = new ShaderMaterial({ transparent: true, vertexShader: "varying vec2 vQ; void main() { vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `${DIAL_PICTURE}\nvarying vec2 vQ; void main() { vec4 c = dialAt(vQ, 1., .30, 0., fwidth(vQ.x) + .004); if (c.a < .01) discard; gl_FragColor = vec4(c.rgb, max(c.a, .96));\n  #include <colorspace_fragment>\n}` }), g = new Group(); g.add(new Mesh(new PlaneGeometry(2, 2), m)); return g; };

const from: [number, number, number] = [1.6, 2.6, 16], to: [number, number, number] = [0.05, 1.86, 0], fov = 15.2, shut = { upL: -0.22, upR: -0.22, low: 0.24, mood: 0, armUp: -0.8, armOut: 0.35 };
export const portraits: Portraits = {
  faces: {
    1: { act: "show", t: 2.6, dur: 4.5, from, to, fov, x: { px: 0, pz: 10 } },
    2: { act: "peek", t: 0.7, dur: 1.5, stage: 2, from, to, fov, x: { px: 0, pz: 10 } },
    3: { act: "ring", t: 0.6, dur: 2.4, stage: 3, from, to, fov, x: { px: 0, pz: 10, caught: 1 } },
    dizzy: { act: "woozy", t: 1.2, dur: 7, stage: 3, from, to, fov },
  },
  hero: { mid: 0.56, high: 1.3, turn: 0.42 }, turned: { mid: 0.56, high: 1.3, turn: 0.42 },
  things: {
    "clock-nap": { from, to, fov, make: figure("boss", { ...shut, bubble: 1 }, 0.1) }, "clock-ring": { from, to, fov, make: figure("boss", { upL: 1.4, upR: 1.4, eye: 1.2, pupil: 0.27, brow: 0.05, browTurn: 0.35, mood: 1, tache: 0.36, wide: 0.27, open: 0.2, armUp: 0.6, armOut: 1 }, 0) },
    "clock-back": { from: [0, 2.6, 16], to: [0, 1.7, 0], fov: 15.2, make: figure("boss", shut, Math.PI - 0.75, 0.3) }, "clock-key": { from: [0, 0, 10], to: [-0.08, 0.1, 0], fov: 12.4, make: key }, "clock-alarm": { from, to: [0, 1.55, 0], fov: 13.6, make: figure("small", { upL: 1, upR: 1, tache: 0.15, wide: 0.26, open: 0.13, armUp: 0.7, armOut: 0.9, key: 0.1 }, 0.35) },
    "clock-power": { from: [0, 0, 10], to: [0, 0, 0], fov: 11.6, make: dial },
  },
};
