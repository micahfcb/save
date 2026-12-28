/** Slide a cube into the skating lane. In the later rounds, put another cube behind it first. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { calmDown } from "../cheek.ts";
import { clamp, dirX, dirZ, distToLine, hyp } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

export const ICE_SIDE = 2;
const HALF = ICE_SIDE / 2, RINK_X = 8.8, RINK_Z = 7.2;
const PRIMARY = 0, STOPPER = 1, BANK = 2, GOAL = 3, GUIDE = 4;
const LEFT = -8.3, SKATE = 10.8, SMALL = 0.48;
const STILL = new Set(["dizzy", "carried", "flying", "jailed"]);
const SOLID = new Set(["ready", "slide", "parked", "miss"]);
type Part = NonNullable<Boss["parts"]>[number];
type Cube = typeof PRIMARY | typeof STOPPER;

const boss = (w: World) => w.state.boss!;
const part = (b: Boss, i: number) => b.parts![i];
const cubeAxis = (i: Cube): 0 | 2 => i === PRIMARY ? 2 : 0;
const direction = (b: Boss, i: Cube): number => i === PRIMARY || b.stage === 3 ? -1 : 1;
const heading = (axis: 0 | 2, dir: number) => axis === 2 ? (dir < 0 ? 0 : Math.PI) : dir * Math.PI / 2;
const tell = (w: World, what: string, p: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(p), stage: boss(w).stage });

function mark(p: Part, act: string, dur = 0): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur });
}

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function home(b: Boss, i: Cube): V3 {
  if (i === PRIMARY) return [b.x.targetX, 0, 5];
  return [b.stage === 1 ? 0 : b.stage === 2 ? -5 : 7.4, 0, -2];
}

function setup(b: Boss): void {
  b.x.targetX = b.stage === 3 ? 3.2 : 0;
  b.x.block = -1;
  b.x.target = 0;
  b.x.lined = 0;
  b.x.teach = 0;
  b.x.lessonFor = 0;
  b.vel = [0, 0, 0];
  b.pos = [LEFT, 0, 0];
  b.heading = Math.PI / 2;
  const main = part(b, PRIMARY), stop = part(b, STOPPER), bank = part(b, BANK), goal = part(b, GOAL);
  main.pos = home(b, PRIMARY);
  main.heading = 0;
  stop.pos = home(b, STOPPER);
  stop.heading = heading(0, direction(b, STOPPER));
  bank.pos = [b.stage === 3 ? 1.2 : 2, 0, -2];
  goal.pos = [b.x.targetX, 0.045, 0];
  mark(main, "ready");
  mark(stop, b.stage === 1 ? "parked" : "ready");
  mark(bank, b.stage === 1 ? "off" : "parked");
  mark(goal, "open");
  mark(part(b, GUIDE), "off");
  go(b, "wait");
}

function subject(b: Boss): Cube {
  return part(b, STOPPER).act === "ready" ? STOPPER : PRIMARY;
}

function backOf(b: Boss, i: Cube): V3 {
  const p = at(part(b, i).pos);
  p[cubeAxis(i)] -= direction(b, i) * 2.38;
  return p;
}

function linedUp(b: Boss, u: Body, i: Cube): boolean {
  const p = part(b, i).pos, axis = cubeAxis(i), cross = axis === 0 ? 2 : 0;
  return (p[axis] - u.pos[axis]) * direction(b, i) > 0.68 &&
    (p[axis] - u.pos[axis]) * direction(b, i) < 4.8 && Math.abs(p[cross] - u.pos[cross]) < 1.25;
}

function approach(b: Boss, u: Body, i: Cube): V3 {
  const p = part(b, i).pos, axis = cubeAxis(i), cross = axis === 0 ? 2 : 0;
  const back = backOf(b, i);
  const behind = (p[axis] - u.pos[axis]) * direction(b, i);
  if (behind < 1.65) {
    const offset = u.pos[cross] - p[cross];
    back[cross] += (offset < -0.12 ? -1 : 1) * 2.58;
    if (Math.abs(offset) < 2.02) back[axis] = u.pos[axis];
  }
  if (i === STOPPER) {
    const main = part(b, PRIMARY).pos;
    if (distToLine(main[0], main[2], u.pos[0], u.pos[2], back[0], back[2]) < 1.92) {
      return [main[0] + 2.66 * Math.sign(back[0] - main[0]), 0, u.pos[2]];
    }
  }
  return back;
}

function guide(w: World, b: Boss, u: Body): void {
  const g = part(b, GUIDE), i = subject(b);
  if (b.x.block >= 0 || b.act !== "wait") {
    mark(g, "off");
    b.x.lined = 0;
    return;
  }
  const ready = linedUp(b, u, i);
  if (ready && !b.x.lined) tell(w, "line", part(b, i).pos);
  b.x.lined = ready ? 1 : 0;
  g.pos = ready ? at(part(b, i).pos) : approach(b, u, i);
  g.heading = heading(cubeAxis(i), direction(b, i));
  mark(g, ready ? "push" : "line");
}

function getPush(w: World, b: Boss, u: Body, i: Cube, demo: boolean): number {
  const p = part(b, i);
  if (p.act !== "ready" || !isFit(u) || u.carries !== undefined || ["squashed", "spin", "bounce"].includes(u.act)) return 0;
  const axis = cubeAxis(i), cross = axis === 0 ? 2 : 0;
  const place = p.pos[axis] - u.pos[axis], side = Math.abs(p.pos[cross] - u.pos[cross]);
  if (Math.abs(place) < 0.38 || Math.abs(place) > 1.82 || side > 1.12) return 0;
  const dir = Math.sign(place);
  if (demo) return dir === direction(b, i) ? dir : 0;
  if (w.stick === null) return 0;
  const input = axis === 0 ? dirX(w.stick) : dirZ(w.stick);
  return input * dir > 0.54 ? dir : 0;
}

function slide(w: World, b: Boss, i: Cube, dir: number): void {
  const p = part(b, i), axis = cubeAxis(i), cross = axis === 0 ? 2 : 0;
  let to = ((axis === 0 ? RINK_X : RINK_Z) - HALF) * dir;
  let meets = -1;
  for (const j of [PRIMARY, STOPPER, BANK]) {
    const wall = part(b, j);
    if (j === i || wall.act !== "parked" || Math.abs(wall.pos[cross] - p.pos[cross]) >= ICE_SIDE) continue;
    const stop = wall.pos[axis] - ICE_SIDE * dir;
    if ((stop - p.pos[axis]) * dir <= 0.02 || (stop - to) * dir >= 0) continue;
    to = stop;
    meets = j;
  }
  // A cube close to the board edge can still be pushed outward. It immediately starts its visible return.
  if ((to - p.pos[axis]) * dir < 0) to = p.pos[axis];
  b.x.block = i;
  b.x.target = to;
  b.x.meets = meets;
  b.x.pushDir = dir;
  p.heading = heading(axis, dir);
  mark(p, "slide");
  tell(w, "slide", p.pos);
}

function moveCube(w: World, b: Boss): void {
  const i = b.x.block as Cube, p = part(b, i), axis = cubeAxis(i);
  if (p.act === "slide") {
    const d = b.x.target - p.pos[axis];
    p.pos[axis] += Math.sign(d) * Math.min(Math.abs(d), STEP * 8.6);
    if (Math.abs(d) > STEP * 8.6 + 1e-6) return;
    const right = i === PRIMARY
      ? b.x.meets === STOPPER && Math.abs(p.pos[2]) < 0.05
      : b.x.meets === BANK && Math.abs(p.pos[0] - b.x.targetX) < 0.05;
    if (!right) {
      mark(p, "miss", 0.47);
      tell(w, "miss", p.pos);
      return;
    }
    b.x.block = -1;
    b.x.lined = 0;
    mark(p, "parked");
    tell(w, "park", p.pos);
    if (!b.x.demo) gotOn(b);
    if (i === PRIMARY) {
      mark(part(b, GOAL), "wall");
      go(b, "windup", 0.52);
    }
  } else if (p.act === "miss" && p.t >= p.dur) {
    b.x.from = p.pos[axis];
    mark(p, "return", 0.95);
    tell(w, "reset", p.pos);
  } else if (p.act === "return") {
    const k = clamp(p.t / p.dur, 0, 1), ease = k * k * (3 - 2 * k);
    const dest = home(b, i);
    p.pos[axis] = b.x.from + (dest[axis] - b.x.from) * ease;
    p.pos[1] = 0.42 * Math.sin(k * Math.PI);
    if (k < 1) return;
    p.pos = dest;
    mark(p, "ready");
    b.x.block = -1;
    b.x.lined = 0;
  }
}

function wait(w: World, b: Boss, demo: boolean): void {
  const u = demo ? teacherOf(w) : active(w);
  if (b.x.block >= 0) {
    moveCube(w, b);
    mark(part(b, GUIDE), "off");
    return;
  }
  if (!u) return;
  guide(w, b, u);
  const choices: Cube[] = demo ? [PRIMARY] : [subject(b), PRIMARY, STOPPER];
  for (const i of choices) {
    const dir = getPush(w, b, u, i, demo);
    if (!dir) continue;
    slide(w, b, i, dir);
    break;
  }
}

function skate(w: World, b: Boss): void {
  const wall = part(b, PRIMARY);
  const impact = wall.pos[0] - HALF - 0.72;
  b.pos[0] = Math.min(impact, b.pos[0] + SKATE * STEP);
  if (b.pos[0] < impact) return;
  b.vel[0] = 0;
  go(b, "crash", 0.92);
  tell(w, "crash", wall.pos);
  if (!b.x.demo) calmDown(w);
}

export const yeti: BossRules = {
  intro: 5.7,
  progress: ["line", "slide", "park", "crash"],
  create(_w, stage) {
    const p = (id: string): Part => ({ id, pos: [0, 0, 0], act: "off", heading: 0, t: 0, dur: 0 });
    const b: Boss = {
      id: "yeti", pos: [LEFT, 0, 0], vel: [0, 0, 0], heading: Math.PI / 2, stage, act: "enter", t: 0, dur: 0.55,
      solid: 0, size: 1, x: { ...aidX(), lane: 0, demo: 0 },
      parts: [p("ice-block"), p("ice-stop"), p("ice-bank"), p("ice-goal"), p("ice-guide")],
    };
    setup(b);
    go(b, "enter", 0.55);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    setup(b);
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
    if (STILL.has(b.act)) return;
    if (b.act === "enter" && b.t >= b.dur && !w.state.brief && b.stage === 1) {
      b.x.demo = 1;
      go(b, "wait");
      tell(w, "land");
    }
    if (b.act === "wait") {
      if (w.state.phase === "boss" && !b.x.demo) {
        stepAid(w, b);
        if (b.x.teach && (b.x.lessonFor -= STEP) <= 0) b.x.teach = 0;
        if (b.x.block < 0 && wantsLesson(w, b)) {
          beginLesson(b);
          b.x.lessonFor = 3.5;
          tell(w, "teach", part(b, subject(b)).pos);
        }
      }
      wait(w, b, !!b.x.demo);
    } else if (b.act === "windup" && b.t >= b.dur) {
      b.vel[0] = SKATE;
      go(b, "skate");
      tell(w, "skate");
    } else if (b.act === "skate") {
      skate(w, b);
    } else if (b.act === "crash" && b.t >= b.dur && !b.x.demo) {
      if (b.stage < 3) {
        b.stage++;
        gotOn(b);
        setup(b);
      } else {
        go(b, "dizzy");
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
      }
    }
  },
  spots: () => [],
  bulks(w) {
    const b = boss(w);
    if (STILL.has(b.act)) return [];
    return b.parts!.slice(0, BANK + 1).filter((p) => SOLID.has(p.act)).map((p) => ({
      x: p.pos[0], z: p.pos[2], heading: 0, half: HALF, front: HALF, back: HALF,
    }));
  },
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(x - b.pos[0], z - b.pos[2]) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, a) {
    boss(w).heading = a;
  },
  across(w, u) {
    const b = boss(w);
    if (b.x.demo && b.act === "wait" && b.x.block < 0) return linedUp(b, u, PRIMARY) ? part(b, PRIMARY).pos : backOf(b, PRIMARY);
    if (b.x.teach && b.act === "wait" && b.x.block < 0) return approach(b, u, subject(b));
    return null;
  },
  show(w) {
    const b = boss(w);
    return STILL.has(b.act) ? [b.pos] : [b.pos, part(b, PRIMARY).pos, part(b, GOAL).pos, part(b, STOPPER).pos];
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
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.act !== "wait" || b.x.block >= 0 || w.state.phase !== "boss") return null;
    const g = part(b, GUIDE);
    return g.act === "off" ? null : { hint: g.act === "line" ? "ice-line" : "ice-push", at: g.pos, first: true };
  },
};
