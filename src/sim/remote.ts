import { STEP, type V3 } from "../contract.ts";
import { FIELD, LEG, REMOTE, WAYS, type Way } from "../worlds/bedroom.ts";
import { makeDizzy } from "./crooks/state.ts";
import { headingOf, hyp } from "./math.ts";
import type { WaveIdea } from "./levels/idea.ts";
import { active, at, isAwake, say, units, type World } from "./world.ts";

/**
 * World "bedroom": the remote control on the floor. Whoever stands on an arrow drives something that way, as the arrow points on the floor.
 * In the waves it is the little truck: it bowls crooks over, also those with a lid. Later it is the spider (bosses/spider.ts).
 * `props` "pad-<way>": on 1 pressed, left 1 there and 0 stolen.
 */
export const padOf = (w: World, way: Way) => w.spec.props.findIndex((p) => p.id === `pad-${way}`);
export const isThere = (w: World, way: Way) => w.state.props[padOf(w, way)].left > 0.5;
/** The arrow under somebody who flies at this place, or null. */
export function wayAt(w: World, p: V3): Way | null {
  let best = REMOTE.r;
  let found: Way | null = null;
  for (const way of Object.keys(WAYS) as Way[]) {
    const pos = w.spec.props[padOf(w, way)].pos;
    const d = hyp(p[0] - pos[0], p[2] - pos[2]);
    if (d >= best || !isThere(w, way)) continue;
    best = d;
    found = way;
  }
  return found;
}
/** The picture and the sound see which arrow is down, in `props`. */
export function press(w: World, way: Way | null): void {
  for (const k of Object.keys(WAYS) as Way[]) w.state.props[padOf(w, k)].on = k === way ? 1 : 0;
}

const TRUCK = { start: { x: -5.8, z: -5 }, speed: 10, quick: 40, r: 1.1, hits: 1.75 };
/** The sign for an arrow comes until he has driven somebody over so many times. */
const KNOWS = 2;
const NEAR = 9;
/** All four arrows are there. */
export function newPads(w: World): void {
  for (const way of Object.keys(WAYS) as Way[]) w.state.props[padOf(w, way)].left = 1;
}
/** Not into a leg of the bed. */
const most = (z: number) => (Math.abs(z - LEG.z) < LEG.r + TRUCK.r ? LEG.x - LEG.r - TRUCK.r : FIELD.x);

/**
 * In the waves. `parts[0]` is the truck, id "truck": pos, heading, act "still" or "drive" (then `t` counts). `x`: speed (meters a second), knows (how many he has driven over).
 * When the boss comes, it is gone from the state, and the picture lets it roll away under the bed.
 */
export const truck: WaveIdea = {
  start(w) {
    newPads(w);
    w.state.idea ??= { x: { speed: 0, knows: 0 }, parts: [{ id: "truck", pos: [TRUCK.start.x, 0, TRUCK.start.z], heading: Math.PI / 2, act: "still", t: 0, dur: 0 }] };
  },
  step(w) {
    const { x: own, parts } = w.state.idea!;
    const t = parts[0];
    const a = active(w);
    const way = a.act === "squashed" ? null : wayAt(w, a.pos);
    press(w, way);
    t.t += STEP;
    const act = way ? "drive" : "still";
    if (t.act !== act) {
      t.act = act;
      t.t = 0;
    }
    own.speed += Math.max(-TRUCK.quick * STEP, Math.min(TRUCK.quick * STEP, (way ? TRUCK.speed : 0) - own.speed));
    if (!way) return;
    const d = WAYS[way];
    t.heading = headingOf(d.x, d.z);
    const x = Math.max(-most(t.pos[2]), Math.min(most(t.pos[2]), t.pos[0] + d.x * own.speed * STEP));
    const z = Math.max(FIELD.back, Math.min(FIELD.front, t.pos[2] + d.z * own.speed * STEP));
    if (hyp(x - t.pos[0], z - t.pos[2]) < 0.4 * own.speed * STEP) {
      if (own.speed > 5) say(w, { type: "bounce", pos: at(t.pos) });
      own.speed = 0;
    }
    t.pos[0] = x;
    t.pos[2] = z;
    if (own.speed < 3) return;
    for (const u of units(w)) {
      if (!isAwake(u) || hyp(u.pos[0] - x, u.pos[2] - z) >= TRUCK.hits) continue;
      makeDizzy(w, u);
      own.knows++;
    }
  },
  hint(w) {
    const p = active(w).pos;
    // From far away the way there takes longer than what it pays.
    if (w.state.idea!.x.knows >= KNOWS || hyp(p[0] - REMOTE.x, p[2] - REMOTE.z) > NEAR) return null;
    const way = truckPays(w);
    return way && !w.state.props[padOf(w, way)].on ? { hint: `truck-${way}`, at: w.spec.props[padOf(w, way)].pos } : null;
  },
};

/** The arrow that drives the truck into somebody now. */
function truckPays(w: World): Way | null {
  const t = w.state.idea!.parts[0];
  for (const way of Object.keys(WAYS) as Way[]) {
    const d = WAYS[way];
    for (const u of units(w)) {
      if (!isAwake(u) || Math.abs(u.pos[0]) > FIELD.x || u.pos[2] > FIELD.front + 1 || u.pos[2] < FIELD.back - 1) continue;
      const x = u.pos[0] - t.pos[0];
      const z = u.pos[2] - t.pos[2];
      if (x * d.x + z * d.z > 1 && Math.abs(x * d.z - z * d.x) < 1.3) return way;
    }
  }
  return null;
}
