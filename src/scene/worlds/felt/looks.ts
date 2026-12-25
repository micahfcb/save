/**
 * What changes between the rounds: dyes, light, sky and what falls. The layout never changes, and these signs do not either:
 * teal is bouncy, red is a pepper, a rose rim is a hole. The violet, plum and ochre crooks must stand out from every quilt.
 */
import type { V3 } from "../../../contract.ts";
import { look } from "../../shade.ts";
import type { BitMood } from "../popup/mood.ts";
import { BLOSSOM, MIDNIGHT } from "./later.ts";
import { dye } from "./shape.ts";

type Dye = readonly number[];
export type Quilt = {
  /** The way from the start to the jail, and the patches beside it: two that take turns, and a seldom one. */
  lane: [string, string]; patch: [string, string, string];
  /** What is sewn on: leaf and flower, each with its edge. */
  leaf: [string, string]; flower: [string, string];
  /** Printed dots and checks. */
  dots: string; checks: string;
};
export type Look = {
  quilt: Quilt;
  hills: { lawn: Dye; blue: Dye; rose: Dye; sage: Dye; peach: Dye; cream: Dye };
  /** Pointed trees, balls of cut yarn on a stick, and the petals of the flowers on the hills. */
  trees: [Dye, Dye]; pompoms: [Dye, Dye, Dye]; petals: [Dye, Dye, Dye];
  cloud: Dye;
  /** The sun or the moon: its place, its dye, how large it is, and what hangs around it. Both shine by themselves. */
  sun: { at: V3; dye: Dye; size: number; moon?: true };
  /** Beads that glow along the hoop. */
  beads?: Dye;
  /** Low and high on the sky, the glow around the sun, and the sewn rays or stars. */
  sky: { low: Dye; high: Dye; glow: Dye; thread: Dye; stars?: true };
  /** Where the light comes from: its heading (0 is behind the jail, clockwise) and its height, in radians. */
  key: [number, number];
  bits?: BitMood;
  light(): void;
};
const MORNING: Look = {
  quilt: { lane: ["#d8bf93", "#e6d3ae"], patch: ["#86bfab", "#68ab99", "#97c9bb"], leaf: ["#a4d0bf", "#5f9d8b"], flower: ["#a9d2c2", "#5f9d8b"], dots: "rgba(240,236,220,.40)", checks: "rgba(240,236,220,.15)" },
  hills: { lawn: dye("#4f9c86"), blue: dye("#6fb3c9"), rose: dye("#d9727f"), sage: dye("#4d8f78"), peach: dye("#f7a883"), cream: dye("#efe3cc") },
  trees: [dye("#2f7866"), dye("#2f8f93")], pompoms: [dye("#ee8a78"), dye("#efe3cc"), dye("#f7a883")], petals: [dye("#fbf6ea"), dye("#ee8a78"), dye("#f7a883")], cloud: dye("#fbf6ea"),
  sun: { at: [15, 9.5, -50], dye: dye("#ffbd5c"), size: 3.9 }, sky: { low: [0.86, 1.02, 0.92], high: [0.20, 0.58, 0.74], glow: [1.30, 1.10, 0.74], thread: [1.7, 1.30, 0.72] }, key: [0.62, 0.72],
  light() {
    look.uKeyColor.value.setRGB(1.72, 1.40, 0.96); look.uFillUp.value.setRGB(0.34, 0.46, 0.52); look.uFillDown.value.setRGB(0.26, 0.26, 0.22); look.uFront.value.setRGB(0.40, 0.35, 0.32);
    look.uRimColor.value.setRGB(1.5, 1.3, 1.0); look.uHazeColor.value.setRGB(0.46, 0.68, 0.70); look.uHazeKey.value.setRGB(0.95, 0.82, 0.62); look.uHaze.value.set(0.010, 26, 0.28);
    look.uSkyLow.value.setRGB(0.85, 0.80, 0.70); look.uSkyHigh.value.setRGB(0.45, 0.66, 0.74); look.uGrade.value.set(1.20, 1.20, 0.22, 0.82); look.uShadeInk.value.set(0.05, 0.11, 0.14, 0);
  },
};
export const lookOf = (round: number): Look => (round === 2 ? BLOSSOM : round === 3 ? MIDNIGHT : MORNING);
