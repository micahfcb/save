import { STEP, type V3 } from "../../contract.ts";
import { SPOTS } from "../../worlds/lunchbox.ts";
import { N, SHAPES, bit, cup, cupsX, drop, go, grabs, makeParts, nearest, pulls, stand, stepCups, type Tray } from "../bosses/nugget-cups.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, at, flatDist, isAwake, say, units, type Body, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/**
 * The crumbs and two of the cups are there already. The right one in its cup: the cup is happy and spits peas at up to `PEAS.most` bad guys, over lids too. Then a new crumb comes, with the other shape.
 *
 * `state.idea.parts`: 0 to 7 as at the boss (bosses/nugget-cups.ts), 8 to 10 "pea-1" to "pea-3": act none, wait, fly. `x`: held, aim, tell as there, done (how many he has sorted in this level),
 * next (seconds until a new crumb), goal1 to goal3 (id of whom the pea flies to).
 * Events { type: "boss", what }: take, lost, throw, fits, wrong, spit, land as at the boss, peas (they fly off), bonk (one lands on a head).
 */
const PEAS = { most: 3, far: 32, time: 0.6, gap: 0.12, high: 3.2 };
const KNOWS = 2;
const NEAR = 10;
const tray = (w: World) => w.state.idea as unknown as Tray;
const tell = (w: World) => (what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });

/** A new crumb falls from above, near the hero and not on him. */
function bring(w: World): void {
  const c = tray(w);
  const i = c.x.shape;
  c.x.shape = 1 - i;
  const a = active(w).pos;
  const to = [...SPOTS].sort((p, q) => Math.abs(flatDist(p, a) - 5) - Math.abs(flatDist(q, a) - 5))[0];
  drop(bit(c, i), [to[0], 7, to[2]], to, "out", 0.8);
}
function peas(w: World, from: V3): void {
  const c = tray(w);
  const list = (units(w) as Body[]).filter((u) => isAwake(u) && flatDist(u.pos, from) < PEAS.far).sort((p, q) => flatDist(p.pos, from) - flatDist(q.pos, from)).slice(0, PEAS.most);
  list.forEach((u, k) => {
    const p = c.parts[2 * N + k];
    c.x[`goal${k + 1}`] = u.id;
    p.pos = [from[0], 1.4, from[2]];
    p.fx = from[0];
    p.fz = from[2];
    go(p, "wait", 0.25 + k * PEAS.gap);
  });
  if (list.length) tell(w)("peas", from);
}
const sorting: WaveIdea = {
  start(w) {
    const was = w.state.idea as unknown as Tray | null;
    const parts = makeParts();
    for (let k = 1; k <= PEAS.most; k++) parts.push({ ...parts[0], id: `pea-${k}`, pos: [0, 0, 0] });
    // Every wave the two cups stand the other way round.
    const swap = w.state.wave % 2;
    [0, 1].forEach((i) => stand(parts[N + i], swap ? 1 + i : 2 - i));
    w.state.idea = { x: { ...cupsX(), tell: 1, done: was?.x.done ?? 0, shape: was?.x.shape ?? 0, next: 0.4, wrongs: 0, goal1: 0, goal2: 0, goal3: 0 }, parts };
  },
  step(w) {
    const c = tray(w);
    stepCups(w, c, tell(w), (i) => {
      c.x.done++;
      c.x.next = 3.2;
      peas(w, cup(c, i).pos);
    }, () => c.x.wrongs++);
    if (c.x.next > 0) {
      c.x.next -= STEP;
      if (c.x.next <= 0) {
        // The full one opens again.
        for (let i = 0; i < 2; i++) if (cup(c, i).act === "full") {
          go(cup(c, i), "up", 0.5);
          go(bit(c, i), "none");
        }
        bring(w);
      }
    }
    for (let k = 1; k <= PEAS.most; k++) {
      const p = c.parts[2 * N + k - 1];
      p.t += STEP;
      if (p.act === "wait" && p.t >= p.dur) go(p, "fly", PEAS.time);
      if (p.act !== "fly") continue;
      const u = w.byId.get(c.x[`goal${k}`]);
      const f = Math.min(1, p.t / p.dur);
      if (u) {
        p.pos[0] = p.fx + (u.pos[0] - p.fx) * f;
        p.pos[1] = 1.4 + Math.sin(f * Math.PI) * PEAS.high;
        p.pos[2] = p.fz + (u.pos[2] - p.fz) * f;
      }
      if (f < 1) continue;
      go(p, "none");
      if (!u || !isAwake(u)) continue;
      makeDizzy(w, u);
      tell(w)("bonk", u.pos);
    }
  },
  grab: (x, z, reach, w) => grabs(tray(w), x, z, reach),
  posOf: (w, id) => tray(w).parts[-2 - id].pos,
  pull(w, id) {
    pulls(w, tray(w), id, tell(w));
    return true;
  },
  hint(w) {
    const c = tray(w);
    if (c.x.held) return { hint: `into-${SHAPES[c.x.held - 1]}`, at: cup(c, c.x.held - 1).pos, first: true };
    if (c.x.done >= KNOWS) return null;
    const a = active(w).pos;
    const i = nearest(c, a[0], a[2], NEAR);
    return i < 0 ? null : { hint: `take-${SHAPES[i]}`, at: bit(c, i).pos, first: w.state.grabs !== "grab" || (w.state.grabTarget ?? 0) < 0 };
  },
};

/** Sneaks first, so there is time to look at the cups. Later some with lids: the peas fall on their heads from above. */
export const lunchbox: LevelTable[] = [{ idea: sorting, waves: [
  crew([5, "sneak"]),
  crew([1, "grabber"], [4, "sneak"], [1, "shield"]),
  crew([1, "grabber"], [2, "shield"], [3, "sneak"], [1, "dasher"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [3, "sneak"], [1, "shield"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
] }];
