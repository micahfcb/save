/** Gather sticky rice, lead it onto the nori, and pull the two handles across the mat. */
import { STEP, type Boss, type Input, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf } from "../aid.ts";
import { play } from "../caught.ts";
import { calmDown } from "../cheek.ts";
import { clamp, headingOf, hyp, turnTo } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";
import { glide } from "./move.ts";

export const GRAIN_MATS: V3[] = [[0, 0, -2.7], [0, 0, -2.7], [0, 0, -3.45]];
const RICE: V3[][] = [
  [[-2.2, 0, 8.15], [2.45, 0, 5.87]],
  [[-4.6, 0, 6.45], [3.7, 0, 3.72]],
  [[-4.2, 0, 7.25], [0.3, 0, 5.7], [4.7, 0, 4.15], [-3.6, 0, 1.35]],
];
const HALF = 3.34, HANDLE = 3.68, PULL_TO = 1.68, REACH = 1.48, TUCK_REACH = 1.24, SMALL = 0.46;
const SLIDE = [0, 1.75, 2.30], HAUL = [0.78, 0.84, 0.9];
const DONE = new Set(["dizzy", "carried", "flying", "jailed"]);
const FREE = new Set(["idle", "move", "cheer", "swapIn"]);
const boss = (w: World) => w.state.boss!;
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

type Part = NonNullable<Boss["parts"]>[number];
const part = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), heading: 0, act, t: 0, dur: 0 });
const mat = (b: Boss) => b.parts![0];
const handle = (b: Boss, side: number) => b.parts![side < 0 ? 1 : 2];
const foldKey = (side: number) => side < 0 ? "left" : "right";
const lockKey = (side: number) => side < 0 ? "leftDone" : "rightDone";
const looseCorner = (b: Boss): V3 => [mat(b).pos[0] + b.x.loose * 1.73, 0.08, mat(b).pos[2] + 1.46];
const pullPoint = (b: Boss): V3 => [mat(b).pos[0] + b.x.side * (PULL_TO - 0.32), 0.08, mat(b).pos[2]];

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}
function mark(p: Part, act: string): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur: 0 });
}
function guide(b: Boss, p: V3, act: string): void {
  const g = b.parts![3];
  g.pos = at(p);
  mark(g, act);
}
function fit(u: Body): boolean {
  return isFit(u) && u.carries === undefined && FREE.has(u.act);
}

function updateHandles(b: Boss): void {
  for (const side of [-1, 1]) {
    const p = handle(b, side), amount = b.x[foldKey(side)];
    p.pos = [mat(b).pos[0] + side * (HANDLE + (PULL_TO - HANDLE) * amount), 0.08, mat(b).pos[2]];
    const live = ["ready", "fold", "miss", "tuck"].includes(b.act);
    mark(p, !live ? "off" : b.x[lockKey(side)] ? "folded" : b.x.side === side && b.act === "fold" ? "held" : "ready");
  }
}

function settleSeam(b: Boss): void {
  for (const side of [-1, 1]) {
    if (!b.x[lockKey(side)]) continue;
    const key = foldKey(side), target = b.x.loose === side ? 0.76 : 1;
    b.x[key] += clamp(target - b.x[key], -3.65 * STEP, 4.10 * STEP);
  }
}

function reset(w: World, b: Boss): void {
  const n = b.stage - 1;
  Object.assign(b.x, {
    demo: 0, actor: active(w).id, grains: 0, need: RICE[n].length, rolls: n, half: HALF, left: 0, right: 0,
    leftDone: 0, rightDone: 0, side: 0, hold: 0, press: 0, input: 0, pull: 0, fromX: 0, loose: 0,
    offset: 0, lean: 0, centered: 0, tucked: 0, clock: 0, drop: 0, teach: 0,
  });
  const center = GRAIN_MATS[n];
  b.pos = [0, 0, n === 0 ? -0.76 : -0.25];
  b.size = 1;
  b.heading = Math.PI;
  b.parts = [part("mat", center, n === 0 ? "open" : "slide"), part("pad", center, "off"), part("pad", center, "off"),
    part("guide", center, "off"), ...RICE[n].map((p, i) => part("rice", p, n === 2 && i >= 2 ? "off" : "loose"))];
  go(b, "gather");
  updateHandles(b);
  guide(b, RICE[n][0], "rice");
}

