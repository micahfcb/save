/**
 * Schools of small glass fish. They swim around the arena above the reef, all one way, and dart outward when the gong rings.
 * Each fish is a few panes with lead at their edges. One draw call, and the graphics card moves them.
 */
import { BufferAttribute, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial } from "three";
import type { GameState } from "../../../contract.ts";
import { SHADE, calm, look } from "../../kit.ts";

/** Meters from the middle, height, and meters per second. */
const RING = 26.5, HIGH = 7.4, SPEED = 1.5;

const VERTEX = /* glsl */ `${SHADE}
attribute vec3 aCorner; attribute vec4 aFish; attribute vec3 aGlass; uniform float uFlee; varying vec3 vCorner, vGlass, vW, vN;
void main() {
  // aFish: x where its school is on the ring, y and z its place in the school, w its own number.
  float t = uTime * ${(SPEED / RING).toFixed(4)}, own = aFish.w * 6.283, turn = aFish.x + aFish.y / ${RING.toFixed(1)} + t + .018 * sin(uTime * .9 + own) + uFlee * .10;
  float r = ${RING.toFixed(1)} + aFish.z * .8 + .5 * sin(uTime * .5 + own * 2.) + uFlee * (3. + 3. * aFish.w), y = ${HIGH.toFixed(1)} + 1.1 * sin(turn * 3.) + aFish.z * .55 + .25 * sin(uTime * .8 + own) + uFlee * 1.6;
  vec3 ahead = normalize(vec3(cos(turn), .14 * cos(turn * 3.), sin(turn)) + vec3(sin(turn), .25, -cos(turn)) * uFlee * .9), side = normalize(cross(ahead, vec3(0., 1., 0.))), up = cross(side, ahead);
  vec3 q = position * (.75 + .4 * aFish.w); q.z += sin(uTime * (7. + uFlee * 9.) + own - q.x * 3.) * .11 * (.45 - q.x);
  vW = vec3(sin(turn) * r, y, -cos(turn) * r) + ahead * q.x + up * q.y + side * q.z; vN = ahead * normal.x + up * normal.y + side * normal.z; vCorner = aCorner; vGlass = aGlass; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
varying vec3 vCorner, vGlass, vW, vN;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), wide = fwidth(vCorner); if (dot(n, v) < 0.) n = -n;
  vec3 edge = smoothstep(vec3(.07) - wide, vec3(.09) + wide, vCorner); float glass = min(edge.x, min(edge.y, edge.z));
  vec3 col = vGlass * (uFillUp * .7 + uFront * .4 + uKeyColor * (.35 + .5 * max(n.y, 0.))) + skyMirror(reflect(-v, n), .3) * .12;
  gl_FragColor = vec4(shadeFinish(mix(vec3(.015, .03, .07), col, max(glass, .12)), vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Head at +x. A body of eight panes, a tail and a fin. */
function shape(): { p: number[]; corner: number[]; n: number[] } {
  const nose = [0.5, 0, 0], back = [0.02, 0.27, 0], belly = [0.05, -0.24, 0], root = [-0.36, 0, 0], left = [0.08, 0.02, 0.12], right = [0.08, 0.02, -0.12], faces: number[][][] = [];
  for (const s of [left, right]) faces.push([nose, back, s], [back, root, s], [root, belly, s], [belly, nose, s]);
  faces.push([root, [-0.72, 0.26, 0], [-0.58, 0, 0]], [root, [-0.58, 0, 0], [-0.72, -0.26, 0]], [[0.1, 0.24, 0], [-0.22, 0.42, 0], [-0.14, 0.14, 0]]);
  const p: number[] = [], corner: number[] = [], n: number[] = [];
  for (const [a, b, c] of faces) { const u = b.map((x, i) => x - a[i]), w = c.map((x, i) => x - a[i]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...m); p.push(...a, ...b, ...c); corner.push(1, 0, 0, 0, 1, 0, 0, 0, 1); for (let i = 0; i < 3; i++) n.push(...m.map((x) => x / l)); }
  return { p, corner, n };
}
/** Rose, sea green, aqua and a little honey. */
const GLASS = [[0.75, 0.07, 0.38], [0.05, 0.6, 0.3], [0.05, 0.5, 0.62], [0.62, 0.3, 0.05]];

export function createFish(schools: number, each: number): { mesh: Mesh; frame(dt: number, state: GameState): void; dispose(): void } {
  const g = new InstancedBufferGeometry(), { p, corner, n } = shape(), fish: number[] = [], glass: number[] = []; let seed = 23; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let s = 0; s < schools; s++) for (let i = 0; i < each; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / each); fish.push(s / schools * Math.PI * 2 + 0.5, Math.cos(a) * r * 3.4, Math.sin(a) * r * 1.9, roll()); glass.push(...GLASS[i % 7 === 6 ? 3 : (s + (i % 5 === 4 ? 1 : 0)) % 3]); }
  g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("aCorner", new BufferAttribute(new Float32Array(corner), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(n), 3)); g.setAttribute("aFish", new InstancedBufferAttribute(new Float32Array(fish), 4)); g.setAttribute("aGlass", new InstancedBufferAttribute(new Float32Array(glass), 3)); g.instanceCount = schools * each;
  const flee = { value: 0 }, m = new ShaderMaterial({ name: "glass fish", side: DoubleSide, vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { ...look, uFlee: flee } }), mesh = new Mesh(g, m); mesh.name = "fish"; mesh.frustumCulled = false; mesh.visible = !calm();
  return { mesh, frame(dt, state) { const ring = state.boss?.act === "bong" ? 1 : 0; flee.value += (ring - flee.value) * (1 - Math.exp(-(ring ? 7 : 0.6) * dt)); }, dispose() { g.dispose(); m.dispose(); } };
}
