/** The light of the tall windows on the left. It comes in low and falls in panes over boards and floor. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(0.74, 0.6, 0.3);
/** Toward the light. */
export const KEY: V3 = [-0.74 / long, 0.6 / long, 0.3 / long];
/** The wall with the windows stands at this x. Each window: its middle along the wall and half its width. All reach from the sill to the top, and have panes. */
export const WALL = -46, WINDOWS = [{ z: -7.5, half: 5.6 }, { z: 9, half: 5.6 }, { z: 25.5, half: 5.6 }, { z: 42, half: 5.6 }], SILL = 20, TOP = 62, ROWS = 6;

/** How much of the window light reaches a place in the world: 1 in the light of a pane, 0 in the shade of wall and bars. */
export const PANES = /* glsl */ `
float panesAt(vec3 p) {
  vec3 o = p + uKey * ((${WALL.toFixed(1)} - p.x) / uKey.x); float in1 = 0.;
  ${WINDOWS.map((w) => `in1 = max(in1, (1. - smoothstep(${(w.half - 0.5).toFixed(2)}, ${(w.half + 0.5).toFixed(2)}, abs(o.z - ${w.z.toFixed(2)}))) * smoothstep(.35, .95, abs(o.z - ${w.z.toFixed(2)})));`).join("\n  ")}
  float row = (o.y - ${SILL.toFixed(1)}) / ${((TOP - SILL) / ROWS).toFixed(2)}, bar = abs(fract(row + .5) - .5);
  return in1 * smoothstep(-.05, .05, row) * (1. - smoothstep(${ROWS - 0.05}, ${ROWS + 0.05}, row)) * smoothstep(.04, .11, bar);
}`;
