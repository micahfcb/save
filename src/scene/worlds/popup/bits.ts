/**
 * Punched dots of paper that fall: white ones on the snow page, coloured ones over the final. One draw call. They are a block around
 * the camera that repeats, so they never end and need nothing from the processor. None is close to the eye, and with reduced motion
 * there are none. Before a warning, and before the flag that the boss pokes with, they shrink to nothing.
 */
import { DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, BufferAttribute, Mesh, ShaderMaterial, Vector3, Vector4 } from "three";
import { SHADE, calm, look } from "../../kit.ts";
import type { GameState } from "../../../contract.ts";
import type { BitMood } from "./mood.ts";

/** Warnings that stay free, the newest first. One more place is for the flag. */
const FREE = 5;

const VERTEX = /* glsl */ `${SHADE}
attribute vec4 aBit; uniform vec3 uEye, uInks[3]; uniform vec4 uFree[${FREE}]; uniform float uSpeed, uBig, uWide; varying vec3 vW, vInk; varying vec2 vAt; varying float vSide;
void main() {
  // Each floats to and fro like a leaf, and turns around its own axis.
  vec3 size = vec3(28., 12., 28.), low = vec3(uEye.x, 0., uEye.z) - vec3(14., 0., 14.), at = aBit.xyz * size; float own = aBit.w * 6.283, t = uTime * (1. + fract(aBit.w * 7.7));
  at += vec3(.5 * sin(t * .8 + own), -uTime * uSpeed * (.7 + .6 * aBit.w), .5 * cos(t * .7 + own)); at = low + mod(at - low, size);
  float a = t * 1.6 + own; vec3 u = vec3(cos(own), 0., sin(own)), v = normalize(vec3(-sin(own) * cos(a), sin(a), cos(own) * cos(a))); float far = distance(at, uEye), show = smoothstep(4.5, 7., far) * (1. - smoothstep(11.5, 14., far)); vec4 mid = viewMatrix * vec4(at, 1.);
  for (int i = 0; i < ${FREE}; i++) { if (uFree[i].w <= 0.) continue; vec4 c = viewMatrix * vec4(uFree[i].xyz, 1.); show *= smoothstep(uFree[i].w, uFree[i].w * 1.35, length(mid.xy / mid.z - c.xy / c.z) * -c.z); }
  vec3 p = at + (u * position.x * uWide + v * position.y) * uBig * (.7 + .6 * fract(aBit.w * 3.3)) * show; vAt = position.xy;
  vInk = aBit.w < .4 ? uInks[0] : aBit.w < .7 ? uInks[1] : uInks[2]; vSide = abs(dot(cross(u, v), uKey)); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
varying vec3 vW, vInk; varying vec2 vAt; varying float vSide;
void main() {
  if (dot(vAt, vAt) > 1.) discard;
  gl_FragColor = vec4(shadeFinish(vInk * (uFillUp + uKeyColor * (.35 + .65 * vSide)), vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createBits(mood: BitMood, low: boolean): { mesh: Mesh; /** `poke`: the flag of the boss that counts now, w 0 for none. */ frame(eye: Vector3, state: GameState, poke: Vector4): void; dispose(): void } {
  const count = low ? mood.many : Math.round(mood.many * 1.9), g = new InstancedBufferGeometry(), own = new Float32Array(count * 4), free = Array.from({ length: FREE }, () => new Vector4());
  // Numbers that look thrown, the same in every game.
  for (let i = 0; i < count * 4; i++) { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; own[i] = x - Math.floor(x); }
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setAttribute("aBit", new InstancedBufferAttribute(own, 4)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = count;
  const eye = new Vector3(), m = new ShaderMaterial({ name: "falling bits", side: DoubleSide, vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { ...look, uEye: { value: eye }, uFree: { value: free }, uWide: { value: mood.wide }, uInks: { value: mood.inks.flat() }, uSpeed: { value: mood.speed }, uBig: { value: mood.big } } });
  const mesh = new Mesh(g, m); mesh.name = "bits of paper"; mesh.frustumCulled = false; mesh.visible = !calm();
  return { mesh, frame(at, state, poke) {
      eye.copy(at); free[0].copy(poke);
      for (let i = 1; i < FREE; i++) {
        const w = state.warnings[state.warnings.length - i]; if (!w) { free[i].w = 0; continue; }
        const [x, , z] = w.pos, to = w.shape.kind === "line" ? w.shape.to : w.pos; free[i].set((x + to[0]) / 2, 0.2, (z + to[2]) / 2, w.shape.kind === "ring" ? w.shape.r : Math.hypot(to[0] - x, to[2] - z) / 2 + w.shape.w);
      }
    }, dispose() { g.dispose(); m.dispose(); } };
}
