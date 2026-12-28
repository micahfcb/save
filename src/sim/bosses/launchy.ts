/** Carry the booster stages to the socket, replace the bolt, and launch at zero. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { LAUNCH_BOLT, LAUNCH_BOLT_LOCK, LAUNCH_CABIN, LAUNCH_CONSOLE, LAUNCH_MODULES, LAUNCH_PAD, LAUNCH_SOCKET } from "../../worlds/rocketyard.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { clamp, dirX, dirZ } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, units, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
const PICKUP = 2.55, PLACE = 2.05, SMALL = 0.45;
const TIME = { stack: 0.54, latch: 0.41, count: 2.25, zero: 6.4, ignite: 0.5, ascent: 1.85, chute: 2.7, land: 0.83 };
const PUFF = [12.5, 11.2, 10.5], CARGO = [0, 1, 2, 4];
const DONE = new Set(["dizzy", "carried", "flying", "jailed"]);
const boss = (w: World) => w.state.boss!;
const part = (b: Boss, i: number) => b.parts![i];
const work = (b: Boss) => b.act === "work" || b.act === "warn" || b.act === "vent";
const fitted = (u: Body) => isFit(u) && u.act !== "squashed" && u.carries === undefined;
const ask = (b: Boss) => b.stage === 2 && b.x.built === 2 && !b.x.bolt ? 4 : Math.min(2, b.x.built);
const assembled = (b: Boss) => b.x.built === 3 && b.x.bolt === 1;
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const spacing = (w: World, b: Boss) => PUFF[b.stage - 1] * Math.max(1, w.tune.bossGap / 1.6);

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
function mark(p: Part, act: string, dur = 0): void {
  if (p.act === act) return;
  Object.assign(p, { act, t: 0, dur });
}
function clearWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function groundPos(i: number): V3 {
  return i === 4 ? LAUNCH_BOLT : LAUNCH_MODULES[i].pos;
}
function socketPos(i: number): V3 {
  return i === 4 ? LAUNCH_BOLT_LOCK : [LAUNCH_PAD[0], LAUNCH_MODULES[i].y, LAUNCH_PAD[2]];
}
function reset(b: Boss): void {
  b.pos = at(LAUNCH_CABIN);
  b.x.built = b.stage - 1;
  b.x.next = b.x.built;
  b.x.bolt = Number(b.stage === 3);
  b.x.hand = b.x.fit = -1;
  b.x.tick = b.x.flight = b.x.flame = b.x.chute = b.x.error = b.x.elapsed = b.x.early = 0;
  b.x.nextVent = PUFF[b.stage - 1];
  for (const i of CARGO) {
    const p = part(b, i), locked = i === 4 ? b.x.bolt === 1 : i < b.x.built;
    const act = locked ? i === 4 ? "locked" : "attached" : i === 4 ? "off" : "loose";
    p.pos = at(locked ? socketPos(i) : groundPos(i));
    mark(p, act);
  }
}
function layout(b: Boss): void {
  const socket = part(b, 3), control = part(b, 5);
  mark(socket, !work(b) || assembled(b) ? "shut" : b.x.hand >= 0 ? "marked" : "aim");
  mark(control, b.act === "count" ? "count" : b.act === "zero" ? "zero" :
    !assembled(b) ? "locked" : work(b) ? "start" : "pressed");
}
function hold(b: Boss, u: Body): void {
  const p = part(b, b.x.hand);
  p.pos = [u.pos[0] + dirX(u.heading) * 0.33, u.pos[1] + (b.x.hand === 4 ? 0.32 : 0.98), u.pos[2] + dirZ(u.heading) * 0.33];
  p.heading = u.heading;
}
function pickup(w: World, b: Boss, i: number, u: Body): void {
  b.x.hand = i;
  b.x.owner = u.id;
  mark(part(b, i), "carry");
  hold(b, u);
  tell(w, "lift", part(b, i).pos);
}
function putDown(w: World, b: Boss, u: Body, wrong: boolean): void {
  const i = b.x.hand, p = part(b, i);
  const off = i === 4 ? 0.48 : 0.78;
  const drop = wrong ? [u.pos[0] + (u.pos[0] < 0 ? -1.75 : 1.75), groundPos(i)[1], u.pos[2] + 0.48] as V3 :
    [u.pos[0] + dirX(u.heading) * off, groundPos(i)[1], u.pos[2] + dirZ(u.heading) * off] as V3;
  p.pos = Math.hypot(drop[0], drop[2]) < w.spec.radius - 1.75 ? drop : at(groundPos(i));
  mark(p, "loose");
  b.x.hand = -1;
  b.x.owner = 0;
  if (wrong) b.x.error = 1;
  tell(w, wrong ? "wrong" : "drop", p.pos);
}
function fit(w: World, b: Boss, u: Body): void {
  const i = b.x.hand;
  if (i !== ask(b)) {
    putDown(w, b, u, true);
    return;
  }
  clearWarning(w, b);
  hold(b, u);
  const p = part(b, i);
  [b.x.fromX, b.x.fromY, b.x.fromZ] = p.pos;
  b.x.fit = i;
  b.x.hand = -1;
  b.x.owner = 0;
  const duration = i === 4 ? TIME.latch : TIME.stack;
  mark(p, "stack", duration);
  go(b, i === 4 ? "latch" : "stack", duration);
}
function fitStep(w: World, b: Boss): void {
  const i = b.x.fit, p = part(b, i), q = socketPos(i), t = clamp(b.t / b.dur, 0, 1);
  const k = t * t * (3 - 2 * t);
  p.pos = [b.x.fromX + (q[0] - b.x.fromX) * k,
    b.x.fromY + (q[1] - b.x.fromY) * k + 0.72 * Math.sin(Math.PI * k),
    b.x.fromZ + (q[2] - b.x.fromZ) * k];
  if (t < 1) return;
  p.pos = q;
  p.heading = Math.PI;
  b.x.fit = -1;
  if (i === 4) {
    b.x.bolt = 1;
    mark(p, "locked");
    tell(w, "latch", q);
    b.stage = 3;
    gotOn(b);
  } else {
    b.x.built++;
    b.x.next = b.x.built;
    mark(p, "attached");
    tell(w, "stack", q);
    if (b.x.built === 1 && !b.x.demo) {
      b.stage = 2;
      gotOn(b);
    }
    if (b.x.built === 2) mark(part(b, 4), "loose");
  }
  b.x.nextVent = b.x.elapsed + spacing(w, b);
  if (b.x.demo) go(b, "work");
  else {
    b.x.teach = 0;
    go(b, "work");
  }
}
function count(w: World, b: Boss): void {
  clearWarning(w, b);
  b.x.tick = 3;
  go(b, "count", TIME.count);
  tell(w, "tick", LAUNCH_CONSOLE);
}
function ignite(w: World, b: Boss): void {
  b.x.flame = 0.3;
  go(b, "ignite", TIME.ignite);
  tell(w, "ignite", LAUNCH_PAD);
}
function vent(w: World, b: Boss): void {
  const p = bossPrey(w).pos, duration = Math.max(1.62, 1.8 * w.tune.bossWarn / 1.6);
  b.x.m0 = warnRing(w, p[0], p[2], 2.35, duration).id;
  b.x.nextVent = b.x.elapsed + spacing(w, b);
  go(b, "warn", duration);
  tell(w, "warn", p);
}
function lesson(w: World, b: Boss): void {
  if (b.x.built > 0) return;
  const u = teacherOf(w);
  if (!u) return;
  if (b.x.hand === 0) {
    if (flatDist(u.pos, LAUNCH_SOCKET) < 1.24) fit(w, b, u);
  } else if (flatDist(u.pos, part(b, 0).pos) < 1.15) pickup(w, b, 0, u);
}
function working(w: World, b: Boss): void {
  if (b.x.demo || b.x.teach) {
    lesson(w, b);
    return;
  }
  const u = active(w);
  if (assembled(b) && flatDist(u.pos, LAUNCH_CONSOLE) < PLACE && fitted(u)) {
    count(w, b);
    return;
  }
  if (b.stage === 1 && b.x.hand < 0 && wantsLesson(w, b)) {
    beginLesson(b);
    tell(w, "teach", part(b, 0).pos);
    return;
  }
  const shortBreak = w.cheek.idle > 2.5 && w.cheek.idle < 20;
  if (!shortBreak && b.x.elapsed >= b.x.nextVent && !waitsForHim(w, b)) vent(w, b);
}
function modulePos(b: Boss, i: number): V3 {
  return [b.pos[0], b.pos[1] + LAUNCH_MODULES[i].y - LAUNCH_CABIN[1], b.pos[2]];
}
function fly(w: World, b: Boss): void {
  const t = clamp(b.t / b.dur, 0, 1), k = t * t;
  b.x.flight = t;
  b.x.flame = 1;
  b.pos = [b.x.wind * 0.75 * k, 3.84 + 14.16 * k, -1 - 1.3 * k];
  for (let i = 0; i < 3; i++) part(b, i).pos = modulePos(b, i);
  part(b, 4).pos = [b.pos[0] + 1.02, b.pos[1] - 1.89, b.pos[2] + 0.14];
  if (t < 1) return;
  b.x.flame = 0;
  b.x.chute = 0;
  for (let i = 0; i < 3; i++) mark(part(b, i), "peel", 1.7);
  mark(part(b, 4), "off");
  go(b, "chute", TIME.chute);
  tell(w, "chute");
}
function descend(w: World, b: Boss): void {
  const t = clamp(b.t / b.dur, 0, 1), sign = b.x.wind;
  b.x.flight = t;
  b.x.chute = Math.min(1, t * 5);
  b.pos = [sign * (0.75 - 3.5 * t + 0.5 * Math.sin(t * Math.PI * 2)), 18 * (1 - t), -2.3 + 4.7 * t];
  for (let i = 0; i < 3; i++) {
    const k = Math.min(1, b.t / (1.3 + i * 0.25)), p = part(b, i), side = i === 1 ? -sign : sign;
    p.pos = [sign * 0.75 + side * (5 + i * 2.8) * k, (18 + LAUNCH_MODULES[i].y - 3.84) * (1 - k * k), -2.3 - (1 + i * 1.2) * k];
    p.heading = Math.PI + side * k * 2.4;
    if (k >= 1) mark(p, "spent");
  }
  if (t < 1) return;
  go(b, "land", TIME.land);
  tell(w, "touchdown");
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = b.stage === 1 ? 1 : 0;
    go(b, "work");
    tell(w, "land");
  },
  work: working,
  stack: fitStep,
  latch: fitStep,
  warn(w, b) {
    if (b.t < b.dur) return;
    const d = findWarning(w, b.x.m0);
    if (d) {
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "vent");
      tell(w, "vent", d.pos);
    }
    clearWarning(w, b);
    go(b, "vent", 0.43);
  },
  vent(_w, b) {
    if (b.t >= b.dur) go(b, "work");
  },
  count(w, b) {
    const tick = Math.max(0, 3 - Math.floor(b.t / 0.75));
    if (b.x.tick === tick) return;
    b.x.tick = tick;
    if (tick > 0) tell(w, "tick", LAUNCH_CONSOLE);
    else {
      go(b, "zero", TIME.zero);
      tell(w, "zero", LAUNCH_CONSOLE);
    }
  },
  zero(w, b) {
    if (b.t < b.dur) return;
    if (flatDist(active(w).pos, LAUNCH_CONSOLE) < PICKUP) count(w, b);
    else go(b, "work");
  },
  ignite(w, b) {
    b.x.flame = clamp(0.3 + 0.7 * b.t / b.dur, 0, 1);
    if (b.t >= b.dur) {
      go(b, "ascent", TIME.ascent);
      tell(w, "launch");
    }
  },
  ascent: fly,
  chute: descend,
  land(w, b) {
    b.x.chute = Math.max(0, 1 - b.t / b.dur);
    if (b.t >= b.dur) {
      go(b, "dizzy");
      say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
      tell(w, "full");
    }
  },
  dizzy() {},
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

function selected(w: World, pos: V3): number {
  const b = boss(w);
  if (w.state.phase !== "boss" || !fitted(active(w))) return -1;
  if ((b.act === "count" || b.act === "zero") && flatDist(pos, LAUNCH_CONSOLE) <= PICKUP) return 5;
  if (!work(b)) return -1;
  if (b.x.hand >= 0) return flatDist(pos, LAUNCH_SOCKET) <= PICKUP ? 3 : -1;
  let best = PICKUP, index = -1;
  for (const i of CARGO) {
    const p = part(b, i), d = flatDist(pos, p.pos);
    if (p.act !== "loose" || d >= best) continue;
    best = d;
    index = i;
  }
  return index;
}

export const launchy: BossRules = {
  intro: 5.76,
  progress: ["lift", "stack", "latch", "zero", "launch", "full"],
  create(w, stage) {
    const make = (id: string, pos: V3): Part => ({ id, pos: at(pos), heading: Math.PI, act: "", t: 0, dur: 0 });
    const b: Boss = {
      id: "launchy", pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.65, size: 1, solid: 0,
      x: { demo: 0, m0: 0, owner: 0, wind: w.state.setup.seed % 2 ? 1 : -1, ...aidX() },
      parts: [...LAUNCH_MODULES.map((m, i) => make("module-" + i, m.pos)), make("socket", LAUNCH_SOCKET),
        make("bolt", LAUNCH_BOLT), make("launch-console", LAUNCH_CONSOLE)],
    };
    reset(b);
    layout(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    reset(b);
    go(b, "work");
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    if (!DONE.has(b.act)) {
      b.x.elapsed += STEP;
      b.x.early = Math.max(0, b.x.early - 2.9 * STEP);
      b.x.error = Math.max(0, b.x.error - 1.8 * STEP);
      stepAid(w, b);
      if (b.x.hand >= 0) {
        const u = w.byId.get(b.x.owner);
        if (!u) {
          const p = part(b, b.x.hand);
          p.pos = at(groundPos(b.x.hand));
          mark(p, "loose");
          b.x.hand = -1;
        } else if (!fitted(u) || (!b.x.demo && !b.x.teach && u.id !== w.state.active)) putDown(w, b, u, false);
        else hold(b, u);
      }
    }
    ACTS[b.act](w, b);
    layout(b);
  },
  spots: () => [],
  bulks: () => [],
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w), p: V3 = [x, 0, z];
    if (b.act === "dizzy") return flatDist(p, b.pos) < reach ? BOSS : null;
    const i = selected(w, p);
    return i >= 0 && flatDist(p, part(b, i).pos) <= reach ? -2 - i : null;
  },
  pull(w, id) {
    const b = boss(w), u = active(w), i = -2 - id;
    if (i < 0 || i !== selected(w, u.pos)) return false;
    if (i === 5) {
      if (b.act === "zero") ignite(w, b);
      else {
        b.x.early = 1;
        tell(w, "early", LAUNCH_CONSOLE);
      }
    } else if (i === 3 && b.x.hand >= 0 && flatDist(u.pos, LAUNCH_SOCKET) <= PLACE) fit(w, b, u);
    else if (part(b, i).act === "loose") pickup(w, b, i, u);
    return true;
  },
  posOf(w, id) {
    const b = boss(w);
    return id === BOSS ? b.pos : part(b, -2 - id).pos;
  },
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  across(w) {
    const b = boss(w);
    if (!(b.x.demo || b.x.teach) || b.x.built > 0) return null;
    return b.x.hand === 0 ? LAUNCH_SOCKET : part(b, 0).pos;
  },
  show(w) {
    const b = boss(w);
    if (!work(b)) return [b.pos];
    return [LAUNCH_PAD, b.x.hand >= 0 ? LAUNCH_SOCKET : assembled(b) ? LAUNCH_CONSOLE : part(b, ask(b)).pos];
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
    if (w.state.phase !== "boss" || b.x.teach || DONE.has(b.act)) return null;
    if (b.act === "count" || b.act === "zero") return { hint: b.act === "zero" ? "launchy-zero" : "launchy-console", at: LAUNCH_CONSOLE };
    if (!work(b)) return null;
    if (assembled(b)) return { hint: "launchy-console", at: LAUNCH_CONSOLE };
    if (b.x.hand >= 0) return { hint: "launchy-stack", at: LAUNCH_SOCKET };
    const i = ask(b);
    return { hint: i === 4 ? "launchy-bolt" : "launchy-stage", at: part(b, i).pos };
  },
};
