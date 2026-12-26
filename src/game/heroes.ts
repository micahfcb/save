/** The heroes with a name: who is in the team, and who has joined it. Pure, so it can be tested without a page. */
import type { BossId, GameState, StarKind } from "../contract.ts";
import { LEVELS, WORLDS } from "../worlds/index.ts";
import { HEROES_READY } from "./all.ts";
import type { Progress } from "./progress.ts";

/** Bosses who join when they are beaten. Each one needs his power in the rules and his model first. Nobody in the list: the game is as it was with two heroes. */
export const JOINING: { ready: BossId[] } = { ready: [...HEROES_READY] };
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

/** Who has flown with the team, the last ones first. A save from before does not know it: there everybody has. */
export const usedOf = (p: Progress): StarKind[] => { const known = knownOf(p); return p.used?.filter((k) => known.includes(k)) ?? [...new Set([...(p.team ?? []).filter((k) => known.includes(k)), ...newestFirst(p)])]; };
/** This team flies now. */
export const flown = (p: Progress, team: StarKind[]): Progress => ({ ...p, used: [...team, ...usedOf(p).filter((k) => !team.includes(k))] });
export const isFreshHero = (p: Progress, k: StarKind): boolean => !CHILDREN.includes(k) && !usedOf(p).includes(k);
/** In the order in which they joined, the last one first. Whoever was not welcomed yet has joined last. The two children were there before all others. */
function newestFirst(p: Progress): StarKind[] { const joined = joinedOf(p), met = (p.met ?? []).filter((k) => joined.includes(k)); return [...[...met, ...joined.filter((k) => !met.includes(k))].reverse(), ...CHILDREN]; }
/** So many of those who flew last are easy to find again. */
const LATELY = 10;
/** The cards of the team page. New ones come first. When there are several pages, those who flew last follow, and then all others. On one page everybody is in view, so there they keep their places. */
export function rosterOf(p: Progress, onePage: boolean): StarKind[] {
  const all = newestFirst(p), fresh = all.filter((k) => isFreshHero(p, k)), lately = onePage ? [] : usedOf(p).slice(0, LATELY);
  return [...new Set([...fresh, ...lately, ...all])];
}
/** The dice: five heroes by surprise. `random` gives numbers from 0 to 1. */
export function surprise(known: StarKind[], random: () => number = Math.random): StarKind[] {
  const left = [...known], team: StarKind[] = []; while (left.length && team.length < FIVE) team.push(...left.splice(Math.min(left.length - 1, Math.floor(random() * left.length)), 1)); return team;
}
/** The five places while somebody chooses, and the one that is being filled now. The first one is played at the start. */
export type Places = { who: (StarKind | null)[]; at: number };
/** Nobody chosen yet: five empty places, filled one after the other. */
export const placesFor = (team: (StarKind | null)[]): Places => { const who: Places["who"] = Array.from({ length: FIVE }, (_, i) => team[i] ?? null); return { who, at: Math.max(0, who.indexOf(null)) }; };
/** A tap on a place: the next hero goes there. */
export const aimed = (p: Places, at: number): Places => (at === p.at ? p : { ...p, at });
/** A tap on a card: that hero goes to exactly the place that is lit. If he stood in another one, the two change places. Then the light goes on to the next empty place, or stays when all are full. */
export function placed(p: Places, hero: StarKind): Places {
  const from = p.who.indexOf(hero), who = p.who.map((k, i) => (i === p.at ? hero : i === from ? p.who[p.at] : k));
  const next = Array.from({ length: FIVE }, (_, i) => (p.at + 1 + i) % FIVE).find((i) => who[i] === null);
  return { who, at: next ?? p.at };
}
export const chosen = (p: Places): StarKind[] => p.who.filter((k) => k !== null);
export const isFull = (p: Places): boolean => !p.who.includes(null);
/** What the page of the team begins with: the places that somebody left half empty, or the team. Empty: nobody was ever chosen. */
export const begunTeam = (p: Progress): Places["who"] => (p.half?.some(Boolean) ? p.half.map((k) => (k && knownOf(p).includes(k) ? k : null)) : p.team ? teamOf(p) : []);
/** Keeps the places. Only five heroes are a team. */
export function withPlaces({ half: _done, ...p }: Progress, who: Places["who"]): Progress { const all = who.filter((k) => k !== null); return all.length === FIVE ? { ...p, team: all } : { ...p, half: who }; }
