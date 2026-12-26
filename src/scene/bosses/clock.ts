/**
 * Tick Tock of the Clock Tower: a fat alarm clock with two bells, a moustache of clock hands, a cap for the night, and a great key in his back.
 * One draw call, one more while his bells ring. The key that lies on the floor and the cog that he snores out are bones of the same mesh.
 * Shapes: clock/shape.ts. Shader: clock/paint.ts. Bones: clock/rig.ts. What he does and what x means: src/sim/bosses/clock.ts.
 */
import { Euler, Group, Matrix4, Mesh, PlaneGeometry, Quaternion, Vector3, Vector4 } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { shadeUnder } from "../kit.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { clay, COAT, uniformsOf, waves, type Waves } from "./clock/paint.ts";
import { CALM, createRig, type Pose } from "./clock/rig.ts";
import { BONE, bodyShape, DRUM } from "./clock/shape.ts";

const STEP = 1 / 60, TALL = 3.3, JAIL = { in: 1.78, side: -1.05, up: 0.85, size: 0.6 }, sin = Math.sin;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const SNAP = new Set(["ring", "peek", "pop", "enter", "woozy"]), LOST = new Set(["woozy", "dizzy", "carried", "flying"]);
bossSize.clock = { shade: 1.35, high: 3.55, wide: 1.1 };
/** The entrance: he falls asleep, wakes, turns his back, and his key pops out. */
export const view: BossView = { stage: { at: [0, 1.85, -4], headings: [0, 0.35, -0.35, 0.7, -0.7], keep: [[0, 0, -4], [0, 0, -2.4], [0, 0, 0]], climb: 0.03, fit: [7.4, 5.6], go: 1, back: 1.1, until: 5.4, near: 2 } };
export const clockStats = { calls: 0, triangles: 0 };

