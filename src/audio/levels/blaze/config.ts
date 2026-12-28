import type { Boss, GameState } from "../../../contract.ts";
import type { ReactiveLevel } from "../reactive.ts";

/** The hose sounds while it fills or sprays. The sound follows the nozzle. */
function hose(rig: Boss | NonNullable<GameState["idea"]> | null | undefined) {
  const end = rig?.parts?.[0], nozzle = rig?.parts?.[1];
  if (!rig || !end || !nozzle) return 0;
  if (nozzle.act === "held") {
    return { gain: Math.min(0.88, 0.22 + rig.x.left), pos: nozzle.pos, rate: rig.x.wets ? 1.12 : 0.92 };
  }
  if (end.act === "lock" && nozzle.act === "lie") {
    return { gain: 0.34 + 0.24 * rig.x.fill, pos: end.pos, rate: 0.65 + 0.56 * rig.x.fill };
  }
  return 0;
}

const valves: ReactiveLevel["waves"] = {
  lay: "land", hose: "click", slip: "tap", short: "fail", nope: { effect: "fail", gain: 0.7 },
  lock: { effect: "turn", notes: [67, 74], group: "reward" }, swell: "move",
  unknot: { effect: "gleam", notes: [74, 79] }, jump: "move",
  water: { effect: "feature", notes: [72, 77], hush: 5 }, dry: "drift",
};

export const config: ReactiveLevel = {
  id: "blaze", world: "firehouse", surface: "water", pitch: 370, bright: 2800,
  voice: { pitch: 297, size: 1.07, breath: 0.20, rough: 0.21 },
  instruments: ["trumpets", "vibes"], key: 2, bpm: 114, swing: 0.5, beat: "6.4.6.4.",
  warnings: [{ name: "wax", marks: ["m0"], seconds: 1.58, steps: 3, ring: true, down: true }],
  power: { start: "feature", hit: "land", land: null },
  open: ["wet"],
  worldBed: (s) => hose(s.idea),
  bossBed: hose,
  events: {
    ...valves, enter: { effect: "drift", voice: "tada" }, slide: { effect: "drift", gain: 0.65 },
    land: { effect: "land", voice: "aha" }, hop: "tap", run: { effect: "move", gain: 0.6 }, plop: "tap",
    pat: { effect: "move", voice: "haha", gap: 0.45 }, eek: { voice: "uhoh" },
    hiss: { effect: "move", pitch: (b) => 1.05 + 0.5 * Math.max(b?.x.soak ?? 0, b?.x.soak2 ?? 0), gain: 0.71, gap: 0.11 },
    out: { effect: "drift", voice: "ohno", hush: 7 }, tease: { voice: "haha" },
    rev: "turn", split: { effect: "tap", voice: "haha" }, full: { voice: "woozy" },
    wake: "turn", end: { notes: [62, 69] },
  },
  waves: valves,
  demo: { brief: "hop", sequence: [{ what: "slide" }, { what: "land" }, { what: "warn", act: "strike", warning: "wax" }, { what: "plop" }, { what: "lock" }, { what: "jump" }, { what: "water" }, { what: "hiss" }, { what: "out", act: "wet" }, { what: "full", act: "dizzy" }] },
};
