import { STEP, type GameState, type V3 } from "../contract.ts";
import { BULBS, PLUGS } from "../worlds/storm.ts";
import { makeDizzy } from "./crooks/state.ts";
import { cast } from "./ground.ts";
import type { WaveIdea } from "./levels/idea.ts";
import { hyp } from "./math.ts";
import { active, at, isAwake, partnerOf, say, units, type Body, type World } from "./world.ts";

/**
 * World `storm`: one spark that a hero carries to a dark bulb. Touching the bulb lights it. The spark fizzles out after some seconds, and each kick sprays off a part of it,
 * so whoever hammers the button has nothing left when he arrives. At a switch it jumps to the partner.
 * In the waves plates on the ground give it, and a bulb that lights up makes all crooks around it dizzy. At the boss his touch gives it (bosses/zap.ts).
 */
export const SPARK = {
  /** Seconds that it lasts in the waves. The boss gives his own time. */
  time: 9,
  /** So near a bulb, seen from above, is touching it. The one on the wire has no foot, so it is a little less there. */
  touch: 2.3,
  /** What a kick costs. */
  spray: 0.34,
  plug: 1.7, again: 6,
  /** In the waves: so long a bulb burns, and so far its flash reaches. */
  burn: 9, flash: 6.5,
  /** One way of the bulb on the wire. */
  glide: 6.5,
  ease: 0.35,
};
export type Spark = NonNullable<GameState["spark"]>;
export type Bulb = Spark["bulbs"][number];

/** Everything is dark and all plates are ready. Both the waves and the boss begin with it, and what burns already stays. */
export function setUpSpark(w: World): Spark {
  return (w.state.spark ??= { unit: null, left: 0, t: 0, dur: SPARK.time, glide: 0, bulbs: BULBS.map((b) => ({ id: b.id, pos: at(b.pos), used: true, lit: false, on: 0, t: 9 })), plugs: PLUGS.map((p) => ({ pos: at(p), ready: 1 })) });
}

export function charge(w: World, u: Body, seconds = SPARK.time): void {
  const s = w.state.spark!;
  s.unit = u.id;
  s.left = 1;
  s.t = 0;
  s.dur = seconds;
  say(w, { type: "spark", what: "on", pos: at(u.pos) });
}
export function fizzle(w: World): void {
  const s = w.state.spark!;
  if (s.unit === null) return;
  const u = w.byId.get(s.unit);
  s.unit = null;
  s.left = 0;
  if (u) say(w, { type: "spark", what: "fizz", pos: at(u.pos) });
}
export function setLit(w: World, b: Bulb, lit: boolean): void {
  if (b.lit === lit) return;
  b.lit = lit;
  b.t = 0;
  say(w, { type: "spark", what: lit ? "lit" : "dark", pos: at(b.pos) });
}
/** Bulbs that are needed and dark. */
export const darkOnes = (s: Spark) => s.bulbs.filter((b) => b.used && !b.lit);
export function nearestDark(w: World, from: V3): Bulb | undefined {
  let best = Infinity;
  let found: Bulb | undefined;
  for (const b of w.state.spark!.bulbs) {
    if (!b.used || b.lit) continue;
    const d = hyp(b.pos[0] - from[0], b.pos[2] - from[2]);
    if (d >= best) continue;
    best = d;
    found = b;
  }
  return found;
}
/** Everybody who sees the flash. */
function flash(w: World, b: Bulb): void {
  for (const u of units(w)) {
    const dx = u.pos[0] - b.pos[0];
    const dz = u.pos[2] - b.pos[2];
    if (isAwake(u) && hyp(dx, dz) < SPARK.flash) makeDizzy(w, u);
  }
}

