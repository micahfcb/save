import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
const PARTS = ["pump-1", "pump-2", "balloon-1", "balloon-2", "balloon-3"];
const pump = (t: number, i: number, on: boolean): Item => tells(t, on ? "pumpOn" : "pumpOff", (b) => { b.parts![i].act = on ? "on" : "free"; });
/** He swells, little by little. */
const swell = (t: number, len: number, a: number, z: number): Item[] => Array.from({ length: 10 }, (_, i) => ({ t: t + (len * i) / 10, do: (g: GameState) => { g.boss!.x.air = a + ((z - a) * i) / 9; } }));
const danger = (t: number, a: "aim" | "lob", n: number): Item => ({ t, do: (g) => { const b = g.boss!; b.act = a; return (a === "lob" ? [0, 1, 2] : [0]).map((i) => { const id = 900 + 10 * n + i; b.x[`m${i}`] = id; g.warnings.push({ id, shape: a === "lob" ? { kind: "ring", r: 1.6 } : { kind: "line", to: [0, 0, 6], w: 1.6 }, pos: [2 * i - 2, 0, 3], t: 0, dur: a === "lob" ? 1.8 : 1.6 }); return { type: "warn", id } as GameEvent; }); } });
export const demo: Demo = {
  boss: "splash", parts: PARTS, intro: ["enter", "proud", "still"],
  stage: (t, n, last) => [
    act(t + 0.05, "still"), { t: t + 1, do: () => [{ type: "kick", unit: 0 }] }, tells(t + 1.3, "boing"), pump(t + 2, 0, true), act(t + 2.05, "gulp"), ...swell(t + 2.1, 1, 0, 0.5), tells(t + 3.4, "stay"),
    danger(t + 3.8, n === 2 ? "lob" : "aim", n), ...(n === 2 ? [tells(t + 5.6, "burst", (b) => { b.act = "gulp"; })] : [act(t + 5.4, "squirt"), tells(t + 5.5, "wet"), act(t + 6.1, "gulp")]),
    ...(last ? [tells(t + 6.3, "whistle"), tells(t + 7.2, "shove", (b) => { b.parts![0].act = "free"; }), pump(t + 7.8, 0, true)] : []), pump(t + 8.2, 1, true), ...swell(t + 8.2, 0.8, 0.5, 1), tells(t + 9.1, "full", (b) => { b.act = "full"; b.parts![0].act = b.parts![1].act = "free"; }), act(t + 10, "fly"), act(t + 12.3, "flop"), { t: t + 13.4, do: () => [{ type: "kick", unit: 0 }] },
    ...(last ? [{ t: t + 13.6, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("ready")(g)]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.6)]
      : [tells(t + 13.7, "hurt", (b) => { b.act = "boing"; }), act(t + 14.7, "puff"), { t: t + 16.2, do: (g: GameState) => { Object.assign(g.boss!, { act: "still", stage: n + 1 }); g.boss!.x.air = 0; } }]),
  ],
  silent: ["pumpOn", "pumpOff", "stay", "aim", "lob"], // the pumps belong to the place, and a warning is heard as a warning
  contacts: ["float.bounce", "splash.pat", "splash.hit", "splash.flops", "splash.wets", "balloon.bursts", "splash.shoves", "splash.squirts", "pump.stays", "power.splash.hit"],
  moments: {
    ...Object.fromEntries(["enter", "proud", "gulp", "full", "fly", "flop", "puff", "squirt", "wet", "burst", "whistle", "shove", "ready", "wake"].map((what) => [what, say(what)])), chat: (s) => { s.boss!.act = "still"; return say("chat")(s); }, "a ball in vain": (s) => { s.boss!.act = "still"; return say("boing")(s); },
    ...Object.fromEntries([1, 3].map((n) => [`hurt, round ${n}`, (s: GameState): GameEvent[] => { s.boss!.stage = n; return say("hurt")(s); }])),
    ...Object.fromEntries([["still", 0], ["gulp", 0.3], ["gulp", 1], ["flop", 0], ["dizzy", 0]].map(([a, air]) => [`stays ${a}, air ${air}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("splash", a as string, PARTS), pos: [0, 0, 0] }; s.boss.x.air = air as number; return []; }])),
    ...Object.fromEntries([1, 2].map((n) => [`pumps: ${n}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("splash", "still", PARTS), pos: [0, 0, 0] }; for (let i = 0; i < n; i++) s.boss.parts![i].act = "on"; return []; }])), "a friend stays": say("stay"), "off the pump": say("pumpOff"),
    "warning, the jet": (s) => { s.boss!.act = "aim"; s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: 1.6, shape: { kind: "line", to: [0, 0, 8], w: 1.6 } }); return [{ type: "warn", id: 5 }]; },
    "warning, the balloons": (s) => { s.boss!.act = "lob"; s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: 1.8, shape: { kind: "ring", r: 1.6 } }); return [{ type: "warn", id: 5 }]; },
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }], "the fountain in the waves": (s) => { s.boss = null; return say("gush")(s); },
  },
};