/** Eyes shut: one dark line. */
const SHUT = { upL: -0.22, upR: -0.22, low: 0.24 };
function want(b: Boss, t: number): Pose {
  const k = clamp(b.t / Math.max(0.01, b.dur)), breath = sin(t * 2.4);
  // In the show his eyes tell what he does.
  const a = b.act === "show" ? (b.t < 0.9 ? "nap" : b.t < 2.1 ? "ring" : b.t < 3.5 ? "smug" : b.t < 3.9 ? "loose" : "wake") : b.act;
  switch (a) {
    case "enter": return { ...CALM, upL: 1.3, upR: 1.3, pupil: 0.26, armUp: 1.1, armOut: 0.9, bell: 0.3, open: 0.12, wide: 0.22, cap: 0.5 * (1 - k), tall: b.t > 0.62 ? 0.84 + 0.16 * soft((b.t - 0.62) / 0.3) : 1.12, mood: 0.6 };
    // He sleeps like a baby: a bubble at his nose grows and shrinks, the moustache trembles.
    case "nap": return { ...CALM, ...SHUT, mood: 0, bubble: 0.75 + 0.35 * breath, nod: 0.09 + 0.03 * breath, roll: 0.05 * sin(t * 1.2), tall: 0.97 + 0.03 * breath, tache: -0.12 + 0.05 * sin(t * 23) * (breath < 0 ? 1 : 0), wide: 0.10 + 0.03 * breath, open: 0.07 + 0.04 * breath, armUp: -0.8, armOut: 0.35, armFore: 0.25, browTurn: -0.18 };
    // Something tickles. A lid twitches, the bells tremble, the dial gets yellow.
    case "stir": { const w = sin(t * 11) > 0.1 ? 1 : 0; return { ...CALM, upL: -0.2 + 0.55 * w * soft(k * 1.4), upR: -0.2 + 0.25 * soft(k * 2 - 1), low: 0.4, mood: 0.35 + 0.35 * k, bell: 0.08 + 0.35 * k, bubble: Math.max(0, 0.5 - k * 3), roll: 0.045 * sin(t * 27) * (0.4 + k), tall: 1 + 0.04 * k, tache: 0.15 * k + 0.05 * sin(t * 33), browTurn: 0.1, brow: 0.05 * k, armUp: -0.6 + 0.25 * k, armOut: 0.6, wide: 0.12, open: 0.03 }; }
    // Wide awake. Nobody may move.
    case "ring": { const got = b.x.caught ? 1 : 0; return { ...CALM, upL: 1.4, upR: 1.4, low: 1.4, eye: 1.2 + 0.05 * sin(t * 40), pupil: got ? 0.2 : 0.27, brow: got ? -0.02 : 0.10, browTurn: got ? 0.5 : 0.24, mood: 1, bell: 1, tache: 0.36 + 0.05 * sin(t * 37), wide: got ? 0.36 : 0.27, open: got ? 0.27 + 0.03 * sin(t * 31) : 0.17, armUp: got ? 0.25 : 0.55, armOut: got ? 0.5 : 1.05, armFore: got ? 1.2 : 0.15, reach: 0.86, nod: got ? 0.18 : -0.05, tall: 1.05, roll: 0.02 * sin(t * 53), cap: 0.45 }; }
    // Only one eye. He thinks that he is clever.
    case "peek": return { ...CALM, upL: 1.25, upR: -0.2, low: 0.9, eye: 1.12, pupil: 0.30, brow: 0.12, browTurn: 0.28, mood: 0.85, bell: 0.62, tache: 0.22, wide: 0.17, open: 0.05, armUp: -0.6, armOut: 0.5, armFore: 0.5, nod: 0.10, roll: -0.10, tall: 1.02, cap: 0.05 };
    case "smug": return { ...CALM, upL: 0.4, upR: 0.4, mood: 0.4, tache: 0.2, armUp: 0.1, armOut: 1, armFore: -0.5, roll: 0.05 * sin(t * 9) };
    case "loose": return { ...CALM, upL: 1.4, upR: 1.4, pupil: 0.2, mood: 0.8, tall: 1.08, armUp: 1, armOut: 1, open: 0.18, wide: 0.2, cap: 0.4, bell: 0.4 };
    // KICK ME: his spring has run down. Everything hangs.
    case "woozy": case "dizzy": { const w = sin(t * 2.6); return { ...CALM, upL: 1.5, upR: 1.5, low: 1.5, mood: 0.45, tache: -0.62 + 0.06 * w, brow: 0.10, browTurn: -0.4, wide: 0.20, open: 0.14 + 0.03 * sin(t * 4), armUp: -0.9, armOut: 0.35, armFore: 0.2, nod: 0.14 + 0.05 * sin(t * 5.2), roll: 0.16 * w, tall: 0.93, bell: 0.05 }; }
    case "carried": case "flying": return { ...CALM, upL: 1.5, upR: 1.5, low: 1.5, mood: 0.5, tache: -0.3 + 0.2 * sin(t * 13), brow: 0.16, browTurn: -0.5, wide: 0.24, open: 0.2, armUp: 0.9, armOut: 1, armFore: 0.2 * sin(t * 14), bell: 0.35, cap: 0.3 };
    case "pop": return { ...CALM, upL: 1.5, upR: 1.5, low: 1.5, pupil: 0.2, eye: 1.12, mood: 0.7, brow: 0.2, browTurn: -0.4, wide: 0.22, open: 0.2, bell: 0.7, tache: 0.3, armUp: 0.6, armOut: 0.9, cap: 0.5 * (1 - k) };
    case "wake": return { ...CALM, upL: 0.9, upR: 0.9, pupil: 0.3, mood: 0.7, slant: 0.35, browTurn: 0.45, tache: 0.25 + 0.1 * sin(t * 30), bell: 0.4 * (1 - k), roll: 0.12 * sin(t * 28) * (1 - k), tall: 1.04, armUp: 0.1, armOut: 0.9, wide: 0.16, open: 0.08 };
    // In jail he sulks and presses his hands to the bars.
    case "jailed": return { ...CALM, upL: 0.45, upR: 0.45, slant: -0.4, mood: 0.35, gx: 0.7 * sin(t * 1.1), browTurn: -0.45, brow: 0.05, tache: -0.45, wide: 0.13, open: 0.035, armUp: 0.02, armOut: 0.6, armFore: 1.1, tall: 0.98 + 0.015 * breath };
    default: return { ...CALM, upL: (t * 0.31) % 1 > 0.96 ? -0.1 : 0.8, upR: (t * 0.31) % 1 > 0.96 ? -0.1 : 0.8 };
  }
}

