import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
const PARTS = ["s0", "s1", "s2"], q = (i: number) => (g: GameState) => (g.boss!.parts?.[i].pos ?? [0, 0, 0]) as [number, number, number];
/** Something that a speaker does. */
const box = (t: number, what: string, i: number, change?: (g: GameState) => void): Item => ({ t, do: (g) => { change?.(g); return [{ type: "boss", what, pos: q(i)(g), stage: 1 }]; } });
const danger = (t: number, a: "breath" | "aim", n: number): Item => ({ t, do: (g) => { const b = g.boss!, id = 900 + n; b.act = a; Object.assign(b.x, { m0: id, n: Math.min(3, b.stage), open: 0, show: 0 }); g.warnings.push({ id, shape: { kind: "line", to: [0, 0, 8], w: 2.4 }, pos: [0, 0, 2], t: 0, dur: a === "aim" ? 1.7 : 1.9 }); return [{ type: "warn", id }]; } });
export const demo: Demo = {
  boss: "rocker", parts: PARTS, intro: ["enter", "wake", "strut"],
  stage: (t, n, last) => [
    act(t + 0.05, "strut"), danger(t + 1, "breath", n), act(t + 3, "roar"), box(t + 3.7, "wind", 0), act(t + 4.4, "laugh"), { t: t + 5.2, do: () => [{ type: "kick", unit: 0 }] }, box(t + 5.5, "turn", 0),
    ...(n === 1 ? [danger(t + 6.4, "aim", 4), act(t + 8.1, "slide"), act(t + 8.7, "back")] : [box(t + 6.4, "right", 0), box(t + 6.9, "push", 0, (g) => { Object.assign(g.boss!.x, { pushAt: 0, push: 0.4 }); }), box(t + 8.2, "pushed", 0, (g) => { Object.assign(g.boss!.x, { pushAt: -1, push: 0 }); })]),
    ...Array.from({ length: n }, (_, i) => [box(t + 9 + 0.5 * i, "turn", i), box(t + 9.35 + 0.5 * i, "right", i)]).flat(), box(t + 9.36 + 0.5 * (n - 1), "chain", n - 1, (g) => { Object.assign(g.boss!.x, { n, open: n }); }), act(t + 10.6, "roar"), act(t + 11.4, "blown"), act(t + 12.5, "dazed"), { t: t + 13.3, do: () => [{ type: "kick", unit: 0 }] }, { t: t + 13.6, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "hurt"; b.x.lost = n; return [{ type: "ballHit", unit: -1, pos: b.pos, row: 0 }, ...say("hurt")(g)]; } },
    ...(last ? [{ t: t + 14.5, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.6)]
      : [box(t + 14.9, "up", 0), { t: t + 15.6, do: (g: GameState) => { Object.assign(g.boss!, { act: "strut", stage: n + 1 }); } }]),
  ],
  silent: ["strut", "back", "turn", "right", "chain", "locked", "key", "aim"], // the lead guitar of the music is he, and the notes of the speakers and of the piano are played by the band of the place
  contacts: ["skin.bounce", "rocker.pat", "speaker.click", "speaker.knock", "speaker.booms", "speaker.blows", "rocker.blown", "rocker.glasses", "rocker.trousers", "rocker.wig", "power.rocker.land", "power.rocker.hit"],
  moments: {
    ...Object.fromEntries(["enter", "strut", "breath", "hold", "roar", "wind", "laugh", "turn", "right", "locked", "whirl", "pushed", "up", "blown", "dazed", "wake", "slide", "teach", "full", "strum"].map((what) => [what, say(what)])), chat: (s) => { s.boss!.act = "strut"; return say("chat")(s); },
    ...Object.fromEntries([1, 3].map((n) => [`the chain of ${n}`, (s: GameState): GameEvent[] => { s.boss!.x.n = n; return say("chain")(s); }])), ...Object.fromEntries([1, 2, 3].map((n) => [`he loses number ${n}`, (s: GameState): GameEvent[] => { s.boss!.x.lost = n; return say("hurt")(s); }])),
    ...Object.fromEntries(["dazed", "back", "dizzy"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("rocker", a, PARTS), pos: [0, 0, 0], t: 2 }; return []; }])), "somebody leans on a speaker": (s) => { s.boss = { ...bossAt("rocker", "strut", PARTS), pos: [0, 0, 0] }; Object.assign(s.boss.x, { pushAt: 0, push: 0.5 }); return []; },
    ...Object.fromEntries((["breath", "aim"] as const).map((a) => [`warning, ${a}`, (s: GameState): GameEvent[] => { s.boss!.act = a; s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: a === "aim" ? 1.7 : 1.9, shape: { kind: "line", to: [0, 0, 8], w: 2.4 } }); return [{ type: "warn", id: 5 }]; }])),
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }], "the piano in the floor": () => Array.from({ length: 8 }, (_, i): GameEvent => ({ type: "boss", what: "key", pos: [(i - 3.5) * 1.3, 0, 9.6], stage: 0 })), ...Object.fromEntries(["turn", "wind", "locked"].map((what) => [`the box in the waves: ${what}`, (s: GameState): GameEvent[] => { s.boss = null; return say(what)(s); }])),
  },
};
