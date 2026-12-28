/**
 * Nobody walks here. Below the heroes lies a thin carpet of tissue clouds with holes. Through them one sees deep down: more clouds that drift by, and at the bottom a huge desk with folded sheets, pencils and a ruler.
 * All of it is one plane: the look goes on below it to the other layers, so nothing of the depths is ever built.
 */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, RepeatWrapping, ShaderMaterial, type Texture } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { DESK, KEY, n1 } from "./light.ts";
import { PAPER } from "./paper.ts";

/** Half the plan in meters. */
const HALF = 30;
/** r: how much light falls there (shades of things). g: how many pieces of tissue lie there. b: how closed the carpet is. a: a wider look at the holes, for the depth of their edges. */
export function paintPlan(side: number, spec: WorldSpec): DataTexture {
  const sheet = (back: string) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = back; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); return g; };
  let s = 23; const roll = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, light = sheet("#fff"), many = sheet("#000"), whole = sheet("#000");
  // Torn pieces with a wavy edge. In the field they lie close, farther out they become islands.
  const piece = (g: CanvasRenderingContext2D, x: number, z: number, r: number, seed: number) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, k = r * (1 + 0.05 * Math.sin(a * 5 + seed) + 0.03 * Math.sin(a * 11 + seed * 2)); g.lineTo(x + Math.cos(a) * k, z + Math.sin(a) * k); } g.fill(); };
  const holes: [number, number, number][] = [[-10.6, -4.2, 1.9], [11.4, -3.4, 2.1], [-6.6, 8.2, 1.7], [6.2, 7.6, 1.9], [0.8, 11.2, 1.2], [-15, 12.6, 2.4], [15.4, 13, 2.2], [-19.4, -2, 2.4], [19.6, -4.4, 2.4], [-4.4, -13.2, 1.3], [5.6, -13.4, 1.4], [0, 20.2, 2.6]];
  for (let i = 0; i < 620; i++) { const a = roll() * 6.283, out = Math.sqrt(roll()) * 31, x = Math.cos(a) * out, z = Math.sin(a) * out, r = 1.1 + roll() * 1.9; if (holes.some(([p, q, k]) => Math.hypot(p - x, q - z) < k + r * 0.86) || (out > 23 && Math.sin(x * 0.42 + 1) + Math.sin(z * 0.39) < 0.1)) continue; whole.fillStyle = "#fff"; piece(whole, x, z, r, i); many.fillStyle = "rgba(255,255,255,0.15)"; piece(many, x, z, r, i); }
  // Shades away from the sun, softer the farther they reach.
  const sx = -KEY[0] / KEY[1], sz = -KEY[2] / KEY[1], b = light; b.fillStyle = "#000"; const away = (x: number, z: number, r: number, low: number, h: number) => { const l = Math.min(6, h), a = [x + sx * low, z + sz * low], e = [x + sx * l, z + sz * l], q = Math.atan2(e[1] - a[1], e[0] - a[0]), nx = -Math.sin(q) * r, nz = Math.cos(q) * r; b.beginPath(); b.moveTo(a[0] + nx, a[1] + nz); b.lineTo(e[0] + nx, e[1] + nz); b.lineTo(e[0] - nx, e[1] - nz); b.lineTo(a[0] - nx, a[1] - nz); b.fill(); for (const [px, pz] of [a, e]) { b.beginPath(); b.arc(px, pz, r, 0, 7); b.fill(); } };
  for (const o of spec.solids) if (o.shape.kind === "round") { if (o.look === "balloon") away(o.pos[0], o.pos[2], 1.6, 2.5, 5); else away(o.pos[0], o.pos[2], o.look === "mill" ? 0.16 : o.shape.r * 0.92, 0, o.h); } const j = spec.jail; for (const x of [-0.5, 0, 0.5]) away(j.pos[0] + x * j.w * 0.8, j.pos[2], j.d * 0.42, 0, 5);
  const soft = (g: CanvasRenderingContext2D, blur: number, part: number) => { const half = document.createElement("canvas"); half.width = half.height = side / part; const q = half.getContext("2d")!; q.filter = `blur(${blur}px)`; q.drawImage(g.canvas, 0, 0, half.width, half.height); const o = document.createElement("canvas"); o.width = o.height = side; const e = o.getContext("2d", { willReadFrequently: true })!; e.imageSmoothingQuality = "high"; e.drawImage(half, 0, 0, side, side); return e.getImageData(0, 0, side, side).data; };
  const r = soft(light, 1.7, 8), g = many.getImageData(0, 0, side, side).data, w = whole.getImageData(0, 0, side, side).data, wide = soft(whole, 2, 8), data = new Uint8Array(side * side * 4); for (let i = 0; i < data.length; i += 4) { data[i] = r[i]; data[i + 1] = g[i]; data[i + 2] = w[i]; data[i + 3] = wide[i]; }
  const t = new DataTexture(data, side, side, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}

