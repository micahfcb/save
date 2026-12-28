import type { ReactiveLevel } from "../reactive.ts";

export const config: ReactiveLevel = {
  id: "tricky", world: "blanketvalley", surface: "cloth", pitch: 235, bright: 1250,
  voice: { pitch: 182, size: 0.72, breath: 0.22, rough: 0.29 },
  instruments: ["kazoo", "thimble"], key: -1, bpm: 106, swing: 0.6, beat: "6...4.3.",
  warnings: [
    { name: "charge", marks: ["m0"], seconds: 1.72, steps: 3, ring: false },
    { name: "flop", marks: ["m0"], seconds: 1.8, steps: 6, ring: true, down: true },
  ],
  open: ["stuck"], motion: ["trot", "charge", "stuck", "flat"],
  power: { start: "turn", land: "move", hit: "land" },
  events: {
    giggle: { voice: "haha" },
    land: { effect: "land", voice: "aha" }, trot: "tap", red: { effect: "tap", notes: [76] },
    drop: "drift", eye: { voice: "what" }, scrape: { effect: "move", gain: 0.65, gap: 0.3 },
    charge: { effect: "move", pitch: (b) => 1.22 - 0.13 * (b?.x.caps ?? 0) },
    stuck: { effect: "feature", voice: "uhoh", hush: 7, notes: [67, 73, 79] },
    hurt: { effect: "gleam", voice: "ohno", hush: 6 }, free: { effect: "turn", voice: "aha" },
    miss: "drift", bump: "land", proud: { voice: "aha" }, feint: "fail", puff: "move",
    flop: { effect: "turn", gain: 0.76 }, thud: "land", full: { voice: "woozy" }, end: { voice: "aha" },
  },
  waves: { caught: { effect: "land", notes: [70, 77] }, puff: "move" },
  demo: { brief: "trot", sequence: [{ what: "red" }, { what: "eye", act: "eye" }, { what: "scrape", warning: "charge", act: "scrape" }, { what: "charge", act: "charge" }, { what: "stuck", act: "stuck" }, { what: "hurt", act: "hurt" }, { what: "free", act: "free" }] },
};
