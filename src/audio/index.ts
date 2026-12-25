/**
 * Sound and music of the game. See README.md for the parts, and for adding a world or a boss.
 * All sounds are made by code, in a worker, from the moment that createAudio runs. Nothing sounds before unlock().
 */
import type { Audio, BossId, Volumes, WorldId } from "../contract.ts";
import { WORLDS as PLACES } from "../worlds/index.ts";
import { Director } from "./director.ts";
import { BOSSES, WORLDS } from "./places.ts";
import { orders } from "./render/order.ts";
import type { PackId } from "./sounds/packs.ts";
import { Store } from "./store.ts";

export function createAudio(): Audio & { readonly director: Director | null; /** Milliseconds of work for each pack, for the tests. */ readonly work: Partial<Record<PackId, number>> } {
  const store = new Store(), names = new Map<PackId, string[]>(), work: Partial<Record<PackId, number>> = {}, asked = new Set<PackId>(["museum", "game"]);
  let ctx: AudioContext | null = null, director: Director | null = null, volumes: Volumes = { music: true, effects: true, voice: true };
  let where: Parameters<Audio["place"]>[0] = "title", held = false, lastFrame = 0, turn = 0, spoken = 0;

  const shop = orders((made, pack) => {
    if (!asked.has(pack)) return; // the player went elsewhere in the meantime
    store.add(made); names.set(pack, [...(names.get(pack) ?? []), made.name]);
  });
  const order = (pack: PackId) => { asked.add(pack); void shop.get(pack).then((ms) => { work[pack] = ms; }); };
  order("museum"); order("game");

  /** Only the sounds of this world and its boss stay in memory. */
  const settle = (id: WorldId) => {
    const world = WORLDS[id] ?? null, boss = BOSSES[PLACES[id]?.boss as BossId] ?? null;
    if (director) { director.world = world; director.boss = boss; }
    const want = [world?.pack, boss?.pack].filter((p) => p !== undefined);
    for (const p of [...asked]) if (p !== "museum" && p !== "game" && !want.includes(p)) { asked.delete(p); for (const n of names.get(p) ?? []) store.drop(n); names.delete(p); }
    for (const p of want) if (!asked.has(p)) order(p);
  };
  const isWorld = (w: typeof where): w is WorldId => w !== null && w !== "title" && w !== "gallery";

  /** After a call or another app the output may sleep. It wakes with the page, or with the next touch. */
  const wake = () => { if (ctx && ctx.state !== "running" && !document.hidden) void ctx.resume().catch(() => {}); };
  const beat = () => {
    if (ctx?.state !== "running" || !director) return;
    // Spoken hints come from the browser, outside of the mixer. The music steps back for them here.
    if (++turn % 4 === 0) { spoken = "speechSynthesis" in window && speechSynthesis.speaking ? spoken + 1 : 0; if (spoken && spoken < 80) { director.mixer.duck("music", 6, 0.3); director.mixer.duck("world", 3, 0.3); } } // some browsers forget to say that a line is over
    // While a level loads the page may stand still for a moment, so the music plans farther ahead then.
    director.tick(performance.now() - lastFrame > 400 ? 0.4 : 0.16);
  };

  return {
    get director() { return director; },
    work,
    unlock() {
      if (ctx) { wake(); return; }
      // The silent switch of an iPhone mutes web sound, unless the page says that it plays media.
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (session) session.type = "playback";
      ctx = new AudioContext({ latencyHint: "interactive" });
      director = new Director(ctx, store);
      director.mixer.set(volumes); director.mixer.hold(held);
      if (isWorld(where)) settle(where);
      director.place(where);
      wake();
      const timer = window.setInterval(beat, 25);
      document.addEventListener("visibilitychange", () => { if (document.hidden) void ctx?.suspend(); else wake(); });
      window.addEventListener("pointerdown", wake, { passive: true });
      if (import.meta.hot) import.meta.hot.dispose(() => { clearInterval(timer); void ctx?.close(); });
    },
    setVolumes(v) { volumes = { ...v }; director?.mixer.set(v); },
    place(w) {
      if (w === where && director) return;
      where = w;
      if (isWorld(w)) settle(w);
      director?.place(w);
    },
    frame(_dt, state, events, camera) {
      if (state && state.setup.world !== where) { where = state.setup.world; settle(where); }
      if (ctx?.state !== "running" || held) return;
      if (state) lastFrame = performance.now();
      director?.frame(state, events, camera);
    },
    ui(s) {
      if (!ctx || document.hidden) return;
      if (ctx.state === "running") director?.ui(s);
      else void ctx.resume().then(() => director?.ui(s)).catch(() => {}); // the very first tap is heard too
    },
    pause(on) { held = on; director?.mixer.hold(on); if (on) { director?.voices.cut(false); director?.voices.hush(); } },
  };
}
