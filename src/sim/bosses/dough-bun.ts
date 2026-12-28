/**
 * The idea of Donut Drive in its waves: a big old donut, hard as a wheel, stands on the floor. Kick it: it rolls away from whoever kicked, and everybody in its way falls over.
 * So a child knows how a donut rolls before Dough Don comes.
 *
 * `state.idea`: parts[0] "bun", heading: the way it rolls or has rolled. act: stand, roll, tumble 0.7 (it falls over and gets up), spin 0.8 (somebody only hammers).
 * x: aim (0 no kick now, 1 it would roll, 2 and it would meet somebody), way (the heading of that kick), far (how far it would roll), done (so often it got somebody), hits (in this roll).
 * Hint: "bun", until he has got somebody with it twice, and only while it would meet somebody.
 * Events: { type: "boss", what: "roll" | "bowl" (it has knocked somebody over) | "thud" (it stops) | "whirl" }.
 */
import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { cast, pushOut } from "../ground.ts";
import type { WaveIdea } from "../levels/idea.ts";
import { dirX, dirZ, distToLine, headingOf, hyp, wrap } from "../math.ts";
import { BALL } from "../tuning.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { makeSpot, type Spot } from "./boss.ts";
import { keepOpen } from "./move.ts";

const R = 1.05, FAR = 12, SPEED = 11.5, WIDE = 1.5, MASH = 4.4, START: V3 = [0, 0, 8.6];
/** It bends so far to somebody who stands nearly in its way. */
const BEND = 0.32;
const spot = makeSpot(-2);
spot.r = R;
const spots: Spot[] = [];

type Part = NonNullable<NonNullable<World["state"]["idea"]>["parts"]>[number];
const go = (p: Part, act: string, dur = 0) => {
  p.act = act;
  p.t = 0;
  p.dur = dur;
};
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });
const reachOf = (w: World, p: V3, h: number) => cast(w.ground, p[0], p[2], dirX(h), dirZ(h), FAR, 0.8, "walk");
/** How many bad guys it would meet on this way. */
function meets(w: World, p: V3, h: number, far: number): number {
  let n = 0;
  for (const u of units(w)) if (u.side === "crook" && isAwake(u) && distToLine(u.pos[0], u.pos[2], p[0], p[2], p[0] + dirX(h) * far, p[2] + dirZ(h) * far) < WIDE - 0.2) n++;
  return n;
}
/** Away from the kick, and a little to the side where somebody stands. */
function aimed(w: World, p: V3, h: number): number {
  let best = h, value = meets(w, p, h, reachOf(w, p, h));
  for (const u of units(w)) {
    if (u.side !== "crook" || !isAwake(u) || flatDist(u.pos, p) > FAR) continue;
    const to = headingOf(u.pos[0] - p[0], u.pos[2] - p[2]);
    const n = Math.abs(wrap(to - h)) < BEND ? meets(w, p, to, reachOf(w, p, to)) : 0;
    if (n > value) {
      value = n;
      best = to;
    }
  }
  return best;
}
function kicked(w: World, h: number): boolean {
  const { x, parts: [p] } = w.state.idea!;
  if (p.act !== "stand") return false;
  if (w.cheek.vain >= MASH) {
    go(p, "spin", 0.8);
    tell(w, "whirl", p.pos);
    return false;
  }
  p.heading = aimed(w, p.pos, h);
  x.hits = 0;
  x.gone = 0;
  go(p, "roll");
  tell(w, "roll", p.pos);
  return true;
}

