import type { WorldSpec } from "../contract.ts";

/**
 * A small town square at blue hour. Two lanes and a fountain, so there is always a way round.
 * The two awnings are the shop fronts of the bakery and the tower. They stand parallel to the way to the jail,
 * so a crook thrown at one from the middle or the far side of the square bounces into the door (see tests/sim-aim.test.ts).
 */
export const painting: WorldSpec = {
  id: "painting",
  boss: "ghost",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    { id: "fountain", look: "fountain", pos: [0, 0, -1], turn: 0, shape: { kind: "round", r: 2.2 }, h: 2.4 },
    { id: "bakery", look: "house-wide", pos: [-13.2, 0, -7], turn: Math.PI / 2, shape: { kind: "box", w: 5, d: 4 }, h: 5 },
    { id: "tower", look: "house-tall", pos: [13.2, 0, -7], turn: -Math.PI / 2, shape: { kind: "box", w: 4, d: 4 }, h: 8 },
    { id: "cottage", look: "house-small", pos: [-14.5, 0, 6], turn: 1.2, shape: { kind: "box", w: 4, d: 3.6 }, h: 4 },
    { id: "cypress-a", look: "cypress", pos: [14, 0, 4], turn: 0, shape: { kind: "round", r: 1 }, h: 7 },
    { id: "cypress-b", look: "cypress", pos: [16, 0, 7], turn: 0, shape: { kind: "round", r: 0.9 }, h: 5.5 },
    { id: "cart", look: "cart", pos: [7, 0, 6.5], turn: 0.5, shape: { kind: "box", w: 2.8, d: 1.6 }, h: 1.6 },
    { id: "wall-west", look: "awning", pos: [-10.6, 0, -7], turn: Math.PI / 2, shape: { kind: "box", w: 5, d: 0.6 }, h: 2.4, bouncy: true },
    { id: "wall-east", look: "awning", pos: [10.6, 0, -7], turn: -Math.PI / 2, shape: { kind: "box", w: 5, d: 0.6 }, h: 2.4, bouncy: true },
  ],
  props: [
    { id: "lantern-1", kind: "lantern", pos: [-6.5, 0, -4], r: 4.2 },
    { id: "lantern-2", kind: "lantern", pos: [6.5, 0, -4], r: 4.2 },
    { id: "lantern-3", kind: "lantern", pos: [-7, 0, 7], r: 4.2 },
    { id: "lantern-4", kind: "lantern", pos: [2.5, 0, 9], r: 4.2 },
  ],
  heroStart: [0, 0, 14],
  crookStarts: [[-5, 0, 2], [5, 0, 1], [0, 0, -7], [-10, 0, 0], [10, 0, -1], [-4, 0, -9], [4, 0, -9], [-10, 0, 11], [11, 0, 10]],
  bossStart: [0, 0, -8],
};
