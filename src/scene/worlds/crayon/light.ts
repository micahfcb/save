/** Evening in the kitchen. The lamp over the table hangs behind the right shoulder of the camera, and the blue of the evening comes in on the left. */
import type { V3 } from "../../../contract.ts";
import type { Drawing } from "./drawings.ts";

const long = Math.hypot(0.52, 0.74, 0.43);
/** Toward the lamp. */
export const KEY: V3 = [0.52 / long, 0.74 / long, 0.43 / long];
/** The front of the fridge, and where it begins and ends. */
export const DOOR = -30.5, LEFT = -27, RIGHT = 23.6;
/** The sheets on the fridge: middle, size, how crooked they hang. */
export type Sheet = { what: Drawing; x: number; y: number; w: number; h: number; roll: number };
export const SHEETS: readonly Sheet[] = [
  { what: "castle", x: 0.4, y: 11.5, w: 9.6, h: 6.7, roll: 0.03 }, { what: "cat", x: -12.4, y: 7.5, w: 7.6, h: 9.9, roll: -0.05 }, { what: "rocket", x: -21.8, y: 7.3, w: 6.6, h: 8.6, roll: 0.06 }, { what: "sea", x: 13, y: 7.8, w: 9.4, h: 6.6, roll: -0.045 },
  { what: "garden", x: -6.4, y: 21.6, w: 8, h: 10.4, roll: 0.03 }, { what: "sea", x: -18.6, y: 19.4, w: 10.4, h: 7.3, roll: -0.05 }, { what: "castle", x: 9.4, y: 20.6, w: 11, h: 7.7, roll: 0.05 },
];
/** How much light the sheets let through to the door right behind them: they stand off a little, so each has a soft shadow to its lower left. */
export const SHADOWS = /* glsl */ `
float sheetAt(vec2 p, vec2 at, vec2 size, float roll) { p -= at; p = vec2(p.x * cos(roll) + p.y * sin(roll), p.y * cos(roll) - p.x * sin(roll)); vec2 d = abs(p) - size; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
float doorLight(vec2 p) { float d = 9.; ${SHEETS.map((s) => `d = min(d, sheetAt(p, vec2(${(s.x - 0.32).toFixed(2)}, ${(s.y - 0.5).toFixed(2)}), vec2(${(s.w / 2 - 0.1).toFixed(2)}, ${(s.h / 2 - 0.1).toFixed(2)}), ${s.roll.toFixed(3)}));`).join(" ")} return mix(.42, 1., smoothstep(-.35, .75, d)); }`;
