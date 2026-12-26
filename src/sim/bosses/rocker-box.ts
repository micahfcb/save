/**
 * The idea of the rock stage in its waves: one big speaker stands on its record in the middle, and it hurts no hero. Kick it: it turns a quarter with the clock, and BOOM, everybody before it falls over.
 * So a child knows how a speaker turns, and where the sound comes out, before Larry comes.
 *
 * `state.idea`: parts[0] "s0", heading: where its front points. act: ready, turn 0.34, boom 0.7 (the sound flies out), fill 2.2 (its lamps fill up again).
 * x: q (its quarter), done (so often he has kicked it), far (how far the sound flies), hits (whom it got last), key (the piano, see rocker-chain.ts), wait (the sign stays so long).
 * Hint: "boom", at most until he has done it twice, and only when somebody stands where the next quarter points.
 * Events: { type: "boss", what: "turn" | "wind" (BOOM) | "locked" (it is still filling) | "key" }.
 */
import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import type { WaveIdea } from "../levels/idea.ts";
import { dirX, dirZ, distToLine, hyp } from "../math.ts";
import { BALL } from "../tuning.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { makeSpot, type Spot } from "./boss.ts";
import { BLAST, CHAINS, SPEAKER, quarter, reachOf, spin, stepKeys } from "./rocker-chain.ts";

const [{ x: X, z: Z }] = CHAINS[0];
const TIME = { boom: 0.7, fill: 2.2 };
/** Whoever only hammers the button turns it, but nothing comes out. */
const MASH = 4.4;
const spot = makeSpot(-2);
spot.x = X;
spot.z = Z;
spot.r = SPEAKER.r;
const spots: Spot[] = [];

type Part = NonNullable<NonNullable<World["state"]["idea"]>["parts"]>[number];
const go = (p: Part, act: string, dur = 0) => {
  p.act = act;
  p.t = 0;
  p.dur = dur;
};
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });
/** Who stands before it when it is turned like this? */
function before(w: World, q: number): ReturnType<typeof units> {
  const h = quarter(q);
  const far = reachOf(w, X, Z, h);
  return units(w).filter((u) => u.side === "crook" && isAwake(u) && distToLine(u.pos[0], u.pos[2], X + dirX(h), Z + dirZ(h), X + dirX(h) * far, Z + dirZ(h) * far) < BLAST.w / 2 + 0.35);
}
function kicked(w: World): boolean {
  const { x, parts: [p] } = w.state.idea!;
  if (p.act !== "ready" || w.cheek.vain >= MASH) {
    tell(w, "locked", p.pos);
    return false;
  }
  x.q = (x.q + 1) % 4;
  x.done++;
  go(p, "turn", SPEAKER.turn);
  tell(w, "turn", p.pos);
  return true;
}

export const box: WaveIdea = {
  start(w) {
    if (w.state.idea) return;
    w.state.idea = { x: { q: 2, done: 0, far: 0, hits: 0, key: -1, wait: 0 }, parts: [{ id: "s0", pos: [X, 0, Z], heading: quarter(2), act: "ready", t: 0, dur: 0 }] };
  },
  step(w) {
    const { x, parts: [p] } = w.state.idea!;
    p.t += STEP;
    x.wait -= STEP;
    if (p.act === "turn") {
      if (spin(p, x.q)) {
        x.far = reachOf(w, X, Z, quarter(x.q));
        const all = before(w, x.q);
        x.hits = all.length;
        for (const u of all) {
          makeDizzy(w, u);
          u.mind.vx += dirX(quarter(x.q)) * 9;
          u.mind.vz += dirZ(quarter(x.q)) * 9;
        }
        go(p, "boom", TIME.boom);
        tell(w, "wind", p.pos);
      }
    } else if (p.act === "boom" && p.t >= p.dur) go(p, "fill", TIME.fill);
    else if (p.act === "fill" && p.t >= p.dur) go(p, "ready");
    if (p.act !== "turn") p.heading = quarter(x.q);
    // Nobody stands in it.
    for (const u of units(w)) {
      const dx = u.pos[0] - X;
      const dz = u.pos[2] - Z;
      const d = hyp(dx, dz);
      if (d >= SPEAKER.r + 0.35 || u.act === "carried" || u.act === "flying" || u.act === "jailed") continue;
      const k = d > 0.05 ? (SPEAKER.r + 0.35) / d : 0;
      u.pos[0] = X + (k ? dx * k : SPEAKER.r + 0.35);
      u.pos[2] = Z + dz * k;
    }
    stepKeys(w, x);
  },
  hint(w) {
    const { x, parts: [p] } = w.state.idea!;
    if (x.done >= 2 || p.act !== "ready" || flatDist(p.pos, active(w).pos) > BALL.range) return null;
    // The sign stays for a moment, also when the crook walks on.
    if (before(w, (x.q + 1) % 4).length) x.wait = 2.5;
    return x.wait > 0 ? { hint: "boom", at: p.pos } : null;
  },
  spots(w) {
    spots.length = 0;
    // Somebody near him goes first. The speaker has the mark when it would get somebody, or when nobody else is there.
    const a = active(w);
    const { x, parts: [p] } = w.state.idea!;
    if (p.act !== "ready") return spots;
    const near = units(w).some((u) => u.side === "crook" && isAwake(u) && flatDist(u.pos, a.pos) < 5);
    if (!near || before(w, (x.q + 1) % 4).length) spots.push(spot);
    return spots;
  },
  ball(w, x, z, tx, tz) {
    const p = w.state.idea?.parts[0];
    if (!p || distToLine(X, Z, x, z, tx, tz) > SPEAKER.r + (w.kick.at === -2 ? BALL.r : 0)) return null;
    // A ball that is meant for somebody flies over it.
    if (w.kick.at > 0) return null;
    const good = kicked(w);
    if (good) say(w, { type: "ballHit", unit: -2, pos: at(p.pos), row: 0 });
    else say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    return good ? "hit" : "blocked";
  },
  bomb(w, x, z, r, aimed) {
    const p = w.state.idea?.parts[0];
    if (p?.act !== "ready" || (aimed !== -2 && hyp(X - x, Z - z) > r)) return false;
    const good = kicked(w);
    if (good) say(w, { type: "ballHit", unit: -2, pos: at(p.pos), row: 0 });
    return good;
  },
};
