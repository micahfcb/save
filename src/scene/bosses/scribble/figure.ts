/**
 * A finished picture of the Scribble stands up as a flat figure of thick paper, walks once, and falls on its face. Lion, rocket, butterfly and himself.
 * It is cut out of the sheet: a pale border, a cut edge that one can see, color scribbled in. One draw call, and one more for its shade. Both only while a figure is there.
 */
import { BufferAttribute, BufferGeometry, DataTexture, DoubleSide, Group, LinearFilter, Mesh, PlaneGeometry, RGBAFormat, ShaderMaterial, type Texture, Vector4 } from "three";
import { PICTURES, REACH } from "../../../sim/bosses/scribble-lines.ts";
import { look, SHADE } from "../../shade.ts";
import { COLS, ROWS } from "../../worlds/crayon/pictures.ts";

/** Numbers of the pictures that can stand up. The flower has no eyes. */
export const STANDS = [0, 1, 2, 4] as const;
const N = 128, CELL = (REACH * 2) / N, CUT = 0.5, /** The pictures are longer than wide on the floor. Upright they get their right shape back. */ DEEP = 1.5, THICK = 0.17;
type P2 = [number, number];
type Shape = { field: Float32Array; edge: P2[]; feet: number };
/** How far the paper reaches: all lines, wide, and all that they close in. */
function shapeOf(which: number): Shape {
  const c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = "#000"; g.fillRect(0, 0, N, N); g.setTransform(1 / CELL, 0, 0, 1 / CELL, N / 2, N / 2); g.fillStyle = g.strokeStyle = "#fff"; g.lineJoin = g.lineCap = "round"; g.lineWidth = 1.25;
  PICTURES[which].forEach((line) => { g.beginPath(); line.forEach(([x, z]) => g.lineTo(x, z)); if (Math.hypot(line[0][0] - line.at(-1)![0], line[0][1] - line.at(-1)![1]) < 1.6) g.fill(); g.stroke(); });
  // Legs and other open lines: the paper between them stays, or they would break off.
  const px = g.getImageData(0, 0, N, N).data; let f = Float32Array.from({ length: N * N }, (_, i) => px[i * 4] / 255); for (let k = 0; k < 3; k++) { const o = new Float32Array(N * N); for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; o[i] = (f[i] * 4 + (f[i - 1] + f[i + 1] + f[i - N] + f[i + N]) * 2 + f[i - N - 1] + f[i - N + 1] + f[i + N - 1] + f[i + N + 1]) / 16; } f = o; }
  // The way around it, by marching squares. The longest one is the outside.
  const next = new Map<number, [number, P2]>(), cross = (x0: number, y0: number, x1: number, y1: number): P2 => { const a = f[y0 * N + x0], b = f[y1 * N + x1], t = (CUT - a) / (b - a); return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]; }, name = (a: P2, b: P2) => (Math.min(a[1], b[1]) * N + Math.min(a[0], b[0])) * 2 + (a[0] === b[0] ? 1 : 0);
  for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) { const at = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]] as P2[], on = at.map(([i, j]) => f[j * N + i] > CUT), into: number[] = [], out: [number, P2][] = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (on[i] === on[j]) continue; const id = name(at[i], at[j]); if (on[i]) out.push([id, cross(...at[i], ...at[j])]); else into.push(id); } out.forEach(([id, p], i) => next.set(id, [into[i % into.length], p])); }
  let best: P2[] = []; while (next.size) { let k = next.keys().next().value!; const way: P2[] = []; while (next.has(k)) { const [to, p] = next.get(k)!; next.delete(k); way.push(p); k = to; } if (way.length > best.length) best = way; }
  const step = Math.max(1, best.length / 110), edge = Array.from({ length: Math.floor(best.length / step) }, (_, i): P2 => { const j = Math.floor(i * step), mean = (q: 0 | 1) => [-2, -1, 0, 1, 2].reduce((s, d) => s + best[(j + d + best.length) % best.length][q], 0) / 5; return [(mean(0) + 0.5 - N / 2) * CELL, (mean(1) + 0.5 - N / 2) * CELL]; });
  return { field: f, edge, feet: Math.max(...edge.map((p) => p[1])) };
}

