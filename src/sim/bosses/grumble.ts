/** Steer from cushion to cushion. Landing by a cork lets you push it into the volcano's vent. */
import { HOVER, STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { calmDown } from "../cheek.ts";
import { clamp, dirX, dirZ, headingOf, hyp } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

export const GRUMBLE_PILLOWS: V3[] = [
  [0, 0.16, 11.8], [-0.45, 0.16, 8.35], [0.58, 0.16, 4.9], [0, 0.16, 1.15],
  [-4.5, 0.16, 5.4], [4.5, 0.16, 5.4], [-3.4, 0.16, 1.32], [3.4, 0.16, 1.32],
];
const MOUNT: V3 = [0, 0, -5.1];
const CORK = 8, VENT = 10, GUIDE = 12;
const SMALL = 0.45, AIR = 0.43, SOFT = 1.52, NEIGHBOR = 5.3;
const CLOSED = new Set(["dizzy", "carried", "flying", "jailed"]);
const SINKABLE = [1, 2, 4, 5];

type Part = NonNullable<Boss["parts"]>[number];
const boss = (w: World) => w.state.boss!;
const part = (b: Boss, i: number) => b.parts![i];
const cork = (b: Boss, i: number) => part(b, CORK + i);
const vent = (b: Boss, i: number) => part(b, VENT + i);
const tell = (w: World, what: string, p: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(p), stage: boss(w).stage });
const targetPad = (b: Boss, i: number) => b.stage === 1 ? 3 : i === 0 ? 6 : 7;

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function mark(p: Part, act: string, dur = 0): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur });
}

function corkHome(b: Boss, i: number): V3 {
  return b.stage === 1 ? [0, 0.72, -0.25] : [i === 0 ? -3.35 : 3.35, 0.72, -0.1];
}

function ventHome(b: Boss, i: number): V3 {
  return b.stage === 1 ? [0, 1.08, -4.03] : [i === 0 ? -1.45 : 1.45, 1.08, -4.03];
}

function unhop(w: World, b: Boss): void {
  const u = w.byId.get(b.x.actor);
  if (u?.act === "bounce") {
    u.pos[1] = HOVER;
    setAct(u, "idle");
  }
  b.x.jump = 0;
}

function reset(w: World, b: Boss): void {
  unhop(w, b);
  b.pos = at(MOUNT);
  b.heading = Math.PI;
  b.x.actor = active(w).id;
  b.x.pillow = -1;
  b.x.landed = b.x.plugs = b.x.teach = b.x.grace = b.x.lean = 0;
  b.x.need = b.stage === 3 ? 2 : 1;
  b.x.clock = [10.2, 9.4, 8.6][b.stage - 1];
  GRUMBLE_PILLOWS.forEach((pos, i) => {
    const p = part(b, i);
    p.pos = at(pos);
    mark(p, "ready");
  });
  for (let i = 0; i < 2; i++) {
    const c = cork(b, i), v = vent(b, i);
    c.pos = corkHome(b, i);
    v.pos = ventHome(b, i);
    c.heading = headingOf(v.pos[0] - c.pos[0], v.pos[2] - c.pos[2]);
    mark(c, i < b.x.need ? "ready" : "off");
    mark(v, i < b.x.need ? "open" : "off");
  }
  mark(part(b, GUIDE), "off");
  go(b, "hop");
}

function safe(b: Boss, i: number): boolean {
  const p = part(b, i);
  return p.act === "ready" || p.act === "squash" || (p.act === "rise" && p.t >= p.dur * 0.72);
}

function closest(b: Boss, pos: V3, radius: number): number {
  let pick = -1, best = radius;
  for (let i = 0; i < GRUMBLE_PILLOWS.length; i++) {
    if (!safe(b, i)) continue;
    const d = flatDist(pos, part(b, i).pos);
    if (d >= best) continue;
    best = d;
    pick = i;
  }
  return pick;
}

function neighbor(b: Boss, from: number, i: number): boolean {
  return from !== i && safe(b, i) && flatDist(GRUMBLE_PILLOWS[from], GRUMBLE_PILLOWS[i]) < NEIGHBOR;
}

