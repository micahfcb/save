/** The court is a carpet: small flowers scattered over ivory, a border of blue and gold, a long fringe at its two ends. Around it lies deep blue cloth, quilted with gold thread. */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, type Texture } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { HANGS } from "../../../worlds/tapestry.ts";
import { SHADE, look } from "../../kit.ts";
import { KEY, WEAVE, n1 } from "./weave.ts";

/** Half the plan in meters, and half the size of the carpet. */
const HALF = 27, CARPET = { w: 20.4, d: 20.6 };

/** rgb: the dyes. a: how open the place is to the sun. */
export function paintPlan(side: number, spec: WorldSpec): DataTexture {
  const sheet = (back: string) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = back; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); return g; };
  const g = sheet("#23378c"), b = sheet("#fff"), { w, d } = CARPET; let s = 9; const roll = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  // Quilted cloth outside: gold crosses in a lattice.
  g.strokeStyle = "#3a52ad"; g.lineWidth = 0.14; for (let i = -60; i < 60; i += 3) { g.beginPath(); g.moveTo(i - 30, -30); g.lineTo(i + 30, 30); g.moveTo(i + 30, -30); g.lineTo(i - 30, 30); g.stroke(); } g.fillStyle = "#d9a441"; for (let i = -20; i < 20; i++) for (let k = -20; k < 20; k++) if ((i + k) % 2 === 0) { g.beginPath(); g.arc(i * 1.5, k * 1.5, 0.17, 0, 7); g.fill(); }
  const rect = (inset: number, c: string) => { g.fillStyle = c; g.fillRect(-w + inset, -d + inset, (w - inset) * 2, (d - inset) * 2); };
  rect(0, "#d9a441"); rect(0.35, "#1f3a9c"); rect(2.35, "#d9a441"); rect(2.6, "#f3ead2"); rect(2.85, "#5f83cf"); rect(3.15, "#dcc692");
  // The border: diamonds and small shields by turns.
  const along = (n: number, half: number, at: (t: number) => void) => { for (let i = 0; i < n; i++) at(-half + (i + 0.5) * half * 2 / n); };
  const gem = (x: number, z: number, k: number, odd: boolean) => { g.fillStyle = odd ? "#f3ead2" : "#e0ad47"; g.beginPath(); g.moveTo(x, z - k); g.lineTo(x + k, z); g.lineTo(x, z + k); g.lineTo(x - k, z); g.fill(); g.fillStyle = "#2b4bb8"; g.beginPath(); g.moveTo(x, z - k * 0.5); g.lineTo(x + k * 0.5, z); g.lineTo(x, z + k * 0.5); g.lineTo(x - k * 0.5, z); g.fill(); };
  let k = 0; for (const e of [-1, 1]) { along(17, w - 0.35, (x) => gem(x, e * (d - 1.35), 0.72, k++ % 2 > 0)); along(15, d - 2.35, (z) => gem(e * (w - 1.35), z, 0.72, k++ % 2 > 0)); }
  // A great rosette in the middle, pale, so that whoever runs over it stays easy to see.
  const petal = (r0: number, r1: number, n: number, wide: number, c: string, turn: number) => { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = turn + i / n * Math.PI * 2, x = Math.cos(a), z = Math.sin(a), m = (r0 + r1) / 2; g.beginPath(); g.moveTo(x * r0, z * r0); g.quadraticCurveTo(x * m - z * wide, z * m + x * wide, x * r1, z * r1); g.quadraticCurveTo(x * m + z * wide, z * m - x * wide, x * r0, z * r0); g.fill(); } };
  const ring = (r: number, t: number, c: string) => { g.strokeStyle = c; g.lineWidth = t; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); };
  ring(9.4, 0.22, "#c4a562"); ring(9.95, 0.12, "#b9c6e0"); petal(4.6, 8.9, 16, 1.5, "#ccb47c", 0); petal(5.2, 8.2, 16, 0.8, "#b3c3de", 0); ring(4.3, 0.2, "#c4a562"); petal(0.6, 4, 8, 1.7, "#b3c3de", 0.39); petal(1, 3.2, 8, 0.8, "#dcc692", 0.39); g.fillStyle = "#c4a562"; g.beginPath(); g.arc(0, 0, 0.75, 0, 7); g.fill();
  // A thousand flowers, with room between them.
  const put: [number, number, number][] = []; for (let tries = 0; tries < 900 && put.length < 118; tries++) { const x = (roll() - 0.5) * 33, z = (roll() - 0.5) * 33.4, r = 0.34 + roll() * 0.24; if (Math.hypot(x, z) < 10.8 || put.some(([a, c, q]) => Math.hypot(a - x, c - z) < q + r + 0.75)) continue; put.push([x, z, r]); }
  for (const [x, z, r] of put) {
    const a = roll() * 6.3, c = ["#6d8fd6", "#e3b04c", "#f8f2e2", "#8fb0dd", "#d8a0a6"][Math.floor(roll() * 5)]; g.strokeStyle = "#7fa58a"; g.lineWidth = 0.11; g.beginPath(); g.moveTo(x, z); g.quadraticCurveTo(x + Math.cos(a) * r, z + Math.sin(a) * r * 2, x + Math.cos(a) * r * 0.5, z + r * 2.7); g.stroke(); g.fillStyle = "#7fa58a"; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(x + q * r * 0.7, z + r * 1.9, r * 0.62, r * 0.24, q * 0.6, 0, 7); g.fill(); }
    g.fillStyle = c; for (let i = 0; i < 5; i++) { const t = a + i * 1.2566; g.beginPath(); g.arc(x + Math.cos(t) * r * 0.62, z + Math.sin(t) * r * 0.62, r * 0.46, 0, 7); g.fill(); } g.fillStyle = c === "#e3b04c" ? "#f8f2e2" : "#e3b04c"; g.beginPath(); g.arc(x, z, r * 0.4, 0, 7); g.fill();
  }
  // Shades away from the sun, softer the farther they reach.
  const sx = -KEY[0] / KEY[1], sz = -KEY[2] / KEY[1]; b.fillStyle = "#000"; const away = (x: number, z: number, r: number, h: number) => { const l = Math.min(7, h), ex = x + sx * l, ez = z + sz * l, a = Math.atan2(ez - z, ex - x), nx = -Math.sin(a), nz = Math.cos(a); b.beginPath(); b.moveTo(x + nx * r, z + nz * r); b.lineTo(ex + nx * r, ez + nz * r); b.lineTo(ex - nx * r, ez - nz * r); b.lineTo(x - nx * r, z - nz * r); b.fill(); for (const [px, pz] of [[x, z], [ex, ez]]) { b.beginPath(); b.arc(px, pz, r, 0, 7); b.fill(); } };
  for (const o of spec.solids) away(o.pos[0], o.pos[2], o.shape.kind === "round" ? o.shape.r * 0.92 : Math.min(o.shape.w, o.shape.d) * 0.55, o.h); const j = spec.jail; for (const x of [-0.5, 0, 0.5]) away(j.pos[0] + x * j.w * 0.8, j.pos[2], j.d * 0.42, 5);
  // The stands of the banners: only their thin poles and the bar, because the cloth goes up and down.
  b.strokeStyle = "#000"; b.lineWidth = 0.2; for (const h of HANGS) for (const e of [-1, 1]) { const x = h.pos[0] + h.sx * e * 1.95, z = h.pos[2] + h.sz * e * 1.95; b.beginPath(); b.moveTo(x, z); b.lineTo(x + sx * 4.4, z + sz * 4.4); b.stroke(); }
  const half = document.createElement("canvas"); half.width = half.height = side / 8; const q = half.getContext("2d")!; q.filter = "blur(1.6px)"; q.drawImage(b.canvas, 0, 0, half.width, half.height); b.setTransform(1, 0, 0, 1, 0, 0); b.imageSmoothingQuality = "high"; b.drawImage(half, 0, 0, side, side);
  const data = new Uint8Array(g.getImageData(0, 0, side, side).data.buffer), light = b.getImageData(0, 0, side, side).data; for (let i = 0; i < data.length; i += 4) data[i + 3] = light[i];
  const t = new DataTexture(data, side, side, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}

