import { STEP, type TrailDot as Part, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { pushOut } from "../ground.ts";
import { headingOf, hyp, turnTo } from "../math.ts";
import { active, at, flatDist, isAwake, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const LEAVES: V3[] = [[-5.9, 0, 6.6], [5.85, 0, 6.8], [-7.8, 0, -.7]];
const PERCHES: V3[] = [[-3.9, 0, 3.7], [4.15, 0, 2.9], [-6.8, 0, -3.7]];
const R = 3.55;
const part = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), act, t: 0, dur: 0, heading: Math.PI });

/** Two or three singers teach the short route from a noisy bush to a visual wave. */
const singers: WaveIdea = {
  start(w, wave) {
    const parts = LEAVES.slice(0, wave === 1 ? 2 : 3).flatMap((pos, i) => [
      part("leaf" + i, pos, "rustle"), part("bird" + i, [pos[0], .48, pos[2]], "hidden"),
      part("perch" + i, PERCHES[i], "empty"), part("pulse", [PERCHES[i][0], .08, PERCHES[i][2]], "off"),
    ]);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts };
  },
  step(w) {
    const idea = w.state.idea!, hero = active(w), parts = idea.parts!;
    for (let i = 0; i < parts.length; i += 4) {
      const [leaf, bird, perch, pulse] = parts.slice(i, i + 4);
      bird.t += STEP;
      leaf.t += STEP;
      perch.t += STEP;
      pulse.t += STEP;
      if (bird.act === "hidden" && w.state.phaseT > 1.2 && flatDist(hero.pos, bird.pos) <= 1.72) {
        Object.assign(bird, { act: "peek", t: 0, dur: .28 });
        Object.assign(leaf, { act: "spent", t: 0 });
        say(w, { type: "boss", what: "peek", pos: at(bird.pos), stage: 0 });
      } else if (bird.act === "peek" && bird.t >= bird.dur) {
        Object.assign(bird, { act: "follow", t: 0 });
        Object.assign(perch, { act: "wait", t: 0 });
        say(w, { type: "boss", what: "join", pos: at(bird.pos), stage: 0 });
      } else if (bird.act === "follow") {
        const x = hero.pos[0] - bird.pos[0], z = hero.pos[2] - bird.pos[2], d = hyp(x, z);
        if (d > 1.12) {
          const move = Math.min(d - 1.12, STEP * 8) / d;
          bird.heading = turnTo(bird.heading, headingOf(x, z), 13 * STEP);
          bird.pos[0] += x * move;
          bird.pos[2] += z * move;
          pushOut(w.ground, bird.pos, .29);
        }
        if (flatDist(bird.pos, perch.pos) < 1.64 && flatDist(hero.pos, perch.pos) < 2.8) {
          Object.assign(bird, { act: "seated", t: 0 });
          Object.assign(perch, { act: "filled", t: 0 });
          say(w, { type: "boss", what: "perch", pos: at(perch.pos), stage: 0 });
        }
      } else if (bird.act === "seated" || bird.act === "sing") {
        const x = perch.pos[0] - bird.pos[0], z = perch.pos[2] - bird.pos[2], d = hyp(x, z);
        const move = Math.min(d, STEP * 4.5) / (d || 1);
        bird.pos[0] += x * move;
        bird.pos[1] = Math.min(.67, bird.pos[1] + STEP * 1.2);
        bird.pos[2] += z * move;
        bird.heading = turnTo(bird.heading, Math.PI, 8 * STEP);
        const used = "sang" + i;
        if (bird.act === "seated") {
          if (idea.x[used] || !units(w).some((c) => isAwake(c) && flatDist(c.pos, perch.pos) < R)) continue;
          Object.assign(bird, { act: "sing", t: 0, dur: .8 });
          Object.assign(perch, { act: "sing", t: 0 });
          Object.assign(pulse, { act: "spook", t: 0, dur: .35 });
          say(w, { type: "boss", what: "sing", pos: at(perch.pos), stage: 0 });
          continue;
        }
        pulse.dur = Math.min(R, .35 + pulse.t * 7.5);
        const hits = "hits" + i;
        const room = Math.max(0, 2 - (idea.x[hits] ?? 0));
        const near = units(w).filter((c) => isAwake(c) && flatDist(c.pos, perch.pos) < pulse.dur).slice(0, room);
        for (const c of near) makeDizzy(w, c);
        if (near.length) {
          idea.x[hits] = (idea.x[hits] ?? 0) + near.length;
          idea.x.caught += near.length;
          say(w, { type: "boss", what: "caught", pos: at(perch.pos), stage: 0 });
        }
        if (pulse.t > .58) pulse.act = "off";
        if (bird.t >= bird.dur) {
          idea.x[used] = 1;
          bird.act = "seated";
          perch.act = "filled";
        }
      }
    }
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 0 || w.state.phaseT < 2) return null;
    const hero = active(w), parts = idea.parts!;
    const goals = parts.filter((p) => p.act === "wait");
    const p = (goals.length ? goals : parts.filter((q) => q.act === "rustle")).sort((a, b) => flatDist(a.pos, hero.pos) - flatDist(b.pos, hero.pos))[0];
    return p ? { hint: goals.length ? "diva-perch" : "diva-wave", at: p.pos } : null;
  },
};

export const choirhill: LevelTable[] = [{ idea: singers, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
