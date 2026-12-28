/** The flock moves away from the active hero. Only the actual pen opening lets a sheep settle. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { calmDown } from "../cheek.ts";
import { cast } from "../ground.ts";
import { clamp, headingOf, hyp } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, partnerOf, say, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

export const COCKLE_FRONT = -5.45;
export const COCKLE_PEN: V3 = [0, 0, -8.15];
export const COCKLE_LEVER: V3 = [-5, 0.08, -5.02];
const HOMES: V3[][] = [
  [[-2.09, 0.12, 3.65], [0.19, 0.12, 3.18], [2.21, 0.12, 3.55]],
  [[-4.02, 0.12, 2.65], [-1.51, 0.12, 4.8], [1.35, 0.12, 4.36], [4.4, 0.12, 2.55]],
  [[-4.45, 0.12, 3.4], [-2.2, 0.12, 6], [0, 0.12, 3.8], [2.4, 0.12, 6.1], [4.4, 0.12, 2.8]],
];
const DUDE: V3[] = [[-5.65, 0, -2.7], [6.15, 0, -1.3], [-6.7, 0, -0.9]];
const BED: V3[] = [[-2.37, 0.12, -8.65], [0, 0.12, -9.17], [2.4, 0.12, -8.65], [-1.37, 0.12, -7.24], [1.54, 0.12, -7.12]];
const PEN = 5, GATE = 6, LEVER = 7, GUIDE = 8, CALL = 9;
const SMALL = 0.48;
const CLOSED = new Set(["dizzy", "carried", "flying", "jailed"]);
const IN = new Set(["settle", "penned", "off"]);
type Part = NonNullable<Boss["parts"]>[number];

const boss = (w: World) => w.state.boss!;
const part = (b: Boss, i: number) => b.parts![i];
const tell = (w: World, what: string, p: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(p), stage: boss(w).stage });
const coached = (b: Boss) => b.stage === 1 && b.x.shows > 0 && !b.x.demo;

function go(b: Boss, act: string, dur = 0): void {
  if (b.act !== act) Object.assign(b, { act, t: 0, dur });
}

function mark(p: Part, act: string, dur = 0): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur });
}

function reset(w: World, b: Boss): void {
  const x = b.x;
  x.count = x.gateX = x.guard = x.held = x.gateHint = x.gateOffer = x.clock = x.crow = x.called = x.callTime = x.teach = x.lessonFor = x.showEnd = 0;
  x.actor = active(w).id;
  x.target = -1;
  x.need = b.stage + 2;
  x.wayward = b.stage === 1 ? -1 : x.need - 1;
  x.gateW = [4.7, 4.0, 3.4][b.stage - 1];
  x.nextCrow = [999, 8.4, 6.7][b.stage - 1];
  if (b.stage === 1 && !x.shows) x.due = 21;
  b.pos = at(DUDE[b.stage - 1]);
  b.heading = Math.PI;
  for (let i = 0; i < 5; i++) {
    const p = part(b, i), home = HOMES[b.stage - 1][i];
    p.pos = at(home ?? COCKLE_PEN);
    p.heading = 0;
    x["vx" + i] = x["vz" + i] = x["owner" + i] = 0;
    x["touch" + i] = -999;
    mark(p, home ? "graze" : "off");
  }
  part(b, PEN).pos = at(COCKLE_PEN);
  part(b, GATE).pos = [0, 0.1, COCKLE_FRONT];
  part(b, LEVER).pos = at(COCKLE_LEVER);
  part(b, CALL).pos = [b.pos[0], 1.62, b.pos[2]];
  mark(part(b, PEN), "open");
  mark(part(b, GATE), b.stage === 1 ? "open" : "swing");
  mark(part(b, LEVER), b.stage === 1 ? "off" : "ready");
  mark(part(b, CALL), "off");
  mark(part(b, GUIDE), "off");
  go(b, "herd");
}

function changeActor(w: World, b: Boss, u: Body): void {
  const x = b.x;
  if (x.actor === u.id) return;
  const former = w.byId.get(x.actor);
  x.actor = u.id;
  const mate = partnerOf(w);
  if (b.stage > 1 && former && mate?.id === former.id && flatDist(former.pos, COCKLE_LEVER) < 1.75) {
    x.guard = former.id;
    x.gateHint = 1;
    x.gateOffer = 0;
  } else if (!mate || mate.id !== x.guard) {
    x.guard = 0;
  }
}

function gate(w: World, b: Boss, u: Body): void {
  const x = b.x, mate = partnerOf(w), p = part(b, GATE), lever = part(b, LEVER);
  x.gateOffer = Math.max(0, x.gateOffer - STEP);
  if (b.stage > 1 && !x.gateHint && mate && isFit(mate) && mate.carries === undefined && flatDist(u.pos, lever.pos) < 1.6) {
    x.gateHint = 1;
    x.gateOffer = 2.35;
  }
  const held = b.stage > 1 && !x.demo && x.guard > 0 && mate?.id === x.guard && isFit(mate) && flatDist(mate.pos, COCKLE_LEVER) < 1.35;
  const width = [4.7, 4.0, 3.4][b.stage - 1] + (held ? 1.64 : coached(b) ? 0.52 : 0);
  const drift = held ? 0 : [0, 0.95, 1.5][b.stage - 1] * Math.sin(x.clock * 0.56);
  x.gateX += (drift - x.gateX) * Math.min(1, STEP * 6);
  x.gateW += (width - x.gateW) * Math.min(1, STEP * 6);
  p.pos[0] = x.gateX;
  if (held && !x.held) tell(w, "gate", lever.pos);
  x.held = Number(held);
  mark(p, held ? "held" : b.stage === 1 ? "open" : "swing");
  mark(lever, held ? "held" : b.stage === 1 ? "off" : "ready");
}

export function cockleTarget(b: Boss): number {
  let next = -1, best = -Infinity;
  const g = part(b, GATE).pos;
  for (let i = 0; i < b.x.need; i++) {
    const p = part(b, i);
    if (IN.has(p.act)) continue;
    const score = flatDist(p.pos, g) + Math.abs(p.pos[0] - g[0]) * 0.28;
    if (score <= best) continue;
    best = score;
    next = i;
  }
  return next;
}

export function cockleBehind(b: Boss, i: number, hero?: V3): V3 {
  const p = part(b, i).pos, g = part(b, GATE).pos;
  const dx = g[0] - p[0], dz = g[2] - 0.67 - p[2], d = hyp(dx, dz) || 1;
  const x = dx / d, z = dz / d;
  const behind: V3 = [p[0] - x * 2.88, 0, p[2] - z * 2.88];
  if (hero && flatDist(hero, p) < 6.6) {
    const hx = hero[0] - p[0], hz = hero[2] - p[2];
    if (hx * x + hz * z > 0.85) {
      const turn = hx * -z + hz * x >= 0 ? 1 : -1;
      behind[0] += turn * -z * 3.35;
      behind[2] += turn * x * 3.35;
    }
  }
  behind[0] = clamp(behind[0], -11.8, 11.8);
  behind[2] = clamp(behind[2], -4.25, 13.65);
  return behind;
}

function settle(w: World, b: Boss, i: number): void {
  const p = part(b, i), bed = BED[i];
  const dx = bed[0] - p.pos[0], dz = bed[2] - p.pos[2], d = hyp(dx, dz);
  const go = Math.min(1, 3.85 * STEP / Math.max(d, 0.01));
  p.pos[0] += dx * go;
  p.pos[2] += dz * go;
  if (d > 0.12) p.heading = headingOf(dx, dz);
  if (d > 0.15) return;
  mark(p, "penned");
  b.x.count++;
  tell(w, "pen", p.pos);
}

function sheep(w: World, b: Boss, u: Body, i: number): void {
  const p = part(b, i), x = b.x, shown = coached(b);
  if (p.act === "settle") {
    settle(w, b, i);
    return;
  }
  if (IN.has(p.act)) return;
  const ox = p.pos[0], oz = p.pos[2], dx = ox - u.pos[0], dz = oz - u.pos[2], d = hyp(dx, dz);
  const reach = shown ? 6.25 : [4.85, 4.55, 4.36][b.stage - 1];
  const near = d < reach && d > 0.1;
  const guiding = Math.max(0, 1 - d / reach);
  let vx = 0, vz = 0;
  const gx = x.gateX - ox, gz = COCKLE_FRONT - 0.68 - oz, gd = hyp(gx, gz) || 1;
  const towardGate = d > 0.03 ? (gx * dx + gz * dz) / (gd * d) : 0;
  if (near) {
    if (x.clock - x["touch" + i] > 1.0) tell(w, "herd", p.pos);
    x["touch" + i] = x.clock;
    x["owner" + i] = u.id;
    vx = dx / d * (1.45 + 2.65 * guiding);
    vz = dz / d * (1.45 + 2.65 * guiding);
    // They favor their open shelter when the hero is already moving the flock that way.
    if (towardGate > (shown ? -0.18 : 0.06)) {
      const home = shown ? 1.84 : 1.14;
      vx += gx / gd * home;
      vz += gz / gd * home;
    }
  }
  if (i === x.wayward && x.callTime > 0 && (!near || d > 2.8)) {
    const rx = b.pos[0] - ox, rz = b.pos[2] - oz, rd = hyp(rx, rz) || 1;
    vx += rx / rd * (near ? 1.58 : 2.71);
    vz += rz / rd * (near ? 1.58 : 2.71);
  }

  for (let j = 0; j < x.need; j++) {
    if (j === i || IN.has(part(b, j).act)) continue;
    const q = part(b, j).pos, mx = q[0] - ox, mz = q[2] - oz, md = hyp(mx, mz) || 1;
    const pull = md < 1.08 ? -0.62 : near && md < 3.4 ? 0.22 : 0;
    vx += mx / md * pull;
    vz += mz / md * pull;
  }
  if (shown && !near && x.clock - x["touch" + i] > 2.2 && (Math.abs(ox) > 6.61 || oz > 8.15)) {
    // An unpressured corner straggler drifts back to grazing, never towards the latch.
    const home = HOMES[0][i], dx = home[0] - ox, dz = home[2] - oz, d = hyp(dx, dz) || 1;
    vx += dx / d * 1.17;
    vz += dz / d * 1.17;
  }
  if (Math.abs(ox) > 8.38) vx -= Math.sign(ox) * 1.09;
  if (oz > 10.7) vz -= 1.08;
  const entrance = Math.abs(ox - x.gateX) <= x.gateW / 2 - 0.16;
  if (oz < COCKLE_FRONT + 0.92 && !entrance && x.clock - x["touch" + i] < (shown ? 2.85 : 1.75) && vz < 0.1) {
    vx += Math.sign(x.gateX - ox) * (shown ? 2.4 : 1.72);
  }
  x["vx" + i] += (vx - x["vx" + i]) * Math.min(1, STEP * 9);
  x["vz" + i] += (vz - x["vz" + i]) * Math.min(1, STEP * 9);
  const wx = x["vx" + i], wz = x["vz" + i], speed = hyp(wx, wz);
  const length = speed > 0.001 ? cast(w.ground, ox, oz, wx / speed, wz / speed, STEP * Math.min(5.15, speed), 0.4, "walk") : 0;
  const nx = speed ? ox + wx / speed * length : ox, nz = speed ? oz + wz / speed * length : oz;
  p.pos[0] = clamp(nx, -8.8, 8.8);
  p.pos[2] = Math.min(11.2, nz);
  if (speed > 0.44) p.heading = headingOf(wx, wz);
  mark(p, i === x.wayward && x.callTime > 0 && (!near || d > 2.8) ? "stubborn" : speed > 0.55 ? "trot" : "graze");
  if (p.pos[2] >= COCKLE_FRONT) return;
  const left = b.parts!.slice(0, x.need).filter((q) => !IN.has(q.act)).length;
  const paid = x["owner" + i] > 0 && (left > 1 || (x["owner" + i] === u.id && x.clock - x["touch" + i] < (shown ? 2.05 : 1.58) && d < reach + 0.8));
  const through = Math.abs(p.pos[0] - x.gateX) <= x.gateW * 0.5 - 0.15;
  if (!paid || !through) {
    p.pos[2] = COCKLE_FRONT + 0.045;
    x["vz" + i] = 0;
    return;
  }
  mark(p, "settle");
}

function crow(w: World, b: Boss): void {
  const x = b.x, p = part(b, CALL);
  x.callTime = Math.max(0, x.callTime - STEP);
  if (b.act === "herd" && b.stage > 1 && x.clock >= x.nextCrow && cockleTarget(b) >= 0) {
    x.called = 0;
    x.crow = 0;
    go(b, "crow", 1.67);
    tell(w, "crow", b.pos);
  } else if (b.act === "crow") {
    x.crow = clamp(b.t / b.dur, 0, 1);
    if (!x.called && b.t > 0.86) {
      x.called = 1;
      x.callTime = 1.75;
      mark(p, "ring", 1.75);
      tell(w, "call", p.pos);
    }
    if (b.t >= b.dur) {
      x.nextCrow = x.clock + (b.stage === 2 ? 9.2 : 7.8);
      go(b, "herd");
    }
  }
  if (!x.callTime) mark(p, "off");
  else if (x.wayward >= 0) {
    const lamb = part(b, x.wayward).pos;
    p.heading = headingOf(lamb[0] - p.pos[0], lamb[2] - p.pos[2]);
  }
}

function guide(b: Boss, u: Body): void {
  const g = part(b, GUIDE), next = cockleTarget(b);
  b.x.target = next;
  if (next < 0 || b.x.showEnd || b.act === "strut" || CLOSED.has(b.act)) {
    mark(g, "off");
    return;
  }
  g.pos = cockleBehind(b, next, u.pos);
  g.heading = headingOf(part(b, next).pos[0] - g.pos[0], part(b, next).pos[2] - g.pos[2]);
  mark(g, "herd");
}

function strut(w: World, b: Boss): void {
  const k = clamp(b.t / b.dur, 0, 1), home = DUDE[b.stage - 1];
  const side = Math.sign(home[0]);
  b.pos = [home[0] - side * 3.7 * k, Math.abs(Math.sin(k * 3 * Math.PI)) * 0.34 * (1 - k), home[2] + 2.5 * k];
  b.heading = headingOf(-side * 3.7, 2.5);
  if (k < 1) return;
  if (b.stage < 3) {
    b.stage++;
    gotOn(b);
    reset(w, b);
  } else {
    go(b, "dizzy");
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
  }
}

export const cockle: BossRules = {
  intro: 5.7,
  progress: ["herd", "pen", "gate", "strut"],
  create(w, stage) {
    const p = (id: string): Part => ({ id, pos: [0, 0, 0], heading: 0, act: "off", t: 0, dur: 0 });
    const b: Boss = { id: "cockle", pos: at(DUDE[stage - 1]), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.54, size: 1, solid: 0,
      x: { ...aidX(), demo: 0 }, parts: [...Array.from({ length: 5 }, () => p("sheep")), p("pen"), p("gate"), p("lever"), p("guide"), p("call")] };
    reset(w, b);
    go(b, "enter", 0.54);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    reset(w, b);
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
    if (b.act === "strut") {
      strut(w, b);
      return;
    }
    if (b.act === "enter") {
      const mate = teacherOf(w);
      if (b.t < b.dur || !mate || b.stage !== 1 || w.state.brief) return;
      b.x.demo = 1;
      b.x.actor = mate.id;
      go(b, "herd");
      tell(w, "land");
    }
    const u = b.x.demo ? w.byId.get(b.x.actor) : active(w);
    if (!u || !isFit(u) || u.carries !== undefined || u.act === "squashed" || b.x.showEnd) return;
    if (!b.x.demo) {
      changeActor(w, b, u);
      stepAid(w, b);
      if (b.x.teach && (b.x.lessonFor -= STEP) <= 0) b.x.teach = 0;
      if (wantsLesson(w, b)) {
        beginLesson(b);
        b.x.lessonFor = 3.32;
        tell(w, "teach", part(b, GUIDE).pos);
      }
    }
    b.x.clock += STEP;
    gate(w, b, u);
    if (!b.x.demo) crow(w, b);
    for (let i = 0; i < b.x.need; i++) sheep(w, b, u, i);
    if (b.x.demo && b.x.count >= 1) b.x.showEnd = 1;
    else if (!b.x.demo && b.x.count === b.x.need) {
      mark(part(b, PEN), "filled");
      mark(part(b, GUIDE), "off");
      mark(part(b, CALL), "off");
      b.x.crow = 0;
      calmDown(w);
      go(b, "strut", 1.19);
      tell(w, "strut");
      return;
    }
    guide(b, u);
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
    const b = boss(w), x = b.x;
    if (x.guard === u.id) return COCKLE_LEVER;
    if (x.demo && x.actor === u.id && !x.showEnd && x.target >= 0) return cockleBehind(b, x.target, u.pos);
    if (x.teach) return [COCKLE_LEVER[0] - 0.62, 0, COCKLE_LEVER[2] + 1.2];
    return null;
  },
  show(w) {
    const b = boss(w);
    return CLOSED.has(b.act) ? [b.pos] : [b.pos, COCKLE_PEN, part(b, GUIDE).pos];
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
    const u = active(w);
    if (b.x.gateOffer > 0 && w.state.partner !== null && flatDist(u.pos, COCKLE_LEVER) < 1.65) {
      return { hint: "cockle-gate", at: COCKLE_LEVER, first: true };
    }
    return { hint: "cockle-herd", at: g.pos, first: true };
  },
};
