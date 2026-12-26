import { STEP, type V3 } from "../../contract.ts";
import { END } from "../../worlds/snowbowl.ts";
import { BALL_X, goBall, isHome, spike, stepBall } from "../bosses/cheese-ball.ts";
import { makeDizzy } from "../crooks/state.ts";
import { clamp, hyp } from "../math.ts";
import { active, at, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/**
 * A football lies in the snow. Whoever carries it into the golden end zone scores: the whole stadium jumps, the ground shakes, and all bad guys near him fall over.
 * That is the trick of the boss already. `state.idea.parts[0]` is the ball (bosses/cheese-ball.ts), `x.downs` counts the touchdowns, `x.shock` is the time since the last one, `x.sx`, `x.sz` where.
 * Events { type: "boss", what }: ball (a new one lies there), catch, pick, drop, touchdown.
 */
const PLACES: V3[] = [[-3.4, 0, 8.6], [4.2, 0, 6.4], [-6.2, 0, 3.6], [6, 0, 9.4], [0.4, 0, 4.6]];
export const SHOCK = { r: 8.5, again: 7 };
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });

function lay(w: World): void {
  const idea = w.state.idea!;
  const a = active(w).pos;
  const p = idea.parts![0];
  const far = PLACES.filter((q) => hyp(q[0] - a[0], q[2] - a[2]) > 3.5);
  const q = far[Math.floor(w.rnd() * far.length)];
  p.pos = [q[0], 0.4, q[2]];
  goBall(p, "loose");
  tell(w, "ball", p.pos);
}
const football: WaveIdea = {
  start(w) {
    const old = w.state.idea?.x;
    w.state.idea = { x: { ...BALL_X, downs: old?.downs ?? 0, shock: 9, sx: 0, sz: 0, wait: 0 }, parts: [{ id: "ball", pos: [0, 0.4, 0], heading: 0.6, act: "none", t: 0, dur: 0 }] };
    lay(w);
  },
  step(w) {
    const { x, parts } = w.state.idea!;
    const p = parts![0];
    x.shock += STEP;
    const what = stepBall(w, p, x);
    if (what && what !== "land") tell(w, what, p.pos);
    if (p.act === "none") {
      if ((x.wait += STEP) > SHOCK.again) lay(w);
      return;
    }
    x.wait = 0;
    if (p.act !== "held" || !isHome(active(w).pos)) return;
    const a = active(w);
    x.downs++;
    x.shock = 0;
    x.sx = a.pos[0];
    x.sz = a.pos[2];
    spike(p, x);
    a.mind.safe = Math.max(a.mind.safe, 1);
    for (const c of units(w)) if (isAwake(c) && hyp(c.pos[0] - a.pos[0], c.pos[2] - a.pos[2]) < SHOCK.r) makeDizzy(w, c);
    tell(w, "touchdown", a.pos);
  },
  hint(w) {
    const { x, parts } = w.state.idea!;
    const p = parts![0];
    if (w.state.wave > 2 || x.downs > 1 || w.state.phaseT < 1.5) return null;
    if (p.act === "held") return { hint: "run", at: [clamp(active(w).pos[0], -7, 7), 0, END.middle], first: true };
    // Only when there is time for it.
    if (p.act !== "loose" || active(w).carries !== undefined || units(w).some((u) => u.side === "crook" && ["dizzy", "windup"].includes(u.act))) return null;
    return { hint: "fetch", at: [p.pos[0], 0, p.pos[2]] };
  },
};

export const snowbowl: LevelTable[] = [{ idea: football, waves: [
  crew([5, "sneak"], [1, "grabber"]),
  crew([2, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [1, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "sneak"], [1, "dasher"]),
] }];
