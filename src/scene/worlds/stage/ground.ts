/**
 * The boards of the stage: dark petrol lacquer, worn a little where everybody walks. On them lie the records on which the speakers turn, Larry's star, white tape and the long rug with its tassels.
 * All of it is painted once into a picture while the level loads. Its alpha says how glossy a place is. The pools of the lamps drift over it in the shader.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, RGBAFormat, SRGBColorSpace, ShaderMaterial } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { LARRY, RECORDS } from "../../../sim/bosses/rocker-chain.ts";
import { SHADE, look } from "../../kit.ts";
import { dice } from "../painting/plan.ts";
import { AMBER, IVORY, KEY } from "./light.ts";
import { HALL } from "./stuff.ts";

const HALF = 25, TAU = Math.PI * 2;
type Pen = CanvasRenderingContext2D;
const canvas = (side: number) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); return [c, g] as const; };
const star = (g: Pen, x: number, z: number, r: number, turn = 0, inner = 0.44) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2 + turn, q = i % 2 ? r * inner : r; g.lineTo(x + Math.cos(a) * q, z + Math.sin(a) * q); } g.closePath(); };
const disc = (g: Pen, x: number, z: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, z, r, 0, TAU); g.fill(); };

/** A record in the floor, with a white edge and four marks for the four quarters. */
export const RECORD = 2.05;
function record(g: Pen, k: Pen, x: number, z: number, label: string): void {
  disc(g, x, z, RECORD + 0.16, IVORY); disc(g, x, z, RECORD, "#15131f"); g.lineWidth = 0.035; for (let r = 0.9; r < RECORD - 0.1; r += 0.13) { g.strokeStyle = Math.round(r / 0.13) % 5 ? "rgba(122,118,150,.34)" : "rgba(6,5,12,.9)"; g.beginPath(); g.arc(x, z, r, 0, TAU); g.stroke(); }
  // The light that lies on vinyl as two bright wedges.
  for (const a of [0.7, 0.7 + Math.PI]) { g.fillStyle = "rgba(190,200,235,.17)"; g.beginPath(); g.moveTo(x, z); g.arc(x, z, RECORD - 0.06, a, a + 0.5); g.fill(); }
  disc(g, x, z, 0.8, label); disc(g, x, z, 0.12, IVORY); k.fillStyle = "#ffffff"; k.beginPath(); k.arc(x, z, RECORD, 0, TAU); k.fill();
  g.fillStyle = IVORY; for (let i = 0; i < 4; i++) { g.save(); g.translate(x, z); g.rotate((i * Math.PI) / 2); g.beginPath(); g.moveTo(0, -RECORD - 0.62); g.lineTo(0.3, -RECORD - 0.24); g.lineTo(-0.3, -RECORD - 0.24); g.fill(); g.restore(); }
}
function paint(side: number, spec: WorldSpec): DataTexture {
  const [c, g] = canvas(side), [m, k] = canvas(side), d = dice(5); k.fillStyle = "#808080"; k.fillRect(-HALF, -HALF, 50, 50); g.fillStyle = "#12505c"; g.fillRect(-HALF, -HALF, 50, 50);
  // Boards along the stage, each one a little different, with nails.
  const wide = 1.02; for (let i = 0; i < 50; i++) { let x = -HALF - d() * 5; const z = -HALF + i * wide; while (x < HALF) { const l = 5 + d() * 5, v = d(); g.fillStyle = `hsl(${187 + v * 8}, ${64 - v * 8}%, ${18.5 + v * 6}%)`; g.fillRect(x, z, l, wide); g.fillStyle = "rgba(255,255,255,.035)"; for (let q = 0; q < 5; q++) g.fillRect(x + d() * l * 0.5, z + d() * wide, l * (0.2 + d() * 0.4), 0.03); g.fillStyle = "rgba(4,18,24,.6)"; g.fillRect(x - 0.025, z, 0.05, wide); for (const s of [0.2, 0.8]) disc(g, x + 0.14, z + wide * s, 0.035, "rgba(180,220,225,.45)"); x += l; } g.fillStyle = "rgba(4,18,24,.55)"; g.fillRect(-HALF, z - 0.025, 50, 0.05); }
  // The rug under Larry: raspberry, with a gold band, zigzags and tassels.
  const [lx, , lz] = LARRY; g.save(); g.translate(lx, lz); const w = 5.4, h = 2.9; g.fillStyle = "rgba(2,14,18,.4)"; g.fillRect(-w - 0.05, -h + 0.08, 2 * w + 0.24, 2 * h + 0.1); for (const [q, color] of [[0, "#5b2a78"], [0.22, AMBER], [0.36, "#5b2a78"], [0.95, "#2b8f94"], [1.05, "#3d1c58"]] as const) { g.fillStyle = color; g.fillRect(-w + q, -h + q, 2 * (w - q), 2 * (h - q)); }
  g.strokeStyle = IVORY; g.lineWidth = 0.1; for (const s of [-1, 1]) { g.beginPath(); for (let i = 0; i <= 36; i++) g.lineTo(-w + 0.45 + (i / 36) * (2 * w - 0.9), s * (h - 0.66) + (i % 2 ? 0.17 : -0.17)); g.stroke(); g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(s * (w - 0.66) + (i % 2 ? 0.17 : -0.17), -h + 0.55 + (i / 16) * (2 * h - 1.1)); g.stroke(); }
  g.lineWidth = 0.07; g.strokeStyle = AMBER; for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const z = -h + 0.1 + (i / 25) * (2 * h - 0.2); g.beginPath(); g.moveTo(s * w, z); g.lineTo(s * (w + 0.42), z + (d() - 0.5) * 0.16); g.stroke(); } g.restore(); k.fillStyle = "#101010"; k.fillRect(lx - w, lz - h, 2 * w, 2 * h);
  star(g, lx, lz, 1.75); g.fillStyle = "#3d1c58"; g.fill(); star(g, lx, lz, 1.5); g.fillStyle = AMBER; g.fill(); star(g, lx, lz, 1.02); g.fillStyle = "#fff0c4"; g.fill();
  RECORDS.forEach(([x, z], i) => record(g, k, x, z, ["#ffc24a", "#5fe3e0", "#5fe3e0", "#ff8fc4"][i]));
  // White tape: small stars and crosses where people stand, and a line around the whole.
  g.strokeStyle = "rgba(251,241,218,.5)"; g.lineWidth = 0.14; g.setLineDash([1.1, 0.5]); g.beginPath(); g.arc(0, 0, 21.2, 0, TAU); g.stroke(); g.setLineDash([]); for (const [x, z] of [[-4.4, -10], [4.4, -10], [10.6, 1], [-11.4, 1.4], [5.6, 14.6], [-5, 17.4], [12.6, 12.6]]) { g.save(); g.translate(x, z); g.rotate(d()); g.fillStyle = "rgba(251,241,218,.62)"; for (const q of [0, Math.PI / 2]) { g.rotate(q); g.fillRect(-0.42, -0.07, 0.84, 0.14); } g.restore(); }
  g.fillStyle = "rgba(95,227,224,.35)"; for (let i = 0; i < 22; i++) { const a = d() * TAU, r = 11.5 + d() * 9; star(g, Math.cos(a) * r, Math.sin(a) * r, 0.16 + d() * 0.16, d() * 6); g.fill(); }
  shades(g, spec);
  const px = g.getImageData(0, 0, side, side).data, gloss = k.getImageData(0, 0, side, side).data; for (let i = 3; i < px.length; i += 4) px[i] = gloss[i - 3]; c.width = m.width = 1;
  const t = new DataTexture(new Uint8Array(px.buffer), side, side, RGBAFormat); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}
