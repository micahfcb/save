/**
 * The page of the book that is open: the colours of its paper, its light, and what hangs from its strings. The layout never changes.
 * This one is the morning of round 1. Rounds 2 and 3 are in later.ts, which loads only for them.
 *
 * Whatever changes, these stay: the pitch is one calm colour that violet, plum and ochre crooks stand out from, its lines are clear,
 * and red, gold and white belong to the warnings, the tabs and the jail.
 */
import { look } from "../../kit.ts";

/** Linear light. */
export type Ink = [number, number, number];
export const ink = (hex: string): Ink => [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }) as Ink;
export const inks = (...hex: string[]) => hex.map(ink);

export type SkyMood = { /** 11 sheets, from the lamp outward. */ sheets: Ink[]; /** From far to near. */ hills: Ink[]; /** The cut edge of a sheet and of a hill. */ cut: Ink; ridge: Ink; /** Small holes, through which the light behind the sheets shines. */ stars?: true };
export type PageMood = { /** Two round lights from the towers on the pitch, and less between them. */ flood?: true; paper: Ink; /** The two greens of the mown stripes. */ mown: [Ink, Ink]; line: Ink; /** The two stripes of the page below the flap. */ below: [Ink, Ink] };
/** What a later round does to the printed cards. */
export type CardMood = {
  /** Teal, green and blue prints take this colour, as strong as they were dark. */
  dye: Ink;
  /** White on everything that looks up, 0 to 1. */
  snow: number;
  /** The cut edges of all cards, and those of the stands that fold. They were white. */
  edges: [Ink, Ink];
  /** The paper of the stands that fold is this much darker or warmer, so that one that lies flat stands out from the pitch. */
  stand: Ink;
  /** How bright thin sheets with a lamp behind them are. */
  glow: number;
  /** Outside the pitch it is darker: how much light is left. */
  dusk: number;
};
/** Paper that falls. `wide`: 1 a round dot, less a strip. `big`: its radius in metres. */
export type BitMood = { inks: [Ink, Ink, Ink]; wide: number; big: number; speed: number; /** On the low tier. The others have nearly twice as many. */ many: number };
export type Mood = {
  sky: SkyMood; page: PageMood; cards?: CardMood;
  /** The file with what stands and hangs around the pitch in place of the clouds: `public/models/world/popup-<name>.bin`. */
  things?: string; bits?: BitMood;
  light(): void;
};

export const MORNING: Mood = {
  sky: { sheets: inks("#fff6d6", "#fbdc8f", "#f6c56f", "#f2b98a", "#e8cdb0", "#bcd9d2", "#97cad2", "#79b9c9", "#5fa7bf", "#4d96b3", "#4289a8"), hills: inks("#8fc0bb", "#69a896", "#4b8f78"), cut: [1, 0.96, 0.84], ridge: [0.95, 0.93, 0.82] },
  page: { paper: [0.9, 0.79, 0.6], mown: [[0.13, 0.37, 0.205], [0.185, 0.455, 0.255]], line: [0.93, 0.87, 0.72], below: [[0.1, 0.27, 0.33], [0.13, 0.34, 0.4]] },
  light() {
    look.uKeyColor.value.setRGB(1.50, 1.17, 0.76); look.uFillUp.value.setRGB(0.44, 0.47, 0.54); look.uFillDown.value.setRGB(0.46, 0.37, 0.29); look.uFront.value.setRGB(0.30, 0.26, 0.24);
    look.uRimColor.value.setRGB(1.5, 1.2, 0.8); look.uHazeColor.value.setRGB(0.52, 0.72, 0.74); look.uHazeKey.value.setRGB(0.95, 0.80, 0.55); look.uHaze.value.set(0.007, 34, 0.35);
    look.uSkyLow.value.setRGB(0.75, 0.80, 0.78); look.uSkyHigh.value.setRGB(0.30, 0.48, 0.58); look.uGrade.value.set(1.12, 1.14, 0.24, 0.90); look.uShadeInk.value.set(0.016, 0.034, 0.030, 0);
  },
};
