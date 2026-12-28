/** Push the books from thin to thick, then walk up the finished stairs. */
import { HOVER, STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { calmDown } from "../cheek.ts";
import { clamp, dirX, dirZ, headingOf, hyp } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

export const BOOK_HOME: V3[] = [[-4.6, 0, 8.5], [4.7, 0, 7.75], [-4.65, 0, 3.75], [4.7, 0, 3.2]];
export const BOOK_THICKNESS = [0.57, 1.14, 1.83, 2.53];
const STAIR_Z = [7.55, 5.3, 3.05, 0.8];
const BOOKMARK: V3 = [6.5, 0.65, 0.1], HIDING: V3 = [0, 0, -4.55];
const GOAL = 4, LAMP = 8, PAGE = 9, GUIDE = 10;
const SMALL = 0.47;
const CLOSED = new Set(["dizzy", "carried", "flying", "jailed"]);
type Part = NonNullable<Boss["parts"]>[number];

const boss = (w: World) => w.state.boss!;
const part = (b: Boss, i: number) => b.parts![i];
const tell = (w: World, what: string, p: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(p), stage: boss(w).stage });

export const bookHome = (b: Boss, i: number): V3 => b.stage === 2 && i === 1 ? [5.75, 0, 0.98] : BOOK_HOME[i];
export const bookGoal = (b: Boss, i: number): Part => part(b, GOAL + i);
export const stairHeight = (b: Boss) => BOOK_THICKNESS[b.x.need - 1] + 0.56;
const coached = (b: Boss) => b.stage === 1 && b.x.shows > 0 && !b.x.demo;

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function mark(p: Part, act: string, dur = 0): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur });
}

function stairs(w: World, b: Boss): void {
  const x = b.x;
  x.need = b.stage === 1 ? 3 : 4;
  x.placed = x.next = x.climb = x.height = x.beam = x.demoDone = x.teach = x.lessonFor = x.offStair = 0;
  x.slide = -1;
  x.actor = active(w).id;
  if (b.stage === 1 && !x.shows) x.due = 23;
  b.heading = Math.PI;
  b.pos = at(HIDING);
  for (let i = 0; i < 4; i++) {
    const p = part(b, i), g = bookGoal(b, i);
    x["thick" + i] = BOOK_THICKNESS[i];
    p.pos = at(bookHome(b, i));
    p.heading = Math.PI;
    g.pos = [0, 0.042, STAIR_Z[i + 4 - x.need] ?? STAIR_Z[3]];
    mark(g, i === 0 ? "next" : i < x.need ? "open" : "off");
    mark(p, i >= x.need ? "off" : b.stage === 2 && i === 1 ? "hidden" : b.stage === 3 && i === 3 ? "asleep" : "ready");
  }
  part(b, LAMP).pos = [0, stairHeight(b) + 0.85, -1.6];
  part(b, PAGE).pos = at(BOOKMARK);
  mark(part(b, LAMP), "off");
  mark(part(b, PAGE), b.stage === 2 ? "missing" : "off");
  mark(part(b, GUIDE), "off");
  go(b, "build");
}

export function bookApproach(b: Boss, i: number): V3 {
  const p = part(b, i).pos, side = Math.sign(p[0]) || 1;
  return [p[0] + side * 2.13, p[1], p[2]];
}

function touch(w: World, b: Boss, u: Body, i: number): boolean {
  const p = part(b, i), side = Math.sign(p.pos[0]);
  const dx = u.pos[0] - p.pos[0], dz = u.pos[2] - p.pos[2], d = hyp(dx, dz);
  const shown = coached(b) && i === b.x.next;
  const range = shown ? Math.min(3.07, 2.38 + 0.12 * b.x.shows) : 1.86;
  if (d > range) return false;
  if (b.x.demo) return i === b.x.next && dx * side > 1.03 && Math.abs(dz) < 1.17;
  const h = w.stick ?? (u.act === "move" && hyp(u.mind.vx, u.mind.vz) > 0.52 ? headingOf(u.mind.vx, u.mind.vz) : null);
  if (h === null) return false;
  if (shown && d > 0.19 && -(dx * dirX(h) + dz * dirZ(h)) > d * 0.38) return true;
  return (dx * side > 0.48 && Math.abs(dz) < 1.27 && dirX(h) * side < -0.43) ||
    (dz > 0.68 && Math.abs(dx) < 1.28 && dirZ(h) < -0.65);
}

function nudge(w: World, b: Boss, i: number): void {
  const p = part(b, i);
  if (p.act === "asleep") {
    mark(p, "wake", 0.67);
    tell(w, "wake", p.pos);
    return;
  }
  const x = b.x;
  const g = bookGoal(b, x.next);
  x.slide = i;
  x.fromX = p.pos[0];
  x.fromZ = p.pos[2];
  x.toX = i === x.next ? 0 : Math.sign(p.pos[0]) * 1.15;
  x.toZ = g.pos[2];
  mark(p, "sliding", 0.72);
  tell(w, "slide", p.pos);
}

