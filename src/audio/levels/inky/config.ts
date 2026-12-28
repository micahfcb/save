import type { ReactiveLevel } from "../reactive.ts";

const strokes: ReactiveLevel["waves"] = {
  dot: { effect: "click", notes: (b) => [62 + 2 * (b?.x.draw ?? 0)] },
  shape: { effect: "gleam", notes: [74, 81], group: "reward" },
};
export const config: ReactiveLevel = {
  id: "inky", world: "penland", surface: "glass", pitch: 480, bright: 2940,
  voice: { pitch: 320, size: .91, breath: .13, rough: .08 },
  instruments: ["celesta", "prism"], key: 2, bpm: 105, swing: .55, beat: "6..35.2.",
  warnings: [{ name: "blot", marks: ["m0"], seconds: 1.62, steps: 4, ring: true }],
  open: ["stuck"], motion: ["draw", "cast"],
  power: { start: "move", land: "feature", hit: "click" },
  events: {
    ...strokes, shift: "turn", wipe: { effect: "drift", voice: "haha" },
    stomp: "impact", stuck: { voice: "what" }, hurt: { effect: "impact", voice: "ohno" },
    free: "move", full: { voice: "woozy" }, end: "gleam",
  },
  waves: strokes,
  demo: { brief: "draw", sequence: [{ what: "dot" }, { what: "warn", warning: "blot", act: "strike" },
    { what: "stomp" }, { what: "shift", act: "draw" }, { what: "wipe" }, { what: "dot" },
    { what: "shape", act: "cast" }, { what: "stuck", act: "stuck" }, { what: "hurt", act: "hurt" }] },
};
