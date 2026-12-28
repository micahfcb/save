/**
 * Professor Print: a proud printer with one big eye. The eye is his printing head, and in his open belly one sees every layer. His figure, his plastic and his bones are in ../printer, because
 * the hero shares them. His acts and numbers are described in sim/bosses/printer.ts. Two draw calls: he with his noodles, and curls of plastic that fly.
 */
import { Color, Group, Matrix4, Mesh, type ShaderMaterial, Vector3 } from "three";
import type { Boss, GameEvent, GameState, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { createBits, type Bits } from "../printer/bits.ts";
import { BONE, drawPrinter } from "../printer/figure.ts";
import { printerMaterial, printerUniforms } from "../printer/paint.ts";
import { calm, createRig, type Pose, toward } from "../printer/rig.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { COLORS } from "../worlds/printlab/plastic.ts";

const STEP = 1 / 60, HELD = 1 / 12, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** In jail: how far behind the door, beside its middle, how high, how large. */
const JAIL = { in: 1.6, side: -0.9, up: 0.42, size: 0.5 };
/** He is drawn a little larger than he was built. */
const BIG = 1.14, TALL = 3.2, SMALL = 0.45 * BIG;
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["hurt", "carried", "flying", "enter"]);
/** The spool on his pin is his own again, a moment after it was thrown on. */
const ON_PIN = new Set(["yum", "spag", "noodle", "hurt", "free"]);
bossSize.printer = { shade: 1.3, high: 4.4, wide: 1.1 };
/** The show: he is printed from his feet up, the partner brings him a wrong spool, and he makes noodles. */
export const view: BossView = { tall: true, wide: 1, slim: { back: 3.2, lean: 0.4 }, stage: { at: [0.4, 2.3, -3], headings: [0.1, -0.12, 0.35, -0.35], keep: [[0, 0, -3], [0, 3.8, -3], [0, 1.4, -2.2]], climb: 0.02, fit: [13, 8.4], go: 1.1, back: 1.1, until: 5.8 } };

/** To and fro over the plate, as printing heads do. */
const zig = (t: number): [number, number] => { const p = (t * 1.55) % 2; return [p < 1 ? p * 2 - 1 : 3 - p * 2, ((Math.floor(t * 1.55) % 5) - 2) / 2]; };

