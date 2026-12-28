/**
 * The idea of the Big Bang in the waves: small dark seeds lie on the white floor, and each one is a tiny big bang. Kick one, and it bursts into stars: everybody near it falls over,
 * and up in the sky a piece of an old picture comes back. After a while a new seed grows at the same place.
 *
 * `state.idea`: parts "seed0" to "seed2", `act` grow 1.2 (it comes), seed (kick it), shake 0.5 (kicked, it swells), bang 0.7, rest 9 (nothing is there). x.done: so many have burst in this level, x.wave.
 * Hint: "seed", until he has done it once. Events: { type: "boss", what: "seed" (kicked) | "pop" (it bursts) | "tumble" (somebody falls over) }.
 */
import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import type { WaveIdea } from "../levels/idea.ts";
import { distToLine, hyp } from "../math.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { makeSpot, type Spot } from "./boss.ts";

const PLACES: readonly (readonly V3[])[] = [[[-3.4, 0, 5.6], [4.2, 0, 0.4]], [[3.6, 0, 6], [-4.6, 0, 1.2], [1.4, 0, -5.4]], [[-3.6, 0, 6.2], [5, 0, 2.6], [-1.6, 0, -5]]];
const TIME = { grow: 1.2, shake: 0.5, bang: 0.7, rest: 9 };
/** Everybody in this circle falls over. And so near a crook has to be before the seed counts more than he. */
export const POP = 3.4;
type Part = NonNullable<NonNullable<World["state"]["idea"]>["parts"]>[number];
const go = (p: Part, act: string, dur = 0) => {
  p.act = act;
  p.t = 0;
  p.dur = dur;
};
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });
const crooks = (w: World, p: V3, r: number) => units(w).filter((u) => u.side === "crook" && isAwake(u) && flatDist(u.pos, p) < r).length;
const marks = [0, 1, 2].map((i) => makeSpot(-2 - i));
const list: Spot[] = [];

export const seed: WaveIdea = {
  start(w, wave) {
    const x = w.state.idea?.x ?? { done: 0, wave: 1 };
    x.wave = wave;
    w.state.idea = { x, parts: PLACES[(wave - 1) % PLACES.length].map((pos, i) => ({ id: `seed${i}`, pos: at(pos), heading: 0, act: "grow", t: -0.3 * i, dur: TIME.grow })) };
  },
  step(w) {
    const { x, parts } = w.state.idea!;
    for (const p of parts) {
      p.t += STEP;
      if (!p.dur || p.t < p.dur) continue;
      if (p.act === "grow") go(p, "seed");
      else if (p.act === "shake") {
        x.done++;
        go(p, "bang", TIME.bang);
        tell(w, "pop", p.pos);
        for (const u of units(w)) if (u.side === "crook" && isAwake(u) && flatDist(u.pos, p.pos) < POP) {
          makeDizzy(w, u);
          tell(w, "tumble", u.pos);
        }
      } else if (p.act === "bang") go(p, "rest", TIME.rest);
      else if (p.act === "rest") go(p, "grow", TIME.grow);
    }
  },
  spots(w) {
    list.length = 0;
    const a = active(w).pos;
    // A crook right before him goes first, so the plain kick stays as it is. A seed with crooks around it is worth more.
    const close = crooks(w, a, 5);
    w.state.idea?.parts.forEach((p, i) => {
      if (p.act !== "seed" || (close && crooks(w, p.pos, POP - 0.4) < 1)) return;
      marks[i].x = p.pos[0];
      marks[i].z = p.pos[2];
      marks[i].r = 0.7;
      list.push(marks[i]);
    });
    return list;
  },
  ball(w, x, z, tx, tz) {
    for (const p of w.state.idea?.parts ?? []) {
      if (p.act !== "seed" || distToLine(p.pos[0], p.pos[2], x, z, tx, tz) > 0.95) continue;
      go(p, "shake", TIME.shake);
      tell(w, "seed", p.pos);
      return "hit";
    }
    return null;
  },
  bomb(w, x, z, r) {
    let any = false;
    for (const p of w.state.idea?.parts ?? []) {
      if (p.act !== "seed" || hyp(p.pos[0] - x, p.pos[2] - z) > r + 0.4) continue;
      go(p, "shake", TIME.shake);
      tell(w, "seed", p.pos);
      any = true;
    }
    return any;
  },
  /** Once is enough: whoever has seen one burst knows them. */
  hint(w) {
    const { x, parts } = w.state.idea!;
    const id = w.state.target;
    const p = id !== null && id <= -2 ? parts[-2 - id] : undefined;
    return !x.done && p?.act === "seed" ? { hint: "seed", at: p.pos } : null;
  },
};
