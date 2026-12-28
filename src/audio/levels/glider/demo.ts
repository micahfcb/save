import { act, bossAt, catchOne, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
const PARTS: NonNullable<Demo["parts"]> = [];
/** Something that happens now, and what is then different. */
const does = (t: number, what: string, change?: (g: GameState) => void): Item => ({ t, do: (g) => { change?.(g); return say(what)(g); } });
/** The state changes, and the sound of it comes from the state. */
const now = (t: number, change: (g: GameState) => void): Item => ({ t, do: (g) => { change(g); return []; } });
const kick = (t: number): Item => ({ t, do: () => [{ type: "kick", unit: 0 }] });
const lands = (t: number, a: string, change?: (g: GameState) => void): Item => ({ t, do: (g) => { change?.(g); g.boss!.act = a; return [{ type: "ballHit", unit: -1, pos: g.boss!.pos, row: 0 }]; } });
const LINE = { kind: "line", to: [0, 0, 9] as [number, number, number], w: 2 } as const, RING = { kind: "ring", r: 2.2 } as const, WARN = { aim: { shape: LINE, dur: 1.45, x: "m0" } } as const;
const danger = (t: number, k: keyof typeof WARN, n: number): Item => ({ t, do: (g) => { const b = g.boss!, id = 900 + n, w = WARN[k], shape = w.shape.kind === "line" ? { ...w.shape, to: [0, 0, 9] as [number, number, number] } : { ...w.shape }; Object.assign(b, { act: k, t: 0, dur: w.dur }); b.x[w.x] = id; g.warnings.push({ id, shape, pos: [0, 0, 3], t: 0, dur: w.dur }); return [{ type: "warn", id }]; } });
export const demo: Demo = {
  boss: "glider", parts: PARTS, intro: ["enter", "circle", "circle"],
  stage: (t, n, last) => [
    now(t + 0.05, (g) => { Object.assign(g.boss!, { act: "circle" }); g.boss!.x.form = n - 1; }), danger(t + 1, "aim", n), act(t + 2.45, "swoop"), does(t + 3, "over"), act(t + 3.1, "climb"), act(t + 4.2, "circle"), kick(t + 4.6), does(t + 4.9, n === 2 ? "dodge" : "click"),
    does(t + 6.4, "click"), does(t + 7.6, "aimed"), act(t + 8.4, "blown"), ...(n === 2 ? [does(t + 9, "relay")] : []), act(t + 9.6, "stuck"), kick(t + 10.8), lands(t + 11.1, last ? "crumple" : "hit", (g) => { g.boss!.x.left = 3 - n; }), does(t + 11.12, last ? "bare" : "crease"), ...(last ? [] : [does(t + 12.2, "refold")]),
    ...(last ? [{ t: t + 13, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 14.2, -1, "jail", false, -1).filter((i) => i.t > t + 15.8)] : [now(t + 13.4, (g) => { Object.assign(g.boss!, { act: "climb", stage: n + 1 }); })]),
  ],
  silent: ["click", "aimed", "circle", "hit", "swoop", "aim", "hop", "teach"], // these belong to the place, or their act has the sound
  contacts: ["cloud.bounce", "fan.turns", "cork.sticks", "glider.sticks", "glider.unfolds", "power.glider.hit"],
  moments: {
    ...Object.fromEntries(["enter", "sheet", "fold", "ready", "buzz", "climb", "blown", "relay", "stuck", "loopy", "dodge", "pop", "swoop", "over", "refold", "crumple", "hop", "full", "wake", "click", "aimed"].map((what) => [what, say(what)])),
    ...Object.fromEntries([1, 3].map((n) => [`crease ${n} is gone`, (s: GameState): GameEvent[] => { s.boss!.x.left = 3 - n; return say(n === 3 ? "bare" : "crease")(s); }])), chat: (s) => { s.boss!.act = "circle"; return say("chat")(s); },
    ...Object.fromEntries(["circle", "stuck", "dizzy"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("glider", a, PARTS), pos: [0, 0, 0], t: 1.5, dur: 4 }; return []; }])),
    ...Object.fromEntries((["aim"] as const).map((k) => [`warning, ${k}`, (s: GameState): GameEvent[] => danger(0, k, 5).do(s) as GameEvent[]])),
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }], ...Object.fromEntries(["click", "aimed", "whoosh", "splat"].map((what) => [`in the waves: ${what}`, (s: GameState): GameEvent[] => { s.boss = null; return say(what)(s); }])),
  },
};
