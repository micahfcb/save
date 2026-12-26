/** The museum has rooms of ten pictures. Everything about them follows from the row of the levels and from the save, so nobody writes a list. Pure, so it can be tested without a page. */
import type { BossId, WorldId } from "../contract.ts";
import { LEVELS, WORLDS, type Level } from "../worlds/index.ts";
import { isNew, keyOf, openLevels, starsOf, type Progress } from "./progress.ts";

/** Pictures in a room, and rooms in the whole museum. */
export const TEN = 10, ROOMS = 10;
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
/** Where somebody comes in: at the first picture that can be played and is not won, else at the first one. */
export const doorOf = (room: Room): number => (room.medals.find((m) => m.state === "open") ?? room.medals[0]).at;
