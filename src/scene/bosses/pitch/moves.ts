/**
 * Key poses of the Pitch. A pose names what differs from standing straight. Angles in degrees, the rest in metres or shares.
 *
 *   left right low high   parts of the card that fold behind him. 180 lies flat on his back
 *   lean curl twist       bend over the whole height (above 0 forward), over the width (above 0 the sides come forward), wring
 *   earL earR dent        corners folded forward, the middle gives way
 *   tilt roll turn        the whole card: above 0 forward over its lower edge, tip to his left, turn
 *   up ahead wide tall    lift, step forward, squash
 *   goal deep open        the goal frame folds up out of the card, depth of the net, added to the open mouth (0 shut, 1 open)
 *   tongue tongueDown     how far the paper tongue is rolled out, and where it points
 *   brow slant lid squint pupil pop    brows up, brows inner end up, lids, cheeks, size of the pupils, eyes stand up from the card
 */
export const FIELDS = ["left", "right", "low", "high", "lean", "curl", "twist", "earL", "earR", "dent", "tilt", "roll", "turn", "up", "ahead", "wide", "tall", "goal", "deep", "open", "tongue", "tongueDown", "brow", "slant", "lid", "squint", "pupil", "pop"] as const;
export type Field = (typeof FIELDS)[number];
export type Pose = Partial<Record<Field, number>>;
/** Keys: [seconds, pose]. `loop`: length of a loop. `share`: the times are shares of the whole act. */
export type Clip = { keys: readonly (readonly [number, Pose])[]; loop?: number; share?: boolean };
export const REST: Record<Field, number> = { left: 0, right: 0, low: 0, high: 0, lean: 0, curl: 7, twist: 0, earL: 0, earR: 0, dent: 0, tilt: 0, roll: 0, turn: 0, up: 0, ahead: 0, wide: 1, tall: 1, goal: 0, deep: 1, open: 0, tongue: 0, tongueDown: 0, brow: 0, slant: 0, lid: 0.1, squint: 0, pupil: 0.52, pop: 0 };

/** On his back like a real field. The goal stands up like a real goal, so everybody sees where the ball belongs. */
const flat: Pose = { tilt: -88, goal: 88, curl: 0, lean: 0, pop: 44, brow: 0.16, slant: 14, deep: 1 };
/** Folded into a small thick letter with his eyes on it. */
const packed: Pose = { left: 178, right: 174, low: 176, high: 170, curl: 0, deep: 0.04, brow: 0.05, slant: 16, lid: 0 };

