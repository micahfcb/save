import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
/** He hangs at one end, and flies to the other. With `up` somebody pushes him there. */
const swing = (t: number, id: number, up = 0): Item[] => [warn(t, id, "hang", false, 1.9, "m0"), ...(up ? [{ t: t + 0.9, do: (): GameEvent[] => [{ type: "kick", unit: 0 }] }, tells(t + 1.2, "push", (b) => { b.x.up = up; b.x.m0 = 0; })] : []), act(t + 1.9, "swoosh"), ...(up ? [tells(t + 1.92, "whee", (b) => { b.x.pushed = 1; })] : []), { t: t + 3, do: (g) => { g.boss!.x.m0 = 0; } }];
export const demo: Demo = {
  boss: "swinger", parts: ["place0", "place1"], intro: ["enter", "hang", "over"],
  stage: (t, n, last) => [
    act(t + 0.05, "climb"), ...swing(t + 1.1, 900 + n, 1), ...(n === 2 ? [act(t + 4.2, "round")] : last ? [act(t + 4.2, "hop")] : []), ...(last ? [] : [warn(t + 5.4, 910 + n, "look", true, 2, "m0"), act(t + 7.4, "leap", {}), { t: t + 7.42, do: (g: GameState) => { g.boss!.x.m0 = 0; } }, act(t + 8.2, "flop"), act(t + 9.8, "climb")]),
    ...swing(last ? t + 5 : t + 10.9, 920 + n, last ? 3 : 2), act(last ? t + 7.2 : t + 14, "over"), act(last ? t + 8.8 : t + 15.6, "knot"), { t: last ? t + 9.9 : t + 17, do: () => [{ type: "kick", unit: 0 }] }, { t: last ? t + 10.2 : t + 17.3, do: (g) => { g.boss!.act = "hit"; return [{ type: "ballHit", unit: -1, pos: g.boss!.pos, row: 0 }, ...say("hurt")(g)]; } },
    ...(last ? [{ t: t + 11.7, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.6)]
      : [act(t + 18.5, "free", { stage: n + 1 })]),
  ],
  silent: ["hang", "look", "hit", "teach"], // the two warnings are heard, the kick, and the push of the partner
  contacts: ["tyre.bounce", "tyre.pushed", "tyre.wobbles", "swinger.pat", "swinger.pushed", "swinger.flop", "swinger.hit", "power.swinger.hit", "power.swinger.land"],
  moments: {
    ...Object.fromEntries(["enter", "whee", "swoosh", "round", "hop", "leap", "flop", "climb", "against", "whirl", "lower", "over", "knot", "free", "full", "wake"].map((what) => [what, say(what)])), chat: (s) => { s.boss!.act = "swoosh"; return say("chat")(s); },
    ...Object.fromEntries([1, 3].map((up) => [`push ${up}`, (s: GameState): GameEvent[] => { s.boss!.x.up = up; return say("push")(s); }])), ...Object.fromEntries([1, 3].map((n) => [`hurt, stage ${n}`, (s: GameState): GameEvent[] => { s.boss!.stage = n; return say("hurt")(s); }])),
    ...Object.fromEntries(["hang", "knot", "dizzy"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("swinger", a), pos: [0, 0, 0] }; return []; }])),
    ...Object.fromEntries(["hang", "look"].map((a) => [`warning, ${a}`, (s: GameState): GameEvent[] => { s.boss!.act = a; s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: 2, shape: a === "look" ? { kind: "ring", r: 2.3 } : { kind: "line", to: [0, 0, 8], w: 2.6 } }); return [{ type: "warn", id: 5 }]; }])),
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }], ...Object.fromEntries(["push", "early", "tire"].map((what) => [`tyre in the waves: ${what}`, (s: GameState): GameEvent[] => { s.boss = null; return say(what)(s); }])),
  },
};
