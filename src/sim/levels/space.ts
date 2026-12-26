import { STEP } from "../../contract.ts";
import type { LevelTable } from "./index.ts";
import { cast } from "../ground.ts";
import { active, flatDist, isAwake, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";

/** How near the hero is to a planet that is worth a sign, how far a planet rolls, and how far beside its way a crook may stand (cosine). */
const NEAR = 7, FAR = 11, WAY = Math.cos(0.3), STAYS = 4;
/** The first ripe planet near him that has a crook behind it: kick it! Two times, then he knows it. */
const rolls: WaveIdea = {
  start(w, wave) {
    w.state.idea = { x: { done: wave > 1 ? w.state.idea?.x.done ?? 0 : 0, at: -1, left: 0 }, parts: [] };
  },
  step(w) {
    const x = w.state.idea?.x;
    if (!x) return;
    x.done += w.state.events.filter((e) => e.type === "propOff").length;
    x.left -= STEP;
    // The sign stays for a while, also when the crook walks on: a sign that blinks helps nobody.
    if (x.left <= 0 || w.state.props[x.at].on < 1 || flatDist(w.spec.props[x.at].pos, active(w).pos) > NEAR + 2) {
      x.at = x.done < 2 ? toKick(w) : -1;
      x.left = x.at < 0 ? 0 : STAYS;
    }
  },
  hint(w) {
    const x = w.state.idea?.x;
    return x && x.at >= 0 && x.done < 2 ? { hint: "roll", at: w.spec.props[x.at].pos } : null;
  },
};
function toKick(w: World): number {
  const a = active(w).pos;
  for (const [i, p] of w.spec.props.entries()) {
    const x = p.pos[0] - a[0];
    const z = p.pos[2] - a[2];
    const d = Math.hypot(x, z);
    if (w.state.props[i].on < 1 || d > NEAR || d < 0.5) continue;
    for (const c of units(w)) {
      if (c.side !== "crook" || !isAwake(c)) continue;
      const cx = c.pos[0] - p.pos[0];
      const cz = c.pos[2] - p.pos[2];
      const far = flatDist(c.pos, p.pos);
      if (far > 1 && far < FAR && (cx * x + cz * z) / (far * d) > WAY && cast(w.ground, p.pos[0] + (cx / far) * 0.9, p.pos[2] + (cz / far) * 0.9, cx / far, cz / far, far, 0.5, "walk") > far - 1.4) return i;
    }
  }
  return -1;
}

/** Sneaks come first and stand behind the little planets: one that is kicked rolls through them like a bowling ball. That is what the boss gets later. */
export const space: LevelTable[] = [{ idea: rolls, waves: [
  crew([3, "sneak"], [2, "grabber"]),
  crew([2, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
] }];
