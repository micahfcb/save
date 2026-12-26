/**
 * The idea of the race track in its waves: a small wind-up cart drives laps on the road and hurts nobody. Kick the arrow of the first switch while it burns, and the cart takes the side road,
 * rushes through the middle and into the wall of tires. BOING: everybody near its way falls over. So the arrow is known before Turbo comes.
 *
 * `state.idea`: parts[0] "switch0", with the acts of the boss ("wait", "now", "set", "twang"), and parts[1] "cart": `act` lap, side, boing 0.9 (it tumbles in the air), back 1.4 (it drives home). x: s, k, y (its height), set (so often he has turned the arrow).
 * Hint: "flip", until he has done it once.
 * Events: { type: "boss", what: "set" | "early" | "cart" (it knocks somebody down) | "boing" }.
 */
import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { distToLine, headingOf, hyp, turnTo } from "../math.ts";
import type { WaveIdea } from "../levels/idea.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { makeSpot, type Spot } from "./boss.ts";
import { FORKS, around, nearest, onLoop, onRoad, roadLong, type On } from "./turbo-track.ts";

const SPEED = 7;
const FAST = 11;
const WINDOW = { long: 4, last: 0.25 };
/** Whoever only hammers the button turns the arrow right round, as in the fight. */
const MASH = 4.4;
const R = { way: 1.7, boing: 3.4 };
const [F] = FORKS;
const here: On = { x: 0, z: 0, heading: 0 };
const arrow = makeSpot(-2);
arrow.x = F.at[0];
arrow.z = F.at[1];
arrow.r = 1.15;
const spots: Spot[] = [];

type Part = NonNullable<NonNullable<World["state"]["idea"]>["parts"]>[number];
const go = (p: Part, act: string, dur = 0) => {
  p.act = act;
  p.t = 0;
  p.dur = dur;
};
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });
function bump(w: World, pos: V3, r: number): void {
  for (const u of units(w)) {
    if (u.side !== "crook" || !isAwake(u) || flatDist(u.pos, pos) > r) continue;
    makeDizzy(w, u);
    tell(w, "cart", u.pos);
  }
}
/** A kick or a bomb on the arrow. */
function turn(w: World): boolean {
  const p = w.state.idea!.parts[0];
  const good = p.act === "now" && w.cheek.vain < MASH;
  if (good) w.state.idea!.x.set++;
  go(p, good ? "set" : "twang", good ? 0 : 0.8);
  tell(w, good ? "set" : "early", p.pos);
  return good;
}

export const cart: WaveIdea = {
  start(w) {
    const old = w.state.idea;
    if (old) return;
    onLoop(40, here);
    w.state.idea = {
      x: { s: 40, k: 0, y: 0, set: 0 },
      parts: [
        { id: "switch0", pos: [F.at[0], 0, F.at[1]], heading: Math.PI / 2, act: "wait", t: 0, dur: 0 },
        { id: "cart", pos: [here.x, 0, here.z], heading: here.heading, act: "lap", t: 0, dur: 0 },
      ],
    };
  },
  step(w) {
    const { x, parts: [p, c] } = w.state.idea!;
    p.t += STEP;
    c.t += STEP;
    const eta = c.act === "lap" ? around(F.s - x.s) / SPEED : 99;
    if (p.act === "twang" && p.t >= p.dur) go(p, "wait");
    if (p.act === "wait" || p.act === "now") {
      const act = eta < WINDOW.long && eta > WINDOW.last ? "now" : "wait";
      if (act !== p.act) go(p, act);
    }
    const aside = p.act === "set" ? Math.PI / 2 + 0.9 : Math.PI / 2;
    p.heading = p.act === "twang" ? aside + 0.9 * Math.abs(Math.cos(p.t * 22)) * Math.exp(-p.t * 3) : turnTo(p.heading, aside, 12 * STEP);
    x.y = 0;
    if (c.act === "lap") {
      const was = x.s;
      x.s = around(was + SPEED * STEP);
      if (p.act === "set" && around(F.s - was) <= SPEED * STEP) {
        go(c, "side");
        x.k = 0;
      }
      onLoop(x.s, here);
    } else if (c.act === "side") {
      x.k = Math.min(1, x.k + (FAST * STEP) / roadLong[0]);
      onRoad(F, x.k, here);
      bump(w, [here.x, 0, here.z], R.way);
      if (x.k >= 1) {
        go(p, "wait");
        go(c, "boing", 0.9);
        tell(w, "boing", [here.x, 0, here.z]);
        bump(w, [here.x, 0, here.z], R.boing);
      }
    } else if (c.act === "boing") {
      const k = Math.min(1, c.t / c.dur);
      onRoad(F, 1, here);
      here.x += (F.lies[0] - here.x) * k;
      here.z += (F.lies[1] - here.z) * k;
      x.y = 6 * k * (1 - k);
      if (k >= 1) {
        x.s = nearest(here.x, here.z);
        go(c, "back");
      }
    } else {
      onLoop(x.s, here);
      const dx = here.x - c.pos[0];
      const dz = here.z - c.pos[2];
      const d = hyp(dx, dz);
      const step = Math.min(d, 5 * STEP);
      if (d - step < 0.05) go(c, "lap");
      else {
        here.heading = turnTo(c.heading, headingOf(dx, dz), 6 * STEP);
        here.x = c.pos[0] + (dx / d) * step;
        here.z = c.pos[2] + (dz / d) * step;
      }
    }
    c.pos[0] = here.x;
    c.pos[2] = here.z;
    c.heading = here.heading;
  },
  /** Once is enough: whoever has turned the arrow knows it. */
  hint(w) {
    const { x, parts: [p] } = w.state.idea!;
    return !x.set && p.act === "now" && w.state.target === -2 ? { hint: "flip", at: p.pos } : null;
  },
  spots(w) {
    spots.length = 0;
    // Whoever has nobody before him sees the mark on the arrow. A crook goes first, so the plain kick stays as it is.
    const a = active(w);
    const p = w.state.idea?.parts[0];
    if (p?.act === "now" && !units(w).some((u) => u.side === "crook" && isAwake(u) && flatDist(u.pos, a.pos) < 5)) spots.push(arrow);
    return spots;
  },
  ball(w, x, z, tx, tz) {
    const p = w.state.idea?.parts[0];
    if (!p || p.act === "set" || p.act === "twang" || distToLine(p.pos[0], p.pos[2], x, z, tx, tz) > (w.kick.at === -2 ? 1.2 : 0.8)) return null;
    const good = turn(w);
    if (good) say(w, { type: "ballHit", unit: -2, pos: at(p.pos), row: 0 });
    else say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    return good ? "hit" : "blocked";
  },
  bomb(w, x, z, r, aimed) {
    const p = w.state.idea?.parts[0];
    if (p?.act !== "now" || (aimed !== -2 && hyp(p.pos[0] - x, p.pos[2] - z) > r)) return false;
    say(w, { type: "ballHit", unit: -2, pos: at(p.pos), row: 0 });
    return turn(w);
  },
};
