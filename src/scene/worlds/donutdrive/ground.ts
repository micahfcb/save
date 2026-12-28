/**
 * The floor of the shop: big tiles, cream and pistachio, dusted with flour and crumbs. In the middle a steel turntable on which Dough Don stands, and three belts that run from it to the three machines.
 * A belt lights up when a kick would send him along it: gold when it is the one he needs, white when it is not. On the other side of him, where the hero has to stand for it, a ring of sugar shines.
 * The floor is painted once into a picture while the level loads, its alpha says how glossy a place is. The belts run in the shader.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, RGBAFormat, SRGBColorSpace, ShaderMaterial, Vector2, Vector3, Vector4 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { BEHIND, HOME, SLOTS } from "../../../sim/bosses/dough-machine.ts";
import { SHADE, look } from "../../kit.ts";
import { dice } from "../painting/plan.ts";
import { KEY, SPRINKLES } from "./light.ts";
import type { Machines } from "./machines.ts";
import { SHOP } from "./stuff.ts";

const HALF = 25, TAU = Math.PI * 2;
type Pen = CanvasRenderingContext2D;
const canvas = (side: number) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); return [c, g] as const; };
const disc = (g: Pen, x: number, z: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, z, r, 0, TAU); g.fill(); };
function paint(side: number, spec: WorldSpec): DataTexture {
  const [c, g] = canvas(side), [m, k] = canvas(side), d = dice(9); k.fillStyle = "#b4b4b4"; k.fillRect(-HALF, -HALF, 50, 50); g.fillStyle = "#b39a76"; g.fillRect(-HALF, -HALF, 50, 50);
  // Tiles on their corner, so that no line runs along a belt.
  const t = 1.9; g.save(); g.rotate(Math.PI / 4); for (let i = -20; i < 20; i++) for (let j = -20; j < 20; j++) { const v = d(), x = i * t, z = j * t; g.fillStyle = (i + j) % 2 ? `hsl(${38 + v * 6}, ${52 + v * 8}%, ${78 + v * 4}%)` : `hsl(${152 + v * 8}, ${30 + v * 6}%, ${58 + v * 4}%)`; g.beginPath(); g.roundRect(x + 0.035, z + 0.035, t - 0.07, t - 0.07, 0.1); g.fill(); g.fillStyle = "rgba(255,255,255,.10)"; g.fillRect(x + 0.1, z + 0.09, t - 0.2, 0.05); if (v > 0.93) { g.strokeStyle = "rgba(80,60,40,.25)"; g.lineWidth = 0.025; g.beginPath(); g.moveTo(x + t * d(), z + 0.06); g.lineTo(x + t * d(), z + t * 0.5); g.lineTo(x + t * d(), z + t - 0.06); g.stroke(); } } g.restore();
  // Flour, crumbs and lost sprinkles, more of them at the edge.
  for (let i = 0; i < 46; i++) { const a = d() * TAU, r = 9 + d() * 13, x = Math.cos(a) * r, z = Math.sin(a) * r, q = 0.5 + d() * 1.5, soft = g.createRadialGradient(x, z, 0, x, z, q); soft.addColorStop(0, `rgba(255,250,238,${0.18 + d() * 0.3})`); soft.addColorStop(1, "rgba(255,250,238,0)"); g.fillStyle = soft; g.fillRect(x - q, z - q, 2 * q, 2 * q); k.fillStyle = "rgba(20,20,20,.35)"; k.beginPath(); k.arc(x, z, q * 0.6, 0, TAU); k.fill(); }
  for (let i = 0; i < 420; i++) { const a = d() * TAU, r = 5 + Math.sqrt(d()) * 17, x = Math.cos(a) * r, z = Math.sin(a) * r; if (i % 3) { g.save(); g.translate(x, z); g.rotate(d() * TAU); g.fillStyle = "rgba(70,50,30,.22)"; g.beginPath(); g.roundRect(-0.12, -0.02, 0.27, 0.10, 0.05); g.fill(); g.fillStyle = SPRINKLES[i % 6]; g.beginPath(); g.roundRect(-0.13, -0.045, 0.26, 0.085, 0.042); g.fill(); g.restore(); } else { disc(g, x + 0.03, z + 0.04, 0.09, "rgba(70,50,30,.2)"); disc(g, x, z, 0.05 + d() * 0.06, "#c98d48"); } }
  // The turntable: steel with rings.
  const [hx, , hz] = HOME; disc(g, hx + 0.08, hz + 0.1, 2.26, "rgba(60,45,30,.35)"); disc(g, hx, hz, 2.2, "#5a4a44"); disc(g, hx, hz, 2.08, "#c9ced0"); g.lineWidth = 0.05; for (let r = 0.3; r < 2; r += 0.17) { g.strokeStyle = Math.round(r / 0.17) % 2 ? "rgba(255,255,255,.65)" : "rgba(110,118,124,.55)"; g.beginPath(); g.arc(hx, hz, r, 0, TAU); g.stroke(); } disc(g, hx, hz, 0.22, "#8b9298"); k.fillStyle = "#fff"; k.beginPath(); k.arc(hx, hz, 2.2, 0, TAU); k.fill();
  shades(g, spec);
  const px = g.getImageData(0, 0, side, side).data, gloss = k.getImageData(0, 0, side, side).data; for (let i = 3; i < px.length; i += 4) px[i] = gloss[i - 3]; c.width = m.width = 1;
  const tex = new DataTexture(new Uint8Array(px.buffer), side, side, RGBAFormat); tex.colorSpace = SRGBColorSpace; tex.generateMipmaps = true; tex.minFilter = LinearMipmapLinearFilter; tex.magFilter = LinearFilter; tex.needsUpdate = true; return tex;
}
/** Long soft shades of the morning. Those of the machines are drawn with them, because machines wander. */
function shades(g: Pen, spec: WorldSpec): void {
  const side = 512, [c, p] = canvas(side), kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; p.fillStyle = "#fff"; p.fillRect(-HALF, -HALF, 50, 50); p.fillStyle = "#a08c8a";
  const throwOn = (points: [number, number][], h: number) => { const n = points.length; p.beginPath(); for (let i = 0; i < n; i++) { const a = points[i], b = points[(i + 1) % n]; p.moveTo(...a); p.lineTo(...b); p.lineTo(b[0] + kx * h, b[1] + kz * h); p.lineTo(a[0] + kx * h, a[1] + kz * h); p.closePath(); } p.fill("nonzero"); for (const q of [h, 0]) { p.beginPath(); points.forEach(([x, z]) => p.lineTo(x + kx * q, z + kz * q)); p.fill(); } };
  const box = (x: number, z: number, turn: number, w: number, d: number): [number, number][] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = (a * w) / 2, v = (b * d) / 2; return [x + u * Math.cos(turn) - v * Math.sin(turn), z + u * Math.sin(turn) + v * Math.cos(turn)]; });
  for (const s of spec.solids) { const [x, , z] = s.pos, r = s.shape.kind === "round" ? s.shape.r : 0; throwOn(s.shape.kind === "box" ? box(x, z, s.turn, s.shape.w, s.shape.d) : Array.from({ length: 14 }, (_, i): [number, number] => [x + Math.cos((i / 14) * TAU) * r, z + Math.sin((i / 14) * TAU) * r]), s.h * 0.9); }
  const j = spec.jail; throwOn(box(j.pos[0], j.pos[2], 0, j.w, j.d), j.h * 0.7);
  const [s2, q] = canvas(128); q.setTransform(1, 0, 0, 1, 0, 0); q.imageSmoothingQuality = "high"; q.drawImage(c, 0, 0, 128, 128); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.75; g.drawImage(s2, 0, 0, g.canvas.width, g.canvas.width); g.globalAlpha = 0.5; g.drawImage(c, 0, 0, g.canvas.width, g.canvas.width); g.restore();
}
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${SHOP}
uniform sampler2D uMap; uniform vec3 uAim, uWant; uniform vec2 uSlot[3]; uniform vec4 uShot; uniform vec2 uShotOn; varying vec3 vW;
const vec2 HOME = vec2(${HOME[0].toFixed(2)}, ${HOME[2].toFixed(2)});
/** Arrows along a way: 1 on an arrow. */
float arrows(vec2 p, float wide, float every, float speed) { float s = fract((p.y - abs(p.x) * -.0 + abs(p.x) * .9) / every - uTime * speed); return smoothstep(.06, .12, s) * (1. - smoothstep(.40, .46, s)) * (1. - smoothstep(wide * .86, wide, abs(p.x))); }
void main() {
  vec3 view = cameraPosition - vW; float off = length(view); view /= off; vec4 t = texture2D(uMap, vW.xz / 50. + .5); float out_ = smoothstep(23.6, 24.8, max(abs(vW.x), abs(vW.z)));
  vec3 base = mix(t.rgb, vec3(.46, .31, .18), out_), glow = vec3(0.); float gloss = mix(t.a, .2, out_); vec2 p = vW.xz - HOME;
  for (int i = 0; i < 3; i++) {
    vec2 way = uSlot[i] - HOME; float far = length(way); way /= far; vec2 q = vec2(p.x * -way.y + p.y * way.x, dot(p, way)); float aim = i == 0 ? uAim.x : i == 1 ? uAim.y : uAim.z, want = i == 0 ? uWant.x : i == 1 ? uWant.y : uWant.z;
    float w = fwidth(q.x) + .004, on = step(2.14, length(p)) * step(0., q.y) * (1. - smoothstep(far - .9, far - .86, q.y)), belt = on * (1. - smoothstep(.98 - w, .98 + w, abs(q.x))), edge = belt * smoothstep(.84 - w, .84 + w, abs(q.x));
    // Dark rubber between two steel bars. The arrows run to the machine, and faster when it is the next one.
    float a = arrows(q, .62, 1.15, .22 + .0 * want); vec3 rubber = vec3(.105, .070, .062) * (1. + .22 * sin(q.y * 26. - uTime * 6.)); rubber = mix(rubber, mix(vec3(.30, .22, .18), vec3(1.0, .62, .10), want), a);
    base = mix(base, mix(rubber, vec3(.62, .65, .68), edge), belt); gloss = mix(gloss, mix(.35, 1., edge), belt); glow += belt * (1. - edge) * a * want * vec3(.75, .42, .05) * .7; glow += belt * aim * mix(vec3(.55, .55, .60), vec3(1.05, .62, .08), want) * (.30 + .5 * a + .5 * edge);
    // The ring of sugar on the other side of him.
    vec2 s = p + way * ${BEHIND.toFixed(2)}; float l = length(s), ring = smoothstep(.70, .76, l) * (1. - smoothstep(.92, .98, l)) * (.5 + .5 * step(.35, fract(atan(s.y, s.x) * 1.9099 - uTime * .25))); base = mix(base, vec3(1., .97, .90), ring * want * (1. - aim) * .85); glow += ring * want * (1. - aim) * vec3(.5, .4, .2) * (.6 + .4 * sin(uTime * 5.));
  }
  // Where the old donut would roll.
  if (uShotOn.x > .01) { vec2 d = vW.xz - uShot.xy, way = vec2(sin(uShot.z), -cos(uShot.z)), q = vec2(d.x * -way.y + d.y * way.x, dot(d, way)); float a = arrows(q, .60, 1.3, .8) * step(1.2, q.y) * (1. - smoothstep(uShot.w - .8, uShot.w, q.y)) * uShotOn.x; base = mix(base, mix(vec3(1.), vec3(1., .66, .10), uShotOn.y), a * .85); glow += a * mix(vec3(.12), vec3(.6, .36, .05), uShotOn.y); }
  vec3 n = normalize(vec3(sin(vW.x * 1.7 + vW.z * .6) * .008, 1., cos(vW.z * 2.3) * .010)), up = shadeLight(vW, n), d = reflect(-view, n); float edge = pow(1. - max(view.y, 0.), 3.4);
  vec3 col = base * up + glow; col += shopMirror(d, mix(.8, .16, gloss)) * mix(.02, .085, gloss) * (.35 + 3.0 * edge) * mix(1., .4, out_);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createGround(side: number, spec: WorldSpec, even: number): { mesh: Mesh; show(m: Machines): void; dispose(): void } {
  const map = paint(side, spec); map.anisotropy = even; const aim = new Vector3(), want = new Vector3(), shot = new Vector4(), on = new Vector2(), g = new PlaneGeometry(150, 150).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "bakery floor", uniforms: { ...look, uMap: { value: map }, uAim: { value: aim }, uWant: { value: want }, uSlot: { value: SLOTS.map((s) => new Vector2(s[0], s[2])) }, uShot: { value: shot }, uShotOn: { value: on } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, show({ lanes, shot: s }) { aim.fromArray(lanes.aim); want.fromArray(lanes.want); shot.set(s.x, s.z, s.way, s.far); on.set(s.on, s.good); }, dispose() { g.dispose(); m.dispose(); map.dispose(); } };
}
