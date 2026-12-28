/** Read the printed clue, choose a trail and actually follow it to the barrel. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { calmDown } from "../cheek.ts";
import { clamp, headingOf, hyp } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

const SIGN: V3 = [0, 1.24, 11.45], WATER: V3 = [0, 0.025, 2.55], HIDE: V3 = [0, 0, -9.5];
const SIDES = [-6.65, 6.65, 0];
const TRACKS: [number, number][][][] = [
  [
    [[-1.1, 9.8], [-2.1, 8.1], [-3.44, 6.25], [-4.65, 4.18], [-5.64, 1.79], [-6.22, -0.72], [-6.52, -3.15]],
    [[1.1, 9.8], [2.2, 8.1], [3.5, 6.25], [4.73, 4.18], [5.8, 1.79], [6.2, -0.72], [6.51, -3.15]],
  ],
  [
    [[-1.45, 9.85], [-3.47, 8.3], [-4.05, 5.85], [-1.75, 3.55], [1.18, 1.65], [3.8, -0.64], [5.72, -3.26]],
    [[1.45, 9.85], [3.47, 8.3], [4.05, 5.85], [1.75, 3.55], [-1.18, 1.65], [-3.8, -0.64], [-5.72, -3.26]],
  ],
  [
    [[-2, 10.1], [-4.13, 8.03], [-5.95, 5.39], [-4.33, 3.03], [-2.0, 0.69], [-3.85, -1.66], [-5.86, -3.91]],
    [[2, 10.15], [3.06, 8.2], [0.92, 5.56], [-1.51, 3.25], [0.63, 0.61], [3.64, -1.29], [5.89, -3.91]],
    [[0, 10.18], [1.11, 8.01], [3.84, 5.96], [4.58, 3.25], [2.39, 0.79], [0.8, -1.31], [0, -3.66]],
  ],
];
const PATTERNS = [
  [[0, 1.02, 0], [1, 0.83, 0]],
  [[2, 0.97, 0], [2, 0.61, 0]],
  [[1, 0.91, 1], [1, 0.91, 0], [0, 0.67, 1]],
];
const BARREL = 2, PRINT = 5, GUIDE = 26, TOY = 27, STEPS = 7;
const SMALL = 0.47;
const CLOSED = new Set(["dizzy", "carried", "flying", "jailed"]);
type Part = NonNullable<Boss["parts"]>[number];

export const sneakyPrint = (b: Boss, i: number, n: number): Part => b.parts![PRINT + i * STEPS + n];
export const sneakyBarrel = (b: Boss, i: number): Part => b.parts![BARREL + i];
export const SNEAKY_STEPS = STEPS;
const boss = (w: World) => w.state.boss!;
const part = (b: Boss, i: number) => b.parts![i];
const tell = (w: World, what: string, p: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(p), stage: boss(w).stage });
const coached = (b: Boss) => b.stage === 1 && b.x.shows > 0 && !b.x.demo;
const shapeMatches = (b: Boss, i: number) => b.x["shape" + i] === b.x.signShape
  && b.x["size" + i] === b.x.signSize && b.x["back" + i] === b.x.signBack;
export const matchingTrail = (b: Boss) => [0, 1, 2].slice(0, b.x.trails).find((i) => shapeMatches(b, i)) ?? -1;

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function mark(p: Part, act: string, dur = 0): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur });
}

function barrelHome(b: Boss, i: number): V3 {
  const slot = b.stage === 2 && i < 2 ? 1 - i : i;
  return [SIDES[slot], 0, slot === 2 ? -5.7 : -5.65];
}

function setup(w: World, b: Boss): void {
  const r = b.stage - 1, x = b.x, forms = PATTERNS[r], map = TRACKS[r];
  x.trails = map.length;
  x.actor = active(w).id;
  x.read = x.eliminated = x.readAgain = x.demoEnd = x.lessonFor = x.teach = 0;
  x.last = -1;
  if (b.stage === 1 && !x.shows) x.due = 24;
  const rotate = ((w.state.setup.seed + b.stage) % x.trails + x.trails) % x.trails;
  [x.signShape, x.signSize, x.signBack] = forms[0];
  x.correct = rotate;
  x.puddleR = [0, 2.15, 3.1][r];
  b.heading = Math.PI;
  b.pos = at(HIDE);
  part(b, 0).pos = at(SIGN);
  part(b, 0).heading = Math.PI;
  mark(part(b, 0), "sign");
  part(b, 1).pos = at(WATER);
  mark(part(b, 1), r ? "wet" : "off");
  part(b, GUIDE).pos = at(SIGN);
  mark(part(b, GUIDE), "off");
  for (let i = 0; i < 3; i++) {
    const available = i < x.trails;
    const [shape, size, backward] = forms[(i - rotate + x.trails) % x.trails];
    x["shape" + i] = shape;
    x["size" + i] = size;
    x["back" + i] = backward;
    x["seen" + i] = 0;
    const barrel = sneakyBarrel(b, i);
    barrel.pos = barrelHome(b, i);
    barrel.heading = Math.PI;
    mark(barrel, available ? "shut" : "off");
    const toy = part(b, TOY + i);
    toy.pos = at(barrel.pos);
    toy.heading = Math.PI;
    mark(toy, "off");
    for (let n = 0; n < STEPS; n++) {
      const p = sneakyPrint(b, i, n);
      if (!available) {
        mark(p, "off");
        continue;
      }
      const [px, pz] = map[i][n], [nx, nz] = map[i][n + 1] ?? [barrel.pos[0], barrel.pos[2]];
      p.pos = [px, 0.043, pz];
      p.heading = headingOf(nx - px, nz - pz) + (backward ? Math.PI : 0);
      const wet = r > 0 && flatDist(WATER, p.pos) < x.puddleR && n >= 2 && n <= 4;
      mark(p, wet ? "washed" : "fresh");
    }
  }
  go(b, "trail");
}

function read(w: World, b: Boss, u: Body): void {
  if (flatDist(u.pos, SIGN) > 1.55) return;
  if (!b.x.read || b.x.readAgain > 0) tell(w, "clue", SIGN);
  b.x.read = 1;
  b.x.readAgain = 0;
  mark(part(b, 0), "read");
  mark(part(b, GUIDE), "off");
}

function study(w: World, b: Boss, u: Body): void {
  const room = coached(b) ? Math.min(1.7, 1.23 + b.x.shows * 0.09) : 1.03;
  const take = b.x.demo ? 2 : STEPS;
  for (let i = 0; i < b.x.trails; i++) {
    if (b.x.eliminated & (1 << i)) continue;
    for (let n = 0; n < take; n++) {
      const p = sneakyPrint(b, i, n);
      if (p.act !== "fresh" || flatDist(u.pos, p.pos) > room) continue;
      b.x["seen" + i] |= 1 << n;
      mark(p, "traced");
      tell(w, "trace", p.pos);
    }
  }
}

export function readEnough(b: Boss, i: number): boolean {
  const marks = b.x["seen" + i];
  const before = (marks & 0b0000111) !== 0;
  const after = (marks & 0b1100000) !== 0;
  if (!before || !after) return false;
  if (b.stage < 3) return true;
  let count = 0;
  for (let n = 0; n < STEPS; n++) if (marks & (1 << n)) count++;
  return count >= 3;
}

function decoy(w: World, b: Boss, i: number): void {
  const p = sneakyBarrel(b, i), toy = part(b, TOY + i);
  b.x.eliminated |= 1 << i;
  toy.pos = [p.pos[0], 0.46, p.pos[2]];
  mark(toy, "pop", 0.54);
  mark(p, "wrong", 0.54);
  for (let n = 0; n < STEPS; n++) mark(sneakyPrint(b, i, n), "cleared");
  tell(w, "wrong", p.pos);
  tell(w, "clear", p.pos);
}

function rollWrong(b: Boss): void {
  for (let i = 0; i < b.x.trails; i++) {
    const p = sneakyBarrel(b, i), toy = part(b, TOY + i), home = barrelHome(b, i);
    const side = Math.sign(home[0]) || 1;
    if (p.act === "wrong") {
      const k = clamp(p.t / p.dur, 0, 1);
      toy.pos[1] = 0.46 + 1.66 * Math.sin(k * Math.PI * 0.86);
      if (k === 1) {
        mark(p, "rolling", 0.92);
        mark(toy, "away", 0.92);
      }
    } else if (p.act === "rolling") {
      const k = clamp(p.t / p.dur, 0, 1);
      const x = home[0] + side * 3.1 * k, z = home[2] - 1.0 * k;
      p.pos = [x, 0.25 * Math.sin(k * Math.PI), z];
      toy.pos = [x, 0.42 + 0.34 * (1 - k), z];
      p.heading = headingOf(side, -0.3);
      if (k === 1) {
        mark(p, "off");
        mark(toy, "off");
      }
    }
  }
}

function peek(w: World, b: Boss, i: number): void {
  const p = sneakyBarrel(b, i);
  mark(p, "open");
  b.x.findX = p.pos[0];
  b.x.findZ = p.pos[2];
  b.x.readAgain = 0;
  b.x.escapeX = p.pos[0] + (p.pos[0] === 0 ? 2.6 : -Math.sign(p.pos[0]) * 2.6);
  b.x.escapeZ = p.pos[2] + 1.5;
  b.pos = [p.pos[0], 0.3, p.pos[2]];
  go(b, "peek", 0.66);
  tell(w, "peek", p.pos);
  calmDown(w);
}

function choose(w: World, b: Boss, u: Body): void {
  const r = coached(b) ? Math.min(2.18, 1.69 + b.x.shows * 0.09) : 1.26;
  const i = [0, 1, 2].slice(0, b.x.trails).find((j) => sneakyBarrel(b, j).act === "shut" && flatDist(sneakyBarrel(b, j).pos, u.pos) <= r) ?? -1;
  if (i < 0) {
    b.x.last = -1;
    return;
  }
  if (i !== b.x.correct) {
    decoy(w, b, i);
    return;
  }
  if (readEnough(b, i)) {
    peek(w, b, i);
    return;
  }
  if (b.x.last === i) return;
  b.x.last = i;
  b.x.readAgain = 5.2;
  tell(w, "review", SIGN);
}

function runOut(w: World, b: Boss): void {
  if (b.act === "peek") {
    const k = clamp(b.t / b.dur, 0, 1);
    b.pos[1] = 0.29 + 1.64 * Math.sin(k * Math.PI * 0.8);
    if (k < 1) return;
    b.x.jumpY = b.pos[1];
    go(b, "scurry", 0.82);
    tell(w, "found");
    return;
  }
  const k = clamp(b.t / b.dur, 0, 1), x = b.x;
  b.pos = [x.findX + (x.escapeX - x.findX) * k, x.jumpY * (1 - k) + 0.49 * 4 * k * (1 - k), x.findZ + (x.escapeZ - x.findZ) * k];
  b.heading = headingOf(x.escapeX - x.findX, x.escapeZ - x.findZ) + (b.stage === 3 ? Math.PI : 0);
  if (k < 1) return;
  if (b.stage < 3) {
    b.stage++;
    gotOn(b);
    setup(w, b);
  } else {
    go(b, "dizzy");
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
  }
}

export const sneaky: BossRules = {
  intro: 5.6,
  progress: ["clue", "trace", "clear", "peek", "found"],
  create(w, stage) {
    const p = (id: string): Part => ({ id, pos: [0, 0, 0], heading: 0, act: "off", t: 0, dur: 0 });
    const many = (id: string, n: number) => Array.from({ length: n }, () => p(id));
    const b: Boss = { id: "sneaky", pos: at(HIDE), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.49, size: 1, solid: 0,
      x: { ...aidX(), demo: 0 }, parts: [p("clue"), p("puddle"), ...many("barrel", 3), ...many("print", 21), p("guide"), ...many("toy", 3)] };
    setup(w, b);
    go(b, "enter", 0.49);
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
    if (b.act === "peek" || b.act === "scurry") {
      runOut(w, b);
      return;
    }
    if (b.act === "enter") {
      const mate = teacherOf(w);
      if (b.t < b.dur || !mate || b.stage !== 1 || w.state.brief) return;
      b.x.demo = 1;
      b.x.actor = mate.id;
      go(b, "trail");
      tell(w, "land", SIGN);
    }
    const u = b.x.demo ? w.byId.get(b.x.actor) : active(w);
    if (!u || !isFit(u) || u.carries !== undefined || u.act === "squashed") return;
    if (b.x.demoEnd) return;
    rollWrong(b);
    read(w, b, u);
    study(w, b, u);
    if (b.x.demo) {
      if ((b.x["seen" + b.x.correct] & 0b11) === 0b11) b.x.demoEnd = 1;
      return;
    }
    b.x.actor = u.id;
    b.x.readAgain = Math.max(0, b.x.readAgain - STEP);
    stepAid(w, b);
    if (b.x.teach && (b.x.lessonFor -= STEP) <= 0) b.x.teach = 0;
    if (wantsLesson(w, b)) {
      beginLesson(b);
      b.x.lessonFor = 3.3;
      tell(w, "teach", SIGN);
    }
    const g = part(b, GUIDE);
    mark(g, !b.x.read || b.x.readAgain > 0 ? "clue" : "off");
    choose(w, b, u);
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
    if (b.x.demo && b.x.actor === u.id && !b.x.demoEnd) {
      if (!b.x.read) return SIGN;
      const path = b.x.correct, i = b.x["seen" + path] & 1 ? 1 : 0;
      return sneakyPrint(b, path, i).pos;
    }
    return b.x.teach ? SIGN : null;
  },
  show(w) {
    const b = boss(w);
    return CLOSED.has(b.act) ? [b.pos] : [SIGN, WATER, sneakyBarrel(b, 0).pos, sneakyBarrel(b, 1).pos];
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
    if (w.state.phase !== "boss" || b.act !== "trail") return null;
    if (b.x.readAgain > 0) return { hint: "sneaky-review", at: SIGN, first: true };
    return b.x.read ? { hint: "sneaky-compare", at: null, first: true } : { hint: "sneaky-clue", at: SIGN, first: true };
  },
};
