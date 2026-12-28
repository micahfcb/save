/**
 * The idea of Zorp in the waves: a round rug with a lever in its middle. Pull it, and there is no gravity on the rug: all bad guys on it float up slowly, kick their legs, and plop down dizzy.
 *
 * `state.idea`: parts "lever0" (and "lever1" in wave 3), `act` out 0.8 (it comes), ready, pulled 1.7 (everybody floats), rest 6. x.g0, x.g1: 0 to 1, how much it floats on this rug. x.done: how often it has worked. x.wave.
 * Hint: "rug" while somebody is on it, until it has worked once. Events { type: "boss", what }: rug (pulled), plop (somebody falls down).
 */
import { STEP, type V3 } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import type { WaveIdea } from "../levels/idea.ts";
import { clamp, hyp } from "../math.ts";
import { active, at, flatDist, isAwake, say, setAct, units, type World } from "../world.ts";
import { RUG } from "./zorp-places.ts";

const PLACES: readonly (readonly V3[])[] = [[[0, 0, 4]], [[-4.6, 0, 1]], [[-5.6, 0, 3], [5.6, 0, 0]]];
const TIME = { out: 0.8, pulled: 1.7, rest: 6 };
type Idea = NonNullable<World["state"]["idea"]>;
type Part = NonNullable<Idea["parts"]>[number];
const go = (p: Part, act: string, dur = 0) => {
  p.act = act;
  p.t = 0;
  p.dur = dur;
};
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });
const guests = (w: World, p: Part) => units(w).filter((u) => u.side === "crook" && isAwake(u) && flatDist(u.pos, p.pos) < RUG);
/** Who floats over which lever, for each game. */
const up = new WeakMap<World, Map<number, number>>();

export const rug: WaveIdea = {
  start(w, wave) {
    const x = w.state.idea?.x ?? { done: 0, wave: 1, g0: 0, g1: 0 };
    Object.assign(x, { wave, g0: 0, g1: 0 });
    up.set(w, new Map());
    w.state.idea = { x, parts: PLACES[(wave - 1) % PLACES.length].map((pos, i) => ({ id: `lever${i}`, pos: at(pos), heading: 0, act: "out", t: 0, dur: TIME.out })) };
  },
  step(w) {
    const { x, parts } = w.state.idea!;
    const flyers = up.get(w)!;
    parts!.forEach((p, i) => {
      p.t += STEP;
      const key = `g${i}`;
      x[key] = clamp(x[key] + (p.act === "pulled" && p.t < p.dur - 0.45 ? STEP / 1.1 : -STEP / 0.45), 0, 1);
      if (p.act === "pulled") {
        const k = x[key] * x[key] * (3 - 2 * x[key]);
        for (const [id, no] of flyers) {
          const c = w.byId.get(id);
          if (no !== i) continue;
          if (!c || c.act !== "plop") {
            flyers.delete(id);
            continue;
          }
          c.pos[1] = k * (2 + 1.1 * ((id * 0.61) % 1));
          c.heading += STEP * (id % 2 ? 0.7 : -0.7);
        }
      }
      if (!p.dur || p.t < p.dur) return;
      if (p.act === "pulled") {
        for (const [id, no] of flyers) {
          if (no !== i) continue;
          flyers.delete(id);
          const c = w.byId.get(id);
          if (!c || c.act !== "plop") continue;
          c.pos[1] = 0;
          makeDizzy(w, c);
          tell(w, "plop", c.pos);
        }
        go(p, "rest", TIME.rest);
      } else go(p, "ready");
    });
  },
  grab(x, z, reach, w) {
    const parts = w.state.idea!.parts!;
    let best = -1;
    let far = reach;
    parts.forEach((p, i) => {
      const d = hyp(p.pos[0] - x, p.pos[2] - z);
      if (p.act !== "ready" || d >= far || !guests(w, p).length) return;
      best = i;
      far = d;
    });
    return best < 0 ? null : -2 - best;
  },
  posOf: (w, id) => w.state.idea!.parts![-2 - id].pos,
  pull(w, id) {
    const i = -2 - id;
    const p = w.state.idea!.parts![i];
    if (p.act !== "ready") return true;
    go(p, "pulled", TIME.pulled);
    tell(w, "rug", p.pos);
    w.state.idea!.x.done++;
    for (const c of guests(w, p)) {
      calm(w, c);
      setAct(c, "plop", TIME.pulled + STEP * 2);
      up.get(w)!.set(c.id, i);
    }
    return true;
  },
  hint(w) {
    const { x, parts } = w.state.idea!;
    if (x.done || w.state.phaseT < 2) return null;
    const p = parts!.find((q) => q.act === "ready" && guests(w, q).length > 0);
    return p && flatDist(active(w).pos, p.pos) < 9 ? { hint: "rug", at: p.pos } : null;
  },
};
