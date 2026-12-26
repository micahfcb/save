import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
const PARTS = ["ball-1", "ball-2", "ball-3", "big"];
/** He dribbles n times. */
const bomps = (t: number, n: number): Item[] => Array.from({ length: n }, (_, i) => [{ t: t + i * 0.62, do: (g: GameState) => { Object.assign(g.boss!.parts![3], { act: "held", t: 0 }); } }, { t: t + i * 0.62 + 0.1, do: (g: GameState) => { g.boss!.parts![3].act = "lies"; } }]).flat();
/** Three rings in a row, and his ball hops from one to the next. */
const row = (t: number, n: number): Item[] => [
  { t, do: (g) => { const b = g.boss!; b.act = "wind"; return [1, 2, 3].map((i) => { const id = 900 + 10 * n + i; b.x[`m${i}`] = id; g.warnings.push({ id, shape: { kind: "ring", r: 1.75 }, pos: [0, 0, 3 * i - 6], t: 0, dur: 1.5 + 0.45 * (i - 1) }); return { type: "warn", id } as GameEvent; }); } },
  act(t + 1.25, "throw"), ...[1, 2, 3].map((i) => tells(t + 1.5 + 0.45 * (i - 1), "bounce", (b) => { b.x[`m${i}`] = 0; })), tells(t + 2.5, "roll", (b) => { b.act = "bow"; }), act(t + 3.3, "bend"),
];
const taps = (t: number, n: number): Item[] => Array.from({ length: n }, (_, i) => tells(t + 0.46 * i, "dribble"));
/** Throw, fly, slam. */
const dunk = (t: number, stage: number): Item[] => [tells(t, "pass", (b) => { b.act = "dunk"; b.t = 0; }), tells(t + 0.72, "hurt", (b) => { b.stage = stage; }), act(t + 1.5, "burp")];
export const demo: Demo = {
  boss: "hoop", parts: PARTS, intro: ["enter", "burst", "proud"],
  stage: (t, n, last) => [
    act(t + 0.05, "still"), ...bomps(t + 0.1, 5), tells(t + 1.8, n === 2 ? "gold" : "take"), ...taps(t + 2.2, 3), ...row(t + 3.6, n), ...taps(t + 7, 3), { t: t + 8, do: () => [{ type: "kick", unit: 0 }] }, tells(t + 8.3, "pat"),
    ...dunk(t + 9.2, n),
    ...(last ? [{ t: t + 11.8, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.6)]
      : [act(t + 11.8, "cross"), tells(t + 12.5, "pop"), { t: t + 13.6, do: (g: GameState) => { Object.assign(g.boss!, { act: "still", stage: n + 1 }); } }]),
  ],
  silent: ["take", "dribble", "pop"], // the blue balls belong to the place, they are heard in the waves too
  contacts: ["fence.bounce", "hoop.pat", "hoop.lands", "hoop.bomp", "hoop.hit", "ball.throw", "ball.bonk", "ball.pop", "ball.taps", "power.hoop.hit"],
  moments: {
    ...Object.fromEntries(["enter", "burst", "proud", "throw", "roll", "bend", "up", "take", "dribble", "lost", "pass", "slams", "burp", "cross", "gold", "pop", "laugh", "full", "wake", "pat"].map((what) => [what, say(what)])), chat: (s) => { s.boss!.act = "still"; return say("chat")(s); }, "the hand is in the way": (s) => { s.boss!.act = "bow"; s.boss!.x.block = 1; return say("bend")(s); },
    ...Object.fromEntries([1, 2, 3].map((n) => [`his ball lands, ring ${n}`, (s: GameState): GameEvent[] => { Object.assign(s.boss!.x, { m1: 0, m2: n < 2 ? 5 : 0, m3: n < 3 ? 6 : 0 }); return say("bounce")(s); }])), ...Object.fromEntries([1, 3].map((n) => [`dunk, stage ${n}`, (s: GameState): GameEvent[] => { s.boss!.stage = n; return say("hurt")(s); }])),
    ...Object.fromEntries(["still", "bend", "dizzy"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("hoop", a, PARTS), pos: [0, 0, 0] }; return []; }])),
    warning: (s) => { s.boss!.act = "wind"; s.boss!.x.m1 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: 1.5, shape: { kind: "ring", r: 1.75 } }); return [{ type: "warn", id: 5 }]; },
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }], ...Object.fromEntries(["throw", "bonk", "pop"].map((what) => [`a ball in the waves: ${what}`, (s: GameState): GameEvent[] => { s.boss = null; return say(what)(s); }])),
  },
};
