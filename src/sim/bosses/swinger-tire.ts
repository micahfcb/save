/**
 * The idea of the playground in its waves: an empty tire swings to and fro on the giant swing and hurts nobody. Push it from behind while it hangs at one end, and it rushes through the middle:
 * WHOOSH, everybody in its way falls over. So pushing at the right moment is known before the Swing King comes.
 *
 * `state.idea`: parts[0] "tire", act: hang 1.8 (`now` in x is 1: a push counts), swoosh 1.3, whee 2.4 (pushed: there and back again, high), calm. x: e (heading from the hook to the end where it is or was last), now, y (its height), set (so often he has pushed it).
 * Hint: "push", until he has done it once.
 * Events: { type: "boss", what: "push" | "early" | "tire" (it knocks somebody down) }.
 */
import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { dirX, dirZ, distToLine, hyp, wrap } from "../math.ts";
import type { WaveIdea } from "../levels/idea.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { makeSpot, type Spot } from "./boss.ts";
import { BAR, HOOKS, LOW, heightAt, sway } from "./swinger-swing.ts";

const TIME = { hang: 1.8, swoosh: 1.3, whee: 2.4 };
const WIDE = 4.2;
const HIGH = 7;
/** Whoever only hammers the button only makes it wobble, as in the fight. */
const MASH = 4.4;
const SIDE = -0.25;
const R = 1.7;
const him = makeSpot(-2);
him.r = 1.1;
const spots: Spot[] = [];

const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });
const partOf = (w: World) => w.state.idea?.parts[0];
function place(w: World, d: number): void {
  const { x, parts: [p] } = w.state.idea!;
  p.pos[0] = HOOKS[0] + dirX(x.e) * d;
  p.pos[2] = BAR.z + dirZ(x.e) * d;
  x.y = heightAt(Math.abs(d));
}
function go(w: World, act: string, dur: number): void {
  const p = partOf(w)!;
  p.act = act;
  p.t = 0;
  p.dur = dur;
  w.state.idea!.x.now = act === "hang" ? 1 : 0;
}
/** dx, dz: the way of the ball. */
function push(w: World, dx: number, dz: number): boolean {
  const { x, parts: [p] } = w.state.idea!;
  const good = x.now === 1 && w.cheek.vain < MASH && -(dx * dirX(x.e) + dz * dirZ(x.e)) / (hyp(dx, dz) || 1) > SIDE;
  if (good) {
    x.set++;
    go(w, "whee", TIME.whee);
  }
  tell(w, good ? "push" : "early", p.pos);
  return good;
}

export const tire: WaveIdea = {
  start(w) {
    if (w.state.idea) return;
    w.state.idea = { x: { e: Math.PI / 2, now: 0, y: LOW, set: 0 }, parts: [{ id: "tire", pos: [0, 0, BAR.z], heading: 0, act: "hang", t: 0, dur: TIME.hang }] };
    place(w, WIDE);
  },
  step(w) {
    const { x, parts: [p] } = w.state.idea!;
    p.t += STEP;
    const k = p.t / p.dur;
    if (p.act === "hang") {
      x.now = 1;
      place(w, WIDE);
      if (k >= 1) go(w, "swoosh", TIME.swoosh);
    } else if (p.act === "swoosh") {
      place(w, sway(k) * WIDE);
      if (k >= 1) {
        x.e = wrap(x.e + Math.PI);
        go(w, "hang", TIME.hang);
      }
    } else {
      // Far out on the other side and back, and it knocks people down only on the way out.
      const d = k < 0.45 ? sway(k / 0.45) : -sway((k - 0.45) / 0.55);
      place(w, d > 0 ? d * WIDE : d * HIGH);
      if (k < 0.45) for (const u of units(w)) {
        if (u.side !== "crook" || !isAwake(u) || flatDist(u.pos, p.pos) > R) continue;
        makeDizzy(w, u);
        tell(w, "tire", u.pos);
      }
      if (k >= 1) go(w, "hang", TIME.hang);
    }
  },
  /** Once is enough: whoever has pushed it knows it. */
  hint(w) {
    const { x, parts: [p] } = w.state.idea!;
    return !x.set && x.now && w.state.target === -2 ? { hint: "push", at: p.pos } : null;
  },
  spots(w) {
    spots.length = 0;
    const p = partOf(w);
    if (!p || !w.state.idea!.x.now) return spots;
    // Only for whoever stands behind it, with nobody before him. A crook goes first, so the plain kick stays as it is.
    const a = active(w);
    const x = a.pos[0] - p.pos[0];
    const z = a.pos[2] - p.pos[2];
    const e = w.state.idea!.x.e;
    if ((x * dirX(e) + z * dirZ(e)) / (hyp(x, z) || 1) < SIDE + 0.05 || units(w).some((u) => u.side === "crook" && isAwake(u) && flatDist(u.pos, a.pos) < 5)) return spots;
    him.x = p.pos[0];
    him.z = p.pos[2];
    spots.push(him);
    return spots;
  },
  ball(w, x, z, tx, tz) {
    const p = partOf(w);
    if (!p || !w.state.idea!.x.now || distToLine(p.pos[0], p.pos[2], x, z, tx, tz) > (w.kick.at === -2 ? 1.3 : 0.8)) return null;
    const good = push(w, tx - x, tz - z);
    const pos: V3 = [p.pos[0], w.state.idea!.x.y + 0.3, p.pos[2]];
    if (good) say(w, { type: "ballHit", unit: -2, pos, row: 0 });
    else say(w, { type: "ballBlocked", pos, why: "wall" });
    return good ? "hit" : "blocked";
  },
  bomb(w, x, z, r, aimed) {
    const p = partOf(w);
    if (!p || !w.state.idea!.x.now || (aimed !== -2 && hyp(p.pos[0] - x, p.pos[2] - z) > r)) return false;
    const a = active(w).pos;
    const good = push(w, p.pos[0] - a[0], p.pos[2] - a[2]);
    if (good) say(w, { type: "ballHit", unit: -2, pos: at(p.pos), row: 0 });
    return good;
  },
};
