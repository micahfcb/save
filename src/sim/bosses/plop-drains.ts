import { STEP, type Boss, type V3 } from "../../contract.ts";
import { BOWL, DRAINS } from "../../worlds/bathroom.ts";
import { makeDizzy } from "../crooks/state.ts";
import { pushOut } from "../ground.ts";
import { hyp } from "../math.ts";
import { CROOK_R, HERO } from "../tuning.ts";
import { active, at, isAwake, isLoose, units, type Body, type World } from "../world.ts";

/**
 * The drains of the bathroom, in the waves and in the fight. The water in the bowl turns all the time and drags every crook in who walks through it, heroes fly over it.
 * A pull at the chain spins all who are in there, and they lie dizzy. Then the cistern fills up again: until then the chain hangs up there and nobody can pull it.
 *
 * The chains are the first two parts, of `state.idea` in the waves and of the boss in the fight (ids -2 and -3). `act`: "full", "run" (the water runs off), "fill". `pos`: where the hero stands to pull.
 */
type Part = NonNullable<Boss["parts"]>[number];
export const CHAINS = DRAINS.length;
const FLUSH = { run: 1.6, fill: 4.5 };
/** Metres per second: round the middle and towards it. A lid gets out slowly, a sneak at half his speed. */
const DRAG = { round: 2.4, inward: 2.1, rest: 0.7 };
/** Without anybody in the bowl he has to stand at the chain, and it can be pulled so often until he goes away. */
const VAIN = { near: 1.6, pulls: 2, away: 4 };

export const makeChains = (): Part[] => DRAINS.map((d, i) => ({ id: `chain-${i + 1}`, pos: at(d.chain), heading: 0, act: "full", t: 0, dur: 0 }));
const chains = (w: World): Part[] => (w.state.boss?.parts ?? w.state.idea?.parts ?? []).slice(0, CHAINS);
const memory = (w: World): Record<string, number> => (w.state.boss ?? w.state.idea)!.x;
export const isFull = (w: World, i: number) => chains(w)[i]?.act === "full";
const inside = (i: number, u: Body) => hyp(u.pos[0] - DRAINS[i].pos[0], u.pos[2] - DRAINS[i].pos[2]) < BOWL;
/** Would a pull at this chain get a crook now? */
export const flushPays = (w: World, i: number) => isFull(w, i) && units(w).some((u) => isAwake(u) && inside(i, u));

function go(p: Part, act: string, dur: number): void {
  p.act = act;
  p.t = 0;
  p.dur = dur;
}
export function flush(w: World, i: number): void {
  const x = memory(w);
  x.pulls = flushPays(w, i) ? 0 : (x.pulls ?? 0) + 1;
  for (const u of units(w)) if (isAwake(u) && inside(i, u)) makeDizzy(w, u);
  go(chains(w)[i], "run", FLUSH.run);
}
/** The chain that the grab button would pull, or null. `pays`: whom else a pull at it gets. */
export function chainAt(w: World, x: number, z: number, reach: number, pays: (i: number) => boolean = () => false): number | null {
  // Somebody who lies there comes first.
  if (units(w).some((u) => isLoose(u) && hyp(u.pos[0] - x, u.pos[2] - z) < HERO.dart)) return null;
  let best = reach;
  let found: number | null = null;
  DRAINS.forEach(({ chain }, i) => {
    const d = hyp(chain[0] - x, chain[2] - z);
    if (d >= best || !isFull(w, i)) return;
    if (!pays(i) && !flushPays(w, i) && (d > VAIN.near || (memory(w).pulls ?? 0) >= VAIN.pulls)) return;
    best = d;
    found = -2 - i;
  });
  return found;
}
export function stepDrains(w: World): void {
  const a = active(w).pos;
  if (DRAINS.every(({ chain }) => hyp(chain[0] - a[0], chain[2] - a[2]) > VAIN.away)) memory(w).pulls = 0;
  chains(w).forEach((c, i) => {
    c.t += STEP;
    if (c.act !== "full" && c.t >= c.dur) go(c, c.act === "run" ? "fill" : "full", c.act === "run" ? FLUSH.fill : 0);
    const [cx, , cz]: V3 = DRAINS[i].pos;
    for (const u of units(w)) {
      const whirled = c.act === "run" && u.act === "dizzy";
      if ((!isAwake(u) && !whirled) || u.act === "lunge" || u.side !== "crook" || !inside(i, u)) continue;
      const x = u.pos[0] - cx;
      const z = u.pos[2] - cz;
      const l = hyp(x, z) || 1;
      const round = (whirled ? 3.2 * (1 - c.t / FLUSH.run) : 1) * DRAG.round * STEP;
      const inward = l > DRAG.rest ? DRAG.inward * STEP : 0;
      u.pos[0] += (-z / l) * round - (x / l) * inward;
      u.pos[2] += (x / l) * round - (z / l) * inward;
      pushOut(w.ground, u.pos, CROOK_R);
    }
  });
}
