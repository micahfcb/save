import { STEP } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { END, KNOT, endAt, hitKnot, hoseHint, hoseParts, hoseX, isWet, knotOf, knotSpot, layHose, meetsKnot, stepHose, takeEnd, type Goal, type Rig } from "../blaze/hose.ts";
import { dirX, dirZ, hyp } from "../math.ts";
import { pushOut } from "../ground.ts";
import { CROOK_R } from "../tuning.ts";
import { active, isAwake, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** The hose is there in the waves already: its water washes the crooks away one after the other. In the third wave it has a knot. */
const WASH = { water: 7, time: 0.4, push: 5 };
const rigOf = (w: World) => w.state.idea as unknown as Rig;
const goals: Goal[] = [];
const hoseIdea: WaveIdea = {
  start(w) {
    const old = w.state.idea?.x;
    w.state.idea = { x: { ...hoseX(), rest: 0.4, washed: old?.washed ?? 0, runs: old?.runs ?? 0, wet: 0, on: 0 }, parts: hoseParts() };
  },
  step(w) {
    const rig = rigOf(w);
    const { x } = rig;
    goals.length = 0;
    for (const c of units(w)) if (isAwake(c)) goals.push({ id: c.id, x: c.pos[0], z: c.pos[2], r: CROOK_R });
    const before = isWet(rig);
    stepHose(w, rig, WASH.water, goals);
    if (!before && isWet(rig)) x.runs++;
    if (rig.parts[0].act === "none") {
      x.rest -= STEP;
      if (x.rest <= 0) layHose(w, rig, w.state.wave === 3);
      return;
    }
    // `on`: whom the water hits, `wet`: for so long.
    const c = x.wets ? w.byId.get(x.wets) : undefined;
    x.wet = c && x.on === c.id ? x.wet + STEP : 0;
    x.on = c?.id ?? 0;
    if (!c) return;
    c.pos[0] += dirX(x.aim) * WASH.push * STEP;
    c.pos[2] += dirZ(x.aim) * WASH.push * STEP;
    pushOut(w.ground, c.pos, CROOK_R);
    if (x.wet < WASH.time) return;
    makeDizzy(w, c);
    x.washed++;
    x.wet = 0;
  },
  spots(w) {
    const knot = knotSpot(rigOf(w));
    return knot ? [knot] : [];
  },
  ball(w, x, z, tx, tz) {
    return meetsKnot(rigOf(w), x, z, tx, tz) && hitKnot(w, rigOf(w)) ? "pass" : null;
  },
  bomb(w, x, z, r) {
    const k = knotOf(rigOf(w));
    return hyp(k.pos[0] - x, k.pos[2] - z) < r + 0.8 && hitKnot(w, rigOf(w));
  },
  grab: (x, z, reach, w) => endAt(w, rigOf(w), x, z, reach),
  posOf: (w, id) => (id === KNOT ? knotOf(rigOf(w)) : rigOf(w).parts[0]).pos,
  pull: (w, id) => id === END && takeEnd(w, rigOf(w), w.state.active),
  hint(w) {
    const rig = rigOf(w);
    if (isWet(rig)) {
      const a = active(w).pos;
      const c = units(w).filter(isAwake).sort((p, q) => hyp(p.pos[0] - a[0], p.pos[2] - a[2]) - hyp(q.pos[0] - a[0], q.pos[2] - a[2]))[0];
      return c ? { hint: "wash", at: [c.pos[0], 0, c.pos[2]], first: true } : null;
    }
    // Whoever has the end in his hands always needs the way. Else twice is enough.
    return rig.parts[0].act === "lie" && rig.x.runs >= 2 ? null : hoseHint(rig);
  },
};

export const firehouse: LevelTable[] = [{ idea: hoseIdea, waves: [
  crew([6, "sneak"]),
  crew([1, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([1, "grabber"], [2, "shield"], [2, "sneak"], [2, "dasher"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "sneak"], [1, "dasher"]),
] }];