function walkHero(w: World, b: Boss, u: Body, input: Input): void {
  const [x, z] = input.move, length = hyp(x, z);
  const moving = fit(u) && b.act !== "rolled" && length > HERO.deadZone;
  const size = moving ? Math.max(1, length) : Infinity;
  const c = Math.cos(input.camera), s = Math.sin(input.camera);
  const vx = (x * c + z * s) / size, vz = (x * s - z * c) / size;
  const speed = b.x.hold ? 5.75 : HERO.speed;
  walk(w, u, vx, vz, speed, moving ? HERO.accel : HERO.brake);
  if (!fit(u)) return;
  const aim = b.x.hold ? headingOf(mat(b).pos[0] - u.pos[0], mat(b).pos[2] - u.pos[2]) : headingOf(vx, vz);
  if (moving || b.x.hold) u.heading = turnTo(u.heading, aim, HERO.turn * STEP);
  const act = moving ? "move" : "idle";
  if (act !== u.act && (u.act === "move" || u.act === "idle" || (u.dur && u.t >= u.dur))) setAct(u, act);
}

function moveMat(b: Boss): void {
  if (b.x.centered) return;
  b.x.clock += STEP;
  mat(b).pos[0] = Math.sin(b.x.clock * (b.stage === 2 ? 0.85 : 1.04)) * SLIDE[b.stage - 1];
}

function dropGrains(w: World, b: Boss): void {
  if (b.stage !== 3 || b.x.grains < 2) return;
  const turning = b.x.drop === 0;
  if (turning) {
    b.x.drop = 1;
    b.x.dropX = b.pos[0];
    b.x.dropZ = b.pos[2];
  }
  for (let i = 2; i < RICE[2].length; i++) {
    const p = b.parts![i + 4], goal = RICE[2][i];
    if (turning) mark(p, "fall");
    if (p.act !== "fall") continue;
    const f = Math.min(1, p.t / (i === 2 ? 0.54 : 0.67));
    p.pos = [b.x.dropX + (goal[0] - b.x.dropX) * f, (1 - f) * 0.64 + Math.sin(Math.PI * f) * 1.23,
      b.x.dropZ + (goal[2] - b.x.dropZ) * f];
    if (f >= 1) {
      mark(p, "loose");
      tell(w, "land", p.pos);
    }
  }
}

function collect(w: World, b: Boss, u: Body): void {
  const reach = b.x.demo ? 1.26 : b.stage === 1 && b.x.shows ? 1.53 : 1.23;
  for (const p of b.parts!.slice(4)) {
    if (p.act !== "loose" || flatDist(u.pos, p.pos) > reach) continue;
    mark(p, "taken");
    b.x.grains++;
    b.size = 1 + b.x.grains * 0.071;
    tell(w, "grain", p.pos);
  }
  dropGrains(w, b);
  if (b.x.grains >= b.x.need) go(b, "lead");
}

function lurePoint(b: Boss): V3 {
  const center = mat(b).pos, front = b.pos[2] >= center[2];
  return [center[0], 0.08, center[2] + (front ? -3.02 : 3.02)];
}

function leadOn(w: World, b: Boss): void {
  const [x, , z] = mat(b).pos;
  const dx = b.pos[0] - x, dz = b.pos[2] - z;
  if (Math.abs(dx) > (b.stage === 1 ? 1.03 : 1.22) || Math.abs(dz) > 0.91) return;
  b.x.centered = 1;
  b.x.offset = dx;
  b.x.lean = clamp(Math.abs(dx) * 0.78 + Math.abs(dz) * 0.22, 0, 1);
  b.pos[1] = 0.12;
  b.vel[0] = b.vel[2] = 0;
  mark(mat(b), "ready");
  go(b, "ready");
  tell(w, "center", mat(b).pos);
}

function chooseSide(b: Boss, u: Body): number {
  if (b.x.leftDone) return b.x.rightDone ? 0 : 1;
  if (b.x.rightDone) return -1;
  return flatDist(u.pos, handle(b, -1).pos) <= flatDist(u.pos, handle(b, 1).pos) ? -1 : 1;
}

function findHandle(b: Boss, u: Body): number {
  const side = chooseSide(b, u);
  return side && flatDist(u.pos, handle(b, side).pos) <= REACH ? side : 0;
}
function canTuck(b: Boss, u: Body): boolean {
  return !!b.x.loose && flatDist(u.pos, looseCorner(b)) <= TUCK_REACH;
}

