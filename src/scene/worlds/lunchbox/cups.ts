/**
 * The four baking cups and the big crumbs that belong into them, the same in the waves and at the boss (sim/bosses/nugget-cups.ts says what their acts mean), and the peas that fly.
 * A cup is somebody: the hole is its mouth, and its eyes follow the crumb. One draw call for all of it.
 */
import { Matrix4, Mesh, Quaternion, Euler, Vector3, Vector4, type BufferGeometry, type Texture } from "three";
import type { GameEvent, GameState, V3 } from "../../../contract.ts";
import { shadeUnder } from "../../kit.ts";
import { Bits } from "../../bosses/word/bits.ts";
import { Kiln, put, round } from "../songland/kiln.ts";
import { food, STUFF, vec } from "./food.ts";
import { OUTLINES, RING, scaled } from "./shapes.ts";

/** Colors of the cups, in the order of the shapes. */
export const CUP = ["#38a7f0", "#a071e8", "#35c08a", "#f58ab8"];
export const CRUST = { color: "#e59a35", over: "#ffd98a", kind: STUFF.crispy };
const N = 4, PEAS = 3, BONES = 2 * N + PEAS, BIG = 1.55, MID = 1.2, TILT = 40 * Math.PI / 180, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** One big crumb of the crust, puffy on both sides. */
export function crumb(on: Kiln, i: number, k: number, bone: number, fine: boolean): void {
  const g = { ...CRUST, bone }, deep = 0.42 * k;
  if (i === 1) { const r = 0.355 * k; on.roll(Array.from({ length: 12 }, (_, j): V3 => { const a = j / 12 * Math.PI * 2; return [Math.sin(a) * r, Math.cos(a) * r, 0]; }), () => 0.165 * k, g, fine ? 26 : 14, fine ? 10 : 6, true); return; }
  const line = OUTLINES(fine)[i], soft = [0.05, 0, 0.055, 0.075][i] * k; on.place(put(0, 0, deep / 4)).cut(scaled(line, k), deep / 2, g, soft, false); on.place(put(0, 0, -deep / 4, Math.PI)).cut(scaled(line, k, true), deep / 2, g, soft, false); on.place();
}
/** The hole of shape i with its rim, on a plate that looks to +z. */
export function hole(on: Kiln, i: number, k: number, color: string, bone: number, free: number, fine: boolean): void {
  const dark = { color: "#1b0f2a", kind: STUFF.hole, bone, free }, rim = { color: "#fff7e4", over: color, kind: STUFF.rim, bone, free }, line = scaled(OUTLINES(fine)[i], i === 2 ? k * 0.92 : k); on.cut(line, 0.02, dark, 0.004, false);
  on.roll(line.map(([x, y]): V3 => [x, y, 0.01]), () => 0.055, rim, fine ? line.length * 2 : line.length, fine ? 6 : 4, true); if (i === 1) { on.ball([0, 0, 0.02], [RING * k, RING * k, 0.09], { color, bone }, fine ? 20 : 12, fine ? 8 : 5); on.roll(scaled(OUTLINES(false)[1], RING * 2 * k).map(([x, y]): V3 => [x, y, 0.02]), () => 0.04, rim, fine ? 20 : 12, 4, true); }
}
const EYES = [-0.44, 0.44], EYE = 0.36;
function build(low: boolean): BufferGeometry {
  const on = new Kiln(), fine = !low, n = (k: number) => (low ? Math.round(k * 0.48) : k);
  for (let i = 0; i < N; i++) { on.place(); crumb(on, i, BIG, i, fine); }
  for (let i = 0; i < N; i++) {
    const bone = N + i, color = CUP[i], g = { color, bone }; on.place(put(0, MID, 0, 0, 1, Math.PI / 2 - TILT));
    // The paper folds of a baking cup: its side goes in and out.
    const waves = low ? 12 : 18, turn = waves * (low ? 2 : 4), side = new Kiln(); void side; const wall: [number, number][] = [[0.001, -1.0], [0.74, -1.0], [0.82, -0.92], [1.0, -0.45], [1.2, 0.02], [1.3, 0.1], [1.31, 0.2], [1.2, 0.26], [1.12, 0.2], [1.1, 0.1]];
    on.wheel([0, 0, 0], wall, { ...g, free: 100 + waves }, turn); on.wheel([0, 0, 0], [[1.14, 0.12], [0.6, 0.15], [0.001, 0.155]], g, n(28));
    on.place(put(0, MID + 0.16 * Math.sin(TILT) + 0.01, 0.16 * Math.cos(TILT), 0, 1, -TILT)); hole(on, i, BIG * 1.1, color, bone, i, fine);
    // Eyes on the upper rim, like a frog, and two feet.
    EYES.forEach((x, k) => { on.place(put(x, MID + 0.98, -0.62)); on.ball([0, 0, -0.03], [EYE + 0.05, EYE + 0.05, EYE], g, n(16), n(10)); on.ball([0, 0, 0.04], [EYE, EYE, EYE], { color: "#ffffff", over: color, kind: STUFF.eye, bone, free: i * 2 + k }, n(18), n(12)); });
    on.place(); for (const s of [1, -1]) on.ball([s * 0.42, 0.12, 0.42], [0.27, 0.15, 0.38], g, n(12), n(7), 2.4);
  }
  for (let i = 0; i < PEAS; i++) { on.place(); on.ball([0, 0, 0], [0.3, 0.3, 0.3], { color: "#7ed03a", over: "#d8ff90", kind: STUFF.wet, bone: 2 * N + i }, n(14), n(9)); }
  return on.done();
}
const HEAD = `uniform vec4 uCup[${N}]; uniform vec4 uGaze[${N}]; varying float vFree;`;
/** The side of a cup is folded: `free` above 100 says how often. */
const MAIN = `vFree = aHow.z; if (vFree > 100.5) { float a = atan(p.x, dot(p - vec3(0., ${MID.toFixed(2)}, 0.), vec3(0., ${(-Math.sin(TILT)).toFixed(4)}, ${Math.cos(TILT).toFixed(4)}))); }`;
/** uCup: how much it is meant, how far its eyes are shut, how full its mouth is, how bright. uGaze: x, y of the eyes. */
const SURFACE = /* glsl */ `
  int cup = int(vHow.x + .5) - ${N}; vec4 me = cup >= 0 && cup < ${N} ? uCup[cup] : vec4(0.);
  if (kind == ${STUFF.plain} && vFree > 100.5) { vec3 q = vR - vec3(0., ${MID.toFixed(2)}, 0.); float a = atan(q.x, dot(q, vec3(0., ${(-Math.sin(TILT)).toFixed(4)}, ${Math.cos(TILT).toFixed(4)}))), up = dot(q, vec3(0., ${Math.cos(TILT).toFixed(4)}, ${Math.sin(TILT).toFixed(4)})), on = smoothstep(.06, -.1, up), f = cos(a * (vFree - 100.)); col *= 1. - .34 * on * smoothstep(.2, -1., f); n = bump(n, f * .05 * on); wet = .8; tight = 30.; }
  else if (kind == ${STUFF.plain}) { wet = .8; tight = 30.; col *= 1. + .25 * me.x; }
  else if (kind == ${STUFF.hole}) { vec3 e = normalize(v + vec3(0., 0., 0.)); float deep = clamp(.5 + .5 * dot(vR.xy, vec2(0., 1.)) , 0., 1.); col = mix(${vec("#160a24")}, ${vec("#54306e")}, smoothstep(${(MID + 0.75).toFixed(2)}, ${(MID - 0.5).toFixed(2)}, vR.y) * .8); wet = .05; glow += vec3(.55, .30, .75) * me.x * (.10 + .05 * sin(uTime * 9.)); }
  else if (kind == ${STUFF.rim}) { col = mix(col, vec3(1., .72, .12), me.x); glow += vec3(1., .66, .12) * me.x * (.9 + .4 * sin(uTime * 9.)); wet = .6; }
  else if (kind == ${STUFF.eye}) {
    vec3 q = normalize(vR - vec3(mod(vFree, 2.) < .5 ? ${EYES[0].toFixed(2)} : ${EYES[1].toFixed(2)}, ${(MID + 0.98).toFixed(2)}, -.58)); vec3 g = normalize(vec3(uGaze[cup].xy, 1.)); float d = distance(q, g), w = fwidth(d) + .004; col = vec3(.97, .96, .93); col = mix(col, vec3(.05, .03, .09), 1. - smoothstep(.52 - w, .52 + w, d)); vec3 lamp = normalize(g + vec3(-.2, .28, 0.)); glow += vec3(.95) * (1. - smoothstep(.15 - w, .15 + w, distance(q, lamp)));
    float lid = mix(1.1, -1.1, me.y), l = fwidth(q.y) + .01, shut = smoothstep(lid - l, lid + l, q.y); col = mix(col, two, shut); glow *= 1. - shut; col *= 1. - .6 * me.y * (1. - smoothstep(.04, .10, abs(q.y + .10 + .35 * q.x * q.x))) * step(.5, me.y); wet = mix(1.4, .7, shut); tight = 80.;
  }`;