function pull(w: World, b: Boss, i: number): void {
  const p = part(b, i), x = b.x;
  x.fromX = p.pos[0];
  x.fromZ = p.pos[2];
  [x.toX, , x.toZ] = bookHome(b, i);
  mark(p, "return", 0.77);
  tell(w, "pull", p.pos);
}

function moveBook(w: World, b: Boss, u: Body): void {
  const x = b.x, i = x.slide, p = part(b, i);
  if (p.act === "wrong") {
    const tab = [p.pos[0] + Math.sign(p.pos[0]) * 1.77, 0, p.pos[2] + 0.55] as V3;
    if (flatDist(u.pos, tab) < 0.94 || p.t >= p.dur) pull(w, b, i);
    return;
  }
  const k = clamp(p.t / p.dur, 0, 1), eased = k * k * (3 - 2 * k);
  p.pos = [x.fromX + (x.toX - x.fromX) * eased, 0.12 * Math.sin(Math.PI * eased), x.fromZ + (x.toZ - x.fromZ) * eased];
  if (k < 1) return;
  p.pos[1] = 0;
  if (p.act === "return") {
    mark(p, "ready");
    x.slide = -1;
    return;
  }
  if (i !== x.next) {
    mark(p, "wrong", 2.75);
    tell(w, "wrong", p.pos);
    return;
  }
  mark(p, "placed");
  mark(bookGoal(b, i), "filled");
  x.placed++;
  x.next++;
  x.slide = -1;
  x.beam = 0.68 * x.placed / x.need;
  mark(part(b, LAMP), "glow");
  tell(w, "lock", p.pos);
  if (x.demo) x.demoDone = 1;
  else if (x.placed === x.need) {
    gotOn(b);
    go(b, "climb");
  } else mark(bookGoal(b, x.next), part(b, x.next).act === "hidden" ? "missing" : "next");
}

function build(w: World, b: Boss, u: Body): void {
  for (let i = 0; i < b.x.need; i++) {
    const p = part(b, i);
    if (p.act === "wake" && p.t >= p.dur) mark(p, "ready");
  }
  if (b.x.slide >= 0) {
    moveBook(w, b, u);
    return;
  }
  const page = part(b, PAGE);
  if (page.act === "missing" && flatDist(u.pos, page.pos) < 1.34) {
    mark(page, "found");
    mark(part(b, 1), "ready");
    if (b.x.next === 1) mark(bookGoal(b, 1), "next");
    tell(w, "page", part(b, 1).pos);
  }
  for (let i = 0; i < b.x.need; i++) {
    const p = part(b, i);
    if ((p.act === "ready" || p.act === "asleep") && touch(w, b, u, i)) {
      nudge(w, b, i);
      return;
    }
  }
}

function height(u: Body, level: number): void {
  if (level < 0.005) return;
  // The shared settle step removes 9*STEP after this, as it does after any ordinary jump.
  u.pos[1] = HOVER + level + 9 * STEP;
}

function climb(w: World, b: Boss, u: Body): void {
  const x = b.x, z = u.pos[2], shown = coached(b);
  const entry = bookGoal(b, 0).pos[2];
  const next = x.climb < x.need ? bookGoal(b, x.climb) : null;
  // When a learner walks towards the lamp, line their feet up with the edge of the first stair.
  if (shown && u.mind.vz < -0.56 && Math.abs(u.pos[0]) < 3.8 && z < entry + 2.3 && z > -1.55) {
    u.pos[0] += clamp(-u.pos[0], -STEP * 5.6, STEP * 5.6);
  }
  const widthLimit = shown ? 2.19 : 1.45;
  const side = Math.abs(u.pos[0]) <= widthLimit && z < entry + 1.39 && z > -2.92;
  let high = 0;
  if (!side) {
    x.offStair += STEP;
    if (!shown || x.offStair > 0.49) x.climb = 0;
  } else {
    x.offStair = 0;
    if (next && Math.abs(next.pos[2] - z) <= (shown ? 1.27 : 1.09)) {
      x.climb++;
      tell(w, "step", [0, BOOK_THICKNESS[x.climb - 1], next.pos[2]]);
    }
    if (x.climb > 0) {
      let support = 0;
      for (let i = 0; i < x.climb; i++) if (z <= bookGoal(b, i).pos[2] + 1.14) support = BOOK_THICKNESS[i];
      high = support;
      if (x.climb === x.need && z <= (shown ? 0.13 : -0.48)) high = stairHeight(b);
    }
  }
  x.height += (high - x.height) * Math.min(1, STEP * 12);
  height(u, x.height);
  x.beam = 0.68 + 0.29 * x.climb / x.need;
  const reach = shown ? 2.03 : 0.96;
  const foot = shown ? BOOK_THICKNESS[x.need - 1] - 0.08 : stairHeight(b) - 0.21;
  if (high < stairHeight(b) || x.height < foot || flatDist(u.pos, part(b, LAMP).pos) > reach) return;
  mark(part(b, LAMP), "lit");
  x.beam = 1;
  b.pos = [0, stairHeight(b) - 0.2, -2.85];
  go(b, "rise", 1.48);
  mark(part(b, GUIDE), "off");
  tell(w, "lamp", part(b, LAMP).pos);
  tell(w, "rise", b.pos);
  calmDown(w);
}

