/** What is kept between visits: stars, pals, switches, and how it went lately. Pure, so it can be tested without a page. */
import type { BossId, GameState, LevelSetup, StarKind, Volumes, WorldId } from "../contract.ts";
import { createStore } from "../store.js";
import { LEVELS, WORLDS, type Level } from "../worlds/index.ts";
import { BOSS_SIGNS } from "../ui/bosses/index.ts";
import { joinedOf, namesOf, teamOf, usedOf, withNew } from "./heroes.ts";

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
  /** Has seen the party of the first nine, or of all levels that were there: so it was until there were rooms. It is only kept. */
  ended?: true | number;
  /** The rooms that had their party, from 0 on. It comes only once, also when its photo could not be kept. */
  parties?: number[];
  /** From saves of before: so many levels hung in the hall. `seen` knows it better now. */
  hall?: number;
  /** The pictures that hung here at the last visit, by their worlds. Whatever is not among them is a surprise. */
  seen?: string[];
  /** Those that came as a surprise. They keep the sign NEW until they are played. */
  news?: string[];
  /** The heroes who were chosen for the team, the played one first. Not there: nobody has chosen yet. */
  team?: StarKind[];
  /** Places of the team that were filled when somebody left the page before all five were. */
  half?: (StarKind | null)[];
  /** Bosses who have joined, and whose welcome was shown: the last one joined last. */
  met?: BossId[];
  /** All heroes who have flown with the team, the last ones first. Whoever is not among them is new on the page of the team. */
  used?: StarKind[];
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
    ...(Number.isInteger(s.quality) && (s.quality as number) >= 0 && (s.quality as number) < 20 && { quality: s.quality as number }), ...(s.grab === true && { grab: true as const }), ...(s.danger === true && { danger: true as const }), ...(s.pick === true && { pick: true as const }), ...(s.power === true && { power: true as const }), ...(s.ended === true ? { ended: true as const } : Number.isInteger(s.ended) && (s.ended as number) >= NINE && (s.ended as number) < 999 ? { ended: s.ended as number } : {}), ...(Number.isInteger(s.hall) && (s.hall as number) > 0 && (s.hall as number) < 999 && { hall: s.hall as number }),
    ...(Array.isArray(s.parties) && s.parties.some((n) => Number.isInteger(n)) && { parties: [...new Set((s.parties as unknown[]).filter((n): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) < 99))].sort((a, b) => a - b) }), ...worldsOf("seen", s.seen), ...worldsOf("news", s.news), ...heroesOf(s),
  };
}
function begunOf(b: Record<string, unknown>): Pick<Progress, "begun"> {
  if (typeof b.key !== "string") return {};
  return { begun: { key: b.key, wave: count(b.wave, 1, 99, 1), tricks: count(b.tricks, 0, 999, 0), turned: count(b.turned, 0, 999, 0), ...(Number.isFinite(b.bossStage) && { bossStage: count(b.bossStage, 1, BOSS_SIGNS[WORLDS[b.key.split("-")[0] as WorldId]?.boss as BossId]?.marks?.of ?? 3, 1) }) } };
}
/** Also names that this build does not know: a picture that is away for a day is no surprise afterwards. */
const worldsOf = (key: "seen" | "news", x: unknown): Partial<Progress> => (Array.isArray(x) ? { [key]: [...new Set(x.filter((w): w is string => typeof w === "string" && /^[a-z]{1,24}$/.test(w)))].slice(0, 400) } : {});
function heroesOf(s: Record<string, unknown>): Pick<Progress, "team" | "half" | "met" | "used"> {
  const half = Array.isArray(s.half) ? Array.from({ length: 5 }, (_, i) => namesOf([(s.half as unknown[])[i]])[0] ?? null).map((k, i, all) => (all.indexOf(k) === i ? k : null)) : [];
  const team = namesOf(s.team).slice(0, 5), met = namesOf(s.met).filter((k): k is BossId => k !== "lamine" && k !== "sprinkle");
  return { ...(team.length > 1 && { team }), ...(half.some(Boolean) && { half }), ...(met.length && { met }), ...(Array.isArray(s.used) && { used: namesOf(s.used) }) };
}
const store = createStore(fresh(), { validate: repaired });
export const loadProgress = (): Progress => store.load() as Progress;
export const progressQuotaExceeded = store.quotaExceeded;
export function saveProgress(p: Progress): boolean {
  if (store.save(p)) return true;
  if (!progressQuotaExceeded()) return false;
  // Try a smaller write before giving up a photo. Every v1 reader already
  // treats absent trailing goals as false. Keep the world keys and order.
  const levels = Object.fromEntries(Object.entries(p.levels).map(([key, goals]) =>
    [key, goals[2] ? goals : goals[1] ? [true, true] : [true]]
  ));
  return store.save({ ...p, levels });
}
/** Everything goes, but the switches for sound stay as they are. */
export const erased = (p: Progress): Progress => ({ ...fresh(), volumes: p.volumes, ...(p.quality !== undefined && { quality: p.quality }) });
/** Once at the start. A save from before learns which heroes have flown, so that not all of them are called new, and somebody without a surprise knows all that hangs here now. */
export function settled(p: Progress): Progress {
  const q = p.used || !joinedOf(p).length ? p : { ...p, used: usedOf(p) }; return q.seen || arrivals(q).length ? q : welcomed(q);
}

