/**
 * Whom does the player steer now? The goalie falls for a quick switch, so the player must never lose the own hero in the wide picture:
 * a gold ring lies around the feet, a gold arrow hops over the head, and at a switch a light flies from the old hero to the new one.
 * Only while the goal stands, and not while the hero carries: later the marks would cover a face, and nobody is fooled then.
 * In the lesson with the lid there is no arrow, because one already points at the crook.
 */
import type { GameState, V3, WorldSpec } from "../../contract.ts";
import { calm } from "../kit.ts";
import { teacherOf } from "../lesson.ts";
import { goalieOf } from "../rail.ts";
import type { Bits } from "./bits.ts";
import { MARK, TINT, type Marks } from "./marks.ts";

/** Seconds that the light flies, how many beads it has, and how far each hangs behind the one before it (part of the way). */
const FLY = 0.28, BEADS = 7, LAG = 0.06;
const soft = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

export function createPlayed(bits: Bits): (s: GameState, w: WorldSpec | undefined, m: Marks, dt: number, back: number) => void {
  const from: V3 = [0, 0, 0], at: V3 = [0, 0, 0], still = calm(); let who = -1, since = 9, show = 0;
  return (s, w, m, dt, back) => {
    const hero = s.units.find((u) => u.id === s.active), goal = !!hero && (s.boss?.id === "vacuum" || !!goalieOf(s, hero)), on = goal || (!!hero && hero.act !== "carry" && !!teacherOf(s, w)); since += dt; show += ((on ? 1 : 0) - show) * soft(on ? 8 : 16, dt); if (!hero) return;
    if (hero.id !== who) { for (let i = 0; i < 3; i++) from[i] = at[i]; since = on && who >= 0 && !still ? 0 : 9; who = hero.id; }
    for (let i = 0; i < 3; i++) at[i] = hero.pos[i] - hero.vel[i] * back; if (show < 0.02) return;
    const jump = Math.exp(-since * 2.2), big = 1 + jump * Math.min(1, since * 8), hop = Math.abs(Math.sin(since * 9)) * 0.5 * jump;
    m.add(MARK.played, TINT.gold, at[0], at[2], at[0], at[2], 0.86 * big, 0, show);
    const size = 0.8 * show * (1 + jump * 0.6); if (goal) bits.pointer(at[0], at[1] + 1.75 + hop, at[2], size);
    for (let i = 0; i < BEADS; i++) { const k = since / FLY - i * LAG; if (k <= 0 || k >= 1) continue; const r = 0.5 - i * 0.055; bits.put("ball", "gold", from[0] + (at[0] - from[0]) * k, 1 + Math.sin(k * Math.PI) * 1.2, from[2] + (at[2] - from[2]) * k, bits.eye, 0, 0, r); }
  };
}
