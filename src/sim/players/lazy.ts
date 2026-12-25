import { createRnd } from "../rng.ts";
import type { Player } from "./hands.ts";

/** Players without a plan. None of them may win. */

export const none = (): Player => (_s, camera) => ({ move: [0, 0], action: false, swap: false, camera });

/** Drifts about and hammers the button. */
export function masher(seed: number): Player {
  const rnd = createRnd(seed * 13 + 5);
  let t = 0;
  let next = 0;
  let on = false;
  let h = 0;
  let turn = 0;
  return (_s, camera) => {
    t += 1 / 60;
    if (t >= next) {
      on = !on;
      next = t + (on ? rnd.range(0.08, 0.35) : rnd.range(0.08, 0.25));
      if (rnd() < 0.2) turn = rnd.range(-1.5, 1.5);
    }
    h += turn / 60;
    return { move: [Math.sin(h), Math.cos(h)], action: on, swap: rnd() < 0.002, camera };
  };
}
/** Presses for a random time up to a whole turn, so sometimes he throws well by luck. */
export function holder(seed: number): Player {
  const rnd = createRnd(seed * 17 + 1);
  const drift = masher(seed);
  let t = 0;
  let next = 0;
  let on = false;
  return (s, camera) => {
    t += 1 / 60;
    if (t >= next) {
      on = !on;
      next = t + (on ? rnd.range(0.4, 2) : rnd.range(0.15, 0.5));
    }
    return { ...drift(s, camera), action: on };
  };
}
/** Stands still and taps evenly. */
export const tapper = (): Player => {
  let t = 0;
  return (_s, camera) => {
    t += 1 / 60;
    return { move: [0, 0], action: t % 0.45 < 0.12, swap: false, camera };
  };
};
/** Only moves, in large circles. */
export const circler = (): Player => {
  let h = 0;
  return (_s, camera) => {
    h += 0.9 / 60;
    return { move: [Math.sin(h), Math.cos(h)], action: false, swap: false, camera };
  };
};