/** Soft shades away from the follow spot. */
function shades(g: Pen, spec: WorldSpec): void {
  const side = 512, [c, p] = canvas(side), kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; p.fillStyle = "#fff"; p.fillRect(-HALF, -HALF, 50, 50); p.fillStyle = "#3d5f78";
  const throwOn = (points: [number, number][], h: number) => { const n = points.length; p.beginPath(); for (let i = 0; i < n; i++) { const a = points[i], b = points[(i + 1) % n]; p.moveTo(...a); p.lineTo(...b); p.lineTo(b[0] + kx * h, b[1] + kz * h); p.lineTo(a[0] + kx * h, a[1] + kz * h); p.closePath(); } p.fill("nonzero"); for (const q of [h, 0]) { p.beginPath(); points.forEach(([x, z]) => p.lineTo(x + kx * q, z + kz * q)); p.fill(); } };
  const box = (x: number, z: number, turn: number, w: number, d: number): [number, number][] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = (a * w) / 2, v = (b * d) / 2; return [x + u * Math.cos(turn) - v * Math.sin(turn), z + u * Math.sin(turn) + v * Math.cos(turn)]; });
  for (const s of spec.solids) { const [x, , z] = s.pos, r = s.shape.kind === "round" ? s.shape.r * (s.look === "neck" ? 0.6 : 1) : 0; throwOn(s.shape.kind === "box" ? box(x, z, s.turn, s.shape.w, s.shape.d) : Array.from({ length: 14 }, (_, i): [number, number] => [x + Math.cos((i / 14) * TAU) * r, z + Math.sin((i / 14) * TAU) * r]), s.h * 0.9); }
  const j = spec.jail; throwOn(box(j.pos[0], j.pos[2], 0, j.w, j.d), j.h * 0.7);
  const [s2, q] = canvas(128); q.setTransform(1, 0, 0, 1, 0, 0); q.imageSmoothingQuality = "high"; q.drawImage(c, 0, 0, 128, 128); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.75; g.drawImage(s2, 0, 0, g.canvas.width, g.canvas.width); g.globalAlpha = 0.5; g.drawImage(c, 0, 0, g.canvas.width, g.canvas.width); g.restore();
}
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${HALL}
uniform sampler2D uMap; varying vec3 vW;
/** One pool of light on the boards: a soft disc that drifts. */
float pool(vec2 p, float q, float r) { vec2 at = vec2(sin(uTime * .13 + q * 2.1) * 11. + cos(q * 5.) * 4., cos(uTime * .11 + q * 1.3) * 9. + 2.); float d = length(p - at); return (1. - smoothstep(r * .72, r, d)) * (.72 + .28 * smoothstep(0., r, d)); }
void main() {
  vec3 view = cameraPosition - vW; float off = length(view); view /= off; vec4 t = texture2D(uMap, vW.xz / 50. + .5); float out_ = smoothstep(23.4, 24.8, max(abs(vW.x), abs(vW.z)));
  vec3 base = mix(t.rgb, vec3(.010, .040, .052), out_); float gloss = mix(t.a, .4, out_);
  vec3 n = normalize(vec3(sin(vW.x * .9 + vW.z * .4) * .010, 1., cos(vW.z * 6.16) * .012)), up = shadeLight(vW, n), d = reflect(-view, n); float edge = pow(1. - max(view.y, 0.), 3.2);
  vec3 lamps = vec3(.95, .62, .22) * pool(vW.xz, 0., 4.6) + vec3(.18, .75, .78) * pool(vW.xz, 1., 5.2) + vec3(.62, .58, .74) * pool(vW.xz, 2., 4.2) + vec3(.18, .75, .78) * pool(vW.xz, 3., 3.8);
  vec3 col = base * (up + lamps * 1.15 * (1. - out_)) + lamps * .018;
  col += hallMirror(d, mix(.75, .14, gloss)) * mix(.03, .16, gloss) * (.35 + 3.2 * edge) * mix(1., .6, out_);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createGround(side: number, spec: WorldSpec, even: number): { mesh: Mesh; dispose(): void } {
  const map = paint(side, spec); map.anisotropy = even; const g = new PlaneGeometry(150, 150).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "stage boards", uniforms: { ...look, uMap: { value: map } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); m.dispose(); map.dispose(); } };
}
