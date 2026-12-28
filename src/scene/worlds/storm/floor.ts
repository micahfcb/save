/** The roof: old slabs under a film of rain. The town lies in it, sharp in the puddles and soft on the stone. */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, Vector4, type Texture } from "three";
import type { Tier, WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { small } from "../chalk/pen.ts";
import { CITY, KEY, ROOF } from "./light.ts";

/** Half the picture of the roof in meters. */
const HALF = 28;
/** How wet a place is: 1 in a puddle, and a little everywhere. Only half of the picture's detail far away. k: 1 where the ray meets the ground. */
export const WET = /* glsl */ `
#define ROOF_R ${(ROOF - 0.4).toFixed(1)}
uniform sampler2D uPlan;
float wetAt(vec2 p, float k) { return .22 + .78 * smoothstep(.40, .62, texture2D(uPlan, p / ${(HALF * 2).toFixed(1)} + .5).g); }`;

function roll(seed: number): () => number { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
/** r: how bright the stone is. g: how deep the water is. b: painted lines. a: how much light arrives. */
export function paintPlan(side: number, spec: WorldSpec): DataTexture {
  const sheet = (color: string) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = color; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); return g; }, r = roll(77);
  const stone = sheet("#8a8a8a"), water = sheet("#000"), paint = sheet("#000"), light = sheet("#fff");
  // Slabs in rows like bricks, each a little different, with dark joints, worn corners, stains and a few cracks.
  const W = 2.6, D = 1.9; for (let j = -16; j < 16; j++) for (let i = -12; i < 12; i++) { const x = i * W + (j % 2 ? W / 2 : 0), z = j * D, v = 112 + r() * 46; stone.fillStyle = `rgb(${v},${v},${v})`; stone.fillRect(x + 0.045, z + 0.045, W - 0.09, D - 0.09); stone.fillStyle = "rgba(255,255,255,.10)"; stone.fillRect(x + 0.05, z + 0.05, W - 0.1, 0.07); stone.fillStyle = "rgba(0,0,0,.16)"; stone.fillRect(x + 0.05, z + D - 0.12, W - 0.1, 0.07); }
  for (let i = 0; i < 260; i++) { const x = (r() - 0.5) * 54, z = (r() - 0.5) * 54, q = 0.2 + r() * 1.6, dark = r() < 0.6; const s = stone.createRadialGradient(x, z, 0, x, z, q); s.addColorStop(0, dark ? "rgba(20,20,20,.22)" : "rgba(235,235,235,.13)"); s.addColorStop(1, "rgba(0,0,0,0)"); stone.fillStyle = s; stone.fillRect(x - q, z - q, q * 2, q * 2); }
  stone.strokeStyle = "rgba(20,20,20,.5)"; stone.lineWidth = 0.05; for (let i = 0; i < 26; i++) { let x = (r() - 0.5) * 46, z = (r() - 0.5) * 46, a = r() * 6.3; stone.beginPath(); stone.moveTo(x, z); for (let k = 0; k < 6; k++) { a += (r() - 0.5) * 1.3; x += Math.cos(a) * 0.45; z += Math.sin(a) * 0.45; stone.lineTo(x, z); } stone.stroke(); }
  // Puddles: many soft drops that run together. The middle, where they fight, has a few flat ones.
  const drop = (x: number, z: number, q: number, k: number) => { const s = water.createRadialGradient(x, z, 0, x, z, q); s.addColorStop(0, `rgba(255,255,255,${k})`); s.addColorStop(0.55, `rgba(255,255,255,${k * 0.7})`); s.addColorStop(1, "rgba(255,255,255,0)"); water.fillStyle = s; water.fillRect(x - q, z - q, q * 2, q * 2); };
  for (const [x, z, q] of [[-3.2, 5.6, 3.4], [4.6, 1.6, 3], [-5.4, -5.6, 3], [5.6, -8, 3.4], [0.4, -10.6, 3.6], [10.6, 5.4, 3.4], [-12.4, 5.6, 3.2], [3.6, 11.4, 3.2], [-3.6, 15.6, 3.2], [12.6, 10.4, 2.6], [-15, -2.6, 2.6], [16.4, -1.6, 2.8], [-8, 18.6, 3], [8.6, 19, 3], [-20, 4, 3], [21, 4, 3], [-19, 15, 3], [19, 16, 3]] as const) for (let i = 0; i < 9; i++) { const a = r() * 6.3, k = Math.sqrt(r()) * q; drop(x + Math.cos(a) * k * 1.25, z + Math.sin(a) * k * 0.8, q * (0.35 + r() * 0.4), 0.42); }
  for (let i = 0; i < 90; i++) drop((r() - 0.5) * 52, (r() - 0.5) * 52, 0.5 + r() * 1.1, 0.3);
  // Old paint: a landing ring for the heroes with four marks, half worn away.
  paint.strokeStyle = "#fff"; paint.lineWidth = 0.34; for (let i = 0; i < 4; i++) { paint.beginPath(); paint.arc(0, 2.2, 12.4, i * Math.PI / 2 + 0.12, (i + 1) * Math.PI / 2 - 0.12); paint.stroke(); } paint.lineWidth = 0.16; paint.beginPath(); paint.arc(0, 2.2, 11.8, 0, 7); paint.stroke();
  paint.globalCompositeOperation = "destination-out"; for (let i = 0; i < 420; i++) { const a = r() * 6.3, q = 12.2 + (r() - 0.5) * 1.2; paint.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.6})`; paint.beginPath(); paint.ellipse(Math.cos(a) * q, 2.2 + Math.sin(a) * q, 0.1 + r() * 0.5, 0.05 + r() * 0.2, r() * 3, 0, 7); paint.fill(); } paint.globalCompositeOperation = "destination-over"; paint.fillStyle = "#000"; paint.fillRect(-HALF, -HALF, HALF * 2, HALF * 2);
  // What stands there keeps the light away from the ground around it, and throws one soft shadow.
  const kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; light.fillStyle = light.strokeStyle = "rgba(0,0,0,.55)"; light.lineCap = "round";
  for (const s of spec.solids) { const h = Math.min(s.h, 4) * 0.8, [x, , z] = s.pos, wide = s.shape.kind === "round" ? s.shape.r * 1.9 : Math.min(s.shape.w, s.shape.d) * 1.1, half = s.shape.kind === "box" ? Math.max(0, s.shape.w - wide) / 2 : 0, c = Math.cos(s.turn), n = Math.sin(s.turn); light.lineWidth = wide; for (const [dx, dz] of [[0, 0], [kx * h * 0.5, kz * h * 0.5], [kx * h, kz * h]]) { light.beginPath(); light.moveTo(x - c * half + dx, z - n * half + dz); light.lineTo(x + c * half + dx + 0.001, z + n * half + dz); light.stroke(); } }
  const j = spec.jail; for (let k = 0; k <= 8; k++) { const h = j.h * k / 8; light.fillStyle = "rgba(0,0,0,.4)"; light.fillRect(j.pos[0] - j.w / 2 + kx * h, j.pos[2] - j.d / 2 + kz * h, j.w, j.d); } light.lineWidth = 2.4; light.strokeStyle = "rgba(0,0,0,.6)"; light.beginPath(); light.arc(0, 0, ROOF, 0, 7); light.stroke();
  const soft = sheet("#fff"); soft.setTransform(1, 0, 0, 1, 0, 0); soft.drawImage(small(light.canvas, side / 128), 0, 0, side, side);
  const all = [stone, water, paint, soft].map((g) => g.getImageData(0, 0, side, side).data), data = new Uint8Array(side * side * 4); for (let i = 0; i < data.length; i += 4) for (let k = 0; k < 4; k++) data[i + k] = all[k][i];
  const t = new DataTexture(data, side, side, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}

/** Lights whose shine lies in the water: the bulbs, and Zap. xyz place, w how bright. */
export const SHINES = 5;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${CITY}
${WET}
uniform vec4 uShine[${SHINES}]; uniform vec3 uShineColor[${SHINES}]; uniform float uTown; varying vec3 vW;
/** Rings of rain drops. xy: how the water leans. */
vec2 drops(vec2 p) {
  vec2 lean = vec2(0.); for (int k = 0; k < 2; k++) { vec2 q = p * (k == 0 ? 1.3 : 2.1) + float(k) * 7.3, id = floor(q); float s = cityHash(id + float(k) * 3.), t = fract(uTime * (.55 + .3 * s) + s * 9.); vec2 to = fract(q) - .5 - (vec2(s, fract(s * 57.)) - .5) * .4; float d = length(to), w = sin((d - t * .42) * 62.) * exp(-abs(d - t * .42) * 26.) * (1. - t) * step(d, .5); lean += to / max(d, .01) * w; } return lean;
}
void main() {
  vec2 p = vW.xz; float r = length(p); vec3 v = normalize(cameraPosition - vW), n = vec3(0., 1., 0.); float far = distance(vW, cameraPosition);
  if (r > ROOF_R + .5) discard;
  vec4 plan = texture2D(uPlan, p / ${(HALF * 2).toFixed(1)} + .5); float wet = smoothstep(.40, .62, plan.g), rim = smoothstep(.30, .42, plan.g) * (1. - wet);
  #ifndef PLAIN
  n.xz += drops(p) * wet * .10 * (1. - smoothstep(14., 30., far)) + (vec2(cityNoise(p * 3.1 + uTime * .35), cityNoise(p * 3.1 - uTime * .3 + 9.)) - .5) * mix(.02, .035, wet); n = normalize(n);
  #endif
  vec3 stone = mix(vec3(.025, .029, .091), vec3(.074, .081, .152), clamp(plan.r * 1.9 - .45, 0., 1.)); stone *= mix(1., .55, max(wet, rim * .35)); stone = mix(stone, vec3(.40, .52, .60), smoothstep(.2, .7, plan.b) * .42 * (1. - .4 * wet));
  vec3 light = uFillUp * 1.05 + uFront * .55 + uKeyColor * max(dot(n, uKey), 0.) * plan.a + spotLight(vW, n), col = stone * light * mix(.55, 1., plan.a);
  // A recessed cable follows the original worn double line. Only the
  // intact lengths conduct, with a small pool of light next to each run.
  float paint = smoothstep(.13,.67,plan.b);
  float wire = length(p-vec2(0.,2.2));
  float gap = abs(wire-12.4);
  float tube = 1.-smoothstep(.046,.098+fwidth(wire)*.57,gap);
  vec3 gas = mix(vec3(.52,.082,.68), vec3(.024,.66,.79), smoothstep(-3.,3.,p.x));
  col = mix(col,vec3(.019,.022,.075),paint*.66);
  col += gas * uTown * (.16*paint + tube*.83*paint + .096*max(0.,1.-gap*2.6));
  // The town in the wet roof.
  vec3 back = reflect(-v, n); back.y = abs(back.y); float edge = 1. - max(dot(v, n), 0.); edge *= edge; edge = .05 + .95 * edge * edge; float shiny = mix(.30, 1., wet);
  #ifdef PLAIN
  vec3 town = cityGlow(back) * .55 + vec3(.05, .05, .14);
  #else
  vec3 town = cityAt(back, mix(1., .25, wet));
  #endif
  col += town * uTown * shiny * (mix(.095, .33, wet) + .75 * edge);
  // The signs around the roof throw their colors on the stone near the edge.
  col += cityGlow(vec3(p.x, .0, p.y)) * uTown * (.025 + .18 * smoothstep(9., 27., r)) * (.5 + plan.r) * plan.a;
  // Each bright bulb draws a long streak toward the eye.
  for (int i = 0; i < ${SHINES}; i++) { vec4 s = uShine[i]; if (s.w < .02) continue; vec3 to = s.xyz - vW; float l = length(to), side = length(to - back * dot(to, back)) / (.42 + .13 * l * (1.4 - wet)); col += uShineColor[i] * s.w * shiny * (exp(-side * side) * 1.1 + exp(-side * 1.8) * .22) * (.25 + .75 * edge) * step(0., dot(to, back)); }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type Floor = { mesh: Mesh; shines: { at: Vector4; color: { setRGB(r: number, g: number, b: number): unknown } }[]; town: { value: number }; dispose(): void };
export function createFloor(plan: Texture, tier: Tier, colors: { setRGB(r: number, g: number, b: number): unknown }[]): Floor {
  const at = Array.from({ length: SHINES }, () => new Vector4()), town = { value: 1 }, g = new CircleGeometry(ROOF + 0.2, 64).rotateX(-Math.PI / 2);
  const m = new ShaderMaterial({ name: "wet roof", defines: { ...(tier === "low" && { PLAIN: 1 }) }, uniforms: { ...look, uPlan: { value: plan }, uShine: { value: at }, uShineColor: { value: colors }, uTown: town }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT });
  const mesh = new Mesh(g, m); mesh.name = "floor"; mesh.frustumCulled = false; mesh.renderOrder = -3; return { mesh, shines: at.map((a, i) => ({ at: a, color: colors[i] })), town, dispose() { g.dispose(); m.dispose(); } };
}
