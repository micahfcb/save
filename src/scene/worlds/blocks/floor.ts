/** The play mat: printed felt with roads, ponds, zebra stripes and paper planes, on a floor of wooden boards. The ring where the hero has to stand is drawn here too. */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, SRGBColorSpace, Vector4, type Texture } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { small } from "../chalk/pen.ts";
import { FLOOR, KEY, RIM } from "./light.ts";
import { GRAIN, NOISE } from "./wood.ts";

const HALF = 25.5, TAU = Math.PI * 2, { sin, cos, PI } = Math;
const INK = { grass: "#6fba8b", grass2: "#62ae80", lawn: "#80c794", road: "#4d5788", edge: "#f6efdc", line: "#fdf8e8", pond: "#559fd6", pond2: "#86c4ea", plaza: "#e3cc9a", plaza2: "#d4b67c", violet: "#8d74cf", pink: "#eeb3cc", teal: "#4fb8ab" };
function roll(seed: number): () => number { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
/** The print. Its alpha says how much light arrives. */
export function printMat(side: number, spec: WorldSpec): DataTexture {
  const sheet = (color: string) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = color; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); g.lineCap = g.lineJoin = "round"; return g; }, r = roll(77), g = sheet(INK.grass);
  const disc = (x: number, z: number, q: number, color: string) => { g.fillStyle = color; g.beginPath(); g.arc(x, z, q, 0, TAU); g.fill(); }, oval = (x: number, z: number, a: number, b: number, t: number, color: string) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, z, a, b, t, 0, TAU); g.fill(); };
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = 12 + r() * 9; oval(cos(a) * q, sin(a) * q, 3.4 + r() * 2.4, 2.2 + r() * 2, r() * 3, i % 2 ? INK.grass2 : INK.lawn); }
  for (const [x, z, a, b, t] of [[-17.5, 6.8, 3, 2, 0.4], [17.4, -1.6, 2.7, 1.9, -0.3], [4.6, 20.6, 3.3, 1.5, 0.1]]) { oval(x, z, a + 0.3, b + 0.3, t, INK.edge); oval(x, z, a, b, t, INK.pond); g.strokeStyle = INK.pond2; g.lineWidth = 0.18; for (const k of [0.72, 0.42]) { g.beginPath(); g.ellipse(x, z, a * k, b * k, t, 0.4, 4.2); g.stroke(); } }
  // Streets: a ring, and four ways out of it.
  const ways = () => { g.beginPath(); g.arc(0, 0.6, 11.6, 0, TAU); for (const a of [0.52, 2.62, 3.72, 5.70]) { g.moveTo(cos(a) * 11.6, 0.6 + sin(a) * 11.6); g.bezierCurveTo(cos(a) * 15, sin(a) * 15, cos(a + 0.12) * 18, sin(a + 0.12) * 18, cos(a + 0.1) * 26, sin(a + 0.1) * 26); } g.stroke(); };
  g.strokeStyle = INK.edge; g.lineWidth = 3.1; ways(); g.strokeStyle = INK.road; g.lineWidth = 2.5; ways(); g.strokeStyle = INK.line; g.lineWidth = 0.16; g.setLineDash([0.9, 0.8]); ways(); g.setLineDash([]);
  for (const a of [PI / 2, PI, 0, -PI / 2]) { g.save(); g.translate(cos(a) * 11.6, 0.6 + sin(a) * 11.6); g.rotate(a); g.fillStyle = INK.road; g.fillRect(-1.2, -1.9, 2.4, 3.8); g.fillStyle = INK.line; for (let k = -2; k <= 2; k++) g.fillRect(-1.1, k * 0.72 - 0.19, 2.2, 0.38); g.restore(); }
  // The market place in the middle: a big wheel of soft colors with a star. It tells which way is which when he turns.
  disc(0, 0.6, 8.2, INK.edge); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? INK.plaza : INK.plaza2; g.beginPath(); g.moveTo(0, 0.6); g.arc(0, 0.6, 7.9, i / 16 * TAU, (i + 1) / 16 * TAU); g.fill(); } g.strokeStyle = INK.teal; g.lineWidth = 0.32; g.beginPath(); g.arc(0, 0.6, 7.1, 0, TAU); g.stroke(); disc(0, 0.6, 3.1, INK.edge); disc(0, 0.6, 2.8, INK.violet);
  g.fillStyle = INK.edge; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - PI / 2, q = i % 2 ? 1 : 2.3; g.lineTo(cos(a) * q, 0.6 + sin(a) * q); } g.fill();
  // Paper planes with their loops, as somebody has drawn them.
  const plane = (x: number, z: number, t: number) => { g.save(); g.translate(x, z); g.rotate(t); g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(1, 0); g.lineTo(-0.8, -0.75); g.lineTo(-0.45, 0); g.lineTo(-0.8, 0.75); g.fill(); g.fillStyle = "#c9d6ee"; g.beginPath(); g.moveTo(1, 0); g.lineTo(-0.45, 0); g.lineTo(-0.62, 0.3); g.fill(); g.restore(); };
  g.strokeStyle = INK.edge; g.lineWidth = 0.14; for (const [x, z, q, a, b] of [[-15.6, -1.6, 1.9, 0.6, 5.4], [14.8, 16, 2, 2.6, 7.6], [15.9, -10.8, 1.6, -1, 4]]) { g.setLineDash([0.5, 0.45]); g.beginPath(); g.arc(x, z, q, a, b); g.stroke(); g.setLineDash([]); plane(x + cos(b) * q, z + sin(b) * q, b + PI / 2); }
  // Trees from above, and flowers.
  for (let i = 0; i < 46; i++) { const a = r() * TAU, q = 14.2 + r() * 9, x = cos(a) * q, z = sin(a) * q; if (r() < 0.4) { disc(x, z, 0.62, "#5fae86"); disc(x - 0.12, z - 0.12, 0.40, "#79c298"); } else for (let k = 0; k < 5; k++) disc(x + cos(k * 1.257) * 0.17, z + sin(k * 1.257) * 0.17, 0.11, i % 3 ? INK.pink : INK.edge); }
  g.strokeStyle = INK.violet; g.lineWidth = 1.7; g.beginPath(); g.arc(0, 0, RIM - 0.7, 0, TAU); g.stroke(); g.strokeStyle = INK.edge; g.lineWidth = 0.2; g.setLineDash([0.62, 0.42]); for (const q of [RIM - 1.3, RIM - 0.15]) { g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); } g.setLineDash([]);
  // Soft short shadows of all that stands here.
  const light = sheet("#fff"), kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1], jail = spec.jail; light.fillStyle = "rgba(0,0,0,.34)";
  for (const s of [...spec.solids, { pos: jail.pos, turn: 0, h: jail.h, shape: { kind: "box" as const, w: jail.w, d: jail.d } }]) for (let k = 0; k <= 7; k++) { const h = s.h * 0.95 * k / 7; light.save(); light.translate(s.pos[0] + kx * h, s.pos[2] + kz * h); light.rotate(s.turn); light.beginPath(); if (s.shape.kind === "round") light.arc(0, 0, s.shape.r * 1.05, 0, TAU); else light.rect(-s.shape.w / 2 - 0.1, -s.shape.d / 2 - 0.1, s.shape.w + 0.2, s.shape.d + 0.2); light.fill(); light.restore(); }
  const soft = sheet("#fff"); soft.setTransform(1, 0, 0, 1, 0, 0); soft.drawImage(small(light.canvas, side / 128), 0, 0, side, side);
  const data = new Uint8Array(g.getImageData(0, 0, side, side).data.buffer), dark = soft.getImageData(0, 0, side, side).data; for (let i = 0; i < dark.length; i += 4) data[i + 3] = dark[i];
  const t = new DataTexture(data, side, side, RGBAFormat); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${NOISE}
