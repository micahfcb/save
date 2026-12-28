import { HOVER, STEP, type TrailDot as Part, type V3 } from "../../contract.ts";
import { pushMallow } from "../bosses/fondue.ts";
import { makeDizzy } from "../crooks/state.ts";
import { pushOut } from "../ground.ts";
import { approach, hyp } from "../math.ts";
import { HERO } from "../tuning.ts";
import { active, at, flatDist, isAwake, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const HOLES: V3[] = [[-3.65, .09, 5.4], [3.65, .09, 1], [-3.45, .09, -3.4]];
const STOCK: V3[] = HOLES.map(([x, , z]) => [Math.sign(x) * 5.75, .63, z + 1.95]);
const part = (id: string, pos: V3, act: string, dur = 0): Part => ({ id, pos: at(pos), act, t: 0, dur, heading: Math.PI });
const inRiver = (p: V3) => Math.abs(p[0]) < 4.85 && p[2] > -10.6 && p[2] < 10.2;

/** Closing a small gap sends one splosh of chocolate back downriver. */
const flume: WaveIdea = {
  start(w, wave) {
    const total = wave === 1 ? 2 : 3;
    const parts = [
      ...[-8, -2.8, 2.4, 7.6].map((z) => part("pool", [0, .29, z], "run", 5.2)),
      ...HOLES.slice(0, total).flatMap((p, i) => [
        part("gap", p, "open", .98), part("mallow", STOCK[i], "stock", .72), part("splash", p, "off"),
      ]),
    ];
    w.state.idea = { x: { total, sealed: 0, caught: w.state.idea?.x.caught ?? 0 }, parts };
  },
  step(w) {
    const idea = w.state.idea!, parts = idea.parts!, hero = active(w);
    const current = 1 - .74 * idea.x.sealed / idea.x.total;
    if (inRiver(hero.pos) && (hero.act === "idle" || hero.act === "move") && hero.pos[1] < HOVER + .2) {
      hero.pos[2] += STEP * current * .58;
      pushOut(w.ground, hero.pos, HERO.r);
    }
    for (const p of parts.slice(0, 4)) {
      p.t += STEP * current;
      p.pos[1] = approach(p.pos[1], .12 + .17 * current, STEP * .22);
      p.act = current < .48 ? "slow" : "run";
    }
    for (let i = 4; i < parts.length; i += 3) {
      const [gap, p, spray] = parts.slice(i, i + 3);
      const stock = STOCK[(i - 4) / 3], wet = "wet" + i, moved = "moved" + i, caught = "caught" + i;
      p.t += STEP;
      spray.t += STEP;
      if (spray.act === "flow") {
        spray.dur = Math.min(3.6, .46 + spray.t * 6.4);
        const near = units(w).filter((c) => isAwake(c) && flatDist(c.pos, spray.pos) < spray.dur && c.pos[2] >= gap.pos[2] - .45);
        for (const c of near.slice(0, Math.max(0, 2 - (idea.x[caught] ?? 0)))) {
          makeDizzy(w, c);
          idea.x[caught] = (idea.x[caught] ?? 0) + 1;
          idea.x.caught++;
          say(w, { type: "boss", what: "caught", pos: at(c.pos), stage: 0 });
        }
        if (spray.t >= .68) spray.act = "off";
      }
      if (p.act === "plug") continue;
      if (p.act === "wedge") {
        p.pos[0] = approach(p.pos[0], gap.pos[0], STEP * 3.2);
        p.pos[2] = approach(p.pos[2], gap.pos[2], STEP * 3.2);
        p.pos[1] = approach(p.pos[1], .44, STEP * 1.2);
        p.dur = approach(p.dur, .98, STEP * 1.55);
        if (p.t >= .48) {
          Object.assign(p, { pos: [gap.pos[0], .44, gap.pos[2]], dur: .98, act: "plug", t: 0 });
          Object.assign(gap, { act: "sealed", t: 0 });
          Object.assign(spray, { pos: [gap.pos[0], .12, gap.pos[2] + .55], dur: .46, act: "flow", t: 0 });
          idea.x.sealed++;
          say(w, { type: "boss", what: "seal", pos: at(p.pos), stage: 0 });
        }
        continue;
      }
      if (p.act === "melt") {
        p.dur = Math.max(.01, p.dur - STEP * .61);
        if (p.t >= .72) {
          Object.assign(p, { pos: at(stock), act: "stock", t: 0, dur: .72 });
          idea.x[wet] = idea.x[moved] = 0;
          say(w, { type: "boss", what: "return", pos: at(p.pos), stage: 0 });
        }
        continue;
      }
      const water = inRiver(p.pos);
      const pushed = pushMallow(w, p, hero, 0, water ? current * .23 : 0, gap.pos);
      if (pushed && !idea.x[moved]) say(w, { type: "boss", what: "push", pos: at(p.pos), stage: 0 });
      if (pushed) idea.x[moved] = 1;
      const act = pushed ? "push" : water ? "float" : "stock";
      if (p.act !== act) Object.assign(p, { act, t: 0 });
      if (water) idea.x[wet] = (idea.x[wet] ?? 0) + STEP;
      p.dur = Math.max(.33, .72 - .022 * (idea.x[wet] ?? 0));
      if (idea.x[moved] && flatDist(p.pos, gap.pos) < .99) {
        Object.assign(p, { act: "wedge", t: 0 });
        Object.assign(gap, { act: "wedge", t: 0 });
        say(w, { type: "boss", what: "wedge", pos: at(p.pos), stage: 0 });
      } else if ((idea.x[wet] ?? 0) > 17.5 || (idea.x[moved] && p.pos[2] > 10.4 && Math.abs(p.pos[0]) < 4.85)) {
        Object.assign(p, { act: "melt", t: 0 });
        say(w, { type: "boss", what: "melt", pos: at(p.pos), stage: 0 });
      }
    }
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.sealed > 0 || w.state.phaseT < 2.3) return null;
    const parts = idea.parts!, hero = active(w);
    const pair = [[parts[4], parts[5]], [parts[7], parts[8]]].sort((a, b) => flatDist(a[1].pos, hero.pos) - flatDist(b[1].pos, hero.pos))[0];
    const [gap, p] = pair, dx = gap.pos[0] - p.pos[0], dz = gap.pos[2] - p.pos[2], d = hyp(dx, dz) || 1;
    if (p.act === "wedge" || p.act === "melt") return null;
    const along = ((hero.pos[0] - p.pos[0]) * dx + (hero.pos[2] - p.pos[2]) * dz) / d;
    const distance = hyp(hero.pos[0] - p.pos[0], hero.pos[2] - p.pos[2]);
    const behind: V3 = [p.pos[0] - dx / d * 1.7, .06, p.pos[2] - dz / d * 1.7];
    return { hint: "fondue-wave", at: along < -.75 && distance < 2.12 ? gap.pos : behind };
  },
};

export const chocoriver: LevelTable[] = [{ idea: flume, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
