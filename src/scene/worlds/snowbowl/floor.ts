/** Stitched field panels show through the soft pile wherever players pass. The gold end zone still lights up for the carrier. */
import { BufferAttribute, BufferGeometry, CanvasTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RedFormat, ShaderMaterial, type Texture } from "three";
import type { GameState, WorldSpec } from "../../../contract.ts";
import { END } from "../../../worlds/snowbowl.ts";
import { SHADE, look } from "../../kit.ts";
import { FIELD, KEY } from "./light.ts";
import { WOOL } from "./wool.ts";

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
${WOOL}
uniform sampler2D uPlan, uGrain, uTrail; uniform float uHome, uCheer; varying vec3 vW;
float line(float d, float w, float px) { return 1. - smoothstep(w - px, w + px, abs(d)); }
void main() {
  vec2 p = vW.xz; vec4 g = texture2D(uGrain, p / 2.3);
  #ifdef LOW_FIELD
    vec4 wide = vec4(.5);
  #else
    vec4 wide = texture2D(uGrain, p / 13.);
  #endif
   float px = length(fwidth(p)) * .7 + .004, r = length(p), in_ = 1. - smoothstep(24., 25.6, r);
  vec4 plan = in_ > 0. ? mix(vec4(1., 0., 0., 1.), texture2D(uPlan, p / ${f(HALF * 2)} + .5), in_) : vec4(1., 0., 0., 1.);
  // How deep the snow is here: shoveled lines, tracks, and the drifts of the wind between them. The edge of every hole is ragged.
  vec2 q = p / ${f(HALF * 2)} + .5; float trail = texture2D(uTrail, q).r;
  #ifdef LOW_FIELD
    vec2 slope = vec2(0.);
  #else
    float e = .5 / 64.;
    vec2 slope = vec2(texture2D(uTrail, q + vec2(e, 0.)).r - texture2D(uTrail, q - vec2(e, 0.)).r,
                      texture2D(uTrail, q + vec2(0., e)).r - texture2D(uTrail, q - vec2(0., e)).r);
  #endif
  float rough = (g.r - .5) * .55 + (wide.g - .5) * .5, wx = p.x + (g.b - .5) * .08, wz = p.y + (g.g - .5) * .09, inside = step(abs(p.x), ${f(FIELD.x + 0.5)}) * step(-15.5, p.y) * step(p.y, 14.);
  float across = abs(fract(wz / ${f(FIELD.step)}) - .5) * ${f(FIELD.step)}, lane = min(${f(FIELD.step / 2)} - across, abs(abs(wx) - ${f(FIELD.x)})), clear_ = (1. - smoothstep(.34, .52, lane)) * inside * step(${f(END.z + 1)}, p.y);
  float home = (1. - smoothstep(${f(END.half - 0.1)}, ${f(END.half + 0.25)}, abs(wx))) * (1. - smoothstep(${f(END.z - 0.15)}, ${f(END.z + 0.15)}, wz)) * smoothstep(-15.3, -14.9, wz);
  float bare = max(max(clear_, home * .95), smoothstep(.30, .62, trail + rough * .55));
  float gauge = stockinette(p * vec2(4.7, 3.6));
  float mown = step(.5, fract(p.y / ${f(FIELD.step * 2)} + .25));
  vec3 grass = mix(vec3(.035, .18, .142), vec3(.068, .27, .198), mown) * (.86 + .33 * g.g + .62 * gauge);
  float cross = ${f(FIELD.step / 2)} - across, side = abs(abs(wx) - ${f(FIELD.x)});
  float fieldMark = inside * step(${f(END.z + 1)}, p.y);
  float chalk = max(line(cross, .073, px), line(side, .115, px)) * fieldMark;
  float stitch = max(stitchDash(vec2((cross - .18) * 5., p.x * 2.0)), stitchDash(vec2((side - .20) * 5., p.y * 2.0))) * fieldMark;
  float center = line(abs(p.x) - 3.4, .11, px) * line(cross, .32, px) * fieldMark;
  grass = mix(grass, vec3(.88, .89, .83) * (.89 + .23 * g.g), max(chalk, max(stitch * .65, center)));
  vec2 crest = (p - vec2(0., .54)) / vec2(3.6, 2.5);
  float crestD = length(crest), crestAA = max(.012, fwidth(crestD) * .6);
  float felt = 1. - smoothstep(1. - crestAA, 1. + crestAA, crestD);
  if (crestD < 1.3) {
    float mark = felt25(crest * vec2(1.13, -1.1));
    float digits = 1. - smoothstep(.093 - crestAA, .093 + crestAA, mark);
    float embroidery = yarn(mark - .076, .013, crestAA) * (.55 + .45 * cos((p.x + p.y) * 23.));
    vec3 badge = mix(vec3(.14, .046, .18), vec3(.80, .62, .36), line(1. - crestD - .058, .020, crestAA));
    badge = mix(badge, vec3(.97, .87, .68) * (1. - .24 * embroidery), digits);
    grass = mix(grass, badge * (1. + .42 * gauge), felt);
  }
  bare = max(bare, felt);
  // The landing cue stays brighter than the fixed gold end-zone appliqué.
  float motif = cable(vec2((fract(p.x / 2.8) - .5) * 2.7, p.y * .62));
  vec3 gold = mix(vec3(.59, .27, .043), vec3(.88, .57, .16), motif * .72) * (1. + .53 * gauge);
  float front = line(p.y - ${f(END.z - .25)}, .19, px);
  float binding = stitchDash(vec2((p.y - ${f(END.z - .62)}) * 4.3, p.x * 2.6));
  gold = mix(gold, vec3(.90, .84, .66), max(front, binding * .7));
  grass = mix(grass, gold, home);
  float depth = 1. - bare, rim = depth * bare * 4.;
  vec3 n = normalize(vec3((wide.g - .5) * .29 + slope.x * 1.3 * depth, 1., (wide.b - .5) * .29 + slope.y * 1.3 * depth));
  vec3 snow = mix(vec3(.34, .46, .66), vec3(.59, .68, .80), smoothstep(.25, .75, wide.r));
  float fairRow = abs(fract((p.y + 2.25) / 4.5) - .5);
  snow = mix(snow, vec3(.18, .35, .43), fieldMark * smoothstep(.38, .45, fairRow) * .57);
  snow *= .95 + .20 * g.g + .56 * gauge;
  vec3 albedo = mix(grass, snow, depth) * (1. - .28 * rim * (1. - g.r));
  float sun = plan.r; vec3 light = shadeLight(vW, n) - uKeyColor * max((dot(n, uKey) + .18) / 1.18, 0.) * (1. - mix(.16, 1., sun)); light *= (1. - .35 * plan.g) * mix(1., .55, smoothstep(17., 25., r));
  // Four pools of light, one from each tower.
  light *= .84 + .26 * (1. - smoothstep(2., 9., length(abs(p) - vec2(6.5, 4.5))));
  vec3 col = albedo * light;
  col += home * vec3(1., .56, .10) * (.04 + uHome * (.30 + .14 * sin(uTime * 5. + p.x * .4)) + uCheer * .35) * (.82 + .33 * g.g);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const CELLS = 64;
export function createFloor(grain: Texture, spec: WorldSpec, low: boolean) {
  const side = low ? 512 : 1024, plan = paint(side, spec), data = new Uint8Array(CELLS * CELLS), deep = new Float32Array(CELLS * CELLS), trail = new DataTexture(data, CELLS, CELLS, RedFormat); trail.magFilter = trail.minFilter = LinearFilter; trail.unpackAlignment = 1; trail.needsUpdate = true;
  const m = new ShaderMaterial({ name: "knitted snow field", defines: low ? { LOW_FIELD: 1 } : {}, uniforms: { ...look, uPlan: { value: plan }, uGrain: { value: grain }, uTrail: { value: trail }, uHome: { value: 0 }, uCheer: { value: 0 } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), g = new BufferGeometry(), n = 40, p = [0, 0, 0], index: number[] = [];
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