function want(b: Boss, time: number, tick: number, speed: number): Pose {
  const o = calm(), t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = tick % 2 ? 1 : -1, x = b.x; if (tick % 43 < 2) o.lids = [0.95, 0.3];
  o.lid = x.lid ? 0 : 1; o.tall = 1 + 0.012 * sin(time * 2.4);
  const angry = () => { o.slant = 0.3; o.lids = [0.24, 0]; o.frown = 0.28; o.brow = -0.07; }, works = (at: number) => { o.work = 1; o.sweep = zig(t); o.gaze = [0.15 * sin(t * 9), -0.55]; o.out = [0.9 + 0.12 * sin(t * 7), 0.9 - 0.12 * sin(t * 7)]; o.bend = [1.5, 1.5]; o.front = [0.5, 0.5]; o.print = at; o.toy = x.toy; };
  switch (b.act) {
    // He is printed himself, from his feet up. His face wakes when it is there.
    case "enter": o.lids = t < 1.45 ? [0.95, 0.6] : [0, 0]; o.lid = 1; o.out = [0.15, 0.15]; o.bend = [0.1, 0.1]; o.front = [0, 0]; o.mouth = t < 1.45 ? [0.2, 0.4, 0, 0] : [0.36, 1, 0.16, 1]; o.pupil = 0.4; break;
    case "still": o.out = [0.6 + 0.06 * sin(time * 3), 0.6 - 0.06 * sin(time * 3)]; o.bend = [1.3, 1.3]; if (x.held) { o.gaze = [0.1, -0.2]; o.brow = 0.07; o.pupil = 0.36; } break;
    case "walk": { const go = clamp(speed / 2), a = time * 11; o.lift = [0.24 * Math.max(0, sin(a)) * go, 0.24 * Math.max(0, -sin(a)) * go]; o.step = [0.22 * Math.cos(a) * go, -0.22 * Math.cos(a) * go]; o.tip = 0.06 * sin(a) * go; o.lean = 0.07 * go; o.up = 0.05 * Math.abs(sin(a)) * go; o.front = [0.4 + 0.5 * sin(a) * go, 0.4 - 0.5 * sin(a) * go]; o.bend = [0.9, 0.9]; o.mouth = [0.36, 0.9, 0.08, 1]; break; }
    // The tip of his tongue would show if he had one: he is all eye now, and hums.
    case "print": works(k); o.up = 0.010 * odd; o.mouth = [0.15, 0.5, 0.07 + 0.03 * sin(time * 8), 0]; if (t < 0.3) o.print = 0; break;
    // Out with him! The belly pushes.
    case "pop": o.work = 1 - soft(k * 2); o.print = 0; o.lean = -0.16 * sin(k * 3.14); o.tall = 1 + 0.07 * sin(k * 6.28); o.out = [1.5, 1.5]; o.front = [0.3, 0.3]; o.bend = [0.6, 0.6]; o.mouth = [0.38, 1, 0.20, 1]; o.brow = 0.10; break;
    case "ribbon": { const cut = b.dur - 0.5, w = clamp(t / cut), hit = clamp((t - cut + 0.12) / 0.12); angry(); o.lean = -0.16 * soft(w * 3) + 0.34 * hit; o.tall = 1 + 0.05 * w - 0.08 * hit; o.mouth = hit > 0 ? [0.22, 0.2, 0.22, 0] : [0.12, -0.2, 0.05, 0]; o.front = [0.9 - 1.6 * hit, 0.9 - 1.6 * hit]; o.out = [0.6, 0.6]; o.bend = [1.2 - hit, 1.2 - hit]; o.pupil = 0.38; o.up = 0.012 * odd * w; o.tip = 0.02 * odd * w; break; }
    case "load": o.lid = 1; o.gaze = [0, 0.95]; o.brow = 0.13; o.pupil = 0.32; o.out = [1.2, 1.2]; o.bend = [0.9, 0.9]; o.mouth = [0.20, -0.1, 0.16, 0]; o.tall = 1.04; break;
    // Mmh, his own color! Both thumbs up.
    case "yum": o.lid = 1; o.lids = [0.5, 0.45]; o.up = 0.12 * Math.abs(sin(t * 9)); o.out = [0.7, 0.7]; o.front = [1.0, 1.0]; o.bend = [1.5, 1.5]; o.mouth = [0.38, 1, 0.14, 1]; o.brow = 0.05; o.tip = 0.08 * sin(t * 9); break;
    // He begins as always. Then the string goes wild, he looks, and his eye gets bigger and bigger.
    case "spag": { const f = soft((k - 0.15) * 1.6); works(0); o.mess = clamp(k * 1.06, 0.02, 1); o.sweep = [zig(t * (1 + f * 1.4))[0], sin(t * 13)]; o.pupil = 0.46 - 0.24 * f; o.gaze = [0.2 * sin(t * 17) * f, -0.7]; o.brow = 0.14 * f; o.frown = -0.2 * f; o.tip = 0.05 * odd * f; o.tall = 1 + 0.03 * odd * f; o.out = [0.9 + 0.8 * f + 0.2 * sin(t * 23) * f, 0.9 + 0.8 * f - 0.2 * sin(t * 23) * f]; o.bend = [1.5 - 0.7 * f, 1.5 - 0.7 * f]; o.mouth = [0.18 + 0.10 * f, 0.4 - 1.1 * f, 0.07 + 0.14 * f, 0]; o.tied = soft((k - 0.72) / 0.28); o.lid = 1; break; }
    // Tied up in it. He hops, pulls and cannot find an end.
    case "noodle": { const hop = Math.abs(sin(time * 6.5)); o.work = 0; o.mess = 1; o.tied = 1 + 0.03 * sin(time * 13); o.lid = 1; o.up = 0.10 * hop; o.tall = 0.96 + 0.05 * hop; o.tip = 0.10 * sin(time * 6.5); o.turn = 0.12 * sin(time * 3.2); o.out = [0.10, 0.10]; o.bend = [0.35 + 0.2 * sin(time * 15), 0.35 - 0.2 * sin(time * 15)]; o.front = [0.35, 0.35]; o.gaze = [0.7 * sin(time * 3.1), 0.3 * sin(time * 4.7)]; o.pupil = 0.27; o.brow = 0.11; o.frown = -0.24; o.mouth = [0.30, -0.6, 0.14 + 0.03 * odd, 1]; break; }
    case "hurt": { const s = Math.exp(-t * 5) * Math.cos(t * 17); o.lid = 1; o.tall = 1 - 0.26 * s; o.turn = sin(t * 18) * 0.28 * (1 - k); o.tied = 1 - soft(k * 2.4); o.mess = k < 0.4 ? 1 : 0; o.lids = [0.5, 0.4]; o.pupil = 0.28; o.brow = 0.10; o.mouth = [0.30, -0.5, 0.20 * (1 - k * 0.6), 1]; o.out = [1.6 * (1 - k) + 0.4, 1.6 * (1 - k) + 0.4]; o.bend = [0.6, 0.6]; break; }
    // Slurp: he sucks the noodles in like his lunch.
    case "free": o.lid = 1; o.tied = 1 - soft(k * 1.3); o.mess = clamp(1 - k * 1.6); o.mouth = [0.10, 0.3, 0.11, 0]; o.lids = [0.4, 0.4]; o.tall = 1 + 0.08 * sin(k * 3.14); o.bend = [1.4, 1.4]; o.front = [0.9, 0.9]; break;
    // A new color. He claps his lid shut and shakes his finger.
    case "rev": angry(); o.turn = 0.26 * sin(t * 21) * (1 - k); o.lid = x.lid ? 1 - soft((k - 0.45) * 6) : 1; o.out = [0.5, 1.9]; o.bend = [1.2, 0.9 + 0.5 * sin(t * 16)]; o.mouth = [0.36, 0.4, 0.16, 1]; break;
    case "dizzy": o.dizzy = 1; o.lid = 0.8 + 0.1 * sin(time * 3); o.tip = 0.13 * sin(time * 2.6); o.lean = 0.08 * sin(time * 2.1); o.tall = 0.92; o.out = [0.15, 0.15]; o.bend = [0.2, 0.2]; o.mouth = [0.22, -0.7, 0.05, 0]; o.frown = -0.2; break;
    case "carried": case "flying": o.lid = 0.6; o.lift = [0.10 + 0.14 * sin(time * 15), 0.10 - 0.14 * sin(time * 15)]; o.out = [1.6 + 0.4 * sin(time * 12), 1.6 - 0.4 * sin(time * 12)]; o.bend = [0.4, 0.4]; o.dizzy = b.act === "flying" ? 1 : 0; o.pupil = 0.27; o.brow = 0.12; o.frown = -0.2; o.mouth = [0.28, -0.5, 0.17, 1]; break;
    // He is sorry, and he has printed a small heart of a smile again.
    case "jailed": o.lid = 0; o.lids = [0.34, 0]; o.slant = -0.2; o.pupil = 0.52; o.gaze = [0.35 * sin(time * 1.3), -0.35]; o.frown = -0.26; o.brow = 0.05; o.out = [0.30, 0.30]; o.front = [0.75, 0.75]; o.bend = [1.35, 1.35]; o.mouth = [0.17, -0.8, 0.03, 0]; o.tall = 0.96; break;
  }
  return o;
}

