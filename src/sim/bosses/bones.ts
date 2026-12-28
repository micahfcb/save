/** T-Bone has a skeleton full of mismatches. When it is put together, his funny legs walk tail-first. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { SOCKETS } from "../../worlds/fossildig.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { MISFIT, SLOT, fossilEvent, fossilGrab, fossilHint, fossils, go, restoreFossil, stealFossil, stepFossils, useFossil, type FossilBed } from "../fossils.ts";
import { dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

const TIME = { enter: 1.04, look: 7.1, giggle: 0.72, snatch: 0.88, shake: 0.51, backward: 1.2, trip: 1.15, dizzy: 9.6 };
const REACH = 0.92, SMALL = 0.48, PUFF = 2.35;
const BUILD = new Set(["look", "giggle", "snatch", "rattle", "shake"]);
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const bulk = makeBulk(0, REACH);
type Fossil = Boss & FossilBed;
const bonesOf = (w: World) => w.state.boss as Fossil;
const tell = (w: World, name: string, pos = bonesOf(w).pos) => fossilEvent(w, name, pos);

function sockets(b: Fossil): void {
  const c = Math.cos(b.heading), s = Math.sin(b.heading);
  for (const [i, { at: [x, y, z] }] of SOCKETS.entries()) {
    const p = b.parts[SLOT + i];
    p.pos[0] = b.pos[0] + (s * z - c * x) * b.size;
    p.pos[1] = b.pos[1] + y * b.size;
    p.pos[2] = b.pos[2] - (c * z + s * x) * b.size;
    p.heading = b.heading;
  }
}

function reset(w: World, b: Fossil): void {
  const rig = fossils(b.stage + 1);
  Object.assign(b.x, rig.x);
  b.parts = rig.parts;
  b.x.stealAt = -1;
  b.x.robbed = 0;
  b.x.done = 0;
  b.pos = at(w.spec.bossStart);
  const a = active(w).pos;
  const side = b.stage === 2 ? 0.46 : b.stage === 3 ? -0.35 : 0;
  b.heading = headingOf(a[0] - b.pos[0], a[2] - b.pos[2]) + side;
  sockets(b);
}

function look(w: World, b: Fossil): void {
  go(b, "look", TIME.look + w.tune.bossRest * 0.42);
}

function clear(w: World, b: Fossil): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

function backward(w: World, b: Fossil): void {
  clear(w, b);
  b.x.done = 1;
  [b.x.sx, , b.x.sz] = b.pos;
  go(b, "backwalk", b.x.demo ? 1.02 : TIME.backward);
  tell(w, "backwalk");
}

function giggle(w: World, b: Fossil): void {
  b.x.joke = 0.8;
  if (b.act === "look" || b.act === "giggle") go(b, "giggle", TIME.giggle);
  tell(w, "giggle");
}

function pieceToFind(b: Fossil): number {
  if (b.x.held >= 0) return SLOT + b.x.held;
  return b.parts.slice(0, b.x.count).findIndex(p => p.act === "ready");
}

function lesson(w: World, b: Fossil): boolean {
  const item = pieceToFind(b), u = teacherOf(w);
  if (item < 0 || !u) return false;
  if (!b.x.teach) {
    if (!wantsLesson(w, b) || b.x.fit >= 0) return false;
    beginLesson(b);
    b.x.lesson = 0;
    if (b.x.held >= 0) b.x.by = u.id;
    tell(w, "teach", b.parts[item].pos);
    return true;
  }
  b.x.lesson += STEP;
  if (flatDist(u.pos, b.parts[item].pos) < 1.4 || b.x.lesson >= 4.1) {
    if (useFossil(w, b, item, u.id)) b.x.lesson = 0;
  }
  return true;
}

function warn(w: World, b: Fossil): void {
  const a = bossPrey(w).pos;
  const delay = Math.max(1.4, w.tune.bossWarn);
  b.x.m0 = warnRing(w, a[0], a[2], PUFF, delay).id;
  go(b, "rattle", delay);
  tell(w, "warn", a);
}

function progress(w: World, b: Fossil, result: number): void {
  if (result === MISFIT) giggle(w, b);
  if (result < 0) return;
  if (!b.x.demo) {
    const taught = b.x.teach > 0;
    gotOn(b);
    if (taught && b.act === "look") look(w, b);
  }
  if (b.x.filled >= b.x.count) {
    backward(w, b);
    return;
  }
  if (!b.x.demo && b.stage > 1 && !b.x.robbed && b.x.stealAt < 0) b.x.stealAt = w.state.time + 0.82;
}

const ACTS: Record<string, (w: World, b: Fossil) => void> = {
  enter(w, b) {
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = 1;
    b.x.showAt = w.state.time + 0.25;
    look(w, b);
    tell(w, "ready");
  },
  look(w, b) {
    if (b.x.demo) {
      if (b.x.done || b.x.fit >= 0 || w.state.time < b.x.showAt) return;
      const item = pieceToFind(b);
      if (item >= 0 && useFossil(w, b, item, -1)) b.x.showAt = w.state.time + 0.37;
      return;
    }
    if (b.x.stealAt >= 0 && w.state.time >= b.x.stealAt && b.x.fit < 0 && stealFossil(w, b)) {
      b.x.stealAt = -1;
      b.x.robbed = 1;
      go(b, "snatch", TIME.snatch);
      return;
    }
    if (b.x.teach) {
      if (!lesson(w, b) && b.x.fit < 0) b.x.teach = 0;
      return;
    }
    if (b.x.held < 0 && b.x.fit < 0) {
      const a = active(w).pos;
      const side = b.stage === 2 ? 0.37 : b.stage === 3 ? -0.31 : 0;
      b.heading = turnTo(b.heading, headingOf(a[0] - b.pos[0], a[2] - b.pos[2]) + side, 1.0 * STEP);
    }
    if (b.t < b.dur || b.x.fit >= 0 || waitsForHim(w, b) || lesson(w, b)) return;
    warn(w, b);
  },
  giggle(w, b) { if (b.t >= b.dur) look(w, b); },
  snatch(w, b) { if (b.t >= b.dur) look(w, b); },
  rattle(w, b) {
    const sign = findWarning(w, b.x.m0);
    if (sign && sign.t < sign.dur) return;
    if (sign) {
      for (const u of units(w)) if (u.side === "hero" && covers(sign, u.pos[0], u.pos[2])) hitHero(w, u, "shake");
      tell(w, "shake", sign.pos);
    }
    clear(w, b);
    go(b, "shake", TIME.shake);
  },
  shake(w, b) { if (b.t >= b.dur) look(w, b); },
  backwalk(w, b) {
    const k = Math.min(1, b.t / b.dur), d = 2.12 * k;
    b.pos[0] = b.x.sx - dirX(b.heading) * d;
    b.pos[2] = b.x.sz - dirZ(b.heading) * d;
    if (b.t < b.dur) return;
    go(b, "trip", TIME.trip);
    tell(w, "trip");
  },
  trip(w, b) {
    if (b.t < b.dur || b.x.demo) return;
    if (b.stage < 3) {
      b.stage++;
      reset(w, b);
      look(w, b);
      return;
    }
    go(b, "dizzy", TIME.dizzy + w.tune.dizzyMore + Math.min(2, b.x.shows));
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    stagger(w, b, 1.65, REACH);
    if (b.t < b.dur) return;
    restoreFossil(b, b.x.count - 1);
    b.x.done = 0;
    look(w, b);
  },
  carried(_w, b) { b.size += (SMALL - b.size) * Math.min(1, STEP * 14); },
  flying() {},
  jailed(w, b) { if (b.t >= b.dur && w.state.phase !== "won") win(w); },
};

export const bones: BossRules = {
  intro: 5.85,
  progress: ["fit", "backwalk", "trip"],
  create(w, stage) {
    const rig = fossils(stage + 1);
    const b: Fossil = {
      id: "bones", pos: at(w.spec.bossStart), stage, vel: [0, 0, 0], heading: Math.PI, size: 1, solid: 0,
      act: "enter", t: 0, dur: TIME.enter, parts: rig.parts,
      x: { ...rig.x, ...aidX(), demo: 0, done: 0, lesson: 0, m0: 0, showAt: 0, seen: -1, stealAt: -1, robbed: 0 },
    };
    reset(w, b);
    return b;
  },
  begin(w) {
    const b = bonesOf(w);
    b.x.demo = 0;
    reset(w, b);
    look(w, b);
  },
  step(w) {
    const b = bonesOf(w);
    b.t += STEP;
    stepAid(w, b);
    sockets(b);
    const result = stepFossils(w, b);
    if (BUILD.has(b.act)) progress(w, b, result);
    ACTS[b.act](w, b);
    if (!LIMP.has(b.act)) b.size = 1;
  },
  spots() { return []; },
  bulks(w) {
    const b = bonesOf(w);
    if (!BUILD.has(b.act)) return [];
    [bulk.x, , bulk.z] = b.pos;
    return [bulk];
  },
  ball(w, x, z, tx, tz) {
    const b = bonesOf(w);
    if (!BUILD.has(b.act) || b.x.demo || b.x.seen === w.kick.id ||
      distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > REACH + BALL.r) return null;
    b.x.seen = w.kick.id;
    say(w, { type: "ballBlocked", why: "wall", pos: [tx, 0.45, tz] });
    return "blocked";
  },
  bomb() { return false; },
  grab(x, z, reach, w) {
    const b = bonesOf(w);
    if (b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach) return BOSS;
    return BUILD.has(b.act) && !b.x.demo ? fossilGrab(b, x, z, reach) : null;
  },
  pull(w, id) { return id !== BOSS && useFossil(w, bonesOf(w), -2 - id); },
  posOf(w, id) {
    const b = bonesOf(w);
    return id === BOSS ? b.pos : b.parts[-2 - id].pos;
  },
  across(w) {
    const b = bonesOf(w);
    if (!b.x.teach && !b.x.demo) return null;
    const i = pieceToFind(b);
    return i < 0 ? null : b.parts[i].pos;
  },
  turn(w, _id, heading) { bonesOf(w).heading = heading; },
  carried(w) { go(bonesOf(w), "carried"); },
  thrown(w) { const b = bonesOf(w); b.size = SMALL; go(b, "flying"); },
  plopped(w) { go(bonesOf(w), "dizzy", 3.6 + w.tune.dizzyMore); },
  jailed(w) {
    const b = bonesOf(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = bonesOf(w);
    if (!BUILD.has(b.act) || b.x.demo || b.x.teach) return null;
    return fossilHint(b, active(w).pos);
  },
};
