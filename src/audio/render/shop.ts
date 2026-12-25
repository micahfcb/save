import { buf, dice, peak, samples, SR, type Buf } from "./dsp.ts";
import { LEVELS } from "./levels.ts";
import { momentary } from "./loudness.ts";
import type { Made, Recipe } from "./recipe.ts";

const seedOf = (name: string) => { let h = 7; for (let i = 0; i < name.length; i++) h = (Math.imul(h, 31) + name.charCodeAt(i)) >>> 0; return h % 100003; };

/** One finished take: full level, no silent end, no click at either side. */
export function take(r: Recipe, n: number): Buf {
  let o = buf(r.seconds);
  o = r.make(o, dice(seedOf(r.name) + n * 31), n) ?? o;
  const top = peak(o) || 1, g = 0.95 / top;
  if (r.loop) { for (let i = 0; i < o.length; i++) o[i] *= g; return o; }
  let end = o.length; const floor = top * 0.0012;
  while (end > 400 && Math.abs(o[end - 1]) < floor) end--;
  const x: Buf = new Float32Array(end), out = Math.min(end, samples(Math.min(0.12, 0.25 * (end / SR))));
  for (let i = 0; i < end; i++) x[i] = o[i] * g;
  for (let i = 0; i < 4; i++) x[i] *= i / 4;
  for (let i = 0; i < out; i++) x[end - 1 - i] *= i / out;
  return x;
}
export function make(r: Recipe): Made {
  const takes = Array.from({ length: r.takes ?? 1 }, (_, n) => take(r, n));
  // levels.ts keeps the loudness of each take at full level: measuring is slow. A sound that is missing there is measured now.
  const gains = takes.map((x, n) => 10 ** ((r.lufs - (LEVELS[r.name]?.[n] ?? momentary(x, SR))) / 20));
  return { name: r.name, takes, gains, note: r.note, loop: r.loop };
}