const VERTEX = `attribute vec3 aSide; uniform vec4 uAt, uBend, uFrom, uWhich; varying vec3 vW, vN; varying vec2 vP; varying float vKind, vFace;
void main() {
  // position: x, how far above its feet, and which picture. aSide: in front or behind, and on the cut edge the way outward.
  float r = uBend.z, sx = mix(uWhich.z, uAt.w, r), sh = mix(uWhich.z, uAt.w / ${DEEP}, r), a = uBend.x, k = uBend.y / uFrom.x, s = position.y * sh, x = position.x * sx, th = a + k * s; vec3 f = vec3(sin(uAt.z), 0., cos(uAt.z)), right = vec3(f.z, 0., -f.x), up = vec3(0., 1., 0.);
  float c = abs(k) < 1e-3 ? cos(a) * s : (sin(th) - sin(a)) / k, h = abs(k) < 1e-3 ? sin(a) * s : (cos(a) - cos(th)) / k; vec3 n = f * sin(th) + up * cos(th), t = -f * cos(th) + up * sin(th); float thick = ${THICK} * uFrom.y;
  // It rocks from foot to foot: roll about the foot that stands.
  float foot = uBend.w > 0. ? uFrom.z : -uFrom.z, q = uBend.w, dx = x - foot; vec2 roll = vec2(dx * cos(q) - h * sin(q), dx * sin(q) + h * cos(q)); vW = vec3(uAt.x, uFrom.w, uAt.y) + right * (foot + roll.x) + up * roll.y - f * c + n * (aSide.x * .5 + .5) * thick; vW.y = max(vW.y, .03 + step(0., aSide.x * n.y) * .04);
  vN = abs(aSide.y) + abs(aSide.z) > .01 ? right * aSide.y + t * aSide.z : n * aSide.x; vFace = aSide.x; vKind = abs(aSide.y) + abs(aSide.z) > .01 ? 1. : 0.; vP = vec2(position.x, position.z - position.y); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = `#define SHADE_FRAGMENT
