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

/** So many cards stand on one page of the team, and so many when they are cut into several. */
const ONE_PAGE = 12, CARDS = 10;
/** The cards of the team page, in pages of about the same length. The newest hero is on the last one. */
export function pagesOf(known: StarKind[]): StarKind[][] {
  const n = known.length <= ONE_PAGE ? 1 : Math.ceil(known.length / CARDS), pages: StarKind[][] = [];
  for (let i = 0, from = 0; i < n; i++) { const many = Math.ceil((known.length - from) / (n - i)); pages.push(known.slice(from, from + many)); from += many; }
  return pages;
}
/** The five places while somebody chooses, and the one that is being filled now. The first one is played at the start. */
export type Places = { who: (StarKind | null)[]; at: number };
/** Nobody chosen yet: five empty places, filled one after the other. */
export const placesFor = (team: StarKind[]): Places => { const who: Places["who"] = Array.from({ length: FIVE }, (_, i) => team[i] ?? null); return { who, at: Math.max(0, who.indexOf(null)) }; };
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
