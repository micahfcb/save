/** The floor of the hall: one round velvet carpet with a map of the sky. Rings of brass are let into it, a star of golden thread lies in the middle, and the projector draws constellations on it with light. */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, type Texture } from "three";
import type { Tier, WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { small } from "../chalk/pen.ts";
import { KEY } from "./light.ts";

/** Half the plan in meters. */
const HALF = 24;
/** The rings of brass. The cups of the planets stand on them. */
export const RINGS = [5.6, 9.85, 14.4, 18.2, 21.6];

type P = [number, number];
/** Pictures of the sky on the carpet, upright for whoever looks at the jail. Places in meters. */
const FIGURES: { at: P[]; lines: P[] }[] = [
  // A rabbit.
  { at: [[-14.6, 5.4], [-13.2, 3.4], [-13.4, 0.8], [-12.4, 3.2], [-11.4, 1.2], [-11.7, 3.8], [-10.4, 5.2], [-11.2, 6.8], [-10.8, 9.6], [-13.8, 9.8], [-15.2, 7.8]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 0], [7, 0]] },
  // A rocket.
  { at: [[13.2, -1.4], [11.9, 1], [11.8, 4.2], [10.2, 6.4], [12, 5.8], [13.2, 7.6], [14.4, 5.8], [16.2, 6.4], [14.6, 4.2], [14.5, 1]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0], [1, 9], [4, 6]] },
  // A fish.
  { at: [[-15.4, -7.6], [-13.2, -9.6], [-10.4, -9.2], [-8.6, -10.6], [-8.4, -7], [-10.2, -8], [-12.8, -6.2]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [2, 5]] },
  // A crown.
  { at: [[8.8, -6.6], [8.4, -10.6], [10.2, -8.8], [11.6, -11.6], [13, -8.8], [14.8, -10.6], [14.4, -6.6]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]] },
  // A paper boat.
  { at: [[-4.8, 16.6], [-3.4, 19], [1.4, 19], [2.8, 16.6], [-1, 16.6], [-1, 12.8], [1.4, 16.6]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6]] },
];
/** r: thread of gold and brass, 0.5 thread and 1 metal. g: light of the constellations. b: a second blue in the velvet. a: how much of the projector's light arrives. */
export function paintPlan(side: number, spec: WorldSpec): DataTexture {
  const sheet = (color: string) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = color; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); g.lineCap = g.lineJoin = "round"; return g; };
  const metal = sheet("#000"), light = sheet("#000"), blue = sheet("#000"), lamp = sheet("#fff"), dot = (g: CanvasRenderingContext2D, x: number, z: number, r: number) => { g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); };
  const star = (g: CanvasRenderingContext2D, x: number, z: number, n: number, out: number, inner: number, turn = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI + turn, r = i % 2 ? inner : out; g.lineTo(x + Math.sin(a) * r, z - Math.cos(a) * r); } g.closePath(); };
  // Rings of brass with marks like a clock of the sky.
  metal.strokeStyle = metal.fillStyle = "#fff"; RINGS.forEach((r, i) => { metal.lineWidth = 0.13; metal.beginPath(); metal.arc(0, 0, r, 0, 7); metal.stroke(); if (i === 1 || i === 3) { const n = i === 1 ? 72 : 120; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, long = k % 6 ? 0.24 : 0.52; metal.lineWidth = k % 6 ? 0.05 : 0.09; metal.beginPath(); metal.moveTo(Math.sin(a) * r, Math.cos(a) * r); metal.lineTo(Math.sin(a) * (r + long), Math.cos(a) * (r + long)); metal.stroke(); } } });
  // The star in the middle: a compass of golden thread, half of each ray filled.
  metal.strokeStyle = metal.fillStyle = "#808080"; for (const [n, out, inner, turn] of [[8, 5.1, 1.7, Math.PI / 8], [8, 5.3, 1.75, 0]] as const) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + turn, at = (q: number, r: number): P => [Math.sin(q) * r, -Math.cos(q) * r], long = i % 2 && !turn ? out * 0.8 : turn ? out * 0.62 : out; metal.lineWidth = 0.07; metal.beginPath(); for (const p of [at(a, long), at(a + Math.PI / n, inner), [0, 0] as P, at(a - Math.PI / n, inner)]) metal.lineTo(...p); metal.closePath(); metal.stroke(); metal.beginPath(); for (const p of [at(a, long), at(a + Math.PI / n, inner), [0, 0] as P]) metal.lineTo(...p); metal.closePath(); metal.fill(); }
  metal.fillStyle = "#000"; dot(metal, 0, 0, 1.05); metal.strokeStyle = "#808080"; metal.lineWidth = 0.09; metal.beginPath(); metal.arc(0, 0, 1.05, 0, 7); metal.stroke();
  // Small golden stars and moons are sewn between the rings.
  let seed = 21; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; metal.fillStyle = "#808080";
  for (let i = 0; i < 150; i++) { const a = i * 2.39996, r = 6.4 + 16.6 * Math.sqrt(roll()), x = Math.sin(a) * r, z = Math.cos(a) * r; if (RINGS.some((q) => Math.abs(q - r) < 0.55)) continue; if (i % 7 === 0) { dot(metal, x, z, 0.32); metal.fillStyle = "#000"; dot(metal, x + 0.14, z - 0.07, 0.27); metal.fillStyle = "#808080"; } else { star(metal, x, z, i % 3 ? 4 : 5, 0.13 + roll() * 0.15, 0.06, roll() * 3); metal.fill(); } }
  // A second blue: the bands between the rings take turns, and soft waves of nebula.
  blue.fillStyle = "#6a6a6a"; blue.beginPath(); blue.arc(0, 0, RINGS[1], 0, 7); blue.arc(0, 0, RINGS[0], 7, 0, true); blue.arc(0, 0, RINGS[3], 0, 7); blue.arc(0, 0, RINGS[2], 7, 0, true); blue.fill("evenodd");
  for (const { at, lines } of FIGURES) { light.strokeStyle = light.fillStyle = "#fff"; light.lineWidth = 0.085; for (const [a, b] of lines) { const [ax, az] = at[a], [bx, bz] = at[b], l = Math.hypot(bx - ax, bz - az), k = 0.38 / l; light.beginPath(); light.moveTo(ax + (bx - ax) * k, az + (bz - az) * k); light.lineTo(bx - (bx - ax) * k, bz - (bz - az) * k); light.stroke(); } at.forEach(([x, z], i) => { star(light, x, z, 4, 0.42 + (i % 3) * 0.1, 0.11); light.fill(); dot(light, x, z, 0.15); }); }
  // Soft shadows of everything that stands here.
  const kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; lamp.fillStyle = lamp.strokeStyle = "#000"; for (const s of spec.solids) { const h = s.h * 0.85, [x, , z] = s.pos; lamp.lineWidth = s.shape.kind === "round" ? s.shape.r * 1.7 : 1.5; if (s.shape.kind === "round") { lamp.beginPath(); lamp.moveTo(x, z); lamp.lineTo(x + kx * h, z + kz * h); lamp.stroke(); continue; } const c = Math.cos(s.turn), n = Math.sin(s.turn), w = s.shape.w / 2 - 0.6; for (let k = 0; k <= 6; k++) { const q = k / 6 * h; lamp.beginPath(); lamp.moveTo(x - w * c + kx * q, z - w * n + kz * q); lamp.lineTo(x + w * c + kx * q, z + w * n + kz * q); lamp.stroke(); } }
  const j = spec.jail; for (let k = 0; k <= 12; k++) { const h = j.h * k / 12; lamp.fillRect(j.pos[0] - j.w / 2 + kx * h, j.pos[2] - j.d / 2 + kz * h, j.w, j.d); } for (const p of spec.props) { lamp.lineWidth = 0.8; lamp.beginPath(); lamp.moveTo(p.pos[0], p.pos[2]); lamp.lineTo(p.pos[0] + kx, p.pos[2] + kz); lamp.stroke(); }
  lamp.setTransform(1, 0, 0, 1, 0, 0); lamp.drawImage(small(lamp.canvas, side / 128), 0, 0, side, side);
  const get = (g: CanvasRenderingContext2D) => g.getImageData(0, 0, side, side).data, data = new Uint8Array(get(metal).buffer), l = get(light), b = get(blue), s = get(lamp); for (let i = 0; i < data.length; i += 4) { data[i + 1] = l[i]; data[i + 2] = b[i]; data[i + 3] = s[i]; }
  const t = new DataTexture(data, side, side, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}

