/**
 * The Robo Spider of the Night Bedroom: a wind-up toy as large as a car, of black plastic, in blue rubber boots. One draw call for all of him. Shapes: spider/shape.ts, look: spider/plastic.ts, feet and eyes: spider/rig.ts, poses: spider/moves.ts.
 * It reads the state of the rules and changes nothing. Acts and numbers: sim/bosses/spider.ts. The arrow that a crook steals is drawn by the world (worlds/bedroom/remote.ts).
 */
import { Group, Matrix4, Mesh } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { centre, place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { Bits } from "./word/bits.ts";
import { ENTER, SNAP, want } from "./spider/moves.ts";
import { plastic, spiderUniforms } from "./spider/plastic.ts";
import { createRig, toward, type Hand } from "./spider/rig.ts";
import { BONE, buildSpider, HIGH } from "./spider/shape.ts";

/** Meters of one unit of his shape in the arena. */
const BIG = 1.2;
const HELD = 1 / 12, STEP = 1 / 60, SMALL = 0.42, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** On his back the middle of him is so high: he stands on his key. */
const OVER = 1.72;
/** In jail: how far behind the door, how high, how large. */
const JAIL = { in: 1.9, up: 1.05, size: 0.74 };
bossSize.spider = { shade: 2.0, high: 3.3, wide: 1.4 };
export const spiderStats = { calls: 0, triangles: 0 };
/** Turn of the key in each act, radians in a second. */
const KEY: Record<string, number> = { still: 2.2, drive: 9, crouch: -16, pounce: 20, hiccup: -9, puzzled: 1.2, thud: 2, hop: 9, enter: 1, glare: 0, flip: 14, back: 0, roll: 6, spring: 16, unwind: 3, carried: 1, flying: 8 };

export function createSpider(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "spider"; him.matrixAutoUpdate = false; root.add(him); const own = spiderUniforms(), rig = createRig(own), rows = new Float32Array(12), lifted: V3 = [0, 0, 0], m4 = new Matrix4(), flipped = new Matrix4();
  let body: Mesh | null = null, bits: Bits | null = null, jail: WorldSpec["jail"], act = "", beat = -1, last = 0, fired = 0, key = 0, yaw = 0, liftedYaw = 0, spun = 0, top = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, low = false, side = 1;
  const once = (bit: number, when: boolean) => when && !(fired & bit) ? ((fired |= bit), true) : false;
  /** How far he is turned on his back, 0 to 1. */
  const over = (b: Boss, k: number) => b.act === "flip" ? soft(k * 1.15) : b.act === "back" ? 1 : b.act === "roll" ? 1 - soft(k / 0.7) : b.act === "spring" ? ((b.x.left ?? 1) > 0 ? 1 - soft((b.t - 0.82) / 0.36) : 1) : b.act === "unwind" ? 1 - soft(k / 0.3) : 0;
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; rig.reset(); if (body) return; low = tier === "low"; body = new Mesh(buildSpider(!low), plastic(own)); body.frustumCulled = false; body.name = "spider"; him.add(body); bits = new Bits(low ? 18 : 34, ["#a8f25a", "#3f7fe6", "#c9ced8", "#f6f1e4"], true, 0.8); root.add(bits.mesh);
      spiderStats.calls = 2; spiderStats.triangles = body.geometry.index!.count / 3 + bits.triangles;
    },
    frame(dt, state, events, alpha, time) {
      const b = state.boss; if (!body || !bits) return; bits.frame(dt); him.visible = !!b && b.id === "spider"; if (!b || b.id !== "spider") { act = ""; return; }
      const run = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading, k = clamp(b.t / Math.max(0.01, b.dur)); last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = aim; rig.reset(); }
      if (run > 0) { dx = (b.pos[0] - x) / run; dy = (b.pos[1] - y) / run; dz = (b.pos[2] - z) / run; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh) { fired = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } if (b.act === "flip") { side = (b.x.leg ?? 1) < 0 ? -1 : 1; top = 0; } if (b.act === "thud") rig.jolt(0, -9); if (b.act === "flip" || b.act === "spring") rig.jolt(8 * side, 8); if (b.act === "hiccup") rig.jolt(5, -10); }
      act = b.act; yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-10 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0;
      // Like a top: fast at first, then slower, and before he gets up he hardly turns.
      const lies = b.act === "back" || b.act === "spring"; top += dt * (b.act === "flip" ? 5 : lies ? 1.5 + 5.5 * Math.exp(-b.t * 0.55) : 0); if (!lies && b.act !== "flip" && over(b, k) === 0) top = 0;
      const caught = b.act === "jailed", won = state.phase === "won", size = caught ? JAIL.size : BIG * Math.max(SMALL, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null, back = over(b, k);
      if (holder) held(rows, holder, state, lifted, liftedYaw, 2.5 * size, 1.7 * size, size, time);
      else if (b.act === "flying") { place(rows, px, py + HIGH * size, pz, yaw + spun, -spun * 0.7, 0, size, size, size); centre(rows, HIGH); }
      else if (caught) { const n = jail, out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + sin(n.turn) * out, JAIL.up, n.pos[2] - Math.cos(n.turn) * out, Math.PI - n.turn, 0, 0, size, size, size); }
      else {
        let high = 0; if (b.act === "enter") high = k < ENTER.down ? 8 * (1 - soft((k - 0.2) / (ENTER.down - 0.2))) + 1.5 : k < ENTER.hang ? 1.5 + 0.28 * Math.exp(-(k - ENTER.down) * 9) * sin((k - ENTER.down) * 34) : 1.5 * (1 - ((k - ENTER.hang) / 0.12) ** 2); high = Math.max(0, high);
        const hop = b.act === "flip" ? 1.5 * sin(k * Math.PI) : b.act === "roll" ? 0.7 * sin(clamp(k / 0.7) * Math.PI) : b.act === "spring" ? 0.9 * Math.exp(-b.t * 3) * Math.abs(sin(b.t * 9)) + (b.x.left > 0 ? 0.7 * sin(clamp((b.t - 0.82) / 0.36) * Math.PI) : 0) : 0;
        place(rows, px, py + high + hop + back * (OVER - HIGH) * size, pz, yaw + top, 0, 0, size, size, size);
      }
      const r = rows; m4.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1);
      // On his back: turned around the middle of his body, and he nods while he spins.
      if (back > 0) { const reel = lies ? 0.09 : 0; m4.multiply(flipped.makeTranslation(0, HIGH, 0)).multiply(flipped.makeRotationZ(Math.PI * back * side + reel * sin(b.t * 5.2))).multiply(flipped.makeRotationX(reel * Math.cos(b.t * 5.2))).multiply(flipped.makeTranslation(0, -HIGH, 0)); }
      him.matrix.copy(m4); him.matrixWorldNeedsUpdate = true;
      const tick = Math.floor(time / HELD); if (tick !== beat || fresh) {
        beat = tick; const goal = want(b, time, won), tx = b.x.tx, tz = b.x.tz; if (tx !== undefined && ["enter", "still", "crouch", "drive", "glare"].includes(b.act)) { const a = turn(Math.atan2(tx - x, tz - z) - yaw); goal.gx += clamp(sin(a) * 1.1, -0.7, 0.7); goal.look += clamp(a, -0.4, 0.4) * 0.6; }
        toward(rig.now, goal, first || (fresh && SNAP.has(b.act)) ? 1 : b.act === "hiccup" || b.act === "spring" || b.act === "enter" ? 0.8 : 0.5);
      }
      key += dt * (caught ? (won ? 4 : 0.4) : b.act === "dizzy" ? 0 : KEY[b.act] ?? 2) * (b.act === "unwind" ? 1 - k : 1); const left = b.x.left ?? 4;
      // While he is puzzled he scratches his head with one boot. In jail two boots hold the bars.
      const hand: Hand | null = b.act === "puzzled" ? { leg: 0, at: [0.75 + 0.10 * sin(b.t * 22), 2.15 + 0.12 * sin(b.t * 22), 1.5] , k: soft((b.t - 0.3) / 0.25) * (1 - soft((b.t - 2.1) / 0.3)) } : won && caught ? { leg: 1, at: [-1.5, 2.3 + 0.2 * sin(time * 9), 1.2], k: 1 } : null;
      rig.frame(dt, m4, size, time, key, left, b.act === "spring" ? soft(b.t / 0.10) : 1, hand ? [hand] : undefined);
      // The thread that he comes down on.
      const thread = own.uBone.value[BONE.thread]; if (b.act === "enter" && k < ENTER.hang + 0.02) thread.makeScale(1, 14, 1).setPosition(0, HIGH + 1.7, -0.12); else if (b.act === "enter") thread.makeScale(1, 14, 1).setPosition(0, HIGH + 1.7 + 30 * (k - ENTER.hang), -0.12); else thread.makeScale(0, 0, 0);
      const n = (a: number) => Math.round(a * (low ? 0.6 : 1)); if (b.act === "thud" && once(1, true)) bits.burst(1, px, 0.1, pz, n(14), 5, 2.6, 0.11, 0.7, 4); if (b.act === "flip" && once(1, true)) bits.burst(1, px + side * 1.4, 1.6, pz, n(18), 4.5, 4.6, 0.13, 0.9, 4); if (b.act === "spring" && once(1, true)) bits.burst(1, px, 2.6, pz, n(20), 4, 6, 0.13, 1.1, 4); if (b.act === "hiccup" && once(1, k > 0.14)) bits.burst(1, px, 2.6, pz, n(8), 2.4, 3, 0.10, 0.8, 3);
      for (const e of events) if (e.type === "ballBlocked" && b.act !== "enter") rig.jolt(4, 4);
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); bits?.dispose(); him.clear(); root.clear(); root.add(him); body = null; bits = null; act = ""; },
  };
}

/** The arrows on the floor point as the stick does, so in the fight the camera looks straight at the bed and does not turn with the hero. All four of them are to be seen, also when he is close to the spider: on an upright screen at least the lowest, when it is the one that helps. */
const DOWN = 1;
export const view: BossView = {
  tall: true,
  stage: { at: [0, 1.7, -0.6], headings: [0, 0.14, -0.14], keep: [[0, 0, -4], [0, 0, 4.3], [9, 0, -4], [-9, 0, -4]], climb: 0.10, fit: [25, 9], go: 1.1, back: 1.1, until: 5.9 },
  sheet(b, hero, upright) { return ["dizzy", "carried", "flying", "jailed", "enter", "glare", "hiccup"].includes(b.act) || b.x.demo ? null : upright ? { turn: 0, back: 9 + 4.5 * soft(hero.z / 3), climb: 0.14, at: [b.pos[0] * 0.62, b.x.calls === DOWN ? 7 : 1.5], lean: 0.8, most: b.x.calls === DOWN ? 6 : 2.3 } : { turn: 0, back: 4.2, climb: 0.16, at: [b.pos[0] * 0.35, 9], lean: 0.85, most: 7.5 }; },
};
