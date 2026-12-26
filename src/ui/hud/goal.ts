/** What the player has to reach, and may not see: the arrow at the edge shows the way to it. The rules of each boss name his parts. */
import type { Boss, GameState, V3 } from "../../contract.ts";
import { BOSS_SIGNS } from "../bosses/index.ts";

export type Goal = { key: string; /** The picture in the arrow. */ face: string; at: V3; /** Metres from the hero. */ far: number; /** Seconds out of sight until the arrow comes. */ after: number; /** It attacks now. */ hot?: boolean; /** It lies flat on the floor. */ low?: boolean };

const ATTACKS = new Set(["puff", "charge", "curl", "whip"]), ROBOT = new Set(["load", "aim", "shoot", "erupt"]), LOOSE = new Set(["dizzy", "glued", "wedged", "tangled"]), GONE = new Set(["carried", "flying", "jailed", "back", "hop", "word"]);
/** One picture for each letter of the word, in the order of his parts. */
export const LETTERS = ["letter-b", "letter-o", "letter-s", "letter-s"];
/** The jail takes the letters of the word in their order. Either S will do for each S. */
export const isDue = (b: Boss, i: number): boolean => { const lit = b.x?.lit ?? 0; return i >= 2 ? lit >= 2 : i === lit; };
/** The four places of the sign, from left to right: whose letter it shows. An S who went in first has the first place of the two. */
export const placesOf = (b: Boss): number[] => (b.parts?.[3]?.act === "jailed" && b.parts[2].act !== "jailed" ? [0, 1, 3, 2] : [0, 1, 2, 3]);

/** The things of the boss that count right now, the most important ones first. */
export function goalsOf(s: GameState, hero: V3): Goal[] {
  const b = s.boss, all: (Goal & { rank: number })[] = [];
  if (s.phase !== "boss" || !b || s.grabs === "toss") return [];
  const add = (rank: number, key: string, face: string, at: V3, after: number, hot = false) => { all.push({ rank, key, face, at, far: Math.hypot(at[0] - hero[0], at[2] - hero[2]), after, hot }); };
  if (b.act === "dizzy") add(1, b.id, `${b.id}-dizzy`, b.pos, 0.4);
  else if (b.id === "word" && b.act === "apart") b.parts?.forEach((p, i) => {
    if (GONE.has(p.act) || (p.act === "tangled" && i === 3)) return;
    // Who attacks is always shown. Of the others only those who come next: any other one would come out of the jail again.
    if (ATTACKS.has(p.act)) add(0, p.id, LETTERS[i], p.pos, 0.1, true); else if (!isDue(b, i)) return; else if (LOOSE.has(p.act)) add(1, p.id, LETTERS[i], p.pos, 0.4); else add(2, p.id, LETTERS[i], p.pos, 1);
  });
  else if (b.id === "pitch" && (b.x?.mouth ?? 0) > 0.5) add(0, "mouth", "field", b.pos, 0.4);
  else if (b.id === "pitch") for (const p of b.parts ?? []) if (p.act === "stuck") add(1, p.id, "flag", p.pos, 0.4); else if (p.act === "lies") add(0, p.id, "ball", p.pos, 0.4);
  if (b.id === "octopus" && !GONE.has(b.act) && b.act !== "dizzy") add(1, "octopus", "octopus-1", b.pos, 0.6);
  // He comes after the hero, so it is good to know where he is, and at once when he sucks.
  if (b.id === "vacuum" && !GONE.has(b.act) && b.act !== "dizzy" && b.act !== "slip") add(2, "vacuum", "vacuum-1", b.pos, b.act === "swell" || b.act === "suck" ? 0.1 : 1.2, b.act === "swell" || b.act === "suck");
  if (b.id === "robot" && !GONE.has(b.act) && b.act !== "dizzy") {
    for (const p of b.parts ?? []) if (p.id.startsWith("lump") && p.act === "ready") add(1, p.id, "lump", p.pos, 0.4);
    // He shoots at the hero, so it is good to know from where.
    add(2, "robot", "robot-1", b.pos, ROBOT.has(b.act) ? 0.4 : 2);
  }
  const seek = !GONE.has(b.act) && b.act !== "dizzy" ? BOSS_SIGNS[b.id]?.seek?.(b) : null; if (seek) add(2, b.id, `${b.id}-1`, b.pos, seek.after, seek.hot);
  return all.sort((x, y) => x.rank - y.rank || x.far - y.far);
}

/** An arrow that jumps from one side to the other helps nobody. It keeps to one goal for a while, and then leaves it only for a much nearer one. */
export const HOLD = 3, NEARER = 0.7;
export function createHold() {
  let key: string | null = null, since = 0;
  /** `all`: the best one first. The one it keeps to may leave the list at any time. */
  return <T extends { key: string; far: number; hot?: boolean }>(all: T[], dt: number): T | null => {
    since += dt;
    const best = all[0] ?? null, kept = all.find((x) => x.key === key);
    if (kept && best && !(best.hot && !kept.hot) && (since < HOLD || kept.key === best.key || best.far > kept.far * NEARER)) return kept;
    if (best?.key !== key) { key = best?.key ?? null; since = 0; }
    return best;
  };
}
