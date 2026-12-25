import type { Pose, PropSpec, WorldSpec } from "../contract.ts";

/**
 * A toy town of cardboard and printed tin inside an open box, with a cardboard volcano behind it.
 *
 * The trick: sheets of card lie flat on the ground, each with the ring of a tin can. Grab pulls it up into a wall (`on`).
 * A wall stops lava, and the lava cools there. It is a little higher than a hero, and no higher, so that the player sees over it how full the robot is.
 */
function card(id: string, at: Pose, ring: [number, number], up = false, w = 4.6): PropSpec {
  return { id, kind: "tab", pos: [ring[0], 0, ring[1]], r: 1.5, start: up, solid: { look: "card-wall", w, d: 0.5, h: 1.95, off: null, on: at } };
}

export const tin: WorldSpec = {
  id: "tin",
  boss: "robot",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    { id: "garage", look: "tin-garage", pos: [-14.5, 0, -7], turn: Math.PI - 0.55, shape: { kind: "box", w: 5.4, d: 4.4 }, h: 4.6 },
    { id: "tower", look: "card-tower", pos: [14.5, 0, -7.5], turn: Math.PI + 0.4, shape: { kind: "box", w: 4, d: 4 }, h: 7.4 },
    { id: "tank", look: "tin-tank", pos: [16, 0, 5.5], turn: 0, shape: { kind: "round", r: 1.7 }, h: 6.4 },
    { id: "house", look: "tin-house", pos: [-16, 0, 6], turn: Math.PI - 1.1, shape: { kind: "box", w: 4.4, d: 3.6 }, h: 4.6 },
    { id: "can-1", look: "can", pos: [-9.6, 0, 11.5], turn: 0.4, shape: { kind: "round", r: 1.05 }, h: 2.3 },
    { id: "can-2", look: "can", pos: [10.4, 0, 12], turn: 1.7, shape: { kind: "round", r: 1.05 }, h: 2.3 },
    { id: "drum", look: "drum", pos: [-11.5, 0, 0.5], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.7, bouncy: true },
    { id: "drum-2", look: "drum", pos: [11.2, 0, -1], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.7, bouncy: true },
  ],
  props: [
    card("card-1", { pos: [-8.6, 0, -2.6], turn: Math.PI }, [-8.6, 0.2], true),
    card("card-2", { pos: [6.4, 0, -4], turn: Math.PI }, [6.4, -1.2], true),
    card("card-3", { pos: [0, 0, 1], turn: Math.PI }, [0, 3.8]),
    card("card-4", { pos: [6.6, 0, 5], turn: Math.PI }, [6.6, 7.8]),
    card("card-5", { pos: [-6.6, 0, 5.4], turn: Math.PI }, [-6.6, 8.2]),
  ],
  heroStart: [0, 0, 15],
  crookStarts: [[-4, 0, 0], [4, 0, 0], [0, 0, -7], [-12, 0, 3], [12, 0, 2], [-4, 0, -10], [4, 0, -10], [-13, 0, 11], [12, 0, 9]],
  bossStart: [-4.8, 0, -6],
};