function nextPad(b: Boss, target: number): number {
  const from = b.x.pillow;
  if (from < 0) return 0;
  if (from === target && !(b.x.landed & (1 << target))) {
    const away = target === 3 ? 2 : target === 6 ? 3 : 5;
    return safe(b, away) ? away : from;
  }
  let next = from, best = Infinity;
  for (let i = 0; i < GRUMBLE_PILLOWS.length; i++) {
    if (!neighbor(b, from, i)) continue;
    const gap = flatDist(GRUMBLE_PILLOWS[i], GRUMBLE_PILLOWS[target]);
    if (gap >= best) continue;
    best = gap;
    next = i;
  }
  return next;
}

function startJump(w: World, b: Boss, u: Body, to: number, rescue = false): void {
  b.x.fromX = u.pos[0];
  b.x.fromZ = u.pos[2];
  b.x.to = to;
  b.x.jump = rescue ? 2 : 1;
  b.x.jumpT = 0;
  b.x.hopTime = rescue ? 0.47 : AIR;
  const dest = part(b, to).pos;
  const old = b.x.pillow;
  if (!rescue && b.stage > 1 && SINKABLE.includes(old) && part(b, old).act === "ready") {
    mark(part(b, old), "squash", 0.76);
    tell(w, "squash", part(b, old).pos);
  }
  u.heading = headingOf(dest[0] - u.pos[0], dest[2] - u.pos[2]);
  setAct(u, "bounce");
  u.mind.safe = Math.max(u.mind.safe, 0.62);
  tell(w, rescue ? "rescue" : "hop", dest);
}

function inAir(w: World, b: Boss, u: Body): void {
  b.x.jumpT += STEP;
  const k = Math.min(1, b.x.jumpT / b.x.hopTime), dest = part(b, b.x.to).pos;
  const arch = 4 * k * (1 - k) * (b.x.jump === 1 ? 1.24 : 0.94);
  u.pos = [b.x.fromX + (dest[0] - b.x.fromX) * k, HOVER + 0.12 + arch, b.x.fromZ + (dest[2] - b.x.fromZ) * k];
  if (k < 1) return;
  b.x.pillow = b.x.to;
  if (b.x.jump === 1) b.x.landed |= 1 << b.x.pillow;
  else b.x.grace = 1.05;
  b.x.jump = 0;
  u.pos[1] = HOVER;
  u.mind.vx = u.mind.vz = 0;
  setAct(u, "idle");
  tell(w, "land", dest);
}

function cushions(w: World, b: Boss): void {
  for (const i of SINKABLE) {
    const p = part(b, i);
    if (b.x.jump && b.x.to === i && p.act === "squash") p.t = Math.min(p.t, p.dur - STEP);
    if (p.act === "squash" && p.t >= p.dur) {
      mark(p, "sink", 1.15);
      tell(w, "sink", p.pos);
    } else if (p.act === "sink") {
      p.pos[1] = 0.16 - 0.51 * Math.min(1, p.t / 0.27);
      if (p.t >= p.dur) mark(p, "rise", 0.52);
    } else if (p.act === "rise") {
      p.pos[1] = -0.35 + 0.51 * Math.min(1, p.t / p.dur);
      if (p.t >= p.dur) mark(p, "ready");
    }
  }
}

function corkIndex(b: Boss): number {
  for (let i = 0; i < b.x.need; i++) if (cork(b, i).act !== "plugged") return i;
  return -1;
}

function corkAccess(b: Boss, u: Body, i: number): boolean {
  const pad = targetPad(b, i);
  return !!(b.x.landed & (1 << pad)) && flatDist(u.pos, corkHome(b, i)) < 3.25;
}

function pushCork(w: World, b: Boss, u: Body, i: number, input: number | null): void {
  const c = cork(b, i);
  if (c.act !== "ready" || input === null || !corkAccess(b, u, i)) {
    b.x.lean = 0;
    return;
  }
  const dx = c.pos[0] - u.pos[0], dz = c.pos[2] - u.pos[2], d = hyp(dx, dz);
  const ahead = dirX(c.heading) * dx + dirZ(c.heading) * dz;
  const forward = dirX(c.heading) * dirX(input) + dirZ(c.heading) * dirZ(input);
  const coached = b.stage === 1 && b.x.shows > 0 && !b.x.demo;
  if (d > (coached ? 1.67 : 1.52) || ahead < 0.17 || forward < (coached ? 0.39 : 0.54)) {
    b.x.lean = 0;
    return;
  }
  const give = Math.min(0.12, Math.max(0, 0.93 - ahead));
  u.pos[0] -= dirX(c.heading) * give;
  u.pos[2] -= dirZ(c.heading) * give;
  b.x.lean = Math.min(1, b.x.lean + STEP / (coached ? 0.22 : 0.43));
  if (b.x.lean < 1) return;
  b.x.lean = 0;
  mark(c, "roll", 0.79);
  tell(w, "roll", c.pos);
}

