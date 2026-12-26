/** The field: grass under deep snow. The lines are shoveled free, and wherever somebody runs the green comes through until it has snowed over again. The end zone is painted gold, and it glows while somebody brings the ball. */
import { BufferAttribute, BufferGeometry, CanvasTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RedFormat, ShaderMaterial, type Texture } from "three";
import type { GameState, WorldSpec } from "../../../contract.ts";
import { END } from "../../../worlds/snowbowl.ts";
import { SHADE, look } from "../../kit.ts";
import { FIELD, KEY } from "./light.ts";
import { GLITTER } from "./stuff.ts";

const HALF = 26, f = (n: number) => n.toFixed(3);
/** r: how much of the light arrives. g: how near a thing stands. */
function paint(side: number, spec: WorldSpec): CanvasTexture {
  const sheet = (color: string) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = color; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); return g; };
  const light = sheet("#fff"), near = sheet("#000"), kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; light.filter = `blur(${side / 150}px)`; near.filter = `blur(${side / 60}px)`; light.lineCap = "round"; light.strokeStyle = light.fillStyle = "#000"; near.fillStyle = "#fff";
  for (const s of spec.solids) {
    const [x, , z] = s.pos, h = Math.min(s.h, 9) * 0.85; light.globalAlpha = 0.75; if (s.shape.kind === "round") { const n = s.look === "tower" || s.look === "post" ? 0.28 : s.shape.r * 0.85; light.lineWidth = n * 2; light.beginPath(); light.moveTo(x, z); light.lineTo(x + kx * h, z + kz * h); light.stroke(); near.beginPath(); near.arc(x, z, s.shape.r * 1.15, 0, 7); near.fill(); }
    else { const c = Math.cos(s.turn), n = Math.sin(s.turn); for (let k = 0; k <= 4; k++) { light.save(); light.transform(c, n, -n, c, x + kx * h * k / 4, z + kz * h * k / 4); light.fillRect(-s.shape.w / 2, -s.shape.d / 2, s.shape.w, s.shape.d); light.restore(); } near.save(); near.transform(c, n, -n, c, x, z); near.fillRect(-s.shape.w / 2 - 0.2, -s.shape.d / 2 - 0.2, s.shape.w + 0.4, s.shape.d + 0.4); near.restore(); }
  }
  const j = spec.jail; for (let k = 0; k <= 6; k++) light.fillRect(j.pos[0] - j.w / 2 + kx * j.h * k / 6, j.pos[2] - j.d / 2 + kz * j.h * k / 6, j.w, j.d); near.fillRect(j.pos[0] - j.w / 2, j.pos[2] - j.d / 2, j.w, j.d);
  const a = light.getImageData(0, 0, side, side), b = near.getImageData(0, 0, side, side).data; for (let i = 0; i < a.data.length; i += 4) { a.data[i + 1] = b[i]; a.data[i + 2] = 0; } light.putImageData(a, 0, 0);
  const t = new CanvasTexture(light.canvas); t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; return t;
}
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${GLITTER}
uniform sampler2D uPlan, uGrain, uTrail; uniform float uHome, uCheer; varying vec3 vW;
float line(float d, float w, float px) { return 1. - smoothstep(w - px, w + px, abs(d)); }
void main() {
  vec3 v = normalize(cameraPosition - vW); vec2 p = vW.xz; vec4 g = texture2D(uGrain, p / 2.3), wide = texture2D(uGrain, p / 13.); float px = length(fwidth(p)) * .7 + .004, r = length(p), in_ = 1. - smoothstep(24., 25.6, r);
  vec4 plan = in_ > 0. ? mix(vec4(1., 0., 0., 1.), texture2D(uPlan, p / ${f(HALF * 2)} + .5), in_) : vec4(1., 0., 0., 1.);
  // How deep the snow is here: shoveled lines, tracks, and the drifts of the wind between them. The edge of every hole is ragged.
  vec2 q = p / ${f(HALF * 2)} + .5; float e = .5 / 64., trail = texture2D(uTrail, q).r; vec2 slope = vec2(texture2D(uTrail, q + vec2(e, 0.)).r - texture2D(uTrail, q - vec2(e, 0.)).r, texture2D(uTrail, q + vec2(0., e)).r - texture2D(uTrail, q - vec2(0., e)).r);
  float rough = (g.r - .5) * .55 + (wide.g - .5) * .5, wx = p.x + (g.b - .5) * .25, wz = p.y + (g.g - .5) * .25, inside = step(abs(p.x), ${f(FIELD.x + 0.5)}) * step(-15.5, p.y) * step(p.y, 14.);
  float across = abs(fract(wz / ${f(FIELD.step)}) - .5) * ${f(FIELD.step)}, lane = min(${f(FIELD.step / 2)} - across, abs(abs(wx) - ${f(FIELD.x)})), clear_ = (1. - smoothstep(.34, .52, lane)) * inside * step(${f(END.z + 1)}, p.y);
  float home = (1. - smoothstep(${f(END.half - 0.1)}, ${f(END.half + 0.25)}, abs(wx))) * (1. - smoothstep(${f(END.z - 0.15)}, ${f(END.z + 0.15)}, wz)) * smoothstep(-15.3, -14.9, wz);
  float bare = max(max(clear_, home * .92), smoothstep(.30, .62, trail + rough * .55)); bare *= 1. - .35 * smoothstep(.62, .85, wide.b); float px2 = clamp(px * 1.2, .02, .3); 
  // Grass, mown in stripes, with paint on it.
  float mown = step(.5, fract(p.y / ${f(FIELD.step * 2)} + .25)), blade = texture2D(uGrain, p * vec2(1.9, .8)).g; vec3 grass = mix(vec3(.055, .23, .050), vec3(.085, .31, .070), mown) * (.55 + .9 * blade);
  float chalk = max(line(${f(FIELD.step / 2)} - across, .10, px), line(abs(p.x) - ${f(FIELD.x)}, .13, px)) * inside * step(${f(END.z + 1)}, p.y); grass = mix(grass, vec3(.92, .93, .90) * (.75 + .4 * blade), chalk);
  // The end zone: gold and cream in diamonds, with a thick line before it.
  { vec2 d = vec2(p.x + p.y, p.x - p.y) * .5; float w = clamp(px * .8, .01, 1.), k = smoothstep(-w, w, sin(d.x * 2.1) * sin(d.y * 2.1)); vec3 gold = mix(vec3(.86, .50, .055), vec3(.95, .72, .26), mix(.5, k, 1. - smoothstep(.5, 1., w))) * (.70 + .5 * blade); float front = line(p.y - ${f(END.z - 0.25)}, .22, px); gold = mix(gold, vec3(.96, .94, .88), front); grass = mix(grass, gold, home); }
  float depth = 1. - bare, rim = depth * bare * 4.; vec3 n = normalize(vec3((wide.g - .5) * .34 + (g.r - .5) * .34, 1., (wide.b - .5) * .34 + (g.b - .5) * .34)); n = normalize(n + vec3(slope.x, 0., slope.y) * 1.5 * depth);
  vec3 snow = mix(vec3(.36, .44, .68), vec3(.56, .62, .78), smoothstep(.25, .75, wide.r)) * (.92 + .14 * g.g); vec3 albedo = mix(grass, snow, depth); albedo *= 1. - .30 * rim * (1. - g.r);
  float sun = plan.r; vec3 light = shadeLight(vW, n) - uKeyColor * max((dot(n, uKey) + .18) / 1.18, 0.) * (1. - mix(.16, 1., sun)); light *= (1. - .35 * plan.g) * mix(1., .55, smoothstep(17., 25., r));
  // Four pools of light, one from each tower.
  light *= .84 + .26 * (1. - smoothstep(2., 9., length(abs(p) - vec2(6.5, 4.5))));
  vec3 col = albedo * light + depth * vec3(.9, 1., 1.25) * glitter(vW, v, 7.) * (.25 + .75 * sun) * 1.1; col += home * vec3(1., .56, .10) * (.05 + uHome * (.30 + .14 * sin(uTime * 5. + p.x * .4)) + uCheer * .35) * (.7 + .5 * blade);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const CELLS = 64;
export function createFloor(grain: Texture, spec: WorldSpec, low: boolean) {
  const side = low ? 512 : 1024, plan = paint(side, spec), data = new Uint8Array(CELLS * CELLS), deep = new Float32Array(CELLS * CELLS), trail = new DataTexture(data, CELLS, CELLS, RedFormat); trail.magFilter = trail.minFilter = LinearFilter; trail.unpackAlignment = 1; trail.needsUpdate = true;
  const m = new ShaderMaterial({ name: "snow field", uniforms: { ...look, uPlan: { value: plan }, uGrain: { value: grain }, uTrail: { value: trail }, uHome: { value: 0 }, uCheer: { value: 0 } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), g = new BufferGeometry(), n = 40, p = [0, 0, 0], index: number[] = [];
  for (const r of [26, 80]) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; p.push(Math.sin(a) * r, 0, -Math.cos(a) * r); } for (let i = 0; i < n; i++) { const a = 1 + i, b = a + n + 1; index.push(0, a + 1, a, a, a + 1, b, a + 1, b + 1, b); }
  g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setIndex(index); m.side = 2; const mesh = new Mesh(g, m); mesh.name = "floor"; let wait = 0;
  const cell = CELLS / HALF / 2;
  /** Somebody presses the snow down. */
  function press(x: number, z: number, r: number, much: number): void {
    const cx = (x + HALF) * cell - 0.5, cz = (z + HALF) * cell - 0.5, w = r * cell; for (let j = Math.max(0, Math.floor(cz - w)); j <= Math.min(CELLS - 1, Math.ceil(cz + w)); j++) for (let i = Math.max(0, Math.floor(cx - w)); i <= Math.min(CELLS - 1, Math.ceil(cx + w)); i++) { const q = 1 - Math.hypot(i - cx, j - cz) / w; if (q > 0) { const k = j * CELLS + i; deep[k] = Math.min(1, Math.max(deep[k], deep[k] + q * much)); } }
  }
  return {
    mesh, bytes: side * side * 5.4 + CELLS * CELLS, uniforms: m.uniforms, press,
    frame(dt: number, state: GameState): void {
      if ((wait += dt) < 0.1) return; const past = Math.min(0.3, wait); wait = 0; for (let i = 0; i < deep.length; i++) deep[i] = Math.max(0, deep[i] - past * 0.055);
      for (const u of state.units) if (Math.hypot(u.vel[0], u.vel[2]) > 1 && u.pos[1] < 0.3) press(u.pos[0], u.pos[2], 1.25, 0.34 * past / 0.1 * 0.6); const b = state.boss; if (b && b.pos[1] < 0.3 && Math.hypot(b.vel[0], b.vel[2]) > 0.5) press(b.pos[0], b.pos[2], 2, 0.4); if (b?.act === "slide") press(b.pos[0], b.pos[2], 2.2, 1);
      for (const q of b?.parts ?? []) if (q.id === "biscuit" && ((q.act === "jog" && q.dur > 0.5) || q.act === "dive")) press(q.pos[0], q.pos[2], 1.3, q.act === "dive" ? 0.8 : 0.25);
      for (let i = 0; i < deep.length; i++) data[i] = deep[i] * 255; trail.needsUpdate = true;
    },
    dispose() { g.dispose(); m.dispose(); plan.dispose(); trail.dispose(); },
  };
}
