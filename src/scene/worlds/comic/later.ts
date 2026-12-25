/** The page in round 2, a night in the big city full of neon signs, and in round 3, the first issue of the comic: old paper, black ink, and gold. */
import { look } from "../../shade.ts";
import { createCity } from "./city.ts";
import type { Look } from "./looks.ts";
import { VIGNETTE } from "./print.ts";
import { createQuill } from "./quill.ts";

/** The ground is dark but never black: the ink on the letters of the boss and the black walls must stand out from it. */
export const NEON_NIGHT: Look = {
  panels: [
    ["#3b3a8c", "#4a49a3", "#2b2a70"], ["#1f5f78", "#2a7288", "#184a62"], ["#2a4f9a", "#3862ad", "#203d7e"],
    ["#6a3485", "#7d4197", "#50276a"], ["#33459c", "#4256b0", "#27357e"], ["#236a72", "#2f7d80", "#1a525c"],
    ["#5a3a9a", "#6b4aae", "#442a7a"], ["#3a5aa8", "#4c6dba", "#2c4588"], ["#7a3a78", "#8d4a88", "#5e2a5e"],
  ],
  paper: "#231f4e", black: "#0d0a1c",
  // Mint around the jail is the brightest line on the ground: that is where to throw. All others stay below the danger rings.
  neon: ["#9a50c4", "#5cffe4", "#4486d0", "#b8623c", "#c04aa4", "#58ae52", "#4486d0", "#746ee0", "#ac4aa0"], arrow: "#4a93d6",
  inks: ["#cfd0ea", "#0d0a1c", "#f0366a", "#ffc928", "#ff8a2e", "#1f7f9c", "#3558c8", "#4b36a8", "#ff5fc0", "#3fbf7a", "#a8b0d8", "#4a3a98", "#8f1f4d"],
  sky: { low: "#6a2f98", mid: "#38257c", high: "#17143f", lines: "#0d0a1c", shape: "moon" }, rim: [0.30, 0.75, 1.25], pages: false, glow: 0.10,
  light() {
    look.uKeyColor.value.setRGB(1.05, 1.02, 1.2); look.uFillUp.value.setRGB(0.42, 0.42, 0.78); look.uFillDown.value.setRGB(0.36, 0.2, 0.46); look.uFront.value.setRGB(0.55, 0.48, 0.5);
    look.uRimColor.value.setRGB(1.2, 1.7, 2.6); look.uHazeColor.value.setRGB(0.13, 0.06, 0.32); look.uHazeKey.value.setRGB(0.3, 0.1, 0.42); look.uHaze.value.set(0.016, 27, 0.4);
    look.uSkyLow.value.setRGB(0.6, 0.25, 0.8); look.uSkyHigh.value.setRGB(0.1, 0.14, 0.5); look.uGrade.value.set(1, 1, VIGNETTE + 0.08, 1); look.uShadeInk.value.set(0.004, 0.003, 0.014, 1);
    // Violet crooks on violet and blue panels: from far away only a warm edge shows them.
    look.uFarCrook.value.set(1.6, 1.1, 1.0, 1.0);
  },
  extra: createCity,
};

/** Two inks on old paper. The town is pale and the pages around it are dark brown, so that small figures far away stand out. Only the living, the warnings, the doors and the jail have color, so they stand out more than in any other round. */
export const FIRST_ISSUE: Look = {
  panels: [
    ["#e6d3a6", "#eedfb9", "#b89a66"], ["#f3e3b8", "#f9edcb", "#cfb078"], ["#e2d0a4", "#ebdcb5", "#b29768"],
    ["#efd59c", "#f5e0b0", "#c4a062"], ["#eee0b8", "#f5eaca", "#c6ac7c"], ["#e3d2a0", "#ecddb1", "#b39a68"],
    ["#e8d6ac", "#f0e2bf", "#ba9e6e"], ["#f2e5c0", "#f9efd3", "#ccb387"], ["#ecd39c", "#f3dfb0", "#c09d60"],
  ],
  paper: "#fbf1d6", black: "#1d1712",
  inks: ["#efe4c4", "#1d1712", "#b8402c", "#f2b52a", "#d98b2b", "#8f6c3c", "#a07d4a", "#6e4f2c", "#c79a4c", "#94875f", "#b9b09c", "#4a3d2c", "#6e2a1e"],
  old: true, sky: { low: "#f0dfae", mid: "#e0a93c", high: "#c98a26", lines: "#1d1712", shape: "rays" }, rim: [0.30, 0.22, 0.12], pages: true, glow: 0.02,
  light() {
    look.uKeyColor.value.setRGB(1.3, 1.12, 0.84); look.uFillUp.value.setRGB(0.54, 0.49, 0.46); look.uFillDown.value.setRGB(0.32, 0.24, 0.18); look.uFront.value.setRGB(0.5, 0.45, 0.42);
    look.uRimColor.value.setRGB(1.6, 1.3, 0.85); look.uHazeColor.value.setRGB(0.70, 0.48, 0.22); look.uHazeKey.value.setRGB(0.95, 0.76, 0.42); look.uHaze.value.set(0.016, 30, 0.16);
    look.uSkyLow.value.setRGB(0.95, 0.8, 0.5); look.uSkyHigh.value.setRGB(0.6, 0.42, 0.18); look.uGrade.value.set(1, 1, VIGNETTE + 0.06, 1); look.uShadeInk.value.set(0.010, 0.006, 0.004, 1);
  },
  extra: createQuill,
};