const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${WEAVE}
uniform sampler2D uPlan; varying vec3 vW;
void main() {
  vec2 p = vW.xz; vec3 v = normalize(cameraPosition - vW), n = vec3(0., 1., 0.); float px = length(fwidth(p)), far = weaveFar(p * .5); vec2 dx = dFdx(p), dy = dFdy(p);
  // Stitches of a carpet are twice as large.
  vec4 t = weaveAt(p * .5); vec2 q = stitchAt(p * .5, px * .5) * 2.; vec4 plan = texture2DGradEXT(uPlan, q / ${n1(HALF * 2)} + .5, dx / ${n1(HALF * 2)}, dy / ${n1(HALF * 2)}); vec3 dye = plan.rgb * plan.rgb;
  float ex = abs(p.x) - ${n1(CARPET.w)}, ez = abs(p.y) - ${n1(CARPET.d)}, out_ = max(ex, ez), open = 1.;
  if (out_ > 0.) {
    // The fringe at both ends: cords with a knot, on the cloth.
    float row = p.x * 2.2 + .12 * sin(floor(p.x * 2.2) * 7.), f = abs(fract(row) - .5) * 2., k = step(ex, 0.) * step(ez, 1.7 + .2 * sin(floor(row) * 3.)) * (1. - smoothstep(.62, .80, f)); dye = mix(dye, IVORY * (.55 + .45 * abs(sin(ez * 14. + floor(row)))), k); far = max(far, k); open = mix(smoothstep(0., .9, out_) * .45 + .55, 1., k);
    // Quilted: each square is a cushion.
    vec2 c = fract(vec2(p.x + p.y, p.x - p.y) / 3.) - .5; float seam = max(abs(c.x), abs(c.y)); vec2 lean = vec2(c.x + c.y, c.x - c.y) * smoothstep(.15, .5, seam); n = normalize(vec3(lean.x * .55 * (1. - k), 1., lean.y * .55 * (1. - k))); open *= .72 + .28 * (1. - smoothstep(.36, .5, seam) * (1. - k));
  }
  n = normalize(n + vec3((t.g - .5) * .7, 0., (t.b - .5) * .7) * (1. - far)); vec3 c = clothAt(dye, t, far); float gold = step(dye.b * 2.6, dye.r) * step(.35, dye.r);
  vec3 light = (uFillUp + uFront * .5) * open + uKeyColor * plan.a * max(dot(n, uKey), 0.) + spotLight(vW, n) * .8, h = normalize(uKey + v);
  vec3 col = c * light + gold * dye * uKeyColor * plan.a * pow(max(dot(n, h), 0.), 22.) * .5;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createFloor(plan: Texture, weave: Texture): { mesh: Mesh; dispose(): void } {
  const g = new CircleGeometry(90, 48).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "carpet", uniforms: { ...look, uPlan: { value: plan }, uWeave: { value: weave } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
