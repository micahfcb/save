/** The heroes with a name: who is in the team, and who has joined it. Pure, so it can be tested without a page. */
import type { BossId, GameState, StarKind } from "../contract.ts";
import { LEVELS, WORLDS } from "../worlds/index.ts";
import type { Progress } from "./progress.ts";

/** Bosses who join when they are beaten. Each one needs his power in the rules and his model first. Nobody in the list: the game is as it was with two heroes. */
export const JOINING: { ready: BossId[] } = { ready: ["ghost", "word", "pitch", "robot", "sock", "octopus", "vacuum", "dragon", "scribble"] };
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
/** A tap on a card. Whoever is in the team goes to the front, so a tap never throws anybody out. Whoever is not in it takes a free place, or else the place whose hero has waited longest, but never the front one: nobody loses the hero he wants to play. */
export function tapped(p: Places, hero: StarKind): Places {
  if (p.who.includes(hero)) return leads(p, hero);
  const free = p.who.indexOf(null), taps = p.taps + 1, at = free >= 0 ? free : p.since.indexOf(Math.min(...p.since.slice(1)), 1);
  return { who: p.who.map((x, i) => (i === at ? hero : x)), since: p.since.map((x, i) => (i === at ? taps : x)), taps };
}
export const chosen = (p: Places): StarKind[] => p.who.filter((k) => k !== null);
