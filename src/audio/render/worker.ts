import { PACKS, type PackId } from "../sounds/packs.ts";
import { make } from "./shop.ts";

/** Makes sounds away from the thread that draws. Each one leaves as soon as it is done. */
self.onmessage = (e: MessageEvent<PackId>) => {
  const start = performance.now();
  for (const r of PACKS[e.data]) { const made = make(r); postMessage({ made, pack: e.data }, { transfer: made.takes.map((t) => t.buffer) }); }
  postMessage({ done: e.data, ms: performance.now() - start });
};