${GRAIN}
uniform sampler2D uMat; uniform vec4 uStand; varying vec3 vW;
void main() {
  vec2 p = vW.xz; float r = length(p), far = distance(vW, cameraPosition), px = fwidth(r) * 1.2; vec3 n = vec3(0., 1., 0.), c, own = vec3(0.); float open = 1., gloss = 0.; vec4 m = texture2D(uMat, p / ${(HALF * 2).toFixed(1)} + .5);
  if (r < ${RIM.toFixed(2)}) {
    c = m.rgb; open = m.a;
    // Felt: short threads that lie in all directions, and soft hollows where many knees were.
    float close = 1. - smoothstep(7., 22., far), nap = woodNoise(p * 38.) * .5 + woodNoise(p * vec2(90., 21.)) * .5, big = woodNoise(p * .45); c *= 1. + (nap - .5) * .26 * close + (big - .5) * .10; n = normalize(n + vec3(woodNoise(p * 1.3) - .5, 0., woodNoise(p * 1.3 + 9.) - .5) * .22);
    n = normalize(n + vec3(p.x, 0., p.y) / r * smoothstep(${(RIM - 0.35).toFixed(2)}, ${RIM.toFixed(2)}, r) * .9);
    // Here he has to stand: a ring of gold, and arrows that run to the block. uStand: place, heading of the loose side, 0 to 1 how much it shows.
    vec2 q = p - uStand.xy; float d = length(q), on = uStand.w, ring = 1. - smoothstep(.13, .15 + px, abs(d - 1.05)), t = atan(q.y, q.x) / 6.2832, dash = step(.22, fract(t * 10. + uTime * .16)); vec3 gold = vec3(1., .62, .05);
    c = mix(c, vec3(1., .90, .55), on * .5 * (1. - smoothstep(.95, 1.05, d))); vec2 to = vec2(-sin(uStand.z), cos(uStand.z)); float along = dot(q, to), side = abs(dot(q, vec2(-to.y, to.x))), w = fract((along + side * .8) * 1.3 - uTime * 1.3), mark = max(ring * dash, step(1.2, along) * step(along, 2.1) * step(side, .45) * step(.5, w)) * on; c = mix(c, gold, mark); own = gold * mark * .35;
  } else {
    // Boards, waxed.
    float x = p.x * .72 + p.y * .69, z = p.y * .72 - p.x * .69, row = floor(z / .95), seat = fract(z / .95), shift = woodHash(vec2(row, 3.)) * 7., end = fract((x + shift) / 6.2), id = woodHash(vec2(row, floor((x + shift) / 6.2))), blur = clamp(fwidth(z) * 1.4, 0., 1.);
    c = grainAt(vec2(x * .8, z * .55), id * 9., mix(vec3(.60, .39, .22), vec3(.76, .53, .32), id)); float gap = max(smoothstep(.03, .0, min(seat, 1. - seat)), smoothstep(.008, .0, min(end, 1. - end))); c *= 1. - .55 * gap * (1. - blur); gloss = .5; open = mix(.5, 1., smoothstep(${RIM.toFixed(1)}, ${(RIM + 1.6).toFixed(1)}, r));
  }
  vec3 v = normalize(cameraPosition - vW), light = shadeLight(vW, n), col = c * light * mix(vec3(.50, .56, .74), vec3(1.), open) + skyMirror(reflect(-v, n), .5) * gloss * (.04 + .35 * pow(1. - max(dot(n, v), 0.), 3.)) * open + own;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type Floor = { mesh: Mesh; stand: Vector4; dispose(): void };
export function createFloor(print: Texture): Floor {
  const stand = new Vector4(0, 0, 0, 0), g = new CircleGeometry(FLOOR, 72).rotateX(-PI / 2), m = new ShaderMaterial({ name: "play mat", uniforms: { ...look, uMat: { value: print }, uStand: { value: stand } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT });
  const mesh = new Mesh(g, m); mesh.name = "floor"; mesh.frustumCulled = false; mesh.renderOrder = -3; return { mesh, stand, dispose() { g.dispose(); m.dispose(); } };
}
