/** The museum has rooms of ten pictures. Everything about them follows from the row of the levels and from the save, so nobody writes a list. Pure, so it can be tested without a page. */
import type { BossId, WorldId } from "../contract.ts";
import { LEVELS, WORLDS, type Level } from "../worlds/index.ts";
import { TEN } from "../worlds/slots.ts";
import { isNew, keyOf, openLevels, starsOf, type Progress } from "./progress.ts";

/** Rooms in the whole museum. */
export const ROOMS = 10;
export { TEN };
/** `none`: no picture hangs there yet. */
export type Medal = { /** Position in LEVELS. */ at: number; state: "done" | "open" | "shut" | "none"; world?: WorldId; boss?: BossId; stars: number; isNew: boolean };
export type Room = { /** From 0 on. */ n: number; medals: Medal[]; /** So many of the ten are won. */ won: number; isNew: boolean };

export const roomsIn = (levels: number): number => Math.max(1, Math.min(ROOMS, Math.ceil(levels / TEN)));
/** The room of a place in the hall. What hangs behind the last picture belongs to the last room. */
export const roomOf = (at: number, levels: number = LEVELS.length): number => Math.min(roomsIn(levels) - 1, Math.floor(at / TEN));

/** Every room that has a picture, each with ten places. */
export function roomsOf(p: Progress, levels: Level[] = LEVELS): Room[] {
  const open = openLevels(p, levels);
  return Array.from({ length: roomsIn(levels.length) }, (_, n) => {
    const medals = Array.from({ length: TEN }, (_, k): Medal => {
      const at = n * TEN + k, level = levels[at]; if (!level) return { at, state: "none", stars: 0, isNew: false };
      return { at, state: keyOf(level) in p.levels ? "done" : open[at] ? "open" : "shut", world: level.world, boss: WORLDS[level.world]?.boss, stars: starsOf(p, level), isNew: isNew(p, level) };
    });
    return { n, medals, won: medals.filter((m) => m.state === "done").length, isNew: medals.some((m) => m.isNew) };
  });
}
/** The rooms whose ten pictures are won, in any order, and that had no party yet. */
export const partiesDue = (p: Progress, levels: Level[] = LEVELS): number[] =>
  Array.from({ length: Math.min(ROOMS, Math.floor(levels.length / TEN)) }, (_, n) => n).filter((n) => !p.parties?.includes(n) && levels.slice(n * TEN, (n + 1) * TEN).every((l) => keyOf(l) in p.levels));
export const partied = (p: Progress, room: number): Progress => ({ ...p, parties: [...new Set([...(p.parties ?? []), room])].sort((a, b) => a - b) });
/** The last party can be in any room. Never show the full team before every level is won. */
export function lastParty(p: Progress, room: number, levels: Level[] = LEVELS): boolean {
  return levels.length === ROOMS * TEN && !p.parties?.includes(room)
    && Array.from({ length: ROOMS }, (_, i) => i).every((i) => i === room || p.parties?.includes(i))
    && levels.every((l) => keyOf(l) in p.levels);
}
/** Where somebody comes in: at the first picture that can be played and is not won, else at the first one. */
export const doorOf = (room: Room): number => (room.medals.find((m) => m.state === "open") ?? room.medals[0]).at;
