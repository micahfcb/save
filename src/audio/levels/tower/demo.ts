import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss!.pos, stage: s.boss!.stage }];
const kick = (t: number): Item => ({ t, do: () => [{ type: "kick", unit: 0 }] });
const knock = (t: number): Item[] => [tells(t, "loose"), kick(t + 0.52), act(t + 0.73, "sink"), tells(t + 0.74, "out")];

export const demo: Demo = {
  boss: "tower", parts: ["block", "block", "block"], intro: ["enter", "stand", "mend"],
  stage: (t, n, last) => [
    act(t + 0.05, "stand", { stage: n }),
    act(t + 1.3, "hop"), tells(t + 1.75, "hop"),
    warn(t + 2.2, 910 + n, "tip", false, 1.7, "m0"),
    act(t + 3.9, "slam"), tells(t + 4.25, "slam", (b) => { b.act = "lie"; b.x.m0 = 0; }),
    act(t + 4.75, "up"), act(t + 5.2, "stand"),
    ...(n === 2 ? [act(t + 5.42, "twist"), act(t + 6.12, "stand")] : []),
    ...(last ? [kick(t + 5.42), tells(t + 5.65, "boing")] : []),
    ...knock(t + 6.3), ...knock(t + 8.15),
    ...(last ? knock(t + 10) : []),
    act(t + 12, "bare"), kick(t + 13.25),
    act(t + 13.5, "hurt", {}, [{ type: "ballHit", unit: -1, pos: [0, 0, 4], row: 0 }]),
    ...(last ? [act(t + 14.4, "dizzy", {}, [{ type: "dizzy", unit: -1, pos: [0, 0, 4] }]), tells(t + 14.4, "full"),
      ...catchOne(t + 15, -1, "jail", false, -1).filter((item) => item.t >= t + 16.8)]
      : [act(t + 14.4, "mend"), act(t + 15.6, "stand", { stage: n + 1 })]),
  ],
  contacts: ["mat.bounce", "tower.pat", "tower.hit", "power.tower.hit"],
  moments: {
    ...Object.fromEntries(["enter", "laugh", "chat", "loose", "out", "boing", "full"].map((what) => [what, say(what)])),
    ...Object.fromEntries([1, 3].map((n) => [`hurt, stage ${n}`, (s: GameState): GameEvent[] => { s.boss!.stage = n; return say("hurt")(s); }])),
    ...Object.fromEntries(["stand", "bare"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("tower", a), pos: [0, 0, 0] }; return []; }])),
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }],
  },
};
