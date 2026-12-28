import type { ReactiveLevel } from "../reactive.ts";

const garden: ReactiveLevel["waves"] = {
  caught: "gleam", shoo: "turn", fill: "move", pour: "drift", filled: { effect:"click", notes:[67,72] },
  grow: { effect: "feature", notes: [72, 76] }, bloom: { effect:"gleam", notes:[79,84], group:"reward" },
  nibble: { effect:"click", pitch:.7 }, bite: "fail",
};
export const config: ReactiveLevel = {
  id: "weed", world: "gianthedge", surface: "bamboo", pitch: 395, bright: 1890,
  voice: { pitch: 245, size: 1.15, breath: .4, rough: .17 },
  instruments: ["kazoo", "bowlchime"], key: -1, bpm: 107, swing: .57, beat: "5.32..4.",
  warnings: [{ name: "gust", marks: ["m0"], seconds: 1.6, steps: 4, ring: true, down:true }],
  open: ["shade"], motion: ["sun", "aim", "gust"],
  power: { start: "click", land: "feature", hit: "tap" },
  events: {
    ...garden, teach: "tap", brush: "tap", gust: "move", shade: {voice:"what"}, hurt:{voice:"ohno"},
    free:"turn", full: {voice:"woozy"}, end:"gleam",
  },
  waves: garden,
  demo: { brief: "sun", sequence: [{ what: "pour" }, { what: "grow" }, { what: "nibble" },
    { what: "warn", warning: "gust", act: "aim" }, { what: "gust", act: "gust" },
    { what: "shoo" }, { what: "bloom" }, { what: "shade", act: "shade" }] },
};
