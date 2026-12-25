/** Sprinkles of clay that fly up at both sides of the group and fall behind it, so they never cover a face. One draw call. The graphics card moves them. */
import { BoxGeometry, Color, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial } from "three";
import { ENDING } from "./ending-times.ts";

const MANY = 90, COLORS = ["#e2413c", "#ffc62e", "#3cc4b4", "#f7ecd6", "#2f86e0", "#ff8fbb"].map((c) => new Color(c));
const VERTEX = /* glsl */ `attribute vec4 aBit; attribute vec3 aColor; uniform float uAge, uLong, uMiddle, uSide; varying vec3 vC;
void main() {
  float age = (uAge - aBit.x * .3 * uLong) / (uLong * .7), side = aBit.y < .5 ? -1. : 1., high = fract(aBit.y * 2.), t = clamp(age, 0., 1.), size = step(0., age) * smoothstep(0., .12, t) * (1. - smoothstep(.75, 1., t));
  // Up fast, then slower and slower, as light things do.
  float go = 1. - (1. - t) * (1. - t); vec3 at = vec3(uMiddle + side * (uSide - go * (.4 + 1.5 * aBit.z)), .7 + go * (1.3 + 2.1 * high) - 1.5 * t * t, .5 + .35 * aBit.w);
  float a = 9. * t * (1. + aBit.w) + aBit.z * 40., c = cos(a), s = sin(a), b = aBit.w * 30. + t * 4.; mat3 turn = mat3(c, s, 0., -s, c, 0., 0., 0., 1.) * mat3(1., 0., 0., 0., cos(b), sin(b), 0., -sin(b), cos(b));
  vec3 n = turn * normal; vC = aColor * (.45 + .65 * max(dot(n, normalize(vec3(-.3, .7, .65))), 0.)); gl_Position = projectionMatrix * viewMatrix * vec4(at + turn * position * size, 1.);
}`;
const FRAGMENT = /* glsl */ `varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export type Confetti = { mesh: Mesh; /** `middle`: x of the frame. `side`: how far beside it they start. */ frame(t: number, middle: number, side: number): void; dispose(): void };
export function createConfetti(): Confetti {
  const box = new BoxGeometry(0.05, 0.13, 0.035), g = new InstancedBufferGeometry(), bits = new Float32Array(MANY * 4), colors = new Float32Array(MANY * 3); g.index = box.index; g.setAttribute("position", box.getAttribute("position")); g.setAttribute("normal", box.getAttribute("normal"));
  // Always the same throw: numbers that jump around without chance.
  for (let i = 0; i < MANY; i++) { [0.618, 0.755, 0.57, 0.819].forEach((step, k) => { bits[i * 4 + k] = (i * step + k * 0.37) % 1; }); COLORS[i % COLORS.length].toArray(colors, i * 3); }
  g.setAttribute("aBit", new InstancedBufferAttribute(bits, 4)); g.setAttribute("aColor", new InstancedBufferAttribute(colors, 3)); g.instanceCount = MANY;
  const u = { uAge: { value: -1 }, uLong: { value: ENDING.clean - ENDING.confetti }, uMiddle: { value: 0 }, uSide: { value: 4 } }, m = new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: u }), mesh = new Mesh(g, m); mesh.name = "confetti"; mesh.frustumCulled = false; mesh.visible = false;
  return { mesh, frame(t, middle, side) { mesh.visible = t > ENDING.confetti && t < ENDING.clean; u.uAge.value = t - ENDING.confetti; u.uMiddle.value = middle; u.uSide.value = side; }, dispose() { g.dispose(); box.dispose(); m.dispose(); } };
}
