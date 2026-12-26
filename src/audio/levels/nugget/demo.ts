import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
const danger = (t: number, a: "aim" | "load", n: number): Item => ({ t, do: (g) => { const b = g.boss!, id = 900 + n; b.act = a; b.x.m0 = id; g.warnings.push({ id, shape: a === "load" ? { kind: "ring", r: 2 } : { kind: "line", to: [0, 0, 7], w: 1.8 }, pos: a === "load" ? [0, 0, 3] : b.pos, t: 0, dur: 1.6 }); return [{ type: "warn", id }]; } });
export const demo: Demo = {
  boss: "nugget", parts: [], intro: ["enter", "tickle", "choo"],
  stage: (t, n, last) => [
    act(t + 0.05, "tickle"), act(t + 0.9, "choo"), tells(t + 1.7, "land"), tells(t + 1.9, "land"), act(t + 1.8, "trot"), tells(t + 2.8, "take"), tells(t + 3.6, "throw"), ...(n === 2 ? [tells(t + 4.1, "wrong"), act(t + 4.2, "giggle"), tells(t + 4.7, "spit"), tells(t + 5.4, "land")] : [tells(t + 4.1, "fits", (b) => { b.x.done = 1; }), tells(t + 4.9, "hop")]),
    danger(t + 5.6, last ? "load" : "aim", n), ...(last ? [tells(t + 6.5, "lob"), tells(t + 7.2, "splat"), act(t + 7.25, "trot")] : [act(t + 7.2, "charge"), act(t + 7.8, "stuck"), act(t + 9, "trot")]),
    tells(t + 9.2, "take"), tells(t + 9.7, "throw"), tells(t + 10.2, "fits", (b) => { b.x.done = 2; }), act(t + 10.7, "crumble"), act(t + 11.7, "bare"), { t: t + 12.8, do: () => [{ type: "kick", unit: 0 }] }, act(t + 13.1, "pop", {}, [{ type: "ballHit", unit: -1, pos: [0, 0, -6], row: 0 }]),
    ...(last ? [{ t: t + 14, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("woozy")(g)]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.6)]
      : [act(t + 14.2, "roll"), tells(t + 14.3, "up"), { t: t + 15.8, do: (g: GameState) => { g.boss!.stage = n + 1; } }]),
  ],
  silent: ["land", "take", "lost", "throw", "fits", "wrong", "spit", "up", "hop"], // crumbs and cups belong to the place
  contacts: ["jelly.bounce", "nugget.pat", "nugget.hit", "nugget.sticks", "nugget.sneezes", "nugget.splats", "nugget.lobs", "crumb.lands", "crumb.up", "cup.gulps", "cup.spits", "cup.peas", "pea.bonks", "power.nugget.hit"],
  moments: {
    ...Object.fromEntries(["enter", "rise", "brake", "proud", "tickle", "choo", "peek", "charge", "stuck", "lob", "splat", "giggle", "crumble", "bare", "roll", "woozy", "pat", "land", "take", "lost", "throw", "wrong", "spit", "up", "hop"].map((what) => [what, say(what)])), chat: (s) => { s.boss!.act = "trot"; return say("chat")(s); },
    ...Object.fromEntries([1, 4].map((n) => [`fits, number ${n}`, (s: GameState): GameEvent[] => { s.boss!.x.done = n; return say("fits")(s); }])), ...Object.fromEntries([1, 3].map((n) => [`kicked, stage ${n}`, (s: GameState): GameEvent[] => { s.boss!.stage = n; return say("pop")(s); }])),
    ...Object.fromEntries(["trot", "bare", "dizzy"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("nugget", a), pos: [0, 0, 0] }; return []; }])),
    ...Object.fromEntries((["aim", "load"] as const).map((a) => [`warning, ${a}`, (s: GameState): GameEvent[] => { s.boss!.act = a; s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: 1.6, shape: { kind: "ring", r: 2 } }); return [{ type: "warn", id: 5 }]; }])),
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }], ...Object.fromEntries(["peas", "bonk", "fits"].map((what) => [`in the waves: ${what}`, (s: GameState): GameEvent[] => { s.boss = null; return say(what)(s); }])),
  },
};
