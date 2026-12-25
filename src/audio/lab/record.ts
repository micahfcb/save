import { STEP, type GameEvent } from "../../contract.ts";
import { Director } from "../director.ts";
import { BOSSES, WORLDS } from "../places.ts";
import { orders } from "../render/order.ts";
import { PACKS, type PackId } from "../sounds/packs.ts";
import { Store } from "../store.ts";
import type { Scene } from "./script.ts";

const store = new Store(), shop = orders((made) => store.add(made));
/** Milliseconds of work for each pack, on this computer. */
export const ready = Promise.all((Object.keys(PACKS) as PackId[]).map(async (p) => [p, await shop.get(p)] as const));

export type Tape = {
  /** Mono: the finished mix, then the groups before the master chain. */
  mix: Float32Array; music: Float32Array; danger: Float32Array; rest: Float32Array;
  events: { t: number; e: GameEvent }[]; /** When each warning was over, by its id. */ ends: Map<number, number>; voices: number; /** Milliseconds of code in the worst frame, and in the worst of a hundred. */ worst: number; usual: number;
};
export const RATE = 48000;

/** Which boss lives where, also before the rules of a world are finished. */
export const BOSS_OF = { painting: "ghost", comic: "word", popup: "pitch", tin: "robot", felt: "sock", mosaic: "octopus", chalk: "vacuum", origami: "dragon", crayon: "scribble" } as const;
export type Place = keyof typeof BOSS_OF;

/** Runs a scene through the same code as the game, faster than time. `drive` runs in every frame. */
export async function record(scene: Scene | null, seconds: number, drive?: (d: Director, t: number) => void, where = (scene?.state.setup.world ?? "painting") as Place): Promise<Tape> {
  await ready;
  const ctx = new OfflineAudioContext(4, Math.ceil(seconds * RATE), RATE), out = ctx.createChannelMerger(4);
  out.connect(ctx.destination);
  const mono = (n: number) => { const g = ctx.createGain(); g.channelCount = 1; g.channelCountMode = "explicit"; g.connect(out, 0, n); return g; };
  const d = new Director(ctx, store, mono(0)), rest = mono(3);
  for (const [g, n] of Object.entries(d.mixer.out)) n.connect(g === "music" ? mono(1) : g === "danger" ? mono(2) : rest);
  d.world = WORLDS[where] ?? null; d.boss = BOSSES[BOSS_OF[where]] ?? null;
  // The same dice in every run, so that two tapes can be compared.
  const real = Math.random; let seed = 12345; const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const events: Tape["events"] = [], ends: Tape["ends"] = new Map(), cost: number[] = [];
  const frame = (t: number) => {
    Math.random = dice;
    const list = scene && t < scene.seconds ? scene.step(t) : [], start = performance.now();
    if (scene) d.frame(scene.state, list, 0);
    drive?.(d, t); d.tick(0.1);
    cost.push(performance.now() - start); Math.random = real;
    for (const e of list) events.push({ t, e });
    for (const w of scene?.state.warnings ?? []) ends.set(w.id, t);
    d.voices.count();
  };
  for (let i = 0; i * STEP < seconds - 0.01; i++) if (i === 0) frame(0); else void ctx.suspend(i * STEP).then(() => { frame(i * STEP); void ctx.resume(); });
  const b = await ctx.startRendering(); cost.sort((x, y) => x - y);
  return { mix: b.getChannelData(0), music: b.getChannelData(1), danger: b.getChannelData(2), rest: b.getChannelData(3), events, ends, voices: d.voices.most, worst: cost[cost.length - 1], usual: cost[Math.floor(cost.length * 0.99)] };
}
