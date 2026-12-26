import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const pull = (t: number): Item => ({ t, do: () => [{ type: "propOn", id: "chain-1", pos: [-9, 0, 2] }] });
/** From the jump into the bowl to the cork. */
const bath = (t: number, left: number, last: boolean): Item[] => [
  act(t, "waddle"), warn(t + 0.8, 900 + left, "crouch", true, 1.6, "m0"), act(t + 1.85, "leap"), tells(t + 2.4, "plop", (b) => { b.act = "splat"; b.x.m0 = 0; }), act(t + 3, "slip"), act(t + 3.5, "bath"), pull(t + 5), tells(t + 5.02, "flush", (b) => { b.act = "whirl"; }),
  ...(last ? [tells(t + 6.5, "paper", (b) => { b.act = "clog"; }), tells(t + 7.4, "tear", (b) => { b.act = "sink"; })] : []), act(t + 8.2, "corked"), { t: t + 8.7, do: () => [{ type: "kick", unit: 0 }] },
  { t: t + 9, do: (g) => { const b = g.boss!; b.act = "shot"; b.x.left = left; return [{ type: "ballHit", unit: -1, pos: b.pos, row: 0 }]; } }, tells(t + 10.1, "plop"),
];
export const demo: Demo = {
  boss: "plop", parts: ["plug-1", "plug-2", "paper"], intro: ["rise", "burst", "proud"],
  stage: (t, n, last) => [
    { t: t + 0.05, do: (g) => { Object.assign(g.boss!, { act: "still" }); g.boss!.x.left = 5 - n; } }, tells(t + 0.3, n === 2 ? "plug" : n === 3 ? "knot" : "pat"), ...(n === 2 ? [tells(t + 1.4, "unplug")] : []),
    ...bath(t + 1.6, last ? 0 : 4 - n, last), ...(last ? [{ t: t + 12.8, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, { type: "boss", what: "full", pos: b.pos, stage: n }]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.7)]
      : [act(t + 12.8, "cross"), act(t + 14.4, "waddle"), act(t + 16, "slip"), act(t + 16.5, "bath"), act(t + 19, "climb"), { t: t + 20, do: (g: GameState) => { Object.assign(g.boss!, { act: "still", stage: n + 1 }); } }]),
  ],
  contacts: ["duck.bounce", "chain.pull", "plop.cork", "plop.shot", "plop.land", "plop.pat", "plug.in", "plug.out", "power.plop.hit"],
  moments: {
    ...Object.fromEntries(["rise", "burst", "proud", "leap", "plop", "slip", "bath", "flush", "corked", "out", "cross", "plug", "unplug", "knot", "fooled", "paper", "tear", "climb", "pat", "full", "wake"].map((what) => [what, (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss!.pos, stage: 1 }]])),
    ...Object.fromEntries([3, 0].map((left) => [`shot, ${left} left`, (s: GameState): GameEvent[] => { s.boss!.x.left = left; return [{ type: "boss", what: "shot", pos: s.boss!.pos, stage: 1 }]; }])),
    ...Object.fromEntries(["waddle", "bath", "corked"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("plop", a), pos: [0, 0, 0] }; s.boss.x.left = 4; return []; }])),
    warning: (s) => { s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: 1.6, shape: { kind: "ring", r: 2.5 } }); return [{ type: "warn", id: 5 }]; },
    "chain pulled": () => [{ type: "propOn", id: "chain-1", pos: [0, 0, 4] }], "cistern full": () => [{ type: "propOff", id: "chain-1", pos: [0, 0, 4] }], duck: () => [{ type: "bounce", pos: [0, 0, 4] }],
  },
};