export const PITCH: Record<string, Clip> = {
  /** The page folds up: out of the ground, wing by wing, and he shakes himself straight. */
  rise: { keys: [
    [0, { tilt: -90, left: 176, right: 176, high: 170, lid: 1, deep: 0.05, goal: 0, curl: 0 }], [0.25, { tilt: -90, right: 176, high: 170, left: -8, lid: 1, deep: 0.05, curl: 0 }], [0.5, { tilt: -88, left: 0, right: -8, high: 170, lid: 1, deep: 0.05, curl: 0 }],
    [0.72, { tilt: -84, high: -10, lid: 0.7, deep: 0.1, lean: 14 }], [1.0, { tilt: -34, lean: 50, lid: 0.4, deep: 0.5, curl: 20 }], [1.25, { tilt: 9, lean: -26, lid: 0, brow: 0.3, tall: 1.05, wide: 0.97, pupil: 0.34, curl: -8 }], [1.45, { tilt: -5, lean: 14, lid: 0, brow: 0.2, tall: 0.96, wide: 1.03, open: 0.5 }], [1.8, { lid: 0.24, slant: -14, brow: -0.05 }]] },
  /** Shows off one poke, tugs, slips, sits down hard with his mouth open, and gets up. */
  show: { keys: [
    [0, { slant: -18, lid: 0.26 }], [0.35, { tilt: -10, lean: -26, twist: 14, slant: -24, lid: 0.3, brow: -0.08 }], [0.62, { tilt: 9, lean: 34, twist: -14, slant: -20, open: 0.7, ahead: 0.3 }], [0.85, { tilt: 5, lean: 18, brow: 0.24, lid: 0, pupil: 0.34 }],
    [1.05, { tilt: -10, lean: -20, twist: 8, squint: 0.5, lid: 0.34 }], [1.25, { tilt: 2, lean: 14, twist: 4, squint: 0.4, lid: 0.3 }], [1.45, { tilt: -14, lean: -26, twist: 10, squint: 0.6, lid: 0.4 }], [1.62, { tilt: -20, lean: 40, brow: 0.36, lid: -0.05, pupil: 0.26, open: 1, up: 0.25 }],
    [1.8, { tilt: -42, lean: 62, tall: 0.92, wide: 1.05, open: 1, tongue: 1.3, tongueDown: 20, lid: 0.4, brow: 0.1, slant: 20 }], [2.35, { tilt: -40, lean: 54, open: 1, tongue: 1.2, tongueDown: 26, lid: 0.3, brow: 0.12, slant: 20 }], [2.6, { tilt: 6, lean: -18, tall: 1.05, wide: 0.97, lid: 0.1 }], [2.8, {}]] },
  /** He walks like a wardrobe: from one lower corner to the other. The game adds that from the way he goes. */
  drift: { keys: [[0, { curl: 10, lean: 4, slant: -12, lid: 0.18 }], [0.9, { curl: 4, lean: -5, slant: -10, lid: 0.18, brow: 0.03, tall: 1.015 }]], loop: 1.8 },
  /** The sides go back like a fist. He looks along his flag, and at the end he trembles. */
  aim: { share: true, keys: [
    [0, { tilt: 4, lean: 14, curl: 16, slant: -16, lid: 0.2 }], [0.22, { tilt: -7, lean: -22, curl: -20, slant: -26, lid: 0.32, brow: -0.1, tongue: 0.35, tongueDown: -10, open: 0.15 }], [0.7, { tilt: -10, lean: -32, curl: -30, slant: -28, lid: 0.36, brow: -0.12, tall: 0.97, tongue: 0.4, tongueDown: -10, open: 0.15 }], [1, { tilt: -12, lean: -38, curl: -34, slant: -30, lid: 0.4, brow: -0.13, tall: 0.95, wide: 1.02, open: 0.1, tongue: 0.3, tongueDown: -10 }]] },
  poke: { keys: [[0, { tilt: 12, lean: 44, curl: 42, slant: -24, lid: 0.14, open: 1, ahead: 0.5, tall: 1.05 }], [0.2, { tilt: 9, lean: 48, curl: 30, slant: -20, open: 0.8, ahead: 0.4 }]] },
  /** He pulls with the whole card, foot against the ground: long pull, rest, two short pulls. */
  tug: { keys: [
    [0, { tilt: 6, lean: 20, curl: 24, brow: 0.3, lid: -0.05, pupil: 0.3 }], [0.25, { tilt: 3, lean: 6, curl: 18, brow: 0.2, lid: 0, pupil: 0.36, roll: 3 }], [0.5, { tilt: -13, lean: -34, curl: 26, squint: 0.62, lid: 0.42, slant: -20, roll: -3, tall: 1.04 }], [0.85, { tilt: -15, lean: -40, curl: 30, squint: 0.66, lid: 0.44, slant: -22, roll: 3, tall: 1.05 }],
    [1.05, { tilt: 2, lean: 26, curl: 12, lid: 0.45, slant: 14, open: 0.4, tongue: 0.9, tongueDown: 30 }], [1.4, { tilt: 3, lean: 30, curl: 10, lid: 0.5, slant: 16, open: 0.4, tongue: 1, tongueDown: 34 }], [1.6, { tilt: -14, lean: -34, curl: 26, squint: 0.62, lid: 0.42, slant: -20, roll: -4 }], [1.85, { tilt: -4, lean: 4, curl: 18, squint: 0.4, lid: 0.3 }], [2.05, { tilt: -15, lean: -38, curl: 28, squint: 0.66, lid: 0.44, slant: -22, roll: 4 }], [2.6, { tilt: -4, lean: 6, curl: 10, lid: 0.3, slant: -10 }]] },
  /** The big ball lies before him. He leans far back on his lower edge and blows up his cheeks. */
  wind: { share: true, keys: [[0, { tilt: 8, lean: 20, brow: 0.1, slant: -10, pupil: 0.44 }], [0.25, { tilt: -10, lean: -20, slant: -24, lid: 0.28, curl: 14 }], [0.75, { tilt: -19, lean: -30, slant: -30, lid: 0.36, curl: 20, brow: -0.1, tall: 0.97 }], [1, { tilt: -22, lean: -36, slant: -32, lid: 0.42, curl: 24, brow: -0.12, tall: 0.95 }]] },
  shoot: { keys: [[0, { tilt: 16, lean: -30, curl: 20, open: 0.4, slant: -26, lid: 0.2, tall: 1.05, ahead: 0.4 }], [0.18, { tilt: 9, lean: 30, curl: 10, open: 0.7, slant: -14, ahead: 0.3 }]] },
  /** He watches his ball with an open mouth. That is the moment. */
  gape: { keys: [[0, { tilt: 3, lean: 12, curl: -4, brow: 0.2, lid: -0.05, pupil: 0.42, tongue: 0.9, tongueDown: 26 }], [0.7, { tilt: 0, lean: 7, curl: 3, brow: 0.24, lid: -0.05, pupil: 0.44, tongue: 1.05, tongueDown: 32, tall: 1.01 }]], loop: 1.4 },
  /** The flag is out, so nothing holds him: a long moment on the edge, and over he goes. */
  fall: { share: true, keys: [[0, { tilt: -10, lean: 26, curl: 10, brow: 0.4, lid: -0.05, pupil: 0.24, open: 0.6 }], [0.3, { tilt: -20, lean: 40, curl: 6, brow: 0.42, lid: -0.05, pupil: 0.22, open: 1, twist: 8 }], [0.68, { tilt: -58, lean: 46, curl: -20, brow: 0.42, lid: -0.05, pupil: 0.22, open: 1 }], [0.84, { ...flat, tilt: -91, lean: -8, curl: 26, tall: 1.04, brow: 0.3, goal: 20, pupil: 0.24 }], [1, { ...flat, tilt: -84, lean: 16, curl: 18, goal: 60 }]] },
  /** He lifts his head and looks over his own goal. The sides lift with each breath. */
  lying: { keys: [[0, { ...flat, curl: 16, lean: 66, lid: 0.3, tongue: 0.9, tongueDown: 14 }], [0.55, { ...flat, curl: 6, lean: 58, lid: 0.38, tongue: 1.05, tongueDown: 20 }]], loop: 1.1 },
  gulp: { keys: [[0, { ...flat, lean: 68, deep: 1.3, tall: 0.97, lid: -0.05, pupil: 0.26, brow: 0.4 }], [0.16, { ...flat, lean: 48, curl: 30, squint: 0.55, lid: 0.4, tall: 0.96 }], [0.34, { ...flat, lean: 64, curl: 8, lid: 0, pupil: 0.3, brow: 0.3 }], [0.55, { ...flat, lean: 54, curl: 24, squint: 0.4, lid: 0.3 }], [0.8, { ...flat, lean: 60, curl: 8, lid: 0.2, brow: 0.2 }]] },
  /** The same on his feet, when the ball came while his mouth stood open: it goes down with a hop. */
  gulpUp: { keys: [[0, { tilt: -9, lean: -30, open: 1, deep: 1.3, lid: -0.05, pupil: 0.26, brow: 0.4 }], [0.16, { tilt: 5, lean: 22, curl: 30, squint: 0.55, lid: 0.4, tall: 0.94, wide: 1.04 }], [0.34, { tilt: -3, lean: -14, curl: 0, up: 0.25, lid: 0, pupil: 0.3, brow: 0.34, tall: 1.05 }], [0.55, { tilt: 2, lean: 12, curl: 24, squint: 0.4, lid: 0.3, tall: 0.97 }], [0.8, { lean: 4, curl: 8, lid: 0.2, brow: 0.2 }]] },
  /** Standing, with a ball in him: he swells, holds it, and out it comes. */
  burp: { share: true, keys: [[0, { tilt: 5, lean: -20, brow: 0.3, lid: -0.05, pupil: 0.3 }], [0.2, { tilt: -6, lean: -16, curl: 26, squint: 0.3, lid: 0.2, wide: 1.03 }], [0.5, { tilt: -10, lean: -26, curl: 40, brow: 0.34, lid: -0.05, pupil: 0.26, slant: 22, wide: 1.05, tall: 0.96 }], [0.64, { tilt: 13, lean: 32, curl: -10, open: 1, squint: 0.4, lid: 0.45, tongue: 3.1, tongueDown: -8, ahead: 0.4 }], [0.82, { tilt: 8, lean: 22, open: 1, squint: 0.3, lid: 0.4, tongue: 2.7, tongueDown: 4, ahead: 0.3 }], [1, { tilt: 0, lean: 8, open: 0.4, tongue: 0.4, lid: 0.2, slant: 14, brow: 0.1 }]] },
  /** Like somebody without arms: first the upper half, then he tips over, then up. */
  getup: { share: true, keys: [[0, { ...flat }], [0.22, { ...flat, tilt: -90, lean: -10, goal: 40, squint: 0.4, lid: 0.3 }], [0.5, { tilt: -66, lean: 84, goal: 0, squint: 0.4, lid: 0.3, slant: -16 }], [0.76, { tilt: -4, lean: 40, up: 0.25, lid: 0, brow: 0.2, tall: 1.05 }], [0.88, { tilt: 8, lean: -16, tall: 0.95, wide: 1.03 }], [1, { slant: -14, lid: 0.2 }]] },
  /** The teeth stand still between the sprinkles. He pulls and shakes, and nothing moves but his cheeks. */
  stuck: { keys: [[0, { roll: 4, lean: 14, twist: 10, brow: 0.2, slant: 20, lid: 0, pupil: 0.36, curl: 16 }], [0.17, { roll: -2, lean: -10, squint: 0.5, lid: 0.35, slant: 12, curl: -8 }], [0.34, { roll: -4, lean: 14, twist: -10, brow: 0.2, slant: 20, lid: 0, pupil: 0.36, curl: 16 }], [0.51, { roll: 2, lean: -10, squint: 0.5, lid: 0.35, slant: 12, curl: -8 }]], loop: 0.68 },
  /** Side, side, foot, head: four hard folds, each with a stop. */
  fold: { keys: [
    [0, { tall: 0.95, wide: 1.04, brow: 0.3, slant: 18, lid: -0.05, pupil: 0.26, curl: 20 }], [0.14, { left: 60, tall: 1.04, brow: 0.3, slant: 18, pupil: 0.3, roll: 4, curl: 0 }], [0.22, { left: 184, roll: -5, slant: 16, curl: 0, brow: 0.2 }], [0.36, { left: 178, slant: 16, curl: 0, brow: 0.2 }], [0.44, { left: 178, right: 70, roll: -4, slant: 16, curl: 0 }], [0.52, { left: 178, right: 180, roll: 5, slant: 16, curl: 0 }], [0.66, { left: 178, right: 174, slant: 16, curl: 0 }],
    [0.76, { left: 178, right: 174, low: 80, deep: 0.3, up: 0.7, slant: 16, curl: 0, tall: 1.05 }], [0.86, { left: 178, right: 174, low: 180, deep: 0.04, slant: 16, curl: 0, tall: 0.93, wide: 1.05 }], [1.0, { left: 178, right: 174, low: 176, deep: 0.04, slant: 16, curl: 0 }], [1.08, { ...packed, high: 80, up: 0.2 }], [1.16, { ...packed, high: 176, tall: 0.93, wide: 1.04 }], [1.3, packed]] },
  /** Small: he totters from one corner to the other, and his upper flap nods. */
  dizzy: { keys: [[0, { ...packed, roll: 13, high: 150 }], [0.24, { ...packed, roll: 0, high: 172, up: 0.05, tall: 0.96 }], [0.48, { ...packed, roll: -13, high: 150 }], [0.72, { ...packed, roll: 0, high: 172, up: 0.05, tall: 0.96 }]], loop: 0.96 },
  /** In the hands he flaps with everything that he has. */
  carried: { keys: [[0, { ...packed, high: 90, left: 150, right: 178, pupil: 0.26, lid: -0.05, brow: 0.2 }], [0.12, { ...packed, high: 176, left: 178, right: 146, pupil: 0.28, lid: -0.05, brow: 0.16 }]], loop: 0.24 },
  flying: { keys: [[0, { ...packed, high: 120, low: 150, pupil: 0.22, lid: -0.05, brow: 0.3 }], [0.1, { ...packed, high: 160, low: 170, pupil: 0.22, lid: -0.05, brow: 0.3 }]], loop: 0.2 },
  /** He sulks: head flap down over his brow, eyes half shut, a long breath. */
  jailed: { keys: [[0, { left: 178, right: 174, low: 176, high: -64, deep: 0.04, curl: 0, lid: 0.52, slant: 18, brow: -0.06, tilt: -8, pupil: 0.44 }], [0.9, { left: 178, right: 174, low: 176, high: -50, deep: 0.04, curl: 0, lid: 0.46, slant: 20, brow: -0.02, tilt: -8, tall: 1.03, pupil: 0.44 }], [1.2, { left: 178, right: 174, low: 176, high: -78, deep: 0.04, curl: 0, lid: 0.66, slant: 18, brow: -0.08, tilt: -9, tall: 0.96, pupil: 0.44 }]], loop: 1.9 },
  /** Through the bars and out again, unfolding with a snap at every step. */
  slip: { share: true, keys: [[0, { ...packed, wide: 0.6, tall: 1.2 }], [0.3, { ...packed, wide: 0.7, tall: 1.15, high: 60 }], [0.42, { ...packed, high: -8, lid: 0.2, slant: -20 }], [0.54, { left: 178, right: 174, low: 60, deep: 0.3, up: 0.5, slant: -24, curl: 0 }], [0.64, { left: 178, right: 174, low: -6, slant: -24, curl: 0 }], [0.74, { left: -8, right: 174, slant: -26, curl: 0 }], [0.84, { right: -8, slant: -26, tall: 1.05 }], [1, { slant: -30, lid: 0.3, brow: -0.1 }]] },
};
