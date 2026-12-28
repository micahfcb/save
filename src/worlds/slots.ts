/**
 * The places along the wall of the museum, from left to right: ten pictures of a room, then the place for the photo of its party, and so on.
 * Place 0 is before the first picture. There hangs the photo that somebody took when the game had nine levels. So place 0, 11, 22 ... are for photos, and a picture never moves.
 */
import { COMING, LEVELS } from "./index.ts";

/** Pictures in a room. */
export const TEN = 10;
const ROW = TEN + 1;
export const slotOf = (level: number): number => 1 + level + Math.floor(level / TEN);
/** Photo 0 is the one of the first nine, photo n that of the n-th room (from 1 on). */
export const photoSlot = (photo: number): number => photo * ROW;
/** Which photo belongs to this place, or -1: a picture hangs there. */
export const photoAt = (slot: number): number => (slot % ROW ? -1 : slot / ROW);
/** The level at this place, at a photo the one before it. */
export const levelNear = (slot: number): number => Math.max(0, slot - 1 - Math.floor(slot / ROW));
export const levelAt = (slot: number): number => (slot % ROW ? levelNear(slot) : -1);
/** The last place that is there. A room has its place for a photo as soon as it has its ten pictures. */
export const lastSlot = (levels = LEVELS.length, covered = COMING.length): number => slotOf(levels + covered - 1) + (!covered && levels % TEN === 0 ? 1 : 0);
/** Where somebody can stop. `photos`: those that are there. */
export const stops = (photos: readonly unknown[], last = lastSlot()): number[] => Array.from({ length: last + 1 }, (_, s) => s).filter((s) => photoAt(s) < 0 || !!photos[photoAt(s)]);
