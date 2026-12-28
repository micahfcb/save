/** Seconds of the party of a room (ending.ts). Pure numbers, so the sound can read them too. The calm one has the same, but nobody leaps or flies there. */
const TEN = 10, SHINE = 0.5, EACH = 0.34, NEXT = 0.09, WAY = 0.8, at = (t: number) => Math.round(t * 1000) / 1000;
/** All pictures shine, and all heroes have landed. */
const out = SHINE + TEN * EACH, down = out + 0.35 + (TEN - 1) * NEXT + WAY, flash = at(down + 1.8);
export const ENDING = {
  /** The first picture begins to shine, and then one after the other. */
  shine: SHINE, each: EACH,
  /** So long after his picture shines, its hero leaps out, and so long he is in the air. */
  leap: 0.2, air: 0.7,
  /** The children land in front, and then the heroes behind them, one after the other. So long each of them is on his way. */
  children: at(out - 0.1), gather: at(out + 0.35), next: NEXT, way: WAY,
  /** The pals pop up between the feet, one after the other. */
  pals: at(down + 0.05), pal: 0.14,
  /** Everybody squeezes together, and then they cheer. */
  squeeze: at(down + 0.65), close: 0.4, cheer: at(down + 1.1),
  flash,
  /** Confetti from both sides, behind the group. */
  confetti: at(flash + 0.5), clean: at(flash + 1.5),
  /** They step aside and look at the photo, and the camera goes to it. */
  aside: at(flash + 1.15), still: at(flash + 2.55),
  end: at(flash + 3.8),
  /** From this second on a press goes to the flash. */
  skip: 1,
};
/** When picture `i` begins to shine, when its hero leaps out, and when the `n`-th hero lands in the group. */
export const shineAt = (i: number): number => ENDING.shine + i * ENDING.each;
export const leapAt = (i: number): number => shineAt(i) + ENDING.leap;
export const landAt = (n: number): number => ENDING.gather + n * ENDING.next + ENDING.way;
