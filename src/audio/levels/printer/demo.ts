import { act, bossAt, catchOne, type Demo, type Item } from "../../lab/script.ts";
import type { GameEvent, GameState } from "../../../contract.ts";

const say = (what: string) => (s: GameState): GameEvent[] => [{ type: "boss", what, pos: s.boss?.pos ?? [0, 0, 4], stage: 1 }];
const PARTS = ["spool-0", "spool-1", "spool-2", "desk-0", "desk-1"];
/** Something that happens now, and what is then different. */
const does = (t: number, what: string, change?: (g: GameState) => void): Item => ({ t, do: (g) => { change?.(g); return say(what)(g); } });
const danger = (t: number, n: number): Item => ({ t, do: (g) => { const b = g.boss!, id = 900 + n; Object.assign(b, { act: "ribbon", t: 0, dur: 2 }); b.x.m0 = id; g.warnings.push({ id, shape: { kind: "line", to: [0, 0, 9], w: 2.4 }, pos: [0, 0, 2], t: 0, dur: 1.5 }); return [{ type: "warn", id }]; } });
export const demo: Demo = {
  boss: "printer", parts: PARTS, intro: ["enter", "spag", "noodle"],
  stage: (t, n, last) => [
    act(t + 0.05, "walk"), act(t + 1, "print", { t: 0, dur: 2.6 }), act(t + 3.6, "pop"), does(t + 3.7, "deal"), n === 2 ? does(t + 4.3, "toy") : does(t + 4.3, "made"), danger(t + 4.4, n), { t: t + 5.9, do: (g: GameState): GameEvent[] => { g.boss!.x.m0 = 0; return []; } }, act(t + 6.4, "still"),
    does(t + 6.6, "spool"), ...(n > 1 ? [does(t + 7.2, "clack"), { t: t + 7.4, do: (): GameEvent[] => [{ type: "kick", unit: 0 }] }, does(t + 7.7, "lid")] : []), does(t + 8.3, "load"), act(t + 8.32, "load"), act(t + 8.9, "spag", { t: 0, dur: 1.9 }), act(t + 10.4, "noodle"), { t: t + 11.6, do: () => [{ type: "kick", unit: 0 }] },
    { t: t + 11.9, do: (g: GameState): GameEvent[] => { g.boss!.act = "hurt"; return [{ type: "ballHit", unit: -1, pos: g.boss!.pos, row: 0 }]; } },
    ...(last ? [{ t: t + 13.1, do: (g: GameState): GameEvent[] => { const b = g.boss!; b.act = "dizzy"; return [{ type: "dizzy", unit: -1, pos: b.pos }, ...say("full")(g)]; } }, ...catchOne(t + 14, -1, "jail", false, -1).filter((i) => i.t > t + 15.6)]
      : [act(t + 13, "rev"), { t: t + 14.4, do: (g: GameState) => { Object.assign(g.boss!, { act: "still", stage: n + 1 }); } }]),
  ],
  silent: ["deal", "spool", "slip", "load", "toy", "ribbon"], // the spools and the ducks belong to the lab, and the band begins with its warning
  contacts: ["pad.bounce", "printer.pat", "printer.hurt", "printer.noodled", "noodles.burst", "power.printer.land", "power.printer.hit"],
  moments: {
    ...Object.fromEntries(["enter", "pop", "made", "toy", "pat", "clack", "lid", "shut", "yum", "spag", "noodle", "free", "rev", "full", "wake", "deal", "spool", "slip", "load", "duck", "noodles"].map((what) => [what, say(what)])), chat: (s) => { s.boss!.act = "still"; return say("chat")(s); }, "the band flies": say("shoots"),
    ...Object.fromEntries([1, 3].map((n) => [`hurt, stage ${n}`, (s: GameState): GameEvent[] => { s.boss!.stage = n; return say("hurt")(s); }])),
    ...Object.fromEntries(["still", "walk", "print", "spag", "noodle", "dizzy"].map((a) => [`stays ${a}`, (s: GameState): GameEvent[] => { s.boss = { ...bossAt("printer", a, PARTS), pos: [0, 0, 0], t: 1.5, dur: 4 }; return []; }])),
    "warning, the band": (s) => danger(0, 5).do(s) as GameEvent[],
    bounce: () => [{ type: "bounce", pos: [0, 0, 4] }], ...Object.fromEntries(["deal", "spool", "load", "noodles", "duck"].map((what) => [`the desks in the waves: ${what}`, (s: GameState): GameEvent[] => { s.boss = null; return say(what)(s); }])),
  },
};
