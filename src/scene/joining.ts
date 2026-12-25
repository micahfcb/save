/**
 * The moment when a beaten boss becomes a hero, the same for all of them. It runs at the start of the poster (shots.ts) and ends before the display comes.
 * He shakes behind the bars and gets smaller, and the door opens. In a puff he is a hero with cape and star. He leaps out in a high bow with one whirl and lands between the heroes.
 * It is only a picture: the rules know nothing of it. His figure was loaded with the level (`newcomer` in heroes/index.ts).
 */
import type { Boss, BossId, GameEvent, Unit, V3 } from "../contract.ts";
import { calm } from "./kit.ts";

/** Seconds since the win: he begins to shake, the puff, the leap out of the door, and the landing. */
export const JOIN = { shake: 0.55, puff: 1.15, leap: 1.4, land: 2.05 };
/** No unit of the rules has this number. The star behind him has 0, or he would flash white. */
const ID = 900, /** Top of the bow in meters. */ HIGH = 0.8;
const part = (t: number, from: number, to: number) => Math.max(0, Math.min(1, (t - from) / (to - from)));

export type Joining = { boss: Boss | null; hero: Unit | null; door: number; events: GameEvent[] };
/** The moment at `t` seconds. before: the seconds of the last picture, so that each effect comes once. from: inside the door. to: his place among the heroes. */
export function joining(t: number, before: number, id: BossId, boss: Boss | null, from: V3, to: V3, facing: number): Joining {
  const now = (at: number) => before < at && t >= at, events: GameEvent[] = [], door = part(t, JOIN.puff - 0.25, JOIN.puff);
  if (now(JOIN.puff)) events.push({ type: "rescued", unit: ID, pos: from }, { type: "partnerCatch", unit: 0, pos: from }, ...[-0.45, 0.45].map((d): GameEvent => ({ type: "plop", unit: ID, pos: [from[0] + Math.cos(facing) * d, from[1] + 0.6, from[2] + Math.sin(facing) * d] })));
  if (t < JOIN.puff) {
    const k = part(t, JOIN.shake, JOIN.puff), shake = calm() ? 0 : Math.sin(t * 55) * 0.09 * k, x = Math.cos(facing) * shake, z = Math.sin(facing) * shake, /* All of him comes to the middle, also the letters of the word. */ move = (p: V3): V3 => [p[0] + (from[0] - p[0]) * k * k + x, p[1], p[2] + (from[2] - p[2]) * k * k + z];
    return { boss: boss && { ...boss, pos: move(boss.pos), size: boss.size * (1 - 0.45 * k * k), ...(boss.parts && { parts: boss.parts.map((p) => ({ ...p, pos: move(p.pos) })) }) }, hero: null, door, events };
  }
  if (now(JOIN.land)) events.push({ type: "plop", unit: ID, pos: to }, { type: "partnerCatch", unit: 0, pos: to });
  const k = part(t, JOIN.leap, JOIN.land), landed = k === 1, whirl = calm() ? 0 : Math.PI * 2 * k * k * (3 - 2 * k), pos: V3 = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k + HIGH * 4 * k * (1 - k), from[2] + (to[2] - from[2]) * k];
  return { boss: null, door, events, hero: { id: ID, side: "hero", kind: id, pos, vel: [0, 0, 0], heading: facing + whirl, act: landed ? "cheer" : "swapIn", t: landed ? t - JOIN.land : t - JOIN.puff, dur: 0, look: 0 } };
}
