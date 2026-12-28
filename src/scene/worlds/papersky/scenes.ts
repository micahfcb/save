/** Staged moments of Paper Sky for the test page: `await shot("circle", "name")`. */
import type { GameState, V3 } from "../../../contract.ts";
import { BOARDS, FANS } from "../../../worlds/papersky.ts";

type Base = (pos: V3, heading: number) => GameState;
type More = { pos?: V3; x?: Record<string, number>; hero?: V3; turn?: number; stage?: number; board?: number; on?: [number, number]; second?: boolean };
const him = (act: string, t: number, dur: number, more: More = {}) => (base: Base): GameState => {
  const s = base(more.hero ?? [0, 0.9, 9], 0), board = more.board ?? 0, on = more.on ?? [BOARDS[board].want[0], Math.max(0, BOARDS[board].want[1])], b = BOARDS[board]; s.phase = "boss"; s.units = s.units.filter((u) => u.side === "hero"); s.units[1].pos = [-3.6, 0.9, 10]; s.units[2].pos = [-7, 0.9, 6]; s.units[3].pos = [8, 0.9, 6];
  s.props.forEach((p, i) => { if (i < FANS.length) { p.on = on[i]; p.left = 1; p.cool = i && !(more.second ?? board === 2) ? 0 : 1; } else { p.on = i - FANS.length === board ? 1 : 0; p.left = p.on; } }); const dx = Math.sin(b.heading), dz = -Math.cos(b.heading);
  s.boss = { id: "glider", pos: more.pos ?? [b.pos[0] + dx * 2.35, 2.1, b.pos[2] + dz * 2.35], vel: [0, 0, 0], heading: more.turn ?? (more.pos ? Math.PI : b.heading + Math.PI), stage: more.stage ?? 1, act, t, dur, size: 1, solid: 1, x: { left: 4 - (more.stage ?? 1), form: (more.stage ?? 1) - 1, demo: 0, roll: 0, leg: 0, phi: 0, tx: s.units[0].pos[0], tz: s.units[0].pos[2], ...more.x } }; return s;
};
const MID: V3 = [0, 2.1, 4];
export const scenes: Record<string, (base: Base) => GameState> = {
  sheet: him("enter", 0.5, 2.3, { pos: [0, 4.4, -2] }), folding: him("enter", 1.35, 2.3, { pos: [0, 2.8, -2] }), ready: him("enter", 2.2, 2.3, { pos: [0, 2.6, -2] }), buzz: him("buzz", 0.5, 1.2, { pos: [1, 4, 4] }),
  circle: him("circle", 1, 0, { pos: [3.8, 2.2, 2.8], turn: 3.9, on: [1, 0] }), circle2: him("circle", 1, 0, { pos: [3.8, 2.2, 2.8], turn: 3.9, stage: 2, board: 2, on: [0, 1] }), circle3: him("circle", 1, 0, { pos: [3.8, 2.2, 2.8], turn: 3.9, stage: 3, board: 1, on: [2, 0] }),
  aim: him("aim", 0.9, 1.6, { pos: [-3, 3.2, 1], turn: 2.8 }), swoop: him("swoop", 0.3, 0.7, { pos: MID }), blown: him("blown", 0.3, 0.6, { pos: [-4, 2.1, -5], turn: 5.5 }), loopy: him("loopy", 0.6, 1.3, { pos: MID }), stuck: him("stuck", 0.9, 6), stuck2: him("stuck", 0.9, 6, { stage: 2, board: 2 }), stuck3: him("stuck", 0.9, 6, { stage: 3, board: 1 }),
  hit: him("hit", 0.3, 2.2), flat: him("hit", 1.05, 2.2, { pos: [-2, 3.6, -3], turn: 3.1 }), crumple: him("crumple", 0.65, 1.1, { pos: [-4, 1.6, -5], stage: 3, x: { left: 0 } }), dizzy: him("dizzy", 1, 7, { pos: [0, 0, 3], stage: 3, x: { left: 0 } }),
  chain: him("circle", 1, 0, { pos: [0, 2, 60], board: 2, second: true }), photo: him("stuck", 0.9, 6, { board: 0 }),
};