function rollCorks(w: World, b: Boss): void {
  for (let i = 0; i < b.x.need; i++) {
    const c = cork(b, i), v = vent(b, i);
    if (c.act !== "roll") continue;
    const from = corkHome(b, i), k = clamp(c.t / c.dur, 0, 1);
    c.pos = [from[0] + (v.pos[0] - from[0]) * k,
      from[1] + (v.pos[1] - from[1]) * k + 0.16 * Math.sin(k * Math.PI),
      from[2] + (v.pos[2] - from[2]) * k];
    if (k < 1) continue;
    mark(c, "plugged");
    mark(v, "closed");
    b.x.plugs++;
    tell(w, "plug", c.pos);
    if (b.x.plugs === b.x.need) {
      calmDown(w);
      mark(part(b, GUIDE), "off");
      go(b, "plug", 0.87);
    }
  }
}

function play(w: World, b: Boss, u: Body): void {
  if (!isFit(u) || u.carries !== undefined || ["squashed", "spin", "catchAndSlam"].includes(u.act)) return;
  if (b.x.jump) {
    inAir(w, b, u);
    return;
  }
  const i = corkIndex(b);
  if (i < 0) return;
  const on = closest(b, u.pos, SOFT);
  if (on >= 0) b.x.pillow = on;
  const target = targetPad(b, i);
  const next = nextPad(b, target);
  const { vx, vz } = u.mind;
  let input = w.stick ?? (u.act === "move" && hyp(vx, vz) > 0.42 ? headingOf(vx, vz) : null);
  if (b.x.demo && b.x.pillow >= 0) {
    const p = corkAccess(b, u, i) ? cork(b, i).pos : part(b, next).pos;
    input = headingOf(p[0] - u.pos[0], p[2] - u.pos[2]);
  }
  if (corkAccess(b, u, i)) {
    pushCork(w, b, u, i, input);
    return;
  }
  b.x.lean = 0;
  if (on >= 0 && input !== null) {
    let to = -1, score = 0.56;
    for (let j = 0; j < GRUMBLE_PILLOWS.length; j++) {
      if (!neighbor(b, on, j)) continue;
      const p = part(b, j).pos, dx = p[0] - u.pos[0], dz = p[2] - u.pos[2];
      const d = hyp(dx, dz) || 1;
      const fit = (dx * dirX(input) + dz * dirZ(input)) / d - 0.02 * (j !== next ? d : 0);
      if (fit <= score) continue;
      to = j;
      score = fit;
    }
    if (to >= 0) startJump(w, b, u, to);
    return;
  }
  b.x.grace = Math.max(0, b.x.grace - STEP);
  const [x, , z] = u.pos;
  if (b.x.pillow >= 0 && on < 0 && !b.x.grace && Math.abs(x) < 6.1 && z > 0.8 && z < 11.65) {
    const fresh = closest(b, u.pos, 5.4);
    if (fresh >= 0) startJump(w, b, u, fresh, true);
  } else if (Math.abs(x) > 6.6 || z > 13.1 || z < 0.15) {
    b.x.pillow = -1;
  }
}

function showGuide(b: Boss, u: Body): void {
  const g = part(b, GUIDE), i = corkIndex(b);
  if (i < 0 || b.x.jump || cork(b, i).act === "roll" || CLOSED.has(b.act) || b.act === "plug") {
    mark(g, "off");
    return;
  }
  const target = targetPad(b, i);
  if (corkAccess(b, u, i)) {
    const c = cork(b, i);
    const dx = c.pos[0] - u.pos[0], dz = c.pos[2] - u.pos[2];
    const behind = dx * dirX(c.heading) + dz * dirZ(c.heading) >= 0.27;
    g.pos = behind ? at(c.pos) : [c.pos[0] - 1.75 * dirX(c.heading), 0.16, c.pos[2] - 1.75 * dirZ(c.heading)];
    g.heading = c.heading;
    mark(g, "roll");
  } else {
    const p = part(b, nextPad(b, target));
    g.pos = at(p.pos);
    g.heading = headingOf(p.pos[0] - u.pos[0], p.pos[2] - u.pos[2]);
    mark(g, "hop");
  }
}