export const bun: WaveIdea = {
  start(w) {
    if (w.state.idea) return;
    w.state.idea = { x: { aim: 0, way: 0, far: 0, done: 0, hits: 0, gone: 0, wait: 0 }, parts: [{ id: "bun", pos: at(START), heading: Math.PI, act: "stand", t: 0, dur: 0 }] };
  },
  step(w) {
    const { x, parts: [p] } = w.state.idea!;
    p.t += STEP;
    x.wait -= STEP;
    if (p.act === "roll") {
      const dx = dirX(p.heading), dz = dirZ(p.heading), free = cast(w.ground, p.pos[0], p.pos[2], dx, dz, SPEED * STEP, 0.8, "walk");
      p.pos[0] += dx * free;
      p.pos[2] += dz * free;
      x.gone += free;
      for (const u of units(w)) if (u.side === "crook" && isAwake(u) && flatDist(u.pos, p.pos) < WIDE) {
        makeDizzy(w, u);
        u.mind.vx += dx * 6;
        u.mind.vz += dz * 6;
        if (!x.hits++) x.done++;
        tell(w, "bowl", p.pos);
      }
      if (free < SPEED * STEP - 1e-6 || x.gone >= FAR) {
        go(p, "tumble", 0.7);
        tell(w, "thud", p.pos);
      }
    } else if (p.dur && p.t >= p.dur) go(p, "stand");
    if (p.act === "stand" && hyp(p.pos[0], p.pos[2] - 3) > 9) {
      // From the edge it rolls back by itself, slowly.
      const d = hyp(p.pos[0], p.pos[2] - 3);
      p.pos[0] -= (p.pos[0] / d) * 1.6 * STEP;
      p.pos[2] -= ((p.pos[2] - 3) / d) * 1.6 * STEP;
    }
    keepOpen(w, p.pos);
    pushOut(w.ground, p.pos, 0.8);
    // Nobody stands in it.
    if (p.act !== "roll") for (const u of units(w)) {
      const dx = u.pos[0] - p.pos[0], dz = u.pos[2] - p.pos[2], d = hyp(dx, dz), near = R * 0.75 + 0.35;
      if (d >= near || u.act === "carried" || u.act === "flying" || u.act === "jailed") continue;
      u.pos[0] = p.pos[0] + (d > 0.05 ? (dx / d) * near : near);
      u.pos[2] = p.pos[2] + (d > 0.05 ? (dz / d) * near : 0);
    }
    // Where a kick would send it now.
    x.aim = 0;
    if (p.act !== "stand" || w.state.target !== -2) return;
    const a = active(w).pos, h = aimed(w, p.pos, headingOf(p.pos[0] - a[0], p.pos[2] - a[2]));
    x.way = h;
    x.far = reachOf(w, p.pos, h);
    x.aim = meets(w, p.pos, h, x.far) ? 2 : 1;
  },
  hint(w) {
    const { x, parts: [p] } = w.state.idea!;
    if (x.done >= 2 || p.act !== "stand" || flatDist(p.pos, active(w).pos) > BALL.range) return null;
    if (x.aim === 2) x.wait = 2;
    return x.wait > 0 ? { hint: "bun", at: p.pos } : null;
  },
  spots(w) {
    spots.length = 0;
    const p = w.state.idea!.parts![0], a = active(w).pos;
    if (p.act !== "stand") return spots;
    // Somebody near him goes first. It has the mark when it would get somebody, or when nobody else is there.
    const h = aimed(w, p.pos, headingOf(p.pos[0] - a[0], p.pos[2] - a[2]));
    if (!meets(w, p.pos, h, reachOf(w, p.pos, h)) && units(w).some((u) => u.side === "crook" && isAwake(u) && flatDist(u.pos, a) < 6)) return spots;
    spot.x = p.pos[0];
    spot.z = p.pos[2];
    spots.push(spot);
    return spots;
  },
  ball(w, x, z, tx, tz) {
    const p = w.state.idea?.parts?.[0];
    if (!p || p.act === "roll" || distToLine(p.pos[0], p.pos[2], x, z, tx, tz) > R + (w.kick.at === -2 ? BALL.r : 0)) return null;
    // A ball that is meant for somebody flies through the hole.
    if (w.kick.at > 0) return null;
    const good = kicked(w, headingOf(tx - x, tz - z));
    if (good) say(w, { type: "ballHit", unit: -2, pos: at(p.pos), row: 0 });
    else say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    return good ? "hit" : "blocked";
  },
  bomb(w, x, z, r, aimed) {
    const p = w.state.idea?.parts?.[0];
    if (p?.act !== "stand" || (aimed !== -2 && hyp(p.pos[0] - x, p.pos[2] - z) > r)) return false;
    const a = active(w).pos, good = kicked(w, headingOf(p.pos[0] - a[0], p.pos[2] - a[2]));
    if (good) say(w, { type: "ballHit", unit: -2, pos: at(p.pos), row: 0 });
    return good;
  },
  posOf: (w) => w.state.idea!.parts![0].pos,
};