export function createPrinter(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "printer"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him);
  const own = printerUniforms(), pose = createRig(own), now = calm(), rows = new Float32Array(12), lifted: V3 = [0, 0, 0], off = new Matrix4(), scale = new Vector3(), tone = new Color(), bones = own.uBone.value;
  let body: Mesh | null = null, bits: Bits | null = null, jail: WorldSpec["jail"], act = "", yaw = 0, liftedYaw = 0, spun = 0, beat = -1, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, spinning = 0;
  const color = (i: number, into: { setRGB(r: number, g: number, b: number): unknown }) => into.setRGB(COLORS[i][0], COLORS[i][1], COLORS[i][2]);
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; bits?.reset(); if (body) return; const low = tier === "low"; body = new Mesh(drawPrinter(!low, false), printerMaterial(own, low, false)); body.frustumCulled = false; body.name = "printer"; him.add(body); bits = createBits(low ? 36 : 80); root.add(bits.mesh);
    },
    frame(dt, state: GameState, events: GameEvent[], alpha, time) {
      const b = state.boss; if (!body || !bits) return; const here = b?.id === "printer"; him.visible = here; if (!b || !here) { act = ""; bits.frame(dt); return; }
      const run = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading; last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = aim; }
      if (run > 0) { dx = (b.pos[0] - x) / run; dy = (b.pos[1] - y) / run; dz = (b.pos[2] - z) / run; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh && b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act;
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-9 * dt)); spun = b.act === "flying" ? spun + 12 * dt : 0;
      const jailed = b.act === "jailed", size = jailed ? JAIL.size : Math.max(SMALL, b.size * BIG), px = x - dx * rest, pz = z - dz * rest, py = y - dy * rest, holder = b.act === "carried" ? holderOf(-1) : null, speed = Math.hypot(dx, dz) * 60 / size;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.7 * size, size, time);
      else if (b.act === "flying") { place(rows, px, py + TALL * size * 0.5, pz, yaw + spun, -spun * 0.7, 0, size, size, size); for (const i of [0, 4, 8]) rows[i + 3] -= rows[i + 1] * TALL * 0.5; }
      else if (jailed) { const n = jail, nx = sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, size, size, size); }
      else place(rows, px, py, pz, yaw, 0, 0, size, size, size);
      const r = rows; him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true;
      // The wrong color sits on his pin until he is rid of it.
      const wrong = ON_PIN.has(b.act) && !b.x.fits ? b.parts!.findIndex((_, i) => i < 3 && b.x[`c${i}`] !== b.x.color) : -1, shown = wrong >= 0 ? b.x[`c${wrong}`] : b.x.color ?? 0, c = COLORS[shown]; own.uTone.value.set(c[0], c[1], c[2], shown); if (wrong >= 0) color(shown, own.uMess.value); else if (b.act === "ribbon") color(b.x.color, own.uMess.value);
      own.uGrow.value.z = b.act === "enter" ? (b.t / Math.min(1.45, b.dur - 0.15)) * 5 : 99; own.uMood.value.y = b.act === "noodle" ? 1 : b.act === "spag" ? 0.4 : 0.2; own.uMood.value.z += ((b.act === "print" || b.act === "spag" ? 1 : 0) - own.uMood.value.z) * Math.min(1, dt * 8);
      const tick = Math.floor(time / HELD), works = b.act === "print" || b.act === "spag"; if (tick !== beat || fresh || works) { const goal = want(b, time, tick, speed); toward(now, goal, first || (fresh && SNAP.has(b.act)) ? 1 : tick !== beat || fresh ? 0.55 : 0.25); beat = tick; }
      // The spool turns while plastic runs out of it.
      spinning += dt * (works ? 5 : 0); pose(now); bones[BONE.spool].multiply(off.makeRotationY(spinning)); if (b.act === "load" && b.t < 0.5) bones[BONE.spool].scale(scale.setScalar(Math.max(1e-3, 1 - b.t * 4)));
      // The helper hops from the plate to the ground. There the real one takes his place.
      if (b.act === "pop") { const out = b.x.toy ? BONE.toy : BONE.print,  k = clamp(b.t / b.dur), g = soft(k); own.uGrow.value.x = 2; bones[out].makeTranslation(0, 0.78 * (1 - g) + 1.1 * sin(k * 3.14) * 0.8, g * 2.05 / size); const s = 1 + 0.35 * g; bones[out].scale(scale.setScalar(s)); }
      // The band flies along its line, and is gone soon.
      const cut = b.dur - 0.5, w = b.act === "ribbon" ? (b.t - cut + 0.14) / 0.14 : -1; if (w > 0) { const long = 30 * clamp(w), fade = 1 - soft((b.t - cut - 0.22) / 0.26); own.uMood.value.w = long; bones[BONE.band].makeScale(Math.max(1e-3, fade), 1, long); bones[BONE.band].setPosition(0, 0.02, 1.1); } else bones[BONE.band].makeScale(1e-3, 1e-3, 1e-3);
      for (const e of events) if (e.type === "boss") {
        tone.setRGB(c[0], c[1], c[2]);
        if (e.what === "made" || e.what === "toy") bits.burst([e.pos[0], 0.7, e.pos[2]], 14, 4, tone); else if (e.what === "hurt") bits.burst([x, 1.8, z], 34, 7, color(shown, tone) as Color); else if (e.what === "noodle") bits.burst([x, 1.6, z], 20, 6, tone); else if (e.what === "ribbon") bits.burst([x, 0.6, z], 8, 4, tone); else if (e.what === "lid") bits.burst([x, 3.9, z], 8, 4, tone); else if (e.what === "yum") bits.burst([x, 3, z], 12, 5, tone);
      }
      bits.frame(dt);
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); } bits?.dispose(); him.clear(); root.clear(); root.add(him); body = null; bits = null; act = ""; },
  };
}
