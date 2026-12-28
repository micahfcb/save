import { STEP } from "../../contract.ts";
import { LANE, ORBITS, PUSH, ahead, behind, makePlanet, place, pushes, rollOut, stepPlanet, type Planet } from "../bosses/quasar-planets.ts";
import { makeDizzy } from "../crooks/state.ts";
import { hyp } from "../math.ts";
import { CROOK_R, HERO } from "../tuning.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/**
 * One planet lies on the middle orbit in the waves already. Whoever walks against it rolls it: crooks in its way are bowled over, and when it is in its cup it rings, and all near it are dizzy.
 * `idea.parts[0]` is the planet (quasar-planets.ts), `idea.x.cup` the angle of the lane, `idea.x.done` how often it was home. After `rest` seconds it rolls away by itself.
 */
export const RING = { r: 6.5, most: 3, rest: 7, bowl: 2.4 };
const I = 1;
const LANES = [2.2, -2.2, 2.2, -2.2], START = 2.3;
const planet: WaveIdea = {
  start(w, wave) {
    const done = wave > 1 ? w.state.idea?.x.done ?? 0 : 0, cup = LANES[(wave - 1) % LANES.length];
    const p = makePlanet(I), x: Record<string, number> = { done, cup, a1: 0, v1: 0, f1: 0, g1: 0, roll: -1 };
    place(p, I, x, cup - Math.sign(cup) * START);
    w.state.idea = { x, parts: [p] };
  },
  step(w) {
    const s = w.state.idea;
    if (!s) return;
    const p = s.parts[0] as Planet, what = stepPlanet(w, p, I, s.x, s.x.cup), v = Math.abs(s.x.v1);
    s.x.roll = p.act === "loose" && v > 0.5 ? I : -1;
    if (what === "roll") say(w, { type: "boss", what: "roll", pos: at(p.pos), stage: 0 });
    if (what === "home") {
      s.x.done++;
      say(w, { type: "boss", what: "chime", pos: at(p.pos), stage: 0 });
      const list = units(w).filter((c) => isAwake(c) && flatDist(c.pos, p.pos) < RING.r).sort((a, b) => flatDist(a.pos, p.pos) - flatDist(b.pos, p.pos)).slice(0, RING.most);
      for (const c of list) makeDizzy(w, c);
    }
    if (p.act === "home" && p.t >= RING.rest) {
      rollOut(p, I, s.x, s.x.a1 - Math.sign(s.x.cup) * START, 1.6);
      say(w, { type: "boss", what: "out", pos: at(p.pos), stage: 0 });
    }
    if (p.act !== "home") clearWay(w, p, p.act === "loose" && v > RING.bowl);
  },
  hint(w) {
    const s = w.state.idea;
    if (!s || s.x.done >= 2) return null;
    const p = s.parts[0] as Planet, a = active(w);
    if (p.act !== "loose" || a.carries !== undefined) return null;
    if (pushes(p, I, s.x, s.x.cup, a)) return { hint: LANE[I], at: ahead(s.x, I, s.x.cup, spot) };
    return flatDist(p.pos, a.pos) < 7 ? { hint: PUSH[I], at: behind(s.x, I, s.x.cup, spot) } : null;
  },
};
const spot: [number, number, number] = [0, 0, 0];
/** Nobody stands in it. A crook whom it meets while it rolls is bowled over. */
function clearWay(w: World, p: Planet, rolls: boolean): void {
  for (const u of units(w)) {
    if (u.act === "carried" || u.act === "flying" || u.act === "jailed" || u.act === "catchAndSlam") continue;
    const dx = u.pos[0] - p.pos[0], dz = u.pos[2] - p.pos[2], d = hyp(dx, dz) || 1e-3, r = ORBITS[I].ball + (u.side === "hero" ? HERO.r : CROOK_R) - 0.05;
    if (d >= r) continue;
    if (rolls && isAwake(u)) {
      makeDizzy(w, u);
      say(w, { type: "boss", what: "bowl", pos: at(u.pos), stage: 0 });
    }
    const go = Math.min(1, (14 * STEP) / (r - d));
    u.pos[0] += (dx / d) * (r - d) * go;
    u.pos[2] += (dz / d) * (r - d) * go;
  }
}

export const orbits: LevelTable[] = [{ idea: planet, waves: [
  crew([3, "sneak"], [2, "grabber"]),
  crew([2, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
], gentle: [
  crew([3, "sneak"], [1, "grabber"]),
  crew([1, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"]),
] }];
