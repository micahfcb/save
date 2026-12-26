import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
/** He jumps, the boxes fall, they dance, and somebody chooses. */
const game = (t: number, left: number, wrong: boolean): Item[] => [
  act(t, "still"), warn(t + 0.4, 900 + left, "crouch", true, 1.6, "m0"), act(t + 1.3, "leap"), tells(t + 2, "land", (b) => { b.act = "land"; b.x.m0 = 0; }), act(t + 2.7, "walk"), act(t + 3.6, "call"), ...[0, 1, 2].map((i) => tells(t + 4.1 + 0.08 * i, "drop")), act(t + 4.5, "shut"),
  act(t + 5.5, "dance"), tells(t + 5.52, "swap"), tells(t + 6.8, "hop"), tells(t + 8.2, left === 0 ? "house" : "swap"), act(t + 9.8, "guess"), tells(t + 9.82, "ready"), { t: t + 11, do: (g) => { const p = g.boss!.parts![0]; g.boss!.x.home = 0; p.act = "giggle"; } }, { t: t + 11.6, do: (g) => { g.boss!.parts![0].act = "sit"; } },
  ...(wrong ? [warn(t + 11.8, 950 + left, "fooled", false, 1.5, "m0"), tells(t + 11.82, "wrong"), tells(t + 13.3, "throw", (b) => { b.x.m0 = 0; }), tells(t + 13.65, "snow"), tells(t + 14.1, "haha"), act(t + 14.6, "guess")] : []),
  { t: t + 15.4, do: () => [{ type: "kick", unit: 0 }] }, { t: t + 15.7, do: (g) => { const b = g.boss!; b.act = "found"; b.x.left = left; return [{ type: "ballHit", unit: -1, pos: b.pos, row: 0 }, ...say("rip")(g)]; } },
];
export const demo: Demo = {
  boss: "gift", parts: ["box", "box", "box", "box", "box"], intro: ["enter", "call", "shut"],
  stage: (t, n, last) => [
    { t: t + 0.05, do: (g) => { g.boss!.x.left = 4 - n; } }, ...game(t + 0.1, 3 - n, n === 2),
    ...(last ? [{ t: t + 17.4, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 18.6, -1, "jail", false, -1).filter((i) => i.t > t + 20.2)] : [{ t: t + 17.4, do: (g: GameState) => { Object.assign(g.boss!, { act: "still", stage: n + 1 }); } }]),
  ],
  silent: ["dance", "guess"], // each change of places has its own sound, and then everybody waits
  contacts: ["toydrum.bounce", "present.pop", "box.lands", "box.wrong", "snow.lands", "gift.land", "gift.rip", "gift.pat", "power.gift.land", "power.gift.hit"],
  moments: {
    ...Object.fromEntries(["enter", "call", "drop", "shut", "swap", "hop", "house", "ready", "titter", "peep", "wrong", "throw", "snow", "haha", "found", "leap", "land", "bored", "pat", "full", "wake"].map((what) => [what, say(what)])),
    ...Object.fromEntries([2, 0].map((left) => [`rip, ${left} left`, (s: GameState): GameEvent[] => { s.boss!.x.left = left; return say("rip")(s); }])),
    ...Object.fromEntries(["walk", "still"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("gift", a), pos: [0, 0, 0] }; return []; }])),
    ...Object.fromEntries([["ring", "crouch"], ["snowball", "fooled"]].map(([name, a]) => [`warning, ${name}`, (s: GameState): GameEvent[] => { s.boss!.act = a; s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: 1.6, shape: name === "ring" ? { kind: "ring", r: 2.5 } : { kind: "line", to: [0, 0, 8], w: 1.9 } }); return [{ type: "warn", id: 5 }]; }])),
    drum: () => [{ type: "bounce", pos: [0, 0, 4] }], ...Object.fromEntries(["giggle", "burst", "empty"].map((what) => [`a present, ${what}`, (s: GameState): GameEvent[] => { s.boss = null; return say(what)(s); }])),
  },
};
