/**
 * Bun Bao of the Dumpling House: a round, shy bun of steamed dough with a small basket as his hat. Kicks sink into him. He loves warm baskets, and when the lid is on he swells up, floats and squeaks.
 * Two draw calls: he, and the small clouds and crumbs that fly. His acts: src/sim/bosses/bao.ts. Shape: bao/shape.ts, material: bao/skin.ts. The baskets and the lid belong to the place (worlds/dimsum/tricks.ts).
 */
import { Group, Matrix4, Mesh } from "three";
import type { Boss, GameEvent, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { VENTS } from "../../worlds/dimsum.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { crown } from "./bao/crown.ts";
import { CALM, createRig, type Pose } from "./bao/rig.ts";
import { buildBao, WIDE } from "./bao/shape.ts";
import { baoSkin, baoUniforms } from "./bao/skin.ts";
import { Bits } from "./word/bits.ts";

const HELD = 1 / 12, STEP = 1 / 60, TALL = 2.5, { sin, cos, max, abs } = Math, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** Past its end and back, like dough. */
const spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-5 * k) * cos(k * 13); };
/** In jail: how far behind the door, how far beside its middle, how high, how large. */
const JAIL = { in: 1.5, side: -0.95, up: 0.5, size: 0.78 };
const FLECKS = ["#fffaf0", "#f3e7d6", "#ffd9c4"];
/** The first vent, into which he hops in the show, and the partner beside it with the lid. */
const S = VENTS[0];
export const view: BossView = { stage: { at: [-3.4, 2.5, -2.4], headings: [0.05, -0.25, 0.35, -0.5], keep: [[S[0], 0, S[2] + 1.6], [S[0], 0, S[2] + 1.6], [-1.5, 0, -2.6]], climb: 0.10, fit: [9.8, 8.8], go: 1, back: 1.1, face: true, until: 5.9 }, slim: { back: 2.2, lean: 0.35 } };
bossSize.bao = { shade: 1.45, high: -40, wide: 0.5 };
export const baoStats = { calls: 0, triangles: 0 };

/** These follow their goal at once. */
const HARD = new Set<string>(["dizzy", "footL", "footR", "strideL", "strideR", "happy", "arms", "feet", "ring", "roll", "shut"]);
const SNAP = new Set(["hop", "zoom", "splat", "roll", "out"]);

