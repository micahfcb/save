import { hands, type Player, type Style } from "./hands.ts";
import { circler, holder, masher, none, tapper } from "./lazy.ts";
import { wander } from "./wander.ts";

/** Everybody who can play for a test. The styles compare versions of the rules. They are not children. */
export const STYLES: Record<string, Style> = {
  beginner: { react: 0.8, wobble: 0.5, late: [0.15, 1], early: 0.25, wild: 0.35, dawdle: 1.6, dodge: 0.5, rescue: 4, rescueNear: 7, learn: 14, plan: false },
  /** A beginner on the first day: twice as slow as the beginner, with breaks. He explores, and he does not hammer the button. */
  slow: { react: 1.6, wobble: 0.6, late: [0.15, 1], early: 0.25, wild: 0.35, dawdle: 3, dodge: 0.35, rescue: 8, rescueNear: 7, learn: 28, plan: false, breaks: true },
  average: { react: 0.4, wobble: 0.12, late: [0.12, 0.42], early: 0, wild: 0, dawdle: 0, dodge: 0.82, rescue: 1.2, rescueNear: 14, learn: 5, plan: false },
  planner: { react: 0.4, wobble: 0.12, late: [0.12, 0.42], early: 0, wild: 0, dawdle: 0, dodge: 0.82, rescue: 0.8, rescueNear: 14, learn: 2, plan: true },
};
export const PLAYERS: Record<string, (seed: number) => Player> = {
  none, masher, holder, tapper, circler, wander: wander(0), /** Goes to the arrow of the hint 7 times out of 10. */ signs: wander(0.7),
  beginner: (seed) => hands(STYLES.beginner, seed),
  slow: (seed) => hands(STYLES.slow, seed),
  average: (seed) => hands(STYLES.average, seed),
  planner: (seed) => hands(STYLES.planner, seed),
};
