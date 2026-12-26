import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { Boss, GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
const PARTS = ["magnet", "pedal-0", "pedal-1", "hat"];
const magnet = (b: Boss, a: string, high = 5.4) => { b.parts![0].act = a; b.parts![0].pos[1] = high; };
/** He is under the magnet, and somebody kicks the pedal. */
const lure = (t: number): Item[] => [act(t, "drive"), tells(t + 1.2, "feel", (b) => magnet(b, "feel")), { t: t + 1.9, do: () => [{ type: "kick", unit: 0 }] }, tells(t + 2.2, "press", (b) => magnet(b, "drop")), tells(t + 2.58, "clamp", (b) => magnet(b, "clang", 2.1))];
/** He hangs there, and the ball comes. */
const hang = (t: number): Item[] => [...lure(t), tells(t + 2.6, "hang", (b) => { magnet(b, "hold"); b.act = "held"; }), { t: t + 4.6, do: () => [{ type: "kick", unit: 0 }] }, { t: t + 4.9, do: (g) => { const b = g.boss!; b.act = "hurt"; magnet(b, "up", 2); return [{ type: "ballHit", unit: -1, pos: b.pos, row: 0 }]; } }, tells(t + 5.3, "thud"), { t: t + 5.7, do: (g) => { magnet(g.boss!, "swing"); } }];
export const demo: Demo = {
  boss: "digger", parts: PARTS, intro: ["enter", "drive", "held"],
  stage: (t, n, last) => [
    { t: t + 0.05, do: (g) => { g.boss!.act = "still"; magnet(g.boss!, "swing"); } },
    ...(last ? [...lure(t + 0.4), tells(t + 3, "bonk", (b) => { b.act = "bonk"; magnet(b, "up", 2); }), { t: t + 3.9, do: (g: GameState) => { magnet(g.boss!, "swing"); } }, tells(t + 5, "hat", (b) => { b.act = "bare"; }), ...hang(t + 6.4), { t: t + 12.4, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 14.2, -1, "jail", false, -1).filter((i) => i.t > t + 15.8)]
      : [act(t + 0.5, "drive"), warn(t + 2.4, 900 + n, n === 2 ? "dump" : "scoop", true, 1.6, "m0"), { t: t + 4, do: (g: GameState): GameEvent[] => { g.boss!.x.m0 = 0; return n === 2 ? say("splat")(g) : []; } }, act(t + 4.5, "munch"), act(t + 5.9, "still"), act(t + 6.4, "drive"), tells(t + 7.6, "pat"), ...hang(t + 10), act(t + 16, "rev", { stage: n + 1 }), act(t + 17.4, "still"), act(t + 18, "drive")]),
  ],
  silent: ["dump", "feel", "press", "clamp", "clang"], // the warning is heard, and the magnet, which belongs to the place
  contacts: ["sand.bounce", "pedal.down", "magnet.clamps", "digger.pat", "digger.hit", "digger.bonks", "power.digger.land", "power.digger.hit"],
  moments: {
    ...Object.fromEntries(["enter", "splat", "munch", "hang", "loose", "thud", "bonk", "hat", "rev", "full", "wake", "pat"].map((what) => [what, say(what)])), chat: (s) => { s.boss!.act = "drive"; return say("chat")(s); },
    ...Object.fromEntries([1, 3].map((n) => [`hurt, stage ${n}`, (s: GameState): GameEvent[] => { s.boss!.stage = n; return say("hurt")(s); }])),
    ...Object.fromEntries(["still", "drive", "held", "bonk", "dizzy"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("digger", a, PARTS), pos: [0, 0, 0] }; return []; }])),
    ...Object.fromEntries(["scoop", "dump"].map((a) => [`warning, ${a}`, (s: GameState): GameEvent[] => { s.boss!.act = a; s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, 4], t: 0, dur: 1.6, shape: { kind: "ring", r: 2.4 } }); return [{ type: "warn", id: 5 }]; }])),
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }], ...Object.fromEntries(["feel", "press", "clamp", "clang"].map((what) => [`magnet: ${what}`, (s: GameState): GameEvent[] => { s.boss = null; return say(what)(s); }])),
    ...Object.fromEntries(["feel", "up"].map((a) => [`magnet stays ${a}`, (s: GameState): GameEvent[] => { s.boss = null; s.idea = { x: {}, parts: bossAt("digger", "", PARTS).parts! }; Object.assign(s.idea.parts[0], { act: a, pos: [0, 3, 4] }); return []; }])),
  },
};
