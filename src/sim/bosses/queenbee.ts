/** Walk the highlighted honeycomb cells to draw a picture, and stand on a threatened cell to save it. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { calmDown } from "../cheek.ts";
import { clamp, headingOf, hyp, turnTo } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";
import { glide } from "./move.ts";

const HEX = 1.72, HALF = HEX * Math.sqrt(3) / 2, FLOOR = 0.045, CENTER = 1.4;
type Axial = [number, number];
const KEYS: Axial[] = [];
for (let r = -2; r <= 2; r++) {
  for (let q = Math.max(-2, -r - 2); q <= Math.min(2, -r + 2); q++) KEYS.push([q, r]);
}
const FLOWER: Axial[] = [[0, 0], [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
const CROWN: Axial[] = [[0, -2], [2, -2], [-1, -1], [0, -1], [1, -1], [2, -1], [-1, 0], [0, 0], [1, 0]];
const LEAVES: Axial[] = [[0, -2], [1, -2], [-2, 2], [-1, 2], [0, 2]];
const PATTERNS = [FLOWER, CROWN, [...FLOWER, ...LEAVES]].map((pattern) =>
  new Set(KEYS.flatMap(([q, r], i) => pattern.some(([x, z]) => x === q && z === r) ? [i] : [])));
const COMB: V3[] = KEYS.map(([q, r]) => [2 * HALF * (q + r / 2), FLOOR, CENTER + 1.5 * HEX * r]);
const CLOSED = new Set(["dizzy", "carried", "flying", "jailed"]);
const COOL = [8.2, 5.5, 4.6], SMALL = 0.46;
const NEAR_BOARD: V3 = [0, 0, CENTER];
type Part = NonNullable<Boss["parts"]>[number];

const boss = (w: World) => w.state.boss!;
const cell = (b: Boss, i: number) => b.parts![i];
const tell = (w: World, what: string, pos: V3 = boss(w).pos) =>
  say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function mark(p: Part, act: string): void {
  Object.assign(p, { act, t: 0, dur: 0 });
}

function onCell(pos: V3): number {
  for (let i = 0; i < COMB.length; i++) {
    const p = COMB[i], x = Math.abs(pos[0] - p[0]), z = Math.abs(pos[2] - p[2]);
    if (x <= HALF && z + x / Math.sqrt(3) <= HEX) return i;
  }
  return -1;
}

function nearest(b: Boss, from: V3, act: string, except = -1): number {
  let best = Infinity, found = -1;
  for (let i = 0; i < b.parts!.length; i++) {
    const p = cell(b, i);
    if (i === except || p.act !== act) continue;
    const d = flatDist(p.pos, from);
    if (d >= best) continue;
    best = d;
    found = i;
  }
  return found;
}

function face(b: Boss, p: V3): void {
  if (flatDist(b.pos, p) > 0.2) b.heading = turnTo(b.heading, headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), 7 * STEP);
}

function reset(w: World, b: Boss): void {
  const target = PATTERNS[b.stage - 1], a = active(w);
  b.parts!.forEach((p, i) => mark(p, target.has(i) ? "target" : "blank"));
  b.x.actor = a.id;
  b.x.foot = onCell(a.pos);
  b.x.filled = b.x.wipes = b.x.blocks = b.x.inHoney = 0;
  b.x.total = target.size;
  b.x.swipe = b.x.stuckAt = -1;
  b.x.next = nearest(b, a.pos, "target", b.x.foot);
  b.x.cool = b.stage === 1 ? 3.4 : 2.8;
  b.x.lessonFor = 0;
}

function startSwipe(w: World, b: Boss, i: number, demo = false): void {
  const p = cell(b, i);
  const d = flatDist(p.pos, active(w).pos);
  b.x.swipe = i;
  go(b, "strike", demo ? 1.2 : clamp(d / 6.3 + 1.05, 1.75, 3.25));
  tell(w, "warn", p.pos);
}

function finishPicture(w: World, b: Boss, i: number): void {
  for (const p of b.parts!) if (p.act === "filled") mark(p, "complete");
  b.x.swipe = b.x.next = -1;
  b.x.stuckAt = i;
  b.x.inHoney = 0;
  b.x.teach = 0;
  calmDown(w);
  go(b, "stuck", 1.4);
  tell(w, "complete", cell(b, i).pos);
}

function paint(w: World, b: Boss, a: Body): void {
  if (!isFit(a) || a.act === "squashed" || a.act === "bounce") return;
  const i = onCell(a.pos);
  if (i === b.x.foot && w.stick === null) return;
  b.x.foot = i;
  if (i < 0 || cell(b, i).act !== "target") return;
  mark(cell(b, i), "filled");
  b.x.filled++;
  if (b.x.teach) b.x.teach = b.x.lessonFor = 0;
  tell(w, "fill", cell(b, i).pos);
  if (b.x.filled === b.x.total) finishPicture(w, b, i);
  else if (i === b.x.next) b.x.next = nearest(b, a.pos, "target");
}

function lesson(w: World, b: Boss): void {
  if (b.x.teach) {
    b.x.lessonFor -= STEP;
    if (b.x.lessonFor <= 0 || !teacherOf(w)) b.x.teach = 0;
  } else if (b.act === "walk" && b.x.next >= 0 && wantsLesson(w, b)) {
    beginLesson(b);
    b.x.lessonFor = 3.1;
    tell(w, "teach", cell(b, b.x.next).pos);
  }
}

function intro(w: World, b: Boss): void {
  const mate = teacherOf(w);
  if (b.act === "enter") {
    if (b.t < b.dur || w.state.brief || !mate) return;
    b.x.actor = mate.id;
    b.x.demo = 1;
    b.x.next = nearest(b, mate.pos, "target");
    go(b, "walk");
    tell(w, "land");
  }
  if (!mate || b.x.demoEnd) return;
  if (b.act === "walk" && onCell(mate.pos) === b.x.next) {
    // An actual partner foot paints the demonstration tile, but it never contributes to the count.
    const p = cell(b, b.x.next);
    mark(p, "filled");
    tell(w, "fill", p.pos);
    startSwipe(w, b, b.x.next, true);
  }
  if (b.act !== "strike") return;
  const p = cell(b, b.x.swipe);
  aimNewspaper(w, b, p);
  if (b.t < b.dur) return;
  if (onCell(mate.pos) === b.x.swipe) tell(w, "block", p.pos);
  else {
    mark(p, "target");
    tell(w, "wipe", p.pos);
  }
  b.x.demoEnd = 1;
  b.x.swipe = -1;
  go(b, "walk");
}

function aimNewspaper(w: World, b: Boss, p: Part): void {
  glide(w, b, p.pos[0], p.pos[2], 5, 3.1, 0.75);
  face(b, p.pos);
}

function strike(w: World, b: Boss, a: Body): void {
  const p = cell(b, b.x.swipe);
  aimNewspaper(w, b, p);
  if (b.t < b.dur) return;
  if (isFit(a) && a.act !== "squashed" && a.act !== "bounce" && onCell(a.pos) === b.x.swipe) {
    b.x.blocks++;
    tell(w, "block", p.pos);
  } else if (p.act === "filled" && b.x.filled > 1) {
    mark(p, "target");
    b.x.filled--;
    b.x.wipes++;
    tell(w, "wipe", p.pos);
  }
  b.x.swipe = -1;
  b.x.cool = COOL[b.stage - 1] + Math.min(3, b.x.wipes) * 0.6;
  go(b, "walk");
}

function stuck(w: World, b: Boss): void {
  const p = cell(b, b.x.stuckAt);
  if (!b.x.inHoney) {
    glide(w, b, p.pos[0], p.pos[2], 8.5, 0.32, 0.7);
    face(b, p.pos);
    if (flatDist(b.pos, p.pos) > 0.55) return;
    b.x.inHoney = 1;
    b.t = 0;
    b.dur = 0.9;
    tell(w, "stuck", p.pos);
    return;
  }
  if (b.t < b.dur) return;
  if (b.stage < 3) {
    b.stage++;
    gotOn(b);
    reset(w, b);
    go(b, "walk");
  } else {
    go(b, "dizzy");
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
  }
}

export const queenbee: BossRules = {
  intro: 5,
  progress: ["fill", "block", "complete"],
  create(w, stage) {
    const b: Boss = {
      id: "queenbee", pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.62, size: 1, solid: 0,
      x: { ...aidX(), demo: 0, demoEnd: 0 },
      parts: COMB.map((pos): Part => ({ id: "comb", pos: at(pos), heading: 0, act: "blank", t: 0, dur: 0 })),
    };
    reset(w, b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.teach = 0;
    reset(w, b);
    go(b, "walk");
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
    if (w.state.phase === "bossIntro") {
      intro(w, b);
      return;
    }
    if (w.state.phase !== "boss") return;
    if (b.act === "stuck") {
      stuck(w, b);
      return;
    }
    stepAid(w, b);
    const a = active(w);
    if (b.x.actor !== a.id) {
      b.x.actor = a.id;
      b.x.foot = onCell(a.pos);
      if (b.x.next === b.x.foot) {
        const other = nearest(b, a.pos, "target", b.x.foot);
        if (other >= 0) b.x.next = other;
      }
    }
    paint(w, b, a);
    if (b.act === "stuck") return;
    if (b.act === "strike") {
      strike(w, b, a);
      return;
    }
    lesson(w, b);
    if (b.x.filled >= (b.stage === 1 ? 3 : 2) && flatDist(a.pos, NEAR_BOARD) < 8.7) b.x.cool -= STEP;
    glide(w, b, clamp(a.pos[0] * 0.5, -3.8, 3.8), -5.1, 3.8, 0.6, 0.75);
    face(b, a.pos);
    if (b.x.cool <= 0 && b.x.filled > 1) {
      const i = nearest(b, a.pos, "filled", onCell(a.pos));
      if (i >= 0 && flatDist(a.pos, cell(b, i).pos) < 8.2) startSwipe(w, b, i);
    }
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
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  across(w, a) {
    const b = boss(w);
    if (b.x.demo && b.x.actor === a.id && b.x.next >= 0) return cell(b, b.x.next).pos;
    if (b.x.teach && b.x.next >= 0) return cell(b, b.x.next).pos;
    return null;
  },
  show(w) {
    const b = boss(w);
    if (b.x.swipe >= 0) return [cell(b, b.x.swipe).pos, b.pos];
    if (b.x.next >= 0) return [cell(b, b.x.next).pos, b.pos];
    return [b.pos];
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
    if (w.state.phase !== "boss" || CLOSED.has(b.act) || b.act === "stuck") return null;
    if (b.x.swipe >= 0) return { hint: "bee-guard", at: cell(b, b.x.swipe).pos, first: true };
    return b.x.next >= 0 ? { hint: "bee-trace", at: cell(b, b.x.next).pos } : null;
  },
};