export function createClock(): ScenePart {
  const all = new Group(), root = new Group(); all.name = "tick tock"; root.matrixAutoUpdate = false; all.add(root); let body: Mesh | null = null, noise: Mesh | null = null, jail: WorldSpec["jail"];
  const own = uniformsOf(COAT.boss), loud: Waves = { uAt: { value: new Vector4(0, -50, 0, 3.1) }, uRing: { value: new Vector4() } }, build = createRig(own), now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], floor: [number, number, number, number] = [0, 0.26, 0, 0], inverse = new Matrix4(), m4 = new Matrix4(), q = new Quaternion(), e = new Euler(), p = new Vector3(), one = new Vector3(1, 1, 1);
  const how = { dizzy: false, wheel: 0, tuck: 0, keyTurn: 0, lying: null as readonly number[] | null, step: 0, cape: 0, feet: true };
  let act = "", x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, last = 0, yaw = 0, liftedYaw = 0, spun = 0, speed = 0, tugs = 0, twist = 0;
  return {
    root: all,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; const low = tier === "low"; body = new Mesh(bodyShape(low ? 0.8 : 1.6), clay(own)); noise = new Mesh(new PlaneGeometry(2, 2), waves(loud)); noise.renderOrder = 4; body.name = "tick tock"; noise.name = "noise"; for (const m of [body, noise]) m.frustumCulled = false;
      root.add(body); all.add(noise); clockStats.calls = 2; clockStats.triangles = body.geometry.index!.count / 3;
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss, on = !!b && b.id === "clock"; root.visible = on; if (!body || !noise) return; if (!b || !on) { act = ""; noise.visible = false; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act; last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = Math.PI - b.heading; tugs = b.x.tugs ?? 0; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh && b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; }
      const k = clamp(b.t / Math.max(0.01, b.dur)), goal = want(b, time), key = b.parts?.[0], cog = b.parts?.[1], swoons = LOST.has(b.act), caught = b.act === "jailed";
      speed += (Math.hypot(dx, dz) / STEP - speed) * Math.min(1, dt * 8); how.step += dt * speed * 2.4; if (speed > 0.4 && b.act !== "pop") goal.paddle = clamp(speed / 2);
      // The eyes follow whom he has in mind.
      if (b.x.px !== undefined && !swoons && !caught) { const a = turn(Math.atan2(b.x.px - x, b.x.pz - z) - yaw); goal.gx = clamp(a * 1.1, -1, 1); goal.gy = -0.15; }
      // The key: it turns back slowly while he sleeps, jumps with each tug, and lies behind him when it is out.
      const out = key?.act === "out", pulls = b.x.tugs ?? 0; if (pulls > tugs) twist = 1; tugs = pulls; twist = Math.max(0, twist - dt * 2.6); how.keyTurn += dt * (b.act === "nap" ? 0.8 : b.act === "wake" || (b.act === "pop" && k > 0.75) ? -11 : b.act === "ring" ? 0 : 0.25) + twist * dt * 9; now.key = 0.17 * pulls + 0.22 * sin(twist * Math.PI);
      how.lying = out && b.act !== "carried" && b.act !== "flying" && !caught ? floor : null;
      const soon = first || (fresh && SNAP.has(b.act)) ? 0.8 : 1 - Math.exp(-(b.act === "show" ? 16 : 11) * dt); for (const n of Object.keys(now) as (keyof Pose)[]) if (n !== "key") now[n] += (goal[n] - now[n]) * soon;
      const aim = Math.PI - b.heading; yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-12 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0; act = b.act;
      if (key && how.lying) { const s0 = Math.max(0.3, b.size), kx = (key.pos[0] - x) / s0, kz = (key.pos[2] - z) / s0, c = Math.cos(yaw), s = sin(yaw); floor[0] = kx * c - kz * s; floor[2] = kx * s + kz * c; floor[3] = Math.PI - key.heading - yaw; }
      // A kick sends him rolling on his edge like a wheel.
      const rolls = b.act === "pop"; how.tuck = rolls ? soft(k * 6) * (1 - soft((k - 0.72) / 0.14)) : 0; how.wheel = rolls ? soft(k / 0.8) * Math.PI * 4 * (Math.cos(yaw) * (b.pos[0] - x || dx) >= 0 ? -1 : 1) : 0; how.dizzy = swoons; how.feet = !swoons || b.act === "woozy" || b.act === "dizzy"; if (rolls && k > 0.8) how.wheel = 0;
      if (b.act === "pop") now.lift = 0.5 * Math.abs(sin(k * Math.PI * 3)) * (1 - k); build(now, how, time);
      const size = Math.max(0.02, caught ? JAIL.size : b.size), holder = b.act === "carried" ? holderOf(-1) : null, px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, fall = b.act === "enter" ? 11 * (1 - clamp(b.t / 0.62) ** 2) + 0.35 * Math.max(0, sin(clamp((b.t - 0.62) / 0.3) * Math.PI)) : 0;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, DRUM.r * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.35, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (caught) { const n = jail, nx = sin(n.turn), nz = -Math.cos(n.turn), far = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * far + nz * JAIL.side, JAIL.up, n.pos[2] + nz * far - nx * JAIL.side, Math.PI - n.turn, 0, 0, size, size, size); }
      else place(rows, px, py + fall, pz, yaw, 0, 0, size, size, size);
      const r = rows; root.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1);
      // The cog from his snoring rolls on the floor of the hall, so it leaves his own frame.
      if (cog && cog.act === "roll") { const g = clamp(cog.t / 0.12), end = 1 - soft((cog.t / cog.dur - 0.86) / 0.14), s = Math.max(0.01, g * end); inverse.copy(root.matrix).invert(); m4.compose(p.set(cog.pos[0], 0.72 * s, cog.pos[2]), q.setFromEuler(e.set(cog.t * 15, Math.PI - cog.heading, 0.34 * sin(cog.t * 15), "YXZ")), one.setScalar(s * 0.78)); own.uBone.value[BONE.cog].copy(inverse).multiply(m4); shadeUnder([cog.pos[0], 0, cog.pos[2]], 0.9 * s); }
      if (out && how.lying) shadeUnder([key.pos[0], 0, key.pos[2]], 0.7 * size);
      root.matrixWorldNeedsUpdate = true; root.updateMatrixWorld(true);
      const power = now.bell > 0.45 ? (now.bell - 0.45) / 0.55 : 0; noise.visible = power > 0.05 && !holder; loud.uAt.value.set(px, py + 2.55 * size, pz, 3.3 * size); loud.uRing.value.set(power * 0.8, time, 0, 0);
    },
    clear() { for (const o of [body, noise]) if (o) { o.geometry.dispose(); (o.material as { dispose(): void }).dispose(); } root.clear(); if (noise) all.remove(noise); body = noise = null; act = ""; },
  };
}
