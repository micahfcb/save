import { STEP, type Boss, type V3 } from "../../contract.ts";
import { FOUNTAIN, PUMPS, PUMP_R } from "../../worlds/pool.ts";
import { makeDizzy } from "../crooks/state.ts";
import { headingOf, hyp } from "../math.ts";
import { goTo } from "../steer.ts";
import { active, at, flatDist, isAwake, isFit, say, setAct, units, type Body, type World } from "../world.ts";
import type { WaveIdea } from "../levels/idea.ts";

/**
 * The two foot pumps of the pool, in the waves and in the fight. Whoever stands on one pumps.
 * And the trick: whoever is played, stands on a pump and switches, leaves a friend there. He STAYS and pumps on, while the player runs to the other pump with the next hero.
 *
 * The pumps are the first two parts, of `state.idea` in the waves and of the boss in the fight. `act`: "free", or "on" while somebody pumps there. `heading`: where the hose leaves.
 * Numbers, in `x` of the same thing:
 *   on       how many pumps are pressed, 0 to 2
 *   stay     id of the friend who stays on a pump, or 0.  stayAt: which pump.  stayT: for how long already
 *   near     the pump of the played hero, or -1
 * EVENTS { type: "boss", what }: pumpOn, pumpOff, stay (a friend stays behind on a pump), gush (the fountain of the waves).
 */
type Part = NonNullable<Boss["parts"]>[number];
export const makePumps = (stage = 1): Part[] => PUMPS[stage - 1].at.map(([x, z], i) => ({ id: `pump-${i + 1}`, pos: [x, 0, z], heading: headingOf(FOUNTAIN.x - x, FOUNTAIN.z - z), act: "free", t: 0, dur: 0 }));
export const pumpX = () => ({ on: 0, stay: 0, stayAt: -1, stayT: 0, near: -1 });
const memory = (w: World): Record<string, number> => (w.state.boss ?? w.state.idea)!.x;
export const pumps = (w: World): Part[] => (w.state.boss?.parts ?? w.state.idea?.parts ?? []).slice(0, 2);

const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: w.state.boss?.stage ?? 0 });

/** The pump under somebody who flies here, or -1. */
export const pumpAt = (w: World, p: V3): number => pumps(w).findIndex((q) => flatDist(q.pos, p) < PUMP_R);
/** The pump on which the played hero is, or -1. */
export const mine = (w: World): number => memory(w).near;
export const stays = (w: World): Body | undefined => (memory(w).stay ? w.byId.get(memory(w).stay) : undefined);

/** He stays there and pumps. Whoever else stayed is free. */
export function leave(w: World, u: Body, i: number): void {
  const x = memory(w);
  x.stay = u.id;
  x.stayAt = i;
  x.stayT = 0;
  tell(w, "stay", pumps(w)[i].pos);
}
export function letOff(w: World): void {
  const x = memory(w);
  x.stay = 0;
  x.stayAt = -1;
  x.stayT = 0;
}
/** On the middle of the pump, up and down with his arms in the air: the picture shows him pumping. */
export function hold(u: Body, p: V3): void {
  const k = Math.min(1, STEP * 12);
  u.pos[0] += (p[0] - u.pos[0]) * k;
  u.pos[2] += (p[2] - u.pos[2]) * k;
  u.mind.vx = u.mind.vz = u.mind.wx = u.mind.wz = 0;
  u.heading = headingOf(FOUNTAIN.x - u.pos[0], FOUNTAIN.z - u.pos[2]);
  if (u.act !== "cheer" || u.t >= u.dur - 0.05) setAct(u, "cheer", 1.2);
}
/** Who pumps now. `other`: somebody whom the rules have sent to a pump, in the show or in a lesson. In the picture and here they are the same. */
export function stepPumps(w: World, others: readonly Body[] = []): void {
  const x = memory(w);
  const a = active(w);
  const list = pumps(w);
  for (const e of w.state.events) {
    if (e.type !== "swap") continue;
    const from = w.byId.get(e.from);
    // He was on it in the last step.
    if (from && isFit(from) && x.near >= 0 && from.act !== "squashed" && x.stay !== e.from) leave(w, from, x.near);
  }
  const u = stays(w);
  if (u) {
    x.stayT += STEP;
    if (u.id === a.id || !isFit(u) || u.act === "squashed" || u.act === "catchAndSlam") letOff(w);
    else hold(u, list[x.stayAt].pos);
  }
  x.near = a.act === "squashed" || a.act === "turned" ? -1 : pumpAt(w, a.pos);
  // Two on the same pump are no more than one.
  if (x.stay && x.near === x.stayAt) x.near = -1;
  // The thumb is up: he slides to the middle of it, so he never stands at its edge.
  if (x.near >= 0 && w.stick === null && a.carries === undefined) {
    const p = list[x.near].pos;
    a.pos[0] += (p[0] - a.pos[0]) * Math.min(1, STEP * 7);
    a.pos[2] += (p[2] - a.pos[2]) * Math.min(1, STEP * 7);
  }
  x.on = 0;
  list.forEach((p, i) => {
    p.t += STEP;
    const on = x.near === i || (x.stay > 0 && x.stayAt === i) || others.some((o) => flatDist(o.pos, p.pos) < 0.7);
    if (on) x.on++;
    if (on === (p.act === "on")) return;
    p.act = on ? "on" : "free";
    p.t = 0;
    tell(w, on ? "pumpOn" : "pumpOff", p.pos);
  });
}

