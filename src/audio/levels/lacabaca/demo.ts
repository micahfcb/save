import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";
import { STEP } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }], IDS = ["la", "ca", "ba", "ka"];
/** He sings `n` words of `beat` seconds. His clock has to run, because the words follow it. */
const song = (t: number, n: number, beat: number): Item[] => [
  { t, do: (g) => { const b = g.boss!; b.act = "sing"; b.t = 0; Object.assign(b.x, { beat, tone: -1 }); } },
  ...Array.from({ length: Math.ceil((0.35 + n * beat) / STEP) }, (_, i): Item => ({ t: t + i * STEP, do: (g) => { const b = g.boss!, k = Math.floor((i * STEP - 0.35) / beat); b.t = i * STEP; const now = b.t < 0.35 || k >= n ? -1 : k; if (now !== b.x.tone) { b.x.tone = now; if (now >= 0) return say("tone")(g); } } })),
  { t: t + 0.36 + n * beat, do: (g) => { const b = g.boss!; b.act = "listen"; b.x.tone = -1; } },
];
const answer = (t: number, i: number): Item[] => [{ t, do: (g) => { const p = g.boss!.parts![i]; p.act = "good"; p.t = 0; return say("right")(g); } }, { t: t + 0.7, do: (g) => { g.boss!.parts![i].act = "rest"; } }];
export const demo: Demo = {
  boss: "lacabaca", parts: IDS, intro: ["enter", "listen", "jig"],
  stage: (t, n, last) => {
    const words = n + 1, end = t + 1.6 + 0.4 + words * 0.9; return [
      { t: t + 0.05, do: (g) => { g.boss!.act = "still"; g.boss!.x.left = 4 - n; g.boss!.x.tone = -1; } }, ...song(t + 1.2, words, 0.9), ...Array.from({ length: words }, (_, i) => answer(end + 0.3 + i * 0.9, i)).flat(), tells(end + 0.32 + words * 0.9, "done", (b) => { b.act = "jig"; }), act(end + 2 + words * 0.9, "woozy"), tells(end + 2.02 + words * 0.9, "giddy"),
      { t: end + 2.9 + words * 0.9, do: () => [{ type: "kick", unit: 0 }] }, { t: end + 3.2 + words * 0.9, do: (g) => { const b = g.boss!; b.act = "toot"; b.x.left = 3 - n; return [{ type: "ballHit", unit: -1, pos: b.pos, row: 0 }]; } },
      ...(last ? [{ t: t + 13.6, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [...say("pack")(g), { type: "dizzy", unit: -1, pos: b.pos }]; } }, tells(t + 14.4, "full"), ...catchOne(t + 14.2, -1, "jail", false, -1).filter((i) => i.t > t + 15.8)]
        : [act(t + 13, "still"), warn(t + 14, 900 + n, "rev", false, 1.7, "m0"), tells(t + 15.7, "drive", (b) => { b.act = "drive"; b.x.m0 = 0; }), act(t + 17.2, "leap"), act(t + 18.2, "listen"), tells(t + 18.8, "wrong", (b) => { b.act = "wrong"; }), tells(t + 18.85, "laugh"), act(t + 20, "still"), { t: t + 20.6, do: (g: GameState) => { g.boss!.stage = n + 1; } }]),
    ];
  },
  silent: ["tone", "listen", "rev"], // the words and the tones are beds, and the warning is his
  contacts: ["chime.bounce", "pad.skin", "answer.right", "answer.wrong", "song.done", "horn.off", "bus.pat", "power.lacabaca.land"],
  moments: {
    ...Object.fromEntries(["enter", "sing", "right", "wrong", "laugh", "mute", "hop", "done", "giddy", "drive", "leap", "pack", "full", "wake", "pat"].map((what) => [what, say(what)])),
    ...Object.fromEntries([2, 0].map((left) => [`toot, ${left} left`, (s: GameState): GameEvent[] => { s.boss!.x.left = left; return say("toot")(s); }])),
    ...Object.fromEntries(IDS.map((id, i) => [`he sings ${id}`, (s: GameState): GameEvent[] => { s.boss = bossAt("lacabaca", "sing", IDS); s.boss.t = 0.35; Object.assign(s.boss.x, { tone: i, beat: 9 }); return []; }])),
    ...Object.fromEntries(IDS.map((id, i) => [`pad ${id}`, (s: GameState): GameEvent[] => { s.boss = null; s.idea = { x: {}, parts: bossAt("lacabaca", "", IDS).parts! }; Object.assign(s.idea.parts[i], { act: "good", t: 0, pos: [0, 0, 4] }); return say("tone")(s); }])),
    ...Object.fromEntries(["still", "jig", "woozy"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("lacabaca", a, IDS), pos: [0, 0, 0] }; s.boss.x.tone = -1; return []; }])),
    warning: (s) => { s.boss!.act = "rev"; s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, -6], t: 0, dur: 1.7, shape: { kind: "line", to: [0, 0, 8], w: 3.7 } }); return [{ type: "warn", id: 5 }]; },
    glockenspiel: () => [{ type: "bounce", pos: [0, 0, 4] }],
  },
};
