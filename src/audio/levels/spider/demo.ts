import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
/** Somebody steps on the arrow, and he runs into the leg of the bed. */
const drive = (t: number, left: number): Item[] => [
  tells(t, "step", (b) => { b.act = "drive"; b.x.push = 0; }), tells(t + 0.9, "bump", (b) => { b.x.push = 1; }), { t: t + 1.4, do: (g) => { g.boss!.x.push = 0; } }, tells(t + 2.2, "bonk", (b) => { b.act = "flip"; }), act(t + 2.8, "back"),
  { t: t + 4.6, do: () => [{ type: "kick", unit: 0 }] }, { t: t + 4.9, do: (g) => { const b = g.boss!; b.act = "spring"; b.x.left = left; return [{ type: "ballHit", unit: -1, pos: b.pos, row: 0 }]; } },
];
export const demo: Demo = {
  boss: "spider", parts: ["pad"], intro: ["enter", "glare", "hiccup"],
  stage: (t, n, last) => [
    { t: t + 0.05, do: (g) => { g.boss!.act = "still"; g.boss!.x.left = last ? 2 : 5 - n; } },
    ...(last ? [] : [warn(t + 1, 900 + n, "crouch", true, 1.65, "m0"), act(t + 2.1, "pounce"), tells(t + 2.65, "thud", (b) => { b.act = "thud"; b.x.m0 = 0; }), act(t + 3.5, "hop"), act(t + 4.3, "still"), ...drive(t + 5.4, 4 - n), act(t + 11.6, "hop"), act(t + 12.4, "still"), tells(t + 13, "steal"), tells(t + 15, "back"), act(t + 16, "puzzled"), act(t + 18, "still"), { t: t + 20.5, do: (g: GameState) => { g.boss!.stage = n + 1; } }]),
    ...(last ? [...drive(t + 0.6, 1), act(t + 6.8, "still"), ...drive(t + 7, 0), act(t + 13, "unwind"), { t: t + 14.1, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 14.2, -1, "jail", false, -1).filter((i) => i.t > t + 15.8)] : []),
  ],
  silent: ["glare", "crouch"], // the ticking and the warning are heard
  contacts: ["pillow.bounce", "pad.down", "spider.bonk", "spider.spring", "spider.thud", "spider.pat", "pad.back", "truck.bumps", "power.spider.land"],
  moments: {
    ...Object.fromEntries(["enter", "land", "hiccup", "step", "puzzled", "bump", "bonk", "flip", "back", "unwind", "roll", "pounce", "thud", "hop", "steal", "pat", "full", "wake"].map((what) => [what, say(what)])),
    ...Object.fromEntries([3, 0].map((left) => [`spring, ${left} left`, (s: GameState): GameEvent[] => { s.boss!.x.left = left; return say("spring")(s); }])),
    ...Object.fromEntries(["drive", "still", "back"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("spider", a), pos: [0, 0, 0] }; s.boss.x.left = 3; return []; }])),
    warning: (s) => { s.boss!.act = "crouch"; s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: 1.65, shape: { kind: "ring", r: 2.5 } }); return [{ type: "warn", id: 5 }]; },
    pillow: (s) => { s.boss = null; return [{ type: "bounce", pos: [0, 0, 4] }]; }, "the truck drives": (s) => { s.boss = null; s.idea = { x: { speed: 10 }, parts: [{ id: "truck", pos: [0, 0, 4], heading: 0, act: "drive", t: 0, dur: 0 }] }; return []; },
    "the truck bumps": (s) => { s.boss = null; s.idea = { x: { speed: 0 }, parts: [{ id: "truck", pos: [0, 0, 4], heading: 0, act: "still", t: 0, dur: 0 }] }; return [{ type: "bounce", pos: [0, 0, 4] }]; },
  },
};