function grabHandle(w: World, b: Boss, u: Body, side: number): void {
  b.x.side = side;
  b.x.hold = 1;
  b.x.fromX = (u.pos[0] - mat(b).pos[0]) * side;
  b.x.pull = 0;
  mark(mat(b), "fold");
  go(b, "fold");
  tell(w, "grip", handle(b, side).pos);
}

function roll(w: World, b: Boss): void {
  if (!b.x.demo) {
    b.x.rolls = b.stage;
    gotOn(b);
    calmDown(w);
  }
  mark(mat(b), "rolled");
  guide(b, mat(b).pos, "off");
  go(b, "rolled", b.stage === 3 ? 1.4 : 0.94);
  tell(w, "rolled", mat(b).pos);
}

function finishFold(w: World, b: Boss): void {
  const side = b.x.side, both = b.x[lockKey(-side)] === 1;
  b.x[lockKey(side)] = 1;
  b.x.hold = b.x.side = 0;
  tell(w, "fold", handle(b, side).pos);
  // An uneven load leaves this flap loose. Four grains can lift the final seam even on a clean approach.
  const open = !b.x.tucked && ((b.stage > 1 && b.x.lean > 0.65) || (b.stage === 3 && both));
  if (open) {
    b.x.loose = side;
    go(b, "miss", 0.34);
    tell(w, "miss", looseCorner(b));
  } else if (both) roll(w, b);
  else {
    mark(mat(b), "ready");
    go(b, "ready");
  }
}

function cancelPull(w: World, b: Boss): void {
  const side = b.x.side;
  b.x.hold = 0;
  go(b, "miss", 0.36);
  tell(w, "miss", handle(b, side).pos);
}

function pull(w: World, b: Boss, u: Body): void {
  const [x, , z] = mat(b).pos, side = b.x.side;
  const dist = Math.abs(u.pos[2] - z), reach = (u.pos[0] - x) * side;
  if (!b.x.input || !fit(u) || dist > 2.24 || reach > HANDLE + REACH + 0.42) return cancelPull(w, b);
  const length = Math.max(0.42, b.x.fromX - PULL_TO);
  const progress = clamp((b.x.fromX - reach) / length, 0, 1);
  b.x.pull = progress;
  const k = foldKey(side), delta = clamp(progress - b.x[k], -STEP * 4.2, STEP * 5.2);
  b.x[k] += delta;
  if (progress >= HAUL[b.stage - 1] && b.x[k] >= HAUL[b.stage - 1] - 0.045 && dist <= 1.51) finishFold(w, b);
}

function miss(b: Boss): void {
  if (b.x.side) b.x[foldKey(b.x.side)] = Math.max(0, b.x[foldKey(b.x.side)] - STEP * 3.2);
  if (b.t < b.dur) return;
  b.x.side = b.x.pull = 0;
  if (b.x.loose) go(b, "tuck");
  else {
    mark(mat(b), "ready");
    go(b, "ready");
  }
}

function tuck(w: World, b: Boss): void {
  const tip = looseCorner(b);
  b.x.tucked = 1;
  b.x.loose = 0;
  tell(w, "tuck", tip);
  if (b.x.leftDone && b.x.rightDone) roll(w, b);
  else {
    mark(mat(b), "ready");
    go(b, "ready");
  }
}

function showGuide(b: Boss, u: Body): void {
  if (b.act === "gather") {
    let nearest: Part | undefined;
    for (const p of b.parts!.slice(4)) {
      if (p.act === "loose" && (!nearest || flatDist(u.pos, p.pos) < flatDist(u.pos, nearest.pos))) nearest = p;
    }
    if (nearest) guide(b, nearest.pos, "rice");
    else if (b.stage === 3 && b.x.drop) guide(b, RICE[2][2], "rice");
  } else if (b.act === "lead") guide(b, lurePoint(b), "lead");
  else if (b.act === "fold") guide(b, pullPoint(b), "pull");
  else if (b.act === "tuck" || (b.act === "miss" && b.x.loose)) guide(b, looseCorner(b), "tuck");
  else if (["ready", "miss"].includes(b.act)) {
    const side = chooseSide(b, u);
    if (side) guide(b, handle(b, side).pos, "grab");
  }
}