export function stepSpark(w: World): void {
  const st = w.state;
  const s = st.spark!;
  const wave = st.phase === "wave";
  s.bulbs.forEach((b, i) => {
    const { pos, to } = BULBS[i];
    if (to) {
      // While nobody needs it, it hurries back to where it begins and waits there, out of the way.
      const whole = SPARK.glide * 2;
      if (b.used && (wave || st.phase === "boss")) s.glide += STEP;
      else if (s.glide % whole > 0.1) s.glide = Math.min(Math.ceil(s.glide / whole) * whole, s.glide + STEP * 4);
      const k = 0.5 - 0.5 * Math.cos((s.glide * Math.PI) / SPARK.glide);
      b.pos[0] = pos[0] + (to[0] - pos[0]) * k;
      b.pos[2] = pos[2] + (to[2] - pos[2]) * k;
    }
    b.t += STEP;
    b.on += Math.max(-STEP / SPARK.ease, Math.min(STEP / SPARK.ease, (b.lit ? 1 : 0) - b.on));
    if (wave && b.lit && b.t > SPARK.burn) setLit(w, b, false);
  });
  const a = active(w);
  const fit = a.act !== "squashed" && a.act !== "turned";
  for (const p of s.plugs) {
    p.ready = Math.min(1, p.ready + STEP / SPARK.again);
    if (!wave || p.ready < 1 || s.unit !== null || !fit || hyp(a.pos[0] - p.pos[0], a.pos[2] - p.pos[2]) > SPARK.plug || !darkOnes(s).length) continue;
    p.ready = 0;
    charge(w, a);
  }
  if (s.unit === null) return;
  for (const e of st.events) {
    if (e.type === "swap" && e.from === s.unit) {
      const from = w.byId.get(e.from)!;
      const to = w.byId.get(e.to)!;
      s.unit = to.id;
      // It is fresh again after the jump, at least half.
      s.left = Math.max(s.left, 0.5);
      say(w, { type: "spark", what: "pass", pos: at(to.pos), from: at(from.pos) });
    } else if ((e.type === "kick" || e.type === "juggle" || e.type === "bombThrown" || (e.type === "power" && e.what === "start")) && e.unit === s.unit) {
      s.left -= SPARK.spray;
      say(w, { type: "spark", what: "spray", pos: at(w.byId.get(e.unit)!.pos) });
    }
  }
  const u = w.byId.get(s.unit);
  s.t += STEP;
  s.left -= STEP / s.dur;
  if (!u || u.act === "squashed" || u.act === "turned" || s.left <= 0) {
    fizzle(w);
    return;
  }
  const b = nearestDark(w, u.pos);
  if (!b || hyp(b.pos[0] - u.pos[0], b.pos[2] - u.pos[2]) > SPARK.touch) return;
  s.unit = null;
  s.left = 0;
  setLit(w, b, true);
  if (wave) flash(w, b);
}

/** Where the partner waits for a pass: beside the dark bulb that is farthest from the hero, on the side of the middle. */
export function passPlace(w: World, out: V3): V3 | null {
  const s = w.state.spark!;
  const p = partnerOf(w);
  const a = active(w);
  if (!p || s.unit !== a.id) return null;
  let far = 0;
  let to: Bulb | undefined;
  for (const b of darkOnes(s)) {
    const d = hyp(b.pos[0] - a.pos[0], b.pos[2] - a.pos[2]);
    if (d <= far) continue;
    far = d;
    to = b;
  }
  if (!to || far < 7) return null;
  const l = hyp(to.pos[0], to.pos[2]) || 1;
  out[0] = to.pos[0] - (to.pos[0] / l) * 3.6;
  out[2] = to.pos[2] - (to.pos[2] / l) * 3.6;
  const free = cast(w.ground, out[0], out[2], 1, 0, 0.1, 0.6, "walk") > 0;
  return free ? out : null;
}

/** The trick is in the waves already: a plate gives the spark, a bulb wants it. A sign shows both steps until he has done them once. */
export const sparkIdea: WaveIdea = {
  start(w) {
    setUpSpark(w);
    fizzle(w);
    w.state.idea = { x: { lit: w.state.idea?.x.lit ?? 0 }, parts: [] };
  },
  step(w) {
    stepSpark(w);
    if (w.state.events.some((e) => e.type === "spark" && e.what === "lit")) w.state.idea!.x.lit++;
    // Nobody carries it out of the wave.
    if (w.state.left === 0) fizzle(w);
  },
  hint(w) {
    const s = w.state.spark!;
    if (w.state.idea!.x.lit > 0) return null;
    if (s.unit === w.state.active) return { hint: "bulb", at: nearestDark(w, active(w).pos)?.pos ?? null, first: true };
    const plug = s.plugs.filter((p) => p.ready === 1).sort((p, q) => far(w, p.pos) - far(w, q.pos))[0];
    return plug && w.state.wave > 1 ? { hint: "plate", at: plug.pos } : null;
  },
};
const far = (w: World, p: V3) => hyp(p[0] - active(w).pos[0], p[2] - active(w).pos[2]);