function want(b: Boss, time: number, beat: number): Pose {
  const t = b.t, k = clamp(t / max(0.01, b.dur)), odd = beat % 2 ? 1 : -1, breath = sin(time * 2.2), o: Pose = { ...CALM, tall: 1 + 0.022 * breath, wide: 1 - 0.014 * breath, side: 0.03 * sin(time * 1.1) };
  if ((time * 0.31) % 1 > 0.96) o.shut = 1;
  switch (b.act) {
    // He rolls in, is on his feet, and only then his hat comes down.
    case "rise": { const u = spring((k - 0.55) / 0.45); if (k < 0.55) Object.assign(o, { roll: -(1 - k / 0.55) * 7, arms: 0, feet: 0, shut: 1, happy: 1, hatUp: 1.5, tall: 0.96 }); else Object.assign(o, { tall: 0.78 + 0.22 * u, wide: 1.14 - 0.14 * u, hatUp: 1.4 * (1 - soft((k - 0.6) / 0.25)), open: 0.3, eyes: 1.1, browUp: 0.08, upL: 0.5, upR: 0.5, jelly: 0.03 }); if (b.dur > 1.2) Object.assign(o, { roll: 0, arms: 1, feet: 1, shut: 0, hatUp: 0.3 * max(0, sin(t * 6)), tall: 1 + 0.08 * sin(t * 9), open: 0.2, upL: 0.6, upR: 0.6 }); break; }
    // Everybody looks at him: he looks away, and his hands meet.
    case "shy": Object.assign(o, { gx: -0.9, gy: -0.6, side: -0.10 + 0.05 * sin(t * 8), front: 0.10, blush: 1, inL: 1, inR: 1, outL: 0.7, outR: 0.7, upL: 0.05, upR: 0.05, browTurn: -0.5, browUp: 0.04, smile: 1, mouth: 0.8, footL: 0.12 * max(0, sin(t * 9)) }); break;
    case "still": Object.assign(o, { inL: 0.7, inR: 0.7, outL: 0.55 + 0.04 * odd, outR: 0.55 - 0.04 * odd, upL: 0.06, upR: 0.06, gx: 0.6 * sin(time * 0.9), blush: 0.75 }); break;
    // Small soft hops, boing boing. He is not used to being cross.
    case "walk": { const a = t * 6.6, h = abs(sin(a)), down = 1 - h; Object.assign(o, { tall: 0.90 + 0.17 * h, wide: 1.07 - 0.10 * h, footL: 0.16 * h, footR: 0.16 * h, side: 0.12 * sin(a * 0.5 + 0.4), upL: 0.18 + 0.34 * h, upR: 0.18 + 0.34 * h, outL: 0.2, outR: 0.2, hatUp: 0.13 * max(0, sin(a - 0.7)), jelly: 0.012 + 0.02 * down, browTurn: 0.30, mouth: 0.8, smile: 0.15, front: 0.05 }); break; }
    // He curls up and turns on the spot, faster and faster.
    case "wind": { const g = spring(t / 0.4); Object.assign(o, { tall: 1 - 0.12 * g, wide: 1 + 0.07 * g, front: 0.12 * g - 0.05 * odd * k, side: 0.03 * odd * k, browTurn: 0.65, eyes: 0.86, mouth: 1.1, open: 0, smile: -0.8, upL: 0.05, upR: 0.05, outL: 0.7, outR: 0.7, inL: 0.8, inR: 0.8, blush: 0.95, jelly: 0.03, hatTilt: 0.10 + 0.08 * odd * k }); if (t > 0.75) Object.assign(o, { roll: -((t - 0.75) ** 2) * 9, arms: 0, feet: 0 }); break; }
    // His hat stays on top while he rolls below it.
    case "roll": Object.assign(o, { roll: t * 10.5 + 0.0, arms: 0, feet: 0, tall: 0.97, wide: 1, shut: 1, happy: 1, hatUp: 0.05 + 0.05 * odd, hatTilt: 0.05 * odd, jelly: 0.02 }); break;
    case "pant": { const p = sin(t * 15); Object.assign(o, { tall: 0.86 + 0.05 * p, wide: 1.09 - 0.03 * p, open: 0.42, smile: 0.7, tongue: 1, mouth: 1, eyes: 0.95, shut: k > 0.75 ? 0 : 0.35, browTurn: -0.6, blush: 1, upL: 0.02, upR: 0.02, outL: 0.1, outR: 0.1, hatTilt: 0.32, strideL: 0.25, strideR: 0.25, front: -0.06 }); break; }
    // Mmmh. The warmth of a basket.
    case "smell": { const s = max(0, sin(t * 13)); Object.assign(o, { tall: 1.06 + 0.04 * s, front: 0.20, eyes: 1.18, browUp: 0.12, browTurn: -0.4, blush: 1, open: 0.05, smile: 1, mouth: 1.1, inL: 0.9, inR: 0.9, outL: 0.9, outR: 0.9, upL: 0.15, upR: 0.15 }); break; }
    case "hop": case "out": { const up = sin(k * Math.PI); Object.assign(o, k < 0.82 ? { tall: 1 + 0.2 * up, wide: 1 - 0.1 * up, upL: 0.9, upR: 0.9, outL: 0.1, outR: 0.1, open: 0.4, smile: 1, shut: 1, happy: 1, hatUp: 0.35 * max(0, sin(k * 4.4 - 0.6)), footL: -0.1, footR: -0.1, blush: 0.9 } : { tall: 0.82, wide: 1.12, upL: 0.4, upR: 0.4, open: 0.1, shut: 1, happy: 1, hatUp: 0.12, jelly: 0.04, blush: 1 }); if (b.act === "out") Object.assign(o, { shut: 0, happy: 0, open: 0.15, smile: -0.2, eyes: 1.05 }); break; }
    // Cozy. He hums with closed eyes and sways. When somebody comes near with the lid he peeps.
    case "sit": { const s = time * 2.6, hum = max(0, sin(s * 2)); Object.assign(o, { tall: 0.92 + 0.03 * sin(s * 2), wide: 1.05 - 0.02 * sin(s * 2), side: 0.15 * sin(s), shut: 1, happy: 1, blush: 1, warm: 0.45, open: 0.05 + 0.13 * hum, smile: 1, mouth: 0.75, inL: 0.9, inR: 0.9, outL: 0.75, outR: 0.75, upL: 0.05, upR: 0.05, feet: 0, hatTilt: 0.10 - 0.10 * sin(s), browTurn: -0.35, browUp: 0.05 }); if (b.x.hops > 0 && b.x.held === 4 && beat % 14 < 8) Object.assign(o, { shut: 0, happy: 0, eyes: 1.1, smile: 1 }); break; }
    // The lid presses him down. Then the steam comes from below, and he grows.
    case "steam": { const p = soft(k / 0.16) * (1 - soft((k - 0.25) / 0.25)), g = soft((k - 0.3) / 0.7); Object.assign(o, { tall: 1 - 0.26 * p + 0.03 * odd * g, wide: 1 + 0.12 * p - 0.02 * odd * g, puff: g * 0.96, warm: 0.4 + 0.6 * g, eyes: 1 + 0.25 * g, shut: k < 0.28 ? 1 : 0, happy: 0, browUp: 0.16 * g, browTurn: -0.5, open: 0.12 + 0.12 * g, mouth: 0.55, smile: 0, blush: 1, upL: 0.1 + 0.5 * g, upR: 0.1 + 0.5 * g, outL: 0.1, outR: 0.1, feet: 0, jelly: 0.015 + 0.03 * g }); break; }
    // Round as a balloon. He paddles with everything he has, and squeaks.
    case "float": { const s = max(0, sin((t / 0.8) * Math.PI * 2 - 0.4)) ** 2, p = t * 11; Object.assign(o, { puff: 1, tall: 1 + 0.05 * s, wide: 1 - 0.035 * s, side: 0.10 * sin(t * 1.9), front: 0.08 * cos(t * 1.5), warm: 0.8, eyes: 1.18, gx: 0.8 * sin(t * 2.3), gy: -0.5, browUp: 0.18, browTurn: -0.6, open: 0.10 + 0.32 * s, mouth: 0.5 + 0.1 * s, smile: 0, blush: 1, upL: 0.55 + 0.22 * sin(p), upR: 0.55 - 0.22 * sin(p), outL: 0.15 * cos(p), outR: -0.15 * cos(p), footL: 0.13 * sin(p), footR: -0.13 * sin(p), strideL: 0.14 * cos(p), strideR: -0.14 * cos(p), hatUp: 0.06 * s, jelly: 0.012 }); break; }
    case "sag": Object.assign(o, { puff: 1 - soft(k), tall: 1 - 0.14 * soft(k) + 0.04 * odd * (1 - k), wide: 1 + 0.06 * soft(k), warm: 0.6 * (1 - k) + 0.3, open: 0.22, mouth: 0.5, smile: 0, shut: 0.45, browTurn: -0.6, tongue: k * 0.6, upL: 0.4 * (1 - k), upR: 0.4 * (1 - k), feet: 0, jelly: 0.05 * (1 - k) }); break;
    // Pffft! The air comes out of him, and he flies loops.
    case "zoom": Object.assign(o, { puff: 0.96 * (1 - soft((k - 0.1) / 0.85)), tall: 1.08 + 0.05 * odd, wide: 0.95, front: 0.3, open: 0.5, mouth: 0.62, smile: 0, eyes: 1.25, browUp: 0.22, browTurn: -0.7, blush: 1, warm: 0.5 * (1 - k), upL: 0.95, upR: 0.95, outL: -0.2, outR: -0.2, footL: 0.1 * odd, footR: -0.1 * odd, strideL: -0.3, strideR: -0.3, hatUp: 0.25 + 0.1 * odd, hatTurn: t * 12, jelly: 0.05 }); break;
    // As flat as a pancake. Then he pops up again.
    case "splat": { const up = spring((t - b.dur * 0.58) / 0.36), g = clamp(1 - up, -0.2, 1); Object.assign(o, { tall: 1 - 0.76 * g, wide: 1 + 0.55 * g, open: 0.10 * (1 - g), smile: 0.2, shut: g > 0.5 ? 1 : 0, happy: 0, browUp: 0.1, browTurn: -0.5, upL: 0.42, outL: 0, upR: 0.42, outR: 0, hatUp: 0.55 * max(0, sin((t / b.dur) * 9)) * (1 - k), hatTilt: 0.10 + 0.3 * g, jelly: 0.05, feet: g > 0.4 ? 0 : 1 }); break; }
    case "dizzy": Object.assign(o, { tall: 0.84 + 0.02 * breath, wide: 1.10, side: 0.24 * sin(time * 2.1), front: 0.10 * cos(time * 2.1), dizzy: 1, open: 0.22, smile: 0.5, mouth: 0.9, tongue: 0.6, browTurn: -0.45, blush: 0.9, upL: 0.05, upR: 0.05, outL: 0.05, outR: 0.05, strideL: 0.25, strideR: 0.25, hatTilt: 0.42, ring: 1, jelly: 0.03 }); break;
    case "carried": case "flying": Object.assign(o, { dizzy: 1, open: 0.4, smile: 0.2, mouth: 0.8, side: 0.2 * sin(time * 8), jelly: 0.06, upL: 0.85 + 0.1 * odd, upR: 0.75 - 0.1 * odd, footL: 0.12 * odd, footR: -0.12 * odd, hatTilt: 0.3, hatUp: 0.05 }); break;
    // It is warm and dry, and everybody looks. He waves a little.
    case "jailed": { const waves = sin(time * 0.9) > 0; Object.assign(o, { shut: waves ? 1 : 0, happy: 1, blush: 1, smile: 1, mouth: 1, browTurn: -0.4, side: 0.07 * sin(time * 1.7), upL: waves ? 0.72 + 0.09 * sin(time * 11) : 0.06, outL: waves ? 0.3 : 0.6, inL: waves ? 0 : 0.8, upR: 0.06, outR: 0.6, inR: 0.8, gx: 0.4 * sin(time) }); break; }
  }
  return o;
}

