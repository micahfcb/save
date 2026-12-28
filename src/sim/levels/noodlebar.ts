import { STEP, type V3 } from "../../contract.ts";
import { POT, SHELF } from "../../worlds/noodlebar.ts";
import { makeSpot, type Spot } from "../bosses/boss.ts";
import { FOOD_R, FOODS, lies, makeFood, send, setFood, stepFood, type Food } from "../bosses/ramen/food.ts";
import { makeDizzy } from "../crooks/state.ts";
import { distToLine, hyp } from "../math.ts";
import { BALL } from "../tuning.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/**
 * A pot of soup stands in the middle and thinks of one of the four things round it. Whoever kicks that one into it gets a present: noodles shoot out and wind round the bad guys
 * next to it. That is the trick of the boss: look what is in the picture. From the second wave on a bad guy who comes past puts a thing on his head and runs off with it.
 *
 * `state.idea.parts`: the first four of `FOODS`, see bosses/ramen/food.ts. `idea.x`: want (number of the thing, -1: he rests), act 0 waits, 1 swallows, 2 burps (it was the wrong one),
 * 3 noodles, with its time `t`. fed: so often right. by{i}: id of the crook who has thing i. tied0 to tied2: ids of those whom the noodles have, or 0.
 * Events { type: "boss", what }: pick, drop, yum, yuck, noodles, order, steal.
 */
export const COOK = { r: 1.35, high: 1.9, swallow: 0.35, burp: 0.7, noodles: 0.7, again: 5, most: 3, reach: 15, near: 1.2, /** Seconds that the noodles hold them on top of the usual ones. */ longer: 4 };
const N = 4;

const idea = (w: World) => w.state.idea!;
const foods = (w: World) => w.state.idea!.parts as Food[];
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });
function set(w: World, act: number): void {
  idea(w).x.act = act;
  idea(w).x.t = 0;
}
function wish(w: World): void {
  const { x } = idea(w);
  x.want = (x.last + 1 + Math.floor(w.rnd() * (N - 1))) % N;
  set(w, 0);
  tell(w, "order", POT);
}
function feed(w: World, i: number): void {
  const { x } = idea(w);
  const p = foods(w)[i];
  x[`by${i}`] = 0;
  tell(w, "pick", p.pos);
  send(p, "fly", POT[0], COOK.high, POT[2]);
  x.last = i;
}
/** The noodles wind round those who are next to the pot. */
function noodles(w: World): void {
  const { x } = idea(w);
  const near = units(w).filter((u) => isAwake(u) && flatDist(u.pos, POT) < COOK.reach).sort((a, b) => flatDist(a.pos, POT) - flatDist(b.pos, POT));
  for (let k = 0; k < COOK.most; k++) {
    x[`tied${k}`] = near[k]?.id ?? 0;
    if (!near[k]) continue;
    makeDizzy(w, near[k]);
    near[k].dur += COOK.longer;
  }
  tell(w, "noodles", POT);
}
const some: Spot[] = [];
const spotsOf = SHELF.map((_, i): Spot => ({ ...makeSpot(-2 - i), r: FOOD_R, pick: true }));

