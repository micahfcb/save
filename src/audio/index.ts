/**
 * Sound and music of the game. See README.md for the parts, and for adding a world or a boss.
 * All sounds are made by code, in a worker, from the moment that createAudio runs. Nothing sounds before unlock().
 */
import type { Audio, BossId, LevelSetup, UiSound, Volumes, WorldId } from "../contract.ts";
import { LEVELS, WORLDS as PLACES } from "../worlds/index.ts";
import { TEN } from "../worlds/slots.ts";
import { Director } from "./director.ts";
import { LEVEL_SOUNDS } from "./levels/all.ts";
import { HEROES, isTeam, packsOf, type TeamSound } from "./heroes.ts";
import { BOSSES, load, WORLDS } from "./places.ts";
import { orders } from "./render/order.ts";
import type { PackId } from "./sounds/packs.ts";
import { listener } from "./speech.ts";
import { Store } from "./store.ts";

export function createAudio(): Omit<Audio, "ui"> & { /** Also the sounds of the page of the team, "join:ghost" and so on. */ ui(s: UiSound | TeamSound): void; ending(t: number, room: number): void; readonly director: Director | null; /** Milliseconds of work for each pack, for the tests. */ readonly work: Partial<Record<PackId, number>> } {
  const store = new Store(), names = new Map<PackId, string[]>(), work: Partial<Record<PackId, number>> = {}, asked = new Set<PackId>(["museum", "game"]);
  let ctx: AudioContext | null = null, director: Director | null = null, volumes: Volumes = { music: true, effects: true, voice: true };
  let where: Parameters<Audio["place"]>[0] = "title", held = false, lastFrame = 0, turn = 0, setup: LevelSetup | null = null; const listen = listener();

  const ready = new Map<PackId, Promise<void>>();
  const shop = orders((made, pack) => {
    if (!asked.has(pack)) return; // the player went elsewhere in the meantime
    store.add(made); names.set(pack, [...(names.get(pack) ?? []), made.name]);
  });
  const order = (pack: PackId) => { asked.add(pack); ready.set(pack, shop.get(pack).then((ms) => { work[pack] = ms; })); };
  order("museum"); order("game");

  /** Only the sounds of this world, its boss and the bosses in the team stay in memory. */
  const settle = (id: WorldId) => {
    const who = PLACES[id]?.boss as BossId, world = WORLDS[id] ?? null, boss = BOSSES[who] ?? null, later = LEVEL_SOUNDS[who] ? [`world.${id}` as const, `boss.${who}` as const] : [];
    if (director) { if (director.world !== world) director.world = world; director.boss = boss; }
    if (later.length && !boss) void load(who).then(() => { if (BOSSES[who] && where === id) settle(id); });
    const want = [...(later.length ? later : [world?.pack, boss?.pack]), ...packsOf(setup?.team)].filter((p) => p !== undefined);
    for (const p of [...asked]) if (p !== "museum" && p !== "game" && !want.includes(p)) { asked.delete(p); delete work[p]; ready.delete(p); const own = names.get(p) ?? []; names.delete(p); for (const n of own) if (![...names.values()].some((l) => l.includes(n))) store.drop(n); } // a shout may belong to a whole hero too
    for (const p of want) if (!asked.has(p)) order(p);
  };
  /** The bosses of a room in the order of the hall, for its party. */
  const guests = (room: number) => LEVELS.slice(room * TEN, (room + 1) * TEN).map((l) => PLACES[l.world]!.boss);
  const isWorld = (w: typeof where): w is WorldId => w !== null && w !== "title" && w !== "gallery";

  /** After a call or another app the output may sleep. It wakes with the page, or with the next touch. */
  const wake = () => { if (ctx && ctx.state !== "running" && !document.hidden) void ctx.resume().catch(() => {}); };
  const beat = () => {
    if (ctx?.state !== "running" || !director) return;
    if (++turn % 4 === 0) listen(director.mixer, "speechSynthesis" in window && speechSynthesis.speaking);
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
      if (state && state.setup !== setup) { setup = state.setup; where = setup.world; settle(where); }
      if (ctx?.state !== "running" || held) return;
      if (state?.phase === "won") { const p = HEROES[PLACES[state.setup.world]?.boss as BossId]?.pack; if (p && !asked.has(p)) order(p); } // he may join in a moment
      if (state) lastFrame = performance.now();
      director?.frame(state, events, camera);
    },
    ui(s) {
      if (!ctx || document.hidden) return;
      const pack = isTeam(s) ? HEROES[s.split(":")[1] as BossId]?.pack : undefined, asks = performance.now();
      if (pack && !work[pack]) { // the first time in this visit his sounds are made now. After a second it would be too late for a tap
        if (!asked.has(pack)) order(pack);
        void ready.get(pack)?.then(() => { if (performance.now() - asks < 1000) director?.ui(s); }); return;
      }
      if (ctx.state === "running") director?.ui(s);
      else void ctx.resume().then(() => director?.ui(s)).catch(() => {}); // the very first tap is heard too
    },
    /** The party of a room in the museum, every frame: `scene.ending()`, or below 0. Call it with 0 while the picture still loads, then the shouts of its heroes are ready in time. */
    ending(t, room) {
      const all = t >= 0 ? guests(room) : []; for (const id of all) { const whole = HEROES[id]?.pack, shout = `shout.${id}` as const; if (whole && !asked.has(whole) && !asked.has(shout)) order(shout); }
      if (ctx?.state === "running" && !held) director?.ending(t, all);
    },
    news(t, age, many, space) { if (ctx?.state === "running" && !held) director?.news(t, age, many, space); },
    pause(on) { held = on; director?.mixer.hold(on); if (on) { director?.voices.cut(false); director?.voices.hush(); } },
  };
}
