/** What is kept between visits: stars, pals, switches, and how it went lately. Pure, so it can be tested without a page. */
import type { BossId, GameState, LevelSetup, StarKind, Volumes, WorldId } from "../contract.ts";
import { createStore } from "../store.js";
import { COMING, LEVELS, WORLDS, type Level } from "../worlds/index.ts";
import { BOSS_SIGNS } from "../ui/bosses/index.ts";
import { joinedOf, namesOf, teamOf, withNew } from "./heroes.ts";

/** Finished, six or more trick throws, no hero turned. */
export type Goals = [boolean, boolean, boolean];
export const TRICKS = 6, FIRST_PALS = 3, MOST_PALS = 41;

/** What was done in a level so far, also before a loss: a new try does not wipe out that a hero was turned. */
export type Tally = { tricks: number; turned: number };
export type Begun = Tally & { key: string; wave: number; bossStage?: number };
export type Progress = {
  /** Best goals per finished level. */
  levels: Record<string, Goals>;
  pals: number;
  /** Losses in a row, per level. */
  losses: Record<string, number>;
  /** Wins in a row (positive) or losses in a row (negative), over all levels. */
  streak: number;
  volumes: Volumes;
  /** A level that was begun: whoever comes back, or lost, goes on at this wave or at this stage of the boss. */
  begun?: Begun;
  /** The step of the picture that this device can hold (quality.ts). */
  quality?: number;
  /** Has used the grab button. Before that, the hand shows it once. */
  grab?: true;
  /** Was hit once and has seen what the broken ring means. */
  danger?: true;
  /** Has tapped a portrait to play that hero. */
  pick?: true;
  /** Has used the power of a boss who became a hero. */
  power?: true;
  /** Has seen the ending. It comes only once, also when its photo could not be kept. */
  ended?: true | number;
  /** So many levels hung in the hall when it was last seen. Then new ones are announced. */
  hall?: number;
  /** The heroes who were chosen for the team, the played one first. Not there: nobody has chosen yet. */
  team?: StarKind[];
  /** Bosses who have joined, and whose welcome was shown. */
  met?: BossId[];
};
export const fresh = (): Progress => ({ levels: {}, pals: FIRST_PALS, losses: {}, streak: 0, volumes: { music: true, effects: true, voice: true } });

export const keyOf = (l: Level): string => `${l.world}-${l.round}`;
const things = (x: unknown): Record<string, unknown> => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const count = (x: unknown, least: number, most: number, other: number): number => (Number.isFinite(x) ? Math.min(most, Math.max(least, Math.round(x as number))) : other);

/** So many levels there were before the game grew. */
const NINE = 9;
/** Every value is put right by itself: a save with one broken value loses only that one. */
export function repaired(raw: unknown): Progress {
  const s = things(raw), base = fresh(), v = things(s.volumes), levels: Progress["levels"] = {}, losses: Progress["losses"] = {};
  // A world once came back in two more rounds. Their stars count for its one level now.
  for (const [k, x] of Object.entries(things(s.levels))) {
    if (!Array.isArray(x)) continue;
    const key = k.replace(/-[23]$/, "-1"), had = levels[key];
    levels[key] = [true, x[1] === true || !!had?.[1], x[2] === true || !!had?.[2]];
  }
  for (const [k, x] of Object.entries(things(s.losses))) losses[k] = count(x, 0, 99, 0);
  const on = (k: keyof Volumes) => (typeof v[k] === "boolean" ? (v[k] as boolean) : base.volumes[k]);
  return {
    levels, losses, pals: count(s.pals, FIRST_PALS, MOST_PALS, FIRST_PALS), streak: count(s.streak, -99, 99, 0),
    volumes: { music: on("music"), effects: on("effects"), voice: on("voice") },
    ...begunOf(things(s.begun)),
    ...(Number.isInteger(s.quality) && (s.quality as number) >= 0 && (s.quality as number) < 20 && { quality: s.quality as number }), ...(s.grab === true && { grab: true as const }), ...(s.danger === true && { danger: true as const }), ...(s.pick === true && { pick: true as const }), ...(s.power === true && { power: true as const }), ...(s.ended === true ? { ended: true as const } : Number.isInteger(s.ended) && (s.ended as number) >= NINE && (s.ended as number) < 99 ? { ended: s.ended as number } : {}), ...(Number.isInteger(s.hall) && (s.hall as number) > 0 && (s.hall as number) < 99 && { hall: s.hall as number }),
    ...heroesOf(s),
  };
}
function begunOf(b: Record<string, unknown>): Pick<Progress, "begun"> {
  if (typeof b.key !== "string") return {};
  return { begun: { key: b.key, wave: count(b.wave, 1, 99, 1), tricks: count(b.tricks, 0, 999, 0), turned: count(b.turned, 0, 999, 0), ...(Number.isFinite(b.bossStage) && { bossStage: count(b.bossStage, 1, BOSS_SIGNS[WORLDS[b.key.split("-")[0] as WorldId]?.boss as BossId]?.marks?.of ?? 3, 1) }) } };
}
function heroesOf(s: Record<string, unknown>): Pick<Progress, "team" | "met"> {
  const team = namesOf(s.team).slice(0, 5), met = namesOf(s.met).filter((k): k is BossId => k !== "lamine" && k !== "sprinkle");
  return { ...(team.length > 1 && { team }), ...(met.length && { met }) };
}
const store = createStore(fresh(), { validate: repaired });
export const loadProgress = (): Progress => store.load() as Progress;
export const saveProgress = (p: Progress): boolean => store.save(p);
/** Everything goes, but the switches for sound stay as they are. */
export const erased = (p: Progress): Progress => ({ ...fresh(), volumes: p.volumes, ...(p.quality !== undefined && { quality: p.quality }) });