uniform sampler2D uGrain, uDrawn, uShape; uniform vec4 uWhich; varying vec3 vW, vN; varying vec2 vP; varying float vKind, vFace;
${SHADE}
void main() {
  shadeNear(vW); vec3 v = normalize(cameraPosition - vW), n = normalize(vN), col; float cover = 1.; vec4 g = texture2D(uGrain, vP / vec2(1.9, 2.8)); vec3 paper = vec3(.86, .83, .76) * (.95 + .07 * g.g);
  if (vKind > .5) {
    // The cut edge: layers of thick paper.
    col = vec3(.93, .88, .76) * (.82 + .2 * texture2D(uGrain, vP * .9).b);
  } else {
    vec2 cell = vP / ${(REACH * 2).toFixed(1)}; float f = texture2D(uShape, vec2((cell.x + .5 + uWhich.y) / ${STANDS.length}., cell.y + .5)).r, px = fwidth(f); cover = smoothstep(${CUT} - px * .7, ${CUT} + px * .3, f); if (cover < .05) discard;
    vec4 d = texture2D(uDrawn, (vec2(mod(uWhich.x, ${COLS}.), floor(uWhich.x / ${COLS}.)) + .5 + cell) / vec2(${COLS}., ${ROWS}.)); float far = smoothstep(.02, .09, fwidth(vP.x)), wax = smoothstep(-.12, .12, d.r * 1.25 - mix(g.r, .5, far) - .02) * smoothstep(.04, .2, d.r);
    // Color is scribbled in with wide strokes, and it leaves a pale border.
    float s = abs(fract(dot(vP, vec2(.86, .42)) * 1.35 + .22 * sin(dot(vP, vec2(-.42, .6)) * 2.2) + (g.g - .5) * .25) - .5) * 2., fill = (1. - smoothstep(.70, .92, s + (g.r - .5) * .4)) * smoothstep(.86, .93, f + (g.g - .5) * .05) * (1. - smoothstep(.2, .6, d.b));
    vec3 ink = vec3(.085, .042, .47), soft = uWhich.x < .5 ? vec3(.86, .60, .13) : uWhich.x < 1.5 ? vec3(.16, .55, .74) : uWhich.x < 2.5 ? vec3(.80, .30, .56) : vec3(.42, .28, .86);
    col = mix(paper, soft, fill * .82); col = mix(col, vec3(.95, .94, .91), smoothstep(.3, .7, d.b)); col = mix(col, ink, wax);
    // On the back the wax only shines through.
    if (vFace < 0.) col = mix(paper * .94, col, .34);
  }
  vec3 light = shadeLight(vW, dot(n, v) < 0. ? -n : n); gl_FragColor = vec4(shadeFinish(col * light, vW), cover);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Where a figure is. Angles in radians. */
export type Stand = { /** Number of the picture. */ which: number; /** Middle of its feet, height, heading as yaw. */ x: number; y: number; z: number; yaw: number; /** Size when it stands. */ size: number; /** Size of the picture on the floor. */ floor: number; /** 0 flat on its back, half a turn: flat on its face. */ lie: number; /** How much it is bent, in all. */ bend: number; /** 0 as large as on the floor, 1 as it walks. */ up: number; /** It leans to one side. */ roll: number };
export class Figure {
  readonly root = new Group(); readonly mesh: Mesh<BufferGeometry, ShaderMaterial>; private readonly shade: Mesh<PlaneGeometry, ShaderMaterial>; private readonly mask: DataTexture; private readonly ranges: { from: number; count: number }[] = []; private readonly shapes: Shape[];
  constructor(grain: Texture, drawn: Texture, fine: boolean) {
    this.shapes = STANDS.map(shapeOf); const pos: number[] = [], side: number[] = [], index: number[] = [], nx = fine ? 8 : 4, ny = fine ? 18 : 9, put = (x: number, z: number, feet: number, s: number, ox = 0, oz = 0) => { pos.push(x, feet - z, feet); side.push(s, ox, oz); return pos.length / 3 - 1; };
    for (const { edge, feet } of this.shapes) {
      const from = index.length, xs = edge.map((p) => p[0]), zs = edge.map((p) => p[1]), x0 = Math.min(...xs) - 0.1, x1 = Math.max(...xs) + 0.1, z0 = Math.min(...zs) - 0.1, z1 = feet;
      for (const s of [1, -1]) { const base = pos.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { put(x0 + (x1 - x0) * i / nx, z1 + (z0 - z1) * j / ny, feet, s); if (i && j) { const a = base + j * (nx + 1) + i; index.push(...(s > 0 ? [a - nx - 2, a - nx - 1, a, a - nx - 2, a, a - 1] : [a - nx - 2, a, a - nx - 1, a - nx - 2, a - 1, a])); } } }
      const n = edge.length, skip = fine ? 1 : 2, some = edge.filter((_, i) => i % skip === 0 || i === n - 1), m = some.length; for (let i = 0; i < m; i++) { const [p, q] = [some[i], some[(i + 1) % m]], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ox = (q[1] - p[1]) / d, oz = (q[0] - p[0]) / d, a = put(...p, feet, 1, ox, oz), b = put(...q, feet, 1, ox, oz), c = put(...p, feet, -1, ox, oz), e = put(...q, feet, -1, ox, oz); index.push(a, b, c, c, b, e); }
      this.ranges.push({ from, count: index.length - from });
    }
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("aSide", new BufferAttribute(new Float32Array(side), 3)); g.setIndex(index);
    const data = new Uint8Array(N * STANDS.length * N * 4); this.shapes.forEach((s, k) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) data[(y * N * STANDS.length + k * N + x) * 4] = s.field[y * N + x] * 255; }); this.mask = new DataTexture(data, N * STANDS.length, N, RGBAFormat); this.mask.magFilter = this.mask.minFilter = LinearFilter; this.mask.needsUpdate = true;
    const u = { uAt: { value: new Vector4() }, uBend: { value: new Vector4() }, uFrom: { value: new Vector4(1, 1, 1, 0) }, uWhich: { value: new Vector4() }, uGrain: { value: grain }, uDrawn: { value: drawn }, uShape: { value: this.mask } };
    this.mesh = new Mesh(g, new ShaderMaterial({ name: "paper figure", side: DoubleSide, alphaToCoverage: true, uniforms: { ...look, ...u }, vertexShader: VERTEX, fragmentShader: FRAGMENT })); this.mesh.frustumCulled = false; this.mesh.name = "paper figure";
    this.shade = new Mesh(new PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new ShaderMaterial({ name: "figure shade", transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { ...look, uDark: { value: 0 } }, vertexShader: "varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "uniform float uDark; varying vec2 vP; uniform vec4 uShadeInk; void main() { float d = 1. - smoothstep(.15, 1., length(vP)); gl_FragColor = vec4(uShadeInk.rgb, d * d * uDark); #include <colorspace_fragment>\n }".replace("#include", "\n#include") })); this.shade.name = "figure shade"; this.shade.frustumCulled = false;
    this.root.add(this.mesh, this.shade); this.root.visible = false;
  }
  get triangles(): number { return Math.max(...this.ranges.map((r) => r.count)) / 3; }
  /** How far the feet are below the middle of the picture on the floor, in meters at size 1. */
  feet(which: number): number { return this.shapes[STANDS.indexOf(which as 0)]?.feet ?? 0; }
  /** How tall it stands. */
  tall(which: number, size: number): number { const s = this.shapes[STANDS.indexOf(which as 0)]; return s ? (s.feet - Math.min(...s.edge.map((p) => p[1]))) / DEEP * size : 0; }
  show(o: Stand | null): void {
    const k = o ? STANDS.indexOf(o.which as 0) : -1; this.root.visible = k >= 0; if (!o || k < 0) return; const u = this.mesh.material.uniforms, high = this.tall(o.which, 1) * DEEP * (o.floor + (o.size / DEEP - o.floor) * o.up);
    (u.uAt.value as Vector4).set(o.x, o.z, o.yaw, o.size); (u.uBend.value as Vector4).set(o.lie, o.bend, o.up, o.roll); (u.uFrom.value as Vector4).set(high, Math.min(1, o.up * 3 + 0.05), 1.7 * o.size, o.y); (u.uWhich.value as Vector4).set(o.which, k, o.floor, 0); this.mesh.geometry.setDrawRange(this.ranges[k].from, this.ranges[k].count);
    const back = Math.cos(o.lie) * high * 0.5, wide = 3.4 * (o.floor + (o.size - o.floor) * o.up); this.shade.position.set(o.x - Math.sin(o.yaw) * back, 0.02, o.z - Math.cos(o.yaw) * back); this.shade.rotation.y = o.yaw; this.shade.scale.set(wide * 1.25, 1, Math.max(1.5, Math.abs(Math.cos(o.lie)) * high * 0.62)); this.shade.material.uniforms.uDark.value = 0.62 * Math.min(1, o.up * 2);
  }
  dispose(): void { this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.shade.geometry.dispose(); this.shade.material.dispose(); this.mask.dispose(); }
}
