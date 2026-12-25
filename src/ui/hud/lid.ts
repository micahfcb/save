import type { GameState, Unit } from "../../contract.ts";

/** A crook on his feet. */
const AWAKE = new Set(["idle", "flee", "hide", "hunt", "windup", "lunge", "cheer", "rest"]);
/** So far to each side the lid covers him, in radians. A little more than in the rules, so the sign never lies. */
const COVER = (82 * Math.PI) / 180;

/**
 * The lesson of the Glass Sea right after the switch: one crook alone still holds the lid to the old hero, so now the new one hits him.
 * The rules say it with `kick` or `move` and a place. This fills in when they say nothing. A hint for something else goes first.
 */
export function lidNext(s: GameState, hero: Unit | undefined): GameState {
  if (s.setup.world !== "mosaic" || s.phase !== "wave" || s.wave !== 1 || !hero || s.hintAt || (s.hint && s.hint !== "kick" && s.hint !== "move") || s.button === "grab" || s.button === "toss") return s;
  const awake = s.units.filter((u) => u.side === "crook" && AWAKE.has(u.act)), him = awake[0];
  if (awake.length !== 1 || him.kind !== "shield") return s;
  const to = Math.atan2(hero.pos[0] - him.pos[0], -(hero.pos[2] - him.pos[2])) - him.heading, off = Math.abs(Math.atan2(Math.sin(to), Math.cos(to)));
  return him.act === "rest" || off > COVER ? { ...s, hint: "kick", hintAt: him.pos } : s;
}

/** Glass Sea: this crook can be hit now, from here or from a little nearer. */
export const hitHim = (s: GameState): boolean => s.setup.world === "mosaic" && s.phase === "wave" && s.button !== "toss" && s.button !== "grab" && !!s.hintAt && (s.hint === "kick" || s.hint === "move");
