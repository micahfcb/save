import { act, bossAt, catchOne, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
const PARTS = ["lamp0", "lamp1", "tab", "star0", "star1", "star2"];
/** Something that happens now, and what is then different. */
const does = (t: number, what: string, change?: (g: GameState) => void): Item => ({ t, do: (g) => { change?.(g); return say(what)(g); } });
const danger = (t: number, k: "breathe" | "crouch", n: number): Item => ({ t, do: (g) => { const b = g.boss!, id = 900 + n; b.act = k; b.x.m0 = id; g.warnings.push({ id, shape: k === "crouch" ? { kind: "ring", r: 2.2 } : { kind: "line", to: [0, 0, 8], w: 3 }, pos: [0, 0, 3], t: 0, dur: 1.75 }); return [{ type: "warn", id }]; } });
const hit = (t: number, a: "hurt" | "puff", change?: (g: GameState) => void): Item[] => [{ t: t - 0.3, do: () => [{ type: "kick", unit: 0 }] }, { t, do: (g) => { change?.(g); g.boss!.act = a; return [{ type: "ballHit", unit: -1, pos: g.boss!.pos, row: 0 }]; } }];
export const demo: Demo = {
  boss: "bigbang", parts: PARTS, intro: ["enter", "burst", "still"],
  stage: (t, n, last) => [
    act(t + 0.05, "roam"), danger(t + 0.6, n === 2 ? "breathe" : "crouch", n), ...(n === 2 ? [act(t + 2.35, "shout")] : [act(t + 2.35, "jump"), act(t + 3.1, "thud")]), act(t + 4, "roam"), does(t + 4.1, "land"),
    ...(n === 1 ? [does(t + 6, "lamp"), does(t + 7.4, "lamp")] : n === 2 ? [act(t + 5.8, "pose"), does(t + 7.5, "tab")] : [0, 1, 2, 3, 4].map((i) => does(t + 5.6 + 0.35 * i, "rub")).concat(does(t + 7.4, "star"))), act(t + 7.52, "caught"), act(t + 8.8, "stun"), ...hit(t + 10.2, "hurt"),
    ...(last ? [...[3, 2, 1, 0].flatMap((air, i) => [act(t + 11 + 0.9 * i, "huge"), ...hit(t + 11.5 + 0.9 * i, "puff", (g) => { g.boss!.x.air = air; })]), { t: t + 15, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 14.2, -1, "jail", false, -1).filter((i) => i.t > t + 15.8)]
      : [act(t + 11.4, "burst"), { t: t + 13.5, do: (g: GameState) => { Object.assign(g.boss!, { act: "roam", stage: n + 1 }); } }]),
  ],
  contacts: ["piece.bounce", "bigbang.hit", "bigbang.thuds", "bigbang.deflates", "seed.pops", "power.bigbang.land", "power.bigbang.hit"],
  moments: {
    ...Object.fromEntries(["enter", "dot", "burst", "land", "shout", "jump", "thud", "pose", "laugh", "lamp", "out", "sputter", "tab", "snap", "rub", "star", "caught", "stun", "free", "swell", "full", "wake", "end"].map((what) => [what, say(what)])), chat: (s) => { s.boss!.act = "roam"; return say("chat")(s); },
    ...Object.fromEntries([1, 3].map((n) => [`hurt, stage ${n}`, (s: GameState): GameEvent[] => { s.boss!.stage = n; return say("hurt")(s); }])), ...Object.fromEntries([3, 0].map((n) => [`puff, ${n} left`, (s: GameState): GameEvent[] => { s.boss!.x.air = n; return say("puff")(s); }])),
    ...Object.fromEntries(["roam", "stun", "huge", "dizzy"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("bigbang", a, PARTS), pos: [0, 0, 0] }; return []; }])),
    ...Object.fromEntries((["breathe", "crouch"] as const).map((k) => [`warning, ${k}`, (s: GameState): GameEvent[] => danger(0, k, 5).do(s) as GameEvent[]])),
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }], ...Object.fromEntries(["seed", "pop", "tumble"].map((what) => [`a seed in the waves: ${what}`, (s: GameState): GameEvent[] => { s.boss = null; return say(what)(s); }])),
  },
};
