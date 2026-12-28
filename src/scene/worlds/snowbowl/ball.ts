/**
 * The football of the waves and of Big Cheese (sim/bosses/cheese-ball.ts), and what lies on the snow for it: the golden ring where it comes down, with the shade of the ball in it, golden arrows from who carries it to the end zone, and a halo while it lies there.
 * Two draw calls, and the snow and gold paper that fly.
 */
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, Group, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Vector4, type Texture } from "three";
import type { GameEvent, GameState, Tier, V3 } from "../../../contract.ts";
import { END } from "../../../worlds/snowbowl.ts";
import { CATCH } from "../../../sim/bosses/cheese-ball.ts";
import { Bits } from "../../bosses/word/bits.ts";
import { SHADE, look, shadeUnder } from "../../kit.ts";
import { Sewing, dye } from "../felt/shape.ts";
import { WOOL } from "./wool.ts";

const FELT = 0, LACE = 1, BAND = 2, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** Lies along x, 0.62 from its middle to its tip. */
export function shapeBall(fine: boolean): BufferGeometry {
  const on = new Sewing(), n = fine ? 22 : 12, id = new Matrix4(), rad = (x: number) => 0.40 * Math.max(0, 1 - Math.abs(x / 0.62) ** 1.9) ** 0.82; on.place(id, false).surface(n, fine ? 20 : 12, (u, v) => { const a = u * 6.2832, x = (v - 0.5) * 1.24, r = rad(x); return { p: [x, Math.cos(a) * r, Math.sin(a) * r], m: [u, x] }; }, { is: FELT, dye: dye("#a2521f") });
  const over = (x: number, q: number): V3 => [x, Math.cos(q) * (rad(x) + 0.012), Math.sin(q) * (rad(x) + 0.012)]; on.tube([-0.24, -0.12, 0, 0.12, 0.24].map((x) => over(x, 0)), 0.026, 5, { is: LACE, dye: [0.93, 0.92, 0.86] }); for (const x of fine ? [-0.2, -0.1, 0, 0.1, 0.2] : [-0.16, 0, 0.16]) on.tube([-0.22, 0, 0.22].map((q) => over(x, q)), 0.024, 4, { is: LACE, dye: [0.93, 0.92, 0.86] });
  for (const f of [1, -1]) on.surface(n, 1, (u, v) => { const a = u * 6.2832, x = f * (0.36 + 0.07 * v), r = rad(x) + 0.008; return { p: [x, Math.cos(a) * r, Math.sin(a) * r], m: [u, v] }; }, { is: BAND, dye: [0.93, 0.92, 0.86] }); return on.done();
}
export const ballMaterial = (grain: Texture) => new ShaderMaterial({ name: "football", side: DoubleSide, uniforms: { ...look, uGrain: { value: grain }, uAt: { value: new Matrix4() }, uShine: { value: 0 } }, vertexShader: `attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform mat4 uAt; varying vec3 vW, vN; varying vec2 vM; varying vec4 vTint; varying float vIs; void main() { vec4 w = uAt * vec4(position, 1.); vW = w.xyz; vN = mat3(uAt) * normal; vM = aMeter; vTint = aTint; vIs = aKind.x; gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: `
#define SHADE_FRAGMENT
${SHADE}
${WOOL}
uniform sampler2D uGrain; uniform float uShine; varying vec3 vW, vN; varying vec2 vM; varying vec4 vTint; varying float vIs;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo = vTint.rgb; if (dot(n, v) < 0.) n = -n; float edge = 1. - max(dot(n, v), 0.); edge *= edge; vec4 g = texture2D(uGrain, vM * vec2(2., 3.));
  if (vIs < .5) {
    float seam = yarn(fract(vM.x * 4. + .5) - .5, .058, .021);
    float thread = stitchDash(vec2((abs(fract(vM.x * 4. + .5) - .5) - .09) * 4.3, vM.y * 17.));
    albedo *= (.79 + .39 * g.g) * (1. - .39 * seam);
    albedo = mix(albedo, vec3(.96, .72, .46), thread * .55);
  } else {
    albedo *= .93 + .45 * stockinette(vM * vec2(16., 12.));
  }
  vec3 col = albedo * shadeLight(vW, n) + .13 * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 9.) * .34 + vec3(1.4, .86, .24) * edge * uShine + uRimColor * edge * .25;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
/** Three flat pieces: 0 the ring, 1 the arrows, 2 the halo. */
const FLAT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform vec4 uRing, uRun, uHalo; varying vec2 vAt; varying float vIs; varying vec3 vW;
void main() {
  vec3 gold = vec3(1.5, .93, .20); float a = 0.; vec3 col = gold; float px = length(fwidth(vAt)) * .7;
  if (vIs < .5) {
    // uRing.z: how much of it is there. uRing.w: how near the ball is, 0 to 1. A thick ring with eight teeth that run around, and it fills up.
    float r = length(vAt), q = atan(vAt.x, vAt.y), R = ${CATCH.r.toFixed(2)}, w = .17 + .05 * sin(uTime * 7.); a = 1. - smoothstep(w - px, w + px, abs(r - R + .2)); float t = abs(fract(q * 1.2732 + uTime * .55) - .5) * 2.; a = max(a, (1. - smoothstep(.34 - px * 3., .34 + px * 3., t + (R - .35 - r) * 1.1)) * step(r, R - .3) * step(R - .95, r) * .95);
    float in_ = R * (1. - uRing.w); a = max(a, (1. - smoothstep(.07, .07 + px, abs(r - in_ - .3))) * .85); a = max(a, .24 * step(r, R - .2)); a *= uRing.z; float shade = (1. - smoothstep(.15, .30 + .5 * (1. - uRing.w), r)) * .75; if (shade > a * .8) { col = vec3(.03, .04, .10); a = shade * uRing.z; } }
  else if (vIs < 1.5) {
    // Arrows that run to the end zone.
    float y = vAt.y * uRun.w, m = fract(y / 2.6 - uTime * 1.3) * 2.6, x = abs(vAt.x), h = m - .35 - (1.6 - x) * .72; px = min(px, .3); a = smoothstep(-px, px, h) * (1. - smoothstep(.72 - px, .72 + px, h)) * (1. - smoothstep(1.55 - px, 1.55 + px, x)); a = max(a, .20 * (1. - smoothstep(1.7, 1.8, x))); a *= uRun.z * smoothstep(.2, 1.4, y) * (1. - smoothstep(uRun.w - .6, uRun.w, y)); }
  else { float r = length(vAt), q = atan(vAt.x, vAt.y) + uTime * .5; a = (.5 + .5 * smoothstep(.2, .6, abs(sin(q * 4.)))) * smoothstep(1.35, .5, r) * smoothstep(.30, .7, r) * uHalo.z * (.75 + .25 * sin(uTime * 5.)); }
  if (a < .01) discard; gl_FragColor = vec4(shadeFinish(col, vW), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // Last, because on low the colors are mixed on the canvas itself.
  gl_FragColor.rgb *= a;
}`;
const FLAT_VERTEX = /* glsl */ `
uniform vec4 uRing, uRun, uHalo; attribute float aIs; varying vec2 vAt; varying float vIs; varying vec3 vW;
void main() { vIs = aIs; vec2 p = position.xz; vec3 w; float on;
  if (aIs < .5) { vAt = p * 2.8; w = vec3(uRing.x + vAt.x, .045, uRing.y + vAt.y); on = uRing.z; }
  else if (aIs < 1.5) { vAt = vec2(p.x * 1.85, p.y * .5 + .5); w = vec3(uRun.x + vAt.x, .05, uRun.y - vAt.y * uRun.w); on = uRun.z; }
  else { vAt = p * 1.6; w = vec3(uHalo.x + vAt.x, .04, uHalo.y + vAt.y); on = uHalo.z; }
  vW = w; gl_Position = on > .01 ? projectionMatrix * viewMatrix * vec4(w, 1.) : vec4(2., 2., 2., 1.); }`;

type Part = { pos: V3; heading: number; act: string; t: number; dur: number };
export function createBall(tier: Tier, grain: Texture) {
  const root = new Group(), low = tier === "low", g = shapeBall(!low), m = ballMaterial(grain), ball = new Mesh(g, m), at = m.uniforms.uAt.value as Matrix4, bits = new Bits(low ? 26 : 64, ["#e9f0fb", "#cdd9ef", "#ffc83a", "#f7f4ee", "#ffb020"], false, 0.3); ball.frustumCulled = false; ball.name = "football"; bits.mesh.name = "snow and gold";
  const p: number[] = [], is: number[] = [], index: number[] = []; for (let k = 0; k < 3; k++) { const b = p.length / 3; for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(x, 0, z); is.push(k); } index.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const fg = new BufferGeometry(); fg.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); fg.setAttribute("aIs", new BufferAttribute(new Float32Array(is), 1)); fg.setIndex(index);
  const uRing = { value: new Vector4() }, uRun = { value: new Vector4(0, 0, 0, 1) }, uHalo = { value: new Vector4() }, fm = new ShaderMaterial({ name: "signs on the snow", side: DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { ...look, uRing, uRun, uHalo }, vertexShader: FLAT_VERTEX, fragmentShader: FLAT }), flat = new Mesh(fg, fm); flat.name = "signs"; flat.frustumCulled = false; flat.renderOrder = 2; root.add(ball, flat, bits.mesh);
  const last: V3 = [0, 0, 0], was: V3 = [0, 0, 0], m4 = new Matrix4(); let clock = -1, spin = 0, ring = 0, run = 0, home = 0;
  return {
    root, bits, /** 0 to 1: somebody is on the way with it. */ get home() { return home; },
    frame(dt: number, state: GameState, events: GameEvent[], alpha: number, time: number): void {
      bits.frame(dt); const b = state.boss?.id === "cheese" && state.phase !== "wave" ? state.boss : null, x: Record<string, number> | undefined = b ? b.x : state.idea?.x, part: Part | undefined = b ? b.parts?.[0] : state.idea?.parts?.[0], on = !!part && !!x && part.act !== "none" && ("gox" in x); ball.visible = on;
      for (const e of events) if (e.type === "boss") { const [ex, , ez] = e.pos; if (e.what === "touchdown") { bits.burst(1, ex, 1.6, ez, low ? 12 : 26, 5.5, 8, 0.20, 2.2, 5); bits.burst(0, ex, 0.2, ez, low ? 7 : 18, 4.5, 4.5, 0.22, 1.2, 2); } if (e.what === "land" || e.what === "dive" || e.what === "tackle" || e.what === "conk") bits.burst(0, ex, 0.2, ez, low ? 5 : 11, 3, 3.4, 0.19, 1, 2); if (e.what === "puff" || e.what === "thud") bits.burst(0, ex, 0.5, ez, low ? 9 : 22, 4.6, 5, 0.30, 1.4, 2); }
      const held = on && part!.act === "held", falls = on && part!.act === "air", ringOn = !!b && b.x.ring > 0; ring += ((ringOn ? 1 : 0) - ring) * Math.min(1, dt * 9); run += ((held ? 1 : 0) - run) * Math.min(1, dt * 7); home = run;
      if (ringOn) uRing.value.set(b!.x.gox, b!.x.goz, ring, falls ? clamp(part!.t / part!.dur) : 0); else uRing.value.z = ring;
      if (!on) { uRun.value.z = uHalo.value.z = 0; clock = -1; return; }
      const q = part!; if (clock < 0) { last[0] = was[0] = q.pos[0]; last[1] = was[1] = q.pos[1]; last[2] = was[2] = q.pos[2]; } if (state.time !== clock) { for (const i of [0, 1, 2]) { was[i] = last[i]; last[i] = q.pos[i]; } if (Math.hypot(last[0] - was[0], last[2] - was[2]) > 1.2) for (const i of [0, 1, 2]) was[i] = last[i]; clock = state.time; }
      const [px, py, pz] = [0, 1, 2].map((i) => was[i] + (last[i] - was[i]) * alpha), carrier = held ? state.units.find((u) => u.id === x!.who) : undefined;
      let size = 1.12, tip = 0, yaw = Math.PI / 2 - q.heading, roll = 0;
      if (q.act === "air" || q.act === "pop" || q.act === "spike") { spin += dt * 13; roll = spin; tip = q.act === "air" ? Math.cos(clamp(q.t / q.dur) * Math.PI) * 0.6 : spin * 0.7; yaw = q.act === "air" ? -Math.atan2(x!.goz - x!.fz, x!.gox - x!.fx) : spin * 0.4; } else if (q.act === "loose") { tip = 0.12 * Math.sin(time * 3); yaw = 0.6 + time * 0.7; size = 1.2 + 0.07 * Math.sin(time * 5); } else if (held) { yaw = Math.PI - (carrier?.heading ?? 0); roll = 0; tip = 0.08 * Math.sin(time * 9); }
      at.makeRotationY(yaw).multiply(m4.makeRotationZ(tip)).multiply(m4.makeRotationX(roll)).scale({ x: size, y: size, z: size } as never).setPosition(px, py + (q.act === "loose" ? 0.12 + 0.10 * Math.abs(Math.sin(time * 2.6)) : 0), pz); m.uniforms.uShine.value = q.act === "loose" || held ? 0.7 + 0.3 * Math.sin(time * 5) : q.act === "air" ? 0.9 : 0;
      if (q.act !== "hand") shadeUnder([px, 0, pz], 0.5, held ? 0 : 0.8);
      uHalo.value.set(px, pz, q.act === "loose" ? 1 : 0, 0); const long = Math.max(0.1, pz - END.z - 0.2); uRun.value.set(clamp(px, -8.4, 8.4), pz, held && long > 2 ? run : 0, long);
    },
    dispose(): void { g.dispose(); m.dispose(); fg.dispose(); fm.dispose(); bits.dispose(); },
  };
}
export type Ball = ReturnType<typeof createBall>;