export function createBao(): ScenePart {
  const root = new Group(), own = baoUniforms(), rig = createRig(own), now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], base = new Matrix4(); root.name = "bao"; root.matrixAutoUpdate = false;
  let body: Mesh | null = null, bits: Bits | null = null, jail: WorldSpec["jail"], act = "", beat = -1, yaw = 0, liftedYaw = 0, spun = 0, fired = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, low = false, hurt = 9, rolled = 0;
  const once = (bit: number, when: boolean) => when && !(fired & bit) ? ((fired |= bit), true) : false;
  /** Small clouds of steam and flour. */
  function spray(b: Boss, t: number, k: number): void {
    if (!bits) return; const n = (a: number) => Math.round(a * (low ? 0.6 : 1));
    if (b.act === "steam" && once(1, k > 0.3)) bits.burst(0, x, 0.7, z, n(14), 5, 3.4, 0.17, 0.9, 2);
    if (b.act === "zoom") { if (once(1, true)) bits.burst(0, x, y + 1, z, n(20), 6, 5, 0.2, 1.1, 2); for (let i = 1; i < 14; i++) if (once(1 << i, k > i / 15)) bits.throw(0, x - sin(b.heading) * 1.1, y + 0.8, z + cos(b.heading) * 1.1, -sin(b.heading) * 5, 0.8, cos(b.heading) * 5, 0.24 - 0.008 * i, 0.75, i % 2); }
    if (b.act === "splat" && once(1, true)) bits.burst(0, x, 0.15, z, n(18), 6.5, 2.4, 0.16, 0.9, 3);
    if ((b.act === "hop" || b.act === "out") && once(1, k > 0.92)) bits.burst(0, x, 0.6, z, n(8), 4, 2.6, 0.11, 0.7, 2);
    if (b.act === "roll") for (let i = 0; i < 8; i++) if (once(1 << i, t > i * 0.12)) bits.throw(0, x, 0.2, z, sin(i * 2.4) * 2, 2.6, cos(i * 2.4) * 2, 0.13, 0.7, i % 3);
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; low = tier === "low"; const g = buildBao(low ? 0.6 : tier === "mid" ? 0.8 : 1); body = new Mesh(g, baoSkin(own)); body.frustumCulled = false; body.name = "bao"; root.add(body);
      bits = new Bits(low ? 26 : 48, FLECKS, false, 0.25); root.add(bits.mesh); baoStats.calls = 2; baoStats.triangles = g.index!.count / 3 + bits.triangles;
    },
    frame(dt, state, events, alpha, time) {
      const b = state.boss; if (!body || !bits) return; bits.frame(dt); const here = !!b && b.id === "bao"; body.visible = here; if (!b || !here) { act = ""; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading, tick = Math.floor(time / HELD), k = clamp(b.t / max(0.01, b.dur)); last = state.time;
      if (first) { [x, y, z] = b.pos; dx = dy = dz = 0; yaw = aim; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (abs(dx) + abs(dz) > 0.9) dx = dy = dz = 0; if (b.act === "roll") rolled += Math.hypot(b.pos[0] - x, b.pos[2] - z); [x, y, z] = b.pos; }
      if (fresh) { fired = 0; if (b.act === "roll") rolled = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; }
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-(b.act === "zoom" ? 16 : 9) * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0;
      // A kick in vain: his dough gives on the side from where the ball came.
      hurt += dt; for (const e of events as GameEvent[]) if (e.type === "ballBlocked" && b.act !== "float") { const ax = e.pos[0] - x, az = e.pos[2] - z, l = Math.hypot(ax, az); if (l > 4 || l < 0.01) continue; hurt = 0; const s = sin(yaw), c = cos(yaw); own.uDent.value.set((ax * c - az * s) / l, 0, (ax * s + az * c) / l, 0); }
      own.uDent.value.w = hurt > 1.2 ? 0 : 0.78 * Math.exp(-hurt * 3.4) * cos(hurt * 15) * (hurt < 0.05 ? hurt / 0.05 : 1);
      const caught = b.act === "jailed", size = caught ? JAIL.size : b.size, px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.3 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.3, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (caught) { const n = jail, nx = sin(n.turn), nz = -cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, size, size, size); }
      else place(rows, px, py, pz, yaw, 0, 0, size, size, size);
      const r = rows; base.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); spray(b, b.t, k);
      if (tick !== beat || fresh) {
        beat = tick; const goal = want(b, time, tick), soon = first || (fresh && SNAP.has(b.act)) ? 1 : ["splat", "walk", "steam", "zoom", "hop", "rise", "float"].includes(b.act) ? 0.8 : 0.45; if (b.act === "roll") goal.roll = rolled / WIDE;
        for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = HARD.has(n) ? goal[n] : now[n] + (goal[n] - now[n]) * soon;
      }
      rig.pose(base, now, tick * HELD, 0);
      // The lid of the steamer lies on his hat.
      const c = cos(yaw), s = sin(yaw), t = rig.top; crown.x = px + (t[0] * c + t[2] * s) * size; crown.y = py + (t[1] + now.hatUp - 0.06) * size; crown.z = pz + (t[2] * c - t[0] * s) * size; crown.yaw = yaw; crown.tip = -now.side * 0.7; crown.size = size;
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as { dispose(): void }).dispose(); } bits?.dispose(); root.clear(); body = null; bits = null; act = ""; },
  };
}
