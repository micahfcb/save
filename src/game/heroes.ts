/** The heroes with a name: who is in the team, and who has joined it. Pure, so it can be tested without a page. */
import type { BossId, GameState, StarKind } from "../contract.ts";
import { LEVELS, WORLDS } from "../worlds/index.ts";
import type { Progress } from "./progress.ts";

/** Bosses who join when they are beaten. Each one needs his power in the rules and his model first. Nobody in the list: the game is as it was with two heroes. */
export const JOINING: { ready: BossId[] } = { ready: ["ghost", "word", "pitch", "robot", "sock", "octopus"] };
export const FIVE = 5, CHILDREN: StarKind[] = ["lamine", "sprinkle"];
const ALL: StarKind[] = [...CHILDREN, ...Object.values(WORLDS).map((w) => w.boss)];

/** Names out of a save: only those that exist, and each of them once. */
export const namesOf = (x: unknown): StarKind[] => (Array.isArray(x) ? [...new Set(x)].filter((k): k is StarKind => ALL.includes(k as StarKind)) : []);

/** Every boss who was beaten, in the order of the museum. It follows from the levels, so also an old save has them. */
export const joinedOf = (p: Pick<Progress, "levels">): BossId[] => LEVELS.filter((l) => `${l.world}-${l.round}` in p.levels).map((l) => WORLDS[l.world]!.boss).filter((b, i, all) => JOINING.ready.includes(b) && all.indexOf(b) === i);
export const knownOf = (p: Pick<Progress, "levels">): StarKind[] => [...CHILDREN, ...joinedOf(p)];
/** Those whose welcome has not been seen yet. */
export const newcomers = (p: Progress): BossId[] => joinedOf(p).filter((b) => !p.met?.includes(b));
/** The boss of this level comes out of the jail as a hero after the win. */
export const joinsNow = (s: Pick<GameState, "boss" | "setup">): boolean => !!s.boss && JOINING.ready.includes(s.boss.id) && !s.setup.team?.includes(s.boss.id) && !s.setup.joined?.includes(s.boss.id);
/** Seconds after the win until he has landed between the heroes. A copy of `JOIN.land` in scene/joining.ts, because this part must not load the picture. A test compares the two. */
export const LANDED = 2.05;
/** With five or fewer, all of them fly along. */
export const mustPick = (p: Progress): boolean => knownOf(p).length > FIVE;

/** Who flies along: the first is played, the second is the partner. Until somebody chose: whoever came last is played at once, because he is the one everybody wants to try, then the two children, and the two who came before him. */
export function teamOf(p: Progress): StarKind[] {
  const known = knownOf(p), last = joinedOf(p).at(-1), chosen = (p.team ?? []).filter((k) => known.includes(k)).slice(0, FIVE);
  if (known.length > FIVE && chosen.length > 1) return chosen;
  return last ? [last, ...CHILDREN, ...known.slice(2, -1).slice(-2)] : known;
}
/** A new hero gets the first place at once. The boss who has been in the team for the longest time makes room. */
export function withNew(p: Progress, hero: BossId): Progress {
  if (!p.team || p.team.includes(hero) || !JOINING.ready.includes(hero)) return p;
  const order = knownOf(p), oldest = p.team.length < FIVE ? undefined : [...p.team].sort((a, b) => order.indexOf(a) - order.indexOf(b)).find((k) => !CHILDREN.includes(k)) ?? p.team[p.team.length - 1];
  return { ...p, team: [hero, ...p.team.filter((k) => k !== oldest)] };
}

/** The five places while somebody chooses. `since`: which tap filled each place. */
export type Places = { who: (StarKind | null)[]; since: number[]; taps: number };
export const placesFor = (team: StarKind[]): Places => ({ who: Array.from({ length: FIVE }, (_, i) => team[i] ?? null), /** The children leave last. */ since: Array.from({ length: FIVE }, (_, i) => (CHILDREN.includes(team[i]) ? 1 : 0)), taps: 1 });
const change = (p: Places, a: number, b: number): Places => { const swap = <T>(all: T[]) => all.map((x, i) => (i === a ? all[b] : i === b ? all[a] : x)); return { ...p, who: swap(p.who), since: swap(p.since) }; };
/** A tap on a hero in the five: he goes to the front, and is the one who is played first. */
export const leads = (p: Places, hero: StarKind): Places => { const at = p.who.indexOf(hero); return at > 0 ? change(p, 0, at) : p; };
/** A tap on a card: in or out. When all places are taken, he gets the one whose hero has waited there longest, so a tap never does nothing. */
export function tapped(p: Places, hero: StarKind): Places {
  const at = p.who.indexOf(hero), taps = p.taps + 1, put = (i: number, k: StarKind | null): Places => ({ who: p.who.map((x, j) => (j === i ? k : x)), since: p.since.map((x, j) => (j === i ? taps : x)), taps });
  // Without the first one, the next one goes to the front, so somebody always starts.
  if (at >= 0) { const next = at ? -1 : p.who.findIndex((k, i) => i > 0 && k !== null), out = put(at, null); return next < 0 ? out : change(out, 0, next); }
  const free = p.who.indexOf(null);
  return put(free >= 0 ? free : p.since.indexOf(Math.min(...p.since)), hero);
}
export const chosen = (p: Places): StarKind[] => p.who.filter((k) => k !== null);
