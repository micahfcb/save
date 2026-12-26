/**
 * The floor: soft rubber crumbs, blue-green, with games painted on it that many shoes have walked on. A pale sun lies below the giant swing. Around it grass, bark, paths and raked leaves,
 * and three puddles of last night's rain that show the sky. All of it is painted once while the level loads. Its alpha says what a place is: 0 grass, about half rubber, 1 water.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, RGBAFormat, SRGBColorSpace, ShaderMaterial } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { BAR, HOOKS } from "../../../sim/bosses/swinger-swing.ts";
import { SHADE, look } from "../../kit.ts";
import { dice } from "../painting/plan.ts";
import { KEY } from "./light.ts";
import { PARK } from "./yard.ts";

const HALF = 26;
type Pen = CanvasRenderingContext2D;
const canvas = (side: number) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); return [c, g] as const; };
const INK = { rubber: "#3a7480", deep: "#2c5a6b", sand: "#d9c58f", sun: "#e6c766", cream: "#efe6cf", navy: "#2a5268", grass: "#7c8f45", bark: "#8a6844", path: "#b7a78a", leaf: ["#d8902f", "#e3b044", "#b8662d", "#a9883a", "#c97b2b"] };
/** A soft shape like a big pebble. */
function pebble(g: Pen, x: number, z: number, r: number, wave: number, seed: number): void { g.beginPath(); for (let i = 0; i <= 80; i++) { const a = (i / 80) * Math.PI * 2, q = r + wave * (Math.sin(a * 3 + seed) + 0.5 * Math.sin(a * 5 + seed * 2)); g.lineTo(x + Math.cos(a) * q, z + Math.sin(a) * q); } g.closePath(); }

