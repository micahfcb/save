import { STEP, type Boss, type V3 } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, turnTo } from "../math.ts";
import { active, at, say, type World } from "../world.ts";

/**
 * The speakers of the rock stage. Each stands on a record that turns: a kick turns it a quarter, always with the clock. What goes in at the back comes out at the front.
 * Larry's cable goes into the first one, and from there his voice flies in straight lines from one to the next, and from the last one to him, when all are turned right.
 * Rules, waves, picture and test players read the same places here.
 */
export const LARRY: V3 = [0, 0, -5];
/** For each stage: the speakers in the order of the sound. `right`: the quarter that brings it on, 0 far, 1 right, 2 near, 3 left. `first`: how they stand when they come up. */
export type Place = { x: number; z: number; right: number; first: number };
export const CHAINS: readonly (readonly Place[])[] = [
  [{ x: 0, z: 2.4, right: 0, first: 2 }],
  [{ x: 7.4, z: 2.4, right: 3, first: 2 }, { x: 0, z: 2.4, right: 0, first: 2 }],
  [{ x: -7.4, z: 9.6, right: 0, first: 3 }, { x: -7.4, z: 2.4, right: 1, first: 3 }, { x: 0, z: 2.4, right: 0, first: 3 }],
];
/** All records in the floor. */
export const RECORDS: readonly (readonly [number, number])[] = [[0, 2.4], [7.4, 2.4], [-7.4, 2.4], [-7.4, 9.6]];
export const SPEAKER = { r: 1.25, h: 2.3, turn: 0.34 };
/** So wide is the sound, and so far it blows when it meets nobody. */
export const BLAST = { w: 2.8, far: 12.5 };

/** One of them. `q`: the quarter to which it is turned. */
export type Speaker = NonNullable<Boss["parts"]>[number] & { q: number; place: Place; /** Turned by a hammering child: so many rounds more. */ whirl: number };
export const quarter = (q: number) => (q % 4) * (Math.PI / 2);

/** How far the sound flies out of a speaker here before something stops it. */
export function reachOf(w: World, x: number, z: number, h: number, others: readonly { x: number; z: number }[] = []): number {
  let far = Math.min(BLAST.far, cast(w.ground, x, z, dirX(h), dirZ(h), BLAST.far, 0.4, "ball"));
  for (const o of others) {
    const along = (o.x - x) * dirX(h) + (o.z - z) * dirZ(h);
    if (along > 1 && Math.abs((o.x - x) * dirZ(h) - (o.z - z) * dirX(h)) < 1) far = Math.min(far, along - SPEAKER.r);
  }
  return far;
}
/** Turns the shown heading after the quarter. True in the step in which it has arrived. */
export function spin(p: { heading: number; act: string; t: number; dur: number }, q: number, whirl = 0): boolean {
  if (p.act !== "turn") {
    p.heading = turnTo(p.heading, quarter(q), 20 * STEP);
    return false;
  }
  const left = 1 - Math.min(1, p.t / p.dur);
  // A little past the end, and back, like a heavy thing on a spring.
  const swing = whirl ? left * left : left * left * (1 + 2.4 * (1 - left) * -0.6);
  p.heading = quarter(q) - (Math.PI / 2) * (1 + whirl) * swing;
  return p.t >= p.dur;
}

// --- The piano in the floor. It is only there for fun: a key goes down under the played hero and sounds.

export const KEYS = { n: 8, wide: 1.3, z: 9.6, deep: 2.6 };
export const keyX = (i: number) => (i - (KEYS.n - 1) / 2) * KEYS.wide;
export function keyUnder(p: V3): number {
  if (Math.abs(p[2] - KEYS.z) > KEYS.deep / 2) return -1;
  const i = Math.round(p[0] / KEYS.wide + (KEYS.n - 1) / 2);
  return i < 0 || i >= KEYS.n ? -1 : i;
}
/** `x.key`: the one that is down now, or -1. */
export function stepKeys(w: World, x: Record<string, number>): void {
  const i = keyUnder(active(w).pos);
  if (i === x.key) return;
  x.key = i;
  if (i >= 0) say(w, { type: "boss", what: "key", pos: at([keyX(i), 0, KEYS.z]), stage: 0 });
}
