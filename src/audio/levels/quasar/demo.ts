import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss!.pos, stage: s.boss!.stage }];
const settle = (t: number, homes: number): Item[] => [
  tells(t, "roll"),
  tells(t + 1.1, "home", (b) => { b.x.homes = homes; }),
];

export const demo: Demo = {
  boss: "quasar", parts: ["planet-0", "planet-1", "planet-2", "comet"], intro: ["enter", "show", "shine"],
  stage: (t, n, last) => [
    act(t + 0.05, "shine", { stage: n }), tells(t + 1, "chat"),
    warn(t + 2, 910 + n, "aim", false, 1.6, "m0"), act(t + 3.6, "beam"),
    act(t + 5.55, "shine"), ...settle(t + 5.85, 1), ...settle(t + 7.5, 2),
    ...(last ? [warn(t + 8.62, 920 + n, "shine", true, 2.1, "m2"),
      tells(t + 10.72, "crash"), tells(t + 10.73, "out"),
      ...settle(t + 11.2, 2), ...settle(t + 12.72, 3)]
      : n === 2 ? settle(t + 10.75, 3) : []),
    tells(t + 14, "dark", (b) => { b.act = last ? "dizzy" : "woozy"; }),
    ...(last ? [tells(t + 14, "woozy"), ...catchOne(t + 15, -1, "jail", false, -1).filter((item) => item.t >= t + 16.8)]
      : [{ t: t + 15.15, do: (): GameEvent[] => [{ type: "kick", unit: 0 }] },
        act(t + 15.4, "pop", { stage: n + 1 }, [{ type: "ballHit", unit: -1, pos: [0, 0, 4], row: 0 }]),
        tells(t + 15.6, "light"), act(t + 17.1, "shine")]),
  ],
  contacts: ["orbit.bounce", "quasar.pat", "quasar.hit", "power.quasar.hit"],
  moments: {
    ...Object.fromEntries(["enter", "chat", "roll", "home", "dark", "light", "pop", "wake", "pat"].map((what) => [what, say(what)])),
    ...Object.fromEntries(["shine", "woozy", "beam"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("quasar", a), pos: [0, 0, 0] }; return []; }])),
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }],
  },
};