function perform(w: World, b: Boss, u: Body): void {
  moveMat(b);
  if (b.act === "gather" || b.act === "lead") {
    const speed = b.x.demo ? 10.3 : 5.75;
    glide(w, b, u.pos[0], u.pos[2], speed, 1.52, 0.84);
    if (flatDist(u.pos, b.pos) > 0.32) b.heading = turnTo(b.heading, headingOf(u.pos[0] - b.pos[0], u.pos[2] - b.pos[2]), STEP * 7.3);
    if (b.act === "gather") collect(w, b, u);
    if (b.act === "lead") leadOn(w, b);
  } else if (b.act === "miss") miss(b);
  else if (b.act === "tuck" && b.x.press && canTuck(b, u)) tuck(w, b);
  else if (b.act === "ready" && b.x.press) {
    const side = findHandle(b, u);
    if (side) grabHandle(w, b, u, side);
  }
  if (b.act === "fold") pull(w, b, u);
  updateHandles(b);
  showGuide(b, u);
}

export const grain: BossRules = {
  intro: 6.65,
  progress: ["grain", "center", "grip", "fold", "tuck", "rolled"],
  create(w, stage) {
    const b: Boss = { id: "grain", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.71, size: 1, solid: 0, x: { ...aidX() } };
    reset(w, b);
    go(b, "enter", 0.71);
    return b;
  },
  begin(w) {
    reset(w, boss(w));
  },
  controls: {
    active(w) {
      return !!w.state.boss && ["boss", "bossIntro"].includes(w.state.phase) && !DONE.has(boss(w).act);
    },
    input(w, input, _attack, swap) {
      if (w.state.phase !== "boss") return;
      const b = boss(w), down = Number(!!input.grab);
      b.x.press = Number(down && !b.x.input);
      b.x.input = down;
      if (!b.x.hold && (swap || input.pick != null)) {
        const u = input.pick == null ? teacherOf(w) : w.byId.get(input.pick);
        if (u && u.id !== w.state.active && fit(u)) play(w, u);
      }
      walkHero(w, b, active(w), input);
    },
    buttons(w) {
      const b = boss(w), u = active(w);
      if (w.state.phase !== "boss" || !fit(u)) return;
      if (b.x.hold || (b.act === "ready" && findHandle(b, u)) || (b.act === "tuck" && canTuck(b, u))) w.state.grabs = "grab";
    },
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
    if (DONE.has(b.act) || w.state.phase === "lost") return;
    settleSeam(b);
    if (b.act === "rolled") {
      const [x, , z] = mat(b).pos;
      b.pos[0] += (x - b.pos[0]) * Math.min(1, STEP * 5.8);
      b.pos[1] += (0.24 - b.pos[1]) * Math.min(1, STEP * 5.8);
      b.pos[2] += (z - b.pos[2]) * Math.min(1, STEP * 5.8);
      if (b.x.demo || b.t < b.dur) return;
      if (b.stage < 3) {
        b.stage++;
        reset(w, b);
        b.x.input = Number(w.held.grab);
      } else {
        go(b, "dizzy");
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
      return;
    }
    if (w.state.phase === "bossIntro") {
      const mate = teacherOf(w);
      if (!mate || b.stage !== 1 || w.state.brief) return;
      if (b.act === "enter") {
        if (b.t < b.dur) return;
        b.x.demo = 1;
        b.x.actor = mate.id;
        go(b, "gather");
        tell(w, "land");
      }
      b.x.press = Number(b.act === "ready" || b.act === "tuck");
      b.x.input = 1;
      perform(w, b, mate);
      return;
    }
    const u = active(w);
    if (b.x.actor !== u.id) {
      b.x.actor = u.id;
      if (b.x.hold) cancelPull(w, b);
    }
    stepAid(w, b);
    if (w.tune.aid > 0 && b.stage === 1 && b.x.vain > 22 && !b.x.shows && w.cheek.idle < 2) {
      beginLesson(b);
      tell(w, "teach", b.parts![3].pos);
    }
    if (fit(u)) perform(w, b, u);
    else if (b.x.hold) cancelPull(w, b);
  },
  spots: () => [],
  bulks: () => [],
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, h) {
    boss(w).heading = h;
  },
  across(w) {
    const b = boss(w);
    return w.state.phase === "bossIntro" && !w.state.brief && b.stage === 1 ? b.parts![3].pos : null;
  },
  show(w) {
    const b = boss(w);
    return DONE.has(b.act) ? [b.pos] : [b.pos, mat(b).pos, b.parts![3].pos];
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
    go(b, "jailed", 2.38);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w), p = b.parts![3];
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (w.state.phase !== "boss" || p.act === "off") return null;
    return { hint: `grain-${p.act}`, at: p.pos, first: true };
  },
};
