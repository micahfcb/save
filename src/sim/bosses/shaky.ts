/** Collect the orders, lead the customers onto the tray, then jump on the final spot. */
import { HOVER, STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { calmDown } from "../cheek.ts";
import { cast } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf, hyp } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

export const SHAKY_PIVOT: V3 = [0, 0.58, 1];
export const SHAKY_TREATS: V3[] = [[-2.6, 0.58, 9.5], [2.45, 0.58, 10.1], [-1, 0.58, 5.05], [1.75, 0.58, -2.45]];
export const SHAKY_CUSTOMERS: V3[] = [[-7, 0, 6.35], [6.6, 0, 7.75], [-8.4, 0, -4], [7, 0, -2.6]];
const SEATS: [number, number][] = [[4.4, -0.9], [4.4, 0.9], [5.7, -0.9], [5.7, 0.9]];
const KIND = [[0, 0], [0, 0, 1], [0, 1, 0, 1]];
const ANGLES = [Math.PI / 2, Math.PI / 2 + 0.34, Math.PI / 2 - 0.30];
const CUSTOMER = 4, SEAT = 8, HOP = 12, BEAM = 13, GUIDE = 14;
const CLOSED = new Set(["dizzy", "carried", "flying", "jailed"]);
const SMALL = 0.48, ARC = 1.27, STEP_ON = 1.12;

type Part = NonNullable<Boss["parts"]>[number];
const boss = (w: World) => w.state.boss!;
const part = (b: Boss, i: number) => b.parts![i];
const patron = (b: Boss, i: number) => part(b, CUSTOMER + i);
const tell = (w: World, what: string, p: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(p), stage: boss(w).stage });

export function shakyLocal(angle: number, u: number, v: number, y: number): V3 {
  return [u * Math.sin(angle) + v * Math.cos(angle), y, SHAKY_PIVOT[2] - u * Math.cos(angle) + v * Math.sin(angle)];
}

function onBoard(b: Boss, u: number, v: number, foot = 0.03): V3 {
  return shakyLocal(b.x.angle, u, v, SHAKY_PIVOT[1] - u * Math.sin(b.x.tilt) + foot);
}

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function mark(p: Part, act: string, dur = 0): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur });
}

function layout(b: Boss): void {
  SEATS.forEach(([u, v], i) => {
    const s = part(b, SEAT + i);
    s.pos = onBoard(b, u, v);
    s.pos[1] = Math.max(0, s.pos[1]);
    s.heading = b.x.angle;
    if (patron(b, i).act === "seated") patron(b, i).pos = at(s.pos);
  });
  part(b, HOP).pos = onBoard(b, 6.85, 0);
  part(b, HOP).heading = b.x.angle;
  part(b, BEAM).pos = at(SHAKY_PIVOT);
  part(b, BEAM).heading = b.x.angle;
  if (b.act === "enter" || b.act === "queue" || b.act === "poised") {
    b.pos = onBoard(b, -5.55, 0, 0.055);
    b.heading = Math.PI;
  }
}

function setTray(w: World, b: Boss): void {
  const x = b.x;
  x.angle = ANGLES[b.stage - 1];
  x.tilt = -0.065;
  x.need = b.stage + 1;
  x.actor = active(w).id;
  x.carry = -1;
  x.count = x.followers = x.armed = x.onHop = x.pendingHop = x.teach = x.lessonFor = x.introDone = 0;
  x.hopR = STEP_ON;
  if (b.stage === 1 && !x.shows) x.due = 24;
  b.vel = [0, 0, 0];
  for (let i = 0; i < 4; i++) {
    const c = patron(b, i), t = part(b, i), s = part(b, SEAT + i);
    x["kind" + i] = KIND[b.stage - 1][i] ?? 0;
    t.pos = at(SHAKY_TREATS[i]);
    c.pos = at(SHAKY_CUSTOMERS[i]);
    c.heading = Math.PI;
    mark(t, i < x.need ? "ready" : "off");
    mark(c, i < x.need ? x["kind" + i] ? "groggy" : "wait" : "off");
    mark(s, i < x.need ? "open" : "off");
  }
  mark(part(b, HOP), "locked");
  mark(part(b, BEAM), "balance");
  mark(part(b, GUIDE), "off");
  go(b, "queue");
  layout(b);
}

