import type { ReactiveLevel } from "../reactive.ts";

const star = (fill: number) => 68 + 1.4 * Math.floor(fill * 12);

export const config: ReactiveLevel = {
  id: "glitz", world: "glitterhall", surface: "glass", pitch: 615, bright: 4200,
  voice: { pitch: 370, size: 1.21, breath: 0.14, rough: 0.05 },
  instruments: ["horn", "celesta"], meter: 3, key: 1, bpm: 103, swing: 0.58, beat: "6.3.4.",
  warnings: [{ name: "mirror", marks: ["m0"], seconds: 1.6, steps: 4, ring: true }],
  open: ["twirl", "woozy", "hurt"],
  bossBed: (b) => {
    if (b.act === "twirl") return { gain: 0.92, rate: 0.85 + 0.75 * b.t / b.dur };
    if (b.act === "woozy") return { gain: 0.55, rate: 0.78 };
    return b.act === "dance" ? (b.x.both ? 0.45 : 0.17) : 0;
  },
  power: { land: "feature" },
  events: {
    light: { effect: "turn", notes: [69, 76] }, join: { effect: "gleam", notes: [77, 81] },
    star: { effect: "tap", pitch: (b) => 0.82 + 0.45 * (b?.x.fill ?? 0), notes: (b) => [star(b?.x.fill ?? 0)] },
    turnback: "turn", point: { voice: "what" }, leap: "move", land: { effect: "tap", pitch: 1.35 },
    drop: { effect: "drift", pitch: 1.18 }, crash: { effect: "impact", gain: 0.72 },
    twirl: { effect: "feature", voice: "haha", notes: [76, 80, 84], hush: 4 },
    woozy: { voice: "woozy" }, regain: { effect: "turn", voice: "aha" },
    hurt: { effect: "impact", voice: "ohno", hush: 7 }, pat: "tap", full: { voice: "woozy" },
    end: { notes: [72, 76, 79, 84] },
  },
  waves: {
    light: { effect: "turn", notes: [69, 76] }, join: { effect: "gleam", notes: [77, 81] },
    star: { effect: "tap", notes: (_b, s) => [star(s?.idea?.x.fill ?? 0)] },
    party: { effect: "change", notes: [74, 79, 83, 86] }, jig: { effect: "click", gain: 0.7, gap: 0.17 },
  },
  demo: { brief: "dance", sequence: [{ what: "light", act: "dance" }, { what: "join" }, { what: "star" }, { what: "warn", warning: "mirror", act: "strike" }, { what: "drop" }, { what: "crash" }, { what: "twirl", act: "twirl" }, { what: "woozy", act: "woozy" }, { what: "hurt", act: "hurt" }] },
};