function breath(w: World, b: Boss): void {
  if (b.act === "hop" && (b.x.pillow >= 0 || b.x.plugs) && (b.x.clock -= STEP) <= 0) {
    for (let i = 0; i < b.x.need; i++) if (vent(b, i).act === "open") mark(vent(b, i), "breathe");
    go(b, "breathe", 2.1);
    tell(w, "breathe");
  } else if (b.act === "breathe" && b.t >= b.dur) {
    const i = b.x.pillow;
    if (b.stage > 1 && SINKABLE.includes(i) && part(b, i).act === "ready") {
      mark(part(b, i), "squash", 0.88);
      tell(w, "squash", part(b, i).pos);
    }
    go(b, "sneeze", 0.68);
    tell(w, "sneeze");
  } else if (b.act === "sneeze" && b.t >= b.dur) {
    for (let i = 0; i < b.x.need; i++) if (vent(b, i).act === "breathe") mark(vent(b, i), "open");
    b.x.clock = [10.2, 9.4, 8.6][b.stage - 1];
    go(b, "hop");
  }
}

export const grumble: BossRules = {
  intro: 5.75,
  progress: ["hop", "roll", "plug"],
  create(w, stage) {
    const p = (id: string): Part => ({ id, pos: [0, 0, 0], heading: 0, act: "off", t: 0, dur: 0 });
    const b: Boss = { id: "grumble", pos: at(MOUNT), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.62,
      size: 1, solid: 0, x: { ...aidX(), demo: 0 }, parts: [
        ...GRUMBLE_PILLOWS.map(() => p("pillow")), p("cork"), p("cork"), p("vent"), p("vent"), p("guide"),
      ] };
    reset(w, b);
    go(b, "enter", 0.62);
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
    if (b.act === "enter") {
      if (b.t < b.dur || w.state.brief || b.stage !== 1 || !teacherOf(w)) return;
      b.x.demo = 1;
      b.x.actor = teacherOf(w)!.id;
      go(b, "hop");
    }
    const u = b.x.demo ? w.byId.get(b.x.actor) : active(w);
    if (!u) return;
    if (u.id !== b.x.actor) {
      unhop(w, b);
      b.x.actor = u.id;
      b.x.pillow = -1;
      b.x.landed = 0;
    }
    cushions(w, b);
    if (b.act === "plug" && b.t >= b.dur && !b.x.demo) {
      if (b.stage < 3) {
        b.stage++;
        gotOn(b);
        reset(w, b);
      } else {
        unhop(w, b);
        go(b, "dizzy");
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
      }
      return;
    }
    if (b.act === "plug") return;
    if (!b.x.demo) {
      stepAid(w, b);
      if (b.x.teach && (b.x.lessonFor -= STEP) <= 0) b.x.teach = 0;
      if (!b.x.jump && wantsLesson(w, b)) {
        beginLesson(b);
        b.x.lessonFor = 3.6;
        tell(w, "teach", part(b, GUIDE).pos);
      }
      breath(w, b);
    }
    play(w, b, u);
    rollCorks(w, b);
    showGuide(b, u);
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
  turn(w, _id, a) {
    boss(w).heading = a;
  },
  across(w) {
    const b = boss(w);
    if (b.x.demo && b.act !== "plug") return b.x.pillow < 0 ? part(b, 0).pos : part(b, GUIDE).pos;
    return b.x.teach ? part(b, GUIDE).pos : null;
  },
  show(w) {
    const b = boss(w);
    return CLOSED.has(b.act) ? [b.pos] : [[0, 0, 7.6], b.pos, part(b, GUIDE).pos];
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
    if (w.state.phase !== "boss") return null;
    const g = part(b, GUIDE);
    if (g.act === "off") return null;
    return { hint: g.act === "roll" ? "grumble-roll" : "grumble-hop", at: g.pos, first: true };
  },
};
