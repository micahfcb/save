/**
 * The play table: a violet lacquered board with a fine glitter in it, and on it the clipped-together plastic road.
 * Everything flat is painted once into a picture while the level loads: road, curbs, side roads, start line, the long shades of the evening.
 * Its alpha says how glossy a place is. Only rails and clips stand up, and they are in things.ts.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, RGBAFormat, SRGBColorSpace, ShaderMaterial } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { FORKS, LAP, LOOP, ROAD, onLoop, onRoad } from "../../../sim/bosses/turbo-track.ts";
import { SHADE, look } from "../../kit.ts";
import { KEY } from "./light.ts";
import { DUSK } from "./toy.ts";

const HALF = 25;
type Pen = CanvasRenderingContext2D;
const canvas = (side: number) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); return [c, g] as const; };
export const INK = { board: "#482856", field: "#333666", line: "#7489a1", road: "#14afa8", roadDark: "#0f8f90", side: "#7fd6a2", cream: "#f6e8c8", berry: "#fa573b", gold: "#ffc93c", night: "#231a33" };
function loop(g: Pen, out = 0): void { const r = LOOP.r + out; g.beginPath(); g.roundRect(-LOOP.w - out, LOOP.z0 - out, 2 * (LOOP.w + out), LOOP.z1 - LOOP.z0 + 2 * out, r); }
function side(g: Pen, i: number): void { const p = FORKS[i].road; g.beginPath(); g.moveTo(p[0][0], p[0][1]); g.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]); }
function arrow(g: Pen, x: number, z: number, heading: number, s: number): void { g.save(); g.translate(x, z); g.rotate(heading); g.beginPath(); for (const [u, v] of [[0, -0.75], [0.62, 0.1], [0.24, 0.1], [0.24, 0.7], [-0.24, 0.7], [-0.24, 0.1], [-0.62, 0.1]]) g.lineTo(u * s, v * s); g.closePath(); g.fill(); g.restore(); }

/** The color picture. Then the same strokes once more in gray: how glossy. */
function paint(side_: number, spec: WorldSpec): DataTexture {
  const [c, g] = canvas(side_), [m, k] = canvas(side_), at = { x: 0, z: 0, heading: 0 };
  g.fillStyle = INK.board; g.fillRect(-HALF, -HALF, HALF * 2, HALF * 2); k.fillStyle = "#6a6a6a"; k.fillRect(-HALF, -HALF, HALF * 2, HALF * 2);
  // The board: a lighter field inside of the loop with rings of a target around its middle, and sun rays outside.
  g.save(); loop(g); g.clip(); g.fillStyle = INK.field; g.fillRect(-HALF, -HALF, HALF * 2, HALF * 2); g.restore();
  g.save(); g.beginPath(); g.rect(-HALF, -HALF, HALF * 2, HALF * 2); g.roundRect(-LOOP.w - 2.6, LOOP.z0 - 2.6, 2 * LOOP.w + 5.2, LOOP.z1 - LOOP.z0 + 5.2, LOOP.r + 2.6); g.clip("evenodd"); g.globalAlpha = 0.16; g.fillStyle = INK.line; for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, b = a + Math.PI / 32; g.beginPath(); g.moveTo(0, 0.5); g.lineTo(Math.cos(a) * 60, Math.sin(a) * 60); g.lineTo(Math.cos(b) * 60, Math.sin(b) * 60); g.fill(); } g.restore();
  // The elongated chevrons of a screen-printed speedway poster.
  g.save(); loop(g); g.clip(); g.translate(0,3.4);
  for (const side of [-1,1]) {
    g.save(); g.scale(side,1);
    for (let j=0; j<4; j++) {
      g.fillStyle=[INK.line,INK.berry,INK.gold,INK.cream][j];
      g.globalAlpha=.52;
      const x=5.4+1.4*j;
      g.beginPath(); g.moveTo(x,0);g.lineTo(x+7,-14);g.lineTo(x+8.1,-14);
      g.lineTo(x+.72,0);g.lineTo(x+8.1,14);g.lineTo(x+7,14);g.fill();
    }
    g.restore();
  }
  g.restore();
  // In the middle a large winged star, like the badge on the lid of the box.
  g.save(); g.translate(0, 3.4); g.globalAlpha = 0.8; g.strokeStyle = INK.cream; g.lineWidth = 0.14; for (const r of [3.3, 3.62]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } g.fillStyle = INK.gold; g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 1.18 : 2.75; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill();
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(s > 0 ? 4 : -4 - (4.3 - i * 0.75), -1.25 + i * 0.72, 4.3 - i * 0.75, 0.42, 0.21); g.fill(); } g.restore();
  // Curbs.
  const curb = (path: () => void, wide: number, dash: number) => { g.lineWidth = wide; g.strokeStyle = INK.cream; path(); g.stroke(); g.setLineDash([dash, dash]); g.strokeStyle = INK.berry; path(); g.stroke(); g.setLineDash([]); }, dash = LAP / 2 / Math.round(LAP / 2 / 0.9);
  curb(() => loop(g), ROAD * 2 + 1.1, dash); loop(k); k.lineWidth = ROAD * 2 + 1.1; k.strokeStyle = "#a0a0a0"; k.stroke();
  // The road, darker at its sides, and its dashes.
  for (const [w, color] of [[ROAD * 2 + 0.1, INK.night], [ROAD * 2, INK.roadDark], [ROAD * 2 - 0.34, INK.road]] as const) { loop(g); g.lineWidth = w; g.strokeStyle = color; g.stroke(); } loop(k); k.lineWidth = ROAD * 2; k.strokeStyle = "#ffffff"; k.stroke();
  for (const q of [-0.62, 0.62]) { loop(g, q); g.lineWidth = 0.09; g.strokeStyle = "rgba(9,70,84,.55)"; g.stroke(); }
  g.setLineDash([1.1, LAP / Math.round(LAP / 2.4) - 1.1]); loop(g); g.lineWidth = 0.17; g.strokeStyle = INK.cream; g.stroke(); g.setLineDash([]);
  // The joints of the pieces.
  for (let s = 0; s < LAP; s += LAP / 14) { onLoop(s, at); g.save(); g.translate(at.x, at.z); g.rotate(at.heading); g.fillStyle = "rgba(6,48,62,.65)"; g.fillRect(-ROAD, -0.035, ROAD * 2, 0.07); g.fillStyle = "rgba(190,255,240,.4)"; g.fillRect(-ROAD, 0.035, ROAD * 2, 0.04); g.restore(); }
  // The side roads: another color, so that everybody sees there are two ways.
  for (const i of [0, 1]) {
    for (const [w, color] of [[ROAD * 2 + 0.5, INK.gold], [ROAD * 2 + 0.12, INK.night], [ROAD * 2, INK.side]] as const) { side(g, i); g.lineWidth = w; g.strokeStyle = color; g.stroke(); } side(k, i); k.lineWidth = ROAD * 2; k.strokeStyle = "#f0f0f0"; k.stroke();
    // The loop lies on top where they leave it.
    g.save(); loop(g, ROAD); g.clip(); const f = FORKS[i]; g.restore(); g.fillStyle = "#2f9e78"; if (!i) for (const q of [0.52, 0.72, 0.92]) { onRoad(f, q, at); arrow(g, at.x, at.z, at.heading, 0.8); }
  }
  // Start line and places, on the near straight. He drives from the right to the left there.
  for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? INK.night : INK.cream; g.fillRect(2.4 + i * 0.36, LOOP.z1 - ROAD + j * ROAD / 4, 0.36, ROAD / 4); }
  g.strokeStyle = INK.cream; g.lineWidth = 0.13; for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const x = 5 + i * 2.1 + (s > 0 ? 0.9 : 0), z = LOOP.z1 + s * 0.72; g.beginPath(); g.moveTo(x + 0.7, z - 0.5); g.lineTo(x, z - 0.5); g.lineTo(x, z + 0.5); g.lineTo(x + 0.7, z + 0.5); g.stroke(); }
  // Where he skids into the wall he has left black lines.
  g.strokeStyle = "rgba(20,14,30,.35)"; g.lineWidth = 0.22; for (const s of [-0.62, 0.62]) { g.beginPath(); for (let q = 0.3; q <= 1; q += 0.05) { onRoad(FORKS[0], q, at); g.lineTo(at.x + Math.cos(at.heading) * s, at.z + Math.sin(at.heading) * s); } g.stroke(); }
  shades(g, spec);
  const px = g.getImageData(0, 0, side_, side_).data, gloss = k.getImageData(0, 0, side_, side_).data; for (let i = 3; i < px.length; i += 4) px[i] = gloss[i - 3]; c.width = m.width = 1;
  const t = new DataTexture(new Uint8Array(px.buffer), side_, side_, RGBAFormat); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}
