/**
 * The water. One flat face draws all of it: the printed liner bend below the waves, nets of light run over them, the sky lies on top, and the sun glitters.
 * Two pictures, both painted while the level loads: the vinyl liner, and a small one that repeats, with the net of light (r, a) and the slope of the waves (g, b). A weak tablet reads each of them once.
 * Outside of the pool the same face is the lawn.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, RGBAFormat, RepeatWrapping, SRGBColorSpace, ShaderMaterial, Vector4 } from "three";
import type { V3, WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { dice } from "../painting/plan.ts";
import { DAY, KEY } from "./light.ts";

const HALF = 25;
/** Where the water ends. */
export const SHORE = 22.6;
type Pen = CanvasRenderingContext2D;
const canvas = (side: number) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); return [c, g] as const; };

function fish(g: Pen, x: number, z: number, turn: number, s: number, color: string, stripe: string): void {
  g.save(); g.translate(x, z); g.rotate(turn); g.scale(s, s); g.fillStyle = color; g.beginPath(); g.ellipse(0, 0, 1.25, 0.72, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-1, 0); g.lineTo(-1.95, -0.75); g.quadraticCurveTo(-1.6, 0, -1.95, 0.75); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-0.3, -0.62); g.quadraticCurveTo(0.1, -1.25, 0.55, -0.55); g.fill();
  g.strokeStyle = stripe; g.lineWidth = 0.17; for (const q of [-0.45, -0.05]) { g.beginPath(); g.arc(q - 0.9, 0, 1, -0.62, 0.62); g.stroke(); } g.fillStyle = "#ffffff"; g.beginPath(); g.arc(0.72, -0.16, 0.2, 0, 7); g.fill(); g.fillStyle = "#17346b"; g.beginPath(); g.arc(0.77, -0.16, 0.1, 0, 7); g.fill(); g.restore();
}
function star(g: Pen, x: number, z: number, r: number, turn: number, points = 5, deep = 0.5): void { g.beginPath(); for (let i = 0; i < points * 2; i++) { const a = turn + (i / points) * Math.PI, q = i % 2 ? r * deep : r; g.lineTo(x + Math.sin(a) * q, z - Math.cos(a) * q); } g.closePath(); }
/** Panels, the captain’s crest, fish, and the shades of the toys. */
function paint(side: number, spec: WorldSpec): DataTexture {
  const [c, g] = canvas(side), rnd = dice(41), turn = 2 * Math.PI;
  g.fillStyle = "#60dae7";
  g.fillRect(-HALF, -HALF, HALF * 2, HALF * 2);
  // The liner is assembled in wedges. Print the border and little air bubbles first.
  g.save();
  g.translate(0, -1.2);
  for (let i = 0; i < 24; i++) {
    const a = turn * i / 24, b = turn * (i+1) / 24;
    g.beginPath(); g.moveTo(0,0); g.arc(0,0,26,a,b); g.closePath();
    g.fillStyle = i%2 ? "#62d6e9" : "#50c8e5"; g.fill();
    g.lineWidth = .105; g.strokeStyle = "#248dc5"; g.stroke();
    for (let j = 0; j < 5; j++) {
      const q = a + (b-a)*rnd(), d = 7 + 10.4*rnd(), r = .12 + .24*rnd();
      const x = d*Math.cos(q), y = d*Math.sin(q);
      g.beginPath(); g.arc(x,y,r,0,turn);
      g.lineWidth = .07; g.strokeStyle = "#9ff5fa"; g.stroke();
      g.beginPath(); g.arc(x,y,r*.54,3.5,4.6); g.stroke();
    }
    g.beginPath(); g.arc(0,0,20.5,a,b);
    g.lineWidth = 3.4; g.strokeStyle = i%2 ? "#2472bf" : "#e6fbfa"; g.stroke();
  }
  for (const radius of [6.4,17.7,18.15]) {
    g.beginPath();
    for (let i = 0; i <= 320; i++) {
      const a = turn * i / 320, r = radius + .21 * Math.cos((radius < 8 ? 20 : 36)*a);
      g.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    g.lineWidth = .15; g.strokeStyle = "#d6ffff"; g.stroke();
  }
  // Screen-printed anchor repeats the Captain's chest badge beneath the fountain.
  g.beginPath(); g.arc(0,0,5.75,0,turn); g.fillStyle = "#a6ecf5"; g.fill();
  g.lineWidth = .3; g.strokeStyle = "#187acd"; g.stroke();
  g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = .66; g.strokeStyle = "#236ab0";
  g.beginPath(); g.arc(0,-3.32,.68,0,turn); g.stroke();
  g.beginPath(); g.moveTo(0,-2.64); g.lineTo(0,3.71);
  g.moveTo(-1.75,-1.72); g.lineTo(1.75,-1.72);
  g.moveTo(-3.45,.98); g.quadraticCurveTo(0,6.45,3.45,.98);
  for (const s of [-1,1]) {
    g.moveTo(2.15*s,1.32); g.lineTo(3.48*s,.88); g.lineTo(3.67*s,2.31);
  }
  g.stroke(); g.restore();
  for (const [x, z, a, s, k] of [[-9.6, 7.4, 0.5, 1.15, 0], [8.4, 8.2, 2.7, 1.2, 1], [-11, -4.6, -0.5, 1.2, 2], [10.6, -5.6, 3.4, 1.1, 0], [-3.4, 11.4, 0.1, 0.95, 1], [15.8, 3.4, 1.9, 1, 2], [-16.4, 5.6, -1, 1, 1], [5.6, -10.8, 2.6, 0.95, 2]] as const) fish(g, x, z, a, s, ["#ff9a4d", "#ff7fa8", "#ffd04a"][k], ["#ffffff", "#ffe6a8", "#ff8d5c"][k]);
  g.fillStyle = "#ff7fa8"; for (const [x, z, r, a] of [[-6.4, -9.6, 0.95, 0.3], [12.6, 5.4, 0.8, 1], [1.8, 13.8, 0.9, 0.6], [-14.6, -1.6, 0.75, 0.2]]) { star(g, x, z, r, a); g.lineJoin = "round"; g.lineWidth = 0.35; g.strokeStyle = "#ff7fa8"; g.stroke(); g.fill(); }
  shades(g, spec);
  const px = g.getImageData(0, 0, side, side).data, t = new DataTexture(new Uint8Array(px.buffer), side, side, RGBAFormat); c.width = 1; t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}
function shades(g: Pen, spec: WorldSpec): void {
  const kx = (-KEY[0] / KEY[1]) * 0.9, kz = (-KEY[2] / KEY[1]) * 0.9, [s, p] = canvas(256); p.fillStyle = "#fff"; p.fillRect(-HALF, -HALF, HALF * 2, HALF * 2); p.fillStyle = "#4d9fb4";
  const box = (x: number, z: number, turn: number, w: number, d: number): [number, number][] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = (a * w) / 2, v = (b * d) / 2; return [x + u * Math.cos(turn) - v * Math.sin(turn), z + u * Math.sin(turn) + v * Math.cos(turn)]; });
  const fall = (points: [number, number][], h: number) => { const n = points.length; p.beginPath(); for (let i = 0; i < n; i++) { const a = points[i], b = points[(i + 1) % n]; p.moveTo(...a); p.lineTo(...b); p.lineTo(b[0] + kx * h, b[1] + kz * h); p.lineTo(a[0] + kx * h, a[1] + kz * h); p.closePath(); } p.fill("nonzero"); p.beginPath(); points.forEach(([x, z]) => p.lineTo(x + kx * h, z + kz * h)); p.fill(); p.beginPath(); points.forEach(([x, z]) => p.lineTo(x, z)); p.fill(); };
  for (const o of spec.solids) { const [x, , z] = o.pos, shape = o.shape; fall(shape.kind === "box" ? box(x, z, o.turn, shape.w, shape.d) : Array.from({ length: 14 }, (_, i): [number, number] => [x + Math.cos((i / 14) * 6.283) * shape.r * 0.9, z + Math.sin((i / 14) * 6.283) * shape.r * 0.9]), Math.min(o.h, 3) * 0.6); }
  const j = spec.jail; fall(box(j.pos[0], j.pos[2], 0, j.w, j.d), j.h * 0.55); const [t, q] = canvas(64); q.setTransform(1, 0, 0, 1, 0, 0); q.imageSmoothingQuality = "high"; q.drawImage(s, 0, 0, 64, 64);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.85; g.imageSmoothingQuality = "high"; g.drawImage(s, 0, 0, g.canvas.width, g.canvas.width); g.globalAlpha = 0.4; g.drawImage(t, 0, 0, g.canvas.width, g.canvas.width); g.restore();
}
/** Two nets of light and the slopes of the waves. It repeats without a seam. */
function waves(): DataTexture {
  const n = 256, px = new Uint8Array(n * n * 4), nets = [5, 7].map((cells, s) => { const r = dice(7 + s * 5), at = Array.from({ length: cells * cells }, () => [r(), r()]); return { cells, at }; });
  const net = ({ cells, at }: (typeof nets)[0], x: number, y: number) => { const u = x * cells, v = y * cells, i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const c = at[((j + q + cells) % cells) * cells + ((i + p + cells) % cells)], d = Math.hypot(i + p + c[0] - u, j + q + c[1] - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const w = Math.max(0, 1 - (b - a) * 2.6); return w * w * (0.55 + 0.45 * w); };
  const T = Math.PI * 2, rows = [[1, 2, 0.3], [-2, 1, 1.4], [3, 1, 2.2], [1, -3, 4], [-3, -4, 0.7], [5, 2, 3.1], [-2, 6, 5.2], [6, -5, 1.1], [4, 7, 2.7]];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n; let gx = 0, gz = 0; for (const [a, b, o] of rows) { const l = Math.hypot(a, b), w = Math.cos(T * (a * u + b * v) + o + 0.8 * Math.sin(T * (b * u - a * v))); gx += (a / l) * w; gz += (b / l) * w; } const i = (y * n + x) * 4; px[i] = 255 * net(nets[0], u, v); px[i + 1] = 127.5 + gx * 34; px[i + 2] = 127.5 + gz * 34; px[i + 3] = 255 * net(nets[1], u, v); }
  const t = new DataTexture(px, n, n, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 2; t.needsUpdate = true; return t;
}
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${DAY}
uniform sampler2D uMap, uWaves; uniform vec4 uJump[4]; varying vec3 vW;
void main() {
  vec3 view = cameraPosition - vW; float off = length(view); view /= off; vec2 p = vW.xz; float r = length(p), t = uTime;
  vec2 warp = .22 * vec2(sin(p.y * .9 + t * .8), cos(p.x * .8 - t * .7));
  vec4 a = texture2D(uWaves, (p + warp) * .105 + t * vec2(.012, .008)); vec2 slope = (a.yz - .5) * 2.;
  #ifdef RICH
  vec4 b = texture2D(uWaves, (p.yx - warp) * .19 + slope * .03 - t * vec2(.019, -.013)); slope = slope * .75 + (b.yz - .5) * 1.5;
  #endif
  // Rings run out from where somebody has splashed: x, z, seconds since then, strength.
  for (int i = 0; i < 4; i++) { vec4 j = uJump[i]; if (j.w <= 0.) continue; vec2 d = p - j.xy; float l = length(d), front = j.z * 5.5, k = exp(-pow((l - front) * .9, 2.)) * j.w * exp(-j.z * 1.1); slope += d / max(l, .1) * cos((l - front) * 5.) * k * 1.6; }
  float calm = 1. / (1. + off * .018); vec3 n = normalize(vec3(-slope.x * .34 * calm, 1., -slope.y * .34 * calm));
  // Down to the ground, and it bends there.
  float down = max(view.y, .22); vec2 q = p - view.xz / down * .42 + slope * .30; vec3 liner = texture2D(uMap, q / ${(HALF * 2).toFixed(1)} + .5).rgb;
  float net = a.x;
  #ifdef RICH
  vec4 c = texture2D(uWaves, (q + warp * 1.4) * .15 + t * vec2(-.021, .017)); net = min(a.x * 1.25, 1.) * .35 + 1.7 * min(c.x + .12, a.w + .12) ;
  #else
  net = a.x * .75 + a.w * .4;
  #endif
  float deep = .75 / down; vec3 through = exp(-vec3(.62, .085, .05) * deep), sun = uKeyColor * uKey.y;
  vec3 col = liner * through * (sun * (.66 + .44 * net) + uFillUp * .55) + vec3(.0, .10, .12) * (1. - through.r) * (sun + uFillUp);
  float bend = 1. - max(dot(n, view), 0.), glass = .025 + .72 * bend * bend * bend * bend * bend * 1.3; vec3 d = reflect(-view, n); d.y = abs(d.y); col = mix(col, dayMirror(d, .05), clamp(glass, 0., .82));
  // Glitter: only the steepest of the small waves throw the sun at the eye.
  vec3 tilt = normalize(vec3(-slope.x * .9, 1., -slope.y * .9)); float flash = pow(max(dot(reflect(-view, tilt), uKey), 0.), 90.); col += uKeyColor * flash * flash * 2.5 * smoothstep(.45, 1.1, abs(slope.x) + abs(slope.y));
  // Foam along the shore. Then the lawn with its mown stripes.
  float edge = r + .16 * sin(atan(p.y, p.x) * 38. + t * 1.3) + slope.x * .25, foam = smoothstep(${(SHORE - 0.75).toFixed(2)}, ${(SHORE - 0.45).toFixed(2)}, edge); col = mix(col, vec3(.93, .99, 1.) * (sun * .6 + uFillUp * .5), foam * .9);
  float land = smoothstep(${(SHORE + 0.3).toFixed(2)}, ${(SHORE + 0.4).toFixed(2)}, r); if (land > 0.) { float mown = smoothstep(-.12, .12, sin(p.x * .85 + p.y * .32)), leaf = a.x * .5 + a.w * .5; vec3 grass = mix(vec3(.10, .36, .045), vec3(.17, .50, .07), mown) * (.72 + .5 * leaf); col = mix(col, grass * (sun * 1.05 + uFillUp * .7), land); }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type Water = { mesh: Mesh; /** Rings run out from there. */ splash(at: Readonly<V3>, power: number): void; frame(dt: number): void; dispose(): void };
export function createWater(side: number, spec: WorldSpec, rich: boolean, even: number): Water {
  const map = paint(side, spec), wave = waves(); map.anisotropy = even; const jump = Array.from({ length: 4 }, () => new Vector4(0, 0, 9, 0)); let next = 0;
  const g = new PlaneGeometry(170, 170).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "water", defines: rich ? { RICH: "1" } : {}, uniforms: { ...look, uMap: { value: map }, uWaves: { value: wave }, uJump: { value: jump } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m); mesh.name = "water"; mesh.frustumCulled = false;
  return {
    mesh, splash(at, power) { const j = jump[next++ % 4]; j.x = at[0]; j.y = at[2]; j.z = 0; j.w = power; }, frame(dt) { for (const j of jump) { j.z += dt; if (j.z > 4) j.w = 0; } },
    dispose() { g.dispose(); m.dispose(); map.dispose(); wave.dispose(); },
  };
}
