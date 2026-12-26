/**
 * Numbers for every recipe, because nobody can listen in a test.
 *   node src/audio/lab/measure.ts [plop ...]    prints the table, of all or of these later levels, and the work of each pack
 *   node src/audio/lab/measure.ts --write ...   also renews render/levels.ts, and loud.ts in the folders of the later levels: run it after a change to any recipe
 */
import { writeFileSync } from "node:fs";
import { filter, peak, SR, type Buf } from "../render/dsp.ts";
import { heard, momentary } from "../render/loudness.ts";
import { take } from "../render/shop.ts";
import type { Recipe } from "../render/recipe.ts";
import type { BossId } from "../../contract.ts";
import { LEVEL_SOUNDS } from "../levels/all.ts";
import { packs } from "./everything.ts";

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
/** The later level that a pack belongs to. */
export const levelOf = (pack: string) => { const id = pack.split(".")[1]; return (Object.keys(LEVEL_SOUNDS) as BossId[]).find((b) => b === id || LEVEL_SOUNDS[b]!.world === id); };
export type Row = { pack: string; r: Recipe; takes: ReturnType<typeof measureTake>[]; lufs: number };
/** `only`: some later levels, by their boss. */
export function table(only: string[] = []): Row[] {
  return Object.entries(packs).filter(([pack]) => !only.length || only.includes(levelOf(pack) ?? "")).flatMap(([pack, list]) => (list as Recipe[]).map((r) => {
    const takes = Array.from({ length: r.takes ?? 1 }, (_, n) => measureTake(take(r, n)));
    return { pack, r, takes, lufs: takes.reduce((s, t) => s + t.lufs, 0) / takes.length };
  }));
}

if (process.argv[1]?.endsWith("lab/measure.ts")) {
  const only = process.argv.slice(2).filter((x) => !x.startsWith("--")), rows = table(only), n = (x: number, d = 0) => x.toFixed(d).padStart(6);
  console.log("sound                takes   s     full  target gain dB late attack centre loss  spread");
  for (const { r, takes, lufs } of rows) {
    const t = takes[0], g = r.lufs - lufs, spread = Math.max(...takes.map((x) => x.lufs)) - Math.min(...takes.map((x) => x.lufs));
    console.log(`${r.name.padEnd(20)} ${String(takes.length).padStart(3)} ${n(t.seconds, 2)} ${n(lufs, 1)} ${n(r.lufs, 1)} ${n(g, 1)} ${n(t.late)} ${n(t.attack)} ${n(t.centre)} ${n(t.loss, 1)} ${n(spread, 1)} ${g > 0 ? "OVER" : ""}`);
  }
  for (const pack of new Set(rows.map((x) => x.pack))) { const list = rows.filter((x) => x.pack === pack); console.log(`${pack.padEnd(20)} ${list.length} sounds, ${list.reduce((s, x) => s + x.r.seconds * x.takes.length, 0).toFixed(1)} s to make`); }
  if (process.argv.includes("--write")) {
    const write = (file: string, name: string, about: string, list: Row[]) => { if (list.length) writeFileSync(new URL(file, import.meta.url), `/** ${about} Written by lab/measure.ts, so that no tablet has to work it out. */\nexport const ${name}: Record<string, number[]> = {\n${list.map(({ r, takes }) => `  ${JSON.stringify(r.name)}: [${takes.map((t) => t.lufs.toFixed(2)).join(", ")}],`).join("\n")}\n};\n`); };
    write("../render/levels.ts", "LEVELS", "Loudness of each recipe at full level, in LUFS.", only.length ? [] : rows.filter((x) => !levelOf(x.pack)));
    for (const id of new Set(rows.map((x) => levelOf(x.pack)))) if (id) write(`../levels/${id}/loud.ts`, "loud", "Loudness of each recipe of this level at full level, in LUFS.", rows.filter((x) => levelOf(x.pack) === id));
    console.log("wrote the levels");
  }
}