export function createCups(surface: Texture, low: boolean) {
  const bones = Array.from({ length: BONES }, () => new Matrix4()), looks = Array.from({ length: N }, () => new Vector4()), gaze = Array.from({ length: N }, () => new Vector4()), shown = new Array(N).fill(0) as number[], tick = new Array(N).fill(0) as number[];
  const g = build(low), m = food(surface, { name: "cups", bones: BONES, uniforms: { uBone: { value: bones }, uCup: { value: looks }, uGaze: { value: gaze } }, head: HEAD, headF: HEAD, main: MAIN, surface: SURFACE, tile: 1.5 }), mesh = new Mesh(g, m), bits = new Bits(low ? 34 : 60, ["#d98a35", "#f0bb62", "#b8691f", "#8fd63f"], false, 0.3); mesh.name = "cups"; mesh.frustumCulled = false;
  const q = new Quaternion(), e = new Euler(0, 0, 0, "YXZ"), at = new Vector3(), size = new Vector3(), away = () => at.set(0, -20, 0); const set = (i: number, x: number, y: number, z: number, yaw: number, pitch: number, roll: number, sx: number, sy = sx, sz = sx) => { bones[i].compose(at.set(x, y, z), q.setFromEuler(e.set(pitch, yaw, roll)), size.set(sx, sy, sz)); }, hide = (i: number) => { bones[i].compose(away(), q.identity(), size.set(0.001, 0.001, 0.001)); };
  for (let i = 0; i < BONES; i++) hide(i);
  return {
    mesh, bits: bits.mesh,
    frame(dt: number, state: GameState, events: readonly GameEvent[], time: number, eye: { x: number; y: number; z: number }): void {
      bits.frame(dt); const boss = state.boss?.id === "nugget" ? state.boss : null, idea = boss ? null : state.idea, from = boss ?? idea, /* In the two pictures at the jail nothing of the game stands around. */ poster = state.phase === "won" || (state.sorry?.t ?? 0) > 0.7, parts = poster ? undefined : from?.parts, held = (from?.x.held ?? 0) - 1, aim = (from?.x.aim ?? 0) - 1, tell = !!from?.x.tell, near = 1 - Math.exp(-dt * 14);
      for (const ev of events) if (ev.type === "boss") { const [x, y, z] = ev.pos; if (ev.what === "land") bits.burst(0, x, 0.25, z, low ? 5 : 9, 2.6, 2.6, 0.10, 0.8, 3); else if (ev.what === "fits") bits.burst(0, x, 1.6, z, low ? 8 : 14, 2.6, 5, 0.12, 0.9, 3); else if (ev.what === "spit" || ev.what === "lost") bits.burst(0, x, 1.2, z, low ? 5 : 8, 2, 3.4, 0.1, 0.8, 3); else if (ev.what === "peas" || ev.what === "bonk" || ev.what === "splat") bits.burst(0, x, ev.what === "peas" ? 1.6 : 0.6, z, low ? 5 : 9, 3, 3, 0.11, 0.7, 4); }
      const look = held >= 0 && parts ? parts[held].pos : null;
      for (let i = 0; i < N; i++) {
        const p = parts?.[i], c = parts?.[N + i];
        if (!p || p.act === "none" || p.act === "chew") { hide(i); shown[i] = 0; } else {
          const [x, y, z] = p.pos, toEye = Math.atan2(eye.x - x, eye.z - z); shown[i] = Math.min(1, shown[i] + dt * 5);
          if (p.act === "lies") { const h = 0.95 + 0.10 * Math.sin(time * 3.2 + i * 1.7), pop = 1 + 0.35 * Math.exp(-p.t * 7) * Math.sin(p.t * 22); set(i, x, h, z, toEye + 0.35 * Math.sin(time * 1.5 + i), -0.22, 0.07 * Math.sin(time * 2.3 + i), 1, pop, 1); shadeUnder([x, 0, z], 0.7, 0.8); }
          else if (p.act === "in") { const k = soft(p.t * 4), wob = Math.exp(-p.t * 4) * Math.sin(p.t * 24) * 0.12, cy = c?.pos[1] ?? 0; set(i, x, cy + MID + 0.2 * Math.sin(TILT), z + 0.2 * Math.cos(TILT), 0, -TILT, wob, 1.04, 1.04, 1 - 0.35 * k); }
          else if (p.act === "held" || p.act === "brought") { const grow = p.act === "held" ? 0.52 + 0.48 * (1 - soft(p.t * 5)) : 0.7; set(i, x, y + 0.02 + 0.04 * Math.sin(time * 7), z, toEye, -0.1, 0.10 * Math.sin(time * 5), grow); }
          else { const k = p.act === "fly" ? soft(p.t / Math.max(0.01, p.dur)) : 0; set(i, x, y + 0.5 * (1 - k), z, p.act === "fly" ? toEye * (1 - k) : toEye, -TILT * k, p.act === "fly" ? Math.PI * 2 * soft(p.t / Math.max(0.01, p.dur)) : p.t * 9, p.act === "out" ? 0.4 + 0.6 * soft(p.t * 3) : p.act === "fly" ? 0.52 + 0.52 * k : 1); }
        }
        const b = N + i; if (!c || c.act === "none") { hide(b); looks[i].set(0, 0, 0, 0); continue; }
        const [x, y, z] = c.pos, k = clamp(c.t / Math.max(0.01, c.dur)), me = aim === i ? 1 : 0, mine = tell && held === i; tick[i] += dt; let tall = 1 + 0.015 * Math.sin(time * 3 + i), up = 0, roll = 0, all = 1, shut = (time * 0.31 + i * 0.27) % 1 > 0.965 ? 1 : 0;
        if (c.act === "up") { all = soft(k * 1.6); up = 1.1 * Math.sin(Math.PI * clamp(k * 1.05)); tall = 1 + 0.25 * Math.sin(k * 9) * (1 - k); }
        else if (c.act === "hop") tall = 1 + 0.22 * Math.sin(Math.PI * k) - 0.3 * Math.exp(-((1 - k) ** 2) * 200);
        else if (c.act === "chew") { tall = 1 + 0.14 * Math.sin(c.t * 24); roll = 0.10 * Math.sin(c.t * 12); shut = 0.35; }
        else if (c.act === "spit") { tall = 1.28 - 0.4 * soft(k * 3) + 0.12 * k; shut = 1; }
        else if (c.act === "full") { const h = Math.exp(-c.t * 2.2); tall = 1 + 0.26 * h * Math.sin(c.t * 17); up = 0.7 * h * Math.abs(Math.sin(c.t * 9)); roll = 0.05 * Math.sin(time * 2.4 + i); shut = 1; }
        else if (c.act === "down") all = 1 - soft(k);
        else if (me) { tall = 1.06 + 0.06 * Math.sin(time * 13); up = 0.08 + 0.06 * Math.sin(time * 13); }
        else if (mine) { up = 0.35 * Math.abs(Math.sin(time * 5.5)); tall = 1 + 0.08 * Math.sin(time * 11); }
        const fat = 1 / Math.sqrt(tall), yaw = clamp(-x * 0.035, -0.3, 0.3); set(b, x, y + up, z, c.act === "hop" ? yaw + 0.4 * Math.sin(k * 6.28) : yaw, 0, roll, all * fat * (1 + 0.05 * me), all * tall * (1 + 0.05 * me), all * fat); shadeUnder([x, 0, z], 1.3 * all, 0.85 - 0.3 * clamp((y + up) / 2));
        const l = looks[i]; l.x += (me - l.x) * near; l.y += (shut - l.y) * Math.min(1, dt * 26); const to: V3 = look ?? [eye.x, eye.y, eye.z], gx = clamp((to[0] - x) * 0.16, -0.62, 0.62), gy = clamp((to[1] - 1.8) * 0.10 - 0.02, -0.4, 0.4); gaze[i].x += (gx - gaze[i].x) * near; gaze[i].y += (gy - gaze[i].y) * near;
      }
      // Peas: three in the waves. The one of the boss lies on his fork (bosses/nugget.ts draws it there), so only a flying one is here.
      for (let i = 0; i < PEAS; i++) { const p = parts?.[2 * N + i]; if (p && p.act === "fly") { const s = 1 + 0.12 * Math.sin(p.t * 30), k = boss ? 2.1 : 1; set(2 * N + i, p.pos[0], p.pos[1], p.pos[2], 0, p.t * 14, 0, k / s, k * s, k / s); shadeUnder([p.pos[0], 0, p.pos[2]], 0.3 * k, 0.6); } else hide(2 * N + i); }
    },
    dispose() { g.dispose(); m.dispose(); bits.dispose(); },
  };
}