/** Seconds: from the first stroke to the water, how long it sprays, and how long it fills up again. */
const WATER = { rise: 0.7, spray: 1.5, fill: 3.4 };
/** In the waves a friend stays no longer than that, and whoever flies far away takes him along. */
const LONG = { stay: 16, far: 17 };
/** The sign comes until the water has got so many. */
const KNOWS = 3;
/**
 * In the waves the hoses go to a fountain in the middle of the pool. On the pump: after a moment it sprays, and everybody round it slips and lies dizzy. Both pumps: a much larger ring.
 * `parts[2]` is the fountain, act "still", "rise", "spray", "fill". x: r (how far the water reaches now), knows (how many it has got).
 */
/** Now and then up to three crooks run round the fountain: they want to get wet, and that is the best moment for a pump. Whoever has a hero near him runs away as always. */
const BATH = { every: 21, long: 12, many: 3, r: 2.6, speed: 2.4, shy: 6 };
const BATHES = new Set(["idle", "flee", "hide"]);
function bathe(w: World): void {
  const now = (w.state.phaseT + 1) % BATH.every < BATH.long && w.state.idea!.parts[2].act !== "fill";
  const a = active(w).pos;
  let n = 0;
  for (const u of units(w)) {
    if (u.side !== "crook" || u.kind !== "sneak" || !isAwake(u) || !BATHES.has(u.act)) continue;
    const m = u.mind;
    if (!now || n >= BATH.many || flatDist(u.pos, a) < BATH.shy) {
      // His own brain has him again.
      if (m.think > 1) m.a = m.think = 0;
      continue;
    }
    m.a = m.think = 9;
    n++;
    const way = headingOf(u.pos[0] - FOUNTAIN.x, u.pos[2] - FOUNTAIN.z) + 0.7;
    if (u.act !== "flee") setAct(u, "flee");
    goTo(w, u, FOUNTAIN.x + Math.sin(way) * BATH.r, FOUNTAIN.z - Math.cos(way) * BATH.r, BATH.speed, 0.1);
  }
}

export const fountain: WaveIdea = {
  start(w) {
    w.state.idea = { x: { ...pumpX(), r: FOUNTAIN.one, knows: w.state.idea?.x.knows ?? 0 }, parts: [...makePumps(), { id: "fountain", pos: [FOUNTAIN.x, 0, FOUNTAIN.z], heading: 0, act: "still", t: 0, dur: 0 }] };
  },
  step(w) {
    const { x, parts } = w.state.idea!;
    const f = parts[2];
    const u = stays(w);
    if (u && (active(w).carries !== undefined || x.stayT > LONG.stay || flatDist(u.pos, active(w).pos) > LONG.far)) letOff(w);
    stepPumps(w);
    bathe(w);
    f.t += STEP;
    const to = (act: string, dur: number) => {
      f.act = act;
      f.t = 0;
      f.dur = dur;
    };
    if (f.act === "still" && x.on) to("rise", WATER.rise);
    else if (f.act === "rise") {
      // One step on the pump is enough: a small player never stands still for long.
      if (f.t >= f.dur) {
        x.r = x.on > 1 ? FOUNTAIN.two : FOUNTAIN.one;
        to("spray", WATER.spray);
        tell(w, "gush", f.pos);
      }
    } else if (f.act === "spray") {
      if (x.on > 1) x.r = FOUNTAIN.two;
      for (const c of units(w)) {
        if (!isAwake(c) || flatDist(c.pos, f.pos) > x.r) continue;
        makeDizzy(w, c);
        x.knows++;
      }
      if (f.t >= f.dur) to("fill", WATER.fill);
    } else if (f.act === "fill" && f.t >= f.dur) to("still", 0);
  },
  hint(w) {
    const { x, parts } = w.state.idea!;
    if (x.knows >= KNOWS || (parts[2].act !== "still" && parts[2].act !== "rise") || active(w).carries !== undefined) return null;
    if (!units(w).some((u) => isAwake(u) && hyp(u.pos[0] - FOUNTAIN.x, u.pos[2] - FOUNTAIN.z) < FOUNTAIN.one - 0.3) || x.near >= 0) return null;
    const a = active(w).pos;
    const p = [...parts.slice(0, 2)].sort((p, q) => flatDist(p.pos, a) - flatDist(q.pos, a))[0];
    return flatDist(p.pos, a) < (w.state.hint === "fountain" ? 20 : 17) ? { hint: "fountain", at: p.pos, first: x.knows === 0 && w.state.warnings.length === 0 } : null;
  },
};