function stepToward(w: World, p: Part, target: V3, speed: number): number {
  const dx = target[0] - p.pos[0], dz = target[2] - p.pos[2], d = hyp(dx, dz);
  if (d < 0.035) return d;
  const move = cast(w.ground, p.pos[0], p.pos[2], dx / d, dz / d, Math.min(d, speed * STEP), 0.34, "walk");
  p.pos[0] += dx / d * move;
  p.pos[2] += dz / d * move;
  p.heading = headingOf(dx, dz);
  return d - move;
}

function returnOrder(b: Boss): void {
  const i = b.x.carry;
  if (i < 0) return;
  const t = part(b, i);
  t.pos = at(SHAKY_TREATS[i]);
  mark(t, "ready");
  b.x.carry = -1;
}

const coached = (b: Boss) => b.stage === 1 && b.x.shows > 0 && !b.x.demo;

function food(w: World, b: Boss, u: Body): void {
  const x = b.x;
  if (x.carry < 0) {
    let next = -1, near = coached(b) ? 2.35 : 1.3;
    for (let i = 0; i < x.need; i++) {
      const t = part(b, i);
      if (t.act !== "ready") continue;
      const d = flatDist(u.pos, t.pos);
      if (d >= near) continue;
      near = d;
      next = i;
    }
    if (next < 0) return;
    x.carry = next;
    mark(part(b, next), "carrying");
    tell(w, "pickup", part(b, next).pos);
  }
  const i = x.carry, t = part(b, i), c = patron(b, i);
  t.pos = [u.pos[0] + 0.38 * dirX(u.heading), u.pos[1] + 0.36, u.pos[2] + 0.38 * dirZ(u.heading)];
  t.heading = u.heading;
  const curious = coached(b) ? 6.8 : x["kind" + i] ? 3.4 : 4.45;
  const d = flatDist(c.pos, u.pos);
  if (d < curious && d > 1.36) stepToward(w, c, u.pos, x["kind" + i] ? 2.2 : 3.3);
  if (flatDist(c.pos, u.pos) > (coached(b) ? 2.0 : 1.47)) return;
  mark(t, "served");
  mark(c, "follow");
  t.pos = [c.pos[0], 0.9, c.pos[2]];
  x.carry = -1;
  tell(w, "serve", c.pos);
}

function escort(w: World, b: Boss, u: Body): void {
  const tray = onBoard(b, 5.47, 0);
  const lead = flatDist(u.pos, tray) < (coached(b) ? 3 : 2.1);
  let moving = 0;
  for (let i = 0; i < b.x.need; i++) {
    const c = patron(b, i), seat = part(b, SEAT + i);
    if (c.act === "follow") {
      moving++;
      if (lead && flatDist(c.pos, u.pos) <= (coached(b) ? 6.4 : 5.0)) {
        mark(c, "boarding");
        tell(w, "board", c.pos);
      } else {
        const spacing = 1.2 + Math.floor(i / 2) * 0.76;
        const side = i % 2 ? 0.67 : -0.67;
        const target: V3 = [u.pos[0] - spacing * dirX(u.heading) + side * dirX(u.heading + Math.PI / 2), 0,
          u.pos[2] - spacing * dirZ(u.heading) + side * dirZ(u.heading + Math.PI / 2)];
        const d = flatDist(c.pos, target);
        if (d > 0.18) stepToward(w, c, target, 7.1 + 0.25 * Math.min(3, d));
      }
    }
    if (c.act !== "boarding") continue;
    const remaining = stepToward(w, c, seat.pos, 7.4);
    c.pos[1] = seat.pos[1] * clamp(1 - remaining / 1.3, 0, 1);
    if (remaining > 0.1) continue;
    c.pos = at(seat.pos);
    mark(c, "seated");
    mark(seat, "filled");
    b.x.count++;
    tell(w, "seat", seat.pos);
  }
  b.x.followers = moving;
}

