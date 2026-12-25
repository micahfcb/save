/** Two more pages of the same book: a snow match in round 2, and the final at night with paper fireworks in round 3. */
import { look } from "../../kit.ts";
import { MORNING, inks, type Mood } from "./mood.ts";

/** A bright day in winter. The pitch is ice blue and never white, so that heroes, crooks and white rings stand out. Its lines are dark, as on a real pitch in the snow. */
const SNOW: Mood = {
  sky: { sheets: inks("#fffaf0", "#ffe9c4", "#ffd0b5", "#f9b3b6", "#dba3cc", "#ad97d6", "#8590d8", "#6386d4", "#4a7aca", "#3a6cbd", "#305fae"), hills: inks("#b9cdf2", "#d3e1f8", "#eef4fd"), cut: [1, 0.98, 0.98], ridge: [1, 1, 1] },
  page: { paper: [0.8, 0.84, 0.92], mown: [[0.29, 0.445, 0.64], [0.375, 0.535, 0.725]], line: [0.09, 0.16, 0.42], below: [[0.07, 0.27, 0.34], [0.1, 0.35, 0.42]] },
  cards: { dye: [0.2, 0.62, 2], edges: [[1, 0.98, 0.93], [0.5, 0.36, 0.24]], stand: [0.92, 0.78, 0.6], snow: 1, glow: 1, dusk: 1 },
  things: "snow", bits: { inks: [[1, 1, 1], [0.86, 0.93, 1], [1, 0.97, 0.93]], wide: 1, big: 0.085, speed: 0.75, many: 300 },
  light() {
    look.uKeyColor.value.setRGB(1.36, 1.1, 0.88); look.uFillUp.value.setRGB(0.34, 0.45, 0.7); look.uFillDown.value.setRGB(0.4, 0.42, 0.52); look.uFront.value.setRGB(0.28, 0.26, 0.28);
    look.uRimColor.value.setRGB(1.3, 1.25, 1.4); look.uHazeColor.value.setRGB(0.5, 0.62, 0.95); look.uHazeKey.value.setRGB(1, 0.78, 0.76); look.uHaze.value.set(0.006, 34, 0.3);
    look.uSkyLow.value.setRGB(0.85, 0.85, 0.95); look.uSkyHigh.value.setRGB(0.42, 0.5, 0.75); look.uGrade.value.set(1.12, 1.16, 0.24, 0.84); look.uShadeInk.value.set(0.03, 0.05, 0.14, 0);
  },
};

/** The final under floodlight. The pitch is the brightest place, and all around it the book lies in the dark of the room. */
const NIGHT: Mood = {
  sky: { sheets: inks("#fff7da", "#ffd98a", "#c56a8f", "#8e4a91", "#6a3d8f", "#503488", "#402d7c", "#33266c", "#291f5c", "#21194d", "#1a1440"), hills: inks("#4a3486", "#38296f", "#291f5a"), cut: [0.62, 0.46, 0.86], ridge: [0.6, 0.45, 0.85], stars: true },
  page: { flood: true, paper: [0.3, 0.22, 0.5], mown: [[0.03, 0.235, 0.215], [0.05, 0.315, 0.275]], line: [0.93, 0.9, 0.8], below: [[0.025, 0.06, 0.18], [0.04, 0.09, 0.25]] },
  cards: { dye: [0.2, 0.32, 0.86], edges: [[0.95, 0.62, 0.16], [0.95, 0.62, 0.16]], stand: [1, 1, 1], snow: 0, glow: 2.6, dusk: 0.3 },
  things: "night", bits: { inks: [[1, 0.62, 0.08], [0.95, 0.2, 0.22], [0.95, 0.9, 0.8]], wide: 0.5, big: 0.12, speed: 0.6, many: 200 },
  light() {
    look.uKeyColor.value.setRGB(1.42, 1.22, 0.96); look.uFillUp.value.setRGB(0.3, 0.3, 0.56); look.uFillDown.value.setRGB(0.24, 0.2, 0.4); look.uFront.value.setRGB(0.3, 0.27, 0.3);
    look.uRimColor.value.setRGB(1.9, 1.5, 1.5); look.uHazeColor.value.setRGB(0.07, 0.08, 0.25); look.uHazeKey.value.setRGB(0.34, 0.16, 0.36); look.uHaze.value.set(0.009, 30, 0.4);
    look.uSkyLow.value.setRGB(0.5, 0.36, 0.6); look.uSkyHigh.value.setRGB(0.12, 0.08, 0.3); look.uGrade.value.set(1.12, 1.14, 0.34, 0.94); look.uShadeInk.value.set(0.012, 0.012, 0.05, 0);
  },
};

export const moodOf = (round: number): Mood => (round === 2 ? SNOW : round === 3 ? NIGHT : MORNING);
