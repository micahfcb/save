/**
 * Digger Dan: a chubby toy digger with a sweet tooth for sand. His figure, his paint and his bones are in ../digger, because the hero shares them. His acts and numbers are described in sim/bosses/digger.ts.
 * Two draw calls: he with his hats, and the lumps of sand that fly.
 */
import { Group, Matrix4, Mesh, type ShaderMaterial, Vector3 } from "three";
import type { Boss, GameEvent, GameState, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { BONE, drawDigger } from "../digger/figure.ts";
import { diggerMaterial, diggerUniforms } from "../digger/paint.ts";
import { calm, createRig, type Pose, toward } from "../digger/rig.ts";
import { createLumps, type Lumps } from "../digger/lumps.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";

const STEP = 1 / 60, HELD = 1 / 12, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** In jail: how far behind the door, beside its middle, how high, how large. */
const JAIL = { in: 1.5, side: -0.8, up: 0.42, size: 0.56 };
const TALL = 2.1, SMALL = 0.45;
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["held", "hurt", "bonk", "bare", "carried", "flying"]);
bossSize.digger = { shade: 1.15, high: 2.9, wide: 1 };
/** The show: he rolls under the magnet, the partner kicks the pedal on the right, and he hangs. */
export const view: BossView = { tall: true, wide: 0.8, slim: { back: 3.2, lean: 0.4 }, stage: { at: [2.6, 2.7, -1.6], headings: [-0.12, 0.1, -0.35, 0.35], keep: [[0, 0, -7], [0, 6.4, -0.8], [7.4, 0, 5]], climb: 0.12, fit: [16.5, 8.6], go: 1.2, back: 1.1, until: 5.8 } };