const pot: WaveIdea = {
  start(w, wave) {
    const was = w.state.idea?.x;
    w.state.idea = {
      x: { want: -1, last: was?.last ?? 1, act: 0, t: 0, fed: was?.fed ?? 0, wave, by0: 0, by1: 0, by2: 0, by3: 0, tied0: 0, tied1: 0, tied2: 0 },
      parts: SHELF.map((p, i) => {
        const f = makeFood(FOODS[i], p);
        f.act = "rest";
        return f;
      }),
    };
    wish(w);
  },
  step(w) {
    const { x } = idea(w);
    x.t += STEP;
    foods(w).forEach((p, i) => {
      const ended = stepFood(p);
      if (ended === "fly") {
        const right = i === x.want;
        tell(w, right ? "yum" : "yuck", POT);
        set(w, right ? 1 : 2);
        if (right) {
          x.want = -1;
          x.fed++;
        }
      } else if (ended) tell(w, "drop", p.pos);
      if (p.act === "held") {
        const u = w.byId.get(x[`by${i}`]);
        if (u && isAwake(u)) {
          p.pos[0] = u.pos[0];
          p.pos[1] = 1.55;
          p.pos[2] = u.pos[2];
          p.heading = u.heading;
          return;
        }
        // He has been caught, and it hops back to its place.
        x[`by${i}`] = 0;
        send(p, "hop", SHELF[i][0], 0, SHELF[i][2]);
      } else if (p.act === "rest" && x.wave > 1) {
        const thief = units(w).find((u) => isAwake(u) && u.kind !== "shield" && u.act !== "windup" && u.act !== "lunge" && flatDist(u.pos, p.pos) < COOK.near && !FOODS.some((_, k) => x[`by${k}`] === u.id));
        if (!thief) return;
        x[`by${i}`] = thief.id;
        setFood(p, "held");
        tell(w, "steal", p.pos);
      }
    });
    // Nobody walks through the pot.
    for (const u of units(w)) {
      const dx = u.pos[0] - POT[0];
      const dz = u.pos[2] - POT[2];
      const d = hyp(dx, dz);
      const r = COOK.r + 0.45;
      if (d >= r || u.act === "flying" || u.act === "carried" || u.act === "jailed") continue;
      u.pos[0] += (d > 1e-3 ? dx / d : 1) * Math.min(r - d, 14 * STEP);
      u.pos[2] += (d > 1e-3 ? dz / d : 0) * Math.min(r - d, 14 * STEP);
    }
    if (x.act === 1 && x.t >= COOK.swallow) {
      noodles(w);
      set(w, 3);
    } else if (x.act === 2 && x.t >= COOK.burp) {
      send(foods(w)[x.last], "spat", SHELF[x.last][0], 0, SHELF[x.last][2]);
      set(w, 0);
    } else if (x.act === 3 && x.t >= COOK.again) {
      x.tied0 = x.tied1 = x.tied2 = 0;
      foods(w).forEach((p, i) => {
        if (p.act !== "none") return;
        p.pos[0] = SHELF[i][0];
        p.pos[1] = 9;
        p.pos[2] = SHELF[i][2];
        send(p, "fall", SHELF[i][0], 0, SHELF[i][2]);
      });
      wish(w);
    }
  },
  spots(w) {
    const { x } = idea(w);
    some.length = 0;
    if (x.act || foods(w).some((p) => p.act === "fly" || p.act === "spat")) return some;
    foods(w).forEach((p, i) => {
      // One that a bad guy has on his head comes back when he is caught, and only the right one gets the mark.
      if (p.act !== "rest" || i !== x.want) return;
      const s = spotsOf[i];
      s.x = p.pos[0];
      s.z = p.pos[2];
      some.push(s);
    });
    return some;
  },
  ball(w, px, pz, tx, tz) {
    const { x } = idea(w);
    if (x.act || foods(w).some((p) => p.act === "fly")) return null;
    const i = foods(w).findIndex((p) => p.act === "rest" && distToLine(p.pos[0], p.pos[2], px, pz, tx, tz) < FOOD_R + BALL.r);
    // A ball that is meant for somebody else rolls past the wrong ones.
    if (i < 0 || (i !== x.want && w.kick.at > -2)) return null;
    feed(w, i);
    return "hit";
  },
  bomb(w, px, pz, r) {
    const { x } = idea(w);
    const p = foods(w)[x.want];
    if (x.act || !p || p.act !== "rest" || hyp(p.pos[0] - px, p.pos[2] - pz) > r + FOOD_R * 0.5) return false;
    feed(w, x.want);
    return true;
  },
  /** In the first two waves, until he has done it twice. */
  hint(w) {
    const { x } = idea(w);
    const p = foods(w)[x.want];
    if (x.act || !p || !lies(p) || x.fed > 1 || w.state.phaseT < 3 || active(w).carries !== undefined) return null;
    return p.act === "rest" && !units(w).some((u) => u.act === "dizzy") ? { hint: p.id, at: p.pos } : null;
  },
};

/** Sneaks first. From the second wave on they run off with what lies there. */
export const noodlebar: LevelTable[] = [{ idea: pot, waves: [
  crew([5, "sneak"]),
  crew([2, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
] }];
