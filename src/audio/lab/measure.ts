/**
 * Numbers for every recipe, because nobody can listen in a test.
 *   node src/audio/lab/measure.ts           prints the table
 *   node src/audio/lab/measure.ts --write   also renews render/levels.ts: run it after a change to any recipe
 */
import { writeFileSync } from "node:fs";
import { filter, peak, SR, type Buf } from "../render/dsp.ts";
import { heard, momentary } from "../render/loudness.ts";
import { take } from "../render/shop.ts";
import type { Recipe } from "../render/recipe.ts";
import { PACKS } from "../sounds/packs.ts";

const power = (x: ArrayLike<number>) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; return s / x.length; };
const dB = (p: number) => 10 * Math.log10(p + 1e-12);
/** Energy per third of an octave, as the ear weighs it. */
export const BANDS = [125, 250, 400, 630, 1000, 1600, 2500, 4000, 6300];
export const spectrum = (x: Buf) => BANDS.map((f) => power(filter(x.slice() as Buf, "band", f, 2)));
export function measureTake(x: Buf) {
  const top = peak(x), ear = heard(x, SR) as Buf, small = filter(filter(x.slice() as Buf, "high", 350), "high", 350);
  let first = 0; while (first < x.length && Math.abs(x[first]) < 0.05 * top) first++;
  // Attack: from the first audible sample to 80% of the first strong peak.
  let attack = first; while (attack < x.length && Math.abs(x[attack]) < 0.6 * top) attack++;
  let clipped = 0, mean = 0; for (const v of x) { if (Math.abs(v) > 0.999) clipped++; mean += v; }
  const e = spectrum(ear), all = e.reduce((a, b) => a + b);
  return {
    seconds: x.length / SR, peak: top, lufs: momentary(x, SR), late: (first / SR) * 1000, attack: ((attack - first) / SR) * 1000, clipped, dc: Math.abs(mean / x.length),
    centre: Math.exp(BANDS.reduce((s, f, i) => s + (Math.log(f) * e[i]) / all, 0)),
    loss: dB(power(heard(x, SR))) - dB(power(heard(small, SR))), start: Math.abs(x[0]), end: Math.abs(x[x.length - 1]),
  };
}
export type Row = { pack: string; r: Recipe; takes: ReturnType<typeof measureTake>[]; lufs: number };
export function table(): Row[] {
  return Object.entries(PACKS).flatMap(([pack, list]) => (list as Recipe[]).map((r) => {
    const takes = Array.from({ length: r.takes ?? 1 }, (_, n) => measureTake(take(r, n)));
    return { pack, r, takes, lufs: takes.reduce((s, t) => s + t.lufs, 0) / takes.length };
  }));
}

if (process.argv[1]?.endsWith("lab/measure.ts")) {
  const rows = table(), n = (x: number, d = 0) => x.toFixed(d).padStart(6);
  console.log("sound                takes   s     full  target gain dB late attack centre loss  spread");
  for (const { r, takes, lufs } of rows) {
    const t = takes[0], g = r.lufs - lufs, spread = Math.max(...takes.map((x) => x.lufs)) - Math.min(...takes.map((x) => x.lufs));
    console.log(`${r.name.padEnd(20)} ${String(takes.length).padStart(3)} ${n(t.seconds, 2)} ${n(lufs, 1)} ${n(r.lufs, 1)} ${n(g, 1)} ${n(t.late)} ${n(t.attack)} ${n(t.centre)} ${n(t.loss, 1)} ${n(spread, 1)} ${g > 0 ? "OVER" : ""}`);
  }
  if (process.argv.includes("--write")) {
    writeFileSync(new URL("../render/levels.ts", import.meta.url), `/** Loudness of each recipe at full level, in LUFS. Written by lab/measure.ts, so that no tablet has to work it out. */\nexport const LEVELS: Record<string, number[]> = {\n${rows.map(({ r, takes }) => `  ${JSON.stringify(r.name)}: [${takes.map((t) => t.lufs.toFixed(2)).join(", ")}],`).join("\n")}\n};\n`);
    console.log("wrote render/levels.ts");
  }
}
