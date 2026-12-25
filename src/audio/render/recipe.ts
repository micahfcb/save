import type { Buf, Rng } from "./dsp.ts";

export type Recipe = {
  name: string;
  seconds: number;
  /** How loud it stands in the mix: its loudest 0.4 s, in LUFS. */
  lufs: number;
  /** Near-identical versions that play in turn. */
  takes?: number;
  /** MIDI note, for sounds that follow the music. */
  note?: number;
  loop?: boolean;
  /** Fills the empty array, or gives back another one. */
  make: (o: Buf, r: Rng, take: number) => Buf | void;
};
/** What the shop delivers: ready to play at gain 1. */
export type Made = { name: string; takes: Buf[]; /** For each take, so that all are equally loud. */ gains: number[]; note?: number; loop?: boolean };
