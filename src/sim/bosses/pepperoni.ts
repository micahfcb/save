/** Pick up the cutter by walking to it, then follow each of the two marked seams. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { calmDown } from "../cheek.ts";
import { clamp, dirX, dirZ, hyp } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

export const PIZZA_CENTER: V3 = [0, 0.06, 1];
export const PIZZA_RADIUS = 5.5;
const WEDGE = Math.PI / 3;
const ORDER = [2, 4, 0];
const DON = 0, WHEEL = 8, OLIVE = 9;
const DOCK = 1.28, SIDE = 1.17, REJOIN = 1.45, SMALL = 0.46;
const CLOSED = new Set(["dizzy", "carried", "flying", "jailed"]);
type Part = NonNullable<Boss["parts"]>[number];

const boss = (w: World) => w.state.boss!;
const part = (b: Boss, i: number) => b.parts![i];
const tell = (w: World, what: string, p: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(p), stage: boss(w).stage });
const heading = (b: Boss, seam: number) => b.x.angle + (b.x.targetSlice + seam) * WEDGE;
const polar = (angle: number, dist: number, y = PIZZA_CENTER[1]): V3 =>
  [PIZZA_CENTER[0] + dirX(angle) * dist, y, PIZZA_CENTER[2] + dirZ(angle) * dist];
const endOf = (b: Boss) => b.x.which ? polar(heading(b, 1), PIZZA_RADIUS) : PIZZA_CENTER;

function teachingRoom(b: Boss): number {
  if (b.stage !== 1 || b.x.demo || !b.x.shows) return 0;
  return Math.min(1.95, 0.46 + 0.27 * b.x.shows);
}

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function mark(p: Part, act: string, dur = 0): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur });
}

function arrange(b: Boss): void {
  for (let i = 0; i < 6; i++) {
    const p = part(b, i);
    if (b.x.removed & (1 << i)) continue;
    p.heading = b.x.angle + (i + 0.5) * WEDGE;
    p.pos = polar(p.heading, 3);
    mark(p, i === b.x.targetSlice ? "target" : "whole");
  }
  for (let i = 0; i < 2; i++) {
    const p = part(b, i + 6);
    p.heading = heading(b, i);
    p.pos = polar(p.heading, PIZZA_RADIUS * 0.5);
    mark(p, CLOSED.has(b.act) || b.act === "serve" ? "off" :
      i < b.x.which ? "cut" : b.x.seam === i ? "active" : "guide");
  }
  const w = part(b, WHEEL);
  const a = heading(b, b.x.which);
  const radial = PIZZA_RADIUS * (b.x.which ? b.x.cut : 1 - b.x.cut);
  w.heading = a + (b.x.which ? 0 : Math.PI);
  w.pos = polar(a, radial);
  if (b.x.bump > 0) {
    const nudge = 0.72 * b.x.bump / 0.52;
    w.pos[0] += dirX(a + Math.PI / 2) * nudge;
    w.pos[2] += dirZ(a + Math.PI / 2) * nudge;
  }
  mark(w, b.act === "serve" || CLOSED.has(b.act) ? "rest" : b.x.seam < 0 ? "ready" : "cutting");
}

function don(b: Boss): void {
  if (!CLOSED.has(b.act)) {
    b.pos = at(part(b, DON).pos);
    b.heading = part(b, DON).heading;
  }
}

function prepare(w: World, b: Boss): void {
  b.x.targetSlice = ORDER[b.stage - 1];
  b.x.actor = active(w).id;
  b.x.which = b.x.cut = b.x.bump = b.x.oliveUsed = b.x.oliveClock = 0;
  b.x.seam = -1;
  b.x.lessonFor = 0;
  if (b.stage === 1 && !b.x.shows) b.x.due = 18;
  mark(part(b, OLIVE), "off");
  go(b, "turn");
  arrange(b);
  don(b);
}

function clearSlice(w: World, b: Boss): void {
  const i = b.x.targetSlice;
  b.x.removed |= 1 << i;
  b.x.seam = -1;
  mark(part(b, i), "loose", 0.94);
  mark(part(b, OLIVE), "off");
  b.x.oliveClock = b.x.bump = 0;
  b.x.teach = 0;
  calmDown(w);
  go(b, "serve", 0.94);
  arrange(b);
  tell(w, "slice", part(b, i).pos);
}

function turn(w: World, b: Boss, u: Body): void {
  const wheel = part(b, WHEEL);
  const near = flatDist(u.pos, wheel.pos);
  if (!b.x.demo && b.x.which === 0) {
    const rate = near < 3.55 ? 0.14 : [0.29, 0.52, 0.68][b.stage - 1];
    b.x.angle = (b.x.angle + STEP * rate) % (2 * Math.PI);
  }
  arrange(b);
  if (flatDist(u.pos, wheel.pos) > DOCK + teachingRoom(b) * 0.62) return;
  b.x.seam = b.x.which;
  go(b, "cut");
  tell(w, "align", wheel.pos);
}

function olive(w: World, b: Boss): void {
  const p = part(b, OLIVE), wheel = part(b, WHEEL), x = b.x;
  if (x.bump > 0) x.bump = Math.max(0, x.bump - STEP);
  if (x.oliveClock > 0) {
    x.oliveClock = Math.max(0, x.oliveClock - STEP);
    const k = 1 - x.oliveClock / 0.78;
    const a = p.heading, travel = (k - 0.5) * 4.8;
    p.pos = [x.oliveX + dirX(a) * travel, 0.1, x.oliveZ + dirZ(a) * travel];
    if (!x.hitWheel && flatDist(wheel.pos, p.pos) <= 0.95) {
      x.hitWheel = 1;
      x.bump = 0.52;
      tell(w, "olive", wheel.pos);
    }
    if (!x.oliveClock) mark(p, "off");
  } else if (!x.demo && b.stage > 1 && x.which === 0 && !x.oliveUsed && x.cut >= 0.43 && x.cut < 0.67) {
    x.oliveUsed = 1;
    x.hitWheel = 0;
    x.oliveClock = 0.78;
    [x.oliveX, , x.oliveZ] = wheel.pos;
    p.heading = heading(b, x.which) + Math.PI / 2;
    p.pos = [x.oliveX - 2.4 * dirX(p.heading), 0.1, x.oliveZ - 2.4 * dirZ(p.heading)];
    mark(p, "roll", 0.78);
  }
}

function cut(w: World, b: Boss, u: Body): void {
  const x = b.x;
  olive(w, b);
  if (x.bump <= 0) {
    const a = heading(b, x.which), dx = u.pos[0] - PIZZA_CENTER[0], dz = u.pos[2] - PIZZA_CENTER[2];
    const along = dx * dirX(a) + dz * dirZ(a);
    const side = Math.abs(dx * dirX(a + Math.PI / 2) + dz * dirZ(a + Math.PI / 2));
    const progress = clamp(x.which ? along / PIZZA_RADIUS : 1 - along / PIZZA_RADIUS, 0, 1);
    const room = teachingRoom(b);
    if (side <= SIDE + room && progress >= x.cut && (progress - x.cut) * PIZZA_RADIUS <= REJOIN + room * 0.62) {
      x.cut = Math.min(progress, x.cut + STEP * 1.65);
      if (x.cut >= 0.9 - room * 0.09 && flatDist(u.pos, endOf(b)) < 1 + room * 0.65) x.cut = 1;
    }
  }
  arrange(b);
  if (x.cut < 1) return;
  tell(w, "cut", part(b, WHEEL).pos);
  if (x.demo) {
    x.demoEnd = 1;
    x.seam = -1;
    x.which = 1;
    mark(part(b, 6), "cut");
    go(b, "turn");
    return;
  }
  if (x.which === 0) {
    x.which = 1;
    x.seam = -1;
    x.cut = 0;
    go(b, "turn");
    arrange(b);
  } else clearSlice(w, b);
}

function serve(w: World, b: Boss): void {
  const p = part(b, b.x.targetSlice), k = clamp(b.t / b.dur, 0, 1);
  const dist = 3 + 5.1 * k;
  p.pos = polar(p.heading, dist, PIZZA_CENTER[1] + 1.03 * Math.sin(Math.PI * k));
  don(b);
  if (k < 1) return;
  mark(p, "gone");
  if (b.stage < 3) {
    b.stage++;
    gotOn(b);
    prepare(w, b);
  } else {
    b.pos = [p.pos[0], 0, p.pos[2]];
    go(b, "dizzy");
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
  }
}

function lesson(w: World, b: Boss): void {
  if (b.x.teach) {
    b.x.lessonFor -= STEP;
    if (b.x.lessonFor <= 0) b.x.teach = 0;
  } else if ((b.act === "turn" || b.act === "cut") && wantsLesson(w, b)) {
    beginLesson(b);
    b.x.lessonFor = 3;
    tell(w, "teach", part(b, WHEEL).pos);
  }
}

export const pepperoni: BossRules = {
  intro: 5.6,
  progress: ["align", "cut", "slice"],
  create(w, stage) {
    const p = (id: string): Part => ({ id, pos: at(PIZZA_CENTER), heading: 0, act: "off", t: 0, dur: 0 });
    let removed = 0;
    for (let i = 0; i < stage - 1; i++) removed |= 1 << ORDER[i];
    const b: Boss = {
      id: "pepperoni", pos: at(PIZZA_CENTER), vel: [0, 0, 0], heading: 0, stage, act: "enter", t: 0, dur: 0.65, size: 1, solid: 0,
      x: { ...aidX(), angle: Math.PI / 6, actor: active(w).id, removed, bossSlice: DON, demo: 0, demoEnd: 0 },
      parts: [...Array.from({ length: 6 }, () => p("slice")), p("seam"), p("seam"), p("wheel"), p("olive")],
    };
    for (let i = 0; i < 6; i++) if (removed & (1 << i)) mark(part(b, i), "gone");
    prepare(w, b);
    go(b, "enter", 0.65);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.demoEnd = b.x.teach = 0;
    prepare(w, b);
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
    if (b.act === "serve") {
      serve(w, b);
      return;
    }
    if (w.state.phase === "bossIntro") {
      if (b.act === "enter") {
        if (b.t < b.dur || w.state.brief || b.stage !== 1) return;
        const mate = teacherOf(w);
        if (!mate) return;
        b.x.actor = mate.id;
        b.x.demo = 1;
        go(b, "turn");
        tell(w, "land");
      }
      const u = w.byId.get(b.x.actor);
      if (!u || b.x.demoEnd) return;
      if (b.act === "turn") turn(w, b, u);
      else if (b.act === "cut") cut(w, b, u);
      don(b);
      return;
    }
    if (w.state.phase !== "boss") return;
    const a = active(w);
    b.x.actor = a.id;
    if (!isFit(a) || a.act === "squashed" || a.act === "bounce") return;
    stepAid(w, b);
    lesson(w, b);
    if (b.act === "turn") turn(w, b, a);
    else if (b.act === "cut") cut(w, b, a);
    don(b);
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
  turn(w, _id, headingNow) {
    boss(w).heading = headingNow;
  },
  across(w, u) {
    const b = boss(w);
    if (b.x.demo && !b.x.demoEnd && b.x.actor === u.id) return b.act === "cut" ? endOf(b) : part(b, WHEEL).pos;
    if (b.x.teach && b.act !== "serve") {
      const wheel = part(b, WHEEL).pos;
      const lead = b.act === "cut" && (b.x.lessonFor < 1.7 || flatDist(u.pos, wheel) < 1.2);
      return lead ? endOf(b) : wheel;
    }
    return null;
  },
  show(w) {
    const b = boss(w);
    return CLOSED.has(b.act) ? [b.pos] : [PIZZA_CENTER, part(b, WHEEL).pos];
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    const b = boss(w);
    b.size = SMALL;
    go(b, "flying");
  },
  plopped(w) {
    const b = boss(w);
    b.size = 1;
    go(b, "dizzy");
  },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (w.state.phase !== "boss" || CLOSED.has(b.act) || b.act === "serve") return null;
    const wheel = part(b, WHEEL);
    if (b.act === "turn" || flatDist(active(w).pos, wheel.pos) > REJOIN + 0.05 || b.x.bump > 0) {
      return { hint: "pizza-wheel", at: wheel.pos, first: true };
    }
    return { hint: "pizza-cut", at: endOf(b), first: true };
  },
};
