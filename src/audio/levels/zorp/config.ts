import type { ReactiveLevel } from "../reactive.ts";

export const config: ReactiveLevel = {
  id: "zorp", world: "bunkship", surface: "spring", pitch: 344, bright: 2300,
  voice: { pitch: 266, size: 0.93, breath: 0.25, rough: 0.09 },
  instruments: ["nebulahorn", "planetbell"], meter: 3, key: -3, bpm: 83, swing: 0.63, beat: "5...3.",
  warnings: [
    { name: "jump", marks: ["m0"], seconds: 2.13, steps: 4, ring: true },
    { name: "coil", marks: ["m0"], seconds: 2.13, steps: 7, ring: false },
  ],
  open: ["bask", "rise", "stun", "hurt"],
  bossBed: (b) => {
    const gravity = Math.max(0, Math.min(1, b.x.g ?? 0));
    const glow = b.act === "bask" ? 0.27 : b.act === "roam" ? 0.19 : 0;
    return { gain: Math.max(glow, gravity * 0.7), rate: 0.73 + 0.63 * gravity };
  },
  worldBed(s) {
    const g = Math.max(s.idea?.x.g0 ?? 0, s.idea?.x.g1 ?? 0);
    return { gain: g * 0.60, rate: 0.83 + 0.49 * g };
  },
  power: { land: "feature", hit: "tap" },
  events: {
    giggle: { voice: "haha" },
    hop: "move", walk: "tap", land: "land", bask: { effect: "gleam", notes: [65, 72], gain: 0.65 },
    rise: { effect: "feature", notes: [67, 72, 76, 84], hush: 8 },
    lever: { effect: "click", notes: [69, 76] }, bonk: { effect: "land", pitch: 1.45 },
    fall: "drift", stun: { voice: "woozy", notes: [76, 84] },
    hurt: { effect: "impact", voice: "ohno", hush: 7 }, free: "turn", float: { effect: "move", voice: "haha" },
    wrong: { effect: "fail", voice: "what" }, heavy: { effect: "land", voice: "haha" },
    sputter: "click", boots: { effect: "impact", notes: [60, 54] }, leap: "move", thud: "land",
    boing: { effect: "tap", pitch: (b) => 0.9 + 0.4 * ((b?.t ?? 0) / Math.max(b?.dur ?? 1, 1)) },
    full: { voice: "woozy" }, wake: { effect: "turn", voice: "aha" }, end: { notes: [69, 72, 77] },
  },
  waves: { rug: { effect: "turn", notes: [64, 72, 77] }, plop: { effect: "land", gain: 0.7, gap: 0.12 } },
  demo: { brief: "bask", sequence: [{ what: "bask", act: "bask" }, { what: "crouch", warning: "jump", act: "crouch" }, { what: "leap", act: "leap" }, { what: "thud" }, { what: "lever" }, { what: "rise", act: "rise" }, { what: "bonk" }, { what: "stun", act: "stun" }, { what: "hurt", act: "hurt" }] },
};
