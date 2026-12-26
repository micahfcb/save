import { STEP } from "../../contract.ts";
import type { V3 } from "../../contract.ts";
import { makeSpot, type Spot } from "../bosses/boss.ts";
import { makeDizzy } from "../crooks/state.ts";
import { distToLine, headingOf, hyp } from "../math.ts";
import { BALL } from "../tuning.ts";
import { active, addUnit, at, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/**
 * Presents stand around, and in one of them (in the last wave in two) sits a bad guy who cannot keep still: it giggles and shakes. Kick it, and he tumbles out dizzy.
 * Nobody has to: after a while he climbs out by himself. That is the trick of the boss: look, which box is it?
 *
 * `state.idea.parts`: "box" with act none, sit, shake 0.7 (somebody is in it), burst 0.6. `x.in{i}` 1: somebody is in box i.
 * Events { type: "boss", what }: giggle, burst (a box springs open), empty.
 */
const PLACES: V3[] = [[-6.5, 0, 3.5], [6.8, 0, 2.5], [0.5, 0, -4.5], [-7.2, 0, -7], [7.4, 0, -7.6]];
const WAVES = [{ boxes: 3, full: 1 }, { boxes: 4, full: 1 }, { boxes: 5, full: 2 }];
const R = 0.8;
const TIME = { shake: 0.7, still: 1.1, burst: 0.6, /** Then he climbs out by himself. */ out: 24, /** The hero has just walked past, or stands before him: he keeps on giggling. */ first: 1.5 };

const boxes = (w: World) => w.state.idea!.parts!;
const isFull = (w: World, i: number) => w.state.idea!.x[`in${i}`] > 0;
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });

function open(w: World, i: number, dizzy: boolean): void {
  const x = w.state.idea!.x;
  const p = boxes(w)[i];
  p.act = "burst";
  p.t = 0;
  p.dur = TIME.burst;
  tell(w, isFull(w, i) ? "burst" : "empty", p.pos);
  if (!isFull(w, i)) return;
  x[`in${i}`] = 0;
  x.found += dizzy ? 1 : 0;
  // Nobody has counted him before.
  w.state.left++;
  const u = addUnit(w, "crook", "sneak", p.pos[0], 0, p.pos[2]);
  const a = active(w).pos;
  u.heading = headingOf(a[0] - p.pos[0], a[2] - p.pos[2]);
  if (dizzy) makeDizzy(w, u);
}
const some: Spot[] = [];
const spots = PLACES.map((_, i): Spot => ({ ...makeSpot(-2 - i), pick: true }));

const presents: WaveIdea = {
  start(w, wave) {
    const n = WAVES[wave - 1].boxes;
    const a = active(w).pos;
    const was = w.state.idea?.x.found ?? 0;
    // Not where the hero stands.
    const free = PLACES.filter((p) => hyp(p[0] - a[0], p[2] - a[2]) > 4).slice(0, n);
    const x: Record<string, number> = { found: was };
    w.state.idea = { x, parts: free.map((p, i) => ({ id: "box", pos: at(p), heading: Math.PI + ((i * 37) % 7) * 0.12 - 0.36, act: "sit", t: 0, dur: 0 })) };
    for (let k = 0; k < WAVES[wave - 1].full; k++) {
      let i = Math.floor(w.rnd() * free.length);
      while (x[`in${i}`]) i = (i + 1) % free.length;
      x[`in${i}`] = 1;
    }
  },
  step(w) {
    boxes(w).forEach((p, i) => {
      p.t += STEP;
      if (p.act === "burst" || p.act === "none") {
        if (p.act === "burst" && p.t >= p.dur) p.act = "none";
        return;
      }
      for (const u of units(w)) {
        const dx = u.pos[0] - p.pos[0];
        const dz = u.pos[2] - p.pos[2];
        const d = hyp(dx, dz);
        const r = R + 0.45;
        if (d >= r || u.act === "flying" || u.act === "carried" || u.act === "jailed") continue;
        u.pos[0] += (d > 1e-3 ? dx / d : 1) * Math.min(r - d, 14 * STEP);
        u.pos[2] += (d > 1e-3 ? dz / d : 0) * Math.min(r - d, 14 * STEP);
      }
      if (!isFull(w, i)) return;
      if (p.act === "sit" && p.t > TIME.still) {
        p.act = "shake";
        p.t = 0;
        p.dur = TIME.shake;
        tell(w, "giggle", p.pos);
      } else if (p.act === "shake" && p.t >= p.dur) {
        p.act = "sit";
        p.t = 0;
      }
      // The last one outside is on his way to the jail: then the next one pops out by himself, so that nobody has to look for him and the wave goes on.
      const last = units(w).every((u) => u.side !== "crook" || u.act === "jailed" || u.act === "flying" || u.act === "carried");
      if (last || w.state.phaseT > TIME.out) open(w, i, false);
    });
  },
  spots(w) {
    some.length = 0;
    boxes(w).forEach((p, i) => {
      if (!isFull(w, i)) return;
      const s = spots[i];
      s.x = p.pos[0];
      s.z = p.pos[2];
      s.r = R;
      some.push(s);
    });
    return some;
  },
  ball(w, x, z, tx, tz) {
    const i = boxes(w).findIndex((p) => (p.act === "sit" || p.act === "shake") && distToLine(p.pos[0], p.pos[2], x, z, tx, tz) < R + BALL.r);
    if (i < 0) return null;
    const full = isFull(w, i);
    open(w, i, true);
    return full ? "hit" : "blocked";
  },
  bomb(w, x, z, r) {
    let any = false;
    boxes(w).forEach((p, i) => {
      if ((p.act !== "sit" && p.act !== "shake") || hyp(p.pos[0] - x, p.pos[2] - z) > r + R * 0.5) return;
      any ||= isFull(w, i);
      open(w, i, true);
    });
    return any;
  },
  hint(w) {
    const x = w.state.idea!.x;
    if (x.found > 1 || w.state.phaseT < TIME.first) return null;
    const i = boxes(w).findIndex((_, k) => isFull(w, k));
    return i < 0 ? null : { hint: "kick", at: boxes(w)[i].pos };
  },
};

/** Sneaks first. Then one new question in each wave. */
export const snowglobe: LevelTable[] = [{ idea: presents, waves: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "sneak"], [1, "dasher"], [1, "grabber"]),
], gentle: [
  crew([3, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
