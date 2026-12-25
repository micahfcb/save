import { hyp } from "./math.ts";
import { STEP } from "../contract.ts";
import { at, say, type World } from "./world.ts";

/** Lanterns: a kick lights one, and it burns down. The boss of the world decides what its light does. */
export const BURN = 13;

export function lightLamp(w: World, id: string, seconds = BURN): boolean {
  const i = w.spec.props.findIndex((p) => p.id === id && p.kind === "lantern");
  if (i < 0 || w.lamps[i] > 0) return false;
  w.lamps[i] = seconds;
  say(w, { type: "propOn", id, pos: at(w.spec.props[i].pos) });
  return true;
}
export function blowOut(w: World, i: number): void {
  if (w.lamps[i] <= 0) return;
  w.lamps[i] = 0;
  say(w, { type: "propOff", id: w.spec.props[i].id, pos: at(w.spec.props[i].pos) });
}
export function stepLamps(w: World): void {
  for (let i = 0; i < w.lamps.length; i++) {
    if (w.spec.props[i].kind !== "lantern") continue;
    if (w.lamps[i] > 0) {
      const left = w.lamps[i] - STEP;
      if (left <= 0) blowOut(w, i);
      else w.lamps[i] = left;
    }
    const p = w.state.props[i];
    p.on = w.lamps[i] > 0 ? 1 : 0;
    p.left = Math.min(1, w.lamps[i] / BURN);
  }
}
/** The lit lantern whose light reaches this place, or -1. */
export function lampAt(w: World, x: number, z: number): number {
  for (let i = 0; i < w.lamps.length; i++) {
    const p = w.spec.props[i];
    if (w.lamps[i] > 0 && hyp(x - p.pos[0], z - p.pos[2]) < p.r) return i;
  }
  return -1;
}
