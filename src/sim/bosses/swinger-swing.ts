/** Where the giant swing hangs, for the rules and for the picture: the same numbers. */
export const BAR = { high: 11, z: -1.5, half: 16.6 };
/** Hooks on the bar: he begins at the middle one, and later he changes between the two others. */
export const HOOKS = [0, -5.6, 5.6] as const;
/** From the hook to the seat, and the height of the seat when it hangs still. */
export const ROPE = 9.2;
export const LOW = BAR.high - ROPE;
/** So high is the seat when it is so far from its hook, seen from above. */
export const heightAt = (d: number) => BAR.high - Math.sqrt(Math.max(0, ROPE * ROPE - d * d));
/** So far to the side he swings before the first push, and so much farther after the last but one. */
export const WIDE = { first: 4.8, more: 2 };
/** Whoever pushes stands so far behind the end of his way. */
export const BEHIND = 3;
/** From one end to the other: 1 to -1, as a swing does. */
export const sway = (k: number) => Math.cos(Math.PI * Math.max(0, Math.min(1, k)));