/** Long soft shades away from the sun. */
function shades(g: Pen, spec: WorldSpec): void {
  const side = 512, [c, p] = canvas(side), kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; p.fillStyle = "#fff"; p.fillRect(-HALF, -HALF, HALF * 2, HALF * 2);
  const throwOn = (points: [number, number][], h: number) => { const n = points.length; p.beginPath(); for (let i = 0; i < n; i++) { const a = points[i], b = points[(i + 1) % n]; p.moveTo(...a); p.lineTo(...b); p.lineTo(b[0] + kx * h, b[1] + kz * h); p.lineTo(a[0] + kx * h, a[1] + kz * h); p.closePath(); } p.fill("nonzero"); p.beginPath(); points.forEach(([x, z]) => p.lineTo(x + kx * h, z + kz * h)); p.fill(); p.beginPath(); points.forEach(([x, z]) => p.lineTo(x, z)); p.fill(); };
  const box = (x: number, z: number, turn: number, w: number, d: number): [number, number][] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = (a * w) / 2, v = (b * d) / 2; return [x + u * Math.cos(turn) - v * Math.sin(turn), z + u * Math.sin(turn) + v * Math.cos(turn)]; });
  p.fillStyle = "#6f5590"; for (const s of spec.solids) { const [x, , z] = s.pos; throwOn(s.shape.kind === "box" ? box(x, z, s.turn, s.shape.w, s.shape.d) : Array.from({ length: 14 }, (_, i): [number, number] => [x + Math.cos((i / 14) * 6.283) * (s.shape as { r: number }).r, z + Math.sin((i / 14) * 6.283) * (s.shape as { r: number }).r]), s.h * 0.92); }
  const j = spec.jail; throwOn(box(j.pos[0], j.pos[2], 0, j.w, j.d), j.h * 0.7); for (const f of FORKS) throwOn(box(f.at[0], f.at[1], 0, 1.3, 1.3), 0.5);
  const [s2, q] = canvas(128); q.setTransform(1, 0, 0, 1, 0, 0); q.imageSmoothingQuality = "high"; q.drawImage(c, 0, 0, 128, 128); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.55; g.drawImage(s2, 0, 0, g.canvas.width, g.canvas.width); g.globalAlpha = 0.75; g.drawImage(c, 0, 0, g.canvas.width, g.canvas.width); g.restore();
}
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${DUSK}
uniform sampler2D uMap; varying vec3 vW;
float grit(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec3 view = cameraPosition - vW; float off = length(view); view /= off; vec4 t = texture2D(uMap, vW.xz / ${(HALF * 2).toFixed(1)} + .5); float r = length(vW.xz), out_ = smoothstep(${(HALF - 1.5).toFixed(1)}, ${(HALF - 0.2).toFixed(1)}, max(abs(vW.x), abs(vW.z)));
  vec3 base = mix(t.rgb, vec3(.062, .036, .135), out_); float gloss = mix(t.a, .42, out_), board = 1. - smoothstep(.45, .6, gloss);
  vec3 n = normalize(vec3(sin(vW.x * .7 + vW.z * .3) * .006, 1., cos(vW.z * .8 - vW.x * .2) * .006)), up = shadeLight(vW, n), d = reflect(-view, n); float edge = pow(1. - max(view.y, 0.), 3.5);
  // Glitter in the lacquer: it flashes when the camera moves.
  float fine = length(fwidth(vW.xz)), close = 1. - smoothstep(.010, .045, fine); vec2 fineAt = vW.xz * 30., cell = floor(fineAt); float a = grit(cell), b = grit(cell + 19.); vec3 tilt = normalize(vec3(a - .5, 1.6, b - .5)); float flash = pow(max(dot(reflect(-view, tilt), normalize(uKey + vec3(0., .5, 0.))), 0.), 30.) * close * board; vec2 spotAt = fract(fineAt) - .5 - (vec2(b, a) - .5) * .5; flash *= 1. - smoothstep(.03, .10, dot(spotAt, spotAt));
  vec3 col = base * up + base * flash * 1.5 + flash * vec3(.10, .07, .10);
  col += duskMirror(d, mix(.65, .16, gloss)) * mix(.06, .13, gloss) * (.35 + 3.6 * edge) * mix(1., .75, out_);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createGround(side: number, spec: WorldSpec, even: number): { mesh: Mesh; dispose(): void } {
  const map = paint(side, spec); map.anisotropy = even; const g = new PlaneGeometry(150, 150).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "race table", uniforms: { ...look, uMap: { value: map } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); m.dispose(); map.dispose(); } };
}