function rise(w: World, b: Boss): void {
  const k = clamp(b.t / b.dur, 0, 1);
  const u = active(w), side = b.stage === 2 ? 1 : -1;
  b.pos = [side * 3.42 * k, (stairHeight(b) - 0.2) * (1 - k) + 1.18 * Math.sin(Math.PI * k), -2.85 + 0.89 * k];
  if (Math.abs(u.pos[0]) < 1.34 && u.pos[2] < -0.39 && u.pos[2] > -2.9 && isFit(u)) height(u, b.x.height);
  if (k < 1) return;
  if (b.stage < 3) {
    b.stage++;
    gotOn(b);
    stairs(w, b);
  } else {
    b.pos[1] = 0;
    go(b, "dizzy");
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
  }
}

function guide(b: Boss): void {
  const x = b.x, g = part(b, GUIDE);
  if (x.demoDone || b.act === "rise" || (x.slide >= 0 && part(b, x.slide).act !== "wrong")) {
    mark(g, "off");
  } else if (b.act === "climb") {
    const i = x.climb;
    g.pos = i < x.need ? at(bookGoal(b, i).pos) : at(part(b, LAMP).pos);
    mark(g, i < x.need ? "climb" : "lamp");
  } else if (x.slide >= 0) {
    const p = part(b, x.slide);
    g.pos = [p.pos[0] + Math.sign(p.pos[0]) * 1.77, 0.12, p.pos[2] + 0.55];
    mark(g, "pull");
  } else if (part(b, x.next).act === "hidden") {
    g.pos = at(part(b, PAGE).pos);
    mark(g, "gap");
  } else {
    g.pos = at(bookGoal(b, x.next).pos);
    mark(g, "size");
  }
}

export const bookworm: BossRules = {
  intro: 5.55,
  progress: ["slide", "lock", "pull", "page", "wake", "step", "lamp"],
  create(w, stage) {
    const p = (id: string): Part => ({ id, pos: [0, 0, 0], heading: 0, act: "off", t: 0, dur: 0 });
    const four = (id: string) => Array.from({ length: 4 }, () => p(id));
    const b: Boss = { id: "bookworm", pos: at(HIDING), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.55, size: 1, solid: 0,
      x: { ...aidX(), demo: 0 }, parts: [...four("book"), ...four("stair-goal"), p("lamp"), p("bookmark"), p("guide")] };
    stairs(w, b);
    go(b, "enter", 0.55);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    stairs(w, b);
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
    if (b.act === "rise") {
      rise(w, b);
      return;
    }
    if (b.act === "enter") {
      const demo = teacherOf(w);
      if (!demo || b.t < b.dur || b.stage !== 1 || w.state.brief) return;
      b.x.demo = 1;
      b.x.actor = demo.id;
      go(b, "build");
      tell(w, "land");
    }
    const u = b.x.demo ? w.byId.get(b.x.actor) : active(w);
    if (!u || !isFit(u) || u.carries !== undefined || u.act === "squashed" || b.x.demoDone) return;
    if (u.id !== b.x.actor) {
      b.x.actor = u.id;
      b.x.climb = b.x.height = 0;
    }
    if (!b.x.demo) {
      stepAid(w, b);
      if (b.x.teach && (b.x.lessonFor -= STEP) <= 0) b.x.teach = 0;
      if (b.act === "build" && wantsLesson(w, b)) {
        beginLesson(b);
        b.x.lessonFor = 3.3;
        tell(w, "teach", part(b, GUIDE).pos);
      }
    }
    if (b.act === "build") build(w, b, u);
    else if (b.act === "climb") climb(w, b, u);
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
    if (b.x.demo && b.x.actor === u.id && !b.x.demoDone) return bookApproach(b, b.x.next);
    if (b.x.teach && b.act === "build" && b.x.slide < 0 && part(b, b.x.next).act !== "hidden") return bookApproach(b, b.x.next);
    return null;
  },
  show(w) {
    const b = boss(w);
    return CLOSED.has(b.act) ? [b.pos] : [part(b, LAMP).pos, bookGoal(b, 0).pos, part(b, GUIDE).pos];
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
    return { hint: "book-" + g.act, at: g.act === "size" ? null : g.pos, first: true };
  },
};
