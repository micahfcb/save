import type { PropSpec, Solid, WorldSpec } from "../contract.ts";

/**
 * A printed comic page that lies flat like a town. The gutters between the panels are lanes, and the black panel borders
 * are walls. Low borders stop feet and balls, but a thrown crook flies over them.
 *
 * The trick: four borders are doors, and a kick flips one. A door has two places, and both are useful:
 *   off: along the page. The gutter is open, and the door is a springy wall towards the jail.
 *   on:  across the gutter. The way of escape is shut, and the springy wall is gone.
 */
const border = (id: string, x: number, z: number, w: number, turn = 0): Solid => ({ id, look: "panel-border", pos: [x, 0, z], turn, shape: { kind: "box", w, d: 0.6 }, h: 1.7 });

/** A door on its hinge. Open it points away from the hero (along -z), shut it reaches to the middle of the page. */
function door(id: string, side: -1 | 1, hinge: [number, number], w: number): PropSpec {
  const [x, z] = hinge;
  return {
    id, kind: "door", pos: [x, 0, z], r: w,
    solid: {
      look: "panel-door", w, d: 0.6, h: 2.8, bouncy: true,
      off: { pos: [x, 0, z - w / 2], turn: (-side * Math.PI) / 2 },
      on: { pos: [x - (side * w) / 2, 0, z], turn: 0 },
    },
  };
}

export const comic: WorldSpec = {
  id: "comic",
  boss: "word",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    // The far row of panels.
    border("far-west", -13.2, -4, 6),
    border("far-east", 13.2, -4, 6),
    // The near row, a little wider apart, so that the lanes do not all meet.
    border("near-west", -14, 5, 5),
    border("near-east", 14, 5, 5),
    border("page-west", -5.4, 10.6, 4, Math.PI / 2),
    border("page-east", 5.4, 10.6, 4, Math.PI / 2),
    // A big round burst of ink in the middle, and two speech bubbles to hide behind.
    { id: "burst", look: "burst", pos: [0, 0, 0], turn: 0, shape: { kind: "round", r: 1.8 }, h: 2.2 },
    { id: "bubble-west", look: "bubble", pos: [-15, 0, -9.5], turn: 0.4, shape: { kind: "round", r: 1.3 }, h: 2.4 },
    { id: "bubble-east", look: "bubble", pos: [15, 0, 11], turn: -0.5, shape: { kind: "round", r: 1.3 }, h: 2.4 },
  ],
  props: [
    door("door-1", -1, [-9.8, -4], 5),
    door("door-2", 1, [9.8, -4], 5),
    door("door-3", -1, [-11, 5], 4.6),
    door("door-4", 1, [11, 5], 4.6),
  ],
  heroStart: [0, 0, 15],
  crookStarts: [[-6, 0, 3], [6, 0, 2], [0, 0, -6], [-12, 0, 0], [12, 0, 1], [-4, 0, -9], [5, 0, -9], [-11, 0, 9], [11, 0, 9]],
  bossStart: [0, 0, -8],
};