const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${PAPER}
uniform sampler2D uPlan; varying vec3 vW;
const vec3 AIR = vec3(.20, .56, .93);
/** The desk: honey wood, and sheets of all colors that lie on it by chance, each with its shade. A ruler and pencils between them. */
vec3 deskAt(vec2 p, float px) {
  vec3 c = vec3(.80, .50, .24) * (.92 + .10 * sin(p.y * .9 + 1.6 * sin(p.x * .07)));
  for (int k = 0; k < 2; k++) {
    vec2 g = p / 19. + float(k) * vec2(.47, .53), id = floor(g), f = (fract(g) - .5) * 19.; float a = paperHash(id + float(k) * 7.) * 6.283, b = paperHash(id + 3. + float(k)), e = max(px, .08); vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * f, size = b < .22 ? vec2(.42, 8.) : b < .36 ? vec2(1.1, 8.) : vec2(4.2, 5.6);
    vec2 s = abs(q - vec2(.7, -.7)) - size; c = mix(c, c * .45, (1. - smoothstep(0., 1.6, max(s.x, s.y))) * .7); vec2 o = abs(q) - size; float in_ = 1. - smoothstep(-e, e, max(o.x, o.y)), hue = paperHash(id + 11.);
    vec3 paper = hue < .22 ? vec3(1., .42, .34) : hue < .44 ? vec3(1., .80, .20) : hue < .64 ? vec3(.30, .78, .62) : hue < .8 ? vec3(.98, .96, .90) : vec3(.56, .44, .86);
    if (b < .22) paper = q.y > 6.4 ? vec3(.95, .80, .58) : mix(paper, paper * .7, step(.15, q.x)); else if (b < .36) paper = mix(vec3(1., .86, .42), vec3(.3, .2, .1), step(.55, q.x) * step(.6, fract(q.y * 1.5)) * step(px, .4)); else { paper *= .88 + .12 * step(q.x * .75 - q.y, 0.); paper = mix(paper, paper * .8, (1. - smoothstep(0., e * 1.5, abs(q.x))) * .6); }
    c = mix(c, paper, in_);
  }
  return c;
}
void main() {
  vec2 p = vW.xz; vec3 v = normalize(cameraPosition - vW), d = -v; float px = length(fwidth(p)), far = length(p); vec2 q = p / ${n1(HALF * 2)} + .5; vec4 plan = texture2D(uPlan, q); bool beyond = far > ${n1(HALF - 1)};
  float open = plan.b, light = beyond ? 1. : mix(plan.r, 1., smoothstep(${n1(HALF - 4)}, ${n1(HALF - 1)}, far)), tilt = max(-d.y, .04);
  // Down there. Far away one sees only air.
  vec2 at = p + d.xz / tilt * ${n1(DESK)}; float gone = 1. - smoothstep(.06, .34, tilt); vec3 deep = mix(deskAt(at, px / tilt * 6.), AIR, .20 + .80 * gone);
  vec2 m = p + d.xz / tilt * 13. + uTime * vec2(.55, .22); float mid = 0.;
  #ifndef LOW
  mid = texture2D(uPlan, m / 96. + .31).a; deep = mix(deep, vec3(.72, .90, 1.), smoothstep(.62, .92, mid) * .72 * (1. - gone * .6));
  #endif
  // The carpet. Its pieces lie over each other, and where more of them lie it is whiter. An edge has a little depth.
  vec3 n = vec3(0., 1., 0.); float grain = .5, ridge = 0.;
  #ifndef LOW
  vec4 w = texture2D(uWrinkles, p * .105); float fine = 1. - smoothstep(.05, .30, px); n = normalize(vec3((w.r - .5) * .55 * fine, 1., (w.g - .5) * .55 * fine)); grain = w.b; ridge = w.a * fine;
  #endif
  vec3 tissue = mix(vec3(.30, .62, .92), vec3(.80, .92, 1.), smoothstep(.10, .95, plan.g)); tissue += ridge * .05;
  vec3 lamp = uFillUp + uFront * .5 + uKeyColor * light * max(dot(n, uKey), 0.) + spotLight(vW, n) * .8, col = tissue * (.95 + .10 * grain) * lamp;
  float rim = open * (1. - smoothstep(.55, .95, plan.a)); col = mix(col, col * 1.12 + .03, rim); float under = (1. - open) * smoothstep(.05, .75, plan.a); deep = mix(deep, vec3(.13, .40, .74), under * .55);
  col = mix(deep * (uFillUp * .45 + uKeyColor * .36), col, open * (beyond ? .86 : .97));
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createFloor(plan: Texture, wrinkles: Texture, low: boolean): { mesh: Mesh; dispose(): void } {
  const g = new CircleGeometry(100, 48).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "tissue clouds", defines: low ? { LOW: 1 } : {}, uniforms: { ...look, uPlan: { value: plan }, uWrinkles: { value: wrinkles } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