function paint(side: number, spec: WorldSpec, leaves: number): DataTexture {
  const [c, g] = canvas(side), [m, k] = canvas(side), r = dice(5), full = (p: Pen, color: string) => { p.fillStyle = color; p.fillRect(-HALF, -HALF, HALF * 2, HALF * 2); };
  full(g, INK.grass); full(k, "#000000");
  // Grass in tufts, then a ring path, and bark where the rubber ends.
  for (let i = 0; i < 1500; i++) { const a = r() * 6.283, q = 20 + r() * 16; g.fillStyle = ["rgba(96,118,48,.5)", "rgba(160,160,78,.42)", "rgba(70,96,52,.42)"][i % 3]; g.beginPath(); g.ellipse(Math.cos(a) * q, Math.sin(a) * q, 0.12 + r() * 0.5, 0.1 + r() * 0.22, a, 0, 7); g.fill(); }
  g.lineWidth = 1.7; g.strokeStyle = INK.path; pebble(g, 0, 0, 25.6, 0.25, 2); g.stroke();
  g.fillStyle = INK.bark; pebble(g, 0, 0, 22.9, 0.3, 1); g.fill(); k.fillStyle = "#2c2c2c"; pebble(k, 0, 0, 22.9, 0.3, 1); k.fill(); for (let i = 0; i < 2600; i++) { const a = r() * 6.283, q = 20.4 + r() * 3; g.save(); g.translate(Math.cos(a) * q, Math.sin(a) * q); g.rotate(r() * 3.1); g.fillStyle = ["#6e5034", "#a4805a", "#7d5c3a", "#b8956c"][i % 4]; g.fillRect(-0.16, -0.05, 0.32, 0.1); g.restore(); }
  // The rubber: a pebble with a darker border, and large soft fields in it.
  g.fillStyle = INK.navy; pebble(g, 0, 0, 21.2, 0.34, 1); g.fill(); g.fillStyle = INK.rubber; pebble(g, 0, 0, 20.75, 0.34, 1); g.fill(); k.fillStyle = "#808080"; pebble(k, 0, 0, 21.2, 0.34, 1); k.fill();
  g.save(); pebble(g, 0, 0, 20.75, 0.34, 1); g.clip(); g.fillStyle = INK.deep; for (const [x, z, q, s] of [[-13, -9, 5.4, 2], [14, -9, 5, 4], [-14.6, 10.4, 5, 1], [14.2, 10.8, 5.6, 5], [0, 17.6, 4.6, 3]]) { pebble(g, x, z, q, 0.5, s); g.fill(); }
  // The big sun below the swing: worn, so it never competes with a warning.
  g.translate(0, BAR.z); g.globalAlpha = 0.78; g.fillStyle = "#739078"; g.beginPath(); g.arc(0, 0, 9.1, 0, 7); g.fill(); g.fillStyle = "#b3a870"; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a - 0.12) * 4.5, Math.sin(a - 0.12) * 4.5); g.lineTo(Math.cos(a) * (i % 2 ? 7 : 8.3), Math.sin(a) * (i % 2 ? 7 : 8.3)); g.lineTo(Math.cos(a + 0.12) * 4.5, Math.sin(a + 0.12) * 4.5); g.fill(); } g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill(); g.fillStyle = "#cbb878"; g.beginPath(); g.arc(0, 0, 3.6, 0, 7); g.fill();
  // The face of the sun: sleepy eyes and a smile.
  g.strokeStyle = "#6d7a62"; g.lineWidth = 0.28; g.lineCap = "round"; for (const q of [-1.3, 1.3]) { g.beginPath(); g.arc(q, -0.5, 0.55, 0.25, Math.PI - 0.25); g.stroke(); } g.beginPath(); g.arc(0, 0.3, 1.7, 0.5, Math.PI - 0.5); g.stroke(); g.globalAlpha = 1; g.translate(0, -BAR.z);
  // Hopscotch where the heroes begin, a snail with numbers' boxes, and wavy lines.
  g.save(); g.translate(-0.2, 11.4); g.strokeStyle = INK.cream; g.globalAlpha = 0.72; g.lineWidth = 0.13; const S = 1.25; for (const [x, y] of [[0, 0], [0, 1], [-0.5, 2], [0.5, 2], [0, 3], [-0.5, 4], [0.5, 4]]) { g.strokeRect((x - 0.5) * S, -y * S + 3.4, S, S); g.fillStyle = [INK.sun, "#8fc0c4", "#c9a4c4"][(y + (x > 0 ? 1 : 0)) % 3]; g.globalAlpha = 0.34; g.fillRect((x - 0.5) * S, -y * S + 3.4, S, S); g.globalAlpha = 0.72; } g.beginPath(); g.arc(0, -4 * S + 3.4, S * 0.98, Math.PI, 0); g.stroke(); g.restore();
  g.globalAlpha = 0.6; g.lineWidth = 0.34; for (const [x, z, a] of [[-13.6, -2.4, 1.25], [13.4, 2.6, 1.5]]) for (let i = 0; i < 3; i++) { g.save(); g.translate(x, z); g.rotate(a); g.strokeStyle = [INK.cream, INK.sun, "#c9a4c4"][i]; g.beginPath(); for (let s = -3; s <= 3; s += 0.2) g.lineTo(s, Math.sin(s * 2) * 0.42 + i * 0.62); g.stroke(); g.restore(); }
  g.lineWidth = 0.3; g.strokeStyle = INK.cream; g.globalAlpha = 0.5; g.beginPath(); for (let i = 0; i < 90; i++) { const a = i * 0.21, q = 0.3 + i * 0.027; g.lineTo(-7.6 + Math.cos(a) * q, 15.6 + Math.sin(a) * q); } g.stroke(); g.globalAlpha = 1;
  // Worn places: below each hook, and where feet brake.
  for (const x of HOOKS) { const s = g.createRadialGradient(x, BAR.z, 0.2, x, BAR.z, 2.1); s.addColorStop(0, "rgba(36,62,70,.42)"); s.addColorStop(1, "rgba(36,62,70,0)"); g.fillStyle = s; g.fillRect(x - 2.2, BAR.z - 2.2, 4.4, 4.4); } for (let i = 0; i < 420; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 20; g.fillStyle = i % 2 ? "rgba(214,226,206,.07)" : "rgba(20,52,64,.10)"; g.beginPath(); g.ellipse(Math.cos(a) * q, Math.sin(a) * q, 0.2 + r() * 1.3, 0.15 + r() * 0.6, r() * 3, 0, 7); g.fill(); }
  g.restore();
  // Puddles.
  for (const [x, z, q, s] of [[-9.6, 7.1, 1.35, 1], [11.6, -6.2, 1.5, 4], [5.4, 11.9, 1.05, 2]]) { g.fillStyle = "rgba(24,60,72,.55)"; pebble(g, x, z, q + 0.14, 0.16, s); g.fill(); k.fillStyle = "#ffffff"; pebble(k, x, z, q, 0.16, s); k.fill(); }
  // Leaves: thick at the edge, few in the middle, and heaps before everything that stops the wind.
  const drop = (x: number, z: number, s: number, i: number) => { g.save(); g.translate(x, z); g.rotate(r() * 6.3); g.fillStyle = INK.leaf[i % 5]; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(-s * 0.1, -s * 0.72, s, 0); g.quadraticCurveTo(-s * 0.1, s * 0.72, -s, 0); g.fill(); g.strokeStyle = "rgba(90,48,20,.5)"; g.lineWidth = s * 0.12; g.beginPath(); g.moveTo(-s * 1.35, 0); g.lineTo(s * 0.7, 0); g.stroke(); g.restore(); };
  for (let i = 0; i < 1500 * leaves; i++) { const a = r() * 6.283, q = 26 - 15 * r() ** 2.6; drop(Math.cos(a) * q, Math.sin(a) * q, 0.12 + r() * 0.12, i); } for (let i = 0; i < 60; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 15; drop(Math.cos(a) * q, Math.sin(a) * q, 0.14 + r() * 0.08, i); }
  for (const s of spec.solids) { const w = s.shape.kind === "round" ? s.shape.r : s.shape.d / 2 + 0.3; for (let i = 0; i < 26 * leaves; i++) { const a = Math.PI * 0.6 + r() * 1.7, q = w + r() * 0.8; drop(s.pos[0] + Math.cos(a) * q, s.pos[2] + Math.sin(a) * q, 0.12 + r() * 0.1, i); } }
  shades(g, spec);
  const px = g.getImageData(0, 0, side, side).data, kind = k.getImageData(0, 0, side, side).data; for (let i = 3; i < px.length; i += 4) px[i] = kind[i - 3]; c.width = m.width = 1;
  const t = new DataTexture(new Uint8Array(px.buffer), side, side, RGBAFormat); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}
