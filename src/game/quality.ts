/** How rich the picture is. It starts with a guess about the device and steps down quietly when the frames are too slow. */
import type { Tier } from "../contract.ts";

export type Quality = { tier: Tier; /** The most picture pixels for one page pixel. */ sharp: number };
/** From rich to light. Resolution goes first, because nobody misses it. */
export const LADDER: Quality[] = [
  { tier: "high", sharp: 2 }, { tier: "high", sharp: 1.5 }, { tier: "mid", sharp: 1.5 }, { tier: "mid", sharp: 1.2 },
  { tier: "low", sharp: 1.33 }, { tier: "low", sharp: 1 }, { tier: "low", sharp: 0.8 },
];
/** Milliseconds for a frame. Above SLOW it steps down at the next calm moment, above BAD at once. */
const SLOW = 21, BAD = 34;

export type Device = { memory?: number; cores?: number; touch: boolean };
export function firstStep(d: Device): number {
  if ((d.memory ?? 8) <= 3 || (d.cores ?? 8) <= 4) return 4;
  return d.touch ? 2 : 0;
}
export const thisDevice = (): Device => ({
  memory: (navigator as { deviceMemory?: number }).deviceMemory, cores: navigator.hardwareConcurrency, touch: matchMedia("(pointer: coarse)").matches,
});

export type Pace = { /** The picture goes down one step now. */ down(ms: number): boolean; /** A calm moment: between two waves. */ calm(): boolean };
export function createPace(): Pace {
  let slow = 0, wants = false;
  return {
    down(ms) {
      slow = ms > SLOW ? slow + 1 : 0;
      if (slow >= 2) wants = true;
      if (ms <= BAD || slow < 2) return false;
      slow = 0; wants = false;
      return true;
    },
    calm() { const go = wants; wants = false; slow = 0; return go; },
  };
}
