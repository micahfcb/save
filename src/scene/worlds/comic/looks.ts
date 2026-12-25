/** What changes between the rounds: inks, light, sky and what stands around the page. The layout and the drawings stay the same. */
import type { Object3D } from "three";
import { look } from "../../shade.ts";
import { FIRST_ISSUE, NEON_NIGHT } from "./later.ts";
import { VIGNETTE, type Prints } from "./print.ts";

/** Something that stands around the page in one round only. */
export type Extra = { root: Object3D; dispose(): void };
export type Look = {
  /** The nine panels, row by row, from the far left. Each: the main ink, the second ink, and the ink of dots and drawn lines. They lie close together, because people, doors and warnings must win over the ground. Yellow belongs to the jail and to the doors. */
  panels: [string, string, string][];
  paper: string; black: string;
  /** The inks of the things, in the order of art/world/comic.py: paper, black, red, yellow, orange, teal, blue, violet, pink, green, steel, dark violet, dark red. */
  inks: string[];
  /** Glowing lines along every black edge of the page, a color for each panel. */
  neon?: string[];
  /** The arrows through the gap of an open door, when they are not the teal of the things. */
  arrow?: string;
  /** Old paper: brown toward its edge, with stains. */
  old?: boolean;
  /** `rays`: broad beams from behind the jail in place of the speed lines. `moon`: a big one with dots. */
  sky: { low: string; mid: string; high: string; lines: string; shape?: "rays" | "moon" };
  /** The light on the edges of wet ink, so that black walls stand out from the ground. */
  rim: [number, number, number];
  /** The pages of the book that stand around the town. */
  pages: boolean;
  glow: number;
  light(): void;
  extra?(prints: Prints): Extra;
};

const DAY: Look = {
  panels: [
    ["#8c97e0", "#a9b1ea", "#6470c9"], ["#9ad7af", "#aee0b9", "#6ab89b"], ["#53bfc5", "#7dcece", "#399bb0"],
    ["#faa076", "#fdb78d", "#de726c"], ["#85c9e4", "#a2d4e5", "#59aada"], ["#91c975", "#acd58a", "#61a373"],
    ["#bda6ee", "#d0bff3", "#8f78d6"], ["#9cccee", "#d3e1e4", "#71afe9"], ["#f3b56e", "#f8c889", "#d98b55"],
  ],
  paper: "#e9dfc8", black: "#15111f",
  inks: ["#e9dfc8", "#15111f", "#e2402c", "#ffc928", "#f98a25", "#16a3a6", "#3b7fd6", "#5a48b8", "#df4f94", "#4bab50", "#aeb6c6", "#453a78", "#8f1f33"],
  sky: { low: "#f1e7cf", mid: "#93cbe4", high: "#4a97d2", lines: "#15111f" }, rim: [0.13, 0.10, 0.30], pages: true, glow: 0.02,
  light() {
    look.uKeyColor.value.setRGB(1.2, 1.1, 0.95); look.uFillUp.value.setRGB(0.5, 0.5, 0.62); look.uFillDown.value.setRGB(0.3, 0.22, 0.26); look.uFront.value.setRGB(0.5, 0.45, 0.45);
    look.uRimColor.value.setRGB(1.5, 1.35, 1.1); look.uHazeColor.value.setRGB(0.62, 0.74, 0.8); look.uHazeKey.value.setRGB(0.8, 0.78, 0.7); look.uHaze.value.set(0.016, 27, 0.5);
    look.uSkyLow.value.setRGB(0.85, 0.8, 0.68); look.uSkyHigh.value.setRGB(0.3, 0.5, 0.75); look.uGrade.value.set(1, 1, VIGNETTE, 1); look.uShadeInk.value.set(0.006, 0.004, 0.012, 1);
  },
};

export const lookOf = (round: number): Look => (round === 2 ? NEON_NIGHT : round === 3 ? FIRST_ISSUE : DAY);