function settleTilt(b: Boss): void {
  const weight = b.x.count / b.x.need;
  const goal = -0.065 + 0.105 * weight;
  b.x.tilt += (goal - b.x.tilt) * Math.min(1, STEP * 8);
  layout(b);
}

function hop(w: World, b: Boss, u: Body): void {
  const p = part(b, HOP);
  b.x.fx = b.pos[0];
  b.x.fy = b.pos[1];
  b.x.fz = b.pos[2];
  const end = shakyLocal(b.x.angle, -9.18, b.stage === 2 ? 1.42 : -0.34, 0);
  [b.x.landX, , b.x.landZ] = end;
  b.x.hopY = u.pos[1];
  b.x.hopper = u.id;
  b.x.armed = 0;
  b.x.startTilt = b.x.tilt;
  setAct(u, "bounce", 0.5);
  u.mind.safe = Math.max(u.mind.safe, 0.65);
  mark(p, "press");
  mark(part(b, GUIDE), "off");
  go(b, "launch", ARC);
  tell(w, "hop", p.pos);
  tell(w, "launch");
  calmDown(w);
}

function launch(w: World, b: Boss): void {
  const x = b.x, k = clamp(b.t / b.dur, 0, 1), loft = [5.2, 5.8, 6.55][b.stage - 1];
  const maxTilt = Math.asin(0.51 / 7.3);
  const compress = Math.min(1, k * 9);
  x.tilt = Math.min(maxTilt, x.startTilt + (maxTilt - x.startTilt) * compress + 0.012 * Math.sin(4 * Math.PI * k));
  layout(b);
  b.pos = [x.fx + (x.landX - x.fx) * k, x.fy * (1 - k) + loft * 4 * k * (1 - k), x.fz + (x.landZ - x.fz) * k];
  const hero = w.byId.get(x.hopper);
  if (hero?.act === "bounce" && b.t < 0.5) {
    const rise = Math.min(1, b.t / 0.45);
    hero.pos[1] = x.hopY + 1.05 * 4 * rise * (1 - rise);
  }
  if (k < 1) return;
  go(b, "land", 0.72);
  tell(w, "land");
}

function nearestOrder(b: Boss, u: Body): number {
  let i = -1, best = Infinity;
  for (let n = 0; n < b.x.need; n++) {
    const t = part(b, n);
    if (t.act !== "ready") continue;
    const d = flatDist(t.pos, u.pos);
    if (d >= best) continue;
    best = d;
    i = n;
  }
  return i;
}

function guide(b: Boss, u: Body): void {
  const g = part(b, GUIDE), x = b.x;
  if (x.introDone || b.act === "launch" || b.act === "land" || CLOSED.has(b.act)) {
    mark(g, "off");
    return;
  }
  if (b.act === "poised") {
    g.pos = x.onHop && !x.pendingHop ? onBoard(b, 6.45, x.hopR + 0.98) : at(part(b, HOP).pos);
    mark(g, "hop");
  } else if (x.carry >= 0) {
    g.pos = at(patron(b, x.carry).pos);
    mark(g, "feed");
  } else {
    const i = nearestOrder(b, u);
    const tray = onBoard(b, 5.48, 0);
    const boarding = b.parts!.slice(CUSTOMER, CUSTOMER + x.need).some((p) => p.act === "boarding");
    if (x.followers && (b.stage === 1 || x.followers > 1 || i < 0)) {
      g.pos = tray;
      mark(g, "tray");
    } else if (i >= 0) {
      g.pos = at(part(b, i).pos);
      mark(g, "treat");
    } else if (boarding) {
      g.pos = tray;
      mark(g, "tray");
    } else {
      mark(g, "off");
      return;
    }
  }
  g.heading = headingOf(g.pos[0] - u.pos[0], g.pos[2] - u.pos[2]);
}

