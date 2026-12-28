import { STEP, type TrailDot, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { distToLine } from "../math.ts";
import { active, at, flatDist, isAwake, isFit, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const PILE: V3 = [-5.65, .07, 6.72];
const MOLD: V3 = [-4.60, 0, 3.75];
const SOURCE: V3 = [-4.60, .11, 8.5];
const CALM = 1.24, PRINT = .54, WARN = .72, SPEED = 7.7, EBB = .76, RESET = 4.7;
const part = (id: string, pos: V3, act: string, dur = 0): TrailDot => ({ id, pos: at(pos), heading: 0, act, t: 0, dur });
const mark = (p: TrailDot, act: string) => Object.assign(p, { act, t: 0 });

/** The warm-up lets heroes scoop and stamp by walking. Its small breaker physically stops at the wall. */
const shore: WaveIdea = {
  start(w) {
    w.state.idea = { x: { caught: 0, met: 0 }, parts: [
      part("sand", PILE, "loose", .84),
      part("bucket", [PILE[0] - .9, .45, PILE[2]], "stock"),
      part("wall", MOLD, "mold", 3.15),
      part("gull", [SOURCE[0] - 1.4, 2.1, SOURCE[2]], "off"),
      part("wave", SOURCE, "off", 1.95),
      part("guide", PILE, "off"),
    ] };
  },
  step(w) {
    const { x, parts } = w.state.idea!;
    const [sand, bucket, wall, gull, wave, guide] = parts!;
    const hero = active(w);
    const ready = w.state.phaseT >= CALM && isFit(hero) && hero.act !== "squashed";
    const report = (what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });
    bucket.t += STEP;
    wall.t += STEP;
    wave.t += STEP;
    guide.act = "off";

    if (bucket.act === "stock") {
      if (w.state.phaseT >= CALM && x.caught < 2) {
        guide.act = "fill";
        guide.pos = at(sand.pos);
      }
      if (!ready || flatDist(hero.pos, sand.pos) >= 1.31) return;
      mark(bucket, "full");
      mark(sand, "empty");
      report("fill", sand.pos);
    }
    if (bucket.act === "full") {
      bucket.pos = [hero.pos[0] + .60, hero.pos[1] + .14, hero.pos[2]];
      if (x.caught < 2) {
        guide.act = "print";
        guide.pos = at(wall.pos);
      }
      if (!ready || flatDist(hero.pos, wall.pos) >= 1.20) return;
      mark(bucket, "flip");
      mark(wall, "print");
      return;
    }
    if (bucket.act === "flip") {
      bucket.pos = [wall.pos[0], .62 + Math.sin(Math.min(1, bucket.t / PRINT) * Math.PI) * .53, wall.pos[2]];
      bucket.dur = Math.PI * Math.min(1, bucket.t / PRINT);
      if (bucket.t < PRINT) return;
      mark(bucket, "off");
      mark(wall, "built");
      mark(gull, "warn");
      report("print", wall.pos);
    }
    if (wall.act === "built" && wave.act === "off" && wall.t >= WARN) {
      wave.pos = at(SOURCE);
      mark(wave, "rush");
      mark(gull, "off");
      x.met = 0;
      report("wave", wave.pos);
    }
    if (wave.act === "rush") {
      const from = wave.pos[2];
      wave.pos[2] = Math.max(wall.pos[2] + .5, from - SPEED * STEP);
      for (const u of units(w)) {
        if (x.met >= 2) break;
        if (!isAwake(u) || distToLine(u.pos[0], u.pos[2], wave.pos[0], from, wave.pos[0], wave.pos[2]) >= 1.26) continue;
        makeDizzy(w, u);
        x.met++;
        x.caught++;
        report("caught", u.pos);
      }
      if (wave.pos[2] <= wall.pos[2] + .5) {
        mark(wall, "wet");
        mark(wave, "stop");
      }
    }
    if (wave.act === "stop" && wave.t >= EBB) mark(wave, "off");
    if (wall.act === "wet" && wall.t >= RESET) {
      mark(wall, "mold");
      mark(sand, "loose");
      bucket.pos = [PILE[0] - .9, .45, PILE[2]];
      mark(bucket, "stock");
    }
  },
  hint(w) {
    const guide = w.state.idea!.parts![5];
    if (w.state.wave !== 1 || guide.act === "off" || !units(w).some(u => u.side === "crook" && u.act === "hunt")) return null;
    return { hint: guide.act === "fill" ? "sultan-fill" : "sultan-wave", at: guide.pos };
  },
};

export const sandbeach: LevelTable[] = [{ idea: shore, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
