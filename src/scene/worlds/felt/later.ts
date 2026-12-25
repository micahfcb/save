/** The looks of rounds 2 and 3. */
import { look } from "../../shade.ts";
import type { Look } from "./looks.ts";
import { dye } from "./shape.ts";

/** Round 2: an evening in blossom time. The sun is low and large, the trees are pink, and petals fall. */
export const BLOSSOM: Look = {
  quilt: { lane: ["#e6c39c", "#f3dcba"], patch: ["#c3cba4", "#aebd98", "#d2d6b4"], leaf: ["#dfe2c4", "#8f9a70"], flower: ["#f8ecd4", "#b596c6"], dots: "rgba(255,244,228,.45)", checks: "rgba(255,240,220,.20)" },
  hills: { lawn: dye("#7fa07c"), blue: dye("#a58ccc"), rose: dye("#ec7f9c"), sage: dye("#8fb08a"), peach: dye("#f59f94"), cream: dye("#f8d4cf") },
  trees: [dye("#6d8f72"), dye("#54807a")], pompoms: [dye("#f59db2"), dye("#fbd3d6"), dye("#ee7f9b")], petals: [dye("#fff0ea"), dye("#f28aa2"), dye("#ffd0a8")], cloud: dye("#ffb3bd"),
  sun: { at: [-24, 9.6, -45], dye: dye("#ff8a5c"), size: 4.8 }, sky: { low: [1.20, 0.56, 0.58], high: [0.36, 0.24, 0.56], glow: [1.60, 0.72, 0.42], thread: [1.7, 0.95, 0.55] }, key: [-0.72, 0.52],
  bits: { inks: [[1.05, 0.42, 0.50], [1.10, 0.66, 0.66], [0.95, 0.30, 0.42]], wide: 0.7, big: 0.10, speed: 0.75, many: 110 },
  light() {
    look.uKeyColor.value.setRGB(1.86, 1.12, 0.80); look.uFillUp.value.setRGB(0.42, 0.33, 0.50); look.uFillDown.value.setRGB(0.32, 0.20, 0.20); look.uFront.value.setRGB(0.40, 0.31, 0.33);
    look.uRimColor.value.setRGB(1.8, 1.0, 0.7); look.uHazeColor.value.setRGB(0.70, 0.40, 0.44); look.uHazeKey.value.setRGB(1.15, 0.62, 0.38); look.uHaze.value.set(0.012, 24, 0.34);
    look.uSkyLow.value.setRGB(1.0, 0.62, 0.50); look.uSkyHigh.value.setRGB(0.42, 0.28, 0.46); look.uGrade.value.set(1.20, 1.20, 0.28, 0.80); look.uShadeInk.value.set(0.13, 0.06, 0.12, 0);
  },
};
/** Round 3: midnight under the blanket. Everything is old denim, the moon and the stars are sewn on, and a string of glowing beads hangs along the hoop. */
export const MIDNIGHT: Look = {
  quilt: { lane: ["#8d97ac", "#a0a9ba"], patch: ["#4a5a78", "#3f4d6a", "#586a88"], leaf: ["#5a77a4", "#d8b36a"], flower: ["#6484b0", "#d8b36a"], dots: "rgba(255,226,160,.38)", checks: "rgba(200,216,245,.12)" },
  hills: { lawn: dye("#2f4a7a"), blue: dye("#4a6a9e"), rose: dye("#6a4f8a"), sage: dye("#28527a"), peach: dye("#8a6a9a"), cream: dye("#a9b7d6") },
  trees: [dye("#24507a"), dye("#1f6480")], pompoms: [dye("#8c7ac0"), dye("#c8d0ea"), dye("#5f8ac0")], petals: [dye("#f4ecd0"), dye("#f2c25e"), dye("#b8c8f0")], cloud: dye("#7488b4"),
  sun: { at: [14, 11.5, -50], dye: dye("#fff0c2"), size: 4.2, moon: true }, beads: dye("#ffb84a"), sky: { low: [0.20, 0.30, 0.62], high: [0.022, 0.035, 0.13], glow: [0.40, 0.46, 0.72], thread: [1.5, 1.28, 0.80], stars: true }, key: [0.55, 0.80],
  light() {
    look.uKeyColor.value.setRGB(0.80, 0.92, 1.24); look.uFillUp.value.setRGB(0.30, 0.36, 0.62); look.uFillDown.value.setRGB(0.18, 0.18, 0.34); look.uFront.value.setRGB(0.50, 0.44, 0.44);
    look.uRimColor.value.setRGB(0.8, 1.0, 1.6); look.uHazeColor.value.setRGB(0.10, 0.15, 0.36); look.uHazeKey.value.setRGB(0.28, 0.34, 0.58); look.uHaze.value.set(0.012, 24, 0.40);
    look.uSkyLow.value.setRGB(0.36, 0.42, 0.66); look.uSkyHigh.value.setRGB(0.06, 0.08, 0.24); look.uGrade.value.set(1.08, 1.14, 0.36, 1.00); look.uShadeInk.value.set(0.010, 0.014, 0.055, 0);
    look.uFarCrook.value.set(0.6, 0.5, 0.65, 0.6);
  },
};
