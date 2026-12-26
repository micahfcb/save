/** Staged moments of the Banner Castle for the test page: `await shot("hid", "name")`. Each act of King Stripes for itself. */
import type { GameState, V3 } from "../../../contract.ts";
import { HANGS } from "../../../worlds/tapestry.ts";

type Base = (pos: V3, heading: number) => GameState;
const him = (act: string, t: number, dur: number, more: { at?: number; pos?: V3; x?: Record<string, number>; hero?: V3; turn?: number; stage?: number; down?: number[]; full?: number[]; half?: number } = {}) => (base: Base): GameState => {
  const s = base(more.hero ?? [0, 0.9, 6], 0), h = HANGS[more.at ?? 3], down = more.down ?? [1, 2, 3, 4]; s.phase = "boss"; s.units = s.units.filter((u) => u.side === "hero"); s.units[1].pos = [-4.6, 0.9, 7]; s.units[2].pos = [-7, 0.9, 4]; s.units[3].pos = [9, 0.9, 4];
  s.props.forEach((p, i) => { p.on = down.includes(i) ? 0 : 1; p.left = more.full?.includes(i) ? 1 : 0; }); if (more.half) s.props[more.at ?? 3].on = more.half;
  s.boss = { id: "crest", pos: more.pos ?? h.stand, vel: [0, 0, 0], heading: more.turn ?? (more.pos ? Math.PI : h.heading), stage: more.stage ?? 1, act, t, dur, size: 1, solid: 1, x: { left: 3, at: more.at ?? 3, hide: 0, clue: 0, pants: 0, demo: 0, laugh: 0, tx: s.units[0].pos[0], tz: s.units[0].pos[2], ...more.x } }; return s;
};
const MID: V3 = [0, 0, -3];
export const scenes: Record<string, (base: Base) => GameState> = {
  enter: him("enter", 1.1, 1.5, { pos: [0, 0, -5] }), twirl: him("twirl", 0.5, 1, { pos: MID }), sneak: him("sneak", 0.5, 1.2, { pos: MID }), tiptoe: him("sneak", 0.5, 1.2, { pos: MID, x: { hide: 1 }, stage: 2 }),
  hid: him("hid", 1, 0, { x: { hide: 1 } }), taps: him("hid", 3, 0, { x: { hide: 1, clue: 1 }, full: [1] }), looks: him("hid", 5, 0, { x: { hide: 1, clue: 2 } }), pants: him("hid", 5, 0, { x: { hide: 1, clue: 1, pants: 1 } }), crouch: him("crouch", 0.9, 1.6, { x: { hide: 1, clue: 2 } }), charge: him("charge", 0.25, 0.5, { pos: MID }), skid: him("skid", 0.5, 1, { pos: MID }),
  opening: him("found", 0.2, 5.5, { half: 0.5 }), found: him("found", 1.4, 5.5, { down: [1, 2, 4] }), huff: him("huff", 0.3, 0.6, { pos: MID }), ruffled: him("ruffled", 0.3, 1.5, { down: [1, 2, 4], x: { left: 2 } }), dizzy: him("dizzy", 1, 7, { pos: MID, x: { left: 0 }, stage: 3 }),
  photo: him("hid", 3, 0, { at: 3, down: [0, 1, 2, 3, 4, 5], x: { hide: 1, clue: 1 }, full: [1] }),
  banners: him("sneak", 0.5, 1.2, { pos: [0, 0, 60], hero: [-7, 0.9, -1], full: [1] }),
};
