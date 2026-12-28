/** Same poles repel, opposite poles attract. Guide the actual magnet to the fridge. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { calmDown } from "../cheek.ts";
import { cast } from "../ground.ts";
import { clamp, headingOf, hyp } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

export const MAGNO_PADS: V3[] = [[-3.55, 0.055, 7.45], [3.55, 0.055, 7.45]];
export const MAGNO_FRIDGES: V3[] = [[0, 0, -7.3], [-6.5, 0, -5.95], [6.65, 0, -5.7]];
export const MAGNO_MOUTHS: V3[] = [[0, 0, -6.25], [-5.7, 0, -5.15], [5.84, 0, -4.89]];
const MAIN: V3[] = [[0, 0, 1.1], [2.55, 0, 1.35], [-3, 0, 2.4]];
const SECOND: V3 = [-0.45, 0, -0.25];
const PAD_R = 1.34, FRIDGE = 2, MAGNET = 3, FIELD = 5, GUIDE = 6, TOKEN = 7;
const SMALL = 0.49;
const CLOSED = new Set(["dizzy", "carried", "flying", "jailed"]);
type Part = NonNullable<Boss["parts"]>[number];

const boss = (w: World) => w.state.boss!;
const part = (b: Boss, i: number) => b.parts![i];
export const magnoMagnet = (b: Boss, i: number) => part(b, MAGNET + i);
export const magnoPole = (b: Boss, i: number) => b.x["pole" + i];
const mouth = (b: Boss) => MAGNO_MOUTHS[b.stage - 1];
const tell = (w: World, what: string, p: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(p), stage: boss(w).stage });
const coached = (b: Boss) => b.stage === 1 && b.x.shows > 0 && !b.x.demo;

function go(b: Boss, act: string, dur = 0): void {
  if (b.act !== act) Object.assign(b, { act, t: 0, dur });
}

function mark(p: Part, act: string, dur = 0): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur });
}

export function magnoTarget(b: Boss): number {
  return (b.x.docked & 1) && b.x.need > 1 ? 1 : 0;
}

export function magnoPosition(b: Boss, i: number, side = -1, apart = 3.05): V3 {
  const p = magnoMagnet(b, i).pos, goal = mouth(b), dx = goal[0] - p[0], dz = goal[2] - p[2], d = hyp(dx, dz) || 1;
  return [p[0] + side * apart * dx / d, 0, p[2] + side * apart * dz / d];
}

function setup(w: World, b: Boss): void {
  const x = b.x, i = b.stage - 1;
  x.charge = x.docked = x.count = x.door = x.clock = x.flipped = x.teach = x.lessonFor = x.showEnd = x.showLeg = x.showPull = 0;
  x.field = -1;
  x.force = 0;
  x.actor = active(w).id;
  x.pole0 = 1;
  x.pole1 = -1;
  x.need = b.stage === 3 ? 2 : 1;
  if (b.stage === 1 && !x.shows) x.due = 20;
  b.vel = [0, 0, 0];
  for (let j = 0; j < 2; j++) {
    const p = part(b, j);
    p.pos = at(MAGNO_PADS[j]);
    mark(p, "ready");
    const m = magnoMagnet(b, j);
    m.pos = at(j ? SECOND : MAIN[i]);
    m.heading = Math.PI;
    mark(m, j < x.need ? "free" : "off");
    part(b, TOKEN + j).pos = at(mouth(b));
    mark(part(b, TOKEN + j), "off");
  }
  const fridge = part(b, FRIDGE);
  fridge.pos = at(MAGNO_FRIDGES[i]);
  fridge.heading = headingOf(-fridge.pos[0], -fridge.pos[2]);
  mark(fridge, "shut");
  part(b, FIELD).pos = [0, 0.1, 4.15];
  part(b, FIELD).heading = 0;
  mark(part(b, FIELD), "off");
  part(b, GUIDE).pos = at(MAGNO_PADS[0]);
  mark(part(b, GUIDE), "off");
  b.pos = at(MAIN[i]);
  b.heading = Math.PI;
  go(b, "steer");
}

function pads(w: World, b: Boss, u: Body): void {
  const x = b.x;
  x.clock += STEP;
  for (let i = 0; i < 2; i++) {
    const p = part(b, i), home = MAGNO_PADS[i], sign = i ? -1 : 1;
    if (b.stage === 3) {
      p.pos = [home[0] + Math.sin(x.clock * 0.89 + i * 1.8) * 0.85,
        home[1], home[2] + Math.sin(x.clock * 0.64 + i * 1.65) * 0.45];
    }
    if (flatDist(p.pos, u.pos) <= PAD_R && x.charge !== sign) {
      x.charge = sign;
      tell(w, "pol", p.pos);
    }
    mark(p, x.charge === sign ? "lit" : "ready");
  }
}

function guide(b: Boss): void {
  const g = part(b, GUIDE), i = magnoTarget(b), pole = magnoPole(b, i);
  if (b.act === "snap" || CLOSED.has(b.act) || b.x.showEnd) {
    mark(g, "off");
  } else if (!b.x.charge || (b.act === "reverse" && b.x.charge !== pole)) {
    g.pos = at(part(b, pole === 1 ? 0 : 1).pos);
    mark(g, "pad");
  } else {
    g.pos = magnoPosition(b, i, b.x.charge === pole ? -1 : 1);
    mark(g, "steer");
  }
}

function reveal(w: World, b: Boss, i: number): void {
  const x = b.x, p = magnoMagnet(b, i), fridge = part(b, FRIDGE);
  x.docked |= 1 << i;
  x.count++;
  x.snap = i;
  x.door = 0.07;
  mark(p, "docked");
  mark(fridge, "ajar");
  mark(part(b, FIELD), "off");
  mark(part(b, GUIDE), "off");
  x.fx = p.pos[0];
  x.fz = p.pos[2];
  x.field = -1;
  x.force = 0;
  go(b, "snap", 1.21);
  tell(w, "snap", p.pos);
  calmDown(w);
}

function snap(w: World, b: Boss): void {
  const x = b.x, k = clamp(b.t / b.dur, 0, 1), m = magnoMagnet(b, x.snap), dock = mouth(b);
  const join = Math.min(1, k * 3.18);
  m.pos = [x.fx + (dock[0] - x.fx) * join, 0.59 * Math.sin(Math.PI * join), x.fz + (dock[2] - x.fz) * join];
  x.door = clamp(Math.min(k * 4.1, (1 - k) * 2.37), 0.03, 1);
  const fridge = part(b, FRIDGE);
  mark(fridge, x.door > 0.4 ? "open" : "ajar");
  for (let i = 0; i < 2; i++) {
    const p = part(b, TOKEN + i);
    if (k < 0.23) continue;
    if (p.act === "off") {
      mark(p, "spit");
      if (!i) tell(w, "spit", dock);
    }
    const flight = clamp((k - 0.23) / 0.63, 0, 1);
    const side = i ? 1 : -1;
    p.pos = [dock[0] + side * flight * 1.49, 0.1 + 1.33 * Math.sin(flight * Math.PI), dock[2] + flight * (1.56 + 0.24 * i)];
    p.heading = side * Math.PI / 3;
    if (flight >= 1) mark(p, "settled");
  }
  b.pos = at(magnoMagnet(b, 0).pos);
  if (k < 1) return;
  if (x.count < x.need) {
    mark(fridge, "ajar");
    for (let i = 0; i < 2; i++) mark(part(b, TOKEN + i), "off");
    go(b, "steer");
  } else if (b.stage < 3) {
    b.stage++;
    gotOn(b);
    setup(w, b);
  } else {
    b.pos = [dock[0] * 0.73, 0, dock[2] + 1.59];
    b.heading = Math.PI;
    go(b, "dizzy");
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
  }
}

function field(w: World, b: Boss, u: Body): void {
  const x = b.x, f = part(b, FIELD), prev = f.act, old = x.field;
  x.force = 0;
  x.field = -1;
  let turn = false;
  let blocked = false;
  const range = coached(b) ? 8.9 : 6.7;
  const target = mouth(b), dockR = coached(b) ? 2.04 : 1.32;
  for (let i = 0; i < x.need && x.charge !== 0; i++) {
    const p = magnoMagnet(b, i);
    if (x.docked & (1 << i)) continue;
    const dx = p.pos[0] - u.pos[0], dz = p.pos[2] - u.pos[2], d = hyp(dx, dz);
    const away = x.charge === magnoPole(b, i);
    if (d >= range || d <= 1.13) continue;
    const push = away ? 1 : -1;
    const vx = push * dx / d, vz = push * dz / d;
    const strength = clamp((range - d) / 3.2, 0, 1);
    const speed = (b.stage === 1 ? 4.85 : 4.25) * (0.33 + 0.67 * strength);
    const length = !away ? Math.min(speed * STEP, d - 1.12) : speed * STEP;
    const step = cast(w.ground, p.pos[0], p.pos[2], vx, vz, length, 0.81, "walk");
    const before = flatDist(p.pos, target), ox = p.pos[0], oz = p.pos[2];
    p.pos[0] = clamp(p.pos[0] + vx * step, -10.8, 10.8);
    p.pos[2] = clamp(p.pos[2] + vz * step, -10.7, 10.8);
    const moved = hyp(p.pos[0] - ox, p.pos[2] - oz), after = flatDist(p.pos, target);
    if (moved > 0.0005) {
      p.heading = headingOf(vx, vz);
      mark(p, "free");
    } else {
      blocked = true;
      mark(p, "parked");
    }
    if (strength > x.force) {
      x.field = i;
      x.force = strength;
      f.pos = [(p.pos[0] + u.pos[0]) * 0.5, 0.1, (p.pos[2] + u.pos[2]) * 0.5];
      f.heading = headingOf(vx, vz);
      mark(f, away ? "push" : "pull");
    }
    if (x.demo) {
      if (!x.showLeg && flatDist(p.pos, MAIN[0]) > 2.12) x.showLeg = 1;
      if (x.showLeg && !away) {
        x.showPull += moved;
        if (x.showPull > 0.94) x.showEnd = 1;
      }
    } else if (b.stage === 2 && !x.flipped && after < flatDist(MAIN[1], target) - 2.35) {
      turn = true;
    } else if (after <= dockR && after < before - 0.0003) {
      reveal(w, b, i);
      return;
    }
  }
  b.pos = at(magnoMagnet(b, 0).pos);
  b.heading = magnoMagnet(b, 0).heading;
  if (x.field < 0) mark(f, "off");
  else if (prev !== f.act || old !== x.field) tell(w, f.act, magnoMagnet(b, x.field).pos);
  if (turn) {
    x.flipped = 1;
    x.pole0 *= -1;
    x.field = -1;
    x.force = 0;
    mark(f, "off");
    go(b, "reverse", 1.02);
    tell(w, "reverse");
  } else go(b, blocked ? "stuck" : "steer");
}

export const magno: BossRules = {
  intro: 5.65,
  progress: ["pol", "push", "pull", "reverse", "snap"],
  create(w, stage) {
    const p = (id: string): Part => ({ id, pos: [0, 0, 0], heading: 0, act: "off", t: 0, dur: 0 });
    const b: Boss = {
      id: "magno", pos: at(MAIN[stage - 1]), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.53, size: 1, solid: 0,
      x: { ...aidX(), demo: 0 }, parts: [p("pad-plus"), p("pad-minus"), p("fridge"), p("magnet"), p("magnet"), p("filings"), p("guide"), p("souvenir"), p("souvenir")],
    };
    setup(w, b);
    go(b, "enter", 0.53);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    setup(w, b);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    if (b.act === "jailed") {
      if (b.t >= b.dur && w.state.phase !== "won") win(w);
      return;
    }
    if (b.act === "carried") {
      b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
      return;
    }
    if (CLOSED.has(b.act)) return;
    if (b.act === "snap") {
      snap(w, b);
      return;
    }
    if (b.act === "enter") {
      const demo = teacherOf(w);
      if (!demo || b.t < b.dur || b.stage !== 1 || w.state.brief) return;
      b.x.demo = 1;
      b.x.actor = demo.id;
      go(b, "steer");
      tell(w, "land");
    }
    const u = b.x.demo ? w.byId.get(b.x.actor) : active(w);
    if (!u || !isFit(u) || u.carries !== undefined || u.act === "squashed" || b.x.showEnd) return;
    if (u.id !== b.x.actor) {
      b.x.actor = u.id;
      b.x.charge = 0;
    }
    if (!b.x.demo) {
      stepAid(w, b);
      if (b.x.teach && (b.x.lessonFor -= STEP) <= 0) b.x.teach = 0;
      if (wantsLesson(w, b)) {
        beginLesson(b);
        b.x.lessonFor = 3;
        tell(w, "teach", part(b, GUIDE).pos);
      }
    }
    pads(w, b, u);
    if (b.act !== "reverse" || b.t >= b.dur) field(w, b, u);
    guide(b);
  },
  spots: () => [],
  bulks: () => [],
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(x - b.pos[0], z - b.pos[2]) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, h) {
    boss(w).heading = h;
  },
  across(w, u) {
    const b = boss(w);
    if (b.x.demo && b.x.actor === u.id && !b.x.showEnd) {
      const demoPole = b.x.showLeg ? -1 : 1;
      return b.x.charge === demoPole ? magnoPosition(b, 0) : MAGNO_PADS[demoPole === 1 ? 0 : 1];
    }
    return b.x.teach ? part(b, GUIDE).pos : null;
  },
  show(w) {
    const b = boss(w);
    return CLOSED.has(b.act) ? [b.pos] : [part(b, FRIDGE).pos, magnoMagnet(b, 0).pos, part(b, 0).pos, part(b, 1).pos];
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    boss(w).size = 1;
    go(boss(w), "dizzy");
  },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w), g = part(b, GUIDE);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (w.state.phase !== "boss" || g.act === "off") return null;
    return { hint: "magno-" + g.act, at: g.pos, first: true };
  },
};
