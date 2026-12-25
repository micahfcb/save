import type { Pose, PropSpec, WorldSpec } from "../contract.ts";

/**
 * A paper stadium that stands up out of an open pop-up book. The two pages are the ground.
 *
 * The trick: four stands fold up and down, and each has a pull tab on the ground. Grab pulls it.
 *   on:  the stand is up. It stops pokes, balls and lunges, and it is a springy wall. Crooks hide behind it too.
 *   off: it lies flat in the page. Nobody hides there, and nobody is safe there.
 * The two far stands face the middle, so they send a throw into the jail. The two near ones lie across: good shelter.
 */
function stand(id: string, at: Pose, tab: [number, number], up: boolean, w = 5.4): PropSpec {
  return { id, kind: "tab", pos: [tab[0], 0, tab[1]], r: 1.5, start: up, solid: { look: "stand", w, d: 1, h: 3, bouncy: true, off: null, on: at } };
}

export const popup: WorldSpec = {
  id: "popup",
  boss: "pitch",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    { id: "tower-west", look: "light-tower", pos: [-16.5, 0, -9], turn: 0, shape: { kind: "round", r: 1 }, h: 9 },
    { id: "tower-east", look: "light-tower", pos: [16.5, 0, -9], turn: 0, shape: { kind: "round", r: 1 }, h: 9 },
    { id: "booth", look: "ticket-booth", pos: [-15, 0, 8], turn: 1, shape: { kind: "box", w: 3, d: 2.6 }, h: 4 },
    { id: "scoreboard", look: "scoreboard", pos: [15.5, 0, 7.5], turn: -1.1, shape: { kind: "box", w: 4.4, d: 1 }, h: 5 },
    { id: "bench-west", look: "bench", pos: [-9, 0, 12.5], turn: 0.5, shape: { kind: "box", w: 3, d: 1 }, h: 1.2 },
    { id: "bench-east", look: "bench", pos: [9, 0, 12.5], turn: -0.5, shape: { kind: "box", w: 3, d: 1 }, h: 1.2 },
  ],
  props: [
    stand("stand-1", { pos: [-10.6, 0, -6.5], turn: Math.PI / 2 }, [-7.6, -4], true),
    stand("stand-2", { pos: [10.6, 0, -6.5], turn: -Math.PI / 2 }, [7.6, -4], false),
    stand("stand-3", { pos: [-6.5, 0, 3.5], turn: 0 }, [-6.5, 6.4], false),
    stand("stand-4", { pos: [6.5, 0, 3.5], turn: 0 }, [6.5, 6.4], true),
  ],
  heroStart: [0, 0, 15],
  crookStarts: [[-5, 0, 0], [5, 0, 0], [0, 0, -7], [-12, 0, 1], [12, 0, 0], [-4, 0, -10], [4, 0, -10], [-13, 0, 11], [12, 0, 10]],
  bossStart: [0, 0, -6],
};