function weigh(w: World, b: Boss, u: Body): void {
  settleTilt(b);
  if (!isFit(u) || u.carries !== undefined || ["squashed", "spin", "catchAndSlam"].includes(u.act)) return;
  if (b.act === "queue") {
    food(w, b, u);
    escort(w, b, u);
    if (b.x.demo && b.x.count >= 1) b.x.introDone = 1;
    else if (b.x.count >= b.x.need) {
      b.x.armed = 0;
      b.x.pendingHop = 0;
      b.x.onHop = Number(flatDist(u.pos, part(b, HOP).pos) <= b.x.hopR);
      mark(part(b, HOP), "ready");
      go(b, "poised");
      tell(w, "ready", part(b, HOP).pos);
    }
  } else if (b.act === "poised" && !b.x.demo) {
    const x = b.x;
    x.armed = Number(b.t >= 0.47);
    if (b.stage === 1) x.hopR = STEP_ON + clamp((b.t - 4.5) * 0.22, 0, 1.72);
    const on = flatDist(u.pos, part(b, HOP).pos) <= x.hopR;
    if (!on) x.pendingHop = 0;
    else if (!x.onHop && hyp(u.mind.vx, u.mind.vz) > 0.48) x.pendingHop = 1;
    if (on && x.pendingHop && x.armed) {
      hop(w, b, u);
      return;
    }
    x.onHop = Number(on);
  }
  guide(b, u);
}

export const shaky: BossRules = {
  intro: 5.75,
  progress: ["pickup", "serve", "seat", "ready", "launch"],
  create(w, stage) {
    const p = (id: string): Part => ({ id, pos: [0, 0, 0], heading: 0, act: "off", t: 0, dur: 0 });
    const four = (id: string) => Array.from({ length: 4 }, () => p(id));
    const b: Boss = { id: "shaky", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.54,
      size: 1, solid: 0, x: { ...aidX(), demo: 0 }, parts: [...four("treat"), ...four("customer"), ...four("seat"), p("hop"), p("beam"), p("guide")] };
    setTray(w, b);
    go(b, "enter", 0.54);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    setTray(w, b);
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
    if (b.act === "launch") {
      launch(w, b);
      return;
    }
    if (b.act === "land") {
      if (b.t < b.dur) return;
      if (b.stage < 3) {
        b.stage++;
        gotOn(b);
        setTray(w, b);
      } else {
        go(b, "dizzy");
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
      }
      return;
    }
    if (b.act === "enter") {
      const demo = teacherOf(w);
      if (!demo || b.t < b.dur || b.stage !== 1 || w.state.brief) return;
      b.x.demo = 1;
      b.x.actor = demo.id;
      go(b, "queue");
      tell(w, "land");
    }
    const u = b.x.demo ? w.byId.get(b.x.actor) : active(w);
    if (!u || b.x.introDone) return;
    if (u.id !== b.x.actor) {
      returnOrder(b);
      b.x.actor = u.id;
      b.x.pendingHop = 0;
      b.x.onHop = Number(flatDist(u.pos, part(b, HOP).pos) <= b.x.hopR);
    }
    if (!b.x.demo) {
      stepAid(w, b);
      if (b.x.teach && (b.x.lessonFor -= STEP) < 0) b.x.teach = 0;
      if (b.act === "queue" && wantsLesson(w, b)) {
        beginLesson(b);
        b.x.lessonFor = 3.4;
        tell(w, "teach", part(b, GUIDE).pos);
      }
    }
    weigh(w, b, u);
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
    const b = boss(w), g = part(b, GUIDE);
    return g.act !== "off" && ((b.x.demo && b.x.actor === u.id) || b.x.teach) ? g.pos : null;
  },
  show(w) {
    const b = boss(w);
    return CLOSED.has(b.act) ? [b.pos] : [b.pos, SHAKY_PIVOT, part(b, HOP).pos, part(b, GUIDE).pos];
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
    return { hint: "shaky-" + g.act, at: g.pos, first: true };
  },
};
