/** What the player has to reach, and may not see: the arrow at the edge shows the way to it. The rules of each boss name his parts. */
import type { GameState, V3 } from "../../contract.ts";

export type Goal = { key: string; /** The picture in the arrow. */ face: string; at: V3; /** Metres from the hero. */ far: number; /** Seconds out of sight until the arrow comes. */ after: number; /** It attacks now. */ hot?: boolean };

const ATTACKS = new Set(["puff", "charge", "curl", "whip"]), ROBOT = new Set(["load", "aim", "shoot", "erupt"]), LOOSE = new Set(["dizzy", "glued", "wedged", "tangled"]), GONE = new Set(["carried", "flying", "jailed", "hop", "word"]);
/** One picture for each letter of the word, in the order of his parts. */
export const LETTERS = ["letter-b", "letter-o", "letter-s", "letter-s"];

/** The things of the boss that count right now, the most important ones first. */
export function goalsOf(s: GameState, hero: V3): Goal[] {
  const b = s.boss, all: (Goal & { rank: number })[] = [];
  if (s.phase !== "boss" || !b || s.button === "toss") return [];
  const add = (rank: number, key: string, face: string, at: V3, after: number, hot = false) => { all.push({ rank, key, face, at, far: Math.hypot(at[0] - hero[0], at[2] - hero[2]), after, hot }); };
  if (b.act === "dizzy") add(1, b.id, `${b.id}-dizzy`, b.pos, 0.4);
  else if (b.id === "word" && b.act === "apart") b.parts?.forEach((p, i) => {
    if (GONE.has(p.act) || (p.act === "tangled" && i === 3)) return;
    if (ATTACKS.has(p.act)) add(0, p.id, LETTERS[i], p.pos, 0.1, true); else if (LOOSE.has(p.act)) add(1, p.id, LETTERS[i], p.pos, 0.4); else add(2, p.id, LETTERS[i], p.pos, 2);
  });
  else if (b.id === "pitch" && (b.x?.mouth ?? 0) > 0.5) add(0, "mouth", "field", b.pos, 0.4);
  else if (b.id === "pitch") for (const p of b.parts ?? []) if (p.act === "stuck") add(1, p.id, "flag", p.pos, 0.4); else if (p.act === "lies") add(0, p.id, "ball", p.pos, 0.4);
  if (b.id === "octopus" && !GONE.has(b.act) && b.act !== "dizzy") add(1, "octopus", "octopus-1", b.pos, 0.6);
  if (b.id === "robot" && !GONE.has(b.act) && b.act !== "dizzy") {
    for (const p of b.parts ?? []) if (p.id.startsWith("lump") && p.act === "ready") add(1, p.id, "lump", p.pos, 0.4);
    // He shoots at the hero, so it is good to know from where.
    add(2, "robot", "robot-1", b.pos, ROBOT.has(b.act) ? 0.4 : 2);
  }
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