/** What he does with his body. speed in his own meters a second. */
function want(b: Boss, time: number, tick: number, speed: number, feels: boolean): Pose {
  const o = calm(), t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = tick % 2 ? 1 : -1, go = clamp(speed / 3); if (tick % 41 < 2) o.lids = [0.95, 0.95];
  o.hats = [b.x.hats > 0 ? 1 : 0, b.x.hats > 1 ? 1 : 0]; o.wobble = 0.05 * sin(time * 3.1);
  // The motor shakes him a little all the time.
  o.up = 0.012 * odd; const angry = () => { o.slant = 0.28; o.lids = [0.2, 0.2]; o.frown = [0.32, 0.32]; o.brows = [-0.08, -0.08]; };
  const kicks = (f: number, high: number) => { o.kick = [high * sin(time * f), -high * sin(time * f)]; };
  switch (b.act) {
    // He bursts out of the sand, arm first.
    case "enter": { const up = soft(t / 0.55), s = Math.exp(-Math.max(0, t - 0.55) * 5) * Math.cos((t - 0.55) * 14) * (t > 0.55 ? 1 : 0); o.lean = -0.5 * (1 - up); o.arm = [0.15 + 0.5 * up, 0.5 + 1.2 * up, 0.5]; o.tall = 1.12 - 0.1 * up - 0.16 * s; o.mouth = [0.38, 0.95, 0.34, 1]; o.brows = [0.08, 0.08]; o.gaze = [0, 0.1]; break; }
    case "still": o.arm = [0.45 + 0.05 * sin(time * 3), 1.95, 0.8 + 0.2 * sin(time * 3)]; break;
    case "drive": angry(); o.lean = 0.10 * go; o.tip = 0.035 * sin(time * 11) * go; o.lift = [0.03 * Math.max(0, sin(time * 13)) * go, 0.03 * Math.max(0, -sin(time * 13)) * go]; o.arm = [0.62 + 0.10 * sin(time * 5.5), 1.72, 0.95 + 0.30 * sin(time * 5.5 + 1)]; o.mouth = [0.36, 0.85, 0.20 + 0.06 * odd * go, 1]; break;
    // The shovel goes up and shakes, and at the end it comes down.
    case "scoop": { const cut = b.dur - 0.5, w = clamp(t / cut), hit = clamp((t - cut) / 0.12), shake = 0.05 * odd * w; angry(); o.lean = -0.20 * soft(w * 3) + 0.52 * hit; o.arm = hit > 0 ? [0.2 + 1.35 * hit, 1.1 - 0.05 * hit, 0.55 + 0.35 * hit] : [0.62 - 0.72 * soft(w * 3) + shake, 1.72 - 0.75 * soft(w * 3), 0.95 - 0.5 * soft(w * 3)]; o.mouth = [0.38, 0.6, 0.12 + 0.28 * hit, 1]; o.up += hit > 0 ? -0.04 : 0.05 * w; break; }
    case "dump": { const cut = b.dur - 0.5, w = clamp(t / cut), throws = cut - 0.62, hit = clamp((t - throws) / 0.14), dig = soft(clamp(w * 4)) * (1 - soft((w - 0.3) * 4)); angry(); o.lean = 0.3 * dig - 0.25 * (1 - hit) * (1 - dig) + 0.25 * hit; o.arm = hit > 0 ? [-0.35 + 1.1 * hit, 1.2 - 0.6 * hit, 0.6 - 0.9 * hit] : [0.5 - 0.85 * (1 - dig) * w + 0.75 * dig, 1.6 - 0.35 * w, 0.7 + 0.3 * dig]; o.mouth = [0.36, 0.7, 0.10 + 0.3 * hit, 1]; break; }
    // Sand tastes good. The shovel goes to his mouth and he chews.
    case "munch": { const bite = Math.abs(sin(t * 9)); o.arm = [-0.10 + 0.06 * bite, 2.35, 1.0]; o.out = -0.42; o.mouth = [0.30 + 0.05 * bite, 0.9, 0.05 + 0.20 * bite, 0]; o.lids = [0.45, 0.45]; o.slant = -0.12; o.brows = [0.08, 0.08]; o.tall = 1 - 0.05 * bite; break; }
    // He hangs by his hat: both tracks kick, the arm waves, and he looks down.
    case "held": kicks(13, 0.55); o.lift = [-0.10, -0.10]; o.tall = 1.13; o.tip = 0.13 * sin(time * 4.4); o.arm = [0.6 + 0.7 * sin(time * 9), 0.9 + 0.5 * sin(time * 9 + 1), 0.4]; o.out = 0.7; o.gaze = [0.25 * sin(time * 2), -0.75]; o.pupil = 0.28; o.brows = [0.12, 0.12]; o.frown = [-0.3, -0.3]; o.mouth = [0.32, -0.55, 0.30 + 0.05 * odd, 1]; break;
    case "hurt": case "loose": { const falls = b.pos[1] > 0.02, s = falls ? 0 : Math.exp(-Math.max(0, t - 0.35) * 5) * Math.cos((t - 0.35) * 16); if (falls) kicks(20, 0.4); o.tall = falls ? 1.12 : 1 - 0.30 * s; o.brows = [0.10, 0.10]; o.frown = [-0.35, -0.35]; o.pupil = 0.30; o.arm = falls ? [0.1, 0.9, 0.3] : [0.9 - 0.3 * s, 1.5, 0.9]; o.mouth = b.act === "hurt" ? [0.30, -0.6, 0.34 * (1 - k * 0.6), 1] : [0.34, 0.2, 0.18, 1]; if (b.act === "hurt") { o.turn = sin(t * 18) * 0.25 * (1 - k); o.lids = [0.5, 0.15]; } break; }
    // The magnet has met wood. The hats jump, he sways and sees stars.
    case "bonk": { const s = Math.exp(-t * 3.4) * Math.cos(t * 17); o.tall = 1 - 0.26 * s; o.dizzy = 1; o.wobble = 0.30 * sin(time * 6.5) * (0.35 + Math.exp(-t)); o.tip = 0.10 * sin(time * 3.4); o.turn = 0.12 * sin(time * 2.6); o.arm = [0.95, 1.55, 0.6 + 0.1 * sin(time * 3.4)]; o.mouth = [0.24, -0.5, 0.10, 0]; o.frown = [-0.4, -0.4]; o.brows = [0.05, 0.05]; break; }
    // Where is his hat? He feels for it.
    case "bare": o.arm = [-0.45, 2.1 + 0.2 * sin(time * 12), 0.8]; o.out = -0.35; o.gaze = [0, 0.8]; o.pupil = 0.28; o.brows = [0.14, 0.14]; o.mouth = [0.20, -0.2, 0.26, 0]; o.tall = 1.06; break;
    // He shakes himself like a dog, and puts the hats on.
    case "rev": o.turn = 0.30 * sin(t * 22) * (1 - k); o.tip = 0.12 * sin(t * 19) * (1 - k); angry(); o.arm = [-0.35 + 0.9 * soft((k - 0.6) * 2.5), 2.0, 0.8]; o.out = -0.30 * (1 - soft((k - 0.6) * 2.5)); o.mouth = [0.38, 0.5, 0.30, 1]; o.hats = [o.hats[0] * soft((t - 0.45) / 0.2), o.hats[1] * soft((t - 0.8) / 0.2)]; break;
    case "dizzy": o.dizzy = 1; o.tip = 0.13 * sin(time * 2.6); o.lean = 0.08 * sin(time * 2.1); o.tall = 0.93; o.arm = [1.25, 1.45, 0.5]; o.mouth = [0.22, -0.7, 0.06, 0]; o.frown = [-0.4, -0.4]; break;
    case "carried": case "flying": kicks(15, 0.5); o.arm = [0.4 + 0.5 * sin(time * 10), 0.7, 0.4]; o.out = 0.8; o.dizzy = b.act === "flying" ? 1 : 0; o.pupil = 0.28; o.brows = [0.12, 0.12]; o.frown = [-0.3, -0.3]; o.mouth = [0.28, -0.5, 0.26, 1]; break;
    case "jailed": o.arm = [0.72, 2.1, 1.0]; o.lids = [0.3, 0.3]; o.slant = -0.22; o.pupil = 0.48; o.gaze = [0.35 * sin(time * 1.3), 0.3]; o.frown = [-0.45, -0.45]; o.brows = [0.05, 0.05]; o.mouth = [0.20, -0.8, 0.04, 0]; o.tall = 0.96; break;
  }
  // Something tickles in his hat: he slows down and looks up.
  if (feels && (b.act === "drive" || b.act === "still")) { o.gaze = [0.2 * sin(time * 9), 0.95]; o.lids = [0, 0]; o.slant = 0; o.frown = [-0.25, -0.25]; o.brows = [0.14, 0.14]; o.pupil = 0.30; o.tall = 1.07 + 0.02 * odd; o.mouth = [0.18, -0.2, 0.18, 0]; }
  return o;
}

