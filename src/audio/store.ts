import { SR } from "./render/rate.ts";
import type { Made } from "./render/recipe.ts";

export type Sound = { takes: AudioBuffer[]; gains: number[]; note?: number; loop?: boolean };

/** All finished sounds, by name. It works before the first tap, because a buffer needs no running output. */
export class Store {
  private readonly sounds = new Map<string, Sound>();
  private readonly notes = new Map<string, number[]>();

  add({ name, takes, ...rest }: Made) {
    this.sounds.set(name, { ...rest, takes: takes.map((x) => { const b = new AudioBuffer({ length: x.length, numberOfChannels: 1, sampleRate: SR }); b.copyToChannel(x, 0); return b; }) });
    this.notes.clear();
  }
  drop(name: string) { this.sounds.delete(name); this.notes.clear(); }
  get(name: string) { return this.sounds.get(name); }
  /** The recorded notes of an instrument. */
  zones(inst: string): number[] {
    let z = this.notes.get(inst);
    if (!z) { z = [...this.sounds].filter(([k]) => k.startsWith(`${inst}.`)).map(([, s]) => s.note!).filter((n) => n !== undefined); this.notes.set(inst, z); }
    return z;
  }
  get seconds() { let s = 0; for (const x of this.sounds.values()) for (const b of x.takes) s += b.duration; return s; }
}