const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uPlan, uGrain; varying vec3 vW;
float hash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
void main() {
  vec2 p = vW.xz; float r = length(p); vec3 v = normalize(cameraPosition - vW), n = vec3(0., 1., 0.), col; vec4 plan = texture2D(uPlan, p / ${(HALF * 2).toFixed(1)} + .5); float far = smoothstep(.006, .05, length(fwidth(p)));
  // The pile of the velvet: brushed this way and that, so it is lighter where it leans away from the eye.
  float brush = noise(p * .42 + 3.) * .6 + noise(p * 1.3) * .4, pile = 0.;
  #ifndef PLAIN
  vec4 g = texture2D(uGrain, p / 2.3); pile = (g.r - .5) * (1. - far); brush = brush * .8 + texture2D(uGrain, p / 13.).g * .2;
  #else
  pile = (hash(floor(p * 34.)) - .5) * (1. - far) * .6;
  #endif
  float nebula = smoothstep(.35, .85, noise(p * .13 + 7.) * .65 + noise(p * .31 + vec2(uTime * .02, 0.)) * .35);
  vec3 velvet = mix(vec3(.030, .042, .215), vec3(.052, .034, .255), plan.b * 2.2); velvet = mix(velvet, vec3(.135, .036, .245), nebula * .62); velvet *= .80 + .42 * brush + .5 * pile;
  float thread = smoothstep(.22, .45, plan.r) * (1. - smoothstep(.62, .85, plan.r)), metal = smoothstep(.66, .9, plan.r);
  float weave = .72 + .28 * sin((p.x + p.y) * 42.) * (1. - far); velvet = mix(velvet, vec3(1., .58, .10) * (.45 + .55 * weave), thread * .86);
  vec3 lamp = uKeyColor * max(uKey.y, 0.) * plan.a; float edge = 1. - max(v.y, 0.);
  // Sheen: velvet shines at its edge, against the light.
  col = velvet * (uFillUp * 1.15 + uFront * .6 + lamp * 1.05 + spotLight(vW, n)) + mix(vec3(.10, .12, .48), vec3(.30, .11, .46), nebula) * pow(edge, 2.6) * (.26 + .34 * brush) * (.45 + .55 * plan.a);
  vec3 m = reflect(-v, normalize(vec3((hash(floor(p * 9.)) - .5) * .05, 1., (hash(floor(p * 9.) + 4.) - .5) * .05))); col = mix(col, vec3(.90, .52, .17) * (uFillUp * .9 + lamp * .55 + uFront * .5) + vec3(1., .66, .26) * (.10 + .9 * pow(edge, 3.)) * .45 + uKeyColor * vec3(1., .75, .4) * pow(max(dot(m, uKey), 0.), 24.), metal);
  // Constellations: light of the projector. It breathes, and a wave of light runs outward through it.
  float wave = .72 + .28 * sin(r * .55 - uTime * 1.1), line = smoothstep(.12, .75, plan.g); col += (vec3(.20, .92, .86) * .52 + velvet) * line * wave * (.55 + .45 * plan.a);
  col *= mix(1., .62, smoothstep(15., 24., r));
  if (r > ${(HALF - 0.4).toFixed(1)}) { col = vec3(.028, .014, .050) * (1. + .3 * noise(p * 2.)); }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createCarpet(plan: Texture, grain: Texture, tier: Tier): { mesh: Mesh; dispose(): void } {
  const g = new CircleGeometry(60, 48).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "velvet carpet", defines: tier === "low" ? { PLAIN: 1 } : {}, uniforms: { ...look, uPlan: { value: plan }, uGrain: { value: grain } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