/** Quiet help from recent results: gentler after two losses in a row, harder after three wins in a row. */
export const helpFor = (p: Progress): number => (p.streak <= -2 ? -1 : p.streak >= 3 ? 1 : 0);

/** The first level that is not finished, or the last one. */
export const nextLevel = (p: Progress, levels: Level[] = LEVELS): number => {
  const i = levels.findIndex((l) => !p.levels[keyOf(l)]);
  return i < 0 ? levels.length - 1 : i;
};
/** Open are the first level that is not finished, and every level that was ever played. A new level may come before a finished one, and nothing that was open is locked again. */
export const isOpen = (p: Progress, index: number, levels: Level[] = LEVELS): boolean => {
  const level = levels[index], key = level && keyOf(level);
  return !!level && (index === nextLevel(p, levels) || key in p.levels || key in p.losses || p.begun?.key === key);
};
/** Where the way goes on after level `index`: the first one that is not finished. When all are, the one beside it. null: this was the last. */
export const levelAfter = (p: Progress, index: number, levels: Level[] = LEVELS): number | null => {
  const next = nextLevel(p, levels), done = keyOf(levels[next]) in p.levels;
  return !done && next !== index ? next : index + 1 < levels.length ? index + 1 : null;
};
export const starsOf = (p: Progress, l: Level): number => (p.levels[keyOf(l)] ?? []).filter(Boolean).length;
/** The ending was seen when there were so many levels. The first saves only know that it was seen: that was with nine. */
const endedWith = (p: Progress): number => (p.ended === true ? NINE : p.ended ?? 0);
/** Levels have come since this player was here last, and one of them is the next to play. */
export const hasNew = (p: Progress, levels: Level[] = LEVELS): boolean => { const next = nextLevel(p, levels); return Object.keys(p.levels).length > 0 && levels.length > (p.hall ?? NINE) && next >= (p.hall ?? NINE) && !(keyOf(levels[next]) in p.levels); };
/** Every artwork is won, and none is still under a cloth: now the ending comes, once. Whoever has seen it with fewer pictures sees the one with all of them too. */
export const isFinale = (p: Progress, levels: Level[] = LEVELS, covered: number = COMING.length): boolean => endedWith(p) < levels.length && !covered && levels.every((l) => keyOf(l) in p.levels);
/** Artworks on the walls: the levels, and the ones under a cloth. */
export const places = (): number => LEVELS.length + COMING.length;

export function setupFor(p: Progress, index: number, seed: number, harder = false): LevelSetup {
  const level = LEVELS[index], key = keyOf(level), b = p.begun?.key === key ? p.begun : null;
  return {
    world: level.world, round: level.round, seed, pals: p.pals, losses: p.losses[key] ?? 0, help: harder ? 1 : helpFor(p),
    // With the two children alone everything is as before.
    ...(joinedOf(p).length && { team: teamOf(p), joined: joinedOf(p) }),
    ...(b && { from: { wave: b.wave, ...(b.bossStage && { bossStage: b.bossStage }) } }), ...(!Object.keys(p.levels).length && index === 0 && { first: true }),
  };
}
export const tallyOf = (p: Progress, index: number): Tally => (p.begun?.key === keyOf(LEVELS[index]) ? { tricks: p.begun.tricks, turned: p.begun.turned } : { tricks: 0, turned: 0 });
export const added = (a: Tally, s: GameState["score"]): Tally => ({ tricks: a.tricks + s.tricks, turned: a.turned + s.turned });
export const goalsFor = (t: Tally): Goals => [true, t.tricks >= TRICKS, t.turned === 0];
/** A new wave, or a new stage of the boss, is the place where the next try begins. */
export const reached = (p: Progress, index: number, s: Pick<GameState, "wave" | "waves" | "boss">, t: Tally): Progress =>
  // A level that is in `losses` was played, so it stays open.
  ({ ...p, losses: { [keyOf(LEVELS[index])]: 0, ...p.losses }, begun: { ...t, key: keyOf(LEVELS[index]), wave: s.boss ? s.waves + 1 : Math.max(1, s.wave), ...(s.boss && { bossStage: Math.max(1, s.boss.stage) }) } });

export function afterWin({ begun: _done, ...p }: Progress, index: number, goals: Goals, pals: number): Progress {
  const key = keyOf(LEVELS[index]), best = p.levels[key] ?? [false, false, false];
  const won: Progress = {
    ...p, levels: { ...p.levels, [key]: [true, goals[1] || best[1], goals[2] || best[2]] }, losses: { ...p.losses, [key]: 0 },
    streak: Math.max(1, p.streak + 1), pals: Math.min(MOST_PALS, Math.max(p.pals, pals)),
  };
  return key in p.levels ? won : withNew(won, WORLDS[LEVELS[index].world]!.boss);
}
export function afterLoss(p: Progress, index: number): Progress {
  const key = keyOf(LEVELS[index]);
  return { ...p, losses: { ...p.losses, [key]: (p.losses[key] ?? 0) + 1 }, streak: Math.min(-1, p.streak - 1) };
}
