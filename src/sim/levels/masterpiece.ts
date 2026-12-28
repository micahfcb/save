import { STEP, type TrailDot, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, at, flatDist, isAwake, isFit, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const LAMP: V3 = [-4.1, .06, 5.25], TRACE: V3 = [-4.1, .047, 7.4];
const CALM = 1.35, R = 1.22, AGAIN = 4.9;
const make = (id: string, pos: V3, act: string, dur = 0): TrailDot => ({ id, pos: at(pos), act, heading: 0, t: 0, dur });
const set = (p: TrailDot, act: string) => { if (p.act !== act) Object.assign(p, { act, t: 0 }); };

/** Lead a real pursuer across the pool of light. Its silhouette stretches toward the lamp. */
const lighting: WaveIdea = {
  start(w) {
    w.state.idea = { x: { caught: 0 }, parts: [
      make("lamp", LAMP, "ready", R),
      make("shadow", TRACE, "ready", .55),
      make("guide", LAMP, "off"),
    ] };
  },
  step(w) {
    const { x, parts } = w.state.idea!;
    const [light, shade, guide] = parts!;
    light.t += STEP;
    const hero = active(w);
    if (light.act === "lit" && light.t < AGAIN) return;
    set(light, "ready");
    if (w.state.phaseT < CALM) return;
    let near = 4.2;
    let follower;
    for (const c of units(w)) {
      if (!isAwake(c)) continue;
      const d = flatDist(c.pos, light.pos);
      if (d >= near) continue;
      near = d;
      follower = c;
    }
    if (follower) {
      shade.pos = [follower.pos[0], .047, follower.pos[2]];
      shade.heading = follower.heading;
    } else shade.pos = at(TRACE);
    set(shade, follower ? "follow" : "ready");
    set(guide, w.state.wave === 1 && x.caught < 2 ? "light" : "off");

    if (!follower || near > R || !isFit(hero) || flatDist(hero.pos, light.pos) > 2.08) return;
    makeDizzy(w, follower);
    set(light, "lit");
    set(shade, "lit");
    set(guide, "off");
    x.caught++;
    say(w, { type: "boss", what: "caught", pos: at(light.pos), stage: 0 });
  },
  hint(w) {
    const guide = w.state.idea!.parts![2];
    return guide.act === "light" && units(w).some(u => u.side === "crook" && u.act === "hunt")
      ? { hint: "emptyframe-wave", at: guide.pos }
      : null;
  },
};

export const masterpiece: LevelTable[] = [{ idea: lighting, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
