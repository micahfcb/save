import type { ReactiveLevel } from "../reactive.ts";

export const config: ReactiveLevel = {
  id: "dough", world: "donutdrive", surface: "bakery", pitch: 335, bright: 2450,
  voice: { pitch: 208, size: 0.86, breath: 0.08, rough: 0.29 },
  instruments: ["harmonica", "tumbler"], key: 3, bpm: 123, swing: 0.61, beat: "7..45.6.",
  warnings: [
    { name: "dash", marks: ["m0"], seconds: 1.7, steps: 8, ring: false },
    { name: "hop", marks: ["m0"], seconds: 2.15, steps: 3, ring: true, down: true },
  ],
  open: ["ribbon", "hurt"], motion: ["roll", "dash", "whirl", "out", "coat", "pack", "shake"],
  power: { land: "land", hit: "tap" },
  events: {
    stand: { voice: "aha", gap: 8 }, pose: { voice: "chat", gap: 1.2 }, roll: "move", glaze: { effect: "change", notes: [70, 75] },
    sprinkle: { effect: "gleam", notes: [75, 79, 84] }, coat: { effect: "move", gain: 0.65 },
    pack: { effect: "feature", notes: [64, 72] }, pop: "land", refuse: { effect: "fail", voice: "what" },
    bonk: "land", tumble: "drift", whirl: "turn", ribbon: { effect: "change", notes: [74, 81, 86], voice: "what" },
    untie: { effect: "click", voice: "aha" }, hurt: { effect: "impact", voice: "ohno", hush: 7 },
    shake: "drift", move: "turn", rev: { effect: "turn", gain: 0.65 }, dash: "move",
    hop: "move", land: "land", full: { voice: "woozy" }, wake: { voice: "aha" },
    shut: { effect: "click", pitch: 0.76 }, open: { effect: "click", pitch: 1.24 }, end: { voice: "aha" },
  },
  worldBed: (s) => s.idea?.parts[0]?.act === "roll" ? { gain: 0.44, pos: s.idea.parts[0].pos } : 0,
  waves: { roll: "move", bowl: "land", thud: "land", whirl: "turn" },
  demo: { brief: "roll", sequence: [{ what: "rev", warning: "dash", act: "rev" }, { what: "dash", act: "dash" }, { what: "glaze", act: "coat" }, { what: "sprinkle" }, { what: "pack", act: "pack" }, { what: "pop" }, { what: "ribbon", act: "ribbon" }, { what: "hurt", act: "hurt" }] },
};
