/** The team of Big Cheese: round biscuits with helmets who run, dive into the snow and see stars. And the piles of snowballs that lie in the way. Two draw calls. */
import { BufferAttribute, DoubleSide, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, ShaderMaterial, type BufferGeometry, type Texture } from "three";
import type { Boss, Tier, V3 } from "../../../contract.ts";
import { SHADE, look, shadeUnder } from "../../kit.ts";
import { GLITTER } from "../../worlds/snowbowl/stuff.ts";
import { WOOL } from "../../worlds/snowbowl/wool.ts";
import { Sewing, dye, type Style } from "../../worlds/felt/shape.ts";

/** What a surface is made of. A leg or an arm has its side as `extra`: 1 his left, -1 his right. */
const DOUGH = 0, CHIP = 1, SHELL = 2, METAL = 3, LEG = 4, ARM = 5, SNOW = 6, STAR = 7, HIP = 0.44, JOINT = 1.02, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const PLUM = dye("#6a2f8f"), CREAM = dye("#f1e6d0"), BAKED = dye("#c98540"), CHOCO = dye("#3a1c10"), put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z);
const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
function ball(on: Sewing, at: Matrix4, n: number, style: Style, x: number, y = x, z = x): void { on.place(at, false).surface(n, Math.ceil(n * 0.6), (u, v) => { const a = u * 6.2832, b = (v - 0.5) * Math.PI; return { p: [Math.cos(a) * Math.cos(b) * x, Math.sin(b) * y, Math.sin(a) * Math.cos(b) * z], m: [u, v] }; }, style); }
/** Upright like a coin, with a bite at its side. */
function biscuit(fine: boolean): BufferGeometry {
  const on = new Sewing(), n = fine ? 44 : 22, edge = (a: number) => { const d = Math.hypot(Math.cos(a) * 0.68 - 0.78, Math.sin(a) * 0.68 + 0.10); return 0.68 * (1 + 0.022 * Math.sin(a * 13)) - (d < 0.30 ? Math.sqrt(0.09 - d * d) * 0.62 : 0); };
  const line: [number, number][] = [[0, 0.17], [0.55, 0.18], [0.90, 0.15], [1, 0.05], [1, -0.05], [0.90, -0.15], [0.5, -0.17], [0, -0.17]];
  on.place(put(0, 1.02, 0), false).surface(n, line.length - 1, (u, v) => { const a = u * 6.2832, i = Math.min(line.length - 2, Math.floor(v * (line.length - 1))), q = v * (line.length - 1) - i, r = line[i][0] + (line[i + 1][0] - line[i][0]) * q, z = line[i][1] + (line[i + 1][1] - line[i][1]) * q; return { p: [Math.cos(a) * edge(a) * r, Math.sin(a) * edge(a) * r, z], m: [Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68] }; }, of(DOUGH, BAKED));
  for (const [x, y, r] of [[-0.44, -0.16, 0.085], [0.40, -0.36, 0.075], [-0.24, -0.46, 0.08], [0.05, -0.55, 0.06], [-0.55, 0.12, 0.06]]) { ball(on, put(x, 1.02 + y, 0.16), fine ? 8 : 5, of(CHIP, CHOCO), r, r, r * 0.6); if (fine) ball(on, put(-x, 1.02 + y, -0.16), 7, of(CHIP, CHOCO), r, r, r * 0.6); }
  // Helmet with a bar.
  on.place(put(0, 1.38, 0), false).surface(fine ? 22 : 13, fine ? 8 : 5, (u, v) => { const a = u * 6.2832, low = -0.12 + 0.16 * Math.max(0, Math.sin(a)), b = Math.asin(low / 0.5) * (1 - v) + 1.5708 * v; return { p: [Math.cos(a) * Math.cos(b) * 0.66, Math.sin(b) * 0.52, Math.sin(a) * Math.cos(b) * 0.46], m: [u, v] }; }, of(SHELL, PLUM)).tube([[-0.62, -0.06, 0.1], [-0.40, -0.36, 0.40], [0, -0.40, 0.48], [0.40, -0.36, 0.40], [0.62, -0.06, 0.1]], 0.036, 5, of(METAL, CREAM));
  ball(on, put(0, 1.92, -.04), fine ? 10 : 6, of(SHELL, CREAM), .13, .13, .13);
  for (const f of [1, -1]) { on.place(new Matrix4(), false).tube([[f * 0.26, HIP + 0.02, 0], [f * 0.27, 0.14, 0]], 0.085, fine ? 8 : 5, of(LEG, PLUM, f)); ball(on, put(f * 0.28, 0.12, 0.08), fine ? 10 : 7, of(LEG, CHOCO, f), 0.15, 0.12, 0.26); on.place(new Matrix4(), false).tube([[f * 0.62, JOINT, 0], [f * 0.76, JOINT - 0.24, 0.02], [f * 0.78, JOINT - 0.44, 0.06]], 0.066, fine ? 7 : 5, of(ARM, BAKED, f)); ball(on, put(f * 0.78, JOINT - 0.52, 0.07), fine ? 9 : 6, of(ARM, CREAM, f), 0.15); }
  // Three stars over his head, only while he is dizzy.
  for (let i = 0; i < 3; i++) { const a = i * 2.094; on.place(put(Math.cos(a) * 0.62, 2.12, Math.sin(a) * 0.62), false).surface(10, 1, (u, v) => { const q = u * 6.2832 + 1.5708, r = (Math.round(u * 10) % 2 ? 0.08 : 0.19) * v; return { p: [Math.cos(q) * r, Math.sin(q) * r, (1 - v) * 0.05], m: [u, v] }; }, of(STAR, [1, 0.72, 0.18]), [0, 0, -1]); }
  return on.done();
}
function pile(fine: boolean): BufferGeometry {
  const on = new Sewing(), n = fine ? 16 : 9, white = dye("#e8eefa"); for (const [x, y, z, r] of [[0.55, 0.42, 0.42, 0.56], [-0.58, 0.40, 0.38, 0.54], [0.02, 0.42, -0.62, 0.58], [0.62, 0.36, -0.42, 0.44], [-0.66, 0.34, -0.36, 0.42], [0, 0.40, 0.68, 0.46], [0.02, 1.08, 0.05, 0.60], [0.05, 1.68, 0.05, 0.36]]) ball(on, put(x, y, z), n, of(SNOW, white), r, r * 0.94, r);
  // A flag of paper on its top, so that nobody runs into it by mistake.
  on.place(put(0.05, 1.9, 0.05), false).tube([[0, 0, 0], [0.03, 0.75, 0]], 0.035, 5, of(METAL, CREAM)); on.surface(fine ? 6 : 3, 1, (u, v) => ({ p: [0.03 + 0.55 * u, 0.74 - 0.38 * v * (1 - u) - 0.19 * u, 0.06 * Math.sin(u * 6)], m: [u, v] }), of(SHELL, PLUM), [0, 0, 5], true); return on.done();
}
/** iAt: place and turn. iPose: beat of the legs, how much they run, how far he leans forward (1.5 lies), size. iMood: arms up (0 down, 1.5 forward, 3 up), 0 awake / 1 dizzy / 2 asleep, tip, squash. */
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint, iAt, iPose, iMood; varying vec3 vW, vN; varying vec2 vM; varying vec4 vTint; varying float vIs, vMood; uniform float uTime;
void turn(inout vec3 p, inout vec3 n, float y, float a) { float c = cos(a), s = sin(a); p.y -= y; p.yz = vec2(c * p.y + s * p.z, -s * p.y + c * p.z); n.yz = vec2(c * n.y + s * n.z, -s * n.y + c * n.z); p.y += y; }
void main() {
  vec3 p = position, n = normal; vIs = aKind.x; vM = aMeter; vTint = aTint; vMood = iMood.y; float beat = sin(iPose.x) * iPose.y;
  if (vIs > 3.5 && vIs < 4.5) { turn(p, n, ${HIP.toFixed(2)}, beat * aKind.y * 1.05); p.y += max(0., cos(iPose.x) * aKind.y) * .16 * iPose.y; }
  else if (vIs > 4.5 && vIs < 5.5) turn(p, n, ${JOINT.toFixed(2)}, iMood.x - beat * aKind.y * .9 * step(iMood.x, .5));
  else if (vIs > 6.5) { float a = uTime * 4., c = cos(a), s = sin(a); p.xz = mat2(c, s, -s, c) * p.xz; p *= step(.5, iMood.y) * step(iMood.y, 1.5); }
  p.y += abs(cos(iPose.x)) * .10 * iPose.y; p.y *= 1. - iMood.w; p.xz *= 1. + iMood.w * .5; p.x *= 1. + .0 * beat;
  { float c = cos(iMood.z + beat * .10), s = sin(iMood.z + beat * .10); p.xy = vec2(c * p.x - s * p.y, s * p.x + c * p.y); n.xy = vec2(c * n.x - s * n.y, s * n.x + c * n.y); }
  // He leans around his feet, and when he lies he lies on the snow.
  { float c = cos(iPose.z), s = sin(iPose.z); p.yz = vec2(c * p.y - s * p.z, s * p.y + c * p.z); n.yz = vec2(c * n.y - s * n.z, s * n.y + c * n.z); p.y += abs(s) * .24; p.z -= s * .85; }
  p *= iPose.w; float a = iAt.w, c = cos(a), s = sin(a); mat3 m = mat3(c, 0., -s, 0., 1., 0., s, 0., c); vW = m * p + iAt.xyz; vN = m * n; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${GLITTER}
${WOOL}
uniform sampler2D uGrain; varying vec3 vW, vN; varying vec2 vM; varying vec4 vTint; varying float vIs, vMood;
void main() {
  shadeNear(vW); vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo = vTint.rgb, extra = vec3(0.); if (dot(n, v) < 0.) n = -n; float gloss = .4, tight = 24., edge = 1. - max(dot(n, v), 0.); edge *= edge;
  if (vIs < .5) {
    vec4 g = texture2D(uGrain, vM * .7); float r = length(vM); albedo = mix(albedo * 1.25, albedo * .60, smoothstep(.42, .70, r + (g.b - .5) * .2)) * (.72 + .5 * g.g); n = normalize(n + (g.rgb - .5) * .55); extra = albedo * .06; gloss = .25; tight = 12.;
    // Eyes under the helmet, and a mouth. Dizzy: crosses. Asleep: two lines.
    vec2 q = vec2(abs(vM.x) - .21, vM.y - .13); float px = fwidth(vM.y) + .004, white = 1. - smoothstep(-px, px, length(q * vec2(1., .82)) - .13), black = 1. - smoothstep(-px, px, length(q - vec2(-.03 * sign(vM.x) * 0., -.01)) - .062), eye = white; vec3 face_ = mix(vec3(.94, .93, .88), vec3(.02, .012, .03), black); if (q.y > .055 - abs(q.x) * .25 && vMood < .5) face_ = vec3(.36, .18, .07);
    if (vMood > 1.5) { eye = (1. - smoothstep(.016, .016 + px, abs(q.y + q.x * q.x * 3. - .02))) * step(abs(q.x), .12); face_ = vec3(.05, .02, .02); } else if (vMood > .5) { eye = max(1. - smoothstep(.022, .022 + px, abs(q.x - q.y)), 1. - smoothstep(.022, .022 + px, abs(q.x + q.y))) * step(length(q), .13); face_ = vec3(.05, .02, .02); }
    float open_ = vMood > .5 ? .06 : .045 + .015 * sin(uTime * 9.), mouth = 1. - smoothstep(-px, px, length(vec2(vM.x * (vMood > .5 ? 1. : .42), vM.y + .17 + (vMood > .5 ? 0. : vM.x * vM.x * -.6))) - open_); if (dot(normalize(vN), v) > 0. ) { albedo = mix(albedo, face_, eye); albedo = mix(albedo, vec3(.05, .015, .02), mouth); extra *= 1. - eye; } }
  else if (vIs < 1.5) { gloss = .14; tight = 9.; }
  else if (vIs < 2.5) {
    float stripe = yarn(fract(vM.x + .25) - .5, .032, .012);
    float hem = yarn(vM.y - .09, .052, .019);
    albedo = mix(albedo, vec3(.93, .79, .56), max(stripe, hem)) * (1. + .56 * stockinette(vM * vec2(22., 12.)));
    extra = albedo * .12; gloss = .11; tight = 10.;
    if (!gl_FrontFacing) albedo *= .4;
  }
  else if (vIs < 3.5) { albedo *= .83 + .22 * cos(vM.y * 2.0944 + vM.x * 12.); gloss = .15; tight = 9.; }
  else if (vIs < 5.5) { albedo *= 1. + .42 * stockinette(vM * vec2(10., 13.)); gloss = .12; tight = 9.; }
  else if (vIs < 6.5) { vec4 g = texture2D(uGrain, vW.xy * .6 + vW.z * .4); albedo *= .86 + .22 * g.g; n = normalize(n + (g.rgb - .5) * .5); extra = vec3(.9, 1., 1.25) * glitter(vW, v, 9.); gloss = .1; }
  else { extra = vTint.rgb * 1.6; }
  vec3 col = albedo * shadeLight(vW, n) * (vIs < 5.5 ? 1. : vTint.a) + extra + gloss * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), tight) * .34 + uRimColor * edge * edge * .45 * clamp(dot(n, uKey) * .75 + .5, 0., 1.);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
