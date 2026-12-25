/**
 * Time and weather of the town. Everything here is paint and light: the strokes are planned from these colors when the level loads,
 * so a new evening costs no download. This one is the blue hour of round 1. Rounds 2 and 3 are in later.ts, which loads only for them.
 *
 * Whatever changes, the rules of light stay: the ground is cool and darker than the pool of a lit lantern, no large part of the ground
 * is gold, and the rim takes everybody off the ground.
 */
import type { Object3D, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { look } from "../../kit.ts";
import { ink, type Ink } from "./plan.ts";

/** x is the heading in degrees, y the height above the horizon, half the length, and the height of the puffs. */
export type Cloud = readonly [number, number, number, number];
export type SkyPaint = {
  /** From the horizon up to the night. `rise`: below 1 the lower paints end early, above 1 they reach far up. */
  air: Ink[]; rise: number;
  /** Lighter strokes in the air, the top of a cloud, its glow toward the moon, and its shade. */
  cool: Ink; dust: Ink; pale: Ink; shade: Ink;
  /** The moon or the sun: place, radius and paint. `spots` are the seas of the moon, or the rim of the sun. A radius of 0: none. */
  disc: { x: number; y: number; r: number; paint: Ink; spots: Ink; sun?: true };
  /** Rings of short dabs around it: how far out in radii, how many, and how much of the pale paint. */
  halo: readonly (readonly [number, number, number])[];
  stars: boolean; clouds: readonly Cloud[];
  /** Torn dark clouds before the light, not round heaps in the light. */
  torn?: true;
  /** How steep the strokes lie, and how much they wave. */
  lean: number; wave: number;
  /** The far and the near row of hills, each from its edge to its foot, and the light on the near one. */
  hills: [Ink, Ink, Ink, Ink, Ink];
  /** Above the painted band. */
  top: readonly [number, number, number];
};
export type GroundPaint = { stone: Ink[]; joint: Ink; warm: Ink; pale: Ink; earth: Ink[]; grass: Ink[]; tip: Ink; night: Ink; /** Below the strokes. */ base: Ink };
export type Weather = { root: Object3D; /** Returns how bright the lightning is now, 0 to 1. */ frame(dt: number, state: GameState, eye: Vector3): number; dispose(): void };
export type Mood = {
  /** Toward the light: heading and height in radians. It stands higher than the painted disc, so that shades stay short. */
  heading: number; height: number;
  sky: SkyPaint; ground: GroundPaint;
  /** How wet the stones are, 0 to 1. */
  wet: number;
  light(): void;
  weather?(low: boolean): Weather;
};

const inks = (...hex: string[]) => hex.map(ink);
/** Banks of cloud all around. None behind the jail. */
export const CLOUDS: readonly Cloud[] = [[-31, 6.6, 9, 1.7], [-50, 13.5, 8, 2.6], [33, 9.5, 8, 2.3], [50, 17, 9, 2.8], [70, 9, 9, 2.2], [96, 15, 8, 2.8], [125, 9.5, 9, 2.4], [150, 16, 8, 2.7], [176, 9, 9, 2.2], [-157, 16, 8, 2.7], [-130, 9.5, 9, 2.4], [-103, 16, 8, 2.8], [-76, 9, 8, 2.2]];

export const BLUE_HOUR: Mood = {
  heading: -0.62, height: 0.62, wet: 0,
  sky: {
    air: inks("#a87c92", "#7f74a2", "#5870a6", "#3d639f", "#2e5493", "#264684", "#1f3a75", "#193066", "#152858", "#11204a"), rise: 1,
    cool: ink("#8fb2dc"), dust: ink("#a890b8"), pale: ink("#c9dcf4"), shade: ink("#33508e"),
    disc: { x: -21, y: 11, r: 2.1, paint: ink("#eaf2fb"), spots: ink("#9fb8dc") }, halo: [[1.75, 26, 0.12], [1.35, 24, 0.26]], stars: true, clouds: CLOUDS, lean: 0.17, wave: 0.12,
    hills: [ink("#35608f"), ink("#294c80"), ink("#225468"), ink("#1c3c66"), ink("#2f7470")], top: [0.006, 0.016, 0.075],
  },
  // Cool slate, without violet: the crooks are violet, plum and ochre.
  ground: {
    stone: inks("#526a78", "#58707d", "#5f7783", "#677f8a", "#607883", "#6c8088"), joint: ink("#42596a"), warm: ink("#80807e"), pale: ink("#9ab2bd"), earth: inks("#566878", "#5e6f7d", "#677782", "#707e86"),
    grass: inks("#1d4c58", "#22585a", "#2a665a", "#37755c", "#4c8562"), tip: ink("#7aa870"), night: ink("#1c2a68"), base: ink("#2c4a6c"),
  },
  light() {
    look.uKeyColor.value.setRGB(0.74, 0.95, 1.4); look.uFillUp.value.setRGB(0.29, 0.41, 0.78); look.uFillDown.value.setRGB(0.15, 0.17, 0.34); look.uFront.value.setRGB(0.36, 0.34, 0.41);
    // A strong cool rim takes the heroes and crooks off the blue ground.
    look.uRimColor.value.setRGB(1.15, 1.6, 2.5); look.uHazeColor.value.setRGB(0.06, 0.13, 0.32); look.uHazeKey.value.setRGB(0.14, 0.24, 0.44); look.uHaze.value.set(0.012, 14, 0.7);
    look.uSkyLow.value.setRGB(0.4, 0.55, 0.78); look.uSkyHigh.value.setRGB(0.05, 0.1, 0.34); look.uGrade.value.set(1.02, 1.08, 0.32, 0.96); look.uShadeInk.value.set(0.012, 0.018, 0.075, 0);
  },
};
