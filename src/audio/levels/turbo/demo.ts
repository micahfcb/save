import { act, bossAt, catchOne, tells, warn, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }], SWITCHES = ["switch0", "switch1"];
const part = (t: number, i: number, to: string): Item => ({ t, do: (g) => { g.boss!.parts![i].act = to; } });
/** One lap in which somebody turns arrow `i`, and he lands on his roof. The kick comes 5.6 s after `t`. */
const lap = (t: number, i: number): Item[] => [
  part(t, i, "now"), tells(t + 1.6, "set", (b) => { b.parts![i].act = "set"; }), act(t + 2.4, "turnoff"), act(t + 3.2, i ? "wash" : "crash"), part(t + 3.2, i, "wait"), ...(i ? [tells(t + 4.4, "out")] : []), act(t + (i ? 5 : 4.1), "flat"),
  { t: t + 5.5, do: () => [{ type: "kick", unit: 0 }] }, { t: t + 5.8, do: (g) => { const b = g.boss!; b.act = "hit"; b.x.lost = b.stage; return [{ type: "ballHit", unit: -1, pos: b.pos, row: 0 }, ...say("hurt")(g)]; } },
];
const drives = (t: number, hold = 0): Item => ({ t, do: (g) => { const b = g.boss!; b.act = "lap"; b.x.hold = hold; b.x.v = 9; } });
export const demo: Demo = {
  boss: "turbo", parts: SWITCHES, intro: ["enter", "crash", "flat"],
  stage: (t, n, last) => [
    drives(t + 0.05, 1.5), tells(t + 0.08, "vroom"), drives(t + 1.6),
    ...(last ? [tells(t + 2.2, "ramp"), tells(t + 3, "jump"), tells(t + 3.8, "land"), ...lap(t + 5.4, 0), { t: t + 12.4, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.6)]
      : [tells(t + 2.4, "early"), tells(t + 3.6, "pass"), act(t + 5, "still"), warn(t + 5.02, 900 + n, "rev", false, 2, "m0"), tells(t + 7.02, "dash", (b) => { b.act = "dash"; b.x.m0 = 0; }), act(t + 8.2, "join"), drives(t + 9.2), ...(n > 1 ? [tells(t + 9.6, "guard")] : []), ...lap(t + 10.6, n > 1 ? 1 : 0), act(t + 17.6, "roll"), { t: t + 18.4, do: (g: GameState) => { Object.assign(g.boss!, { act: "back", stage: n + 1 }); } }, drives(t + 19.8)]),
  ],
  contacts: ["tires.bounce", "switch.set", "cart.knocks", "cart.flips", "turbo.crashes", "turbo.lies", "turbo.lands", "part.off", "turbo.pat", "power.turbo.hit"],
  moments: {
    ...Object.fromEntries(["enter", "vroom", "dash", "set", "early", "whirl", "guard", "pass", "jump", "land", "ramp", "turnoff", "crash", "wash", "out", "flat", "roll", "full", "wake", "pat"].map((what) => [what, say(what)])),
    ...Object.fromEntries([1, 3].map((n) => [`hurt, ${n} lost`, (s: GameState): GameEvent[] => { s.boss!.x.lost = n; return say("hurt")(s); }])),
    ...Object.fromEntries(([["drives", "lap", 0], ["roars", "lap", 9], ["lies", "flat", 0]] as const).map(([name, a, hold]) => [`stays, ${name}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("turbo", a, SWITCHES), pos: [0, 0, 0] }; Object.assign(s.boss.x, { hold, v: 9 }); return []; }])),
    ...Object.fromEntries(["set", "early", "cart", "boing"].map((what) => [`cart: ${what}`, (s: GameState): GameEvent[] => { s.boss = null; s.idea = { x: {}, parts: bossAt("turbo", "", ["switch0", "cart"]).parts! }; Object.assign(s.idea.parts[0], { act: "now" }); Object.assign(s.idea.parts[1], { act: "lap", pos: [0, 0, 4] }); return say(what)(s); }])),
    warning: (s) => { s.boss!.act = "rev"; s.boss!.x.m0 = 5; s.warnings.push({ id: 5, pos: [0, 0, -6], t: 0, dur: 2, shape: { kind: "line", to: [0, 0, 8], w: 2.4 } }); return [{ type: "warn", id: 5 }]; },
    tires: () => [{ type: "bounce", pos: [0, 0, 4] }],
  },
};
