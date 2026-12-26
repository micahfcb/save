import { act, bossAt, catchOne, tells, type Demo } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
/** A plain fight, until his rules exist: he comes, laughs, is hit once in each stage, and rolls over. */
export const demo: Demo = {
  boss: "swinger", parts: [], intro: ["enter", "still", "still"],
  stage: (t, n, last) => [
    act(t + 0.05, "still"), tells(t + 2, "chat"), tells(t + 5, "laugh"), { t: t + 7, do: () => [{ type: "kick", unit: 0 }] }, tells(t + 7.3, "pat"), act(t + 9, "woozy"), { t: t + 10.8, do: () => [{ type: "kick", unit: 0 }] }, { t: t + 11.1, do: (g) => { g.boss!.act = "hit"; return [{ type: "ballHit", unit: -1, pos: g.boss!.pos, row: 0 }, ...say("hurt")(g)]; } },
    ...(last ? [{ t: t + 12.6, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.6)]
      : [act(t + 12.4, "roll"), { t: t + 14, do: (g: GameState) => { Object.assign(g.boss!, { act: "still", stage: n + 1 }); } }]),
  ],
  contacts: ["tyre.bounce", "swinger.pat", "swinger.hit", "power.swinger.hit"],
  moments: {
    ...Object.fromEntries(["enter", "laugh", "chat", "roll", "full", "wake", "pat"].map((what) => [what, say(what)])),
    ...Object.fromEntries([1, 3].map((n) => [`hurt, stage ${n}`, (s: GameState): GameEvent[] => { s.boss!.stage = n; return say("hurt")(s); }])),
    ...Object.fromEntries(["still", "woozy"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("swinger", a), pos: [0, 0, 0] }; return []; }])),
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }],
  },
};
