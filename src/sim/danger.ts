import { STEP, type V3, type Warning } from "../contract.ts";
import { distToLine, hyp } from "./math.ts";
import { HERO } from "./tuning.ts";
import { say, type World } from "./world.ts";

/** Announced dangers. Whoever makes one keeps it, strikes when t reaches dur, and takes it away. */

export function warnLine(w: World, from: V3, x: number, z: number, width: number, dur: number): Warning {
  return add(w, { id: w.nextId++, shape: { kind: "line", to: [x, 0, z], w: width }, pos: [from[0], 0, from[2]], t: 0, dur });
}
export function warnRing(w: World, x: number, z: number, r: number, dur: number): Warning {
  return add(w, { id: w.nextId++, shape: { kind: "ring", r }, pos: [x, 0, z], t: 0, dur });
}
function add(w: World, d: Warning): Warning {
  w.state.warnings.push(d);
  say(w, { type: "warn", id: d.id });
  return d;
}
export const findWarning = (w: World, id: number) => w.state.warnings.find((d) => d.id === id);
export function endWarning(w: World, id: number): void {
  const i = w.state.warnings.findIndex((d) => d.id === id);
  if (i >= 0) w.state.warnings.splice(i, 1);
}
export function stepWarnings(w: World): void {
  for (const d of w.state.warnings) d.t = Math.min(d.dur, d.t + STEP);
}

/** Does this danger reach a hero who stands here? The drawn shape is the shape that hits. */
export function covers(d: Warning, x: number, z: number, r = 0): boolean {
  if (d.shape.kind === "ring") return hyp(x - d.pos[0], z - d.pos[2]) < d.shape.r + r;
  return distToLine(x, z, d.pos[0], d.pos[2], d.shape.to[0], d.shape.to[2]) < d.shape.w / 2 + r;
}
/** The shortest way out, written to `out`. False when nothing threatens this place. */
export const out = { x: 0, z: 0, id: 0, left: 0 };
export function wayOut(warnings: readonly Warning[], x: number, z: number): boolean {
  for (const d of warnings) {
    if (!covers(d, x, z, HERO.r * 0.6)) continue;
    out.id = d.id;
    out.left = d.dur - d.t;
    if (d.shape.kind === "ring") {
      out.x = x - d.pos[0];
      out.z = z - d.pos[2];
    } else {
      const lx = d.shape.to[0] - d.pos[0];
      const lz = d.shape.to[2] - d.pos[2];
      const side = (x - d.pos[0]) * -lz + (z - d.pos[2]) * lx >= 0 ? 1 : -1;
      out.x = -lz * side;
      out.z = lx * side;
    }
    const l = hyp(out.x, out.z);
    if (l < 1e-6) out.x = 1;
    else {
      out.x /= l;
      out.z /= l;
    }
    return true;
  }
  return false;
}
