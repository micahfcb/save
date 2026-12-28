import type { ReactiveLevel } from "../reactive.ts";

const step = (paint: number) => [67, 71, 76, 81][paint - 1] ?? 67;

export const config: ReactiveLevel = {
  id: "blank", world: "coloringbook", surface: "paint", pitch: 460, bright: 2700,
  voice: { pitch: 238, size: 0.88, breath: 0.19, rough: 0.18 },
  instruments: ["croon", "celesta"], key: 0, bpm: 86, swing: 0.54, beat: "....5.4.",
  warnings: [{ name: "blot", marks: ["m0", "m1", "m2"], seconds: 1.72, steps: 7 }],
  open: ["glad", "hurt"], motion: ["walk", "scrub"],
  bossBed: (b) => b.act === "scrub" ? { gain: 0.58, rate: 1.23 } : b.act === "walk" ? 0.26 : 0,
  power: { start: "turn", land: "move", hit: "land" },
  events: {
    walk: { effect: "tap", gain: 0.65 }, color: { effect: "gleam", voice: "haha", notes: (b) => [step(b?.x.part ?? 1)] },
    dip: { effect: "tap", pitch: (b) => 0.92 + 0.12 * (b?.x.paint ?? 1), notes: (b) => [step(b?.x.paint ?? 1)] },
    mix: { effect: "change", notes: [71, 76, 81], gain: 0.65 },
    drip: { effect: "tap", pitch: 0.76, gain: 0.58 }, no: { effect: "fail", voice: "what" },
    blot: { effect: "land", gap: 0.12 }, scrub: { effect: "move", gain: 0.7 }, sponge: "turn",
    washed: { effect: "drift", notes: [65, 60] }, glad: { effect: "gleam", notes: [74, 79, 84], voice: "aha" },
    fuss: { voice: "what" }, flood: { effect: "feature", hush: 8, notes: [67, 71, 76, 81] },
    hurt: { voice: "ohno" }, full: { voice: "woozy" }, end: { effect: "tap", voice: "aha" },
  },
  waves: {
    dip: { effect: "tap", pitch: (_b, s) => 0.92 + 0.12 * (s?.idea?.x.paint ?? 1), notes: (_b, s) => [step(s?.idea?.x.paint ?? 1)] },
    dye: { effect: "land", gain: 0.75 }, drip: { effect: "tap", pitch: 0.76, gain: 0.55 },
  },
  demo: { brief: "color", sequence: [{ what: "dip" }, { what: "color", act: "color" }, { what: "warn", warning: "blot", act: "aim" }, { what: "blot", act: "blot" }, { what: "scrub", act: "scrub" }, { what: "sponge" }, { what: "glad", act: "glad" }, { what: "flood", act: "hurt" }] },
};