function crowd(shape: BufferGeometry, material: ShaderMaterial, many: number, name: string) {
  const g = new InstancedBufferGeometry(); g.index = shape.index; for (const n in shape.attributes) g.setAttribute(n, shape.attributes[n] as BufferAttribute); g.instanceCount = many;
  const all = ["iAt", "iPose", "iMood"].map((n) => { const a = new InstancedBufferAttribute(new Float32Array(many * 4), 4); a.setUsage(DynamicDrawUsage); g.setAttribute(n, a); return a; }), mesh = new Mesh(g, material); mesh.name = name; mesh.frustumCulled = false;
  return { mesh, triangles: shape.index!.count / 3, set(i: number, at: readonly number[], pose: readonly number[], mood: readonly number[]): void { [at, pose, mood].forEach((v, k) => { all[k].set(v as number[], i * 4); all[k].needsUpdate = true; }); }, dispose(): void { shape.dispose(); g.dispose(); } };
}
type Part = { pos: V3; heading: number; act: string; t: number; dur: number };
const GONE = [0, -30, 0, 0], NO = [0, 0, 0, 1e-4], CALM = [0, 0, 0, 0];
export function createCrew(tier: Tier, grain: Texture) {
  const m = new ShaderMaterial({ name: "biscuits and snow", side: DoubleSide, uniforms: { ...look, uGrain: { value: grain } }, vertexShader: VERTEX, fragmentShader: FRAGMENT }), men = crowd(biscuit(tier !== "low"), m, 3, "biscuits"), snow = crowd(pile(tier !== "low"), m, 3, "piles"), root = new Group(); root.add(men.mesh, snow.mesh); const run = [0, 0, 0], was: V3[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const crew = {
    root, triangles: (men.triangles + snow.triangles) * 3,
    /** One biscuit in a pose, for pictures. */
    set: men.set,
    frame(b: Boss | null, time: number, rest: number): void {
      const parts = (b?.parts ?? []) as Part[]; let any = false, heap = false;
      for (let i = 0; i < 3; i++) {
        const p = parts[1 + i], q = parts[4 + i]; if (!p || p.act === "none") men.set(i, GONE, NO, CALM);
        else {
          any = true; const k = clamp(p.t / Math.max(0.01, p.dur)), fast = p.act === "jog" ? clamp(p.dur / 2.4) : 0, w = was[i], d = Math.hypot(p.pos[0] - w[0], p.pos[2] - w[2]); if (d < 1.2) run[i] += d * 3.4; w[0] = p.pos[0]; w[2] = p.pos[2]; let lean = 0.10 * fast, arms = 0, mood = 0, tip = 0, squash = 0, yaw = Math.PI - p.heading, y = 0, beat = run[i], go = fast;
          if (p.act === "jog" && fast < 0.2) { beat = time * 7 + i * 2; go = 0.35; } if (p.act === "aim") { lean = 0.30 + 0.06 * Math.sin(time * 26); arms = 1.35; beat = time * 24; go = 0.45; } if (p.act === "dive") { lean = 1.35 * clamp(k * 2.2); arms = 3; y = 0.55 * Math.sin(k * Math.PI); }
          if (p.act === "down") { const up = clamp((p.t - (p.dur - 0.4)) / 0.4); lean = 1.45 * (1 - up); arms = 3 * (1 - up); beat = time * 18; go = 0.5 * (1 - up); } if (p.act === "nap") { mood = 2; lean = -0.12; tip = 0.10 * Math.sin(time * 1.6 + i); squash = 0.10 + 0.03 * Math.sin(time * 2.2 + i); }
          if (p.act === "conk") { const up = clamp((p.t - (p.dur - 0.5)) / 0.5); mood = up > 0.5 ? 0 : 1; const spin = clamp(p.t / 0.5); yaw += spin * 12.566; lean = -1.45 * clamp((p.t - 0.25) / 0.25) * (1 - up); arms = 2.4; y = 0.9 * Math.sin(spin * Math.PI); }
          men.set(i, [p.pos[0], y, p.pos[2], yaw], [beat, go, lean, 1.08], [arms, mood, tip, squash]); shadeUnder(p.pos, 0.75);
        }
        if (!q || q.act === "none") { snow.set(i, GONE, NO, CALM); continue; } heap = true; const k = clamp(q.t / Math.max(0.01, q.dur)), s = q.act === "rise" ? 1 - Math.exp(-6 * k) * Math.cos(k * 11) : q.act === "puff" ? 1 - k : 1; snow.set(i, [q.pos[0], 0, q.pos[2], i * 2.1], [0, 0, 0, Math.max(0.02, s)], [0, 0, 0, q.act === "puff" ? k * 0.7 : 0]); shadeUnder(q.pos, 1.15 * s);
      }
      men.mesh.visible = any; snow.mesh.visible = heap; void rest;
    },
    dispose(): void { men.dispose(); snow.dispose(); m.dispose(); },
  };
  return crew;
}
