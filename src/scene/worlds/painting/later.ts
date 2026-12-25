/** The town in round 2, when the evening burns, and in round 3, in a storm. */
import { look } from "../../kit.ts";
import { BLUE_HOUR, CLOUDS, type Cloud, type Mood } from "./mood.ts";
import { ink } from "./plan.ts";
import { createStorm } from "./storm.ts";

const inks = (...hex: string[]) => hex.map(ink);

/** The sun is just going down behind the wall. All the fire is in the sky and on the edges of things. The ground lies in cool shade, so gold on it still means a lantern. */
const BURNING: Mood = {
  heading: -0.55, height: 0.5, wet: 0,
  sky: {
    air: inks("#ffc25a", "#ff9a3e", "#f8752f", "#ea532f", "#cf3b3a", "#a52f4c", "#7c2b5a", "#572a62", "#3a2660", "#251f55"), rise: 1.053,
    cool: ink("#ffb765"), dust: ink("#ff7d45"), pale: ink("#ffe08a"), shade: ink("#7a2c56"),
    disc: { x: -20, y: 6.4, r: 5.2, paint: ink("#fff6c4"), spots: ink("#ffbe2e"), sun: true }, halo: [[2.6, 20, 0.02], [2.2, 26, 0.05], [1.85, 34, 0.11], [1.58, 40, 0.2], [1.34, 40, 0.34], [1.14, 36, 0.55]], stars: false, clouds: CLOUDS, lean: 0.1, wave: 0.1,
    hills: [ink("#8a3a5c"), ink("#5c2c5c"), ink("#43305e"), ink("#2a2650"), ink("#7a3f5a")], top: [0.022, 0.012, 0.075],
  },
  ground: {
    stone: inks("#4d6474", "#546b7a", "#5b7280", "#637a86", "#5a727f", "#687d86"), joint: ink("#3a4f62"), warm: ink("#8a7a78"), pale: ink("#b3a3ac"), earth: inks("#4f6070", "#586876", "#61707c", "#6a7881"),
    grass: inks("#22424f", "#2b4d50", "#3a5a4d", "#4e6549", "#687148"), tip: ink("#a98458"), night: ink("#1d2258"), base: ink("#2c405c"),
  },
  light() {
    look.uKeyColor.value.setRGB(1.55, 0.72, 0.42); look.uFillUp.value.setRGB(0.42, 0.36, 0.74); look.uFillDown.value.setRGB(0.2, 0.15, 0.3); look.uFront.value.setRGB(0.4, 0.35, 0.4);
    look.uRimColor.value.setRGB(3.1, 1.35, 0.6); look.uHazeColor.value.setRGB(0.3, 0.1, 0.2); look.uHazeKey.value.setRGB(0.75, 0.26, 0.14); look.uHaze.value.set(0.012, 14, 0.6);
    look.uSkyLow.value.setRGB(1.1, 0.42, 0.2); look.uSkyHigh.value.setRGB(0.16, 0.08, 0.26); look.uGrade.value.set(1.02, 1.08, 0.32, 0.96); look.uShadeInk.value.set(0.02, 0.012, 0.07, 0);
  },
};

/** Dark rags all around, a low row and a high row between them, with the light behind. Over the jail they hang higher. */
const HEAVY: readonly Cloud[] = [
  ...[-176, -145, -114, -84, -58, -31, 34, 63, 93, 122, 152].map((x, i): Cloud => [x, 8 + (i % 3) * 1.1, 11, 4 + (i % 2) * 0.7]),
  ...[-160, -128, -99, -70, -44, -14, 13, 46, 78, 108, 138, 167].map((x, i): Cloud => [x, 16.5 + (i % 3) * 1.4, 13, 4.6 + (i % 2) * 0.8]),
];
/** A storm at night: torn clouds with a sick green light behind them, rain, wet stones and far lightning. */
const STORM: Mood = {
  heading: -0.62, height: 0.7, wet: 1,
  sky: {
    air: inks("#d3e6a8", "#a9d3a6", "#78b5a3", "#4f8f94", "#376e80", "#29546c", "#203f5a", "#1a304a", "#15253a", "#101b2c"), rise: 1.35,
    cool: ink("#7fa7a0"), dust: ink("#5f8290"), pale: ink("#cfe9c4"), shade: ink("#17264a"),
    disc: { x: -21, y: 11, r: 0, paint: ink("#d9f0d2"), spots: ink("#a9cdb0") }, halo: [], stars: false, clouds: HEAVY, torn: true, lean: -0.3, wave: 0.3,
    hills: [ink("#294654"), ink("#1d3442"), ink("#183438"), ink("#122530"), ink("#2a4f4a")], top: [0.004, 0.009, 0.016],
  },
  ground: {
    stone: inks("#46606a", "#4c6770", "#536f77", "#5b777e", "#547077", "#5f797f"), joint: ink("#2f4650"), warm: ink("#6d7575"), pale: ink("#a5c0bf"), earth: inks("#465a64", "#4e636b", "#576b72", "#607378"),
    grass: inks("#173c3e", "#1c4742", "#235443", "#2f6248", "#41714e"), tip: ink("#76a07a"), night: ink("#101c3a"), base: ink("#223a46"),
  },
  light() {
    look.uKeyColor.value.setRGB(0.62, 0.95, 0.98); look.uFillUp.value.setRGB(0.26, 0.42, 0.52); look.uFillDown.value.setRGB(0.1, 0.16, 0.2); look.uFront.value.setRGB(0.38, 0.4, 0.42);
    look.uRimColor.value.setRGB(1.5, 2.4, 2.3); look.uHazeColor.value.setRGB(0.05, 0.11, 0.15); look.uHazeKey.value.setRGB(0.16, 0.28, 0.27); look.uHaze.value.set(0.018, 12, 0.75);
    look.uSkyLow.value.setRGB(0.34, 0.52, 0.5); look.uSkyHigh.value.setRGB(0.05, 0.09, 0.13); look.uGrade.value.set(0.98, 1.1, 0.4, 0.98); look.uShadeInk.value.set(0.006, 0.014, 0.03, 0);
    // Plum clay is as dark as the wet stones. Far crooks get a little more of their own violet and a weak edge. A strong edge turns their dark masks gray, and pals are the bright ones.
    look.uFarCrook.value.set(0.5, 0.38, 0.52, 0.55);
  },
  weather: createStorm,
};

export const moodOf = (round: number): Mood => (round === 2 ? BURNING : round === 3 ? STORM : BLUE_HOUR);
