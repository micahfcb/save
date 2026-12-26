import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
/** One planet goes round him and into his mouth. */
const feed = (t: number, n: number): Item[] => [{ t, do: () => [{ type: "kick", unit: 0 }] }, tells(t + 0.15, "kicked"), tells(t + 0.9, "orbit"), tells(t + 1.8, "taste", (b) => { b.x.fed = n; })];
const attack = (t: number, id: number, how: "breathe" | "aim" | "hot"): Item[] => [
  ...(how === "hot" ? [tells(t - 0.02, "ouch")] : []), warn(t, id, how, how === "breathe", 1.7, "m0"), tells(t + 1.72, how === "breathe" ? "gulp" : "spit", (b) => { b.act = how === "breathe" ? "gulp" : "spit"; b.x.m0 = 0; }), act(t + 2.3, "rest"), act(t + 3.6, "hungry"),
];
export const demo: Demo = {
  boss: "blackhole", parts: ["p0", "p1", "p2", "p3", "p4", "p5"], intro: ["enter", "full", "burp"],
  stage: (from, n, last) => { const t = last ? from - 2.6 : from; return [ // in the last one a planet is in his belly already
    { t: from + 0.05, do: (g) => { Object.assign(g.boss!, { act: "hungry" }); Object.assign(g.boss!.x, { belts: 4 - n, fed: last ? 1 : 0, pull: 1 }); } },
    ...(last ? [tells(from + 0.6, "shell")] : feed(t + 1.2, 1)), ...attack(t + 4, 900 + n, n === 2 ? "hot" : n === 3 ? "aim" : "breathe"), ...feed(t + 8.2, 2), ...feed(t + 11, 3), act(t + 13, "full"), act(t + 13.7, "burp"),
    ...(last ? [{ t: t + 14.8, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("woozy")(g)]; } }, ...catchOne(t + 16.2, -1, "jail", false, -1).filter((i) => i.t > t + 17.8)]
      : [act(t + 14.8, "woozy"), { t: t + 16.2, do: (): GameEvent[] => [{ type: "kick", unit: 0 }] }, { t: t + 16.5, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "pop"; b.x.belts = 3 - n; return [{ type: "ballHit", unit: -1, pos: b.pos, row: 0 }]; } }, { t: t + 18, do: (g: GameState) => { Object.assign(g.boss!, { act: "hungry", stage: n + 1 }); } }]),
  ]; },
  silent: ["feast", "hungry", "breathe", "aim", "hot"], // the planets, the pull and the three warnings are heard
  contacts: ["drum.float", "planet.kick", "moon.cracks", "hole.ouch", "hole.belt", "hole.spits", "hole.pat", "power.blackhole.land"],
  moments: {
    ...Object.fromEntries(["enter", "kicked", "loose", "shell", "orbit", "taste", "ouch", "gulp", "spit", "ball", "melt", "full", "burp", "rest", "wake", "pat", "grown"].map((what) => [what, (s: GameState): GameEvent[] => { s.boss!.x.fed = 2; return say(what)(s); }])),
    ...Object.fromEntries([2, 1].map((belts) => [`pop, ${belts} left`, (s: GameState): GameEvent[] => { s.boss!.x.belts = belts; return say("pop")(s); }])),
    "small and dizzy": (s) => { s.boss!.act = "dizzy"; return say("woozy")(s); },
    ...Object.fromEntries([["hungry", 0], ["hungry", 3], ["woozy", 3]].map(([a, fed]) => [`stays ${a}, ${fed} in`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("blackhole", a as string), pos: [0, 0, 0] }; Object.assign(s.boss.x, { fed, pull: 1 }); return []; }])),
    ...Object.fromEntries(["breathe", "aim", "hot"].map((a) => [`warning, ${a}`, (s: GameState): GameEvent[] => { s.boss!.act = a; s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: 1.7, shape: a === "breathe" ? { kind: "ring", r: 5 } : { kind: "line", to: [0, 0, 8], w: 2 } }); return [{ type: "warn", id: 5 }]; }])),
    drum: () => [{ type: "bounce", pos: [0, 0, 4] }], "a planet in the waves": () => [{ type: "propOff", id: "cup-1", pos: [0, 0, 4] }], "a new planet": () => [{ type: "propOn", id: "cup-1", pos: [0, 0, 4] }], "an empty cup": () => [{ type: "pepperSwing", id: "cup-1", pos: [0, 0, 4] }],
  },
};
