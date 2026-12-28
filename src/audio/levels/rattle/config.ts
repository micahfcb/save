import type { ReactiveLevel } from "../reactive.ts";

const toy: ReactiveLevel["waves"] = {
  sent: "turn", astray: "drift", back: "move",
  goal: { effect: "gleam", notes: [72, 79], group: "reward" },
  rings: { effect: "click", notes: [69, 69] }, follow: "tap", caught: "feature",
};
export const config: ReactiveLevel = {
  id: "rattle", world: "rattlereef", surface: "water", pitch: 315, bright: 1900,
  voice: { pitch: 230, size: 1.19, breath: .32, rough: .12 },
  instruments: ["croon", "bowlchime"], key: -2, bpm: 88, meter: 3, swing: .59, beat: "5..3.4",
  warnings: [{ name: "splash", marks: ["m0"], seconds: 1.6, steps: 3, ring: true }],
  open: ["stuck"], motion: ["patrol", "follow", "thread"],
  bossBed: b => b.act === "follow" ? { gain: .42, rate: 1.1 } : 0,
  power: { start: "move", land: "click", hit: "gleam" },
  events: {
    ...toy, thread: "move", hear: { voice: "aha" }, sniff: "tap", clam: { effect: "click", pitch: .65 },
    splash: "impact", teach: "turn", ready: "click", pat: "tap", stuck: { voice: "what" },
    hurt: { effect: "impact", voice: "ohno" }, free: "move", full: { voice: "woozy" }, end: "gleam",
  },
  waves: toy,
  demo: { brief: "patrol", sequence: [{ what: "clam" }, { what: "warn", warning: "splash", act: "aim" },
    { what: "splash", act: "splash" }, { what: "sent" }, { what: "goal" }, { what: "hear", act: "follow" },
    { what: "stuck", act: "stuck" }, { what: "hurt", act: "hurt" }] },
};
