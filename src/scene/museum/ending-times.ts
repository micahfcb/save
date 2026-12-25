/** Seconds of the ending (ending.ts). Pure numbers, so the sound can read them too. The calm ending has the same ones, but nobody leaps or flies there. */
export const ENDING = {
  /** The first picture begins to shine, and then one after the other. */
  shine: 0.6, each: 0.45,
  /** So long after his picture shines, its hero leaps out, and so long he is in the air. */
  leap: 0.2, air: 0.75,
  /** The children land in front, and then the heroes behind them, one after the other. So long each of them is on his way. */
  children: 4.6, gather: 5.3, next: 0.11, way: 0.8,
  /** The pals pop up between the feet, one after the other. */
  pals: 7.1, pal: 0.16,
  /** Everybody squeezes together, and then they cheer. */
  squeeze: 7.8, close: 0.45, cheer: 8.3,
  flash: 9,
  /** Confetti from both sides, behind the group. */
  confetti: 9.6, clean: 10.6,
  /** They step aside and look at the photo, and the camera goes to it. */
  aside: 10.2, still: 11.7,
  end: 13.4,
  /** From this second on a press goes to the flash. */
  skip: 1,
};
/** When picture `i` begins to shine, when its hero leaps out, and when the `n`-th hero lands in the group. */
export const shineAt = (i: number): number => ENDING.shine + i * ENDING.each;
export const leapAt = (i: number): number => shineAt(i) + ENDING.leap;
export const landAt = (n: number): number => ENDING.gather + n * ENDING.next + ENDING.way;
