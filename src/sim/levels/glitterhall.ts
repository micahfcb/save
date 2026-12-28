import { STEP, type V3 } from "../../contract.ts";
import { PLACES } from "../../worlds/glitterhall.ts";
import { comesOn, goalOf, inLight, lit, makeLight, put, wander, type Light } from "../bosses/glitz-light.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, at, flatDist, isAwake, say, units, type Body, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/**
 * The spotlight wanders in the waves too. Whoever stays in it sees its stars come on. When all are on, a ring of sparkle goes out from it, and up to `PARTY.most` bad guys near by have to dance until they are dizzy, with a lid too.
 *
 * `state.idea.parts`: 0 the light (bosses/glitz-light.ts). `x`: fill 0 to 1, both (the hero is in it), done (how often it worked in this level), ring (seconds since the last ring of sparkle, or -1), next (seconds until the light comes on again).
 * Events { type: "boss", what }: light, join, star as with the boss, party (the ring goes out), jig (somebody begins to dance).
 */
const NEED = 2.8;
const PACE = 1.3;
const STARS = 12;
const PARTY = { most: 3, far: 13, speed: 16 };
const REST = 5;
const KNOWS = 2;
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });

/** It comes on near the hero, and not on him. */
function shine(w: World): void {
  const c = w.state.idea!;
  const l = c.parts![0] as Light;
  const a = active(w).pos;
  const i = PLACES.map((p, k) => ({ k, d: Math.abs(flatDist(p, a) - 6.5) })).sort((p, q) => p.d - q.d)[0].k;
  comesOn(l, PLACES[i], i);
  l.goal = goalOf(w, l, a);
  c.x.fill = c.x.both = 0;
  tell(w, "light", l.pos);
}
const stage: WaveIdea = {
  start(w) {
    const was = w.state.idea;
    w.state.idea = { x: { fill: 0, both: 0, done: was?.x.done ?? 0, ring: -1, next: 0.6 }, parts: [makeLight("light")] };
  },
  step(w) {
    const c = w.state.idea!;
    const l = c.parts![0] as Light;
    const a = active(w);
    wander(w, l, PACE, a.pos);
    if (c.x.next > 0) {
      c.x.next -= STEP;
      if (c.x.next <= 0) shine(w);
    }
    if (c.x.ring >= 0) {
      const from = c.x.ring * PARTY.speed;
      c.x.ring += STEP;
      const to = c.x.ring * PARTY.speed;
      for (const u of units(w) as Body[]) {
        if (c.x.left <= 0 || !isAwake(u)) continue;
        const d = flatDist(u.pos, l.pos);
        if (d < from || d >= to) continue;
        c.x.left--;
        makeDizzy(w, u);
        tell(w, "jig", u.pos);
      }
      if (to > PARTY.far) c.x.ring = -1;
    }
    if (!lit(l)) return;
    const both = a.act !== "squashed" && a.act !== "turned" && inLight(l, a.pos) ? 1 : 0;
    if (both && !c.x.both) tell(w, "join", a.pos);
    c.x.both = both;
    if (!both) return;
    const was = Math.floor(c.x.fill * STARS + 1e-6);
    c.x.fill = Math.min(1, c.x.fill + STEP / NEED);
    if (Math.floor(c.x.fill * STARS + 1e-6) > was) tell(w, "star", a.pos);
    // With nobody near it waits for somebody.
    if (c.x.fill < 1 || !units(w).some((u) => isAwake(u) && flatDist(u.pos, l.pos) < PARTY.far)) return;
    c.x.done++;
    c.x.ring = 0;
    c.x.left = PARTY.most;
    c.x.next = REST;
    c.x.both = 0;
    put(l, "dim");
    tell(w, "party", l.pos);
  },
  hint(w) {
    const c = w.state.idea!;
    const l = c.parts![0] as Light;
    if (!lit(l) || c.x.done >= KNOWS) return null;
    if (c.x.both) return { hint: "stay", at: null, first: true };
    // Whoever has somebody at his feet lifts him first.
    return w.state.grabs === "none" ? { hint: "light", at: l.pos, first: c.x.done === 0 } : null;
  },
};

/** Sneaks first, so there is time to look at the light. */
export const glitterhall: LevelTable[] = [{ idea: stage, waves: [
  crew([6, "sneak"]),
  crew([1, "grabber"], [5, "sneak"], [1, "shield"]),
  crew([2, "grabber"], [2, "shield"], [2, "sneak"], [1, "dasher"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [3, "sneak"], [1, "shield"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
] }];
