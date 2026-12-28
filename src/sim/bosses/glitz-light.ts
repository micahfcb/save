import { STEP, type V3 } from "../../contract.ts";
import { LIGHT, PLACES } from "../../worlds/glitterhall.ts";
import { headingOf, hyp } from "../math.ts";
import { flatDist, type World } from "../world.ts";

/**
 * World "glitterhall": a soft spotlight that wanders over the floor. The same in the waves (levels/glitterhall.ts) and with Madame Glitz (glitz.ts).
 * `act`: off, on (it wanders), wait (it stands still), new (it has just come on and stands), dim (it goes out). `heading`: where it goes. A light that goes out needs 0.6 s.
 */
export type Light = { id: string; pos: V3; heading: number; act: string; t: number; dur: number; goal: number; pace: number };
export const makeLight = (id: string, act = "off"): Light => ({ id, pos: [0, 0, 0], heading: 0, act, t: 0, dur: 0, goal: 0, pace: 0 });
export const FADE = 0.6;

export function put(l: Light, act: string, dur = 0): void {
  l.act = act;
  l.t = 0;
  l.dur = dur;
}
export const lit = (l: Light) => l.act === "on" || l.act === "wait" || l.act === "new";
export const inLight = (l: Light, p: V3, more = 0) => lit(l) && flatDist(l.pos, p) < LIGHT + more;

/** Another place, not near by, and not too far from `near`. `back`: rather the other way. */
export function goalOf(w: World, l: Light, near: V3, back = false): number {
  let best = 0;
  let most = -Infinity;
  PLACES.forEach((p, i) => {
    const x = p[0] - l.pos[0];
    const z = p[2] - l.pos[2];
    const d = hyp(x, z);
    if (d < 4) return;
    const same = (x * Math.sin(l.heading) - z * Math.cos(l.heading)) / d;
    const v = -Math.abs(d - 7) * 0.4 - flatDist(p, near) * 0.12 + w.rnd() * 2.4 + (back ? -2.5 : 0.8) * same;
    if (v <= most) return;
    most = v;
    best = i;
  });
  return best;
}
/** It comes on at a place. */
export function comesOn(l: Light, at: V3, goal: number, act = "new", dur = 0.8): void {
  l.pos = [at[0], 0, at[2]];
  l.goal = goal;
  l.pace = 0;
  put(l, act, dur);
}
/** One step: it wanders to its goal and then to the next one. */
export function wander(w: World, l: Light, speed: number, near: V3): void {
  l.t += STEP;
  if (l.act === "dim" && l.t >= FADE) put(l, "off");
  if ((l.act === "new" || l.act === "wait") && l.dur > 0 && l.t >= l.dur) put(l, "on");
  // It starts and stops softly.
  l.pace += ((l.act === "on" ? speed : 0) - l.pace) * Math.min(1, STEP * 3);
  if (l.act !== "on") return;
  const g = PLACES[l.goal];
  const x = g[0] - l.pos[0];
  const z = g[2] - l.pos[2];
  const d = hyp(x, z);
  if (d < 0.5) {
    l.goal = goalOf(w, l, near);
    return;
  }
  const h = headingOf(x, z);
  const off = Math.atan2(Math.sin(h - l.heading), Math.cos(h - l.heading));
  l.heading += off * Math.min(1, STEP * 2.4);
  // Always toward its goal, in a bow.
  const k = Math.max(0.35, Math.cos(off));
  l.pos[0] += (x / d) * l.pace * k * STEP;
  l.pos[2] += (z / d) * l.pace * k * STEP;
}
