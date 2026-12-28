import type { ReactiveLevel } from "../reactive.ts";

const toss: ReactiveLevel["waves"] = {
  miss: "drift", take: "click", throw: "move", stick: { effect: "tap", notes: [67, 74], group: "reward" },
};
export const config: ReactiveLevel = {
  id: "booboo", world: "booclinic", surface: "cloth", pitch: 280, bright: 1700,
  voice: { pitch: 255, size: 1.21, breath: .29, rough: .06 },
  instruments: ["reedpipe", "vibes"], key: 1, bpm: 96, swing: .60, beat: "4.2.5..2",
  warnings: [{ name: "tears", marks: ["m0"], seconds: 1.6, steps: 3, ring: true }],
  open: ["hug", "relief"], motion: ["point", "sniff", "cry"],
  power: { start: "move", land: "tap", hit: "gleam" },
  events: {
    ...toss, teach: "turn", point: "click", sniff: { voice: "uhoh" }, splash: "land",
    flutter: "drift", wrong: { effect: "turn", voice: "what" }, hug: { voice: "haha", notes: [69,76] },
    pat: "tap", full: { voice: "aha" }, end: "gleam",
  },
  waves: toss,
  demo: { brief: "point", sequence: [{ what: "point" }, { what: "sniff", act: "sniff" },
    { what: "warn", warning: "tears", act: "cry" }, { what: "splash", act: "splash" },
    { what: "take" }, { what: "throw" }, { what: "stick", act: "relief" }, { what: "hug", act: "hug" }] },
};
