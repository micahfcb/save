import { act, bossAt, catchOne, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
const PARTS = ["ball", "biscuit", "biscuit", "biscuit", "pile", "pile", "pile"];
type Kind = "biscuit" | "shove" | "leap";
/** Something that happens now, and what is then different. */
const does = (t: number, what: string, change?: (g: GameState) => void): Item => ({ t, do: (g) => { change?.(g); return say(what)(g); } });
const danger = (t: number, k: Kind, n: number): Item => ({ t, do: (g) => { const b = g.boss!, id = 900 + n; b.x[k === "biscuit" ? "m1" : "m0"] = id; if (k !== "biscuit") b.act = k; g.warnings.push({ id, shape: k === "leap" ? { kind: "ring", r: 2.1 } : { kind: "line", to: [0, 0, 8], w: 1.8 }, pos: [0, 0, 3], t: 0, dur: k === "biscuit" ? 1.25 : k === "shove" ? 1.6 : 1.45 }); return [{ type: "warn", id }, ...(k === "biscuit" ? [] : say(k)(g))]; } });
const ball = (a: string) => (g: GameState): void => { g.boss!.parts![0].act = a; };
export const demo: Demo = {
  boss: "cheese", parts: PARTS, intro: ["enter", "wind", "watch"],
  stage: (t, n, last) => [
    act(t + 0.05, "strut"), ...(n > 1 ? [does(t + 0.1, "snow")] : []), act(t + 1.1, "wind"), { t: t + 2, do: (g: GameState): GameEvent[] => { Object.assign(g.boss!, { act: "pass", dur: 1.9 }); ball("air")(g); return say("throw")(g); } },
    does(t + 3.9, n === 2 ? "land" : "catch", (g) => { g.boss!.act = "watch"; ball(n === 2 ? "loose" : "held")(g); }), ...(n === 2 ? [danger(t + 4.2, "shove", n), act(t + 5.9, "slide"), act(t + 6.6, "flat"), does(t + 6.62, "thud"), does(t + 8, "pick", ball("held"))]
      : last ? [danger(t + 4.4, "leap", n), act(t + 6.4, "flat"), does(t + 6.42, "thud")] : [danger(t + 4.4, "biscuit", n), does(t + 5.7, "dive"), does(t + 6, "tackle"), does(t + 6.05, "drop", ball("pop")), does(t + 7.6, "pick", ball("held"))]),
    { t: t + 8.4, do: () => [{ type: "kick", unit: 0 }] }, does(t + 8.7, n === 2 ? "puff" : "conk"), does(t + 10.6, "touchdown", ball("spike")), { t: t + 10.62, do: (g: GameState): GameEvent[] => { g.boss!.act = "rage"; g.boss!.x.left = last ? 0 : 4 - n; return []; } },
    ...(last ? [{ t: t + 12.8, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.6)]
      : [{ t: t + 13, do: (g: GameState) => { Object.assign(g.boss!, { act: "strut", stage: n + 1 }); } }]),
  ],
  silent: ["throw", "catch", "pick", "land", "drop", "snow", "puff", "touchdown", "watch"], // the ball, the snow and the stand belong to the field
  contacts: ["bank.bounce", "football.caught", "football.lies", "snow.puffs", "biscuit.conks", "biscuit.tackles", "cheese.thuds", "power.cheese.hit"],
  moments: {
    ...Object.fromEntries(["enter", "strut", "wind", "throw", "dive", "tackle", "conk", "slide", "thud", "shove", "full", "wake", "catch", "pick", "land", "drop", "snow", "puff", "touchdown"].map((what) => [what, say(what)])), chat: (s) => { s.boss!.act = "watch"; return say("chat")(s); },
    ...Object.fromEntries([0, 1, 2, 3, 4].map((n) => [n ? `he rages, thing ${n}` : "he rages in the show", (s: GameState): GameEvent[] => { s.boss!.x.left = 4 - n; return say("rage")(s); }])),
    ...Object.fromEntries(["watch", "flat", "dizzy"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("cheese", a, PARTS), pos: [0, 0, 0] }; return []; }])), "somebody runs with the ball": (s) => { s.boss = { ...bossAt("cheese", "watch", PARTS), pos: [0, 0, 0] }; s.boss.parts![0].act = "held"; return []; },
    ...Object.fromEntries((["biscuit", "shove", "leap"] as const).map((k) => [`warning, ${k}`, (s: GameState): GameEvent[] => danger(0, k, 5).do(s) as GameEvent[]])),
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }], ...Object.fromEntries(["ball", "catch", "drop", "touchdown"].map((what) => [`the ball in the waves: ${what}`, (s: GameState): GameEvent[] => { s.boss = null; return say(what)(s); }])),
  },
};
