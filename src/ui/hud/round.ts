import type { GameState, Hint, Solid, V3 } from "../../contract.ts";
import { BOSS_SIGNS, ownHint } from "../bosses/index.ts";

/** The chalk world: whoever follows the yellow line is led round a violet stick. */

/** The vacuum is on his wheels: a ball or a bomb does nothing to him. */
const AWAKE = new Set(["enter", "follow", "still", "swell", "suck", "gulp", "spit", "wipe", "tight", "pop"]);
/** The Scribble laughs at every ball until he is tangled in his own line. */
const DRAWS = new Set(["enter", "still", "walk", "ready", "draw", "admire", "stare", "stamp", "untangle"]);
/** Nothing that the large button could hit now does any good, so it does not invite anybody. */
export const useless = (s: Pick<GameState, "phase" | "boss" | "button" | "target" | "prop">): boolean =>
  s.phase === "boss" && (s.boss?.id === "vacuum" ? AWAKE.has(s.boss.act) : s.boss?.id === "scribble" ? DRAWS.has(s.boss.act) : !!s.boss && !!BOSS_SIGNS[s.boss.id]?.deaf?.(s.boss)) && (s.button === "kick" || s.button === "bomb") && (s.target === null || s.target < 0) && !s.prop;

/** What the player had to do before a danger came is still the thing to do. The floor shows the danger, so the sign and the words stay, and do not take turns with it. Null: it is over, or was something else. */
export function lasting(s: GameState, before: { hint: Hint; at: V3 } | null, hero: V3): { hint: Hint; at: V3 } | null {
  const b = s.boss; if (!before || !b || s.phase !== "boss" || s.hint !== "dodge") return null;
  if (ownHint(s, before.hint)?.lasts?.(s)) return before;
  if (before.hint === "round") return b.id === "vacuum" && AWAKE.has(b.act) && b.act !== "tight" && b.act !== "pop" ? before : null;
  if (before.hint !== "rub") return null;
  let at: V3 | null = null; const far = (p: V3) => Math.hypot(p[0] - hero[0], p[2] - hero[2]);
  for (const p of openLines(s)) if (!at || far(p) < far(at)) at = p;
  return at && { hint: "rub", at };
}
/** The places on the lines of the Scribble that can still be rubbed out, while he draws. Of both pictures: which one counts is for the player to find. */
export function openLines(s: GameState): V3[] {
  const b = s.boss; if (s.phase !== "boss" || b?.id !== "scribble" || b.x.demo || (b.act !== "draw" && !(b.act === "admire" && b.t < 0.7))) return [];
  return (b.parts ?? []).filter((p) => p.id === "dot" && p.act === "dot" && p.t === 0 && (p as { from?: number }).from! <= (b.x[`drawn${(p as { slot?: number }).slot}`] ?? 0)).map((p) => p.pos);
}

const pegs = (solids: Solid[]): Solid[] => solids.filter((x) => x.look === "peg");
/** The stick to fly round: at the vacuum the one of the arrow, in the first wave the nearest one. */
export function stickOf(s: GameState, solids: Solid[], hero: V3): V3 | null {
  const all = pegs(solids);
  if (s.boss?.id === "vacuum") return s.hint === "round" ? all[s.boss.x.aim]?.pos ?? null : null;
  let best: V3 | null = null; const far = (p: V3) => Math.hypot(p[0] - hero[0], p[2] - hero[2]);
  for (const p of all) if (!best || far(p.pos) < far(best)) best = p.pos;
  return best;
}
/** Seconds that the sign stands over the stick in the first wave. */
export const DUCKS = 9;
/** The first wave: sneaks toddle after the line, and nothing else is to do right now. */
export const ducks = (s: GameState): boolean => s.phase === "wave" && s.wave === 1 && !!s.trail && !s.hint && (s.button === "kick" || s.button === "bomb" || s.button === "power") && s.units.some((u) => u.side === "crook" && u.kind === "sneak" && (u.act === "flee" || u.act === "idle" || u.act === "hide"));
/** So far round it is nearly done. The rules send `nearly` at the same place. */
export const NEARLY = 0.75;