/** Long blue shades away from the sun. The bar throws one through the whole place. */
function shades(g: Pen, spec: WorldSpec): void {
  const side = 768, [c, p] = canvas(side), kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; p.fillStyle = "#fff"; p.fillRect(-HALF, -HALF, HALF * 2, HALF * 2); p.fillStyle = p.strokeStyle = "#5b7391"; p.lineCap = "round";
  const throwOn = (points: [number, number][], h: number) => { const n = points.length; p.beginPath(); for (let i = 0; i < n; i++) { const a = points[i], b = points[(i + 1) % n]; p.moveTo(...a); p.lineTo(...b); p.lineTo(b[0] + kx * h, b[1] + kz * h); p.lineTo(a[0] + kx * h, a[1] + kz * h); p.closePath(); } p.fill("nonzero"); p.beginPath(); points.forEach(([x, z]) => p.lineTo(x + kx * h, z + kz * h)); p.fill(); p.beginPath(); points.forEach(([x, z]) => p.lineTo(x, z)); p.fill(); };
  const box = (x: number, z: number, turn: number, w: number, d: number): [number, number][] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = (a * w) / 2, v = (b * d) / 2; return [x + u * Math.cos(turn) - v * Math.sin(turn), z + u * Math.sin(turn) + v * Math.cos(turn)]; });
  const round = (x: number, z: number, r: number, n = 14): [number, number][] => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.283) * r, z + Math.sin((i / n) * 6.283) * r]), pole = (a: readonly [number, number, number], b: readonly [number, number, number], w: number) => { p.lineWidth = w; p.beginPath(); p.moveTo(a[0] + kx * a[1], a[2] + kz * a[1]); p.lineTo(b[0] + kx * b[1], b[2] + kz * b[1]); p.stroke(); };
  for (const s of spec.solids) {
    const [x, , z] = s.pos; if (s.look === "leg") { pole([x, 0, z], [x, BAR.high, BAR.z], 0.55); continue; } if (s.look === "dome") { for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; pole([x + Math.cos(a) * 2.3, 0, z + Math.sin(a) * 2.3], [x + Math.cos(a + 0.4) * 1.6, 2.2, z + Math.sin(a + 0.4) * 1.6], 0.17); pole([x + Math.cos(a) * 2.2, 1.2, z + Math.sin(a) * 2.2], [x + Math.cos(a + 0.8) * 2.2, 1.2, z + Math.sin(a + 0.8) * 2.2], 0.17); } continue; }
    if (s.look === "tree") { pole([x, 0, z], [x, 4, z], 0.9); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = i ? 1.7 : 0; p.beginPath(); p.arc(x + Math.cos(a) * q + kx * 5.6, z + Math.sin(a) * q + kz * 5.6, 1.6, 0, 7); p.fill(); } continue; }
    if (s.look === "spinner") { throwOn(round(x, z, 2), 0.35); continue; } if (s.look === "duck" || s.look === "snail") { pole([x, 0, z], [x, 0.8, z], 0.55); pole([x - 0.6, 1.15, z], [x + 0.7, 1.4, z], 0.8); continue; }
    throwOn(s.shape.kind === "box" ? box(x, z, s.turn, s.shape.w, s.shape.d) : round(x, z, s.shape.r), s.h * (s.look === "seesaw" ? 0.6 : 0.9));
  }
  pole([-BAR.half, BAR.high, BAR.z], [BAR.half, BAR.high, BAR.z], 0.62); const j = spec.jail; throwOn(box(j.pos[0], j.pos[2], 0, j.w, j.d), j.h * 0.7);
  // The crowns of the park trees reach in from the right.
  const r = dice(4); for (let i = 0; i < 26; i++) { const a = -0.9 + (i / 26) * 2.3; p.beginPath(); p.arc(Math.cos(a) * (25.4 + r() * 1.5), Math.sin(a) * (25.4 + r() * 1.5), 1.2 + r() * 1.5, 0, 7); p.fill(); }
  const [s2, q] = canvas(192); q.setTransform(1, 0, 0, 1, 0, 0); q.imageSmoothingQuality = "high"; q.drawImage(c, 0, 0, 192, 192); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.45; g.drawImage(s2, 0, 0, g.canvas.width, g.canvas.width); g.globalAlpha = 0.72; g.drawImage(c, 0, 0, g.canvas.width, g.canvas.width); g.restore();
}
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${PARK}
uniform sampler2D uMap; varying vec3 vW;
float grit(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(grit(i), grit(i + vec2(1., 0.)), f.x), mix(grit(i + vec2(0., 1.)), grit(i + 1.), f.x), f.y); }
void main() {
  vec3 view = cameraPosition - vW; float off = length(view); view /= off; vec2 p = vW.xz; vec4 t = texture2D(uMap, p / ${(HALF * 2).toFixed(1)} + .5); float out_ = smoothstep(${(HALF - 1.6).toFixed(1)}, ${(HALF - 0.2).toFixed(1)}, max(abs(p.x), abs(p.y))), fine = length(fwidth(p));
  vec3 lawn = mix(vec3(.165, .215, .052), vec3(.30, .27, .075), soft(p * .35) * .8 + soft(p * 2.1) * .3), base = mix(t.rgb, lawn, out_); float kind = mix(t.a, 0., out_), rubber = smoothstep(.36, .46, kind) * (1. - smoothstep(.55, .75, kind)), wet = smoothstep(.72, .9, kind);
  // Crumbs: each has its own tone, and now and then one is cream or navy.
  float close = 1. - smoothstep(.012, .05, fine); vec2 cell = floor(p * 21. + soft(p * 9.) * 1.6); float a = grit(cell), b = grit(cell + 31.); base *= 1. + (a - .5) * .62 * rubber * close; base *= mix(1., .86 + .28 * soft(p * .8) , rubber); base = mix(base, a > .5 ? vec3(.62, .58, .46) : vec3(.04, .10, .15), step(.955, b) * rubber * close * .75);
  // Blades of grass.
  float blade = soft(p * vec2(26., 9.) + soft(p * 3.) * 4.), lawnOn = (1. - smoothstep(.02, .10, kind)); base *= mix(1., .66 + .68 * blade, lawnOn * (1. - smoothstep(.03, .12, fine)));
  vec3 n = normalize(vec3((a - .5) * .5 * rubber * close, 1., (b - .5) * .5 * rubber * close)); if (wet > 0.) { vec2 q = p * 5.; n = normalize(mix(n, vec3(.02 * sin(q.x + uTime * 1.3) + .015 * sin(q.y * 1.7 - uTime * 1.9), 1., .02 * cos(q.y * 1.2 + uTime * 1.6)), wet)); }
  vec3 up = shadeLight(vW, n), d = reflect(-view, n); float edge = pow(1. - max(view.y, 0.), 4.);
  vec3 col = base * up + parkMirror(d, .95) * (.012 + .10 * edge) * (1. - wet); col = mix(col, base * up * .30 + parkMirror(d, .06) * (.16 + .75 * edge), wet);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createGround(side: number, spec: WorldSpec, even: number, leaves: number): { mesh: Mesh; dispose(): void } {
  const map = paint(side, spec, leaves); map.anisotropy = even; const g = new PlaneGeometry(170, 170).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "playground floor", uniforms: { ...look, uMap: { value: map } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); m.dispose(); map.dispose(); } };
}
