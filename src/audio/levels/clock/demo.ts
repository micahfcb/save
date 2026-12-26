import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
/** Asleep, a tug or two, one eye, and he rings. */
const lights = (t: number, a: "ring" | "peek"): Item[] => [act(t, "stir", { dur: 1.6 }), act(t + 1.6, a)];
const tug = (t: number, n: number): Item => tells(t, "tug", (b) => { b.x.tugs = n; });
export const demo: Demo = {
  boss: "clock", parts: ["key", "cog"], intro: ["enter", "show", "nap"],
  stage: (t, n, last) => [
    { t: t + 0.05, do: (g) => { Object.assign(g.boss!, { act: "nap" }); Object.assign(g.boss!.x, { naps: 2, tugs: 0, caught: 0, spin: last ? 0.42 : 0 }); } }, tug(t + 2.4, 1), ...lights(t + 3.2, n === 2 ? "peek" : "ring"),
    ...(last ? [act(t + 7, "nap"), tug(t + 8, 2), tug(t + 8.7, 3), { t: t + 8.72, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; b.x.spin = 0; return [...say("full")(g), { type: "dizzy", unit: -1, pos: b.pos }]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.6)]
      : [tells(t + 5.6, "caught", (b) => { b.x.caught = 1; }), act(t + 7.4, "nap"), { t: t + 7.75, do: (g: GameState): GameEvent[] => { g.boss!.x.m0 = 900 + n; g.warnings.push({ id: 900 + n, shape: { kind: "line", to: [0, 0, 6], w: 2 }, pos: g.boss!.pos, t: 0, dur: 1.6 }); return [{ type: "warn", id: 900 + n }]; } }, tells(t + 9.35, "cog", (b) => { b.x.m0 = 0; }),
        tug(t + 11, 2), tug(t + 11.7, 3), tells(t + 11.72, "full", (b) => { b.act = "woozy"; }), { t: t + 15, do: () => [{ type: "kick", unit: 0 }] }, { t: t + 15.3, do: (g: GameState) => { const b = g.boss!; b.act = "pop"; b.stage = n + 1; return [{ type: "ballHit", unit: -1, pos: b.pos, row: 0 }]; } }, act(t + 16.8, "nap")]),
  ],
  silent: ["snore"], // the warning is heard
  contacts: ["mainspring.bounce", "clock.pat", "clock.rings", "key.tug", "key.out", "clock.hit", "clock.roars", "power.clock.land", "power.clock.hit"],
  moments: {
    ...Object.fromEntries(["enter", "ring", "peek", "caught", "cog", "pop", "wake", "pat"].map((what) => [what, say(what)])), chat: (s) => { s.boss!.act = "ring"; return say("chat")(s); }, "good morning": (s) => { s.boss!.act = "show"; return say("still")(s); }, "the green light": (s) => { s.boss!.act = "nap"; s.boss!.x.naps = 2; return say("nap")(s); },
    ...Object.fromEntries([1, 2, 3].map((n) => [`tug ${n}`, (s: GameState): GameEvent[] => { s.boss!.x.tugs = n; return say("tug")(s); }])), ...Object.fromEntries([1, 3].map((n) => [`the key is out, stage ${n}`, (s: GameState): GameEvent[] => { s.boss!.stage = n; return say("full")(s); }])),
    ...Object.fromEntries(["nap", "stir", "ring", "woozy", "dizzy"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("clock", a, ["key", "cog"]), pos: [0, 0, 0], t: 0.8 }; return []; }])), "the floor turns": (s) => { s.boss = { ...bossAt("clock", "nap"), pos: [0, 0, 0] }; s.boss.x.spin = 0.42; return []; },
    warning: (s) => { s.boss!.act = "nap"; s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: 1.6, shape: { kind: "line", to: [0, 0, 8], w: 2.3 } }); return [{ type: "warn", id: 5 }]; },
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }], "a small clock in the waves": (s) => { s.boss = null; return say("alarm")(s); },
  },
};
