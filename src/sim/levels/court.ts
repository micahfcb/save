import { STEP, type V3 } from "../../contract.ts";
import { BALLS } from "../../worlds/court.ts";
import { makeDizzy } from "../crooks/state.ts";
import { headingOf, hyp } from "../math.ts";
import { active, at, flatDist, isAwake, say, setAct, units, type Body, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/**
 * The three balls lie there in the waves already. Grab throws one at once: it bounces from head to head, over lids too, and up to `HOP.most` bad guys fall. Then a new one hops up on its dot.
 *
 * `state.idea.parts`: "ball-1" to "ball-3" with act lies, hop (`dur` from head to head), away 0.6 (it bounces off), none, pop 0.5. `x.goal1` to `x.goal3`: the id of whom it flies to.
 * Events { type: "boss", what }: throw (the hero throws it), bonk (it lands on a head), pop (a new one).
 */
export const HOP = { far: 11, next: 6.5, most: 3, time: 0.36, high: 2.2 };
const TIME = { away: 0.6, none: 3.5, pop: 0.5 };
const from: V3[] = BALLS.map(() => [0, 0, 0]);

const balls = (w: World) => w.state.idea!.parts;
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });
function go(p: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  p.act = act;
  p.t = 0;
  p.dur = dur;
}
/** The nearest awake bad guy for whom no ball is on its way. */
export function nextOne(w: World, p: V3, far: number, but: (id: number) => boolean): Body | undefined {
  let best = far;
  let found: Body | undefined;
  for (const c of units(w)) {
    const d = flatDist(c.pos, p);
    if (!isAwake(c) || d >= best || but(c.id)) continue;
    best = d;
    found = c;
  }
  return found;
}
const meant = (w: World) => (id: number) => BALLS.some((_, i) => w.state.idea!.x[`goal${i + 1}`] === id);

const bouncing: WaveIdea = {
  start(w) {
    w.state.idea = { x: { throws: w.state.idea?.x.throws ?? 0, goal1: 0, goal2: 0, goal3: 0, left1: 0, left2: 0, left3: 0 }, parts: BALLS.map((p, i) => ({ id: `ball-${i + 1}`, pos: at(p), heading: 0, act: "lies", t: 0, dur: 0 })) };
  },
  step(w) {
    const x = w.state.idea!.x;
    balls(w).forEach((p, i) => {
      p.t += STEP;
      const k = p.dur ? Math.min(1, p.t / p.dur) : 0;
      if (p.act === "hop") {
        const c = w.byId.get(x[`goal${i + 1}`]);
        if (c) {
          p.pos[0] = from[i][0] + (c.pos[0] - from[i][0]) * k;
          p.pos[1] = from[i][1] + (1.5 - from[i][1]) * k + Math.sin(k * Math.PI) * HOP.high;
          p.pos[2] = from[i][2] + (c.pos[2] - from[i][2]) * k;
        }
        if (k < 1) return;
        if (c && isAwake(c)) {
          makeDizzy(w, c);
          tell(w, "bonk", p.pos);
        }
        x[`left${i + 1}`]--;
        const to = x[`left${i + 1}`] > 0 ? nextOne(w, p.pos, HOP.next, meant(w)) : undefined;
        x[`goal${i + 1}`] = to?.id ?? 0;
        from[i] = at(p.pos);
        go(p, to ? "hop" : "away", to ? HOP.time : TIME.away);
      } else if (p.act === "away") {
        p.pos[1] = 1.5 * (1 - k * k) + Math.sin(k * Math.PI) * 1.4;
        p.pos[0] += 3.5 * STEP;
        if (k >= 1) go(p, "none", TIME.none);
      } else if (p.act === "none" && k >= 1) {
        p.pos = at(BALLS[i]);
        go(p, "pop", TIME.pop);
        tell(w, "pop", p.pos);
      } else if (p.act === "pop") {
        p.pos[1] = k < 1 ? Math.sin(k * Math.PI) * 1.4 : 0;
        if (k >= 1) go(p, "lies");
      }
    });
  },
  grab(x, z, reach, w) {
    let best = reach;
    let found: number | null = null;
    balls(w).forEach((p, i) => {
      const d = hyp(p.pos[0] - x, p.pos[2] - z);
      if (p.act !== "lies" || d >= best || !nextOne(w, p.pos, HOP.far, meant(w))) return;
      best = d;
      found = -2 - i;
    });
    return found;
  },
  posOf: (w, id) => balls(w)[-2 - id].pos,
  pull(w, id) {
    const i = -2 - id;
    const p = balls(w)[i];
    const to = p.act === "lies" ? nextOne(w, p.pos, HOP.far, meant(w)) : undefined;
    if (!to) return true;
    const x = w.state.idea!.x;
    const u = active(w);
    u.heading = headingOf(to.pos[0] - u.pos[0], to.pos[2] - u.pos[2]);
    setAct(u, "toss", 0.3);
    x[`goal${i + 1}`] = to.id;
    x[`left${i + 1}`] = HOP.most;
    x.throws++;
    from[i] = at(p.pos);
    go(p, "hop", HOP.time * 1.2);
    tell(w, "throw", p.pos);
    return true;
  },
  /** The arrow goes to a ball that is near, until he has thrown some. */
  hint(w) {
    const x = w.state.idea!.x;
    if (x.throws > 2) return null;
    const a = active(w).pos;
    const p = balls(w).find((q) => q.act === "lies" && flatDist(q.pos, a) < (w.state.hint === "ball" ? 11 : 8) && nextOne(w, q.pos, HOP.far, meant(w)));
    return p ? { hint: "ball", at: p.pos, first: true } : null;
  },
};

/** Sneaks who stand near each other, so that a ball meets three of them. Then lids, over which it hops. */
export const court: LevelTable[] = [{ waves: [
  crew([7, "sneak"]),
  crew([1, "grabber"], [5, "sneak"], [2, "shield"]),
  crew([1, "grabber"], [2, "shield"], [3, "sneak"], [1, "dasher"], [1, "grabber"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [3, "sneak"], [1, "shield"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
], idea: bouncing }];
