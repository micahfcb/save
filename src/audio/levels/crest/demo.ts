import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
/** He sneaks to a banner and hides, and after a while he cannot keep still. */
const hide = (t: number, taps: number, laughs: number): Item[] => [act(t, "sneak"), tells(t + 1.2, "gone", (b) => { b.act = "hid"; b.x.clue = 0; }), { t: t + 1.2 + taps, do: (g) => { g.boss!.x.clue = 1; } }, { t: t + 1.2 + laughs, do: (g) => { g.boss!.x.clue = 2; } }];
/** Somebody pulls the right cord, and kicks. */
const pull = (t: number, left: number): Item[] => [act(t, "found"), { t: t + 1.6, do: () => [{ type: "kick", unit: 0 }] }, { t: t + 1.9, do: (g) => { const b = g.boss!; b.act = "ruffled"; b.x.left = left; return [{ type: "ballHit", unit: -1, pos: b.pos, row: 0 }, ...say(left ? "feather" : "bare")(g)]; } }];
export const demo: Demo = {
  boss: "crest", parts: [], intro: ["enter", "sneak", "found"],
  stage: (t, n, last) => [
    act(t + 0.05, "twirl", { x: { left: last ? 1 : 4 - n, clue: 0, pants: 0 } }), ...hide(t + 1, 1, 2.6), tells(t + 4.1, last ? "decoy" : "empty"),
    ...(last ? [act(t + 5.3, "dash"), tells(t + 6, "pants", (b) => { b.act = "hid"; b.x.pants = 1; }), ...pull(t + 8, 0), { t: t + 11.5, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.6)]
      : [warn(t + 6, 900 + n, "crouch", false, 1.6, "m0"), act(t + 7.6, "charge"), { t: t + 7.62, do: (g: GameState) => { g.boss!.x.m0 = 0; } }, act(t + 8.1, "skid"), ...hide(t + 9.1, 1.2, 3), tells(t + 13, "pat"), ...pull(t + 14.6, 3 - n), { t: t + 18.2, do: (g: GameState) => { Object.assign(g.boss!, { act: "twirl", stage: n + 1 }); } }, act(t + 19.2, "sneak")]),
  ],
  silent: ["crouch", "ruffled"], // the warning is heard, and the feather that he has lost
  contacts: ["cloth.bounce", "banner.up", "crest.pat", "crest.hit", "power.crest.hit"],
  moments: {
    ...Object.fromEntries(["enter", "tada", "twirl", "gone", "pants", "found", "empty", "decoy", "huff", "charge", "skid", "full", "wake", "pat"].map((what) => [what, say(what)])), chat: (s) => { s.boss!.act = "hid"; return say("chat")(s); }, dash: (s) => { s.boss!.act = "dash"; return []; },
    ...Object.fromEntries([2, 0].map((left) => [`${left ? "feather" : "bare"}, ${left} left`, (s: GameState): GameEvent[] => { s.boss!.x.left = left; return say(left ? "feather" : "bare")(s); }])),
    ...Object.fromEntries(([["sneak", 0, 0], ["hid", 0, 0], ["hid", 1, 0], ["hid", 2, 0], ["hid", 0, 1], ["dizzy", 0, 0]] as const).map(([a, clue, pants]) => [`stays ${a}${clue ? `, sign ${clue}` : ""}${pants ? ", out of breath" : ""}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("crest", a), pos: [0, 0, 0] }; Object.assign(s.boss.x, { clue, pants }); return []; }])),
    warning: (s) => { s.boss!.act = "crouch"; s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: 1.6, shape: { kind: "line", to: [0, 0, 8], w: 2.3 } }); return [{ type: "warn", id: 5 }]; },
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }], ...Object.fromEntries(["giggle", "found", "empty"].map((what) => [`in the waves: ${what}`, (s: GameState): GameEvent[] => { s.boss = null; return say(what)(s); }])),
  },
};
