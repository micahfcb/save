import { STEP, type V3 } from "../../contract.ts";
import { dirX, dirZ, hyp } from "../math.ts";
import { active, at, say } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const BOARDS: { pos: V3; heading: number }[] = [
  { pos: [-6.8, 0.38, -2], heading: 1.65 }, { pos: [6.8, 0.38, -1.6], heading: -1.65 },
  { pos: [0, 0.38, -8], heading: Math.PI },
];
const HALF = 1.6;

/** Kick into the front of a spring board. The rolling return can knock crooks down on its way. */
const banks: WaveIdea = {
  start(w, wave) {
    w.state.idea = { x: { banks: w.state.idea?.x.banks ?? 0 }, parts: BOARDS.slice(0, wave).map((p) => ({ ...p, pos: at(p.pos), id: "bank", act: "ready", t: 0, dur: 0 })) };
  },
  step(w) {
    for (const p of w.state.idea!.parts!) {
      p.t += STEP;
      if (p.act === "hit" && p.t >= p.dur) Object.assign(p, { act: "ready", t: 0, dur: 0 });
    }
  },
  ball(w, x, z, tx, tz) {
    const idea = w.state.idea!, ball = w.state.ball;
    for (let i = 0; i < idea.parts!.length; i++) {
      const p = idea.parts![i], last = "kick" + i;
      if (idea.x[last] === w.kick.id) continue;
      const nx = dirX(p.heading), nz = dirZ(p.heading);
      const start = (x - p.pos[0]) * nx + (z - p.pos[2]) * nz;
      const end = (tx - p.pos[0]) * nx + (tz - p.pos[2]) * nz;
      if (start <= 0 || end > 0) continue;
      const k = start / (start - end), cx = x + (tx - x) * k, cz = z + (tz - z) * k;
      if (Math.abs((cx - p.pos[0]) * nz - (cz - p.pos[2]) * nx) > HALF) continue;
      const dot = ball.vel[0] * nx + ball.vel[2] * nz;
      ball.vel[0] -= 2 * dot * nx;
      ball.vel[2] -= 2 * dot * nz;
      ball.pos[0] = cx + nx * 0.02;
      ball.pos[2] = cz + nz * 0.02;
      idea.x[last] = w.kick.id;
      idea.x.banks++;
      Object.assign(p, { act: "hit", t: 0, dur: 0.4 });
      say(w, { type: "ballBounce", pos: at(ball.pos) });
      say(w, { type: "boss", what: "bank", pos: at(ball.pos), stage: 0 });
      return "through";
    }
    return null;
  },
  hint(w) {
    const idea = w.state.idea!, p = idea.parts![0], a = active(w);
    if (w.state.wave !== 1 || idea.x.banks || hyp(a.pos[0] - p.pos[0], a.pos[2] - p.pos[2]) > 5.5) return null;
    return { hint: "cup-bank", at: p.pos };
  },
};

export const cupnight: LevelTable[] = [{ idea: banks, waves: [
  crew([2, "grabber"], [5, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [5, "sneak"], [3, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [4, "sneak"], [3, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
