/**
 * What goes into the soup: an egg, a cob of corn, green onions, a slice of fish cake, and an old rubber boot that nobody has ever asked for.
 * The pot of the waves (levels/noodlebar.ts) and Slurp (bosses/ramen.ts) both have them in `parts`, and a kicked one always flies in a high bow to where it is meant to go.
 *
 * ACTS of a part: none, rest, fall 0.6 (it drops onto its place), fly 0.6 (into the bowl), spat 0.55 (back out of it), hop 0.5 (to another place), held (a crook has it on his head).
 */
import { STEP, type Boss, type V3 } from "../../../contract.ts";

export const FOODS = ["egg", "corn", "onion", "fish", "boot"] as const;
export const FOOD_R = 0.85;
export const FLIGHT = { fall: 0.6, fly: 0.6, spat: 0.55, hop: 0.5 };
const BOW = { fall: 0, fly: 3.4, spat: 2.6, hop: 1.5 };

/** `fx` to `fz`: where its flight began, `gx` to `gz`: where it ends. */
export type Food = NonNullable<Boss["parts"]>[number] & { fx: number; fy: number; fz: number; gx: number; gy: number; gz: number };
export const makeFood = (id: string, pos: V3): Food => ({ id, pos: [pos[0], 0, pos[2]], heading: 0, act: "none", t: 0, dur: 0, fx: 0, fy: 0, fz: 0, gx: 0, gy: 0, gz: 0 });

export function setFood(p: Food, act: string, dur = 0): void {
  p.act = act;
  p.t = 0;
  p.dur = dur;
}
/** It is on its way to (x, y, z). */
export function send(p: Food, act: keyof typeof FLIGHT, x: number, y: number, z: number): void {
  p.fx = p.pos[0];
  p.fy = p.pos[1];
  p.fz = p.pos[2];
  p.gx = x;
  p.gy = y;
  p.gz = z;
  setFood(p, act, FLIGHT[act]);
}
/** It drops from the sky onto (x, z). */
export function drop(p: Food, x: number, z: number): void {
  p.pos[0] = x;
  p.pos[1] = 9;
  p.pos[2] = z;
  send(p, "fall", x, 0, z);
}
/** One step of its flight. The act that has just ended, or "". */
export function stepFood(p: Food): string {
  p.t += STEP;
  if (!(p.act in FLIGHT)) return "";
  const k = Math.min(1, p.t / p.dur);
  p.pos[0] = p.fx + (p.gx - p.fx) * k;
  p.pos[2] = p.fz + (p.gz - p.fz) * k;
  p.pos[1] = p.act === "fall" ? p.fy * (1 - k * k) : p.fy + (p.gy - p.fy) * k + 4 * BOW[p.act as keyof typeof BOW] * k * (1 - k);
  if (k < 1) return "";
  const was = p.act;
  setFood(p, was === "fly" ? "none" : "rest");
  return was;
}
/** Can it be kicked now? */
export const lies = (p: Food) => p.act === "rest" || p.act === "held";
