/**
 * Where the boss is drawn, for whoever is one body: between two steps of the rules, in the hands of a hero, in the air, in jail. Every level had written this again.
 *   const stand = createStand({ tall: 2.2 });
 *   frame(dt, state, _e, alpha, time) { if (!stand.frame(state, "glitz", dt, alpha, time)) return; body.matrix.copy(stand.matrix); if (stand.beat) pose(...); }
 * `lift`, `turn`, `lean`, `tip` before the call: what this act adds, such as the height of a jump.
 * heroAt: the same for the hero, from his `Moment`.
 */
import { Matrix4 } from "three";
import type { BossId, GameState, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { centre, place } from "../cast/skeleton.ts";
import type { Moment } from "../heroes/types.ts";

const HELD = 1 / 12, STEP = 1 / 60;
type Options = { /** Metres at size 1. */ tall: number; thick?: number; /** Never smaller than this. */ small?: number; /** Behind the door of the jail: how far, how far beside the middle, how high, how large. */ jail?: { in?: number; side?: number; up?: number; size?: number } };
export function createStand({ tall, thick = 1.2, small = 0.42, jail = {} }: Options) {
  const rows = new Float32Array(12), lifted: V3 = [0, 0, 0], d = [0, 0, 0], at = [0, 0, 0]; let cell: WorldSpec["jail"] | null = null, act = "", tick = -1, last = 0, yaw = 0, liftedYaw = 0, spun = 0;
  const set = (m: Matrix4) => m.set(rows[0], rows[1], rows[2], rows[3], rows[4], rows[5], rows[6], rows[7], rows[8], rows[9], rows[10], rows[11], 0, 0, 0, 1);
  const S = {
    matrix: new Matrix4(), /** What this act adds: metres up, and turns in radians. */ lift: 0, turn: 0, lean: 0, tip: 0,
    /** This frame is the first one of all, or of this act. */ first: true, fresh: true, /** A new pose is due. */ beat: true, tick: 0, size: 1, yaw: 0,
    /** Metres walked, and metres each second. */ way: 0, speed: 0,
    /** For `prepare`. */ open(world: WorldSpec) { cell = world.jail; act = ""; S.way = 0; },
    /** False: he is not here. */
    frame(state: GameState, id: BossId, dt: number, alpha: number, time: number): boolean {
      const b = state.boss; if (!b || b.id !== id || !cell) { act = ""; return false; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, aim = Math.PI - b.heading, now = Math.floor(time / HELD); last = state.time; S.first = act === ""; S.fresh = b.act !== act;
      if (S.first) { for (const i of [0, 1, 2]) { at[i] = b.pos[i]; d[i] = 0; } yaw = aim; S.speed = 0; }
      // A leap from one place to another is no walk.
      if (steps > 0) { for (const i of [0, 1, 2]) { d[i] = (b.pos[i] - at[i]) / steps; at[i] = b.pos[i]; } if (Math.abs(d[0]) + Math.abs(d[2]) > 0.9) d.fill(0); S.speed = Math.hypot(d[0], d[2]) / STEP; S.way += Math.hypot(d[0], d[2]) * steps; }
      if (S.fresh && b.act === "carried") { lifted[0] = at[0]; lifted[2] = at[2]; liftedYaw = yaw; } act = b.act;
      yaw += turn(aim - yaw) * (S.first ? 1 : 1 - Math.exp(-14 * dt)); S.yaw = yaw; spun = act === "flying" ? spun + 11 * dt : 0; S.size = act === "jailed" ? jail.size ?? 0.8 : Math.max(small, b.size); S.beat = now !== tick || S.fresh; S.tick = tick = now;
      const s = S.size, x = at[0] - d[0] * rest, y = at[1] - d[1] * rest, z = at[2] - d[2] * rest, holder = act === "carried" ? holderOf(-1) : null;
      if (holder) held(rows, holder, state, lifted, liftedYaw, tall * s, thick * s, s, time);
      else if (act === "flying") { place(rows, x, y + tall * s / 2, z, yaw + spun, -spun * 0.7, 0, s, s, s); centre(rows, tall / 2); }
      else if (act === "jailed") { const nx = Math.sin(cell.turn), nz = -Math.cos(cell.turn), out = cell.d / 2 - (jail.in ?? 1.6), side = jail.side ?? 0; place(rows, cell.pos[0] + nx * out + nz * side, jail.up ?? 0.5, cell.pos[2] + nz * out - nx * side, Math.PI - cell.turn, 0, 0, s, s, s); }
      else place(rows, x, y + S.lift, z, yaw + S.turn, S.lean, S.tip, s, s, s);
      set(S.matrix); return true;
    },
  };
  return S;
}
/** Here the pose of the cast turns the whole body. */
const WHOLE = new Set(["squashed", "carried", "flying"]), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]), m4 = new Matrix4();
/** Where a boss hero is drawn who bends by himself: of the pose of the cast he takes size and lift only, and a fall as it is. `size`: metres of one unit of his figure. */
export function heroAt(out: Matrix4, m: Moment, size: number): Matrix4 {
  const r = m.place, cast = m.bone("body"); let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
  out.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)); return out.multiply(m4.makeScale(size, size, size));
}
/** Acts of a hero that begin at once, without a soft way into them. */
export const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]);
