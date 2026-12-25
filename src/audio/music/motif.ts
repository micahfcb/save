import { tune, type Note } from "./score.ts";

/**
 * The tune of the game tells the catch: a push, a grab below, a quick turn on the spot (the spin), a leap (let go!) and the landing.
 * Every world plays it on its own instruments.
 */
export const HERO = tune("C5 .75 G4 .25 C5 .25 D5 .25 E5 .25 D5 .25 A5 1.5! G5 .5 E5 .75 C5 .25 E5 .25 F5 .25 G5 .25 F5 .25 C6 1.5! B5 .5 A5 .75 F5 .25 A5 .5 C6 .5 B5 .75 G5 .25 D5 .5 G5 .5 E5 .5 D5 .5 C5 1.5! G4 .5 C5 1");
export const HERO_CHORDS = ["C", "C F", "F G", "C"];
/** The same tale in long notes, for the museum and the results. */
export const HERO_SLOW = tune("C5 1.5 G4 .5 C5 .5 D5 .5 E5 .5 D5 .5 A5 3 G5 1 E5 1 G5 1 C6 2 B5 1 G5 1 D5 1 - 1");
export const HERO_SLOW_CHORDS = ["C", "F C", "C F", "G"];
/** The same notes, a few beats later: an echo by another player. */
export const later = (notes: Note[], beats: number, from: number, to: number, shift = 0): Note[] => notes.filter((n) => n.beat >= from && n.beat < to).map((n) => ({ ...n, beat: n.beat + beats, midi: n.midi + shift, vel: n.vel * 0.7 }));
