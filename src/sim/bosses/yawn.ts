/** Tuck the quilt gently, walk around the squeaky toys, and turn out the lamp. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { YAWN_CORNERS, YAWN_DETOUR, YAWN_LAMP, YAWN_TOYS } from "../../worlds/pajamaparty.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { distToLine, headingOf, hyp } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, units, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
const READ = 2.5, HELD = 2.05, SQUEAK = 1.06, SMALL = 0.46;
const HOLD = [0.86, 1, 1.16], PUFF = [11, 9.5, 9.1];
const CORNER = ["left", "right"] as const;
const DONE = new Set(["dizzy", "carried", "flying", "jailed"]);
const boss = (w: World) => w.state.boss!;
const part = (b: Boss, i: number) => b.parts![i];
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const need = (b: Boss, i: number) => b.x[CORNER[i]] < 1 && (b.stage > 1 || i === 0);
const tucked = (b: Boss) => !need(b, 0) && !need(b, 1);
const canPlay = (w: World) => w.state.boss?.id === "yawn" && !DONE.has(w.state.boss.act);
const fitted = (u: Body) => isFit(u) && u.act !== "squashed" && u.carries === undefined;
const puffDelay = (w: World, b: Boss) => PUFF[b.stage - 1] * Math.max(1, w.tune.bossGap / 1.6);

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
function mark(p: Part, act: string, dur = 0): void {
  if (p.act === act) return;
  Object.assign(p, { act, t: 0, dur });
}
function reset(b: Boss): void {
  b.x.left = b.x.right = b.x.pull = b.x.noise = b.x.ruffle = b.x.dark = b.x.elapsed = b.x.route = 0;
  b.x.grip = b.x.ruffled = -1;
  b.x.nextPuff = PUFF[b.stage - 1];
  b.x.recline = 1;
  b.x.blanket = 0;
  for (let i = 3; i <= 5; i++) mark(part(b, i), b.stage === 3 ? "ready" : "off");
}
function clearWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function quietDetour(b: Boss, pos: V3): boolean {
  if (!(b.stage === 3 && tucked(b) && !b.x.dark) || b.x.route || flatDist(pos, YAWN_LAMP) < 2.25) return false;
  return YAWN_TOYS.some(({ pos: p }) => distToLine(p[0], p[2], pos[0], pos[2], YAWN_LAMP[0], YAWN_LAMP[2]) < SQUEAK + 0.28);
}
function layout(b: Boss, pos: V3): void {
  for (let i = 0; i < 2; i++) {
    const p = part(b, i);
    if (b.stage === 1 && i === 1) mark(p, "off");
    else if (!need(b, i)) mark(p, "tucked");
    else if (b.x.grip === i) mark(p, "pulling");
    else if (b.x.ruffled === i && b.x.ruffle > 0) mark(p, "ruffle");
    else mark(p, "loose");
  }
  mark(part(b, 2), b.x.dark ? "off" : b.stage < 3 ? "offstage" : tucked(b) ? "on" : "locked");
  mark(part(b, 6), quietDetour(b, pos) ? "live" : "off");
  const sum = b.x.left + b.x.right + b.x.pull;
  b.x.blanket = Math.min(1, sum / (b.stage === 1 ? 1 : 2));
}
function closestCorner(b: Boss, pos: V3, reach = READ): number {
  let best = reach, index = -1;
  for (let i = 0; i < 2; i++) {
    const d = flatDist(part(b, i).pos, pos);
    if (!need(b, i) || d >= best) continue;
    best = d;
    index = i;
  }
  return index;
}
function tuck(w: World, b: Boss, i: number, u: Body): void {
  clearWarning(w, b);
  b.x.grip = i;
  b.x.owner = u.id;
  b.x.pull = 0;
  const p = part(b, i).pos;
  u.heading = headingOf(p[0] - u.pos[0], p[2] - u.pos[2]);
  if (Math.hypot(p[0] - u.pos[0], p[2] - u.pos[2]) < 0.1) u.heading = 0;
  setAct(u, "grab", HOLD[b.stage - 1] + 0.22);
  go(b, "tug");
  tell(w, "tug", p);
}
function finishGrip(w: World, b: Boss, gentle: boolean): void {
  const i = b.x.grip, p = part(b, i).pos;
  b.x.grip = -1;
  b.x.pull = 0;
  b.x.nextPuff = b.x.elapsed + puffDelay(w, b);
  if (!gentle) {
    b.x.ruffle = 1;
    b.x.ruffled = i;
    b.x.noise = Math.max(b.x.noise, 0.55);
    go(b, "ruffle", 0.34);
    tell(w, "ruffle", p);
    return;
  }
  b.x[CORNER[i]] = 1;
  tell(w, "tuck", p);
  if (!(b.x.demo || b.x.teach)) b.x.vain = 0;
  b.x.teach = 0;
  go(b, "relax", 0.52);
}
function tug(w: World, b: Boss): void {
  const u = w.byId.get(b.x.owner), p = part(b, b.x.grip).pos;
  if (!u || !fitted(u) || flatDist(u.pos, p) > HELD || (!(b.x.demo || b.x.teach) && (u.id !== w.state.active || !w.held.grab))) {
    finishGrip(w, b, false);
    return;
  }
  b.x.pull = Math.min(1, b.x.pull + STEP / HOLD[b.stage - 1]);
  if (b.x.pull >= 1) finishGrip(w, b, true);
}
function squeak(w: World, b: Boss): void {
  if (b.stage !== 3 || w.state.phase !== "boss" || b.x.dark || b.x.demo) return;
  const u = active(w);
  if (flatDist(u.pos, YAWN_DETOUR) < 0.9) b.x.route = 1;
  for (let i = 3; i <= 5; i++) {
    const p = part(b, i);
    if (p.act === "squeak") {
      if (p.t >= p.dur && flatDist(u.pos, p.pos) >= SQUEAK + 0.2) mark(p, "ready");
      continue;
    }
    if (flatDist(u.pos, p.pos) >= SQUEAK) continue;
    mark(p, "squeak", 0.55);
    b.x.noise = 1.15;
    b.x.ruffle = 1;
    tell(w, "squeak", p.pos);
  }
}
function puff(w: World, b: Boss): void {
  const p = bossPrey(w).pos, dur = Math.max(1.6, 1.82 * w.tune.bossWarn / 1.6);
  b.x.m0 = warnRing(w, p[0], p[2], 2.28, dur).id;
  b.x.nextPuff = b.x.elapsed + puffDelay(w, b);
  go(b, "warn", dur);
  tell(w, "warn", p);
}
function quiet(w: World, b: Boss): void {
  if (b.x.demo || b.x.teach) {
    const u = teacherOf(w);
    const i = b.stage > 1 && need(b, 1) ? 1 : 0;
    if (u && need(b, i) && flatDist(u.pos, part(b, i).pos) < 1.15) tuck(w, b, i, u);
    return;
  }
  if (b.stage === 1 && wantsLesson(w, b)) {
    beginLesson(b);
    tell(w, "teach", part(b, 0).pos);
    return;
  }
  const shortBreak = w.cheek.idle > 2.5 && w.cheek.idle < 20;
  if (!shortBreak && b.x.elapsed >= b.x.nextPuff && !waitsForHim(w, b) && closestCorner(b, active(w).pos, 3.1) < 0) puff(w, b);
}
function dim(w: World, b: Boss): void {
  clearWarning(w, b);
  b.x.dark = 1;
  go(b, "snore", 0.96);
  tell(w, "lamp", YAWN_LAMP);
  tell(w, "snore");
}
function finish(w: World, b: Boss): void {
  go(b, "dizzy");
  say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
  tell(w, "full");
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = 1;
    go(b, "bed");
    tell(w, "land");
  },
  bed: quiet,
  tug,
  ruffle(_w, b) {
    if (b.t >= b.dur) go(b, "bed");
  },
  relax(w, b) {
    if (b.t < b.dur || b.x.demo) return;
    if (tucked(b) && b.stage < 3) {
      gotOn(b);
      b.stage++;
      reset(b);
    }
    go(b, "bed");
  },
  warn(w, b) {
    if (b.t < b.dur) return;
    const d = findWarning(w, b.x.m0);
    if (d) {
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "puff");
      tell(w, "puff", d.pos);
    }
    clearWarning(w, b);
    go(b, "puff", 0.42);
  },
  puff(_w, b) {
    if (b.t >= b.dur) go(b, "bed");
  },
  snore(w, b) {
    if (b.t >= b.dur) finish(w, b);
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
const canGrab = (w: World, b: Boss) => w.state.phase === "boss" &&
  fitted(active(w)) && (b.act === "bed" || b.act === "warn" || b.act === "ruffle");

export const yawn: BossRules = {
  intro: 5.72,
  progress: ["tug", "tuck", "lamp", "full"],
  action: { active: canPlay, button: "none", marked: () => null, press() {} },
  create(w, stage) {
    const p = (id: string, pos: V3): Part => ({ id, pos: at(pos), heading: Math.PI, act: "", t: 0, dur: 0 });
    const b: Boss = {
      id: "yawn", pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.76, size: 1, solid: 0,
      x: { demo: 0, m0: 0, owner: 0, ...aidX() },
      parts: [p("corner-left", YAWN_CORNERS[0]), p("corner-right", YAWN_CORNERS[1]), p("lamp", YAWN_LAMP),
        ...YAWN_TOYS.map((toy) => p(toy.id, toy.pos)), p("hush-mark", YAWN_DETOUR)],
    };
    reset(b);
    b.x.recline = 0;
    layout(b, active(w).pos);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    reset(b);
    go(b, "bed");
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    if (!DONE.has(b.act)) {
      b.x.elapsed += STEP;
      b.x.recline += (1 - b.x.recline) * 3.8 * STEP;
      b.x.noise = Math.max(0, b.x.noise - STEP);
      b.x.ruffle = Math.max(0, b.x.ruffle - 2.2 * STEP);
      stepAid(w, b);
      squeak(w, b);
    }
    ACTS[b.act](w, b);
    layout(b, active(w).pos);
  },
  spots: () => [],
  bulks: () => [],
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w), pos: V3 = [x, 0, z];
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    if (!canGrab(w, b)) return null;
    if (b.stage === 3 && tucked(b) && b.x.noise <= 0.1 && flatDist(pos, YAWN_LAMP) < Math.min(reach, READ)) return -4;
    const i = closestCorner(b, pos, Math.min(reach, READ));
    return i < 0 ? null : -2 - i;
  },
  pull(w, id) {
    const b = boss(w), u = active(w);
    if (!canGrab(w, b)) return false;
    if (id === -4 && b.stage === 3 && tucked(b) && b.x.noise <= 0.1 && flatDist(u.pos, YAWN_LAMP) <= HELD) {
      dim(w, b);
      return true;
    }
    const i = -2 - id;
    if ((i !== 0 && i !== 1) || !need(b, i) || flatDist(u.pos, part(b, i).pos) > HELD) return false;
    tuck(w, b, i, u);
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
    if ((!b.x.demo && !b.x.teach) || b.act === "relax") return null;
    return part(b, b.stage > 1 && need(b, 1) ? 1 : 0).pos;
  },
  show(w) {
    const b = boss(w);
    const q = b.x.grip >= 0 ? part(b, b.x.grip).pos : b.stage === 3 && tucked(b) ? YAWN_LAMP : part(b, need(b, 0) ? 0 : 1).pos;
    return DONE.has(b.act) ? [b.pos] : [b.pos, q];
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
    const b = boss(w), pos = active(w).pos;
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (w.state.phase !== "boss" || DONE.has(b.act) || b.x.teach || b.act === "snore" || b.act === "relax") return null;
    if (b.act === "tug") return { hint: "yawn-slow", at: part(b, b.x.grip).pos, first: true };
    if (tucked(b)) return quietDetour(b, pos) ? { hint: "yawn-quiet", at: YAWN_DETOUR } : { hint: "yawn-lamp", at: YAWN_LAMP };
    const i = closestCorner(b, pos, Infinity);
    return { hint: "yawn-tuck", at: part(b, i).pos };
  },
};