export function createDigger(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "digger"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him);
  const own = diggerUniforms(), pose = createRig(own), now = calm(), rows = new Float32Array(12), lifted: V3 = [0, 0, 0], back = new Matrix4(), off = new Matrix4(), spin = new Matrix4(), tilt = new Matrix4(), scale = new Vector3();
  let body: Mesh | null = null, lumps: Lumps | null = null, jail: WorldSpec["jail"], act = "", yaw = 0, liftedYaw = 0, spun = 0, beat = -1, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0;
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; lumps?.reset(); if (body) return; const low = tier === "low"; body = new Mesh(drawDigger(!low, false), diggerMaterial(own, low, false)); body.frustumCulled = false; body.name = "digger"; him.add(body); lumps = createLumps(low ? 40 : 90); root.add(lumps.mesh);
    },
    frame(dt, state: GameState, events: GameEvent[], alpha, time) {
      const b = state.boss; if (!body || !lumps) return; const here = b?.id === "digger"; him.visible = here; if (!b || !here) { act = ""; lumps.frame(dt); return; }
      const run = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading; last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = aim; }
      if (run > 0) { dx = (b.pos[0] - x) / run; dy = (b.pos[1] - y) / run; dz = (b.pos[2] - z) / run; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh && b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act;
      const bend = turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-9 * dt)); yaw += bend; spun = b.act === "flying" ? spun + 12 * dt : 0;
      const jailed = b.act === "jailed", size = jailed ? JAIL.size : Math.max(SMALL, b.size), px = x - dx * rest, pz = z - dz * rest, rises = b.act === "enter" ? -2.3 * (1 - soft(b.t / 0.55)) : 0, py = y - dy * rest + rises, holder = b.act === "carried" ? holderOf(-1) : null, speed = Math.hypot(dx, dz) * 60 / size; bossSize.digger!.shade = b.act === "enter" ? 0.3 + 0.85 * soft(b.t / 0.6) : 1.15;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.6 * size, size, time);
      else if (b.act === "flying") { place(rows, px, py + TALL * size * 0.5, pz, yaw + spun, -spun * 0.7, 0, size, size, size); for (const i of [0, 4, 8]) rows[i + 3] -= rows[i + 1] * TALL * 0.5; }
      else if (jailed) { const n = jail, nx = sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, size, size, size); }
      else place(rows, px, py, pz, yaw, 0, 0, size, size, size);
      const r = rows; him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true;
      // The rubber runs as far as he rolls, and against each other when he turns.
      const goes = dt * speed, kicks = b.act === "held" ? dt * 5 : 0; own.uDig.value.x += -goes + bend * 0.62 - kicks; own.uDig.value.y += -goes - bend * 0.62 + kicks; const m = b.parts?.[0], feels = m?.act === "feel" || m?.act === "drop"; own.uDig.value.w += ((feels || b.act === "held" ? 1 : 0) - own.uDig.value.w) * Math.min(1, dt * 10);
      const tick = Math.floor(time / HELD); if (tick !== beat || fresh) { beat = tick; toward(now, want(b, time, tick, speed, feels), first || (fresh && SNAP.has(b.act)) ? 1 : 0.55); pose(now); }
      // The hat that was pulled off flies in a high arc over the hero, and turns.
      const h = b.parts?.[4]; if (h?.act === "off" && h.t < 1.5) { const g = h.t, far = 3.2 * g; back.copy(him.matrix).invert(); off.makeTranslation(h.pos[0] + sin(h.heading) * far, Math.max(0.05, h.pos[1] + 5.5 * g - 6.4 * g * g), h.pos[2] - Math.cos(h.heading) * far).multiply(spin.makeRotationY(g * 9).multiply(tilt.makeRotationX(g * 7))); const s = 1 - soft((g - 1.2) / 0.3); off.scale(scale.setScalar(Math.max(1e-3, s))); own.uBone.value[BONE.hatOff].multiplyMatrices(back, off); } else own.uBone.value[BONE.hatOff].makeScale(1e-3, 1e-3, 1e-3);
      for (const e of events) if (e.type === "boss") {
        if (e.what === "scoop" || e.what === "splat") lumps.burst(e.pos, e.what === "scoop" ? 14 : 20, 4.5); else if (e.what === "thud") lumps.burst(b.pos, 16, 4); else if (e.what === "hurt" || e.what === "rev") lumps.burst([b.pos[0], b.pos[1] + 1, b.pos[2]], 12, 3.5); else if (e.what === "clang") lumps.burst(e.pos, 10, 3); else if (e.what === "rise") lumps.burst(b.pos, 22, 5.5);
      }
      if (b.act === "enter" && fresh) lumps.burst([x, 0, z], 24, 5.5); if (b.act === "dump") { const w = state.warnings.find((v) => v.id === b.x.m0); if (w && w.dur - w.t < 0.62) lumps.load([px, 2.6, pz], w.pos, 1 - (w.dur - w.t) / 0.62); }
      lumps.frame(dt);
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); } lumps?.dispose(); him.clear(); root.clear(); root.add(him); body = null; lumps = null; act = ""; },
  };
}
