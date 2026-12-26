import type { Boss, GameEvent, GameState, V3, Warning } from "../contract.ts";
import type { Band, Score } from "./music/score.ts";
import type { PackId } from "./sounds/packs.ts";
import type { Play } from "./voices.ts";

/** What a file of a world or a boss may use. Places become loudness and side by themselves. */
export type Desk = {
  /** Plays a sound, a little different each time. `from` is where it happens, `delay` in seconds. */
  say(name: string, group: Play["group"], more?: Partial<Play> & { from?: V3; delay?: number }): void;
  /** An endless sound at a place, 0 to 1. Call it in every frame. In the group "danger" no warning makes it smaller. `inStep`: it begins at its beginning, for a movement that one sees. */
  bed(name: string, level: number, from?: V3, rate?: number, group?: "world" | "danger", inStep?: boolean): void;
  /** Notes of the chord that sounds now, near these MIDI heights, `gap` seconds apart. */
  notes(inst: string, near: number[], gap: number, more?: { gain?: number; delay?: number; length?: number; group?: Play["group"] }): void;
  /** False when the same `what` was asked for less than `gap` seconds ago. */
  seldom(what: string, gap: number): boolean;
  /** Which visit to this place it is, 1 to 3. */
  readonly round: number;
  /** Lowers the music and the world for a big moment. */
  hush(db: number, seconds: number): void;
  /** For a danger that is only a bed: what the player does, wins and says steps back too. Call it in every frame, so it ends with the bed. */
  aside(db: number): void;
};
export type WorldSound = {
  pack: PackId;
  /** Who plays bell, brass and so on here, in the successes and in the pieces that belong to every world. */
  band: Band;
  /** The music of the waves. Mood.wave is 0 in the intro. */
  music: Score;
  /** The air of the place, in every frame. */
  air(d: Desk, s: GameState): void;
  /** Sounds of its own props. True when it took the event. */
  tell?(d: Desk, e: GameEvent, s: GameState): boolean;
  /** From now on a press would use one of its props (state.prop). */
  ready?(d: Desk): void;
};
export type BossSound = {
  pack: PackId;
  /** Mood.stage is -1 while he shows himself. */
  music: Score;
  /**
   * The rules announce a danger. The boss answers first: the name of the cue when it is his, or null when somebody else made it.
   * He knows by his act and by the id of the warning that he keeps, not by the place. Each attack has its own shape and rhythm.
   */
  warn(b: Boss, w: Warning): string | null;
  /** He begins another act, or the rules tell of something in an event "boss" (`what`). Each name comes once per change. "chat" now and then: he may say something. */
  act(d: Desk, act: string, b: Boss, from: V3): void;
  /** Seconds from the start of each of his warnings to the moment that it hurts, as in sounds/cues.ts. */
  cues?: Record<string, number>;
  /** Endless sounds, in every frame. */
  air?(d: Desk, b: Boss): void;
  /** Things that begin in the middle of an act and have no event. When one of them becomes true, `act` gets its name, once in 2.5 s at most: some flicker while somebody walks along an edge. */
  turns?: Record<string, (b: Boss) => boolean>;
  /** He becomes solid (a kick counts) or not. */
  solid?(d: Desk, on: boolean, b: Boss): void;
  /** Hurt by a kick, thrown, or shut in. `id` is -1 for the boss and -2, -3 ... for his parts. */
  voice(d: Desk, why: "hurt" | "fly" | "jailed", id: number, b: Boss, from: V3): void;
  /** He can be beaten now, so the music brightens. */
  open(b: Boss): boolean;
  /** This throw into the jail was the last one. */
  over(b: Boss): boolean;
};