/** Quiet help from recent results: gentler after two losses in a row, harder after three wins in a row. */
export const helpFor = (p: Progress): number => (p.streak <= -2 ? -1 : p.streak >= 3 ? 1 : 0);

/** The first level that is not finished, or the last one. */
export const nextLevel = (p: Progress, levels: Level[] = LEVELS): number => {
  const i = levels.findIndex((l) => !p.levels[keyOf(l)]);
  return i < 0 ? levels.length - 1 : i;
};
/** So many pictures are open that are neither won nor lost yet. So whoever is stuck at one of them plays another. */
const FREE = 3;
/** Played for real: to look into a level and leave it again does not count, or somebody could open all of them. */
const tried = (p: Progress, key: string): boolean => key in p.levels || (p.losses[key] ?? 0) > 0;
/** Open are the first three that were not tried, and every level that was ever begun. Nothing that was open is locked again, also when a new level comes in between. */
export function openLevels(p: Progress, levels: Level[] = LEVELS): boolean[] {
  let free = FREE;
  return levels.map((l) => { const key = keyOf(l); if (tried(p, key)) return true; return free-- > 0 || key in p.losses || p.begun?.key === key; });
}
export const isOpen = (p: Progress, index: number, levels: Level[] = LEVELS): boolean => !!openLevels(p, levels)[index];
/** Where the way goes on after level `index`: the next one that is open and not finished, or the first one of all that is not. When all are finished, the one beside it. null: this was the last. */
export const levelAfter = (p: Progress, index: number, levels: Level[] = LEVELS): number | null => {
  const open = openLevels(p, levels), todo = levels.flatMap((l, i) => (i !== index && open[i] && !(keyOf(l) in p.levels) ? [i] : []));
  return todo.find((i) => i > index) ?? todo[0] ?? (index + 1 < levels.length ? index + 1 : null);
};
export const starsOf = (p: Progress, l: Level): number => (p.levels[keyOf(l)] ?? []).filter(Boolean).length;
const touched = (p: Progress, key: string): boolean => key in p.levels || key in p.losses || p.begun?.key === key;
/** Pictures that have come since the last visit. A save from before does not know what it has seen: there it is all that comes after the last one that was won. */
export function arrivals(p: Progress, levels: Level[] = LEVELS): Level[] {
  if (p.seen) { const seen = new Set(p.seen); return levels.filter((l) => !seen.has(l.world) && !(keyOf(l) in p.levels)); }
  const last = levels.reduce((n, l, i) => (keyOf(l) in p.levels ? i : n), -1); return last < 0 ? [] : levels.slice(last + 1);
}
/** They have been shown. Each keeps the sign NEW until it is played. */
export function welcomed(p: Progress, levels: Level[] = LEVELS): Progress {
  const come = arrivals(p, levels).map((l) => l.world as string), news = [...(p.news ?? []), ...come].filter((w, i, all) => all.indexOf(w) === i && !touched(p, `${w}-1`));
  return { ...p, seen: [...new Set([...(p.seen ?? []), ...levels.map((l) => l.world)])], news };
}
export const isNew = (p: Progress, l: Level): boolean => !!p.news?.includes(l.world) && !touched(p, keyOf(l));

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
