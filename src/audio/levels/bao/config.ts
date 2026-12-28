import type { ReactiveLevel } from "../reactive.ts";

export const config: ReactiveLevel = {
  id: "bao", world: "dimsum", surface: "bamboo", pitch: 420, bright: 2050,
  voice: { pitch: 310, size: 1.13, breath: 0.31, rough: 0.08 },
  instruments: ["reedpipe", "bowlchime"], key: 2, bpm: 91, swing: 0.62, beat: "..5...4.",
  warnings: [{ name: "roll", marks: ["m0"], seconds: 1.65, steps: 3 }],
  open: ["sit", "steam", "float"], motion: ["walk", "roll", "pant", "sit", "steam", "float"],
  bossBed: (b) => {
    if (b.act === "steam") return { gain: 0.8, rate: 0.82 + b.t / b.dur * 0.5 };
    if (["walk", "roll", "pant", "sit", "float"].includes(b.act)) return { gain: 0.45, rate: b.act === "roll" ? 1.38 : 0.9 };
    return 0;
  },
  power: { land: "feature", hit: "tap" },
  events: {
    land: "land", shy: { voice: "haha", gain: 0.6 }, walk: "tap",
    roll: "move", bump: { effect: "land", voice: "uhoh" }, pant: "drift",
    take: "click", lost: "fail", wrong: { effect: "fail", voice: "what" }, cover: {
      effect: "gleam", notes: (b) => [70 + 4 * [b?.x.v1,b?.x.v2,b?.x.v3].filter((v) => v === 2).length],
    },
    smell: { effect: "drift", voice: "aha" }, hop: "move", seat: "land", sit: "gleam",
    away: { effect: "move", voice: "haha" }, out: "drift", lid: "click", steam: "change",
    squeak: { effect: "feature", pitch: (b) => 1.45 + 0.18 * Math.sin((b?.t ?? 0) * 12), gain: 0.65, gap: 0.28 },
    float: { effect: "gleam", notes: [77, 82] }, sag: "drift", hurt: { effect: "impact", hush: 7 },
    zoom: "drift", splat: "land", vent: { effect: "move", gap: 0.17, gain: 0.6 },
    pop: { effect: "tap", gap: 0.12 }, pat: { effect: "tap", voice: "haha", gap: 0.6 },
    full: { voice: "woozy" }, end: { voice: "aha", notes: [67, 72] },
  },
  waves: { puff: "move", lift: { effect: "gleam", notes: [74, 79] }, ready: "click" },
  demo: { brief: "sit", sequence: [{ what: "take" }, { what: "cover" }, { what: "wind", warning: "roll", act: "wind" }, { what: "bump", act: "pant" }, { what: "seat", act: "sit" }, { what: "lid", act: "steam" }, { what: "squeak", act: "float" }, { what: "hurt", act: "zoom" }, { what: "splat" }] },
};
