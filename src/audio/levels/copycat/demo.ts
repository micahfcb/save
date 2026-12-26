import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
/** Two or three walks to and fro behind the glass. */
const walk = (t: number, len: number, x: number): Item[] => [{ t, do: (g) => { g.boss!.vel = [x, 0, 0]; } }, { t: t + len, do: (g) => { g.boss!.vel = [0, 0, 0]; } }];
/** The hero leads him into the pie, and kicks. */
const slip = (t: number, left: number): Item[] => [...walk(t, 1.2, 5), tells(t + 1.25, "splat", (b) => { b.act = "cream"; b.parts![0].act = "splat"; }), tells(t + 1.27, "sink"), { t: t + 3.4, do: () => [{ type: "kick", unit: 0 }] }, { t: t + 3.7, do: (g) => { const b = g.boss!; b.act = "ouch"; b.x.left = left; return [{ type: "ballHit", unit: -1, pos: b.pos, row: 0 }]; } }];
export const demo: Demo = {
  boss: "copycat", parts: ["pie"], intro: ["enter", "copy", "clean"],
  stage: (t, n, last) => [
    tells(t + 0.05, "pane", (b) => { b.act = "strut"; b.x.left = last ? 1 : 5 - n; b.x.other = n > 2 ? 1 : 0; b.x.roll = n % 2 ? 0 : 4.4; b.parts![0].act = "sit"; }), tells(t + 0.1, "pie"), act(t + 1.4, "copy"), ...walk(t + 1.5, 1.4, 4), ...walk(t + 3.6, 1.3, 6), tells(t + 4.4, "clink"),
    ...(last ? slip(t + 6, 0) : [warn(t + 6, 900 + n, "shine", false, 1.6, "m0"), tells(t + 7.6, "flash", (b) => { b.x.m0 = 0; }), act(t + 8, "copy"), ...slip(t + 9, 4 - n), { t: t + 14.1, do: (g: GameState) => { Object.assign(g.boss!, { act: "strut", stage: n + 1 }); return [...say("pane")(g), ...say("pie")(g)]; } }, act(t + 15.4, "copy"), ...walk(t + 16, 2, 4)]),
    ...(last ? [{ t: t + 11.1, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.6)] : []),
  ],
  silent: ["shine", "strut"], // the warning is heard, and the pane that comes up
  contacts: ["glass.bounce", "pane.clink", "pie.splat", "copycat.flash", "copycat.hit", "power.copycat.hit"],
  moments: {
    ...Object.fromEntries(["enter", "pane", "sink", "pie", "clink", "flash", "splat", "full", "wake", "chat"].map((what) => [what, (s: GameState): GameEvent[] => { s.boss!.act = "copy"; return say(what)(s); }])), clean: (s) => { s.boss!.act = "clean"; return say("clean")(s); },
    ...Object.fromEntries([3, 0].map((left) => [`ouch, ${left} left`, (s: GameState): GameEvent[] => { s.boss!.x.left = left; return say("ouch")(s); }])),
    ...Object.fromEntries(([["copy", 0, 0], ["copy", 5, 0], ["copy", 5, 1], ["cream", 0, 0], ["dizzy", 0, 0]] as const).map(([a, v, other]) => [`stays ${a}, ${v} m/s${other ? ", the wrong way round" : ""}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("copycat", a, ["pie"]), pos: [0, 0, 0], vel: [v, 0, 0] }; Object.assign(s.boss.x, { other, roll: v }); s.boss.parts![0].act = "sit"; return []; }])),
    warning: (s) => { s.boss!.act = "shine"; s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: 1.6, shape: { kind: "line", to: [0, 0, 8], w: 1.9 } }); return [{ type: "warn", id: 5 }]; },
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }], ...Object.fromEntries(["splat", "pie"].map((what) => [`in the waves: ${what}`, (s: GameState): GameEvent[] => { s.boss = null; return say(what)(s); }])),
  },
};
