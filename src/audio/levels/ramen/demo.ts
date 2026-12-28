import { act, bossAt, catchOne, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
/** Something that he or one of the five things does. */
const does = (t: number, what: string, change?: (g: GameState) => void): Item => ({ t, do: (g) => { change?.(g); return say(what)(g); } });
const danger = (t: number, n: number): Item => ({ t, do: (g) => { const b = g.boss!, id = 900 + n; b.act = "slosh"; b.x.m0 = id; g.warnings.push({ id, shape: { kind: "line", to: [0, 0, 8], w: 1.9 }, pos: [0, 0, 2], t: 0, dur: 1.6 }); return [{ type: "warn", id }, ...say("lean")(g)]; } });
/** The right one goes in. */
const feed = (t: number, i: number): Item[] => [{ t: t - 0.3, do: () => [{ type: "kick", unit: 0 }] }, does(t, "pick", (g) => { g.boss!.x.last = i; g.boss!.act = "gulp"; }), does(t + 0.6, "yum")];
export const demo: Demo = {
  boss: "ramen", parts: ["egg", "corn", "onion", "fish", "boot"], intro: ["enter", "order", "still"],
  stage: (t, n, last) => [
    danger(t + 0.4, n), does(t + 2, "slosh"), does(t + 2.35, "splash"), act(t + 2.8, "walk"), act(t + 4, "order"), ...[0, 1, 2].map((i) => does(t + 4.6 + 0.04 * i, "drop")), act(t + 5.1, "ask"),
    does(t + 6.4, "pick", (g) => { g.boss!.x.last = 4; g.boss!.act = "yuck"; }), does(t + 7, "yuck"), does(t + 8.1, "drop"), act(t + 8.3, "ask"), ...(n > 1 ? [does(t + 8.9, "mix")] : []), ...feed(t + 9.8, n % 4), act(t + 10.6, "ask"), ...feed(t + 11.4, (n + 1) % 4),
    does(t + 12.4, "hic", (g) => { const b = g.boss!; b.act = "hic"; b.x.left = 3 - n; }), { t: t + 12.4, do: (g: GameState): GameEvent[] => [{ type: "ballHit", unit: -1, pos: g.boss!.pos, row: 0 }] },
    ...(last ? [act(t + 14.2, "tip"), { t: t + 15.2, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 14.4, -1, "jail", false, -1).filter((i) => i.t > t + 15.9)]
      : [{ t: t + 14.2, do: (g: GameState) => { Object.assign(g.boss!, { act: "still", stage: n + 1 }); } }]),
  ],
  silent: ["walk", "slosh", "drop", "pick", "gulp", "yum"], // his legs are a loop, and what goes into the soup belongs to the place
  contacts: ["awn.bounce", "ramen.pat", "food.lands", "ramen.splash", "ramen.hics", "power.ramen.hit"],
  moments: {
    ...Object.fromEntries(["enter", "order", "drop", "pick", "yum", "yuck", "mix", "haha", "slosh", "splash", "happy", "tip", "full", "wake", "pat"].map((what) => [what, say(what)])), chat: (s) => { s.boss!.act = "ask"; return say("chat")(s); },
    ...Object.fromEntries([1, 3].map((n) => [`hiccup, stage ${n}`, (s: GameState): GameEvent[] => { s.boss!.x.left = 3 - n; return say("hic")(s); }])),
    ...Object.fromEntries(["ask", "walk", "dizzy"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("ramen", a), pos: [0, 0, 0] }; return []; }])),
    "warning, he leans": (s) => { s.boss!.act = "slosh"; s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: 1.6, shape: { kind: "line", to: [0, 0, 8], w: 1.9 } }); return [{ type: "warn", id: 5 }]; },
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }], ...Object.fromEntries(["order", "pick", "drop", "yum", "yuck", "noodles", "steal"].map((what) => [`the pot in the waves: ${what}`, (s: GameState): GameEvent[] => { s.boss = null; return say(what)(s); }])),
  },
};
