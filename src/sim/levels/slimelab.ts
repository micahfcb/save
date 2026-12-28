import { STEP, type TrailDot as Part, type V3 } from "../../contract.ts";
import { GLOOP_FLASKS as FLASKS, GLOOP_MIXER as MIXER, GLOOP_PORT as PORT } from "../bosses/gloop.ts";
import { makeDizzy } from "../crooks/state.ts";
import { clamp, dirX, dirZ, mix } from "../math.ts";
import { active, at, flatDist, isAwake, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const part = (id: string, pos: V3, act: string, dur = 0): Part => ({ id, pos: at(pos), act, t: 0, dur, heading: 0 });
const set = (p: Part, act: string) => { if (p.act !== act) Object.assign(p, { act, t: 0 }); };

function refill(parts: Part[], x: Record<string, number>): void {
  x.mask = 0;
  x.held = x.mix = -1;
  for (let i = 0; i < 2; i++) {
    const p = parts[i];
    p.pos = at(FLASKS[i]);
    p.heading = p.dur = 0;
    set(p, "stock");
  }
  set(parts[3], "off");
  parts[3].dur = 0;
}

/** Carry two stamped flasks to the teaching mixer. Its foam stops a nearby crook once. */
const lesson: WaveIdea = {
  start(w) {
    const parts = [
      ...FLASKS.slice(0, 2).map((p, i) => part("flask" + i, p, "stock")),
      part("mixer", MIXER, "ready", 1.27), part("mix", [0, .72, MIXER[2]], "off"),
      ...[0, 1].flatMap((i) => [.106, .138, .119].map((r) => part("drop" + i, MIXER, "off", r))),
    ];
    w.state.idea = { x: { held: -1, mix: -1, mask: 0, caught: w.state.idea?.x.caught ?? 0 }, parts };
  },
  step(w) {
    const idea = w.state.idea!, parts = idea.parts!, x = idea.x, hero = active(w), brew = parts[3];
    for (const p of parts) p.t += STEP;
    if (brew.act === "ready") {
      const hit = units(w).find((c) => isAwake(c) && flatDist(c.pos, MIXER) < 2.72);
      if (hit) {
        makeDizzy(w, hit);
        say(w, { type: "boss", what: "caught", pos: at(hit.pos), stage: 0 });
        x.caught++;
        set(brew, "return");
      } else if (brew.t > 6) set(brew, "return");
      return;
    }
    if (brew.act === "return") {
      brew.dur = Math.max(0, 1 - brew.t * 1.65);
      if (brew.t >= .63) refill(parts, x);
      return;
    }
    if (x.held < 0) {
      if (w.state.phaseT < 1.3 || hero.carries !== undefined || hero.act !== "move") return;
      const i = parts.findIndex((p, j) => j < 2 && p.act === "stock" && flatDist(hero.pos, p.pos) < 1.46);
      if (i < 0) return;
      x.held = i;
      set(parts[i], "held");
      say(w, { type: "boss", what: "take", pos: at(parts[i].pos), stage: 0 });
    }
    const i = x.held, p = parts[i];
    if (p.act === "held") {
      p.pos = [hero.pos[0] + dirX(hero.heading) * .63, hero.pos[1] + .53, hero.pos[2] + dirZ(hero.heading) * .63];
      if (flatDist(hero.pos, PORT) <= 1.57) {
        x.fx = p.pos[0];
        x.fy = p.pos[1];
        x.fz = p.pos[2];
        set(p, "pour");
        say(w, { type: "boss", what: "pour", pos: at(MIXER), stage: 0 });
      }
      return;
    }
    const n = clamp(p.t * 4.5, 0, 1);
    p.pos[0] = mix(x.fx, i ? .27 : -.27, n);
    p.pos[1] = mix(x.fy, 1.63, n) + Math.sin(Math.PI * n) * .16;
    p.pos[2] = mix(x.fz, MIXER[2] + 1.4, n);
    p.heading = -Math.PI / 2;
    p.dur = -1.53 * n;
    if (n < .75) return;
    for (let j = 0; j < 3; j++) {
      const drop = parts[4 + i * 3 + j], f = (p.t * 3.4 + j * .29) % 1;
      drop.pos = [p.pos[0], mix(1.83, .76, f), mix(MIXER[2] + .43, MIXER[2], f)];
      set(drop, "pour");
    }
    if (p.t < .63) return;
    for (let j = 0; j < 3; j++) set(parts[4 + i * 3 + j], "off");
    p.pos = at(FLASKS[i]);
    p.heading = p.dur = 0;
    set(p, "empty");
    x.mask |= 1 << i;
    x.held = -1;
    brew.dur = x.mask === 3 ? 1 : .5;
    set(brew, x.mask === 3 ? "ready" : "fill");
    say(w, { type: "boss", what: "drop", pos: at(MIXER), stage: 0 });
    if (x.mask === 3) {
      x.mix = 0;
      say(w, { type: "boss", what: "mix", pos: at(MIXER), stage: 0 });
    }
  },
  hint(w) {
    const idea = w.state.idea!, parts = idea.parts!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 2.2 || parts[3].act === "ready") return null;
    if (idea.x.held >= 0) return { hint: "gloop-wave", at: PORT };
    const p = parts.slice(0, 2).find((q) => q.act === "stock");
    return p ? { hint: "gloop-wave", at: p.pos } : null;
  },
};

export const slimelab: LevelTable[] = [{ idea: lesson, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
