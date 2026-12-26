import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState, V3 } from "../../../contract.ts";

type Lit = Omit<GameState, "spark"> & { spark?: { unit: number | null; left: number } };
const spark = (what: string, pos: V3 = [0, 0, 4]) => ({ type: "spark", what, pos }) as unknown as GameEvent;
const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
/** He catches the hero, who runs to a bulb. */
const run = (t: number): Item[] => [
  act(t, "ready"), act(t + 1, "tag"), tells(t + 1.02, "run"), { t: t + 2.8, do: (g) => { (g as Lit).spark = { unit: 0, left: 1 }; g.boss!.act = "laugh"; return [spark("on"), ...say("tag")(g)]; } }, act(t + 3.7, "tease"),
  ...Array.from({ length: 20 }, (_, i): Item => ({ t: t + 3 + i * 0.12, do: (g) => { const s = (g as Lit).spark; if (s) s.left = 1 - i / 22; } })), { t: t + 5.6, do: (g) => { (g as Lit).spark = { unit: null, left: 0 }; g.boss!.act = "ouch"; return [spark("lit")]; } },
];
export const demo: Demo = {
  boss: "zap", parts: [], intro: ["enter", "ready", "tag"],
  stage: (from, n, last) => { const t = last ? from - 5.4 : from; return [ // the last one has only one run, so that the end comes in time
    act(from + 0.05, "still"), ...(last ? [] : run(from + 0.5)), ...(n > 1 ? [warn(t + 7, 900 + n, "strike", true, 1.7, "m0"), tells(t + 8.7, "bolt", (b) => { b.x.m0 = 0; })] : []), ...run(t + 9.4), act(t + 15.9, "empty"),
    { t: t + 17, do: () => [{ type: "kick", unit: 0 }] }, { t: t + 17.3, do: (g) => { g.boss!.act = "hurt"; return [{ type: "ballHit", unit: -1, pos: g.boss!.pos, row: 0 }]; } },
    ...(last ? [{ t: t + 18.2, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 19.4, -1, "jail", false, -1).filter((i) => i.t > t + 21)]
      : [act(t + 18.3, "refill"), { t: t + 19.3, do: () => [spark("dark")] }, { t: t + 19.9, do: (g: GameState) => { Object.assign(g.boss!, { act: "still", stage: n + 1 }); } }]),
  ]; },
  contacts: ["sign.bounce", "spark.lit", "spark.on", "zap.bolt", "zap.hit", "zap.pat", "zap.lands", "power.zap.hit"],
  moments: {
    ...Object.fromEntries(["enter", "land", "ready", "run", "laugh", "took", "pout", "bolt", "ouch", "empty", "refill", "pat", "full", "wake"].map((what) => [what, say(what)])),
    ...Object.fromEntries([1, 3].map((n) => [`hurt, round ${n}`, (s: GameState): GameEvent[] => { s.boss!.stage = n; return say("hurt")(s); }])),
    ...Object.fromEntries(["tag", "tease", "empty"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("zap", a), pos: [0, 0, 0] }; return []; }])),
    warning: (s) => { s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: 1.7, shape: { kind: "ring", r: 2.5 } }); return [{ type: "warn", id: 5 }]; },
    ...Object.fromEntries(["on", "lit", "pass", "spray", "fizz", "dark"].map((what) => [`spark ${what}`, () => [spark(what)]])), billboard: () => [{ type: "bounce", pos: [0, 0, 4] }],
  },
};
