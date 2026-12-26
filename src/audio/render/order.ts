import type { PackId } from "../sounds/packs.ts";
import type { Made } from "./recipe.ts";

type Answer = { made: Made; pack: PackId } | { done: PackId; ms: number };
export type Orders = { get(pack: PackId): Promise<number> };

/**
 * Orders packs of sounds. A worker makes them, so nothing on the screen stops.
 * Without a worker they are made here, one sound per step with a breath between.
 * The promise gives the milliseconds of work.
 */
export function orders(give: (made: Made, pack: PackId) => void): Orders {
  const waiting = new Map<PackId, (ms: number) => void>();
  let worker: Worker | null = null;
  const here = async (pack: PackId) => {
    const [{ recipesOf }, { make }] = await Promise.all([import("../sounds/packs.ts"), import("./shop.ts")]), { list, loud } = await recipesOf(pack).catch(() => ({ list: [], loud: {} }));
    let ms = 0;
    for (const r of list) { const t = performance.now(); give(make(r, loud), pack); ms += performance.now() - t; await new Promise((ok) => setTimeout(ok, 4)); }
    return ms;
  };
  try {
    worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }: MessageEvent<Answer>) => { if ("made" in data) give(data.made, data.pack); else { waiting.get(data.done)?.(data.ms); waiting.delete(data.done); } };
    worker.onerror = () => { worker = null; for (const [pack, ok] of waiting) void here(pack).then(ok); waiting.clear(); };
  } catch { worker = null; }
  return { get: (pack) => (worker ? new Promise((ok) => { waiting.set(pack, ok); worker!.postMessage(pack); }) : here(pack)) };
}
