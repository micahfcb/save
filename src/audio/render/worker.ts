import { recipesOf, type PackId } from "../sounds/packs.ts";
import { make } from "./shop.ts";

/** Makes sounds away from the thread that draws. Each one leaves as soon as it is done. */
self.onmessage = async (e: MessageEvent<PackId>) => {
  const { list, loud } = await recipesOf(e.data).catch(() => ({ list: [], loud: {} })), start = performance.now();
  for (const r of list) { const made = make(r, loud); postMessage({ made, pack: e.data }, { transfer: made.takes.map((t) => t.buffer) }); }
  postMessage({ done: e.data, ms: performance.now() - start });
};
